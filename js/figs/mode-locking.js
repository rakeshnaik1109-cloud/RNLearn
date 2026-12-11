/* ==========================================================================
   RNLearn — Ultrafast Optics Part 3: Mode-Locking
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
    { name: 'Gas and solid lasers', color: '#b45309' },
    { name: 'Dye lasers', color: '#7c3aed' },
    { name: 'Solid-state and fibre', color: '#15803d' }
  ];
  var EVENTS = [
    { year: '1964', icon: '🔒', era: 0, sec: 5, title: 'Active mode-locking', text: 'Hargrove, Fork and Pollack lock the modes of a helium–neon laser with a modulator driven at the round-trip frequency.' },
    { year: '1965', icon: '💥', era: 0, sec: 6, title: 'Passive mode-locking', text: 'Mocker and Collins see a Q-switched ruby laser break into short pulses when its dye switch also locks the modes.' },
    { year: '1966', icon: '⚡', era: 0, sec: 6, title: 'Picoseconds from glass', text: 'DeMaria, Stetser and Heynau mode-lock a neodymium-glass laser with a saturable dye, giving picosecond pulses.' },
    { year: '1972', icon: '🌈', era: 1, sec: 6, title: 'Continuous mode-locked dye laser', text: 'Ippen, Shank and Dienes produce a continuous train of picosecond pulses from a dye laser.' },
    { year: '1981', icon: '💫', era: 1, sec: 6, title: 'Colliding pulses', text: 'Fork, Greene and Shank’s colliding-pulse dye laser breaks 100 fs.' },
    { year: '1986', icon: '💎', era: 2, sec: 9, title: 'Titanium–sapphire', text: 'Peter Moulton publishes the properties of the Ti:sapphire laser, with gain from about 650 to 1100 nm.' },
    { year: '1991', icon: '🔍', era: 2, sec: 7, title: 'Kerr-lens mode-locking', text: 'Spence, Kean and Sibbett report 60 fs pulses from a Ti:sapphire laser that mode-locks itself.' },
    { year: '1993', icon: '🧵', era: 2, sec: 8, title: 'Femtosecond fibre lasers', text: 'Tamura, Ippen, Haus and Nelson’s stretched-pulse fibre ring laser gives 77 fs pulses.' },
    { year: '1996', icon: '🪞', era: 2, sec: 8, title: 'SESAMs', text: 'Ursula Keller’s group reviews semiconductor saturable absorber mirrors, which start and stabilise mode-locking in many solid-state lasers.' }
  ];
  FIG['fig-u3-timeline'] = function (figEl) {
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
     Figure: cavity modes under the gain curve
     ----------------------------------------------------------------------- */
  FIG['fig-cavity'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var L = 1.5, bwl = 1.5;
    var controls = div('fig-controls', container);
    var s1 = FIG.slider(controls, { id: 'u3-l', label: 'Cavity length (m)', min: 0.1, max: 5, step: 0.05, value: L, onChange: function (z) { L = z; draw(); } });
    var s2 = FIG.slider(controls, { id: 'u3-bw', label: 'Gain bandwidth', min: -1, max: 2.5, step: 0.05, value: bwl, onChange: function (z) { bwl = z; draw(); } });
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    function draw() {
      var bw = Math.pow(10, bwl), c = C(), f = 299.792458 / (2 * L), dnu = 299792.458 * bw / (800 * 800), tau = 0.315 / dnu * 1e3;
      var n = dnu * 1e6 / f; /* dnu in THz, f in MHz -> number of modes */
      valText(s1, fmt(L, 2) + ' m'); valText(s2, (bw < 1 ? fmt(bw, 2) : fmt(bw, bw < 10 ? 1 : 0)) + ' nm');
      var A = newSVG(svgWrap, container, 250, 'Longitudinal modes of a laser cavity under its gain curve'), W = A.W, svg = A.svg, fs = A.fs;
      var P = plotAxes(svg, c, fs, { L: 30, R: W - 16, T: 26, B: 206, xl: -1, xh: 1, yl: 0, yh: 1.1, xticks: [], yticks: [], xlab: 'Frequency (modes drawn up to 120; spacing c/2L)', ylab: '' });
      plotLine(svg, P, function (x) { return Math.exp(-4 * Math.LN2 * x * x / 0.36); }, -1, 1, 200, OI[2], 2);
      var shown = Math.min(120, Math.max(1, Math.round(n * 2.2))), sp = 2 / shown;
      for (var k = 0; k < shown; k++) { var x = -1 + (k + 0.5) * sp, h = Math.exp(-4 * Math.LN2 * x * x / 0.36); el('line', { x1: P.X(x), y1: P.Y(0), x2: P.X(x), y2: P.Y(h), stroke: OI[3], 'stroke-width': Math.max(0.6, Math.min(3, 300 / shown / 3)) }, svg); }
      txt(svg, W - 20, 20, n > 120 ? 'only a sample of the modes is drawn' : '', { anchor: 'end', size: fs(9), fill: c.muted });
      out.innerHTML = 'Mode spacing (repetition rate) <strong>' + fmt(f, f < 100 ? 1 : 0) + ' MHz</strong>; a gain bandwidth of ' + (bw < 1 ? fmt(bw, 2) : fmt(bw, 0)) + ' nm at 800 nm holds about <strong>' + uoSci(n, 1) + '</strong> modes; locked together they could make pulses as short as <strong>' + (tau > 1000 ? fmt(tau / 1000, 1) + ' ps' : fmt(tau, 1) + ' fs') + '</strong>, one every ' + fmt(1000 / f, 2) + ' ns.' + NOTE + 'A cavity of length L supports only frequencies that fit a whole number of half-wavelengths, spaced by c/2L. The gain medium (green) decides how many of them can lase. The pulse duration is set by the bandwidth, the time between pulses by the cavity length. Ti:sapphire can support around a million modes.</span>';
    }
    draw();
    window.addEventListener('resize', draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: a pulse forms from noise
     ----------------------------------------------------------------------- */
  FIG['fig-ml-sim'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var rt = 30, q0 = 0.3, cache = null;
    var controls = div('fig-controls', container);
    var s1 = FIG.slider(controls, { id: 'u3-rt', label: 'Round trips', min: 0, max: 600, step: 1, value: rt, onChange: function (z) { rt = Math.round(z); draw(); } });
    var s2 = FIG.slider(controls, { id: 'u3-q', label: 'Absorber modulation depth', min: 0, max: 0.5, step: 0.05, value: q0, onChange: function (z) { q0 = z; cache = null; draw(); } });
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    var N = 512;
    function run() {
      var r = rngSeed(3), re = [], im = [], snaps = [], w = [];
      for (var i = 0; i < N; i++) { re.push(1e-3 * rnorm(r)); im.push(1e-3 * rnorm(r)); w.push(2 * Math.PI * (i < N / 2 ? i : i - N)); }
      snaps.push(re.map(function (x, i) { return x * x + im[i] * im[i]; }));
      for (var k = 1; k <= 600; k++) {
        var E = 0; for (i = 0; i < N; i++) E += re[i] * re[i] + im[i] * im[i]; E /= N;
        var g = 1 / (1 + E);
        uoFFT(re, im, false); for (i = 0; i < N; i++) { var m = Math.exp((g / 2) / (1 + Math.pow(w[i] / (2 * Math.PI * 60), 2))); re[i] *= m; im[i] *= m; } uoFFT(re, im, true);
        for (i = 0; i < N; i++) { var I = re[i] * re[i] + im[i] * im[i], s = Math.exp(-(q0 / 2) / (1 + I) - 0.1); re[i] *= s; im[i] *= s; }
        snaps.push(re.map(function (x, i) { return x * x + im[i] * im[i]; }));
      }
      return snaps;
    }
    function draw() {
      if (!cache) cache = run();
      valText(s1, String(rt)); valText(s2, fmt(q0, 2));
      var I = cache[rt], mx = Math.max.apply(null, I), mean = I.reduce(function (a, b) { return a + b; }, 0) / N, c = C();
      var A = newSVG(svgWrap, container, 270, 'Intensity within one cavity round trip after a chosen number of passes'), W = A.W, svg = A.svg, fs = A.fs;
      var P = plotAxes(svg, c, fs, { L: 44, R: W - 16, T: 16, B: 228, xl: 0, xh: 1, yl: 0, yh: 1.08, xticks: [0, 0.25, 0.5, 0.75, 1], yticks: [0, 0.5, 1], xlab: 'Time within one round trip', ylab: 'Intensity (normalised)' });
      var ts = [], v = []; for (var i = 0; i < N; i++) { ts.push(i / N); v.push(I[i] / mx); }
      uoPath(svg, P, ts, v, OI[0], 1.5, null, 0);
      var cnt = 0; for (i = 1; i < N - 1; i++) if (v[i] > 0.3 && v[i] >= v[i - 1] && v[i] > v[i + 1]) cnt++;
      out.innerHTML = 'After <strong>' + rt + '</strong> round trips: peak ÷ average intensity <strong>' + fmt(mx / mean, 1) + '</strong>, ' + cnt + ' peak' + (cnt === 1 ? '' : 's') + ' above 30% of the highest.' + NOTE + (q0 === 0 ? 'With no saturable absorber, nothing favours peaks over valleys: the light stays noisy, smoothed only by the finite gain bandwidth. The laser runs continuously.' : 'The laser starts from random noise. The saturable absorber removes a larger fraction of weak light than of strong light, so the strongest spike grows fastest; saturating gain then starves its rivals. After a few hundred round trips one short pulse circulates, emerging once per round trip. The finite gain bandwidth stops it getting shorter. Set the absorber to zero to compare.') + '</span>';
    }
    draw();
    window.addEventListener('resize', draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: saturable absorber shapes a pulse
     ----------------------------------------------------------------------- */
  FIG['fig-sa'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var dR = 0.3, ps = 2;
    var controls = div('fig-controls', container);
    var s1 = FIG.slider(controls, { id: 'u3-dr', label: 'Modulation depth', min: 0.05, max: 0.8, step: 0.05, value: dR, onChange: function (z) { dR = z; draw(); } });
    var s2 = FIG.slider(controls, { id: 'u3-ps', label: 'Pulse peak ÷ saturation intensity', min: 0.2, max: 20, step: 0.2, value: ps, onChange: function (z) { ps = z; draw(); } });
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    function T(I) { return 1 - dR / (1 + I); }
    function draw() {
      valText(s1, fmt(100 * dR, 0) + '%'); valText(s2, fmt(ps, 1));
      var c = C(), narrow = (svgWrap.clientWidth || container.clientWidth || 700) < 560, H = narrow ? 520 : 270;
      var A = newSVG(svgWrap, container, H, 'Transmission of a saturable absorber against intensity, and its effect on a pulse'), W = A.W, svg = A.svg, fs = A.fs;
      var R1 = narrow ? W - 16 : W / 2 - 14, B1 = narrow ? 228 : 228;
      var P = plotAxes(svg, c, fs, { L: 48, R: R1, T: 16, B: B1, xl: 0.01, xh: 100, yl: 0, yh: 1.05, logx: true, xticks: [0.1, 1, 10, 100], yticks: [0, 0.5, 1], xlab: 'Intensity ÷ saturation intensity', ylab: 'Transmission' });
      plotLine(svg, P, T, 0.01, 100, 200, OI[0], 2.2, null, true);
      uoDot(svg, P.X(ps), P.Y(T(ps)), OI[3]);
      var L2 = narrow ? 48 : W / 2 + 30, T2 = narrow ? 290 : 16, B2 = narrow ? H - 40 : 228;
      var Q = plotAxes(svg, c, fs, { L: L2, R: W - 16, T: T2, B: B2, xl: -3, xh: 3, yl: 0, yh: 1.05, xticks: [-2, 0, 2], yticks: [0, 0.5, 1], xlab: 'Time (pulse widths)', ylab: '' });
      txt(svg, L2, T2 - 4, 'Pulse before and after (each normalised)', { anchor: 'start', size: fs(9), fill: c.muted });
      var ts = [], a = [], b = [], mb = 0; for (var i = 0; i <= 300; i++) { var t = -3 + 6 * i / 300, I = Math.exp(-4 * Math.LN2 * t * t / 1); ts.push(t); a.push(I); var o = I * T(ps * I); b.push(o); mb = Math.max(mb, o); }
      uoPath(svg, Q, ts, a, c.muted, 1.4, '4 3'); uoPath(svg, Q, ts, b.map(function (v) { return v / mb; }), OI[3], 2);
      var w0 = uoFWHM(ts, a), w1 = uoFWHM(ts, b);
      out.innerHTML = 'At the pulse peak the absorber transmits <strong>' + fmt(100 * T(ps), 0) + '%</strong>; in the weak wings, ' + fmt(100 * (1 - dR), 0) + '%. One pass shortens the pulse by <strong>' + fmt(100 * (1 - w1 / w0), 1) + '%</strong>.' + NOTE + 'A saturable absorber becomes more transparent as the light grows brighter, because the absorbing atoms or electrons are all excited and can absorb no more. It trims the weak leading and trailing edges of a pulse more than its peak. The effect per pass is small, but it acts on every one of thousands of round trips. A good absorber saturates easily, so the circulating pulse should be several times the saturation intensity.</span>';
    }
    draw();
    window.addEventListener('resize', draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: pulse train and frequency comb
     ----------------------------------------------------------------------- */
  FIG['fig-train'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Tr = 10, tau = 1;
    var controls = div('fig-controls', container);
    var s1 = FIG.slider(controls, { id: 'u3-tr', label: 'Time between pulses', min: 4, max: 20, step: 1, value: Tr, onChange: function (z) { Tr = z; draw(); } });
    var s2 = FIG.slider(controls, { id: 'u3-tt', label: 'Pulse duration', min: 0.4, max: 3, step: 0.1, value: tau, onChange: function (z) { tau = z; draw(); } });
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    function draw() {
      valText(s1, Tr + ' units'); valText(s2, fmt(tau, 1) + ' units');
      var c = C(), narrow = (svgWrap.clientWidth || container.clientWidth || 700) < 560, H = narrow ? 470 : 240;
      var A = newSVG(svgWrap, container, H, 'A train of pulses in time and the comb of frequencies it contains'), W = A.W, svg = A.svg, fs = A.fs;
      var R1 = narrow ? W - 16 : W / 2 - 14, B1 = 200;
      var P = plotAxes(svg, c, fs, { L: 24, R: R1, T: 26, B: B1, xl: 0, xh: 50, yl: 0, yh: 1.1, xticks: [0, 10, 20, 30, 40, 50], yticks: [], xlab: 'Time', ylab: '' });
      txt(svg, 24, 18, 'In time: a pulse train', { anchor: 'start', size: fs(10), fill: c.muted });
      plotLine(svg, P, function (t) { var s = 0; for (var k = -1; k < 8; k++) s += Math.exp(-4 * Math.LN2 * Math.pow(t - 3 - k * Tr, 2) / (tau * tau)); return s; }, 0, 50, 900, OI[0], 1.8);
      var L2 = narrow ? 24 : W / 2 + 20, T2 = narrow ? B1 + 70 : 26, B2 = narrow ? H - 40 : 200;
      var Q = plotAxes(svg, c, fs, { L: L2, R: W - 16, T: T2, B: B2, xl: -2.5, xh: 2.5, yl: 0, yh: 1.1, xticks: [-2, -1, 0, 1, 2], yticks: [], xlab: 'Frequency offset', ylab: '' });
      txt(svg, L2, T2 - 8, 'In frequency: a comb', { anchor: 'start', size: fs(10), fill: c.muted });
      var df = 1 / Tr, env = function (f) { return Math.exp(-Math.PI * Math.PI * tau * tau * f * f / Math.LN2); };
      plotLine(svg, Q, env, -2.5, 2.5, 200, c.muted, 1, '4 3');
      for (var k = -Math.floor(2.5 / df); k <= Math.floor(2.5 / df); k++) { var f = k * df; el('line', { x1: Q.X(f), y1: Q.Y(0), x2: Q.X(f), y2: Q.Y(env(f)), stroke: OI[3], 'stroke-width': 1.6 }, svg); }
      out.innerHTML = 'Pulses every ' + Tr + ' time units give comb lines every <strong>' + fmt(1 / Tr, 3) + '</strong> frequency units; ' + fmt(tau, 1) + '-unit pulses give a comb about <strong>' + fmt(0.441 / tau, 2) + '</strong> units wide (FWHM).' + NOTE + 'A regular train of identical pulses contains only discrete, evenly spaced frequencies: the laser’s locked modes. Spacing the pulses further apart packs the lines closer; shortening the pulses spreads the comb wider. This is the optical frequency comb of Part 9, where the exact positions of the lines become a precision ruler.</span>';
    }
    draw();
    window.addEventListener('resize', draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-u3'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'What sets the spacing of a laser’s longitudinal modes?', options: ['The gain medium', 'The cavity length: c/2L for a linear cavity', 'The pump power', 'The output coupler reflectivity'], answer: 1, explanation: 'This is also the pulse repetition rate.' },
      { question: 'What limits how short a mode-locked pulse can be?', options: ['The cavity length', 'The gain bandwidth (how many modes can lase)', 'The pump wavelength', 'The beam diameter'], answer: 1, explanation: 'More bandwidth, more modes, shorter pulses.' },
      { question: 'A 1.5 m linear cavity gives a repetition rate of about…', options: ['10 MHz', '100 MHz', '1 GHz', '10 GHz'], answer: 1, explanation: 'c/2L = 3×10⁸/3 = 100 MHz.' },
      { question: 'In active mode-locking, the loss is modulated…', options: ['Randomly', 'At the round-trip frequency by an external modulator', 'By the pulse itself', 'Once per second'], answer: 1, explanation: 'Hargrove, Fork and Pollack, 1964.' },
      { question: 'A saturable absorber transmits…', options: ['Weak light better', 'Intense light better', 'All light equally', 'Only one wavelength'], answer: 1, explanation: 'It trims the weak wings of a pulse.' },
      { question: 'Kerr-lens mode-locking works because…', options: ['The crystal absorbs weak light', 'Intense light focuses itself, which the cavity can be set up to favour', 'A modulator is used', 'The mirrors are curved'], answer: 1, explanation: 'n = n₀ + n₂I makes the crystal a lens for intense pulses.' },
      { question: 'Which crystal is the classic femtosecond laser medium?', options: ['Ruby', 'Nd:YAG', 'Ti:sapphire', 'Quartz'], answer: 2, explanation: 'Its gain spans about 650–1100 nm.' },
      { question: 'What is a SESAM?', options: ['A pulse compressor', 'A semiconductor saturable absorber mirror', 'A frequency doubler', 'A detector'], answer: 1, explanation: 'Widely used to start and stabilise mode-locking.' },
      { question: 'In frequency, a mode-locked pulse train is…', options: ['A continuous spectrum', 'A comb of evenly spaced lines', 'A single line', 'White noise'], answer: 1, explanation: 'The basis of optical frequency combs.' },
      { question: 'Why are fibre lasers popular for ultrafast work?', options: ['They need no pump', 'They are compact, robust and efficient, with light confined in the fibre', 'They give the shortest pulses of all', 'They work only at 800 nm'], answer: 1, explanation: 'Yb- and Er-doped fibre lasers are widely used.' }
    ]);
  };
})();
