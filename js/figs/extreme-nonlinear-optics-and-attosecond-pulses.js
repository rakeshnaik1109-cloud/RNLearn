/* ==========================================================================
   RNLearn — Extreme Nonlinear Optics (When Light Meets Light, Part 10)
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

  var NLO_PART = 10;
  FIG['fig-nlo-map'] = function (figEl) { seriesMap(figEl); };

  FIG['fig-nlo10-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Intense lasers', color: RED },
      { name: 'Strong-field physics', color: AMBER },
      { name: 'Attosecond science', color: PURPLE }
    ], [
      { year: '1965', icon: '🚇', era: 1, sec: 4, title: 'Tunnel ionization', text: 'Leonid Keldysh shows how a strong light field can let an electron tunnel out of an atom.' },
      { year: '1979', icon: '⚡', era: 1, sec: 4, title: 'Above-threshold ionization', text: 'Pierre Agostini and colleagues find electrons absorbing more photons than needed to escape.' },
      { year: '1985', icon: '🔧', era: 0, sec: 3, title: 'Chirped pulse amplification', text: 'Donna Strickland and Gérard Mourou stretch, amplify and recompress laser pulses.' },
      { year: '1987', icon: '🎵', era: 1, sec: 5, title: 'High harmonics', text: 'Charles Rhodes’s group in Chicago sees harmonics up to the 17th order from neon.' },
      { year: '1988', icon: '📊', era: 1, sec: 5, title: 'The plateau', text: 'Anne L’Huillier and colleagues at Saclay find harmonics of equal strength stretching to high orders.' },
      { year: '1993', icon: '🪃', era: 1, sec: 4, title: 'The three-step model', text: 'Paul Corkum, and Kenneth Kulander’s group, explain harmonics by electrons leaving and returning.' },
      { year: '2001', icon: '⏱️', era: 2, sec: 6, title: 'Attosecond pulses', text: 'Pierre Agostini’s and Ferenc Krausz’s groups measure trains and single pulses of attoseconds.' },
      { year: '2011', icon: '💎', era: 2, sec: 7, title: 'Harmonics from crystals', text: 'Shambhu Ghimire, David Reis and colleagues generate high harmonics in a zinc oxide crystal.' },
      { year: '2017', icon: '🏁', era: 2, sec: 6, title: '43 attoseconds', text: 'Hans Jakob Wörner’s group in Zurich measures soft X-ray pulses 43 as long.' },
      { year: '2018', icon: '🏅', era: 0, sec: 3, title: 'Nobel Prize for CPA', text: 'Strickland and Mourou share the Nobel Prize in Physics with Arthur Ashkin.' },
      { year: '2021', icon: '🔥', era: 0, sec: 7, title: '10²³ W/cm²', text: 'A petawatt laser in Korea focuses light to an intensity above 10²³ watts per square centimetre.' },
      { year: '2023', icon: '🏅', era: 2, sec: 6, title: 'Nobel Prize for attoseconds', text: 'Agostini, Krausz and L’Huillier share the Nobel Prize in Physics.' }
    ]);
  };

  /* Chirped pulse amplification: stretch, amplify, compress */
  FIG['fig-nlo-cpa'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lgS = 4, lgE = 0, tau = 30e-15, area = 1, lim = 5e9, E0 = 1e-9;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nlo-cpa-s', label: 'Stretch factor (log₁₀)', min: 0, max: 5, step: 0.1, value: lgS, onChange: function (v) { lgS = v; draw(); write(); } });
    FIG.slider(ctr, { id: 'nlo-cpa-e', label: 'Amplified energy (log₁₀ joules)', min: -3, max: 1.5, step: 0.1, value: lgE, onChange: function (v) { lgE = v; draw(); write(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function fmtT(t) { return t < 1e-12 ? sig(t * 1e15, 3) + ' fs' : t < 1e-9 ? sig(t * 1e12, 3) + ' ps' : sig(t * 1e9, 3) + ' ns'; }
    function fmtP(p) { var u = [[1e15, 'PW'], [1e12, 'TW'], [1e9, 'GW'], [1e6, 'MW'], [1e3, 'kW'], [1, 'W']]; for (var i = 0; i < u.length; i++) if (p >= u[i][0]) return sig(p / u[i][0], 3) + ' ' + u[i][1]; return sig(p, 3) + ' W'; }
    function vals() { var S = Math.pow(10, lgS), E = Math.pow(10, lgE), ts = tau * S; return { S: S, E: E, ts: ts, pOsc: E0 / tau, pStr: E0 / ts, pAmp: E / ts, pOut: E / tau }; }
    function draw() {
      var c = C(), v = vals(), wide = (svgWrap.clientWidth || container.clientWidth || 700) >= 560, H = wide ? 250 : 470;
      var A = newSVG(svgWrap, container, H, 'A laser pulse at four stages of chirped pulse amplification: from the oscillator, stretched, amplified and compressed'), svg = A.svg, fs = A.fs, W = A.W;
      var stages = [['1. oscillator', tau, v.pOsc, false], ['2. stretched', v.ts, v.pStr, true], ['3. amplified', v.ts, v.pAmp, true], ['4. compressed', tau, v.pOut, false]];
      var bad = v.pAmp / area > lim;
      stages.forEach(function (st, i) {
        var col = wide ? i : i % 2, rw = wide ? 0 : Math.floor(i / 2), pw = wide ? W / 4 : W / 2, ph = wide ? 210 : 200;
        var x0 = col * pw + 8, y0 = rw * (ph + 26) + 8, x1 = x0 + pw - 16, yb = y0 + ph - 50;
        el('rect', { x: x0, y: y0, width: x1 - x0, height: ph - 10, rx: 6, fill: c.raised, stroke: (i === 2 && bad) ? RED : c.border, 'stroke-width': (i === 2 && bad) ? 2.5 : 1 }, svg);
        txt(svg, (x0 + x1) / 2, y0 + 16, st[0], { size: fs(10), fill: c.ink, weight: 600 });
        var amp = Math.max(0.06, (Math.log10(st[2]) - 3) / 13), ah = amp * (yb - y0 - 30), wpx = st[3] ? (x1 - x0) * 0.42 : (x1 - x0) * 0.06;
        var mid = (x0 + x1) / 2, ncyc = st[3] ? 26 : 6, pts = [];
        for (var k = 0; k <= 400; k++) {
          var u = -1 + 2 * k / 400, xx = mid + u * (x1 - x0) * 0.46, env = Math.exp(-Math.pow((xx - mid) / wpx, 2) * 2), ph2 = st[3] ? (u * ncyc * Math.PI * (1.6 + 0.9 * u)) : u * ncyc * Math.PI * 8;
          pts.push([xx, yb - ah * env * (0.5 + 0.5 * Math.cos(ph2))]);
        }
        if (st[3]) {
          for (var s2 = 0; s2 < pts.length - 1; s2++) { var f = s2 / pts.length; el('line', { x1: pts[s2][0], y1: pts[s2][1], x2: pts[s2 + 1][0], y2: pts[s2 + 1][1], stroke: 'rgb(' + Math.round(220 - 180 * f) + ',' + Math.round(60 + 40 * f) + ',' + Math.round(40 + 200 * f) + ')', 'stroke-width': 1.6 }, svg); }
        } else line(svg, pts, PURPLE, 1.6);
        el('line', { x1: x0 + 8, y1: yb, x2: x1 - 8, y2: yb, stroke: c.faint }, svg);
        txt(svg, (x0 + x1) / 2, yb + 16, fmtT(st[1]) + ' long', { size: fs(9.5), fill: c.muted });
        txt(svg, (x0 + x1) / 2, yb + 32, 'peak ' + fmtP(st[2]), { size: fs(9.5), fill: (i === 2 && bad) ? RED : c.ink2, weight: 600 });
        if (i < 3 && wide) txt(svg, x1 + 8, y0 + ph / 2, '→', { size: fs(14), fill: c.muted });
      });
    }
    function write() {
      var v = vals(), I = v.pAmp / area, bad = I > lim, foc = v.pOut / (Math.PI * Math.pow(2.5e-4, 2));
      out.innerHTML = 'Stretched to <strong>' + fmtT(v.ts) + '</strong> (×' + sig(v.S, 2) + '), the pulse reaches a peak intensity of <strong>' + sig(I / 1e9, 3) + ' GW/cm²</strong> in the 1 cm² amplifier. ' + (bad ? '<strong style="color:' + RED + '">Too high: self-focusing and damage would destroy the amplifier.</strong> Stretch more, or amplify less.' : 'That is safely below the roughly 5 GW/cm² limit.') + ' After compression, the peak power is <strong>' + fmtP(v.pOut) + '</strong>; focused to a spot 5 μm across, that is about <strong>' + sci(foc, 2) + ' W/cm²</strong>.' +
        NOTE + 'Before 1985, amplified pulses had to be kept long, because short intense pulses self-focus and damage the amplifier (Part 6). Strickland and Mourou first stretched a pulse with dispersion, so its colours arrive one after another (red first, here), amplified the long, weak pulse safely, then compressed it with gratings. Pulses start as 1 nJ, 30 fs from the oscillator; pulse heights are on a logarithmic scale.</span>';
    }
    draw(); write();
    onResize(draw);
    onTheme(draw);
  };

  /* The three-step model: classical electron trajectories in a laser field */
  FIG['fig-nlo-threestep'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var deg = 18, t0 = 0;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nlo-3s-p', label: 'Moment of ionization (degrees after the field peak)', min: 1, max: 170, step: 1, value: deg, onChange: function (v) { deg = v; t0 = performance.now(); draw(0); write(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function X(p, p0) { return Math.cos(p) - Math.cos(p0) + (p - p0) * Math.sin(p0); }
    function ret(p0) { for (var p = p0 + 0.02; p < p0 + 4 * Math.PI; p += 0.002) { if (X(p, p0) * X(p + 0.002, p0) <= 0) return p + 0.001; } return null; }
    function energy(p0) { var r = ret(p0); return r === null ? null : 2 * Math.pow(Math.sin(r) - Math.sin(p0), 2); }
    var curve = []; for (var d = 0.5; d < 90; d += 0.5) curve.push([d, energy(d * Math.PI / 180)]);
    function draw(frac) {
      var c = C(), wide = (svgWrap.clientWidth || container.clientWidth || 700) >= 560, H = wide ? 280 : 520;
      var A = newSVG(svgWrap, container, H, 'Electron trajectories after tunnel ionization in an oscillating laser field, and the energy with which they return to the parent ion'), svg = A.svg, fs = A.fs, W = A.W;
      var pw = wide ? Math.round(W * 0.58) : W, p0 = deg * Math.PI / 180, r = ret(p0), pmax = 1.5 * 2 * Math.PI;
      var F = frame(svg, c, fs, { L: 48, R: pw - 14, T: 16, B: 232, x0: 0, x1: 1.5, y0: -2.4, y1: 2.4, xt: ticks(0, 1.5, 0.25), yt: ticks(-2, 2, 1), xl: 'time (laser cycles)', yl: 'electron position' });
      var fl = []; for (var p = 0; p <= pmax; p += 0.02) fl.push([F.X(p / (2 * Math.PI)), F.Y(1.6 * Math.cos(p))]);
      line(svg, fl, c.faint, 1.2, { 'stroke-dasharray': '4 3' });
      el('line', { x1: F.X(0), y1: F.Y(0), x2: F.X(1.5), y2: F.Y(0), stroke: c.muted, 'stroke-width': 1 }, svg);
      txt(svg, F.X(1.49), F.Y(0) - 5, 'ion', { anchor: 'end', size: fs(9), fill: c.muted });
      txt(svg, F.X(0.01), F.Y(2.15), 'dashed: laser field', { anchor: 'start', size: fs(9), fill: c.muted });
      for (var dd = 5; dd < 90; dd += 10) { var q0 = dd * Math.PI / 180, rr = ret(q0), tr = []; for (var q = q0; q <= Math.min(pmax, rr || pmax); q += 0.02) tr.push([F.X(q / (2 * Math.PI)), F.Y(Math.max(-2.4, Math.min(2.4, X(q, q0))))]); line(svg, tr, c.border, 1); }
      var end = Math.min(pmax, r || pmax), tr2 = [], pe = p0 + (end - p0) * frac;
      for (var q2 = p0; q2 <= pe; q2 += 0.01) tr2.push([F.X(q2 / (2 * Math.PI)), F.Y(Math.max(-2.4, Math.min(2.4, X(q2, p0))))]);
      if (tr2.length > 1) line(svg, tr2, r ? AMBER : BLUE, 2.6);
      var last = tr2.length ? tr2[tr2.length - 1] : [F.X(p0 / (2 * Math.PI)), F.Y(0)];
      el('circle', { cx: last[0], cy: last[1], r: 5, fill: r ? AMBER : BLUE }, svg);
      if (r && frac >= 1) { el('circle', { cx: F.X(r / (2 * Math.PI)), cy: F.Y(0), r: 11, fill: PURPLE, opacity: 0.35 }, svg); txt(svg, F.X(r / (2 * Math.PI)), F.Y(0) + 24, 'XUV photon', { size: fs(9), fill: PURPLE, weight: 600 }); }
      var g2 = el('g', { transform: wide ? 'translate(' + pw + ',0)' : 'translate(0,262)' }, svg), gw = wide ? W - pw : W;
      var G = frame(g2, c, fs, { L: 44, R: gw - 14, T: 16, B: 232, x0: 0, x1: 90, y0: 0, y1: 3.5, xt: ticks(0, 90, 30), yt: ticks(0, 3, 1), xl: 'ionization (degrees after peak)', yl: 'return energy (in Uₚ)' });
      line(g2, curve.map(function (pt) { return [G.X(pt[0]), G.Y(pt[1])]; }), PURPLE, 2.2);
      el('line', { x1: G.X(0), y1: G.Y(3.17), x2: G.X(90), y2: G.Y(3.17), stroke: RED, 'stroke-dasharray': '4 3' }, g2);
      txt(g2, G.X(88), G.Y(3.17) - 5, 'cutoff 3.17 Uₚ', { anchor: 'end', size: fs(9), fill: RED });
      var e = energy(p0); if (e !== null) el('circle', { cx: G.X(deg), cy: G.Y(e), r: 5, fill: AMBER, stroke: c.ink, 'stroke-width': 1 }, g2);
    }
    function write() {
      var p0 = deg * Math.PI / 180, e = energy(p0), r = ret(p0);
      out.innerHTML = e === null ? 'Released ' + deg + '° after the peak of the field, the electron <strong>drifts away and never returns</strong>: no harmonic photon. It is one of the electrons detected in above-threshold ionization.' : 'Released ' + deg + '° after the peak, the electron returns after <strong>' + sig((r - p0) / (2 * Math.PI), 2) + ' cycles</strong> with kinetic energy <strong>' + sig(e, 3) + ' Uₚ</strong>. ' + (deg < 18 ? 'This is a <strong>long trajectory</strong>: released early, it returns late.' : 'This is a <strong>short trajectory</strong>: released later, it returns sooner.') + ' If it recombines with its ion, it emits a photon of energy Iₚ + ' + sig(e, 3) + ' Uₚ.' +
        NOTE + 'Step one: the strong field bends the atom’s potential and the electron tunnels out. Step two: it is accelerated away, and when the field reverses, back again. Step three: it may recombine, releasing its energy as an extreme-ultraviolet photon. Uₚ is the ponderomotive energy, the average quiver energy of a free electron in the field. The maximum return energy, 3.17 Uₚ, comes from electrons released about 18° after the peak; it explains the harmonic cutoff. Grey lines show other release times.</span>';
    }
    draw(1); write();
    FIG.animate(figEl, function (ts) {
      var f = Math.min(1, (ts - t0) / 1800);
      if (f < 1) draw(f); else if (ts - t0 < 1900) draw(1);
      if (ts - t0 > 3200) t0 = ts;
    });
    onResize(function () { draw(1); });
    onTheme(function () { draw(1); });
  };

  /* High-harmonic spectrum and its cutoff */
  FIG['fig-nlo-cutoff'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var gases = [['argon', 15.76, 2.5e14], ['neon', 21.56, 6e14], ['helium', 24.59, 9e14]], gi = 1, Ilg = 14.5, lam = 0.8;
    var row = div('', container); row.style.cssText = ROW_CSS;
    choices(row, ['Argon', 'Neon', 'Helium'], gi, function (i) { gi = i; draw(); write(); });
    choices(row, ['800 nm', '1.3 μm', '1.8 μm', '3.9 μm'], 0, function (i) { lam = [0.8, 1.3, 1.8, 3.9][i]; draw(); write(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nlo-hhg-i', label: 'Laser intensity (log₁₀ W/cm²)', min: 13.5, max: 15.3, step: 0.05, value: Ilg, onChange: function (v) { Ilg = v; draw(); write(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function vals() { var g = gases[gi], I = Math.pow(10, Ilg), Ie = Math.min(I, g[2]), Up = 9.33e-14 * Ie * lam * lam, Ec = g[1] + 3.17 * Up, hw = 1.2398 / lam; return { g: g, I: I, Ie: Ie, Up: Up, Ec: Ec, hw: hw, qc: Ec / hw, sat: I > g[2] }; }
    function amp(q, v) { var E = q * v.hw, pert = q <= 7 ? Math.pow(10, -1.2 * (q - 1) / 2) : Math.pow(10, -3.6), rip = 1 + 0.5 * Math.sin(q * 2.3) * Math.sin(q * 0.71), cut = E > v.Ec ? Math.exp(-Math.pow((E - v.Ec) / (0.06 * v.Ec + 2), 2) * 3) : 1, lamf = Math.pow(lam / 0.8, -5.5); return Math.max(1e-14, (q <= 7 ? pert : pert * rip) * cut * (q > 7 ? lamf : 1)); }
    function draw() {
      var c = C(), v = vals(), A = newSVG(svgWrap, container, 290, 'Spectrum of high harmonics: odd multiples of the laser frequency, with a perturbative fall, a plateau and a sharp cutoff'), svg = A.svg, fs = A.fs, W = A.W;
      var emax = Math.max(60, Math.ceil(v.Ec * 1.25 / 50) * 50), step = emax <= 150 ? 25 : emax <= 400 ? 50 : emax <= 1000 ? 200 : 500;
      var F = frame(svg, c, fs, { L: 52, R: W - 16, T: 14, B: 236, x0: 0, x1: emax, y0: 1e-12, y1: 1, logY: true, xt: ticks(0, emax, step), yt: logTicks(-12, 0, 3), xl: 'photon energy (eV)', yl: 'harmonic strength' });
      var bw = Math.max(1, Math.min(4, (F.X(2 * v.hw) - F.X(0)) * 0.6));
      for (var q = 1; q * v.hw <= emax; q += 2) {
        var a = amp(q, v); if (a < 1.2e-12) continue;
        var E = q * v.hw, col = E < 3.3 ? RED : E < 10 ? AMBER : PURPLE;
        el('line', { x1: F.X(E), y1: F.Y(1e-12), x2: F.X(E), y2: F.Y(a), stroke: col, 'stroke-width': bw }, svg);
      }
      el('line', { x1: F.X(v.Ec), y1: 14, x2: F.X(v.Ec), y2: F.Y(1e-12), stroke: RED, 'stroke-dasharray': '4 3' }, svg);
      txt(svg, F.X(v.Ec) + (F.X(v.Ec) > W * 0.7 ? -5 : 5), 30, 'cutoff Iₚ + 3.17 Uₚ', { anchor: F.X(v.Ec) > W * 0.7 ? 'end' : 'start', size: fs(9.5), fill: RED });
      txt(svg, F.X(emax * 0.45), F.Y(1e-2), 'plateau', { size: fs(9.5), fill: PURPLE });
    }
    function write() {
      var v = vals(), nm = 1239.8 / v.Ec, bwHz = (v.Ec - v.g[1]) * 2.418e14, tl = 0.44 / bwHz * 1e18;
      out.innerHTML = 'In ' + v.g[0] + ' at ' + sci(v.I, 2) + ' W/cm² and ' + (lam < 1 ? lam * 1000 + ' nm' : lam + ' μm') + ': Uₚ = <strong>' + sig(v.Up, 3) + ' eV</strong>, so the cutoff is at <strong>' + sig(v.Ec, 3) + ' eV</strong> (harmonic ' + Math.round(v.qc) + ', wavelength ' + sig(nm, 3) + ' nm). ' + (v.sat ? '<strong>The gas is fully ionized before the peak of the pulse</strong>, so the cutoff is set by the intensity at which atoms are used up, about ' + sci(v.g[2], 1) + ' W/cm². ' : '') + 'The plateau’s bandwidth would support a pulse as short as about <strong>' + sig(tl, 2) + ' as</strong>, if all its harmonics were in phase.' +
        NOTE + 'Uₚ = 9.33 × 10⁻¹⁴ I λ² eV, with I in W/cm² and λ in μm, so longer wavelengths push the cutoff up as λ², reaching the soft X-rays. But the returning electron wave spreads out over the longer trip, and efficiency falls roughly as λ⁻⁵ to λ⁻⁶, which this sketch includes. Atoms with higher ionization energy survive higher intensities. The plateau ripples are illustrative.</span>';
    }
    draw(); write();
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-nlo10'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, mixQuiz([
      { question: 'Chirped pulse amplification works by…', options: ['Amplifying a short pulse directly', 'Stretching the pulse in time, amplifying it, then compressing it', 'Using many lasers in parallel', 'Cooling the amplifier to absolute zero'], answer: 1, explanation: 'Strickland and Mourou, 1985; Nobel Prize 2018.' },
      { question: 'Before CPA, pulse peak power was limited mainly by…', options: ['The speed of light', 'Self-focusing and damage in the amplifier', 'The colour of the laser', 'Gravity'], answer: 1, explanation: 'The Kerr effect from Part 6.' },
      { question: 'In tunnel ionization, the electron escapes because…', options: ['It absorbs an X-ray', 'The strong field bends the atomic potential so the electron can tunnel through the barrier', 'The atom is heated', 'The nucleus decays'], answer: 1, explanation: 'Keldysh, 1965.' },
      { question: 'The three steps of the semiclassical model are…', options: ['Heat, melt, boil', 'Tunnel out, accelerate in the field, recombine and emit', 'Absorb, reflect, transmit', 'Stretch, amplify, compress'], answer: 1, explanation: 'Corkum, 1993.' },
      { question: 'The cutoff photon energy of high-harmonic generation is about…', options: ['Iₚ', 'Iₚ + 3.17 Uₚ', '2 Uₚ', 'The laser photon energy'], answer: 1, explanation: 'Set by the maximum return energy of the electron.' },
      { question: 'High harmonics from gases come only at odd multiples of the laser frequency because…', options: ['Even harmonics are absorbed', 'The process repeats every half cycle with opposite sign, by symmetry', 'Lasers are odd', 'Detectors miss even ones'], answer: 1, explanation: 'Inversion symmetry of the atom and the field, as in Part 2.' },
      { question: 'The ponderomotive energy Uₚ grows with wavelength as…', options: ['λ', 'λ²', '1/λ', 'It does not depend on λ'], answer: 1, explanation: 'Longer wavelengths let the electron accelerate for longer.' },
      { question: 'An attosecond is…', options: ['10⁻¹² s', '10⁻¹⁵ s', '10⁻¹⁸ s', '10⁻²¹ s'], answer: 2, explanation: 'There are as many attoseconds in a second as seconds in about 32 billion years.' },
      { question: 'The 2023 Nobel Prize in Physics went to…', options: ['Strickland and Mourou', 'Agostini, Krausz and L’Huillier', 'Raman', 'Franken'], answer: 1, explanation: 'For experimental methods that generate attosecond pulses of light.' },
      { question: 'High harmonics from crystals were first reported in…', options: ['1961', '1988', '2011', '2023'], answer: 2, explanation: 'Ghimire, Reis and colleagues, in zinc oxide.' }
    ]));
  };

})();
