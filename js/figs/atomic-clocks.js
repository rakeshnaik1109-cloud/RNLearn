/* ==========================================================================
   RNLearn — Quantum Sensing | Atomic Clocks, Part 5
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
  var SER_PART = 5;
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
  var ERAS = [{ name: 'Microwave clocks', color: '#2563eb' }, { name: 'Clocks and relativity', color: '#7c3aed' }, { name: 'Optical clocks', color: '#0d9488' }];
  var EVENTS = [
    { year: '1955', icon: '⏱️', era: 0, sec: 3, title: 'A caesium clock that worked', text: 'Louis Essen and Jack Parry run a caesium standard at the National Physical Laboratory in England.' },
    { year: '1967', icon: '📜', era: 0, sec: 3, title: 'The atomic second', text: 'The second is redefined as 9,192,631,770 periods of the caesium-133 hyperfine transition.' },
    { year: '1971', icon: '✈️', era: 1, sec: 7, title: 'Clocks on airliners', text: 'Joseph Hafele and Richard Keating fly caesium clocks around the world and test relativity.' },
    { year: '1989', icon: '⛲', era: 0, sec: 4, title: 'The atomic fountain', text: 'Laser-cooled atoms are tossed upwards, giving waits of a fraction of a second.' },
    { year: '2005', icon: '🥚', era: 2, sec: 5, title: 'An optical lattice clock', text: 'Masao Takamoto and colleagues hold strontium atoms in a lattice of light that does not shift the clock.' },
    { year: '2010', icon: '📏', era: 1, sec: 7, title: 'A foot of height', text: 'Chin-Wen Chou and colleagues see time run faster when a clock is raised by a third of a metre.' },
    { year: '2022', icon: '🔬', era: 1, sec: 7, title: 'A millimetre of height', text: 'Tobias Bothwell and colleagues see the redshift across a cloud of atoms about a millimetre tall.' }
  ];
  FIG['fig-qs5-timeline'] = function (figEl) {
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

  /* Figure: how good is a clock */
  FIG['fig-qs5-good'] = function (figEl) { mk(figEl, function (q) {
    var y = -16, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'qs5-y', 'Fractional error, as log₁₀', -19, -1, 0.5, y, '', function (x) { y = x; draw(); });
    var out = readout(q), M = [[-2, 'Early mechanical clock', AMBER], [-4, 'Good pendulum clock', AMBER], [-5.5, 'Quartz watch', AMBER], [-13, 'Caesium beam clock', BLUE], [-15.7, 'Caesium fountain', BLUE], [-18, 'Best optical clocks', TEAL]];
    function draw() {
      var c = C(), A = newSVG(w, q, 250, 'Fractional error of six kinds of clock on a logarithmic scale'), svg = A.svg, fs = A.fs, W = A.W, o = { L: W < 560 ? 118 : 190, R: W - 24, T: 12, B: 206, x0: -1, x1: -19, y0: 0, y1: 6 }, X = function (v) { return o.L + (v + 1) / -18 * (o.R - o.L); };
      [-3, -6, -9, -12, -15, -18].forEach(function (t) { el('line', { x1: X(t), y1: o.T, x2: X(t), y2: o.B, stroke: c.border, 'stroke-dasharray': '3 3' }, svg); txt(svg, X(t), o.B + 16, '10' + sup(t), { size: fs(9.5), fill: c.muted }); }); txt(svg, (o.L + o.R) / 2, o.B + 34, 'fractional error (better to the right)', { size: fs(10), fill: c.ink2 });
      M.forEach(function (m, i) { var yy = o.T + 16 + i * 31; txt(svg, o.L - 8, yy + 4, m[1], { anchor: 'end', size: fs(W < 560 ? 8.5 : 10), fill: c.ink2 }); el('rect', { x: X(-1), y: yy - 8, width: X(m[0]) - X(-1), height: 16, rx: 3, fill: m[2], 'fill-opacity': 0.65 }, svg); });
      el('line', { x1: X(y), y1: o.T, x2: X(y), y2: o.B, stroke: RED, 'stroke-width': 2 }, svg);
      var s = Math.pow(10, -y), yr = s / YEAR;
      out.innerHTML = 'A clock with a fractional error of <strong>10<sup>' + String(y).replace('-', '−') + '</sup></strong> gains or loses a second in about <strong>' + (yr > 1e3 ? sci(yr, 2) + ' years' : duration(s)) + '</strong>. ' + (yr > 1.38e10 ? 'That is longer than the universe has existed (1.4 × 10¹⁰ years).' : yr > 1e6 ? 'That is longer than our species has existed.' : yr > 70 ? 'That is longer than a human lifetime.' : 'You would notice this in everyday life.') + ' Such numbers are not about being punctual. They mean that anything which changes the rate of time or of the atom by a tiny fraction becomes visible.' + NOTE + 'Bars show rough orders of magnitude for each type of clock.</span>';
    }
    live(draw);
  }); };

  /* Figure: the fountain */
  FIG['fig-qs5-fount'] = function (figEl) { mk(figEl, function (q) {
    var h = 0.3, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'qs5-h', 'Height above the microwave cavity', 0.02, 2, 0.02, h, 'm', function (x) { h = x; draw(); });
    var out = readout(q), g = 9.81;
    function draw() {
      var T = 2 * Math.sqrt(2 * h / g), v = g * T / 2, lw = 1 / (2 * T), c = C(), pn = panes(q, 2, 240, [1, 1.3]), A = newSVG(w, q, pn.H, 'Height of the atoms against time, and fringe width against launch height'), svg = A.svg, fs = A.fs;
      var o = ext(pn.P[0], { x0: -0.15, x1: 1.45, y0: -0.3, y1: 2.1, xl: 'time (s)', yl: 'height (m)', xt: niceTicks(0, 1.4, 5) }), ax = axes(svg, c, fs, ext(o, { yt: niceTicks(0, 2, 4) })), t1 = (v + Math.sqrt(v * v + 2 * g * 0.25)) / g, t0 = (v - Math.sqrt(v * v + 2 * g * 0.25)) / g, P = [], k; for (k = 0; k <= 80; k++) { var t = t0 + (t1 - t0) * k / 80; P.push([ax.X(t), ax.Y(v * t - g * t * t / 2)]); } var G1 = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T); el('rect', { x: o.L, y: ax.Y(0.04), width: o.R - o.L, height: ax.Y(-0.04) - ax.Y(0.04), fill: AMBER, 'fill-opacity': 0.5 }, svg); txt(svg, o.R - 2, ax.Y(0.08) - 2, 'cavity', { anchor: 'end', size: fs(9), fill: AMBER }); polyline(G1, P, { stroke: BLUE, 'stroke-width': 2.4 }); dot(svg, ax.X(0), ax.Y(0), 5, RED, c.surface); dot(svg, ax.X(T), ax.Y(0), 5, RED, c.surface);
      var o2 = ext(pn.P[1], { x0: 0, x1: 2, y0: 0, y1: 4, xl: 'height above cavity (m)', yl: 'fringe width (Hz)' }), a2 = plotAxes(svg, c, fs, o2); fplot(svg, a2, o2, function (x) { return x < 0.002 ? NaN : 1 / (4 * Math.sqrt(2 * x / g)); }, { stroke: TEAL, 'stroke-width': 2.4 }, 600); dot(svg, a2.X(h), a2.Y(Math.min(4, lw)), 5.5, RED, c.surface);
      out.innerHTML = 'Cold atoms tossed upwards at ' + num(v, 1) + ' m/s pass the microwave cavity on the way up and again on the way down (red dots), <strong>' + num(T, 2) + ' s</strong> apart. Those are Ramsey’s two pulses. The central fringe is <strong>' + num(lw, 2) + ' Hz</strong> wide on a transition of 9.19 billion hertz. Doubling the wait takes four times the height, so ordinary fountains stop at about a metre' + (h > 1.2 ? '; this one would be unusually tall' : '') + '. To go further, clocks have been built for free fall in orbit.' + NOTE + 'T = 2√(2h/g); fringe width 1/(2T).</span>';
    }
    live(draw);
  }); };

  /* Figure: stability */
  FIG['fig-qs5-allan'] = function (figEl) { mk(figEl, function (q) {
    var lt = 3, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'qs5-a', 'Averaging time, as log₁₀ seconds', 0, 6, 0.5, lt, '', function (x) { lt = x; draw(); });
    var out = readout(q), S = [[AMBER, 'quartz oscillator', function (t) { return Math.sqrt(1e-24 + 1e-28 * t); }], [BLUE, 'caesium fountain', function (t) { return Math.sqrt(1e-26 / t + 4e-34); }], [TEAL, 'optical lattice clock', function (t) { return Math.sqrt(1e-32 / t + 1e-36); }]];
    function draw() {
      var c = C(), A = newSVG(w, q, 260, 'Fractional instability against averaging time for three clocks'), svg = A.svg, fs = A.fs, o = wide({ L: 58, R: A.W - 14, T: 14, B: 216, x0: 0, x1: 6, y0: -19, y1: -10, xl: 'averaging time (s)', yl: 'fractional instability', xt: logT(0, 6), yt: logT(-18, -10, 2) }, A.W), ax = plotAxes(svg, c, fs, o), t = Math.pow(10, lt);
      S.forEach(function (s) { fplot(svg, ax, o, function (x) { return Math.log10(s[2](Math.pow(10, x))); }, { stroke: s[0], 'stroke-width': 2.6 }); dot(svg, ax.X(lt), ax.Y(Math.log10(s[2](t))), 5, s[0], c.surface); }); vline(svg, ax, o, lt, c.muted); S.forEach(function (s) { txt(svg, ax.X(1.1), ax.Y(Math.log10(s[2](10))) - 9, s[1], { anchor: 'start', size: fs(9.5), fill: s[0], weight: 600 }); });
      out.innerHTML = 'After <strong>' + duration(t) + '</strong> of averaging, the scatter between readings is about ' + sci(S[0][2](t), 2) + ' for the quartz oscillator, <strong>' + sci(S[1][2](t), 2) + '</strong> for the fountain and <strong>' + sci(S[2][2](t), 2) + '</strong> for the optical clock. The atomic clocks improve as 1/√time until they reach a floor. Quartz is steady over a second but wanders, which is why clocks combine a quiet oscillator with atoms that correct it. To reach 10⁻¹⁶ this fountain needs over ten days, and this optical clock about a second.' + NOTE + 'Illustrative models: fountain 10⁻¹³/√τ, optical clock 10⁻¹⁶/√τ. The quantity plotted is the Allan deviation.</span>';
    }
    live(draw);
  }); };

  /* Figure: height and time */
  FIG['fig-qs5-height'] = function (figEl) { mk(figEl, function (q) {
    var lh = 0, ls = -18, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'qs5-g', 'Height difference, as log₁₀ metres', -3, 4, 0.25, lh, '', function (x) { lh = x; draw(); }); sld(ctr, 'qs5-u', 'Clock uncertainty, as log₁₀', -19, -13, 0.5, ls, '', function (x) { ls = x; draw(); });
    var out = readout(q), k = 9.81 / (2.998e8 * 2.998e8);
    function draw() {
      var h = Math.pow(10, lh), y = k * h, u = Math.pow(10, ls), hm = u / k, c = C(), A = newSVG(w, q, 260, 'Fractional change in clock rate against height difference'), svg = A.svg, fs = A.fs, o = wide({ L: 58, R: A.W - 14, T: 14, B: 216, x0: -3, x1: 4, y0: -20, y1: -11, xl: 'height difference', yl: 'change in rate', xt: [[-3, '1 mm'], [-2, '1 cm'], [0, '1 m'], [2, '100 m'], [4, '10 km']], yt: logT(-20, -12, 2) }, A.W), ax = axes(svg, c, fs, o);
      el('rect', { x: o.L, y: ax.Y(ls), width: o.R - o.L, height: o.B - ax.Y(ls), fill: c.muted, 'fill-opacity': 0.13 }, svg); txt(svg, o.R - 6, o.B - 8, 'hidden below the clock’s uncertainty', { anchor: 'end', size: fs(9), fill: c.muted }); fplot(svg, ax, o, function (x) { return Math.log10(k) + x; }, { stroke: PURPLE, 'stroke-width': 2.6 }); dot(svg, ax.X(lh), ax.Y(Math.log10(y)), 6, RED, c.surface);
      [[Math.log10(0.33), '2010'], [-3, '2022']].forEach(function (m) { txt(svg, ax.X(m[0]) + (m[0] < -2.9 ? 16 : 0), ax.Y(Math.log10(k) + m[0]) - 12, m[1], { size: fs(9), fill: c.ink2 }); });
      out.innerHTML = 'Raise one of two identical clocks by <strong>' + (h < 1 ? p2(h * 100) + ' cm' : p2(h) + ' m') + '</strong> and it runs faster by <strong>' + sci(y, 2) + '</strong>: ' + (y * YEAR < 1e-6 ? sci(y * YEAR * 1e9, 2) + ' nanoseconds' : sci(y * YEAR * 1e6, 2) + ' microseconds') + ' a year. With an uncertainty of 10<sup>' + String(ls).replace('-', '−') + '</sup> a clock can detect a height difference of about <strong>' + (hm < 0.01 ? p2(hm * 1000) + ' mm' : hm < 1 ? p2(hm * 100) + ' cm' : hm < 1000 ? p2(hm) + ' m' : p2(hm / 1000) + ' km') + '</strong>, so this one is ' + (y > u ? '<strong>visible</strong>.' : '<strong>not visible</strong>.') + ' A good enough clock is a height gauge.' + NOTE + 'Near the ground the rate changes by gh/c², or 1.1 × 10⁻¹⁶ per metre.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-qs5'] = function (figEl) { quiz(figEl, [
    ['In an atomic clock, the atoms…', 'Check and correct an oscillator', 'Swing like a pendulum', 'Emit audible ticks', 'Decay radioactively', 'The oscillator does the ticking.'],
    ['The second is defined using…', 'A microwave transition in caesium-133', 'The length of the day', 'A quartz crystal', 'The decay of carbon-14', '9,192,631,770 periods.'],
    ['A fountain clock throws atoms upwards to…', 'Lengthen the wait between two pulses', 'Warm them up', 'Test their weight', 'Avoid using a cavity', 'They cross the same cavity twice.'],
    ['Four times the height gives…', 'Twice the wait', 'Four times the wait', 'Half the wait', 'Sixteen times the wait', 'T grows as √h.'],
    ['Why are optical clocks better than microwave clocks?', 'They tick about 50,000 times faster, dividing time more finely', 'They use more power', 'They are larger', 'They need no atoms', 'The same linewidth is a smaller fraction.'],
    ['A magic wavelength is one at which…', 'The trapping light shifts both clock states equally', 'Atoms turn invisible', 'The laser needs no power', 'Atoms stop spinning', 'The shift cancels in the difference.'],
    ['Instability differs from inaccuracy in that instability…', 'Measures scatter, not offset from the true value', 'Is always larger', 'Cannot be averaged', 'Applies only to quartz', 'A clock can be steady and wrong.'],
    ['A clock higher up runs…', 'Faster', 'Slower', 'At the same rate', 'Backwards', 'By about 1.1 × 10⁻¹⁶ per metre.'],
    ['Relativistic geodesy means…', 'Measuring height differences by comparing clocks', 'Measuring the Earth’s age', 'Mapping with cameras', 'Timing earthquakes', 'Rate depends on gravitational potential.'],
    ['Satellite navigation must correct for relativity because…', 'Its clocks run at a different rate from clocks on the ground', 'Satellites are cold', 'Radio waves slow down in space', 'The Earth is round', 'Uncorrected, errors would grow by kilometres a day.']
  ]); };
})();
