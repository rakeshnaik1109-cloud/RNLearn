/* ==========================================================================
   RNLearn — Ultrafast Optics Part 8: Chirped Pulse Amplification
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
    { name: 'Q-switching and mode-locking', color: '#b45309' },
    { name: 'Chirped pulse amplification', color: '#7c3aed' },
    { name: 'Petawatt era', color: '#15803d' }
  ];
  var EVENTS = [
    { year: '1962', icon: '⚡', era: 0, sec: 8, title: 'Q-switching', text: 'McClung and Hellwarth store energy in a ruby laser and release it as a single nanosecond pulse of hundreds of kilowatts.' },
    { year: '1979', icon: '🌊', era: 0, sec: 10, title: 'Laser wakefield proposed', text: 'Toshiki Tajima and John Dawson propose accelerating electrons in the plasma wave left behind an intense laser pulse.' },
    { year: '1985', icon: '📈', era: 1, sec: 4, title: 'CPA', text: 'Donna Strickland and Gérard Mourou stretch, amplify and recompress laser pulses.' },
    { year: '1987', icon: '🎚️', era: 1, sec: 5, title: 'Matched stretcher', text: 'Oscar Martinez designs a grating stretcher whose dispersion exactly mirrors a grating compressor.' },
    { year: '1988', icon: '💡', era: 1, sec: 8, title: 'Table-top terawatt', text: 'Maine, Strickland, Bado, Pessot and Mourou reach terawatt peak powers with CPA.' },
    { year: '1999', icon: '🏛️', era: 2, sec: 8, title: 'The petawatt', text: 'Perry and colleagues at Lawrence Livermore report petawatt pulses from a modified Nova laser beamline.' },
    { year: '2006', icon: '🚀', era: 2, sec: 10, title: 'GeV electrons', text: 'Leemans and colleagues accelerate electrons to 1 GeV in 3.3 cm of plasma with a 40 TW laser.' },
    { year: '2018', icon: '🏆', era: 2, sec: 12, title: 'Nobel Prize', text: 'Strickland and Mourou share the Nobel Prize in Physics for chirped pulse amplification.' },
    { year: '2020', icon: '🔟', era: 2, sec: 8, title: '10 petawatts', text: 'The ELI-NP laser system in Romania reports pulses of 10 petawatts.' },
    { year: '2021', icon: '🎯', era: 2, sec: 10, title: '10²³ W/cm²', text: 'Yoon and colleagues at CoReLS in Korea focus a 4 PW laser to an intensity above 10²³ W/cm².' }
  ];
  FIG['fig-u8-timeline'] = function (figEl) {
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
     Figure: stretch, amplify, compress
     ----------------------------------------------------------------------- */
  FIG['fig-cpa'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var ls = 4, le = -1;
    var controls = div('fig-controls', container);
    var s1 = FIG.slider(controls, { id: 'u8-s', label: 'Stretch factor', min: 0, max: 4.5, step: 0.1, value: ls, onChange: function (z) { ls = z; draw(); } });
    var s2 = FIG.slider(controls, { id: 'u8-e', label: 'Amplified energy', min: -3, max: 1, step: 0.1, value: le, onChange: function (z) { le = z; draw(); } });
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    function eu(v) { return v >= 1 ? fmt(v, 1) + ' J' : v >= 1e-3 ? fmt(v * 1e3, v * 1e3 < 10 ? 1 : 0) + ' mJ' : fmt(v * 1e6, 0) + ' µJ'; }
    function pu(v) { var U = [['W', 1], ['kW', 1e3], ['MW', 1e6], ['GW', 1e9], ['TW', 1e12], ['PW', 1e15]], r = U[0]; U.forEach(function (u) { if (v >= u[1]) r = u; }); return fmt(v / r[1], v / r[1] < 10 ? 1 : 0) + ' ' + r[0]; }
    function draw() {
      var S = Math.pow(10, ls), E = Math.pow(10, le), tau = 30e-15, c = C();
      valText(s1, '×' + fmt(S, S < 10 ? 1 : 0)); valText(s2, eu(E));
      var beamCm2 = Math.PI * 0.5 * 0.5, Pamp = 0.94 * E / (tau * S), Iamp = 2 * Pamp / (Math.PI * 0.5 * 0.5), Famp = E / beamCm2, B = 2 * Math.PI / 0.8e-6 * 3e-20 * Iamp * 1e4 * 0.02, Pout = 0.94 * E * 0.7 / tau;
      var A = newSVG(svgWrap, container, 230, 'The four stages of chirped pulse amplification with the pulse length and peak power at each'), W = A.W, svg = A.svg, fs = A.fs;
      var stages = [['Oscillator', '30 fs, 5 nJ', 30, 5e-9], ['Stretcher', fmt(30 * S / 1000, 30 * S < 10000 ? 2 : 0) + ' ps', 30 * S, 5e-9 * 0.5], ['Amplifier', eu(E), 30 * S, E], ['Compressor', '30 fs, ' + eu(E * 0.7), 30, E * 0.7]];
      var n = stages.length, bw = (W - 40) / n;
      stages.forEach(function (st, i) { var x0 = 20 + i * bw, cx = x0 + bw / 2, wpx = Math.max(3, Math.min(bw - 16, 6 * Math.log10(st[2]) * (bw / 60))), hpk = 30 + 90 * Math.max(0, Math.min(1, (Math.log10(0.94 * st[3] / (st[2] * 1e-15)) - 3) / 13));
        el('rect', { x: x0 + 6, y: 30, width: bw - 12, height: 150, fill: c.raised, stroke: c.border, rx: 6 }, svg);
        txt(svg, cx, 22, st[0], { size: fs(10), fill: c.ink, weight: 600 });
        var pts = []; for (var k = 0; k <= 60; k++) { var u = -1 + 2 * k / 60; pts.push((cx + u * wpx / 2).toFixed(1) + ' ' + (170 - hpk * Math.exp(-4 * Math.LN2 * u * u * 4)).toFixed(1)); }
        el('path', { d: 'M' + pts.join('L'), fill: 'none', stroke: i === 2 ? OI[3] : OI[0], 'stroke-width': 2 }, svg);
        txt(svg, cx, 198, st[1], { size: fs(9), fill: c.ink2 }); txt(svg, cx, 214, pu(0.94 * st[3] / (st[2] * 1e-15)), { size: fs(9), fill: c.muted });
        if (i < n - 1) txt(svg, x0 + bw, 108, '→', { size: fs(14), fill: c.muted }); });
      var danger = Famp > 1 || B > 5;
      out.innerHTML = 'In the amplifier the stretched pulse has a peak power of <strong>' + pu(Pamp) + '</strong>, an intensity of ' + uoSci(Iamp, 1) + ' W/cm² in a 1 cm beam and a B-integral of about <strong>' + fmt(B, B < 10 ? 2 : 0) + ' rad</strong> through 2 cm of crystal. ' + (danger ? '<strong>Too much: the beam would break up or the optics be damaged.</strong>' : 'Safe.') + ' After compression: <strong>' + pu(Pout) + '</strong>.' + NOTE + 'Peak powers are shown under each stage. Stretching the pulse by thousands lowers the peak power inside the amplifier by the same factor, so the gain medium can be pumped hard and the energy raised by a factor of a million or more without nonlinear damage. Set the stretch factor to 1 to see why amplifying femtosecond pulses directly fails. (Compressor efficiency taken as 70%.)</span>';
    }
    draw();
    window.addEventListener('resize', draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: gain narrowing
     ----------------------------------------------------------------------- */
  FIG['fig-gainnarrow'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var gdb = 60;
    var controls = div('fig-controls', container);
    var sg = FIG.slider(controls, { id: 'u8-g', label: 'Total amplifier gain (dB)', min: 0, max: 100, step: 5, value: gdb, onChange: function (z) { gdb = z; draw(); } });
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    function draw() {
      valText(sg, gdb + ' dB');
      var lnG = gdb / 10 * Math.LN10, c = C(), ls = [], s0 = [], s1 = [], gl = [];
      for (var l = 700; l <= 900; l += 0.5) { var g = Math.exp(-4 * Math.LN2 * Math.pow(l - 790, 2) / 1e4), sd = Math.exp(-4 * Math.LN2 * Math.pow(l - 800, 2) / 3600); ls.push(l); gl.push(g); s0.push(sd); s1.push(sd * Math.exp(lnG * g)); }
      var m = Math.max.apply(null, s1); s1 = s1.map(function (v) { return v / m; });
      var A = newSVG(svgWrap, container, 270, 'Seed spectrum and amplified spectrum after gain narrowing'), W = A.W, svg = A.svg, fs = A.fs;
      var P = plotAxes(svg, c, fs, { L: 44, R: W - 16, T: 26, B: 228, xl: 700, xh: 900, yl: 0, yh: 1.08, xticks: [750, 800, 850], yticks: [0, 0.5, 1], xlab: 'Wavelength (nm)', ylab: '' });
      uoPath(svg, P, ls, gl, OI[2], 1.2, '2 3'); uoPath(svg, P, ls, s0, c.muted, 1.2, '4 3'); uoPath(svg, P, ls, s1, OI[3], 2, null, 0);
      legend(svg, c, fs, W, 'green dotted: gain profile    dashed: seed    red: amplified (each normalised)', 'green gain · dashed seed · red output');
      var w0 = uoFWHM(ls, s0), w1 = uoFWHM(ls, s1), t1 = 0.441 * 800 * 800 / (UO_C * w1);
      out.innerHTML = 'The amplified spectrum is <strong>' + fmt(w1, 1) + ' nm</strong> wide (seed: ' + fmt(w0, 0) + ' nm), enough for pulses of about <strong>' + fmt(t1, 0) + ' fs</strong> (seed: 16 fs).' + NOTE + 'Wavelengths near the peak of the gain are amplified slightly more on each pass, and the difference compounds over a gain of millions: the spectrum narrows and shifts towards the gain peak. This <em>gain narrowing</em> limits most Ti:sapphire amplifiers to about 20–30 fs. Remedies include spectral filters that flatten the gain, programmable dispersive filters, and parametric amplifiers, which have very broad gain.</span>';
    }
    draw();
    window.addEventListener('resize', draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: saturation (Frantz-Nodvik)
     ----------------------------------------------------------------------- */
  FIG['fig-frantz'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var fst = 1.5, lfin = -1;
    var controls = div('fig-controls', container);
    var s1 = FIG.slider(controls, { id: 'u8-fs', label: 'Stored fluence (J/cm²)', min: 0.3, max: 4, step: 0.1, value: fst, onChange: function (z) { fst = z; draw(); } });
    var s2 = FIG.slider(controls, { id: 'u8-fi', label: 'Input fluence', min: -4, max: 0.5, step: 0.05, value: lfin, onChange: function (z) { lfin = z; draw(); } });
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    var Fs = 0.9;
    function fn(Fin) { return Fs * Math.log(1 + Math.exp(fst / Fs) * (Math.exp(Fin / Fs) - 1)); }
    function draw() {
      var Fin = Math.pow(10, lfin), c = C(); valText(s1, fmt(fst, 1)); valText(s2, (Fin < 0.01 ? Fin.toExponential(1) : fmt(Fin, Fin < 1 ? 2 : 1)) + ' J/cm²');
      var A = newSVG(svgWrap, container, 270, 'Output fluence against input fluence for a saturating amplifier'), W = A.W, svg = A.svg, fs = A.fs;
      var P = plotAxes(svg, c, fs, { L: 54, R: W - 16, T: 16, B: 228, xl: 1e-4, xh: 3, yl: 1e-4, yh: 10, logx: true, logy: true, xticks: [1e-3, 1e-2, 1e-1, 1], yticks: [1e-4, 1e-2, 1], xlab: 'Input fluence (J/cm²)', ylab: 'Output fluence (J/cm²)' });
      plotLine(svg, P, function (x) { return x * Math.exp(fst / Fs); }, 1e-4, 3, 100, c.muted, 1, '4 3', true);
      plotLine(svg, P, function (x) { return x; }, 1e-4, 3, 2, c.faint, 1, '2 3', true);
      plotLine(svg, P, fn, 1e-4, 3, 300, OI[3], 2.2, null, true);
      var Fo = fn(Fin); uoDot(svg, P.X(Fin), P.Y(Fo), OI[3]);
      out.innerHTML = 'Small-signal gain ×' + fmt(Math.exp(fst / Fs), 1) + '. This input gives an output of <strong>' + fmt(Fo, Fo < 0.1 ? 3 : 2) + ' J/cm²</strong> (gain ×' + fmt(Fo / Fin, 1) + '), extracting <strong>' + fmt(100 * Math.max(0, Fo - Fin) / fst, 0) + '%</strong> of the stored energy.' + NOTE + 'A weak pulse sees the full small-signal gain (dashed line). As the pulse fluence approaches the saturation fluence of the gain medium (about 0.9 J/cm² for Ti:sapphire), it depletes the stored energy and the gain falls. Amplifiers are designed to run into saturation on the last passes, extracting most of the stored energy and making the output insensitive to fluctuations of the input. This is the Frantz–Nodvik model.</span>';
    }
    draw();
    window.addEventListener('resize', draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: peak power milestones
     ----------------------------------------------------------------------- */
  FIG['fig-peakpower'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var D = [[1962, 6e5, 'Q-switched ruby'], [1966, 1e9, 'Mode-locked Nd:glass'], [1985, 1e10, 'Before CPA: compact lasers stuck near 10 GW'], [1988, 1e12, 'Table-top CPA: terawatt'], [1999, 1.5e15, 'Petawatt (Livermore)'], [2020, 1e16, '10 PW (ELI-NP)']], k = 3;
    var controls = div('fig-controls', container);
    var sk = FIG.slider(controls, { id: 'u8-k', label: 'Milestone', min: 0, max: D.length - 1, step: 1, value: k, onChange: function (z) { k = Math.round(z); draw(); } });
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    function draw() {
      valText(sk, String(D[k][0]));
      var c = C(), A = newSVG(svgWrap, container, 270, 'Approximate peak power of landmark lasers by year'), W = A.W, svg = A.svg, fs = A.fs;
      var P = plotAxes(svg, c, fs, { L: 54, R: W - 16, T: 16, B: 228, xl: 1958, xh: 2026, yl: 1e5, yh: 1e17, logy: true, xticks: [1960, 1980, 2000, 2020], yticks: [1e6, 1e9, 1e12, 1e15], xlab: 'Year', ylab: 'Peak power (W)' });
      el('rect', { x: P.X(1968), y: 16, width: P.X(1985) - P.X(1968), height: 212, fill: c.faint, 'fill-opacity': 0.15 }, svg);
      txt(svg, P.X(1976.5), 34, 'plateau', { size: fs(9), fill: c.muted });
      el('line', { x1: P.X(1985), y1: 16, x2: P.X(1985), y2: 228, stroke: OI[2], 'stroke-dasharray': '4 3' }, svg); txt(svg, P.X(1985) + 4, 50, 'CPA', { anchor: 'start', size: fs(10), fill: OI[2], weight: 600 });
      var d = ''; D.forEach(function (q, i) { d += (i ? 'L' : 'M') + P.X(q[0]) + ' ' + P.Y(q[1]); }); el('path', { d: d, fill: 'none', stroke: OI[0], 'stroke-width': 1.6 }, svg);
      D.forEach(function (q, i) { uoDot(svg, P.X(q[0]), P.Y(q[1]), i === k ? OI[3] : OI[0], i === k ? 6 : 4); });
      out.innerHTML = '<strong>' + D[k][0] + ': ' + D[k][2] + '</strong>, about ' + uoSci(D[k][1], 0) + ' W.' + NOTE + 'After rapid gains from Q-switching and mode-locking in the 1960s, the peak power of compact lasers stalled for nearly two decades: amplifying shorter pulses further would have destroyed the amplifiers. Chirped pulse amplification removed the barrier, and peak powers rose by about a million times within 35 years. Values are approximate and refer to landmark systems.</span>';
    }
    draw();
    window.addEventListener('resize', draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-u8'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Why can’t a femtosecond pulse simply be amplified to joules?', options: ['Amplifiers are too small', 'Its peak intensity would damage the gain medium through self-focusing', 'It would change colour', 'The laser would stop'], answer: 1, explanation: 'The B-integral would be huge.' },
      { question: 'What are the three steps of CPA?', options: ['Focus, amplify, defocus', 'Stretch, amplify, compress', 'Double, amplify, halve', 'Cool, amplify, heat'], answer: 1, explanation: 'Strickland and Mourou, 1985.' },
      { question: 'Typical stretch factors in CPA are…', options: ['About 2', 'About 10', 'Thousands to tens of thousands', 'Billions'], answer: 2, explanation: 'Femtoseconds become hundreds of picoseconds.' },
      { question: 'Why must the stretcher match the compressor?', options: ['For appearance', 'So the compressor exactly cancels the stretcher’s dispersion, including higher orders', 'To save money', 'It doesn’t need to'], answer: 1, explanation: 'Martinez’s stretcher mirrors a grating compressor.' },
      { question: 'What is gain narrowing?', options: ['The beam gets narrower', 'The spectrum narrows during high-gain amplification', 'The gain falls', 'The crystal shrinks'], answer: 1, explanation: 'It limits Ti:sapphire amplifiers to roughly 20–30 fs.' },
      { question: 'In a regenerative amplifier, the pulse…', options: ['Passes once', 'Is trapped in a cavity for many passes, then switched out', 'Is split into many', 'Is frequency-doubled'], answer: 1, explanation: 'A Pockels cell switches it in and out.' },
      { question: 'An amplifier running in saturation…', options: ['Has maximum gain', 'Extracts most of the stored energy and steadies the output', 'Is broken', 'Has no gain'], answer: 1, explanation: 'Described by the Frantz–Nodvik equation.' },
      { question: 'Who shared the 2018 Nobel Prize for CPA?', options: ['Hänsch and Hall', 'Strickland and Mourou', 'Zewail', 'Krausz and L’Huillier'], answer: 1, explanation: 'With Arthur Ashkin for optical tweezers.' },
      { question: 'Roughly what peak powers do the largest lasers now reach?', options: ['1 GW', '1 TW', '10 PW', '1 EW'], answer: 2, explanation: 'ELI-NP reported 10 PW in 2020.' },
      { question: 'Laser wakefield acceleration uses…', options: ['Magnets', 'The plasma wave behind an intense pulse to accelerate electrons', 'Radio waves', 'Gravity'], answer: 1, explanation: 'Proposed by Tajima and Dawson in 1979.' }
    ]);
  };
})();
