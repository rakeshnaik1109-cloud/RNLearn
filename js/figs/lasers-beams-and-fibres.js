/* ==========================================================================
   RNLearn — Lasers, Beams and Fibres (Rays and Waves, Part 12)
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
  var OP_PART = 12;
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
    { name: 'Stimulated emission', color: '#d97706' },
    { name: 'The laser age', color: '#dc2626' },
    { name: 'Light in glass', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1917', icon: '💡', era: 0, sec: 3, title: 'Stimulated emission', text: 'Albert Einstein shows that, for matter and radiation to reach equilibrium, light must be able to stimulate an excited atom to emit an identical photon.' },
    { year: '1954', icon: '📻', era: 0, sec: 4, title: 'The maser', text: 'Charles Townes, James Gordon and Herbert Zeiger amplify microwaves by stimulated emission from excited ammonia molecules; Nikolai Basov and Alexander Prokhorov work out the same principle in Moscow.' },
    { year: '1958', icon: '📝', era: 0, sec: 4, title: 'The optical maser proposed', text: 'Arthur Schawlow and Charles Townes show how to extend the maser to light, with a pair of mirrors as the cavity.' },
    { year: '1960', icon: '🔴', era: 1, sec: 4, title: 'The first laser', text: 'Theodore Maiman makes a pink ruby crystal, pumped by a flash lamp, emit pulses of deep red laser light.' },
    { year: '1960', icon: '🟥', era: 1, sec: 5, title: 'The helium–neon laser', text: 'Ali Javan, William Bennett and Donald Herriott make the first continuous laser, a glowing tube of helium and neon gas, emitting in the infrared; the familiar red line followed in 1962.' },
    { year: '1962', icon: '🔺', era: 1, sec: 5, title: 'The semiconductor laser', text: 'Groups at General Electric, IBM and Lincoln Laboratory make lasers from junctions in gallium arsenide, the ancestors of the lasers in every fibre link.' },
    { year: '1966', icon: '🧵', era: 2, sec: 7, title: 'Glass for communication', text: 'Charles Kao and George Hockham argue that glass fibres could carry light over long distances if impurities were removed. Kao: Nobel Prize 2009.' },
    { year: '1970', icon: '🏭', era: 2, sec: 7, title: 'Low-loss fibre', text: 'Robert Maurer, Donald Keck and Peter Schultz at Corning make a fibre losing under 20 dB per kilometre, the threshold Kao had set.' },
    { year: '1987', icon: '➕', era: 2, sec: 8, title: 'The erbium amplifier', text: 'David Payne’s group in Southampton and Emmanuel Desurvire’s at Bell Labs amplify light directly inside fibres doped with erbium.' },
    { year: '1988', icon: '🌊', era: 2, sec: 8, title: 'Fibre under the Atlantic', text: 'TAT-8, the first transatlantic optical fibre cable, enters service.' }
  ];
  FIG['fig-op12-timeline'] = function (figEl) {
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
  function p2(x) { return Math.abs(x) >= 100 ? String(Math.round(x)) : String(Number(x.toPrecision(2))); }
  function fmtLen(m) { var a = Math.abs(m); return a >= 1000 ? p2(m / 1000) + ' km' : a >= 1 ? p2(m) + ' m' : a >= 1e-2 ? p2(m * 100) + ' cm' : a >= 1e-3 ? p2(m * 1000) + ' mm' : p2(m * 1e6) + ' µm'; }

  /* -----------------------------------------------------------------------
     Figure: pumping, inversion and threshold
     ----------------------------------------------------------------------- */
  FIG['fig-op12-rate'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var sch = 2, lw = Math.log10(0.3), DN = 0.05;
    var NAMES = ['Two levels', 'Three levels', 'Four levels'];
    var svgWrap = div('', container);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS;
    var bs = NAMES.map(function (q, i) { var b = btn(q, bwrap); b.addEventListener('click', function () { sch = i; draw(); }); return b; });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op12-ra-w', label: 'Pump rate', min: -2, max: 1, step: 0.01, value: lw, unit: '', onChange: function (v) { lw = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    // steady state: populations (fractions) and output (in units of the upper-level decay rate)
    function solve(s, W) {
      if (s === 0) { var n2 = W / (2 * W + 1); return { lev: [1 - n2, n2], out: 0, th: Infinity }; }
      var nth = s === 1 ? (1 + DN) / 2 : DN, wth = nth / (1 - nth);
      if (W <= wth) { var u = W / (W + 1); return { lev: s === 1 ? [1 - u, u, 0] : [1 - u, 0, u, 0], out: 0, th: wth }; }
      return { lev: s === 1 ? [1 - nth, nth, 0] : [1 - nth, 0, nth, 0], out: W * (1 - nth) - nth, th: wth };
    }
    function draw() {
      bs.forEach(function (b, i) { b.classList.toggle('active', i === sch); });
      var W = Math.pow(10, lw), S = solve(sch, W);
      setVal(container, 'op12-ra-w', p2(W) + '× decay rate');
      var c = C(), W0 = svgWrap.clientWidth || container.clientWidth || 640, wide = W0 >= 600, H = wide ? 280 : 520;
      var A = newSVG(svgWrap, container, H, 'Energy levels with their populations, and laser output against pump rate'), Wd = A.W, svg = A.svg, fs = A.fs;
      var pw = wide ? Wd * 0.42 : Wd, L = 40, R = pw - 20, top = 30, bot = wide ? H - 40 : 240;
      var E = sch === 0 ? [0, 1] : sch === 1 ? [0, 0.62, 1] : [0, 0.22, 0.62, 1];
      var names = sch === 0 ? ['ground', 'excited'] : sch === 1 ? ['ground (lower laser level)', 'upper laser level', 'pump band'] : ['ground', 'lower laser level', 'upper laser level', 'pump band'];
      function Y(e) { return bot - (bot - top) * e; }
      var mid = (L + R) / 2;
      E.forEach(function (e, i) {
        el('line', { x1: L + 30, y1: Y(e), x2: R - 10, y2: Y(e), stroke: c.ink, 'stroke-width': 2 }, svg);
        var wbar = (R - L - 60) * S.lev[i];
        if (wbar > 0.5) el('rect', { x: mid - wbar / 2, y: Y(e) - 9, width: wbar, height: 8, fill: BLUE, opacity: 0.7, rx: 2 }, svg);
        txt(svg, R - 10, Y(e) + 14, names[i] + ' ' + Math.round(S.lev[i] * 100) + '%', { anchor: 'end', size: fs(9), fill: c.ink2 });
      });
      var ptop = E[E.length - 1], pbot = 0;
      arrow(svg, L + 16, Y(pbot) - 2, L + 16, Y(ptop) + 2, BLUE, 2.2);
      txt(svg, L + 10, (Y(0) + Y(ptop)) / 2, 'pump', { anchor: 'end', size: fs(9.5), fill: BLUE });
      if (sch > 0) {
        var up = sch === 1 ? 1 : 2, lo = sch === 1 ? 0 : 1;
        el('line', { x1: mid + 50, y1: Y(1) + 2, x2: mid + 30, y2: Y(E[up]) - 12, stroke: c.faint, 'stroke-dasharray': '3 3', 'stroke-width': 1.4 }, svg);
        if (sch === 2) el('line', { x1: mid + 50, y1: Y(E[1]) + 2, x2: mid + 50, y2: Y(0) - 12, stroke: c.faint, 'stroke-dasharray': '3 3', 'stroke-width': 1.4 }, svg);
        var las = S.out > 0;
        arrow(svg, mid - 40, Y(E[up]) + 4, mid - 40, Y(E[lo]) - 12, las ? RED : c.faint, las ? 3 : 1.5);
        txt(svg, mid - 48, (Y(E[up]) + Y(E[lo])) / 2, las ? 'laser' : 'no gain', { anchor: 'end', size: fs(9.5), fill: las ? RED : c.muted });
      }
      // output against pump
      var o = { L: wide ? pw + 40 : 40, R: Wd - 14, T: wide ? 30 : 300, B: H - 40, x0: -2, x1: 1, y0: 0, y1: 10, xt: [[-2, '0.01'], [-1, '0.1'], [0, '1'], [1, '10']], yt: [[0, '0'], [5, '5'], [10, '10']], xl: 'pump rate (log scale)', yl: 'laser output' };
      txt(svg, (o.L + o.R) / 2, o.T - 12, 'laser output against pump', { size: fs(10), fill: c.ink2, weight: 600 });
      var ax = axes(svg, c, fs, o);
      [0, 1, 2].forEach(function (s) {
        var P = []; for (var k = 0; k <= 300; k++) { var lx = -2 + 3 * k / 300; P.push([lx, Math.min(10, solve(s, Math.pow(10, lx)).out)]); }
        poly(svg, P, ax.X, ax.Y, { stroke: [c.faint, AMBER, RED][s], 'stroke-width': s === sch ? 2.6 : 1.2, opacity: s === sch ? 1 : 0.55 });
      });
      el('circle', { cx: ax.X(lw), cy: ax.Y(Math.min(10, S.out)), r: 5, fill: c.ink }, svg);
      out.innerHTML = (sch === 0 ? 'With only two levels, pumping excites atoms but also stimulates them back down: at best half the atoms are excited, never more. With no <strong>population inversion</strong> there is no gain, and no laser.' :
        'Threshold is reached at a pump rate of <strong>' + p2(S.th) + '</strong> times the decay rate. ' + (S.out > 0 ? 'Above it, the upper-level population is clamped at its threshold value and every extra pumped atom adds to the laser output.' : 'Below it, the pumped atoms only glow by spontaneous emission.') + ' ' +
          (sch === 1 ? 'In a three-level laser like ruby, the lower laser level is the ground state, so more than half of all the atoms must be pumped up before there is any gain: a high threshold.' : 'In a four-level laser the lower laser level empties quickly, so a small excited population already gives an inversion: a low threshold.')) +
        NOTE + 'Steady-state rate equations. Pump rate and output in units of the decay rate of the upper laser level; the cavity needs an inversion of 5% of the atoms to overcome its losses. Grey dashed arrows: fast decays.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: longitudinal modes of a laser cavity
     ----------------------------------------------------------------------- */
  FIG['fig-op12-modes'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var LAS = [
      { name: 'Helium–neon laser', nu0: 473.61e12, fw: 1.5e9, n: 1, Lmin: 0.05, Lmax: 1, L: 0.3, unit: 1e9, un: 'GHz' },
      { name: 'Semiconductor laser', nu0: 193.4e12, fw: 6e12, n: 3.6, Lmin: 1e-4, Lmax: 2e-3, L: 3e-4, unit: 1e12, un: 'THz' }
    ];
    var li = 0, G = 1.5, Lc = LAS[0].L;
    var svgWrap = div('', container);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS;
    var bs = LAS.map(function (q, i) { var b = btn(q.name, bwrap); b.addEventListener('click', function () { li = i; Lc = q.L; var e = container.querySelector('#op12-mo-l'); if (e) e.value = (Math.log10(Lc) - Math.log10(q.Lmin)) / (Math.log10(q.Lmax) - Math.log10(q.Lmin)); draw(); }); return b; });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op12-mo-l', label: 'Length of the cavity', min: 0, max: 1, step: 0.002, value: (Math.log10(0.3) - Math.log10(0.05)) / (Math.log10(1) - Math.log10(0.05)), unit: '', onChange: function (v) { var q = LAS[li]; Lc = Math.pow(10, Math.log10(q.Lmin) + v * (Math.log10(q.Lmax) - Math.log10(q.Lmin))); draw(); } });
    FIG.slider(ctr, { id: 'op12-mo-g', label: 'Peak gain ÷ loss (how hard it is pumped)', min: 0.5, max: 3, step: 0.01, value: G, unit: '', onChange: function (v) { G = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      bs.forEach(function (b, i) { b.classList.toggle('active', i === li); });
      var q = LAS[li], sp = 3e8 / (2 * q.n * Lc), span = 1.6 * q.fw;
      setVal(container, 'op12-mo-l', fmtLen(Lc)); setVal(container, 'op12-mo-g', G.toFixed(2));
      var c = C(), A = newSVG(svgWrap, container, 250, 'Gain curve of a laser and the frequencies of its cavity modes'), W = A.W, svg = A.svg, fs = A.fs;
      var o = { L: 44, R: W - 14, T: 22, B: 206, x0: -span / q.unit, x1: span / q.unit, y0: 0, y1: 3.2, xt: [-1, -0.5, 0, 0.5, 1].map(function (f) { var v = f * span / q.unit; return [v, (f > 0 ? '+' : '') + p2(v) + (f === 1 ? ' ' + q.un : '')]; }), yt: [[0, '0'], [1, 'loss'], [2, '2'], [3, '3']], xl: 'frequency offset from the centre of the gain' };
      var ax = axes(svg, c, fs, o), P = [];
      function g(d) { return G * Math.exp(-4 * Math.LN2 * d * d / (q.fw * q.fw)); }
      for (var k = 0; k <= 400; k++) { var d = -span + 2 * span * k / 400; P.push([d / q.unit, g(d)]); }
      poly(svg, P, ax.X, ax.Y, { stroke: AMBER, 'stroke-width': 2, fill: AMBER, 'fill-opacity': 0.12 });
      el('line', { x1: o.L, y1: ax.Y(1), x2: o.R, y2: ax.Y(1), stroke: c.ink2, 'stroke-dasharray': '5 3', 'stroke-width': 1.3 }, svg);
      var nl = 0, ntot = 0;
      // modes sit at frequencies m*sp; offset of nearest one to the gain centre
      var m0 = Math.ceil((q.nu0 - span) / sp);
      for (var m = m0; m * sp <= q.nu0 + span && ntot < 400; m++) {
        var dd = m * sp - q.nu0, gg = g(dd), on = gg > 1; ntot++;
        if (on) nl++;
        el('line', { x1: ax.X(dd / q.unit), y1: ax.Y(0), x2: ax.X(dd / q.unit), y2: ax.Y(on ? Math.min(3.1, gg) : 0.35), stroke: on ? RED : c.faint, 'stroke-width': on ? 2.4 : 1.2 }, svg);
      }
      txt(svg, o.R - 4, o.T + 10, 'red: modes that lase', { anchor: 'end', size: fs(9.5), fill: RED });
      out.innerHTML = 'The mirrors allow only frequencies that fit a whole number of half-wavelengths into the cavity: modes spaced by c/2nL = <strong>' + (sp >= 1e12 ? p2(sp / 1e12) + ' THz' : sp >= 1e9 ? p2(sp / 1e9) + ' GHz' : p2(sp / 1e6) + ' MHz') + '</strong>. ' +
        (nl === 0 ? 'No mode has gain above the loss: the laser is below threshold.' : nl === 1 ? 'Only <strong>one mode</strong> has gain above the loss: single-frequency output.' : '<strong>' + nl + ' modes</strong> have gain above the loss and can lase at once.') + ' ' +
        (li === 0 ? 'Shortening the cavity spreads the modes apart until only one fits under the gain curve.' : 'Real semiconductor lasers often favour a few modes; a grating built into the chip (a distributed-feedback laser) selects just one for fibre links.') +
        NOTE + 'Gain curve: Gaussian, ' + (li === 0 ? '1.5 GHz wide (Doppler broadening of neon at 633 nm)' : '6 THz wide, near 1550 nm, refractive index 3.6') + '. Simplified: in a real laser, modes compete for the same gain.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Gaussian beams
     ----------------------------------------------------------------------- */
  FIG['fig-op12-gauss'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lam = 633e-9, lw0 = Math.log10(0.5e-3), M2 = 1, zf = 0.5;
    var svgWrap = div('', container);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS;
    var bA = btn('Red, 633 nm', bwrap), bB = btn('Infrared, 1550 nm', bwrap);
    bA.addEventListener('click', function () { lam = 633e-9; draw(); }); bB.addEventListener('click', function () { lam = 1550e-9; draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op12-ga-w', label: 'Radius of the beam at its waist', min: -5.7, max: -2.3, step: 0.01, value: lw0, unit: '', onChange: function (v) { lw0 = v; draw(); } });
    FIG.slider(ctr, { id: 'op12-ga-m', label: 'Beam quality M²', min: 1, max: 5, step: 0.1, value: M2, unit: '', onChange: function (v) { M2 = v; draw(); } });
    FIG.slider(ctr, { id: 'op12-ga-z', label: 'Distance from the waist', min: -1, max: 1, step: 0.01, value: zf, unit: '', onChange: function (v) { zf = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      bA.classList.toggle('active', lam < 1e-6); bB.classList.toggle('active', lam > 1e-6);
      var w0 = Math.pow(10, lw0), zR = Math.PI * w0 * w0 / (M2 * lam), th = M2 * lam / (Math.PI * w0), zmax = 3 * zR, z = zf * zmax;
      function w(zz) { return w0 * Math.sqrt(1 + zz * zz / (zR * zR)); }
      setVal(container, 'op12-ga-w', fmtLen(w0)); setVal(container, 'op12-ga-m', M2.toFixed(1)); setVal(container, 'op12-ga-z', fmtLen(z));
      var c = C(), W0 = svgWrap.clientWidth || container.clientWidth || 640, wide = W0 >= 600, H = wide ? 270 : 470;
      var A = newSVG(svgWrap, container, H, 'The radius of a Gaussian beam along its length, and its intensity across the beam'), W = A.W, svg = A.svg, fs = A.fs;
      var pw = wide ? W * 0.66 : W, wmax = w(zmax) * 1.1;
      var o = { L: 44, R: pw - 14, T: 22, B: wide ? H - 44 : 230, x0: -zmax, x1: zmax, y0: -wmax, y1: wmax, xt: [-1, -0.5, 0, 0.5, 1].map(function (f) { return [f * zmax, f === 0 ? '0' : fmtLen(f * zmax)]; }), yt: [[0, '0'], [w(zmax), fmtLen(w(zmax))]], xl: 'distance along the beam' };
      var ax = axes(svg, c, fs, o), U = [], D = [], k;
      for (k = 0; k <= 300; k++) { var zz = -zmax + 2 * zmax * k / 300; U.push([zz, w(zz)]); D.push([zz, -w(zz)]); }
      poly(svg, U.concat(D.reverse()), ax.X, ax.Y, { fill: RED, 'fill-opacity': 0.18, stroke: RED, 'stroke-width': 1.8 });
      poly(svg, [[-zmax, -th * zmax], [zmax, th * zmax]], ax.X, ax.Y, { stroke: c.faint, 'stroke-dasharray': '4 3' });
      poly(svg, [[-zmax, th * zmax], [zmax, -th * zmax]], ax.X, ax.Y, { stroke: c.faint, 'stroke-dasharray': '4 3' });
      [-zR, zR].forEach(function (q) { el('line', { x1: ax.X(q), y1: o.T, x2: ax.X(q), y2: o.B, stroke: PURPLE, 'stroke-dasharray': '3 3' }, svg); });
      txt(svg, ax.X(zR) + 4, o.B - 6, 'Rayleigh range', { anchor: 'start', size: fs(9), fill: PURPLE });
      // wavefronts
      [-0.8, -0.5, 0, 0.5, 0.8].forEach(function (f) {
        var zz = f * zmax, curv = zz * zR / (zz * zz + zR * zR), P = [];
        for (var j = -20; j <= 20; j++) { var y = w(zz) * j / 20; P.push([zz - 0.12 * zmax * curv * (j / 20) * (j / 20), y]); }
        poly(svg, P, ax.X, ax.Y, { stroke: c.ink2, 'stroke-width': 1, opacity: 0.5 });
      });
      el('line', { x1: ax.X(z), y1: o.T, x2: ax.X(z), y2: o.B, stroke: c.ink, 'stroke-width': 1.5 }, svg);
      // transverse profile
      var wz = w(z), o2 = { L: wide ? pw + 30 : 44, R: W - 14, T: wide ? 22 : 280, B: H - 44, x0: -wmax, x1: wmax, y0: 0, y1: 1.05, xt: [[-wmax, '−' + fmtLen(wmax)], [0, '0'], [wmax, fmtLen(wmax)]], yt: [[0, '0'], [1, '1']], xl: 'across the beam (1 = peak at the waist)' };
      var a2 = axes(svg, c, fs, o2), Q = [];
      for (k = 0; k <= 200; k++) { var x = -wmax + 2 * wmax * k / 200; Q.push([x, (w0 * w0) / (wz * wz) * Math.exp(-2 * x * x / (wz * wz))]); }
      poly(svg, Q, a2.X, a2.Y, { stroke: RED, 'stroke-width': 2, fill: RED, 'fill-opacity': 0.15 });
      var Rz = Math.abs(z) < 1e-15 ? Infinity : z * (1 + zR * zR / (z * z)), moon = th * 3.84e8;
      out.innerHTML = 'Rayleigh range <strong>' + fmtLen(zR) + '</strong>: within it the beam stays nearly parallel. Beyond, it spreads at a half-angle of <strong>' + (th < 1e-3 ? p2(th * 1e6) + ' µrad' : p2(th * 1e3) + ' mrad') + '</strong>. Here the beam radius is ' + fmtLen(wz) + (isFinite(Rz) ? ' and the wavefronts are curved with radius ' + fmtLen(Math.abs(Rz)) : ' and the wavefronts are flat') + '. ' +
        'Sent to the Moon, this beam would arrive about ' + fmtLen(2 * moon) + ' across. ' + (M2 > 1.05 ? 'A beam of quality M² = ' + M2.toFixed(1) + ' spreads ' + M2.toFixed(1) + ' times faster than a perfect Gaussian beam of the same waist.' : 'A smaller waist spreads faster: the waist and the divergence cannot both be small.') +
        NOTE + 'Beam radius w is where the intensity falls to 1/e² of its value on the axis. w(z) = w₀√(1 + z²/z_R²), z_R = πw₀²/(M²λ). The vertical scale is enlarged; the wavefronts (grey) are sketched.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: light guided in a fibre
     ----------------------------------------------------------------------- */
  FIG['fig-op12-fibre'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var ang = 5, n1 = 1.4505, n2 = 1.444, dcore = 8.2;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op12-fi-a', label: 'Launch angle in air', min: 0, max: 60, step: 0.5, value: ang, unit: '°', onChange: function (v) { ang = v; draw(); } });
    FIG.slider(ctr, { id: 'op12-fi-n', label: 'Core refractive index (cladding 1.444)', min: 1.4445, max: 1.6, step: 0.0005, value: n1, unit: '', onChange: function (v) { n1 = v; draw(); } });
    FIG.slider(ctr, { id: 'op12-fi-d', label: 'Core diameter', min: 2, max: 62.5, step: 0.1, value: dcore, unit: 'µm', onChange: function (v) { dcore = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function R(phi) { // reflectance from core to cladding at incidence phi (rad), unpolarised
      var s = n1 * Math.sin(phi) / n2; if (s >= 1) return 1;
      var t = Math.asin(s), ci = Math.cos(phi), ct = Math.cos(t);
      var rs = (n1 * ci - n2 * ct) / (n1 * ci + n2 * ct), rp = (n2 * ci - n1 * ct) / (n2 * ci + n1 * ct);
      return (rs * rs + rp * rp) / 2;
    }
    function draw() {
      setVal(container, 'op12-fi-a', ang.toFixed(1) + '°'); setVal(container, 'op12-fi-n', n1.toFixed(4)); setVal(container, 'op12-fi-d', dcore.toFixed(1) + ' µm');
      var NA = Math.sqrt(n1 * n1 - n2 * n2), amax = NA >= 1 ? 90 : deg(Math.asin(NA)), V = 2 * Math.PI * (dcore / 2) * NA / 1.55;
      var c = C(), A = newSVG(svgWrap, container, 230, 'A ray of light zigzagging along the core of an optical fibre'), W = A.W, svg = A.svg, fs = A.fs;
      var x0 = 70, x1 = W - 10, cy = 115, hc = 34, hcl = 80;
      el('rect', { x: x0, y: cy - hcl, width: x1 - x0, height: 2 * hcl, fill: c.raised, stroke: c.faint }, svg);
      el('rect', { x: x0, y: cy - hc, width: x1 - x0, height: 2 * hc, fill: TEAL, opacity: 0.18 }, svg);
      txt(svg, x1 - 6, cy - hcl + 14, 'cladding n = 1.444', { anchor: 'end', size: fs(9.5), fill: c.ink2 });
      txt(svg, x1 - 6, cy + hc - 6, 'core n = ' + n1.toFixed(4), { anchor: 'end', size: fs(9.5), fill: TEAL });
      // acceptance cone
      var am = rad(Math.min(amax, 80)), cl = 60;
      el('path', { d: 'M' + x0 + ',' + cy + ' L' + (x0 - cl * Math.cos(am)) + ',' + (cy - cl * Math.sin(am)) + ' L' + (x0 - cl * Math.cos(am)) + ',' + (cy + cl * Math.sin(am)) + ' Z', fill: AMBER, 'fill-opacity': 0.15, stroke: AMBER, 'stroke-opacity': 0.6, 'stroke-dasharray': '3 2' }, svg);
      // ray in air
      var a0 = rad(ang), la = 60;
      el('line', { x1: x0 - la * Math.cos(a0), y1: cy + la * Math.sin(a0), x2: x0, y2: cy, stroke: RED, 'stroke-width': 2.2 }, svg);
      var t1 = Math.asin(Math.sin(a0) / n1), phi = Math.PI / 2 - t1, Rb = R(phi), P = 1, x = x0, y = cy, dir = -1, nb = 0;
      if (t1 < 1e-4) { el('line', { x1: x0, y1: cy, x2: x1, y2: cy, stroke: RED, 'stroke-width': 2.2 }, svg); }
      else {
        while (x < x1 && nb < 200) {
          var yt = cy + dir * hc, dx = Math.abs(yt - y) / Math.tan(t1), xe = Math.min(x1, x + dx), ye = y + (yt - y) * (xe - x) / dx;
          el('line', { x1: x, y1: y, x2: xe, y2: ye, stroke: RED, 'stroke-width': 2.2, opacity: Math.max(0.04, P) }, svg);
          if (xe >= x1) break;
          if (Rb < 1) { var tt = Math.asin(n1 * Math.sin(phi) / n2), ll = (hcl - hc) / Math.cos(tt); el('line', { x1: xe, y1: ye, x2: xe + ll * Math.sin(tt), y2: ye + dir * (hcl - hc), stroke: RED, 'stroke-width': 1.5, opacity: Math.max(0.04, P * (1 - Rb)), 'stroke-dasharray': '3 2' }, svg); }
          P *= Rb; x = xe; y = ye; dir = -dir; nb++;
        }
      }
      var guided = Rb >= 1;
      var modes = V < 2.405 ? 'a single mode' : 'about ' + Math.max(2, Math.round(V * V / 2)) + ' modes';
      out.innerHTML = (guided ? 'The ray meets the core boundary beyond the critical angle and is <strong>totally reflected</strong> at every bounce: it is guided.' : 'The ray meets the boundary inside the critical angle: at each bounce ' + Math.round((1 - Rb) * 100) + '% of its light escapes into the cladding, and it soon fades.') +
        ' Rays launched within <strong>' + amax.toFixed(1) + '°</strong> of the axis are guided: the numerical aperture is √(n₁² − n₂²) = <strong>' + NA.toFixed(3) + '</strong>. At 1550 nm this fibre has V = ' + V.toFixed(2) + ', so it carries <strong>' + modes + '</strong>.' + (V < 2.405 ? ' Single-mode fibres like this carry nearly all long-distance traffic.' : '') +
        NOTE + 'Core width greatly exaggerated; angles inside the fibre are drawn true. V = 2πaNA/λ with core radius a; a fibre is single-mode when V &lt; 2.405. The standard telecom fibre has a core about 8 µm across and NA about 0.14.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: why fibres work at 1550 nm
     ----------------------------------------------------------------------- */
  FIG['fig-op12-loss'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lamS = 1.55, len = 100, wet = false;
    var svgWrap = div('', container);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS;
    var bA = btn('Modern low-water fibre', bwrap), bB = btn('1980s fibre (with water)', bwrap);
    bA.addEventListener('click', function () { wet = false; draw(); }); bB.addEventListener('click', function () { wet = true; draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op12-lo-l', label: 'Wavelength', min: 0.75, max: 1.75, step: 0.005, value: lamS, unit: 'µm', onChange: function (v) { lamS = v; draw(); } });
    FIG.slider(ctr, { id: 'op12-lo-d', label: 'Length of fibre', min: 1, max: 200, step: 1, value: len, unit: 'km', onChange: function (v) { len = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function ray(l) { return 0.8 / Math.pow(l, 4); }
    function ir(l) { return 6e11 * Math.exp(-48 / l); }
    function oh(l) { return wet ? 2.5 * Math.exp(-Math.pow((l - 1.383) / 0.018, 2)) + 0.3 * Math.exp(-Math.pow((l - 1.24) / 0.015, 2)) + 0.1 * Math.exp(-Math.pow((l - 0.945) / 0.012, 2)) : 0.01 * Math.exp(-Math.pow((l - 1.383) / 0.018, 2)); }
    function tot(l) { return ray(l) + ir(l) + oh(l) + 0.02; }
    function draw() {
      bA.classList.toggle('active', !wet); bB.classList.toggle('active', wet);
      setVal(container, 'op12-lo-l', Math.round(lamS * 1000) + ' nm'); setVal(container, 'op12-lo-d', len + ' km');
      var c = C(), A = newSVG(svgWrap, container, 260, 'Loss of silica optical fibre against wavelength'), W = A.W, svg = A.svg, fs = A.fs;
      var L10 = Math.log10, o = { L: 50, R: W - 14, T: 20, B: 214, x0: 0.75, x1: 1.75, y0: -1, y1: 1, xt: [[0.8, '800'], [1, '1000'], [1.2, '1200'], [1.4, '1400'], [1.6, '1600 nm']], yt: [[-1, '0.1'], [0, '1'], [1, '10']], xl: 'wavelength', yl: 'loss, dB/km' };
      var ax = axes(svg, c, fs, o);
      el('rect', { x: ax.X(1.53), y: o.T, width: ax.X(1.565) - ax.X(1.53), height: o.B - o.T, fill: GREEN, opacity: 0.15 }, svg);
      txt(svg, ax.X(1.5475), o.T + 10, 'erbium amplifiers', { size: fs(8.5), fill: GREEN });
      function curve(f, st) { var P = []; for (var k = 0; k <= 300; k++) { var l = 0.75 + k / 300; P.push([l, Math.max(-1, Math.min(1, L10(f(l))))]); } poly(svg, P, ax.X, ax.Y, st); }
      curve(ray, { stroke: BLUE, 'stroke-dasharray': '5 3', 'stroke-width': 1.3 });
      curve(ir, { stroke: PURPLE, 'stroke-dasharray': '5 3', 'stroke-width': 1.3 });
      curve(tot, { stroke: c.ink, 'stroke-width': 2.4 });
      txt(svg, ax.X(0.86), ax.Y(L10(ray(0.86))) - 8, 'scattering', { size: fs(9), fill: BLUE, anchor: 'start' });
      txt(svg, ax.X(1.7) - 4, ax.Y(0.2), 'infrared absorption', { size: fs(9), fill: PURPLE, anchor: 'end' });
      [[0.85, '1st window'], [1.31, '2nd'], [1.55, '3rd']].forEach(function (q) { txt(svg, ax.X(q[0]), o.B - 6, q[1], { size: fs(8.5), fill: c.muted }); });
      var a = tot(lamS), dB = a * len, frac = Math.pow(10, -dB / 10);
      el('line', { x1: ax.X(lamS), y1: o.T, x2: ax.X(lamS), y2: o.B, stroke: RED, 'stroke-width': 1.4 }, svg);
      el('circle', { cx: ax.X(lamS), cy: ax.Y(Math.max(-1, Math.min(1, L10(a)))), r: 5, fill: RED }, svg);
      out.innerHTML = 'At ' + Math.round(lamS * 1000) + ' nm this fibre loses <strong>' + a.toFixed(2) + ' dB/km</strong>. After ' + len + ' km (' + Math.round(dB) + ' dB) the fraction of light left is <strong>' + (frac >= 0.01 ? p2(frac * 100) + '%' : (function (e) { var q = e.split('e'); return q[0] + ' × 10<sup>' + q[1].replace('-', '−').replace('+', '') + '</sup>'; })(frac.toExponential(1)) ) + '</strong>. ' +
        (Math.abs(lamS - 1.55) < 0.04 ? 'This is the lowest-loss region of silica, between scattering at short wavelengths and absorption by the glass itself at long ones, and where erbium amplifiers work.' : lamS < 1 ? 'Short wavelengths suffer strong Rayleigh scattering, which falls as 1/λ⁴.' : wet && Math.abs(lamS - 1.383) < 0.04 ? 'Traces of water in the glass absorb strongly here.' : '') +
        NOTE + 'Simple model of silica fibre: Rayleigh scattering 0.8/λ⁴ dB/km (λ in µm), the tail of infrared absorption, absorption by OH from water and 0.02 dB/km from imperfections. Record fibres reach about 0.15 dB/km. Every 10 dB divides the power by ten.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-op12'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'In stimulated emission, a photon passing an excited atom…', options: ['Is absorbed', 'Triggers the emission of a second photon with the same frequency, direction and phase', 'Is slowed down', 'Is split in two'], answer: 1, explanation: 'Einstein introduced the process in 1917; it is the “SE” in laser.' },
      { question: 'A laser medium amplifies light only when…', options: ['It is cold', 'More atoms are in the upper level of the transition than the lower: a population inversion', 'It is very large', 'It absorbs strongly'], answer: 1, explanation: 'Otherwise absorption outweighs stimulated emission.' },
      { question: 'Why can a laser not work with only two energy levels pumped by light?', options: ['The atoms move too fast', 'Pumping also stimulates atoms back down, so at most half can be excited', 'There is no light', 'The levels are too far apart'], answer: 1, explanation: 'Three or four levels are needed to reach an inversion.' },
      { question: 'Above threshold, increasing the pump of a laser…', options: ['Increases the inversion without limit', 'Increases the output, while the inversion stays clamped at its threshold value', 'Has no effect', 'Reduces the output'], answer: 1, explanation: 'Gain is pinned at the level that just balances the cavity loss.' },
      { question: 'The longitudinal modes of a cavity of length L and index n are spaced in frequency by…', options: ['c/L', 'c/2nL', 'L/c', '2nL/c'], answer: 1, explanation: 'A whole number of half-wavelengths must fit between the mirrors.' },
      { question: 'A Gaussian beam focused to a smaller waist…', options: ['Spreads more slowly', 'Spreads faster: its divergence is λ/πw₀', 'Never spreads', 'Changes colour'], answer: 1, explanation: 'Diffraction trades waist against divergence.' },
      { question: 'The Rayleigh range is…', options: ['The range of a laser weapon', 'The distance over which a beam stays within √2 of its waist size', 'The scattering length in air', 'The length of the cavity'], answer: 1, explanation: 'z_R = πw₀²/λ for a perfect beam.' },
      { question: 'Light is guided in an optical fibre because…', options: ['The fibre is coated with metal', 'Total internal reflection at the boundary between a higher-index core and lower-index cladding', 'Light bends around curves naturally', 'The glass absorbs stray light'], answer: 1, explanation: 'Only rays within the acceptance angle are guided.' },
      { question: 'Long-distance fibre links use light near 1550 nm mainly because…', options: ['It is visible', 'Silica fibre has its lowest loss there, and erbium amplifiers work there', 'Lasers cannot make other wavelengths', 'It travels faster'], answer: 1, explanation: 'About 0.2 dB/km: only half the light is lost in 15 km.' },
      { question: 'A single-mode fibre has…', options: ['A very large core', 'A core small enough (V < 2.405) that only one guided mode exists', 'No cladding', 'Only one colour of light'], answer: 1, explanation: 'It avoids the spreading of pulses caused by modes travelling at different speeds.' }
    ]);
  };
})();
