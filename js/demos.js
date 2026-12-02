/* ==========================================================================
   Ragaza Studio — Live Interactive Effect Demos & Hero Canvas Engine
   ========================================================================== */

window.RagazaDemos = (function () {
  /**
   * Interactive Atmospheric Fluid Mesh + Particle Field Hero Canvas
   */
  function mountHeroCanvas(canvas) {
    if (!canvas) return () => {};
    const ctx = canvas.getContext('2d');
    let rafId = null;
    let w = 0, h = 0;
    const pointer = { x: 0.5, y: 0.4, tx: 0.5, ty: 0.4, active: false };
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const nodes = Array.from({ length: 48 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00055,
      vy: (Math.random() - 0.5) * 0.00055,
      r: 1.2 + Math.random() * 2.2
    }));

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth || window.innerWidth;
      h = canvas.clientHeight || window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function onMove(e) {
      const rect = canvas.getBoundingClientRect();
      pointer.tx = (e.clientX - rect.left) / (rect.width || 1);
      pointer.ty = (e.clientY - rect.top) / (rect.height || 1);
      pointer.active = true;
    }

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });

    let t = 0;
    function render() {
      if (!document.hidden) {
        t += reducedMotion ? 0.003 : 0.012;
        pointer.x += (pointer.tx - pointer.x) * 0.07;
        pointer.y += (pointer.ty - pointer.y) * 0.07;

        ctx.clearRect(0, 0, w, h);

        // Subtle architectural grid
        ctx.strokeStyle = 'rgba(255,255,255,0.032)';
        ctx.lineWidth = 1;
        const step = 64;
        for (let gx = 0; gx < w; gx += step) {
          ctx.beginPath();
          ctx.moveTo(gx, 0);
          ctx.lineTo(gx, h);
          ctx.stroke();
        }
        for (let gy = 0; gy < h; gy += step) {
          ctx.beginPath();
          ctx.moveTo(0, gy);
          ctx.lineTo(w, gy);
          ctx.stroke();
        }

        // Flowing harmonic orange ribbons
        for (let r = 0; r < 5; r++) {
          ctx.beginPath();
          const alpha = 0.09 + r * 0.05;
          ctx.strokeStyle = r === 4 ? `rgba(255, 146, 83, 0.34)` : `rgba(255, 95, 0, ${alpha})`;
          ctx.lineWidth = r === 4 ? 1.8 : 1.1;
          for (let x = 0; x <= w; x += 18) {
            const nx = x / w;
            const dist = Math.abs(nx - pointer.x);
            const pull = Math.exp(-dist * 4.2) * (pointer.y - 0.5) * 140;
            const y =
              h * (0.42 + r * 0.045) +
              Math.sin(nx * 5.2 + t + r * 0.65) * 42 +
              Math.cos(nx * 2.8 - t * 0.7 + r) * 24 +
              pull;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }

        // Interactive constellation nodes
        const px = pointer.x * w;
        const py = pointer.y * h;
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          if (!reducedMotion) {
            n.x += n.vx;
            n.y += n.vy;
            if (n.x < 0 || n.x > 1) n.vx *= -1;
            if (n.y < 0 || n.y > 1) n.vy *= -1;
          }
          const x = n.x * w;
          const y = n.y * h;

          const dPtr = Math.hypot(x - px, y - py);
          if (dPtr < 180) {
            ctx.strokeStyle = `rgba(255, 95, 0, ${(1 - dPtr / 180) * 0.45})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(px, py);
            ctx.stroke();
          }

          ctx.fillStyle = dPtr < 160 ? '#ff5f00' : 'rgba(255,255,255,0.38)';
          ctx.beginPath();
          ctx.arc(x, y, n.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      rafId = requestAnimationFrame(render);
    }

    render();
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
    };
  }

  /**
   * Mounts a real, playable interactive demo inside any container
   */
  function mountEffectDemo(container, effectId, opts = {}) {
    if (!container) return () => {};
    container.innerHTML = '';
    const speed = opts.speed || 1;
    const accent = opts.accent || '#ff5f00';
    let cleanup = () => {};

    switch (effectId) {
      case 'horizontal-feature-reveal': {
        container.style.cursor = 'grab';
        container.innerHTML = `
          <div style="width:100%;padding:1rem;overflow:hidden;position:relative;">
            <div class="demo-htrack" style="display:flex;gap:0.85rem;transition:transform 0.45s cubic-bezier(0.16,1,0.3,1);will-change:transform;">
              ${['01 Kinetic', '02 Inertia', '03 Stagger', '04 Fluid', '05 Tactile'].map((lbl, idx) => `
                <div style="min-width:138px;height:130px;border-radius:14px;background:linear-gradient(145deg,#1b1b1b,#111);border:1px solid ${idx === 0 ? accent : 'rgba(255,255,255,0.12)'};padding:1rem;display:flex;flex-direction:column;justify-content:space-between;flex-shrink:0;">
                  <span style="font-family:var(--font-mono);font-size:0.7rem;color:${accent};">CARD 0${idx + 1}</span>
                  <strong style="font-family:var(--font-display);font-size:0.95rem;">${lbl}</strong>
                </div>
              `).join('')}
            </div>
            <div style="margin-top:0.85rem;display:flex;align-items:center;justify-content:space-between;font-family:var(--font-mono);font-size:0.72rem;color:#939393;">
              <span>Click arrows or drag</span>
              <div style="display:flex;gap:0.4rem;">
                <button type="button" class="demo-prev" style="padding:0.25rem 0.6rem;border-radius:99px;border:1px solid rgba(255,255,255,0.2);">←</button>
                <button type="button" class="demo-next" style="padding:0.25rem 0.6rem;border-radius:99px;border:1px solid rgba(255,255,255,0.2);">→</button>
              </div>
            </div>
          </div>`;
        const track = container.querySelector('.demo-htrack');
        let idx = 0;
        const move = (d) => {
          idx = Math.max(0, Math.min(3, idx + d));
          track.style.transform = `translate3d(${-idx * 135}px, 0, 0)`;
        };
        container.querySelector('.demo-prev').addEventListener('click', (e) => { e.stopPropagation(); move(-1); });
        container.querySelector('.demo-next').addEventListener('click', (e) => { e.stopPropagation(); move(1); });
        break;
      }

      case 'rotation-slider': {
        container.innerHTML = `
          <div style="position:relative;width:100%;height:100%;display:flex;align-items:center;justify-content:center;">
            <div class="rot-cards" style="position:relative;width:100%;height:165px;">
              ${['Aura', 'Pulse', 'Monolith', 'Drift'].map((name, i) => `
                <div class="rot-c" data-i="${i}" style="position:absolute;left:50%;top:50%;width:106px;height:126px;border-radius:14px;background:linear-gradient(155deg,#222,#121212);border:1px solid rgba(255,255,255,0.16);padding:0.8rem;display:flex;flex-direction:column;justify-content:space-between;transition:transform ${0.55 / speed}s cubic-bezier(0.16,1,0.3,1),border-color 0.3s ease;cursor:pointer;">
                  <span style="font-family:var(--font-mono);font-size:0.68rem;color:${accent};">0${i + 1}</span>
                  <strong style="font-family:var(--font-display);font-size:0.9rem;">${name}</strong>
                </div>
              `).join('')}
            </div>
            <span style="position:absolute;bottom:10px;font-family:var(--font-mono);font-size:0.7rem;color:#888;">Click any card to orbit</span>
          </div>`;
        const cards = [...container.querySelectorAll('.rot-c')];
        let active = 1;
        const layout = () => {
          cards.forEach((c, i) => {
            const diff = i - active;
            const yOff = Math.abs(diff) * 14;
            c.style.transform = `translate(-50%,-50%) translateX(${diff * 84}px) translateY(${yOff}px) rotate(${diff * 12}deg) scale(${diff === 0 ? 1.08 : 0.88})`;
            c.style.zIndex = String(10 - Math.abs(diff));
            c.style.borderColor = diff === 0 ? accent : 'rgba(255,255,255,0.14)';
          });
        };
        cards.forEach((c, i) => c.addEventListener('click', (e) => { e.stopPropagation(); active = i; layout(); }));
        layout();
        break;
      }

      case 'parallax-slider': {
        container.innerHTML = `
          <div style="position:relative;width:100%;height:100%;display:flex;align-items:center;justify-content:center;overflow:hidden;">
            <div data-d="14" style="position:absolute;inset:18px;border:1px dashed rgba(255,255,255,0.14);border-radius:16px;transition:transform 0.2s ease-out;"></div>
            <div data-d="34" style="position:absolute;width:130px;height:130px;border-radius:50%;background:radial-gradient(circle,${accent}55,transparent 70%);transition:transform 0.2s ease-out;"></div>
            <div data-d="58" style="position:relative;padding:0.8rem 1.4rem;border-radius:14px;background:#161616;border:1px solid ${accent};font-family:var(--font-display);font-weight:700;letter-spacing:-0.02em;transition:transform 0.18s ease-out;">DEPTH LAYER</div>
            <span style="position:absolute;bottom:10px;font-family:var(--font-mono);font-size:0.7rem;color:#888;">Move pointer across stage</span>
          </div>`;
        const onMove = (e) => {
          const r = container.getBoundingClientRect();
          const nx = (e.clientX - r.left) / r.width - 0.5;
          const ny = (e.clientY - r.top) / r.height - 0.5;
          container.querySelectorAll('[data-d]').forEach((el) => {
            const d = Number(el.dataset.d) * speed;
            el.style.transform = `translate3d(${nx * d}px, ${ny * d}px, 0)`;
          });
        };
        container.addEventListener('pointermove', onMove);
        cleanup = () => container.removeEventListener('pointermove', onMove);
        break;
      }

      case 'ribbon-drift': {
        const c = document.createElement('canvas');
        c.style.width = '100%';
        c.style.height = '100%';
        container.appendChild(c);
        const ctx = c.getContext('2d');
        let mx = 0.5, my = 0.5, t = 0, raf = 0;
        const onMove = (e) => {
          const r = c.getBoundingClientRect();
          mx = (e.clientX - r.left) / (r.width || 1);
          my = (e.clientY - r.top) / (r.height || 1);
        };
        c.addEventListener('pointermove', onMove);
        const loop = () => {
          const w = c.clientWidth || 320, h = c.clientHeight || 200;
          if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
          ctx.clearRect(0, 0, w, h);
          t += 0.03 * speed;
          for (let r = 0; r < 5; r++) {
            ctx.beginPath();
            ctx.strokeStyle = r === 4 ? '#ffffff' : accent;
            ctx.globalAlpha = 0.25 + r * 0.16;
            ctx.lineWidth = r === 4 ? 1.8 : 1.3;
            for (let x = 0; x <= w; x += 8) {
              const pull = Math.exp(-Math.abs(x / w - mx) * 5) * (my - 0.5) * 70;
              const y = h / 2 + Math.sin(x * 0.02 + t + r * 0.7) * 26 + pull;
              x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
            }
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
          raf = requestAnimationFrame(loop);
        };
        loop();
        cleanup = () => { cancelAnimationFrame(raf); c.removeEventListener('pointermove', onMove); };
        break;
      }

      case 'scroll-distortion': {
        container.innerHTML = `
          <div style="text-align:center;user-select:none;">
            <div class="distort-txt" style="font-family:var(--font-display);font-size:2rem;font-weight:700;letter-spacing:-0.04em;transition:transform 0.15s ease-out;">VELOCITY</div>
            <div style="margin-top:0.5rem;font-family:var(--font-mono);font-size:0.7rem;color:#888;">Swipe up &amp; down fast</div>
          </div>`;
        const txt = container.querySelector('.distort-txt');
        let lastY = 0, resetTimer = null;
        const onMove = (e) => {
          const vel = Math.max(-20, Math.min(20, (e.clientY - lastY) * 1.15 * speed));
          lastY = e.clientY;
          txt.style.transform = `skewY(${vel * 0.6}deg) scaleY(${1 + Math.abs(vel) * 0.015})`;
          txt.style.textShadow = `${vel * 0.55}px 0 ${accent}, ${-vel * 0.55}px 0 #63d69a`;
          clearTimeout(resetTimer);
          resetTimer = setTimeout(() => {
            txt.style.transform = 'skewY(0deg) scaleY(1)';
            txt.style.textShadow = 'none';
          }, 140);
        };
        container.addEventListener('pointermove', onMove);
        cleanup = () => container.removeEventListener('pointermove', onMove);
        break;
      }

      case '3d-portfolio-slider': {
        container.innerHTML = `
          <div style="perspective:800px;display:flex;align-items:center;justify-content:center;width:100%;height:100%;">
            <div class="tilt-card" style="width:185px;height:125px;border-radius:16px;background:linear-gradient(135deg,#1e1e1e,#111);border:1px solid ${accent};padding:1rem;display:flex;flex-direction:column;justify-content:space-between;box-shadow:0 20px 45px rgba(0,0,0,0.6);transition:transform 0.16s ease-out;">
              <span style="font-family:var(--font-mono);font-size:0.7rem;color:${accent};">3D TILT DECK</span>
              <strong style="font-family:var(--font-display);font-size:1.05rem;">Ragaza Reel '26</strong>
            </div>
          </div>`;
        const card = container.querySelector('.tilt-card');
        const onMove = (e) => {
          const r = container.getBoundingClientRect();
          const rx = ((e.clientY - r.top) / r.height - 0.5) * -28 * speed;
          const ry = ((e.clientX - r.left) / r.width - 0.5) * 28 * speed;
          card.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) translateZ(12px)`;
        };
        const onLeave = () => { card.style.transform = 'rotateX(0deg) rotateY(0deg)'; };
        container.addEventListener('pointermove', onMove);
        container.addEventListener('pointerleave', onLeave);
        cleanup = () => { container.removeEventListener('pointermove', onMove); container.removeEventListener('pointerleave', onLeave); };
        break;
      }

      case 'phantom-image-trail': {
        container.innerHTML = `<span style="font-family:var(--font-mono);font-size:0.76rem;color:#888;pointer-events:none;">Glide cursor to spawn trail</span>`;
        let lx = 0, ly = 0, n = 0;
        const labels = ['AURA', 'DRIFT', 'PULSE', 'KINETIC', 'VORTEX'];
        const onMove = (e) => {
          const r = container.getBoundingClientRect();
          const x = e.clientX - r.left, y = e.clientY - r.top;
          if (Math.hypot(x - lx, y - ly) < 34) return;
          lx = x; ly = y;
          const chip = document.createElement('div');
          chip.textContent = labels[n++ % labels.length];
          Object.assign(chip.style, {
            position: 'absolute', left: `${x}px`, top: `${y}px`,
            transform: `translate(-50%,-50%) rotate(${(Math.random() - 0.5) * 22}deg) scale(0.75)`,
            padding: '0.45rem 0.75rem', borderRadius: '10px',
            background: '#1a1a1a', border: `1px solid ${accent}`,
            fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: '#fff',
            pointerEvents: 'none', transition: 'transform 0.55s ease, opacity 0.55s ease', opacity: '1'
          });
          container.appendChild(chip);
          requestAnimationFrame(() => {
            chip.style.transform = `translate(-50%,-70%) rotate(${(Math.random() - 0.5) * 24}deg) scale(1.05)`;
            chip.style.opacity = '0';
          });
          setTimeout(() => chip.remove(), 580);
        };
        container.addEventListener('pointermove', onMove);
        cleanup = () => container.removeEventListener('pointermove', onMove);
        break;
      }

      case 'magnetic-cursor-dock': {
        container.innerHTML = `
          <div style="display:flex;gap:0.75rem;">
            ${['Launch', 'Clone', 'Ship'].map((label) => `
              <button type="button" class="demo-mag" style="padding:0.65rem 1.15rem;border-radius:999px;background:#1a1a1a;border:1px solid ${accent};font-size:0.85rem;font-weight:600;transition:transform 0.2s cubic-bezier(0.16,1,0.3,1);">${label}</button>
            `).join('')}
          </div>`;
        container.querySelectorAll('.demo-mag').forEach((btn) => {
          btn.addEventListener('pointermove', (e) => {
            const r = btn.getBoundingClientRect();
            const dx = (e.clientX - (r.left + r.width / 2)) * 0.4 * speed;
            const dy = (e.clientY - (r.top + r.height / 2)) * 0.4 * speed;
            btn.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
          });
          btn.addEventListener('pointerleave', () => { btn.style.transform = 'translate3d(0,0,0)'; });
        });
        break;
      }

      case 'kinetic-matrix-reveal': {
        const targetText = 'RAGAZA STUDIO';
        container.innerHTML = `
          <div style="text-align:center;">
            <div class="mat-el" style="font-family:var(--font-mono);font-size:1.35rem;font-weight:600;letter-spacing:0.12em;color:${accent};cursor:pointer;">${targetText}</div>
            <div style="margin-top:0.55rem;font-family:var(--font-mono);font-size:0.7rem;color:#888;">Hover or click to decode</div>
          </div>`;
        const el = container.querySelector('.mat-el');
        const pool = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#*';
        let timer = null;
        const run = () => {
          clearInterval(timer);
          let iter = 0;
          timer = setInterval(() => {
            el.textContent = targetText.split('').map((c, i) => {
              if (c === ' ') return ' ';
              return i < iter ? c : pool[Math.floor(Math.random() * pool.length)];
            }).join('');
            iter += 0.55 * speed;
            if (iter >= targetText.length) { el.textContent = targetText; clearInterval(timer); }
          }, 28);
        };
        el.addEventListener('mouseenter', run);
        el.addEventListener('click', (e) => { e.stopPropagation(); run(); });
        cleanup = () => clearInterval(timer);
        break;
      }

      case 'split-letter-roll': {
        container.innerHTML = `
          <button type="button" class="btn btn-primary" style="background:${accent};">
            <span class="split-roll-demo" style="display:inline-flex;overflow:hidden;line-height:1.2;">Hover To Roll</span>
          </button>`;
        const sp = container.querySelector('.split-roll-demo');
        if (window.Ragaza && window.Ragaza.enhanceSplitText) {
          sp.className = 'split-roll';
          window.Ragaza.enhanceSplitText(sp);
        }
        break;
      }

      case 'spider-constellation': {
        const c = document.createElement('canvas');
        c.style.width = '100%'; c.style.height = '100%';
        container.appendChild(c);
        const ctx = c.getContext('2d');
        const pts = Array.from({ length: 24 }, () => ({
          x: Math.random(), y: Math.random(),
          vx: (Math.random() - 0.5) * 0.004, vy: (Math.random() - 0.5) * 0.004
        }));
        const m = { x: -100, y: -100 };
        const onMove = (e) => { const r = c.getBoundingClientRect(); m.x = e.clientX - r.left; m.y = e.clientY - r.top; };
        c.addEventListener('pointermove', onMove);
        let raf = 0;
        const loop = () => {
          const w = c.clientWidth || 300, h = c.clientHeight || 190;
          if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
          ctx.clearRect(0, 0, w, h);
          pts.forEach((p) => {
            p.x += p.vx * speed; p.y += p.vy * speed;
            if (p.x < 0 || p.x > 1) p.vx *= -1;
            if (p.y < 0 || p.y > 1) p.vy *= -1;
            const px = p.x * w, py = p.y * h;
            const d = Math.hypot(px - m.x, py - m.y);
            if (d < 95) {
              ctx.strokeStyle = accent;
              ctx.globalAlpha = 1 - d / 95;
              ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(m.x, m.y); ctx.stroke();
            }
            ctx.globalAlpha = 0.7;
            ctx.fillStyle = d < 95 ? accent : '#fff';
            ctx.beginPath(); ctx.arc(px, py, 2.1, 0, Math.PI * 2); ctx.fill();
          });
          ctx.globalAlpha = 1;
          raf = requestAnimationFrame(loop);
        };
        loop();
        cleanup = () => { cancelAnimationFrame(raf); c.removeEventListener('pointermove', onMove); };
        break;
      }

      case 'liquid-spotlight-grid': {
        container.innerHTML = `
          <div class="spot-demo" style="width:82%;height:72%;border-radius:16px;border:1px solid rgba(255,255,255,0.14);display:flex;align-items:center;justify-content:center;font-family:var(--font-mono);font-size:0.78rem;color:#d9d9d9;background:#141414;">
            Move pointer to illuminate
          </div>`;
        const box = container.querySelector('.spot-demo');
        const onMove = (e) => {
          const r = box.getBoundingClientRect();
          box.style.background = `radial-gradient(150px circle at ${e.clientX - r.left}px ${e.clientY - r.top}px, ${accent}44, #141414 72%)`;
        };
        container.addEventListener('pointermove', onMove);
        cleanup = () => container.removeEventListener('pointermove', onMove);
        break;
      }

      case 'aperture-transition': {
        container.innerHTML = `
          <div style="position:relative;width:100%;height:100%;display:flex;align-items:center;justify-content:center;">
            <div class="ap-veil" style="position:absolute;inset:0;background:${accent};clip-path:circle(0% at 50% 50%);transition:clip-path ${0.65 / speed}s cubic-bezier(0.76,0,0.24,1);display:flex;align-items:center;justify-content:center;font-family:var(--font-display);font-weight:700;color:#111;">ROUTE LOADED</div>
            <button type="button" class="btn btn-secondary btn-sm ap-btn" style="position:relative;z-index:2;">Trigger Iris Wipe</button>
          </div>`;
        const veil = container.querySelector('.ap-veil');
        const btn = container.querySelector('.ap-btn');
        let open = false;
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          open = !open;
          veil.style.clipPath = open ? 'circle(130% at 50% 50%)' : 'circle(0% at 50% 50%)';
          btn.textContent = open ? 'Reset Aperture' : 'Trigger Iris Wipe';
        });
        break;
      }

      case 'orbital-preloader': {
        container.innerHTML = `
          <div style="display:flex;flex-direction:column;align-items:center;gap:0.75rem;">
            <div style="width:68px;height:68px;border-radius:50%;border:2px solid #272727;border-top-color:${accent};display:flex;align-items:center;justify-content:center;font-family:var(--font-mono);font-size:0.82rem;" class="orb-spin">
              <span class="orb-pct">00%</span>
            </div>
            <button type="button" class="btn btn-ghost btn-sm orb-replay">Replay Loader</button>
          </div>`;
        const pctEl = container.querySelector('.orb-pct');
        let timer = null;
        const run = () => {
          clearInterval(timer);
          let p = 0;
          timer = setInterval(() => {
            p = Math.min(100, p + 4);
            pctEl.textContent = String(p).padStart(2, '0') + '%';
            if (p >= 100) clearInterval(timer);
          }, Math.max(15, 34 / speed));
        };
        run();
        container.querySelector('.orb-replay').addEventListener('click', (e) => { e.stopPropagation(); run(); });
        cleanup = () => clearInterval(timer);
        break;
      }

      default: {
        container.innerHTML = `
          <div style="display:flex;flex-direction:column;align-items:center;gap:0.65rem;">
            <span class="kbd" style="font-size:0.85rem;padding:0.35rem 0.7rem;border-color:${accent};">⌘K</span>
            <button type="button" class="btn btn-secondary btn-sm open-cmd-demo">Open Command Menu</button>
          </div>`;
        const btn = container.querySelector('.open-cmd-demo');
        if (btn) btn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (window.Ragaza && window.Ragaza.openCommandPalette) window.Ragaza.openCommandPalette();
        });
      }
    }

    return cleanup;
  }

  return { mountHeroCanvas, mountEffectDemo };
})();
