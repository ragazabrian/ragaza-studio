/* ==========================================================================
   Ragaza Studio — Homepage Interactive Controllers
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Hero Interactive Shader Canvas
  const heroCanvas = document.getElementById('heroCanvas');
  if (heroCanvas && window.RagazaDemos) {
    window.RagazaDemos.mountHeroCanvas(heroCanvas);
  }

  // 2. Category Marquee (duplicated for seamless loop)
  const marquee = document.getElementById('categoryMarquee');
  if (marquee && window.RagazaData) {
    const cats = window.RagazaData.categories.filter((c) => c.id !== 'all');
    const html = cats.map((c) => `
      <a href="effects.html?cat=${c.id}" class="cat-pill">
        <span>${c.label}</span>
        <span class="count">${String(c.count).padStart(2, '0')}</span>
      </a>
    `).join('');
    marquee.innerHTML = html + html;
  }

  // 3. Step 01 Mini Live Demo Switcher
  const step1Stage = document.getElementById('step1Stage');
  let step1Cleanup = () => {};
  const mountStep1 = (id) => {
    step1Cleanup();
    step1Cleanup = window.RagazaDemos.mountEffectDemo(step1Stage, id);
  };
  if (step1Stage) {
    mountStep1('kinetic-matrix-reveal');
    document.querySelectorAll('[data-step1-demo]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-step1-demo]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        mountStep1(btn.dataset.step1Demo);
      });
    });
  }

  // 4. Step 02 Interactive CLI Simulator
  const cliOut = document.getElementById('cliSimOutput');
  if (cliOut) {
    document.querySelectorAll('[data-cli-sim]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-cli-sim]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const slug = btn.dataset.cliSim;
        cliOut.innerHTML = `
          <div class="line-cmd">$ python3 scripts/ragaza_cli.py add ${slug}</div>
          <div class="line-dim">→ Resolving ragaza-studio/${slug}...</div>
          <div class="line-ok">✓ Created effects/${slug}.html</div>
          <div class="line-ok">✓ Created effects/${slug}.css</div>
          <div class="line-ok">✓ Created effects/${slug}.js</div>
          <div class="line-accent">Ready to preview on GitHub Pages.</div>
        `;
      });
    });
  }

  // 5. Step 03 Live Physics Tuner
  const orb = document.getElementById('tunerOrb');
  const ctrlScale = document.getElementById('ctrlScale');
  const ctrlRadius = document.getElementById('ctrlRadius');
  const ctrlRotate = document.getElementById('ctrlRotate');
  const updateOrb = () => {
    if (!orb) return;
    const s = ctrlScale.value;
    const r = ctrlRadius.value;
    const rot = ctrlRotate.value;
    document.getElementById('valScale').textContent = `${Number(s).toFixed(2)}x`;
    document.getElementById('valRadius').textContent = `${r}px`;
    document.getElementById('valRotate').textContent = `${rot}°`;
    orb.style.transform = `scale(${s}) rotate(${rot}deg)`;
    orb.style.borderRadius = `${r}px`;
  };
  [ctrlScale, ctrlRadius, ctrlRotate].forEach((el) => el && el.addEventListener('input', updateOrb));

  // 6. Featured Interactive Moments Grid
  const momentsGrid = document.getElementById('featuredMomentsGrid');
  if (momentsGrid && window.RagazaData && window.RagazaDemos) {
    const featured = window.RagazaData.effects.filter((e) => e.featured);
    momentsGrid.innerHTML = featured.map((ef) => `
      <article class="moment-card reveal">
        <div class="moment-stage" id="moment-${ef.id}"></div>
        <div class="moment-body">
          <div class="moment-meta">
            <h3>${ef.name}</h3>
            <span>${ef.categoryLabel}</span>
          </div>
          <div style="display:flex;align-items:center;gap:0.65rem;">
            <span class="badge ${ef.tier === 'free' ? 'badge-free' : 'badge-pro'}">${ef.tier}</span>
            <a href="effects.html?effect=${ef.id}" class="btn btn-secondary btn-sm">Inspect</a>
          </div>
        </div>
      </article>
    `).join('');

    featured.forEach((ef) => {
      const stage = document.getElementById(`moment-${ef.id}`);
      if (stage) window.RagazaDemos.mountEffectDemo(stage, ef.id);
    });

    // Re-trigger reveal for dynamically inserted cards
    document.querySelectorAll('#featuredMomentsGrid .reveal').forEach((el) => el.classList.add('visible'));
  }
});
