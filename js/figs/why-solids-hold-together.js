/* ==========================================================================
   RNLearn — The Solid State | Why Solids Hold Together, Part 1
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
  var SER_PART = 1;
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
  var ERAS = [{ name: 'Atoms imagined', color: '#d97706' }, { name: 'Bonds explained', color: '#7c3aed' }, { name: 'Bonds measured', color: '#0d9488' }];
  var EVENTS = [
    { year: '1873', icon: '💨', era: 0, sec: 4, title: 'Sticky gases', text: 'Johannes van der Waals shows that gas atoms attract each other weakly, or they could never become liquid.' },
    { year: '1918', icon: '🧂', era: 1, sec: 5, title: 'The energy of salt', text: 'Erwin Madelung adds up the electric forces in a salt crystal and finds a simple number.' },
    { year: '1924', icon: '〰️', era: 1, sec: 3, title: 'A simple curve', text: 'John Lennard-Jones writes down a formula for how atoms attract and repel.' },
    { year: '1926', icon: '🔨', era: 1, sec: 7, title: 'Too strong by far', text: 'Jakov Frenkel calculates how strong a perfect metal should be: hundreds of times stronger than a real one.' },
    { year: '1930', icon: '🌊', era: 1, sec: 4, title: 'Why atoms attract', text: 'Fritz London explains the weak attraction between neutral atoms by quantum mechanics.' },
    { year: '1933', icon: '⚙️', era: 1, sec: 6, title: 'The glue of metals', text: 'Eugene Wigner and Frederick Seitz calculate from first principles why sodium holds together.' },
    { year: '2008', icon: '🕸️', era: 2, sec: 7, title: 'Pulling on one layer', text: 'Graphene, a single layer of carbon atoms, is stretched to breaking and comes close to the theoretical limit.' }
  ];
  FIG['fig-so1-timeline'] = function (figEl) {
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
  /* Figure: potential between two atoms */
  FIG['fig-so1-pot'] = function (figEl) { mk(figEl, function (q) {
    var M = [['Argon', 0.0104, 3.40, 6], ['Copper', 0.6, 2.35, 3.2], ['Sodium chloride', 4.2, 2.36, 2.2], ['Diamond', 3.7, 1.54, 2.6]], s = 0, r = 1.4, w = div('', q), act = buttons(q, M.map(function (m) { return m[0]; }), function (i) { s = i; act(i); draw(); }), ctr = div('fig-controls', q); act(0); sld(ctr, 'so1-r', 'Distance (at rest: 1)', 0.9, 2.5, 0.01, r, '', function (x) { r = x; draw(); }); var out = readout(q);
    var A = [6, 5, 4, 5]; function U(x) { var a = A[s]; return Math.exp(-2 * a * (x - 1)) - 2 * Math.exp(-a * (x - 1)); } function F(x) { var a = A[s]; return 2 * a * (Math.exp(-a * (x - 1)) - Math.exp(-2 * a * (x - 1))); }
    var D = [[0.0104, 0.382], [0.58, 0.256], [4.26, 0.236], [3.7, 0.154]];
    function draw() {
      var c = C(), pn = panes(q, 2, 230, [1, 1.5]), S = newSVG(w, q, pn.H, 'Two atoms and the energy between them against distance'), svg = S.svg, fs = S.fs, P = pn.P[0], cy = P.y + 100, cx = P.x + P.w / 2, k = 46, a = cx - r * k / 2 - 0, b = cx + r * k / 2, f = F(r); [a, b].forEach(function (x) { el('circle', { cx: x, cy: cy, r: 23, fill: BLUE, 'fill-opacity': 0.35, stroke: BLUE }, svg); dot(svg, x, cy, 3, BLUE); }); if (Math.abs(f) > 0.02) { var L = 14 + 26 * Math.min(1, Math.abs(f) / 2), d = f > 0 ? 1 : -1; arrow(svg, a, cy + 42, a + d * L, cy + 42, d > 0 ? GREEN : RED, 3, 8); arrow(svg, b, cy + 42, b - d * L, cy + 42, d > 0 ? GREEN : RED, 3, 8); } txt(svg, cx, cy + 74, Math.abs(f) < 0.12 ? 'at rest' : f > 0 ? 'attraction' : 'repulsion', { size: fs(11), weight: 600, fill: Math.abs(f) < 0.12 ? c.ink2 : f > 0 ? GREEN : RED });
      var o = ext(pn.P[1], { x0: 0.8, x1: 2.5, y0: -1.15, y1: 1, xl: 'distance ÷ resting distance', yl: 'energy ÷ bond energy' }), ax = axes(svg, c, fs, ext(o, { xt: [[1, '1'], [1.5, '1.5'], [2, '2'], [2.5, '2.5']], yt: [[-1, '−1'], [0, '0'], [1, '1']] })), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T); hline(svg, ax, o, 0, c.muted); fplot(g, ax, o, U, { stroke: PURPLE, 'stroke-width': 2.8 }, 250); dot(svg, ax.X(r), ax.Y(Math.min(1, U(r))), 6, RED, c.surface); var E = D[s][0];
      out.innerHTML = '<strong>' + M[s][0] + '</strong>: two neighbours rest ' + num(D[s][1], 3) + ' nm apart, and it takes about <strong>' + (E < 0.1 ? num(E, 3) : num(E, 1)) + ' eV</strong> to separate the pair. Heat at room temperature offers about 0.025 eV. ' + (E < 0.02 ? 'So argon is a gas and freezes only at −189 °C.' : 'That is ' + num(E / 0.025, 0) + ' times less, so the solid stays solid.') + ' Close in, the atoms resist strongly, since their electron clouds may not overlap. Farther out they attract. In between is a valley where they come to rest.' + NOTE + 'Curve of Morse’s form, with typical values for one bond. In copper and salt an atom shares its bonding with many neighbours.</span>';
    }
    live(draw);
  }); };

  /* Figure: Madelung sum */
  FIG['fig-so1-mad'] = function (figEl) { mk(figEl, function (q) {
    var n = 2, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'so1-n', 'Shells of ions counted', 1, 12, 1, n, '', function (x) { n = x; draw(); }); var out = readout(q);
    function sum(n, ev) { var s = 0; for (var i = -n; i <= n; i++) for (var j = -n; j <= n; j++) for (var k = -n; k <= n; k++) { if (!i && !j && !k) continue; var wt = 1; if (ev) [i, j, k].forEach(function (z) { if (Math.abs(z) === n) wt /= 2; }); s += wt * ((i + j + k) % 2 ? 1 : -1) / Math.sqrt(i * i + j * j + k * k); } return s; }
    var RAW = [], EV = []; for (var i = 1; i <= 12; i++) { RAW.push(sum(i, 0)); EV.push(sum(i, 1)); }
    function draw() {
      var c = C(), pn = panes(q, 2, 240, [1, 1.3]), S = newSVG(w, q, pn.H, 'Ions around a central ion, and the sum of their forces'), svg = S.svg, fs = S.fs, P = pn.P[0], cx = P.x + P.w / 2, cy = P.y + 104, m = Math.min(n, 5), st = Math.min(32, 92 / m), a, b; for (a = -m; a <= m; a++) for (b = -m; b <= m; b++) { var z = (a + b) % 2 === 0; el('circle', { cx: cx + a * st, cy: cy + b * st, r: st * (z ? 0.27 : 0.43), fill: z ? AMBER : GREEN, 'fill-opacity': !a && !b ? 1 : 0.45, stroke: !a && !b ? c.ink : 'none', 'stroke-width': 2 }, svg); } txt(svg, cx, P.y + 218, 'yellow: sodium +, green: chlorine −', { size: fs(9.5), fill: c.muted });
      var o = ext(pn.P[1], { x0: 0, x1: 12, y0: 0, y1: 3, xl: 'shells counted', yl: 'sum' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 12, 4), yt: niceTicks(0, 3, 3) })); hline(svg, ax, o, 1.7476, GREEN); polyline(svg, RAW.map(function (v, i) { return [ax.X(i + 1), ax.Y(Math.max(0, v))]; }), { stroke: c.muted, 'stroke-width': 1.6, 'stroke-dasharray': '4 3' }); polyline(svg, EV.map(function (v, i) { return [ax.X(i + 1), ax.Y(v)]; }), { stroke: BLUE, 'stroke-width': 2.6 }); dot(svg, ax.X(n), ax.Y(EV[n - 1]), 5.5, RED, c.surface); vleg(svg, [[BLUE, 'cubes with no net charge'], [c.muted, 'whole ions counted']], o.L + 12, o.B - 34, fs, c.ink2);
      out.innerHTML = 'Each ion has 6 neighbours of opposite sign, then 12 of its own, then 8 opposite, and so on without end. Count all ions whole (dashed) and the sum swings to and fro. Count those on the surface of the cube by halves, quarters and eighths, so that the cube has no charge, and it settles at once: <strong>' + num(EV[n - 1], 4) + '</strong> after ' + n + (n > 1 ? ' shells' : ' shell') + '. The limit is <strong>1.7476</strong>, Madelung’s number. An ion in salt is held 1.75 times as strongly as by one partner alone.' + NOTE + 'Counting by neutral cubes is Evjen’s method. With 0.282 nm between ions this gives 8.9 eV per pair. Repulsion at short distance takes away about a tenth.</span>';
    }
    live(draw);
  }); };

  /* Figure: melting points and bond kinds */
  FIG['fig-so1-melt'] = function (figEl) { mk(figEl, function (q) {
    var D = [['Neon', 0.02, 24.6, 0], ['Argon', 0.08, 83.8, 0], ['Methane', 0.10, 90.7, 0], ['Ice', 0.52, 273, 1], ['Ammonia', 0.36, 195, 1], ['Mercury', 0.67, 234, 2], ['Sodium', 1.11, 371, 2], ['Lead', 2.03, 601, 2], ['Aluminium', 3.39, 933, 2], ['Copper', 3.49, 1358, 2], ['Iron', 4.28, 1811, 2], ['Tungsten', 8.9, 3695, 2], ['Salt', 3.3, 1074, 3], ['Magnesia', 5.2, 3125, 3], ['Silicon', 4.63, 1687, 4], ['Quartz', 6.4, 1986, 4]], K = [['van der Waals', c0(0)], ['hydrogen bonds', c0(1)], ['metals', c0(2)], ['ions', c0(3)], ['shared electrons', c0(4)]], s = 9, w = div('', q), ctr = div('fig-controls', q); function c0(i) { return [TEAL, BLUE, AMBER, GREEN, PURPLE][i]; } sld(ctr, 'so1-s', 'Substance', 1, 16, 1, 10, '', function (x) { s = x - 1; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 270, 'Melting point against the energy that binds an atom'), svg = S.svg, fs = S.fs, o = wide({ L: 60, R: S.W - 14, T: 14, B: 226, x0: -2, x1: 1.2, y0: 1, y1: 3.8, xl: 'binding energy per atom or molecule (eV)', yl: 'melting point (K)' }, S.W), ax = axes(svg, c, fs, ext(o, { xt: [[-2, '0.01'], [-1, '0.1'], [0, '1'], [1, '10']], yt: [[1, '10'], [2, '100'], [3, '1000']] })), d = D[s]; hline(svg, ax, o, Math.log10(293), c.muted); D.forEach(function (d, i) { dot(svg, ax.X(Math.log10(d[1])), ax.Y(Math.log10(d[2])), i === s ? 8 : 5, c0(d[3]), i === s ? c.ink : c.surface); }); vleg(svg, K.map(function (k) { return [k[1], k[0]]; }), o.L + 10, o.T + 12, fs, c.ink2); var X = ax.X(Math.log10(d[1])); txt(svg, X, ax.Y(Math.log10(d[2])) + (s > 6 ? 24 : 22), d[0], { anchor: X > o.R - 60 ? 'end' : 'middle', size: fs(11), weight: 700, fill: c.ink });
      out.innerHTML = '<strong>' + d[0] + '</strong> is held together by ' + ['weak van der Waals forces', 'hydrogen bonds between its molecules', 'a sea of shared electrons', 'the attraction of opposite ions', 'electrons shared between neighbours'][d[3]] + ', about ' + d[1] + ' eV for each ' + ([0, 1].indexOf(d[3]) >= 0 && d[0] !== 'Neon' && d[0] !== 'Argon' ? 'molecule' : 'atom') + '. It melts at <strong>' + Math.round(d[2] - 273.15) + ' °C</strong>. Over a range of several hundred, stronger binding means a higher melting point. The scatter around the trend shows that melting also depends on how the atoms are arranged.' + NOTE + 'Approximate values. For salt, magnesia and quartz per atom. Dashed: room temperature.</span>';
    }
    live(draw);
  }); };

  /* Figure: sliding planes, ideal strength */
  FIG['fig-so1-str'] = function (figEl) { mk(figEl, function (q) {
    var x = 0.25, M = [['Copper', 48, 0.0005, 30], ['Iron', 82, 0.03, 80], ['Aluminium', 26, 0.001, 20]], s = 0, w = div('', q), act = buttons(q, M.map(function (m) { return m[0]; }), function (i) { s = i; act(i); draw(); }), ctr = div('fig-controls', q); act(0); sld(ctr, 'so1-x', 'Shift of the upper half, in atoms', 0, 1, 0.01, x, '', function (v) { x = v; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), pn = panes(q, 2, 230, [1, 1.2]), S = newSVG(w, q, pn.H, 'Two halves of a crystal sliding over each other'), svg = S.svg, fs = S.fs, P = pn.P[0], r = 13, n = Math.floor((P.w - 40) / (2 * r)) - 1, x0 = P.x + 20 + r, y0 = P.y + 160, i, j; for (j = 0; j < 5; j++) { var up = j > 1, off = (j % 2 ? r : 0) + (up ? x * 2 * r : 0), gap = up ? 3.5 * (1 - Math.cos(2 * Math.PI * x)) / 2 : 0; for (i = 0; i < n; i++) el('circle', { cx: x0 + i * 2 * r + off, cy: y0 - j * r * 1.73 - gap, r: r - 0.5, fill: up ? BLUE : AMBER, 'fill-opacity': 0.45, stroke: up ? BLUE : AMBER }, svg); } arrow(svg, P.x + P.w / 2 - 20, P.y + 28, P.x + P.w / 2 + 24, P.y + 28, RED, 3, 8);
      var o = ext(pn.P[1], { x0: 0, x1: 1, y0: -1.15, y1: 1.15, xl: 'shift (atoms)', yl: 'force needed' }), ax = axes(svg, c, fs, ext(o, { xt: [[0, '0'], [0.5, '0.5'], [1, '1']], yt: [[0, '0'], [1, 'most']] })); hline(svg, ax, o, 0, c.muted); fplot(svg, ax, o, function (u) { return Math.sin(2 * Math.PI * u); }, { stroke: PURPLE, 'stroke-width': 2.8 }, 120); dot(svg, ax.X(x), ax.Y(Math.sin(2 * Math.PI * x)), 6, RED, c.surface); var m = M[s], th = m[1] * 1000 / (2 * Math.PI);
      out.innerHTML = 'To slide one half of a perfect crystal over the other, all atoms of a layer must climb out of their hollows at the same moment. By Frenkel’s estimate perfect <strong>' + m[0].toLowerCase() + '</strong> would resist up to about <strong>' + Math.round(th / 100) / 10 + ' GPa</strong>, a weight of ' + Math.round(th / 9.81) + ' kilograms on each square millimetre. A soft real crystal gives way at roughly ' + (m[3] >= 1 ? m[3] + ' MPa' : '') + ' or less, <strong>hundreds of times earlier</strong>. ' + (x > 0.45 && x < 0.55 ? 'At half a step the layers are balanced on top of the hill. ' : '') + 'Part 5 tells why: real crystals have flaws that let them slip a little at a time.' + NOTE + 'Shear modulus divided by 2π. Better theory gives about a third of that.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-so1'] = function (figEl) { quiz(figEl, [
    ['Why do atoms not collapse into each other?', 'Their electron clouds repel at short distance', 'They are too heavy', 'Gravity holds them apart', 'They are magnetic', 'The exclusion principle forbids electrons to share the same states.'],
    ['What holds solid argon together?', 'Weak van der Waals forces', 'Shared electrons', 'Opposite charges', 'Magnetism', 'So it melts at −189 °C.'],
    ['What holds table salt together?', 'Attraction between positive and negative ions', 'Glue', 'Gravity', 'A sea of electrons', 'Each ion is surrounded by six of the opposite sign.'],
    ['What is special about the bond in a metal?', 'Electrons are shared by all atoms', 'There are no electrons', 'It works only at high temperature', 'It is the weakest of all', 'That is why metals conduct and can be bent.'],
    ['What does the Madelung number describe?', 'The sum of all electric forces in an ionic crystal', 'The number of atoms', 'The hardness of diamond', 'The colour of salt', '1.7476 for the salt structure.'],
    ['Why does ice float?', 'Its hydrogen bonds hold the molecules in an open framework', 'It contains air', 'It is colder', 'It is lighter than air', 'The solid takes up more room than the liquid.'],
    ['How does binding energy relate to the melting point?', 'Stronger binding, higher melting point', 'No relation', 'The reverse', 'They are the same thing', 'With some scatter.'],
    ['Why is diamond so hard?', 'Strong bonds in fixed directions, in all three dimensions', 'It is heavy', 'It is old', 'It is transparent', 'Four bonds for each atom.'],
    ['How does the strength of a perfect crystal compare with a real one?', 'It is hundreds of times greater', 'It is the same', 'It is smaller', 'It is zero', 'Frenkel’s puzzle of 1926.'],
    ['Why is graphite soft, though it too is carbon?', 'Its layers are held together only weakly', 'It is dirty', 'It contains lead', 'It is a liquid', 'Within a layer the bonds are very strong.']
  ]); };
})();
