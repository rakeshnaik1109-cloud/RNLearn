/* ==========================================================================
   RNLearn — Ultrafast Optics Part 11: Attosecond Science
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
  function group(parent, label) {
    var g = div('fig-control-group', parent, '<span class="fig-control-label">' + label + '</span>');
    var row = div('', g);
    row.style.cssText = 'display:flex;gap:0.4rem;flex-wrap:wrap;align-items:center;';
    return row;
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
  function fmt(n, d) { return Number(n).toLocaleString('en-GB', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); }
  function scaler(svgWrap, base) { var k = Math.min(1.8, Math.max(1, base / (svgWrap.clientWidth || base))); return function (n) { return Math.round(n * k * 10) / 10; }; }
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
      sunken: FIG.getCSSVar('--surface-sunken', '#eceae4'),
      warn: FIG.getCSSVar('--callout-warn', '#b45309'),
      tip: FIG.getCSSVar('--callout-tip', '#15803d'),
      key: FIG.getCSSVar('--callout-key', '#7c3aed')
    };
  }

  var ERAS = [
    { name: 'High harmonics', color: '#b45309' },
    { name: 'First attosecond pulses', color: '#7c3aed' },
    { name: 'Attosecond physics', color: '#15803d' }
  ];
  var EVENTS = [
    { year: '1987', icon: '🔆', era: 0, sec: 4, title: 'High harmonics', text: 'McPherson and colleagues in Chicago observe harmonics up to the 17th order from rare gases irradiated by an intense ultraviolet laser.' },
    { year: '1988', icon: '📊', era: 0, sec: 4, title: 'The plateau', text: 'Ferray, L’Huillier and colleagues at Saclay find a long plateau of nearly equal harmonics before a sharp cutoff.' },
    { year: '1993', icon: '🔄', era: 0, sec: 5, title: 'The three-step model', text: 'Paul Corkum, and Schafer, Yang, DiMauro and Kulander, explain harmonics by tunnel ionisation, acceleration and recollision; Lewenstein’s quantum theory follows in 1994.' },
    { year: '2001', icon: '🚂', era: 1, sec: 6, title: 'Attosecond pulse train', text: 'Paul, Agostini and colleagues measure a train of 250 as pulses produced by high harmonics.' },
    { year: '2001', icon: '✨', era: 1, sec: 7, title: 'Isolated attosecond pulse', text: 'Hentschel, Krausz and colleagues measure a single 650 as pulse.' },
    { year: '2008', icon: '⏱️', era: 1, sec: 7, title: '80 attoseconds', text: 'Goulielmakis and colleagues generate isolated 80 as pulses with a single-cycle driver.' },
    { year: '2010', icon: '🕒', era: 2, sec: 9, title: 'Delay in photoemission', text: 'Schultze and colleagues find that electrons from different orbitals of neon leave about 20 as apart.' },
    { year: '2017', icon: '🏁', era: 2, sec: 7, title: '43 attoseconds', text: 'Gaumnitz and colleagues at ETH Zurich report soft-X-ray pulses of 43 as.' },
    { year: '2023', icon: '🏆', era: 2, sec: 12, title: 'Nobel Prize', text: 'Pierre Agostini, Ferenc Krausz and Anne L’Huillier share the Nobel Prize in Physics.' }
  ];
  FIG['fig-u11-timeline'] = function (figEl) {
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
      var rows = W < 560 ? 2 : 1, per = Math.ceil(EVENTS.length / rows), rowH = 118, H = rows * rowH + 6, pad = 34;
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
    var lastW = 0;
    window.addEventListener('resize', function () { var w = svgWrap.clientWidth; if (Math.abs(w - lastW) > 30) { lastW = w; draw(); } });
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Shared helpers
     ----------------------------------------------------------------------- */
  var READ_CSS = 'margin-top:0.6rem;padding:0.7rem 0.9rem;border:1px solid var(--border);border-radius:var(--radius-sm);background:var(--surface-raised);font-family:var(--font-sans);font-size:0.9rem;line-height:1.5;color:var(--ink-secondary);';
  var NOTE = '<br><span style="font-size:0.86rem;color:var(--ink-muted);">';
  var BLUE = '#2563eb', RED = '#dc2626', GREEN = '#16a34a', AMBER = '#d97706', PURPLE = '#7c3aed';
  function valText(sl, s) { var v = sl.element.parentNode.querySelector('.fig-control-value'); if (v) v.textContent = s; sl.element.setAttribute('aria-valuetext', s); }
  function choice(parent, label, items, initial, onPick) {
    var row = group(parent, label), bs = [];
    items.forEach(function (it, i) { var b = btn(it, row); bs.push(b); b.addEventListener('click', function () { set(i); onPick(i); }); });
    function set(i) { bs.forEach(function (x, j) { x.classList.toggle('active', j === i); x.setAttribute('aria-pressed', j === i ? 'true' : 'false'); }); }
    set(initial);
    return row;
  }
  function gauss() { var u = 1 - Math.random(), v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function mean(a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i]; return s / a.length; }
  function sdv(a) { var m = mean(a), s = 0; for (var i = 0; i < a.length; i++) s += (a[i] - m) * (a[i] - m); return Math.sqrt(s / (a.length - 1)); }
  function median(a) { var b = a.slice().sort(function (x, y) { return x - y; }), n = b.length; return n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2; }
  function quantile(sorted, q) { var h = (sorted.length - 1) * q, i = Math.floor(h); return i + 1 < sorted.length ? sorted[i] + (h - i) * (sorted[i + 1] - sorted[i]) : sorted[i]; }
  function newSVG(svgWrap, container, H, label) { svgWrap.innerHTML = ''; var W = Math.max(300, Math.round(svgWrap.clientWidth || container.clientWidth || 700)); return { W: W, svg: FIG.createSVG(svgWrap, W, H, label), fs: scaler(svgWrap, 360) }; }

  /* Distribution functions: log-gamma, regularised incomplete beta, t and normal */
  function lgamma(x) {
    var g = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
    var y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t); var s = 1.000000000190015;
    for (var j = 0; j < 6; j++) s += g[j] / ++y;
    return -t + Math.log(2.5066282746310005 * s / x);
  }
  function betacf(a, b, x) {
    var qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - qab * x / qap;
    if (Math.abs(d) < 1e-300) d = 1e-300; d = 1 / d; var h = d;
    for (var m = 1; m <= 300; m++) {
      var m2 = 2 * m, aa = m * (b - m) * x / ((qam + m2) * (a + m2));
      d = 1 + aa * d; if (Math.abs(d) < 1e-300) d = 1e-300; c = 1 + aa / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; h *= d * c;
      aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
      d = 1 + aa * d; if (Math.abs(d) < 1e-300) d = 1e-300; c = 1 + aa / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d;
      var del = d * c; h *= del; if (Math.abs(del - 1) < 3e-14) break;
    }
    return h;
  }
  function betainc(a, b, x) {
    if (x <= 0) return 0; if (x >= 1) return 1;
    var bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b;
  }
  function tcdf(t, df) { var p = 0.5 * betainc(df / 2, 0.5, df / (df + t * t)); return t > 0 ? 1 - p : p; }
  function tpdf(t, df) { return Math.exp(lgamma((df + 1) / 2) - lgamma(df / 2) - 0.5 * Math.log(df * Math.PI) - (df + 1) / 2 * Math.log(1 + t * t / df)); }
  function tinv(p, df) { var lo = -60, hi = 60; for (var i = 0; i < 80; i++) { var m = (lo + hi) / 2; if (tcdf(m, df) < p) lo = m; else hi = m; } return (lo + hi) / 2; }
  function ncdf(z) { return 0.5 * erfc(-z / Math.SQRT2); }
  function erfc(x) { var t = 1 / (1 + 0.5 * Math.abs(x)), r = t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); return x >= 0 ? r : 2 - r; }
  function npdf(z) { return Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI); }
  function ninv(p) { var lo = -10, hi = 10; for (var i = 0; i < 80; i++) { var m = (lo + hi) / 2; if (ncdf(m) < p) lo = m; else hi = m; } return (lo + hi) / 2; }
  /* Binomial: P(X <= k) = I_{1-p}(n-k, k+1) */
  function binomCdf(k, n, p) { if (k < 0) return 0; if (k >= n) return 1; return betainc(n - k, k + 1, 1 - p); }
  function propIntervals(x, n, conf) {
    var z = ninv(1 - (1 - conf) / 2), ph = x / n, a = (1 - conf) / 2;
    var w = z * Math.sqrt(ph * (1 - ph) / n);
    var den = 1 + z * z / n, cen = (ph + z * z / (2 * n)) / den, hw = z * Math.sqrt(ph * (1 - ph) / n + z * z / (4 * n * n)) / den;
    var lo = 0, hi = 1, i, m, cpL = 0, cpU = 1;
    if (x > 0) { lo = 0; hi = 1; for (i = 0; i < 50; i++) { m = (lo + hi) / 2; if (1 - binomCdf(x - 1, n, m) < a) lo = m; else hi = m; } cpL = (lo + hi) / 2; }
    if (x < n) { lo = 0; hi = 1; for (i = 0; i < 50; i++) { m = (lo + hi) / 2; if (binomCdf(x, n, m) > a) lo = m; else hi = m; } cpU = (lo + hi) / 2; }
    return { wald: [Math.max(0, ph - w), Math.min(1, ph + w)], wilson: [Math.max(0, cen - hw), Math.min(1, cen + hw)], cp: [cpL, cpU] };
  }
  function pct(x, d) { return fmt(100 * x, d === undefined ? 1 : d) + '%'; }
  function axisX(svg, c, fs, L, R, y, lo, hi, ticks, label, f) {
    el('line', { x1: L, y1: y, x2: R, y2: y, stroke: c.border }, svg);
    ticks.forEach(function (t) { var x = L + (t - lo) / (hi - lo) * (R - L); el('line', { x1: x, y1: y, x2: x, y2: y + 4, stroke: c.border }, svg); txt(svg, x, y + 16, f ? f(t) : String(t), { size: fs(10), fill: c.muted }); });
    if (label) txt(svg, (L + R) / 2, y + 32, label, { size: fs(10), fill: c.muted });
  }

  /* -----------------------------------------------------------------------
     Shared for the series: random numbers, plotting helpers, logic gates
     ----------------------------------------------------------------------- */
  var EC = '#0e7490';
  function rngSeed(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function sup10(e) { return '10<tspan baseline-shift="super" font-size="75%">' + e + '</tspan>'; }
  function sciHTML(v, d) { if (v === 0) return '0'; var e = Math.floor(Math.log10(Math.abs(v))); if (e >= -2 && e < 4) return fmt(v, d === undefined ? 3 : d); return fmt(v / Math.pow(10, e), d === undefined ? 2 : d) + ' × 10<sup>' + e + '</sup>'; }
  /* A generic x–y plot frame. o = {L,R,T,B,xl,xh,yl,yh,xticks,yticks,xlab,ylab,logx,logy,xfmt,yfmt}; returns mappers and a clip id. */
  var PLOT_ID = 0;
  function plotAxes(svg, c, fs, o) {
    var lx = function (v) { return o.logx ? Math.log10(v) : v; }, ly = function (v) { return o.logy ? Math.log10(Math.max(v, 1e-300)) : v; };
    var X = function (v) { return o.L + (lx(v) - lx(o.xl)) / (lx(o.xh) - lx(o.xl)) * (o.R - o.L); }, Y = function (v) { return o.B - (ly(v) - ly(o.yl)) / (ly(o.yh) - ly(o.yl)) * (o.B - o.T); };
    (o.yticks || []).forEach(function (v) { el('line', { x1: o.L, y1: Y(v), x2: o.R, y2: Y(v), stroke: c.border, 'stroke-width': 0.5 }, svg); var t = txt(svg, o.L - 6, Y(v) + 4, '', { anchor: 'end', size: fs(9), fill: c.muted }); if (o.logy) t.innerHTML = sup10(Math.round(Math.log10(v))); else t.textContent = o.yfmt ? o.yfmt(v) : String(v); });
    (o.xticks || []).forEach(function (v) { var t = txt(svg, X(v), o.B + 14, '', { size: fs(9), fill: c.muted }); if (o.logx) t.innerHTML = sup10(Math.round(Math.log10(v))); else t.textContent = o.xfmt ? o.xfmt(v) : String(v); });
    el('line', { x1: o.L, y1: o.B, x2: o.R, y2: o.B, stroke: c.muted }, svg); el('line', { x1: o.L, y1: o.T, x2: o.L, y2: o.B, stroke: c.muted }, svg);
    if (o.xlab) txt(svg, (o.L + o.R) / 2, o.B + 30, o.xlab, { size: fs(10), fill: c.muted });
    if (o.ylab) { var yt = txt(svg, 12, (o.T + o.B) / 2, o.ylab, { size: fs(10), fill: c.muted }); yt.setAttribute('transform', 'rotate(-90 12 ' + ((o.T + o.B) / 2) + ')'); }
    var id = 'pc' + (++PLOT_ID), cp = el('clipPath', { id: id }, svg); el('rect', { x: o.L, y: o.T - 2, width: o.R - o.L, height: o.B - o.T + 4 }, cp);
    return { X: X, Y: Y, clip: 'url(#' + id + ')' };
  }
  function plotLine(svg, P, f, x0, x1, n, col, w, dash, logx) { var d = ''; for (var k = 0; k <= n; k++) { var x = logx ? Math.pow(10, Math.log10(x0) + (Math.log10(x1) - Math.log10(x0)) * k / n) : x0 + (x1 - x0) * k / n, y = f(x); if (!isFinite(y)) continue; d += (d ? 'L' : 'M') + P.X(x).toFixed(1) + ' ' + P.Y(y).toFixed(1); } el('path', { d: d, fill: 'none', stroke: col, 'stroke-width': w || 2.2, 'stroke-dasharray': dash || 'none', 'clip-path': P.clip }, svg); }
  function legend(svg, c, fs, W, wide, narrow) { txt(svg, 10, 14, W < 520 ? narrow : wide, { anchor: 'start', size: fs(10), fill: c.muted }); }
  /* -----------------------------------------------------------------------
     Shared for Reading the Picture: palette, random data and statistics
     ----------------------------------------------------------------------- */
  var PC = '#6b21a8';
  var OI = ['#0072B2', '#E69F00', '#009E73', '#D55E00', '#CC79A7', '#56B4E9', '#F0E442', '#000000']; /* Okabe–Ito colour-blind-safe palette */
  function rnorm(r) { var u = 1 - r(), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function sampleN(seed, n, mu, sd) { var r = rngSeed(seed), a = []; for (var i = 0; i < n; i++) a.push(mu + sd * rnorm(r)); return a; }
  function qsorted(s, q) { var h = (s.length - 1) * q, i = Math.floor(h); return i + 1 < s.length ? s[i] + (h - i) * (s[i + 1] - s[i]) : s[i]; }
  function boxStats(a) {
    var s = a.slice().sort(function (x, y) { return x - y; }), q1 = qsorted(s, 0.25), q2 = qsorted(s, 0.5), q3 = qsorted(s, 0.75), iqr = q3 - q1;
    var lo = q1 - 1.5 * iqr, hi = q3 + 1.5 * iqr, inl = s.filter(function (v) { return v >= lo && v <= hi; });
    return { q1: q1, med: q2, q3: q3, iqr: iqr, wlo: inl[0], whi: inl[inl.length - 1], out: s.filter(function (v) { return v < lo || v > hi; }), min: s[0], max: s[s.length - 1], n: s.length, mean: mean(s), sd: s.length > 1 ? sdv(s) : 0 };
  }
  function kde(a, bw, x) { var s = 0; for (var i = 0; i < a.length; i++) { var z = (x - a[i]) / bw; s += Math.exp(-0.5 * z * z); } return s / (a.length * bw * Math.sqrt(2 * Math.PI)); }
  function silverman(a) { var s = boxStats(a); return 0.9 * Math.min(s.sd, s.iqr / 1.34) * Math.pow(a.length, -0.2); }
  function linfit(xs, ys) { var mx = mean(xs), my = mean(ys), sxy = 0, sxx = 0, syy = 0; for (var i = 0; i < xs.length; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) * (xs[i] - mx); syy += (ys[i] - my) * (ys[i] - my); } var b = sxy / sxx; return { a: my - b * mx, b: b, r: sxy / Math.sqrt(sxx * syy) }; }
  function niceTicks(lo, hi, n) { var span = hi - lo, step = Math.pow(10, Math.floor(Math.log10(span / (n || 5)))), err = span / (n || 5) / step; if (err >= 7.5) step *= 10; else if (err >= 3.5) step *= 5; else if (err >= 1.5) step *= 2; var t = [], v = Math.ceil(lo / step - 1e-9) * step; for (; v <= hi + 1e-9; v += step) t.push(+v.toFixed(10)); return t; }


  /* ---------------- Ultrafast optics: shared numerical helpers ----------------
     Units: time in fs, angular frequency in rad/fs. Fields are complex envelopes
     stored as separate real and imaginary arrays. Convention (checked in Python):
     the spectrum is multiplied by exp(-i*phi(w)); positive GDD gives an up-chirp. */
  function uoFFT(re, im, inv) {
    var n = re.length, i, j, k, l;
    for (i = 1, j = 0; i < n; i++) { var bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { var tr = re[i]; re[i] = re[j]; re[j] = tr; var ti = im[i]; im[i] = im[j]; im[j] = ti; } }
    for (l = 2; l <= n; l <<= 1) { var ang = 2 * Math.PI / l * (inv ? 1 : -1), wr = Math.cos(ang), wi = Math.sin(ang);
      for (i = 0; i < n; i += l) { var cr = 1, ci = 0; for (k = 0; k < l / 2; k++) { var a = i + k, b = a + l / 2, xr = re[b] * cr - im[b] * ci, xi = re[b] * ci + im[b] * cr;
        re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi; var ncr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = ncr; } } }
    if (inv) for (i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
  }
  function uoGrid(N, T) { var dt = T / N, t = [], w = []; for (var k = 0; k < N; k++) { t.push((k - N / 2) * dt); w.push(2 * Math.PI / (N * dt) * (k < N / 2 ? k : k - N)); } return { t: t, w: w, dt: dt, N: N }; }
  /* Gaussian envelope with intensity FWHM tau (fs), optional linear chirp parameter b (rad/fs^2): A = exp(-2 ln2 t^2/tau^2 + i b t^2) */
  function uoGauss(G, tau, b, t0) { var re = [], im = []; G.t.forEach(function (t) { var x = t - (t0 || 0), a = Math.exp(-2 * Math.LN2 * x * x / (tau * tau)), p = (b || 0) * x * x; re.push(a * Math.cos(p)); im.push(a * Math.sin(p)); }); return { re: re, im: im }; }
  function uoSech(G, tau) { var re = [], im = [], T0 = tau / 1.7627; G.t.forEach(function (t) { re.push(1 / Math.cosh(t / T0)); im.push(0); }); return { re: re, im: im }; }
  function uoCopy(E) { return { re: E.re.slice(), im: E.im.slice() }; }
  /* apply spectral phase phi(w) = gdd/2 w^2 + tod/6 w^3 (fs^2, fs^3) */
  function uoDisperse(G, E, gdd, tod, fod) { var F = uoCopy(E); uoFFT(F.re, F.im, false);
    for (var k = 0; k < G.N; k++) { var w = G.w[k], ph = -((gdd || 0) / 2 * w * w + (tod || 0) / 6 * w * w * w + (fod || 0) / 24 * w * w * w * w), c = Math.cos(ph), s = Math.sin(ph), r = F.re[k], i = F.im[k]; F.re[k] = r * c - i * s; F.im[k] = r * s + i * c; }
    uoFFT(F.re, F.im, true); return F; }
  function uoInt(E) { return E.re.map(function (r, i) { return r * r + E.im[i] * E.im[i]; }); }
  /* spectrum |E(w)|^2, reordered so w increases; returns {w:[], s:[]} */
  function uoSpec(G, E) { var F = uoCopy(E); uoFFT(F.re, F.im, false); var w = [], s = [], N = G.N; for (var k = 0; k < N; k++) { var j = (k + N / 2) % N; w.push(G.w[j]); s.push(F.re[j] * F.re[j] + F.im[j] * F.im[j]); } return { w: w, s: s }; }
  function uoNorm(a) { var m = Math.max.apply(null, a) || 1; return a.map(function (v) { return v / m; }); }
  /* FWHM with linear interpolation */
  function uoFWHM(x, y) { var m = Math.max.apply(null, y), h = m / 2, i0 = -1, i1 = -1; for (var i = 0; i < y.length; i++) if (y[i] >= h) { if (i0 < 0) i0 = i; i1 = i; }
    if (i0 <= 0 || i1 >= y.length - 1) return NaN; var a = x[i0 - 1] + (h - y[i0 - 1]) / (y[i0] - y[i0 - 1]) * (x[i0] - x[i0 - 1]), b = x[i1] + (h - y[i1]) / (y[i1 + 1] - y[i1]) * (x[i1 + 1] - x[i1]); return b - a; }
  /* instantaneous frequency offset (rad/fs) from unwrapped temporal phase, basis exp(+i w t) */
  function uoInstFreq(G, E) { var ph = [], out = [], prev = 0, off = 0; for (var i = 0; i < G.N; i++) { var p = Math.atan2(E.im[i], E.re[i]); if (i) { var d = p - prev; if (d > Math.PI) off -= 2 * Math.PI; else if (d < -Math.PI) off += 2 * Math.PI; } prev = p; ph.push(p + off); }
    for (i = 0; i < G.N; i++) { var a = Math.max(0, i - 1), b = Math.min(G.N - 1, i + 1); out.push((ph[b] - ph[a]) / (G.t[b] - G.t[a])); } return out; }
  /* wavelength (nm) <-> angular frequency (rad/fs) */
  var UO_C = 299.792458; /* nm per fs */
  function uoW(lnm) { return 2 * Math.PI * UO_C / lnm; }
  function uoL(w) { return 2 * Math.PI * UO_C / w; }
  /* visible-spectrum colour for a wavelength in nm (approximate) */
  function uoColor(l) { var r = 0, g = 0, b = 0; if (l < 380) { r = 0.5; b = 0.8; } else if (l < 440) { r = (440 - l) / 60; b = 1; } else if (l < 490) { g = (l - 440) / 50; b = 1; } else if (l < 510) { g = 1; b = (510 - l) / 20; } else if (l < 580) { r = (l - 510) / 70; g = 1; } else if (l < 645) { r = 1; g = (645 - l) / 65; } else if (l <= 780) { r = 1; } else { r = 0.6; g = 0.1; b = 0.1; }
    return 'rgb(' + [r, g, b].map(function (v) { return Math.round(255 * Math.pow(v, 0.8)); }).join(',') + ')'; }
  function uoPath(svg, P, xs, ys, col, w, dash, fillTo) { var d = ''; for (var i = 0; i < xs.length; i++) { if (!isFinite(ys[i])) continue; d += (d ? 'L' : 'M') + P.X(xs[i]).toFixed(1) + ' ' + P.Y(ys[i]).toFixed(1); }
    if (fillTo !== undefined && d) { d += 'L' + P.X(xs[xs.length - 1]).toFixed(1) + ' ' + P.Y(fillTo).toFixed(1) + 'L' + P.X(xs[0]).toFixed(1) + ' ' + P.Y(fillTo).toFixed(1) + 'Z'; return el('path', { d: d, fill: col, 'fill-opacity': 0.22, stroke: col, 'stroke-width': w || 1.6, 'clip-path': P.clip }, svg); }
    return el('path', { d: d, fill: 'none', stroke: col, 'stroke-width': w || 2, 'stroke-dasharray': dash || 'none', 'clip-path': P.clip }, svg); }
  function uoDot(svg, x, y, col, r) { el('circle', { cx: x, cy: y, r: r || 5, fill: col, stroke: '#fff', 'stroke-width': 1.2 }, svg); }
  function uoYLab(svg, c, fs, x, y0, y1, s) { var t = txt(svg, x, (y0 + y1) / 2, s, { size: fs(10), fill: c.muted }); t.setAttribute('transform', 'rotate(-90 ' + x + ' ' + ((y0 + y1) / 2) + ')'); }
  function uoSci(v, d) { return Math.abs(v) >= 1e4 || (Math.abs(v) < 1e-2 && v !== 0) ? sciHTML(v, d === undefined ? 2 : d) : fmt(v, d === undefined ? 2 : d); }

  function u11x(phi, p0) { return Math.cos(phi) - Math.cos(p0) + (phi - p0) * Math.sin(p0); }
  function u11Return(p0) { var prev = u11x(p0 + 1e-3, p0), step = 0.005; for (var phi = p0 + 1e-3 + step; phi < p0 + 4 * Math.PI; phi += step) { var v = u11x(phi, p0); if (prev * v < 0) { var lo = phi - step, hi = phi; for (var i = 0; i < 40; i++) { var m = (lo + hi) / 2; if (u11x(lo, p0) * u11x(m, p0) <= 0) hi = m; else lo = m; } var r = (lo + hi) / 2; return { phi: r, E: 2 * Math.pow(Math.sin(r) - Math.sin(p0), 2) }; } prev = v; } return null; }

  /* -----------------------------------------------------------------------
     Figure: three-step model
     ----------------------------------------------------------------------- */
  FIG['fig-threestep'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var pd = 18;
    var controls = div('fig-controls', container);
    var sp = FIG.slider(controls, { id: 'u11-p', label: 'Moment of ionisation (degrees after the field crest)', min: 1, max: 89, step: 1, value: pd, onChange: function (z) { pd = z; draw(); } });
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    var curve = []; for (var q = 1; q < 90; q += 1) { var rr = u11Return(q * Math.PI / 180); curve.push([q, rr ? rr.E : NaN, rr ? rr.phi * 180 / Math.PI : NaN]); }
    function draw() {
      valText(sp, pd + '°');
      var p0 = pd * Math.PI / 180, r = u11Return(p0), c = C(), narrow = (svgWrap.clientWidth || container.clientWidth || 700) < 560, H = narrow ? 540 : 280;
      var A = newSVG(svgWrap, container, H, 'Electron trajectory in a laser field and its return energy'), W = A.W, svg = A.svg, fs = A.fs;
      var R1 = narrow ? W - 16 : W * 0.56, B1 = narrow ? 250 : 240;
      var P = plotAxes(svg, c, fs, { L: 50, R: R1, T: 16, B: B1, xl: 0, xh: 360, yl: -2.4, yh: 2.4, xticks: [0, 90, 180, 270, 360], yticks: [-2, 0, 2], xlab: 'Laser phase (degrees)', ylab: 'Field / position' });
      el('line', { x1: P.X(0), y1: P.Y(0), x2: P.X(360), y2: P.Y(0), stroke: c.faint }, svg);
      plotLine(svg, P, function (d) { return Math.cos(d * Math.PI / 180); }, 0, 360, 200, c.muted, 1.2, '4 3');
      var end = r ? r.phi * 180 / Math.PI : 360;
      plotLine(svg, P, function (d) { return d < pd ? NaN : -0.8 * u11x(d * Math.PI / 180, p0); }, 0, Math.min(360, end), 400, OI[3], 2.2);
      uoDot(svg, P.X(pd), P.Y(0), OI[0], 5); if (r && end <= 360) uoDot(svg, P.X(end), P.Y(0), OI[2], 5);
      legend(svg, c, fs, W, 'dashed: laser field    red: electron’s distance from the ion    blue: freed    green: returns', 'dashed field · red electron');
      var L2 = narrow ? 50 : R1 + 50, T2 = narrow ? B1 + 70 : 16, B2 = narrow ? H - 40 : 240;
      var Q = plotAxes(svg, c, fs, { L: L2, R: W - 16, T: T2, B: B2, xl: 0, xh: 90, yl: 0, yh: 3.5, xticks: [0, 30, 60, 90], yticks: [0, 1, 2, 3], xlab: 'Moment of ionisation (°)', ylab: '' });
      txt(svg, L2, T2 - 4, 'Return energy (Uₚ)', { anchor: 'start', size: fs(9), fill: c.muted });
      uoPath(svg, Q, curve.map(function (q) { return q[0]; }), curve.map(function (q) { return q[1]; }), OI[0], 2);
      plotLine(svg, Q, function () { return 3.17; }, 0, 90, 2, c.muted, 1, '4 3');
      if (r) uoDot(svg, Q.X(pd), Q.Y(r.E), OI[3], 5);
      out.innerHTML = (r ? 'Freed ' + pd + '° after the crest, the electron returns ' + fmt(r.phi * 180 / Math.PI - pd, 0) + '° of phase later (' + fmt((r.phi - p0) / (2 * Math.PI) * 2.67, 2) + ' fs at 800 nm) with <strong>' + fmt(r.E, 2) + ' Uₚ</strong> of kinetic energy.' : 'This electron never returns.') + NOTE + 'Step 1: near the crest of the field, an electron tunnels free of its atom. Step 2: the oscillating field drives it away and, when the field reverses, back again. Step 3: if it returns, it can recombine with its ion, emitting its kinetic energy plus the ionisation energy as one extreme-ultraviolet photon. The maximum return energy, 3.17 times the ponderomotive energy Uₚ, for electrons freed about 17° after the crest, sets the harmonic cutoff. Electrons freed before the crest drift away and never return.</span>';
    }
    draw();
    window.addEventListener('resize', draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: high-harmonic spectrum
     ----------------------------------------------------------------------- */
  FIG['fig-hhg'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var gi = 1, li = 0, lI = 14.5, GAS = [['Argon', 15.76], ['Neon', 21.56], ['Helium', 24.59]], LAM = [0.8, 1.8];
    var controls = div('fig-controls', container);
    choice(controls, 'Gas', GAS.map(function (g) { return g[0]; }), gi, function (i) { gi = i; draw(); });
    choice(controls, 'Driving laser', ['800 nm', '1800 nm'], li, function (i) { li = i; draw(); });
    var sI = FIG.slider(controls, { id: 'u11-i', label: 'Peak intensity', min: 13.7, max: 15, step: 0.05, value: lI, onChange: function (z) { lI = z; draw(); } });
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    function draw() {
      var I = Math.pow(10, lI), lam = LAM[li], Ip = GAS[gi][1], Up = 9.33e-14 * I * lam * lam, Ec = Ip + 3.17 * Up, ph = 1.23984 / lam, c = C();
      valText(sI, (I / 1e14).toFixed(1) + '×10¹⁴ W/cm²');
      var A = newSVG(svgWrap, container, 270, 'Simulated high-harmonic spectrum with plateau and cutoff'), W = A.W, svg = A.svg, fs = A.fs;
      var Emax = 260, P = plotAxes(svg, c, fs, { L: 54, R: W - 16, T: 16, B: 228, xl: 0, xh: Emax, yl: 1e-6, yh: 2, logy: true, xticks: [0, 50, 100, 150, 200, 250], yticks: [1e-6, 1e-4, 1e-2, 1], xlab: 'Photon energy (eV)', ylab: 'Harmonic yield (arb.)' });
      for (var q = 1; q * ph <= Emax; q += 2) { var E = q * ph, y = q < 7 ? Math.pow(10, -0.6 * (q - 1)) * 1 : (E < Ec ? 0.01 * (0.6 + 0.4 * Math.abs(Math.sin(q * 1.7))) : 0.01 * Math.exp(-Math.pow((E - Ec) / (1.2 * ph + 3), 2) * 3));
        if (y < 1e-6) continue; var xx = P.X(E); el('line', { x1: xx, y1: P.Y(1e-6), x2: xx, y2: P.Y(Math.min(1.5, y)), stroke: OI[0], 'stroke-width': lam > 1 ? 0.8 : 1.6 }, svg); }
      if (Ec < Emax) { el('line', { x1: P.X(Ec), y1: 16, x2: P.X(Ec), y2: 228, stroke: OI[3], 'stroke-dasharray': '4 3' }, svg); txt(svg, Math.min(P.X(Ec) + 4, W - 70), 30, 'cutoff', { anchor: 'start', size: fs(10), fill: OI[3], weight: 600 }); }
      out.innerHTML = 'Uₚ = <strong>' + fmt(Up, 1) + ' eV</strong>; cutoff ≈ I<sub>p</sub> + 3.17 Uₚ = <strong>' + fmt(Ec, 0) + ' eV</strong> (wavelength ' + fmt(1239.84 / Ec, 1) + ' nm, around harmonic ' + fmt(Ec / ph, 0) + ').' + NOTE + 'Only odd harmonics appear, because the process repeats every half cycle with the field reversed. After the first few, which fall off rapidly as ordinary perturbative harmonics would, comes a long <em>plateau</em> of nearly equal strength, then a sharp cutoff set by the maximum return energy. Higher intensity and longer wavelengths raise the cutoff, the latter as λ², reaching soft X-rays with mid-infrared drivers, though at the cost of much lower efficiency. In reality the gas ionises completely above some intensity, which limits the cutoff, earliest for argon. Shapes are schematic.</span>';
    }
    draw();
    window.addEventListener('resize', draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: attosecond pulse train
     ----------------------------------------------------------------------- */
  FIG['fig-attotrain'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var nh = 10, ch = 0, single = 0;
    var controls = div('fig-controls', container);
    var s1 = FIG.slider(controls, { id: 'u11-n', label: 'Number of harmonics combined', min: 1, max: 30, step: 1, value: nh, onChange: function (z) { nh = Math.round(z); draw(); } });
    var s2 = FIG.slider(controls, { id: 'u11-c', label: 'Attochirp (as per harmonic order)', min: 0, max: 60, step: 2, value: ch, onChange: function (z) { ch = z; draw(); } });
    choice(controls, 'Driver', ['Many-cycle (train)', 'Few-cycle with gating (single)'], single, function (i) { single = i; draw(); });
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    function draw() {
      valText(s1, String(nh)); valText(s2, ch + ' as');
      var T0 = 2.67, w0 = 2 * Math.PI / T0, c = C(), ts = [], Is = [], mx = 0;
      for (var i = 0; i <= 3000; i++) { var t = -2 * T0 + 4 * T0 * i / 3000, re = 0, im = 0;
        for (var k = 0; k < nh; k++) { var q = 15 + 2 * k, dl = ch * 1e-3 * k, p = q * w0 * (t - dl); re += Math.cos(p); im += Math.sin(p); }
        var v = re * re + im * im; if (single) v *= Math.exp(-Math.pow(t / 0.9, 2) * 4); ts.push(t); Is.push(v); if (v > mx) mx = v; }
      Is = Is.map(function (v) { return v / mx; });
      var A = newSVG(svgWrap, container, 260, 'Intensity of combined high harmonics: a train of attosecond bursts'), W = A.W, svg = A.svg, fs = A.fs;
      var P = plotAxes(svg, c, fs, { L: 44, R: W - 16, T: 16, B: 218, xl: -2 * T0, xh: 2 * T0, yl: 0, yh: 1.08, xticks: [-4, -2, 0, 2, 4], yticks: [0, 0.5, 1], xlab: 'Time (fs)', ylab: 'Intensity' });
      uoPath(svg, P, ts, Is, OI[3], 1.4, null, 0);
      var seg = [], segT = []; ts.forEach(function (t, i) { if (Math.abs(t) < T0 / 4) { seg.push(Is[i]); segT.push(t); } });
      var d = uoFWHM(segT, seg);
      out.innerHTML = (single ? 'With a few-cycle, gated driver a single burst dominates' : 'Two bursts per laser cycle, 1.33 fs apart') + '; each lasts about <strong>' + (isFinite(d) ? fmt(d * 1000, 0) + ' as' : '—') + '</strong>.' + NOTE + 'Phase-locked odd harmonics of an 800 nm laser add up like the modes of Part 1, but on an attosecond scale: more harmonics give shorter bursts. Because harmonics of different order are emitted at slightly different moments in the three-step model, they carry an <em>attochirp</em> that lengthens the bursts; it can be compensated with thin metal filters. A many-cycle driver produces a train of bursts; isolating a single burst needs a few-cycle driver with a stable carrier–envelope phase, or a gating technique that confines emission to one half-cycle.</span>';
    }
    draw();
    window.addEventListener('resize', draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-u11'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Why are attosecond pulses made in the extreme ultraviolet rather than in visible light?', options: ['It is cheaper', 'A pulse cannot be much shorter than one cycle, and only short wavelengths have attosecond cycles', 'Visible light is too weak', 'For safety'], answer: 1, explanation: 'One cycle at 800 nm lasts 2.7 fs.' },
      { question: 'High-harmonic spectra from gases contain…', options: ['All harmonics equally', 'Only odd harmonics, with a plateau and a cutoff', 'Only even harmonics', 'A continuous white spectrum'], answer: 1, explanation: 'Half-cycle symmetry removes even harmonics.' },
      { question: 'What are the three steps of the three-step model?', options: ['Absorb, emit, repeat', 'Tunnel ionisation, acceleration in the field, recollision and recombination', 'Heat, melt, evaporate', 'Pump, probe, detect'], answer: 1, explanation: 'Corkum, and Schafer and colleagues, 1993.' },
      { question: 'The harmonic cutoff energy is approximately…', options: ['Ip', 'Ip + 3.17 Up', '2 Up', '10 Ip'], answer: 1, explanation: 'The maximum return energy is 3.17 Up.' },
      { question: 'How does the ponderomotive energy Up scale?', options: ['With intensity only', 'With intensity × wavelength²', 'With wavelength only', 'It is constant'], answer: 1, explanation: 'Up ≈ 9.33 × 10⁻¹⁴ I λ² (eV, W/cm², µm).' },
      { question: 'Why does a many-cycle laser produce a train of attosecond pulses?', options: ['The laser is unstable', 'Recollision happens every half cycle of the field', 'The gas jet pulses', 'It doesn’t'], answer: 1, explanation: 'Two bursts per optical cycle.' },
      { question: 'Who measured the first isolated attosecond pulse, in 2001?', options: ['Agostini’s group', 'Krausz’s group', 'Zewail’s group', 'Mourou’s group'], answer: 1, explanation: 'Hentschel and colleagues, 650 as.' },
      { question: 'How are attosecond pulses usually measured?', options: ['With photodiodes', 'By streaking or interfering photoelectrons with a laser field (streaking, RABBITT)', 'With autocorrelators in glass', 'With a camera'], answer: 1, explanation: 'Photoelectrons record the pulse’s timing.' },
      { question: 'What did the 2010 “delay in photoemission” experiment find?', options: ['Photoemission is instantaneous', 'Electrons from different orbitals leave about 20 as apart', 'Electrons never leave', 'A delay of 1 ns'], answer: 1, explanation: 'Schultze and colleagues, in neon.' },
      { question: 'Who shared the 2023 Nobel Prize in Physics?', options: ['Strickland, Mourou and Ashkin', 'Agostini, Krausz and L’Huillier', 'Hall and Hänsch', 'Zewail'], answer: 1, explanation: 'For attosecond pulses of light.' }
    ]);
  };
})();
