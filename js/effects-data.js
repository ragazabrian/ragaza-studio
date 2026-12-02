/* ==========================================================================
   Ragaza Studio — Effects, Templates, Community & Blog Data Registry
   Pure Vanilla JS (Zero TSX / Zero Build Step)
   ========================================================================== */

window.RagazaData = {
  categories: [
    { id: 'all', label: 'All Effects', count: 16 },
    { id: 'scroll-effects', label: 'Scroll Effects', count: 3 },
    { id: 'text-animations', label: 'Text Animations', count: 2 },
    { id: 'webgl-effects', label: 'WebGL & Canvas', count: 3 },
    { id: 'carousels', label: 'Carousels', count: 2 },
    { id: 'cursor-effects', label: 'Cursor Effects', count: 2 },
    { id: 'buttons', label: 'Buttons', count: 1 },
    { id: 'navigation', label: 'Navigation', count: 1 },
    { id: 'page-transitions', label: 'Page Transitions', count: 1 },
    { id: 'loaders', label: 'Loaders', count: 1 }
  ],

  effects: [
    {
      id: 'horizontal-feature-reveal',
      name: 'Horizontal Feature Reveal',
      category: 'scroll-effects',
      categoryLabel: 'Scroll Effects',
      tier: 'free',
      featured: true,
      desc: 'Drag or scrub horizontally through staggered editorial cards with inertia damping and active index indicators.',
      tags: ['scroll', 'drag', 'cards', 'inertia'],
      cli: 'python3 scripts/ragaza_cli.py add horizontal-feature-reveal',
      code: {
        html: `<div class="rs-h-reveal" data-rs-hreveal>
  <div class="rs-h-track">
    <article class="rs-h-card">01 / Motion Identity</article>
    <article class="rs-h-card">02 / Source-First Code</article>
    <article class="rs-h-card">03 / Zero Lock-In</article>
  </div>
</div>`,
        css: `.rs-h-reveal { overflow: hidden; cursor: grab; }
.rs-h-track { display: flex; gap: 1rem; transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1); }
.rs-h-card { min-width: 220px; padding: 1.5rem; background: #161616; border: 1px solid #2b2b2b; border-radius: 16px; }`,
        js: `// Drag & wheel horizontal inertia controller
const track = document.querySelector('.rs-h-track');
let offset = 0;
track.parentElement.addEventListener('wheel', (e) => {
  e.preventDefault();
  offset = Math.max(-420, Math.min(0, offset - e.deltaY * 0.7));
  track.style.transform = \`translate3d(\${offset}px, 0, 0)\`;
}, { passive: false });`,
        python: `# Render via Python / Jinja2 template helper
def render_horizontal_reveal(cards):
    items = "".join(f'<article class="rs-h-card">{c}</article>' for c in cards)
    return f'<div class="rs-h-reveal"><div class="rs-h-track">{items}</div></div>'`
      }
    },
    {
      id: 'rotation-slider',
      name: 'Rotation Slider',
      category: 'carousels',
      categoryLabel: 'Carousels',
      tier: 'free',
      featured: true,
      desc: 'Orbital 3D arc carousel where cards fan along a curved radius with tactile prev/next rotation physics.',
      tags: ['3d', 'carousel', 'orbital'],
      cli: 'python3 scripts/ragaza_cli.py add rotation-slider',
      code: {
        html: `<div class="rs-rot-slider" data-angle="0">
  <div class="rs-rot-card">Aura</div>
  <div class="rs-rot-card">Kinetix</div>
  <div class="rs-rot-card">Monolith</div>
  <div class="rs-rot-card">Prism</div>
</div>`,
        css: `.rs-rot-slider { position: relative; height: 220px; perspective: 900px; }
.rs-rot-card { position: absolute; left: 50%; top: 50%; width: 130px; height: 150px; border-radius: 16px; transition: transform 0.65s cubic-bezier(0.16,1,0.3,1); }`,
        js: `function layoutOrbit(cards, active) {
  cards.forEach((c, i) => {
    const diff = i - active;
    c.style.transform = \`translate(-50%,-50%) translateX(\${diff * 115}px) rotate(\${diff * 14}deg) scale(\${diff === 0 ? 1.08 : 0.88})\`;
  });
}`,
        python: `import math
def orbit_positions(count, radius=140):
    return [(round(math.cos(i * 0.5) * radius, 2), round(math.sin(i * 0.5) * radius, 2)) for i in range(count)]`
      }
    },
    {
      id: 'parallax-slider',
      name: 'Parallax Slider',
      category: 'scroll-effects',
      categoryLabel: 'Scroll Effects',
      tier: 'pro',
      featured: true,
      desc: 'Multi-depth perspective layers that shift at independent velocities as you glide your pointer across the viewport.',
      tags: ['parallax', 'depth', 'pointer'],
      cli: 'python3 scripts/ragaza_cli.py add parallax-slider',
      code: {
        html: `<div class="rs-parallax">
  <div class="layer" data-depth="0.15">Background Grid</div>
  <div class="layer" data-depth="0.45">Midground Accent</div>
  <div class="layer" data-depth="0.85">Foreground Title</div>
</div>`,
        css: `.rs-parallax { position: relative; overflow: hidden; }
.rs-parallax .layer { transition: transform 0.25s ease-out; will-change: transform; }`,
        js: `stage.addEventListener('pointermove', (e) => {
  const r = stage.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5;
  const y = (e.clientY - r.top) / r.height - 0.5;
  stage.querySelectorAll('[data-depth]').forEach((el) => {
    const d = parseFloat(el.dataset.depth) * 48;
    el.style.transform = \`translate3d(\${x * d}px, \${y * d}px, 0)\`;
  });
});`,
        python: `# Compute parallax depth scale factors for static export
DEPTHS = [0.15, 0.45, 0.85]
def layer_attrs(index):
    return f'data-depth="{DEPTHS[index % len(DEPTHS)]}"'`
      }
    },
    {
      id: 'ribbon-drift',
      name: 'Ribbon Drift',
      category: 'webgl-effects',
      categoryLabel: 'WebGL & Canvas',
      tier: 'pro',
      featured: true,
      desc: 'Fluid harmonic sine-wave ribbons rendered at 60fps on HTML5 Canvas that bend toward your cursor velocity.',
      tags: ['canvas', 'ribbon', 'fluid', '60fps'],
      cli: 'python3 scripts/ragaza_cli.py add ribbon-drift',
      code: {
        html: `<canvas id="ribbon-canvas" width="600" height="260"></canvas>`,
        css: `#ribbon-canvas { width: 100%; height: 100%; display: block; background: #0a0a0a; }`,
        js: `function drawRibbon(ctx, w, h, t, mx, my) {
  ctx.clearRect(0, 0, w, h);
  for (let r = 0; r < 5; r++) {
    ctx.beginPath();
    ctx.strokeStyle = \`rgba(255, 95, 0, \${0.2 + r * 0.16})\`;
    for (let x = 0; x <= w; x += 8) {
      const y = h / 2 + Math.sin(x * 0.014 + t + r * 0.7) * (28 + my * 22);
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}`,
        python: `# Export ribbon color stops for Ragaza theme tokens
RIBBON_PALETTE = ["#ff5f00", "#ff7a2e", "#ff9253", "#ffffff"]`
      }
    },
    {
      id: 'scroll-distortion',
      name: 'Scroll Distortion',
      category: 'scroll-effects',
      categoryLabel: 'Scroll Effects',
      tier: 'pro',
      featured: false,
      desc: 'Velocity-sensitive skew and chromatic RGB split that reacts dynamically to rapid pointer or scroll momentum.',
      tags: ['distortion', 'skew', 'rgb'],
      cli: 'python3 scripts/ragaza_cli.py add scroll-distortion',
      code: {
        html: `<div class="rs-distort-item">RAGAZA MOTION</div>`,
        css: `.rs-distort-item { font-size: 2rem; font-weight: 700; transition: transform 0.15s ease-out; }`,
        js: `let lastY = 0;
stage.addEventListener('pointermove', (e) => {
  const vel = Math.max(-18, Math.min(18, (e.clientY - lastY) * 1.1));
  lastY = e.clientY;
  target.style.transform = \`skewY(\${vel * 0.45}deg) scaleY(\${1 + Math.abs(vel) * 0.01})\`;
  target.style.textShadow = \`\${vel * 0.5}px 0 #ff5f00, \${-vel * 0.5}px 0 #63d69a\`;
});`,
        python: `def clamp_velocity(delta, limit=18.0):
    return max(-limit, min(limit, delta))`
      }
    },
    {
      id: '3d-portfolio-slider',
      name: '3D Portfolio Slider',
      category: 'carousels',
      categoryLabel: 'Carousels',
      tier: 'pro',
      featured: false,
      desc: 'Interactive 3D stacked showcase deck with perspective tilt, depth z-indexing, and click-to-cycle transitions.',
      tags: ['3d', 'portfolio', 'stack'],
      cli: 'python3 scripts/ragaza_cli.py add 3d-portfolio-slider',
      code: {
        html: `<div class="rs-3d-deck"><div class="deck-card">Project 01</div></div>`,
        css: `.rs-3d-deck { perspective: 1000px; transform-style: preserve-3d; }`,
        js: `// Rotate card in 3D space based on local pointer coordinates
card.addEventListener('pointermove', (e) => {
  const r = card.getBoundingClientRect();
  const rx = ((e.clientY - r.top) / r.height - 0.5) * -20;
  const ry = ((e.clientX - r.left) / r.width - 0.5) * 20;
  card.style.transform = \`rotateX(\${rx}deg) rotateY(\${ry}deg)\`;
});`,
        python: `# Portfolio manifest generator
PROJECTS = [{"id": 1, "title": "Studio Kiro"}, {"id": 2, "title": "Monolith AI"}]`
      }
    },
    {
      id: 'phantom-image-trail',
      name: 'Phantom Image Trail',
      category: 'cursor-effects',
      categoryLabel: 'Cursor Effects',
      tier: 'free',
      featured: false,
      desc: 'Spawns stylized editorial cards along your cursor path with spring entrance, subtle rotation, and smooth fade-out.',
      tags: ['cursor', 'trail', 'editorial'],
      cli: 'python3 scripts/ragaza_cli.py add phantom-image-trail',
      code: {
        html: `<div class="rs-trail-zone">Move cursor here</div>`,
        css: `.trail-chip { position: absolute; pointer-events: none; transition: transform 0.65s ease, opacity 0.65s ease; }`,
        js: `zone.addEventListener('pointermove', (e) => {
  if (Math.hypot(e.clientX - lx, e.clientY - ly) < 38) return;
  lx = e.clientX; ly = e.clientY;
  spawnChip(zone, e.offsetX, e.offsetY);
});`,
        python: `# Generate trail card metadata
TRAIL_LABELS = ["01 AURA", "02 PULSE", "03 DRIFT", "04 SPARK"]`
      }
    },
    {
      id: 'magnetic-cursor-dock',
      name: 'Magnetic Pill Dock',
      category: 'buttons',
      categoryLabel: 'Buttons',
      tier: 'free',
      featured: false,
      desc: 'Physics-inspired magnetic button cluster that pulls toward the pointer and snaps back with crisp spring easing.',
      tags: ['magnetic', 'button', 'spring'],
      cli: 'python3 scripts/ragaza_cli.py add magnetic-cursor-dock',
      code: {
        html: `<button class="rs-mag-btn">Launch Project</button>`,
        css: `.rs-mag-btn { transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1); }`,
        js: `btn.addEventListener('pointermove', (e) => {
  const r = btn.getBoundingClientRect();
  const dx = (e.clientX - (r.left + r.width / 2)) * 0.32;
  const dy = (e.clientY - (r.top + r.height / 2)) * 0.32;
  btn.style.transform = \`translate3d(\${dx}px, \${dy}px, 0)\`;
});`,
        python: `# Spring stiffness defaults
SPRING_CONFIG = {"stiffness": 220, "damping": 18}`
      }
    },
    {
      id: 'kinetic-matrix-reveal',
      name: 'Kinetic Matrix Reveal',
      category: 'text-animations',
      categoryLabel: 'Text Animations',
      tier: 'free',
      featured: false,
      desc: 'Monospace glyph scramble-and-resolve animation that decodes headlines character-by-character on hover or click.',
      tags: ['text', 'scramble', 'decode'],
      cli: 'python3 scripts/ragaza_cli.py add kinetic-matrix-reveal',
      code: {
        html: `<h2 class="rs-matrix" data-text="RAGAZA STUDIO">RAGAZA STUDIO</h2>`,
        css: `.rs-matrix { font-family: 'IBM Plex Mono', monospace; letter-spacing: 0.08em; }`,
        js: `const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#*';
function scramble(el, finalText) {
  let iter = 0;
  const id = setInterval(() => {
    el.textContent = finalText.split('').map((c, i) => i < iter ? c : CHARS[Math.floor(Math.random() * CHARS.length)]).join('');
    if ((iter += 0.5) >= finalText.length) clearInterval(id);
  }, 28);
}`,
        python: `import random, string
def scramble_frame(text, revealed):
    pool = string.ascii_uppercase + "0123456789"
    return "".join(c if i < revealed else random.choice(pool) for i, c in enumerate(text))`
      }
    },
    {
      id: 'split-letter-roll',
      name: 'Split Letter Roll',
      category: 'text-animations',
      categoryLabel: 'Text Animations',
      tier: 'free',
      featured: false,
      desc: 'Staggered dual-layer vertical character roll used across Ragaza Studio navigation links and primary CTA buttons.',
      tags: ['text', 'hover', 'stagger'],
      cli: 'python3 scripts/ragaza_cli.py add split-letter-roll',
      code: {
        html: `<span class="split-roll">Explore Vault</span>`,
        css: `.split-roll .char { transition: transform 0.38s cubic-bezier(0.16,1,0.3,1); transition-delay: calc(var(--i) * 18ms); }`,
        js: `el.innerHTML = [...el.textContent].map((ch, i) =>
  \`<span class="char" style="--i:\${i}" data-char="\${ch}">\${ch === ' ' ? '&nbsp;' : ch}</span>\`
).join('');`,
        python: `def split_chars_html(label):
    return "".join(f'<span class="char" style="--i:{i}" data-char="{c}">{c}</span>' for i, c in enumerate(label))`
      }
    },
    {
      id: 'spider-constellation',
      name: 'Spider Constellation',
      category: 'webgl-effects',
      categoryLabel: 'WebGL & Canvas',
      tier: 'free',
      featured: false,
      desc: 'Interactive particle network where nodes drift organically and weave luminous orange filaments to your pointer.',
      tags: ['particles', 'network', 'canvas'],
      cli: 'python3 scripts/ragaza_cli.py add spider-constellation',
      code: {
        html: `<canvas class="rs-spider"></canvas>`,
        css: `.rs-spider { width: 100%; height: 100%; background: #0a0a0a; }`,
        js: `// Connect nodes within 95px of pointer with orange filaments
nodes.forEach((n) => {
  const dist = Math.hypot(n.x - mouse.x, n.y - mouse.y);
  if (dist < 95) {
    ctx.strokeStyle = \`rgba(255,95,0,\${1 - dist / 95})\`;
    ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
  }
});`,
        python: `# Particle graph seed generator
import random
nodes = [{"x": random.random(), "y": random.random()} for _ in range(42)]`
      }
    },
    {
      id: 'liquid-spotlight-grid',
      name: 'Liquid Spotlight Grid',
      category: 'webgl-effects',
      categoryLabel: 'WebGL & Canvas',
      tier: 'free',
      featured: false,
      desc: 'Cursor-tracking radial spotlight border and surface sheen across modular Bento grids with zero layout thrash.',
      tags: ['spotlight', 'bento', 'radial'],
      cli: 'python3 scripts/ragaza_cli.py add liquid-spotlight-grid',
      code: {
        html: `<div class="spotlight-card">Hover to illuminate</div>`,
        css: `.spotlight-card { background: radial-gradient(240px circle at var(--mx) var(--my), rgba(255,95,0,0.22), #141414 70%); }`,
        js: `card.addEventListener('pointermove', (e) => {
  const r = card.getBoundingClientRect();
  card.style.setProperty('--mx', \`\${e.clientX - r.left}px\`);
  card.style.setProperty('--my', \`\${e.clientY - r.top}px\`);
});`,
        python: `# CSS custom property defaults
SPOTLIGHT_VARS = {"--mx": "50%", "--my": "50%"}`
      }
    },
    {
      id: 'magnetic-cursor-ring',
      name: 'Magnetic Cursor Ring',
      category: 'cursor-effects',
      categoryLabel: 'Cursor Effects',
      tier: 'free',
      featured: false,
      desc: 'Dual-layer spring-interpolated custom cursor that morphs into a glowing target ring over interactive controls.',
      tags: ['cursor', 'lerp', 'ring'],
      cli: 'python3 scripts/ragaza_cli.py add magnetic-cursor-ring',
      code: {
        html: `<div class="rs-cursor-dot"></div><div class="rs-cursor-ring"></div>`,
        css: `.rs-cursor-ring { border: 1.5px solid #ff5f00; border-radius: 50%; pointer-events: none; }`,
        js: `function tick() {
  rx += (mx - rx) * 0.16;
  ry += (my - ry) * 0.16;
  ring.style.transform = \`translate3d(\${rx}px, \${ry}px, 0)\`;
  requestAnimationFrame(tick);
}`,
        python: `# Linear interpolation helper
def lerp(a, b, t=0.16):
    return a + (b - a) * t`
      }
    },
    {
      id: 'command-menu-k',
      name: 'Command Menu (⌘K)',
      category: 'navigation',
      categoryLabel: 'Navigation',
      tier: 'free',
      featured: false,
      desc: 'Instant keyboard-first fuzzy search palette with arrow-key navigation and direct jump to any effect or page.',
      tags: ['cmdk', 'search', 'keyboard'],
      cli: 'python3 scripts/ragaza_cli.py add command-menu-k',
      code: {
        html: `<div class="cmd-dialog"><input class="cmd-input" placeholder="Search Ragaza Studio..."></div>`,
        css: `.cmd-dialog { background: #141414; border: 1px solid rgba(255,255,255,0.2); border-radius: 20px; }`,
        js: `window.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    openCommandPalette();
  }
});`,
        python: `# Fuzzy search helper for server-side index
def fuzzy_filter(items, q):
    q = q.lower().strip()
    return [x for x in items if q in x["name"].lower()]`
      }
    },
    {
      id: 'aperture-transition',
      name: 'Aperture Transition',
      category: 'page-transitions',
      categoryLabel: 'Page Transitions',
      tier: 'pro',
      featured: false,
      desc: 'Cinematic circular iris wipe that masks route switches with crisp GPU-accelerated clip-path choreography.',
      tags: ['transition', 'clip-path', 'iris'],
      cli: 'python3 scripts/ragaza_cli.py add aperture-transition',
      code: {
        html: `<div class="rs-aperture">Click to trigger iris wipe</div>`,
        css: `.rs-aperture-veil { clip-path: circle(0% at 50% 50%); transition: clip-path 0.7s cubic-bezier(0.76,0,0.24,1); }
.rs-aperture-veil.active { clip-path: circle(150% at 50% 50%); }`,
        js: `btn.addEventListener('click', () => {
  veil.classList.toggle('active');
});`,
        python: `# Transition timing preset
APERTURE_DURATION_MS = 700`
      }
    },
    {
      id: 'orbital-preloader',
      name: 'Orbital Preloader',
      category: 'loaders',
      categoryLabel: 'Loaders',
      tier: 'free',
      featured: false,
      desc: 'Kinetic counter and dual-ring orbital loader with session-aware curtain reveal and zero layout shift.',
      tags: ['loader', 'curtain', 'counter'],
      cli: 'python3 scripts/ragaza_cli.py add orbital-preloader',
      code: {
        html: `<div class="rs-orbital"><span>00%</span></div>`,
        css: `.rs-orbital-ring { border: 2px solid #272727; border-top-color: #ff5f00; border-radius: 50%; animation: spin 1s linear infinite; }`,
        js: `let pct = 0;
const timer = setInterval(() => {
  pct = Math.min(100, pct + 4);
  counter.textContent = String(pct).padStart(2, '0') + '%';
  if (pct === 100) clearInterval(timer);
}, 30);`,
        python: `# Progress step generator
STEPS = list(range(0, 101, 5))`
      }
    }
  ],

  templates: [
    {
      id: 'obsidian-agency',
      name: 'Obsidian Agency',
      category: 'Creative Agency',
      tier: 'pro',
      accent: '#ff5f00',
      desc: 'Full editorial agency showcase featuring kinetic typography, case study parallax, and custom cursor choreography.',
      pages: ['Home', 'Work', 'Case Study', 'Studio', 'Contact'],
      stack: ['HTML5', 'CSS3', 'Vanilla JS', 'Canvas']
    },
    {
      id: 'kinetix-saas',
      name: 'Kinetix AI SaaS',
      category: 'Product Launch',
      tier: 'free',
      accent: '#63d69a',
      desc: 'High-conversion dark SaaS landing kit with interactive terminal blocks, Bento spotlights, and billing switcher.',
      pages: ['Landing', 'Features', 'Pricing', 'Docs', 'Sign In'],
      stack: ['HTML5', 'CSS3', 'Vanilla JS']
    },
    {
      id: 'monolith-portfolio',
      name: 'Monolith Director',
      category: 'Portfolio',
      tier: 'pro',
      accent: '#ff9253',
      desc: 'Minimalist creative director portfolio with 3D deck slider, phantom image trail, and aperture transitions.',
      pages: ['Index', 'Archive', 'About', 'Journal'],
      stack: ['HTML5', 'CSS3', 'Vanilla JS', 'Python SSG']
    },
    {
      id: 'atelier-commerce',
      name: 'Atelier Commerce',
      category: 'E-Commerce',
      tier: 'pro',
      accent: '#ffffff',
      desc: 'Luxury storefront kit with horizontal lookbook reveals, magnetic cart drawer, and smooth variant morphing.',
      pages: ['Storefront', 'Collection', 'Product', 'Cart'],
      stack: ['HTML5', 'CSS3', 'Vanilla JS']
    }
  ],

  community: [
    {
      id: 'c1',
      title: 'Kuro Architecture Studio',
      author: '@mikael_dev',
      tag: 'WebGL & Scroll',
      likes: 184,
      summary: 'Built an interactive brutalist architecture archive using Ragaza Horizontal Feature Reveal and Ribbon Drift.'
    },
    {
      id: 'c2',
      title: 'Solstice Audio Synth',
      author: '@elena_motion',
      tag: 'Audio & Canvas',
      likes: 142,
      summary: 'Paired Spider Constellation with Web Audio API frequency bands for a real-time browser synthesizer.'
    },
    {
      id: 'c3',
      title: 'Veloce Motorsport',
      author: '@r_ragaza',
      tag: 'Agency Launch',
      likes: 239,
      summary: 'Zero-framework product launch page scoring 100/100 Lighthouse with Aperture Transitions and Split Letter Roll.'
    },
    {
      id: 'c4',
      title: 'Nocturne Design System',
      author: '@hana_ui',
      tag: 'Design System',
      likes: 96,
      summary: 'Integrated the ⌘K Command Menu and Liquid Spotlight Grid into an internal documentation portal.'
    },
    {
      id: 'c5',
      title: 'Aether Type Foundry',
      author: '@tomas_type',
      tag: 'Typography',
      likes: 168,
      summary: 'Interactive variable font specimen using Kinetic Matrix Reveal and velocity-driven Scroll Distortion.'
    },
    {
      id: 'c6',
      title: 'PyCraft Static Docs',
      author: '@dev_marco',
      tag: 'Python + Vanilla JS',
      likes: 117,
      summary: 'Generated a 40-page technical showcase using the Ragaza Python registry builder and GitHub Pages CI.'
    }
  ],

  blog: [
    {
      id: 'b1',
      title: 'Why Source-First Interaction Systems Beat Black-Box Animation Libraries',
      date: 'Dec 2026',
      readTime: '6 min read',
      category: 'Architecture',
      excerpt: 'When motion lives as clean, readable HTML, CSS, and Vanilla JS inside your own repo, you never fight opaque props or version lock-in.',
      body: `Modern creative frontends fail when motion is bolted on at the end via heavy black-box packages. At Ragaza Studio, every effect is authored as inspectable source files—HTML structure, CSS custom properties, and dependency-free JavaScript.\n\nInstead of fighting nested wrapper components, you own the exact easing curve, pointer damping factor, and GPU layer promotion. Want to change an orange glow to emerald or halve the spring inertia? Edit two variables and ship.`
    },
    {
      id: 'b2',
      title: 'Engineering 60fps Canvas Ribbons Without WebGL Overhead',
      date: 'Nov 2026',
      readTime: '5 min read',
      category: 'Performance',
      excerpt: 'How harmonic phase offsets and devicePixelRatio clamping deliver silky fluid motion even on low-power laptops.',
      body: `Not every atmospheric hero needs a 600KB 3D engine. By combining multi-octave sine harmonics with pointer-velocity spring interpolation on HTML5 2D Canvas, you get instant first paint, tiny bundle size, and rock-solid 60fps across desktop and mobile devices.\n\nKey rule: always cap devicePixelRatio to 2, pause animation loops when the tab is hidden via document.visibilityState, and respect prefers-reduced-motion.`
    },
    {
      id: 'b3',
      title: 'Designing Tactile Micro-Interactions: The Physics of Magnetic Cursors',
      date: 'Nov 2026',
      readTime: '4 min read',
      category: 'Motion Craft',
      excerpt: 'A breakdown of lerp damping constants, hit-target expansion, and accessibility fallbacks for touch devices.',
      body: `A great magnetic button feels weightless yet grounded. We use a 0.16 linear interpolation factor for the outer cursor ring and a 0.32 displacement multiplier on magnetic targets.\n\nCrucially, always disable custom cursor overlays on coarse pointers via @media (hover: none), (pointer: coarse) so touch users never see orphaned cursor elements.`
    }
  ]
};
