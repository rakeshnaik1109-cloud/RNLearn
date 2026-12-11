/* ==========================================================================
   RNLearn — Carving Rods from the Top Down: Lithography and Etching
   (Forests of Light, Part 6)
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
  var NANO_PART = 6;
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

  FIG['fig-nano6-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Patterning', color: AMBER },
      { name: 'Etching', color: BLUE },
      { name: 'Colloidal masks', color: GREEN }
    ], [
      { year: '1960s', icon: '🔦', era: 0, sec: 3, title: 'Electron beams write patterns', text: 'Scanning electron microscopes are adapted to expose resists, starting electron-beam lithography.' },
      { year: '1981', icon: '⚪', era: 2, sec: 5, title: 'Spheres as masks', text: 'U. Ch. Fischer and H. P. Zingsheim deposit metal through a layer of latex spheres to copy submicroscopic patterns.' },
      { year: '1982', icon: '🫧', era: 2, sec: 5, title: 'Natural lithography', text: 'H. W. Deckman and J. H. Dunsmuir use self-assembled spheres as etch masks and call it natural lithography.' },
      { year: '1995', icon: '🔺', era: 2, sec: 5, title: 'Nanosphere lithography', text: 'John Hulteen and Richard Van Duyne make ordered arrays of metal triangles through sphere masks.' },
      { year: '1995', icon: '🖨️', era: 0, sec: 4, title: 'Nanoimprint', text: 'Stephen Chou and colleagues press a mould into a heated polymer and copy features below 25 nm.' },
      { year: '1995', icon: '⬛', era: 1, sec: 6, title: 'Black silicon', text: 'Henri Jansen and colleagues describe the “black silicon method”: plasma etching that grows forests of spikes.' },
      { year: '1996', icon: '🧱', era: 1, sec: 6, title: 'The Bosch process', text: 'Franz Laermer and Andrea Schilp patent alternating etch and passivation steps for deep, vertical silicon etching.' },
      { year: '2000', icon: '🧪', era: 1, sec: 7, title: 'Metal-assisted etching', text: 'Xiuling Li and Paul Bohn show that thin noble-metal films catalyse the etching of silicon in HF and hydrogen peroxide.' },
      { year: '2002', icon: '🌾', era: 1, sec: 7, title: 'Wafers of silicon wires', text: 'Kuiqing Peng and colleagues etch large-area arrays of silicon nanowires using silver catalysts.' },
      { year: '2013', icon: '🎯', era: 0, sec: 3, title: 'Near the atomic limit', text: 'Vitor Manfrinato and colleagues write features about 2 nm wide with electron-beam lithography in an aberration-corrected microscope.' }
    ]);
  };

  /* Electron-beam lithography write time */
  FIG['fig-nano-ebl'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lA = 0, dose = 300, lI = 0, fill = 30;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nano-ebl-a', label: 'Patterned area (log₁₀ mm²)', min: -3, max: 4, step: 0.1, value: lA, onChange: function (x) { lA = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-ebl-d', label: 'Resist dose (µC/cm²)', min: 50, max: 2000, step: 10, value: dose, onChange: function (x) { dose = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-ebl-i', label: 'Beam current (log₁₀ nA)', min: -2, max: 2, step: 0.1, value: lI, onChange: function (x) { lI = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-ebl-f', label: 'Fraction of area exposed (%)', min: 5, max: 100, step: 5, value: fill, onChange: function (x) { fill = +x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function tsec(areaMm2) { return dose * 1e-6 * areaMm2 * 1e-2 * fill / 100 / (Math.pow(10, lI) * 1e-9); }
    function fmt(t) { return t < 60 ? t.toFixed(t < 10 ? 1 : 0) + ' s' : t < 3600 ? (t / 60).toFixed(0) + ' min' : t < 86400 * 2 ? (t / 3600).toFixed(1) + ' h' : t < 86400 * 365 ? (t / 86400).toFixed(0) + ' days' : (t / 86400 / 365).toFixed(1) + ' years'; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'Exposure time against patterned area for electron-beam lithography, compared with nanoimprint'), svg = A.svg, fs = A.fs, W = A.W;
      var F = frame(svg, c, fs, { L: 56, R: W - 16, T: 14, B: 206, x0: 1e-3, x1: 1e4, logX: true, y0: 1, y1: 1e9, logY: true,
        xt: [[1e-3, '10⁻³'], [1e-1, '0.1'], [10, '10'], [1e3, '10³'], [1e4, '10⁴']], yt: [[1, '1 s'], [60, '1 min'], [3600, '1 h'], [86400, '1 day'], [3.15e7, '1 year']], xl: 'patterned area (mm²); a 100 mm wafer is about 8000 mm²', yl: 'exposure time' });
      var pts = []; for (var q = -3; q <= 4.001; q += 0.05) { var t = tsec(Math.pow(10, q)); pts.push([F.X(Math.pow(10, q)), F.Y(Math.max(1, Math.min(1e9, t)))]); }
      line(svg, pts, BLUE, 2.5);
      el('line', { x1: F.X(1e-3), y1: F.Y(300), x2: F.X(1e4), y2: F.Y(300), stroke: GREEN, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, svg);
      txt(svg, F.X(2e-3), F.Y(300) - 6, 'nanoimprint: minutes per wafer, once the stamp exists', { anchor: 'start', size: fs(9), fill: GREEN });
      var a = Math.pow(10, lA), t0 = tsec(a);
      el('circle', { cx: F.X(a), cy: F.Y(Math.max(1, Math.min(1e9, t0))), r: 6, fill: AMBER, stroke: c.surface, 'stroke-width': 2 }, svg);
      var I = Math.pow(10, lI);
      out.innerHTML = 'Writing <strong>' + (a < 1 ? (a * 1e6).toPrecision(2) + ' µm²' : a.toPrecision(2) + ' mm²') + '</strong> (' + fill + '% exposed) at ' + dose + ' µC/cm² with ' + (I < 1 ? (I * 1000).toPrecision(2) + ' pA' : I.toPrecision(2) + ' nA') + ' takes about <strong>' + fmt(t0) + '</strong> of pure exposure.' +
        (I > 10 ? ' A current this high needs a large spot, so the finest features are lost.' : I < 0.1 ? ' Low currents give the smallest spots, a few nanometres, but slowly.' : '') +
        NOTE + 'Exposure time = dose × exposed area / current, ignoring stage movement and settling, which add more. Typical resist doses: tens to a few hundred µC/cm² for sensitive resists, around a thousand or more for high-resolution ones such as HSQ.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Nanosphere (colloidal) lithography */
  FIG['fig-nano-nsl'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mode = 0, D = 400, shrink = 60;
    choices(container, ['Deposit through the gaps', 'Shrink the spheres and etch'], mode, function (i) { mode = i; draw(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nano-nsl-d', label: 'Sphere diameter D (nm)', min: 100, max: 1000, step: 10, value: D, onChange: function (x) { D = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-nsl-s', label: 'Sphere size after shrinking (% of D)', min: 30, max: 100, step: 2, value: shrink, onChange: function (x) { shrink = +x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), Wc = Math.max(300, Math.round(svgWrap.clientWidth || container.clientWidth || 700)), narrow = Wc < 600, H = narrow ? 470 : 230;
      var A = newSVG(svgWrap, container, H, 'Top view of a close-packed layer of spheres and the pattern it leaves on the substrate'), svg = A.svg, fs = A.fs, W = A.W;
      var pw = narrow ? W - 20 : (W - 30) / 2, ph = 210, view = 3.2 * D, sc = Math.min(pw, ph) / view;
      function panel(gx, before) {
        var g = el('g', { transform: 'translate(' + gx + ',' + (before || !narrow ? 10 : 240) + ')' }, svg);
        var clipId = 'nano-nsl-c' + (before ? 'a' : 'b');
        var cp = el('clipPath', { id: clipId }, el('defs', {}, svg));
        el('rect', { x: 0, y: 0, width: pw, height: ph, rx: 6 }, cp);
        var gc = el('g', { 'clip-path': 'url(#' + clipId + ')' }, g);
        el('rect', { x: 0, y: 0, width: pw, height: ph, fill: mode === 1 && !before ? '#475569' : '#e2e8f0' }, gc);
        var rows = Math.ceil(ph / (D * sc * 0.866)) + 2, cols = Math.ceil(pw / (D * sc)) + 2;
        for (var i = -1; i < rows; i++) for (var j = -1; j < cols; j++) {
          var cx = j * D * sc + (i % 2 ? D * sc / 2 : 0), cy = i * D * sc * 0.866;
          if (before) {
            var rr = (mode === 1 ? shrink / 100 : 1) * D * sc / 2;
            el('circle', { cx: cx, cy: cy, r: rr, fill: '#f8fafc', stroke: '#94a3b8' }, gc);
          } else if (mode === 0) {
            /* triangles in the interstices: centred at the centroid of each three-sphere hollow */
            [[D * sc / 2, D * sc * 0.2887, 1], [D * sc / 2, -D * sc * 0.2887, -1]].forEach(function (o) {
              var tx = cx + o[0], ty = cy + o[1] * 1, s = 0.38 * D * sc * 0.75;
              var pts = [0, 1, 2].map(function (k) { var ang = (o[2] > 0 ? -90 : 90) + 120 * k; return (tx + s * 0.55 * Math.cos(ang * Math.PI / 180)).toFixed(1) + ',' + (ty + s * 0.55 * Math.sin(ang * Math.PI / 180)).toFixed(1); });
              el('polygon', { points: pts.join(' '), fill: GOLD, stroke: '#8a6d12', 'stroke-width': 0.8 }, gc);
            });
          } else {
            el('circle', { cx: cx, cy: cy, r: shrink / 100 * D * sc / 2, fill: '#cbd5e1', stroke: '#1e293b' }, gc);
          }
        }
        txt(g, pw / 2, ph + 16, before ? (mode === 1 ? 'spheres after shrinking in an oxygen plasma' : 'a close-packed layer of spheres') : (mode === 1 ? 'pillars left after etching and removing the spheres' : 'metal triangles left after lifting off the spheres'), { size: fs(9), fill: c.muted });
      }
      panel(10, true); panel(narrow ? 10 : 20 + pw, false);
      var a = 0.233 * D, dip = D / Math.sqrt(3), dens = 2 / (Math.sqrt(3) * D * D) * 1e14;
      out.innerHTML = (mode === 0 ? 'Spheres ' + D + ' nm across leave triangles about <strong>' + Math.round(a) + ' nm</strong> across (perpendicular bisector ≈ 0.233 D), their centres ' + Math.round(dip) + ' nm apart (D/√3), two per sphere.' :
          'Shrinking the spheres to ' + shrink + '% leaves etch masks ' + Math.round(shrink / 100 * D) + ' nm wide on a ' + D + ' nm hexagonal lattice; etching then gives pillars of that width, about <strong>' + (dens / 1e8).toFixed(dens < 1e8 ? 2 : 1) + ' × 10⁸</strong> per cm².') +
        ' One layer of spheres patterns square centimetres in minutes, but it is only as perfect as the self-assembled layer: expect grain boundaries, missing spheres and cracks.' +
        NOTE + 'Geometry after Hulteen and Van Duyne (1995) for a single close-packed layer; drawn to scale, triangles schematic.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Bosch deep reactive-ion etching: scallops and mask erosion */
  FIG['fig-nano-bosch'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var cyc = 20, step = 200, wid = 600, sel = 75;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nano-bo-n', label: 'Number of cycles', min: 1, max: 60, step: 1, value: cyc, onChange: function (x) { cyc = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-bo-s', label: 'Etch depth per cycle (nm)', min: 50, max: 800, step: 10, value: step, onChange: function (x) { step = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-bo-w', label: 'Opening width (nm)', min: 100, max: 2000, step: 50, value: wid, onChange: function (x) { wid = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-bo-sel', label: 'Selectivity (silicon : mask)', min: 10, max: 200, step: 5, value: sel, onChange: function (x) { sel = +x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 260, 'Cross-section of a trench etched into silicon by alternating etch and passivation steps'), svg = A.svg, fs = A.fs, W = A.W;
      var depth = cyc * step, scal = step * 0.25, sc = Math.min(220 / Math.max(depth, 2000), (W - 60) / (wid * 3)), top = 24, cx = W / 2, hw = wid / 2 * sc;
      el('rect', { x: 10, y: top, width: W - 20, height: 230, fill: '#94a3b8' }, svg);
      var mask = Math.max(depth / sel, 0) * sc;
      /* trench with scallops */
      var dl = 'M' + (cx - hw) + ',' + top, dr = [];
      for (var k = 0; k < cyc; k++) {
        var y0 = top + k * step * sc, y1 = top + (k + 1) * step * sc;
        dl += ' Q' + (cx - hw - scal * sc * 2) + ',' + ((y0 + y1) / 2) + ' ' + (cx - hw) + ',' + y1;
      }
      var bottom = top + depth * sc;
      dl += ' L' + (cx + hw) + ',' + bottom;
      for (var k2 = cyc - 1; k2 >= 0; k2--) {
        var ya = top + (k2 + 1) * step * sc, yb = top + k2 * step * sc;
        dl += ' Q' + (cx + hw + scal * sc * 2) + ',' + ((ya + yb) / 2) + ' ' + (cx + hw) + ',' + yb;
      }
      dl += ' Z';
      el('path', { d: dl, fill: c.surface, stroke: '#334155', 'stroke-width': 1 }, svg);
      var m0 = Math.max(2, 14 - mask);
      el('rect', { x: 10, y: top - m0, width: cx - hw - 10, height: m0, fill: RED, 'fill-opacity': 0.75 }, svg);
      el('rect', { x: cx + hw, y: top - m0, width: W - 10 - cx - hw, height: m0, fill: RED, 'fill-opacity': 0.75 }, svg);
      txt(svg, 16, top - m0 - 4, 'mask', { anchor: 'start', size: fs(9), fill: RED });
      txt(svg, 16, top + 16, 'silicon', { anchor: 'start', size: fs(9), fill: '#fff' });
      var sb = 1000 * sc; el('line', { x1: W - 20 - sb, y1: 250, x2: W - 20, y2: 250, stroke: '#fff', 'stroke-width': 2 }, svg); txt(svg, W - 20 - sb / 2, 245, '1 µm', { size: fs(9), fill: '#fff' });
      var ar = depth / wid, mt = depth / sel;
      out.innerHTML = cyc + ' cycles of ' + step + ' nm etch a trench <strong>' + (depth >= 1000 ? (depth / 1000).toFixed(1) + ' µm' : depth + ' nm') + '</strong> deep and ' + wid + ' nm wide: aspect ratio <strong>' + ar.toFixed(1) + '</strong>. The sidewalls carry scallops roughly ' + Math.round(scal) + ' nm deep, one per cycle; shorter cycles make smoother walls but etch more slowly. The etch also consumes about <strong>' + Math.round(mt) + ' nm</strong> of mask.' +
        (ar > 20 ? ' At aspect ratios this high, ions and gases struggle to reach the bottom and the etch slows down (aspect-ratio-dependent etching).' : '') +
        NOTE + 'Schematic: each cycle etches isotropically for a short time, then coats all surfaces with a fluorocarbon polymer that ions remove only from the bottom. Scallop depth taken as a quarter of the step; real values depend on the recipe.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Choosing a method */
  FIG['fig-nano-choose'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Q = [
      ['Arrangement', ['Random is fine', 'Regular array', 'Any designed pattern']],
      ['Area', ['Under 1 mm²', 'About 1 cm²', 'Whole wafers']],
      ['Smallest feature', ['Below 20 nm', '20–100 nm', 'Above 100 nm']],
      ['Material', ['Silicon', 'Noble metal', 'Oxide or other']],
      ['Budget for tools', ['Small', 'Large']]
    ], ans = [1, 1, 1, 0, 0];
    Q.forEach(function (q, qi) { var lab = div('', container); lab.style.cssText = 'font-size:0.85rem;color:var(--ink-muted);margin-top:0.2rem;'; lab.textContent = q[0]; choices(container, q[1], ans[qi], function (i) { ans[qi] = i; write(); }); });
    var out = div('', container); out.style.cssText = READ_CSS;
    var M = [
      { n: 'Electron-beam lithography + etch or lift-off', ord: [0, 1, 1], area: [1, 0.3, 0], feat: [1, 1, 1], mat: [1, 1, 1], cost: [0.3, 1], why: 'any pattern, finest features, but slow and serial' },
      { n: 'Nanoimprint lithography', ord: [0.2, 1, 0.9], area: [0.6, 1, 1], feat: [0.8, 1, 1], mat: [1, 1, 1], cost: [0.4, 1], why: 'fast copies of a master stamp over wafers' },
      { n: 'Nanosphere (colloidal) lithography', ord: [0.6, 0.8, 0], area: [0.8, 1, 0.6], feat: [0.3, 0.9, 1], mat: [1, 1, 1], cost: [1, 1], why: 'cheap hexagonal arrays over cm², with defects' },
      { n: 'Interference lithography', ord: [0.2, 1, 0], area: [0.6, 1, 1], feat: [0.2, 0.9, 1], mat: [1, 1, 1], cost: [0.6, 1], why: 'perfectly periodic lines and dots over large areas' },
      { n: 'Metal-assisted chemical etching', ord: [1, 0.8, 0.5], area: [1, 1, 1], feat: [0.5, 1, 1], mat: [1, 0, 0.2], cost: [1, 1], why: 'cheap, deep silicon wires in a beaker' },
      { n: 'Plasma etching to black silicon', ord: [1, 0, 0], area: [1, 1, 1], feat: [0.6, 1, 0.8], mat: [1, 0, 0.3], cost: [0.5, 1], why: 'maskless random spikes for anti-reflection' },
      { n: 'Focused ion beam milling', ord: [0.2, 0.6, 1], area: [1, 0.1, 0], feat: [0.7, 1, 1], mat: [1, 1, 1], cost: [0.3, 1], why: 'direct milling of prototypes, very slow' },
      { n: 'Glancing angle deposition (Parts 4–5)', ord: [1, 0.5, 0], area: [1, 1, 1], feat: [0.6, 1, 1], mat: [0.8, 1, 1], cost: [0.7, 1], why: 'porous columnar films of almost any material, bottom-up' },
      { n: 'Solution or template growth (Part 3)', ord: [1, 0.6, 0], area: [1, 1, 0.8], feat: [1, 1, 0.8], mat: [0.5, 1, 1], cost: [1, 1], why: 'rods in a beaker or in pores, cheaply' }
    ];
    function write() {
      var sc = M.map(function (m) { return { m: m, s: m.ord[ans[0]] * m.area[ans[1]] * m.feat[ans[2]] * m.mat[ans[3]] * m.cost[ans[4]] }; }).sort(function (a, b) { return b.s - a.s; });
      var top = sc.filter(function (x) { return x.s > 0.05; }).slice(0, 3);
      out.innerHTML = (top.length ? '<strong>Worth considering:</strong><ol style="margin:0.4rem 0 0 1.2rem;">' + top.map(function (x) { return '<li><strong>' + x.m.n + '</strong>: ' + x.m.why + '.</li>'; }).join('') + '</ol>' : 'No single method fits all of these well; combine methods, for example a nanoimprinted pattern used as seeds for GLAD.') +
        NOTE + 'A rough guide from the comparisons in this part, not a substitute for talking to the people who run the tools.</span>';
    }
    write();
  };

  FIG['fig-quiz-nano6'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The main drawback of electron-beam lithography for nanorod arrays is…', options: ['Poor resolution', 'It writes point by point, so large areas take very long', 'It only works on metals', 'It needs no resist'], answer: 1, explanation: 'Time = dose × area / current.' },
      { question: 'Nanoimprint lithography makes patterns by…', options: ['Writing with electrons', 'Pressing a master stamp into a resist', 'Self-assembly of spheres', 'Etching with HF'], answer: 1, explanation: 'The stamp is made once, often by electron-beam lithography, and copied many times.' },
      { question: 'In nanosphere lithography, metal deposited through a close-packed layer of spheres forms…', options: ['Circles under each sphere', 'Triangles in the gaps between spheres', 'A continuous film', 'Helices'], answer: 1, explanation: 'Each three-sphere hollow lets metal through.' },
      { question: 'Lift-off works by…', options: ['Etching the substrate', 'Dissolving a patterned resist so that the metal on top of it comes away', 'Melting the metal', 'Shrinking spheres'], answer: 1, explanation: 'Metal stays only where it touched the substrate directly.' },
      { question: 'The Bosch process makes deep vertical trenches by…', options: ['A single long wet etch', 'Alternating short etch steps with passivation steps', 'Laser ablation', 'Electroplating'], answer: 1, explanation: 'The polymer protects the walls; ions clear it from the bottom.' },
      { question: 'The ripples on the walls of a Bosch-etched trench are called…', options: ['Scallops', 'Facets', 'Twins', 'Seeds'], answer: 0, explanation: 'One per cycle.' },
      { question: 'In metal-assisted chemical etching, the metal…', options: ['Is the material being etched', 'Catalyses the etching of silicon beneath it and sinks in', 'Protects the silicon', 'Forms the nanowires'], answer: 1, explanation: 'Silicon under the metal dissolves in HF and H₂O₂, leaving wires where there was no metal.' },
      { question: 'A big advantage of top-down methods over bottom-up ones is…', options: ['Lower cost', 'Precise control of where every structure is', 'Higher porosity', 'No cleanroom needed'], answer: 1, explanation: 'Bottom-up methods are cheap but place structures randomly unless seeded.' },
      { question: 'A 1 cm² pattern exposed at 300 µC/cm² with a 1 nA beam takes about…', options: ['5 minutes', '3 hours', '80 hours', '1 second'], answer: 2, explanation: '300 × 10⁻⁶ C / 10⁻⁹ A = 3 × 10⁵ s ≈ 83 h, for full exposure.' },
      { question: 'Black silicon gets its name from…', options: ['Carbon contamination', 'A forest of fine spikes that traps light and reflects very little', 'Being painted black', 'Its band gap'], answer: 1, explanation: 'A graded index from air to silicon suppresses reflection.' }
    ]);
  };

})();
