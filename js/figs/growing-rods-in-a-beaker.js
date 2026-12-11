/* ==========================================================================
   RNLearn — Growing Rods in a Beaker: Seeds, Surfactants and Templates
   (Forests of Light, Part 3)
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
  var NANO_PART = 3;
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

  FIG['fig-nano3-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Solution chemistry', color: AMBER },
      { name: 'Vapour growth', color: BLUE },
      { name: 'Templates', color: GREEN }
    ], [
      { year: '1857', icon: '🧪', era: 0, sec: 3, title: 'Faraday’s gold colloids', text: 'Michael Faraday reduces gold chloride with phosphorus and makes ruby-red gold sols, some still red today.' },
      { year: '1950', icon: '📈', era: 0, sec: 3, title: 'Burst nucleation', text: 'Victor LaMer and Robert Dinegar explain how a short burst of nucleation followed by growth gives particles of equal size.' },
      { year: '1964', icon: '💧', era: 1, sec: 9, title: 'Vapour–liquid–solid growth', text: 'R. S. Wagner and W. C. Ellis grow silicon whiskers from gold droplets and name the VLS mechanism.' },
      { year: '1975', icon: '📉', era: 1, sec: 9, title: 'Thin whiskers grow slowly', text: 'E. I. Givargizov shows that thinner whiskers grow more slowly, because of the curvature of the droplet and the wire.' },
      { year: '1994', icon: '🧽', era: 2, sec: 10, title: 'Membranes as moulds', text: 'Charles Martin sums up template synthesis: filling the pores of membranes with metals, polymers and semiconductors.' },
      { year: '1995', icon: '🐝', era: 2, sec: 10, title: 'Ordered honeycombs of pores', text: 'Hideki Masuda and Kenji Fukuda use two-step anodisation to make almost perfect hexagonal arrays of pores in alumina.' },
      { year: '1997', icon: '🔋', era: 0, sec: 4, title: 'Gold rods by electrochemistry', text: 'Yu, Chang, Lee and Wang make gold nanorods in surfactant solution with an electrochemical cell, adding silver from an electrode.' },
      { year: '1998', icon: '🔥', era: 1, sec: 9, title: 'VLS goes nano', text: 'Alfredo Morales and Charles Lieber grow silicon nanowires only a few nanometres wide from laser-made catalyst clusters.' },
      { year: '2001', icon: '🌱', era: 0, sec: 4, title: 'Seed-mediated rods', text: 'Nikhil Jana, Latha Gearheart and Catherine Murphy grow gold nanorods from small seeds in CTAB solution.' },
      { year: '2001', icon: '🌿', era: 0, sec: 8, title: 'Zinc oxide forests from water', text: 'Lionel Vayssieres and colleagues grow aligned zinc oxide rod arrays on substrates from warm aqueous solution.' },
      { year: '2003', icon: '🥈', era: 0, sec: 5, title: 'Silver sets the length', text: 'Babak Nikoobakht and Mostafa El-Sayed use CTAB-capped seeds and silver nitrate to make rods in high yield with tunable aspect ratio.' },
      { year: '2003', icon: '🌾', era: 0, sec: 8, title: 'Wafer-scale ZnO wires', text: 'Lori Greene, Peidong Yang and colleagues use a seed layer of ZnO crystals to grow nanowire arrays over whole wafers at 90 °C.' },
      { year: '2009', icon: '⚠️', era: 0, sec: 7, title: 'CTAB is the toxic part', text: 'Alkilany, Murphy and colleagues show that the toxicity of gold nanorods to cells comes mainly from free CTAB, not the gold.' },
      { year: '2013', icon: '🎯', era: 0, sec: 7, title: 'Two surfactants, better rods', text: 'Xingchen Ye, Christopher Murray and colleagues add sodium oleate to CTAB and grow more uniform rods with fewer spheres.' }
    ]);
  };

  /* Nucleation and growth: one pot against seeded growth */
  FIG['fig-nano-lamer'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var speed = 1, seeds = 0;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nano-lm-speed', label: 'Reduction speed', min: 0.2, max: 3, step: 0.1, value: speed, onChange: function (x) { speed = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-lm-seeds', label: 'Seeds added (relative)', min: 0, max: 10, step: 1, value: seeds, onChange: function (x) { seeds = +x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    /* Dimensionless model: precursor P turns into dissolved gold C; new nuclei form at a rate that rises steeply once C is
       well above the solubility Cs = 1, and every particle grows by diffusion at a rate proportional to (C - 1)/r. */
    function simulate(sp, ns) {
      var P = 40, C = 1, dt = 0.005, T = 40, kr = 0.15 * sp, J0 = 50, B = 0.3, G = 0.5, q = 0.02, r0 = 0.5;
      var rad = [], cnt = [], cs = [], pend = 0, born = 0, t0 = null, t1 = null, nseed = 0;
      if (ns > 0) [0.8, 0.9, 1, 1.1, 1.2].forEach(function (f, i) { rad.push(1.5 * f); cnt.push(ns * 40 * [1, 2, 3, 2, 1][i] / 9); });
      nseed = rad.length;
      var nb = Math.round(T / dt);
      for (var s = 0; s <= nb; s++) {
        var t = s * dt, made = kr * P * dt; P -= made;
        var lc = C > 1 ? Math.log(C) : 0, J = C > 1.02 ? J0 * Math.exp(-B / (lc * lc)) : 0, used = 0;
        for (var i = 0; i < rad.length; i++) { var dr = C > 1 ? G * (C - 1) / rad[i] * dt : 0; used += cnt[i] * 4 * Math.PI * rad[i] * rad[i] * dr; rad[i] += dr; }
        var nn = J * dt; pend += nn; used += nn * 4 / 3 * Math.PI * r0 * r0 * r0;
        if (J > 1) { if (t0 === null) t0 = t; t1 = t; }
        if (s % 10 === 0 && pend > 1e-4) { rad.push(r0); cnt.push(pend); born += pend; pend = 0; }
        C += made - q * used;
        if (C < 0.5) C = 0.5;
        if (s % 20 === 0) cs.push([t, C]);
      }
      return { cs: cs, rad: rad, cnt: cnt, born: born, span: t0 === null ? 0 : t1 - t0, nseed: nseed };
    }
    function draw() {
      var c = C(), Wc = Math.max(300, Math.round(svgWrap.clientWidth || container.clientWidth || 700)), narrow = Wc < 600, H = narrow ? 470 : 250;
      var A = newSVG(svgWrap, container, H, 'Monomer concentration against time, and the resulting distribution of particle sizes'), svg = A.svg, fs = A.fs, W = A.W;
      var R = simulate(speed, seeds), lw = narrow ? W : W * 0.58;
      var cmax = 0; R.cs.forEach(function (p) { if (p[1] > cmax) cmax = p[1]; });
      var ytop = Math.max(2.5, Math.ceil(cmax * 2) / 2);
      var g1 = el('g', {}, svg);
      var F = frame(g1, c, fs, { L: 46, R: lw - 12, T: 16, B: 206, x0: 0, x1: 40, y0: 0, y1: ytop, xt: [[0, '0'], [10, '10'], [20, '20'], [30, '30'], [40, '40']], yt: [[0, '0'], [1, 'Cₛ'], [Math.round(ytop), String(Math.round(ytop))]], xl: 'time', yl: 'dissolved gold atoms' });
      var ynuc = 1.3;
      el('rect', { x: F.X(0), y: F.Y(ytop), width: F.X(40) - F.X(0), height: F.Y(ynuc) - F.Y(ytop), fill: RED, 'fill-opacity': 0.07 }, g1);
      el('line', { x1: F.X(0), y1: F.Y(ynuc), x2: F.X(40), y2: F.Y(ynuc), stroke: RED, 'stroke-dasharray': '5 4' }, g1);
      txt(g1, F.X(39), F.Y(ynuc) - 6, 'new particles form', { anchor: 'end', size: fs(9), fill: RED });
      el('line', { x1: F.X(0), y1: F.Y(1), x2: F.X(40), y2: F.Y(1), stroke: c.muted, 'stroke-dasharray': '2 3' }, g1);
      txt(g1, F.X(39), F.Y(1) + 13, 'growth only', { anchor: 'end', size: fs(9), fill: c.muted });
      line(g1, R.cs.map(function (p) { return [F.X(p[0]), F.Y(Math.min(p[1], ytop))]; }), BLUE, 2.5);
      /* histogram of final diameters */
      var g2 = el('g', { transform: narrow ? 'translate(0,240)' : 'translate(' + Math.round(lw) + ',0)' }, svg), rw = narrow ? W : W - lw;
      var tot = 0, mean = 0; R.rad.forEach(function (r, i) { tot += R.cnt[i]; mean += R.cnt[i] * 2 * r; }); mean /= tot;
      var vr = 0; R.rad.forEach(function (r, i) { vr += R.cnt[i] * Math.pow(2 * r - mean, 2); }); var sd = Math.sqrt(vr / tot), rel = sd / mean;
      var NB = 30, bins = [], lo = 0, hi = mean * 2; for (var b = 0; b < NB; b++) bins.push(0);
      R.rad.forEach(function (r, i) { var k = Math.floor((2 * r - lo) / (hi - lo) * NB); if (k >= 0 && k < NB) bins[k] += R.cnt[i]; });
      var bm = Math.max.apply(null, bins) || 1;
      var F2 = frame(g2, c, fs, { L: 30, R: rw - 12, T: 16, B: 206, x0: 0, x1: 2, y0: 0, y1: 1.08, xt: [[0, '0'], [0.5, '½'], [1, 'mean'], [1.5, '1½'], [2, '2×']], yt: [], xl: 'diameter / mean diameter', yl: 'number' });
      bins.forEach(function (v, k) {
        if (!v) return;
        var x0 = F2.X(2 * k / NB), x1 = F2.X(2 * (k + 1) / NB), h = v / bm;
        el('rect', { x: x0 + 0.5, y: F2.Y(h), width: Math.max(1, x1 - x0 - 1), height: F2.Y(0) - F2.Y(h), fill: AMBER, 'fill-opacity': 0.85 }, g2);
      });
      var seedN = seeds * 40, newN = R.born, frac = newN / (newN + seedN);
      out.innerHTML = (seeds > 0 ? '<strong>Seeded growth</strong> (' + seeds + ' units of seeds): ' : '<strong>One pot</strong>, no seeds: ') +
        (seeds > 0 && R.span === 0 ? 'the seeds soak up the gold as fast as it is released, so the concentration never climbs into the nucleation zone and <strong>no new particles form</strong>. The number of particles, and so their final size, is set by how many seeds you add.' :
          seeds > 0 ? 'too few seeds for this reduction speed: the concentration still climbs into the nucleation zone, and <strong>' + Math.round(frac * 100) + '%</strong> of the final particles are new ones, not grown seeds.' :
          'new particles keep forming for <strong>' + R.span.toFixed(1) + '</strong> time units, until the growing particles consume the gold faster than it is released.') +
        ' Spread in diameter: <strong>' + Math.round(rel * 100) + '%</strong> of the mean.' +
        NOTE + 'A simple dimensionless model: nucleation rate rising steeply with supersaturation, every particle growing at a rate proportional to the excess concentration. Diffusion-limited growth narrows the distribution over time, because small particles grow faster in radius than large ones. Real systems also ripen and aggregate.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* The seed-mediated recipe, step by step */
  FIG['fig-nano-seedsteps'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var STEPS = [
      { short: 'Seeds', liquid: '#8a5a2b', title: 'Step 1. Make the seeds', text: 'Gold chloride (HAuCl₄) in CTAB solution is reduced fast with ice-cold sodium borohydride, a strong reducing agent. A burst of nucleation gives brownish-yellow gold seeds a few nanometres across, capped with CTAB. The seeds are used within a few hours.' },
      { short: 'Growth solution', liquid: '#e8a33d', title: 'Step 2. Make the growth solution', text: 'More gold chloride goes into concentrated CTAB (about 0.1 M), with a little silver nitrate. The gold forms a yellow-orange complex with the CTAB. The solution is kept at 27–30 °C because CTAB crystallises out below about 25 °C.' },
      { short: 'Ascorbic acid', liquid: '#f4f1e8', title: 'Step 3. Add ascorbic acid', text: 'Ascorbic acid (vitamin C) is a mild reducing agent. It turns gold(III) into gold(I), and the solution goes colourless. In CTAB it is too weak to turn gold(I) into metal on its own, so nothing else happens.' },
      { short: 'Add seeds', liquid: '#efe4e8', title: 'Step 4. Add a drop of seeds', text: 'A few microlitres of seed solution go in. Gold surfaces catalyse the last step, gold(I) to gold(0), so metal is deposited only on the seeds. No new particles form: the seeds take all the gold.' },
      { short: 'Grow', liquid: '#7b3f78', title: 'Step 5. Wait while the rods grow', text: 'Over tens of minutes the colour appears and deepens: pink, purple, blue or brown depending on the aspect ratio. Silver and CTAB slow growth on the sides of the crystal more than on its ends, so the seeds grow into rods. After a few hours the rods are spun down and washed to remove excess CTAB.' }
    ];
    var step = 0;
    var row = div('', container); row.style.cssText = ROW_CSS;
    var prev = btn('← Back', row), next = btn('Next →', row);
    var svgWrap = div('', container), out = div('', container); out.style.cssText = READ_CSS;
    keyClick(prev, function () { if (step > 0) { step--; draw(); } });
    keyClick(next, function () { if (step < STEPS.length - 1) { step++; draw(); } });
    function beaker(svg, c, x, y, w, h, col, on, fs, label) {
      var p = 'M' + x + ',' + y + ' L' + (x + 4) + ',' + (y + h - 6) + ' Q' + (x + 4) + ',' + (y + h) + ' ' + (x + 10) + ',' + (y + h) + ' L' + (x + w - 10) + ',' + (y + h) + ' Q' + (x + w - 4) + ',' + (y + h) + ' ' + (x + w - 4) + ',' + (y + h - 6) + ' L' + (x + w) + ',' + y;
      el('path', { d: 'M' + (x + 3) + ',' + (y + h * 0.35) + ' L' + (x + 4) + ',' + (y + h - 6) + ' Q' + (x + 4) + ',' + (y + h) + ' ' + (x + 10) + ',' + (y + h) + ' L' + (x + w - 10) + ',' + (y + h) + ' Q' + (x + w - 4) + ',' + (y + h) + ' ' + (x + w - 4) + ',' + (y + h - 6) + ' L' + (x + w - 3) + ',' + (y + h * 0.35) + ' Z', fill: col, 'fill-opacity': 0.9 }, svg);
      el('path', { d: p, fill: 'none', stroke: on ? c.accent : c.faint, 'stroke-width': on ? 2.5 : 1.5 }, svg);
      txt(svg, x + w / 2, y + h + 15, label, { size: fs(9), fill: on ? c.ink : c.muted, weight: on ? 600 : 400 });
    }
    function draw() {
      var c = C(), Wc = Math.max(300, Math.round(svgWrap.clientWidth || container.clientWidth || 700)), narrow = Wc < 560, H = narrow ? 330 : 230;
      var A = newSVG(svgWrap, container, H, 'Five steps of the seed-mediated synthesis of gold nanorods; step ' + (step + 1) + ' is highlighted'), svg = A.svg, fs = A.fs, W = A.W;
      var bw = Math.min(64, (W - 40) / 5 - 14), gap = (W - 5 * bw) / 6;
      STEPS.forEach(function (s, i) {
        var x = gap + i * (bw + gap), on = i === step;
        var g = el('g', { tabindex: 0, role: 'button', 'aria-label': s.title, style: 'cursor:pointer' }, svg);
        beaker(g, c, x, 16, bw, 62, i <= step ? s.liquid : c.raised, on, fs, narrow ? String(i + 1) : s.short);
        keyClick(g, function () { step = i; draw(); });
        if (i < 4) el('path', { d: 'M' + (x + bw + 4) + ',47 l' + (gap - 8) + ',0', stroke: c.faint, 'stroke-width': 1.5, 'marker-end': '' }, svg);
      });
      /* zoom panel: what the gold is doing */
      var zy = narrow ? 112 : 108, zh = H - zy - 8, zx = 12, zw = W - 24;
      el('rect', { x: zx, y: zy, width: zw, height: zh, rx: 10, fill: c.raised, stroke: c.border }, svg);
      txt(svg, zx + 10, zy + 16, 'Zoom in: what the gold is doing', { anchor: 'start', size: fs(9), fill: c.muted });
      var rnd = 7 + step * 13, rng = function () { rnd = (rnd * 9301 + 49297) % 233280; return rnd / 233280; };
      var iy0 = zy + 26, ih = zh - 34;
      function ion(x, y, lab, col) { el('circle', { cx: x, cy: y, r: 6, fill: col, 'fill-opacity': 0.85 }, svg); txt(svg, x, y + 3, lab, { size: fs(7), fill: '#fff', weight: 700 }); }
      function seed(x, y, r) { el('circle', { cx: x, cy: y, r: r, fill: GOLD, stroke: '#8a6d12', 'stroke-width': 1 }, svg); }
      function rod(x, y, L, w, ang) { el('rect', { x: x - L / 2, y: y - w / 2, width: L, height: w, rx: w / 2, fill: GOLD, stroke: '#8a6d12', 'stroke-width': 1, transform: 'rotate(' + ang + ' ' + x + ' ' + y + ')' }, svg); }
      var n = narrow ? 18 : 36;
      for (var k = 0; k < n; k++) {
        var x = zx + 20 + rng() * (zw - 40), y = iy0 + 8 + rng() * (ih - 16);
        if (step === 0) { if (k % 2) seed(x, y, 3); else ion(x, y, '3+', AMBER); }
        else if (step === 1) { if (k % 6 === 0) ion(x, y, 'Ag', '#64748b'); else ion(x, y, '3+', AMBER); }
        else if (step === 2) { if (k % 6 === 0) ion(x, y, 'Ag', '#64748b'); else ion(x, y, '+', '#d4a373'); }
        else if (step === 3) { if (k % 5 === 0) seed(x, y, 4); else if (k % 6 === 1) ion(x, y, 'Ag', '#64748b'); else ion(x, y, '+', '#d4a373'); }
        else { if (k % 3 === 0) rod(x, y, 28 + rng() * 10, 9, rng() * 180); else if (k % 7 === 1) ion(x, y, '+', '#d4a373'); }
      }
      prev.disabled = step === 0; next.disabled = step === STEPS.length - 1;
      out.innerHTML = '<strong>' + STEPS[step].title + '.</strong> ' + STEPS[step].text +
        NOTE + 'Typical of the Nikoobakht–El-Sayed recipe; amounts and times vary between laboratories. Tap a beaker or use the buttons. Legend: orange 3+ = gold(III), tan + = gold(I), grey = silver ions, gold circles = seeds.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Silver, seeds and growth: the shape and colour of the rods */
  FIG['fig-nano-seedgrow'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var ag = 50, sd = 12, prog = 100;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nano-sg-ag', label: 'Silver nitrate (µM)', min: 0, max: 120, step: 5, value: ag, onChange: function (x) { ag = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-sg-seed', label: 'Seed solution (µL)', min: 4, max: 48, step: 2, value: sd, onChange: function (x) { sd = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-sg-prog', label: 'Growth (% of gold used)', min: 0, max: 100, step: 2, value: prog, onChange: function (x) { prog = +x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    var gold = METALS.gold, em = 1.78, LMIN = 400, LMAX = 1100;
    function ratio(a) { return 1.2 + 3.8 * (1 - Math.exp(-a / 45)); }
    function vol(L, W) { return Math.PI * W * W / 4 * (L - W) + Math.PI * W * W * W / 6; }
    /* side growth s: width 4 + s, length 4 + r s; solve for the volume reached */
    function shape(r, V) {
      var lo = 0, hi = 200;
      for (var i = 0; i < 60; i++) { var m = (lo + hi) / 2; if (vol(4 + r * m, 4 + m) < V) lo = m; else hi = m; }
      return [4 + r * lo, 4 + lo];
    }
    function draw() {
      var c = C(), Wc = Math.max(300, Math.round(svgWrap.clientWidth || container.clientWidth || 700)), narrow = Wc < 600, H = narrow ? 470 : 250;
      var A = newSVG(svgWrap, container, H, 'A gold nanorod drawn to scale, and its extinction spectrum and colour'), svg = A.svg, fs = A.fs, W = A.W;
      var r = ratio(ag), V0 = vol(4, 4), Vf = V0 + 90840 / sd, V = V0 + (Vf - V0) * prog / 100;
      var sh = shape(r, V), Lr = sh[0], Wr = sh[1], ar = Lr / Wr, Ls = depol(ar);
      /* left: rod to scale */
      var lw = narrow ? W : W * 0.4, g1 = el('g', {}, svg);
      var sc = Math.min((lw - 40) / 90, 2.6), cx = lw / 2, cy = narrow ? 80 : 100;
      el('rect', { x: cx - Lr * sc / 2, y: cy - Wr * sc / 2, width: Lr * sc, height: Wr * sc, rx: Wr * sc / 2, fill: GOLD, stroke: '#8a6d12', 'stroke-width': 1.5 }, g1);
      el('circle', { cx: cx, cy: cy, r: 2 * sc, fill: '#8a6d12', 'fill-opacity': 0.5 }, g1);
      var sb = 20 * sc, sy = narrow ? 150 : 190;
      el('line', { x1: cx - sb / 2, y1: sy, x2: cx + sb / 2, y2: sy, stroke: c.ink, 'stroke-width': 2 }, g1);
      txt(g1, cx, sy + 14, '20 nm', { size: fs(9), fill: c.muted });
      txt(g1, cx, 18, Math.round(Lr) + ' × ' + Math.round(Wr) + ' nm, aspect ratio ' + ar.toFixed(1), { size: fs(10), fill: c.ink, weight: 600 });
      txt(g1, cx, cy + Wr * sc / 2 + 16, 'dark dot: the original seed', { size: fs(8.5), fill: c.muted });
      /* right: spectrum */
      var g2 = el('g', { transform: narrow ? 'translate(0,200)' : 'translate(' + Math.round(lw) + ',0)' }, svg), rw = narrow ? W : W - lw;
      var pts = [], mx = 0, vals = [];
      for (var l = LMIN; l <= LMAX; l += 4) { var e = epsMetal(gold, l), k = 1.333 / l, v = k * (imAlpha(e, em, Ls[0]) + 2 * imAlpha(e, em, Ls[1])) / 3; vals.push([l, v]); if (v > mx) mx = v; }
      var F = frame(g2, c, fs, { L: 34, R: rw - 70, T: 18, B: 206, x0: LMIN, x1: LMAX, y0: 0, y1: 1.1, xt: [[400, '400'], [600, '600'], [800, '800'], [1000, '1000']], yt: [], xl: 'wavelength (nm)', yl: 'extinction' });
      for (var vv = 400; vv < 750; vv += 5) el('rect', { x: F.X(vv), y: 208, width: F.X(vv + 5) - F.X(vv) + 0.5, height: 4, fill: wlRGB(vv + 2.5) }, g2);
      line(g2, vals.map(function (p) { return [F.X(p[0]), F.Y(p[1] / mx)]; }), '#b8860b', 3);
      var lres = ar > 1.05 ? resonance(gold, em, Ls[0]) : resonance(gold, em, 1 / 3);
      if (lres < LMAX) { el('line', { x1: F.X(lres), y1: F.Y(0), x2: F.X(lres), y2: F.Y(1.05), stroke: c.faint, 'stroke-dasharray': '3 3' }, g2); txt(g2, F.X(lres), 13, Math.round(lres) + ' nm', { size: fs(9), fill: c.ink2 }); }
      var conc = prog / 100;
      var col = spectrumColour(function (lm) { var e2 = epsMetal(gold, lm), k2 = 1.333 / lm, s2 = k2 * (imAlpha(e2, em, Ls[0]) + 2 * imAlpha(e2, em, Ls[1])) / 3; return Math.pow(10, -2.2 * conc * s2 / mx); });
      el('rect', { x: rw - 56, y: 50, width: 44, height: 90, rx: 6, fill: col, stroke: c.border }, g2);
      txt(g2, rw - 34, 156, 'vial', { size: fs(9), fill: c.muted });
      var lowAg = ag < 10;
      out.innerHTML = 'Silver makes the ends grow <strong>' + r.toFixed(1) + '×</strong> faster than the sides. With ' + sd + ' µL of seeds, each rod gets its share of the gold and stops at <strong>' + Math.round(Lr) + ' × ' + Math.round(Wr) + ' nm</strong> (aspect ratio <strong>' + ar.toFixed(1) + '</strong>); its long-axis resonance is at <strong>' + Math.round(lres) + ' nm</strong>' + (lres > 750 ? ', in the near-infrared' : '') + '.' +
        (lowAg ? ' <em>With almost no silver, CTAB-capped seeds give mostly spheres and few rods.</em>' : '') +
        NOTE + 'Illustrative model: a spherocylinder grown from a 4 nm seed, with tip and side growth rates in a fixed ratio set by the silver, and gold shared equally among the seeds; optics from the spheroid model of Part 2 for rods in water, averaged over orientation. Real recipes reach aspect ratios of about 4.5 with silver alone; more silver beyond that point stops helping.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Hydrothermal ZnO rods: with and without a seed layer */
  FIG['fig-nano-zno'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var seedLayer = 1, hours = 3, temp = 90;
    choices(container, ['Bare substrate', 'ZnO seed layer'], seedLayer, function (i) { seedLayer = i; draw(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nano-zn-t', label: 'Growth time (h)', min: 0, max: 8, step: 0.25, value: hours, onChange: function (x) { hours = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-zn-T', label: 'Temperature (°C)', min: 60, max: 95, step: 1, value: temp, onChange: function (x) { temp = +x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'Cross-section of zinc oxide rods grown on a substrate'), svg = A.svg, fs = A.fs, W = A.W;
      var rate = 0.55 * Math.exp(-6000 * (1 / (temp + 273) - 1 / 363)), tau = 3 * Math.exp(4000 * (1 / (temp + 273) - 1 / 363));
      var Lum = rate * tau * (1 - Math.exp(-hours / tau)), dnm = 40 + 25 * (1 - Math.exp(-hours / tau)) + (seedLayer ? 0 : 60);
      var base = 196, top = 22, scale = (base - top) / 2.2;
      el('rect', { x: 0, y: base, width: W, height: 24, fill: '#94a3b8' }, svg);
      txt(svg, 10, base + 16, 'substrate', { anchor: 'start', size: fs(9), fill: '#fff' });
      if (seedLayer) el('rect', { x: 0, y: base - 3, width: W, height: 3, fill: '#0e7490' }, svg);
      var rnd = 11, rng = function () { rnd = (rnd * 9301 + 49297) % 233280; return rnd / 233280; };
      var hpx = Lum * scale, wpx = Math.max(3, dnm / 1000 * scale);
      if (seedLayer) {
        var pitch = Math.max(wpx * 1.6, 9);
        for (var x = 8; x < W - 8; x += pitch) {
          var hh = hpx * (0.85 + 0.3 * rng()), tilt = (rng() - 0.5) * 8;
          if (hh < 1) continue;
          el('rect', { x: x, y: base - 3 - hh, width: wpx, height: hh, fill: '#e2e8f0', stroke: '#64748b', 'stroke-width': 1, transform: 'rotate(' + tilt + ' ' + (x + wpx / 2) + ' ' + (base - 3) + ')' }, svg);
          el('polygon', { points: x + ',' + (base - 3 - hh) + ' ' + (x + wpx / 2) + ',' + (base - 3 - hh - wpx * 0.3) + ' ' + (x + wpx) + ',' + (base - 3 - hh), fill: '#cbd5e1', stroke: '#64748b', 'stroke-width': 1, transform: 'rotate(' + tilt + ' ' + (x + wpx / 2) + ' ' + (base - 3) + ')' }, svg);
        }
      } else {
        var nc = Math.max(3, Math.floor(W / 120));
        for (var k = 0; k < nc; k++) {
          var cx = (k + 0.5) * W / nc + (rng() - 0.5) * 40;
          for (var j = 0; j < 7; j++) {
            var ang = -90 + (j - 3) * 24 + (rng() - 0.5) * 10, hh2 = hpx * (0.6 + 0.5 * rng());
            if (hh2 < 1) continue;
            el('rect', { x: cx - wpx / 2, y: base - hh2, width: wpx, height: hh2, fill: '#e2e8f0', stroke: '#64748b', 'stroke-width': 1, transform: 'rotate(' + (ang + 90) + ' ' + cx + ' ' + base + ')' }, svg);
          }
        }
      }
      var sbar = scale * 0.5;
      el('line', { x1: W - 20 - sbar, y1: 16, x2: W - 20, y2: 16, stroke: c.ink, 'stroke-width': 2 }, svg);
      txt(svg, W - 20 - sbar / 2, 30, '500 nm', { size: fs(9), fill: c.muted });
      out.innerHTML = (seedLayer ? '<strong>With a seed layer:</strong> a dense forest of rods standing almost upright, each growing from a seed crystal whose c-axis points up. ' : '<strong>Bare substrate:</strong> few nucleation sites, so sparse, tilted clusters (“flowers”) of thicker rods, and much of the zinc oxide precipitates in the solution instead. ') +
        'After ' + hours + ' h at ' + temp + ' °C the rods are about <strong>' + (Lum * 1000 < 1000 ? Math.round(Lum * 1000) + ' nm' : Lum.toFixed(1) + ' µm') + '</strong> long and ' + Math.round(dnm) + ' nm wide' + (hours > 2 * tau ? '; growth has nearly stopped because the solution is used up' : '') + '.' +
        NOTE + 'Illustrative model of 25 mM zinc nitrate with hexamethylenetetramine: growth rate rising with temperature and slowing as the precursors are consumed, calibrated to typical reports of about a micrometre in a few hours at 90 °C. Real lengths depend strongly on concentration, pH and how often the solution is refreshed.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Vapour–liquid–solid growth: the Au–Si phase diagram and a growing wire */
  FIG['fig-nano-vls'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var t = 0;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nano-vls-t', label: 'Process stage', min: 0, max: 100, step: 1, value: t, onChange: function (x) { t = +x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    var XE = 18.6, TE = 363, TG = 450;
    function liqL(x) { return 1064 - (1064 - TE) * Math.pow(x / XE, 1.2); }
    function liqR(x) { return TE + (1414 - TE) * Math.pow((x - XE) / (100 - XE), 0.7); }
    var xMelt = XE * Math.pow((1064 - TG) / (1064 - TE), 1 / 1.2), xSat = XE + (100 - XE) * Math.pow((TG - TE) / (1414 - TE), 1 / 0.7);
    function state(tt) {
      if (tt <= 15) return { x: 0, T: 25 + (TG - 25) * tt / 15, liquid: false, len: 0, stage: 0 };
      if (tt <= 35) return { x: xMelt * (tt - 15) / 20, T: TG, liquid: tt > 33, len: 0, stage: 1 };
      if (tt <= 45) return { x: xMelt + (xSat + 1.5 - xMelt) * (tt - 35) / 10, T: TG, liquid: true, len: 0, stage: 2 };
      if (tt <= 88) return { x: xSat + 1.5, T: TG, liquid: true, len: (tt - 45) / 43, stage: 3 };
      return { x: XE, T: TG - (TG - 200) * (tt - 88) / 12, liquid: false, len: 1, stage: 4, frozen: true };
    }
    var TEXT = [
      'A thin gold film or gold particles sit on a silicon wafer, which is heated in the reactor to about 450 °C. Gold alone melts at 1064 °C, so it is still solid.',
      'Silane gas (SiH₄) cracks on the gold surface and silicon dissolves into it. As the silicon content rises the alloy’s melting point drops, and at about ' + Math.round(xMelt) + '% silicon the particle melts, far below the melting point of either element.',
      'More silicon dissolves until the liquid holds more than it can at equilibrium: it is <em>supersaturated</em>. The point has crossed the right-hand liquidus line, beyond which solid silicon should come out.',
      'Silicon crystallises at the interface between the droplet and the wafer, layer by layer, and the droplet rides up on top of the growing crystal. Gas feeds the droplet from above while the wire grows from below: the wire’s diameter is set by the droplet’s.',
      'The reactor is cooled. Below the eutectic temperature, 363 °C, the droplet solidifies into a cap of gold and silicon on the tip of the wire, the signature of VLS growth.'
    ];
    function draw() {
      var c = C(), Wc = Math.max(300, Math.round(svgWrap.clientWidth || container.clientWidth || 700)), narrow = Wc < 600, H = narrow ? 520 : 260;
      var A = newSVG(svgWrap, container, H, 'The gold–silicon phase diagram with the state of the catalyst droplet, and a sketch of a growing nanowire'), svg = A.svg, fs = A.fs, W = A.W;
      var S = state(t), lw = narrow ? W : W * 0.56;
      var g1 = el('g', {}, svg);
      var F = frame(g1, c, fs, { L: 48, R: lw - 14, T: 14, B: 222, x0: 0, x1: 100, y0: 0, y1: 1450, xt: [[0, 'Au'], [20, '20'], [40, '40'], [60, '60'], [80, '80'], [100, 'Si']], yt: [[0, '0'], [363, '363'], [700, '700'], [1064, '1064'], [1414, '1414']], xl: 'silicon content (atom %)', yl: 'temperature (°C)' });
      var pl = [], pr = [];
      for (var x = 0; x <= XE + 1e-9; x += 0.5) pl.push([F.X(x), F.Y(liqL(x))]);
      for (var x2 = XE; x2 <= 100.0001; x2 += 1) pr.push([F.X(x2), F.Y(liqR(x2))]);
      var area = pl.concat(pr.slice(1)).concat([[F.X(100), F.Y(1450)], [F.X(0), F.Y(1450)]]);
      el('polygon', { points: area.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: BLUE, 'fill-opacity': 0.08 }, g1);
      line(g1, pl, BLUE, 2); line(g1, pr, BLUE, 2);
      el('line', { x1: F.X(0), y1: F.Y(TE), x2: F.X(100), y2: F.Y(TE), stroke: c.muted, 'stroke-width': 1.2 }, g1);
      txt(g1, F.X(55), F.Y(1250), 'liquid', { size: fs(10), fill: BLUE });
      txt(g1, F.X(60), F.Y(200), 'solid Au + solid Si', { size: fs(9), fill: c.muted });
      txt(g1, F.X(50), F.Y(560), 'liquid + solid Si', { size: fs(9), fill: c.muted });
      txt(g1, F.X(XE) + 4, F.Y(TE) + 13, 'eutectic', { anchor: 'start', size: fs(8.5), fill: c.muted });
      el('line', { x1: F.X(0), y1: F.Y(TG), x2: F.X(100), y2: F.Y(TG), stroke: AMBER, 'stroke-dasharray': '4 4' }, g1);
      txt(g1, F.X(99), F.Y(TG) - 5, 'growth at 450 °C', { anchor: 'end', size: fs(8.5), fill: AMBER });
      el('circle', { cx: F.X(S.x), cy: F.Y(S.T), r: 7, fill: S.liquid ? BLUE : GOLD, stroke: c.surface, 'stroke-width': 2 }, g1);
      /* right: droplet and wire */
      var g2 = el('g', { transform: narrow ? 'translate(0,262)' : 'translate(' + Math.round(lw) + ',0)' }, svg), rw = narrow ? W : W - lw;
      var gx = rw / 2, gy = 222, wr = 22, maxL = 150, Lw = S.len * maxL;
      el('rect', { x: 10, y: gy, width: rw - 20, height: 20, fill: '#64748b' }, g2);
      txt(g2, 18, gy + 14, 'Si wafer', { anchor: 'start', size: fs(9), fill: '#fff' });
      if (Lw > 0) el('rect', { x: gx - wr, y: gy - Lw, width: 2 * wr, height: Lw, fill: '#94a3b8', stroke: '#475569', 'stroke-width': 1 }, g2);
      var dy = gy - Lw, drop = S.liquid ? '#d4a017' : (S.frozen ? '#a3895a' : GOLD);
      if (S.stage === 0) el('rect', { x: gx - wr, y: dy - 14, width: 2 * wr, height: 14, rx: 4, fill: drop, stroke: '#8a6d12' }, g2);
      else el('path', { d: 'M' + (gx - wr) + ',' + dy + ' A' + (wr * 1.15) + ',' + (wr * 1.15) + ' 0 1 1 ' + (gx + wr) + ',' + dy + ' Z', fill: drop, stroke: '#8a6d12', 'stroke-width': 1.2 }, g2);
      if (S.stage >= 1 && S.stage <= 3) {
        for (var k = 0; k < 4; k++) {
          var ax = gx - 30 + k * 20, ay = dy - 70 + ((t * 3 + k * 9) % 20);
          txt(g2, ax, ay, 'SiH₄', { size: fs(8.5), fill: c.muted });
          el('line', { x1: ax, y1: ay + 4, x2: ax, y2: ay + 14, stroke: c.faint, 'stroke-width': 1 }, g2);
        }
      }
      if (S.stage === 3) txt(g2, gx + wr + 8, gy - Lw / 2, 'Si crystal', { anchor: 'start', size: fs(9), fill: c.ink2 });
      txt(g2, gx + wr + 8, dy - 18, S.liquid ? 'Au–Si droplet' : S.frozen ? 'frozen Au–Si cap' : 'solid gold', { anchor: 'start', size: fs(9), fill: c.ink2 });
      out.innerHTML = '<strong>' + ['Heat the gold', 'Silicon dissolves', 'Supersaturation', 'The wire grows', 'Cool down'][S.stage] + '</strong> (' + Math.round(S.T) + ' °C, ' + Math.round(S.x) + '% Si). ' + TEXT[S.stage] +
        NOTE + 'Simplified phase diagram: the eutectic point (363 °C, 18.6% Si) and melting points are real, but the liquidus lines are drawn as smooth curves.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Anodic aluminium oxide templates */
  FIG['fig-nano-aao'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var EL = [['Sulfuric acid', 25, 15, 30], ['Oxalic acid', 40, 30, 60], ['Phosphoric acid', 195, 120, 200]], ei = 1, V = 40, P = 10, plate = 50;
    var ctr;
    choices(container, EL.map(function (e) { return e[0]; }), ei, function (i) { ei = i; V = EL[i][1]; build(); draw(); });
    var svgWrap = div('', container);
    var ctrWrap = div('', container);
    var out = div('', container); out.style.cssText = READ_CSS;
    function build() {
      ctrWrap.innerHTML = '';
      ctr = div('fig-controls', ctrWrap);
      FIG.slider(ctr, { id: 'nano-aao-v' + ei, label: 'Anodising voltage (V)', min: EL[ei][2], max: EL[ei][3], step: 1, value: V, onChange: function (x) { V = +x; draw(); } });
      FIG.slider(ctr, { id: 'nano-aao-p' + ei, label: 'Porosity after pore widening (%)', min: 10, max: 40, step: 1, value: P, onChange: function (x) { P = +x; draw(); } });
      FIG.slider(ctr, { id: 'nano-aao-pl' + ei, label: 'Pores filled with gold (%)', min: 0, max: 100, step: 2, value: plate, onChange: function (x) { plate = +x; draw(); } });
    }
    function draw() {
      var c = C(), Wc = Math.max(300, Math.round(svgWrap.clientWidth || container.clientWidth || 700)), narrow = Wc < 600, H = narrow ? 460 : 240;
      var A = newSVG(svgWrap, container, H, 'Top view of the hexagonal pore array of anodic alumina, and a cross-section with gold rods plated into the pores'), svg = A.svg, fs = A.fs, W = A.W;
      var D = 2.5 * V, d = D * Math.sqrt(2 * Math.sqrt(3) * P / 100 / Math.PI), dens = 2 / (Math.sqrt(3) * D * D) * 1e14, depth = 400, Lrod = depth * plate / 100;
      var ordered = Math.abs(V - EL[ei][1]) <= 0.1 * EL[ei][1];
      var lw = narrow ? W : W * 0.5, pw = lw - 20, ph = 200;
      var g1 = el('g', {}, svg);
      var view = 6 * D, sc = Math.min(pw, ph) / view;
      var clip = el('clipPath', { id: 'nano-aao-clip' }, el('defs', {}, svg));
      el('rect', { x: 10, y: 10, width: pw, height: ph, rx: 6 }, clip);
      var gc = el('g', { 'clip-path': 'url(#nano-aao-clip)' }, g1);
      el('rect', { x: 10, y: 10, width: pw, height: ph, fill: '#e5e7eb' }, gc);
      var rnd = 5, rng = function () { rnd = (rnd * 9301 + 49297) % 233280; return rnd / 233280; };
      var a1 = D * sc, rows = Math.ceil(ph / (a1 * 0.866)) + 2, cols = Math.ceil(pw / a1) + 2;
      for (var i = -1; i < rows; i++) for (var j = -1; j < cols; j++) {
        var jx = ordered ? 0 : (rng() - 0.5) * a1 * 0.45, jy = ordered ? 0 : (rng() - 0.5) * a1 * 0.45, rr = d * sc / 2 * (ordered ? 1 : 0.75 + 0.5 * rng());
        el('circle', { cx: 10 + j * a1 + (i % 2 ? a1 / 2 : 0) + jx, cy: 10 + i * a1 * 0.866 + jy, r: rr, fill: plate > 0 ? GOLD : '#374151', 'fill-opacity': plate > 0 ? 0.9 : 1 }, gc);
      }
      var sbn = D >= 200 ? 500 : D >= 80 ? 200 : 100, sbp = sbn * sc;
      el('rect', { x: 18, y: ph - 8, width: sbp + 12, height: 16, rx: 3, fill: 'rgba(255,255,255,0.85)' }, g1);
      el('line', { x1: 24, y1: ph, x2: 24 + sbp, y2: ph, stroke: '#111', 'stroke-width': 2 }, g1);
      txt(g1, 10 + pw / 2, ph + 26, 'top view (' + sbn + ' nm bar)' + (ordered ? '' : ': away from the self-ordering voltage'), { size: fs(9), fill: c.muted });
      /* cross-section */
      var g2 = el('g', { transform: narrow ? 'translate(0,240)' : 'translate(' + Math.round(lw) + ',0)' }, svg), rw = narrow ? W : W - lw;
      var x0 = 16, x1 = rw - 16, yT = 18, yB = 190, n = 7, cell = (x1 - x0) / n, poreW = cell * Math.sqrt(P / 100 * 2 * Math.sqrt(3) / Math.PI);
      el('rect', { x: x0, y: yT, width: x1 - x0, height: yB - yT, fill: '#e5e7eb', stroke: c.border }, g2);
      el('rect', { x: x0, y: yB, width: x1 - x0, height: 14, fill: '#9ca3af' }, g2);
      txt(g2, x0 + 6, yB + 11, 'gold electrode', { anchor: 'start', size: fs(8.5), fill: '#fff' });
      for (var k = 0; k < n; k++) {
        var px = x0 + (k + 0.5) * cell - poreW / 2;
        el('rect', { x: px, y: yT, width: poreW, height: yB - yT, fill: '#374151' }, g2);
        var hp = (yB - yT) * plate / 100;
        if (hp > 0) el('rect', { x: px, y: yB - hp, width: poreW, height: hp, fill: GOLD }, g2);
      }
      txt(g2, (x0 + x1) / 2, yB + 32, 'cross-section, 400 nm thick membrane', { size: fs(9), fill: c.muted });
      out.innerHTML = '<strong>' + EL[ei][0] + ' at ' + V + ' V:</strong> pores ' + Math.round(D) + ' nm apart (about 2.5 nm per volt), <strong>' + Math.round(d) + ' nm</strong> across at ' + P + '% porosity, about <strong>' + (dens / 1e10).toFixed(dens < 1e10 ? 2 : 1) + ' × 10¹⁰</strong> pores per cm². ' +
        (plate > 0 ? 'Gold rods ' + Math.round(Lrod) + ' nm long: aspect ratio <strong>' + (Lrod / d).toFixed(1) + '</strong>. ' : '') +
        (ordered ? 'Near the self-ordering voltage for this acid, the pores form a regular honeycomb.' : 'Away from the self-ordering voltage the pores still form, but their arrangement is disordered.') +
        NOTE + 'Self-ordering voltages: about 25 V in sulfuric, 40 V in oxalic and 195 V in phosphoric acid. Ordered films grow with about 10% porosity; a dilute phosphoric acid etch then widens the pores.</span>';
    }
    build();
    draw();
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-nano3'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Why does adding seeds give particles of more equal size?', options: ['Seeds are magnetic', 'They separate nucleation from growth, so all particles start growing at once', 'They make the solution colder', 'They remove the surfactant'], answer: 1, explanation: 'Monomer is consumed by the seeds before new nuclei can form, as in LaMer’s burst-nucleation picture.' },
      { question: 'In the seed-mediated recipe, ascorbic acid…', options: ['Reduces gold(III) to gold(I), but cannot make metal without a gold surface', 'Makes the seeds', 'Dissolves the rods', 'Removes CTAB'], answer: 0, explanation: 'The last step, gold(I) to gold(0), is catalysed by the seeds, so gold deposits only on them.' },
      { question: 'Increasing the silver nitrate (up to a point) mainly…', options: ['Makes the rods silver', 'Increases the aspect ratio and red-shifts the long-axis resonance', 'Makes the rods spherical', 'Stops all growth'], answer: 1, explanation: 'Silver slows the side facets more than the ends.' },
      { question: 'Adding more seed solution to the same growth solution gives…', options: ['Larger rods', 'Smaller rods, because the gold is shared among more seeds', 'No rods', 'Silver rods'], answer: 1, explanation: 'The total gold is fixed, so more seeds means less gold per rod.' },
      { question: 'Why are gold nanorod solutions kept above about 25 °C?', options: ['Gold melts below that', 'CTAB crystallises out of the solution below its Krafft temperature', 'Ascorbic acid freezes', 'The rods dissolve'], answer: 1, explanation: 'Concentrated CTAB turns cloudy and crystallises when cooled.' },
      { question: 'The cytotoxicity of as-made gold nanorods comes mainly from…', options: ['The gold', 'Free CTAB', 'The silver', 'Their colour'], answer: 1, explanation: 'Washing and replacing CTAB, for example with PEG, removes most of the toxicity.' },
      { question: 'Why do hydrothermal ZnO rods grow along their c-axis?', options: ['Gravity', 'The polar (0001) face of wurtzite grows fastest', 'The template forces it', 'A gold catalyst'], answer: 1, explanation: 'ZnO’s crystal structure is anisotropic, and the polar end faces have the highest surface energy.' },
      { question: 'What does a ZnO seed layer do?', options: ['Provides aligned nucleation sites so rods grow densely and upright', 'Makes the rods thicker', 'Turns rods into tubes', 'Stops growth'], answer: 0, explanation: 'Without it, rods nucleate sparsely and in random directions.' },
      { question: 'In VLS growth of silicon nanowires from gold, the droplet melts at about 450 °C because…', options: ['Gold melts at 450 °C', 'Dissolved silicon lowers the melting point towards the 363 °C eutectic', 'The silane is hot', 'The wafer is molten'], answer: 1, explanation: 'A gold–silicon alloy melts far below either element.' },
      { question: 'In anodic alumina, the spacing between pores is set mainly by…', options: ['The anodising voltage, about 2.5 nm per volt', 'The thickness of the aluminium', 'The colour of the acid', 'The gold electrode'], answer: 0, explanation: 'Oxalic acid at 40 V gives pores about 100 nm apart.' }
    ]);
  };

})();
