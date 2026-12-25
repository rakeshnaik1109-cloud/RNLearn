/* ==========================================================================
   RNLearn — The Solid State | The Trembling Lattice, Part 4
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
  var SER_PART = 4;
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
  var ERAS = [{ name: 'Heat measured', color: '#d97706' }, { name: 'Heat in quanta', color: '#7c3aed' }, { name: 'Phonons seen', color: '#0d9488' }];
  var EVENTS = [
    { year: '1819', icon: '⚖️', era: 0, sec: 1, title: 'The same for all', text: 'Pierre Dulong and Alexis Petit find that an atom of any solid needs about the same heat to warm by one degree.' },
    { year: '1907', icon: '🧮', era: 1, sec: 4, title: 'Einstein’s solid', text: 'Albert Einstein applies the quantum to the trembling of atoms and explains why diamond takes up so little heat.' },
    { year: '1912', icon: '🎻', era: 1, sec: 4, title: 'A solid full of sound', text: 'Peter Debye counts all sound waves in a crystal and finds the law for low temperatures.' },
    { year: '1912', icon: '🔗', era: 1, sec: 3, title: 'Waves on a chain', text: 'Max Born and Theodore von Kármán work out how waves run through a row of atoms.' },
    { year: '1929', icon: '💥', era: 1, sec: 6, title: 'Colliding sound', text: 'Rudolf Peierls explains why crystals resist the flow of heat.' },
    { year: '1955', icon: '⚛️', era: 2, sec: 3, title: 'Neutrons weigh a phonon', text: 'Bertram Brockhouse and Alec Stewart measure the vibrations of aluminium with neutrons.' }
  ];
  FIG['fig-so4-timeline'] = function (figEl) {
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
  /* Figure: waves on a chain */
  FIG['fig-so4-chain'] = function (figEl) { mk(figEl, function (q) {
    var k = 0.25, m = 0, w = div('', q), act = buttons(q, ['One kind of atom', 'Two kinds: in step', 'Two kinds: against each other'], function (i) { m = i; act(i); draw(); }), ctr = div('fig-controls', q); act(0); sld(ctr, 'so4-k', 'Waves per cell', 0.02, 0.5, 0.01, k, '', function (x) { k = x; draw(); }); var out = readout(q), M2 = 2;
    function om(k, br) { if (m === 0) return Math.abs(Math.sin(Math.PI * k)); var a = 1 + 1 / M2, s = Math.sin(Math.PI * k), r = Math.sqrt(a * a - 4 * s * s / M2); return Math.sqrt((br ? a + r : a - r) / 2 / a); }
    function draw() {
      var c = C(), pn = panes(q, 2, 230, [1.2, 1]), S = newSVG(w, q, pn.H, 'A chain of atoms with a wave, and frequency against wave number'), svg = S.svg, fs = S.fs, P = pn.P[0], y0 = P.y + 95, n = Math.floor((P.w - 30) / 24), i, x0 = P.x + (P.w - (n - 1) * 24) / 2, br = m === 2, W = om(k, br), z = m === 0 ? 1 : 0, ra = 1; if (m) { var w2 = W * W * (1 + 1 / M2) * 2; ra = (2 - w2) / (2 * Math.cos(Math.PI * k) + 1e-9); if (br) ra = Math.max(-4, Math.min(4, ra)); } var nrm = Math.max(1, Math.abs(ra)); for (i = 0; i < n; i++) { var hv = m && i % 2, ph = m ? 2 * Math.PI * k * i / 2 : 2 * Math.PI * k * i, u = 26 * Math.cos(ph) * (hv ? ra : 1) / nrm; el('line', { x1: x0 + i * 24, y1: y0, x2: x0 + i * 24, y2: y0 + u, stroke: c.muted }, svg); el('circle', { cx: x0 + i * 24, cy: y0 + u, r: hv ? 9 : 6.5, fill: hv ? AMBER : BLUE, stroke: c.surface }, svg); } el('line', { x1: P.x + 6, y1: y0, x2: P.x + P.w - 6, y2: y0, stroke: c.border }, svg); txt(svg, P.x + P.w / 2, y0 + 66, 'sideways shift of each atom, enlarged', { size: fs(9.5), fill: c.muted });
      var o = ext(pn.P[1], { x0: 0, x1: 0.5, y0: 0, y1: 1.08, xl: 'waves per cell', yl: 'frequency' }), ax = axes(svg, c, fs, ext(o, { xt: [[0, '0'], [0.25, '¼'], [0.5, '½']], yt: [[1, 'highest']] })); if (m) fplot(svg, ax, o, function (x) { return om(x, 1); }, { stroke: m === 2 ? PURPLE : c.faint, 'stroke-width': 2.6 }, 120); fplot(svg, ax, o, function (x) { return om(x, 0); }, { stroke: m < 2 ? PURPLE : c.faint, 'stroke-width': 2.6 }, 120); dot(svg, ax.X(k), ax.Y(W), 6, RED, c.surface);
      out.innerHTML = 'The wave is ' + num(1 / k, 1) + ' cells long. ' + ['Long waves are ordinary <strong>sound</strong>: half the length, twice the frequency. ' + (k > 0.35 ? 'Here the curve bends. The wave notices that the crystal consists of atoms, and it hardly moves forward any more.' : 'The curve is still nearly straight.') + ' A wave shorter than two cells makes no sense, for there is no atom between to follow it.', 'In the lower branch neighbours move <strong>together</strong>. For long waves this is sound.', 'In the upper branch neighbours move <strong>against each other</strong>. If they carry opposite charges, as in salt, infrared light can drive this motion. It is called the optical branch.'][m] + (m ? ' Between the two branches is a gap: with these frequencies nothing travels through the crystal.' : '') + NOTE + 'Springs between neighbours. The heavy atom has twice the mass of the light one. Frequency relative to the highest.</span>';
    }
    live(draw);
  }); };

  /* Figure: heat capacity */
  FIG['fig-so4-cv'] = function (figEl) { mk(figEl, function (q) {
    var s = 3, T = 100, M = [['Lead', 105], ['Copper', 343], ['Silicon', 645], ['Diamond', 1870]], w = div('', q), act = buttons(q, M.map(function (m) { return m[0]; }), function (i) { s = i; act(i); draw(); }), ctr = div('fig-controls', q); act(3); sld(ctr, 'so4-T', 'Temperature', 5, 1000, 5, 300, 'K', function (x) { T = x; draw(); }); T = 300; var out = readout(q);
    function D(t) { var n = 80, a = 1 / t, u = Math.min(a, 40), h = u / n, S = 0; for (var i = 0; i < n; i++) { var x = (i + 0.5) * h, e = Math.exp(-x); S += Math.pow(x, 4) * e / Math.pow(1 - e, 2); } return 3 * t * t * t * S * h; } function E(t) { var x = 0.806 / t; if (x > 60) return 0; var e = Math.exp(-x); return x * x * e / Math.pow(1 - e, 2); }
    function draw() {
      var th = M[s][1], c = C(), S = newSVG(w, q, 260, 'Heat capacity per atom against temperature'), svg = S.svg, fs = S.fs, o = wide({ L: 60, R: S.W - 14, T: 14, B: 216, x0: 0, x1: 1000, y0: 0, y1: 1.12, xl: 'temperature (K)', yl: 'heat per degree' }, S.W), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 1000, 5), yt: [[0, '0'], [0.5, '½'], [1, '3 k']] })); hline(svg, ax, o, 1, c.muted); M.forEach(function (m, i) { if (i !== s) fplot(svg, ax, o, function (x) { return x < 2 ? 0 : D(x / m[1]); }, { stroke: c.faint, 'stroke-width': 1.5 }, 160); }); fplot(svg, ax, o, function (x) { return x < 2 ? 0 : E(x / th); }, { stroke: AMBER, 'stroke-width': 1.8, 'stroke-dasharray': '5 4' }, 200); fplot(svg, ax, o, function (x) { return x < 2 ? 0 : D(x / th); }, { stroke: BLUE, 'stroke-width': 2.8 }, 200); vline(svg, ax, o, T, RED); dot(svg, ax.X(T), ax.Y(D(T / th)), 5.5, RED, c.surface); vleg(svg, [[BLUE, M[s][0] + ', Debye'], [AMBER, M[s][0] + ', Einstein']], o.R - 130, o.B - 34, fs, c.ink2); var v = D(T / th);
      out.innerHTML = '<strong>' + M[s][0] + '</strong> at ' + T + ' K takes up <strong>' + pct(v, v < 0.1 ? 1 : 0) + '</strong> of the heat that the old rule of Dulong and Petit demands (dashed line). ' + (v > 0.9 ? 'Here the quanta do not show: every vibration takes part.' : v > 0.3 ? 'Some of the vibrations are already frozen.' : 'Most vibrations are frozen. Their quantum is larger than anything the heat can offer.') + ' What decides is the <strong>Debye temperature</strong>, ' + th + ' K. It is high if the atoms are light and the bonds stiff.' + (s === 3 ? ' That is why diamond, even at room temperature, behaves like other solids in the deep cold.' : '') + NOTE + 'Vibrations only. In metals the electrons add a small share. The Einstein curve uses one frequency chosen to agree when warm.</span>';
    }
    live(draw);
  }); };

  /* Figure: thermal expansion */
  FIG['fig-so4-exp'] = function (figEl) { mk(figEl, function (q) {
    var E = 0.3, g = 1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'so4-E', 'Energy of the trembling', 0.02, 0.6, 0.01, E, '', function (x) { E = x; draw(); }); sld(ctr, 'so4-g', 'Lopsidedness of the valley', 0, 1, 0.05, g, '', function (x) { g = x; draw(); }); var out = readout(q);
    function U(x) { var u = x - 1, a = 5; return g < 0.01 ? a * a * u * u : Math.pow(1 - Math.exp(-a * g * u), 2) / (g * g); }
    function ends(e) { function f(d) { var l = 0, h = 1; for (var i = 0; i < 40; i++) { var m = (l + h) / 2; if (U(1 + d * m) < e) l = m; else h = m; } return 1 + d * l; } return [f(-1), f(1)]; }
    function draw() {
      var c = C(), S = newSVG(w, q, 260, 'An atom oscillating in a valley'), svg = S.svg, fs = S.fs, o = wide({ L: 44, R: S.W - 14, T: 14, B: 216, x0: 0.75, x1: 1.5, y0: 0, y1: 1, xl: 'distance between two atoms', yl: 'energy' }, S.W), ax = axes(svg, c, fs, ext(o, { xt: [[0.8, '0.8'], [1, '1'], [1.2, '1.2'], [1.4, '1.4']], yt: [] })), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), i, pt = []; fplot(cl, ax, o, U, { stroke: PURPLE, 'stroke-width': 2.8 }, 250); for (i = 1; i <= 60; i++) { var e = i / 100, r = ends(e); pt.push([ax.X((r[0] + r[1]) / 2), ax.Y(e)]); } polyline(cl, pt, { stroke: GREEN, 'stroke-width': 2.2, 'stroke-dasharray': '5 4' }); var r1 = ends(E), mid = (r1[0] + r1[1]) / 2; el('line', { x1: ax.X(r1[0]), y1: ax.Y(E), x2: ax.X(r1[1]), y2: ax.Y(E), stroke: RED, 'stroke-width': 2.4 }, svg); dot(svg, ax.X(r1[0]), ax.Y(E), 4, RED); dot(svg, ax.X(r1[1]), ax.Y(E), 4, RED); dot(svg, ax.X(mid), ax.Y(E), 6, GREEN, c.surface); vleg(svg, [[RED, 'swing of the atom'], [GREEN, 'middle of the swing']], o.R - 130, o.B - 34, fs, c.ink2);
      out.innerHTML = (g < 0.03 ? 'In a perfectly even valley the atom swings equally far to both sides. The middle stays at 1, however hot it is. <strong>Such a solid would not expand.</strong>' : 'It is harder to push two atoms together than to pull them apart. So the valley is steep on the left and gentle on the right, and the middle of the swing moves outwards, here by <strong>' + num((mid - 1) * 100, 1) + ' %</strong>. All distances grow, and the <strong>whole solid expands</strong>.') + ' Real changes are smaller. A steel bridge of 100 metres grows by about 5 centimetres between winter and summer.' + NOTE + 'Morse’s curve with an adjustable shape. Energies in units of the depth of the valley at full lopsidedness. Steel: 12 millionths per degree, over 40 degrees.</span>';
    }
    live(draw);
  }); };

  /* Figure: thermal conductivity of silicon */
  FIG['fig-so4-con'] = function (figEl) { mk(figEl, function (q) {
    var T = 300, L = -2.3, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'so4-L', 'Size (power of ten, metres)', -7, -2, 0.1, L, '', function (x) { L = x; draw(); }); sld(ctr, 'so4-t', 'Temperature', 5, 600, 5, T, 'K', function (x) { T = x; draw(); }); var out = readout(q);
    function K(T, L) { var kB = 1.38e-23, h = 1.0546e-34, v = 6400, n = 140, u = Math.min(645 / T, 30), d = u / n, S = 0; for (var i = 0; i < n; i++) { var x = (i + 0.5) * d, om = x * kB * T / h, r = v / L + 1.32e-45 * Math.pow(om, 4) + 2.8e-19 * om * om * T * Math.exp(-140 / T), e = Math.exp(-x); S += Math.pow(x, 4) * e / Math.pow(1 - e, 2) / r; } return kB / (2 * Math.PI * Math.PI * v) * Math.pow(kB * T / h, 3) * S * d; }
    function draw() {
      var l = Math.pow(10, L), c = C(), S = newSVG(w, q, 260, 'Heat conduction of silicon against temperature'), svg = S.svg, fs = S.fs, o = wide({ L: 60, R: S.W - 14, T: 14, B: 216, x0: Math.log10(5), x1: Math.log10(600), y0: -1, y1: 4.2, xl: 'temperature (K)', yl: 'conductivity (W/m·K)' }, S.W), ax = axes(svg, c, fs, ext(o, { xt: [[1, '10'], [Math.log10(30), '30'], [2, '100'], [Math.log10(300), '300']], yt: [[0, '1'], [1, '10'], [2, '100'], [3, '1000'], [4, '10⁴']] })), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T); fplot(cl, ax, o, function (x) { return Math.log10(K(Math.pow(10, x), 1e-2)); }, { stroke: c.faint, 'stroke-width': 1.8 }, 120); fplot(cl, ax, o, function (x) { return Math.log10(K(Math.pow(10, x), l)); }, { stroke: RED, 'stroke-width': 2.8 }, 120); hline(svg, ax, o, Math.log10(1.4), c.muted); txt(svg, o.R - 4, ax.Y(Math.log10(1.4)) + 14, 'glass at 300 K', { anchor: 'end', size: fs(9.5), fill: c.muted }); var k = K(T, l); dot(svg, ax.X(Math.log10(T)), ax.Y(Math.max(-1, Math.log10(k))), 6, BLUE, c.surface); var sz = l >= 1e-3 ? num(l * 1e3, 1) + ' mm' : l >= 1e-6 ? num(l * 1e6, l > 1e-5 ? 0 : 1) + ' µm' : num(l * 1e9, 0) + ' nm';
      out.innerHTML = 'A silicon crystal of <strong>' + sz + '</strong> at ' + T + ' K conducts heat with <strong>' + num(k, k < 10 ? 1 : 0) + ' W/m·K</strong>. ' + (T < 30 ? 'In the cold there are few phonons. They run straight until they hit the wall of the crystal, so its size counts.' : T < 120 ? 'Here the balance is best: many phonons, few collisions.' : 'When warm, phonons are so many that they collide with each other. The warmer, the worse the conduction.') + (l < 1e-6 ? ' In so small a piece the walls hinder them even when warm. That is a problem for the tiny transistors in a chip, which must get rid of their heat.' : ' Copper reaches 400 at room temperature, by means of its electrons. Diamond reaches over 2,000 with phonons alone.') + NOTE + 'Callaway’s simple model with collisions at walls, isotopes and other phonons. Grey: a crystal of 10 mm. −3 is a millimetre, −6 a micrometre.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-so4'] = function (figEl) { quiz(figEl, [
    ['What is heat in a solid?', 'Mostly the trembling of its atoms', 'A fluid that flows into it', 'Its colour', 'Its weight', 'In metals the electrons add a small share.'],
    ['What is a phonon?', 'A quantum of lattice vibration', 'A kind of electron', 'An atom out of place', 'A particle of light', 'As the photon is the quantum of light.'],
    ['What did Dulong and Petit find?', 'Every atom takes up about the same heat per degree', 'All solids melt alike', 'Metals are cold', 'Heat has weight', 'True for most solids at room temperature.'],
    ['Why does diamond take up so little heat at room temperature?', 'Its quanta of vibration are too large to be excited', 'It has no atoms', 'It reflects heat', 'It is too expensive', 'Light atoms and stiff bonds.'],
    ['What did Debye add to Einstein’s model?', 'Many frequencies, as in sound waves', 'Electrons', 'Magnetism', 'Gravity', 'So the cold is described correctly.'],
    ['Why do most solids expand when warmed?', 'The valley between atoms is lopsided', 'Atoms swell', 'Air enters', 'New atoms form', 'In an even valley nothing would expand.'],
    ['Why is there a shortest wave in a crystal?', 'Between neighbouring atoms there is nothing that could move', 'Sound is too slow', 'It is forbidden by law', 'The crystal is too cold', 'Two atoms per wave is the limit.'],
    ['What carries heat in diamond?', 'Phonons', 'Free electrons', 'Light', 'Air', 'And better than electrons do in copper.'],
    ['What hinders phonons in a warm crystal?', 'Collisions with other phonons', 'Friction with air', 'Gravity', 'Nothing', 'Peierls explained it in 1929.'],
    ['How can one measure phonons?', 'By neutrons that lose or gain energy', 'With a thermometer alone', 'With a balance', 'By smell', 'Brockhouse received the Nobel Prize for it in 1994.']
  ]); };
})();
