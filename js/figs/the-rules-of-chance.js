/* ==========================================================================
   RNLearn — Chance and Evidence | The Rules of Chance, Part 1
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
  var SER_PART = 1;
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
    { name: 'Gamblers', color: '#b45309' },
    { name: 'The classical theory', color: '#2563eb' },
    { name: 'Foundations', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: 'c. 1564', icon: '🎲', era: 0, sec: 3, title: 'Cardano’s book on games', text: 'Gerolamo Cardano writes a book on games of chance, counting equally likely outcomes; it is published only in 1663.' },
    { year: '1654', icon: '✉️', era: 0, sec: 3, title: 'Pascal and Fermat', text: 'In letters, Blaise Pascal and Pierre de Fermat solve the problem of how to divide the stakes of an unfinished game.' },
    { year: '1657', icon: '📘', era: 1, sec: 3, title: 'Huygens', text: 'Christiaan Huygens publishes the first printed treatise on probability, introducing expected value.' },
    { year: '1713', icon: '📈', era: 1, sec: 5, title: 'Ars Conjectandi', text: 'Jacob Bernoulli’s posthumous book proves the first law of large numbers.' },
    { year: '1812', icon: '🏛️', era: 1, sec: 4, title: 'Laplace’s classical definition', text: 'Pierre-Simon Laplace defines probability as favourable cases over equally possible cases.' },
    { year: '1928', icon: '🔁', era: 2, sec: 5, title: 'Frequencies', text: 'Richard von Mises defines probability as a limiting relative frequency.' },
    { year: '1933', icon: '📐', era: 2, sec: 7, title: 'Kolmogorov’s axioms', text: 'Andrey Kolmogorov puts probability on rigorous foundations with three axioms.' }
  ];
  FIG['fig-ce1-timeline'] = function (figEl) {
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
     Figure: the problem of points
     ----------------------------------------------------------------------- */
  FIG['fig-ce1-points'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var a = 1, b = 2, p = 0.5;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ce1-po-a', label: 'Rounds Ann still needs', min: 1, max: 6, step: 1, value: a, unit: '', onChange: function (x) { a = x; draw(); } });
    FIG.slider(ctr, { id: 'ce1-po-b', label: 'Rounds Ben still needs', min: 1, max: 6, step: 1, value: b, unit: '', onChange: function (x) { b = x; draw(); } });
    FIG.slider(ctr, { id: 'ce1-po-p', label: 'Chance Ann wins a round', min: 0.1, max: 0.9, step: 0.01, value: p, unit: '', onChange: function (x) { p = x; draw(); } });
    var out = readout(container);
    function win(x, y) { if (x === 0) return 1; if (y === 0) return 0; return p * win(x - 1, y) + (1 - p) * win(x, y - 1); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'A grid of game positions: each cell shows the chance that Ann wins from that position, with the current position marked'), svg = A.svg, fs = A.fs, W = A.W;
      var n = 6, cs = Math.min(30, (W - 140) / (n + 1)), x0 = (W - cs * (n + 1)) / 2 + 30, y0 = 14;
      for (var i = 0; i <= n; i++) for (var j = 0; j <= n; j++) {
        if (i === 0 && j === 0) continue;
        var w = win(i, j), x = x0 + j * cs, y = y0 + i * cs, cur = i === a && j === b;
        el('rect', { x: x, y: y, width: cs - 2, height: cs - 2, fill: i === 0 ? BLUE : j === 0 ? RED : BLUE, 'fill-opacity': i === 0 || j === 0 ? 0.25 : 0.1 + 0.8 * w, stroke: cur ? AMBER : 'none', 'stroke-width': 3 }, svg);
        if (i > 0 && j > 0) txt(svg, x + cs / 2 - 1, y + cs / 2 + 3, Math.round(100 * w), { size: fs(8), fill: w > 0.55 ? '#fff' : c.ink });
      }
      txt(svg, x0 + (n + 1) * cs / 2, y0 + (n + 1) * cs + 24, 'rounds Ben still needs →', { size: fs(9), fill: c.ink2 });
      txt(svg, x0 - 8, y0 + cs * 1.5, 'Ann ↓', { size: fs(9), fill: c.ink2, anchor: 'end' });
      for (i = 1; i <= n; i++) { txt(svg, x0 + i * cs + cs / 2 - 1, y0 - 3 + 0 * cs + cs * 0.6, '', {}); txt(svg, x0 - 4, y0 + i * cs + cs / 2 + 3, i, { size: fs(8), fill: c.muted, anchor: 'end' }); txt(svg, x0 + i * cs + cs / 2 - 1, y0 + (n + 1) * cs + 8, i, { size: fs(8), fill: c.muted }); }
      var w0 = win(a, b), pot = 64;
      out.innerHTML = 'A game is stopped early: Ann needs ' + a + ' more round' + (a > 1 ? 's' : '') + ' and Ben needs ' + b + '. How should the stake of ' + pot + ' coins be split? Pascal and Fermat’s answer: by each player’s chance of winning had the game continued. Here Ann wins with probability <strong>' + pct(w0) + '</strong>, so she should get <strong>' + num(pot * w0, 1) + '</strong> coins and Ben ' + num(pot * (1 - w0), 1) + '. Each cell shows Ann’s chance (in %) from that position: the chance from a cell is the average of the cells one step up and one step left, weighted by who wins the next round.' +
        NOTE + 'Exact calculation by recursion; Ann wins each round independently with the chosen probability.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: two dice
     ----------------------------------------------------------------------- */
  FIG['fig-ce1-dice'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var EV = [['Sum is 7', function (i, j) { return i + j === 7; }], ['Doubles', function (i, j) { return i === j; }], ['At least one six', function (i, j) { return i === 6 || j === 6; }], ['Sum at least 10', function (i, j) { return i + j >= 10; }]], k = 0;
    var svgWrap = div('', container);
    var act = buttons(container, EV.map(function (e) { return e[0]; }), function (q) { k = q; act(q); draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'The 36 outcomes of rolling two dice as a grid, with the outcomes in the chosen event highlighted, and a bar chart of the distribution of the sum'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var cs = nar ? 24 : 28, x0 = nar ? 34 : W / 2 - 6 * cs - 40, y0 = 22, f = EV[k][1], cnt = 0;
      for (var i = 1; i <= 6; i++) for (var j = 1; j <= 6; j++) { var on = f(i, j); if (on) cnt++; el('rect', { x: x0 + (j - 1) * cs, y: y0 + (i - 1) * cs, width: cs - 2, height: cs - 2, fill: on ? BLUE : c.raised, stroke: c.border }, svg); txt(svg, x0 + (j - 0.5) * cs - 1, y0 + (i - 0.5) * cs + 3, i + j, { size: fs(8), fill: on ? '#fff' : c.muted }); }
      for (i = 1; i <= 6; i++) { txt(svg, x0 + (i - 0.5) * cs, y0 - 6, i, { size: fs(9), fill: RED }); txt(svg, x0 - 8, y0 + (i - 0.5) * cs + 3, i, { size: fs(9), fill: GREEN, anchor: 'end' }); }
      txt(svg, x0 + 3 * cs, y0 + 6 * cs + 14, 'red die →, green die ↓', { size: fs(8), fill: c.ink2 });
      var bx = x0 + 6 * cs + (nar ? 20 : 60), bw = W - bx - 16, bh = 6 * cs;
      for (var s = 2; s <= 12; s++) { var m = 6 - Math.abs(s - 7), hl = false; for (i = 1; i <= 6; i++) { j = s - i; if (j >= 1 && j <= 6 && f(i, j)) hl = true; } var x = bx + (s - 2) * bw / 11; el('rect', { x: x + 1, y: y0 + bh - m / 6 * bh, width: bw / 11 - 2, height: m / 6 * bh, fill: hl ? BLUE : c.faint, 'fill-opacity': 0.8 }, svg); if (!nar || s % 5 === 2) txt(svg, x + bw / 22, y0 + bh + 12, s, { size: fs(8), fill: c.muted }); }
      txt(svg, bx + bw / 2, y0 - 6, 'ways to make each sum', { size: fs(9), fill: c.ink2 });
      out.innerHTML = 'Rolling two dice has <strong>36</strong> equally likely outcomes. The event “' + EV[k][0].toLowerCase() + '” contains <strong>' + cnt + '</strong> of them, so its probability is ' + cnt + '/36 = <strong>' + pct(cnt / 36) + '</strong>. ' + (k === 0 ? 'Seven is the most likely sum because it can be made in six ways.' : k === 2 ? 'It is easier to count the opposite: no six on either die has 5 × 5 = 25 outcomes, so the chance is 1 − 25/36.' : k === 1 ? 'Six doubles out of 36: one in six.' : 'Sums of 10, 11 and 12 can be made in 3, 2 and 1 ways.') + ' Counting equally likely outcomes is the classical definition of probability.' +
        NOTE + 'Fair dice; outcomes (red, green) are ordered pairs.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: frequencies settle down
     ----------------------------------------------------------------------- */
  FIG['fig-ce1-freq'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var p = 0.5, seed = 1, N = 2000;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ce1-fr-p', label: 'True chance of heads', min: 0.05, max: 0.95, step: 0.01, value: p, unit: '', onChange: function (x) { p = x; draw(); } });
    btn('Toss again', ctr).addEventListener('click', function () { seed++; draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 240, 'The running proportion of heads against the number of tosses, on a logarithmic scale, for five sequences; all wander early and settle near the true chance'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 200, x0: 0, x1: Math.log10(N), y0: 0, y1: 1, xl: 'number of tosses', yl: 'proportion of heads', xt: [[0, '1'], [1, '10'], [2, '100'], [3, '1000']], yt: [[0, '0'], [0.25, '0.25'], [0.5, '0.5'], [0.75, '0.75'], [1, '1']] }, W);
      var ax = plotAxes(svg, c, fs, o), cols = [BLUE, RED, GREEN, AMBER, PURPLE], fin = [];
      for (var k = 0; k < 5; k++) { var r = rng(seed * 97 + k * 13), h = 0, d = ''; for (var n = 1; n <= N; n++) { if (r() < p) h++; d += (n === 1 ? 'M' : ' L') + ax.X(Math.log10(n)).toFixed(1) + ' ' + ax.Y(h / n).toFixed(1); } fin.push(h / N); el('path', { d: d, fill: 'none', stroke: cols[k], 'stroke-width': 1.4, 'stroke-opacity': 0.85 }, svg); }
      el('line', { x1: o.L, y1: ax.Y(p), x2: o.R, y2: ax.Y(p), stroke: c.ink, 'stroke-dasharray': '5 4' }, svg);
      var band = 2 * Math.sqrt(p * (1 - p) / N);
      out.innerHTML = 'Five people each toss a coin ' + N + ' times. Early on, the proportion of heads jumps around wildly; after many tosses, all five settle close to the true chance ' + p + ' (dashed). After ' + N + ' tosses they read ' + fin.map(function (f) { return num(f, 3); }).join(', ') + ', typically within about ±' + num(band, 3) + '. This long-run stability is what the <strong>frequency</strong> interpretation of probability relies on. But note: the count of heads minus the expected count does <em>not</em> shrink; only the proportion does.' +
        NOTE + 'Simulated tosses with a seeded random number generator; logarithmic horizontal axis.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: adding and multiplying probabilities (Venn)
     ----------------------------------------------------------------------- */
  FIG['fig-ce1-venn'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var pa = 0.4, pb = 0.3, pab = 0.12;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ce1-ve-a', label: 'P(A)', min: 0.05, max: 0.8, step: 0.01, value: pa, unit: '', onChange: function (x) { pa = x; draw(); } });
    FIG.slider(ctr, { id: 'ce1-ve-b', label: 'P(B)', min: 0.05, max: 0.8, step: 0.01, value: pb, unit: '', onChange: function (x) { pb = x; draw(); } });
    FIG.slider(ctr, { id: 'ce1-ve-ab', label: 'P(A and B)', min: 0, max: 0.8, step: 0.01, value: pab, unit: '', onChange: function (x) { pab = x; draw(); } });
    var out = readout(container);
    function draw() {
      var ab = Math.min(pab, pa, pb, 1), lo = Math.max(0, pa + pb - 1); if (ab < lo) ab = lo;
      setVal(container, 'ce1-ve-ab', num(ab, 2));
      var c = C(), A = newSVG(svgWrap, container, 220, 'A rectangle representing all outcomes, with two overlapping regions A and B whose areas are their probabilities'), svg = A.svg, fs = A.fs, W = A.W;
      var Wd = Math.min(W - 40, 520), H = 180, x0 = (W - Wd) / 2, y0 = 16;
      el('rect', { x: x0, y: y0, width: Wd, height: H, fill: c.raised, stroke: c.ink2 }, svg);
      txt(svg, x0 + Wd - 6, y0 + H - 6, 'all outcomes (area 1)', { size: fs(9), fill: c.muted, anchor: 'end' });
      var wa = pa * Wd, wb = pb * Wd, ov = ab * Wd, xa = x0 + 20 / 520 * Wd, xb = xa + wa - ov;
      var ha = H * 0.6, hb = H * 0.6;
      el('rect', { x: xa, y: y0 + 25, width: wa, height: ha, fill: BLUE, 'fill-opacity': 0.3, stroke: BLUE }, svg);
      el('rect', { x: xb, y: y0 + 25, width: wb, height: hb, fill: RED, 'fill-opacity': 0.3, stroke: RED }, svg);
      txt(svg, xa + 6, y0 + 20, 'A', { size: fs(11), fill: BLUE, anchor: 'start', weight: 700 });
      txt(svg, xb + wb - 6, y0 + 20, 'B', { size: fs(11), fill: RED, anchor: 'end', weight: 700 });
      var union = pa + pb - ab, ind = Math.abs(ab - pa * pb) < 0.005;
      out.innerHTML = 'Areas stand for probabilities (the widths here, with equal heights). <strong>Addition rule:</strong> P(A or B) = P(A) + P(B) − P(A and B) = ' + num(pa, 2) + ' + ' + num(pb, 2) + ' − ' + num(ab, 2) + ' = <strong>' + num(union, 2) + '</strong>; subtracting the overlap avoids counting it twice. ' + (ab < 0.005 ? 'A and B are <strong>mutually exclusive</strong>: they cannot both happen. ' : '') + '<strong>Multiplication rule:</strong> if A and B are independent, P(A and B) = P(A) × P(B) = ' + num(pa * pb, 3) + '. Here P(A and B) = ' + num(ab, 2) + ', so A and B are ' + (ind ? '<strong>independent</strong>.' : '<strong>not independent</strong>: knowing one happened ' + (ab > pa * pb ? 'raises' : 'lowers') + ' the chance of the other.') +
        NOTE + 'P(A and B) is limited to between max(0, P(A) + P(B) − 1) and the smaller of P(A) and P(B).</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the birthday problem
     ----------------------------------------------------------------------- */
  FIG['fig-ce1-bday'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var n = 23;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ce1-bd-n', label: 'People in the room', min: 2, max: 80, step: 1, value: n, unit: '', onChange: function (x) { n = x; draw(); } });
    var out = readout(container);
    function share(m) { var q = 1; for (var i = 0; i < m; i++) q *= (365 - i) / 365; return 1 - q; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'The probability that at least two people share a birthday against the number of people, crossing one half at 23'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 190, x0: 0, x1: 80, y0: 0, y1: 1, xl: 'people in the room', yl: 'chance of a shared birthday', xt: [[0, '0'], [20, '20'], [40, '40'], [60, '60'], [80, '80']], yt: [[0, '0'], [0.5, '0.5'], [1, '1']] }, W);
      var ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, function (x) { return share(Math.round(x)); }, { stroke: BLUE, 'stroke-width': 2.4 }, 160);
      fplot(svg, ax, o, function (x) { return 1 - Math.pow(364 / 365, Math.round(x) - 1); }, { stroke: AMBER, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }, 160);
      el('line', { x1: ax.X(n), y1: o.T, x2: ax.X(n), y2: o.B, stroke: c.ink2, 'stroke-dasharray': '3 3' }, svg);
      el('circle', { cx: ax.X(n), cy: ax.Y(share(n)), r: 5, fill: BLUE }, svg);
      if (W >= 560) vleg(svg, [[BLUE, 'any two people share'], [AMBER, 'someone shares yours', '5 4']], ax.X(50), ax.Y(0.3), fs, c.ink2);
      var pairs = n * (n - 1) / 2;
      out.innerHTML = 'With ' + n + ' people, the chance that at least two share a birthday is <strong>' + pct(share(n)) + '</strong>. It passes 50% at just 23 people, which surprises most people. The trick is to count the complement: the chance that all birthdays differ is (365/365) × (364/365) × (363/365) × … The surprise comes from the number of pairs: ' + n + ' people make <strong>' + pairs + '</strong> pairs. The chance that someone shares <em>your</em> birthday is much lower: ' + pct(1 - Math.pow(364 / 365, n - 1)) + '.' + (W < 560 ? ' Blue: any pair; amber dashed: someone shares yours.' : '') +
        NOTE + '365 equally likely birthdays, ignoring leap years and seasonal variation.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-ce1'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'What is the probability of rolling a total of 7 with two dice?', options: ['1/6', '1/12', '7/36', '1/36'], answer: 0, explanation: '6 of 36 outcomes.' },
      { question: 'Pascal and Fermat solved the problem of…', options: ['Dividing the stakes of an unfinished game', 'Measuring the Earth', 'Insurance pricing', 'Card counting'], answer: 0, explanation: 'The problem of points, 1654.' },
      { question: 'P(A or B) equals…', options: ['P(A) + P(B) − P(A and B)', 'P(A) × P(B)', 'P(A) + P(B)', 'P(A) − P(B)'], answer: 0, explanation: 'The addition rule.' },
      { question: 'Two events are independent if…', options: ['P(A and B) = P(A)P(B)', 'They cannot both happen', 'P(A) = P(B)', 'P(A or B) = 1'], answer: 0, explanation: 'Knowing one tells nothing about the other.' },
      { question: 'How many people are needed for a better-than-even chance of a shared birthday?', options: ['23', '183', '366', '50'], answer: 0, explanation: '50.7% at 23.' },
      { question: 'After many coin tosses, what settles down?', options: ['The proportion of heads', 'The number of heads minus half the tosses', 'Each individual toss', 'Nothing'], answer: 0, explanation: 'The difference keeps growing in size.' },
      { question: 'Kolmogorov’s axioms (1933) define probability as…', options: ['A measure: non-negative, total 1, additive', 'A frequency', 'A degree of belief', 'A ratio of cases'], answer: 0, explanation: 'Grundbegriffe, 1933.' },
      { question: 'The chance of at least one six in four rolls of a die is…', options: ['About 52%', '67%', '4/6', '1/6'], answer: 0, explanation: '1 − (5/6)⁴ ≈ 0.518.' },
      { question: 'Who first printed a treatise on probability?', options: ['Christiaan Huygens', 'Isaac Newton', 'Carl Gauss', 'Thomas Bayes'], answer: 0, explanation: '1657.' },
      { question: 'After five heads in a row, a fair coin’s next toss is…', options: ['Still 50% heads', 'More likely tails', 'More likely heads', 'Unpredictable even in probability'], answer: 0, explanation: 'The gambler’s fallacy.' }
    ]);
  };
})();
