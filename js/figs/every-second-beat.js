/* ==========================================================================
   RNLearn — Time Crystals and Photonic Time Crystals | Every Second Beat, Part 3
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
  var SER_PART = 3;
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
  var ERAS = [{ name: 'Doubled rhythms', color: '#d97706' }, { name: 'Theory of driven matter', color: '#0d9488' }];
  var EVENTS = [
    { year: '1831', icon: '🫧', era: 0, sec: 3, title: 'Ripples', text: 'Michael Faraday shakes liquids and sees ripples at half the rhythm.' },
    { year: '1883', icon: '📐', era: 0, sec: 6, title: 'Floquet', text: 'Gaston Floquet studies equations whose coefficients repeat periodically. The theory of driven systems rests on them.' },
    { year: '1883', icon: '🎻', era: 0, sec: 3, title: 'Rayleigh explains it', text: 'Lord Rayleigh explains how a vibration is kept up by a change at twice its rhythm.' },
    { year: '2016', icon: '🧭', era: 1, sec: 6, title: 'A new phase', text: 'Khemani and colleagues sort the phases of driven quantum systems and find one that repeats only after two beats.' },
    { year: '2016', icon: '⏳', era: 1, sec: 6, title: 'The name', text: 'Else, Bauer and Nayak recognise a time crystal in it.' },
    { year: '2017', icon: '📋', era: 1, sec: 4, title: 'A recipe', text: 'Norman Yao and colleagues say what to measure in the laboratory: a line that does not move.' },
    { year: '2020', icon: '🎲', era: 1, sec: 6, title: 'Without quanta', text: 'It is shown that ordinary driven systems with noise can also be very nearly time crystals.' }
  ];
  FIG['fig-tc3-timeline'] = function (figEl) {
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
  /* Figure: swing (Mathieu oscillator with damping and a stiffening of the swing at large angle) */
  FIG['fig-tc3-swing'] = function (figEl) { mk(figEl, function (q) {
    var f = 2, a = 0.25, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tc3-f', 'Knee rhythm', 1, 3, 0.05, f, '× swing', function (v) { f = v; draw(); }); sld(ctr, 'tc3-a', 'Strength', 0, 0.4, 0.01, a, '', function (v) { a = v; draw(); }); var out = readout(q);
    function draw() {
      var x = 0.05, v = 0, dt = 0.02, T = 2 * Math.PI, X = [], K = [], n = Math.round(24 * T / dt), i, F = function (x, v, t) { return -Math.sin(x) * (1 + a * Math.cos(f * t)) - 0.04 * v; }; for (i = 0; i <= n; i++) { var t = i * dt; if (i % 4 === 0) { X.push([t / T, x]); K.push([t / T, Math.cos(f * t)]); } var k1 = v, l1 = F(x, v, t), k2 = v + dt / 2 * l1, l2 = F(x + dt / 2 * k1, k2, t + dt / 2); x += dt * k2; v += dt * l2; }
      var mx = 0; X.slice(-300).forEach(function (p) { mx = Math.max(mx, Math.abs(p[1])); }); var c = C(), S = newSVG(w, q, 260, 'Knee movements and the swing against time'), svg = S.svg, fs = S.fs, W = S.W, L = 52, R = W - 14, o1 = { L: L, R: R, T: 22, B: 62, x0: 0, x1: 24, y0: -1.2, y1: 1.2 }, a1 = axes(svg, c, fs, o1), o2 = { L: L, R: R, T: 92, B: 216, x0: 0, x1: 24, y0: -180, y1: 180, xl: 'time (free swings)', yl: 'angle (degrees)' }, a2 = axes(svg, c, fs, ext(o2, { xt: niceTicks(0, 24, 6), yt: [[-90, '−90'], [0, '0'], [90, '90']] })); txt(svg, L + 4, 14, 'knees', { anchor: 'start', size: fs(10), fill: AMBER }); txt(svg, L + 4, 86, 'swing', { anchor: 'start', size: fs(10), fill: BLUE }); poly(svg, K, a1.X, a1.Y, { stroke: AMBER, 'stroke-width': 1.8 }); poly(clipG(svg, L, 92, R - L, 124), X.map(function (p) { return [p[0], p[1] * 180 / Math.PI]; }), a2.X, a2.Y, { stroke: BLUE, 'stroke-width': 2 });
      out.innerHTML = 'The knees move <strong>' + num(f, 2) + '</strong> times per free swing. ' + (mx > 0.35 ? 'The swing goes higher and higher until it is out of tune. It moves at <strong>half</strong> the rhythm of the knees.' : 'The swing dies away. ' + (Math.abs(f - 2) < 0.15 ? 'The rhythm is right, but the effort is too small to beat the friction.' : 'The rhythm must be close to 2.')) + ' The rhythm need not be met exactly if one pumps harder.' + NOTE + 'Calculated for a pendulum with friction whose effective length is changed by the knees.</span>';
    }
    live(draw);
  }); };

  /* Figure: kicked spins */
  FIG['fig-tc3-flip'] = function (figEl) { mk(figEl, function (q) {
    var e = 6, J = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tc3-e', 'Error of the kick', 0, 20, 0.5, e, '%', function (v) { e = v; draw(); }); sld(ctr, 'tc3-J', 'Attraction', 0, 3, 0.05, J, '', function (v) { J = v; draw(); }); var out = readout(q);
    function draw() {
      var n = 60, z = kicks(e / 100, J, n), c = C(), S = newSVG(w, q, 270, 'Average direction of the spins after each kick'), svg = S.svg, fs = S.fs, W = S.W, o = { L: 48, R: W - 14, T: 50, B: 226, x0: 0, x1: n, y0: -1.1, y1: 1.1, xl: 'kicks', yl: 'up or down' }, ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, n, 6), yt: [[-1, '−1'], [0, '0'], [1, '1']] })), i, ns = W > 560 ? 24 : 14; for (i = 0; i < ns; i++) { var X = 48 + (i + 0.5) * (W - 62) / ns, l = 13 * z[i]; if (Math.abs(l) > 1.5) arrow(svg, X, 24 + l, X, 24 - l, z[i] > 0 ? BLUE : RED, 2.4, 6); else dot(svg, X, 24, 2, c.muted); } hline(svg, ax, o, 0, c.muted); poly(svg, z.map(function (v, i) { return [i, v]; }), ax.X, ax.Y, { stroke: c.faint, 'stroke-width': 1 }); z.forEach(function (v, i) { dot(svg, ax.X(i), ax.Y(v), W > 560 ? 4 : 3, i % 2 ? RED : BLUE); });
      var k = Math.min.apply(null, z.map(function (v, i) { return v * (i % 2 ? -1 : 1); })); out.innerHTML = 'Each kick turns the spins by <strong>' + num(180 * (1 - e / 100), 1) + '°</strong> instead of 180°. ' + (e === 0 ? 'A perfect kick doubles the beat by itself. That proves nothing. Spoil it a little.' : k > 0.3 ? 'And yet blue (even kicks) stays up and red (odd kicks) stays down. The spins <strong>correct one another</strong>. The beat is their own.' : 'The errors add up. Blue and red change places: the crowd has <strong>lost the beat</strong>.' + (J > 0 ? ' The attraction is still too weak.' : ' Now switch on the attraction.')) + NOTE + 'Calculated for very many spins, each of which feels the average of all the others. The arrows show the first ' + ns + ' beats.</span>';
    }
    live(draw);
  }); };

  /* Figure: spectrum */
  FIG['fig-tc3-spec'] = function (figEl) { mk(figEl, function (q) {
    var e = 6, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'tc3-s', 'Error of the kick', 0, 15, 0.5, e, '%', function (v) { e = v; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), pn = panes(q, 2, 226), S = newSVG(w, q, pn.H, 'Spectra without and with attraction'), svg = S.svg, fs = S.fs, z0 = kicks(e / 100, 0, 160), z1 = kicks(e / 100, 2, 160), pk = 0; [z0, z1].forEach(function (z, k) { var o = ext(pn.P[k], { x0: 0.3, x1: 0.7, y0: 0, y1: 1.05, xl: 'rhythm (per kick)', yl: 'strength' }), ax = axes(svg, c, fs, ext(o, { xt: [[0.3, '0.3'], [0.4, '0.4'], [0.5, '½'], [0.6, '0.6'], [0.7, '0.7']], yt: [[0, '0'], [0.5, '0.5'], [1, '1']] })); vline(svg, ax, o, 0.5, c.muted); fplot(svg, ax, o, function (f) { return tone(z, f); }, { stroke: k ? TEAL : AMBER, 'stroke-width': 2.6 }, 320); txt(svg, o.L + 6, o.T + 12, k ? 'with attraction' : 'without', { anchor: 'start', size: fs(11), weight: 600, fill: k ? TEAL : AMBER }); if (k) pk = tone(z, 0.5); });
      out.innerHTML = (e === 0 ? 'With a perfect kick the two look the same.' : 'Without attraction the line is split, at <strong>' + num(0.5 - e / 200, 3) + '</strong> and <strong>' + num(0.5 + e / 200, 3) + '</strong>. The rhythm depends on the error. With attraction ' + (pk > 0.45 ? 'the line stands <strong>exactly</strong> at one half. That is the fingerprint of a time crystal.' : 'the line at one half is <strong>lost</strong> as well. The error has become too large.')) + NOTE + 'From 160 kicks. Attraction 2 in the units of the previous figure.</span>';
    }
    live(draw);
  }); };

  /* Figure: phase map */
  FIG['fig-tc3-map'] = function (figEl) { mk(figEl, function (q) {
    var p = [6, 1.5], w = div('', q), out = readout(q), nx = 40, ny = 24, M = []; for (var i = 0; i < nx; i++) for (var j = 0; j < ny; j++) { var z = kicks((i + 0.5) / nx * 0.3, (j + 0.5) / ny * 3, 128), s = 0; for (var k = 64; k < 128; k++) s += z[k] * (k % 2 ? -1 : 1) / 64; M.push(Math.max(0, s)); }
    function draw() {
      var c = C(), pn = panes(q, 2, 240, [1.1, 1]), S = newSVG(w, q, pn.H, 'Map of the time crystal phase and one signal'), svg = S.svg, fs = S.fs, o = ext(pn.P[0], { x0: 0, x1: 30, y0: 0, y1: 3, xl: 'error of the kick (%)', yl: 'attraction' }), i, j, g = el('g', { style: 'cursor:pointer' }, svg), dx = (o.R - o.L) / nx, dy = (o.B - o.T) / ny; for (i = 0; i < nx; i++) for (j = 0; j < ny; j++) (function (i, j) { var r = cell(g, o.L + i * dx, o.B - (j + 1) * dy, dx, dy, rgbmix([245, 240, 228], [29, 78, 216], M[i * ny + j])); r.addEventListener('click', function () { p = [(i + 0.5) / nx * 30, (j + 0.5) / ny * 3]; draw(); }); })(i, j); var ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 30, 3), yt: [[0, '0'], [1, '1'], [2, '2'], [3, '3']] })); el('circle', { cx: ax.X(p[0]), cy: ax.Y(p[1]), r: 7, fill: 'none', stroke: RED, 'stroke-width': 3, 'pointer-events': 'none' }, svg);
      var z = kicks(p[0] / 100, p[1], 60), o2 = ext(pn.P[1], { x0: 0, x1: 60, y0: -1.1, y1: 1.1, xl: 'kicks' }), a2 = axes(svg, c, fs, ext(o2, { xt: niceTicks(0, 60, 3), yt: [[-1, '−1'], [0, '0'], [1, '1']] })); z.forEach(function (v, i) { dot(svg, a2.X(i), a2.Y(v), 2.8, i % 2 ? RED : BLUE); });
      var m = M[Math.min(nx - 1, Math.floor(p[0] / 30 * nx)) * ny + Math.min(ny - 1, Math.floor(p[1] / 3 * ny))]; out.innerHTML = 'Error ' + num(p[0], 1) + ' %, attraction ' + num(p[1], 1) + ': ' + (m > 0.3 ? 'a <strong>time crystal</strong>. Even and odd kicks stay apart.' : 'no time crystal. Even and odd kicks mix.') + ' The edge between the two is sharp, like the melting of a solid.' + NOTE + 'Every small square is a calculation of its own with 128 kicks. Very many spins, each feeling the average of all.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-tc3'] = function (figEl) { quiz(figEl, [
    ['How does a discrete time crystal answer its drive?', 'At a whole fraction of the rhythm', 'At exactly the same rhythm', 'Faster than the drive', 'Not at all', 'Most often it repeats after two beats.'],
    ['How often does a child pump per full swing?', 'Twice', 'Once', 'Three times', 'Never', 'So the swing runs at half the rhythm of the knees.'],
    ['What did Faraday see in 1831?', 'Ripples at half the rhythm of shaking', 'A time crystal in ice', 'Atoms', 'Radio waves', 'He shook dishes of liquid.'],
    ['What happens to free spins if the kick is imperfect?', 'The errors add up', 'Nothing', 'They stop at once', 'They get colder', 'After some beats they are out of step.'],
    ['What saves the beat?', 'The spins act on one another', 'A stronger drummer', 'Better clocks', 'Lower temperature alone', 'The crowd corrects the errors.'],
    ['What is the fingerprint in the spectrum?', 'A line exactly at one half that does not move', 'Two lines that move apart', 'A broad hill', 'No line', 'It stays although the kicks are wrong.'],
    ['What does the system choose?', 'Whether it points up on even or odd beats', 'The strength of the kick', 'The number of spins', 'The colour', 'The drive treats both alike.'],
    ['How does the phase end at its edge?', 'Abruptly', 'It has no edge', 'It fades over years', 'By an explosion', 'Like the melting of a solid.'],
    ['Why use an imperfect kick on purpose?', 'Only then does one see whether the order is real', 'It is cheaper', 'To save energy', 'It looks better', 'A perfect kick doubles the beat by itself.'],
    ['Which problem is still open at the end of this part?', 'Why the drive does not heat everything up', 'Who invented the swing', 'How to count to two', 'Where spins come from', 'That is the topic of Part 4.']
  ]); };
})();
