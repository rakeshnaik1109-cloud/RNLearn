/* ==========================================================================
   RNLearn — Time Crystals and Photonic Time Crystals | Photonic Time Crystals, Part 8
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
  var SER_PART = 8;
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
  var ERAS = [{ name: 'Layers in space', color: '#2563eb' }, { name: 'Pumped waves', color: '#d97706' }, { name: 'Crystals in time', color: '#7c3aed' }];
  var EVENTS = [
    { year: '1887', icon: '🎼', era: 0, sec: 1, title: 'Waves in layers', text: 'Lord Rayleigh calculates how waves run through media with a periodic structure and finds a forbidden range.' },
    { year: '1958', icon: '📶', era: 1, sec: 6, title: 'Travelling pumps', text: 'Parametric amplifiers with travelling waves are proposed and built for radio technology.' },
    { year: '1987', icon: '💎', era: 0, sec: 1, title: 'Photonic crystals', text: 'Eli Yablonovitch and Sajeev John propose crystals that forbid light in all directions.' },
    { year: '2015', icon: '📟', era: 2, sec: 8, title: 'A gap is measured', text: 'In Mexico a gap in momentum is measured on a line for microwaves.' },
    { year: '2018', icon: '🧮', era: 2, sec: 3, title: 'Twisted bands', text: 'Eran Lustig, Yonatan Sharabi and Mordechai Segev show that the bands of photonic time crystals can carry a topological number.' },
    { year: '2024', icon: '🧐', era: 1, sec: 6, title: 'A sober comparison', text: 'Jacob Khurgin works out what is new and what is old.' },
    { year: '2025', icon: '🔔', era: 2, sec: 7, title: 'Resonance helps', text: 'It is shown that a resonance can open the gap extremely wide.' }
  ];
  FIG['fig-tc8-timeline'] = function (figEl) {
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
  // half the trace of the one-period matrix for D'' = -k² D/ε(t), ε = 1 + a cos 2t, period π
  function tcTrace(k, a, n) { var T = Math.PI, h = T / n, s = 0, c, i; for (c = 0; c < 2; c++) { var d = c ? 0 : 1, b = c ? 1 : 0; for (i = 0; i < n; i++) { var t = i * h, f0 = 1 / (1 + a * Math.cos(2 * t)), f1 = 1 / (1 + a * Math.cos(2 * t + h)), f2 = 1 / (1 + a * Math.cos(2 * t + 2 * h)), k1 = k * b, l1 = -k * d * f0, k2 = k * (b + h / 2 * l1), l2 = -k * (d + h / 2 * k1) * f1, k3 = k * (b + h / 2 * l2), l3 = -k * (d + h / 2 * k2) * f1, k4 = k * (b + h * l3), l4 = -k * (d + h * k3) * f2; d += h / 6 * (k1 + 2 * k2 + 2 * k3 + k4); b += h / 6 * (l1 + 2 * l2 + 2 * l3 + l4); } s += c ? b : d; } return s / 2; }
  function acosh(x) { return Math.log(x + Math.sqrt(x * x - 1)); }

  /* Figure: bands */
  FIG['fig-tc8-bands'] = function (figEl) { mk(figEl, function (q) {
    var a = 0.4, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tc8-a', 'Strength of the variation', 0, 0.8, 0.05, a, '', function (v) { a = v; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), pn = panes(q, 2, 256), S = newSVG(w, q, pn.H, 'Bands of a crystal in space and of a crystal in time'), svg = S.svg, fs = S.fs, P = [], lo = null, hi = null, i, j; for (i = 0; i <= 260; i++) { var u = 0.02 + i / 260 * 1.5, x = tcTrace(u, a, 60); if (Math.abs(x) >= 1) { if (u < 1.3) { if (lo === null) lo = u; hi = u; } P.push([u, null]); } else { var f = Math.acos(x) / Math.PI; P.push([u, u > (lo || 1.0) && u < 2 && (lo !== null ? u > lo : u > 1) ? 2 - f : f]); } }
      for (j = 0; j < 2; j++) { var o = ext(pn.P[j], { x0: 0, x1: j ? 1.5 : 1.5, y0: 0, y1: 1.5, xl: 'crests per length', yl: 'frequency' }), ax; if (lo !== null) el('rect', j ? { x: ax0(o, lo), y: o.T, width: ax0(o, hi) - ax0(o, lo), height: o.B - o.T, fill: AMBER, 'fill-opacity': 0.3 } : { x: o.L, y: ay0(o, hi), width: o.R - o.L, height: ay0(o, lo) - ay0(o, hi), fill: AMBER, 'fill-opacity': 0.3 }, svg); ax = axes(svg, c, fs, ext(o, { xt: [[0, '0'], [0.5, '0.5'], [1, '1'], [1.5, '1.5']], yt: [[0.5, '0.5'], [1, '1'], [1.5, '1.5']] })); var seg = [], cur = []; P.forEach(function (p) { if (p[1] === null) { if (cur.length > 1) seg.push(cur); cur = []; } else cur.push(j ? [p[0], p[1]] : [p[1], p[0]]); }); if (cur.length > 1) seg.push(cur); var g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T); seg.forEach(function (s) { poly(g, s, ax.X, ax.Y, { stroke: j ? PURPLE : BLUE, 'stroke-width': 3 }); }); txt(svg, o.L + 8, o.T + 14, j ? 'crystal in time' : 'crystal in space', { anchor: 'start', size: fs(11), weight: 600, fill: j ? PURPLE : BLUE }); }
      out.innerHTML = lo === null || a < 0.03 ? 'Without variation frequency and momentum are in proportion. There is no gap.' : 'In space (left) the <strong>frequencies</strong> from ' + num(lo, 2) + ' to ' + num(hi, 2) + ' are missing. In time (right) it is the <strong>momenta</strong> from ' + num(lo, 2) + ' to ' + num(hi, 2) + '. The amber band has turned by 90 degrees.' + ''; out.innerHTML += NOTE + 'Both follow from the same calculation with exchanged axes. In units of the first gap. For the crystal in time the unit of frequency is half the modulation frequency.</span>';
    }
    function ax0(o, v) { return o.L + (v - o.x0) / (o.x1 - o.x0) * (o.R - o.L); } function ay0(o, v) { return o.B - (v - o.y0) / (o.y1 - o.y0) * (o.B - o.T); }
    live(draw);
  }); };

  /* Figure: field in the gap */
  FIG['fig-tc8-gap'] = function (figEl) { mk(figEl, function (q) {
    var k = 1, a = 0.2, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tc8-k', 'Crests per length', 0.8, 1.2, 0.005, k, '', function (v) { k = v; draw(); }); sld(ctr, 'tc8-b', 'Modulation', 0, 0.4, 0.01, a, '', function (v) { a = v; draw(); }); var out = readout(q);
    function draw() {
      var N = 20, h = 0.04, n = Math.round(N * 2 * Math.PI / h), d = 1, b = 0, X = [], i, mx = 0; for (i = 0; i <= n; i++) { var t = i * h, e = function (s) { return 1 + a * Math.cos(2 * s); }; if (i % 3 === 0) { X.push([t / (2 * Math.PI), d / e(t)]); mx = Math.max(mx, Math.abs(d / e(t))); } var bm = b - h / 2 * k * d / e(t); d += h * k * bm; b = bm - h / 2 * k * d / e(t + h); } var tr = tcTrace(k, a, 60), g = Math.abs(tr) > 1 ? acosh(Math.abs(tr)) / Math.PI : 0, c = C(), S = newSVG(w, q, 250, 'Field at one place over time'), svg = S.svg, fs = S.fs, W = S.W, m = Math.max(1.6, mx * 1.08), o = { L: 54, R: W - 14, T: 40, B: 206, x0: 0, x1: N, y0: -m, y1: m, xl: 'time (oscillations)', yl: 'field' }, ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, N, 5), yt: niceTicks(-m, m, 4) })); polyline(svg, Array.apply(null, Array(600)).map(function (_, i) { return [o.L + i / 599 * (o.R - o.L), 20 - 12 * a / 0.4 * Math.cos(4 * Math.PI * i / 599 * N)]; }), { stroke: AMBER, 'stroke-width': 1.4 }); poly(svg, X, ax.X, ax.Y, { stroke: g > 0.001 ? RED : BLUE, 'stroke-width': 1.8 });
      out.innerHTML = g > 0.001 ? 'This wave lies <strong>in the gap</strong>. After 20 oscillations its field is up to <strong>' + p2(mx) + '</strong> times as large. It oscillates at exactly half the rhythm of the modulation (amber), whatever its wavelength within the gap.' : 'This wave lies <strong>outside</strong> the gap. ' + (a < 0.005 ? 'Without modulation it simply goes on.' : 'It swells a little and shrinks again, for it soon falls out of step with the modulation.') + NOTE + 'Calculated for a wave that at first runs forwards, in a material without losses.</span>'; if (g > 0.001) out.innerHTML += NOTE + 'Calculated for a wave that at first runs forwards, in a material without losses.</span>';
    }
    live(draw);
  }); };

  /* Figure: the price */
  FIG['fig-tc8-cost'] = function (figEl) { mk(figEl, function (q) {
    var l = -1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tc8-l', 'Depth (power of ten)', -5, -0.3, 0.1, l, '', function (v) { l = v; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 262, 'Oscillations to double the energy against modulation depth'), svg = S.svg, fs = S.fs, W = S.W, o = wide({ L: 62, R: W - 14, T: 16, B: 216, x0: -5, x1: 0, y0: -1, y1: 5, xl: 'modulation depth', yl: 'oscillations to double' }, W, 640), ax = axes(svg, c, fs, ext(o, { xt: [[-5, '10⁻⁵'], [-4, '10⁻⁴'], [-3, '0.1 %'], [-2, '1 %'], [-1, '10 %'], [0, '100 %']], yt: logT(0, 5, 1) })), f = function (x) { return Math.log10(Math.LN2 / Math.PI) - x; }, M = [[-4.2, 'electric field on a crystal'], [-3, 'laser pulse in glass'], [-0.5, W > 560 ? 'controlled capacitors' : 'capacitors']]; M.forEach(function (m, i) { var X = ax.X(m[0]); el('rect', { x: X - (o.R - o.L) * 0.045, y: o.T, width: (o.R - o.L) * 0.09, height: o.B - o.T, fill: [BLUE, TEAL, AMBER][i], 'fill-opacity': 0.13 }, svg); txt(svg, i === 2 ? X + 24 : X - 10, i === 2 ? o.T + 30 : o.B - 34 + 18 * i, m[1], { anchor: i === 2 ? 'end' : 'start', size: fs(10), fill: [BLUE, TEAL, AMBER][i] }); }); fplot(svg, ax, o, f, { stroke: PURPLE, 'stroke-width': 3 }, 50); dot(svg, ax.X(l), ax.Y(f(l)), 6.5, RED, c.surface); var a = Math.pow(10, l), n = Math.LN2 / Math.PI / a;
      out.innerHTML = 'With a depth of <strong>' + p2(100 * a) + ' %</strong> the gap is ' + p2(50 * a) + ' % wide. The energy doubles every <strong>' + (n < 100 ? p2(n) : Math.round(Number(n.toPrecision(2))).toLocaleString('en-US')) + '</strong> oscillations. ' + (a > 0.1 ? 'Such depths are reached in radio technology.' : a > 0.003 ? 'Between the two worlds.' : 'So long a time leaves losses ample opportunity to eat up the gain.') + NOTE + 'From the formula for weak modulation. The coloured strips show only the order of magnitude.</span>';
    }
    live(draw);
  }); };

  /* Figure: resonance */
  FIG['fig-tc8-reso'] = function (figEl) { mk(figEl, function (q) {
    var a = 0.15, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tc8-r', 'Modulation', 0.02, 0.3, 0.01, a, '', function (v) { a = v; draw(); }); var out = readout(q);
    function grow(k) { var T = Math.PI, n = 60, h = T / n, M = [], i, j, cc, y, F = function (y, t) { var E = y[0] - y[2]; return [y[1], -k * k * E, y[3], -(1 + a * Math.cos(2 * t)) * y[2] + 0.36 * E]; }, ad = function (u, v, s) { return [u[0] + s * v[0], u[1] + s * v[1], u[2] + s * v[2], u[3] + s * v[3]]; }; for (cc = 0; cc < 4; cc++) { y = [0, 0, 0, 0]; y[cc] = 1; for (i = 0; i < n; i++) { var t = i * h, k1 = F(y, t), k2 = F(ad(y, k1, h / 2), t + h / 2), k3 = F(ad(y, k2, h / 2), t + h / 2), k4 = F(ad(y, k3, h), t + h); for (j = 0; j < 4; j++) y[j] += h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]); } M.push(y); } var v = [0.3, 0.7, 0.2, 0.5], G = 0; for (i = 0; i < 300; i++) { var u = [0, 0, 0, 0]; for (cc = 0; cc < 4; cc++) for (j = 0; j < 4; j++) u[j] += M[cc][j] * v[cc]; var m = Math.hypot(u[0], u[1], u[2], u[3]); v = u.map(function (x) { return x / m; }); if (i >= 150) G += Math.log(m); } G = G / 150 / T; return G < 0.0035 ? 0 : G; }
    function draw() {
      var P = [], Q = [], i, k; for (i = 0; i <= 110; i++) { k = 0.05 + i / 110 * 4.95; P.push([k, grow(k)]); } for (i = 0; i <= 500; i++) { k = 0.6 + i / 500 * 0.9; var x = tcTrace(k, a, 40); Q.push([k, Math.abs(x) > 1.0002 ? acosh(Math.abs(x)) / Math.PI : 0]); } var mx = 0.09, c = C(), S = newSVG(w, q, 250, 'Growth against momentum with and without a resonance'), svg = S.svg, fs = S.fs, W = S.W, o = wide({ L: 54, R: W - 14, T: 14, B: 206, x0: 0, x1: 5, y0: 0, y1: mx, xl: 'crests per length', yl: 'growth per time' }, W, 640), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 5, 5), yt: niceTicks(0, mx, 4) })); poly(svg, [[0, 0]].concat(Q, [[5, 0]]), ax.X, ax.Y, { stroke: AMBER, 'stroke-width': 2.2 }); poly(svg, P, ax.X, ax.Y, { stroke: PURPLE, 'stroke-width': 2.8 }); vleg(svg, [[AMBER, 'ordinary material'], [PURPLE, 'with a resonance']], o.R - 150, o.T + 10, fs, c.ink2); var s = P.filter(function (p) { return p[0] > 1.5 && p[1] > 0; })[0];
      out.innerHTML = 'Both are modulated by <strong>' + num(100 * a, 0) + ' %</strong>. In the ordinary material only a narrow strip grows, about ' + num(50 * a, 1) + ' % wide. ' + (s ? 'With a resonance <strong>all</strong> waves beyond ' + num(s[0], 1) + ' grow, however short they are.' : 'With a resonance the modulation is still too weak to seize the short waves.') + ' Near the resonance the frequency hardly depends on the wavelength, so all of them fit the rhythm.' + NOTE + 'Calculated without losses, with the modulation at twice the resonance frequency. Growth in units of this frequency.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-tc8'] = function (figEl) { quiz(figEl, [
    ['What is changed periodically in a photonic time crystal?', 'The refractive index, everywhere at once', 'The place of the atoms', 'The temperature of the room', 'The colour of the lamp', 'The material stays uniform in space.'],
    ['Where does its gap lie?', 'In the momenta, that is, the wavelengths', 'In the frequencies', 'In space', 'It has none', 'That is why it is called a k-gap.'],
    ['Where does the gap of an ordinary photonic crystal lie?', 'In the frequencies', 'In the momenta', 'In time', 'In the middle of the stone', 'Certain colours cannot run in it.'],
    ['What does a wave do in the momentum gap?', 'It grows exponentially', 'It vanishes at once', 'It turns green', 'Nothing', 'The dying part is soon outdone by the growing one.'],
    ['At which frequency does it oscillate there?', 'At half the modulation frequency', 'At twice', 'At any', 'At zero', 'Like a swing with bending knees.'],
    ['How wide is the gap for a modulation of 20 %?', 'About 10 %', '20 %', '100 %', '0.2 %', 'Half the depth of the modulation.'],
    ['Why is it difficult with light?', 'The index can be changed only a little and must beat twice as fast as the light', 'Light is too heavy', 'Light has no frequency', 'Glass is too expensive', 'And losses eat up the gain.'],
    ['How does it differ from the usual parametric amplifier?', 'The whole material beats in step', 'It needs no energy', 'It works only in winter', 'Not at all', 'In the usual one the pump is a travelling wave.'],
    ['What does a resonance bring?', 'A far wider gap', 'More noise only', 'A smaller gap', 'A second colour', 'Many wavelengths then share nearly the same frequency.'],
    ['What was measured in Mexico in 2015?', 'A gap in momentum for microwaves', 'The first laser', 'A time crystal in ice', 'The speed of light', 'By Reyes-Ayona and Halevi.']
  ]); };
})();
