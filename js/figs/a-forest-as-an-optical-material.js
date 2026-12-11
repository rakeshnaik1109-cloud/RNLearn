/* ==========================================================================
   RNLearn — A Forest as an Optical Material: Effective Media, Birefringence and Anti-Reflection
   (Forests of Light, Part 7)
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
  var NANO_PART = 7;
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

  FIG['fig-nano7-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Theory', color: PURPLE },
      { name: 'Anti-reflection', color: AMBER },
      { name: 'Anisotropic films', color: TEAL }
    ], [
      { year: '1880', icon: '🌊', era: 1, sec: 6, title: 'A gradual boundary', text: 'Lord Rayleigh shows that waves are hardly reflected where one medium changes gradually into another.' },
      { year: '1904', icon: '🧮', era: 0, sec: 3, title: 'Maxwell Garnett', text: 'J. C. Maxwell Garnett explains the colours of metal-doped glasses by averaging over small particles in a host.' },
      { year: '1935', icon: '⚖️', era: 0, sec: 3, title: 'Bruggeman', text: 'D. A. G. Bruggeman treats both components of a mixture on an equal footing, the effective-medium approximation still most used for porous films.' },
      { year: '1967', icon: '🦋', era: 1, sec: 6, title: 'Moth eyes', text: 'C. G. Bernhard describes the tiny bumps on the corneas of night-flying moths that reduce reflection from their eyes.' },
      { year: '1973', icon: '👁️', era: 1, sec: 6, title: 'Moth-eye surfaces made', text: 'P. B. Clapham and M. C. Hutley copy the moth-eye structure in photoresist and show that it suppresses reflection.' },
      { year: '1983', icon: '📈', era: 1, sec: 6, title: 'The best profile', text: 'W. H. Southwell compares graded-index profiles and shows that a smooth quintic profile works best.' },
      { year: '1989', icon: '🔄', era: 2, sec: 4, title: 'Wave plates from oblique films', text: 'Tomoyoshi Motohiro and Yasunori Taga make retardation plates from obliquely deposited films.' },
      { year: '2003', icon: '🌈', era: 2, sec: 7, title: 'Filters from porosity', text: 'Filters with stepped and smoothly varying index are made by changing the deposition angle during growth.' },
      { year: '2007', icon: '🪶', era: 1, sec: 6, title: 'n = 1.05', text: 'J.-Q. Xi, E. F. Schubert and colleagues make SiO₂ nanorod films with a refractive index of about 1.05 and stack graded layers.' },
      { year: '2013', icon: '🔬', era: 2, sec: 5, title: 'Measuring slanted columns', text: 'Daniel Schmidt and Mathias Schubert analyse slanted columnar films with generalised ellipsometry and anisotropic Bruggeman models.' }
    ]);
  };

  /* --- Shared optics for Part 7 --- */
  /* Bruggeman: fraction f of eA, rest eB, depolarisation factor L (real permittivities) */
  function brug(eA, eB, f, L) {
    if (L < 1e-6) return f * eA + (1 - f) * eB;
    var lo = Math.min(eA, eB), hi = Math.max(eA, eB);
    function g(e) { return f * (eA - e) * (e + L * (eB - e)) + (1 - f) * (eB - e) * (e + L * (eA - e)); }
    var glo = g(lo);
    for (var i = 0; i < 60; i++) { var m = (lo + hi) / 2, gm = g(m); if (gm * glo > 0) { lo = m; glo = gm; } else hi = m; }
    return (lo + hi) / 2;
  }
  /* Maxwell Garnett: inclusions eI (volume fraction p) as spheres in host eH */
  function mgarnett(eH, eI, p) { var b = p * (eI - eH) / (eI + 2 * eH); return eH * (1 + 2 * b) / (1 - b); }
  /* Reflectance of a stack of real-index layers (ns, ds in nm, top first) on a substrate; th0 in degrees; pol 's' or 'p' */
  function tmmR(ns, ds, nsub, lam, th0, pol) {
    var s0 = Math.sin(th0 * Math.PI / 180), A = 1, B = 0, Cc = 0, D = 1;
    function eta(n) { var ct = Math.sqrt(Math.max(0, 1 - s0 * s0 / (n * n))); return pol === 'p' ? n / ct : n * ct; }
    for (var j = 0; j < ns.length; j++) {
      var n = ns[j], ct = Math.sqrt(Math.max(0, 1 - s0 * s0 / (n * n))), d = 2 * Math.PI * n * ds[j] * ct / lam, e = eta(n), cs = Math.cos(d), sn = Math.sin(d);
      /* M = [[A, iB],[iC, D]] times [[cs, i sn/e],[i e sn, cs]] */
      var A2 = A * cs - B * e * sn, B2 = A * sn / e + B * cs, C2 = Cc * cs + D * e * sn, D2 = -Cc * sn / e + D * cs;
      A = A2; B = B2; Cc = C2; D = D2;
    }
    var e0 = eta(1), es = eta(nsub);
    var nr = e0 * A - D * es, ni = e0 * B * es - Cc, dr = e0 * A + D * es, di = e0 * B * es + Cc;
    return (nr * nr + ni * ni) / (dr * dr + di * di);
  }
  function tmmRu(ns, ds, nsub, lam, th0) { return th0 < 0.01 ? tmmR(ns, ds, nsub, lam, 0, 's') : 0.5 * (tmmR(ns, ds, nsub, lam, th0, 's') + tmmR(ns, ds, nsub, lam, th0, 'p')); }

  /* Effective-medium calculator */
  FIG['fig-nano-ema'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var MATS = [['SiO₂', 1.46], ['TiO₂', 2.3], ['Silicon', 3.9]], mi = 0, mode = 0, por = 50;
    var r1 = div('', container); r1.style.cssText = ROW_CSS;
    choices(r1, MATS.map(function (m) { return m[0]; }), mi, function (i) { mi = i; draw(); });
    choices(container, ['Pores as spheres (isotropic)', 'Vertical columns (anisotropic)'], mode, function (i) { mode = i; draw(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nano-ema-p', label: 'Porosity (%)', min: 0, max: 95, step: 1, value: por, onChange: function (x) { por = +x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), n1 = MATS[mi][1], e1 = n1 * n1;
      var A = newSVG(svgWrap, container, 260, 'Effective refractive index of a porous film against porosity for several mixing rules'), svg = A.svg, fs = A.fs, W = A.W;
      var top = Math.ceil(n1 * 2) / 2;
      var yt = []; for (var v = 1; v <= top + 1e-9; v += (top > 2.5 ? 0.5 : 0.25)) yt.push([v, v.toFixed(2)]);
      var F = frame(svg, c, fs, { L: 50, R: W - 16, T: 14, B: 214, x0: 0, x1: 100, y0: 1, y1: top, xt: [[0, '0'], [20, '20'], [40, '40'], [60, '60'], [80, '80'], [100, '100']], yt: yt, xl: 'porosity (% of volume that is air)', yl: 'effective index' });
      var curves = mode === 0 ? [
        ['Wiener upper bound (layers along E)', function (p) { return Math.sqrt((1 - p) * e1 + p); }, c.faint, '4 3'],
        ['Wiener lower bound (layers across E)', function (p) { return Math.sqrt(1 / ((1 - p) / e1 + p)); }, c.faint, '4 3'],
        ['Maxwell Garnett (air spheres in solid)', function (p) { return Math.sqrt(mgarnett(e1, 1, p)); }, AMBER, ''],
        ['Bruggeman (spheres)', function (p) { return Math.sqrt(brug(e1, 1, 1 - p, 1 / 3)); }, BLUE, '']
      ] : [
        ['n∥, field along the columns (L = 0)', function (p) { return Math.sqrt(brug(e1, 1, 1 - p, 0)); }, RED, ''],
        ['n⊥, field across the columns (L = ½)', function (p) { return Math.sqrt(brug(e1, 1, 1 - p, 0.5)); }, TEAL, ''],
        ['Bruggeman spheres, for comparison', function (p) { return Math.sqrt(brug(e1, 1, 1 - p, 1 / 3)); }, c.faint, '4 3']
      ];
      curves.forEach(function (cv, k) {
        var pts = []; for (var q = 0; q <= 100; q += 1) pts.push([F.X(q), F.Y(cv[1](q / 100))]);
        line(svg, pts, cv[2], cv[3] ? 1.6 : 2.4, cv[3] ? { 'stroke-dasharray': cv[3] } : null);
        var lx = W - 22, ly = 26 + k * fs(14);
        el('line', { x1: lx - 200, y1: ly - 4, x2: lx - 184, y2: ly - 4, stroke: cv[2], 'stroke-width': 2.4, 'stroke-dasharray': cv[3] || 'none' }, svg);
        txt(svg, lx - 180, ly, cv[0], { anchor: 'start', size: fs(9.5), fill: c.ink2 });
      });
      el('line', { x1: F.X(por), y1: 14, x2: F.X(por), y2: 214, stroke: c.muted, 'stroke-dasharray': '2 3' }, svg);
      var p = por / 100, s;
      if (mode === 0) {
        var nb = Math.sqrt(brug(e1, 1, 1 - p, 1 / 3)), nm = Math.sqrt(mgarnett(e1, 1, p));
        el('circle', { cx: F.X(por), cy: F.Y(nb), r: 5.5, fill: BLUE, stroke: c.surface, 'stroke-width': 2 }, svg);
        s = MATS[mi][0] + ' that is ' + por + '% air has an effective index of <strong>' + nb.toFixed(3) + '</strong> (Bruggeman) or ' + nm.toFixed(3) + ' (Maxwell Garnett), against ' + n1.toFixed(2) + ' when dense.' +
          (Math.abs(nb - 1.233) < 0.02 ? ' That is close to √1.52 ≈ 1.233, the ideal single-layer anti-reflection index for glass.' : '') +
          NOTE + 'All mixing rules must lie between the two Wiener bounds. Maxwell Garnett suits a few isolated pores; Bruggeman treats air and solid alike and is the usual choice for porous columnar films. Indices ignore dispersion and absorption.</span>';
      } else {
        var np = Math.sqrt(brug(e1, 1, 1 - p, 0)), nq = Math.sqrt(brug(e1, 1, 1 - p, 0.5));
        el('circle', { cx: F.X(por), cy: F.Y(np), r: 5.5, fill: RED, stroke: c.surface, 'stroke-width': 2 }, svg);
        el('circle', { cx: F.X(por), cy: F.Y(nq), r: 5.5, fill: TEAL, stroke: c.surface, 'stroke-width': 2 }, svg);
        s = 'For light polarised along the columns, n∥ = <strong>' + np.toFixed(3) + '</strong>; across them, n⊥ = <strong>' + nq.toFixed(3) + '</strong>. The form birefringence is Δn = <strong>' + (np - nq).toFixed(3) + '</strong>, though the solid itself is isotropic.' +
          NOTE + 'Ideal, parallel, infinitely long cylinders: depolarisation factor 0 along the axis and ½ across it. Real columns are tilted, tapered, touching and fanned out, so measured birefringence is usually several times smaller.</span>';
      }
      out.innerHTML = s;
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* A columnar film as a wave plate */
  FIG['fig-nano-waveplate'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var dn = 0.08, d = 1980, lam = 633;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nano-wp-n', label: 'Birefringence Δn', min: 0.01, max: 0.2, step: 0.005, value: dn, onChange: function (x) { dn = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-wp-d', label: 'Film thickness (nm)', min: 100, max: 6000, step: 20, value: d, onChange: function (x) { d = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-wp-l', label: 'Wavelength (nm)', min: 400, max: 800, step: 5, value: lam, onChange: function (x) { lam = +x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), Wc = Math.max(300, Math.round(svgWrap.clientWidth || container.clientWidth || 700)), narrow = Wc < 600;
      var H = narrow ? 470 : 240;
      var A = newSVG(svgWrap, container, H, 'Polarisation of light leaving a birefringent film, and retardance against wavelength'), svg = A.svg, fs = A.fs, W = A.W;
      var G = 360 * dn * d / lam, Gr = G * Math.PI / 180;
      /* ellipse */
      var R = narrow ? 90 : 90, cx = narrow ? W / 2 : 120, cy = 118;
      el('rect', { x: cx - R - 14, y: cy - R - 14, width: 2 * R + 28, height: 2 * R + 28, rx: 8, fill: c.raised, stroke: c.border }, svg);
      el('line', { x1: cx - R - 6, y1: cy, x2: cx + R + 6, y2: cy, stroke: c.border }, svg);
      el('line', { x1: cx, y1: cy - R - 6, x2: cx, y2: cy + R + 6, stroke: c.border }, svg);
      el('line', { x1: cx - R * 0.707, y1: cy + R * 0.707, x2: cx + R * 0.707, y2: cy - R * 0.707, stroke: c.faint, 'stroke-dasharray': '4 3', 'stroke-width': 1.5 }, svg);
      var pts = []; for (var t = 0; t <= 360; t += 4) { var w = t * Math.PI / 180; pts.push([cx + R * 0.707 * Math.cos(w), cy - R * 0.707 * Math.cos(w - Gr)]); }
      line(svg, pts, PURPLE, 2.6);
      /* arrow showing sense of rotation */
      var w0 = 0.6, w1 = 0.75, ax = cx + R * 0.707 * Math.cos(w1), ay = cy - R * 0.707 * Math.cos(w1 - Gr), bx = cx + R * 0.707 * Math.cos(w0), by = cy - R * 0.707 * Math.cos(w0 - Gr);
      if (Math.abs(Math.sin(Gr)) > 0.05) { var ang = Math.atan2(ay - by, ax - bx); el('path', { d: 'M' + ax + ',' + ay + ' l' + (-9 * Math.cos(ang - 0.4)) + ',' + (-9 * Math.sin(ang - 0.4)) + ' M' + ax + ',' + ay + ' l' + (-9 * Math.cos(ang + 0.4)) + ',' + (-9 * Math.sin(ang + 0.4)), stroke: PURPLE, 'stroke-width': 2.4, fill: 'none' }, svg); }
      txt(svg, cx, cy + R + 30, 'light leaving the film (dashed: entering at 45°)', { size: fs(9.5), fill: c.muted });
      txt(svg, cx + R + 4, cy - 4, 'slow', { anchor: 'start', size: fs(8.5), fill: c.muted });
      /* retardance vs wavelength */
      var L = narrow ? 50 : 290, T = narrow ? 260 : 10, B = narrow ? 430 : 200;
      var F = frame(svg, c, fs, { L: L, R: W - 16, T: T, B: B, x0: 400, x1: 800, y0: 0, y1: 1.5, xt: [[400, '400'], [500, '500'], [600, '600'], [700, '700'], [800, '800']], yt: [[0, '0'], [0.25, '¼'], [0.5, '½'], [0.75, '¾'], [1, '1'], [1.25, '1¼'], [1.5, '1½']], xl: 'wavelength (nm)' });
      txt(svg, L + 6, T + 10, 'retardance (waves)', { anchor: 'start', size: fs(9.5), fill: c.ink2 });
      var cp = []; for (var l = 400; l <= 800; l += 5) { var g = dn * d / l; if (g <= 1.5) cp.push([F.X(l), F.Y(g)]); else { line(svg, cp, BLUE, 2.4); cp = []; } }
      line(svg, cp, BLUE, 2.4);
      var gw = dn * d / lam;
      if (gw <= 1.5) el('circle', { cx: F.X(lam), cy: F.Y(gw), r: 5.5, fill: AMBER, stroke: c.surface, 'stroke-width': 2 }, svg);
      var frac = gw % 1, kind = Math.abs(frac - 0.25) < 0.03 || Math.abs(frac - 0.75) < 0.03 ? 'a <strong>quarter-wave plate</strong>: linear light leaves circularly polarised' : Math.abs(frac - 0.5) < 0.03 ? 'a <strong>half-wave plate</strong>: linear light stays linear but is rotated by 90°' : (frac < 0.03 || frac > 0.97) ? 'a full-wave plate: the light leaves as it came in' : 'neither a quarter- nor a half-wave plate, and the light leaves elliptically polarised';
      out.innerHTML = 'Retardance Γ = 360° × Δn·d/λ = <strong>' + G.toFixed(0) + '°</strong> (' + gw.toFixed(2) + ' waves). At this wavelength the film is ' + kind + '. A quarter-wave plate here needs d = λ/(4Δn) = <strong>' + (lam / (4 * dn)).toFixed(0) + ' nm</strong>.' +
        NOTE + 'Light enters linearly polarised at 45° to the column plane, at normal incidence. Dispersion of Δn is ignored, which is why the curve falls simply as 1/λ.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Transfer-matrix anti-reflection calculator */
  FIG['fig-nano-tmm'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var SUBS = [['Glass', 1.52], ['Sapphire', 1.77], ['GaN', 2.4], ['Silicon', 3.9]], si = 0, des = 3, thick = 400, ang = 0, nmin = 1.05;
    var DES = ['Bare', 'λ/4 MgF₂', 'λ/4 ideal (n = √nₛ)', 'Graded (smooth)', 'Graded (5 steps)'];
    var r1 = div('', container); r1.style.cssText = ROW_CSS;
    choices(r1, SUBS.map(function (m) { return m[0]; }), si, function (i) { si = i; draw(); });
    choices(container, DES, des, function (i) { des = i; draw(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nano-tmm-t', label: 'Graded layer thickness (nm)', min: 50, max: 1500, step: 10, value: thick, onChange: function (x) { thick = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-tmm-n', label: 'Lowest index at the top', min: 1.0, max: 1.4, step: 0.01, value: nmin, onChange: function (x) { nmin = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-tmm-a', label: 'Angle of incidence (°)', min: 0, max: 80, step: 1, value: ang, onChange: function (x) { ang = +x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function stack(d) {
      var nsb = SUBS[si][1], ns = [], ds = [];
      if (d === 1) { ns = [1.38]; ds = [550 / 4 / 1.38]; }
      else if (d === 2) { var ni = Math.max(nmin, Math.sqrt(nsb)); ns = [ni]; ds = [550 / 4 / ni]; }
      else if (d === 3 || d === 4) {
        var N = d === 3 ? 40 : 5;
        for (var k = 0; k < N; k++) {
          var t = (k + 0.5) / N, q = 10 * t * t * t - 15 * t * t * t * t + 6 * t * t * t * t * t;
          ns.push(nmin + (nsb - nmin) * q); ds.push(thick / N);
        }
      }
      return [ns, ds];
    }
    function avgR(d, th) { var st = stack(d), s = 0, n = 0; for (var l = 400; l <= 800; l += 10) { s += tmmRu(st[0], st[1], SUBS[si][1], l, th); n++; } return s / n; }
    function draw() {
      var c = C(), nsb = SUBS[si][1];
      var A = newSVG(svgWrap, container, 270, 'Reflectance against wavelength for a bare substrate and an anti-reflection design'), svg = A.svg, fs = A.fs, W = A.W;
      /* visible band */
      var wide = W > 620, PR = wide ? W - 140 : W - 16;
      var F = frame(svg, c, fs, { L: 54, R: PR, T: 14, B: 222, x0: 350, x1: 1200, y0: 1e-5, y1: 1, logY: true, xt: [[400, '400'], [600, '600'], [800, '800'], [1000, '1000'], [1200, '1200']], yt: [[1e-5, '0.001%'], [1e-4, '0.01%'], [1e-3, '0.1%'], [1e-2, '1%'], [1e-1, '10%'], [1, '100%']], xl: 'wavelength (nm)', yl: 'reflectance' });
      for (var l = 400; l < 750; l += 10) el('rect', { x: F.X(l), y: 222, width: F.X(l + 10) - F.X(l) + 0.5, height: 5, fill: wlRGB(l + 5) }, svg);
      var stB = stack(0), st = stack(des), pb = [], pd = [];
      for (var lm = 350; lm <= 1200; lm += 5) {
        pb.push([F.X(lm), F.Y(Math.max(1e-5, tmmRu(stB[0], stB[1], nsb, lm, ang)))]);
        pd.push([F.X(lm), F.Y(Math.max(1e-5, tmmRu(st[0], st[1], nsb, lm, ang)))]);
      }
      line(svg, pb, c.muted, 2, { 'stroke-dasharray': '6 4' });
      if (des) line(svg, pd, BLUE, 2.6);
      txt(svg, PR - 4, 28, 'dashed: bare ' + SUBS[si][0].toLowerCase() + (des ? '; blue: ' + DES[des] : ''), { anchor: 'end', size: fs(9.5), fill: c.ink2 });
      /* index profile inset */
      var ix = PR + 26, iy = 40, iw = 96, ih = 120;
      if (wide) {
        el('rect', { x: ix - 6, y: iy - 14, width: iw + 12, height: ih + 26, rx: 6, fill: c.surface, stroke: c.border, opacity: 0.95 }, svg);
        txt(svg, ix + iw / 2, iy - 3, 'index profile', { size: fs(8.5), fill: c.muted });
        var tot = st[1].reduce(function (a, b) { return a + b; }, 0) || 1, nx = function (n) { return iy + ih - (n - 1) / (Math.max(nsb, 1.5) - 1) * (ih - 6); }, x = ix, pp = [[ix, nx(1)]];
        var air = des ? iw * 0.15 : iw * 0.4, layer = des ? iw * 0.5 : 0; x = ix + air; pp.push([x, nx(1)]);
        st[0].forEach(function (n, k) { pp.push([x, nx(n)]); x += st[1][k] / tot * layer; pp.push([x, nx(n)]); });
        pp.push([x, nx(nsb)]); pp.push([ix + iw, nx(nsb)]);
        line(svg, pp, AMBER, 1.8);
        txt(svg, ix + 2, iy + ih + 9, 'air', { anchor: 'start', size: fs(8), fill: c.muted });
        txt(svg, ix + iw - 2, iy + ih + 9, 'substrate', { anchor: 'end', size: fs(8), fill: c.muted });
      }
      var rb = avgR(0, ang), rd = avgR(des, ang), r0 = avgR(des, 0);
      out.innerHTML = 'Average reflectance from 400 to 800 nm at ' + ang + '°: bare ' + SUBS[si][0].toLowerCase() + ' <strong>' + (100 * rb).toFixed(2) + '%</strong>' + (des ? ', with ' + DES[des] + ' <strong>' + (100 * rd).toFixed(rd < 0.01 ? 3 : 2) + '%</strong>' + (ang > 0 ? ' (' + (100 * r0).toFixed(r0 < 0.01 ? 3 : 2) + '% at normal incidence)' : '') : '') + '.' +
        (des === 2 && Math.sqrt(nsb) < 1.38 ? ' No dense material has an index as low as ' + Math.sqrt(nsb).toFixed(3) + '; a porous film can.' : '') +
        (des >= 3 && nmin > 1.2 ? ' The jump from air to n = ' + nmin.toFixed(2) + ' at the top still reflects ' + (100 * Math.pow((nmin - 1) / (nmin + 1), 2)).toFixed(2) + '%: a low top index matters.' : '') +
        NOTE + 'Transfer-matrix calculation with real, non-dispersive indices (silicon’s absorption is ignored), unpolarised light, no scattering and no back-surface reflection. Single layers are designed for 550 nm; graded profiles follow Southwell’s quintic between the top index and the substrate.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Porous Bragg and rugate filters, and humidity */
  FIG['fig-nano-bragg'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var kind = 0, N = 8, l0 = 600, hum = 0, pH = 20, pL = 60;
    choices(container, ['Stepped (Bragg stack)', 'Smooth (rugate)'], kind, function (i) { kind = i; draw(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nano-br-n', label: 'Number of periods', min: 2, max: 20, step: 1, value: N, onChange: function (x) { N = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-br-l', label: 'Design wavelength (nm, dry)', min: 450, max: 1050, step: 10, value: l0, onChange: function (x) { l0 = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-br-h', label: 'Porosity of dense layers (%)', min: 0, max: 50, step: 1, value: pH, onChange: function (x) { pH = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-br-p', label: 'Porosity of porous layers (%)', min: 30, max: 85, step: 1, value: pL, onChange: function (x) { pL = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-br-w', label: 'Pore volume filled with water (%)', min: 0, max: 100, step: 5, value: hum, onChange: function (x) { hum = +x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    var eT = 2.3 * 2.3;
    function nOf(p, h) { return Math.sqrt(brug(eT, 1 + h * (1.777 - 1), 1 - p, 1 / 3)); }
    function build(h) {
      var ns = [], ds = [], nH0 = nOf(pH / 100, 0), nL0 = nOf(pL / 100, 0);
      for (var k = 0; k < N; k++) {
        if (kind === 0) { ns.push(nOf(pH / 100, h), nOf(pL / 100, h)); ds.push(l0 / 4 / nH0, l0 / 4 / nL0); }
        else {
          var M = 16, pm = (pH + pL) / 200, pa = (pL - pH) / 200, na = (nH0 + nL0) / 2, per = l0 / 2 / na;
          for (var j = 0; j < M; j++) { var p = pm - pa * Math.cos(2 * Math.PI * (j + 0.5) / M); ns.push(nOf(p, h)); ds.push(per / M); }
        }
      }
      return [ns, ds];
    }
    function draw() {
      var c = C();
      var A = newSVG(svgWrap, container, 260, 'Reflectance of a porous multilayer filter, dry and with water in its pores'), svg = A.svg, fs = A.fs, W = A.W;
      var F = frame(svg, c, fs, { L: 50, R: W - 16, T: 14, B: 212, x0: 300, x1: 1100, y0: 0, y1: 1, xt: [[300, '300'], [400, '400'], [600, '600'], [800, '800'], [1000, '1000']], yt: [[0, '0'], [0.25, '25%'], [0.5, '50%'], [0.75, '75%'], [1, '100%']], xl: 'wavelength (nm)', yl: 'reflectance' });
      for (var l = 400; l < 750; l += 10) el('rect', { x: F.X(l), y: 212, width: F.X(l + 10) - F.X(l) + 0.5, height: 5, fill: wlRGB(l + 5) }, svg);
      var dry = build(0), wet = build(hum / 100), pd = [], pw = [], best = 0, bl = 0, bestD = 0, blD = 0;
      for (var lm = 300; lm <= 1100; lm += 2) {
        var rd = tmmR(dry[0], dry[1], 1.52, lm, 0, 's'), rw = tmmR(wet[0], wet[1], 1.52, lm, 0, 's');
        pd.push([F.X(lm), F.Y(rd)]); pw.push([F.X(lm), F.Y(rw)]);
        if (lm > l0 * 0.75 && lm < l0 * 1.4) { if (rw > best) { best = rw; bl = lm; } if (rd > bestD) { bestD = rd; blD = lm; } }
      }
      if (hum > 0) line(svg, pd, c.muted, 1.8, { 'stroke-dasharray': '6 4' });
      line(svg, pw, BLUE, 2.4);
      if (hum > 0) txt(svg, W - 20, 28, 'dashed: dry; blue: ' + hum + '% of pore volume filled', { anchor: 'end', size: fs(9.5), fill: c.ink2 });
      var nH = nOf(pH / 100, 0), nL = nOf(pL / 100, 0);
      out.innerHTML = 'TiO₂ layers of index ' + nH.toFixed(2) + ' and ' + nL.toFixed(2) + ' (dry). The reflection band peaks at <strong>' + (100 * best).toFixed(0) + '%</strong> near <strong>' + bl + ' nm</strong>' +
        (hum > 0 ? ', shifted by <strong>' + (bl - blD) + ' nm</strong> from the dry film as water replaces air in the pores' : '') + '. Its width is roughly (4/π)·arcsin[(n<sub>H</sub> − n<sub>L</sub>)/(n<sub>H</sub> + n<sub>L</sub>)] ≈ ' + (400 / Math.PI * Math.asin((nH - nL) / (nH + nL))).toFixed(0) + '% of the centre wavelength.' +
        (kind === 0 ? ' A stepped stack also reflects near λ₀/3 = ' + Math.round(l0 / 3) + ' nm' + (l0 / 3 < 300 ? ' (raise the design wavelength above 900 nm to see it)' : '') + '.' : ' The smooth profile has no band near λ₀/3 = ' + Math.round(l0 / 3) + ' nm, where a stepped stack reflects.') +
        NOTE + 'Isotropic Bruggeman indices for TiO₂ (n = 2.3) with spherical pores, glass substrate, normal incidence, no absorption or scattering. Real films are anisotropic and absorb some water at all humidities.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-nano7'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'A film of columns behaves as a uniform “effective medium” when…', options: ['The columns are larger than the wavelength', 'The columns and gaps are much smaller than the wavelength', 'The film is metallic', 'The film is thicker than 1 mm'], answer: 1, explanation: 'Light then averages over the structure instead of scattering from it.' },
      { question: 'The Bruggeman approximation differs from Maxwell Garnett in that it…', options: ['Ignores the solid', 'Treats both components on an equal footing', 'Works only for metals', 'Is exact'], answer: 1, explanation: 'Maxwell Garnett assumes isolated inclusions in a host; Bruggeman is symmetric, which suits high porosities.' },
      { question: 'Form birefringence in a columnar film arises because…', options: ['The material is crystalline', 'The shape of the columns makes the effective index depend on the direction of the field', 'Of stress', 'Of absorption'], answer: 1, explanation: 'Depolarisation factors differ along and across columns.' },
      { question: 'The reflectance of bare glass (n = 1.52) at normal incidence is about…', options: ['0.4%', '4%', '14%', '40%'], answer: 1, explanation: '[(1.52 − 1)/(1.52 + 1)]² ≈ 0.043.' },
      { question: 'An ideal single-layer anti-reflection coating on glass needs an index of about…', options: ['1.00', '1.23', '1.52', '2.31'], answer: 1, explanation: 'n = √(1.52) ≈ 1.23, lower than any dense material; porous films can reach it.' },
      { question: 'A quarter-wave anti-reflection layer works because…', options: ['It absorbs the light', 'Reflections from its two surfaces cancel by interference', 'It scatters light sideways', 'It is metallic'], answer: 1, explanation: 'The round trip adds half a wavelength of path, so the two reflections are out of phase.' },
      { question: 'A graded-index coating is better than a single layer because it…', options: ['Is thinner', 'Suppresses reflection over a wide range of wavelengths and angles', 'Absorbs ultraviolet light', 'Needs no substrate'], answer: 1, explanation: 'With no sharp boundary there is little to reflect, as Rayleigh showed.' },
      { question: 'Xi and colleagues reported SiO₂ nanorod films with a refractive index as low as about…', options: ['1.05', '1.25', '1.38', '1.46'], answer: 0, explanation: 'Very high porosity from oblique-angle deposition.' },
      { question: 'A porous Bragg filter shifts to longer wavelengths in humid air because…', options: ['The film shrinks', 'Water replaces air in the pores, raising the effective index', 'The film absorbs red light', 'The columns tilt'], answer: 1, explanation: 'The optical thickness of each layer grows.' },
      { question: 'Generalised ellipsometry is used to…', options: ['Image columns', 'Measure the anisotropic optical constants and structure of a film', 'Deposit films', 'Count pores'], answer: 1, explanation: 'It measures polarisation changes for many orientations and fits a model.' }
    ]);
  };

})();
