/* ==========================================================================
   RNLearn — Networks and Complex Systems | Synchronisation, Part 6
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
  var SER_PART = 6;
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
    { name: 'Observations', color: '#b45309' },
    { name: 'Theory', color: '#0d9488' },
    { name: 'Sync in the world', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1665', icon: '🕰️', era: 0, sec: 3, title: 'Huygens’s clocks', text: 'Christiaan Huygens notices that two pendulum clocks hanging from one beam swing in step.' },
    { year: '1967', icon: '🌀', era: 1, sec: 4, title: 'Winfree’s oscillators', text: 'Arthur Winfree shows that a population of oscillators can suddenly synchronise as coupling grows.' },
    { year: '1975', icon: '📐', era: 1, sec: 4, title: 'The Kuramoto model', text: 'Yoshiki Kuramoto finds an exactly solvable model of the onset of synchrony.' },
    { year: '1988', icon: '✨', era: 0, sec: 6, title: 'Firefly flashing', text: 'John Buck reviews fireflies that flash in unison across whole trees.' },
    { year: '1990', icon: '⚡', era: 1, sec: 6, title: 'Pulse coupling', text: 'Renato Mirollo and Steven Strogatz prove that pulse-coupled oscillators almost always synchronise.' },
    { year: '2000', icon: '👏', era: 2, sec: 7, title: 'Clapping in time', text: 'Zoltán Néda and colleagues study how theatre audiences fall into synchronised applause.' },
    { year: '2000', icon: '🌉', era: 2, sec: 7, title: 'A wobbly bridge', text: 'London’s Millennium Bridge sways as walkers fall into step with it, and is closed for repairs.' },
    { year: '2012', icon: '🔌', era: 2, sec: 8, title: 'Power grids', text: 'Martin Rohden and colleagues study how decentralised power grids keep their generators in step.' }
  ];
  FIG['fig-nw6-timeline'] = function (figEl) {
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
     Figure: two coupled oscillators
     ----------------------------------------------------------------------- */
  FIG['fig-nw6-pair'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var dw = 0.3, K = 0.2;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nw6-p-d', label: 'Difference in natural frequency', min: 0, max: 1, step: 0.05, value: dw, unit: '', onChange: function (x) { dw = x; draw(); } });
    FIG.slider(ctr, { id: 'nw6-p-k', label: 'Coupling strength K', min: 0, max: 0.6, step: 0.02, value: K, unit: '', onChange: function (x) { K = x; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'Two oscillators and the phase difference between them over time'), svg = A.svg, fs = A.fs, W = A.W, T = 80, dt = 0.02, a = 0, b = 2.5, w1 = 1 + dw / 2, w2 = 1 - dw / 2, S = [], i;
      for (i = 0; i * dt <= T; i++) { if (i % 5 === 0) S.push([i * dt, Math.sin(a), Math.sin(b), Math.atan2(Math.sin(a - b), Math.cos(a - b))]); var da = w1 + K * Math.sin(b - a), db = w2 + K * Math.sin(a - b); a += da * dt; b += db * dt; }
      var o = wide({ L: 50, R: W - 14, T: 10, B: 100, x0: 0, x1: T, y0: -1.2, y1: 1.2, xl: '', yl: 'swing', xt: [[0, '']], yt: [[-1, '−1'], [0, '0'], [1, '1']] }, W), ax = plotAxes(svg, c, fs, o);
      polyline(svg, S.map(function (p) { return [ax.X(p[0]), ax.Y(p[1])]; }), { stroke: BLUE, 'stroke-width': 1.6 }); polyline(svg, S.map(function (p) { return [ax.X(p[0]), ax.Y(p[2])]; }), { stroke: RED, 'stroke-width': 1.6 });
      var o2 = wide({ L: 50, R: W - 14, T: 125, B: 220, x0: 0, x1: T, y0: -3.3, y1: 3.3, xl: 'time', yl: 'phase gap', xt: niceTicks(0, T, 8), yt: [[-Math.PI, '−π'], [0, '0'], [Math.PI, 'π']] }, W), ax2 = plotAxes(svg, c, fs, o2), seg = [];
      S.forEach(function (p, k) { if (k && Math.abs(p[3] - S[k - 1][3]) > 3) { polyline(svg, seg, { stroke: PURPLE, 'stroke-width': 2 }); seg = []; } seg.push([ax2.X(p[0]), ax2.Y(p[3])]); }); polyline(svg, seg, { stroke: PURPLE, 'stroke-width': 2 });
      var lock = dw <= 2 * K + 1e-9, gap = lock ? Math.asin(Math.min(1, dw / (2 * K || 1))) : 0;
      out.innerHTML = 'Two oscillators, such as metronomes on a shared board, tick at slightly different natural rates. Each nudges the other towards its own phase with strength K. The phase gap (purple) obeys a simple rule: it changes at the frequency difference minus 2K times the sine of the gap. ' + (lock ? 'Here the difference, ' + num(dw, 2) + ', is no more than 2K = ' + num(2 * K, 2) + ', so the gap settles at a fixed value, <strong>' + num(gap, 2) + ' radians</strong>: the two are <strong>phase-locked</strong> and tick at a shared rate.' : 'Here the difference, ' + num(dw, 2) + ', exceeds 2K = ' + num(2 * K, 2) + ': the faster one keeps slipping a whole cycle ahead, though it lingers near alignment each time. They are <strong>not locked</strong>.') +
        NOTE + 'Two Kuramoto oscillators with natural frequencies 1 ± ' + num(dw / 2, 3) + ' (blue, red).</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Kuramoto mean-field simulation */
  function kura(N, K, T, seed, keep) { var r = rng(seed), w = [], th = [], i; for (i = 0; i < N; i++) { w.push(gauss(r)); th.push(2 * Math.PI * r()); } var dt = 0.05, R = [], steps = Math.round(T / dt);
    for (var s = 0; s <= steps; s++) { var cx = 0, cy = 0; for (i = 0; i < N; i++) { cx += Math.cos(th[i]); cy += Math.sin(th[i]); } cx /= N; cy /= N; var rr = Math.sqrt(cx * cx + cy * cy), psi = Math.atan2(cy, cx); if (keep && s % 4 === 0) R.push([s * dt, rr]);
      for (i = 0; i < N; i++) th[i] += dt * (w[i] + K * rr * Math.sin(psi - th[i])); } return { th: th, w: w, R: R }; }

  /* -----------------------------------------------------------------------
     Figure: the Kuramoto model
     ----------------------------------------------------------------------- */
  FIG['fig-nw6-kura'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var K = 2.2, N = 150, KS = [], RK = [], q;
    for (q = 0; q <= 16; q++) KS.push(q * 0.25);
    KS.forEach(function (k) { var s = kura(200, k, 80, 4, true), tail = s.R.slice(-100), m = 0; tail.forEach(function (p) { m += p[1]; }); RK.push(m / tail.length); });
    var w1 = div('', container), w2 = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nw6-k-k', label: 'Coupling strength K', min: 0, max: 4, step: 0.1, value: K, unit: '', onChange: function (x) { K = x; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), s = kura(N, K, 60, 7, true), A = newSVG(w1, container, 220, 'Oscillators as dots on a circle, and the order parameter over time'), svg = A.svg, fs = A.fs, W = A.W, R = Math.min(90, W * 0.18), cx = Math.min(W * 0.22, 130), cy = 110;
      el('circle', { cx: cx, cy: cy, r: R, fill: 'none', stroke: c.border, 'stroke-width': 2 }, svg);
      s.th.forEach(function (t, i) { el('circle', { cx: cx + R * Math.cos(t), cy: cy - R * Math.sin(t), r: 3.5, fill: 'hsl(' + Math.round(200 + 60 * Math.max(-2, Math.min(2, s.w[i]))) + ',70%,50%)', 'fill-opacity': 0.8 }, svg); });
      var rr = s.R[s.R.length - 1][1], ang = Math.atan2(s.th.reduce(function (a, t) { return a + Math.sin(t); }, 0), s.th.reduce(function (a, t) { return a + Math.cos(t); }, 0));
      arrow(svg, cx, cy, cx + R * rr * Math.cos(ang), cy - R * rr * Math.sin(ang), RED, 2.6);
      var o = { L: cx + R + 50, R: W - 14, T: 14, B: 180, x0: 0, x1: 60, y0: 0, y1: 1, xl: 'time', yl: 'order r', xt: niceTicks(0, 60, 4), yt: niceTicks(0, 1, 4) }, ax = plotAxes(svg, c, fs, o);
      polyline(svg, s.R.map(function (p) { return [ax.X(p[0]), ax.Y(p[1])]; }), { stroke: RED, 'stroke-width': 2 });
      var B = newSVG(w2, container, 190, 'Long-run order parameter against coupling strength'), s2 = B.svg, f2 = B.fs, W2 = B.W, Kc = 2 * Math.sqrt(2 * Math.PI) / Math.PI;
      var o2 = wide({ L: 50, R: W2 - 14, T: 10, B: 150, x0: 0, x1: 4, y0: 0, y1: 1, xl: 'coupling strength K', yl: 'long-run r', xt: niceTicks(0, 4, 8), yt: niceTicks(0, 1, 4) }, W2), ax2 = plotAxes(s2, c, f2, o2);
      el('line', { x1: ax2.X(Kc), y1: o2.T, x2: ax2.X(Kc), y2: o2.B, stroke: AMBER, 'stroke-dasharray': '4 3' }, s2); txt(s2, ax2.X(Kc) + 4, o2.T + 12, 'Kc ≈ ' + num(Kc, 2), { anchor: 'start', size: f2(10), fill: AMBER });
      polyline(s2, KS.map(function (k, i) { return [ax2.X(k), ax2.Y(RK[i])]; }), { stroke: BLUE, 'stroke-width': 2.2 }); KS.forEach(function (k, i) { el('circle', { cx: ax2.X(k), cy: ax2.Y(RK[i]), r: 3, fill: BLUE }, s2); });
      el('line', { x1: ax2.X(K), y1: o2.T, x2: ax2.X(K), y2: o2.B, stroke: c.ink2, 'stroke-dasharray': '3 3' }, s2);
      out.innerHTML = 'Kuramoto’s model: ' + N + ' oscillators with natural frequencies scattered around a common value (colour shows how fast each is), each pulled towards the average phase of all the others with strength K. The red arrow is the <strong>order parameter</strong> r: near 0 when phases are scattered, 1 when all move together. At K = <strong>' + num(K, 1) + '</strong>, r ends near <strong>' + num(rr, 2) + '</strong>. ' + (K < Kc ? 'Below the critical coupling Kc ≈ ' + num(Kc, 2) + ', every oscillator runs at its own pace and r only flickers.' : 'Above the critical coupling Kc ≈ ' + num(Kc, 2) + ', a cluster of oscillators with similar frequencies locks together, and grows as K rises; the fastest and slowest still drift round on their own.') + ' The lower plot shows this sudden onset of synchrony, a phase transition like water freezing.' +
        NOTE + 'Simulated Kuramoto model; natural frequencies from a normal distribution with spread 1; lower curve from 200 oscillators.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: fireflies (pulse-coupled oscillators)
     ----------------------------------------------------------------------- */
  FIG['fig-nw6-fire'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var N = 20, eps = 0.005, seed = 1, B = 3, res;
    function f(p) { return Math.log(1 + (Math.exp(B) - 1) * p) / B; } function g(x) { return (Math.exp(B * x) - 1) / (Math.exp(B) - 1); }
    function sim() { var r = rng(seed * 811 + 3); for (var w = 0; w < 10; w++) r(); var ph = [], fires = [], i, dt = 0.002, T = 25, groups = [];
      for (i = 0; i < N; i++) ph.push(r());
      for (var t = 0; t < T; t += dt) { var fired = []; for (i = 0; i < N; i++) { ph[i] += dt; if (ph[i] >= 1) fired.push(i); }
        if (fired.length) { var done = {}, queue = fired.slice(); while (queue.length) { var u = queue.pop(); if (done[u]) continue; done[u] = 1; for (i = 0; i < N; i++) if (!done[i]) { var x = f(Math.min(1, ph[i])) + eps; if (x >= 1) { queue.push(i); ph[i] = 1; } else ph[i] = g(x); } }
          var grp = Object.keys(done).length; groups.push([t, grp]); Object.keys(done).forEach(function (k) { fires.push([t, +k]); ph[k] = 0; }); } }
      res = { fires: fires, groups: groups, T: T }; }
    sim();
    var svgWrap = div('', container);
    buttons(container, ['New starting phases'], function () { seed++; sim(); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nw6-f-e', label: 'Kick from each flash', min: 0, max: 0.02, step: 0.001, value: eps, unit: '', onChange: function (x) { eps = x; sim(); draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'Flashing times of 20 fireflies'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 50, R: W - 14, T: 10, B: 210, x0: 0, x1: res.T, y0: -0.5, y1: N - 0.5, xl: 'time (in flashing periods)', yl: 'firefly', xt: niceTicks(0, res.T, 5), yt: [[0, '1'], [N - 1, String(N)]] }, W), ax = plotAxes(svg, c, fs, o);
      res.fires.forEach(function (p) { el('line', { x1: ax.X(p[0]), y1: ax.Y(p[1] - 0.4), x2: ax.X(p[0]), y2: ax.Y(p[1] + 0.4), stroke: AMBER, 'stroke-width': 2 }, svg); });
      var last = res.groups.filter(function (q) { return q[0] > res.T - 1; }), big = last.length ? Math.max.apply(null, last.map(function (q) { return q[1]; })) : 0, when = null;
      for (var k = 0; k < res.groups.length; k++) if (res.groups[k][1] === N) { when = res.groups[k][0]; break; }
      out.innerHTML = 'Each firefly charges up like a battery that fills ever more slowly, flashes when full, and resets. A neighbour’s flash gives every other firefly a small kick of ' + num(eps, 3) + ' towards flashing; those pushed over the top flash at once and join the group. Each row shows one firefly’s flashes (orange). ' + (eps === 0 ? 'With no kick, they flash out of step for ever.' : when !== null ? 'Groups that flash together never split, they only grow, and here all ' + N + ' flash as one from about period <strong>' + Math.round(when) + '</strong>.' : 'Groups that flash together never split, they only grow; by the end the largest group has <strong>' + big + '</strong> of the ' + N + '.') + ' Mirollo and Strogatz proved that, with this kind of charging, such a population almost always ends up flashing in unison.' +
        NOTE + 'Mirollo–Strogatz model: 20 identical pulse-coupled oscillators with concave charging, random starting phases.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: synchrony on a network
     ----------------------------------------------------------------------- */
  FIG['fig-nw6-net'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var n = 100, lp = -1, P = circleLayout(n), runs = {};
    function run(p) { var key = p.toFixed(4); if (runs[key]) return runs[key]; var g = wattsStrogatz(n, 4, p, rng(3)), r = rng(57), i, j, w; for (w = 0; w < 10; w++) r();
      var th = new Float64Array(n), d = new Float64Array(n), dt = 0.1, R = [], hit = null, rr = 0; for (i = 0; i < n; i++) th[i] = 2 * Math.PI * r();
      var adj = g.adj; for (var s2 = 0; s2 <= 6000; s2++) { var cx = 0, cy = 0; for (i = 0; i < n; i++) { cx += Math.cos(th[i]); cy += Math.sin(th[i]); } rr = Math.sqrt(cx * cx + cy * cy) / n; if (s2 % 20 === 0) R.push([s2 * dt, rr]); if (rr > 0.95 && hit === null) hit = s2 * dt;
        for (i = 0; i < n; i++) { var a = 0, A = adj[i]; for (j = 0; j < A.length; j++) a += Math.sin(th[A[j]] - th[i]); d[i] = A.length ? a / A.length : 0; } for (i = 0; i < n; i++) th[i] += dt * d[i]; }
      return (runs[key] = { g: g, th: Array.prototype.slice.call(th), R: R, hit: hit, r: rr }); }
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nw6-n-p', label: 'Shortcuts: rewiring probability, as log₁₀ p', min: -3, max: 0, step: 0.25, value: lp, unit: '', onChange: function (x) { lp = x; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), p = Math.pow(10, lp), S = run(p), S0 = run(0), A = newSVG(svgWrap, container, 240, 'Oscillators on a ring with shortcuts, coloured by phase, and synchrony over time'), svg = A.svg, fs = A.fs, W = A.W, sz = Math.min(230, W * 0.4), Fr = { X: function (x) { return 6 + x * sz; }, Y: function (y) { return 6 + (1 - y) * sz; } };
      drawGraph(svg, S.g, P, Fr, { rad: function () { return 4.5; }, col: function (i) { var t = ((S.th[i] % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI); return 'hsl(' + Math.round(t / (2 * Math.PI) * 360) + ',70%,50%)'; }, ecol: c.muted, eop: 0.3 });
      var o = { L: sz + 60, R: W - 14, T: 14, B: 200, x0: 0, x1: 600, y0: 0, y1: 1, xl: 'time', yl: 'synchrony r', xt: niceTicks(0, 600, 3), yt: niceTicks(0, 1, 4) }, ax = plotAxes(svg, c, fs, o);
      polyline(svg, S0.R.map(function (q) { return [ax.X(q[0]), ax.Y(q[1])]; }), { stroke: c.muted, 'stroke-width': 1.6, 'stroke-dasharray': '4 3' });
      polyline(svg, S.R.map(function (q) { return [ax.X(q[0]), ax.Y(q[1])]; }), { stroke: RED, 'stroke-width': 2.4 });
      vleg(svg, [[RED, 'with shortcuts'], [c.muted, 'plain ring']], o.L + 10, o.T + 8, fs, c.ink2);
      out.innerHTML = 'A hundred identical oscillators sit on a ring, each coupled only to its 4 nearest neighbours; colour shows each one’s phase at the end. On the plain ring they rarely reach full synchrony from random starts: they settle into a <strong>twisted state</strong>, a wave of phase that winds around the ring (the rainbow of colours), with r near zero. Rewiring links with probability p = <strong>' + (p >= 0.1 ? num(p, 1) : p >= 0.01 ? num(p, 2) : num(p, 3)) + '</strong> adds shortcuts that tie distant parts together. ' + (S.hit !== null ? 'Here the oscillators reach near-complete synchrony (r above 0.95) by time <strong>' + Math.round(S.hit) + '</strong>.' : 'Here they still end with r = ' + num(S.r, 2) + ', short of full synchrony.') + ' Small-world shortcuts make synchrony easier to reach, as Barahona and Pecora found for networks of chaotic oscillators.' +
        NOTE + 'Kuramoto oscillators with equal frequencies on a Watts–Strogatz network; one run from the same random phases.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-nw6'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Huygens noticed that two clocks…', options: ['Swung in step when hung from one beam', 'Stopped together', 'Ran at different speeds for ever', 'Broke'], answer: 0, explanation: '“Odd sympathy”, 1665.' },
      { question: 'Two coupled oscillators lock when…', options: ['Their frequency difference is small enough compared with the coupling', 'They are identical only', 'Coupling is zero', 'Never'], answer: 0, explanation: '|Δω| ≤ 2K.' },
      { question: 'In the Kuramoto model, the order parameter r measures…', options: ['How aligned the phases are', 'The average frequency', 'The number of oscillators', 'The coupling'], answer: 0, explanation: '0 scattered, 1 aligned.' },
      { question: 'Below the critical coupling…', options: ['The oscillators stay incoherent', 'All lock', 'Half lock', 'The model fails'], answer: 0, explanation: 'r stays near 0.' },
      { question: 'The onset of synchrony is like…', options: ['A phase transition', 'A linear increase', 'A random walk', 'A decay'], answer: 0, explanation: 'Sudden, at Kc.' },
      { question: 'In the firefly model, each flash…', options: ['Kicks the others towards flashing', 'Resets everyone', 'Slows others', 'Has no effect'], answer: 0, explanation: 'Pulse coupling.' },
      { question: 'Mirollo and Strogatz proved that pulse-coupled oscillators…', options: ['Almost always synchronise', 'Never synchronise', 'Need a leader', 'Oscillate chaotically'], answer: 0, explanation: 'For concave charging.' },
      { question: 'The Millennium Bridge swayed because…', options: ['Walkers fell into step with its motion', 'Of strong wind', 'Of an earthquake', 'It was too heavy'], answer: 0, explanation: 'Feedback between walkers and bridge.' },
      { question: 'On a ring of neighbours, shortcuts…', options: ['Make synchrony easier to reach', 'Prevent synchrony', 'Have no effect', 'Stop the oscillators'], answer: 0, explanation: 'They tie distant parts together.' },
      { question: 'Power grids need generators to…', options: ['Stay synchronised at the grid frequency', 'Run at random speeds', 'Stop regularly', 'Avoid coupling'], answer: 0, explanation: 'Loss of sync causes blackouts.' }
    ]);
  };
})();
