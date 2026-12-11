/* ==========================================================================
   RNLearn — Quantum Nonlinear Optics (When Light Meets Light, Part 11)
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

  var NLO_PART = 11;
  FIG['fig-nlo-map'] = function (figEl) { seriesMap(figEl); };

  FIG['fig-nlo11-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Photon pairs and entanglement', color: PURPLE },
      { name: 'Squeezed light', color: BLUE },
      { name: 'Photons that interact', color: GREEN }
    ], [
      { year: '1967', icon: '🌫️', era: 0, sec: 3, title: 'Parametric fluorescence', text: 'Stephen Harris, Michael Oshman and Robert Byer see a crystal glow faintly at new colours when pumped by a laser.' },
      { year: '1970', icon: '👯', era: 0, sec: 3, title: 'Photons born in pairs', text: 'David Burnham and Donald Weinberg show that down-converted photons arrive simultaneously.' },
      { year: '1985', icon: '🥚', era: 1, sec: 5, title: 'Squeezed light', text: 'Richard Slusher and colleagues at Bell Labs push noise below the quantum limit using four-wave mixing.' },
      { year: '1987', icon: '🤝', era: 0, sec: 4, title: 'The Hong–Ou–Mandel dip', text: 'Two identical photons meeting at a beam splitter always leave together.' },
      { year: '1995', icon: '💞', era: 0, sec: 4, title: 'A bright entangled source', text: 'Paul Kwiat, Anton Zeilinger and colleagues make polarization-entangled pairs from intersecting cones.' },
      { year: '2005', icon: '🚧', era: 2, sec: 6, title: 'Photon blockade', text: 'Jeff Kimble’s group shows that one atom in a cavity lets photons through only one at a time.' },
      { year: '2012', icon: '🧲', era: 2, sec: 6, title: 'Photons that repel', text: 'Mikhail Lukin and Vladan Vuletić’s groups make single photons interact through Rydberg atoms.' },
      { year: '2016', icon: '🔇', era: 1, sec: 5, title: '15 decibels', text: 'Roman Schnabel’s group in Hannover detects light with noise 15 dB below the vacuum level.' },
      { year: '2019', icon: '🌌', era: 1, sec: 5, title: 'Squeezing in LIGO', text: 'Squeezed light improves gravitational-wave detectors during an observing run.' },
      { year: '2020', icon: '🧮', era: 2, sec: 7, title: 'Boson sampling', text: 'Jiuzhang, a photonic device in Hefei, performs a sampling task beyond classical supercomputers.' },
      { year: '2022', icon: '🏅', era: 0, sec: 4, title: 'Nobel Prize for entanglement', text: 'Alain Aspect, John Clauser and Anton Zeilinger share the Nobel Prize in Physics.' },
      { year: '2023', icon: '📡', era: 1, sec: 5, title: 'Frequency-dependent squeezing', text: 'LIGO reduces quantum noise across its whole band with squeezing that rotates with frequency.' }
    ]);
  };

  /* Spontaneous parametric down-conversion cones in BBO (type I) */
  FIG['fig-nlo-spdc'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var thd = 29.6, filt = false, phi = 0;
    choices(container, ['All wavelengths', '810 nm filter'], 0, function (i) { filt = i === 1; draw(); write(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nlo-spdc-t', label: 'Crystal angle to the pump (degrees)', min: 28.0, max: 31.5, step: 0.05, value: thd, onChange: function (v) { thd = v; draw(); write(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function no(l) { return Math.sqrt(2.7359 + 0.01878 / (l * l - 0.01822) - 0.01354 * l * l); }
    function ne(l) { return Math.sqrt(2.3753 + 0.01224 / (l * l - 0.01667) - 0.01516 * l * l); }
    function nth(th, l) { var c = Math.cos(th), s = Math.sin(th); return 1 / Math.sqrt(c * c / (no(l) * no(l)) + s * s / (ne(l) * ne(l))); }
    function angle(ls) {
      var lp = 0.405, li = 1 / (1 / lp - 1 / ls), th = thd * Math.PI / 180, kp = nth(th, lp) / lp, ks = no(ls) / ls, ki = no(li) / li;
      var c = (kp * kp + ks * ks - ki * ki) / (2 * kp * ks); if (c > 1) return null;
      var a = Math.acos(c), se = no(ls) * Math.sin(a); if (se >= 1) return null; return Math.asin(se) * 180 / Math.PI;
    }
    function hue(ls) { var f = (ls - 0.7) / 0.3; return 'hsl(' + Math.round(280 - 280 * f) + ',75%,52%)'; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 320, 'Rings of light from spontaneous parametric down-conversion seen on a screen beyond a BBO crystal, one ring per wavelength'), svg = A.svg, fs = A.fs, W = A.W;
      var cx = W / 2, cy = 160, Rmax = 140, amax = 12;
      el('rect', { x: cx - Rmax - 10, y: cy - Rmax - 10, width: 2 * Rmax + 20, height: 2 * Rmax + 20, rx: 8, fill: '#0b0d14' }, svg);
      [4, 8, 12].forEach(function (a) { el('circle', { cx: cx, cy: cy, r: Rmax * a / amax, fill: 'none', stroke: '#2a2f3d', 'stroke-dasharray': '2 3' }, svg); txt(svg, cx + Rmax * a / amax * 0.71 + 2, cy - Rmax * a / amax * 0.71 - 2, a + '°', { anchor: 'start', size: fs(8.5), fill: '#7c8396' }); });
      for (var ls = 0.70; ls <= 1.0001; ls += 0.01) {
        if (filt && Math.abs(ls - 0.81) > 0.006) continue;
        var a = angle(ls); if (a === null || a > amax) continue;
        el('circle', { cx: cx, cy: cy, r: Math.max(1.5, Rmax * a / amax), fill: 'none', stroke: hue(ls), 'stroke-width': filt ? 3 : 2, opacity: 0.85 }, svg);
      }
      el('circle', { cx: cx, cy: cy, r: 4, fill: '#60a5fa' }, svg);
      var ad = angle(0.81);
      if (ad !== null && ad <= amax) {
        var r = Math.max(1.5, Rmax * ad / amax);
        el('circle', { cx: cx + r * Math.cos(phi), cy: cy + r * Math.sin(phi), r: 5, fill: '#fff' }, svg);
        el('circle', { cx: cx - r * Math.cos(phi), cy: cy - r * Math.sin(phi), r: 5, fill: '#fff' }, svg);
        el('line', { x1: cx + r * Math.cos(phi), y1: cy + r * Math.sin(phi), x2: cx - r * Math.cos(phi), y2: cy - r * Math.sin(phi), stroke: '#fff', 'stroke-dasharray': '2 4', opacity: 0.5 }, svg);
      }
      var lx = cx + Rmax + 22;
      if (lx + 90 < W) {
        txt(svg, lx, 40, 'wavelength', { anchor: 'start', size: fs(9.5), fill: c.muted });
        [0.7, 0.75, 0.81, 0.9, 1.0].forEach(function (l, i) { el('rect', { x: lx, y: 50 + i * 20, width: 14, height: 10, fill: hue(l) }, svg); txt(svg, lx + 20, 59 + i * 20, Math.round(l * 1000) + ' nm', { anchor: 'start', size: fs(9), fill: c.ink2 }); });
        txt(svg, lx, 170, 'blue dot: pump', { anchor: 'start', size: fs(9), fill: c.muted });
        txt(svg, lx, 186, 'white dots: one pair', { anchor: 'start', size: fs(9), fill: c.muted });
      }
    }
    function write() {
      var ad = angle(0.81);
      out.innerHTML = 'At ' + sig(thd, 3) + '°, ' + (ad === null ? '810 nm pairs are <strong>not phase-matched</strong>: the crystal is tilted below the collinear angle (about 28.8°).' : 'pairs at 810 nm (twice the pump wavelength) leave on a cone of half-angle <strong>' + sig(ad, 3) + '°</strong> outside the crystal.') + ' The partners of each pair appear on opposite sides of the pump: momentum is conserved.' +
        NOTE + 'A violet 405 nm pump photon occasionally splits into two infrared photons whose energies add up to its own. Each wavelength phase-matches on its own cone, so the screen shows a set of rings; colours here are false, since the light is infrared. Tilting the crystal opens or closes the cones. Calculated for type-I phase matching in BBO from its Sellmeier equations. The white dots mark a pair, which always lies on a line through the centre; in a real experiment the pairs appear one at a time, at random around the ring.</span>';
    }
    draw(); write();
    var last = 0;
    FIG.animate(figEl, function (ts) { if (ts - last > 900) { phi = Math.random() * 2 * Math.PI; last = ts; draw(); } });
    onResize(draw);
    onTheme(draw);
  };

  /* The Hong–Ou–Mandel dip */
  FIG['fig-nlo-hom'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var dl = 3, pol = 0, tau = 0;
    choices(container, ['3 nm filters', '1 nm filters', '10 nm filters'], 0, function (i) { dl = [3, 1, 10][i]; draw(); write(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nlo-hom-t', label: 'Delay of one photon (fs)', min: -2000, max: 2000, step: 10, value: tau, onChange: function (v) { tau = v; draw(); write(); } });
    FIG.slider(ctr, { id: 'nlo-hom-p', label: 'Polarization mismatch (degrees)', min: 0, max: 90, step: 1, value: pol, onChange: function (v) { pol = v; draw(); write(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function tc() { return 0.81 * 0.81 / (2.998e8 * dl * 1e-3) * 1e9 * 0.664; }
    function vis() { var c = Math.cos(pol * Math.PI / 180); return c * c; }
    function P(t) { var x = t / tc(); return 0.5 * (1 - vis() * Math.exp(-x * x)); }
    function draw() {
      var c = C(), wide = (svgWrap.clientWidth || container.clientWidth || 700) >= 560, H = wide ? 280 : 520;
      var A = newSVG(svgWrap, container, H, 'Two photons meeting at a beam splitter, and the rate at which they leave by different ports against the delay between them'), svg = A.svg, fs = A.fs, W = A.W;
      var dw = wide ? Math.round(W * 0.38) : W, cx = dw / 2, cy = 120, s = Math.min(80, dw * 0.22);
      el('line', { x1: cx - s * 0.7, y1: cy + s * 0.7, x2: cx + s * 0.7, y2: cy - s * 0.7, stroke: c.ink2, 'stroke-width': 4 }, svg);
      txt(svg, cx + s * 0.75, cy - s * 0.75 - 4, 'beam splitter', { anchor: 'start', size: fs(9), fill: c.muted });
      var p = P(tau), same = 1 - 2 * p;
      el('line', { x1: cx - s * 1.6, y1: cy, x2: cx, y2: cy, stroke: RED, 'stroke-width': 2.5 }, svg);
      el('line', { x1: cx, y1: cy + s * 1.4, x2: cx, y2: cy, stroke: BLUE, 'stroke-width': 2.5 }, svg);
      txt(svg, cx - s * 1.6, cy - 8, 'photon A', { anchor: 'start', size: fs(9), fill: RED });
      txt(svg, cx + 6, cy + s * 1.4, 'photon B', { anchor: 'start', size: fs(9), fill: BLUE });
      el('line', { x1: cx, y1: cy, x2: cx + s * 1.5, y2: cy, stroke: PURPLE, 'stroke-width': 1 + 5 * (1 - p), opacity: 0.8 }, svg);
      el('line', { x1: cx, y1: cy, x2: cx, y2: cy - s * 1.3, stroke: PURPLE, 'stroke-width': 1 + 5 * (1 - p), opacity: 0.8 }, svg);
      el('rect', { x: cx + s * 1.5, y: cy - 10, width: 14, height: 20, fill: c.ink2 }, svg);
      el('rect', { x: cx - 10, y: cy - s * 1.3 - 14, width: 20, height: 14, fill: c.ink2 }, svg);
      var on = p > 0.25;
      el('circle', { cx: cx + s * 1.5 + 7, cy: cy + 24, r: 6, fill: on ? GREEN : c.border }, svg);
      el('circle', { cx: cx + 22, cy: cy - s * 1.3 - 7, r: 6, fill: on ? GREEN : c.border }, svg);
      txt(svg, cx, cy + s * 1.4 + 26, 'both detectors click together: ' + Math.round(p * 200) + '% of the classical rate', { size: fs(9.5), fill: c.ink2, weight: 600 });
      var g2 = el('g', { transform: wide ? 'translate(' + dw + ',0)' : 'translate(0,262)' }, svg), gw = wide ? W - dw : W;
      var G = frame(g2, c, fs, { L: 50, R: gw - 14, T: 16, B: 232, x0: -2000, x1: 2000, y0: 0, y1: 0.6, xt: ticks(-2000, 2000, 1000), yt: ticks(0, 0.5, 0.25), xl: 'delay (fs)', yl: 'coincidence probability' });
      var pts = []; for (var t = -2000; t <= 2000; t += 10) pts.push([G.X(t), G.Y(P(t))]);
      el('line', { x1: G.X(-2000), y1: G.Y(0.5), x2: G.X(2000), y2: G.Y(0.5), stroke: c.faint, 'stroke-dasharray': '4 3' }, g2);
      line(g2, pts, PURPLE, 2.4);
      el('circle', { cx: G.X(tau), cy: G.Y(p), r: 5.5, fill: AMBER, stroke: c.ink, 'stroke-width': 1 }, g2);
      txt(g2, G.X(1950), G.Y(0.5) - 6, 'distinguishable photons', { anchor: 'end', size: fs(9), fill: c.muted });
    }
    function write() {
      var p = P(tau), v = vis();
      out.innerHTML = 'Delay ' + tau + ' fs (one path longer by ' + sig(Math.abs(tau) * 0.2998, 3) + ' μm). Chance that the photons leave by different ports: <strong>' + sig(p, 2) + '</strong>. ' + (Math.abs(tau) < 0.3 * tc() && v > 0.95 ? 'The photons are indistinguishable, so they <strong>bunch</strong>: both leave by the same port.' : Math.abs(tau) > 2 * tc() ? 'With this delay the photons are distinguishable by their arrival time, and behave like independent particles: 50%.' : 'Partly distinguishable: partial bunching.') + ' Dip visibility: <strong>' + Math.round(v * 100) + '%</strong>; width about <strong>' + sig(2 * tc(), 2) + ' fs</strong>.' +
        NOTE + 'There are two ways for the photons to leave by different ports: both transmitted, or both reflected. For identical photons these two possibilities have equal size and opposite sign, and cancel. Any difference, in arrival time, polarization or colour, labels the photons and removes the cancellation. Narrower filters mean longer photons and a wider dip, which is how Hong, Ou and Mandel measured time intervals of femtoseconds with slow detectors.</span>';
    }
    draw(); write();
    onResize(draw);
    onTheme(draw);
  };

  /* Squeezed light: noise ellipses and detection efficiency */
  FIG['fig-nlo-squeeze'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var dB = 10, eta = 0.9, amp = true;
    choices(container, ['Amplitude-squeezed', 'Phase-squeezed'], 0, function (i) { amp = i === 0; draw(); write(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nlo-sq-d', label: 'Squeezing made by the source (dB)', min: 0, max: 20, step: 0.5, value: dB, onChange: function (v) { dB = v; draw(); write(); } });
    FIG.slider(ctr, { id: 'nlo-sq-e', label: 'Overall detection efficiency (%)', min: 50, max: 100, step: 0.5, value: eta * 100, onChange: function (v) { eta = v / 100; draw(); write(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function vars() { var vm = Math.pow(10, -dB / 10), vp = Math.pow(10, dB / 10); return { vm: eta * vm + 1 - eta, vp: eta * vp + 1 - eta }; }
    function draw() {
      var c = C(), v = vars(), wide = (svgWrap.clientWidth || container.clientWidth || 700) >= 560, H = wide ? 280 : 520;
      var A = newSVG(svgWrap, container, H, 'Quantum noise of a light field drawn as an uncertainty area in phase space and as a noise band on the oscillating field'), svg = A.svg, fs = A.fs, W = A.W;
      var pw = wide ? Math.round(W * 0.42) : W, cx = pw / 2, cy = 130, u = Math.min(28, pw / 12), mx = 3.2;
      el('line', { x1: cx - 4.2 * u, y1: cy, x2: cx + 4.2 * u, y2: cy, stroke: c.faint }, svg);
      el('line', { x1: cx - 2.4 * u, y1: cy + 4 * u, x2: cx - 2.4 * u, y2: cy - 4 * u, stroke: c.faint }, svg);
      txt(svg, cx + 4.2 * u, cy + 14, 'amplitude', { anchor: 'end', size: fs(9), fill: c.muted });
      txt(svg, cx - 2.4 * u + 4, cy - 4 * u + 10, 'phase', { anchor: 'start', size: fs(9), fill: c.muted });
      var ex = cx + 1.2 * u, rx = Math.min(mx, Math.sqrt(amp ? v.vm : v.vp)) * u, ry = Math.min(mx, Math.sqrt(amp ? v.vp : v.vm)) * u;
      el('line', { x1: cx - 2.4 * u, y1: cy, x2: ex, y2: cy, stroke: c.ink2, 'stroke-width': 1.5 }, svg);
      el('circle', { cx: ex, cy: cy, r: u, fill: 'none', stroke: c.muted, 'stroke-dasharray': '4 3' }, svg);
      el('ellipse', { cx: ex, cy: cy, rx: rx, ry: ry, fill: BLUE, opacity: 0.35, stroke: BLUE, 'stroke-width': 1.5 }, svg);
      txt(svg, cx, H - (wide ? 30 : 270), 'dashed: vacuum (coherent) noise', { size: fs(9), fill: c.muted });
      var g2 = el('g', { transform: wide ? 'translate(' + pw + ',0)' : 'translate(0,262)' }, svg), gw = wide ? W - pw : W;
      var G = frame(g2, c, fs, { L: 40, R: gw - 14, T: 16, B: 232, x0: 0, x1: 2, y0: -2.2, y1: 2.2, xt: ticks(0, 2, 0.5), yt: [], xl: 'time (optical cycles)', yl: 'electric field' });
      var up = [], dn = [], cu = [], cd = [], k = 0.32;
      for (var t = 0; t <= 2.001; t += 0.005) {
        var ph = 2 * Math.PI * t, mean = 1.3 * Math.cos(ph), s2 = amp ? v.vm * Math.cos(ph) * Math.cos(ph) + v.vp * Math.sin(ph) * Math.sin(ph) : v.vp * Math.cos(ph) * Math.cos(ph) + v.vm * Math.sin(ph) * Math.sin(ph), sd = Math.min(2.5, Math.sqrt(s2)) * k;
        up.push([G.X(t), G.Y(mean + sd)]); dn.push([G.X(t), G.Y(mean - sd)]); cu.push([G.X(t), G.Y(mean + k)]); cd.push([G.X(t), G.Y(mean - k)]);
      }
      el('polygon', { points: up.concat(dn.slice().reverse()).map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' '), fill: BLUE, opacity: 0.3 }, g2);
      line(g2, cu, c.muted, 1, { 'stroke-dasharray': '3 3' }); line(g2, cd, c.muted, 1, { 'stroke-dasharray': '3 3' });
    }
    function write() {
      var v = vars(), meas = -10 * Math.log10(v.vm), anti = 10 * Math.log10(v.vp), lim = eta < 1 ? -10 * Math.log10(1 - eta) : Infinity;
      out.innerHTML = 'Measured noise in the squeezed quadrature: <strong>' + sig(meas, 3) + ' dB below</strong> the vacuum level; in the other quadrature, <strong>' + sig(anti, 3) + ' dB above</strong>. With ' + sig(eta * 100, 3) + '% efficiency, no source can show more than <strong>' + (isFinite(lim) ? sig(lim, 3) + ' dB' : 'unlimited') + '</strong> of squeezing.' +
        NOTE + 'Quantum mechanics fixes the product of the uncertainties in two quadratures of the field, like position and momentum. Ordinary laser light has equal noise in both (the dashed circle). A χ⁽²⁾ or χ⁽³⁾ process can squeeze the noise in one quadrature below this level, at the cost of more in the other. ' + (amp ? 'Here the amplitude is quiet and the phase noisy: the noise band is thinnest where the field is largest.' : 'Here the phase is quiet: the noise band is thinnest where the field crosses zero, which is what an interferometer measures.') + ' Every loss replaces part of the squeezed light with ordinary vacuum noise, so efficiency limits what can be seen.</span>';
    }
    draw(); write();
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-nlo11'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, mixQuiz([
      { question: 'In spontaneous parametric down-conversion, one pump photon becomes…', options: ['One photon of twice the frequency', 'Two photons whose energies add up to the pump photon’s energy', 'Heat', 'An electron'], answer: 1, explanation: 'The quantum, unseeded version of the parametric amplifier of Part 5.' },
      { question: 'Down-converted photons from a type-I crystal leave on…', options: ['A single straight line', 'Cones around the pump, with partners on opposite sides', 'Random directions with no pattern', 'Only backwards'], answer: 1, explanation: 'Transverse momentum is conserved, so partners are opposite.' },
      { question: 'Kwiat and colleagues (1995) made entangled photons from…', options: ['Two intersecting cones of type-II down-conversion', 'Sunlight', 'A light bulb', 'A single atom'], answer: 0, explanation: 'At the intersections the polarization of each photon is undefined but correlated.' },
      { question: 'In the Hong–Ou–Mandel effect, two identical photons at a beam splitter…', options: ['Leave by different ports', 'Always leave together by the same port', 'Are absorbed', 'Split into four'], answer: 1, explanation: 'The two ways of leaving separately cancel.' },
      { question: 'Making the photons distinguishable, for example by delay or polarization…', options: ['Deepens the dip', 'Removes the dip', 'Doubles the photons', 'Has no effect'], answer: 1, explanation: 'Interference needs indistinguishable possibilities.' },
      { question: 'Squeezed light has…', options: ['Less noise in both quadratures', 'Less noise in one quadrature and more in the other', 'No photons', 'More power'], answer: 1, explanation: 'The uncertainty product is fixed.' },
      { question: 'Why does detection efficiency limit measured squeezing?', options: ['Losses replace squeezed light with vacuum noise', 'Detectors add photons', 'Squeezing is classical', 'Efficiency affects only colour'], answer: 0, explanation: 'Observing 15 dB needs more than 97% efficiency.' },
      { question: 'Squeezed light is used in gravitational-wave detectors to…', options: ['Make the laser brighter', 'Reduce quantum noise and improve sensitivity', 'Cool the mirrors', 'Measure temperature'], answer: 1, explanation: 'LIGO, Virgo and GEO 600 all use it.' },
      { question: 'Photons normally do not interact. Lukin and Vuletić made them interact using…', options: ['Rydberg atoms in a cold gas', 'Glass', 'Air at room temperature', 'Gravity'], answer: 0, explanation: 'A photon stored as a Rydberg excitation blocks a second one nearby.' },
      { question: 'The 2022 Nobel Prize in Physics was for…', options: ['Attosecond pulses', 'Experiments with entangled photons testing Bell inequalities', 'The laser', 'Optical fibres'], answer: 1, explanation: 'Aspect, Clauser and Zeilinger.' }
    ]));
  };

})();
