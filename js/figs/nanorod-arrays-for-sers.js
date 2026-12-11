/* ==========================================================================
   RNLearn — Nanorod Arrays for SERS: From Silver Rods to a Virus Fingerprint
   (Forests of Light, Part 10)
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
  var NANO_PART = 10;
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

  FIG['fig-nano10-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Raman and SERS', color: BLUE },
      { name: 'Nanorod substrates', color: TEAL },
      { name: 'Diagnostics', color: RED }
    ], [
      { year: '1928', icon: '🌈', era: 0, sec: 1, title: 'Raman scattering', text: 'C. V. Raman and K. S. Krishnan observe light scattered with a change of colour that carries the vibrations of molecules.' },
      { year: '1974', icon: '⚗️', era: 0, sec: 3, title: 'A surprisingly strong signal', text: 'Martin Fleischmann, Patrick Hendra and James McQuillan record strong Raman spectra of pyridine on roughened silver electrodes.' },
      { year: '1977', icon: '💡', era: 0, sec: 3, title: 'An enhancement, not more molecules', text: 'David Jeanmaire and Richard Van Duyne, and separately Gregory Albrecht and Alan Creighton, show that the signal is enhanced about a million times.' },
      { year: '1997', icon: '🔬', era: 0, sec: 3, title: 'Single molecules', text: 'Shuming Nie and Steven Emory, and Katrin Kneipp and colleagues, report Raman spectra of single molecules in hot spots.' },
      { year: '2005', icon: '🌲', era: 1, sec: 4, title: 'Silver nanorod arrays', text: 'Stephen Chaney, Yiping Zhao, Richard Dluhy and colleagues grow tilted silver nanorods by oblique angle deposition with enhancement above 10⁸.' },
      { year: '2006', icon: '🦠', era: 2, sec: 6, title: 'Respiratory viruses', text: 'Saratchandra Shanmukh, Ralph Tripp and colleagues distinguish respiratory viruses and strains by their SERS spectra on silver nanorods.' },
      { year: '2007', icon: '📏', era: 0, sec: 5, title: 'Defining enhancement', text: 'Eric Le Ru, Pablo Etchegoin and colleagues set out careful definitions of SERS enhancement factors.' },
      { year: '2020', icon: '🤝', era: 0, sec: 5, title: 'Comparing laboratories', text: 'A large interlaboratory study tests how reproducible quantitative SERS is across instruments and substrates.' },
      { year: '2025', icon: '🤖', era: 2, sec: 6, title: 'Five viruses, one measurement', text: 'A receptor-free SERS platform with machine learning detects and classifies five respiratory viruses from a single measurement.' }
    ]);
  };

  function fmtE(x) { var e = Math.floor(Math.log10(x)), m = x / Math.pow(10, e); if (m >= 9.95) { m /= 10; e++; } return m.toFixed(1) + '×10' + sup(e); }
  /* seeded random numbers */
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function gauss(R) { var u = 1 - R(), v = R(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

  /* Electromagnetic enhancement: laser, plasmon and Stokes lines */
  FIG['fig-nano-e4'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var LAS = [532, 633, 785], li = 2, lp = 820, fw = 120, gmax = 100;
    choices(container, ['532 nm laser', '633 nm laser', '785 nm laser'], li, function (i) { li = i; draw(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nano-e4-p', label: 'Plasmon peak (nm)', min: 450, max: 1000, step: 5, value: lp, onChange: function (x) { lp = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-e4-w', label: 'Plasmon width (nm)', min: 30, max: 300, step: 5, value: fw, onChange: function (x) { fw = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-e4-g', label: 'Peak field enhancement |E/E₀|²', min: 10, max: 1000, step: 10, value: gmax, onChange: function (x) { gmax = +x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function g(l) { var E = 1239.84 / l, E0 = 1239.84 / lp, G = 1239.84 / (lp - fw / 2) - 1239.84 / (lp + fw / 2); return 1 + (gmax - 1) * Math.pow(G / 2, 2) / (Math.pow(E - E0, 2) + Math.pow(G / 2, 2)); }
    function stokes(L, dv) { return 1 / (1 / L - dv * 1e-7); }
    function draw() {
      var c = C(), L = LAS[li], A = newSVG(svgWrap, container, 250, 'Field enhancement of a plasmonic substrate against wavelength, with the laser and Raman-shifted lines'), svg = A.svg, fs = A.fs, W = A.W;
      var F = frame(svg, c, fs, { L: 50, R: W - 16, T: 14, B: 204, x0: 450, x1: 1100, y0: 0, y1: 1.08, xt: [[500, '500'], [600, '600'], [700, '700'], [800, '800'], [900, '900'], [1000, '1000'], [1100, '1100']], yt: [[0, '1'], [1, String(gmax)]], xl: 'wavelength (nm)', yl: '|E/E₀|²' });
      for (var l = 450; l < 750; l += 10) el('rect', { x: F.X(l), y: 204, width: F.X(l + 10) - F.X(l) + 0.5, height: 5, fill: wlRGB(l + 5) }, svg);
      var pts = []; for (var q = 450; q <= 1100; q += 3) pts.push([F.X(q), F.Y((g(q) - 1) / (gmax - 1))]);
      line(svg, pts, GOLD, 2.6);
      el('line', { x1: F.X(L), y1: 14, x2: F.X(L), y2: 204, stroke: GREEN, 'stroke-width': 2.4 }, svg);
      txt(svg, F.X(L) + 4, 26, 'laser', { anchor: 'start', size: fs(9.5), fill: GREEN, weight: 600 });
      var bands = [500, 1000, 1600], rows = [], best = 0;
      bands.forEach(function (dv, k) {
        var ls = stokes(L, dv); if (ls > 1100) return;
        el('line', { x1: F.X(ls), y1: 40 + k * 14, x2: F.X(ls), y2: 204, stroke: RED, 'stroke-width': 1.6, 'stroke-dasharray': '4 3' }, svg);
        txt(svg, F.X(ls) + 3, 40 + k * 14, dv + ' cm⁻¹', { anchor: 'start', size: fs(9), fill: RED });
        var G = g(L) * g(ls); rows.push(dv + ' cm⁻¹ (at ' + ls.toFixed(0) + ' nm): G ≈ <strong>' + fmtE(G) + '</strong>');
      });
      var gm2 = gmax * gmax, mid = 2 / (1 / L + 1 / stokes(L, 1000));
      out.innerHTML = 'Enhancement G ≈ |E(λ_laser)/E₀|² × |E(λ_Stokes)/E₀|², the “|E|⁴ approximation”. ' + rows.join('; ') + '. The most any band can get is ' + gmax + '² = ' + fmtE(gm2) + ', when both the laser and the Stokes line sit on the peak. For the 1000 cm⁻¹ band the best plasmon position is about <strong>' + mid.toFixed(0) + ' nm</strong>, between the two.' +
        NOTE + 'The plasmon is drawn as a Lorentzian in energy. Real hot spots have their own resonances, often red-shifted from the far-field peak you measure, so the best laser is usually found by experiment.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Enhancement factor calculator */
  FIG['fig-nano-ef'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lc = -6, lcov = 0, af = 10, spot = 2, dof = 20;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nano-ef-c', label: 'Concentration on SERS substrate (log₁₀ M)', min: -12, max: -3, step: 0.5, value: lc, onChange: function (x) { lc = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-ef-v', label: 'Assumed surface coverage (log₁₀ of a monolayer)', min: -4, max: 0, step: 0.1, value: lcov, onChange: function (x) { lcov = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-ef-a', label: 'Rod surface area ÷ projected area', min: 1, max: 50, step: 1, value: af, onChange: function (x) { af = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-ef-s', label: 'Laser spot diameter (µm)', min: 0.5, max: 50, step: 0.5, value: spot, onChange: function (x) { spot = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-ef-d', label: 'Depth probed in the reference liquid (µm)', min: 2, max: 200, step: 1, value: dof, onChange: function (x) { dof = +x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    var Is = 5000, Ir = 50, cr = 0.1, NA = 6.022e23, fp = 0.5e-18;
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 150, 'Enhancement factors on a logarithmic scale for different definitions'), svg = A.svg, fs = A.fs, W = A.W;
      var cs = Math.pow(10, lc), aef = (Is / cs) / (Ir / cr);
      var area = Math.PI * Math.pow(spot * 1e-6 / 2, 2), V = area * dof * 1e-6 * 1000; /* litres */
      var Nv = cr * NA * V, Ns = Math.pow(10, lcov) / fp * area * af, ssef = (Is / Ns) / (Ir / Nv);
      var F = frame(svg, c, fs, { L: 30, R: W - 30, T: 30, B: 100, x0: 0, x1: 14, y0: 0, y1: 1, xt: [[0, '1'], [2, '10²'], [4, '10⁴'], [6, '10⁶'], [8, '10⁸'], [10, '10¹⁰'], [12, '10¹²'], [14, '10¹⁴']], yt: [], grid: true, xl: 'enhancement factor' });
      [[Math.log10(aef), 'AEF', BLUE, 0.68], [Math.log10(ssef), 'SSEF', AMBER, 0.32]].forEach(function (b) {
        var x = F.X(Math.max(0, Math.min(14, b[0])));
        el('rect', { x: F.X(0), y: F.Y(b[3]) - 9, width: Math.max(1, x - F.X(0)), height: 18, rx: 4, fill: b[2], opacity: 0.85 }, svg);
        txt(svg, x + 5, F.Y(b[3]) + 4, b[1] + ' ≈ ' + fmtE(Math.pow(10, b[0])), { anchor: 'start', size: fs(10), fill: c.ink, weight: 600 });
      });
      out.innerHTML = 'Same two measurements (' + Is + ' counts/s on the substrate, ' + Ir + ' counts/s from a 0.1 M reference liquid), two definitions. The analytical enhancement factor compares signal per concentration: <strong>AEF ≈ ' + fmtE(aef) + '</strong>. The substrate enhancement factor compares signal per molecule actually probed: about ' + fmtE(Ns) + ' adsorbed molecules in the spot against ' + fmtE(Nv) + ' in the reference volume, giving <strong>SSEF ≈ ' + fmtE(ssef) + '</strong>. The difference comes entirely from assumptions you must state.' +
        NOTE + 'AEF = (I_SERS/c_SERS)/(I_RS/c_RS); SSEF = (I_SERS/N_surf)/(I_RS/N_vol), after Le Ru and colleagues (2007). Molecular footprint 0.5 nm². Lowering the assumed coverage or ignoring the extra surface area of the rods inflates the SSEF.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Hot spots and reproducibility */
  FIG['fig-nano-rsd'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var ld = 0, spot = 2, sig = 1.5;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nano-rs-d', label: 'Hot spots per µm² (log₁₀)', min: -2, max: 3, step: 0.1, value: ld, onChange: function (x) { ld = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-rs-s', label: 'Laser spot diameter (µm)', min: 0.5, max: 20, step: 0.5, value: spot, onChange: function (x) { spot = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-rs-g', label: 'Spread of hot-spot strengths (σ of ln)', min: 0.2, max: 3, step: 0.1, value: sig, onChange: function (x) { sig = +x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function poisson(R, m) { if (m > 60) return Math.max(0, Math.round(m + Math.sqrt(m) * gauss(R))); var L = Math.exp(-m), k = 0, p = 1; do { k++; p *= R(); } while (p > L); return k - 1; }
    function draw() {
      var c = C(), Wc = Math.max(300, Math.round(svgWrap.clientWidth || container.clientWidth || 700)), narrow = Wc < 600;
      var A = newSVG(svgWrap, container, narrow ? 460 : 250, 'Simulated Raman map of a SERS substrate and the distribution of intensities'), svg = A.svg, fs = A.fs, W = A.W;
      var R = rng(7), n = 20, mean = Math.pow(10, ld) * Math.PI * spot * spot / 4, vals = [], m1 = Math.exp(sig * sig / 2), v1 = (Math.exp(sig * sig) - 1) * m1 * m1;
      for (var i = 0; i < n * n; i++) {
        var k = poisson(R, mean), s = 0;
        if (k > 300) s = k * m1 + Math.sqrt(k * v1) * gauss(R); else for (var j = 0; j < k; j++) s += Math.exp(sig * gauss(R));
        vals.push(Math.max(0, s));
      }
      var mu = vals.reduce(function (a, b) { return a + b; }, 0) / vals.length, sd = Math.sqrt(vals.reduce(function (a, b) { return a + (b - mu) * (b - mu); }, 0) / vals.length), mx = Math.max.apply(null, vals) || 1;
      var size = narrow ? Math.min(W - 40, 220) : 220, cell = size / n, ox = narrow ? (W - size) / 2 : 30, oy = 14;
      vals.forEach(function (v, i) { var t = Math.sqrt(v / mx); el('rect', { x: ox + (i % n) * cell, y: oy + Math.floor(i / n) * cell, width: cell + 0.3, height: cell + 0.3, fill: 'rgb(' + Math.round(20 + 235 * t) + ',' + Math.round(30 + 160 * t * t) + ',' + Math.round(80 + 40 * (1 - t)) + ')' }, svg); });
      txt(svg, ox + size / 2, oy + size + 14, 'map: 20 × 20 spots (brighter = stronger)', { size: fs(9), fill: c.muted });
      /* histogram */
      var hx = narrow ? 50 : ox + size + 60, hy = narrow ? oy + size + 40 : 14, hw = narrow ? W - 66 : W - hx - 16, hh = narrow ? 150 : 190, nb = 20, bins = []; for (var b = 0; b < nb; b++) bins.push(0);
      vals.forEach(function (v) { bins[Math.min(nb - 1, Math.floor(v / mx * nb))]++; });
      var bm = Math.max.apply(null, bins);
      var F = frame(svg, c, fs, { L: hx, R: hx + hw, T: hy, B: hy + hh, x0: 0, x1: 1, y0: 0, y1: bm, xt: [[0, '0'], [0.5, 'half max'], [1, 'max']], yt: [[0, '0'], [bm, String(bm)]], grid: false, xl: 'intensity' });
      bins.forEach(function (v, b) { el('rect', { x: F.X(b / nb) + 1, y: F.Y(v), width: F.X(1 / nb) - F.X(0) - 2, height: F.Y(0) - F.Y(v), fill: BLUE, opacity: 0.8 }, svg); });
      var rsd = mu > 0 ? 100 * sd / mu : 0, theory = mean > 0 ? 100 * Math.sqrt(Math.exp(sig * sig) / mean) : 0;
      out.innerHTML = 'About <strong>' + (mean < 10 ? mean.toFixed(1) : mean.toFixed(0)) + '</strong> hot spots fall in each laser spot. The spot-to-spot relative standard deviation is <strong>' + rsd.toFixed(0) + '%</strong> (expected about ' + theory.toFixed(0) + '%, from √(exp(σ²)/N) for N hot spots).' + (rsd > 50 ? ' The map is dominated by a few very strong hot spots: hard to quantify.' : rsd < 15 ? ' Many hot spots average out: this is what a uniform nanorod array buys.' : '') +
        NOTE + 'Toy model: hot spots placed at random (Poisson) with log-normally distributed strengths, no instrument noise. RSD values below about 10–20% across a substrate are usually reported as good.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Machine learning on spectra: splitting by spectrum or by sample */
  FIG['fig-nano-mlsplit'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var diff = 0.3, sv = 0.6, nsamp = 8;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nano-ml-d', label: 'Real difference between classes', min: 0, max: 1, step: 0.05, value: diff, onChange: function (x) { diff = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-ml-v', label: 'Sample-to-sample variation', min: 0, max: 1.5, step: 0.05, value: sv, onChange: function (x) { sv = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-ml-n', label: 'Samples per class', min: 3, max: 15, step: 1, value: nsamp, onChange: function (x) { nsamp = +x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    var NP = 90, K = 3, REP = 8, COLS3 = [BLUE, AMBER, PURPLE];
    function band(x, c0, w) { return Math.exp(-0.5 * Math.pow((x - c0) / w, 2)); }
    var common = [], cls = [];
    for (var p = 0; p < NP; p++) { var x = p / (NP - 1); common.push(band(x, 0.2, 0.03) + 0.7 * band(x, 0.45, 0.04) + 0.5 * band(x, 0.75, 0.03)); }
    for (var k = 0; k < K; k++) { var row = []; for (var p2 = 0; p2 < NP; p2++) { var x2 = p2 / (NP - 1); row.push(0.25 * band(x2, [0.32, 0.58, 0.88][k], 0.025)); } cls.push(row); }
    function make() {
      var R = rng(11), S = [];
      for (var k = 0; k < K; k++) for (var s = 0; s < nsamp; s++) {
        var amp = [1 + sv * 0.4 * gauss(R), 1 + sv * 0.4 * gauss(R), 1 + sv * 0.4 * gauss(R)], base = sv * 0.3 * gauss(R), slope = sv * 0.3 * gauss(R), extra = [], ec = R();
        for (var p = 0; p < NP; p++) extra.push(sv * 0.35 * band(p / (NP - 1), ec, 0.04));
        for (var r = 0; r < REP; r++) {
          var v = [];
          for (var q = 0; q < NP; q++) { var xx = q / (NP - 1); v.push(common[q] * amp[Math.min(2, Math.floor(xx * 3))] + diff * cls[k][q] + base + slope * xx + extra[q] + 0.05 * gauss(R)); }
          S.push({ v: v, k: k, s: k * 100 + s });
        }
      }
      return S;
    }
    function knn(train, test) { var ok = 0; test.forEach(function (t) { var bd = 1e9, bk = -1; train.forEach(function (u) { var d = 0; for (var q = 0; q < NP; q++) { var e = t.v[q] - u.v[q]; d += e * e; } if (d < bd) { bd = d; bk = u.k; } }); if (bk === t.k) ok++; }); return ok / test.length; }
    function pca2(S) {
      var mu = []; for (var q = 0; q < NP; q++) { var m = 0; S.forEach(function (s) { m += s.v[q]; }); mu.push(m / S.length); }
      var X = S.map(function (s) { return s.v.map(function (v, q) { return v - mu[q]; }); }), comps = [];
      for (var c = 0; c < 2; c++) {
        var w = []; for (var q2 = 0; q2 < NP; q2++) w.push(Math.sin(q2 + c + 1));
        for (var it = 0; it < 40; it++) {
          var sc = X.map(function (r) { var d = 0; for (var q = 0; q < NP; q++) d += r[q] * w[q]; return d; }), nw = []; for (var q3 = 0; q3 < NP; q3++) nw.push(0);
          X.forEach(function (r, i) { for (var q = 0; q < NP; q++) nw[q] += r[q] * sc[i]; });
          comps.forEach(function (cp) { var d = 0; for (var q = 0; q < NP; q++) d += nw[q] * cp[q]; for (var q4 = 0; q4 < NP; q4++) nw[q4] -= d * cp[q4]; });
          var nn = Math.sqrt(nw.reduce(function (a, b) { return a + b * b; }, 0)) || 1; w = nw.map(function (v) { return v / nn; });
        }
        comps.push(w);
      }
      return X.map(function (r) { return comps.map(function (cp) { var d = 0; for (var q = 0; q < NP; q++) d += r[q] * cp[q]; return d; }); });
    }
    function draw() {
      var c = C(), S = make(), R = rng(5), accSpec = 0, accSamp = 0, T = 8;
      for (var t = 0; t < T; t++) {
        var idx = S.map(function (_, i) { return [R(), i]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (a) { return a[1]; });
        var cut = Math.round(S.length * 0.7);
        accSpec += knn(idx.slice(0, cut).map(function (i) { return S[i]; }), idx.slice(cut).map(function (i) { return S[i]; }));
        var held = {}; for (var k = 0; k < K; k++) { var ss = []; for (var s = 0; s < nsamp; s++) ss.push(s); ss.sort(function () { return R() - 0.5; }); for (var h = 0; h < Math.max(1, Math.round(nsamp * 0.3)); h++) held[k * 100 + ss[h]] = true; }
        accSamp += knn(S.filter(function (x) { return !held[x.s]; }), S.filter(function (x) { return held[x.s]; }));
      }
      accSpec /= T; accSamp /= T;
      var P = pca2(S), A = newSVG(svgWrap, container, 250, 'Principal-component scores of simulated spectra from three classes'), svg = A.svg, fs = A.fs, W = A.W;
      var xs = P.map(function (p) { return p[0]; }), ys = P.map(function (p) { return p[1]; }), x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
      var px = (x1 - x0) * 0.08 || 1, py = (y1 - y0) * 0.08 || 1;
      var F = frame(svg, c, fs, { L: 40, R: W - 16, T: 14, B: 214, x0: x0 - px, x1: x1 + px, y0: y0 - py, y1: y1 + py, xt: [], yt: [], xl: 'principal component 1', yl: 'principal component 2' });
      P.forEach(function (p, i) { el('circle', { cx: F.X(p[0]), cy: F.Y(p[1]), r: 3.2, fill: COLS3[S[i].k], opacity: 0.75 }, svg); });
      ['class A', 'class B', 'class C'].forEach(function (nm, k) { txt(svg, W - 22, 28 + k * fs(13), nm, { anchor: 'end', size: fs(9.5), fill: COLS3[k], weight: 600 }); });
      out.innerHTML = 'Nearest-neighbour classifier, ' + K + ' classes × ' + nsamp + ' samples × ' + REP + ' replicate spectra. Test spectra chosen at random, so replicates of the same sample sit in both sets: accuracy <strong>' + (100 * accSpec).toFixed(0) + '%</strong>. Whole samples held out, as a new patient would be: accuracy <strong>' + (100 * accSamp).toFixed(0) + '%</strong>. Chance is 33%.' +
        (accSpec - accSamp > 0.15 ? ' The gap is leakage: the classifier recognises samples, not classes.' : '') +
        NOTE + 'Simulated spectra: three shared bands, one weak band that differs between classes, and random sample-to-sample changes in band heights, baseline and an extra band, plus replicate noise. Each cluster of points in the scatter plot is one sample.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-nano10'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The main source of the huge enhancement in SERS is…', options: ['Chemical bonding alone', 'Concentrated electric fields at plasmonic hot spots', 'A brighter laser', 'Fluorescence'], answer: 1, explanation: 'Electromagnetic enhancement dominates; chemical effects add a smaller factor.' },
      { question: 'In the |E|⁴ approximation, the enhancement is the product of…', options: ['Field enhancements at the laser and Stokes wavelengths', 'Two laser powers', 'Absorption and scattering', 'Raman and fluorescence'], answer: 0, explanation: 'Both the incoming and the outgoing light are enhanced.' },
      { question: 'Why are tilted silver nanorods good SERS substrates?', options: ['They are cheap to buy', 'They give many gaps and tips (hot spots) over a large area, uniformly', 'They fluoresce', 'They are made of gold'], answer: 1, explanation: 'A reproducible forest with many hot spots per laser spot.' },
      { question: 'The analytical enhancement factor compares…', options: ['Signal per molecule', 'Signal per concentration on the substrate and in a reference', 'Two lasers', 'Two substrates'], answer: 1, explanation: 'AEF = (I_SERS/c_SERS)/(I_RS/c_RS).' },
      { question: 'Assuming a lower surface coverage than the real one makes the substrate enhancement factor…', options: ['Smaller', 'Larger', 'Unchanged', 'Negative'], answer: 1, explanation: 'Fewer assumed molecules means more signal per molecule.' },
      { question: 'More hot spots in each laser spot generally make SERS signals…', options: ['Less reproducible', 'More reproducible', 'Weaker', 'Shifted in wavelength'], answer: 1, explanation: 'Fluctuations average out roughly as 1/√N.' },
      { question: 'A “receptor-free” SERS sensor identifies targets by…', options: ['Antibodies', 'The spectral fingerprint itself, often with machine learning', 'Fluorescent labels', 'Mass'], answer: 1, explanation: 'Selectivity comes from the spectrum and the analysis.' },
      { question: 'When testing a classifier, replicate spectra from the same sample should be…', options: ['Split between training and test sets', 'Kept together, all in training or all in test', 'Discarded', 'Averaged with other classes'], answer: 1, explanation: 'Otherwise the classifier recognises samples, and accuracy is inflated.' },
      { question: 'Shanmukh and colleagues (2006) used silver nanorod SERS to…', options: ['Make solar cells', 'Distinguish respiratory viruses and strains', 'Grow nanowires', 'Measure humidity'], answer: 1, explanation: 'An early demonstration of virus fingerprinting on OAD silver rods.' },
      { question: 'An RSD (relative standard deviation) of 10% across a substrate means…', options: ['10% of spots are dead', 'Spot-to-spot signals typically differ from the mean by about 10%', 'The EF is 10', 'The laser is 10% unstable'], answer: 1, explanation: 'A common measure of uniformity.' }
    ]);
  };

})();
