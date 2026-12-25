/* ==========================================================================
   RNLearn — Quantum Sensing | The Quantum Limits, Part 10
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
  var SER_PART = 10;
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
  var ERAS = [{ name: 'Theory of estimation', color: '#7c3aed' }, { name: 'Squeezing and entangling', color: '#2563eb' }, { name: 'Real-world limits', color: '#dc2626' }];
  var EVENTS = [
    { year: '1976', icon: '📘', era: 0, sec: 3, title: 'Quantum estimation', text: 'Carl Helstrom’s book sets out how well quantum states can be told apart and measured.' },
    { year: '1992', icon: '🥚', era: 1, sec: 5, title: 'Squeezed spins', text: 'David Wineland and colleagues propose reducing projection noise with correlated atoms.' },
    { year: '1994', icon: '📐', era: 0, sec: 3, title: 'Distance between states', text: 'Samuel Braunstein and Carlton Caves link the best precision to how quickly a state changes.' },
    { year: '1997', icon: '⚠️', era: 2, sec: 6, title: 'A warning', text: 'Susana Huelga and colleagues show that ordinary dephasing cancels the gain from maximal entanglement.' },
    { year: '2004', icon: '🔗', era: 1, sec: 4, title: 'Entangled ions', text: 'Dietrich Leibfried and colleagues use three entangled ions to beat independent ones.' },
    { year: '2011', icon: '🚧', era: 2, sec: 6, title: 'General limits with noise', text: 'Bruno Escher and colleagues give a way to find the best precision when there is noise.' },
    { year: '2020', icon: '⏱️', era: 1, sec: 7, title: 'An entangled clock', text: 'Edwin Pedrozo-Peñafiel and colleagues run an optical clock with entangled atoms.' }
  ];
  FIG['fig-qs10-timeline'] = function (figEl) {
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

  /* Figure: Fisher information as a narrowing likelihood */
  FIG['fig-qs10-info'] = function (figEl) { mk(figEl, function (q) {
    var lN = 1.5, ph = 90, V = 1, seed = 1, w = div('', q); buttons(q, ['Measure again'], function () { seed++; draw(); }); var ctr = div('fig-controls', q); sld(ctr, 'qs10-n', 'Measurements, as log₁₀ N', 0.5, 4, 0.25, lN, '', function (x) { lN = x; draw(); }); sld(ctr, 'qs10-p', 'True phase', 10, 170, 5, ph, '°', function (x) { ph = x; draw(); }); sld(ctr, 'qs10-v', 'Contrast', 0.2, 1, 0.05, V, '', function (x) { V = x; draw(); });
    var out = readout(q);
    function draw() {
      var N = Math.round(Math.pow(10, lN)), r = warm(seed), k = 0, i; function P(d) { return 0.5 * (1 + V * Math.cos(rad(d))); } for (i = 0; i < N; i++) if (r() < P(ph)) k++; var L = [], mx = -1e9, best = 0; for (i = 1; i < 720; i++) { var d = i / 4, p = Math.min(1 - 1e-12, Math.max(1e-12, P(d))), v = k * Math.log(p) + (N - k) * Math.log(1 - p); L.push([d, v]); if (v > mx) { mx = v; best = d; } }
      var s = Math.sin(rad(ph)), cs = Math.cos(rad(ph)), F = V * V * s * s / (1 - V * V * cs * cs), e = 1 / Math.sqrt(F * N) * 180 / Math.PI, c = C(), pn = panes(q, 2, 230, [1.4, 1]), A = newSVG(w, q, pn.H, 'Likelihood of each phase after the measurements, and information per measurement'), svg = A.svg, fs = A.fs;
      var o = ext(pn.P[0], { x0: 0, x1: 180, y0: 0, y1: 1.08, xl: 'phase (degrees)', yl: 'likelihood', xt: niceTicks(0, 180, 6).filter(function (t) { return t[0] <= 180; }) }), ax = axes(svg, c, fs, ext(o, { xt: [[0, '0'], [45, '45'], [90, '90'], [135, '135'], [180, '180']], yt: [[0, '0'], [1, 'max']] })); polyline(svg, L.map(function (l) { return [ax.X(l[0]), ax.Y(Math.exp(l[1] - mx))]; }), { stroke: BLUE, 'stroke-width': 2.4 }); vline(svg, ax, o, ph, RED); txt(svg, ax.X(ph) + (ph > 120 ? -5 : 5), o.T + 9, 'truth', { anchor: ph > 120 ? 'end' : 'start', size: fs(9.5), fill: RED });
      var o2 = ext(pn.P[1], { x0: 0, x1: 180, y0: 0, y1: 1.08, xl: 'phase (degrees)', yl: 'Fisher information' }), a2 = axes(svg, c, fs, ext(o2, { xt: [[0, '0'], [90, '90'], [180, '180']], yt: [[0, '0'], [0.5, '0.5'], [1, '1']] })); fplot(svg, a2, o2, function (d) { var S = Math.sin(rad(d)), Q = Math.cos(rad(d)); return V >= 0.999 ? 1 : V * V * S * S / (1 - V * V * Q * Q); }, { stroke: TEAL, 'stroke-width': 2.4 }); dot(svg, a2.X(ph), a2.Y(F), 5.5, RED, c.surface);
      out.innerHTML = 'Out of <strong>' + N + '</strong> atoms, ' + k + ' were found in the first state. The curve shows how well each possible phase explains that; it peaks at <strong>' + num(best, 1) + '°</strong>. The <strong>Fisher information</strong> F measures how sharply the peak narrows with each new reading, here ' + num(F, 2) + ' per atom. No unbiased method of analysis can do better than an error of 1/√(FN) = <strong>' + num(e, 1) + '°</strong>. ' + (V > 0.999 ? 'With perfect contrast every phase carries the same information; lower the contrast and the middle of the fringe becomes the best place to work.' : 'With contrast ' + num(V, 2) + ', the middle of the fringe, 90°, carries the most and the ends almost none.') + NOTE + 'One qubit per reading, P = ½(1 + V cos φ). Phase restricted to 0–180°. Simulated.</span>';
    }
    live(draw);
  }); };

  /* Figure: scaling */
  FIG['fig-qs10-scale'] = function (figEl) { mk(figEl, function (q) {
    var lN = 3, l = 5, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'qs10-m', 'Particles, as log₁₀ N', 0, 6, 0.25, lN, '', function (x) { lN = x; draw(); }); sld(ctr, 'qs10-l', 'Particles lost', 0, 50, 0.5, l, '%', function (x) { l = x; draw(); });
    var out = readout(q);
    function draw() {
      var N = Math.pow(10, lN), e = 1 - l / 100, S = function (x) { return -0.5 * (x + Math.log10(e)); }, H = function (x) { return -x; }, B = function (x) { return l === 0 ? -x : Math.max(-x, 0.5 * Math.log10((1 - e) / e) - x / 2); }, c = C(), A = newSVG(w, q, 270, 'Best phase error against number of particles'), svg = A.svg, fs = A.fs, o = wide({ L: 58, R: A.W - 14, T: 14, B: 226, x0: 0, x1: 6, y0: -6, y1: 0.2, xl: 'number of particles', yl: 'error in phase (rad)', xt: logT(0, 6, 1), yt: logT(-6, 0, 2) }, A.W), ax = axes(svg, c, fs, o);
      fplot(svg, ax, o, S, { stroke: BLUE, 'stroke-width': 2.4 }); fplot(svg, ax, o, H, { stroke: GREEN, 'stroke-width': 2, 'stroke-dasharray': '6 3' }); if (l > 0) fplot(svg, ax, o, B, { stroke: RED, 'stroke-width': 2.8 }); vline(svg, ax, o, lN, c.muted); dot(svg, ax.X(lN), ax.Y(S(lN)), 5, BLUE, c.surface); if (l > 0) dot(svg, ax.X(lN), ax.Y(B(lN)), 5, RED, c.surface); vleg(svg, [[BLUE, 'independent, 1/√N'], [GREEN, 'Heisenberg limit, 1/N', '6 3']].concat(l > 0 ? [[RED, 'best possible with loss']] : []), o.L + 10, o.B - (l > 0 ? 42 : 26), fs, c.ink2);
      var g = Math.pow(10, S(lN) - B(lN));
      out.innerHTML = 'With <strong>' + (N >= 1e4 ? sci(N, 1) : Math.round(N)) + '</strong> independent particles the phase error is ' + sci(Math.pow(10, S(lN)), 1) + ' rad. Full entanglement without loss would reach ' + sci(1 / N, 1) + '. ' + (l === 0 ? 'Now lose a few particles.' : 'But with <strong>' + num(l, 1) + ' %</strong> of them lost, no state whatever can do better than about ' + sci(Math.pow(10, B(lN)), 1) + ', a gain of <strong>' + (g > 100 ? Math.round(g) : num(g, 1)) + ' times</strong>. For large numbers the best curve runs parallel to 1/√N again: the gain settles at 1/√loss = ' + num(1 / Math.sqrt(l / 100), 1) + ', and a thousand times more particles will not improve on that factor.') + NOTE + 'Error for equal loss in both arms: at least √(loss/(kept × N)), the asymptotic bound of Escher and of Demkowicz-Dobrzański and colleagues.</span>';
    }
    live(draw);
  }); };

  /* Figure: spin squeezing */
  FIG['fig-qs10-spin'] = function (figEl) { mk(figEl, function (q) {
    var N = 100, mu = 0.06, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'qs10-t', 'Interaction strength × time', 0, 0.3, 0.005, mu, '', function (x) { mu = x; draw(); }); sld(ctr, 'qs10-a', 'Number of atoms', 20, 500, 20, N, '', function (x) { N = x; draw(); });
    var out = readout(q);
    function st(m) { var S = N / 2, Aa = 1 - Math.pow(Math.cos(m), N - 2), Bb = 4 * Math.sin(m / 2) * Math.pow(Math.cos(m / 2), N - 2), R = Math.sqrt(Aa * Aa + Bb * Bb), k = (S - 0.5) / 2; return { mn: 1 + k * (Aa - R), mx: 1 + k * (Aa + R), d: 0.5 * Math.atan2(Bb, Aa), J: Math.pow(Math.cos(m / 2), N - 1) }; }
    function xi(m) { var s = st(m); return s.mn / (s.J * s.J); }
    function draw() {
      var s = st(mu), c = C(), pn = panes(q, 2, 250, [1, 1.4]), A = newSVG(w, q, pn.H, 'Noise ellipse of a collection of atoms and gain in precision against interaction time'), svg = A.svg, fs = A.fs, p = pn.P[0], cx = p.x + p.w / 2, cy = p.y + 115, u = 11, a = Math.sqrt(s.mn), b = Math.sqrt(s.mx), an = Math.PI / 2 - s.d, G1 = clipG(svg, cx - 105, cy - 105, 210, 210), r = warm(9), E = [], i;
      function pt(x, y) { return [cx + u * (x * Math.cos(s.d) + y * Math.sin(s.d)), cy + u * (x * Math.sin(s.d) - y * Math.cos(s.d))]; } el('line', { x1: cx - 100, x2: cx + 100, y1: cy, y2: cy, stroke: c.border }, svg); el('line', { x1: cx, x2: cx, y1: cy - 100, y2: cy + 100, stroke: c.border }, svg); for (i = 0; i < 300; i++) { var z = pt(b * gauss(r), a * gauss(r)); dot(G1, z[0], z[1], 1.5, BLUE); } for (i = 0; i <= 72; i++) E.push(pt(b * Math.cos(i * Math.PI / 36), a * Math.sin(i * Math.PI / 36))); polyline(G1, E, { stroke: RED, 'stroke-width': 2.2 }); el('circle', { cx: cx, cy: cy, r: u, fill: 'none', stroke: c.ink2, 'stroke-dasharray': '3 3', 'stroke-width': 1.5 }, svg); txt(svg, cx, p.y + 238, 'dashed: independent atoms', { size: fs(9.5), fill: c.muted });
      var o = ext(pn.P[1], { x0: 0, x1: 0.3, y0: -10, y1: 20, xl: 'interaction strength × time', yl: 'gain in variance (dB)', xt: [[0, '0'], [0.1, '0.1'], [0.2, '0.2'], [0.3, '0.3']], yt: niceTicks(-10, 20, 3) }), ax = axes(svg, c, fs, o), G = function (m) { return m === 0 ? 0 : -10 * Math.log10(xi(m)); }; el('rect', { x: o.L, y: ax.Y(20), width: o.R - o.L, height: ax.Y(0) - ax.Y(20), fill: GREEN, 'fill-opacity': 0.07 }, svg); hline(svg, ax, o, 0, c.ink2); fplot(clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), ax, o, G, { stroke: TEAL, 'stroke-width': 2.4 }, 600); var g = G(mu); if (g > -10) dot(svg, ax.X(mu), ax.Y(g), 5.5, RED, c.surface);
      var bm = 0, bg = 0; for (i = 1; i <= 300; i++) { var y = G(i / 1000); if (y > bg) { bg = y; bm = i / 1000; } }
      out.innerHTML = 'Let the atoms influence each other and the round blob of projection noise shears into an ellipse. For ' + N + ' atoms the narrow side now holds <strong>' + num(s.mn, 3) + '</strong> of the ordinary noise and the signal keeps ' + num(s.J * 100, 0) + ' % of its length. The net gain is <strong>' + num(g, 1) + ' dB</strong>' + (g > 0.05 ? ', worth the same as using ' + num(Math.pow(10, g / 10), 1) + ' times as many atoms.' : g < -0.05 ? ': the ellipse has wrapped around the sphere and the measurement is worse than before.' : '.') + ' The best here is ' + num(bg, 1) + ' dB, at ' + num(bm, 3) + '. Longer is not better.' + NOTE + 'One-axis twisting of Kitagawa and Ueda, exact formula, no loss. The blob is drawn flat and as a normal distribution. Gain uses Wineland’s measure.</span>';
    }
    live(draw);
  }); };

  /* Figure: entangled or not, with dephasing */
  FIG['fig-qs10-ghz'] = function (figEl) { mk(figEl, function (q) {
    var N = 6, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'qs10-g', 'Atoms in the group', 1, 20, 1, N, '', function (x) { N = x; draw(); });
    var out = readout(q);
    function draw() {
      var I = function (t) { return Math.exp(t) / Math.sqrt(N * t); }, G = function (t) { return Math.exp(N * t) / (N * Math.sqrt(t)); }, c = C(), A = newSVG(w, q, 270, 'Error against time per run for independent and entangled atoms with dephasing'), svg = A.svg, fs = A.fs, o = wide({ L: 58, R: A.W - 14, T: 14, B: 226, x0: -2.3, x1: 0.5, y0: -0.6, y1: 1.2, xl: 'time per run (in units of T₂)', yl: 'error in frequency (relative)', xt: [[-2, '0.01'], [-1, '0.1'], [0, '1']], yt: [[-0.301, '0.5'], [0, '1'], [0.477, '3'], [1, '10']] }, A.W), ax = axes(svg, c, fs, o), best = Math.sqrt(2 * Math.E / N);
      function L(f) { return function (x) { return Math.log10(f(Math.pow(10, x))); }; } hline(svg, ax, o, Math.log10(best), c.muted); fplot(svg, ax, o, L(I), { stroke: BLUE, 'stroke-width': 2.6 }); fplot(svg, ax, o, L(G), { stroke: RED, 'stroke-width': 2.6 }); dot(svg, ax.X(Math.log10(0.5)), ax.Y(Math.log10(best)), 5.5, BLUE, c.surface); dot(svg, ax.X(Math.log10(0.5 / N)), ax.Y(Math.log10(best)), 5.5, RED, c.surface); vleg(svg, [[BLUE, 'independent'], [RED, 'all entangled']], o.R - 110, o.T + 10, fs, c.ink2);
      out.innerHTML = 'Entangle ' + N + ' atom' + (N > 1 ? 's' : '') + ' into one all-or-nothing state and the phase runs <strong>' + N + ' times</strong> faster. But the coherence also dies ' + N + ' times faster, since a slip by any one atom spoils the whole. For very short runs the entangled group is ahead by √N = ' + num(Math.sqrt(N), 1) + '. Its best run lasts only ' + p2(0.5 / N) + ' T₂ instead of 0.5 T₂, and at their best the two reach <strong>exactly the same error</strong> (dashed line). Entanglement of this kind pays when time per run is limited by something else, such as the laser, or when noise is shared or slow.' + NOTE + 'Independent exponential dephasing of each atom, fixed total time. Huelga and colleagues, 1997.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-qs10'] = function (figEl) { quiz(figEl, [
    ['The Fisher information tells you…', 'How sharply data pin down an unknown', 'How many bits a disc holds', 'How hot a sensor is', 'How long an experiment lasts', 'More information, smaller possible error.'],
    ['With independent particles the error falls as…', '1/√N', '1/N', '1/N²', 'It does not fall', 'The standard quantum limit.'],
    ['The Heisenberg limit scales as…', '1/N', '1/√N', '√N', 'N', 'The best with N entangled particles and no noise.'],
    ['Going from 1/√N to 1/N with 10 000 particles would gain a factor of…', '100', '2', '10 000', '10', '√10 000.'],
    ['Spin squeezing…', 'Moves projection noise away from the direction being read', 'Compresses the atoms physically', 'Removes all noise', 'Needs no interaction between atoms', 'The noise grows in the other direction.'],
    ['Why can squeezing for too long make things worse?', 'The noise wraps around the sphere and the signal shrinks', 'The atoms get cold', 'The laser runs out', 'Atoms are created', 'There is a best time.'],
    ['A fully entangled group of N atoms loses coherence…', 'N times faster than one atom', 'N times slower', 'At the same rate', 'Never', 'A slip by any atom spoils it.'],
    ['With loss, the best gain over independent particles for large N is…', 'A constant factor', 'Always √N', 'Zero', 'N', 'About 1/√loss.'],
    ['When does entanglement help most?', 'When particle number or run time is limited and losses are low', 'Whenever atoms are cheap', 'When noise is very strong', 'Never', 'Otherwise more particles or longer runs are easier.'],
    ['In 2020, entangled atoms were used to improve…', 'An optical clock', 'A kitchen scale', 'A steam engine', 'A telescope mirror', 'With about 350 ytterbium atoms.']
  ]); };
})();
