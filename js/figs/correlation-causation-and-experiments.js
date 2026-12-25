/* ==========================================================================
   RNLearn — Chance and Evidence | Correlation, Causation and Experiments, Part 9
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
  var SER_PART = 9;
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
    { name: 'Early trials', color: '#b45309' },
    { name: 'Smoking and cancer', color: '#dc2626' },
    { name: 'Causal revolution', color: '#0d9488' }
  ];
  var EVENTS = [
    { year: '1747', icon: '🍋', era: 0, sec: 6, title: 'Lind’s scurvy trial', text: 'James Lind gives six pairs of scorbutic sailors different remedies; those given oranges and lemons recover.' },
    { year: '1888', icon: '📈', era: 0, sec: 3, title: 'Correlation', text: 'Francis Galton introduces the coefficient of correlation.' },
    { year: '1935', icon: '🎲', era: 0, sec: 6, title: 'Randomisation', text: 'Fisher’s Design of Experiments argues that random allocation is the basis of valid comparison.' },
    { year: '1948', icon: '💊', era: 1, sec: 6, title: 'Streptomycin trial', text: 'The Medical Research Council publishes a randomised trial of streptomycin for tuberculosis.' },
    { year: '1950', icon: '🚬', era: 1, sec: 7, title: 'Smoking and lung cancer', text: 'Doll and Hill report a strong association between smoking and lung cancer.' },
    { year: '1965', icon: '✅', era: 1, sec: 7, title: 'Hill’s viewpoints', text: 'Austin Bradford Hill lists considerations for judging whether an association is causal.' },
    { year: '1975', icon: '🎓', era: 2, sec: 5, title: 'Berkeley admissions', text: 'Bickel and colleagues show an apparent sex bias in graduate admissions reverses within departments.' },
    { year: '2000', icon: '➡️', era: 2, sec: 8, title: 'Causality', text: 'Judea Pearl’s book sets out causal diagrams and a calculus of interventions.' }
  ];
  FIG['fig-ce9-timeline'] = function (figEl) {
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
     Figure: correlation from a confounder
     ----------------------------------------------------------------------- */
  FIG['fig-ce9-conf'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var r = rng(4), D = [], strat = false;
    for (var i = 0; i < 150; i++) { var t = 15 + 20 * r(), ice = 20 + 4 * (t - 15) + 12 * gauss(r), sw = 2 + 0.6 * (t - 15) + 3 * gauss(r); D.push([ice, Math.max(0, sw), t]); }
    var svgWrap = div('', container);
    var act = buttons(container, ['All days', 'Colour by temperature'], function (q) { strat = q === 1; act(q); draw(); });
    var out = readout(container);
    function corr(P) { var n = P.length, mx = 0, my = 0; P.forEach(function (p) { mx += p[0]; my += p[1]; }); mx /= n; my /= n; var sxy = 0, sxx = 0, syy = 0; P.forEach(function (p) { sxy += (p[0] - mx) * (p[1] - my); sxx += (p[0] - mx) * (p[0] - mx); syy += (p[1] - my) * (p[1] - my); }); return sxy / Math.sqrt(sxx * syy); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 240, 'Scatter plot of daily ice-cream sales against swimming accidents, optionally coloured by temperature'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 200, x0: 0, x1: 130, y0: 0, y1: 22, xl: 'ice creams sold (hundreds)', yl: 'swimming accidents' }, W);
      var ax = plotAxes(svg, c, fs, o), bands = [[15, 20, BLUE], [20, 25, TEAL], [25, 30, AMBER], [30, 35, RED]];
      D.forEach(function (p) { var col = BLUE; if (strat) bands.forEach(function (b) { if (p[2] >= b[0] && p[2] < b[1]) col = b[2]; }); el('circle', { cx: ax.X(Math.max(0, Math.min(130, p[0]))), cy: ax.Y(Math.min(22, p[1])), r: 3.2, fill: col, 'fill-opacity': 0.75 }, svg); });
      if (strat) vleg(svg, bands.map(function (b) { return [b[2], b[0] + '–' + b[1] + ' °C']; }), o.L + 10, o.T + 8, fs, c.ink2);
      var all = corr(D), within = bands.map(function (b) { return corr(D.filter(function (p) { return p[2] >= b[0] && p[2] < b[1]; })); }), wa = within.reduce(function (s, v) { return s + v; }, 0) / 4;
      out.innerHTML = 'On hot days people buy more ice cream and more people swim, so more swimmers drown. Across all days, ice-cream sales and accidents are strongly correlated: <strong>r = ' + num(all, 2) + '</strong>. ' + (strat ? 'Within days of similar temperature, the correlation almost vanishes (average <strong>r = ' + num(wa, 2) + '</strong>). Temperature is a <strong>confounder</strong>: a common cause of both.' : 'Does ice cream cause drowning? Colour the days by temperature.') + ' Correlation measures association; it cannot by itself tell which way, if any, causation runs.' +
        NOTE + 'Synthetic data in which temperature drives both quantities and they have no effect on each other.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Simpson's paradox (kidney stones)
     ----------------------------------------------------------------------- */
  FIG['fig-ce9-simp'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var T = { A: { small: [81, 87], large: [192, 263] }, B: { small: [234, 270], large: [55, 80] } }, view = 0;
    var svgWrap = div('', container);
    var act = buttons(container, ['All patients', 'Split by stone size'], function (q) { view = q; act(q); draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 220, 'Bar chart of success rates of two treatments, overall and split by kidney stone size'), svg = A.svg, fs = A.fs, W = A.W;
      var groups = view === 0 ? [['all patients', 'all']] : [['small stones', 'small'], ['large stones', 'large']];
      function rate(t, g) { if (g === 'all') return (T[t].small[0] + T[t].large[0]) / (T[t].small[1] + T[t].large[1]); return T[t][g][0] / T[t][g][1]; }
      function num_(t, g) { return g === 'all' ? (T[t].small[0] + T[t].large[0]) + '/' + (T[t].small[1] + T[t].large[1]) : T[t][g][0] + '/' + T[t][g][1]; }
      var o = wide({ L: 54, R: W - 16, T: 14, B: 180, x0: 0, x1: groups.length, y0: 0.5, y1: 1, xl: '', yl: 'success rate', xt: [], yt: [[0.5, '50%'], [0.75, '75%'], [1, '100%']] }, W, 500);
      var ax = plotAxes(svg, c, fs, o);
      groups.forEach(function (g, i) { ['A', 'B'].forEach(function (t, j) { var v = rate(t, g[1]), x0 = ax.X(i + 0.15 + j * 0.35), x1 = ax.X(i + 0.48 + j * 0.35); el('rect', { x: x0, y: ax.Y(v), width: x1 - x0, height: ax.Y(0.5) - ax.Y(v), fill: j ? AMBER : BLUE, 'fill-opacity': 0.85 }, svg); txt(svg, (x0 + x1) / 2, ax.Y(v) - 4, pct(v, 0), { size: fs(9), fill: c.ink }); txt(svg, (x0 + x1) / 2, o.B + 13, (j ? 'B' : 'A') + (W < 560 && groups.length > 1 ? '' : ' ' + num_(t, g[1])), { size: fs(8), fill: c.ink2 }); }); txt(svg, ax.X(i + 0.5), o.B + 27, g[0], { size: fs(9), fill: c.ink }); });
      out.innerHTML = (view === 0 ? 'In a famous 1986 comparison of kidney stone treatments, treatment B (keyhole surgery) succeeded more often overall: <strong>83% against 78%</strong> for A (open surgery). So B is better?' : 'Yet within each group, <strong>A is better</strong>: 93% against 87% for small stones, and 73% against 69% for large ones. The reversal is <strong>Simpson’s paradox</strong>. Doctors gave the harder cases, large stones, mainly to A, so A’s overall rate is dragged down by case mix, not by being worse.') + ' Which comparison is right depends on the causal story: here stone size affects both the choice of treatment and the outcome, so the split comparison is the fair one.' +
        NOTE + 'Data from Charig et al. (1986), as discussed by Julious and Mullee (1994).</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: randomisation balances confounders
     ----------------------------------------------------------------------- */
  FIG['fig-ce9-rct'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mode = 0, seed = 1;
    var svgWrap = div('', container);
    var act = buttons(container, ['Patients choose', 'Doctors choose', 'Randomise'], function (q) { mode = q; act(q); draw(); });
    var row = div('', container); row.style.cssText = ROW_CSS;
    btn('New patients', row).addEventListener('click', function () { seed++; draw(); });
    var out = readout(container);
    function draw() {
      var r = rng(seed * 7), P = []; for (var i = 0; i < 80; i++) { var sev = r(); var pT = mode === 0 ? 0.2 + 0.6 * (1 - sev) : mode === 1 ? 0.15 + 0.7 * sev : 0.5; var tr = r() < pT; var out_ = r() < 0.85 - 0.6 * sev; P.push([sev, tr, out_]); }
      var c = C(), nar = (svgWrap.clientWidth || container.clientWidth || 700) < 560, A = newSVG(svgWrap, container, nar ? 160 : 140, 'Patients sorted into treated and untreated groups, shaded by illness severity'), svg = A.svg, fs = A.fs, W = A.W;
      var cols = nar ? 10 : 20, cs = nar ? Math.min(16, (W / 2 - 20) / cols) : Math.min(18, (W / 2 - 40) / cols);
      [[true, 'treated'], [false, 'not treated']].forEach(function (g, gi) {
        var Q = P.filter(function (p) { return p[1] === g[0]; }), x0 = gi ? W / 2 + 10 : 10 + (W / 2 - 20 - cols * cs) / 2;
        if (gi) x0 = W / 2 + (W / 2 - 10 - cols * cs) / 2;
        txt(svg, x0 + cols * cs / 2, 16, g[1] + ' (' + Q.length + ')', { size: fs(10), fill: c.ink });
        Q.forEach(function (p, i) { var sh = Math.round(40 + 160 * p[0]); el('circle', { cx: x0 + (i % cols) * cs + cs / 2, cy: 30 + Math.floor(i / cols) * cs + cs / 2, r: cs * 0.4, fill: 'rgb(220,' + (230 - sh * 0.8).toFixed(0) + ',' + (230 - sh).toFixed(0) + ')', stroke: c.ink2, 'stroke-width': 0.5 }, svg); });
        var ms = Q.reduce(function (s, p) { return s + p[0]; }, 0) / Math.max(1, Q.length), rec = Q.filter(function (p) { return p[2]; }).length / Math.max(1, Q.length);
        if (nar) { txt(svg, x0 + cols * cs / 2, 134, 'severity ' + num(ms, 2), { size: fs(9), fill: c.ink2 }); txt(svg, x0 + cols * cs / 2, 148, 'recovered ' + pct(rec, 0), { size: fs(9), fill: c.ink2 }); } else txt(svg, x0 + cols * cs / 2, 128, 'severity ' + num(ms, 2) + ', recovered ' + pct(rec, 0), { size: fs(9), fill: c.ink2 });
        g.push(ms, rec);
      });
      out.innerHTML = 'In this simulation the treatment does <strong>nothing</strong>; recovery depends only on how ill patients are (darker = sicker). ' + ['When patients choose, the less ill are keener to try it, so the treated group recovers more often: the treatment looks good.', 'When doctors choose, they give it to the sickest, so the treated group does worse: the treatment looks harmful.', 'With <strong>random allocation</strong>, severity is balanced between groups on average, including any factors nobody measured, so any difference in recovery is due to the treatment or to chance, which statistics can quantify.'][mode] +
        NOTE + 'Synthetic patients; severity uniform; recovery probability 0.85 − 0.6 × severity.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: causal diagrams
     ----------------------------------------------------------------------- */
  FIG['fig-ce9-dag'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var k = 0;
    var svgWrap = div('', container);
    var act = buttons(container, ['Confounder', 'Mediator', 'Collider'], function (q) { k = q; act(q); draw(); });
    var out = readout(container);
    var CASES = [
      { z: 'temperature', x: 'ice cream', y: 'drownings', e: [['z', 'x'], ['z', 'y']], txt: 'A <strong>confounder</strong> causes both X and Y, opening a non-causal “back-door” path between them. To estimate the effect of X on Y, <strong>adjust</strong> for Z, for instance by comparing within levels of Z.' },
      { z: 'tar in lungs', x: 'smoking', y: 'cancer', e: [['x', 'z'], ['z', 'y']], txt: 'A <strong>mediator</strong> lies on the causal path from X to Y. Adjusting for it would <strong>hide</strong> the very effect you want to measure: comparing smokers and non-smokers with equal tar would wrongly suggest smoking is harmless.' },
      { z: 'admitted to hospital', x: 'disease A', y: 'disease B', e: [['x', 'z'], ['y', 'z']], txt: 'A <strong>collider</strong> is caused by both X and Y. X and Y may be unrelated in the population, but among people selected on Z (say, hospital patients) they become correlated. Adjusting for a collider <strong>creates</strong> bias: this is Berkson’s paradox.' }
    ];
    function draw() {
      var q = CASES[k], c = C(), A = newSVG(svgWrap, container, 180, 'A causal diagram with three variables and arrows showing which causes which'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var P = { x: [W * (nar ? 0.2 : 0.3), 130], y: [W * (nar ? 0.8 : 0.7), 130], z: [W / 2, 40] };
      var defs = el('defs', {}, svg), mk = el('marker', { id: 'ce9ar', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto' }, defs); el('path', { d: 'M0 0 L10 5 L0 10 Z', fill: c.ink }, mk);
      q.e.forEach(function (e) { var a = P[e[0]], b = P[e[1]], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), s = 34 / L; el('line', { x1: a[0] + dx * s, y1: a[1] + dy * s, x2: b[0] - dx * s, y2: b[1] - dy * s, stroke: c.ink, 'stroke-width': 2, 'marker-end': 'url(#ce9ar)' }, svg); });
      el('line', { x1: P.x[0] + 36, y1: 130, x2: P.y[0] - 36, y2: 130, stroke: c.muted, 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, svg);
      txt(svg, W / 2, 148, 'effect of X on Y?', { size: fs(9), fill: c.muted });
      [['x', q.x, BLUE], ['y', q.y, RED], ['z', q.z, PURPLE]].forEach(function (n) { var p = P[n[0]]; el('ellipse', { cx: p[0], cy: p[1], rx: nar ? 52 : 70, ry: 20, fill: n[2], 'fill-opacity': 0.15, stroke: n[2], 'stroke-width': 1.5 }, svg); txt(svg, p[0], p[1] + 4, n[1], { size: fs(nar ? 9 : 10), fill: c.ink }); txt(svg, p[0], p[1] - 25, n[0].toUpperCase(), { size: fs(9), fill: n[2] }); });
      out.innerHTML = q.txt + ' Causal diagrams, formalised by Judea Pearl, make such assumptions explicit and show which variables to adjust for and which to leave alone.';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-ce9'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'A confounder is…', options: ['A common cause of exposure and outcome', 'A consequence of the outcome', 'A random error', 'A type of test'], answer: 0, explanation: 'It opens a back-door path.' },
      { question: 'In Simpson’s paradox…', options: ['A trend reverses when groups are combined', 'Correlation equals causation', 'Samples are biased', 'P-values are wrong'], answer: 0, explanation: 'Case mix drives the reversal.' },
      { question: 'Randomisation helps because it…', options: ['Balances known and unknown factors on average', 'Guarantees equal groups', 'Removes chance', 'Avoids consent'], answer: 0, explanation: 'Including unmeasured ones.' },
      { question: 'The 1948 MRC trial tested…', options: ['Streptomycin for tuberculosis', 'Penicillin', 'Smoking', 'Polio vaccine'], answer: 0, explanation: 'Often called the first modern RCT.' },
      { question: 'Lind’s 1747 trial found the best scurvy remedy was…', options: ['Oranges and lemons', 'Cider', 'Vinegar', 'Seawater'], answer: 0, explanation: 'Two sailors recovered quickly.' },
      { question: 'Adjusting for a mediator…', options: ['Hides the effect you want', 'Removes confounding', 'Is always required', 'Creates a collider'], answer: 0, explanation: 'It blocks the causal path.' },
      { question: 'Conditioning on a collider…', options: ['Can create a spurious association', 'Removes bias', 'Has no effect', 'Is randomisation'], answer: 0, explanation: 'Berkson’s paradox.' },
      { question: 'Hill’s 1965 considerations include…', options: ['Strength, consistency, dose–response', 'P < 0.05 only', 'Sample size only', 'Random allocation only'], answer: 0, explanation: 'Nine viewpoints.' },
      { question: 'Doll and Hill’s 1950 study linked…', options: ['Smoking and lung cancer', 'Diet and heart disease', 'Asbestos and lungs', 'Alcohol and liver'], answer: 0, explanation: 'A case-control study.' },
      { question: 'Correlation coefficient r ranges from…', options: ['−1 to 1', '0 to 1', '0 to ∞', '−∞ to ∞'], answer: 0, explanation: 'Galton, Pearson.' }
    ]);
  };
})();
