/* ==========================================================================
   RNLearn — Quantum Sensing | Squeezed Light and Gravitational Waves, Part 9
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
  var SER_PART = 9;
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
  var ERAS = [{ name: 'Theory', color: '#7c3aed' }, { name: 'First squeezing', color: '#2563eb' }, { name: 'In the detectors', color: '#0d9488' }];
  var EVENTS = [
    { year: '1981', icon: '💡', era: 0, sec: 5, title: 'Caves’s idea', text: 'Carlton Caves traces the noise of interferometers to the vacuum entering the dark port and proposes squeezing it.' },
    { year: '1985', icon: '🔬', era: 1, sec: 5, title: 'Squeezed light', text: 'Richart Slusher and colleagues produce squeezed light for the first time, using sodium atoms.' },
    { year: '2011', icon: '📉', era: 2, sec: 8, title: 'A better GEO600', text: 'Squeezed light improves the GEO600 detector in Germany.' },
    { year: '2015', icon: '🌀', era: 2, sec: 3, title: 'Gravitational waves', text: 'The two LIGO detectors record the merger of two black holes.' },
    { year: '2016', icon: '🏅', era: 1, sec: 7, title: '15 decibels', text: 'Henning Vahlbruch and colleagues measure noise 15 decibels below the vacuum level.' },
    { year: '2019', icon: '🔭', era: 2, sec: 8, title: 'Squeezing for discovery', text: 'LIGO and Virgo begin observing with squeezed light.' },
    { year: '2023', icon: '🎚️', era: 2, sec: 8, title: 'Both noises at once', text: 'LIGO turns the direction of squeezing with frequency and lowers quantum noise across the band.' }
  ];
  FIG['fig-qs9-timeline'] = function (figEl) {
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
  function dB(r) { return 20 * r / Math.LN10; } function rOf(d) { return d * Math.LN10 / 20; }

  /* Figure: the size of the signal */
  FIG['fig-qs9-size'] = function (figEl) { mk(figEl, function (q) {
    var lh = -21, L = 4, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'qs9-h', 'Strain of the wave, as log₁₀ h', -23, -18, 0.25, lh, '', function (x) { lh = x; draw(); }); sld(ctr, 'qs9-L', 'Length of each arm', 0.001, 4, 0.001, L, 'km', function (x) { L = x; draw(); });
    var out = readout(q), REF = [[-6, 'wavelength of the laser'], [-10, 'an atom'], [-14.8, 'a proton'], [-18, 'proton ÷ 1000']];
    function draw() {
      var d = Math.pow(10, lh) * L * 1000, ld = Math.log10(d), c = C(), pn = panes(q, 2, 250, [1, 1.35]), A = newSVG(w, q, pn.H, 'An interferometer stretched by a gravitational wave, and the change in arm length compared with small things'), svg = A.svg, fs = A.fs, p = pn.P[0], x0 = p.x + 70, y0 = p.y + 170, S = Math.min(130, p.w - 90), sx = S * 1.08, sy = S * 0.92;
      el('line', { x1: x0 - 50, y1: y0, x2: x0, y2: y0, stroke: RED, 'stroke-width': 2.5 }, svg); txt(svg, x0 - 48, y0 - 8, 'laser', { anchor: 'start', size: fs(9.5), fill: RED }); [[S, S, c.faint, '4 3'], [sx, sy, RED, null]].forEach(function (a) { el('line', { x1: x0, y1: y0, x2: x0 + a[0], y2: y0, stroke: a[2], 'stroke-width': 2, 'stroke-dasharray': a[3] || 'none' }, svg); el('line', { x1: x0, y1: y0, x2: x0, y2: y0 - a[1], stroke: a[2], 'stroke-width': 2, 'stroke-dasharray': a[3] || 'none' }, svg); }); el('line', { x1: x0 - 9, y1: y0 + 9, x2: x0 + 9, y2: y0 - 9, stroke: BLUE, 'stroke-width': 4 }, svg); el('rect', { x: x0 + sx, y: y0 - 11, width: 7, height: 22, fill: c.ink2 }, svg); el('rect', { x: x0 - 11, y: y0 - sy - 7, width: 22, height: 7, fill: c.ink2 }, svg); el('line', { x1: x0, y1: y0, x2: x0, y2: y0 + 32, stroke: RED, 'stroke-width': 1.2, 'stroke-dasharray': '2 3' }, svg); txt(svg, x0 + 8, y0 + 34, 'dark port, to detector', { anchor: 'start', size: fs(9.5), fill: c.muted });
      var o = ext(pn.P[1], { x0: -24, x1: -4 }), X = function (v) { return pn.P[1].x + 14 + (v + 24) / 20 * (pn.P[1].w - 28); }, yb = pn.P[1].y + 196; el('line', { x1: X(-24), y1: yb, x2: X(-4), y2: yb, stroke: c.muted }, svg); [-24, -20, -16, -12, -8, -4].forEach(function (t) { el('line', { x1: X(t), y1: yb, x2: X(t), y2: yb + 5, stroke: c.muted }, svg); txt(svg, X(t), yb + 19, '10' + sup(t), { size: fs(9.5), fill: c.muted }); }); txt(svg, (X(-24) + X(-4)) / 2, yb + 38, 'length (m)', { size: fs(10), fill: c.ink2 });
      REF.forEach(function (r, i) { var y = pn.P[1].y + 34 + i * 34; el('line', { x1: X(r[0]), y1: y, x2: X(r[0]), y2: yb, stroke: c.border, 'stroke-dasharray': '3 3' }, svg); dot(svg, X(r[0]), y, 4.5, BLUE); txt(svg, X(r[0]) - 9, y + 4, r[1], { anchor: 'end', size: fs(9.5), fill: c.ink2 }); }); el('line', { x1: X(ld), y1: pn.P[1].y + 14, x2: X(ld), y2: yb, stroke: RED, 'stroke-width': 2.4 }, svg);
      out.innerHTML = 'A gravitational wave stretches space one way while squeezing it the other. The strain h is the fractional change, so a pair of <strong>' + (L >= 1 ? num(L, 2) + ' km' : num(L * 1000, 0) + ' m') + '</strong> arms comes to differ by <strong>' + sci(d, 1) + ' m</strong> for h = ' + sci(Math.pow(10, lh), 1) + ', or ' + (d < 1.7e-15 ? '1/' + (1.7e-15 / d > 1e4 ? sci(1.7e-15 / d, 1) : p2(1.7e-15 / d)) + ' of the width of a proton' : p2(d / 1.7e-15) + ' proton widths') + ' (red line). The first wave ever detected peaked at about 10⁻²¹. Longer arms give a larger change, which is why LIGO’s are 4 km long.' + NOTE + 'ΔL = hL, for the best orientation. The stretching of the arms is enormously exaggerated in the drawing.</span>';
    }
    live(draw);
  }); };

  /* Figure: noise of the detector */
  FIG['fig-qs9-noise'] = function (figEl) { mk(figEl, function (q) {
    var P = 300, s = 0, fd = 0, w = div('', q), act = buttons(q, ['Fixed squeezing', 'Turned with frequency'], function (i) { fd = i; act(i); draw(); }), ctr = div('fig-controls', q); sld(ctr, 'qs9-p', 'Laser power in the arms', 25, 800, 25, P, 'kW', function (x) { P = x; draw(); }); sld(ctr, 'qs9-s', 'Squeezing', 0, 12, 1, s, 'dB', function (x) { s = x; draw(); });
    var out = readout(q); act(0); var gm = 2 * Math.PI * 450;
    function K(f) { var O = 2 * Math.PI * f, Os = 2 * Math.PI * 33 * Math.sqrt(P / 200); return Os * Os / (O * O) * gm * gm / (gm * gm + O * O); } function hs(f) { var O = 2 * Math.PI * f; return Math.sqrt(8 * 1.0546e-34 / (40 * O * O * 1.6e7)); }
    function asd(f, a, b) { var k = K(f); return hs(f) * Math.sqrt(0.5 * (a / k + b * k)); }
    function draw() {
      var a = Math.pow(10, -s / 10), b = fd ? a : 1 / a, c = C(), A = newSVG(w, q, 280, 'Quantum noise of a gravitational-wave detector against frequency'), svg = A.svg, fs = A.fs, o = wide({ L: 60, R: A.W - 14, T: 14, B: 236, x0: 0.9, x1: 3.5, y0: -24.3, y1: -21, xl: 'frequency (Hz)', yl: 'noise as strain (1/√Hz)', xt: [[1, '10'], [2, '100'], [3, '1000']], yt: logT(-24, -21, 1) }, A.W), ax = axes(svg, c, fs, o);
      function L(fn) { return function (x) { return Math.log10(fn(Math.pow(10, x))); }; } fplot(svg, ax, o, L(hs), { stroke: c.muted, 'stroke-width': 1.6, 'stroke-dasharray': '3 3' }); fplot(svg, ax, o, L(function (f) { return hs(f) * Math.sqrt(0.5 * a / K(f)); }), { stroke: BLUE, 'stroke-width': 1.5, 'stroke-dasharray': '6 3' }); fplot(svg, ax, o, L(function (f) { return hs(f) * Math.sqrt(0.5 * b * K(f)); }), { stroke: AMBER, 'stroke-width': 1.5, 'stroke-dasharray': '6 3' }); if (s > 0) fplot(svg, ax, o, L(function (f) { return asd(f, 1, 1); }), { stroke: c.faint, 'stroke-width': 2.4 }); fplot(svg, ax, o, L(function (f) { return asd(f, a, b); }), { stroke: RED, 'stroke-width': 2.8 });
      vleg(svg, [[RED, 'total quantum noise'], [BLUE, 'shot noise', '6 3'], [AMBER, 'radiation pressure', '6 3'], [c.muted, 'standard quantum limit', '3 3']], o.R - Math.min(190, A.W * 0.44), o.T + 10, fs, c.ink2); function rt(f) { return asd(f, 1, 1) / asd(f, a, b); }
      out.innerHTML = 'Photons arrive at random, which blurs the reading (<strong>shot noise</strong>, dominant at high frequency), and they also push the mirrors at random (<strong>radiation pressure</strong>, dominant at low frequency). More power lowers the first and raises the second. ' + (s === 0 ? 'Now add some squeezing.' : 'With <strong>' + s + ' dB</strong> of squeezing ' + (fd ? 'turned to suit each frequency, both noises fall, and the noise is ' + num(rt(20), 1) + ' times lower at 20 Hz and ' + num(rt(500), 1) + ' times lower at 500 Hz.' : 'the noise is ' + num(rt(500), 1) + ' times lower at 500 Hz but ' + (rt(20) < 1 ? num(1 / rt(20), 1) + ' times <strong>higher</strong>' : num(rt(20), 1) + ' times lower') + ' at 20 Hz.')) + NOTE + 'Simplified quantum noise of a detector like LIGO: 4 km arms, 40 kg mirrors, no losses. Real detectors also have thermal and seismic noise, which dominate at low frequency.</span>';
    }
    live(draw);
  }); };

  /* Figure: squeezing the vacuum */
  FIG['fig-qs9-ellipse'] = function (figEl) { mk(figEl, function (q) {
    var d = 6, an = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'qs9-d', 'Squeezing', 0, 12, 1, d, 'dB', function (x) { d = x; draw(); }); sld(ctr, 'qs9-an', 'Angle of the ellipse', 0, 90, 5, an, '°', function (x) { an = x; draw(); });
    var out = readout(q);
    function draw() {
      var r = rOf(d), t = rad(an), a = Math.exp(-r), b = Math.exp(r), rn = warm(12), c = C(), pn = panes(q, 2, 250, [1, 1.5]), A = newSVG(w, q, pn.H, 'Squeezed vacuum as an ellipse of noise, and noise readings over time'), svg = A.svg, fs = A.fs, p = pn.P[0], cx = p.x + p.w / 2, cy = p.y + 112, u = 19, G1 = clipG(svg, cx - 105, cy - 105, 210, 210), Q = [], i;
      function pt(x, y) { return [cx + u * (x * Math.cos(t) - y * Math.sin(t)), cy - u * (x * Math.sin(t) + y * Math.cos(t))]; } el('line', { x1: cx - 100, x2: cx + 100, y1: cy, y2: cy, stroke: c.border }, svg); el('line', { x1: cx, x2: cx, y1: cy - 100, y2: cy + 100, stroke: c.border }, svg); for (i = 0; i < 260; i++) { var z = pt(a * gauss(rn), b * gauss(rn)); dot(G1, z[0], z[1], 1.6, BLUE); } for (i = 0; i <= 72; i++) Q.push(pt(a * Math.cos(i / 36 * Math.PI), b * Math.sin(i / 36 * Math.PI))); polyline(G1, Q, { stroke: RED, 'stroke-width': 2.2 }); el('circle', { cx: cx, cy: cy, r: u, fill: 'none', stroke: c.ink2, 'stroke-dasharray': '3 3', 'stroke-width': 1.5 }, svg); txt(svg, cx + 98, cy + 14, 'signal', { anchor: 'end', size: fs(9.5), fill: c.muted }); txt(svg, cx, p.y + 236, 'dashed: ordinary vacuum', { size: fs(9.5), fill: c.muted });
      var sd = Math.sqrt(a * a * Math.cos(t) * Math.cos(t) + b * b * Math.sin(t) * Math.sin(t)), o = ext(pn.P[1], { x0: 0, x1: 200, y0: -10, y1: 10, xl: 'reading number', yl: 'noise in the signal', xt: niceTicks(0, 200, 4), yt: niceTicks(-10, 10, 4) }), ax = axes(svg, c, fs, o), Y = [], r2 = warm(3); for (i = 0; i <= 200; i++) Y.push([ax.X(i), ax.Y(sd * gauss(r2))]); polyline(clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), Y, { stroke: BLUE, 'stroke-width': 1.4 }); [-1, 1].forEach(function (s) { hline(svg, ax, o, s, c.ink2); });
      out.innerHTML = 'Even empty space has fluctuations in the two parts of its light field, equal in size (dashed circle). Their product cannot be reduced, but one can be traded for the other. At <strong>' + d + ' dB</strong> the narrow side is ' + num(a, 2) + ' of the vacuum level and the wide side ' + num(b, 2) + ' times it. With the ellipse turned by ' + an + '° the detector sees noise of <strong>' + num(sd, 2) + '</strong> times the vacuum: ' + (d === 0 ? 'no change.' : sd < 0.995 ? 'quieter than darkness.' : sd > 1.005 ? 'worse than doing nothing. The angle has to be controlled precisely.' : 'no change.') + NOTE + 'Units: standard deviation of ordinary vacuum = 1. Simulated readings.</span>';
    }
    live(draw);
  }); };

  /* Figure: loss */
  FIG['fig-qs9-loss'] = function (figEl) { mk(figEl, function (q) {
    var d = 12, l = 20, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'qs9-g', 'Squeezing made', 1, 20, 1, d, 'dB', function (x) { d = x; draw(); }); sld(ctr, 'qs9-o', 'Light lost on the way', 0, 60, 1, l, '%', function (x) { l = x; draw(); });
    var out = readout(q); function V(d, l) { return (1 - l / 100) * Math.pow(10, -d / 10) + l / 100; }
    function draw() {
      var c = C(), A = newSVG(w, q, 250, 'Squeezing that survives against light lost'), svg = A.svg, fs = A.fs, o = wide({ L: 58, R: A.W - 14, T: 14, B: 206, x0: 0, x1: 60, y0: 0, y1: 20, xl: 'light lost (%)', yl: 'squeezing left (dB)' }, A.W), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 60, 6), yt: niceTicks(0, 20, 4) }));
      [[6, TEAL], [10, BLUE], [15, PURPLE]].forEach(function (s) { fplot(svg, ax, o, function (x) { return -10 * Math.log10(V(s[0], x)); }, { stroke: s[1], 'stroke-width': 1.6, 'stroke-opacity': 0.7 }); }); fplot(svg, ax, o, function (x) { return -10 * Math.log10(V(d, x)); }, { stroke: RED, 'stroke-width': 2.8 }); var left = -10 * Math.log10(V(d, l)); dot(svg, ax.X(l), ax.Y(left), 5.5, RED, c.surface); vleg(svg, [[RED, d + ' dB made'], [PURPLE, '15 dB made'], [BLUE, '10 dB made'], [TEAL, '6 dB made']], o.R - 110, o.T + 10, fs, c.ink2);
      out.innerHTML = 'Squeezing lives in the relations between photons. Every photon lost is replaced by ordinary vacuum, which brings its full noise. Of the <strong>' + d + ' dB</strong> made, losing ' + l + ' % of the light leaves <strong>' + num(left, 1) + ' dB</strong>. ' + (l > 0 ? 'However strong the squeezing, ' + l + ' % loss can never leave more than <strong>' + num(-10 * Math.log10(l / 100), 1) + ' dB</strong>.' : 'Nothing is lost, so all of it survives.') + ' That makes each lens, mirror coating and detector in the path matter.' + NOTE + 'Noise power left = (1 − loss) × squeezed noise + loss, relative to vacuum.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-qs9'] = function (figEl) { quiz(figEl, [
    ['A strain of 10⁻²¹ changes a 4 km arm by about…', '4 × 10⁻¹⁸ m', '4 mm', '4 × 10⁻⁹ m', '4 × 10⁻³⁰ m', 'Far less than a proton’s width.'],
    ['Shot noise comes from…', 'The random arrival of photons', 'Earthquakes', 'Heat in the mirrors', 'Passing cars', 'It matters most at high frequencies.'],
    ['Radiation-pressure noise comes from…', 'Photons pushing the mirrors at random', 'Air pressure', 'Sound', 'The laser’s colour', 'It matters most at low frequencies.'],
    ['Raising the laser power…', 'Lowers shot noise but raises radiation-pressure noise', 'Lowers both', 'Raises both', 'Changes neither', 'That trade sets the standard quantum limit.'],
    ['Where does the quantum noise enter an interferometer?', 'Through the unused dark port', 'Through the floor', 'Through the laser cable', 'Through the computer', 'Caves showed it in 1981.'],
    ['Squeezed light has…', 'Less noise in one property and more in another', 'Less noise in everything', 'More photons', 'A shorter wavelength', 'The uncertainty principle is respected.'],
    ['3 dB of squeezing lowers the noise power by about…', 'Half', 'A tenth', 'Three times', '3 per cent', '10^(−0.3) ≈ 0.5.'],
    ['What limits useful squeezing most?', 'Loss of light', 'The colour of the mirrors', 'The time of day', 'The length of the cable', 'Lost light is replaced by ordinary vacuum.'],
    ['Why must squeezing be turned with frequency?', 'Different noises dominate at low and high frequency', 'The laser changes colour', 'The Earth rotates', 'Mirrors get hot', 'A filter cavity rotates the ellipse.'],
    ['If a detector sees 1.2 times further, it surveys a volume larger by…', 'About 1.7 times', '1.2 times', '1.44 times', '12 times', '1.2³ ≈ 1.73.']
  ]); };
})();
