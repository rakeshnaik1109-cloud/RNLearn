/* ==========================================================================
   RNLearn — Ultrafast Optics Part 2: Dispersion and Chirp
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
    { name: 'Prisms and lenses', color: '#b45309' },
    { name: 'Theory of waves', color: '#7c3aed' },
    { name: 'Fibres and pulses', color: '#15803d' }
  ];
  var EVENTS = [
    { year: '1666', icon: '🔺', era: 0, sec: 3, title: 'Newton’s prism', text: 'Isaac Newton shows that a prism spreads white light into colours because each colour bends by a different amount. He publishes the work in Opticks (1704).' },
    { year: '1758', icon: '🔭', era: 0, sec: 12, title: 'The achromatic lens', text: 'John Dollond patents a lens of two glasses whose dispersions cancel, an idea Chester Moor Hall had used privately some twenty years earlier.' },
    { year: '1836', icon: '📐', era: 1, sec: 3, title: 'Cauchy’s formula', text: 'Augustin-Louis Cauchy describes how refractive index falls with wavelength using a simple series.' },
    { year: '1871', icon: '🧮', era: 1, sec: 3, title: 'Sellmeier’s equation', text: 'Wolfgang Sellmeier models dispersion with resonances of the material, the form still used in glass catalogues.' },
    { year: '1877', icon: '🌊', era: 1, sec: 4, title: 'Group velocity', text: 'Lord Rayleigh’s Theory of Sound explains why a group of waves travels at a different speed from the waves inside it.' },
    { year: '1966', icon: '🧵', era: 2, sec: 9, title: 'Optical fibres', text: 'Charles Kao and George Hockham propose glass fibres for communication.' },
    { year: '1969', icon: '🎚️', era: 2, sec: 10, title: 'Grating compressor', text: 'Edmond Treacy shows that a pair of diffraction gratings gives negative dispersion and can compress chirped pulses.' },
    { year: '1984', icon: '🔻', era: 2, sec: 10, title: 'Prism pairs', text: 'Fork, Martinez and Gordon show that a pair of prisms can also provide adjustable negative dispersion.' },
    { year: '2000', icon: '🚀', era: 2, sec: 12, title: 'Faster-than-light groups', text: 'Wang, Kuzmich and Dogariu make a light pulse’s group velocity exceed c in an atomic vapour, without breaking relativity.' }
  ];
  FIG['fig-u2-timeline'] = function (figEl) {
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

  /* ---------------- materials ---------------- */
  var GL = [
    { n: 'Fused silica', B: [0.6961663, 0.4079426, 0.8974794], C: [0.0684043 * 0.0684043, 0.1162414 * 0.1162414, 9.896161 * 9.896161] },
    { n: 'N-BK7', B: [1.03961212, 0.231792344, 1.01046945], C: [0.00600069867, 0.0200179144, 103.560653] },
    { n: 'Sapphire', B: [1.4313493, 0.65054713, 5.3414021], C: [0.0726631 * 0.0726631, 0.1193242 * 0.1193242, 18.028251 * 18.028251] },
    { n: 'CaF₂', B: [0.5675888, 0.4710914, 3.8484723], C: [0.050263605 * 0.050263605, 0.1003909 * 0.1003909, 34.649040 * 34.649040] },
    { n: 'SF10', B: [1.62153902, 0.256287842, 1.64447552], C: [0.0122241457, 0.0595736775, 147.468793] }
  ];
  function gN(g, l) { var l2 = l * l, s = 1; for (var i = 0; i < 3; i++) s += g.B[i] * l2 / (l2 - g.C[i]); return Math.sqrt(s); }
  /* returns n, group index, GVD (fs^2/mm), TOD (fs^3/mm) at wavelength l (um), via derivatives in omega */
  function gProps(g, l) {
    var c = 0.299792458, w0 = 2 * Math.PI * c / l, h = 0.01;
    var k = function (w) { return gN(g, 2 * Math.PI * c / w) * w / c; }; /* rad/um */
    var k1 = (k(w0 + h) - k(w0 - h)) / (2 * h), k2 = (k(w0 + h) - 2 * k(w0) + k(w0 - h)) / (h * h), k3 = (k(w0 + 2 * h) - 2 * k(w0 + h) + 2 * k(w0 - h) - k(w0 - 2 * h)) / (2 * h * h * h);
    return { n: gN(g, l), ng: k1 * c, gvd: k2 * 1000, tod: k3 * 1000 };
  }

  /* -----------------------------------------------------------------------
     Figure: refractive index and group index
     ----------------------------------------------------------------------- */
  FIG['fig-index'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var gi = 0, lam = 800;
    var controls = div('fig-controls', container);
    choice(controls, 'Material', GL.map(function (g) { return g.n; }), gi, function (i) { gi = i; draw(); });
    var sl = FIG.slider(controls, { id: 'u2-l', label: 'Wavelength (nm)', min: 400, max: 2000, step: 10, value: lam, onChange: function (z) { lam = z; draw(); } });
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    function draw() {
      valText(sl, lam + ' nm');
      var g = GL[gi], c = C(), ls = [], ns = [], ngs = [];
      for (var l = 0.4; l <= 2.0001; l += 0.01) { var p = gProps(g, l); ls.push(l * 1000); ns.push(p.n); ngs.push(p.ng); }
      var lo = Math.min.apply(null, ns) - 0.01, hi = Math.max.apply(null, ngs) + 0.01;
      var A = newSVG(svgWrap, container, 290, 'Refractive index and group index of ' + g.n + ' against wavelength'), W = A.W, svg = A.svg, fs = A.fs;
      var P = plotAxes(svg, c, fs, { L: 58, R: W - 16, T: 26, B: 248, xl: 400, xh: 2000, yl: lo, yh: hi, xticks: [400, 800, 1200, 1600, 2000], yticks: niceTicks(lo, hi, 4).filter(function (q) { return q >= lo && q <= hi; }), yfmt: function (q) { return q.toFixed(2); }, xlab: 'Wavelength (nm)', ylab: '' });
      uoPath(svg, P, ls, ns, OI[0], 2.2); uoPath(svg, P, ls, ngs, OI[3], 2.2, '6 4');
      var p = gProps(g, lam / 1000); el('line', { x1: P.X(lam), y1: 26, x2: P.X(lam), y2: 248, stroke: c.muted, 'stroke-dasharray': '3 3' }, svg);
      uoDot(svg, P.X(lam), P.Y(p.n), OI[0]); uoDot(svg, P.X(lam), P.Y(p.ng), OI[3]);
      legend(svg, c, fs, W, 'blue: refractive index n (sets phase velocity)    red dashed: group index n_g (sets group velocity)', 'blue n · red group index');
      var zd = null; for (var q = 0.5; q < 2.0; q += 0.005) { if (gProps(g, q).gvd * gProps(g, q + 0.005).gvd < 0) { zd = q * 1000; break; } }
      out.innerHTML = g.n + ' at ' + lam + ' nm: n = <strong>' + p.n.toFixed(4) + '</strong>, group index n<sub>g</sub> = <strong>' + p.ng.toFixed(4) + '</strong>, GVD = <strong>' + fmt(p.gvd, 1) + ' fs²/mm</strong>, TOD = ' + fmt(p.tod, 1) + ' fs³/mm.' + (zd ? ' GVD changes sign near ' + fmt(zd, 0) + ' nm (zero-dispersion wavelength).' : '') + NOTE + 'The index falls as the wavelength grows, so red light travels faster than blue. The group index is larger than n, because what matters for a pulse is how fast n changes with wavelength. Positive GVD (normal dispersion) means red runs ahead of blue; negative GVD (anomalous dispersion, at longer wavelengths) the reverse.</span>';
    }
    draw();
    window.addEventListener('resize', draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: phase velocity and group velocity
     ----------------------------------------------------------------------- */
  FIG['fig-group'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var tt = 0, ratio = 0.8;
    var controls = div('fig-controls', container);
    var st = FIG.slider(controls, { id: 'u2-gt', label: 'Time', min: 0, max: 40, step: 0.5, value: tt, onChange: function (z) { tt = z; draw(); } });
    var sr = FIG.slider(controls, { id: 'u2-gr', label: 'Group velocity ÷ phase velocity', min: 0.5, max: 1.5, step: 0.05, value: ratio, onChange: function (z) { ratio = z; draw(); } });
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    function draw() {
      valText(st, fmt(tt, 1)); valText(sr, fmt(ratio, 2));
      var c = C(), A = newSVG(svgWrap, container, 220, 'A wave packet: crests move at the phase velocity, the envelope at the group velocity'), W = A.W, svg = A.svg, fs = A.fs;
      var vp = 1, vg = ratio * vp, k = 2 * Math.PI / 4, x0 = 10 + vg * tt, xc = 10 + vp * tt;
      var P = plotAxes(svg, c, fs, { L: 20, R: W - 16, T: 16, B: 180, xl: 0, xh: 70, yl: -1.2, yh: 1.2, xticks: [], yticks: [], xlab: 'Position', ylab: '' });
      var env = function (x) { return Math.exp(-Math.pow((x - x0) / 7, 2)); };
      plotLine(svg, P, function (x) { return env(x) * Math.cos(k * (x - vp * tt)); }, 0, 70, 900, OI[0], 1.6);
      plotLine(svg, P, env, 0, 70, 300, c.muted, 1.2, '4 3');
      el('line', { x1: P.X(x0), y1: 16, x2: P.X(x0), y2: 180, stroke: OI[3], 'stroke-width': 1.5 }, svg); txt(svg, P.X(x0), 200, 'envelope peak', { size: fs(9), fill: OI[3] });
      var crest = xc % 4; var cx = x0 - ((x0 - xc) % 4 + 4) % 4; uoDot(svg, P.X(cx), P.Y(env(cx)), OI[2], 4.5);
      out.innerHTML = 'Envelope position ' + fmt(x0, 1) + ', moving at the group velocity v<sub>g</sub>; the green dot rides one crest, moving at the phase velocity v<sub>p</sub>.' + NOTE + (ratio < 1 ? 'Here the group is slower than the crests, as in glass at visible wavelengths: crests appear at the back of the packet, slide forward through it and vanish at the front.' : ratio > 1 ? 'Here the group is faster than the crests: crests slip backwards through the envelope.' : 'Here the two velocities are equal, as in vacuum: the crests stay fixed under the envelope.') + ' A pulse’s energy travels with its envelope. The changing position of the crests under the envelope is the carrier–envelope phase slip that becomes important in Part 9.</span>';
    }
    draw();
    window.addEventListener('resize', draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: chirp
     ----------------------------------------------------------------------- */
  FIG['fig-chirp'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var gdd = 150;
    var controls = div('fig-controls', container);
    var sg = FIG.slider(controls, { id: 'u2-cg', label: 'Group delay dispersion, GDD (fs²)', min: -400, max: 400, step: 10, value: gdd, onChange: function (z) { gdd = z; draw(); } });
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    var G = uoGrid(2048, 1200), E0 = uoGauss(G, 12);
    function draw() {
      valText(sg, gdd + ' fs²');
      var E = uoDisperse(G, E0, gdd, 0), I = uoNorm(uoInt(E)), f = uoInstFreq(G, E), c = C(), w0 = uoW(800), tw = uoFWHM(G.t, I);
      var A = newSVG(svgWrap, container, 270, 'Electric field of a chirped pulse, coloured by its instantaneous wavelength'), W = A.W, svg = A.svg, fs = A.fs;
      var Tm = 100, P = plotAxes(svg, c, fs, { L: 44, R: W - 16, T: 16, B: 228, xl: -Tm, xh: Tm, yl: -1.15, yh: 1.15, xticks: [-100, -50, 0, 50, 100], yticks: [], xlab: 'Time (fs)', ylab: 'Electric field' });
      var amp = Math.sqrt(Math.max.apply(null, uoInt(E)));
      for (var i = 0; i < G.N - 1; i++) { var t = G.t[i]; if (t < -Tm || t > Tm) continue; if (I[i] < 0.002) continue;
        var ph = Math.atan2(E.im[i], E.re[i]), ph2 = Math.atan2(E.im[i + 1], E.re[i + 1]), a = Math.sqrt(E.re[i] * E.re[i] + E.im[i] * E.im[i]) / amp, a2 = Math.sqrt(E.re[i + 1] * E.re[i + 1] + E.im[i + 1] * E.im[i + 1]) / amp;
        var y1 = a * Math.cos(w0 * t + ph), y2 = a2 * Math.cos(w0 * G.t[i + 1] + ph2), lw = uoL(w0 + f[i]);
        el('line', { x1: P.X(t), y1: P.Y(y1), x2: P.X(G.t[i + 1]), y2: P.Y(y2), stroke: uoColor(Math.max(400, Math.min(700, 560 + (lw - 800) * 1.6))), 'stroke-width': 1.6 }, svg); }
      var envp = []; for (i = 0; i < G.N; i++) envp.push(Math.sqrt(I[i]));
      uoPath(svg, P, G.t, envp, c.muted, 1, '4 3');
      txt(svg, W - 20, 30, gdd > 0 ? 'red leads, blue trails (up-chirp)' : gdd < 0 ? 'blue leads, red trails (down-chirp)' : 'no chirp', { anchor: 'end', size: fs(10), fill: c.ink2 });
      out.innerHTML = 'A 12 fs transform-limited pulse after GDD = ' + gdd + ' fs² lasts <strong>' + fmt(tw, 1) + ' fs</strong>. Its spectrum is unchanged.' + NOTE + 'The colour of each part of the wave shows its instantaneous wavelength (exaggerated so that the shift is visible). Positive GDD, from passing through ordinary glass at visible and near-infrared wavelengths, makes the frequency rise through the pulse; negative GDD makes it fall. Either way the pulse gets longer, because its colours no longer arrive together.</span>';
    }
    draw();
    window.addEventListener('resize', draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: broadening in glass
     ----------------------------------------------------------------------- */
  FIG['fig-broaden'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var gi = 0, ll = 1, tau = 10;
    var controls = div('fig-controls', container);
    choice(controls, 'Glass', GL.map(function (g) { return g.n; }), gi, function (i) { gi = i; draw(); });
    var s1 = FIG.slider(controls, { id: 'u2-bl', label: 'Thickness', min: -1, max: 2, step: 0.05, value: ll, onChange: function (z) { ll = z; draw(); } });
    var s2 = FIG.slider(controls, { id: 'u2-bt', label: 'Input pulse (fs)', min: 5, max: 100, step: 1, value: tau, onChange: function (z) { tau = Math.round(z); draw(); } });
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    var G = uoGrid(16384, 24000);
    function draw() {
      var L = Math.pow(10, ll), p = gProps(GL[gi], 0.8); valText(s1, (L < 1 ? fmt(L, 2) : fmt(L, L < 10 ? 1 : 0)) + ' mm'); valText(s2, tau + ' fs');
      var E0 = uoGauss(G, tau), E = uoDisperse(G, E0, p.gvd * L, p.tod * L), I0 = uoInt(E0), I = uoInt(E), m0 = Math.max.apply(null, I0), tout = uoFWHM(G.t, I), c = C();
      var Tm = Math.max(3 * tau, Math.min(1.6 * tout, 3000));
      var A = newSVG(svgWrap, container, 280, 'A pulse before and after passing through glass'), W = A.W, svg = A.svg, fs = A.fs;
      var P = plotAxes(svg, c, fs, { L: 50, R: W - 16, T: 26, B: 238, xl: -Tm, xh: Tm, yl: 0, yh: 1.05, xticks: niceTicks(-Tm, Tm, 5).filter(function (q) { return Math.abs(q) <= Tm; }), yticks: [0, 0.5, 1], xlab: 'Time (fs)', ylab: 'Intensity (input peak = 1)' });
      var ts = [], a = [], b = []; for (var i = 0; i < G.N; i += 2) { if (Math.abs(G.t[i]) > Tm) continue; ts.push(G.t[i]); a.push(I0[i] / m0); b.push(I[i] / m0); }
      uoPath(svg, P, ts, a, c.muted, 1.4, '4 3'); uoPath(svg, P, ts, b, OI[3], 1.8, null, 0);
      legend(svg, c, fs, W, 'dashed: input pulse    red: after the glass (same energy)', 'dashed in · red out');
      var Ld = tau * tau / (4 * Math.LN2 * p.gvd);
      out.innerHTML = 'After ' + (L < 1 ? fmt(L, 2) : fmt(L, 1)) + ' mm of ' + GL[gi].n + ' (GVD ' + fmt(p.gvd, 1) + ' fs²/mm, GDD ' + fmt(p.gvd * L, 0) + ' fs²), the ' + tau + ' fs pulse lasts <strong>' + fmt(tout, tout < 100 ? 1 : 0) + ' fs</strong>, ×' + fmt(tout / tau, 1) + ' longer; its peak falls to ' + fmt(Math.max.apply(null, I) / m0, 2) + '.' + NOTE + 'After one <em>dispersion length</em>, τ²/(4 ln 2 × GVD), here ' + (Ld < 1 ? fmt(Ld, 2) : fmt(Ld, 1)) + ' mm, the pulse is √2 longer; after √3 dispersion lengths it has doubled. Because this grows as τ², a 100 fs pulse barely notices a lens while a 10 fs pulse is ruined by a few millimetres of glass. Third-order dispersion is included.</span>';
    }
    draw();
    window.addEventListener('resize', draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: second- and third-order dispersion
     ----------------------------------------------------------------------- */
  FIG['fig-tod'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var gdd = 0, tod = 800;
    var controls = div('fig-controls', container);
    var s1 = FIG.slider(controls, { id: 'u2-tg', label: 'GDD (fs²)', min: -200, max: 200, step: 5, value: gdd, onChange: function (z) { gdd = z; draw(); } });
    var s2 = FIG.slider(controls, { id: 'u2-tt', label: 'TOD (fs³)', min: -3000, max: 3000, step: 50, value: tod, onChange: function (z) { tod = z; draw(); } });
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    var G = uoGrid(4096, 3000), E0 = uoGauss(G, 10), m0 = Math.max.apply(null, uoInt(E0));
    function draw() {
      valText(s1, gdd + ' fs²'); valText(s2, tod + ' fs³');
      var E = uoDisperse(G, E0, gdd, tod), I = uoInt(E).map(function (v) { return v / m0; }), c = C(), mx = Math.max.apply(null, I);
      var A = newSVG(svgWrap, container, 270, 'Pulse shape after second- and third-order dispersion'), W = A.W, svg = A.svg, fs = A.fs;
      var top = Math.max(0.2, Math.min(1.05, mx * 1.15)), P = plotAxes(svg, c, fs, { L: 50, R: W - 16, T: 16, B: 228, xl: -150, xh: 150, yl: 0, yh: top, xticks: [-100, -50, 0, 50, 100], yticks: niceTicks(0, top, 4).filter(function (q) { return q <= top; }), xlab: 'Time (fs)', ylab: 'Intensity' });
      var ts = [], v = []; for (var i = 0; i < G.N; i++) if (Math.abs(G.t[i]) <= 150) { ts.push(G.t[i]); v.push(I[i]); }
      uoPath(svg, P, ts, v, OI[0], 1.8, null, 0);
      var rms = 0, s0 = 0, s1v = 0; for (i = 0; i < G.N; i++) { s0 += I[i]; s1v += I[i] * G.t[i]; } var mu = s1v / s0; for (i = 0; i < G.N; i++) rms += I[i] * Math.pow(G.t[i] - mu, 2); rms = Math.sqrt(rms / s0);
      out.innerHTML = 'Peak intensity <strong>' + fmt(mx, 2) + '</strong> of the 10 fs transform-limited pulse; RMS duration ' + fmt(rms, 1) + ' fs (4.2 fs before).' + NOTE + 'GDD stretches the pulse symmetrically. Third-order dispersion (TOD) makes the group delay depend on the square of the frequency offset, so both the red and blue wings lag (or lead) the centre: the pulse develops a train of <em>satellite pulses</em> on one side. Try cancelling GDD with GDD of the opposite sign; TOD remains, and must be removed separately (Part 4).</span>';
    }
    draw();
    window.addEventListener('resize', draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-u2'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'What is dispersion?', options: ['Loss of light in glass', 'The dependence of refractive index on wavelength', 'Scattering from dust', 'Reflection at a surface'], answer: 1, explanation: 'Different colours travel at different speeds.' },
      { question: 'In ordinary glass at 800 nm, which colour travels faster?', options: ['Blue', 'Red', 'Both the same', 'Depends on the intensity'], answer: 1, explanation: 'This is normal dispersion: positive GVD.' },
      { question: 'A pulse’s energy travels at the…', options: ['Phase velocity', 'Group velocity', 'Speed of light in vacuum always', 'Front velocity of the crests'], answer: 1, explanation: 'The envelope moves at the group velocity.' },
      { question: 'A chirped pulse is one whose…', options: ['Energy changes in time', 'Instantaneous frequency changes through the pulse', 'Polarisation rotates', 'Spectrum is narrower'], answer: 1, explanation: 'Up-chirp: rising frequency; down-chirp: falling.' },
      { question: 'Does chirp change the pulse spectrum?', options: ['Yes, it broadens it', 'Yes, it narrows it', 'No, it only rearranges the colours in time', 'Only for long pulses'], answer: 2, explanation: 'Linear dispersion changes the spectral phase, not the spectral amplitude.' },
      { question: 'Roughly what is the GVD of fused silica at 800 nm?', options: ['3.6 fs²/mm', '36 fs²/mm', '360 fs²/mm', '3600 fs²/mm'], answer: 1, explanation: 'About 36 fs²/mm.' },
      { question: 'Which pulse is most affected by 5 mm of glass?', options: ['A 1 ps pulse', 'A 100 fs pulse', 'A 30 fs pulse', 'A 10 fs pulse'], answer: 3, explanation: 'Broadening scales with GDD/τ², so short pulses suffer far more.' },
      { question: 'What does third-order dispersion do to a pulse?', options: ['Broadens it symmetrically', 'Makes it asymmetric with satellite pulses', 'Shifts its colour', 'Nothing'], answer: 1, explanation: 'It cannot be removed by adjusting GDD alone.' },
      { question: 'In standard silica fibre, dispersion is anomalous (negative GVD) at…', options: ['400 nm', '800 nm', '1550 nm', 'All wavelengths'], answer: 2, explanation: 'The material zero-dispersion wavelength is near 1.27 µm.' },
      { question: 'Can the group velocity exceed c?', options: ['Never', 'Yes, in special media, without sending information faster than light', 'Only in vacuum', 'Only for X-rays'], answer: 1, explanation: 'Information travels with the front of a signal, which never exceeds c.' }
    ]);
  };
})();
