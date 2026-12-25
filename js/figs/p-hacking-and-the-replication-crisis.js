/* ==========================================================================
   RNLearn — Chance and Evidence | P-hacking and the Replication Crisis, Part 7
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
  var SER_PART = 7;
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
    { name: 'Warnings', color: '#b45309' },
    { name: 'Crisis', color: '#dc2626' },
    { name: 'Reform', color: '#0d9488' }
  ];
  var EVENTS = [
    { year: '1979', icon: '🗄️', era: 0, sec: 6, title: 'The file drawer', text: 'Robert Rosenthal asks how many unpublished null results sit in researchers’ file drawers.' },
    { year: '1997', icon: '🔻', era: 0, sec: 6, title: 'Funnel plots', text: 'Egger and colleagues propose a simple test for publication bias in meta-analyses.' },
    { year: '2005', icon: '📄', era: 0, sec: 4, title: 'Most findings are false', text: 'John Ioannidis argues that, under realistic conditions, most published research findings are false.' },
    { year: '2011', icon: '🔮', era: 1, sec: 7, title: 'Feeling the future', text: 'A respected journal publishes nine experiments claiming evidence for precognition, using standard methods.' },
    { year: '2011', icon: '🎛️', era: 1, sec: 5, title: 'False-positive psychology', text: 'Simmons, Nelson and Simonsohn show that flexible analysis can make almost anything significant.' },
    { year: '2015', icon: '🔁', era: 1, sec: 7, title: 'Reproducibility project', text: 'Of 100 psychology studies repeated, only about 36% give significant results again.' },
    { year: '2010s', icon: '📝', era: 2, sec: 8, title: 'Registered reports', text: 'Journals begin accepting studies on the basis of their methods, before results are known.' }
  ];
  FIG['fig-ce7-timeline'] = function (figEl) {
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
     Figure: many tests
     ----------------------------------------------------------------------- */
  FIG['fig-ce7-multi'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var m = 20, seed = 2, bon = false;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ce7-mu-m', label: 'Number of tests', min: 1, max: 60, step: 1, value: m, unit: '', onChange: function (x) { m = x; draw(); } });
    var row = div('', container); row.style.cssText = ROW_CSS;
    btn('Run a new study', row).addEventListener('click', function () { seed++; draw(); });
    var act = buttons(container, ['Threshold 0.05', 'Bonferroni correction'], function (q) { bon = q === 1; act(q); draw(); });
    var out = readout(container);
    function draw() {
      var r = rng(seed * 53), P = []; for (var i = 0; i < m; i++) P.push(r());
      var th = bon ? 0.05 / m : 0.05, hits = P.filter(function (p) { return p < th; }).length;
      var c = C(), A = newSVG(svgWrap, container, 220, 'Bars of minus log p-values for many tests of true null hypotheses, with a significance threshold line'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 180, x0: 0.5, x1: m + 0.5, y0: 0, y1: 3.5, xl: 'test number (all effects truly zero)', yl: 'strength of result', yt: [[0, 'p = 1'], [1, '0.1'], [2, '0.01'], [3, '0.001']], xt: [] }, W);
      var ax = plotAxes(svg, c, fs, o);
      P.forEach(function (p, i) { var v = Math.min(3.5, -Math.log10(p)); el('rect', { x: ax.X(i + 0.6), y: ax.Y(v), width: Math.max(1, ax.X(0.8) - ax.X(0)), height: ax.Y(0) - ax.Y(v), fill: p < th ? RED : BLUE, 'fill-opacity': p < th ? 0.9 : 0.5 }, svg); });
      el('line', { x1: o.L, y1: ax.Y(-Math.log10(th)), x2: o.R, y2: ax.Y(-Math.log10(th)), stroke: RED, 'stroke-dasharray': '5 4' }, svg);
      txt(svg, o.R - 4, ax.Y(-Math.log10(th)) - 5, 'p = ' + p3(th), { size: fs(9), fill: RED, anchor: 'end' });
      var pany = 1 - Math.pow(1 - th, m);
      out.innerHTML = 'A study tests whether each of ' + m + ' foods is linked to an illness. In truth, none is. Yet this run gives <strong>' + hits + '</strong> “significant” result' + (hits === 1 ? '' : 's') + ' (red). With a 5% threshold, each test has a 1 in 20 chance of a false positive, so the chance of at least one is <strong>' + pct(1 - Math.pow(0.95, m), 0) + '</strong>, and a headline is almost guaranteed. ' + (bon ? 'The <strong>Bonferroni correction</strong> divides the threshold by the number of tests, ' + p3(th) + ', cutting the chance of any false positive to ' + pct(pany, 1) + ', at the cost of less power.' : 'Try the Bonferroni correction.') +
        NOTE + 'Under a true null, p-values are uniformly distributed between 0 and 1; simulated here.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: how many findings are true
     ----------------------------------------------------------------------- */
  FIG['fig-ce7-ppv'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var prior = 10, power = 35, a = 5;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ce7-pp-p', label: 'Hypotheses that are true', min: 1, max: 50, step: 1, value: prior, unit: '%', onChange: function (x) { prior = x; draw(); } });
    FIG.slider(ctr, { id: 'ce7-pp-w', label: 'Power', min: 10, max: 95, step: 1, value: power, unit: '%', onChange: function (x) { power = x; draw(); } });
    FIG.slider(ctr, { id: 'ce7-pp-a', label: 'Significance level', min: 0.5, max: 10, step: 0.5, value: a, unit: '%', onChange: function (x) { a = x; draw(); } });
    var out = readout(container);
    function draw() {
      var N = 1000, T = Math.round(N * prior / 100), tp = Math.round(T * power / 100), fp = Math.round((N - T) * a / 100), fn = T - tp, tn = N - T - fp;
      var c = C(), nar = (svgWrap.clientWidth || container.clientWidth || 700) < 560, A = newSVG(svgWrap, container, nar ? 225 : 290, 'An array of 1000 hypotheses coloured by whether they are true and whether the study found a significant result'), svg = A.svg, fs = A.fs, W = A.W;
      var cols = nar ? 40 : 50, rows = N / cols, cs = Math.min((W - 30) / cols, 230 / rows), x0 = (W - cols * cs) / 2, k = 0;
      [[tp, GREEN, 1], [fp, RED, 1], [fn, GREEN, 0.25], [tn, c.faint, 0.35]].forEach(function (g) { for (var i = 0; i < g[0]; i++, k++) el('rect', { x: x0 + (k % cols) * cs + 0.5, y: 8 + Math.floor(k / cols) * cs + 0.5, width: cs - 1, height: cs - 1, rx: cs / 3, fill: g[1], 'fill-opacity': g[2] }, svg); });
      var ly = 8 + rows * cs + 16;
      [[GREEN, 1, 'true, found: ' + tp], [RED, 1, 'false, “found”: ' + fp], [GREEN, 0.25, 'true, missed: ' + fn], [c.faint, 0.35, 'false, not found: ' + tn]].forEach(function (q, i) { var x = nar ? 10 + (i % 2) * W / 2 : x0 + i * cols * cs / 4, y = nar ? ly + Math.floor(i / 2) * 15 : ly; el('rect', { x: x, y: y - 8, width: 10, height: 10, rx: 3, fill: q[0], 'fill-opacity': q[1] }, svg); txt(svg, x + 14, y + 1, q[2], { size: fs(9), fill: c.ink2, anchor: 'start' }); });
      var ppv = tp / Math.max(1, tp + fp);
      out.innerHTML = 'A field tests 1000 hypotheses, of which ' + prior + '% are actually true. With ' + power + '% power and a ' + a + '% significance level, there are ' + tp + ' true discoveries but also ' + fp + ' false ones. So only <strong>' + pct(ppv, 0) + '</strong> of “significant” findings are real. This is Ioannidis’s argument: when true hypotheses are rare and studies are underpowered, ' + (ppv < 0.5 ? '<strong>most published positive findings can be false</strong>, even with no misconduct at all.' : 'most findings are true here, but the share falls quickly as power drops or long shots rise.') + ' It is the medical-test problem of Part 2, applied to science itself.' +
        NOTE + 'Ignores bias and p-hacking, which make matters worse.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: optional stopping
     ----------------------------------------------------------------------- */
  FIG['fig-ce7-stop'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var nmax = 200, seed = 1;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ce7-st-n', label: 'Give up after', min: 20, max: 1000, step: 10, value: nmax, unit: ' participants', onChange: function (x) { nmax = x; draw(); } });
    var row = div('', container); row.style.cssText = ROW_CSS;
    btn('New runs', row).addEventListener('click', function () { seed++; draw(); });
    var out = readout(container);
    function run(r, show) { var s = 0, path = []; for (var n = 1; n <= nmax; n++) { s += gauss(r); if (n >= 10 && n % 10 === 0) { var z = s / Math.sqrt(n), p = 2 * Qf(Math.abs(z)); path.push([n, p]); if (p < 0.05) return { hit: true, path: path }; } } return { hit: false, path: path }; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 240, 'P-value against number of participants for several experiments with no real effect, each stopped as soon as p falls below 0.05'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 200, x0: 0, x1: nmax, y0: 0, y1: 1, xl: 'participants so far', yl: 'p-value', yt: [[0, '0'], [0.05, '0.05'], [0.5, '0.5'], [1, '1']] }, W);
      var ax = plotAxes(svg, c, fs, o), cols = [BLUE, PURPLE, TEAL, AMBER, GREEN, '#db2777'];
      el('rect', { x: o.L, y: ax.Y(0.05), width: o.R - o.L, height: ax.Y(0) - ax.Y(0.05), fill: RED, 'fill-opacity': 0.12 }, svg);
      for (var k = 0; k < 6; k++) { var R = run(rng(seed * 17 + k), true), d = ''; R.path.forEach(function (q, i) { d += (i ? ' L' : 'M') + ax.X(q[0]).toFixed(1) + ' ' + ax.Y(q[1]).toFixed(1); }); el('path', { d: d, fill: 'none', stroke: cols[k], 'stroke-width': 1.5 }, svg); if (R.hit) { var L = R.path[R.path.length - 1]; el('circle', { cx: ax.X(L[0]), cy: ax.Y(L[1]), r: 4, fill: RED }, svg); } }
      var rr = rng(999 + seed), hits = 0; for (k = 0; k < 400; k++) if (run(rr).hit) hits++;
      out.innerHTML = 'A researcher tests for an effect that does not exist, checking the p-value after every 10 participants and stopping as soon as p &lt; 0.05 (red dots), or giving up at ' + nmax + '. Each single test has a 5% false-positive rate, but peeking repeatedly gives many chances: in 400 simulated studies, <strong>' + pct(hits / 400, 0) + '</strong> ended “significant”. This <strong>optional stopping</strong> is one of many flexible choices, along with dropping outliers, choosing among outcomes or adding covariates, that together are called <strong>p-hacking</strong>.' +
        NOTE + 'Null effect, normal data with known SD; two-sided z-test after every 10 participants.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: publication bias funnel plot
     ----------------------------------------------------------------------- */
  FIG['fig-ce7-fun'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var r = rng(12), S = [], only = false, eff = 0.1;
    for (var i = 0; i < 80; i++) { var n = Math.round(Math.exp(Math.log(10) + r() * Math.log(50))), se = Math.sqrt(2 / n); S.push([gauss(r), se]); }
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'ce7-fu-e', label: 'True effect', min: 0, max: 0.6, step: 0.01, value: eff, unit: '', onChange: function (x) { eff = x; draw(); } });
    var act = buttons(container, ['All studies', 'Only significant results published'], function (q) { only = q === 1; act(q); draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'A funnel plot: each study’s estimated effect against its standard error, with the pooled estimate as a vertical line'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 210, x0: -1.5, x1: 2, y0: 0, y1: 0.65, xl: 'estimated effect (d)', yl: 'standard error', yt: [[0.65, '0'], [0.45, '0.2'], [0.25, '0.4'], [0.05, '0.6']] }, W);
      var ax = plotAxes(svg, c, fs, o), Y = function (v) { return ax.Y(0.65 - v); };
      el('path', { d: 'M' + ax.X(eff) + ' ' + Y(0) + ' L' + ax.X(eff - 1.96 * 0.65) + ' ' + Y(0.65) + ' M' + ax.X(eff) + ' ' + Y(0) + ' L' + ax.X(eff + 1.96 * 0.65) + ' ' + Y(0.65), stroke: c.muted, 'stroke-dasharray': '4 4', fill: 'none' }, svg);
      var sw = 0, sx = 0, sw2 = 0, sx2 = 0, k = 0;
      S.forEach(function (q) { var est = eff + q[0] * q[1], sig = est / q[1] > 1.96, show = !only || sig; sw2 += 1 / (q[1] * q[1]); sx2 += est / (q[1] * q[1]); if (show) { sw += 1 / (q[1] * q[1]); sx += est / (q[1] * q[1]); k++; } el('circle', { cx: ax.X(Math.max(-1.5, Math.min(2, est))), cy: Y(q[1]), r: 3.5, fill: sig ? GREEN : BLUE, 'fill-opacity': show ? 0.85 : 0.1 }, svg); });
      var pooled = sx / Math.max(1e-9, sw);
      el('line', { x1: ax.X(pooled), y1: o.T, x2: ax.X(pooled), y2: o.B, stroke: RED, 'stroke-width': 2 }, svg);
      txt(svg, ax.X(pooled) + 4, o.B - 6, 'pooled ' + num(pooled, 2), { size: fs(9), fill: RED, anchor: 'start' });
      out.innerHTML = 'Each dot is a study of an effect whose true size is <strong>' + num(eff, 2) + '</strong>. Small studies (lower down) scatter widely; large ones (top) cluster near the truth, giving a symmetric funnel. ' + (only ? 'If only significant positive results (green) get published, the bottom-left of the funnel goes missing. A meta-analysis of the ' + k + ' published studies estimates <strong>' + num(pooled, 2) + '</strong>, an inflated effect, even when the true effect is zero. This is <strong>publication bias</strong>, the file-drawer problem.' : 'Combining all 80 studies gives a pooled estimate of <strong>' + num(pooled, 2) + '</strong>, close to the truth. Now see what happens if only significant results are published.') +
        NOTE + 'Synthetic studies with 10 to 500 people per group; inverse-variance weighted pooled estimate.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-ce7'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'With 20 independent tests of true nulls at 0.05, the chance of at least one false positive is about…', options: ['64%', '5%', '20%', '100%'], answer: 0, explanation: '1 − 0.95²⁰.' },
      { question: 'The Bonferroni correction…', options: ['Divides the threshold by the number of tests', 'Doubles the sample', 'Removes outliers', 'Pools studies'], answer: 0, explanation: 'Controls the family-wise error.' },
      { question: 'Ioannidis argued many findings are false because…', options: ['True hypotheses are rare and power is low', 'Scientists lie', 'Statistics is wrong', 'Samples are too large'], answer: 0, explanation: 'A base-rate argument.' },
      { question: 'Optional stopping means…', options: ['Checking repeatedly and stopping when p < 0.05', 'Stopping a trial for safety', 'Planned interim analysis', 'Pausing data collection'], answer: 0, explanation: 'It inflates false positives.' },
      { question: 'Publication bias distorts meta-analyses by…', options: ['Hiding null and negative results', 'Adding fake studies', 'Weighting large studies', 'Using funnel plots'], answer: 0, explanation: 'The file drawer.' },
      { question: 'In 2015, about what share of 100 psychology studies replicated with significant results?', options: ['36%', '90%', '5%', '64%'], answer: 0, explanation: 'Open Science Collaboration.' },
      { question: 'Preregistration means…', options: ['Publishing the plan before collecting data', 'Registering participants', 'Peer review after publication', 'Pre-printing results'], answer: 0, explanation: 'It removes hidden flexibility.' },
      { question: 'A funnel plot shows…', options: ['Effect estimates against their precision', 'Sample size over time', 'Power curves', 'P-value histograms'], answer: 0, explanation: 'Asymmetry suggests bias.' },
      { question: 'The “garden of forking paths” refers to…', options: ['Data-dependent analysis choices', 'Branching experiments', 'Decision trees', 'Multiple authors'], answer: 0, explanation: 'Gelman and Loken.' },
      { question: 'Registered reports are accepted…', options: ['Before results are known', 'Only if significant', 'After replication', 'Without review'], answer: 0, explanation: 'Judged on methods.' }
    ]);
  };
})();
