/* ==========================================================================
   RNLearn — The Solid State | Seeing Atoms with X-rays, Part 3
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
  var SER_PART = 3;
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
  var ERAS = [{ name: 'Discovery', color: '#d97706' }, { name: 'Reading structures', color: '#7c3aed' }, { name: 'Brighter and faster', color: '#0d9488' }];
  var EVENTS = [
    { year: '1895', icon: '🖐️', era: 0, sec: 1, title: 'A new kind of ray', text: 'Wilhelm Röntgen discovers X-rays. Nobody knows whether they are waves or particles.' },
    { year: '1912', icon: '✳️', era: 0, sec: 1, title: 'Spots on a plate', text: 'Max von Laue suggests sending X-rays through a crystal. Walter Friedrich and Paul Knipping do it.' },
    { year: '1913', icon: '👨‍👦', era: 0, sec: 3, title: 'Father and son', text: 'William Lawrence Bragg finds the simple law. With his father William Henry he solves salt and diamond.' },
    { year: '1916', icon: '⭕', era: 1, sec: 5, title: 'Powder is enough', text: 'Peter Debye and Paul Scherrer obtain rings from ground crystals.' },
    { year: '1927', icon: '🌊', era: 1, sec: 7, title: 'Electrons do it too', text: 'Clinton Davisson and Lester Germer see electrons diffracted by nickel.' },
    { year: '1929', icon: '⬡', era: 1, sec: 6, title: 'A flat ring', text: 'Kathleen Lonsdale shows that the carbon ring of benzene is a flat hexagon.' },
    { year: '1953', icon: '🧬', era: 1, sec: 6, title: 'The double helix', text: 'X-ray pictures by Rosalind Franklin and Raymond Gosling are decisive for the structure of DNA.' },
    { year: '2009', icon: '💥', era: 2, sec: 7, title: 'Flashes', text: 'The first laser for hard X-rays starts up in California. It takes pictures in millionths of a nanosecond.' }
  ];
  FIG['fig-so3-timeline'] = function (figEl) {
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
  /* Figure: Bragg's law */
  FIG['fig-so3-bragg'] = function (figEl) { mk(figEl, function (q) {
    var th = 14, d = 0.3, l = 0.154, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'so3-t', 'Angle to the planes', 5, 50, 0.2, th, '°', function (x) { th = x; draw(); }); sld(ctr, 'so3-d', 'Distance between planes', 0.15, 0.5, 0.01, d, 'nm', function (x) { d = x; draw(); }); var out = readout(q);
    function I(t) { var p = 2 * Math.PI * 2 * d * Math.sin(rad(t)) / l, N = 8, s = Math.sin(p / 2); return Math.abs(s) < 1e-6 ? 1 : Math.pow(Math.sin(N * p / 2) / (N * s), 2); }
    function draw() {
      var c = C(), pn = panes(q, 2, 240, [1.2, 1]), S = newSVG(w, q, pn.H, 'Rays reflected at planes of atoms'), svg = S.svg, fs = S.fs, P = pn.P[0], cx = P.x + P.w / 2, y0 = P.y + 110, D = d * 150, i, j, t = rad(th), cl = clipG(svg, P.x, P.y, P.w, 210); for (j = 0; j < 4; j++) { var y = y0 + j * D; el('line', { x1: P.x + 6, y1: y, x2: P.x + P.w - 6, y2: y, stroke: c.border }, cl); for (i = -8; i <= 8; i++) dot(cl, cx + i * 28 + (j % 2 ? 0 : 0), y, 4, BLUE); } var L = 260; for (j = 0; j < 2; j++) { var y2 = y0 + j * D; el('line', { x1: cx - L * Math.cos(t), y1: y2 - L * Math.sin(t), x2: cx, y2: y2, stroke: RED, 'stroke-width': 2 }, cl); el('line', { x1: cx, y1: y2, x2: cx + L * Math.cos(t), y2: y2 - L * Math.sin(t), stroke: RED, 'stroke-width': 2 }, cl); } var e = D * Math.sin(t); [-1, 1].forEach(function (z) { var fx = cx + z * e * Math.cos(t), fy = y0 + D - e * Math.sin(t); el('line', { x1: cx, y1: y0, x2: fx, y2: fy, stroke: c.ink2, 'stroke-dasharray': '3 3' }, cl); el('line', { x1: fx, y1: fy, x2: cx, y2: y0 + D, stroke: GREEN, 'stroke-width': 5 }, cl); });
      var o = ext(pn.P[1], { x0: 5, x1: 50, y0: 0, y1: 1.05, xl: 'angle', yl: 'reflected' }), ax = axes(svg, c, fs, ext(o, { xt: [[10, '10°'], [20, '20°'], [30, '30°'], [40, '40°'], [50, '50°']], yt: [] })); fplot(svg, ax, o, I, { stroke: PURPLE, 'stroke-width': 2.2 }, 700); dot(svg, ax.X(th), ax.Y(I(th)), 5.5, RED, c.surface); var pd = 2 * d * Math.sin(t) / l, n = Math.max(1, Math.round(pd)), sn = n * l / 2 / d;
      out.innerHTML = 'The lower ray has further to go, by the green pieces: <strong>' + num(pd, 2) + ' wavelengths</strong>. ' + (Math.abs(pd - Math.round(pd)) < 0.04 && pd > 0.5 ? 'That is a whole number. All planes reflect in step, and the beam is <strong>bright</strong>.' : 'That is no whole number, so the reflections from thousands of planes cancel.' + (sn < 1 ? ' The nearest bright angle is ' + num(deg(Math.asin(sn)), 1) + '°.' : '')) + ' Turned round: measure the bright angles and you know the distance between the planes. This is <strong>Bragg’s law</strong>.' + NOTE + 'X-rays of 0.154 nm from copper. Eight planes are counted here. Real crystals have thousands, and their peaks are far sharper.</span>';
    }
    live(draw);
  }); };

  /* Figure: real and reciprocal lattice */
  FIG['fig-so3-rec'] = function (figEl) { mk(figEl, function (q) {
    var a = 1, b = 1.5, n = 6, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'so3-a', 'Atoms: distance sideways', 0.7, 2.5, 0.05, a, '', function (x) { a = x; draw(); }); sld(ctr, 'so3-b', 'Atoms: distance upwards', 0.7, 2.5, 0.05, b, '', function (x) { b = x; draw(); }); sld(ctr, 'so3-n', 'Atoms in each direction', 2, 14, 1, n, '', function (x) { n = x; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), pn = panes(q, 2, 240, [1, 1]), S = newSVG(w, q, pn.H, 'A small crystal and the pattern of spots it makes'), svg = S.svg, fs = S.fs, P = pn.P[0], Q = pn.P[1], R = 200, x0 = P.x + (P.w - R) / 2, y0 = P.y + 8, qx = Q.x + (Q.w - R) / 2, qy = Q.y + 8, i, j, k = 10; el('rect', { x: x0, y: y0, width: R, height: R, fill: c.raised }, svg); var cl = clipG(svg, x0, y0, R, R); for (i = 0; i < n; i++) for (j = 0; j < n; j++) dot(cl, x0 + R / 2 + (i - (n - 1) / 2) * a * k, y0 + R / 2 + (j - (n - 1) / 2) * b * k, 2.6, BLUE); el('rect', { x: qx, y: qy, width: R, height: R, fill: '#0f172a' }, svg); var c2 = clipG(svg, qx, qy, R, R), g = 40, sa = g / a, sb = g / b, rx = Math.max(1.8, g / (n * a) * 0.55), ry = Math.max(1.8, g / (n * b) * 0.55); for (i = -5; i <= 5; i++) for (j = -5; j <= 5; j++) { var f = Math.exp(-0.02 * (i * i / (a * a) + j * j / (b * b)) * 4); el('ellipse', { cx: qx + R / 2 + i * sa, cy: qy + R / 2 + j * sb, rx: rx, ry: ry, fill: '#fef08a', 'fill-opacity': f }, c2); } txt(svg, x0 + R / 2, y0 + R + 18, 'the crystal', { size: fs(10), fill: c.muted }); txt(svg, qx + R / 2, qy + R + 18, 'its X-ray pattern', { size: fs(10), fill: c.muted });
      out.innerHTML = 'The pattern is not a picture of the atoms. It is turned inside out: ' + (b > a * 1.05 ? 'upwards the atoms are further apart, and there the spots are <strong>closer together</strong>.' : a > b * 1.05 ? 'sideways the atoms are further apart, and there the spots are <strong>closer together</strong>.' : 'equal distances of atoms give equal distances of spots.') + ' Small things in the crystal spread the light widely, large things only a little. With ' + n + ' atoms in a row the spots are ' + (n < 5 ? 'broad smudges' : n < 10 ? 'fairly sharp' : 'sharp points') + '. A real crystal has thousands or millions, and its spots are pin-sharp.' + NOTE + 'This upside-down lattice is called the reciprocal lattice. It returns in every later part as the natural map for waves in a crystal.</span>';
    }
    live(draw);
  }); };

  /* Figure: powder pattern */
  FIG['fig-so3-pow'] = function (figEl) { mk(figEl, function (q) {
    var s = 2, a = 0.361, K = ['Simple cubic', 'Body-centred', 'Face-centred', 'Diamond'], w = div('', q), act = buttons(q, K, function (i) { s = i; act(i); draw(); }), ctr = div('fig-controls', q); act(2); sld(ctr, 'so3-A', 'Edge of the cell', 0.25, 0.6, 0.001, a, 'nm', function (x) { a = x; draw(); }); var out = readout(q);
    function ok(h, k, l) { var o = (h % 2) + (k % 2) + (l % 2), t = h + k + l; return s === 0 || (s === 1 && t % 2 === 0) || (s === 2 && (o === 0 || o === 3)) || (s === 3 && (o === 3 || (o === 0 && t % 4 === 0))); }
    function draw() {
      var L = [], h, k, l, m = {}; for (h = 0; h <= 8; h++) for (k = 0; k <= h; k++) for (l = 0; l <= k; l++) { var N = h * h + k * k + l * l; if (!N || !ok(h, k, l)) continue; var sn = 0.1542 * Math.sqrt(N) / 2 / a; if (sn >= 0.94) continue; var p = (h === k && k === l ? 8 : 48 / ((h === k || k === l ? 2 : 1) * (l === 0 ? 2 : 1) * (k === 0 ? 2 : 1))); if (k === 0) p = 6; else if (l === 0) p = h === k ? 12 : 24; else if (h === k && k === l) p = 8; else if (h === k || k === l) p = 24; else p = 48; var t = Math.asin(sn), I = p * (1 + Math.pow(Math.cos(2 * t), 2)) / (sn * sn * Math.cos(t)) * Math.exp(-5 * sn * sn) * (s === 3 && (h + k + l) % 2 ? 0.5 : 1); if (m[N]) m[N][1] += I; else { m[N] = [2 * deg(t), I, '' + h + k + l]; L.push(m[N]); } } var mx = Math.max.apply(null, L.map(function (x) { return x[1]; })); L.sort(function (x, y) { return x[0] - y[0]; });
      var c = C(), S = newSVG(w, q, 250, 'Peaks of a powder against angle'), svg = S.svg, fs = S.fs, o = wide({ L: 30, R: S.W - 14, T: 26, B: 206, x0: 10, x1: 140, y0: 0, y1: 1.05, xl: 'angle between beam and reflection', yl: 'intensity' }, S.W), ax = axes(svg, c, fs, ext(o, { xt: [[20, '20°'], [60, '60°'], [100, '100°'], [140, '140°']], yt: [] })); fplot(svg, ax, o, function (x) { var y = 0; L.forEach(function (p) { var u = (x - p[0]) / 0.5; if (Math.abs(u) < 20) y += p[1] / mx / (1 + u * u); }); return Math.min(1.02, y); }, { stroke: PURPLE, 'stroke-width': 1.8 }, 1300); var last = -99; L.forEach(function (p) { var X = ax.X(p[0]); if (X - last > 26) { txt(svg, X, ax.Y(Math.min(1, p[1] / mx)) - 5, p[2], { size: fs(9), fill: c.muted }); last = X; } });
      out.innerHTML = 'Grind the crystal to powder and every angle that can reflect does so. The positions of the peaks give the size of the cell, here <strong>' + num(a, 3) + ' nm</strong>. Which peaks are <em>missing</em> gives the structure. ' + ['In the simple cube all are there.', 'In the body-centred cube the atom in the middle cancels every peak whose three numbers have an odd sum.', 'In the face-centred cube only all-odd or all-even numbers remain: first a pair, then a single one, then a pair again.', 'The second set of atoms in diamond removes still more. The gap where 200 should be is its signature.'][s] + ' Powder patterns are the fingerprints of solids. Even a rover on Mars has taken them.' + NOTE + 'X-rays of 0.154 nm. Copper: face-centred, 0.361 nm. Iron: body-centred, 0.287. Silicon: 0.543. Heights approximate.</span>';
    }
    live(draw);
  }); };

  /* Figure: the phase problem */
  FIG['fig-so3-ph'] = function (figEl) { mk(figEl, function (q) {
    var n = 6, m = 0, w = div('', q), act = buttons(q, ['Right phases', 'All phases zero', 'Random phases'], function (i) { m = i; act(i); draw(); }), ctr = div('fig-controls', q); act(0); sld(ctr, 'so3-h', 'Spots used', 1, 20, 1, n, '', function (x) { n = x; draw(); }); var out = readout(q), AT = [[0.2, 8], [0.38, 6], [0.72, 17]], F = [], h; for (h = 1; h <= 20; h++) { var re = 0, im = 0; AT.forEach(function (a) { var f = a[1] * Math.exp(-0.004 * h * h); re += f * Math.cos(2 * Math.PI * h * a[0]); im += f * Math.sin(2 * Math.PI * h * a[0]); }); F.push([Math.hypot(re, im), Math.atan2(im, re)]); }
    function draw() {
      var r = warm(6), ph = F.map(function (f) { return m === 0 ? f[1] : m === 1 ? 0 : 2 * Math.PI * r(); }), R = function (x) { var y = 31; for (var h = 1; h <= n; h++) y += 2 * F[h - 1][0] * Math.cos(2 * Math.PI * h * x - ph[h - 1]); return y; }, T = function (x) { var y = 31; for (var h = 1; h <= 20; h++) y += 2 * F[h - 1][0] * Math.cos(2 * Math.PI * h * x - F[h - 1][1]); return y; }, c = C(), pn = panes(q, 2, 230, [1, 1.5]), S = newSVG(w, q, pn.H, 'Strengths of the spots and the density worked out from them'), svg = S.svg, fs = S.fs, o = ext(pn.P[0], { x0: 0, x1: 21, y0: 0, y1: 34, xl: 'spot number', yl: 'strength' }), ax = axes(svg, c, fs, ext(o, { xt: [[5, '5'], [10, '10'], [15, '15'], [20, '20']], yt: [] })), i, mx = 0, mn = 0, x; F.forEach(function (f, i) { el('rect', { x: ax.X(i + 0.65), y: ax.Y(f[0]), width: ax.X(0.7) - ax.X(0), height: ax.Y(0) - ax.Y(f[0]), fill: i < n ? AMBER : c.faint, 'fill-opacity': i < n ? 0.9 : 0.4 }, svg); }); for (i = 0; i <= 200; i++) { x = i / 200; mx = Math.max(mx, T(x), R(x)); mn = Math.min(mn, R(x)); } var o2 = ext(pn.P[1], { x0: 0, x1: 1, y0: mn * 1.05, y1: mx * 1.08, xl: 'position in the cell', yl: 'density of electrons' }), a2 = axes(svg, c, fs, ext(o2, { xt: [[0, '0'], [0.5, '½'], [1, '1']], yt: [] })); fplot(svg, a2, o2, T, { stroke: c.muted, 'stroke-width': 1.6, 'stroke-dasharray': '4 3' }, 250); fplot(svg, a2, o2, R, { stroke: RED, 'stroke-width': 2.6 }, 250);
      out.innerHTML = 'Each spot stands for a wave. Add up all the waves and the atoms appear (dashed: the truth, three atoms). ' + ['With the right phases ' + (n < 5 ? 'a first blurred outline appears.' : n < 11 ? 'the three atoms are clearly there.' : 'even fine detail is right.') + ' The more spots, the sharper the picture.', 'But a photographic plate records only how <em>strong</em> each wave is, not how it is shifted. If one simply sets all shifts to zero, the result is <strong>wrong</strong>, though every strength is right.', 'With random shifts atoms appear where there are none. All the strengths are right, and the picture is <strong>worthless</strong>.'][m] + ' This is the <strong>phase problem</strong>. Much of crystallography consists of ways to win back the lost phases.' + NOTE + 'One-dimensional cell with an oxygen, a carbon and a chlorine atom.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-so3'] = function (figEl) { quiz(figEl, [
    ['Why are X-rays right for looking at crystals?', 'Their wavelength is about as long as the distance between atoms', 'They are very bright', 'They are green', 'They heat the crystal', 'About a tenth of a nanometre.'],
    ['What did the experiment of 1912 prove?', 'X-rays are waves and crystals are lattices', 'Atoms do not exist', 'X-rays are dangerous', 'Crystals are liquids', 'Two questions answered at once.'],
    ['When is a reflection bright?', 'When the path difference is a whole number of wavelengths', 'At every angle', 'Only at 45°', 'When it is dark outside', 'Bragg’s law.'],
    ['What happens to the spots if the atoms are further apart?', 'They move closer together', 'They move further apart', 'They vanish', 'Nothing', 'The pattern lives in reciprocal space.'],
    ['What do sharp spots tell?', 'The order extends over many atoms', 'The crystal is small', 'The beam is weak', 'The atoms are heavy', 'Few atoms give broad smudges.'],
    ['Why grind a crystal to powder?', 'Then all angles occur at once', 'To melt it', 'To make it brighter', 'To save space', 'The method of Debye and Scherrer.'],
    ['What do missing peaks reveal?', 'How atoms are placed within the cell', 'A faulty camera', 'The temperature', 'The colour', 'Reflections from different atoms cancel.'],
    ['What is the phase problem?', 'Detectors record strength but not the shift of the waves', 'X-rays have no phase', 'The moon disturbs the beam', 'The crystal melts', 'The phases must be found by other means.'],
    ['Who took the decisive X-ray pictures of DNA?', 'Rosalind Franklin and Raymond Gosling', 'Marie Curie', 'Isaac Newton', 'Max Planck', 'In London in 1952.'],
    ['Why use neutrons as well?', 'They see light atoms and magnetism', 'They are cheaper', 'They are visible', 'They are faster than light', 'They are scattered by nuclei and by magnetic moments.']
  ]); };
})();
