/* ==========================================================================
   RNLearn — Rods That Emit and Absorb: Nanowire Lasers, Nanocolumn LEDs and Light Trapping
   (Forests of Light, Part 11)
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
  var NANO_PART = 11;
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

  FIG['fig-nano11-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Lasers', color: PURPLE },
      { name: 'LEDs and detectors', color: BLUE },
      { name: 'Solar cells', color: AMBER }
    ], [
      { year: '1982', icon: '🎲', era: 2, sec: 6, title: 'The 4n² limit', text: 'Eli Yablonovitch shows that randomly textured surfaces can trap light, increasing the path length up to 4n² times.' },
      { year: '2001', icon: '🔦', era: 0, sec: 3, title: 'Nanowire lasers', text: 'Michael Huang, Peidong Yang and colleagues see room-temperature ultraviolet lasing from forests of ZnO nanowires.' },
      { year: '2003', icon: '⚡', era: 0, sec: 3, title: 'Electrically driven', text: 'Xiangfeng Duan, Charles Lieber and colleagues make a single CdS nanowire laser pumped by electrical current.' },
      { year: '2004', icon: '💡', era: 1, sec: 4, title: 'Nanocolumn LEDs', text: 'Akihiko Kikuchi, Katsumi Kishino and colleagues make light-emitting diodes from InGaN/GaN nanocolumns on silicon.' },
      { year: '2005', icon: '🎯', era: 2, sec: 7, title: 'Radial junctions', text: 'Brendan Kayes, Harry Atwater and Nathan Lewis show how radial p–n junctions decouple absorption from carrier collection.' },
      { year: '2007', icon: '👁️', era: 1, sec: 5, title: 'Gain in a nanowire detector', text: 'Cesare Soci, Deli Wang and colleagues explain the huge photoconductive gain of ZnO nanowire ultraviolet detectors.' },
      { year: '2007', icon: '🔋', era: 2, sec: 7, title: 'A solar cell in one wire', text: 'Bozhi Tian, Charles Lieber and colleagues make a coaxial silicon nanowire solar cell.' },
      { year: '2009', icon: '🧩', era: 1, sec: 4, title: 'Uniform nanocolumn arrays', text: 'Kishino and colleagues grow highly uniform GaN nanocolumn arrays by selective-area growth through a patterned mask.' },
      { year: '2013', icon: '☀️', era: 2, sec: 7, title: 'Nanowire solar cells', text: 'Jesper Wallentin, Magnus Borgström and colleagues reach 13.8% efficiency with InP nanowires covering only 12% of the surface.' }
    ]);
  };

  /* Nanowire Fabry–Pérot laser */
  FIG['fig-nano-fp'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var L = 10, ng = 3.5, R = 0.2, alpha = 100, pump = 1.2;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nano-fp-l', label: 'Wire length (µm)', min: 2, max: 60, step: 1, value: L, onChange: function (x) { L = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-fp-n', label: 'Group index', min: 2, max: 6, step: 0.1, value: ng, onChange: function (x) { ng = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-fp-r', label: 'End-facet reflectivity', min: 0.02, max: 0.6, step: 0.01, value: R, onChange: function (x) { R = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-fp-p', label: 'Pump (peak gain ÷ threshold of a 10 µm wire)', min: 0.2, max: 3, step: 0.05, value: pump, onChange: function (x) { pump = +x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    var l0 = 387, wg = 6;
    function gth(len) { return alpha + Math.log(1 / (R * R)) / (2 * len * 1e-4); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'Gain spectrum of a ZnO nanowire with its Fabry–Pérot modes and the threshold gain'), svg = A.svg, fs = A.fs, W = A.W;
      var g10 = alpha + Math.log(1 / (0.2 * 0.2)) / (2 * 10e-4), gp = pump * g10, gt = gth(L), top = Math.max(gp, gt) * 1.25;
      var F = frame(svg, c, fs, { L: 56, R: W - 16, T: 14, B: 204, x0: 370, x1: 405, y0: 0, y1: top, xt: [[370, '370'], [380, '380'], [390, '390'], [400, '400']], yt: [[0, '0'], [Math.round(top / 2 / 100) * 100, String(Math.round(top / 2 / 100) * 100)]], xl: 'wavelength (nm)', yl: 'modal gain (cm⁻¹)' });
      var pts = []; for (var l = 370; l <= 405; l += 0.2) pts.push([F.X(l), F.Y(gp * Math.exp(-0.5 * Math.pow((l - l0) / wg, 2)))]);
      line(svg, pts, AMBER, 2.4);
      el('line', { x1: F.X(370), y1: F.Y(gt), x2: F.X(405), y2: F.Y(gt), stroke: RED, 'stroke-width': 1.8, 'stroke-dasharray': '6 4' }, svg);
      txt(svg, F.X(404.5), F.Y(gt) - 5, 'threshold', { anchor: 'end', size: fs(9.5), fill: RED });
      var dl = l0 * l0 / (2 * L * 1e3 * ng), m0 = Math.round((l0 - 370) / dl), lasing = 0, nm = 0;
      for (var k = -m0 - 2; k <= m0 + 40; k++) {
        var lm = l0 + k * dl; if (lm < 370 || lm > 405) continue; nm++;
        var gm = gp * Math.exp(-0.5 * Math.pow((lm - l0) / wg, 2)), on = gm >= gt;
        if (on) lasing++;
        if (dl * (F.X(371) - F.X(370)) > 1.2 || on) el('line', { x1: F.X(lm), y1: F.Y(0), x2: F.X(lm), y2: F.Y(gm), stroke: on ? PURPLE : c.faint, 'stroke-width': on ? 2.4 : 1 }, svg);
      }
      out.innerHTML = 'Mode spacing Δλ = λ²/(2Ln<sub>g</sub>) = <strong>' + dl.toFixed(2) + ' nm</strong>. Threshold modal gain g<sub>th</sub> = α + ln(1/R²)/(2L) = <strong>' + gt.toFixed(0) + ' cm⁻¹</strong>' + (L < 5 ? ', high because light leaks out of the ends of such a short wire on every pass' : '') + '. ' + (lasing ? '<strong>' + lasing + '</strong> mode' + (lasing > 1 ? 's' : '') + ' above threshold: the wire lases' + (lasing === 1 ? ' in a single mode' : '') + '.' : 'No mode reaches threshold: only spontaneous emission.') +
        NOTE + 'ZnO-like gain centred at 387 nm, internal loss α = 100 cm⁻¹, both ends with the same reflectivity. Thin wires reflect more strongly than a plain air–ZnO interface suggests, because their guided modes are strongly confined; real gain spectra shift as the pump rises.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  function e10(x) { var e = Math.floor(Math.log10(x)), m = x / Math.pow(10, e); if (m >= 9.95) { m /= 10; e++; } return m.toFixed(1) + '×10' + sup(e); }
  /* Micro-LED efficiency and sidewall recombination */
  FIG['fig-nano-microled'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var MAT = [{ name: 'Blue InGaN', A: 5e6, B: 2e-11, Cc: 2e-30, d: 15, v: 300 }, { name: 'Red AlGaInP', A: 1e6, B: 1e-10, Cc: 1e-30, d: 50, v: 3e4 }], mi = 0, lJ = 1, lv = 2.5, D = 5;
    var r1 = div('', container); r1.style.cssText = ROW_CSS;
    var vSl = null;
    choices(r1, MAT.map(function (m) { return m.name; }), mi, function (i) { mi = i; lv = Math.round(Math.log10(MAT[i].v) * 10) / 10; if (vSl) vSl.setValue(lv); draw(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nano-ml-j', label: 'Current density (log₁₀ A/cm²)', min: -1, max: 2.5, step: 0.1, value: lJ, onChange: function (x) { lJ = +x; draw(); } });
    vSl = FIG.slider(ctr, { id: 'nano-ml-v', label: 'Sidewall recombination velocity (log₁₀ cm/s)', min: 1, max: 6, step: 0.1, value: lv, onChange: function (x) { lv = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-ml-d', label: 'Device size (µm)', min: 0.2, max: 100, step: 0.1, value: D, onChange: function (x) { D = +x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function iqe(m, J, Dm, v) {
      var Ae = m.A + 4 * v / (Dm * 1e-4), Rr = J / (1.602e-19 * m.d * 1e-7), lo = 1e10, hi = 1e22;
      for (var i = 0; i < 90; i++) { var n = Math.sqrt(lo * hi), r = Ae * n + m.B * n * n + m.Cc * n * n * n; if (r < Rr) lo = n; else hi = n; }
      var nn = lo; return m.B * nn * nn / (Ae * nn + m.B * nn * nn + m.Cc * nn * nn * nn);
    }
    function draw() {
      var c = C(), m = MAT[mi], J = Math.pow(10, lJ), v = Math.pow(10, lv), A = newSVG(svgWrap, container, 250, 'Internal quantum efficiency of an LED against its size for different sidewall recombination velocities'), svg = A.svg, fs = A.fs, W = A.W;
      var F = frame(svg, c, fs, { L: 50, R: W - 16, T: 14, B: 204, x0: 0.1, x1: 100, logX: true, y0: 0, y1: 1, xt: [[0.1, '0.1'], [1, '1'], [10, '10'], [100, '100']], yt: [[0, '0'], [0.25, '25%'], [0.5, '50%'], [0.75, '75%'], [1, '100%']], xl: 'device size (µm)', yl: 'internal quantum efficiency' });
      el('rect', { x: F.X(0.1), y: 14, width: F.X(1) - F.X(0.1), height: 190, fill: TEAL, opacity: 0.07 }, svg);
      txt(svg, F.X(0.3), 26, 'nanocolumns', { size: fs(9), fill: TEAL });
      el('rect', { x: F.X(1), y: 14, width: F.X(20) - F.X(1), height: 190, fill: PURPLE, opacity: 0.05 }, svg);
      txt(svg, F.X(4.5), 26, 'micro-LEDs for displays', { size: fs(9), fill: PURPLE });
      [[v, BLUE, 2.6], [v / 10, c.muted, 1.6], [v * 10, c.muted, 1.6]].forEach(function (cv, k) {
        var pts = []; for (var q = -1; q <= 2.0001; q += 0.03) { var d = Math.pow(10, q); pts.push([F.X(d), F.Y(iqe(m, J, d, cv[0]))]); }
        line(svg, pts, cv[1], cv[2], k ? { 'stroke-dasharray': '5 4' } : null);
      });
      var e = iqe(m, J, D, v), eb = iqe(m, J, 1e5, v);
      el('circle', { cx: F.X(D), cy: F.Y(e), r: 5.5, fill: AMBER, stroke: c.surface, 'stroke-width': 2 }, svg);
      txt(svg, W - 20, F.Y(0.08), 'dashed: ten times lower and higher sidewall velocity', { anchor: 'end', size: fs(9), fill: c.ink2 });
      out.innerHTML = 'A ' + m.name.replace('Blue', 'blue').replace('Red', 'red') + ' device ' + D + ' µm across at ' + J.toPrecision(2) + ' A/cm² has an internal quantum efficiency of <strong>' + (100 * e).toFixed(0) + '%</strong>, against ' + (100 * eb).toFixed(0) + '% for a large device. Sidewalls add a recombination rate 4v<sub>s</sub>/D = <strong>' + e10(4 * v / (D * 1e-4)) + ' s⁻¹</strong>, against ' + e10(m.A) + ' s⁻¹ inside.' + (e < 0.5 * eb ? ' Etch damage at the sidewalls dominates: this is the micro-LED problem.' : '') +
        NOTE + 'ABC recombination model (Shockley–Read–Hall A, radiative B, Auger C) with a sidewall term for a square mesa; illustrative parameters. Carriers in real devices diffuse only a limited distance, so this simple model exaggerates the effect for large devices.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Absorption of silicon: single pass, double pass and the 4n² limit */
  var SI_A = [[400, 9.52e4], [450, 2.55e4], [500, 1.11e4], [550, 6.4e3], [600, 4.14e3], [650, 2.81e3], [700, 1.9e3], [750, 1.3e3], [800, 8.5e2], [850, 5.35e2], [900, 3.06e2], [950, 1.57e2], [1000, 64], [1050, 16.3], [1100, 3.5], [1150, 0.32], [1200, 0.022]];
  function alphaSi(l) {
    if (l <= 400) return SI_A[0][1]; if (l >= 1200) return SI_A[SI_A.length - 1][1];
    for (var i = 1; i < SI_A.length; i++) if (l <= SI_A[i][0]) { var t = (l - SI_A[i - 1][0]) / (SI_A[i][0] - SI_A[i - 1][0]); return Math.exp(Math.log(SI_A[i - 1][1]) * (1 - t) + Math.log(SI_A[i][1]) * t); }
    return 0;
  }
  /* photon flux of a 5800 K blackbody scaled to 100 mW/cm², per nm */
  function sunFlux(l) { var h = 6.626e-34, cc = 2.998e8, k = 1.381e-23, T = 5800, lm = l * 1e-9; return 2 * cc / Math.pow(lm, 4) / (Math.exp(h * cc / (lm * k * T)) - 1); }
  var SUN_K = (function () { var p = 0; for (var l = 280; l <= 4000; l += 2) p += sunFlux(l) * 6.626e-34 * 2.998e8 / (l * 1e-9) * 2; return 1000 / p; })();
  FIG['fig-nano-trap'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lt = 1;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nano-tr-t', label: 'Silicon thickness (log₁₀ µm)', min: -0.5, max: 2.5, step: 0.05, value: lt, onChange: function (x) { lt = +x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    var n = 3.6;
    function draw() {
      var c = C(), d = Math.pow(10, lt) * 1e-4, A = newSVG(svgWrap, container, 250, 'Fraction of light absorbed by a silicon layer against wavelength for one pass, two passes and ideal light trapping'), svg = A.svg, fs = A.fs, W = A.W;
      var F = frame(svg, c, fs, { L: 50, R: W - 16, T: 14, B: 204, x0: 400, x1: 1200, y0: 0, y1: 1, xt: [[400, '400'], [600, '600'], [800, '800'], [1000, '1000'], [1200, '1200']], yt: [[0, '0'], [0.25, '25%'], [0.5, '50%'], [0.75, '75%'], [1, '100%']], xl: 'wavelength (nm)', yl: 'fraction absorbed' });
      for (var l = 400; l < 750; l += 10) el('rect', { x: F.X(l), y: 204, width: F.X(l + 10) - F.X(l) + 0.5, height: 5, fill: wlRGB(l + 5) }, svg);
      var curves = [
        ['one pass', function (a) { return 1 - Math.exp(-a * d); }, c.muted, '6 4'],
        ['mirror behind: two passes', function (a) { return 1 - Math.exp(-2 * a * d); }, BLUE, ''],
        ['ideal light trapping (4n²)', function (a) { return a / (a + 1 / (4 * n * n * d)); }, AMBER, '']
      ], J = [0, 0, 0];
      curves.forEach(function (cv, k) {
        var pts = [];
        for (var l2 = 400; l2 <= 1200; l2 += 4) { var ab = cv[1](alphaSi(l2)); pts.push([F.X(l2), F.Y(ab)]); }
        line(svg, pts, cv[2], cv[3] ? 1.8 : 2.4, cv[3] ? { 'stroke-dasharray': cv[3] } : null);
        txt(svg, F.X(410), F.Y(0.22) + k * fs(13), cv[0], { anchor: 'start', size: fs(9.5), fill: cv[2], weight: 600 });
        for (var l3 = 300; l3 <= 1200; l3 += 2) J[k] += cv[1](alphaSi(l3)) * sunFlux(l3) * SUN_K * 2 * 1.602e-19 / 10;
      });
      var um = Math.pow(10, lt);
      out.innerHTML = 'A silicon layer <strong>' + (um < 10 ? um.toFixed(1) : um.toFixed(0)) + ' µm</strong> thick, with no reflection at the front, would collect about <strong>' + J[0].toFixed(1) + '</strong> mA/cm² in one pass, ' + J[1].toFixed(1) + ' with a mirror behind it, and up to <strong>' + J[2].toFixed(1) + '</strong> with ideal light trapping. Ideal trapping lets a layer about ' + Math.max(1, Math.round(4 * n * n)) + ' times thinner absorb the weakly absorbed red and infrared light as well as a thick one.' +
        NOTE + 'Absorption coefficients of crystalline silicon after M. A. Green (2008); ideal trapping uses the Yablonovitch path enhancement of 4n² (n = 3.6) in the weak-absorption form α/(α + 1/(4n²d)). Sunlight approximated by a 5800 K blackbody scaled to 100 mW/cm², so currents are approximate; every absorbed photon is counted as collected.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Planar versus radial junctions */
  FIG['fig-nano-radial'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lL = 0, lt = 1.5, r = 0.4;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nano-rd-l', label: 'Minority-carrier diffusion length (log₁₀ µm)', min: -1, max: 2.5, step: 0.05, value: lL, onChange: function (x) { lL = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-rd-t', label: 'Thickness or rod length (log₁₀ µm)', min: 0, max: 2.5, step: 0.05, value: lt, onChange: function (x) { lt = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-rd-r', label: 'Rod radius (µm)', min: 0.05, max: 2, step: 0.05, value: r, onChange: function (x) { r = +x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), Ld = Math.pow(10, lL) * 1e-4, d = Math.pow(10, lt) * 1e-4, rr = r * 1e-4;
      var A = newSVG(svgWrap, container, 250, 'Collected fraction of incident light against wavelength for planar and radial junction silicon cells'), svg = A.svg, fs = A.fs, W = A.W;
      var F = frame(svg, c, fs, { L: 50, R: W - 16, T: 14, B: 204, x0: 400, x1: 1150, y0: 0, y1: 1, xt: [[400, '400'], [600, '600'], [800, '800'], [1000, '1000']], yt: [[0, '0'], [0.5, '50%'], [1, '100%']], xl: 'wavelength (nm)', yl: 'collected fraction' });
      function planar(a) { var k = a + 1 / Ld; return a / k * (1 - Math.exp(-k * d)); }
      function radial(a) { var abs = 1 - Math.exp(-a * d), x = rr / Ld; var coll = x < 1e-6 ? 1 : (1 - Math.exp(-2 * x)) / (2 * x); return abs * coll; }
      var pp = [], pr = [], Jp = 0, Jr = 0;
      for (var l = 400; l <= 1150; l += 4) { var a = alphaSi(l); pp.push([F.X(l), F.Y(planar(a))]); pr.push([F.X(l), F.Y(radial(a))]); }
      for (var l2 = 300; l2 <= 1200; l2 += 2) { var a2 = alphaSi(l2), w = sunFlux(l2) * SUN_K * 2 * 1.602e-19 / 10; Jp += planar(a2) * w; Jr += radial(a2) * w; }
      line(svg, pp, c.muted, 2, { 'stroke-dasharray': '6 4' });
      line(svg, pr, AMBER, 2.6);
      txt(svg, W - 20, 28, 'dashed: planar junction at the top', { anchor: 'end', size: fs(9), fill: c.ink2 });
      txt(svg, W - 20, 28 + fs(12), 'amber: radial junction in rods', { anchor: 'end', size: fs(9), fill: c.ink2 });
      var um = Math.pow(10, lL), tu = Math.pow(10, lt);
      out.innerHTML = 'With a diffusion length of ' + (um < 10 ? um.toFixed(1) : um.toFixed(0)) + ' µm and ' + (tu < 10 ? tu.toFixed(1) : tu.toFixed(0)) + ' µm of silicon, a planar cell collects about <strong>' + Jp.toFixed(1) + ' mA/cm²</strong>; rods of radius ' + r.toFixed(2) + ' µm with a junction around their surface collect about <strong>' + Jr.toFixed(1) + ' mA/cm²</strong>.' + (Jr > Jp * 1.2 ? ' Light is absorbed along the length of the rod, but carriers only travel across its radius: absorption and collection are decoupled.' : um > tu ? ' With carriers this long-lived, the planar cell already collects nearly everything it absorbs.' : '') +
        NOTE + 'Simple model after the reasoning of Kayes, Atwater and Lewis (2005): carriers generated at depth z in the planar cell survive with probability exp(−z/L); in a rod they travel on average half the radius. No reflection, surface or junction losses, and rods are counted as filling the whole area.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-nano11'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'In a nanowire laser, optical feedback comes mainly from…', options: ['External mirrors', 'Reflection at the two end facets of the wire', 'A grating', 'The substrate'], answer: 1, explanation: 'The wire is both gain medium and Fabry–Pérot cavity.' },
      { question: 'Making a nanowire laser shorter…', options: ['Lowers the threshold', 'Raises the threshold gain and spreads the modes further apart', 'Changes nothing', 'Removes the facets'], answer: 1, explanation: 'g_th = α + ln(1/R²)/(2L) and Δλ = λ²/(2Ln_g).' },
      { question: 'A long-standing obstacle to ZnO light-emitting devices is…', options: ['Its band gap is too small', 'Reliable p-type doping', 'It is not transparent', 'It cannot form nanowires'], answer: 1, explanation: 'Stable, reproducible p-type ZnO remains difficult.' },
      { question: 'Micro-LEDs lose efficiency as they shrink because…', options: ['They get hotter', 'Non-radiative recombination at etched sidewalls becomes a larger share', 'The colour changes', 'They use less current'], answer: 1, explanation: 'Perimeter over area grows as 4/D.' },
      { question: 'Nanocolumn LEDs grown bottom-up can help because…', options: ['They need no current', 'Their sidewalls are natural facets without etch damage', 'They are larger', 'They emit only infrared'], answer: 1, explanation: 'Selective-area growth defines each column without etching.' },
      { question: 'Strain relaxes easily in nanowires, which allows…', options: ['Higher conductivity', 'Growth of mismatched materials (for example, on silicon) with fewer defects', 'Larger diameters', 'Lower band gaps only'], answer: 1, explanation: 'The free sidewalls let the lattice relax.' },
      { question: 'The large photoconductive gain of ZnO nanowire detectors comes from…', options: ['Avalanche multiplication', 'Surface states that trap holes, so electrons circulate many times', 'Plasmons', 'Thermal emission'], answer: 1, explanation: 'Oxygen adsorption and desorption at the surface give long lifetimes, but slow response.' },
      { question: 'The Yablonovitch limit says random texturing can increase the optical path by up to…', options: ['2 times', 'n times', '4n² times', '100 times always'], answer: 2, explanation: 'About 50 for silicon (n ≈ 3.6).' },
      { question: 'A radial junction in a nanowire solar cell is useful when…', options: ['The diffusion length is much longer than the thickness', 'The diffusion length is shorter than the thickness needed to absorb light', 'There is no light', 'The wires are metallic'], answer: 1, explanation: 'Carriers only need to travel across the wire’s radius.' },
      { question: 'Black silicon and nanowire forests reduce reflection by…', options: ['Absorbing in the surface oxide', 'Grading the effective refractive index from air to silicon', 'Adding a metal mirror', 'Making silicon thinner'], answer: 1, explanation: 'See Part 7: a graded-index layer has no sharp boundary to reflect from.' }
    ]);
  };

})();
