/* ==========================================================================
   RNLearn — Linear Algebra You Can See | Determinants, Part 4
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

  /* Linear algebra shared helpers */
  function sqbox(o) {
    var h = o.B - o.T; if (o.R - o.L > 1.4 * h) { var mid = (o.L + o.R) / 2; o.L = mid - 0.7 * h; o.R = mid + 0.7 * h; }
    var w = o.R - o.L, span = Math.max((o.x1 - o.x0) / w, (o.y1 - o.y0) / h), cx = (o.x0 + o.x1) / 2, cy = (o.y0 + o.y1) / 2;
    o.x0 = cx - span * w / 2; o.x1 = cx + span * w / 2; o.y0 = cy - span * h / 2; o.y1 = cy + span * h / 2; return o;
  }
  function plane(svg, c, fs, o, nogrid) {
    sqbox(o); o.xt = o.xt || niceTicks(o.x0, o.x1, 6); o.yt = o.yt || niceTicks(o.y0, o.y1, 6);
    var ax = axes(svg, c, fs, o);
    el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.muted }, svg);
    el('line', { x1: ax.X(0), y1: o.T, x2: ax.X(0), y2: o.B, stroke: c.muted }, svg);
    ax.g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
    return ax;
  }
  function vec(svg, ax, p, q, col, w, label, fs, off) {
    arrow(svg, ax.X(p[0]), ax.Y(p[1]), ax.X(q[0]), ax.Y(q[1]), col, w || 2.4, 8);
    if (label) { var dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1, k = off || 14; txt(svg, ax.X(q[0]) + dx / L * k, ax.Y(q[1]) - dy / L * k + 4, label, { size: fs(12), fill: col, weight: 700 }); }
  }
  function mv(M, v) { return [M[0][0] * v[0] + M[0][1] * v[1], M[1][0] * v[0] + M[1][1] * v[1]]; }
  function mm(A, B) { return [[A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]], [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]]]; }
  function det2(M) { return M[0][0] * M[1][1] - M[0][1] * M[1][0]; }
  function sg(x, d) { return num(x, d === undefined ? 2 : d); }
  function vstr(v, d) { return '(' + sg(v[0], d) + ', ' + sg(v[1], d) + ')'; }
  function gridLines(g, ax, o, M, col, step, op) {
    var s = step || 1, R = Math.ceil(Math.max(Math.abs(o.x0), Math.abs(o.x1), Math.abs(o.y0), Math.abs(o.y1)) * 3 / s) * s;
    for (var k = -R; k <= R + 1e-9; k += s) {
      var a = mv(M, [k, -R]), b = mv(M, [k, R]), cc = mv(M, [-R, k]), d = mv(M, [R, k]);
      el('line', { x1: ax.X(a[0]), y1: ax.Y(a[1]), x2: ax.X(b[0]), y2: ax.Y(b[1]), stroke: col, 'stroke-opacity': op || 0.35, 'stroke-width': Math.abs(k) < 1e-9 ? 1.6 : 1 }, g);
      el('line', { x1: ax.X(cc[0]), y1: ax.Y(cc[1]), x2: ax.X(d[0]), y2: ax.Y(d[1]), stroke: col, 'stroke-opacity': op || 0.35, 'stroke-width': Math.abs(k) < 1e-9 ? 1.6 : 1 }, g);
    }
  }
  var FSHAPE = [[0, 0], [0.3, 0], [0.3, 0.6], [0.8, 0.6], [0.8, 0.9], [0.3, 0.9], [0.3, 1.2], [1, 1.2], [1, 1.5], [0, 1.5]];
  function shape(g, ax, M, P, col, op) {
    el('polygon', { points: P.map(function (p) { var q = mv(M, p); return ax.X(q[0]) + ',' + ax.Y(q[1]); }).join(' '), fill: col, 'fill-opacity': op === undefined ? 0.35 : op, stroke: col, 'stroke-width': 1.5 }, g);
  }
  function mstr(M, d) { return '[' + M.map(function (r) { return r.map(function (x) { return sg(x, d === undefined ? 2 : d); }).join(', '); }).join('; ') + ']'; }

  /* Series map */
  var SER_PART = 4;
  var SER_SLUGS = ['vectors', 'matrices-as-transformations', 'solving-linear-systems', 'determinants', 'eigenvectors-and-eigenvalues', 'least-squares', 'svd-and-pca', 'linear-algebra-at-work'];
  var SER_PARTS = [
    ['Vectors', 'Arrows and lists of numbers: adding, scaling, combinations, span, length and the dot product.'],
    ['Matrices as Transformations', 'A matrix moves every point of space: rotations, shears, projections, and multiplication as doing one after another.'],
    ['Solving Linear Systems', 'Intersecting lines and planes, Gaussian elimination, the inverse, and when a system is ill-conditioned.'],
    ['Determinants', 'How much a transformation stretches area and volume, orientation, and why zero means collapse.'],
    ['Eigenvectors and Eigenvalues', 'Directions a matrix only stretches, repeated multiplication, Markov chains and diagonalisation.'],
    ['Least Squares', 'Fitting lines to data by projection: the normal equations, regression and orthogonal bases.'],
    ['The SVD and PCA', 'Every matrix is a rotation, a stretch and a rotation; compressing images and finding the main directions in data.'],
    ['Linear Algebra at Work', 'PageRank, computer graphics, neural networks, recommendations and quantum states.']
  ];
  var SER_SHORT = ['Vectors', 'Matrices', 'Systems', 'Determinants', 'Eigen', 'Least sq.', 'SVD', 'At work'];
  var SER_GROUPS = [[0, '#d97706', 'Amber: vectors and matrices (Parts 1–2).'], [2, '#0e7490', 'Teal: systems and determinants (3–4).'], [4, '#7c3aed', 'Purple: eigenvectors and projections (5–6).'], [6, '#16a34a', 'Green: decompositions and applications (7–8).']];
  FIG['fig-la-map'] = function (figEl) {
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
      out.innerHTML = '<strong>Part ' + sel + ': ' + SER_PARTS[sel - 1][0] + '.</strong> ' + SER_PARTS[sel - 1][1] + link + NOTE + SER_GROUPS.map(function (q) { return q[2]; }).join(' ') + '</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Timeline */
  var ERAS = [
    { name: 'Solving equations', color: '#d97706' },
    { name: 'A theory of determinants', color: '#dc2626' },
    { name: 'Geometry and calculus', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1683', icon: '🗾', era: 0, sec: 8, title: 'Seki’s determinants', text: 'The Japanese mathematician Seki Takakazu describes determinants for eliminating unknowns from systems of equations, ten years before anyone in Europe.' },
    { year: '1693', icon: '✉️', era: 0, sec: 8, title: 'Leibniz’s letter', text: 'Gottfried Wilhelm Leibniz writes to l’Hôpital about a test, using numbered coefficients, for when three linear equations in two unknowns can all hold: a determinant must vanish.' },
    { year: '1750', icon: '📐', era: 0, sec: 8, title: 'Cramer’s rule', text: 'Gabriel Cramer publishes a general rule expressing each unknown of a linear system as a ratio of determinants, in a book on algebraic curves.' },
    { year: '1772', icon: '🧩', era: 1, sec: 6, title: 'Expansion by minors', text: 'Alexandre-Théophile Vandermonde treats determinants as functions in their own right, and Pierre-Simon Laplace gives the general expansion along a row.' },
    { year: '1812', icon: '📑', era: 1, sec: 7, title: 'Cauchy’s memoir', text: 'Augustin-Louis Cauchy presents a systematic theory of determinants, gives the word its modern meaning, and proves that the determinant of a product is the product of the determinants.' },
    { year: '1841', icon: '∂', era: 2, sec: 8, title: 'The Jacobian', text: 'Carl Jacobi publishes a treatise on functional determinants. The Jacobian determinant measures how a smooth change of variables stretches area and volume.' },
    { year: '1906', icon: '📚', era: 2, sec: 8, title: 'Muir’s history', text: 'Thomas Muir begins publishing a four-volume history of the theory of determinants, a sign of how large the subject had grown.' }
  ];
  FIG['fig-la4-timeline'] = function (figEl) {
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

  /* -----------------------------------------------------------------------
     Figure: the determinant as an area factor
     ----------------------------------------------------------------------- */
  FIG['fig-la4-area'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var M = [[1.5, 0.5], [0.3, 1]];
    var ids = ['la4-ar-a', 'la4-ar-b', 'la4-ar-c', 'la4-ar-d'], labs = ['a (top left)', 'b (top right)', 'c (bottom left)', 'd (bottom right)'];
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    ids.forEach(function (id, i) { FIG.slider(ctr, { id: id, label: 'Entry ' + labs[i], min: -2, max: 2, step: 0.05, value: M[i >> 1][i & 1], unit: '', onChange: function (v) { M[i >> 1][i & 1] = v; draw(); } }); });
    var out = readout(container);
    function draw() {
      ids.forEach(function (id, i) { setVal(container, id, sg(M[i >> 1][i & 1])); });
      var c = C(), A = newSVG(svgWrap, container, 330, 'Unit squares and a circle before and after a matrix transformation, with areas compared'), W = A.W, svg = A.svg, fs = A.fs;
      var o = { L: 40, R: W - 14, T: 12, B: 300, x0: -3.2, x1: 3.2, y0: -3.2, y1: 3.2 };
      var ax = plane(svg, c, fs, o), D = det2(M);
      gridLines(ax.g, ax, o, M, PURPLE, 1, 0.18);
      var circ = []; for (var k = 0; k <= 72; k++) { var t = TAU0 * k / 72; circ.push([-1.4 + 0.6 * Math.cos(t), 1.4 + 0.6 * Math.sin(t)]); }
      shape(ax.g, ax, [[1, 0], [0, 1]], circ, c.faint, 0.25);
      shape(ax.g, ax, M, circ, AMBER, 0.45);
      [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(function (q, i) { shape(ax.g, ax, [[1, 0], [0, 1]], [[q[0], q[1]], [q[0] + 1, q[1]], [q[0] + 1, q[1] + 1], [q[0], q[1] + 1]], c.faint, 0.12); shape(ax.g, ax, M, [[q[0], q[1]], [q[0] + 1, q[1]], [q[0] + 1, q[1] + 1], [q[0], q[1] + 1]], D >= 0 ? TEAL : RED, i === 0 ? 0.45 : 0.2); });
      vec(svg, ax, [0, 0], [M[0][0], M[1][0]], BLUE, 2.4, '', fs); vec(svg, ax, [0, 0], [M[0][1], M[1][1]], GREEN, 2.4, '', fs);
      out.innerHTML = 'det A = ad − bc = ' + sg(M[0][0]) + '×' + sg(M[1][1]) + ' − ' + sg(M[0][1]) + '×' + sg(M[1][0]) + ' = <strong>' + sg(D) + '</strong>. ' +
        'Each unit square becomes a parallelogram of area <strong>' + sg(Math.abs(D)) + '</strong>, and the circle of area ' + sg(PI0 * 0.36) + ' becomes an ellipse of area ' + sg(PI0 * 0.36 * Math.abs(D)) + ': every area is multiplied by the same factor. ' +
        (Math.abs(D) < 0.02 ? '<strong>Zero: the plane is flattened.</strong>' : D < 0 ? 'The sign is negative because the map flips orientation (red).' : '') +
        NOTE + 'Blue and green arrows are the columns. Because the map is linear, it treats every small square the same, so one number describes how it scales all areas.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };
  var TAU0 = 2 * Math.PI, PI0 = Math.PI;

  /* -----------------------------------------------------------------------
     Figure: the sign of the determinant
     ----------------------------------------------------------------------- */
  FIG['fig-la4-sign'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var phi = 70;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'la4-si-p', label: 'Direction of column 2', min: 0, max: 360, step: 1, value: phi, unit: '', onChange: function (v) { phi = v; draw(); } });
    var out = readout(container);
    var a1 = [1.6, 0.4];
    function detf(p) { var a2 = [1.5 * Math.cos(rad(p)), 1.5 * Math.sin(rad(p))]; return a1[0] * a2[1] - a1[1] * a2[0]; }
    function draw() {
      setVal(container, 'la4-si-p', phi + '°');
      var a2 = [1.5 * Math.cos(rad(phi)), 1.5 * Math.sin(rad(phi))], M = [[a1[0], a2[0]], [a1[1], a2[1]]], D = det2(M);
      var c = C(), A = newSVG(svgWrap, container, 300, 'A parallelogram whose second side turns, and its signed area as a function of angle'), W = A.W, svg = A.svg, fs = A.fs;
      var narrow = W < 560;
      var o1 = narrow ? { L: 34, R: W / 2 - 4, T: 14, B: 270 } : { L: 40, R: W / 2 - 20, T: 14, B: 280 };
      var o2 = narrow ? { L: W / 2 + 30, R: W - 8, T: 14, B: 250 } : { L: W / 2 + 40, R: W - 14, T: 14, B: 250 };
      Object.assign(o1, { x0: -2.6, x1: 2.6, y0: -2.6, y1: 2.6 });
      var ax = plane(svg, c, fs, o1), col = Math.abs(D) < 0.05 ? c.muted : D > 0 ? TEAL : RED;
      shape(ax.g, ax, M, [[0, 0], [1, 0], [1, 1], [0, 1]], col, 0.35);
      shape(ax.g, ax, M, FSHAPE.map(function (p) { return [p[0] * 0.5 + 0.2, p[1] * 0.5 + 0.1]; }), AMBER, 0.7);
      vec(svg, ax, [0, 0], a1, BLUE, 2.4, '1', fs); vec(svg, ax, [0, 0], a2, GREEN, 2.4, '2', fs);
      Object.assign(o2, { x0: 0, x1: 360, y0: -3, y1: 3, xt: narrow ? [[0, '0°'], [180, '180°'], [360, '360°']] : [[0, '0°'], [90, '90°'], [180, '180°'], [270, '270°'], [360, '360°']], xl: narrow ? 'direction (det)' : 'direction of column 2', yl: narrow ? '' : 'det' });
      var ax2 = plotAxes(svg, c, fs, o2);
      fplot(svg, ax2, o2, detf, { stroke: PURPLE, 'stroke-width': 2.2 }, 360);
      el('circle', { cx: ax2.X(phi), cy: ax2.Y(D), r: 5, fill: col }, svg);
      out.innerHTML = 'det = <strong>' + sg(D) + '</strong>. ' + (Math.abs(D) < 0.05 ? '<strong>The columns are parallel:</strong> the parallelogram is flat and the determinant passes through zero.' : D > 0 ? 'Column 2 is anticlockwise from column 1: orientation is preserved (teal) and the small F reads normally.' : 'Column 2 is clockwise from column 1: orientation is reversed (red) and the F is mirrored.') +
        NOTE + 'The determinant is a signed area. It changes smoothly as a column turns and can only change sign by passing through zero, where the parallelogram collapses.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: volume of a parallelepiped
     ----------------------------------------------------------------------- */
  FIG['fig-la4-vol'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var h = 1.2, yaw = 30;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'la4-vo-h', label: 'Height of column 3 above the base', min: -1.5, max: 1.5, step: 0.01, value: h, unit: '', onChange: function (v) { h = v; draw(); } });
    FIG.slider(ctr, { id: 'la4-vo-y', label: 'View: turn', min: -180, max: 180, step: 1, value: yaw, unit: '', onChange: function (v) { yaw = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'la4-vo-h', sg(h)); setVal(container, 'la4-vo-y', yaw + '°');
      var a = [1.5, 0, 0], b = [0.5, 0, -1.3], cc = [0.4, h, 0.5];
      var D = a[0] * (b[1] * cc[2] - b[2] * cc[1]) - a[1] * (b[0] * cc[2] - b[2] * cc[0]) + a[2] * (b[0] * cc[1] - b[1] * cc[0]);
      var c = C(), A = newSVG(svgWrap, container, 300, 'A box spanned by three column vectors, whose volume is the determinant'), W = A.W, svg = A.svg, fs = A.fs;
      var cy = Math.cos(rad(yaw)), sy = Math.sin(rad(yaw)), cp = Math.cos(rad(22)), sp = Math.sin(rad(22)), S = Math.min(W, 340) / 4.2, ox = 0, oy = 0;
      function P0(v) { var x = cy * v[0] + sy * v[2], z = -sy * v[0] + cy * v[2], y = v[1]; var y2 = cp * y - sp * z; return [S * x, -S * y2]; }
      var ctr0 = P0([0.95, h / 2, -0.4]); ox = W / 2 - ctr0[0]; oy = 150 - ctr0[1];
      function P(v) { var q = P0(v); return [ox + q[0], oy + q[1]]; }
      function add(u, v) { return [u[0] + v[0], u[1] + v[1], u[2] + v[2]]; }
      var O = [0, 0, 0], V = [O, a, b, cc, add(a, b), add(a, cc), add(b, cc), add(add(a, b), cc)];
      var base = [O, a, add(a, b), b].map(P);
      el('polygon', { points: base.map(function (p) { return p.join(','); }).join(' '), fill: BLUE, 'fill-opacity': 0.18, stroke: BLUE }, svg);
      var E = [[0, 1], [0, 2], [0, 3], [1, 4], [1, 5], [2, 4], [2, 6], [3, 5], [3, 6], [4, 7], [5, 7], [6, 7]], col = Math.abs(D) < 0.05 ? c.muted : D > 0 ? TEAL : RED;
      E.forEach(function (e) { var p = P(V[e[0]]), q = P(V[e[1]]); el('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], stroke: col, 'stroke-width': 1.6 }, svg); });
      [[a, RED, 'a₁'], [b, GREEN, 'a₂'], [cc, PURPLE, 'a₃']].forEach(function (q) { var p0 = P(O), p1 = P(q[0]); arrow(svg, p0[0], p0[1], p1[0], p1[1], q[1], 2.6, 8); txt(svg, p1[0] + 10, p1[1] - 6, q[2], { size: fs(12), fill: q[1], weight: 700 }); });
      out.innerHTML = 'Columns a₁ = (1.5, 0, 0), a₂ = (0.5, 0, −1.3) and a₃ = (0.4, ' + sg(h) + ', 0.5). The base (blue) has area ' + sg(1.5 * 1.3) + ' and the box has height ' + sg(Math.abs(h)) + ', so det = <strong>' + sg(D) + '</strong>, the signed volume. ' +
        (Math.abs(D) < 0.05 ? '<strong>Flat box:</strong> the three columns lie in one plane, so the matrix squashes space and has no inverse.' : D < 0 ? 'Negative: the three columns form a left-handed set.' : 'Positive: a right-handed set.') +
        NOTE + 'In three dimensions the determinant measures how a matrix scales volume; sliding a₃ parallel to the base, a shear, does not change it.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Cramer's rule as a ratio of areas
     ----------------------------------------------------------------------- */
  FIG['fig-la4-cramer'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var a1 = [2, 0.5], a2 = [0.6, 1.6], bv = [3, 2.5], fx = true;
    var svgWrap = div('', container);
    var act = buttons(container, ['Find x', 'Find y'], function (k) { fx = k === 0; act(k); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'la4-cr-1', label: 'Target b: first entry', min: -3, max: 4, step: 0.05, value: bv[0], unit: '', onChange: function (v) { bv[0] = v; draw(); } });
    FIG.slider(ctr, { id: 'la4-cr-2', label: 'Target b: second entry', min: -3, max: 4, step: 0.05, value: bv[1], unit: '', onChange: function (v) { bv[1] = v; draw(); } });
    var out = readout(container);
    function d2(u, v) { return u[0] * v[1] - u[1] * v[0]; }
    function para(ax, g, u, v, col, op, dash) { el('polygon', { points: [[0, 0], u, [u[0] + v[0], u[1] + v[1]], v].map(function (p) { return ax.X(p[0]) + ',' + ax.Y(p[1]); }).join(' '), fill: col, 'fill-opacity': op, stroke: col, 'stroke-width': 1.4, 'stroke-dasharray': dash || '' }, g); }
    function draw() {
      setVal(container, 'la4-cr-1', sg(bv[0])); setVal(container, 'la4-cr-2', sg(bv[1]));
      var D = d2(a1, a2), x = d2(bv, a2) / D, y = d2(a1, bv) / D;
      var c = C(), A = newSVG(svgWrap, container, 330, 'Cramer’s rule: the unknown is a ratio of two parallelogram areas'), W = A.W, svg = A.svg, fs = A.fs;
      var o = { L: 40, R: W - 14, T: 12, B: 300, x0: -1, x1: 4.6, y0: -1, y1: 5.2 };
      var ax = plane(svg, c, fs, o);
      para(ax, ax.g, a1, a2, BLUE, 0.15);
      if (fx) { para(ax, ax.g, bv, a2, RED, 0.25); para(ax, ax.g, [x * a1[0], x * a1[1]], a2, RED, 0, '5 4'); }
      else { para(ax, ax.g, a1, bv, GREEN, 0.25); para(ax, ax.g, a1, [y * a2[0], y * a2[1]], GREEN, 0, '5 4'); }
      vec(svg, ax, [0, 0], a1, BLUE, 2.2, 'a₁', fs); vec(svg, ax, [0, 0], a2, BLUE, 2.2, 'a₂', fs); vec(svg, ax, [0, 0], bv, RED, 2.6, 'b', fs);
      out.innerHTML = 'Solve x a₁ + y a₂ = b. Area of the blue parallelogram (a₁, a₂): det A = ' + sg(D) + '. ' +
        (fx ? 'Replace a₁ by b: the red parallelogram (b, a₂) has area ' + sg(d2(bv, a2)) + '. So <strong>x = ' + sg(d2(bv, a2)) + ' / ' + sg(D) + ' = ' + sg(x) + '</strong>.'
            : 'Replace a₂ by b: the green parallelogram (a₁, b) has area ' + sg(d2(a1, bv)) + '. So <strong>y = ' + sg(d2(a1, bv)) + ' / ' + sg(D) + ' = ' + sg(y) + '</strong>.') +
        NOTE + 'Why it works: b = x a₁ + y a₂, and sliding b parallel to the other column (a shear) does not change the area, so the shaded parallelogram has the same area as the dashed one, which is x (or y) times the blue one.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-la4'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The determinant of [3, 1; 2, 4] is…', options: ['10', '14', '12', '5'], answer: 0, explanation: '3 × 4 − 1 × 2 = 10.' },
      { question: 'Geometrically, |det A| is…', options: ['The length of the first column', 'The factor by which A multiplies areas (or volumes)', 'The angle between the columns', 'The number of rows'], answer: 1, explanation: 'Every region is scaled by the same factor.' },
      { question: 'A negative determinant means the transformation…', options: ['Shrinks everything', 'Reverses orientation, like a mirror', 'Is not linear', 'Has no effect'], answer: 1, explanation: 'Its size still gives the area factor.' },
      { question: 'det A = 0 means…', options: ['A is the identity', 'A squashes space into fewer dimensions and has no inverse', 'A is a rotation', 'A doubles areas'], answer: 1, explanation: 'The columns are dependent.' },
      { question: 'det(AB) equals…', options: ['det A + det B', 'det A × det B', 'det A − det B', 'Always 1'], answer: 1, explanation: 'Area factors multiply when transformations are combined.' },
      { question: 'The determinant of a rotation matrix is…', options: ['0', '1', '−1', 'It depends on the angle'], answer: 1, explanation: 'Rotations preserve area and orientation.' },
      { question: 'Swapping two rows of a matrix…', options: ['Leaves the determinant unchanged', 'Changes its sign', 'Doubles it', 'Makes it zero'], answer: 1, explanation: 'A swap is a reflection.' },
      { question: 'The determinant of a triangular matrix is…', options: ['The sum of the diagonal', 'The product of the diagonal entries', 'Always zero', 'Always one'], answer: 1, explanation: 'So elimination gives the determinant as the product of the pivots (up to sign).' },
      { question: 'Who described determinants in Japan in 1683?', options: ['Leibniz', 'Seki Takakazu', 'Cramer', 'Cauchy'], answer: 1, explanation: 'Leibniz followed in Europe in 1693.' },
      { question: 'In a change of variables in an integral, the Jacobian determinant…', options: ['Is always 1', 'Accounts for how the change stretches area', 'Is the derivative of the integrand', 'Is ignored'], answer: 1, explanation: 'For polar coordinates it is r, giving dA = r dr dθ.' }
    ]);
  };
})();
