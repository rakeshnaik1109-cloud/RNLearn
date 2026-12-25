/* ==========================================================================
   RNLearn — Networks and Complex Systems | Self-Organisation, Part 7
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
  /* Networks and Complex Systems shared helpers */
  function vleg(svg, items, x, y, fs, col) { items.forEach(function (q, i) { var yy = y + i * 16; el('line', { x1: x, y1: yy, x2: x + 18, y2: yy, stroke: q[0], 'stroke-width': 2.4, 'stroke-dasharray': q[2] || 'none' }, svg); txt(svg, x + 24, yy + 4, q[1], { size: fs(9), fill: col, anchor: 'start' }); }); }
  function wide(o, W, pw, l) { if (W > 700) { pw = pw || 640; o.L = (W - pw) / 2 + (l || 50); o.R = o.L + pw - (l || 50) - 14; } return o; }
  function pct(x, d) { return (100 * x).toFixed(d === undefined ? 1 : d) + '%'; }
  function npdf(x, m, s) { return Math.exp(-0.5 * (x - m) * (x - m) / (s * s)) / (s * Math.sqrt(2 * Math.PI)); }
  function polyline(svg, pts, attrs) { var a = attrs || {}; a.points = pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '); a.fill = a.fill || 'none'; return el('polyline', a, svg); }
  // naive DFT magnitude: returns array of |X_k| for k = 0..N/2
  function dftMag(x) { var N = x.length, out = []; for (var k = 0; k <= N / 2; k++) { var re = 0, im = 0; for (var n = 0; n < N; n++) { var a = -2 * Math.PI * k * n / N; re += x[n] * Math.cos(a); im += x[n] * Math.sin(a); } out.push(Math.sqrt(re * re + im * im)); } return out; }
  function db(x) { return 20 * Math.log10(Math.max(1e-12, x)); }
  function log2(x) { return Math.log(x) / Math.LN2; }
  // stem plot helper: pts [[x,y]], baseline y0
  function stems(svg, ax, pts, col, r) { pts.forEach(function (p) { el('line', { x1: ax.X(p[0]), y1: ax.Y(0), x2: ax.X(p[0]), y2: ax.Y(p[1]), stroke: col, 'stroke-width': 1.4 }, svg); el('circle', { cx: ax.X(p[0]), cy: ax.Y(p[1]), r: r || 3, fill: col }, svg); }); }
  function fmtN(x) { var a = Math.abs(x); if (a >= 1e9) return num(x / 1e9, a >= 1e10 ? 0 : 1) + ' billion'; if (a >= 1e6) return num(x / 1e6, a >= 1e7 ? 0 : 1) + ' million'; if (a >= 1e3) return Math.round(x).toLocaleString('en-GB'); return num(x, 0); }
  function PHI(z) { var t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp(-z * z / 2), p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; }
  function d2(a, b) { var s = 0; for (var i = 0; i < a.length; i++) s += (a[i] - b[i]) * (a[i] - b[i]); return s; }
  function sqFrame(W, H, pad) { var s = Math.min(W - 2 * pad, H - 2 * pad), x0 = (W - s) / 2, y0 = (H - s) / 2; return { s: s, x0: x0, y0: y0, X: function (x) { return x0 + x * s; }, Y: function (y) { return y0 + (1 - y) * s; } }; }

  /* graph helpers: a graph is { n, adj: [[neighbours]] } */
  function G0(n) { var a = []; for (var i = 0; i < n; i++) a.push([]); return { n: n, adj: a }; }
  function hasE(g, i, j) { return g.adj[i].indexOf(j) >= 0; }
  function addE(g, i, j) { if (i === j || hasE(g, i, j)) return false; g.adj[i].push(j); g.adj[j].push(i); return true; }
  function delE(g, i, j) { var a = g.adj[i].indexOf(j), b = g.adj[j].indexOf(i); if (a >= 0) g.adj[i].splice(a, 1); if (b >= 0) g.adj[j].splice(b, 1); }
  function edges(g) { var E = []; for (var i = 0; i < g.n; i++) g.adj[i].forEach(function (j) { if (j > i) E.push([i, j]); }); return E; }
  function nEdges(g) { var s = 0; g.adj.forEach(function (a) { s += a.length; }); return s / 2; }
  function ringLattice(n, k) { var g = G0(n); for (var i = 0; i < n; i++) for (var d = 1; d <= k / 2; d++) addE(g, i, (i + d) % n); return g; }
  function wattsStrogatz(n, k, p, r) { var g = ringLattice(n, k); for (var d = 1; d <= k / 2; d++) for (var i = 0; i < n; i++) { var j = (i + d) % n; if (r() < p && hasE(g, i, j)) { var t, tries = 0; do { t = Math.floor(r() * n); tries++; } while ((t === i || hasE(g, i, t)) && tries < 100); if (tries < 100) { delE(g, i, j); addE(g, i, t); } } } return g; }
  function erdosRenyi(n, p, r) { var g = G0(n); for (var i = 0; i < n; i++) for (var j = i + 1; j < n; j++) if (r() < p) addE(g, i, j); return g; }
  function barabasiAlbert(n, m, r) { var g = G0(n), T = []; for (var i = 0; i <= m; i++) for (var j = i + 1; j <= m; j++) { addE(g, i, j); T.push(i, j); }
    for (var v = m + 1; v < n; v++) { var c = 0, tries = 0; while (c < m && tries < 1000) { var u = T[Math.floor(r() * T.length)]; tries++; if (addE(g, v, u)) { c++; } } g.adj[v].forEach(function (u) { T.push(v, u); }); } return g; }
  function bfs(g, s) { var D = new Array(g.n).fill(-1), Q = [s]; D[s] = 0; for (var h = 0; h < Q.length; h++) { var u = Q[h]; g.adj[u].forEach(function (v) { if (D[v] < 0) { D[v] = D[u] + 1; Q.push(v); } }); } return D; }
  function avgPath(g, samples, r) { var tot = 0, cnt = 0, S = []; if (samples && samples < g.n) { for (var q = 0; q < samples; q++) S.push(Math.floor(r() * g.n)); } else for (var i = 0; i < g.n; i++) S.push(i);
    S.forEach(function (s) { bfs(g, s).forEach(function (d, j) { if (d > 0) { tot += d; cnt++; } }); }); return cnt ? tot / cnt : 0; }
  function clustering(g) { var tot = 0; for (var i = 0; i < g.n; i++) { var a = g.adj[i], k = a.length; if (k < 2) continue; var t = 0; for (var x = 0; x < k; x++) for (var y = x + 1; y < k; y++) if (hasE(g, a[x], a[y])) t++; tot += 2 * t / (k * (k - 1)); } return tot / g.n; }
  function components(g, alive) { var C = new Array(g.n).fill(-1), sizes = [], c = 0; for (var s = 0; s < g.n; s++) { if (C[s] >= 0 || (alive && !alive[s])) continue; var Q = [s]; C[s] = c; for (var h = 0; h < Q.length; h++) g.adj[Q[h]].forEach(function (v) { if (C[v] < 0 && (!alive || alive[v])) { C[v] = c; Q.push(v); } }); sizes.push(Q.length); c++; } return { id: C, sizes: sizes }; }
  function layout(g, r, iters, P0) { var n = g.n, P = P0 ? P0.map(function (p) { return p.slice(); }) : [], i, j, it; if (!P0) for (i = 0; i < n; i++) P.push([r(), r()]);
    var k = 0.5 / Math.sqrt(n), T = 0.06; for (it = 0; it < (iters || 150); it++) { var F = P.map(function () { return [0, 0]; });
      for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) { var dx = P[i][0] - P[j][0], dy = P[i][1] - P[j][1], d = Math.sqrt(dx * dx + dy * dy) + 1e-4, f = k * k / d; F[i][0] += dx / d * f; F[i][1] += dy / d * f; F[j][0] -= dx / d * f; F[j][1] -= dy / d * f; }
      for (i = 0; i < n; i++) g.adj[i].forEach(function (jj) { if (jj > i) { var dx = P[i][0] - P[jj][0], dy = P[i][1] - P[jj][1], d = Math.sqrt(dx * dx + dy * dy) + 1e-4, f = d * d / k; F[i][0] -= dx / d * f; F[i][1] -= dy / d * f; F[jj][0] += dx / d * f; F[jj][1] += dy / d * f; } });
      for (i = 0; i < n; i++) { F[i][0] += (0.5 - P[i][0]) * 0.4 * k; F[i][1] += (0.5 - P[i][1]) * 0.4 * k; var m = Math.sqrt(F[i][0] * F[i][0] + F[i][1] * F[i][1]) + 1e-9, s = Math.min(m, T); P[i][0] = Math.max(-1, Math.min(2, P[i][0] + F[i][0] / m * s)); P[i][1] = Math.max(-1, Math.min(2, P[i][1] + F[i][1] / m * s)); }
      T *= 0.985; }
    var x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; P.forEach(function (p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
    var sc = 0.92 / Math.max(x1 - x0, y1 - y0, 1e-6), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; return P.map(function (p) { return [0.5 + (p[0] - cx) * sc, 0.5 + (p[1] - cy) * sc]; }); }
  function circleLayout(n) { var P = []; for (var i = 0; i < n; i++) { var a = 2 * Math.PI * i / n - Math.PI / 2; P.push([0.5 + 0.46 * Math.cos(a), 0.5 + 0.46 * Math.sin(a)]); } return P; }
  /* draw graph in square frame Fr; opts: col(i), rad(i), ecol, ew, hi(edge i,j)->colour */
  function drawGraph(svg, g, P, Fr, o) { o = o || {}; var c = C(), gE = el('g', {}, svg);
    edges(g).forEach(function (e) { var hc = o.hi ? o.hi(e[0], e[1]) : null; el('line', { x1: Fr.X(P[e[0]][0]), y1: Fr.Y(P[e[0]][1]), x2: Fr.X(P[e[1]][0]), y2: Fr.Y(P[e[1]][1]), stroke: hc || o.ecol || c.ink3 || '#999', 'stroke-width': hc ? 2.2 : (o.ew || 1), 'stroke-opacity': hc ? 0.95 : (o.eop || 0.45) }, gE); });
    var nodes = []; for (var i = 0; i < g.n; i++) nodes.push(el('circle', { cx: Fr.X(P[i][0]), cy: Fr.Y(P[i][1]), r: o.rad ? o.rad(i) : 4, fill: o.col ? o.col(i) : BLUE, stroke: o.stroke || 'none', 'stroke-width': 1 }, svg)); return nodes; }
  function degHist(g) { var H = []; g.adj.forEach(function (a) { var k = a.length; while (H.length <= k) H.push(0); H[k]++; }); return H; }
  var PAL = [BLUE, RED, GREEN, AMBER, PURPLE, TEAL, '#db2777', '#65a30d'];

  /* Series map */
  var SER_PART = 7;
  var SER_SLUGS = ['what-is-a-network', 'small-worlds', 'scale-free-networks', 'epidemics-on-networks', 'cascades-and-tipping-points', 'synchronisation', 'self-organisation', 'robust-and-fragile-networks'];
  var SER_PARTS = [
    ['What Is a Network?', 'Nodes and links, degree, paths and clustering.'],
    ['Small Worlds', 'Six degrees of separation and the Watts–Strogatz model.'],
    ['Scale-Free Networks', 'Hubs, power laws and preferential attachment.'],
    ['Epidemics on Networks', 'How diseases and ideas spread, and why hubs matter.'],
    ['Cascades and Tipping Points', 'Threshold models, bistability and sudden change.'],
    ['Synchronisation', 'Fireflies, metronomes and the Kuramoto model.'],
    ['Self-Organisation', 'Flocks, sandpiles and order without a leader.'],
    ['Robust and Fragile Networks', 'Random failures, targeted attacks and cascading blackouts.']
  ];
  var SER_SHORT = ['Networks', 'Small worlds', 'Hubs', 'Epidemics', 'Tipping', 'Sync', 'Self-org', 'Robustness'];
  var SER_GROUPS = [[0, '#2563eb', 'Blue: network structure (Parts 1–3).'], [3, '#dc2626', 'Red: spreading and tipping (4–5).'], [5, '#0d9488', 'Teal: collective behaviour (6–7).'], [7, '#7c3aed', 'Purple: robustness (8).']];
  FIG['fig-nw-map'] = function (figEl) {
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
    { name: 'Patterns', color: '#b45309' },
    { name: 'Collective motion', color: '#0d9488' },
    { name: 'Criticality', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1952', icon: '🐆', era: 0, sec: 7, title: 'Turing’s patterns', text: 'Alan Turing shows that two reacting, diffusing chemicals can form spots and stripes.' },
    { year: '1987', icon: '🐦', era: 1, sec: 3, title: 'Boids', text: 'Craig Reynolds animates realistic flocks with three simple rules per bird.' },
    { year: '1987', icon: '⏳', era: 2, sec: 5, title: 'The sandpile', text: 'Per Bak, Chao Tang and Kurt Wiesenfeld propose self-organised criticality.' },
    { year: '1989', icon: '🐜', era: 1, sec: 6, title: 'Ant shortcuts', text: 'Simon Goss and colleagues show Argentine ants finding the shorter of two bridges.' },
    { year: '1993', icon: '🔬', era: 0, sec: 7, title: 'Complex patterns', text: 'John Pearson maps the many patterns of a simple reaction–diffusion system.' },
    { year: '1995', icon: '➡️', era: 1, sec: 3, title: 'Self-driven particles', text: 'Tamás Vicsek and colleagues find a phase transition to collective motion.' },
    { year: '2003', icon: '🧠', era: 2, sec: 5, title: 'Neuronal avalanches', text: 'John Beggs and Dietmar Plenz find avalanches of activity of all sizes in brain tissue.' },
    { year: '2008', icon: '🌅', era: 1, sec: 4, title: 'Starling flocks', text: 'Michele Ballerini and colleagues find that each starling tracks about seven neighbours.' }
  ];
  FIG['fig-nw7-timeline'] = function (figEl) {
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
     Figure: flocking (Vicsek model)
     ----------------------------------------------------------------------- */
  FIG['fig-nw7-flock'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var N = 250, L = 10, eta = 1.5, steps = 250, res;
    function sim() { var r = rng(23), x = new Float64Array(N), y = new Float64Array(N), th = new Float64Array(N), nt = new Float64Array(N), i, j, v = 0.1, OP = [];
      for (i = 0; i < N; i++) { x[i] = L * r(); y[i] = L * r(); th[i] = 2 * Math.PI * r(); }
      for (var s = 0; s < steps; s++) { for (i = 0; i < N; i++) { var sx = 0, sy = 0; for (j = 0; j < N; j++) { var dx = x[j] - x[i], dy = y[j] - y[i]; if (dx > L / 2) dx -= L; else if (dx < -L / 2) dx += L; if (dy > L / 2) dy -= L; else if (dy < -L / 2) dy += L; if (dx * dx + dy * dy <= 1) { sx += Math.cos(th[j]); sy += Math.sin(th[j]); } } nt[i] = Math.atan2(sy, sx) + eta * (r() - 0.5); }
        var cx = 0, cy = 0; for (i = 0; i < N; i++) { th[i] = nt[i]; x[i] = (x[i] + v * Math.cos(th[i]) + L) % L; y[i] = (y[i] + v * Math.sin(th[i]) + L) % L; cx += Math.cos(th[i]); cy += Math.sin(th[i]); } OP.push(Math.sqrt(cx * cx + cy * cy) / N); }
      res = { x: x, y: y, th: th, OP: OP }; }
    sim();
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nw7-f-e', label: 'Noise in each bird’s heading', min: 0, max: 6, step: 0.25, value: eta, unit: '', onChange: function (x) { eta = x; sim(); draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 240, 'Self-driven particles with their headings, and their alignment over time'), svg = A.svg, fs = A.fs, W = A.W, sz = Math.min(228, W * 0.42), X = function (v) { return 6 + v / L * sz; }, Y = function (v) { return 6 + (1 - v / L) * sz; };
      el('rect', { x: 6, y: 6, width: sz, height: sz, fill: 'none', stroke: c.border }, svg);
      for (var i = 0; i < N; i++) { var hx = Math.cos(res.th[i]) * 0.28, hy = Math.sin(res.th[i]) * 0.28; el('line', { x1: X(res.x[i] - hx), y1: Y(res.y[i] - hy), x2: X(res.x[i] + hx), y2: Y(res.y[i] + hy), stroke: 'hsl(' + Math.round(((res.th[i] % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) / (2 * Math.PI) * 360) + ',70%,45%)', 'stroke-width': 2 }, svg); el('circle', { cx: X(res.x[i] + hx), cy: Y(res.y[i] + hy), r: 1.8, fill: c.ink }, svg); }
      var o = { L: sz + 60, R: W - 14, T: 14, B: 200, x0: 0, x1: steps, y0: 0, y1: 1, xl: 'time steps', yl: 'alignment', xt: niceTicks(0, steps, 4), yt: niceTicks(0, 1, 4) }, ax = plotAxes(svg, c, fs, o);
      polyline(svg, res.OP.map(function (q, k) { return [ax.X(k), ax.Y(q)]; }), { stroke: TEAL, 'stroke-width': 2 });
      var fin = res.OP.slice(-50).reduce(function (a, b) { return a + b; }, 0) / 50;
      out.innerHTML = 'Each of ' + N + ' “birds” flies at constant speed and, at every step, turns to the average heading of all neighbours within one unit, plus a random error. Nobody leads and nobody sees the whole flock. With noise ' + num(eta, 2) + ', the <strong>alignment</strong> (1 when all fly the same way, near 0 when headings are random) settles at about <strong>' + num(fin, 2) + '</strong>. ' + (fin > 0.6 ? 'Local copying has produced global order: the flock moves as one.' : fin > 0.25 ? 'Groups align locally, but the flock as a whole has no shared direction.' : 'Too much noise: local alignment cannot spread, and the birds move as a disordered gas.') + ' As the noise falls past a critical value, order appears suddenly: Vicsek’s phase transition to collective motion.' +
        NOTE + 'Vicsek model: 250 particles in a 10 × 10 box that wraps around; colour shows heading.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the sandpile
     ----------------------------------------------------------------------- */
  FIG['fig-nw7-sand'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var S = 30, Z, sizes, grains, r;
    function reset() { Z = new Int8Array(S * S); sizes = []; grains = 0; r = rng(9); }
    function drop(n) { for (var q = 0; q < n; q++) { var c0 = Math.floor(r() * S * S); Z[c0]++; grains++; var st = [c0], topp = 0;
        while (st.length) { var c = st.pop(); if (Z[c] < 4) continue; Z[c] -= 4; topp++; var x = c % S, y = (c / S) | 0; if (Z[c] >= 4) st.push(c);
          if (x > 0) { Z[c - 1]++; if (Z[c - 1] >= 4) st.push(c - 1); } if (x < S - 1) { Z[c + 1]++; if (Z[c + 1] >= 4) st.push(c + 1); } if (y > 0) { Z[c - S]++; if (Z[c - S] >= 4) st.push(c - S); } if (y < S - 1) { Z[c + S]++; if (Z[c + S] >= 4) st.push(c + S); } }
        if (topp) sizes.push(topp); } }
    reset();
    var w1 = div('', container);
    buttons(container, ['Drop 2000 grains', 'Drop 20 000 grains', 'Empty the table'], function (q) { if (q === 2) reset(); else drop(q ? 20000 : 2000); draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(w1, container, 250, 'The sandpile grid coloured by height, and the distribution of avalanche sizes'), svg = A.svg, fs = A.fs, W = A.W, sz = Math.min(236, W * 0.42), cs = sz / S, COL = [c.raised, '#fde68a', '#f59e0b', '#b45309'];
      for (var i = 0; i < S * S; i++) el('rect', { x: 6 + (i % S) * cs, y: 6 + ((i / S) | 0) * cs, width: cs + 0.3, height: cs + 0.3, fill: COL[Z[i]] }, svg);
      var o = { L: sz + 64, R: W - 14, T: 14, B: 205, x0: 0, x1: 3.5, y0: -4.5, y1: 0, xl: 'avalanche size (topplings)', yl: 'share at least this big', xt: [[0, '1'], [1, '10'], [2, '100'], [3, '1000']], yt: [[0, '1'], [-2, '0.01'], [-4, '0.0001']] }, ax = plotAxes(svg, c, fs, o);
      var n = sizes.length, tail = '';
      if (n > 50) { var sr = sizes.slice().sort(function (a, b) { return a - b; }), pts = []; for (var k = 0; k < n; k++) if (k === 0 || sr[k] !== sr[k - 1]) pts.push([Math.log10(sr[k]), Math.log10((n - k) / n)]); var g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T); polyline(g, pts.map(function (p) { return [ax.X(p[0]), ax.Y(p[1])]; }), { stroke: PURPLE, 'stroke-width': 2.2 }); tail = ' The largest so far toppled <strong>' + sr[n - 1] + '</strong> sites; the size distribution (right) falls only slowly over a wide range of sizes, close to a power law with no typical avalanche size, until avalanches become as big as the table itself.'; }
      var avg = 0; for (i = 0; i < S * S; i++) avg += Z[i]; avg /= S * S;
      out.innerHTML = 'Grains fall one at a time on random squares of a ' + S + ' × ' + S + ' table. A square holding 4 grains topples, passing one to each neighbour (grains fall off the edges), which can make neighbours topple in turn: an <strong>avalanche</strong>. After <strong>' + grains + ' grains</strong>, the average height is ' + num(avg, 2) + ' and ' + sizes.length + ' avalanches have occurred.' + (grains < 3000 ? ' At first the pile just fills up; drop more.' : ' The pile has organised itself to a critical state, just stable enough, without anyone tuning it: <strong>self-organised criticality</strong>.') + tail +
        NOTE + 'Bak–Tang–Wiesenfeld sandpile; colours from pale (0) to dark (3 grains).</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: ants choosing a bridge
     ----------------------------------------------------------------------- */
  FIG['fig-nw7-ants'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mode = 0, runs;
    function sim() { runs = []; for (var s = 1; s <= 8; s++) { var r = rng(s * 131 + 7); for (var w = 0; w < 10; w++) r(); var A = 0, B = 0, k = 20, ret = [], tr = [], winA = 0, cnt = 0, LA = 20, LB = mode ? 40 : 20;
        for (var t = 0; t < 2000; t++) { var pa = Math.pow(k + A, 2) / (Math.pow(k + A, 2) + Math.pow(k + B, 2)); if (r() < pa) { ret.push([t + 2 * LA, 0]); winA++; } else ret.push([t + 2 * LB, 1]); cnt++;
          ret = ret.filter(function (q) { if (q[0] <= t) { if (q[1]) B += 1; else A += 1; return false; } return true; });
          if (cnt === 50) { tr.push(winA / 50); winA = 0; cnt = 0; } } runs.push(tr); } }
    sim();
    var svgWrap = div('', container);
    var act = buttons(container, ['Two equal bridges', 'Bridge B twice as long'], function (q) { mode = q; act(q); sim(); draw(); });
    var out = readout(container);
    act(0);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 240, 'Share of ants choosing bridge A over time, for 8 colonies'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 50, R: W - 14, T: 14, B: 200, x0: 0, x1: 2000, y0: 0, y1: 1, xl: 'ants that have set out', yl: 'share choosing A', xt: niceTicks(0, 2000, 4), yt: [[0, '0'], [0.5, '50%'], [1, '100%']] }, W), ax = plotAxes(svg, c, fs, o), wa = 0, dom = 0;
      runs.forEach(function (tr, q) { polyline(svg, tr.map(function (v, k) { return [ax.X((k + 1) * 50), ax.Y(v)]; }), { stroke: PAL[q], 'stroke-width': 1.8, 'stroke-opacity': 0.85 }); var e = tr[tr.length - 1]; if (e > 0.5) wa++; if (e > 0.8 || e < 0.2) dom++; });
      out.innerHTML = 'Ants leave a pheromone trail and prefer to follow stronger trails. Each ant here picks bridge A or B with a chance that rises steeply with the pheromone already on it, and lays pheromone as it returns with food, so a trail is reinforced sooner if the bridge is short. ' + (mode ? 'When B is twice as long, ants using A return sooner and reinforce it faster, so in <strong>' + wa + ' of 8</strong> colonies the traffic settles on the <strong>shorter</strong> bridge, though no ant compares lengths.' : 'With two identical bridges, small early fluctuations are amplified: in <strong>' + dom + ' of 8</strong> colonies over 80 % of traffic ends up on one bridge, A in some colonies and B in others. The symmetry is broken by chance.') + ' This indirect coordination through a shared environment is called <strong>stigmergy</strong>.' +
        NOTE + 'Choice rule after Deneubourg and colleagues (k = 20, exponent 2); each return trip takes twice the bridge length; synthetic runs of 2000 ants per colony, shares in groups of 50.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Turing patterns (Gray–Scott reaction–diffusion)
     ----------------------------------------------------------------------- */
  FIG['fig-nw7-turing'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var S = 80, PRE = [[0.035, 0.065, 'spots'], [0.04, 0.06, 'stripes and mazes'], [0.025, 0.055, 'waves and blobs']], mode = 0, V;
    function sim() { var F = PRE[mode][0], k = PRE[mode][1], u = new Float32Array(S * S), v = new Float32Array(S * S), u2 = new Float32Array(S * S), v2 = new Float32Array(S * S), r = rng(5), i, x, y;
      for (i = 0; i < S * S; i++) { u[i] = 1; v[i] = 0; }
      for (var q = 0; q < 12; q++) { var cx = 8 + Math.floor(r() * (S - 16)), cy = 8 + Math.floor(r() * (S - 16)); for (y = -3; y <= 3; y++) for (x = -3; x <= 3; x++) { var j = (cy + y) * S + cx + x; u[j] = 0.5; v[j] = 0.25 + 0.05 * r(); } }
      for (var t = 0; t < 5000; t++) { for (y = 0; y < S; y++) { var ym = ((y - 1 + S) % S) * S, yp = ((y + 1) % S) * S, y0 = y * S; for (x = 0; x < S; x++) { var xm = (x - 1 + S) % S, xp = (x + 1) % S, c = y0 + x;
            var lu = u[y0 + xm] + u[y0 + xp] + u[ym + x] + u[yp + x] - 4 * u[c], lv = v[y0 + xm] + v[y0 + xp] + v[ym + x] + v[yp + x] - 4 * v[c], uvv = u[c] * v[c] * v[c];
            u2[c] = u[c] + 0.2 * lu - uvv + F * (1 - u[c]); v2[c] = v[c] + 0.1 * lv + uvv - (F + k) * v[c]; } }
        var tmp = u; u = u2; u2 = tmp; tmp = v; v = v2; v2 = tmp; }
      V = v; }
    var done = false;
    var svgWrap = div('', container);
    var act = buttons(container, ['Spots', 'Stripes', 'Waves'], function (q) { mode = q; act(q); sim(); draw(); });
    var out = readout(container);
    act(0);
    function draw() {
      if (!done) { sim(); done = true; }
      var c = C(), A = newSVG(svgWrap, container, 260, 'A pattern formed by two reacting and diffusing chemicals'), svg = A.svg, W = A.W, sz = Math.min(248, W - 12), cs = sz / S, x0 = (W - sz) / 2, mx = 0, i;
      for (i = 0; i < S * S; i++) mx = Math.max(mx, V[i]);
      for (i = 0; i < S * S; i++) { var f = V[i] / (mx || 1); if (f > 0.3) el('rect', { x: x0 + (i % S) * cs, y: 6 + ((i / S) | 0) * cs, width: cs + 0.4, height: cs + 0.4, fill: 'hsl(' + Math.round(200 + 120 * f) + ',60%,' + Math.round(70 - 40 * f) + '%)' }, svg); }
      el('rect', { x: x0, y: 6, width: sz, height: sz, fill: 'none', stroke: c.border }, svg);
      out.innerHTML = 'Two chemicals spread through a dish and react: one (shown) feeds on the other and makes more of itself, while the second is replenished from outside and diffuses twice as fast. Starting from a dozen small random blotches, the system organises itself into <strong>' + PRE[mode][2] + '</strong>, with a size set by the reaction and diffusion rates, not by the starting blotches. Turing proposed in 1952 that such reaction–diffusion could lay down the spots and stripes of animal coats; the same kind of pattern has since been found in fish skin and in the spacing of hair follicles and digits.' +
        NOTE + 'Gray–Scott reaction–diffusion model, feed ' + PRE[mode][0] + ', removal ' + PRE[mode][1] + '; 80 × 80 grid, 5000 steps, edges wrap around.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-nw7'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Self-organisation means order arises…', options: ['From local interactions without a leader', 'From a central plan', 'Only in living things', 'Only with computers'], answer: 0, explanation: 'Bottom-up order.' },
      { question: 'In the Vicsek model each particle…', options: ['Copies its neighbours’ average heading, with noise', 'Follows a leader', 'Moves randomly only', 'Stays still'], answer: 0, explanation: 'Local alignment.' },
      { question: 'As noise falls in the Vicsek model, collective motion…', options: ['Appears suddenly at a critical noise', 'Never appears', 'Appears gradually from zero', 'Disappears'], answer: 0, explanation: 'A phase transition.' },
      { question: 'Starlings in a flock track about…', options: ['Seven nearest neighbours', 'All birds', 'One leader', 'Birds within 1 metre'], answer: 0, explanation: 'Topological, not metric, interaction.' },
      { question: 'In the sandpile, a site topples when it holds…', options: ['4 grains', '1 grain', '10 grains', '100 grains'], answer: 0, explanation: 'One to each neighbour.' },
      { question: 'Self-organised criticality means the system…', options: ['Drives itself to a critical state', 'Needs careful tuning', 'Is always calm', 'Has one avalanche size'], answer: 0, explanation: 'Bak, Tang and Wiesenfeld.' },
      { question: 'Avalanche sizes in the sandpile follow…', options: ['A power law', 'A bell curve', 'A single value', 'An exponential with a fixed scale'], answer: 0, explanation: 'No typical size.' },
      { question: 'Stigmergy is coordination through…', options: ['Changes left in the environment', 'Direct talking', 'A leader', 'Genes only'], answer: 0, explanation: 'Like pheromone trails.' },
      { question: 'With two equal bridges, ant traffic…', options: ['Ends up on one bridge by chance', 'Splits evenly for ever', 'Stops', 'Alternates regularly'], answer: 0, explanation: 'Symmetry breaking.' },
      { question: 'Turing’s reaction–diffusion idea explains…', options: ['Spots and stripes forming spontaneously', 'Flocking', 'Avalanches', 'Ant trails'], answer: 0, explanation: 'Turing, 1952.' }
    ]);
  };
})();
