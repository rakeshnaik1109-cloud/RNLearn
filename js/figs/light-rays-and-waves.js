/* ==========================================================================
   RNLearn — Light, Rays and Waves (Rays and Waves, Part 1)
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
  var OP_PART = 1;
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
    { name: 'Rays and brightness', color: '#d97706' },
    { name: 'The speed of light', color: '#0e7490' },
    { name: 'What light is', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: 'c. 300 BC', icon: '📐', era: 0, sec: 3, title: 'Euclid’s Optics', text: 'Euclid describes vision with straight lines from the eye, the start of geometrical optics.' },
    { year: 'c. 1020', icon: '👁️', era: 0, sec: 3, title: 'The Book of Optics', text: 'Ibn al-Haytham argues that light travels in straight lines from objects into the eye, and studies the camera obscura.' },
    { year: '1604', icon: '🔭', era: 0, sec: 7, title: 'Kepler’s inverse square', text: 'Johannes Kepler states that the strength of light falls with the square of the distance from its source.' },
    { year: '1672', icon: '🌈', era: 2, sec: 6, title: 'Newton’s prism', text: 'Isaac Newton reports that white light is a mixture of colours that a prism separates.' },
    { year: '1676', icon: '🪐', era: 1, sec: 4, title: 'Rømer and Io', text: 'Ole Rømer explains delays in the eclipses of Jupiter’s moon Io: light takes time to cross Earth’s orbit.' },
    { year: '1690', icon: '🌊', era: 2, sec: 5, title: 'Huygens’ wavefronts', text: 'Christiaan Huygens publishes his Treatise on Light, in which every point of a wavefront sends out new wavelets.' },
    { year: '1760', icon: '💡', era: 0, sec: 7, title: 'Lambert’s Photometria', text: 'Johann Heinrich Lambert sets out the laws of brightness, including the cosine law for tilted surfaces.' },
    { year: '1800', icon: '🌡️', era: 2, sec: 6, title: 'Invisible rays', text: 'William Herschel finds that a thermometer beyond the red end of the Sun’s spectrum still warms: infrared.' },
    { year: '1801', icon: '〰️', era: 2, sec: 5, title: 'Young’s fringes', text: 'Thomas Young introduces the principle of interference: two waves of light can add up or cancel.' },
    { year: '1849', icon: '⚙️', era: 1, sec: 4, title: 'Fizeau’s wheel', text: 'Hippolyte Fizeau times light over a 17 km round trip with a spinning toothed wheel.' },
    { year: '1865', icon: '⚡', era: 2, sec: 5, title: 'Maxwell’s waves', text: 'James Clerk Maxwell shows that electric and magnetic fields can travel as a wave at the speed of light.' },
    { year: '1888', icon: '📡', era: 2, sec: 6, title: 'Hertz’s radio waves', text: 'Heinrich Hertz makes and detects electromagnetic waves in his laboratory, confirming Maxwell.' },
    { year: '1905', icon: '✨', era: 2, sec: 5, title: 'Light quanta', text: 'Albert Einstein proposes that light carries energy in packets, later called photons.' },
    { year: '1983', icon: '📏', era: 1, sec: 4, title: 'The metre from light', text: 'The speed of light is fixed at exactly 299,792,458 m/s and the metre defined from it.' }
  ];
  FIG['fig-op1-timeline'] = function (figEl) {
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
     Figure: pinhole camera, geometric blur against diffraction blur
     ----------------------------------------------------------------------- */
  FIG['fig-op1-pinhole'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var ld = Math.log10(0.6), sp = 150, LAM = 550e-6, S = 2000; // mm
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op1-ph-d', label: 'Pinhole diameter', min: -1.3, max: 0.5, step: 0.01, value: ld, onChange: function (v) { ld = v; draw(); } });
    FIG.slider(ctr, { id: 'op1-ph-s', label: 'Pinhole to screen', min: 20, max: 500, step: 5, value: sp, unit: 'mm', onChange: function (v) { sp = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function blur(d) { var g = d * (S + sp) / S, f = 2.44 * LAM * sp / d; return { g: g, f: f, t: Math.sqrt(g * g + f * f) }; }
    function draw() {
      var d = Math.pow(10, ld), b = blur(d), dopt = Math.sqrt(2.44 * LAM * sp * S / (S + sp)), hImg = 1000 * sp / S;
      var inp = container.querySelector('#op1-ph-d'); if (inp) inp.parentNode.querySelector('.fig-control-value').textContent = (d < 0.1 ? d.toFixed(3) : d.toFixed(2)) + ' mm';
      var c = C(), W0 = svgWrap.clientWidth || container.clientWidth || 640, wide = W0 >= 600, H = wide ? 330 : 540;
      var A = newSVG(svgWrap, container, H, 'A pinhole camera and the blur of its image'), W = A.W, svg = A.svg, fs = A.fs;
      var pw = wide ? W * 0.56 : W, ph = wide ? H : 240;
      // diagram
      var oy = ph / 2, ox = 30, px = pw * 0.45, sx = pw - 26, hObj = ph * 0.3, hIm = hObj * (sx - px) / (px - ox), ap = Math.max(2, Math.min(26, d * 9));
      el('line', { x1: ox, y1: oy, x2: sx, y2: oy, stroke: c.border, 'stroke-dasharray': '4 4' }, svg);
      // object: an arrow with a flame on top
      arrow(svg, ox, oy + hObj, ox, oy - hObj, c.ink, 3, 9);
      el('ellipse', { cx: ox, cy: oy - hObj - 9, rx: 5, ry: 8, fill: AMBER }, svg);
      txt(svg, ox + 4, oy + hObj + 16, 'object', { size: fs(10), fill: c.muted, anchor: 'start' });
      // wall with a hole
      el('rect', { x: px - 3, y: 10, width: 6, height: oy - ap / 2 - 10, fill: c.ink2 }, svg);
      el('rect', { x: px - 3, y: oy + ap / 2, width: 6, height: ph - 10 - oy - ap / 2, fill: c.ink2 }, svg);
      txt(svg, px, ph - 0, 'pinhole', { size: fs(10), fill: c.muted });
      el('rect', { x: sx, y: 14, width: 5, height: ph - 34, fill: c.faint }, svg);
      txt(svg, sx - 2, ph - 0, 'screen', { size: fs(10), fill: c.muted, anchor: 'end' });
      // rays from the top and foot of the object through the edges of the hole
      [[oy - hObj, AMBER], [oy + hObj, BLUE]].forEach(function (p) {
        [-ap / 2, ap / 2].forEach(function (e) {
          var yy = oy + e, k = (sx - ox) / (px - ox), ye = p[0] + (yy - p[0]) * k;
          ray(svg, ox, p[0], sx, ye, p[1], 1.3, 0.85);
        });
      });
      // what the screen shows
      var vx = wide ? pw + 24 : 30, vy = wide ? 24 : ph + 14, vw = wide ? W - pw - 40 : W - 60, vh = wide ? 120 : 110;
      var fid = 'op1blur' + Math.round(Math.random() * 1e6);
      var defs = el('defs', {}, svg), flt = el('filter', { id: fid, x: '-50%', y: '-50%', width: '200%', height: '200%' }, defs);
      var rel = b.t / hImg, sd = Math.min(40, rel * vh * 0.9 * 0.45);
      el('feGaussianBlur', { stdDeviation: sd.toFixed(2) }, flt);
      el('rect', { x: vx, y: vy, width: vw, height: vh, fill: '#111', rx: 4 }, svg);
      var bright = Math.max(0.12, Math.min(1, Math.pow(d / sp * 120, 0.7)));
      var gF = el('g', { filter: 'url(#' + fid + ')', opacity: bright.toFixed(2) }, svg), cx = vx + vw / 2, cy = vy + vh / 2, L = vh * 0.32;
      // the image: an arrow pointing down, flame at the bottom
      el('line', { x1: cx, y1: cy - L, x2: cx, y2: cy + L, stroke: '#ffe9a8', 'stroke-width': 5 }, gF);
      el('line', { x1: cx, y1: cy + L, x2: cx + 6, y2: cy + L - 8, stroke: '#ffe9a8', 'stroke-width': 4 }, gF);
      el('line', { x1: cx, y1: cy + L, x2: cx - 6, y2: cy + L - 8, stroke: '#ffe9a8', 'stroke-width': 4 }, gF);
      el('ellipse', { cx: cx, cy: cy + L + 8, rx: 5, ry: 8, fill: '#f59e0b' }, gF);
      txt(svg, vx + vw / 2, vy + vh + 15, 'what the screen shows (image is upside down)', { size: fs(9.5), fill: c.muted });
      // blur against diameter plot
      var gy = wide ? vy + vh + 30 : vy + vh + 30, gh = H - gy - 4;
      if (gh > 60) {
        var bx = axes(svg, c, fs, { L: vx + 34, R: vx + vw, T: gy, B: gy + gh - 30, x0: -1.3, x1: 0.5, y0: -2, y1: 0.7,
          xt: [[-1, '0.1'], [0, '1 mm']], yt: [[-1, '0.1'], [0, '1 mm']], xl: 'pinhole diameter (log scale)', yl: '' });
        var pg = [], pf = [], pt = [];
        for (var k = 0; k <= 90; k++) { var lx = -1.3 + 1.8 * k / 90, q = blur(Math.pow(10, lx)); pg.push([lx, Math.log10(q.g)]); pf.push([lx, Math.max(-2, Math.min(0.7, Math.log10(q.f)))]); pt.push([lx, Math.min(0.7, Math.log10(q.t))]); }
        poly(svg, pg, bx.X, bx.Y, { stroke: BLUE, 'stroke-width': 1.4, 'stroke-dasharray': '4 3' });
        poly(svg, pf, bx.X, bx.Y, { stroke: RED, 'stroke-width': 1.4, 'stroke-dasharray': '4 3' });
        poly(svg, pt, bx.X, bx.Y, { stroke: c.ink, 'stroke-width': 2 });
        el('circle', { cx: bx.X(ld), cy: bx.Y(Math.log10(b.t)), r: 4.5, fill: c.accent }, svg);
        txt(svg, bx.X(-1.25), bx.Y(-1.75), 'geometric', { size: fs(9), fill: BLUE, anchor: 'start' });
        txt(svg, bx.X(0.45), bx.Y(-1.75), 'diffraction', { size: fs(9), fill: RED, anchor: 'end' });
      }
      var verdict = d > 1.5 * dopt ? 'The hole is too big: each point of the object makes a patch the size of the hole on the screen.' : d < dopt / 1.5 ? 'The hole is too small: light spreading out by diffraction blurs the image, and the image is also very dim.' : 'Close to the sharpest image this camera can make.';
      out.innerHTML = 'Blur on the screen: <strong>' + b.t.toFixed(2) + ' mm</strong> (geometric ' + b.g.toFixed(2) + ' mm, diffraction ' + b.f.toFixed(2) + ' mm), for an image ' + hImg.toFixed(0) + ' mm tall. ' + verdict +
        ' The best diameter here is about <strong>' + dopt.toFixed(2) + ' mm</strong>. The f-number (screen distance ÷ hole diameter) is f/' + Math.round(sp / d) + '.' +
        NOTE + 'Object 1 m tall, 2 m away; green light of 550 nm. Blur is estimated as the hole’s shadow plus the width of the diffraction spot, 2.44λ × distance ÷ diameter, added in quadrature: a simple model.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: umbra and penumbra from a source of finite size
     ----------------------------------------------------------------------- */
  FIG['fig-op1-shadow'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var D = 30, af = 0.45, w = 40;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op1-sh-d', label: 'Size of the light source', min: 0, max: 90, step: 1, value: D, unit: 'cm', onChange: function (v) { D = v; draw(); } });
    FIG.slider(ctr, { id: 'op1-sh-a', label: 'Ball’s distance from the source', min: 0.15, max: 0.9, step: 0.01, value: af, onChange: function (v) { af = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function lit(y, a, Lw) {
      // fraction of the source seen from screen point y (all lengths in cm)
      if (D < 0.01) return Math.abs(y * a / Lw) < w / 2 ? 0 : 1;
      var r = a / Lw, e1 = (-w / 2 - y * r) / (1 - r), e2 = (w / 2 - y * r) / (1 - r);
      var lo = Math.max(-D / 2, Math.min(e1, e2)), hi = Math.min(D / 2, Math.max(e1, e2));
      return 1 - Math.max(0, hi - lo) / D;
    }
    function draw() {
      var inp = container.querySelector('#op1-sh-a'); if (inp) inp.parentNode.querySelector('.fig-control-value').textContent = Math.round(af * 300) + ' cm';
      var c = C(), Lw = 300, a = af * Lw, W0 = svgWrap.clientWidth || container.clientWidth || 640, H = W0 < 520 ? 300 : 280;
      var A = newSVG(svgWrap, container, H, 'Shadow of a ball lit by a source of finite size'), W = A.W, svg = A.svg, fs = A.fs;
      var x0 = 40, x1 = W - 110, yc = 125, k = 1.1, sc = 1.25;
      function X(x) { return x0 + (x1 - x0) * x / Lw; }
      function Y(y) { return yc - y * sc; }
      // screen brightness strip
      for (var j = 0; j < 100; j++) {
        var yy = -95 + 190 * j / 100, f = lit(yy, a, Lw);
        el('rect', { x: x1, y: Y(yy + 1.9), width: 14, height: 1.9 * sc + 0.6, fill: 'rgb(' + Math.round(30 + 225 * f) + ',' + Math.round(30 + 215 * f) + ',' + Math.round(30 + 150 * f) + ')' }, svg);
      }
      // brightness profile beside the screen
      var pts = [];
      for (j = 0; j <= 190; j++) { yy = -95 + j; pts.push([x1 + 22 + 60 * lit(yy, a, Lw), Y(yy)]); }
      el('polyline', { points: pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: 'none', stroke: c.ink2, 'stroke-width': 1.6 }, svg);
      el('line', { x1: x1 + 22, y1: Y(95), x2: x1 + 22, y2: Y(-95), stroke: c.border }, svg);
      txt(svg, x1 + 52, Y(-95) + 16, 'brightness', { size: fs(9.5), fill: c.muted });
      // source and ball
      el('rect', { x: X(0) - 5, y: Y(D / 2), width: 10, height: Math.max(2, D * sc), fill: '#facc15', stroke: AMBER }, svg);
      txt(svg, X(0), Y(-95) + 16, 'lamp', { size: fs(10), fill: c.muted });
      el('circle', { cx: X(a), cy: yc, r: w / 2 * sc, fill: c.ink2 }, svg);
      txt(svg, X(a), Y(-95) + 16, 'ball', { size: fs(10), fill: c.muted });
      // edge rays: umbra (red) and penumbra (blue) boundaries
      var u = D / 2 + (w / 2 - D / 2) * Lw / a, p = -D / 2 + (w / 2 + D / 2) * Lw / a;
      [[D / 2, u, RED], [-D / 2, -u, RED], [-D / 2, p, BLUE], [D / 2, -p, BLUE]].forEach(function (q) {
        el('line', { x1: X(0), y1: Y(q[0]), x2: X(Lw), y2: Y(q[1]), stroke: q[2], 'stroke-width': 1.2, opacity: 0.8 }, svg);
      });
      var uw = 2 * u, pw2 = 2 * p, msg;
      if (D < 0.01) msg = 'A point source casts a perfectly sharp shadow, ' + (w * Lw / a).toFixed(0) + ' cm wide: rays travel in straight lines, so each point on the screen either sees the lamp or does not.';
      else if (u > 0) msg = 'The full shadow, the <strong>umbra</strong>, is ' + uw.toFixed(0) + ' cm wide, where no part of the lamp can be seen. Around it is the <strong>penumbra</strong>, out to ' + pw2.toFixed(0) + ' cm, where part of the lamp is hidden and the light fades smoothly.';
      else msg = 'The umbra has gone: no point on the screen is completely dark. The ball now hides only the middle of the lamp, like the Moon in an annular eclipse, and the screen sees a ring of light (the shadow region beyond the umbra is called the <strong>antumbra</strong>). The penumbra spreads over ' + pw2.toFixed(0) + ' cm.';
      out.innerHTML = msg + NOTE + 'A ball 40 cm across; screen 3 m from the lamp. Red lines bound the umbra, blue lines the penumbra. Drawn in a plane, so brightness counts the fraction of the lamp’s width in view.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: how long light takes
     ----------------------------------------------------------------------- */
  FIG['fig-op1-speed'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var CL = 299792458, LY = 9.4607e15, AU = 1.495978707e11;
    var ITEMS = [
      ['Across a phone chip', 0.01, 'In the 33 picoseconds light takes to cross 1 cm, a 3 GHz processor completes only a tenth of a clock cycle. Signals in wires are slower still.'],
      ['Across a room', 5, 'About 17 nanoseconds. A camera flash lights the whole room far faster than the shutter can open.'],
      ['London to New York (straight line)', 5.57e6, 'About 19 ms in a vacuum, but about 27 ms in an optical fibre, where light moves about a third slower. Traders pay for the most direct routes.'],
      ['Earth to Moon', 3.844e8, '1.3 seconds. Laser pulses fired at reflectors left on the Moon return 2.6 seconds later, timing the distance to a few millimetres.'],
      ['Sun to Earth', AU, 'About 8 minutes 19 seconds. If the Sun vanished, we would not know for 8 minutes.'],
      ['Across Earth’s orbit', 2 * AU, 'About 16.6 minutes: the extra delay Rømer saw in the eclipses of Io when Earth was on the far side of its orbit from Jupiter. Estimates based on his observations gave about 22 minutes.'],
      ['Sun to Neptune', 30.07 * AU, 'About 4.2 hours. Radio commands to distant spacecraft take hours to arrive.'],
      ['Sun to Proxima Centauri', 4.24 * LY, '4.24 years: we see the nearest star as it was over four years ago.'],
      ['To the centre of the Milky Way', 2.6e4 * LY, 'About 26,000 years.'],
      ['To the Andromeda Galaxy', 2.5e6 * LY, 'About 2.5 million years: the light now arriving left when early humans were making stone tools.']
    ];
    var sel = 4;
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    function tstr(t) {
      if (t < 1e-9) return (t * 1e12).toPrecision(2) + ' ps';
      if (t < 1e-6) return (t * 1e9).toPrecision(2) + ' ns';
      if (t < 1e-3) return (t * 1e6).toPrecision(2) + ' µs';
      if (t < 1) return (t * 1e3).toPrecision(2) + ' ms';
      return duration(t);
    }
    function draw() {
      var c = C(), n = ITEMS.length, rowH = 30, A = newSVG(svgWrap, container, n * rowH + 44, 'Light travel times on a logarithmic scale'), W = A.W, svg = A.svg, fs = A.fs;
      var narrow = W < 560, L = narrow ? 12 : 210, R = narrow ? W - 14 : W - 100, t0 = -11, t1 = 14.5;
      function X(lt) { return L + (lt - t0) / (t1 - t0) * (R - L); }
      var ticks = [[-9, '1 ns'], [-6, '1 µs'], [-3, '1 ms'], [0, '1 s'], [Math.log10(3600), 'hour'], [Math.log10(3.156e7), 'year'], [Math.log10(3.156e10), '1000 yr'], [Math.log10(3.156e13), '10⁶ yr']];
      ticks.forEach(function (t) {
        el('line', { x1: X(t[0]), y1: 8, x2: X(t[0]), y2: n * rowH + 12, stroke: c.border, 'stroke-dasharray': '3 3' }, svg);
        if (!narrow || t[1].indexOf('yr') < 0 || t[1] === '10⁶ yr') txt(svg, X(t[0]), n * rowH + 28, t[1], { size: fs(9), fill: c.muted });
      });
      ITEMS.forEach(function (it, i) {
        var t = it[1] / CL, y = 14 + i * rowH, g = el('g', { tabindex: 0, role: 'button', 'aria-label': it[0], style: 'cursor:pointer' }, svg);
        el('rect', { x: L, y: y, width: Math.max(2, X(Math.log10(t)) - L), height: narrow ? 8 : 14, rx: 3, fill: i === sel ? AMBER : c.faint, opacity: i === sel ? 1 : 0.6 }, g);
        if (narrow) txt(g, L, y + 21, it[0] + ': ' + tstr(t), { size: fs(9.5), anchor: 'start', fill: i === sel ? c.ink : c.ink2, weight: i === sel ? 700 : 400 });
        else { txt(g, L - 8, y + 11, it[0], { size: fs(10), anchor: 'end', fill: i === sel ? c.ink : c.ink2, weight: i === sel ? 700 : 400 }); txt(g, X(Math.log10(t)) + 6, y + 11, tstr(t), { size: fs(9.5), anchor: 'start', fill: c.muted }); }
        keyClick(g, function () { sel = i; draw(); });
      });
      var it = ITEMS[sel];
      out.innerHTML = '<strong>' + it[0] + ': ' + tstr(it[1] / CL) + '.</strong> ' + it[2] + NOTE + 'Bars on a logarithmic scale: each grid step is a factor of 1,000 in the first part of the axis. Tap a row. Speed of light in a vacuum, 299,792,458 m/s.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: wavefronts and rays from a point source
     ----------------------------------------------------------------------- */
  FIG['fig-op1-wavefronts'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lr = 0, LAM = 550e-9, WIN = 0.01;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op1-wf-r', label: 'Distance from the source', min: -2, max: 4, step: 0.05, value: lr, onChange: function (v) { lr = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function dstr(m) { return m < 1 ? (m * 100).toPrecision(2) + ' cm' : m < 1000 ? m.toPrecision(2) + ' m' : (m / 1000).toPrecision(2) + ' km'; }
    function draw() {
      var R = Math.pow(10, lr), sag = WIN * WIN / (8 * R), sl = sag / LAM;
      var inp = container.querySelector('#op1-wf-r'); if (inp) inp.parentNode.querySelector('.fig-control-value').textContent = dstr(R);
      var c = C(), W0 = svgWrap.clientWidth || container.clientWidth || 640, wide = W0 >= 600, H = wide ? 250 : 470;
      var A = newSVG(svgWrap, container, H, 'Spherical wavefronts from a point source, flattening with distance'), W = A.W, svg = A.svg, fs = A.fs;
      var pw = wide ? W * 0.5 : W, ph = wide ? H : 230;
      var cid = 'op1wf' + Math.round(Math.random() * 1e6), defs = el('defs', {}, svg);
      el('rect', { x: 0, y: 0, width: pw, height: ph }, el('clipPath', { id: cid + 'a' }, defs));
      var gL = el('g', { 'clip-path': 'url(#' + cid + 'a)' }, svg);
      // left: overall view
      var sx = 24, sy = ph / 2, maxR = pw - 40;
      for (var k = 1; k <= 9; k++) {
        var r = maxR * k / 9;
        el('path', { d: 'M' + (sx + r * Math.cos(0.75)) + ',' + (sy - r * Math.sin(0.75)) + ' A' + r + ',' + r + ' 0 0 1 ' + (sx + r * Math.cos(0.75)) + ',' + (sy + r * Math.sin(0.75)), fill: 'none', stroke: TEAL, 'stroke-width': 1.4, opacity: 0.75 }, gL);
      }
      [-0.6, -0.3, 0, 0.3, 0.6].forEach(function (a) { ray(gL, sx, sy, sx + maxR * Math.cos(a), sy + maxR * Math.sin(a), AMBER, 1.3, 0.9); });
      el('circle', { cx: sx, cy: sy, r: 5, fill: AMBER }, svg);
      // the window, placed on a log scale of distance
      var wx = sx + 30 + (maxR - 40) * (lr + 2) / 6;
      el('rect', { x: wx - 5, y: sy - 26, width: 10, height: 52, fill: 'none', stroke: c.ink, 'stroke-width': 1.6 }, svg);
      txt(svg, wx, sy + 42, 'window', { size: fs(9.5), fill: c.ink2 });
      txt(svg, sx, ph - 6, 'source', { size: fs(9.5), fill: c.muted, anchor: 'start' });
      // right: zoom into a 1 cm window
      var zx = wide ? pw + 20 : 20, zy = wide ? 16 : ph + 10, zw = wide ? W - pw - 36 : W - 40, zh = H - zy - 34;
      el('rect', { x: zx, y: zy, width: zw, height: zh, fill: c.raised, stroke: c.border }, svg);
      var lamPx = Math.min(26, zw / 9), sagPx = Math.min(zw * 0.8, sl * lamPx);
      el('rect', { x: zx, y: zy, width: zw, height: zh }, el('clipPath', { id: cid + 'b' }, defs));
      var gZ = el('g', { 'clip-path': 'url(#' + cid + 'b)' }, svg);
      for (var m = -40; m < 40; m++) {
        var x = zx + 12 + m * lamPx;
        if (x + sagPx < zx || x > zx + zw) continue;
        // arc through (x - sagPx at top and bottom) bulging to the right
        el('path', { d: 'M' + (x).toFixed(1) + ',' + (zy + 4) + ' Q' + (x + 2 * sagPx).toFixed(1) + ',' + (zy + zh / 2) + ' ' + x.toFixed(1) + ',' + (zy + zh - 4), fill: 'none', stroke: TEAL, 'stroke-width': 1.6 }, gZ);
      }
      txt(svg, zx + zw / 2, zy + zh + 16, 'inside the window, 1 cm across (one wavelength between lines, not to scale)', { size: fs(9), fill: c.muted });
      var verdict = sl > 10 ? 'Across the window the wavefronts are strongly curved: the light is visibly spreading from a nearby point.' : sl > 0.25 ? 'The wavefronts are still curved by a noticeable fraction of a wavelength, enough to matter in an interferometer.' : 'The wavefronts are flat to a small fraction of a wavelength: to any measurement over this window, the light is a <strong>plane wave</strong> and its rays are parallel.';
      out.innerHTML = 'Across a 1 cm window ' + dstr(R) + ' from the source, each wavefront bulges by <strong>' + (sag * 1e6 < 0.01 ? sci(sag * 1e9, 2) + ' nm' : (sag * 1e6).toPrecision(2) + ' µm') + '</strong>, which is ' + (sl < 0.01 ? sci(sl, 2) : sl.toPrecision(2)) + ' wavelengths of green light. ' + verdict +
        NOTE + 'Bulge (sagitta) = w²/8R for a window of width w at distance R. Rays are always perpendicular to the wavefronts.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the electromagnetic spectrum
     ----------------------------------------------------------------------- */
  FIG['fig-op1-spectrum'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var CL = 299792458, HP = 6.62607015e-34, EVJ = 1.602176634e-19, ll = Math.log10(550e-9);
    var BANDS = [
      [-14, -11, 'gamma rays', '#6b21a8', 'Emitted by atomic nuclei and in cosmic explosions; used in cancer treatment.'],
      [-11, -8, 'X-rays', '#4338ca', 'Pass through soft tissue but not bone; their wavelengths match the spacing of atoms in crystals.'],
      [-8, Math.log10(380e-9), 'ultraviolet', '#7c3aed', 'Causes sunburn; most of the Sun’s ultraviolet is absorbed by ozone high in the atmosphere.'],
      [Math.log10(380e-9), Math.log10(750e-9), 'visible', '#16a34a', 'The narrow band the eye detects, from violet near 380 nm to deep red near 750 nm.'],
      [Math.log10(750e-9), -3, 'infrared', '#dc2626', 'Felt as heat; carries the signals in optical fibres at 1.3 and 1.55 µm, and is used by night-vision cameras.'],
      [-3, 0, 'microwaves', '#d97706', 'Used by radar, mobile phones, Wi-Fi and microwave ovens (12 cm).'],
      [0, 4, 'radio', '#0e7490', 'Broadcast radio and television; very long waves reach submarines under the sea.']
    ];
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op1-sp-l', label: 'Wavelength', min: -13, max: 3, step: 0.01, value: ll, onChange: function (v) { ll = v; draw(); } });
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS;
    [['Green light', Math.log10(550e-9)], ['Fibre telecom', Math.log10(1550e-9)], ['Wi-Fi', Math.log10(0.125)], ['Medical X-ray', -10.7]].forEach(function (p) {
      var b = btn(p[0], bwrap); b.addEventListener('click', function () { ll = p[1]; var s = container.querySelector('#op1-sp-l'); if (s) s.value = ll; draw(); });
    });
    var out = div('', container); out.style.cssText = READ_CSS;
    function lstr(m) {
      if (m < 1e-9) return (m * 1e12).toPrecision(3) + ' pm';
      if (m < 1e-6) return (m * 1e9).toPrecision(3) + ' nm';
      if (m < 1e-3) return (m * 1e6).toPrecision(3) + ' µm';
      if (m < 1) return (m * 1e3).toPrecision(3) + ' mm';
      if (m < 1000) return m.toPrecision(3) + ' m';
      return (m / 1000).toPrecision(3) + ' km';
    }
    function fstr(f) {
      var u = [[1e18, 'EHz'], [1e15, 'PHz'], [1e12, 'THz'], [1e9, 'GHz'], [1e6, 'MHz'], [1e3, 'kHz'], [1, 'Hz']];
      for (var i = 0; i < u.length; i++) if (f >= u[i][0]) return (f / u[i][0]).toPrecision(3) + ' ' + u[i][1];
      return f.toPrecision(3) + ' Hz';
    }
    function estr(e) { return e >= 1e3 ? (e / 1e3).toPrecision(3) + ' keV' : e >= 0.01 ? e.toPrecision(3) + ' eV' : sci(e, 2) + ' eV'; }
    function draw() {
      var lam = Math.pow(10, ll), f = CL / lam, E = HP * f / EVJ;
      var inp = container.querySelector('#op1-sp-l'); if (inp) inp.parentNode.querySelector('.fig-control-value').textContent = lstr(lam);
      var c = C(), A = newSVG(svgWrap, container, 170, 'The electromagnetic spectrum with the visible band enlarged'), W = A.W, svg = A.svg, fs = A.fs;
      var L = 14, R = W - 14;
      function X(v) { return L + (v + 13) / 16 * (R - L); }
      var band = null;
      BANDS.forEach(function (b) {
        var a = Math.max(b[0], -13), z = Math.min(b[1], 3);
        el('rect', { x: X(a), y: 22, width: X(z) - X(a), height: 22, fill: b[3], opacity: 0.8 }, svg);
        if (ll >= b[0] && ll < b[1]) band = b;
        if (b[2] !== 'visible' && X(z) - X(a) > 46) txt(svg, (X(a) + X(z)) / 2, 37, b[2], { size: fs(9), fill: '#fff', weight: 600 });
      });
      txt(svg, L, 14, 'short wavelength, high frequency', { size: fs(9), fill: c.muted, anchor: 'start' });
      txt(svg, R, 14, 'long wavelength', { size: fs(9), fill: c.muted, anchor: 'end' });
      // visible zoom
      var v0 = X(Math.log10(380e-9)), v1 = X(Math.log10(750e-9)), zl = L + 20, zr = R - 20;
      el('polygon', { points: [v0, 44, v1, 44, zr, 80, zl, 80].join(','), fill: c.raised, stroke: c.border }, svg);
      for (var k = 0; k < 120; k++) {
        var nm = 380 + 370 * k / 120;
        el('rect', { x: zl + (zr - zl) * k / 120, y: 80, width: (zr - zl) / 120 + 0.8, height: 30, fill: wlRGB(nm) }, svg);
      }
      [400, 500, 600, 700].forEach(function (nm) { var x = zl + (zr - zl) * (nm - 380) / 370; txt(svg, x, 124, nm + ' nm', { size: fs(9), fill: c.muted }); });
      // marker
      var mx = X(Math.max(-13, Math.min(3, ll)));
      el('polygon', { points: [mx, 46, mx - 6, 56, mx + 6, 56].join(','), fill: c.ink }, svg);
      el('line', { x1: mx, y1: 18, x2: mx, y2: 46, stroke: c.ink, 'stroke-width': 2 }, svg);
      var nmv = lam * 1e9, colour = '';
      if (nmv >= 380 && nmv < 750) {
        var zx = zl + (zr - zl) * (nmv - 380) / 370;
        el('line', { x1: zx, y1: 76, x2: zx, y2: 114, stroke: c.ink, 'stroke-width': 2.5 }, svg);
        colour = nmv < 450 ? 'violet' : nmv < 495 ? 'blue' : nmv < 570 ? 'green' : nmv < 590 ? 'yellow' : nmv < 620 ? 'orange' : 'red';
      }
      txt(svg, W / 2, 152, band ? band[2] + (colour ? ' (' + colour + ')' : '') : '', { size: fs(11), weight: 700, fill: c.ink });
      out.innerHTML = 'Wavelength <strong>' + lstr(lam) + '</strong>, frequency <strong>' + fstr(f) + '</strong>, photon energy <strong>' + estr(E) + '</strong>. ' + (band ? band[4] : '') +
        NOTE + 'Frequency = c ÷ wavelength; photon energy = Planck’s constant × frequency. Band edges are conventions, not sharp boundaries.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the inverse-square law and the cosine law
     ----------------------------------------------------------------------- */
  FIG['fig-op1-inverse'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var r = 2, th = 0, P = 10;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op1-is-r', label: 'Distance from the lamp', min: 1, max: 4, step: 0.05, value: r, unit: 'm', onChange: function (v) { r = v; draw(); } });
    FIG.slider(ctr, { id: 'op1-is-t', label: 'Tilt of the card', min: 0, max: 80, step: 1, value: th, unit: '°', onChange: function (v) { th = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), W0 = svgWrap.clientWidth || container.clientWidth || 640, H = 250;
      var A = newSVG(svgWrap, container, H, 'Light from a lamp spreading over a larger area with distance'), W = A.W, svg = A.svg, fs = A.fs;
      var lx = 30, ly = H / 2 - 6, sc = (W - 110) / 4, half = 18;
      // the cone of rays through a 1 m by 1 m square at 1 m
      var xr = lx + sc * r, hr = half * r;
      el('polygon', { points: [lx, ly, xr, ly - hr, xr, ly + hr].join(','), fill: '#facc15', opacity: 0.22 }, svg);
      [-1, -0.5, 0, 0.5, 1].forEach(function (k) { ray(svg, lx, ly, lx + sc * 4, ly + k * half * 4, AMBER, 1, 0.55); });
      [1, 2, 3, 4].forEach(function (d) {
        var x = lx + sc * d, h = half * d;
        el('line', { x1: x, y1: ly - h, x2: x, y2: ly + h, stroke: c.border, 'stroke-width': 1.2 }, svg);
        for (var k = 1; k < d; k++) el('line', { x1: x - 3, y1: ly - h + 2 * h * k / d, x2: x + 3, y2: ly - h + 2 * h * k / d, stroke: c.border }, svg);
        txt(svg, x, ly + h + 14, d + ' m', { size: fs(9.5), fill: c.muted });
      });
      // the card, tilted
      var t = rad(th), cw = 26;
      el('line', { x1: xr - cw * Math.sin(t), y1: ly - cw * Math.cos(t), x2: xr + cw * Math.sin(t), y2: ly + cw * Math.cos(t), stroke: c.accent, 'stroke-width': 5, 'stroke-linecap': 'round' }, svg);
      el('circle', { cx: lx, cy: ly, r: 7, fill: '#facc15', stroke: AMBER }, svg);
      txt(svg, lx, ly + 24, 'lamp', { size: fs(9.5), fill: c.muted });
      var E0 = P / (4 * Math.PI * r * r), E = E0 * Math.cos(t);
      txt(svg, W - 8, 20, 'The same light covers ' + (r * r).toFixed(1) + '× the area at ' + r.toFixed(1) + ' m', { size: fs(10), fill: c.ink2, anchor: 'end' });
      out.innerHTML = 'The light reaching the card is <strong>' + (E * 1000).toFixed(0) + ' mW per square metre</strong>' + (th > 0 ? ' (' + (E0 * 1000).toFixed(0) + ' mW/m² if it faced the lamp; tilting it by ' + th + '° multiplies this by cos ' + th + '° = ' + Math.cos(t).toFixed(2) + ')' : '') + '. ' +
        'Doubling the distance spreads the same light over four times the area, so the irradiance falls to a quarter: the <strong>inverse-square law</strong>. Tilting the card makes it catch fewer rays: the <strong>cosine law</strong>, which is why the sun warms the ground less in winter.' +
        NOTE + 'A small lamp sending ' + P + ' W of light equally in all directions: irradiance = P ÷ (4πr²) × cos θ. Each square in the cone is 1 m² at 1 m.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: when does ray optics fail? Light through a slit (Fresnel diffraction)
     ----------------------------------------------------------------------- */
  // Fresnel integrals C(x), S(x): Abramowitz and Stegun 7.3.32-33 (error < 2e-3)
  function fresnelCS(x) {
    var s = x < 0 ? -1 : 1, z = Math.abs(x), f = (1 + 0.926 * z) / (2 + 1.792 * z + 3.104 * z * z), g = 1 / (2 + 4.142 * z + 3.492 * z * z + 6.670 * z * z * z), a = Math.PI * z * z / 2;
    return [s * (0.5 + f * Math.sin(a) - g * Math.cos(a)), s * (0.5 - f * Math.cos(a) - g * Math.sin(a))];
  }
  function slitI(x, a, lam, L) {
    // intensity behind a slit of width a (plane wave, intensity 1), at x on a screen a distance L away
    var k = Math.sqrt(2 / (lam * L)), p = fresnelCS(k * (a / 2 - x)), q = fresnelCS(k * (-a / 2 - x)), dc = p[0] - q[0], ds = p[1] - q[1];
    return 0.5 * (dc * dc + ds * ds);
  }
  FIG['fig-op1-raylimit'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var la = Math.log10(1e-3), lL = 0, LAM = 550e-9;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op1-rl-a', label: 'Slit width', min: -5.7, max: -2, step: 0.01, value: la, onChange: function (v) { la = v; draw(); } });
    FIG.slider(ctr, { id: 'op1-rl-l', label: 'Slit to screen', min: -2, max: 1, step: 0.01, value: lL, onChange: function (v) { lL = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function m2s(m) { return m < 1e-3 ? (m * 1e6).toPrecision(2) + ' µm' : m < 1 ? (m * 1e3).toPrecision(2) + ' mm' : m.toPrecision(2) + ' m'; }
    function draw() {
      var a = Math.pow(10, la), L = Math.pow(10, lL), NF = a * a / (LAM * L);
      var i1 = container.querySelector('#op1-rl-a'); if (i1) i1.parentNode.querySelector('.fig-control-value').textContent = m2s(a);
      var i2 = container.querySelector('#op1-rl-l'); if (i2) i2.parentNode.querySelector('.fig-control-value').textContent = m2s(L);
      var c = C(), A = newSVG(svgWrap, container, 240, 'Light on a screen behind a slit, compared with the sharp shadow of ray optics'), W = A.W, svg = A.svg, fs = A.fs;
      var X = Math.max(0.8 * a, 3 * LAM * L / a), n = 500, pts = [], ymax = 0, ys = [];
      for (var j = 0; j <= n; j++) { var x = -X + 2 * X * j / n, I = slitI(x, a, LAM, L); ys.push([x, I]); ymax = Math.max(ymax, I); }
      ymax = Math.max(1.4, ymax * 1.08);
      var ax = axes(svg, c, fs, { L: 44, R: W - 12, T: 34, B: 196, x0: -X, x1: X, y0: 0, y1: ymax,
        xt: [[-X, '−' + m2s(X)], [0, '0'], [X, m2s(X)]], yt: [[0, '0'], [1, '1']], xl: 'position on the screen', yl: 'brightness' });
      // ray-optics prediction: a sharp-edged strip
      el('polyline', { points: [[ax.X(-X), ax.Y(0)], [ax.X(-a / 2), ax.Y(0)], [ax.X(-a / 2), ax.Y(1)], [ax.X(a / 2), ax.Y(1)], [ax.X(a / 2), ax.Y(0)], [ax.X(X), ax.Y(0)]].map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: 'none', stroke: BLUE, 'stroke-width': 1.5, 'stroke-dasharray': '5 3' }, svg);
      poly(svg, ys, ax.X, ax.Y, { stroke: c.ink, 'stroke-width': 2 });
      // strip of the pattern as seen
      for (j = 0; j < n; j += 2) {
        var v = Math.min(1, ys[j][1] / Math.max(1, ymax / 1.08));
        el('rect', { x: ax.X(ys[j][0]), y: 8, width: (W - 56) / n * 2 + 0.6, height: 18, fill: 'rgb(' + Math.round(20 + 180 * v) + ',' + Math.round(20 + 230 * v) + ',' + Math.round(20 + 60 * v) + ')' }, svg);
      }
      var verdict = NF > 30 ? 'Ray optics works well: the light makes a sharp-edged strip the width of the slit, with only fine ripples near the edges.' : NF > 1 ? 'In between: the strip is still roughly the width of the slit, but the edges are fringed and blurred. This is <strong>Fresnel diffraction</strong>.' : 'Ray optics has failed: the light spreads far beyond the geometric shadow, into a central band about 2λL/a = ' + m2s(2 * LAM * L / a) + ' wide with weak side bands. This is <strong>Fraunhofer diffraction</strong>.';
      out.innerHTML = 'Fresnel number a²/λL = <strong>' + (NF >= 100 ? Math.round(NF).toLocaleString('en-GB') : NF.toPrecision(2)) + '</strong>. ' + verdict +
        NOTE + 'Dashed blue: the shadow ray optics predicts. Black: the wave calculation (Fresnel integrals) for green light, 550 nm. Part 7 explains the pattern.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-op1'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Why does a pinhole camera form an upside-down image?', options: ['The pinhole acts as a lens', 'Light travels in straight lines, so rays from the top of the object pass through the hole and land at the bottom of the screen', 'The screen reflects the image', 'The eye turns it over'], answer: 1, explanation: 'Each point of the screen receives light from only one direction through the hole.' },
      { question: 'Making a pinhole smaller and smaller…', options: ['Always sharpens the image', 'Sharpens it at first, then blurs it again as diffraction takes over', 'Has no effect on sharpness', 'Turns the image the right way up'], answer: 1, explanation: 'There is a best size, roughly the square root of the wavelength times the screen distance; Rayleigh studied it in 1891.' },
      { question: 'What causes a penumbra?', options: ['Light bending around the object', 'The light source has a finite size, so some points see part of it', 'Reflection from the ground', 'Dust in the air'], answer: 1, explanation: 'A point source would cast a shadow with no penumbra at all.' },
      { question: 'How did Ole Rømer first show that light has a finite speed (1676)?', options: ['By flashing lanterns between hills', 'From delays in the eclipses of Jupiter’s moon Io when Earth was farther from Jupiter', 'With a spinning toothed wheel', 'From the colours of a prism'], answer: 1, explanation: 'Fizeau’s toothed wheel came much later, in 1849.' },
      { question: 'Since 1983 the speed of light in a vacuum has been…', options: ['Measured to about one part in a billion', 'Fixed exactly at 299,792,458 m/s, with the metre defined from it', 'Revised every year', 'Known only to three figures'], answer: 1, explanation: 'The metre is the distance light travels in 1/299,792,458 of a second.' },
      { question: 'Visible light has wavelengths of roughly…', options: ['380 to 750 nanometres', '1 to 10 micrometres', '1 to 10 millimetres', '0.1 to 1 nanometres'], answer: 0, explanation: 'A narrow slice of the electromagnetic spectrum, between ultraviolet and infrared.' },
      { question: 'If you halve the wavelength of light, its frequency…', options: ['Halves', 'Stays the same', 'Doubles', 'Quadruples'], answer: 2, explanation: 'Frequency × wavelength = speed of light, which is fixed.' },
      { question: 'At three times the distance from a small lamp, the irradiance is…', options: ['A third', 'A sixth', 'A ninth', 'The same'], answer: 2, explanation: 'The same power spreads over 3² = 9 times the area.' },
      { question: 'How are rays related to wavefronts?', options: ['They are parallel to the wavefronts', 'Rays are perpendicular to the wavefronts and show the direction the wave travels', 'They are unrelated', 'Rays exist only in lasers'], answer: 1, explanation: 'In an ordinary material, the rays are the normals to the wavefronts.' },
      { question: 'Ray optics works well when…', options: ['Openings and objects are much larger than the wavelength (large Fresnel number)', 'The light is very bright', 'The wavelength is longer than the opening', 'The light is a laser'], answer: 0, explanation: 'When openings are comparable to the wavelength, diffraction spreads the light and wave optics is needed.' }
    ]);
  };
})();
