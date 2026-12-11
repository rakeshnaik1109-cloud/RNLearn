/* ==========================================================================
   RNLearn — Ultrafast Optics Part 9: Optical Frequency Combs and the Carrier–Envelope Phase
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
    { name: 'Early ideas', color: '#b45309' },
    { name: 'Self-referenced combs', color: '#7c3aed' },
    { name: 'Combs everywhere', color: '#15803d' }
  ];
  var EVENTS = [
    { year: '1978', icon: '🎼', era: 0, sec: 3, title: 'Spectroscopy with a pulse train', text: 'Eckstein, Ferguson and Hänsch use the evenly spaced modes of a mode-locked dye laser for high-resolution two-photon spectroscopy.' },
    { year: '1999', icon: '📏', era: 1, sec: 7, title: 'Optical frequency measured with a comb', text: 'Udem, Reichert, Holzwarth and Hänsch measure the caesium D1 line using a mode-locked laser as a frequency ruler.' },
    { year: '2000', icon: '🔗', era: 1, sec: 5, title: 'Self-referencing', text: 'Groups led by John Hall and Steven Cundiff in Boulder, and by Theodor Hänsch in Garching, use octave-spanning fibre continua and f–2f interferometry to measure and lock the offset frequency.' },
    { year: '2003', icon: '🎯', era: 1, sec: 9, title: 'CEP-controlled light', text: 'Baltuška and colleagues stabilise the carrier–envelope phase of intense few-cycle pulses and control high-harmonic generation with it.' },
    { year: '2005', icon: '🏆', era: 1, sec: 1, title: 'Nobel Prize', text: 'John Hall and Theodor Hänsch share half the Nobel Prize in Physics for laser-based precision spectroscopy, including the frequency comb.' },
    { year: '2007', icon: '💍', era: 2, sec: 10, title: 'Microresonator combs', text: 'Del’Haye and colleagues generate a frequency comb from a tiny silica ring resonator pumped by a continuous laser.' },
    { year: '2008', icon: '🔭', era: 2, sec: 10, title: 'Astro-combs', text: 'Steinmetz and colleagues calibrate an astronomical spectrograph with a laser frequency comb, aiding the search for Earth-like planets.' }
  ];
  FIG['fig-u9-timeline'] = function (figEl) {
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

  /* -----------------------------------------------------------------------
     Figure: the comb equation
     ----------------------------------------------------------------------- */
  FIG['fig-comb'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var fr = 1, fo = 0.3;
    var controls = div('fig-controls', container);
    var s1 = FIG.slider(controls, { id: 'u9-fr', label: 'Repetition rate f_rep', min: 0.6, max: 1.6, step: 0.05, value: fr, onChange: function (z) { fr = z; if (fo >= fr) fo = Math.round(fr * 0.5 / 0.05) * 0.05; draw(); } });
    var s2 = FIG.slider(controls, { id: 'u9-fo', label: 'Offset f_ceo', min: 0, max: 1.5, step: 0.05, value: fo, onChange: function (z) { fo = Math.min(z, fr - 0.05); draw(); } });
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    function draw() {
      valText(s1, fmt(fr, 2)); valText(s2, fmt(fo, 2));
      var c = C(), A = newSVG(svgWrap, container, 240, 'Comb lines and their extrapolation to zero frequency'), W = A.W, svg = A.svg, fs = A.fs;
      var P = plotAxes(svg, c, fs, { L: 30, R: W - 16, T: 26, B: 196, xl: 0, xh: 12, yl: 0, yh: 1.15, xticks: [0, 2, 4, 6, 8, 10, 12], yticks: [], xlab: 'Frequency (units of the reference spacing)', ylab: '' });
      for (var n = 0; n * fr + fo <= 12; n++) { var f = n * fr + fo, a = Math.exp(-Math.pow((f - 8) / 2.2, 2)), real = a > 0.03;
        el('line', { x1: P.X(f), y1: P.Y(0), x2: P.X(f), y2: P.Y(real ? a : 0.12), stroke: real ? OI[3] : c.faint, 'stroke-width': real ? 2 : 1, 'stroke-dasharray': real ? 'none' : '2 2' }, svg); }
      el('line', { x1: P.X(0), y1: P.Y(0.5), x2: P.X(fo), y2: P.Y(0.5), stroke: OI[0], 'stroke-width': 1.5 }, svg);
      txt(svg, P.X(fo / 2) + (fo < 0.6 ? 18 : 0), P.Y(0.5) - 6, 'f_ceo', { size: fs(10), fill: OI[0], weight: 600 });
      el('line', { x1: P.X(fo), y1: P.Y(0.75), x2: P.X(fo + fr), y2: P.Y(0.75), stroke: OI[2], 'stroke-width': 1.5 }, svg);
      txt(svg, P.X(fo + fr / 2), P.Y(0.75) - 6, 'f_rep', { size: fs(10), fill: OI[2], weight: 600 });
      out.innerHTML = 'Lines at f<sub>n</sub> = n × ' + fmt(fr, 2) + ' + ' + fmt(fo, 2) + '. Solid red lines are those the laser actually emits; dashed lines are the comb extended down to zero frequency, where it misses zero by f<sub>ceo</sub>.' + NOTE + 'A mode-locked laser’s spectrum is a comb of lines spaced exactly by the repetition rate, but the whole comb is shifted by an offset f<sub>ceo</sub> smaller than f<sub>rep</sub>. Two radio frequencies, both measurable with electronics, fix the frequency of every one of hundreds of thousands of optical lines. In a real comb, n is in the hundreds of thousands to millions.</span>';
    }
    draw();
    window.addEventListener('resize', draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: carrier-envelope phase slip
     ----------------------------------------------------------------------- */
  FIG['fig-cep'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var ratio = 0.125;
    var controls = div('fig-controls', container);
    var sr = FIG.slider(controls, { id: 'u9-r', label: 'f_ceo ÷ f_rep', min: 0, max: 0.5, step: 0.025, value: ratio, onChange: function (z) { ratio = z; draw(); } });
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    function draw() {
      valText(sr, fmt(ratio, 3));
      var dphi = 2 * Math.PI * ratio, c = C(), narrow = (svgWrap.clientWidth || container.clientWidth || 700) < 560, np = narrow ? 3 : 5;
      var A = newSVG(svgWrap, container, 210, 'Successive pulses of a train, with the carrier slipping under the envelope'), W = A.W, svg = A.svg, fs = A.fs;
      var bw = (W - 20) / np;
      for (var k = 0; k < np; k++) { var x0 = 10 + k * bw, P = plotAxes(svg, c, fs, { L: x0 + 6, R: x0 + bw - 6, T: 30, B: 170, xl: -2.5, xh: 2.5, yl: -1.15, yh: 1.15, xticks: [], yticks: [] });
        plotLine(svg, P, function (t) { return Math.exp(-t * t / 1.2); }, -2.5, 2.5, 100, c.muted, 1, '4 3');
        plotLine(svg, P, function (t) { return Math.exp(-t * t / 1.2) * Math.cos(2 * Math.PI * t / 1.1 + k * dphi); }, -2.5, 2.5, 300, OI[3], 2);
        txt(svg, x0 + bw / 2, 20, 'pulse ' + (k + 1), { size: fs(10), fill: c.ink2 });
        txt(svg, x0 + bw / 2, 190, 'CEP ' + fmt(((k * dphi * 180 / Math.PI) % 360 + 360) % 360, 0) + '°', { size: fs(9), fill: c.muted }); }
      out.innerHTML = 'The carrier slips by <strong>' + fmt(360 * ratio, 1) + '°</strong> from one pulse to the next' + (ratio > 0 ? ', returning to the same phase every ' + fmt(1 / ratio, ratio > 0 ? 1 : 0) + ' pulses' : ': every pulse is identical') + '.' + NOTE + 'Inside the laser, the envelope travels at the group velocity and the carrier crests at the phase velocity (Part 2), so after each round trip the crests have shifted relative to the envelope. This pulse-to-pulse slip of the carrier–envelope phase is exactly what shifts the comb by f<sub>ceo</sub>: Δφ = 2π f<sub>ceo</sub>/f<sub>rep</sub>. Locking f<sub>ceo</sub> to zero (or to a quarter of f<sub>rep</sub> and picking every fourth pulse) makes every pulse share the same waveform, which matters for few-cycle physics.</span>';
    }
    draw();
    window.addEventListener('resize', draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: f-2f self-referencing
     ----------------------------------------------------------------------- */
  FIG['fig-f2f'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var fo = 0.35, n = 5;
    var controls = div('fig-controls', container);
    var s1 = FIG.slider(controls, { id: 'u9-o', label: 'Offset f_ceo (units of f_rep)', min: 0, max: 0.95, step: 0.05, value: fo, onChange: function (z) { fo = z; draw(); } });
    var s2 = FIG.slider(controls, { id: 'u9-n', label: 'Line number n at the red end', min: 3, max: 8, step: 1, value: n, onChange: function (z) { n = Math.round(z); draw(); } });
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    function draw() {
      valText(s1, fmt(fo, 2)); valText(s2, String(n));
      var c = C(), fn = n + fo, f2n = 2 * n + fo, dbl = 2 * fn, hi = 2 * n + 4;
      var A = newSVG(svgWrap, container, 250, 'f-2f interferometry: doubling a red comb line and beating it with a blue line'), W = A.W, svg = A.svg, fs = A.fs;
      var P = plotAxes(svg, c, fs, { L: 30, R: W - 16, T: 30, B: 200, xl: 0, xh: hi, yl: 0, yh: 1.2, xticks: [0, n, 2 * n], xfmt: function (q) { return q === 0 ? '0' : q === n ? 'n' : '2n'; }, yticks: [], xlab: 'Frequency (units of f_rep)', ylab: '' });
      for (var k = 1; k + fo <= hi; k++) el('line', { x1: P.X(k + fo), y1: P.Y(0), x2: P.X(k + fo), y2: P.Y(0.5), stroke: OI[0], 'stroke-width': 1.4 }, svg);
      el('line', { x1: P.X(fn), y1: P.Y(0), x2: P.X(fn), y2: P.Y(0.8), stroke: OI[3], 'stroke-width': 3 }, svg);
      el('line', { x1: P.X(f2n), y1: P.Y(0), x2: P.X(f2n), y2: P.Y(0.8), stroke: OI[2], 'stroke-width': 3 }, svg);
      el('line', { x1: P.X(dbl), y1: P.Y(0), x2: P.X(dbl), y2: P.Y(1.0), stroke: OI[3], 'stroke-width': 2.5, 'stroke-dasharray': '4 2' }, svg);
      el('path', { d: 'M' + P.X(fn) + ' ' + P.Y(0.85) + ' Q ' + P.X((fn + dbl) / 2) + ' ' + P.Y(1.25) + ' ' + P.X(dbl) + ' ' + P.Y(1.02), fill: 'none', stroke: OI[3], 'stroke-width': 1, 'marker-end': '' }, svg);
      txt(svg, P.X((fn + dbl) / 2), P.Y(1.12) - 4, '×2', { size: fs(10), fill: OI[3], weight: 600 });
      out.innerHTML = 'Doubling line n gives 2(n f<sub>rep</sub> + f<sub>ceo</sub>) = <strong>' + fmt(dbl, 2) + '</strong>; line 2n is at 2n f<sub>rep</sub> + f<sub>ceo</sub> = <strong>' + fmt(f2n, 2) + '</strong>. Their beat note is <strong>' + fmt(dbl - f2n, 2) + ' f<sub>rep</sub></strong>, exactly f<sub>ceo</sub>.' + NOTE + 'If the comb spans an octave, a line from its red end can be frequency-doubled in a crystal and compared with the line at twice its number from the blue end. The difference is f<sub>ceo</sub>, whatever n is, and a photodiode detects it as a radio-frequency beat. Octave-spanning combs became practical with photonic-crystal fibres (Part 7), which is why self-referencing was achieved in 2000.</span>';
    }
    draw();
    window.addEventListener('resize', draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: clock precision
     ----------------------------------------------------------------------- */
  FIG['fig-clocks'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var D = [[1955, 1e-9, 'First caesium clock'], [1970, 1e-12, 'Caesium beam clocks'], [1995, 1e-15, 'Caesium fountain'], [2005, 1e-16, 'Best caesium fountains'], [2010, 1e-17, 'Optical ion clocks'], [2020, 1e-18, 'Optical lattice and ion clocks']], k = 5;
    var controls = div('fig-controls', container);
    var sk = FIG.slider(controls, { id: 'u9-k', label: 'Clock', min: 0, max: D.length - 1, step: 1, value: k, onChange: function (z) { k = Math.round(z); draw(); } });
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    function draw() {
      valText(sk, String(D[k][0]));
      var c = C(), A = newSVG(svgWrap, container, 260, 'Approximate fractional uncertainty of the best atomic clocks over time'), W = A.W, svg = A.svg, fs = A.fs;
      var P = plotAxes(svg, c, fs, { L: 58, R: W - 16, T: 16, B: 220, xl: 1950, xh: 2025, yl: 1e-19, yh: 1e-8, logy: true, xticks: [1960, 1980, 2000, 2020], yticks: [1e-18, 1e-15, 1e-12, 1e-9], xlab: 'Year', ylab: 'Fractional uncertainty' });
      el('line', { x1: P.X(2000), y1: 16, x2: P.X(2000), y2: 220, stroke: OI[2], 'stroke-dasharray': '4 3' }, svg); txt(svg, P.X(2000) + 4, 30, 'frequency comb', { anchor: 'start', size: fs(9), fill: OI[2] });
      var d = ''; D.forEach(function (q, i) { d += (i ? 'L' : 'M') + P.X(q[0]) + ' ' + P.Y(q[1]); }); el('path', { d: d, fill: 'none', stroke: OI[0], 'stroke-width': 1.6 }, svg);
      D.forEach(function (q, i) { uoDot(svg, P.X(q[0]), P.Y(q[1]), i === k ? OI[3] : OI[0], i === k ? 6 : 4); });
      var yrs = 1 / D[k][1] / 3.156e7;
      out.innerHTML = '<strong>' + D[k][2] + '</strong> (around ' + D[k][0] + '): about 1 part in ' + uoSci(1 / D[k][1], 0) + ', losing one second in roughly <strong>' + (yrs > 1e9 ? fmt(yrs / 1e9, 0) + ' billion' : yrs > 1e6 ? fmt(yrs / 1e6, 0) + ' million' : fmt(yrs, 0)) + ' years</strong>.' + NOTE + 'Optical clocks tick tens of thousands of times faster than microwave caesium clocks, so they divide time more finely. Their ticks are too fast to count with electronics; the frequency comb, invented around 2000, acts as a gearbox that links the optical frequency to countable radio frequencies. At 10⁻¹⁸, clocks can sense the slowing of time caused by raising them just a centimetre in Earth’s gravity. Values are approximate.</span>';
    }
    draw();
    window.addEventListener('resize', draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-u9'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'What is the frequency of the nth comb line?', options: ['n × f_ceo', 'n × f_rep + f_ceo', 'f_rep ÷ n', 'n² × f_rep'], answer: 1, explanation: 'Two radio frequencies fix every line.' },
      { question: 'The comb line spacing equals…', options: ['The carrier frequency', 'The repetition rate of the pulses', 'The gain bandwidth', 'f_ceo'], answer: 1, explanation: 'Typically tens of MHz to a few GHz.' },
      { question: 'Physically, f_ceo comes from…', options: ['Noise', 'The slip of the carrier under the envelope from pulse to pulse', 'The pump laser', 'Mirror vibrations'], answer: 1, explanation: 'Group and phase velocities differ inside the laser.' },
      { question: 'A pulse-to-pulse CEP slip Δφ corresponds to f_ceo =', options: ['Δφ × f_rep', 'Δφ f_rep / 2π', '2π / Δφ', 'f_rep / Δφ'], answer: 1, explanation: 'A full 2π slip per pulse equals f_rep.' },
      { question: 'f–2f self-referencing requires a comb spanning…', options: ['1 nm', '10% of its frequency', 'An octave (a factor of 2 in frequency)', 'Only one line'], answer: 2, explanation: 'Achieved with photonic-crystal fibres in 2000.' },
      { question: 'To measure an unknown laser’s frequency with a comb you measure…', options: ['Its power', 'Its beat note with the nearest comb line, plus a rough wavelength', 'Its polarisation', 'Its pulse duration'], answer: 1, explanation: 'The wavemeter picks out n; the beat gives the fine value.' },
      { question: 'Who shared the 2005 Nobel Prize for the frequency comb?', options: ['Strickland and Mourou', 'Hall and Hänsch', 'Zewail', 'Townes'], answer: 1, explanation: 'With Roy Glauber for quantum optics theory.' },
      { question: 'Why do optical clocks need a frequency comb?', options: ['To cool atoms', 'Optical frequencies are too fast for electronics to count; the comb converts them to countable frequencies', 'To make them brighter', 'They don’t'], answer: 1, explanation: 'The comb is a gearbox between optical and microwave frequencies.' },
      { question: 'At a fractional uncertainty of 10⁻¹⁸, clocks can detect…', options: ['Earthquakes only', 'The gravitational slowing of time from a height change of about 1 cm', 'Temperature changes of 1 K', 'Nothing new'], answer: 1, explanation: 'g h / c² ≈ 1.1 × 10⁻¹⁸ for 1 cm.' },
      { question: 'Dual-comb spectroscopy uses…', options: ['Two prisms', 'Two combs with slightly different repetition rates to read out spectra quickly', 'Two detectors', 'Two lasers of the same colour'], answer: 1, explanation: 'Fast, broadband, high-resolution spectra without moving parts.' }
    ]);
  };
})();
