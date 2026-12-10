/* ==========================================================================
   RNLearn — Ultrafast Optics Part 6: Nonlinear Optics I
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
    { name: 'Birth of nonlinear optics', color: '#b45309' },
    { name: 'New crystals', color: '#7c3aed' },
    { name: 'Ultrafast parametric sources', color: '#15803d' }
  ];
  var EVENTS = [
    { year: '1961', icon: '🔵', era: 0, sec: 4, title: 'Second harmonic', text: 'Peter Franken and colleagues focus a ruby laser into quartz and detect a faint trace of ultraviolet light at half the wavelength.' },
    { year: '1962', icon: '📐', era: 0, sec: 5, title: 'Phase matching', text: 'Giordmaine, and Maker and colleagues, independently use crystal birefringence to keep fundamental and harmonic in step, boosting conversion enormously.' },
    { year: '1962', icon: '📘', era: 0, sec: 3, title: 'The theory', text: 'Armstrong, Bloembergen, Ducuing and Pershan publish the theory of interactions between light waves in a nonlinear medium.' },
    { year: '1965', icon: '🎛️', era: 0, sec: 9, title: 'Optical parametric oscillator', text: 'Giordmaine and Miller build the first tunable optical parametric oscillator, in lithium niobate.' },
    { year: '1981', icon: '🏆', era: 1, sec: 3, title: 'Nobel Prize', text: 'Nicolaas Bloembergen shares the Nobel Prize in Physics for laser spectroscopy and nonlinear optics.' },
    { year: '1987', icon: '💠', era: 1, sec: 6, title: 'BBO characterised', text: 'Eimerl and colleagues publish the optical properties of beta-barium borate, which becomes the workhorse crystal of ultrafast labs.' },
    { year: '1992', icon: '🧱', era: 1, sec: 10, title: 'Quasi-phase matching', text: 'Fejer and colleagues analyse quasi-phase-matched frequency conversion in periodically poled crystals.' },
    { year: '1992', icon: '📈', era: 2, sec: 9, title: 'OPCPA', text: 'Dubietis, Jonušauskas and Piskarskas amplify chirped pulses by parametric amplification.' },
    { year: '1997', icon: '🌈', era: 2, sec: 9, title: 'Noncollinear OPA', text: 'Riedle’s group produces sub-20 fs pulses tunable across the visible from a noncollinear parametric amplifier.' }
  ];
  FIG['fig-u6-timeline'] = function (figEl) {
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

  function bboO(l) { return Math.sqrt(2.7359 + 0.01878 / (l * l - 0.01822) - 0.01354 * l * l); }
  function bboE(l) { return Math.sqrt(2.3753 + 0.01224 / (l * l - 0.01667) - 0.01516 * l * l); }
  function bboEff(l, th) { return 1 / Math.sqrt(Math.cos(th) * Math.cos(th) / Math.pow(bboO(l), 2) + Math.sin(th) * Math.sin(th) / Math.pow(bboE(l), 2)); }
  function bboTheta(l) { var lo = 0.1, hi = 1.5; for (var i = 0; i < 60; i++) { var m = (lo + hi) / 2; if (bboEff(l / 2, m) > bboO(l)) lo = m; else hi = m; } return (lo + hi) / 2; }
  function sinc2(x) { return Math.abs(x) < 1e-9 ? 1 : Math.pow(Math.sin(x) / x, 2); }

  /* -----------------------------------------------------------------------
     Figure: nonlinear response
     ----------------------------------------------------------------------- */
  FIG['fig-nonlin'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Ef = 0.3;
    var controls = div('fig-controls', container);
    var se = FIG.slider(controls, { id: 'u6-e', label: 'Light field strength', min: 0, max: 1, step: 0.02, value: Ef, onChange: function (z) { Ef = z; draw(); } });
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    var chi2 = 0.6;
    function draw() {
      valText(se, fmt(Ef, 2));
      var c = C(), narrow = (svgWrap.clientWidth || container.clientWidth || 700) < 560, H = narrow ? 500 : 260;
      var A = newSVG(svgWrap, container, H, 'Response of a nonlinear material to a light wave, and the frequencies it contains'), W = A.W, svg = A.svg, fs = A.fs;
      var R1 = narrow ? W - 16 : W * 0.62;
      var P = plotAxes(svg, c, fs, { L: 44, R: R1, T: 16, B: 220, xl: 0, xh: 3, yl: -1.4, yh: 1.4, xticks: [0, 1, 2, 3], yticks: [-1, 0, 1], xlab: 'Time (optical cycles)', ylab: '' });
      el('line', { x1: P.X(0), y1: P.Y(0), x2: P.X(3), y2: P.Y(0), stroke: c.faint }, svg);
      plotLine(svg, P, function (t) { return Ef * Math.cos(2 * Math.PI * t); }, 0, 3, 300, c.muted, 1.4, '4 3');
      plotLine(svg, P, function (t) { var e = Ef * Math.cos(2 * Math.PI * t); return e + chi2 * e * e; }, 0, 3, 300, OI[3], 2.2);
      legend(svg, c, fs, W, 'dashed: light field E    red: polarisation P = E + χ⁽²⁾E²', 'dashed E · red P');
      var a0 = chi2 * Ef * Ef / 2, a1 = Ef, a2 = chi2 * Ef * Ef / 2, mx = Math.max(0.05, a1);
      var L2 = narrow ? 44 : R1 + 50, T2 = narrow ? 280 : 30, B2 = narrow ? H - 40 : 220;
      var Q = plotAxes(svg, c, fs, { L: L2, R: W - 16, T: T2, B: B2, xl: -0.5, xh: 2.5, yl: 0, yh: 1.1, xticks: [0, 1, 2], xfmt: function (q) { return ['0', 'ω', '2ω'][q]; }, yticks: [], xlab: 'Frequency', ylab: '' });
      [[0, a0, c.muted], [1, a1, OI[0]], [2, a2, OI[3]]].forEach(function (q) { var x = Q.X(q[0]), h = q[1] / mx; el('rect', { x: x - 12, y: Q.Y(Math.min(1.05, h)), width: 24, height: Q.Y(0) - Q.Y(Math.min(1.05, h)), fill: q[2], 'fill-opacity': 0.8 }, svg); });
      out.innerHTML = 'The second-harmonic part of the response is <strong>' + fmt(100 * a2 / Math.max(a1, 1e-9), 1) + '%</strong> of the part at the original frequency, and grows in proportion to the field.' + NOTE + 'In weak light, electrons in a crystal follow the field faithfully. In strong light, the response becomes lopsided: in a crystal without a centre of symmetry, the electrons move further one way than the other. A lopsided wave contains new frequencies: a steady offset (optical rectification) and twice the original frequency (the second harmonic). The effect is exaggerated here; in real crystals it needs the intense fields of a focused laser pulse.</span>';
    }
    draw();
    window.addEventListener('resize', draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: phase matching
     ----------------------------------------------------------------------- */
  FIG['fig-phasematch'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var dth = 0, L = 2;
    var controls = div('fig-controls', container);
    var s1 = FIG.slider(controls, { id: 'u6-th', label: 'Crystal angle error (degrees)', min: -1, max: 1, step: 0.01, value: dth, onChange: function (z) { dth = z; draw(); } });
    var s2 = FIG.slider(controls, { id: 'u6-l', label: 'Crystal length (mm)', min: 0.1, max: 5, step: 0.1, value: L, onChange: function (z) { L = z; draw(); } });
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    var th0 = bboTheta(0.8);
    function dk(th) { return 2 * Math.PI * 2 / 0.8 * (bboO(0.8) - bboEff(0.4, th)) * 1000; } /* rad/mm */
    function draw() {
      valText(s1, (dth > 0 ? '+' : '') + fmt(dth, 2) + '°'); valText(s2, fmt(L, 1) + ' mm');
      var k = dk(th0 + dth * Math.PI / 180), c = C(), Lc = Math.abs(k) > 1e-6 ? Math.PI / Math.abs(k) : Infinity;
      var A = newSVG(svgWrap, container, 270, 'Second-harmonic power growing along a BBO crystal'), W = A.W, svg = A.svg, fs = A.fs;
      var P = plotAxes(svg, c, fs, { L: 50, R: W - 16, T: 26, B: 228, xl: 0, xh: 5, yl: 0, yh: 1.05, xticks: [0, 1, 2, 3, 4, 5], yticks: [0, 0.5, 1], xlab: 'Distance into the crystal (mm)', ylab: 'SH power (5 mm, perfect = 1)' });
      plotLine(svg, P, function (z) { return z * z / 25; }, 0, 5, 200, c.muted, 1.2, '4 3');
      plotLine(svg, P, function (z) { return z * z * sinc2(k * z / 2) / 25; }, 0, 5, 600, OI[3], 2.2);
      el('line', { x1: P.X(L), y1: 26, x2: P.X(L), y2: 228, stroke: OI[0], 'stroke-dasharray': '3 3' }, svg);
      var eff = sinc2(k * L / 2);
      legend(svg, c, fs, W, 'dashed: perfectly phase-matched    red: with the chosen angle error    blue: end of the crystal', 'dashed perfect · red actual');
      out.innerHTML = 'Phase mismatch Δk = <strong>' + fmt(Math.abs(k), 2) + ' rad/mm</strong>' + (isFinite(Lc) ? ', coherence length ' + (Lc < 1 ? fmt(Lc * 1000, 0) + ' µm' : fmt(Lc, 2) + ' mm') : '') + '. At the end of the ' + fmt(L, 1) + ' mm crystal you get <strong>' + fmt(100 * eff, 1) + '%</strong> of the phase-matched output.' + NOTE + 'Because of dispersion, the fundamental and its harmonic travel at different speeds, so harmonic light made in different parts of the crystal soon gets out of step and interferes destructively: the power rises and falls every coherence length. In a birefringent crystal such as BBO, choosing the angle between the beam and the crystal axis (29.2° for 800 nm) makes both waves see the same refractive index. A tiny angle error is enough to spoil a long crystal.</span>';
    }
    draw();
    window.addEventListener('resize', draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: crystal thickness and bandwidth
     ----------------------------------------------------------------------- */
  FIG['fig-acceptance'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lt = 2, tau = 20;
    var controls = div('fig-controls', container);
    var s1 = FIG.slider(controls, { id: 'u6-at', label: 'BBO thickness', min: 1, max: 3.3, step: 0.05, value: lt, onChange: function (z) { lt = z; draw(); } });
    var s2 = FIG.slider(controls, { id: 'u6-ap', label: 'Pulse duration (fs)', min: 8, max: 200, step: 1, value: tau, onChange: function (z) { tau = Math.round(z); draw(); } });
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    var th0 = bboTheta(0.8);
    function draw() {
      var Lum = Math.pow(10, lt); valText(s1, Lum < 1000 ? fmt(Lum, 0) + ' µm' : fmt(Lum / 1000, 2) + ' mm'); valText(s2, tau + ' fs');
      var c = C(), dl = 800 * 800 * 0.441 / tau / UO_C, lo = 650, hi = 1000;
      var A = newSVG(svgWrap, container, 270, 'Phase-matching acceptance of a BBO crystal compared with the spectrum of a pulse'), W = A.W, svg = A.svg, fs = A.fs;
      var P = plotAxes(svg, c, fs, { L: 44, R: W - 16, T: 26, B: 228, xl: lo, xh: hi, yl: 0, yh: 1.08, xticks: [700, 800, 900, 1000], yticks: [0, 0.5, 1], xlab: 'Fundamental wavelength (nm)', ylab: '' });
      var spec = function (l) { var x = (uoW(l) - uoW(800)) / (2 * Math.PI * 0.441 / tau); return Math.exp(-4 * Math.LN2 * x * x); };
      var acc = function (l) { var lu = l / 1000, k = 2 * Math.PI * (2 * bboO(lu) / lu - bboEff(lu / 2, th0) * 2 / lu); return sinc2(k * Lum / 2); };
      var ls = [], sp = []; for (var l = lo; l <= hi; l += 1) { ls.push(l); sp.push(spec(l)); }
      uoPath(svg, P, ls, sp, OI[0], 1.4, null, 0);
      plotLine(svg, P, acc, lo, hi, 700, OI[3], 2.2);
      var num = 0, den = 0; ls.forEach(function (l, i) { num += sp[i] * acc(l); den += sp[i]; });
      legend(svg, c, fs, W, 'blue: spectrum of the pulse    red: crystal’s phase-matching acceptance', 'blue spectrum · red acceptance');
      out.innerHTML = 'The ' + (Lum < 1000 ? fmt(Lum, 0) + ' µm' : fmt(Lum / 1000, 2) + ' mm') + ' crystal phase-matches about <strong>' + fmt(100 * num / den, 0) + '%</strong> of the ' + tau + ' fs pulse’s spectrum (' + fmt(dl, 0) + ' nm wide).' + NOTE + 'A thick crystal converts more efficiently, but only over a narrow band of wavelengths, because the phase mismatch grows with distance from the design wavelength. In time, the same effect appears as group-velocity mismatch: the 400 nm harmonic falls behind the 800 nm pulse by about 190 fs per millimetre of BBO. Short pulses therefore need thin crystals, tens of micrometres for 10 fs pulses, trading efficiency for bandwidth. This matters for every pulse measurement in Part 5.</span>';
    }
    draw();
    window.addEventListener('resize', draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: parametric amplification
     ----------------------------------------------------------------------- */
  FIG['fig-opa'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var pi = 1, sig = 1300, PUMPS = [400, 800, 1030];
    var controls = div('fig-controls', container);
    choice(controls, 'Pump', ['400 nm', '800 nm', '1030 nm'], pi, function (i) { pi = i; draw(); });
    var ss = FIG.slider(controls, { id: 'u6-sig', label: 'Signal wavelength (nm)', min: 450, max: 2000, step: 10, value: sig, onChange: function (z) { sig = z; draw(); } });
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    function draw() {
      var p = PUMPS[pi], s = Math.max(sig, p * 1.05), id = 1 / (1 / p - 1 / s), c = C();
      if (id < s) { var tmp = s; s = id; id = tmp; }
      valText(ss, sig + ' nm');
      var A = newSVG(svgWrap, container, 240, 'Photon energies in optical parametric amplification'), W = A.W, svg = A.svg, fs = A.fs;
      var Ep = 1239.84 / p, Es = 1239.84 / s, Ei = 1239.84 / id, sc = 150 / Ep, y0 = 210, x = W / 2;
      function arrow(xx, e, col, lab) { var y1 = y0 - e * sc; el('line', { x1: xx, y1: y0, x2: xx, y2: y1, stroke: col, 'stroke-width': 5 }, svg); el('path', { d: 'M' + (xx - 8) + ' ' + (y1 + 10) + 'L' + xx + ' ' + y1 + 'L' + (xx + 8) + ' ' + (y1 + 10) + 'Z', fill: col }, svg); txt(svg, xx, y1 - 8, lab, { size: fs(10), fill: c.ink2, weight: 600 }); }
      var x1 = W * 0.2, x2 = W * 0.52, x3 = W * 0.8, nar = W < 560;
      arrow(x1, Ep, OI[2], 'pump ' + p + ' nm' + (nar ? '' : ' (' + fmt(Ep, 2) + ' eV)'));
      txt(svg, (x1 + x2) / 2, y0 - 25, '=', { size: fs(18), fill: c.ink2 });
      arrow(x2, Es, OI[0], 'signal ' + fmt(s, 0) + ' nm');
      txt(svg, (x2 + x3) / 2, y0 - 25, '+', { size: fs(18), fill: c.ink2 });
      arrow(x3, Ei, OI[3], 'idler ' + (id > 1e5 ? '—' : fmt(id, 0)) + ' nm');
      el('line', { x1: 20, y1: y0, x2: W - 20, y2: y0, stroke: c.muted }, svg);
      out.innerHTML = 'A ' + p + ' nm pump photon splits into a signal photon at <strong>' + fmt(s, 0) + ' nm</strong> and an idler photon at <strong>' + fmt(id, 0) + ' nm</strong>: 1/λ<sub>pump</sub> = 1/λ<sub>signal</sub> + 1/λ<sub>idler</sub>.' + NOTE + 'In an optical parametric amplifier, a strong pump pulse transfers its energy to a weak seed (the signal) in a nonlinear crystal, creating a third beam, the idler, to conserve energy and momentum. The crystal stores no energy, so nothing heats up and the gain can be enormous, up to a million in a few millimetres, with bandwidths that support few-cycle pulses. Turning the crystal changes which pair of wavelengths is phase-matched, so one pump laser gives tunable pulses from the ultraviolet to the mid-infrared.</span>';
    }
    draw();
    window.addEventListener('resize', draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-u6'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Second-harmonic generation converts 800 nm light into…', options: ['1600 nm', '400 nm', '266 nm', '800 nm at higher power'], answer: 1, explanation: 'Twice the frequency, half the wavelength.' },
      { question: 'Why do second-order effects need crystals without a centre of symmetry?', options: ['They are cheaper', 'In a symmetric material the even-order response cancels', 'They are more transparent', 'They have higher refractive index'], answer: 1, explanation: 'χ⁽²⁾ vanishes in centrosymmetric media such as glass.' },
      { question: 'Who first observed optical second-harmonic generation, in 1961?', options: ['Maiman', 'Franken and colleagues', 'Bloembergen', 'Townes'], answer: 1, explanation: 'In quartz, with a ruby laser.' },
      { question: 'What goes wrong without phase matching?', options: ['The crystal melts', 'Harmonic light from different depths gets out of step and cancels', 'The laser stops', 'Nothing'], answer: 1, explanation: 'The power oscillates every coherence length.' },
      { question: 'How is phase matching usually achieved in BBO?', options: ['Heating', 'Choosing the angle between the beam and the crystal axis (birefringence)', 'Applying a voltage', 'Using a vacuum'], answer: 1, explanation: 'About 29° for doubling 800 nm.' },
      { question: 'Why do short pulses need thin doubling crystals?', options: ['Thin crystals are stronger', 'A thick crystal phase-matches only a narrow band and the harmonic walks off in time', 'Thick crystals absorb', 'They don’t'], answer: 1, explanation: 'BBO: about 190 fs/mm group-velocity mismatch at 800 nm.' },
      { question: 'In quasi-phase matching, the crystal…', options: ['Is cooled', 'Has its nonlinearity flipped every coherence length', 'Is very thin', 'Rotates'], answer: 1, explanation: 'Periodically poled lithium niobate is the classic example.' },
      { question: 'In an optical parametric amplifier, a pump photon becomes…', options: ['Two photons: signal and idler', 'Heat', 'One photon at twice the frequency', 'An electron'], answer: 0, explanation: 'Energy is conserved: ω_p = ω_s + ω_i.' },
      { question: 'A 800 nm pump and 1300 nm signal give an idler near…', options: ['500 nm', '2080 nm', '1050 nm', '3000 nm'], answer: 1, explanation: '1/800 − 1/1300 = 1/2080.' },
      { question: 'What is OPCPA?', options: ['A type of detector', 'Chirped pulse amplification using parametric gain instead of a laser crystal', 'A frequency comb', 'A pulse measurement'], answer: 1, explanation: 'Dubietis and colleagues, 1992.' }
    ]);
  };
})();
