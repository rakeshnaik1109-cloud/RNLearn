/* ==========================================================================
   RNLearn — Ultrafast Optics Part 4: Compressing Ultrashort Pulses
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
    { name: 'Gratings and prisms', color: '#b45309' },
    { name: 'Shaping and coatings', color: '#7c3aed' },
    { name: 'Few-cycle pulses', color: '#15803d' }
  ];
  var EVENTS = [
    { year: '1969', icon: '🎚️', era: 0, sec: 4, title: 'Grating compressor', text: 'Edmond Treacy compresses chirped pulses with a pair of parallel diffraction gratings.' },
    { year: '1984', icon: '🔻', era: 0, sec: 5, title: 'Prism pairs', text: 'Fork, Martinez and Gordon show that prism pairs give adjustable negative dispersion with very low loss.' },
    { year: '1987', icon: '🏁', era: 0, sec: 6, title: 'Six femtoseconds', text: 'Fork and colleagues combine prisms and gratings to cancel cubic phase and reach 6 fs.' },
    { year: '1988', icon: '🎛️', era: 1, sec: 8, title: 'Femtosecond pulse shaping', text: 'Weiner, Heritage and Kirschner shape femtosecond pulses with masks in the spectrum, a technique soon made programmable with liquid crystals.' },
    { year: '1994', icon: '🪞', era: 1, sec: 7, title: 'Chirped mirrors', text: 'Szipőcs, Ferencz, Spielmann and Krausz design multilayer mirrors in which each colour reflects at a different depth.' },
    { year: '1996', icon: '🧵', era: 2, sec: 9, title: 'Hollow-fibre compression', text: 'Nisoli, De Silvestri and Svelto broaden millijoule pulses in a gas-filled hollow fibre and compress them; a year later they reach 4.5 fs.' },
    { year: '1997', icon: '🔊', era: 1, sec: 8, title: 'Acousto-optic shaping', text: 'Pierre Tournois proposes the acousto-optic programmable dispersive filter, now widely used in amplifiers.' }
  ];
  FIG['fig-u4-timeline'] = function (figEl) {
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

  function u4Treacy(lpm, thDeg, Gmm) { var c = 0.299792458, lam = 0.8, d = 1000 / lpm, ti = thDeg * Math.PI / 180, td = Math.asin(lam / d - Math.sin(ti));
    var gdd = -2 * lam * lam * lam * Gmm * 1000 / (2 * Math.PI * c * c * d * d * Math.pow(Math.cos(td), 3)), r = -(3 * lam / (2 * Math.PI * c)) * (1 + lam / d * Math.sin(ti) - Math.sin(ti) * Math.sin(ti)) / (1 - Math.pow(lam / d - Math.sin(ti), 2));
    return { gdd: gdd, tod: gdd * r }; }

  /* -----------------------------------------------------------------------
     Figure: compress a stretched pulse
     ----------------------------------------------------------------------- */
  FIG['fig-compress'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Lg = 50, Gs = 10, mode = 0;
    var controls = div('fig-controls', container);
    var s1 = FIG.slider(controls, { id: 'u4-lg', label: 'SF10 glass before (mm)', min: 0, max: 100, step: 1, value: Lg, onChange: function (z) { Lg = z; draw(); } });
    var s2 = FIG.slider(controls, { id: 'u4-gs', label: 'Grating separation (mm)', min: 0, max: 25, step: 0.1, value: Gs, onChange: function (z) { Gs = z; draw(); } });
    choice(controls, 'Compressor', ['Grating pair', 'Ideal: removes GDD only', 'Ideal: removes GDD and TOD'], mode, function (i) { mode = i; draw(); });
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    var G = uoGrid(8192, 16000), E0 = uoGauss(G, 20), m0 = Math.max.apply(null, uoInt(E0));
    function draw() {
      valText(s1, Lg + ' mm'); valText(s2, fmt(Gs, 1) + ' mm');
      var gg = 156.5 * Lg, tg = 102.5 * Lg, tr = u4Treacy(600, 13.9, Gs), cg, ct;
      if (mode === 0) { cg = tr.gdd; ct = tr.tod; } else if (mode === 1) { cg = -gg; ct = 0; } else { cg = -gg; ct = -tg; }
      var E1 = uoDisperse(G, E0, gg, tg), E2 = uoDisperse(G, E0, gg + cg, tg + ct), I1 = uoInt(E1), I2 = uoInt(E2), d1 = uoFWHM(G.t, I1), d2 = uoFWHM(G.t, I2), c = C();
      var A = newSVG(svgWrap, container, 280, 'A stretched pulse and the same pulse after the compressor'), W = A.W, svg = A.svg, fs = A.fs;
      var Tm = 200, P = plotAxes(svg, c, fs, { L: 50, R: W - 16, T: 26, B: 238, xl: -Tm, xh: Tm, yl: 0, yh: 1.05, xticks: [-150, -100, -50, 0, 50, 100, 150], yticks: [0, 0.5, 1], xlab: 'Time (fs)', ylab: 'Intensity (input peak = 1)' });
      var ts = [], a = [], b = [], z = []; for (var i = 0; i < G.N; i++) if (Math.abs(G.t[i]) <= Tm) { ts.push(G.t[i]); a.push(uoInt(E0)[i] / m0); b.push(I2[i] / m0); z.push(I1[i] / m0); }
      uoPath(svg, P, ts, a, c.muted, 1.2, '4 3'); uoPath(svg, P, ts, z, OI[1], 1.4); uoPath(svg, P, ts, b, OI[3], 1.8, null, 0);
      legend(svg, c, fs, W, 'dashed: original 20 fs pulse    orange: after the glass    red: after the compressor', 'dashed in · orange stretched · red compressed');
      out.innerHTML = 'Glass: GDD +' + fmt(gg, 0) + ' fs², TOD +' + fmt(tg, 0) + ' fs³ → pulse ' + fmt(d1, 0) + ' fs. Compressor: GDD ' + fmt(cg, 0) + ' fs², TOD ' + (ct >= 0 ? '+' : '') + fmt(ct, 0) + ' fs³. Output <strong>' + (isFinite(d2) ? fmt(d2, 1) + ' fs' : 'too long to show') + '</strong>, peak ' + fmt(Math.max.apply(null, I2) / m0, 2) + ' of the original.' + NOTE + (mode === 0 ? 'Adjust the grating separation to find the shortest output (near 12 mm here). Even at the best setting the pulse does not return to 20 fs: the gratings add TOD of the same sign as the glass, so the cubic phase grows while the quadratic phase cancels. Compare the ideal options.' : mode === 1 ? 'Removing the GDD alone leaves the glass’s TOD, enough to lengthen a 20 fs pulse and add satellite pulses.' : 'Removing both GDD and TOD recovers almost exactly the original pulse; for even shorter pulses, fourth-order phase would start to matter.') + ' The grating pair has 600 lines/mm, used near the Littrow angle in a double pass.</span>';
    }
    draw();
    window.addEventListener('resize', draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: chirped mirrors
     ----------------------------------------------------------------------- */
  FIG['fig-mirrors'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Lfs = 5, nb = 4, pair = 0;
    var controls = div('fig-controls', container);
    var s1 = FIG.slider(controls, { id: 'u4-lf', label: 'Fused silica to cancel (mm)', min: 0, max: 15, step: 0.5, value: Lfs, onChange: function (z) { Lfs = z; draw(); } });
    var s2 = FIG.slider(controls, { id: 'u4-nb', label: 'Mirror bounces (−40 fs² each)', min: 0, max: 16, step: 1, value: nb, onChange: function (z) { nb = Math.round(z); draw(); } });
    choice(controls, 'Mirrors', ['Single design', 'Complementary pair'], pair, function (i) { pair = i; draw(); });
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    var G = uoGrid(4096, 3000), E0 = uoGauss(G, 7), m0 = Math.max.apply(null, uoInt(E0));
    function draw() {
      valText(s1, fmt(Lfs, 1) + ' mm'); valText(s2, String(nb));
      var gm = 36.2 * Lfs, tm = 27.5 * Lfs, A0 = 3, tr = 25, c = C();
      /* spectral phase: material + bounces * (-40 fs^2) + ripple (group-delay ripple amplitude A0 fs, period 2*pi/tr) */
      var F = uoCopy(E0); uoFFT(F.re, F.im, false);
      var gd = [];
      for (var k = 0; k < G.N; k++) { var w = G.w[k], rip = 0;
        for (var b = 0; b < nb; b++) { var sgn = pair && (b % 2) ? -1 : 1; rip += sgn * (-A0 * Math.cos(w * tr) / tr); }
        var ph = gm / 2 * w * w + tm / 6 * w * w * w + nb * (-40) / 2 * w * w + rip;
        var cc = Math.cos(-ph), ss = Math.sin(-ph), r = F.re[k], im = F.im[k]; F.re[k] = r * cc - im * ss; F.im[k] = r * ss + im * cc; }
      uoFFT(F.re, F.im, true);
      var I = uoInt(F), dur = uoFWHM(G.t, I), net = gm - 40 * nb;
      var narrow = (svgWrap.clientWidth || container.clientWidth || 700) < 560, H = narrow ? 520 : 270;
      var Ag = newSVG(svgWrap, container, H, 'Group delay across the spectrum and the resulting pulse'), W = Ag.W, svg = Ag.svg, fs = Ag.fs;
      var R1 = narrow ? W - 16 : W / 2 - 14, B1 = 228;
      var P = plotAxes(svg, c, fs, { L: 50, R: R1, T: 16, B: B1, xl: -0.4, xh: 0.4, yl: -60, yh: 60, xticks: [-0.4, 0, 0.4], yticks: [-50, 0, 50], xlab: 'Frequency offset (rad/fs)', ylab: 'Group delay (fs)' });
      el('line', { x1: P.X(-0.4), y1: P.Y(0), x2: P.X(0.4), y2: P.Y(0), stroke: c.faint }, svg);
      plotLine(svg, P, function (w) { var g = (gm - 40 * nb) * w + tm / 2 * w * w; for (var b = 0; b < nb; b++) { var sgn = pair && (b % 2) ? -1 : 1; g += sgn * A0 * Math.sin(w * tr); } return g; }, -0.4, 0.4, 400, OI[0], 2);
      var L2 = narrow ? 50 : W / 2 + 30, T2 = narrow ? 290 : 16, B2 = narrow ? H - 40 : 228;
      var top = Math.max(0.1, Math.min(1.05, Math.max.apply(null, I) / m0 * 1.1));
      var Q = plotAxes(svg, c, fs, { L: L2, R: W - 16, T: T2, B: B2, xl: -100, xh: 100, yl: 0, yh: top, xticks: [-100, 0, 100], yticks: [], xlab: 'Time (fs)', ylab: '' });
      txt(svg, L2, T2 - 4, 'Output pulse (7 fs if perfect)', { anchor: 'start', size: fs(9), fill: c.muted });
      var ts = [], v = []; for (var i = 0; i < G.N; i++) if (Math.abs(G.t[i]) <= 100) { ts.push(G.t[i]); v.push(I[i] / m0); }
      uoPath(svg, Q, ts, v, OI[3], 1.8, null, 0);
      out.innerHTML = 'Net GDD <strong>' + (net >= 0 ? '+' : '') + fmt(net, 0) + ' fs²</strong>; output <strong>' + (isFinite(dur) ? fmt(dur, 1) + ' fs' : '—') + '</strong>, peak ' + fmt(Math.max.apply(null, I) / m0, 2) + ' of a perfect 7 fs pulse.' + NOTE + 'A chirped mirror is a stack of dozens of thin layers whose spacing changes with depth, so red light reflects deeper than blue and is delayed: negative GDD, typically a few tens of fs² per bounce. Real designs have small ripples in their group delay; with many bounces the ripples add up. Complementary pairs are designed so that their ripples cancel. Match the bounces to the glass, then switch between the two mirror types.</span>';
    }
    draw();
    window.addEventListener('resize', draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: pulse shaper
     ----------------------------------------------------------------------- */
  FIG['fig-shaper'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mk = 0, amp = 0.5;
    var MASKS = ['Quadratic (chirp)', 'Cubic', 'Sinusoidal', 'π step'];
    var controls = div('fig-controls', container);
    choice(controls, 'Phase mask', MASKS, mk, function (i) { mk = i; draw(); });
    var sa = FIG.slider(controls, { id: 'u4-sa', label: 'Strength', min: 0, max: 1, step: 0.05, value: amp, onChange: function (z) { amp = z; draw(); } });
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    var G = uoGrid(4096, 4000), E0 = uoGauss(G, 15), m0 = Math.max.apply(null, uoInt(E0));
    function phase(w) { if (mk === 0) return amp * 800 / 2 * w * w; if (mk === 1) return amp * 8000 / 6 * w * w * w; if (mk === 2) return amp * 3 * Math.sin(w * 120); return w > 0 ? amp * Math.PI : 0; }
    function draw() {
      valText(sa, fmt(amp, 2));
      var F = uoCopy(E0); uoFFT(F.re, F.im, false);
      for (var k = 0; k < G.N; k++) { var p = -phase(G.w[k]), c0 = Math.cos(p), s0 = Math.sin(p), r = F.re[k], im = F.im[k]; F.re[k] = r * c0 - im * s0; F.im[k] = r * s0 + im * c0; }
      uoFFT(F.re, F.im, true);
      var I = uoInt(F), c = C(), narrow = (svgWrap.clientWidth || container.clientWidth || 700) < 560, H = narrow ? 520 : 270;
      var A = newSVG(svgWrap, container, H, 'Spectral phase written by a pulse shaper and the resulting pulse'), W = A.W, svg = A.svg, fs = A.fs;
      var R1 = narrow ? W - 16 : W / 2 - 14;
      var P = plotAxes(svg, c, fs, { L: 50, R: R1, T: 16, B: 228, xl: -0.3, xh: 0.3, yl: 0, yh: 1.1, xticks: [-0.3, 0, 0.3], yticks: [], xlab: 'Frequency offset (rad/fs)', ylab: '' });
      txt(svg, 50, 12, 'Spectrum (filled) and phase (line)', { anchor: 'start', size: fs(9), fill: c.muted });
      plotLine(svg, P, function (w) { return Math.exp(-w * w * 15 * 15 / (4 * Math.LN2)); }, -0.3, 0.3, 200, OI[2], 1.2);
      var phs = []; for (var i = 0; i <= 200; i++) { var w = -0.3 + 0.6 * i / 200; phs.push(phase(w)); } var pm = Math.max(1, Math.max.apply(null, phs.map(Math.abs)));
      plotLine(svg, P, function (w) { return 0.55 + 0.5 * phase(w) / pm; }, -0.3, 0.3, 400, OI[0], 2);
      var L2 = narrow ? 50 : W / 2 + 30, T2 = narrow ? 290 : 16, B2 = narrow ? H - 40 : 228;
      var top = Math.max(0.15, Math.min(1.05, Math.max.apply(null, I) / m0 * 1.1));
      var Q = plotAxes(svg, c, fs, { L: L2, R: W - 16, T: T2, B: B2, xl: -400, xh: 400, yl: 0, yh: top, xticks: [-400, -200, 0, 200, 400], yticks: [], xlab: 'Time (fs)', ylab: '' });
      txt(svg, L2, T2 - 4, 'Output pulse', { anchor: 'start', size: fs(9), fill: c.muted });
      var ts = [], v = []; for (i = 0; i < G.N; i++) if (Math.abs(G.t[i]) <= 400) { ts.push(G.t[i]); v.push(I[i] / m0); }
      uoPath(svg, Q, ts, v, OI[3], 1.6, null, 0);
      var msg = ['A quadratic phase chirps and stretches the pulse, exactly as glass would.', 'A cubic phase produces an asymmetric pulse with satellites: third-order dispersion on demand.', 'A sinusoidal phase splits the pulse into a train of copies separated by the period of the sine, used to excite vibrations selectively.', 'A step of π between the two halves of the spectrum splits the pulse into two lobes with a hole in the middle.'][mk];
      out.innerHTML = 'Peak intensity <strong>' + fmt(Math.max.apply(null, I) / m0, 2) + '</strong> of the unshaped 15 fs pulse. ' + msg + NOTE + 'A pulse shaper spreads the spectrum out in space with a grating, changes the phase (and if needed the amplitude) of each colour with a programmable mask such as a liquid-crystal array, and recombines the colours. Any spectral phase can be written, including the exact opposite of a measured distortion, which compresses the pulse.</span>';
    }
    draw();
    window.addEventListener('resize', draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-u4'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'To compress a pulse chirped by glass, a compressor must supply…', options: ['Positive GDD', 'Negative GDD', 'More glass', 'Higher intensity'], answer: 1, explanation: 'It cancels the positive GDD of the glass.' },
      { question: 'How does a grating pair create negative dispersion?', options: ['By absorbing red light', 'Red light diffracts at a larger angle and travels a longer path, so blue arrives first', 'By changing the refractive index', 'By heating'], answer: 1, explanation: 'Treacy, 1969.' },
      { question: 'Why can a grating compressor not fully cancel the dispersion of glass?', options: ['It has no GDD', 'Its third-order dispersion has the same sign as the glass, so cubic phase remains', 'It only works at 1 µm', 'It is too lossy'], answer: 1, explanation: 'Combining prisms and gratings solved this in 1987.' },
      { question: 'Prism pairs are popular inside laser cavities because…', options: ['They give huge GDD', 'They give adjustable negative GDD with very low loss', 'They amplify light', 'They need no alignment'], answer: 1, explanation: 'At Brewster’s angle they reflect almost nothing.' },
      { question: 'In a chirped mirror…', options: ['All colours reflect at the surface', 'Different colours reflect at different depths in a multilayer coating', 'The mirror moves', 'Light is absorbed'], answer: 1, explanation: 'Typically a few tens of fs² per bounce.' },
      { question: 'Why are chirped mirrors often used in complementary pairs?', options: ['To double the reflectivity', 'So that the ripples in their group delay cancel', 'For polarisation', 'To save money'], answer: 1, explanation: 'Ripples add up over many bounces otherwise.' },
      { question: 'What does a 4f pulse shaper do?', options: ['Amplifies pulses', 'Spreads the spectrum in space so a mask can change each colour’s phase', 'Doubles the frequency', 'Measures pulses'], answer: 1, explanation: 'Weiner and colleagues, from 1988.' },
      { question: 'A sinusoidal spectral phase applied to a pulse produces…', options: ['A single longer pulse', 'A train of pulses', 'A colour shift', 'Nothing'], answer: 1, explanation: 'Used for selective excitation of vibrations.' },
      { question: 'How can pulses shorter than the laser’s own bandwidth allows be made?', options: ['By adding more glass', 'By broadening the spectrum (for example in a gas-filled hollow fibre) and then compressing', 'By cooling the laser', 'It is impossible'], answer: 1, explanation: 'Nisoli and colleagues reached 4.5 fs this way in 1997.' },
      { question: 'Roughly how much fused silica is needed to double a 20 fs pulse?', options: ['0.1 mm', '1 mm', '10 mm', '1 m'], answer: 2, explanation: 'The dispersion length τ²/(4 ln 2 × GVD) is about 4 mm; the pulse doubles after √3 times that, about 7 mm.' }
    ]);
  };
})();
