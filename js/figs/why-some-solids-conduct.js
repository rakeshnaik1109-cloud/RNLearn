/* ==========================================================================
   RNLearn — The Solid State | Why Some Solids Conduct, Part 7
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
  var SER_PART = 7;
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
  var ERAS = [{ name: 'Electrons as waves', color: '#d97706' }, { name: 'Bands', color: '#7c3aed' }, { name: 'Beyond the simple picture', color: '#0d9488' }];
  var EVENTS = [
    { year: '1929', icon: '🌊', era: 0, sec: 3, title: 'Waves in a lattice', text: 'Felix Bloch publishes how electron waves move through a crystal.' },
    { year: '1931', icon: '🧮', era: 1, sec: 3, title: 'A model that can be solved', text: 'Ralph Kronig and William Penney calculate the bands of a simple row of wells exactly.' },
    { year: '1931', icon: '🔌', era: 1, sec: 4, title: 'Full or half full', text: 'Alan Wilson explains why some crystals conduct and others do not.' },
    { year: '1931', icon: '💞', era: 1, sec: 6, title: 'A bound pair', text: 'Jakov Frenkel proposes that light can make an electron and a hole that stay together.' },
    { year: '1937', icon: '🚧', era: 2, sec: 7, title: 'An insulator that should not be one', text: 'Jan de Boer and Evert Verwey report that nickel oxide does not conduct, although the theory says it should.' },
    { year: '1949', icon: '🙅', era: 2, sec: 7, title: 'Electrons that avoid each other', text: 'Nevill Mott explains how repulsion can stop a current.' },
    { year: '2014', icon: '🎈', era: 2, sec: 6, title: 'Giant excitons', text: 'In copper oxide, pairs of an electron and a hole more than a micrometre wide are observed.' }
  ];
  FIG['fig-so7-timeline'] = function (figEl) {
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
  /* Figure: nearly free electrons */
  FIG['fig-so7-gap'] = function (figEl) { mk(figEl, function (q) {
    var V = 0.6, k = 0.5, up = 0, w = div('', q), act = buttons(q, ['Lower band', 'Upper band'], function (i) { up = i; act(i); draw(); }), ctr = div('fig-controls', q); act(0); sld(ctr, 'so7-V', 'Strength of the lattice', 0, 2.5, 0.05, V, '', function (x) { V = x; draw(); }); sld(ctr, 'so7-k', 'Waves per two atoms', 0.02, 1, 0.01, 1, '', function (x) { k = x / 2; draw(); }); var out = readout(q);
    function eig(k) { var n = 7, A = [], i, j, U = []; for (i = 0; i < n; i++) { A.push([]); U.push([]); for (j = 0; j < n; j++) { A[i].push(i === j ? 4 * Math.pow(k + i - 3, 2) : Math.abs(i - j) === 1 ? -V / 2 : 0); U[i].push(i === j ? 1 : 0); } } for (var s = 0; s < 12; s++) for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) { if (Math.abs(A[i][j]) < 1e-11) continue; var t = 0.5 * Math.atan2(2 * A[i][j], A[j][j] - A[i][i]), c = Math.cos(t), z = Math.sin(t), m, x, y; for (m = 0; m < n; m++) { x = A[m][i]; y = A[m][j]; A[m][i] = c * x - z * y; A[m][j] = z * x + c * y; } for (m = 0; m < n; m++) { x = A[i][m]; y = A[j][m]; A[i][m] = c * x - z * y; A[j][m] = z * x + c * y; } for (m = 0; m < n; m++) { x = U[m][i]; y = U[m][j]; U[m][i] = c * x - z * y; U[m][j] = z * x + c * y; } } var o = []; for (i = 0; i < n; i++) o.push([A[i][i], U.map(function (r) { return r[i]; })]); return o.sort(function (a, b) { return a[0] - b[0]; }); }
    function draw() {
      var c = C(), pn = panes(q, 2, 250, [1, 1.2]), S = newSVG(w, q, pn.H, 'Energy against wave number, and where the electron is'), svg = S.svg, fs = S.fs, o = ext(pn.P[0], { x0: -0.5, x1: 0.5, y0: -0.8, y1: 6, xl: 'wave number', yl: 'energy' }), ax = axes(svg, c, fs, ext(o, { xt: [[-0.5, '−½'], [0, '0'], [0.5, '½']], yt: [] })), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), B = [[], [], []], i, b, fr = [[], [], []]; for (i = -25; i <= 25; i++) { var e = eig(i / 50); for (b = 0; b < 3; b++) B[b].push([ax.X(i / 50), ax.Y(e[b][0])]); } var g = eig(0.5), ga = g[1][0] - g[0][0]; if (ga > 0.02) el('rect', { x: o.L, y: ax.Y(g[1][0]), width: o.R - o.L, height: ax.Y(g[0][0]) - ax.Y(g[1][0]), fill: RED, 'fill-opacity': 0.13 }, svg); B.forEach(function (p, j) { polyline(cl, p, { stroke: j === up ? BLUE : c.muted, 'stroke-width': j === up ? 2.8 : 1.8 }); }); var E = eig(k)[up]; dot(svg, ax.X(k), ax.Y(E[0]), 6, RED, c.surface); dot(svg, ax.X(-k), ax.Y(E[0]), 4, c.muted);
      var P = pn.P[1], o2 = ext(P, { x0: 0, x1: 4, y0: 0, y1: 3.4, xl: 'position (atoms)', yl: 'where the electron is' }), a2 = axes(svg, c, fs, ext(o2, { xt: [[0.5, '1'], [1.5, '2'], [2.5, '3'], [3.5, '4']], yt: [] })); fplot(svg, a2, o2, function (x) { return 0.25 + 0.16 * (1 + Math.cos(2 * Math.PI * x)) * Math.min(1, V + 0.15); }, { stroke: AMBER, 'stroke-width': 2 }, 200); [0.5, 1.5, 2.5, 3.5].forEach(function (x) { dot(svg, a2.X(x), a2.Y(0.12), 5, AMBER); }); fplot(svg, a2, o2, function (x) { var re = 0, im = 0; E[1].forEach(function (u, i) { var p = 2 * Math.PI * (i - 3) * (x - 0.5); re += u * Math.cos(p); im += u * Math.sin(p); }); return re * re + im * im; }, { stroke: BLUE, 'stroke-width': 2.6 }, 240); vleg(svg, [[BLUE, 'electron'], [AMBER, 'pull of the atoms']], o2.L + 12, o2.T + 12, fs, c.ink2);
      out.innerHTML = (k > 0.47 ? 'The electron wave is exactly two atoms long. It is thrown back by each atom in step, just like the X-rays of Part 3, and comes to a standstill. It can stand in two ways: with its crests <strong>' + (up ? 'between' : 'on') + ' the atoms</strong>, where the energy is ' + (up ? 'high' : 'low') + ', or the other way round. ' : 'Away from the edge the wave hardly notices the lattice. Its density is ' + (V < 0.8 && k < 0.35 ? 'nearly even.' : 'somewhat uneven.') + ' ') + (ga > 0.02 ? 'Between the two lies a <strong>gap of ' + num(ga, 2) + '</strong> units. No electron can have an energy within it.' : 'Without a lattice there is no gap: the electron is free.') + NOTE + 'One-dimensional lattice, solved with seven waves. Energy in units of that of a free electron at the edge.</span>';
    }
    live(draw);
  }); };

  /* Figure: filling the bands */
  FIG['fig-so7-fill'] = function (figEl) { mk(figEl, function (q) {
    var n = 4, g = 1.1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'so7-n', 'Electrons per cell', 1, 6, 1, n, '', function (x) { n = x; draw(); }); sld(ctr, 'so7-g', 'Gap (negative: overlap)', -2, 6, 0.1, g, 'eV', function (x) { g = x; draw(); }); var out = readout(q);
    function draw() {
      var W = 3, bands = [[0, W, 2], [W + 1, 2 * W + 1, 2], [2 * W + 1 + g, 3 * W + 1 + g, 2]], c = C(), S = newSVG(w, q, 280, 'Energy bands filled with electrons'), svg = S.svg, fs = S.fs, x = S.W / 2 - 74, bw = 160, lo = -0.4, hi = 16.4, Y = function (e) { return 262 - (e - lo) / (hi - lo) * 250; }; function cnt(E) { var s = 0; bands.forEach(function (b) { s += 2 * Math.max(0, Math.min(1, (E - b[0]) / W)); }); return s; } var a = 0, b = 17, i; for (i = 0; i < 40; i++) { var m = (a + b) / 2; if (cnt(m) < n - 1e-6) a = m; else b = m; } var EF = b, full = n % 2 === 0 && bands.every(function (z) { return EF <= z[0] + 1e-3 || EF >= z[1] - 1e-3; }), vb = n / 2 - 1, gp = full && vb < 2 ? bands[vb + 1][0] - bands[vb][1] : null; bands.forEach(function (z, j) { var dx = j === 2 && g < 0 ? 26 : 0; el('rect', { x: x + dx, y: Y(z[1]), width: bw, height: Y(z[0]) - Y(z[1]), fill: c.raised, stroke: c.ink2, rx: 3 }, svg); var t = Math.min(z[1], EF); if (t > z[0] + 1e-3) el('rect', { x: x + dx, y: Y(t), width: bw, height: Y(z[0]) - Y(t), fill: [BLUE, GREEN, PURPLE][j], 'fill-opacity': 0.5 }, svg); }); var ef = gp !== null ? (bands[vb][1] + bands[vb + 1][0]) / 2 : EF; el('line', { x1: x - 22, y1: Y(ef), x2: x + bw + 44, y2: Y(ef), stroke: RED, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, svg); txt(svg, x - 26, Y(ef) + 4, 'Fermi level', { anchor: 'end', size: fs(10), weight: 600, fill: RED }); if (gp !== null) txt(svg, x + bw + 5, Y(ef) - 5, gp > 0.55 ? num(gp, 1) + ' eV' : '', { anchor: 'start', size: fs(10.5), weight: 700, fill: c.ink });
      var kind = n === 6 ? ['full', ''] : gp === null ? (n % 2 ? ['metal', 'A band is only half full. The electrons at the edge find empty states right above and can flow.'] : ['semimetal', 'The bands overlap. A few electrons have spilled into the upper one and left holes below. Bismuth and graphite are like this, and so, with more overlap, are magnesium and zinc.']) : gp < 0.05 ? ['borderline case', 'The bands just touch. Graphene is a famous example.'] : gp < 3.5 ? ['semiconductor', 'All states below are full, but warmth or light can lift a few electrons over the gap. Silicon has 1.1 eV.'] : ['insulator', 'All bands are full or empty, and no warmth is enough to cross the gap. Diamond has 5.5 eV, salt about 8.5.']; if (n === 6) kind = ['insulator', 'All three bands are full. The next one, not shown, lies far above.'];
      var fac = gp === null ? null : Math.exp(-gp / 2 / 0.02585);
      out.innerHTML = 'Each band has room for two electrons per cell. With ' + n + ' this is ' + (kind[0] === 'insulator' ? 'an ' : 'a ') + '<strong>' + kind[0] + '</strong>. ' + kind[1] + ' ' + (gp !== null && n < 6 && gp > 0.1 ? 'At room temperature the share of electrons across the gap is of the order of ' + sci(fac, 0 + 1) + '.' : '') + ' A full band carries no current. For every electron that runs to the right, another runs to the left, and none can change its mind.' + NOTE + 'Three simple bands 3 eV wide. The slider moves the third. Real crystals have many bands of different shapes.</span>';
    }
    live(draw);
  }); };

  /* Figure: effective mass */
  FIG['fig-so7-mass'] = function (figEl) { mk(figEl, function (q) {
    var k = 0.15, W = 4, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'so7-K', 'Place in the band', -0.5, 0.5, 0.01, k, '', function (x) { k = x; draw(); }); sld(ctr, 'so7-W', 'Width of the band', 0.2, 10, 0.1, W, 'eV', function (x) { W = x; draw(); }); var out = readout(q), a = 0.4;
    function draw() {
      var c = C(), pn = panes(q, 2, 230, [1, 1]), S = newSVG(w, q, pn.H, 'Energy and speed of an electron in a band'), svg = S.svg, fs = S.fs, tk = [[-0.5, '−½'], [0, '0'], [0.5, '½']], o = ext(pn.P[0], { x0: -0.5, x1: 0.5, y0: 0, y1: 10.5, xl: 'wave number', yl: 'energy (eV)' }), ax = axes(svg, c, fs, ext(o, { xt: tk, yt: niceTicks(0, 10, 2) })), E = function (x) { return W / 2 * (1 - Math.cos(2 * Math.PI * x)); }; fplot(svg, ax, o, function (x) { return Math.min(10.5, 3.81 * Math.pow(2 * Math.PI * x / (a * 10), 2)); }, { stroke: c.muted, 'stroke-dasharray': '4 3' }, 120); fplot(svg, ax, o, E, { stroke: BLUE, 'stroke-width': 2.8 }, 120); dot(svg, ax.X(k), ax.Y(E(k)), 6, RED, c.surface); var vm = W * a * 1e-9 / 2 / 6.582e-16 / 1e3, o2 = ext(pn.P[1], { x0: -0.5, x1: 0.5, y0: -1.1, y1: 1.1, xl: 'wave number', yl: 'speed' }), a2 = axes(svg, c, fs, ext(o2, { xt: tk, yt: [[0, '0']] })); hline(svg, a2, o2, 0, c.muted); fplot(svg, a2, o2, function (x) { return Math.sin(2 * Math.PI * x); }, { stroke: PURPLE, 'stroke-width': 2.8 }, 120); var v = Math.sin(2 * Math.PI * k); dot(svg, a2.X(k), a2.Y(v), 6, RED, c.surface);
      var cs = Math.cos(2 * Math.PI * k), m = 2 * 7.62 / (W * 16) / (cs || 1e-9);
      out.innerHTML = 'Speed: <strong>' + num(Math.abs(v * vm), 0) + ' km/s</strong>. Effective mass: <strong>' + (Math.abs(m) > 50 ? 'beyond all bounds' : num(m, 2) + ' times that of a free electron') + '</strong>. ' + (Math.abs(k) < 0.03 ? 'At the bottom of the band the electron behaves as if it were free, only with a different mass. A wide band makes it light, a narrow one heavy.' : cs > 0.02 ? 'The faster it already is, the less a push can speed it up.' : Math.abs(k) > 0.47 ? 'At the top it stands still. Its mass is <strong>negative</strong>: push it to the right and it accelerates to the left. An empty place there acts like a positive particle, a <strong>hole</strong>.' : 'Beyond the middle a push in the direction of motion makes it <strong>slower</strong>. The lattice throws it back more and more strongly.') + ' This is the answer to the riddle of beryllium.' + NOTE + 'One band, atoms 0.4 nm apart. Dashed: a free electron. In gallium arsenide the effective mass is 0.067.</span>';
    }
    live(draw);
  }); };

  /* Figure: excitons */
  FIG['fig-so7-exc'] = function (figEl) { mk(figEl, function (q) {
    var s = 3, T = 10, M = [['GaAs', 1.519, 4.2, 11.2], ['CdSe', 1.84, 15, 5.4], ['GaN', 3.50, 25, 2.9], ['Copper oxide', 2.172, 92, 1.1]], w = div('', q), act = buttons(q, M.map(function (m) { return m[0]; }), function (i) { s = i; act(i); draw(); }), ctr = div('fig-controls', q); act(3); sld(ctr, 'so7-T', 'Temperature', 4, 300, 2, T, 'K', function (x) { T = x; draw(); }); var out = readout(q);
    function draw() {
      var m = M[s], R = m[2], gm = 0.5 + 0.045 * T, sp = 150, c = C(), pn = panes(q, 2, 240, [1, 1.6]), S = newSVG(w, q, pn.H, 'An electron and a hole, and the light absorbed'), svg = S.svg, fs = S.fs, P = pn.P[0], cx = P.x + P.w / 2, cy = P.y + 100, r = 12 + 6.5 * m[3], i, j; for (i = -5; i <= 5; i++) for (j = -4; j <= 4; j++) dot(svg, cx + i * 18, cy + j * 18, 2.2, c.faint); el('circle', { cx: cx, cy: cy, r: r, fill: BLUE, 'fill-opacity': 0.18, stroke: BLUE, 'stroke-dasharray': '4 3' }, svg); dot(svg, cx - r * 0.55, cy + r * 0.2, 6.5, RED, c.surface); dot(svg, cx + r * 0.6, cy - r * 0.3, 6.5, BLUE, c.surface); txt(svg, cx, P.y + 212, 'hole red, electron blue', { size: fs(10), fill: c.muted });
      var A = function (x) { var y = 0, n; for (n = 1; n <= 12; n++) { var u = (x + R / n / n) / gm * Math.pow(n, 1.5); y += 2.4 / Math.pow(n, 1.4) / (1 + gm / (R * 0.4)) / (1 + u * u); } return (x < 0 ? y : y * Math.exp(-x / 6)) + 0.55 / (1 + Math.exp(-x / gm / 0.8)); }, mx = 0; for (i = -sp; i < 50; i += 0.5) mx = Math.max(mx, A(i)); var o = ext(pn.P[1], { x0: -110, x1: 40, y0: 0, y1: Math.max(1, mx * 1.1), xl: 'energy of the light above the gap (meV)', yl: 'absorbed' }), ax = axes(svg, c, fs, ext(o, { xt: [[-100, '−100'], [-50, '−50'], [0, '0']], yt: [] })), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T); vline(svg, ax, o, 0, c.muted); fplot(cl, ax, o, function (x) { return 0.55 / (1 + Math.exp(-(x) / gm / 0.8)); }, { stroke: c.muted, 'stroke-width': 1.6, 'stroke-dasharray': '4 3' }, 300); fplot(cl, ax, o, A, { stroke: PURPLE, 'stroke-width': 2.4 }, 900); var kT = 0.08617 * T;
      out.innerHTML = 'Light lifts an electron over the gap and leaves a hole. The two attract, and circle each other like the electron and proton in <strong>hydrogen</strong>, but far more loosely: ' + m[2] + ' meV instead of 13,600, and ' + num(m[3], 1) + ' nm instead of 0.05. So <strong>' + (s === 3 ? m[0].toLowerCase() : m[0]) + '</strong> absorbs light a little <em>below</em> its gap of ' + num(m[1], 2) + ' eV. ' + (kT < R / 3 ? 'At ' + T + ' K heat offers only ' + num(kT, 1) + ' meV, and the pair holds.' : kT < R * 1.5 ? 'At ' + T + ' K heat (' + num(kT, 1) + ' meV) begins to tear pairs apart.' : 'At ' + T + ' K heat (' + num(kT, 1) + ' meV) tears the pairs apart at once.') + NOTE + 'Hydrogen-like series, schematic heights and widths. In copper oxide the lowest line is in truth very weak, since its symmetry forbids it. Dashed: without attraction.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-so7'] = function (figEl) { quiz(figEl, [
    ['How does a gap arise?', 'Electron waves of a certain length are thrown back by the lattice', 'Atoms are missing', 'The crystal is cracked', 'Electrons run out', 'At this length waves stand still, with two different energies.'],
    ['When does a crystal conduct well?', 'When a band is only partly filled', 'When all bands are full', 'When it has a large gap', 'When it is heavy', 'Then electrons find empty states next to them.'],
    ['Why does a full band carry no current?', 'For each electron moving one way another moves the other way', 'It has no electrons', 'Electrons are asleep', 'It is too hot', 'And no state is free for a change.'],
    ['How many electrons per cell fit into one band?', 'Two', 'One', 'Ten', 'Any number', 'One for each direction of spin.'],
    ['What is the difference between a semiconductor and an insulator?', 'The size of the gap', 'The colour', 'The number of atoms', 'The kind of crystal', 'There is no sharp border.'],
    ['What is a hole?', 'An empty state in a nearly full band', 'A missing atom', 'A gap in the crystal', 'A positron', 'It moves like a positive particle.'],
    ['What does effective mass describe?', 'How an electron in the lattice responds to a push', 'The weight of the crystal', 'The mass of an atom', 'The mass of light', 'It can be small, large or negative.'],
    ['What is an exciton?', 'An electron and a hole bound together', 'A kind of atom', 'A broken crystal', 'A magnet', 'Much like a hydrogen atom, only larger.'],
    ['Why is nickel oxide an insulator?', 'Its electrons repel each other so strongly that none can move', 'It has no electrons', 'It is too pure', 'It is cold', 'Mott explained it. The simple band picture fails here.'],
    ['How can bands be measured?', 'Light knocks electrons out, and their energy and direction are recorded', 'With a ruler', 'With a balance', 'Not at all', 'This is photoemission.']
  ]); };
})();
