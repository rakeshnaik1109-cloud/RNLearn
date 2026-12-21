/* ==========================================================================
   RNLearn — Coherence (Rays and Waves, Part 10)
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
  var OP_PART = 10;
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
    { name: 'Fringes and stars', color: '#d97706' },
    { name: 'A theory of coherence', color: '#0e7490' },
    { name: 'Photons and giant telescopes', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1868', icon: '🔭', era: 0, sec: 6, title: 'Fizeau’s suggestion', text: 'Hippolyte Fizeau proposes covering a telescope with a mask with two holes: the fringes would fade for a star of a certain size, revealing it.' },
    { year: '1891', icon: '📏', era: 0, sec: 3, title: 'Visibility curves', text: 'Albert Michelson measures how the fringes of his interferometer fade with path difference and deduces the structure of spectral lines from them.' },
    { year: '1920', icon: '⭐', era: 0, sec: 6, title: 'The size of Betelgeuse', text: 'Michelson and Francis Pease, with a 6 m beam on the Mount Wilson 100-inch telescope, see the fringes of Betelgeuse vanish and measure its diameter: 0.047 seconds of arc.' },
    { year: '1934', icon: '📐', era: 1, sec: 5, title: 'Coherence from a source’s shape', text: 'Pieter van Cittert, and Frits Zernike in 1938, show that the spatial coherence of light from a distant source is the Fourier transform of its shape.' },
    { year: '1956', icon: '📡', era: 1, sec: 8, title: 'Hanbury Brown and Twiss', text: 'Robert Hanbury Brown and Richard Twiss show that the intensity fluctuations of light at two detectors are correlated, and measure the size of Sirius this way.' },
    { year: '1960', icon: '🔴', era: 1, sec: 3, title: 'The laser', text: 'The first laser makes light whose phase stays steady for microseconds or longer: coherence lengths of metres to kilometres.' },
    { year: '1963', icon: '⚛️', era: 2, sec: 8, title: 'The quantum theory of coherence', text: 'Roy Glauber describes coherence in terms of photons, explaining why thermal light bunches and laser light does not. Nobel Prize 2005.' },
    { year: '1970', icon: '✨', era: 2, sec: 7, title: 'Speckle interferometry', text: 'Antoine Labeyrie shows that short exposures of the speckled image of a star, blurred by the atmosphere, still contain information down to the diffraction limit.' },
    { year: '1977', icon: '1️⃣', era: 2, sec: 8, title: 'Photon antibunching', text: 'Jeff Kimble, Mario Dagenais and Leonard Mandel see photons from single atoms arriving one at a time, a kind of light with no classical explanation.' },
    { year: '2019', icon: '🕳️', era: 2, sec: 6, title: 'A black hole’s shadow', text: 'The Event Horizon Telescope, linking radio dishes across the Earth, images the ring of light around the black hole in the galaxy M87.' }
  ];
  FIG['fig-op10-timeline'] = function (figEl) {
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
  function rgbOf(nm) { return wlRGB(nm).match(/\d+/g).map(Number); }
  // seeded random numbers, so that "new light" is repeatable within a session
  function rng(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function gauss(r) { var u = Math.max(1e-12, r()), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function p2(x) { return Math.abs(x) >= 100 ? String(Math.round(x)) : String(Number(x.toPrecision(2))); }
  function fmtLen(m) { var a = Math.abs(m); return a >= 1 ? p2(m) + ' m' : a >= 1e-2 ? p2(m * 100) + ' cm' : a >= 1e-3 ? p2(m * 1000) + ' mm' : p2(m * 1e6) + ' µm'; }

  /* -----------------------------------------------------------------------
     Figure: temporal coherence and the fading of fringes
     ----------------------------------------------------------------------- */
  FIG['fig-op10-temporal'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    // each source: list of lines [centre nm, rms width nm, weight], plot range for the path difference (m)
    var SRC = [
      ['White light', [[560, 75, 1]], 4e-6],
      ['Green LED', [[530, 12.7, 1]], 6e-5],
      ['Filtered lamp', [[550, 1.3, 1]], 6e-4],
      ['Sodium lamp', [[589.0, 0.0025, 1], [589.6, 0.0025, 0.5]], 2.2e-3],
      ['Single-frequency laser', [[633, 0.0000004, 1]], 800]
    ];
    var si = 1, pos = 0;
    var svgWrap = div('', container);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS;
    var bs = SRC.map(function (q, i) { var b = btn(q[0], bwrap); b.addEventListener('click', function () { si = i; pos = 0; var e = container.querySelector('#op10-te-p'); if (e) e.value = 0; draw(); }); return b; });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op10-te-p', label: 'Path difference between the arms', min: 0, max: 1, step: 0.002, value: pos, unit: '', onChange: function (v) { pos = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    // complex degree of coherence: sum over Gaussian lines of exp(-2 pi^2 sigma_k^2 D^2) e^{i 2 pi k D}, k = 1/lambda
    function gamma(D) {
      var re = 0, im = 0, wt = 0;
      SRC[si][1].forEach(function (L) { var k = 1e9 / L[0], sk = 1e9 * L[1] / (L[0] * L[0]), env = Math.exp(-2 * Math.PI * Math.PI * sk * sk * D * D); re += L[2] * env * Math.cos(2 * Math.PI * k * D); im += L[2] * env * Math.sin(2 * Math.PI * k * D); wt += L[2]; });
      return [re / wt, im / wt];
    }
    function vis(D) { var lam0 = SRC[si][1][0][0] * 1e-9, best = 0; for (var j = 0; j < 8; j++) { var g = gamma(D + lam0 * j / 8); best = Math.max(best, g[0]); } return best; }
    function draw() {
      bs.forEach(function (b, i) { b.classList.toggle('active', i === si); });
      var S = SRC[si], Dmax = S[2], D = pos * Dmax, lam0 = S[1][0][0];
      setVal(container, 'op10-te-p', fmtLen(D));
      var c = C(), W0 = svgWrap.clientWidth || container.clientWidth || 640, wide = W0 >= 600, H = wide ? 270 : 480;
      var A = newSVG(svgWrap, container, H, 'The spectrum of a source and the interference fringes it makes against path difference'), W = A.W, svg = A.svg, fs = A.fs;
      // spectrum panel
      var sw = wide ? W * 0.3 : W, l0 = S[1][0][0], wid = Math.max(S[1][0][1], 0.02);
      var lo = si === 0 ? 380 : si === 3 ? 588.4 : l0 - 4 * wid, hi = si === 0 ? 740 : si === 3 ? 590.2 : l0 + 4 * wid;
      if (si === 4) { lo = 632.99; hi = 633.01; }
      var o1 = { L: 30, R: sw - 14, T: 24, B: wide ? H - 44 : 170, x0: lo, x1: hi, y0: 0, y1: 1.1, xt: [[lo, lo.toFixed(si >= 3 ? 1 : 0)], [hi, hi.toFixed(si >= 3 ? 1 : 0) + ' nm']], yt: [], xl: 'spectrum' };
      if (si === 4) o1.xt = [[633, '633 nm']];
      var a1 = axes(svg, c, fs, o1), P = [], mx = 0;
      for (var k = 0; k <= 400; k++) { var l = lo + (hi - lo) * k / 400, s = 0; S[1].forEach(function (L) { var w = Math.max(L[1], (hi - lo) / 200); s += L[2] * Math.exp(-0.5 * Math.pow((l - L[0]) / w, 2)); }); P.push([l, s]); mx = Math.max(mx, s); }
      P = P.map(function (p) { return [p[0], p[1] / mx]; });
      poly(svg, [[lo, 0]].concat(P).concat([[hi, 0]]), a1.X, a1.Y, { stroke: si === 0 ? c.ink2 : wlRGB(lam0), fill: si === 0 ? c.raised : wlRGB(lam0), 'fill-opacity': 0.35, 'stroke-width': 1.8 });
      txt(svg, (o1.L + o1.R) / 2, 14, 'the source', { size: fs(10), fill: c.ink2, weight: 600 });
      // interferogram
      var o2 = { L: wide ? sw + 36 : 46, R: W - 14, T: wide ? 24 : 230, B: H - 44, x0: 0, x1: Dmax, y0: 0, y1: 2.05, xt: [0, 0.25, 0.5, 0.75, 1].map(function (f, i) { return [Dmax * f, i === 0 ? '0' : fmtLen(Dmax * f)]; }), yt: [[0, '0'], [1, '1'], [2, '2']], xl: 'path difference' };
      txt(svg, (o2.L + o2.R) / 2, o2.T - 10, 'detector signal as one mirror moves', { size: fs(10), fill: c.ink2, weight: 600 });
      var a2 = axes(svg, c, fs, o2), nfr = Dmax / (lam0 * 1e-9), col = si === 0 ? c.ink : wlRGB(lam0);
      if (nfr < 80) {
        var F = []; for (k = 0; k <= 1600; k++) { var d = Dmax * k / 1600; F.push([d, 1 + gamma(d)[0]]); }
        poly(svg, F, a2.X, a2.Y, { stroke: col, 'stroke-width': 1.4 });
      } else {
        var Up = [], Dn = []; for (k = 0; k <= 500; k++) { var d2 = Dmax * k / 500, v = vis(d2); Up.push([d2, 1 + v]); Dn.push([d2, 1 - v]); }
        poly(svg, Up.concat(Dn.reverse()), a2.X, a2.Y, { fill: col, 'fill-opacity': 0.35, stroke: col, 'stroke-width': 1 });
        txt(svg, (o2.L + o2.R) / 2, a2.Y(0.12), 'fringes too fine to draw: the band shows their range', { size: fs(9), fill: c.muted });
      }
      el('line', { x1: a2.X(D), y1: o2.T, x2: a2.X(D), y2: o2.B, stroke: c.ink, 'stroke-width': 1.2 }, svg);
      var V = Math.abs(vis(D)), dl = S[1].length > 1 ? 0.6 : S[1][0][1] * 2.355, lc = lam0 * lam0 / dl * 1e-9;
      out.innerHTML = 'Fringe visibility at this path difference: <strong>' + Math.round(V * 100) + '%</strong>. ' +
        (si === 3 ? 'The sodium lamp’s two yellow lines, 0.6 nm apart, make fringe patterns that drift in and out of step: the visibility rises and falls every ' + fmtLen(589.3 * 589.3 / 0.6 * 1e-9) + ' of path. (It never quite reaches zero because one line is about twice as bright as the other.) Michelson used such beats to find the structure of spectral lines.' :
          'The spectrum is about ' + (dl < 0.001 ? (dl * 1e6).toPrecision(2) + ' fm' : dl < 1 ? dl.toPrecision(2) + ' nm' : Math.round(dl) + ' nm') + ' wide, so the <strong>coherence length</strong> λ²/Δλ is about <strong>' + fmtLen(lc) + '</strong>: the fringes fade once the path difference grows beyond this. ' + (si === 4 ? 'A single-frequency laser keeps its fringes over far longer distances than any lamp.' : si === 0 ? 'White light gives fringes over only a couple of wavelengths.' : '')) +
        NOTE + 'Ideal Michelson interferometer. The visibility is the Fourier transform of the spectrum (the Wiener–Khinchin theorem). Line shapes modelled as Gaussians; the laser has a linewidth of about 0.7 MHz.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: what random light looks like
     ----------------------------------------------------------------------- */
  FIG['fig-op10-field'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var bw = 0.05, seed = 7;
    var svgWrap = div('', container);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS;
    var nb = btn('New random light', bwrap); nb.addEventListener('click', function () { seed = (seed * 1103515245 + 12345) % 2147483647; draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op10-fi-b', label: 'Width of the spectrum (fraction of the frequency)', min: 0.005, max: 0.3, step: 0.005, value: bw, unit: '', onChange: function (v) { bw = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      setVal(container, 'op10-fi-b', Math.round(bw * 1000) / 10 + '%');
      var r = rng(seed), NC = 300, comps = [];
      for (var k = 0; k < NC; k++) { var f = 1 + bw * gauss(r), a = 1; comps.push([f, a, 2 * Math.PI * r()]); }
      var c = C(), A = newSVG(svgWrap, container, 250, 'The electric field of light with random phases, against time'), W = A.W, svg = A.svg, fs = A.fs;
      var T = 60, o = { L: 46, R: W - 14, T: 14, B: 206, x0: 0, x1: T, y0: -3.4, y1: 3.4, xt: [[0, '0'], [15, '15'], [30, '30'], [45, '45'], [60, '60 periods']], yt: [[0, '0']], xl: 'time, in periods of the central frequency' };
      var ax = axes(svg, c, fs, o), P = [], Pe = [], Pn = [], norm = Math.sqrt(NC / 2);
      for (k = 0; k <= 3000; k++) {
        var t = T * k / 3000, re = 0, im = 0;
        comps.forEach(function (q) { var ph = 2 * Math.PI * (q[0] - 1) * t + q[2]; re += q[1] * Math.cos(ph); im += q[1] * Math.sin(ph); });
        re /= norm; im /= norm;
        var env = Math.hypot(re, im), ph0 = Math.atan2(im, re);
        P.push([t, env * Math.cos(2 * Math.PI * t + ph0)]); Pe.push([t, env]); Pn.push([t, -env]);
      }
      poly(svg, P, ax.X, ax.Y, { stroke: AMBER, 'stroke-width': 1.1 });
      poly(svg, Pe, ax.X, ax.Y, { stroke: c.ink2, 'stroke-width': 1.4, 'stroke-dasharray': '4 3' });
      poly(svg, Pn, ax.X, ax.Y, { stroke: c.ink2, 'stroke-width': 1.4, 'stroke-dasharray': '4 3' });
      var tc = 1 / (2.355 * bw);
      if (tc < T * 0.8) { el('line', { x1: ax.X(2), y1: o.T + 8, x2: ax.X(2 + tc), y2: o.T + 8, stroke: PURPLE, 'stroke-width': 3 }, svg); txt(svg, ax.X(2 + tc) + 6, o.T + 12, 'coherence time', { anchor: 'start', size: fs(9.5), fill: PURPLE }); }
      out.innerHTML = 'Light from a lamp is the sum of waves from countless atoms, with random phases. The total is a wave whose amplitude (dashed) and phase wander at random. Over a <strong>coherence time</strong> of about 1/Δν, here about ' + Math.round(1 / (2.355 * bw)) + ' periods, it looks like a steady wave; over longer times its phase is scrambled. ' +
        (bw < 0.02 ? 'A narrow spectrum gives long stretches of regular wave.' : bw > 0.15 ? 'A broad spectrum, like white light, stays regular for only a few periods.' : '') +
        NOTE + 'Simulation: ' + NC + ' components with Gaussian-distributed frequencies and random phases. Visible light has about 5 × 10¹⁴ periods per second, so for sunlight the coherence time is a few femtoseconds.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: spatial coherence and Young's fringes from an extended source
     ----------------------------------------------------------------------- */
  FIG['fig-op10-spatial'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var th = 1.0, d = 0.3, lam = 550;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op10-sp-t', label: 'Angular width of the source', min: 0, max: 10, step: 0.05, value: th, unit: 'mrad', onChange: function (v) { th = v; draw(); } });
    FIG.slider(ctr, { id: 'op10-sp-d', label: 'Slit separation', min: 0.02, max: 2, step: 0.01, value: d, unit: 'mm', onChange: function (v) { d = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function V(dd) { var u = Math.PI * dd * 1e-3 * th * 1e-3 / (lam * 1e-9); return Math.abs(u) < 1e-9 ? 1 : Math.sin(u) / u; }
    function draw() {
      var c = C(), W0 = svgWrap.clientWidth || container.clientWidth || 640, wide = W0 >= 600, H = wide ? 270 : 470;
      var A = newSVG(svgWrap, container, H, 'Fringes from two slits lit by a source of finite size, and their visibility against slit separation'), W = A.W, svg = A.svg, fs = A.fs;
      var pw = wide ? W * 0.5 : W, L = 46, R = pw - 14, v = V(d), rgb = rgbOf(lam), Lm = 1, sp = lam * 1e-6 * Lm * 1000 / d, ymm = Math.min(12, sp * 6);
      for (var k = 0; k < 220; k++) {
        var y = -ymm + 2 * ymm * (k + 0.5) / 220, I = 0.5 * (1 + v * Math.cos(2 * Math.PI * y / sp));
        el('rect', { x: (L + (R - L) * k / 220).toFixed(1), y: 14, width: ((R - L) / 220 + 0.6).toFixed(1), height: 46, fill: 'rgb(' + Math.round(rgb[0] * I) + ',' + Math.round(rgb[1] * I) + ',' + Math.round(rgb[2] * I) + ')' }, svg);
      }
      txt(svg, (L + R) / 2, 74, 'fringes on a screen 1 m beyond the slits', { size: fs(9.5), fill: c.muted });
      var o = { L: L, R: R, T: 90, B: wide ? H - 44 : 214, x0: -ymm, x1: ymm, y0: 0, y1: 1.05, xt: [[-ymm, '−' + ymm.toFixed(1)], [0, '0'], [ymm, ymm.toFixed(1) + ' mm']], yt: [[0, '0'], [1, 'max']], xl: 'position on the screen' };
      var ax = axes(svg, c, fs, o), P = [];
      for (k = 0; k <= 800; k++) { y = -ymm + 2 * ymm * k / 800; P.push([y, 0.5 * (1 + v * Math.cos(2 * Math.PI * y / sp))]); }
      poly(svg, P, ax.X, ax.Y, { stroke: wlRGB(lam), 'stroke-width': 2 });
      // visibility against slit separation
      var o2 = { L: wide ? pw + 40 : 46, R: W - 14, T: wide ? 24 : 270, B: H - 44, x0: 0, x1: 2, y0: -0.25, y1: 1.05, xt: [[0, '0'], [0.5, '0.5'], [1, '1'], [1.5, '1.5'], [2, '2 mm']], yt: [[0, '0'], [1, '1']], xl: 'slit separation', yl: 'visibility' };
      txt(svg, (o2.L + o2.R) / 2, o2.T - 10, 'fringe visibility', { size: fs(10), fill: c.ink2, weight: 600 });
      var a2 = axes(svg, c, fs, o2), Q = [];
      for (k = 0; k <= 400; k++) { var dd = 2 * k / 400; Q.push([dd, V(dd)]); }
      poly(svg, Q, a2.X, a2.Y, { stroke: PURPLE, 'stroke-width': 2.2 });
      el('circle', { cx: a2.X(d), cy: a2.Y(v), r: 5, fill: c.ink }, svg);
      var dc = th > 0 ? lam * 1e-9 / (th * 1e-3) * 1000 : Infinity;
      out.innerHTML = 'Visibility <strong>' + Math.round(Math.abs(v) * 100) + '%</strong>' + (v < -0.01 ? ' (with bright and dark fringes swapped)' : '') + '. Each point of the source makes its own fringe pattern, shifted slightly; a wider source smears them out. ' +
        (th > 0 ? 'The fringes first vanish when the slits are λ/θ = <strong>' + (dc < 1 ? Math.round(dc * 1000) + ' µm' : dc.toFixed(2) + ' mm') + '</strong> apart: light is coherent across about this distance. ' : 'A point source gives perfect fringes at any separation. ') +
        (Math.abs(th - 9.3) < 0.3 ? 'This is the angular size of the Sun: sunlight is coherent across only about 60 µm.' : '') +
        NOTE + 'Uniform source of angular width θ, slits much narrower than their spacing, light of 550 nm. The visibility curve is the Fourier transform of the source’s shape: here sin(u)/u with u = πdθ/λ (the van Cittert–Zernike theorem). The Sun is about 9.3 mrad across.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the Michelson stellar interferometer
     ----------------------------------------------------------------------- */
  FIG['fig-op10-stellar'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var STARS = [['Betelgeuse (1920)', 47, 575], ['Sirius', 6, 440], ['A Sun-like star at 30 light years', 1, 550]];
    var st = 0, theta = 47, lam = 575, B = 2;
    var svgWrap = div('', container);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS;
    var bs = STARS.map(function (q, i) { var b = btn(q[0], bwrap); b.addEventListener('click', function () { st = i; theta = q[1]; lam = q[2]; var e = container.querySelector('#op10-st-t'); if (e) e.value = Math.log10(theta); B = Math.min(400, 1.22 * lam * 1e-9 / (theta * 4.848e-9) * 0.6); var e2 = container.querySelector('#op10-st-b'); if (e2) e2.value = Math.log10(B); draw(); }); return b; });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op10-st-t', label: 'Angular diameter of the star', min: -0.5, max: 2, step: 0.01, value: Math.log10(theta), unit: '', onChange: function (v) { theta = Math.pow(10, v); st = -1; draw(); } });
    FIG.slider(ctr, { id: 'op10-st-b', label: 'Distance between the mirrors (baseline)', min: -0.3, max: 2.7, step: 0.01, value: Math.log10(B), unit: '', onChange: function (v) { B = Math.pow(10, v); draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function Vis(b) { var x = Math.PI * b * theta * 4.848e-9 / (lam * 1e-9); return Math.abs(x) < 1e-6 ? 1 : Math.abs(2 * besselJ(1, x) / x); }
    function draw() {
      bs.forEach(function (b, i) { b.classList.toggle('active', i === st); });
      setVal(container, 'op10-st-t', (theta < 10 ? theta.toFixed(1) : Math.round(theta)) + ' mas');
      setVal(container, 'op10-st-b', (B < 10 ? B.toFixed(1) : Math.round(B)) + ' m');
      var c = C(), W0 = svgWrap.clientWidth || container.clientWidth || 640, wide = W0 >= 600, H = wide ? 260 : 430;
      var A = newSVG(svgWrap, container, H, 'Fringe visibility from a star against the baseline of a stellar interferometer'), W = A.W, svg = A.svg, fs = A.fs;
      var b0 = 1.22 * lam * 1e-9 / (theta * 4.848e-9), bmax = Math.max(b0 * 2.5, B * 1.15), v = Vis(B), rgb = rgbOf(lam);
      // fringes seen at this baseline
      var L = 46, R = W - 14, N = 200;
      for (var k = 0; k < N; k++) { var x = k / N * 6, I = 0.5 * (1 + v * Math.cos(2 * Math.PI * x)); el('rect', { x: (L + (R - L) * k / N).toFixed(1), y: 12, width: ((R - L) / N + 0.6).toFixed(1), height: 34, fill: 'rgb(' + Math.round(rgb[0] * I) + ',' + Math.round(rgb[1] * I) + ',' + Math.round(rgb[2] * I) + ')' }, svg); }
      txt(svg, (L + R) / 2, 60, 'the fringes in the image of the star', { size: fs(9.5), fill: c.muted });
      var o = { L: L, R: R, T: 76, B: H - 44, x0: 0, x1: bmax, y0: 0, y1: 1.05, xt: [0, 0.25, 0.5, 0.75, 1].map(function (f, i) { var q = bmax * f; return [q, (q < 10 ? q.toFixed(1) : Math.round(q)) + (i === 4 ? ' m' : '')]; }), yt: [[0, '0'], [0.5, '0.5'], [1, '1']], xl: 'baseline', yl: 'visibility' };
      var ax = axes(svg, c, fs, o), P = [];
      for (k = 0; k <= 500; k++) { var bb = bmax * k / 500; P.push([bb, Vis(bb)]); }
      poly(svg, P, ax.X, ax.Y, { stroke: PURPLE, 'stroke-width': 2.2 });
      el('line', { x1: ax.X(b0), y1: o.T, x2: ax.X(b0), y2: o.B, stroke: c.faint, 'stroke-dasharray': '4 3' }, svg);
      txt(svg, ax.X(b0) + 4, ax.Y(0.85), 'first zero ' + (b0 < 10 ? b0.toFixed(2) : Math.round(b0)) + ' m', { anchor: 'start', size: fs(9.5), fill: c.ink2 });
      el('circle', { cx: ax.X(B), cy: ax.Y(v), r: 5, fill: c.ink }, svg);
      out.innerHTML = 'With mirrors ' + (B < 10 ? B.toFixed(1) : Math.round(B)) + ' m apart, the fringes have visibility <strong>' + Math.round(v * 100) + '%</strong>. They first vanish at a baseline of 1.22λ/θ = <strong>' + (b0 < 10 ? b0.toFixed(2) : Math.round(b0)) + ' m</strong> for a star ' + (theta < 10 ? theta.toFixed(1) : Math.round(theta)) + ' milliarcseconds across. ' +
        (st === 0 ? 'Michelson and Pease saw Betelgeuse’s fringes disappear at about 3 m, which gave its diameter.' : b0 > 100 ? 'Baselines of hundreds of metres, as at the CHARA array and the VLT Interferometer, are needed for stars this small.' : '') +
        NOTE + 'Star modelled as a uniformly bright disc; visibility |2J₁(x)/x| with x = πBθ/λ, at ' + lam + ' nm. Real stars are darker towards their edges, which moves the zero slightly. 1 milliarcsecond (mas) = 4.85 × 10⁻⁹ rad.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: laser speckle
     ----------------------------------------------------------------------- */
  function fft1(re, im, n, inv) {
    for (var i = 1, j = 0; i < n; i++) { var bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { var t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (var len = 2; len <= n; len <<= 1) {
      var ang = 2 * Math.PI / len * (inv ? 1 : -1), wr = Math.cos(ang), wi = Math.sin(ang);
      for (i = 0; i < n; i += len) { var cr = 1, ci = 0; for (var k = 0; k < len / 2; k++) { var a = i + k, b = a + len / 2, xr = re[b] * cr - im[b] * ci, xi = re[b] * ci + im[b] * cr; re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi; var nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr; } }
    }
  }
  function fft2(re, im, n) {
    var rr = new Float64Array(n), ii = new Float64Array(n), x, y;
    for (y = 0; y < n; y++) { for (x = 0; x < n; x++) { rr[x] = re[y * n + x]; ii[x] = im[y * n + x]; } fft1(rr, ii, n); for (x = 0; x < n; x++) { re[y * n + x] = rr[x]; im[y * n + x] = ii[x]; } }
    for (x = 0; x < n; x++) { for (y = 0; y < n; y++) { rr[y] = re[y * n + x]; ii[y] = im[y * n + x]; } fft1(rr, ii, n); for (y = 0; y < n; y++) { re[y * n + x] = rr[y]; im[y * n + x] = ii[y]; } }
  }
  FIG['fig-op10-speckle'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var rp = 16, navg = 1, seed = 11, timer = null, N = 128;
    var row = div('', container); row.style.cssText = 'display:flex;gap:1rem;flex-wrap:wrap;align-items:center;justify-content:center;';
    var wrap = div('', row); wrap.style.cssText = 'flex:0 0 auto;';
    var cv = document.createElement('canvas'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'A simulated laser speckle pattern'); wrap.appendChild(cv);
    var svgWrap = div('', row); svgWrap.style.cssText = 'flex:1 1 260px;min-width:260px;';
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS + 'margin-top:0.6rem;';
    var nb = btn('New rough surface', bwrap); nb.addEventListener('click', function () { seed += 17; later(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op10-sk-r', label: 'Size of the lit spot (aperture)', min: 4, max: 40, step: 1, value: rp, unit: '', onChange: function (v) { rp = v; later(); } });
    FIG.slider(ctr, { id: 'op10-sk-n', label: 'Independent patterns averaged', min: 1, max: 16, step: 1, value: navg, unit: '', onChange: function (v) { navg = v; later(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function later() { clearTimeout(timer); timer = setTimeout(render, 20); }
    function render() {
      setVal(container, 'op10-sk-r', rp + ' units');
      var r = rng(seed), I = new Float64Array(N * N);
      for (var a = 0; a < navg; a++) {
        var re = new Float64Array(N * N), im = new Float64Array(N * N);
        for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) { var dx = x - N / 2, dy = y - N / 2; if (dx * dx + dy * dy <= rp * rp) { var ph = 2 * Math.PI * r(); re[y * N + x] = Math.cos(ph); im[y * N + x] = Math.sin(ph); } }
        fft2(re, im, N);
        for (var k = 0; k < N * N; k++) I[k] += re[k] * re[k] + im[k] * im[k];
      }
      var mean = 0; for (k = 0; k < N * N; k++) mean += I[k]; mean /= N * N;
      var vs = 0; for (k = 0; k < N * N; k++) vs += Math.pow(I[k] - mean, 2); var contrast = Math.sqrt(vs / (N * N)) / mean;
      var off = document.createElement('canvas'); off.width = N; off.height = N;
      var ctx = off.getContext('2d'), img = ctx.createImageData(N, N);
      for (k = 0; k < N * N; k++) { var v = Math.min(1, I[k] / (mean * 2.5)), w = Math.pow(v, 0.7), o = 4 * k; img.data[o] = Math.round(255 * w); img.data[o + 1] = Math.round(40 * w); img.data[o + 2] = Math.round(40 * w); img.data[o + 3] = 255; }
      ctx.putImageData(img, 0, 0);
      var Wc = Math.min(300, Math.max(220, Math.round((container.clientWidth || 600) * 0.45))), dpr = window.devicePixelRatio || 1;
      cv.width = Math.round(Wc * dpr); cv.height = Math.round(Wc * dpr);
      var cx = cv.getContext('2d'); cx.imageSmoothingEnabled = false; cx.drawImage(off, 0, 0, cv.width, cv.height);
      cv.style.setProperty('width', Wc + 'px', 'important'); cv.style.setProperty('height', Wc + 'px', 'important');
      // histogram of intensity
      var c = C(), A = newSVG(svgWrap, container, 230, 'Histogram of speckle brightness'), W = A.W, svg = A.svg, fs = A.fs;
      var NB = 40, hist = new Array(NB).fill(0), xm = 4;
      for (k = 0; k < N * N; k++) { var b = Math.floor(I[k] / mean / xm * NB); if (b < NB) hist[b]++; }
      var bwid = xm / NB, ymax = 0; hist = hist.map(function (h) { var p = h / (N * N) / bwid; ymax = Math.max(ymax, p); return p; });
      var o = { L: 44, R: W - 10, T: 20, B: 186, x0: 0, x1: xm, y0: 0, y1: Math.max(1.05, ymax * 1.05), xt: [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4× mean']], yt: [[0, '0']], xl: 'brightness of a point' };
      txt(svg, (o.L + o.R) / 2, 12, 'how often each brightness occurs', { size: fs(10), fill: c.ink2, weight: 600 });
      var ax = axes(svg, c, fs, o);
      hist.forEach(function (h, i) { el('rect', { x: ax.X(i * bwid), y: ax.Y(h), width: Math.max(1, ax.X(bwid) - ax.X(0) - 1), height: o.B - ax.Y(h), fill: RED, opacity: 0.55 }, svg); });
      // theory: gamma distribution with navg degrees of freedom
      var P = [], M = navg, lg = 0; for (var q = 2; q < M; q++) lg += Math.log(q);
      for (k = 1; k <= 200; k++) { var s = xm * k / 200, p = Math.exp(M * Math.log(M) + (M - 1) * Math.log(s) - M * s - lg); P.push([s, p]); }
      poly(svg, P, ax.X, ax.Y, { stroke: c.ink, 'stroke-width': 1.8 });
      out.innerHTML = 'Measured contrast (standard deviation ÷ mean): <strong>' + contrast.toFixed(2) + '</strong>' + (navg === 1 ? ', close to 1: fully developed speckle. The darkest brightness is the most common, and a few points are several times brighter than average.' : '. Averaging ' + navg + ' independent patterns lowers it towards 1/√' + navg + ' = ' + (1 / Math.sqrt(navg)).toFixed(2) + ', which is how speckle is reduced in laser projectors and imaging.') +
        ' A smaller lit spot gives larger speckles: their size is about λ divided by the angle the spot subtends.' +
        NOTE + 'Simulation: a rough surface adds a random phase at each point of a round lit spot; the far-field pattern is its Fourier transform, computed on a 128 × 128 grid. Black curve: the theoretical exponential (or gamma) distribution.</span>';
    }
    render();
    onResize(render);
    onTheme(render);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-op10'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The coherence length of light with wavelength λ and spectral width Δλ is about…', options: ['λ/Δλ', 'λ²/Δλ', 'Δλ/λ²', 'λΔλ'], answer: 1, explanation: 'Equivalently c/Δν: the narrower the spectrum, the longer the coherence.' },
      { question: 'Fringes from white light in a Michelson interferometer are seen…', options: ['Over metres of path difference', 'Only within about a micrometre of equal paths', 'Never', 'Only with a laser'], answer: 1, explanation: 'A broad spectrum means a coherence length of only a couple of wavelengths.' },
      { question: 'A sodium lamp’s fringes fade and return periodically as one mirror moves because…', options: ['The lamp flickers', 'Its light contains two close wavelengths whose fringe patterns drift in and out of step', 'The mirror vibrates', 'Of dust in the air'], answer: 1, explanation: 'The beat period in path is λ²/Δλ ≈ 0.58 mm.' },
      { question: 'The Wiener–Khinchin theorem says that the fringe visibility against path difference is…', options: ['Constant', 'The Fourier transform of the spectrum', 'The square of the wavelength', 'Unrelated to the spectrum'], answer: 1, explanation: 'This is the basis of Fourier-transform spectroscopy.' },
      { question: 'Spatial coherence of light from a source depends mainly on…', options: ['Its colour only', 'Its angular size as seen from where the light is used', 'Its temperature only', 'Its distance only, not its size'], answer: 1, explanation: 'The coherence width is about λ/θ, where θ is the angle the source subtends.' },
      { question: 'Sunlight is spatially coherent over about…', options: ['1 metre', '60 micrometres', '1 nanometre', '1 kilometre'], answer: 1, explanation: 'λ/θ ≈ 0.55 µm / 0.0093 rad ≈ 60 µm.' },
      { question: 'Michelson and Pease measured Betelgeuse by…', options: ['Timing an eclipse', 'Increasing the separation of two mirrors until the star’s fringes vanished', 'Measuring its brightness', 'Photographing its disc'], answer: 1, explanation: 'The fringes vanished at about 3 m, giving 0.047 arcseconds.' },
      { question: 'Laser speckle is caused by…', options: ['Dust on the laser', 'Interference of coherent light scattered from many points of a rough surface', 'Flicker of the laser', 'Eye defects only'], answer: 1, explanation: 'The random phases from the surface add to a random pattern with contrast close to 1.' },
      { question: 'To make speckles bigger you should…', options: ['Light a larger spot', 'Light a smaller spot, or view through a smaller aperture', 'Use a brighter laser', 'Use a redder laser only'], answer: 1, explanation: 'Speckle size ≈ λ divided by the angle subtended by the lit area or aperture.' },
      { question: 'Hanbury Brown and Twiss found that photons from a thermal source…', options: ['Arrive perfectly evenly', 'Tend to arrive in bunches, correlated at two detectors', 'Never reach two detectors', 'Arrive in pairs only from lasers'], answer: 1, explanation: 'Thermal light bunches; ideal laser light is random; single emitters antibunch.' }
    ]);
  };
})();
