/* ==========================================================================
   RNLearn — Reflection and Refraction (Rays and Waves, Part 2)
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
    var last = 0;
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
      raised: FIG.getCSSVar('--surface-raised', '#f4f2ed'),
      warn: FIG.getCSSVar('--callout-warn', '#b45309'),
      tip: FIG.getCSSVar('--callout-tip', '#15803d'),
      key: FIG.getCSSVar('--callout-key', '#7c3aed')
    };
  }
  var READ_CSS = 'margin-top:0.6rem;padding:0.7rem 0.9rem;border:1px solid var(--border);border-radius:var(--radius-sm);background:var(--surface-raised);font-family:var(--font-sans);font-size:0.9rem;line-height:1.5;color:var(--ink-secondary);';
  var NOTE = '<br><span style="font-size:0.86rem;color:var(--ink-muted);">';
  var ROW_CSS = 'display:flex;gap:0.4rem;flex-wrap:wrap;align-items:center;margin-bottom:0.6rem;';

  /* Physics helpers */
  var KB = 1.380649e-23, EV = 1.602176634e-19, YEAR = 365.25 * 86400;
  function erfc(x) {
    var z = Math.abs(x), t = 1 / (1 + 0.5 * z);
    var r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
    return x >= 0 ? r : 2 - r;
  }
  function Qf(z) { return 0.5 * erfc(z / Math.SQRT2); }
  function sup(n) { var m = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' }; return String(n).split('').map(function (ch) { return m[ch] || ch; }).join(''); }
  function sci(v, d) {
    if (v === 0) return '0';
    var e = Math.floor(Math.log10(Math.abs(v))), m = v / Math.pow(10, e);
    if (Math.abs(e) < 3) return sig2(v);
    return m.toFixed(d === undefined ? 1 : d - 1) + ' × 10' + sup(e);
  }
  function oneIn(p) {
    if (p >= 0.5) return 'about 1 in 2 or worse';
    if (p < 1e-15) return 'less than 1 in 10' + sup(15);
    var n = 1 / p;
    if (n < 1e4) return '1 in ' + Math.round(n).toLocaleString('en-GB');
    return '1 in ' + sci(n, 2);
  }
  function sig2(v) { return Number(Number(v).toPrecision(2)).toLocaleString('en-GB', { maximumFractionDigits: 3 }); }
  function duration(s) {
    if (!isFinite(s) || s > 1e30) return 'longer than the age of the universe';
    var a = Math.abs(s);
    if (a < 1e-6) return sci(s * 1e9, 2) + ' ns';
    if (a < 1e-3) return sig2(s * 1e6) + ' µs';
    if (a < 1) return sig2(s * 1e3) + ' ms';
    if (a < 120) return sig2(s) + ' s';
    if (a < 7200) return sig2(s / 60) + ' minutes';
    if (a < 2 * 86400) return sig2(s / 3600) + ' hours';
    if (a < YEAR) return sig2(s / 86400) + ' days';
    if (a < 1e3 * YEAR) return sig2(s / YEAR) + ' years';
    if (a > 4.35e17) return sci(s / YEAR, 2) + ' years (longer than the age of the universe)';
    return sci(s / YEAR, 2) + ' years';
  }

  /* shared plotting helpers (Parts 3 onwards) */
  function axes(svg, c, fs, o) {
    // o: L,R,T,B, x0,x1,y0,y1, xt:[[v,label]], yt:[[v,label]], xl, yl
    function X(v) { return o.L + (v - o.x0) / (o.x1 - o.x0) * (o.R - o.L); }
    function Y(v) { return o.B - (v - o.y0) / (o.y1 - o.y0) * (o.B - o.T); }
    (o.yt || []).forEach(function (t) {
      el('line', { x1: o.L, y1: Y(t[0]), x2: o.R, y2: Y(t[0]), stroke: c.border, 'stroke-dasharray': '3 3' }, svg);
      txt(svg, o.L - 6, Y(t[0]) + 4, t[1], { anchor: 'end', size: fs(9.5), fill: c.muted });
    });
    (o.xt || []).forEach(function (t) {
      el('line', { x1: X(t[0]), y1: o.B, x2: X(t[0]), y2: o.B + 4, stroke: c.muted }, svg);
      txt(svg, X(t[0]), o.B + 15, t[1], { size: fs(9.5), fill: c.muted });
    });
    el('line', { x1: o.L, y1: o.B, x2: o.R, y2: o.B, stroke: c.muted }, svg);
    el('line', { x1: o.L, y1: o.T, x2: o.L, y2: o.B, stroke: c.muted }, svg);
    if (o.xl) txt(svg, (o.L + o.R) / 2, o.B + 32, o.xl, { size: fs(10), fill: c.ink2 });
    if (o.yl) {
      var yx = Math.max(11, o.L - 38);
      var t = el('text', { x: yx, y: (o.T + o.B) / 2, 'text-anchor': 'middle', 'font-size': fs(10), fill: c.ink2, 'font-family': FIG.getCSSVar('--font-sans'), transform: 'rotate(-90 ' + yx + ' ' + ((o.T + o.B) / 2) + ')' }, svg);
      t.textContent = o.yl;
    }
    return { X: X, Y: Y };
  }
  function poly(svg, pts, X, Y, attrs) {
    var a = { points: pts.map(function (p) { return X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1); }).join(' '), fill: 'none' };
    for (var k in attrs) a[k] = attrs[k];
    return el('polyline', a, svg);
  }

  /* optics helpers */
  function wlRGB(nm) {
    // approximate sRGB colour of a spectral line (380–780 nm)
    var r = 0, g = 0, b = 0;
    if (nm < 440) { r = -(nm - 440) / 60; b = 1; }
    else if (nm < 490) { g = (nm - 440) / 50; b = 1; }
    else if (nm < 510) { g = 1; b = -(nm - 510) / 20; }
    else if (nm < 580) { r = (nm - 510) / 70; g = 1; }
    else if (nm < 645) { r = 1; g = -(nm - 645) / 65; }
    else { r = 1; }
    var f = nm < 420 ? 0.3 + 0.7 * (nm - 380) / 40 : nm > 700 ? 0.3 + 0.7 * (780 - nm) / 80 : 1;
    f = Math.max(0.15, f);
    function ch(v) { return Math.round(255 * Math.pow(Math.max(0, v) * f, 0.8)); }
    return 'rgb(' + ch(r) + ',' + ch(g) + ',' + ch(b) + ')';
  }
  function arrow(svg, x1, y1, x2, y2, col, w, head) {
    w = w || 1.6; head = head || 7;
    el('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, 'stroke-width': w }, svg);
    var a = Math.atan2(y2 - y1, x2 - x1), h = head;
    el('polygon', { points: [x2, y2, x2 - h * Math.cos(a - 0.4), y2 - h * Math.sin(a - 0.4), x2 - h * Math.cos(a + 0.4), y2 - h * Math.sin(a + 0.4)].map(function (v) { return v.toFixed(1); }).join(','), fill: col }, svg);
  }
  // a ray with an arrowhead at its middle, showing direction
  function ray(svg, x1, y1, x2, y2, col, w, op) {
    el('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, 'stroke-width': w || 1.8, opacity: op === undefined ? 1 : op }, svg);
    var mx = (x1 + x2) / 2, my = (y1 + y2) / 2, a = Math.atan2(y2 - y1, x2 - x1), h = 6;
    if (Math.hypot(x2 - x1, y2 - y1) > 30) el('polygon', { points: [mx + h * Math.cos(a), my + h * Math.sin(a), mx + h * Math.cos(a + 2.5), my + h * Math.sin(a + 2.5), mx + h * Math.cos(a - 2.5), my + h * Math.sin(a - 2.5)].map(function (v) { return v.toFixed(1); }).join(','), fill: col, opacity: op === undefined ? 1 : op }, svg);
  }
  function deg(r) { return r * 180 / Math.PI; }
  function rad(d) { return d * Math.PI / 180; }
  function fmt(v, d) { return Number(v).toFixed(d === undefined ? 2 : d); }
  var RED = '#dc2626', BLUE = '#2563eb', GREEN = '#16a34a', AMBER = '#d97706', TEAL = '#0e7490', PURPLE = '#7c3aed';
  /* refractive index of common materials, wavelength in micrometres (Sellmeier fits; water: Cauchy fit) */
  var GLASS = {
    bk7: { name: 'Crown glass (N-BK7)', B: [1.03961212, 0.231792344, 1.01046945], Cc: [0.00600069867, 0.0200179144, 103.560653] },
    sf11: { name: 'Dense flint glass (SF11)', B: [1.73759695, 0.313747346, 1.89878101], Cc: [0.013188707, 0.0623068142, 155.23629] },
    f2: { name: 'Flint glass (F2)', B: [1.34533359, 0.209073176, 0.937357162], Cc: [0.00997743871, 0.0470450767, 111.886764] },
    silica: { name: 'Fused silica', B: [0.6961663, 0.4079426, 0.8974794], Cc: [0.004679148, 0.01351206, 97.93400] },
    water: { name: 'Water', cauchy: [1.3242, 0.00306] }
  };
  function nOf(key, um) {
    var g = GLASS[key];
    if (g.cauchy) return g.cauchy[0] + g.cauchy[1] / (um * um);
    var L2 = um * um, s = 1;
    for (var i = 0; i < 3; i++) s += g.B[i] * L2 / (L2 - g.Cc[i]);
    return Math.sqrt(s);
  }
  /* Fresnel reflectance at an interface, angle of incidence ti (radians) */
  function fresnelR(n1, n2, ti) {
    var st = n1 / n2 * Math.sin(ti);
    if (st >= 1) return { s: 1, p: 1, R: 1, tir: true };
    var ci = Math.cos(ti), ct = Math.sqrt(1 - st * st);
    var rs = (n1 * ci - n2 * ct) / (n1 * ci + n2 * ct), rp = (n2 * ci - n1 * ct) / (n2 * ci + n1 * ct);
    return { s: rs * rs, p: rp * rp, R: (rs * rs + rp * rp) / 2, tir: false, tt: Math.asin(st) };
  }
  /* 2D vectors and ray tracing */
  function vdot(a, b) { return a[0] * b[0] + a[1] * b[1]; }
  function vnorm(a) { var l = Math.hypot(a[0], a[1]); return [a[0] / l, a[1] / l]; }
  function reflectV(d, nrm) { var k = 2 * vdot(d, nrm); return [d[0] - k * nrm[0], d[1] - k * nrm[1]]; }
  // d: unit direction; nrm: unit surface normal (either side); returns refracted unit direction or null (total internal reflection)
  function refractV(d, nrm, n1, n2) {
    if (vdot(d, nrm) > 0) nrm = [-nrm[0], -nrm[1]];
    var ci = -vdot(d, nrm), r = n1 / n2, k = 1 - r * r * (1 - ci * ci);
    if (k < 0) return null;
    var f = r * ci - Math.sqrt(k);
    return [r * d[0] + f * nrm[0], r * d[1] + f * nrm[1]];
  }
  // distance along a ray (p, d) to a segment a-b, or Infinity
  function hitSeg(p, d, a, b) {
    var ex = b[0] - a[0], ey = b[1] - a[1], den = d[0] * ey - d[1] * ex;
    if (Math.abs(den) < 1e-12) return Infinity;
    var t = ((a[0] - p[0]) * ey - (a[1] - p[1]) * ex) / den, u = ((a[0] - p[0]) * d[1] - (a[1] - p[1]) * d[0]) / den;
    return t > 1e-9 && u >= 0 && u <= 1 ? t : Infinity;
  }
  // distance along a ray to a circle (centre c, radius r); inside: take the far intersection
  function hitCircle(p, d, cc, r) {
    var ox = p[0] - cc[0], oy = p[1] - cc[1], b = ox * d[0] + oy * d[1], q = ox * ox + oy * oy - r * r, disc = b * b - q;
    if (disc < 0) return Infinity;
    var s = Math.sqrt(disc), t1 = -b - s, t2 = -b + s;
    if (t1 > 1e-7) return t1;
    if (t2 > 1e-7) return t2;
    return Infinity;
  }
  function pts(svg, P, attrs) {
    var a = { points: P.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: 'none' };
    for (var k in attrs) a[k] = attrs[k];
    return el('polyline', a, svg);
  }
  function setVal(container, id, text) { var i = container.querySelector('#' + id); if (i) i.parentNode.querySelector('.fig-control-value').textContent = text; }

  function clipG(svg, x, y, w, h) {
    var cid = 'opc' + Math.round(Math.random() * 1e9);
    el('rect', { x: x, y: y, width: w, height: h }, el('clipPath', { id: cid }, el('defs', {}, svg)));
    return el('g', { 'clip-path': 'url(#' + cid + ')' }, svg);
  }


  /* Series map */
  var OP_PART = 2;
  var OP_SLUGS = ['light-rays-and-waves', 'reflection-and-refraction', 'lenses-and-mirrors', 'optical-instruments', 'light-as-a-wave', 'interference-of-light', 'diffraction-of-light', 'polarised-light', 'light-in-matter', 'coherence-of-light', 'fourier-optics-and-holography', 'lasers-beams-and-fibres'];
  var OP_PARTS = [
    ['Light, Rays and Waves', 'What light is, how fast it goes, the spectrum, rays and wavefronts, shadows, brightness and the inverse-square law.'],
    ['Reflection and Refraction', 'The law of reflection, Fermat’s principle, Snell’s law, total internal reflection, prisms, dispersion, rainbows and mirages.'],
    ['Lenses and Mirrors', 'How a lens bends light to a focus, the thin-lens equation, images and magnification, curved mirrors and ray matrices.'],
    ['Optical Instruments', 'The eye, the camera, the magnifying glass, microscopes and telescopes, and the aberrations that blur them.'],
    ['Light as a Wave', 'Waves, phase and superposition, Huygens’ principle, Maxwell’s electromagnetic wave, intensity and how rays follow from waves.'],
    ['Interference', 'Young’s two slits, soap films and coatings, Newton’s rings, the Michelson interferometer and the Fabry–Pérot.'],
    ['Diffraction', 'Single slits, gratings and spectrometers, the Airy disc and the limit of resolution, Fresnel diffraction and the Poisson spot.'],
    ['Polarisation', 'Polarisers and Malus’s law, Brewster’s angle, birefringence, wave plates, optical activity and liquid-crystal displays.'],
    ['Light in Matter', 'Why glass slows light, dispersion and absorption, the Fresnel equations, metals, and why the sky is blue.'],
    ['Coherence', 'Why sunlight makes poor fringes and lasers make good ones: coherence time and length, spatial coherence, speckle and star sizes.'],
    ['Fourier Optics and Holography', 'Spatial frequencies, the lens as a Fourier transformer, spatial filtering, phase contrast, Abbe’s theory of imaging and holograms.'],
    ['Lasers, Beams and Fibres', 'Stimulated emission, laser cavities, Gaussian beams and focusing, optical fibres and waveguides.']
  ];
  FIG['fig-op-map'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var CUR = OP_PART, sel = CUR, N = OP_PARTS.length;
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    var SHORT = ['Light', 'Refraction', 'Lenses', 'Instruments', 'Waves', 'Interference', 'Diffraction', 'Polarisation', 'Matter', 'Coherence', 'Fourier', 'Lasers'];
    var cols = ['#d97706', '#0e7490', '#7c3aed', '#16a34a'];
    function colOf(i) { return cols[i < 4 ? 0 : i < 8 ? 1 : i < 10 ? 2 : 3]; }
    function draw() {
      var c = C(), w0 = svgWrap.clientWidth || container.clientWidth || 700, per = w0 < 520 ? 4 : w0 < 900 ? 6 : 12, rows = Math.ceil(N / per);
      var A = newSVG(svgWrap, container, rows * 74 + 14, 'Map of the twelve parts of the series'), W = A.W, svg = A.svg, fs = A.fs;
      for (var i = 0; i < N; i++) {
        var rr = Math.floor(i / per), kk = i % per, cx = 26 + (W - 52) * (kk + 0.5) / per, cy = 32 + rr * 74, col = colOf(i);
        if (kk > 0) el('line', { x1: 26 + (W - 52) * (kk - 0.5) / per + 13, y1: cy, x2: cx - 13, y2: cy, stroke: c.border, 'stroke-width': 2 }, svg);
        var g = el('g', { tabindex: 0, role: 'button', 'aria-label': 'Part ' + (i + 1) + ': ' + OP_PARTS[i][0], style: 'cursor:pointer' }, svg);
        el('circle', { cx: cx, cy: cy, r: i + 1 === sel ? 14 : 11, fill: i + 1 === CUR ? col : c.surface, stroke: col, 'stroke-width': i + 1 === sel ? 3 : 2 }, g);
        txt(g, cx, cy + 4, String(i + 1), { size: fs(10), weight: 700, fill: i + 1 === CUR ? '#fff' : col });
        txt(g, cx, cy + 30, SHORT[i], { size: fs(9), fill: c.ink2 });
        (function (n) { keyClick(g, function () { sel = n; draw(); }); })(i + 1);
      }
      var link = sel === CUR ? ' <em>(you are here)</em>' : OP_SLUGS[sel - 1] ? ' <a href="' + OP_SLUGS[sel - 1] + '.html">Go to Part ' + sel + ' →</a>' : '';
      out.innerHTML = '<strong>Part ' + sel + ': ' + OP_PARTS[sel - 1][0] + '.</strong> ' + OP_PARTS[sel - 1][1] + link + NOTE + 'Amber: rays (Parts 1–4). Teal: waves (5–8). Purple: light and matter (9–10). Green: modern optics (11–12).</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Timeline */
  var ERAS = [
    { name: 'Measuring refraction', color: '#d97706' },
    { name: 'Principles and guiding', color: '#0e7490' },
    { name: 'Colours, rainbows and mirages', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: 'c. 150', icon: '📜', era: 0, sec: 5, title: 'Ptolemy’s tables', text: 'Claudius Ptolemy measures how much light bends between air, water and glass, and tabulates the angles.' },
    { year: '984', icon: '🔥', era: 0, sec: 5, title: 'Ibn Sahl’s law', text: 'In a treatise on burning mirrors and lenses, Ibn Sahl uses a geometric rule equivalent to the sine law of refraction.' },
    { year: 'c. 1305', icon: '🌧️', era: 2, sec: 8, title: 'Theodoric’s raindrops', text: 'Theodoric of Freiberg explains the rainbow with water-filled glass globes: refraction, reflection, refraction.' },
    { year: '1602', icon: '✍️', era: 0, sec: 5, title: 'Harriot’s sines', text: 'Thomas Harriot finds the sine law of refraction but never publishes it.' },
    { year: '1621', icon: '📐', era: 0, sec: 5, title: 'Snell’s law', text: 'Willebrord Snell finds the law in a form equivalent to the sine law; it circulates in manuscript.' },
    { year: '1637', icon: '📗', era: 2, sec: 8, title: 'Descartes publishes', text: 'René Descartes publishes the sine law and computes the 42° angle of the rainbow by tracing rays.' },
    { year: '1662', icon: '⏱️', era: 1, sec: 4, title: 'Least time', text: 'Pierre de Fermat derives the law of refraction from the principle that light takes the quickest path.' },
    { year: '1672', icon: '🌈', era: 2, sec: 7, title: 'Newton’s prism', text: 'Isaac Newton shows that each colour has its own refrangibility: dispersion.' },
    { year: '1798', icon: '🏜️', era: 2, sec: 8, title: 'Mirages explained', text: 'Gaspard Monge, with Napoleon’s army in Egypt, explains desert mirages by refraction in heated air.' },
    { year: '1838', icon: '〰️', era: 2, sec: 8, title: 'Airy’s rainbow', text: 'George Airy explains the faint extra bands inside the rainbow with a wave theory.' },
    { year: '1842', icon: '⛲', era: 1, sec: 6, title: 'Light in a water jet', text: 'Daniel Colladon guides light along a curved jet of water by total internal reflection.' }
  ];
  FIG['fig-op2-timeline'] = function (figEl) {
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
      var rows = W < 560 ? 3 : W < 860 ? 2 : 1, per = Math.ceil(EVENTS.length / rows), rowH = 118, H = rows * rowH + 6, pad = 40;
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
  };

  /* -----------------------------------------------------------------------
     Figure: reflection from a smooth mirror and a rough surface
     ----------------------------------------------------------------------- */
  FIG['fig-op2-mirror'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mode = 0, ex = 0.75, seed = 3;
    var svgWrap = div('', container);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS;
    var bs = ['Smooth mirror', 'Rough surface'].map(function (l, i) { var b = btn(l, bwrap); b.addEventListener('click', function () { mode = i; draw(); }); return b; });
    var rb = btn('New rough surface', bwrap); rb.addEventListener('click', function () { seed++; mode = 1; draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op2-mi-e', label: 'Where the eye is', min: 0.45, max: 0.95, step: 0.01, value: ex, onChange: function (v) { ex = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    function draw() {
      bs.forEach(function (b, i) { b.classList.toggle('active', i === mode); });
      var c = C(), A = newSVG(svgWrap, container, 320, 'Rays reflecting from a mirror and from a rough surface'), W = A.W, svg = A.svg, fs = A.fs;
      var my = 170, ox = W * 0.25, oy = 60, exx = W * ex, ey = 60;
      if (mode === 0) {
        el('rect', { x: 14, y: my, width: W - 28, height: 8, fill: c.faint }, svg);
        for (var k = 0; k < 30; k++) el('line', { x1: 14 + k * (W - 28) / 30, y1: my + 8, x2: 6 + k * (W - 28) / 30, y2: my + 16, stroke: c.faint }, svg);
        var ix = ox, iy = 2 * my - oy;
        // fan of rays from the object, all appearing to come from the image
        [-0.9, -0.5, -0.15, 0.25, 0.6].forEach(function (a) {
          var px = ox + (my - oy) * Math.tan(a);
          if (px < 20 || px > W - 20) return;
          ray(svg, ox, oy, px, my, AMBER, 1.1, 0.45);
          ray(svg, px, my, px + (my - oy) * 0.9 * Math.tan(a), my - (my - oy) * 0.9, AMBER, 1.1, 0.45);
          el('line', { x1: px, y1: my, x2: ix, y2: iy, stroke: AMBER, 'stroke-dasharray': '3 4', opacity: 0.35 }, svg);
        });
        // the ray that reaches the eye
        var t = (my - ey) / (iy - ey), px2 = exx + (ix - exx) * t;
        ray(svg, ox, oy, px2, my, RED, 2.2);
        ray(svg, px2, my, exx, ey, RED, 2.2);
        el('line', { x1: px2, y1: my, x2: ix, y2: iy, stroke: RED, 'stroke-dasharray': '5 4', 'stroke-width': 1.4 }, svg);
        el('line', { x1: px2, y1: my - 60, x2: px2, y2: my, stroke: c.muted, 'stroke-dasharray': '2 3' }, svg);
        var th = deg(Math.atan2(Math.abs(ox - px2), my - oy));
        txt(svg, px2 - 8, my - 40, 'θ', { size: fs(11), fill: c.ink2, anchor: 'end' });
        txt(svg, px2 + 8, my - 40, 'θ', { size: fs(11), fill: c.ink2, anchor: 'start' });
        // object, image, eye
        arrow(svg, ox, oy + 26, ox, oy, c.ink, 2.6, 8);
        arrow(svg, ix, iy - 26, ix, iy, c.faint, 2.6, 8);
        txt(svg, ox - 10, oy + 18, 'object', { size: fs(10), fill: c.ink2, anchor: 'end' });
        txt(svg, ix - 10, iy - 6, 'image', { size: fs(10), fill: c.muted, anchor: 'end' });
        el('ellipse', { cx: exx, cy: ey, rx: 11, ry: 7, fill: c.surface, stroke: c.ink, 'stroke-width': 1.5 }, svg);
        el('circle', { cx: exx, cy: ey, r: 3.5, fill: c.ink }, svg);
        txt(svg, exx, ey - 14, 'eye', { size: fs(10), fill: c.ink2 });
        out.innerHTML = 'At the mirror the angle of reflection equals the angle of incidence, both measured from the normal (dotted line): here <strong>' + th.toFixed(0) + '°</strong>. Every reflected ray, traced backwards (dashed), passes through the same point behind the mirror, so the eye sees an <strong>image</strong> there, as far behind the mirror as the object is in front. Move the eye: the reflection point moves, the image stays put.' +
          NOTE + 'The image is called virtual because no light actually reaches it; the dashed lines are only extensions of the rays.</span>';
      } else {
        // rough surface: random facets
        var n = 40, seg = (W - 28) / n, ptsS = [], norms = [];
        var s0 = seed;
        for (var j = 0; j <= n; j++) ptsS.push([14 + j * seg, my + (rnd() - 0.5) * 14]);
        seed = s0;
        pts(svg, ptsS, { stroke: c.ink2, 'stroke-width': 2 });
        for (j = 0; j < n; j++) { var dx = ptsS[j + 1][0] - ptsS[j][0], dy = ptsS[j + 1][1] - ptsS[j][1], l = Math.hypot(dx, dy); norms.push([dy / l, -dx / l]); }
        var d = vnorm([1, 1.1]);
        for (var r = 0; r < 9; r++) {
          var x0 = W * 0.08 + r * W * 0.07, jj = Math.min(n - 1, Math.floor((x0 + (my - 20) / 1.1 - 14) / seg));
          var hp = [ptsS[jj][0] + seg / 2, (ptsS[jj][1] + ptsS[jj + 1][1]) / 2];
          var sx = hp[0] - d[0] * 200, sy = hp[1] - d[1] * 200;
          var rd = reflectV(d, norms[jj]);
          ray(svg, sx, sy, hp[0], hp[1], AMBER, 1.4, 0.8);
          ray(svg, hp[0], hp[1], hp[0] + rd[0] * 150, hp[1] + rd[1] * 150, BLUE, 1.4, 0.8);
        }
        out.innerHTML = 'Parallel rays fall on a rough surface. Each obeys the law of reflection at its own small facet, but the facets point in different directions, so the reflected rays scatter everywhere. This is <strong>diffuse reflection</strong>: no image forms, but the surface can be seen from every direction. Paper, cloth and paint reflect this way; mirrors, still water and polished metal reflect <strong>specularly</strong>.' +
          NOTE + 'A surface looks smooth to light if its bumps are much smaller than the wavelength, about half a micrometre: a mirror must be polished to within a few tens of nanometres.</span>';
      }
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Fermat's principle, the quickest path across an interface
     ----------------------------------------------------------------------- */
  FIG['fig-op2-fermat'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var n1 = 1, n2 = 1.5, xf = 0.3, D = 10, h1 = 4, h2 = 4;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op2-fe-x', label: 'Where the path crosses', min: 0, max: 1, step: 0.005, value: xf, onChange: function (v) { xf = v; draw(); } });
    FIG.slider(ctr, { id: 'op2-fe-n', label: 'Refractive index below', min: 1, max: 2.4, step: 0.01, value: n2, onChange: function (v) { n2 = v; draw(); } });
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS;
    var fb = btn('Find the quickest path', bwrap);
    fb.addEventListener('click', function () { xf = best() / D; var s = container.querySelector('#op2-fe-x'); if (s) s.value = xf; draw(); });
    var out = div('', container); out.style.cssText = READ_CSS;
    function T(x) { return n1 * Math.hypot(x, h1) + n2 * Math.hypot(D - x, h2); }
    function best() { var lo = 0, hi = D; for (var i = 0; i < 80; i++) { var m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3; if (T(m1) < T(m2)) hi = m2; else lo = m1; } return (lo + hi) / 2; }
    function draw() {
      setVal(container, 'op2-fe-x', (xf * D).toFixed(2) + ' m');
      var c = C(), W0 = svgWrap.clientWidth || container.clientWidth || 640, wide = W0 >= 600, H = wide ? 260 : 480;
      var A = newSVG(svgWrap, container, H, 'Paths from A to B crossing an interface, and their travel times'), W = A.W, svg = A.svg, fs = A.fs;
      var pw = wide ? W * 0.5 : W, ph = wide ? H : 250, sc = Math.min((pw - 40) / D, (ph - 40) / (h1 + h2)), x0 = (pw - D * sc) / 2, yI = 20 + h1 * sc;
      function P(x, y) { return [x0 + x * sc, yI - y * sc]; }
      el('rect', { x: 0, y: yI, width: pw, height: ph - yI, fill: TEAL, opacity: 0.08 + 0.1 * (n2 - 1) }, svg);
      el('line', { x1: 0, y1: yI, x2: pw, y2: yI, stroke: c.muted }, svg);
      txt(svg, 8, yI - 6, 'n = 1 (air)', { size: fs(10), fill: c.muted, anchor: 'start' });
      txt(svg, 8, yI + 16, 'n = ' + n2.toFixed(2), { size: fs(10), fill: TEAL, anchor: 'start' });
      var xb = best(), x = xf * D, a = P(0, h1), b = P(D, -h2);
      // a few other trial paths
      [0.1, 0.3, 0.5, 0.7, 0.9].forEach(function (f) { var q = P(f * D, 0); pts(svg, [a, q, b], { stroke: c.faint, 'stroke-width': 1, 'stroke-dasharray': '3 3' }); });
      var qb = P(xb, 0); pts(svg, [a, qb, b], { stroke: GREEN, 'stroke-width': 1.6, opacity: 0.6 });
      var q = P(x, 0); pts(svg, [a, q, b], { stroke: RED, 'stroke-width': 2.4 });
      el('circle', { cx: a[0], cy: a[1], r: 5, fill: c.ink }, svg); txt(svg, a[0] + 8, a[1] + 4, 'A', { size: fs(11), weight: 700, anchor: 'start' });
      el('circle', { cx: b[0], cy: b[1], r: 5, fill: c.ink }, svg); txt(svg, b[0] - 8, b[1] + 4, 'B', { size: fs(11), weight: 700, anchor: 'end' });
      // plot of time against crossing point
      var gx = wide ? pw + 20 : 0, gy = wide ? 0 : ph;
      var tmin = T(xb), tmax = Math.max(T(0), T(D));
      var ax = axes(svg, c, fs, { L: gx + 48, R: W - 12, T: gy + 14, B: (wide ? H : H) - 40, x0: 0, x1: D, y0: tmin * 0.98, y1: tmax * 1.01,
        xt: [[0, '0'], [D / 2, (D / 2) + ' m'], [D, D + ' m']], yt: [[tmin, 'least']], xl: 'where the path crosses', yl: 'travel time' });
      var tp = []; for (var k = 0; k <= 100; k++) tp.push([D * k / 100, T(D * k / 100)]);
      poly(svg, tp, ax.X, ax.Y, { stroke: c.ink, 'stroke-width': 2 });
      el('circle', { cx: ax.X(xb), cy: ax.Y(tmin), r: 4, fill: GREEN }, svg);
      el('circle', { cx: ax.X(x), cy: ax.Y(T(x)), r: 5, fill: RED }, svg);
      var s1 = x / Math.hypot(x, h1), s2 = (D - x) / Math.hypot(D - x, h2), extra = (T(x) / tmin - 1) * 100;
      out.innerHTML = 'This path takes <strong>' + (extra < 0.05 ? 'the least possible time' : extra.toFixed(1) + '% longer than the quickest') + '</strong>. Along it, n₁ sin θ₁ = <strong>' + (n1 * s1).toFixed(3) + '</strong> and n₂ sin θ₂ = <strong>' + (n2 * s2).toFixed(3) + '</strong>. ' +
        (Math.abs(n1 * s1 - n2 * s2) < 0.01 ? 'They are equal: the quickest path obeys Snell’s law.' : 'They differ; slide towards the green path, the quickest one, and they become equal.') +
        ' Near the minimum the curve is flat, so nearby paths take almost the same time.' +
        NOTE + 'Light is slower below by a factor n. Travel time is proportional to n × distance (the optical path length). The green path is the quickest.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Snell's law, reflection and refraction at an interface
     ----------------------------------------------------------------------- */
  FIG['fig-op2-snell'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var th = 40, pair = 0;
    var PAIRS = [['Air to water', 1, 1.333, 'air', 'water'], ['Air to glass', 1, 1.5, 'air', 'glass'], ['Air to diamond', 1, 2.42, 'air', 'diamond'], ['Water to air', 1.333, 1, 'water', 'air'], ['Glass to air', 1.5, 1, 'glass', 'air']];
    var svgWrap = div('', container);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS;
    var bs = PAIRS.map(function (p, i) { var b = btn(p[0], bwrap); b.addEventListener('click', function () { pair = i; draw(); }); return b; });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op2-sn-t', label: 'Angle of incidence', min: 0, max: 89, step: 0.5, value: th, unit: '°', onChange: function (v) { th = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      bs.forEach(function (b, i) { b.classList.toggle('active', i === pair); });
      var P = PAIRS[pair], n1 = P[1], n2 = P[2], ti = rad(th), F = fresnelR(n1, n2, ti);
      var c = C(), A = newSVG(svgWrap, container, 300, 'A ray reflecting and refracting at the boundary between two materials'), W = A.W, svg = A.svg, fs = A.fs;
      var ox = W / 2, oy = 150, L = 135;
      el('rect', { x: 0, y: oy, width: W, height: 150, fill: TEAL, opacity: 0.06 + 0.07 * (n2 - 1) }, svg);
      el('rect', { x: 0, y: 0, width: W, height: oy, fill: TEAL, opacity: 0.06 + 0.07 * (n1 - 1) }, svg);
      el('line', { x1: 0, y1: oy, x2: W, y2: oy, stroke: c.muted }, svg);
      el('line', { x1: ox, y1: oy - 140, x2: ox, y2: oy + 140, stroke: c.muted, 'stroke-dasharray': '3 4' }, svg);
      txt(svg, 10, 20, P[3] + ', n = ' + n1, { size: fs(10.5), fill: c.ink2, anchor: 'start' });
      txt(svg, 10, 290, P[4] + ', n = ' + n2, { size: fs(10.5), fill: c.ink2, anchor: 'start' });
      var ix = ox - L * Math.sin(ti), iy = oy - L * Math.cos(ti);
      // incident wavefronts, spacing proportional to the wavelength in each medium
      var lam = 16;
      for (var k = 1; k <= 7; k++) {
        var cx = ox - k * lam / n1 * Math.sin(ti) * 1, cy = oy - k * lam / n1 * Math.cos(ti), hx = 10 * Math.cos(ti), hy = -10 * Math.sin(ti);
        el('line', { x1: cx - hx, y1: cy - hy, x2: cx + hx, y2: cy + hy, stroke: AMBER, 'stroke-width': 1.2, opacity: 0.6 }, svg);
      }
      ray(svg, ix, iy, ox, oy, AMBER, 2.4);
      // reflected ray, brightness from the Fresnel reflectance
      ray(svg, ox, oy, ox + L * Math.sin(ti), oy - L * Math.cos(ti), BLUE, 0.6 + 3 * Math.sqrt(F.R), 0.35 + 0.65 * Math.sqrt(F.R));
      var msg;
      if (!F.tir) {
        var tt = F.tt, rx = ox + L * Math.sin(tt), ry = oy + L * Math.cos(tt);
        ray(svg, ox, oy, rx, ry, RED, 0.6 + 3 * Math.sqrt(1 - F.R), 0.35 + 0.65 * Math.sqrt(1 - F.R));
        for (k = 1; k <= 7; k++) {
          var dx = ox + k * lam / n2 * Math.sin(tt), dy = oy + k * lam / n2 * Math.cos(tt), gx = 10 * Math.cos(tt), gy = -10 * Math.sin(tt);
          el('line', { x1: dx - gx, y1: dy - gy, x2: dx + gx, y2: dy + gy, stroke: RED, 'stroke-width': 1.2, opacity: 0.6 }, svg);
        }
        txt(svg, rx + 8, ry, 'θ₂ = ' + deg(tt).toFixed(1) + '°', { size: fs(10.5), fill: RED, anchor: 'start' });
        msg = 'The ray bends ' + (n2 > n1 ? '<strong>towards</strong>' : '<strong>away from</strong>') + ' the normal: θ₂ = ' + deg(tt).toFixed(1) + '°. Check: ' + n1 + ' × sin ' + th + '° = ' + (n1 * Math.sin(ti)).toFixed(3) + ' = ' + n2 + ' × sin ' + deg(tt).toFixed(1) + '°. ' +
          '<strong>' + (F.R * 100).toFixed(1) + '%</strong> of the light is reflected and ' + ((1 - F.R) * 100).toFixed(1) + '% transmitted.';
      } else {
        msg = '<strong>Total internal reflection.</strong> Beyond the critical angle of ' + deg(Math.asin(n2 / n1)).toFixed(1) + '° no refracted ray exists: sin θ₂ would have to exceed 1, and all the light is reflected.';
      }
      txt(svg, ix - 6, iy - 4, 'θ₁ = ' + th + '°', { size: fs(10.5), fill: AMBER, anchor: 'end' });
      if (n1 > n2 && !F.tir) msg += ' The critical angle is ' + deg(Math.asin(n2 / n1)).toFixed(1) + '°; go beyond it.';
      out.innerHTML = msg + NOTE + 'Short lines across the rays are wavefronts: their spacing, the wavelength, shrinks by n in the denser material, which is why the ray turns. Line thickness shows the share of light reflected and transmitted (Fresnel equations, unpolarised light).</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: total internal reflection from an underwater lamp
     ----------------------------------------------------------------------- */
  FIG['fig-op2-tir'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mat = 0, MATS = [['Water', 1.333], ['Glass', 1.5], ['Diamond', 2.42]];
    var svgWrap = div('', container);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS;
    var bs = MATS.map(function (m, i) { var b = btn(m[0], bwrap); b.addEventListener('click', function () { mat = i; draw(); }); return b; });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      bs.forEach(function (b, i) { b.classList.toggle('active', i === mat); });
      var n = MATS[mat][1], tc = Math.asin(1 / n);
      var c = C(), A = newSVG(svgWrap, container, 290, 'Rays from a lamp under the surface: some escape, the rest are totally reflected'), W = A.W, svg = A.svg, fs = A.fs;
      var sy = 120, ly = 250, lx = W / 2, d = ly - sy;
      el('rect', { x: 0, y: sy, width: W, height: 290 - sy, fill: TEAL, opacity: 0.12 }, svg);
      el('line', { x1: 0, y1: sy, x2: W, y2: sy, stroke: c.muted }, svg);
      for (var a = -84; a <= 84; a += 6) {
        var t = rad(a), hx = lx + d * Math.tan(t);
        if (Math.abs(t) < tc) {
          var F = fresnelR(n, 1, Math.abs(t)), to = Math.asin(n * Math.sin(Math.abs(t))) * Math.sign(t);
          ray(svg, lx, ly, hx, sy, AMBER, 1.3, 0.9);
          var L = 110, ex = hx + L * Math.sin(to), ey = sy - L * Math.cos(to);
          ray(svg, hx, sy, ex, ey, AMBER, 1.3, 0.25 + 0.7 * (1 - F.R));
          ray(svg, hx, sy, hx + 50 * Math.sin(t), sy + 50 * Math.cos(t), BLUE, 1, 0.2 + 0.6 * Math.sqrt(F.R));
        } else {
          var cl = Math.max(-W, Math.min(2 * W, hx));
          if (hx > -60 && hx < W + 60) {
            ray(svg, lx, ly, hx, sy, RED, 1.2, 0.85);
            ray(svg, hx, sy, hx + 80 * Math.sin(t), sy + 80 * Math.cos(t), RED, 1.2, 0.85);
          } else {
            var yy = ly - (a > 0 ? W - lx : lx) / Math.tan(Math.abs(t));
            ray(svg, lx, ly, a > 0 ? W : 0, yy, RED, 1.2, 0.6);
          }
        }
      }
      var r = d * Math.tan(tc);
      el('line', { x1: lx - r, y1: sy, x2: lx + r, y2: sy, stroke: '#facc15', 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0.85 }, svg);
      el('circle', { cx: lx, cy: ly, r: 6, fill: '#facc15', stroke: AMBER }, svg);
      txt(svg, lx, ly + 22, 'lamp', { size: fs(10), fill: c.muted });
      txt(svg, 10, sy - 8, 'air', { size: fs(10), fill: c.muted, anchor: 'start' });
      txt(svg, 10, sy + 18, MATS[mat][0].toLowerCase() + ', n = ' + n, { size: fs(10), fill: TEAL, anchor: 'start' });
      out.innerHTML = 'Critical angle <strong>' + deg(tc).toFixed(1) + '°</strong>. Only rays inside a cone of that half-angle escape (amber), through a bright disc on the surface; all others are reflected back completely (red). ' +
        (mat === 2 ? 'Diamond’s small critical angle traps light that enters it, making it bounce around inside a cut stone until it leaves through the top facets: the sparkle of a diamond.' : mat === 0 ? 'Looking up from under water, the whole sky is squeezed into a circle 97° across, called <strong>Snell’s window</strong>; outside it, the surface is a mirror.' : 'Glass prisms in binoculars and periscopes use total internal reflection as a perfect mirror.') +
        NOTE + 'Brightness of the escaping and partly reflected rays follows the Fresnel equations; totally reflected rays lose nothing.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: dispersion in a prism, and minimum deviation
     ----------------------------------------------------------------------- */
  FIG['fig-op2-prism'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var apex = 60, inc = 65, g = 'sf11', LAMS = [410, 450, 490, 530, 570, 610, 650, 690];
    var svgWrap = div('', container);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS;
    var gb = [['bk7', 'Crown glass'], ['sf11', 'Dense flint glass'], ['water', 'Water']].map(function (p) { var b = btn(p[1], bwrap); b.addEventListener('click', function () { g = p[0]; draw(); }); b._k = p[0]; return b; });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op2-pr-i', label: 'Angle of incidence', min: 20, max: 85, step: 0.5, value: inc, unit: '°', onChange: function (v) { inc = v; draw(); } });
    FIG.slider(ctr, { id: 'op2-pr-a', label: 'Prism angle', min: 30, max: 70, step: 1, value: apex, unit: '°', onChange: function (v) { apex = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function dev(n, i, A) { var t2 = Math.asin(Math.sin(i) / n), t3 = A - t2, s4 = n * Math.sin(t3); if (Math.abs(s4) >= 1) return null; return i + Math.asin(s4) - A; }
    function draw() {
      gb.forEach(function (b) { b.classList.toggle('active', b._k === g); });
      var c = C(), W0 = svgWrap.clientWidth || container.clientWidth || 640, wide = W0 >= 600, H = wide ? 270 : 500;
      var A0 = newSVG(svgWrap, container, H, 'White light spread into colours by a prism, and the deviation against the angle of incidence'), W = A0.W, svg = A0.svg, fs = A0.fs;
      var pw = wide ? W * 0.58 : W, ph = wide ? H : 270, Ar = rad(apex), i = rad(inc);
      // prism: apex at top, symmetric about vertical axis
      var px = pw * 0.42, py = 24, side = (ph - 46) / Math.cos(Ar / 2), hb = side * Math.sin(Ar / 2), hh = side * Math.cos(Ar / 2);
      var P1 = [px, py], P2 = [px - hb, py + hh], P3 = [px + hb, py + hh];
      var cid = 'op2pr' + Math.round(Math.random() * 1e6);
      el('rect', { x: 0, y: 0, width: pw, height: ph }, el('clipPath', { id: cid }, el('defs', {}, svg)));
      var gP = el('g', { 'clip-path': 'url(#' + cid + ')' }, svg);
      el('polygon', { points: [P1, P2, P3].map(function (p) { return p.join(','); }).join(' '), fill: TEAL, opacity: 0.15, stroke: TEAL }, gP);
      // left face normal (outward), entry point at the middle of the left face
      var mid = [(P1[0] + P2[0]) / 2 + 0.1 * (P2[0] - P1[0]), (P1[1] + P2[1]) / 2 + 0.1 * (P2[1] - P1[1])];
      var nL = vnorm([-(P2[1] - P1[1]), P2[0] - P1[0]]); if (nL[0] > 0) nL = [-nL[0], -nL[1]];
      // incoming direction makes angle i with the inward normal
      var inw = [-nL[0], -nL[1]], ca = Math.cos(i), sa = Math.sin(i);
      var d0 = [inw[0] * ca + inw[1] * sa, -inw[0] * sa + inw[1] * ca];
      var start = [mid[0] - d0[0] * 140, mid[1] - d0[1] * 140];
      ray(gP, start[0], start[1], mid[0], mid[1], c.ink, 2.6);
      var spread = [], ok = true;
      LAMS.forEach(function (lm) {
        var n = nOf(g, lm / 1000), d1 = refractV(d0, nL, 1, n);
        if (!d1) return;
        var t = hitSeg(mid, d1, P1, P3);
        if (!isFinite(t)) { ok = false; return; }
        var q = [mid[0] + d1[0] * t, mid[1] + d1[1] * t], nR = vnorm([P3[1] - P1[1], -(P3[0] - P1[0])]);
        var d2 = refractV(d1, nR, n, 1), col = wlRGB(lm);
        el('line', { x1: mid[0], y1: mid[1], x2: q[0], y2: q[1], stroke: col, 'stroke-width': 1.3, opacity: 0.9 }, gP);
        if (!d2) { ok = false; var dr = reflectV(d1, nR); el('line', { x1: q[0], y1: q[1], x2: q[0] + dr[0] * 60, y2: q[1] + dr[1] * 60, stroke: col, 'stroke-width': 1.3 }, gP); return; }
        el('line', { x1: q[0], y1: q[1], x2: q[0] + d2[0] * 400, y2: q[1] + d2[1] * 400, stroke: col, 'stroke-width': 2 }, gP);
        spread.push(deg(Math.atan2(d2[1], d2[0])));
      });
      // plot: deviation against incidence, at 550 nm
      var gx = wide ? pw + 16 : 0, gy = wide ? 0 : ph, n5 = nOf(g, 0.55), dv = [], dmin = 1e9, imin = 0;
      for (var k = 0; k <= 130; k++) { var ii = rad(20 + 65 * k / 130), dd = dev(n5, ii, Ar); if (dd !== null) { dv.push([deg(ii), deg(dd)]); if (dd < dmin) { dmin = dd; imin = ii; } } }
      var ymax = 90;
      var ax = axes(svg, c, fs, { L: gx + 44, R: W - 10, T: gy + 14, B: H - 40, x0: 20, x1: 85, y0: 0, y1: ymax,
        xt: [[20, '20°'], [50, '50°'], [80, '80°']], yt: [[0, '0°'], [30, '30°'], [60, '60°'], [90, '90°']], xl: 'angle of incidence', yl: 'deviation (green)' });
      if (dv.length) poly(svg, dv, ax.X, ax.Y, { stroke: c.ink, 'stroke-width': 2 });
      var dnow = dev(n5, i, Ar);
      if (dnow !== null) el('circle', { cx: ax.X(inc), cy: ax.Y(deg(dnow)), r: 5, fill: c.accent }, svg);
      if (dv.length) txt(svg, ax.X(deg(imin)), ax.Y(deg(dmin)) + 16, 'minimum ' + deg(dmin).toFixed(1) + '°', { size: fs(9.5), fill: c.muted });
      var nb = nOf(g, 0.41), nr = nOf(g, 0.69), sp = spread.length > 1 ? Math.abs(spread[0] - spread[spread.length - 1]) : 0;
      out.innerHTML = (ok && spread.length === LAMS.length ? 'Violet light is bent <strong>' + sp.toFixed(1) + '°</strong> more than red, because the index is ' + nb.toFixed(3) + ' at 410 nm and ' + nr.toFixed(3) + ' at 690 nm. ' : '<strong>Some colours are totally reflected at the second face</strong>: lower the prism angle or raise the angle of incidence. ') +
        (dnow !== null ? 'Green light is deviated by ' + deg(dnow).toFixed(1) + '°; the least possible is ' + deg(dmin).toFixed(1) + '°, at ' + deg(imin).toFixed(0) + '° incidence, where the ray passes symmetrically through the prism.' : '') +
        NOTE + GLASS[g].name + ': refractive index from published dispersion formulas. The flat bottom of the curve is the minimum deviation that Newton used, and that spectrometers still use, to measure refractive indices.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the rainbow ray in a raindrop
     ----------------------------------------------------------------------- */
  FIG['fig-op2-rainbow'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var b = 0.86, k = 1, many = false;
    var svgWrap = div('', container);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS;
    var bk = [['Primary bow (one reflection)', 1], ['Secondary bow (two reflections)', 2]].map(function (p) { var x = btn(p[0], bwrap); x.addEventListener('click', function () { k = p[1]; draw(); }); x._k = p[1]; return x; });
    var mb = btn('Show many rays', bwrap); mb.addEventListener('click', function () { many = !many; mb.textContent = many ? 'Show one ray' : 'Show many rays'; draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op2-rb-b', label: 'Where the ray hits the drop (0 = centre, 1 = edge)', min: 0, max: 0.999, step: 0.001, value: b, onChange: function (v) { b = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function angleOf(bb, n, kk) { var ti = Math.asin(bb), tr = Math.asin(bb / n); return kk === 1 ? deg(4 * tr - 2 * ti) : deg(Math.PI + 2 * ti - 6 * tr); }
    function trace(bb, n, kk, cc, R) {
      var p = [cc[0] - R * 1.9, cc[1] - bb * R], d = [1, 0], path = [p];
      var t = hitCircle(p, d, cc, R); p = [p[0] + d[0] * t, p[1] + d[1] * t]; path.push(p);
      var nr = vnorm([p[0] - cc[0], p[1] - cc[1]]); d = refractV(d, nr, 1, n);
      for (var j = 0; j < kk; j++) { t = hitCircle(p, d, cc, R); p = [p[0] + d[0] * t, p[1] + d[1] * t]; path.push(p); nr = vnorm([p[0] - cc[0], p[1] - cc[1]]); d = reflectV(d, nr); }
      t = hitCircle(p, d, cc, R); p = [p[0] + d[0] * t, p[1] + d[1] * t]; path.push(p);
      nr = vnorm([p[0] - cc[0], p[1] - cc[1]]); d = refractV(d, nr, n, 1) || d;
      path.push([p[0] + d[0] * R * 1.6, p[1] + d[1] * R * 1.6]);
      return path;
    }
    function draw() {
      bk.forEach(function (x) { x.classList.toggle('active', x._k === k); });
      var c = C(), W0 = svgWrap.clientWidth || container.clientWidth || 640, wide = W0 >= 600, H = wide ? 280 : 520;
      var A = newSVG(svgWrap, container, H, 'Rays through a raindrop and the angle at which they leave'), W = A.W, svg = A.svg, fs = A.fs;
      var pw = wide ? W * 0.5 : W, ph = wide ? H : 280, R = Math.min(pw * 0.26, ph * 0.36), cc = [pw * 0.5, ph * 0.5];
      var cid = 'op2rb' + Math.round(Math.random() * 1e6);
      el('rect', { x: 0, y: 0, width: pw, height: ph }, el('clipPath', { id: cid }, el('defs', {}, svg)));
      var gD = el('g', { 'clip-path': 'url(#' + cid + ')' }, svg);
      el('circle', { cx: cc[0], cy: cc[1], r: R, fill: TEAL, opacity: 0.12, stroke: TEAL }, gD);
      txt(svg, 10, 18, 'sunlight →', { size: fs(10), fill: c.muted, anchor: 'start' });
      var nR = nOf('water', 0.7), nV = nOf('water', 0.4);
      if (many) {
        for (var j = 1; j < 20; j++) pts(gD, trace(j / 20, nOf('water', 0.55), k, cc, R), { stroke: AMBER, 'stroke-width': 1, opacity: 0.55 });
      } else {
        pts(gD, trace(b, nR, k, cc, R), { stroke: wlRGB(690), 'stroke-width': 2 });
        pts(gD, trace(b, nV, k, cc, R), { stroke: wlRGB(410), 'stroke-width': 2 });
      }
      // plot: angle from the antisolar point against b
      var gx = wide ? pw + 16 : 0, gy = wide ? 0 : ph;
      var y0 = k === 1 ? 0 : 40, y1 = k === 1 ? 50 : 180;
      var ax = axes(svg, c, fs, { L: gx + 46, R: W - 10, T: gy + 14, B: H - 40, x0: 0, x1: 1, y0: y0, y1: y1,
        xt: [[0, 'centre'], [0.5, '0.5'], [1, 'edge']], yt: k === 1 ? [[0, '0°'], [20, '20°'], [42, '42°']] : [[51, '51°'], [100, '100°'], [150, '150°']], xl: 'where the ray hits the drop', yl: 'angle seen from the antisolar point' });
      [[690, nR], [410, nV]].forEach(function (q) { var pp = []; for (var m = 0; m <= 200; m++) { var bb = m / 200 * 0.999; pp.push([bb, angleOf(bb, q[1], k)]); } poly(svg, pp, ax.X, ax.Y, { stroke: wlRGB(q[0]), 'stroke-width': 2 }); });
      el('line', { x1: ax.X(b), y1: ax.Y(y0), x2: ax.X(b), y2: ax.Y(y1), stroke: c.muted, 'stroke-dasharray': '3 3' }, svg);
      var ext = function (n) { var best = k === 1 ? -1e9 : 1e9; for (var m = 0; m <= 2000; m++) { var v = angleOf(m / 2000 * 0.9999, n, k); best = k === 1 ? Math.max(best, v) : Math.min(best, v); } return best; };
      var eR = ext(nR), eV = ext(nV);
      out.innerHTML = 'This ray leaves at <strong>' + angleOf(b, nR, k).toFixed(1) + '°</strong> (red) and ' + angleOf(b, nV, k).toFixed(1) + '° (violet) from the point opposite the Sun. Across the drop the angle ' + (k === 1 ? 'rises to a maximum and falls again' : 'falls to a minimum and rises again') + ': <strong>' + eR.toFixed(1) + '°</strong> for red and <strong>' + eV.toFixed(1) + '°</strong> for violet. Many rays leave close to that turning point (try “Show many rays”), so light piles up there: the bow. ' +
        (k === 1 ? 'Red is outside, violet inside.' : 'With a second reflection the order of the colours is reversed, red inside, and the bow is fainter and wider.') +
        NOTE + 'Water: n = ' + nR.toFixed(3) + ' (red, 690 nm) and ' + nV.toFixed(3) + ' (violet, 410 nm). Ray optics only; supernumerary bows need wave optics.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the inferior mirage over a hot road
     ----------------------------------------------------------------------- */
  FIG['fig-op2-mirage'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var dT = 20, Ta = 298, Kn = 2.9e-4, hL = 0.25, eye = 1.6, XM = 600;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op2-mg-t', label: 'How much hotter the road is than the air', min: 0, max: 30, step: 1, value: dT, unit: '°C', onChange: function (v) { dT = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function dndy(y) { var T = Ta + dT * Math.exp(-y / hL); return Kn * 288 * dT * Math.exp(-y / hL) / (hL * T * T); }
    function trace(a) {
      // trace backwards from the eye; a: initial slope (radians, negative = downward)
      var x = 0, y = eye, s = a, dx = 0.5, P = [[0, eye]];
      while (x < XM) {
        s += dndy(Math.max(0, y)) * dx; y += s * dx; x += dx;
        if (y <= 0) { P.push([x, 0]); return { P: P, road: true, x: x }; }
        if (x % 5 < dx) P.push([x, y]);
      }
      P.push([x, y]);
      return { P: P, road: false, up: s > 0, turn: P.reduce(function (m, p) { return p[1] < m[1] ? p : m; }, [0, 99]) };
    }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'Rays near a hot road bending upwards'), W = A.W, svg = A.svg, fs = A.fs;
      var ax = axes(svg, c, fs, { L: 46, R: W - 12, T: 14, B: 206, x0: 0, x1: XM, y0: 0, y1: 2.5,
        xt: [[0, '0'], [200, '200 m'], [400, '400 m'], [600, '600 m']], yt: [[0, '0'], [1, '1 m'], [2, '2 m']], xl: 'distance along the road (heights exaggerated about 200 times)', yl: 'height' });
      el('rect', { x: ax.X(0), y: ax.Y(0), width: ax.X(XM) - ax.X(0), height: 5, fill: '#57534e' }, svg);
      var first = null;
      for (var m = 0; m <= 26; m++) {
        var a = -0.009 + 0.0105 * m / 26, r = trace(a), col = r.road ? '#78716c' : r.up && r.turn[1] < eye - 0.05 ? BLUE : '#93c5fd';
        if (!r.road && r.up && r.turn[1] < eye - 0.05 && first === null) first = r.turn[0];
        poly(svg, r.P, ax.X, ax.Y, { stroke: col, 'stroke-width': 1.3, opacity: 0.85 });
      }
      // tighter search for where the mirage starts
      var lo = -0.02, hi = 0, xs = null;
      for (var it = 0; it < 40; it++) { var mid = (lo + hi) / 2, rr = trace(mid); if (rr.road) lo = mid; else hi = mid; }
      var crit = trace(hi);
      if (!crit.road && crit.turn) xs = crit.turn[0];
      el('circle', { cx: ax.X(0), cy: ax.Y(eye), r: 5, fill: c.ink }, svg);
      txt(svg, ax.X(0) + 8, ax.Y(eye) - 8, 'eye', { size: fs(10), fill: c.ink2, anchor: 'start' });
      var ang = -hi * 1000;
      out.innerHTML = dT === 0 ? 'With the road at air temperature, all rays travel straight: those aimed below the horizon hit the road (grey).' :
        'Air just above the hot road is thinner, so its refractive index is slightly lower, and rays curve away from the road. Rays aimed downwards at less than <strong>' + deg(-hi).toFixed(2) + '°</strong> below the horizon never reach it: they turn up and come from the sky (blue). ' +
        (xs ? 'So beyond about <strong>' + Math.round(xs / 10) * 10 + ' m</strong> you see an image of the sky on the road, which looks like a pool of water: an <strong>inferior mirage</strong>.' : 'Within 600 m the effect is too weak to reach the road.') +
        NOTE + 'Model: road ' + dT + ' °C hotter than the air at 25 °C, warm layer about 25 cm thick; refractive index of air n − 1 ≈ 2.9 × 10⁻⁴ × (288 K ÷ T).</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-op2'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The law of reflection says that…', options: ['The angle of reflection equals the angle of incidence, measured from the normal', 'Reflected light is always polarised', 'Rough surfaces do not reflect', 'Light reflects only from metals'], answer: 0, explanation: 'The incident ray, reflected ray and normal also lie in one plane.' },
      { question: 'How far behind a flat mirror is the image of an object 2 m in front of it?', options: ['1 m', '2 m', '4 m', 'At the mirror surface'], answer: 1, explanation: 'The image is as far behind as the object is in front; it is 4 m from the object.' },
      { question: 'Fermat’s principle says light takes the path that…', options: ['Is shortest in distance', 'Takes the least time (more precisely, a time that does not change for small changes of path)', 'Has the most reflections', 'Is straightest'], answer: 1, explanation: 'In a uniform material least time and least distance coincide; across an interface they do not.' },
      { question: 'Light passes from air into glass (n = 1.5). Its speed in the glass is…', options: ['1.5 times faster', 'The same', 'About 200,000 km/s', 'Zero'], answer: 2, explanation: 'v = c/n ≈ 300,000/1.5 = 200,000 km/s. Its frequency is unchanged; its wavelength shrinks by 1.5.' },
      { question: 'Entering a denser material at an angle, a ray bends…', options: ['Away from the normal', 'Towards the normal', 'Along the surface', 'Not at all'], answer: 1, explanation: 'n₁ sin θ₁ = n₂ sin θ₂ with n₂ > n₁ gives θ₂ < θ₁.' },
      { question: 'Total internal reflection can happen when light…', options: ['Goes from air into water', 'Goes from water into air at a steep enough angle', 'Hits any mirror', 'Has a long wavelength'], answer: 1, explanation: 'Only going from a higher to a lower index, beyond the critical angle, about 48.6° for water.' },
      { question: 'Why does a prism split white light into colours?', options: ['It adds colours to the light', 'Its refractive index depends on wavelength, so each colour bends by a different amount', 'It absorbs white light', 'It reflects each colour from a different face'], answer: 1, explanation: 'This is dispersion; violet bends more than red in glass and water.' },
      { question: 'A primary rainbow is seen at about what angle from the point directly opposite the Sun?', options: ['10°', '23°', '42°', '90°'], answer: 2, explanation: 'Rays leaving a drop pile up near 42° (40–42° from violet to red).' },
      { question: 'In a secondary rainbow, compared with the primary…', options: ['The colours are in the same order', 'The colours are reversed and the bow is fainter, at about 51°', 'Only red appears', 'It forms inside the primary'], answer: 1, explanation: 'Two internal reflections reverse the order and lose more light. The darker sky between the two bows is Alexander’s dark band.' },
      { question: 'The “water” seen on a hot road in summer is…', options: ['Real water evaporating', 'An image of the sky formed by rays curving up through hot, low-index air', 'Reflection from oil', 'An afterimage'], answer: 1, explanation: 'An inferior mirage: the refractive index rises with height, so rays bend away from the road.' }
    ]);
  };
})();
