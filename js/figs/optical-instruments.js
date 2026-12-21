/* ==========================================================================
   RNLearn — Optical Instruments (Rays and Waves, Part 4)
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
  var OP_PART = 4;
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
    { name: 'The first instruments', color: '#d97706' },
    { name: 'The theory of instruments', color: '#0e7490' },
    { name: 'Large and corrected', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1604', icon: '👁️', era: 0, sec: 3, title: 'The image on the retina', text: 'Johannes Kepler explains that the eye’s lens forms a real, upside-down image on the retina, and why concave and convex glasses help poor sight.' },
    { year: '1608', icon: '📜', era: 0, sec: 6, title: 'A Dutch spyglass', text: 'Hans Lipperhey, a spectacle maker in Middelburg, asks the States General of the Netherlands for a patent on a device for seeing far. Others claim it too, and no patent is granted.' },
    { year: '1610', icon: '🌙', era: 0, sec: 6, title: 'Sidereus Nuncius', text: 'Galileo Galilei publishes what his improved telescopes show: mountains on the Moon, countless stars in the Milky Way and four moons of Jupiter.' },
    { year: '1611', icon: '🔭', era: 1, sec: 6, title: 'Kepler’s telescope', text: 'In his Dioptrice Kepler describes a telescope with two convex lenses, giving a wider field and an inverted image. It became the standard astronomical telescope.' },
    { year: '1665', icon: '🪰', era: 0, sec: 5, title: 'Micrographia', text: 'Robert Hooke publishes detailed drawings made with a compound microscope, including the “cells” of cork.' },
    { year: '1668', icon: '🪞', era: 0, sec: 6, title: 'Newton’s reflector', text: 'Isaac Newton builds a small telescope with a curved metal mirror, avoiding the colour fringes of lenses. A second one was shown to the Royal Society in 1671.' },
    { year: '1676', icon: '🦠', era: 0, sec: 5, title: 'Animalcules', text: 'Antonie van Leeuwenhoek reports tiny living creatures in water, seen with single-lens microscopes of his own making.' },
    { year: '1840', icon: '📷', era: 1, sec: 4, title: 'The Petzval portrait lens', text: 'Joseph Petzval designs a lens of about f/3.6 by calculation. It needs roughly a twentieth of the exposure of the lens on the first Daguerre cameras, making portraits practical.' },
    { year: '1856', icon: '🧮', era: 1, sec: 7, title: 'Seidel’s five aberrations', text: 'Ludwig von Seidel classifies the faults of a lens system into five types, still taught today.' },
    { year: '1873', icon: '🔬', era: 1, sec: 5, title: 'Abbe’s limit', text: 'Ernst Abbe shows that a microscope cannot resolve details much finer than about half a wavelength of light.' },
    { year: '1953', icon: '💡', era: 2, sec: 8, title: 'Adaptive optics proposed', text: 'Horace Babcock suggests measuring the distortion caused by the atmosphere and cancelling it with a deformable optical element.' },
    { year: '1990', icon: '🛰️', era: 2, sec: 7, title: 'Hubble’s flawed mirror', text: 'The Hubble Space Telescope is launched, and its 2.4 m mirror turns out to have spherical aberration. Corrective optics are installed by astronauts in December 1993.' },
    { year: '2021', icon: '✨', era: 2, sec: 8, title: 'A folding mirror', text: 'The James Webb Space Telescope is launched with a 6.5 m mirror made of 18 hexagonal segments, unfolded and aligned in space.' }
  ];
  FIG['fig-op4-timeline'] = function (figEl) {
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
     Figure: the eye, accommodation and glasses
     ----------------------------------------------------------------------- */
  FIG['fig-op4-eye'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var NP = 1.336, P0 = 60, L0 = NP / P0 * 1000, type = 0, glasses = false, pos = 24, age = 25, pupil = 4;
    var TYPES = [['Normal eye', 0], ['Short-sighted (eye 1.5 mm too long)', 1.5], ['Long-sighted (eye 1 mm too short)', -1]];
    var svgWrap = div('', container);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS;
    var tb = TYPES.map(function (t, i) { var b = btn(t[0], bwrap); b.addEventListener('click', function () { type = i; draw(); }); return b; });
    var gb = btn('Glasses: off', bwrap); gb.addEventListener('click', function () { glasses = !glasses; draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op4-ey-d', label: 'Distance to the object', min: 0, max: 60, step: 1, value: pos, unit: '', onChange: function (v) { pos = v; draw(); } });
    FIG.slider(ctr, { id: 'op4-ey-a', label: 'Age', min: 10, max: 70, step: 1, value: age, unit: 'years', onChange: function (v) { age = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function dstr(m) { return !isFinite(m) ? 'infinity' : m >= 1 ? m.toFixed(m < 10 ? 1 : 0) + ' m' : (m * 100).toFixed(0) + ' cm'; }
    function draw() {
      tb.forEach(function (b, i) { b.classList.toggle('active', i === type); });
      gb.classList.toggle('active', glasses); gb.textContent = 'Glasses: ' + (glasses ? 'on' : 'off');
      var L = L0 + TYPES[type][1], Rx = NP / (L / 1000) - P0;             // correcting lens power, dioptres
      var d = pos >= 60 ? Infinity : 0.1 * Math.pow(10, pos / 20);       // object distance, m
      setVal(container, 'op4-ey-d', dstr(d));
      var Amp = Math.max(0.25, 18.5 - 0.3 * age);                         // Hofstetter's average amplitude
      var V = (isFinite(d) ? -1 / d : 0) + (glasses ? Rx : 0);            // vergence reaching the eye
      var need = NP / (L / 1000) - V, P = Math.min(Math.max(need, P0), P0 + Amp), used = P - P0;
      var err = P + V - NP / (L / 1000);                                  // dioptres of defocus
      var blur = pupil / 1000 * Math.abs(err) * 3437.7;                   // arcminutes
      var sImg = (P + V) > 0 ? NP / (P + V) * 1000 : Infinity;            // image distance inside eye, mm
      var c = C(), W0 = svgWrap.clientWidth || container.clientWidth || 640, wide = W0 >= 600, H = wide ? 250 : 380;
      var A = newSVG(svgWrap, container, H, 'Rays entering an eye and focusing near the retina'), W = A.W, svg = A.svg, fs = A.fs;
      var pw = wide ? W * 0.72 : W, ph = wide ? H : 250;
      var xc = pw * 0.36, sx = (pw - xc - 20) / 27, sy = 26;            // cornea position, mm-to-px scales
      function X(x) { return xc + x * sx; }
      function Y(y) { return ph / 2 - y * sy; }
      var g0 = clipG(svg, 0, 0, pw, ph);
      // eyeball and retina
      var cx = X(L / 2), rx = L / 2 * sx, ry = Math.min(ph / 2 - 12, 4.4 * sy);
      el('ellipse', { cx: cx, cy: Y(0), rx: rx, ry: ry, fill: c.raised, stroke: c.muted, 'stroke-width': 1.5 }, g0);
      el('path', { d: 'M' + X(L - 1.2) + ',' + (Y(0) - ry * 0.75) + ' Q' + (X(L) + 3) + ',' + Y(0) + ' ' + X(L - 1.2) + ',' + (Y(0) + ry * 0.75), fill: 'none', stroke: RED, 'stroke-width': 3, opacity: 0.8 }, g0);
      txt(g0, X(L) - 4, Y(0) - ry * 0.8, 'retina', { anchor: 'end', size: fs(9.5), fill: RED });
      el('path', { d: 'M' + X(0.6) + ',' + (Y(0) - ry * 0.55) + ' Q' + (X(-1.2)) + ',' + Y(0) + ' ' + X(0.6) + ',' + (Y(0) + ry * 0.55), fill: 'none', stroke: TEAL, 'stroke-width': 3 }, g0);
      txt(g0, X(-0.5), Y(0) - ry * 0.62, 'cornea', { anchor: 'end', size: fs(9.5), fill: TEAL });
      var lw = 1.6 + used * 0.12;
      el('ellipse', { cx: X(4.6), cy: Y(0), rx: lw * sx, ry: 3.3 * sy * 0.8, fill: TEAL, opacity: 0.25, stroke: TEAL }, g0);
      txt(g0, X(4.6), Y(0) + 3.3 * sy * 0.8 + 14, 'lens', { size: fs(9.5), fill: TEAL });
      el('line', { x1: 0, y1: Y(0), x2: pw, y2: Y(0), stroke: c.border, 'stroke-dasharray': '4 4' }, g0);
      // glasses
      if (glasses) {
        var gx = X(-13);
        el('line', { x1: gx, y1: Y(3.4), x2: gx, y2: Y(-3.4), stroke: PURPLE, 'stroke-width': 3 }, g0);
        var tip = Rx > 0 ? 1 : -1;
        [[3.4, -1], [-3.4, 1]].forEach(function (q) { var yy = Y(q[0]), dy = -q[1] * 7 * tip; el('polyline', { points: [gx - 6, yy + dy, gx, yy, gx + 6, yy + dy].join(','), fill: 'none', stroke: PURPLE, 'stroke-width': 2 }, g0); });
        txt(g0, gx, Y(3.4) - 8, 'glasses', { size: fs(9.5), fill: PURPLE });
      }
      // rays: four rays through the pupil
      var V0 = isFinite(d) ? -1 / d : 0;
      [-1, -0.5, 0.5, 1].forEach(function (k) {
        var h = k * pupil / 2, col = Math.abs(k) === 1 ? AMBER : '#f59e0b';
        // in front of the eye: object rays (slope from the object), changed by the glasses at x = -13
        var uIn = -h * V0 / 1000, xg = -13, uAft = -h * V / 1000, yg = h - uAft * (0 - xg);   // slopes per mm, paraxial
        var segs = [];
        if (glasses) { var uPre = -yg * V0 / 1000; segs.push([[-xc / sx - 2, yg - uPre * (-xc / sx - 2 - xg)], [xg, yg]]); segs.push([[xg, yg], [0, h]]); }
        else segs.push([[-xc / sx - 2, h - uIn * (-xc / sx - 2)], [0, h]]);
        var uOut = -h * (P + V) / NP / 1000;                              // slope inside the eye (reduced)
        segs.push([[0, h], [L + 2.5, h + uOut * (L + 2.5)]]);
        segs.forEach(function (s) { el('line', { x1: X(s[0][0]), y1: Y(s[0][1]), x2: X(s[1][0]), y2: Y(s[1][1]), stroke: col, 'stroke-width': 1.5 }, g0); });
      });
      if (isFinite(sImg) && sImg < 40) el('circle', { cx: X(sImg), cy: Y(0), r: 3, fill: c.ink }, g0);
      txt(g0, 8, ph - 10, 'from an object at ' + dstr(d) + ' →', { anchor: 'start', size: fs(9.5), fill: c.muted });
      // what the eye sees
      var bx = wide ? pw + 12 : 20, by = wide ? 30 : ph + 18, bw = wide ? W - pw - 24 : W - 40, bh = wide ? 150 : 90;
      el('rect', { x: bx, y: by, width: bw, height: bh, fill: '#ffffff', stroke: c.border }, svg);
      var fid = 'op4blur' + Math.round(Math.random() * 1e9), f = el('filter', { id: fid, x: '-20%', y: '-40%', width: '140%', height: '180%' }, el('defs', {}, svg));
      el('feGaussianBlur', { stdDeviation: Math.min(9, blur * 0.33).toFixed(2) }, f);
      var gT = el('g', { filter: 'url(#' + fid + ')' }, svg);
      txt(gT, bx + bw / 2, by + bh / 2 - 4, 'E F P', { size: Math.min(34, bw / 5), weight: 700, fill: '#17181c', font: 'Georgia, serif' });
      txt(gT, bx + bw / 2, by + bh / 2 + 24, 'T O Z', { size: Math.min(22, bw / 7), weight: 700, fill: '#17181c', font: 'Georgia, serif' });
      txt(svg, bx + bw / 2, by + bh + 15, 'what you see (blur exaggerated)', { size: fs(9.5), fill: c.muted });
      // near and far points of this eye (with or without glasses)
      var R0 = glasses ? 0 : Rx, far = R0 < -0.01 ? -1 / R0 : Infinity, near = (Amp - R0) > 0 ? 1 / (Amp - R0) : Infinity;
      var msg;
      if (Math.abs(err) < 0.25) msg = 'Sharp. The eye’s lens is adding <strong>' + used.toFixed(1) + ' dioptres</strong> of its ' + Amp.toFixed(1) + ' dioptres of accommodation.';
      else if (err > 0) msg = 'Blurred: the light focuses <strong>in front of the retina</strong>, even with the eye’s lens fully relaxed. The image is ' + Math.abs(err).toFixed(1) + ' dioptres out of focus, a blur about <strong>' + blur.toFixed(0) + ' arcminutes</strong> wide (a letter on the bottom line of an eye chart is 5 arcminutes tall).';
      else msg = 'Blurred: the light would focus <strong>behind the retina</strong>. The eye’s lens has used all its ' + Amp.toFixed(1) + ' dioptres of accommodation and is still ' + Math.abs(err).toFixed(1) + ' dioptres short, a blur about <strong>' + blur.toFixed(0) + ' arcminutes</strong> wide.';
      msg += ' Sharp range' + (glasses ? ' with glasses' : '') + ': from <strong>' + dstr(near) + '</strong> to <strong>' + dstr(far) + '</strong>.';
      if (Math.abs(Rx) > 0.1) msg += ' This eye needs glasses of <strong>' + (Rx > 0 ? '+' : '') + Rx.toFixed(1) + ' dioptres</strong> (' + (Rx > 0 ? 'converging' : 'diverging') + ').';
      out.innerHTML = msg + NOTE + 'A simplified “reduced eye”: one refracting surface of 60 dioptres in front of a medium of index 1.336, retina 22.3 mm behind it in a normal eye. Accommodation by age from Hofstetter’s average, 18.5 − 0.3 × age dioptres. Pupil 4 mm. Glasses treated as thin lenses at the eye.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: camera depth of field
     ----------------------------------------------------------------------- */
  FIG['fig-op4-dof'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var STOPS = [1.4, 2, 2.8, 4, 5.6, 8, 11, 16, 22], f = 50, ni = 2, sp = 20, CoC = 0.03;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op4-df-f', label: 'Focal length', min: 20, max: 200, step: 1, value: f, unit: 'mm', onChange: function (v) { f = v; draw(); } });
    FIG.slider(ctr, { id: 'op4-df-n', label: 'f-number', min: 0, max: 8, step: 1, value: ni, unit: '', onChange: function (v) { ni = v; draw(); } });
    FIG.slider(ctr, { id: 'op4-df-s', label: 'Focused at', min: 0, max: 40, step: 1, value: sp, unit: '', onChange: function (v) { sp = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function dstr(m) { return !isFinite(m) ? 'infinity' : m >= 10 ? m.toFixed(0) + ' m' : m >= 1 ? m.toFixed(1) + ' m' : (m * 100).toFixed(0) + ' cm'; }
    function draw() {
      var N = STOPS[ni], s = 0.5 * Math.pow(10, sp / 25) * 1000, Ap = f / N;   // s in mm
      setVal(container, 'op4-df-n', 'f/' + N);
      setVal(container, 'op4-df-s', dstr(s / 1000));
      var vs = f * s / (s - f);
      function blur(x) { var vx = f * x / (x - f); return Ap * Math.abs(vx - vs) / vx; }
      var c = C(), A = newSVG(svgWrap, container, 270, 'Blur circle on the sensor against object distance'), W = A.W, svg = A.svg, fs = A.fs;
      var o = { L: 52, R: W - 14, T: 14, B: 226, x0: Math.log10(0.25), x1: 2, y0: 0, y1: 0.15,
        xt: [[Math.log10(0.25), '0.25'], [Math.log10(0.5), '0.5'], [0, '1'], [Math.log10(2), '2'], [Math.log10(5), '5'], [1, '10'], [Math.log10(20), '20'], [Math.log10(50), '50'], [2, '100 m']],
        yt: [[0, '0'], [0.03, '0.03'], [0.06, '0.06'], [0.09, '0.09'], [0.12, '0.12'], [0.15, '0.15']],
        xl: 'distance of the object (metres, log scale)', yl: 'blur on sensor (mm)' };
      var ax = axes(svg, c, fs, o), X = ax.X, Y = ax.Y;
      var Hf = f * f / (N * CoC) + f, near = s * (Hf - f) / (Hf + s - 2 * f), far = s < Hf ? s * (Hf - f) / (Hf - s) : Infinity;
      var xa = Math.log10(Math.max(near / 1000, 0.25)), xb = Math.log10(Math.min(far / 1000, 100));
      el('rect', { x: X(xa), y: o.T, width: Math.max(0, X(xb) - X(xa)), height: o.B - o.T, fill: GREEN, opacity: 0.12 }, svg);
      el('line', { x1: o.L, y1: Y(CoC), x2: o.R, y2: Y(CoC), stroke: GREEN, 'stroke-dasharray': '5 4', 'stroke-width': 1.4 }, svg);
      txt(svg, o.R - 4, Y(CoC) - 5, 'acceptably sharp', { anchor: 'end', size: fs(9.5), fill: GREEN });
      var P = [];
      for (var k = 0; k <= 300; k++) { var lx = o.x0 + (o.x1 - o.x0) * k / 300, x = Math.pow(10, lx) * 1000; if (x > f * 1.05) P.push([lx, Math.min(0.16, blur(x))]); }
      var gC = clipG(svg, o.L, o.T - 2, o.R - o.L, o.B - o.T + 2);
      poly(gC, P, X, Y, { stroke: AMBER, 'stroke-width': 2.4 });
      el('line', { x1: X(Math.log10(s / 1000)), y1: o.T, x2: X(Math.log10(s / 1000)), y2: o.B, stroke: c.ink2, 'stroke-dasharray': '3 3' }, svg);
      txt(svg, X(Math.log10(s / 1000)) + 4, o.T + 12, 'focus', { anchor: 'start', size: fs(9.5), fill: c.ink2 });
      out.innerHTML = 'At <strong>f/' + N + '</strong> (an aperture ' + Ap.toFixed(1) + ' mm wide), everything from <strong>' + dstr(near / 1000) + '</strong> to <strong>' + dstr(far / 1000) + '</strong> looks sharp (green band). ' +
        'Hyperfocal distance: <strong>' + dstr(Hf / 1000) + '</strong>; focus there and everything from half that distance to infinity is sharp. ' +
        'Each step of the f-number slider halves the light reaching the sensor.' +
        NOTE + 'Exact thin-lens blur for a full-frame (36 × 24 mm) sensor, with 0.03 mm taken as the largest blur that looks sharp in a normal print.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: compound microscope
     ----------------------------------------------------------------------- */
  FIG['fig-op4-micro'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var fo = 16, fe = 25, Lt = 160;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op4-mi-o', label: 'Objective focal length', min: 2, max: 40, step: 1, value: fo, unit: 'mm', onChange: function (v) { fo = v; draw(); } });
    FIG.slider(ctr, { id: 'op4-mi-e', label: 'Eyepiece focal length', min: 10, max: 50, step: 1, value: fe, unit: 'mm', onChange: function (v) { fe = v; draw(); } });
    FIG.slider(ctr, { id: 'op4-mi-l', label: 'Tube length (focus to image)', min: 100, max: 200, step: 5, value: Lt, unit: 'mm', onChange: function (v) { Lt = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var so = fo * (fo + Lt) / Lt, si = fo + Lt, xe = si + fe, mo = Lt / fo, me = 250 / fe;
      var c = C(), A = newSVG(svgWrap, container, 260, 'Rays through a compound microscope'), W = A.W, svg = A.svg, fs = A.fs;
      var x0 = -so - 12, x1 = xe + 1.6 * fe + 10, sc = (W - 20) / (x1 - x0), hi = 62, h0 = hi / mo;
      function X(x) { return 10 + (x - x0) * sc; }
      function Y(y) { return 128 - y; }                                     // y already in px
      var g0 = clipG(svg, 0, 0, W, 260);
      el('line', { x1: 0, y1: Y(0), x2: W, y2: Y(0), stroke: c.border, 'stroke-dasharray': '4 4' }, g0);
      function lens(x, hgt, lab, col) {
        el('line', { x1: X(x), y1: Y(hgt), x2: X(x), y2: Y(-hgt), stroke: col, 'stroke-width': 3 }, g0);
        [[hgt, -1], [-hgt, 1]].forEach(function (q) { var yy = Y(q[0]), dy = -q[1] * 7; el('polyline', { points: [X(x) - 6, yy + dy, X(x), yy, X(x) + 6, yy + dy].join(','), fill: 'none', stroke: col, 'stroke-width': 2 }, g0); });
        txt(g0, X(x), Y(-hgt) + 16, lab, { size: fs(9.5), fill: col });
      }
      lens(0, 34, 'objective', TEAL); lens(xe, 92, 'eyepiece', TEAL);
      [[fo, 'F'], [-fo, ''], [xe - fe, ''], [xe + fe, '']].forEach(function (q) { el('circle', { cx: X(q[0]), cy: Y(0), r: 2.5, fill: c.ink2 }, g0); });
      // object (tiny) and intermediate image (in px units: image height 62 px)
      var hO = Math.max(3, h0);
      arrow(g0, X(-so), Y(0), X(-so), Y(hO), c.ink, 2.2, 5);
      txt(g0, X(-so), Y(0) + 16, 'object', { size: fs(9.5), fill: c.ink2 });
      arrow(g0, X(si), Y(0), X(si), Y(-hi), PURPLE, 2.2, 7);
      txt(g0, X(si) - 4, Y(-hi) + 14, 'first image', { anchor: 'end', size: fs(9.5), fill: PURPLE });
      // two rays from the object tip (heights in px: object tip at hO; lens heights scaled accordingly)
      var r1 = [[X(-so), Y(h0)], [X(0), Y(h0)], [X(si), Y(-hi)]];
      var r2 = [[X(-so), Y(h0)], [X(0), Y(0)], [X(si), Y(-hi)]];
      // continue each ray to the eyepiece along its line
      [r1, r2].forEach(function (r, i) {
        var a = r[1], b = r[2], t = (X(xe) - a[0]) / (b[0] - a[0]), pe = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        // after the eyepiece every ray leaves parallel to the line from the eyepiece centre through the image tip
        var dx = X(xe) - X(si), dy = Y(0) - Y(-hi), L2 = 1.6 * fe * sc + 10, k = L2 / dx;
        var pend = [pe[0] + dx * k, pe[1] + dy * k];
        pts(g0, [r[0], r[1], pe, pend], { stroke: i === 0 ? RED : BLUE, 'stroke-width': 1.5 });
      });
      // exit pupil: image of the objective formed by the eyepiece
      var dE = 1 / (1 / fe - 1 / xe);
      el('line', { x1: X(xe + dE), y1: Y(0) - 18, x2: X(xe + dE), y2: Y(0) + 18, stroke: GREEN, 'stroke-width': 3 }, g0);
      txt(g0, X(xe + dE), Y(0) + 32, 'eye here', { size: fs(9.5), fill: GREEN });
      out.innerHTML = 'The objective makes a real image <strong>' + mo.toFixed(0) + '×</strong> larger than the object; the eyepiece, used as a magnifying glass, enlarges it a further <strong>' + me.toFixed(0) + '×</strong>. Total magnification about <strong>' + (mo * me).toFixed(0) + '×</strong>. The object sits ' + (so - fo).toFixed(2) + ' mm beyond the objective’s focal point, so focusing a microscope is a matter of fractions of a millimetre.' +
        NOTE + 'Thin lenses. Magnification of the objective = tube length / focal length; of the eyepiece = 250 mm / focal length, for a relaxed eye viewing the final image at infinity. Heights are not to scale: the object would be invisible. Green: the exit pupil, where the eye should be placed.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: refracting telescopes (Kepler and Galileo)
     ----------------------------------------------------------------------- */
  FIG['fig-op4-scope'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var kind = 0, fo = 600, fe = 30, D = 80, th = 0.4;
    var svgWrap = div('', container);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS;
    var kb = ['Kepler: two converging lenses', 'Galileo: diverging eyepiece'].map(function (l, i) { var b = btn(l, bwrap); b.addEventListener('click', function () { kind = i; draw(); }); return b; });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op4-sc-o', label: 'Objective focal length', min: 200, max: 1200, step: 10, value: fo, unit: 'mm', onChange: function (v) { fo = v; draw(); } });
    FIG.slider(ctr, { id: 'op4-sc-e', label: 'Eyepiece focal length', min: 10, max: 60, step: 1, value: fe, unit: 'mm', onChange: function (v) { fe = v; draw(); } });
    FIG.slider(ctr, { id: 'op4-sc-d', label: 'Objective diameter', min: 20, max: 200, step: 5, value: D, unit: 'mm', onChange: function (v) { D = v; draw(); } });
    FIG.slider(ctr, { id: 'op4-sc-t', label: 'Direction of the star', min: 0, max: 1, step: 0.05, value: th, unit: '°', onChange: function (v) { th = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      kb.forEach(function (b, i) { b.classList.toggle('active', i === kind); });
      var f2 = kind === 0 ? fe : -fe, xe = fo + f2, M = fo / fe, t = rad(th);
      var c = C(), H = 350;
      var A = newSVG(svgWrap, container, H, 'Parallel light from a star passing through a telescope, with a close-up of the eyepiece end'), W = A.W, svg = A.svg, fs = A.fs;
      var xstart = -0.12 * fo, xend = xe + 4 * fe, xa = Math.min(fo, xe) - 2.5 * fe;
      var dE = 1 / (1 / f2 - 1 / xe), dEx = D * Math.abs(dE / xe);
      var RAYS = [-1, -0.5, 0, 0.5, 1].map(function (k) {
        var y0 = k * D / 2, u1 = t - y0 / fo, ye = y0 + u1 * xe, u2 = u1 - ye / f2;
        return { k: k, P: [[xstart, y0 - t * (0 - xstart)], [0, y0], [xe, ye], [xend, ye + u2 * (xend - xe)]] };
      });
      function lens(g, X, Y, x, hgt, pos, lab) {
        el('line', { x1: X(x), y1: Y(hgt), x2: X(x), y2: Y(-hgt), stroke: TEAL, 'stroke-width': 3 }, g);
        var hp = Math.abs(Y(hgt) - Y(0)), ah = Math.min(7, hp * 0.4);
        [[hgt, -1], [-hgt, 1]].forEach(function (q) { var yy = Y(q[0]), dy = -q[1] * ah * (pos ? 1 : -1); el('polyline', { points: [X(x) - 6, yy + dy, X(x), yy, X(x) + 6, yy + dy].join(','), fill: 'none', stroke: TEAL, 'stroke-width': 2 }, g); });
        txt(g, X(x), Y(-hgt) + 15, lab, { size: fs(9.5), fill: TEAL });
      }
      // main view: whole telescope
      var h1 = 140, sx1 = (W - 20) / (xend - xstart), sy1 = (h1 / 2 - 22) / (D / 2 + 4);
      function X1(x) { return 10 + (x - xstart) * sx1; }
      function Y1(y) { return h1 / 2 - 4 - y * sy1; }
      var g1 = clipG(svg, 0, 0, W, h1);
      el('line', { x1: 0, y1: Y1(0), x2: W, y2: Y1(0), stroke: c.border, 'stroke-dasharray': '4 4' }, g1);
      lens(g1, X1, Y1, 0, D / 2 + 4, true, 'objective');
      el('line', { x1: X1(xe), y1: Y1(D * 0.2 + 3), x2: X1(xe), y2: Y1(-(D * 0.2 + 3)), stroke: TEAL, 'stroke-width': 3 }, g1);
      RAYS.forEach(function (r) { pts(g1, r.P.map(function (q) { return [X1(q[0]), Y1(q[1])]; }), { stroke: r.k === 0 ? RED : AMBER, 'stroke-width': 1.3, opacity: 0.9 }); });
      // close-up of the eyepiece end
      var y2t = h1 + 24, h2 = H - y2t - 6, ymax = 0;
      RAYS.forEach(function (r) { [r.P[2], r.P[3]].forEach(function (q) { ymax = Math.max(ymax, Math.abs(q[1])); }); ymax = Math.max(ymax, Math.abs(r.P[1][1] + (r.P[2][1] - r.P[1][1]) * (xa - 0) / xe)); });
      ymax = Math.max(ymax, Math.abs(fo * t) + 2, 4);
      var sx2 = (W - 20) / (xend - xa), sy2 = (h2 / 2 - 24) / ymax;
      function X2(x) { return 10 + (x - xa) * sx2; }
      function Y2(y) { return y2t + h2 / 2 - y * sy2; }
      el('rect', { x: X1(xa), y: Y1(0) - 18, width: X1(xend) - X1(xa), height: 36, fill: 'none', stroke: c.muted, 'stroke-dasharray': '3 3' }, svg);
      el('rect', { x: 4, y: y2t, width: W - 8, height: h2, fill: c.raised, stroke: c.border }, svg);
      txt(svg, 10, y2t - 6, 'close-up of the dashed box (sizes magnified)', { anchor: 'start', size: fs(9.5), fill: c.muted });
      var g2 = clipG(svg, 4, y2t, W - 8, h2);
      el('line', { x1: 0, y1: Y2(0), x2: W, y2: Y2(0), stroke: c.border, 'stroke-dasharray': '4 4' }, g2);
      lens(g2, X2, Y2, xe, ymax * 0.9, kind === 0, 'eyepiece');
      el('circle', { cx: X2(fo), cy: Y2(0), r: 2.5, fill: c.ink2 }, g2);
      txt(g2, X2(fo), Y2(0) + 14, 'focus', { size: fs(9), fill: c.muted });
      RAYS.forEach(function (r) {
        var a = r.P[1], b = r.P[2], ya = a[1] + (b[1] - a[1]) * (xa - a[0]) / (b[0] - a[0]);
        pts(g2, [[xa, ya], b, r.P[3]].map(function (q) { return [X2(q[0]), Y2(q[1])]; }), { stroke: r.k === 0 ? RED : AMBER, 'stroke-width': 1.5, opacity: 0.9 });
      });
      if (dE > 0) {
        el('line', { x1: X2(xe + dE), y1: Y2(dEx / 2), x2: X2(xe + dE), y2: Y2(-dEx / 2), stroke: GREEN, 'stroke-width': 4 }, g2);
        txt(g2, X2(xe + dE), Y2(-dEx / 2) + 15, 'exit pupil', { size: fs(9.5), fill: GREEN });
      }
      var light = Math.pow(D / 7, 2);
      out.innerHTML = 'Magnification <strong>' + M.toFixed(0) + '×</strong> (objective focal length ÷ eyepiece focal length): the star at ' + th.toFixed(2) + '° appears at ' + (M * th).toFixed(1) + '°, ' + (kind === 0 ? '<strong>upside down</strong>' : '<strong>the right way up</strong>') + '. ' +
        'The ' + D + ' mm objective collects <strong>' + (light < 100 ? light.toFixed(0) : Math.round(light / 10) * 10) + ' times</strong> as much light as a dark-adapted 7 mm pupil. ' +
        (kind === 0 ? 'The beam leaves through an exit pupil ' + dEx.toFixed(1) + ' mm wide, ' + dE.toFixed(0) + ' mm behind the eyepiece: put your eye there.' + (dEx > 7 ? ' It is wider than the pupil of the eye, so some light is wasted: use more magnification.' : '') : 'The exit pupil is virtual, inside the tube, so the eye cannot be put there and the field of view is small, as Galileo found.') +
        NOTE + 'Thin lenses, paraxial rays. Vertical sizes and angles are exaggerated. The lower panel enlarges the region around the eyepiece. Red: ray through the centre of the objective.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Seidel aberrations as spot diagrams
     ----------------------------------------------------------------------- */
  FIG['fig-op4-seidel'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var NAMES = ['Spherical aberration', 'Coma', 'Astigmatism', 'Field curvature', 'Distortion'];
    var which = 0, amt = 0.6, foc = 0;
    var svgWrap = div('', container);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS;
    var bs = NAMES.map(function (n, i) { var b = btn(n, bwrap); b.addEventListener('click', function () { which = i; draw(); }); return b; });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op4-sd-a', label: 'Amount', min: 0, max: 1, step: 0.05, value: amt, unit: '', onChange: function (v) { amt = v; draw(); } });
    FIG.slider(ctr, { id: 'op4-sd-f', label: 'Move the screen (refocus)', min: -1, max: 1, step: 0.05, value: foc, unit: '', onChange: function (v) { foc = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    var TXT = [
      'Rays through the edge of the aperture focus closer than rays through the centre. Every point of the field gets the same round blur with a bright core. Moving the screen towards the lens finds a smaller “circle of least confusion”, but no position is sharp.',
      'Off-axis points are smeared into comet shapes, with the tails pointing away from (or towards) the centre of the field. Coma is zero at the centre and grows in proportion to the distance from it.',
      'Off axis, rays in two perpendicular planes focus at different distances. Refocusing turns the blur into a short line, then a circle, then a line at right angles. It grows with the square of the field angle.',
      'The image is sharp everywhere, but on a curved surface, not a flat one. Focus for the centre and the edges blur; refocus and the edges sharpen while the centre blurs.',
      'Every point is sharp, but in the wrong place: the magnification changes across the field, so straight lines bow outwards (barrel) or inwards (pincushion). Drag the amount past zero to switch.'
    ];
    function draw() {
      bs.forEach(function (b, i) { b.classList.toggle('active', i === which); });
      var a = (which === 4 ? (amt * 2 - 1) : amt), S = which === 0 ? 0.25 * a : 0, Co = which === 1 ? 0.33 * a : 0, As = which === 2 ? 0.5 * a : 0, Fc = which === 3 ? 0.5 * a : 0, Di = which === 4 ? 1.2 * a : 0, Wd = 0.5 * foc;
      setVal(container, 'op4-sd-a', which === 4 ? (a < 0 ? 'barrel ' : a > 0 ? 'pincushion ' : '') + Math.abs(a).toFixed(2) : amt.toFixed(2));
      function spot(Hh, x, y) {
        var r2 = x * x + y * y;
        return [4 * S * x * r2 + 2 * Co * Hh * x * y + 2 * Fc * Hh * Hh * x + 2 * Wd * x,
                4 * S * y * r2 + Co * Hh * (r2 + 2 * y * y) + 2 * As * Hh * Hh * y + 2 * Fc * Hh * Hh * y + Di * Hh * Hh * Hh + 2 * Wd * y];
      }
      var c = C(), W0 = svgWrap.clientWidth || container.clientWidth || 640, wide = W0 >= 600;
      var n = 4, cols = wide ? 4 : 2, rows = Math.ceil(n / cols), cw = Math.floor(((W0 || 640) - 10) / cols), ch = Math.min(cw, 190) + 22;
      var A = newSVG(svgWrap, container, rows * ch + 6, 'Spot diagrams at three points of the field, and a distorted grid'), W = A.W, svg = A.svg, fs = A.fs;
      cw = Math.floor((W - 10) / cols);
      var FIELD = [[0, 'centre of the field'], [0.6, 'part way out'], [1, 'edge of the field']];
      FIELD.forEach(function (fl, i) {
        var ox = 5 + (i % cols) * cw, oy = 4 + Math.floor(i / cols) * ch, sz = Math.min(cw, ch - 22) - 10, cx = ox + cw / 2, cy = oy + 5 + sz / 2, sc = sz / 2 / 1.25;
        el('rect', { x: cx - sz / 2, y: oy + 5, width: sz, height: sz, fill: c.raised, stroke: c.border }, svg);
        el('line', { x1: cx - 8, y1: cy, x2: cx + 8, y2: cy, stroke: c.faint }, svg);
        el('line', { x1: cx, y1: cy - 8, x2: cx, y2: cy + 8, stroke: c.faint }, svg);
        var g = clipG(svg, cx - sz / 2, oy + 5, sz, sz);
        [0.2, 0.4, 0.6, 0.8, 1].forEach(function (rr, ri) {
          for (var k = 0; k < 28; k++) {
            var ph = 2 * Math.PI * k / 28, e = spot(fl[0], rr * Math.sin(ph), rr * Math.cos(ph));
            el('circle', { cx: (cx + e[0] * sc).toFixed(1), cy: (cy - e[1] * sc).toFixed(1), r: 1.5, fill: ri === 4 ? RED : ri >= 2 ? AMBER : BLUE, opacity: 0.8 }, g);
          }
        });
        txt(svg, cx, oy + sz + 20, fl[1], { size: fs(9.5), fill: c.muted });
      });
      // grid panel
      var ox = 5 + (3 % cols) * cw, oy = 4 + Math.floor(3 / cols) * ch, sz = Math.min(cw, ch - 22) - 10, cx = ox + cw / 2, cy = oy + 5 + sz / 2, half = sz / 2 - 10;
      el('rect', { x: cx - sz / 2, y: oy + 5, width: sz, height: sz, fill: c.raised, stroke: c.border }, svg);
      var k2 = 0.25 * Di / 1.2;
      function map(u, v) { var r2 = u * u + v * v, m = 1 + k2 * r2; return [cx + u * m * half / (1 + Math.max(0, k2) * 2), cy - v * m * half / (1 + Math.max(0, k2) * 2)]; }
      for (var gi = -4; gi <= 4; gi++) {
        var L1 = [], L2 = [];
        for (var gj = -20; gj <= 20; gj++) { L1.push(map(gi / 4, gj / 20)); L2.push(map(gj / 20, gi / 4)); }
        pts(svg, L1, { stroke: TEAL, 'stroke-width': 1.2 }); pts(svg, L2, { stroke: TEAL, 'stroke-width': 1.2 });
      }
      txt(svg, cx, oy + sz + 20, 'image of a square grid', { size: fs(9.5), fill: c.muted });
      out.innerHTML = '<strong>' + NAMES[which] + '.</strong> ' + TXT[which] +
        NOTE + 'Spot diagrams: where rays from one point of the object, passing through rings of the lens aperture (blue: inner, red: outer), strike the screen, from Seidel’s third-order formulas. The cross marks the ideal image point.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: diffraction limit against atmospheric seeing
     ----------------------------------------------------------------------- */
  FIG['fig-op4-seeing'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var r0 = 10, ir = false, ao = false;
    var svgWrap = div('', container);
    var bwrap = div('', container); bwrap.style.cssText = ROW_CSS;
    var bl = [['Visible light (0.5 µm)', false], ['Near infrared (2.2 µm)', true]].map(function (p) { var b = btn(p[0], bwrap); b.addEventListener('click', function () { ir = p[1]; draw(); }); b._v = p[1]; return b; });
    var ab = btn('Adaptive optics: off', bwrap); ab.addEventListener('click', function () { ao = !ao; draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'op4-se-r', label: 'Steadiness of the air (Fried parameter at 0.5 µm)', min: 5, max: 30, step: 1, value: r0, unit: 'cm', onChange: function (v) { r0 = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    var AS = 206265;
    var SCOPES = [['eye', 0.007], ['small telescope', 0.1], ['Hubble (in space)', 2.4], ['Keck', 10], ['ELT', 39]];
    function draw() {
      bl.forEach(function (b) { b.classList.toggle('active', b._v === ir); });
      ab.classList.toggle('active', ao); ab.textContent = 'Adaptive optics: ' + (ao ? 'on' : 'off');
      var lam = ir ? 2.2e-6 : 0.5e-6, r0l = r0 / 100 * Math.pow(lam / 0.5e-6, 1.2), see = 0.98 * lam / r0l * AS;
      function dif(Dm) { return 1.22 * lam / Dm * AS; }
      function tot(Dm, space) { return space || ao ? dif(Dm) : Math.sqrt(dif(Dm) * dif(Dm) + see * see); }
      var c = C(), A = newSVG(svgWrap, container, 290, 'Sharpest detail against telescope diameter'), W = A.W, svg = A.svg, fs = A.fs;
      var o = { L: 56, R: W - 14, T: 14, B: 240, x0: Math.log10(0.005), x1: Math.log10(50), y0: -3, y1: 2,
        xt: [[Math.log10(0.01), '1 cm'], [Math.log10(0.1), '10 cm'], [0, '1 m'], [1, '10 m']],
        yt: [[-3, '0.001″'], [-2, '0.01″'], [-1, '0.1″'], [0, '1″'], [1, '10″'], [2, '100″']],
        xl: 'diameter of the telescope (log scale)', yl: 'finest detail (arcseconds)' };
      var ax = axes(svg, c, fs, o), X = ax.X, Y = ax.Y;
      var Pd = [], Pt = [];
      for (var k = 0; k <= 200; k++) { var lx = o.x0 + (o.x1 - o.x0) * k / 200, Dm = Math.pow(10, lx); Pd.push([lx, Math.log10(dif(Dm))]); Pt.push([lx, Math.log10(tot(Dm, false))]); }
      var gC = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      poly(gC, Pd, X, Y, { stroke: BLUE, 'stroke-width': 1.6, 'stroke-dasharray': '6 4' });
      if (!ao) el('line', { x1: o.L, y1: Y(Math.log10(see)), x2: o.R, y2: Y(Math.log10(see)), stroke: RED, 'stroke-width': 1.4, 'stroke-dasharray': '3 3' }, gC);
      poly(gC, Pt, X, Y, { stroke: AMBER, 'stroke-width': 2.6 });
      txt(svg, X(Math.log10(0.012)), Y(Math.log10(dif(0.012))) - 8, 'diffraction limit', { anchor: 'start', size: fs(9.5), fill: BLUE });
      if (!ao) txt(svg, X(Math.log10(0.6)), Y(Math.log10(see)) - 7, 'blur from the air (seeing)', { size: fs(9.5), fill: RED });
      SCOPES.forEach(function (s, i) {
        var space = i === 2, v = tot(s[1], space);
        el('circle', { cx: X(Math.log10(s[1])), cy: Y(Math.log10(v)), r: 4.5, fill: space ? PURPLE : c.ink }, svg);
        var off = [[6, -8, 'start'], [8, 24, 'start'], [10, -6, 'start'], [0, 18, 'middle'], [-2, 18, 'end']][i];
        txt(svg, X(Math.log10(s[1])) + off[0], Y(Math.log10(v)) + off[1], s[0], { anchor: off[2], size: fs(9.5), fill: space ? PURPLE : c.ink2 });
      });
      var keck = tot(10, false);
      out.innerHTML = (ir ? 'At 2.2 µm' : 'In visible light') + ' the air blurs stars to about <strong>' + see.toFixed(2) + '″</strong>. ' +
        (ao ? 'With adaptive optics correcting the blur, a large telescope reaches its diffraction limit: Keck could resolve <strong>' + keck.toFixed(3) + '″</strong>, ' + (see / keck).toFixed(0) + ' times finer.' + (ir ? '' : ' In practice correction in visible light is much harder than in the infrared, because the air’s distortions are larger and change faster at short wavelengths.') :
          'Any telescope wider than about <strong>' + (r0l * 100).toFixed(0) + ' cm</strong> is limited by the air, not by its size: on the ground, the 10 m Keck telescope sees detail no finer than <strong>' + keck.toFixed(2) + '″</strong>, while Hubble, 2.4 m wide but above the air, reaches ' + dif(2.4).toFixed(3) + '″.') +
        NOTE + 'Diffraction limit 1.22 λ/D. Seeing approximated as 0.98 λ/r₀ with the Fried parameter r₀ scaling as λ^1.2; the two blurs are combined in quadrature. Adaptive optics is shown as ideal. 1″ (arcsecond) = 1/3600 of a degree.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-op4'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Which part of the eye does most of the focusing?', options: ['The cornea', 'The crystalline lens', 'The retina', 'The pupil'], answer: 0, explanation: 'The curved front surface of the cornea provides about two-thirds of the eye’s power; the lens adds the rest and adjusts it.' },
      { question: 'A short-sighted person sees clearly out to 50 cm and no further. What glasses do they need?', options: ['+2 dioptres', '−2 dioptres', '+0.5 dioptres', '−0.5 dioptres'], answer: 1, explanation: 'A −2 D lens (focal length −50 cm) makes light from a distant object appear to come from 50 cm away.' },
      { question: 'Why do most people need reading glasses after about 45?', options: ['The eyeball shrinks', 'The lens stiffens, so the eye can no longer accommodate enough for near objects', 'The cornea flattens', 'The retina becomes less sensitive'], answer: 1, explanation: 'This is presbyopia. The amplitude of accommodation falls steadily from childhood.' },
      { question: 'Changing a camera from f/4 to f/8…', options: ['Doubles the light reaching the sensor', 'Cuts the light to a quarter and increases the depth of field', 'Halves the focal length', 'Makes no difference to the light'], answer: 1, explanation: 'Light goes as 1/N²; a narrower aperture also makes the cone of rays narrower, so out-of-focus blur shrinks.' },
      { question: 'A magnifying glass of focal length 5 cm gives an angular magnification of about…', options: ['2×', '5×', '10×', '25×'], answer: 1, explanation: 'M ≈ 25 cm / f = 5 for a relaxed eye. Simple magnifiers rarely exceed about 10–20× in practice.' },
      { question: 'A telescope has an objective of focal length 1000 mm and an eyepiece of 25 mm. Its magnification is…', options: ['25×', '40×', '1025×', '975×'], answer: 1, explanation: 'Angular magnification = f_objective / f_eyepiece = 40.' },
      { question: 'What mainly decides how faint an object a telescope can show?', options: ['Its magnification', 'The diameter of its objective', 'The length of its tube', 'The focal length of the eyepiece'], answer: 1, explanation: 'The light collected grows with the area of the objective, as the square of its diameter.' },
      { question: 'Which aberration smears off-axis points into comet shapes?', options: ['Distortion', 'Coma', 'Field curvature', 'Spherical aberration'], answer: 1, explanation: 'Coma is zero on the axis and grows with distance from it.' },
      { question: 'What was wrong with the Hubble Space Telescope’s main mirror in 1990?', options: ['It was cracked', 'It was polished very precisely, but to the wrong shape, giving spherical aberration', 'It was coated with the wrong metal', 'It was too small'], answer: 1, explanation: 'A faulty testing instrument led to an edge about 2 µm too low. Corrective optics fixed it in 1993.' },
      { question: 'Why can’t a 10 m telescope on the ground normally see ten times finer detail than a 1 m telescope?', options: ['Larger mirrors are less accurate', 'Turbulence in the air blurs both to about the same size, unless adaptive optics corrects it', 'Diffraction is larger for larger mirrors', 'Light from stars is too faint'], answer: 1, explanation: 'Above a diameter of roughly 10–20 cm in visible light, seeing, not diffraction, sets the limit.' }
    ]);
  };
})();
