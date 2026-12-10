/* ==========================================================================
   RNLearn — Ultrafast Optics Part 1: What Is an Ultrashort Pulse? Femtoseconds, Bandwidth and the Time–Bandwidth Product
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
    { name: 'First lasers', color: '#b45309' },
    { name: 'Dye lasers', color: '#7c3aed' },
    { name: 'Solid-state revolution', color: '#15803d' },
    { name: 'Attosecond era', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1960', icon: '🔴', era: 0, sec: 2, title: 'The first laser', text: 'Theodore Maiman makes a ruby crystal lase at Hughes Research Laboratories.' },
    { year: '1964', icon: '🔒', era: 0, sec: 4, title: 'Mode-locking', text: 'Hargrove, Fork and Pollack lock the modes of a helium–neon laser, producing a regular train of short pulses.' },
    { year: '1966', icon: '⚡', era: 0, sec: 4, title: 'Picosecond pulses', text: 'Passive mode-locking of a neodymium-glass laser gives pulses of a few picoseconds.' },
    { year: '1981', icon: '🌈', era: 1, sec: 7, title: 'Below 100 femtoseconds', text: 'Fork, Greene and Shank’s colliding-pulse mode-locked dye laser produces 90 fs pulses.' },
    { year: '1985', icon: '📈', era: 1, sec: 8, title: 'Chirped pulse amplification', text: 'Donna Strickland and Gérard Mourou stretch, amplify and recompress pulses, opening the way to petawatt lasers.' },
    { year: '1987', icon: '🏁', era: 1, sec: 7, title: 'Six femtoseconds', text: 'Fork and colleagues compress dye-laser pulses to 6 fs, about three optical cycles.' },
    { year: '1991', icon: '💎', era: 2, sec: 10, title: 'Kerr-lens mode-locking', text: 'Spence, Kean and Sibbett’s self-mode-locked Ti:sapphire laser makes femtosecond pulses simple and reliable.' },
    { year: '1999', icon: '⚗️', era: 2, sec: 9, title: 'Femtochemistry Nobel', text: 'Ahmed Zewail receives the Nobel Prize in Chemistry for watching chemical reactions with femtosecond pulses.' },
    { year: '2001', icon: '✨', era: 3, sec: 7, title: 'Attosecond pulses', text: 'Trains and then single pulses shorter than a femtosecond are measured, made by high-harmonic generation.' },
    { year: '2005', icon: '🎼', era: 3, sec: 10, title: 'Frequency-comb Nobel', text: 'John Hall and Theodor Hänsch share the Nobel Prize in Physics for the optical frequency comb.' },
    { year: '2018', icon: '🏆', era: 3, sec: 8, title: 'CPA Nobel', text: 'Strickland and Mourou share the Nobel Prize in Physics for chirped pulse amplification, with Arthur Ashkin.' },
    { year: '2023', icon: '⏱️', era: 3, sec: 7, title: 'Attosecond Nobel', text: 'Pierre Agostini, Ferenc Krausz and Anne L’Huillier share the Nobel Prize in Physics for attosecond light pulses.' }
  ];
  FIG['fig-u1-timeline'] = function (figEl) {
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
     Figure: building a pulse from modes
     ----------------------------------------------------------------------- */
  FIG['fig-modes'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var N = 8, lock = 0;
    var controls = div('fig-controls', container);
    var sn = FIG.slider(controls, { id: 'u1-n', label: 'Number of frequencies', min: 1, max: 40, step: 1, value: N, onChange: function (z) { N = Math.round(z); draw(); } });
    choice(controls, 'Phases', ['Locked together', 'Random'], lock, function (i) { lock = i; draw(); });
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    var ph = []; (function () { var r = rngSeed(7); for (var k = 0; k < 60; k++) ph.push(2 * Math.PI * r()); })();
    function draw() {
      valText(sn, String(N));
      var c = C(), A = newSVG(svgWrap, container, 300, 'Intensity of the sum of evenly spaced frequencies'), W = A.W, svg = A.svg, fs = A.fs;
      var M = 1400, ts = [], I = [], mx = 0, mean = 0;
      for (var i = 0; i <= M; i++) { var t = -1.5 + 3 * i / M, re = 0, im = 0; for (var k = 0; k < N; k++) { var p = 2 * Math.PI * k * t + (lock ? ph[k] : 0); re += Math.cos(p); im += Math.sin(p); } var v = (re * re + im * im) / N; ts.push(t); I.push(v); mx = Math.max(mx, v); mean += v; }
      mean /= (M + 1);
      var top = Math.max(2, Math.ceil(mx * 1.1));
      var P = plotAxes(svg, c, fs, { L: 50, R: W - 16, T: 16, B: 248, xl: -1.5, xh: 1.5, yl: 0, yh: top, xticks: [-1, -0.5, 0, 0.5, 1], yticks: niceTicks(0, top, 4), xlab: 'Time (in units of one round trip)', ylab: 'Intensity ÷ N' });
      uoPath(svg, P, ts, I, lock ? OI[3] : OI[0], 1.6, null, 0);
      plotLine(svg, P, function () { return 1; }, -1.5, 1.5, 2, c.muted, 1, '4 4');
      out.innerHTML = N + ' frequenc' + (N === 1 ? 'y' : 'ies') + ', ' + (lock ? 'random' : 'locked') + ' phases: brightest moment <strong>' + fmt(mx, 1) + '</strong> times the average (dashed line).' + NOTE + (lock ? 'With random phases the waves add up to a noisy, flickering pattern that never stands far above the average. This is how a laser behaves when its modes run independently.' : 'When the phases are locked, all the waves crest together once per round trip, producing a pulse N times brighter than the average. Each pulse lasts about 1/N of the spacing between pulses: adding frequencies makes the pulse shorter. This is the principle of <em>mode-locking</em> (Part 3).') + '</span>';
    }
    draw();
    window.addEventListener('resize', draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: time-bandwidth product
     ----------------------------------------------------------------------- */
  FIG['fig-tbp'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var tau = 30, li = 1, shape = 0, LAM = [400, 800, 1030, 1550];
    var controls = div('fig-controls', container);
    var st = FIG.slider(controls, { id: 'u1-tau', label: 'Pulse duration (fs)', min: 4, max: 200, step: 1, value: tau, onChange: function (z) { tau = Math.round(z); draw(); } });
    choice(controls, 'Centre wavelength', ['400 nm', '800 nm', '1030 nm', '1550 nm'], li, function (i) { li = i; draw(); });
    choice(controls, 'Shape', ['Gaussian', 'sech²'], shape, function (i) { shape = i; draw(); });
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    function draw() {
      valText(st, tau + ' fs');
      var lam = LAM[li], w0 = uoW(lam), c = C(), narrow = (svgWrap.clientWidth || container.clientWidth || 700) < 560, H = narrow ? 540 : 290;
      var A = newSVG(svgWrap, container, H, 'A pulse in time and its spectrum in wavelength'), W = A.W, svg = A.svg, fs = A.fs;
      var tb = shape ? 0.315 : 0.441, dnu = tb / tau, dw = 2 * Math.PI * dnu, lo = uoL(w0 + 2.2 * dw), hi = uoL(Math.max(w0 - 2.2 * dw, w0 * 0.25));
      var R1 = narrow ? W - 16 : W / 2 - 10, B1 = narrow ? 240 : 248;
      var Tm = Math.max(3 * tau, 30);
      var P = plotAxes(svg, c, fs, { L: 44, R: R1, T: 16, B: B1, xl: -Tm, xh: Tm, yl: 0, yh: 1.1, xticks: niceTicks(-Tm, Tm, 5).filter(function (q) { return Math.abs(q) <= Tm; }), yticks: [0, 0.5, 1], xlab: 'Time (fs)', ylab: 'Intensity' });
      var ts = [], Is = []; for (var i = 0; i <= 400; i++) { var t = -Tm + 2 * Tm * i / 400, v = shape ? Math.pow(1 / Math.cosh(t / (tau / 1.7627)), 2) : Math.exp(-4 * Math.LN2 * t * t / (tau * tau)); ts.push(t); Is.push(v); }
      uoPath(svg, P, ts, Is, OI[0], 1.8, null, 0);
      var L2 = narrow ? 44 : W / 2 + 34, T2 = narrow ? B1 + 60 : 16, B2 = narrow ? H - 40 : 248, xl = Math.floor(lo / 10) * 10, xh = Math.ceil(hi / 10) * 10;
      var Q = plotAxes(svg, c, fs, { L: L2, R: W - 16, T: T2, B: B2, xl: xl, xh: xh, yl: 0, yh: 1.1, xticks: niceTicks(xl, xh, 4).filter(function (q) { return q >= xl && q <= xh; }), yticks: [], xlab: 'Wavelength (nm)', ylab: '' });
      txt(svg, L2, T2 - 4, 'Spectrum', { anchor: 'start', size: fs(10), fill: c.muted });
      var nb = 120, bw = (xh - xl) / nb;
      for (var j = 0; j < nb; j++) { var l = xl + (j + 0.5) * bw, w = uoW(l), x = (w - w0) / dw, s = shape ? Math.pow(1 / Math.cosh(x * 2 * 0.8814 / 1), 2) : Math.exp(-4 * Math.LN2 * x * x); el('rect', { x: Q.X(xl + j * bw), y: Q.Y(s), width: Math.max(0.5, Q.X(xl + (j + 1) * bw) - Q.X(xl + j * bw)), height: Q.Y(0) - Q.Y(s), fill: uoColor(l), 'fill-opacity': l >= 380 && l <= 780 ? 0.85 : 0.35 }, svg); }
      var dl = lam * lam * dnu / UO_C;
      out.innerHTML = 'A ' + tau + ' fs ' + (shape ? 'sech²' : 'Gaussian') + ' pulse needs a bandwidth of at least <strong>' + fmt(dnu * 1000, 1) + ' THz</strong>, about <strong>' + fmt(dl, dl < 10 ? 1 : 0) + ' nm</strong> of spectrum around ' + lam + ' nm. Time–bandwidth product: ' + tb + '.' + NOTE + 'Duration × bandwidth can never be smaller than a fixed number (0.441 for a Gaussian, 0.315 for sech²). A pulse that reaches this limit is called <em>transform-limited</em>. Halve the duration and you must double the spectrum: a 5 fs pulse at 800 nm spans almost 200 nm, from orange into the infrared. Colours outside the visible range are drawn faded.</span>';
    }
    draw();
    window.addEventListener('resize', draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: carrier, envelope and carrier-envelope phase
     ----------------------------------------------------------------------- */
  FIG['fig-carrier'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var tau = 10, cep = 0;
    var controls = div('fig-controls', container);
    var st = FIG.slider(controls, { id: 'u1-ct', label: 'Duration (fs)', min: 3, max: 40, step: 0.5, value: tau, onChange: function (z) { tau = z; draw(); } });
    var sp = FIG.slider(controls, { id: 'u1-cep', label: 'Carrier–envelope phase', min: 0, max: 360, step: 5, value: cep, onChange: function (z) { cep = z; draw(); } });
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    function draw() {
      valText(st, fmt(tau, 1) + ' fs'); valText(sp, cep + '°');
      var c = C(), A = newSVG(svgWrap, container, 290, 'Electric field of a pulse: the carrier wave under its envelope'), W = A.W, svg = A.svg, fs = A.fs;
      var Tm = Math.max(2 * tau, 12), T0 = 2.668, ph = cep * Math.PI / 180;
      var P = plotAxes(svg, c, fs, { L: 44, R: W - 16, T: 16, B: 248, xl: -Tm, xh: Tm, yl: -1.15, yh: 1.15, xticks: niceTicks(-Tm, Tm, 6).filter(function (q) { return Math.abs(q) <= Tm; }), yticks: [-1, 0, 1], xlab: 'Time (fs)', ylab: 'Electric field' });
      el('line', { x1: P.X(-Tm), y1: P.Y(0), x2: P.X(Tm), y2: P.Y(0), stroke: c.faint }, svg);
      var env = function (t) { return Math.exp(-2 * Math.LN2 * t * t / (tau * tau)); };
      plotLine(svg, P, env, -Tm, Tm, 300, c.muted, 1.2, '4 3'); plotLine(svg, P, function (t) { return -env(t); }, -Tm, Tm, 300, c.muted, 1.2, '4 3');
      plotLine(svg, P, function (t) { return env(t) * Math.cos(2 * Math.PI * t / T0 + ph); }, -Tm, Tm, 1200, OI[3], 1.8);
      [-tau / 2, tau / 2].forEach(function (x) { el('line', { x1: P.X(x), y1: 16, x2: P.X(x), y2: 248, stroke: OI[0], 'stroke-dasharray': '2 3' }, svg); });
      var cyc = tau / T0, peak = Math.abs(Math.cos(ph));
      out.innerHTML = 'A ' + fmt(tau, 1) + ' fs pulse at 800 nm contains about <strong>' + fmt(cyc, 1) + '</strong> optical cycles within its intensity FWHM (blue lines). Highest field reached: <strong>' + fmt(peak, 2) + '</strong> of the envelope peak.' + NOTE + 'The <em>envelope</em> (dashed) sets the duration; the <em>carrier</em> oscillates once every 2.67 fs at 800 nm. The carrier–envelope phase (CEP) is the offset between the carrier crest and the envelope peak. For long pulses it hardly matters, but for pulses of one or two cycles it changes the strongest field the pulse contains, which controls processes such as high-harmonic generation (Parts 9 and 11).</span>';
    }
    draw();
    window.addEventListener('resize', draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: ladder of timescales
     ----------------------------------------------------------------------- */
  FIG['fig-ladder'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var EV = [[-16.37, 'Shortest attosecond pulses (about 40 as)', 'Shortest attosecond pulses'], [-15.82, 'Electron circles the hydrogen atom (Bohr model, 152 as)', 'Electron orbit in hydrogen'], [-14.57, 'One optical cycle at 800 nm (2.7 fs)', 'One cycle at 800 nm'], [-14.1, 'Fastest molecular vibration, H₂ (8 fs)', 'H₂ vibration'],
      [-12.7, 'First step of vision: retinal changes shape (≈200 fs)', 'First step of vision'], [-12.48, 'Light crosses a human hair (≈330 fs)', 'Light crosses a hair'], [-12, 'One cycle of a 1 THz wave', '1 THz cycle'], [-11, 'Fastest transistor switching (≈10 ps)', 'Fast transistor switching'], [-9.4, 'One clock tick of a 2.5 GHz processor', '2.5 GHz clock tick'], [-6, 'High-speed photographic flash (≈1 µs)', 'High-speed flash'], [-2, 'One hummingbird wingbeat (≈10–20 ms)', 'Hummingbird wingbeat'], [-0.52, 'Blink of an eye (≈300 ms)', 'Blink of an eye']];
    var e = -14;
    var controls = div('fig-controls', container);
    var se = FIG.slider(controls, { id: 'u1-e', label: 'Time (powers of ten seconds)', min: -18, max: 0, step: 0.1, value: e, onChange: function (z) { e = z; draw(); } });
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    function unit(s) { var U = [['as', 1e-18], ['fs', 1e-15], ['ps', 1e-12], ['ns', 1e-9], ['µs', 1e-6], ['ms', 1e-3], ['s', 1]], r = U[0]; U.forEach(function (u) { if (s >= u[1] * 0.999) r = u; }); var v = s / r[1]; return fmt(v, v < 10 ? 1 : 0) + ' ' + r[0]; }
    function dist(m) { var U = [['nm', 1e-9], ['µm', 1e-6], ['mm', 1e-3], ['m', 1], ['km', 1e3]], r = U[0]; U.forEach(function (u) { if (m >= u[1] * 0.999) r = u; }); var v = m / r[1]; return (m < 1e-9 ? fmt(m / 1e-9, 2) + ' nm' : fmt(v, v < 10 ? 1 : 0) + ' ' + r[0]); }
    function draw() {
      var s = Math.pow(10, e); valText(se, unit(s));
      var c = C(), narrow = (svgWrap.clientWidth || container.clientWidth || 700) < 560, H = 60 + EV.length * (narrow ? 26 : 22);
      var A = newSVG(svgWrap, container, H, 'Ladder of timescales from attoseconds to seconds'), W = A.W, svg = A.svg, fs = A.fs;
      var L = 20, R = W - 20, X = function (v) { return L + (v + 18) / 18 * (R - L); };
      el('line', { x1: L, y1: 30, x2: R, y2: 30, stroke: c.ink2, 'stroke-width': 2 }, svg);
      [-18, -15, -12, -9, -6, -3, 0].forEach(function (k, i) { el('line', { x1: X(k), y1: 25, x2: X(k), y2: 35, stroke: c.ink2 }, svg); txt(svg, X(k), 18, ['1 as', '1 fs', '1 ps', '1 ns', '1 µs', '1 ms', '1 s'][i], { size: fs(9), fill: c.muted, anchor: i === 0 ? 'start' : i === 6 ? 'end' : 'middle' }); });
      el('rect', { x: X(-15), y: 26, width: X(-12) - X(-15), height: 8, fill: OI[3], 'fill-opacity': 0.35 }, svg);
      EV.forEach(function (q, i) { var y = 54 + i * (narrow ? 26 : 22), x = X(q[0]), lab = narrow ? q[2] : q[1], right = x + 9 + lab.length * fs(9) * 0.52 < W - 4; el('line', { x1: x, y1: 34, x2: x, y2: y - 4, stroke: c.faint, 'stroke-width': 0.6 }, svg); uoDot(svg, x, y - 4, Math.abs(q[0] - e) < 0.6 ? OI[3] : OI[0], 3.5);
        txt(svg, right ? x + 7 : x - 7, y, lab, { anchor: right ? 'start' : 'end', size: fs(9), fill: c.ink2 }); });
      el('line', { x1: X(e), y1: 22, x2: X(e), y2: H - 6, stroke: OI[3], 'stroke-width': 1.5 }, svg);
      out.innerHTML = 'In <strong>' + unit(s) + '</strong>, light travels <strong>' + dist(s * 2.998e8) + '</strong>.' + NOTE + 'A femtosecond is 10<sup>−15</sup> s: it is to one second as one second is to about 32 million years. Ultrafast optics works mainly in the shaded band between 1 fs and 1 ps, where atoms in molecules vibrate and chemical bonds form and break, and increasingly below 1 fs, where electrons move.</span>';
    }
    draw();
    window.addEventListener('resize', draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: energy, peak power and intensity
     ----------------------------------------------------------------------- */
  FIG['fig-power'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var le = -3, lt = Math.log10(30), ri = 0, ld = Math.log10(50), REP = [1e3, 1e6, 80e6];
    var controls = div('fig-controls', container);
    var s1 = FIG.slider(controls, { id: 'u1-pe', label: 'Pulse energy', min: -9, max: 1.5, step: 0.1, value: le, onChange: function (z) { le = z; draw(); } });
    var s2 = FIG.slider(controls, { id: 'u1-pt', label: 'Duration', min: 0.7, max: 3, step: 0.05, value: Math.round(lt / 0.05) * 0.05, onChange: function (z) { lt = z; draw(); } });
    var s3 = FIG.slider(controls, { id: 'u1-pd', label: 'Focal spot diameter', min: 0, max: 3, step: 0.05, value: Math.round(ld / 0.05) * 0.05, onChange: function (z) { ld = z; draw(); } });
    choice(controls, 'Repetition rate', ['1 kHz', '1 MHz', '80 MHz'], ri, function (i) { ri = i; draw(); });
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    function eu(v) { var U = [['nJ', 1e-9], ['µJ', 1e-6], ['mJ', 1e-3], ['J', 1]], r = U[0]; U.forEach(function (u) { if (v >= u[1] * 0.999) r = u; }); var x = v / r[1]; return fmt(x, x < 10 ? 1 : 0) + ' ' + r[0]; }
    function pu(v) { var U = [['W', 1], ['kW', 1e3], ['MW', 1e6], ['GW', 1e9], ['TW', 1e12], ['PW', 1e15]], r = U[0]; U.forEach(function (u) { if (v >= u[1] * 0.999) r = u; }); var x = v / r[1]; return fmt(x, x < 10 ? 1 : 0) + ' ' + r[0]; }
    function draw() {
      var E = Math.pow(10, le), T = Math.pow(10, lt) * 1e-15, D = Math.pow(10, ld) * 1e-6, f = REP[ri];
      valText(s1, eu(E)); valText(s2, fmt(Math.pow(10, lt), Math.pow(10, lt) < 10 ? 1 : 0) + ' fs'); valText(s3, fmt(D * 1e6, D * 1e6 < 10 ? 1 : 0) + ' µm');
      var Pp = 0.94 * E / T, Pa = E * f, I = 2 * Pp / (Math.PI * Math.pow(D / 2, 2)) / 1e4;
      var c = C(), A = newSVG(svgWrap, container, 170, 'Peak power compared with familiar powers on a logarithmic scale'), W = A.W, svg = A.svg, fs = A.fs;
      var L = 20, R = W - 20, X = function (v) { return L + (Math.log10(v) + 0) / 18 * (R - L); }, y = 70;
      el('line', { x1: L, y1: y, x2: R, y2: y, stroke: c.ink2, 'stroke-width': 2 }, svg);
      [0, 3, 6, 9, 12, 15, 18].forEach(function (k, i) { el('line', { x1: X(Math.pow(10, k)), y1: y - 5, x2: X(Math.pow(10, k)), y2: y + 5, stroke: c.ink2 }, svg); txt(svg, X(Math.pow(10, k)), y + 18, ['1 W', '1 kW', '1 MW', '1 GW', '1 TW', '1 PW', '1 EW'][i], { size: fs(9), fill: c.muted, anchor: i === 0 ? 'start' : i === 6 ? 'end' : 'middle' }); });
      var M = [[100, 'light bulb'], [2e9, 'large power station'], [3.4e12, 'world electricity (average)'], [1.7e17, 'sunlight on Earth']];
      M.forEach(function (m, i) { var x = X(m[0]), yy = y + 36 + (i % 2) * 16; el('line', { x1: x, y1: y + 6, x2: x, y2: yy - 10, stroke: c.faint }, svg); txt(svg, Math.min(Math.max(x, 60), W - 60), yy, m[1], { size: fs(9), fill: c.ink2 }); });
      uoDot(svg, X(Math.max(1, Math.min(1e18, Pp))), y, OI[3], 7); txt(svg, Math.min(Math.max(X(Math.max(1, Pp)), 70), W - 70), y - 14, 'peak power ' + pu(Pp), { size: fs(10), fill: OI[3], weight: 700 });
      out.innerHTML = 'Average power <strong>' + pu(Pa) + '</strong> · peak power <strong>' + pu(Pp) + '</strong> · peak intensity at focus <strong>' + uoSci(I, 1) + ' W/cm²</strong>.' + (Pa > 1000 ? ' (An average power this high would need a very special laser.)' : '') + NOTE + 'Squeezing a modest energy into a few femtoseconds makes the power during the pulse enormous: 1 mJ in 30 fs is about 30 GW, though the average power at 1 kHz is just 1 W. Above about 10<sup>14</sup> W/cm² the laser field rivals the field that holds electrons in atoms (Part 11). Peak power here assumes a Gaussian pulse (0.94 × energy ÷ FWHM).</span>';
    }
    draw();
    window.addEventListener('resize', draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-u1'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'How long is one femtosecond?', options: ['10⁻⁹ s', '10⁻¹² s', '10⁻¹⁵ s', '10⁻¹⁸ s'], answer: 2, explanation: 'One millionth of a billionth of a second.' },
      { question: 'How far does light travel in one femtosecond?', options: ['0.3 nm', '0.3 µm', '0.3 mm', '30 cm'], answer: 1, explanation: 'About a third of a micrometre, less than the width of a bacterium.' },
      { question: 'How long is one optical cycle of 800 nm light?', options: ['0.27 fs', '2.7 fs', '27 fs', '270 fs'], answer: 1, explanation: 'Period = wavelength ÷ c = 800 nm ÷ 300 nm/fs ≈ 2.67 fs.' },
      { question: 'To make a pulse shorter, you need…', options: ['A narrower spectrum', 'A broader spectrum', 'A longer wavelength only', 'More pulse energy'], answer: 1, explanation: 'Duration × bandwidth has a lower limit.' },
      { question: 'The time–bandwidth product of a transform-limited Gaussian pulse is about…', options: ['0.1', '0.315', '0.441', '1'], answer: 2, explanation: 'For sech² pulses it is 0.315.' },
      { question: 'A pulse whose duration is the shortest allowed by its spectrum is called…', options: ['Chirped', 'Transform-limited', 'Mode-locked', 'Coherent'], answer: 1, explanation: 'All its frequencies arrive at the same time.' },
      { question: 'What happens when many evenly spaced frequencies are added with locked phases?', options: ['They cancel out', 'They produce a regular train of short, bright pulses', 'They produce white noise', 'Nothing changes'], answer: 1, explanation: 'This is mode-locking.' },
      { question: 'A 1 mJ, 30 fs pulse has a peak power of roughly…', options: ['30 W', '30 kW', '30 MW', '30 GW'], answer: 3, explanation: '0.94 × 10⁻³ J ÷ 3 × 10⁻¹⁴ s ≈ 3 × 10¹⁰ W.' },
      { question: 'The carrier–envelope phase matters most for…', options: ['Nanosecond pulses', 'Pulses of only a few optical cycles', 'Continuous lasers', 'Radio waves'], answer: 1, explanation: 'Then the peak field depends on where the carrier crest falls.' },
      { question: 'Which laser made femtosecond pulses routine from 1991?', options: ['Helium–neon', 'Ruby', 'Kerr-lens mode-locked Ti:sapphire', 'Carbon dioxide'], answer: 2, explanation: 'Reported by Spence, Kean and Sibbett.' }
    ]);
  };
})();
