/* ==========================================================================
   RNLearn — Chance and Evidence | Testing Hypotheses, Part 6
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
  var SER_PART = 6;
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
    { name: 'Early tests', color: '#b45309' },
    { name: 'Fisher', color: '#2563eb' },
    { name: 'Neyman–Pearson and after', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1710', icon: '👶', era: 0, sec: 3, title: 'Arbuthnot’s births', text: 'John Arbuthnot notes that more boys than girls were christened in London in each of 82 years, and argues this cannot be chance.' },
    { year: '1900', icon: '🧮', era: 0, sec: 4, title: 'Pearson’s chi-squared', text: 'Karl Pearson introduces the chi-squared test of how well data fit a model, with a p-value.' },
    { year: '1925', icon: '📗', era: 1, sec: 4, title: 'Statistical Methods for Research Workers', text: 'Ronald Fisher’s book popularises significance tests and the 5% threshold.' },
    { year: '1933', icon: '⚔️', era: 2, sec: 5, title: 'Neyman and Pearson', text: 'Jerzy Neyman and Egon Pearson frame testing as a decision between hypotheses with two kinds of error.' },
    { year: '1935', icon: '☕', era: 1, sec: 3, title: 'The lady tasting tea', text: 'Fisher’s Design of Experiments opens with a test of a lady’s claim to taste whether milk was poured first.' },
    { year: '1962', icon: '🔋', era: 2, sec: 6, title: 'Underpowered studies', text: 'Jacob Cohen finds that most psychology studies have little chance of detecting medium-sized effects.' },
    { year: '2016', icon: '📢', era: 2, sec: 8, title: 'The ASA statement', text: 'The American Statistical Association issues its first formal statement on what p-values do and do not mean.' }
  ];
  FIG['fig-ce6-timeline'] = function (figEl) {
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
     Figure: the lady tasting tea
     ----------------------------------------------------------------------- */
  FIG['fig-ce6-tea'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var k = 4;
    var P = [0, 1, 2, 3, 4].map(function (j) { return Math.exp(lchoose(4, j) + lchoose(4, 4 - j) - lchoose(8, 4)); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ce6-te-k', label: 'Milk-first cups she identifies correctly', min: 0, max: 4, step: 1, value: k, unit: ' of 4', onChange: function (x) { k = x; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'Eight cups of tea, and a bar chart of the chance of each number of correct identifications if the lady is only guessing'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var cx0 = nar ? W / 2 - 4 * 34 + 17 : 60, cy = 30;
      for (var i = 0; i < 8; i++) { var milk = [0, 2, 3, 6].indexOf(i) >= 0, guess = milk ? [0, 2, 3, 6].indexOf(i) < k : [1, 4, 5, 7].indexOf(i) < 4 - k, x = nar ? cx0 + i * 34 : cx0 + (i % 4) * 40, y = nar ? cy : cy + Math.floor(i / 4) * 50; el('path', { d: 'M' + (x - 12) + ' ' + (y - 10) + ' L' + (x + 12) + ' ' + (y - 10) + ' L' + (x + 9) + ' ' + (y + 12) + ' L' + (x - 9) + ' ' + (y + 12) + ' Z', fill: milk ? '#f5e6c8' : '#a16207', stroke: c.ink2 }, svg); if (guess) el('circle', { cx: x, cy: y + 22, r: 3.5, fill: GREEN }, svg); }
      txt(svg, nar ? W / 2 : cx0 + 60, nar ? cy + 40 : cy + 100, 'pale: milk first; green dot: her pick for milk first', { size: fs(8), fill: c.ink2 });
      var bx = nar ? 40 : W * 0.45, bw = nar ? W - 60 : W * 0.5, by = nar ? 92 : 20, bh = nar ? 100 : 160;
      P.forEach(function (p, j) { var h = p / 0.6 * bh, x = bx + j * bw / 5; el('rect', { x: x + 4, y: by + bh - h, width: bw / 5 - 8, height: h, fill: j >= k ? AMBER : BLUE, 'fill-opacity': 0.8 }, svg); txt(svg, x + bw / 10, by + bh + 12, j, { size: fs(9), fill: c.ink2 }); txt(svg, x + bw / 10, by + bh - h - 4, Math.round(p * 70) + '/70', { size: fs(8), fill: c.ink2 }); });
      txt(svg, bx + bw / 2, by + bh + 26, 'correct milk-first picks if guessing', { size: fs(9), fill: c.ink2 });
      var pv = 0; for (var j = k; j <= 4; j++) pv += P[j];
      out.innerHTML = 'A lady claims she can tell whether milk or tea was poured first. Fisher’s test: eight cups, four of each, in random order; she must pick the four milk-first cups. If she is only guessing (the <strong>null hypothesis</strong>), each of the 70 ways of choosing four cups is equally likely. The chance of doing at least as well as ' + k + ' correct by luck alone is <strong>' + Math.round(pv * 70) + '/70 = ' + num(pv, 3) + '</strong>: the <strong>p-value</strong>. ' + (k === 4 ? 'Only a perfect score, with p = 1/70 ≈ 0.014, would be convincing.' : 'That is quite likely by guessing, so it is weak evidence of skill.') +
        NOTE + 'Hypergeometric probabilities: C(4, j) C(4, 4 − j)/C(8, 4).</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: p-value for a coin
     ----------------------------------------------------------------------- */
  FIG['fig-ce6-p'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var n = 100, h = 60, two = true;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ce6-p-n', label: 'Tosses', min: 10, max: 400, step: 1, value: n, unit: '', onChange: function (x) { n = x; if (h > n) h = n; draw(); } });
    FIG.slider(ctr, { id: 'ce6-p-h', label: 'Heads observed', min: 0, max: 400, step: 1, value: h, unit: '', onChange: function (x) { h = Math.min(x, n); draw(); } });
    var act = buttons(container, ['Two-sided', 'One-sided'], function (q) { two = q === 0; act(q); draw(); });
    var out = readout(container);
    function draw() {
      setVal(container, 'ce6-p-h', String(h));
      var d = Math.abs(h - n / 2), xs = [], ps = [], pval = 0;
      for (var k = 0; k <= n; k++) { var p = binom(n, k, 0.5), ext = two ? Math.abs(k - n / 2) >= d - 1e-9 : k >= h; xs.push(k); ps.push(p); if (ext) pval += p; }
      pval = Math.min(1, pval);
      var c = C(), A = newSVG(svgWrap, container, 220, 'The distribution of heads for a fair coin, with outcomes at least as extreme as the observed count shaded'), svg = A.svg, fs = A.fs, W = A.W;
      var mx = binom(n, Math.round(n / 2), 0.5) * 1.15, o = wide({ L: 54, R: W - 16, T: 14, B: 180, x0: -0.5, x1: n + 0.5, y0: 0, y1: mx, xl: 'number of heads if the coin is fair', yl: 'probability' }, W);
      var ax = plotAxes(svg, c, fs, o);
      xs.forEach(function (k, i) { var ext = two ? Math.abs(k - n / 2) >= d - 1e-9 : k >= h; el('rect', { x: ax.X(k - 0.45), y: ax.Y(ps[i]), width: Math.max(0.6, ax.X(0.9) - ax.X(0)), height: ax.Y(0) - ax.Y(ps[i]), fill: ext ? RED : BLUE, 'fill-opacity': ext ? 0.85 : 0.5 }, svg); });
      el('line', { x1: ax.X(h), y1: o.T, x2: ax.X(h), y2: o.B, stroke: c.ink, 'stroke-dasharray': '3 3' }, svg);
      out.innerHTML = 'Is the coin fair? Assume it is (the null hypothesis) and ask how surprising ' + h + ' heads in ' + n + ' tosses would be. The <strong>p-value</strong> is the probability, if the null is true, of a result at least as extreme as the one observed (red): here <strong>' + pv(pval) + '</strong>' + (two ? ', counting extremes in both directions' : ', counting only results with as many heads or more') + '. ' + (pval < 0.05 ? 'This is below 0.05, so by convention the result is called “statistically significant”.' : 'This is above 0.05: the data are quite compatible with a fair coin.') + ' A p-value is <em>not</em> the probability that the coin is fair.' +
        NOTE + 'Exact binomial test with p = 0.5.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: two kinds of error
     ----------------------------------------------------------------------- */
  FIG['fig-ce6-err'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var d = 0.5, n = 25, a = 0.05;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ce6-er-d', label: 'True effect (in SDs)', min: 0, max: 1.5, step: 0.01, value: d, unit: '', onChange: function (x) { d = x; draw(); } });
    FIG.slider(ctr, { id: 'ce6-er-n', label: 'Sample size', min: 4, max: 100, step: 1, value: n, unit: '', onChange: function (x) { n = x; draw(); } });
    FIG.slider(ctr, { id: 'ce6-er-a', label: 'Significance level α', min: 0.001, max: 0.2, step: 0.001, value: a, unit: '', onChange: function (x) { a = x; draw(); } });
    var out = readout(container);
    function zq(p) { var lo = -8, hi = 8; for (var i = 0; i < 60; i++) { var m = (lo + hi) / 2; if (ncdf(m) < p) lo = m; else hi = m; } return (lo + hi) / 2; }
    function draw() {
      var se = 1 / Math.sqrt(n), cr = zq(1 - a) * se, mu1 = d, power = 1 - ncdf((cr - mu1) / se);
      var c = C(), A = newSVG(svgWrap, container, 230, 'Two bell curves for the sample mean, under no effect and under the true effect, with a threshold: the area of the first beyond it is the false-positive rate, the area of the second below it is the false-negative rate'), svg = A.svg, fs = A.fs, W = A.W;
      var x0 = -4 * se, x1 = Math.max(mu1 + 4 * se, cr + se), o = wide({ L: 40, R: W - 16, T: 14, B: 185, x0: x0, x1: x1, y0: 0, y1: npdf(0, 0, se) * 1.15, xl: 'sample mean difference (SD units)', yl: '', yt: [] }, W, 640, 40);
      var ax = plotAxes(svg, c, fs, o);
      function shade(m, lo, hi, col) { var p = 'M' + ax.X(lo) + ' ' + ax.Y(0); for (var x = lo; x <= hi; x += (x1 - x0) / 300) p += ' L' + ax.X(x).toFixed(1) + ' ' + ax.Y(npdf(x, m, se)).toFixed(1); p += ' L' + ax.X(hi) + ' ' + ax.Y(0) + ' Z'; el('path', { d: p, fill: col, 'fill-opacity': 0.35 }, svg); }
      shade(0, cr, x1, RED); shade(mu1, x0, cr, AMBER);
      fplot(svg, ax, o, function (x) { return npdf(x, 0, se); }, { stroke: BLUE, 'stroke-width': 2 }, 300);
      fplot(svg, ax, o, function (x) { return npdf(x, mu1, se); }, { stroke: GREEN, 'stroke-width': 2 }, 300);
      el('line', { x1: ax.X(cr), y1: o.T, x2: ax.X(cr), y2: o.B, stroke: c.ink, 'stroke-width': 1.6 }, svg);
      txt(svg, ax.X(cr) + 4, o.T + 10, 'reject the null →', { size: fs(9), fill: c.ink, anchor: 'start' });
      out.innerHTML = 'Neyman and Pearson framed a test as a decision with two possible errors. If there is no effect (blue curve), the chance of wrongly declaring one is the <strong>type I error</strong> rate α = ' + num(a, 3) + ' (red). If the true effect is ' + num(d, 2) + ' standard deviations (green curve), the chance of missing it is the <strong>type II error</strong> rate β = <strong>' + pct(1 - power) + '</strong> (amber), and the <strong>power</strong> to detect it is <strong>' + pct(power) + '</strong>. Making α smaller reduces false alarms but increases misses; only a larger sample or a larger effect reduces both.' +
        NOTE + 'One-sided z-test for a mean difference with known SD 1 and n observations.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: power curves
     ----------------------------------------------------------------------- */
  FIG['fig-ce6-pow'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var d = 0.5;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ce6-po-d', label: 'Effect size d', min: 0.1, max: 1.2, step: 0.01, value: d, unit: '', onChange: function (x) { d = x; draw(); } });
    var out = readout(container);
    function pw(dd, n) { var se = Math.sqrt(2 / n), z = 1.959964; return 1 - ncdf(z - dd / se) + ncdf(-z - dd / se); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'Power of a two-group comparison against the number of people per group, for small, medium and large effects and for the chosen effect'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 190, x0: 0, x1: 2.5, y0: 0, y1: 1, xl: 'people per group (log scale)', yl: 'power', xt: [[0.5, '3'], [1, '10'], [1.5, '30'], [2, '100'], [2.5, '300']], yt: [[0, '0'], [0.5, '0.5'], [0.8, '0.8'], [1, '1']] }, W);
      var ax = plotAxes(svg, c, fs, o);
      el('line', { x1: o.L, y1: ax.Y(0.8), x2: o.R, y2: ax.Y(0.8), stroke: c.muted, 'stroke-dasharray': '4 4' }, svg);
      [[0.2, c.faint], [0.5, c.faint], [0.8, c.faint]].forEach(function (q) { fplot(svg, ax, o, function (x) { return pw(q[0], Math.pow(10, x)); }, { stroke: q[1], 'stroke-width': 1.4 }, 150); var n5 = 2 * 3.84 / (q[0] * q[0]), lx = Math.log10(n5); if (lx < 2.4) txt(svg, ax.X(lx) + 5, ax.Y(0.45), 'd = ' + q[0], { size: fs(8), fill: c.muted, anchor: 'start' }); });
      fplot(svg, ax, o, function (x) { return pw(d, Math.pow(10, x)); }, { stroke: RED, 'stroke-width': 2.6 }, 200);
      var n80 = 2; while (pw(d, n80) < 0.8 && n80 < 100000) n80++;
      var n20 = pw(d, 20);
      out.innerHTML = 'Jacob Cohen called d = 0.2, 0.5 and 0.8 small, medium and large effects. To have an 80% chance (dashed line) of detecting an effect of d = ' + num(d, 2) + ' at the 5% level, you need about <strong>' + n80 + ' people per group</strong>. With 20 per group, a common size in older psychology studies, the power is only <strong>' + pct(n20, 0) + '</strong>. An underpowered study usually misses real effects, and when it does find one, it tends to exaggerate its size.' +
        NOTE + 'Two-sided two-sample z-test with equal groups and known SD.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-ce6'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'A p-value is the probability of…', options: ['Data at least this extreme if the null is true', 'The null being true', 'The alternative being true', 'Making an error'], answer: 0, explanation: 'It is computed assuming the null.' },
      { question: 'In the lady tasting tea, the chance of a perfect score by guessing is…', options: ['1/70', '1/16', '1/8', '1/2'], answer: 0, explanation: '70 ways to choose 4 of 8.' },
      { question: 'A type I error is…', options: ['Rejecting a true null', 'Missing a real effect', 'A calculation mistake', 'Using the wrong test'], answer: 0, explanation: 'A false positive.' },
      { question: 'Power is…', options: ['The chance of detecting a real effect', 'The p-value', 'The effect size', '1 − α'], answer: 0, explanation: '1 − β.' },
      { question: 'Who popularised the 5% threshold?', options: ['Ronald Fisher', 'Thomas Bayes', 'Karl Pearson', 'Laplace'], answer: 0, explanation: 'Statistical Methods for Research Workers, 1925.' },
      { question: 'Increasing sample size…', options: ['Increases power', 'Increases α', 'Decreases power', 'Has no effect'], answer: 0, explanation: 'Narrower sampling distributions.' },
      { question: 'A statistically significant result is always…', options: ['None of these', 'Important', 'Large', 'True'], answer: 0, explanation: 'Significance is not importance.' },
      { question: 'Neyman and Pearson introduced…', options: ['Type I and II errors and power', 'Bayes’ rule', 'The bootstrap', 'The chi-squared test'], answer: 0, explanation: '1933.' },
      { question: 'Arbuthnot’s 1710 argument concerned…', options: ['More boys than girls being born', 'Coin tosses', 'Dice', 'Insurance'], answer: 0, explanation: '82 years of London christenings.' },
      { question: 'With 20 per group and d = 0.5, power is roughly…', options: ['About 35%', 'About 80%', 'About 95%', 'About 5%'], answer: 0, explanation: 'Underpowered.' }
    ]);
  };
})();
