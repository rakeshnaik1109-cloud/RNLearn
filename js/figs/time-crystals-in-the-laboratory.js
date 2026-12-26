/* ==========================================================================
   RNLearn — Time Crystals and Photonic Time Crystals | Time Crystals in the Laboratory, Part 5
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
  /* Time Crystals shared helpers */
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
  function quiz(figEl, Q) { mk(figEl, function (q) { FIG.quiz(q, Q.map(function (a) { return { question: a[0], options: [a[1], a[2], a[3], a[4]], answer: 0, explanation: a[5] }; })); }); }
  function cmul(a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; }
  function cadd(a, b) { return [a[0] + b[0], a[1] + b[1]]; }
  function cabs2(a) { return a[0] * a[0] + a[1] * a[1]; }
  // spins: one kicked cycle of a large cluster in which every spin feels the average of all (exact for infinitely many spins)
  function kick(m, eps, J) { var a = Math.PI * (1 - eps), y = m[1] * Math.cos(a) - m[2] * Math.sin(a), z = m[1] * Math.sin(a) + m[2] * Math.cos(a), b = J * z; return [m[0] * Math.cos(b) - y * Math.sin(b), m[0] * Math.sin(b) + y * Math.cos(b), z]; }
  function kicks(eps, J, n, tilt) { var m = [Math.sin(tilt || 0), 0, Math.cos(tilt || 0)], z = [m[2]], i; for (i = 0; i < n; i++) { m = kick(m, eps, J); z.push(m[2]); } return z; }
  // strength of a series at frequency f (cycles per beat), 0..1
  function tone(z, f) { var a = 0, b = 0, W = 0; z.forEach(function (v, i) { var w = 0.5 - 0.5 * Math.cos(2 * Math.PI * (i + 0.5) / z.length); a += w * v * Math.cos(2 * Math.PI * f * i); b += w * v * Math.sin(2 * Math.PI * f * i); W += w; }); return Math.hypot(a, b) / W; }
  function rgbmix(a, b, t) { return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(a[i] + (b[i] - a[i]) * t); }).join(',') + ')'; }
  function redblue(v) { v = Math.max(-1, Math.min(1, v)); return v > 0 ? rgbmix([240, 240, 244], [37, 99, 235], v) : rgbmix([240, 240, 244], [220, 38, 38], -v); }
  function cell(svg, x, y, w, h, f) { return el('rect', { x: x.toFixed(1), y: y.toFixed(1), width: (w + 0.4).toFixed(1), height: (h + 0.4).toFixed(1), fill: f, 'shape-rendering': 'crispEdges' }, svg); }

  /* Series map */
  var SER_PART = 5;
  var SER_SLUGS = ['patterns-in-time', 'the-clock-that-cannot-be', 'every-second-beat', 'why-it-does-not-heat-up', 'time-crystals-in-the-laboratory', 'clocks-that-start-themselves', 'a-mirror-in-time', 'photonic-time-crystals', 'light-that-grows', 'the-future-of-time-crystals'];
  var SER_PARTS = [
    ['Patterns in Time', 'What a crystal is, and what it would mean in time.'],
    ['The Clock That Cannot Be', 'A bold idea and the proof against it.'],
    ['Every Second Beat', 'Matter that answers at half the rhythm.'],
    ['Why It Does Not Heat Up', 'Three ways to survive being shaken.'],
    ['Time Crystals in the Laboratory', 'Ions, diamonds, helium and qubits.'],
    ['Clocks That Start Themselves', 'A rhythm with no drummer.'],
    ['A Mirror in Time', 'Light when the whole world changes at once.'],
    ['Photonic Time Crystals', 'Gaps in momentum, not in colour.'],
    ['Light That Grows', 'Amplification without a laser medium.'],
    ['The Future of Time Crystals', 'What is hard, what is useful, what is hype.']
  ];
  var SER_SHORT = ['Patterns', 'No-go', 'Beats', 'Heat', 'Labs', 'Self-start', 'Time mirror', 'Bands', 'Growth', 'Future'];
  var SER_GROUPS = [[0, '#2563eb', 'Blue: the idea (Parts 1–2).'], [2, '#0d9488', 'Teal: matter with its own beat (3–6).'], [6, '#7c3aed', 'Purple: light in changing media (7–10).']];
  FIG['fig-tc-map'] = function (figEl) {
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
  var ERAS = [{ name: 'First sightings', color: '#0d9488' }, { name: 'Other matter', color: '#d97706' }, { name: 'Strict tests', color: '#7c3aed' }];
  var EVENTS = [
    { year: '2016', icon: '📨', era: 0, sec: 1, title: 'Two manuscripts', text: 'In September and October the reports on ions and on diamond appear online.' },
    { year: '2017', icon: '📰', era: 0, sec: 3, title: 'Back to back', text: 'Both appear in the same issue of the journal Nature.' },
    { year: '2018', icon: '🧊', era: 1, sec: 5, title: 'Superfluid helium', text: 'A state in helium-3 turns by itself after the drive is switched off.' },
    { year: '2018', icon: '🌫️', era: 1, sec: 5, title: 'In a cold gas', text: 'In Utrecht a pattern in both space and time is photographed in a cloud of ultracold atoms.' },
    { year: '2021', icon: '💎', era: 2, sec: 7, title: 'Nine nuclei', text: 'In Delft nine carbon nuclei in a diamond, controlled singly, form a time crystal.' },
    { year: '2022', icon: '💻', era: 2, sec: 6, title: 'Quantum computers', text: 'Results from 20 quantum bits at Google and 57 at IBM are published.' },
    { year: '2025', icon: '🌊', era: 1, sec: 5, title: 'Coupled to a wave', text: 'A time crystal in helium is connected with a mechanical oscillation.' },
    { year: '2026', icon: '🗺️', era: 2, sec: 6, title: 'In a plane', text: 'A time crystal with 144 quantum bits in two dimensions is published.' }
  ];
  FIG['fig-tc5-timeline'] = function (figEl) {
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
  /* Figure: exact chain of eight spins */
  FIG['fig-tc5-ions'] = function (figEl) { mk(figEl, function (q) {
    var e = 6, J = 0.25, N = 8, M = 256, n = 80, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tc5-e', 'Error of the kick', 0, 20, 1, e, '%', function (v) { e = v; draw(); }); sld(ctr, 'tc5-J', 'Force between spins', 0, 0.4, 0.05, J, '', function (v) { J = v; draw(); }); var out = readout(q);
    function chain() {
      var re = new Float64Array(M), im = new Float64Array(M), cs = [], sn = [], h = [0.42, 0.11, 0.93, 0.27, 0.71, 0.05, 0.58, 0.86], i, j, s, t, o = [], C0 = Math.cos(Math.PI / 2 * (1 - e / 100)), S0 = Math.sin(Math.PI / 2 * (1 - e / 100)); for (s = 0; s < M; s++) { var p = 0; for (i = 0; i < N; i++) { var a = s >> i & 1 ? -1 : 1; p += h[i] * a; for (j = i + 1; j < N; j++) p += J * a * (s >> j & 1 ? -1 : 1) / Math.pow(j - i, 1.5); } cs.push(Math.cos(p)); sn.push(-Math.sin(p)); } re[0] = 1;
      for (t = 0; t <= n; t++) { var z = [0, 0, 0, 0, 0, 0, 0, 0]; for (s = 0; s < M; s++) { var pr = re[s] * re[s] + im[s] * im[s]; for (i = 0; i < N; i++) z[i] += (s >> i & 1 ? -1 : 1) * pr; } o.push(z); for (i = 0; i < N; i++) { var b = 1 << i; for (s = 0; s < M; s++) if (!(s & b)) { var u = s | b, ar = re[s], ai = im[s], br = re[u], bi = im[u]; re[s] = C0 * ar + S0 * bi; im[s] = C0 * ai - S0 * br; re[u] = C0 * br + S0 * ai; im[u] = C0 * bi - S0 * ar; } } for (s = 0; s < M; s++) { var x = re[s]; re[s] = x * cs[s] - im[s] * sn[s]; im[s] = x * sn[s] + im[s] * cs[s]; } } return o;
    }
    function draw() {
      var o = chain(), c = C(), S = newSVG(w, q, 226, 'Eight spins over eighty kicks'), svg = S.svg, fs = S.fs, W = S.W, L = 52, wd = (W - L - 8) / (n + 1), i, t, m = 0; for (t = 0; t <= n; t++) for (i = 0; i < N; i++) cell(svg, L + t * wd, 8 + i * 22, wd, 21, redblue(o[t][i])); for (i = 0; i < N; i++) txt(svg, L - 8, 23 + i * 22, 'spin ' + (i + 1), { anchor: 'end', size: fs(9.5), fill: c.muted }); for (t = 0; t <= n; t += 20) txt(svg, L + (t + 0.5) * wd, 200, t, { size: fs(9.5), fill: c.muted }); txt(svg, (L + W) / 2, 218, 'kicks', { size: fs(10), fill: c.ink2 }); for (t = 61; t <= n; t++) o[t].forEach(function (v) { m += v * (t % 2 ? -1 : 1) / 160; });
      out.innerHTML = 'Of the beat of two, <strong>' + num(100 * m, 0) + ' %</strong> is left after 60 to 80 kicks. ' + (e === 0 ? 'With a perfect kick the stripes prove nothing. Set an error.' : J < 0.03 ? 'Without forces each spin goes astray by itself. The stripes fade and return with their colours exchanged.' : m > 0.7 ? 'The stripes remain clean, although every kick is wrong. The spins hold one another in step.' : m > 0.3 ? 'The beat weakens. With so few spins, order is never perfect.' : 'The error is too large for this force.') + NOTE + 'An exact quantum calculation for eight spins, each with its own small disturbance. The forces fade with distance as among real ions. Not measured data.</span>';
    }
    live(draw);
  }); };

  /* Figure: clocks with 2, 3, 4 positions */
  FIG['fig-tc5-three'] = function (figEl) { mk(figEl, function (q) {
    var m = 3, e = 5, J = 0, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['2 positions', '3 positions', '4 positions'], function (i) { m = i + 2; draw(); }); sld(ctr, 'tc5-f', 'Error of the kick', 0, 15, 1, e, '%', function (v) { e = v; draw(); }); sld(ctr, 'tc5-K', 'Attraction', 0, 2, 0.1, J, '', function (v) { J = v; draw(); }); var out = readout(q);
    function clock(n) { var re = new Array(m).fill(0), im = new Array(m).fill(0), U = [], a, b, k, t, o = [], x, y; re[0] = 1; for (a = 0; a < m; a++) { U.push([]); for (b = 0; b < m; b++) { x = 0; y = 0; for (k = 0; k < m; k++) { var g = k > m / 2 ? k - m : k, f = 2 * Math.PI * g / m * (a - b - 1 + e / 100); x += Math.cos(f) / m; y += Math.sin(f) / m; } U[a].push([x, y]); } } for (t = 0; t <= n; t++) { o.push(re.map(function (v, i) { return v * v + im[i] * im[i]; })); var R = [], I = []; for (a = 0; a < m; a++) { x = 0; y = 0; for (b = 0; b < m; b++) { x += U[a][b][0] * re[b] - U[a][b][1] * im[b]; y += U[a][b][0] * im[b] + U[a][b][1] * re[b]; } R.push(x); I.push(y); } for (a = 0; a < m; a++) { var p = J * (R[a] * R[a] + I[a] * I[a]), cc = Math.cos(p), s = Math.sin(p); re[a] = R[a] * cc - I[a] * s; im[a] = R[a] * s + I[a] * cc; } } return o; }
    function draw() {
      set(m - 2); var n = 48, o = clock(n), c = C(), S = newSVG(w, q, 216, 'Which position is occupied after each beat'), svg = S.svg, fs = S.fs, W = S.W, L = 30, wd = (W - L - 8) / (n + 1), hh = 152 / m, i, t, ok = 0; for (t = 0; t <= n; t++) for (i = 0; i < m; i++) cell(svg, L + t * wd, 10 + (m - 1 - i) * hh, wd, hh - 2, rgbmix([240, 240, 244], [13, 148, 136], o[t][i])); for (i = 0; i < m; i++) txt(svg, L - 8, 10 + (m - 0.5 - i) * hh + 4, 'ABCD'[i], { anchor: 'end', size: fs(11), fill: c.ink2 }); for (t = 0; t <= n; t += 12) txt(svg, L + (t + 0.5) * wd, 180, t, { size: fs(9.5), fill: c.muted }); txt(svg, (L + W) / 2, 200, 'beats', { size: fs(10), fill: c.ink2 }); for (t = 25; t <= n; t++) ok += o[t][t % m] / 24;
      out.innerHTML = 'Each beat pushes the spins on by one position, and after <strong>' + m + '</strong> beats all is as at the start. ' + (e === 0 ? 'The kick is perfect, so it works even without attraction.' : ok > 0.85 ? 'The staircase stays clean in spite of the error. A time crystal of period <strong>' + m + '</strong>.' : 'The staircase blurs, for the errors add up. Raise the attraction.') + NOTE + 'Calculated for very many quantum spins that all feel the average of the others. The first diamond experiment showed periods of two and three.</span>';
    }
    live(draw);
  }); };

  /* Figure: zoom on a long-lived precession */
  FIG['fig-tc5-mag'] = function (figEl) { mk(figEl, function (q) {
    var z = -5.5, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tc5-z', 'Time shown (power of ten)', -6, 3, 0.25, z, '', function (v) { z = v; draw(); }); var out = readout(q);
    function draw() {
      var T = Math.pow(10, z), f = 1e6, tau = 60, c = C(), S = newSVG(w, q, 230, 'Signal of a turning state in helium'), svg = S.svg, fs = S.fs, W = S.W, u = T < 1e-3 ? [1e6, 'µs'] : T < 1 ? [1e3, 'ms'] : [1, 's'], o = { L: 48, R: W - 14, T: 14, B: 186, x0: 0, x1: T * u[0], y0: -1.1, y1: 1.1, xl: 'time (' + u[1] + ')', yl: 'signal' }, ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, T * u[0], 5), yt: [[-1, '−1'], [0, '0'], [1, '1']] })); if (T * f < 60) fplot(svg, ax, o, function (x) { return Math.cos(2 * Math.PI * f * x / u[0]) * Math.exp(-x / u[0] / tau); }, { stroke: PURPLE, 'stroke-width': 2 }, 1600); else { var up = [], dn = [], i; for (i = 0; i <= 200; i++) { var x = i / 200 * T, y = Math.exp(-x / tau); up.push([x * u[0], y]); dn.unshift([x * u[0], -y]); } el('polygon', { points: up.concat(dn).map(function (p) { return ax.X(p[0]).toFixed(1) + ',' + ax.Y(p[1]).toFixed(1); }).join(' '), fill: PURPLE, 'fill-opacity': 0.55 }, svg); }
      var N = T * f; out.innerHTML = 'You see <strong>' + p2(T * u[0]) + ' ' + u[1] + '</strong>, that is ' + (N < 1e4 ? p2(N) : 'about 10' + sup(Math.round(z + 6))) + ' turns. ' + (N < 60 ? 'Each wave is one common turn of all the nuclei.' : T < 5 ? 'The turns lie so close that they merge into a band. Nothing seems to fade.' : 'Only now does one see that the signal slowly fades, because the state loses particles. The beat goes on to the last.') + NOTE + 'Typical round numbers: a million turns a second, fading in about a minute. Not measured data.</span>';
    }
    live(draw);
  }); };

  /* Figure: echo test */
  FIG['fig-tc5-echo'] = function (figEl) { mk(figEl, function (q) {
    var k = 0, p = 3, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Time crystal', 'Ordinary system'], function (i) { k = i; draw(); }); sld(ctr, 'tc5-p', 'Machine error per beat', 0, 6, 0.5, p, '%', function (v) { p = v; draw(); }); var out = readout(q);
    function draw() {
      set(k); var g = p / 100, own = function (t) { return k ? Math.exp(-t / 14) : 0.88 + 0.12 * Math.exp(-t / 4); }, mc = function (t) { return Math.pow(1 - g, t); }, c = C(), S = newSVG(w, q, 254, 'Raw signal, echo and corrected signal'), svg = S.svg, fs = S.fs, W = S.W, o = wide({ L: 50, R: W - 14, T: 14, B: 210, x0: 0, x1: 80, y0: 0, y1: 1.08, xl: 'beats', yl: 'strength of the beat' }, W, 640), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 80, 4), yt: [[0, '0'], [0.5, '0.5'], [1, '1']] })); fplot(svg, ax, o, function (t) { return own(t) * mc(t); }, { stroke: RED, 'stroke-width': 2.6 }, 200); fplot(svg, ax, o, function (t) { return mc(2 * t); }, { stroke: AMBER, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, 200); fplot(svg, ax, o, own, { stroke: BLUE, 'stroke-width': 3 }, 200); vleg(svg, [[RED, 'as measured'], [AMBER, 'forwards and back', '5 3'], [BLUE, 'machine taken out']], o.R - 128, k ? 40 : 62, fs, c.ink2);
      out.innerHTML = 'After 40 beats one measures only <strong>' + num(100 * own(40) * mc(40), 0) + ' %</strong>. Forwards and back leaves ' + num(100 * mc(80), 0) + ' %, all of it the fault of the machine. If that is taken out, <strong>' + num(100 * own(40), 0) + ' %</strong> remains. ' + (k ? 'This system loses its beat <strong>by itself</strong>. It is no time crystal.' : 'The beat itself does not fade. The machine is to blame, not the crystal.') + NOTE + 'A sketch of the idea with invented numbers. The correction divides the signal by the square root of the echo.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-tc5'] = function (figEl) { quiz(figEl, [
    ['Which two systems showed time crystals first?', 'Trapped ions and diamond', 'Ice and salt', 'Gold and silver', 'Water and oil', 'Both were published in 2017.'],
    ['How many ions were in the first experiment?', 'Ten', 'Two', 'A million', '57', 'Each could be seen singly.'],
    ['What was remarkable about the diamond?', 'It worked at room temperature', 'It was very large', 'It was perfectly pure', 'It glowed in the dark', 'Its flaws carried the spins.'],
    ['Which other period did the diamond show?', 'Three', 'Five', 'One half', 'Ten', 'Its spins have three positions.'],
    ['How long can the beat in superfluid helium last?', 'Up to some minutes', 'A nanosecond', 'A year', 'It never starts', 'That is about a hundred million turns.'],
    ['What was the 2025 helium crystal coupled to?', 'A wave on the surface of the liquid', 'A radio', 'A clock tower', 'Another planet', 'A first link with the outside world.'],
    ['Why did the Google team run things backwards?', 'To see how much the machine itself spoils', 'To save power', 'By mistake', 'To travel in time', 'Thus the machine’s errors can be taken out.'],
    ['What else did they test?', 'Many different starting states', 'Many colours', 'Many languages', 'Many diamonds', 'A real phase must not depend on a convenient start.'],
    ['What happens if the drive is switched off?', 'A discrete time crystal ceases to be one', 'It beats faster', 'It becomes a diamond', 'Nothing', 'The phase exists only under the drive.'],
    ['How many quantum bits had the crystal in a plane of 2026?', '144', '9', '20', 'A million', 'It was made on an IBM processor.']
  ]); };
})();
