/* ==========================================================================
   RNLearn — Light in Matter (Rays and Waves, Part 9)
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
  var OP_PART = 9;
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
    { name: 'Colours and absorption', color: '#d97706' },
    { name: 'Electrons in matter', color: '#0e7490' },
    { name: 'Controlling light in matter', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1760', icon: '🧪', era: 0, sec: 5, title: 'Lambert’s law', text: 'Johann Heinrich Lambert states that each equal thickness of an absorbing material removes the same fraction of the light, building on Pierre Bouguer’s work of 1729.' },
    { year: '1823', icon: '🪞', era: 0, sec: 6, title: 'Fresnel’s equations', text: 'Augustin Fresnel presents the formulas for how much light of each polarisation a surface reflects and transmits, and the phase shifts in total internal reflection.' },
    { year: '1836', icon: '🌈', era: 0, sec: 4, title: 'Cauchy’s dispersion formula', text: 'Augustin-Louis Cauchy gives a formula for how the refractive index of glass rises towards the blue, still used for transparent materials.' },
    { year: '1852', icon: '🧫', era: 0, sec: 5, title: 'Beer’s law', text: 'August Beer shows that absorption in a solution grows with the concentration of the dissolved substance, completing the Beer–Lambert law used in every chemistry laboratory.' },
    { year: '1862', icon: '↩️', era: 1, sec: 4, title: 'Anomalous dispersion', text: 'François-Pierre Le Roux finds that iodine vapour bends red light more than blue. Near an absorption line, the usual order of colours is reversed.' },
    { year: '1871', icon: '🌤️', era: 1, sec: 7, title: 'Why the sky is blue', text: 'Lord Rayleigh shows that particles much smaller than the wavelength scatter light in proportion to 1/λ⁴, so the sky is blue and sunsets are red.' },
    { year: '1878', icon: '⚛️', era: 1, sec: 3, title: 'Oscillators in matter', text: 'Hendrik Lorentz, and independently Ludvig Lorenz, relate the refractive index to the response of the particles in a material. Lorentz’s later electron theory explains dispersion and absorption with charges on springs.' },
    { year: '1900', icon: '🥈', era: 1, sec: 5, title: 'The Drude model', text: 'Paul Drude treats the electrons in a metal as a free gas, explaining why metals reflect light below their plasma frequency.' },
    { year: '1908', icon: '☁️', era: 1, sec: 7, title: 'Mie scattering', text: 'Gustav Mie calculates scattering by spheres of any size, explaining the colours of gold colloids and why clouds are white.' },
    { year: '1999', icon: '🐢', era: 2, sec: 8, title: 'Light at bicycle speed', text: 'Lene Hau’s group slows a light pulse to 17 metres per second in an ultracold gas of sodium atoms, using an extreme form of dispersion.' }
  ];
  FIG['fig-op9-timeline'] = function (figEl) {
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
  function nk(re, im) { var m = Math.hypot(re, im); return [Math.sqrt(Math.max(0, (m + re) / 2)), Math.sqrt(Math.max(0, (m - re) / 2))]; }
  function eV2nm(e) { return 1239.84 / e; }
  function visBand(svg, ax, o, x0, x1, c) {
    el('rect', { x: Math.min(ax.X(x0), ax.X(x1)), y: o.T, width: Math.abs(ax.X(x1) - ax.X(x0)), height: o.B - o.T, fill: c.raised, opacity: 0.9 }, svg);
    for (var k = 0; k < 30; k++) { var e = x0 + (x1 - x0) * (k + 0.5) / 30, l = x0 > 100 || x1 > 100 ? e : eV2nm(e), xa = ax.X(x0 + (x1 - x0) * k / 30), xb = ax.X(x0 + (x1 - x0) * (k + 1) / 30); el('rect', { x: Math.min(xa, xb), y: o.B + 1, width: Math.abs(xb - xa) + 0.5, height: 4, fill: wlRGB(l) }, svg); }
  }

  /* -----------------------------------------------------------------------
     Figure: the Lorentz oscillator
     ----------------------------------------------------------------------- */
  FIG['fig-op9-lorentz'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var E0 = 10, Ep = 11.2, g = 0.3;
    var PRE = [['Glass-like', 10, 11.2, 0.3], ['Dye-like', 2.3, 0.5, 0.25]];
    var svgWrap = div('', container);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS;
    var bs = PRE.map(function (q) { var b = btn(q[0], bwrap); b.addEventListener('click', function () { E0 = q[1]; Ep = q[2]; g = q[3]; [['op9-lo-e', E0], ['op9-lo-p', Ep], ['op9-lo-g', g]].forEach(function (z) { var e = container.querySelector('#' + z[0]); if (e) e.value = z[1]; setVal(container, z[0], z[1] + ' eV'); }); draw(); }); return b; });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op9-lo-e', label: 'Resonance (photon energy)', min: 1.5, max: 15, step: 0.1, value: E0, unit: 'eV', onChange: function (v) { E0 = v; draw(); } });
    FIG.slider(ctr, { id: 'op9-lo-p', label: 'Strength', min: 0.5, max: 18, step: 0.1, value: Ep, unit: 'eV', onChange: function (v) { Ep = v; draw(); } });
    FIG.slider(ctr, { id: 'op9-lo-g', label: 'Damping', min: 0.05, max: 3, step: 0.05, value: g, unit: 'eV', onChange: function (v) { g = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function eps(e) { var a = E0 * E0 - e * e, b = g * e, d = a * a + b * b; return [1 + Ep * Ep * a / d, Ep * Ep * b / d]; }
    function NK(e) { var z = eps(e); return nk(z[0], z[1]); }
    function draw() {
      bs.forEach(function (b, i) { b.classList.toggle('active', PRE[i][1] === E0 && PRE[i][2] === Ep && PRE[i][3] === g); });
      var c = C(), W0 = svgWrap.clientWidth || container.clientWidth || 640, wide = W0 >= 600, H = wide ? 280 : 400;
      var A = newSVG(svgWrap, container, H, 'Refractive index and extinction coefficient of a Lorentz oscillator against photon energy'), W = A.W, svg = A.svg, fs = A.fs;
      var xmax = Math.max(6, Math.min(20, E0 * 1.8)), sw = wide ? 120 : 0;
      var o = { L: 46, R: W - 14 - sw, T: 14, B: H - 44, x0: 0, x1: xmax, y0: 0, y1: 4, xt: [0, 0.25, 0.5, 0.75, 1].map(function (f, i) { var v = Math.round(xmax * f * 10) / 10; return [v, v + (i === 4 ? ' eV' : '')]; }), yt: [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4']], xl: 'photon energy (visible light: 1.65 to 3.1 eV, shaded)' };
      var ax = { X: function (v) { return o.L + v / xmax * (o.R - o.L); } };
      visBand(svg, ax, o, 1.65, 3.1, c);
      ax = axes(svg, c, fs, o);
      var Pn = [], Pk = [];
      for (var k = 1; k <= 800; k++) { var e = xmax * k / 800, q = NK(e); Pn.push([e, Math.min(4.2, q[0])]); Pk.push([e, Math.min(4.2, q[1])]); }
      var cg = clipG(svg, o.L, o.T - 2, o.R - o.L, o.B - o.T + 2);
      poly(cg, Pn, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.2 });
      poly(cg, Pk, ax.X, ax.Y, { stroke: RED, 'stroke-width': 2.2 });
      el('line', { x1: o.L, y1: ax.Y(1), x2: o.R, y2: ax.Y(1), stroke: c.faint, 'stroke-dasharray': '4 3' }, svg);
      txt(svg, o.R - 4, o.T + 12, 'refractive index n', { anchor: 'end', size: fs(9.5), fill: BLUE });
      txt(svg, o.R - 4, o.T + 26, 'absorption (extinction coefficient κ)', { anchor: 'end', size: fs(9.5), fill: RED });
      // colour of a 10 micrometre layer
      function T(l) { var q = NK(eV2nm(l)), r = Math.pow((q[0] - 1) / (q[0] + 1), 2); return (1 - r) * (1 - r) * Math.exp(-4 * Math.PI * q[1] * 1000 / l); }
      var col = specColour(T, 1.05);
      if (wide) {
        el('rect', { x: W - sw + 6, y: o.T + 30, width: sw - 20, height: 80, rx: 8, fill: col, stroke: c.border }, svg);
        txt(svg, W - sw / 2 - 4, o.T + 126, 'a 1 µm layer', { size: fs(9.5), fill: c.muted });
        txt(svg, W - sw / 2 - 4, o.T + 140, 'in white light', { size: fs(9.5), fill: c.muted });
      }
      var nb = NK(3.1)[0], nr = NK(1.65)[0], ng = NK(2.25), kv = Math.max(NK(1.65)[1], NK(2.25)[1], NK(3.1)[1]);
      out.innerHTML = (kv < 0.01 ? 'The resonance is far from visible light, so the material is <strong>transparent</strong> in the visible, with n = ' + ng[0].toFixed(3) + ' at 550 nm. ' + (nb > nr ? 'The index rises towards the blue (' + nr.toFixed(3) + ' in the red, ' + nb.toFixed(3) + ' in the violet): <strong>normal dispersion</strong>, because blue light is closer to the resonance.' : '') :
        'The resonance falls in or near the visible, so the material <strong>absorbs</strong> some colours. Near the absorption peak the index falls with rising frequency: <strong>anomalous dispersion</strong>.') +
        ' Above the resonance n drops below 1. ' + (wide ? '' : 'A 1 µm layer looks <span style="display:inline-block;width:1.2em;height:0.9em;vertical-align:middle;border:1px solid var(--border);background:' + col + '"></span> in white light.') +
        NOTE + 'One Lorentz oscillator: ε = 1 + E<sub>p</sub>²/(E₀² − E² − iγE), n + iκ = √ε. Real glass has several resonances in the ultraviolet and infrared, and its absorption falls away from them much faster than this simple model suggests.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: dispersion of real materials
     ----------------------------------------------------------------------- */
  FIG['fig-op9-disp'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var keys = ['silica', 'bk7', 'f2', 'sf11', 'water'], mat = 'bk7', lam = 800;
    var svgWrap = div('', container);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS;
    var NAMES = { silica: 'Fused silica', bk7: 'Crown glass', f2: 'Flint glass', sf11: 'Dense flint', water: 'Water' };
    var bs = keys.map(function (k) { var b = btn(NAMES[k], bwrap); b.addEventListener('click', function () { mat = k; if (k === 'water' && lam > 700) { lam = 589; var e = container.querySelector('#op9-di-l'); if (e) e.value = lam; } draw(); }); return b; });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op9-di-l', label: 'Wavelength', min: 400, max: 1600, step: 5, value: lam, unit: 'nm', onChange: function (v) { lam = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function n(l) { return nOf(mat, l / 1000); }
    function d1(l) { var h = 1; return (n(l + h) - n(l - h)) / (2 * h); }
    function d2(l) { var h = 2; return (n(l + h) - 2 * n(l) + n(l - h)) / (h * h); }
    function draw() {
      bs.forEach(function (b, i) { b.classList.toggle('active', keys[i] === mat); });
      var lmax = mat === 'water' ? 700 : 1600;
      if (lam > lmax) lam = lmax;
      setVal(container, 'op9-di-l', lam + ' nm');
      var c = C(), W0 = svgWrap.clientWidth || container.clientWidth || 640, H = W0 >= 600 ? 270 : 330;
      var A = newSVG(svgWrap, container, H, 'Refractive index and group index against wavelength'), W = A.W, svg = A.svg, fs = A.fs;
      var lo = Infinity, hi = -Infinity, Pn = [], Pg = [];
      for (var l = 400; l <= lmax; l += 5) { var nn = n(l), ng = nn - l * d1(l); Pn.push([l, nn]); Pg.push([l, ng]); lo = Math.min(lo, nn); hi = Math.max(hi, ng); }
      lo = Math.floor(lo * 50) / 50; hi = Math.ceil(hi * 50) / 50;
      var yt = []; for (var v = lo; v <= hi + 1e-9; v += (hi - lo) / 4) yt.push([v, v.toFixed(2)]);
      var o = { L: 50, R: W - 14, T: 14, B: H - 44, x0: 400, x1: lmax, y0: lo, y1: hi, xt: (lmax > 1000 ? [400, 700, 1000, 1300, 1600] : [400, 500, 600, 700]).map(function (q, i, a) { return [q, q + (i === a.length - 1 ? ' nm' : '')]; }), yt: yt, xl: 'wavelength' };
      var ax0 = { X: function (q) { return o.L + (q - 400) / (lmax - 400) * (o.R - o.L); } };
      visBand(svg, ax0, o, 400, 700, c);
      var ax = axes(svg, c, fs, o);
      poly(svg, Pn, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.2 });
      poly(svg, Pg, ax.X, ax.Y, { stroke: PURPLE, 'stroke-width': 2.2, 'stroke-dasharray': '6 3' });
      el('line', { x1: ax.X(lam), y1: o.T, x2: ax.X(lam), y2: o.B, stroke: c.ink, 'stroke-width': 1.2 }, svg);
      txt(svg, o.R - 4, o.T + 12, 'refractive index n', { anchor: 'end', size: fs(9.5), fill: BLUE });
      txt(svg, o.R - 4, o.T + 26, 'group index n − λ dn/dλ', { anchor: 'end', size: fs(9.5), fill: PURPLE });
      var nl = n(lam), ngl = nl - lam * d1(lam), cc = 299792.458, b2 = Math.pow(lam * 1e-9, 3) / (2 * Math.PI * Math.pow(2.99792458e8, 2)) * d2(lam) * 1e18 * 1e30 / 1e3;
      var Vd = (nOf(mat, 0.5876) - 1) / (nOf(mat, 0.4861) - nOf(mat, 0.6563));
      out.innerHTML = 'At ' + lam + ' nm: n = <strong>' + nl.toFixed(4) + '</strong>, so the wave crests travel at c/n = ' + Math.round(cc / nl).toLocaleString('en-GB') + ' km/s. A pulse travels at the <strong>group velocity</strong> c/n<sub>g</sub> = ' + Math.round(cc / ngl).toLocaleString('en-GB') + ' km/s (n<sub>g</sub> = ' + ngl.toFixed(4) + '). ' +
        'Group-velocity dispersion: <strong>' + b2.toFixed(0) + ' fs²/mm</strong> ' + (Math.abs(b2) < 3 ? '(close to zero: short pulses barely spread)' : b2 > 0 ? '(positive: red light outruns blue, and short pulses spread)' : '(negative: blue light outruns red)') + '. Abbe number ' + Vd.toFixed(1) + (Vd > 50 ? ', low dispersion.' : ', high dispersion.') +
        NOTE + 'Sellmeier fits to manufacturers’ and published data (water: a simple fit valid only in the visible). Abbe number (n<sub>d</sub> − 1)/(n<sub>F</sub> − n<sub>C</sub>) from the 587.6, 486.1 and 656.3 nm lines.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: metals and the plasma frequency
     ----------------------------------------------------------------------- */
  FIG['fig-op9-metal'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var MODELS = [['Silver-like', { einf: 5.3, wp: 9, g: 0.03, L: [] }], ['Gold-like', { einf: 5, wp: 9, g: 0.07, L: [[2.0, 3.0, 0.8], [1.0, 4.0, 1.2]] }], ['Free electrons only', { einf: 1, wp: 15, g: 0.6, L: [] }]];
    var mi = 1, m = JSON.parse(JSON.stringify(MODELS[1][1]));
    var svgWrap = div('', container);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS;
    var bs = MODELS.map(function (q, i) { var b = btn(q[0], bwrap); b.addEventListener('click', function () { mi = i; m = JSON.parse(JSON.stringify(q[1])); var e = container.querySelector('#op9-me-p'); if (e) e.value = m.wp; draw(); }); return b; });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op9-me-p', label: 'Plasma energy of the free electrons', min: 2, max: 20, step: 0.1, value: m.wp, unit: 'eV', onChange: function (v) { m.wp = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function NK(eV) {
      var w = eV, re = m.einf, im = 0, d = w * w, gg = m.g * w, den = d * d + gg * gg;
      re -= m.wp * m.wp * d / den; im += m.wp * m.wp * gg / den;
      m.L.forEach(function (L) { var a = L[1] * L[1] - w * w, b = L[2] * w, dd = a * a + b * b; re += L[0] * L[1] * L[1] * a / dd; im += L[0] * L[1] * L[1] * b / dd; });
      return nk(re, im);
    }
    function R(l) { var q = NK(eV2nm(l)); return (Math.pow(q[0] - 1, 2) + q[1] * q[1]) / (Math.pow(q[0] + 1, 2) + q[1] * q[1]); }
    function draw() {
      bs.forEach(function (b, i) { b.classList.toggle('active', i === mi); });
      setVal(container, 'op9-me-p', m.wp.toFixed(1) + ' eV');
      var c = C(), W0 = svgWrap.clientWidth || container.clientWidth || 640, wide = W0 >= 600, H = wide ? 260 : 380;
      var A = newSVG(svgWrap, container, H, 'Reflectance of a model metal against wavelength'), W = A.W, svg = A.svg, fs = A.fs;
      var sw = wide ? 130 : 0;
      var o = { L: 50, R: W - 14 - sw, T: 14, B: H - 44 - (wide ? 0 : 70), x0: 150, x1: 1000, y0: 0, y1: 1, xt: [[200, '200'], [400, '400'], [600, '600'], [800, '800'], [1000, '1000 nm']], yt: [[0, '0'], [0.5, '50%'], [1, '100%']], xl: 'wavelength', yl: 'reflectance' };
      visBand(svg, { X: function (q) { return o.L + (q - 150) / 850 * (o.R - o.L); } }, o, 400, 700, c);
      var ax = axes(svg, c, fs, o), P = [];
      for (var l = 150; l <= 1000; l += 2) P.push([l, R(l)]);
      poly(svg, P, ax.X, ax.Y, { stroke: AMBER, 'stroke-width': 2.4 });
      var edge = eV2nm(m.wp / Math.sqrt(m.einf));
      if (edge > 150 && edge < 1000) { el('line', { x1: ax.X(edge), y1: o.T, x2: ax.X(edge), y2: o.B, stroke: c.faint, 'stroke-dasharray': '4 3' }, svg); txt(svg, ax.X(edge) + 4, ax.Y(0.08), 'plasma edge', { anchor: 'start', size: fs(9.5), fill: c.ink2 }); }
      var col = specColour(R, 1);
      var bx = wide ? W - sw + 8 : W / 2 - 50, by = wide ? o.T + 30 : H - 60;
      var gr = el('linearGradient', { id: 'mtl' + mi, x1: 0, y1: 0, x2: 1, y2: 1 }, el('defs', {}, svg));
      el('stop', { offset: '0', 'stop-color': col }, gr); el('stop', { offset: '0.5', 'stop-color': '#ffffff', 'stop-opacity': 0.35 }, gr); el('stop', { offset: '0.55', 'stop-color': col }, gr); el('stop', { offset: '1', 'stop-color': col }, gr);
      el('rect', { x: bx, y: by, width: 100, height: wide ? 80 : 44, rx: 8, fill: col, stroke: c.border }, svg);
      txt(svg, bx + 50, by + (wide ? 96 : 58), 'reflected white light', { size: fs(9.5), fill: c.muted });
      var r550 = R(550), r450 = R(450), r650 = R(650);
      out.innerHTML = 'Below the plasma frequency the free electrons follow the field and cancel it inside the metal, so the light is <strong>reflected</strong>. Above it, at shorter wavelengths, the electrons cannot keep up and the metal becomes more transparent. Here the plasma edge is near <strong>' + Math.round(edge) + ' nm</strong>. Reflectance: ' + Math.round(r450 * 100) + '% in the blue, ' + Math.round(r550 * 100) + '% in the green, ' + Math.round(r650 * 100) + '% in the red. ' +
        (mi === 1 ? 'Electrons bound in the filled inner shells of gold absorb blue and green light, so gold reflects mainly yellow and red.' : mi === 0 ? 'Silver reflects the whole visible spectrum almost equally, so it looks white and bright.' : 'With a plasma energy well above the visible, a free-electron metal reflects all colours well: this is close to aluminium.') +
        NOTE + 'Illustrative Drude model, with a background permittivity and, for the gold-like metal, two broad absorption bands added to mimic its bound electrons. Real optical constants are tabulated from measurements.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the Fresnel equations, external and internal reflection
     ----------------------------------------------------------------------- */
  FIG['fig-op9-fresnel'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var inside = false, ai = 45, ng = 1.5;
    var svgWrap = div('', container);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS;
    var bs = ['From air into glass', 'From glass out to air'].map(function (l, i) { var b = btn(l, bwrap); b.addEventListener('click', function () { inside = i === 1; draw(); }); return b; });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op9-fr-a', label: 'Angle of incidence', min: 0, max: 89, step: 0.5, value: ai, unit: '°', onChange: function (v) { ai = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function rr(n1, n2, th) {
      var s = n1 / n2 * Math.sin(th), ci = Math.cos(th), ct = s <= 1 ? [Math.sqrt(1 - s * s), 0] : [0, Math.sqrt(s * s - 1)];
      function div2(a, b) { var d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; }
      var rs = div2([n1 * ci - n2 * ct[0], -n2 * ct[1]], [n1 * ci + n2 * ct[0], n2 * ct[1]]);
      var rp = div2([n2 * ci - n1 * ct[0], -n1 * ct[1]], [n2 * ci + n1 * ct[0], n1 * ct[1]]);
      return { rs: rs, rp: rp, tir: s > 1 };
    }
    function ph(z) { return Math.abs(deg(Math.atan2(z[1], z[0]))); }
    function draw() {
      bs.forEach(function (b, i) { b.classList.toggle('active', (i === 1) === inside); });
      var n1 = inside ? ng : 1, n2 = inside ? 1 : ng, tc = inside ? deg(Math.asin(1 / ng)) : 90, tB = deg(Math.atan(n2 / n1));
      var c = C(), W0 = svgWrap.clientWidth || container.clientWidth || 640, wide = W0 >= 600, H = wide ? 270 : 500;
      var A = newSVG(svgWrap, container, H, 'Reflectance and phase shift on reflection against angle'), W = A.W, svg = A.svg, fs = A.fs;
      var pw = wide ? W / 2 : W, bot1 = wide ? H - 44 : 200;
      var o1 = { L: 50, R: pw - 14, T: 22, B: bot1, x0: 0, x1: 90, y0: 0, y1: 1, xt: [[0, '0°'], [30, '30°'], [60, '60°'], [90, '90°']], yt: [[0, '0'], [0.5, '50%'], [1, '100%']], xl: 'angle of incidence', yl: 'reflectance' };
      var o2 = { L: wide ? pw + 46 : 50, R: W - 14, T: wide ? 22 : 285, B: H - 44, x0: 0, x1: 90, y0: 0, y1: 180, xt: o1.xt, yt: [[0, '0°'], [90, '90°'], [180, '180°']], xl: 'angle of incidence', yl: 'phase shift' };
      var a1 = axes(svg, c, fs, o1), a2 = axes(svg, c, fs, o2), Rs = [], Rp = [], Fs = [], Fp = [];
      for (var k = 0; k <= 360; k++) { var t = Math.min(89.9, k / 4), q = rr(n1, n2, rad(t)); Rs.push([t, cabs(q.rs)]); Rp.push([t, cabs(q.rp)]); Fs.push([t, ph(q.rs)]); Fp.push([t, ph(q.rp)]); }
      function cabs(z) { return z[0] * z[0] + z[1] * z[1]; }
      txt(svg, (o1.L + o1.R) / 2, 12, 'how much is reflected', { size: fs(10), fill: c.ink2, weight: 600 });
      txt(svg, (o2.L + o2.R) / 2, o2.T - 10, 'phase shift of the reflected wave', { size: fs(10), fill: c.ink2, weight: 600 });
      poly(svg, Rs, a1.X, a1.Y, { stroke: BLUE, 'stroke-width': 2.2 }); poly(svg, Rp, a1.X, a1.Y, { stroke: RED, 'stroke-width': 2.2 });
      poly(svg, Fs, a2.X, a2.Y, { stroke: BLUE, 'stroke-width': 2.2 }); poly(svg, Fp, a2.X, a2.Y, { stroke: RED, 'stroke-width': 2.2, 'stroke-dasharray': '6 3' });
      [[a1, o1], [a2, o2]].forEach(function (p) { el('line', { x1: p[0].X(ai), y1: p[1].T, x2: p[0].X(ai), y2: p[1].B, stroke: c.ink, 'stroke-width': 1.2 }, svg); if (inside) el('line', { x1: p[0].X(tc), y1: p[1].T, x2: p[0].X(tc), y2: p[1].B, stroke: c.faint, 'stroke-dasharray': '4 3' }, svg); });
      txt(svg, o1.L + 8, a1.Y(0.92), 's polarisation', { anchor: 'start', size: fs(9.5), fill: BLUE });
      txt(svg, o1.L + 8, a1.Y(0.8), 'p polarisation', { anchor: 'start', size: fs(9.5), fill: RED });
      if (inside) txt(svg, a1.X(tc) + 4, a1.Y(0.5), 'critical ' + tc.toFixed(1) + '°', { anchor: 'start', size: fs(9.5), fill: c.ink2 });
      var q = rr(n1, n2, rad(ai)), dphi = Math.abs(deg(Math.atan2(q.rp[1], q.rp[0]) - Math.atan2(q.rs[1], q.rs[0])));
      if (dphi > 180) dphi = 360 - dphi;
      var msg;
      if (q.tir) {
        var dpen = 550 / (2 * Math.PI * Math.sqrt(Math.pow(ng * Math.sin(rad(ai)), 2) - 1));
        msg = 'Beyond the critical angle all the light is reflected, but with a phase shift that differs for the two polarisations: here they differ by <strong>' + dphi.toFixed(1) + '°</strong>. The field does not stop dead at the surface: an <strong>evanescent wave</strong> leaks into the air and dies away within about <strong>' + Math.round(dpen) + ' nm</strong> (at 550 nm).';
      } else {
        msg = 'At ' + ai + '° the glass reflects ' + (cabs(q.rs) * 100).toFixed(1) + '% (s) and ' + (cabs(q.rp) * 100).toFixed(cabs(q.rp) < 0.01 ? 2 : 1) + '% (p). ' + (inside ? 'Inside the glass, reflection off the lower-index air has no phase flip for s light.' : 'Reflection off the higher-index glass flips the s wave by 180°, the half-cycle used in Part 6. The p phase jumps at Brewster’s angle (' + tB.toFixed(1) + '°), where its reflection passes through zero.');
      }
      out.innerHTML = msg + NOTE + 'Glass of index ' + ng + '. Phase shown as its size, 0 to 180°. The sign convention for p light differs between textbooks, which can swap 0° and 180° for the p curve; the difference between s and p does not depend on it.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: blue sky, red sunset
     ----------------------------------------------------------------------- */
  FIG['fig-op9-sky'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var h = 30, air = 0;
    var AIRS = [['Clean air', 0, 4], ['Hazy', 0.25, 1.3], ['Thick cloud', 30, 0]];
    var svgWrap = div('', container);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS;
    var bs = AIRS.map(function (q, i) { var b = btn(q[0], bwrap); b.addEventListener('click', function () { air = i; draw(); }); return b; });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op9-sk-h', label: 'Height of the Sun above the horizon', min: 0, max: 90, step: 1, value: h, unit: '°', onChange: function (v) { h = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function planck(l) { var x = 1.4388e7 / (l * 5778); return Math.pow(l / 500, -5) / (Math.exp(x) - 1); }
    function tauR(l) { return 0.0088 * Math.pow(l / 1000, -4.05); }
    function tauA(l) { return AIRS[air][1] * Math.pow(l / 1000, -AIRS[air][2]); }
    function mass(hd) { return 1 / (Math.sin(rad(hd)) + 0.50572 * Math.pow(hd + 6.07995, -1.6364)); }
    function norm(f) { var mx = 0; for (var l = 400; l <= 700; l += 5) mx = Math.max(mx, f(l)); return function (l) { return f(l) / (mx || 1); }; }
    function draw() {
      bs.forEach(function (b, i) { b.classList.toggle('active', i === air); });
      var m = mass(h);
      var sun = function (l) { return planck(l) * Math.exp(-(tauR(l) + tauA(l)) * m); };
      function skyAt(f) { return function (l) { var t = tauR(l) + tauA(l); return planck(l) * (tauR(l) + 0.9 * tauA(l)) / Math.max(t, 1e-9) * (1 - Math.exp(-t)) * Math.exp(-t * m * f); }; }
      var sky = skyAt(0.15), hor = skyAt(0.6);
      var sunN = norm(sun), skyN = norm(sky), sunC = specColour(sunN, 1.25), skyC = specColour(skyN, air === 2 ? 0.8 : 1.1), horC = specColour(norm(hor), air === 2 ? 0.8 : 1.1);
      var c = C(), W0 = svgWrap.clientWidth || container.clientWidth || 640, wide = W0 >= 600, H = wide ? 270 : 470;
      var A = newSVG(svgWrap, container, H, 'Colours of the sky and the Sun, and their spectra'), W = A.W, svg = A.svg, fs = A.fs;
      var sw = wide ? W * 0.38 : W - 20, sh = wide ? H - 50 : 190, sx = 10, sy = 10;
      var sg = el('linearGradient', { id: 'skyg' + air, x1: 0, y1: 0, x2: 0, y2: 1 }, el('defs', {}, svg)); el('stop', { offset: '0', 'stop-color': skyC }, sg); el('stop', { offset: '0.45', 'stop-color': skyC }, sg); el('stop', { offset: '0.82', 'stop-color': horC }, sg);
      el('rect', { x: sx, y: sy, width: sw, height: sh, rx: 8, fill: 'url(#skyg' + air + ')', stroke: c.border }, svg);
      var gy = sy + sh * 0.82;
      el('rect', { x: sx, y: gy, width: sw, height: sh - (gy - sy), fill: '#3f4a3a' }, svg);
      var sunY = gy - (sh * 0.72) * Math.sin(rad(h)), sunX = sx + sw * (0.2 + 0.6 * Math.cos(rad(h)) * 0.8);
      if (air < 2) el('circle', { cx: sunX, cy: sunY, r: 15, fill: sunC, stroke: 'rgba(0,0,0,0.15)' }, svg);
      txt(svg, sx + sw / 2, sy + sh + 18, air === 2 ? 'Sun hidden; light reaches you only by scattering' : 'the sky from overhead to the horizon, and the Sun', { size: fs(9.5), fill: c.muted });
      var o = { L: wide ? sw + 70 : 50, R: W - 14, T: wide ? 20 : 250, B: H - 44, x0: 380, x1: 720, y0: 0, y1: 1.05, xt: [[400, '400'], [500, '500'], [600, '600'], [700, '700 nm']], yt: [[0, '0'], [1, 'max']], xl: 'wavelength', yl: 'brightness' };
      visBand(svg, { X: function (q) { return o.L + (q - 380) / 340 * (o.R - o.L); } }, o, 400, 700, c);
      var ax = axes(svg, c, fs, o), P1 = [], P2 = [];
      for (var l = 380; l <= 720; l += 4) { P1.push([l, sunN(l)]); P2.push([l, skyN(l)]); }
      poly(svg, P1, ax.X, ax.Y, { stroke: AMBER, 'stroke-width': 2.2 });
      poly(svg, P2, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.2 });
      txt(svg, o.R - 4, o.T + 12, 'direct sunlight', { anchor: 'end', size: fs(9.5), fill: AMBER });
      txt(svg, o.R - 4, o.T + 26, 'skylight overhead', { anchor: 'end', size: fs(9.5), fill: BLUE });
      var tb = Math.exp(-(tauR(450) + tauA(450)) * m), tr = Math.exp(-(tauR(650) + tauA(650)) * m);
      out.innerHTML = 'Sunlight passes through ' + m.toFixed(m < 10 ? 1 : 0) + ' times as much air as when the Sun is overhead. ' +
        (air === 0 ? 'Air molecules scatter blue light (450 nm) about ' + Math.pow(650 / 450, 4.05).toFixed(1) + ' times more strongly than red (650 nm), so the scattered skylight is <strong>blue</strong>, and the direct sunlight is left yellower. ' : air === 1 ? 'Haze particles comparable in size to the wavelength scatter all colours more evenly, so the sky turns paler and whiter. ' : 'Cloud droplets, much larger than the wavelength, scatter all colours almost equally, so clouds are <strong>white or grey</strong>. ') +
        (air < 2 ? 'Of the light heading straight to you, ' + Math.round(tb * 100) + '% of the blue and ' + Math.round(tr * 100) + '% of the red get through' + (h < 6 ? ': a <strong>red sunset</strong>.' : '.') : '') +
        NOTE + 'Simplified model: sunlight as a 5778 K blackbody, Rayleigh optical depth 0.0088 λ<sup>−4.05</sup> (λ in µm), single scattering, no ozone absorption. Colours are normalised in brightness.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-op9'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Light appears to travel more slowly in glass because…', options: ['Photons bump into atoms and stop', 'The waves re-radiated by the electrons the light drives lag behind it, and add to the incoming wave to give a wave whose crests advance more slowly', 'Glass is denser than air', 'Light loses energy in glass'], answer: 1, explanation: 'Between the atoms the light still travels at c; the delay comes from the lagging re-radiated waves.' },
      { question: 'In normal dispersion, as in glass in the visible…', options: ['Red light has a higher index than blue', 'The index rises towards the blue, because blue light is closer to the ultraviolet resonances', 'The index is the same for all colours', 'The index is less than 1'], answer: 1, explanation: 'That is why prisms bend violet light most.' },
      { question: 'Anomalous dispersion occurs…', options: ['Far from any resonance', 'Inside an absorption band, where the index falls with rising frequency', 'Only in metals', 'Only in vacuum'], answer: 1, explanation: 'Le Roux saw it in iodine vapour in 1862.' },
      { question: 'The group velocity of a light pulse in glass is…', options: ['Equal to the phase velocity', 'c divided by the group index n − λ dn/dλ, usually a little slower than the phase velocity', 'Always faster than c', 'Zero'], answer: 1, explanation: 'Normal dispersion makes the group index larger than n.' },
      { question: 'A solution transmits 50% of the light through 1 cm. How much gets through 3 cm?', options: ['16.7%', '12.5%', '25%', '0%'], answer: 1, explanation: 'Beer–Lambert: each centimetre removes the same fraction. ½ × ½ × ½ = ⅛.' },
      { question: 'Metals are shiny because…', options: ['They are smooth', 'Their free electrons follow the field of light below the plasma frequency and re-radiate it backwards', 'They contain mirrors', 'They absorb all colours'], answer: 1, explanation: 'Above the plasma frequency, in the far ultraviolet for most metals, they become transparent.' },
      { question: 'Gold is yellow because…', options: ['Its free electrons reflect only yellow', 'Electrons in its filled inner shells absorb blue and green light', 'It is coated with oxide', 'It scatters blue light'], answer: 1, explanation: 'The effect is strengthened by relativistic effects on gold’s electrons.' },
      { question: 'In total internal reflection…', options: ['No light enters the second medium at all, not even a little way', 'An evanescent wave penetrates a fraction of a wavelength into the lower-index medium', 'Half the light escapes', 'The light changes colour'], answer: 1, explanation: 'Bring a second piece of glass within that distance and light tunnels across: frustrated total internal reflection.' },
      { question: 'The sky is blue mainly because…', options: ['It reflects the oceans', 'Air molecules scatter short wavelengths much more strongly, in proportion to 1/λ⁴', 'Oxygen is blue', 'Of ozone absorption'], answer: 1, explanation: 'Violet is scattered even more, but sunlight has less of it and our eyes are less sensitive to it.' },
      { question: 'Clouds are white because their droplets…', options: ['Are frozen', 'Are much larger than the wavelength and scatter all colours almost equally', 'Absorb blue light', 'Are made of salt'], answer: 1, explanation: 'Rayleigh’s 1/λ⁴ law applies only to particles much smaller than the wavelength.' }
    ]);
  };
})();
