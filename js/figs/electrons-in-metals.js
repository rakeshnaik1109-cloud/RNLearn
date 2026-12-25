/* ==========================================================================
   RNLearn — The Solid State | Electrons in Metals, Part 6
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
  var SER_PART = 6;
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
  var ERAS = [{ name: 'A gas of electrons', color: '#d97706' }, { name: 'Quantum rules', color: '#7c3aed' }, { name: 'Maps of the crowd', color: '#0d9488' }];
  var EVENTS = [
    { year: '1853', icon: '🥄', era: 0, sec: 3, title: 'Two kinds of conduction', text: 'Gustav Wiedemann and Rudolph Franz find that metals that conduct electricity well also conduct heat well, always in the same ratio.' },
    { year: '1879', icon: '🧲', era: 0, sec: 6, title: 'A sideways voltage', text: 'Edwin Hall, a student in Baltimore, finds that a magnet pushes the current in a gold leaf aside.' },
    { year: '1897', icon: '⚡', era: 0, sec: 3, title: 'The electron', text: 'Joseph John Thomson finds the particle that carries the current.' },
    { year: '1900', icon: '🎱', era: 0, sec: 3, title: 'Drude’s pinball', text: 'Paul Drude treats the electrons in a metal as a gas that bumps into the atoms.' },
    { year: '1928', icon: '🌊', era: 1, sec: 4, title: 'A crowd with rules', text: 'Arnold Sommerfeld applies the new quantum statistics to the electrons and solves an old riddle.' },
    { year: '1929', icon: '〰️', era: 1, sec: 5, title: 'Waves that slip through', text: 'Felix Bloch shows that electrons pass through a perfect lattice without any resistance.' },
    { year: '1957', icon: '🗺️', era: 2, sec: 7, title: 'The first Fermi surface', text: 'Brian Pippard maps the Fermi surface of copper.' }
  ];
  FIG['fig-so6-timeline'] = function (figEl) {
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
  /* Figure: random paths and drift */
  FIG['fig-so6-dri'] = function (figEl) { mk(figEl, function (q) {
    var I = 10, A = 1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'so6-I', 'Current', 0, 20, 0.5, I, 'A', function (x) { I = x; draw(); }); sld(ctr, 'so6-A', 'Cross-section of the wire', 0.5, 6, 0.1, A, 'mm²', function (x) { A = x; draw(); }); var out = readout(q);
    function draw() {
      var v = I / (8.5e28 * 1.602e-19 * A * 1e-6), c = C(), S = newSVG(w, q, 220, 'Path of an electron in a copper wire'), svg = S.svg, i, cl = clipG(svg, 10, 14, S.W - 20, 180), r = warm(11), x = S.W * 0.3, y = 104, x2 = x, p = [], z = []; el('rect', { x: 10, y: 14, width: S.W - 20, height: 180, rx: 10, fill: AMBER, 'fill-opacity': 0.12, stroke: AMBER }, svg); for (i = 0; i < Math.floor((S.W - 20) / 30); i++) for (var j = 0; j < 6; j++) dot(cl, 25 + i * 30, 29 + j * 30, 3, c.faint); var dr = v / 3.67e-3 * 11, st = [], av = 0; for (i = 0; i < 26; i++) { st.push([2 * Math.PI * r(), 14 + 36 * r()]); av += st[i][1] * Math.cos(st[i][0]) / 26; } for (i = 0; i < 26; i++) { p.push([x, y]); z.push([x2, y]); var a = st[i][0], l = st[i][1], ny = y + l * Math.sin(a); if (ny < 24 || ny > 184) ny = y - l * Math.sin(a); x += l * Math.cos(a) - av + dr; x2 += l * Math.cos(a) - av; y = ny; } p.push([x, y]); z.push([x2, y]); polyline(cl, z, { stroke: c.muted, 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }); polyline(cl, p, { stroke: BLUE, 'stroke-width': 2 }); dot(cl, p[0][0], p[0][1], 5, GREEN, c.surface); dot(cl, x, y, 6, BLUE, c.surface); dot(cl, x2, y, 5, c.muted, c.surface); txt(svg, S.W / 2, 212, 'blue: with current, dashed: without (exaggerated)', { size: S.fs(9.5), fill: c.muted });
      out.innerHTML = 'The electrons dash about at <strong>1,570 km/s</strong>, about 40 nm between collisions, in all directions. On average they get nowhere. A current of ' + num(I, 1) + ' A through ' + num(A, 1) + ' mm² adds a drift of only <strong>' + num(v * 1000, 2) + ' mm/s</strong>. ' + (v > 0 ? 'An electron would need ' + (1 / v > 3600 ? num(1 / v / 3600, 1) + ' hours' : num(1 / v / 60, 0) + ' minutes') + ' for a metre of wire. ' : '') + 'Still the lamp lights at once, because the push travels along the wire at nearly the speed of light and all electrons set off together.' + NOTE + 'Copper with 8.5 × 10²⁸ free electrons per cubic metre.</span>';
    }
    live(draw);
  }); };

  /* Figure: who takes part */
  FIG['fig-so6-fer'] = function (figEl) { mk(figEl, function (q) {
    var s = 0, T = 300, M = [['Copper', 7.0], ['Sodium', 3.24], ['Aluminium', 11.7]], w = div('', q), act = buttons(q, M.map(function (m) { return m[0]; }), function (i) { s = i; act(i); draw(); }), ctr = div('fig-controls', q); act(0); sld(ctr, 'so6-T', 'Temperature', 0, 12000, 100, T, 'K', function (x) { T = x; draw(); }); var out = readout(q);
    function draw() {
      var E = M[s][1], k = 8.617e-5, mu = E * (1 - Math.PI * Math.PI / 12 * Math.pow(k * T / E, 2)), f = function (e) { return T < 1 ? (e < E ? 1 : 0) : 1 / (Math.exp((e - mu) / k / T) + 1); }, c = C(), S = newSVG(w, q, 260, 'How electrons are distributed over energy'), svg = S.svg, fs = S.fs, o = wide({ L: 44, R: S.W - 14, T: 14, B: 216, x0: 0, x1: 15, y0: 0, y1: 1.2, xl: 'energy (eV)', yl: 'number of electrons' }, S.W), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 15, 5), yt: [] })), g = function (e) { return Math.sqrt(e / 11.7); }, p = [[ax.X(0), ax.Y(0)]], e, h = [[ax.X(Math.max(0, E - 2 * k * T)), ax.Y(0)]]; for (e = 0; e <= 15; e += 0.03) p.push([ax.X(e), ax.Y(g(e) * f(e))]); p.push([ax.X(15), ax.Y(0)]); el('polygon', { points: p.map(function (u) { return u.join(','); }).join(' '), fill: BLUE, 'fill-opacity': 0.3, stroke: BLUE, 'stroke-width': 2 }, svg); if (T > 0) { var a = Math.max(0, E - 2 * k * T), b = Math.min(15, E + 3 * k * T); for (e = a; e <= b; e += 0.01) h.push([ax.X(e), ax.Y(g(e) * f(e))]); h.push([ax.X(b), ax.Y(0)]); el('polygon', { points: h.map(function (u) { return u.join(','); }).join(' '), fill: RED, 'fill-opacity': 0.55 }, svg); } fplot(svg, ax, o, g, { stroke: c.muted, 'stroke-dasharray': '4 3' }, 150); vline(svg, ax, o, E, c.ink2); var sh = Math.PI * Math.PI / 3 * k * T / E;
      out.innerHTML = 'No two electrons may do the same thing. So in ' + M[s][0].toLowerCase() + ' they fill all states up to <strong>' + num(E, 1) + ' eV</strong>, the Fermi energy, even at absolute zero. Warmth offers only ' + num(k * T, 3) + ' eV. An electron deep down finds every state near it taken and can do nothing. Only the few at the edge (red) can move up. ' + (T > 0 ? 'So the electrons take up only <strong>' + num(sh * 100, 1) + ' %</strong> of the heat that a gas of free particles would. ' : '') + 'They would have to be as hot as ' + Math.round(E / k / 1000) + ',000 K to behave like an ordinary gas.' + NOTE + 'Free electrons. Dashed: the number of states. Of course the metal would melt or boil long before the right end of the slider.</span>';
    }
    live(draw);
  }); };

  /* Figure: resistivity */
  FIG['fig-so6-res'] = function (figEl) { mk(figEl, function (q) {
    var T = 295, x = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'so6-t', 'Temperature', 2, 400, 1, T, 'K', function (v) { T = v; draw(); }); sld(ctr, 'so6-x', 'Foreign atoms (nickel)', 0, 1, 0.02, x, '%', function (v) { x = v; draw(); }); var out = readout(q), th = 320;
    function J(u) { var n = 100, h = u / n, S = 0; for (var i = 0; i < n; i++) { var z = (i + 0.5) * h, e = Math.exp(-z); S += Math.pow(z, 5) * e / Math.pow(1 - e, 2); } return S * h; } function ph(t) { var u = Math.min(60, th / t); return Math.pow(t / th, 5) * J(u); } var K = 1.68 / ph(293); function rho(t, x) { return K * ph(t) + 1.2 * x + 0.002; }
    function draw() {
      var c = C(), S = newSVG(w, q, 260, 'Resistance of copper against temperature'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 14, B: 216, x0: 0, x1: 400, y0: 0, y1: 3.8, xl: 'temperature (K)', yl: 'resistivity (10⁻⁸ Ω·m)' }, S.W), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 400, 4), yt: niceTicks(0, 3, 3) })); hline(svg, ax, o, rho(2, x), AMBER); fplot(svg, ax, o, function (t) { return rho(Math.max(2, t), 0); }, { stroke: c.faint, 'stroke-width': 1.8 }, 120); fplot(svg, ax, o, function (t) { return rho(Math.max(2, t), x); }, { stroke: BLUE, 'stroke-width': 2.8 }, 120); var r = rho(T, x), l = 39 * 1.68 / r; dot(svg, ax.X(T), ax.Y(r), 6, RED, c.surface); vleg(svg, [[BLUE, 'this sample'], [c.faint, 'very pure copper'], [AMBER, 'share of the flaws']], o.L + 12, o.T + 14, fs, c.ink2);
      out.innerHTML = 'At ' + T + ' K the resistivity is <strong>' + num(r, r < 0.1 ? 4 : 2) + ' × 10⁻⁸ Ω·m</strong>, and an electron flies about <strong>' + (l > 1000 ? num(l / 1000, 1) + ' µm' : num(l, 0) + ' nm') + '</strong> between two collisions. That is ' + (l / 0.256 > 1000 ? Math.round(l / 0.256 / 100) / 10 + ' thousand' : Math.round(l / 0.256)) + ' atoms. ' + (T < 30 && x < 0.03 ? 'In the cold the lattice hardly trembles, and the electron slips through as if there were no atoms at all.' : T > 80 && x < 0.3 ? 'It is not the atoms in their places that stop it but their <strong>trembling</strong>. The warmer, the more.' : 'Here the foreign atoms count. They cost the same at every temperature.') + ' The two effects simply add up.' + NOTE + 'Bloch–Grüneisen formula fitted to copper. One per cent of nickel adds about 1.2 × 10⁻⁸ Ω·m.</span>';
    }
    live(draw);
  }); };

  /* Figure: Hall effect */
  FIG['fig-so6-hall'] = function (figEl) { mk(figEl, function (q) {
    var s = 0, B = 1, M = [['Copper', -5.4e-11, 100], ['Beryllium', 2.44e-10, 100], ['n-silicon', -6.24e-4, 100], ['p-silicon', 6.24e-4, 100]], w = div('', q), act = buttons(q, M.map(function (m) { return m[0]; }), function (i) { s = i; act(i); draw(); }), ctr = div('fig-controls', q); act(0); sld(ctr, 'so6-B', 'Magnetic field', -2, 2, 0.05, B, 'T', function (x) { B = x; draw(); }); var out = readout(q);
    function draw() {
      var R = M[s][1], V = R * 1e-3 * B / 1e-4, neg = R < 0, c = C(), S = newSVG(w, q, 230, 'Current in a strip with a magnetic field'), svg = S.svg, fs = S.fs, L = Math.max(30, S.W / 2 - 230), Rr = S.W - L, t = 56, b = 160, i, j; el('rect', { x: L, y: t, width: Rr - L, height: b - t, fill: AMBER, 'fill-opacity': 0.15, stroke: AMBER }, svg); for (i = L + 24; i < Rr - 10; i += 46) for (j = 0; j < 2; j++) { var yy = t + 28 + j * 48; if (Math.abs(B) > 0.02) { el('circle', { cx: i, cy: yy, r: 7, fill: 'none', stroke: c.muted }, svg); if (B > 0) dot(svg, i, yy, 2, c.muted); else { el('line', { x1: i - 4, y1: yy - 4, x2: i + 4, y2: yy + 4, stroke: c.muted }, svg); el('line', { x1: i - 4, y1: yy + 4, x2: i + 4, y2: yy - 4, stroke: c.muted }, svg); } } }
      arrow(svg, S.W / 2 - 40, 208, S.W / 2 + 40, 208, RED, 3, 8); txt(svg, S.W / 2 + 50, 212, 'current', { anchor: 'start', size: fs(11), fill: RED }); var col = neg ? BLUE : RED, dn = B > 0, h = Math.abs(B) / 2, n = Math.round(4 + 14 * h); if (h > 0.01) { for (i = 0; i < n; i++) { var X = L + (i + 0.5) * (Rr - L) / n; dot(svg, X, dn ? b - 6 : t + 6, 4.5, col); } var sg = neg ? ['+', '−'] : ['−', '+']; txt(svg, L - 14, t + 12, dn ? sg[0] : sg[1], { size: 20, weight: 700, fill: c.ink }); txt(svg, L - 14, b, dn ? sg[1] : sg[0], { size: 20, weight: 700, fill: c.ink }); } var px = neg ? Rr - 40 : L + 40, d = neg ? -1 : 1, bend = (dn ? 1 : -1) * 34 * h; el('path', { d: 'M' + px + ' 108 q ' + (d * 45) + ' 0 ' + (d * 85) + ' ' + bend, fill: 'none', stroke: col, 'stroke-width': 2.6, 'stroke-dasharray': '6 4' }, svg); dot(svg, px, 108, 8, col, c.surface); txt(svg, px, 112, neg ? '−' : '+', { size: 12, weight: 700, fill: '#fff' }); txt(svg, S.W / 2, 34, 'field ' + (B > 0.02 ? 'towards you' : B < -0.02 ? 'away from you' : 'off'), { size: fs(11), fill: c.muted });
      var a = Math.abs(V), u = a >= 1 ? num(a, 2) + ' V' : a >= 1e-3 ? num(a * 1e3, 1) + ' mV' : a >= 1e-6 ? num(a * 1e6, 2) + ' µV' : num(a * 1e9, 1) + ' nV';
      out.innerHTML = 'A magnetic field pushes moving charges aside until a voltage across the strip holds them in balance: <strong>' + u + '</strong> in ' + M[s][0].replace(/^[CB]/, function (z) { return z.toLowerCase(); }) + '. Here the ' + (neg ? '<strong>negative</strong>' : '<strong>positive</strong>') + ' charges collect ' + (h > 0.01 ? (dn ? 'below' : 'above') : 'nowhere, for the field is off') + '. ' + ['The sign shows that electrons carry the current, about 1.3 for each atom by this measure.', 'A riddle: in this metal the carriers seem to be positive! Free electrons cannot explain it. Part 7 will.', 'With few carriers the voltage is ten million times larger than in copper. So Hall sensors are made of semiconductors.', 'Again the carriers are positive. They are holes, empty places in a sea of electrons.'][s] + NOTE + 'Current 1 mA, strip 0.1 mm thick. Silicon with 10¹⁶ carriers per cm³.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-so6'] = function (figEl) { quiz(figEl, [
    ['What carries the current in copper?', 'Electrons that belong to the whole crystal', 'Copper ions', 'Phonons', 'Protons', 'About one per atom is free to move.'],
    ['How fast do electrons drift in a household wire?', 'About a tenth of a millimetre per second', 'At the speed of light', 'At the speed of sound', 'At 1,000 km/s', 'Their random speed is far greater.'],
    ['Why does the lamp light at once?', 'The electric push travels at nearly the speed of light', 'Electrons are fast', 'The lamp stores electrons', 'It does not', 'All electrons start together.'],
    ['Why do electrons hardly contribute to the heat capacity?', 'Only those near the Fermi energy can take up energy', 'They have no mass', 'They are too few', 'They are cold', 'The exclusion principle blocks the rest.'],
    ['What is the Fermi energy?', 'The energy up to which states are filled at absolute zero', 'The energy of the nucleus', 'The energy of heat', 'The price of a metal', 'Several electronvolts in most metals.'],
    ['What stops electrons in warm, pure copper?', 'The trembling of the lattice', 'The atoms in their places', 'Air', 'Gravity', 'A perfect, still lattice would not hinder them.'],
    ['What happens to the resistance of a metal when it is cooled?', 'It falls to a value set by flaws', 'It rises', 'It stays the same', 'It becomes negative', 'In some metals it vanishes altogether, as Part 9 tells.'],
    ['What does the Hall voltage reveal?', 'Number and sign of the carriers', 'The melting point', 'The mass of the crystal', 'The colour', 'In some metals the sign is a surprise.'],
    ['Why do metals shine?', 'Their free electrons throw light back', 'They are polished by nature', 'They glow', 'They contain silver', 'Up to a certain frequency nothing gets in.'],
    ['Who first treated electrons in a metal as a gas?', 'Paul Drude', 'Isaac Newton', 'Marie Curie', 'Erwin Schrödinger', 'In 1900, three years after the electron was found.']
  ]); };
})();
