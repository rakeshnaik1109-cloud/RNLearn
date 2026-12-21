/* ==========================================================================
   RNLearn — Light as a Wave (Rays and Waves, Part 5)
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
  var OP_PART = 5;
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
    { name: 'Waves of what?', color: '#d97706' },
    { name: 'The electromagnetic wave', color: '#0e7490' },
    { name: 'Light that pushes', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1665', icon: '📖', era: 0, sec: 5, title: 'Grimaldi’s diffraction', text: 'Francesco Maria Grimaldi’s posthumous book describes light bending slightly into the shadow of narrow objects, and names the effect diffraction.' },
    { year: '1690', icon: '🌊', era: 0, sec: 5, title: 'Huygens’ wavelets', text: 'Christiaan Huygens publishes his Treatise on Light, explaining reflection and refraction with secondary wavelets.' },
    { year: '1801', icon: '➕', era: 0, sec: 4, title: 'Young’s superposition', text: 'Thomas Young lectures on the interference of light: two waves can add or cancel, depending on their phase.' },
    { year: '1818', icon: '🏆', era: 0, sec: 8, title: 'Fresnel’s memoir', text: 'Augustin Fresnel adds interference to Huygens’ wavelets and calculates diffraction patterns precisely; he wins the French Academy’s prize in 1819.' },
    { year: '1821', icon: '↕️', era: 0, sec: 6, title: 'A transverse wave', text: 'To explain polarisation, Fresnel concludes that light vibrates across its direction of travel, not along it, as Young had also suggested.' },
    { year: '1845', icon: '🧲', era: 1, sec: 6, title: 'The Faraday effect', text: 'Michael Faraday finds that a magnetic field rotates the plane of polarisation of light passing through glass: the first link between light and magnetism.' },
    { year: '1865', icon: '⚡', era: 1, sec: 6, title: 'Maxwell’s waves', text: 'James Clerk Maxwell shows that electric and magnetic fields can travel as a wave at a speed equal to that of light.' },
    { year: '1887', icon: '📡', era: 1, sec: 6, title: 'Hertz and Michelson', text: 'Heinrich Hertz begins producing and detecting electromagnetic waves in his laboratory. In the same year Michelson and Morley fail to detect any motion of the Earth through the supposed ether.' },
    { year: '1901', icon: '🪶', era: 2, sec: 7, title: 'Light pressure measured', text: 'Pyotr Lebedev in Moscow, and Ernest Nichols and Gordon Hull in the United States, measure the tiny pressure that light exerts, as Maxwell predicted.' },
    { year: '1911', icon: '📐', era: 1, sec: 8, title: 'Rays from waves', text: 'Arnold Sommerfeld and Iris Runge show how the laws of geometrical optics follow from the wave equation when the wavelength is small.' },
    { year: '2010', icon: '⛵', era: 2, sec: 7, title: 'A solar sail', text: 'The Japanese spacecraft IKAROS unfurls a 14 m square sail and becomes the first to be propelled through interplanetary space by sunlight.' }
  ];
  FIG['fig-op5-timeline'] = function (figEl) {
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

  /* small animation helper: calls step(dt) while the figure is in the page and playing */
  function animLoop(container, isOn, step) {
    var last = null;
    function frame(ts) {
      if (!document.body.contains(container) || !isOn()) { last = null; return; }
      if (last !== null) step(Math.min(0.05, (ts - last) / 1000));
      last = ts;
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* -----------------------------------------------------------------------
     Figure: a travelling wave entering a medium
     ----------------------------------------------------------------------- */
  FIG['fig-op5-wave'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lam = 550, nIdx = 1, t = 0, playing = false;
    var MED = [['Air', 1.0003], ['Water', 1.333], ['Glass', 1.52], ['Diamond', 2.42]];
    var svgWrap = div('', container);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS;
    var mb = MED.map(function (m, i) { var b = btn(m[0], bwrap); b.addEventListener('click', function () { nIdx = i; draw(); }); return b; });
    var pb = btn('▶ Play', bwrap); pb.addEventListener('click', function () { playing = !playing; if (playing) animLoop(container, function () { return playing; }, function (dt) { t += dt * 0.6; draw(); }); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op5-wv-l', label: 'Wavelength in air', min: 400, max: 700, step: 5, value: lam, unit: 'nm', onChange: function (v) { lam = v; draw(); } });
    FIG.slider(ctr, { id: 'op5-wv-t', label: 'Time', min: 0, max: 4, step: 0.05, value: 0, unit: 'fs', onChange: function (v) { t = v / 4 * 2; playing = false; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      mb.forEach(function (b, i) { b.classList.toggle('active', i === nIdx); });
      pb.textContent = playing ? '❚❚ Pause' : '▶ Play';
      var n = MED[nIdx][1], f = 299.792458 / lam, T = 1 / f;               // f in PHz (10^15 Hz), T in fs
      var tfs = (t % 2) * 2;                                               // 0..4 fs
      setVal(container, 'op5-wv-t', tfs.toFixed(2) + ' fs');
      var col = wlRGB(lam), c = C(), A = newSVG(svgWrap, container, 230, 'A light wave passing from air into a medium'), W = A.W, svg = A.svg, fs = A.fs;
      var L = 3000, x0 = 20, x1 = W - 20, sx = (x1 - x0) / L, ym = 108, amp = 62, xm = L / 2;
      function X(x) { return x0 + x * sx; }
      el('rect', { x: X(xm), y: 20, width: X(L) - X(xm), height: 176, fill: TEAL, opacity: 0.12 }, svg);
      txt(svg, X(xm / 2), 16, 'air', { size: fs(10), fill: c.muted });
      txt(svg, X(xm * 1.5), 16, MED[nIdx][0].toLowerCase() + ', n = ' + n.toFixed(n < 1.01 ? 4 : 2), { size: fs(10), fill: c.muted });
      el('line', { x1: x0, y1: ym, x2: x1, y2: ym, stroke: c.border }, svg);
      var P = [];
      for (var k = 0; k <= 900; k++) {
        var x = L * k / 900, ph = x <= xm ? 2 * Math.PI * x / lam : 2 * Math.PI * (xm / lam + (x - xm) * n / lam);
        P.push([X(x), ym - amp * Math.cos(ph - 2 * Math.PI * tfs / T)]);
      }
      pts(svg, P, { stroke: col, 'stroke-width': 2.6 });
      // wavelength markers
      var la = lam, lb = lam / n, yb = 212;
      arrow(svg, X(200), yb, X(200 + la), yb, c.ink2, 1.4, 6); arrow(svg, X(200 + la), yb, X(200), yb, c.ink2, 1.4, 6);
      txt(svg, X(200 + la / 2), yb + 15, 'λ = ' + la + ' nm', { size: fs(9.5), fill: c.ink2 });
      arrow(svg, X(xm + 300), yb, X(xm + 300 + lb), yb, c.ink2, 1.4, 6); arrow(svg, X(xm + 300 + lb), yb, X(xm + 300), yb, c.ink2, 1.4, 6);
      txt(svg, X(xm + 300 + lb / 2), yb + 15, 'λ/n = ' + lb.toFixed(0) + ' nm', { size: fs(9.5), fill: c.ink2 });
      out.innerHTML = 'Frequency <strong>' + (f * 1000).toFixed(0) + ' THz</strong> (' + f.toFixed(3) + ' × 10¹⁵ oscillations per second); one period lasts <strong>' + T.toFixed(2) + ' fs</strong>. ' +
        'In ' + MED[nIdx][0].toLowerCase() + ' the wave travels at c/n = <strong>' + (299792.458 / n).toFixed(0) + ' km/s</strong>. The frequency stays the same, so the wavelength shrinks to ' + lb.toFixed(0) + ' nm; the colour we see is set by the frequency.' +
        NOTE + 'The electric field along a line, drawn at one instant; press Play to watch it move (slowed about 10¹⁵ times). Reflection at the surface is ignored. 1 fs = 10⁻¹⁵ s.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: adding two waves with phasors
     ----------------------------------------------------------------------- */
  FIG['fig-op5-phasor'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var a2 = 1, dph = 60;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op5-ph-a', label: 'Amplitude of the second wave', min: 0, max: 1.5, step: 0.05, value: a2, unit: '', onChange: function (v) { a2 = v; draw(); } });
    FIG.slider(ctr, { id: 'op5-ph-d', label: 'Phase difference', min: 0, max: 360, step: 5, value: dph, unit: '°', onChange: function (v) { dph = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var d = rad(dph), Rx = 1 + a2 * Math.cos(d), Ry = a2 * Math.sin(d), R = Math.hypot(Rx, Ry), I = R * R, I0 = 1 + a2 * a2;
      var c = C(), W0 = svgWrap.clientWidth || container.clientWidth || 640, wide = W0 >= 600, H = wide ? 250 : 470;
      var A = newSVG(svgWrap, container, H, 'Two waves and their sum, with the phasor diagram'), W = A.W, svg = A.svg, fs = A.fs;
      // phasor panel
      var pw = wide ? 240 : W, ph = wide ? H : 230, cx = wide ? 80 : W / 2 - 70, cy = ph / 2 + 10, s = Math.min(pw, ph) / 4.6;
      el('line', { x1: cx - 1.2 * s, y1: cy, x2: cx + 2.6 * s, y2: cy, stroke: c.border }, svg);
      el('line', { x1: cx, y1: cy - 2.6 * s, x2: cx, y2: cy + 2.6 * s, stroke: c.border }, svg);
      arrow(svg, cx, cy, cx + s, cy, BLUE, 2.6, 9);
      arrow(svg, cx + s, cy, cx + s + a2 * s * Math.cos(d), cy - a2 * s * Math.sin(d), RED, 2.6, 9);
      if (R > 0.02) arrow(svg, cx, cy, cx + Rx * s, cy - Ry * s, PURPLE, 3, 10);
      if (a2 > 0.05) { var ar = 0.35 * s; el('path', { d: 'M' + (cx + s + ar) + ',' + cy + ' A' + ar + ',' + ar + ' 0 ' + (d > Math.PI ? 1 : 0) + ' 0 ' + (cx + s + ar * Math.cos(d)) + ',' + (cy - ar * Math.sin(d)), fill: 'none', stroke: c.muted }, svg); }
      txt(svg, cx, 16, 'phasors', { size: fs(10), fill: c.muted });
      // waveforms
      var gx = wide ? 260 : 40, gw = W - gx - 14, gy = wide ? 20 : ph + 10, gh = (wide ? H - 30 : H - ph - 20);
      function Xw(u) { return gx + u / (4 * Math.PI) * gw; }
      var rows = [[BLUE, 1, 0, 'wave 1'], [RED, a2, d, 'wave 2'], [PURPLE, R, Math.atan2(Ry, Rx), 'sum']], rh = gh / 3, am = rh * 0.4 / 2.5 * 2.2;
      rows.forEach(function (r, i) {
        var y0 = gy + rh * (i + 0.5), P = [];
        el('line', { x1: gx, y1: y0, x2: gx + gw, y2: y0, stroke: c.border }, svg);
        for (var k = 0; k <= 200; k++) { var u = 4 * Math.PI * k / 200; P.push([Xw(u), y0 - r[1] * am * Math.cos(u - r[2])]); }
        pts(svg, P, { stroke: r[0], 'stroke-width': i === 2 ? 2.6 : 2 });
        txt(svg, gx + 2, y0 - rh * 0.36, r[3], { anchor: 'start', size: fs(9.5), fill: r[0] });
      });
      var kind = I > I0 * 1.05 ? 'mostly <strong>constructive</strong>' : I < I0 * 0.95 ? 'mostly <strong>destructive</strong>' : 'neither: the intensities simply add';
      out.innerHTML = 'Resultant amplitude <strong>' + R.toFixed(2) + '</strong>, intensity <strong>' + I.toFixed(2) + '</strong>, against ' + I0.toFixed(2) + ' if the intensities simply added: ' + kind + '. ' +
        (a2 > 0.95 && a2 < 1.05 ? 'With equal amplitudes the intensity swings from 4 (in phase) to 0 (half a cycle apart).' : 'With unequal amplitudes the cancellation is never complete.') +
        NOTE + 'Each wave is represented by an arrow (phasor) whose length is its amplitude and whose angle is its phase. Waves add by adding arrows head to tail. Intensity = A₁² + A₂² + 2A₁A₂ cos δ.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Huygens' construction for refraction and reflection
     ----------------------------------------------------------------------- */
  FIG['fig-op5-huygens'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var th = 40, n1 = 1, n2 = 1.5, mode = 0;
    var svgWrap = div('', container);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS;
    var bs = ['Refraction', 'Reflection'].map(function (l, i) { var b = btn(l, bwrap); b.addEventListener('click', function () { mode = i; draw(); }); return b; });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op5-hu-t', label: 'Angle of incidence', min: 5, max: 80, step: 1, value: th, unit: '°', onChange: function (v) { th = v; draw(); } });
    FIG.slider(ctr, { id: 'op5-hu-1', label: 'Index above', min: 1, max: 2, step: 0.05, value: n1, unit: '', onChange: function (v) { n1 = v; draw(); } });
    FIG.slider(ctr, { id: 'op5-hu-2', label: 'Index below', min: 1, max: 2, step: 0.05, value: n2, unit: '', onChange: function (v) { n2 = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      bs.forEach(function (b, i) { b.classList.toggle('active', i === mode); });
      var c = C(), H = 300, A = newSVG(svgWrap, container, H, 'Huygens wavelets at a boundary between two materials'), W = A.W, svg = A.svg, fs = A.fs;
      var t1 = rad(th), ADlen = 1, w = ADlen * Math.cos(t1), Lp = w * Math.tan(t1);      // AD = 1 unit
      var sc = Math.min((W - 40) / 1.9, (H / 2 - 16) / 1.0), ox = W / 2 - 0.5 * sc, oy = H / 2;
      function X(x) { return ox + x * sc; }
      function Y(y) { return oy - y * sc; }
      el('rect', { x: 0, y: oy, width: W, height: H - oy, fill: TEAL, opacity: 0.06 + 0.12 * (n2 - 1) }, svg);
      el('rect', { x: 0, y: 0, width: W, height: oy, fill: TEAL, opacity: 0.12 * (n1 - 1) }, svg);
      el('line', { x1: 0, y1: oy, x2: W, y2: oy, stroke: c.muted, 'stroke-width': 1.5 }, svg);
      var g = clipG(svg, 0, 0, W, H), gU = clipG(svg, 0, 0, W, oy);
      var d = [Math.sin(t1), -Math.cos(t1)], e = [Math.cos(t1), Math.sin(t1)], B = [w * e[0], w * e[1]], D = [B[0] + Lp * d[0], B[1] + Lp * d[1]];
      // incoming wavefronts (spacing 0.18) and rays
      for (var m = -3; m <= 0; m++) {
        var off = m * 0.18, Pa = [d[0] * off, d[1] * off], Pb = [B[0] + d[0] * off, B[1] + d[1] * off];
        el('line', { x1: X(Pa[0] - e[0] * 0.6), y1: Y(Pa[1] - e[1] * 0.6), x2: X(Pb[0] + e[0] * 0.3), y2: Y(Pb[1] + e[1] * 0.3), stroke: m === 0 ? AMBER : c.faint, 'stroke-width': m === 0 ? 2.4 : 1.2 }, gU);
      }
      [[0, 0], B].forEach(function (p, i) { var s0 = [p[0] - d[0] * 0.9, p[1] - d[1] * 0.9], s1 = i === 0 ? [0, 0] : D; ray(g, X(s0[0]), Y(s0[1]), X(s1[0]), Y(s1[1]), RED, 1.4, 0.9); });
      var vr = mode === 0 ? n1 / n2 : 1, K = 5, dir = mode === 0 ? 1 : -1;
      for (var k = 0; k < K; k++) {
        var px = D[0] * k / K, r = Lp * (1 - k / K) * vr;
        if (r < 0.004) continue;
        var sweep = mode === 0 ? 0 : 1;
        el('path', { d: 'M' + X(px - r) + ',' + Y(0) + ' A' + (r * sc) + ',' + (r * sc) + ' 0 0 ' + sweep + ' ' + X(px + r) + ',' + Y(0), fill: 'none', stroke: k === 0 ? BLUE : c.muted, 'stroke-width': k === 0 ? 1.8 : 1, 'stroke-dasharray': k === 0 ? '' : '3 3' }, g);
        el('circle', { cx: X(px), cy: Y(0), r: 2.5, fill: c.ink2 }, g);
      }
      var r0 = Lp * vr, msg;
      if (r0 >= D[0]) {
        msg = '<strong>Total internal reflection.</strong> The wavelets in the lower material grow faster than the point of contact sweeps along the surface, so no common tangent exists and no refracted wave can form. Critical angle: ' + deg(Math.asin(n2 / n1)).toFixed(1) + '°.';
      } else {
        var s2 = r0 / D[0], t2 = Math.asin(s2), T = [r0 * s2, -dir * r0 * Math.cos(t2)];
        el('line', { x1: X(D[0]), y1: Y(0), x2: X(T[0] - (D[0] - T[0]) * 0.5), y2: Y(T[1] - (0 - T[1]) * 0.5), stroke: PURPLE, 'stroke-width': 2.6 }, g);
        var u = [T[0] / r0, T[1] / r0];
        ray(g, X(0), Y(0), X(u[0] * 1.1), Y(u[1] * 1.1), RED, 1.4, 0.9);
        ray(g, X(D[0]), Y(0), X(D[0] + u[0] * 0.7), Y(u[1] * 0.7), RED, 1.4, 0.9);
        msg = mode === 0 ? 'In the time the right end of the wavefront travels from B to D, the wavelet from A spreads into the lower material at speed c/n₂. The new wavefront (purple) is the line from D touching that wavelet. Its angle gives <strong>θ₂ = ' + deg(t2).toFixed(1) + '°</strong>, exactly Snell’s law: sin θ₁ / sin θ₂ = v₁ / v₂ = n₂ / n₁.' :
          'Wavelets spread back into the upper material at the same speed as the incoming wave, so the reflected front makes the same angle: <strong>angle of reflection = ' + th + '°</strong>.';
      }
      txt(g, X(0), Y(0) + 15, 'A', { size: fs(10), fill: c.ink }); txt(g, X(D[0]), Y(0) + 15, 'D', { size: fs(10), fill: c.ink }); txt(g, X(B[0]) + 8, Y(B[1]), 'B', { anchor: 'start', size: fs(10), fill: c.ink });
      out.innerHTML = msg + NOTE + 'Orange: an incoming wavefront AB. Blue: the wavelet from A; dashed: wavelets from points the wavefront reached later. Red: rays, perpendicular to the wavefronts.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the electromagnetic wave
     ----------------------------------------------------------------------- */
  FIG['fig-op5-em'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var t = 0, playing = false, view = 55;
    var svgWrap = div('', container);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS;
    var pb = btn('▶ Play', bwrap); pb.addEventListener('click', function () { playing = !playing; if (playing) animLoop(container, function () { return playing; }, function (dt) { t += dt * 0.5; draw(); }); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op5-em-v', label: 'Viewing angle', min: 0, max: 80, step: 1, value: view, unit: '°', onChange: function (v) { view = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      pb.textContent = playing ? '❚❚ Pause' : '▶ Play';
      var c = C(), H = 260, A = newSVG(svgWrap, container, H, 'Electric and magnetic fields of a light wave'), W = A.W, svg = A.svg, fs = A.fs;
      var v = rad(view), L = W - 70, x0 = 30, y0 = H / 2 + 10, amp = 80;
      // project (z along travel, y = E direction up, x = B direction into the page)
      function P(z, ey, bx) { return [x0 + z * L + bx * amp * Math.sin(v) * 0.55, y0 - ey * amp + bx * amp * Math.sin(v) * 0.75]; }
      el('line', { x1: P(0, 0, 0)[0], y1: P(0, 0, 0)[1], x2: P(1.02, 0, 0)[0], y2: P(1.02, 0, 0)[1], stroke: c.muted, 'stroke-width': 1.5 }, svg);
      arrow(svg, P(0.9, 0, 0)[0], P(0.9, 0, 0)[1], P(1.04, 0, 0)[0], P(1.04, 0, 0)[1], c.ink, 2, 8);
      txt(svg, P(1.04, 0, 0)[0], H - 8, 'direction of travel →', { anchor: 'end', size: fs(9.5), fill: c.ink2 });
      var N = 46, k = 2 * Math.PI * 2.2, ph = 2 * Math.PI * t;
      var PE = [], PB = [];
      for (var i = 0; i <= 200; i++) { var z = i / 200, s = Math.cos(k * z - ph); PE.push(P(z, s, 0)); PB.push(P(z, 0, s * (view > 0 ? 1 : 0.0001))); }
      for (i = 0; i <= N; i++) {
        var zz = i / N, ss = Math.cos(k * zz - ph), a = P(zz, 0, 0), e = P(zz, ss, 0), b = P(zz, 0, ss);
        el('line', { x1: a[0], y1: a[1], x2: e[0], y2: e[1], stroke: RED, 'stroke-width': 1, opacity: 0.45 }, svg);
        if (view > 0) el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: BLUE, 'stroke-width': 1, opacity: 0.45 }, svg);
      }
      pts(svg, PE, { stroke: RED, 'stroke-width': 2.4 });
      if (view > 0) pts(svg, PB, { stroke: BLUE, 'stroke-width': 2.4 });
      txt(svg, 12, 20, 'E (electric field)', { anchor: 'start', size: fs(10), fill: RED, weight: 600 });
      txt(svg, 12, 36, view > 0 ? 'B (magnetic field)' : 'B points straight towards you: tilt the view to see it', { anchor: 'start', size: fs(10), fill: BLUE, weight: 600 });
      out.innerHTML = 'The electric field (red) and magnetic field (blue) oscillate <strong>in step</strong>, at right angles to each other and to the direction of travel: light is a <strong>transverse</strong> wave. In vacuum the magnetic field’s size is B = E/c, and the pattern moves at c = 1/√(ε₀μ₀) ≈ 299,792 km/s.' +
        NOTE + 'A snapshot of the fields along one line through a plane wave; in a real beam they fill all the space around this line. The direction of E is the wave’s polarisation (Part 8).</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: intensity, field strength and pressure of light
     ----------------------------------------------------------------------- */
  FIG['fig-op5-power'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lp = 3.2365, ld = 3.1038;   // log10 power (W), log10 beam diameter (mm)
    var PRE = [['Sunlight', 3.2365, 3.1038, 'Sunlight above the atmosphere, 1361 W/m², through a 1.27 m circle (about 1.7 kW)'], ['Laser pointer', -3, 0, 'A 1 mW laser pointer with a 1 mm beam'], ['Focused 1 W laser', 0, -2, 'A 1 W laser focused to a 10 µm spot'], ['Ultrashort pulse', 13.5, -1.7, 'The peak of a 1 mJ, 30 fs pulse focused to 20 µm (peak power about 3 × 10¹³ W)']];
    var note = PRE[0][3];
    var svgWrap = div('', container);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS;
    PRE.forEach(function (p) { var b = btn(p[0], bwrap); b.addEventListener('click', function () { lp = p[1]; ld = p[2]; note = p[3]; var e1 = container.querySelector('#op5-pw-p'), e2 = container.querySelector('#op5-pw-d'); if (e1) e1.value = lp; if (e2) e2.value = ld; draw(); }); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op5-pw-p', label: 'Power', min: -4, max: 14, step: 0.01, value: lp, unit: '', onChange: function (v) { lp = v; note = ''; draw(); } });
    FIG.slider(ctr, { id: 'op5-pw-d', label: 'Beam diameter', min: -2, max: 4, step: 0.01, value: ld, unit: '', onChange: function (v) { ld = v; note = ''; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function eng(v, u) { var p = [[1e12, 'T'], [1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n']]; for (var i = 0; i < p.length; i++) if (Math.abs(v) >= p[i][0] * 0.9995) return (v / p[i][0]).toPrecision(3) + ' ' + p[i][1] + u; return v.toExponential(2) + ' ' + u; }
    function draw() {
      var Pw = Math.pow(10, lp), Dm = Math.pow(10, ld) / 1000, Ar = Math.PI * Dm * Dm / 4, I = Pw / Ar;
      setVal(container, 'op5-pw-p', eng(Pw, 'W')); setVal(container, 'op5-pw-d', ld >= 3 ? (Dm).toPrecision(3) + ' m' : ld >= 0 ? (Dm * 1000).toPrecision(3) + ' mm' : (Dm * 1e6).toPrecision(3) + ' µm');
      var E0 = Math.sqrt(2 * I / (299792458 * 8.8541878e-12)), B0 = E0 / 299792458, pr = I / 299792458, Nph = Pw / (6.62607e-34 * 299792458 / 550e-9);
      var c = C(), A = newSVG(svgWrap, container, 150, 'Peak electric field on a logarithmic scale'), W = A.W, svg = A.svg, fs = A.fs;
      var L = 30, R = W - 30, lo = 0, hi = 14;
      function X(l) { return L + (l - lo) / (hi - lo) * (R - L); }
      el('line', { x1: L, y1: 80, x2: R, y2: 80, stroke: c.muted, 'stroke-width': 1.5 }, svg);
      for (var k = lo; k <= hi; k += 2) { el('line', { x1: X(k), y1: 80, x2: X(k), y2: 85, stroke: c.muted }, svg); txt(svg, X(k), 99, '10' + String(k).split('').map(function (ch) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'[+ch]; }).join(''), { size: fs(9.5), fill: c.muted }); }
      txt(svg, (L + R) / 2, 118, 'peak electric field (volts per metre, log scale)', { size: fs(10), fill: c.ink2 });
      [[Math.log10(3e6), 'air breaks down'], [Math.log10(5.14e11), 'field inside a hydrogen atom']].forEach(function (m) {
        el('line', { x1: X(m[0]), y1: 60, x2: X(m[0]), y2: 88, stroke: RED, 'stroke-dasharray': '3 3' }, svg);
        txt(svg, X(m[0]), 140, m[1], { size: fs(9.5), fill: RED, anchor: m[0] > 11 ? 'end' : 'middle' });
      });
      var le = Math.max(lo, Math.min(hi, Math.log10(E0)));
      el('circle', { cx: X(le), cy: 80, r: 8, fill: AMBER, stroke: c.ink, 'stroke-width': 1 }, svg);
      txt(svg, Math.min(R - 30, Math.max(L + 30, X(le))), 52, eng(E0, 'V/m'), { size: fs(11), weight: 700, fill: c.ink });
      out.innerHTML = (note ? '<em>' + note + '.</em> ' : '') + 'Intensity <strong>' + eng(I, 'W/m²') + '</strong>. Peak electric field <strong>' + eng(E0, 'V/m') + '</strong>, magnetic field ' + eng(B0, 'T') + '. ' +
        'Pressure on a black surface <strong>' + eng(pr, 'Pa') + '</strong> (twice that on a mirror); force on the whole beam ' + eng(Pw / 299792458, 'N') + '. ' + (lp < 6 ? 'About ' + Nph.toExponential(1).replace(/e\+(\d+)/, function (m, d) { return ' × 10' + d.split('').map(function (ch) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'[+ch]; }).join(''); }) + ' photons of green light per second.' : '') +
        NOTE + 'I = P / area; peak field E₀ = √(2I / cε₀); pressure I/c for full absorption. A uniform beam is assumed; real beams are brighter in the middle.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: from waves to rays (Huygens sum behind an opening)
     ----------------------------------------------------------------------- */
  FIG['fig-op5-rays'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var a = 20, show = 0, timer = null;
    var wrap = div('', container); wrap.style.cssText = 'position:relative;width:100%;';
    var cv = document.createElement('canvas'); cv.style.cssText = 'width:100%;display:block;border-radius:6px;image-rendering:auto;'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Light spreading after passing through an opening');
    wrap.appendChild(cv);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS + 'margin-top:0.6rem;';
    var bs = ['Brightness', 'Wave crests'].map(function (l, i) { var b = btn(l, bwrap); b.addEventListener('click', function () { show = i; render(); }); return b; });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op5-ry-a', label: 'Width of the opening', min: 1, max: 30, step: 0.5, value: a, unit: 'wavelengths', onChange: function (v) { a = v; clearTimeout(timer); timer = setTimeout(render, 30); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    var NX = 400, NY = 250, LX = 64, LY = 40;   // domain in wavelengths
    function render() {
      bs.forEach(function (b, i) { b.classList.toggle('active', i === show); });
      var off = document.createElement('canvas'); off.width = NX; off.height = NY;
      var ctx = off.getContext('2d'), img = ctx.createImageData(NX, NY), Ns = Math.max(12, Math.ceil(a * 3)), k = 2 * Math.PI;
      var ys = []; for (var j = 0; j < Ns; j++) ys.push(-a / 2 + a * (j + 0.5) / Ns);
      var norm = Math.sqrt(a / Ns) * 0.5, x0 = 4;
      for (var iy = 0; iy < NY; iy++) {
        var y = LY / 2 - LY * (iy + 0.5) / NY;
        for (var ix = 0; ix < NX; ix++) {
          var x = LX * (ix + 0.5) / NX - x0, re = 0, im = 0, v;
          if (x <= 0) { if (Math.abs(y) <= a / 2 || x < -0.3) { re = Math.cos(k * x); im = Math.sin(k * x); } else { re = 0; im = 0; } if (x > -0.3 && Math.abs(y) > a / 2) { re = 0; im = 0; } }
          else {
            for (j = 0; j < Ns; j++) { var dy = y - ys[j], r = Math.sqrt(x * x + dy * dy), ob = 0.5 * (1 + x / r), amp = ob / Math.sqrt(r), ph = k * r - Math.PI / 4; re += amp * Math.cos(ph); im += amp * Math.sin(ph); }
            re *= norm; im *= norm;
          }
          var o = 4 * (iy * NX + ix);
          if (show === 0) { v = Math.min(1, Math.sqrt(re * re + im * im)); img.data[o] = 40 * v; img.data[o + 1] = 255 * v; img.data[o + 2] = 80 * v; }
          else { v = Math.max(-1, Math.min(1, re)); img.data[o] = v > 0 ? 255 : 255 * (1 + v); img.data[o + 1] = 255 * (1 - Math.abs(v)); img.data[o + 2] = v < 0 ? 255 : 255 * (1 - v); }
          img.data[o + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      // the screen with its opening
      var sx = NX / LX, px = x0 * sx, hy = a / 2 * (NY / LY);
      ctx.fillStyle = '#9ca3af'; ctx.fillRect(px - 1.5, 0, 3, NY / 2 - hy); ctx.fillRect(px - 1.5, NY / 2 + hy, 3, NY / 2 - hy);
      var Wc = Math.max(300, Math.round(wrap.clientWidth || container.clientWidth || 700)), Hc = Math.round(Wc * NY / NX), dpr = window.devicePixelRatio || 1;
      if (Hc > 440) { Hc = 440; Wc = Math.round(Hc * NX / NY); }
      cv.width = Math.round(Wc * dpr); cv.height = Math.round(Hc * dpr);
      var vctx = cv.getContext('2d'); vctx.imageSmoothingEnabled = true; vctx.drawImage(off, 0, 0, cv.width, cv.height);
      cv.style.setProperty('width', Wc + 'px', 'important'); cv.style.setProperty('height', Hc + 'px', 'important');
      var zR = a * a;  // a^2/lambda in wavelengths
      out.innerHTML = 'The opening is <strong>' + a + '</strong> wavelengths wide. ' + (a >= 15 ? 'Over this distance the light stays in a well-defined beam with sharp-ish edges: it behaves like a bundle of <strong>rays</strong>. It would start to spread noticeably only after about a²/λ = ' + zR.toFixed(0) + ' wavelengths.' : a >= 5 ? 'The beam holds together for a while, then begins to spread: the region where rays work is getting short (about a²/λ = ' + zR.toFixed(0) + ' wavelengths).' : 'The light spreads out widely, almost like a wave from a point. When an opening is only a few wavelengths wide, rays are useless and <strong>diffraction</strong> takes over.') +
        ' For visible light a wavelength is about half a micrometre, so a 1 mm opening is 2000 wavelengths wide, and rays work very well.' +
        NOTE + 'Computed by adding Huygens wavelets from ' + Ns + ' points across the opening (a two-dimensional calculation, with Fresnel’s obliquity factor). The view is ' + LX + ' wavelengths long and ' + LY + ' wide; real light has far smaller wavelengths.</span>';
    }
    render();
    onResize(render);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-op5'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Green light of wavelength 550 nm in air enters water (n = 1.33). What happens to its frequency?', options: ['It falls by a factor 1.33', 'It stays the same', 'It rises by a factor 1.33', 'It drops to zero'], answer: 1, explanation: 'The frequency is set by the source. The speed and the wavelength both fall by the factor n.' },
      { question: 'What is the frequency of light of wavelength 600 nm?', options: ['5 × 10¹⁴ Hz', '5 × 10¹² Hz', '1.8 × 10¹¹ Hz', '600 Hz'], answer: 0, explanation: 'f = c/λ = 3 × 10⁸ / 6 × 10⁻⁷ = 5 × 10¹⁴ Hz.' },
      { question: 'Two waves of equal amplitude meet exactly half a cycle (180°) out of phase. The result is…', options: ['Twice the amplitude', 'Four times the intensity', 'Zero', 'The same as one wave'], answer: 2, explanation: 'Destructive interference: the crests of one fill the troughs of the other.' },
      { question: 'Two equal waves in phase add to give an intensity of…', options: ['The same as one wave', 'Twice that of one wave', 'Four times that of one wave', 'Zero'], answer: 2, explanation: 'The amplitude doubles, and intensity goes as amplitude squared. The energy is not created: it is taken from places where the waves cancel.' },
      { question: 'In Huygens’ construction, every point on a wavefront…', options: ['Absorbs the light', 'Acts as a source of secondary spherical wavelets', 'Emits particles', 'Reflects the wave backwards'], answer: 1, explanation: 'The new wavefront is the envelope of the wavelets. Fresnel added that the wavelets interfere.' },
      { question: 'Huygens’ construction explains refraction because…', options: ['Light speeds up in glass', 'The wavelets travel more slowly in the denser material, so the wavefront swings round', 'Glass attracts light particles', 'The frequency changes'], answer: 1, explanation: 'It gives sin θ₁ / sin θ₂ = v₁ / v₂, Snell’s law.' },
      { question: 'In a light wave in vacuum, the electric and magnetic fields are…', options: ['Parallel to the direction of travel', 'At right angles to each other and to the direction of travel', 'Parallel to each other', 'Out of step by a quarter cycle'], answer: 1, explanation: 'Light is a transverse wave, with E and B in phase and B = E/c.' },
      { question: 'Maxwell predicted the speed of light from…', options: ['Measurements of starlight', 'The electric and magnetic constants, c = 1/√(ε₀μ₀)', 'The refractive index of glass', 'The size of the Earth'], answer: 1, explanation: 'Constants measured with capacitors and coils gave a speed matching the measured speed of light.' },
      { question: 'Sunlight pushes on a black surface with a pressure of about…', options: ['4.5 micropascals', '1 pascal', '1 atmosphere', 'Zero, light has no momentum'], answer: 0, explanation: 'p = I/c = 1361 / 3 × 10⁸ ≈ 4.5 × 10⁻⁶ Pa; twice that on a perfect mirror.' },
      { question: 'When does geometrical (ray) optics work well?', options: ['When the openings and objects are much larger than the wavelength', 'Only for lasers', 'When the wavelength is larger than the openings', 'Only in vacuum'], answer: 0, explanation: 'Rays are the short-wavelength limit of waves; diffraction matters when sizes approach the wavelength.' }
    ]);
  };
})();
