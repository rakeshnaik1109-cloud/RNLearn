/* ==========================================================================
   RNLearn — Plasmonic Nanorods as Sensors: Sensitivity, Figure of Merit, Metamaterials and Medicine
   (Forests of Light, Part 9)
   ========================================================================== */
(function () {
  'use strict';

  var FIG = window.FIG || (window.FIG = {});
  var NS = 'http://www.w3.org/2000/svg';

  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function txt(parent, x, y, s, o) {
    o = o || {};
    var t = el('text', {
      x: x, y: y, 'text-anchor': o.anchor || 'middle',
      'font-size': o.size || 12, 'font-family': o.font || FIG.getCSSVar('--font-sans'),
      'font-weight': o.weight || 400, fill: o.fill || FIG.getCSSVar('--ink')
    }, parent);
    if (o.rotate) t.setAttribute('transform', 'rotate(' + o.rotate + ' ' + x + ' ' + y + ')');
    t.textContent = s;
    return t;
  }
  function div(cls, parent, html) {
    var d = document.createElement('div');
    if (cls) d.className = cls;
    if (html !== undefined) d.innerHTML = html;
    if (parent) parent.appendChild(d);
    return d;
  }
  function btn(label, parent, cls) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = cls || 'fig-map-btn';
    b.textContent = label;
    parent.appendChild(b);
    return b;
  }
  function choices(parent, labels, initial, onPick) {
    var row = div('', parent); row.style.cssText = ROW_CSS;
    var bs = labels.map(function (l, i) {
      var b = btn(l, row);
      b.addEventListener('click', function () { set(i); onPick(i); });
      return b;
    });
    function set(i) { bs.forEach(function (b, j) { b.classList.toggle('active', i === j); b.setAttribute('aria-pressed', i === j ? 'true' : 'false'); }); }
    set(initial);
    return { set: set };
  }
  function onTheme(fn) {
    if (!window.MutationObserver) return;
    new MutationObserver(fn).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
    new MutationObserver(fn).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }
  function keyClick(node, fn) {
    node.addEventListener('click', fn);
    node.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } });
  }
  function onResize(fn) {
    var last = window.innerWidth;
    window.addEventListener('resize', function () { var w = window.innerWidth; if (Math.abs(w - last) > 20) { last = w; fn(); } });
  }
  function scaler(svgWrap, base) { var k = Math.min(1.8, Math.max(1, base / (svgWrap.clientWidth || base))); return function (n) { return Math.round(n * k * 10) / 10; }; }
  function newSVG(svgWrap, container, H, label) { svgWrap.innerHTML = ''; var W = Math.max(300, Math.round(svgWrap.clientWidth || container.clientWidth || 700)); return { W: W, svg: FIG.createSVG(svgWrap, W, H, label), fs: scaler(svgWrap, 360) }; }
  function C() {
    return {
      ink: FIG.getCSSVar('--ink', '#17181c'),
      ink2: FIG.getCSSVar('--ink-secondary', '#4a4d57'),
      muted: FIG.getCSSVar('--ink-muted', '#6b6f7b'),
      faint: FIG.getCSSVar('--ink-faint', '#a2a6b4'),
      accent: FIG.getCSSVar('--accent', '#1b4965'),
      border: FIG.getCSSVar('--border', '#e2e0da'),
      surface: FIG.getCSSVar('--surface', '#ffffff'),
      raised: FIG.getCSSVar('--surface-raised', '#f4f2ed')
    };
  }
  var READ_CSS = 'margin-top:0.6rem;padding:0.7rem 0.9rem;border:1px solid var(--border);border-radius:var(--radius-sm);background:var(--surface-raised);font-family:var(--font-sans);font-size:0.9rem;line-height:1.5;color:var(--ink-secondary);';
  var NOTE = '<br><span style="font-size:0.86rem;color:var(--ink-muted);">';
  var ROW_CSS = 'display:flex;gap:0.4rem;flex-wrap:wrap;align-items:center;margin-bottom:0.6rem;';
  var BLUE = '#2563eb', AMBER = '#d97706', GREEN = '#16a34a', PURPLE = '#7c3aed', TEAL = '#0e7490', RED = '#dc2626', GOLD = '#c9a227';

  function sup(n) { var m = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' }; return String(n).split('').map(function (ch) { return m[ch] || ch; }).join(''); }

  /* A simple axis frame: linear or log10 on each axis. Returns mapping functions. */
  function frame(svg, c, fs, o) {
    var L = o.L, R = o.R, T = o.T, B = o.B;
    function mapX(v) { var a = o.logX ? Math.log10(v) : v, a0 = o.logX ? Math.log10(o.x0) : o.x0, a1 = o.logX ? Math.log10(o.x1) : o.x1; return L + (a - a0) / (a1 - a0) * (R - L); }
    function mapY(v) { var a = o.logY ? Math.log10(v) : v, a0 = o.logY ? Math.log10(o.y0) : o.y0, a1 = o.logY ? Math.log10(o.y1) : o.y1; return B - (a - a0) / (a1 - a0) * (B - T); }
    (o.xt || []).forEach(function (t) {
      var x = mapX(t[0]);
      if (o.grid !== false) el('line', { x1: x, y1: T, x2: x, y2: B, stroke: c.border, 'stroke-width': 1, 'stroke-dasharray': '3 3' }, svg);
      el('line', { x1: x, y1: B, x2: x, y2: B + 4, stroke: c.muted }, svg);
      txt(svg, x, B + 15, t[1], { size: fs(9.5), fill: c.muted });
    });
    (o.yt || []).forEach(function (t) {
      var y = mapY(t[0]);
      if (o.grid !== false) el('line', { x1: L, y1: y, x2: R, y2: y, stroke: c.border, 'stroke-width': 1, 'stroke-dasharray': '3 3' }, svg);
      txt(svg, L - 5, y + 3.5, t[1], { anchor: 'end', size: fs(9.5), fill: c.muted });
    });
    el('line', { x1: L, y1: B, x2: R, y2: B, stroke: c.muted }, svg);
    el('line', { x1: L, y1: T, x2: L, y2: B, stroke: c.muted }, svg);
    if (o.xl) txt(svg, (L + R) / 2, B + 31, o.xl, { size: fs(10), fill: c.ink2 });
    if (o.yl) txt(svg, 12, (T + B) / 2, o.yl, { size: fs(10), fill: c.ink2, rotate: -90 });
    return { X: mapX, Y: mapY };
  }
  function line(svg, pts, col, w, extra) {
    if (pts.length < 2) return null;
    var a = { points: pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: 'none', stroke: col, 'stroke-width': w || 2, 'stroke-linejoin': 'round' };
    for (var k in (extra || {})) a[k] = extra[k];
    return el('polyline', a, svg);
  }

  /* Approximate visible colour of a wavelength in nm (grey outside 380–750 nm) */
  function wlRGB(nm) {
    var r = 0, g = 0, b = 0;
    if (nm < 380 || nm > 750) return 'rgb(150,150,160)';
    if (nm < 440) { r = (440 - nm) / 60; b = 1; } else if (nm < 490) { g = (nm - 440) / 50; b = 1; } else if (nm < 510) { g = 1; b = (510 - nm) / 20; } else if (nm < 580) { r = (nm - 510) / 70; g = 1; } else if (nm < 645) { r = 1; g = (645 - nm) / 65; } else r = 1;
    var f = nm < 420 ? 0.3 + 0.7 * (nm - 380) / 40 : nm > 700 ? 0.3 + 0.7 * (750 - nm) / 50 : 1;
    return 'rgb(' + Math.round(255 * Math.pow(r * f, 0.8)) + ',' + Math.round(255 * Math.pow(g * f, 0.8)) + ',' + Math.round(255 * Math.pow(b * f, 0.8)) + ')';
  }

  /* CIE 1931 colour-matching functions (Wyman, Sloan & Shirley fit) and spectrum-to-sRGB */
  function g1(x, m, s1, s2) { var s = x < m ? s1 : s2; return Math.exp(-0.5 * Math.pow((x - m) / s, 2)); }
  function cmf(l) { return [1.056 * g1(l, 599.8, 37.9, 31.0) + 0.362 * g1(l, 442.0, 16.0, 26.7) - 0.065 * g1(l, 501.1, 20.4, 26.2), 0.821 * g1(l, 568.8, 46.9, 40.5) + 0.286 * g1(l, 530.9, 16.3, 31.1), 1.217 * g1(l, 437.0, 11.8, 36.0) + 0.681 * g1(l, 459.0, 26.0, 13.8)]; }
  function spectrumColour(T) {
    var X = 0, Y = 0, Z = 0, Xw = 0, Yw = 0, Zw = 0;
    for (var l = 380; l <= 750; l += 5) { var m = cmf(l), t = T(l); X += m[0] * t; Y += m[1] * t; Z += m[2] * t; Xw += m[0]; Yw += m[1]; Zw += m[2]; }
    /* white-balance so that T = 1 everywhere gives white */
    var x = X / Xw * 0.9505, y = Y / Yw, z = Z / Zw * 1.089;
    var rgb = [3.2406 * x - 1.5372 * y - 0.4986 * z, -0.9689 * x + 1.8758 * y + 0.0415 * z, 0.0557 * x - 0.2040 * y + 1.0570 * z];
    return 'rgb(' + rgb.map(function (v) { v = Math.max(0, Math.min(1, v)); v = v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055; return Math.round(255 * v); }).join(',') + ')';
  }

  /* Timeline */
  function timeline(figEl, ERAS, EVENTS) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var legend = div('', container);
    legend.style.cssText = 'display:flex;flex-wrap:wrap;gap:0.4rem 1rem;font-family:var(--font-sans);font-size:0.8rem;color:var(--ink-muted);margin-bottom:0.5rem;';
    ERAS.forEach(function (e) {
      legend.insertAdjacentHTML('beforeend', '<span><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:' + e.color + ';margin-right:5px;vertical-align:-1px;"></span>' + e.name + '</span>');
    });
    var svgWrap = div('', container);
    var panel = div('timeline-panel', container);
    panel.style.cssText = 'margin-top:0.75rem;padding:0.8rem 1rem;border:1px solid var(--border);border-radius:var(--radius-sm);background:var(--surface-raised);font-family:var(--font-sans);font-size:0.9rem;line-height:1.5;min-height:4.5rem;';
    var selected = 0;
    function show(i) {
      selected = i;
      var ev = EVENTS[i];
      panel.innerHTML = '<div style="font-weight:700;color:var(--ink);">' + ev.icon + ' ' + ev.year + ': ' + ev.title + '</div>' +
        '<div style="color:var(--ink-secondary);margin-top:0.2rem;">' + ev.text + '</div>' +
        '<a href="#section-' + ev.sec + '" style="display:inline-block;margin-top:0.35rem;font-size:0.82rem;">Read more in section ' + ev.sec + ' →</a>';
      draw();
    }
    function draw() {
      var c = C();
      svgWrap.innerHTML = '';
      var W = Math.max(300, Math.round(svgWrap.clientWidth || container.clientWidth || 720));
      var rows = W < 560 ? 3 : W < 860 ? 2 : 1, per = Math.ceil(EVENTS.length / rows), rowH = 118, H = rows * rowH + 6, pad = 34;
      var svg = FIG.createSVG(svgWrap, W, H, 'Timeline of key events');
      for (var r = 0; r < rows; r++) {
        var ly = r * rowH + 62, list = EVENTS.slice(r * per, (r + 1) * per);
        if (!list.length) continue;
        var step = list.length > 1 ? (W - 2 * pad) / (list.length - 1) : 0;
        el('line', { x1: pad - 18, y1: ly, x2: W - pad + 18, y2: ly, stroke: c.border, 'stroke-width': 3, 'stroke-linecap': 'round' }, svg);
        if (rows > 1 && r < rows - 1) txt(svg, W - 4, ly + 4, '→', { anchor: 'end', size: 13, fill: c.faint });
        list.forEach(function (ev, k) {
          var i = r * per + k, x = pad + k * step, era = ERAS[ev.era], above = k % 2 === 0;
          var g = el('g', { tabindex: 0, role: 'button', 'aria-label': ev.year + ': ' + ev.title, style: 'cursor:pointer;outline:none;' }, svg);
          el('line', { x1: x, y1: ly, x2: x, y2: above ? ly - 24 : ly + 24, stroke: era.color, 'stroke-width': 1.2, opacity: 0.6 }, g);
          el('circle', { cx: x, cy: ly, r: i === selected ? 15 : 12.5, fill: i === selected ? era.color : c.surface, stroke: era.color, 'stroke-width': 2 }, g);
          txt(g, x, ly + 5, ev.icon, { size: 13, font: 'sans-serif' });
          txt(g, x, above ? ly - 29 : ly + 39, ev.year, { size: 10.5, weight: i === selected ? 700 : 500, fill: i === selected ? c.ink : c.ink2 });
          keyClick(g, function () { show(i); });
        });
      }
    }
    show(selected);
    onResize(draw);
    onTheme(draw);
  }

  /* ------------------------------------------------------------------
     Optics of small metal spheroids (quasi-static Gans theory)
     ------------------------------------------------------------------ */
  /* Simplified permittivity: Drude free electrons plus an empirical
     smooth absorption for interband transitions. Energies in eV. The
     damping is larger than in bulk metal to allow for electrons
     scattering at the surfaces of small particles. */
  var METALS = {
    gold: { name: 'Gold', einf: 9.84, ep: 9.0, gam: 0.15, ibA: 4.0, ibE: 2.45, ibW: 0.15 },
    silver: { name: 'Silver', einf: 3.7, ep: 8.9, gam: 0.08, ibA: 3.0, ibE: 3.95, ibW: 0.1 }
  };
  function epsMetal(m, lamNm) {
    var E = 1239.84 / lamNm, d = E * E + m.gam * m.gam;
    var re = m.einf - m.ep * m.ep / d;
    var im = m.ep * m.ep * m.gam / (E * d) + m.ibA / (1 + Math.exp(-(E - m.ibE) / m.ibW));
    return [re, im];
  }
  /* Depolarisation factors of a prolate spheroid with aspect ratio ar >= 1 */
  function depol(ar) {
    if (ar <= 1.0001) return [1 / 3, 1 / 3];
    var e2 = 1 - 1 / (ar * ar), e = Math.sqrt(e2);
    var La = (1 - e2) / e2 * (Math.log((1 + e) / (1 - e)) / (2 * e) - 1);
    return [La, (1 - La) / 2];
  }
  /* Imaginary part of the polarisability per unit volume */
  function imAlpha(eps, em, L) {
    var nr = eps[0] - em, ni = eps[1];
    var dr = em + L * (eps[0] - em), di = L * eps[1];
    var dd = dr * dr + di * di;
    return (ni * dr - nr * di) / dd;
  }
  function resonance(m, em, L) { return 1239.84 / Math.sqrt(m.ep * m.ep / (m.einf + em * (1 - L) / L) - m.gam * m.gam); }

  /* Series map */
  var NANO_PARTS = [
    ['Why Shape Matters', 'What nanorods, nanowires and nanocolumns are, the two resonances of a rod, waveguiding rods and films that act as effective media.', 'Shape'],
    ['The Optics of a Single Nanorod', 'Polarisability and depolarisation factors, Mie and Gans theory, retardation and multipoles, lightning-rod fields and simulating a rod.', 'One rod'],
    ['Growing Rods in a Beaker', 'Seed-mediated gold nanorods, the roles of CTAB and silver, hydrothermal zinc oxide, vapour–liquid–solid growth and template synthesis.', 'Chemistry'],
    ['Glancing Angle Deposition', 'Vacuum evaporation at grazing angles, self-shadowing, surface diffusion, column tilt rules, porosity and substrate rotation.', 'GLAD'],
    ['Sculpting with Shadows', 'Zigzags, helices and chevrons, multi-material and Janus rods, seeded growth and post-processing.', 'Sculpt'],
    ['Carving from the Top Down', 'Electron-beam and nanoimprint lithography, colloidal masks, plasma and metal-assisted etching, and when to choose them.', 'Top-down'],
    ['A Forest as an Optical Material', 'Effective-medium theory, form birefringence, ellipsometry and graded-index anti-reflection coatings.', 'Coatings'],
    ['Chiral Films', 'Helical columns, optical activity and circular Bragg filters for left- and right-handed light.', 'Chiral'],
    ['Plasmonic Nanorod Sensors', 'Refractive-index sensing, sensitivity and figure of merit, nanorod metamaterials, imaging and photothermal therapy.', 'Sensing'],
    ['Nanorod Arrays for SERS', 'Hot spots in gaps and tips, silver nanorod substrates, enhancement factors, reproducibility and reading viruses by their spectra.', 'SERS'],
    ['Rods That Emit and Absorb', 'Nanowire lasers, nanocolumn LEDs and micro-LEDs, photodetectors, black silicon and light trapping in solar cells.', 'Devices'],
    ['Measuring a Nanorod Film', 'Electron microscopy and image analysis, spectra and ellipsometry, simulation, a reproducibility checklist and what comes next.', 'Measure']
  ];
  var NANO_PART = 9;
  function seriesMap(figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var CUR = NANO_PART, sel = CUR, N = NANO_PARTS.length;
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    function colOf(i) { return i < 2 ? BLUE : i < 6 ? GREEN : i < 8 ? AMBER : i < 10 ? PURPLE : TEAL; }
    function draw() {
      var c = C(), narrow = (svgWrap.clientWidth || container.clientWidth || 700) < 560, per = narrow ? 6 : 12, rows = Math.ceil(N / per);
      var A = newSVG(svgWrap, container, rows * 74 + 14, 'Map of the twelve parts of the series'), W = A.W, svg = A.svg, fs = A.fs;
      for (var i = 0; i < N; i++) {
        var rr = Math.floor(i / per), kk = i % per, cx = 26 + (W - 52) * (kk + 0.5) / per, cy = 32 + rr * 74, col = colOf(i);
        if (kk > 0) el('line', { x1: 26 + (W - 52) * (kk - 0.5) / per + 13, y1: cy, x2: cx - 13, y2: cy, stroke: c.border, 'stroke-width': 2 }, svg);
        var g = el('g', { tabindex: 0, role: 'button', 'aria-label': 'Part ' + (i + 1) + ': ' + NANO_PARTS[i][0], style: 'cursor:pointer' }, svg);
        el('circle', { cx: cx, cy: cy, r: i + 1 === sel ? 14 : 11, fill: i + 1 === CUR ? col : c.surface, stroke: col, 'stroke-width': i + 1 === sel ? 3 : 2 }, g);
        txt(g, cx, cy + 4, String(i + 1), { size: fs(10), weight: 700, fill: i + 1 === CUR ? '#fff' : col });
        txt(g, cx, cy + 30, NANO_PARTS[i][2], { size: fs(9), fill: c.ink2 });
        (function (n) { keyClick(g, function () { sel = n; draw(); }); })(i + 1);
      }
      out.innerHTML = '<strong>Part ' + sel + ': ' + NANO_PARTS[sel - 1][0] + '.</strong> ' + NANO_PARTS[sel - 1][1] + (sel === CUR ? ' <em>(you are here)</em>' : '') + NOTE + 'Blue: foundations (Parts 1–2). Green: making rods (3–6). Amber: films as optical materials (7–8). Purple: sensing (9–10). Teal: devices and measurement (11–12).</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  }
  FIG['fig-nano-map'] = function (figEl) { seriesMap(figEl); };

  FIG['fig-nano9-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Sensing', color: BLUE },
      { name: 'Metamaterials', color: PURPLE },
      { name: 'Medicine', color: RED }
    ], [
      { year: '1983', icon: '🧫', era: 0, sec: 4, title: 'The first SPR biosensor', text: 'Bo Liedberg, Claes Nylander and Ingemar Lundström use surface plasmons on a gold film to detect antibodies binding.' },
      { year: '2001', icon: '🪟', era: 2, sec: 7, title: 'A window into the body', text: 'Ralph Weissleder describes the near-infrared window where tissue is most transparent, guiding the design of imaging agents.' },
      { year: '2002', icon: '🔺', era: 0, sec: 3, title: 'LSPR biosensing', text: 'Amanda Haes and Richard Van Duyne detect protein binding through the shift of plasmon peaks of silver triangles.' },
      { year: '2002', icon: '📉', era: 0, sec: 3, title: 'Narrow rod plasmons', text: 'Carsten Sönnichsen and colleagues show that gold nanorods have much narrower plasmon peaks than spheres.' },
      { year: '2003', icon: '🔍', era: 0, sec: 4, title: 'Sensing with one particle', text: 'Gunnar Raschke and colleagues follow molecular binding on a single gold nanoparticle by its scattered light.' },
      { year: '2006', icon: '🔥', era: 2, sec: 7, title: 'Rods against cancer cells', text: 'Xiaohua Huang, Mostafa El-Sayed and colleagues image cancer cells and destroy them by photothermal heating with gold nanorods.' },
      { year: '2006', icon: '📐', era: 1, sec: 6, title: 'Extreme anisotropy', text: 'Justin Elser, Viktor Podolskiy and colleagues show that arrays of metal nanowires make hyperbolic metamaterials.' },
      { year: '2009', icon: '🌲', era: 1, sec: 6, title: 'Nanorod metamaterial sensors', text: 'Andrei Kabashin, Anatoly Zayats and colleagues report very high bulk sensitivity from gold nanorod forests in alumina.' },
      { year: '2012', icon: '🧪', era: 0, sec: 4, title: 'Single molecules', text: 'Peter Zijlstra, Pedro Paulo and Michel Orrit detect single protein molecules binding to one gold nanorod.' }
    ]);
  };
  /* --- Gold and silver rods with radiation damping (modified long-wavelength approximation) --- */
  function cxm(a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; }
  function cxd(a, b) { var d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; }
  /* extinction and absorption cross-sections (nm²) for light polarised along a spheroid of width w (nm) and aspect ratio ar, in medium of index nm */
  function sized(m, w) { return { einf: m.einf, ep: m.ep, gam: m.gam + 0.3 * 0.92 / (w / 2), ibA: m.ibA, ibE: m.ibE, ibW: m.ibW }; }
  function rodX(m, lam, ar, w, nm) {
    var e = epsMetal(sized(m, w), lam), em = nm * nm, L = depol(ar)[0], a = w * ar / 2, b = w / 2, V = 4 / 3 * Math.PI * a * b * b;
    var num = [V * (e[0] - em), V * e[1]], den = [em + L * (e[0] - em), L * e[1]];
    var al = cxd(num, den); /* static polarisability divided by ε0·εm, in nm³ */
    var k = 2 * Math.PI * nm / lam;
    /* MLWA: al / (1 − k²al/(4πa) − i k³al/(6π)) */
    var c1 = k * k / (4 * Math.PI * a), c2 = k * k * k / (6 * Math.PI);
    var d2 = [1 - c1 * al[0] + c2 * al[1], -c1 * al[1] - c2 * al[0]];
    var ae = cxd(al, d2);
    var ext = k * ae[1], sca = k * k * k * k / (6 * Math.PI) * (ae[0] * ae[0] + ae[1] * ae[1]);
    return [ext, ext - sca, sca];
  }
  function rodSpec(m, ar, w, nm, l0, l1, dl) { var s = []; for (var l = l0; l <= l1; l += dl) s.push([l, rodX(m, l, ar, w, nm)[0]]); return s; }
  function peakOf(s) {
    var i, bi = 0; for (i = 1; i < s.length; i++) if (s[i][1] > s[bi][1]) bi = i;
    var pk = s[bi][1], h = pk / 2, lo = null, hi = null;
    for (i = bi; i > 0; i--) if (s[i - 1][1] < h) { lo = s[i - 1][0] + (h - s[i - 1][1]) / (s[i][1] - s[i - 1][1]) * (s[i][0] - s[i - 1][0]); break; }
    for (i = bi; i < s.length - 1; i++) if (s[i + 1][1] < h) { hi = s[i][0] + (s[i][1] - h) / (s[i][1] - s[i + 1][1]) * (s[i + 1][0] - s[i][0]); break; }
    /* refine peak by parabola */
    var lp = s[bi][0];
    if (bi > 0 && bi < s.length - 1) { var y0 = s[bi - 1][1], y1 = s[bi][1], y2 = s[bi + 1][1], dd = y0 - 2 * y1 + y2; if (dd < 0) lp += 0.5 * (y0 - y2) / dd * (s[1][0] - s[0][0]); }
    return { lam: lp, max: pk, fwhm: lo !== null && hi !== null ? hi - lo : null };
  }
  function rodSens(m, ar, w, nm) {
    var lr = resonance(m, nm * nm, depol(ar)[0]), l0 = Math.max(300, lr - 250), l1 = lr + 400;
    var p1 = peakOf(rodSpec(m, ar, w, nm, l0, l1, 1)), p2 = peakOf(rodSpec(m, ar, w, nm + 0.01, l0, l1, 1));
    var S = (p2.lam - p1.lam) / 0.01;
    return { lam: p1.lam, S: S, fwhm: p1.fwhm, fom: p1.fwhm ? S / p1.fwhm : null, max: p1.max };
  }

  /* LSPR spectrum and refractive-index sensing */
  FIG['fig-nano-lspr'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mk = 'gold', ar = 3, w = 20, n = 1.40;
    choices(container, ['Gold', 'Silver'], 0, function (i) { mk = i ? 'silver' : 'gold'; draw(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nano-ls-a', label: 'Aspect ratio', min: 1, max: 6, step: 0.1, value: ar, onChange: function (x) { ar = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-ls-w', label: 'Width (nm)', min: 10, max: 50, step: 1, value: w, onChange: function (x) { w = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-ls-n', label: 'Refractive index around the rod', min: 1.33, max: 1.6, step: 0.005, value: n, onChange: function (x) { n = +x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), m = METALS[mk], A = newSVG(svgWrap, container, 250, 'Extinction spectrum of a nanorod in water and in a medium of higher refractive index'), svg = A.svg, fs = A.fs, W = A.W;
      var s0 = rodSpec(m, ar, w, 1.333, 400, 1200, 2), s1 = rodSpec(m, ar, w, n, 400, 1200, 2), mx = 0;
      s0.concat(s1).forEach(function (p) { if (p[1] > mx) mx = p[1]; });
      var F = frame(svg, c, fs, { L: 44, R: W - 16, T: 14, B: 204, x0: 400, x1: 1200, y0: 0, y1: 1.05, xt: [[400, '400'], [600, '600'], [800, '800'], [1000, '1000'], [1200, '1200']], yt: [[0, '0'], [0.5, '0.5'], [1, '1']], xl: 'wavelength (nm)', yl: 'extinction (scaled)' });
      for (var l = 400; l < 750; l += 10) el('rect', { x: F.X(l), y: 204, width: F.X(l + 10) - F.X(l) + 0.5, height: 5, fill: wlRGB(l + 5) }, svg);
      line(svg, s0.map(function (p) { return [F.X(p[0]), F.Y(p[1] / mx)]; }), c.muted, 1.8, { 'stroke-dasharray': '6 4' });
      line(svg, s1.map(function (p) { return [F.X(p[0]), F.Y(p[1] / mx)]; }), mk === 'gold' ? GOLD : '#64748b', 2.6);
      txt(svg, W - 20, 28, 'dashed: in water (n = 1.333); solid: n = ' + n.toFixed(3), { anchor: 'end', size: fs(9.5), fill: c.ink2 });
      var p0 = peakOf(s0), p1 = peakOf(s1), r = rodSens(m, ar, w, n);
      out.innerHTML = 'Longitudinal peak at <strong>' + p1.lam.toFixed(0) + ' nm</strong>, shifted by <strong>' + (p1.lam - p0.lam).toFixed(1) + ' nm</strong> from water. Bulk sensitivity S = <strong>' + r.S.toFixed(0) + ' nm/RIU</strong>, linewidth ' + (r.fwhm ? r.fwhm.toFixed(0) + ' nm' : '—') + ', figure of merit S/FWHM = <strong>' + (r.fom ? r.fom.toFixed(1) : '—') + '</strong>.' +
        NOTE + 'One rod modelled as a spheroid, light polarised along it, with the modified long-wavelength approximation for radiation damping and extra damping from electrons scattering at the surface of thin rods. Ensembles of real rods have broader peaks, so measured figures of merit are lower.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Sensitivity, linewidth and figure of merit against aspect ratio */
  FIG['fig-nano-fom'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mk = 'gold', q = 2, cache = {};
    var r1 = div('', container); r1.style.cssText = ROW_CSS;
    choices(r1, ['Gold', 'Silver'], 0, function (i) { mk = i ? 'silver' : 'gold'; draw(); });
    choices(container, ['Sensitivity (nm/RIU)', 'Linewidth (nm)', 'Figure of merit'], q, function (i) { q = i; draw(); });
    var svgWrap = div('', container);
    var out = div('', container); out.style.cssText = READ_CSS;
    var WS = [10, 20, 30, 40], COLS = [TEAL, BLUE, PURPLE, AMBER], ARS = [];
    for (var a = 1.5; a <= 6.51; a += 0.25) ARS.push(a);
    function data() {
      if (cache[mk]) return cache[mk];
      cache[mk] = WS.map(function (w) { return ARS.map(function (ar) { return rodSens(METALS[mk], ar, w, 1.333); }); });
      return cache[mk];
    }
    function draw() {
      var c = C(), D = data(), A = newSVG(svgWrap, container, 250, 'Sensitivity, linewidth or figure of merit of nanorods against aspect ratio for four widths'), svg = A.svg, fs = A.fs, W = A.W;
      var key = ['S', 'fwhm', 'fom'][q], mx = 0;
      D.forEach(function (row) { row.forEach(function (r) { if (r[key] && r[key] > mx) mx = r[key]; }); });
      var top = q === 2 ? Math.ceil(mx) : Math.ceil(mx / 100) * 100, step = q === 2 ? (top > 8 ? 4 : 1) : (top > 600 ? 200 : 100), yt = [];
      for (var v = 0; v <= top + 1e-9; v += step) yt.push([v, String(v)]);
      var F = frame(svg, c, fs, { L: 50, R: W - 16, T: 14, B: 204, x0: 1.5, x1: 6.5, y0: 0, y1: top, xt: [[2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6']], yt: yt, xl: 'aspect ratio (length / width)', yl: ['sensitivity (nm/RIU)', 'linewidth (nm)', 'S / FWHM'][q] });
      var best = [];
      D.forEach(function (row, k) {
        var pts = [], b = null;
        row.forEach(function (r, i) { if (r[key]) { pts.push([F.X(ARS[i]), F.Y(r[key])]); if (!b || r.fom > b.fom) b = { ar: ARS[i], fom: r.fom, lam: r.lam }; } });
        line(svg, pts, COLS[k], 2.4);
        best.push(b);
        txt(svg, W - 22, 196 - (3 - k) * fs(13), WS[k] + ' nm wide', { anchor: 'end', size: fs(9.5), fill: COLS[k], weight: 600 });
      });
      out.innerHTML = 'Sensitivity rises almost linearly with aspect ratio, because the resonance moves to longer wavelengths where a change in index shifts it further. But the linewidth grows too, so the figure of merit peaks: for ' + (mk === 'gold' ? 'gold' : 'silver') + ' rods 20 nm wide, near an aspect ratio of <strong>' + best[1].ar.toFixed(2) + '</strong> (peak about ' + best[1].lam.toFixed(0) + ' nm), and at lower aspect ratios for fatter rods, which lose more energy as radiation.' +
        NOTE + 'Same single-rod model as Figure 3, in water. The position of the optimum depends on the damping assumed; experiments on gold rods put it at aspect ratios of roughly 3 to 4.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Surface versus bulk sensitivity */
  FIG['fig-nano-decay'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var ld = 8, dnL = 0.12, bulk = 0.001;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nano-dc-l', label: 'Nanorod decay length (nm)', min: 3, max: 30, step: 1, value: ld, onChange: function (x) { ld = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-dc-n', label: 'Index change of the layer', min: 0.02, max: 0.3, step: 0.01, value: dnL, onChange: function (x) { dnL = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-dc-b', label: 'Bulk index drift (×10⁻³ RIU)', min: 0, max: 5, step: 0.1, value: bulk * 1000, onChange: function (x) { bulk = x / 1000; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    var SL = 300, SS = 3000, LS = 200;
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'Wavelength shift against thickness of an adsorbed layer for a nanorod sensor and a surface plasmon resonance sensor'), svg = A.svg, fs = A.fs, W = A.W;
      function sh(S, l, d) { return S * dnL * (1 - Math.exp(-2 * d / l)); }
      var top = Math.max(10, Math.ceil(Math.max(sh(SL, ld, 50), sh(SS, LS, 50)) / 10) * 10);
      var yt = []; for (var v = 0; v <= top; v += top > 100 ? 50 : top > 40 ? 20 : 10) yt.push([v, String(v)]);
      var F = frame(svg, c, fs, { L: 50, R: W - 16, T: 14, B: 204, x0: 0, x1: 50, y0: 0, y1: top, xt: [[0, '0'], [10, '10'], [20, '20'], [30, '30'], [40, '40'], [50, '50']], yt: yt, xl: 'thickness of the adsorbed layer (nm)', yl: 'peak shift (nm)' });
      var a = [], b = [];
      for (var d = 0; d <= 50; d += 0.5) { a.push([F.X(d), F.Y(sh(SL, ld, d))]); b.push([F.X(d), F.Y(sh(SS, LS, d))]); }
      line(svg, b, c.muted, 2.2, { 'stroke-dasharray': '6 4' });
      line(svg, a, GOLD, 2.6);
      el('rect', { x: F.X(3), y: 14, width: F.X(8) - F.X(3), height: 190, fill: GREEN, opacity: 0.08 }, svg);
      txt(svg, F.X(5.5), 26, 'a protein layer', { size: fs(9), fill: GREEN });
      txt(svg, W - 20, 28, 'solid: nanorods (S = 300 nm/RIU)', { anchor: 'end', size: fs(9), fill: c.ink2 });
      txt(svg, W - 20, 28 + fs(12), 'dashed: gold film SPR (S = 3000 nm/RIU, decay 200 nm)', { anchor: 'end', size: fs(9), fill: c.ink2 });
      var l5L = sh(SL, ld, 5), l5S = sh(SS, LS, 5), bL = SL * bulk, bS = SS * bulk;
      out.innerHTML = 'For a 5 nm protein layer the nanorods shift by <strong>' + l5L.toFixed(1) + ' nm</strong> and the gold film by <strong>' + l5S.toFixed(1) + ' nm</strong>. A bulk drift of ' + (bulk * 1000).toFixed(1) + '×10⁻³ RIU, from a few degrees of temperature change or a slightly different buffer, adds ' + bL.toFixed(2) + ' nm and ' + bS.toFixed(2) + ' nm. The ratio of layer signal to bulk noise is <strong>' + (bulk > 0 ? (l5L / bL).toFixed(0) : '∞') + '</strong> for the rods and <strong>' + (bulk > 0 ? (l5S / bS).toFixed(0) : '∞') + '</strong> for the film.' +
        NOTE + 'Shift = S·Δn·(1 − e^(−2d/l)), the usual exponential model for a layer of thickness d and a field that decays over l. Typical values; real sensors differ.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Nanorod hyperbolic metamaterial */
  FIG['fig-nano-hmm'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var f = 0.2, eh = 1.65 * 1.65;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nano-hm-f', label: 'Gold fill fraction (%)', min: 5, max: 50, step: 1, value: f * 100, onChange: function (x) { f = x / 100; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function eps(l) {
      var e = epsMetal(METALS.gold, l), ez = [f * e[0] + (1 - f) * eh, f * e[1]];
      var num = [eh * ((1 + f) * e[0] + (1 - f) * eh), eh * (1 + f) * e[1]], den = [(1 - f) * e[0] + (1 + f) * eh, (1 - f) * e[1]];
      var d = den[0] * den[0] + den[1] * den[1], ex = [(num[0] * den[0] + num[1] * den[1]) / d, (num[1] * den[0] - num[0] * den[1]) / d];
      return [ex, ez];
    }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 260, 'Effective permittivity along and across gold nanorods in alumina against wavelength'), svg = A.svg, fs = A.fs, W = A.W;
      var F = frame(svg, c, fs, { L: 50, R: W - 16, T: 14, B: 212, x0: 400, x1: 1800, y0: -15, y1: 15, xt: [[400, '400'], [800, '800'], [1200, '1200'], [1600, '1600']], yt: [[-15, '−15'], [-10, '−10'], [-5, '−5'], [0, '0'], [5, '5'], [10, '10'], [15, '15']], xl: 'wavelength (nm)', yl: 'Re ε (effective)' });
      var px = [], pz = [], enz = null, prev = null, hyp0 = null;
      for (var l = 400; l <= 1800; l += 4) {
        var e = eps(l), ex = Math.max(-15, Math.min(15, e[0][0])), ez = Math.max(-15, Math.min(15, e[1][0]));
        px.push([F.X(l), F.Y(ex)]); pz.push([F.X(l), F.Y(ez)]);
        if (prev !== null && prev > 0 && e[1][0] <= 0 && enz === null) enz = l;
        prev = e[1][0];
      }
      if (enz) el('rect', { x: F.X(enz), y: 14, width: F.X(1800) - F.X(enz), height: 198, fill: PURPLE, opacity: 0.07 }, svg);
      el('line', { x1: F.X(400), y1: F.Y(0), x2: F.X(1800), y2: F.Y(0), stroke: c.ink2, 'stroke-width': 1 }, svg);
      line(svg, px, TEAL, 2.4);
      line(svg, pz, GOLD, 2.6);
      if (enz) txt(svg, (F.X(enz) + F.X(1800)) / 2, 28, 'hyperbolic: ε∥ < 0 < ε⊥', { size: fs(9.5), fill: PURPLE });
      txt(svg, W - 20, F.Y(-12), 'gold: ε∥ along the rods; teal: ε⊥ across them', { anchor: 'end', size: fs(9.5), fill: c.ink2 });
      out.innerHTML = (enz ? 'Along the rods the film behaves like a diluted metal: its permittivity crosses zero (epsilon-near-zero) near <strong>' + enz + ' nm</strong> and is negative beyond, while across the rods it stays positive. In that region the film is a <strong>hyperbolic metamaterial</strong>.' : 'With so little gold, the permittivity along the rods stays positive in this range.') +
        ' More gold moves the crossing to shorter wavelengths.' +
        NOTE + 'Simple effective-medium model: volume average along the rods, Maxwell Garnett for cylinders across them; gold in alumina (n = 1.65). Real arrays also show non-local effects that this model ignores.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* NIR window and photothermal heating */
  FIG['fig-nano-nir'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var ar = 4, w = 12, I = 1;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nano-nr-a', label: 'Aspect ratio', min: 1.5, max: 7, step: 0.1, value: ar, onChange: function (x) { ar = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-nr-w', label: 'Width (nm)', min: 8, max: 50, step: 1, value: w, onChange: function (x) { w = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-nr-i', label: 'Laser intensity (W/cm²)', min: 0.1, max: 5, step: 0.1, value: I, onChange: function (x) { I = +x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    /* schematic attenuation of tissue: blood absorption at short wavelengths, water at long, scattering falling slowly */
    function tissue(l) { return 0.9 * Math.exp(-(l - 450) / 70) + 0.25 * Math.exp(-(l - 560) / 120) + 0.12 * Math.pow(600 / l, 1.2) + 0.5 * Math.exp((l - 1450) / 60) + 0.12 * Math.exp(-Math.pow((l - 970) / 40, 2)) + 0.35 * Math.exp(-Math.pow((l - 1200) / 35, 2)); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 260, 'Schematic attenuation of light in tissue with the absorption spectrum of a gold nanorod'), svg = A.svg, fs = A.fs, W = A.W;
      var F = frame(svg, c, fs, { L: 44, R: W - 16, T: 14, B: 212, x0: 450, x1: 1500, y0: 0, y1: 1.1, xt: [[500, '500'], [700, '700'], [900, '900'], [1100, '1100'], [1300, '1300'], [1500, '1500']], yt: [[0, '0'], [0.5, '0.5'], [1, '1']], xl: 'wavelength (nm)', yl: 'relative scale' });
      [[650, 950, 'first window'], [1000, 1350, 'second window']].forEach(function (wd) { el('rect', { x: F.X(wd[0]), y: 14, width: F.X(wd[1]) - F.X(wd[0]), height: 198, fill: GREEN, opacity: 0.07 }, svg); txt(svg, F.X((wd[0] + wd[1]) / 2), 26, wd[2], { size: fs(9), fill: GREEN }); });
      var pt = [], pa = [], ps = [], mx = 0, sp = [];
      for (var l = 450; l <= 1500; l += 3) { var x = rodX(METALS.gold, l, ar, w, 1.37); sp.push([l, x[1], x[2]]); if (x[1] > mx) mx = x[1]; pt.push([F.X(l), F.Y(Math.min(1.1, tissue(l)))]); }
      sp.forEach(function (p) { pa.push([F.X(p[0]), F.Y(p[1] / mx)]); ps.push([F.X(p[0]), F.Y(p[2] / mx)]); });
      line(svg, pt, c.muted, 2, { 'stroke-dasharray': '6 4' });
      line(svg, ps, BLUE, 1.8);
      line(svg, pa, GOLD, 2.6);
      txt(svg, W - 20, 28 + fs(14), 'dashed: tissue attenuation (schematic)', { anchor: 'end', size: fs(9), fill: c.ink2 });
      txt(svg, W - 20, 28 + fs(26), 'gold: rod absorption; blue: rod scattering', { anchor: 'end', size: fs(9), fill: c.ink2 });
      var bi = 0; sp.forEach(function (p, i) { if (p[1] > sp[bi][1]) bi = i; });
      var lp = sp[bi][0], sa = sp[bi][1], ss = sp[bi][2], V = 4 / 3 * Math.PI * (w * ar / 2) * (w / 2) * (w / 2), req = Math.pow(3 * V / (4 * Math.PI), 1 / 3);
      var dT = sa * 1e-18 * I * 1e4 / (4 * Math.PI * 0.6 * req * 1e-9);
      var inW = lp >= 650 && lp <= 950 ? 'inside the first near-infrared window' : lp > 1000 && lp <= 1350 ? 'inside the second near-infrared window' : 'outside the windows, where tissue absorbs or scatters more';
      out.innerHTML = 'The rod absorbs most strongly at <strong>' + lp + ' nm</strong>, ' + inW + '. It absorbs ' + (sa / ss).toFixed(0) + ' times more than it scatters there' + (sa / ss < 3 ? ', so it is better for imaging by scattering than for heating' : ', so most of the absorbed light becomes heat') + '. One rod under ' + I.toFixed(1) + ' W/cm² warms its surroundings by only about <strong>' + (dT * 1000).toFixed(2) + ' mK</strong>; therapy relies on billions of rods heating a tumour together by several degrees.' +
        NOTE + 'Tissue curve is schematic, showing only the shape: blood absorbs strongly below about 650 nm and water above about 1350 nm. Single-rod heating from ΔT = σ_abs·I/(4πκr), with κ = 0.6 W/(m·K) for water and r the radius of a sphere of the same volume.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-nano9'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'An LSPR sensor detects binding because…', options: ['The rods change shape', 'Molecules raise the local refractive index, shifting the plasmon peak', 'The rods dissolve', 'The light source changes'], answer: 1, explanation: 'A higher index around the rod moves its resonance to longer wavelengths.' },
      { question: 'Bulk sensitivity is quoted in…', options: ['nm/RIU', 'W/cm²', 'nm³', 'degrees'], answer: 0, explanation: 'Nanometres of peak shift per refractive index unit.' },
      { question: 'The figure of merit of a plasmonic sensor is…', options: ['Peak height', 'Sensitivity divided by linewidth', 'Aspect ratio', 'Decay length'], answer: 1, explanation: 'A small shift is easier to see on a narrow peak.' },
      { question: 'Why are very long rods not always the best sensors?', options: ['They are not sensitive', 'Their peaks broaden, so the figure of merit falls', 'They are unstable', 'They absorb water'], answer: 1, explanation: 'Linewidth grows with wavelength and volume (radiation damping).' },
      { question: 'Compared with a propagating SPR sensor, an LSPR sensor has…', options: ['A longer decay length', 'A shorter decay length, so it is less affected by bulk changes', 'Higher bulk sensitivity', 'No need for a metal'], answer: 1, explanation: 'Its fields decay over about 5–20 nm.' },
      { question: 'For specific detection, the rod surface is…', options: ['Left bare', 'Coated with receptors such as antibodies, with the rest blocked', 'Heated', 'Etched'], answer: 1, explanation: 'Otherwise anything that sticks gives a signal.' },
      { question: 'In a nanorod hyperbolic metamaterial, the permittivity along the rods…', options: ['Is always positive', 'Becomes negative while that across the rods stays positive', 'Is zero everywhere', 'Equals that of gold'], answer: 1, explanation: 'Opposite signs in different directions give hyperbolic dispersion.' },
      { question: 'Gold nanorods for photothermal therapy are tuned to absorb at…', options: ['Ultraviolet wavelengths', 'Near-infrared wavelengths, where tissue is most transparent', 'Green light', 'X-rays'], answer: 1, explanation: 'Roughly 650–950 nm (first window) or 1000–1350 nm (second).' },
      { question: 'Small rods are better for heating and large rods for imaging because…', options: ['Small rods scatter more', 'Small rods mostly absorb; large rods scatter more', 'Large rods are cheaper', 'Size makes no difference'], answer: 1, explanation: 'Scattering grows with the square of the volume, absorption with the volume.' },
      { question: 'One gold nanorod in a 1 W/cm² beam warms its surroundings by roughly…', options: ['Millikelvins or less', '10 K', '100 K', '1000 K'], answer: 0, explanation: 'Heating in therapy is collective, from very many rods.' }
    ]);
  };

})();
