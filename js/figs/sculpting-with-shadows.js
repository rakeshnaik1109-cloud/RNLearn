/* ==========================================================================
   RNLearn — Sculpting with Shadows: Zigzags, Helices, Janus Rods and Seeds
   (Forests of Light, Part 5)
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
  var NANO_PART = 5;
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

  FIG['fig-nano5-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Motion programmes', color: AMBER },
      { name: 'Seeds and arrays', color: BLUE },
      { name: 'Several materials', color: GREEN }
    ], [
      { year: '1959', icon: '🌀', era: 0, sec: 3, title: 'Rotation makes films twist', text: 'N. O. Young and J. Kowal rotate the substrate during oblique deposition and grow optically active fluorite films.' },
      { year: '1995', icon: '🌲', era: 0, sec: 3, title: 'Computer-controlled motion', text: 'Kevin Robbie, Michael Brett and colleagues drive the tilt and rotation of the substrate with stepper motors under computer control.' },
      { year: '1996', icon: '🧬', era: 0, sec: 4, title: 'Helices for light', text: 'Robbie, Brett and Akhlesh Lakhtakia grow films of nanoscale helices with strong optical activity.' },
      { year: '1997', icon: '〰️', era: 0, sec: 4, title: 'Sculptured thin films', text: 'Robbie and Brett show zigzags, helices and posts on demand, and Lakhtakia and Messier name them sculptured thin films.' },
      { year: '1999', icon: '🔳', era: 1, sec: 6, title: 'Pillars on a pattern', text: 'Marek Malac, Ray Egerton, Brett and colleagues grow regular arrays of pillars and helices on lithographic seeds.' },
      { year: '1999', icon: '↔️', era: 0, sec: 5, title: 'Serial bideposition', text: 'Ian Hodgkinson and Qi Hong Wu alternate the deposition direction in thin steps to make films with strong in-plane birefringence.' },
      { year: '2001', icon: '💎', era: 1, sec: 6, title: 'A photonic crystal by GLAD', text: 'Ovidiu Toader and Sajeev John propose square spirals on a seed lattice as a 3-D photonic band gap crystal.' },
      { year: '2002', icon: '🌀', era: 1, sec: 6, title: 'Square spirals grown', text: 'Scott Kennedy, Brett and colleagues grow tetragonal square-spiral crystals of silicon on seeded substrates.' },
      { year: '2000s', icon: '🎚️', era: 0, sec: 5, title: 'PhiSweep', text: 'Brett’s group sweeps the substrate back and forth about the flux direction to make straighter, less broadened slanted columns.' },
      { year: '2011', icon: '🎭', era: 2, sec: 7, title: 'Dynamic shadowing growth', text: 'Yuping He and Yiping Zhao review rods with several materials: Janus rods, core–shell rods and segmented rods.' }
    ]);
  };

  /* A 3-D column sculptor: substrate motion programme -> column shape */
  FIG['fig-nano-sculptor'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var PROGS = ['Slanted', 'Zigzag', 'Square spiral', 'Helix', 'Vertical post', 'PhiSweep'], pi = 3, alpha = 85, seg = 300, view = 30, TH = 1200;
    choices(container, PROGS, pi, function (i) { pi = i; draw(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nano-sc-a', label: 'Deposition angle α (°)', min: 60, max: 89, step: 1, value: alpha, onChange: function (x) { alpha = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-sc-s', label: 'Arm height or helix pitch (nm)', min: 100, max: 600, step: 10, value: seg, onChange: function (x) { seg = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-sc-v', label: 'View from (°)', min: 0, max: 360, step: 5, value: view, onChange: function (x) { view = +x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function beta(aDeg) { var a = aDeg * Math.PI / 180; return a - Math.asin((1 - Math.cos(a)) / 2); }
    function phiAt(z) {
      var k = Math.floor(z / seg);
      switch (pi) {
        case 0: return 0;
        case 1: return k % 2 ? Math.PI : 0;
        case 2: return k * Math.PI / 2;
        case 3: return 2 * Math.PI * z / seg;
        case 4: return 2 * Math.PI * z / 4;
        default: return (Math.floor(z / 8) % 2 ? 1 : -1) * 0.7;
      }
    }
    function path() {
      var b = beta(alpha), tb = Math.tan(b), x = 0, y = 0, pts = [[0, 0, 0]], dz = 1;
      for (var z = 0; z < TH; z += dz) {
        var f = phiAt(z + dz / 2);
        /* columns lean towards the source, which sits at azimuth phi */
        x += tb * Math.cos(f) * dz; y += tb * Math.sin(f) * dz;
        if (Math.round(z) % 4 === 0) pts.push([x, y, z + dz]);
      }
      return pts;
    }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 300, 'A single sculpted column drawn in three dimensions for the chosen substrate motion programme'), svg = A.svg, fs = A.fs, W = A.W;
      var P = path(), v = view * Math.PI / 180, el0 = 0.35, cv = Math.cos(v), sv = Math.sin(v);
      var xs = P.map(function (p) { return p[0]; }), ys = P.map(function (p) { return p[1]; });
      var cx0 = (Math.min.apply(null, xs) + Math.max.apply(null, xs)) / 2, cy0 = (Math.min.apply(null, ys) + Math.max.apply(null, ys)) / 2;
      var span = Math.max(TH * 0.9, Math.max.apply(null, xs) - Math.min.apply(null, xs) + 300, Math.max.apply(null, ys) - Math.min.apply(null, ys) + 300);
      var R = span * 0.5, sc = Math.min(270 / (TH * Math.cos(el0) + 2 * R * Math.SQRT2 * Math.sin(el0)), (W - 40) / (span * 1.3)), baseY = 292 - R * Math.SQRT2 * sc * Math.sin(el0);
      function proj(x, y, z) { var X = (x - cx0) * cv - (y - cy0) * sv, D = (x - cx0) * sv + (y - cy0) * cv; return [W / 2 + X * sc, baseY - z * sc * Math.cos(el0) - D * sc * Math.sin(el0), D]; }
      /* substrate */
      var corners = [[-R, -R], [R, -R], [R, R], [-R, R]].map(function (q) { return proj(q[0] + cx0, q[1] + cy0, 0); });
      el('polygon', { points: corners.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: '#94a3b8', 'fill-opacity': 0.35, stroke: '#64748b' }, svg);
      /* source direction arrow (fixed source at azimuth 0 relative to the substrate frame when phi = 0) */
      var s0 = proj(cx0 + R * 0.9, cy0, 0), s1 = proj(cx0 + R * 0.55, cy0, 0);
      el('line', { x1: s0[0], y1: s0[1], x2: s1[0], y2: s1[1], stroke: AMBER, 'stroke-width': 2 }, svg);
      txt(svg, s0[0], s0[1] + 14, 'φ = 0', { size: fs(9), fill: AMBER });
      /* column: draw back-to-front segments */
      var segs = [];
      for (var i = 1; i < P.length; i++) { var a = proj(P[i - 1][0], P[i - 1][1], P[i - 1][2]), b = proj(P[i][0], P[i][1], P[i][2]); segs.push([a, b, (a[2] + b[2]) / 2, P[i][2]]); }
      var wpx = Math.max(4, 70 * sc);
      el('polyline', { points: segs.map(function (s) { return s[0][0].toFixed(1) + ',' + s[0][1].toFixed(1); }).join(' ') + ' ' + segs[segs.length - 1][1][0].toFixed(1) + ',' + segs[segs.length - 1][1][1].toFixed(1), fill: 'none', stroke: '#334155', 'stroke-width': wpx + 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
      segs.slice().sort(function (p, q) { return q[2] - p[2]; }).forEach(function (s) {
        var shade = 0.55 + 0.45 * (1 - (s[2] / span + 0.5));
        el('line', { x1: s[0][0], y1: s[0][1], x2: s[1][0], y2: s[1][1], stroke: 'rgb(' + Math.round(200 * shade) + ',' + Math.round(170 * shade) + ',' + Math.round(90 * shade) + ')', 'stroke-width': wpx, 'stroke-linecap': 'round' }, svg);
      });
      /* scale bar */
      el('line', { x1: 20, y1: 290, x2: 20 + 200 * sc, y2: 290, stroke: c.ink, 'stroke-width': 2 }, svg);
      txt(svg, 20 + 100 * sc, 284, '200 nm', { size: fs(9), fill: c.muted });
      var b = beta(alpha) * 180 / Math.PI, tb = Math.tan(beta(alpha)), arm = seg / Math.cos(beta(alpha)), r = seg * tb / (2 * Math.PI);
      var desc = [
        'A slanted column tilted β ≈ ' + b.toFixed(0) + '° towards the source: the substrate does not move.',
        'Zigzag: the substrate turns by 180° after every ' + seg + ' nm of growth, so the arms alternate direction. Each arm is ' + Math.round(arm) + ' nm long.',
        'Square spiral: the substrate turns by 90° after every ' + seg + ' nm, giving four arms per turn, ' + Math.round(arm) + ' nm each. On a seed lattice these make a photonic crystal.',
        'Helix: the substrate turns continuously, once per ' + seg + ' nm of growth. In this geometric model the helix radius is about ' + Math.round(r) + ' nm; at a growth rate of 0.5 nm/s the substrate turns once every ' + Math.round(seg / 0.5) + ' s.',
        'Vertical post: the substrate turns once every few nanometres of growth, so the tilt averages out and the column grows straight up.',
        'PhiSweep: the substrate swings back and forth by ±40° about the source direction in thin steps. The column grows slanted, but less tilted and, in real films, less broadened than without sweeping.'
      ];
      out.innerHTML = desc[pi] + ' Film thickness ' + TH + ' nm.' + NOTE + 'Geometric model: the column grows along the cosine-rule tilt for α = ' + alpha + '°, always towards the source azimuth φ. Real columns broaden, and fast rotation also reduces the tilt, so real helices are tighter than this.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Seeded GLAD: shadows cast by a lattice of seeds */
  FIG['fig-nano-seeded'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var rot = 0, alpha = 85, Pd = 500, sh = 40, sw = 150;
    choices(container, ['Fixed substrate', 'Rotating substrate'], rot, function (i) { rot = i; draw(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nano-sd-a', label: 'Deposition angle α (°)', min: 60, max: 88, step: 1, value: alpha, onChange: function (x) { alpha = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-sd-p', label: 'Seed spacing (nm)', min: 200, max: 1200, step: 20, value: Pd, onChange: function (x) { Pd = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-sd-h', label: 'Seed height (nm)', min: 10, max: 150, step: 5, value: sh, onChange: function (x) { sh = +x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function shadowFrac(px, py, Ls) {
      /* fraction of source azimuths for which (px,py) is shadowed by a seed of the lattice */
      var NA = rot ? 36 : 1, hit = 0, r = sw / 2;
      for (var k = 0; k < NA; k++) {
        var f = rot ? 2 * Math.PI * k / NA : 0, ux = -Math.cos(f), uy = -Math.sin(f), sh2 = false;
        for (var i = -2; i <= 2 && !sh2; i++) for (var j = -2; j <= 2 && !sh2; j++) {
          var vx = i * Pd - px, vy = j * Pd - py, t = vx * ux + vy * uy;
          if (t <= 0) continue;
          var perp = Math.abs(vx * uy - vy * ux);
          if (perp < r && t - Math.sqrt(r * r - perp * perp) < Ls) sh2 = true;
        }
        if (sh2) hit++;
      }
      return hit / NA;
    }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 260, 'Top view of a lattice of seeds with the shadows they cast'), svg = A.svg, fs = A.fs, W = A.W;
      var Ls = sh * Math.tan(alpha * Math.PI / 180), N = 46, cell = Pd / N, view = 2 * Pd, sc = Math.min(240 / view, (W - 40) / view), ox = (W - view * sc) / 2, oy = 10;
      var lit = 0, tot = 0;
      for (var i = 0; i < 2 * N; i++) for (var j = 0; j < 2 * N; j++) {
        var px = (i + 0.5) * cell - Pd / 2, py = (j + 0.5) * cell - Pd / 2;
        var dmin = Math.min.apply(null, [[0, 0], [Pd, 0], [0, Pd], [Pd, Pd]].map(function (q) { return Math.hypot(px - q[0], py - q[1]); }));
        if (dmin < sw / 2) { el('rect', { x: ox + i * cell * sc, y: oy + j * cell * sc, width: cell * sc + 0.4, height: cell * sc + 0.4, fill: GOLD }, svg); continue; }
        var f = shadowFrac(px, py, Ls); tot++; if (f < 0.5) lit++;
        el('rect', { x: ox + i * cell * sc, y: oy + j * cell * sc, width: cell * sc + 0.4, height: cell * sc + 0.4, fill: f > 0 ? '#334155' : '#e2e8f0', 'fill-opacity': f > 0 ? 0.15 + 0.75 * f : 1 }, svg);
      }
      el('rect', { x: ox, y: oy, width: view * sc, height: view * sc, fill: 'none', stroke: c.border }, svg);
      if (!rot) { el('line', { x1: ox - 4, y1: oy + view * sc + 14, x2: ox + 50, y2: oy + view * sc + 14, stroke: AMBER, 'stroke-width': 2 }, svg); txt(svg, ox + 56, oy + view * sc + 18, 'flux arrives from the left', { anchor: 'start', size: fs(9), fill: AMBER }); }
      var frac = tot ? lit / tot : 0;
      out.innerHTML = 'Each seed casts a shadow <strong>' + Math.round(Ls) + ' nm</strong> long (h tan α) on seeds ' + Pd + ' nm apart. <strong>' + Math.round(frac * 100) + '%</strong> of the open substrate is lit more than half the time, where unwanted columns can start between the seeds.' +
        (rot ? (frac < 0.1 ? ' With rotation the shadows sweep round and cover the whole gap: growth is confined to the seeds.' : ' Rotation spreads the shadows round each seed, but they are too short to reach the middle of each gap: make the seeds taller, closer or the angle larger.') :
          ' With a fixed substrate, the shadows fall only along the flux, so the lanes between rows of seeds are always lit. That is why seeded GLAD usually rotates the substrate or uses a lattice matched to the flux direction.') +
        NOTE + 'Gold: seeds ' + sw + ' nm wide. Grey: shadowed, darker for a larger fraction of each turn. Geometric shadows only; real growth also depends on diffusion and on the columns that form on the seeds.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Dynamic shadowing: coating the sides of rods with a second material */
  FIG['fig-nano-janus'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var rot = 0, a2 = 60, gap = 80;
    choices(container, ['Fixed: one side', 'Rotating: all sides'], rot, function (i) { rot = i; draw(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nano-jn-a', label: 'Angle of second deposition α₂ (°)', min: 0, max: 88, step: 1, value: a2, onChange: function (x) { a2 = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-jn-g', label: 'Gap between rods (nm)', min: 20, max: 300, step: 5, value: gap, onChange: function (x) { gap = +x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 240, 'Cross-section of a row of rods coated by a second deposition at an angle'), svg = A.svg, fs = A.fs, W = A.W;
      var L = 500, wr = 60, t = Math.tan(a2 * Math.PI / 180), depth = a2 < 0.5 ? 0 : Math.min(L, gap / t), floor = a2 < 0.5 || gap / t > L;
      var pitch = wr + gap, n = Math.max(3, Math.floor(1400 / pitch)), sc = Math.min(180 / L, (W - 40) / (n * pitch + gap)), base = 210, x0 = (W - (n * pitch - gap) * sc) / 2;
      el('rect', { x: 0, y: base, width: W, height: 14, fill: '#64748b' }, svg);
      for (var i = 0; i < n; i++) {
        var x = x0 + i * pitch * sc, wpx = wr * sc, hpx = L * sc, cpx = Math.max(2.5, 10 * sc);
        el('rect', { x: x, y: base - hpx, width: wpx, height: hpx, fill: '#cbd5e1', stroke: '#475569' }, svg);
        el('rect', { x: x - 1, y: base - hpx - cpx, width: wpx + 2, height: cpx, fill: TEAL }, svg);
        if (depth > 0) {
          el('rect', { x: x - cpx, y: base - hpx, width: cpx, height: depth * sc, fill: TEAL }, svg);
          if (rot) el('rect', { x: x + wpx, y: base - hpx, width: cpx, height: depth * sc, fill: TEAL }, svg);
        }
        if (floor && i < n - 1) {
          var fl = a2 < 0.5 ? gap : Math.max(0, gap - L * t);
          if (fl > 0) { if (rot || a2 < 0.5) el('rect', { x: x + wpx + (gap - fl) / 2 * sc, y: base - cpx, width: fl * sc, height: cpx, fill: TEAL, 'fill-opacity': 0.7 }, svg); else el('rect', { x: x + wpx + (gap - fl) * sc, y: base - cpx, width: fl * sc, height: cpx, fill: TEAL, 'fill-opacity': 0.7 }, svg); }
        }
      }
      var ax = 40, ay = 30, al = 36, ar = a2 * Math.PI / 180;
      el('line', { x1: ax - Math.sin(ar) * al, y1: ay - Math.cos(ar) * al + 30, x2: ax, y2: ay + 30, stroke: TEAL, 'stroke-width': 2.5 }, svg);
      el('circle', { cx: ax, cy: ay + 30, r: 3, fill: TEAL }, svg);
      if (rot) txt(svg, ax + 10, ay + 34, '(from all sides in turn)', { anchor: 'start', size: fs(9), fill: TEAL });
      out.innerHTML = 'Rods ' + L + ' nm tall and ' + wr + ' nm wide, ' + gap + ' nm apart, coated with a second material at α₂ = ' + a2 + '°. ' +
        (a2 < 0.5 ? 'At normal incidence only the tops and the floor between the rods are coated.' :
          'Neighbours shadow the sides, so the coating reaches only <strong>' + Math.round(depth) + ' nm</strong> down each lit side (gap / tan α₂)' + (depth >= L ? ', the whole length' : '') + '. ' + (rot ? 'Rotating gives a cap with a skirt on all sides: a partial core–shell rod.' : 'Without rotation one side is coated and the other is bare: a Janus rod.')) +
        (floor && a2 >= 0.5 ? ' Some flux still reaches the floor.' : '') +
        NOTE + 'Geometric shadowing in two dimensions; real coatings thin out gradually towards the shadow edge and also thicken the tops.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-nano5'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Turning the substrate by 180° after every few hundred nanometres of growth gives…', options: ['Helices', 'Zigzags (chevrons)', 'Vertical posts', 'A dense film'], answer: 1, explanation: 'Each arm grows towards the source, which switches sides.' },
      { question: 'A helix needs the substrate to rotate…', options: ['Never', 'Slowly and continuously, once per pitch of growth', 'Very fast', 'Only at the start'], answer: 1, explanation: 'The pitch equals the film growth per turn.' },
      { question: 'If the film grows at 0.5 nm/s and you want a 300 nm pitch, one turn should take…', options: ['60 s', '150 s', '600 s', '0.6 s'], answer: 2, explanation: '300 nm ÷ 0.5 nm/s = 600 s.' },
      { question: 'Why does very fast rotation give upright posts?', options: ['The atoms speed up', 'The column sees the flux from all azimuths in turn, so the tilt averages to zero', 'Centrifugal force', 'The angle becomes 0°'], answer: 1, explanation: 'Each column grows a tiny helix with a radius far below its width.' },
      { question: 'Serial bideposition alternates the flux direction in thin steps to make films that are…', options: ['Opaque', 'Strongly birefringent in the plane', 'Magnetic', 'Dense'], answer: 1, explanation: 'Columns grow upright but elongated across the flux, so the film has different indices along and across.' },
      { question: 'Seeds on a lattice make GLAD columns…', options: ['Random', 'Grow in a regular array, if the seeds’ shadows cover the gaps', 'Disappear', 'Dense'], answer: 1, explanation: 'Unshadowed gaps grow unwanted columns.' },
      { question: 'With a fixed substrate, a square lattice of seeds casts shadows…', options: ['In all directions', 'Only along the flux direction, leaving lanes between rows lit', 'Nowhere', 'Only on the seeds'], answer: 1, explanation: 'Rotation or a lattice matched to the flux fixes this.' },
      { question: 'Coating rods at a glancing angle from one side gives…', options: ['Core–shell rods', 'Janus rods coated on one side', 'Hollow tubes', 'Spheres'], answer: 1, explanation: 'Neighbouring rods shadow the other side.' },
      { question: 'How far down the side of a rod does a second coating reach?', options: ['Always to the bottom', 'About gap / tan α₂', 'About gap × tan α₂', 'Not at all'], answer: 1, explanation: 'Below that, the neighbouring rod casts a shadow.' },
      { question: 'Atomic layer deposition (ALD) on a GLAD film…', options: ['Coats only the tops', 'Coats every internal surface conformally', 'Etches the columns', 'Makes helices'], answer: 1, explanation: 'ALD is self-limiting chemistry from a gas that reaches deep into pores.' }
    ]);
  };

})();
