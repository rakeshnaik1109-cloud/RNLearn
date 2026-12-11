/* ==========================================================================
   RNLearn — Chiral Films and Circular Bragg Filters: Helices That Sort Light by Handedness
   (Forests of Light, Part 8)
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
  var NANO_PART = 8;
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

  FIG['fig-nano8-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Optical activity', color: AMBER },
      { name: 'Helical media', color: PURPLE },
      { name: 'Chiral films and devices', color: TEAL }
    ], [
      { year: '1811', icon: '💎', era: 0, sec: 5, title: 'Quartz rotates light', text: 'François Arago finds that quartz crystals rotate the plane of polarised light: optical activity.' },
      { year: '1848', icon: '🧤', era: 0, sec: 3, title: 'Mirror-image crystals', text: 'Louis Pasteur separates left- and right-handed crystals of a tartrate salt, linking optical activity to molecular handedness.' },
      { year: '1869', icon: '📚', era: 1, sec: 4, title: 'A pile of mica', text: 'Eduard Reusch shows that a twisted pile of thin mica plates mimics the optical activity of quartz.' },
      { year: '1951', icon: '🌀', era: 1, sec: 4, title: 'Theory of helical reflection', text: 'Hessel de Vries explains the selective, circularly polarised reflection of cholesteric liquid crystals.' },
      { year: '1959', icon: '🧂', era: 2, sec: 3, title: 'Optically active films', text: 'N. O. Young and J. Kowal make optically active fluorite films by rotating the substrate during oblique deposition.' },
      { year: '1996', icon: '🌪️', era: 2, sec: 3, title: 'Chiral sculptured thin films', text: 'Kevin Robbie, Michael Brett and Akhlesh Lakhtakia grow helical films by GLAD and show their optical activity.' },
      { year: '2000', icon: '🕳️', era: 2, sec: 6, title: 'Spectral-hole filters', text: 'Ian Hodgkinson, Akhlesh Lakhtakia and colleagues open a narrow transmission line in a chiral film with a twist defect.' },
      { year: '2009', icon: '🔩', era: 2, sec: 6, title: 'Gold helix polariser', text: 'Justyna Gansel, Martin Wegener and colleagues make arrays of gold micro-helices that act as broadband circular polarisers.' },
      { year: '2012', icon: '🧬', era: 2, sec: 6, title: 'DNA-built plasmonic helices', text: 'Anton Kuzyk, Tim Liedl and colleagues arrange gold nanoparticles into helices on DNA scaffolds, with strong circular dichroism.' }
    ]);
  };
  /* --- Normal-incidence optics of a helical (chiral) film, 4×4 characteristic matrices --- */
  /* complex numbers as [re, im] */
  function cm(a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; }
  function ca(a, b) { return [a[0] + b[0], a[1] + b[1]]; }
  function cdv(a, b) { var d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; }
  function mmul4(A, B) {
    var R = [], i, j, k;
    for (i = 0; i < 4; i++) { R.push([]); for (j = 0; j < 4; j++) { var s = [0, 0]; for (k = 0; k < 4; k++) s = ca(s, cm(A[i][k], B[k][j])); R[i].push(s); } }
    return R;
  }
  /* slab of thickness d with in-plane indices n1 (along angle phi) and n2; state (Ex, Hy, Ey, -Hx) */
  function slab4(n1, n2, d, phi, lam) {
    var d1 = 2 * Math.PI * n1 * d / lam, d2 = 2 * Math.PI * n2 * d / lam, c = Math.cos(phi), s = Math.sin(phi);
    var M1 = [[[Math.cos(d1), 0], [0, Math.sin(d1) / n1]], [[0, n1 * Math.sin(d1)], [Math.cos(d1), 0]]];
    var M2 = [[[Math.cos(d2), 0], [0, Math.sin(d2) / n2]], [[0, n2 * Math.sin(d2)], [Math.cos(d2), 0]]];
    var Z = [0, 0], D = [[M1[0][0], M1[0][1], Z, Z], [M1[1][0], M1[1][1], Z, Z], [Z, Z, M2[0][0], M2[0][1]], [Z, Z, M2[1][0], M2[1][1]]];
    function rot(cc, ss) { return [[[cc, 0], Z, [ss, 0], Z], [Z, [cc, 0], Z, [ss, 0]], [[-ss, 0], Z, [cc, 0], Z], [Z, [-ss, 0], Z, [cc, 0]]]; }
    return mmul4(rot(c, -s), mmul4(D, rot(c, s)));
  }
  /* solve 4×4 complex system */
  function csolve(A, b) {
    var n = 4, M = A.map(function (r, i) { return r.slice().concat([b[i]]); }), i, j, k;
    for (i = 0; i < n; i++) {
      var p = i, best = 0;
      for (k = i; k < n; k++) { var m = M[k][i][0] * M[k][i][0] + M[k][i][1] * M[k][i][1]; if (m > best) { best = m; p = k; } }
      var t = M[i]; M[i] = M[p]; M[p] = t;
      for (k = i + 1; k < n; k++) { var f = cdv(M[k][i], M[i][i]); for (j = i; j <= n; j++) M[k][j] = ca(M[k][j], cm([-f[0], -f[1]], M[i][j])); }
    }
    var x = [0, 0, 0, 0];
    for (i = n - 1; i >= 0; i--) { var s = M[i][n]; for (j = i + 1; j < n; j++) s = ca(s, cm([-M[i][j][0], -M[i][j][1]], x[j])); x[i] = cdv(s, M[i][i]); }
    return x;
  }
  function rot4(phi) { var c = Math.cos(phi), s = Math.sin(phi), Z = [0, 0]; return [[[c, 0], Z, [s, 0], Z], [Z, [c, 0], Z, [s, 0]], [[-s, 0], Z, [c, 0], Z], [Z, [-s, 0], Z, [c, 0]]]; }
  function mpow4(K, m) { var R = null, B = K; while (m > 0) { if (m & 1) R = R ? mmul4(R, B) : B; m >>= 1; if (m) B = mmul4(B, B); } return R; }
  /* m slabs of a uniform helix starting at angle p0, step dp: R(-p0) (D R(-dp))^(m-1) D R(p0 + (m-1) dp) */
  function helixPart(n1, n2, d, p0, dp, m, lam) {
    var D = slab4(n1, n2, d, 0, lam), K = mmul4(D, rot4(-dp));
    var T = mmul4(rot4(-p0), m > 1 ? mmul4(mpow4(K, m - 1), D) : D);
    return mmul4(T, rot4(p0 + (m - 1) * dp));
  }
  /* total matrix of a helical film: turns, pitch P (nm), indices n1, n2, handedness h (+1 right, -1 left), optional twist (rad) between two halves */
  function helixMatrix(o, lam) {
    var per = 24, N = Math.max(2, Math.round(o.turns * per)), d = o.P / per, dp = o.h * 2 * Math.PI / per, p0 = dp / 2;
    if (!o.twist) return helixPart(o.n1, o.n2, d, p0, dp, N, lam);
    var m1 = Math.floor(N / 2);
    return mmul4(helixPart(o.n1, o.n2, d, p0, dp, m1, lam), helixPart(o.n1, o.n2, d, p0 + m1 * dp + o.twist, dp, N - m1, lam));
  }
  /* reflect and transmit incident field (ex, ey) [complex] from index-matched ambient na on both sides */
  function helixRT(T, na, ex, ey) {
    /* unknowns: rx, ry, tx, ty. Front: (ex+rx, na(ex-rx), ey+ry, na(ey-ry)) = T (tx, na tx, ty, na ty) */
    var A = [], b = [], i;
    for (i = 0; i < 4; i++) {
      var tcol0 = ca(T[i][0], cm(T[i][1], [na, 0])), tcol1 = ca(T[i][2], cm(T[i][3], [na, 0]));
      var rx = i === 0 ? [-1, 0] : i === 1 ? [na, 0] : [0, 0], ry = i === 2 ? [-1, 0] : i === 3 ? [na, 0] : [0, 0];
      A.push([rx, ry, tcol0, tcol1]);
      b.push(i === 0 ? ex : i === 1 ? [na * ex[0], na * ex[1]] : i === 2 ? ey : [na * ey[0], na * ey[1]]);
    }
    var x = csolve(A, b);
    return { r: [x[0], x[1]], t: [x[2], x[3]] };
  }
  function pw(v) { return v[0][0] * v[0][0] + v[0][1] * v[0][1] + v[1][0] * v[1][0] + v[1][1] * v[1][1]; }
  var RS2 = Math.SQRT1_2;
  var CIRC = { R: [[RS2, 0], [0, RS2]], L: [[RS2, 0], [0, -RS2]] };

  /* Helical columns and the deposition recipe */
  FIG['fig-nano-helix'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var h = 1, P = 340, rate = 0.5, nb = 1.75;
    choices(container, ['Right-handed', 'Left-handed'], 0, function (i) { h = i ? -1 : 1; draw(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nano-hx-p', label: 'Pitch P (nm)', min: 150, max: 600, step: 5, value: P, onChange: function (x) { P = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-hx-r', label: 'Film growth rate (nm/s)', min: 0.1, max: 2, step: 0.05, value: rate, onChange: function (x) { rate = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-hx-n', label: 'Average index n̄', min: 1.3, max: 2.4, step: 0.01, value: nb, onChange: function (x) { nb = +x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 270, 'Side view of helical columns on a rotating substrate, and the field of circularly polarised light of the same handedness'), svg = A.svg, fs = A.fs, W = A.W;
      var base = 236, Hh = 200, turns = 2.5, sc = Hh / (turns * 600) * 600 / P * (P / 600), zsc = Hh / turns;
      /* substrate */
      var cols = W > 560 ? 4 : 2, span = W > 560 ? W * 0.55 : W - 40, x0 = 20;
      el('rect', { x: x0 - 10, y: base, width: span + 20, height: 12, rx: 3, fill: c.border }, svg);
      txt(svg, x0 + span / 2, base + 26, 'substrate, rotating ' + (h > 0 ? 'clockwise seen from above' : 'anticlockwise seen from above'), { size: fs(9.5), fill: c.muted });
      var radius = Math.min(16, span / cols / 3.2);
      for (var k = 0; k < cols; k++) {
        var cx = x0 + span * (k + 0.5) / cols, seg = [];
        for (var t = 0; t <= turns * 360; t += 6) {
          var a = h * t * Math.PI / 180, x = cx + radius * Math.cos(a), y = base - t / 360 * zsc, depth = Math.sin(a);
          seg.push([x, y, depth]);
        }
        /* draw back segments faint, front segments strong */
        for (var j = 1; j < seg.length; j++) {
          var front = (seg[j][2] + seg[j - 1][2]) / 2 < 0;
          el('line', { x1: seg[j - 1][0], y1: seg[j - 1][1], x2: seg[j][0], y2: seg[j][1], stroke: front ? TEAL : c.faint, 'stroke-width': front ? 6 : 5, 'stroke-linecap': 'round' }, svg);
        }
      }
      /* pitch bracket */
      var bx = x0 + span + 6;
      el('line', { x1: bx, y1: base, x2: bx, y2: base - zsc, stroke: c.ink2, 'stroke-width': 1.5 }, svg);
      el('line', { x1: bx - 4, y1: base, x2: bx + 4, y2: base, stroke: c.ink2 }, svg);
      el('line', { x1: bx - 4, y1: base - zsc, x2: bx + 4, y2: base - zsc, stroke: c.ink2 }, svg);
      txt(svg, bx + 7, base - zsc / 2 + 4, 'P', { anchor: 'start', size: fs(11), fill: c.ink, weight: 600 });
      /* light helix */
      if (W > 560) {
        var lx = W * 0.82, amp = Math.min(46, W * 0.07), pts = [];
        el('line', { x1: lx, y1: base, x2: lx, y2: 20, stroke: c.muted, 'stroke-dasharray': '3 3' }, svg);
        for (var tt = 0; tt <= turns * 360; tt += 5) { var aa = h * tt * Math.PI / 180; pts.push([lx + amp * Math.cos(aa), base - tt / 360 * zsc, Math.sin(aa)]); }
        for (var q = 1; q < pts.length; q++) { var fr = (pts[q][2] + pts[q - 1][2]) / 2 < 0; el('line', { x1: pts[q - 1][0], y1: pts[q - 1][1], x2: pts[q][0], y2: pts[q][1], stroke: fr ? PURPLE : c.faint, 'stroke-width': fr ? 2.4 : 1.6 }, svg); }
        for (var m = 0; m <= turns * 360; m += 30) { var am = h * m * Math.PI / 180; el('line', { x1: lx, y1: base - m / 360 * zsc, x2: lx + amp * Math.cos(am), y2: base - m / 360 * zsc, stroke: PURPLE, 'stroke-width': 1, opacity: Math.sin(am) < 0 ? 0.8 : 0.3 }, svg); }
        txt(svg, lx, 14, 'field of ' + (h > 0 ? 'right' : 'left') + '-circular light, one instant', { size: fs(9.5), fill: c.ink2 });
        txt(svg, lx, base + 26, 'wavelength in the film = P: reflected', { size: fs(9.5), fill: c.muted });
      }
      var lam = nb * P, per = P / rate;
      out.innerHTML = 'A ' + (h > 0 ? 'right' : 'left') + '-handed film with pitch ' + P + ' nm and average index ' + nb.toFixed(2) + ' reflects ' + (h > 0 ? 'right' : 'left') + '-circular light centred near λ = n̄P = <strong>' + lam.toFixed(0) + ' nm</strong>' + (lam > 750 ? ' (infrared)' : lam < 380 ? ' (ultraviolet)' : '') + '. Growing at ' + rate.toFixed(2) + ' nm/s, the substrate must turn once every <strong>' + per.toFixed(0) + ' s</strong> (' + (60 / per).toFixed(2) + ' rpm), steadily, for every turn of the helix. Seen from above, the substrate turns ' + (h > 0 ? 'clockwise' : 'anticlockwise') + ': in its own frame the source then circles the other way, and the columns follow it.' +
        NOTE + 'Here a handedness is named after the helix that the electric field traces in space at one instant. Many optics books use the opposite name for the same light, so always check the convention.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Circular Bragg reflectance */
  FIG['fig-nano-cbragg'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mode = 0, turns = 10, P = 340, dn = 0.1, nb = 1.75;
    choices(container, ['Uniform helix', 'Twist defect in the middle (spectral hole)'], mode, function (i) { mode = i; draw(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nano-cb-t', label: 'Number of turns', min: 2, max: 40, step: 1, value: turns, onChange: function (x) { turns = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-cb-p', label: 'Pitch P (nm)', min: 220, max: 520, step: 5, value: P, onChange: function (x) { P = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-cb-d', label: 'Local birefringence Δn', min: 0.02, max: 0.25, step: 0.01, value: dn, onChange: function (x) { dn = +x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 260, 'Reflectance of a right-handed chiral film for right- and left-circularly polarised light'), svg = A.svg, fs = A.fs, W = A.W;
      var F = frame(svg, c, fs, { L: 50, R: W - 16, T: 14, B: 212, x0: 400, x1: 1000, y0: 0, y1: 1, xt: [[400, '400'], [500, '500'], [600, '600'], [700, '700'], [800, '800'], [900, '900'], [1000, '1000']], yt: [[0, '0'], [0.25, '25%'], [0.5, '50%'], [0.75, '75%'], [1, '100%']], xl: 'wavelength (nm)', yl: 'reflectance' });
      for (var l = 400; l < 750; l += 10) el('rect', { x: F.X(l), y: 212, width: F.X(l + 10) - F.X(l) + 0.5, height: 5, fill: wlRGB(l + 5) }, svg);
      var o = { turns: turns, P: P, n1: nb + dn / 2, n2: nb - dn / 2, h: 1, twist: mode ? Math.PI / 2 : 0 };
      var pr = [], pl = [], best = 0, bl = 0, hole = 0, hl = 0, lc = nb * P;
      for (var lm = 400; lm <= 1000; lm += (Math.abs(lm - lc) < dn * P ? 0.5 : 2)) {
        var T = helixMatrix(o, lm), a = helixRT(T, nb, CIRC.R[0], CIRC.R[1]), b = helixRT(T, nb, CIRC.L[0], CIRC.L[1]), ra = pw(a.r), rb = pw(b.r);
        pr.push([F.X(lm), F.Y(ra)]); pl.push([F.X(lm), F.Y(rb)]);
        if (ra > best) { best = ra; bl = lm; }
        if (mode && Math.abs(lm - lc) < dn * P / 3 && 1 - ra > hole) { hole = 1 - ra; hl = lm; }
      }
      line(svg, pl, c.muted, 2, { 'stroke-dasharray': '6 4' });
      line(svg, pr, PURPLE, 2.6);
      txt(svg, W - 20, 28, 'purple: right-circular; dashed: left-circular', { anchor: 'end', size: fs(9.5), fill: c.ink2 });
      var est = Math.pow(Math.tanh(Math.PI * turns * dn / nb), 2);
      out.innerHTML = (mode ? 'With a 90° twist in the middle, a narrow window of transmission opens at <strong>' + hl.toFixed(1) + ' nm</strong>, where <strong>' + (100 * hole).toFixed(0) + '%</strong> of right-circular light gets through a film that otherwise reflects it.' :
        'The film reflects up to <strong>' + (100 * best).toFixed(0) + '%</strong> of right-circular light near <strong>' + bl.toFixed(0) + ' nm</strong> (n̄P = ' + lc.toFixed(0) + ' nm; band about Δn·P = ' + (dn * P).toFixed(0) + ' nm wide). Left-circular light passes almost untouched. Estimate for the peak: tanh²(πNΔn/n̄) = ' + (100 * est).toFixed(0) + '%.') +
        NOTE + 'Exact 4×4 calculation for a right-handed helix of in-plane birefringent slices (n̄ = 1.75), light at normal incidence from an index-matched medium on both sides, no absorption. GLAD films also tilt their columns out of the plane, which changes the numbers but not the picture.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Optical rotation and ellipticity of transmitted light */
  FIG['fig-nano-rotation'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var turns = 6, P = 340, dn = 0.1, nb = 1.75;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nano-ro-t', label: 'Number of turns', min: 1, max: 20, step: 1, value: turns, onChange: function (x) { turns = +x; draw(); } });
    FIG.slider(ctr, { id: 'nano-ro-d', label: 'Local birefringence Δn', min: 0.02, max: 0.25, step: 0.01, value: dn, onChange: function (x) { dn = +x; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 270, 'Rotation of the plane of polarisation and ellipticity of light transmitted by a chiral film'), svg = A.svg, fs = A.fs, W = A.W;
      var F = frame(svg, c, fs, { L: 50, R: W - 16, T: 14, B: 222, x0: 400, x1: 1000, y0: -90, y1: 90, xt: [[400, '400'], [500, '500'], [600, '600'], [700, '700'], [800, '800'], [900, '900'], [1000, '1000']], yt: [[-90, '−90°'], [-45, '−45°'], [0, '0°'], [45, '45°'], [90, '90°']], xl: 'wavelength (nm)', yl: 'angle' });
      var lc = nb * P;
      el('rect', { x: F.X(lc - dn * P / 2), y: 14, width: F.X(lc + dn * P / 2) - F.X(lc - dn * P / 2), height: 208, fill: PURPLE, opacity: 0.08 }, svg);
      txt(svg, F.X(lc), 26, 'Bragg band', { size: fs(9), fill: PURPLE });
      var o = { turns: turns, P: P, n1: nb + dn / 2, n2: nb - dn / 2, h: 1 }, pa = [], pe = [], prev = null, rot800 = 0;
      for (var lm = 400; lm <= 1000; lm += 2) {
        var r = helixRT(helixMatrix(o, lm), nb, [1, 0], [0, 0]), tx = r.t[0], ty = r.t[1];
        var s0 = tx[0] * tx[0] + tx[1] * tx[1] + ty[0] * ty[0] + ty[1] * ty[1], s1 = tx[0] * tx[0] + tx[1] * tx[1] - ty[0] * ty[0] - ty[1] * ty[1];
        var s2 = 2 * (tx[0] * ty[0] + tx[1] * ty[1]), s3 = 2 * (tx[1] * ty[0] - tx[0] * ty[1]);
        var psi = 0.5 * Math.atan2(s2, s1) * 180 / Math.PI, chi = 0.5 * Math.asin(Math.max(-1, Math.min(1, s3 / s0))) * 180 / Math.PI;
        if (prev !== null && Math.abs(psi - prev) > 60) { line(svg, pa, BLUE, 2.4); pa = []; }
        pa.push([F.X(lm), F.Y(psi)]); pe.push([F.X(lm), F.Y(chi)]); prev = psi;
        if (lm === 800) rot800 = psi;
      }
      line(svg, pa, BLUE, 2.4);
      line(svg, pe, AMBER, 2, { 'stroke-dasharray': '5 3' });
      txt(svg, W - 20, F.Y(80), 'blue: rotation of the plane; dashed: ellipticity', { anchor: 'end', size: fs(9.5), fill: c.ink2 });
      out.innerHTML = 'Linearly polarised light leaves the film rotated, by an angle that grows with thickness and changes sign across the Bragg band near ' + lc.toFixed(0) + ' nm. At 800 nm, well outside the band, ' + turns + ' turns rotate the plane by <strong>' + rot800.toFixed(1) + '°</strong>. Inside the band one circular component is reflected, so the transmitted light becomes strongly elliptical.' +
        NOTE + 'Same model as Figure 4 (right-handed, pitch 340 nm, n̄ = 1.75), with x-polarised light entering. Angles are measured between −90° and 90°, so large rotations wrap around.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-nano8'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'A chiral object is one that…', options: ['Is transparent', 'Cannot be superimposed on its mirror image', 'Has a high refractive index', 'Is magnetic'], answer: 1, explanation: 'Hands, helices and many molecules are chiral.' },
      { question: 'Helical GLAD films are grown by…', options: ['Tilting the substrate back and forth', 'Rotating the substrate slowly and steadily during oblique deposition', 'Etching', 'Spinning a liquid'], answer: 1, explanation: 'One full rotation adds one turn, of pitch P = growth rate × rotation period.' },
      { question: 'A right-handed chiral film in its Bragg band…', options: ['Reflects both circular polarisations', 'Reflects light of the same handedness and transmits the other', 'Absorbs all light', 'Reflects linear light only'], answer: 1, explanation: 'This is the circular Bragg phenomenon.' },
      { question: 'The centre wavelength of the circular Bragg band is about…', options: ['P/n̄', 'n̄P', '2n̄P', 'P/2'], answer: 1, explanation: 'Light whose wavelength in the film equals the pitch is reflected.' },
      { question: 'The width of the band is roughly…', options: ['Δn·P', 'n̄·P', 'P/Δn', 'Independent of Δn'], answer: 0, explanation: 'Stronger local birefringence gives a wider band.' },
      { question: 'Increasing the number of turns…', options: ['Narrows the band to zero', 'Raises the peak reflectance towards 100%', 'Shifts the band to blue', 'Changes the handedness'], answer: 1, explanation: 'Peak reflectance ≈ tanh²(πNΔn/n̄).' },
      { question: 'A spectral-hole filter is made by…', options: ['Adding a metal layer', 'Inserting a twist (phase defect) between two chiral sections', 'Doubling the pitch', 'Using linear polarisers'], answer: 1, explanation: 'The defect opens a narrow transmission line inside the reflection band.' },
      { question: 'Outside the Bragg band, a chiral film…', options: ['Does nothing', 'Rotates the plane of linear polarisation (optical activity)', 'Reflects all light', 'Becomes opaque'], answer: 1, explanation: 'The rotation grows with thickness and changes sign across the band.' },
      { question: 'Robbie, Brett and Lakhtakia reported chiral sculptured thin films in…', options: ['1959', '1996', '2009', '2012'], answer: 1, explanation: 'Nature, 1996, though Young and Kowal had made optically active films by oblique deposition in 1959.' },
      { question: 'Gold helices made by direct laser writing (Gansel et al., 2009) act as…', options: ['Lasers', 'Broadband circular polarisers in the infrared', 'Anti-reflection coatings', 'Humidity sensors'], answer: 1, explanation: 'Metal helices interact strongly with one circular polarisation over a wide band.' }
    ]);
  };

})();
