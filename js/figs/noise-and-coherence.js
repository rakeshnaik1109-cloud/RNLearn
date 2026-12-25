/* ==========================================================================
   RNLearn — Quantum Sensing | Noise and Coherence, Part 4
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
  var SER_PART = 4;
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
  var ERAS = [{ name: 'Magnetic resonance', color: '#2563eb' }, { name: 'Decoupling theory', color: '#7c3aed' }, { name: 'Sensors', color: '#0d9488' }];
  var EVENTS = [
    { year: '1946', icon: '🧲', era: 0, sec: 3, title: 'Two relaxation times', text: 'Felix Bloch introduces separate times for a spin’s energy and its phase to relax.' },
    { year: '1950', icon: '🔊', era: 0, sec: 5, title: 'Spin echoes', text: 'Erwin Hahn finds that spins that have drifted out of step can be brought back.' },
    { year: '1954', icon: '🔁', era: 0, sec: 6, title: 'Trains of echoes', text: 'Herman Carr and Edward Purcell use many pulses to fight the effects of diffusion.' },
    { year: '1998', icon: '📐', era: 1, sec: 6, title: 'Dynamical decoupling', text: 'Lorenza Viola and Seth Lloyd show that fast pulses can shield a qubit from its environment.' },
    { year: '2009', icon: '💎', era: 2, sec: 4, title: 'Purer diamond', text: 'Gopalakrishnan Balasubramanian and colleagues reach millisecond coherence at room temperature by removing carbon-13.' },
    { year: '2010', icon: '⏩', era: 1, sec: 6, title: 'A universal gain', text: 'Gijs de Lange and colleagues extend a diamond spin’s coherence with up to 136 pulses.' },
    { year: '2011', icon: '🎚️', era: 2, sec: 7, title: 'A quantum lock-in', text: 'Shlomi Kotler and colleagues use pulses on a single ion to pick out one signal frequency.' }
  ];
  FIG['fig-qs4-timeline'] = function (figEl) {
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

  /* Figure: dephasing and the echo */
  FIG['fig-qs4-echo'] = function (figEl) { mk(figEl, function (q) {
    var t = 1, on = 1, sl = 0, w = div('', q), act = buttons(q, ['With echo pulse', 'Without echo pulse'], function (i) { on = 1 - i; act(i); draw(); }), ctr = div('fig-controls', q);
    sld(ctr, 'qs4-t', 'Time', 0, 2.5, 0.05, t, '', function (x) { t = x; draw(); }); sld(ctr, 'qs4-s', 'How much the noise changes during the run', 0, 100, 5, sl, '%', function (x) { sl = x; draw(); });
    var out = readout(q), r = warm(2), n = 60, D = [], E = [], i; for (i = 0; i < n; i++) { D.push(3.2 * gauss(r)); E.push(3.2 * gauss(r)); } act(0);
    function ph(i, t) { var a = sl / 100, d2 = D[i] * (1 - a) + E[i] * a; return t <= 1 ? D[i] * t : on ? -D[i] + d2 * (t - 1) : D[i] + d2 * (t - 1); }
    function mean(t) { var x = 0, y = 0; for (var i = 0; i < n; i++) { x += Math.cos(ph(i, t)); y += Math.sin(ph(i, t)); } return [x / n, y / n]; }
    function draw() {
      var c = C(), pn = panes(q, 2, 230, [1, 1.7]), A = newSVG(w, q, pn.H, 'Spins fanning out on the equator and the size of their average over time'), svg = A.svg, fs = A.fs, p = pn.P[0], cx = p.x + p.w / 2, cy = p.y + 104, R = 84, m = mean(t);
      el('circle', { cx: cx, cy: cy, r: R, fill: c.raised, stroke: c.border }, svg); for (i = 0; i < 24; i++) { var f = ph(i, t); el('line', { x1: cx, y1: cy, x2: cx + R * Math.cos(f), y2: cy - R * Math.sin(f), stroke: D[i] > 0 ? RED : BLUE, 'stroke-width': 1.3, 'stroke-opacity': 0.55 }, svg); } arrow(svg, cx, cy, cx + R * m[0], cy - R * m[1], c.ink, 4, 10); txt(svg, cx, p.y + 208, 'equator from above; black: average', { size: fs(9.5), fill: c.muted });
      var o = ext(pn.P[1], { x0: 0, x1: 2.5, y0: 0, y1: 1, xl: 'time', yl: 'size of the average', xt: [[0, '0'], [1, 'τ'], [2, '2τ']] }), ax = plotAxes(svg, c, fs, o); fplot(svg, ax, o, function (x) { var v = mean(x); return Math.sqrt(v[0] * v[0] + v[1] * v[1]); }, { stroke: PURPLE, 'stroke-width': 2.6 }); if (on) { vline(svg, ax, o, 1, AMBER); txt(svg, ax.X(1) + 5, o.T + 10, 'π pulse', { anchor: 'start', size: fs(9), fill: AMBER }); } var z = Math.sqrt(m[0] * m[0] + m[1] * m[1]); dot(svg, ax.X(t), ax.Y(z), 5, RED, c.surface);
      var m2 = mean(2), ec = Math.sqrt(m2[0] * m2[0] + m2[1] * m2[1]);
      out.innerHTML = 'Each spin sits in a slightly different field, so some run ahead (red) and some fall behind (blue). By time τ they have fanned out and the average has almost vanished, though every spin is still perfectly quantum. ' + (on ? 'A π pulse at τ flips the fan over: the leaders are now behind, and since they still run fast, all catch up at 2τ. The <strong>echo</strong> recovers <strong>' + Math.round(100 * ec) + ' %</strong> of the signal' + (sl > 10 ? ', not all of it, because the fields changed after the pulse. An echo undoes only what stays the same.' : '.') : 'Without a pulse the spins just go on spreading and the signal does not return.') + NOTE + 'Simulated: ' + n + ' spins with random fixed offsets (24 drawn).</span>';
    }
    live(draw);
  }); };

  /* Figure: coherence decay curves */
  FIG['fig-qs4-decay'] = function (figEl) { mk(figEl, function (q) {
    var ln = 3, T1 = 2, w = div('', q), ctr = div('fig-controls', q);
    sld(ctr, 'qs4-n', 'Decoupling pulses, as log₂ n', 0, 10, 1, ln, '', function (x) { ln = x; draw(); }); sld(ctr, 'qs4-1', 'Energy relaxation time T₁', 0.2, 10, 0.2, T1, 'ms', function (x) { T1 = x; draw(); });
    var out = readout(q), Ts = 0.003, tc = 1, Te = Math.pow(6 * tc * Ts * Ts, 1 / 3);
    function draw() {
      var n = Math.pow(2, ln), Tn = Te * Math.pow(n, 2 / 3), r1 = function (t) { return Math.exp(-t / (2 * T1)); }, F = [[RED, 'no pulses', function (t) { return Math.exp(-t * t / (Ts * Ts)) * r1(t); }], [AMBER, 'one echo pulse', function (t) { return Math.exp(-Math.pow(t / Te, 3)) * r1(t); }], [BLUE, n + ' pulses', function (t) { return Math.exp(-Math.pow(t / Tn, 3)) * r1(t); }], [null, 'T₁ limit', r1, '5 3']];
      function T(f) { var a = 1e-5, b = 100; for (var k = 0; k < 60; k++) { var m = Math.sqrt(a * b); if (f(m) > Math.exp(-1)) a = m; else b = m; } return a; }
      var c = C(), A = newSVG(w, q, 250, 'Coherence against time on a logarithmic scale for several pulse sequences'), svg = A.svg, fs = A.fs, o = wide({ L: 54, R: A.W - 14, T: 14, B: 206, x0: -3.5, x1: 1.5, y0: 0, y1: 1, xl: 'total time', yl: 'coherence', xt: [[-3, '1 µs'], [-2, '10 µs'], [-1, '0.1 ms'], [0, '1 ms'], [1, '10 ms']] }, A.W), ax = axes(svg, c, fs, ext(o, { yt: niceTicks(0, 1, 4) })); F[3][0] = c.muted;
      F.forEach(function (f) { fplot(svg, ax, o, function (x) { return f[2](Math.pow(10, x)); }, { stroke: f[0], 'stroke-width': 2.4, 'stroke-dasharray': f[3] || 'none' }); }); vleg(svg, F, o.L + 10, ax.Y(0.42), fs, c.ink2);
      out.innerHTML = 'Left alone, this probe keeps its phase for <strong>' + duration(T(F[0][2]) / 1000) + '</strong>. One echo pulse extends that to <strong>' + duration(T(F[1][2]) / 1000) + '</strong>, and ' + n + ' pulse' + (n > 1 ? 's' : '') + ' to <strong>' + duration(T(F[2][2]) / 1000) + '</strong>: for slow noise like this the time grows as n<sup>2/3</sup>. ' + (Tn > 2 * T1 ? 'Now the limit is energy relaxation. No number of pulses can carry coherence beyond <strong>2T₁</strong>.' : 'Pulses can go on helping until the coherence time nears 2T₁.') + NOTE + 'Model: slowly varying (Ornstein–Uhlenbeck) noise, correlation time 1 ms, T₂* = 3 µs, perfect pulses. Times are where coherence falls to 1/e.</span>';
    }
    live(draw);
  }); };

  /* Figure: filter functions */
  FIG['fig-qs4-filter'] = function (figEl) { mk(figEl, function (q) {
    var n = 4, f0 = 20, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'qs4-m', 'Number of π pulses', 0, 16, 1, n, '', function (x) { n = x; draw(); }); sld(ctr, 'qs4-f', 'Signal frequency', 0, 100, 1, f0, 'kHz', function (x) { f0 = x; draw(); });
    var out = readout(q), T = 0.1;
    function resp(f) { var e = [0], j, re = 0, im = 0; for (j = 1; j <= n; j++) e.push((j - 0.5) * T / n); e.push(T); for (j = 0; j < e.length - 1; j++) { var s = j % 2 ? -1 : 1, a = e[j], b = e[j + 1]; if (f < 1e-6) re += s * (b - a); else { var W = 2 * Math.PI * f; re += s * (Math.sin(W * b) - Math.sin(W * a)) / W; im += s * (Math.cos(W * a) - Math.cos(W * b)) / W; } } return Math.sqrt(re * re + im * im) / T; }
    function draw() {
      var c = C(), pn = panes(q, 2, 230), A = newSVG(w, q, pn.H, 'Signal with the flips made by the pulses, and the response at each frequency'), svg = A.svg, fs = A.fs;
      var o = ext(pn.P[0], { x0: 0, x1: 100, y0: -1.2, y1: 1.2, xl: 'time (µs)', yl: 'signal × sign', yt: [[-1, '−1'], [0, '0'], [1, '1']] }), ax = plotAxes(svg, c, fs, o), sg = function (t) { if (!n) return 1; return Math.floor(t / 100 * n + 0.5) % 2 ? -1 : 1; }, sig = function (t) { return Math.cos(2 * Math.PI * f0 * t / 1000); }, j, ar = 0;
      for (j = 0; j < 200; j++) { var t0 = (j + 0.5) / 2, v = sg(t0) * sig(t0); ar += v / 200; el('rect', { x: ax.X(j / 2), y: Math.min(ax.Y(0), ax.Y(v)), width: ax.X(0.5) - ax.X(0) + 0.3, height: Math.abs(ax.Y(v) - ax.Y(0)), fill: v > 0 ? TEAL : RED, 'fill-opacity': 0.45 }, svg); } fplot(svg, ax, o, sig, { stroke: c.ink2, 'stroke-width': 1.4, 'stroke-dasharray': '4 3' }); for (j = 1; j <= n; j++) vline(svg, ax, o, (j - 0.5) * 100 / n, AMBER);
      var o2 = ext(pn.P[1], { x0: 0, x1: 100, y0: 0, y1: 1, xl: 'signal frequency (kHz)', yl: 'response' }), a2 = plotAxes(svg, c, fs, o2); fplot(svg, a2, o2, resp, { stroke: BLUE, 'stroke-width': 2.4 }, 600); dot(svg, a2.X(f0), a2.Y(resp(f0)), 5.5, RED, c.surface);
      out.innerHTML = 'Each π pulse (orange) reverses the way the probe counts phase. ' + (n ? 'With <strong>' + n + ' pulse' + (n > 1 ? 's' : '') + '</strong> in 100 µs, a steady field adds and subtracts equally and cancels, while a signal that reverses in step with the pulses, near <strong>' + num(n / (2 * T), 0) + ' kHz</strong>, adds up all the way.' : 'With no pulses the probe responds best to steady fields and averages fast ones away.') + ' At ' + f0 + ' kHz the response is <strong>' + num(resp(f0), 2) + '</strong> of the maximum. The same filter does two jobs: it blocks noise outside the band, and it tunes the sensor like a radio.' + NOTE + 'Response = size of the Fourier transform of the ±1 pattern, for the best signal phase. Teal adds to the phase and red subtracts, for a signal that peaks at time zero.</span>';
    }
    live(draw);
  }); };

  /* Figure: best sensing time */
  FIG['fig-qs4-best'] = function (figEl) { mk(figEl, function (q) {
    var p = 1, T = 0.2, w = div('', q), act = buttons(q, ['Fast noise (p = 1)', 'Static spread (p = 2)', 'Slow noise with echo (p = 3)'], function (i) { p = i + 1; act(i); draw(); }), ctr = div('fig-controls', q); sld(ctr, 'qs4-w', 'Sensing time, in units of T₂', 0.05, 2, 0.05, T, '', function (x) { T = x; draw(); });
    var out = readout(q); act(0); function eta(t) { return Math.exp(Math.pow(t, p)) / Math.sqrt(t); }
    function draw() {
      var b = Math.pow(1 / (2 * p), 1 / p), e0 = eta(b), c = C(), A = newSVG(w, q, 240, 'Uncertainty after a fixed total time against sensing time'), svg = A.svg, fs = A.fs, o = wide({ L: 54, R: A.W - 14, T: 14, B: 196, x0: 0, x1: 2, y0: 0, y1: 6, xl: 'sensing time per shot / T₂', yl: 'uncertainty (best = 1)' }, A.W), ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, function (x) { return x < 0.004 ? NaN : eta(x) / e0; }, { stroke: PURPLE, 'stroke-width': 2.6 }); vline(svg, ax, o, b, TEAL); txt(svg, ax.X(b) + 6, o.T + 12, 'best', { anchor: 'start', size: fs(9.5), fill: TEAL }); if (eta(T) / e0 < 6) dot(svg, ax.X(T), ax.Y(eta(T) / e0), 5.5, RED, c.surface);
      out.innerHTML = 'With a fixed total time, should you take many short shots or a few long ones? Short shots gain little phase; long ones lose contrast. For this kind of decay the best sensing time is <strong>' + num(b, 2) + ' T₂</strong>. At ' + num(T, 2) + ' T₂ the uncertainty is <strong>' + (eta(T) / e0 > 100 ? 'more than 100' : num(eta(T) / e0, 2)) + ' times</strong> the best possible. The curve is flat near its minimum, so being a little off costs almost nothing, but waiting for 2T₂ makes the result ' + (p === 1 ? '2.2' : p === 2 ? '21' : 'over 1000') + ' times worse.' + NOTE + 'Uncertainty ∝ exp[(T/T₂)<sup>p</sup>]/√T; preparation and readout times ignored.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-qs4'] = function (figEl) { quiz(figEl, [
    ['T₁ describes…', 'How fast a probe loses energy to its surroundings', 'How fast it loses phase', 'The length of a pulse', 'The time between shots', 'Phase loss is T₂.'],
    ['T₂ can never be longer than…', '2T₁', 'T₁/2', 'T₂*', 'One second', 'Energy relaxation also destroys phase.'],
    ['Dephasing of a group of spins happens because…', 'Each sees a slightly different field', 'They lose energy at once', 'They stop being quantum', 'They collide with light', 'They fall out of step.'],
    ['A spin echo works by…', 'Flipping the spins so the fast ones end up behind', 'Cooling the sample', 'Raising the field', 'Removing slow spins', 'They then catch up at time 2τ.'],
    ['A spin echo cannot undo…', 'Noise that changes during the sequence', 'A fixed spread of fields', 'A constant offset', 'Differences between spins that stay the same', 'The two halves must match to cancel.'],
    ['More π pulses in the same time…', 'Block faster noise', 'Block only steady fields', 'Shorten T₁', 'Remove projection noise', 'The filter moves to a higher frequency.'],
    ['With n pulses in time T, the sensor responds best near…', 'n/(2T)', '2T/n', 'Zero frequency', 'n × T', 'The signal must reverse at each pulse.'],
    ['For exponential decay, the best sensing time is…', 'Half of T₂', 'Ten times T₂', 'As short as possible', 'Exactly 2T₂', 'It balances phase against lost contrast.'],
    ['Why does removing carbon-13 from diamond help?', 'Its nuclear spins are a source of magnetic noise', 'It makes diamond harder', 'It makes diamond transparent', 'It lowers the temperature', 'Carbon-12 has no nuclear spin.'],
    ['Noise can itself be a signal because…', 'The rate of decay reveals its strength and frequency', 'It is always loud', 'It cancels out', 'It lengthens T₂', 'This is noise spectroscopy.']
  ]); };
})();
