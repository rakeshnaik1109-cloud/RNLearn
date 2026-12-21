/* ==========================================================================
   RNLearn — Polarisation (Rays and Waves, Part 8)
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
  var OP_PART = 8;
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
    { name: 'A puzzling crystal', color: '#d97706' },
    { name: 'Transverse waves', color: '#0e7490' },
    { name: 'Polarisation in use', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1669', icon: '💎', era: 0, sec: 6, title: 'Double images in Iceland spar', text: 'Rasmus Bartholin finds that a clear calcite crystal from Iceland shows two images of anything seen through it.' },
    { year: '1690', icon: '📖', era: 0, sec: 6, title: 'Huygens’ two waves', text: 'Christiaan Huygens explains the double image with two kinds of wavelet, one spherical and one spheroidal, and notices that the two images behave differently in a second crystal.' },
    { year: '1808', icon: '🪟', era: 0, sec: 5, title: 'Malus looks at a window', text: 'Étienne-Louis Malus, looking through calcite at sunlight reflected from a window of the Luxembourg Palace, sees one image fade as he turns the crystal. Reflection polarises light.' },
    { year: '1811', icon: '🔄', era: 1, sec: 7, title: 'Optical activity', text: 'François Arago finds that quartz rotates the plane of polarisation. Jean-Baptiste Biot soon finds the same in sugar solutions and turpentine.' },
    { year: '1815', icon: '📐', era: 1, sec: 5, title: 'Brewster’s law', text: 'David Brewster shows that light reflected at the angle whose tangent equals the refractive index is completely polarised.' },
    { year: '1821', icon: '〰️', era: 1, sec: 3, title: 'Light waves are transverse', text: 'Following a suggestion of Thomas Young, Augustin Fresnel concludes that light vibrates across its direction of travel, not along it.' },
    { year: '1845', icon: '🧲', era: 1, sec: 7, title: 'The Faraday effect', text: 'Michael Faraday finds that a magnetic field along a beam rotates its polarisation in heavy glass: the first link between light and magnetism.' },
    { year: '1848', icon: '✋', era: 1, sec: 7, title: 'Pasteur sorts crystals', text: 'Louis Pasteur separates mirror-image crystals of a tartrate salt by hand and finds that their solutions rotate light in opposite directions: molecules can be left- or right-handed.' },
    { year: '1929', icon: '🕶️', era: 2, sec: 4, title: 'Sheet polariser', text: 'Edwin Land files a patent for a plastic sheet polariser, which leads to Polaroid sunglasses, filters and camera accessories.' },
    { year: '1971', icon: '📟', era: 2, sec: 8, title: 'The twisted nematic display', text: 'Martin Schadt and Wolfgang Helfrich publish the twisted nematic liquid-crystal cell, the basis of the displays in watches, calculators and, later, screens of every kind.' }
  ];
  FIG['fig-op8-timeline'] = function (figEl) {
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
     Small complex-number and Jones-calculus helpers
     ----------------------------------------------------------------------- */
  function cx(re, im) { return [re, im || 0]; }
  function cmul(a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; }
  function cadd(a, b) { return [a[0] + b[0], a[1] + b[1]]; }
  function cabs2(a) { return a[0] * a[0] + a[1] * a[1]; }
  function cexp(ph) { return [Math.cos(ph), Math.sin(ph)]; }
  function mvec(M, v) { return [cadd(cmul(M[0][0], v[0]), cmul(M[0][1], v[1])), cadd(cmul(M[1][0], v[0]), cmul(M[1][1], v[1]))]; }
  // retarder: fast axis at angle th (rad), retardance G (rad)
  function retarder(th, G) {
    var c = Math.cos(th), s = Math.sin(th), e = cexp(G);
    return [[cadd(cx(c * c), cmul(e, cx(s * s))), cmul(cadd(cx(1), cmul(e, cx(-1))), cx(c * s))],
            [cmul(cadd(cx(1), cmul(e, cx(-1))), cx(c * s)), cadd(cx(s * s), cmul(e, cx(c * c)))]];
  }
  // describe a Jones vector: orientation of the ellipse, ellipticity, sense of rotation
  function describe(v) {
    var ax = v[0], ay = v[1], I = cabs2(ax) + cabs2(ay);
    var S1 = cabs2(ax) - cabs2(ay), p = cmul(ax, [ay[0], -ay[1]]), S2 = 2 * p[0], S3 = -2 * p[1];
    var psi = 0.5 * Math.atan2(S2, S1), chi = 0.5 * Math.asin(Math.max(-1, Math.min(1, S3 / I)));
    var kind = Math.abs(chi) < rad(1.5) ? 'linear' : Math.abs(Math.abs(chi) - Math.PI / 4) < rad(1.5) ? 'circular' : 'elliptical';
    return { psi: psi, chi: chi, kind: kind, sense: S3 > 0 ? 1 : -1, I: I };
  }
  // trace the tip of the field for Jones vector v: E(t) = Re(v e^{-i t})
  function tipPts(v, n) { var P = []; for (var k = 0; k <= n; k++) { var t = 2 * Math.PI * k / n, e = cexp(-t); P.push([cmul(v[0], e)[0], cmul(v[1], e)[0]]); } return P; }
  function angTxt(r) { var d = deg(r); if (d < -0.05) d += 180; if (d >= 179.95) d -= 180; return d.toFixed(0) + '°'; }
  function ellipseText(v) {
    var d = describe(v);
    if (d.I < 1e-6) return 'no light';
    if (d.kind === 'linear') return 'linearly polarised at ' + angTxt(d.psi);
    var sense = d.sense > 0 ? 'anticlockwise' : 'clockwise';
    if (d.kind === 'circular') return 'circularly polarised, turning ' + sense;
    return 'elliptically polarised, long axis at ' + angTxt(d.psi) + ', turning ' + sense;
  }
  function drawTip(svg, c, v, cxp, cyp, R, col, opt) {
    opt = opt || {};
    var P = tipPts(v, 120), m = 0;
    P.forEach(function (p) { m = Math.max(m, Math.hypot(p[0], p[1])); });
    var sc = R / (opt.norm || Math.max(m, 1e-9));
    pts(svg, P.map(function (p) { return [cxp + sc * p[0], cyp - sc * p[1]]; }), { stroke: col, 'stroke-width': opt.w || 2.4, 'stroke-dasharray': opt.dash || '' });
    if (opt.arrows !== false && m > 1e-6) {
      var d = describe(v);
      if (d.kind !== 'linear') for (var k = 0; k < 4; k++) { var i = k * 30 + 4, p1 = P[i], p2 = P[i + 2]; arrow(svg, cxp + sc * p1[0], cyp - sc * p1[1], cxp + sc * p2[0], cyp - sc * p2[1], col, 1.5, 7); }
      else { var q = P[0]; arrow(svg, cxp, cyp, cxp + sc * q[0], cyp - sc * q[1], col, 1.6, 7); arrow(svg, cxp, cyp, cxp - sc * q[0], cyp + sc * q[1], col, 1.6, 7); }
    }
    return sc;
  }
  function crossAxes(svg, c, x, y, R, fs) {
    el('line', { x1: x - R - 8, y1: y, x2: x + R + 8, y2: y, stroke: c.border }, svg);
    el('line', { x1: x, y1: y - R - 8, x2: x, y2: y + R + 8, stroke: c.border }, svg);
    txt(svg, x + R + 12, y + 4, 'x', { anchor: 'start', size: fs(10), fill: c.muted });
    txt(svg, x, y - R - 12, 'y', { size: fs(10), fill: c.muted });
  }

  /* -----------------------------------------------------------------------
     Figure: the polarisation ellipse
     ----------------------------------------------------------------------- */
  FIG['fig-op8-ellipse'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var psi = 45, dl = 0;
    var PRE = [['Linear, 45°', 45, 0], ['Linear, vertical', 90, 0], ['Circular', 45, 90], ['Circular, other way', 45, -90], ['Elliptical', 30, 60]];
    var svgWrap = div('', container);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS;
    var bs = PRE.map(function (q) { var b = btn(q[0], bwrap); b.addEventListener('click', function () { psi = q[1]; dl = q[2]; sync(); draw(); }); return b; });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op8-el-a', label: 'Share between x and y (angle)', min: 0, max: 90, step: 1, value: psi, unit: '°', onChange: function (v) { psi = v; draw(); } });
    FIG.slider(ctr, { id: 'op8-el-d', label: 'Phase lag of y behind x', min: -180, max: 180, step: 5, value: dl, unit: '°', onChange: function (v) { dl = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function sync() { [['op8-el-a', psi, '°'], ['op8-el-d', dl, '°']].forEach(function (q) { var e = container.querySelector('#' + q[0]); if (e) e.value = q[1]; setVal(container, q[0], q[1] + q[2]); }); }
    function draw() {
      bs.forEach(function (b, i) { b.classList.toggle('active', PRE[i][1] === psi && PRE[i][2] === dl); });
      var v = [cx(Math.cos(rad(psi))), cmul(cx(Math.sin(rad(psi))), cexp(rad(dl)))];
      var c = C(), W0 = svgWrap.clientWidth || container.clientWidth || 640, wide = W0 >= 600, H = wide ? 260 : 470;
      var A = newSVG(svgWrap, container, H, 'The path traced by the tip of the electric field, and the two components against time'), W = A.W, svg = A.svg, fs = A.fs;
      var R = wide ? 95 : 90, x0 = wide ? 130 : W / 2, y0 = wide ? H / 2 : 118;
      crossAxes(svg, c, x0, y0, R, fs);
      el('rect', { x: x0 - R, y: y0 - R, width: 2 * R, height: 2 * R, fill: 'none', stroke: c.border, 'stroke-dasharray': '2 3' }, svg);
      drawTip(svg, c, v, x0, y0, R, PURPLE, { norm: 1 });
      // snapshots of the field vector at equal times
      for (var k = 0; k < 8; k++) { var t = 2 * Math.PI * k / 8, e = cexp(-t), ex = cmul(v[0], e)[0], ey = cmul(v[1], e)[0]; el('circle', { cx: x0 + R * ex, cy: y0 - R * ey, r: 3, fill: k === 0 ? c.ink : PURPLE, opacity: k === 0 ? 1 : 0.55 }, svg); }
      txt(svg, x0, y0 + R + 28, 'looking towards the oncoming light', { size: fs(9.5), fill: c.muted });
      // components against time
      var gx = wide ? 280 : 46, gt = wide ? 22 : 268;
      var o = { L: gx, R: W - 14, T: gt, B: H - 40, x0: 0, x1: 2, y0: -1.15, y1: 1.15, xt: [[0, '0'], [0.5, '¼'], [1, '½'], [1.5, '¾'], [2, '1 period']], yt: [[-1, '−1'], [0, '0'], [1, '1']], xl: 'time (fraction of a period)' };
      var ax = axes(svg, c, fs, o), Px = [], Py = [];
      for (k = 0; k <= 300; k++) { t = 2 * Math.PI * k / 300 * 1; var e2 = cexp(-2 * t / 2 * 1); Px.push([2 * k / 300, cmul(v[0], cexp(-Math.PI * 2 * k / 300))[0]]); Py.push([2 * k / 300, cmul(v[1], cexp(-Math.PI * 2 * k / 300))[0]]); void e2; }
      poly(svg, Px, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 4, opacity: 0.6 });
      poly(svg, Py, ax.X, ax.Y, { stroke: RED, 'stroke-width': 2 });
      txt(svg, o.R - 4, o.T + 12, 'x component', { anchor: 'end', size: fs(9.5), fill: BLUE });
      txt(svg, o.R - 4, o.T + 26, 'y component', { anchor: 'end', size: fs(9.5), fill: RED });
      out.innerHTML = 'The light is <strong>' + ellipseText(v) + '</strong>. ' +
        (Math.abs(dl) % 180 === 0 ? 'The two components rise and fall together (or exactly opposite), so the field swings back and forth along a line.' :
          Math.abs(Math.abs(dl) - 90) < 1 && Math.abs(psi - 45) < 1 ? 'Equal components a quarter of a cycle apart: the field keeps the same length and turns steadily round a circle.' :
          'The components are out of step, so the tip of the field traces an ellipse.') +
        NOTE + 'Field E = (cos α · cos ωt, sin α · cos(ωt − δ)), with α the share angle and δ the phase lag. The black dot marks time zero; the dots are an eighth of a period apart. Names for the two senses of circular polarisation differ between textbooks, so this figure just says which way the field turns.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: polarisers and Malus's law
     ----------------------------------------------------------------------- */
  FIG['fig-op8-malus'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var three = false, th = 30;
    var svgWrap = div('', container);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS;
    var bs = ['Two polarisers', 'Three polarisers'].map(function (l, i) { var b = btn(l, bwrap); b.addEventListener('click', function () { three = i === 1; draw(); }); return b; });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op8-ma-t', label: 'Turn the second polariser', min: 0, max: 180, step: 1, value: th, unit: '°', onChange: function (v) { th = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      bs.forEach(function (b, i) { b.classList.toggle('active', (i === 1) === three); });
      var c = C(), W0 = svgWrap.clientWidth || container.clientWidth || 640, wide = W0 >= 600, H = wide ? 300 : 440;
      var A = newSVG(svgWrap, container, H, 'Light passing through a series of polarisers, and the transmitted intensity'), W = A.W, svg = A.svg, fs = A.fs;
      var ang = three ? [0, th, 90] : [0, th], I = [1, 0.5], t = rad(th);
      if (three) { I.push(0.5 * Math.pow(Math.cos(t), 2)); I.push(I[2] * Math.pow(Math.sin(t), 2)); } else I.push(0.5 * Math.pow(Math.cos(t), 2));
      // schematic row
      var n = ang.length, rowY = 70, R = Math.min(42, (W - 40) / (2 * n + 1) / 1.3), gap = (W - 40) / (n + 1);
      for (var k = 0; k <= n; k++) {
        var xb = 20 + gap * (k + 0.5);
        // beam segment and its polarisation
        var amp = Math.sqrt(I[k]), col = 'rgba(234,179,8,' + (0.15 + 0.85 * I[k]).toFixed(2) + ')';
        el('circle', { cx: xb, cy: rowY, r: R * 0.85, fill: col, stroke: c.border }, svg);
        if (k === 0) { for (var j = 0; j < 4; j++) { var a = j * Math.PI / 4; el('line', { x1: xb - 0.7 * R * Math.cos(a), y1: rowY + 0.7 * R * Math.sin(a), x2: xb + 0.7 * R * Math.cos(a), y2: rowY - 0.7 * R * Math.sin(a), stroke: c.ink2, 'stroke-width': 1.4 }, svg); } txt(svg, xb, rowY + R + 18, 'unpolarised', { size: fs(9.5), fill: c.muted }); }
        else if (amp > 0.01) { var a2 = rad(ang[k - 1]); arrow(svg, xb, rowY, xb + 0.8 * R * amp * Math.cos(a2) * 1.4, rowY - 0.8 * R * amp * Math.sin(a2) * 1.4, c.ink, 2, 6); arrow(svg, xb, rowY, xb - 0.8 * R * amp * Math.cos(a2) * 1.4, rowY + 0.8 * R * amp * Math.sin(a2) * 1.4, c.ink, 2, 6); }
        if (k > 0) txt(svg, xb, rowY + R + 18, (I[k] * 100).toFixed(I[k] < 0.1 ? 1 : 0) + '%', { size: fs(10.5), fill: c.ink, weight: 600 });
        if (k < n) {
          var xp = 20 + gap * (k + 1), a3 = rad(ang[k]);
          el('circle', { cx: xp, cy: rowY, r: R * 0.6, fill: 'rgba(14,116,144,0.12)', stroke: TEAL, 'stroke-width': 1.5 }, svg);
          for (var hh = -2; hh <= 2; hh++) { var ox = -Math.sin(a3) * hh * R * 0.2, oy = -Math.cos(a3) * hh * R * 0.2, hl = Math.sqrt(Math.max(0, 0.36 - Math.pow(hh * 0.2, 2))) * R; el('line', { x1: xp + ox - hl * Math.cos(a3), y1: rowY + oy + hl * Math.sin(a3), x2: xp + ox + hl * Math.cos(a3), y2: rowY + oy - hl * Math.sin(a3), stroke: TEAL, 'stroke-width': hh === 0 ? 2.6 : 1, opacity: hh === 0 ? 1 : 0.5 }, svg); }
          txt(svg, xp, rowY - R - 8, ang[k] + '°', { size: fs(10), fill: TEAL, weight: 600 });
        }
      }
      // graph of the final intensity against the angle
      var o = { L: 50, R: W - 14, T: rowY + R + 44, B: H - 40, x0: 0, x1: 180, y0: 0, y1: 0.55, xt: [[0, '0°'], [45, '45°'], [90, '90°'], [135, '135°'], [180, '180°']], yt: [[0, '0'], [0.25, '25%'], [0.5, '50%']], xl: 'angle of the second polariser', yl: 'transmitted' };
      var ax = axes(svg, c, fs, o), P = [];
      for (k = 0; k <= 360; k++) { var tt = rad(k / 2); P.push([k / 2, three ? 0.5 * Math.pow(Math.cos(tt) * Math.sin(tt), 2) : 0.5 * Math.pow(Math.cos(tt), 2)]); }
      poly(svg, P, ax.X, ax.Y, { stroke: AMBER, 'stroke-width': 2.2 });
      el('circle', { cx: ax.X(th), cy: ax.Y(I[I.length - 1]), r: 5, fill: c.ink }, svg);
      out.innerHTML = (three ? 'The first and last polarisers are crossed, which on their own would block everything. With the middle one at ' + th + '°, <strong>' + (I[3] * 100).toFixed(1) + '%</strong> of the original light gets through, up to 12.5% at 45°. Each polariser passes only the component of the field along its axis, and that component then has a component along the next one.' :
        'The first polariser passes half of unpolarised light. The second passes the fraction cos²θ = ' + Math.pow(Math.cos(t), 2).toFixed(3) + ' of what reaches it (<strong>Malus’s law</strong>), so ' + (I[2] * 100).toFixed(1) + '% of the original light gets through. Crossed at 90°, they block it all.') +
        NOTE + 'Ideal polarisers. Angles of the transmission axes measured from the horizontal; arrows show the field after each polariser, with length proportional to its amplitude.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: reflection and Brewster's angle
     ----------------------------------------------------------------------- */
  FIG['fig-op8-brewster'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var n = 1.5, ai = 56;
    var PRE = [['Water', 1.33], ['Glass', 1.5], ['Diamond', 2.42]];
    var svgWrap = div('', container);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS;
    var bs = PRE.map(function (q) { var b = btn(q[0], bwrap); b.addEventListener('click', function () { n = q[1]; var e = container.querySelector('#op8-br-n'); if (e) e.value = n; setVal(container, 'op8-br-n', String(n)); draw(); }); return b; });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op8-br-n', label: 'Refractive index', min: 1.1, max: 2.5, step: 0.01, value: n, unit: '', onChange: function (v) { n = v; draw(); } });
    FIG.slider(ctr, { id: 'op8-br-a', label: 'Angle of incidence', min: 0, max: 89, step: 1, value: ai, unit: '°', onChange: function (v) { ai = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      bs.forEach(function (b, i) { b.classList.toggle('active', Math.abs(PRE[i][1] - n) < 0.005); });
      var c = C(), W0 = svgWrap.clientWidth || container.clientWidth || 640, wide = W0 >= 600, H = wide ? 270 : 470;
      var A = newSVG(svgWrap, container, H, 'Reflectance of the two polarisations against angle, with a sketch of the reflection'), W = A.W, svg = A.svg, fs = A.fs;
      var tB = deg(Math.atan(n)), f = fresnelR(1, n, rad(ai));
      // sketch
      var sw = wide ? 240 : W, sx = sw / 2, sy = wide ? H / 2 + 10 : 120, L = wide ? 95 : 90;
      el('rect', { x: sx - L - 10, y: sy, width: 2 * L + 20, height: L * 0.9, fill: c.raised, stroke: c.border }, svg);
      txt(svg, sx + L + 4, sy + L * 0.9 - 6, 'n = ' + n.toFixed(2), { anchor: 'end', size: fs(9.5), fill: c.muted });
      el('line', { x1: sx, y1: sy - L, x2: sx, y2: sy + L * 0.85, stroke: c.faint, 'stroke-dasharray': '3 3' }, svg);
      var a = rad(ai), tt = Math.asin(Math.sin(a) / n), ix = sx - L * Math.sin(a), iy = sy - L * Math.cos(a);
      ray(svg, ix, iy, sx, sy, AMBER, 2.4);
      ray(svg, sx, sy, sx + L * Math.sin(a), sy - L * Math.cos(a), AMBER, 1 + 4 * Math.sqrt(f.R), 0.4 + 0.6 * Math.min(1, f.R * 6));
      ray(svg, sx, sy, sx + L * 0.8 * Math.sin(tt), sy + L * 0.8 * Math.cos(tt), AMBER, 2, 0.75);
      // polarisation marks on the reflected ray: dots (s) and bars (p)
      var mx = sx + 0.55 * L * Math.sin(a), my = sy - 0.55 * L * Math.cos(a), pr = Math.sqrt(f.p / Math.max(f.s, 1e-9));
      el('circle', { cx: mx, cy: my, r: 3.5, fill: BLUE }, svg);
      if (pr > 0.03) { var ux = Math.cos(a), uy = Math.sin(a), hl = 12 * pr; el('line', { x1: mx + 9 * Math.sin(a) - hl * ux, y1: my - 9 * Math.cos(a) - hl * uy, x2: mx + 9 * Math.sin(a) + hl * ux, y2: my - 9 * Math.cos(a) + hl * uy, stroke: RED, 'stroke-width': 2.2 }, svg); }
      txt(svg, sx + 12, sy - L - 2, 'reflected', { anchor: 'start', size: fs(9.5), fill: c.ink2 });
      // graph
      var gx = wide ? 300 : 50, gt = wide ? 18 : 250;
      var o = { L: gx, R: W - 14, T: gt, B: H - 40, x0: 0, x1: 90, y0: 0, y1: 1, xt: [[0, '0°'], [30, '30°'], [60, '60°'], [90, '90°']], yt: [[0, '0'], [0.5, '50%'], [1, '100%']], xl: 'angle of incidence', yl: 'reflectance' };
      var ax = axes(svg, c, fs, o), Ps = [], Pp = [];
      for (var k = 0; k <= 180; k++) { var q = fresnelR(1, n, rad(Math.min(89.9, k / 2))); Ps.push([k / 2, q.s]); Pp.push([k / 2, q.p]); }
      poly(svg, Ps, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.2 });
      poly(svg, Pp, ax.X, ax.Y, { stroke: RED, 'stroke-width': 2.2 });
      el('line', { x1: ax.X(tB), y1: o.T, x2: ax.X(tB), y2: o.B, stroke: c.faint, 'stroke-dasharray': '4 3' }, svg);
      txt(svg, ax.X(tB) + (tB > 70 ? -4 : 4), ax.Y(0.3), 'Brewster ' + tB.toFixed(1) + '°', { anchor: tB > 70 ? 'end' : 'start', size: fs(9.5), fill: c.ink2 });
      el('line', { x1: ax.X(ai), y1: o.T, x2: ax.X(ai), y2: o.B, stroke: c.ink, 'stroke-width': 1.2 }, svg);
      txt(svg, o.L + 8, ax.Y(0.92), 'field across the plane of incidence (s)', { anchor: 'start', size: fs(9.5), fill: BLUE });
      txt(svg, o.L + 8, ax.Y(0.8), 'field in the plane of incidence (p)', { anchor: 'start', size: fs(9.5), fill: RED });
      var dop = (f.s - f.p) / (f.s + f.p);
      out.innerHTML = 'At ' + ai + '°, the surface reflects <strong>' + (f.s * 100).toFixed(1) + '%</strong> of light polarised across the plane of incidence (blue dot on the reflected ray) and <strong>' + (f.p * 100).toFixed(f.p < 0.01 ? 2 : 1) + '%</strong> of light polarised in it (red bar). Reflected unpolarised light is ' + (dop * 100).toFixed(0) + '% polarised. ' +
        (Math.abs(ai - tB) < 1.5 ? 'This is <strong>Brewster’s angle</strong>, tan θ = n: the p reflection vanishes, so the reflected light is completely polarised.' : 'Brewster’s angle, where the p reflection vanishes, is ' + tB.toFixed(1) + '° for this material.') +
        NOTE + 'Fresnel equations for light in air meeting a non-absorbing material (Part 9). Polarising sunglasses block horizontal polarisation, the s component of glare from roads and water.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: wave plates and Jones calculus
     ----------------------------------------------------------------------- */
  FIG['fig-op8-plate'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var pin = 45, fast = 0, G = 90;
    var PRE = [['Quarter-wave plate', 90], ['Half-wave plate', 180], ['Full-wave plate', 360]];
    var svgWrap = div('', container);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS;
    var bs = PRE.map(function (q) { var b = btn(q[0], bwrap); b.addEventListener('click', function () { G = q[1]; var e = container.querySelector('#op8-wp-g'); if (e) e.value = G; setVal(container, 'op8-wp-g', G + '°'); draw(); }); return b; });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op8-wp-p', label: 'Input polarisation angle', min: 0, max: 180, step: 1, value: pin, unit: '°', onChange: function (v) { pin = v; draw(); } });
    FIG.slider(ctr, { id: 'op8-wp-f', label: 'Fast axis of the plate', min: 0, max: 180, step: 1, value: fast, unit: '°', onChange: function (v) { fast = v; draw(); } });
    FIG.slider(ctr, { id: 'op8-wp-g', label: 'Retardance', min: 0, max: 360, step: 5, value: G, unit: '°', onChange: function (v) { G = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function fmtC(z) { var re = Math.abs(z[0]) < 0.005 ? 0 : z[0], im = Math.abs(z[1]) < 0.005 ? 0 : z[1]; if (im === 0) return re.toFixed(2); if (re === 0) return (im < 0 ? '−' : '') + Math.abs(im).toFixed(2) + 'i'; return '(' + re.toFixed(2) + (im < 0 ? ' − ' : ' + ') + Math.abs(im).toFixed(2) + 'i)'; }
    function draw() {
      bs.forEach(function (b, i) { b.classList.toggle('active', PRE[i][1] === G); });
      var vin = [cx(Math.cos(rad(pin))), cx(Math.sin(rad(pin)))], M = retarder(rad(fast), rad(G)), vout = mvec(M, vin);
      var c = C(), W0 = svgWrap.clientWidth || container.clientWidth || 640, wide = W0 >= 600, H = wide ? 250 : 470;
      var A = newSVG(svgWrap, container, H, 'Polarisation of light before and after a wave plate'), W = A.W, svg = A.svg, fs = A.fs;
      var R = 78, y0 = wide ? H / 2 - 6 : 105, xs = wide ? [W * 0.18, W * 0.5, W * 0.82] : [W / 2, W / 2, W / 2], ys = wide ? [y0, y0, y0] : [105, 105, 330];
      // input
      crossAxes(svg, c, xs[0], ys[0], R, fs);
      drawTip(svg, c, vin, xs[0], ys[0], R, BLUE, { norm: 1 });
      txt(svg, xs[0], ys[0] + R + 28, 'in: linear at ' + pin + '°', { size: fs(10), fill: BLUE });
      if (wide) {
        // the plate, with its fast axis
        var px = xs[1], py = ys[1], a = rad(fast);
        el('rect', { x: px - R * 0.8, y: py - R * 0.8, width: R * 1.6, height: R * 1.6, rx: 10, fill: c.raised, stroke: TEAL, 'stroke-width': 1.5, opacity: 0.9 }, svg);
        el('line', { x1: px - R * 0.75 * Math.cos(a), y1: py + R * 0.75 * Math.sin(a), x2: px + R * 0.75 * Math.cos(a), y2: py - R * 0.75 * Math.sin(a), stroke: TEAL, 'stroke-width': 3 }, svg);
        el('line', { x1: px + R * 0.5 * Math.sin(a), y1: py + R * 0.5 * Math.cos(a), x2: px - R * 0.5 * Math.sin(a), y2: py - R * 0.5 * Math.cos(a), stroke: TEAL, 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }, svg);
        txt(svg, px, py + R + 28, 'plate: fast axis ' + fast + '°, retardance ' + G + '°', { size: fs(10), fill: TEAL });
        arrow(svg, xs[0] + R + 22, y0, px - R * 0.8 - 8, y0, c.faint, 1.5, 7); arrow(svg, px + R * 0.8 + 8, y0, xs[2] - R - 22, y0, c.faint, 1.5, 7);
      } else {
        // narrow layout: show the fast axis on the output panel
        txt(svg, W / 2, 228, '↓ wave plate: fast axis ' + fast + '°, retardance ' + G + '° ↓', { size: fs(10), fill: TEAL });
      }
      crossAxes(svg, c, xs[2], ys[2], R, fs);
      if (!wide) { var a2 = rad(fast); el('line', { x1: xs[2] - R * Math.cos(a2), y1: ys[2] + R * Math.sin(a2), x2: xs[2] + R * Math.cos(a2), y2: ys[2] - R * Math.sin(a2), stroke: TEAL, 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }, svg); }
      drawTip(svg, c, vin, xs[2], ys[2], R, c.faint, { norm: 1, w: 1, dash: '3 3', arrows: false });
      drawTip(svg, c, vout, xs[2], ys[2], R, PURPLE, { norm: 1 });
      txt(svg, xs[2], ys[2] + R + 28, 'out', { size: fs(10), fill: PURPLE, weight: 600 });
      out.innerHTML = 'The output is <strong>' + ellipseText(vout) + '</strong>. ' +
        (G === 90 && Math.abs(Math.abs(((pin - fast) % 180 + 180) % 180) - 45) < 1 ? 'Linear light at 45° to the axes of a quarter-wave plate becomes circular: the two components are delayed a quarter-cycle relative to each other. ' :
          G === 180 ? 'A half-wave plate reflects the polarisation direction in its fast axis: linear light at ' + pin + '° comes out at ' + ((2 * fast - pin) % 180 + 180) % 180 + '°. ' :
          G === 360 || G === 0 ? 'A whole wave of delay changes nothing at this wavelength. ' : '') +
        'Jones calculus: input (' + fmtC(vin[0]) + ', ' + fmtC(vin[1]) + ') → output (' + fmtC(vout[0]) + ', ' + fmtC(vout[1]) + ').' +
        NOTE + 'The plate delays the component along its slow axis by the retardance (360° = one wavelength). Dashed ellipse in the output: the input, for comparison. Global phase of the output is arbitrary.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: a twisted nematic liquid-crystal pixel
     ----------------------------------------------------------------------- */
  FIG['fig-op8-lcd'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var V = 0, d = 5, ne = 1.6, no = 1.5, lam = 550, Vth = 1.2;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op8-lc-v', label: 'Voltage across the cell', min: 0, max: 5, step: 0.05, value: V, unit: 'V', onChange: function (v) { V = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function tiltMax(v) { return v <= Vth ? 0 : (Math.PI / 2) * (1 - Math.exp(-(v - Vth) / 0.6)); }
    function trans(v, l) {
      var NS = 120, tm = tiltMax(v), E = [cx(1), cx(0)];
      for (var k = 0; k < NS; k++) {
        var z = (k + 0.5) / NS, phi = Math.PI / 2 * z, tl = tm * Math.pow(Math.sin(Math.PI * z), 0.25);
        var nE = ne * no / Math.sqrt(Math.pow(ne * Math.sin(tl), 2) + Math.pow(no * Math.cos(tl), 2));
        E = mvec(retarder(phi + Math.PI / 2, 2 * Math.PI * (nE - no) * d * 1000 / NS / l), E);   // slow axis along the director
      }
      return cabs2(E[1]);
    }
    function draw() {
      var c = C(), W0 = svgWrap.clientWidth || container.clientWidth || 640, wide = W0 >= 600, H = wide ? 280 : 500;
      var A = newSVG(svgWrap, container, H, 'A twisted nematic liquid-crystal cell between crossed polarisers'), W = A.W, svg = A.svg, fs = A.fs;
      var T = trans(V, lam), tm = tiltMax(V);
      // cell schematic: light travels left to right
      var cw = wide ? W * 0.55 : W - 20, x0 = 10, cy = wide ? H / 2 - 10 : 110, ch = 150;
      var pl = x0 + 18, pr = x0 + cw - 18, g1 = pl + 30, g2 = pr - 30;
      [pl, pr].forEach(function (xp, i) {
        el('rect', { x: xp - 8, y: cy - ch / 2, width: 16, height: ch, rx: 3, fill: c.raised, stroke: TEAL }, svg);
        if (i === 0) el('line', { x1: xp, y1: cy - 30, x2: xp, y2: cy + 30, stroke: TEAL, 'stroke-width': 3 }, svg);
        else { el('circle', { cx: xp, cy: cy, r: 5, fill: 'none', stroke: TEAL, 'stroke-width': 2 }, svg); el('circle', { cx: xp, cy: cy, r: 1.8, fill: TEAL }, svg); }
        txt(svg, xp, cy + ch / 2 + 16, i === 0 ? 'polariser' : 'crossed', { size: fs(9), fill: TEAL });
      });
      el('rect', { x: g1, y: cy - ch / 2, width: g2 - g1, height: ch, fill: 'none', stroke: c.border }, svg);
      [g1, g2].forEach(function (xg) { el('line', { x1: xg, y1: cy - ch / 2, x2: xg, y2: cy + ch / 2, stroke: c.ink2, 'stroke-width': 3 }, svg); });
      var NL = 9, NR = 4;
      for (var i = 0; i < NL; i++) {
        var z = (i + 0.5) / NL, phi = Math.PI / 2 * z, tl = tm * Math.pow(Math.sin(Math.PI * z), 0.25), xz = g1 + (g2 - g1) * z;
        for (var r = 0; r < NR; r++) {
          var yz = cy - ch / 2 + ch * (r + 0.5) / NR, Lr = Math.min(16, (g2 - g1) / NL * 0.9);
          // director (cos tl cos phi, cos tl sin phi, sin tl), with z along the screen x axis; oblique view
          var dx = Math.cos(tl) * Math.cos(phi), dy = Math.cos(tl) * Math.sin(phi), dzv = Math.sin(tl);
          var sx = Lr * (dzv + 0.35 * dy), sy = Lr * (-dx + 0.35 * dy);
          var vis = Math.max(0.35, Math.hypot(sx, sy) / Lr);
          el('line', { x1: xz - sx, y1: yz - sy, x2: xz + sx, y2: yz + sy, stroke: PURPLE, 'stroke-width': 3 + 3 * dy, 'stroke-linecap': 'round', opacity: vis.toFixed(2) }, svg);
        }
      }
      txt(svg, (g1 + g2) / 2, cy - ch / 2 - 8, 'liquid crystal, 5 µm thick', { size: fs(9.5), fill: c.ink2 });
      el('rect', { x: pr + 14, y: cy - 22, width: 0, height: 0 }, svg);
      // pixel swatch
      var sx2 = wide ? x0 + cw + 18 : W / 2 - 30, sy2 = wide ? cy - 30 : cy + ch / 2 + 30, v8 = Math.round(255 * Math.pow(Math.min(1, T), 0.8));
      el('rect', { x: sx2, y: sy2, width: 60, height: 60, rx: 6, fill: 'rgb(' + v8 + ',' + v8 + ',' + v8 + ')', stroke: c.ink2 }, svg);
      txt(svg, sx2 + 30, sy2 + 76, 'the pixel', { size: fs(9.5), fill: c.muted });
      // transmission against voltage
      var gx = wide ? sx2 + 100 : 50, gt = wide ? 20 : sy2 + 100;
      var o = { L: gx, R: W - 14, T: gt, B: H - 40, x0: 0, x1: 5, y0: 0, y1: 1.05, xt: [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5 V']], yt: [[0, '0'], [1, '100%']], xl: 'voltage' };
      var ax = axes(svg, c, fs, o), P = [];
      for (var k = 0; k <= 100; k++) { var vv = 5 * k / 100; P.push([vv, trans(vv, lam)]); }
      poly(svg, P, ax.X, ax.Y, { stroke: c.ink, 'stroke-width': 2 });
      el('circle', { cx: ax.X(V), cy: ax.Y(T), r: 5, fill: PURPLE }, svg);
      out.innerHTML = (V <= Vth ? 'With no voltage, the rod-like molecules lie flat and twist by 90° from one side of the cell to the other. The polarisation of the light follows the twist, so it is turned through 90° and passes the crossed polariser: the pixel is <strong>bright</strong> (' + (T * 100).toFixed(0) + '%).' :
        'The electric field tilts the molecules to stand along it, starting in the middle of the cell. The light no longer follows the twist, so less of it passes the crossed polariser: transmission ' + (T * 100).toFixed(0) + '%. ' + (T < 0.05 ? 'The pixel is <strong>dark</strong>.' : 'Intermediate voltages give shades of grey.')) +
        NOTE + 'Simplified model: 90° twist, birefringence 0.1, tilt rising smoothly above a threshold of ' + Vth + ' V; Jones calculus through 120 thin layers at 550 nm. Brightness relative to the light leaving the first polariser. Polariser axes: up the page, then into the page. Molecules drawn in perspective; thicker rods point more into the page.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-op8'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Polarisation is possible for light because…', options: ['Light is a longitudinal wave', 'Light is a transverse wave: its field vibrates across the direction of travel', 'Light travels in straight lines', 'Light has many colours'], answer: 1, explanation: 'Only transverse waves have a direction of vibration to choose; sound in air cannot be polarised.' },
      { question: 'Unpolarised light passes an ideal polariser. What fraction gets through?', options: ['All', 'Half', 'A quarter', 'None'], answer: 1, explanation: 'The average of cos²θ over all directions is ½.' },
      { question: 'Polarised light meets a polariser whose axis is at 60° to its polarisation. Malus’s law gives a transmitted fraction of…', options: ['0.5', '0.25', '0.75', '0.87'], answer: 1, explanation: 'cos² 60° = 0.25.' },
      { question: 'Two crossed polarisers block all light. Placing a third at 45° between them…', options: ['Still blocks everything', 'Lets through an eighth of the original unpolarised light', 'Lets through half', 'Doubles the darkness'], answer: 1, explanation: '½ × cos² 45° × cos² 45° = ⅛.' },
      { question: 'At Brewster’s angle, light reflected from glass is…', options: ['Unpolarised', 'Completely polarised, with its field parallel to the surface', 'Circularly polarised', 'Not reflected at all'], answer: 1, explanation: 'The p component is not reflected at all; tan θ_B = n.' },
      { question: 'Why do polarising sunglasses cut glare from a wet road?', options: ['They are darker', 'Glare is partly polarised horizontally, and the lenses block horizontal polarisation', 'They block ultraviolet', 'They absorb water'], answer: 1, explanation: 'Reflection off a horizontal surface favours the s polarisation, which is horizontal.' },
      { question: 'A quarter-wave plate turns linear light at 45° to its axes into…', options: ['Linear light at 90°', 'Circularly polarised light', 'Unpolarised light', 'Light at a different colour'], answer: 1, explanation: 'Two equal components a quarter of a cycle apart give circular polarisation.' },
      { question: 'A half-wave plate with its fast axis at 0° receives linear light at 30°. The output is…', options: ['Linear at 30°', 'Linear at 150° (that is, −30°)', 'Circular', 'Linear at 60°'], answer: 1, explanation: 'A half-wave plate mirrors the polarisation direction in its fast axis.' },
      { question: 'A calcite crystal shows two images because…', options: ['It has two surfaces', 'It is birefringent: the two polarisations have different refractive indices and refract differently', 'It reflects light internally', 'It is chiral'], answer: 1, explanation: 'The ordinary and extraordinary rays are polarised at right angles to each other.' },
      { question: 'In a standard twisted nematic LCD pixel between crossed polarisers, applying a voltage…', options: ['Makes the pixel brighter', 'Untwists the molecules so the light is no longer rotated, and the pixel goes dark', 'Changes the colour of the backlight', 'Heats the crystal'], answer: 1, explanation: 'With no voltage the twist rotates the light by 90° so it passes; the field destroys the guiding.' }
    ]);
  };
})();
