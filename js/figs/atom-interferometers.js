/* ==========================================================================
   RNLearn — Quantum Sensing | Atom Interferometers, Part 6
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
  var SER_PART = 6;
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
  var ERAS = [{ name: 'Matter waves', color: '#2563eb' }, { name: 'Precision instruments', color: '#0d9488' }, { name: 'Out of the laboratory', color: '#d97706' }];
  var EVENTS = [
    { year: '1975', icon: '⚛️', era: 0, sec: 3, title: 'Gravity on a neutron wave', text: 'Roberto Colella, Albert Overhauser and Samuel Werner see gravity shift the interference of neutrons.' },
    { year: '1991', icon: '🌊', era: 0, sec: 4, title: 'Atoms interfere', text: 'Several groups build atom interferometers, and Mark Kasevich and Steven Chu make one from pulses of light.' },
    { year: '1997', icon: '🔄', era: 1, sec: 6, title: 'Sensing rotation', text: 'Todd Gustavson, Philippe Bouyer and Mark Kasevich measure rotation with a beam of caesium atoms.' },
    { year: '1999', icon: '🍎', era: 1, sec: 5, title: 'Dropping atoms to weigh gravity', text: 'Achim Peters, Keng Yeow Chung and Steven Chu measure g to 3 parts in a billion.' },
    { year: '2014', icon: '📏', era: 1, sec: 8, title: 'Big G with cold atoms', text: 'Gabriele Rosi and colleagues measure Newton’s constant with an atom gradiometer.' },
    { year: '2020', icon: '⚖️', era: 1, sec: 8, title: 'Equal falls', text: 'Peter Asenbaum and colleagues drop two isotopes of rubidium and find they fall alike to about a part in 10¹².' },
    { year: '2022', icon: '🚇', era: 2, sec: 7, title: 'Finding a tunnel', text: 'Ben Stray and colleagues find a buried tunnel outdoors with a quantum gravity gradiometer.' }
  ];
  FIG['fig-qs6-timeline'] = function (figEl) {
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
  var HB = 1.0546e-34, MRB = 1.4432e-25, KEFF = 4 * Math.PI / 780.24e-9, VREC = HB * KEFF / MRB;

  /* Figure: paths through the interferometer */
  FIG['fig-qs6-paths'] = function (figEl) { mk(figEl, function (q) {
    var T = 100, fr = 0, w = div('', q), act = buttons(q, ['Falling with the atoms', 'Seen from the laboratory'], function (i) { fr = i; act(i); draw(); }), ctr = div('fig-controls', q); sld(ctr, 'qs6-t', 'Time between pulses, T', 5, 300, 5, T, 'ms', function (x) { T = x; draw(); });
    var out = readout(q); act(0);
    function draw() {
      var t = T / 1000, sep = VREC * t, ph = KEFF * 9.81 * t * t, c = C(), A = newSVG(w, q, 270, 'Paths of the two parts of an atomic wave through three laser pulses'), svg = A.svg, fs = A.fs, ex = fr ? 0.35 : 1;
      var o = wide({ L: 58, R: A.W - 14, T: 26, B: 226, x0: -0.25, x1: 2.45, y0: fr ? -1.05 : -0.35, y1: fr ? 0.35 : 1.35, xl: 'time', yl: fr ? 'height (not to scale)' : 'height (falling frame)', xt: [[0, '0'], [1, 'T'], [2, '2T']], yt: [] }, A.W), ax = axes(svg, c, fs, o), d = function (x) { return fr ? -0.16 * x * x : 0; };
      [[0, 'π/2'], [1, 'π'], [2, 'π/2']].forEach(function (p) { el('rect', { x: ax.X(p[0]) - 4, y: o.T, width: 8, height: o.B - o.T, fill: AMBER, 'fill-opacity': 0.35 }, svg); txt(svg, ax.X(p[0]), o.T - 8, p[1], { size: fs(10.5), fill: AMBER, weight: 600 }); });
      function up(x) { return ex * (x < 1 ? Math.max(0, x) : 1); } function lo(x) { return ex * (x < 1 ? 0 : x - 1); } var U = [], V = [], S = [], E1 = [], k; for (k = 0; k <= 80; k++) { var x = k / 40; U.push([ax.X(x), ax.Y(up(x) + d(x))]); V.push([ax.X(x), ax.Y(lo(x) + d(x))]); } for (k = 0; k <= 10; k++) { x = -0.22 + 0.022 * k; S.push([ax.X(x), ax.Y(d(x) * (fr ? -1 : 1))]); }
      polyline(svg, S, { stroke: PURPLE, 'stroke-width': 3 }); polyline(svg, U, { stroke: RED, 'stroke-width': 2.6 }); polyline(svg, V, { stroke: BLUE, 'stroke-width': 2.6 }); for (k = 0; k <= 10; k++) { x = 2 + 0.04 * k; E1.push([ax.X(x), ax.Y(ex + d(x))]); } polyline(svg, E1, { stroke: BLUE, 'stroke-width': 2.6, 'stroke-dasharray': '4 3' }); E1 = []; for (k = 0; k <= 10; k++) { x = 2 + 0.04 * k; E1.push([ax.X(x), ax.Y(ex * (1 + (x - 2)) + d(x))]); } polyline(svg, E1, { stroke: RED, 'stroke-width': 2.6, 'stroke-dasharray': '4 3' });
      txt(svg, ax.X(0.5) - 10, ax.Y(up(0.5) + d(0.5)) - 10, 'kicked', { size: fs(9.5), fill: RED, anchor: 'end' }); txt(svg, ax.X(0.55), ax.Y(d(0.55)) + 18, 'not kicked', { size: fs(9.5), fill: BLUE });
      out.innerHTML = 'The first laser pulse gives each atom an equal chance of absorbing a kick, so its wave splits in two. The second swaps the kicks and steers the parts back together. The third makes them overlap. With T = <strong>' + T + ' ms</strong> the parts of a rubidium atom move up to <strong>' + (sep < 0.001 ? num(sep * 1e6, 0) + ' µm' : num(sep * 1000, 2) + ' mm') + '</strong> apart. ' + (fr ? 'In the laboratory everything falls, by ' + p2(0.5 * 9.81 * 4 * t * t * 100) + ' cm in all, past a “ruler” made of laser light. ' : 'In a frame falling with the atoms the paths are straight and it is the laser light that accelerates past them. ') + 'Gravity leaves a phase of k g T² = <strong>' + (ph > 1e4 ? sci(ph, 2) : Math.round(ph)) + ' radians</strong>.' + NOTE + 'Rubidium-87 with 780 nm light: recoil speed ' + num(VREC * 1000, 1) + ' mm/s. Separation exaggerated in the laboratory view.</span>';
    }
    live(draw);
  }); };

  /* Figure: gravity fringes */
  FIG['fig-qs6-grav'] = function (figEl) { mk(figEl, function (q) {
    var T = 100, lN = 5, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'qs6-u', 'Time between pulses, T', 10, 400, 10, T, 'ms', function (x) { T = x; draw(); }); sld(ctr, 'qs6-n', 'Atoms per shot, as log₁₀ N', 3, 7, 0.5, lN, '', function (x) { lN = x; draw(); });
    var out = readout(q);
    function draw() {
      var t = T / 1000, S = KEFF * t * t, per = 2 * Math.PI / S / 1e-8, err = 1 / (0.5 * Math.sqrt(Math.pow(10, lN)) * S) / 1e-8, c = C(), pn = panes(q, 2, 230, [1.4, 1]), A = newSVG(w, q, pn.H, 'Interference fringes against change in gravity, and uncertainty per shot against pulse separation'), svg = A.svg, fs = A.fs;
      var o = ext(pn.P[0], { x0: -2000, x1: 2000, y0: 0, y1: 1, xl: 'change in gravity (µGal)', yl: 'fraction in one output', xt: niceTicks(-2000, 2000, 4) }), ax = axes(svg, c, fs, ext(o, { yt: niceTicks(0, 1, 4) })); fplot(svg, ax, o, function (x) { return 0.5 * (1 + 0.5 * Math.sin(S * x * 1e-8)); }, { stroke: BLUE, 'stroke-width': 2 }, 1600);
      var o2 = ext(pn.P[1], { x0: 1, x1: 2.602, y0: -3, y1: 5, xl: 'T (ms)', yl: 'error per shot (µGal)', xt: [[1, '10'], [1.477, '30'], [2, '100'], [2.477, '300']], yt: logT(-2, 4, 2) }), a2 = plotAxes(svg, c, fs, o2); fplot(svg, a2, o2, function (x) { var u = Math.pow(10, x) / 1000; return Math.log10(1 / (0.5 * Math.sqrt(Math.pow(10, lN)) * KEFF * u * u) / 1e-8); }, { stroke: TEAL, 'stroke-width': 2.4 }); dot(svg, a2.X(Math.log10(T)), a2.Y(Math.log10(err)), 5.5, RED, c.surface);
      out.innerHTML = 'With T = ' + T + ' ms one fringe corresponds to a change in g of <strong>' + p2(per) + ' µGal</strong> (1 µGal is about a billionth of g). Each shot of ' + sci(Math.pow(10, lN), 1) + ' atoms could fix g to <strong>' + p2(err) + ' µGal</strong> if projection noise were the only problem. The phase grows as T², so doubling the wait helps four times as much, not twice. In practice vibration of the mirror that reflects the laser usually limits the measurement: the atoms fall perfectly, but the ruler shakes.' + NOTE + 'k g T² phase, contrast 50 %, projection noise only.</span>';
    }
    live(draw);
  }); };

  /* Figure: rotation, atoms against light */
  FIG['fig-qs6-rot'] = function (figEl) { mk(figEl, function (q) {
    var la = 1, ll = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'qs6-a', 'Area enclosed by atoms, as log₁₀ mm²', -1, 4, 0.5, la, '', function (x) { la = x; draw(); }); sld(ctr, 'qs6-l', 'Area enclosed by light, as log₁₀ m²', -2, 4, 0.5, ll, '', function (x) { ll = x; draw(); });
    var out = readout(q);
    function draw() {
      var ka = 2 * MRB * Math.pow(10, la) * 1e-6 / HB, kl = 4 * Math.PI * Math.pow(10, ll) / (780e-9 * 2.998e8), E = 7.292e-5, c = C(), A = newSVG(w, q, 260, 'Sagnac phase against rotation rate for atoms and for light'), svg = A.svg, fs = A.fs, o = wide({ L: 58, R: A.W - 14, T: 14, B: 216, x0: -9, x1: 0, y0: -9, y1: 3, xl: 'rotation rate (rad/s)', yl: 'phase (rad)', xt: logT(-9, 0, 3), yt: logT(-9, 3, 3) }, A.W), ax = axes(svg, c, fs, o);
      fplot(svg, ax, o, function (x) { return Math.log10(ka) + x; }, { stroke: BLUE, 'stroke-width': 2.6 }); fplot(svg, ax, o, function (x) { return Math.log10(kl) + x; }, { stroke: AMBER, 'stroke-width': 2.6 }); vline(svg, ax, o, Math.log10(E), c.muted); txt(svg, ax.X(Math.log10(E)) + 5, o.B - 8, 'Earth’s rotation', { anchor: 'start', size: fs(9), fill: c.muted }); vleg(svg, [[BLUE, 'rubidium atoms'], [AMBER, 'light, one turn of fibre']], o.L + 10, o.T + 10, fs, c.ink2);
      function f(v) { return Math.abs(v) > 0.01 ? p3(v) : sci(v, 2); }
      out.innerHTML = 'Rotate an interferometer and one path becomes longer than the other: the <strong>Sagnac effect</strong>. The Earth’s own rotation gives the atoms, enclosing ' + (la <= 3 ? p2(Math.pow(10, la)) + ' mm²' : '100 cm²') + ', a phase of <strong>' + f(ka * E) + ' rad</strong>, and light enclosing ' + p2(Math.pow(10, ll)) + ' m² a phase of <strong>' + f(kl * E) + ' rad</strong>. For equal areas atoms win by a factor of about 5 × 10¹⁰, the ratio of an atom’s rest energy to a photon’s. Light fights back with sheer scale: kilometres of coiled fibre and far more photons than there are atoms in a cloud. That is why optical gyroscopes still guide aircraft.' + NOTE + 'Phase = 2EAΩ/(ħc²), with E the rest energy of the atom or the energy of the photon. Axis at right angles to the area.</span>';
    }
    live(draw);
  }); };

  /* Figure: finding a tunnel */
  FIG['fig-qs6-tunnel'] = function (figEl) { mk(figEl, function (q) {
    var z = 2.5, s = 5, seed = 1, w = div('', q); buttons(q, ['Survey again'], function () { seed++; draw(); }); var ctr = div('fig-controls', q); sld(ctr, 'qs6-z', 'Depth of the tunnel’s centre', 1.5, 8, 0.5, z, 'm', function (x) { z = x; draw(); }); sld(ctr, 'qs6-s', 'Noise per reading', 1, 30, 1, s, 'µGal', function (x) { s = x; draw(); });
    var out = readout(q);
    function g(x) { return -2 * Math.PI * 6.674e-11 * 1 * 2000 * z / (x * x + z * z) / 1e-8; }
    function draw() {
      var r = warm(seed), P = [], x, ss = 0, sg = 0; for (x = -10; x <= 10.01; x += 0.5) { var v = g(x) + s * gauss(r); P.push([x, v]); ss += g(x) * g(x); sg += g(x) * v; } var snr = Math.sqrt(ss) / s, amp = sg / ss, c = C(), Y = 100, A = newSVG(w, q, 300, 'Gravity readings across a buried tunnel, with the ground below'), svg = A.svg, fs = A.fs, o = wide({ L: 58, R: A.W - 14, T: 14, B: 168, x0: -10, x1: 10, y0: -Y, y1: 50, yl: 'gravity change (µGal)', xt: [], yt: niceTicks(-Y, 50, 4) }, A.W), ax = axes(svg, c, fs, o), G1 = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      hline(svg, ax, o, 0, c.muted); P.forEach(function (p) { el('line', { x1: ax.X(p[0]), x2: ax.X(p[0]), y1: ax.Y(p[1] - s), y2: ax.Y(p[1] + s), stroke: BLUE, 'stroke-opacity': 0.35 }, G1); dot(G1, ax.X(p[0]), ax.Y(p[1]), 2.8, BLUE); }); fplot(svg, ax, o, g, { stroke: RED, 'stroke-width': 2.2 });
      var gy = 184, sc = 9.5; el('rect', { x: o.L, y: gy, width: o.R - o.L, height: 92, fill: AMBER, 'fill-opacity': 0.18 }, svg); el('line', { x1: o.L, y1: gy, x2: o.R, y2: gy, stroke: GREEN, 'stroke-width': 3 }, svg); el('ellipse', { cx: ax.X(0), cy: gy + z * sc, rx: ax.X(1) - ax.X(0), ry: sc, fill: c.surface, stroke: c.ink2, 'stroke-width': 1.5 }, svg); niceTicks(-10, 10, 4).forEach(function (t) { txt(svg, ax.X(t[0]), gy + 106, t[1] + (t[0] === 10 ? ' m' : ''), { size: fs(9.5), fill: c.muted }); });
      out.innerHTML = 'An empty tunnel 2 m across, centred <strong>' + num(z, 1) + ' m</strong> down, is missing mass, so gravity above it is weaker by up to <strong>' + num(-g(0), 0) + ' µGal</strong>, or ' + num(-g(0) / 0.981, 0) + ' billionths of g. With ' + s + ' µGal of noise on each of 41 readings, the whole survey sees it at a signal-to-noise ratio of <strong>' + num(snr, 1) + '</strong>: ' + (snr > 8 ? 'an unmistakable find.' : snr > 4 ? 'a clear find.' : snr > 2 ? 'a hint worth checking.' : 'lost in the noise.') + ' The dip widens and weakens as the tunnel gets deeper. Field instruments subtract two clouds of atoms at different heights, so that vibration and tides, which shake both alike, cancel out.' + NOTE + 'Long cylinder of radius 1 m in soil of density 2000 kg/m³; simulated readings every 0.5 m. Red: true signal.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-qs6'] = function (figEl) { quiz(figEl, [
    ['In a light-pulse atom interferometer, the beam splitters are…', 'Laser pulses', 'Half-silvered mirrors', 'Magnets', 'Thin gold films', 'A π/2 pulse kicks half of the wave.'],
    ['The usual pulse sequence is…', 'π/2, π, π/2', 'π, π, π', 'π/2, π/2, π/2', 'One long pulse', 'Split, redirect, recombine.'],
    ['The phase caused by gravity grows as…', 'T²', 'T', '√T', '1/T', 'φ = k g T².'],
    ['What acts as the ruler for falling atoms?', 'The laser wavelength', 'A steel scale', 'The atom’s size', 'The pulse length', 'The phase counts wavelengths of light.'],
    ['What usually limits an atom gravimeter in practice?', 'Vibration of the reference mirror', 'Too many atoms', 'The weight of the atoms', 'The colour of the vacuum chamber', 'The ruler shakes.'],
    ['A gradiometer compares two clouds of atoms to…', 'Cancel vibration common to both', 'Double the temperature', 'Measure time', 'Save laser power', 'Only the difference in gravity remains.'],
    ['The Sagnac effect lets an interferometer sense…', 'Rotation', 'Temperature', 'Charge', 'Colour', 'Phase is proportional to area times rotation rate.'],
    ['For the same area, atoms sense rotation better than light because…', 'An atom’s rest energy is far larger than a photon’s energy', 'Atoms are faster', 'Light has no phase', 'Atoms are charged', 'The ratio is about 5 × 10¹⁰.'],
    ['A buried tunnel shows up because…', 'Missing mass makes gravity slightly weaker', 'It reflects light', 'It is magnetic', 'It is warmer', 'The dip is tens of µGal.'],
    ['Rubidium-85 and rubidium-87 were dropped together to test…', 'Whether all objects fall alike', 'Which is radioactive', 'The speed of light', 'The age of the Earth', 'The equivalence principle.']
  ]); };
})();
