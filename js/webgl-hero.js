/* ==========================================================================
   Ragaza Studio — Interactive Three.js 3D Kinetic Vault Matrix Hero
   Real 3D PerspectiveCamera + GPU InstancedMesh + Raycaster + Spring Ripple
   + Pointer-Tracking 3D Orange PointLight + Click Shockwave + Scroll Camera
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
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance'
      });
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
    renderer.setClearColor(0x0d0d0d, 1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0d0d0d, 0.055);

    const camera = new THREE.PerspectiveCamera(42, w / Math.max(h, 1), 0.1, 100);
    camera.position.set(0, 4.6, 12.2);
    camera.lookAt(0, -0.35, 0);

    // Studio Lighting Setup
    const ambient = new THREE.AmbientLight(0xffffff, 0.35);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.45);
    keyLight.position.set(6, 10, 8);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xff5f00, 1.85);
    rimLight.position.set(-8, 4, -6);
    scene.add(rimLight);

    // Interactive Pointer-Tracking Fiery Orange Light
    const cursorLight = new THREE.PointLight(0xff5f00, 9.0, 12, 1.6);
    cursorLight.position.set(0, 2.2, 2.0);
    scene.add(cursorLight);

    // GPU-Instanced 3D Obsidian Architectural Matrix (22 x 12 = 264 interactive tiles)
    const COLS = 22;
    const ROWS = 12;
    const COUNT = COLS * ROWS;
    const SPACING = 0.92;

    const tileGeo = new THREE.BoxGeometry(0.76, 0.28, 0.76);
    const tileMat = new THREE.MeshStandardMaterial({
      color: 0x1b1b1e,
      metalness: 0.78,
      roughness: 0.26
    });

    const mesh = new THREE.InstancedMesh(tileGeo, tileMat, COUNT);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    const baseColor = new THREE.Color(0x1b1b1e);
    const hotColor = new THREE.Color(0xff5f00);
    const glowColor = new THREE.Color(0xffb27a);
    const tempColor = new THREE.Color();

    const tiles = [];
    const dummy = new THREE.Object3D();

    let idx = 0;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const bx = (c - (COLS - 1) / 2) * SPACING;
        const bz = (r - (ROWS - 1) / 2) * SPACING;
        tiles.push({
          bx,
          bz,
          y: 0,
          vy: 0,
          rx: 0,
          rz: 0,
          heat: 0,
          phase: bx * 0.45 + bz * 0.35
        });
        dummy.position.set(bx, 0, bz);
        dummy.updateMatrix();
        mesh.setMatrixAt(idx, dummy.matrix);
        mesh.setColorAt(idx, baseColor);
        idx++;
      }
    }
    mesh.instanceColor.needsUpdate = true;
    scene.add(mesh);

    // Floating 3D Ember Sparks
    const pCount = 220;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 24;
      pPos[i * 3 + 1] = Math.random() * 7.5 - 0.5;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 16;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xff7a2e,
      size: 0.055,
      transparent: true,
      opacity: 0.72
    });
    const embers = new THREE.Points(pGeo, pMat);
    scene.add(embers);

    // Raycaster hitting invisible horizontal plane at y = 0
    const raycaster = new THREE.Raycaster();
    const hitPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const hitPoint = new THREE.Vector3(0, 0, 0);
    const smoothHit = new THREE.Vector3(0, 0, 0);
    const ndc = new THREE.Vector2(0, 0);
    let pointerActive = false;

    // Click Shockwaves
    const waves = [];

    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      ndc.x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      ndc.y = -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1;
      pointerActive = true;
    };

    const onClick = (e) => {
      if (e.target.closest && e.target.closest('a, button, input, .modal-backdrop')) return;
      waves.push({ x: smoothHit.x, z: smoothHit.z, radius: 0.1, strength: 1.45 });
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onClick, { passive: true });

    const onResize = () => {
      const s = getSize();
      camera.aspect = s.w / Math.max(s.h, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(s.w, s.h, false);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let raf = 0;

    function animate() {
      raf = requestAnimationFrame(animate);
      if (document.hidden) return;

      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.getElapsedTime();

      // Update raycast target on y=0 plane
      raycaster.setFromCamera(ndc, camera);
      if (pointerActive && raycaster.ray.intersectPlane(hitPlane, hitPoint)) {
        smoothHit.lerp(hitPoint, 0.14);
      } else {
        // Gentle autonomous figure-8 light sweep when idle
        smoothHit.x = Math.sin(t * 0.55) * 4.8;
        smoothHit.z = Math.cos(t * 0.42) * 2.4;
      }

      // Move 3D orange point light smoothly above pointer hit
      cursorLight.position.set(smoothHit.x, 2.35, smoothHit.z + 0.5);

      // Advance click shockwaves
      for (let i = waves.length - 1; i >= 0; i--) {
        waves[i].radius += dt * 11.5;
        waves[i].strength *= 0.945;
        if (waves[i].strength < 0.04) waves.splice(i, 1);
      }

      // Update every 3D instanced tile with spring physics + raycast lift + shockwaves
      for (let i = 0; i < COUNT; i++) {
        const tile = tiles[i];
        const dx = tile.bx - smoothHit.x;
        const dz = tile.bz - smoothHit.z;
        const dist = Math.hypot(dx, dz);

        // Ambient architectural wave
        let targetY = reduced ? 0 : Math.sin(tile.phase + t * 1.25) * 0.16;
        let targetHeat = 0;

        // Interactive pointer magnetic lift & heat
        if (dist < 4.2) {
          const influence = Math.pow(1 - dist / 4.2, 2.0);
          targetY += influence * 1.35;
          targetHeat = Math.max(targetHeat, influence);
        }

        // Click shockwave ring
        for (let wIdx = 0; wIdx < waves.length; wIdx++) {
          const wv = waves[wIdx];
          const wd = Math.hypot(tile.bx - wv.x, tile.bz - wv.z);
          const ringDist = Math.abs(wd - wv.radius);
          if (ringDist < 1.35) {
            const amp = (1 - ringDist / 1.35) * wv.strength;
            targetY += amp * 1.1;
            targetHeat = Math.max(targetHeat, amp);
          }
        }

        // Spring integration for tactile physical bounce
        const force = (targetY - tile.y) * 14.0;
        tile.vy = (tile.vy + force * dt) * 0.82;
        tile.y += tile.vy * dt * 10.0;
        tile.heat += (targetHeat - tile.heat) * 0.14;

        // Tilt subtly away from/toward pointer
        const targetRx = dist < 4.2 ? (dz / (dist + 0.6)) * tile.heat * 0.45 : 0;
        const targetRz = dist < 4.2 ? -(dx / (dist + 0.6)) * tile.heat * 0.45 : 0;
        tile.rx += (targetRx - tile.rx) * 0.14;
        tile.rz += (targetRz - tile.rz) * 0.14;

        const scaleY = 1 + tile.heat * 2.1;
        dummy.position.set(tile.bx, tile.y, tile.bz);
        dummy.rotation.set(tile.rx, 0, tile.rz);
        dummy.scale.set(1, scaleY, 1);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);

        // Blend obsidian -> fiery orange -> specular peach at peak lift
        if (tile.heat < 0.65) {
          tempColor.copy(baseColor).lerp(hotColor, tile.heat / 0.65);
        } else {
          tempColor.copy(hotColor).lerp(glowColor, (tile.heat - 0.65) / 0.35);
        }
        mesh.setColorAt(i, tempColor);
      }

      mesh.instanceMatrix.needsUpdate = true;
      mesh.instanceColor.needsUpdate = true;

      // Subtle mouse + scroll 3D camera choreography
      const scrollRatio = Math.min(1, window.scrollY / Math.max(window.innerHeight, 1));
      const targetCamX = ndc.x * 1.15;
      const targetCamY = 4.6 + ndc.y * 0.65 + scrollRatio * 2.4;
      const targetCamZ = 12.2 - scrollRatio * 2.2;
      camera.position.x += (targetCamX - camera.position.x) * 0.05;
      camera.position.y += (targetCamY - camera.position.y) * 0.05;
      camera.position.z += (targetCamZ - camera.position.z) * 0.05;
      camera.lookAt(0, -0.35 - scrollRatio * 0.6, 0);

      embers.rotation.y = t * 0.03;
      renderer.render(scene, camera);
    }

    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onClick);
      window.removeEventListener('resize', onResize);
      tileGeo.dispose();
      tileMat.dispose();
      pGeo.dispose();
      pMat.dispose();
      renderer.dispose();
    };
  }

  return { mountHero3D };
})();
