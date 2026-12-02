/* ==========================================================================
   Ragaza Studio — Core Shell, Navigation, Cursor, Cmd+K, Reveal & Utilities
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

    // Navbar
    const navMount = document.getElementById('site-nav-mount');
    if (navMount) {
      navMount.innerHTML = `
        <header class="site-nav" id="siteNav">
          <div class="nav-inner">
            <a href="index.html" class="brand-logo" aria-label="Ragaza Studio Home">
              <img src="assets/favicon.svg" alt="Ragaza Studio Logo" width="32" height="32" />
              <span>Ragaza Studio</span>
              <span class="studio-tag">Vault</span>
            </a>

            <nav aria-label="Main navigation">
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
              <button type="button" class="cmd-trigger" id="cmdTriggerBtn" title="Search Ragaza Studio">
                <span>Search vault...</span>
                <span class="kbd">⌘K</span>
              </button>
              <a href="signin.html" class="btn btn-sm ${user ? 'btn-secondary' : 'btn-primary'} magnetic">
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

    // Footer
    const footerMount = document.getElementById('site-footer-mount');
    if (footerMount) {
      footerMount.innerHTML = `
        <footer class="site-footer">
          <div class="container">
            <div class="footer-cta reveal">
              <span class="eyebrow"><span class="dot"></span> Source-First Motion System</span>
              <h2 style="margin-top:1.25rem;">Build the Interaction Layer Your Website Is Missing<span class="text-primary">.</span></h2>
              <p class="section-lead" style="max-width:560px;margin:0 auto 2rem;">
                Pure HTML, CSS, Vanilla JavaScript, and Python tooling. Zero black-box lock-in, GitHub Pages ready out of the box.
              </p>
              <div class="hero-cta-row" style="justify-content:center;margin-bottom:0;">
                <a href="effects.html" class="btn btn-primary btn-lg magnetic"><span class="split-roll">Browse All Effects</span></a>
                <a href="pricing.html" class="btn btn-secondary btn-lg magnetic"><span class="split-roll">Upgrade to Pro</span></a>
              </div>
              <p class="mono" style="font-size:0.78rem;color:var(--fg-muted);margin-top:1.25rem;">70+ effects free, forever. No credit card required.</p>
            </div>

            <div class="footer-grid">
              <div>
                <a href="index.html" class="brand-logo" style="margin-bottom:1rem;">
                  <img src="assets/favicon.svg" alt="Ragaza Studio" width="32" height="32" />
                  <span>Ragaza Studio</span>
                </a>
                <p style="font-size:0.9rem;color:var(--fg-muted);max-width:300px;line-height:1.6;">
                  The source-first interaction library &amp; motion studio for creative developers, agencies, and product teams.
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
                  <li><a href="docs.html#github-pages">GitHub Pages Preview</a></li>
                </ul>
              </div>
              <div class="footer-col">
                <h4>Studio</h4>
                <ul>
                  <li><a href="pricing.html">Pricing</a></li>
                  <li><a href="community.html">Community Showcase</a></li>
                  <li><a href="blog.html">Engineering Blog</a></li>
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
              <span class="mono" style="font-size:0.76rem;">Press <span class="kbd">⌘K</span> to search · Press <span class="kbd">M</span> to toggle magnetic cursor</span>
            </div>
          </div>
        </footer>`;
    }

    // Split text animation enhancement
    document.querySelectorAll('.split-roll').forEach(enhanceSplitText);

    // Navbar scroll state
    const siteNav = document.getElementById('siteNav');
    if (siteNav) {
      const onScroll = () => siteNav.classList.toggle('scrolled', window.scrollY > 24);
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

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
      mx = e.clientX;
      my = e.clientY;
      dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
    }, { passive: true });

    function loop() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      requestAnimationFrame(loop);
    }
    loop();

    document.addEventListener('mouseover', (e) => {
      const interactive = e.target.closest('a, button, input, .effect-card, .moment-card, .cli-pill');
      document.body.classList.toggle('cursor-hover', Boolean(interactive));
    });

    // Magnetic button pull
    document.querySelectorAll('.magnetic').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.2;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.2;
        el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      });
      el.addEventListener('pointerleave', () => {
        el.style.transform = '';
      });
    });

    // Press M to toggle custom cursor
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

  function initSpotlightCards() {
    document.querySelectorAll('.step-card, .bento-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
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
    }, { threshold: 0.12 });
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
        : `<div style="padding:1.5rem;text-align:center;color:var(--fg-muted);font-size:0.9rem;">No matches found for "${q}"</div>`;
    }

    function open() {
      modal.classList.add('open');
      input.value = '';
      render('');
      setTimeout(() => input.focus(), 40);
    }

    function close() {
      modal.classList.remove('open');
    }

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
        document.querySelectorAll('[data-period-label]').forEach((el) => {
          el.textContent = plan === 'quarterly' ? '/quarter' : plan === 'yearly' ? '/year' : 'one-time';
        });
      });
    });
  }

  function initPreloader() {
    const pre = document.getElementById('rsPreloader');
    if (!pre) return;
    if (sessionStorage.getItem('ragaza_preloader_played') === '1') {
      pre.remove();
      return;
    }
    const countEl = pre.querySelector('.preloader-num');
    const barEl = pre.querySelector('.preloader-bar');
    let p = 0;
    const timer = setInterval(() => {
      p = Math.min(100, p + Math.floor(Math.random() * 14 + 8));
      if (countEl) countEl.textContent = String(p).padStart(2, '0');
      if (barEl) barEl.style.width = `${p}%`;
      if (p >= 100) {
        clearInterval(timer);
        sessionStorage.setItem('ragaza_preloader_played', '1');
        setTimeout(() => pre.classList.add('done'), 180);
        setTimeout(() => pre.remove(), 1100);
      }
    }, 45);
  }

  let openCmdFn = () => {};

  document.addEventListener('DOMContentLoaded', () => {
    initPreloader();
    mountShell();
    initCursor();
    initSpotlightCards();
    initScrollReveal();
    openCmdFn = initCommandPalette();
    initFaq();
    initPricingToggle();

    document.querySelectorAll('[data-copy]').forEach((el) => {
      el.addEventListener('click', () => copyText(el.dataset.copy, el.dataset.copyLabel || 'Copied!'));
    });
  });

  return {
    toast,
    copyText,
    enhanceSplitText,
    openCommandPalette: () => openCmdFn()
  };
})();
