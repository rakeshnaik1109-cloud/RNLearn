/* ==========================================================================
   RNLearn — Lasers and Light–Matter Interaction | Spectral Line Shapes and Broadening, Part 2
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

  function arrow(svg, x1, y1, x2, y2, col, w, head) {
    w = w || 1.6; head = head || 7;
    el('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, 'stroke-width': w }, svg);
    var a = Math.atan2(y2 - y1, x2 - x1), h = head;
    el('polygon', { points: [x2, y2, x2 - h * Math.cos(a - 0.4), y2 - h * Math.sin(a - 0.4), x2 - h * Math.cos(a + 0.4), y2 - h * Math.sin(a + 0.4)].map(function (v) { return v.toFixed(1); }).join(','), fill: col }, svg);
  }
  function deg(r) { return r * 180 / Math.PI; }
  function rad(d) { return d * Math.PI / 180; }
  function fmt(v, d) { return Number(v).toFixed(d === undefined ? 2 : d); }
  var RED = '#dc2626', BLUE = '#2563eb', GREEN = '#16a34a', AMBER = '#d97706', TEAL = '#0e7490', PURPLE = '#7c3aed';
  function pts(svg, P, attrs) {
    var a = { points: P.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: 'none' };
    for (var k in attrs) a[k] = attrs[k];
    return el('polyline', a, svg);
  }
  function setVal(container, id, text) { var i = container.querySelector('#' + id); if (i) i.parentNode.querySelector('.fig-control-value').textContent = text; }
  function setR(container, id, v) { var i = container.querySelector('#' + id); if (i) i.value = v; }
  function clipG(svg, x, y, w, h) {
    var cid = 'mc' + Math.round(Math.random() * 1e9);
    el('rect', { x: x, y: y, width: w, height: h }, el('clipPath', { id: cid }, el('defs', {}, svg)));
    return el('g', { 'clip-path': 'url(#' + cid + ')' }, svg);
  }
  function p2(x) { return Math.abs(x) >= 100 ? String(Math.round(x)) : String(Number(Number(x).toPrecision(2))); }
  function p3(x) { return Math.abs(x) >= 1000 ? String(Math.round(x)) : String(Number(Number(x).toPrecision(3))); }
  function num(x, d) { var s = Number(x).toFixed(d === undefined ? 2 : d); return s.replace('-', '−'); }
  function rng(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function gauss(r) { var u = Math.max(1e-12, r()), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function buttons(container, names, onPick) {
    var row = div('', container); row.style.cssText = ROW_CSS;
    var bs = names.map(function (q, i) { var b = btn(q, row); b.addEventListener('click', function () { onPick(i); }); return b; });
    return function (k) { bs.forEach(function (b, i) { b.classList.toggle('active', i === k); }); };
  }
  function readout(container) { var o = div('', container); o.style.cssText = READ_CSS; return o; }
  function niceTicks(a, b, n) {
    var span = b - a, step = Math.pow(10, Math.floor(Math.log10(span / (n || 5)))), err = span / (n || 5) / step;
    step *= err >= 7.5 ? 10 : err >= 3.5 ? 5 : err >= 1.5 ? 2 : 1;
    var t = [], v = Math.ceil(a / step - 1e-9) * step;
    for (; v <= b + 1e-9 * span; v += step) { var vv = Math.abs(v) < step * 1e-6 ? 0 : v; t.push([vv, String(Number(vv.toPrecision(6))).replace('-', '−')]); }
    return t;
  }
  // a standard x–y plot of functions; o: {L,R,T,B,x0,x1,y0,y1,xl,yl} → axes with nice ticks and a zero line
  function plotAxes(svg, c, fs, o) {
    o.xt = o.xt || niceTicks(o.x0, o.x1, o.nx || 6); o.yt = o.yt || niceTicks(o.y0, o.y1, o.ny || 5);
    var ax = axes(svg, c, fs, o);
    if (o.y0 < 0 && o.y1 > 0) el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.muted, 'stroke-width': 1 }, svg);
    if (o.x0 < 0 && o.x1 > 0) el('line', { x1: ax.X(0), y1: o.T, x2: ax.X(0), y2: o.B, stroke: c.muted, 'stroke-width': 1 }, svg);
    return ax;
  }
  function fplot(svg, ax, o, f, attrs, n) {
    var P = [], N = n || 400, seg = [];
    for (var k = 0; k <= N; k++) {
      var x = o.x0 + (o.x1 - o.x0) * k / N, y = f(x);
      if (!isFinite(y) || y > o.y1 + 10 * (o.y1 - o.y0) || y < o.y0 - 10 * (o.y1 - o.y0)) { if (P.length > 1) seg.push(P); P = []; continue; }
      P.push([x, Math.max(o.y0 - (o.y1 - o.y0), Math.min(o.y1 + (o.y1 - o.y0), y))]);
    }
    if (P.length > 1) seg.push(P);
    var g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
    seg.forEach(function (S) { poly(g, S, ax.X, ax.Y, attrs); });
    return g;
  }
  function legend(svg, items, x, y, fs, c) {
    var lx = x, tw = 0;
    items.forEach(function (q) { tw += 30 + q[1].length * fs(9) * 0.52; });
    el('rect', { x: x - 4, y: y - fs(9) - 3, width: tw - 6, height: fs(9) + 8, rx: 3, fill: c.surface, 'fill-opacity': 0.85 }, svg);
    items.forEach(function (q) { el('line', { x1: lx, y1: y - 4, x2: lx + 16, y2: y - 4, stroke: q[0], 'stroke-width': 2.5, 'stroke-dasharray': q[2] || '' }, svg); txt(svg, lx + 20, y, q[1], { anchor: 'start', size: fs(9), fill: c.ink2 }); lx += 30 + q[1].length * fs(9) * 0.52; });
  }
  /* Lasers and Light–Matter shared helpers */
  function vleg(svg, items, x, y, fs, col) { items.forEach(function (q, i) { var yy = y + i * 16; el('line', { x1: x, y1: yy, x2: x + 18, y2: yy, stroke: q[0], 'stroke-width': 2.4, 'stroke-dasharray': q[2] || 'none' }, svg); txt(svg, x + 24, yy + 4, q[1], { size: fs(9), fill: col, anchor: 'start' }); }); }
  function wide(o, W, pw, l) { if (W > 700) { pw = pw || 640; o.L = (W - pw) / 2 + (l || 50); o.R = o.L + pw - (l || 50) - 14; } return o; }
  function pct(x, d) { return (100 * x).toFixed(d === undefined ? 1 : d) + '%'; }
  function npdf(x, m, s) { return Math.exp(-0.5 * (x - m) * (x - m) / (s * s)) / (s * Math.sqrt(2 * Math.PI)); }
  function fsub(s) { return String(s).replace(/(\D)(\d+)/g, function (m, a, d) { return a + d.split('').map(function (x) { return '₀₁₂₃₄₅₆₇₈₉'[+x]; }).join(''); }); }
  function polyline(svg, pts, attrs) { var a = attrs || {}; a.points = pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '); a.fill = a.fill || 'none'; return el('polyline', a, svg); }
  function rk4(f, y, T, dt) { var out = [[0, y.slice()]], t = 0; while (t < T - 1e-12) { var k1 = f(t, y), k2 = f(t + dt / 2, y.map(function (v, i) { return v + dt / 2 * k1[i]; })), k3 = f(t + dt / 2, y.map(function (v, i) { return v + dt / 2 * k2[i]; })), k4 = f(t + dt, y.map(function (v, i) { return v + dt * k3[i]; })); y = y.map(function (v, i) { return v + dt / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]); }); t += dt; out.push([t, y.slice()]); } return out; }
  function lor(x, x0, g) { return (g / 2) * (g / 2) / ((x - x0) * (x - x0) + (g / 2) * (g / 2)); }
  function gaus(x, x0, w) { return Math.exp(-4 * Math.LN2 * (x - x0) * (x - x0) / (w * w)); }
  var HPL = 6.62607015e-34, CL = 2.99792458e8, KB = 1.380649e-23;

  /* Series map */
  var SER_PART = 2;
  var SER_SLUGS = ['einstein-coefficients-and-stimulated-emission', 'spectral-line-shapes-and-broadening', 'population-inversion-and-optical-gain', 'optical-resonators-and-cavity-modes', 'laser-threshold-and-dynamics', 'gaussian-beams-and-transverse-modes', 'q-switching-and-mode-locking', 'semiconductor-lasers', 'rabi-oscillations-and-coherent-control', 'laser-cooling-and-optical-clocks'];
  var SER_PARTS = [
    ['Einstein Coefficients and Stimulated Emission', 'Absorption, spontaneous and stimulated emission, Einstein’s A and B coefficients and blackbody balance.'],
    ['Spectral Line Shapes and Broadening', 'Natural, Doppler and collisional broadening, Lorentzian and Gaussian profiles and cross sections.'],
    ['Population Inversion and Optical Gain', 'Rate equations, two-, three- and four-level systems, gain coefficients and saturation.'],
    ['Optical Resonators and Cavity Modes', 'Fabry–Perot cavities, longitudinal modes, finesse, Q factor, photon lifetime and stability.'],
    ['Laser Threshold and Dynamics', 'The threshold condition, output power, slope efficiency, relaxation oscillations and spiking.'],
    ['Gaussian Beams and Transverse Modes', 'Beam waist, Rayleigh range, divergence, focusing, Hermite–Gaussian modes and M².'],
    ['Q-Switching and Mode-Locking', 'Storing energy for giant pulses, and phase-locking many modes into ultrashort pulses.'],
    ['Semiconductor Lasers', 'Bands and junctions, gain in quantum wells, threshold current, edge emitters and VCSELs.'],
    ['Rabi Oscillations and Coherent Control', 'Two-level atoms driven by light, the Bloch sphere, π pulses, dephasing and spin echoes.'],
    ['Laser Cooling and Optical Clocks', 'Radiation pressure, Doppler cooling, optical molasses, traps and the most precise clocks.']
  ];
  var SER_SHORT = ['Einstein', 'Lines', 'Gain', 'Cavities', 'Threshold', 'Beams', 'Pulses', 'Diodes', 'Rabi', 'Cooling'];
  var SER_GROUPS = [[0, '#b45309', 'Amber: light meets atoms (Parts 1–3).'], [3, '#2563eb', 'Blue: building a laser (4–8).'], [8, '#7c3aed', 'Purple: controlling atoms with light (9–10).']];
  FIG['fig-lz-map'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var CUR = SER_PART, sel = CUR, N = SER_PARTS.length;
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    function grp(i) { var g = 0; for (var k = 0; k < SER_GROUPS.length; k++) if (i >= SER_GROUPS[k][0]) g = k; return SER_GROUPS[g]; }
    function draw() {
      var c = C(), w0 = svgWrap.clientWidth || container.clientWidth || 700, per = w0 < 520 ? 4 : w0 < 900 ? Math.min(N, 6) : N, rows = Math.ceil(N / per);
      var A = newSVG(svgWrap, container, rows * 74 + 14, 'Map of the parts of the series'), W = A.W, svg = A.svg, fs = A.fs;
      for (var i = 0; i < N; i++) {
        var rr = Math.floor(i / per), kk = i % per, cx = 26 + (W - 52) * (kk + 0.5) / per, cy = 32 + rr * 74, col = grp(i)[1];
        if (kk > 0) el('line', { x1: 26 + (W - 52) * (kk - 0.5) / per + 13, y1: cy, x2: cx - 13, y2: cy, stroke: c.border, 'stroke-width': 2 }, svg);
        var g = el('g', { tabindex: 0, role: 'button', 'aria-label': 'Part ' + (i + 1) + ': ' + SER_PARTS[i][0], style: 'cursor:pointer' }, svg);
        el('circle', { cx: cx, cy: cy, r: i + 1 === sel ? 14 : 11, fill: i + 1 === CUR ? col : c.surface, stroke: col, 'stroke-width': i + 1 === sel ? 3 : 2 }, g);
        txt(g, cx, cy + 4, String(i + 1), { size: fs(10), weight: 700, fill: i + 1 === CUR ? '#fff' : col });
        txt(g, cx, cy + 30, SER_SHORT[i], { size: fs(9), fill: c.ink2 });
        (function (n) { keyClick(g, function () { sel = n; draw(); }); })(i + 1);
      }
      var link = sel === CUR ? ' <em>(you are here)</em>' : SER_SLUGS[sel - 1] ? ' <a href="' + SER_SLUGS[sel - 1] + '.html">Go to Part ' + sel + ' →</a>' : ' <em>(coming soon)</em>';
      out.innerHTML = '<strong>Part ' + sel + ': ' + SER_PARTS[sel - 1][0] + '.</strong> ' + SER_PARTS[sel - 1][1] + link + NOTE + SER_GROUPS.map(function (q) { return q[2]; }).join(' ') + '</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Timeline */
  var ERAS = [
    { name: 'Classical broadening', color: '#b45309' },
    { name: 'Quantum theory', color: '#7c3aed' },
    { name: 'Laser spectroscopy', color: '#dc2626' }
  ];
  var EVENTS = [
    { year: '1889', icon: '🚀', era: 0, sec: 4, title: 'Doppler width', text: 'Lord Rayleigh shows that the thermal motion of emitting molecules limits the sharpness of spectral lines.' },
    { year: '1906', icon: '💥', era: 0, sec: 5, title: 'Collision broadening', text: 'Hendrik Lorentz models how collisions interrupt emission and broaden lines.' },
    { year: '1930', icon: '⏳', era: 1, sec: 3, title: 'Natural linewidth', text: 'Victor Weisskopf and Eugene Wigner derive the Lorentzian natural line shape from quantum theory.' },
    { year: '1953', icon: '📦', era: 1, sec: 5, title: 'Dicke narrowing', text: 'Robert Dicke shows that frequent collisions can narrow a Doppler-broadened line.' },
    { year: '1962', icon: '🕳️', era: 2, sec: 6, title: 'Hole burning', text: 'William Bennett explains spectral holes burned into the gain of a helium–neon laser.' },
    { year: '1964', icon: '📉', era: 2, sec: 8, title: 'The Lamb dip', text: 'Willis Lamb’s theory of the gas laser predicts a dip in output power at line centre.' },
    { year: '1971', icon: '🔍', era: 2, sec: 8, title: 'Saturation spectroscopy', text: 'Theodor Hänsch, Issa Shahin and Arthur Schawlow resolve features hidden inside the Doppler width of sodium.' }
  ];
  FIG['fig-lz2-timeline'] = function (figEl) {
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
     Figure: natural linewidth (time ↔ frequency)
     ----------------------------------------------------------------------- */
  FIG['fig-lz2-nat'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var tau = 16;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lz2-nt-t', label: 'Upper-level lifetime τ', min: 2, max: 60, step: 1, value: tau, unit: ' ns', onChange: function (x) { tau = x; draw(); } });
    var out = readout(container);
    function draw() {
      var dnu = 1e3 / (2 * Math.PI * tau), c = C(), A = newSVG(svgWrap, container, 300, 'A decaying emitted wave and its Lorentzian spectrum'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 120, x0: 0, x1: 120, y0: -1.1, y1: 1.1, xl: 'time (ns)', yl: 'field', xt: [[0, '0'], [40, '40'], [80, '80'], [120, '120']], yt: [[0, '0']] }, W), ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, function (t) { return Math.exp(-t / (2 * tau)) * Math.cos(2 * Math.PI * t / 3.2); }, { stroke: RED, 'stroke-width': 1.4 }, 900);
      fplot(svg, ax, o, function (t) { return Math.exp(-t / (2 * tau)); }, { stroke: c.ink2, 'stroke-width': 1.4, 'stroke-dasharray': '4 3' }, 200);
      var o2 = wide({ L: 54, R: W - 16, T: 160, B: 260, x0: -100, x1: 100, y0: 0, y1: 1.1, xl: 'frequency offset ν − ν₀ (MHz)', yl: 'spectrum', xt: [[-100, '−100'], [-50, '−50'], [0, '0'], [50, '50'], [100, '100']], yt: [] }, W), ax2 = plotAxes(svg, c, fs, o2);
      fplot(svg, ax2, o2, function (f) { return lor(f, 0, dnu); }, { stroke: PURPLE, 'stroke-width': 2.4 }, 300);
      if (dnu < 190) { arrow(svg, ax2.X(-dnu / 2) - 18, ax2.Y(0.5), ax2.X(-dnu / 2), ax2.Y(0.5), AMBER, 1.5, 6); arrow(svg, ax2.X(dnu / 2) + 18, ax2.Y(0.5), ax2.X(dnu / 2), ax2.Y(0.5), AMBER, 1.5, 6); txt(svg, ax2.X(dnu / 2) + 22, ax2.Y(0.5) + 4, 'Δν = ' + num(dnu, 1) + ' MHz', { size: fs(10), fill: AMBER, anchor: 'start', weight: 700 }); }
      out.innerHTML = 'An atom that decays with lifetime τ radiates a wave train whose amplitude falls as e<sup>−t/2τ</sup> (the energy falls as e<sup>−t/τ</sup>). A wave of finite duration cannot have a single frequency: its spectrum, the Fourier transform, is a <strong>Lorentzian</strong> with full width at half maximum <strong>Δν = 1/(2πτ) = ' + num(dnu, 1) + ' MHz</strong>. This <strong>natural linewidth</strong> is the narrowest a line can be. Equivalently, the energy–time uncertainty relation ΔE·τ ≈ ħ. Shorter lifetimes give broader lines. Here the carrier oscillation is slowed enormously for display: real optical fields oscillate about 5 × 10<sup>14</sup> times per second.' +
        NOTE + 'Weisskopf–Wigner line shape; optical carrier not to scale.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Doppler broadening
     ----------------------------------------------------------------------- */
  FIG['fig-lz2-dop'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var GAS = [['Hydrogen (656 nm)', 1.008, 656.3], ['Neon (633 nm)', 20.18, 632.8], ['Rubidium (780 nm)', 85.47, 780.2], ['Caesium (852 nm)', 132.9, 852.3]], g = 1, T = 400;
    var svgWrap = div('', container);
    var act = buttons(container, GAS.map(function (q) { return q[0]; }), function (q) { g = q; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lz2-dp-t', label: 'Temperature', min: 1, max: 3000, step: 1, value: T, unit: ' K', onChange: function (x) { T = x; draw(); } });
    var out = readout(container);
    function draw() {
      var q = GAS[g], m = q[1] * 1.6605e-27, nu0 = CL / (q[2] * 1e-9), fw = nu0 / CL * Math.sqrt(8 * KB * T * Math.LN2 / m) / 1e9, vrms = Math.sqrt(KB * T / m);
      var c = C(), A = newSVG(svgWrap, container, 270, 'Velocity distribution of atoms along the beam and the resulting Gaussian Doppler line'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var oA = { L: 50, R: nar ? W - 16 : W / 2 - 20, T: 14, B: nar ? 100 : 225, x0: -4, x1: 4, y0: 0, y1: 1.1, xl: 'velocity along beam (units of √(kT/m))', yl: 'atoms', xt: [[-3, '−3'], [0, '0'], [3, '3']], yt: [] }, axA = plotAxes(svg, c, fs, oA);
      fplot(svg, axA, oA, function (v) { return Math.exp(-v * v / 2); }, { stroke: BLUE, 'stroke-width': 2.4 }, 200);
      var Fm = 4; var oB = { L: nar ? 50 : W / 2 + 40, R: W - 16, T: nar ? 150 : 14, B: 225, x0: -Fm, x1: Fm, y0: 0, y1: 1.1, xl: 'ν − ν₀ (GHz)', yl: 'absorption', xt: [[-4, '−4'], [-2, '−2'], [0, '0'], [2, '2'], [4, '4']], yt: [] }, axB = plotAxes(svg, c, fs, oB);
      fplot(svg, axB, oB, function (f) { return gaus(f, 0, fw); }, { stroke: PURPLE, 'stroke-width': 2.4 }, 300);
      out.innerHTML = 'Atoms in a gas move randomly. One moving toward the light at velocity v sees it shifted up in frequency by νv/c, so it absorbs at a slightly different laser frequency. The Maxwell distribution of velocities becomes a <strong>Gaussian</strong> line with full width Δν<sub>D</sub> = (ν₀/c)√(8kT ln2/m). For ' + q[0].split(' ')[0].toLowerCase() + ' at ' + T + ' K the rms velocity along the beam is ' + num(vrms, 0) + ' m/s and the Doppler width is <strong>' + (fw < 0.1 ? num(fw * 1000, 0) + ' MHz' : num(fw, 2) + ' GHz') + '</strong>, typically a hundred times the natural width of a few MHz. Light atoms and hot gases give the broadest lines; cooling atoms (Part 10) removes Doppler broadening.' +
        NOTE + 'Gaussian Doppler profile; natural and collisional widths ignored.</span>';
    }
    act(1); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Voigt profile
     ----------------------------------------------------------------------- */
  FIG['fig-lz2-voigt'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var P = 50, logy = false;
    var svgWrap = div('', container);
    var act = buttons(container, ['Linear scale', 'Log scale (wings)'], function (q) { logy = q === 1; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lz2-vg-p', label: 'Gas pressure', min: 0, max: 500, step: 5, value: P, unit: ' mbar', onChange: function (x) { P = x; draw(); } });
    var out = readout(container);
    var GD = 1.0;
    function voigt(x, gl) { var s = 0, n = 0; for (var u = -4; u <= 4; u += 0.02) { var gw = gaus(u, 0, GD); s += gw * (gl > 1e-4 ? lor(x - u, 0, gl) / (gl / 2) : (Math.abs(x - u) < 0.01 ? 50 : 0)); n += gw; } return s / n; }
    function draw() {
      var gl = 0.02 + P * 0.008, c = C(), A = newSVG(svgWrap, container, 300, 'Gaussian, Lorentzian and Voigt line shapes at a chosen gas pressure'), svg = A.svg, fs = A.fs, W = A.W;
      var pk = voigt(0, gl), y0 = logy ? -4 : 0, y1 = logy ? 0.1 : 1.1;
      var f = function (v) { return logy ? Math.log10(Math.max(1e-4, v)) : v; };
      var o = wide({ L: 54, R: W - 16, T: 14, B: 210, x0: -5, x1: 5, y0: y0, y1: y1, xl: 'ν − ν₀ (Doppler widths)', yl: logy ? 'log₁₀(strength)' : 'strength (peak = 1)', xt: [[-4, '−4'], [-2, '−2'], [0, '0'], [2, '2'], [4, '4']], yt: logy ? [[-4, '−4'], [-2, '−2'], [0, '0']] : [] }, W), ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, function (x) { return f(gaus(x, 0, GD)); }, { stroke: BLUE, 'stroke-width': 1.6, 'stroke-dasharray': '5 3' }, 300);
      fplot(svg, ax, o, function (x) { return f(lor(x, 0, gl)); }, { stroke: RED, 'stroke-width': 1.6, 'stroke-dasharray': '2 3' }, 300);
      var pts = []; for (var x = -5; x <= 5.001; x += 0.05) pts.push([ax.X(x), ax.Y(Math.max(y0, f(voigt(x, gl) / pk)))]); polyline(svg, pts, { stroke: PURPLE, 'stroke-width': 2.6 });
      vleg(svg, [[BLUE, 'Doppler (Gaussian)', '5 3'], [RED, 'collisions (Lorentzian)', '2 3'], [PURPLE, 'combined (Voigt)']], o.L, o.B + 48, fs, c.ink2);
      out.innerHTML = 'Collisions interrupt an atom’s emission or shift its phase, shortening the effective coherence time and adding a Lorentzian broadening that grows with pressure, roughly 10 MHz per millibar for many gases. The observed line is the <strong>convolution</strong> of the Doppler Gaussian and the collisional Lorentzian: a <strong>Voigt profile</strong>. Here the Lorentzian width is <strong>' + num(gl, 2) + '</strong> Doppler widths. At low pressure the centre looks Gaussian; on the log scale, however, the Lorentzian always wins far out in the <strong>wings</strong>, because a Gaussian falls off much faster. Astronomers read stellar pressures from these wings.' +
        NOTE + 'Widths in units of the Doppler FWHM; illustrative pressure coefficient.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: spectral hole burning
     ----------------------------------------------------------------------- */
  FIG['fig-lz2-hole'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var nuL = 0.6, s = 3, homo = false;
    var svgWrap = div('', container);
    var act = buttons(container, ['Inhomogeneous (gas)', 'Homogeneous'], function (q) { homo = q === 1; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lz2-hb-f', label: 'Pump laser frequency', min: -2, max: 2, step: 0.02, value: nuL, unit: '', onChange: function (x) { nuL = x; draw(); } });
    FIG.slider(ctr, { id: 'lz2-hb-s', label: 'Pump intensity I/I_sat', min: 0, max: 20, step: 0.5, value: s, unit: '', onChange: function (x) { s = x; draw(); } });
    var out = readout(container);
    var gh = 0.15;
    function absorb(x) {
      if (homo) { var sat = 1 / (1 + s * lor(nuL, 0, 1.2)); return sat * lor(x, 0, 1.2); }
      var sm = 0, n = 0; for (var u = -3; u <= 3; u += 0.01) { var w = gaus(u, 0, 1.6), sat2 = 1 / (1 + s * lor(nuL, u, gh)); sm += w * sat2 * lor(x, u, gh); n += w * lor(0, 0, gh); } return sm / n * 6.5;
    }
    function base(x) { return homo ? lor(x, 0, 1.2) : gaus(x, 0, 1.6); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 240, 'Absorption profile with and without a saturating pump laser'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 200, x0: -3, x1: 3, y0: 0, y1: 1.15, xl: 'probe frequency (Doppler widths)', yl: 'absorption', xt: [[-2, '−2'], [0, '0'], [2, '2']], yt: [] }, W), ax = plotAxes(svg, c, fs, o);
      var norm = homo ? 1 : (function () { var m = 0, ss = s; s = 0; for (var x = -0.1; x <= 0.1; x += 0.05) m = Math.max(m, absorb(x)); s = ss; return m; })();
      var s0 = s; s = 0; var b0 = homo ? base : (function () { var pts = []; for (var x = -3; x <= 3.001; x += 0.05) pts.push([x, absorb(x) / norm]); return function (xx) { var i = Math.min(pts.length - 1, Math.max(0, Math.round((xx + 3) / 0.05))); return pts[i][1]; }; })(); s = s0;
      fplot(svg, ax, o, b0, { stroke: c.ink2, 'stroke-width': 1.6, 'stroke-dasharray': '5 3' }, 120);
      fplot(svg, ax, o, function (x) { return absorb(x) / norm; }, { stroke: PURPLE, 'stroke-width': 2.6 }, homo ? 200 : 240);
      arrow(svg, ax.X(nuL), o.T, ax.X(nuL), o.T + 22, RED, 2.5, 8); txt(svg, ax.X(nuL) + 6, o.T + 12, 'pump', { size: fs(9), fill: RED, anchor: 'start' });
      vleg(svg, [[c.ink2, 'without pump', '5 3'], [PURPLE, 'with pump']], o.L + 6, o.T + 8, fs, c.ink2);
      out.innerHTML = (homo ? 'In a <strong>homogeneously</strong> broadened medium, every atom has the same line shape, so a pump at any frequency within the line saturates all atoms equally: the whole profile shrinks uniformly. Laser crystals at room temperature, broadened by lattice vibrations, behave like this.' : 'In an <strong>inhomogeneously</strong> broadened gas, each velocity group has its own narrow resonance. A strong pump saturates only the atoms in tune with it, burning a narrow <strong>spectral hole</strong> in the absorption at the pump frequency while the rest of the line is untouched. William Bennett used such holes to explain the behaviour of the helium–neon laser.') + ' The distinction decides whether a laser runs on one frequency or several (Part 5).' +
        NOTE + 'Homogeneous width 0.15 Doppler widths for each velocity group; idealised saturation model.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-lz2'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The natural line shape is…', options: ['Lorentzian', 'Gaussian', 'Square', 'Triangular'], answer: 0, explanation: 'Fourier transform of an exponential decay.' },
      { question: 'Natural linewidth for τ = 16 ns is about…', options: ['10 MHz', '10 GHz', '10 kHz', '10 Hz'], answer: 0, explanation: '1/(2π·16 ns).' },
      { question: 'Doppler broadening produces a…', options: ['Gaussian', 'Lorentzian', 'Delta function', 'Step'], answer: 0, explanation: 'Maxwell distribution.' },
      { question: 'Doppler width grows with…', options: ['√(T/m)', 'm', '1/T', 'Pressure'], answer: 0, explanation: 'Thermal speed.' },
      { question: 'Collision broadening increases with…', options: ['Pressure', 'Wavelength only', 'Lifetime', 'Mass only'], answer: 0, explanation: 'More collisions.' },
      { question: 'A Voigt profile is the convolution of…', options: ['Gaussian and Lorentzian', 'Two Gaussians', 'Two squares', 'Sine and cosine'], answer: 0, explanation: 'Doppler and collisions.' },
      { question: 'Far wings of a Voigt profile follow…', options: ['The Lorentzian', 'The Gaussian', 'Neither', 'A step'], answer: 0, explanation: 'Slower fall-off.' },
      { question: 'Hole burning occurs in…', options: ['Inhomogeneously broadened media', 'Homogeneously broadened media', 'Vacuum', 'Metals only'], answer: 0, explanation: 'Separate frequency groups.' },
      { question: 'The Lamb dip appears at…', options: ['Line centre', 'The wings', 'Zero frequency', 'Twice ν₀'], answer: 0, explanation: 'Both beams use the v = 0 atoms.' },
      { question: 'Saturation spectroscopy lets one see…', options: ['Features inside the Doppler width', 'Only Doppler widths', 'Nothing new', 'X-rays'], answer: 0, explanation: 'Hänsch et al., 1971.' }
    ]);
  };
})();
