/* ==========================================================================
   RNLearn — The Solid State | New States of Matter, Part 10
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
  var SER_PART = 10;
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
  var ERAS = [{ name: 'Steps', color: '#d97706' }, { name: 'Flatland', color: '#7c3aed' }, { name: 'Topology', color: '#0d9488' }];
  var EVENTS = [
    { year: '1980', icon: '🪜', era: 0, sec: 3, title: 'Steps in Grenoble', text: 'Klaus von Klitzing finds that the Hall resistance of a flat electron layer takes only certain exact values.' },
    { year: '1982', icon: '🍩', era: 2, sec: 4, title: 'A whole number appears', text: 'David Thouless and three colleagues show that the steps count something topological.' },
    { year: '1982', icon: '➗', era: 0, sec: 3, title: 'Steps at fractions', text: 'Daniel Tsui, Horst Störmer and Arthur Gossard find steps where there should be none.' },
    { year: '1988', icon: '💡', era: 2, sec: 4, title: 'Without a field', text: 'Duncan Haldane shows on paper that such steps need no outer magnetic field.' },
    { year: '2004', icon: '✏️', era: 1, sec: 5, title: 'Graphene', text: 'Andre Geim, Konstantin Novoselov and colleagues use sticky tape to isolate a single layer of carbon.' },
    { year: '2005', icon: '↔️', era: 2, sec: 4, title: 'Two lanes at the edge', text: 'Charles Kane and Eugene Mele predict an insulator whose edge must conduct.' },
    { year: '2007', icon: '🧪', era: 2, sec: 4, title: 'Found', text: 'A team in Würzburg sees the conducting edge in thin layers of mercury telluride.' },
    { year: '2018', icon: '🌀', era: 1, sec: 6, title: 'The magic angle', text: 'Two layers of graphene twisted by about 1.1 degrees become superconducting.' }
  ];
  FIG['fig-so10-timeline'] = function (figEl) {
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
  /* Figure: quantum Hall effect */
  FIG['fig-so10-qhe'] = function (figEl) { mk(figEl, function (q) {
    var B = 6.2, T = 1.5, n = 3, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'so10-B', 'Magnetic field', 0.5, 14, 0.1, B, 'T', function (x) { B = x; draw(); }); sld(ctr, 'so10-T', 'Temperature', 0.3, 60, 0.1, T, 'K', function (x) { T = x; draw(); }); var out = readout(q), RK = 25.812807;
    function cond(b) { var nu = n * 1e15 * 4.13567e-15 / b, hw = 1.728 * b, W = 0.16 + 0.0862 * T * 1.6, N = 60, i, s = 0, x = 0, per = nu; var zee = 0.42 * b + 0.12 * b; for (i = 0; i < N; i++) { var L = Math.floor(i / 2), g = i % 2 ? zee / 2 : -zee / 2, lo = i, w2 = W / (i % 2 ? hw - zee : zee) * 0.5; } for (i = 0; i < N; i++) { var gp = Math.min(zee, hw - zee), wd = 0.05 + 0.3 * W / gp, f = 1 / (1 + Math.exp(-(per - (i + 0.5)) / Math.min(wd * 0.35, 3))); s += f; x += f * (1 - f) * (Math.floor(i / 2) + 0.5) * 1.1; } return [s, x]; }
    function R(b) { var s = cond(b), d = s[0] * s[0] + s[1] * s[1]; return [RK * s[0] / d, RK * s[1] / d]; }
    function draw() {
      var c = C(), S = newSVG(w, q, 280, 'Hall resistance and resistance along the strip against field'), svg = S.svg, fs = S.fs, o = wide({ L: 54, R: S.W - 14, T: 14, B: 236, x0: 0, x1: 14, y0: 0, y1: 28, xl: 'magnetic field (T)', yl: 'resistance (kΩ)' }, S.W), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 14, 7), yt: niceTicks(0, 25, 5) })), i; [1, 2, 3, 4, 6].forEach(function (v) { hline(svg, ax, o, RK / v, c.border); txt(svg, o.L + 6, ax.Y(RK / v) - 3, 'h/' + (v > 1 ? v : '') + 'e²', { anchor: 'start', size: fs(9), fill: c.muted }); }); fplot(svg, ax, o, function (b) { return Math.min(28, R(Math.max(0.3, b))[0]); }, { stroke: RED, 'stroke-width': 2.8 }, 500); fplot(svg, ax, o, function (b) { return Math.min(28, R(Math.max(0.3, b))[1]); }, { stroke: BLUE, 'stroke-width': 1.8 }, 700); var r = R(B), nu = n * 1e15 * 4.13567e-15 / B; vline(svg, ax, o, B, c.ink2); dot(svg, ax.X(B), ax.Y(r[0]), 6, RED, c.surface); dot(svg, ax.X(B), ax.Y(r[1]), 5, BLUE, c.surface); var k = Math.round(RK / r[0]), on = Math.abs(RK / r[0] - k) < 0.004 && r[1] < 0.12;
      out.innerHTML = 'At ' + num(B, 1) + ' T the Hall resistance (red) is <strong>' + num(r[0], 3) + ' kΩ</strong>, the resistance along the strip (blue) ' + num(r[1], 2) + ' kΩ. ' + (on ? 'You are on a <strong>step</strong>: exactly ' + (k === 1 ? 'the full value' : ['', '', 'one half', 'one third', 'one quarter', 'one fifth', 'one sixth', 'one seventh', 'one eighth'][k] || 'one ' + k + 'th') + ' of 25,812.807 Ω. A little more or less field changes nothing, nor does dirt. And along the strip the current flows without any loss.' : T > 12 ? 'Heat smears the steps. The curve comes close to the straight line that Hall knew.' : 'You are between two steps. Here the electrons find ways through the interior, and the strip has resistance.') + NOTE + 'Model of a layer with 3 × 10¹⁵ electrons per m² in gallium arsenide, integer steps only. Widths schematic.</span>';
    }
    live(draw);
  }); };

  /* Figure: SSH chain */
  FIG['fig-so10-ssh'] = function (figEl) { mk(figEl, function (q) {
    var d = 0.4, z = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'so10-d', 'Which bonds are strong?', -0.8, 0.8, 0.02, d, '', function (x) { d = x; draw(); }); sld(ctr, 'so10-z', 'Dirt', 0, 0.6, 0.05, z, '', function (x) { z = x; draw(); }); var out = readout(q), n = 24;
    function solve() { var A = [], U = [], i, j, s, r = warm(8); for (i = 0; i < n; i++) { A.push(new Float64Array(n)); U.push(new Float64Array(n)); U[i][i] = 1; } for (i = 0; i < n - 1; i++) { var t = 1 + (i % 2 ? d : -d); t *= 1 + z * (2 * r() - 1); A[i][i + 1] = A[i + 1][i] = t; } for (s = 0; s < 12; s++) { var off = 0; for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) { if (Math.abs(A[i][j]) < 1e-12) continue; off += Math.abs(A[i][j]); var t2 = 0.5 * Math.atan2(2 * A[i][j], A[j][j] - A[i][i]), c = Math.cos(t2), e = Math.sin(t2), m, x, y; for (m = 0; m < n; m++) { x = A[m][i]; y = A[m][j]; A[m][i] = c * x - e * y; A[m][j] = e * x + c * y; } for (m = 0; m < n; m++) { x = A[i][m]; y = A[j][m]; A[i][m] = c * x - e * y; A[j][m] = e * x + c * y; } for (m = 0; m < n; m++) { x = U[m][i]; y = U[m][j]; U[m][i] = c * x - e * y; U[m][j] = e * x + c * y; } } if (off < 1e-9) break; } var o = []; for (i = 0; i < n; i++) o.push([A[i][i], U.map(function (u) { return u[i] * u[i]; })]); return o.sort(function (a, b) { return a[0] - b[0]; }); }
    function draw() {
      var L = solve(), top = d > 0.02, a = L[n / 2 - 1], b = L[n / 2], den = a[1].map(function (v, i) { return (v + b[1][i]) / 2; }), eg = den[0] + den[1] + den[n - 1] + den[n - 2], c = C(), S = newSVG(w, q, 290, 'A chain with strong and weak bonds, and its energy levels'), svg = S.svg, fs = S.fs, st = Math.min(26, (S.W - 40) / (n - 1)), x0 = S.W / 2 - st * (n - 1) / 2, i, mx = Math.max.apply(null, den); for (i = 0; i < n - 1; i++) { var t = 1 + (i % 2 ? d : -d); el('line', { x1: x0 + i * st, y1: 84, x2: x0 + (i + 1) * st, y2: 84, stroke: c.ink2, 'stroke-width': Math.max(0.6, 3.2 * t) }, svg); } for (i = 0; i < n; i++) { el('rect', { x: x0 + i * st - 3, y: 74 - 60 * den[i] / Math.max(mx, 0.12), width: 6, height: 60 * den[i] / Math.max(mx, 0.12), fill: RED, 'fill-opacity': 0.75 }, svg); dot(svg, x0 + i * st, 84, Math.min(6, st * 0.3), i % 2 ? AMBER : BLUE, c.surface); } var Y = function (e) { return 196 - e * 38; }; L.forEach(function (l, i) { var mid = i === n / 2 - 1 || i === n / 2, ed = mid && eg > 0.55 && Math.abs(l[0]) < 0.15; el('line', { x1: S.W / 2 - 70, x2: S.W / 2 + 70, y1: Y(l[0]), y2: Y(l[0]), stroke: ed ? RED : c.muted, 'stroke-width': ed ? 3 : 1.6 }, svg); }); txt(svg, S.W / 2 - 78, 200, 'energy', { anchor: 'end', size: fs(10), fill: c.muted }); if (eg > 0.55 && Math.abs(b[0]) < 0.15) txt(svg, S.W / 2 + 78, 200, 'edge states', { anchor: 'start', size: fs(10), weight: 700, fill: RED });
      out.innerHTML = (Math.abs(d) <= 0.02 ? 'All bonds are alike. There is no gap, and the chain conducts.' : top ? 'The chain ends with a <strong>weak</strong> bond on both sides. Inside it is an insulator with a gap, but two states sit in the middle of the gap, at the <strong>two ends</strong> (red bars: where the electron is). Winding number: <strong>1</strong>.' : 'The chain ends with a <strong>strong</strong> bond on both sides. It is an insulator, the gap is empty, and at the ends there is nothing special. Winding number: <strong>0</strong>.') + (z > 0 && top ? ' Even with dirt in all bonds the two states ' + (Math.abs(b[0]) < 0.08 ? 'stay where they are.' : 'hold out for a while.') : '') + ' Seen from inside the two insulators look the same. But one can turn the one into the other only by closing the gap, at zero. That is what “topological” means.' + NOTE + 'The Su–Schrieffer–Heeger model, 24 sites. Dirt changes the strength of the bonds at random. Bars show the two states nearest to zero.</span>';
    }
    live(draw);
  }); };

  /* Figure: graphene cone */
  FIG['fig-so10-gra'] = function (figEl) { mk(figEl, function (q) {
    var n = 2, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'so10-n', 'Voltage on the back plate', -60, 60, 1, 25, 'V', function (x) { n = x * 0.072; draw(); }); n = 25 * 0.072; var out = readout(q);
    function E(m) { return (m < 0 ? -1 : 1) * 6.582e-16 * 1e6 * Math.sqrt(Math.PI * Math.abs(m) * 1e16); }
    function rho(m) { return 1 / (0.155 + 1.602e-19 * 1.0 * Math.hypot(m, 0.08) * 1e16 * 1e3) * 1; }
    function draw() {
      var e = E(n), c = C(), pn = panes(q, 2, 240, [1, 1.2]), S = newSVG(w, q, pn.H, 'Cone of energies in graphene and its resistance'), svg = S.svg, fs = S.fs, P = pn.P[0], cx = P.x + P.w / 2, cy = P.y + 105, k = 260, h = 88, g = function (t) { return Math.abs(t) * 0.75; }; [-1, 1].forEach(function (s) { el('path', { d: 'M' + cx + ' ' + cy + ' L' + (cx - g(h)) + ' ' + (cy - s * h) + ' A' + g(h) + ' 14 0 0 ' + (s > 0 ? 1 : 0) + ' ' + (cx + g(h)) + ' ' + (cy - s * h) + ' Z', fill: c.raised, stroke: c.ink2 }, svg); el('ellipse', { cx: cx, cy: cy - s * h, rx: g(h), ry: 14, fill: s < 0 && e > -1 ? BLUE : c.raised, 'fill-opacity': s < 0 ? 0.35 : 1, stroke: c.ink2 }, svg); }); var y = -e * k, r = g(y); if (n >= 0) el('path', { d: 'M' + cx + ' ' + cy + ' L' + (cx - g(h)) + ' ' + (cy + h) + ' A' + g(h) + ' 14 0 0 0 ' + (cx + g(h)) + ' ' + (cy + h) + ' Z', fill: BLUE, 'fill-opacity': 0.45 }, svg); else el('path', { d: 'M' + (cx - r) + ' ' + (cy + y) + ' L' + (cx - g(h)) + ' ' + (cy + h) + ' A' + g(h) + ' 14 0 0 0 ' + (cx + g(h)) + ' ' + (cy + h) + ' L' + (cx + r) + ' ' + (cy + y) + ' Z', fill: BLUE, 'fill-opacity': 0.45 }, svg); if (n > 0) el('path', { d: 'M' + cx + ' ' + cy + ' L' + (cx - r) + ' ' + (cy + y) + ' L' + (cx + r) + ' ' + (cy + y) + ' Z', fill: BLUE, 'fill-opacity': 0.45 }, svg); el('ellipse', { cx: cx, cy: cy + y, rx: Math.max(1, r), ry: Math.max(0.6, r * 0.2), fill: BLUE, 'fill-opacity': 0.7, stroke: RED, 'stroke-width': 1.8 }, svg); txt(svg, cx, P.y + 226, 'energy upwards, blue: filled', { size: fs(10), fill: c.muted });
      var o = ext(pn.P[1], { x0: -60, x1: 60, y0: 0, y1: 5, xl: 'voltage on the back plate (V)', yl: 'resistance (kΩ)' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(-60, 60, 4), yt: niceTicks(0, 4, 2) })), V = n / 0.072; fplot(svg, ax, o, function (v) { return rho(v * 0.072); }, { stroke: PURPLE, 'stroke-width': 2.8 }, 300); dot(svg, ax.X(V), ax.Y(rho(n)), 6, RED, c.surface);
      out.innerHTML = 'In graphene energy grows in proportion to the wave number, as with light. All electrons run at about <strong>1,000 km/s</strong>, however little energy they have, as if they had no mass. ' + (Math.abs(n) < 0.05 ? 'Here the Fermi level lies at the tip, where the two cones touch. There are hardly any carriers, and the resistance is highest. Yet it never becomes infinite.' : 'The plate has drawn in ' + num(Math.abs(n), 1) + ' × 10¹² ' + (n > 0 ? 'electrons' : 'holes') + ' per cm². The Fermi level lies ' + num(Math.abs(e), 2) + ' eV ' + (n > 0 ? 'above' : 'below') + ' the tip.') + ' With one knob the same sheet can be made to carry electrons or holes.' + NOTE + 'Sheet on 300 nm of silicon oxide, mobility 10,000 cm²/Vs, simple model.</span>';
    }
    live(draw);
  }); };

  /* Figure: moire */
  FIG['fig-so10-moi'] = function (figEl) { mk(figEl, function (q) {
    var a = 5, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'so10-a', 'Twist', 0, 12, 0.1, a, '°', function (x) { a = x; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 280, 'Two honeycomb lattices twisted against each other'), svg = S.svg, W = Math.min(S.W - 10, 560), H = 270, x0 = (S.W - W) / 2, cl = clipG(svg, x0, 4, W, H), k = 9, i, j; [[-a / 2, BLUE], [a / 2, RED]].forEach(function (z) { var t = rad(z[0]), co = Math.cos(t), si = Math.sin(t), p = '', N = Math.ceil(Math.hypot(W, H) / k / 1.5) + 2; for (i = -N; i <= N; i++) for (j = -N; j <= N; j++) { var X = k * (i + j / 2), Y = k * j * Math.sqrt(3) / 2; [[0, 0], [0, k / Math.sqrt(3)]].forEach(function (b) { var u = X + b[0], v = Y + b[1], x = S.W / 2 + u * co - v * si, y = 4 + H / 2 + u * si + v * co; if (x > x0 && x < x0 + W && y > 4 && y < 4 + H) p += 'M' + (x - 1.5).toFixed(1) + ' ' + y.toFixed(1) + 'h3'; }); } el('path', { d: p, stroke: z[1], 'stroke-width': 3, 'stroke-opacity': 0.55, fill: 'none' }, cl); }); var L = a > 0 ? 0.246 / 2 / Math.sin(rad(a) / 2) : null;
      out.innerHTML = (L ? 'Twisted by ' + num(a, 1) + '°, the two sheets make a new, larger pattern that repeats every <strong>' + num(L, 1) + ' nm</strong>, ' + Math.round(L / 0.246) + ' times the cell of graphene. ' : 'Exactly on top of each other. No pattern appears. ') + (a > 0.9 && a < 1.3 ? '<strong>You are near the magic angle.</strong> Here the electrons nearly come to a standstill, and their repulsion takes over. Cooled to about 1.7 K, the sheets become superconducting, or an insulator, depending on the voltage applied. ' : 'The smaller the angle, the larger the pattern. Look for the magic angle of about 1.1°. ') + 'The electrons feel this pattern like a new crystal with bands of its own.' + NOTE + 'The atoms are drawn far too large. At very small angles the pattern is larger than the picture.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-so10'] = function (figEl) { quiz(figEl, [
    ['What did von Klitzing find?', 'Exact steps in the Hall resistance', 'A new metal', 'A superconductor at room temperature', 'A magnet without poles', 'The same in every sample.'],
    ['Why do the steps not depend on dirt?', 'They count a whole number that cannot change a little', 'The samples are perfect', 'Dirt evaporates', 'It is chance', 'A whole number can only jump.'],
    ['What is meant by topology here?', 'Properties that survive any gradual change', 'Maps of mountains', 'The study of surfaces of metals', 'A kind of glue', 'Like the number of holes in a doughnut.'],
    ['What is special about a topological insulator?', 'It insulates inside and must conduct at its edge or surface', 'It never conducts', 'It is made of glass', 'It is magnetic', 'The edge states cannot be removed without closing the gap.'],
    ['How was graphene first isolated?', 'With sticky tape from graphite', 'By melting diamond', 'With a laser', 'By freezing', 'Work that led to a Nobel Prize in 2010.'],
    ['How do electrons in graphene behave?', 'As if they had no mass', 'As if they were very heavy', 'They stand still', 'Like sound', 'Energy grows in proportion to wave number.'],
    ['What happens at the magic angle?', 'Electrons become slow, and repulsion takes over', 'The sheets tear', 'Light comes out', 'Nothing', 'At about 1.1 degrees.'],
    ['What is defined with the quantum Hall effect?', 'The standard of electrical resistance', 'The metre', 'The second', 'The colour red', '25,812.807 ohms divided by a whole number.'],
    ['What is strange about the fractional steps?', 'The current seems to be carried by fractions of an electron charge', 'They are upside down', 'They need no electrons', 'They occur only in water', 'It is a state that all electrons form together.'],
    ['What did all ten parts have in common?', 'Many simple atoms together do things none can do alone', 'All solids are metals', 'Everything is magnetic', 'Atoms are at rest', 'More is different, as Philip Anderson put it.']
  ]); };
})();
