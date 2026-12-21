/* ==========================================================================
   RNLearn — Diffraction (Rays and Waves, Part 7)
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
  var OP_PART = 7;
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
    { name: 'Discovering diffraction', color: '#d97706' },
    { name: 'Gratings and resolution', color: '#0e7490' },
    { name: 'New waves, new limits', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1665', icon: '📖', era: 0, sec: 3, title: 'Grimaldi names diffraction', text: 'Francesco Grimaldi reports that shadows of narrow objects are bordered by coloured fringes and that light bends slightly into the shadow.' },
    { year: '1785', icon: '🧵', era: 1, sec: 4, title: 'A grating of hairs', text: 'David Rittenhouse in Philadelphia strings hairs between two fine screws and sees several images of a lamp through them: the first diffraction grating.' },
    { year: '1819', icon: '⚪', era: 0, sec: 6, title: 'The Poisson spot', text: 'Judging Fresnel’s prize essay, Poisson points out that the theory predicts a bright spot at the centre of a round shadow. Arago looks and finds it.' },
    { year: '1821', icon: '🌈', era: 1, sec: 4, title: 'Fraunhofer’s gratings', text: 'Joseph von Fraunhofer makes gratings of fine wires and ruled glass, and uses them to measure the wavelengths of the dark lines in sunlight.' },
    { year: '1835', icon: '🎯', era: 1, sec: 5, title: 'The Airy disc', text: 'George Airy calculates the image of a star formed by a circular lens: a bright disc surrounded by faint rings.' },
    { year: '1875', icon: '🎯', era: 1, sec: 7, title: 'The zone plate', text: 'Jacques-Louis Soret describes a plate of alternately clear and opaque rings that focuses light like a lens.' },
    { year: '1879', icon: '🔭', era: 1, sec: 5, title: 'Rayleigh’s criterion', text: 'Lord Rayleigh proposes that two images are just resolved when the peak of one falls on the first dark ring of the other.' },
    { year: '1882', icon: '⚙️', era: 1, sec: 4, title: 'Rowland’s ruling engine', text: 'Henry Rowland at Johns Hopkins builds a screw-driven engine that rules large, accurate gratings with thousands of lines per centimetre.' },
    { year: '1912', icon: '💎', era: 2, sec: 8, title: 'X-rays diffract', text: 'Max von Laue, Walter Friedrich and Paul Knipping send X-rays through a crystal and record a pattern of spots: X-rays are waves, and crystals are gratings.' },
    { year: '1994', icon: '🔬', era: 2, sec: 8, title: 'Breaking the limit', text: 'Stefan Hell and Jan Wichmann propose STED microscopy, which images fluorescent molecules more sharply than the diffraction limit allows. Super-resolution microscopy wins the 2014 Nobel Prize in Chemistry.' }
  ];
  FIG['fig-op7-timeline'] = function (figEl) {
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
     Bessel functions J0 and J1: power series below x = 12, Hankel asymptotic expansion above
     ----------------------------------------------------------------------- */
  function besselJ(n, x) {
    var ax = Math.abs(x), s, t, k;
    if (ax < 12) {
      t = n === 0 ? 1 : ax / 2; s = t;
      for (k = 1; k < 60; k++) { t *= -(ax * ax / 4) / (k * (k + n)); s += t; if (Math.abs(t) < 1e-16 * Math.abs(s) + 1e-300) break; }
      return n === 1 && x < 0 ? -s : s;
    }
    var mu = 4 * n * n, z = 8 * ax, z2 = z * z;
    var P = 1 - (mu - 1) * (mu - 9) / (2 * z2) + (mu - 1) * (mu - 9) * (mu - 25) * (mu - 49) / (24 * z2 * z2);
    var Q = (mu - 1) / z - (mu - 1) * (mu - 9) * (mu - 25) / (6 * z2 * z);
    var ph = ax - (2 * n + 1) * Math.PI / 4, r = Math.sqrt(2 / (Math.PI * ax)) * (P * Math.cos(ph) - Q * Math.sin(ph));
    return n === 1 && x < 0 ? -r : r;
  }
  function airyI(v) { if (Math.abs(v) < 1e-6) return 1; var q = 2 * besselJ(1, v) / v; return q * q; }
  /* draw an offscreen image into a canvas that fills the width of wrap */
  function blitCanvas(cv, wrap, container, off, maxH) {
    var Wc = Math.max(260, Math.round(wrap.clientWidth || container.clientWidth || 600)), Hc = Math.round(Wc * off.height / off.width), dpr = window.devicePixelRatio || 1;
    if (Hc > maxH) { Hc = maxH; Wc = Math.round(Hc * off.width / off.height); }
    cv.width = Math.round(Wc * dpr); cv.height = Math.round(Hc * dpr);
    var x = cv.getContext('2d'); x.imageSmoothingEnabled = true; x.drawImage(off, 0, 0, cv.width, cv.height);
    cv.style.setProperty('width', Wc + 'px', 'important'); cv.style.setProperty('height', Hc + 'px', 'important');
  }
  function rgbOf(nm) { return wlRGB(nm).match(/\d+/g).map(Number); }
  function sinc2(u) { if (Math.abs(u) < 1e-9) return 1; var s = Math.sin(u) / u; return s * s; }

  /* -----------------------------------------------------------------------
     Figure: diffraction by a single slit, with the phasor chain
     ----------------------------------------------------------------------- */
  FIG['fig-op7-slit'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var a = 0.1, lam = 600, look = 0.4, Lm = 1;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op7-sl-a', label: 'Slit width', min: 0.02, max: 0.5, step: 0.01, value: a, unit: 'mm', onChange: function (v) { a = v; draw(); } });
    FIG.slider(ctr, { id: 'op7-sl-l', label: 'Wavelength', min: 400, max: 700, step: 5, value: lam, unit: 'nm', onChange: function (v) { lam = v; draw(); } });
    FIG.slider(ctr, { id: 'op7-sl-p', label: 'Look at a point on the screen', min: 0, max: 1, step: 0.005, value: look, unit: '', onChange: function (v) { look = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), W0 = svgWrap.clientWidth || container.clientWidth || 640, wide = W0 >= 620, H = wide ? 290 : 500;
      var A = newSVG(svgWrap, container, H, 'Diffraction pattern of a single slit, with the phasor chain at a chosen point'), W = A.W, svg = A.svg, fs = A.fs;
      var y1 = lam * 1e-6 * Lm * 1000 / a, ymm = Math.max(4, Math.min(40, 3.2 * y1)), yl = look * ymm;
      setVal(container, 'op7-sl-p', yl.toFixed(1) + ' mm');
      var pw = wide ? W - 220 : W, L = 46, R = pw - 14, N = Math.min(400, Math.round(R - L)), rgb = rgbOf(lam);
      function I(y) { return sinc2(Math.PI * a * y / (lam * 1e-6 * Lm * 1000)); }
      for (var k = 0; k < N; k++) {
        var y = -ymm + 2 * ymm * (k + 0.5) / N, v = Math.pow(I(y), 0.5);
        el('rect', { x: (L + (R - L) * k / N).toFixed(1), y: 10, width: ((R - L) / N + 0.6).toFixed(1), height: 44, fill: 'rgb(' + Math.round(rgb[0] * v) + ',' + Math.round(rgb[1] * v) + ',' + Math.round(rgb[2] * v) + ')' }, svg);
      }
      txt(svg, (L + R) / 2, 68, (wide ? 'the screen (brightness compressed, so the side fringes show)' : 'the screen (side fringes brightened)'), { size: fs(9), fill: c.muted });
      function tk(v) { return Math.abs(v) >= 10 ? v.toFixed(0) : v.toFixed(1); }
      var o = { L: L, R: R, T: 84, B: wide ? H - 44 : 250, x0: -ymm, x1: ymm, y0: 0, y1: 1.05, xt: [[-ymm, '−' + tk(ymm)], [-ymm / 2, '−' + tk(ymm / 2)], [0, '0'], [ymm / 2, tk(ymm / 2)], [ymm, tk(ymm) + ' mm']], yt: [[0, '0'], [0.5, '0.5'], [1, '1']], xl: 'position on the screen, 1 m away (mm)' };
      var ax = axes(svg, c, fs, o), P = [];
      for (k = 0; k <= 800; k++) { y = -ymm + 2 * ymm * k / 800; P.push([y, I(y)]); }
      poly(svg, P, ax.X, ax.Y, { stroke: wlRGB(lam), 'stroke-width': 2.2 });
      [-1, 1].forEach(function (s) { if (y1 < ymm) { el('line', { x1: ax.X(s * y1), y1: o.T, x2: ax.X(s * y1), y2: o.B, stroke: c.faint, 'stroke-dasharray': '3 3' }, svg); } });
      el('line', { x1: ax.X(yl), y1: o.T - 4, x2: ax.X(yl), y2: o.B, stroke: c.ink, 'stroke-width': 1.4 }, svg);
      el('circle', { cx: ax.X(yl), cy: ax.Y(I(yl)), r: 4.5, fill: c.ink }, svg);
      // phasor chain: the slit split into M strips, each adding a small arrow; the phase step grows across the slit
      var M = 24, phiTot = 2 * Math.PI * a * yl / (lam * 1e-6 * Lm * 1000), bx0 = wide ? pw + 10 : 10, by0 = wide ? 20 : 300, bw = wide ? 200 : W - 20, bh = wide ? H - 60 : 160;
      el('rect', { x: bx0, y: by0, width: bw, height: bh, rx: 8, fill: c.raised, stroke: c.border }, svg);
      txt(svg, bx0 + bw / 2, by0 + 16, 'adding the waves from across the slit', { size: fs(9.5), fill: c.ink2 });
      var step = phiTot / M, len = 1, px = 0, py = 0, Pts = [[0, 0]], ang = -phiTot / 2;
      for (k = 0; k < M; k++) { px += len * Math.cos(ang + step * (k + 0.5)); py -= len * Math.sin(ang + step * (k + 0.5)); Pts.push([px, py]); }
      var mnx = Math.min.apply(null, Pts.map(function (p) { return p[0]; })), mxx = Math.max.apply(null, Pts.map(function (p) { return p[0]; }));
      var mny = Math.min.apply(null, Pts.map(function (p) { return p[1]; })), mxy = Math.max.apply(null, Pts.map(function (p) { return p[1]; }));
      var sc = Math.min((bw - 30) / M, (bh - 60) / Math.max(1e-9, mxy - mny));
      var cx = bx0 + bw / 2 - sc * (mnx + mxx) / 2, cy = by0 + 26 + (bh - 46) / 2 - sc * (mny + mxy) / 2;
      for (k = 0; k < M; k++) arrow(svg, cx + sc * Pts[k][0], cy + sc * Pts[k][1], cx + sc * Pts[k + 1][0], cy + sc * Pts[k + 1][1], wlRGB(lam), 1.4, 4);
      if (Math.hypot(px, py) * sc > 6) arrow(svg, cx, cy, cx + sc * px, cy + sc * py, c.ink, 2.2, 8);
      txt(svg, bx0 + bw / 2, by0 + bh - 10, 'phase across the slit: ' + (phiTot / (2 * Math.PI)).toFixed(2) + ' cycles', { size: fs(9.5), fill: c.muted });
      var cyc = phiTot / (2 * Math.PI);
      out.innerHTML = 'The central bright band is <strong>' + (2 * y1).toFixed(2) + ' mm</strong> wide (from the first dark fringe on one side to the first on the other, at ±λL/a). Narrow the slit and the pattern <em>widens</em>. ' +
        'At the marked point the waves from opposite edges of the slit differ in phase by ' + cyc.toFixed(2) + ' cycles. ' +
        (Math.abs(cyc - Math.round(cyc)) < 0.04 && Math.round(cyc) >= 1 ? 'That is a whole number of cycles, so the little arrows curl into closed circles and add to <strong>nothing</strong>: a dark fringe.' : cyc < 0.15 ? 'The arrows nearly line up, so the waves add to almost full strength.' : 'The arrows curl round, and the resultant (black arrow) is shorter than the straight chain: brightness ' + (I(yl) * 100).toFixed(1) + '% of the centre.') +
        NOTE + 'Far-field (Fraunhofer) pattern, I = [sin(β)/β]² with β = πa·y/(λL). The phasor chain splits the slit into ' + M + ' strips.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the diffraction grating
     ----------------------------------------------------------------------- */
  FIG['fig-op7-grating'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var NS_ = [2, 3, 4, 5, 6, 8, 10, 15, 20, 30, 50, 100, 200, 500, 1000, 2000, 5000];
    var ni = 3, lpm = 600, src = 0, lam = 590;
    var svgWrap = div('', container);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS;
    var bs = ['One colour', 'Sodium doublet', 'White light'].map(function (l, i) { var b = btn(l, bwrap); b.addEventListener('click', function () { src = i; draw(); }); return b; });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op7-gr-n', label: 'Number of slits lit', min: 0, max: NS_.length - 1, step: 1, value: ni, unit: '', onChange: function (v) { ni = v; draw(); } });
    FIG.slider(ctr, { id: 'op7-gr-d', label: 'Lines per millimetre', min: 100, max: 1200, step: 50, value: lpm, unit: '', onChange: function (v) { lpm = v; draw(); } });
    FIG.slider(ctr, { id: 'op7-gr-l', label: 'Wavelength (one colour)', min: 400, max: 700, step: 5, value: lam, unit: 'nm', onChange: function (v) { lam = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function grat(s, l, d, N, aw) {   // s = sin(theta), l and d in nm
      var g = Math.PI * d * s / l, sg = Math.sin(g), f;
      if (Math.abs(sg) < 1e-9) f = 1; else { f = Math.sin(N * g) / (N * sg); f *= f; }
      return f * sinc2(Math.PI * aw * s / l);
    }
    function draw() {
      bs.forEach(function (b, i) { b.classList.toggle('active', i === src); });
      var N = NS_[ni], d = 1e6 / lpm, aw = d * 0.3;
      setVal(container, 'op7-gr-n', String(N));
      var lines = src === 0 ? [lam] : src === 1 ? [589.0, 589.6] : [];
      var c = C(), W0 = svgWrap.clientWidth || container.clientWidth || 640, wide = W0 >= 620, H = wide ? 300 : 470;
      var A = newSVG(svgWrap, container, H, 'Pattern made by a diffraction grating, with a close-up of the first order'), W = A.W, svg = A.svg, fs = A.fs;
      var pw = wide ? W * 0.62 : W, L = 46, R = pw - 14, NS = Math.min(400, Math.round(R - L));
      // strip of the pattern against sin(theta)
      for (var k = 0; k < NS; k++) {
        var s = -1 + 2 * (k + 0.5) / NS, col = [0, 0, 0];
        if (src === 2) {
          for (var m = -3; m <= 3; m++) { if (m === 0) continue; var lm = d * s / m; if (lm >= 400 && lm <= 700) { var q = rgbOf(lm), e = sinc2(Math.PI * aw * s / lm); col = [col[0] + q[0] * e, col[1] + q[1] * e, col[2] + q[2] * e]; } }
          if (Math.abs(s) < 1 / NS * 1.2) col = [255, 255, 255];
        } else {
          lines.forEach(function (l) { var mm = Math.round(d * s / l), sp = mm * l / d, dist = Math.abs(s - sp) * d / l * N, v = dist < 0.5 * NS / 400 * Math.max(1, N / 200) ? Math.max(grat(sp, l, d, N, aw), 0) : grat(s, l, d, N, aw), q = rgbOf(l); if (N > 50) v = Math.abs(s - sp) < 1.2 / NS ? sinc2(Math.PI * aw * sp / l) : 0; col = [col[0] + q[0] * Math.sqrt(v), col[1] + q[1] * Math.sqrt(v), col[2] + q[2] * Math.sqrt(v)]; });
        }
        el('rect', { x: (L + (R - L) * k / NS).toFixed(1), y: 10, width: ((R - L) / NS + 0.6).toFixed(1), height: 40, fill: 'rgb(' + Math.min(255, Math.round(col[0])) + ',' + Math.min(255, Math.round(col[1])) + ',' + Math.min(255, Math.round(col[2])) + ')' }, svg);
      }
      txt(svg, (L + R) / 2, 64, 'the pattern on a screen far away', { size: fs(9.5), fill: c.muted });
      var o = { L: L, R: R, T: 78, B: wide ? H - 44 : 230, x0: -1, x1: 1, y0: 0, y1: 1.05, xt: [[-1, '−90°'], [-0.5, '−30°'], [0, '0'], [0.5, '30°'], [1, '90°']], yt: src === 2 ? [] : [[0, '0'], [0.5, '0.5'], [1, '1']], xl: 'angle from the straight-through direction' };
      var ax = axes(svg, c, fs, o);
      if (src < 2) {
        lines.forEach(function (l, li) {
          var P = [], Ns = 2400;
          for (k = 0; k <= Ns; k++) P.push(-1 + 2 * k / Ns);
          for (var mm = -Math.floor(d / l); mm <= Math.floor(d / l); mm++) { var sp = mm * l / d; for (var j = -6; j <= 6; j++) P.push(sp + j * l / (N * d) / 3); }
          P = P.filter(function (x) { return x >= -1 && x <= 1; }).sort(function (x, y) { return x - y; });
          poly(svg, P.map(function (x) { return [x, grat(x, l, d, N, aw)]; }), ax.X, ax.Y, { stroke: li ? AMBER : wlRGB(l), 'stroke-width': N > 100 ? 1.2 : 1.8, opacity: lines.length > 1 ? 0.75 : 1 });
        });
        var Pe = []; for (k = 0; k <= 400; k++) { var x = -1 + 2 * k / 400; Pe.push([x, sinc2(Math.PI * aw * x / lines[0])]); }
        poly(svg, Pe, ax.X, ax.Y, { stroke: c.faint, 'stroke-dasharray': '4 3', 'stroke-width': 1.1 });
      } else {
        [1].forEach(function (m) { var s0 = 400 * m / d, s1 = 700 * m / d; if (s0 < 1) { txt(svg, ax.X((s0 + Math.min(1, s1)) / 2), o.T + 14, 'order ' + m, { size: fs(9.5), fill: c.ink2 }); txt(svg, ax.X(-(s0 + Math.min(1, s1)) / 2), o.T + 14, 'order ' + (-m), { size: fs(9.5), fill: c.ink2 }); } });
        txt(svg, ax.X(0), o.T + 34, 'white', { size: fs(9.5), fill: c.ink2 });
        txt(svg, (L + R) / 2, (o.T + o.B) / 2 + 10, 'Each order is a spectrum, violet nearest the centre.', { size: fs(10), fill: c.muted });
      }
      // close-up of the first order: the sodium doublet (or the chosen line)
      var zx = wide ? pw + 30 : 46, zt = wide ? 24 : 290, zr = W - 14, zb = H - 44;
      var lc = src === 0 ? lam : 589.3, span = Math.max(1.6, Math.min(150, 2.5 * lc / N)), sd = span > 40 ? 2 : 0;
      txt(svg, (zx + zr) / 2, zt, src === 2 ? 'close-up: first order near 589 nm' : 'close-up of the first order', { size: fs(9.5), fill: c.ink2, weight: 600 });
      var oz = { L: zx, R: zr, T: zt + 12, B: zb, x0: lc - span, x1: lc + span, y0: 0, y1: 1.05, xt: [[lc - span * 0.6, (lc - span * 0.6).toFixed(sd ? 0 : 1)], [lc, lc.toFixed(sd ? 0 : 1)], [lc + span * 0.6, (lc + span * 0.6).toFixed(sd ? 0 : 1) + ' nm']], yt: [], xl: 'wavelength (nm)' };
      var az = axes(svg, c, fs, oz), zl = src === 2 ? [589.0, 589.6] : lines, tot = [];
      for (k = 0; k <= 900; k++) { var lw = lc - span + 2 * span * k / 900, sum = 0; zl.forEach(function (l) { sum += grat(lw / d, l, d, N, aw) / sinc2(Math.PI * aw / d); }); tot.push([lw, Math.min(1.05, sum)]); }
      poly(svg, tot, az.X, az.Y, { stroke: src === 0 ? wlRGB(lam) : AMBER, 'stroke-width': 2 });
      var Rp = N, res = 589.3 / N;
      out.innerHTML = 'Bright orders appear where neighbouring slits differ in path by whole wavelengths: d sin θ = mλ, with d = ' + (d / 1000).toFixed(2) + ' µm. ' +
        (src === 2 ? 'White light is spread into a spectrum in each order, and the higher orders overlap. ' : 'With <strong>' + N + '</strong> slits each order is about ' + N + ' times narrower than the spacing between orders. ') +
        'The first order resolves wavelengths about λ/N = <strong>' + (res < 0.1 ? res.toFixed(3) : res.toFixed(2)) + ' nm</strong> apart. ' +
        (src === 1 ? (N >= 1000 ? 'Enough to separate the two yellow sodium lines, 0.6 nm apart.' : 'The two sodium lines, 0.6 nm apart, need about 1000 slits to be seen as two. Light more of the grating.') : '') +
        NOTE + 'Slit openings 0.3 of the spacing; dashed curve: pattern of one slit. Close-up axis in wavelength terms, λ = d sin θ. A real grating has tens of thousands of lines.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the Airy disc and Rayleigh's criterion
     ----------------------------------------------------------------------- */
  FIG['fig-op7-airy'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var sep = 1.22, b2 = 1, over = false, timer = null;
    var wrap = div('', container);
    var cv = document.createElement('canvas'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Images of two stars seen through a circular aperture'); wrap.appendChild(cv);
    var svgWrap = div('', container);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS + 'margin-top:0.6rem;';
    var bs = ['Normal exposure', 'Overexposed (shows the rings)'].map(function (l, i) { var b = btn(l, bwrap); b.addEventListener('click', function () { over = i === 1; render(); }); return b; });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op7-ai-s', label: 'Separation of the two stars', min: 0, max: 3, step: 0.02, value: sep, unit: 'λ/D', onChange: function (v) { sep = v; later(); } });
    FIG.slider(ctr, { id: 'op7-ai-b', label: 'Brightness of the second star', min: 0.05, max: 1, step: 0.05, value: b2, unit: '', onChange: function (v) { b2 = v; later(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function later() { clearTimeout(timer); timer = setTimeout(render, 15); }
    function I2(x, y) { return airyI(Math.PI * Math.hypot(x + sep / 2, y)) + b2 * airyI(Math.PI * Math.hypot(x - sep / 2, y)); }
    function render() {
      bs.forEach(function (b, i) { b.classList.toggle('active', (i === 1) === over); });
      var Sx = 420, Sy = 200, xr = 3.6, yr = xr * Sy / Sx, off = document.createElement('canvas'); off.width = Sx; off.height = Sy;
      var ctx = off.getContext('2d'), img = ctx.createImageData(Sx, Sy), g = over ? 25 : 1.2;
      for (var iy = 0; iy < Sy; iy++) for (var ix = 0; ix < Sx; ix++) {
        var x = ((ix + 0.5) / Sx * 2 - 1) * xr, y = ((iy + 0.5) / Sy * 2 - 1) * yr, v = Math.min(1, I2(x, y) * g), w = Math.pow(v, 0.6), o = 4 * (iy * Sx + ix);
        img.data[o] = Math.round(255 * w); img.data[o + 1] = Math.round(245 * w); img.data[o + 2] = Math.round(225 * w); img.data[o + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
      blitCanvas(cv, wrap, container, off, 300);
      var c = C(), A = newSVG(svgWrap, container, 210, 'Brightness along the line through both star images'), W = A.W, svg = A.svg, fs = A.fs;
      var top = 1 + b2 + 0.05, P = [], P1 = [], P2 = [];
      var o = { L: 46, R: W - 14, T: 12, B: 168, x0: -xr, x1: xr, y0: 0, y1: Math.max(1.05, Math.min(2.1, top)), xt: [[-3, '−3'], [-2, '−2'], [-1, '−1'], [0, '0'], [1, '1'], [2, '2'], [3, '3 λ/D']], yt: [[0, '0'], [1, '1']], xl: 'angle (in units of λ/D)' };
      var ax = axes(svg, c, fs, o);
      for (var k = 0; k <= 700; k++) { var x2 = -xr + 2 * xr * k / 700, p1 = airyI(Math.PI * Math.abs(x2 + sep / 2)), p2 = b2 * airyI(Math.PI * Math.abs(x2 - sep / 2)); P.push([x2, p1 + p2]); P1.push([x2, p1]); P2.push([x2, p2]); }
      poly(svg, P1, ax.X, ax.Y, { stroke: BLUE, 'stroke-dasharray': '4 3', 'stroke-width': 1.3 });
      poly(svg, P2, ax.X, ax.Y, { stroke: RED, 'stroke-dasharray': '4 3', 'stroke-width': 1.3 });
      poly(svg, P, ax.X, ax.Y, { stroke: c.ink, 'stroke-width': 2.2 });
      // dip between the peaks (equal stars)
      var mid = I2(0, 0), pk = Math.max(I2(-sep / 2, 0), I2(sep / 2, 0)), lo = Infinity;
      for (k = 0; k <= 200; k++) { var xx = -sep / 2 + sep * k / 200; lo = Math.min(lo, I2(xx, 0)); }
      var dip = lo / pk, verdict = sep < 0.8 ? 'The two images merge into one blob: <strong>not resolved</strong>.' : dip > 0.97 ? 'There is hardly any dip between them: <strong>not resolved</strong>.' : Math.abs(sep - 1.22) < 0.03 ? 'This is <strong>Rayleigh’s criterion</strong>: the peak of one image sits on the first dark ring of the other, and the brightness dips to about ' + Math.round(dip * 100) + '% between them.' : sep < 1.22 ? 'There is a shallow dip (to ' + Math.round(dip * 100) + '% of the peak): a careful observer may just tell there are two.' : 'A clear dip, to ' + Math.round(dip * 100) + '% of the peak: <strong>resolved</strong>.';
      function arc(D) { return sep * 550e-9 / D * 206265; }
      function aFmt(v) { return v >= 60 ? (v / 60).toFixed(1) + '′' : v >= 1 ? v.toFixed(1) + '″' : v.toFixed(3) + '″'; }
      out.innerHTML = verdict + ' At 550 nm, a separation of ' + sep.toFixed(2) + ' λ/D is ' + aFmt(arc(0.003)) + ' for an eye with a 3 mm pupil, ' + aFmt(arc(0.1)) + ' for a 10 cm telescope and ' + aFmt(arc(2.4)) + ' for the 2.4 m Hubble Space Telescope.' +
        (b2 < 0.5 ? ' A faint companion is harder to see: it can hide in the bright star’s rings.' : '') +
        NOTE + 'Ideal circular aperture of diameter D, no atmosphere. I = [2J₁(v)/v]², v = πDθ/λ. Light from two stars adds in intensity: they are incoherent.</span>';
      void mid;
    }
    render();
    onResize(render);
    onTheme(render);
  };

  /* -----------------------------------------------------------------------
     Figure: Fresnel diffraction by a round hole and a round disc
     ----------------------------------------------------------------------- */
  FIG['fig-op7-fresnel'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var disc = false, lz = Math.log10(0.5), lam = 633e-9, a = 1e-3, timer = null;
    var wrap = div('', container); wrap.style.cssText = 'display:flex;justify-content:center;';
    var cv = document.createElement('canvas'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Diffraction pattern on a screen behind a round hole or disc'); wrap.appendChild(cv);
    var svgWrap = div('', container);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS + 'margin-top:0.6rem;';
    var bs = ['Round hole', 'Round disc'].map(function (l, i) { var b = btn(l, bwrap); b.addEventListener('click', function () { disc = i === 1; render(); }); return b; });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op7-fr-z', label: 'Distance to the screen', min: -1.7, max: 1.3, step: 0.01, value: lz, unit: '', onChange: function (v) { lz = v; later(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function later() { clearTimeout(timer); timer = setTimeout(render, 25); }
    function profile(z, Rv, NR) {
      var k = 2 * Math.PI / lam, NF = a * a / (lam * z), ns = Math.min(9000, Math.ceil(24 * (NF + Rv * a / (lam * z))) + 400), dr = a / ns, res = [];
      for (var i = 0; i <= NR; i++) {
        var r = Rv * i / NR, re = 0, im = 0, q = k * r / z;
        for (var j = 0; j < ns; j++) { var p = (j + 0.5) * dr, ph = k * p * p / (2 * z), b = besselJ(0, q * p) * p; re += Math.cos(ph) * b; im += Math.sin(ph) * b; }
        re *= dr * k / z; im *= dr * k / z;
        // U = -i (re + i im) exp(i k r^2 / 2z)
        var ur = im, ui = -re, ph2 = k * r * r / (2 * z), Ur = ur * Math.cos(ph2) - ui * Math.sin(ph2), Ui = ur * Math.sin(ph2) + ui * Math.cos(ph2);
        if (disc) { Ur = 1 - Ur; Ui = -Ui; }
        res.push(Ur * Ur + Ui * Ui);
      }
      return res;
    }
    function render() {
      bs.forEach(function (b, i) { b.classList.toggle('active', (i === 1) === disc); });
      var z = Math.pow(10, lz), NF = a * a / (lam * z);
      setVal(container, 'op7-fr-z', z < 1 ? Math.round(z * 100) + ' cm' : z.toFixed(z < 10 ? 1 : 0) + ' m');
      var Rv = 1.6 * a + 1.6 * lam * z / a, NR = 260, prof = profile(z, Rv, NR), mx = 0;
      prof.forEach(function (v) { mx = Math.max(mx, v); });
      var S = 260, off = document.createElement('canvas'); off.width = S; off.height = S;
      var ctx = off.getContext('2d'), img = ctx.createImageData(S, S), norm = disc ? Math.max(1.6, mx) : mx < 0.8 ? mx : Math.max(1.2, mx);
      for (var iy = 0; iy < S; iy++) for (var ix = 0; ix < S; ix++) {
        var rr = Math.hypot(ix + 0.5 - S / 2, iy + 0.5 - S / 2) / (S / 2) * Rv, t = rr / Rv * NR, i0 = Math.floor(t), f = t - i0, v;
        v = i0 >= NR ? prof[NR] : prof[i0] * (1 - f) + prof[i0 + 1] * f;
        var w = Math.pow(Math.min(1, v / norm), 0.6), o = 4 * (iy * S + ix);
        img.data[o] = Math.round(255 * w); img.data[o + 1] = Math.round(70 * w); img.data[o + 2] = Math.round(60 * w); img.data[o + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
      var Wc = Math.min(280, Math.max(200, Math.round((container.clientWidth || 600) * 0.5))), dpr = window.devicePixelRatio || 1;
      cv.width = Math.round(Wc * dpr); cv.height = Math.round(Wc * dpr);
      var cx = cv.getContext('2d'); cx.imageSmoothingEnabled = true; cx.drawImage(off, 0, 0, cv.width, cv.height);
      // geometric shadow edge
      cx.strokeStyle = 'rgba(255,255,255,0.55)'; cx.setLineDash([4 * dpr, 4 * dpr]); cx.lineWidth = dpr; cx.beginPath(); cx.arc(cv.width / 2, cv.height / 2, a / Rv * cv.width / 2, 0, 2 * Math.PI); cx.stroke();
      cv.style.setProperty('width', Wc + 'px', 'important'); cv.style.setProperty('height', Wc + 'px', 'important');
      var c = C(), A = newSVG(svgWrap, container, 210, 'Brightness across the screen'), W = A.W, svg = A.svg, fs = A.fs;
      var small = !disc && mx < 0.8, ymax = small ? Math.ceil(mx * 1.15 * 20) / 20 : Math.max(1.2, Math.ceil(mx * 1.1 * 2) / 2), Rmm = Rv * 1000;
      var o = { L: 46, R: W - 14, T: 12, B: 168, x0: -Rmm, x1: Rmm, y0: 0, y1: ymax, xt: (function () { var st = Rmm > 12 ? 10 : Rmm > 6 ? 5 : Rmm > 3 ? 2 : 1, T = []; for (var v = -Math.floor(Rmm / st) * st; v <= Rmm + 1e-9; v += st) T.push([v, (v < 0 ? '−' : '') + Math.abs(v) + (v + st > Rmm ? ' mm' : '')]); return T; })(), yt: small ? [[0, '0'], [ymax, ymax.toFixed(2)]] : [[0, '0'], [1, '1']].concat(ymax >= 3 ? [[Math.floor(ymax), String(Math.floor(ymax))]] : []), xl: 'position on the screen (mm)' };
      var ax = axes(svg, c, fs, o), P = [];
      for (var i = NR; i >= 0; i--) P.push([-Rv * i / NR * 1000, prof[i]]);
      for (i = 1; i <= NR; i++) P.push([Rv * i / NR * 1000, prof[i]]);
      [-1, 1].forEach(function (s) { el('line', { x1: ax.X(s), y1: o.T, x2: ax.X(s), y2: o.B, stroke: c.faint, 'stroke-dasharray': '3 3' }, svg); });
      if (!small) el('line', { x1: o.L, y1: ax.Y(1), x2: o.R, y2: ax.Y(1), stroke: c.faint, 'stroke-width': 1 }, svg);
      poly(svg, P, ax.X, ax.Y, { stroke: RED, 'stroke-width': 1.8 });
      var regime = NF > 8 ? 'The screen is close (Fresnel number ' + NF.toFixed(0) + '): the pattern still looks like the shadow, with fringes crowded near its edge (dashed).' :
        NF > 0.6 ? 'Fresnel number ' + NF.toFixed(1) + ': the <strong>Fresnel</strong> regime. The fringes have spread across the whole pattern and change quickly with distance.' :
        'Fresnel number ' + NF.toFixed(2) + ': the far field, or <strong>Fraunhofer</strong> regime. The pattern now keeps its shape and just grows with distance' + (disc ? '.' : ': for a round hole it is the Airy pattern of Figure 5, spread far wider than the hole, so it is dim (image brightened to show it).');
      var centre = prof[0];
      out.innerHTML = regime + ' ' + (disc ? 'At the very centre of the disc’s shadow there is a bright spot, <strong>' + Math.round(centre * 100) + '%</strong> as bright as the unobstructed light: the Poisson spot. Waves from every point on the rim travel the same distance to the centre and arrive in step.' :
        'The centre is <strong>' + centre.toFixed(2) + '×</strong> the brightness of the light falling on the hole.' + (NF > 0.6 ? ' Move the screen and it swings between dark and up to four times as bright, as the hole holds an even or odd number of Fresnel zones (' + NF.toFixed(1) + ' here).' : '')) +
        NOTE + 'Hole or disc 2 mm across, red laser light (633 nm), in the Fresnel approximation. Brightness relative to the light without any obstacle. Dashed: the edge of the geometric shadow.</span>';
    }
    render();
    onResize(render);
  };

  /* -----------------------------------------------------------------------
     Figure: the Fresnel zone plate
     ----------------------------------------------------------------------- */
  FIG['fig-op7-zone'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Nz = 16, lam = 550, lam0 = 550, f0 = 0.5;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op7-zp-n', label: 'Number of zones', min: 2, max: 40, step: 2, value: Nz, unit: '', onChange: function (v) { Nz = v; draw(); } });
    FIG.slider(ctr, { id: 'op7-zp-l', label: 'Wavelength of the light', min: 400, max: 700, step: 5, value: lam, unit: 'nm', onChange: function (v) { lam = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function onAxis(z) {   // z in metres
      var k = 2 * Math.PI / (lam * 1e-9), re = 0, im = 0;
      for (var n = 0; n < Nz; n += 2) {     // open zones: 1st, 3rd, ...
        var p1 = k * n * lam0 * 1e-9 * f0 / (2 * z), p2 = k * (n + 1) * lam0 * 1e-9 * f0 / (2 * z);
        re += Math.cos(p1) - Math.cos(p2); im += Math.sin(p1) - Math.sin(p2);
      }
      return re * re + im * im;
    }
    function draw() {
      var c = C(), W0 = svgWrap.clientWidth || container.clientWidth || 640, wide = W0 >= 600, H = wide ? 280 : 520;
      var A = newSVG(svgWrap, container, H, 'A Fresnel zone plate and the brightness along its axis'), W = A.W, svg = A.svg, fs = A.fs;
      var D = wide ? Math.min(240, H - 40) : Math.min(W - 40, 230), cx = wide ? D / 2 + 14 : W / 2, cy = wide ? H / 2 - 6 : D / 2 + 12, Rmax = D / 2, rN = Math.sqrt(Nz);
      el('circle', { cx: cx, cy: cy, r: Rmax + 4, fill: c.ink }, svg);
      for (var n = Nz; n >= 1; n--) el('circle', { cx: cx, cy: cy, r: (Rmax * Math.sqrt(n) / rN).toFixed(2), fill: n % 2 ? '#fff7d6' : c.ink }, svg);
      txt(svg, cx, cy + Rmax + 22, 'zone radii grow as √n', { size: fs(9.5), fill: c.muted });
      var f = f0 * lam0 / lam, gx = wide ? D + 84 : 46, gt = wide ? 14 : D + 50;
      var peak = Math.pow(2 * Math.ceil(Nz / 2), 2);
      var o = { L: gx, R: W - 14, T: gt, B: H - 44, x0: 0.05, x1: 1, y0: 0, y1: peak * 1.08, xt: [[0.1, '0.1'], [0.25, '0.25'], [0.5, '0.5'], [0.75, '0.75'], [1, '1 m']], yt: [[0, '0'], [peak, String(peak)]], xl: 'distance behind the plate (m)', yl: 'brightness on the axis' };
      var ax = axes(svg, c, fs, o), P = [];
      for (var k = 0; k <= 1500; k++) { var z = 0.05 + 0.95 * k / 1500; P.push([z, onAxis(z)]); }
      for (var m = 1; m <= 9; m += 2) { var zm = f / m; if (zm > 0.05 && zm < 1) { P.push([zm, onAxis(zm)]); } }
      P.sort(function (p, q) { return p[0] - q[0]; });
      poly(svg, P, ax.X, ax.Y, { stroke: wlRGB(lam), 'stroke-width': 1.8 });
      [1, 3, 5].forEach(function (m) { var zm = f / m; if (zm > 0.06 && zm < 1) txt(svg, ax.X(zm), ax.Y(peak) - 5, m === 1 ? 'f' : 'f/' + m, { size: fs(10), fill: c.ink2, weight: 600 }); });
      el('line', { x1: o.L, y1: ax.Y(1), x2: o.R, y2: ax.Y(1), stroke: c.faint, 'stroke-dasharray': '3 3' }, svg);
      var r1 = Math.sqrt(lam0 * 1e-9 * f0) * 1000;
      out.innerHTML = 'Clear rings let through only the Fresnel zones whose waves arrive at the focus in step, and dark rings block the zones that would cancel them. At the focus, <strong>' + (f * 100).toFixed(0) + ' cm</strong> behind the plate, the light is <strong>' + peak + '×</strong> brighter than without the plate (dashed line at 1). ' +
        'Focal length f = r₁²/λ depends on wavelength: change the colour and the focus moves, far more than for a glass lens. Weaker foci also appear at f/3, f/5, …, where each ring spans three or five zones.' +
        NOTE + 'Plate designed for ' + lam0 + ' nm with a focal length of ' + (f0 * 100) + ' cm: innermost zone radius ' + r1.toFixed(2) + ' mm. Brightness on the axis only; the higher-order foci are as bright on the axis but 3 and 5 times smaller, so they carry much less power.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-op7'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Light passes through a single slit. If the slit is made narrower, the central bright band on a distant screen…', options: ['Gets narrower', 'Gets wider', 'Stays the same', 'Disappears'], answer: 1, explanation: 'The first dark fringe is at sin θ = λ/a: the narrower the slit, the more the light spreads.' },
      { question: 'Why can you hear someone round a corner but not see them?', options: ['Sound is faster than light', 'Sound wavelengths (around a metre) are comparable to doorways, while light’s are a million times smaller', 'Light cannot diffract', 'Walls absorb light but not sound'], answer: 1, explanation: 'Diffraction spreads a wave by an angle of about λ/a; for light passing a doorway this is about a millionth of a radian.' },
      { question: 'For a diffraction grating with line spacing d, bright orders appear where…', options: ['d sin θ = mλ', 'd = mλ sin θ', 'sin θ = d/λ', 'd sin θ = (m + ½)λ'], answer: 0, explanation: 'Light from neighbouring lines differs in path by a whole number of wavelengths.' },
      { question: 'The resolving power λ/Δλ of a grating used in order m with N lines lit is…', options: ['m/N', 'mN', 'N/m', 'N²'], answer: 1, explanation: 'More lines make each order sharper; higher orders spread the spectrum further.' },
      { question: 'The angular radius of the first dark ring of the Airy pattern of an aperture of diameter D is…', options: ['λ/D', '1.22λ/D', '2.44λ/D', '0.5λ/D'], answer: 1, explanation: 'The first zero of J₁ sets the factor 1.22. The Rayleigh criterion uses the same angle.' },
      { question: 'Doubling the diameter of a telescope’s main mirror makes its smallest resolvable angle…', options: ['Twice as large', 'Half as large', 'Unchanged', 'Four times smaller'], answer: 1, explanation: 'θ ≈ 1.22λ/D, ignoring the blurring of the atmosphere.' },
      { question: 'The bright Poisson spot appears…', options: ['At the centre of the shadow of a round disc', 'At the edge of a slit', 'Only with lasers', 'At the focus of a lens'], answer: 0, explanation: 'Waves from every point on the rim of the disc travel equal distances to the centre and arrive in step.' },
      { question: 'Fraunhofer (far-field) diffraction applies when the Fresnel number a²/(λL) is…', options: ['Much larger than 1', 'Much smaller than 1', 'Exactly 1', 'Negative'], answer: 1, explanation: 'Far from the aperture, or with a lens focusing the light, the pattern keeps its shape and only grows.' },
      { question: 'A Fresnel zone plate focuses light by…', options: ['Refraction in glass', 'Blocking alternate Fresnel zones, so that the waves reaching the focus all add in step', 'Total internal reflection', 'Absorbing red light'], answer: 1, explanation: 'Its focal length r₁²/λ depends strongly on wavelength.' },
      { question: 'Super-resolution microscopes such as STED beat the diffraction limit by…', options: ['Using bigger lenses', 'Switching fluorescent molecules on and off so that nearby ones are not seen at the same time', 'Using shorter exposure times', 'Using X-rays'], answer: 1, explanation: 'The optics are still diffraction-limited; the trick is in controlling which molecules glow.' }
    ]);
  };
})();
