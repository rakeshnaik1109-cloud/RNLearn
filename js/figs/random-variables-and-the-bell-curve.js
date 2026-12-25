/* ==========================================================================
   RNLearn — Chance and Evidence | Random Variables and the Bell Curve, Part 3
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
  var SER_PART = 3;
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
    { name: 'Expectation', color: '#b45309' },
    { name: 'The normal curve', color: '#2563eb' },
    { name: 'Rare events', color: '#0d9488' }
  ];
  var EVENTS = [
    { year: '1657', icon: '⚖️', era: 0, sec: 3, title: 'Expected value', text: 'Huygens builds his treatise on the value of a game: what a fair price to play would be.' },
    { year: '1733', icon: '🔔', era: 1, sec: 7, title: 'De Moivre’s curve', text: 'Abraham de Moivre finds that binomial probabilities for many trials follow a smooth bell-shaped curve.' },
    { year: '1809', icon: '🪐', era: 1, sec: 7, title: 'Gauss and errors', text: 'Carl Friedrich Gauss uses the normal law of errors to justify least squares in tracking planets.' },
    { year: '1835', icon: '🧍', era: 1, sec: 8, title: 'The average man', text: 'Adolphe Quetelet finds bell curves in human measurements such as chest sizes of Scottish soldiers.' },
    { year: '1837', icon: '🐟', era: 2, sec: 6, title: 'Poisson’s distribution', text: 'Siméon Denis Poisson derives the distribution for counts of rare events.' },
    { year: '1889', icon: '📍', era: 1, sec: 8, title: 'Galton’s board', text: 'Francis Galton describes his bean machine, which shows how many small random nudges add up to a bell curve.' },
    { year: '1898', icon: '🐎', era: 2, sec: 6, title: 'Horse kicks', text: 'Ladislaus Bortkiewicz shows that deaths from horse kicks in the Prussian army follow the Poisson distribution.' }
  ];
  FIG['fig-ce3-timeline'] = function (figEl) {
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

  function pmfPlot(svg, c, fs, W, xs, ps, o0, hl) {
    var mx = Math.max.apply(null, ps) * 1.15, o = wide({ L: 54, R: W - 16, T: 14, B: o0.B || 190, x0: xs[0] - 0.7, x1: xs[xs.length - 1] + 0.7, y0: 0, y1: mx, xl: o0.xl, yl: o0.yl || 'probability' }, W);
    var ax = plotAxes(svg, c, fs, o);
    xs.forEach(function (x, i) { el('rect', { x: ax.X(x - 0.4), y: ax.Y(ps[i]), width: ax.X(0.8) - ax.X(0), height: ax.Y(0) - ax.Y(ps[i]), fill: hl && hl(x) ? AMBER : BLUE, 'fill-opacity': 0.75 }, svg); });
    return { ax: ax, o: o };
  }

  /* -----------------------------------------------------------------------
     Figure: expectation and spread
     ----------------------------------------------------------------------- */
  FIG['fig-ce3-ev'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    function two(f) { var d = {}; for (var i = 1; i <= 6; i++) for (var j = 1; j <= 6; j++) { var v = f(i, j); d[v] = (d[v] || 0) + 1 / 36; } var xs = Object.keys(d).map(Number).sort(function (a, b) { return a - b; }); return [xs, xs.map(function (x) { return d[x]; })]; }
    var D = [['One die', [1, 2, 3, 4, 5, 6], [1, 1, 1, 1, 1, 1].map(function () { return 1 / 6; }), 'the score on one die'],
      ['Sum of two dice'].concat(two(function (i, j) { return i + j; })).concat(['the sum of two dice']),
      ['Larger of two dice'].concat(two(function (i, j) { return Math.max(i, j); })).concat(['the larger of two dice']),
      ['Sixes in 10 rolls', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (k) { return binom(10, k, 1 / 6); }), 'the number of sixes in 10 rolls']], k = 0;
    var svgWrap = div('', container);
    var act = buttons(container, D.map(function (d) { return d[0]; }), function (q) { k = q; act(q); draw(); });
    var out = readout(container);
    function draw() {
      var d = D[k], xs = d[1], ps = d[2], m = 0, v = 0;
      xs.forEach(function (x, i) { m += x * ps[i]; }); xs.forEach(function (x, i) { v += (x - m) * (x - m) * ps[i]; });
      var s = Math.sqrt(v), c = C(), A = newSVG(svgWrap, container, 230, 'A bar chart of a probability distribution with its mean and one standard deviation either side marked'), svg = A.svg, fs = A.fs, W = A.W;
      var P = pmfPlot(svg, c, fs, W, xs, ps, { xl: 'value' }), ax = P.ax, o = P.o;
      el('line', { x1: ax.X(m), y1: o.T, x2: ax.X(m), y2: o.B, stroke: RED, 'stroke-width': 2 }, svg);
      txt(svg, ax.X(m), o.T + 8, 'mean ' + num(m, 2), { size: fs(9), fill: RED });
      arrow(svg, ax.X(m), o.T + 26, ax.X(m - s), o.T + 26, AMBER, 1.6, 6); arrow(svg, ax.X(m), o.T + 26, ax.X(m + s), o.T + 26, AMBER, 1.6, 6);
      txt(svg, ax.X(m + s) + 4, o.T + 30, 'SD ' + num(s, 2), { size: fs(9), fill: AMBER, anchor: 'start' });
      out.innerHTML = 'A <strong>random variable</strong> is a number decided by chance, here ' + d[3] + '. Its <strong>expected value</strong>, or mean, is the probability-weighted average of its values: <strong>' + num(m, 3) + '</strong>. It is the balance point of the bar chart, and the long-run average over many repetitions, though it need not be a value that can actually occur. The <strong>variance</strong> is the expected squared distance from the mean, ' + num(v, 3) + ', and its square root, the <strong>standard deviation</strong>, ' + num(s, 3) + ', measures typical spread.' +
        NOTE + 'Exact distributions for fair dice.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the binomial distribution
     ----------------------------------------------------------------------- */
  FIG['fig-ce3-bin'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var n = 20, p = 0.3, nc = true;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ce3-bi-n', label: 'Trials n', min: 1, max: 100, step: 1, value: n, unit: '', onChange: function (x) { n = x; draw(); } });
    FIG.slider(ctr, { id: 'ce3-bi-p', label: 'Success chance p', min: 0.01, max: 0.99, step: 0.01, value: p, unit: '', onChange: function (x) { p = x; draw(); } });
    var act = buttons(container, ['Show normal curve', 'Hide normal curve'], function (q) { nc = q === 0; act(q); draw(); });
    var out = readout(container);
    function draw() {
      var xs = [], ps = []; for (var k = 0; k <= n; k++) { xs.push(k); ps.push(binom(n, k, p)); }
      var m = n * p, s = Math.sqrt(n * p * (1 - p)), c = C(), A = newSVG(svgWrap, container, 230, 'Bars of the binomial distribution, optionally overlaid with the matching normal curve'), svg = A.svg, fs = A.fs, W = A.W;
      var P = pmfPlot(svg, c, fs, W, xs, ps, { xl: 'number of successes k' }), ax = P.ax, o = P.o;
      if (nc && s > 0.05) fplot(svg, ax, o, function (x) { return npdf(x, m, s); }, { stroke: RED, 'stroke-width': 2 }, 300);
      var ok = n * p >= 5 && n * (1 - p) >= 5;
      out.innerHTML = 'The <strong>binomial distribution</strong> counts successes in n independent trials, each with chance p: P(k) = C(n, k) p<sup>k</sup>(1 − p)<sup>n−k</sup>, where C(n, k) counts the ways to choose which trials succeed. Its mean is np = <strong>' + num(m, 2) + '</strong> and its standard deviation √(np(1 − p)) = <strong>' + num(s, 2) + '</strong>. ' + (ok ? 'With np and n(1 − p) both at least 5, it is close to a <strong>normal curve</strong> (red), as de Moivre discovered.' : 'With few expected successes or failures it is lopsided, and the normal curve fits poorly.') +
        NOTE + 'Exact binomial probabilities; the normal curve has the same mean and standard deviation.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Poisson and the horse kicks
     ----------------------------------------------------------------------- */
  FIG['fig-ce3-poi'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var OBS = [109, 65, 22, 3, 1], NT = 200, lam = 0.7;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ce3-po-l', label: 'Poisson mean λ', min: 0.1, max: 2.5, step: 0.01, value: lam, unit: '', onChange: function (x) { lam = x; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'Bars of observed numbers of army corps-years with 0 to 4 deaths from horse kicks, beside the numbers predicted by a Poisson distribution'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 190, x0: -0.6, x1: 4.6, y0: 0, y1: 130, xl: 'deaths in a corps in a year', yl: 'corps-years', xt: [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4']], yt: [[0, '0'], [50, '50'], [100, '100']] }, W);
      var ax = plotAxes(svg, c, fs, o), chi = 0;
      OBS.forEach(function (v, k) { var e = NT * poiss(k, lam); chi += (v - e) * (v - e) / Math.max(0.5, e); el('rect', { x: ax.X(k - 0.35), y: ax.Y(v), width: ax.X(0.33) - ax.X(0), height: ax.Y(0) - ax.Y(v), fill: BLUE, 'fill-opacity': 0.75 }, svg); el('rect', { x: ax.X(k + 0.02), y: ax.Y(Math.min(130, e)), width: ax.X(0.33) - ax.X(0), height: ax.Y(0) - ax.Y(Math.min(130, e)), fill: AMBER, 'fill-opacity': 0.75 }, svg); txt(svg, ax.X(k - 0.18), ax.Y(v) - 3, v, { size: fs(8), fill: BLUE }); txt(svg, ax.X(k + 0.19), ax.Y(Math.min(130, e)) - 3, num(e, 0), { size: fs(8), fill: AMBER }); });
      vleg(svg, [[BLUE, 'observed'], [AMBER, 'Poisson prediction']], o.R - 150, o.T + 10, fs, c.ink2);
      out.innerHTML = 'Bortkiewicz’s famous data: deaths from horse kicks in 10 Prussian army corps over 20 years, 200 corps-years in all. In 109 of them nobody died, in 65 one soldier died, and so on: 122 deaths, or <strong>0.61</strong> per corps-year. The <strong>Poisson distribution</strong>, P(k) = λ<sup>k</sup>e<sup>−λ</sup>/k!, describes counts of rare, independent events. With λ = ' + num(lam, 2) + ', the predictions ' + (chi < 2 ? '<strong>match the data closely</strong>' : 'miss (mismatch score ' + num(chi, 1) + ')') + '. The best fit is λ = 0.61, the observed mean. Its variance equals its mean.' +
        NOTE + 'Data: von Bortkiewicz (1898), the 10 corps commonly used in textbook analyses; mismatch is the chi-squared statistic.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the normal curve
     ----------------------------------------------------------------------- */
  FIG['fig-ce3-norm'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var m = 170, s = 7, a = 163, b = 177;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ce3-no-m', label: 'Mean', min: 150, max: 190, step: 0.5, value: m, unit: ' cm', onChange: function (x) { m = x; draw(); } });
    FIG.slider(ctr, { id: 'ce3-no-s', label: 'Standard deviation', min: 2, max: 15, step: 0.1, value: s, unit: ' cm', onChange: function (x) { s = x; draw(); } });
    FIG.slider(ctr, { id: 'ce3-no-a', label: 'From', min: 130, max: 210, step: 0.5, value: a, unit: ' cm', onChange: function (x) { a = x; draw(); } });
    FIG.slider(ctr, { id: 'ce3-no-b', label: 'To', min: 130, max: 210, step: 0.5, value: b, unit: ' cm', onChange: function (x) { b = x; draw(); } });
    var out = readout(container);
    function draw() {
      var lo = Math.min(a, b), hi = Math.max(a, b), c = C(), A = newSVG(svgWrap, container, 220, 'A normal curve of heights with the area between two values shaded'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 180, x0: 130, x1: 210, y0: 0, y1: 1.2 * npdf(m, m, s), xl: 'height (cm)', yl: 'probability density', xt: [[130, '130'], [150, '150'], [170, '170'], [190, '190'], [210, '210']] }, W);
      var ax = plotAxes(svg, c, fs, o), d = 'M' + ax.X(lo) + ' ' + ax.Y(0);
      for (var x = lo; x <= hi; x += 0.25) d += ' L' + ax.X(x).toFixed(1) + ' ' + ax.Y(npdf(x, m, s)).toFixed(1);
      d += ' L' + ax.X(hi) + ' ' + ax.Y(0) + ' Z'; el('path', { d: d, fill: AMBER, 'fill-opacity': 0.4 }, svg);
      [-2, -1, 1, 2].forEach(function (k) { var xx = m + k * s; if (xx > 130 && xx < 210) el('line', { x1: ax.X(xx), y1: ax.Y(0), x2: ax.X(xx), y2: ax.Y(npdf(xx, m, s)), stroke: c.muted, 'stroke-dasharray': '3 3' }, svg); });
      fplot(svg, ax, o, function (x) { return npdf(x, m, s); }, { stroke: BLUE, 'stroke-width': 2.4 }, 300);
      var P = ncdf((hi - m) / s) - ncdf((lo - m) / s);
      out.innerHTML = 'Adult heights in a population are close to a <strong>normal</strong> (Gaussian) curve. Probabilities are areas under the curve: the chance a randomly chosen person is between ' + lo + ' and ' + hi + ' cm is <strong>' + pct(P) + '</strong>. In z-scores, that is from ' + num((lo - m) / s, 2) + ' to ' + num((hi - m) / s, 2) + ' standard deviations from the mean. For any normal curve, about 68% lies within one standard deviation of the mean, 95% within two and 99.7% within three (dashed lines mark ±1 and ±2).' +
        NOTE + 'Illustrative mean and standard deviation; the normal model is an approximation, poorest in the far tails.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Galton board
     ----------------------------------------------------------------------- */
  FIG['fig-ce3-galton'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var R = 12, Hh = [], tot = 0, r = rng(4), path = null;
    function reset() { Hh = []; for (var i = 0; i <= R; i++) Hh.push(0); tot = 0; path = null; }
    reset();
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ce3-ga-r', label: 'Rows of pins', min: 2, max: 20, step: 1, value: R, unit: '', onChange: function (x) { R = x; reset(); draw(); } });
    var row = div('', container); row.style.cssText = ROW_CSS;
    btn('Drop 1 ball', row).addEventListener('click', function () { drop(1); });
    btn('Drop 100 balls', row).addEventListener('click', function () { drop(100); });
    btn('Drop 1000 balls', row).addEventListener('click', function () { drop(1000); });
    var out = readout(container);
    function drop(m) { for (var i = 0; i < m; i++) { var k = 0, P = [0]; for (var j = 0; j < R; j++) { if (r() < 0.5) k++; P.push(k); } Hh[k]++; tot++; path = P; } draw(); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 300, 'A Galton board: balls fall through rows of pins, bouncing left or right, and pile up in bins forming a bell-shaped histogram'), svg = A.svg, fs = A.fs, W = A.W;
      var bw = Math.min(30, (W - 40) / (R + 1)), x0 = W / 2, top = 14, dy = Math.min(10, 140 / R);
      for (var j = 0; j < R; j++) for (var i = 0; i <= j; i++) el('circle', { cx: x0 + (i - j / 2) * bw, cy: top + (j + 1) * dy, r: 2, fill: c.ink2 }, svg);
      if (path) { var d = 'M' + x0 + ' ' + top; path.forEach(function (k, j) { if (j) d += ' L' + (x0 + (k - j / 2) * bw).toFixed(1) + ' ' + (top + (j + 0.5) * dy).toFixed(1); }); el('path', { d: d, fill: 'none', stroke: RED, 'stroke-width': 1.6 }, svg); }
      var by = top + (R + 1) * dy + 8, bh = 290 - by - 14, mx = Math.max(1, Math.max.apply(null, Hh));
      var sc = Math.max(mx, tot * binom(R, Math.round(R / 2), 0.5) * 1.1);
      Hh.forEach(function (h, k) { var x = x0 + (k - R / 2) * bw - bw / 2, hh = h / sc * bh; el('rect', { x: x + 1, y: by + bh - hh, width: bw - 2, height: hh, fill: BLUE, 'fill-opacity': 0.7 }, svg); });
      if (tot) { var d2 = ''; for (var k = 0; k <= R; k++) d2 += (k ? ' L' : 'M') + (x0 + (k - R / 2) * bw).toFixed(1) + ' ' + (by + bh - tot * binom(R, k, 0.5) / sc * bh).toFixed(1); el('path', { d: d2, fill: 'none', stroke: AMBER, 'stroke-width': 2 }, svg); }
      el('line', { x1: x0 - (R / 2 + 0.6) * bw, y1: by + bh, x2: x0 + (R / 2 + 0.6) * bw, y2: by + bh, stroke: c.ink2 }, svg);
      out.innerHTML = 'Each ball bounces left or right at each of ' + R + ' rows of pins with equal chance, so its final bin is the number of rightward bounces: a binomial count. ' + (tot ? tot + ' balls dropped. ' : 'Drop some balls. ') + 'As more balls fall, the pile takes the shape of the binomial distribution (amber), which for many rows is a bell curve. Galton used the board to show that many small independent effects add up to a normal distribution, the idea behind the <strong>central limit theorem</strong> (Part 4).' +
        NOTE + 'Simulated with a seeded random number generator; red line shows the last ball’s path.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-ce3'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The expected value of one die roll is…', options: ['3.5', '3', '4', '6'], answer: 0, explanation: '(1 + 2 + … + 6)/6.' },
      { question: 'The standard deviation measures…', options: ['Typical spread around the mean', 'The most likely value', 'The range', 'The median'], answer: 0, explanation: 'Square root of variance.' },
      { question: 'The binomial mean for n trials with chance p is…', options: ['np', 'p', 'n/p', 'np(1 − p)'], answer: 0, explanation: 'np(1 − p) is the variance.' },
      { question: 'The Poisson distribution describes…', options: ['Counts of rare independent events', 'Heights', 'Coin tosses with n = 2', 'Waiting times'], answer: 0, explanation: 'Like horse-kick deaths.' },
      { question: 'For a Poisson distribution, the variance equals…', options: ['The mean', 'The mean squared', 'Zero', 'One'], answer: 0, explanation: 'Both equal λ.' },
      { question: 'About what fraction of a normal distribution lies within 2 SD of the mean?', options: ['95%', '68%', '99.7%', '50%'], answer: 0, explanation: 'The 68–95–99.7 rule.' },
      { question: 'Who first found the normal curve as an approximation to the binomial?', options: ['Abraham de Moivre', 'Isaac Newton', 'Thomas Bayes', 'Karl Pearson'], answer: 0, explanation: '1733.' },
      { question: 'Gauss used the normal curve to describe…', options: ['Errors in astronomical measurements', 'Heights', 'Card games', 'Horse kicks'], answer: 0, explanation: 'Least squares, 1809.' },
      { question: 'A Galton board illustrates…', options: ['Many small random effects summing to a bell curve', 'Gravity', 'Chaos', 'Independence failing'], answer: 0, explanation: 'Binomial to normal.' },
      { question: 'A z-score of 1.5 means a value is…', options: ['1.5 SD above the mean', '1.5 above the mean', '1.5 times the mean', 'In the top 1.5%'], answer: 0, explanation: 'Standardised distance.' }
    ]);
  };
})();
