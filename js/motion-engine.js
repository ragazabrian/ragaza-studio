/* ==========================================================================
   Ragaza Studio — Motion Engine
   Lenis Smooth Scroll + GSAP 3 ScrollTrigger Choreography + FPS/Scroll HUD
   + Circular Aperture Page Transitions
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

  // 2. GSAP 3 + ScrollTrigger Motion Choreography
  if (!reduced && typeof window.gsap !== 'undefined') {
    const gsap = window.gsap;
    if (typeof window.ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(window.ScrollTrigger);
    }

    // Staggered Hero Intro
    const heroTargets = document.querySelectorAll('.hero-v3-left h1, .hero-v3-right p, .hero-btn-row');
    if (heroTargets.length) {
      gsap.from(heroTargets, {
        y: 38,
        opacity: 0,
        duration: 1.05,
        stagger: 0.14,
        ease: 'power4.out',
        delay: sessionStorage.getItem('ragaza_v3_loader') === '1' ? 0.12 : 0.75
      });
    }

    // ScrollTrigger Staggered Risk-vs-Fix Rows
    if (typeof window.ScrollTrigger !== 'undefined') {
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

      // Subtle Parallax Elevation on Featured Moment Cards
      document.querySelectorAll('.moment-card').forEach((card, idx) => {
        gsap.fromTo(
          card,
          { y: idx % 2 === 0 ? 24 : 44 },
          {
            y: idx % 2 === 0 ? -12 : 12,
            ease: 'none',
            scrollTrigger: {
              trigger: card,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.8
            }
          }
        );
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
