/* ==========================================================================
   RNLearn — Linear Algebra You Can See | Eigenvectors and Eigenvalues, Part 5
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
  var SER_PART = 5;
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
    { name: 'Axes and secular equations', color: '#d97706' },
    { name: 'A new word', color: '#dc2626' },
    { name: 'Physics and computing', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1765', icon: '🌀', era: 0, sec: 3, title: 'Principal axes', text: 'Leonhard Euler shows that a spinning rigid body has three principal axes about which it can rotate steadily: in modern terms, the eigenvectors of its inertia matrix.' },
    { year: '1829', icon: '🪐', era: 0, sec: 6, title: 'Cauchy’s reality theorem', text: 'Augustin-Louis Cauchy proves that the characteristic equation of a symmetric matrix has only real roots, in work arising from the secular perturbations of planetary orbits.' },
    { year: '1904', icon: '🔤', era: 1, sec: 8, title: 'Hilbert says “eigen”', text: 'David Hilbert, studying integral equations, uses Eigenfunktion and Eigenwert, German for “own function” and “own value”. English adopted the half-translated words.' },
    { year: '1906', icon: '🔗', era: 1, sec: 8, title: 'Markov chains', text: 'Andrei Markov shows that the law of large numbers holds for dependent events, introducing the chains of random transitions now named after him.' },
    { year: '1926', icon: '⚛️', era: 2, sec: 8, title: 'Quantisation as an eigenvalue problem', text: 'Erwin Schrödinger titles his wave-mechanics papers “Quantisation as an eigenvalue problem”: the allowed energies of an atom are eigenvalues.' },
    { year: '1929', icon: '🔁', era: 2, sec: 7, title: 'Power iteration', text: 'Richard von Mises and Hilda Pollaczek-Geiringer describe practical methods for solving equations, including repeated multiplication to find the largest eigenvalue.' },
    { year: '1961', icon: '💻', era: 2, sec: 7, title: 'The QR algorithm', text: 'John Francis in England and Vera Kublanovskaya in the Soviet Union independently devise the QR algorithm, still the standard way to compute all eigenvalues of a matrix.' }
  ];
  FIG['fig-la5-timeline'] = function (figEl) {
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

  function eig2(M) {
    var a = M[0][0], b = M[0][1], c = M[1][0], d = M[1][1], tr = a + d, D = a * d - b * c, disc = tr * tr - 4 * D;
    if (disc < -1e-12) return { tr: tr, det: D, complex: true, re: tr / 2, im: Math.sqrt(-disc) / 2 };
    var s = Math.sqrt(Math.max(0, disc)), L = [(tr + s) / 2, (tr - s) / 2];
    var V = L.map(function (l) { var v = Math.abs(b) > 1e-9 ? [b, l - a] : Math.abs(c) > 1e-9 ? [l - d, c] : null; return v; });
    if (!V[0]) V = Math.abs(a - L[0]) < 1e-9 ? [[1, 0], [0, 1]] : [[0, 1], [1, 0]];
    V = V.map(function (v) { var n = Math.hypot(v[0], v[1]); return [v[0] / n, v[1] / n]; });
    return { tr: tr, det: D, complex: false, L: L, V: V, repeated: s < 1e-9 };
  }
  function eigLine(g, ax, v, col) { var R = 20; el('line', { x1: ax.X(-R * v[0]), y1: ax.Y(-R * v[1]), x2: ax.X(R * v[0]), y2: ax.Y(R * v[1]), stroke: col, 'stroke-width': 1.4, 'stroke-dasharray': '6 5', opacity: 0.8 }, g); }

  /* -----------------------------------------------------------------------
     Figure: hunting for eigenvectors
     ----------------------------------------------------------------------- */
  FIG['fig-la5-find'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var MS = [[[2, 1], [1, 2]], [[1.5, 0.8], [0.3, 0.9]], [[1, 1], [0, 1]], [[0.8, -0.6], [0.6, 0.8]]];
    var NM = ['Symmetric', 'Not symmetric', 'Shear', 'Rotation'], mi = 0, th = 20;
    var svgWrap = div('', container);
    var act = buttons(container, NM, function (k) { mi = k; act(k); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'la5-fi-t', label: 'Direction of v', min: 0, max: 360, step: 1, value: th, unit: '', onChange: function (v) { th = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'la5-fi-t', th + '°');
      var M = MS[mi], E = eig2(M), v = [Math.cos(rad(th)), Math.sin(rad(th))], Av = mv(M, v);
      var c = C(), A = newSVG(svgWrap, container, 330, 'A unit vector v and its image Av; eigenvectors are where they line up'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 40, R: W - 14, T: 12, B: 300, x0: -3.4, x1: 3.4, y0: -3.4, y1: 3.4 };
      var ax = plane(svg, c, fs, o);
      var circ = [], ell = [];
      for (var k = 0; k <= 96; k++) { var t = 2 * Math.PI * k / 96, p = [Math.cos(t), Math.sin(t)]; circ.push(p); ell.push(mv(M, p)); }
      poly(ax.g, circ, ax.X, ax.Y, { fill: 'none', stroke: c.faint, 'stroke-width': 1.4 });
      poly(ax.g, ell, ax.X, ax.Y, { fill: AMBER, 'fill-opacity': 0.08, stroke: AMBER, 'stroke-width': 1.6 });
      if (!E.complex) E.V.forEach(function (w, i) { eigLine(ax.g, ax, w, i ? GREEN : PURPLE); });
      vec(svg, ax, [0, 0], v, BLUE, 2.6, 'v', fs); vec(svg, ax, [0, 0], Av, RED, 2.6, 'Av', fs);
      var cr = v[0] * Av[1] - v[1] * Av[0], dt = v[0] * Av[0] + v[1] * Av[1], ang = Math.atan2(cr, dt) * 180 / Math.PI, par = Math.abs(ang) < 2 || Math.abs(Math.abs(ang) - 180) < 2;
      var eigs = E.complex ? 'complex: ' + sg(E.re) + ' ± ' + sg(E.im) + 'i' : E.repeated ? sg(E.L[0]) + ' (repeated)' : sg(E.L[0]) + ' and ' + sg(E.L[1]);
      out.innerHTML = 'A = ' + mstr(M, 2) + '. Angle from v to Av: <strong>' + Math.round(ang) + '°</strong>. ' +
        (par ? '<strong>v is (very nearly) an eigenvector:</strong> Av = λv with λ ≈ ' + sg(dt) + '. ' : 'Turn v until Av lies along the same line. ') +
        'Eigenvalues: ' + eigs + '. ' + (mi === 2 ? 'A shear has only one eigenvector direction.' : mi === 3 ? 'A rotation moves every direction, so no real eigenvector exists.' : mi === 0 ? 'For a symmetric matrix the eigenvectors are perpendicular.' : '') +
        NOTE + 'The blue unit circle maps to the amber ellipse. Dashed lines mark the eigenvector directions, where the arrow is only stretched (or flipped), never turned.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: repeated multiplication, x_{k+1} = A x_k
     ----------------------------------------------------------------------- */
  FIG['fig-la5-dyn'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var l1 = 1.15, l2 = 0.6, v1 = [1, 0.5], v2 = [-0.4, 1];
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'la5-dy-1', label: 'λ₁ (along the purple line)', min: -1.3, max: 1.3, step: 0.01, value: l1, unit: '', onChange: function (v) { l1 = v; draw(); } });
    FIG.slider(ctr, { id: 'la5-dy-2', label: 'λ₂ (along the green line)', min: -1.3, max: 1.3, step: 0.01, value: l2, unit: '', onChange: function (v) { l2 = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'la5-dy-1', sg(l1)); setVal(container, 'la5-dy-2', sg(l2));
      var S = [[v1[0], v2[0]], [v1[1], v2[1]]], dS = det2(S), Si = [[S[1][1] / dS, -S[0][1] / dS], [-S[1][0] / dS, S[0][0] / dS]];
      var M = mm(mm(S, [[l1, 0], [0, l2]]), Si);
      var c = C(), A = newSVG(svgWrap, container, 330, 'Trajectories of repeated multiplication by a matrix, organised by its eigenvectors'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 40, R: W - 14, T: 12, B: 300, x0: -4, x1: 4, y0: -4, y1: 4 };
      var ax = plane(svg, c, fs, o);
      eigLine(ax.g, ax, [v1[0] / Math.hypot(1, 0.5), v1[1] / Math.hypot(1, 0.5)], PURPLE); eigLine(ax.g, ax, [v2[0] / Math.hypot(0.4, 1), v2[1] / Math.hypot(0.4, 1)], GREEN);
      for (var j = 0; j < 10; j++) {
        var t = 2 * Math.PI * (j + 0.5) / 10, x = [2.6 * Math.cos(t), 2.6 * Math.sin(t)], P = [x];
        for (var k = 0; k < 14; k++) { x = mv(M, x); P.push(x); if (Math.abs(x[0]) > 30 || Math.abs(x[1]) > 30) break; }
        poly(ax.g, P, ax.X, ax.Y, { fill: 'none', stroke: BLUE, 'stroke-width': 1, opacity: 0.5 });
        P.forEach(function (p, i) { el('circle', { cx: ax.X(p[0]), cy: ax.Y(p[1]), r: i ? 2.6 : 4, fill: i ? BLUE : RED, opacity: i ? 0.75 : 1 }, ax.g); });
      }
      var a1 = Math.abs(l1), a2 = Math.abs(l2), big = Math.max(a1, a2), dom = a1 >= a2 ? 'purple' : 'green', msg;
      if (big < 1) msg = 'Both |λ| are below 1, so every start shrinks to zero, lining up with the ' + dom + ' line, the slower-decaying direction.';
      else if (Math.min(a1, a2) > 1) msg = 'Both |λ| exceed 1, so every start grows, turning towards the ' + dom + ' line.';
      else if (Math.abs(big - 1) < 0.02) msg = 'One eigenvalue is about 1: points slide to a fixed line and stay there, as a Markov chain settles to equilibrium.';
      else msg = 'One |λ| exceeds 1 and one is below: points first approach the ' + (dom === 'purple' ? 'purple' : 'green') + ' line and then run away along it (a saddle).';
      if (l1 < 0 || l2 < 0) msg += ' A negative eigenvalue makes points jump from side to side of the origin each step.';
      out.innerHTML = 'A = ' + mstr(M, 2) + ', built to have eigenvalues ' + sg(l1) + ' and ' + sg(l2) + '. ' + msg +
        NOTE + 'Write the start as c₁v₁ + c₂v₂; after k steps it is c₁λ₁ᵏv₁ + c₂λ₂ᵏv₂. Red dots are the ten starting points.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: power iteration
     ----------------------------------------------------------------------- */
  FIG['fig-la5-power'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var MS = [[[2, 1], [1, 1.5]], [[1.1, 0.2], [0.2, 1.0]]], mi = 0, th = 150, K = 4;
    var svgWrap = div('', container);
    var act = buttons(container, ['Well-separated eigenvalues', 'Close eigenvalues'], function (k) { mi = k; act(k); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'la5-po-k', label: 'Number of multiplications', min: 0, max: 12, step: 1, value: K, unit: '', onChange: function (v) { K = v; draw(); } });
    FIG.slider(ctr, { id: 'la5-po-t', label: 'Starting direction', min: 0, max: 360, step: 1, value: th, unit: '', onChange: function (v) { th = v; draw(); } });
    var out = readout(container);
    function run(M, n) {
      var E = eig2(M), u = E.V[0], x = [Math.cos(rad(th)), Math.sin(rad(th))], X = [x], err = [];
      for (var k = 0; k <= 12; k++) {
        var cth = Math.abs(x[0] * u[0] + x[1] * u[1]); err.push(Math.acos(Math.min(1, cth)) * 180 / Math.PI);
        var y = mv(M, x), nn = Math.hypot(y[0], y[1]); x = [y[0] / nn, y[1] / nn]; X.push(x);
      }
      return { E: E, X: X, err: err };
    }
    function draw() {
      setVal(container, 'la5-po-k', K); setVal(container, 'la5-po-t', th + '°');
      var R = run(MS[mi], K), u = R.E.V[0], c = C(), A = newSVG(svgWrap, container, 300, 'Power iteration: repeated multiplication turns any vector towards the dominant eigenvector'), svg = A.svg, fs = A.fs, W = A.W;
      var narrow = W < 560;
      var o1 = narrow ? { L: 30, R: W / 2 - 4, T: 14, B: 270 } : { L: 40, R: W / 2 - 20, T: 14, B: 280 };
      var o2 = narrow ? { L: W / 2 + 34, R: W - 8, T: 14, B: 250 } : { L: W / 2 + 50, R: W - 14, T: 14, B: 250 };
      Object.assign(o1, { x0: -1.4, x1: 1.4, y0: -1.4, y1: 1.4 });
      var ax = plane(svg, c, fs, o1);
      eigLine(ax.g, ax, u, PURPLE); if (!R.E.complex) eigLine(ax.g, ax, R.E.V[1], GREEN);
      for (var k = 0; k <= K; k++) vec(svg, ax, [0, 0], R.X[k], k === K ? RED : BLUE, k === K ? 2.6 : 1.4, k === 0 ? 'x₀' : k === K ? 'x' + (K < 10 ? String.fromCharCode(8320 + K) : 'ₖ') : '', fs);
      Object.assign(o2, { x0: 0, x1: 12, y0: -6, y1: 2, xl: 'multiplications k', yl: narrow ? '' : 'angle error (°)', yt: [[-6, '10⁻⁶'], [-4, '10⁻⁴'], [-2, '0.01'], [0, '1'], [2, '100']] });
      var ax2 = plotAxes(svg, c, fs, o2);
      var pts = R.err.map(function (e, k) { return [k, Math.max(-6, Math.log10(Math.max(e, 1e-7)))]; });
      var g2 = clipG(svg, o2.L, o2.T, o2.R - o2.L, o2.B - o2.T);
      poly(g2, pts, ax2.X, ax2.Y, { fill: 'none', stroke: PURPLE, 'stroke-width': 2 });
      pts.forEach(function (p, k) { el('circle', { cx: ax2.X(p[0]), cy: ax2.Y(p[1]), r: k === K ? 5 : 2.8, fill: k === K ? RED : PURPLE }, g2); });
      var xk = R.X[K], Ax = mv(MS[mi], xk), ray = xk[0] * Ax[0] + xk[1] * Ax[1], ratio = Math.abs(R.E.L[1] / R.E.L[0]);
      out.innerHTML = 'After ' + K + ' multiplication' + (K === 1 ? '' : 's') + ', the angle to the dominant eigenvector is <strong>' + (R.err[K] < 0.001 ? R.err[K].toExponential(1) : sg(R.err[K], R.err[K] < 1 ? 3 : 1)) + '°</strong>, and the estimate xᵀAx gives λ₁ ≈ <strong>' + sg(ray, 4) + '</strong> (true ' + sg(R.E.L[0], 4) + '). ' +
        'Each step shrinks the error by about |λ₂/λ₁| = ' + sg(ratio) + (mi ? ', so convergence is slow.' : ', so convergence is fast.') +
        NOTE + 'Normalise after every multiplication so the vector does not overflow. The right panel uses a logarithmic scale: a straight line means a constant factor of improvement per step.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: a Markov chain settling to its eigenvector
     ----------------------------------------------------------------------- */
  FIG['fig-la5-markov'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var P = [[0.7, 0.2, 0.1], [0.2, 0.6, 0.3], [0.1, 0.2, 0.6]], starts = [[1, 0, 0], [0, 0, 1], [1 / 3, 1 / 3, 1 / 3]], si = 0, K = 3;
    var NAMES = ['Station A', 'Station B', 'Station C'], COLS = [BLUE, AMBER, GREEN];
    var svgWrap = div('', container);
    var act = buttons(container, ['All bikes at A', 'All bikes at C', 'Even split'], function (k) { si = k; act(k); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'la5-mk-k', label: 'Day', min: 0, max: 20, step: 1, value: K, unit: '', onChange: function (v) { K = v; draw(); } });
    var out = readout(container);
    function step(x) { return [0, 1, 2].map(function (i) { return P[i][0] * x[0] + P[i][1] * x[1] + P[i][2] * x[2]; }); }
    var ss = [1, 1, 1]; for (var q = 0; q < 500; q++) ss = step(ss); var sm = ss[0] + ss[1] + ss[2]; ss = ss.map(function (v) { return v / sm; });
    var tr = P[0][0] + P[1][1] + P[2][2], dt = P[0][0] * (P[1][1] * P[2][2] - P[1][2] * P[2][1]) - P[0][1] * (P[1][0] * P[2][2] - P[1][2] * P[2][0]) + P[0][2] * (P[1][0] * P[2][1] - P[1][1] * P[2][0]);
    var sA = tr - 1, pA = dt, dsc = sA * sA - 4 * pA, l2 = dsc >= 0 ? (sA + Math.sqrt(dsc)) / 2 : Math.sqrt(pA), l3 = dsc >= 0 ? (sA - Math.sqrt(dsc)) / 2 : Math.sqrt(pA);
    function draw() {
      setVal(container, 'la5-mk-k', K);
      var X = [starts[si].slice()]; for (var k = 0; k < 20; k++) X.push(step(X[k]));
      var c = C(), A = newSVG(svgWrap, container, 300, 'Shares of bikes at three stations, day by day, approaching the steady state'), svg = A.svg, fs = A.fs, W = A.W;
      var narrow = W < 560;
      var o1 = narrow ? { L: 34, R: W * 0.4, T: 16, B: 250 } : { L: 46, R: W * 0.36, T: 16, B: 250 };
      var o2 = narrow ? { L: W * 0.4 + 30, R: W - 8, T: 16, B: 250 } : { L: W * 0.36 + 56, R: W - 14, T: 16, B: 250 };
      Object.assign(o1, { x0: 0, x1: 3, y0: 0, y1: 1, xt: [], yl: narrow ? '' : 'share of bikes', yt: [[0, '0'], [0.25, '¼'], [0.5, '½'], [0.75, '¾'], [1, '1']] });
      var ax = plotAxes(svg, c, fs, o1), bw = (ax.X(1) - ax.X(0)) * 0.6;
      [0, 1, 2].forEach(function (i) {
        var xc = ax.X(i + 0.5), v = X[K][i];
        el('rect', { x: xc - bw / 2, y: ax.Y(v), width: bw, height: ax.Y(0) - ax.Y(v), fill: COLS[i], 'fill-opacity': 0.75 }, svg);
        el('line', { x1: xc - bw / 2 - 4, y1: ax.Y(ss[i]), x2: xc + bw / 2 + 4, y2: ax.Y(ss[i]), stroke: c.ink, 'stroke-width': 1.6, 'stroke-dasharray': '4 3' }, svg);
        txt(svg, xc, o1.B + fs(13), String.fromCharCode(65 + i), { size: fs(11), fill: c.ink2, weight: 600 });
      });
      Object.assign(o2, { x0: 0, x1: 20, y0: 0, y1: 1, xl: 'day', yt: [[0, '0'], [0.5, '½'], [1, '1']] });
      var ax2 = plotAxes(svg, c, fs, o2);
      [0, 1, 2].forEach(function (i) { poly(svg, X.map(function (x, k) { return [k, x[i]]; }), ax2.X, ax2.Y, { fill: 'none', stroke: COLS[i], 'stroke-width': 2 }); el('line', { x1: o2.L, y1: ax2.Y(ss[i]), x2: o2.R, y2: ax2.Y(ss[i]), stroke: COLS[i], 'stroke-width': 1, 'stroke-dasharray': '4 3', opacity: 0.6 }, svg); });
      el('line', { x1: ax2.X(K), y1: o2.T, x2: ax2.X(K), y2: o2.B, stroke: RED, 'stroke-width': 1.4 }, svg);
      var dist = Math.abs(X[K][0] - ss[0]) + Math.abs(X[K][1] - ss[1]) + Math.abs(X[K][2] - ss[2]);
      out.innerHTML = 'Day ' + K + ': A ' + Math.round(100 * X[K][0]) + '%, B ' + Math.round(100 * X[K][1]) + '%, C ' + Math.round(100 * X[K][2]) + '%. Steady state (dashed): A ' + Math.round(100 * ss[0]) + '%, B ' + Math.round(100 * ss[1]) + '%, C ' + Math.round(100 * ss[2]) + '%. Total distance from it: <strong>' + sg(dist, 3) + '</strong>. ' +
        'Eigenvalues of the transition matrix: 1, ' + sg(l2) + ' and ' + sg(l3) + '. The steady state is the eigenvector for λ = 1, and the gap shrinks by about ' + sg(Math.max(Math.abs(l2), Math.abs(l3))) + ' each day.' +
        NOTE + 'Each night a fixed fraction of bikes at each station moves to the others (synthetic numbers). Whatever the start, the shares settle to the same eigenvector.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-la5'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'An eigenvector of A is a non-zero vector v with…', options: ['Av = 0', 'Av = λv for some number λ', 'Av perpendicular to v', '|Av| = 1'], answer: 1, explanation: 'A only stretches it, without turning it off its line.' },
      { question: 'Eigenvalues are found by solving…', options: ['Ax = b', 'det(A − λI) = 0', 'A = Aᵀ', 'trace A = 0'], answer: 1, explanation: 'A − λI must squash some direction to zero.' },
      { question: 'The eigenvalues of [3, 0; 0, 5] are…', options: ['3 and 5', '8 and 15', '0 and 1', '3 only'], answer: 0, explanation: 'For a diagonal (or triangular) matrix, they are the diagonal entries.' },
      { question: 'The sum of the eigenvalues equals…', options: ['The determinant', 'The trace (sum of the diagonal)', 'Zero', 'The largest entry'], answer: 1, explanation: 'And their product equals the determinant.' },
      { question: 'A 90° rotation in the plane has…', options: ['Two real eigenvalues', 'No real eigenvectors; its eigenvalues are ±i', 'Eigenvalue 0', 'Every vector as an eigenvector'], answer: 1, explanation: 'It turns every direction.' },
      { question: 'A real symmetric matrix always has…', options: ['Complex eigenvalues', 'Real eigenvalues and perpendicular eigenvectors', 'Determinant 1', 'No eigenvectors'], answer: 1, explanation: 'This is the spectral theorem, going back to Cauchy.' },
      { question: 'If A = SΛS⁻¹, then A¹⁰⁰ equals…', options: ['100 A', 'SΛ¹⁰⁰S⁻¹', 'S¹⁰⁰ΛS⁻¹⁰⁰', 'Λ¹⁰⁰'], answer: 1, explanation: 'Powers of a diagonal matrix just raise each eigenvalue to the power.' },
      { question: 'Power iteration converges faster when…', options: ['|λ₂/λ₁| is small', '|λ₂/λ₁| is close to 1', 'The matrix is large', 'The start vector is long'], answer: 0, explanation: 'The unwanted component shrinks by that ratio each step.' },
      { question: 'The steady state of a Markov chain is…', options: ['The eigenvector for eigenvalue 1', 'The first column', 'Always the even split', 'The eigenvector for eigenvalue 0'], answer: 0, explanation: 'It satisfies Px = x.' },
      { question: 'Who introduced the words Eigenfunktion and Eigenwert?', options: ['Euler', 'Hilbert', 'Cauchy', 'Markov'], answer: 1, explanation: 'In his 1904 work on integral equations.' }
    ]);
  };
})();
