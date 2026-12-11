/* ==========================================================================
   RNLearn — Self-Phase Modulation, Solitons and Supercontinuum (When Light Meets Light, Part 7)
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
    if (o.rotate) t.setAttribute('transform', 'rotate(' + o.rotate + ' ' + x + ' ' + y + ')');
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
  function choices(parent, labels, initial, onPick) {
    var row = div('', parent); row.style.cssText = ROW_CSS;
    var bs = labels.map(function (l, i) {
      var b = btn(l, row);
      b.addEventListener('click', function () { set(i); onPick(i); });
      return b;
    });
    function set(i) { bs.forEach(function (b, j) { b.classList.toggle('active', i === j); b.setAttribute('aria-pressed', i === j ? 'true' : 'false'); }); }
    set(initial);
    return { set: set };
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
  function onResize(fn) {
    var last = window.innerWidth;
    window.addEventListener('resize', function () { var w = window.innerWidth; if (Math.abs(w - last) > 20) { last = w; fn(); } });
  }
  function scaler(svgWrap, base) { var k = Math.min(1.8, Math.max(1, base / (svgWrap.clientWidth || base))); return function (n) { return Math.round(n * k * 10) / 10; }; }
  function newSVG(svgWrap, container, H, label) { svgWrap.innerHTML = ''; var W = Math.max(300, Math.round(svgWrap.clientWidth || container.clientWidth || 700)); return { W: W, svg: FIG.createSVG(svgWrap, W, H, label), fs: scaler(svgWrap, 360) }; }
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
      warn: FIG.getCSSVar('--callout-warn', '#b45309'),
      tip: FIG.getCSSVar('--callout-tip', '#15803d'),
      key: FIG.getCSSVar('--callout-key', '#7c3aed')
    };
  }
  var READ_CSS = 'margin-top:0.6rem;padding:0.7rem 0.9rem;border:1px solid var(--border);border-radius:var(--radius-sm);background:var(--surface-raised);font-family:var(--font-sans);font-size:0.9rem;line-height:1.5;color:var(--ink-secondary);';
  var NOTE = '<br><span style="font-size:0.86rem;color:var(--ink-muted);">';
  var ROW_CSS = 'display:flex;gap:0.4rem;flex-wrap:wrap;align-items:center;margin-bottom:0.6rem;';
  var BLUE = '#2563eb', AMBER = '#d97706', GREEN = '#16a34a', PURPLE = '#7c3aed', TEAL = '#0e7490', RED = '#dc2626';

  /* Physics constants and maths helpers */
  var KB = 1.380649e-23, NA = 6.02214076e23, R_GAS = 8.314462618, H_PL = 6.62607015e-34, AMU = 1.66053907e-27, EV = 1.602176634e-19;
  function lgamma(x) {
    if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x);
    var g = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
    var y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t); var s = 1.000000000190015;
    for (var j = 0; j < 6; j++) s += g[j] / ++y;
    return -t + Math.log(2.5066282746310005 * s / x);
  }
  function lnChoose(n, k) { if (k < 0 || k > n) return -Infinity; return lgamma(n + 1) - lgamma(k + 1) - lgamma(n - k + 1); }
  function sup(n) { var m = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '.': '·' }; return String(n).split('').map(function (ch) { return m[ch] || ch; }).join(''); }
  function sig(v, d) { d = d || 3; if (!isFinite(v)) return '∞'; return Number(Number(v).toPrecision(d)).toLocaleString('en-GB', { maximumFractionDigits: 6 }); }
  function sci(v, d) {
    if (v === 0) return '0';
    if (!isFinite(v)) return '∞';
    var e = Math.floor(Math.log10(Math.abs(v))), m = v / Math.pow(10, e);
    if (e >= -2 && e < 4) return sig(v, d || 3);
    var ms = m.toFixed((d || 3) - 1);
    if (ms.indexOf('10') === 0) { e += 1; ms = (m / 10).toFixed((d || 3) - 1); }
    return ms + ' × 10' + sup(e);
  }
  function pow10(e) { return '10' + sup(e); }

  /* A simple axis frame: linear or log10 on each axis. Returns mapping functions. */
  function frame(svg, c, fs, o) {
    var L = o.L, R = o.R, T = o.T, B = o.B;
    function mapX(v) { var a = o.logX ? Math.log10(v) : v, a0 = o.logX ? Math.log10(o.x0) : o.x0, a1 = o.logX ? Math.log10(o.x1) : o.x1; return L + (a - a0) / (a1 - a0) * (R - L); }
    function mapY(v) { var a = o.logY ? Math.log10(v) : v, a0 = o.logY ? Math.log10(o.y0) : o.y0, a1 = o.logY ? Math.log10(o.y1) : o.y1; return B - (a - a0) / (a1 - a0) * (B - T); }
    (o.xt || []).forEach(function (t) {
      var v = t[0], x = mapX(v);
      if (o.grid !== false) el('line', { x1: x, y1: T, x2: x, y2: B, stroke: c.border, 'stroke-width': 1, 'stroke-dasharray': '3 3' }, svg);
      el('line', { x1: x, y1: B, x2: x, y2: B + 4, stroke: c.muted }, svg);
      txt(svg, x, B + 15, t[1], { size: fs(9.5), fill: c.muted });
    });
    (o.yt || []).forEach(function (t) {
      var v = t[0], y = mapY(v);
      if (o.grid !== false) el('line', { x1: L, y1: y, x2: R, y2: y, stroke: c.border, 'stroke-width': 1, 'stroke-dasharray': '3 3' }, svg);
      txt(svg, L - 5, y + 3.5, t[1], { anchor: 'end', size: fs(9.5), fill: c.muted });
    });
    el('line', { x1: L, y1: B, x2: R, y2: B, stroke: c.muted }, svg);
    el('line', { x1: L, y1: T, x2: L, y2: B, stroke: c.muted }, svg);
    if (o.xl) txt(svg, (L + R) / 2, B + 31, o.xl, { size: fs(10), fill: c.ink2 });
    if (o.yl) txt(svg, 12, (T + B) / 2, o.yl, { size: fs(10), fill: c.ink2, rotate: -90 });
    return { X: mapX, Y: mapY };
  }
  function line(svg, pts, col, w, extra) {
    if (pts.length < 2) return null;
    var a = { points: pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: 'none', stroke: col, 'stroke-width': w || 2, 'stroke-linejoin': 'round' };
    for (var k in (extra || {})) a[k] = extra[k];
    return el('polyline', a, svg);
  }
  function ticks(a, b, step, fmt) { var out = []; for (var v = a; v <= b + 1e-9; v += step) out.push([v, fmt ? fmt(v) : sig(v, 3)]); return out; }
  function logTicks(e0, e1, every) { var out = []; for (var e = e0; e <= e1; e += (every || 1)) out.push([Math.pow(10, e), pow10(e)]); return out; }

  /* Series map */
  var NLO_PARTS = [
    ['Why Light Ignores Light', 'The linear world of optics, electrons on springs, the laser and Franken’s 1961 discovery of frequency doubling.', 'Basics'],
    ['The Nonlinear Susceptibility', 'Expanding the polarization in powers of the field: χ⁽²⁾ and χ⁽³⁾, harmonics, symmetry and crystal tensors.', 'χ⁽²⁾ χ⁽³⁾'],
    ['Frequency Doubling and Phase Matching', 'Second-harmonic generation, the coherence length, and using birefringence to keep waves in step.', 'SHG'],
    ['Quasi-Phase Matching and Three-Wave Mixing', 'Periodic poling, sum and difference frequencies, photon energy bookkeeping and the Manley–Rowe relations.', 'Mixing'],
    ['Parametric Amplifiers and Oscillators', 'Optical parametric amplification, OPOs, tunable light from one laser, and terahertz waves.', 'OPO'],
    ['The Kerr Effect and Self-Focusing', 'An intensity-dependent refractive index, self-focusing, filaments, the B-integral and Kerr-lens mode locking.', 'Kerr'],
    ['Solitons and Supercontinuum', 'Self-phase modulation, dispersion, optical solitons in fibres, white-light supercontinuum and frequency combs.', 'Solitons'],
    ['Four-Wave Mixing and Microcombs', 'Four-wave mixing, phase conjugation, optical bistability, and frequency combs on a chip.', 'FWM'],
    ['Raman, Brillouin and Two-Photon Absorption', 'Scattering from molecular vibrations and sound waves, two-photon absorption and nonlinear microscopy.', 'Raman'],
    ['Extreme Nonlinear Optics', 'Chirped-pulse amplification, high-harmonic generation, the three-step model and attosecond pulses.', 'Extreme'],
    ['Quantum Nonlinear Optics', 'Entangled photon pairs, squeezed light in gravitational-wave detectors, and nonlinearity with single photons.', 'Quantum'],
    ['Frontiers', 'Lithium-niobate chips, metasurfaces, near-zero-index materials, 2D crystals, time reflection, photonic time crystals and optical computing.', 'Frontiers']
  ];
  function seriesMap(figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var CUR = NLO_PART, sel = CUR, N = NLO_PARTS.length;
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    var cols = [BLUE, GREEN, AMBER, PURPLE];
    function colOf(i) { return cols[i < 5 ? 0 : i < 9 ? 1 : i < 10 ? 2 : 3]; }
    function draw() {
      var c = C(), narrow = (svgWrap.clientWidth || container.clientWidth || 700) < 560, per = narrow ? 4 : 6, rows = Math.ceil(N / per);
      var A = newSVG(svgWrap, container, rows * 74 + 14, 'Map of the twelve parts of the series'), W = A.W, svg = A.svg, fs = A.fs;
      for (var i = 0; i < N; i++) {
        var rr = Math.floor(i / per), kk = i % per, cx = 26 + (W - 52) * (kk + 0.5) / per, cy = 32 + rr * 74, col = colOf(i);
        if (kk > 0) el('line', { x1: 26 + (W - 52) * (kk - 0.5) / per + 13, y1: cy, x2: cx - 13, y2: cy, stroke: c.border, 'stroke-width': 2 }, svg);
        var g = el('g', { tabindex: 0, role: 'button', 'aria-label': 'Part ' + (i + 1) + ': ' + NLO_PARTS[i][0], style: 'cursor:pointer' }, svg);
        el('circle', { cx: cx, cy: cy, r: i + 1 === sel ? 14 : 11, fill: i + 1 === CUR ? col : c.surface, stroke: col, 'stroke-width': i + 1 === sel ? 3 : 2 }, g);
        txt(g, cx, cy + 4, String(i + 1), { size: fs(10), weight: 700, fill: i + 1 === CUR ? '#fff' : col });
        txt(g, cx, cy + 30, NLO_PARTS[i][2], { size: fs(9), fill: c.ink2 });
        (function (n) { keyClick(g, function () { sel = n; draw(); }); })(i + 1);
      }
      out.innerHTML = '<strong>Part ' + sel + ': ' + NLO_PARTS[sel - 1][0] + '.</strong> ' + NLO_PARTS[sel - 1][1] + (sel === CUR ? ' <em>(you are here)</em>' : '') + NOTE + 'Blue: second-order (χ⁽²⁾) optics (Parts 1–5). Green: third-order (χ⁽³⁾) optics (6–9). Amber: extreme fields (10). Purple: quantum and frontiers (11–12).</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  }

  /* Approximate visible colour of a wavelength in nm (grey outside 380–750 nm) */
  function wlRGB(nm) {
    var r = 0, g = 0, b = 0;
    if (nm < 380 || nm > 750) return 'rgb(150,150,160)';
    if (nm < 440) { r = (440 - nm) / 60; b = 1; } else if (nm < 490) { g = (nm - 440) / 50; b = 1; } else if (nm < 510) { g = 1; b = (510 - nm) / 20; } else if (nm < 580) { r = (nm - 510) / 70; g = 1; } else if (nm < 645) { r = 1; g = (645 - nm) / 65; } else r = 1;
    var f = nm < 420 ? 0.3 + 0.7 * (nm - 380) / 40 : nm > 700 ? 0.3 + 0.7 * (750 - nm) / 50 : 1;
    return 'rgb(' + Math.round(255 * Math.pow(r * f, 0.8)) + ',' + Math.round(255 * Math.pow(g * f, 0.8)) + ',' + Math.round(255 * Math.pow(b * f, 0.8)) + ')';
  }

  /* Colour string to RGB triple */
  function rgbOf(col) { var t = document.createElement('canvas').getContext('2d'); t.fillStyle = '#000'; t.fillStyle = col; var h = t.fillStyle; if (h[0] === '#') return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; var m = h.match(/\d+/g); return m ? [+m[0], +m[1], +m[2]] : [230, 230, 230]; }

  /* Timeline */
  function timeline(figEl, ERAS, EVENTS) {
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
      var rows = W < 560 ? 3 : W < 860 ? 2 : 1, per = Math.ceil(EVENTS.length / rows), rowH = 118, H = rows * rowH + 6, pad = 34;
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
    onResize(draw);
    onTheme(draw);
  }

  /* Canvas that fills its container width */
  function canvasIn(wrap, container, H, label) {
    wrap.innerHTML = '';
    var W = Math.max(300, Math.round(wrap.clientWidth || container.clientWidth || 680));
    var cc = FIG.createCanvas(wrap, W, H);
    cc.canvas.style.width = '100%';
    cc.canvas.setAttribute('role', 'img');
    cc.canvas.setAttribute('aria-label', label);
    return { ctx: cc.ctx, W: W, H: H };
  }

  /* Rotate quiz options so the correct answer is not always in the same place */
  function mixQuiz(qs) {
    return qs.map(function (q, i) {
      var n = q.options.length, k = (i * 3 + 2) % n, opts = [];
      for (var j = 0; j < n; j++) opts.push(q.options[(j + k) % n]);
      return { question: q.question, options: opts, answer: (q.answer - k + n) % n, explanation: q.explanation };
    });
  }
  /* In-place radix-2 FFT */
  function nloFFT(re, im, inv) {
    var n = re.length, i, j = 0, k, m, t;
    for (i = 1; i < n; i++) { var bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (m = 2; m <= n; m <<= 1) {
      var ang = (inv ? 2 : -2) * Math.PI / m, wr = Math.cos(ang), wi = Math.sin(ang);
      for (i = 0; i < n; i += m) { var cr = 1, ci = 0; for (k = 0; k < m / 2; k++) { var a = i + k, b = a + m / 2, xr = re[b] * cr - im[b] * ci, xi = re[b] * ci + im[b] * cr; re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi; var nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr; } }
    }
    if (inv) for (i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
  }

  function gauss() { var u = 1 - Math.random(), v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

  var NLO_PART = 7;
  FIG['fig-nlo-map'] = function (figEl) { seriesMap(figEl); };

  FIG['fig-nlo7-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Solitary waves', color: AMBER },
      { name: 'Pulses in fibres', color: BLUE },
      { name: 'White light and combs', color: GREEN }
    ], [
      { year: '1834', icon: '🌊', era: 0, sec: 1, title: 'The wave of translation', text: 'John Scott Russell follows a solitary wave along the Union Canal near Edinburgh for a mile or two on horseback.' },
      { year: '1965', icon: '💻', era: 0, sec: 4, title: '“Soliton” coined', text: 'Norman Zabusky and Martin Kruskal find in computer simulations that solitary waves pass through each other unchanged.' },
      { year: '1967', icon: '🌈', era: 1, sec: 3, title: 'Self-phase modulation', text: 'Fujio Shimizu sees laser pulses broaden their spectra in liquids by self-phase modulation.' },
      { year: '1970', icon: '⚪', era: 2, sec: 6, title: 'Supercontinuum', text: 'Robert Alfano and Stanley Shapiro turn picosecond pulses into white light spanning the visible spectrum in glass.' },
      { year: '1972', icon: '🧮', era: 0, sec: 4, title: 'An exact solution', text: 'Vladimir Zakharov and Aleksei Shabat solve the nonlinear Schrödinger equation exactly, showing it supports solitons.' },
      { year: '1973', icon: '📝', era: 1, sec: 4, title: 'Solitons in fibres predicted', text: 'Akira Hasegawa and Frederick Tappert at Bell Labs predict optical solitons in glass fibres.' },
      { year: '1980', icon: '🔬', era: 1, sec: 4, title: 'Solitons observed', text: 'Linn Mollenauer, Roger Stolen and James Gordon see picosecond solitons in a fibre.' },
      { year: '2000', icon: '🕸️', era: 2, sec: 6, title: 'Rainbow from a fibre', text: 'Ranka, Windeler and Stentz at Bell Labs make an octave-spanning continuum in a photonic-crystal fibre.' },
      { year: '2000', icon: '📏', era: 2, sec: 7, title: 'Self-referenced combs', text: 'John Hall’s and Theodor Hänsch’s groups stabilise frequency combs, linking optical and microwave frequencies.' },
      { year: '2005', icon: '🏅', era: 2, sec: 7, title: 'Nobel Prize', text: 'Hall and Hänsch share half the Nobel Prize in Physics for laser-based precision spectroscopy, including the comb.' }
    ]);
  };

  /* Self-phase modulation */
  FIG['fig-nlo-spm'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var phi = 4.5, N = 2048, T = 40;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nlo-spm-p', label: 'Peak nonlinear phase φ (radians)', min: 0, max: 15, step: 0.1, value: phi, onChange: function (v) { phi = v; draw(); write(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function spec() {
      var re = new Float64Array(N), im = new Float64Array(N), dt = 2 * T / N, s = [];
      for (var i = 0; i < N; i++) { var t = -T + i * dt, P = Math.exp(-t * t), a = Math.sqrt(P); re[i] = a * Math.cos(phi * P); im[i] = a * Math.sin(phi * P); }
      nloFFT(re, im, false);
      for (i = 0; i < N; i++) { var k = (i + N / 2) % N; s.push(re[k] * re[k] + im[k] * im[k]); }
      var mx = Math.max.apply(null, s); return s.map(function (v) { return v / mx; });
    }
    function draw() {
      var c = C(), wide = (svgWrap.clientWidth || container.clientWidth || 700) >= 560, H = wide ? 270 : 520;
      var A = newSVG(svgWrap, container, H, 'A pulse’s intensity and instantaneous frequency in time, and its broadened spectrum after self-phase modulation'), svg = A.svg, fs = A.fs, W = A.W;
      var pw = wide ? Math.round(W * 0.46) : W;
      var F = frame(svg, c, fs, { L: 50, R: pw - 14, T: 20, B: 226, x0: -2.5, x1: 2.5, y0: -1.1, y1: 1.1, xt: ticks(-2, 2, 1), yt: [[-1, '−1'], [0, '0'], [1, '1']], xl: 'time (pulse widths)', yl: 'intensity; frequency shift' });
      var a = [], b = [], fm = phi > 0 ? phi * 2 * 0.8578 : 1;
      for (var t = -2.5; t <= 2.5001; t += 0.02) { var P = Math.exp(-t * t); a.push([F.X(t), F.Y(P)]); b.push([F.X(t), F.Y(phi > 0 ? (2 * t * phi * P) / fm : 0)]); }
      line(svg, a, RED, 2.4); line(svg, b, BLUE, 2);
      txt(svg, F.X(-2.4), 14, 'red: intensity   blue: frequency shift', { anchor: 'start', size: fs(9), fill: c.ink2 });
      txt(svg, F.X(-2.3), F.Y(-0.85), 'red-shifted front', { anchor: 'start', size: fs(8.5), fill: c.muted });
      txt(svg, F.X(2.3), F.Y(0.85), 'blue-shifted tail', { anchor: 'end', size: fs(8.5), fill: c.muted });
      var g = el('g', { transform: wide ? 'translate(' + pw + ',0)' : 'translate(0,260)' }, svg), gw = wide ? W - pw : W;
      var s = spec(), df = 1 / (2 * T) * 2 * Math.PI, wmax = 22;
      var G = frame(g, c, fs, { L: 46, R: gw - 14, T: 20, B: 226, x0: -wmax, x1: wmax, y0: 0, y1: 1.08, xt: ticks(-20, 20, 10), yt: [[0, '0'], [0.5, '½'], [1, '1']], xl: 'frequency offset (relative)', yl: 'spectrum' });
      var q = [];
      for (var i = 0; i < N; i++) { var w = (i - N / 2) * df; if (w >= -wmax && w <= wmax) q.push([G.X(w), G.Y(s[i])]); }
      line(g, q, PURPLE, 1.8);
    }
    function write() {
      var peaks = Math.round(phi / Math.PI + 0.5);
      out.innerHTML = 'With a peak nonlinear phase of <strong>' + phi.toFixed(1) + ' rad</strong>, the spectrum is about <strong>' + sig(Math.sqrt(1 + 0.77 * phi * phi), 2) + ' times</strong> wider than the original' + (phi > 1.5 ? ', with about ' + peaks + ' peaks on each side' : '') + '. The pulse’s shape in time is unchanged.' +
        NOTE + 'Through the Kerr effect, each part of the pulse picks up a phase proportional to its own intensity. A changing phase means a changing frequency: the rising edge is shifted to lower frequencies and the falling edge to higher. Two moments with the same frequency shift interfere, making the ripples in the spectrum. The number of peaks is roughly φ/π + ½.</span>';
    }
    draw(); write();
    onResize(draw);
    onTheme(draw);
  };

  /* Split-step simulation of the nonlinear Schrödinger equation */
  FIG['fig-nlo-soliton'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var CASES = [['Dispersion only', 0, 1], ['Nonlinearity only', 1, 0], ['Soliton (N = 1)', 1, 1], ['Higher-order soliton (N = 3)', 3, 1]];
    var ci = 2, view = 0, data = null;
    choices(container, CASES.map(function (c) { return c[0]; }), ci, function (i) { ci = i; compute(); draw(); write(); });
    var vrow = div('', container);
    choices(vrow, ['Show pulse in time', 'Show spectrum'], 0, function (i) { view = i; draw(); write(); });
    var wrap = div('', container);
    var out = div('', container); out.style.cssText = READ_CSS;
    var NP = 512, TT = 16, ZM = Math.PI / 2, STEPS = 800, ROWS = 100;
    function compute() {
      var Nn = CASES[ci][1], dsp = CASES[ci][2], dt = 2 * TT / NP, h = ZM / STEPS, re = new Float64Array(NP), im = new Float64Array(NP), w = new Float64Array(NP), rowsT = [], rowsF = [];
      for (var i = 0; i < NP; i++) { var t = -TT + i * dt; re[i] = 1 / Math.cosh(t); im[i] = 0; var k = i < NP / 2 ? i : i - NP; w[i] = 2 * Math.PI * k / (2 * TT); }
      function snap() {
        var a = [], fr = new Float64Array(re), fi = new Float64Array(im), s = [];
        for (var j = 0; j < NP; j++) a.push(re[j] * re[j] + im[j] * im[j]);
        nloFFT(fr, fi, false);
        for (j = 0; j < NP; j++) { var q = (j + NP / 2) % NP; s.push(fr[q] * fr[q] + fi[q] * fi[q]); }
        rowsT.push(a); rowsF.push(s);
      }
      snap();
      for (var st = 1; st <= STEPS; st++) {
        for (i = 0; i < NP; i++) { var p = Nn * Nn * (re[i] * re[i] + im[i] * im[i]) * h, cr = Math.cos(p), sn = Math.sin(p), r0 = re[i]; re[i] = r0 * cr - im[i] * sn; im[i] = r0 * sn + im[i] * cr; }
        if (dsp) { nloFFT(re, im, false); for (i = 0; i < NP; i++) { var ph = -0.5 * w[i] * w[i] * h, c2 = Math.cos(ph), s2 = Math.sin(ph), r1 = re[i]; re[i] = r1 * c2 - im[i] * s2; im[i] = r1 * s2 + im[i] * c2; } nloFFT(re, im, true); }
        if (st % (STEPS / ROWS) === 0) snap();
      }
      var mT = 0, mF = 0; rowsT.forEach(function (r) { r.forEach(function (v) { mT = Math.max(mT, v); }); }); rowsF.forEach(function (r) { r.forEach(function (v) { mF = Math.max(mF, v); }); });
      data = { T: rowsT, F: rowsF, mT: mT, mF: mF };
    }
    function cmap(v) {
      var stops = [[0, [20, 24, 40]], [0.25, [37, 99, 235]], [0.6, [217, 119, 6]], [1, [255, 240, 180]]];
      for (var k = 1; k < stops.length; k++) if (v <= stops[k][0]) { var f = (v - stops[k - 1][0]) / (stops[k][0] - stops[k - 1][0]), a = stops[k - 1][1], b = stops[k][1]; return [a[0] + f * (b[0] - a[0]), a[1] + f * (b[1] - a[1]), a[2] + f * (b[2] - a[2])]; }
      return stops[stops.length - 1][1];
    }
    function draw() {
      if (!data) return;
      var c = C(), cv = canvasIn(wrap, container, 300, 'A map of a light pulse evolving along an optical fibre: horizontal axis time or frequency, vertical axis distance'), ctx = cv.ctx, W = cv.W, H = cv.H;
      ctx.fillStyle = c.surface; ctx.fillRect(0, 0, W, H);
      var rows = view === 0 ? data.T : data.F, mx = view === 0 ? data.mT : data.mF, cols = 200, lo = view === 0 ? NP / 2 - 96 : NP / 2 - 100, span = view === 0 ? 192 : 200;
      var off = document.createElement('canvas'); off.width = cols; off.height = rows.length;
      var octx = off.getContext('2d'), img = octx.createImageData(cols, rows.length);
      for (var r = 0; r < rows.length; r++) for (var x = 0; x < cols; x++) {
        var idx = lo + Math.floor(x * span / cols), v = Math.pow(rows[r][idx] / mx, view === 0 ? 0.8 : 0.5), col = cmap(Math.min(1, v)), p = ((rows.length - 1 - r) * cols + x) * 4;
        img.data[p] = col[0]; img.data[p + 1] = col[1]; img.data[p + 2] = col[2]; img.data[p + 3] = 255;
      }
      octx.putImageData(img, 0, 0);
      var L = 46, R = W - 12, T0 = 10, B = H - 40;
      ctx.imageSmoothingEnabled = true; ctx.drawImage(off, L, T0, R - L, B - T0);
      ctx.fillStyle = c.muted; ctx.font = '11px ' + FIG.getCSSVar('--font-sans'); ctx.textAlign = 'center';
      ctx.fillText(view === 0 ? 'time (pulse widths)  →' : 'frequency  →', (L + R) / 2, H - 22);
      ctx.fillText(view === 0 ? '−6' : 'low', L + 8, H - 26 + 0); ctx.fillText(view === 0 ? '+6' : 'high', R - 10, H - 26);
      ctx.save(); ctx.translate(16, (T0 + B) / 2); ctx.rotate(-Math.PI / 2); ctx.fillText('distance along fibre  →', 0, 0); ctx.restore();
      ctx.textAlign = 'left'; ctx.fillText('start', L - 40, B - 2); ctx.fillText('end', L - 34, T0 + 10);
    }
    function write() {
      var T = { 0: 'With <strong>dispersion only</strong>, the pulse’s colours travel at different speeds and it spreads out in time, while its spectrum (switch the view) stays the same.', 1: 'With <strong>nonlinearity only</strong>, self-phase modulation adds new colours: the spectrum broadens, but the pulse’s shape in time does not change.', 2: 'With both, in the anomalous-dispersion regime, the two effects cancel: a sech-shaped pulse with the right peak power travels as a <strong>fundamental soliton</strong>, unchanged in time and in spectrum.', 3: 'At nine times the fundamental soliton’s power, the pulse forms a <strong>third-order soliton</strong>: it narrows, splits and re-forms periodically, returning to its original shape after one soliton period.' };
      out.innerHTML = T[ci] + NOTE + 'This is a real numerical solution of the nonlinear Schrödinger equation by the split-step Fourier method: the computer alternates small steps of dispersion (applied to the spectrum) and of the Kerr effect (applied to the pulse in time). Distance runs from bottom to top over one soliton period.</span>';
    }
    compute(); draw(); write();
    onResize(draw);
    onTheme(draw);
  };

  /* Frequency comb and self-referencing */
  FIG['fig-nlo-comb'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var frep = 1, f0 = 0.3;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nlo-cb-o', label: 'Carrier–envelope offset f₀ (fraction of f_rep)', min: 0, max: 0.95, step: 0.01, value: f0, onChange: function (v) { f0 = v; draw(); write(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), wide = (svgWrap.clientWidth || container.clientWidth || 700) >= 560, H = 330, A = newSVG(svgWrap, container, H, 'A frequency comb: evenly spaced spectral lines offset from zero, and the f-to-2f method that measures the offset'), svg = A.svg, fs = A.fs, W = A.W;
      svg.style.overflow = 'hidden';
      var x0 = 30, x1 = W - 16, cy = 120, cy2 = 245, nmax = wide ? 26 : 16;
      function X(f) { return x0 + f / nmax * (x1 - x0); }
      txt(svg, x0, 18, 'time: pulses from the laser, the carrier slips by 2πf₀/f_rep each pulse', { anchor: 'start', size: fs(9), fill: c.muted });
      var pw = (x1 - x0) / 4;
      for (var p = 0; p < 4; p++) {
        var pc = x0 + pw * (p + 0.5), pts = [], env = [], ph = 2 * Math.PI * f0 * p;
        for (var u = -0.45; u <= 0.45; u += 0.004) { var e = Math.exp(-u * u / 0.012); pts.push([pc + u * pw, 60 - 26 * e * Math.cos(u * 70 + ph)]); env.push([pc + u * pw, 60 - 26 * e]); }
        line(svg, env, c.faint, 1, { 'stroke-dasharray': '2 2' }); line(svg, pts, RED, 1.6);
      }
      el('line', { x1: x0, y1: cy, x2: x1, y2: cy, stroke: c.muted }, svg);
      txt(svg, x0, cy - 48, 'frequency: comb lines at fₙ = n·f_rep + f₀', { anchor: 'start', size: fs(9), fill: c.muted });
      for (var n = 0; n <= nmax; n++) { var f = n * frep + f0; if (f > nmax) break; var hgt = 32 * Math.exp(-Math.pow((f - nmax * 0.55) / (nmax * 0.35), 2)) + 4; el('line', { x1: X(f), y1: cy, x2: X(f), y2: cy - hgt, stroke: BLUE, 'stroke-width': 2 }, svg); }
      el('line', { x1: X(0), y1: cy + 4, x2: X(0), y2: cy - 40, stroke: c.ink2, 'stroke-dasharray': '3 3' }, svg);
      txt(svg, X(0) + 2, cy + 16, '0', { size: fs(9), fill: c.ink2 });
      el('line', { x1: X(f0), y1: cy + 8, x2: X(0), y2: cy + 8, stroke: AMBER, 'stroke-width': 2 }, svg);
      txt(svg, X(f0) + 4, cy + 20, 'f₀', { anchor: 'start', size: fs(10), fill: AMBER, weight: 700 });
      var nA = Math.round(nmax * 0.3), fa = nA * frep + f0, fb = 2 * nA * frep + f0, fd = 2 * fa;
      el('line', { x1: x0, y1: cy2, x2: x1, y2: cy2, stroke: c.muted }, svg);
      txt(svg, x0, cy2 - 62, 'f-to-2f: double a low line and compare it with a line twice as high', { anchor: 'start', size: fs(9), fill: c.muted });
      el('line', { x1: X(fa), y1: cy2, x2: X(fa), y2: cy2 - 30, stroke: BLUE, 'stroke-width': 3 }, svg);
      txt(svg, X(fa), cy2 + 14, 'fₙ', { size: fs(9.5), fill: BLUE });
      el('line', { x1: X(fb), y1: cy2, x2: X(fb), y2: cy2 - 30, stroke: BLUE, 'stroke-width': 3 }, svg);
      txt(svg, X(fb), cy2 + 14, 'f₂ₙ', { size: fs(9.5), fill: BLUE });
      el('line', { x1: X(fd), y1: cy2, x2: X(fd), y2: cy2 - 44, stroke: PURPLE, 'stroke-width': 3 }, svg);
      txt(svg, X(fd), cy2 - 48, '2fₙ', { size: fs(9.5), fill: PURPLE });
      el('path', { d: 'M ' + X(fa) + ' ' + (cy2 - 32) + ' Q ' + (X(fa) + X(fd)) / 2 + ' ' + (cy2 - 80) + ' ' + X(fd) + ' ' + (cy2 - 46), fill: 'none', stroke: PURPLE, 'stroke-dasharray': '4 3' }, svg);
      if (Math.abs(fd - fb) > 0.02) { el('line', { x1: X(fb), y1: cy2 + 24, x2: X(fd), y2: cy2 + 24, stroke: AMBER, 'stroke-width': 2.5 }, svg); txt(svg, (X(fb) + X(fd)) / 2, cy2 + 40, 'beat = f₀', { size: fs(10), fill: AMBER, weight: 700 }); }
    }
    function write() {
      out.innerHTML = 'Each line of the comb sits at <strong>fₙ = n f_rep + f₀</strong>. Doubling line n gives 2n f_rep + 2f₀; line 2n is at 2n f_rep + f₀. Their difference, which can be counted electronically, is exactly <strong>f₀ = ' + f0.toFixed(2) + ' f_rep</strong>. Once f_rep and f₀ are both measured, every line’s frequency is known.' +
        NOTE + 'A real comb has hundreds of thousands of lines. With f_rep = 100 MHz, the line at 194 THz (1550 nm) has n ≈ 1.94 million. The f-to-2f trick needs a spectrum spanning a factor of two in frequency, an octave, which a supercontinuum provides.</span>';
    }
    draw(); write();
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-nlo7'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, mixQuiz([
      { question: 'Self-phase modulation broadens a pulse’s…', options: ['Duration only', 'Spectrum, while leaving its shape in time unchanged (on its own)', 'Beam width', 'Polarization'], answer: 1, explanation: 'Each part of the pulse gets a phase proportional to its intensity.' },
      { question: 'In self-phase modulation in a normal material, the leading edge of a pulse is shifted…', options: ['To higher frequencies', 'To lower frequencies (red)', 'Not at all', 'To zero frequency'], answer: 1, explanation: 'Rising intensity means rising phase; δω = −dφ/dt.' },
      { question: 'Group-velocity dispersion makes a short pulse…', options: ['Shorter always', 'Spread out in time, as its colours travel at different speeds', 'Brighter', 'Change direction'], answer: 1, explanation: 'Different wavelengths have different group velocities.' },
      { question: 'An optical soliton forms when…', options: ['A fibre is cut', 'The Kerr effect balances anomalous dispersion', 'Light is absorbed', 'The pulse is very weak'], answer: 1, explanation: 'Predicted by Hasegawa and Tappert in 1973.' },
      { question: 'The equation describing pulses in fibres is the…', options: ['Navier–Stokes equation', 'Nonlinear Schrödinger equation', 'Heat equation', 'Wave equation in vacuum'], answer: 1, explanation: 'Solved exactly by Zakharov and Shabat.' },
      { question: 'John Scott Russell’s 1834 solitary wave was seen in…', options: ['A laser', 'A canal near Edinburgh', 'The ocean off Japan', 'A bathtub'], answer: 1, explanation: 'The Union Canal.' },
      { question: 'A supercontinuum is…', options: ['A very large ocean', 'An extremely broad, smooth spectrum made by several nonlinear processes', 'A type of laser crystal', 'A frequency of exactly zero'], answer: 1, explanation: 'First seen by Alfano and Shapiro in 1970.' },
      { question: 'A frequency comb’s lines are at…', options: ['Random frequencies', 'fₙ = n f_rep + f₀', 'Only the laser frequency', 'Multiples of 1 Hz'], answer: 1, explanation: 'Repetition rate and offset fix every line.' },
      { question: 'The f-to-2f technique measures…', options: ['The repetition rate', 'The carrier–envelope offset f₀', 'The pulse energy', 'The fibre length'], answer: 1, explanation: 'Doubling line n and beating it with line 2n gives f₀.' },
      { question: 'The 2005 Nobel Prize for the optical frequency comb went to…', options: ['Mourou and Strickland', 'Hall and Hänsch', 'Townes and Schawlow', 'Agostini and Krausz'], answer: 1, explanation: 'Shared with Roy Glauber.' }
    ]));
  };

})();
