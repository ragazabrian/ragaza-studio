/* ==========================================================================
   Ragaza Studio — Core Shell, Floating Glass Nav, Sound Engine, Cursor, Cmd+K
   ========================================================================== */

window.Ragaza = (function () {
  const NAV_ITEMS = [
    { href: 'effects.html', label: 'Effects' },
    { href: 'templates.html', label: 'Templates' },
    { href: 'docs.html', label: 'Docs' },
    { href: 'pricing.html', label: 'Pricing' },
    { href: 'community.html', label: 'Community' },
    { href: 'blog.html', label: 'Blog' }
  ];

  let soundEnabled = localStorage.getItem('ragaza_sound') === 'on';
  let audioCtx = null;

  function playClickSound(freq = 540) {
    if (!soundEnabled) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.035, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.06);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.06);
    } catch (_) {}
  }

  function currentPage() {
    const p = window.location.pathname.split('/').pop();
    return p || 'index.html';
  }

  function enhanceSplitText(el) {
    if (!el || el.dataset.splitDone) return;
    const text = el.textContent.trim();
    el.dataset.splitDone = '1';
    el.innerHTML = [...text]
      .map((ch, i) => `<span class="char" style="--i:${i}" data-char="${ch === ' ' ? '\u00A0' : ch}">${ch === ' ' ? '&nbsp;' : ch}</span>`)
      .join('');
  }

  function toast(message) {
    let el = document.querySelector('.rs-toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'rs-toast';
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function copyText(text, label) {
    playClickSound(680);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => toast(label || 'Copied to clipboard'));
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      toast(label || 'Copied to clipboard');
    }
  }

  function mountShell() {
    const page = currentPage();
    const user = localStorage.getItem('ragaza_user');

    // Floating Glassmorphic Pill Navbar
    const navMount = document.getElementById('site-nav-mount');
    if (navMount) {
      navMount.innerHTML = `
        <header class="site-nav" id="siteNav">
          <div class="nav-inner">
            <a href="index.html" class="brand-logo" aria-label="Ragaza Studio Home">
              <img src="assets/favicon.svg" alt="Ragaza Studio" width="26" height="26" />
              <span>Ragaza Studio</span>
            </a>

            <nav class="nav-pill-group" aria-label="Main navigation">
              <ul class="nav-links">
                ${NAV_ITEMS.map((item) => `
                  <li>
                    <a href="${item.href}" class="nav-link ${page === item.href ? 'active' : ''}">
                      <span class="split-roll">${item.label}</span>
                    </a>
                  </li>
                `).join('')}
              </ul>
            </nav>

            <div class="nav-actions">
              <button type="button" class="sound-btn ${soundEnabled ? 'on' : ''}" id="soundToggleBtn" title="Toggle UI micro-sounds">
                <span class="sound-bars"><i></i><i></i><i></i></span>
                <span>${soundEnabled ? 'SFX On' : 'SFX'}</span>
              </button>
              <button type="button" class="cmd-trigger" id="cmdTriggerBtn" title="Search Ragaza Studio">
                <span class="kbd">⌘K</span>
              </button>
              <a href="signin.html" class="hx-btn btn-sm btn-primary">
                <span class="split-roll">${user ? user : 'Sign In'}</span>
              </a>
              <button type="button" class="hamburger" id="hamburgerBtn" aria-label="Toggle Menu" aria-expanded="false">
                <span></span><span></span>
              </button>
            </div>
          </div>
        </header>
        <div class="mobile-drawer" id="mobileDrawer">
          ${NAV_ITEMS.map((item) => `<a href="${item.href}">${item.label}</a>`).join('')}
          <a href="signin.html">${user ? 'Account (' + user + ')' : 'Sign In'}</a>
          <a href="legal.html#license">License &amp; Legal</a>
        </div>`;
    }

    // Editorial Dark Footer
    const footerMount = document.getElementById('site-footer-mount');
    if (footerMount) {
      footerMount.innerHTML = `
        <footer class="site-footer section-x">
          <div class="container" style="padding-inline:0;">
            <div class="footer-cta-block reveal">
              <div>
                <h2 class="type-h1" style="max-width:14ch;">
                  Build the Interaction Layer Your Website is Missing<span class="text-primary">.</span>
                </h2>
                <p class="mono" style="font-size:0.82rem;color:var(--light-grey);margin-top:1rem;">
                  70+ effects free, forever. No credit card.
                </p>
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:0.85rem;">
                <a href="effects.html" class="hx-btn btn-primary btn-lg"><span class="split-roll">Browse All Effects</span></a>
                <a href="pricing.html" class="hx-btn btn-secondary btn-lg"><span class="split-roll">Upgrade to Pro</span></a>
              </div>
            </div>

            <div class="footer-grid">
              <div>
                <a href="index.html" style="display:inline-flex;align-items:center;gap:0.65rem;font-family:var(--font-display);font-size:1.15rem;margin-bottom:1rem;">
                  <img src="assets/favicon.svg" alt="Ragaza Studio" width="28" height="28" style="border-radius:6px;" />
                  <span>Ragaza Studio</span>
                </a>
                <p style="font-size:0.9rem;color:var(--light-grey);max-width:300px;line-height:1.6;">
                  Source-first interaction effects, motion systems, and studio templates in pure HTML, CSS, Vanilla JS, and Python.
                </p>
              </div>
              <div class="footer-col">
                <h4>Vault</h4>
                <ul>
                  <li><a href="effects.html">All Effects</a></li>
                  <li><a href="effects.html?cat=scroll-effects">Scroll Effects</a></li>
                  <li><a href="effects.html?cat=webgl-effects">WebGL &amp; Canvas</a></li>
                  <li><a href="effects.html?cat=text-animations">Text Animations</a></li>
                  <li><a href="templates.html">Templates</a></li>
                </ul>
              </div>
              <div class="footer-col">
                <h4>Developers</h4>
                <ul>
                  <li><a href="docs.html#installation">Installation</a></li>
                  <li><a href="docs.html#cli">Python CLI</a></li>
                  <li><a href="docs.html#tuning">Motion Tuning</a></li>
                  <li><a href="docs.html#github-pages">GitHub Pages</a></li>
                </ul>
              </div>
              <div class="footer-col">
                <h4>Studio</h4>
                <ul>
                  <li><a href="pricing.html">Pricing</a></li>
                  <li><a href="community.html">Community</a></li>
                  <li><a href="blog.html">Blog</a></li>
                  <li><a href="signin.html">Sign In</a></li>
                </ul>
              </div>
              <div class="footer-col">
                <h4>Legal</h4>
                <ul>
                  <li><a href="legal.html#license">License Agreement</a></li>
                  <li><a href="legal.html#terms">Terms of Service</a></li>
                  <li><a href="legal.html#privacy">Privacy Policy</a></li>
                  <li><a href="legal.html#refund">Refund Policy</a></li>
                </ul>
              </div>
            </div>

            <div class="footer-bottom">
              <span>© 2026 Ragaza Studio. All Rights Reserved.</span>
              <span class="mono" style="font-size:0.76rem;">Press <span class="kbd">⌘K</span> to search · Press <span class="kbd">M</span> to toggle cursor</span>
            </div>
          </div>
        </footer>`;
    }

    document.querySelectorAll('.split-roll').forEach(enhanceSplitText);

    // Sound toggle
    const soundBtn = document.getElementById('soundToggleBtn');
    if (soundBtn) {
      soundBtn.addEventListener('click', () => {
        soundEnabled = !soundEnabled;
        localStorage.setItem('ragaza_sound', soundEnabled ? 'on' : 'off');
        soundBtn.classList.toggle('on', soundEnabled);
        soundBtn.querySelector('span:last-child').textContent = soundEnabled ? 'SFX On' : 'SFX';
        if (soundEnabled) playClickSound(660);
        toast(soundEnabled ? 'UI Sound Effects On' : 'UI Sound Effects Off');
      });
    }

    document.addEventListener('pointerenter', (e) => {
      if (soundEnabled && e.target.closest && e.target.closest('a, button')) {
        playClickSound(440);
      }
    }, true);

    // Mobile drawer
    const burger = document.getElementById('hamburgerBtn');
    const drawer = document.getElementById('mobileDrawer');
    if (burger && drawer) {
      burger.addEventListener('click', () => {
        const open = drawer.classList.toggle('open');
        burger.classList.toggle('open', open);
        burger.setAttribute('aria-expanded', String(open));
      });
    }
  }

  function initCursor() {
    if (window.matchMedia('(hover: none), (pointer: coarse)').matches) return;
    const dot = document.createElement('div');
    const ring = document.createElement('div');
    dot.className = 'rs-cursor-dot';
    ring.className = 'rs-cursor-ring';
    document.body.append(dot, ring);

    let enabled = localStorage.getItem('ragaza_cursor') !== 'off';
    if (enabled) document.body.classList.add('custom-cursor-active');

    let mx = -100, my = -100, rx = -100, ry = -100;
    window.addEventListener('pointermove', (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
    }, { passive: true });

    (function loop() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      requestAnimationFrame(loop);
    })();

    document.addEventListener('mouseover', (e) => {
      document.body.classList.toggle('cursor-hover', Boolean(e.target.closest('a, button, input, .effect-card, .moment-card, .pf-row')));
    });

    window.addEventListener('keydown', (e) => {
      if (e.target.matches('input, textarea, select')) return;
      if (e.key.toLowerCase() === 'm' && !e.metaKey && !e.ctrlKey) {
        enabled = !enabled;
        localStorage.setItem('ragaza_cursor', enabled ? 'on' : 'off');
        document.body.classList.toggle('custom-cursor-active', enabled);
        toast(enabled ? 'Magnetic cursor enabled' : 'Magnetic cursor paused');
      }
    });
  }

  function initScrollReveal() {
    const items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('visible'));
      return;
    }
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    items.forEach((el) => obs.observe(el));
  }

  function initCommandPalette() {
    const modal = document.createElement('div');
    modal.className = 'modal-backdrop';
    modal.id = 'cmdModal';
    modal.innerHTML = `
      <div class="cmd-dialog" role="dialog" aria-modal="true" aria-label="Search Ragaza Studio">
        <div class="cmd-input-wrap">
          <span style="color:var(--primary);font-family:var(--font-mono);">⌘</span>
          <input type="text" class="cmd-input" id="cmdInput" placeholder="Jump to any page or interactive effect..." autocomplete="off" />
          <span class="kbd">ESC</span>
        </div>
        <div class="cmd-results" id="cmdResults"></div>
      </div>`;
    document.body.appendChild(modal);

    const input = modal.querySelector('#cmdInput');
    const results = modal.querySelector('#cmdResults');

    const pages = [
      { title: 'Home — Ragaza Studio', sub: 'Page · index.html', href: 'index.html' },
      { title: 'Effects Vault Explorer', sub: 'Page · effects.html', href: 'effects.html' },
      { title: 'Templates Showcase', sub: 'Page · templates.html', href: 'templates.html' },
      { title: 'Documentation & Python CLI', sub: 'Page · docs.html', href: 'docs.html' },
      { title: 'Pricing & Plans', sub: 'Page · pricing.html', href: 'pricing.html' },
      { title: 'Community Showcase', sub: 'Page · community.html', href: 'community.html' },
      { title: 'Engineering & Motion Blog', sub: 'Page · blog.html', href: 'blog.html' },
      { title: 'Sign In / Access Vault', sub: 'Page · signin.html', href: 'signin.html' },
      { title: 'Legal & License', sub: 'Page · legal.html', href: 'legal.html' }
    ];

    const effectItems = (window.RagazaData?.effects || []).map((ef) => ({
      title: ef.name,
      sub: `Effect · ${ef.categoryLabel} · ${ef.tier.toUpperCase()}`,
      href: `effects.html?effect=${ef.id}`
    }));

    const allItems = [...pages, ...effectItems];

    function render(query) {
      const q = (query || '').trim().toLowerCase();
      const filtered = allItems.filter((item) =>
        item.title.toLowerCase().includes(q) || item.sub.toLowerCase().includes(q)
      ).slice(0, 12);
      results.innerHTML = filtered.length
        ? filtered.map((item, idx) => `
            <a href="${item.href}" class="cmd-item ${idx === 0 ? 'selected' : ''}">
              <div>
                <div class="cmd-item-title">${item.title}</div>
                <div class="cmd-item-sub">${item.sub}</div>
              </div>
              <span class="kbd">↵</span>
            </a>`).join('')
        : `<div style="padding:1.5rem;text-align:center;color:var(--fg-muted);font-size:0.9rem;">No matches for "${q}"</div>`;
    }

    function open() { modal.classList.add('open'); input.value = ''; render(''); setTimeout(() => input.focus(), 40); }
    function close() { modal.classList.remove('open'); }

    input.addEventListener('input', () => render(input.value));
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
    const trigger = document.getElementById('cmdTriggerBtn');
    if (trigger) trigger.addEventListener('click', open);

    window.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        modal.classList.contains('open') ? close() : open();
      } else if (e.key === 'Escape' && modal.classList.contains('open')) {
        close();
      }
    });
    return open;
  }

  function initFaq() {
    document.querySelectorAll('.faq-trigger').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.faq-item');
        const wasOpen = item.classList.contains('open');
        item.parentElement.querySelectorAll('.faq-item').forEach((el) => el.classList.remove('open'));
        if (!wasOpen) item.classList.add('open');
        playClickSound(500);
      });
    });
  }

  function initPricingToggle() {
    const toggle = document.querySelector('[data-billing-toggle]');
    if (!toggle) return;
    const btns = toggle.querySelectorAll('.billing-btn');
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const plan = btn.dataset.plan;
        btns.forEach((b) => b.classList.toggle('active', b === btn));
        document.querySelectorAll('[data-price-quarterly]').forEach((el) => {
          const val = el.dataset[`price${plan.charAt(0).toUpperCase() + plan.slice(1)}`];
          if (val !== undefined) el.textContent = val;
        });
        const n1 = document.querySelector('[data-billed-note]');
        const n2 = document.querySelector('[data-billed-note-plus]');
        if (n1) n1.textContent = plan === 'yearly' ? 'Billed $79 yearly' : 'Billed $27 quarterly';
        if (n2) n2.textContent = plan === 'yearly' ? 'Billed $139 yearly' : 'Billed $49 quarterly';
        playClickSound(600);
      });
    });
  }

  function initPreloader() {
    const pre = document.getElementById('rsPreloader');
    if (!pre) return;
    if (sessionStorage.getItem('ragaza_v3_loader') === '1') {
      pre.remove();
      return;
    }
    sessionStorage.setItem('ragaza_v3_loader', '1');
    setTimeout(() => pre.classList.add('done'), 900);
    setTimeout(() => pre.remove(), 1800);
  }

  let openCmdFn = () => {};

  document.addEventListener('DOMContentLoaded', () => {
    initPreloader();
    mountShell();
    initCursor();
    initScrollReveal();
    openCmdFn = initCommandPalette();
    initFaq();
    initPricingToggle();

    document.querySelectorAll('[data-copy]').forEach((el) => {
      el.addEventListener('click', () => copyText(el.dataset.copy, el.dataset.copyLabel || 'Copied!'));
    });
  });

  return { toast, copyText, enhanceSplitText, openCommandPalette: () => openCmdFn() };
})();
