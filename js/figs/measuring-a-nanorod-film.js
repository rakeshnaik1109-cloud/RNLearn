/* ==========================================================================
   RNLearn — Measuring a Nanorod Film, and What Comes Next
   (Forests of Light, Part 12)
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
  var NANO_PART = 12;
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

  FIG['fig-nano12-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Microscopy', color: BLUE },
      { name: 'Optical and structural probes', color: AMBER },
      { name: 'Simulation and analysis', color: PURPLE }
    ], [
      { year: '1889', icon: '🔄', era: 1, sec: 5, title: 'Ellipsometry', text: 'Paul Drude uses the change in polarisation on reflection to measure very thin films on metals.' },
      { year: '1918', icon: '📐', era: 1, sec: 5, title: 'The Scherrer equation', text: 'Paul Scherrer relates the broadening of X-ray diffraction peaks to the size of the crystals.' },
      { year: '1931', icon: '🔬', era: 0, sec: 3, title: 'The electron microscope', text: 'Max Knoll and Ernst Ruska build the first transmission electron microscope.' },
      { year: '1938', icon: '🧽', era: 1, sec: 5, title: 'Surface area from gas', text: 'Stephen Brunauer, Paul Emmett and Edward Teller relate gas adsorption to surface area: the BET method.' },
      { year: '1960s', icon: '🖥️', era: 0, sec: 3, title: 'Commercial SEMs', text: 'Scanning electron microscopes, developed by Charles Oatley’s group in Cambridge, go on sale in 1965.' },
      { year: '1966', icon: '🧮', era: 2, sec: 6, title: 'FDTD', text: 'Kane Yee publishes the finite-difference time-domain scheme for solving Maxwell’s equations.' },
      { year: '1986', icon: '📍', era: 0, sec: 3, title: 'Atomic force microscopy', text: 'Gerd Binnig, Calvin Quate and Christoph Gerber invent the atomic force microscope.' },
      { year: '2012', icon: '🖼️', era: 2, sec: 3, title: 'Open image analysis', text: 'Fiji and ImageJ make open, scriptable image analysis standard in microscopy.' },
      { year: '2018', icon: '🤖', era: 2, sec: 8, title: 'Learning to design', text: 'Neural networks are trained to design nanophotonic structures from a target spectrum.' }
    ]);
  };

  function rng12(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function gauss12(R) { var u = 1 - R(), v = R(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

  /* Image analysis of a synthetic top-view SEM image */
  FIG['fig-nano-sem'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var thr = 0.45, blur = 2, noise = 0.12, N = 160, nmpx = 6.25;
    var row = div('', container); row.style.cssText = 'display:flex;gap:12px;flex-wrap:wrap;justify-content:center;';
    function panel(label) {
      var w = div('', row); w.style.cssText = 'flex:1 1 220px;max-width:340px;text-align:center;font-family:var(--font-sans);font-size:0.8rem;color:var(--ink-muted);';
      var cv = document.createElement('canvas'); cv.width = N; cv.height = N; cv.style.cssText = 'width:100%;image-rendering:pixelated;border-radius:6px;display:block;';
      cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', label); w.appendChild(cv); div('', w, label); return cv.getContext('2d');
    }
    var c1 = panel('simulated top-view SEM image (1 µm × 1 µm)'), c2 = panel('pixels above the threshold');
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nano-sem-t', label: 'Threshold (fraction of full brightness)', min: 0.1, max: 0.9, step: 0.01, value: thr, onChange: function (x) { thr = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-sem-b', label: 'Blur (pixels)', min: 0, max: 4, step: 1, value: blur, onChange: function (x) { blur = +x; build(); draw(); } });
    FIG.slider(ctr, { id: 'nano-sem-n', label: 'Noise', min: 0, max: 0.35, step: 0.01, value: noise, onChange: function (x) { noise = +x; build(); draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    /* rods */
    var R = rng12(3), rods = [], mask = new Uint8Array(N * N);
    for (var tries = 0; tries < 4000 && rods.length < 150; tries++) {
      var d = 60 * Math.exp(0.2 * gauss12(R)) / nmpx, x = R() * N, y = R() * N, ok = true;
      for (var k = 0; k < rods.length; k++) { var dx = rods[k][0] - x, dy = rods[k][1] - y; if (dx * dx + dy * dy < Math.pow((rods[k][2] + d) / 2 + 2, 2)) { ok = false; break; } }
      if (ok) rods.push([x, y, d]);
    }
    var trueD = rods.reduce(function (a, r) { return a + r[2]; }, 0) / rods.length * nmpx;
    var base = new Float32Array(N * N);
    for (var p = 0; p < N * N; p++) base[p] = 0.12;
    rods.forEach(function (r) {
      var rr = r[2] / 2;
      for (var yy = Math.floor(r[1] - rr - 1); yy <= r[1] + rr + 1; yy++) for (var xx = Math.floor(r[0] - rr - 1); xx <= r[0] + rr + 1; xx++) {
        if (xx < 0 || yy < 0 || xx >= N || yy >= N) continue;
        var dist = Math.sqrt(Math.pow(xx + 0.5 - r[0], 2) + Math.pow(yy + 0.5 - r[1], 2));
        if (dist <= rr) { mask[yy * N + xx] = 1; base[yy * N + xx] = 0.55 + 0.4 * Math.pow(dist / rr, 6); }
      }
    });
    var trueA = mask.reduce(function (a, b) { return a + b; }, 0) / (N * N);
    var img = new Float32Array(N * N);
    function build() {
      var a = Float32Array.from(base), b = new Float32Array(N * N), Rn = rng12(9);
      for (var pass = 0; pass < blur; pass++) {
        for (var y2 = 0; y2 < N; y2++) for (var x2 = 0; x2 < N; x2++) { var s = 0, n = 0; for (var dy2 = -1; dy2 <= 1; dy2++) for (var dx2 = -1; dx2 <= 1; dx2++) { var X = x2 + dx2, Y = y2 + dy2; if (X >= 0 && Y >= 0 && X < N && Y < N) { s += a[Y * N + X]; n++; } } b[y2 * N + x2] = s / n; }
        var t = a; a = b; b = t;
      }
      for (var q = 0; q < N * N; q++) img[q] = Math.max(0, Math.min(1, a[q] + noise * gauss12(Rn)));
    }
    function draw() {
      var d1 = c1.createImageData(N, N), d2 = c2.createImageData(N, N), bin = new Uint8Array(N * N), cnt = 0;
      for (var q = 0; q < N * N; q++) {
        var v = Math.round(img[q] * 255); d1.data[4 * q] = d1.data[4 * q + 1] = d1.data[4 * q + 2] = v; d1.data[4 * q + 3] = 255;
        var on = img[q] >= thr; bin[q] = on ? 1 : 0; if (on) cnt++;
        var tr = mask[q];
        d2.data[4 * q] = on ? (tr ? 37 : 220) : (tr ? 120 : 30); d2.data[4 * q + 1] = on ? (tr ? 99 : 38) : (tr ? 120 : 30); d2.data[4 * q + 2] = on ? (tr ? 235 : 38) : (tr ? 140 : 40); d2.data[4 * q + 3] = 255;
      }
      c1.putImageData(d1, 0, 0); c2.putImageData(d2, 0, 0);
      /* connected components */
      var lab = new Int32Array(N * N), comps = [], stack = [];
      for (var s0 = 0; s0 < N * N; s0++) {
        if (!bin[s0] || lab[s0]) continue;
        var area = 0; stack.push(s0); lab[s0] = comps.length + 1;
        while (stack.length) { var u = stack.pop(), ux = u % N, uy = (u - ux) / N; area++; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (o) { var X = ux + o[0], Y = uy + o[1]; if (X >= 0 && Y >= 0 && X < N && Y < N) { var w = Y * N + X; if (bin[w] && !lab[w]) { lab[w] = comps.length + 1; stack.push(w); } } }); }
        comps.push(area);
      }
      var big = comps.filter(function (a) { return a >= 6; }), mD = big.length ? big.reduce(function (a, b) { return a + 2 * Math.sqrt(b / Math.PI); }, 0) / big.length * nmpx : 0;
      var mA = cnt / (N * N);
      out.innerHTML = 'Pixels above the threshold cover <strong>' + (100 * mA).toFixed(1) + '%</strong> of the image; the rods really cover ' + (100 * trueA).toFixed(1) + '%. The analysis finds <strong>' + big.length + '</strong> particles (really ' + rods.length + ') with a mean diameter of <strong>' + mD.toFixed(0) + ' nm</strong> (really ' + trueD.toFixed(0) + ' nm).' +
        (big.length > rods.length * 1.3 ? ' Noise is being counted as particles: smooth the image or raise the threshold.' : big.length < rods.length * 0.7 ? ' Touching rods merge into one particle, or faint rods are lost.' : '') +
        NOTE + 'Right panel: blue = rod pixels found, red = background counted as rod, grey = rod pixels missed. Rods are drawn with the bright edges typical of secondary-electron images. Choosing the threshold by eye can move the answer by several per cent; state the method and keep it fixed across samples.</span>';
    }
    build(); draw();
  };

  /* How many rods to measure */
  FIG['fig-nano-sample'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var cv = 20, n = 30;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nano-sm-c', label: 'Spread of diameters (coefficient of variation, %)', min: 3, max: 50, step: 1, value: cv, onChange: function (x) { cv = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-sm-n', label: 'Number of rods measured', min: 5, max: 500, step: 5, value: n, onChange: function (x) { n = +x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), R = rng12(21), mu = 80, sd = mu * cv / 100, xs = [];
      for (var i = 0; i < n; i++) xs.push(Math.max(1, mu + sd * gauss12(R)));
      var m = xs.reduce(function (a, b) { return a + b; }, 0) / n, s = Math.sqrt(xs.reduce(function (a, b) { return a + (b - m) * (b - m); }, 0) / (n - 1)), se = s / Math.sqrt(n), t = n < 30 ? 2.05 + 4 / n : 1.96;
      var A = newSVG(svgWrap, container, 240, 'Histogram of measured rod diameters with the mean and its 95% confidence interval'), svg = A.svg, fs = A.fs, W = A.W;
      var nb = 24, lo = 0, hi = 160, bins = []; for (var b = 0; b < nb; b++) bins.push(0);
      xs.forEach(function (x) { var k = Math.floor((x - lo) / (hi - lo) * nb); if (k >= 0 && k < nb) bins[k]++; });
      var bm = Math.max.apply(null, bins);
      var F = frame(svg, c, fs, { L: 44, R: W - 16, T: 30, B: 196, x0: lo, x1: hi, y0: 0, y1: bm * 1.1, xt: [[0, '0'], [40, '40'], [80, '80'], [120, '120'], [160, '160']], yt: [[0, '0'], [bm, String(bm)]], xl: 'measured diameter (nm)', yl: 'rods' });
      bins.forEach(function (v, k) { el('rect', { x: F.X(lo + k * (hi - lo) / nb) + 1, y: F.Y(v), width: F.X((hi - lo) / nb) - F.X(0) - 2, height: F.Y(0) - F.Y(v), fill: TEAL, opacity: 0.75 }, svg); });
      el('rect', { x: F.X(m - t * se), y: 16, width: Math.max(2, F.X(m + t * se) - F.X(m - t * se)), height: 10, rx: 3, fill: AMBER }, svg);
      el('line', { x1: F.X(m), y1: 12, x2: F.X(m), y2: 196, stroke: AMBER, 'stroke-width': 2 }, svg);
      el('line', { x1: F.X(mu), y1: 30, x2: F.X(mu), y2: 196, stroke: c.ink2, 'stroke-dasharray': '4 3' }, svg);
      txt(svg, F.X(m + t * se) + 6, 25, 'mean ± 95% interval', { anchor: 'start', size: fs(9.5), fill: AMBER, weight: 600 });
      var need = Math.ceil(Math.pow(1.96 * cv / 2, 2));
      out.innerHTML = 'From ' + n + ' rods: mean <strong>' + m.toFixed(1) + ' nm</strong> ± ' + (t * se).toFixed(1) + ' nm (95% confidence), standard deviation ' + s.toFixed(1) + ' nm. The true mean is 80 nm (dashed). To know the mean within ±2% with this spread you need about <strong>' + need + '</strong> rods; to know the spread itself well takes more.' +
        NOTE + 'Simulated normal distribution of diameters. Real distributions are often skewed, and rods must be chosen without bias: measure every rod in a randomly placed area, not the clearest ones.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Porosity from mass and from refractive index */
  FIG['fig-nano-porosity'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var MATS = [['SiO₂', 1.46, 2.2], ['TiO₂', 2.3, 3.9], ['MgF₂', 1.38, 3.15]], mi = 0, d = 500, mass = 55, n = 1.23;
    var r1 = div('', container); r1.style.cssText = ROW_CSS;
    choices(r1, MATS.map(function (m) { return m[0]; }), mi, function (i) { mi = i; draw(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nano-po-d', label: 'Film thickness from SEM (nm)', min: 100, max: 2000, step: 10, value: d, onChange: function (x) { d = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-po-m', label: 'Areal mass from quartz monitor (µg/cm²)', min: 5, max: 500, step: 1, value: mass, onChange: function (x) { mass = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-po-n', label: 'Effective index from ellipsometry', min: 1.02, max: 2.3, step: 0.005, value: n, onChange: function (x) { n = +x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function fromIndex(ns, ne) {
      var es = ns * ns, e = ne * ne;
      if (e >= es) return 0; if (e <= 1) return 1;
      var A = (es - e) / (e + (es - e) / 3), B = (1 - e) / (e + (1 - e) / 3), f = -B / (A - B);
      return 1 - f;
    }
    function draw() {
      var c = C(), m = MATS[mi], pm = 1 - mass * 1e-6 / (m[2] * d * 1e-7), po = fromIndex(m[1], n);
      var A = newSVG(svgWrap, container, 130, 'Porosity of a film from its mass and from its refractive index'), svg = A.svg, fs = A.fs, W = A.W;
      var F = frame(svg, c, fs, { L: 130, R: W - 30, T: 10, B: 94, x0: 0, x1: 100, y0: 0, y1: 1, xt: [[0, '0'], [25, '25'], [50, '50'], [75, '75'], [100, '100%']], yt: [], xl: 'porosity' });
      [[pm, 'from mass', BLUE, 0.72], [po, 'from index', AMBER, 0.28]].forEach(function (b) {
        var v = Math.max(0, Math.min(1, b[0])) * 100;
        txt(svg, 122, F.Y(b[3]) + 4, b[1], { anchor: 'end', size: fs(10), fill: c.ink2 });
        el('rect', { x: F.X(0), y: F.Y(b[3]) - 10, width: Math.max(1, F.X(v) - F.X(0)), height: 20, rx: 4, fill: b[2], opacity: 0.85 }, svg);
        txt(svg, F.X(v) + 5, F.Y(b[3]) + 4, (b[0] < 0 ? '< 0 (!)' : (100 * b[0]).toFixed(0) + '%'), { anchor: 'start', size: fs(10), fill: c.ink, weight: 600 });
      });
      var diff = Math.abs(pm - po) * 100;
      out.innerHTML = 'Mass and thickness give a porosity of <strong>' + (100 * pm).toFixed(0) + '%</strong> (density ' + (mass * 1e-6 / (d * 1e-7)).toFixed(2) + ' g/cm³ against ' + m[2] + ' g/cm³ for dense ' + m[0] + '). The effective index gives <strong>' + (100 * po).toFixed(0) + '%</strong> (Bruggeman, spherical pores).' +
        (pm < 0 ? ' A negative porosity means the thickness or mass is wrong: check the tooling factor of the quartz monitor (Part 4).' : diff > 8 ? ' The two disagree by ' + diff.toFixed(0) + ' points. Water in the pores raises the index, anisotropy means the index depends on direction, and the columns themselves may be less dense than the bulk: each method has its own bias.' : ' The two agree within a few points: a good sign.') +
        NOTE + 'Porosity from mass = 1 − m/(ρd). Porosity from index by inverting the Bruggeman rule of Part 7 for air and the dense material. Bulk densities: SiO₂ 2.2, TiO₂ 3.9 (anatase), MgF₂ 3.15 g/cm³.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Scherrer analysis of an X-ray diffraction peak */
  FIG['fig-nano-xrd'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var tau = 20, inst = 0.08, tt = 34.4;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nano-xr-t', label: 'Crystallite size (nm)', min: 3, max: 200, step: 1, value: tau, onChange: function (x) { tau = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-xr-i', label: 'Instrumental width (° 2θ)', min: 0.02, max: 0.3, step: 0.01, value: inst, onChange: function (x) { inst = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-xr-a', label: 'Peak position 2θ (°)', min: 20, max: 80, step: 0.1, value: tt, onChange: function (x) { tt = +x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    var lam = 0.15406, K = 0.9;
    function draw() {
      var c = C(), th = tt / 2 * Math.PI / 180, bs = K * lam / (tau * Math.cos(th)) * 180 / Math.PI, bo = Math.sqrt(bs * bs + inst * inst);
      var span = Math.max(1, bo * 4), x0 = tt - span, x1 = tt + span;
      var A = newSVG(svgWrap, container, 230, 'Simulated X-ray diffraction peak broadened by crystallite size and by the instrument'), svg = A.svg, fs = A.fs, W = A.W;
      var F = frame(svg, c, fs, { L: 40, R: W - 16, T: 14, B: 186, x0: x0, x1: x1, y0: 0, y1: 1.1, xt: [[x0, x0.toFixed(1)], [tt, tt.toFixed(1)], [x1, x1.toFixed(1)]], yt: [[0, '0'], [1, '1']], xl: '2θ (degrees, Cu Kα)', yl: 'intensity' });
      function gp(x, w) { return Math.exp(-4 * Math.LN2 * Math.pow((x - tt) / w, 2)); }
      var pi = [], po = [];
      for (var x = x0; x <= x1; x += span / 150) { pi.push([F.X(x), F.Y(gp(x, inst))]); po.push([F.X(x), F.Y(gp(x, bo))]); }
      line(svg, pi, c.muted, 1.8, { 'stroke-dasharray': '5 4' });
      line(svg, po, BLUE, 2.6);
      el('line', { x1: F.X(tt - bo / 2), y1: F.Y(0.5), x2: F.X(tt + bo / 2), y2: F.Y(0.5), stroke: AMBER, 'stroke-width': 2 }, svg);
      txt(svg, F.X(tt + bo / 2) + 5, F.Y(0.5) + 4, 'FWHM ' + bo.toFixed(3) + '°', { anchor: 'start', size: fs(9.5), fill: AMBER, weight: 600 });
      var naive = K * lam / (bo * Math.PI / 180 * Math.cos(th));
      out.innerHTML = 'Crystals ' + tau + ' nm across broaden the peak by β = Kλ/(τ cos θ) = <strong>' + bs.toFixed(3) + '°</strong>; with the instrument, the measured width is <strong>' + bo.toFixed(3) + '°</strong>. Ignoring the instrument would give a size of <strong>' + naive.toFixed(1) + ' nm</strong> instead of ' + tau + ' nm (' + (100 * (1 - naive / tau)).toFixed(0) + '% too small).' + (naive < 0.8 * tau ? ' Above a few tens of nanometres the instrument dominates, and the Scherrer equation can no longer resolve the size.' : '') +
        NOTE + 'Gaussian peaks combined in quadrature, K = 0.9, Cu Kα (λ = 0.15406 nm). The dashed curve is the instrument alone. The default position, 34.4°, is the ZnO (002) peak, strong in c-axis-oriented nanorod films. Strain also broadens peaks; separating the two needs several peaks.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-nano12'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'A cross-sectional SEM image of a GLAD film is the best way to measure…', options: ['Crystallite size', 'Thickness and column tilt', 'Refractive index', 'Surface area'], answer: 1, explanation: 'Cleave the substrate and image the edge.' },
      { question: 'Choosing an image threshold by eye mainly affects…', options: ['The magnification', 'Measured area fraction, particle counts and sizes', 'The electron energy', 'Nothing'], answer: 1, explanation: 'State and fix the method, and test its sensitivity.' },
      { question: 'To halve the uncertainty of a mean diameter you must measure…', options: ['Twice as many rods', 'Four times as many rods', 'Half as many', 'The same number more carefully'], answer: 1, explanation: 'The standard error falls as 1/√N.' },
      { question: 'Ellipsometry measures…', options: ['The change in polarisation of reflected light, fitted with a model', 'Mass', 'Surface area by gas adsorption', 'Crystal structure directly'], answer: 0, explanation: 'Thickness and optical constants come out of the model fit.' },
      { question: 'The BET method measures…', options: ['Thickness', 'Specific surface area from gas adsorption', 'Refractive index', 'Strain'], answer: 1, explanation: 'Brunauer, Emmett and Teller, 1938.' },
      { question: 'The Scherrer equation relates peak broadening in X-ray diffraction to…', options: ['Film thickness', 'Crystallite size', 'Porosity', 'Tilt angle'], answer: 1, explanation: 'β = Kλ/(τ cos θ); instrumental broadening must be removed first.' },
      { question: 'An AFM image of a dense nanorod forest usually…', options: ['Shows the full rod length', 'Shows the tops, blurred by the shape of the tip', 'Shows crystal structure', 'Measures index'], answer: 1, explanation: 'The tip cannot reach between closely spaced rods.' },
      { question: 'When simulating a random nanorod array with periodic boundaries, you should…', options: ['Use the smallest unit cell possible', 'Use a supercell large enough that results stop changing', 'Avoid meshing', 'Ignore convergence'], answer: 1, explanation: 'Small cells impose artificial order and diffraction.' },
      { question: 'Porosity from mass and thickness and porosity from refractive index often differ because…', options: ['One is always wrong', 'Water in pores, anisotropy and column density bias them differently', 'Mass cannot be measured', 'They measure the same thing'], answer: 1, explanation: 'Cross-checking methods exposes those biases.' },
      { question: 'A good nanorod paper reports…', options: ['Only the best sample', 'Deposition parameters, statistics from many rods and samples, and analysis methods', 'Only SEM images', 'Only simulations'], answer: 1, explanation: 'So that others can reproduce it.' }
    ]);
  };

})();
