/* ==========================================================================
   RNLearn — Ultrafast Optics Part 7: Nonlinear Optics II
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
    { name: 'Discoveries', color: '#b45309' },
    { name: 'Fibres and solitons', color: '#7c3aed' },
    { name: 'White-light lasers', color: '#15803d' }
  ];
  var EVENTS = [
    { year: '1834', icon: '🌊', era: 0, sec: 12, title: 'The solitary wave', text: 'John Scott Russell follows a single wave for over a mile along a Scottish canal, the first recorded soliton.' },
    { year: '1875', icon: '⚡', era: 0, sec: 3, title: 'The Kerr effect', text: 'John Kerr finds that a strong electric field makes glass birefringent: its index depends on the field.' },
    { year: '1964', icon: '🔍', era: 0, sec: 5, title: 'Self-focusing', text: 'Chiao, Garmire and Townes predict that an intense beam can trap itself in a filament.' },
    { year: '1967', icon: '🌈', era: 0, sec: 4, title: 'Self-phase modulation', text: 'Fujio Shimizu observes frequency broadening of laser light by its own intensity-dependent phase.' },
    { year: '1970', icon: '⚪', era: 2, sec: 7, title: 'Supercontinuum', text: 'Robert Alfano and Stanley Shapiro generate a white-light continuum by focusing picosecond pulses into glass.' },
    { year: '1973', icon: '🧵', era: 1, sec: 6, title: 'Solitons predicted in fibres', text: 'Akira Hasegawa and Frederick Tappert show that light pulses in fibres with anomalous dispersion can form solitons.' },
    { year: '1980', icon: '✅', era: 1, sec: 6, title: 'Solitons observed', text: 'Mollenauer, Stolen and Gordon observe optical solitons in a fibre.' },
    { year: '1995', icon: '🌩️', era: 2, sec: 8, title: 'Filaments in air', text: 'Braun and colleagues observe femtosecond pulses propagating as self-guided filaments over tens of metres of air.' },
    { year: '2000', icon: '🕸️', era: 2, sec: 7, title: 'Photonic-crystal fibre', text: 'Ranka, Windeler and Stentz generate an octave-spanning continuum from oscillator pulses in a microstructured fibre.' }
  ];
  FIG['fig-u7-timeline'] = function (figEl) {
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

  function u7Heat(svg, x, y, w, h, M) {
    var nx = M[0].length, ny = M.length, cv = document.createElement('canvas'); cv.width = nx; cv.height = ny;
    var ctx = cv.getContext('2d'), img = ctx.createImageData(nx, ny);
    for (var j = 0; j < ny; j++) for (var i = 0; i < nx; i++) { var v = Math.max(0, Math.min(1, M[j][i])), k = (j * nx + i) * 4;
      img.data[k] = Math.round(255 * Math.min(1, 1.6 * v)); img.data[k + 1] = Math.round(255 * Math.max(0, Math.min(1, 2 * v - 0.6))); img.data[k + 2] = Math.round(255 * (0.25 + 0.5 * Math.sin(Math.PI * v) * (1 - v) + 0.5 * Math.max(0, v - 0.8))); img.data[k + 3] = 255; }
    ctx.putImageData(img, 0, 0);
    var im = el('image', { x: x, y: y, width: w, height: h, preserveAspectRatio: 'none' }, svg); im.setAttribute('href', cv.toDataURL());
  }

  /* -----------------------------------------------------------------------
     Figure: self-phase modulation
     ----------------------------------------------------------------------- */
  FIG['fig-spm'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var B = 1.5;
    var controls = div('fig-controls', container);
    var sb = FIG.slider(controls, { id: 'u7-b', label: 'Peak nonlinear phase B (×π)', min: 0, max: 6, step: 0.1, value: B, onChange: function (z) { B = z; draw(); } });
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    var G = uoGrid(2048, 2000), E0 = uoGauss(G, 50), I0 = uoNorm(uoInt(E0));
    function draw() {
      valText(sb, fmt(B, 1) + 'π');
      var E = { re: [], im: [] }; for (var i = 0; i < G.N; i++) { var p = -B * Math.PI * I0[i]; E.re.push(E0.re[i] * Math.cos(p) - E0.im[i] * Math.sin(p)); E.im.push(E0.re[i] * Math.sin(p) + E0.im[i] * Math.cos(p)); }
      var S = uoSpec(G, E), S0 = uoSpec(G, E0), sn = uoNorm(S.s), s0 = uoNorm(S0.s), f = uoInstFreq(G, E), c = C();
      var narrow = (svgWrap.clientWidth || container.clientWidth || 700) < 560, H = narrow ? 520 : 270;
      var A = newSVG(svgWrap, container, H, 'Self-phase modulation: the pulse in time with its instantaneous frequency, and its spectrum'), W = A.W, svg = A.svg, fs = A.fs;
      var R1 = narrow ? W - 16 : W / 2 - 14, fm = 0.5;
      var P = plotAxes(svg, c, fs, { L: 50, R: R1, T: 16, B: 228, xl: -100, xh: 100, yl: -fm, yh: fm, xticks: [-100, 0, 100], yticks: [-0.4, 0, 0.4], xlab: 'Time (fs)', ylab: 'Frequency shift (rad/fs)' });
      el('line', { x1: P.X(-100), y1: P.Y(0), x2: P.X(100), y2: P.Y(0), stroke: c.faint }, svg);
      var ts = [], iv = [], fv = []; for (i = 0; i < G.N; i++) if (Math.abs(G.t[i]) <= 100) { ts.push(G.t[i]); iv.push((I0[i] - 0.5) * fm * 1.6); fv.push(I0[i] > 0.01 ? f[i] : NaN); }
      uoPath(svg, P, ts, iv, c.faint, 1.2, '4 3');
      uoPath(svg, P, ts, fv, OI[3], 2.2);
      var L2 = narrow ? 50 : W / 2 + 30, T2 = narrow ? 290 : 16, B2 = narrow ? H - 40 : 228;
      var Q = plotAxes(svg, c, fs, { L: L2, R: W - 16, T: T2, B: B2, xl: -0.6, xh: 0.6, yl: 0, yh: 1.08, xticks: [-0.5, 0, 0.5], yticks: [], xlab: 'Frequency offset (rad/fs)', ylab: '' });
      txt(svg, L2, T2 - 4, 'Spectrum (dashed: before)', { anchor: 'start', size: fs(9), fill: c.muted });
      uoPath(svg, Q, S0.w, s0, c.muted, 1.2, '4 3'); uoPath(svg, Q, S.w, sn, OI[0], 1.8, null, 0);
      var bw0 = uoFWHM(S0.w, s0), rms = function (s) { var a = 0, b = 0, d = 0; s.forEach(function (v, i) { a += v; b += v * S.w[i]; }); var mu = b / a; s.forEach(function (v, i) { d += v * Math.pow(S.w[i] - mu, 2); }); return Math.sqrt(d / a); };
      out.innerHTML = 'RMS spectral width grows by a factor of <strong>' + fmt(rms(S.s) / rms(S0.s), 1) + '</strong>; the pulse duration is unchanged (50 fs).' + NOTE + 'Through the Kerr effect, the peak of the pulse sees a higher refractive index than its wings, so it picks up extra phase. A phase that changes in time is a frequency shift: the leading edge (where intensity rises) is shifted to lower frequencies, the trailing edge to higher ones (red line). The spectrum broadens, and because the same new frequency appears at two moments, they interfere and the spectrum develops peaks, roughly one more for each extra π of phase. The broadened pulse is chirped and can then be compressed (Part 4).</span>';
    }
    draw();
    window.addEventListener('resize', draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: self-focusing
     ----------------------------------------------------------------------- */
  FIG['fig-selffocus'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var pr = 0.5;
    var controls = div('fig-controls', container);
    var sp = FIG.slider(controls, { id: 'u7-pr', label: 'Peak power ÷ critical power', min: 0, max: 3, step: 0.05, value: pr, onChange: function (z) { pr = z; draw(); } });
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    function draw() {
      valText(sp, fmt(pr, 2));
      var c = C(), A = newSVG(svgWrap, container, 250, 'Beam width along the propagation direction for a chosen power'), W = A.W, svg = A.svg, fs = A.fs;
      var P = plotAxes(svg, c, fs, { L: 50, R: W - 16, T: 16, B: 210, xl: 0, xh: 3, yl: -2.4, yh: 2.4, xticks: [0, 1, 2, 3], yticks: [-2, -1, 0, 1, 2], xlab: 'Distance (Rayleigh ranges of the unfocused beam)', ylab: 'Beam radius' });
      var wz = function (z) { var q = 1 + (1 - pr) * z * z; return q > 0 ? Math.sqrt(q) : NaN; };
      var zc = pr > 1 ? 1 / Math.sqrt(pr - 1) : Infinity;
      var pts = [], pts2 = []; for (var i = 0; i <= 300; i++) { var z = 3 * i / 300, w = wz(z); if (isNaN(w) || w < 0.08) break; pts.push(P.X(z) + ' ' + P.Y(w)); pts2.unshift(P.X(z) + ' ' + P.Y(-w)); }
      el('path', { d: 'M' + pts.concat(pts2).join('L') + 'Z', fill: OI[3], 'fill-opacity': 0.25, stroke: OI[3], 'stroke-width': 1.6 }, svg);
      plotLine(svg, P, function (z) { return Math.sqrt(1 + z * z); }, 0, 3, 100, c.muted, 1, '4 3'); plotLine(svg, P, function (z) { return -Math.sqrt(1 + z * z); }, 0, 3, 100, c.muted, 1, '4 3');
      if (isFinite(zc) && zc < 3) { el('line', { x1: P.X(zc), y1: 16, x2: P.X(zc), y2: 210, stroke: OI[0], 'stroke-dasharray': '3 3' }, svg); txt(svg, P.X(zc), 228, 'collapse', { size: fs(9), fill: OI[0] }); }
      out.innerHTML = (pr < 1 ? 'Below the critical power, the Kerr lens only slows the natural spreading of the beam (dashed: no Kerr effect).' : pr === 1 ? 'At exactly the critical power, self-focusing balances diffraction and the beam neither spreads nor shrinks.' : 'Above the critical power, the beam focuses itself and, in this simple model, collapses at about <strong>' + fmt(zc, 2) + '</strong> Rayleigh ranges.') + NOTE + 'The critical power, about λ²/(2πn₀n₂), is only about 2–3 MW in glass and a few gigawatts in air, so a millijoule femtosecond pulse exceeds it easily. In reality the collapse is halted by other effects, such as ionisation, and in glass the result is usually damage. This is why intense pulses must be stretched before amplification (Part 8). The simple model shown ignores the beam’s change of shape.</span>';
    }
    draw();
    window.addEventListener('resize', draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: solitons (split-step NLSE)
     ----------------------------------------------------------------------- */
  FIG['fig-soliton'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Nn = 2, sgn = -1;
    var controls = div('fig-controls', container);
    var sn = FIG.slider(controls, { id: 'u7-n', label: 'Soliton order N (pulse strength)', min: 0, max: 4, step: 0.25, value: Nn, onChange: function (z) { Nn = z; draw(); } });
    choice(controls, 'Fibre dispersion', ['Anomalous', 'Normal'], 0, function (i) { sgn = i ? 1 : -1; draw(); });
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    var M = 512, tauMax = 16;
    function run() {
      var re = [], im = [], w = [], dtau = 2 * tauMax / M, steps = 1200, xi = Math.PI, dxi = xi / steps, rows = [], specs = [];
      for (var i = 0; i < M; i++) { var tt = -tauMax + i * dtau; re.push(1 / Math.cosh(tt)); im.push(0); w.push(2 * Math.PI / (M * dtau) * (i < M / 2 ? i : i - M)); }
      var lc = [], ls = []; for (i = 0; i < M; i++) { var a = sgn / 2 * w[i] * w[i] * dxi; lc.push(Math.cos(a)); ls.push(Math.sin(a)); }
      for (var k = 0; k <= steps; k++) {
        if (k % 20 === 0) { var row = []; for (i = 0; i < M; i++) row.push(re[i] * re[i] + im[i] * im[i]); rows.push(row); }
        if (k === steps) break;
        uoFFT(re, im, false); for (i = 0; i < M; i++) { var r = re[i], m = im[i]; re[i] = r * lc[i] - m * ls[i]; im[i] = r * ls[i] + m * lc[i]; } uoFFT(re, im, true);
        for (i = 0; i < M; i++) { var p = Nn * Nn * (re[i] * re[i] + im[i] * im[i]) * dxi, cc = Math.cos(p), ss = Math.sin(p), r2 = re[i], m2 = im[i]; re[i] = r2 * cc - m2 * ss; im[i] = r2 * ss + m2 * cc; }
      }
      var fr = re.slice(), fi = im.slice(); uoFFT(fr, fi, false); var spec = [], ws = []; for (i = 0; i < M; i++) { var j = (i + M / 2) % M; ws.push(w[j]); spec.push(fr[j] * fr[j] + fi[j] * fi[j]); }
      var f0 = []; var a0 = []; for (i = 0; i < M; i++) { a0.push(1 / Math.cosh(-tauMax + i * dtau)); f0.push(0); } uoFFT(a0, f0, false); var spec0 = []; for (i = 0; i < M; i++) { var jj = (i + M / 2) % M; spec0.push(a0[jj] * a0[jj] + f0[jj] * f0[jj]); }
      return { rows: rows, spec: spec, spec0: spec0, ws: ws };
    }
    function draw() {
      valText(sn, fmt(Nn, 2));
      var R = run(), c = C(), mx = 0; R.rows.forEach(function (r) { r.forEach(function (v) { if (v > mx) mx = v; }); });
      var i0 = Math.round(M / 2 - 6 / (2 * tauMax) * M), i1 = Math.round(M / 2 + 6 / (2 * tauMax) * M);
      var Mx = R.rows.map(function (r) { return r.slice(i0, i1).map(function (v) { return Math.sqrt(v / mx); }); });
      var narrow = (svgWrap.clientWidth || container.clientWidth || 700) < 560, H = narrow ? 560 : 290;
      var A = newSVG(svgWrap, container, H, 'A pulse travelling along a fibre: intensity against time and distance, and the output spectrum'), W = A.W, svg = A.svg, fs = A.fs;
      var L1 = 50, R1 = narrow ? W - 16 : W * 0.55, T1 = 16, B1 = narrow ? 260 : 252;
      u7Heat(svg, L1, T1, R1 - L1, B1 - T1, Mx);
      el('rect', { x: L1, y: T1, width: R1 - L1, height: B1 - T1, fill: 'none', stroke: c.muted }, svg);
      [-6, -3, 0, 3, 6].forEach(function (q) { txt(svg, L1 + (q + 6) / 12 * (R1 - L1), B1 + 14, String(q), { size: fs(9), fill: c.muted }); });
      txt(svg, (L1 + R1) / 2, B1 + 30, 'Time (pulse widths)', { size: fs(10), fill: c.muted });
      uoYLab(svg, c, fs, 14, T1, B1, 'Distance → (2 soliton periods)');
      var L2 = narrow ? 50 : R1 + 40, T2 = narrow ? B1 + 70 : 16, B2 = narrow ? H - 40 : 252;
      var sm = Math.max.apply(null, R.spec), s0m = Math.max.apply(null, R.spec0);
      var Q = plotAxes(svg, c, fs, { L: L2, R: W - 16, T: T2, B: B2, xl: -12, xh: 12, yl: 0, yh: 1.08, xticks: [-10, 0, 10], yticks: [], xlab: 'Frequency', ylab: '' });
      txt(svg, L2, T2 - 4, 'Output spectrum (dashed: input)', { anchor: 'start', size: fs(9), fill: c.muted });
      uoPath(svg, Q, R.ws, R.spec0.map(function (v) { return v / s0m; }), c.muted, 1.2, '4 3');
      uoPath(svg, Q, R.ws, R.spec.map(function (v) { return v / sm; }), OI[0], 1.6, null, 0);
      var last = R.rows[R.rows.length - 1], pk = Math.max.apply(null, last);
      var msg = sgn > 0 ? 'With normal dispersion, dispersion and the Kerr effect both chirp the pulse the same way, so it spreads and its spectrum broadens; no soliton forms.' : Nn === 0 ? 'With no Kerr effect, anomalous dispersion simply spreads the pulse.' : Math.abs(Nn - 1) < 0.01 ? 'At N = 1 the chirp from the Kerr effect exactly cancels the chirp from anomalous dispersion: the pulse travels unchanged, a fundamental soliton.' : Nn > 1.5 ? 'At higher N the pulse compresses, splits and recombines periodically: a higher-order soliton. In real fibres, small extra effects break it into separate solitons and broaden the spectrum dramatically, the start of supercontinuum generation.' : 'Between the limits, the pulse reshapes itself towards a soliton, shedding some energy as dispersive waves.';
      out.innerHTML = 'Output peak intensity <strong>' + fmt(pk, 2) + '</strong> of the input.' + NOTE + msg + ' This is a numerical solution of the nonlinear Schrödinger equation in soliton units, the basic model for pulses in fibres.</span>';
    }
    draw();
    window.addEventListener('resize', draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-u7'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The optical Kerr effect makes the refractive index…', options: ['Fall with intensity', 'Rise with intensity (n = n₀ + n₂I)', 'Depend only on colour', 'Constant'], answer: 1, explanation: 'In almost all transparent materials n₂ is positive.' },
      { question: 'Self-phase modulation changes a pulse’s…', options: ['Duration directly', 'Spectrum, by adding new frequencies', 'Energy', 'Polarisation'], answer: 1, explanation: 'The time-varying phase is a frequency shift.' },
      { question: 'In SPM, the leading edge of a pulse is shifted to…', options: ['Higher frequency', 'Lower frequency (red)', 'No shift', 'Zero frequency'], answer: 1, explanation: 'Where intensity rises, the phase increases and the frequency falls.' },
      { question: 'Roughly what is the critical power for self-focusing in glass?', options: ['3 W', '3 kW', '3 MW', '3 TW'], answer: 2, explanation: 'About λ²/(2πn₀n₂) ≈ 2–3 MW at 800 nm.' },
      { question: 'An optical soliton balances…', options: ['Gain and loss', 'Anomalous dispersion and self-phase modulation', 'Absorption and emission', 'Diffraction and reflection'], answer: 1, explanation: 'Predicted by Hasegawa and Tappert in 1973.' },
      { question: 'Can a soliton form in a fibre with normal dispersion?', options: ['Yes, always', 'No, a bright soliton needs anomalous dispersion', 'Only at high power', 'Only in air'], answer: 1, explanation: 'In standard silica fibre, anomalous dispersion occurs above about 1.3 µm.' },
      { question: 'Who first generated a supercontinuum, in 1970?', options: ['Alfano and Shapiro', 'Franken', 'Kerr', 'Mourou'], answer: 0, explanation: 'Focusing picosecond pulses into glass.' },
      { question: 'What made octave-spanning supercontinua easy from 2000?', options: ['Bigger lasers', 'Photonic-crystal (microstructured) fibres', 'Diamond lenses', 'Cooling'], answer: 1, explanation: 'Ranka, Windeler and Stentz.' },
      { question: 'A femtosecond filament in air is sustained by…', options: ['A fibre', 'A balance between Kerr self-focusing and defocusing by the plasma it creates', 'Mirrors', 'Gravity'], answer: 1, explanation: 'Filaments can extend for many metres.' },
      { question: 'The B-integral measures…', options: ['Pulse energy', 'Accumulated nonlinear phase, which must be kept small in amplifiers', 'Beam size', 'Repetition rate'], answer: 1, explanation: 'Values above about 3–5 cause beam break-up and damage.' }
    ]);
  };
})();
