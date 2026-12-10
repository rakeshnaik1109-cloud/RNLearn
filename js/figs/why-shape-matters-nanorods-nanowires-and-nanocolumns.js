/* ==========================================================================
   RNLearn — Why Shape Matters: Nanorods, Nanowires and Nanocolumns
   (Forests of Light, Part 1)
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
  var NANO_PART = 1;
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

  FIG['fig-nano1-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Colours of metal particles', color: AMBER },
      { name: 'Whiskers and wires', color: BLUE },
      { name: 'Slanted and sculptured films', color: GREEN }
    ], [
      { year: '1857', icon: '🍷', era: 0, sec: 1, title: 'Faraday’s ruby gold', text: 'Michael Faraday makes red liquids of finely divided gold and argues that the colour comes from particles far too small to see.' },
      { year: '1886', icon: '🪞', era: 2, sec: 7, title: 'Kundt’s birefringent films', text: 'August Kundt finds that thin metal films made by sputtering a cathode are birefringent: their structure gives them a direction.' },
      { year: '1908', icon: '🔴', era: 0, sec: 1, title: 'Mie’s theory', text: 'Gustav Mie solves Maxwell’s equations for a sphere and explains the colours of gold colloids.' },
      { year: '1912', icon: '🥚', era: 0, sec: 5, title: 'Gans’ spheroids', text: 'Richard Gans extends the theory to elongated particles and predicts two resonances, one along and one across.' },
      { year: '1959', icon: '🌀', era: 2, sec: 7, title: 'Optically active films', text: 'N. O. Young and J. Kowal evaporate calcium fluoride at a slant onto a rotating substrate and make films that rotate polarised light.' },
      { year: '1964', icon: '💧', era: 1, sec: 4, title: 'Vapour–liquid–solid growth', text: 'R. S. Wagner and W. C. Ellis at Bell Labs show how a liquid gold droplet guides the growth of a silicon whisker, the method later used for nanowires.' },
      { year: '1996', icon: '🧬', era: 2, sec: 7, title: 'Chiral sculptured films', text: 'Kevin Robbie, Michael Brett and Akhlesh Lakhtakia grow films of nanoscale helices by glancing angle deposition and show that they are optically active.' },
      { year: '2001', icon: '🧪', era: 0, sec: 5, title: 'Gold nanorods in water', text: 'Catherine Murphy’s group grows gold nanorods from small seeds with the surfactant CTAB; silver-assisted recipes follow in 2003.' },
      { year: '2001', icon: '🔦', era: 1, sec: 6, title: 'Nanowire lasers', text: 'Peidong Yang’s group shows that zinc oxide nanowires, pumped with ultraviolet light, lase at 385 nm with their facets as mirrors.' },
      { year: '2005', icon: '🔬', era: 2, sec: 8, title: 'Silver nanorod SERS', text: 'Yiping Zhao, Richard Dluhy and colleagues grow silver nanorods at about 86° and find Raman signals enhanced more than a hundred-million-fold.' },
      { year: '2007', icon: '✨', era: 2, sec: 7, title: 'Coatings that barely reflect', text: 'Fred Schubert’s group makes glancing-angle silica with refractive index near 1.05 and graded coatings that almost eliminate reflection.' }
    ]);
  };

  /* Size ladder */
  FIG['fig-nano-sizes'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var ITEMS = [
      ['Human hair', 8e4, 'about 80 µm wide', 'A hair is about 150 wavelengths of green light across: light treats it as a large object and casts a sharp shadow.', '💇'],
      ['Red blood cell', 7e3, 'about 7 µm across', 'Visible in an ordinary light microscope, which can resolve details down to about half a wavelength.', '🩸'],
      ['Bacterium', 2e3, 'about 2 µm long', 'E. coli is a few wavelengths long, near the limit of what a microscope shows clearly.', '🦠'],
      ['Green light', 550, 'wavelength 550 nm', 'The yardstick: objects much smaller than this cannot be seen in detail with visible light, and interact with it in new ways.', '🟩'],
      ['GLAD nanocolumn', 100, 'about 100 nm wide, 1 µm tall', 'A silver column grown by glancing angle deposition. Its width is a fifth of a wavelength; a forest of them looks like a smooth film to light.', '🌲'],
      ['Influenza virus', 100, 'about 100 nm across', 'Too small to see in a light microscope, but detectable by the Raman spectrum it gives on a silver nanorod film (Part 10).', '🧫'],
      ['Gold nanorod', 40, '10 nm × 40 nm', 'Much smaller than a wavelength: the light’s field pushes its electrons back and forth uniformly, making it a tiny antenna.', '🥇'],
      ['DNA double helix', 2, '2 nm wide', 'Molecules like this can be stuck onto nanorods to make them recognise particular targets.', '🧬'],
      ['Gold atom', 0.29, 'about 0.29 nm apart', 'Four gold atoms in a row span about a nanometre; a 40 nm gold rod is about 140 atoms long.', '⚛️']
    ];
    var sel = 6;
    var svgWrap = div('', container), out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'Sizes of objects from a human hair to an atom on a logarithmic scale'), svg = A.svg, fs = A.fs, W = A.W;
      var F = frame(svg, c, fs, { L: 22, R: W - 22, T: 20, B: 172, x0: 1e5, x1: 0.1, y0: 0, y1: 1, logX: true, grid: false,
        xt: [[1e5, '100 µm'], [1e4, '10 µm'], [1e3, '1 µm'], [100, '100 nm'], [10, '10 nm'], [1, '1 nm'], [0.1, '0.1 nm']], yt: [], xl: 'size (logarithmic scale: each step is ten times smaller)' });
      var x1 = F.X(700), x0 = F.X(400);
      el('rect', { x: Math.min(x0, x1), y: 20, width: Math.abs(x1 - x0), height: 152, fill: GREEN, 'fill-opacity': 0.1 }, svg);
      txt(svg, (x0 + x1) / 2, 34, 'visible wavelengths', { size: fs(9), fill: GREEN });
      var ROWY = [62, 104, 146], ROWS = [0, 1, 0, 1, 0, 2, 1, 0, 1];
      ITEMS.forEach(function (it, i) {
        var x = F.X(it[1]), y = ROWY[ROWS[i]], isSel = i === sel;
        var g = el('g', { tabindex: 0, role: 'button', 'aria-label': it[0] + ', ' + it[2], style: 'cursor:pointer' }, svg);
        el('line', { x1: x, y1: y + 12, x2: x, y2: 172, stroke: isSel ? c.accent : c.faint, 'stroke-dasharray': '2 3' }, g);
        el('circle', { cx: x, cy: y, r: isSel ? 15 : 12, fill: isSel ? c.raised : c.surface, stroke: isSel ? c.accent : c.border, 'stroke-width': isSel ? 2.5 : 1.5 }, g);
        txt(g, x, y + 5, it[4], { size: 13, font: 'sans-serif' });
        if (W > 560 || isSel) txt(g, x, y - 19, it[0], { size: fs(9), weight: isSel ? 700 : 400, fill: isSel ? c.ink : c.ink2 });
        (function (n) { keyClick(g, function () { sel = n; draw(); }); })(i);
      });
      var it = ITEMS[sel], ratio = it[1] / 550;
      out.innerHTML = '<strong>' + it[0] + '</strong>, ' + it[2] + ': ' + (ratio >= 1 ? 'about <strong>' + Math.round(ratio) + ' times</strong> the wavelength of green light.' : 'about <strong>1/' + Math.round(1 / ratio) + '</strong> of the wavelength of green light.') + ' ' + it[3] + NOTE + 'Objects in this series sit between about 1 nm and a few hundred nanometres: smaller than, or comparable to, the wavelength of visible light.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Zoo of shapes */
  FIG['fig-nano-zoo'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Z = [
      ['Nanosphere', 'Gold or silver particles grown in solution, like Faraday’s colloids.', 'One plasmon resonance whatever the polarisation; gold spheres look red, silver yellow.', 'The reference shape (Parts 1–2)'],
      ['Nanorod', 'Gold grown from seeds with CTAB and a little silver (Part 3).', 'Two resonances; the longitudinal one tunes from red into the near-infrared with aspect ratio.', 'Parts 2, 3, 9'],
      ['Nanowire', 'Single crystals of Si, GaN or ZnO grown from catalyst droplets or by epitaxy.', 'Guides light along its length; facets can turn it into a laser cavity.', 'Parts 3, 11'],
      ['Tilted columns', 'Evaporating at a grazing angle onto a still substrate: each column shadows the space behind it (Part 4).', 'Porous, birefringent films; silver ones give strong Raman enhancement at tips and gaps.', 'Parts 4, 7, 10'],
      ['Helical columns', 'Glancing angle deposition while the substrate turns slowly (Part 5).', 'Reflects one circular handedness of light and transmits the other.', 'Parts 5, 8'],
      ['Pillar array', 'Patterned by electron-beam or nanoimprint lithography, then etched (Part 6).', 'Regular spacing gives diffraction and resonances you can design; silicon pillars trap light.', 'Parts 6, 11']
    ];
    var sel = 1;
    var svgWrap = div('', container), out = div('', container); out.style.cssText = READ_CSS;
    function icon(g, k, cx, cy, s, c) {
      var gold = { fill: GOLD, stroke: '#8a6d12', 'stroke-width': 1 };
      if (k === 0) el('circle', { cx: cx, cy: cy, r: 13 * s, fill: gold.fill, stroke: gold.stroke }, g);
      if (k === 1) el('rect', { x: cx - 26 * s, y: cy - 8 * s, width: 52 * s, height: 16 * s, rx: 8 * s, fill: gold.fill, stroke: gold.stroke }, g);
      if (k === 2) { el('line', { x1: cx, y1: cy + 28 * s, x2: cx, y2: cy - 28 * s, stroke: TEAL, 'stroke-width': 6 * s, 'stroke-linecap': 'round' }, g); el('line', { x1: cx - 18 * s, y1: cy + 30 * s, x2: cx + 18 * s, y2: cy + 30 * s, stroke: c.muted, 'stroke-width': 2 }, g); }
      if (k === 3) { el('line', { x1: cx - 26 * s, y1: cy + 26 * s, x2: cx + 26 * s, y2: cy + 26 * s, stroke: c.muted, 'stroke-width': 2 }, g); for (var j = -2; j <= 2; j++) el('line', { x1: cx + j * 11 * s - 4 * s, y1: cy + 25 * s, x2: cx + j * 11 * s + 12 * s, y2: cy - 22 * s, stroke: '#9ca3af', 'stroke-width': 5 * s, 'stroke-linecap': 'round' }, g); }
      if (k === 4) { el('line', { x1: cx - 22 * s, y1: cy + 28 * s, x2: cx + 22 * s, y2: cy + 28 * s, stroke: c.muted, 'stroke-width': 2 }, g); var p = []; for (var t = 0; t <= 1; t += 0.02) p.push([cx + 10 * s * Math.sin(t * 6 * Math.PI), cy + 26 * s - t * 52 * s]); line(g, p, PURPLE, 4 * s, { 'stroke-linecap': 'round' }); }
      if (k === 5) { el('line', { x1: cx - 28 * s, y1: cy + 24 * s, x2: cx + 28 * s, y2: cy + 24 * s, stroke: c.muted, 'stroke-width': 2 }, g); for (var q = -2; q <= 2; q++) el('rect', { x: cx + q * 11 * s - 3.5 * s, y: cy - 14 * s, width: 7 * s, height: 38 * s, fill: '#64748b' }, g); }
    }
    function draw() {
      var c = C(), Wc = Math.max(300, Math.round(svgWrap.clientWidth || container.clientWidth || 700)), per = Wc < 560 ? 3 : 6, rows = Math.ceil(Z.length / per), cellH = 112;
      var A = newSVG(svgWrap, container, rows * cellH + 8, 'Six one-dimensional nanostructures: sphere, rod, wire, tilted columns, helical columns and pillar array'), svg = A.svg, fs = A.fs, W = A.W, cw = (W - 8) / per;
      Z.forEach(function (z, i) {
        var r = Math.floor(i / per), k = i % per, x = 4 + k * cw, y = 4 + r * cellH, isSel = i === sel;
        var g = el('g', { tabindex: 0, role: 'button', 'aria-label': z[0], style: 'cursor:pointer' }, svg);
        el('rect', { x: x + 3, y: y + 3, width: cw - 6, height: cellH - 8, rx: 8, fill: isSel ? c.raised : c.surface, stroke: isSel ? c.accent : c.border, 'stroke-width': isSel ? 2.5 : 1 }, g);
        icon(g, i, x + cw / 2, y + 46, Math.min(1, cw / 110), c);
        txt(g, x + cw / 2, y + cellH - 14, z[0], { size: fs(10), weight: isSel ? 700 : 500, fill: isSel ? c.ink : c.ink2 });
        (function (n) { keyClick(g, function () { sel = n; draw(); }); })(i);
      });
      var z = Z[sel];
      out.innerHTML = '<strong>' + z[0] + '.</strong> <em>Made by:</em> ' + z[1] + ' <em>With light:</em> ' + z[2] + NOTE + 'In this series: ' + z[3] + '.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Electrons sloshing in a sphere or rod */
  FIG['fig-nano-slosh'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var SH = [['Sphere', 1], ['Short rod (AR 2)', 2], ['Long rod (AR 4)', 4]], si = 2, pol = 0, ph = 0, last = null;
    choices(container, SH.map(function (s) { return s[0]; }), si, function (i) { si = i; write(); });
    choices(container, ['Light polarised along', 'Light polarised across'], pol, function (i) { pol = i; write(); });
    var svgWrap = div('', container), out = div('', container); out.style.cssText = READ_CSS;
    var gold = METALS.gold, EM = 1.77;
    function lamRes() { var L = depol(SH[si][1]); return resonance(gold, EM, pol === 0 ? L[0] : L[1]); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 220, 'Electron cloud oscillating inside a gold particle driven by the electric field of light'), svg = A.svg, fs = A.fs, W = A.W;
      var ar = SH[si][1], b = 26, a = b * ar, cx = W / 2, cy = 112;
      if (a > W / 2 - 60) { var k = (W / 2 - 60) / a; a *= k; b *= k; }
      var amp = pol === 0 ? Math.min(14, a * 0.18) : Math.min(8, b * 0.3), s = Math.sin(ph), dx = pol === 0 ? amp * s : 0, dy = pol === 1 ? amp * s : 0;
      var clipId = 'nano-slosh-clip';
      var defs = el('defs', {}, svg), cp = el('clipPath', { id: clipId }, defs);
      el('ellipse', { cx: cx, cy: cy, rx: a, ry: b }, cp);
      el('ellipse', { cx: cx, cy: cy, rx: a, ry: b, fill: RED, 'fill-opacity': 0.55 }, svg);
      el('ellipse', { cx: cx + dx, cy: cy + dy, rx: a, ry: b, fill: BLUE, 'fill-opacity': 0.75, 'clip-path': 'url(#' + clipId + ')' }, svg);
      el('ellipse', { cx: cx, cy: cy, rx: a, ry: b, fill: 'none', stroke: '#8a6d12', 'stroke-width': 2 }, svg);
      if (Math.abs(s) > 0.3) {
        var sg = s > 0 ? 1 : -1;
        if (pol === 0) { txt(svg, cx + sg * (a + 12), cy + 5, '−', { size: 18, weight: 700, fill: BLUE }); txt(svg, cx - sg * (a + 12), cy + 5, '+', { size: 18, weight: 700, fill: RED }); }
        else { txt(svg, cx, cy + sg * (b + 18) + 5, '−', { size: 18, weight: 700, fill: BLUE }); txt(svg, cx, cy - sg * (b + 18) + 5, '+', { size: 18, weight: 700, fill: RED }); }
      }
      /* driving field arrow */
      var ax = 40, ay = cy, len = 26 * Math.sin(ph);
      if (pol === 0) { el('line', { x1: ax - len, y1: ay, x2: ax + len, y2: ay, stroke: AMBER, 'stroke-width': 3 }, svg); if (Math.abs(len) > 3) el('polygon', { points: (ax + len) + ',' + ay + ' ' + (ax + len - 8 * Math.sign(len)) + ',' + (ay - 5) + ' ' + (ax + len - 8 * Math.sign(len)) + ',' + (ay + 5), fill: AMBER }, svg); }
      else { el('line', { x1: ax, y1: ay - len, x2: ax, y2: ay + len, stroke: AMBER, 'stroke-width': 3 }, svg); if (Math.abs(len) > 3) el('polygon', { points: ax + ',' + (ay + len) + ' ' + (ax - 5) + ',' + (ay + len - 8 * Math.sign(len)) + ' ' + (ax + 5) + ',' + (ay + len - 8 * Math.sign(len)), fill: AMBER }, svg); }
      txt(svg, ax, cy + 52, 'field of light', { size: fs(9), fill: AMBER });
      txt(svg, W - 12, 20, 'resonance ≈ ' + Math.round(lamRes()) + ' nm', { anchor: 'end', size: fs(10), weight: 700, fill: c.ink2 });
      el('rect', { x: W - 40, y: 28, width: 28, height: 14, rx: 3, fill: wlRGB(lamRes()) }, svg);
    }
    function write() {
      var lr = lamRes(), L = depol(SH[si][1]), Lx = pol === 0 ? L[0] : L[1];
      out.innerHTML = '<strong>' + SH[si][0] + ', light polarised ' + (pol === 0 ? 'along' : 'across') + '.</strong> Depolarisation factor L = ' + Lx.toFixed(3) + '; resonance near <strong>' + Math.round(lr) + ' nm</strong>' + (lr > 750 ? ', in the near-infrared' : '') + ' (gold in water, simple model). The animation runs ' + (lr > 600 ? 'slower' : 'faster') + ' for lower resonance frequencies.' +
        NOTE + 'When the electrons are pushed along a long rod, the piled-up charges at the two ends are far apart and pull back only weakly, like a soft spring, so the oscillation is slow and the resonance is at a long wavelength. Across the rod the charges are close and the spring is stiff.</span>';
      draw();
    }
    write();
    FIG.animate(figEl, function (ts) {
      if (last === null) last = ts;
      var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
      ph += dt * 2 * Math.PI * 0.9 * (520 / lamRes());
      draw();
    });
    onResize(draw);
    onTheme(draw);
  };

  /* Gans calculator */
  FIG['fig-nano-gans'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var MED = [['Air', 1.0], ['Water', 1.333], ['Glass', 1.5]], mi = 1, metal = 'gold', pol = 2, ar = 3;
    choices(container, ['Gold', 'Silver'], 0, function (i) { metal = i === 0 ? 'gold' : 'silver'; draw(); });
    choices(container, MED.map(function (m) { return 'In ' + m[0].toLowerCase(); }), mi, function (i) { mi = i; draw(); });
    choices(container, ['Polarised along', 'Polarised across', 'Unpolarised (random rods)'], pol, function (i) { pol = i; draw(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nano-gans-ar', label: 'Aspect ratio (length ÷ width)', min: 1, max: 6, step: 0.1, value: ar, onChange: function (x) { ar = +x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    var LMIN = 300, LMAX = 1100;
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 300, 'Calculated extinction spectrum of a small gold or silver spheroid'), svg = A.svg, fs = A.fs, W = A.W;
      var m = METALS[metal], nm_ = MED[mi][1], em = nm_ * nm_, L = depol(ar), pts = [], pa = [], pb = [], ymax = 0, la, lb, maxA = 0, maxB = 0;
      for (var l = LMIN; l <= LMAX; l += 2) {
        var e = epsMetal(m, l), k = nm_ / l;
        var sa = k * imAlpha(e, em, L[0]), sb = k * imAlpha(e, em, L[1]);
        var s = pol === 0 ? sa : pol === 1 ? sb : (sa + 2 * sb) / 3;
        pts.push([l, s]); pa.push([l, sa / 3]); pb.push([l, 2 * sb / 3]);
        if (s > ymax) ymax = s;
        if (sa > maxA) { maxA = sa; la = l; }
        if (sb > maxB) { maxB = sb; lb = l; }
      }
      var narrow = W < 560;
      var F = frame(svg, c, fs, { L: 44, R: narrow ? W - 14 : W - 74, T: 14, B: 236, x0: LMIN, x1: LMAX, y0: 0, y1: 1.08,
        xt: narrow ? [[400, '400'], [600, '600'], [800, '800'], [1000, '1000']] : [[400, '400'], [500, '500'], [600, '600'], [700, '700'], [800, '800'], [900, '900'], [1000, '1000']], yt: [[0, '0'], [0.5, '0.5'], [1, '1']], xl: 'wavelength (nm)', yl: 'relative extinction' });
      /* visible band strip */
      for (var v = 380; v < 750; v += 5) el('rect', { x: F.X(v), y: 238, width: F.X(v + 5) - F.X(v) + 0.5, height: 5, fill: wlRGB(v + 2.5) }, svg);
      if (W > 520) txt(svg, F.X(900), 30, 'near-infrared →', { size: fs(9), fill: c.muted });
      function map(arr) { return arr.map(function (p) { return [F.X(p[0]), F.Y(p[1] / ymax)]; }); }
      if (pol === 2 && ar > 1.05) { line(svg, map(pa), AMBER, 1.5, { 'stroke-dasharray': '5 4' }); line(svg, map(pb), TEAL, 1.5, { 'stroke-dasharray': '5 4' }); }
      line(svg, map(pts), metal === 'gold' ? '#b8860b' : '#64748b', 3);
      /* transmitted colour of a suspension */
      var col = spectrumColour(function (l) { var e = epsMetal(m, l), k = nm_ / l, sa = k * imAlpha(e, em, L[0]), sb = k * imAlpha(e, em, L[1]); return Math.pow(10, -2.5 * ((sa + 2 * sb) / 3) / ymaxU()); });
      if (narrow) { el('rect', { x: W - 50, y: 22, width: 32, height: 52, rx: 5, fill: col, stroke: c.border }, svg); txt(svg, W - 34, 88, 'vial', { size: fs(9), fill: c.muted }); }
      else { el('rect', { x: W - 64, y: 60, width: 52, height: 90, rx: 6, fill: col, stroke: c.border }, svg); txt(svg, W - 38, 166, 'in a vial', { size: fs(9), fill: c.muted }); }
      var trans = ar > 1.05 ? Math.round(lb) : null, lon = Math.round(la);
      out.innerHTML = (ar <= 1.05 ? '<strong>Sphere:</strong> one resonance near <strong>' + lon + ' nm</strong>.' :
        '<strong>Longitudinal resonance ≈ ' + lon + ' nm</strong>' + (lon > 750 ? ' (near-infrared)' : '') + '; transverse ≈ ' + trans + ' nm.') +
        ' Depolarisation factors: along ' + L[0].toFixed(3) + ', across ' + L[1].toFixed(3) + '. Medium: ' + MED[mi][0].toLowerCase() + ' (n = ' + nm_ + ').' +
        (pol === 2 && ar > 1.05 ? ' Dashed: the along (amber) and across (teal) contributions.' : '') +
        NOTE + 'Simple model: quasi-static spheroid much smaller than the wavelength, with a Drude permittivity (damping increased for small particles) plus an approximate interband absorption. Real gold rods in water peak near 600, 700 and 800 nm at aspect ratios 2, 3 and 4. The vial shows the colour of transmitted white light through a suspension of randomly oriented rods; when the main peak moves into the infrared, the liquid absorbs less visible light and its colour comes mostly from the transverse peak.</span>';
      function ymaxU() { var mx = 0; for (var q = LMIN; q <= LMAX; q += 5) { var e2 = epsMetal(m, q), k2 = nm_ / q, v2 = k2 * (imAlpha(e2, em, L[0]) + 2 * imAlpha(e2, em, L[1])) / 3; if (v2 > mx) mx = v2; } return mx; }
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Effective refractive index of a porous film (Bruggeman) */
  FIG['fig-nano-ema'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var MATS = [['Silica (SiO₂)', 1.46], ['Magnesium fluoride', 1.38], ['Titania (TiO₂)', 2.4]], mi = 0, por = 60;
    choices(container, MATS.map(function (m) { return m[0]; }), mi, function (i) { mi = i; draw(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nano-ema-p', label: 'Porosity (% of the film that is air)', min: 0, max: 95, step: 1, value: por, onChange: function (x) { por = +x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function brug(ea, f) { var eb = 1, B = (3 * f - 1) * ea + (2 - 3 * f) * eb; return (B + Math.sqrt(B * B + 8 * ea * eb)) / 4; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 270, 'Effective refractive index of a porous film against porosity'), svg = A.svg, fs = A.fs, W = A.W;
      var n0 = MATS[mi][1], ea = n0 * n0, ytop = Math.ceil(n0 * 10 + 1) / 10;
      var F = frame(svg, c, fs, { L: 46, R: W - 16, T: 14, B: 224, x0: 0, x1: 100, y0: 1, y1: ytop,
        xt: [[0, '0%'], [20, '20%'], [40, '40%'], [60, '60%'], [80, '80%'], [100, '100%']], yt: [[1, '1.0'], [1.2, '1.2'], [1.4, '1.4']].concat(ytop > 1.7 ? [[1.8, '1.8'], [2.2, '2.2']] : []), xl: 'porosity', yl: 'effective index n' });
      var p = []; for (var q = 0; q <= 100; q += 1) p.push([F.X(q), F.Y(Math.sqrt(brug(ea, 1 - q / 100)))]);
      line(svg, p, TEAL, 3);
      el('line', { x1: F.X(0), y1: F.Y(1.22), x2: F.X(100), y2: F.Y(1.22), stroke: AMBER, 'stroke-width': 1.5, 'stroke-dasharray': '6 4' }, svg);
      txt(svg, F.X(2), F.Y(1.22) - 5, 'ideal single-layer coating on glass (n ≈ 1.22)', { anchor: 'start', size: fs(9), fill: AMBER });
      el('line', { x1: F.X(0), y1: F.Y(1.5), x2: F.X(100), y2: F.Y(1.5), stroke: c.faint, 'stroke-width': 1, 'stroke-dasharray': '2 4' }, svg);
      txt(svg, F.X(98), F.Y(1.5) - 5, 'glass (1.50)', { anchor: 'end', size: fs(9), fill: c.muted });
      var neff = Math.sqrt(brug(ea, 1 - por / 100));
      el('circle', { cx: F.X(por), cy: F.Y(neff), r: 6, fill: TEAL, stroke: c.surface, 'stroke-width': 2 }, svg);
      /* sketch of the columns */
      var bx = 60, by = 140, sw = 96, nc = 6, fillw = sw / nc * (1 - por / 100);
      if (W > 520) { el('rect', { x: bx, y: by, width: sw, height: 60, fill: c.surface, stroke: c.border }, svg); for (var j = 0; j < nc; j++) el('rect', { x: bx + j * sw / nc + (sw / nc - fillw) / 2, y: by + 4, width: Math.max(1, fillw), height: 56, fill: TEAL, 'fill-opacity': 0.55 }, svg); txt(svg, bx + sw / 2, by + 74, 'columns and air', { size: fs(9), fill: c.muted }); }
      var ns = 1.5, R = Math.pow((ns - neff * neff) / (ns + neff * neff), 2) * 100;
      out.innerHTML = 'A ' + MATS[mi][0].toLowerCase().replace(/ \(.*\)/, '') + ' film that is <strong>' + por + '% air</strong> has an effective refractive index of <strong>' + neff.toFixed(3) + '</strong> (solid: ' + n0 + '). A quarter-wave layer of it on glass would reflect <strong>' + (R < 0.01 ? R.toFixed(3) : R.toFixed(2)) + '%</strong> of light at its design wavelength, against 4.0% for bare glass.' +
        NOTE + 'The Bruggeman formula treats the film as a random mixture of solid and air grains. Real columns are elongated and tilted, which makes the index different for different polarisations (Part 7). Very high porosities are hard to make strong enough to survive handling.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-nano1'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The aspect ratio of a nanorod is…', options: ['Its length divided by its width', 'Its width divided by its length', 'Its volume divided by its surface area', 'The ratio of gold to silver in it'], answer: 0, explanation: 'A sphere has aspect ratio 1; gold nanorods are typically 2–8.' },
      { question: 'A gold sphere in water looks red because…', options: ['Gold is a red metal', 'It absorbs and scatters green light at its plasmon resonance near 520 nm', 'It emits red light', 'Water is red at the nanoscale'], answer: 1, explanation: 'Taking out green leaves the transmitted light looking red.' },
      { question: 'A gold nanorod has two plasmon resonances because…', options: ['It contains two metals', 'It has two ends', 'Electrons pushed along it and across it feel different restoring forces', 'It is always bent'], answer: 2, explanation: 'Charges piled up far apart along the rod pull back weakly; across it they pull back strongly.' },
      { question: 'As a gold rod is made longer, its longitudinal resonance…', options: ['Moves to longer wavelengths, into the infrared', 'Moves to shorter wavelengths', 'Disappears', 'Stays at 520 nm'], answer: 0, explanation: 'Roughly 100 nm per unit of aspect ratio for gold in water.' },
      { question: 'The depolarisation factor L of a sphere along any axis is…', options: ['0', '1/2', '1', '1/3'], answer: 3, explanation: 'The three factors always sum to 1, and a sphere has the same value along every axis.' },
      { question: 'Coating a gold nanorod with molecules shifts its resonance because…', options: ['The molecules are coloured', 'It changes the permittivity of the surroundings, ε_m', 'It removes gold atoms', 'It changes the rod’s temperature'], answer: 1, explanation: 'The resonance condition ε′ = −ε_m(1−L)/L depends on the surroundings; this is the basis of LSPR sensors.' },
      { question: 'In 2001 zinc oxide nanowires were shown to act as…', options: ['Superconductors', 'Ultraviolet lasers, with their facets as mirrors', 'Magnets', 'Batteries'], answer: 1, explanation: 'Huang and colleagues saw lasing at 385 nm.' },
      { question: 'Glancing angle deposition makes separate columns because…', options: ['The vapour is charged', 'The substrate is etched', 'Each growing island shadows the area behind it from the grazing vapour', 'The columns are grown in a liquid'], answer: 2, explanation: 'Self-shadowing at grazing incidence starves the gaps of material.' },
      { question: 'A silica film that is 80% air has a refractive index…', options: ['Higher than solid silica', 'Exactly 1.46', 'Below that of any solid material, close to 1.1', 'Equal to glass'], answer: 2, explanation: 'Light sees an average of solid and air: an effective medium.' },
      { question: 'The colours of the Roman Lycurgus Cup come from…', options: ['Copper paint', 'Gold and silver nanoparticles in the glass', 'A thin film of oil', 'Fluorescent minerals'], answer: 1, explanation: 'Particles about 50–100 nm across scatter green and transmit red.' }
    ]);
  };

})();
