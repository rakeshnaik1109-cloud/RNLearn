/* ==========================================================================
   RNLearn — Fourier Optics and Holography (Rays and Waves, Part 11)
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
  var OP_PART = 11;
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
    { name: 'Waves in the microscope', color: '#d97706' },
    { name: 'Images as frequencies', color: '#0e7490' },
    { name: 'Holograms', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1873', icon: '🔬', era: 0, sec: 5, title: 'Abbe’s theory of the microscope', text: 'Ernst Abbe explains that a microscope forms an image by collecting the light diffracted by the object; detail whose diffracted light misses the lens is lost.' },
    { year: '1906', icon: '🪟', era: 0, sec: 6, title: 'Porter’s demonstrations', text: 'Albert Porter puts masks in the focal plane of a lens and shows that blocking parts of the diffraction pattern of a wire mesh removes its horizontal or vertical wires from the image.' },
    { year: '1934', icon: '🧫', era: 0, sec: 7, title: 'Phase contrast', text: 'Frits Zernike invents a way to make transparent objects visible by shifting the phase of the undiffracted light; his 1942 papers describe it fully. Nobel Prize 1953.' },
    { year: '1946', icon: '📈', era: 1, sec: 3, title: 'Fourier methods in optics', text: 'Pierre-Michel Duffieux’s book treats imaging with Fourier integrals, and engineers begin to describe lenses by the spatial frequencies they pass.' },
    { year: '1948', icon: '🌀', era: 2, sec: 8, title: 'Gabor invents holography', text: 'Dennis Gabor proposes recording both the amplitude and phase of light by interference with a reference wave, to improve electron microscopes. Nobel Prize 1971.' },
    { year: '1962', icon: '📐', era: 2, sec: 8, title: 'Off-axis holograms', text: 'Emmett Leith and Juris Upatnieks tilt the reference beam, separating the images, and with lasers make the first striking three-dimensional holograms in 1964.' },
    { year: '1964', icon: '🎯', era: 1, sec: 6, title: 'Optical pattern recognition', text: 'Anthony VanderLugt makes a holographic filter that finds a chosen pattern anywhere in an image, at the speed of light.' },
    { year: '1965', icon: '🎻', era: 2, sec: 8, title: 'Holographic interferometry', text: 'Robert Powell and Karl Stetson use holograms to map the vibrations of objects, showing displacements of a fraction of a wavelength.' },
    { year: '1990s', icon: '💻', era: 1, sec: 8, title: 'Digital holography', text: 'Cameras record holograms directly and computers reconstruct them, measuring the shapes of cells and surfaces in three dimensions.' }
  ];
  FIG['fig-op11-timeline'] = function (figEl) {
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
  function rng(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function fft1(re, im, n, inv) {
    for (var i = 1, j = 0; i < n; i++) { var bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { var t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (var len = 2; len <= n; len <<= 1) {
      var ang = 2 * Math.PI / len * (inv ? 1 : -1), wr = Math.cos(ang), wi = Math.sin(ang);
      for (i = 0; i < n; i += len) { var cr = 1, ci = 0; for (var k = 0; k < len / 2; k++) { var a = i + k, b = a + len / 2, xr = re[b] * cr - im[b] * ci, xi = re[b] * ci + im[b] * cr; re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi; var nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr; } }
    }
    if (inv) for (i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
  }
  function fft2(re, im, n, inv) {
    var rr = new Float64Array(n), ii = new Float64Array(n), x, y;
    for (y = 0; y < n; y++) { for (x = 0; x < n; x++) { rr[x] = re[y * n + x]; ii[x] = im[y * n + x]; } fft1(rr, ii, n, inv); for (x = 0; x < n; x++) { re[y * n + x] = rr[x]; im[y * n + x] = ii[x]; } }
    for (x = 0; x < n; x++) { for (y = 0; y < n; y++) { rr[y] = re[y * n + x]; ii[y] = im[y * n + x]; } fft1(rr, ii, n, inv); for (y = 0; y < n; y++) { re[y * n + x] = rr[y]; im[y * n + x] = ii[y]; } }
  }
  // signed frequency index of grid position
  function fq(i, n) { return i < n / 2 ? i : i - n; }
  // a row of labelled canvases
  function canvasRow(container, labels) {
    var row = div('', container); row.style.cssText = 'display:flex;gap:0.75rem;flex-wrap:wrap;justify-content:center;';
    return labels.map(function (l) {
      var cell = div('', row); cell.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:0.25rem;';
      var cv = document.createElement('canvas'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', l); cell.appendChild(cv);
      var cap = div('', cell); cap.style.cssText = 'font-size:0.8rem;color:var(--text-muted,#666);text-align:center;max-width:220px;'; cap.textContent = l;
      return { cv: cv, cap: cap };
    });
  }
  // paint an n×n array (values 0..1) into a canvas of css size sz; map: 'gray' | 'warm'
  function paint(cv, arr, n, sz, map, shift) {
    var off = document.createElement('canvas'); off.width = n; off.height = n;
    var ctx = off.getContext('2d'), img = ctx.createImageData(n, n);
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
      var sx = shift ? (x + n / 2) % n : x, sy = shift ? (y + n / 2) % n : y, v = Math.max(0, Math.min(1, arr[sy * n + sx])), o = 4 * (y * n + x), r, g, b;
      if (map === 'warm') { r = 255 * Math.min(1, v * 1.6); g = 255 * Math.max(0, Math.min(1, v * 1.6 - 0.45)); b = 255 * Math.max(0, v * 2 - 1.2); }
      else if (map === 'mask') { r = 255 * Math.min(1, v * 1.6) * 0.35; g = 30 * v; b = 60 + 60 * v; }
      else { r = g = b = 255 * v; }
      img.data[o] = r; img.data[o + 1] = g; img.data[o + 2] = b; img.data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    var dpr = window.devicePixelRatio || 1; cv.width = Math.round(sz * dpr); cv.height = Math.round(sz * dpr);
    var c2 = cv.getContext('2d'); c2.imageSmoothingEnabled = false; c2.drawImage(off, 0, 0, cv.width, cv.height);
    cv.style.setProperty('width', sz + 'px', 'important'); cv.style.setProperty('height', sz + 'px', 'important');
  }
  function canvasSize(container, k) { var cw = container.clientWidth || 640; return cw < 560 ? Math.floor(Math.min(220, (cw - 16) / 2)) : Math.floor(Math.min(240, (cw - 24 - 12 * (k - 1)) / k)); }

  /* -----------------------------------------------------------------------
     Figure: building a pattern from spatial frequencies
     ----------------------------------------------------------------------- */
  FIG['fig-op11-freq'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var N = 256, OBJ = [
      ['Bars', function (x) { return (x % 64) < 32 ? 1 : 0; }],
      ['A single slit', function (x) { return Math.abs(x - 128) < 16 ? 1 : 0; }],
      ['Two thin lines', function (x) { return Math.abs(x - 110) < 3 || Math.abs(x - 146) < 3 ? 1 : 0; }]
    ];
    var oi = 0, K = 12, F = null, obj = null;
    var svgWrap = div('', container);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS;
    var bs = OBJ.map(function (q, i) { var b = btn(q[0], bwrap); b.addEventListener('click', function () { oi = i; prep(); draw(); }); return b; });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op11-fq-k', label: 'Highest spatial frequency kept', min: 0, max: 64, step: 1, value: K, unit: '', onChange: function (v) { K = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function prep() {
      obj = []; for (var x = 0; x < N; x++) obj.push(OBJ[oi][1](x));
      F = []; for (var k = 0; k <= 64; k++) { var re = 0, im = 0; for (x = 0; x < N; x++) { re += obj[x] * Math.cos(2 * Math.PI * k * x / N); im -= obj[x] * Math.sin(2 * Math.PI * k * x / N); } F.push([re / N, im / N]); }
    }
    function draw() {
      bs.forEach(function (b, i) { b.classList.toggle('active', i === oi); });
      setVal(container, 'op11-fq-k', K + ' cycles');
      var rec = [], x, k;
      for (x = 0; x < N; x++) { var s = F[0][0]; for (k = 1; k <= K; k++) { var ph = 2 * Math.PI * k * x / N; s += 2 * (F[k][0] * Math.cos(ph) - F[k][1] * Math.sin(ph)); } rec.push(s); }
      var c = C(), W0 = svgWrap.clientWidth || container.clientWidth || 640, wide = W0 >= 600, H = wide ? 290 : 470;
      var A = newSVG(svgWrap, container, H, 'A pattern rebuilt from its spatial frequencies, and its spectrum'), W = A.W, svg = A.svg, fs = A.fs;
      var pw = wide ? W * 0.55 : W, L = 40, R = pw - 12;
      for (x = 0; x < N; x++) { var v = Math.max(0, Math.min(1, rec[x])); el('rect', { x: (L + (R - L) * x / N).toFixed(1), y: 22, width: ((R - L) / N + 0.6).toFixed(1), height: 40, fill: 'rgb(' + Math.round(255 * v) + ',' + Math.round(255 * v) + ',' + Math.round(255 * v) + ')' }, svg); }
      txt(svg, (L + R) / 2, 14, 'the rebuilt pattern', { size: fs(10), fill: c.ink2, weight: 600 });
      var o = { L: L, R: R, T: 76, B: wide ? H - 40 : 230, x0: 0, x1: N, y0: -0.25, y1: 1.3, xt: [], yt: [[0, '0'], [1, '1']], xl: 'position across the pattern' };
      var ax = axes(svg, c, fs, o);
      poly(svg, obj.map(function (y, i) { return [i, y]; }), ax.X, ax.Y, { stroke: c.faint, 'stroke-width': 1.4, 'stroke-dasharray': '4 3' });
      poly(svg, rec.map(function (y, i) { return [i, y]; }), ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2 });
      // spectrum
      var o2 = { L: wide ? pw + 40 : 40, R: W - 12, T: wide ? 30 : 290, B: H - 40, x0: -1, x1: 65, y0: 0, y1: 1.05, xt: [[0, '0'], [16, '16'], [32, '32'], [48, '48'], [64, '64']], yt: [[0, '0']], xl: 'spatial frequency (cycles across the pattern)' };
      txt(svg, (o2.L + o2.R) / 2, o2.T - 12, 'the spectrum: strength of each grating', { size: fs(10), fill: c.ink2, weight: 600 });
      var a2 = axes(svg, c, fs, o2), mx = 0;
      for (k = 0; k <= 64; k++) mx = Math.max(mx, Math.hypot(F[k][0], F[k][1]) * (k ? 2 : 1));
      for (k = 0; k <= 64; k++) { var amp = Math.hypot(F[k][0], F[k][1]) * (k ? 2 : 1) / mx; if (amp < 0.005) continue; el('line', { x1: a2.X(k), y1: a2.Y(0), x2: a2.X(k), y2: a2.Y(amp), stroke: k <= K ? BLUE : c.faint, 'stroke-width': 2 }, svg); el('circle', { cx: a2.X(k), cy: a2.Y(amp), r: 2.5, fill: k <= K ? BLUE : c.faint }, svg); }
      el('line', { x1: a2.X(K + 0.5), y1: o2.T, x2: a2.X(K + 0.5), y2: o2.B, stroke: AMBER, 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }, svg);
      var rms = 0; for (x = 0; x < N; x++) rms += Math.pow(rec[x] - obj[x], 2); rms = Math.sqrt(rms / N);
      out.innerHTML = (K === 0 ? 'With only the zero frequency, all that is left is the average brightness. ' : 'Keeping ' + (K === 1 ? 'the lowest frequency' : 'frequencies up to ' + K + ' cycles across') + ' leaves an error of ' + Math.round(rms * 100) + '% (dashed: the original). ') +
        (K > 0 && K < 64 && oi !== 2 ? 'The sharp edges are the last to appear, and the cut-off leaves ripples beside them. ' : '') +
        (oi === 2 ? 'Two thin lines need high frequencies: with too few, they merge into one blob, which is what happens when a lens cannot resolve them.' : oi === 0 ? 'Bars contain only odd harmonics of their basic frequency.' : 'A narrow slit spreads its light over many frequencies: the spectrum is the sin x/x of Part 7.') +
        NOTE + 'Fourier series of a pattern 256 samples wide. Every pattern is a sum of sine-wave gratings; a lens that passes only low spatial frequencies blurs fine detail in just this way.</span>';
    }
    prep(); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the 4f system and spatial filtering
     ----------------------------------------------------------------------- */
  FIG['fig-op11-4f'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var N = 128, oi = 0, fi = 0, rad = 12, timer = null;
    var OBJ = ['Wire mesh', 'Shapes and bars'], FIL = ['No filter', 'Low-pass', 'High-pass', 'Horizontal slit', 'Vertical slit'];
    var svgWrap = div('', container);
    var cells = canvasRow(container, ['object', 'focal plane: the Fourier transform', 'image']);
    var b1 = div('', container); b1.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    var ob = OBJ.map(function (q, i) { var b = btn(q, b1); b.addEventListener('click', function () { oi = i; later(); }); return b; });
    var b2 = div('', container); b2.style.cssText = ROW_CSS;
    var fb = FIL.map(function (q, i) { var b = btn(q, b2); b.addEventListener('click', function () { fi = i; later(); }); return b; });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op11-4f-r', label: 'Size of the filter opening or stop', min: 1, max: 40, step: 1, value: rad, unit: '', onChange: function (v) { rad = v; later(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function later() { clearTimeout(timer); timer = setTimeout(render, 15); }
    function object() {
      var a = new Float64Array(N * N), x, y;
      for (y = 0; y < N; y++) for (x = 0; x < N; x++) {
        var v = 0;
        if (oi === 0) { v = (x % 10 < 2 || y % 10 < 2) ? 1 : 0; if (Math.hypot(x - 64, y - 64) > 52) v = 0; }
        else {
          if (Math.hypot(x - 36, y - 36) < 18) v = 1;
          if (Math.abs(x - 92) < 16 && Math.abs(y - 36) < 16) v = 1;
          if (y > 70 && y < 112) { if (x > 12 && x < 44 && (x - 12) % 8 < 4) v = 1; if (x > 52 && x < 80 && (x - 52) % 4 < 2) v = 1; if (x > 88 && x < 116 && (x - 88) % 3 < 1.5) v = 1; }
        }
        a[y * N + x] = v;
      }
      return a;
    }
    function pass(kx, ky) {
      var r = Math.hypot(kx, ky);
      return fi === 0 ? 1 : fi === 1 ? (r <= rad ? 1 : 0) : fi === 2 ? (r > rad ? 1 : 0) : fi === 3 ? (Math.abs(ky) <= Math.max(0, rad / 8) ? 1 : 0) : (Math.abs(kx) <= Math.max(0, rad / 8) ? 1 : 0);
    }
    function render() {
      ob.forEach(function (b, i) { b.classList.toggle('active', i === oi); });
      fb.forEach(function (b, i) { b.classList.toggle('active', i === fi); });
      setVal(container, 'op11-4f-r', fi >= 3 ? (2 * Math.floor(rad / 8) + 1) + ' px wide' : rad + ' px');
      var o = object(), re = Float64Array.from(o), im = new Float64Array(N * N), k, x, y;
      fft2(re, im, N, false);
      var spec = new Float64Array(N * N), mx = 0;
      for (k = 0; k < N * N; k++) { spec[k] = Math.log(1 + Math.hypot(re[k], im[k])); mx = Math.max(mx, spec[k]); }
      var disp = new Float64Array(N * N);
      for (y = 0; y < N; y++) for (x = 0; x < N; x++) { k = y * N + x; var p = pass(fq(x, N), fq(y, N)); disp[k] = spec[k] / mx * (p ? 1 : 0.18); if (!p) { re[k] = 0; im[k] = 0; } }
      fft2(re, im, N, true);
      var img = new Float64Array(N * N), m2 = 0;
      for (k = 0; k < N * N; k++) { img[k] = re[k] * re[k] + im[k] * im[k]; m2 = Math.max(m2, img[k]); }
      var sc = fi === 2 ? m2 : Math.max(m2, 1e-9);
      for (k = 0; k < N * N; k++) img[k] = Math.sqrt(img[k] / sc);
      var sz = canvasSize(container, 3);
      paint(cells[0].cv, o, N, sz, 'gray', false);
      paint(cells[1].cv, disp, N, sz, 'warm', true);
      paint(cells[2].cv, img, N, sz, 'gray', false);
      drawSchematic();
      var msg = ['Without a filter, the second lens transforms the spectrum back and the image matches the object.',
        'A low-pass filter passes only the light near the axis, the low spatial frequencies: fine detail and sharp edges are lost, as with a lens of small aperture.',
        'A high-pass filter blocks the low frequencies: uniform areas go dark and the edges stand out, a kind of optical edge detection.',
        'A horizontal slit passes only frequencies along the horizontal: patterns that vary from left to right survive, so the vertical lines remain and the horizontal ones vanish.',
        'A vertical slit passes only frequencies along the vertical: the horizontal lines remain and the vertical ones vanish.'][fi];
      out.innerHTML = msg + (oi === 0 && fi >= 3 ? ' This was Porter’s demonstration of Abbe’s theory in 1906.' : '') + (oi === 1 && fi === 1 && rad < 12 ? ' Notice that the finest bars go first.' : '') +
        NOTE + 'Simulation on a 128 × 128 grid with coherent illumination. Focal plane shown on a logarithmic scale; the dimmed regions are blocked. A real 4f system also turns the image upside down; it is shown upright here.</span>';
    }
    function drawSchematic() {
      var c = C(), A = newSVG(svgWrap, container, 84, 'A 4f system: object, lens, filter in the focal plane, lens, image'), W = A.W, svg = A.svg, fs = A.fs;
      var x0 = 30, x1 = W - 30, y = 42, step = (x1 - x0) / 4;
      el('line', { x1: x0, y1: y, x2: x1, y2: y, stroke: c.faint, 'stroke-dasharray': '3 3' }, svg);
      [0, 2, 4].forEach(function (i, j) { var xx = x0 + i * step; el('line', { x1: xx, y1: y - 24, x2: xx, y2: y + 24, stroke: j === 1 ? AMBER : c.ink, 'stroke-width': j === 1 ? 3 : 2 }, svg); txt(svg, xx, y + 38, ['object', 'filter', 'image'][j], { size: fs(9.5), fill: c.ink2 }); });
      [1, 3].forEach(function (i) { var xx = x0 + i * step; el('ellipse', { cx: xx, cy: y, rx: 6, ry: 26, fill: c.raised, stroke: BLUE, 'stroke-width': 1.5 }, svg); txt(svg, xx, y + 38, 'lens', { size: fs(9.5), fill: c.ink2 }); });
      for (var i = 0; i < 4; i++) txt(svg, x0 + (i + 0.5) * step, y - 8, 'f', { size: fs(10), fill: c.muted });
      [-14, 14].forEach(function (h) { poly(svg, [[x0, y + h], [x0 + step, y + h], [x0 + 2 * step, y], [x0 + 3 * step, y - h], [x0 + 4 * step, y - h]], function (q) { return q; }, function (q) { return q; }, { stroke: RED, 'stroke-width': 1, opacity: 0.6 }); });
    }
    render();
    onResize(render);
    onTheme(render);
  };

  /* -----------------------------------------------------------------------
     Figure: Abbe's theory of the microscope
     ----------------------------------------------------------------------- */
  FIG['fig-op11-abbe'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var d = 1.2, NA = 0.5, obl = false, lam = 0.55;
    var svgWrap = div('', container);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS;
    var bA = btn('Light straight on', bwrap), bB = btn('Oblique light', bwrap);
    bA.addEventListener('click', function () { obl = false; draw(); }); bB.addEventListener('click', function () { obl = true; draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op11-ab-d', label: 'Period of the grating (object)', min: 0.3, max: 3, step: 0.01, value: d, unit: 'µm', onChange: function (v) { d = v; draw(); } });
    FIG.slider(ctr, { id: 'op11-ab-n', label: 'Numerical aperture of the objective', min: 0.1, max: 0.95, step: 0.01, value: NA, unit: '', onChange: function (v) { NA = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function cm(m) { return m === 0 ? 0.5 : Math.sin(Math.PI * m / 2) / (Math.PI * m); }
    function draw() {
      bA.classList.toggle('active', !obl); bB.classList.toggle('active', obl);
      var c = C(), W0 = svgWrap.clientWidth || container.clientWidth || 640, wide = W0 >= 600, H = wide ? 280 : 520;
      var A = newSVG(svgWrap, container, H, 'Diffraction orders from a grating entering a microscope objective, and the image they form'), W = A.W, svg = A.svg, fs = A.fs;
      var pw = wide ? W * 0.45 : W, cx = pw / 2, gy = wide ? H - 50 : 230, Rr = Math.min(pw * 0.42, gy - 30);
      var sin0 = obl ? Math.min(0.99, NA) : 0, adm = [], lost = [];
      // acceptance cone
      var aa = Math.asin(NA);
      el('path', { d: 'M' + cx + ',' + gy + ' L' + (cx - Rr * Math.sin(aa)) + ',' + (gy - Rr * Math.cos(aa)) + ' A' + Rr + ',' + Rr + ' 0 0 1 ' + (cx + Rr * Math.sin(aa)) + ',' + (gy - Rr * Math.cos(aa)) + ' Z', fill: BLUE, 'fill-opacity': 0.12, stroke: BLUE, 'stroke-opacity': 0.5 }, svg);
      txt(svg, cx, gy - Rr - 14, 'accepted by the objective', { size: fs(9.5), fill: BLUE });
      el('line', { x1: cx - 40, y1: gy, x2: cx + 40, y2: gy, stroke: c.ink, 'stroke-width': 3, 'stroke-dasharray': '3 2' }, svg);
      txt(svg, cx + 46, gy + 4, 'grating', { anchor: 'start', size: fs(9.5), fill: c.ink2 });
      // incident light
      var ti = Math.asin(sin0);
      arrow(svg, cx - 34 * Math.sin(ti) * 1.2, gy + 34, cx, gy + 2, AMBER, 1.8);
      for (var m = -12; m <= 12; m++) {
        var s = sin0 + m * lam / d; if (Math.abs(s) > 1 || Math.abs(cm(m)) < 1e-6) continue;
        var t = Math.asin(s), ok = Math.abs(s) <= NA + 1e-9, len = Rr * (0.55 + 0.45 * Math.min(1, Math.abs(cm(m)) / 0.5));
        el('line', { x1: cx, y1: gy, x2: cx + len * Math.sin(t), y2: gy - len * Math.cos(t), stroke: ok ? GREEN : c.faint, 'stroke-width': ok ? 2.2 : 1.4, 'stroke-dasharray': ok ? '' : '4 3' }, svg);
        if (Math.abs(m) <= 5) txt(svg, cx + (len + 10) * Math.sin(t), gy - (len + 10) * Math.cos(t) + 4, (m > 0 ? '+' : '') + m, { size: fs(9.5), fill: ok ? GREEN : c.muted });
        (ok ? adm : lost).push(m);
      }
      // image
      var o = { L: wide ? pw + 40 : 40, R: W - 12, T: wide ? 30 : 300, B: H - 40, x0: 0, x1: 3, y0: 0, y1: 1.3, xt: [[0, '0'], [1, '1'], [2, '2'], [3, '3 periods']], yt: [[0, '0'], [1, '1']], xl: 'position across the image' };
      txt(svg, (o.L + o.R) / 2, o.T - 12, 'the image', { size: fs(10), fill: c.ink2, weight: 600 });
      var ax = axes(svg, c, fs, o), P = [], Q = [];
      for (var k = 0; k <= 600; k++) {
        var x = 3 * k / 600, re = 0, im = 0;
        adm.forEach(function (mm) { re += cm(mm) * Math.cos(2 * Math.PI * mm * x); im += cm(mm) * Math.sin(2 * Math.PI * mm * x); });
        P.push([x, re * re + im * im]); var fr = ((x % 1) + 1) % 1; Q.push([x, (fr < 0.25 || fr >= 0.75) ? 1 : 0]);
      }
      poly(svg, Q, ax.X, ax.Y, { stroke: c.faint, 'stroke-width': 1.3, 'stroke-dasharray': '4 3' });
      poly(svg, P, ax.X, ax.Y, { stroke: GREEN, 'stroke-width': 2.2 });
      var lim = obl ? lam / (2 * NA) : lam / NA, res = adm.length >= 2;
      out.innerHTML = 'Orders collected: <strong>' + (adm.length ? adm.map(function (q) { return (q > 0 ? '+' : '') + q; }).join(', ') : 'none') + '</strong>. ' +
        (res ? (adm.length === 2 ? 'Two orders interfere to make a sine-wave image with the right period: the grating is just resolved, though its sharp edges are lost. ' : 'Several orders together rebuild the bars, sharper the more there are. ') : 'With only the undiffracted light, the image is uniform: the grating is <strong>not resolved</strong>, however much it is magnified. ') +
        'The finest period this objective can resolve is λ/NA = ' + (lam / NA).toFixed(2) + ' µm with light straight on, or λ/(2NA) = ' + (lam / (2 * NA)).toFixed(2) + ' µm with oblique light.' +
        NOTE + 'Grating of equal bars and gaps, light of 550 nm, coherent illumination. Even orders of such a grating are missing. Current limit: ' + lim.toFixed(2) + ' µm.</span>';
      setVal(container, 'op11-ab-d', d.toFixed(2) + ' µm'); setVal(container, 'op11-ab-n', NA.toFixed(2));
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: seeing transparent cells: phase contrast
     ----------------------------------------------------------------------- */
  FIG['fig-op11-phase'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var N = 128, phi0 = 0.15, timer = null;
    var cells = canvasRow(container, ['bright field', 'phase contrast', 'dark field']);
    var svgWrap = div('', container); svgWrap.style.marginTop = '0.5rem';
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op11-ph-p', label: 'Phase delay of the cells', min: 0.02, max: 1.2, step: 0.01, value: phi0, unit: 'rad', onChange: function (v) { phi0 = v; later(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    var shape = (function () {
      var r = rng(5), a = new Float64Array(N * N), blobs = [];
      for (var i = 0; i < 6; i++) blobs.push([18 + r() * 92, 18 + r() * 92, 10 + r() * 9, 7 + r() * 7, r() * Math.PI]);
      for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
        var v = 0;
        blobs.forEach(function (b) { var dx = x - b[0], dy = y - b[1], u = (dx * Math.cos(b[4]) + dy * Math.sin(b[4])) / b[2], w = (-dx * Math.sin(b[4]) + dy * Math.cos(b[4])) / b[3], q = u * u + w * w; if (q < 1) { v = Math.max(v, 1); if (u * u * 9 + w * w * 9 < 1.2) v = 1.7; } });
        a[y * N + x] = v;
      }
      // soften edges slightly
      var b2 = new Float64Array(N * N);
      for (y = 0; y < N; y++) for (x = 0; x < N; x++) { var s = 0; for (var j = -1; j <= 1; j++) for (var k = -1; k <= 1; k++) s += a[((y + j + N) % N) * N + (x + k + N) % N]; b2[y * N + x] = s / 9; }
      return b2;
    })();
    function later() { clearTimeout(timer); timer = setTimeout(render, 15); }
    function render() {
      setVal(container, 'op11-ph-p', phi0.toFixed(2) + ' rad');
      var re = new Float64Array(N * N), im = new Float64Array(N * N), k;
      for (k = 0; k < N * N; k++) { re[k] = Math.cos(phi0 * shape[k]); im[k] = Math.sin(phi0 * shape[k]); }
      fft2(re, im, N, false);
      var NAr = 40; // objective aperture in frequency pixels
      for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) if (Math.hypot(fq(x, N), fq(y, N)) > NAr) { re[y * N + x] = 0; im[y * N + x] = 0; }
      function image(mod) {
        var r2 = Float64Array.from(re), i2 = Float64Array.from(im); mod(r2, i2); fft2(r2, i2, N, true);
        var I = new Float64Array(N * N); for (var q = 0; q < N * N; q++) I[q] = r2[q] * r2[q] + i2[q] * i2[q]; return I;
      }
      var bf = image(function () {});
      // Zernike plate: the undiffracted light is shifted by a quarter cycle and dimmed to 70% amplitude
      var AT = 0.7;
      var pc = image(function (r2, i2) { var a = r2[0], b = i2[0]; r2[0] = AT * b; i2[0] = -AT * a; });
      var df = image(function (r2, i2) { r2[0] = 0; i2[0] = 0; });
      var mdf = 0, bg = 0, nb = 0; for (k = 0; k < N * N; k++) { mdf = Math.max(mdf, df[k]); if (shape[k] === 0) { bg += pc[k]; nb++; } }
      bg /= nb;
      var sz = canvasSize(container, 3);
      paint(cells[0].cv, bf.map(function (v) { return v / 2; }), N, sz, 'gray');
      paint(cells[1].cv, pc.map(function (v) { return v / bg / 2; }), N, sz, 'gray');
      paint(cells[2].cv, df.map(function (v) { return Math.sqrt(v / Math.max(mdf, 1e-9)); }), N, sz, 'gray');
      // profile through the row that crosses most cell material
      var row = 0, best = 0; for (y = 0; y < N; y++) { var s = 0; for (x = 0; x < N; x++) s += shape[y * N + x]; if (s > best) { best = s; row = y; } }
      var c = C(), A = newSVG(svgWrap, container, 200, 'Brightness along one line through the three images'), W = A.W, svg = A.svg, fs = A.fs;
      var o = { L: 40, R: W - 12, T: 26, B: 168, x0: 0, x1: N, y0: 0, y1: 2, xt: [], yt: [[0, '0'], [1, '1'], [2, '2']], xl: 'position along one line through the cells' };
      txt(svg, (o.L + o.R) / 2, 12, 'brightness along one line (1 = background)', { size: fs(10), fill: c.ink2, weight: 600 });
      var ax = axes(svg, c, fs, o);
      function pl(arr, col, sc) { var P = []; for (var xx = 0; xx < N; xx++) P.push([xx, Math.min(2, arr[row * N + xx] * sc)]); poly(svg, P, ax.X, ax.Y, { stroke: col, 'stroke-width': 1.8 }); }
      pl(df, AMBER, 1 / Math.max(mdf, 1e-9)); pl(bf, c.ink2, 1); pl(pc, PURPLE, 1 / bg);
      var nw = W < 500, lg = [[c.ink2, nw ? 'bright' : 'bright field'], [PURPLE, nw ? 'phase' : 'phase contrast'], [AMBER, nw ? 'dark (scaled)' : 'dark field (scaled)']], lx = o.L + 8;
      lg.forEach(function (q) { el('line', { x1: lx, y1: o.T + 4, x2: lx + 16, y2: o.T + 4, stroke: q[0], 'stroke-width': 2.5 }, svg); txt(svg, lx + 20, o.T + 8, q[1], { anchor: 'start', size: fs(9), fill: c.ink2 }); lx += 28 + q[1].length * fs(9) * 0.5; });
      var cbf = 0; for (x = 0; x < N; x++) cbf = Math.max(cbf, Math.abs(bf[row * N + x] - 1));
      out.innerHTML = 'In bright field the cells, which only delay the light, are almost invisible: brightness along this line varies by ' + (cbf < 0.01 ? 'less than 1%' : 'only ' + Math.round(cbf * 100) + '%, at their edges') + '. Phase contrast turns the delay into brightness: ' + (phi0 < 0.3 ? 'the cells and their nuclei appear dark against a grey background, with contrast in proportion to the delay.' : 'for such large delays the rule “darker means thicker” breaks down: the nuclei turn bright again.') + ' Dark field shows only the light the cells scatter, so they glow on black.' +
        NOTE + 'Simulation: transparent cells delay light by up to ' + (phi0 * 1.7).toFixed(2) + ' rad at their nuclei. Objective aperture limited; the phase plate shifts the undiffracted light by a quarter cycle and lets about half its intensity through. The dark-field image is scaled to its own brightness.</span>';
    }
    render();
    onResize(render);
    onTheme(render);
  };

  /* -----------------------------------------------------------------------
     Figure: recording and reconstructing a hologram
     ----------------------------------------------------------------------- */
  FIG['fig-op11-holo'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var N = 128, car = 40, timer = null;
    var cells = canvasRow(container, ['object', 'hologram (close-up of the fringes)', 'reconstruction']);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    var bA = btn('In-line (Gabor)', bwrap), bB = btn('Off-axis (Leith and Upatnieks)', bwrap);
    bA.addEventListener('click', function () { car = 0; var e = container.querySelector('#op11-ho-c'); if (e) e.value = 0; later(); });
    bB.addEventListener('click', function () { car = 40; var e = container.querySelector('#op11-ho-c'); if (e) e.value = 40; later(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op11-ho-c', label: 'Angle of the reference beam', min: 0, max: 56, step: 1, value: car, unit: '', onChange: function (v) { car = v; later(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    var obj = (function () {
      var r = rng(3), re = new Float64Array(N * N), im = new Float64Array(N * N), amp = new Float64Array(N * N);
      for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
        var dx = fq(x, N), dy = fq(y, N), rr = Math.hypot(dx, dy), v = 0;
        if (rr > 8 && rr < 11) v = 1;
        if (Math.abs(dx) < 2 && dy > -6 && dy < 13) v = 1;
        if (Math.abs(dy - 12) < 2 && Math.abs(dx) < 8) v = 1;
        if (v) { var ph = 2 * Math.PI * r(); re[y * N + x] = Math.cos(ph); im[y * N + x] = Math.sin(ph); amp[y * N + x] = 1; }
      }
      return { re: re, im: im, amp: amp };
    })();
    var O = (function () { var re = Float64Array.from(obj.re), im = Float64Array.from(obj.im); fft2(re, im, N, false); return { re: re, im: im }; })();
    function later() { clearTimeout(timer); timer = setTimeout(render, 15); }
    function render() {
      bA.classList.toggle('active', car === 0); bB.classList.toggle('active', car === 40);
      setVal(container, 'op11-ho-c', car === 0 ? 'along the axis' : car + ' fringes across');
      var k, x, y, ms = 0; for (k = 0; k < N * N; k++) ms += O.re[k] * O.re[k] + O.im[k] * O.im[k]; ms /= N * N;
      var Ra = Math.sqrt(ms) * 1.5, H = new Float64Array(N * N), mh = 0;
      for (y = 0; y < N; y++) for (x = 0; x < N; x++) {
        k = y * N + x; var ph = 2 * Math.PI * car * x / N, rr = O.re[k] + Ra * Math.cos(ph), ii = O.im[k] + Ra * Math.sin(ph);
        H[k] = rr * rr + ii * ii; mh = Math.max(mh, H[k]);
      }
      // close-up of the central part of the hologram, magnified 4 times
      var zoom = new Float64Array(N * N), mz = 0;
      for (y = 0; y < N; y++) for (x = 0; x < N; x++) { var v = H[(48 + (y >> 2)) * N + 48 + (x >> 2)]; zoom[y * N + x] = v; mz = Math.max(mz, v); }
      for (k = 0; k < N * N; k++) zoom[k] = Math.sqrt(zoom[k] / mz);
      var re = Float64Array.from(H), im = new Float64Array(N * N);
      fft2(re, im, N, true);
      var rec = new Float64Array(N * N), mr = 0;
      // remove the bright point at the centre (the undiffracted reference light) for display
      re[0] = 0; im[0] = 0;
      for (k = 0; k < N * N; k++) { rec[k] = re[k] * re[k] + im[k] * im[k]; }
      var sorted = Array.from(rec).sort(function (a, b) { return b - a; }); mr = sorted[60] || 1;
      for (k = 0; k < N * N; k++) rec[k] = Math.sqrt(Math.min(1, rec[k] / mr));
      var sz = canvasSize(container, 3);
      paint(cells[0].cv, obj.amp, N, sz, 'gray', true);
      paint(cells[1].cv, zoom, N, sz, 'gray');
      paint(cells[2].cv, rec, N, sz, 'gray', true);
      var sep = car >= 36 ? 2 : car >= 20 ? 1 : 0;
      out.innerHTML = (car === 0 ? 'In Gabor’s in-line hologram, the reference light travels along the same axis as the object’s light. The reconstruction contains the image, its out-of-focus <strong>twin</strong> and the light scattered within the object itself, all on top of one another.' :
        sep === 2 ? 'With the reference beam tilted, the hologram becomes a fine grating whose fringes carry the object’s light. In reconstruction it diffracts the image to one side and its twin, upside down, to the other, both clear of the central glow.' :
          sep === 1 ? 'The tilt separates the image from its twin, but they still overlap the central glow made by the object light interfering with itself. A steeper reference beam is needed.' :
            'A slight tilt is not enough: the images still overlap the central glow.') +
        NOTE + 'Simulation of a Fourier hologram on a 128 × 128 grid. The object scatters light with random phases, like a rough surface. The images must lie more than 1.5 object widths from the centre to clear the glow, here about 36 fringes across. The bright undiffracted light at the very centre is not shown.</span>';
    }
    render();
    onResize(render);
    onTheme(render);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-op11'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'A spatial frequency measures…', options: ['How fast light oscillates in time', 'How many cycles of a pattern fit into a given distance', 'The colour of light', 'The speed of light in glass'], answer: 1, explanation: 'Measured in cycles per millimetre, or line pairs per millimetre.' },
      { question: 'In the back focal plane of a lens lit by coherent light, the field is…', options: ['An image of the object', 'The Fourier transform of the field leaving the object', 'Uniform', 'Always dark'], answer: 1, explanation: 'Each spatial frequency of the object is focused to its own point.' },
      { question: 'According to Abbe, a grating of period d is resolved by a microscope (light straight on) only if…', options: ['It is bright enough', 'At least the first diffraction order enters the objective, so d > λ/NA', 'The magnification is high enough', 'The eyepiece is good enough'], answer: 1, explanation: 'Without a diffracted order to interfere with the direct light, there are no fringes to form an image.' },
      { question: 'Oblique illumination improves resolution because…', options: ['It is brighter', 'It lets the direct light and one diffracted order enter opposite edges of the aperture', 'It removes aberrations', 'It changes the wavelength'], answer: 1, explanation: 'The limit becomes λ/(2NA).' },
      { question: 'Blocking the centre of the Fourier plane (high-pass filtering) makes the image show…', options: ['Only the average brightness', 'Edges and fine detail', 'A blurred version', 'Nothing'], answer: 1, explanation: 'Uniform areas carry low frequencies; edges carry high ones.' },
      { question: 'Porter’s experiment with a wire mesh and a slit in the focal plane showed that…', options: ['Lenses add detail', 'Removing parts of the diffraction pattern removes the corresponding features from the image', 'The mesh disappears entirely', 'Images do not depend on diffraction'], answer: 1, explanation: 'A horizontal slit leaves only the vertical wires, and vice versa.' },
      { question: 'Transparent cells are hard to see in an ordinary microscope because…', options: ['They are too small', 'They change the phase of light but hardly its brightness', 'They absorb all light', 'They are moving'], answer: 1, explanation: 'Our eyes and cameras respond only to intensity.' },
      { question: 'Zernike’s phase-contrast microscope works by…', options: ['Staining the cells', 'Shifting the phase of the undiffracted light by a quarter cycle so it interferes with the diffracted light', 'Using ultraviolet light', 'Using electrons'], answer: 1, explanation: 'Phase differences become brightness differences.' },
      { question: 'A hologram records…', options: ['Only the brightness of an object', 'The interference of the object’s light with a reference beam, capturing amplitude and phase', 'A stereo pair of photographs', 'Only the colour'], answer: 1, explanation: 'Re-illuminating it with the reference beam recreates the object’s wave.' },
      { question: 'Leith and Upatnieks improved on Gabor’s holograms by…', options: ['Using electrons', 'Tilting the reference beam so the image, its twin and the undiffracted light separate', 'Using white light only', 'Making them smaller'], answer: 1, explanation: 'Together with the laser, this made clear three-dimensional holograms possible.' }
    ]);
  };
})();
