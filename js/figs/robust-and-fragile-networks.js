/* ==========================================================================
   RNLearn — Networks and Complex Systems | Robust and Fragile Networks, Part 8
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
  var SER_PART = 8;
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
    { name: 'Designing for failure', color: '#b45309' },
    { name: 'Network robustness', color: '#2563eb' },
    { name: 'Systemic risk', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1964', icon: '📡', era: 0, sec: 3, title: 'Distributed networks', text: 'Paul Baran designs communication networks that survive the loss of many nodes.' },
    { year: '1995', icon: '📏', era: 1, sec: 4, title: 'A criterion for a giant piece', text: 'Michael Molloy and Bruce Reed find when random networks with given degrees hold together.' },
    { year: '2000', icon: '🎯', era: 1, sec: 3, title: 'Error and attack', text: 'Réka Albert, Hawoong Jeong and Albert-László Barabási show that hub networks shrug off failures but fall to attacks.' },
    { year: '2000', icon: '🌐', era: 1, sec: 4, title: 'Internet resilience', text: 'Reuven Cohen, Shlomo Havlin and colleagues treat random breakdowns as percolation.' },
    { year: '2002', icon: '⚡', era: 1, sec: 5, title: 'Cascading overloads', text: 'Adilson Motter and Ying-Cheng Lai show that removing one key node can trigger a cascade of overloads.' },
    { year: '2003', icon: '💡', era: 2, sec: 6, title: 'Great blackouts', text: 'Blackouts in North America and Italy leave tens of millions without power.' },
    { year: '2010', icon: '🔗', era: 2, sec: 7, title: 'Interdependent networks', text: 'Sergey Buldyrev and colleagues show that coupled networks can collapse abruptly.' },
    { year: '2011', icon: '🏦', era: 2, sec: 8, title: 'Banking ecosystems', text: 'Andrew Haldane and Robert May apply ecological ideas of stability to banks.' }
  ];
  FIG['fig-nw8-timeline'] = function (figEl) {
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

  function fastBA8(n, m, seed) { var r = rng(seed), g = G0(n), T = [], i, j; for (i = 0; i <= m; i++) for (j = i + 1; j <= m; j++) { addE(g, i, j); T.push(i, j); }
    for (var v = m + 1; v < n; v++) { var c = 0; while (c < m) { var u = T[Math.floor(r() * T.length)]; if (addE(g, v, u)) { c++; T.push(v, u); } } } return g; }
  function quickER8(n, z, r) { var g = G0(n), m = Math.round(z * n / 2), c = 0; while (c < m) { if (addE(g, Math.floor(r() * n), Math.floor(r() * n))) c++; } return g; }
  function giantShare(g, alive) { var cc = components(g, alive); return cc.sizes.length ? Math.max.apply(null, cc.sizes) / g.n : 0; }
  function removalOrder(g, attack, r) { var ord = []; for (var i = 0; i < g.n; i++) ord.push(i); if (attack) ord.sort(function (a, b) { return g.adj[b].length - g.adj[a].length; }); else for (i = g.n - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = ord[i]; ord[i] = ord[j]; ord[j] = t; } return ord; }

  /* -----------------------------------------------------------------------
     Figure: error and attack tolerance
     ----------------------------------------------------------------------- */
  FIG['fig-nw8-attack'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var f = 0.05, mode = 0, n = 2000, FS = [], CUR = [], q;
    for (q = 0; q <= 47; q++) FS.push(q * 0.02);
    var GS = [quickER8(n, 4, rng(5)), fastBA8(n, 2, 5)];
    [0, 1].forEach(function (gi) { [0, 1].forEach(function (att) { var ord = removalOrder(GS[gi], att, rng(9)), ys = []; FS.forEach(function (fr) { var alive = new Array(n).fill(true), m = Math.round(fr * n); for (var k = 0; k < m; k++) alive[ord[k]] = false; ys.push(giantShare(GS[gi], alive)); }); CUR.push({ gi: gi, att: att, ys: ys }); }); });
    var gs = fastBA8(120, 2, 3), P = layout(gs, rng(2), 300);
    var w1 = div('', container);
    var act = buttons(container, ['Random failures', 'Targeted attack on hubs'], function (q2) { mode = q2; act(q2); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nw8-a-f', label: 'Share of nodes removed', min: 0, max: 0.9, step: 0.02, value: f, unit: '', onChange: function (x) { f = x; draw(); } });
    var out = readout(container);
    act(0);
    function draw() {
      var c = C(), A = newSVG(w1, container, 250, 'A network with hubs after removing nodes, and the size of the largest connected piece against the share removed'), svg = A.svg, fs = A.fs, W = A.W, sz = Math.min(236, W * 0.4), Fr = { X: function (x) { return 6 + x * sz; }, Y: function (y) { return 6 + (1 - y) * sz; } };
      var ord = removalOrder(gs, mode, rng(4)), alive = new Array(gs.n).fill(true), m = Math.round(f * gs.n), k; for (k = 0; k < m; k++) alive[ord[k]] = false;
      var cc = components(gs, alive), big = 0, bi = -1; cc.sizes.forEach(function (s, i) { if (s > big) { big = s; bi = i; } });
      drawGraph(svg, gs, P, Fr, { rad: function (i) { return 2.5 + 1.3 * Math.sqrt(gs.adj[i].length); }, col: function (i) { return !alive[i] ? 'none' : cc.id[i] === bi ? BLUE : AMBER; }, stroke: c.surface, ecol: c.muted, hi: function (a, b) { return (!alive[a] || !alive[b]) ? 'transparent' : null; } });
      var o = { L: sz + 64, R: W - 14, T: 14, B: 205, x0: 0, x1: 0.94, y0: 0, y1: 1, xl: 'share of nodes removed', yl: 'largest piece (share)', xt: niceTicks(0, 0.9, 5), yt: niceTicks(0, 1, 4) }, ax = plotAxes(svg, c, fs, o);
      CUR.forEach(function (cu) { var col = cu.gi ? RED : BLUE, on = cu.att === mode; polyline(svg, FS.map(function (x, i) { return [ax.X(x), ax.Y(cu.ys[i])]; }), { stroke: col, 'stroke-width': on ? 2.6 : 1.2, 'stroke-dasharray': cu.att ? '6 3' : '', 'stroke-opacity': on ? 1 : 0.35 }); });
      el('line', { x1: ax.X(f), y1: o.T, x2: ax.X(f), y2: o.B, stroke: c.ink2, 'stroke-dasharray': '3 3' }, svg);
      vleg(svg, [[BLUE, 'random network'], [RED, 'network with hubs']], o.R - 130, o.T + 10, fs, c.ink2);
      var i0 = Math.round(f / 0.02), get = function (gi, att) { return CUR.filter(function (cu) { return cu.gi === gi && cu.att === att; })[0].ys[i0]; };
      out.innerHTML = (mode ? 'An attacker removes the <strong>best-connected nodes first</strong>.' : 'Nodes fail <strong>at random</strong>.') + ' With ' + Math.round(100 * f) + ' % of nodes removed, the largest connected piece holds <strong>' + Math.round(100 * get(1, mode)) + ' %</strong> of the network with hubs and ' + Math.round(100 * get(0, mode)) + ' % of the random network (solid curves: random failures; dashed: attacks). ' + (mode ? 'The hub network, so tough against accidents, is its own weak point: removing a few hubs shatters it, faster than the random network.' : 'Random failures mostly hit poorly connected nodes, so both networks decline gracefully and fall apart only after about three-quarters of nodes are gone. (In networks with even heavier-tailed degrees than this model, the threshold moves towards 100 %.) Now compare a targeted attack.') + ' In the small network on the left, blue nodes are still in the largest piece and orange ones are cut off.' +
        NOTE + 'Random (Erdős–Rényi) and preferential-attachment networks of ' + n + ' nodes with 4 links per node on average; drawing: 120 nodes.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* betweenness (Brandes) on alive nodes */
  function betweenness(g, alive) { var n = g.n, B = new Float64Array(n), S, P, sig, d, del, s, i;
    for (s = 0; s < n; s++) { if (!alive[s]) continue; S = []; P = []; for (i = 0; i < n; i++) P.push([]); sig = new Float64Array(n); d = new Int32Array(n).fill(-1); sig[s] = 1; d[s] = 0; var Q = [s];
      for (var h = 0; h < Q.length; h++) { var v = Q[h]; S.push(v); var A = g.adj[v]; for (var k = 0; k < A.length; k++) { var w = A[k]; if (!alive[w]) continue; if (d[w] < 0) { Q.push(w); d[w] = d[v] + 1; } if (d[w] === d[v] + 1) { sig[w] += sig[v]; P[w].push(v); } } }
      del = new Float64Array(n); while (S.length) { var w2 = S.pop(); P[w2].forEach(function (v2) { del[v2] += sig[v2] / sig[w2] * (1 + del[w2]); }); if (w2 !== s) B[w2] += del[w2]; } } return B; }

  /* -----------------------------------------------------------------------
     Figure: cascading overloads
     ----------------------------------------------------------------------- */
  FIG['fig-nw8-casc'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var n = 150, g = fastBA8(n, 2, 11), P = layout(g, rng(6), 300), alive0 = new Array(n).fill(true), L0 = betweenness(g, alive0), top = 0, i, AL = [0.05, 0.1, 0.2, 0.3, 0.5, 0.75, 1, 1.5], curve, alpha = 0.3;
    for (i = 1; i < n; i++) if (L0[i] > L0[top]) top = i;
    function cascade(a) { var alive = alive0.slice(), cap = L0.map(function (l) { return (1 + a) * l + 1e-9; }), rounds = 0; alive[top] = false; var changed = true;
      while (changed && rounds < 20) { changed = false; var L = betweenness(g, alive); for (var j = 0; j < n; j++) if (alive[j] && L[j] > cap[j]) { alive[j] = false; changed = true; } rounds++; }
      return { alive: alive, G: giantShare(g, alive), rounds: rounds }; }
    curve = AL.map(function (a) { return cascade(a).G; });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nw8-c-a', label: 'Spare capacity (tolerance)', min: 0.05, max: 1.5, step: 0.05, value: alpha, unit: '', onChange: function (x) { alpha = x; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), R = cascade(alpha), A = newSVG(svgWrap, container, 250, 'A network after a cascade of overloads, and the surviving share against spare capacity'), svg = A.svg, fs = A.fs, W = A.W, sz = Math.min(236, W * 0.4), Fr = { X: function (x) { return 6 + x * sz; }, Y: function (y) { return 6 + (1 - y) * sz; } };
      var failed = R.alive.filter(function (a) { return !a; }).length;
      drawGraph(svg, g, P, Fr, { rad: function (j) { return j === top ? 7 : 2.5 + 1.2 * Math.sqrt(g.adj[j].length); }, col: function (j) { return j === top ? c.ink : R.alive[j] ? BLUE : RED; }, ecol: c.muted, hi: function (a, b) { return (!R.alive[a] || !R.alive[b]) ? 'transparent' : null; } });
      var o = { L: sz + 64, R: W - 14, T: 14, B: 205, x0: 0, x1: 1.5, y0: 0, y1: 1, xl: 'spare capacity α', yl: 'largest piece left', xt: niceTicks(0, 1.5, 3), yt: niceTicks(0, 1, 4) }, ax = plotAxes(svg, c, fs, o);
      polyline(svg, AL.map(function (a, k) { return [ax.X(a), ax.Y(curve[k])]; }), { stroke: PURPLE, 'stroke-width': 2.4 }); AL.forEach(function (a, k) { el('circle', { cx: ax.X(a), cy: ax.Y(curve[k]), r: 3, fill: PURPLE }, svg); });
      el('circle', { cx: ax.X(alpha), cy: ax.Y(R.G), r: 6, fill: 'none', stroke: c.ink, 'stroke-width': 2 }, svg);
      out.innerHTML = 'In power grids and the internet, nodes carry load, here the number of shortest paths through each node, and each can handle its normal load plus a margin α. Remove the busiest node (black): its traffic is rerouted, other nodes may exceed their capacity and fail, rerouting more, and so on. With a margin of <strong>' + Math.round(100 * alpha) + ' %</strong>, the cascade ran for ' + R.rounds + ' rounds and brought down <strong>' + failed + '</strong> of ' + n + ' nodes (red), leaving a largest piece of ' + Math.round(100 * R.G) + ' %. A single failure can cascade through a network whose every part was individually sound, unless there is enough spare capacity, which costs money.' +
        NOTE + 'Motter–Lai overload model on a 150-node preferential-attachment network; load is shortest-path betweenness; one small network, so the curve is bumpy.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: interdependent networks
     ----------------------------------------------------------------------- */
  FIG['fig-nw8-inter'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var n = 3000, z = 4, PS = [], single = [], coupled = [], q, keep = 0.7;
    for (q = 0; q <= 30; q++) PS.push(0.4 + q * 0.02);
    var r = rng(8), GA = quickER8(n, z, r), GB = quickER8(n, z, r), U = []; for (q = 0; q < n; q++) U.push(r());
    function giantMask(g, alive) { var cc = components(g, alive), big = -1, bs = 0; cc.sizes.forEach(function (s, i) { if (s > bs) { bs = s; big = i; } }); return g.adj.map(function (a, i) { return alive[i] && cc.id[i] === big; }); }
    PS.forEach(function (p) { var alive = U.map(function (u) { return u < p; }), a1 = giantMask(GA, alive); single.push(a1.filter(Boolean).length / n);
      var A = alive.slice(), prev = -1, it = 0; while (it < 100) { A = giantMask(GA, A); A = giantMask(GB, A); var cnt = A.filter(Boolean).length; if (cnt === prev) break; prev = cnt; it++; } coupled.push(prev / n); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nw8-i-p', label: 'Share of nodes that survive the initial damage', min: 0.4, max: 1, step: 0.02, value: keep, unit: '', onChange: function (x) { keep = x; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'Surviving share against initial damage for a single network and two interdependent networks'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 50, R: W - 14, T: 14, B: 210, x0: 0.4, x1: 1, y0: 0, y1: 1, xl: 'share surviving the initial damage', yl: 'share still working', xt: niceTicks(0.4, 1, 6), yt: niceTicks(0, 1, 4) }, W), ax = plotAxes(svg, c, fs, o);
      polyline(svg, PS.map(function (p, k) { return [ax.X(p), ax.Y(single[k])]; }), { stroke: BLUE, 'stroke-width': 2.4 }); polyline(svg, PS.map(function (p, k) { return [ax.X(p), ax.Y(coupled[k])]; }), { stroke: RED, 'stroke-width': 2.4 });
      el('line', { x1: ax.X(keep), y1: o.T, x2: ax.X(keep), y2: o.B, stroke: c.ink2, 'stroke-dasharray': '3 3' }, svg);
      vleg(svg, [[BLUE, 'one network on its own'], [RED, 'two interdependent networks']], o.L + 12, o.T + 10, fs, c.ink2);
      var k = Math.round((keep - 0.4) / 0.02), pc = null; for (var j = 1; j < PS.length; j++) if (coupled[j] > 0.05 && coupled[j - 1] <= 0.05) pc = PS[j];
      out.innerHTML = 'Power stations need communication to be controlled; communication nodes need power. Buldyrev and colleagues coupled two random networks so that each node in one depends on a partner in the other. Initial damage knocks out ' + Math.round(100 * (1 - keep)) + ' % of nodes in the first network. On its own, that network would keep <strong>' + Math.round(100 * single[k]) + ' %</strong> working. Coupled, every failure removes its partner, which fragments the other network, which removes more partners: the pair keeps only <strong>' + Math.round(100 * coupled[k]) + ' %</strong>. ' + (pc ? 'Instead of the gentle decline of a single network, the coupled system <strong>collapses abruptly</strong> once fewer than about ' + Math.round(100 * pc) + ' % of nodes survive the initial damage.' : '') +
        NOTE + 'Two random networks of ' + n + ' nodes with 4 links per node on average, with one-to-one dependencies between them.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: designs compared
     ----------------------------------------------------------------------- */
  FIG['fig-nw8-design'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var n = 100, f = 0.1, D = [], r0 = rng(3), i;
    var star = G0(n); for (i = 1; i < n; i++) addE(star, 0, i);
    var tree = G0(n); for (i = 1; i < n; i++) addE(tree, i, Math.floor((i - 1) / 2));
    var ring = ringLattice(n, 4), mesh = G0(n), S = 10; for (i = 0; i < n; i++) { if (i % S < S - 1) addE(mesh, i, i + 1); if (i + S < n) addE(mesh, i, i + S); }
    D = [['Star (one hub)', star], ['Tree', tree], ['Ring of neighbours', ring], ['Grid mesh', mesh], ['Random network', quickER8(n, 4, r0)], ['Network with hubs', fastBA8(n, 2, 3)]];
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nw8-d-f', label: 'Share of nodes removed', min: 0.02, max: 0.3, step: 0.02, value: f, unit: '', onChange: function (x) { f = x; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 290, 'Share still connected after random failures and targeted attacks for six designs'), svg = A.svg, fs = A.fs, W = A.W, m = Math.round(f * n);
      var R = D.map(function (d) { var g = d[1], rs = 0, rr = rng(7); for (var t = 0; t < 20; t++) { var ord = removalOrder(g, false, rr), al = new Array(n).fill(true); for (var k = 0; k < m; k++) al[ord[k]] = false; rs += giantShare(g, al); } var oa = removalOrder(g, true), aa = new Array(n).fill(true); for (k = 0; k < m; k++) aa[oa[k]] = false; return [rs / 20, giantShare(g, aa), nEdges(g)]; });
      var o = wide({ L: 150, R: W - 40, T: 16, B: 256, x0: 0, x1: 1, y0: 0, y1: 6.8, xl: 'share still in the largest connected piece', yl: '', xt: [[0, '0'], [0.25, '25%'], [0.5, '50%'], [0.75, '75%'], [1, '100%']], yt: [[0, '']] }, W, 600, 140), ax = plotAxes(svg, c, fs, o);
      R.forEach(function (v, q) { var y = ax.Y(5.5 - q), h = (ax.Y(0) - ax.Y(1)) * 0.32; el('rect', { x: ax.X(0), y: y - h - 1, width: ax.X(v[0]) - ax.X(0), height: h, fill: BLUE, 'fill-opacity': 0.75 }, svg); el('rect', { x: ax.X(0), y: y + 1, width: Math.max(1, ax.X(v[1]) - ax.X(0)), height: h, fill: RED, 'fill-opacity': 0.75 }, svg); txt(svg, ax.X(0) - 8, y + 4, D[q][0], { anchor: 'end', size: fs(10), fill: c.ink2 }); txt(svg, ax.X(v[0]) + 4, y - 3, Math.round(100 * v[0]) + '%', { anchor: 'start', size: fs(9), fill: c.ink2 }); txt(svg, ax.X(v[1]) + 4, y + h - 1, Math.round(100 * v[1]) + '%', { anchor: 'start', size: fs(9), fill: c.ink2 }); });
      vleg(svg, [[BLUE, 'random failures'], [RED, 'attack on best-connected']], ax.X(0.5), ax.Y(6.7), fs, c.ink2);
      out.innerHTML = 'Six ways to connect 100 nodes, losing ' + Math.round(100 * f) + ' % of them either at random (blue, averaged over 20 tries) or by an attacker who removes the best-connected first (red). The <strong>star</strong> survives random failures well but is destroyed by losing its hub; the <strong>tree</strong>, with no spare paths, splinters either way. Designs with redundant paths, the <strong>ring</strong> and especially the <strong>grid mesh</strong> and <strong>random network</strong>, degrade gracefully, at the price of more links (' + R[3][2] + ' and ' + R[4][2] + ' against ' + R[1][2] + ' for the tree). Paul Baran’s 1964 argument for distributed communication networks was exactly this.' +
        NOTE + 'Synthetic networks of 100 nodes; ring nodes have 4 neighbours; mesh is a 10 × 10 grid; random and hub networks average 4 links per node.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-nw8'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Networks with hubs are robust to…', options: ['Random failures', 'Targeted attacks on hubs', 'Both equally', 'Neither'], answer: 0, explanation: 'Most random failures hit minor nodes.' },
      { question: 'Networks with hubs are fragile to…', options: ['Targeted attacks on hubs', 'Random failures', 'Adding links', 'Nothing'], answer: 0, explanation: 'Albert, Jeong and Barabási, 2000.' },
      { question: 'The giant component is…', options: ['A connected piece holding a large share of nodes', 'The biggest node', 'A hub', 'A cycle'], answer: 0, explanation: 'It disappears at a threshold.' },
      { question: 'Removing nodes at random and watching the giant component is a kind of…', options: ['Percolation', 'Synchronisation', 'Sorting', 'Diffusion'], answer: 0, explanation: 'Site percolation.' },
      { question: 'In a cascading overload, the first failure…', options: ['Shifts load to other nodes, which may fail', 'Has no effect', 'Repairs itself', 'Only affects its neighbours'], answer: 0, explanation: 'Motter and Lai, 2002.' },
      { question: 'More spare capacity…', options: ['Limits cascades', 'Causes cascades', 'Has no effect', 'Removes hubs'], answer: 0, explanation: 'At a cost.' },
      { question: 'Interdependent networks tend to collapse…', options: ['Abruptly', 'Gradually', 'Never', 'Only at random'], answer: 0, explanation: 'Buldyrev et al., 2010.' },
      { question: 'Which design splinters most easily under random failures?', options: ['A tree', 'A grid mesh', 'A random network', 'A ring'], answer: 0, explanation: 'No redundant paths.' },
      { question: 'Paul Baran argued for…', options: ['Distributed networks with redundant paths', 'Central hubs', 'Single cables', 'Star networks'], answer: 0, explanation: 'To survive attacks.' },
      { question: 'Haldane and May compared banks to…', options: ['Ecosystems', 'Clocks', 'Sandpiles', 'Fireflies'], answer: 0, explanation: 'Systemic risk.' }
    ]);
  };
})();
