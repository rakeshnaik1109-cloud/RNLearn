/* ==========================================================================
   RNLearn — The Language of Change | Differential Equations, Part 6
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

  /* Series map */
  var SER_PART = 6;
  var SER_SLUGS = ['rates-of-change', 'the-derivative', 'derivatives-at-work', 'the-integral', 'integrals-at-work', 'differential-equations', 'oscillations-and-the-phase-plane', 'complex-numbers-and-phasors', 'fourier-series', 'fourier-transform-and-fft'];
  var SER_PARTS = [
    ['Rates of Change', 'Speed, slope and the idea of a limit: how to measure change at a single instant.'],
    ['The Derivative', 'The rules of differentiation: powers, products, the chain rule, exponentials, logarithms and sines.'],
    ['Derivatives at Work', 'Maxima and minima, linear approximation, Newton’s method and Taylor series.'],
    ['The Integral', 'Area as a limit of sums, the fundamental theorem of calculus and antiderivatives.'],
    ['Integrals at Work', 'Accumulation, averages, volumes, work and probability, and computing integrals numerically.'],
    ['Differential Equations', 'Equations for change: growth and decay, the logistic curve, and Euler’s method.'],
    ['Oscillations and the Phase Plane', 'Second-order equations, springs, damping and resonance, and pictures of motion in the phase plane.'],
    ['Complex Numbers and Phasors', 'Imaginary numbers, Euler’s formula and the rotating arrows that make oscillations simple.'],
    ['Fourier Series', 'Building any periodic signal from sines and cosines, and the Gibbs phenomenon.'],
    ['The Fourier Transform and the FFT', 'Spectra of signals, the fast Fourier transform, convolution and filtering.']
  ];
  var SER_SHORT = ['Rates', 'Derivative', 'Uses', 'Integral', 'Uses', 'Diff. eqns', 'Oscillations', 'Complex', 'Fourier', 'FFT'];
  var SER_GROUPS = [[0, '#d97706', 'Amber: derivatives (Parts 1–3).'], [3, '#0e7490', 'Teal: integrals (4–5).'], [5, '#7c3aed', 'Purple: differential equations (6–7).'], [7, '#16a34a', 'Green: complex numbers and Fourier (8–10).']];
  FIG['fig-cf-map'] = function (figEl) {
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
    { name: 'The first equations', color: '#d97706' },
    { name: 'Populations', color: '#dc2626' },
    { name: 'Solvers and models', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1671', icon: '🌊', era: 0, sec: 3, title: 'Fluxional equations', text: 'In his <em>Method of Fluxions</em>, written in 1671 but published only in 1736, Newton classifies equations relating quantities and their rates, and solves them with series.' },
    { year: '1691', icon: '⛓️', era: 0, sec: 3, title: 'The hanging chain', text: 'Leibniz, Huygens and Johann Bernoulli answer Jacob Bernoulli’s challenge to find the shape of a hanging chain, the catenary, by solving a differential equation.' },
    { year: '1701', icon: '☕', era: 0, sec: 4, title: 'Newton’s law of cooling', text: 'Newton publishes, anonymously, a temperature scale based on the observation that a hot body cools at a rate proportional to its excess temperature.' },
    { year: '1768', icon: '📏', era: 0, sec: 7, title: 'Euler’s method', text: 'In his <em>Institutiones calculi integralis</em>, Euler describes solving a differential equation step by step by following the slope for a short distance at a time.' },
    { year: '1798', icon: '👥', era: 1, sec: 3, title: 'Malthus warns', text: 'Thomas Malthus argues that population grows geometrically while food supply grows only arithmetically, so growth must eventually be checked.' },
    { year: '1838', icon: '📈', era: 1, sec: 5, title: 'The logistic curve', text: 'Pierre-François Verhulst proposes that growth slows as a population approaches a limit, giving the S-shaped logistic curve.' },
    { year: '1895–1901', icon: '🧮', era: 2, sec: 8, title: 'Runge–Kutta methods', text: 'Carl Runge and Wilhelm Kutta devise methods that sample the slope several times per step, giving far more accuracy than Euler’s method.' },
    { year: '1926', icon: '🐟', era: 2, sec: 8, title: 'Predators and prey', text: 'Vito Volterra, following Alfred Lotka, models fish and their predators with a pair of equations whose solutions cycle.' },
    { year: '1927', icon: '🦠', era: 2, sec: 8, title: 'Modelling epidemics', text: 'William Kermack and Anderson McKendrick publish the SIR model, linking the course of an epidemic to rates of infection and recovery.' },
    { year: '1949', icon: '🦴', era: 2, sec: 3, title: 'Radiocarbon dating', text: 'James Arnold and Willard Libby check radiocarbon dates against samples of known age, using the exponential decay of carbon-14.' }
  ];
  FIG['fig-cf6-timeline'] = function (figEl) {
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

  function rk4(f, x, y, h) { var k1 = f(x, y), k2 = f(x + h / 2, y + h * k1 / 2), k3 = f(x + h / 2, y + h * k2 / 2), k4 = f(x + h, y + h * k3); return y + h * (k1 + 2 * k2 + 2 * k3 + k4) / 6; }

  /* -----------------------------------------------------------------------
     Figure: growth, decay and cooling
     ----------------------------------------------------------------------- */
  FIG['fig-cf6-decay'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var P = [
      { name: 'Carbon-14 decay', k: -Math.log(2) / 5730, y0: 100, Ta: 0, T: 30000, kmin: -0.0005, kmax: -0.00002, xl: 'years', yl: 'carbon-14 remaining, %', eq: 'dN/dt = −kN' },
      { name: 'Bacteria doubling', k: Math.log(2) / 20, y0: 1, Ta: 0, T: 180, kmin: 0.01, kmax: 0.08, xl: 'minutes', yl: 'thousands of cells', eq: 'dN/dt = kN' },
      { name: 'Cooling coffee', k: -0.05, y0: 90, Ta: 20, T: 80, kmin: -0.15, kmax: -0.01, xl: 'minutes', yl: 'temperature, °C', eq: 'dT/dt = −k(T − 20 °C)' }
    ];
    var pi = 0, k = P[0].k;
    var svgWrap = div('', container);
    var act = buttons(container, P.map(function (q) { return q.name; }), function (i) { pi = i; k = P[i].k; setR(container, 'cf6-de-k', (k - P[i].kmin) / (P[i].kmax - P[i].kmin)); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cf6-de-k', label: 'Rate constant', min: 0, max: 1, step: 0.002, value: (k - P[0].kmin) / (P[0].kmax - P[0].kmin), unit: '', onChange: function (v) { var q = P[pi]; k = q.kmin + v * (q.kmax - q.kmin); draw(); } });
    var out = readout(container);
    function draw() {
      act(pi);
      var q = P[pi], tau = Math.log(2) / Math.abs(k);
      setVal(container, 'cf6-de-k', 'k = ' + Math.abs(k).toPrecision(3) + ' per ' + q.xl.replace(/s$/, ''));
      function y(t) { return q.Ta + (q.y0 - q.Ta) * Math.exp(k * t); }
      var ymax = pi === 1 ? Math.min(600, y(q.T)) * 1.05 : q.y0 * 1.08;
      var c = C(), A = newSVG(svgWrap, container, 270, 'A quantity changing at a rate proportional to its size, or to its difference from the surroundings'), W = A.W, svg = A.svg, fs = A.fs;
      var o = { L: 50, R: W - 14, T: 14, B: 236, x0: 0, x1: q.T, y0: 0, y1: ymax, xl: q.xl, yl: q.yl };
      var ax = plotAxes(svg, c, fs, o);
      if (q.Ta) el('line', { x1: o.L, y1: ax.Y(q.Ta), x2: o.R, y2: ax.Y(q.Ta), stroke: BLUE, 'stroke-dasharray': '5 4' }, svg);
      var g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      for (var j = 1; j * tau < q.T && j < 12; j++) { el('line', { x1: ax.X(j * tau), y1: ax.Y(y(j * tau)), x2: ax.X(j * tau), y2: o.B, stroke: c.faint, 'stroke-dasharray': '2 3' }, g); el('circle', { cx: ax.X(j * tau), cy: ax.Y(y(j * tau)), r: 3.5, fill: RED }, g); }
      fplot(svg, ax, o, y, { stroke: c.ink, 'stroke-width': 2.4 });
      var tl = pi === 0 ? 'half-life' : pi === 1 ? 'doubling time' : 'time for the excess temperature to halve';
      out.innerHTML = 'Equation: <strong>' + q.eq + '</strong>. Solution: ' + (q.Ta ? 'T = 20 + 70 e<sup>−kt</sup>' : 'N = N₀ e<sup>' + (k < 0 ? '−' : '') + 'kt</sup>') + '. The ' + tl + ' is ln 2 / k = <strong>' + (tau < 100 ? tau.toFixed(1) : Math.round(tau)) + ' ' + q.xl + '</strong> (red dots). ' +
        (pi === 0 ? 'A sample with a quarter of its original carbon-14 is about two half-lives old.' : pi === 1 ? 'In three hours, nine doublings turn one thousand cells into 512 thousand.' : 'The coffee approaches room temperature (blue) but, in this model, never quite reaches it.') +
        NOTE + 'When the rate of change is proportional to the amount, the amount changes exponentially, with a fixed halving or doubling time.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the logistic equation
     ----------------------------------------------------------------------- */
  FIG['fig-cf6-logistic'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var r = 0.5, K = 800, P0 = 20;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cf6-lo-r', label: 'Growth rate r', min: 0.1, max: 1.2, step: 0.01, value: r, unit: '', onChange: function (v) { r = v; draw(); } });
    FIG.slider(ctr, { id: 'cf6-lo-k', label: 'Carrying capacity K', min: 200, max: 1000, step: 10, value: K, unit: '', onChange: function (v) { K = v; draw(); } });
    FIG.slider(ctr, { id: 'cf6-lo-p', label: 'Starting population', min: 5, max: 1100, step: 5, value: P0, unit: '', onChange: function (v) { P0 = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'cf6-lo-r', r.toFixed(2) + ' per year'); setVal(container, 'cf6-lo-k', String(K)); setVal(container, 'cf6-lo-p', String(P0));
      function P(t) { return K / (1 + (K / P0 - 1) * Math.exp(-r * t)); }
      var c = C(), A = newSVG(svgWrap, container, 280, 'Left: logistic growth against exponential growth. Right: the growth rate against population'), W = A.W, svg = A.svg, fs = A.fs;
      var narrow = W < 560, o1 = narrow ? { L: 50, R: W - 14, T: 14, B: 150 } : { L: 50, R: W * 0.62, T: 14, B: 240 }, o2 = narrow ? { L: 50, R: W - 14, T: 176, B: 262 } : { L: W * 0.62 + 50, R: W - 14, T: 14, B: 240 };
      o1.x0 = 0; o1.x1 = 30; o1.y0 = 0; o1.y1 = 1150; o1.xl = 'years'; o1.yl = 'population';
      var a1 = plotAxes(svg, c, fs, o1);
      el('line', { x1: o1.L, y1: a1.Y(K), x2: o1.R, y2: a1.Y(K), stroke: BLUE, 'stroke-dasharray': '5 4' }, svg);
      txt(svg, o1.R - 4, a1.Y(K) - 5, 'K', { anchor: 'end', size: fs(10), fill: BLUE, weight: 600 });
      fplot(svg, a1, o1, function (t) { return P0 * Math.exp(r * t); }, { stroke: RED, 'stroke-width': 1.6, 'stroke-dasharray': '6 4' });
      fplot(svg, a1, o1, P, { stroke: c.ink, 'stroke-width': 2.4 });
      var th = P0 < K / 2 ? Math.log(K / P0 - 1) / r : NaN;
      if (isFinite(th) && th < 30) el('circle', { cx: a1.X(th), cy: a1.Y(K / 2), r: 4.5, fill: GREEN }, svg);
      legend(svg, [[c.ink, 'logistic'], [RED, 'exponential', '6 4']], o1.L + 10, o1.T + 12, fs, c);
      o2.x0 = 0; o2.x1 = 1150; o2.y0 = Math.min(-36, r * 1150 * (1 - 1150 / K) * 1.05); o2.y1 = 300; o2.xl = 'population P'; o2.yl = 'dP/dt';
      var a2 = plotAxes(svg, c, fs, o2);
      fplot(svg, a2, o2, function (p) { return r * p * (1 - p / K); }, { stroke: PURPLE, 'stroke-width': 2.2 });
      [[0, 'unstable'], [K, 'stable']].forEach(function (e) { el('circle', { cx: a2.X(e[0]), cy: a2.Y(0), r: 5, fill: e[0] ? c.ink : c.surface, stroke: c.ink, 'stroke-width': 1.5 }, svg); });
      el('circle', { cx: a2.X(Math.min(P0, 1150)), cy: a2.Y(r * P0 * (1 - P0 / K)), r: 4, fill: RED }, svg);
      out.innerHTML = 'dP/dt = rP(1 − P/K). At first growth is nearly exponential (red dashed), but it slows as P nears the carrying capacity K = ' + K + ' and the population levels off. ' +
        (isFinite(th) ? 'Growth is fastest at P = K/2 = ' + K / 2 + ', reached after <strong>' + th.toFixed(1) + ' years</strong> (green dot), where the rate curve on the right peaks at rK/4 = ' + (r * K / 4).toFixed(0) + ' per year.' : P0 > K ? 'Starting above K, the rate is negative: the population falls back to K.' : 'Starting above K/2, growth slows from the start.') +
        NOTE + 'On the right, the rate depends only on P. Where the curve is above the axis P grows, where below it shrinks; K (filled dot) is a stable equilibrium, 0 (open dot) an unstable one.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: slope fields
     ----------------------------------------------------------------------- */
  FIG['fig-cf6-field'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var E = [
      { name: 'y′ = y', f: function (x, y) { return y; }, d: 'growth' },
      { name: 'y′ = x − y', f: function (x, y) { return x - y; }, d: 'chasing a moving target' },
      { name: 'y′ = y(1 − y)', f: function (x, y) { return y * (1 - y); }, d: 'logistic' },
      { name: 'y′ = sin x − y', f: function (x, y) { return Math.sin(x) - y; }, d: 'a driven, damped system' },
      { name: 'y′ = x² + y²', f: function (x, y) { return x * x + y * y; }, d: 'blows up in finite time' }
    ];
    var ei = 1, X0 = -2.5, Y0 = 1.5;
    var svgWrap = div('', container);
    var act = buttons(container, E.map(function (q) { return q.name; }), function (i) { ei = i; draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cf6-fi-x', label: 'Start x₀', min: -3, max: 3, step: 0.05, value: X0, unit: '', onChange: function (v) { X0 = v; draw(); } });
    FIG.slider(ctr, { id: 'cf6-fi-y', label: 'Start y₀', min: -2, max: 2, step: 0.05, value: Y0, unit: '', onChange: function (v) { Y0 = v; draw(); } });
    var out = readout(container);
    function draw() {
      act(ei);
      setVal(container, 'cf6-fi-x', X0.toFixed(2)); setVal(container, 'cf6-fi-y', Y0.toFixed(2));
      var q = E[ei], c = C(), A = newSVG(svgWrap, container, 300, 'A slope field with a solution curve through a chosen starting point'), W = A.W, svg = A.svg, fs = A.fs;
      var o = { L: 40, R: W - 14, T: 14, B: 270, x0: -3, x1: 3, y0: -2.2, y1: 2.2, xl: 'x', yl: 'y' };
      var ax = plotAxes(svg, c, fs, o), nx = Math.round((o.R - o.L) / 26), ny = 15, sxp = (o.R - o.L) / (o.x1 - o.x0), syp = (o.B - o.T) / (o.y1 - o.y0);
      for (var i = 0; i < nx; i++) for (var j = 0; j < ny; j++) {
        var x = o.x0 + (i + 0.5) * (o.x1 - o.x0) / nx, y = o.y0 + (j + 0.5) * (o.y1 - o.y0) / ny, m = q.f(x, y);
        var dx = 1, dy = m * syp / sxp, L = Math.sqrt(dx * dx + dy * dy), len = 8;
        el('line', { x1: ax.X(x) - dx / L * len, y1: ax.Y(y) + dy / L * len, x2: ax.X(x) + dx / L * len, y2: ax.Y(y) - dy / L * len, stroke: c.muted, 'stroke-width': 1.2, 'stroke-opacity': 0.75 }, svg);
      }
      var g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), blow = null;
      [1, -1].forEach(function (s) {
        var P = [[X0, Y0]], x = X0, y = Y0, h = 0.01 * s;
        for (var k = 0; k < 700; k++) { y = rk4(q.f, x, y, h); x += h; if (!isFinite(y) || Math.abs(y) > 50) { if (s > 0) blow = x; break; } P.push([x, y]); if (x < o.x0 || x > o.x1) break; }
        poly(g, P, ax.X, ax.Y, { stroke: RED, 'stroke-width': 2.6, fill: 'none' });
      });
      el('circle', { cx: ax.X(X0), cy: ax.Y(Y0), r: 5.5, fill: BLUE }, svg);
      out.innerHTML = '<strong>' + q.name + '</strong> (' + q.d + '). Each short line has the slope the equation demands at that point. The red curve is the solution through the blue starting point: it follows the slopes everywhere. Starting at y(' + X0.toFixed(2) + ') = ' + Y0.toFixed(2) + ', the slope there is ' + q.f(X0, Y0).toFixed(3) + '. ' +
        (blow !== null ? '<strong>This solution shoots off to infinity near x = ' + blow.toFixed(2) + '.</strong> ' : '') +
        NOTE + 'Move the starting point: through each point passes exactly one solution, and different solutions never cross.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Euler's method versus Runge–Kutta
     ----------------------------------------------------------------------- */
  FIG['fig-cf6-euler'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var f = function (x, y) { return y; }, n = 4, mi = 0;
    var svgWrap = div('', container);
    var act = buttons(container, ['Euler’s method', 'Runge–Kutta (RK4)'], function (i) { mi = i; draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cf6-eu-n', label: 'Number of steps from 0 to 2', min: 1, max: 40, step: 1, value: n, unit: '', onChange: function (v) { n = v; draw(); } });
    var out = readout(container);
    function solve(m, N) { var h = 2 / N, x = 0, y = 1, P = [[0, 1]]; for (var k = 0; k < N; k++) { y = m ? rk4(f, x, y, h) : y + h * f(x, y); x += h; P.push([x, y]); } return P; }
    function draw() {
      act(mi);
      setVal(container, 'cf6-eu-n', n + ' step' + (n > 1 ? 's' : '') + ', h = ' + (2 / n).toFixed(3));
      var c = C(), A = newSVG(svgWrap, container, 270, 'Numerical solutions of y′ = y compared with the exact exponential'), W = A.W, svg = A.svg, fs = A.fs;
      var o = { L: 44, R: W - 14, T: 14, B: 236, x0: 0, x1: 2.05, y0: 0, y1: 8, xl: 'x', yl: 'y' };
      var ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, Math.exp, { stroke: c.ink, 'stroke-width': 2.4 });
      var P = solve(mi, n), col = mi ? GREEN : RED, h = 2 / n;
      if (!mi) for (var k = 0; k < n; k++) { var x = P[k][0], y = P[k][1]; el('line', { x1: ax.X(x), y1: ax.Y(y), x2: ax.X(x + h), y2: ax.Y(y + h * y), stroke: col, 'stroke-width': 2 }, svg); }
      else poly(svg, P, ax.X, ax.Y, { stroke: col, 'stroke-width': 2, fill: 'none', 'stroke-dasharray': '5 3' });
      P.forEach(function (p) { el('circle', { cx: ax.X(p[0]), cy: ax.Y(p[1]), r: 3.5, fill: col }, svg); });
      legend(svg, [[c.ink, 'exact y = eˣ'], [col, mi ? 'RK4 steps' : 'Euler steps']], o.L + 10, o.T + 12, fs, c);
      var ex = Math.exp(2), rows = [5, 10, 20, 40].map(function (N) { var e1 = solve(0, N)[N][1] - ex, e2 = solve(1, N)[N][1] - ex; return '<tr><td style="padding:0 0.8rem 0 0;">' + N + ' steps</td><td style="padding:0 0.8rem 0 0;">Euler error ' + e1.toExponential(1) + '</td><td>RK4 error ' + e2.toExponential(1) + '</td></tr>'; }).join('');
      var yN = P[n][1];
      out.innerHTML = 'Solving y′ = y from y(0) = 1, whose exact solution is eˣ, so y(2) = e² = 7.38906. ' + (mi ? 'RK4' : 'Euler') + ' with ' + n + ' steps gives <strong>' + yN.toFixed(5) + '</strong>, error <strong>' + (yN - ex).toExponential(2) + '</strong>.' +
        '<table style="margin-top:0.4rem;font-variant-numeric:tabular-nums;font-size:0.86rem;">' + rows + '</table>' +
        NOTE + (mi ? 'RK4 samples the slope four times per step; doubling the steps cuts its error about 16-fold.' : 'Euler follows the slope at the start of each step, so it always lags behind a curve that bends upwards. Doubling the steps only halves its error.') + '</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-cf6'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'A differential equation is an equation involving…', options: ['Only numbers', 'An unknown function and its derivatives', 'Two different variables only', 'Integrals only'], answer: 1, explanation: 'It relates a quantity to its rates of change.' },
      { question: 'The solution of dy/dt = ky with y(0) = y₀ is…', options: ['y₀ + kt', 'y₀ e^(kt)', 'y₀ t^k', 'k e^(y₀t)'], answer: 1, explanation: 'Exponential growth (k > 0) or decay (k < 0).' },
      { question: 'Carbon-14 has a half-life of about 5730 years. A sample with 1/8 of its original carbon-14 is about how old?', options: ['5730 years', '11 460 years', '17 190 years', '45 840 years'], answer: 2, explanation: 'Three half-lives.' },
      { question: 'Newton’s law of cooling says a hot object cools at a rate proportional to…', options: ['Its temperature', 'Its excess over the surrounding temperature', 'Time', 'Its mass'], answer: 1, explanation: 'dT/dt = −k(T − T_surroundings).' },
      { question: 'In the logistic equation, growth is fastest when the population is…', options: ['Smallest', 'Half the carrying capacity', 'At the carrying capacity', 'Twice the carrying capacity'], answer: 1, explanation: 'rP(1 − P/K) peaks at P = K/2.' },
      { question: 'A slope field shows…', options: ['The solution only', 'The slope the equation requires at each point', 'The error', 'The integral'], answer: 1, explanation: 'Solutions are curves that follow the little lines.' },
      { question: 'One step of Euler’s method with step h is…', options: ['y + h f(x, y)', 'y − f(x, y)/h', 'y f(x, y)', 'y + f(x + h, y)'], answer: 0, explanation: 'Follow the current slope for a distance h.' },
      { question: 'Halving the step size in Euler’s method makes the error roughly…', options: ['A quarter', 'Half', 'The same', 'Double'], answer: 1, explanation: 'Euler is a first-order method.' },
      { question: 'Who proposed the logistic model of population growth?', options: ['Malthus', 'Verhulst', 'Euler', 'Volterra'], answer: 1, explanation: 'Pierre-François Verhulst, 1838.' },
      { question: 'The solution of y′ = x² + y² starting at y(0) = 1…', options: ['Decays to zero', 'Grows forever but slowly', 'Becomes infinite at a finite x', 'Oscillates'], answer: 2, explanation: 'Nonlinear equations can blow up in finite time.' }
    ]);
  };
})();
