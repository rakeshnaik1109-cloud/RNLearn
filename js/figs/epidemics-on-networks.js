/* ==========================================================================
   RNLearn — Networks and Complex Systems | Epidemics on Networks, Part 4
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
  var SER_PART = 4;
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
    { name: 'Well-mixed models', color: '#b45309' },
    { name: 'Networks and epidemics', color: '#2563eb' },
    { name: 'Using the network', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1927', icon: '📐', era: 0, sec: 3, title: 'The SIR model', text: 'William Kermack and Anderson McKendrick model an epidemic with susceptible, infected and recovered groups.' },
    { year: '1991', icon: '📕', era: 0, sec: 3, title: 'Infectious Diseases of Humans', text: 'Roy Anderson and Robert May set out the mathematics of disease control.' },
    { year: '2001', icon: '⭐', era: 1, sec: 6, title: 'No threshold', text: 'Romualdo Pastor-Satorras and Alessandro Vespignani show that hubs can remove the epidemic threshold.' },
    { year: '2002', icon: '🧩', era: 1, sec: 6, title: 'Epidemics as percolation', text: 'Mark Newman links outbreak size to the connected pieces of a randomly thinned network.' },
    { year: '2003', icon: '💉', era: 2, sec: 7, title: 'Vaccinate a friend', text: 'Reuven Cohen, Shlomo Havlin and Daniel ben-Avraham propose vaccinating random people’s acquaintances.' },
    { year: '2005', icon: '🔥', era: 1, sec: 5, title: 'Superspreaders', text: 'James Lloyd-Smith and colleagues show how a few individuals cause most infections.' },
    { year: '2010', icon: '📡', era: 2, sec: 8, title: 'Friends as sensors', text: 'Nicholas Christakis and James Fowler find that friends of random students fall ill earlier in flu season.' },
    { year: '2013', icon: '✈️', era: 2, sec: 8, title: 'Effective distance', text: 'Dirk Brockmann and Dirk Helbing predict arrival times of diseases from air-travel networks.' }
  ];
  FIG['fig-nw4-timeline'] = function (figEl) {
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

  /* bond percolation: mean outbreak share = sum over pieces of (size/n)^2 after keeping each link with chance T; dead = removed nodes */
  function outbreakShare(g, T, r, dead) { var n = g.n, keep = G0(n); edges(g).forEach(function (e) { if ((!dead || (!dead[e[0]] && !dead[e[1]])) && r() < T) addE(keep, e[0], e[1]); });
    var cc = components(keep, dead ? dead.map(function (d) { return !d; }) : null), s = 0; cc.sizes.forEach(function (z) { s += z * z; }); return s / (n * n); }
  function fastBA(n, m, seed) { var r = rng(seed), g = G0(n), T = [], i, j; for (i = 0; i <= m; i++) for (j = i + 1; j <= m; j++) { addE(g, i, j); T.push(i, j); }
    for (var v = m + 1; v < n; v++) { var c = 0; while (c < m) { var u = T[Math.floor(r() * T.length)]; if (addE(g, v, u)) { c++; T.push(v, u); } } } return g; }

  /* -----------------------------------------------------------------------
     Figure: R0, outbreak size and herd immunity
     ----------------------------------------------------------------------- */
  FIG['fig-nw4-r0'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var R0 = 2.5;
    function final(R) { if (R <= 1) return 0; var z = 0.9; for (var i = 0; i < 200; i++) z = 1 - Math.exp(-R * z); return z; }
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nw4-r-r', label: 'Basic reproduction number R₀', min: 0.5, max: 8, step: 0.1, value: R0, unit: '', onChange: function (x) { R0 = x; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'Final outbreak size and herd immunity threshold against R0'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 50, R: W - 14, T: 14, B: 210, x0: 0, x1: 8, y0: 0, y1: 1.02, xl: 'basic reproduction number R₀', yl: 'share of population', xt: niceTicks(0, 8, 8), yt: [[0, '0'], [0.25, '25%'], [0.5, '50%'], [0.75, '75%'], [1, '100%']] }, W), ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, final, { stroke: RED, 'stroke-width': 2.6 }, 300);
      fplot(svg, ax, o, function (x) { return x <= 1 ? 0 : 1 - 1 / x; }, { stroke: BLUE, 'stroke-width': 2.6, 'stroke-dasharray': '6 4' }, 300);
      el('line', { x1: ax.X(R0), y1: o.T, x2: ax.X(R0), y2: o.B, stroke: c.ink2, 'stroke-dasharray': '3 3' }, svg);
      var z = final(R0), h = R0 > 1 ? 1 - 1 / R0 : 0; el('circle', { cx: ax.X(R0), cy: ax.Y(z), r: 5, fill: RED }, svg); el('circle', { cx: ax.X(R0), cy: ax.Y(h), r: 5, fill: BLUE }, svg);
      vleg(svg, [[RED, 'final share ever infected'], [BLUE, 'herd immunity threshold']], ax.X(4.6), ax.Y(0.3), fs, c.ink2);
      out.innerHTML = 'In the classic SIR model everyone is equally likely to meet everyone (<strong>well mixed</strong>). The key number is <strong>R₀</strong>, the average number of people one case infects in a fully susceptible population. ' + (R0 <= 1 ? 'With R₀ = ' + num(R0, 1) + ', each case causes less than one more, and an outbreak fizzles out.' : 'With R₀ = <strong>' + num(R0, 1) + '</strong>, an unchecked epidemic eventually infects <strong>' + Math.round(100 * z) + ' %</strong> of people. It starts to decline once ' + Math.round(100 * h) + ' % are immune, the <strong>herd immunity threshold</strong> 1 − 1/R₀: from then on each case infects fewer than one other. Vaccinating that share in advance prevents a large outbreak altogether.') +
        NOTE + 'Kermack–McKendrick final-size equation z = 1 − e<sup>−R₀z</sup>; well-mixed population, lifelong immunity.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: an outbreak on a network
     ----------------------------------------------------------------------- */
  FIG['fig-nw4-sir'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var n = 150, g = wattsStrogatz(n, 4, 0.1, rng(41)), P = layout(g, rng(2), 300), beta = 0.12, DUR = 4, seed = 1, run;
    function sim() { var r = rng(seed * 7919 + 17); for (var w = 0; w < 10; w++) r(); var S = new Array(n).fill(0), left = new Array(n).fill(0), src = Math.floor(r() * n), curve = [], day = 0; S[src] = 1; left[src] = DUR;
      while (true) { var I = 0, R = 0; S.forEach(function (s) { if (s === 1) I++; else if (s === 2) R++; }); curve.push([I, R]); if (!I || day > 200) break;
        var next = S.slice(); for (var i = 0; i < n; i++) if (S[i] === 1) { g.adj[i].forEach(function (j) { if (S[j] === 0 && next[j] === 0 && r() < beta) { next[j] = 1; left[j] = DUR; } }); left[i]--; if (left[i] <= 0) next[i] = 2; }
        S = next; day++; }
      run = { S: S, curve: curve, src: src }; }
    sim();
    var w1 = div('', container), w2 = div('', container);
    buttons(container, ['New outbreak'], function () { seed++; sim(); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nw4-s-b', label: 'Chance of passing it on, per contact per day', min: 0.05, max: 0.6, step: 0.01, value: beta, unit: '', onChange: function (x) { beta = x; sim(); draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(w1, container, 250, 'The network after the outbreak: infected and recovered nodes in red'), svg = A.svg, W = A.W, Fr = sqFrame(W, 250, 8), S = run.S;
      drawGraph(svg, g, P, Fr, { rad: function (i) { return i === run.src ? 7 : 4.5; }, col: function (i) { return i === run.src ? AMBER : S[i] === 2 ? RED : S[i] === 1 ? PURPLE : c.faint; }, ecol: c.muted, hi: function (a, b) { return S[a] === 2 && S[b] === 2 ? RED : null; } });
      var B = newSVG(w2, container, 170, 'Number infected each day'), s2 = B.svg, fs = B.fs, W2 = B.W, cu = run.curve, T = Math.max(20, cu.length), ym = Math.max(5, Math.max.apply(null, cu.map(function (q) { return q[0]; })));
      var o = wide({ L: 44, R: W2 - 14, T: 10, B: 135, x0: 0, x1: T, y0: 0, y1: ym * 1.1, xl: 'day', yl: 'infected', xt: niceTicks(0, T, 6), yt: niceTicks(0, ym * 1.1, 4) }, W2), ax = plotAxes(s2, c, fs, o);
      polyline(s2, cu.map(function (q, d) { return [ax.X(d), ax.Y(q[0])]; }), { stroke: PURPLE, 'stroke-width': 2.4 });
      var tot = cu[cu.length - 1][1], Tr = 1 - Math.pow(1 - beta, DUR);
      out.innerHTML = 'Now the disease can only travel along links. The first case (orange) is infectious for ' + DUR + ' days, passing it to each susceptible contact with chance ' + num(beta, 2) + ' per day, so the chance of infecting a given contact at some point (the <strong>transmissibility</strong>) is ' + num(Tr, 2) + '. With 4 contacts each, R₀ is about ' + num(4 * Tr, 1) + '. This outbreak infected <strong>' + tot + ' of ' + n + '</strong> people over ' + (cu.length - 1) + ' days. Press “New outbreak”: the same settings give very different results, from a few cases to most of the network. Chance matters most at the start, and clustered neighbourhoods slow the spread because neighbours share contacts.' +
        NOTE + 'Simulated SIR on a small-world network of 150 people (4 contacts each, 10 % rewired). Red: infected then recovered; grey: never infected.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: thresholds with and without hubs
     ----------------------------------------------------------------------- */
  FIG['fig-nw4-thresh'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var n = 2000, T = 0.2, TS = [], i, GS = [erdosRenyi(n, 4 / (n - 1), rng(3)), fastBA(n, 2, 3)], Y = [[], []];
    for (i = 0; i <= 20; i++) TS.push(i * 0.025);
    var mom = GS.map(function (g) { var a = 0, b = 0; g.adj.forEach(function (x) { a += x.length; b += x.length * x.length; }); return { k: a / n, k2: b / n }; });
    GS.forEach(function (g, q) { var r = rng(10 + q); TS.forEach(function (t) { var s = 0; for (var k = 0; k < 3; k++) s += outbreakShare(g, t, r); Y[q].push(s / 3); }); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nw4-t-t', label: 'Transmissibility (chance a contact is infected)', min: 0, max: 0.5, step: 0.025, value: T, unit: '', onChange: function (x) { T = x; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'Expected outbreak size against transmissibility for two networks'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 50, R: W - 14, T: 14, B: 210, x0: 0, x1: 0.5, y0: 0, y1: 0.8, xl: 'transmissibility T', yl: 'expected share infected', xt: niceTicks(0, 0.5, 5), yt: [[0, '0'], [0.2, '20%'], [0.4, '40%'], [0.6, '60%'], [0.8, '80%']] }, W), ax = plotAxes(svg, c, fs, o);
      [[BLUE, 0], [RED, 1]].forEach(function (s) { polyline(svg, TS.map(function (t, k) { return [ax.X(t), ax.Y(Y[s[1]][k])]; }), { stroke: s[0], 'stroke-width': 2.4 }); TS.forEach(function (t, k) { el('circle', { cx: ax.X(t), cy: ax.Y(Y[s[1]][k]), r: 2.6, fill: s[0] }, svg); }); });
      var tc = mom.map(function (m) { return m.k / (m.k2 - m.k); });
      tc.forEach(function (t, q) { el('line', { x1: ax.X(t), y1: ax.Y(0), x2: ax.X(t), y2: ax.Y(0.06), stroke: q ? RED : BLUE, 'stroke-width': 3 }, svg); });
      el('line', { x1: ax.X(T), y1: o.T, x2: ax.X(T), y2: o.B, stroke: c.ink2, 'stroke-dasharray': '3 3' }, svg);
      vleg(svg, [[BLUE, 'random network'], [RED, 'network with hubs']], o.L + 12, o.T + 10, fs, c.ink2);
      var k = Math.round(T / 0.025);
      out.innerHTML = 'A large outbreak needs each case to infect more than one other on average. On a network the answer depends not just on the average number of contacts ⟨k⟩ but on the spread: the threshold transmissibility is ⟨k⟩ / (⟨k²⟩ − ⟨k⟩), because someone who is infected was probably reached through a well-connected contact. Both networks here have ' + num(mom[0].k, 1) + ' contacts per person on average. The thresholds (tick marks) are <strong>' + num(tc[0], 2) + '</strong> for the random network and <strong>' + num(tc[1], 2) + '</strong> for the one with hubs. At T = ' + num(T, 3) + ', the expected outbreak reaches <strong>' + Math.round(100 * Y[0][k]) + ' %</strong> and <strong>' + Math.round(100 * Y[1][k]) + ' %</strong>. Hubs let a weak disease spread; in an infinite scale-free network the threshold vanishes altogether.' +
        NOTE + 'Networks of ' + n + ' people; expected outbreak share from one random first case, by bond percolation, averaged over 3 runs.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: whom to vaccinate
     ----------------------------------------------------------------------- */
  FIG['fig-nw4-vacc'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var n = 2000, g = fastBA(n, 2, 7), f = 0.1, T = 0.5, D = g.adj.map(function (a) { return a.length; });
    var byDeg = D.map(function (d, i) { return i; }).sort(function (a, b) { return D[b] - D[a]; });
    function pick(mode, frac) { var r = rng(5), dead = new Array(n).fill(false), m = Math.round(frac * n), c = 0, tries = 0;
      if (mode === 2) { for (var i = 0; i < m; i++) dead[byDeg[i]] = true; return dead; }
      while (c < m && tries < 50 * n) { tries++; var v = Math.floor(r() * n); if (mode === 1) v = g.adj[v][Math.floor(r() * g.adj[v].length)]; if (!dead[v]) { dead[v] = true; c++; } } return dead; }
    function size(mode) { var dead = pick(mode, f), r = rng(9), s = 0; for (var k = 0; k < 4; k++) s += outbreakShare(g, T, r, dead); return s / 4; }
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nw4-v-f', label: 'Share of people vaccinated', min: 0, max: 0.4, step: 0.02, value: f, unit: '', onChange: function (x) { f = x; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 220, 'Expected outbreak size under three vaccination strategies'), svg = A.svg, fs = A.fs, W = A.W, base = outbreakShare(g, T, rng(9)), S = [0, 1, 2].map(size), NM = ['random people', 'a random friend of a random person', 'the best-connected people'], COL = [BLUE, GREEN, RED];
      var o = wide({ L: 200, R: W - 40, T: 16, B: 180, x0: 0, x1: Math.max(0.5, base * 1.1), y0: 0, y1: 3, xl: 'expected share of everyone infected', yl: '', xt: [[0, '0'], [0.1, '10%'], [0.2, '20%'], [0.3, '30%'], [0.4, '40%'], [0.5, '50%']], yt: [[0, '']] }, W, 580, 190), ax = plotAxes(svg, c, fs, o);
      S.forEach(function (s, q) { var y = ax.Y(2.5 - q), h = (ax.Y(0) - ax.Y(1)) * 0.55; el('rect', { x: ax.X(0), y: y - h / 2, width: Math.max(1, ax.X(s) - ax.X(0)), height: h, fill: COL[q], 'fill-opacity': 0.75 }, svg); txt(svg, ax.X(0) - 8, y + 4, NM[q], { anchor: 'end', size: fs(10), fill: c.ink2 }); txt(svg, ax.X(s) + 6, y + 4, Math.round(100 * s) + ' %', { anchor: 'start', size: fs(11), fill: c.ink, weight: 700 }); });
      el('line', { x1: ax.X(base), y1: o.T, x2: ax.X(base), y2: o.B, stroke: c.ink2, 'stroke-dasharray': '4 3' }, svg); txt(svg, ax.X(base), o.T - 4, 'no vaccine: ' + Math.round(100 * base) + ' %', { size: fs(10), fill: c.ink2 });
      out.innerHTML = 'With doses for ' + Math.round(100 * f) + ' % of a network with hubs, whom should we vaccinate? Vaccinating <strong>random people</strong> leaves the expected outbreak at ' + Math.round(100 * S[0]) + ' %. Vaccinating the <strong>best-connected</strong> cuts it to ' + Math.round(100 * S[2]) + ' %, but needs the whole network to be known. The clever middle way, from Cohen, Havlin and ben-Avraham, is to ask random people to name a friend and vaccinate the friend: thanks to the friendship paradox of <a href="scale-free-networks.html">Part 3</a>, friends are better connected, and the outbreak falls to <strong>' + Math.round(100 * S[1]) + ' %</strong> using only local information.' +
        NOTE + 'Preferential-attachment network of ' + n + ' people, 4 contacts on average; transmissibility 0.5; expected outbreak share from one random case, averaged over 4 runs.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-nw4'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'SIR stands for…', options: ['Susceptible, infected, recovered', 'Spread, incubate, recover', 'Sample, infect, report', 'Simple infection rate'], answer: 0, explanation: 'The three groups.' },
      { question: 'R₀ is…', options: ['Cases caused by one case in a susceptible population', 'The recovery rate', 'The number recovered', 'The population size'], answer: 0, explanation: 'Basic reproduction number.' },
      { question: 'A large outbreak is possible when…', options: ['R₀ > 1', 'R₀ < 1', 'R₀ = 0', 'Always'], answer: 0, explanation: 'Each case must replace itself.' },
      { question: 'The herd immunity threshold for R₀ = 4 is…', options: ['75 %', '25 %', '40 %', '100 %'], answer: 0, explanation: '1 − 1/4.' },
      { question: 'On a network, the epidemic threshold depends on…', options: ['The average and spread of degrees', 'Only the number of nodes', 'Only the average degree', 'The layout'], answer: 0, explanation: '⟨k⟩ / (⟨k²⟩ − ⟨k⟩).' },
      { question: 'In a very large scale-free network, the epidemic threshold…', options: ['Vanishes', 'Becomes 1', 'Doubles', 'Is unchanged'], answer: 0, explanation: 'Pastor-Satorras and Vespignani, 2001.' },
      { question: 'Superspreading means…', options: ['A few cases cause most infections', 'Everyone infects equally', 'Fast recovery', 'No spread'], answer: 0, explanation: 'Lloyd-Smith et al., 2005.' },
      { question: 'Acquaintance vaccination targets…', options: ['Friends named by random people', 'Random people', 'Only children', 'The oldest people'], answer: 0, explanation: 'Uses the friendship paradox.' },
      { question: 'Clustering tends to…', options: ['Slow the spread', 'Speed the spread', 'Have no effect', 'Remove the threshold'], answer: 0, explanation: 'Neighbours share contacts.' },
      { question: 'Friends of random people make good outbreak sensors because…', options: ['They are better connected', 'They are healthier', 'They are older', 'They travel less'], answer: 0, explanation: 'Christakis and Fowler, 2010.' }
    ]);
  };
})();
