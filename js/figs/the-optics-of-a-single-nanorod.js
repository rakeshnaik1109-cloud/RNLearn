/* ==========================================================================
   RNLearn — The Optics of a Single Nanorod: Antennas, Hot Spots and Waveguides
   (Forests of Light, Part 2)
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
  var NANO_PART = 2;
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

  FIG['fig-nano2-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Theory', color: AMBER },
      { name: 'Measurement', color: BLUE },
      { name: 'Computation', color: GREEN }
    ], [
      { year: '1887', icon: '📡', era: 1, sec: 1, title: 'Hertz’s antenna', text: 'Heinrich Hertz makes and detects radio waves with metal rods and a spark gap: the first antennas.' },
      { year: '1900', icon: '⚡', era: 0, sec: 3, title: 'Drude’s free electrons', text: 'Paul Drude models a metal as a gas of free electrons, explaining its conductivity and why it reflects light.' },
      { year: '1904', icon: '🪟', era: 0, sec: 3, title: 'Colours in metal glasses', text: 'J. C. Maxwell Garnett explains the colours of glass containing metal particles with the first effective-medium theory.' },
      { year: '1908', icon: '🔴', era: 0, sec: 5, title: 'Mie’s exact solution', text: 'Gustav Mie solves Maxwell’s equations for a sphere of any size, including scattering and higher-order resonances.' },
      { year: '1912', icon: '🥚', era: 0, sec: 4, title: 'Gans’ spheroids', text: 'Richard Gans works out the polarisability of small ellipsoids: the depolarisation factor and the two resonances of a rod.' },
      { year: '1966', icon: '🧮', era: 2, sec: 9, title: 'Yee’s FDTD scheme', text: 'Kane Yee publishes a way to step Maxwell’s equations forward in time on a staggered grid, the basis of FDTD.' },
      { year: '1972', icon: '📏', era: 1, sec: 3, title: 'Optical constants of gold and silver', text: 'P. B. Johnson and R. W. Christy measure the permittivity of the noble metals; their tables are still used today.' },
      { year: '1973', icon: '✳️', era: 2, sec: 9, title: 'Discrete dipoles', text: 'Edward Purcell and Carlton Pennypacker compute scattering by interstellar grains of any shape by building them from dipoles.' },
      { year: '1983', icon: '📐', era: 0, sec: 5, title: 'Dynamic depolarisation', text: 'M. Meier and A. Wokaun add retardation and radiation damping to the dipole picture for larger particles.' },
      { year: '2002', icon: '🔬', era: 1, sec: 4, title: 'Narrow lines of single rods', text: 'Carsten Sönnichsen and colleagues measure single gold particles and find rods have much less plasmon damping than spheres.' },
      { year: '2005', icon: '🎯', era: 1, sec: 1, title: 'Optical antennas', text: 'Dieter Pohl’s group makes gold dipole antennas with nanometre gaps and shows they resonate with light.' },
      { year: '2007', icon: '〰️', era: 0, sec: 7, title: 'Effective wavelength scaling', text: 'Lukas Novotny shows that optical antennas respond to a shorter effective wavelength, explaining why they are so short.' },
      { year: '2012', icon: '⚛️', era: 1, sec: 11, title: 'Quantum limits of hot spots', text: 'Two experiments show electrons tunnelling across sub-nanometre gaps and capping the field enhancement.' }
    ]);
  };

  /* Graphical solution for the resonance */
  FIG['fig-nano-graphical'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var MED = [['Air', 1.0], ['Water', 1.333], ['Glass', 1.5]], mi = 1, metal = 'gold', axis = 0, ar = 3;
    choices(container, ['Gold', 'Silver'], 0, function (i) { metal = i === 0 ? 'gold' : 'silver'; draw(); });
    choices(container, MED.map(function (m) { return 'In ' + m[0].toLowerCase(); }), mi, function (i) { mi = i; draw(); });
    choices(container, ['Long axis', 'Short axis'], 0, function (i) { axis = i; draw(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nano-gr-ar', label: 'Aspect ratio', min: 1, max: 8, step: 0.1, value: ar, onChange: function (x) { ar = +x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), Wc = Math.max(300, Math.round(svgWrap.clientWidth || container.clientWidth || 700)), narrow = Wc < 600, H = narrow ? 520 : 280;
      var A = newSVG(svgWrap, container, H, 'Depolarisation factor against aspect ratio, and the metal permittivity with the resonance condition'), svg = A.svg, fs = A.fs, W = A.W;
      var m = METALS[metal], em = MED[mi][1] * MED[mi][1], Ls = depol(ar), L = Ls[axis], target = -em * (1 - L) / L;
      /* left panel */
      var g1 = el('g', {}, svg), lw = narrow ? W : W * 0.38;
      var F1 = frame(g1, c, fs, { L: 46, R: lw - 12, T: 14, B: 222, x0: 1, x1: 8, y0: 0, y1: 0.5, xt: [[1, '1'], [2, '2'], [4, '4'], [6, '6'], [8, '8']], yt: [[0, '0'], [0.1, '0.1'], [0.2, '0.2'], [1 / 3, '1/3'], [0.5, '0.5']], xl: 'aspect ratio', yl: 'depolarisation factor L' });
      var pa = [], pb = [];
      for (var r = 1; r <= 8.001; r += 0.05) { var d = depol(r); pa.push([F1.X(r), F1.Y(d[0])]); pb.push([F1.X(r), F1.Y(d[1])]); }
      line(g1, pa, AMBER, axis === 0 ? 3 : 1.5); line(g1, pb, TEAL, axis === 1 ? 3 : 1.5);
      txt(g1, F1.X(7.6), F1.Y(depol(7.6)[0]) - 8, 'along', { anchor: 'end', size: fs(9), fill: AMBER });
      txt(g1, F1.X(7.6), F1.Y(depol(7.6)[1]) - 8, 'across', { anchor: 'end', size: fs(9), fill: TEAL });
      el('circle', { cx: F1.X(ar), cy: F1.Y(L), r: 6, fill: axis === 0 ? AMBER : TEAL, stroke: c.surface, 'stroke-width': 2 }, g1);
      /* right panel */
      var g2 = el('g', { transform: narrow ? 'translate(0,262)' : 'translate(' + Math.round(lw) + ',0)' }, svg), rw = narrow ? W : W - lw;
      var ymin = Math.min(-10, Math.floor(target * 1.25 / 10) * 10), LMAX = 1400;
      var yt = []; var stp = ymin < -60 ? 20 : 10; for (var v = 0; v >= ymin; v -= stp) yt.push([v, String(v)]);
      var F2 = frame(g2, c, fs, { L: 50, R: rw - 12, T: 14, B: 222, x0: 350, x1: LMAX, y0: ymin, y1: 6, xt: [[400, '400'], [600, '600'], [800, '800'], [1000, '1000'], [1200, '1200']], yt: yt, xl: 'wavelength (nm)', yl: 'ε′ of the metal' });
      for (var vv = 380; vv < 750; vv += 5) el('rect', { x: F2.X(vv), y: 224, width: F2.X(vv + 5) - F2.X(vv) + 0.5, height: 4, fill: wlRGB(vv + 2.5) }, g2);
      var pe = [], lres = null, prev = null;
      for (var l = 350; l <= LMAX; l += 2) {
        var e = epsMetal(m, l)[0];
        if (e >= ymin) pe.push([F2.X(l), F2.Y(e)]);
        if (prev !== null && prev > target && e <= target && lres === null) lres = l - 2 + 2 * (prev - target) / (prev - e);
        prev = e;
      }
      line(g2, pe, metal === 'gold' ? '#b8860b' : '#64748b', 3);
      el('line', { x1: F2.X(350), y1: F2.Y(target), x2: F2.X(LMAX), y2: F2.Y(target), stroke: axis === 0 ? AMBER : TEAL, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, g2);
      txt(g2, F2.X(LMAX) - 4, F2.Y(target) - 6, '−ε_m(1−L)/L = ' + target.toFixed(1), { anchor: 'end', size: fs(9), fill: axis === 0 ? AMBER : TEAL });
      el('line', { x1: F2.X(350), y1: F2.Y(0), x2: F2.X(LMAX), y2: F2.Y(0), stroke: c.muted, 'stroke-width': 1 }, g2);
      if (lres) { el('line', { x1: F2.X(lres), y1: F2.Y(target), x2: F2.X(lres), y2: 222, stroke: c.ink2, 'stroke-dasharray': '2 3' }, g2); el('circle', { cx: F2.X(lres), cy: F2.Y(target), r: 6, fill: c.ink, stroke: c.surface, 'stroke-width': 2 }, g2); }
      out.innerHTML = 'Aspect ratio ' + ar.toFixed(1) + ', ' + (axis === 0 ? 'long' : 'short') + ' axis: <strong>L = ' + L.toFixed(3) + '</strong>, so resonance needs ε′ = ' + target.toFixed(1) + '. ' + (lres ? 'The ' + METALS[metal].name.toLowerCase() + ' curve crosses it at <strong>' + Math.round(lres) + ' nm</strong>' + (lres > 750 ? ', in the near-infrared.' : '.') : 'No crossing in this range.') +
        NOTE + 'The more negative the target, the longer the wavelength at which the metal reaches it. Same simplified permittivity as Part 1; the solid curve is its real part.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Absorption against scattering with the modified long-wavelength approximation */
  FIG['fig-nano-size'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var shape = 0, D = 40, AR = 3.5;
    var sliderWrap;
    choices(container, ['Gold sphere', 'Gold rod (aspect ratio 3.5)'], 0, function (i) { shape = i; D = i === 0 ? 40 : 20; buildSlider(); draw(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    var out = div('', container); out.style.cssText = READ_CSS;
    function buildSlider() {
      ctr.innerHTML = '';
      FIG.slider(ctr, shape === 0 ? { id: 'nano-sz-d', label: 'Diameter (nm)', min: 10, max: 100, step: 2, value: D, onChange: function (x) { D = +x; draw(); } } :
        { id: 'nano-sz-w', label: 'Rod width (nm); length is 3.5 times this', min: 6, max: 40, step: 1, value: D, onChange: function (x) { D = +x; draw(); } });
    }
    buildSlider();
    var NM = 1.333, EM = NM * NM;
    function calc() {
      var m = METALS.gold, b = D / 2, ar = shape === 0 ? 1 : AR, a = ar * b, V = 4 / 3 * Math.PI * a * b * b, L = depol(ar)[0], geo = Math.PI * a * b, res = [];
      for (var l = 400; l <= 1000; l += 2) {
        var e = epsMetal(m, l), k = 2 * Math.PI * NM / l;
        /* alpha = V/(4 pi) (e - em)/(em + L(e - em)), complex */
        var nr = e[0] - EM, ni = e[1], dr = EM + L * (e[0] - EM), di = L * e[1], dd = dr * dr + di * di;
        var ar_ = V / (4 * Math.PI) * (nr * dr + ni * di) / dd, ai = V / (4 * Math.PI) * (ni * dr - nr * di) / dd;
        /* MLWA: alpha / (1 - k^2 alpha / a - (2i/3) k^3 alpha) */
        var qr = 1 - k * k * ar_ / a + (2 / 3) * k * k * k * ai, qi = -k * k * ai / a - (2 / 3) * k * k * k * ar_, qq = qr * qr + qi * qi;
        var er = (ar_ * qr + ai * qi) / qq, ei = (ai * qr - ar_ * qi) / qq;
        var ext = 4 * Math.PI * k * ei, sca = 8 * Math.PI / 3 * Math.pow(k, 4) * (er * er + ei * ei);
        res.push([l, (ext - sca) / geo, sca / geo]);
      }
      return res;
    }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 280, 'Absorption and scattering efficiency spectra of a gold particle'), svg = A.svg, fs = A.fs, W = A.W;
      var r = calc(), ym = 0, pk = r[0];
      r.forEach(function (t) { ym = Math.max(ym, t[1], t[2]); if (t[1] + t[2] > pk[1] + pk[2]) pk = t; });
      var st = [0.25, 0.5, 1, 2, 5, 10].filter(function (q) { return ym / q <= 5; })[0] || 10, ytop = Math.ceil(ym * 1.05 / st) * st, yt = []; for (var v = 0; v <= ytop + 1e-9; v += st) yt.push([v, String(Math.round(v * 100) / 100)]);
      var F = frame(svg, c, fs, { L: 48, R: W - 14, T: 14, B: 226, x0: 400, x1: 1000, y0: 0, y1: ytop, xt: [[400, '400'], [500, '500'], [600, '600'], [700, '700'], [800, '800'], [900, '900'], [1000, '1000']], yt: yt, xl: 'wavelength (nm)', yl: 'efficiency Q' });
      for (var vv = 400; vv < 750; vv += 5) el('rect', { x: F.X(vv), y: 228, width: F.X(vv + 5) - F.X(vv) + 0.5, height: 4, fill: wlRGB(vv + 2.5) }, svg);
      line(svg, r.map(function (t) { return [F.X(t[0]), F.Y(t[1])]; }), RED, 3);
      line(svg, r.map(function (t) { return [F.X(t[0]), F.Y(t[2])]; }), BLUE, 3, { 'stroke-dasharray': '7 4' });
      txt(svg, W - 20, 30, 'absorption', { anchor: 'end', size: fs(10), weight: 700, fill: RED });
      txt(svg, W - 20, 46, 'scattering', { anchor: 'end', size: fs(10), weight: 700, fill: BLUE });
      var ratio = pk[2] / pk[1];
      out.innerHTML = (shape === 0 ? 'Gold sphere, <strong>' + D + ' nm</strong> across' : 'Gold rod <strong>' + D + ' × ' + Math.round(D * AR) + ' nm</strong>, field along its length') + ', in water: extinction peaks at <strong>' + pk[0] + ' nm</strong>. At the peak, scattering is <strong>' + (ratio < 0.1 ? (ratio * 100).toFixed(1) + '%' : ratio < 10 ? ratio.toFixed(2) + ' times' : Math.round(ratio) + ' times') + '</strong> ' + (ratio < 0.1 ? 'of absorption: the particle mostly heats.' : ratio < 1 ? 'the absorption.' : 'the absorption: the particle mostly shines.') +
        NOTE + 'Dipole model with the modified long-wavelength approximation (retardation and radiation damping) and the simplified permittivity of Part 1. Efficiency is the cross-section divided by the projected area of the particle; values above 1 mean it removes light from an area larger than its shadow. For spheres above about 80 nm this model overestimates the red shift; Mie theory is exact.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Near-field map around a spheroid (exact quasi-static solution, field along the long axis) */
  FIG['fig-nano-nearfield'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var ar = 3, lam = 684, EM = 1.333 * 1.333, B = 10;
    var wrap = div('', container);
    var ctr = div('fig-controls', container);
    var sAR = FIG.slider(ctr, { id: 'nano-nf-ar', label: 'Aspect ratio', min: 1, max: 5, step: 0.1, value: ar, onChange: function (x) { ar = +x; draw(); } });
    var sL = FIG.slider(ctr, { id: 'nano-nf-l', label: 'Wavelength (nm)', min: 400, max: 1000, step: 2, value: lam, onChange: function (x) { lam = +x; draw(); } });
    var row = div('', container); row.style.cssText = ROW_CSS;
    var jb = btn('Jump to resonance', row);
    var out = div('', container); out.style.cssText = READ_CSS;
    function tipFactor(e, L) { var dr = EM + L * (e[0] - EM), di = L * e[1], d = dr * dr + di * di; return Math.sqrt((e[0] * e[0] + e[1] * e[1]) / d); }
    function resLam() { var L = depol(ar)[0], best = 400, bv = 0; for (var l = 400; l <= 1000; l += 2) { var v = tipFactor(epsMetal(METALS.gold, l), L); if (v > bv) { bv = v; best = l; } } return best; }
    function setSlider(id, v) { var s = container.querySelector('#' + id); if (s) { s.value = v; s.dispatchEvent(new Event('input', { bubbles: true })); } }
    jb.addEventListener('click', function () { lam = resLam(); setSlider('nano-nf-l', lam); draw(); });
    function Q1(x) { if (x > 20) { var x2 = x * x; return 1 / (3 * x2) + 1 / (5 * x2 * x2) + 1 / (7 * x2 * x2 * x2); } return x / 2 * Math.log((x + 1) / (x - 1)) - 1; }
    function ramp(t) {
      var S = [[0, [13, 8, 135]], [0.25, [126, 3, 168]], [0.5, [204, 71, 120]], [0.75, [248, 149, 64]], [1, [240, 249, 33]]];
      t = Math.max(0, Math.min(1, t));
      for (var i = 1; i < S.length; i++) if (t <= S[i][0]) { var u = (t - S[i - 1][0]) / (S[i][0] - S[i - 1][0]), a = S[i - 1][1], b = S[i][1]; return [a[0] + u * (b[0] - a[0]), a[1] + u * (b[1] - a[1]), a[2] + u * (b[2] - a[2])]; }
      return S[4][1];
    }
    function draw() {
      var c = C(), H = 300, cv = canvasIn(wrap, container, H, 'Map of light intensity around a gold spheroid'), ctx = cv.ctx, W = cv.W;
      var e = epsMetal(METALS.gold, lam), Ls = depol(ar), L = Ls[0], a = ar * B, sphere = ar < 1.02;
      /* complex helpers */
      var Cr, Ci, Br = 0, Bi = 0, f = 0, xi0 = 0, betr = 0, beti = 0;
      var dr = EM + L * (e[0] - EM), di = L * e[1], dd = dr * dr + di * di;
      Cr = EM * dr / dd; Ci = -EM * di / dd;
      if (sphere) { var nr = e[0] - EM, ni = e[1], sr = e[0] + 2 * EM, si = e[1], ss = sr * sr + si * si; betr = (nr * sr + ni * si) / ss; beti = (ni * sr - nr * si) / ss; }
      else { f = Math.sqrt(a * a - B * B); xi0 = a / f; var q0 = Q1(xi0); Br = (Cr - 1) * xi0 / q0; Bi = Ci * xi0 / q0; }
      var X = Math.max(1.3 * a + 8, 30), Y = X * (H - 30) / W;
      var LOGMAX = 4, step = 2;
      function A1(z, rho) { var r1 = Math.sqrt(rho * rho + (z - f) * (z - f)), r2 = Math.sqrt(rho * rho + (z + f) * (z + f)), xi = (r1 + r2) / (2 * f), eta = (r2 - r1) / (2 * f); return -f * eta * Q1(Math.max(xi, 1 + 1e-9)); }
      var img = ctx.createImageData(W, H - 30), data = img.data, h = 0.02 * B;
      for (var py = 0; py < H - 30; py += step) {
        for (var px = 0; px < W; px += step) {
          var z = (px / W * 2 - 1) * X, rho = Math.abs((py / (H - 30) * 2 - 1) * Y), I;
          if (sphere) {
            var r = Math.sqrt(z * z + rho * rho);
            if (r < B) I = Cr * Cr + Ci * Ci;
            else { var ct = z / r, r3 = B * B * B / (r * r * r), gz = r3 * (3 * ct * ct - 1), gr = r3 * 3 * ct * (rho / r); I = (1 + betr * gz) * (1 + betr * gz) + (beti * gz) * (beti * gz) + (betr * gr) * (betr * gr) + (beti * gr) * (beti * gr); }
          } else {
            if ((z * z) / (a * a) + (rho * rho) / (B * B) < 1) I = Cr * Cr + Ci * Ci;
            else {
              var gz2 = (A1(z + h, rho) - A1(z - h, rho)) / (2 * h), gr2 = (A1(z, rho + h) - A1(z, Math.abs(rho - h))) / (rho > h ? 2 * h : h + rho);
              I = (1 - Br * gz2) * (1 - Br * gz2) + (Bi * gz2) * (Bi * gz2) + (Br * gr2) * (Br * gr2) + (Bi * gr2) * (Bi * gr2);
            }
          }
          var col = ramp(Math.log10(Math.max(I, 1)) / LOGMAX);
          if (I < 1) { var dim = Math.max(0.35, I); col = [col[0] * dim, col[1] * dim, col[2] * dim]; }
          for (var yy = py; yy < Math.min(py + step, H - 30); yy++) for (var xx = px; xx < Math.min(px + step, W); xx++) { var o = (yy * W + xx) * 4; data[o] = col[0]; data[o + 1] = col[1]; data[o + 2] = col[2]; data[o + 3] = 255; }
        }
      }
      var off = document.createElement('canvas'); off.width = W; off.height = H - 30; off.getContext('2d').putImageData(img, 0, 0); ctx.drawImage(off, 0, 0);
      /* outline */
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.5; ctx.beginPath();
      ctx.ellipse(W / 2, (H - 30) / 2, a / X * W / 2, B / Y * (H - 30) / 2, 0, 0, 2 * Math.PI); ctx.stroke();
      /* polarisation arrow */
      ctx.strokeStyle = '#fff'; ctx.fillStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(14, 20); ctx.lineTo(54, 20); ctx.stroke(); ctx.beginPath(); ctx.moveTo(58, 20); ctx.lineTo(50, 15); ctx.lineTo(50, 25); ctx.fill();
      ctx.font = '11px ' + (FIG.getCSSVar('--font-sans') || 'sans-serif'); ctx.fillText('E of light', 14, 36);
      /* scale bar 10 nm */
      var px10 = 10 / X * W / 2; ctx.fillRect(W - 16 - px10, H - 44, px10, 3); ctx.fillText('10 nm', W - 16 - px10, H - 50);
      /* colour bar */
      ctx.fillStyle = c.surface; ctx.fillRect(0, H - 30, W, 30);
      var bx = 40, bw = Math.min(260, W - 120);
      for (var i = 0; i < bw; i++) { var cc = ramp(i / bw); ctx.fillStyle = 'rgb(' + cc.map(Math.round).join(',') + ')'; ctx.fillRect(bx + i, H - 24, 1, 10); }
      ctx.fillStyle = c.muted; ctx.font = '10px ' + (FIG.getCSSVar('--font-sans') || 'sans-serif');
      ['1', '10', '100', '1000', '10⁴'].forEach(function (s, k) { ctx.fillText(s, bx + k * bw / 4 - 4, H - 3); });
      ctx.fillText('|E|² / |E₀|²', bx + bw + 10, H - 14);
      var tf = tipFactor(e, L), r0 = resLam();
      out.innerHTML = (sphere ? 'Sphere' : 'Spheroid with aspect ratio ' + ar.toFixed(1)) + ' at <strong>' + lam + ' nm</strong>: field at the tip <strong>' + tf.toFixed(1) + '×</strong> the incident field, intensity <strong>' + Math.round(tf * tf) + '×</strong>, Raman enhancement ~|E|⁴ ≈ <strong>' + (tf > 1 ? (Math.pow(tf, 4) >= 1e4 ? (function (v) { var ex = Math.floor(Math.log10(v)); return (v / Math.pow(10, ex)).toFixed(1) + ' × 10' + sup(ex); })(Math.pow(tf, 4)) : Math.round(Math.pow(tf, 4))) : '1') + '</strong>. ' + (Math.abs(lam - r0) <= 6 ? '<em>At resonance.</em>' : 'Resonance for this shape: ' + r0 + ' nm.') +
        NOTE + 'Gold, 20 nm wide, in water; light polarised along the long axis. Inside the particle the field is uniform. The calculation is exact for an ellipsoid in the quasi-static limit; real rods have flatter ends and extra damping, so real hot spots are somewhat weaker.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Standing waves of charge on a long rod */
  FIG['fig-nano-antenna'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mode = 1, ph = 0, last = null;
    choices(container, ['m = 1', 'm = 2', 'm = 3', 'm = 4'], 0, function (i) { mode = i + 1; write(); });
    var svgWrap = div('', container), out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 170, 'Charge distribution oscillating along a rod for a chosen standing-wave mode'), svg = A.svg, fs = A.fs, W = A.W;
      var x0 = 40, x1 = W - 40, cy = 70, hh = 22, N = 120, amp = Math.cos(ph);
      var cp = el('clipPath', { id: 'nano-ant-clip' }, el('defs', {}, svg));
      el('rect', { x: x0, y: cy - hh, width: x1 - x0, height: 2 * hh, rx: hh }, cp);
      var gq = el('g', { 'clip-path': 'url(#nano-ant-clip)' }, svg);
      for (var i = 0; i < N; i++) {
        var u = (i + 0.5) / N, q = Math.cos(mode * Math.PI * u) * amp, col = q > 0 ? RED : BLUE;
        el('rect', { x: x0 + i * (x1 - x0) / N, y: cy - hh, width: (x1 - x0) / N + 0.6, height: 2 * hh, fill: col, 'fill-opacity': Math.abs(q) * 0.85 }, gq);
      }
      el('rect', { x: x0, y: cy - hh, width: x1 - x0, height: 2 * hh, rx: hh, fill: 'none', stroke: '#8a6d12', 'stroke-width': 2 }, svg);
      var pts = [];
      for (var k = 0; k <= 200; k++) { var uu = k / 200; pts.push([x0 + uu * (x1 - x0), cy + hh + 50 - 30 * Math.cos(mode * Math.PI * uu) * amp]); }
      el('line', { x1: x0, y1: cy + hh + 50, x2: x1, y2: cy + hh + 50, stroke: c.border }, svg);
      line(svg, pts, c.ink2, 2);
      txt(svg, x0 - 6, cy + hh + 54, 'charge', { anchor: 'end', size: fs(9), fill: c.muted });
      txt(svg, W / 2, 20, mode % 2 === 1 ? 'bright: net dipole moment' : 'dark: charges cancel, no net dipole', { size: fs(10), weight: 700, fill: mode % 2 === 1 ? GREEN : c.muted });
    }
    function write() {
      out.innerHTML = '<strong>Mode m = ' + mode + '.</strong> The rod is ' + mode + ' half-wavelength' + (mode > 1 ? 's' : '') + ' of the surface plasmon long (ℓ ≈ ' + mode + ' × λ_eff/2). ' + (mode % 2 === 1 ? (mode === 1 ? 'This is the dipole mode: the two ends carry opposite charge, so it couples strongly to light falling straight on the rod.' : 'Its dipole moment is 1/' + (mode * mode) + ' of the first mode’s, so it couples to light falling straight on the rod, but more weakly.') : 'The charge pattern is symmetric, so its dipole moment is zero: under light falling straight on the rod it stays dark, but it can be excited by light at an angle, by electrons, or by a molecule nearby.') +
        NOTE + 'Current flows along the rod and vanishes at the ends; charge piles up where the current changes, so the ends always carry the most charge. Higher modes appear at shorter wavelengths for the same rod.</span>';
      draw();
    }
    write();
    FIG.animate(figEl, function (ts) {
      if (last === null) last = ts;
      var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
      ph += dt * 2.5; draw();
    });
    onResize(draw);
    onTheme(draw);
  };

  /* Nanowire waveguide modes */
  FIG['fig-nano-waveguide'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var MATS = [['Zinc oxide', 2.0], ['Gallium nitride', 2.4], ['Silicon', 3.48], ['Silica', 1.45]], mi = 0, d = 200, lam = 520;
    choices(container, MATS.map(function (m) { return m[0]; }), mi, function (i) { mi = i; draw(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nano-wg-d', label: 'Wire diameter (nm)', min: 50, max: 1000, step: 10, value: d, onChange: function (x) { d = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-wg-l', label: 'Wavelength (nm)', min: 350, max: 1600, step: 10, value: lam, onChange: function (x) { lam = +x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'Cross-section of a nanowire with the intensity profile of its fundamental mode'), svg = A.svg, fs = A.fs, W = A.W;
      var n1 = MATS[mi][1], V = Math.PI * d / lam * Math.sqrt(n1 * n1 - 1), a = d / 2;
      var Vc = Math.max(V, 0.8), w = a * (0.65 + 1.619 / Math.pow(Vc, 1.5) + 2.879 / Math.pow(Vc, 6));
      var span = Math.max(3 * w, 1.6 * a, 300), cx = W / 2, base = 190, sc = (W / 2 - 30) / span;
      el('rect', { x: cx - a * sc, y: 30, width: 2 * a * sc, height: base - 30, fill: TEAL, 'fill-opacity': 0.18 }, svg);
      el('line', { x1: 20, y1: base, x2: W - 20, y2: base, stroke: c.muted }, svg);
      var p = []; for (var x = -span; x <= span; x += span / 150) p.push([cx + x * sc, base - 140 * Math.exp(-2 * x * x / (w * w))]);
      line(svg, p, AMBER, 3);
      txt(svg, cx, 24, 'wire (' + d + ' nm)', { size: fs(10), fill: TEAL, weight: 700 });
      txt(svg, cx, base + 16, 'position across the wire', { size: fs(9), fill: c.muted });
      txt(svg, W - 24, 50, 'intensity of the', { anchor: 'end', size: fs(9), fill: AMBER });
      txt(svg, W - 24, 63, 'fundamental mode', { anchor: 'end', size: fs(9), fill: AMBER });
      var modes = V < 2.405 ? 'one mode (the fundamental, in two polarisations): <strong>single-mode</strong>' : 'about <strong>' + Math.max(2, Math.round(V * V / 2)) + ' modes</strong> (counting polarisations): multimode';
      var dmax = 2.405 * lam / (Math.PI * Math.sqrt(n1 * n1 - 1));
      out.innerHTML = MATS[mi][0] + ' (n ≈ ' + n1 + ') in air: <strong>V = ' + V.toFixed(2) + '</strong>, ' + modes + '. Single-mode below a diameter of ' + Math.round(dmax) + ' nm at this wavelength.' + (V < 1.2 ? ' At such small V most of the light travels outside the wire, as an evanescent field.' : '') +
        (mi === 2 && lam < 1100 ? ' <em>Silicon absorbs strongly below about 1100 nm, so it guides light only in the infrared.</em>' : '') + (mi === 0 && lam < 380 ? ' <em>Zinc oxide absorbs below about 380 nm.</em>' : '') +
        NOTE + 'V = (πd/λ)√(n₁² − n₂²). The mode profile uses an approximate formula for the mode radius (Marcuse) and is a sketch; refractive indices are rough visible-to-infrared values and in reality vary with wavelength.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-nano2'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Below its plasma frequency, a metal’s permittivity ε′ is…', options: ['Negative', 'Exactly 1', 'Larger than glass', 'Zero'], answer: 0, explanation: 'The free electrons move against the field, so the metal reflects light.' },
      { question: 'Bulk gold looks yellow because…', options: ['It scatters yellow light', 'Interband transitions absorb blue and green light', 'Its plasma wavelength is 580 nm', 'Of a surface oxide'], answer: 1, explanation: 'Electrons in the d bands absorb photons above about 2.4 eV.' },
      { question: 'Along the long axis of a thin needle, the depolarisation factor L is…', options: ['1/3', '1', 'Close to 0', '1/2'], answer: 2, explanation: 'The surface charges are far apart at the tips and barely oppose the field inside.' },
      { question: 'Doubling the diameter of a small gold sphere multiplies its scattering cross-section by about…', options: ['2', '8', '16', '64'], answer: 3, explanation: 'Scattering goes as the volume squared, (2³)² = 64; absorption goes up only 8 times.' },
      { question: 'As a metal particle gets larger, its plasmon resonance…', options: ['Narrows and moves to the blue', 'Broadens and moves to the red', 'Disappears', 'Does not change'], answer: 1, explanation: 'Retardation red-shifts it and radiation damping broadens it.' },
      { question: 'The field at the tip of a gold nanorod at resonance is strongest when…', options: ['L is small and the losses ε′′ are low', 'L is 1/3', 'The rod is in a vacuum', 'The light is polarised across the rod'], answer: 0, explanation: 'E_tip/E₀ ≈ |ε|/(L ε′′).' },
      { question: 'Raman signals from a molecule in a hot spot grow roughly as…', options: ['|E|', '|E|²', '|E|⁴', '|E|⁸'], answer: 2, explanation: 'The antenna boosts both the incoming and the outgoing light.' },
      { question: 'Even-numbered standing-wave modes of a long rod are dark because…', options: ['They are too hot', 'Their charge distribution has no net dipole moment', 'They only exist in silver', 'They are at X-ray wavelengths'], answer: 1, explanation: 'The charges cancel, so light falling straight on the rod cannot drive them.' },
      { question: 'A nanowire is single-mode when its V-number is…', options: ['Above 10', 'Exactly π', 'Negative', 'Below 2.405'], answer: 3, explanation: 'V = (πd/λ)√(n₁² − n₂²) < 2.405.' },
      { question: 'Which simulation method steps the fields forward in time on a grid?', options: ['FDTD', 'BEM', 'DDA', 'Mie theory'], answer: 0, explanation: 'Finite-difference time domain, after Yee (1966).' }
    ]);
  };

  /* Canvas that fills its container width */
  function canvasIn(wrap, container, H, label) {
    wrap.innerHTML = '';
    var W = Math.max(300, Math.round(wrap.clientWidth || container.clientWidth || 680));
    var cc = FIG.createCanvas(wrap, W, H);
    cc.canvas.style.width = '100%';
    cc.canvas.setAttribute('role', 'img');
    cc.canvas.setAttribute('aria-label', label);
    return { ctx: cc.ctx, W: W, H: H };
  }

})();
