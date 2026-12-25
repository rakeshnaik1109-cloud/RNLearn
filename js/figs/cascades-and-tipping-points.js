/* ==========================================================================
   RNLearn — Networks and Complex Systems | Cascades and Tipping Points, Part 5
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
  var SER_PART = 5;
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
    { name: 'Thresholds', color: '#b45309' },
    { name: 'Tipping in nature', color: '#0d9488' },
    { name: 'Experiments', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1971', icon: '🏘️', era: 0, sec: 3, title: 'Segregation', text: 'Thomas Schelling shows that mild preferences can produce strongly segregated neighbourhoods.' },
    { year: '1978', icon: '✊', era: 0, sec: 3, title: 'Riot thresholds', text: 'Mark Granovetter models crowds in which each person joins once enough others have.' },
    { year: '2001', icon: '🌊', era: 1, sec: 6, title: 'Catastrophic shifts', text: 'Marten Scheffer and colleagues describe lakes, coral reefs and forests that flip suddenly between states.' },
    { year: '2002', icon: '🌐', era: 0, sec: 4, title: 'Global cascades', text: 'Duncan Watts finds a “cascade window” in which a single adopter can tip a whole network.' },
    { year: '2006', icon: '🎵', era: 2, sec: 5, title: 'MusicLab', text: 'Matthew Salganik, Peter Dodds and Duncan Watts show that social influence makes hits unpredictable.' },
    { year: '2007', icon: '🧶', era: 0, sec: 5, title: 'Complex contagion', text: 'Damon Centola and Michael Macy show that behaviours needing several contacts spread best through clusters.' },
    { year: '2008', icon: '🌍', era: 1, sec: 8, title: 'Tipping elements', text: 'Timothy Lenton and colleagues list parts of the climate system that could tip.' },
    { year: '2009', icon: '⚠️', era: 1, sec: 7, title: 'Early warnings', text: 'Scheffer and colleagues describe signals of an approaching tipping point.' },
    { year: '2018', icon: '🔄', era: 2, sec: 5, title: 'A 25 % minority', text: 'Centola and colleagues find that a committed minority of about a quarter can overturn a social convention.' }
  ];
  FIG['fig-nw5-timeline'] = function (figEl) {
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

  function quickER(n, z, r) { var g = G0(n), m = Math.round(z * n / 2), c = 0; while (c < m) { if (addE(g, Math.floor(r() * n), Math.floor(r() * n))) c++; } return g; }
  function cascadeRun(g, phi, seeds) { var n = g.n, A = new Uint8Array(n), cnt = 0, ch = true; seeds.forEach(function (s) { if (!A[s]) { A[s] = 1; cnt++; } });
    while (ch) { ch = false; for (var i = 0; i < n; i++) { if (A[i]) continue; var k = g.adj[i].length; if (!k) continue; var a = 0; for (var q = 0; q < k; q++) a += A[g.adj[i][q]]; if (a / k >= phi) { A[i] = 1; cnt++; ch = true; } } } return { A: A, cnt: cnt }; }

  /* -----------------------------------------------------------------------
     Figure: Granovetter's riot model
     ----------------------------------------------------------------------- */
  FIG['fig-nw5-gran'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mode = 0, sd = 12, N = 100;
    function thresholds() { var t = [], i; if (mode < 2) { for (i = 0; i < N; i++) t.push(i); if (mode === 1) t[1] = 2; } else { var r = rng(3); for (i = 0; i < N; i++) t.push(Math.max(0, Math.round(25 + sd * gauss(r)))); } return t; }
    var svgWrap = div('', container);
    var act = buttons(container, ['Thresholds 0, 1, 2, …, 99', 'Change one person', 'Bell-shaped thresholds'], function (q) { mode = q; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nw5-g-s', label: 'Spread of the bell-shaped thresholds', min: 2, max: 30, step: 1, value: sd, unit: '', onChange: function (x) { sd = x; if (mode !== 2) { mode = 2; act(2); } draw(); } });
    var out = readout(container);
    act(0);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 260, 'Number who would join against number already joined, with the cascade path'), svg = A.svg, fs = A.fs, W = A.W, t = thresholds();
      function F(x) { var s = 0; t.forEach(function (v) { if (v <= x) s++; }); return s; }
      var X1 = mode < 2 ? 12 : 100, o = wide({ L: 50, R: W - 14, T: 14, B: 220, x0: 0, x1: X1, y0: 0, y1: X1, xl: 'number already rioting' + (mode < 2 ? ' (first 12 shown)' : ''), yl: 'number willing to riot', xt: niceTicks(0, X1, 6), yt: niceTicks(0, X1, 6) }, W, 420), ax = plotAxes(svg, c, fs, o), gc = clipG(svg, o.L, o.T - 6, o.R - o.L + 6, o.B - o.T + 6);
      el('line', { x1: ax.X(0), y1: ax.Y(0), x2: ax.X(X1), y2: ax.Y(X1), stroke: c.muted, 'stroke-dasharray': '4 3' }, svg);
      var pts = []; for (var x = 0; x <= 100; x++) { pts.push([ax.X(x), ax.Y(F(x))]); if (x < 100) pts.push([ax.X(x + 1), ax.Y(F(x))]); } polyline(gc, pts, { stroke: BLUE, 'stroke-width': 2.2 });
      var cur = 0, path = [[ax.X(0), ax.Y(0)]], it = 0; while (it < 200) { var nx = F(cur); path.push([ax.X(cur), ax.Y(nx)]); path.push([ax.X(nx), ax.Y(nx)]); if (nx === cur) break; cur = nx; it++; }
      polyline(gc, path, { stroke: RED, 'stroke-width': 2 }); if (cur <= X1) el('circle', { cx: ax.X(cur), cy: ax.Y(cur), r: 5, fill: RED }, svg);
      out.innerHTML = 'A hundred people are in a square. Each has a <strong>threshold</strong>: the number of others who must already be rioting before they will join. ' + (mode === 0 ? 'With thresholds 0, 1, 2, … 99, the person with threshold 0 starts, which brings in the one with threshold 1, and so on: <strong>all ' + cur + '</strong> riot.' : mode === 1 ? 'Now change one person’s threshold from 1 to 2. The instigator starts, but nobody else has threshold 1, so the cascade stops at <strong>' + cur + '</strong>. An almost identical crowd behaves completely differently.' : 'With thresholds scattered around 25 (spread ' + sd + '), the cascade stops at <strong>' + cur + '</strong> rioters. Small spreads leave too few instigators; wide ones supply a chain of people to keep it going.') + ' The red staircase follows the cascade: it moves up to the blue curve (how many would join) and across to the diagonal, stopping where the curve first meets the diagonal.' +
        NOTE + 'Granovetter’s threshold model with 100 people; bell-shaped thresholds have mean 25.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: cascades on a network
     ----------------------------------------------------------------------- */
  FIG['fig-nw5-casc'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var phi = 0.18, n = 1000, ZS = [], Y, Pb, z;
    for (z = 1; z <= 12; z += 0.5) ZS.push(z);
    function compute() { Y = []; Pb = []; ZS.forEach(function (zz, q) { var r = rng(100 + q), s = 0, b = 0, R = 12; for (var k = 0; k < R; k++) { var g = quickER(n, zz, r), c = cascadeRun(g, phi, [Math.floor(r() * n)]).cnt / n; s += c; if (c > 0.5) b++; } Y.push(s / R); Pb.push(b / R); }); }
    compute();
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nw5-c-p', label: 'Threshold: share of contacts who must adopt first', min: 0.1, max: 0.3, step: 0.02, value: phi, unit: '', onChange: function (x) { phi = x; compute(); draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'Chance that one adopter triggers a global cascade, against average degree'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 50, R: W - 14, T: 14, B: 210, x0: 0, x1: 12, y0: 0, y1: 1.02, xl: 'average number of contacts z', yl: 'chance of a global cascade', xt: niceTicks(0, 12, 6), yt: [[0, '0'], [0.25, '25%'], [0.5, '50%'], [0.75, '75%'], [1, '100%']] }, W), ax = plotAxes(svg, c, fs, o);
      var lo = null, hi = null; ZS.forEach(function (zz, q) { if (Pb[q] > 0) { if (lo === null) lo = zz; hi = zz; } });
      if (lo !== null) { el('rect', { x: ax.X(lo), y: o.T, width: ax.X(hi) - ax.X(lo), height: o.B - o.T, fill: AMBER, 'fill-opacity': 0.1 }, svg); txt(svg, ax.X((lo + hi) / 2), o.T + 14, 'cascade window', { size: fs(10), fill: AMBER }); }
      polyline(svg, ZS.map(function (zz, q) { return [ax.X(zz), ax.Y(Pb[q])]; }), { stroke: RED, 'stroke-width': 2.4 }); ZS.forEach(function (zz, q) { el('circle', { cx: ax.X(zz), cy: ax.Y(Pb[q]), r: 3, fill: RED }, svg); });
      out.innerHTML = 'Duncan Watts gave everyone in a random network a threshold, here that <strong>' + Math.round(100 * phi) + ' %</strong> of their contacts must adopt (a fashion, a technology, a protest) before they do. One random person adopts. ' + (lo === null ? 'At this threshold no single adopter ever tips the network.' : 'A global cascade, reaching most of the network, happens only for average degrees between about <strong>' + lo + ' and ' + hi + '</strong>.') + ' With too few contacts the network is fragmented and the cascade cannot travel. With too many, each person’s threshold needs many adopters, so one is never enough: the network is stable. Near the upper edge cascades are rare, but when they happen they engulf almost everyone, so a system that has resisted many shocks can suddenly tip.' +
        NOTE + 'Watts’s threshold model on random networks of ' + n + ' people; each point is 12 runs from one random first adopter.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: bistability and hysteresis
     ----------------------------------------------------------------------- */
  FIG['fig-nw5-hyst'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var r = -0.6, x = -1.2, trail = [], RF = 2 / (3 * Math.sqrt(3));
    function settle() { for (var i = 0; i < 4000; i++) x += 0.01 * (r + x - x * x * x); }
    settle(); trail.push([r, x]);
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nw5-h-r', label: 'Slowly changing pressure (for example, nutrient load)', min: -0.8, max: 0.8, step: 0.02, value: r, unit: '', onChange: function (v) { var steps = Math.max(1, Math.round(Math.abs(v - r) / 0.02)), r0 = r; for (var k = 1; k <= steps; k++) { r = r0 + (v - r0) * k / steps; settle(); trail.push([r, x]); } if (trail.length > 400) trail = trail.slice(-400); draw(); } });
    buttons(container, ['Clear trail'], function () { trail = [[r, x]]; draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 260, 'Equilibrium states against pressure, with the system’s path'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 50, R: W - 14, T: 14, B: 220, x0: -0.8, x1: 0.8, y0: -1.6, y1: 1.6, xl: 'pressure', yl: 'state of the system', xt: niceTicks(-0.8, 0.8, 8), yt: [[-1, 'healthy'], [1, 'degraded']] }, W), ax = plotAxes(svg, c, fs, o);
      function branch(a, b, dash, col) { var P = []; for (var k = 0; k <= 200; k++) { var y = a + (b - a) * k / 200, rr = y * y * y - y; if (rr >= -0.8 && rr <= 0.8) P.push([ax.X(rr), ax.Y(y)]); } polyline(svg, P, { stroke: col, 'stroke-width': dash ? 1.6 : 2.6, 'stroke-dasharray': dash ? '5 4' : '' }); }
      branch(-1.6, -1 / Math.sqrt(3), false, BLUE); branch(-1 / Math.sqrt(3), 1 / Math.sqrt(3), true, c.muted); branch(1 / Math.sqrt(3), 1.6, false, RED);
      [[RF, -1 / Math.sqrt(3)], [-RF, 1 / Math.sqrt(3)]].forEach(function (p) { el('circle', { cx: ax.X(p[0]), cy: ax.Y(p[1]), r: 4, fill: 'none', stroke: AMBER, 'stroke-width': 2 }, svg); });
      polyline(svg, trail.map(function (p) { return [ax.X(p[0]), ax.Y(p[1])]; }), { stroke: AMBER, 'stroke-width': 2, 'stroke-opacity': 0.8 });
      el('circle', { cx: ax.X(r), cy: ax.Y(x), r: 7, fill: x < 0 ? BLUE : RED, stroke: c.surface, 'stroke-width': 2 }, svg);
      var two = r > -RF && r < RF;
      out.innerHTML = 'Some systems, such as a clear lake receiving nutrients, have two stable states for the same conditions: <strong>bistability</strong>. The solid curves are stable states (blue healthy, red degraded); the dashed middle branch is unstable, a watershed between them. The system (the dot) is now ' + (x < 0 ? '<strong>healthy</strong>' : '<strong>degraded</strong>') + ' at pressure ' + num(r, 2) + (two ? ', where both states are possible.' : ', where only one state exists.') + ' Raise the pressure slowly: the state hardly changes until the healthy branch ends at the <strong>tipping point</strong> (orange circle, pressure ' + num(RF, 2) + '), then it jumps. Now lower the pressure back: the system does not return until the pressure falls to ' + num(-RF, 2) + '. This <strong>hysteresis</strong> makes recovery much harder than prevention.' +
        NOTE + 'Model dx/dt = pressure + x − x³; the orange trail shows the path taken as the slider moves.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: early warning signals
     ----------------------------------------------------------------------- */
  FIG['fig-nw5-warn'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var seed = 1, data, RF = 2 / (3 * Math.sqrt(3));
    function sim() { var r = rng(seed * 977 + 5); for (var w = 0; w < 10; w++) r(); var N = 3000, x = -1.33, X = [], Rr = [], dt = 0.05, sig = 0.12; for (var i = 0; i < N; i++) { var p = -0.8 + (RF + 0.05 + 0.8) * i / N; x += dt * (p + x - x * x * x) + sig * Math.sqrt(dt) * gauss(r); X.push(x); Rr.push(p); }
      var tip = X.findIndex(function (v) { return v > 0; }), win = 300, AC = [], VA = [];
      for (i = win; i < (tip > 0 ? tip : N); i += 20) { var s = X.slice(i - win, i), m = s.reduce(function (a, b) { return a + b; }, 0) / win, v = 0, cv = 0; for (var j = 0; j < win; j++) { v += (s[j] - m) * (s[j] - m); if (j) cv += (s[j] - m) * (s[j - 1] - m); } AC.push([i, cv / v]); VA.push([i, v / win]); }
      data = { X: X, R: Rr, tip: tip, AC: AC, VA: VA, N: N }; }
    sim();
    var w1 = div('', container), w2 = div('', container);
    buttons(container, ['New noise'], function () { seed++; sim(); draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(w1, container, 170, 'A noisy system approaching a tipping point'), svg = A.svg, fs = A.fs, W = A.W, d = data;
      var o = wide({ L: 50, R: W - 14, T: 10, B: 135, x0: 0, x1: d.N, y0: -1.8, y1: 1.8, xl: 'time', yl: 'state', xt: [[0, '']], yt: [[-1, 'healthy'], [1, 'degraded']] }, W), ax = plotAxes(svg, c, fs, o);
      polyline(svg, d.X.filter(function (v, i) { return i % 3 === 0; }).map(function (v, i) { return [ax.X(i * 3), ax.Y(v)]; }), { stroke: BLUE, 'stroke-width': 1.2 });
      if (d.tip > 0) { el('line', { x1: ax.X(d.tip), y1: o.T, x2: ax.X(d.tip), y2: o.B, stroke: RED, 'stroke-dasharray': '4 3' }, svg); txt(svg, ax.X(d.tip) - 4, o.T + 12, 'tips', { anchor: 'end', size: fs(10), fill: RED }); }
      var B = newSVG(w2, container, 160, 'Rolling lag-one autocorrelation rising before the tipping point'), s2 = B.svg, W2 = B.W, f2 = B.fs, a0 = Math.min.apply(null, d.AC.map(function (p) { return p[1]; }));
      var o2 = wide({ L: 50, R: W2 - 14, T: 10, B: 125, x0: 0, x1: d.N, y0: Math.floor(a0 * 20) / 20, y1: 1, xl: 'time', yl: 'memory', xt: [[0, '']], yt: niceTicks(Math.floor(a0 * 20) / 20, 1, 3) }, W2), ax2 = plotAxes(s2, c, f2, o2);
      polyline(s2, d.AC.map(function (p) { return [ax2.X(p[0]), ax2.Y(p[1])]; }), { stroke: PURPLE, 'stroke-width': 2.2 });
      var a1 = d.AC[0][1], a2 = d.AC[d.AC.length - 1][1], v1 = d.VA[0][1], v2 = d.VA[d.VA.length - 1][1];
      out.innerHTML = 'Can a tipping point be seen coming? Here the pressure rises steadily and random shocks keep jostling the system. Long before it tips (red line), it changes character: as the healthy state’s valley becomes shallower, the system recovers more slowly from each shock, so it “remembers” its recent past. The lag-one autocorrelation in a moving window (lower plot) rises from <strong>' + num(a1, 2) + '</strong> to <strong>' + num(a2, 2) + '</strong>, and the variance grows ' + num(v2 / v1, 1) + '-fold. This <strong>critical slowing down</strong> has been seen before shifts in lakes and in laboratory populations, though noise can also tip a system early, with little warning.' +
        NOTE + 'Simulated model dx = (p + x − x³) dt + noise, with p rising to just past the tipping point; window of 300 steps.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-nw5'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'In Granovetter’s model, a person’s threshold is…', options: ['How many others must join before they do', 'Their age', 'Their number of friends', 'Their location'], answer: 0, explanation: 'Joining depends on others.' },
      { question: 'Changing one person’s threshold from 1 to 2 in the 0–99 crowd…', options: ['Stops the riot at one person', 'Has no effect', 'Doubles the riot', 'Starts two riots'], answer: 0, explanation: 'The chain breaks.' },
      { question: 'In Watts’s model, global cascades happen…', options: ['Only within a window of average degree', 'For any network', 'Only in dense networks', 'Never'], answer: 0, explanation: 'The cascade window.' },
      { question: 'Why do very dense networks resist cascades?', options: ['Each person needs many adopting contacts', 'They are disconnected', 'Nobody has thresholds', 'They have no hubs'], answer: 0, explanation: 'One adopter is a small share.' },
      { question: 'A complex contagion needs…', options: ['Several contacts to adopt', 'One contact', 'No contacts', 'A vaccine'], answer: 0, explanation: 'Centola and Macy.' },
      { question: 'Complex contagions spread best through…', options: ['Clustered networks', 'Random long ties', 'Isolated nodes', 'Stars'], answer: 0, explanation: 'Reinforcement from several neighbours.' },
      { question: 'Bistability means…', options: ['Two stable states for the same conditions', 'Two systems', 'Instability', 'Oscillation'], answer: 0, explanation: 'Like a clear or murky lake.' },
      { question: 'Hysteresis means…', options: ['Returning needs conditions to go back further', 'Instant recovery', 'No change', 'Random jumps only'], answer: 0, explanation: 'The path depends on history.' },
      { question: 'Critical slowing down shows up as…', options: ['Rising autocorrelation and variance', 'Falling noise', 'Faster recovery', 'A sudden drop in variance'], answer: 0, explanation: 'Slower recovery from shocks.' },
      { question: 'Centola’s 2018 experiment found conventions overturned by a committed minority of about…', options: ['25 %', '1 %', '75 %', '99 %'], answer: 0, explanation: 'A tipping point in social convention.' }
    ]);
  };
})();
