/* ==========================================================================
   RNLearn — The Solid State | Electricity without Resistance, Part 9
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
  var SER_PART = 9;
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
  var ERAS = [{ name: 'Found in the cold', color: '#d97706' }, { name: 'Understood', color: '#7c3aed' }, { name: 'Warmer', color: '#0d9488' }];
  var EVENTS = [
    { year: '1911', icon: '🧊', era: 0, sec: 1, title: 'Mercury at 4.2 K', text: 'In Heike Kamerlingh Onnes’ laboratory in Leiden the resistance of mercury vanishes.' },
    { year: '1933', icon: '🧲', era: 0, sec: 1, title: 'Fields thrown out', text: 'Walther Meissner and Robert Ochsenfeld find that a superconductor expels a magnetic field.' },
    { year: '1950', icon: '⚖️', era: 0, sec: 3, title: 'Heavier atoms, colder', text: 'Emanuel Maxwell and, separately, a team at Rutgers find that heavier isotopes of mercury become superconducting at lower temperature.' },
    { year: '1957', icon: '👯', era: 1, sec: 4, title: 'Pairs', text: 'John Bardeen, Leon Cooper and Robert Schrieffer publish the theory, 46 years after the discovery.' },
    { year: '1957', icon: '🌀', era: 1, sec: 5, title: 'Threads of field', text: 'Alexei Abrikosov shows that a field can enter in a lattice of whirls.' },
    { year: '1986', icon: '🏺', era: 2, sec: 6, title: 'A ceramic surprise', text: 'Georg Bednorz and Alex Müller find superconductivity near 30 K in a copper oxide.' },
    { year: '2015', icon: '💎', era: 2, sec: 6, title: '203 K under pressure', text: 'Hydrogen sulphide squeezed between diamonds becomes superconducting at −70 °C.' }
  ];
  FIG['fig-so9-timeline'] = function (figEl) {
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
  /* Figure: recipe for Tc */
  FIG['fig-so9-rec'] = function (figEl) { mk(figEl, function (q) {
    var th = 276, l = 0.8, E = [['Al', 428, 0.43, 1.2], ['Sn', 200, 0.72, 3.7], ['Pb', 105, 1.55, 7.2], ['Nb', 276, 0.82, 9.2], ['H₃S', 1300, 2.1, 203]], w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'so9-l', 'Bond of electrons and lattice', 0.2, 2.6, 0.05, l, '', function (x) { l = x; draw(); }); sld(ctr, 'so9-th', 'Stiffness (Debye temperature)', 80, 1500, 10, th, 'K', function (x) { th = x; draw(); }); var out = readout(q);
    function Tc(t, l) { var d = l - 0.12 * (1 + 0.62 * l); return d <= 0.005 ? 0 : t / 1.45 * Math.exp(-1.04 * (1 + l) / d); }
    function draw() {
      var c = C(), S = newSVG(w, q, 260, 'Transition temperature against coupling'), svg = S.svg, fs = S.fs, o = wide({ L: 60, R: S.W - 14, T: 14, B: 216, x0: 0.2, x1: 2.6, y0: -1.5, y1: 2.6, xl: 'bond between electrons and lattice', yl: 'superconducting below (K)' }, S.W), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0.5, 2.5, 4), yt: [[-1, '0.1'], [0, '1'], [1, '10'], [2, '100']] })), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T); hline(svg, ax, o, Math.log10(77), c.muted); txt(svg, o.L + 8, ax.Y(Math.log10(77)) - 5, 'liquid nitrogen', { anchor: 'start', size: fs(9.5), fill: c.muted }); fplot(cl, ax, o, function (x) { return Math.log10(Math.max(1e-5, Tc(th, x))); }, { stroke: PURPLE, 'stroke-width': 2.8 }, 200); E.forEach(function (e) { dot(svg, ax.X(e[2]), ax.Y(Math.log10(e[3])), 4.5, GREEN); txt(svg, ax.X(e[2]) + 8, ax.Y(Math.log10(e[3])) + 13, e[0], { anchor: 'start', size: fs(10), weight: 600, fill: GREEN }); }); var t = Tc(th, l); dot(svg, ax.X(l), ax.Y(Math.max(-1.5, Math.log10(Math.max(1e-5, t)))), 6, RED, c.surface);
      out.innerHTML = 'With this recipe a metal would lose its resistance below <strong>' + (t < 0.01 ? 'one hundredth of a kelvin' : num(t, t < 10 ? 1 : 0) + ' K') + '</strong>. Two things help: electrons that strongly pull at the lattice, and a stiff lattice of light atoms that vibrates fast. ' + (l < 0.4 ? 'With a weak bond nearly nothing happens. That is why copper, silver and gold, the best ordinary conductors, never become superconducting in any experiment.' : th > 1000 ? 'Hydrogen has the lightest atoms of all. Under enormous pressure its compounds reach the highest temperatures known.' : 'Good conductors are poor superconductors, for the same bond that forms pairs also makes resistance when it is warm.') + NOTE + 'McMillan’s formula (1968) with μ* = 0.12. Green: measured values with coupling strengths from the literature, approximate. H₃S at 155 GPa.</span>';
    }
    live(draw);
  }); };

  /* Figure: gap */
  FIG['fig-so9-gap'] = function (figEl) { mk(figEl, function (q) {
    var s = 1, T = 2, M = [['Aluminium', 1.18], ['Lead', 7.2], ['Niobium', 9.25]], w = div('', q), act = buttons(q, M.map(function (m) { return m[0]; }), function (i) { s = i; act(i); draw(); }), ctr = div('fig-controls', q); act(1); sld(ctr, 'so9-T', 'Temperature', 0.1, 10, 0.1, T, 'K', function (x) { T = x; draw(); }); var out = readout(q);
    function D(t, tc) { return t >= tc ? 0 : 1.764 * 0.08617 * tc * Math.tanh(1.74 * Math.sqrt(tc / t - 1)); }
    function draw() {
      var tc = M[s][1], d = D(T, tc), c = C(), pn = panes(q, 2, 240, [1, 1.2]), S = newSVG(w, q, pn.H, 'The gap against temperature, and the states of the electrons'), svg = S.svg, fs = S.fs, o = ext(pn.P[0], { x0: 0, x1: 10, y0: 0, y1: 1.6, xl: 'temperature (K)', yl: 'gap (meV)' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 10, 5), yt: niceTicks(0, 1.5, 3) })); M.forEach(function (m, i) { fplot(svg, ax, o, function (x) { return D(Math.max(0.01, x), m[1]); }, { stroke: i === s ? PURPLE : c.faint, 'stroke-width': i === s ? 2.8 : 1.6 }, 300); }); dot(svg, ax.X(T), ax.Y(d), 6, RED, c.surface); var o2 = ext(pn.P[1], { x0: -4, x1: 4, y0: 0, y1: 4, xl: 'energy from the Fermi level (meV)', yl: 'states' }), a2 = axes(svg, c, fs, ext(o2, { xt: niceTicks(-4, 4, 4), yt: [[1, 'normal']] })), cl = clipG(svg, o2.L, o2.T, o2.R - o2.L, o2.B - o2.T), N = function (e) { var a = Math.abs(e); if (d < 1e-3) return 1; return a <= d ? 0 : Math.min(4, a / Math.sqrt(a * a - d * d)); }, k = 0.08617 * T, p = [[a2.X(-4), a2.Y(0)]], e; for (e = -4; e <= 4.001; e += 0.01) p.push([a2.X(e), a2.Y(N(e) / (Math.exp(e / k) + 1))]); p.push([a2.X(4), a2.Y(0)]); el('polygon', { points: p.map(function (u) { return u.join(','); }).join(' '), fill: BLUE, 'fill-opacity': 0.35 }, cl); hline(svg, a2, o2, 1, c.muted); fplot(cl, a2, o2, N, { stroke: PURPLE, 'stroke-width': 2.4 }, 800);
      out.innerHTML = '<strong>' + M[s][0] + '</strong> at ' + num(T, 1) + ' K ' + (d > 0 ? 'has a gap of <strong>' + num(d, 2) + ' meV</strong> on each side of the Fermi level. The states that were there have been pushed to its edges. Whoever wants to disturb a pair must pay ' + num(2 * d, 2) + ' meV, and the many small knocks that make up resistance in an ordinary metal are not enough. ' + (T > 0.7 * tc ? 'Heat already breaks many pairs, and the gap shrinks.' : 'Heat offers only ' + num(k, 2) + ' meV.') : 'is an ordinary metal. Above ' + num(tc, 1) + ' K there are no pairs and no gap.') + ' The gap can be seen directly in the current that tunnels through a thin layer of oxide.' + NOTE + 'BCS theory. The gap in the cold is 1.76 times <em>k</em> times the transition temperature. In lead it is really somewhat larger, 1.35 meV. Blue: occupied states.</span>';
    }
    live(draw);
  }); };

  /* Figure: vortices */
  FIG['fig-so9-vor'] = function (figEl) { mk(figEl, function (q) {
    var s = 1, b = -0.3, M = [['Lead', 0.080, 0.080, 1], ['Niobium', 0.17, 0.40, 2], ['Niobium–titanium', 0.01, 10.5, 2], ['Niobium–tin', 0.02, 24, 2]], w = div('', q), act = buttons(q, M.map(function (m) { return m[0]; }), function (i) { s = i; act(i); draw(); }), ctr = div('fig-controls', q); act(2); s = 2; sld(ctr, 'so9-b', 'Field (power of ten, tesla)', -3, 1.6, 0.05, b, '', function (x) { b = x; draw(); }); var out = readout(q);
    function draw() {
      var m = M[s], B = Math.pow(10, b), st = B < m[1] ? 0 : B < m[2] ? 1 : 2, a = 1.075 * Math.sqrt(2.068e-15 / B) * 1e9, c = C(), pn = panes(q, 2, 240, [1, 1.1]), S = newSVG(w, q, pn.H, 'Field in a superconductor'), svg = S.svg, fs = S.fs, P = pn.P[0], R = 200, x0 = P.x + (P.w - R) / 2, y0 = P.y + 8, cl = clipG(svg, x0, y0, R, R); el('rect', { x: x0, y: y0, width: R, height: R, fill: st === 2 ? c.raised : BLUE, 'fill-opacity': st === 2 ? 1 : 0.3, stroke: c.ink2 }, svg); if (st === 1) { var px = Math.max(13, Math.min(150, a * 200 / 300)), i, j; for (j = -1; j < R / px / 0.866 + 1; j++) for (i = -1; i < R / px + 1; i++) { var X = x0 + (i + (j % 2 ? 0.5 : 0)) * px + px / 3, Y = y0 + j * px * 0.866 + px / 3; el('circle', { cx: X, cy: Y, r: Math.min(px * 0.42, 16), fill: c.surface }, cl); el('circle', { cx: X, cy: Y, r: Math.min(px * 0.42, 16), fill: '#fbbf24', 'fill-opacity': 0.95 }, cl); dot(cl, X, Y, Math.min(4, px * 0.18), RED); } } else if (st === 2) for (i = 0; i < 9; i++) for (j = 0; j < 9; j++) dot(cl, x0 + 12 + i * 22, y0 + 12 + j * 22, 2, RED); txt(svg, x0 + R / 2, y0 + R + 18, st === 1 && a * 200 / 300 >= 13 && a * 200 / 300 <= 150 ? '300 nm wide' : 'schematic', { size: fs(10), fill: c.muted });
      var o = ext(pn.P[1], { x0: -3, x1: 1.6, y0: 0, y1: 4, xl: 'magnetic field (T)', yl: '' }), ax = axes(svg, c, fs, ext(o, { xt: [[-3, '0.001'], [-2, '0.01'], [-1, '0.1'], [0, '1'], [1, '10']], yt: [] })); M.forEach(function (n, k) { var y = ax.Y(3.35 - k * 0.95), h = 15, xa = ax.X(Math.log10(n[1])), xb = ax.X(Math.log10(n[2])); el('rect', { x: o.L, y: y, width: xa - o.L, height: h, fill: BLUE, 'fill-opacity': k === s ? 0.75 : 0.25 }, svg); if (xb > xa) el('rect', { x: xa, y: y, width: xb - xa, height: h, fill: AMBER, 'fill-opacity': k === s ? 0.8 : 0.28 }, svg); txt(svg, o.L + 4, y - 4, n[0], { anchor: 'start', size: fs(10), weight: k === s ? 700 : 400, fill: c.ink2 }); }); vline(svg, ax, o, b, RED);
      out.innerHTML = '<strong>' + m[0] + '</strong> in a field of ' + (B < 0.01 ? num(B * 1000, 1) + ' mT' : B < 1 ? num(B * 1000, 0) + ' mT' : num(B, 1) + ' T') + ': ' + (st === 0 ? 'the field is <strong>thrown out completely</strong>. Currents on the surface keep it away.' : st === 1 ? 'the field enters in <strong>thin threads</strong>, ' + num(a, 0) + ' nm apart. Round each a current whirls, and each carries exactly the same amount of field, the smallest there is. Between them the metal remains superconducting. If the threads are pinned to flaws, a strong current can flow without loss.' : 'the field is too strong. Superconductivity is <strong>destroyed</strong>.') + ' ' + (s === 0 ? 'Lead is of the first type: all or nothing. Useless for strong magnets.' : s === 1 ? 'Niobium is the only common pure metal of the second type.' : 'From such wires the magnets of hospitals and particle colliders are wound.') + NOTE + 'Values near absolute zero, for the two alloys at a few kelvin approximate. Blue: field kept out. Yellow: threads.</span>';
    }
    live(draw);
  }); };

  /* Figure: record temperatures */
  FIG['fig-so9-tc'] = function (figEl) { mk(figEl, function (q) {
    var D = [['Mercury', 1911, 4.2, 0], ['Lead', 1913, 7.2, 0], ['Niobium', 1930, 9.2, 0], ['Niobium nitride', 1941, 16, 0], ['Niobium–tin', 1954, 18, 0], ['Niobium–germanium', 1973, 23, 0], ['La–Ba–Cu oxide', 1986, 35, 1], ['Y–Ba–Cu oxide', 1987, 93, 1], ['Bi–Sr–Ca–Cu oxide', 1988, 110, 1], ['Hg–Ba–Ca–Cu oxide', 1993, 133, 1], ['Magnesium diboride', 2001, 39, 0], ['Iron arsenides', 2008, 55, 2], ['Hydrogen sulphide', 2015, 203, 3], ['Lanthanum hydride', 2019, 250, 3]], K = [['metals', BLUE], ['copper oxides', RED], ['iron compounds', GREEN], ['hydrides under pressure', PURPLE]], s = 7, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'so9-s', 'Discovery', 1, 14, 1, 8, '', function (x) { s = x - 1; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 270, 'Transition temperatures by year of discovery'), svg = S.svg, fs = S.fs, o = wide({ L: 54, R: S.W - 14, T: 14, B: 226, x0: 1905, x1: 2025, y0: 0, y1: 310, xl: 'year', yl: 'superconducting below (K)' }, S.W), ax = axes(svg, c, fs, ext(o, { xt: [[1920, '1920'], [1950, '1950'], [1980, '1980'], [2010, '2010']], yt: niceTicks(0, 300, 3) })), d = D[s]; hline(svg, ax, o, 77, c.muted); txt(svg, o.L + 6, ax.Y(77) - 5, 'liquid nitrogen, 77 K', { anchor: 'start', size: fs(9.5), fill: c.muted }); hline(svg, ax, o, 293, c.muted); txt(svg, o.L + 6, ax.Y(293) + 13, 'room temperature', { anchor: 'start', size: fs(9.5), fill: c.muted }); D.forEach(function (e, i) { dot(svg, ax.X(e[1]), ax.Y(e[2]), i === s ? 8 : 5, K[e[3]][1], i === s ? c.ink : c.surface); }); vleg(svg, K.map(function (k) { return [k[1], k[0]]; }), o.L + 8, ax.Y(240), fs, c.ink2);
      out.innerHTML = '<strong>' + d[0] + '</strong>, ' + d[1] + ': superconducting below <strong>' + d[2] + ' K</strong> (' + (d[2] - 273 < 0 ? '−' : '') + Math.abs(Math.round(d[2] - 273.15)) + ' °C). ' + ['Phonons bind the pairs. For 75 years progress was painfully slow, and many thought that about 30 K was the limit.', 'A ceramic that hardly conducts at room temperature. ' + (d[2] > 77 ? 'Liquid nitrogen is enough to cool it, and that is cheaper than milk.' : 'It started a gold rush among physicists.') + ' What binds the pairs is still not agreed.', 'A shock: iron is a magnet, and magnetism was thought to be the enemy of superconductivity.', 'Light hydrogen atoms vibrate fast, just as the recipe in Figure 3 demands. But one needs more than a million times the pressure of air.'][d[3]] + NOTE + 'Highest value soon after discovery. Several reports of superconductivity at room temperature since 2020 have been withdrawn or could not be repeated.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-so9'] = function (figEl) { quiz(figEl, [
    ['What two things does a superconductor do?', 'It loses all resistance and throws out magnetic fields', 'It glows and hums', 'It melts and freezes', 'It attracts iron', 'The second is what sets it apart from a mere perfect conductor.'],
    ['What is a Cooper pair?', 'Two electrons weakly bound to each other', 'An electron and a hole', 'Two atoms', 'Two magnets', 'In most metals the lattice binds them.'],
    ['How do electrons that repel each other come to be bound?', 'One leaves a trail in the lattice that attracts the other', 'By gravity', 'By glue', 'By collisions', 'Like two sleepers in the hollow of a mattress.'],
    ['What did the isotope effect show?', 'That the vibrations of the lattice matter', 'That mercury is poisonous', 'That neutrons are heavy', 'That atoms do not exist', 'Heavier atoms vibrate more slowly.'],
    ['Why does a pair not lose energy in small knocks?', 'It would cost at least the gap', 'It has no mass', 'It is too fast', 'It is too large', 'And all pairs are in the same state.'],
    ['What enters a superconductor of the second type?', 'Thin threads of magnetic field', 'Air', 'Water', 'Nothing at all', 'Abrikosov’s vortices.'],
    ['Why must the threads be pinned?', 'Moving threads would cause resistance', 'They would fall out', 'They would melt', 'To make them visible', 'Flaws help once more.'],
    ['What surprised the world in 1986?', 'A ceramic became superconducting at about 30 K', 'Copper became superconducting', 'Helium froze', 'Magnets stopped working', 'Soon after, 93 K was reached.'],
    ['Why do hydrides reach such high temperatures?', 'Their light atoms vibrate very fast', 'They are cheap', 'They are liquid', 'They are magnetic', 'But only under enormous pressure.'],
    ['Where are superconductors used today?', 'In the magnets of hospital scanners', 'In every light switch', 'In pencils', 'In car tyres', 'And in particle colliders.']
  ]); };
})();
