/* ==========================================================================
   RNLearn — Chance and Evidence | Bayesian Inference, Part 8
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
  var SER_PART = 8;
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
    { name: 'Inverse probability', color: '#b45309' },
    { name: 'Eclipse', color: '#64748b' },
    { name: 'Bayesian revival', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1763', icon: '📜', era: 0, sec: 3, title: 'Bayes’s essay', text: 'Richard Price publishes Thomas Bayes’s essay on inferring the chance of an event from how often it has happened.' },
    { year: '1774', icon: '🇫🇷', era: 0, sec: 3, title: 'Laplace', text: 'Pierre-Simon Laplace independently develops inverse probability and applies it to science.' },
    { year: '1939', icon: '🌍', era: 1, sec: 5, title: 'Jeffreys', text: 'Harold Jeffreys’s Theory of Probability keeps Bayesian methods alive in physics and geophysics.' },
    { year: '1953', icon: '🎲', era: 1, sec: 7, title: 'Metropolis algorithm', text: 'Metropolis and colleagues invent a random-walk method for sampling complex distributions.' },
    { year: '1954', icon: '💭', era: 1, sec: 4, title: 'Savage', text: 'Leonard Savage grounds probability in personal belief and rational decision.' },
    { year: '1990', icon: '💻', era: 2, sec: 7, title: 'Gibbs sampling for statistics', text: 'Gelfand and Smith show how sampling makes Bayesian calculations practical.' },
    { year: '1995', icon: '⚖️', era: 2, sec: 8, title: 'Bayes factors', text: 'Kass and Raftery review Bayes factors for comparing hypotheses.' }
  ];
  FIG['fig-ce8-timeline'] = function (figEl) {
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
     Figure: prior times likelihood
     ----------------------------------------------------------------------- */
  FIG['fig-ce8-upd'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var a = 2, b = 2, k = 7, n = 10;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ce8-up-a', label: 'Prior: imagined successes', min: 1, max: 30, step: 1, value: a, unit: '', onChange: function (x) { a = x; draw(); } });
    FIG.slider(ctr, { id: 'ce8-up-b', label: 'Prior: imagined failures', min: 1, max: 30, step: 1, value: b, unit: '', onChange: function (x) { b = x; draw(); } });
    FIG.slider(ctr, { id: 'ce8-up-n', label: 'Trials', min: 0, max: 100, step: 1, value: n, unit: '', onChange: function (x) { n = x; if (k > n) k = n; draw(); } });
    FIG.slider(ctr, { id: 'ce8-up-k', label: 'Successes', min: 0, max: 100, step: 1, value: k, unit: '', onChange: function (x) { k = Math.min(x, n); draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'ce8-up-k', String(k));
      var pa = a + k, pb = b + n - k, xs = []; for (var i = 1; i < 400; i++) xs.push(i / 400);
      var lik = function (x) { return Math.exp(k * Math.log(x) + (n - k) * Math.log(1 - x) - (lgam(k + 1) + lgam(n - k + 1) - lgam(n + 2))); };
      var mx = 0; xs.forEach(function (x) { mx = Math.max(mx, betapdf(x, a, b), betapdf(x, pa, pb), n ? lik(x) : 0); });
      var c = C(), A = newSVG(svgWrap, container, 240, 'Prior, likelihood and posterior curves for an unknown success rate'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 40, R: W - 16, T: 14, B: 200, x0: 0, x1: 1, y0: 0, y1: mx * 1.1, xl: 'success rate θ', yl: 'density', yt: [] }, W);
      var ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, function (x) { return betapdf(x, a, b); }, { stroke: BLUE, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, 300);
      if (n) fplot(svg, ax, o, lik, { stroke: AMBER, 'stroke-width': 1.8 }, 300);
      fplot(svg, ax, o, function (x) { return betapdf(x, pa, pb); }, { stroke: RED, 'stroke-width': 2.6 }, 300);
      vleg(svg, [[BLUE, 'prior'], [AMBER, 'likelihood (data)'], [RED, 'posterior']], W < 560 ? o.L + 8 : o.L + 14, o.T + 8, fs, c.ink2);
      var mean = pa / (pa + pb), sd = Math.sqrt(pa * pb / ((pa + pb) * (pa + pb) * (pa + pb + 1)));
      out.innerHTML = 'We want an unknown success rate θ, such as the cure rate of a new treatment. The <strong>prior</strong> (blue) expresses belief before data, here as if we had already seen ' + (a - 1) + ' success' + (a === 2 ? '' : 'es') + ' and ' + (b - 1) + ' failure' + (b === 2 ? '' : 's') + '. The <strong>likelihood</strong> (amber) shows how well each θ explains ' + k + ' successes in ' + n + ' trials. Bayes’ rule multiplies them to give the <strong>posterior</strong> (red): a Beta(' + pa + ', ' + pb + ') distribution with mean <strong>' + num(mean, 3) + '</strong> and a 95% <strong>credible interval</strong> of about ' + num(Math.max(0, mean - 1.96 * sd), 2) + ' to ' + num(Math.min(1, mean + 1.96 * sd), 2) + '. With little data the prior matters; with lots of data the likelihood dominates.' +
        NOTE + 'Beta prior, binomial likelihood; likelihood scaled to unit area; interval by normal approximation.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: sequential updating
     ----------------------------------------------------------------------- */
  FIG['fig-ce8-seq'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var r = rng(5), th = 0.3, data = [];
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ce8-sq-t', label: 'True rate (hidden in real life)', min: 0.05, max: 0.95, step: 0.01, value: th, unit: '', onChange: function (x) { th = x; data = []; draw(); } });
    var row = div('', container); row.style.cssText = ROW_CSS;
    btn('1 trial', row).addEventListener('click', function () { add(1); });
    btn('10 trials', row).addEventListener('click', function () { add(10); });
    btn('100 trials', row).addEventListener('click', function () { add(100); });
    btn('Reset', row).addEventListener('click', function () { data = []; draw(); });
    var out = readout(container);
    function add(m) { for (var i = 0; i < m; i++) data.push(r() < th ? 1 : 0); draw(); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'Posterior distributions after successive batches of data, narrowing around the true rate'), svg = A.svg, fs = A.fs, W = A.W;
      var steps = [0, 1, 5, 20, 100, 500].filter(function (m) { return m <= data.length; }); if (steps[steps.length - 1] !== data.length) steps.push(data.length);
      var curves = steps.map(function (m) { var s = 0; for (var i = 0; i < m; i++) s += data[i]; return [m, 1 + s, 1 + m - s]; });
      var mx = 0; curves.forEach(function (q) { for (var x = 0.005; x < 1; x += 0.005) mx = Math.max(mx, betapdf(x, q[1], q[2])); });
      var o = wide({ L: 40, R: W - 16, T: 14, B: 190, x0: 0, x1: 1, y0: 0, y1: Math.max(1.5, mx * 1.08), xl: 'success rate θ', yl: 'posterior density', yt: [] }, W);
      var ax = plotAxes(svg, c, fs, o);
      el('line', { x1: ax.X(th), y1: o.T, x2: ax.X(th), y2: o.B, stroke: c.ink, 'stroke-dasharray': '3 3' }, svg);
      curves.forEach(function (q, i) { var f = curves.length > 1 ? i / (curves.length - 1) : 1; fplot(svg, ax, o, function (x) { return betapdf(x, q[1], q[2]); }, { stroke: i === curves.length - 1 ? RED : PURPLE, 'stroke-opacity': 0.25 + 0.75 * f, 'stroke-width': i === curves.length - 1 ? 2.6 : 1.3 }, 300); });
      var L = curves[curves.length - 1], mean = L[1] / (L[1] + L[2]), sd = Math.sqrt(L[1] * L[2] / ((L[1] + L[2]) * (L[1] + L[2]) * (L[1] + L[2] + 1)));
      out.innerHTML = (data.length ? 'After <strong>' + data.length + '</strong> trials (' + (L[1] - 1) + ' successes), the posterior (red) has mean <strong>' + num(mean, 3) + '</strong> and spread ±' + num(sd, 3) + '. Earlier posteriors are paler.' : 'Starting from a flat prior: every rate is equally plausible. Add trials.') + ' Each posterior becomes the prior for the next batch, so learning is cumulative: the order of the data does not matter, only the totals. As data accumulate, the posterior narrows around the true rate (dashed line), as the law of large numbers promised.' +
        NOTE + 'Flat Beta(1, 1) prior; simulated trials.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: priors and disagreement
     ----------------------------------------------------------------------- */
  FIG['fig-ce8-pri'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var n = 0;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ce8-pr-n', label: 'Shared data: trials (60% successes)', min: 0, max: 500, step: 5, value: n, unit: '', onChange: function (x) { n = x; draw(); } });
    var out = readout(container);
    var P = [[1, 1, BLUE, 'agnostic'], [20, 5, GREEN, 'optimist'], [3, 15, AMBER, 'sceptic']];
    function draw() {
      var k = Math.round(0.6 * n), c = C(), A = newSVG(svgWrap, container, 230, 'Posteriors of three people who began with different priors, converging as shared data accumulate'), svg = A.svg, fs = A.fs, W = A.W;
      var mx = 0; P.forEach(function (p) { for (var x = 0.005; x < 1; x += 0.005) mx = Math.max(mx, betapdf(x, p[0] + k, p[1] + n - k)); });
      var o = wide({ L: 40, R: W - 16, T: 14, B: 190, x0: 0, x1: 1, y0: 0, y1: mx * 1.1, xl: 'success rate θ', yl: 'belief', yt: [] }, W);
      var ax = plotAxes(svg, c, fs, o);
      P.forEach(function (p) { fplot(svg, ax, o, function (x) { return betapdf(x, p[0] + k, p[1] + n - k); }, { stroke: p[2], 'stroke-width': 2.2 }, 300); });
      vleg(svg, P.map(function (p) { return [p[2], p[3]]; }), o.L + 8, o.T + 8, fs, c.ink2);
      var ms = P.map(function (p) { return (p[0] + k) / (p[0] + p[1] + n); });
      out.innerHTML = 'Three researchers start with different priors: an agnostic, an optimist who expects a high rate and a sceptic who expects a low one. Their current best estimates are ' + ms.map(function (m, i) { return P[i][3] + ' <strong>' + num(m, 2) + '</strong>'; }).join(', ') + '. ' + (n < 30 ? 'With little data they disagree, and the prior matters a lot.' : 'As shared data accumulate, the data overwhelm the priors and the three converge.') + ' Priors are often criticised as subjective, but they make assumptions explicit, and with enough evidence reasonable people end up agreeing.' +
        NOTE + 'Beta priors; data with 60% successes.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: MCMC random walk
     ----------------------------------------------------------------------- */
  FIG['fig-ce8-mc'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var step = 0.5, S = [], acc = 0, r = rng(3);
    function target(x) { return 0.6 * npdf(x, -1, 0.6) + 0.4 * npdf(x, 1.6, 0.8); }
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ce8-mc-s', label: 'Step size', min: 0.05, max: 5, step: 0.05, value: step, unit: '', onChange: function (x) { step = x; S = []; acc = 0; draw(); } });
    var row = div('', container); row.style.cssText = ROW_CSS;
    btn('100 steps', row).addEventListener('click', function () { run(100); });
    btn('5000 steps', row).addEventListener('click', function () { run(5000); });
    btn('Reset', row).addEventListener('click', function () { S = []; acc = 0; draw(); });
    var out = readout(container);
    function run(m) { var x = S.length ? S[S.length - 1] : -3; for (var i = 0; i < m; i++) { var y = x + step * gauss(r); if (r() < target(y) / target(x)) { x = y; acc++; } S.push(x); } draw(); }
    function draw() {
      var c = C(), nar = (svgWrap.clientWidth || container.clientWidth || 700) < 560, A = newSVG(svgWrap, container, 260, 'A histogram of samples from a random walk compared with the target distribution, and a trace of the walk'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 40, R: W - 16, T: 14, B: 140, x0: -4, x1: 5, y0: 0, y1: 0.5, xl: '', yl: 'density', yt: [] }, W);
      var ax = plotAxes(svg, c, fs, o);
      if (S.length) { var nb = 45, h = []; for (var i = 0; i < nb; i++) h.push(0); S.forEach(function (x) { var j = Math.floor((x + 4) / 9 * nb); if (j >= 0 && j < nb) h[j]++; }); h.forEach(function (v, i) { var d = v / S.length / (9 / nb); el('rect', { x: ax.X(-4 + i * 9 / nb), y: ax.Y(Math.min(0.5, d)), width: ax.X(9 / nb) - ax.X(0) - 0.5, height: ax.Y(0) - ax.Y(Math.min(0.5, d)), fill: BLUE, 'fill-opacity': 0.5 }, svg); }); }
      fplot(svg, ax, o, target, { stroke: RED, 'stroke-width': 2 }, 300);
      var tT = 160, tB = 240, last = S.slice(-300);
      el('rect', { x: o.L, y: tT, width: o.R - o.L, height: tB - tT, fill: 'none', stroke: c.border }, svg);
      if (last.length > 1) { var d = ''; last.forEach(function (x, i) { d += (i ? ' L' : 'M') + ax.X(Math.max(-4, Math.min(5, x))).toFixed(1) + ' ' + (tT + 4 + i / 300 * (tB - tT - 8)).toFixed(1); }); el('path', { d: d, fill: 'none', stroke: PURPLE, 'stroke-width': 1 }, svg); }
      txt(svg, o.L + 4, tB + 14, 'trace of the last 300 steps (time runs down)', { size: fs(8), fill: c.ink2, anchor: 'start' });
      var ar = S.length ? acc / S.length : 0;
      out.innerHTML = 'Real posteriors usually have no neat formula. <strong>Markov chain Monte Carlo</strong> draws samples from them anyway. The Metropolis algorithm takes a random step and accepts it with probability equal to the ratio of the target density (red) at the new and old points, so it spends time in each region in proportion to its probability. ' + (S.length ? 'After ' + S.length + ' steps, the histogram (blue) ' + (S.length > 2000 ? 'matches the target well' : 'is starting to match the target') + '; acceptance rate ' + pct(ar, 0) + '. ' : 'Run some steps. ') + 'Too small a step and the walk crawls; too large and most proposals are rejected.' +
        NOTE + 'Target: a two-peaked mixture of normals, which needs only to be known up to a constant.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-ce8'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Posterior is proportional to…', options: ['Prior × likelihood', 'Prior + likelihood', 'Likelihood ÷ prior', 'Prior only'], answer: 0, explanation: 'Bayes’ rule.' },
      { question: 'A Beta(2, 2) prior with 7 successes in 10 trials gives a posterior…', options: ['Beta(9, 5)', 'Beta(7, 3)', 'Beta(2, 2)', 'Beta(10, 10)'], answer: 0, explanation: 'Add successes and failures.' },
      { question: 'A 95% credible interval means…', options: ['95% posterior probability that θ lies in it', '95% of intervals contain θ', 'p < 0.05', 'The prior range'], answer: 0, explanation: 'A direct probability statement.' },
      { question: 'With lots of data, the prior…', options: ['Matters less', 'Matters more', 'Must be flat', 'Is ignored from the start'], answer: 0, explanation: 'The likelihood dominates.' },
      { question: 'Who published Bayes’s essay in 1763?', options: ['Richard Price', 'Laplace', 'Fisher', 'Bernoulli'], answer: 0, explanation: 'After Bayes’s death.' },
      { question: 'MCMC is used to…', options: ['Sample from complicated posteriors', 'Compute p-values', 'Design surveys', 'Correct for multiple tests'], answer: 0, explanation: 'Markov chain Monte Carlo.' },
      { question: 'The Metropolis algorithm accepts a move with probability based on…', options: ['The ratio of target densities', 'The step size only', 'A fixed 50%', 'The sample mean'], answer: 0, explanation: 'Uphill always, downhill sometimes.' },
      { question: 'A Bayes factor compares…', options: ['How well two hypotheses predict the data', 'Two priors', 'Two samples', 'Two p-values'], answer: 0, explanation: 'Ratio of marginal likelihoods.' },
      { question: 'Sequential updating means…', options: ['Today’s posterior is tomorrow’s prior', 'Restarting from scratch', 'Only the last data count', 'Order matters'], answer: 0, explanation: 'Learning accumulates.' },
      { question: 'Laplace estimated the probability the sun will rise tomorrow with…', options: ['The rule of succession', 'A p-value', 'MCMC', 'The bootstrap'], answer: 0, explanation: '(k + 1)/(n + 2).' }
    ]);
  };
})();
