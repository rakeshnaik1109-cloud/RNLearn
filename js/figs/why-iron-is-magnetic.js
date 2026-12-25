/* ==========================================================================
   RNLearn — The Solid State | Why Iron Is Magnetic, Part 8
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
  /* The Solid State shared helpers */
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

  /* Series map */
  var SER_PART = 8;
  var SER_SLUGS = ['why-solids-hold-together', 'the-order-of-crystals', 'seeing-atoms-with-x-rays', 'the-trembling-lattice', 'flaws-that-matter', 'electrons-in-metals', 'why-some-solids-conduct', 'why-iron-is-magnetic', 'electricity-without-resistance', 'new-states-of-matter'];
  var SER_PARTS = [
    ['Why Solids Hold Together', 'The glue between atoms, and how strong it is.'],
    ['The Order of Crystals', 'Few patterns, endless repetition.'],
    ['Seeing Atoms with X-rays', 'Reading a pattern of spots.'],
    ['The Trembling Lattice', 'Sound, heat and the quanta of vibration.'],
    ['Flaws That Matter', 'Why metals bend and rubies are red.'],
    ['Electrons in Metals', 'A crowd that obeys quantum rules.'],
    ['Why Some Solids Conduct', 'Bands, gaps and electrons with a changed mass.'],
    ['Why Iron Is Magnetic', 'Spins that agree.'],
    ['Electricity without Resistance', 'Pairs of electrons that march in step.'],
    ['New States of Matter', 'Order that cannot be combed away.']
  ];
  var SER_SHORT = ['Bonds', 'Crystals', 'X-rays', 'Vibrations', 'Flaws', 'Metals', 'Bands', 'Magnets', 'Supercond.', 'New states'];
  var SER_GROUPS = [[0, '#2563eb', 'Blue: atoms in their places (Parts 1–5).'], [5, '#7c3aed', 'Purple: electrons on the move (6–7).'], [7, '#0d9488', 'Teal: electrons acting together (8–10).']];
  FIG['fig-so-map'] = function (figEl) {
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
  var ERAS = [{ name: 'Fields within', color: '#d97706' }, { name: 'Quantum magnets', color: '#7c3aed' }, { name: 'New orders', color: '#0d9488' }];
  var EVENTS = [
    { year: '1907', icon: '🧲', era: 0, sec: 3, title: 'A field from within', text: 'Pierre Weiss supposes that the tiny magnets in iron line one another up, and that iron is divided into domains.' },
    { year: '1928', icon: '⚛️', era: 1, sec: 4, title: 'Not magnetism at all', text: 'Werner Heisenberg finds the true cause of the alignment: electric repulsion and the exclusion principle.' },
    { year: '1931', icon: '🔎', era: 0, sec: 5, title: 'Domains made visible', text: 'Francis Bitter strews fine iron powder on a crystal and sees the borders of the domains.' },
    { year: '1938', icon: '⚖️', era: 1, sec: 4, title: 'When does it pay?', text: 'Edmund Stoner gives the condition under which the electrons of a metal line up.' },
    { year: '1948', icon: '↕️', era: 2, sec: 6, title: 'Magnets that cancel', text: 'Louis Néel explains why the magnetite of the compass needle is weaker than it should be.' },
    { year: '1949', icon: '🎯', era: 2, sec: 6, title: 'Proof by neutrons', text: 'Clifford Shull and Samuel Smart see the hidden order in manganese oxide.' },
    { year: '1984', icon: '💪', era: 2, sec: 5, title: 'The strongest magnet', text: 'Magnets of neodymium, iron and boron are announced in Japan and in the United States.' }
  ];
  FIG['fig-so8-timeline'] = function (figEl) {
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
  /* Figure: Curie */
  FIG['fig-so8-cur'] = function (figEl) { mk(figEl, function (q) {
    var s = 0, T = 700, M = [['Iron', 1043, 2.2], ['Cobalt', 1388, 1.7], ['Nickel', 627, 0.6], ['Gadolinium', 292, 7.6]], w = div('', q), act = buttons(q, M.map(function (m) { return m[0]; }), function (i) { s = i; act(i); draw(); }), ctr = div('fig-controls', q); act(0); sld(ctr, 'so8-T', 'Temperature', 0, 1500, 10, T, 'K', function (x) { T = x; draw(); }); var out = readout(q);
    function mf(t) { if (t >= 1) return 0; if (t < 0.02) return 1; var m = 1; for (var i = 0; i < 400; i++) m = Math.tanh(m / t); return m; }
    function draw() {
      var m = M[s], t = T / m[1], v = mf(t), c = C(), pn = panes(q, 2, 240, [1, 1.4]), S = newSVG(w, q, pn.H, 'Tiny magnets in a crystal and magnetisation against temperature'), svg = S.svg, fs = S.fs, P = pn.P[0], r = warm(4), i, j, x0 = P.x + P.w / 2 - 90, y0 = P.y + 20, mean = 0, A = []; for (i = 0; i < 49; i++) { var u = r(), kap = t > 0.03 ? 3 * v / t : 200, cs; if (kap < 0.01) cs = 2 * u - 1; else cs = 1 + Math.log(u + (1 - u) * Math.exp(-2 * kap)) / kap; A.push((r() < 0.5 ? 1 : -1) * Math.acos(Math.max(-1, Math.min(1, cs)))); } for (i = 0; i < 7; i++) for (j = 0; j < 7; j++) { var a = A[i * 7 + j], X = x0 + i * 30, Y = y0 + j * 30, dx = 11 * Math.sin(a), dy = 11 * Math.cos(a); arrow(svg, X - dx, Y + dy, X + dx, Y - dy, Math.cos(a) > 0 ? RED : BLUE, 2.2, 7); }
      var o = ext(pn.P[1], { x0: 0, x1: 1500, y0: 0, y1: 1.1, xl: 'temperature (K)', yl: 'order' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 1500, 3), yt: [[0, '0'], [1, 'full']] })); M.forEach(function (n, k) { if (k !== s) fplot(svg, ax, o, function (x) { return mf(x / n[1]); }, { stroke: c.faint, 'stroke-width': 1.5 }, 200); }); fplot(svg, ax, o, function (x) { return mf(x / m[1]); }, { stroke: RED, 'stroke-width': 2.8 }, 300); dot(svg, ax.X(T), ax.Y(v), 6, BLUE, c.surface);
      out.innerHTML = '<strong>' + m[0] + '</strong> at ' + T + ' K keeps <strong>' + pct(v, 0) + '</strong> of its full order. ' + (t < 0.5 ? 'Heat can hardly disturb the agreement. ' : t < 1 ? 'The more of the small magnets waver, the weaker their hold on the others. So the order breaks down ever faster. ' : 'Above ' + m[1] + ' K the agreement is gone. The atoms are still small magnets, but each points where it likes. ') + 'The border is the <strong>Curie temperature</strong>. ' + (s === 3 ? 'Gadolinium loses its magnetism on a warm summer day, and one can use that for cooling.' : 'It is so high that heat alone, ' + num(8.617e-2 * m[1], 0) + ' meV, tells us how strong the force between the atoms must be.') + NOTE + 'Mean-field curve after Weiss. Each atom of ' + m[0].toLowerCase() + ' carries about ' + m[2] + ' Bohr magnetons.</span>';
    }
    live(draw);
  }); };

  /* Figure: Stoner */
  FIG['fig-so8-sto'] = function (figEl) { mk(figEl, function (q) {
    var M = [['Sodium', 0.23, 0], ['Copper', 0.11, 0], ['Manganese', 0.77, 0], ['Iron', 1.43, 2.2], ['Cobalt', 1.70, 1.7], ['Nickel', 2.04, 0.6], ['Palladium', 0.78, 0]], s = 3, w = div('', q), act = buttons(q, M.map(function (m) { return m[0]; }), function (i) { s = i; act(i); draw(); }), out; act(3); out = readout(q);
    function draw() {
      var m = M[s], c = C(), pn = panes(q, 2, 240, [1, 1.2]), S = newSVG(w, q, pn.H, 'Two halves of a band and a comparison of metals'), svg = S.svg, fs = S.fs, P = pn.P[0], cx = P.x + P.w / 2, y = P.y + 200, sh = m[2] * 13, F = P.y + 95, i, g = function (d, u) { var x = []; for (var e = 0; e <= 1.0001; e += 0.01) { var hh = 78 * Math.sqrt(Math.max(0, 4 * e * (1 - e))), Y = y - u - e * 150; x.push([cx + d * (3 + hh), Y]); } return x; }; [[-1, -sh / 2, RED], [1, sh / 2, BLUE]].forEach(function (z) { var pt = g(z[0], z[1]), id = 'c' + Math.random().toString(36).slice(2), f = pt.filter(function (p) { return p[1] >= F; }); el('polygon', { points: [[cx + z[0] * 3, pt[0][1]]].concat(f, [[cx + z[0] * 3, F]]).map(function (p) { return p.join(','); }).join(' '), fill: z[2], 'fill-opacity': 0.4 }, svg); polyline(svg, [[cx + z[0] * 3, pt[0][1]]].concat(pt), { stroke: z[2], 'stroke-width': 2 }); }); el('line', { x1: cx - 100, y1: F, x2: cx + 100, y2: F, stroke: c.ink, 'stroke-dasharray': '5 4' }, svg); txt(svg, cx - 60, P.y + 14, '↑ spin up', { size: fs(11), weight: 600, fill: RED }); txt(svg, cx + 60, P.y + 14, '↓ spin down', { size: fs(11), weight: 600, fill: BLUE });
      var o = ext(pn.P[1], { x0: 0, x1: 7, y0: 0, y1: 2.3, xl: '', yl: 'gain ÷ cost' }), ax = axes(svg, c, fs, ext(o, { xt: M.map(function (n, i) { return [i + 0.5, ['Na', 'Cu', 'Mn', 'Fe', 'Co', 'Ni', 'Pd'][i]]; }), yt: [[0, '0'], [1, '1'], [2, '2']] })); M.forEach(function (n, i) { el('rect', { x: ax.X(i + 0.2), y: ax.Y(n[1]), width: ax.X(0.6) - ax.X(0), height: ax.Y(0) - ax.Y(n[1]), fill: n[1] > 1 ? RED : c.muted, 'fill-opacity': i === s ? 1 : 0.4 }, svg); }); hline(svg, ax, o, 1, c.ink);
      out.innerHTML = 'If some electrons turn over, they must move up to higher states. That costs energy. But electrons with the same direction keep out of each other’s way and repel each other less. That gains energy. In <strong>' + m[0].toLowerCase() + '</strong> the gain is <strong>' + num(m[1], 2) + '</strong> times the cost. ' + (m[1] > 1 ? 'It pays: the two halves of the band shift against each other, and the metal is a <strong>magnet by itself</strong>, with ' + m[2] + ' Bohr magnetons per atom.' : m[1] > 0.7 ? 'Nearly! ' + (s === 6 ? 'A little iron dissolved in palladium is enough to make it magnetic.' : 'Manganese chooses another, complicated order, in which its magnets cancel.') : 'It does not pay, and both halves stay equally full.') + ' Only iron, cobalt and nickel pass at room temperature among the pure metals of this row.' + NOTE + 'Stoner’s criterion with values calculated by Janak (1977). Bands schematic.</span>';
    }
    live(draw);
  }); };

  /* Figure: domains and hysteresis */
  FIG['fig-so8-hys'] = function (figEl) { mk(figEl, function (q) {
    var s = 0, H = 0, m = 0, path = [], M = [['Soft iron', 0.12, 0.35], ['Permanent magnet', 1.1, 0.25]], w = div('', q), act = buttons(q, M.map(function (z) { return z[0]; }), function (i) { s = i; act(i); m = 0; H = 0; path = []; run(H0); draw(); }), ctr = div('fig-controls', q), H0 = 0; act(0); sld(ctr, 'so8-H', 'Outer field', -2, 2, 0.05, 0, '', function (x) { H0 = x; run(x); draw(); }); var out = readout(q);
    function run(t) { var n = Math.max(1, Math.round(Math.abs(t - H) / 0.02)), a = H; for (var i = 1; i <= n; i++) { H = a + (t - a) * i / n; var lo = Math.tanh((H - M[s][1]) / M[s][2]), hi = Math.tanh((H + M[s][1]) / M[s][2]); m = Math.max(lo, Math.min(hi, m)); path.push([H, m]); } if (path.length > 1500) path = path.slice(-1500); }
    function draw() {
      var c = C(), pn = panes(q, 2, 230, [1, 1.2]), S = newSVG(w, q, pn.H, 'Domains and the magnetisation curve'), svg = S.svg, fs = S.fs, P = pn.P[0], W = Math.min(220, P.w - 20), x0 = P.x + (P.w - W) / 2, y0 = P.y + 20, h = 160, n = 4, cw = W / n, i, f = (1 + m) / 2; for (i = 0; i < n; i++) { var a = cw * f; el('rect', { x: x0 + i * cw, y: y0, width: a, height: h, fill: RED, 'fill-opacity': 0.35 }, svg); el('rect', { x: x0 + i * cw + a, y: y0, width: cw - a, height: h, fill: BLUE, 'fill-opacity': 0.35 }, svg); if (a > 13) arrow(svg, x0 + i * cw + a / 2, y0 + 110, x0 + i * cw + a / 2, y0 + 50, RED, 2.6, 8); if (cw - a > 13) arrow(svg, x0 + i * cw + a + (cw - a) / 2, y0 + 50, x0 + i * cw + a + (cw - a) / 2, y0 + 110, BLUE, 2.6, 8); } el('rect', { x: x0, y: y0, width: W, height: h, fill: 'none', stroke: c.ink2 }, svg);
      var o = ext(pn.P[1], { x0: -2, x1: 2, y0: -1.1, y1: 1.1, xl: 'outer field', yl: 'magnetisation' }), ax = axes(svg, c, fs, ext(o, { xt: [[-2, '−2'], [0, '0'], [2, '2']], yt: [[-1, '−1'], [0, '0'], [1, '1']] })); hline(svg, ax, o, 0, c.muted); vline(svg, ax, o, 0, c.muted); [1, -1].forEach(function (d) { fplot(svg, ax, o, function (x) { return Math.tanh((x + d * M[s][1]) / M[s][2]); }, { stroke: c.faint, 'stroke-width': 1.6 }, 160); }); if (path.length > 1) polyline(svg, path.map(function (p) { return [ax.X(p[0]), ax.Y(p[1])]; }), { stroke: PURPLE, 'stroke-width': 2.8 }); dot(svg, ax.X(H), ax.Y(m), 6, RED, c.surface);
      out.innerHTML = (Math.abs(m) < 0.05 ? 'Inside each stripe all atoms agree. But the stripes point against one another, and outside nothing is felt. That is why an ordinary nail does not attract another.' : Math.abs(m) > 0.95 ? 'Nearly all of the piece now points one way. More is not possible: it is <strong>saturated</strong>.' : 'The walls between the domains have moved. The favoured stripes have grown at the cost of the others. Magnetisation: ' + pct(Math.abs(m), 0) + '.') + ' ' + (Math.abs(H) < 0.03 && Math.abs(m) > 0.05 ? 'The field is off, and yet the magnetisation remains. The metal <strong>remembers</strong>.' : 'Raise the field, bring it back to zero and see what is left.') + ' ' + (s ? 'In a hard magnet flaws pin the walls. Only a strong opposing field can reverse it.' : 'In soft iron the walls glide easily. It suits transformers, where the field reverses a hundred times a second or more.') + NOTE + 'Simple model. The area of the loop is the heat lost in each cycle.</span>';
    }
    live(draw);
  }); };

  /* Figure: orders and neutron spots */
  FIG['fig-so8-ord'] = function (figEl) { mk(figEl, function (q) {
    var s = 1, K = ['Ferromagnet', 'Antiferromagnet', 'Ferrimagnet', 'Altermagnet'], w = div('', q), act = buttons(q, K, function (i) { s = i; act(i); draw(); }), out; act(1); out = readout(q);
    function draw() {
      var c = C(), pn = panes(q, 2, 240, [1, 1]), S = newSVG(w, q, pn.H, 'Order of small magnets and the pattern neutrons make'), svg = S.svg, fs = S.fs, P = pn.P[0], Q = pn.P[1], x0 = P.x + P.w / 2 - 90, y0 = P.y + 16, i, j; for (i = 0; i < 6; i++) for (j = 0; j < 6; j++) { var e = (i + j) % 2 === 0, up = s === 0 || e, L = s === 2 && !e ? 6 : 11, X = x0 + i * 36, Y = y0 + j * 34; if (s === 3) el('ellipse', { cx: X, cy: Y, rx: 15, ry: 8, transform: 'rotate(' + (e ? 45 : -45) + ' ' + X + ' ' + Y + ')', fill: AMBER, 'fill-opacity': 0.3 }, svg); arrow(svg, X, Y + (up ? L : -L), X, Y - (up ? L : -L), up ? RED : BLUE, 2.6, 7); }
      var R = 200, qx = Q.x + (Q.w - R) / 2, qy = Q.y; el('rect', { x: qx, y: qy, width: R, height: R, fill: '#0f172a' }, svg); for (i = 0; i < 5; i++) for (j = 0; j < 5; j++) { var mag = (i % 2 && j % 2), nuc = !(i % 2) && !(j % 2); if (nuc) dot(svg, qx + 20 + i * 40, qy + 20 + j * 40, 6, '#fef08a'); if (mag && s > 0) dot(svg, qx + 20 + i * 40, qy + 20 + j * 40, s === 2 ? 3.6 : 4.8, '#fb7185'); } txt(svg, qx + R / 2, qy + R + 18, 'spots made by neutrons', { size: fs(10), fill: c.muted });
      out.innerHTML = ['All small magnets agree, and their forces add up to one large magnet. The neutron spots lie where the atoms alone would put them, only stronger. So are iron, cobalt and nickel.', 'Neighbours point against each other. Outwards nothing is noticed, and for a long time nobody knew that such order existed. But the pattern repeats only at every second atom, and <strong>new spots</strong> (red) appear in between. Neutrons see them, X-rays hardly do. Example: manganese oxide.', 'Neighbours are opposed but unequal, so a remainder is left. <strong>Magnetite</strong>, the stone of the first compasses, is such a magnet. The new spots are there as well.', 'Neighbours cancel, as in an antiferromagnet. But the surroundings of the two kinds are turned against each other. So electrons with opposite spins move differently, as in a ferromagnet. The type was recognised only a few years ago. Manganese telluride is one.'][s] + NOTE + 'Seen from the side, schematic. In altermagnets the magnetic spots can coincide with the others. They are drawn here for a simple square pattern.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-so8'] = function (figEl) { quiz(figEl, [
    ['Where does the magnetism of iron come from?', 'From the spins of its electrons, which line up', 'From electric currents through the iron', 'From the Earth', 'From its weight', 'Each electron is a tiny magnet.'],
    ['What makes the spins agree?', 'Electric repulsion together with the exclusion principle', 'Their magnetic forces', 'Gravity', 'Heat', 'The magnetic forces between them are a thousand times too weak.'],
    ['What happens at the Curie temperature?', 'The order of the spins breaks down', 'The iron melts', 'The iron rusts', 'It becomes stronger', 'For iron at 770 °C.'],
    ['Why does a nail not attract other nails?', 'Its domains point in different directions', 'It is not made of iron', 'It is too small', 'It is too cold', 'A magnet nearby lines them up.'],
    ['What is Stoner’s question?', 'Does lining up gain more energy than it costs?', 'How old is iron?', 'How heavy is an atom?', 'Where is north?', 'In iron, cobalt and nickel it pays.'],
    ['Why does a permanent magnet stay magnetic?', 'Its domain walls are pinned', 'It is charged with electricity', 'It has no domains', 'It is warm', 'Flaws hold the walls fast.'],
    ['What is an antiferromagnet?', 'A solid whose neighbouring spins point against each other', 'A magnet that repels iron', 'A broken magnet', 'A magnet made of wood', 'It is ordered, but shows nothing outside.'],
    ['How was antiferromagnetic order proved?', 'By new spots in neutron diffraction', 'With a compass', 'By its colour', 'By weighing it', 'Shull and Smart in 1949.'],
    ['What kind of magnet is magnetite?', 'A ferrimagnet', 'A superconductor', 'A paramagnet', 'An antiferromagnet', 'Opposed but unequal magnets leave a remainder.'],
    ['Which metals are ferromagnetic at room temperature?', 'Iron, cobalt and nickel', 'Copper, silver and gold', 'All of them', 'Aluminium and zinc', 'Gadolinium only just, when it is cool.']
  ]); };
})();
