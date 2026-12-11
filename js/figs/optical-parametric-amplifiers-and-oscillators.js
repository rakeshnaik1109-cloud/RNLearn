/* ==========================================================================
   RNLearn — Parametric Amplifiers and Oscillators (When Light Meets Light, Part 5)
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

  var NLO_PART = 5;
  FIG['fig-nlo-map'] = function (figEl) { seriesMap(figEl); };

  FIG['fig-nlo5-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Theory', color: AMBER },
      { name: 'Oscillators', color: BLUE },
      { name: 'Ultrafast and terahertz', color: GREEN }
    ], [
      { year: '1962', icon: '📐', era: 0, sec: 3, title: 'Parametric gain predicted', text: 'Norman Kroll, Sergei Akhmanov and Rem Khokhlov, and others show that a pump wave can amplify light at lower frequencies.' },
      { year: '1965', icon: '📈', era: 0, sec: 3, title: 'Gain measured', text: 'Charles Wang and George Racette measure optical parametric gain accompanying difference-frequency generation.' },
      { year: '1965', icon: '🔁', era: 1, sec: 5, title: 'First OPO', text: 'Joseph Giordmaine and Robert Miller at Bell Labs build the first optical parametric oscillator, in lithium niobate.' },
      { year: '1967', icon: '✨', era: 1, sec: 4, title: 'Parametric fluorescence', text: 'Stephen Harris, Martin Oshman and Robert Byer observe photons spontaneously splitting in a pumped crystal.' },
      { year: '1968', icon: '♾️', era: 1, sec: 5, title: 'Continuous OPO', text: 'Smith and colleagues at Bell Labs run a parametric oscillator continuously.' },
      { year: '1992', icon: '⏱️', era: 2, sec: 7, title: 'OPCPA', text: 'Dubietis, Jonušauskas and Piskarskas in Vilnius amplify stretched femtosecond pulses parametrically.' },
      { year: '1995', icon: '🌈', era: 1, sec: 6, title: 'PPLN oscillators', text: 'Periodically poled lithium niobate makes efficient, widely tunable OPOs routine.' },
      { year: '2002', icon: '📶', era: 2, sec: 7, title: 'Tilted pulse fronts', text: 'János Hebling and colleagues match velocities by tilting the pulse front, making intense terahertz pulses in lithium niobate.' },
      { year: '2000s', icon: '🧪', era: 2, sec: 7, title: 'Tunable femtosecond light', text: 'Ultrafast parametric amplifiers become standard tools in chemistry and biology laboratories.' },
      { year: '2021', icon: '🔬', era: 1, sec: 9, title: 'Microwatt thresholds', text: 'Ring-resonator OPOs on lithium niobate chips oscillate with only tens of microwatts of pump (Part 12).' }
    ]);
  };

  /* Parametric gain */
  FIG['fig-nlo-opa'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Gam = 2, dk = 0;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nlo-opa-g', label: 'Gain coefficient Γ (per cm, grows as √pump intensity)', min: 0.5, max: 4, step: 0.1, value: Gam, onChange: function (v) { Gam = v; draw(); write(); } });
    FIG.slider(ctr, { id: 'nlo-opa-k', label: 'Phase mismatch Δk (per cm)', min: 0, max: 8, step: 0.1, value: dk, onChange: function (v) { dk = v; draw(); write(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function gain(L) {
      var g2 = Gam * Gam - dk * dk / 4;
      if (g2 > 1e-9) { var g = Math.sqrt(g2), s = Math.sinh(g * L); return 1 + Gam * Gam / g2 * s * s; }
      if (g2 < -1e-9) { var gg = Math.sqrt(-g2), s2 = Math.sin(gg * L); return 1 + Gam * Gam / (-g2) * s2 * s2; }
      return 1 + Gam * Gam * L * L;
    }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 270, 'Signal gain of an optical parametric amplifier against crystal length on a logarithmic scale'), svg = A.svg, fs = A.fs, W = A.W;
      var F = frame(svg, c, fs, { L: 56, R: W - 16, T: 14, B: 226, x0: 0, x1: 2, y0: 1, y1: 1e6, logY: true, xt: ticks(0, 2, 0.5), yt: logTicks(0, 6, 1), xl: 'crystal length (cm)', yl: 'signal gain' });
      var p = [], q = [], r = [];
      for (var L = 0; L <= 2.0001; L += 0.01) { var G = gain(L); p.push([F.X(L), F.Y(Math.min(1e6, G))]); var Gi = G - 1; if (Gi > 1) q.push([F.X(L), F.Y(Math.min(1e6, Gi))]); r.push([F.X(L), F.Y(Math.min(1e6, Math.max(1, Math.exp(2 * Gam * L) / 4)))]); }
      line(svg, r, c.faint, 1.4, { 'stroke-dasharray': '5 4' });
      line(svg, q, AMBER, 2);
      line(svg, p, BLUE, 2.6);
      txt(svg, W - 20, 30, 'blue: signal   amber: idler created', { anchor: 'end', size: fs(9.5), fill: c.ink2 });
      txt(svg, W - 20, 46, 'dashed: exponential growth, e²ᐧᴳᴸ/4', { anchor: 'end', size: fs(9), fill: c.muted });
    }
    function write() {
      var G1 = gain(1), G2 = gain(2);
      out.innerHTML = 'After 1 cm the signal is amplified <strong>' + sci(G1, 3) + ' times</strong>; after 2 cm, <strong>' + sci(G2, 3) + ' times</strong>. ' + (dk / 2 >= Gam ? 'The mismatch now exceeds the gain: the waves drift out of step faster than they grow, and the signal merely oscillates.' : 'Each signal photon added comes with an idler photon, so the idler grows almost as fast from nothing.') +
        NOTE + 'With perfect phase matching the gain is cosh²(Γ<em>L</em>), which soon becomes exponential. Γ grows with the square root of the pump intensity and with the nonlinear coefficient. A mismatch reduces the effective gain to √(Γ² − Δk²/4), so gain is high only for wavelengths near phase matching: this sets the amplifier’s bandwidth.</span>';
    }
    draw(); write();
    onResize(draw);
    onTheme(draw);
  };

  /* OPO threshold */
  FIG['fig-nlo-opo'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var loss = 4, P = 3;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nlo-opo-l', label: 'Round-trip loss of each resonated wave (%)', min: 1, max: 20, step: 0.5, value: loss, onChange: function (v) { loss = v; draw(); write(); } });
    FIG.slider(ctr, { id: 'nlo-opo-p', label: 'Pump power (W)', min: 0, max: 10, step: 0.05, value: P, onChange: function (v) { P = v; draw(); write(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    var K = 0.0025;
    function thD() { return K * Math.pow(loss / 4, 2) * 4; }
    function thS() { return K * (loss / 4) * 4 * 50; }
    function outD(p) { var t = thD(); return p <= t ? 0 : Math.min(p, 4 * t * (Math.sqrt(p / t) - 1)); }
    function outS(p) { var t = thS(); if (p <= t) return 0; var N = p / t, lo = 1e-6, hi = Math.PI - 1e-6; for (var k = 0; k < 50; k++) { var m = (lo + hi) / 2, eta = Math.pow(Math.sin(m), 2); if (m * m / eta < N) lo = m; else hi = m; } return p * Math.pow(Math.sin((lo + hi) / 2), 2); }
    function draw() {
      var c = C(), wide = (svgWrap.clientWidth || container.clientWidth || 700) >= 560, H = wide ? 280 : 470;
      var A = newSVG(svgWrap, container, H, 'An optical parametric oscillator cavity, and its output power against pump power for singly and doubly resonant designs'), svg = A.svg, fs = A.fs, W = A.W;
      var cw = wide ? Math.round(W * 0.4) : W, cy = 70;
      el('rect', { x: 30, y: cy - 30, width: 8, height: 60, fill: c.ink2 }, svg);
      el('rect', { x: cw - 38, y: cy - 30, width: 8, height: 60, fill: c.ink2 }, svg);
      el('rect', { x: cw / 2 - 40, y: cy - 16, width: 80, height: 32, fill: TEAL, opacity: 0.35, stroke: TEAL }, svg);
      txt(svg, cw / 2, cy + 4, 'crystal', { size: fs(9.5), fill: c.ink2 });
      el('line', { x1: 4, y1: cy - 4, x2: cw - 4, y2: cy - 4, stroke: GREEN, 'stroke-width': 3 }, svg);
      var on = P > Math.min(thD(), thS());
      if (on) { el('line', { x1: 38, y1: cy + 6, x2: cw - 4, y2: cy + 6, stroke: RED, 'stroke-width': 2.5 }, svg); el('line', { x1: 38, y1: cy + 12, x2: cw - 4, y2: cy + 12, stroke: PURPLE, 'stroke-width': 2, 'stroke-dasharray': '6 3' }, svg); }
      txt(svg, 6, cy - 40, 'pump in', { anchor: 'start', size: fs(9), fill: GREEN });
      txt(svg, cw - 4, cy + 32, on ? 'signal and idler out' : 'below threshold: no output', { anchor: 'end', size: fs(9), fill: on ? RED : c.muted });
      txt(svg, cw / 2, cy - 40, 'mirrors reflect the signal (and idler)', { size: fs(9), fill: c.muted });
      var g = el('g', { transform: wide ? 'translate(' + cw + ',0)' : 'translate(0,130)' }, svg), gw = wide ? W - cw : W;
      var F = frame(g, c, fs, { L: 52, R: gw - 14, T: 14, B: (wide ? 280 : 340) - 46, x0: 0, x1: 10, y0: 0, y1: 10, xt: ticks(0, 10, 2), yt: ticks(0, 10, 2), xl: 'pump power (W)', yl: 'signal + idler out (W)' });
      el('line', { x1: F.X(0), y1: F.Y(0), x2: F.X(10), y2: F.Y(10), stroke: c.border, 'stroke-dasharray': '3 3' }, g);
      var d = [], s = [];
      for (var p = 0; p <= 10.0001; p += 0.02) { d.push([F.X(p), F.Y(outD(p))]); s.push([F.X(p), F.Y(outS(p))]); }
      line(g, d, BLUE, 2.4); line(g, s, AMBER, 2.4);
      el('line', { x1: F.X(P), y1: F.Y(0), x2: F.X(P), y2: F.Y(10), stroke: GREEN, 'stroke-dasharray': '4 3' }, g);
      txt(g, F.X(0.3), F.Y(9.3), 'blue: doubly resonant', { anchor: 'start', size: fs(9.5), fill: BLUE });
      txt(g, F.X(0.3), F.Y(8.4), 'amber: singly resonant', { anchor: 'start', size: fs(9.5), fill: AMBER });
    }
    function write() {
      out.innerHTML = 'With ' + loss + '% loss per round trip, the <strong>doubly resonant</strong> OPO (mirrors reflect both signal and idler) starts at <strong>' + sig(thD() * 1000, 2) + ' mW</strong>; the <strong>singly resonant</strong> one (only the signal is kept) needs <strong>' + sig(thS(), 2) + ' W</strong>. At ' + P.toFixed(2) + ' W of pump they give ' + sig(outD(P), 2) + ' W and ' + sig(outS(P), 2) + ' W.' +
        NOTE + 'Far above threshold the efficiency of both falls again, as signal and idler begin converting back into pump light. Like a laser, an OPO oscillates when the gain per round trip exceeds the loss. But it stores no energy in the crystal: the gain exists only while the pump is present. A doubly resonant OPO has a much lower threshold, since its threshold scales as the product of the two losses, but it is finicky, because both waves must fit the cavity at once. A singly resonant OPO is stable and easy to tune. Illustrative numbers for a continuous OPO.</span>';
    }
    draw(); write();
    onResize(draw);
    onTheme(draw);
  };

  /* Tuning curve of a PPLN OPO */
  FIG['fig-nlo-opotune'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Lam = 30.5, lp = 1.064;
    function n(l) { var q = l * l; return Math.sqrt(1 + 2.2454 * q / (q - 0.01242) + 1.3005 * q / (q - 0.05313) + 6.8972 * q / (q - 331.33)); }
    function per(ls) { var li = 1 / (1 / lp - 1 / ls); return 1 / (n(lp) / lp - n(ls) / ls - n(li) / li); }
    function sigFor(L) { var a = 1.33, b = 2.128; if (L > per(2.128)) return null; for (var k = 0; k < 60; k++) { var m = (a + b) / 2; if (per(m) < L) a = m; else b = m; } return (a + b) / 2; }
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nlo-ot-p', label: 'Poling period Λ (μm)', min: 25.5, max: 32.6, step: 0.02, value: Lam, onChange: function (v) { Lam = v; draw(); write(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 280, 'Signal and idler wavelengths of an optical parametric oscillator pumped at 1064 nanometres, against the poling period of the crystal'), svg = A.svg, fs = A.fs, W = A.W;
      var F = frame(svg, c, fs, { L: 52, R: W - 16, T: 14, B: 232, x0: 25.5, x1: 32.8, y0: 1.2, y1: 5.2, xt: ticks(26, 32, 1), yt: ticks(1.5, 5, 0.5), xl: 'poling period (μm)', yl: 'wavelength (μm)' });
      var s = [], i = [];
      for (var ls = 1.33; ls <= 2.128; ls += 0.005) { var L = per(ls), li = 1 / (1 / lp - 1 / ls); if (L >= 25.5 && L <= 32.8) { s.push([F.X(L), F.Y(ls)]); if (li <= 5.2) i.push([F.X(L), F.Y(li)]); } }
      s.push([F.X(per(2.128)), F.Y(2.128)]);
      line(svg, s, RED, 2.4); line(svg, i, PURPLE, 2.4);
      txt(svg, F.X(26), F.Y(1.45), 'signal', { anchor: 'start', size: fs(10), fill: RED, weight: 600 });
      txt(svg, F.X(26.6), F.Y(4.6), 'idler', { anchor: 'start', size: fs(10), fill: PURPLE, weight: 600 });
      el('rect', { x: F.X(25.5), y: F.Y(5.2), width: F.X(32.8) - F.X(25.5), height: F.Y(4.5) - F.Y(5.2), fill: c.faint, opacity: 0.18 }, svg);
      txt(svg, F.X(32.6), F.Y(5.0), 'crystal starts to absorb', { anchor: 'end', size: fs(9), fill: c.muted });
      var ls0 = sigFor(Lam);
      el('line', { x1: F.X(Lam), y1: F.Y(1.2), x2: F.X(Lam), y2: F.Y(5.2), stroke: AMBER, 'stroke-dasharray': '4 3', 'stroke-width': 1.8 }, svg);
      if (ls0) { var li0 = 1 / (1 / lp - 1 / ls0); el('circle', { cx: F.X(Lam), cy: F.Y(ls0), r: 5, fill: RED }, svg); if (li0 <= 5.2) el('circle', { cx: F.X(Lam), cy: F.Y(li0), r: 5, fill: PURPLE }, svg); }
    }
    function write() {
      var ls0 = sigFor(Lam);
      if (!ls0) { out.innerHTML = 'At Λ = ' + Lam.toFixed(2) + ' μm no pair of wavelengths is phase-matched: the period is beyond <strong>degeneracy</strong>, where signal and idler would both be 2128 nm.' + NOTE + 'Choose a shorter period.</span>'; return; }
      var li0 = 1 / (1 / lp - 1 / ls0);
      out.innerHTML = 'With Λ = ' + Lam.toFixed(2) + ' μm, a 1064 nm pump splits into a <strong>' + Math.round(ls0 * 1000) + ' nm signal</strong> and a <strong>' + sig(li0, 3) + ' μm idler</strong>. Check: 1/1.064 = 1/' + sig(ls0, 4) + ' + 1/' + sig(li0, 4) + '.' +
        NOTE + 'Calculated for magnesium-doped lithium niobate at room temperature. Near degeneracy (about 32.6 μm) a small change of period swings the wavelengths widely. Away from it, the idler reaches the 3–4 μm band where many molecules absorb, which is why PPLN OPOs are widely used for gas sensing and spectroscopy.</span>';
    }
    draw(); write();
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-nlo5'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, mixQuiz([
      { question: 'In optical parametric amplification, a strong pump…', options: ['Is reflected', 'Gives up photons that split into a signal photon and an idler photon', 'Heats the crystal to make light', 'Changes the crystal permanently'], answer: 1, explanation: 'ωp = ωs + ωi.' },
      { question: 'A 532 nm pump splitting into an 800 nm signal gives an idler at about…', options: ['1064 nm', '1588 nm', '666 nm', '268 nm'], answer: 1, explanation: '1/λi = 1/532 − 1/800.' },
      { question: 'With perfect phase matching, parametric gain grows with crystal length…', options: ['Linearly', 'Roughly exponentially, as cosh²(ΓL)', 'Not at all', 'As 1/L'], answer: 1, explanation: 'The gain soon becomes exponential.' },
      { question: 'The parametric gain coefficient Γ grows as…', options: ['The pump intensity squared', 'The square root of the pump intensity', 'The crystal temperature', 'The signal power'], answer: 1, explanation: 'Γ ∝ d√Ip.' },
      { question: 'Who built the first optical parametric oscillator in 1965?', options: ['Maiman', 'Giordmaine and Miller', 'Franken', 'Strickland and Mourou'], answer: 1, explanation: 'In lithium niobate at Bell Labs.' },
      { question: 'An OPO differs from a laser because…', options: ['It has no mirrors', 'It stores no energy in the medium: gain exists only while the pump is present', 'It cannot be tuned', 'It needs no pump'], answer: 1, explanation: 'The crystal is a go-between, not an energy store.' },
      { question: 'A doubly resonant OPO has…', options: ['A higher threshold than a singly resonant one', 'A lower threshold, but is harder to keep stable', 'No threshold', 'No idler'], answer: 1, explanation: 'Its threshold scales as the product of the two losses.' },
      { question: 'An OPO is tuned by changing…', options: ['Only the pump colour', 'The phase-matching condition: angle, temperature or poling period', 'The mirror size', 'Nothing'], answer: 1, explanation: 'Which pair of wavelengths is phase-matched sets the output.' },
      { question: 'At degeneracy, signal and idler…', options: ['Vanish', 'Have equal wavelengths, twice the pump wavelength', 'Have the pump wavelength', 'Are in the ultraviolet'], answer: 1, explanation: 'For a 1064 nm pump, both at 2128 nm.' },
      { question: 'Making 1 THz waves by mixing two 1550 nm lasers is inefficient because…', options: ['Crystals melt', 'Each terahertz photon carries less than 1% of a pump photon’s energy (Manley–Rowe)', 'Terahertz waves travel faster', 'It is impossible'], answer: 1, explanation: 'The energy fraction is ωTHz/ωpump.' }
    ]));
  };

})();
