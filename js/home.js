/* ==========================================================================
   Ragaza Studio — Homepage V3 Interactive Controllers
   (Hero Canvas, #why 3-Tab Stage, Scroll-Scrubbed Text, Risk-vs-Fix, Spot the Jank)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Hero Interactive 3D WebGL Shader Sculpture (with 2D Canvas fallback)
  const heroCanvas = document.getElementById('heroCanvas');
  if (heroCanvas) {
    if (window.RagazaWebGL) {
      window.RagazaWebGL.mountHero3D(heroCanvas);
    } else if (window.RagazaDemos) {
      window.RagazaDemos.mountHeroCanvas(heroCanvas);
    }
  }

  // 2. Section 1 (#why) — Interactive 3-Tab Dark Stage inside Light Band
  const WHY_TABS = [
    {
      num: '01 / 03',
      title: 'Every moment, already built.',
      desc: 'Browse scroll reveals, magnetic cursors, kinetic typography, and 60fps canvas scenes refined across real client launches. Interact with any effect live before dropping it into your repository.',
      render(container) {
        container.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.85rem;">
            <span class="mono" style="font-size:0.75rem;color:var(--primary);">LIVE INTERACTIVE PREVIEW</span>
            <div style="display:flex;gap:0.35rem;">
              <button type="button" class="pill-btn active" data-subdemo="ribbon-drift" style="padding:0.25rem 0.6rem;font-size:0.72rem;">Ribbon</button>
              <button type="button" class="pill-btn" data-subdemo="kinetic-matrix-reveal" style="padding:0.25rem 0.6rem;font-size:0.72rem;">Matrix</button>
              <button type="button" class="pill-btn" data-subdemo="phantom-image-trail" style="padding:0.25rem 0.6rem;font-size:0.72rem;">Trail</button>
            </div>
          </div>
          <div id="whyLiveDemo" style="flex:1;min-height:240px;background:#0a0a0a;border:1px solid rgba(255,255,255,0.1);border-radius:14px;position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;"></div>`;
        const stage = container.querySelector('#whyLiveDemo');
        let cleanup = window.RagazaDemos.mountEffectDemo(stage, 'ribbon-drift');
        container.querySelectorAll('[data-subdemo]').forEach((b) => {
          b.addEventListener('click', () => {
            container.querySelectorAll('[data-subdemo]').forEach((x) => x.classList.toggle('active', x === b));
            cleanup();
            cleanup = window.RagazaDemos.mountEffectDemo(stage, b.dataset.subdemo);
          });
        });
        return () => cleanup();
      }
    },
    {
      num: '02 / 03',
      title: 'One command. Real files.',
      desc: 'Pull clean, readable HTML, CSS, and Vanilla JS files straight into your repository using the zero-dependency Python CLI—no obfuscated wrapper packages.',
      render(container) {
        container.innerHTML = `
          <div style="font-family:var(--font-mono);font-size:0.82rem;line-height:1.8;background:#0a0a0a;border:1px solid rgba(255,255,255,0.1);border-radius:14px;padding:1.25rem;flex:1;">
            <div style="color:#fff;">$ python3 scripts/ragaza_cli.py add <span id="cliTarget" style="color:var(--primary);">ribbon-drift</span></div>
            <div style="color:#777;">→ Resolving ragaza-studio registry...</div>
            <div style="color:#63d69a;">✓ exported-effects/<span class="cli-slug">ribbon-drift</span>.html</div>
            <div style="color:#63d69a;">✓ exported-effects/<span class="cli-slug">ribbon-drift</span>.css</div>
            <div style="color:#63d69a;">✓ exported-effects/<span class="cli-slug">ribbon-drift</span>.js</div>
            <div style="color:var(--primary);margin-top:0.5rem;">Ready for GitHub Pages · 0 dependencies added.</div>
          </div>
          <div style="display:flex;gap:0.45rem;margin-top:0.85rem;flex-wrap:wrap;">
            ${['ribbon-drift', 'rotation-slider', 'aperture-transition'].map((s, i) => `
              <button type="button" class="pill-btn ${i === 0 ? 'active' : ''}" data-slug="${s}" style="padding:0.3rem 0.7rem;font-size:0.74rem;">${s}</button>
            `).join('')}
          </div>`;
        container.querySelectorAll('[data-slug]').forEach((b) => {
          b.addEventListener('click', () => {
            container.querySelectorAll('[data-slug]').forEach((x) => x.classList.toggle('active', x === b));
            container.querySelector('#cliTarget').textContent = b.dataset.slug;
            container.querySelectorAll('.cli-slug').forEach((el) => (el.textContent = b.dataset.slug));
          });
        });
        return () => {};
      }
    },
    {
      num: '03 / 03',
      title: 'Your brand, your timing.',
      desc: 'Every easing curve, radius, and accent color lives in transparent CSS custom properties and vanilla JS parameters. Drag the controls to mutate the motion live.',
      render(container) {
        container.innerHTML = `
          <div style="flex:1;min-height:175px;background:#0a0a0a;border:1px solid rgba(255,255,255,0.1);border-radius:14px;display:flex;align-items:center;justify-content:center;margin-bottom:1rem;">
            <div id="whyOrb" style="width:68px;height:68px;border-radius:12px;background:linear-gradient(135deg,#ff5f00,#ff9253);box-shadow:0 0 32px rgba(255,95,0,0.45);transition:transform 0.45s cubic-bezier(0.34,1.56,0.64,1),border-radius 0.35s ease;"></div>
          </div>
          <div style="display:grid;gap:0.6rem;font-family:var(--font-mono);font-size:0.76rem;">
            <label style="display:flex;justify-content:space-between;align-items:center;"><span>Scale</span><input id="wScale" type="range" min="0.6" max="1.6" step="0.05" value="1" style="accent-color:var(--primary);width:55%;" /></label>
            <label style="display:flex;justify-content:space-between;align-items:center;"><span>Radius</span><input id="wRad" type="range" min="0" max="50" step="1" value="12" style="accent-color:var(--primary);width:55%;" /></label>
            <label style="display:flex;justify-content:space-between;align-items:center;"><span>Rotate</span><input id="wRot" type="range" min="-180" max="180" step="5" value="0" style="accent-color:var(--primary);width:55%;" /></label>
          </div>`;
        const orb = container.querySelector('#whyOrb');
        const upd = () => {
          orb.style.transform = `scale(${container.querySelector('#wScale').value}) rotate(${container.querySelector('#wRot').value}deg)`;
          orb.style.borderRadius = `${container.querySelector('#wRad').value}px`;
        };
        container.querySelectorAll('input').forEach((inp) => inp.addEventListener('input', upd));
        return () => {};
      }
    }
  ];

  const whyStage = document.getElementById('whyStageContainer');
  let whyCleanup = () => {};
  function selectWhyTab(idx) {
    const t = WHY_TABS[idx];
    if (!t || !whyStage) return;
    document.getElementById('whyStepNum').textContent = t.num;
    document.getElementById('whyTitle').textContent = t.title;
    document.getElementById('whyDesc').textContent = t.desc;
    document.querySelectorAll('[data-why-tab]').forEach((b, i) => {
      b.classList.toggle('active', i === idx);
      b.setAttribute('aria-selected', String(i === idx));
    });
    whyCleanup();
    whyCleanup = t.render(whyStage);
  }
  document.querySelectorAll('[data-why-tab]').forEach((b) => {
    b.addEventListener('click', () => selectWhyTab(Number(b.dataset.whyTab)));
  });
  window.RagazaSelectWhyTab = selectWhyTab;
  selectWhyTab(0);

  // 3. Section 2 (#explain-vault) — Prepare words for ScrollTrigger / fallback scroll scrub
  const scrubEl = document.getElementById('scrubParagraph');
  if (scrubEl) {
    const words = scrubEl.textContent.trim().split(/\s+/);
    const accents = new Set(['black', 'box.', 'UI', 'kit.']);
    scrubEl.innerHTML = words
      .map((w) => `<span class="scrub-word ${accents.has(w) ? 'accent' : ''}">${w}</span>`)
      .join(' ');
    // Only use native scroll fallback if GSAP ScrollTrigger is NOT loaded
    if (typeof window.ScrollTrigger === 'undefined') {
      const spans = [...scrubEl.querySelectorAll('.scrub-word')];
      const onScroll = () => {
        const r = scrubEl.getBoundingClientRect();
        const vh = window.innerHeight;
        const progress = Math.max(0, Math.min(1, (vh * 0.82 - r.top) / (r.height + vh * 0.35)));
        const litCount = Math.floor(progress * spans.length);
        spans.forEach((sp, i) => sp.classList.toggle('lit', i <= litCount));
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }
  }

  // 4. Section 3 (#problem-fixes) — Interactive Row Selection
  document.querySelectorAll('#pfRows .pf-row').forEach((row) => {
    row.addEventListener('mouseenter', () => {
      document.querySelectorAll('#pfRows .pf-row').forEach((r) => r.classList.remove('active'));
      row.classList.add('active');
    });
  });

  // 5. Section 4 (#explore-the-effects) — 4 Featured Playable Moments
  const momentsGrid = document.getElementById('featuredMomentsGrid');
  if (momentsGrid && window.RagazaData && window.RagazaDemos) {
    const featured = window.RagazaData.effects.filter((e) => e.featured);
    momentsGrid.innerHTML = featured.map((ef) => `
      <article class="moment-card reveal">
        <div class="moment-stage" id="moment-${ef.id}"></div>
        <div class="moment-body">
          <div>
            <h3 class="type-h3">${ef.name}</h3>
            <span class="mono" style="font-size:0.76rem;color:var(--light-grey);">${ef.categoryLabel}</span>
          </div>
          <div style="display:flex;align-items:center;gap:0.65rem;">
            <span class="badge ${ef.tier === 'free' ? 'badge-free' : 'badge-pro'}">${ef.tier}</span>
            <a href="effects.html?effect=${ef.id}" class="hx-btn btn-secondary btn-sm">Inspect</a>
          </div>
        </div>
      </article>
    `).join('');

    featured.forEach((ef) => {
      const stage = document.getElementById(`moment-${ef.id}`);
      if (stage) window.RagazaDemos.mountEffectDemo(stage, ef.id);
    });
    document.querySelectorAll('#featuredMomentsGrid .reveal').forEach((el) => el.classList.add('visible'));
  }

  // 6. Easter Egg Mini-Game: Spot the Jank (triggered by orange period in H1)
  const jankModal = document.getElementById('jankModal');
  const openEgg = document.getElementById('easterEggOpen');
  if (jankModal && openEgg) {
    const orbA = document.querySelector('#jankBoxA .jank-orb');
    const orbB = document.querySelector('#jankBoxB .jank-orb');
    const scoreEl = document.getElementById('jankScore');
    let jankyIsA = true, score = 0, raf = 0, t = 0, frame = 0;

    function tickJank() {
      t += 0.045;
      frame++;
      const smoothX = 20 + ((Math.sin(t) + 1) / 2) * 160;
      if (jankyIsA) {
        orbB.style.left = `${smoothX}px`;
        if (frame % 7 === 0) orbA.style.left = `${smoothX + (Math.random() - 0.5) * 18}px`;
      } else {
        orbA.style.left = `${smoothX}px`;
        if (frame % 7 === 0) orbB.style.left = `${smoothX + (Math.random() - 0.5) * 18}px`;
      }
      raf = requestAnimationFrame(tickJank);
    }

    function openJank() {
      jankyIsA = Math.random() > 0.5;
      jankModal.classList.add('open');
      cancelAnimationFrame(raf);
      tickJank();
    }

    function closeJank() {
      jankModal.classList.remove('open');
      cancelAnimationFrame(raf);
    }

    openEgg.addEventListener('click', openJank);
    document.getElementById('jankClose').addEventListener('click', closeJank);
    jankModal.addEventListener('click', (e) => { if (e.target === jankModal) closeJank(); });

    const guess = (pickedA) => {
      if (pickedA === jankyIsA) {
        score++;
        scoreEl.textContent = String(score);
        window.Ragaza.toast('Nice eye! You spotted the dropped frames.');
        jankyIsA = Math.random() > 0.5;
      } else {
        window.Ragaza.toast('That one was silky 60fps! Try the other track.');
      }
    };
    document.getElementById('jankBoxA').addEventListener('click', () => guess(true));
    document.getElementById('jankBoxB').addEventListener('click', () => guess(false));
  }
});
