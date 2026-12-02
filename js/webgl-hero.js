/* ==========================================================================
   Ragaza Studio — Original Three.js WebGL GLSL 3D Hero Sculpture
   Renders a mouse-reactive obsidian & orange iridescent 3D twisted torus-knot
   monolith + 3D ember particle field with graceful 2D Canvas fallback.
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
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (_) {
      return window.RagazaDemos ? window.RagazaDemos.mountHeroCanvas(canvas) : () => {};
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(canvas.clientWidth || window.innerWidth, canvas.clientHeight || window.innerHeight, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, (canvas.clientWidth || window.innerWidth) / (canvas.clientHeight || window.innerHeight), 0.1, 100);
    camera.position.set(0, 0.25, 5.4);

    // Custom GLSL Iridescent Obsidian + Fiery Orange Fresnel Shader
    const uniforms = {
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uPrimary: { value: new THREE.Color('#ff5f00') },
      uGlow: { value: new THREE.Color('#ffb27a') },
      uDark: { value: new THREE.Color('#101010') }
    };

    const vertexShader = `
      uniform float uTime;
      uniform vec2 uMouse;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying float vWave;

      void main() {
        vec3 pos = position;
        float wave = sin(pos.x * 2.6 + uTime * 1.15) * cos(pos.y * 2.4 - uTime * 0.85) * 0.14;
        wave += sin(pos.z * 3.1 + uTime * 0.9) * 0.08;
        pos += normal * wave;
        vWave = wave;

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewPos = -mvPosition.xyz;
        gl_Position = projectionMatrix * mvPosition;
      }
    `;

    const fragmentShader = `
      uniform float uTime;
      uniform vec3 uPrimary;
      uniform vec3 uGlow;
      uniform vec3 uDark;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying float vWave;

      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vViewPos);
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.6);

        vec3 keyDir = normalize(vec3(0.7, 0.85, 0.6));
        vec3 rimDir = normalize(vec3(-0.9, -0.4, 0.5));
        float keyLight = max(dot(N, keyDir), 0.0);
        float rimLight = pow(max(dot(N, rimDir), 0.0), 3.0);

        float band = smoothstep(-0.12, 0.16, vWave);
        vec3 col = mix(uDark, vec3(0.16, 0.16, 0.17), keyLight * 0.85);
        col += uPrimary * fresnel * (1.25 + band * 0.65);
        col += uGlow * pow(fresnel, 4.2) * 0.95;
        col += uPrimary * rimLight * 0.55;

        gl_FragColor = vec4(col, 0.96);
      }
    `;

    const geo = new THREE.TorusKnotGeometry(1.42, 0.42, 220, 44, 2, 3);
    const mat = new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true });
    const monolith = new THREE.Mesh(geo, mat);
    monolith.position.set(0.35, 0.25, 0);
    scene.add(monolith);

    // Subtle wireframe orbital halo
    const ringGeo = new THREE.TorusGeometry(2.35, 0.008, 12, 140);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xff5f00, transparent: true, opacity: 0.28 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI * 0.38;
    ring.position.copy(monolith.position);
    scene.add(ring);

    // 3D Ember Particle Field
    const pCount = 260;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 14;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 8;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1.5;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({ color: 0xff7a2e, size: 0.032, transparent: true, opacity: 0.65 });
    const embers = new THREE.Points(pGeo, pMat);
    scene.add(embers);

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onMove = (e) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const onResize = () => {
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let raf = 0;

    function animate() {
      raf = requestAnimationFrame(animate);
      if (document.hidden) return;
      const t = clock.getElapsedTime();
      uniforms.uTime.value = reduced ? t * 0.15 : t;

      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;
      uniforms.uMouse.value.set(pointer.x, pointer.y);

      const scrollFactor = Math.min(1, window.scrollY / (window.innerHeight || 1));
      monolith.rotation.y = t * (reduced ? 0.04 : 0.18) + pointer.x * 0.55;
      monolith.rotation.x = Math.sin(t * 0.3) * 0.18 - pointer.y * 0.4 + scrollFactor * 0.9;
      monolith.position.y = 0.25 + scrollFactor * 0.65;

      ring.rotation.z = -t * 0.12;
      ring.rotation.y = pointer.x * 0.35;
      embers.rotation.y = t * 0.035 + pointer.x * 0.1;

      renderer.render(scene, camera);
    }

    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', onResize);
      geo.dispose(); mat.dispose(); ringGeo.dispose(); ringMat.dispose(); pGeo.dispose(); pMat.dispose();
      renderer.dispose();
    };
  }

  return { mountHero3D };
})();
