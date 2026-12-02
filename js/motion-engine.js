/* ==========================================================================
   Ragaza Studio — Motion Engine
   Lenis Smooth Scroll + GSAP 3 ScrollTrigger Pinned Sections + Horizontal Rail
   + Live FPS/Scroll HUD + Circular Aperture Page Transitions
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Lenis Smooth Inertia Scrolling + GSAP ScrollTrigger Sync
  if (!reduced && typeof window.Lenis !== 'undefined') {
    const lenis = new window.Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true
    });

    if (typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined') {
      window.gsap.registerPlugin(window.ScrollTrigger);
      lenis.on('scroll', window.ScrollTrigger.update);
      window.gsap.ticker.add((time) => lenis.raf(time * 1000));
      window.gsap.ticker.lagSmoothing(0);
    } else {
      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }
    window.RagazaLenis = lenis;
  }

  // 2. GSAP 3 + ScrollTrigger Pinned Choreography
  if (!reduced && typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined') {
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);

    // Hero Staggered Intro
    const heroTargets = document.querySelectorAll('.hero-v3-left h1, .hero-v3-right p, .hero-btn-row');
    if (heroTargets.length) {
      gsap.from(heroTargets, {
        y: 42,
        opacity: 0,
        duration: 1.05,
        stagger: 0.14,
        ease: 'power4.out',
        delay: sessionStorage.getItem('ragaza_v3_loader') === '1' ? 0.1 : 0.72
      });
    }

    // Desktop-only Pinned ScrollTrigger Sections (clean vertical flow on mobile)
    const mm = gsap.matchMedia();
    mm.add('(min-width: 1025px)', () => {
      // A. Pinned #why 3-Phase Pillar Scrub
      const whySec = document.getElementById('why');
      const whyBar = document.getElementById('whyProgressBar');
      if (whySec && typeof window.RagazaSelectWhyTab === 'function') {
        let lastTab = 0;
        ScrollTrigger.create({
          trigger: whySec,
          start: 'top top',
          end: '+=150%',
          pin: true,
          anticipatePin: 1,
          scrub: 0.4,
          onUpdate: (self) => {
            if (whyBar) whyBar.style.width = `${(self.progress * 100).toFixed(1)}%`;
            const tabIdx = self.progress < 0.34 ? 0 : self.progress < 0.68 ? 1 : 2;
            if (tabIdx !== lastTab) {
              lastTab = tabIdx;
              window.RagazaSelectWhyTab(tabIdx);
            }
          }
        });
      }

      // B. Pinned #explain-vault Word-by-Word Scrub
      const explainSec = document.getElementById('explain-vault');
      const scrubWords = document.querySelectorAll('#scrubParagraph .scrub-word');
      if (explainSec && scrubWords.length) {
        ScrollTrigger.create({
          trigger: explainSec,
          start: 'top top',
          end: '+=120%',
          pin: true,
          anticipatePin: 1,
          scrub: 0.5,
          onUpdate: (self) => {
            const litCount = Math.floor(self.progress * scrubWords.length);
            scrubWords.forEach((sp, i) => sp.classList.toggle('lit', i <= litCount));
          }
        });
      }

      // C. Pinned Horizontal Showcase Rail (#explore-the-effects)
      const exploreSec = document.getElementById('explore-the-effects');
      const rail = document.getElementById('featuredMomentsGrid');
      const railBar = document.getElementById('exploreProgressBar');
      if (exploreSec && rail) {
        rail.classList.add('moments-rail');
        const getScrollAmt = () => Math.max(0, rail.scrollWidth - exploreSec.clientWidth + 120);
        gsap.to(rail, {
          x: () => -getScrollAmt(),
          ease: 'none',
          scrollTrigger: {
            trigger: exploreSec,
            start: 'top top',
            end: () => `+=${Math.max(900, getScrollAmt() * 1.15)}`,
            pin: true,
            pinSpacing: true,
            anticipatePin: 1,
            scrub: 0.6,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (railBar) railBar.style.width = `${(self.progress * 100).toFixed(1)}%`;
            }
          }
        });
      }

      // Refresh ScrollTrigger once fonts & dynamic cards finish laying out
      window.addEventListener('load', () => ScrollTrigger.refresh());
      setTimeout(() => ScrollTrigger.refresh(), 250);
    });

    // Staggered Risk-vs-Fix Rows (All viewports)
    const pfRows = document.querySelectorAll('#pfRows .pf-row');
    if (pfRows.length) {
      gsap.from(pfRows, {
        y: 26,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: { trigger: '#pfRows', start: 'top 82%', once: true }
      });
    }
  }

  // 3. Live FPS & Scroll Telemetry HUD Pill
  const hud = document.createElement('div');
  hud.className = 'rs-hud';
  hud.setAttribute('aria-hidden', 'true');
  hud.innerHTML = `<span class="hud-dot"></span><span id="hudFps">60 FPS</span><span class="hud-sep">·</span><span id="hudPct">00%</span>`;
  document.body.appendChild(hud);

  const fpsEl = hud.querySelector('#hudFps');
  const pctEl = hud.querySelector('#hudPct');
  let frames = 0;
  let last = performance.now();

  (function measureFps(now) {
    frames++;
    if (now - last >= 500) {
      const fps = Math.min(120, Math.round((frames * 1000) / (now - last)));
      fpsEl.textContent = `${fps} FPS`;
      frames = 0;
      last = now;
    }
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.min(100, Math.max(0, Math.round((window.scrollY / maxScroll) * 100)));
    pctEl.textContent = `${String(pct).padStart(2, '0')}%`;
    requestAnimationFrame(measureFps);
  })(performance.now());

  // 4. Circular Aperture Page Transition on Internal HTML Navigation
  if (!reduced) {
    const veil = document.createElement('div');
    veil.className = 'rs-page-veil';
    document.body.appendChild(veil);

    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href]');
      if (!link) return;
      const href = link.getAttribute('href');
      if (
        !href ||
        href.startsWith('#') ||
        href.startsWith('http') ||
        href.startsWith('mailto:') ||
        link.target === '_blank' ||
        e.metaKey || e.ctrlKey || e.shiftKey
      ) return;

      e.preventDefault();
      veil.style.setProperty('--cx', `${e.clientX}px`);
      veil.style.setProperty('--cy', `${e.clientY}px`);
      veil.classList.add('closing');
      setTimeout(() => { window.location.href = href; }, 340);
    });
  }
});
