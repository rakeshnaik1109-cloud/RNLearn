/* ==========================================================================
   RNLearn — Ultrafast Optics Part 10: Pump–Probe Spectroscopy and Femtochemistry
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
    { name: 'Flash photolysis', color: '#b45309' },
    { name: 'Femtochemistry', color: '#7c3aed' },
    { name: 'Biology and materials', color: '#15803d' }
  ];
  var EVENTS = [
    { year: '1949', icon: '📸', era: 0, sec: 3, title: 'Flash photolysis', text: 'Ronald Norrish and George Porter start reactions with one intense flash and follow them with another, on microsecond timescales.' },
    { year: '1967', icon: '🏆', era: 0, sec: 12, title: 'Nobel Prize for fast reactions', text: 'Manfred Eigen, Ronald Norrish and George Porter share the Nobel Prize in Chemistry for studying extremely fast reactions.' },
    { year: '1987', icon: '⚗️', era: 1, sec: 7, title: 'Watching a bond break', text: 'Dantus, Rosker and Zewail follow the dissociation of ICN in real time, catching the transition state.' },
    { year: '1988', icon: '🧂', era: 1, sec: 6, title: 'Vibrating wavepackets', text: 'Rose, Rosker and Zewail watch a wavepacket in sodium iodide oscillate between covalent and ionic bonding, leaking products each period.' },
    { year: '1991', icon: '👁️', era: 2, sec: 8, title: 'The first step in vision', text: 'Schoenlein, Mathies, Shank and colleagues find that retinal in rhodopsin changes shape in about 200 fs.' },
    { year: '1996', icon: '🧲', era: 2, sec: 9, title: 'Ultrafast demagnetisation', text: 'Beaurepaire and colleagues show that a femtosecond pulse demagnetises nickel in under a picosecond.' },
    { year: '1999', icon: '🏅', era: 1, sec: 7, title: 'Femtochemistry Nobel', text: 'Ahmed Zewail receives the Nobel Prize in Chemistry for studies of transition states using femtosecond spectroscopy.' },
    { year: '2007', icon: '🌿', era: 2, sec: 8, title: 'Coherence in photosynthesis?', text: 'Two-dimensional spectroscopy of a photosynthetic complex shows long-lived oscillations, starting a long debate.' }
  ];
  FIG['fig-u10-timeline'] = function (figEl) {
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

  function u10Erfc(x) { return erfc(x); }
  function u10Model(t, a, tau, sig) { var x = (sig * sig / tau - t) / (Math.SQRT2 * sig);
    if (x > 5) return a / 2 * Math.exp(-t * t / (2 * sig * sig)) / (x * Math.sqrt(Math.PI)) * (1 - 1 / (2 * x * x));
    return a / 2 * Math.exp(sig * sig / (2 * tau * tau) - t / tau) * u10Erfc(x); }
  function u10Heat(svg, x, y, w, h, M, div2) {
    var nx = M[0].length, ny = M.length, cv = document.createElement('canvas'); cv.width = nx; cv.height = ny;
    var ctx = cv.getContext('2d'), img = ctx.createImageData(nx, ny);
    for (var j = 0; j < ny; j++) for (var i = 0; i < nx; i++) { var v = Math.max(-1, Math.min(1, M[j][i])), k = ((ny - 1 - j) * nx + i) * 4, a = Math.abs(v), hi = v > 0 ? [178, 24, 43] : [33, 102, 172];
      img.data[k] = Math.round(247 + (hi[0] - 247) * a); img.data[k + 1] = Math.round(247 + (hi[1] - 247) * a); img.data[k + 2] = Math.round(247 + (hi[2] - 247) * a); img.data[k + 3] = 255; }
    ctx.putImageData(img, 0, 0);
    var im = el('image', { x: x, y: y, width: w, height: h, preserveAspectRatio: 'none' }, svg); im.setAttribute('href', cv.toDataURL());
  }

  /* -----------------------------------------------------------------------
     Figure: pump-probe signal and time resolution
     ----------------------------------------------------------------------- */
  FIG['fig-pp'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var tau = 150, irf = 60;
    var controls = div('fig-controls', container);
    var s1 = FIG.slider(controls, { id: 'u10-t', label: 'Lifetime of the excited state (fs)', min: 10, max: 1000, step: 10, value: tau, onChange: function (z) { tau = z; draw(); } });
    var s2 = FIG.slider(controls, { id: 'u10-i', label: 'Pump–probe cross-correlation (fs FWHM)', min: 10, max: 400, step: 10, value: irf, onChange: function (z) { irf = z; draw(); } });
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    function draw() {
      valText(s1, tau + ' fs'); valText(s2, irf + ' fs');
      var sig = irf / 2.355, c = C(), tm = Math.max(4 * tau, 3 * irf, 400);
      var A = newSVG(svgWrap, container, 270, 'True decay of an excited state and the pump–probe signal measured with finite pulses'), W = A.W, svg = A.svg, fs = A.fs;
      var P = plotAxes(svg, c, fs, { L: 44, R: W - 16, T: 26, B: 228, xl: -tm / 3, xh: tm, yl: 0, yh: 1.08, xticks: niceTicks(0, tm, 4).filter(function (q) { return q <= tm; }), yticks: [0, 0.5, 1], xlab: 'Pump–probe delay (fs)', ylab: 'Signal' });
      plotLine(svg, P, function (t) { return t < 0 ? 0 : Math.exp(-t / tau); }, -tm / 3, tm, 600, c.muted, 1.4, '4 3');
      plotLine(svg, P, function (t) { return Math.exp(-t * t / (2 * sig * sig)); }, -tm / 3, tm, 300, OI[2], 1, '2 3');
      var mx = 0; for (var q = -tm / 3; q <= tm; q += tm / 400) mx = Math.max(mx, u10Model(q, 1, tau, sig));
      plotLine(svg, P, function (t) { return u10Model(t, 1, tau, sig); }, -tm / 3, tm, 600, OI[3], 2.2);
      legend(svg, c, fs, W, 'dashed: true decay    green dotted: instrument response    red: what is measured', 'dashed true · green IRF · red measured');
      out.innerHTML = 'The measured signal peaks at only <strong>' + fmt(mx, 2) + '</strong> of the true starting value' + (irf > tau ? ', and its decay is dominated by the pulse width, not the molecule' : '') + '.' + NOTE + 'A pump pulse excites the sample at time zero; a probe pulse arriving a delay τ later measures what remains. Moving a mirror by 1 µm changes the delay by 6.7 fs, so delay lines give exquisite timing. The measured signal is the true response convolved with the cross-correlation of the two pulses: features faster than the pulses are smeared out. Fitting a convolved model, as in the code below, recovers lifetimes somewhat shorter than the instrument response, but only if the response is well known.</span>';
    }
    draw();
    window.addEventListener('resize', draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: transient absorption map
     ----------------------------------------------------------------------- */
  FIG['fig-ta'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lcut = 620;
    var controls = div('fig-controls', container);
    var sl = FIG.slider(controls, { id: 'u10-l', label: 'Probe wavelength for the kinetic trace (nm)', min: 460, max: 740, step: 5, value: lcut, onChange: function (z) { lcut = z; draw(); } });
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    function dA(l, t) { var st = 0.5 * (1 + Math.tanh(t / 0.05)), tc = Math.max(t, 0), b = function (cn, w) { return Math.exp(-Math.pow((l - cn) / w, 2)); };
      return -1.0 * b(520, 25) * st * (0.3 + 0.7 * Math.exp(-tc / 3)) + 0.8 * b(620, 40) * st * Math.exp(-tc / 1) + 0.4 * b(690, 30) * st * (1 - Math.exp(-tc / 1)); }
    var M = []; for (var j = 0; j < 120; j++) { var t = -0.5 + 10.5 * j / 119, row = []; for (var i = 0; i < 140; i++) row.push(dA(450 + 300 * i / 139, t)); M.push(row); }
    function draw() {
      valText(sl, lcut + ' nm');
      var c = C(), narrow = (svgWrap.clientWidth || container.clientWidth || 700) < 560, H = narrow ? 540 : 290;
      var A = newSVG(svgWrap, container, H, 'Synthetic transient absorption map and a kinetic trace at one wavelength'), W = A.W, svg = A.svg, fs = A.fs;
      var L1 = 50, R1 = narrow ? W - 16 : W * 0.55, T1 = 16, B1 = narrow ? 250 : 252;
      u10Heat(svg, L1, T1, R1 - L1, B1 - T1, M);
      el('rect', { x: L1, y: T1, width: R1 - L1, height: B1 - T1, fill: 'none', stroke: c.muted }, svg);
      [450, 550, 650, 750].forEach(function (l) { txt(svg, L1 + (l - 450) / 300 * (R1 - L1), B1 + 14, String(l), { size: fs(9), fill: c.muted }); });
      [0, 5, 10].forEach(function (t) { txt(svg, L1 - 6, B1 - (t + 0.5) / 10.5 * (B1 - T1) + 3, String(t), { anchor: 'end', size: fs(9), fill: c.muted }); });
      txt(svg, (L1 + R1) / 2, B1 + 30, 'Probe wavelength (nm)', { size: fs(10), fill: c.muted }); uoYLab(svg, c, fs, 14, T1, B1, 'Delay (ps)');
      var xc = L1 + (lcut - 450) / 300 * (R1 - L1); el('line', { x1: xc, y1: T1, x2: xc, y2: B1, stroke: c.ink, 'stroke-dasharray': '3 3' }, svg);
      var L2 = narrow ? 50 : R1 + 50, T2 = narrow ? B1 + 70 : 26, B2 = narrow ? H - 40 : 252;
      var Q = plotAxes(svg, c, fs, { L: L2, R: W - 16, T: T2, B: B2, xl: -0.5, xh: 10, yl: -1.05, yh: 1.05, xticks: [0, 5, 10], yticks: [-1, 0, 1], xlab: 'Delay (ps)', ylab: '' });
      txt(svg, L2, T2 - 8, 'ΔA at ' + lcut + ' nm', { anchor: 'start', size: fs(10), fill: c.muted });
      el('line', { x1: Q.X(-0.5), y1: Q.Y(0), x2: Q.X(10), y2: Q.Y(0), stroke: c.faint }, svg);
      plotLine(svg, Q, function (t) { return dA(lcut, t); }, -0.5, 10, 400, OI[0], 2);
      var v = dA(lcut, 0.3), what = lcut < 560 ? 'the <strong>ground-state bleach</strong>: fewer molecules in the ground state absorb, so absorbance falls; it recovers partly as molecules return' : lcut < 655 ? 'an <strong>excited-state absorption</strong>: the excited molecules absorb here, and the signal decays with their 1 ps lifetime' : 'a <strong>product band</strong>: a new species forms with a 1 ps rise as the excited state decays into it';
      out.innerHTML = 'At ' + lcut + ' nm the trace shows ' + what + '.' + NOTE + 'In transient absorption, a broadband probe (often a white-light continuum, Part 7) records the change in absorbance ΔA at every wavelength and delay. Blue regions mean less absorption, red regions more. Reading the map along both axes reveals which species exist, how fast each forms and decays, and how they are connected. The data here are synthetic.</span>';
    }
    draw();
    window.addEventListener('resize', draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: vibrational wavepacket
     ----------------------------------------------------------------------- */
  FIG['fig-wavepacket'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var xe = 0.02, tp = 1;
    var controls = div('fig-controls', container);
    var s1 = FIG.slider(controls, { id: 'u10-x', label: 'Anharmonicity', min: 0, max: 0.05, step: 0.0025, value: xe, onChange: function (z) { xe = z; draw(); } });
    var s2 = FIG.slider(controls, { id: 'u10-tp', label: 'Pump pulse length (vibrational periods)', min: 0.05, max: 1.5, step: 0.05, value: 0.1, onChange: function (z) { tp = z; draw(); } });
    tp = 0.1;
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    function draw() {
      valText(s1, fmt(xe, 4)); valText(s2, fmt(tp, 2));
      var c = C(), lv = [], wts = [], E = [];
      var spread = 2.5 * Math.exp(-Math.pow(tp * 2.2, 2)) + 0.15; /* a longer pump excites fewer levels coherently */
      for (var n = 0; n < 14; n++) { lv.push(n); wts.push(Math.exp(-Math.pow(n - 4, 2) / (2 * spread * spread))); E.push(n - xe * n * (n + 1)); }
      var sg = function (t) { var s = 0, norm = 0; for (var n = 0; n < 13; n++) { var a = Math.sqrt(wts[n] * wts[n + 1]); s += a * Math.cos((E[n + 1] - E[n]) * t); norm += a; } return s / norm; };
      var A = newSVG(svgWrap, container, 270, 'Probe signal from a vibrational wavepacket over many periods'), W = A.W, svg = A.svg, fs = A.fs;
      var tmax = 30 * 2 * Math.PI, P = plotAxes(svg, c, fs, { L: 44, R: W - 16, T: 16, B: 228, xl: 0, xh: 30, yl: -1.1, yh: 1.1, xticks: [0, 5, 10, 15, 20, 25, 30], yticks: [-1, 0, 1], xlab: 'Time (vibrational periods)', ylab: 'Oscillating part of the probe signal' });
      el('line', { x1: P.X(0), y1: P.Y(0), x2: P.X(30), y2: P.Y(0), stroke: c.faint }, svg);
      plotLine(svg, P, function (u) { return sg(u * 2 * Math.PI); }, 0, 30, 2400, OI[0], 1.2);
      var rev = xe > 0 ? 1 / (2 * xe) : Infinity;
      out.innerHTML = (xe > 0 ? 'The oscillations die away as the wavepacket spreads, then revive after about <strong>' + fmt(rev, 0) + '</strong> periods.' : 'With perfectly harmonic levels the wavepacket oscillates for ever without spreading.') + (tp > 0.7 ? ' The pump is now too long to start a coherent wavepacket, so the oscillation is weak.' : '') + NOTE + 'A pump pulse shorter than a vibrational period excites several vibrational levels at once, launching a <em>wavepacket</em> that swings between the turning points of the molecule’s potential, like a ball rolling in a bowl. The probe signal oscillates at the vibrational frequency. Real molecular potentials are anharmonic: the levels get closer together higher up, so the wavepacket dephases, and later rephases. Watching such oscillations is how Zewail’s group followed bonds stretching and breaking.</span>';
    }
    draw();
    window.addEventListener('resize', draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-u10'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'In a pump–probe experiment, the pump pulse…', options: ['Measures the sample', 'Starts the process being studied', 'Cools the sample', 'Is always weaker than the probe'], answer: 1, explanation: 'The delayed probe then takes a snapshot.' },
      { question: 'How is the delay between pump and probe usually controlled?', options: ['By electronics', 'By moving a mirror to change the path length', 'By changing the colour', 'By heating a crystal'], answer: 1, explanation: '1 µm of mirror travel gives 6.7 fs in a double pass.' },
      { question: 'What limits the time resolution?', options: ['The detector speed', 'The cross-correlation of pump and probe pulses', 'The repetition rate', 'The sample thickness'], answer: 1, explanation: 'The signal is convolved with it.' },
      { question: 'A ground-state bleach appears as…', options: ['Increased absorption', 'Decreased absorption where the unexcited molecules absorb', 'A new colour', 'Fluorescence'], answer: 1, explanation: 'Fewer molecules remain in the ground state.' },
      { question: 'What is a vibrational wavepacket?', options: ['A single vibrational level', 'A coherent superposition of levels that moves like a classical vibration', 'Noise', 'A type of laser'], answer: 1, explanation: 'Launched by a pump shorter than the vibrational period.' },
      { question: 'Why does a wavepacket in a real molecule dephase?', options: ['Collisions only', 'The levels are unevenly spaced (anharmonicity)', 'The probe destroys it', 'It never does'], answer: 1, explanation: 'It can revive later.' },
      { question: 'Who won the 1999 Nobel Prize for femtochemistry?', options: ['Zewail', 'Porter', 'Shank', 'Hänsch'], answer: 0, explanation: 'Ahmed Zewail.' },
      { question: 'How long does the first step of vision take?', options: ['About 200 fs', 'About 200 ps', 'About 2 ns', 'About 2 ms'], answer: 0, explanation: 'Retinal isomerises in about 200 fs.' },
      { question: 'The magic angle (54.7°) between pump and probe polarisations…', options: ['Maximises the signal', 'Removes the effect of molecular rotation from the signal', 'Doubles the time resolution', 'Is used for X-rays only'], answer: 1, explanation: 'The signal then follows the population alone.' },
      { question: 'Ultrafast demagnetisation of nickel happens within about…', options: ['1 ps', '1 ns', '1 µs', '1 s'], answer: 0, explanation: 'Beaurepaire and colleagues, 1996.' }
    ]);
  };
})();
