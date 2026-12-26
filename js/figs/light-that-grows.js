/* ==========================================================================
   RNLearn — Time Crystals and Photonic Time Crystals | Light That Grows, Part 9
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
  var SER_PART = 9;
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
  var ERAS = [{ name: 'Theory', color: '#2563eb' }, { name: 'Microwaves', color: '#d97706' }, { name: 'Towards light', color: '#7c3aed' }];
  var EVENTS = [
    { year: '2015', icon: '📟', era: 1, sec: 4, title: 'The gap', text: 'A gap in momentum is measured on a modulated line for microwaves.' },
    { year: '2022', icon: '⚛️', era: 0, sec: 6, title: 'An atom inside', text: 'Theory predicts amplified emission from atoms and electrons in photonic time crystals.' },
    { year: '2022', icon: '🧾', era: 0, sec: 8, title: 'The bill', text: 'Hayran, Khurgin and Monticone work out how much energy the modulation needs.' },
    { year: '2023', icon: '🪟', era: 1, sec: 4, title: 'On a surface', text: 'Growth in the momentum gap is shown on a flat, artificial surface.' },
    { year: '2025', icon: '🧵', era: 1, sec: 7, title: 'In a strip line', text: 'Growth and signs of a seam in time are reported from Chengdu.' },
    { year: '2026', icon: '📈', era: 1, sec: 4, title: 'Net gain', text: 'A preprint reports more power at the output than at the input over a wide band.' },
    { year: '2026', icon: '✨', era: 2, sec: 5, title: 'Light drives light', text: 'With terahertz pulses the losses of a gold pattern are cut by more than half.' }
  ];
  FIG['fig-tc9-timeline'] = function (figEl) {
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
  /* Figure: race with losses */
  FIG['fig-tc9-race'] = function (figEl) { mk(figEl, function (q) {
    var a = 8, lQ = 1.6, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tc9-a', 'Modulation depth', 0, 40, 1, a, '%', function (v) { a = v; draw(); }); sld(ctr, 'tc9-Q', 'Quality Q (power of ten)', 0.7, 3, 0.05, lQ, '', function (v) { lQ = v; draw(); }); var out = readout(q);
    function draw() {
      var Q = Math.pow(10, lQ), dB = 20 / Math.LN10, up = a / 100 / 4 * 2 * Math.PI * dB, dn = Math.PI / Q * dB, net = up - dn, c = C(), S = newSVG(w, q, 254, 'Gain and loss over time'), svg = S.svg, fs = S.fs, W = S.W, o = wide({ L: 54, R: W - 14, T: 14, B: 210, x0: 0, x1: 30, y0: -40, y1: 40, xl: 'time (oscillations)', yl: 'strength (dB)' }, W, 640), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 30, 6), yt: [[-40, '−40'], [-20, '−20'], [0, '0'], [20, '20'], [40, '40']] })); hline(svg, ax, o, 0, c.muted); [[up, GREEN, '6 4', 2], [-dn, RED, '6 4', 2], [net, PURPLE, 'none', 3.4]].forEach(function (l) { fplot(svg, ax, o, function (x) { return l[0] * x; }, { stroke: l[1], 'stroke-width': l[3], 'stroke-dasharray': l[2] }, 60); }); vleg(svg, [[GREEN, 'modulation alone', '5 3'], [RED, 'losses alone', '5 3'], [PURPLE, 'both together']], o.L + 12, net > 0.9 ? o.B - 44 : o.T + 10, fs, c.ink2);
      out.innerHTML = 'Q is <strong>' + Math.round(Q) + '</strong>, so the threshold lies at a depth of <strong>' + p2(200 / Q) + ' %</strong>. ' + (Math.abs(net) < 0.03 ? 'Gain and loss are just in balance.' : net > 0 ? 'The modulation wins. The energy doubles every <strong>' + p2(3.0103 / net) + '</strong> oscillations.' : 'The losses win. The wave fades, though more slowly than without modulation.') + ' 10 dB mean ten times the energy.' + NOTE + 'For a wave in the middle of the gap and weak modulation.</span>';
    }
    live(draw);
  }); };

  /* Figure: resonator with reduced loss */
  FIG['fig-tc9-thz'] = function (figEl) { mk(figEl, function (q) {
    var g = 50, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tc9-g', 'Modulation (part of the threshold)', 0, 95, 5, g, '%', function (v) { g = v; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), pn = panes(q, 2, 236, [1.4, 1]), S = newSVG(w, q, pn.H, 'Ringing of a resonator and width of its line'), svg = S.svg, fs = S.fs, t0 = 3, k = 1 - g / 100, o = ext(pn.P[0], { x0: 0, x1: 15, y0: -1.1, y1: 1.1, xl: 'time (ps)', yl: 'field' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 15, 5), yt: [[-1, '−1'], [0, '0'], [1, '1']] })); fplot(svg, ax, o, function (t) { return Math.cos(2 * Math.PI * t) * Math.exp(-t * k / t0); }, { stroke: PURPLE, 'stroke-width': 1.8 }, 900); [1, -1].forEach(function (s) { fplot(svg, ax, o, function (t) { return s * Math.exp(-t / t0); }, { stroke: c.muted, 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }, 100); });
      var gm = 1 / (2 * Math.PI * t0), o2 = ext(pn.P[1], { x0: 0.7, x1: 1.3, y0: 0, y1: 1.1, xl: 'frequency (THz)', yl: 'response' }), a2 = axes(svg, c, fs, ext(o2, { xt: [[0.8, '0.8'], [1, '1'], [1.2, '1.2']], yt: [[0, '0'], [0.5, '0.5'], [1, '1']] })), L = function (x, y) { return y * y / (y * y + (x - 1) * (x - 1)); }; fplot(svg, a2, o2, function (x) { return L(x, gm); }, { stroke: c.muted, 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }, 300); fplot(svg, a2, o2, function (x) { return L(x, gm * k); }, { stroke: PURPLE, 'stroke-width': 2.6 }, 600);
      out.innerHTML = 'The field rings for <strong>' + num(t0 / k, 1) + ' ps</strong> instead of ' + t0 + ' ps, and the losses are ' + (g ? '<strong>' + g + ' %</strong> lower' : 'as they always were') + '. The line is narrower by the same measure. ' + (g === 50 ? 'The experiment of 2026 got a little further than this.' : g > 90 ? 'Just before the threshold. Beyond it the resonator would begin to swing by itself.' : g < 50 ? '' : 'This is more than half way to an amplifier.') + NOTE + 'Dashed: without modulation. For the part of the wave that is in step with the modulation. The other part fades faster. Sample numbers, not measured data.</span>';
    }
    live(draw);
  }); };

  /* Figure: noise to tone */
  FIG['fig-tc9-noise'] = function (figEl) { mk(figEl, function (q) {
    var t = 20, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tc9-t', 'Time', 0, 80, 1, t, 'oscillations', function (v) { t = v; draw(); }); var out = readout(q), r = warm(5), R = []; for (var i = 0; i < 160; i++) R.push(-0.5 * (Math.log(1 - 0.999 * r()) + Math.log(1 - 0.999 * r())));
    function draw() {
      var g0 = 0.025, P = R.map(function (v, i) { var d = (i + 0.5) / 160 * 0.12 - 0.06, x = g0 * g0 - d * d, T = 2 * Math.PI * t; if (x > 0) { var s = Math.sqrt(x), e = Math.min(300, s * T); return v * (1 + 2 * Math.pow(g0 * Math.sinh(e) / s, 2)); } var s2 = Math.sqrt(-x) + 1e-9; return v * (1 + 2 * Math.pow(g0 * Math.sin(s2 * T) / s2, 2)); }), mx = Math.max.apply(null, P), c = C(), S = newSVG(w, q, 246, 'Spectrum of growing noise'), svg = S.svg, fs = S.fs, W = S.W, o = wide({ L: 54, R: W - 14, T: 14, B: 202, x0: 0.94, x1: 1.06, y0: 0, y1: 1.08, xl: 'momentum (middle of the gap = 1)', yl: 'energy (highest = 1)' }, W, 640), X0 = o.L + (1 - g0 - 0.94) / 0.12 * (o.R - o.L); el('rect', { x: X0, y: o.T, width: 2 * g0 / 0.12 * (o.R - o.L), height: o.B - o.T, fill: AMBER, 'fill-opacity': 0.18 }, svg); var ax = axes(svg, c, fs, ext(o, { xt: [[0.96, '0.96'], [0.98, '0.98'], [1, '1'], [1.02, '1.02'], [1.04, '1.04']], yt: [[0, '0'], [0.5, '0.5'], [1, '1']] })), b = (o.R - o.L) / 160, W1 = 0, W2 = 0, gl = 0; P.forEach(function (v, i) { var h = v / mx * (o.B - o.T) / 1.08; el('rect', { x: o.L + i * b, y: o.B - h, width: Math.max(0.8, b - 0.4), height: h, fill: PURPLE }, svg); W1 += v; W2 += v * v; }); gl = W1 / R.reduce(function (a, b) { return a + b; }, 0); void ax;
      out.innerHTML = 'After <strong>' + t + '</strong> oscillations the noise has ' + (gl < 1.05 ? 'its starting energy' : '<strong>' + (gl < 1e4 ? Math.round(gl).toLocaleString('en-US') : '10' + sup(Math.round(Math.log10(gl)))) + '</strong> times its starting energy') + '. ' + (t < 6 ? 'All momenta are still about equally strong. It hisses.' : t < 30 ? 'The gap (amber) stands out. Outside it nothing grows for long.' : 'The middle has outrun the rest. What was a hiss is becoming a <strong>tone</strong>, always at half the modulation frequency.') + NOTE + 'Modulation 10 %, random starting noise, no losses. The scale is adjusted so that the highest bar is always 1.</span>';
    }
    live(draw);
  }); };

  /* Figure: slip of the modulation */
  FIG['fig-tc9-slip'] = function (figEl) { mk(figEl, function (q) {
    var p = 180, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tc9-p', 'Slip of the beat', 0, 360, 10, p, '°', function (v) { p = v; draw(); }); var out = readout(q);
    function draw() {
      var a = 0.16, h = 0.02, N = 45, n = Math.round(N * 2 * Math.PI / h), x = Math.SQRT1_2, v = -Math.SQRT1_2, E = [], i, ts = 20 * 2 * Math.PI, F = function (t, x) { return -(1 + a * Math.cos(2 * t + (t > ts ? p * Math.PI / 180 : 0))) * x; }; for (i = 0; i <= n; i++) { var t = i * h; if (i % 157 === 0) E.push([t / (2 * Math.PI), Math.log10(x * x + v * v)]); var vm = v + h / 2 * F(t, x); x += h * vm; v = vm + h / 2 * F(t + h, x); } var pk = 0, en = E[E.length - 1][1]; E.forEach(function (e) { if (Math.abs(e[0] - 20) < 0.6) pk = Math.max(pk, e[1]); }); var c = C(), S = newSVG(w, q, 254, 'Energy of a wave before and after a slip of the beat'), svg = S.svg, fs = S.fs, W = S.W, o = wide({ L: 54, R: W - 14, T: 14, B: 210, x0: 0, x1: N, y0: -2, y1: 10, xl: 'time (oscillations)', yl: 'energy' }, W, 640), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, N, 5), yt: logT(-2, 10, 2) })); vline(svg, ax, o, 20, AMBER); txt(svg, ax.X(20) + 6, o.T + 12, 'the slip', { anchor: 'start', size: fs(10.5), fill: AMBER }); poly(clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), E, ax.X, ax.Y, { stroke: PURPLE, 'stroke-width': 2.8 });
      var d = Math.abs(p - 180); out.innerHTML = 'Up to the slip the energy grows to about 10' + sup(Math.round(pk)) + ' times its start. ' + (d >= 170 ? 'The beat goes on as before, and so does the growth.' : d <= 20 ? 'Then the beat slips by half a period, and every push comes at the wrong moment. The wave <strong>shrinks</strong>. It has its peak exactly at the seam.' : d < 90 ? 'After the slip it shrinks at first, and then finds its step again.' : 'The slip costs it a little time, then it goes on growing.') + ' In the end every wave in the gap grows again, for it always contains a small part that is in step.' + NOTE + 'Calculated for a wave in the middle of the gap, modulation 16 %, no losses.</span>'; void en;
    }
    live(draw);
  }); };

  FIG['fig-quiz-tc9'] = function (figEl) { quiz(figEl, [
    ['Where does the energy of the growing wave come from?', 'From the modulation', 'From nowhere', 'From excited atoms', 'From the vacuum', 'Whoever makes the material beat pays for it.'],
    ['When does a wave gain on balance?', 'If the depth exceeds 2/Q', 'Always', 'If it is red', 'Never', 'The growth must beat the losses.'],
    ['Why did microwaves succeed first?', 'Capacitors can be changed strongly and losses are low', 'They are safer', 'They are visible', 'They need no source', 'With light both are much harder.'],
    ['Which trick did the team of 2023 use?', 'A flat surface instead of a volume', 'A longer cable', 'A colder room', 'A mirror', 'A surface is easy to drive in step.'],
    ['What did the terahertz experiment of 2026 achieve?', 'It cut the losses by more than half', 'It built a laser for visible light', 'It stopped time', 'It disproved the theory', 'It was not yet a net amplifier.'],
    ['What modulated the material there?', 'Strong terahertz pulses', 'A motor', 'A keyboard', 'Sound', 'Light modulated light.'],
    ['What becomes of noise in the gap?', 'An almost pure tone', 'Silence', 'White light', 'Nothing', 'The middle grows fastest.'],
    ['At which frequency is this tone?', 'Half the modulation frequency', 'That of the atom', 'Twice the modulation', 'It wanders', 'Whatever the source is.'],
    ['What happens if the beat slips by half a period?', 'The wave shrinks again', 'It grows faster', 'It stops at once', 'It turns blue', 'It has its peak at the seam.'],
    ['What did Hayran, Khurgin and Monticone point out?', 'Fast, strong modulation costs much energy', 'Light has no energy', 'Gaps do not exist', 'Metals are free of loss', 'In the end it turns into heat.']
  ]); };
})();
