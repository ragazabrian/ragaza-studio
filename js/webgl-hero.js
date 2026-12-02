/* ==========================================================================
   Ragaza Studio — Full-Bleed Volumetric Molten-Light GLSL WebGL Hero Shader
   100% original Three.js fragment shader with pointer velocity ripple,
   scroll-linked camera warp, and automatic 2D Canvas fallback.
   ========================================================================== */

window.RagazaWebGL = (function () {
  function mountHero3D(canvas) {
    if (!canvas || typeof window.THREE === 'undefined') {
      return window.RagazaDemos ? window.RagazaDemos.mountHeroCanvas(canvas) : () => {};
    }

    const THREE = window.THREE;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    } catch (_) {
      return window.RagazaDemos ? window.RagazaDemos.mountHeroCanvas(canvas) : () => {};
    }

    const getSize = () => ({
      w: canvas.clientWidth || window.innerWidth,
      h: canvas.clientHeight || window.innerHeight
    });

    const { w, h } = getSize();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const uniforms = {
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(w, h) },
      uMouse: { value: new THREE.Vector2(0.55, 0.45) },
      uVelocity: { value: 0.0 },
      uScroll: { value: 0.0 }
    };

    const vertexShader = `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position, 1.0);
      }
    `;

    const fragmentShader = `
      precision highp float;
      uniform float uTime;
      uniform vec2 uResolution;
      uniform vec2 uMouse;
      uniform float uVelocity;
      uniform float uScroll;
      varying vec2 vUv;

      // Smooth 2D value noise + FBM for volumetric obsidian/orange silk waves
      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
        for (int i = 0; i < 5; i++) {
          v += a * noise(p);
          p = rot * p * 2.02 + vec2(1.3, 0.7);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
        vec2 uv = (vUv - 0.5) * aspect;
        vec2 m = (uMouse - 0.5) * aspect;

        float t = uTime * 0.28;

        // Pointer gravitational distortion
        vec2 toMouse = uv - m;
        float dist = length(toMouse);
        float pull = exp(-dist * 3.1) * (0.28 + uVelocity * 0.35);
        vec2 warped = uv - toMouse * pull + vec2(0.0, uScroll * 0.35);

        // Domain-warped volumetric ribbons
        vec2 q = vec2(
          fbm(warped * 1.45 + vec2(t * 0.7, -t * 0.4)),
          fbm(warped * 1.45 + vec2(-t * 0.5, t * 0.6) + vec2(5.2, 1.3))
        );
        float f = fbm(warped * 1.85 + q * 2.15 + vec2(t * 0.35, -t * 0.25));

        // Sculptural caustic ridges
        float ridge = 1.0 - abs(sin((f * 3.6 + warped.x * 1.1 - warped.y * 0.6) * 3.14159));
        ridge = pow(clamp(ridge, 0.0, 1.0), 4.5);

        float silk = smoothstep(0.28, 0.82, f);
        float glow = exp(-dist * 2.4) * (0.45 + uVelocity * 0.45);

        // Palette: Obsidian (#0c0c0c) -> Charcoal (#1e1e20) -> Fiery Orange (#ff5f00) -> Specular Peach (#ffc599)
        vec3 base = vec3(0.048, 0.048, 0.052);
        vec3 mid = vec3(0.14, 0.12, 0.11);
        vec3 orange = vec3(1.0, 0.372, 0.0);
        vec3 highlight = vec3(1.0, 0.76, 0.56);

        vec3 col = mix(base, mid, silk * 0.85);
        col += orange * ridge * (0.72 + glow * 0.9);
        col += orange * pow(silk, 3.2) * 0.42;
        col += highlight * pow(ridge, 3.2) * 0.65;
        col += orange * glow * 0.28;

        // Subtle architectural grain & vignette
        float grain = (hash(vUv * uResolution + fract(uTime)) - 0.5) * 0.025;
        float vig = smoothstep(1.35, 0.25, length((vUv - 0.5) * vec2(1.15, 1.05)));
        col = col * (0.65 + 0.35 * vig) + grain;

        gl_FragColor = vec4(col, 1.0);
      }
    `;

    const geo = new THREE.PlaneGeometry(2, 2);
    const mat = new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader });
    scene.add(new THREE.Mesh(geo, mat));

    const pointer = { x: 0.55, y: 0.55, tx: 0.55, ty: 0.55, vel: 0 };
    const onMove = (e) => {
      const nx = e.clientX / Math.max(window.innerWidth, 1);
      const ny = 1.0 - e.clientY / Math.max(window.innerHeight, 1);
      const d = Math.hypot(nx - pointer.tx, ny - pointer.ty);
      pointer.vel = Math.min(1.5, pointer.vel + d * 4.5);
      pointer.tx = nx;
      pointer.ty = ny;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const onResize = () => {
      const s = getSize();
      renderer.setSize(s.w, s.h, false);
      uniforms.uResolution.value.set(s.w, s.h);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let raf = 0;

    function animate() {
      raf = requestAnimationFrame(animate);
      if (document.hidden) return;
      const t = clock.getElapsedTime();
      uniforms.uTime.value = reduced ? t * 0.15 : t;

      pointer.x += (pointer.tx - pointer.x) * 0.065;
      pointer.y += (pointer.ty - pointer.y) * 0.065;
      pointer.vel *= 0.92;

      uniforms.uMouse.value.set(pointer.x, pointer.y);
      uniforms.uVelocity.value = pointer.vel;
      uniforms.uScroll.value = Math.min(1.5, window.scrollY / Math.max(window.innerHeight, 1));

      renderer.render(scene, camera);
    }

    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', onResize);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
    };
  }

  return { mountHero3D };
})();
