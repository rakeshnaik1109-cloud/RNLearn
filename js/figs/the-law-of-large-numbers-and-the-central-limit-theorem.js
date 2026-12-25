/* ==========================================================================
   RNLearn — Chance and Evidence | The Law of Large Numbers and the Central Limit Theorem, Part 4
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
  var SER_PART = 4;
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
    { name: 'Laws of averages', color: '#2563eb' },
    { name: 'The central limit theorem', color: '#0d9488' },
    { name: 'Limits and pitfalls', color: '#dc2626' }
  ];
  var EVENTS = [
    { year: '1713', icon: '📈', era: 0, sec: 3, title: 'Bernoulli’s theorem', text: 'Jacob Bernoulli proves that observed frequencies converge on the true probability; he called it his golden theorem.' },
    { year: '1810–12', icon: '🔔', era: 1, sec: 5, title: 'Laplace’s limit theorem', text: 'Laplace shows that sums of many independent errors are approximately normal, whatever their own distribution.' },
    { year: '1867', icon: '📏', era: 0, sec: 4, title: 'Chebyshev’s inequality', text: 'Pafnuty Chebyshev bounds how far an average can stray, giving a simple proof of the law of large numbers.' },
    { year: '1901', icon: '✔️', era: 1, sec: 5, title: 'Lyapunov’s proof', text: 'Aleksandr Lyapunov proves the central limit theorem under general conditions.' },
    { year: '1963', icon: '💹', era: 2, sec: 8, title: 'Wild prices', text: 'Benoit Mandelbrot argues that price changes have heavy tails that defeat normal models.' },
    { year: '1971', icon: '🧠', era: 2, sec: 6, title: 'The law of small numbers', text: 'Tversky and Kahneman find that people, even scientists, expect small samples to look like the population.' },
    { year: '2007', icon: '⚠️', era: 2, sec: 6, title: 'The most dangerous equation', text: 'Howard Wainer shows how ignoring the √n law misled school and health policy.' }
  ];
  FIG['fig-ce4-timeline'] = function (figEl) {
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

  function samp(kind, r) {
    if (kind === 0) return 1 + Math.floor(r() * 6);
    if (kind === 1) return r();
    if (kind === 2) return -Math.log(Math.max(1e-12, r()));
    if (kind === 3) return r() < 0.5 ? 0.2 * gauss(r) - 1 : 0.2 * gauss(r) + 1;
    return Math.tan(Math.PI * (r() - 0.5));
  }
  var KMEAN = [3.5, 0.5, 1, 0], KSD = [Math.sqrt(35 / 12), Math.sqrt(1 / 12), 1, Math.sqrt(1.04)];

  /* -----------------------------------------------------------------------
     Figure: the law of large numbers
     ----------------------------------------------------------------------- */
  FIG['fig-ce4-lln'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var seed = 1, N = 1000;
    var svgWrap = div('', container);
    var row = div('', container); row.style.cssText = ROW_CSS;
    btn('Roll again', row).addEventListener('click', function () { seed++; draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 240, 'Running averages of die rolls for six sequences against the number of rolls, inside a narrowing funnel of plus or minus two standard errors around 3.5'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 200, x0: 0, x1: 3, y0: 1, y1: 6, xl: 'number of rolls (log scale)', yl: 'average so far', xt: [[0, '1'], [1, '10'], [2, '100'], [3, '1000']] }, W);
      var ax = plotAxes(svg, c, fs, o), sd = KSD[0], up = '', dn = '';
      for (var n = 2; n <= N; n += 4) { up += (up ? ' L' : 'M') + ax.X(Math.log10(n)).toFixed(1) + ' ' + ax.Y(Math.min(6, 3.5 + 2 * sd / Math.sqrt(n))).toFixed(1); dn += (dn ? ' L' : 'M') + ax.X(Math.log10(n)).toFixed(1) + ' ' + ax.Y(Math.max(1, 3.5 - 2 * sd / Math.sqrt(n))).toFixed(1); }
      el('path', { d: up, fill: 'none', stroke: c.ink2, 'stroke-dasharray': '4 4' }, svg); el('path', { d: dn, fill: 'none', stroke: c.ink2, 'stroke-dasharray': '4 4' }, svg);
      var cols = [BLUE, RED, GREEN, AMBER, PURPLE, TEAL], fin = [], g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      for (var k = 0; k < 6; k++) { var r = rng(seed * 31 + k * 7), s = 0, d = ''; for (n = 1; n <= N; n++) { s += samp(0, r); if (n < 50 || n % 3 === 0) d += (d ? ' L' : 'M') + ax.X(Math.log10(n)).toFixed(1) + ' ' + ax.Y(s / n).toFixed(1); } fin.push(s / N); el('path', { d: d, fill: 'none', stroke: cols[k], 'stroke-width': 1.3 }, g); }
      el('line', { x1: o.L, y1: ax.Y(3.5), x2: o.R, y2: ax.Y(3.5), stroke: c.ink, 'stroke-width': 1.2 }, svg);
      out.innerHTML = 'Six people each roll a die ' + N + ' times and track their running average. The <strong>law of large numbers</strong> says each average gets closer and closer to the expected value 3.5. After ' + N + ' rolls they read ' + fin.map(function (f) { return num(f, 2); }).join(', ') + '. The dashed funnel shows ±2 standard errors, 2 × 1.71/√n: it narrows in proportion to 1/√n, so to halve the typical error you need four times as many rolls.' +
        NOTE + 'Simulated fair die; seeded random numbers.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the central limit theorem
     ----------------------------------------------------------------------- */
  FIG['fig-ce4-clt'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var kind = 2, n = 1, R = 3000;
    var NAMES = ['Die', 'Uniform', 'Skewed (waiting times)', 'Two humps'], LO = [1, 0, 0, -1.8], HI = [6, 1, 5, 1.8];
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ce4-cl-n', label: 'Sample size n', min: 1, max: 50, step: 1, value: n, unit: '', onChange: function (x) { n = x; draw(); } });
    var act = buttons(container, NAMES, function (q) { kind = q; act(q); draw(); });
    var out = readout(container);
    function draw() {
      var r = rng(77 + kind), M = [], m = KMEAN[kind], sd = KSD[kind], se = sd / Math.sqrt(n);
      for (var i = 0; i < R; i++) { var s = 0; for (var j = 0; j < n; j++) s += samp(kind, r); M.push(s / n); }
      var lo = LO[kind], hi = HI[kind], nb = 40, bw = (hi - lo) / nb, H = []; for (i = 0; i < nb; i++) H.push(0);
      M.forEach(function (v) { var b = Math.floor((v - lo) / bw); if (b >= 0 && b < nb) H[b]++; });
      var dens = H.map(function (h) { return h / R / bw; }), top = Math.max(Math.max.apply(null, dens), npdf(m, m, se)) * 1.1;
      var c = C(), A = newSVG(svgWrap, container, 230, 'A histogram of 3000 sample means with a normal curve overlaid'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 190, x0: lo, x1: hi, y0: 0, y1: top, xl: 'sample mean', yl: 'density' }, W);
      var ax = plotAxes(svg, c, fs, o);
      dens.forEach(function (d, b) { el('rect', { x: ax.X(lo + b * bw) + 0.5, y: ax.Y(d), width: Math.max(0.5, ax.X(bw) - ax.X(0) - 1), height: ax.Y(0) - ax.Y(d), fill: BLUE, 'fill-opacity': 0.7 }, svg); });
      if (n > 1) fplot(svg, ax, o, function (x) { return npdf(x, m, se); }, { stroke: RED, 'stroke-width': 2 }, 300);
      out.innerHTML = 'Take a sample of n values from a ' + NAMES[kind].toLowerCase() + ' distribution and work out its mean; repeat 3000 times. With n = 1 the histogram just shows the original distribution' + (kind >= 2 ? ', which is far from normal' : '') + '. As n grows, the sample means pile up in a <strong>bell curve</strong> (red) centred on ' + num(m, 2) + ', with standard deviation σ/√n = <strong>' + num(se, 3) + '</strong>. This is the <strong>central limit theorem</strong>. ' + (kind === 2 ? 'Skewed parents need larger n before the bell shape is convincing.' : 'Symmetric parents become normal very quickly.') +
        NOTE + '3000 simulated samples for each setting; normal curve with mean μ and standard deviation σ/√n.</span>';
    }
    act(kind); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the most dangerous equation (funnel)
     ----------------------------------------------------------------------- */
  FIG['fig-ce4-fun'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var r = rng(21), S = [], k = 10;
    for (var i = 0; i < 400; i++) { var n = Math.round(Math.exp(Math.log(10) + r() * Math.log(100))); S.push([n, 500 + 100 * gauss(r) / Math.sqrt(n)]); }
    var srt = S.slice().sort(function (a, b) { return b[1] - a[1]; });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ce4-fu-k', label: 'Highlight top and bottom', min: 5, max: 50, step: 1, value: k, unit: ' schools', onChange: function (x) { k = x; draw(); } });
    var out = readout(container);
    function draw() {
      var top = srt.slice(0, k), bot = srt.slice(-k), c = C(), A = newSVG(svgWrap, container, 240, 'Average test scores of 400 schools against the number of pupils tested, forming a funnel that is widest for small schools'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 200, x0: 1, x1: 3, y0: 400, y1: 600, xl: 'pupils tested (log scale)', yl: 'average score', xt: [[1, '10'], [1.5, '30'], [2, '100'], [2.5, '300'], [3, '1000']] }, W);
      var ax = plotAxes(svg, c, fs, o), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      fplot(svg, ax, o, function (x) { return 500 + 200 / Math.sqrt(Math.pow(10, x)); }, { stroke: c.muted, 'stroke-dasharray': '4 4' }, 100);
      fplot(svg, ax, o, function (x) { return 500 - 200 / Math.sqrt(Math.pow(10, x)); }, { stroke: c.muted, 'stroke-dasharray': '4 4' }, 100);
      S.forEach(function (p) { var t = top.indexOf(p) >= 0, b = bot.indexOf(p) >= 0; el('circle', { cx: ax.X(Math.log10(p[0])), cy: ax.Y(p[1]), r: t || b ? 3.5 : 2.2, fill: t ? GREEN : b ? RED : c.faint, 'fill-opacity': t || b ? 0.9 : 0.6 }, g); });
      var med = function (a) { var v = a.map(function (p) { return p[0]; }).sort(function (x, y) { return x - y; }); return v[Math.floor(v.length / 2)]; };
      out.innerHTML = 'Every school here is equally good: each pupil’s score is drawn from the same distribution, mean 500. Yet the top ' + k + ' schools (green) and the bottom ' + k + ' (red) are both dominated by <strong>small schools</strong>: median sizes ' + med(top) + ' and ' + med(bot) + ' pupils, against ' + med(S) + ' overall. Averages of small groups vary more, as σ/√n (dashed funnel). Howard Wainer called this “the most dangerous equation”: around 2000, noting that small schools topped the rankings, foundations spent heavily on creating small schools, without noticing that small schools also filled the bottom of the list.' +
        NOTE + 'Synthetic data: 400 schools of 10 to 1000 pupils, individual scores with SD 100; dashed lines at ±2 standard errors.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: why the house wins
     ----------------------------------------------------------------------- */
  FIG['fig-ce4-house'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var ln = 3;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ce4-ho-n', label: 'Number of £1 bets on red', min: 1, max: 7, step: 0.1, value: ln, unit: '', onChange: function (x) { ln = x; draw(); } });
    var out = readout(container);
    function draw() {
      var n = Math.round(Math.pow(10, ln)), p = 18 / 37, mu = n * (1 - 2 * p), sd = 2 * Math.sqrt(n * p * (1 - p)), plose = ncdf((0 - mu) / sd);
      setVal(container, 'ce4-ho-n', sig2(n));
      var c = C(), A = newSVG(svgWrap, container, 220, 'The distribution of the casino’s total profit after the chosen number of bets, with the area where the casino loses shaded'), svg = A.svg, fs = A.fs, W = A.W;
      var lo = mu - 4 * sd, hi = mu + 4 * sd, o = wide({ L: 54, R: W - 16, T: 14, B: 180, x0: lo, x1: hi, y0: 0, y1: 1.15 * npdf(mu, mu, sd), xl: 'casino’s profit (£)', yl: 'density', yt: [] }, W);
      var ax = plotAxes(svg, c, fs, o);
      if (lo < 0) { var d = 'M' + ax.X(lo) + ' ' + ax.Y(0); for (var x = lo; x <= Math.min(0, hi); x += (hi - lo) / 200) d += ' L' + ax.X(x).toFixed(1) + ' ' + ax.Y(npdf(x, mu, sd)).toFixed(1); d += ' L' + ax.X(Math.min(0, hi)) + ' ' + ax.Y(0) + ' Z'; el('path', { d: d, fill: RED, 'fill-opacity': 0.3 }, svg); }
      fplot(svg, ax, o, function (x) { return npdf(x, mu, sd); }, { stroke: BLUE, 'stroke-width': 2.2 }, 200);
      if (0 > lo && 0 < hi) { el('line', { x1: ax.X(0), y1: o.T, x2: ax.X(0), y2: o.B, stroke: c.ink2, 'stroke-dasharray': '3 3' }, svg); txt(svg, ax.X(0) - 4, o.T + 10, 'break even', { size: fs(9), fill: c.ink2, anchor: 'end' }); }
      out.innerHTML = 'A bet on red at European roulette wins with probability 18/37, so the casino’s expected profit is about 2.7p per £1 bet. After ' + sig2(n) + ' bets, its expected profit is <strong>£' + sig2(mu) + '</strong>, with a spread of about £' + sig2(sd) + '. The chance that the casino is behind is <strong>' + (plose < 1e-6 ? 'essentially zero' : pct(plose)) + '</strong>. The expected profit grows like n, but the spread only like √n, so over many bets the casino’s edge becomes a near certainty. Insurance companies rely on the same law.' +
        NOTE + 'Normal approximation to the total of n independent £1 bets on red at a single-zero wheel.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: when averages fail (Cauchy)
     ----------------------------------------------------------------------- */
  FIG['fig-ce4-cau'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var seed = 3, N = 5000;
    var svgWrap = div('', container);
    var row = div('', container); row.style.cssText = ROW_CSS;
    btn('New samples', row).addEventListener('click', function () { seed++; draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 240, 'Running averages of samples from a normal distribution, which settle at zero, and from a heavy-tailed Cauchy distribution, which keep jumping'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 200, x0: 0, x1: Math.log10(N), y0: -4, y1: 4, xl: 'number of values', yl: 'running average', xt: [[0, '1'], [1, '10'], [2, '100'], [3, '1000']] }, W);
      var ax = plotAxes(svg, c, fs, o), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), jumps = 0;
      for (var k = 0; k < 3; k++) { var r = rng(seed * 11 + k), sn = 0, sc = 0, dn = '', dc = '', prev = 0; for (var n = 1; n <= N; n++) { sn += gauss(r); var v = samp(4, r); sc += v; if (Math.abs(v) > 1000) jumps++; var x = ax.X(Math.log10(n)).toFixed(1); dn += (n > 1 ? ' L' : 'M') + x + ' ' + ax.Y(sn / n).toFixed(1); dc += (n > 1 ? ' L' : 'M') + x + ' ' + ax.Y(Math.max(-5, Math.min(5, sc / n))).toFixed(1); } el('path', { d: dn, fill: 'none', stroke: BLUE, 'stroke-width': 1.3 }, g); el('path', { d: dc, fill: 'none', stroke: RED, 'stroke-width': 1.3 }, g); }
      el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.ink2, 'stroke-dasharray': '3 3' }, svg);
      if (W >= 560) vleg(svg, [[BLUE, 'normal values'], [RED, 'Cauchy values']], o.R - 130, o.T + 10, fs, c.ink2);
      out.innerHTML = 'Both distributions are symmetric about zero and bell-shaped near the middle. The averages of normal values (blue) settle down as the law of large numbers promises. The averages of <strong>Cauchy</strong> values (red) never settle: every so often a single enormous value (' + jumps + ' values beyond ±1000 here) yanks the average away. The Cauchy distribution has no mean, and the average of n Cauchy values has exactly the same distribution as a single one. Heavy tails like this, in milder forms, appear in financial returns, insurance losses and network traffic.' + (W < 560 ? ' Blue: normal; red: Cauchy.' : '') +
        NOTE + 'Three sequences of each, 5000 values; standard normal and standard Cauchy; logarithmic horizontal axis.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-ce4'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The law of large numbers says that…', options: ['Sample averages approach the expected value', 'Every outcome evens out', 'Large numbers are more likely', 'Sums become normal'], answer: 0, explanation: 'Bernoulli, 1713.' },
      { question: 'The central limit theorem says that…', options: ['Sums and averages of many independent values are approximately normal', 'All data are normal', 'Averages equal the median', 'Large samples are unbiased'], answer: 0, explanation: 'Whatever the parent distribution, given finite variance.' },
      { question: 'The standard error of a mean of n values is…', options: ['σ/√n', 'σ/n', 'σ√n', 'σ'], answer: 0, explanation: 'The √n law.' },
      { question: 'To halve the standard error you need…', options: ['Four times the sample size', 'Twice the sample size', 'Half the sample size', 'Ten times the sample size'], answer: 0, explanation: '√4 = 2.' },
      { question: 'Why do small schools top and bottom league tables?', options: ['Their averages vary more', 'They are better and worse', 'They cheat', 'They have fewer subjects'], answer: 0, explanation: 'Wainer’s most dangerous equation.' },
      { question: 'A casino’s profit becomes nearly certain because…', options: ['Expected profit grows like n, spread like √n', 'Games are rigged', 'Gamblers tire', 'Variance shrinks with n'], answer: 0, explanation: 'Relative spread falls like 1/√n.' },
      { question: 'The Cauchy distribution’s sample mean…', options: ['Never settles down', 'Converges quickly', 'Is always zero', 'Is normal'], answer: 0, explanation: 'It has no mean.' },
      { question: 'Who first proved the CLT under general conditions?', options: ['Lyapunov', 'Newton', 'Pascal', 'Fisher'], answer: 0, explanation: '1901.' },
      { question: 'The “law of small numbers” describes…', options: ['Expecting small samples to resemble the population', 'Poisson counts', 'Rounding errors', 'Small probabilities'], answer: 0, explanation: 'Tversky and Kahneman, 1971.' },
      { question: 'Chebyshev’s inequality limits…', options: ['How often values lie far from the mean', 'The mean', 'The median', 'Sample size'], answer: 0, explanation: 'At most 1/k² beyond k SDs.' }
    ]);
  };
})();
