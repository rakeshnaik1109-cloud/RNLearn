/* ==========================================================================
   RNLearn — Lenses and Mirrors (Rays and Waves, Part 3)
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
  var OP_PART = 3;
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
    { name: 'Early lenses', color: '#d97706' },
    { name: 'The theory of images', color: '#0e7490' },
    { name: 'Better lenses', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '423 BC', icon: '🔥', era: 0, sec: 3, title: 'The burning glass', text: 'In Aristophanes’ comedy The Clouds, a character plans to melt a wax tablet with a glass that focuses sunlight.' },
    { year: '984', icon: '📐', era: 0, sec: 3, title: 'Perfect lenses on paper', text: 'Ibn Sahl designs lens and mirror shapes that bring light to a perfect focus.' },
    { year: 'c. 1286', icon: '👓', era: 0, sec: 4, title: 'Spectacles', text: 'Convex lenses for reading appear in northern Italy; a Pisan friar says in 1306 that they were invented less than twenty years earlier.' },
    { year: '1611', icon: '🔭', era: 1, sec: 4, title: 'Kepler’s Dioptrice', text: 'Johannes Kepler explains how lenses form real and virtual images and how combinations of lenses work.' },
    { year: '1733', icon: '🌈', era: 2, sec: 7, title: 'A colour-free lens', text: 'Chester Moor Hall combines crown and flint glass to cancel colour, but keeps it quiet.' },
    { year: '1758', icon: '📜', era: 2, sec: 7, title: 'Dollond’s achromat', text: 'John Dollond publishes and patents the achromatic doublet.' },
    { year: '1822', icon: '🗼', era: 2, sec: 8, title: 'Fresnel’s lighthouse lens', text: 'Augustin Fresnel proposes lenses made of concentric rings; the first is lit in the Cordouan lighthouse in 1823.' },
    { year: '1841', icon: '📏', era: 1, sec: 6, title: 'Gauss’s cardinal points', text: 'Carl Friedrich Gauss shows that any lens system, near its axis, acts like a single lens with principal planes and focal points.' },
    { year: '1886', icon: '🔬', era: 2, sec: 7, title: 'The apochromat', text: 'Ernst Abbe at Zeiss uses new glasses from Otto Schott to make microscope objectives that bring three colours to one focus.' }
  ];
  FIG['fig-op3-timeline'] = function (figEl) {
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
     Figure: exact ray trace through a thick biconvex lens
     ----------------------------------------------------------------------- */
  FIG['fig-op3-lens'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var R = 60, ap = 18, g = 'bk7', H0 = 21;
    var svgWrap = div('', container);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS;
    var gb = [['bk7', 'Crown glass, n = 1.52'], ['sf11', 'Dense flint, n = 1.78']].map(function (p) { var b = btn(p[1], bwrap); b.addEventListener('click', function () { g = p[0]; draw(); }); b._k = p[0]; return b; });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op3-ln-r', label: 'Radius of curvature of each face', min: 25, max: 150, step: 1, value: R, unit: 'mm', onChange: function (v) { R = v; draw(); } });
    FIG.slider(ctr, { id: 'op3-ln-a', label: 'Height of the outermost ray', min: 2, max: 20, step: 0.5, value: ap, unit: 'mm', onChange: function (v) { ap = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function trace(y, n, t) {
      var p = [-60, y], d = [1, 0], P = [p];
      var c1 = [R, 0], s = hitCircle(p, d, c1, R); p = [p[0] + d[0] * s, p[1] + d[1] * s]; P.push(p);
      d = refractV(d, vnorm([p[0] - c1[0], p[1] - c1[1]]), 1, n);
      var c2 = [t - R, 0]; s = hitCircle(p, d, c2, R); p = [p[0] + d[0] * s, p[1] + d[1] * s]; P.push(p);
      d = refractV(d, vnorm([p[0] - c2[0], p[1] - c2[1]]), n, 1);
      if (!d) return null;
      var xc = Math.abs(d[1]) > 1e-12 ? p[0] - p[1] * d[0] / d[1] : Infinity;
      return { P: P, p: p, d: d, xc: xc };
    }
    function draw() {
      gb.forEach(function (b) { b.classList.toggle('active', b._k === g); });
      var n = nOf(g, 0.5876), sag = R - Math.sqrt(R * R - H0 * H0), t = 2 * sag + 1;
      var par = trace(0.01, n, t), mar = trace(ap, n, t), xf = par.xc;
      var c = C(), A = newSVG(svgWrap, container, 250, 'Parallel rays traced through a thick lens to its focus'), W = A.W, svg = A.svg, fs = A.fs;
      var x0 = -60, x1 = Math.max(xf + 30, 80), sc = (W - 30) / (x1 - x0), vs = Math.min(sc, 4.8);
      function X(x) { return 15 + (x - x0) * sc; }
      function Y(y) { return 125 - y * vs; }
      var gL = clipG(svg, 0, 0, W, 250);
      el('line', { x1: 0, y1: Y(0), x2: W, y2: Y(0), stroke: c.border, 'stroke-dasharray': '4 4' }, gL);
      // lens outline
      var outline = [];
      for (var k = -20; k <= 20; k++) { var yy = H0 * k / 20; outline.push([X(R - Math.sqrt(R * R - yy * yy)), Y(yy)]); }
      for (k = 20; k >= -20; k--) { yy = H0 * k / 20; outline.push([X(t - R + Math.sqrt(R * R - yy * yy)), Y(yy)]); }
      el('polygon', { points: outline.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: TEAL, opacity: 0.18, stroke: TEAL }, gL);
      for (var j = -5; j <= 5; j++) {
        var r = trace(ap * j / 5 + (j === 0 ? 0.001 : 0), n, t);
        if (!r) continue;
        var end = [r.p[0] + r.d[0] * 400, r.p[1] + r.d[1] * 400];
        pts(gL, r.P.concat([end]).map(function (q) { return [X(q[0]), Y(q[1])]; }), { stroke: Math.abs(j) === 5 ? RED : AMBER, 'stroke-width': 1.4, opacity: 0.9 });
      }
      el('line', { x1: X(xf), y1: Y(0) - 10, x2: X(xf), y2: Y(0) + 10, stroke: c.ink, 'stroke-width': 2 }, gL);
      txt(gL, X(xf), Y(0) + 24, 'paraxial focus', { size: fs(9.5), fill: c.ink2 });
      var lsa = xf - mar.xc, f = 1 / ((n - 1) * (2 / R - (n - 1) * t / (n * R * R)));
      out.innerHTML = 'Focal length about <strong>' + f.toFixed(0) + ' mm</strong> (a power of ' + (1000 / f).toFixed(1) + ' dioptres). Rays near the axis meet at the paraxial focus; the outermost rays (red) cross the axis <strong>' + lsa.toFixed(lsa < 1 ? 2 : 1) + ' mm</strong> closer to the lens. This is <strong>spherical aberration</strong>: a lens with spherical faces does not bring all rays to one point. Smaller apertures (lower the ray height) or gentler curves reduce it.' +
        NOTE + 'Every ray is traced exactly with Snell’s law at both faces. Lens 42 mm across, n = ' + n.toFixed(3) + ' (yellow light). Vertical scale may be stretched to fit.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: thin-lens ray diagram
     ----------------------------------------------------------------------- */
  FIG['fig-op3-image'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var s = 30, f = 10, h = 4;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op3-im-s', label: 'Object distance', min: 2, max: 60, step: 0.5, value: s, unit: 'cm', onChange: function (v) { s = v; draw(); } });
    FIG.slider(ctr, { id: 'op3-im-f', label: 'Focal length (negative: diverging lens)', min: -20, max: 20, step: 0.5, value: f, unit: 'cm', onChange: function (v) { f = Math.abs(v) < 2 ? (v < 0 ? -2 : 2) : v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 280, 'Ray diagram for a thin lens'), W = A.W, svg = A.svg, fs = A.fs;
      var xl = -65, xr = 75, sc = (W - 20) / (xr - xl), vs = 13;
      function X(x) { return 10 + (x - xl) * sc; }
      function Y(y) { return 140 - y * vs; }
      var g0 = clipG(svg, 0, 0, W, 280);
      el('line', { x1: 0, y1: Y(0), x2: W, y2: Y(0), stroke: c.border }, g0);
      // lens symbol
      el('line', { x1: X(0), y1: Y(9.5), x2: X(0), y2: Y(-9.5), stroke: TEAL, 'stroke-width': 3 }, g0);
      var tip = f > 0 ? 1 : -1;
      [[9.5, -1], [-9.5, 1]].forEach(function (q) {
        var yy = Y(q[0]), dy = -q[1] * 9 * tip;
        el('polyline', { points: [X(0) - 7, yy + dy, X(0), yy, X(0) + 7, yy + dy].join(','), fill: 'none', stroke: TEAL, 'stroke-width': 2.5 }, g0);
      });
      [f, -f].forEach(function (x, i) { el('circle', { cx: X(x), cy: Y(0), r: 3.5, fill: c.ink2 }, g0); txt(g0, X(x), Y(0) + 16, i === 0 ? 'F′' : 'F', { size: fs(10), fill: c.ink2 }); });
      var sp = Math.abs(s - f) < 1e-6 ? Infinity : 1 / (1 / f - 1 / s), m = -sp / s, hi = m * h;
      arrow(g0, X(-s), Y(0), X(-s), Y(h), c.ink, 2.6, 8);
      txt(g0, X(-s), Y(h) - 8, 'object', { size: fs(10), fill: c.ink2 });
      // three principal rays: [height at lens, slope after lens]
      var rays = [[h, -h / f], [0, -h / s]];
      if (Math.abs(s - f) > 0.3) rays.push([-h * f / (s - f), 0]);
      var cols = [RED, BLUE, GREEN];
      rays.forEach(function (r, i) {
        el('line', { x1: X(-s), y1: Y(h), x2: X(0), y2: Y(r[0]), stroke: cols[i], 'stroke-width': 1.6 }, g0);
        el('line', { x1: X(0), y1: Y(r[0]), x2: X(xr), y2: Y(r[0] + r[1] * xr), stroke: cols[i], 'stroke-width': 1.6 }, g0);
        if (isFinite(sp) && sp < 0) el('line', { x1: X(0), y1: Y(r[0]), x2: X(sp), y2: Y(r[0] + r[1] * sp), stroke: cols[i], 'stroke-width': 1.2, 'stroke-dasharray': '4 3', opacity: 0.8 }, g0);
      });
      var msg;
      if (!isFinite(sp) || Math.abs(sp) > 1e4) msg = 'The object is at the focal point: the rays leave parallel and no image forms (it is “at infinity”). This is how a magnifying glass is usually used.';
      else {
        arrow(g0, X(sp), Y(0), X(sp), Y(hi), sp > 0 ? PURPLE : c.faint, 2.6, 8);
        txt(g0, X(sp), Y(hi) + (hi > 0 ? -8 : 16), 'image', { size: fs(10), fill: c.ink2 });
        var real = sp > 0;
        msg = 'Image at <strong>' + (real ? sp.toFixed(1) + ' cm behind' : (-sp).toFixed(1) + ' cm in front of') + '</strong> the lens; magnification <strong>' + m.toFixed(2) + '</strong>: ' + (real ? 'a <strong>real</strong> image that you could catch on a screen, ' : 'a <strong>virtual</strong> image that you see by looking through the lens, ') + (m < 0 ? 'upside down' : 'upright') + ', ' + (Math.abs(m) > 1.02 ? 'enlarged' : Math.abs(m) < 0.98 ? 'reduced' : 'the same size') + '. ' +
          (f > 0 ? (s > 2 * f ? 'Like a camera: distant object, small real image.' : s > f ? 'Like a projector: object just beyond F, large real image far away.' : 'Like a magnifying glass: object inside F, enlarged virtual image.') : 'A diverging lens always gives a reduced, upright, virtual image, as in glasses for short sight.');
      }
      out.innerHTML = msg + NOTE + 'Thin-lens equation 1/s + 1/s′ = 1/f (distances to real objects and images positive). Red: parallel ray, bent through F′. Blue: through the centre, undeviated. Green: through F, leaves parallel. Dashed: extensions to a virtual image.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: spherical against parabolic mirror
     ----------------------------------------------------------------------- */
  FIG['fig-op3-mirror'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var shape = 0, ap = 70, tilt = 0, F = 100, R = 200;
    var svgWrap = div('', container);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS;
    var bs = ['Spherical mirror', 'Parabolic mirror'].map(function (l, i) { var b = btn(l, bwrap); b.addEventListener('click', function () { shape = i; draw(); }); return b; });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op3-mr-a', label: 'Half-width of the mirror', min: 10, max: 95, step: 1, value: ap, unit: 'mm', onChange: function (v) { ap = v; draw(); } });
    FIG.slider(ctr, { id: 'op3-mr-t', label: 'Tilt of the incoming light', min: 0, max: 8, step: 0.25, value: tilt, unit: '°', onChange: function (v) { tilt = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function hit(p, d) {
      if (shape === 0) { var t = hitCircle(p, d, [-R, 0], R); var q = [p[0] + d[0] * t, p[1] + d[1] * t]; return { q: q, n: vnorm([q[0] + R, q[1]]) }; }
      var a = d[1] * d[1] / (4 * F), b = d[0] + p[1] * d[1] / (2 * F), cc = p[0] + p[1] * p[1] / (4 * F), tt;
      if (Math.abs(a) < 1e-12) tt = -cc / b; else { var disc = b * b - 4 * a * cc, r1 = (-b - Math.sqrt(disc)) / (2 * a), r2 = (-b + Math.sqrt(disc)) / (2 * a); tt = Math.min(r1 > 0 ? r1 : 1e9, r2 > 0 ? r2 : 1e9); }
      var q2 = [p[0] + d[0] * tt, p[1] + d[1] * tt];
      return { q: q2, n: vnorm([1, q2[1] / (2 * F)]) };
    }
    function draw() {
      bs.forEach(function (b, i) { b.classList.toggle('active', i === shape); });
      var c = C(), W0 = svgWrap.clientWidth || container.clientWidth || 640, wide = W0 >= 600, H = wide ? 280 : 480;
      var A = newSVG(svgWrap, container, H, 'Parallel rays reflected by a concave mirror'), W = A.W, svg = A.svg, fs = A.fs;
      var pw = wide ? W * 0.62 : W, ph = wide ? H : 280, x0 = -230, x1 = 15, sc = Math.min((pw - 20) / (x1 - x0), (ph - 20) / 200);
      function X(x) { return pw - 12 - (x1 - x) * sc; }
      function Y(y) { return ph / 2 - y * sc; }
      var gM = clipG(svg, 0, 0, pw, ph);
      el('line', { x1: 0, y1: Y(0), x2: pw, y2: Y(0), stroke: c.border, 'stroke-dasharray': '4 4' }, gM);
      var mpts = [];
      for (var k = -40; k <= 40; k++) { var yy = 98 * k / 40, xx = shape === 0 ? -R + Math.sqrt(R * R - yy * yy) : -yy * yy / (4 * F); mpts.push([X(xx), Y(yy)]); }
      pts(gM, mpts, { stroke: c.ink, 'stroke-width': 3 });
      el('circle', { cx: X(-F), cy: Y(0), r: 3, fill: c.ink2 }, gM);
      txt(gM, X(-F), Y(0) + 16, 'focus', { size: fs(9.5), fill: c.muted });
      var dIn = [Math.cos(rad(tilt)), Math.sin(rad(tilt))], hitsF = [], RAYS = [];
      for (var j = -6; j <= 6; j++) {
        var yy0 = ap * j / 6 + (j === 0 ? 0.01 : 0), p0 = [-235, yy0 - Math.tan(rad(tilt)) * 235 * 0 ];
        p0 = [-235, yy0 - dIn[1] / dIn[0] * (235 + 0)];
        var hh = hit(p0, dIn), dr = reflectV(dIn, hh.n);
        // where the reflected ray crosses the plane x = -F
        var tF = (-F - hh.q[0]) / dr[0], yF = hh.q[1] + dr[1] * tF;
        hitsF.push(yF);
        RAYS.push([p0, hh.q, [hh.q[0] + dr[0] * 210, hh.q[1] + dr[1] * 210], Math.abs(j) === 6]);
      }
      RAYS.forEach(function (r) { pts(gM, r.slice(0, 3).map(function (q) { return [X(q[0]), Y(q[1])]; }), { stroke: r[3] ? RED : AMBER, 'stroke-width': 1.2, opacity: 0.85 }); });
      // zoomed view of the focal plane
      var zx = wide ? pw + 16 : 20, zy = wide ? 16 : ph + 10, zw = wide ? W - pw - 28 : W - 40, zh = H - zy - 36;
      var mean = hitsF.reduce(function (a, b) { return a + b; }, 0) / hitsF.length, spread = Math.max.apply(null, hitsF) - Math.min.apply(null, hitsF);
      el('rect', { x: zx, y: zy, width: zw, height: zh, fill: c.raised, stroke: c.border }, svg);
      var zsc = zh / 6; // 6 mm tall view
      var gZ = clipG(svg, zx, zy, zw, zh);
      RAYS.forEach(function (r, i) {
        var a = r[1], b = r[2], dx = b[0] - a[0], dy = b[1] - a[1], tt0 = (-F - 20 - a[0]) / dx, tt1 = (-F + 20 - a[0]) / dx;
        var P0 = [a[0] + dx * tt0, a[1] + dy * tt0], P1 = [a[0] + dx * tt1, a[1] + dy * tt1];
        function Z(q) { return [zx + zw / 2 + (q[0] + F) * (zw / 40), zy + zh / 2 - (q[1] - mean) * zsc]; }
        pts(gZ, [Z(P0), Z(P1)], { stroke: r[3] ? RED : AMBER, 'stroke-width': 1.2 });
      });
      el('line', { x1: zx + zw / 2, y1: zy, x2: zx + zw / 2, y2: zy + zh, stroke: c.muted, 'stroke-dasharray': '3 3' }, svg);
      txt(svg, zx + zw / 2, zy + zh + 15, 'near the focus, magnified (6 mm tall)', { size: fs(9.5), fill: c.muted });
      out.innerHTML = 'In the focal plane the rays are spread over <strong>' + (spread < 0.01 ? 'less than 0.01' : spread.toFixed(spread < 1 ? 2 : 1)) + ' mm</strong>. ' +
        (shape === 0 ? (tilt === 0 ? 'A sphere focuses rays near the axis, but the outer rays (red) cross short of the focus: spherical aberration. Narrow the mirror and it almost vanishes.' : 'Tilted light adds a further, lopsided blur.') :
          (tilt === 0 ? 'A parabola brings every ray parallel to its axis to exactly one point, at any width: no spherical aberration. This is why large telescope mirrors are parabolic.' : 'But a parabola is perfect only on its axis: tilted light is smeared into a comet-shaped blur called coma (Part 4).')) +
        NOTE + 'Mirror with focal length 100 mm (radius of curvature 200 mm). Rays traced exactly with the law of reflection.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: two lenses, effective focal length and principal plane
     ----------------------------------------------------------------------- */
  FIG['fig-op3-two'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var f1 = 100, f2 = -50, d = 60;
    var svgWrap = div('', container);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS;
    var sl = {};
    [['Telephoto', 100, -50, 60], ['Wide-angle (retrofocus)', -50, 60, 50], ['Telescope', 150, 50, 200], ['Two close lenses', 100, 100, 10]].forEach(function (p) {
      var b = btn(p[0], bwrap); b.addEventListener('click', function () { f1 = p[1]; f2 = p[2]; d = p[3]; ['op3-tw-1', 'op3-tw-2', 'op3-tw-d'].forEach(function (id, i) { var e = container.querySelector('#' + id); if (e) e.value = [f1, f2, d][i]; }); draw(); });
    });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op3-tw-1', label: 'First lens focal length', min: -150, max: 200, step: 5, value: f1, unit: 'mm', onChange: function (v) { f1 = Math.abs(v) < 20 ? (v < 0 ? -20 : 20) : v; draw(); } });
    FIG.slider(ctr, { id: 'op3-tw-2', label: 'Second lens focal length', min: -150, max: 200, step: 5, value: f2, unit: 'mm', onChange: function (v) { f2 = Math.abs(v) < 20 ? (v < 0 ? -20 : 20) : v; draw(); } });
    FIG.slider(ctr, { id: 'op3-tw-d', label: 'Separation', min: 0, max: 250, step: 5, value: d, unit: 'mm', onChange: function (v) { d = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function lensSym(g, x, Y, f, c) {
      el('line', { x1: x, y1: Y(24), x2: x, y2: Y(-24), stroke: TEAL, 'stroke-width': 3 }, g);
      var tip = f > 0 ? 1 : -1;
      [[24, -1], [-24, 1]].forEach(function (q) { var yy = Y(q[0]), dy = -q[1] * 8 * tip; el('polyline', { points: [x - 6, yy + dy, x, yy, x + 6, yy + dy].join(','), fill: 'none', stroke: TEAL, 'stroke-width': 2.4 }, g); });
    }
    function draw() {
      ['op3-tw-1', 'op3-tw-2', 'op3-tw-d'].forEach(function (id, i) { setVal(container, id, [f1, f2, d][i] + ' mm'); });
      var den = f1 + f2 - d, afocal = Math.abs(den) < 1e-6, F = afocal ? Infinity : f1 * f2 / den, BFL = afocal ? Infinity : F * (f1 - d) / f1, Hp = d + BFL - F;
      var c = C(), A = newSVG(svgWrap, container, 250, 'Parallel rays through two lenses'), W = A.W, svg = A.svg, fs = A.fs;
      var xl = -60, xr = Math.min(420, Math.max(d + 120, isFinite(BFL) && BFL > 0 ? d + BFL + 40 : d + 120)), lo = Math.min(xl, isFinite(Hp) ? Hp - 20 : xl);
      xl = Math.max(-320, lo);
      var sc = (W - 20) / (xr - xl), vs = 3.2;
      function X(x) { return 10 + (x - xl) * sc; }
      function Y(y) { return 120 - y * vs; }
      var g0 = clipG(svg, 0, 0, W, 250);
      el('line', { x1: 0, y1: Y(0), x2: W, y2: Y(0), stroke: c.border }, g0);
      lensSym(g0, X(0), Y, f1, c); lensSym(g0, X(d), Y, f2, c);
      txt(g0, X(0), Y(-24) + 16, 'f₁ = ' + f1, { size: fs(9.5), fill: c.ink2 });
      txt(g0, X(d), Y(-24) + 30, 'f₂ = ' + f2, { size: fs(9.5), fill: c.ink2 });
      [-15, -7.5, 7.5, 15].forEach(function (y) {
        var u1 = -y / f1, y2 = y + u1 * d, u2 = u1 - y2 / f2, col = y > 0 ? RED : AMBER;
        pts(g0, [[X(xl), Y(y)], [X(0), Y(y)], [X(d), Y(y2)], [X(xr + 400), Y(y2 + u2 * (xr + 400 - d))]], { stroke: col, 'stroke-width': 1.5, opacity: 0.9 });
        if (y === 15 && isFinite(Hp)) {
          // extend incoming and outgoing rays to where they meet: the principal plane
          el('line', { x1: X(Math.min(0, Hp)), y1: Y(y), x2: X(Math.max(0, Hp)), y2: Y(y), stroke: RED, 'stroke-dasharray': '3 3', opacity: 0.7 }, g0);
          el('line', { x1: X(d), y1: Y(y2), x2: X(Hp), y2: Y(y2 + u2 * (Hp - d)), stroke: RED, 'stroke-dasharray': '3 3', opacity: 0.7 }, g0);
        }
      });
      if (isFinite(Hp)) {
        el('line', { x1: X(Hp), y1: Y(28), x2: X(Hp), y2: Y(-28), stroke: PURPLE, 'stroke-width': 1.5, 'stroke-dasharray': '6 3' }, g0);
        txt(g0, X(Hp), Y(28) - 6, 'principal plane', { size: fs(9.5), fill: PURPLE });
        if (BFL > 0) { el('circle', { cx: X(d + BFL), cy: Y(0), r: 4, fill: c.ink }, g0); txt(g0, X(d + BFL), Y(0) + 16, 'focus', { size: fs(9.5), fill: c.ink2 }); }
      }
      var msg;
      if (afocal) msg = 'The lenses are separated by the sum of their focal lengths: parallel light leaves parallel. The system has no focal length; it is <strong>afocal</strong>, like a telescope. A beam leaves ' + Math.abs(f2 / f1).toFixed(2) + ' times as wide as it came in.';
      else msg = 'Together the lenses act like a single lens of focal length <strong>' + F.toFixed(0) + ' mm</strong>, placed at the principal plane (purple). ' + (F > 0 ? 'The focus is ' + BFL.toFixed(0) + ' mm behind the second lens. ' : 'The system diverges light. ') +
        (F > 0 && Hp < 0 ? 'The principal plane lies in front of the first lens, so the whole system is shorter than its focal length: a <strong>telephoto</strong> design.' : F > 0 && BFL > F ? 'The focus is further behind the last lens than the focal length: a <strong>retrofocus</strong> design, which leaves room for a camera’s mirror behind a short wide-angle lens.' : '');
      out.innerHTML = msg + NOTE + 'Thin lenses, traced with ray matrices. Effective focal length f = f₁f₂ / (f₁ + f₂ − d). Dashed red: the incoming and outgoing rays extended to meet at the principal plane.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: chromatic aberration, singlet against achromatic doublet
     ----------------------------------------------------------------------- */
  FIG['fig-op3-chromatic'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mode = 0, F0 = 100, LS = [440, 490, 540, 590, 640, 690];
    var svgWrap = div('', container);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS;
    var bs = ['Single lens (crown glass)', 'Achromatic doublet (crown + flint)'].map(function (l, i) { var b = btn(l, bwrap); b.addEventListener('click', function () { mode = i; draw(); }); return b; });
    var out = div('', container); out.style.cssText = READ_CSS;
    function power(lam, m) {
      var um = lam / 1000, P = 1 / F0;
      if (m === 0) return P * (nOf('bk7', um) - 1) / (nOf('bk7', 0.5876) - 1);
      var V1 = (nOf('bk7', 0.5876) - 1) / (nOf('bk7', 0.4861) - nOf('bk7', 0.6563)), V2 = (nOf('f2', 0.5876) - 1) / (nOf('f2', 0.4861) - nOf('f2', 0.6563));
      var p1 = P * V1 / (V1 - V2), p2 = -P * V2 / (V1 - V2);
      return p1 * (nOf('bk7', um) - 1) / (nOf('bk7', 0.5876) - 1) + p2 * (nOf('f2', um) - 1) / (nOf('f2', 0.5876) - 1);
    }
    function draw() {
      bs.forEach(function (b, i) { b.classList.toggle('active', i === mode); });
      var c = C(), W0 = svgWrap.clientWidth || container.clientWidth || 640, wide = W0 >= 600, H = wide ? 250 : 470;
      var A = newSVG(svgWrap, container, H, 'Where different colours come to a focus'), W = A.W, svg = A.svg, fs = A.fs;
      var pw = wide ? W * 0.5 : W, ph = wide ? H : 230, EX = 12;
      var g0 = clipG(svg, 0, 0, pw, ph);
      var lx = 40, yc = ph / 2 - 10, fx = pw - 70, sc = (fx - lx) / F0;
      el('line', { x1: 0, y1: yc, x2: pw, y2: yc, stroke: c.border, 'stroke-dasharray': '4 4' }, g0);
      el('ellipse', { cx: lx, cy: yc, rx: mode ? 9 : 7, ry: 60, fill: TEAL, opacity: 0.2, stroke: TEAL }, g0);
      if (mode) el('path', { d: 'M' + (lx + 4) + ',' + (yc - 60) + ' Q' + (lx + 16) + ',' + yc + ' ' + (lx + 4) + ',' + (yc + 60), fill: PURPLE, opacity: 0.25, stroke: PURPLE }, g0);
      LS.forEach(function (lam) {
        var f = 1 / power(lam, mode), xf = fx + (f - F0) * sc * EX, col = wlRGB(lam);
        [-50, 50].forEach(function (h) {
          var slope = (yc - (yc + h)) / (xf - lx);
          el('line', { x1: 10, y1: yc + h, x2: lx, y2: yc + h, stroke: c.ink2, 'stroke-width': 1, opacity: 0.4 }, g0);
          el('line', { x1: lx, y1: yc + h, x2: pw, y2: yc + h + slope * (pw - lx), stroke: col, 'stroke-width': 1.4, opacity: 0.9 }, g0);
        });
      });
      txt(svg, pw / 2, ph - 6, 'distances near the focus stretched ' + EX + '×', { size: fs(9.5), fill: c.muted });
      // plot of focal shift against wavelength for both designs
      var gx = wide ? pw + 16 : 0, gy = wide ? 0 : ph;
      var ax = axes(svg, c, fs, { L: gx + 50, R: W - 12, T: gy + 14, B: H - 40, x0: 420, x1: 700, y0: -2.2, y1: 1.2,
        xt: [[450, '450'], [550, '550'], [650, '650 nm']], yt: [[-2, '−2 mm'], [-1, '−1'], [0, '0'], [1, '+1 mm']], xl: 'wavelength', yl: 'shift of the focus' });
      [0, 1].forEach(function (m) {
        var pp = []; for (var lam = 420; lam <= 700; lam += 5) pp.push([lam, 1 / power(lam, m) - F0]);
        poly(svg, pp, ax.X, ax.Y, { stroke: m === mode ? c.ink : c.faint, 'stroke-width': m === mode ? 2.2 : 1.4 });
      });
      txt(svg, ax.X(430), ax.Y(-1.85), 'single lens', { size: fs(9.5), fill: mode === 0 ? c.ink : c.muted, anchor: 'start' });
      txt(svg, ax.X(690), ax.Y(0.45), 'doublet', { size: fs(9.5), fill: mode === 1 ? c.ink : c.muted, anchor: 'end' });
      var fB = 1 / power(486.1, mode), fR = 1 / power(656.3, mode), fG = 1 / power(540, mode);
      out.innerHTML = (mode === 0 ? 'A single crown-glass lens of 100 mm focal length focuses blue light (486 nm) <strong>' + (fR - fB).toFixed(2) + ' mm</strong> closer than red (656 nm), so a white point is imaged as a coloured blur: <strong>chromatic aberration</strong>.' :
        'Pairing a strong crown-glass converging lens with a weaker flint-glass diverging lens cancels most of the colour error: blue and red now focus within <strong>' + Math.abs(fR - fB).toFixed(3) + ' mm</strong> of each other. A small leftover error, the <strong>secondary spectrum</strong>, remains for green (' + (fG - fB).toFixed(3) + ' mm), because the two glasses do not disperse in exactly the same proportions.') +
        NOTE + 'Thin lenses in contact, total focal length 100 mm at 587.6 nm. Glasses N-BK7 and F2 from published dispersion formulas. The doublet satisfies the achromat condition φ₁/V₁ + φ₂/V₂ = 0.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: a Fresnel lens
     ----------------------------------------------------------------------- */
  FIG['fig-op3-fresnel'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Nz = 6, R = 50, HA = 20, n = 1.5;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op3-fr-n', label: 'Number of rings', min: 1, max: 12, step: 1, value: Nz, onChange: function (v) { Nz = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function sag(y) { return R - Math.sqrt(R * R - y * y); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'A lens and the Fresnel lens with the same focus'), W = A.W, svg = A.svg, fs = A.fs;
      var zw = HA / Nz, T = sag(zw) + 1.5, f = R / (n - 1), x0 = -20, x1 = f + 25, sc = (W - 20) / (x1 - x0), vs = Math.min(sc, 3.6);
      function X(x) { return 10 + (x - x0) * sc; }
      function Y(y) { return 125 - y * vs; }
      var g0 = clipG(svg, 0, 0, W, 250);
      el('line', { x1: 0, y1: Y(0), x2: W, y2: Y(0), stroke: c.border, 'stroke-dasharray': '4 4' }, g0);
      // profile: flat face at x = 0, curved facets on the right
      var prof = [[X(0), Y(HA)]];
      for (var side = 1; side >= -1; side -= 2) {
        for (var z = Nz - 1; z >= 0; z--) {
          var ya = z * zw, yb = (z + 1) * zw, off = sag(ya);
          var seq = [];
          for (var k = 0; k <= 10; k++) { var yy = yb - (yb - ya) * k / 10; seq.push([X(T - sag(yy) + off), Y(side * yy)]); }
          if (side === -1) seq.reverse();
          prof = prof.concat(seq);
        }
        if (side === 1) prof.push([X(T), Y(0)]);
      }
      var top = [], bot = [];
      for (z = Nz - 1; z >= 0; z--) { ya = z * zw; yb = (z + 1) * zw; off = sag(ya); for (k = 0; k <= 10; k++) { yy = yb - (yb - ya) * k / 10; top.push([X(T - sag(yy) + off), Y(yy)]); } }
      for (z = 0; z < Nz; z++) { ya = z * zw; yb = (z + 1) * zw; off = sag(ya); for (k = 0; k <= 10; k++) { yy = ya + (yb - ya) * k / 10; bot.push([X(T - sag(yy) + off), Y(-yy)]); } }
      var poly2 = [[X(0), Y(HA)]].concat(top, bot, [[X(0), Y(-HA)]]);
      el('polygon', { points: poly2.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: TEAL, opacity: 0.2, stroke: TEAL }, g0);
      // rays
      for (var j = -7; j <= 7; j++) {
        var y = (HA - 1) * j / 7 + (j === 0 ? 0.01 : 0), ay = Math.abs(y), zi = Math.min(Nz - 1, Math.floor(ay / zw)), xs = T - sag(ay) + sag(zi * zw);
        var nrm = vnorm([xs - (T - R + sag(zi * zw)), y]), dd = refractV([1, 0], nrm, n, 1);
        var end = [xs + dd[0] * (f * 1.5), y + dd[1] * (f * 1.5)];
        pts(g0, [[X(-20), Y(y)], [X(xs), Y(y)], [X(end[0]), Y(end[1])]], { stroke: AMBER, 'stroke-width': 1.2, opacity: 0.9 });
      }
      var tFull = sag(HA) + 1.5, vol = 0, vol1 = 0;
      for (k = 0; k < 300; k++) { var yy2 = HA * (k + 0.5) / 300, zz = Math.min(Nz - 1, Math.floor(yy2 / zw)); vol += (1.5 + sag(zw) - (sag(yy2) - sag(zz * zw))) * yy2; vol1 += (tFull - sag(yy2)) * yy2; }
      out.innerHTML = (Nz === 1 ? 'An ordinary lens, ' + tFull.toFixed(1) + ' mm thick at the centre. Add rings to collapse it.' : 'With ' + Nz + ' rings the lens is only <strong>' + T.toFixed(1) + ' mm</strong> thick instead of ' + tFull.toFixed(1) + ' mm and uses <strong>' + Math.round(vol / vol1 * 100) + '%</strong> of the glass, yet each ring keeps the slope of the original surface, so the rays still meet at almost the same focus.') +
        ' This is Augustin Fresnel’s design of 1822, which made large, light lighthouse lenses possible.' +
        NOTE + 'Plano-convex lens, n = 1.5, focal length ' + f.toFixed(0) + ' mm. Rays traced exactly; the small steps between rings shift each ring’s rays very slightly. Vertical scale may be stretched.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-op3'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Why does a lens thicker in the middle bring parallel light to a focus?', options: ['It absorbs the edges of the beam', 'Its surfaces are tilted more steeply further from the axis, so outer rays are bent more, like a stack of prisms', 'It reflects light inwards', 'It slows only the central ray'], answer: 1, explanation: 'Equivalently, it delays the centre of a plane wavefront so that the wavefront becomes a converging sphere.' },
      { question: 'A lens has a focal length of 25 cm. Its power is…', options: ['0.25 dioptres', '4 dioptres', '25 dioptres', '−4 dioptres'], answer: 1, explanation: 'Power in dioptres = 1 / focal length in metres = 1/0.25 = 4 D.' },
      { question: 'An object 30 cm from a converging lens of focal length 10 cm forms an image at…', options: ['10 cm', '15 cm', '20 cm', '30 cm'], answer: 1, explanation: '1/s′ = 1/10 − 1/30 = 2/30, so s′ = 15 cm; real, inverted, half size.' },
      { question: 'When does a converging lens form a virtual, enlarged image?', options: ['When the object is beyond 2f', 'When the object is between f and 2f', 'When the object is closer than the focal length', 'Never'], answer: 2, explanation: 'That is how a magnifying glass works.' },
      { question: 'Glasses for short sight (myopia) use…', options: ['Converging lenses', 'Diverging lenses', 'Prisms only', 'Flat glass'], answer: 1, explanation: 'They spread the light so that the eye focuses distant objects further back, onto the retina.' },
      { question: 'A spherical mirror brings parallel light to a focus at…', options: ['Its centre of curvature', 'Half the radius of curvature from the mirror (for rays near the axis)', 'Twice the radius', 'The mirror surface'], answer: 1, explanation: 'f = R/2. Rays far from the axis focus closer, which a parabolic shape corrects.' },
      { question: 'What is spherical aberration?', options: ['Different colours focusing at different points', 'Rays at different heights through a spherical surface focusing at different points', 'A scratch on the lens', 'Reflection loss'], answer: 1, explanation: 'It can be reduced by smaller apertures, aspheric surfaces or combinations of lenses.' },
      { question: 'An achromatic doublet combines…', options: ['Two identical lenses', 'A converging crown-glass lens and a weaker diverging flint-glass lens', 'A lens and a mirror', 'Two diverging lenses'], answer: 1, explanation: 'The flint lens cancels the crown’s dispersion while leaving net converging power.' },
      { question: 'Two thin lenses of focal lengths f₁ and f₂ in contact act like one lens with…', options: ['f = f₁ + f₂', '1/f = 1/f₁ + 1/f₂', 'f = f₁ × f₂', 'f = f₁ − f₂'], answer: 1, explanation: 'Powers add. With a separation d, 1/f = 1/f₁ + 1/f₂ − d/(f₁f₂).' },
      { question: 'Why are lighthouse lenses made as Fresnel lenses?', options: ['They are more colourful', 'Breaking the curved surface into rings keeps its focusing slopes while removing most of the glass', 'They need no focus', 'They reflect light'], answer: 1, explanation: 'Fresnel’s 1822 design made very large, short-focus lenses practical.' }
    ]);
  };
})();
