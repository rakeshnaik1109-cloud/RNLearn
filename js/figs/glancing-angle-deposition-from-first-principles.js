/* ==========================================================================
   RNLearn — Glancing Angle Deposition from First Principles: Growing Forests with Shadows
   (Forests of Light, Part 4)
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
  var NANO_PART = 4;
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

  FIG['fig-nano4-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Oblique films', color: AMBER },
      { name: 'Growth models', color: BLUE },
      { name: 'GLAD era', color: GREEN }
    ], [
      { year: '1886', icon: '🔭', era: 0, sec: 4, title: 'Birefringent metal films', text: 'August Kundt finds that metal films made by sputtering a cathode are birefringent: an early sign that deposited films can have a built-in direction.' },
      { year: '1953', icon: '🪞', era: 0, sec: 6, title: 'Columns lean towards the source', text: 'L. Holland finds that aluminium films deposited at oblique incidence grow as tilted columns.' },
      { year: '1959', icon: '🌀', era: 0, sec: 9, title: 'Rotate the substrate', text: 'N. O. Young and J. Kowal rotate the substrate while depositing at an angle and make optically active (twisting) fluorite films.' },
      { year: '1966', icon: '📐', era: 1, sec: 6, title: 'The tangent rule', text: 'J. M. Nieuwenhuizen and H. B. Haanstra measure column tilts in aluminium films and propose tan β = ½ tan α.' },
      { year: '1969', icon: '🌡️', era: 1, sec: 8, title: 'Structure zones', text: 'B. A. Movchan and A. V. Demchishin classify film structures by the ratio of substrate temperature to melting point.' },
      { year: '1974', icon: '💨', era: 1, sec: 8, title: 'Sputtered films', text: 'John Thornton extends the zone model to sputtering, adding gas pressure as a second axis.' },
      { year: '1977', icon: '💻', era: 1, sec: 5, title: 'Shadowing on a computer', text: 'A. G. Dirks and H. J. Leamy show with simple ballistic simulations that shadowing alone produces tilted columns and voids.' },
      { year: '1993', icon: '📏', era: 1, sec: 6, title: 'The cosine rule', text: 'R. N. Tait, T. Smy and M. J. Brett derive a geometric rule for column tilt that fits high angles better than the tangent rule.' },
      { year: '1995', icon: '🌲', era: 2, sec: 9, title: 'Glancing angle deposition', text: 'Kevin Robbie, Michael Brett and colleagues combine glancing angles with computer-controlled rotation: GLAD is named.' },
      { year: '1996', icon: '🧬', era: 2, sec: 9, title: 'Helical films', text: 'Robbie, Brett and Akhlesh Lakhtakia grow films of nanoscale helices that reflect circularly polarised light (Part 8).' },
      { year: '2005', icon: '🦠', era: 2, sec: 10, title: 'Silver rods for sensing', text: 'Yiping Zhao’s group grows silver nanorod arrays at about 86° that give very strong Raman signals (Part 10).' },
      { year: '2007', icon: '🪶', era: 2, sec: 7, title: 'A refractive index of 1.05', text: 'J.-Q. Xi, E. F. Schubert and colleagues make silica nanorod films so porous that their refractive index is close to that of air.' }
    ]);
  };

  /* Mean free path in the chamber */
  FIG['fig-nano-mfp'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lp = -3, Ld = 0.5, src = 1;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    var s1 = FIG.slider(ctr, { id: 'nano-mfp-p', label: 'Pressure (log₁₀ Pa)', min: -6, max: 1, step: 0.1, value: lp, onChange: function (x) { lp = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-mfp-L', label: 'Source–substrate distance (m)', min: 0.1, max: 1.2, step: 0.05, value: Ld, onChange: function (x) { Ld = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-mfp-s', label: 'Source size (cm)', min: 0.2, max: 5, step: 0.1, value: src, onChange: function (x) { src = +x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function sci(v) { var ex = Math.floor(Math.log10(v) + 1e-9), m = v / Math.pow(10, ex); return ex === 0 ? m.toFixed(1) : m.toFixed(1) + ' × 10' + sup(ex); }
    function mfp(p) { return 1.380649e-23 * 300 / (Math.SQRT2 * Math.PI * 0.37e-9 * 0.37e-9 * p); }
    function draw() {
      var c = C(), Wc = Math.max(300, Math.round(svgWrap.clientWidth || container.clientWidth || 700)), narrow = Wc < 600, H = narrow ? 470 : 240;
      var A = newSVG(svgWrap, container, H, 'Fraction of atoms reaching the substrate without a collision, against chamber pressure'), svg = A.svg, fs = A.fs, W = A.W;
      var p = Math.pow(10, lp), lam = mfp(p), f = Math.exp(-Ld / lam);
      var lw = narrow ? W : W * 0.56, g1 = el('g', {}, svg);
      var F = frame(g1, c, fs, { L: 44, R: lw - 14, T: 14, B: 196, x0: 1e-6, x1: 10, logX: true, y0: 0, y1: 1, xt: [[1e-6, '10⁻⁶'], [1e-4, '10⁻⁴'], [1e-2, '10⁻²'], [1, '1'], [10, '10']], yt: [[0, '0'], [0.5, '50%'], [1, '100%']], xl: 'pressure (Pa)', yl: 'arrive without a collision' });
      var pts = []; for (var q = -6; q <= 1.001; q += 0.05) pts.push([F.X(Math.pow(10, q)), F.Y(Math.exp(-Ld / mfp(Math.pow(10, q))))]);
      el('rect', { x: F.X(1e-6), y: F.Y(1), width: F.X(1e-3) - F.X(1e-6), height: F.Y(0) - F.Y(1), fill: GREEN, 'fill-opacity': 0.07 }, g1);
      txt(g1, F.X(3e-5), F.Y(0.08), 'high vacuum', { size: fs(9), fill: GREEN });
      line(g1, pts, BLUE, 2.5);
      el('circle', { cx: F.X(p), cy: F.Y(f), r: 6, fill: AMBER, stroke: c.surface, 'stroke-width': 2 }, g1);
      /* chamber sketch */
      var g2 = el('g', { transform: narrow ? 'translate(0,240)' : 'translate(' + Math.round(lw) + ',0)' }, svg), rw = narrow ? W : W - lw;
      var cx = rw / 2, yS = 196, yT = 30, span = Math.min(rw - 40, 200);
      el('rect', { x: cx - span / 2 - 10, y: 12, width: span + 20, height: 200, rx: 14, fill: 'none', stroke: c.border, 'stroke-width': 2 }, g2);
      el('rect', { x: cx - 50, y: yT - 6, width: 100, height: 6, fill: '#64748b' }, g2);
      txt(g2, cx + 56, yT, 'substrate', { anchor: 'start', size: fs(9), fill: c.muted });
      el('path', { d: 'M' + (cx - 16) + ',' + yS + ' q16,14 32,0 Z', fill: GOLD, stroke: '#8a6d12' }, g2);
      txt(g2, cx + 22, yS + 6, 'source', { anchor: 'start', size: fs(9), fill: c.muted });
      var rnd = 3, rng = function () { rnd = (rnd * 9301 + 49297) % 233280; return rnd / 233280; };
      for (var k = 0; k < 14; k++) {
        var tx = cx + (rng() - 0.5) * 90, hit = rng() > f;
        if (!hit) el('line', { x1: cx, y1: yS - 2, x2: tx, y2: yT, stroke: BLUE, 'stroke-opacity': 0.55 }, g2);
        else { var my = yS - 20 - rng() * (yS - yT - 40), mx = cx + (tx - cx) * (yS - my) / (yS - yT); el('polyline', { points: cx + ',' + (yS - 2) + ' ' + mx + ',' + my + ' ' + (mx + (rng() - 0.5) * 80) + ',' + (my - 20 - rng() * 30), fill: 'none', stroke: RED, 'stroke-opacity': 0.55 }, g2); }
      }
      var lamTxt = lam >= 1 ? (lam >= 1000 ? (lam / 1000).toFixed(1) + ' km' : lam.toFixed(lam < 10 ? 1 : 0) + ' m') : lam >= 0.01 ? (lam * 100).toFixed(1) + ' cm' : (lam * 1000).toFixed(2) + ' mm';
      var spread = Math.atan(src / 100 / 2 / Ld) * 180 / Math.PI;
      out.innerHTML = 'At <strong>' + sci(p) + ' Pa</strong> (' + sci(p / 133.3) + ' Torr) the mean free path is <strong>' + lamTxt + '</strong>, so <strong>' + Math.round(f * 100) + '%</strong> of atoms cross ' + Ld.toFixed(2) + ' m without hitting a gas molecule' + (f > 0.95 ? ': they arrive in straight lines from the source, which is what shadowing needs.' : f > 0.6 ? ': most arrive in straight lines, but scattered atoms will blur the shadows.' : ': the flux is scattered and arrives from all directions, so there are no sharp shadows.') +
        ' A ' + src.toFixed(1) + ' cm source seen from the substrate spans ±' + spread.toFixed(1) + '°, the uncertainty in the deposition angle.' +
        NOTE + 'Mean free path λ = kT/(√2 π d² p) for room-temperature air (d ≈ 0.37 nm); a metal atom’s is similar in size. Red paths: atoms scattered by gas collisions.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Shadows cast by bumps on a surface */
  FIG['fig-nano-shadow'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var alpha = 75;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nano-sh-a', label: 'Deposition angle α (°)', min: 0, max: 88, step: 1, value: alpha, onChange: function (x) { alpha = +x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    var N = 600, h = [];
    (function () { var rnd = 9, rng = function () { rnd = (rnd * 9301 + 49297) % 233280; return rnd / 233280; }; var bumps = []; for (var k = 0; k < 22; k++) bumps.push([rng() * N, 4 + rng() * 9, 5 + rng() * 9]); for (var i = 0; i < N; i++) { var v = 0; bumps.forEach(function (b) { v += b[2] * Math.exp(-0.5 * Math.pow((i - b[0]) / b[1], 2)); }); h.push(v); } })();
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 200, 'A rough surface lit by a flux of atoms at a glancing angle, with shadowed regions marked'), svg = A.svg, fs = A.fs, W = A.W;
      var sx = (W - 20) / N, base = 168, sy = 2.2, t = Math.tan(alpha * Math.PI / 180), shadow = [], run = -1e9, ns = 0;
      for (var i = 0; i < N; i++) { if (t < 1e-6) { shadow.push(false); continue; } var gv = h[i] * sy + i * sx / t, s = run > gv + 1e-9; shadow.push(s); if (s) ns++; if (gv > run) run = gv; }
      /* shadow regions as translucent wedges */
      var pts = [[10, base + 10]]; for (var k = 0; k < N; k++) pts.push([10 + k * sx, base - h[k] * sy]); pts.push([10 + N * sx, base + 10]);
      el('polygon', { points: pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: '#94a3b8' }, svg);
      for (var m = 0; m < N; m++) el('rect', { x: 10 + m * sx, y: base - h[m] * sy - 2, width: sx + 0.5, height: 3, fill: shadow[m] ? '#475569' : GOLD }, svg);
      /* flux arrows */
      var a = alpha * Math.PI / 180;
      for (var q = 0; q < 6; q++) {
        var x2 = 40 + q * (W - 60) / 5, y2 = 40, len = 34;
        el('line', { x1: x2 - Math.sin(a) * len, y1: y2 - Math.cos(a) * len, x2: x2, y2: y2, stroke: AMBER, 'stroke-width': 2 }, svg);
        el('circle', { cx: x2, cy: y2, r: 2.5, fill: AMBER }, svg);
      }
      txt(svg, W - 12, 16, 'α = ' + alpha + '°', { anchor: 'end', size: fs(11), fill: AMBER, weight: 600 });
      var frac = ns / N;
      out.innerHTML = 'At α = ' + alpha + '° a bump of height h casts a shadow <strong>' + (alpha < 88 ? t.toFixed(1) : '>28') + ' h</strong> long. <strong>' + Math.round(frac * 100) + '%</strong> of this surface is in shadow (grey) and receives no atoms; only the sunlit faces (gold) grow.' +
        (alpha < 50 ? ' Shadows are short, so the film fills in and stays dense.' : alpha < 75 ? ' Shadows are getting long: valleys start to starve and the film becomes porous.' : ' Most of the surface is in shadow: only the tops of the tallest bumps catch atoms, and they grow into separate columns.') +
        NOTE + 'Shadow length = h tan α. The flux arrives from the left; atoms are assumed to stick where they land.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Two-dimensional ballistic deposition with optional surface diffusion */
  function GladSim(W, H, seedVal) {
    var g = new Uint8Array(W * H), seed = seedVal || 12345, maxTop = 0, n = 0;
    for (var x0 = 0; x0 < W; x0++) g[x0] = 1;
    function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
    function at(x, y) { x = (x % W + W) % W; return y < 0 ? 1 : y >= H ? 0 : g[y * W + x]; }
    function nb(x, y) { return (at(x + 1, y) ? 1 : 0) + (at(x - 1, y) ? 1 : 0) + (at(x, y + 1) ? 1 : 0) + (at(x, y - 1) ? 1 : 0); }
    function stick(x, y, hops, band) {
      x = (x % W + W) % W;
      for (var k = 0; k < hops; k++) {
        var cnow = nb(x, y), r = Math.floor(rnd() * 4), px = x + (r === 0 ? 1 : r === 1 ? -1 : 0), py = y + (r === 2 ? 1 : r === 3 ? -1 : 0);
        px = (px % W + W) % W;
        if (py < 1 || py >= H - 1 || at(px, py)) continue;
        var cc = nb(px, py);
        if (cc < 1) continue;
        if (cc >= cnow || rnd() < Math.exp(-2 * (cnow - cc))) { x = px; y = py; }
      }
      g[y * W + x] = band; n++;
      if (y > maxTop) maxTop = y;
    }
    function drop(alphaDeg, dir, hops, band) {
      var a = alphaDeg * Math.PI / 180, dx = Math.sin(a) * dir, dy = -Math.cos(a), y = maxTop + 3, x = rnd() * W;
      if (y >= H - 2) return false;
      var cx = Math.floor(x), cy = Math.floor(y), guard = 0;
      while (guard++ < 40000) {
        var nx = x + dx * 0.5, ny = y + dy * 0.5, ix = Math.floor(nx), iy = Math.floor(ny);
        if (ix !== cx || iy !== cy) {
          if (at(ix, iy)) break;
          cx = ix; cy = iy;
          if (nb(cx, cy) > 0) break;
        }
        x = nx; y = ny;
      }
      stick(cx, cy, hops, band);
      return true;
    }
    return { g: g, W: W, H: H, drop: drop, rnd: rnd, top: function () { return maxTop; }, n: function () { return n; } };
  }

  function canvasIn(wrap, container, H, label) {
    wrap.innerHTML = '';
    var W = Math.max(300, Math.round(wrap.clientWidth || container.clientWidth || 680));
    var cc = FIG.createCanvas(wrap, W, H);
    cc.canvas.style.width = '100%';
    cc.canvas.setAttribute('role', 'img');
    cc.canvas.setAttribute('aria-label', label);
    return { ctx: cc.ctx, W: W, H: H };
  }

  FIG['fig-nano-glad-sim'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var alpha = 85, hops = 0, rot = 0, sim = null, running = false, raf = null, band = 2, seedN = 1, cv = null;
    var GW = 300, GH = 170;
    var row = div('', container); row.style.cssText = ROW_CSS;
    var bRun = btn('▶ Grow', row), bReset = btn('↺ New substrate', row);
    choices(container, ['No rotation', 'Fast rotation'], 0, function (i) { rot = i; reset(); });
    var cWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nano-gs-a', label: 'Deposition angle α (°)', min: 0, max: 88, step: 1, value: alpha, onChange: function (x) { alpha = +x; reset(); } });
    FIG.slider(ctr, { id: 'nano-gs-d', label: 'Surface diffusion (hops per atom)', min: 0, max: 200, step: 10, value: hops, onChange: function (x) { hops = +x; reset(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function reset() { stop(); sim = GladSim(GW, GH, 1000 + seedN * 7919); band = 2; cv = canvasIn(cWrap, container, Math.round(Math.max(300, cWrap.clientWidth || 680) * GH / GW), 'Simulated cross-section of a film grown by oblique deposition'); paint(); write(); }
    function stop() { running = false; if (raf) cancelAnimationFrame(raf); raf = null; bRun.textContent = '▶ Grow'; }
    var PAL = ['#fbbf24', '#f59e0b', '#d97706', '#b45309', '#92400e', '#b45309', '#d97706', '#f59e0b'];
    function paint() {
      var ctx = cv.ctx, W = cv.W, H = cv.H, s = W / GW, c = C();
      ctx.fillStyle = c.raised; ctx.fillRect(0, 0, W, H);
      for (var y = 0; y < GH; y++) for (var x = 0; x < GW; x++) {
        var v = sim.g[y * GW + x]; if (!v) continue;
        ctx.fillStyle = v === 1 ? '#64748b' : PAL[Math.floor((v - 2) / 4) % PAL.length];
        ctx.fillRect(x * s, H - (y + 1) * s, s + 0.6, s + 0.6);
      }
      /* flux direction and rule predictions */
      var a = alpha * Math.PI / 180, bx = 70, by = 40;
      ctx.strokeStyle = BLUE; ctx.lineWidth = 2; ctx.beginPath();
      if (rot) { ctx.moveTo(bx - 20, by - 20); ctx.lineTo(bx, by); ctx.moveTo(bx + 20, by - 20); ctx.lineTo(bx, by); }
      else { ctx.moveTo(bx - Math.sin(a) * 34, by - Math.cos(a) * 34); ctx.lineTo(bx, by); }
      ctx.stroke();
      ctx.fillStyle = BLUE; ctx.font = '11px sans-serif'; ctx.fillText('flux', bx + 6, by + 4);
      if (!rot && alpha > 0) {
        var bt = Math.atan(0.5 * Math.tan(a)), bc = a - Math.asin((1 - Math.cos(a)) / 2), y0 = H - s, L = Math.min(H * 0.8, sim.top() * s);
        [[bt, AMBER, 'tangent'], [bc, GREEN, 'cosine']].forEach(function (q, i) {
          var x0 = W - 30 - i * 40;
          ctx.setLineDash([5, 4]); ctx.strokeStyle = q[1]; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 - Math.tan(q[0]) * L, y0 - L); ctx.stroke(); ctx.setLineDash([]);
        });
      }
    }
    function stats() {
      var t = sim.top(), y0 = Math.max(2, Math.floor(t * 0.25)), y1 = Math.floor(t * 0.75), cnt = 0;
      if (y1 - y0 < 4) return null;
      for (var y = y0; y < y1; y++) for (var x = 0; x < GW; x++) if (sim.g[y * GW + x]) cnt++;
      return cnt / ((y1 - y0) * GW);
    }
    function write() {
      var a = alpha * Math.PI / 180, bt = Math.atan(0.5 * Math.tan(a)) * 180 / Math.PI, bc = (a - Math.asin((1 - Math.cos(a)) / 2)) * 180 / Math.PI, d = stats(), tait = 2 * Math.cos(a) / (1 + Math.cos(a));
      out.innerHTML = (sim.n() === 0 ? 'Press <strong>Grow</strong> to deposit atoms. ' : '<strong>' + sim.n().toLocaleString() + '</strong> atoms deposited. ') +
        (d !== null ? 'Packing fraction in the middle of the film: <strong>' + Math.round(d * 100) + '%</strong> (about ' + Math.round(d / 0.5 * 100) + '% of a film grown straight on in this model). ' : '') +
        (rot ? 'With fast rotation the flux arrives from both sides in turn, so the columns grow upright.' : (alpha > 0 ? 'Predicted column tilt: tangent rule <strong>' + bt.toFixed(0) + '°</strong> (amber), cosine rule <strong>' + bc.toFixed(0) + '°</strong> (green). ' : '') + 'Simple shadowing model for comparison: ' + Math.round(tait * 100) + '% dense.') +
        NOTE + 'A two-dimensional lattice toy: each atom flies in a straight line and sticks at the first site that touches the film, then makes the chosen number of random hops that favour better-bonded sites. Colours mark the order of arrival; grey is the substrate. Real films are three-dimensional, and their packing fractions differ.</span>';
    }
    function frame() {
      if (!running) return;
      var dir = 1;
      for (var k = 0; k < 220; k++) {
        dir = rot ? (sim.rnd() < 0.5 ? 1 : -1) : 1;
        if (!sim.drop(alpha, dir, hops, band)) { stop(); break; }
        if (sim.n() % 1500 === 0) band++;
      }
      paint(); write();
      if (running) raf = requestAnimationFrame(frame);
    }
    keyClick(bRun, function () { if (running) { stop(); return; } if (sim.top() >= GH - 3) reset(); running = true; bRun.textContent = '❚❚ Pause'; raf = requestAnimationFrame(frame); });
    keyClick(bReset, function () { seedN++; reset(); });
    reset();
    /* grow a first film straight away so the figure is not empty */
    for (var k = 0; k < 4000; k++) { if (!sim.drop(alpha, 1, hops, band)) break; if (sim.n() % 1500 === 0) band++; }
    paint(); write();
    onResize(function () { cv = canvasIn(cWrap, container, Math.round(Math.max(300, cWrap.clientWidth || 680) * GH / GW), 'Simulated cross-section of a film grown by oblique deposition'); paint(); });
    onTheme(paint);
  };

  /* Column tilt rules and film density */
  FIG['fig-nano-tilt'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var alpha = 80, tq = 500;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nano-tl-a', label: 'Deposition angle α (°)', min: 0, max: 89, step: 1, value: alpha, onChange: function (x) { alpha = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-tl-q', label: 'Monitor reading (nm)', min: 100, max: 2000, step: 50, value: tq, onChange: function (x) { tq = +x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function rules(aDeg) { var a = aDeg * Math.PI / 180; return [Math.atan(0.5 * Math.tan(a)) * 180 / Math.PI, (a - Math.asin((1 - Math.cos(a)) / 2)) * 180 / Math.PI, 2 * Math.cos(a) / (1 + Math.cos(a))]; }
    function draw() {
      var c = C(), Wc = Math.max(300, Math.round(svgWrap.clientWidth || container.clientWidth || 700)), narrow = Wc < 600, H = narrow ? 500 : 250;
      var A = newSVG(svgWrap, container, H, 'Column tilt angle against deposition angle for the tangent and cosine rules, and a sketch of the tilted columns'), svg = A.svg, fs = A.fs, W = A.W;
      var R = rules(alpha), lw = narrow ? W : W * 0.55, g1 = el('g', {}, svg);
      var F = frame(g1, c, fs, { L: 44, R: lw - 14, T: 14, B: 206, x0: 0, x1: 90, y0: 0, y1: 90, xt: [[0, '0'], [30, '30'], [60, '60'], [90, '90']], yt: [[0, '0'], [30, '30'], [60, '60'], [90, '90']], xl: 'deposition angle α (°)', yl: 'column tilt β (°)' });
      line(g1, [[F.X(0), F.Y(0)], [F.X(90), F.Y(90)]], c.faint, 1.2, { 'stroke-dasharray': '3 3' });
      txt(g1, F.X(60), F.Y(66), 'β = α', { size: fs(9), fill: c.muted });
      var pt = [], pc = [], pd = [];
      for (var a = 0; a <= 89.5; a += 0.5) { var r = rules(a); pt.push([F.X(a), F.Y(r[0])]); pc.push([F.X(a), F.Y(r[1])]); pd.push([F.X(a), F.Y(90 * r[2])]); }
      line(g1, pd, c.muted, 1.5, { 'stroke-dasharray': '6 3' });
      txt(g1, F.X(3), F.Y(80), 'density (right scale)', { anchor: 'start', size: fs(8.5), fill: c.muted });
      [[0, '0'], [45, '50%'], [90, '100%']].forEach(function (q) { txt(g1, lw - 10, F.Y(q[0]) + 3, q[1], { anchor: 'start', size: fs(8.5), fill: c.muted }); });
      line(g1, pt, AMBER, 2.5); line(g1, pc, GREEN, 2.5);
      txt(g1, F.X(86), F.Y(rules(86)[0]) + 14, 'tangent', { anchor: 'end', size: fs(9), fill: AMBER });
      txt(g1, F.X(86), F.Y(rules(86)[1]) - 8, 'cosine', { anchor: 'end', size: fs(9), fill: GREEN });
      el('line', { x1: F.X(alpha), y1: F.Y(0), x2: F.X(alpha), y2: F.Y(90), stroke: BLUE, 'stroke-width': 1.2 }, g1);
      el('circle', { cx: F.X(alpha), cy: F.Y(R[0]), r: 5, fill: AMBER, stroke: c.surface, 'stroke-width': 2 }, g1);
      el('circle', { cx: F.X(alpha), cy: F.Y(R[1]), r: 5, fill: GREEN, stroke: c.surface, 'stroke-width': 2 }, g1);
      /* sketch of columns using the cosine rule */
      var g2 = el('g', { transform: narrow ? 'translate(0,250)' : 'translate(' + Math.round(lw) + ',0)' }, svg), rw = narrow ? W : W - lw;
      var base = 206, hgt = 140, b = R[1] * Math.PI / 180, dx = Math.tan(b) * hgt, a2 = alpha * Math.PI / 180;
      el('rect', { x: 10, y: base, width: rw - 20, height: 12, fill: '#64748b' }, g2);
      var gap = Math.max(14, 60 * (1 - R[2]) + 10), cw = Math.max(5, gap * R[2] * 1.6);
      for (var x = 14; x < rw - 20; x += gap) {
        if (x + dx + cw > rw - 10 && dx > 0) break;
        el('polygon', { points: x + ',' + base + ' ' + (x + cw) + ',' + base + ' ' + (x + cw + dx) + ',' + (base - hgt) + ' ' + (x + dx) + ',' + (base - hgt), fill: '#cbd5e1', stroke: '#475569', 'stroke-width': 1 }, g2);
      }
      var fx = rw - 80, fy = 30;
      el('line', { x1: fx + Math.sin(a2) * 40, y1: fy - Math.cos(a2) * 40 + 30, x2: fx, y2: fy + 30, stroke: BLUE, 'stroke-width': 2.5 }, g2);
      el('circle', { cx: fx, cy: fy + 30, r: 3, fill: BLUE }, g2);
      txt(g2, fx - 6, fy + 46, 'flux', { anchor: 'end', size: fs(9), fill: BLUE });
      var t = tq * Math.cos(a2) / R[2], Lc = t / Math.cos(b);
      out.innerHTML = 'At α = ' + alpha + '°: columns tilt about <strong>' + R[0].toFixed(0) + '°</strong> (tangent rule) or <strong>' + R[1].toFixed(0) + '°</strong> (cosine rule), always less than α. Simple shadowing model: the film is <strong>' + Math.round(R[2] * 100) + '%</strong> dense (' + Math.round(100 - R[2] * 100) + '% porosity). ' +
        'A monitor facing the source that reads ' + tq + ' nm implies a film about <strong>' + Math.round(t) + ' nm</strong> thick, with columns about ' + Math.round(Lc) + ' nm long.' +
        NOTE + 'Tangent rule (Nieuwenhuizen and Haanstra, 1966): tan β = ½ tan α. Cosine rule (Tait, Smy and Brett, 1993): β = α − arcsin[(1 − cos α)/2]. Density 2 cos α/(1 + cos α) from the same geometric model. Thickness assumes the monitor reads the dense-film equivalent at normal incidence; real tilts and densities depend on the material and conditions and must be measured.</span>';
      txt(g2, rw / 2, 228, 'columns drawn with the cosine-rule tilt (sketch)', { size: fs(8.5), fill: c.muted });
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Structure zone model */
  FIG['fig-nano-szm'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var MATS = [['Silver', 1235], ['Gold', 1337], ['Aluminium', 933], ['Copper', 1358], ['Titanium', 1941], ['Silicon', 1687], ['Silica (SiO₂)', 1986], ['Titania (TiO₂)', 2116]], mi = 0, Tc = 25;
    choices(container, MATS.map(function (m) { return m[0]; }), mi, function (i) { mi = i; draw(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nano-szm-t', label: 'Substrate temperature (°C)', min: -196, max: 700, step: 2, value: Tc, onChange: function (x) { Tc = +x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    var ZONES = [
      { name: 'Zone 1', lo: 0, hi: 0.3, col: '#fde68a', text: 'Adatoms move only a little. Shadowing wins: tapered columns with domed tops separated by voids. This is the regime GLAD needs.' },
      { name: 'Zone 2', lo: 0.3, hi: 0.5, col: '#93c5fd', text: 'Surface diffusion is fast. Columns become dense grains with flat, faceted tops, and shadowing is washed out.' },
      { name: 'Zone 3', lo: 0.5, hi: 1, col: '#fca5a5', text: 'Atoms diffuse through the bulk: grains recrystallise into large, roughly equiaxed crystals.' }
    ];
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'Structure zone model: zones of film microstructure against substrate temperature over melting point'), svg = A.svg, fs = A.fs, W = A.W;
      var Tm = MATS[mi][1], TK = Tc + 273.15, h = TK / Tm, zi = h < 0.3 ? 0 : h < 0.5 ? 1 : 2;
      var x0 = 30, x1 = W - 30, X = function (v) { return x0 + v / 0.8 * (x1 - x0); };
      ZONES.forEach(function (z, i) {
        var a = X(z.lo), b = X(Math.min(z.hi, 0.8));
        el('rect', { x: a, y: 20, width: b - a, height: 110, fill: z.col, 'fill-opacity': i === zi ? 0.55 : 0.22, stroke: i === zi ? c.ink2 : 'none' }, svg);
        txt(svg, (a + b) / 2, 36, z.name, { size: fs(10), fill: c.ink, weight: i === zi ? 700 : 400 });
        /* microstructure sketch */
        var yb = 124, yt = 50, w = b - a;
        if (i === 0) for (var k = 0; k < 6; k++) { var cx = a + (k + 0.5) * w / 6, hw = w / 18; el('path', { d: 'M' + (cx - hw * 0.5) + ',' + yb + ' L' + (cx - hw) + ',' + (yt + 10) + ' Q' + cx + ',' + (yt - 2) + ' ' + (cx + hw) + ',' + (yt + 10) + ' L' + (cx + hw * 0.5) + ',' + yb + ' Z', fill: '#e2e8f0', stroke: '#475569' }, svg); }
        else if (i === 1) for (var k2 = 0; k2 < 5; k2++) { var xa = a + 4 + k2 * (w - 8) / 5; el('rect', { x: xa, y: yt + 4, width: (w - 8) / 5, height: yb - yt - 4, fill: '#e2e8f0', stroke: '#475569' }, svg); }
        else { var rows = [[0, 0.4, 0.75, 1], [0, 0.3, 0.62, 1]]; rows.forEach(function (rw, r) { for (var k3 = 0; k3 < rw.length - 1; k3++) el('rect', { x: a + 4 + rw[k3] * (w - 8), y: yt + 4 + r * (yb - yt - 4) / 2, width: (rw[k3 + 1] - rw[k3]) * (w - 8), height: (yb - yt - 4) / 2, fill: '#e2e8f0', stroke: '#475569' }, svg); }); }
      });
      el('rect', { x: x0, y: 124, width: x1 - x0, height: 8, fill: '#64748b' }, svg);
      el('line', { x1: x0, y1: 150, x2: x1, y2: 150, stroke: c.muted }, svg);
      [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8].forEach(function (v) { el('line', { x1: X(v), y1: 150, x2: X(v), y2: 155, stroke: c.muted }, svg); txt(svg, X(v), 168, v.toFixed(1), { size: fs(9), fill: c.muted }); });
      txt(svg, (x0 + x1) / 2, 186, 'substrate temperature / melting point (both in kelvin)', { size: fs(9), fill: c.muted });
      var hx = X(Math.min(h, 0.8));
      el('polygon', { points: hx + ',146 ' + (hx - 7) + ',136 ' + (hx + 7) + ',136', fill: BLUE }, svg);
      [[25, 'room'], [-196, 'liquid N₂']].forEach(function (q) { var v = (q[0] + 273.15) / Tm; if (v <= 0.8) { el('line', { x1: X(v), y1: 196, x2: X(v), y2: 202, stroke: c.faint }, svg); txt(svg, X(v), 214, q[1], { size: fs(8.5), fill: c.faint }); } });
      out.innerHTML = '<strong>' + MATS[mi][0] + '</strong> (melts at ' + Tm + ' K) on a substrate at ' + Tc + ' °C: T/Tₘ = <strong>' + h.toFixed(2) + '</strong>, in <strong>' + ZONES[zi].name + '</strong>. ' + ZONES[zi].text +
        (zi === 0 && h > 0.22 ? ' But this is close to the boundary: adatoms are mobile enough to thicken and merge columns, so cooling the substrate sharpens them.' : '') +
        NOTE + 'Zone boundaries after Movchan and Demchishin (1969), roughly 0.3 and 0.5; they are not sharp, and energetic deposition (sputtering, ion assistance) shifts them. The sketches are schematic.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-nano4'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Why must GLAD be done in high vacuum?', options: ['So the film does not oxidise', 'So atoms travel in straight lines from the source and cast sharp shadows', 'To cool the substrate', 'Vacuum makes atoms heavier'], answer: 1, explanation: 'At 10⁻³ Pa the mean free path is metres, longer than the chamber.' },
      { question: 'A bump of height h, at deposition angle α measured from the normal, casts a shadow of length…', options: ['h sin α', 'h tan α', 'h / tan α', 'h cos α'], answer: 1, explanation: 'At 85°, tan α ≈ 11.4: shadows are more than ten times as long as the bumps are tall.' },
      { question: 'Distinct, separated columns usually need deposition angles of at least about…', options: ['10°', '45°', '70–80°', '89.9°'], answer: 2, explanation: 'Below that, shadows are too short to starve the valleys.' },
      { question: 'Columns grown at angle α tilt by an angle β that is…', options: ['Equal to α', 'Larger than α', 'Smaller than α', 'Always 45°'], answer: 2, explanation: 'Both the tangent and cosine rules give β < α.' },
      { question: 'The tangent rule tan β = ½ tan α is known to…', options: ['Work best at high angles', 'Overestimate the tilt at high angles', 'Apply only to oxides', 'Predict negative tilts'], answer: 1, explanation: 'At high α the cosine rule fits measurements better.' },
      { question: 'As a GLAD film grows thicker, the number of columns per area…', options: ['Increases', 'Stays fixed', 'Decreases, as shorter columns are shadowed and stop growing', 'Oscillates'], answer: 2, explanation: 'Column competition: the survivors broaden.' },
      { question: 'The structure zone model classifies films by…', options: ['Film thickness', 'Substrate temperature divided by the melting point', 'Deposition rate alone', 'Colour'], answer: 1, explanation: 'Zone 1, below about 0.3 Tₘ, is where shadowing dominates.' },
      { question: 'Silver at room temperature has T/Tₘ ≈ 0.24. What does that mean for GLAD?', options: ['It cannot be deposited', 'Its adatoms are fairly mobile, so columns thicken and merge unless the substrate is cooled', 'It forms helices automatically', 'It melts'], answer: 1, explanation: 'Silver is near the Zone 1 boundary.' },
      { question: 'Rotating the substrate quickly about its normal during deposition at a glancing angle gives…', options: ['Tilted columns', 'Upright columns (posts)', 'A dense film', 'Spheres'], answer: 1, explanation: 'The flux arrives from all azimuths in turn, so the tilt averages out.' },
      { question: 'A thickness monitor facing the source reads 500 nm during deposition at 85°. The film on the tilted substrate is…', options: ['Exactly 500 nm', 'Much thicker than 500 nm', 'Thinner than 500 nm, and very porous', 'Zero'], answer: 2, explanation: 'Less material lands per area (cos α), but it is spread over a porous film: in the simple model t ≈ 500 × (1 + cos α)/2 ≈ 270 nm.' }
    ]);
  };

})();
