/* ==========================================================================
   RNLearn — Lasers and Light–Matter Interaction | Gaussian Beams and Transverse Modes, Part 6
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
  var SER_PART = 6;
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
    { name: 'Wave optics', color: '#b45309' },
    { name: 'Laser beams', color: '#2563eb' },
    { name: 'Structured light', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1890', icon: '🌀', era: 0, sec: 7, title: 'Gouy phase', text: 'Louis Georges Gouy discovers that a wave passing through a focus gains an extra phase shift.' },
    { year: '1961', icon: '🔭', era: 1, sec: 3, title: 'Gaussian modes', text: 'Boyd and Gordon show that confocal resonators support modes with Gaussian and Hermite–Gaussian profiles.' },
    { year: '1966', icon: '📘', era: 1, sec: 5, title: 'The ABCD law', text: 'Kogelnik and Li give the rules for propagating Gaussian beams through lenses and resonators.' },
    { year: '1987', icon: '🎯', era: 2, sec: 8, title: 'Bessel beams', text: 'Jim Durnin shows that beams with a Bessel profile can propagate without spreading over long distances.' },
    { year: '1990', icon: '📏', era: 1, sec: 8, title: 'M² beam quality', text: 'Anthony Siegman popularises the M² factor for comparing real beams with an ideal Gaussian.' },
    { year: '1992', icon: '🌪️', era: 2, sec: 8, title: 'Twisted light', text: 'Les Allen and colleagues show that Laguerre–Gaussian beams carry orbital angular momentum.' }
  ];
  FIG['fig-lz6-timeline'] = function (figEl) {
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
     Figure: Gaussian beam envelope
     ----------------------------------------------------------------------- */
  FIG['fig-lz6-beam'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var w0 = 0.5, lam = 633;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lz6-bm-w', label: 'Waist radius w₀', min: 0.1, max: 1.5, step: 0.01, value: w0, unit: ' mm', onChange: function (x) { w0 = x; draw(); } });
    FIG.slider(ctr, { id: 'lz6-bm-l', label: 'Wavelength', min: 400, max: 10600, step: 10, value: lam, unit: ' nm', onChange: function (x) { lam = x; draw(); } });
    var out = readout(container);
    function draw() {
      var zR = Math.PI * w0 * w0 / (lam * 1e-6) / 1000, th = lam * 1e-6 / (Math.PI * w0) * 1000, Z = 5, c = C(), A = newSVG(svgWrap, container, 250, 'Gaussian beam radius along the propagation direction with the Rayleigh range marked'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 210, x0: -Z, x1: Z, y0: -6, y1: 6, xl: 'distance from waist z (m)', yl: 'radius (mm)', xt: [[-4, '−4'], [-2, '−2'], [0, '0'], [2, '2'], [4, '4']], yt: [[-5, '−5'], [0, '0'], [5, '5']] }, W), ax = plotAxes(svg, c, fs, o);
      var wz = function (z) { return w0 * Math.sqrt(1 + Math.pow(z / zR, 2)); };
      var up = [], dn = []; for (var z = -Z; z <= Z + 1e-9; z += Z / 150) { up.push([ax.X(z), ax.Y(Math.min(6, wz(z)))]); dn.push([ax.X(z), ax.Y(Math.max(-6, -wz(z)))]); }
      el('polygon', { points: up.concat(dn.reverse()).map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: RED, 'fill-opacity': 0.15 }, svg);
      polyline(svg, up, { stroke: RED, 'stroke-width': 2 }); polyline(svg, dn, { stroke: RED, 'stroke-width': 2 });
      fplot(svg, ax, o, function (z) { return th * z; }, { stroke: c.muted, 'stroke-dasharray': '4 3', 'stroke-width': 1 }, 50); fplot(svg, ax, o, function (z) { return -th * z; }, { stroke: c.muted, 'stroke-dasharray': '4 3', 'stroke-width': 1 }, 50);
      if (zR < Z) [-zR, zR].forEach(function (zz) { el('line', { x1: ax.X(zz), y1: ax.Y(-6), x2: ax.X(zz), y2: ax.Y(6), stroke: AMBER, 'stroke-dasharray': '3 3' }, svg); }); if (zR < Z) txt(svg, ax.X(zR) + 4, o.T + 12, 'z_R', { size: fs(10), fill: AMBER, anchor: 'start', weight: 700 });
      for (var k = -4; k <= 4; k++) { var zz = k * Z / 4.5; if (Math.abs(zz) < 0.05) { el('line', { x1: ax.X(0), y1: ax.Y(-wz(0)), x2: ax.X(0), y2: ax.Y(wz(0)), stroke: BLUE, 'stroke-width': 1.2 }, svg); continue; } var Rc = zz * (1 + Math.pow(zR / zz, 2)), h = Math.min(5.8, wz(zz)), P = []; for (var y = -h; y <= h + 1e-9; y += h / 10) { var sag = (y * y) / (2 * Rc * 1000) * 1000 * 0.15; P.push([ax.X(zz + sag), ax.Y(y)]); } polyline(svg, P, { stroke: BLUE, 'stroke-width': 1.2, 'stroke-opacity': 0.7 }); }
      out.innerHTML = 'The fundamental mode of a laser is a <strong>Gaussian beam</strong>: its intensity falls as exp(−2r²/w²) across the beam, and its radius w(z) = w₀√(1 + (z/z<sub>R</sub>)²) is smallest at the <strong>waist</strong>. The <strong>Rayleigh range</strong> z<sub>R</sub> = πw₀²/λ = <strong>' + (zR < 1 ? num(zR * 100, 1) + ' cm' : num(zR, 2) + ' m') + '</strong> is the distance over which the area doubles; well beyond it the beam spreads at the far-field half-angle θ = λ/(πw₀) = <strong>' + num(th, 3) + ' mrad</strong> (dashed). Blue lines are wavefronts: flat at the waist, most curved at z<sub>R</sub>, and spherical far away. A wider waist spreads less; a longer wavelength, such as the 10.6 µm CO₂ laser, spreads more.' +
        NOTE + 'Wavefront curvature exaggerated for display.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: focusing with a lens and M²
     ----------------------------------------------------------------------- */
  FIG['fig-lz6-focus'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var f = 50, win = 2, M2 = 1, lam = 1.064;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lz6-fc-f', label: 'Lens focal length', min: 10, max: 200, step: 1, value: f, unit: ' mm', onChange: function (x) { f = x; draw(); } });
    FIG.slider(ctr, { id: 'lz6-fc-w', label: 'Input beam radius', min: 0.5, max: 5, step: 0.1, value: win, unit: ' mm', onChange: function (x) { win = x; draw(); } });
    FIG.slider(ctr, { id: 'lz6-fc-m', label: 'Beam quality M²', min: 1, max: 20, step: 0.1, value: M2, unit: '', onChange: function (x) { M2 = x; draw(); } });
    var out = readout(container);
    function draw() {
      var wf = M2 * lam * 1e-3 * f / (Math.PI * win), zRf = Math.PI * wf * wf / (M2 * lam * 1e-3), c = C(), A = newSVG(svgWrap, container, 250, 'A collimated beam focused by a lens to a small spot'), svg = A.svg, fs = A.fs, W = A.W;
      var x0 = 30, x1 = W - 20, lx = x0 + (x1 - x0) * 0.25, fx = lx + (x1 - x0) * 0.5, yc = 120, sc = 90 / 5;
      var zscale = (fx - lx) / f, P1 = [], P2 = [];
      for (var x = x0; x <= x1; x += 2) { var w; if (x < lx) w = win; else { var z = (x - fx) / zscale; w = Math.sqrt(wf * wf * (1 + Math.pow(z / zRf, 2))); w = Math.min(w, win * Math.abs((x - fx) / (fx - lx)) + wf); } P1.push([x, yc - w * sc]); P2.push([x, yc + w * sc]); }
      el('polygon', { points: P1.concat(P2.slice().reverse()).map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: RED, 'fill-opacity': 0.2 }, svg);
      polyline(svg, P1, { stroke: RED, 'stroke-width': 1.6 }); polyline(svg, P2, { stroke: RED, 'stroke-width': 1.6 });
      el('ellipse', { cx: lx, cy: yc, rx: 7, ry: 100, fill: BLUE, 'fill-opacity': 0.25, stroke: BLUE }, svg);
      el('line', { x1: fx, y1: yc - 110, x2: fx, y2: yc + 110, stroke: c.faint, 'stroke-dasharray': '3 3' }, svg); txt(svg, fx, yc + 122, 'focus', { size: fs(9), fill: c.muted });
      txt(svg, lx, yc + 122, 'lens', { size: fs(9), fill: BLUE });
      out.innerHTML = 'A lens of focal length f focuses a beam of radius w to a spot of radius w<sub>f</sub> ≈ M²λf/(πw). Here, at 1064 nm, the spot radius is <strong>' + (wf < 1e-3 ? num(wf * 1e6, 0) + ' nm' : num(wf * 1000, 1) + ' µm') + '</strong> and the depth of focus (twice the Rayleigh range) is ' + num(2 * zRf * 1000, 0) + ' µm. Tight focusing needs a short focal length and a <strong>wide</strong> input beam, the opposite of intuition. The factor <strong>M²</strong> measures beam quality: 1 for a perfect Gaussian, larger for multimode or distorted beams, which focus to spots M² times bigger. At M² = ' + num(M2, 1) + ' the intensity at focus is ' + (M2 > 1 ? num(M2 * M2, 0) + ' times lower than for an ideal beam.' : 'as high as possible.') +
        NOTE + 'Beam radius drawn to scale vertically; distances along the axis compressed.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Hermite–Gaussian and Laguerre–Gaussian modes
     ----------------------------------------------------------------------- */
  FIG['fig-lz6-hg'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var m = 1, n = 0, lg = false;
    var svgWrap = div('', container);
    var act = buttons(container, ['Hermite–Gaussian TEMₘₙ', 'Laguerre–Gaussian (twisted)'], function (q) { lg = q === 1; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lz6-hg-m', label: 'Index m (or p)', min: 0, max: 4, step: 1, value: m, unit: '', onChange: function (x) { m = x; draw(); } });
    FIG.slider(ctr, { id: 'lz6-hg-n', label: 'Index n (or ℓ)', min: 0, max: 4, step: 1, value: n, unit: '', onChange: function (x) { n = x; draw(); } });
    var out = readout(container);
    function H(k, x) { if (k === 0) return 1; if (k === 1) return 2 * x; var a = 1, b = 2 * x; for (var i = 2; i <= k; i++) { var cc = 2 * x * b - 2 * (i - 1) * a; a = b; b = cc; } return b; }
    function Lg(p, l, x) { if (p === 0) return 1; if (p === 1) return 1 + l - x; var a = 1, b = 1 + l - x; for (var i = 2; i <= p; i++) { var cc = ((2 * i - 1 + l - x) * b - (i - 1 + l) * a) / i; a = b; b = cc; } return b; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 260, 'Intensity pattern of a higher-order laser mode'), svg = A.svg, fs = A.fs, W = A.W;
      var N = 64, sz = 240, cs = sz / N, x0 = (W - sz) / 2, vals = [], mx = 0, R = 3.2;
      for (var j = 0; j < N; j++) for (var i = 0; i < N; i++) { var x = (i + 0.5) / N * 2 * R - R, y = (j + 0.5) / N * 2 * R - R, v; if (!lg) { v = Math.pow(H(m, Math.SQRT2 * x) * H(n, Math.SQRT2 * y), 2) * Math.exp(-2 * (x * x + y * y)); } else { var r2 = 2 * (x * x + y * y); v = Math.pow(r2, n) * Math.pow(Lg(m, n, r2), 2) * Math.exp(-r2); } vals.push(v); mx = Math.max(mx, v); }
      for (j = 0; j < N; j++) for (i = 0; i < N; i++) { var a = vals[j * N + i] / mx; if (a < 0.01) continue; el('rect', { x: x0 + i * cs, y: 8 + j * cs, width: cs + 0.4, height: cs + 0.4, fill: 'rgb(' + Math.round(255 * Math.min(1, a * 1.6)) + ',' + Math.round(255 * Math.max(0, a - 0.45) * 1.4) + ',' + Math.round(60 * a) + ')' }, svg); }
      el('rect', { x: x0, y: 8, width: sz, height: sz, fill: 'none', stroke: c.border }, svg);
      txt(svg, x0 + sz / 2, 256, lg ? 'LG with p = ' + m + ', ℓ = ' + n : 'TEM' + m + n, { size: fs(10), fill: c.ink2, weight: 700 });
      out.innerHTML = (lg ? 'In cylindrical coordinates the modes are <strong>Laguerre–Gaussian</strong>: p + 1 rings and a phase that winds ℓ times around the axis, so the wavefront is a helix and the centre is dark for ℓ ≠ 0. Les Allen and colleagues showed in 1992 that such beams carry <strong>orbital angular momentum</strong> ℓħ per photon, enough to spin trapped particles.' : 'Besides the Gaussian, a stable resonator supports <strong>Hermite–Gaussian</strong> modes TEM<sub>mn</sub>, with m nodal lines in one direction and n in the other. They share the Gaussian’s spreading law but are wider, and their frequencies differ slightly from TEM₀₀ because of the Gouy phase. Lasers often run in several at once, giving lumpy beams; an aperture inside the cavity suppresses the wider ones.') + ' Order m + n (or 2p + ℓ) = ' + (lg ? 2 * m + n : m + n) + '.' +
        NOTE + 'Intensity at the waist, normalised to its maximum.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the Gouy phase
     ----------------------------------------------------------------------- */
  FIG['fig-lz6-gouy'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var ord = 0, L = 1.5;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lz6-gy-o', label: 'Mode order m + n', min: 0, max: 4, step: 1, value: ord, unit: '', onChange: function (x) { ord = x; draw(); } });
    FIG.slider(ctr, { id: 'lz6-gy-l', label: 'Half-length of a symmetric cavity (in z_R)', min: 0.2, max: 4, step: 0.05, value: L, unit: '', onChange: function (x) { L = x; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 240, 'Extra phase accumulated through a focus against distance'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 200, x0: -5, x1: 5, y0: -2.6 * (ord + 1) / 1.6 - 0.2, y1: 2.6 * (ord + 1) / 1.6 + 0.2, xl: 'z / z_R', yl: 'Gouy phase (rad)', xt: [[-4, '−4'], [-2, '−2'], [0, '0'], [2, '2'], [4, '4']], yt: [[0, '0']] }, W), ax = plotAxes(svg, c, fs, o);
      el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.border }, svg);
      for (var k = 0; k <= 4; k++) fplot(svg, ax, o, function (z) { return (k + 1) * Math.atan(z); }, { stroke: k === ord ? PURPLE : c.faint, 'stroke-width': k === ord ? 2.8 : 1 }, 200);
      [-L, L].forEach(function (z) { el('line', { x1: ax.X(z), y1: o.T, x2: ax.X(z), y2: o.B, stroke: AMBER, 'stroke-dasharray': '4 3' }, svg); });
      txt(svg, ax.X(L) + 4, o.T + 12, 'mirror', { size: fs(9), fill: AMBER, anchor: 'start' });
      var dphi = 2 * Math.atan(L), frac = dphi / Math.PI;
      out.innerHTML = 'A Gaussian beam passing through its focus picks up an extra phase relative to a plane wave, the <strong>Gouy phase</strong> arctan(z/z<sub>R</sub>), totalling π from far before to far after the focus. Louis Georges Gouy found it in 1890. Higher modes accumulate (m + n + 1) times as much. Between mirrors at ±' + num(L, 2) + ' z<sub>R</sub>, a one-way trip adds ' + num(dphi, 2) + ' rad for TEM₀₀, so transverse modes of successive order are shifted in frequency by ' + num(frac, 2) + ' of the free spectral range. In a confocal cavity (mirrors at ±z<sub>R</sub>) this is exactly ½, and modes overlap; this is why cavity geometry decides whether transverse modes can be separated.' +
        NOTE + 'Gouy phase of Hermite–Gaussian modes, (m + n + 1) arctan(z/z_R).</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-lz6'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The Rayleigh range is…', options: ['πw₀²/λ', 'λ/πw₀', 'w₀/λ', '2w₀'], answer: 0, explanation: 'Area doubles.' },
      { question: 'Far-field divergence is…', options: ['λ/(πw₀)', 'πw₀/λ', 'w₀λ', 'Zero'], answer: 0, explanation: 'Diffraction.' },
      { question: 'At the waist the wavefront is…', options: ['Flat', 'Most curved', 'Spherical', 'Conical'], answer: 0, explanation: 'R → ∞.' },
      { question: 'To focus to a smaller spot, use…', options: ['A wider input beam and shorter focal length', 'A narrower beam', 'A longer focal length', 'Higher M²'], answer: 0, explanation: 'w_f ≈ λf/πw.' },
      { question: 'M² of an ideal Gaussian is…', options: ['1', '0', '2', '∞'], answer: 0, explanation: 'Beam quality.' },
      { question: 'TEM₁₀ has…', options: ['One nodal line', 'No nodes', 'A ring', 'Two rings'], answer: 0, explanation: 'Hermite–Gaussian.' },
      { question: 'Laguerre–Gaussian beams with ℓ ≠ 0 carry…', options: ['Orbital angular momentum', 'Charge', 'Mass', 'No energy'], answer: 0, explanation: 'Allen et al., 1992.' },
      { question: 'The Gouy phase through a full focus totals…', options: ['π', '2π', 'π/2', '0'], answer: 0, explanation: 'arctan from −∞ to ∞.' },
      { question: 'Higher-order modes have frequencies…', options: ['Shifted by the Gouy phase', 'Identical to TEM₀₀', 'Doubled', 'Random'], answer: 0, explanation: '(m+n+1) factor.' },
      { question: 'Bessel beams are notable for…', options: ['Little spreading over long distances', 'Infinite power', 'No central spot', 'Being incoherent'], answer: 0, explanation: 'Durnin, 1987.' }
    ]);
  };
})();
