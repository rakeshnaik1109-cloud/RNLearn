/* ==========================================================================
   RNLearn — Quantum Sensing | Quantum Magnetometers, Part 7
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
  var SER_PART = 7;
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
  var ERAS = [{ name: 'Atoms in a cell', color: '#0d9488' }, { name: 'Superconducting loops', color: '#2563eb' }, { name: 'Body and brain', color: '#dc2626' }];
  var EVENTS = [
    { year: '1957', icon: '💡', era: 0, sec: 5, title: 'Light reads spins', text: 'William Bell and Arnold Bloom detect the precession of atomic spins with a beam of light.' },
    { year: '1962', icon: '🌉', era: 1, sec: 4, title: 'Josephson’s prediction', text: 'Brian Josephson, a research student, predicts currents that tunnel between superconductors without a voltage.' },
    { year: '1964', icon: '🔁', era: 1, sec: 4, title: 'Interfering currents', text: 'Robert Jaklevic and colleagues join two such junctions in a loop and see interference.' },
    { year: '1968', icon: '🧠', era: 2, sec: 7, title: 'Magnetic brain waves', text: 'David Cohen detects the magnetic field of the brain’s alpha rhythm.' },
    { year: '1972', icon: '🧊', era: 2, sec: 7, title: 'With a SQUID', text: 'Cohen records the brain’s magnetism with a superconducting detector, needing far less averaging.' },
    { year: '2003', icon: '🏆', era: 0, sec: 6, title: 'Below a femtotesla', text: 'Iannis Kominis and colleagues build an atomic magnetometer that rivals the best SQUIDs.' },
    { year: '2018', icon: '⛑️', era: 2, sec: 7, title: 'A wearable scanner', text: 'Elena Boto and colleagues scan the brains of people who move, using sensors in a helmet.' }
  ];
  FIG['fig-qs7-timeline'] = function (figEl) {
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

  /* Figure: the scale of magnetic fields */
  FIG['fig-qs7-scale'] = function (figEl) { mk(figEl, function (q) {
    var lb = -13, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'qs7-b', 'Field to detect, as log₁₀ teslas', -15, 1, 0.5, lb, '', function (x) { lb = x; draw(); });
    var out = readout(q), F = [[0.3, 'MRI scanner'], [-2.3, 'fridge magnet'], [-4.3, 'the Earth'], [-7, 'city background, changing'], [-10.3, 'the heart, at the chest'], [-12, 'brain rhythms, at the scalp'], [-13, 'brain’s response to a sound']], S = [[-3, 'compass or phone chip', -6.5], [-3, 'proton magnetometer', -10], [-3, 'SQUID', -14.5], [-8, 'zero-field vapour cell', -15.5]];
    function draw() {
      var c = C(), A = newSVG(w, q, 330, 'Magnetic fields from brain signals to MRI scanners on a logarithmic scale, with sensor ranges'), svg = A.svg, fs = A.fs, W = A.W, o = { L: 20, R: W - 20 }, X = function (v) { return o.L + (v + 16) / 17.5 * (o.R - o.L); };
      [-15, -12, -9, -6, -3, 0].forEach(function (t) { el('line', { x1: X(t), y1: 14, x2: X(t), y2: 296, stroke: c.border, 'stroke-dasharray': '3 3' }, svg); txt(svg, X(t), 312, ['1 fT', '1 pT', '1 nT', '1 µT', '1 mT', '1 T'][(t + 15) / 3], { size: fs(10), fill: c.muted }); });
      F.forEach(function (f, i) { var y = 26 + i * 23, left = f[0] > -7.5; dot(svg, X(f[0]), y, 5, f[0] < -9 ? RED : AMBER); txt(svg, X(f[0]) + (left ? -10 : 10), y + 4, f[1], { anchor: left ? 'end' : 'start', size: fs(W < 560 ? 9 : 10), fill: c.ink2 }); });
      S.forEach(function (s, i) { var y = 196 + i * 25, ok = s[2] <= lb && lb <= s[0], out1 = X(s[0]) - X(s[2]) < s[1].length * fs(10) * 0.55 + 10; el('rect', { x: X(s[2]), y: y, width: X(s[0]) - X(s[2]), height: 17, rx: 3, fill: ok ? TEAL : c.faint, 'fill-opacity': ok ? 0.55 : 0.3 }, svg); txt(svg, out1 && s[0] > -5 ? X(s[2]) - 6 : X(s[0]) + (out1 ? 6 : -6), y + 13, s[1], { anchor: out1 && s[0] < -5 ? 'start' : 'end', size: fs(W < 560 ? 9 : 10), fill: c.ink }); });
      el('line', { x1: X(lb), y1: 10, x2: X(lb), y2: 296, stroke: RED, 'stroke-width': 2 }, svg);
      var n = S.filter(function (s) { return s[2] <= lb && lb <= s[0]; }).map(function (s) { return s[1]; }), r = 5e-5 / Math.pow(10, lb);
      out.innerHTML = 'The marked field, <strong>10<sup>' + String(lb).replace('-', '−') + '</sup> T</strong>, is ' + (r > 1 ? '<strong>' + (r > 1e3 ? sci(r, 1) : p2(r)) + ' times weaker</strong> than the Earth’s' : 'stronger than the Earth’s') + '. ' + (n.length ? 'Sensors that can reach it in a second or so (green): ' + n.join(', ') + '.' : (lb > -5 ? 'It is beyond the range of these sensors.' : 'None of these sensors reaches it in a second; many repeats would have to be averaged.')) + ' The brain’s fields are hidden under a city background a million times stronger, so the difficulty is as much keeping other fields out as sensing small ones.' + NOTE + 'Rough orders of magnitude. Bars start at each sensor’s approximate noise after one second and end near the largest field it can work in.</span>';
    }
    live(draw);
  }); };

  /* Figure: the SQUID */
  FIG['fig-qs7-squid'] = function (figEl) { mk(figEl, function (q) {
    var d = 100, B = 80, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'qs7-d', 'Loop diameter', 20, 400, 10, d, 'µm', function (x) { d = x; draw(); }); sld(ctr, 'qs7-f', 'Applied field', -500, 500, 5, B, 'nT', function (x) { B = x; draw(); });
    var out = readout(q), P0 = 2.0678e-15;
    function draw() {
      var Ar = Math.PI * d * d * 1e-12 / 4, per = P0 / Ar * 1e9, fl = B / per, I = Math.abs(Math.cos(Math.PI * fl)), c = C(), pn = panes(q, 2, 230, [1, 2]), A = newSVG(w, q, pn.H, 'A superconducting loop with two junctions, and its critical current against field'), svg = A.svg, fs = A.fs, p = pn.P[0], cx = p.x + p.w / 2, cy = p.y + 104, R = 22 + 38 * Math.sqrt(d / 400);
      el('circle', { cx: cx, cy: cy, r: R, fill: 'none', stroke: BLUE, 'stroke-width': 9 }, svg); el('line', { x1: cx, y1: cy - R - 32, x2: cx, y2: cy - R, stroke: BLUE, 'stroke-width': 7 }, svg); el('line', { x1: cx, y1: cy + R, x2: cx, y2: cy + R + 32, stroke: BLUE, 'stroke-width': 7 }, svg); [-1, 1].forEach(function (s) { el('rect', { x: cx + s * R - 8, y: cy - 4, width: 16, height: 8, fill: AMBER }, svg); }); txt(svg, cx, cy + 4, (B >= 0 ? '⊙' : '⊗') + ' B', { size: fs(12), fill: c.ink2 }); txt(svg, cx, p.y + 215, 'orange: Josephson junctions', { size: fs(9.5), fill: c.muted });
      var o = ext(pn.P[1], { x0: -500, x1: 500, y0: 0, y1: 1.05, xl: 'field (nT)', yl: 'largest zero-voltage current', xt: niceTicks(-500, 500, 4) }), ax = axes(svg, c, fs, ext(o, { yt: [[0, '0'], [0.5, '½'], [1, 'max']] })); fplot(svg, ax, o, function (x) { return Math.abs(Math.cos(Math.PI * x / per)); }, { stroke: PURPLE, 'stroke-width': 2.2 }, 1600); dot(svg, ax.X(B), ax.Y(I), 5.5, RED, c.surface);
      out.innerHTML = 'Current can take either arm of the loop, crossing a thin barrier in each. A magnetic field through the loop puts the two currents out of step, so the loop’s total current rises and falls like the light from two slits. One full cycle is one <strong>flux quantum</strong>, 2.07 × 10⁻¹⁵ Wb: here <strong>' + p3(per) + ' nT</strong>. The field of ' + B + ' nT is ' + num(fl, 2) + ' of a cycle. Electronics can follow about a millionth of a cycle in one second, or <strong>' + p2(per * 1e-6 * 1e6) + ' fT</strong> for this loop. A larger loop is more sensitive, and in practice a separate pick-up coil centimetres across feeds a tiny SQUID.' + NOTE + 'Ideal symmetric SQUID with negligible inductance; noise taken as 10⁻⁶ flux quanta per √Hz.</span>';
    }
    live(draw);
  }); };

  /* Figure: vapour cell */
  FIG['fig-qs7-cell'] = function (figEl) { mk(figEl, function (q) {
    var B = 40, T2 = 60, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'qs7-v', 'Magnetic field', 5, 100, 1, B, 'nT', function (x) { B = x; draw(); }); sld(ctr, 'qs7-w', 'Spin coherence time', 5, 200, 5, T2, 'ms', function (x) { T2 = x; draw(); });
    var out = readout(q), dt = 0.0005, M = 800;
    function draw() {
      var f = 6.998 * B, r = warm(4), y = [], i; for (i = 0; i < M; i++) { var t = i * dt; y.push(Math.cos(2 * Math.PI * f * t) * Math.exp(-t * 1000 / T2) + 0.12 * gauss(r)); }
      function amp(v) { var a = 0, b = 0; for (var i = 0; i < M; i++) { var p = 2 * Math.PI * v * i * dt; a += y[i] * Math.cos(p); b += y[i] * Math.sin(p); } return Math.sqrt(a * a + b * b); }
      var Sx = [], mx = 0, pk = 0, k; for (k = 0; k <= 200; k++) { var v = f - 60 + 0.6 * k, a = v > 0 ? amp(v) : 0; Sx.push([v, a]); if (a > mx) { mx = a; pk = v; } }
      var c = C(), pn = panes(q, 2, 230, [1.3, 1]), A = newSVG(w, q, pn.H, 'Light signal from precessing atoms and its spectrum'), svg = A.svg, fs = A.fs, o = ext(pn.P[0], { x0: 0, x1: 100, y0: -1.3, y1: 1.3, xl: 'time (ms)', yl: 'light signal', yt: [[-1, '−1'], [0, '0'], [1, '1']] }), ax = plotAxes(svg, c, fs, o); polyline(clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), y.slice(0, 201).map(function (v, i) { return [ax.X(i * 0.5), ax.Y(v)]; }), { stroke: BLUE, 'stroke-width': 1.5 });
      var o2 = ext(pn.P[1], { x0: f - 60, x1: f + 60, y0: 0, y1: 1.08, xl: 'frequency (Hz)', yl: 'strength' }), a2 = axes(svg, c, fs, ext(o2, { xt: niceTicks(f - 60, f + 60, 4), yt: [[0, '0'], [1, 'max']] })); polyline(clipG(svg, o2.L, o2.T, o2.R - o2.L, o2.B - o2.T), Sx.map(function (s) { return [a2.X(s[0]), a2.Y(s[1] / mx)]; }), { stroke: TEAL, 'stroke-width': 2.2 });
      var lw = 1000 / (Math.PI * T2);
      out.innerHTML = 'A laser lines up the spins of a rubidium vapour in a glass cell. They then precess around the field, and the light passing through brightens and dims in time with them. In <strong>' + B + ' nT</strong> they turn at <strong>' + Math.round(f) + ' Hz</strong>; the spectrum here peaks at ' + num(pk, 1) + ' Hz, giving a field of <strong>' + num(pk / 6.998, 2) + ' nT</strong>. With a coherence time of ' + T2 + ' ms the resonance is about ' + p2(lw) + ' Hz wide, or ' + p2(lw / 6.998) + ' nT. The number of hertz per nanotesla is fixed by the atom, so the sensor needs no calibration.' + NOTE + 'Rubidium-87: 7.00 Hz per nT. Simulated signal with added noise, recorded for 0.4 s.</span>';
    }
    live(draw);
  }); };

  /* Figure: brain fields */
  FIG['fig-qs7-brain'] = function (figEl) { mk(figEl, function (q) {
    var s = 20, a = 6, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'qs7-s', 'Depth of the source below the scalp', 10, 60, 5, s, 'mm', function (x) { s = x; draw(); }); sld(ctr, 'qs7-a', 'Gap between sensor and scalp', 3, 40, 1, a, 'mm', function (x) { a = x; draw(); });
    var out = readout(q); function f(y, d) { return 1e-7 * 1e-8 * y * 1e-3 / Math.pow((y * y + d * d) * 1e-6, 1.5) / 1e-15; } function pk(d) { return f(d / Math.SQRT2, d); }
    function draw() {
      var c = C(), top = Math.max(200, pk(s + a) * 1.15), A = newSVG(w, q, 250, 'Magnetic field of a brain source along the scalp for two sensor distances'), svg = A.svg, fs = A.fs, o = wide({ L: 58, R: A.W - 14, T: 14, B: 206, x0: -100, x1: 100, y0: -top, y1: top, xl: 'position along the scalp (mm)', yl: 'field (fT)' }, A.W), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(-100, 100, 4), yt: niceTicks(-top, top, 4) }));
      hline(svg, ax, o, 0, c.muted); fplot(svg, ax, o, function (y) { return f(y, s + a); }, { stroke: TEAL, 'stroke-width': 2.8 }); fplot(svg, ax, o, function (y) { return f(y, s + 25); }, { stroke: BLUE, 'stroke-width': 2, 'stroke-dasharray': '6 3' }); vleg(svg, [[TEAL, a + ' mm from scalp'], [BLUE, '25 mm (cold helmet)', '6 3']], o.L + 10, o.T + 10, fs, c.ink2);
      var p1 = pk(s + a), p2v = pk(s + 25);
      out.innerHTML = 'A patch of cortex <strong>' + s + ' mm</strong> below the scalp, with some tens of thousands of nerve cells active together, makes a field that peaks at <strong>' + Math.round(p1) + ' fT</strong> for a sensor ' + a + ' mm away, against ' + Math.round(p2v) + ' fT at the 25 mm or so forced on a SQUID by the insulation around its liquid helium. That is <strong>' + num(p1 / p2v, 1) + ' times</strong> the signal. The pattern is also narrower, ' + Math.round((s + a) * Math.SQRT2) + ' mm between its peaks instead of ' + Math.round((s + 25) * Math.SQRT2) + ' mm, so neighbouring sources are easier to tell apart. The gain is largest for shallow sources, and for children, whose heads do not fill an adult-sized helmet.' + NOTE + 'Current dipole of 10 nA m under a flat scalp; return currents and head shape ignored.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-qs7'] = function (figEl) { quiz(figEl, [
    ['The brain’s magnetic fields are roughly…', '10⁻¹³ to 10⁻¹² T', '10⁻⁵ T', '1 T', '10⁻³ T', 'Hundreds of millions of times weaker than the Earth’s.'],
    ['SQUID stands for…', 'Superconducting quantum interference device', 'Silicon quantum ion detector', 'Standard quality induction dial', 'Spin quantum imaging display', 'Two currents interfere.'],
    ['The current of a SQUID repeats each time the flux changes by…', 'One flux quantum', 'One tesla', 'One volt', 'One electron', '2.07 × 10⁻¹⁵ Wb.'],
    ['Why use a large pick-up coil?', 'It gathers more flux for the same field', 'It is easier to cool', 'It blocks light', 'It raises the temperature', 'Flux is field times area.'],
    ['In a vapour-cell magnetometer the field is found from…', 'The precession frequency of atomic spins', 'The colour of the glass', 'The weight of the vapour', 'The pressure', 'Rubidium-87 gives 7 Hz per nT.'],
    ['In a SERF magnetometer, collisions stop spoiling coherence because…', 'They happen much faster than the spins precess', 'There are none', 'The atoms are frozen', 'The cell is empty', 'High density and near-zero field.'],
    ['Why do optically pumped sensors get closer to the scalp than SQUIDs?', 'They need no liquid helium', 'They are made of iron', 'They are heavier', 'They use X-rays', 'No thick insulation is needed.'],
    ['Halving the distance to a small current source makes the peak field…', 'About four times larger', 'Half as large', 'Unchanged', 'Ten times smaller', 'It falls as 1/distance².'],
    ['A gradiometer helps because distant noise…', 'Is nearly the same in both coils and cancels', 'Is always zero', 'Is stronger than the signal', 'Travels slowly', 'Nearby sources differ between the coils.'],
    ['MEG records…', 'The magnetic fields of active nerve cells', 'Blood oxygen', 'Bone density', 'Eye colour', 'It follows activity millisecond by millisecond.']
  ]); };
})();
