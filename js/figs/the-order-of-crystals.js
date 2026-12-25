/* ==========================================================================
   RNLearn — The Solid State | The Order of Crystals, Part 2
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
  var SER_PART = 2;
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
  var ERAS = [{ name: 'Shapes', color: '#d97706' }, { name: 'Counting patterns', color: '#7c3aed' }, { name: 'Surprises', color: '#0d9488' }];
  var EVENTS = [
    { year: '1611', icon: '❄️', era: 0, sec: 4, title: 'Kepler’s snowflake', text: 'Johannes Kepler asks why snowflakes have six corners and thinks of stacked balls.' },
    { year: '1669', icon: '📐', era: 0, sec: 1, title: 'Equal angles', text: 'Nicolas Steno finds that the angles between the faces of quartz are always the same.' },
    { year: '1784', icon: '🧱', era: 0, sec: 1, title: 'Tiny bricks', text: 'René Just Haüy explains the faces of crystals by small identical blocks.' },
    { year: '1850', icon: '🔢', era: 1, sec: 3, title: 'Fourteen lattices', text: 'Auguste Bravais proves that points can be repeated in space in only 14 ways.' },
    { year: '1891', icon: '🧮', era: 1, sec: 5, title: '230 patterns', text: 'Evgraf Fedorov and Arthur Schoenflies independently count all symmetries a crystal can have.' },
    { year: '1984', icon: '⭐', era: 2, sec: 6, title: 'The forbidden crystal', text: 'Dan Shechtman and colleagues report an alloy with fivefold symmetry, which no crystal should have.' },
    { year: '2005', icon: '✅', era: 2, sec: 4, title: 'Kepler was right', text: 'Thomas Hales’ proof appears: balls cannot be packed more densely than greengrocers stack oranges.' }
  ];
  FIG['fig-so2-timeline'] = function (figEl) {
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
  /* Figure: plane lattices */
  FIG['fig-so2-lat'] = function (figEl) { mk(figEl, function (q) {
    var b = 1.3, g = 75, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'so2-b', 'Length of the second step', 0.6, 1.6, 0.02, b, '', function (x) { b = x; draw(); }); sld(ctr, 'so2-g', 'Angle between the steps', 45, 120, 1, g, '°', function (x) { g = x; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 260, 'A lattice of points made by two steps'), svg = S.svg, fs = S.fs, cx = S.W / 2, cy = 130, k = 42, G = rad(g), i, j, cl = clipG(svg, 8, 8, S.W - 16, 244), ux = k, vx = k * b * Math.cos(G), vy = -k * b * Math.sin(G), n = Math.ceil(S.W / k) + 6; el('polygon', { points: [[cx, cy], [cx + ux, cy], [cx + ux + vx, cy + vy], [cx + vx, cy + vy]].map(function (p) { return p.join(','); }).join(' '), fill: AMBER, 'fill-opacity': 0.35, stroke: AMBER }, cl); for (j = -8; j <= 8; j++) for (i = -n; i <= n; i++) { var x = cx + i * ux + j * vx, y = cy + j * vy; if (x > 0 && x < S.W && y > 0 && y < 260) dot(cl, x, y, 5, BLUE); } arrow(svg, cx, cy, cx + ux, cy, RED, 2.6, 8); arrow(svg, cx, cy, cx + vx, cy + vy, GREEN, 2.6, 8);
      var e = 0.02, sq = Math.abs(b - 1) < e, r9 = g === 90, cen = Math.abs(2 * b * Math.cos(G) - 1) < 0.03 || Math.abs(b - 2 * Math.cos(G)) < 0.03 || Math.abs(2 * b * Math.cos(G) + 1) < 0.03, t = sq && r9 ? ['square', 'four quarter turns, and mirrors'] : sq && (g === 60 || g === 120) ? ['hexagonal', 'six turns of 60°, and mirrors'] : r9 ? ['rectangular', 'half turns and mirrors'] : sq || cen ? ['centred rectangular', 'half turns and mirrors, for its points also form rectangles with one more in the middle'] : ['oblique', 'only half turns'];
      out.innerHTML = 'Two steps, repeated for ever, make the whole lattice. The yellow cell is all one needs to know. This one is <strong>' + t[0] + '</strong>. It is brought back onto itself by ' + t[1] + '. ' + (t[0] === 'oblique' ? 'Most settings give this kind. Try to find the four others: square, rectangular, centred rectangular and hexagonal.' : 'You have found one of the special lattices.') + ' In the plane there are just <strong>five</strong> kinds, in space fourteen.' + NOTE + 'First step of length 1. The same lattice can be described by many different pairs of steps.</span>';
    }
    live(draw);
  }); };

  /* Figure: packing in space */
  FIG['fig-so2-pack'] = function (figEl) { mk(figEl, function (q) {
    var s = 2, a = 25, z = 1, D = [['Simple cubic', [[0, 0, 0]], 0.5, 6, 'polonium, almost alone among the elements'], ['Body-centred', [[0, 0, 0], [0.5, 0.5, 0.5]], Math.sqrt(3) / 4, 8, 'iron, tungsten and sodium'], ['Face-centred', [[0, 0, 0], [0.5, 0.5, 0], [0.5, 0, 0.5], [0, 0.5, 0.5]], Math.SQRT2 / 4, 12, 'copper, aluminium, gold and solid argon'], ['Diamond', [[0, 0, 0], [0.5, 0.5, 0], [0.5, 0, 0.5], [0, 0.5, 0.5], [0.25, 0.25, 0.25], [0.75, 0.75, 0.25], [0.75, 0.25, 0.75], [0.25, 0.75, 0.75]], Math.sqrt(3) / 8, 4, 'diamond, silicon and germanium']], w = div('', q), act = buttons(q, D.map(function (d) { return d[0]; }), function (i) { s = i; act(i); draw(); }), ctr = div('fig-controls', q); act(2); sld(ctr, 'so2-a', 'Turn the crystal', -90, 90, 1, a, '°', function (x) { a = x; draw(); }); sld(ctr, 'so2-z', 'Size of the balls', 0.3, 1, 0.02, z, '', function (x) { z = x; draw(); }); var out = readout(q);
    function draw() {
      var d = D[s], c = C(), S = newSVG(w, q, 280, 'Balls in a cubic cell'), svg = S.svg, cx = S.W / 2, cy = 140, k = 120, A = rad(a), e = 0.35, P = [], pr = function (p) { var x = p[0] - 0.5, y = p[1] - 0.5, zz = p[2] - 0.5, X = x * Math.cos(A) - y * Math.sin(A), Y = x * Math.sin(A) + y * Math.cos(A); return [cx + k * X, cy - k * (zz * Math.cos(e) + Y * Math.sin(e)), Y * Math.cos(e) - zz * Math.sin(e)]; }, i, j, l; d[1].forEach(function (b) { for (i = 0; i <= 1; i++) for (j = 0; j <= 1; j++) for (l = 0; l <= 1; l++) { var p = [b[0] + i, b[1] + j, b[2] + l]; if (p[0] <= 1 && p[1] <= 1 && p[2] <= 1) P.push(p); } }); var O = P.map(function (p) { var u = pr(p); return { z: u[2], f: function () { var on = p.every(function (v) { return v === 0 || v === 1; }), col = on ? BLUE : p.some(function (v) { return v === 0.25 || v === 0.75; }) ? PURPLE : AMBER; el('circle', { cx: u[0], cy: u[1], r: d[2] * k * z, fill: c.surface }, svg); el('circle', { cx: u[0], cy: u[1], r: d[2] * k * z, fill: col, 'fill-opacity': 0.55, stroke: col, 'stroke-width': 1.2 }, svg); el('circle', { cx: u[0] - d[2] * k * z * 0.35, cy: u[1] - d[2] * k * z * 0.35, r: d[2] * k * z * 0.22, fill: '#ffffff', 'fill-opacity': 0.45 }, svg); } }; }); [[0, 1], [1, 3], [3, 2], [2, 0]].forEach(function (E) { [0, 1].forEach(function (h) { var a1 = [E[0] & 1, E[0] >> 1, h], b1 = [E[1] & 1, E[1] >> 1, h], u = pr(a1), v = pr(b1); O.push({ z: (u[2] + v[2]) / 2 + 0.02, f: function () { el('line', { x1: u[0], y1: u[1], x2: v[0], y2: v[1], stroke: c.ink2, 'stroke-width': 1.4 }, svg); } }); }); }); [0, 1, 2, 3].forEach(function (E) { var u = pr([E & 1, E >> 1, 0]), v = pr([E & 1, E >> 1, 1]); O.push({ z: (u[2] + v[2]) / 2 + 0.02, f: function () { el('line', { x1: u[0], y1: u[1], x2: v[0], y2: v[1], stroke: c.ink2, 'stroke-width': 1.4 }, svg); } }); }); O.sort(function (x, y) { return y.z - x.z; }).forEach(function (o) { o.f(); });
      var n = d[1].length, pf = n * 4 / 3 * Math.PI * Math.pow(d[2], 3);
      out.innerHTML = '<strong>' + d[0] + '</strong>: each atom touches ' + d[3] + ' neighbours. If the balls touch, they fill <strong>' + pct(pf, 0) + '</strong> of the space. So are built ' + d[4] + '. ' + ['It wastes much room and is rare.', 'Not the densest way, but a favourite of the harder metals.', 'It is as dense as any packing can be, just like oranges at a greengrocer’s.', 'Two thirds of the space is empty. Atoms that hold on to exactly four neighbours pay no heed to density.'][s] + ' Make the balls smaller to look inside.' + NOTE + 'One cell, which repeats in all directions. Colours only show the positions.</span>';
    }
    live(draw);
  }); };

  /* Figure: polygons round a point */
  FIG['fig-so2-five'] = function (figEl) { mk(figEl, function (q) {
    var n = 5, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'so2-n', 'Corners of the tile', 3, 9, 1, n, '', function (x) { n = x; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 260, 'Regular tiles laid round a point'), svg = S.svg, cx = S.W / 2, cy = 130, al = 180 - 360 / n, k = Math.floor(360 / al + 1e-6), gap = 360 - k * al, L = { 3: 88, 4: 78, 5: 62, 6: 56, 7: 48, 8: 42, 9: 37 }[n], i, j; for (i = 0; i < k; i++) { var t = rad(-90 + gap / 2 + i * al), x = cx, y = cy, p = [[x, y]]; for (j = 0; j < n - 1; j++) { x += L * Math.cos(t); y += L * Math.sin(t); p.push([x, y]); t += rad(360 / n); } el('polygon', { points: p.map(function (u) { return u[0].toFixed(1) + ',' + u[1].toFixed(1); }).join(' '), fill: [BLUE, GREEN, AMBER, PURPLE, TEAL, RED][i % 6], 'fill-opacity': 0.35, stroke: c.ink2 }, svg); } dot(svg, cx, cy, 5, c.ink); if (gap > 0.5) txt(svg, cx, cy - Math.min(105, L * 1.35), 'gap ' + num(gap, 0) + '°', { size: S.fs(12), weight: 700, fill: RED });
      out.innerHTML = 'A regular tile with ' + n + ' corners has angles of ' + num(al, 1) + '°. ' + (gap < 0.5 ? '<strong>' + k + ' of them fit exactly</strong> round a point, and the plane can be covered without a gap.' : k + ' of them leave a <strong>gap of ' + num(gap, 0) + '°</strong>, and one more would overlap. No floor can be laid with them.') + ' Only triangles, squares and hexagons work. So a crystal can look the same after a third, a quarter or a sixth of a turn, or after half a turn, but never after a fifth. That was taught for more than a century, and it is true for everything that <em>repeats</em>.' + NOTE + 'The full proof considers the lattice points, not tiles, but the result is the same.</span>';
    }
    live(draw);
  }); };

  /* Figure: order and disorder */
  FIG['fig-so2-dis'] = function (figEl) { mk(figEl, function (q) {
    var d = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'so2-d', 'Disorder', 0, 100, 2, d, '%', function (x) { d = x; draw(); }); var out = readout(q), N = 15, BX = N, BY = 16 * Math.sqrt(3) / 2, CR = [], GL = null, i, j; for (j = 0; j < 16; j++) for (i = 0; i < N; i++) CR.push([i + (j % 2) / 2, j * Math.sqrt(3) / 2]);
    function wrap(x, L) { return x - L * Math.round(x / L); }
    (function () { var r = warm(5), P = CR.map(function () { return [r() * BX, r() * BY]; }), it, a, b; for (it = 0; it < 90; it++) { var F = P.map(function () { return [0, 0]; }); for (a = 0; a < P.length; a++) for (b = 0; b < a; b++) { var dx = wrap(P[a][0] - P[b][0], BX), dy = wrap(P[a][1] - P[b][1], BY), R = Math.hypot(dx, dy); if (R < 0.99) { var f = 0.42 * (0.99 - R) / (R + 0.01); F[a][0] += dx * f; F[a][1] += dy * f; F[b][0] -= dx * f; F[b][1] -= dy * f; } } P = P.map(function (p, k) { return [p[0] + F[k][0], p[1] + F[k][1]]; }); } GL = P; })();
    function pts() { var r = warm(9), g = d / 100; if (d >= 60) return GL.map(function (p) { return p; }); var s = g * 0.3; return CR.map(function (p) { return [p[0] + s * gauss(r), p[1] + s * gauss(r)]; }); }
    function draw() {
      var c = C(), P = pts(), pn = panes(q, 2, 240, [1, 1.3]), S = newSVG(w, q, pn.H, 'Atoms in a layer and the distances between them'), svg = S.svg, fs = S.fs, p0 = pn.P[0], k = Math.min(p0.w - 10, 210) / 11, cl = clipG(svg, p0.x + p0.w / 2 - 5.5 * k, p0.y + 4, 11 * k, 11 * k); P.forEach(function (p) { [-1, 0, 1].forEach(function (a) { [-1, 0, 1].forEach(function (b) { var x = p[0] + a * BX, y = p[1] + b * BY; if (x > -1 && x < 12 && y > -1 && y < 12) el('circle', { cx: p0.x + p0.w / 2 - 5.5 * k + x * k, cy: p0.y + 4 + y * k, r: k * 0.46, fill: BLUE, 'fill-opacity': 0.5, stroke: BLUE }, cl); }); }); });
      var nb = 100, H = new Array(nb).fill(0), a, b, mx = 5; for (a = 0; a < P.length; a++) for (b = 0; b < a; b++) { var R = Math.hypot(wrap(P[a][0] - P[b][0], BX), wrap(P[a][1] - P[b][1], BY)), t = Math.floor(R / 6 * nb); if (t < nb) H[t] += 2; } var rho = P.length / (BX * BY), G = H.map(function (h, i) { var r0 = i * 0.06, r1 = r0 + 0.06; return h / P.length / (rho * Math.PI * (r1 * r1 - r0 * r0)); }), GS = G.map(function (v, i) { return ((G[i - 1] || 0) + 2 * v + (G[i + 1] || 0)) / 4; }); var o = ext(pn.P[1], { x0: 0, x1: 6, y0: 0, y1: mx, xl: 'distance (atoms)', yl: 'how often' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 6, 6), yt: [[0, '0'], [1, '1']] })), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T); hline(svg, ax, o, 1, c.muted); polyline(g, GS.map(function (v, i) { return [ax.X((i + 0.5) * 0.06), ax.Y(v)]; }), { stroke: RED, 'stroke-width': 2.2 });
      out.innerHTML = (d < 60 ? (d === 0 ? 'A perfect <strong>crystal</strong>.' : 'A <strong>crystal</strong> whose atoms are ' + (d < 30 ? 'a little' : 'strongly') + ' displaced, as by heat.') + ' Certain distances occur again and again, others never. The peaks go on however far one looks: <strong>long-range order</strong>.' : 'A <strong>glass</strong>. Each atom still has neighbours at the usual distance, so there is a first peak. But after three or four atoms every distance is equally likely. The order is lost.') + ' Seen from close by the two are alike. The difference shows only at a distance.' + NOTE + '240 discs in a plane. Below 60 % displaced from their places in a crystal, above it packed at random. “1” is the average density.</span>';
    }
    live(draw);
  }); };

  FIG['fig-quiz-so2'] = function (figEl) { quiz(figEl, [
    ['What is a crystal?', 'A solid whose pattern of atoms repeats regularly', 'Any transparent stone', 'A very hard glass', 'A frozen gas', 'Most metals are crystals too.'],
    ['What is a unit cell?', 'The small block that builds the crystal by repetition', 'A living cell', 'The largest crystal', 'An atom', 'Knowing it one knows the whole.'],
    ['How many kinds of lattice are there in space?', '14', '5', '230', 'Infinitely many', 'Shown by Bravais.'],
    ['How much of space do close-packed balls fill?', '74 %', '100 %', '52 %', '34 %', 'Kepler guessed it, Hales proved it.'],
    ['Which symmetry can a repeating crystal not have?', 'Fivefold', 'Twofold', 'Fourfold', 'Sixfold', 'Fivefold tiles leave gaps.'],
    ['What did Shechtman find?', 'A solid with sharp spots and fivefold symmetry', 'A new element', 'A liquid metal', 'The structure of salt', 'A quasicrystal: ordered, but never repeating.'],
    ['How does glass differ from a crystal?', 'It has no order over long distances', 'It has no atoms', 'It is always liquid', 'It is softer', 'Its neighbours are arranged much as in a crystal.'],
    ['Why do snowflakes have six corners?', 'The molecules of ice form hexagons', 'The wind has six directions', 'By chance', 'The cloud is hexagonal', 'The small pattern shows in the large.'],
    ['Why is silicon’s structure so open?', 'Each atom bonds with exactly four neighbours', 'It is hot', 'It contains air', 'The atoms are small', 'Directed bonds matter more than density.'],
    ['Why do metals not look like crystals?', 'They consist of many tiny crystals side by side', 'They are not crystals', 'They are liquids', 'They are painted', 'On galvanised steel one can see the grains.']
  ]); };
})();
