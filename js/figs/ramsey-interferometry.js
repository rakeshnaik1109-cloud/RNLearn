/* ==========================================================================
   RNLearn — Quantum Sensing | Ramsey Interferometry, Part 3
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
  /* Quantum Sensing shared helpers */
  function vleg(svg, items, x, y, fs, col) { items.forEach(function (q, i) { var yy = y + i * 16; el('line', { x1: x, y1: yy, x2: x + 18, y2: yy, stroke: q[0], 'stroke-width': 2.4, 'stroke-dasharray': q[2] || 'none' }, svg); txt(svg, x + 24, yy + 4, q[1], { size: fs(9), fill: col, anchor: 'start' }); }); }
  function wide(o, W, pw, l) { if (W > 700) { pw = pw || 640; o.L = (W - pw) / 2 + (l || 50); o.R = o.L + pw - (l || 50) - 14; } return o; }
  function pct(x, d) { return (100 * x).toFixed(d === undefined ? 1 : d) + '%'; }
  function npdf(x, m, s) { return Math.exp(-0.5 * (x - m) * (x - m) / (s * s)) / (s * Math.sqrt(2 * Math.PI)); }
  function polyline(svg, pts, attrs) { var a = attrs || {}; a.points = pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '); a.fill = a.fill || 'none'; return el('polyline', a, svg); }
  function mk(figEl, fn) { var q = figEl.querySelector('.fig-container'); if (!q) return; q.innerHTML = ''; fn(q); }
  function live(draw) { draw(); onResize(draw); onTheme(draw); }
  function sld(ctr, id, label, mn, mx, st, v, unit, cb) { FIG.slider(ctr, { id: id, label: label, min: mn, max: mx, step: st, value: v, unit: unit, onChange: cb }); }
  // n plot panes of height h, side by side, or stacked on narrow screens: {H, P: [{L,R,T,B}]}
  function panes(q, n, h, wts) { var W = Math.max(300, Math.round(q.clientWidth || 700)), st = W < 560, P = [], i, x = 0, s = 0; for (i = 0; i < n; i++) s += wts ? wts[i] : 1; for (i = 0; i < n; i++) { if (st) P.push({ L: 52, R: W - 14, T: 18 + i * h, B: (i + 1) * h - 44, x: 0, y: i * h, w: W, h: h }); else { var w = W * (wts ? wts[i] : 1) / s; P.push({ L: x + 54, R: x + w - 14, T: 18, B: h - 44, x: x, y: 0, w: w, h: h }); x += w; } } return { H: st ? n * h : h, P: P, st: st }; }
  function ext(a, b) { var o = {}, k; for (k in a) o[k] = a[k]; for (k in b) o[k] = b[k]; return o; }
  function dot(svg, x, y, r, col, st) { return el('circle', { cx: x, cy: y, r: r, fill: col, stroke: st || 'none', 'stroke-width': 1.5 }, svg); }
  function vline(svg, ax, o, x, col) { el('line', { x1: ax.X(x), y1: o.T, x2: ax.X(x), y2: o.B, stroke: col, 'stroke-dasharray': '4 3' }, svg); }
  function hline(svg, ax, o, y, col) { el('line', { x1: o.L, y1: ax.Y(y), x2: o.R, y2: ax.Y(y), stroke: col, 'stroke-dasharray': '4 3' }, svg); }
  function logT(a, b, st) { var t = []; for (var k = a; k <= b; k += st || 1) t.push([k, k === 0 ? '1' : k === 1 ? '10' : '10' + sup(k)]); return t; }
  function warm(seed) { var r = rng(seed * 7919 + 104729); for (var k = 0; k < 12; k++) r(); return r; }
  function poisson(m, r) { if (m > 60) return Math.max(0, Math.round(m + Math.sqrt(m) * gauss(r))); var L = Math.exp(-m), k = 0, p = 1; do { k++; p *= r(); } while (p > L); return k - 1; }
  function binom(n, p, r) { if (n > 200 && n * p * (1 - p) > 25) return Math.max(0, Math.min(n, Math.round(n * p + Math.sqrt(n * p * (1 - p)) * gauss(r)))); var k = 0; for (var i = 0; i < n; i++) if (r() < p) k++; return k; }
  function hist(a, lo, hi, nb) { var h = new Array(nb).fill(0); a.forEach(function (v) { var k = Math.floor((v - lo) / (hi - lo) * nb); if (k >= 0 && k < nb) h[k]++; }); return h; }
  function bars(svg, ax, h, lo, hi, scale, col, op) { var n = h.length, d = (hi - lo) / n; h.forEach(function (v, i) { if (v) el('rect', { x: ax.X(lo + i * d) + 0.5, y: ax.Y(v * scale), width: Math.max(0.5, ax.X(lo + d) - ax.X(lo) - 1), height: ax.Y(0) - ax.Y(v * scale), fill: col, 'fill-opacity': op || 0.6 }, svg); }); }
  // Bloch sphere centred at (cx, cy); returns proj([x,y,z]) -> [px, py, depth]
  function blochP(cx, cy, R) { var a = -0.5, b = 0.32; return function (v) { var x = v[0] * Math.cos(a) - v[1] * Math.sin(a), y = v[0] * Math.sin(a) + v[1] * Math.cos(a); return [cx + R * y, cy - R * (v[2] * Math.cos(b) - x * Math.sin(b)), x * Math.cos(b) + v[2] * Math.sin(b)]; }; }
  function bloch(svg, c, fs, cx, cy, R) { var pr = blochP(cx, cy, R); el('circle', { cx: cx, cy: cy, r: R, fill: c.raised, 'fill-opacity': 0.6, stroke: c.border, 'stroke-width': 1.5 }, svg);
    var f = [], k; for (k = 0; k <= 72; k++) { var t = 2 * Math.PI * k / 72; f.push(pr([Math.cos(t), Math.sin(t), 0])); } polyline(svg, f, { stroke: c.faint, 'stroke-dasharray': '3 3' });
    var u = pr([0, 0, 1]), d = pr([0, 0, -1]); el('line', { x1: u[0], y1: u[1], x2: d[0], y2: d[1], stroke: c.faint, 'stroke-dasharray': '3 3' }, svg);
    txt(svg, u[0], u[1] - 7, '|1⟩', { size: fs(11), fill: c.ink2 }); txt(svg, d[0], d[1] + 16, '|0⟩', { size: fs(11), fill: c.ink2 }); return pr; }
  function vec(svg, pr, cx, cy, v, col, w) { var p = pr(v); arrow(svg, cx, cy, p[0], p[1], col, w || 2.6, 8); return p; }
  // quiz: items [question, right, wrong, wrong, wrong, explanation]
  function quiz(figEl, Q) { mk(figEl, function (q) { FIG.quiz(q, Q.map(function (a) { return { question: a[0], options: [a[1], a[2], a[3], a[4]], answer: 0, explanation: a[5] }; })); }); }

  /* Series map */
  var SER_PART = 3;
  var SER_SLUGS = ['what-is-a-quantum-sensor', 'the-qubit-as-a-probe', 'ramsey-interferometry', 'noise-and-coherence', 'atomic-clocks', 'atom-interferometers', 'quantum-magnetometers', 'diamond-nv-centres', 'squeezed-light-and-gravitational-waves', 'the-quantum-limits'];
  var SER_PARTS = [
    ['What Is a Quantum Sensor?', 'Why fragile quantum states make sensitive probes.'],
    ['The Qubit as a Probe', 'The Bloch sphere, pulses, phase and readout.'],
    ['Ramsey Interferometry', 'Two pulses, fringes and turning phase into a measurement.'],
    ['Noise and Coherence', 'Relaxation, dephasing, echoes and dynamical decoupling.'],
    ['Atomic Clocks', 'Caesium fountains, optical lattices and time as a sensor of gravity.'],
    ['Atom Interferometers', 'Matter waves that measure gravity and rotation.'],
    ['Quantum Magnetometers', 'SQUIDs, vapour cells and the magnetic fields of the brain.'],
    ['Diamond NV Centres', 'A single defect as a nanoscale sensor at room temperature.'],
    ['Squeezed Light and Gravitational Waves', 'Getting below shot noise in kilometre-long detectors.'],
    ['The Quantum Limits', 'Fisher information, entanglement and the Heisenberg limit.']
  ];
  var SER_SHORT = ['Sensors', 'Qubit', 'Ramsey', 'Coherence', 'Clocks', 'Atom waves', 'Magnetism', 'NV centres', 'Squeezing', 'Limits'];
  var SER_GROUPS = [[0, '#2563eb', 'Blue: how quantum sensing works (Parts 1–4).'], [4, '#0d9488', 'Teal: atoms as sensors (5–7).'], [7, '#d97706', 'Amber: sensing in solids and with light (8–9).'], [9, '#7c3aed', 'Purple: the ultimate limits (10).']];
  FIG['fig-qs-map'] = function (figEl) {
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
      out.innerHTML = '<strong>Part ' + sel + ': ' + SER_PARTS[sel - 1][0] + (/\?$/.test(SER_PARTS[sel - 1][0]) ? '' : '.') + '</strong> ' + SER_PARTS[sel - 1][1] + link + NOTE + SER_GROUPS.map(function (q) { return q[2]; }).join(' ') + '</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Timeline */
  var ERAS = [{ name: 'Beams and pulses', color: '#2563eb' }, { name: 'Clocks and constants', color: '#0d9488' }, { name: 'Smarter sequences', color: '#7c3aed' }];
  var EVENTS = [
    { year: '1938', icon: '📻', era: 0, sec: 1, title: 'One long field', text: 'Rabi’s molecular-beam method drives the transition along the whole flight path.' },
    { year: '1950', icon: '〰️', era: 0, sec: 3, title: 'Two short fields', text: 'Norman Ramsey drives the atoms only at the start and end of the flight.' },
    { year: '1967', icon: '⏱️', era: 1, sec: 8, title: 'The second redefined', text: 'The second becomes 9,192,631,770 periods of a caesium transition, measured with Ramsey’s method.' },
    { year: '1989', icon: '⛲', era: 1, sec: 8, title: 'An atomic fountain', text: 'Mark Kasevich, Erling Riis, Steven Chu and Ralph DeVoe toss cold sodium atoms upwards to lengthen the wait.' },
    { year: '1989', icon: '🏅', era: 1, sec: 3, title: 'Nobel Prize', text: 'Ramsey shares the Nobel Prize in Physics for the separated-fields method.' },
    { year: '2007', icon: '🔢', era: 2, sec: 6, title: 'Reading digit by digit', text: 'Brendon Higgins and colleagues estimate a phase with adaptive steps, close to the best possible scaling.' },
    { year: '2020', icon: '🧭', era: 1, sec: 8, title: 'Hunting an electric dipole', text: 'The nEDM collaboration uses Ramsey’s method on neutrons to set the tightest limit yet on their electric dipole moment.' }
  ];
  FIG['fig-qs3-timeline'] = function (figEl) {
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
  // Ramsey lineshape: two pulses of length tau (each pi/2 on resonance), dark time T, detuning d (Hz)
  function ramsey(d, tau, T) { var Om = Math.PI / 2 / tau, D = 2 * Math.PI * d, Oe = Math.sqrt(Om * Om + D * D), s = Math.sin(Oe * tau / 2), k = Math.cos(Oe * tau / 2), a = Math.cos(D * T / 2) * k - D / Oe * Math.sin(D * T / 2) * s; return 4 * Om * Om / (Oe * Oe) * s * s * a * a; }

  /* Figure: one pulse or two */
  FIG['fig-qs3-line'] = function (figEl) { mk(figEl, function (q) {
    var T = 10, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'qs3-t', 'Wait between pulses, T', 0, 40, 1, T, 'ms', function (x) { T = x; draw(); });
    var out = readout(q), tau = 0.002;
    function rab(d, t) { var Om = Math.PI / t, D = 2 * Math.PI * d, O = Math.sqrt(Om * Om + D * D), s = Math.sin(O * t / 2); return Om * Om / (O * O) * s * s; }
    function draw() {
      var c = C(), TT = T / 1000, tot = TT + 2 * tau, A = newSVG(w, q, 290, 'Pulse sequences and the resonance lines they give'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 14, T: 62, B: 246, x0: -400, x1: 400, y0: 0, y1: 1, xl: 'detuning (Hz)', yl: 'chance of |1⟩', xt: niceTicks(-400, 400, 4) }, W), sx = function (t) { return o.L + 60 + (o.R - o.L - 70) * t / 0.044; };
      [['one pulse', AMBER, [[0, tot]], 16], ['two pulses', BLUE, [[0, tau], [tau + TT, tot]], 40]].forEach(function (s) { txt(svg, o.L + 52, s[3] + 4, s[0], { anchor: 'end', size: fs(9), fill: c.ink2 }); el('line', { x1: sx(0), y1: s[3] + 7, x2: o.R, y2: s[3] + 7, stroke: c.border }, svg); s[2].forEach(function (p) { el('rect', { x: sx(p[0]), y: s[3] - 7, width: sx(p[1]) - sx(p[0]), height: 14, fill: s[1], 'fill-opacity': 0.8 }, svg); }); });
      var ax = axes(svg, c, fs, ext(o, { yt: niceTicks(0, 1, 4) })); fplot(svg, ax, o, function (x) { return rab(x, tot); }, { stroke: AMBER, 'stroke-width': 2.4 }, 900); fplot(svg, ax, o, function (x) { return ramsey(x, tau, TT); }, { stroke: BLUE, 'stroke-width': 1.9 }, 2400);
      var wr = 0.7987 / tot, x = 0; while (ramsey(x, tau, TT) > 0.5 && x < 400) x += 0.02;
      out.innerHTML = 'Both sequences take the same total time, <strong>' + num(tot * 1000, 0) + ' ms</strong>. One long pulse gives a line <strong>' + p3(wr) + ' Hz</strong> wide at half height. Two short pulses with a wait between give a pattern of <strong>Ramsey fringes</strong> whose central peak is <strong>' + p3(2 * x) + ' Hz</strong> wide' + (T > 0 ? ', ' + num(wr / (2 * x), 1) + ' times sharper' : '') + '. During the wait nothing drives the atom: it simply gains phase. The longer the wait, the finer the fringes, while the width of the whole pattern is set by the short pulses.' + NOTE + 'Exact two-level solutions; each short pulse lasts 2 ms.</span>';
    }
    live(draw);
  }); };

  /* Figure: where to work on the fringe */
  FIG['fig-qs3-slope'] = function (figEl) { mk(figEl, function (q) {
    var ph = 90, Cn = 0.8, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'qs3-p', 'Working phase', 5, 175, 5, ph, '°', function (x) { ph = x; draw(); }); sld(ctr, 'qs3-c', 'Contrast', 0.1, 1, 0.05, Cn, '', function (x) { Cn = x; draw(); });
    var out = readout(q), N = 1000;
    function P(f) { return 0.5 * (1 + Cn * Math.cos(f)); } function err(f) { var p = P(f); return Math.sqrt(p * (1 - p) / N) / (0.5 * Cn * Math.abs(Math.sin(f))); }
    function draw() {
      var c = C(), pn = panes(q, 2, 230), A = newSVG(w, q, pn.H, 'A Ramsey fringe with its noise and the phase error at each working point'), svg = A.svg, fs = A.fs, f = rad(ph), tk = [[0, '0'], [90, '90°'], [180, '180°'], [270, '270°'], [360, '360°']];
      var o = ext(pn.P[0], { x0: 0, x1: 360, y0: 0, y1: 1, xl: 'phase', yl: 'fraction in |1⟩', xt: tk }), ax = plotAxes(svg, c, fs, o), r = warm(5), k; for (k = 0; k < 90; k++) { var x = 4 * k + 2, p = P(rad(x)); dot(svg, ax.X(x), ax.Y(p + Math.sqrt(p * (1 - p) / 60) * gauss(r)), 1.8, c.faint); } fplot(svg, ax, o, function (x) { return P(rad(x)); }, { stroke: BLUE, 'stroke-width': 2.4 });
      var sl = -0.5 * Cn * Math.sin(f) * Math.PI / 180; el('line', { x1: ax.X(ph - 35), y1: ax.Y(P(f) - 35 * sl), x2: ax.X(ph + 35), y2: ax.Y(P(f) + 35 * sl), stroke: RED, 'stroke-width': 2 }, svg); dot(svg, ax.X(ph), ax.Y(P(f)), 5, RED, c.surface);
      var top = 0.2, o2 = ext(pn.P[1], { x0: 0, x1: 180, y0: 0, y1: top, xl: 'working phase', yl: 'phase error (rad)', xt: [[0, '0'], [45, '45°'], [90, '90°'], [135, '135°'], [180, '180°']] }), a2 = plotAxes(svg, c, fs, o2); fplot(svg, a2, o2, function (x) { return x < 0.5 || x > 179.5 ? NaN : Math.min(1, err(rad(x))); }, { stroke: PURPLE, 'stroke-width': 2.4 }); hline(svg, a2, o2, 1 / Math.sqrt(N), c.muted); if (err(f) < top) dot(svg, a2.X(ph), a2.Y(err(f)), 5, RED, c.surface);
      out.innerHTML = 'With ' + N + ' atoms at a phase of ' + ph + '° the phase can be read to <strong>' + p2(err(f)) + ' rad</strong>. The dashed line, 1/√N = 0.032, is the best that independent atoms can do. ' + (Cn > 0.99 ? 'With perfect contrast every working point is equally good: near the top the slope is small, but so is the projection noise, and the two cancel exactly.' : 'With contrast below one, the top and bottom of the fringe are poor places to work: the slope vanishes there but the noise does not. The best point is halfway up, at <strong>90°</strong>, where the error is 1/(C√N) = ' + p2(1 / (Cn * Math.sqrt(N))) + ' rad.') + NOTE + 'Projection noise only. Grey dots: simulated readings with 60 atoms each.</span>';
    }
    live(draw);
  }); };

  /* Figure: removing the ambiguity */
  FIG['fig-qs3-multi'] = function (figEl) { mk(figEl, function (q) {
    var K = 3, tr = 37, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'qs3-k', 'Number of wait times used', 1, 6, 1, K, '', function (x) { K = x; draw(); }); sld(ctr, 'qs3-f', 'True frequency offset', -95, 95, 1, tr, 'Hz', function (x) { tr = x; draw(); });
    var out = readout(q), n = 40;
    function draw() {
      var r = warm(3), D = [], i, k, M = 4001, L = new Float64Array(M), mx = -1e99; for (k = 0; k < K; k++) { var T = 0.0025 * Math.pow(2, k); [0, Math.PI / 2].forEach(function (off) { var p = 0.5 * (1 + 0.95 * Math.cos(2 * Math.PI * tr * T - off)); D.push([T, off, binom(n, p, r)]); }); }
      for (i = 0; i < M; i++) { var f = -200 + 400 * i / (M - 1), l = 0; D.forEach(function (d) { var p = 0.5 * (1 + 0.95 * Math.cos(2 * Math.PI * f * d[0] - d[1])); l += d[2] * Math.log(p) + (n - d[2]) * Math.log(1 - p); }); L[i] = l; mx = Math.max(mx, l); }
      var last = D.slice(-2), ml = -1e99, Z = []; for (i = 0; i < M; i++) { f = -200 + 400 * i / (M - 1); l = 0; last.forEach(function (d) { var p = 0.5 * (1 + 0.95 * Math.cos(2 * Math.PI * f * d[0] - d[1])); l += d[2] * Math.log(p) + (n - d[2]) * Math.log(1 - p); }); Z.push(l); ml = Math.max(ml, l); }
      var c = C(), A = newSVG(w, q, 240, 'Likelihood of each frequency from the longest wait alone and from all waits together'), svg = A.svg, fs = A.fs, o = wide({ L: 54, R: A.W - 14, T: 14, B: 196, x0: -200, x1: 200, y0: 0, y1: 1.05, xl: 'frequency offset (Hz)', yl: 'relative likelihood', xt: niceTicks(-200, 200, 4) }, A.W), ax = axes(svg, c, fs, ext(o, { yt: niceTicks(0, 1, 4) })), a = [], b = [], s0 = 0, s1 = 0, s2 = 0;
      for (i = 0; i < M; i++) { f = -200 + 400 * i / (M - 1); var y = Math.exp(L[i] - mx); a.push([ax.X(f), ax.Y(Math.exp(Z[i] - ml))]); b.push([ax.X(f), ax.Y(y)]); if (f > -200 && f < 200) { s0 += y; s1 += y * f; s2 += y * f * f; } } polyline(svg, a, { stroke: c.faint, 'stroke-width': 1.6 }); polyline(svg, b, { stroke: BLUE, 'stroke-width': 2.4 }); vline(svg, ax, o, tr, RED);
      vleg(svg, [[BLUE, 'all waits together'], [c.faint, 'longest wait only'], [RED, 'true value', '4 3']], o.L + 0.125 * (o.R - o.L), o.T + 8, fs, c.ink2); var m = s1 / s0, sd = Math.sqrt(s2 / s0 - m * m), Tm = 2.5 * Math.pow(2, K - 1);
      out.innerHTML = 'The longest wait here is <strong>' + num(Tm, 1) + ' ms</strong>, whose fringes repeat every ' + p3(1000 / Tm) + ' Hz: on its own it leaves ' + (K > 1 ? 'several equally likely answers (grey)' : 'one broad answer in this range') + '. ' + (K > 1 ? 'Shorter waits are less precise but unambiguous, and together they single out one peak: <strong>' + num(m, 1) + ' ± ' + num(sd, 1) + ' Hz</strong>.' : 'The estimate is ' + num(m, 1) + ' ± ' + num(sd, 1) + ' Hz. Add longer waits to sharpen it.') + ' It works like reading a clock: the hour hand says roughly when, the minute hand says exactly.' + NOTE + 'Simulated: waits of 2.5, 5, 10 … ms, two readings a quarter-turn apart, ' + n + ' atoms each.</span>';
    }
    live(draw);
  }); };

  /* Figure: locking an oscillator to the fringe */
  FIG['fig-qs3-lock'] = function (figEl) { mk(figEl, function (q) {
    var g = 0.4, on = 1, w = div('', q), act = buttons(q, ['Lock on', 'Lock off'], function (i) { on = 1 - i; act(i); draw(); }), ctr = div('fig-controls', q); sld(ctr, 'qs3-g', 'Feedback gain', 0.05, 2.2, 0.05, g, '', function (x) { g = x; draw(); });
    var out = readout(q); act(0);
    function draw() {
      var r = warm(11), T = 0.02, N = 400, free = 0, cor = 0, F = [], E = [], k; for (k = 0; k < 300; k++) { free += 0.7 * gauss(r) + 0.08; var e = free - (on ? cor : 0), p = function (o) { return 0.5 * (1 + 0.9 * Math.cos(2 * Math.PI * (e + o) * T)); }, a = binom(N, p(12.5), r) / N, b = binom(N, p(-12.5), r) / N; F.push(free); E.push(e); cor += g * (b - a) / (2 * Math.PI * T * 0.9); }
      var c = C(), Y = 40, A = newSVG(w, q, 240, 'Frequency error of a free-running and a locked oscillator'), svg = A.svg, fs = A.fs, o = wide({ L: 54, R: A.W - 14, T: 14, B: 196, x0: 0, x1: 300, y0: -Y, y1: Y, xl: 'measurement cycle', yl: 'frequency error (Hz)' }, A.W), ax = plotAxes(svg, c, fs, o), gg = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      polyline(gg, F.map(function (v, i) { return [ax.X(i), ax.Y(v)]; }), { stroke: AMBER, 'stroke-width': 1.8, 'stroke-dasharray': on ? '5 3' : 'none' }); if (on) polyline(gg, E.map(function (v, i) { return [ax.X(i), ax.Y(v)]; }), { stroke: BLUE, 'stroke-width': 2 }); vleg(svg, on ? [[AMBER, 'left to itself', '5 3'], [BLUE, 'locked to the atoms']] : [[AMBER, 'left to itself']], o.L + 10, o.T + 8, fs, c.ink2);
      var s = 0; E.slice(100).forEach(function (v) { s += v * v / 200; }); s = Math.sqrt(s);
      out.innerHTML = 'Each cycle probes the atoms on the left and right sides of the central fringe. If the oscillator is on the line, both sides give the same reading; if not, the difference says which way to correct. ' + (on ? 'With a gain of ' + num(g, 2) + ' the locked oscillator stays within <strong>' + p2(s) + ' Hz</strong> (typical error), while left alone it wanders to ' + num(F[299], 0) + ' Hz. ' + (s > 10 ? 'This gain is too high: each correction overshoots and the lock fails.' : g < 0.15 ? 'A low gain follows slow drifts late.' : g > 1.2 ? 'A high gain chases the measurement noise as well as the drift.' : 'This is how an atomic clock turns an ordinary oscillator into a good one.') : 'Without feedback the oscillator wanders to <strong>' + num(F[299], 0) + ' Hz</strong> by the end.') + NOTE + 'Simulated: wait 20 ms, 400 atoms per reading, probing 12.5 Hz either side.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-qs3'] = function (figEl) { quiz(figEl, [
    ['Ramsey’s key idea was to…', 'Replace one long pulse by two short ones with a wait', 'Use a stronger magnet', 'Cool the atoms with lasers', 'Count photons', 'The free time between pulses does the work.'],
    ['The width of the central Ramsey fringe is set mainly by…', 'The wait between the pulses', 'The colour of the laser', 'The number of atoms', 'The strength of the pulses', 'About 1/(2T).'],
    ['Doubling the wait makes the fringe…', 'Half as wide', 'Twice as wide', 'Four times as wide', 'Unchanged', 'Width goes as 1/T.'],
    ['What happens to the probe during the wait?', 'It gains phase undisturbed by the drive', 'It is measured', 'It returns to |0⟩', 'It gains energy from the pulses', 'The drive is off.'],
    ['With imperfect contrast, the best place to work is…', 'Halfway up the fringe', 'At the top', 'At the bottom', 'Anywhere', 'The slope is steepest there.'],
    ['With perfect contrast and only projection noise, the phase error is…', 'The same at every point, 1/√N', 'Zero at the top', 'Infinite at 90°', 'Dependent on colour', 'Slope and noise fall together.'],
    ['Why combine several wait times?', 'To get both a wide range and a fine reading', 'To save atoms', 'To cool the atoms', 'To avoid using pulses', 'Short waits remove the ambiguity of long ones.'],
    ['How does a clock tell which way its oscillator has drifted?', 'By comparing readings on the two sides of the fringe', 'By measuring the peak only', 'By counting atoms', 'It cannot', 'The peak itself is flat.'],
    ['Too high a feedback gain…', 'Overshoots and can make the lock unstable', 'Always improves the lock', 'Stops the atoms', 'Has no effect', 'Each correction is larger than the error.'],
    ['Ramsey’s method is used in…', 'Caesium clocks', 'Mercury thermometers', 'Bicycle speedometers', 'Pendulum clocks', 'The definition of the second relies on it.']
  ]); };
})();
