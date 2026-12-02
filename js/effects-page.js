/* ==========================================================================
   Ragaza Studio — Effects Vault Filter & Playground Controller
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const { categories, effects } = window.RagazaData;
  const grid = document.getElementById('effectsGrid');
  const pillsWrap = document.getElementById('categoryPills');
  const searchInput = document.getElementById('effectSearch');
  const countEl = document.getElementById('resultsCount');

  const params = new URLSearchParams(window.location.search);
  let activeCat = params.get('cat') || 'all';
  let activeTier = 'all';
  let query = '';
  let cardCleanups = [];

  // Render Category Pills
  pillsWrap.innerHTML = categories.map((c) => `
    <button type="button" class="pill-btn ${c.id === activeCat ? 'active' : ''}" data-cat="${c.id}">
      ${c.label} <span class="mono" style="opacity:0.65;font-size:0.75rem;margin-left:0.25rem;">${c.count}</span>
    </button>
  `).join('');

  pillsWrap.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cat]');
    if (!btn) return;
    activeCat = btn.dataset.cat;
    pillsWrap.querySelectorAll('.pill-btn').forEach((b) => b.classList.toggle('active', b === btn));
    renderGrid();
  });

  document.querySelectorAll('[data-tier]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTier = btn.dataset.tier;
      document.querySelectorAll('[data-tier]').forEach((b) => b.classList.toggle('active', b === btn));
      renderGrid();
    });
  });

  searchInput.addEventListener('input', () => {
    query = searchInput.value.trim().toLowerCase();
    renderGrid();
  });

  function renderGrid() {
    cardCleanups.forEach((fn) => fn());
    cardCleanups = [];

    const filtered = effects.filter((ef) => {
      const matchCat = activeCat === 'all' || ef.category === activeCat;
      const matchTier = activeTier === 'all' || ef.tier === activeTier;
      const matchQ = !query || ef.name.toLowerCase().includes(query) || ef.desc.toLowerCase().includes(query) || ef.tags.some((t) => t.includes(query));
      return matchCat && matchTier && matchQ;
    });

    countEl.textContent = `Showing ${filtered.length} of ${effects.length} interactive effects`;

    if (!filtered.length) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:4rem 1rem;color:var(--fg-muted);">No effects matched your filter. Try clearing the search.</div>`;
      return;
    }

    grid.innerHTML = filtered.map((ef) => `
      <article class="effect-card" data-open-effect="${ef.id}">
        <div class="effect-preview" id="preview-${ef.id}"></div>
        <div class="effect-card-body">
          <div class="effect-card-top">
            <h3>${ef.name}</h3>
            <span class="badge ${ef.tier === 'free' ? 'badge-free' : 'badge-pro'}">${ef.tier}</span>
          </div>
          <p>${ef.desc}</p>
          <div class="effect-card-foot">
            <span>${ef.categoryLabel}</span>
            <span style="color:var(--primary);">Open Playground →</span>
          </div>
        </div>
      </article>
    `).join('');

    filtered.forEach((ef) => {
      const stage = document.getElementById(`preview-${ef.id}`);
      if (stage) cardCleanups.push(window.RagazaDemos.mountEffectDemo(stage, ef.id));
    });
  }

  // Playground Modal
  const modal = document.getElementById('playgroundModal');
  const pgTitle = document.getElementById('pgTitle');
  const pgTier = document.getElementById('pgTier');
  const pgDesc = document.getElementById('pgDesc');
  const pgStage = document.getElementById('pgStage');
  const pgCodeBlock = document.getElementById('pgCodeBlock');
  const pgSpeed = document.getElementById('pgSpeed');
  const pgSpeedVal = document.getElementById('pgSpeedVal');
  const pgColor = document.getElementById('pgColor');

  let currentEffect = null;
  let currentLang = 'html';
  let pgCleanup = () => {};

  function mountPlaygroundStage() {
    if (!currentEffect) return;
    pgCleanup();
    pgCleanup = window.RagazaDemos.mountEffectDemo(pgStage, currentEffect.id, {
      speed: Number(pgSpeed.value),
      accent: pgColor.value
    });
  }

  function renderCode() {
    if (!currentEffect) return;
    pgCodeBlock.textContent = currentEffect.code[currentLang] || '';
  }

  function openPlayground(effectId) {
    const ef = effects.find((e) => e.id === effectId);
    if (!ef) return;
    currentEffect = ef;
    currentLang = 'html';
    pgTitle.textContent = ef.name;
    pgDesc.textContent = ef.desc;
    pgTier.textContent = ef.tier.toUpperCase();
    pgTier.className = `badge ${ef.tier === 'free' ? 'badge-free' : 'badge-pro'}`;
    pgSpeed.value = '1';
    pgSpeedVal.textContent = '1.0x';
    pgColor.value = '#ff5f00';
    document.querySelectorAll('#pgCodeTabs .code-tab').forEach((t) => t.classList.toggle('active', t.dataset.lang === 'html'));
    renderCode();
    modal.classList.add('open');
    mountPlaygroundStage();
  }

  function closePlayground() {
    pgCleanup();
    modal.classList.remove('open');
  }

  grid.addEventListener('click', (e) => {
    const card = e.target.closest('[data-open-effect]');
    if (card && !e.target.closest('button')) {
      openPlayground(card.dataset.openEffect);
    }
  });

  document.getElementById('pgCloseBtn').addEventListener('click', closePlayground);
  modal.addEventListener('click', (e) => { if (e.target === modal) closePlayground(); });
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal.classList.contains('open')) closePlayground(); });

  pgSpeed.addEventListener('input', () => {
    pgSpeedVal.textContent = `${Number(pgSpeed.value).toFixed(1)}x`;
    mountPlaygroundStage();
  });
  pgColor.addEventListener('input', mountPlaygroundStage);

  document.getElementById('pgCodeTabs').addEventListener('click', (e) => {
    const tab = e.target.closest('[data-lang]');
    if (!tab) return;
    currentLang = tab.dataset.lang;
    document.querySelectorAll('#pgCodeTabs .code-tab').forEach((t) => t.classList.toggle('active', t === tab));
    renderCode();
  });

  document.getElementById('pgCopyCode').addEventListener('click', () => {
    if (currentEffect) window.Ragaza.copyText(currentEffect.code[currentLang], `${currentLang.toUpperCase()} snippet copied!`);
  });

  document.getElementById('pgCopyCli').addEventListener('click', () => {
    if (currentEffect) window.Ragaza.copyText(currentEffect.cli, 'CLI command copied!');
  });

  renderGrid();

  // Deep-link support (?effect=ribbon-drift)
  const initialEffect = params.get('effect');
  if (initialEffect) openPlayground(initialEffect);
});
