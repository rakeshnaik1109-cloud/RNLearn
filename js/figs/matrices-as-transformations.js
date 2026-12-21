/* ==========================================================================
   RNLearn — Linear Algebra You Can See | Matrices as Transformations, Part 2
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
  var SER_PART = 2;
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
    { name: 'Substitutions', color: '#d97706' },
    { name: 'The algebra of matrices', color: '#dc2626' },
    { name: 'Physics and computing', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1801', icon: '📙', era: 0, sec: 6, title: 'Gauss’s substitutions', text: 'In his <em>Disquisitiones arithmeticae</em>, Gauss studies linear changes of variables and how two of them combine into one: matrix multiplication without matrices.' },
    { year: '1850', icon: '🏷️', era: 1, sec: 3, title: 'The word “matrix”', text: 'James Joseph Sylvester calls a rectangular array of numbers a matrix, Latin for womb, because it gives birth to determinants.' },
    { year: '1858', icon: '📄', era: 1, sec: 6, title: 'Cayley’s memoir', text: 'Arthur Cayley treats matrices as objects in their own right, defining their addition, multiplication and inverses, and noting that multiplication depends on order.' },
    { year: '1925', icon: '⚛️', era: 2, sec: 8, title: 'Matrix mechanics', text: 'Werner Heisenberg’s new quantum theory uses tables of numbers that do not commute. Max Born recognises them as matrices, and with Pascual Jordan rewrites the theory in matrix form.' },
    { year: '1963', icon: '🖊️', era: 2, sec: 8, title: 'Sketchpad', text: 'Ivan Sutherland’s Sketchpad lets users draw, move, rotate and scale shapes on a screen, an early interactive use of transformation matrices.' },
    { year: '1969', icon: '✖️', era: 2, sec: 6, title: 'Strassen’s algorithm', text: 'Volker Strassen shows that two large matrices can be multiplied with fewer than n³ multiplications, starting a search for the fastest method that continues today.' },
    { year: '1999', icon: '🎮', era: 2, sec: 8, title: 'Graphics chips', text: 'Consumer graphics processors begin to perform the transformation of 3D models in hardware, carrying out vast numbers of matrix–vector products per second.' },
    { year: '2022', icon: '🤖', era: 2, sec: 6, title: 'AlphaTensor', text: 'A reinforcement-learning system finds new multiplication schemes for small matrices, including a 4 × 4 method in arithmetic modulo 2 using 47 multiplications instead of Strassen’s 49.' }
  ];
  FIG['fig-la2-timeline'] = function (figEl) {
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
     Figure: a matrix moves the grid
     ----------------------------------------------------------------------- */
  FIG['fig-la2-grid'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var M = [[1, 1], [0, 1]];
    var PRE = [['Rotation 30°', [[0.866, -0.5], [0.5, 0.866]]], ['Shear', [[1, 1], [0, 1]]], ['Stretch', [[1.5, 0], [0, 0.6]]], ['Reflection', [[-1, 0], [0, 1]]], ['Projection', [[1, 0], [0, 0]]]];
    var svgWrap = div('', container);
    var act = buttons(container, PRE.map(function (q) { return q[0]; }), function (k) { M = PRE[k][1].map(function (r) { return r.slice(); }); sync(); act(k); draw(); });
    var ctr = div('fig-controls', container), ids = ['la2-gr-a', 'la2-gr-b', 'la2-gr-c', 'la2-gr-d'], labs = ['a (top left)', 'b (top right)', 'c (bottom left)', 'd (bottom right)'];
    ids.forEach(function (id, i) { FIG.slider(ctr, { id: id, label: 'Entry ' + labs[i], min: -2, max: 2, step: 0.001, value: M[i >> 1][i & 1], unit: '', onChange: function (v) { M[i >> 1][i & 1] = v; act(-1); draw(); } }); });
    function sync() { ids.forEach(function (id, i) { setR(container, id, M[i >> 1][i & 1]); }); }
    var out = readout(container);
    function draw() {
      ids.forEach(function (id, i) { setVal(container, id, sg(M[i >> 1][i & 1])); });
      var c = C(), A = newSVG(svgWrap, container, 330, 'The grid, unit square and a letter F before and after a 2 by 2 matrix transformation'), W = A.W, svg = A.svg, fs = A.fs;
      var o = { L: 40, R: W - 14, T: 12, B: 300, x0: -2.5, x1: 2.5, y0: -2.5, y1: 2.5 };
      var ax = plane(svg, c, fs, o);
      gridLines(ax.g, ax, o, M, PURPLE, 1, 0.3);
      shape(ax.g, ax, [[1, 0], [0, 1]], FSHAPE, c.faint, 0.25);
      shape(ax.g, ax, M, [[0, 0], [1, 0], [1, 1], [0, 1]], TEAL, 0.15);
      shape(ax.g, ax, M, FSHAPE, AMBER, 0.55);
      var e1 = [M[0][0], M[1][0]], e2 = [M[0][1], M[1][1]];
      if (Math.hypot(e1[0], e1[1]) > 0.05) vec(svg, ax, [0, 0], e1, RED, 2.6, 'Ae₁', fs, 18);
      if (Math.hypot(e2[0], e2[1]) > 0.05) vec(svg, ax, [0, 0], e2, GREEN, 2.6, 'Ae₂', fs, 18);
      var D = det2(M);
      out.innerHTML = 'A = ' + mstr(M) + '. The first column ' + vstr(e1) + ' is where e₁ = (1, 0) lands (red); the second column ' + vstr(e2) + ' is where e₂ = (0, 1) lands (green). ' +
        (Math.abs(D) < 0.02 ? '<strong>The plane is squashed onto a line (or a point):</strong> information is lost and the map cannot be undone.' : D < 0 ? 'The F appears <strong>mirror-reversed</strong>: this map flips orientation.' : 'Grid lines stay straight, parallel and evenly spaced.') +
        NOTE + 'The faint F is the original; the orange F is its image. Knowing where the two basis vectors go fixes where everything goes. Areas are multiplied by ad − bc = ' + sg(D) + ', the determinant of Part 4.</span>';
    }
    act(1); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: matrix times vector as a combination of columns
     ----------------------------------------------------------------------- */
  FIG['fig-la2-mv'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var PRE = [['A = [2, −1; 1, 1]', [[2, -1], [1, 1]]], ['A = [1, 0.5; 0, 1.5]', [[1, 0.5], [0, 1.5]]], ['A = [0, −1; 1, 0]', [[0, -1], [1, 0]]]];
    var M = PRE[0][1], x = 1.5, y = 1;
    var svgWrap = div('', container);
    var act = buttons(container, PRE.map(function (q) { return q[0]; }), function (k) { M = PRE[k][1]; act(k); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'la2-mv-x', label: 'Input x', min: -2, max: 2, step: 0.05, value: x, unit: '', onChange: function (v) { x = v; draw(); } });
    FIG.slider(ctr, { id: 'la2-mv-y', label: 'Input y', min: -2, max: 2, step: 0.05, value: y, unit: '', onChange: function (v) { y = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'la2-mv-x', sg(x)); setVal(container, 'la2-mv-y', sg(y));
      var c = C(), A = newSVG(svgWrap, container, 300, 'Left: an input vector. Right: the output as x times the first column plus y times the second column'), W = A.W, svg = A.svg, fs = A.fs;
      var narrow = W < 560, H = 300;
      var o1 = narrow ? { L: 34, R: W / 2 - 4, T: 30, B: 260 } : { L: 40, R: W / 2 - 20, T: 30, B: 280 };
      var o2 = narrow ? { L: W / 2 + 22, R: W - 8, T: 30, B: 260 } : { L: W / 2 + 26, R: W - 14, T: 30, B: 280 };
      Object.assign(o1, { x0: -3.4, x1: 3.4, y0: -3.4, y1: 3.4 }); Object.assign(o2, { x0: -3.4, x1: 3.4, y0: -3.4, y1: 3.4 });
      var a1 = plane(svg, c, fs, o1), a2 = plane(svg, c, fs, o2);
      txt(svg, (o1.L + o1.R) / 2, 18, 'input v', { size: fs(11), fill: c.ink2, weight: 600 });
      txt(svg, (o2.L + o2.R) / 2, 18, 'output Av', { size: fs(11), fill: c.ink2, weight: 600 });
      el('line', { x1: a1.X(0), y1: a1.Y(0), x2: a1.X(x), y2: a1.Y(0), stroke: RED, 'stroke-width': 2, 'stroke-dasharray': '4 3' }, a1.g);
      el('line', { x1: a1.X(x), y1: a1.Y(0), x2: a1.X(x), y2: a1.Y(y), stroke: GREEN, 'stroke-width': 2, 'stroke-dasharray': '4 3' }, a1.g);
      vec(a1.g, a1, [0, 0], [x, y], BLUE, 2.6, 'v', fs);
      var c1 = [M[0][0], M[1][0]], c2 = [M[0][1], M[1][1]], p = [x * c1[0], x * c1[1]], r = mv(M, [x, y]);
      vec(a2.g, a2, [0, 0], c1, RED, 1.2, '', fs); vec(a2.g, a2, [0, 0], c2, GREEN, 1.2, '', fs);
      el('line', { x1: a2.X(0), y1: a2.Y(0), x2: a2.X(p[0]), y2: a2.Y(p[1]), stroke: RED, 'stroke-width': 2, 'stroke-dasharray': '4 3' }, a2.g);
      el('line', { x1: a2.X(p[0]), y1: a2.Y(p[1]), x2: a2.X(r[0]), y2: a2.Y(r[1]), stroke: GREEN, 'stroke-width': 2, 'stroke-dasharray': '4 3' }, a2.g);
      vec(a2.g, a2, [0, 0], r, BLUE, 2.6, 'Av', fs);
      out.innerHTML = 'Column picture: Av = ' + sg(x) + ' × ' + vstr(c1) + ' + ' + sg(y) + ' × ' + vstr(c2) + ' = <strong>' + vstr(r) + '</strong>. ' +
        'Row picture: the first entry is row 1 · v = ' + sg(M[0][0]) + '×' + sg(x) + ' + ' + sg(M[0][1]) + '×' + sg(y) + ' = ' + sg(r[0]) + ', the second is row 2 · v = ' + sg(r[1]) + '.' +
        NOTE + 'Left: v is x steps along e₁ (red) and y along e₂ (green). Right: the same steps taken along the columns of A. That is all a matrix does.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: multiplication is composition (order matters)
     ----------------------------------------------------------------------- */
  FIG['fig-la2-comp'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var R90 = [[0, -1], [1, 0]], SH = [[1, 1], [0, 1]], RF = [[1, 0], [0, -1]], R45 = [[0.707, -0.707], [0.707, 0.707]], ST = [[2, 0], [0, 0.5]];
    var PAIRS = [['Rotate 90° and shear', R90, 'R', SH, 'S'], ['Rotate 90° and reflect', R90, 'R', RF, 'F'], ['Stretch and rotate 45°', ST, 'D', R45, 'R'], ['Two rotations', R90, 'R', R45, 'Q']];
    var pi = 0;
    var svgWrap = div('', container);
    var act = buttons(container, PAIRS.map(function (q) { return q[0]; }), function (k) { pi = k; act(k); draw(); });
    var out = readout(container);
    function draw() {
      var P = PAIRS[pi], A1 = P[1], B1 = P[3], AB = mm(A1, B1), BA = mm(B1, A1);
      var c = C(), A = newSVG(svgWrap, container, 300, 'The letter F transformed by two matrices in the two possible orders'), W = A.W, svg = A.svg, fs = A.fs;
      var narrow = W < 560;
      var o1 = narrow ? { L: 34, R: W / 2 - 4, T: 30, B: 270 } : { L: 40, R: W / 2 - 20, T: 30, B: 280 };
      var o2 = narrow ? { L: W / 2 + 22, R: W - 8, T: 30, B: 270 } : { L: W / 2 + 26, R: W - 14, T: 30, B: 280 };
      [[o1, AB, P[2] + P[4] + ': first ' + P[4] + ', then ' + P[2], RED], [o2, BA, P[4] + P[2] + ': first ' + P[2] + ', then ' + P[4], BLUE]].forEach(function (Q) {
        var o = Q[0]; Object.assign(o, { x0: -2.6, x1: 2.6, y0: -2.6, y1: 2.6 });
        var ax = plane(svg, c, fs, o, true);
        shape(ax.g, ax, [[1, 0], [0, 1]], FSHAPE, c.faint, 0.25);
        shape(ax.g, ax, Q[1], FSHAPE, Q[3], 0.5);
        txt(svg, (o.L + o.R) / 2, 18, Q[2], { size: fs(narrow ? 9.5 : 11), fill: Q[3], weight: 600 });
      });
      var same = Math.abs(AB[0][0] - BA[0][0]) + Math.abs(AB[0][1] - BA[0][1]) + Math.abs(AB[1][0] - BA[1][0]) + Math.abs(AB[1][1] - BA[1][1]) < 1e-6;
      out.innerHTML = P[2] + ' = ' + mstr(A1) + ', ' + P[4] + ' = ' + mstr(B1) + '. ' + P[2] + P[4] + ' = ' + mstr(AB) + ' and ' + P[4] + P[2] + ' = ' + mstr(BA) + '. ' +
        (same ? '<strong>Here the order does not matter:</strong> two rotations about the same point commute.' : '<strong>The results differ:</strong> matrix multiplication is not commutative.') +
        NOTE + 'The product AB means “do B first, then A”, because (AB)v = A(Bv). The faint F is the original.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: 3D transformations of a cube
     ----------------------------------------------------------------------- */
  FIG['fig-la2-cube'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var TS = [['No change', [[1, 0, 0], [0, 1, 0], [0, 0, 1]]], ['Stretch', [[1.6, 0, 0], [0, 1, 0], [0, 0, 0.5]]], ['Shear', [[1, 0, 0.8], [0, 1, 0], [0, 0, 1]]], ['Flatten', [[1, 0, 0], [0, 1, 0], [0, 0, 0]]]];
    var ti = 2, yaw = 35, pitch = 25;
    var svgWrap = div('', container);
    var act = buttons(container, TS.map(function (q) { return q[0]; }), function (k) { ti = k; act(k); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'la2-cu-y', label: 'View: turn left–right', min: -180, max: 180, step: 1, value: yaw, unit: '', onChange: function (v) { yaw = v; draw(); } });
    FIG.slider(ctr, { id: 'la2-cu-p', label: 'View: tilt', min: -80, max: 80, step: 1, value: pitch, unit: '', onChange: function (v) { pitch = v; draw(); } });
    var out = readout(container);
    function m3(A, v) { return [0, 1, 2].map(function (i) { return A[i][0] * v[0] + A[i][1] * v[1] + A[i][2] * v[2]; }); }
    function draw() {
      setVal(container, 'la2-cu-y', yaw + '°'); setVal(container, 'la2-cu-p', pitch + '°');
      var T = TS[ti][1], cy = Math.cos(rad(yaw)), sy = Math.sin(rad(yaw)), cp = Math.cos(rad(pitch)), sp = Math.sin(rad(pitch));
      var Ry = [[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]], Rx = [[1, 0, 0], [0, cp, -sp], [0, sp, cp]];
      var c = C(), A = newSVG(svgWrap, container, 300, 'A cube and its image under a 3 by 3 matrix, viewed from an adjustable direction'), W = A.W, svg = A.svg, fs = A.fs;
      var cx = W / 2, cyy = 150, S = Math.min(W, 300) / 4.2;
      function P(v) { var w = m3(Rx, m3(Ry, v)); return [cx + S * w[0], cyy - S * w[1]]; }
      var V = []; for (var i = 0; i < 8; i++) V.push([(i & 1) - 0.5, ((i >> 1) & 1) - 0.5, ((i >> 2) & 1) - 0.5].map(function (t) { return 1.6 * t; }));
      var E = []; for (i = 0; i < 8; i++) for (var b = 0; b < 3; b++) { var j = i ^ (1 << b); if (j > i) E.push([i, j]); }
      [[[1, 0, 0], RED, 'x'], [[0, 1, 0], GREEN, 'y'], [[0, 0, 1], BLUE, 'z']].forEach(function (q) { var a = P([0, 0, 0]), e = P(q[0].map(function (t) { return 2 * t; })); el('line', { x1: a[0], y1: a[1], x2: e[0], y2: e[1], stroke: q[1], 'stroke-width': 1.2, 'stroke-opacity': 0.6 }, svg); txt(svg, e[0], e[1] - 4, q[2], { size: fs(10), fill: q[1] }); });
      E.forEach(function (e) { var a = P(V[e[0]]), d = P(V[e[1]]); el('line', { x1: a[0], y1: a[1], x2: d[0], y2: d[1], stroke: c.faint, 'stroke-width': 1.2, 'stroke-dasharray': '3 3' }, svg); });
      E.forEach(function (e) { var a = P(m3(T, V[e[0]])), d = P(m3(T, V[e[1]])); el('line', { x1: a[0], y1: a[1], x2: d[0], y2: d[1], stroke: AMBER, 'stroke-width': 2.2 }, svg); });
      out.innerHTML = 'Matrix ' + TS[ti][0].toLowerCase() + ': ' + T.map(function (r) { return '[' + r.join(', ') + ']'; }).join(' ') + '. ' +
        (ti === 3 ? 'The cube is squashed into a flat square: a 3 × 3 matrix whose third column is zero loses the z direction.' : ti === 2 ? 'Shearing slides each layer sideways in proportion to its height: the cube becomes a slanted box.' : ti === 1 ? 'Stretching scales each axis by its diagonal entry.' : 'The identity matrix leaves the cube alone.') +
        NOTE + 'Turning the view is itself a product of two rotation matrices, one about the vertical axis and one about the horizontal. A graphics chip applies such products to millions of points every frame.</span>';
    }
    act(2); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-la2'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The first column of a 2 × 2 matrix tells you…', options: ['Where (1, 0) goes', 'Where (0, 1) goes', 'The determinant', 'Nothing in particular'], answer: 0, explanation: 'A e₁ is the first column.' },
      { question: 'A linear transformation always…', options: ['Moves the origin', 'Keeps the origin fixed and lines straight', 'Preserves lengths', 'Preserves angles'], answer: 1, explanation: 'It may change lengths and angles, but grid lines stay straight, parallel and evenly spaced.' },
      { question: '[2, 0; 0, 3] times (1, 1) is…', options: ['(2, 3)', '(5, 0)', '(1, 1)', '(3, 2)'], answer: 0, explanation: '1 × (2, 0) + 1 × (0, 3).' },
      { question: 'Which matrix rotates the plane by 90° anticlockwise?', options: ['[0, −1; 1, 0]', '[1, 0; 0, −1]', '[0, 1; 1, 0]', '[−1, 0; 0, −1]'], answer: 0, explanation: 'It sends (1, 0) to (0, 1) and (0, 1) to (−1, 0).' },
      { question: '[1, 0; 0, 0] is…', options: ['A rotation', 'A projection onto the x-axis', 'A reflection', 'The identity'], answer: 1, explanation: 'It keeps x and discards y.' },
      { question: 'The product AB applied to v means…', options: ['Apply A, then B', 'Apply B, then A', 'Add A and B', 'Apply A and B separately'], answer: 1, explanation: '(AB)v = A(Bv): the matrix next to v acts first.' },
      { question: 'For matrices, AB and BA are…', options: ['Always equal', 'Often different', 'Never defined', 'Always zero'], answer: 1, explanation: 'Rotate-then-shear differs from shear-then-rotate.' },
      { question: 'Which transformation cannot be undone?', options: ['A rotation', 'A shear', 'A projection onto a line', 'A reflection'], answer: 2, explanation: 'Many points land on the same point, so the original cannot be recovered.' },
      { question: 'Who wrote the 1858 memoir that founded matrix algebra?', options: ['Sylvester', 'Cayley', 'Gauss', 'Heisenberg'], answer: 1, explanation: 'Sylvester had coined the word “matrix” in 1850.' },
      { question: 'Multiplying two n × n matrices directly needs about…', options: ['n multiplications', 'n² multiplications', 'n³ multiplications', 'n⁴ multiplications'], answer: 2, explanation: 'n² entries, each a dot product of length n. Strassen and others found ways to use fewer.' }
    ]);
  };
})();
