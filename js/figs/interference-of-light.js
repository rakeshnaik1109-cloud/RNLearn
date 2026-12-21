/* ==========================================================================
   RNLearn — Interference (Rays and Waves, Part 6)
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
  var OP_PART = 6;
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
    { name: 'Colours of thin plates', color: '#d97706' },
    { name: 'Interferometers', color: '#0e7490' },
    { name: 'Coatings and precision', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1665', icon: '🫧', era: 0, sec: 4, title: 'Colours of thin plates', text: 'In Micrographia, Robert Hooke describes the colours of thin flakes of mica and soap bubbles, and links them to the thickness of the film.' },
    { year: '1704', icon: '⭕', era: 0, sec: 5, title: 'Newton’s rings', text: 'Newton’s Opticks reports careful measurements of coloured rings between a lens and a flat plate. He explained them with “fits” of easy reflection and transmission.' },
    { year: '1803', icon: '〰️', era: 0, sec: 3, title: 'Young’s fringes', text: 'Thomas Young splits a beam of sunlight with a thin card and sees bright and dark fringes, explaining them as interference of two waves. He reports it to the Royal Society in November 1803.' },
    { year: '1881', icon: '➕', era: 1, sec: 6, title: 'Michelson’s interferometer', text: 'Albert Michelson builds an interferometer in Berlin and Potsdam to look for the Earth’s motion through the ether.' },
    { year: '1887', icon: '🚫', era: 1, sec: 6, title: 'No ether wind', text: 'Michelson and Morley repeat the experiment with far greater sensitivity and find no shift of the fringes.' },
    { year: '1893', icon: '📏', era: 1, sec: 6, title: 'The metre in wavelengths', text: 'Michelson and Benoît measure the standard metre in Paris as 1,553,163.5 wavelengths of the red cadmium line.' },
    { year: '1899', icon: '🪞', era: 1, sec: 7, title: 'Fabry and Pérot', text: 'Charles Fabry and Alfred Pérot describe an interferometer of two parallel silvered plates, giving extremely sharp fringes.' },
    { year: '1935', icon: '🔍', era: 2, sec: 4, title: 'Anti-reflection coating', text: 'Alexander Smakula at Zeiss patents a thin coating that suppresses reflections from lenses. It is kept a military secret for several years.' },
    { year: '1960', icon: '🌐', era: 2, sec: 6, title: 'A metre of light', text: 'The metre is redefined as a number of wavelengths of an orange line of krypton-86. Since 1983 it has been defined by the speed of light.' },
    { year: '2015', icon: '🌀', era: 2, sec: 6, title: 'Gravitational waves', text: 'The two LIGO interferometers, with arms 4 km long, detect a passing gravitational wave that changed their arm lengths by far less than the width of a proton.' }
  ];
  FIG['fig-op6-timeline'] = function (figEl) {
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
     Colour of a spectrum: CIE 1931 colour matching functions (multi-lobe fit of
     Wyman, Sloan and Shirley 2013), equal-energy illuminant, sRGB output
     ----------------------------------------------------------------------- */
  function gl(x, m, s1, s2) { var t = (x - m) / (x < m ? s1 : s2); return Math.exp(-0.5 * t * t); }
  function cmf(l) {
    return [1.056 * gl(l, 599.8, 37.9, 31.0) + 0.362 * gl(l, 442.0, 16.0, 26.7) - 0.065 * gl(l, 501.1, 20.4, 26.2),
            0.821 * gl(l, 568.8, 46.9, 40.5) + 0.286 * gl(l, 530.9, 16.3, 31.1),
            1.217 * gl(l, 437.0, 11.8, 36.0) + 0.681 * gl(l, 459.0, 26.0, 13.8)];
  }
  var CMF = []; for (var lq = 380; lq <= 730; lq += 5) CMF.push([lq, cmf(lq)]);
  var YW = CMF.reduce(function (s, p) { return s + p[1][1]; }, 0);
  function specColour(R, gain) {     // R(lambda) in 0..1; returns css rgb
    var X = 0, Y = 0, Z = 0;
    CMF.forEach(function (p) { var r = R(p[0]); X += r * p[1][0]; Y += r * p[1][1]; Z += r * p[1][2]; });
    X *= (gain || 1) / YW; Y *= (gain || 1) / YW; Z *= (gain || 1) / YW;
    var rl = 3.2406 * X - 1.5372 * Y - 0.4986 * Z, gl2 = -0.9689 * X + 1.8758 * Y + 0.0415 * Z, bl = 0.0557 * X - 0.2040 * Y + 1.0570 * Z;
    var m = Math.min(rl, gl2, bl); if (m < 0) { rl -= m; gl2 -= m; bl -= m; }   // desaturate out-of-gamut colours
    var mx = Math.max(rl, gl2, bl, 1); rl /= mx; gl2 /= mx; bl /= mx;
    function gm(v) { v = Math.max(0, Math.min(1, v)); return Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055)); }
    return 'rgb(' + gm(rl) + ',' + gm(gl2) + ',' + gm(bl) + ')';
  }
  function colourArr(R, gain) { var s = specColour(R, gain).match(/\d+/g); return [+s[0], +s[1], +s[2]]; }
  /* draw an offscreen image into a canvas that fills the width of wrap */
  function blitCanvas(cv, wrap, container, off, maxH) {
    var Wc = Math.max(260, Math.round(wrap.clientWidth || container.clientWidth || 600)), Hc = Math.round(Wc * off.height / off.width), dpr = window.devicePixelRatio || 1;
    if (Hc > maxH) { Hc = maxH; Wc = Math.round(Hc * off.width / off.height); }
    cv.width = Math.round(Wc * dpr); cv.height = Math.round(Hc * dpr);
    var x = cv.getContext('2d'); x.imageSmoothingEnabled = true; x.drawImage(off, 0, 0, cv.width, cv.height);
    cv.style.setProperty('width', Wc + 'px', 'important'); cv.style.setProperty('height', Hc + 'px', 'important');
  }

  /* -----------------------------------------------------------------------
     Figure: Young's two slits
     ----------------------------------------------------------------------- */
  FIG['fig-op6-young'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var d = 0.5, a = 0.08, lam = 600, white = false, Lm = 1;
    var svgWrap = div('', container);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS;
    var bs = ['One colour', 'White light'].map(function (l, i) { var b = btn(l, bwrap); b.addEventListener('click', function () { white = i === 1; draw(); }); return b; });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op6-yg-d', label: 'Slit separation', min: 0.1, max: 1.5, step: 0.05, value: d, unit: 'mm', onChange: function (v) { d = v; draw(); } });
    FIG.slider(ctr, { id: 'op6-yg-a', label: 'Width of each slit', min: 0.02, max: 0.2, step: 0.01, value: a, unit: 'mm', onChange: function (v) { a = v; draw(); } });
    FIG.slider(ctr, { id: 'op6-yg-l', label: 'Wavelength', min: 400, max: 700, step: 5, value: lam, unit: 'nm', onChange: function (v) { lam = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function I1(y, l) { var u = Math.PI * a * y / (l * 1e-6 * Lm * 1000), s = Math.abs(u) < 1e-9 ? 1 : Math.sin(u) / u, c = Math.cos(Math.PI * d * y / (l * 1e-6 * Lm * 1000)); return s * s * c * c; }
    function draw() {
      bs.forEach(function (b, i) { b.classList.toggle('active', (i === 1) === white); });
      var c = C(), A = newSVG(svgWrap, container, 250, 'Interference pattern of two slits on a screen'), W = A.W, svg = A.svg, fs = A.fs;
      var Y0 = 12, L = 46, R = W - 14, ymm = 6, N = Math.min(500, Math.round(R - L));
      function X(y) { return L + (y + ymm) / (2 * ymm) * (R - L); }
      // colour strip (what the screen looks like)
      for (var k = 0; k < N; k++) {
        var y = -ymm + 2 * ymm * (k + 0.5) / N, col;
        if (white) col = specColour(function (l) { return I1(y, l); }, 1.6);
        else { var v = I1(y, lam), rgb = wlRGB(lam).match(/\d+/g); col = 'rgb(' + Math.round(rgb[0] * v) + ',' + Math.round(rgb[1] * v) + ',' + Math.round(rgb[2] * v) + ')'; }
        el('rect', { x: (L + (R - L) * k / N).toFixed(1), y: Y0, width: ((R - L) / N + 0.6).toFixed(1), height: 60, fill: col }, svg);
      }
      txt(svg, L - 6, Y0 + 34, 'screen', { anchor: 'end', size: fs(9.5), fill: c.muted });
      var o = { L: L, R: R, T: 92, B: 210, x0: -ymm, x1: ymm, y0: 0, y1: 1.05, xt: [[-6, '−6'], [-4, '−4'], [-2, '−2'], [0, '0'], [2, '2'], [4, '4'], [6, '6 mm']], yt: [[0, '0'], [0.5, '0.5'], [1, '1']], xl: 'position on the screen (mm)' };
      var ax = axes(svg, c, fs, o), P = [], Pe = [];
      for (k = 0; k <= 600; k++) {
        y = -ymm + 2 * ymm * k / 600;
        var v2 = white ? (function () { var s = 0, n = 0; for (var l = 400; l <= 700; l += 10) { s += I1(y, l); n++; } return s / n; })() : I1(y, lam);
        P.push([y, v2]);
        var u = Math.PI * a * y / (lam * 1e-6 * 1000), s = Math.abs(u) < 1e-9 ? 1 : Math.sin(u) / u; Pe.push([y, s * s]);
      }
      if (!white) poly(svg, Pe, ax.X, ax.Y, { stroke: c.faint, 'stroke-dasharray': '4 3', 'stroke-width': 1.2 });
      poly(svg, P, ax.X, ax.Y, { stroke: white ? c.ink : wlRGB(lam), 'stroke-width': 2.2 });
      var dy = lam * 1e-6 * Lm * 1000 / d;
      out.innerHTML = (white ? 'With white light each colour makes fringes of a different spacing. They agree only at the centre, which is white; a few coloured fringes appear on either side, then the colours blur into an even white.' :
        'Bright fringes are spaced by <strong>λL/d = ' + dy.toFixed(2) + ' mm</strong>. Halve the slit separation and the fringes spread twice as far apart; use redder light and they spread too. The dashed curve is the pattern of one slit alone, which sets the overall envelope.') +
        NOTE + 'Screen ' + Lm + ' m from the slits. Intensity normalised to 1 at the centre. Colours of the white-light pattern computed from the CIE colour-matching functions.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: thin films, soap bubbles and coatings
     ----------------------------------------------------------------------- */
  FIG['fig-op6-film'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var PRE = [['Soap film in air', 1.33, 1.0, 400, 1500], ['Oil on water', 1.47, 1.33, 400, 1500], ['Coating on glass', 1.38, 1.52, 100, 400]];
    var p = 0, t = 300;
    var svgWrap = div('', container);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS;
    var bs = PRE.map(function (q, i) { var b = btn(q[0], bwrap); b.addEventListener('click', function () { p = i; t = i === 2 ? 100 : 300; var e = container.querySelector('#op6-fm-t'); if (e) { e.max = PRE[i][4]; e.value = t; } draw(); }); return b; });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op6-fm-t', label: 'Film thickness', min: 0, max: 1500, step: 5, value: t, unit: 'nm', onChange: function (v) { t = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function refl(n1, ns, tt, l) {
      var r1 = (1 - n1) / (1 + n1), r2 = (n1 - ns) / (n1 + ns), dd = 4 * Math.PI * n1 * tt / l, cr = Math.cos(dd), sr = Math.sin(dd);
      var nr = r1 + r2 * cr, ni = r2 * sr, dr = 1 + r1 * r2 * cr, di = r1 * r2 * sr;
      return (nr * nr + ni * ni) / (dr * dr + di * di);
    }
    function draw() {
      bs.forEach(function (b, i) { b.classList.toggle('active', i === p); });
      var n1 = PRE[p][1], ns = PRE[p][2], tmax = PRE[p][4];
      setVal(container, 'op6-fm-t', t + ' nm');
      var c = C(), W0 = svgWrap.clientWidth || container.clientWidth || 640, wide = W0 >= 600, H = wide ? 270 : 420;
      var A = newSVG(svgWrap, container, H, 'Reflected colour of a thin film against thickness, and its reflection spectrum'), W = A.W, svg = A.svg, fs = A.fs;
      // strip: colour vs thickness
      var L = 46, R = W - 14, N = 240, gain = p === 2 ? 12 : 4;
      for (var k = 0; k < N; k++) {
        var tk = tmax * (k + 0.5) / N;
        el('rect', { x: (L + (R - L) * k / N).toFixed(1), y: 10, width: ((R - L) / N + 0.6).toFixed(1), height: 42, fill: specColour(function (l) { return refl(n1, ns, tk, l); }, gain) }, svg);
      }
      var xt = L + (R - L) * t / tmax;
      el('polygon', { points: [xt - 6, 62, xt + 6, 62, xt, 53].join(','), fill: c.ink }, svg);
      txt(svg, L, 76, '0', { size: fs(9.5), fill: c.muted }); txt(svg, R, 76, tmax + ' nm', { anchor: 'end', size: fs(9.5), fill: c.muted });
      txt(svg, (L + R) / 2, 76, 'reflected colour against film thickness' + (gain > 1 ? ' (brightened ×' + gain + ')' : ''), { size: fs(9.5), fill: c.muted });
      // spectrum
      var pw = wide ? W * 0.68 : W, top = 96, bot = H - 40, Rmax = p === 2 ? 0.06 : (p === 1 ? 0.1 : 0.2);
      var o = { L: L, R: pw - 14, T: top, B: bot, x0: 380, x1: 730, y0: 0, y1: Rmax, xt: [[400, '400'], [500, '500'], [600, '600'], [700, '700 nm']], yt: [[0, '0'], [Rmax / 2, (Rmax * 50).toFixed(0) + '%'], [Rmax, (Rmax * 100).toFixed(0) + '%']], xl: 'wavelength', yl: 'reflectance' };
      var ax = axes(svg, c, fs, o), P = [], P0 = [];
      for (var l = 380; l <= 730; l += 2) { P.push([l, refl(n1, ns, t, l)]); P0.push([l, refl(1, ns, 0, l)]); }
      for (l = 390; l < 730; l += 10) el('rect', { x: ax.X(l), y: bot + 1, width: ax.X(l + 10) - ax.X(l) + 0.5, height: 4, fill: wlRGB(l + 5) }, svg);
      if (p === 2) poly(svg, P0, ax.X, ax.Y, { stroke: c.faint, 'stroke-dasharray': '5 4', 'stroke-width': 1.4 });
      poly(svg, P, ax.X, ax.Y, { stroke: AMBER, 'stroke-width': 2.4 });
      var sw = wide ? [pw + 10, top + 10, W - pw - 24, bot - top - 20] : [0, 0, 0, 0];
      if (wide) {
        el('rect', { x: sw[0], y: sw[1], width: sw[2], height: sw[3], rx: 8, fill: specColour(function (l) { return refl(n1, ns, t, l); }, gain), stroke: c.border }, svg);
        txt(svg, sw[0] + sw[2] / 2, sw[1] + sw[3] + 15, 'colour seen', { size: fs(9.5), fill: c.muted });
      }
      var Ra = 0, Rb = 0, nn = 0; for (l = 450; l <= 650; l += 5) { Ra += refl(n1, ns, t, l); Rb += refl(1, ns, 0, l); nn++; }
      var msg = p === 0 ? (t < 30 ? 'The film is far thinner than a wavelength. Light reflected from the back surface returns almost in step, but reflection at the front (from air onto water) flips it by half a cycle, so the two cancel: the film looks <strong>black</strong>, as soap bubbles do just before they burst.' : 'The two reflections, from the front and back of the film, interfere. Some colours cancel and others reinforce, so the film shows a colour that depends on its thickness. Thicker films cycle through fainter, repeating colours, then fade to white.')
        : p === 1 ? 'A film of oil on a puddle. Again the colours come from the two reflections interfering, and they change as the oil spreads and thins.'
        : 'A coating of magnesium fluoride on glass. At about ' + Math.round(550 / (4 * 1.38)) + ' nm thick (a quarter of a wavelength of green light inside it), the reflections from its two surfaces cancel in the middle of the spectrum. Average reflectance across the visible: <strong>' + (Ra / nn * 100).toFixed(1) + '%</strong>, against ' + (Rb / nn * 100).toFixed(1) + '% for bare glass (dashed).';
      out.innerHTML = msg + NOTE + 'Exact reflectance of a single film at normal incidence, including multiple reflections. Film index ' + n1 + ' on a material of index ' + ns + '. Colours for white light, computed from the CIE colour-matching functions.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Newton's rings
     ----------------------------------------------------------------------- */
  FIG['fig-op6-rings'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Rl = 2, lam = 589, white = false, h0 = 0, timer = null;
    var wrap = div('', container);
    var cv = document.createElement('canvas'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Newton’s rings seen in reflected light'); wrap.appendChild(cv);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS + 'margin-top:0.6rem;';
    var bs = ['One colour', 'White light'].map(function (l, i) { var b = btn(l, bwrap); b.addEventListener('click', function () { white = i === 1; render(); }); return b; });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op6-nr-r', label: 'Radius of curvature of the lens', min: 0.5, max: 10, step: 0.1, value: Rl, unit: 'm', onChange: function (v) { Rl = v; later(); } });
    FIG.slider(ctr, { id: 'op6-nr-l', label: 'Wavelength', min: 400, max: 700, step: 5, value: lam, unit: 'nm', onChange: function (v) { lam = v; later(); } });
    FIG.slider(ctr, { id: 'op6-nr-h', label: 'Lift the lens', min: 0, max: 1000, step: 10, value: h0, unit: 'nm', onChange: function (v) { h0 = v; later(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function later() { clearTimeout(timer); timer = setTimeout(render, 20); }
    function render() {
      bs.forEach(function (b, i) { b.classList.toggle('active', (i === 1) === white); });
      var S = 300, rmax = 3, off = document.createElement('canvas'); off.width = S; off.height = S;
      var ctx = off.getContext('2d'), img = ctx.createImageData(S, S), table = [], NT = 1200, tmax = h0 + rmax * rmax * 2 / (2 * Rl * 1000) * 1e6;
      // lookup of colour against air-gap thickness (nm)
      var rgbL = wlRGB(lam).match(/\d+/g).map(Number);
      for (var k = 0; k <= NT; k++) {
        var tt = tmax * k / NT;
        if (white) table.push(colourArr(function (l) { var s = Math.sin(2 * Math.PI * tt / l); return s * s; }, 1.4));
        else { var s = Math.sin(2 * Math.PI * tt / lam), v = s * s; table.push([rgbL[0] * v, rgbL[1] * v, rgbL[2] * v]); }
      }
      for (var iy = 0; iy < S; iy++) for (var ix = 0; ix < S; ix++) {
        var x = (ix + 0.5) / S * 2 * rmax - rmax, y = (iy + 0.5) / S * 2 * rmax - rmax, r2 = x * x + y * y;
        var gap = h0 + r2 / (2 * Rl * 1000) * 1e6, q = table[Math.min(NT, Math.round(gap / tmax * NT))], o = 4 * (iy * S + ix);
        img.data[o] = q[0]; img.data[o + 1] = q[1]; img.data[o + 2] = q[2]; img.data[o + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
      blitCanvas(cv, wrap, container, off, 340);
      var r1 = Math.sqrt(lam * 1e-9 * Rl) * 1000, r10 = Math.sqrt(10 * lam * 1e-9 * Rl) * 1000;
      out.innerHTML = (white ? 'In white light only the first few rings are coloured; further out, the rings of different colours overlap and wash out to white. ' : 'Dark rings appear where the air gap is a whole number of half-wavelengths thick. With the lens touching, the first dark ring has radius √(λR) = <strong>' + r1.toFixed(2) + ' mm</strong> and the tenth ' + r10.toFixed(2) + ' mm: the rings crowd together outwards. ') +
        (h0 > 0 ? 'Lifting the lens by ' + h0 + ' nm makes the rings shrink inwards and vanish at the centre, one ring for every half-wavelength of lift. ' : 'The centre, where lens and plate touch, is <strong>dark</strong>: the reflection from the plate is flipped by half a cycle. ') +
        NOTE + 'Seen from above in reflected light. The view is 6 mm across. Two-beam interference: reflections from the curved underside of the lens and from the flat plate below it.</span>';
    }
    render();
    onResize(render);
  };

  /* -----------------------------------------------------------------------
     Figure: the Michelson interferometer
     ----------------------------------------------------------------------- */
  FIG['fig-op6-mich'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var dz = 0, src = 0;
    var SRC = [['Red laser (633 nm)', 633], ['White light', 0], ['Green LED (530 nm, 30 nm wide)', 530]];
    var svgWrap = div('', container);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS;
    var bs = SRC.map(function (s, i) { var b = btn(s[0], bwrap); b.addEventListener('click', function () { src = i; draw(); }); return b; });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op6-mi-z', label: 'Move mirror 2', min: -3000, max: 3000, step: 5, value: dz, unit: 'nm', onChange: function (v) { dz = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function spec(l) { return src === 0 ? (Math.abs(l - 633) < 1 ? 1 : 0) : src === 1 ? Math.exp(-0.5 * Math.pow((l - 555) / 70, 2)) : Math.exp(-0.5 * Math.pow((l - 530) / 12.7, 2)); }
    function Iout(z) {      // z = mirror displacement (nm); path difference 2z
      if (src === 0) return 0.5 * (1 + Math.cos(4 * Math.PI * z / 633));
      var s = 0, n = 0; for (var l = 400; l <= 700; l += 2) { var w = spec(l); s += w * 0.5 * (1 + Math.cos(4 * Math.PI * z / l)); n += w; } return s / n;
    }
    function colourAt(z) {
      if (src === 0) { var v = Iout(z), q = wlRGB(633).match(/\d+/g); return 'rgb(' + Math.round(q[0] * v) + ',' + Math.round(q[1] * v) + ',' + Math.round(q[2] * v) + ')'; }
      return specColour(function (l) { return (src === 1 ? 1 : spec(l)) * 0.5 * (1 + Math.cos(4 * Math.PI * z / l)); }, src === 1 ? 1.6 : 6);
    }
    function draw() {
      bs.forEach(function (b, i) { b.classList.toggle('active', i === src); });
      var c = C(), W0 = svgWrap.clientWidth || container.clientWidth || 640, wide = W0 >= 600, H = wide ? 270 : 470;
      var A = newSVG(svgWrap, container, H, 'A Michelson interferometer and its output as one mirror moves'), W = A.W, svg = A.svg, fs = A.fs;
      // schematic
      var sw = wide ? 270 : W, sh = wide ? H : 240, bx = sw * 0.5, by = sh * 0.55, arm = Math.min(sw, sh) * 0.32, shift = dz / 3000 * 14;
      var beam = src === 0 ? '#ef4444' : src === 2 ? '#22c55e' : '#f59e0b';
      el('line', { x1: bx - arm * 1.1, y1: by, x2: bx + arm + shift, y2: by, stroke: beam, 'stroke-width': 3, opacity: 0.8 }, svg);
      el('line', { x1: bx, y1: by, x2: bx, y2: by - arm, stroke: beam, 'stroke-width': 3, opacity: 0.8 }, svg);
      el('line', { x1: bx, y1: by, x2: bx, y2: by + arm * 0.8, stroke: beam, 'stroke-width': 3, opacity: 0.8 }, svg);
      el('rect', { x: bx - arm * 1.1 - 26, y: by - 12, width: 26, height: 24, rx: 4, fill: c.raised, stroke: c.ink2 }, svg);
      txt(svg, bx - arm * 1.1 - 26, by + 26, 'source', { anchor: 'start', size: fs(9.5), fill: c.ink2 });
      el('line', { x1: bx - 14, y1: by + 14, x2: bx + 14, y2: by - 14, stroke: TEAL, 'stroke-width': 4 }, svg);
      txt(svg, bx + 10, by + 30, 'beam splitter', { anchor: 'start', size: fs(9.5), fill: TEAL });
      el('line', { x1: bx - 16, y1: by - arm, x2: bx + 16, y2: by - arm, stroke: c.ink, 'stroke-width': 5 }, svg);
      txt(svg, bx, by - arm - 9, 'mirror 1', { size: fs(9.5), fill: c.ink2 });
      el('line', { x1: bx + arm + shift, y1: by - 16, x2: bx + arm + shift, y2: by + 16, stroke: PURPLE, 'stroke-width': 5 }, svg);
      txt(svg, bx + arm + shift, by - 22, 'mirror 2', { size: fs(9.5), fill: PURPLE });
      el('circle', { cx: bx, cy: by + arm * 0.8 + 14, r: 13, fill: colourAt(dz), stroke: c.ink2 }, svg);
      txt(svg, bx + 18, by + arm * 0.8 + 18, 'detector', { anchor: 'start', size: fs(9.5), fill: c.ink2 });
      // output against mirror position
      var gx = wide ? 300 : 46, gy = wide ? 16 : 260, gr = W - 14, gb = H - 40;
      var o = { L: gx + 10, R: gr, T: gy + 30, B: gb, x0: -3000, x1: 3000, y0: 0, y1: 1, xt: [[-3000, '−3'], [-2000, '−2'], [-1000, '−1'], [0, '0'], [1000, '1'], [2000, '2'], [3000, '3 µm']], yt: [[0, '0'], [0.5, '½'], [1, '1']], xl: 'mirror 2 displacement (µm)' };
      var N = 300;
      for (var k = 0; k < N; k++) { var zz = -3000 + 6000 * (k + 0.5) / N; el('rect', { x: (o.L + (o.R - o.L) * k / N).toFixed(1), y: gy, width: ((o.R - o.L) / N + 0.6).toFixed(1), height: 22, fill: colourAt(zz) }, svg); }
      var ax = axes(svg, c, fs, o), P = [];
      for (k = 0; k <= 1500; k++) { zz = -3000 + 6000 * k / 1500; P.push([zz, Iout(zz)]); }
      poly(svg, P, ax.X, ax.Y, { stroke: beam, 'stroke-width': 1.4 });
      el('line', { x1: ax.X(dz), y1: gy, x2: ax.X(dz), y2: gb, stroke: c.ink, 'stroke-width': 1.5 }, svg);
      var fr = Math.round(2 * dz / 633);
      out.innerHTML = 'The light is split, sent down two arms and recombined. Moving mirror 2 by ' + dz + ' nm changes the path difference by twice that, <strong>' + (2 * dz) + ' nm</strong>. ' +
        (src === 0 ? 'With a laser the output swings between bright and dark every 316 nm of mirror movement (half a wavelength): about <strong>' + Math.abs(fr) + ' fringes</strong> have passed. Counting fringes measures distance in wavelengths.' :
          src === 1 ? 'With white light, fringes appear only within about a micrometre of equal path lengths, where every colour is in step. This pinpoints the position where the arms are exactly equal.' :
          'With a narrow band of colours the fringes last for several micrometres before fading: the narrower the spectrum, the longer the light stays able to interfere (Part 10).') +
        NOTE + 'Ideal 50:50 beam splitter and perfectly aligned mirrors, so the whole output field brightens and darkens together. Detector output relative to the input.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Fabry–Pérot transmission
     ----------------------------------------------------------------------- */
  FIG['fig-op6-fp'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Rp = 90, dmm = 5;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op6-fp-r', label: 'Mirror reflectance', min: 4, max: 99, step: 1, value: Rp, unit: '%', onChange: function (v) { Rp = v; draw(); } });
    FIG.slider(ctr, { id: 'op6-fp-d', label: 'Mirror spacing', min: 0.1, max: 50, step: 0.1, value: dmm, unit: 'mm', onChange: function (v) { dmm = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var R = Rp / 100, F = 4 * R / Math.pow(1 - R, 2), fin = Math.PI * Math.sqrt(R) / (1 - R), fsr = 299792458 / (2 * dmm / 1000), lw = fsr / fin;
      var c = C(), A = newSVG(svgWrap, container, 250, 'Transmission of a Fabry–Pérot interferometer against frequency'), W = A.W, svg = A.svg, fs = A.fs;
      var o = { L: 50, R: W - 14, T: 14, B: 206, x0: 0, x1: 3, y0: 0, y1: 1.05, xt: [[0, '0'], [1, '1'], [2, '2'], [3, '3']], yt: [[0, '0'], [0.5, '50%'], [1, '100%']], xl: 'frequency, in units of the free spectral range c/2d', yl: 'transmission' };
      var ax = axes(svg, c, fs, o), P = [], Pr = [];
      for (var k = 0; k <= 2400; k++) { var x = 3 * k / 2400, s = Math.sin(Math.PI * x); P.push([x, 1 / (1 + F * s * s)]); Pr.push([x, 1 / (1 + (4 * 0.04 / Math.pow(0.96, 2)) * s * s)]); }
      poly(svg, Pr, ax.X, ax.Y, { stroke: c.faint, 'stroke-dasharray': '4 3', 'stroke-width': 1.2 });
      poly(svg, P, ax.X, ax.Y, { stroke: PURPLE, 'stroke-width': 2.2 });
      function hz(v) { return v >= 1e9 ? (v / 1e9).toPrecision(3) + ' GHz' : (v / 1e6).toPrecision(3) + ' MHz'; }
      out.innerHTML = 'Finesse <strong>' + fin.toFixed(fin < 10 ? 1 : 0) + '</strong>: the transmission peaks are ' + fin.toFixed(fin < 10 ? 1 : 0) + ' times narrower than their spacing. With mirrors ' + dmm + ' mm apart the peaks are <strong>' + hz(fsr) + '</strong> apart and each is <strong>' + hz(lw) + '</strong> wide; at 600 nm that is a wavelength resolution of ' + (600 * lw / 5e14 * 1000).toPrecision(2) + ' pm. ' +
        (R < 0.1 ? 'With uncoated glass (dashed, 4%) the fringes are weak and broad, as in Newton’s rings.' : 'Light that is not exactly on a peak is reflected back after bouncing many times between the mirrors and cancelling.') +
        NOTE + 'Ideal lossless mirrors: T = 1 / (1 + F sin²(δ/2)), F = 4R/(1 − R)², finesse π√R/(1 − R). Dashed: two uncoated glass surfaces (R = 4%).</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-op6'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'In Young’s experiment, the fringe spacing on a screen at distance L from slits d apart is…', options: ['λd/L', 'λL/d', 'dL/λ', 'λ/(dL)'], answer: 1, explanation: 'Neighbouring bright fringes are where the path difference changes by one wavelength: Δy = λL/d.' },
      { question: 'What happens to two-slit fringes if the slits are moved closer together?', options: ['The fringes get closer', 'The fringes spread further apart', 'Nothing', 'The fringes disappear'], answer: 1, explanation: 'Spacing goes as 1/d.' },
      { question: 'Why do two separate light bulbs not produce visible interference fringes?', options: ['Their light is too weak', 'Their relative phase changes randomly and very rapidly, so the fringes wash out', 'Light from bulbs is not a wave', 'They have different speeds'], answer: 1, explanation: 'Visible fringes need a fixed phase relation: coherence (Part 10).' },
      { question: 'A soap film just before it bursts looks black in reflected light because…', options: ['It absorbs all light', 'It is much thinner than a wavelength, and the half-cycle phase flip at the front surface makes the two reflections cancel', 'It has become opaque', 'Soap is black'], answer: 1, explanation: 'Reflection from air onto water flips the phase; from water onto air it does not.' },
      { question: 'An ideal single-layer anti-reflection coating is…', options: ['Half a wavelength thick, any index', 'A quarter of a wavelength thick (in the coating), with an index near the square root of the glass index', 'As thick as possible', 'Made of metal'], answer: 1, explanation: 'The two reflections then have equal size and opposite phase.' },
      { question: 'In Newton’s rings seen in reflection, the centre where lens and plate touch is…', options: ['Bright', 'Dark', 'Coloured', 'Invisible'], answer: 1, explanation: 'Zero gap, but one reflection is flipped by half a cycle, so the two cancel.' },
      { question: 'In a Michelson interferometer, moving one mirror by half a wavelength…', options: ['Shifts the pattern by one whole fringe', 'Shifts it by half a fringe', 'Has no effect', 'Shifts it by two fringes'], answer: 0, explanation: 'The light travels to the mirror and back, so the path changes by a whole wavelength.' },
      { question: 'With white light, Michelson fringes are seen…', options: ['At all mirror positions', 'Only when the two arms are equal in length to within about a micrometre', 'Only with the mirrors far apart', 'Never'], answer: 1, explanation: 'Each colour makes fringes of a different period; they line up only near zero path difference.' },
      { question: 'Raising the mirror reflectance of a Fabry–Pérot interferometer…', options: ['Broadens the transmission peaks', 'Makes the transmission peaks much sharper', 'Changes their spacing', 'Reduces the peak transmission of an ideal instrument'], answer: 1, explanation: 'The finesse π√R/(1 − R) grows rapidly as R approaches 1; spacing depends only on the mirror separation.' },
      { question: 'LIGO detected gravitational waves using…', options: ['A Fabry–Pérot etalon', 'A Michelson interferometer with 4 km arms', 'Newton’s rings', 'A diffraction grating'], answer: 1, explanation: 'Each arm also contains a Fabry–Pérot cavity that bounces the light many times to increase sensitivity.' }
    ]);
  };
})();
