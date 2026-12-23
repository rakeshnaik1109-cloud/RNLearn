/* ==========================================================================
   RNLearn — Chance and Evidence | Risk, Decisions and Communicating Uncertainty, Part 10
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
  var SER_PART = 10;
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
    { name: 'Rational choice', color: '#2563eb' },
    { name: 'Behaviour and communication', color: '#0d9488' }
  ];
  var EVENTS = [
    { year: '1670', icon: '🙏', era: 0, sec: 3, title: 'Pascal’s wager', text: 'Blaise Pascal’s posthumous Pensées frame belief as a bet weighed by expected outcomes.' },
    { year: '1738', icon: '🪙', era: 0, sec: 4, title: 'St Petersburg paradox', text: 'Daniel Bernoulli resolves a game of infinite expected value with diminishing marginal utility.' },
    { year: '1944', icon: '♟️', era: 1, sec: 5, title: 'Expected utility', text: 'Von Neumann and Morgenstern give axioms under which rational choice maximises expected utility.' },
    { year: '1974', icon: '🧠', era: 2, sec: 6, title: 'Heuristics and biases', text: 'Tversky and Kahneman describe the mental shortcuts that distort judgments of probability.' },
    { year: '1979', icon: '📉', era: 2, sec: 6, title: 'Prospect theory', text: 'Kahneman and Tversky show people weigh losses more than gains and distort probabilities.' },
    { year: '1995', icon: '👥', era: 2, sec: 7, title: 'Natural frequencies', text: 'Gigerenzer and Hoffrage show that counts make Bayesian reasoning far easier than percentages.' },
    { year: '2011', icon: '📊', era: 2, sec: 8, title: 'Visualising uncertainty', text: 'Spiegelhalter and colleagues review how to show risk and uncertainty to the public.' }
  ];
  FIG['fig-ce10-timeline'] = function (figEl) {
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
     Figure: St Petersburg game
     ----------------------------------------------------------------------- */
  FIG['fig-ce10-stp'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var seed = 1;
    var svgWrap = div('', container);
    var row = div('', container); row.style.cssText = ROW_CSS;
    btn('Play a million games again', row).addEventListener('click', function () { seed++; draw(); });
    var out = readout(container);
    function draw() {
      var r = rng(seed * 31), tot = 0, pts = [], big = 0, N = 1000000, nextLog = 0;
      for (var g = 1; g <= N; g++) { var pay = 2; while (r() < 0.5) pay *= 2; tot += pay; if (pay > big) big = pay; var lg = Math.log10(g); if (lg >= nextLog) { pts.push([lg, tot / g]); nextLog += 0.02; } }
      var c = C(), A = newSVG(svgWrap, container, 230, 'Running average payout of the St Petersburg game against the number of games played, on a log scale'), svg = A.svg, fs = A.fs, W = A.W;
      var ymax = 5 * Math.ceil(Math.max.apply(null, pts.map(function (p) { return p[1]; })) / 5 + 0.01);
      var o = wide({ L: 54, R: W - 16, T: 14, B: 190, x0: 0, x1: 6, y0: 0, y1: ymax, xl: 'games played (log scale)', yl: 'average payout (£)', xt: [[0, '1'], [2, '100'], [4, '10⁴'], [6, '10⁶']] }, W);
      var ax = plotAxes(svg, c, fs, o);
      var d = ''; pts.forEach(function (p, i) { d += (i ? ' L' : 'M') + ax.X(p[0]).toFixed(1) + ' ' + ax.Y(Math.min(ymax, p[1])).toFixed(1); }); el('path', { d: d, fill: 'none', stroke: RED, 'stroke-width': 2 }, svg);
      fplot(svg, ax, o, function (x) { return 1 + x * Math.log2(10) ; }, { stroke: c.muted, 'stroke-dasharray': '5 4', 'stroke-width': 1.4 }, 100);
      txt(svg, ax.X(5.9), ax.Y(Math.min(ymax * 0.95, 1 + 5.9 * Math.log2(10))) - 6, '≈ 1 + log₂ n', { size: fs(9), fill: c.muted, anchor: 'end' });
      out.innerHTML = 'A fair coin is tossed until it lands tails; if the first tail comes on toss k, you win £2<sup>k</sup>. Each outcome contributes (1/2)<sup>k</sup> × 2<sup>k</sup> = £1 to the expected value, and there are infinitely many, so the <strong>expected payout is infinite</strong>. Yet few people would pay even £20 to play. In a million simulated games the average was only <strong>£' + num(tot / N, 1) + '</strong> (largest single win £' + big.toLocaleString('en-GB') + '), and it creeps up only like the logarithm of the number of games. Daniel Bernoulli’s answer: what matters is not money but its <strong>utility</strong>.' +
        NOTE + 'Simulated games; dashed line shows the typical growth of the average.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: utility and insurance
     ----------------------------------------------------------------------- */
  FIG['fig-ce10-util'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var w = 50, loss = 40, p = 20;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ce10-ut-w', label: 'Your wealth', min: 45, max: 500, step: 5, value: w, unit: 'k', onChange: function (x) { w = x; draw(); } });
    FIG.slider(ctr, { id: 'ce10-ut-p', label: 'Chance of losing £40k (fire)', min: 1, max: 30, step: 1, value: p, unit: '%', onChange: function (x) { p = x; draw(); } });
    var out = readout(container);
    function draw() {
      var q = p / 100, eu = q * Math.log(w - loss) + (1 - q) * Math.log(w), ce = Math.exp(eu), ev = w - q * loss, maxPrem = w - ce;
      var c = C(), A = newSVG(svgWrap, container, 230, 'A concave logarithmic utility curve with the two outcomes of an uninsured gamble and its certainty equivalent marked'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 190, x0: (w - loss) * 0.6, x1: w * 1.15, y0: Math.log((w - loss) * 0.6), y1: Math.log(w * 1.15) + 0.1, xl: 'wealth (£ thousand)', yl: 'utility', yt: [] }, W);
      var ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, function (x) { return Math.max(o.y0, Math.log(Math.max(1e-6, x))); }, { stroke: BLUE, 'stroke-width': 2.4 }, 300);
      var a = [w - loss, Math.log(w - loss)], b = [w, Math.log(w)];
      el('line', { x1: ax.X(a[0]), y1: ax.Y(a[1]), x2: ax.X(b[0]), y2: ax.Y(b[1]), stroke: c.muted, 'stroke-dasharray': '4 4' }, svg);
      [[a, RED], [b, GREEN]].forEach(function (z) { el('circle', { cx: ax.X(z[0][0]), cy: ax.Y(z[0][1]), r: 4.5, fill: z[1] }, svg); });
      el('circle', { cx: ax.X(ev), cy: ax.Y(eu), r: 4, fill: AMBER }, svg);
      el('line', { x1: ax.X(ce), y1: ax.Y(eu), x2: ax.X(ev), y2: ax.Y(eu), stroke: AMBER, 'stroke-width': 2 }, svg);
      el('line', { x1: ax.X(ce), y1: ax.Y(eu), x2: ax.X(ce), y2: o.B, stroke: PURPLE, 'stroke-dasharray': '3 3' }, svg);
      txt(svg, ax.X(ce) - 4, o.B - 6, 'certainty equivalent', { size: fs(8), fill: PURPLE, anchor: 'end' });
      out.innerHTML = 'Bernoulli proposed that each extra pound adds less satisfaction the richer you are, as with a logarithmic <strong>utility</strong> (blue). With wealth £' + w + 'k and a ' + p + '% chance of losing £40k, the expected wealth is £' + num(ev, 1) + 'k, but the expected utility equals that of a sure £<strong>' + num(ce, 1) + 'k</strong>, the <strong>certainty equivalent</strong>. So you would pay up to <strong>£' + num(maxPrem * 1000, 0) + '</strong> for insurance, more than the expected loss of £' + num(q * loss * 1000, 0) + '. The gap is why insurance can benefit both buyer and insurer. ' + (w > 200 ? 'For a wealthy person the curve is nearly straight over this range, so they barely need insurance.' : 'Try a larger wealth.') +
        NOTE + 'Logarithmic utility u(w) = ln w.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: prospect theory
     ----------------------------------------------------------------------- */
  FIG['fig-ce10-pt'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lam = 2.25, view = 0;
    var svgWrap = div('', container);
    var act = buttons(container, ['Value of gains and losses', 'Weight of probabilities'], function (q) { view = q; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ce10-pt-l', label: 'Loss aversion λ', min: 1, max: 4, step: 0.05, value: lam, unit: '', onChange: function (x) { lam = x; draw(); } });
    var out = readout(container);
    function v(x) { return x >= 0 ? Math.pow(x, 0.88) : -lam * Math.pow(-x, 0.88); }
    function wp(p) { var g = 0.61; return Math.pow(p, g) / Math.pow(Math.pow(p, g) + Math.pow(1 - p, g), 1 / g); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 240, view ? 'The probability weighting function: decision weight against stated probability' : 'The prospect theory value function, steeper for losses than for gains'), svg = A.svg, fs = A.fs, W = A.W;
      if (!view) {
        var ym = v(-100) * 1.05, o = wide({ L: 54, R: W - 16, T: 14, B: 200, x0: -100, x1: 100, y0: ym, y1: -ym * 0.6, xl: 'gain or loss (£)', yl: 'felt value', yt: [], xt: [[-100, '−100'], [-50, '−50'], [0, '0'], [50, '50'], [100, '100']] }, W);
        if (o.y1 < 70) o.y1 = 70; var ax = plotAxes(svg, c, fs, o);
        el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.border }, svg); el('line', { x1: ax.X(0), y1: o.T, x2: ax.X(0), y2: o.B, stroke: c.border }, svg);
        fplot(svg, ax, o, function (x) { return x; }, { stroke: c.muted, 'stroke-dasharray': '4 4' }, 50);
        fplot(svg, ax, o, v, { stroke: RED, 'stroke-width': 2.6 }, 300);
        out.innerHTML = 'Kahneman and Tversky found that people judge outcomes as <strong>gains or losses relative to a reference point</strong>, not as final wealth. The value function (red) is concave for gains, convex for losses, and steeper for losses: with loss aversion λ = ' + num(lam, 2) + ', losing £100 feels as bad as gaining about £' + num(Math.pow(lam, 1 / 0.88) * 100, 0) + ' feels good. So most people refuse a 50:50 bet to win £150 or lose £100, even though it has a positive expected value: its felt value is <strong>' + num(0.5 * v(150) + 0.5 * v(-100), 1) + '</strong>.' +
          NOTE + 'Parameters α = 0.88, λ = 2.25 from Tversky and Kahneman (1992); dashed line is the expected-value line.</span>';
      } else {
        var o2 = wide({ L: 54, R: W - 16, T: 14, B: 200, x0: 0, x1: 1, y0: 0, y1: 1, xl: 'stated probability', yl: 'decision weight', xt: [[0, '0'], [0.25, '0.25'], [0.5, '0.5'], [0.75, '0.75'], [1, '1']], yt: [[0, '0'], [0.5, '0.5'], [1, '1']] }, W, 480);
        var ax2 = plotAxes(svg, c, fs, o2);
        fplot(svg, ax2, o2, function (x) { return x; }, { stroke: c.muted, 'stroke-dasharray': '4 4' }, 50);
        fplot(svg, ax2, o2, wp, { stroke: PURPLE, 'stroke-width': 2.6 }, 300);
        out.innerHTML = 'People also distort probabilities. Small probabilities are <strong>overweighted</strong>: a 1% chance feels like ' + pct(wp(0.01), 1) + ', which helps explain why people buy both lottery tickets and insurance. Moderate and large probabilities are <strong>underweighted</strong>: 99% feels like ' + pct(wp(0.99), 0) + ', so certainty gets a premium. This is the <strong>certainty effect</strong>: removing the last 1% of risk is valued far more than reducing risk from 50% to 49%.' +
          NOTE + 'Weighting function with γ = 0.61 from Tversky and Kahneman (1992).</span>';
      }
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: relative and absolute risk
     ----------------------------------------------------------------------- */
  FIG['fig-ce10-risk'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var base = 2, rr = 2;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ce10-rk-b', label: 'Baseline risk (per 1000)', min: 1, max: 100, step: 1, value: base, unit: '', onChange: function (x) { base = x; draw(); } });
    FIG.slider(ctr, { id: 'ce10-rk-r', label: 'Relative risk', min: 1, max: 4, step: 0.1, value: rr, unit: '×', onChange: function (x) { rr = x; draw(); } });
    var out = readout(container);
    function draw() {
      var n1 = Math.round(Math.min(1000, base * rr)), extra = n1 - base;
      var c = C(), nar = (svgWrap.clientWidth || container.clientWidth || 700) < 560, A = newSVG(svgWrap, container, nar ? 290 : 190, 'Two arrays of 1000 people showing how many are affected without and with an exposure'), svg = A.svg, fs = A.fs, W = A.W;
      var cols = 40, rows = 25, gap = 24, cs = nar ? Math.min((W - 20) / cols, 5.2) : Math.min((W - 3 * gap) / (2 * cols), 6.4);
      [[base, 'without the exposure', BLUE, 0], [n1, 'with the exposure', RED, base]].forEach(function (g, gi) {
        var x0 = nar ? (W - cols * cs) / 2 : gi ? W / 2 + gap / 2 : W / 2 - gap / 2 - cols * cs, y0 = nar ? 20 + gi * (rows * cs + 26) : 22;
        txt(svg, x0 + cols * cs / 2, y0 - 6, g[1] + ': ' + g[0] + ' in 1000', { size: fs(9), fill: c.ink });
        for (var i = 0; i < 1000; i++) el('rect', { x: x0 + (i % cols) * cs + 0.4, y: y0 + Math.floor(i / cols) * cs + 0.4, width: cs - 0.8, height: cs - 0.8, fill: i < g[0] ? (gi && i >= g[3] ? RED : BLUE) : c.faint, 'fill-opacity': i < g[0] ? 0.9 : 0.35 }, svg);
      });
      out.innerHTML = 'A headline says an exposure “' + (rr >= 2 ? 'raises the risk by ' + Math.round((rr - 1) * 100) + '%' : 'raises the risk by ' + Math.round((rr - 1) * 100) + '%') + '”. That <strong>relative risk</strong> sounds alarming, but what matters for a decision is the <strong>absolute risk</strong>: here from ' + base + ' to ' + n1 + ' in 1000, or <strong>' + extra + ' extra case' + (extra === 1 ? '' : 's') + ' per 1000 people</strong>. Equivalently, about ' + (extra > 0 ? Math.round(1000 / extra).toLocaleString('en-GB') : '∞') + ' people would need the exposure for one extra case. Showing risk as counts of people, as here, helps readers judge it correctly.' +
        NOTE + 'Illustrative numbers.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-ce10'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The St Petersburg game has expected payout…', options: ['Infinite', '£2', '£20', 'Zero'], answer: 0, explanation: 'Each outcome contributes £1.' },
      { question: 'Bernoulli resolved the paradox with…', options: ['Diminishing marginal utility', 'Loss aversion', 'Bayes’ rule', 'The central limit theorem'], answer: 0, explanation: 'Logarithmic utility.' },
      { question: 'A certainty equivalent is…', options: ['The sure amount as good as a gamble', 'The expected value', 'The worst outcome', 'The insurance premium'], answer: 0, explanation: 'Equal utility.' },
      { question: 'Loss aversion means…', options: ['Losses loom larger than equal gains', 'People avoid all risks', 'Probabilities are ignored', 'Gains are overweighted'], answer: 0, explanation: 'λ ≈ 2.' },
      { question: 'Prospect theory says small probabilities are…', options: ['Overweighted', 'Ignored', 'Weighted exactly', 'Underweighted'], answer: 0, explanation: 'Lotteries and insurance.' },
      { question: 'Risk rises from 2 to 4 in 1000. The absolute increase is…', options: ['2 in 1000', '100%', '2%', '50%'], answer: 0, explanation: 'The relative increase is 100%.' },
      { question: 'Natural frequencies are…', options: ['Counts like 8 out of 1000', 'Percentages', 'Odds ratios', 'P-values'], answer: 0, explanation: 'Gigerenzer and Hoffrage.' },
      { question: 'Von Neumann and Morgenstern axiomatised…', options: ['Expected utility', 'Prospect theory', 'Bayes factors', 'Randomisation'], answer: 0, explanation: '1944.' },
      { question: 'Number needed to harm for an extra 2 cases per 1000 is…', options: ['500', '2', '50', '1000'], answer: 0, explanation: '1000/2.' },
      { question: 'The certainty effect is…', options: ['Overvaluing the removal of the last bit of risk', 'Being certain of results', 'Ignoring certainty', 'A sampling bias'], answer: 0, explanation: '99% to 100% feels huge.' }
    ]);
  };
})();
