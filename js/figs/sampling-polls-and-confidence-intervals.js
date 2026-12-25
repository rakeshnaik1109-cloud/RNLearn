/* ==========================================================================
   RNLearn — Chance and Evidence | Sampling, Polls and Confidence Intervals, Part 5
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
  /* Chance and Evidence shared helpers */
  function lgam(x) { var g = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5], y = x, t = x + 5.5, s = 1.000000000190015; t -= (x + 0.5) * Math.log(t); for (var j = 0; j < 6; j++) s += g[j] / ++y; return -t + Math.log(2.5066282746310005 * s / x); }
  function lchoose(n, k) { return lgam(n + 1) - lgam(k + 1) - lgam(n - k + 1); }
  function binom(n, k, p) { if (k < 0 || k > n) return 0; if (p <= 0) return k === 0 ? 1 : 0; if (p >= 1) return k === n ? 1 : 0; return Math.exp(lchoose(n, k) + k * Math.log(p) + (n - k) * Math.log(1 - p)); }
  function poiss(k, m) { return Math.exp(k * Math.log(m) - m - lgam(k + 1)); }
  function npdf(x, m, s) { m = m || 0; s = s || 1; var z = (x - m) / s; return Math.exp(-z * z / 2) / (s * 2.5066282746310002); }
  function ncdf(z) { return 1 - Qf(z); }
  function betapdf(x, a, b) { if (x <= 0 || x >= 1) return 0; return Math.exp((a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x) + lgam(a + b) - lgam(a) - lgam(b)); }
  function pct(x, d) { return num(100 * x, d === undefined ? 1 : d) + '%'; }
  function pv(p) { return p < 0.0001 ? '< 0.0001' : p < 0.001 ? num(p, 4) : num(p, 3); }
  function bars(svg, ax, xs, ys, w, attrs) { xs.forEach(function (x, i) { var y = ys[i], y0 = ax.Y(0), y1 = ax.Y(y); var a = { x: ax.X(x - w / 2), y: Math.min(y0, y1), width: Math.max(0.5, ax.X(x + w / 2) - ax.X(x - w / 2)), height: Math.abs(y0 - y1) }; for (var k in attrs) a[k] = attrs[k]; el('rect', a, svg); }); }
  function vleg(svg, items, x, y, fs, col) { items.forEach(function (q, i) { var yy = y + i * 16; el('line', { x1: x, y1: yy, x2: x + 18, y2: yy, stroke: q[0], 'stroke-width': 2.4, 'stroke-dasharray': q[2] || 'none' }, svg); txt(svg, x + 24, yy + 4, q[1], { size: fs(9), fill: col, anchor: 'start' }); }); }
  function wide(o, W, pw, l) { if (W > 700) { pw = pw || 640; o.L = (W - pw) / 2 + (l || 50); o.R = o.L + pw - (l || 50) - 14; } return o; }

  /* Series map */
  var SER_PART = 5;
  var SER_SLUGS = ['the-rules-of-chance', 'conditional-probability-and-bayes-rule', 'random-variables-and-the-bell-curve', 'the-law-of-large-numbers-and-the-central-limit-theorem', 'sampling-polls-and-confidence-intervals', 'testing-hypotheses-fisher-neyman-and-pearson', 'p-hacking-and-the-replication-crisis', 'bayesian-inference-from-prior-to-posterior', 'correlation-causation-and-experiments', 'risk-decisions-and-communicating-uncertainty'];
  var SER_PARTS = [
    ['The Rules of Chance', 'Gamblers, Pascal and Fermat, sample spaces, the addition and multiplication rules, and Kolmogorov’s axioms.'],
    ['Conditional Probability and Bayes’ Rule', 'Updating on evidence, medical tests and base rates, the Monty Hall problem and the prosecutor’s fallacy.'],
    ['Random Variables and the Bell Curve', 'Expectation and variance, the binomial and Poisson distributions, and the normal curve.'],
    ['The Law of Large Numbers and the Central Limit Theorem', 'Why averages settle down, why sums look normal, and when they do not.'],
    ['Sampling, Polls and Confidence Intervals', 'Random samples, standard errors, margins of error, and what a confidence interval means.'],
    ['Testing Hypotheses', 'Fisher’s tea test, p-values, Neyman–Pearson errors, power and effect sizes.'],
    ['P-hacking and the Replication Crisis', 'Multiple comparisons, forking paths, publication bias and preregistration.'],
    ['Bayesian Inference', 'Priors, likelihoods and posteriors, conjugate updating, credible intervals and MCMC.'],
    ['Correlation, Causation and Experiments', 'Confounding, Simpson’s paradox, randomised trials and causal diagrams.'],
    ['Risk, Decisions and Communicating Uncertainty', 'Expected value and utility, biases, natural frequencies and communicating risk.']
  ];
  var SER_SHORT = ['Chance', 'Bayes', 'Bell curve', 'Large numbers', 'Sampling', 'Tests', 'Replication', 'Bayesian', 'Causation', 'Risk'];
  var SER_GROUPS = [[0, '#2563eb', 'Blue: probability (Parts 1–4).'], [4, '#0d9488', 'Teal: statistical inference (5–8).'], [8, '#7c3aed', 'Purple: causes and decisions (9–10).']];
  FIG['fig-ce-map'] = function (figEl) {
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
    { name: 'Samples', color: '#b45309' },
    { name: 'Intervals', color: '#0d9488' },
    { name: 'Computers', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1895', icon: '🇳🇴', era: 0, sec: 3, title: 'The representative method', text: 'Anders Kiær argues at the International Statistical Institute that a sample can stand in for a full census.' },
    { year: '1908', icon: '🍺', era: 1, sec: 7, title: 'Student’s t', text: 'William Gosset, a Guinness brewer writing as “Student”, works out how to handle the uncertainty of small samples.' },
    { year: '1934', icon: '🎯', era: 0, sec: 3, title: 'Random sampling', text: 'Jerzy Neyman shows that random and stratified samples beat hand-picked “purposive” ones.' },
    { year: '1936', icon: '🗳️', era: 0, sec: 3, title: 'The Literary Digest fiasco', text: 'A poll of over two million people predicts a landslide defeat for Roosevelt; he wins in a landslide.' },
    { year: '1937', icon: '↔️', era: 1, sec: 5, title: 'Confidence intervals', text: 'Neyman sets out the theory of confidence intervals.' },
    { year: '1979', icon: '🥾', era: 2, sec: 6, title: 'The bootstrap', text: 'Bradley Efron shows how to estimate uncertainty by resampling the data with a computer.' },
    { year: '2015', icon: '📉', era: 2, sec: 8, title: 'A polling miss', text: 'British pre-election polls underestimate the Conservative lead; an inquiry blames unrepresentative samples.' }
  ];
  FIG['fig-ce5-timeline'] = function (figEl) {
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
     Figure: big but biased
     ----------------------------------------------------------------------- */
  FIG['fig-ce5-bias'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var bias = 2, ln = 3;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ce5-bi-b', label: 'How much more likely group A is to be reached', min: 1, max: 4, step: 0.1, value: bias, unit: '×', onChange: function (x) { bias = x; draw(); } });
    FIG.slider(ctr, { id: 'ce5-bi-n', label: 'Biased sample size', min: 2, max: 6.5, step: 0.1, value: ln, unit: '', onChange: function (x) { ln = x; draw(); } });
    var out = readout(container);
    function draw() {
      var n = Math.round(Math.pow(10, ln)), pA = 0.4, yesA = 0.7, yesB = 0.35, truth = pA * yesA + (1 - pA) * yesB;
      setVal(container, 'ce5-bi-n', sig2(n));
      var wA = pA * bias / (pA * bias + 1 - pA), bmean = wA * yesA + (1 - wA) * yesB, bse = Math.sqrt(bmean * (1 - bmean) / n), rse = Math.sqrt(truth * (1 - truth) / 1000);
      var c = C(), A = newSVG(svgWrap, container, 200, 'Two estimates with error bars compared with the true value: a huge biased sample and a small random sample'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 150, R: W - 20, T: 20, B: 150, x0: 0.3, x1: 0.7, y0: 0, y1: 3, xl: 'estimated share saying yes', yl: '', xt: [[0.3, '30%'], [0.4, '40%'], [0.5, '50%'], [0.6, '60%'], [0.7, '70%']], yt: [] }, W, 600, 150);
      var ax = plotAxes(svg, c, fs, o);
      el('line', { x1: ax.X(truth), y1: o.T, x2: ax.X(truth), y2: o.B, stroke: c.ink, 'stroke-width': 2 }, svg); txt(svg, ax.X(truth), o.T - 6, 'truth ' + pct(truth, 0), { size: fs(9), fill: c.ink });
      [[2, bmean, bse, RED, 'biased, n = ' + sig2(n)], [1, truth + 0.008, rse, BLUE, 'random, n = 1000']].forEach(function (q) { var y = ax.Y(q[0]); el('line', { x1: ax.X(Math.max(0.3, q[1] - 2 * q[2])), y1: y, x2: ax.X(Math.min(0.7, q[1] + 2 * q[2])), y2: y, stroke: q[3], 'stroke-width': 3 }, svg); el('circle', { cx: ax.X(Math.min(0.7, q[1])), cy: y, r: 6, fill: q[3] }, svg); txt(svg, o.L - 8, y + 4, q[4], { size: fs(9), fill: q[3], anchor: 'end' }); });
      out.innerHTML = 'Group A (40% of people) mostly says yes, group B mostly no; the true share is ' + pct(truth, 0) + '. If the poll reaches group A ' + num(bias, 1) + ' times as easily, a sample of ' + sig2(n) + ' estimates <strong>' + pct(bmean, 1) + '</strong>, with a tiny margin of error of ±' + pct(2 * bse, 1) + ' that wrongly suggests precision. A properly random sample of just 1000 gets within about ±' + pct(2 * rse, 1) + ' of the truth. <strong>Size cannot fix bias.</strong> The Literary Digest learned this in 1936.' +
        NOTE + 'Illustrative population; error bars ±2 standard errors, which describe random error only.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: margin of error
     ----------------------------------------------------------------------- */
  FIG['fig-ce5-moe'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var n = 1000, p = 0.5;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ce5-mo-n', label: 'Sample size', min: 50, max: 5000, step: 10, value: n, unit: '', onChange: function (x) { n = x; draw(); } });
    FIG.slider(ctr, { id: 'ce5-mo-p', label: 'True share', min: 0.02, max: 0.98, step: 0.01, value: p, unit: '', onChange: function (x) { p = x; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'The 95% margin of error of a poll against sample size, falling steeply at first then slowly'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 190, x0: 0, x1: 5000, y0: 0, y1: 0.15, xl: 'sample size n', yl: '95% margin of error', yt: [[0, '0'], [0.05, '±5%'], [0.1, '±10%'], [0.15, '±15%']] }, W);
      var ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, function (x) { return x < 30 ? NaN : 1.96 * Math.sqrt(p * (1 - p) / x); }, { stroke: BLUE, 'stroke-width': 2.4 }, 300);
      var m = 1.96 * Math.sqrt(p * (1 - p) / n);
      el('circle', { cx: ax.X(n), cy: ax.Y(m), r: 5, fill: RED }, svg);
      out.innerHTML = 'A poll of <strong>' + n + '</strong> people finding a share near ' + pct(p, 0) + ' has a 95% margin of error of about <strong>±' + pct(m, 1) + '</strong>: 1.96 × √(p(1 − p)/n). Going from 100 to 1000 people cuts the margin from ±' + pct(1.96 * Math.sqrt(p * (1 - p) / 100), 0) + ' to ±' + pct(1.96 * Math.sqrt(p * (1 - p) / 1000), 1) + ', but another 4000 people only reach ±' + pct(1.96 * Math.sqrt(p * (1 - p) / 5000), 1) + '. Surprisingly, the margin does not depend on the size of the population, as long as the sample is a small part of it: 1000 people tell you as much about a country of 300 million as about a city of 1 million. The margin is largest when the share is near 50%.' +
        NOTE + 'Simple random sampling; the margin covers only random sampling error, not bias or non-response.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: confidence intervals
     ----------------------------------------------------------------------- */
  FIG['fig-ce5-ci'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var conf = 95, n = 25, seed = 7, mu = 170, sd = 7;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ce5-ci-c', label: 'Confidence level', min: 50, max: 99, step: 1, value: conf, unit: '%', onChange: function (x) { conf = x; draw(); } });
    FIG.slider(ctr, { id: 'ce5-ci-n', label: 'Sample size', min: 5, max: 200, step: 1, value: n, unit: '', onChange: function (x) { n = x; draw(); } });
    var row = div('', container); row.style.cssText = ROW_CSS;
    btn('Draw 50 new samples', row).addEventListener('click', function () { seed++; draw(); });
    var out = readout(container);
    function zq(p) { var lo = 0, hi = 6; for (var i = 0; i < 60; i++) { var m = (lo + hi) / 2; if (ncdf(m) < p) lo = m; else hi = m; } return (lo + hi) / 2; }
    function draw() {
      var z = zq(0.5 + conf / 200), c = C(), A = newSVG(svgWrap, container, 280, 'Fifty confidence intervals from repeated samples drawn as horizontal lines, with the true mean as a vertical line; intervals that miss it are red'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 30, R: W - 16, T: 10, B: 245, x0: 162, x1: 178, y0: 0, y1: 51, xl: 'height (cm)', yl: '', yt: [] }, W, 600, 30);
      var ax = plotAxes(svg, c, fs, o), r = rng(seed * 101), miss = 0, g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      for (var k = 0; k < 50; k++) { var s = 0; for (var i = 0; i < n; i++) s += mu + sd * gauss(r); var m = s / n, h = z * sd / Math.sqrt(n), hit = Math.abs(m - mu) <= h; if (!hit) miss++; var y = ax.Y(k + 1); el('line', { x1: ax.X(m - h), y1: y, x2: ax.X(m + h), y2: y, stroke: hit ? BLUE : RED, 'stroke-width': 2 }, g); el('circle', { cx: ax.X(m), cy: y, r: 1.8, fill: hit ? BLUE : RED }, g); }
      el('line', { x1: ax.X(mu), y1: o.T, x2: ax.X(mu), y2: o.B, stroke: c.ink, 'stroke-width': 1.6 }, svg);
      out.innerHTML = 'Fifty researchers each measure ' + n + ' people and compute a ' + conf + '% confidence interval for the mean height: sample mean ± ' + num(z, 2) + ' × σ/√n. Here <strong>' + (50 - miss) + ' of 50</strong> intervals contain the true mean (' + mu + ' cm, black line); ' + miss + ' miss (red). In the long run, ' + conf + '% of such intervals catch the truth. The confidence is in the <em>method</em>, not in any one interval: once computed, a particular interval either contains the true value or it does not. Higher confidence means wider intervals; larger samples mean narrower ones.' +
        NOTE + 'Simulated samples from a normal population with known σ = 7 cm.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the bootstrap
     ----------------------------------------------------------------------- */
  FIG['fig-ce5-boot'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var r0 = rng(8), X = []; for (var i = 0; i < 30; i++) X.push(Math.round(18 + 14 * Math.exp(0.6 * gauss(r0)))); X.sort(function (a, b) { return a - b; });
    var B = 0, Ms = [], r = rng(31);
    function med(a) { var s = a.slice().sort(function (x, y) { return x - y; }), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; }
    var svgWrap = div('', container);
    var row = div('', container); row.style.cssText = ROW_CSS;
    btn('1 resample', row).addEventListener('click', function () { go(1); });
    btn('1000 resamples', row).addEventListener('click', function () { go(1000); });
    btn('Reset', row).addEventListener('click', function () { Ms = []; draw(); });
    var out = readout(container), last = null;
    function go(m) { for (var k = 0; k < m; k++) { var s = []; for (var i = 0; i < X.length; i++) s.push(X[Math.floor(r() * X.length)]); last = s; Ms.push(med(s)); } draw(); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'The original sample of 30 incomes as dots, and a histogram of medians of resampled data sets'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 70, B: 215, x0: 10, x1: 70, y0: 0, y1: 1, xl: 'income (£ thousand)', yl: 'resamples', yt: [] }, W);
      var ax = plotAxes(svg, c, fs, o), cnt = {};
      X.forEach(function (x) { cnt[x] = (cnt[x] || 0) + 1; el('circle', { cx: ax.X(Math.min(70, x)), cy: 22 + 3 * (cnt[x] - 1), r: 2.5, fill: c.ink2 }, svg); });
      txt(svg, o.L, 12, 'original sample (30 people), median £' + med(X) + 'k', { size: fs(9), fill: c.ink2, anchor: 'start' });
      if (last) { var cl = {}; last.forEach(function (x) { cl[x] = (cl[x] || 0) + 1; el('circle', { cx: ax.X(Math.min(70, x)), cy: 64 - 3 * (cl[x] - 1), r: 2, fill: AMBER }, svg); }); }
      if (Ms.length) { var H = {}, mx = 0; Ms.forEach(function (m) { var b = Math.round(m); H[b] = (H[b] || 0) + 1; mx = Math.max(mx, H[b]); }); for (var b in H) el('rect', { x: ax.X(+b - 0.45), y: o.B - H[b] / mx * (o.B - o.T - 6), width: ax.X(0.9) - ax.X(0), height: H[b] / mx * (o.B - o.T - 6), fill: BLUE, 'fill-opacity': 0.75 }, svg); }
      var s = Ms.slice().sort(function (a, b) { return a - b; }), ci = Ms.length >= 100 ? [s[Math.floor(0.025 * s.length)], s[Math.floor(0.975 * s.length) - 1]] : null;
      out.innerHTML = 'We have one sample of 30 incomes and want the uncertainty in its <strong>median</strong>, for which there is no simple formula. Efron’s <strong>bootstrap</strong>: draw 30 values from the sample itself, with replacement (amber shows the last resample), compute the median, and repeat thousands of times. The spread of these medians (blue) estimates the sampling uncertainty. ' + (ci ? 'From ' + Ms.length + ' resamples, a 95% bootstrap interval for the median is about <strong>£' + ci[0] + 'k to £' + ci[1] + 'k</strong>.' : 'Press “1000 resamples”.') +
        NOTE + 'Synthetic skewed income sample; percentile bootstrap interval.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Student's t
     ----------------------------------------------------------------------- */
  FIG['fig-ce5-t'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var df = 3;
    function tpdf(x, v) { return Math.exp(lgam((v + 1) / 2) - lgam(v / 2) - 0.5 * Math.log(v * Math.PI) - (v + 1) / 2 * Math.log(1 + x * x / v)); }
    function tq(v) { var lo = 0, hi = 50; for (var i = 0; i < 60; i++) { var m = (lo + hi) / 2, a = 0, N = 2000; for (var j = 0; j < N; j++) { var x = (j + 0.5) / N * m; a += tpdf(x, v) * m / N; } if (0.5 + a < 0.975) lo = m; else hi = m; } return (lo + hi) / 2; }
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ce5-t-d', label: 'Sample size n', min: 2, max: 31, step: 1, value: df + 1, unit: '', onChange: function (x) { df = x - 1; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 220, 'Student’s t distribution compared with the normal curve; t has heavier tails for small samples'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 180, x0: -5, x1: 5, y0: 0, y1: 0.45, xl: 'standardised value', yl: 'density' }, W);
      var ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, function (x) { return npdf(x); }, { stroke: c.muted, 'stroke-width': 1.8, 'stroke-dasharray': '5 4' }, 200);
      fplot(svg, ax, o, function (x) { return tpdf(x, df); }, { stroke: RED, 'stroke-width': 2.4 }, 200);
      if (W >= 560) vleg(svg, [[RED, 'Student’s t, ' + df + ' degrees of freedom'], [c.muted, 'normal', '5 4']], o.L + 10, o.T + 10, fs, c.ink2);
      var q = tq(df);
      out.innerHTML = 'With a small sample, the standard deviation must itself be estimated from the data, adding extra uncertainty. Gosset found that the standardised mean then follows <strong>Student’s t distribution</strong>, with n − 1 = ' + df + ' degrees of freedom. It has heavier tails than the normal, so 95% intervals must be wider: the multiplier is <strong>' + num(q, 2) + '</strong> instead of 1.96. With 30 or more observations the difference is small.' + (W < 560 ? ' Red: t; grey dashed: normal.' : '') +
        NOTE + 'Exact t density; 97.5% quantile found numerically.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-ce5'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Why did the 1936 Literary Digest poll fail?', options: ['Its sample was biased', 'It was too small', 'It used confidence intervals', 'It was a census'], answer: 0, explanation: 'Over two million responses, but unrepresentative.' },
      { question: 'The 95% margin of error for a poll of 1000 at 50% is about…', options: ['±3%', '±1%', '±10%', '±0.3%'], answer: 0, explanation: '1.96 × √(0.25/1000) ≈ 0.031.' },
      { question: 'Does the margin of error depend on population size?', options: ['Hardly, if the sample is a small fraction', 'Yes, strongly', 'Only for small countries', 'It is proportional to it'], answer: 0, explanation: 'It depends on the sample size.' },
      { question: 'A 95% confidence interval means…', options: ['The method catches the truth 95% of the time', 'There is a 95% chance this interval contains the truth', '95% of data lie in it', 'The estimate is 95% accurate'], answer: 0, explanation: 'Confidence is in the procedure.' },
      { question: 'Larger samples make confidence intervals…', options: ['Narrower', 'Wider', 'Unchanged', 'Biased'], answer: 0, explanation: 'Width ∝ 1/√n.' },
      { question: 'The bootstrap resamples…', options: ['The observed data, with replacement', 'The population', 'New participants', 'Without replacement'], answer: 0, explanation: 'Efron, 1979.' },
      { question: 'Who was “Student”?', options: ['William Gosset', 'Karl Pearson', 'Ronald Fisher', 'Jerzy Neyman'], answer: 0, explanation: 'A Guinness brewer.' },
      { question: 'Student’s t has… than the normal', options: ['Heavier tails', 'Lighter tails', 'A different centre', 'No peak'], answer: 0, explanation: 'Extra uncertainty from estimating σ.' },
      { question: 'Stratified sampling…', options: ['Samples within subgroups to ensure each is represented', 'Picks typical people', 'Uses volunteers', 'Samples everyone'], answer: 0, explanation: 'Neyman, 1934.' },
      { question: 'The margin of error covers…', options: ['Random sampling error only', 'All errors', 'Bias', 'Lying respondents'], answer: 0, explanation: 'Bias needs other fixes.' }
    ]);
  };
})();
