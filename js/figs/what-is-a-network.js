/* ==========================================================================
   RNLearn — Networks and Complex Systems | What Is a Network?, Part 1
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
  var SER_PART = 1;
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
    { name: 'Graphs', color: '#b45309' },
    { name: 'Social networks', color: '#2563eb' },
    { name: 'Network science', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1736', icon: '🌉', era: 0, sec: 3, title: 'Bridges of Königsberg', text: 'Leonhard Euler shows that no walk can cross each of the city’s seven bridges exactly once, founding graph theory.' },
    { year: '1934', icon: '👥', era: 1, sec: 4, title: 'Sociograms', text: 'Jacob Moreno draws who-likes-whom diagrams of schoolchildren, an early picture of a social network.' },
    { year: '1959', icon: '🎲', era: 0, sec: 7, title: 'Random graphs', text: 'Paul Erdős and Alfréd Rényi study graphs whose links are placed at random.' },
    { year: '1967', icon: '✉️', era: 1, sec: 5, title: 'Small-world letters', text: 'Stanley Milgram asks people to forward letters through acquaintances to a stranger in Boston.' },
    { year: '1973', icon: '🤝', era: 1, sec: 6, title: 'Weak ties', text: 'Mark Granovetter argues that acquaintances, not close friends, bridge social circles.' },
    { year: '1986', icon: '🪱', era: 2, sec: 8, title: 'A worm’s wiring', text: 'John White and colleagues publish the complete neural wiring of the worm C. elegans.' },
    { year: '1998', icon: '🌐', era: 2, sec: 6, title: 'Small worlds', text: 'Duncan Watts and Steven Strogatz show that a few random shortcuts make a clustered network small.' },
    { year: '1999', icon: '⭐', era: 2, sec: 8, title: 'Hubs', text: 'Albert-László Barabási and Réka Albert explain why many real networks have hubs.' }
  ];
  FIG['fig-nw1-timeline'] = function (figEl) {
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
     Figure: the bridges of Königsberg
     ----------------------------------------------------------------------- */
  FIG['fig-nw1-euler'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var NAMES = ['North bank', 'South bank', 'Island', 'East'], POS = [[0.42, 0.86], [0.42, 0.14], [0.3, 0.5], [0.78, 0.5]];
    var ALL = [[0, 2], [0, 2], [1, 2], [1, 2], [0, 3], [1, 3], [2, 3]], SC = [[], [0], [0, 5]], sc = 0;
    var svgWrap = div('', container);
    var act = buttons(container, ['Euler’s seven bridges', 'Remove one bridge', 'Remove two bridges'], function (q) { sc = q; act(q); draw(); });
    var out = readout(container);
    act(0);
    function route(E) { var deg = [0, 0, 0, 0]; E.forEach(function (e) { deg[e[0]]++; deg[e[1]]++; }); var odd = [], i; for (i = 0; i < 4; i++) if (deg[i] % 2) odd.push(i); if (odd.length > 2) return null;
      var used = E.map(function () { return false; }), st = [odd.length ? odd[0] : 0], path = [];
      while (st.length) { var v = st[st.length - 1], k = -1; for (i = 0; i < E.length; i++) if (!used[i] && (E[i][0] === v || E[i][1] === v)) { k = i; break; } if (k < 0) path.push(st.pop()); else { used[k] = true; st.push(E[k][0] === v ? E[k][1] : E[k][0]); } } return path.reverse(); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 270, 'The land masses of Königsberg as dots and the bridges as links'), svg = A.svg, fs = A.fs, W = A.W, Fr = sqFrame(W, 270, 16), E = ALL.filter(function (e, i) { return SC[sc].indexOf(i) < 0; }), deg = [0, 0, 0, 0], seen = {};
      E.forEach(function (e) { deg[e[0]]++; deg[e[1]]++; });
      ALL.forEach(function (e, i) { var key = e.join('-'), m = seen[key] = (seen[key] || 0) + 1, gone = SC[sc].indexOf(i) >= 0, p = POS[e[0]], q = POS[e[1]], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, nx = -(q[1] - p[1]), ny = q[0] - p[0], L = Math.hypot(nx, ny), off = (ALL.filter(function (f) { return f.join('-') === key; }).length > 1 ? (m === 1 ? 0.09 : -0.09) : 0);
        el('path', { d: 'M' + Fr.X(p[0]) + ',' + Fr.Y(p[1]) + ' Q' + Fr.X(mx + nx / L * off * 2) + ',' + Fr.Y(my + ny / L * off * 2) + ' ' + Fr.X(q[0]) + ',' + Fr.Y(q[1]), fill: 'none', stroke: gone ? c.faint : TEAL, 'stroke-width': gone ? 1.5 : 3, 'stroke-dasharray': gone ? '4 4' : '' }, svg); });
      for (var i = 0; i < 4; i++) { el('circle', { cx: Fr.X(POS[i][0]), cy: Fr.Y(POS[i][1]), r: 15, fill: deg[i] % 2 ? RED : BLUE }, svg); txt(svg, Fr.X(POS[i][0]), Fr.Y(POS[i][1]) + fs(4), String(deg[i]), { size: fs(11), fill: '#fff', weight: 700 }); txt(svg, Fr.X(POS[i][0]) + (i === 3 ? 0 : -24), Fr.Y(POS[i][1]) + (i === 3 ? 30 : 4), NAMES[i], { anchor: i === 3 ? 'middle' : 'end', size: fs(10), fill: c.ink2 }); }
      var odd = deg.filter(function (d) { return d % 2; }).length, R = route(E), lbl = 'NSIE';
      out.innerHTML = 'Euler replaced the map with four dots, one for each piece of land, and a link for each bridge. Only the numbers of bridges at each dot (its <strong>degree</strong>, written inside) matter. A walk that enters and leaves a piece of land uses two bridges each time, so every place except the start and finish needs an even number. Here <strong>' + odd + '</strong> of the 4 places have an odd number (red). ' +
        (odd > 2 ? 'With more than two, <strong>no walk crosses every bridge exactly once</strong>, which is what Euler proved in 1736.' : odd === 2 ? 'Exactly two are odd, so such a walk exists, starting at one odd place and ending at the other: <strong>' + R.map(function (v) { return lbl[v]; }).join(' → ') + '</strong>.' : 'All are even, so the walk can even end where it began: <strong>' + R.map(function (v) { return lbl[v]; }).join(' → ') + '</strong>.') +
        NOTE + 'N, S, I and E are the north bank, south bank, island and east land. Removed bridges are dashed.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: degree in a random network
     ----------------------------------------------------------------------- */
  FIG['fig-nw1-deg'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var n = 30, p = 0.1, seed = 1, g, P;
    function make() { var r = rng(seed * 31 + 7); g = erdosRenyi(n, p, r); P = layout(g, rng(5), 200); }
    make();
    var w1 = div('', container), w2 = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nw1-d-p', label: 'Chance that any pair is linked', min: 0.01, max: 0.3, step: 0.01, value: p, unit: '', onChange: function (x) { p = x; make(); draw(); } });
    buttons(container, ['New random network'], function () { seed++; make(); draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(w1, container, 250, 'A random network with nodes sized by degree'), svg = A.svg, W = A.W, Fr = sqFrame(W, 250, 8), kmax = 0;
      g.adj.forEach(function (a) { kmax = Math.max(kmax, a.length); });
      drawGraph(svg, g, P, Fr, { rad: function (i) { return 3 + 1.1 * g.adj[i].length; }, col: function (i) { return g.adj[i].length === kmax ? RED : g.adj[i].length === 0 ? c.faint : BLUE; }, ecol: c.muted });
      var B = newSVG(w2, container, 170, 'Histogram of node degrees'), s2 = B.svg, fs = B.fs, W2 = B.W, H = degHist(g), ymax = Math.max.apply(null, H), xm = Math.max(10, H.length);
      var o = wide({ L: 44, R: W2 - 14, T: 10, B: 135, x0: -0.5, x1: xm - 0.5, y0: 0, y1: ymax + 1, xl: 'degree k (number of links)', yl: 'nodes', xt: niceTicks(0, xm - 1, 6), yt: niceTicks(0, ymax + 1, 4) }, W2), ax = plotAxes(s2, c, fs, o);
      H.forEach(function (h, k) { if (h) el('rect', { x: ax.X(k - 0.4), y: ax.Y(h), width: ax.X(0.8) - ax.X(0), height: ax.Y(0) - ax.Y(h), fill: BLUE, 'fill-opacity': 0.7 }, s2); });
      var L = nEdges(g), cc = components(g), big = Math.max.apply(null, cc.sizes);
      out.innerHTML = 'A network is a set of <strong>nodes</strong> joined by <strong>links</strong>. Here each of the ' + n * (n - 1) / 2 + ' possible pairs among ' + n + ' nodes is linked with the chance on the slider, the random graph of Erdős and Rényi. It has <strong>' + L + ' links</strong>; since every link has two ends, the degrees add up to ' + 2 * L + ', and the average degree is ' + num(2 * L / n, 2) + ' (expected ' + num((n - 1) * p, 2) + '). The best-connected node (red) has ' + kmax + ' links. The largest connected piece holds <strong>' + big + ' of ' + n + '</strong> nodes' + (cc.sizes.length > 1 ? ', with ' + (cc.sizes.length - 1) + ' other separate pieces' : '') + '. Watch how the network comes together once the average degree passes about 1.' +
        NOTE + 'Erdős–Rényi random network; node size shows degree, grey nodes have no links.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: paths and distance
     ----------------------------------------------------------------------- */
  FIG['fig-nw1-path'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var n = 40, g = wattsStrogatz(n, 4, 0.08, rng(12)), P = circleLayout(n), s = 0, Lall = avgPath(g), diam = 0;
    for (var i0 = 0; i0 < n; i0++) bfs(g, i0).forEach(function (d) { if (d > diam) diam = d; });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nw1-p-s', label: 'Starting node', min: 0, max: n - 1, step: 1, value: s, unit: '', onChange: function (x) { s = x; draw(); } });
    var out = readout(container);
    var COLS = [AMBER, RED, PURPLE, BLUE, TEAL, GREEN, '#65a30d', '#94a3b8', '#94a3b8', '#94a3b8'];
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 280, 'Network coloured by distance from the starting node'), svg = A.svg, fs = A.fs, W = A.W, Fr = sqFrame(W, 280, 8), D = bfs(g, s), far = Math.max.apply(null, D), tot = 0;
      D.forEach(function (d) { tot += d; });
      drawGraph(svg, g, P, Fr, { rad: function (i) { return i === s ? 8 : 5.5; }, col: function (i) { return COLS[Math.min(D[i], COLS.length - 1)]; }, ecol: c.muted, hi: function (a, b) { return Math.abs(D[a] - D[b]) === 1 ? c.ink2 : null; } });
      var cnt = []; D.forEach(function (d) { cnt[d] = (cnt[d] || 0) + 1; });
      vleg(svg, cnt.map(function (x, d) { return [COLS[Math.min(d, COLS.length - 1)], d + ' step' + (d === 1 ? '' : 's') + ': ' + x]; }), 10, 14, fs, c.ink2);
      out.innerHTML = 'The <strong>distance</strong> between two nodes is the fewest links on any path joining them, found by spreading out from the start one step at a time (breadth-first search, as in <a href="graphs-and-shortest-paths.html">Algorithms Part 6</a>). From node ' + s + ', the farthest node is <strong>' + far + ' steps</strong> away and the average distance is ' + num(tot / (n - 1), 2) + '. Over all pairs the average distance is <strong>' + num(Lall, 2) + '</strong> and the longest, the <strong>diameter</strong>, is ' + diam + '. Most links join near neighbours around the ring, but a few shortcuts across it pull distant nodes much closer, the theme of <a href="small-worlds.html">Part 2</a>. Darker links lie on shortest paths from the start.' +
        NOTE + 'Ring of 40 nodes, each linked to its 4 nearest neighbours, with 8 % of links rewired at random.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: clustering and triangles
     ----------------------------------------------------------------------- */
  FIG['fig-nw1-clust'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var n = 36, grp = [], i, j, r = rng(21), gF = G0(n);
    for (i = 0; i < n; i++) grp.push(Math.floor(i / 6));
    for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) if (grp[i] === grp[j] ? r() < 0.7 : r() < 0.025) addE(gF, i, j);
    var L = nEdges(gF), gR = G0(n); while (nEdges(gR) < L) addE(gR, Math.floor(r() * n), Math.floor(r() * n));
    var PF = layout(gF, rng(4), 250), PR = layout(gR, rng(4), 250), mode = 0;
    function tri(g) { var t = 0; for (var a = 0; a < n; a++) for (var b = a + 1; b < n; b++) if (hasE(g, a, b)) for (var d = b + 1; d < n; d++) if (hasE(g, a, d) && hasE(g, b, d)) t++; return t; }
    var stat = [gF, gR].map(function (g) { return { C: clustering(g), L: avgPath(g), T: tri(g) }; });
    var svgWrap = div('', container);
    var act = buttons(container, ['Groups of friends', 'Random links'], function (q) { mode = q; act(q); draw(); });
    var out = readout(container);
    act(0);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 280, 'A network of friend groups or the same number of random links'), svg = A.svg, W = A.W, Fr = sqFrame(W, 280, 8), g = mode ? gR : gF, S = stat[mode];
      drawGraph(svg, g, mode ? PR : PF, Fr, { rad: function () { return 5.5; }, col: function (k) { return PAL[grp[k]]; }, ecol: c.muted, hi: function (a, b) { return grp[a] !== grp[b] && !mode ? c.ink : null; } });
      out.innerHTML = 'Friends of friends are often friends. The <strong>clustering coefficient</strong> of a node is the fraction of pairs of its neighbours that are themselves linked, closing a triangle; averaged over the network it is <strong>' + num(S.C, 2) + '</strong> here, with ' + S.T + ' triangles. ' + (mode ? 'With the same ' + L + ' links placed at random, clustering falls to near the link density, ' + num(2 * L / (n * (n - 1)), 2) + ', and the colours (the original groups) are scattered. The average distance is ' + num(S.L, 2) + '.' : 'Each colour is a group of six, mostly linked to each other, with a few links between groups (dark). These bridging links are Granovetter’s “weak ties”: few, but they keep the average distance down to ' + num(S.L, 2) + '. Press “Random links” to compare.') +
        NOTE + 'Synthetic network: 36 people in 6 groups; ' + L + ' links in both versions; colours show the original groups.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-nw1'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'A network is made of…', options: ['Nodes and links', 'Rows and columns', 'Waves', 'Only trees'], answer: 0, explanation: 'Also called vertices and edges.' },
      { question: 'The degree of a node is…', options: ['Its number of links', 'Its distance from the centre', 'Its age', 'Its temperature'], answer: 0, explanation: 'Count the links.' },
      { question: 'Euler’s walk over Königsberg’s bridges was impossible because…', options: ['More than two land masses had an odd number of bridges', 'The river was too wide', 'There were too many bridges', 'The island was too small'], answer: 0, explanation: 'All four were odd.' },
      { question: 'In any network, the degrees add up to…', options: ['Twice the number of links', 'The number of nodes', 'Zero', 'The diameter'], answer: 0, explanation: 'Each link has two ends.' },
      { question: 'The number of possible links among 10 nodes is…', options: ['45', '100', '10', '90'], answer: 0, explanation: '10 × 9 / 2.' },
      { question: 'The distance between two nodes is…', options: ['The fewest links on a path between them', 'The straight-line distance', 'The number of nodes', 'Their degree difference'], answer: 0, explanation: 'Found by breadth-first search.' },
      { question: 'The diameter of a network is…', options: ['Its longest shortest-path distance', 'Its number of nodes', 'Its average degree', 'Its width on paper'], answer: 0, explanation: 'The worst case.' },
      { question: 'A high clustering coefficient means…', options: ['Neighbours of a node tend to be linked', 'Nodes have many links', 'The network is random', 'Paths are long'], answer: 0, explanation: 'Many triangles.' },
      { question: 'Granovetter’s “weak ties” are…', options: ['Acquaintances that bridge groups', 'Broken links', 'Close friends', 'Family'], answer: 0, explanation: 'They carry new information.' },
      { question: 'In an Erdős–Rényi random graph, each pair is linked…', options: ['Independently with the same probability', 'Only if they are close', 'To the biggest hub', 'Never'], answer: 0, explanation: 'Coin flips for every pair.' }
    ]);
  };
})();
