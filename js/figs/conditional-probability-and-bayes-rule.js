/* ==========================================================================
   RNLearn — Chance and Evidence | Conditional Probability and Bayes’ Rule, Part 2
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
  var SER_PART = 2;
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
    { name: 'Inverse probability', color: '#2563eb' },
    { name: 'Puzzles and courts', color: '#dc2626' },
    { name: 'Thinking in frequencies', color: '#0d9488' }
  ];
  var EVENTS = [
    { year: '1763', icon: '📜', era: 0, sec: 4, title: 'Bayes’ essay', text: 'Richard Price publishes Thomas Bayes’s essay on inferring a probability from observed outcomes, two years after Bayes’s death.' },
    { year: '1774', icon: '🇫🇷', era: 0, sec: 4, title: 'Laplace', text: 'Pierre-Simon Laplace independently develops inverse probability, and later applies it widely.' },
    { year: '1975', icon: '🚪', era: 1, sec: 6, title: 'The Monty Hall problem', text: 'Steve Selvin poses the problem in a letter to The American Statistician.' },
    { year: '1978', icon: '🩺', era: 2, sec: 5, title: 'Doctors and base rates', text: 'Casscells and colleagues find that most doctors and students at Harvard hospitals misjudge a positive test.' },
    { year: '1987', icon: '⚖️', era: 1, sec: 7, title: 'The prosecutor’s fallacy', text: 'Thompson and Schumann name the fallacy and show mock jurors fall for it.' },
    { year: '1990', icon: '📰', era: 1, sec: 6, title: 'Parade magazine', text: 'Marilyn vos Savant’s answer, switch, draws thousands of letters insisting she is wrong.' },
    { year: '1995', icon: '🔢', era: 2, sec: 5, title: 'Natural frequencies', text: 'Gigerenzer and Hoffrage show that people reason far better with counts than with percentages.' }
  ];
  FIG['fig-ce2-timeline'] = function (figEl) {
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
     Figure: updating on evidence, one test at a time
     ----------------------------------------------------------------------- */
  FIG['fig-ce2-upd'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var prior = 0.01, se = 0.9, sp = 0.95, H = [];
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ce2-up-p', label: 'Prior probability', min: 0.001, max: 0.5, step: 0.001, value: prior, unit: '', onChange: function (x) { prior = x; draw(); } });
    var row = div('', container); row.style.cssText = ROW_CSS;
    btn('Positive result', row).addEventListener('click', function () { if (H.length < 8) H.push(1); draw(); });
    btn('Negative result', row).addEventListener('click', function () { if (H.length < 8) H.push(0); draw(); });
    btn('Reset', row).addEventListener('click', function () { H = []; draw(); });
    var out = readout(container);
    function draw() {
      var P = [prior]; H.forEach(function (h) { var p = P[P.length - 1], l1 = h ? se : 1 - se, l0 = h ? 1 - sp : sp; P.push(p * l1 / (p * l1 + (1 - p) * l0)); });
      var c = C(), A = newSVG(svgWrap, container, 220, 'Bars showing the probability of having a disease before any test and after each test result'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 16, B: 180, x0: -0.5, x1: 8.5, y0: 0, y1: 1, xl: 'after test number', yl: 'probability of disease', xt: [[0, 'prior'], [1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6'], [7, '7'], [8, '8']], yt: [[0, '0'], [0.5, '0.5'], [1, '1']] }, W);
      var ax = plotAxes(svg, c, fs, o);
      P.forEach(function (p, i) { el('rect', { x: ax.X(i - 0.35), y: ax.Y(p), width: ax.X(0.7) - ax.X(0), height: ax.Y(0) - ax.Y(p), fill: i === 0 ? c.faint : H[i - 1] ? RED : GREEN, 'fill-opacity': 0.8 }, svg); txt(svg, ax.X(i), ax.Y(p) - 4, num(100 * p, p < 0.1 ? 1 : 0) + '%', { size: fs(8), fill: c.ink2 }); if (i) txt(svg, ax.X(i), o.B - 6, H[i - 1] ? '+' : '−', { size: fs(11), fill: '#fff', weight: 700 }); });
      var last = P[P.length - 1], LR = se / (1 - sp);
      out.innerHTML = 'Bayes’ rule: posterior ∝ prior × likelihood. A test with sensitivity ' + pct(se, 0) + ' and specificity ' + pct(sp, 0) + ' multiplies the <strong>odds</strong> of disease by ' + num(LR, 0) + ' after a positive result and by ' + num((1 - se) / sp, 2) + ' after a negative one. ' + (H.length ? 'After ' + H.length + ' result' + (H.length > 1 ? 's' : '') + ', the probability is <strong>' + pct(last) + '</strong>. ' : 'Press the buttons to add results. ') + 'Yesterday’s posterior becomes today’s prior: evidence accumulates, and with a rare condition a single positive is often not enough.' +
        NOTE + 'Tests assumed independent given disease status; sensitivity 90%, specificity 95%.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: medical test, natural frequencies
     ----------------------------------------------------------------------- */
  FIG['fig-ce2-test'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var prev = 1, se = 90, sp = 91;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ce2-te-p', label: 'Prevalence', min: 0.1, max: 30, step: 0.1, value: prev, unit: '%', onChange: function (x) { prev = x; draw(); } });
    FIG.slider(ctr, { id: 'ce2-te-se', label: 'Sensitivity', min: 50, max: 100, step: 1, value: se, unit: '%', onChange: function (x) { se = x; draw(); } });
    FIG.slider(ctr, { id: 'ce2-te-sp', label: 'Specificity', min: 50, max: 99.9, step: 0.1, value: sp, unit: '%', onChange: function (x) { sp = x; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), N = 1000, nar = (svgWrap.clientWidth || container.clientWidth || 700) < 560, A = newSVG(svgWrap, container, nar ? 225 : 320, 'An array of 1000 people coloured by disease status and test result'), svg = A.svg, fs = A.fs, W = A.W;
      var sick = Math.round(N * prev / 100), tp = Math.round(sick * se / 100), fn = sick - tp, fp = Math.round((N - sick) * (1 - sp / 100)), tn = N - sick - fp;
      var cols = nar ? 40 : 50, rows = N / cols, cs = Math.min((W - 30) / cols, 250 / rows), x0 = (W - cols * cs) / 2, y0 = 8, k = 0;
      [[tp, RED, 1], [fn, RED, 0.25], [fp, AMBER, 1], [tn, c.faint, 0.35]].forEach(function (g) { for (var i = 0; i < g[0]; i++, k++) { var r = Math.floor(k / cols), q = k % cols; el('rect', { x: x0 + q * cs + 0.5, y: y0 + r * cs + 0.5, width: cs - 1, height: cs - 1, rx: cs / 3, fill: g[1], 'fill-opacity': g[2] }, svg); } });
      var ly = y0 + rows * cs + 16, items = [[RED, 1, 'ill, test +: ' + tp], [RED, 0.25, 'ill, test −: ' + fn], [AMBER, 1, 'healthy, test +: ' + fp], [c.faint, 0.35, 'healthy, test −: ' + tn]];
      items.forEach(function (q, i) { var x = nar ? 10 + (i % 2) * W / 2 : x0 + i * (cols * cs / 4), y = nar ? ly + Math.floor(i / 2) * 15 : ly; el('rect', { x: x, y: y - 8, width: 10, height: 10, rx: 3, fill: q[0], 'fill-opacity': q[1] }, svg); txt(svg, x + 14, y + 1, q[2], { size: fs(9), fill: c.ink2, anchor: 'start' }); });
      var ppv = tp / Math.max(1, tp + fp);
      out.innerHTML = 'Of 1000 people tested, ' + sick + ' have the condition. The test catches ' + tp + ' of them, but also flags ' + fp + ' of the ' + (N - sick) + ' healthy people. So of the ' + (tp + fp) + ' positive results, only ' + tp + ' are real: the chance that a positive result means disease is <strong>' + pct(ppv) + '</strong>. When a condition is rare, false positives from the large healthy group can swamp the true positives. This is <strong>base-rate neglect</strong>, and counting people, as here, makes it much easier to see.' +
        NOTE + 'Counts rounded to whole people; each dot is one person.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the Monty Hall problem
     ----------------------------------------------------------------------- */
  FIG['fig-ce2-monty'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var n = 3, G = 0, WS = 0, WW = 0, r = rng(9), last = null;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ce2-mo-n', label: 'Number of doors', min: 3, max: 10, step: 1, value: n, unit: '', onChange: function (x) { n = x; G = WS = WW = 0; last = null; draw(); } });
    var row = div('', container); row.style.cssText = ROW_CSS;
    btn('Play 1 game', row).addEventListener('click', function () { play(1); });
    btn('Play 100 games', row).addEventListener('click', function () { play(100); });
    var out = readout(container);
    function play(m) { for (var i = 0; i < m; i++) { var car = Math.floor(r() * n), pick = Math.floor(r() * n), other; if (pick !== car) other = car; else { other = Math.floor(r() * (n - 1)); if (other >= pick) other++; } G++; if (pick === car) WS++; if (other === car) WW++; last = [car, pick, other]; } draw(); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 220, 'A row of doors from the last game showing the contestant’s pick, the opened doors and the remaining door, and bars of win rates for staying and switching'), svg = A.svg, fs = A.fs, W = A.W;
      var dw = Math.min(46, (W - 40) / n - 6), x0 = (W - n * (dw + 6)) / 2;
      for (var i = 0; i < n; i++) { var x = x0 + i * (dw + 6), open = last && i !== last[1] && i !== last[2]; el('rect', { x: x, y: 12, width: dw, height: 70, rx: 3, fill: open ? c.raised : '#92400e', 'fill-opacity': open ? 1 : 0.85, stroke: last && i === last[1] ? BLUE : c.ink2, 'stroke-width': last && i === last[1] ? 3 : 1 }, svg); txt(svg, x + dw / 2, 52, open ? '🐐' : last && i === last[2] ? '?' : i + 1, { size: fs(open ? 16 : 11), fill: open ? c.ink : '#fff' }); if (last && (i === last[1] || i === last[2])) txt(svg, x + dw / 2, 96, i === last[1] ? 'your pick' : 'switch?', { size: fs(8), fill: i === last[1] ? BLUE : GREEN }); }
      var bx = Math.max(60, W / 2 - 200), bw = Math.min(400, W - 2 * bx + 40);
      [['stay', G ? WS / G : 0, 1 / n, BLUE], ['switch', G ? WW / G : 0, (n - 1) / n, GREEN]].forEach(function (q, k) { var y = 120 + k * 40; txt(svg, bx - 8, y + 14, q[0], { size: fs(10), fill: c.ink2, anchor: 'end' }); el('rect', { x: bx, y: y, width: bw, height: 22, fill: c.raised, stroke: c.border }, svg); el('rect', { x: bx, y: y, width: bw * q[1], height: 22, fill: q[3], 'fill-opacity': 0.75 }, svg); el('line', { x1: bx + bw * q[2], y1: y - 4, x2: bx + bw * q[2], y2: y + 26, stroke: c.ink, 'stroke-width': 2 }, svg); txt(svg, bx + 6, y + 15, G ? pct(q[1], 0) : '', { size: fs(9), fill: c.ink, anchor: 'start' }); });
      out.innerHTML = 'A car is behind one of ' + n + ' doors and goats behind the rest. You pick a door; the host, who knows where the car is, opens ' + (n - 2) + ' other door' + (n > 3 ? 's' : '') + ' with goats, leaving one closed. Should you switch? Staying wins only if your first pick was right: <strong>1 in ' + n + '</strong>. Switching wins whenever it was wrong: <strong>' + (n - 1) + ' in ' + n + '</strong>. ' + (G ? 'After ' + G + ' games: stay won ' + WS + ' times, switch won ' + WW + ' times.' : 'Play some games to check.') + ' The host’s choice is not random; it carries information.' +
        NOTE + 'The host always opens all but one of the other doors, never revealing the car; black lines show the theoretical win rates.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the prosecutor's fallacy
     ----------------------------------------------------------------------- */
  FIG['fig-ce2-pros'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lp = -6, lN = 6.5;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ce2-pr-p', label: 'Chance an innocent person matches', min: -9, max: -3, step: 0.1, value: lp, unit: '', onChange: function (x) { lp = x; draw(); } });
    FIG.slider(ctr, { id: 'ce2-pr-n', label: 'People who could have done it', min: 2, max: 8, step: 0.1, value: lN, unit: '', onChange: function (x) { lN = x; draw(); } });
    var out = readout(container);
    function draw() {
      var p = Math.pow(10, lp), N = Math.round(Math.pow(10, lN)), inn = (N - 1) * p, pg = 1 / (1 + inn);
      setVal(container, 'ce2-pr-p', '1 in ' + sig2(1 / p)); setVal(container, 'ce2-pr-n', sig2(N));
      var c = C(), A = newSVG(svgWrap, container, 160, 'Dots for the people expected to match the evidence: one guilty person and the expected number of innocent matches'), svg = A.svg, fs = A.fs, W = A.W;
      var m = Math.min(60, Math.round(inn)), cols = Math.min(20, Math.floor((W - 40) / 22)), x0 = (W - cols * 22) / 2 + 11;
      el('circle', { cx: x0, cy: 26, r: 8, fill: RED }, svg); txt(svg, x0 + 14, 30, 'the guilty person', { size: fs(9), fill: RED, anchor: 'start' });
      for (var i = 0; i < m; i++) el('circle', { cx: x0 + (i % cols) * 22, cy: 56 + Math.floor(i / cols) * 22, r: 8, fill: BLUE, 'fill-opacity': 0.6 }, svg);
      if (m === 0) txt(svg, x0, 62, inn < 0.5 ? 'expected innocent matches: ' + sig2(inn) : '', { size: fs(9), fill: BLUE, anchor: 'start' });
      if (inn > 60) txt(svg, W / 2, 150, '… and ' + sig2(inn - 60) + ' more innocent matches', { size: fs(9), fill: BLUE });
      out.innerHTML = 'A suspect matches crime-scene evidence that only 1 in ' + sig2(1 / p) + ' innocent people would match. The prosecutor says: “the chance he is innocent is 1 in ' + sig2(1 / p) + '.” That is the <strong>prosecutor’s fallacy</strong>: it confuses P(match | innocent) with P(innocent | match). If ' + sig2(N) + ' people could have done it, we expect about <strong>' + sig2(inn) + '</strong> innocent people to match as well. With no other evidence, the chance the suspect is guilty is only <strong>' + pct(pg) + '</strong>. The opposite error, the defence attorney’s fallacy, ignores that the match still greatly raises the odds of guilt.' +
        NOTE + 'One guilty person among N possible culprits, each equally likely beforehand; no other evidence. Up to 60 innocent matches drawn.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-ce2'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'P(A | B) means…', options: ['The probability of A given that B happened', 'The probability of A and B', 'The probability of A or B', 'A divided by B'], answer: 0, explanation: 'Conditional probability.' },
      { question: 'P(A | B) equals…', options: ['P(A and B) / P(B)', 'P(A) × P(B)', 'P(B | A)', 'P(A) / P(B)'], answer: 0, explanation: 'The definition.' },
      { question: 'A rare disease (1%) and a 90%-accurate test: a positive result usually means…', options: ['Probably still healthy', 'Almost certainly ill', 'Exactly 90% chance of illness', '50% chance'], answer: 0, explanation: 'False positives dominate.' },
      { question: 'In the Monty Hall problem with 3 doors, switching wins…', options: ['2/3 of the time', '1/2 of the time', '1/3 of the time', 'Always'], answer: 0, explanation: 'It wins whenever the first pick was wrong.' },
      { question: 'The prosecutor’s fallacy confuses…', options: ['P(evidence | innocent) with P(innocent | evidence)', 'Guilt with innocence', 'Mean with median', 'Sample with population'], answer: 0, explanation: 'Transposing the conditional.' },
      { question: 'Who published Bayes’s essay?', options: ['Richard Price', 'Laplace', 'Newton', 'Pascal'], answer: 0, explanation: '1763, after Bayes’s death.' },
      { question: 'In odds form, Bayes’ rule says posterior odds equal…', options: ['Prior odds × likelihood ratio', 'Prior odds + likelihood', 'Likelihood alone', 'Prior odds ÷ likelihood ratio'], answer: 0, explanation: 'Multiply by the likelihood ratio.' },
      { question: 'Natural frequencies help because…', options: ['Counts make the base rate visible', 'They are more accurate', 'They avoid fractions entirely', 'They change the answer'], answer: 0, explanation: 'Gigerenzer and Hoffrage, 1995.' },
      { question: 'A second independent positive test makes disease…', options: ['More likely', 'Less likely', 'Unchanged', 'Certain'], answer: 0, explanation: 'Today’s posterior is tomorrow’s prior.' },
      { question: 'Sensitivity is…', options: ['P(positive | ill)', 'P(ill | positive)', 'P(negative | healthy)', 'P(healthy)'], answer: 0, explanation: 'Specificity is P(negative | healthy).' }
    ]);
  };
})();
