/* ==========================================================================
   RNLearn — Frontiers of Nonlinear Optics (When Light Meets Light, Part 12)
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

  var NLO_PART = 12;
  FIG['fig-nlo-map'] = function (figEl) { seriesMap(figEl); };

  FIG['fig-nlo12-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Chips', color: BLUE },
      { name: 'Flat and atomically thin', color: GREEN },
      { name: 'Time-varying media', color: PURPLE }
    ], [
      { year: '2016', icon: '🟨', era: 1, sec: 4, title: 'Epsilon-near-zero', text: 'Indium tin oxide near its zero-permittivity wavelength shows an index change of order one.' },
      { year: '2016', icon: '🧱', era: 1, sec: 4, title: 'Phase matching in a 2D crystal', text: 'Stacked layers of 3R molybdenum disulfide double light more strongly as they thicken.' },
      { year: '2018', icon: '💠', era: 0, sec: 3, title: 'Thin-film lithium niobate', text: 'Periodically poled nanowaveguides reach 2600% per watt per square centimetre for SHG.' },
      { year: '2021', icon: '⭕', era: 0, sec: 3, title: 'Microwatt OPO', text: 'A poled lithium niobate microring oscillates with about 30 μW of pump.' },
      { year: '2022', icon: '📶', era: 0, sec: 3, title: 'Gain on a chip', text: 'Dispersion-engineered waveguides give parametric gain above 50 dB per centimetre.' },
      { year: '2022', icon: '🌐', era: 1, sec: 4, title: 'Quantum metasurfaces', text: 'Resonant metasurfaces less than a micrometre thick emit entangled photon pairs.' },
      { year: '2023', icon: '⏪', era: 2, sec: 5, title: 'Time reflection', text: 'Waves in a switched microwave line reflect from a boundary in time.' },
      { year: '2023', icon: '🕳️', era: 2, sec: 5, title: 'Double slit in time', text: 'Light diffracts from two rapid changes of a mirror’s reflectivity.' },
      { year: '2026', icon: '🪞', era: 1, sec: 4, title: 'Van der Waals microcavities', text: 'Low-loss resonators carved from layered crystals boost frequency doubling by a large factor.' },
      { year: '2026', icon: '🔐', era: 0, sec: 6, title: 'Isolators by frequency conversion', text: 'Quantum frequency conversion on a χ⁽²⁾ chip gives 34 dB optical isolation.' },
      { year: '2026', icon: '💎', era: 2, sec: 5, title: 'A photonic time crystal', text: 'A light-driven plasmonic metamaterial at terahertz frequencies is modulated periodically in time.' }
    ]);
  };

  /* Time reflection: a wave packet meets a sudden change of the medium */
  FIG['fig-nlo-timerefl'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var N = 1200, S = 0.5, ratio = 4, E, H, D, eps, step, tSw = 360, per = 6, running = true;
    var row = div('', container); row.style.cssText = ROW_CSS;
    choices(row, ['Permittivity ×4', '×2', '÷4'], 0, function (i) { ratio = [4, 2, 0.25][i]; reset(); write(); });
    FIG.button(row, { label: 'Replay', onClick: function () { reset(); running = true; } });
    var svgWrap = div('', container);
    var out = div('', container); out.style.cssText = READ_CSS;
    function reset() {
      E = new Float64Array(N); H = new Float64Array(N); D = new Float64Array(N); eps = 1; step = 0;
      var e1 = ratio < 1 ? 4 : 1; eps = e1;
      for (var i = 0; i < N; i++) { var a = Math.exp(-Math.pow((i - 330) / 45, 2)) * Math.cos(2 * Math.PI * i / 32); E[i] = a; D[i] = a * e1; H[i] = -a * Math.sqrt(e1); }
    }
    function advance(n) {
      var tot = tSw + (ratio < 1 ? 600 : 1140);
      for (var s = 0; s < n && step < tot; s++) {
        if (step === tSw) eps = (ratio < 1 ? 4 : 1) * ratio;
        for (var i = 0; i < N - 1; i++) H[i] += S * (E[i + 1] - E[i]);
        H[N - 1] += S * (E[0] - E[N - 1]);
        D[0] += S * (H[0] - H[N - 1]);
        for (i = 1; i < N; i++) D[i] += S * (H[i] - H[i - 1]);
        for (i = 0; i < N; i++) E[i] = D[i] / eps;
        step++;
      }
    }
    function coef() { var n1 = Math.sqrt(ratio < 1 ? 4 : 1), n2 = Math.sqrt((ratio < 1 ? 4 : 1) * ratio); return { f: n1 / (2 * n2) * (n1 / n2 + 1), b: n1 / (2 * n2) * (n1 / n2 - 1), w: n1 / n2 }; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 260, 'A light pulse travelling through a medium whose permittivity suddenly changes everywhere, splitting into a forward wave and a time-reflected backward wave'), svg = A.svg, fs = A.fs, W = A.W;
      var k = coef(), ym = ratio < 1 ? 3.3 : 1.1;
      var F = frame(svg, c, fs, { L: 40, R: W - 14, T: 30, B: 220, x0: 0, x1: N, y0: -ym, y1: ym, xt: [], yt: [[0, '0']], xl: 'position', yl: 'electric field' });
      var pts = []; for (var i = 0; i < N; i += 1) pts.push([F.X(i), F.Y(Math.max(-ym, Math.min(ym, E[i])))]);
      line(svg, pts, step < tSw ? BLUE : PURPLE, 1.6);
      var sw = step >= tSw;
      el('rect', { x: F.X(0), y: 6, width: F.X(N) - F.X(0), height: 16, rx: 4, fill: sw ? (ratio > 1 ? AMBER : TEAL) : c.raised, opacity: sw ? 0.3 : 1, stroke: c.border }, svg);
      txt(svg, (F.X(0) + F.X(N)) / 2, 18, sw ? 'medium switched: permittivity ×' + (ratio < 1 ? '¼' : ratio) + ' everywhere, all at once' : 'before the switch: pulse moving right →', { size: fs(9.5), fill: c.ink2, weight: 600 });
      if (sw && step > tSw + 200) { txt(svg, F.X(80), F.Y(ym * 0.8), '← time-reflected', { anchor: 'start', size: fs(9.5), fill: PURPLE }); txt(svg, F.X(N - 80), F.Y(ym * 0.8), 'forward →', { anchor: 'end', size: fs(9.5), fill: PURPLE }); }
    }
    function write() {
      var k = coef();
      out.innerHTML = 'After the switch, the pulse splits: a forward wave with amplitude <strong>' + sig(k.f, 3) + '</strong> and a backward, <strong>time-reflected</strong> wave with amplitude <strong>' + sig(Math.abs(k.b), 3) + '</strong>' + (k.b < 0 ? ' (inverted)' : '') + '. Both keep the same wavelength, but their frequency changes by a factor <strong>' + sig(k.w, 3) + '</strong>.' +
        NOTE + 'At an ordinary boundary in space, frequency is conserved and wavelength changes. At a boundary in <em>time</em>, the roles swap: the change is everywhere at once, so wavelength (momentum) is conserved while frequency (energy) changes, and a wave runs backwards as if time were reversed. This is a genuine one-dimensional Maxwell simulation; the amplitudes follow from continuity of D and B at the switch. Making the change fast enough and large enough at optical frequencies is the challenge.</span>';
    }
    reset(); draw(); write();
    FIG.animate(figEl, function () {
      if (!running) return;
      advance(per); draw();
      if (step >= tSw + (ratio < 1 ? 600 : 1140)) { reset(); }
    });
    onResize(draw);
    onTheme(draw);
  };

  /* Thin layers and phase matching */
  FIG['fig-nlo-thin'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Lc = 3.5, lgL = -0.5, res = false;
    var row = div('', container); row.style.cssText = ROW_CSS;
    choices(row, ['No resonance', 'With a resonance (×10⁴)'], 0, function (i) { res = i === 1; draw(); write(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nlo-thin-l', label: 'Thickness (log₁₀ μm)', min: -3.2, max: 4, step: 0.05, value: lgL, onChange: function (v) { lgL = v; draw(); write(); } });
    FIG.slider(ctr, { id: 'nlo-thin-c', label: 'Coherence length (μm)', min: 1, max: 30, step: 0.5, value: Lc, onChange: function (v) { Lc = v; draw(); write(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function mis(L) { var dk = Math.PI / Lc, s = Math.sin(dk * L / 2) / (dk / 2); return s * s; }
    function pm(L) { return L * L; }
    function qpm(L) { return L < Lc ? mis(L) : Math.pow(2 / Math.PI, 2) * L * L; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 300, 'Second-harmonic power against thickness of the nonlinear material, from a single atomic layer to a centimetre, with and without phase matching'), svg = A.svg, fs = A.fs, W = A.W;
      var F = frame(svg, c, fs, { L: 54, R: W - 16, T: 14, B: 236, x0: 1e-4, x1: 1e4, y0: 1e-10, y1: 1e10, logX: true, logY: true, xt: [[1e-3, '1 nm'], [1e-1, '100 nm'], [1e1, '10 μm'], [1e3, '1 mm'], [1e4, '1 cm']], yt: logTicks(-10, 10, 5), xl: 'thickness of nonlinear material', yl: 'SH power (relative)' });
      [[6.5e-4, 1e-3, 'monolayer', GREEN], [5e-2, 1, 'metasurface', GREEN], [1e3, 1e4, 'chip waveguide', BLUE]].forEach(function (z) {
        el('rect', { x: F.X(z[0]), y: 14, width: Math.max(3, F.X(z[1]) - F.X(z[0])), height: 222, fill: z[3], opacity: 0.08 }, svg);
        txt(svg, (F.X(z[0]) + F.X(z[1])) / 2, 229, z[2], { size: fs(9), fill: z[3], weight: 600 });
      });
      function curve(fn, col, w, dash) { var p = []; for (var lg = -4; lg <= 4.0001; lg += 0.004) { var L = Math.pow(10, lg), f = fn(L); if (isNaN(f)) continue; var v = Math.max(1e-10, Math.min(1e10, f)); p.push([F.X(L), F.Y(v)]); } line(svg, p, col, w, dash ? { 'stroke-dasharray': '5 4' } : null); }
      curve(pm, c.muted, 1.4, true);
      curve(qpm, BLUE, 2.2);
      curve(mis, RED, 1.6);
      if (res) curve(function (L) { return L < 2 ? mis(L) * 1e4 : NaN; }, GREEN, 2.4);
      var L0 = Math.pow(10, lgL);
      el('line', { x1: F.X(L0), y1: 14, x2: F.X(L0), y2: 236, stroke: AMBER, 'stroke-width': 1.5 }, svg);
      txt(svg, F.X(2e-4), F.Y(3e8), 'dashed: perfect phase matching', { anchor: 'start', size: fs(9), fill: c.muted });
      txt(svg, F.X(2e-4), F.Y(3e6), 'blue: quasi-phase-matched', { anchor: 'start', size: fs(9), fill: BLUE });
      txt(svg, F.X(2e-4), F.Y(3e4), 'red: not phase-matched', { anchor: 'start', size: fs(9), fill: RED });
      if (res) txt(svg, F.X(2e-4), F.Y(3e2), 'green: thin resonant film', { anchor: 'start', size: fs(9), fill: GREEN });
    }
    function write() {
      var L = Math.pow(10, lgL), r = mis(L) / pm(L), lab = L < 1e-3 ? sig(L * 1e3, 2) + ' nm' : L < 1 ? sig(L * 1e3, 3) + ' nm' : L < 1000 ? sig(L, 3) + ' μm' : sig(L / 1000, 3) + ' mm';
      out.innerHTML = 'At a thickness of <strong>' + lab + '</strong>, the unmatched material gives <strong>' + sig(r * 100, 3) + '%</strong> of what perfect phase matching would. ' + (L < Lc / 5 ? 'For layers much thinner than the coherence length, <strong>phase matching hardly matters</strong>: the waves have no room to drift out of step.' : L < 3 * Lc ? 'Near the coherence length, the mismatch starts to bite.' : 'Without phase matching, the signal just oscillates; with it, the signal keeps growing as the square of the length.') +
        NOTE + 'Thin films, metasurfaces and 2D materials escape the phase-matching problem of Part 3, but they pay for it with tiny interaction lengths: a 100 nm layer gives less than a billionth of the power of a centimetre-long quasi-phase-matched waveguide. Resonances, which trap light so that it passes many times and builds up in intensity, are how flat optics fights back' + (res ? '; the green curve shows a resonance boosting a thin film ten-thousandfold, the size of gain reported for recent van der Waals microcavities' : '') + '. Same material and intensity assumed throughout; real waveguides also confine light to a smaller area.</span>';
    }
    draw(); write();
    onResize(draw);
    onTheme(draw);
  };

  /* A catalogue of recent results */
  FIG['fig-nlo-recent'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var cats = ['All', 'Chips', 'Flat and 2D', 'Time-varying', 'Quantum', 'Extreme and computing'], cur = 0;
    var cc = [c0(), BLUE, GREEN, PURPLE, TEAL, AMBER];
    function c0() { return '#64748b'; }
    var items = [
      ['2016', 2, 'Epsilon-near-zero nonlinearity', 'Indium tin oxide near the wavelength where its permittivity crosses zero gives a refractive index change of about 0.7, hundreds of times the usual Kerr effect.'],
      ['2016', 2, 'Phase matching in a 2D crystal', 'In 3R-stacked MoS₂, the layers’ contributions add in phase, so SHG grows as the square of the number of layers.'],
      ['2018', 1, 'Thin-film lithium niobate SHG', 'Periodically poled nanowaveguides convert 53% of 220 mW into the second harmonic in 4 mm; normalized efficiency 2600% W⁻¹cm⁻².'],
      ['2020', 1, 'Turnkey microcombs', 'A semiconductor laser butt-coupled to a silicon nitride ring forms solitons the moment it is switched on.'],
      ['2021', 1, 'A 30 μW optical parametric oscillator', 'A periodically poled lithium niobate microring oscillates at microwatt pump powers.'],
      ['2022', 1, 'Parametric gain above 50 dB/cm', 'Dispersion-engineered lithium niobate nanowaveguides amplify femtosecond pulses enormously over millimetres.'],
      ['2022', 2, 'Quantum light from metasurfaces', 'Resonant lithium niobate metasurfaces emit photon pairs at several wavelengths at once, from a film less than a micrometre thick.'],
      ['2023', 3, 'Time reflection', 'A microwave transmission line switched in under a nanosecond reflects waves backwards in time, with broadband frequency translation.'],
      ['2023', 3, 'Double-slit time diffraction', 'Two femtosecond switchings of an indium tin oxide mirror make light interfere in frequency, the time analogue of Young’s experiment.'],
      ['2023', 4, 'Frequency-dependent squeezing in LIGO', 'A 300 m filter cavity rotates the squeezed state with frequency, lowering quantum noise across the band.'],
      ['2023', 5, 'Nonlinear optical neural networks', 'A multilayer optical network with nonlinear activations compresses images before they reach a camera.'],
      ['2025', 4, 'Modular photonic quantum computer', 'Dozens of chips generate and network squeezed-light cluster states for fault-tolerant architectures.'],
      ['2025', 2, 'Quasi-phase matching in layered crystals', 'Preprints report stacking or poling of van der Waals crystals to quasi-phase-match SHG and photon-pair generation.'],
      ['2025', 5, 'Attosecond records', 'High-harmonic sources report isolated pulses of 25 as, and in 2026 of 18 as, near the atomic unit of time.'],
      ['2026', 2, 'All-van der Waals microcavities', 'Resonators carved from layered crystals reach quality factors above a million; reported SHG enhancement around ten thousand times earlier records.'],
      ['2026', 1, 'Isolator by quantum frequency conversion', 'A χ⁽²⁾ waveguide gives 34 dB of isolation with 0.8 dB insertion loss, and a four-port circulator, without magnets.'],
      ['2026', 3, 'A photonic time crystal', 'A plasmonic metamaterial driven by light at about 0.77 THz shows periodic temporal modulation of its optical properties.'],
      ['2026', 3, 'Towards optical time crystals', 'Preprints report sub-cycle time refraction with order-one index changes at optical frequencies, and momentum band gaps.']
    ];
    var row = div('', container); row.style.cssText = ROW_CSS;
    choices(row, cats, 0, function (i) { cur = i; render(); });
    var list = div('', container);
    list.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:0.6rem;';
    var out = div('', container); out.style.cssText = READ_CSS;
    function render() {
      list.innerHTML = '';
      var n = 0;
      items.forEach(function (it) {
        if (cur && it[1] !== cur) return; n++;
        var card = div('', list);
        card.style.cssText = 'border:1px solid var(--border);border-left:4px solid ' + cc[it[1]] + ';border-radius:var(--radius-sm);padding:0.55rem 0.7rem;background:var(--surface-raised);font-family:var(--font-sans);';
        card.innerHTML = '<div style="font-size:0.78rem;color:var(--ink-muted);">' + it[0] + ' · ' + cats[it[1]] + '</div><div style="font-weight:600;color:var(--ink);font-size:0.92rem;margin:0.15rem 0 0.25rem;">' + it[2] + '</div><div style="font-size:0.84rem;line-height:1.45;color:var(--ink-secondary);">' + it[3] + '</div>';
      });
      out.innerHTML = 'Showing <strong>' + n + '</strong> of ' + items.length + ' results from 2016 to 2026.' + NOTE + 'A selection, not a complete survey. Results from 2025 and 2026 are recent; several are preprints or press-released figures that other groups have yet to reproduce, so treat their numbers as provisional. Sources are listed in the references.</span>';
    }
    render();
  };

  FIG['fig-quiz-nlo12'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, mixQuiz([
      { question: 'Thin-film lithium niobate waveguides are efficient mainly because…', options: ['They are hotter', 'They confine light to a tiny area over long lengths, with quasi-phase matching', 'They avoid χ⁽²⁾', 'They use no pump'], answer: 1, explanation: 'Efficiency scales as length squared over area.' },
      { question: 'Why do metasurfaces and 2D materials not need phase matching?', options: ['They are much thinner than the coherence length', 'They have no χ⁽²⁾', 'They are magnetic', 'They are always resonant'], answer: 0, explanation: 'The waves have no room to drift out of step.' },
      { question: 'The price of very thin nonlinear layers is…', options: ['Tiny interaction length, so low efficiency unless resonances help', 'They melt', 'Infinite efficiency', 'They only work in vacuum'], answer: 0, explanation: 'Resonances build up the field to compensate.' },
      { question: 'Epsilon-near-zero materials are interesting because…', options: ['Their permittivity is very large', 'Near zero permittivity, small changes give a very large change in refractive index', 'They are perfect mirrors', 'They have no electrons'], answer: 1, explanation: 'Indium tin oxide showed index changes of order one.' },
      { question: 'At a boundary in time (a sudden change of the whole medium)…', options: ['Frequency is conserved and wavelength changes', 'Wavelength is conserved and frequency changes', 'Nothing changes', 'Light stops'], answer: 1, explanation: 'The reverse of an ordinary boundary in space.' },
      { question: 'A time-reflected wave travels…', options: ['Forward, faster', 'Backward, retracing the original wave', 'Upward', 'Nowhere'], answer: 1, explanation: 'Like a time-reversed copy of the wave.' },
      { question: 'A photonic time crystal is a medium whose properties are…', options: ['Periodic in space', 'Periodic in time', 'Random', 'Constant'], answer: 1, explanation: 'It produces band gaps in momentum rather than in frequency.' },
      { question: 'Optical isolators usually rely on magneto-optic materials. A 2026 chip used instead…', options: ['Gravity', 'Quantum frequency conversion in a χ⁽²⁾ waveguide', 'Sound in air', 'A mechanical shutter'], answer: 1, explanation: 'Nonlinear mixing breaks the symmetry between directions.' },
      { question: 'Optical neural networks need nonlinear optics because…', options: ['Linear optics alone cannot provide the activation functions', 'They need heat', 'Light is too slow', 'Lenses are nonlinear'], answer: 0, explanation: 'Without nonlinearity, many layers collapse into one.' },
      { question: 'Results from the past year or two should be read with care because…', options: ['They are always wrong', 'Some are preprints or press figures not yet reproduced', 'Physics changes every year', 'Journals are unreliable'], answer: 1, explanation: 'Science is self-correcting, but that takes time.' }
    ]));
  };

})();
