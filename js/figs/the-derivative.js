/* ==========================================================================
   RNLearn — The Language of Change | The Derivative, Part 2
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
  var SER_PART = 2;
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
    { name: 'Before calculus', color: '#d97706' },
    { name: 'The rules are found', color: '#dc2626' },
    { name: 'Functions take centre stage', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1614', icon: '📜', era: 0, sec: 6, title: 'Napier’s logarithms', text: 'John Napier publishes tables of logarithms, turning multiplication into addition. The natural logarithm, whose slope is 1/x, is hidden inside his construction.' },
    { year: '1665–66', icon: '🍎', era: 1, sec: 3, title: 'Newton’s fluxions', text: 'Away from Cambridge during the plague, Isaac Newton works out how to find the rate of change of powers and sums, the core of his method of fluxions.' },
    { year: '1670', icon: '📐', era: 1, sec: 3, title: 'Barrow’s tangents', text: 'Isaac Barrow, Newton’s teacher at Cambridge, publishes <em>Lectiones geometricae</em>, with geometric methods for tangents that come close to the rules of calculus.' },
    { year: '1675', icon: '✒️', era: 1, sec: 4, title: 'Leibniz’s product rule', text: 'In his notebooks Gottfried Leibniz introduces the symbols d and ∫, and works out how to differentiate a product: d(xy) = x dy + y dx.' },
    { year: '1683', icon: '💰', era: 0, sec: 6, title: 'Compound interest and e', text: 'Jacob Bernoulli asks what happens when interest is compounded more and more often, and finds that the growth approaches a limit between 2 and 3: the number now called e.' },
    { year: '1684', icon: '📰', era: 1, sec: 4, title: 'The rules in print', text: 'Leibniz publishes <em>Nova methodus</em>, the first printed account of calculus, giving the rules for sums, products, quotients and powers in six pages.' },
    { year: '1696', icon: '📘', era: 1, sec: 5, title: 'The first textbook', text: 'The Marquis de l’Hôpital publishes <em>Analyse des infiniment petits</em>, the first calculus textbook, based on lessons bought from Johann Bernoulli.' },
    { year: '1748', icon: '📗', era: 2, sec: 7, title: 'Euler’s <em>Introductio</em>', text: 'Leonhard Euler makes the function the central object of analysis and treats eˣ, logarithms, sines and cosines as functions with their own series and rules.' },
    { year: '1797', icon: '′', era: 2, sec: 8, title: 'Lagrange’s prime notation', text: 'Joseph-Louis Lagrange writes the derivative of f as f′ and calls it the derived function, the origin of the word “derivative”.' }
  ];
  FIG['fig-cf2-timeline'] = function (figEl) {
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
     Figure: a function and its derivative
     ----------------------------------------------------------------------- */
  FIG['fig-cf2-graph'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var F = [
      { name: 'Cubic x³ − 3x', f: function (x) { return x * x * x - 3 * x; }, d: function (x) { return 3 * x * x - 3; }, dd: function (x) { return 6 * x; }, x0: -2.4, x1: 2.4, y0: -4, y1: 4, d0: -4, d1: 12, df: '3x² − 3' },
      { name: 'Sine sin x', f: Math.sin, d: Math.cos, dd: function (x) { return -Math.sin(x); }, x0: -1, x1: 7.3, y0: -1.4, y1: 1.4, d0: -1.4, d1: 1.4, df: 'cos x' },
      { name: 'Exponential eˣ', f: Math.exp, d: Math.exp, dd: Math.exp, x0: -2.5, x1: 2, y0: -0.5, y1: 7.5, d0: -0.5, d1: 7.5, df: 'eˣ' },
      { name: 'A bump 1/(1 + x²)', f: function (x) { return 1 / (1 + x * x); }, d: function (x) { return -2 * x / Math.pow(1 + x * x, 2); }, dd: function (x) { return (6 * x * x - 2) / Math.pow(1 + x * x, 3); }, x0: -3.5, x1: 3.5, y0: -0.2, y1: 1.2, d0: -0.8, d1: 0.8, df: '−2x / (1 + x²)²' }
    ];
    var fi = 0, u = 0.15;
    var svgWrap = div('', container);
    var act = buttons(container, F.map(function (q) { return q.name; }), function (i) { fi = i; draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cf2-gr-x', label: 'Move the point along the curve', min: 0, max: 1, step: 0.002, value: u, unit: '', onChange: function (v) { u = v; draw(); } });
    var out = readout(container);
    function draw() {
      act(fi);
      var q = F[fi], x = q.x0 + u * (q.x1 - q.x0), y = q.f(x), m = q.d(x), k = q.dd(x);
      setVal(container, 'cf2-gr-x', 'x = ' + x.toFixed(2));
      var c = C(), A = newSVG(svgWrap, container, 440, 'A function with its tangent line above, and its derivative traced below'), W = A.W, svg = A.svg, fs = A.fs;
      var o1 = { L: 46, R: W - 14, T: 22, B: 196, x0: q.x0, x1: q.x1, y0: q.y0, y1: q.y1, yl: 'f(x)' };
      var o2 = { L: 46, R: W - 14, T: 236, B: 410, x0: q.x0, x1: q.x1, y0: q.d0, y1: q.d1, xl: 'x', yl: 'f′(x)' };
      txt(svg, o1.L + 6, 14, 'the function f and its tangent', { anchor: 'start', size: fs(10), fill: c.ink2 });
      txt(svg, o2.L + 6, 228, 'the derivative f′ = slope of the tangent, ' + q.df, { anchor: 'start', size: fs(10), fill: c.ink2 });
      var a1 = plotAxes(svg, c, fs, o1), a2 = plotAxes(svg, c, fs, o2);
      // shade where increasing on the top plot
      var g1 = clipG(svg, o1.L, o1.T, o1.R - o1.L, o1.B - o1.T), N = 160;
      for (var i = 0; i < N; i++) { var xa = q.x0 + (q.x1 - q.x0) * i / N, xb = q.x0 + (q.x1 - q.x0) * (i + 1) / N, s = q.d((xa + xb) / 2); el('rect', { x: a1.X(xa), y: o1.T, width: a1.X(xb) - a1.X(xa) + 0.5, height: o1.B - o1.T, fill: s > 0 ? GREEN : RED, 'fill-opacity': 0.06 }, g1); }
      fplot(svg, a1, o1, q.f, { stroke: c.ink, 'stroke-width': 2.2 });
      var w = (q.x1 - q.x0) * 0.16, th = 1 / Math.sqrt(1 + m * m);
      el('line', { x1: a1.X(x - w * th), y1: a1.Y(y - m * w * th), x2: a1.X(x + w * th), y2: a1.Y(y + m * w * th), stroke: RED, 'stroke-width': 2.4 }, g1);
      el('circle', { cx: a1.X(x), cy: a1.Y(y), r: 5, fill: RED }, g1);
      fplot(svg, a2, o2, q.d, { stroke: c.faint, 'stroke-width': 1.2, 'stroke-dasharray': '3 3' });
      var o3 = { x0: q.x0, x1: x, y0: q.d0, y1: q.d1, L: o2.L, R: o2.R, T: o2.T, B: o2.B };
      fplot(svg, a2, o3, q.d, { stroke: BLUE, 'stroke-width': 2.4 });
      var g2 = clipG(svg, o2.L, o2.T, o2.R - o2.L, o2.B - o2.T);
      el('line', { x1: a2.X(x), y1: o1.T, x2: a2.X(x), y2: o2.B, stroke: c.muted, 'stroke-width': 1, 'stroke-dasharray': '2 3' }, svg);
      el('circle', { cx: a2.X(x), cy: a2.Y(m), r: 5, fill: RED }, g2);
      var trend = Math.abs(m) < 0.03 * Math.max(1, q.d1 - q.d0) ? 'is <strong>flat</strong>: f′ = 0, a candidate for a peak or a trough' : m > 0 ? 'is <strong>rising</strong>, so f′ is positive (green region)' : 'is <strong>falling</strong>, so f′ is negative (red region)';
      var bend = Math.abs(k) < 0.02 ? 'Here the bending changes direction: an <strong>inflection point</strong>, where f′ has a peak or a trough.' : k > 0 ? 'The curve bends upwards (concave up), so the slope is increasing: f′ is going up.' : 'The curve bends downwards (concave down), so the slope is decreasing: f′ is going down.';
      out.innerHTML = 'At x = ' + x.toFixed(2) + ': f(x) = <strong>' + y.toFixed(3) + '</strong>, slope f′(x) = <strong>' + m.toFixed(3) + '</strong>. The curve ' + trend + '. ' + bend +
        NOTE + 'The lower graph is drawn by recording the slope of the upper one as the point moves. The dotted line shows the whole derivative.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the product rule as a growing rectangle
     ----------------------------------------------------------------------- */
  FIG['fig-cf2-product'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var U = 3, V = 2, dx = 0.5, up = 1, vp = 0.8;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cf2-pr-u', label: 'Width u', min: 1, max: 4, step: 0.1, value: U, unit: '', onChange: function (v) { U = v; draw(); } });
    FIG.slider(ctr, { id: 'cf2-pr-v', label: 'Height v', min: 1, max: 3, step: 0.1, value: V, unit: '', onChange: function (v) { V = v; draw(); } });
    FIG.slider(ctr, { id: 'cf2-pr-d', label: 'Step Δx', min: 0.01, max: 1, step: 0.01, value: dx, unit: '', onChange: function (v) { dx = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'cf2-pr-u', 'u = ' + U.toFixed(1)); setVal(container, 'cf2-pr-v', 'v = ' + V.toFixed(1)); setVal(container, 'cf2-pr-d', 'Δx = ' + dx.toFixed(2));
      var du = up * dx, dv = vp * dx;
      var c = C(), A = newSVG(svgWrap, container, 284, 'A rectangle of sides u and v growing by du and dv'), W = A.W, svg = A.svg, fs = A.fs;
      var maxW = 4 + up, maxH = 3 + vp, s = Math.min((W - 80) / maxW, 236 / maxH), x0 = Math.max(40, (W - maxW * s) / 2), y0 = 262;
      function R(x, y, w, h, col, op) { el('rect', { x: x0 + x * s, y: y0 - (y + h) * s, width: w * s, height: h * s, fill: col, 'fill-opacity': op, stroke: col, 'stroke-width': 1.2 }, svg); }
      R(0, 0, U, V, BLUE, 0.18); R(U, 0, du, V, AMBER, 0.45); R(0, V, U, dv, GREEN, 0.45); R(U, V, du, dv, RED, 0.7);
      txt(svg, x0 + U * s / 2, y0 - V * s / 2 + 5, 'uv', { size: fs(14), fill: BLUE, weight: 600 });
      if (du * s > 22) txt(svg, x0 + (U + du / 2) * s, y0 - V * s / 2 + 4, 'v·du', { size: fs(11), fill: AMBER, weight: 600 });
      if (dv * s > 14) txt(svg, x0 + U * s / 2, y0 - (V + dv / 2) * s + 4, 'u·dv', { size: fs(11), fill: GREEN, weight: 600 });
      txt(svg, x0 + U * s / 2, y0 + 14, 'u', { size: fs(11), fill: c.ink2 });
      txt(svg, x0 - 10, y0 - V * s / 2, 'v', { size: fs(11), fill: c.ink2 });
      if (du * s > 8 && dv * s > 8) { txt(svg, x0 + (U + du) * s + 6, y0 - (V + dv) * s - 4, 'du·dv', { anchor: 'start', size: fs(10), fill: RED, weight: 600 }); }
      var dA = (U + du) * (V + dv) - U * V, rate = dA / dx, exact = V * up + U * vp;
      out.innerHTML = 'The sides grow at rates u′ = ' + up + ' and v′ = ' + vp + ', so over a step Δx they grow by du = ' + du.toFixed(3) + ' and dv = ' + dv.toFixed(3) + '. The area grows by ' +
        '<span style="color:' + AMBER + '">v·du = ' + (V * du).toFixed(3) + '</span> + <span style="color:' + GREEN + '">u·dv = ' + (U * dv).toFixed(3) + '</span> + <span style="color:' + RED + '">du·dv = ' + (du * dv).toFixed(4) + '</span>. ' +
        'Dividing by Δx: ΔA/Δx = <strong>' + rate.toFixed(4) + '</strong>, against the product rule’s v u′ + u v′ = <strong>' + exact.toFixed(4) + '</strong>. ' +
        (dx < 0.05 ? 'The red corner is now negligible: it shrinks like Δx², so it vanishes from the rate.' : 'Make Δx smaller: the red corner shrinks much faster than the strips.') +
        NOTE + 'This is Leibniz’s argument: d(uv) = u dv + v du, because the corner du·dv is a product of two small quantities.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the chain rule as stretching number lines
     ----------------------------------------------------------------------- */
  FIG['fig-cf2-chain'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var P = [
      { name: 'y = (3x)²', g: function (x) { return 3 * x; }, gp: function () { return 3; }, f: function (u) { return u * u; }, fp: function (u) { return 2 * u; }, gs: 'u = 3x', fs: 'y = u²', gd: '3', fd: '2u' },
      { name: 'y = sin(x²)', g: function (x) { return x * x; }, gp: function (x) { return 2 * x; }, f: Math.sin, fp: Math.cos, gs: 'u = x²', fs: 'y = sin u', gd: '2x', fd: 'cos u' },
      { name: 'y = e^(sin x)', g: Math.sin, gp: Math.cos, f: Math.exp, fp: Math.exp, gs: 'u = sin x', fs: 'y = eᵘ', gd: 'cos x', fd: 'eᵘ' }
    ];
    var pi = 0, X = 0.6, dx = 0.1;
    var svgWrap = div('', container);
    var act = buttons(container, P.map(function (q) { return q.name; }), function (i) { pi = i; draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cf2-ch-x', label: 'Input x', min: -1.5, max: 1.5, step: 0.01, value: X, unit: '', onChange: function (v) { X = v; draw(); } });
    FIG.slider(ctr, { id: 'cf2-ch-d', label: 'Nudge Δx', min: 0.005, max: 0.3, step: 0.005, value: dx, unit: '', onChange: function (v) { dx = v; draw(); } });
    var out = readout(container);
    function rangeOf(fn, a, b) { var lo = Infinity, hi = -Infinity; for (var i = 0; i <= 200; i++) { var v = fn(a + (b - a) * i / 200); lo = Math.min(lo, v); hi = Math.max(hi, v); } var pad = (hi - lo) * 0.06 || 1; return [lo - pad, hi + pad]; }
    function draw() {
      act(pi);
      setVal(container, 'cf2-ch-x', 'x = ' + X.toFixed(2)); setVal(container, 'cf2-ch-d', 'Δx = ' + dx.toFixed(3));
      var q = P[pi], c = C(), A = newSVG(svgWrap, container, 270, 'Three number lines showing how a small change in x is stretched into changes in u and then y'), W = A.W, svg = A.svg, fs = A.fs;
      var L = 70, Rr = W - 20, ys = [50, 140, 230];
      var xr = [-1.8, 1.8], ur = rangeOf(q.g, xr[0], xr[1]), yr = rangeOf(function (x) { return q.f(q.g(x)); }, xr[0], xr[1]);
      var rs = [xr, ur, yr], names = ['x', q.gs, q.fs];
      function M(k, v) { return L + (v - rs[k][0]) / (rs[k][1] - rs[k][0]) * (Rr - L); }
      var a = [X, q.g(X), q.f(q.g(X))], b = [X + dx, q.g(X + dx), q.f(q.g(X + dx))];
      for (var k = 0; k < 2; k++) {
        el('polygon', { points: [M(k, a[k]) + ',' + ys[k], M(k, b[k]) + ',' + ys[k], M(k + 1, b[k + 1]) + ',' + ys[k + 1], M(k + 1, a[k + 1]) + ',' + ys[k + 1]].join(' '), fill: [AMBER, GREEN][k], 'fill-opacity': 0.18 }, svg);
      }
      for (k = 0; k < 3; k++) {
        el('line', { x1: L, y1: ys[k], x2: Rr, y2: ys[k], stroke: c.muted, 'stroke-width': 1.2 }, svg);
        niceTicks(rs[k][0], rs[k][1], 6).forEach(function (t) { el('line', { x1: M(k, t[0]), y1: ys[k] - 4, x2: M(k, t[0]), y2: ys[k] + 4, stroke: c.muted }, svg); txt(svg, M(k, t[0]), ys[k] + 17, t[1], { size: fs(9), fill: c.muted }); });
        txt(svg, 8, ys[k] + 4, names[k], { anchor: 'start', size: fs(10), fill: c.ink, weight: 600 });
        var col = [BLUE, AMBER, GREEN][k];
        el('line', { x1: M(k, a[k]), y1: ys[k], x2: M(k, b[k]), y2: ys[k], stroke: col, 'stroke-width': 6, 'stroke-linecap': 'round' }, svg);
        el('circle', { cx: M(k, a[k]), cy: ys[k], r: 4, fill: c.ink }, svg);
      }
      var r1 = (b[1] - a[1]) / dx, r2 = Math.abs(b[1] - a[1]) > 1e-12 ? (b[2] - a[2]) / (b[1] - a[1]) : q.fp(a[1]), ex1 = q.gp(X), ex2 = q.fp(a[1]);
      out.innerHTML = 'A nudge Δx = ' + dx.toFixed(3) + ' in x becomes Δu = ' + (b[1] - a[1]).toFixed(4) + ' in u (stretched by Δu/Δx = <strong>' + r1.toFixed(3) + '</strong>; exact u′ = ' + q.gd + ' = ' + ex1.toFixed(3) + '), and then Δy = ' + (b[2] - a[2]).toFixed(4) + ' in y (stretched by Δy/Δu = <strong>' + r2.toFixed(3) + '</strong>; exact ' + q.fd + ' = ' + ex2.toFixed(3) + '). ' +
        'The overall stretch is Δy/Δx = <strong>' + ((b[2] - a[2]) / dx).toFixed(3) + '</strong>; the chain rule gives ' + ex2.toFixed(3) + ' × ' + ex1.toFixed(3) + ' = <strong>' + (ex1 * ex2).toFixed(3) + '</strong>.' +
        NOTE + 'Stretch factors multiply: dy/dx = (dy/du)(du/dx). Shrink Δx and the measured stretches approach the exact derivatives.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: which exponential is its own derivative?
     ----------------------------------------------------------------------- */
  FIG['fig-cf2-exp'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var B = 2;
    var svgWrap = div('', container);
    var row = div('', container); row.style.cssText = ROW_CSS;
    [['b = 2', 2], ['b = e', Math.E], ['b = 3', 3]].forEach(function (p) { btn(p[0], row).addEventListener('click', function () { B = p[1]; setR(container, 'cf2-ex-b', B); draw(); }); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cf2-ex-b', label: 'Base b of the exponential bˣ', min: 1.5, max: 4, step: 0.001, value: B, unit: '', onChange: function (v) { B = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'cf2-ex-b', 'b = ' + B.toFixed(3));
      var c = C(), A = newSVG(svgWrap, container, 290, 'The exponential b to the x and its slope, which match only when b equals e'), W = A.W, svg = A.svg, fs = A.fs;
      var o = { L: 44, R: W - 14, T: 14, B: 250, x0: -2, x1: 2, y0: -0.5, y1: 8, xl: 'x', yl: 'y' };
      var ax = plotAxes(svg, c, fs, o), lb = Math.log(B);
      fplot(svg, ax, o, function (x) { return Math.pow(B, x); }, { stroke: c.ink, 'stroke-width': 2.4 });
      fplot(svg, ax, o, function (x) { return lb * Math.pow(B, x); }, { stroke: RED, 'stroke-width': 2, 'stroke-dasharray': '7 4' });
      fplot(svg, ax, o, function (x) { return 1 + lb * x; }, { stroke: GREEN, 'stroke-width': 1.5 });
      el('circle', { cx: ax.X(0), cy: ax.Y(1), r: 4.5, fill: GREEN }, svg);
      legend(svg, [[c.ink, 'y = bˣ'], [RED, 'its slope', '7 4'], [GREEN, 'tangent at x = 0']], o.L + 10, o.T + 12, fs, c);
      var n = [1, 12, 365, 1e6].map(function (k) { return '<tr><td style="padding:0 0.8rem 0 0;">n = ' + (k === 1e6 ? '1 000 000' : k) + '</td><td>' + Math.pow(1 + 1 / k, k).toFixed(6) + '</td></tr>'; }).join('');
      var close = Math.abs(B - Math.E) < 0.01;
      out.innerHTML = 'The slope of bˣ is always the same multiple of its height: slope ÷ height = <strong>' + lb.toFixed(4) + '</strong>, the natural logarithm of b, which is also the slope of the tangent at x = 0. ' +
        (close ? '<strong>With b = e = 2.71828…, the multiple is exactly 1: the curve and its slope coincide.</strong>' : B < Math.E ? 'The slope curve lies below the curve: the multiple is less than 1. Increase b.' : 'The slope curve lies above the curve: the multiple is more than 1. Decrease b.') +
        ' Jacob Bernoulli met the same number in compound interest, (1 + 1/n)ⁿ:' +
        '<table style="margin-top:0.4rem;font-variant-numeric:tabular-nums;font-size:0.86rem;">' + n + '</table>' +
        NOTE + 'Every exponential satisfies d(bˣ)/dx = (ln b) bˣ. Only eˣ is its own derivative.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-cf2'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'What is the derivative of x⁵?', options: ['x⁴', '5x⁴', '5x⁶', 'x⁶/6'], answer: 1, explanation: 'Power rule: bring the power down and reduce it by one.' },
      { question: 'The derivative of a constant, such as 7, is…', options: ['7', '1', '0', 'Undefined'], answer: 2, explanation: 'A constant does not change, so its rate of change is zero.' },
      { question: 'The product rule says that (uv)′ equals…', options: ['u′v′', 'u′v + uv′', 'u′v − uv′', '(u′v − uv′)/v²'], answer: 1, explanation: 'The two strips of the growing rectangle; the corner vanishes in the limit.' },
      { question: 'What is the derivative of sin(3x)?', options: ['cos(3x)', '3 cos(3x)', '−3 cos(3x)', 'cos(3)'], answer: 1, explanation: 'Chain rule: the outer derivative cos(3x) times the inner derivative 3.' },
      { question: 'Which function is its own derivative?', options: ['x²', '2ˣ', 'eˣ', 'ln x'], answer: 2, explanation: 'The slope of eˣ equals its height everywhere.' },
      { question: 'What is the derivative of ln x?', options: ['1/x', 'eˣ', 'ln x / x', 'x'], answer: 0, explanation: 'The natural logarithm grows at a rate 1/x.' },
      { question: 'The derivative of sin x is cos x only when x is measured in…', options: ['Degrees', 'Radians', 'Either', 'Gradians'], answer: 1, explanation: 'In degrees an extra factor π/180 appears.' },
      { question: 'Where a smooth function has a peak, its derivative is…', options: ['Largest', 'Zero', 'Negative', 'Undefined'], answer: 1, explanation: 'The tangent is flat at a smooth peak or trough.' },
      { question: 'If f′′(x) > 0, the graph of f is…', options: ['Rising', 'Falling', 'Concave up (bending upwards)', 'Flat'], answer: 2, explanation: 'A positive second derivative means the slope is increasing.' },
      { question: 'Who published the first calculus textbook, in 1696?', options: ['Newton', 'Euler', 'L’Hôpital', 'Cauchy'], answer: 2, explanation: '<em>Analyse des infiniment petits</em>, based on Johann Bernoulli’s lessons.' }
    ]);
  };
})();
