/* ==========================================================================
   RNLearn — Quasi-Phase Matching and Three-Wave Mixing (When Light Meets Light, Part 4)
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

  var NLO_PART = 4;
  FIG['fig-nlo-map'] = function (figEl) { seriesMap(figEl); };

  FIG['fig-nlo4-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Ideas', color: AMBER },
      { name: 'Engineering domains', color: BLUE },
      { name: 'Applications', color: GREEN }
    ], [
      { year: '1956', icon: '📻', era: 0, sec: 5, title: 'Manley–Rowe relations', text: 'J. M. Manley and H. E. Rowe at Bell Labs derive energy rules for nonlinear radio circuits that also govern light.' },
      { year: '1962', icon: '💡', era: 0, sec: 1, title: 'Quasi-phase matching proposed', text: 'Armstrong, Bloembergen, Ducuing and Pershan suggest reversing the crystal every coherence length.' },
      { year: '1970s', icon: '🥞', era: 1, sec: 6, title: 'Stacked plates', text: 'Experimenters stack thin rotated plates of crystal; losses at the many interfaces limit the results.' },
      { year: '1992', icon: '📊', era: 1, sec: 3, title: 'Tuning and tolerances', text: 'Fejer, Magel, Jundt and Byer at Stanford publish the standard analysis of quasi-phase-matched devices.' },
      { year: '1993', icon: '⚡', era: 1, sec: 6, title: 'Poling with electric fields', text: 'Yamada and colleagues at Sony reverse ferroelectric domains in lithium niobate with patterned electrodes.' },
      { year: '1995', icon: '🌈', era: 2, sec: 6, title: 'PPLN oscillators', text: 'Myers and colleagues build efficient optical parametric oscillators from bulk periodically poled lithium niobate.' },
      { year: '2001', icon: '🧱', era: 1, sec: 7, title: 'Patterned GaAs', text: 'Orientation-patterned gallium arsenide extends quasi-phase matching deep into the mid-infrared.' },
      { year: '2007', icon: '↔️', era: 1, sec: 9, title: 'Mirrorless oscillator', text: 'Canalias and Pasiskevicius pole KTP with 0.8 μm periods and make waves grow in opposite directions.' },
      { year: '2012', icon: '🔭', era: 2, sec: 7, title: 'Seeing heat as light', text: 'Upconversion detectors convert mid-infrared images to near-infrared light for single-photon cameras.' },
      { year: '2018', icon: '🔬', era: 2, sec: 7, title: 'On a chip', text: 'Periodically poled thin-film lithium niobate waveguides reach record doubling efficiencies (Part 12).' }
    ]);
  };

  /* Quasi-phase matching growth */
  FIG['fig-nlo-qpm'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Lc = 3.5, nL = 10, err = 0;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nlo-q-n', label: 'Crystal length (coherence lengths)', min: 2, max: 24, step: 1, value: nL, onChange: function (v) { nL = v; draw(); write(); } });
    FIG.slider(ctr, { id: 'nlo-q-e', label: 'Error in poling period (%)', min: -10, max: 10, step: 0.5, value: err, onChange: function (v) { err = v; draw(); write(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function curves() {
      var dk = Math.PI / Lc, Lam = 2 * Lc * (1 + err / 100), zmax = nL * Lc, dz = Lc / 60, re = [0, 0], im = [0, 0], res = { no: [], q: [], pm: [] };
      for (var z = 0; z <= zmax + 1e-9; z += dz) {
        res.no.push([z, Math.hypot(re[0], im[0])]); res.q.push([z, Math.hypot(re[1], im[1])]); res.pm.push([z, z]);
        var s = Math.cos(2 * Math.PI * (z + dz / 2) / Lam) >= 0 ? 1 : -1, ph = dk * (z + dz / 2);
        re[0] += Math.cos(ph) * dz; im[0] += Math.sin(ph) * dz;
        re[1] += s * Math.cos(ph) * dz; im[1] += s * Math.sin(ph) * dz;
      }
      return res;
    }
    function draw() {
      var c = C(), r = curves(), zmax = nL * Lc, H = 300, A = newSVG(svgWrap, container, H, 'Second-harmonic field against distance for no phase matching, quasi-phase matching and perfect phase matching, with the crystal’s alternating domains shown above'), svg = A.svg, fs = A.fs, W = A.W;
      var L = 52, R = W - 16, Lam = 2 * Lc * (1 + err / 100);
      function X(z) { return L + z / zmax * (R - L); }
      for (var z = 0, k = 0; z < zmax; z += Lam / 2, k++) {
        var x0 = X(z), x1 = X(Math.min(zmax, z + Lam / 2)), up = k % 2 === 0;
        el('rect', { x: x0, y: 10, width: Math.max(0.5, x1 - x0 - 0.5), height: 26, fill: up ? BLUE : AMBER, opacity: 0.75 }, svg);
        if (x1 - x0 > 14) txt(svg, (x0 + x1) / 2, 28, up ? '↑' : '↓', { size: 12, fill: '#fff', weight: 700 });
      }
      txt(svg, L, 50, 'crystal domains: the nonlinear coefficient flips sign in each', { anchor: 'start', size: fs(9), fill: c.muted });
      var g = el('g', { transform: 'translate(0,52)' }, svg);
      var ymax = zmax * 1.05;
      var F = frame(g, c, fs, { L: L, R: R, T: 10, B: 206, x0: 0, x1: zmax, y0: 0, y1: ymax, xt: ticks(0, zmax, zmax > 50 ? 20 : 10), yt: [[0, '0'], [zmax / 2, sig(zmax / 2, 2)], [zmax, sig(zmax, 2)]], xl: 'distance into crystal (μm)', yl: 'harmonic field' });
      line(g, r.pm.map(function (p) { return [F.X(p[0]), F.Y(p[1])]; }), c.faint, 1.6, { 'stroke-dasharray': '5 4' });
      line(g, r.q.map(function (p) { return [F.X(p[0]), F.Y(p[1])]; }), GREEN, 2.5);
      line(g, r.no.map(function (p) { return [F.X(p[0]), F.Y(p[1])]; }), RED, 2);
      var lq = r.q[r.q.length - 1];
      txt(g, F.X(zmax) - 4, F.Y(zmax) + 14, 'perfect phase matching', { anchor: 'end', size: fs(9), fill: c.muted });
      txt(g, F.X(lq[0]) - 4, F.Y(lq[1]) - 8, 'quasi-phase-matched', { anchor: 'end', size: fs(9), fill: GREEN, weight: 600 });
      txt(g, F.X(zmax * 0.02), F.Y(0) - 22, 'not matched', { anchor: 'start', size: fs(9), fill: RED, weight: 600 });
    }
    function write() {
      var r = curves(), q = r.q[r.q.length - 1][1], p = nL * Lc, n0 = r.no[r.no.length - 1][1];
      out.innerHTML = 'After ' + nL + ' coherence lengths (' + sig(p, 3) + ' μm) the quasi-phase-matched field is <strong>' + sig(q / p * 100, 2) + '%</strong> of the perfectly matched one, so the intensity is <strong>' + sig(q * q / (p * p) * 100, 2) + '%</strong>' + (Math.abs(err) < 0.01 ? ' (the ideal is (2/π)² ≈ 41%)' : '') + '. Unmatched, the intensity would be only ' + sig(n0 * n0 / (p * p) * 100, 2) + '%.' +
        NOTE + 'Each domain is one coherence length long (3.5 μm here, for doubling 1064 nm light in lithium niobate). Just as the harmonic would start to cancel, the flipped domain reverses the sign of the new contributions so they add instead. A period error accumulates over many domains: in long crystals the period must be right to a small fraction of a per cent.</span>';
    }
    draw(); write();
    onResize(draw);
    onTheme(draw);
  };

  /* Three-wave mixing with depletion */
  FIG['fig-nlo-threewave'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mode = 0, ratio = 1, dk = 0, LAM = [1550, 1064, 631];
    choices(container, ['Sum frequency: ω₁ + ω₂ → ω₃', 'Difference frequency: ω₃ − ω₂ → ω₁'], 0, function (i) { mode = i; draw(); write(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    var sl = FIG.slider(ctr, { id: 'nlo-tw-r', label: 'Photons in beam 2 (relative to the other input)', min: 0.2, max: 3, step: 0.05, value: ratio, onChange: function (v) { ratio = v; draw(); write(); } });
    FIG.slider(ctr, { id: 'nlo-tw-k', label: 'Phase mismatch (relative)', min: 0, max: 4, step: 0.1, value: dk, onChange: function (v) { dk = v; draw(); write(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function solve() {
      var A = mode === 0 ? [[1, 0], [Math.sqrt(ratio), 0], [0, 0]] : [[0, 0], [Math.sqrt(0.05 * ratio), 0], [1, 0]];
      var zmax = 6, n = 600, h = zmax / n, res = [];
      function mul(a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; }
      function cj(a) { return [a[0], -a[1]]; }
      function f(z, S) {
        var e = [Math.cos(dk * z), Math.sin(dk * z)], em = cj(e), i = [0, 1];
        return [mul(i, mul(mul(S[2], cj(S[1])), em)), mul(i, mul(mul(S[2], cj(S[0])), em)), mul(i, mul(mul(S[0], S[1]), e))];
      }
      function add(S, K, s) { return S.map(function (a, j) { return [a[0] + s * K[j][0], a[1] + s * K[j][1]]; }); }
      var S = A, z = 0;
      for (var k = 0; k <= n; k++) {
        res.push([z, S.map(function (a) { return a[0] * a[0] + a[1] * a[1]; })]);
        var k1 = f(z, S), k2 = f(z + h / 2, add(S, k1, h / 2)), k3 = f(z + h / 2, add(S, k2, h / 2)), k4 = f(z + h, add(S, k3, h));
        S = S.map(function (a, j) { return [a[0] + h / 6 * (k1[j][0] + 2 * k2[j][0] + 2 * k3[j][0] + k4[j][0]), a[1] + h / 6 * (k1[j][1] + 2 * k2[j][1] + 2 * k3[j][1] + k4[j][1])]; });
        z += h;
      }
      return res;
    }
    function draw() {
      var c = C(), r = solve(), A = newSVG(svgWrap, container, 280, 'Photon numbers in three light waves exchanging energy as they travel through a nonlinear crystal'), svg = A.svg, fs = A.fs, W = A.W;
      var ymax = 0; r.forEach(function (p) { ymax = Math.max(ymax, p[1][0], p[1][1], p[1][2]); });
      ymax = Math.ceil(ymax * 1.1 * 4) / 4;
      var F = frame(svg, c, fs, { L: 52, R: W - 16, T: 30, B: 234, x0: 0, x1: 6, y0: 0, y1: ymax, xt: ticks(0, 6, 1), yt: ticks(0, ymax, ymax > 2 ? 1 : 0.5), xl: 'distance into crystal (relative)', yl: 'photon flux' });
      var cols = [RED, AMBER, GREEN], names = ['ω₁ (1550 nm)', 'ω₂ (1064 nm)', 'ω₃ (631 nm)'];
      [0, 1, 2].forEach(function (j) { line(svg, r.map(function (p) { return [F.X(p[0]), F.Y(p[1][j])]; }), cols[j], 2.4); });
      names.forEach(function (nm, j) { txt(svg, 56 + j * Math.min(150, (W - 70) / 3), 16, '— ' + nm, { anchor: 'start', size: fs(9.5), fill: cols[j], weight: 600 }); });
    }
    function write() {
      var r = solve(), e = r[r.length - 1][1], s0 = r[0][1], mx3 = 0, mx1 = 0;
      r.forEach(function (p) { mx3 = Math.max(mx3, p[1][2]); mx1 = Math.max(mx1, p[1][0]); });
      if (mode === 0) out.innerHTML = 'Each ω₃ photon is made from <strong>one ω₁ photon and one ω₂ photon</strong>, so both inputs fall by exactly the number of ω₃ photons created. With ' + (Math.abs(ratio - 1) < 0.03 ? 'equal photon numbers, both inputs can be used up completely' : 'unequal photon numbers, the scarcer input runs out first; the spare photons of the other cannot convert, and the waves then trade energy back') + '. Peak conversion: <strong>' + sig(mx3 / Math.min(1, ratio) * 100, 3) + '%</strong> of the scarcer input’s photons.';
      else out.innerHTML = 'A strong ω₃ beam meets a weak ω₂ beam (here ' + sig(5 * ratio, 2) + '% as many photons). Each ω₃ photon that splits gives <strong>one ω₂ photon and one ω₁ photon</strong>, so the weak beam is <em>amplified</em> while a new beam at the difference frequency appears. The ω₁ wave reaches <strong>' + sig(mx1 * 100, 3) + '%</strong> of the initial ω₃ photon flux. This is parametric amplification (Part 5).';
      out.innerHTML += NOTE + 'These are the Manley–Rowe relations: photons are created and destroyed in matched numbers. Because ω₃ = ω₁ + ω₂, energy is conserved too. A phase mismatch makes energy slosh back and forth before much is converted.</span>';
    }
    draw(); write();
    onResize(draw);
    onTheme(draw);
  };

  /* Poling period calculator for PPLN */
  FIG['fig-nlo-tuning'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Lam = 7, Lmm = 10;
    function n(l) { var q = l * l; return Math.sqrt(1 + 2.2454 * q / (q - 0.01242) + 1.3005 * q / (q - 0.05313) + 6.8972 * q / (q - 331.33)); }
    function per(l) { return 1 / (2 * n(l / 2) / l - 2 * n(l) / l); }
    function pmWave(L) { var a = 0.85, b = 2.2; for (var k = 0; k < 60; k++) { var m = (a + b) / 2; if (per(m) < L) a = m; else b = m; } return (a + b) / 2; }
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nlo-tu-p', label: 'Poling period Λ (μm)', min: 4.5, max: 32, step: 0.05, value: Lam, onChange: function (v) { Lam = v; draw(); write(); } });
    FIG.slider(ctr, { id: 'nlo-tu-l', label: 'Crystal length (mm)', min: 1, max: 40, step: 1, value: Lmm, onChange: function (v) { Lmm = v; draw(); write(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), wide = (svgWrap.clientWidth || container.clientWidth || 700) >= 560, H = wide ? 270 : 500;
      var A = newSVG(svgWrap, container, H, 'Poling period needed to double each wavelength in lithium niobate, and the narrow band of wavelengths doubled by a chosen period'), svg = A.svg, fs = A.fs, W = A.W;
      var pw = wide ? Math.round(W * 0.55) : W;
      var F = frame(svg, c, fs, { L: 52, R: pw - 14, T: 14, B: 226, x0: 0.85, x1: 2.2, y0: 0, y1: 36, xt: [[1, '1.0'], [1.4, '1.4'], [1.8, '1.8'], [2.2, '2.2']], yt: ticks(0, 35, 5), xl: 'laser wavelength (μm)', yl: 'poling period (μm)' });
      var p = []; for (var l = 0.85; l <= 2.2001; l += 0.01) { var v = per(l); if (v > 0 && v < 36) p.push([F.X(l), F.Y(v)]); }
      line(svg, p, BLUE, 2.4);
      var lm = pmWave(Lam);
      el('line', { x1: F.X(0.85), y1: F.Y(Lam), x2: F.X(lm), y2: F.Y(Lam), stroke: AMBER, 'stroke-dasharray': '4 3', 'stroke-width': 1.8 }, svg);
      el('line', { x1: F.X(lm), y1: F.Y(Lam), x2: F.X(lm), y2: F.Y(0), stroke: AMBER, 'stroke-dasharray': '4 3', 'stroke-width': 1.8 }, svg);
      el('circle', { cx: F.X(lm), cy: F.Y(Lam), r: 5, fill: AMBER }, svg);
      var g = el('g', { transform: wide ? 'translate(' + pw + ',0)' : 'translate(0,262)' }, svg), gw = wide ? W - pw : W;
      var sp = Math.max(0.5, Math.ceil(fwhm() * 3 * 2) / 2), st = sp > 4 ? Math.ceil(sp / 2) : sp / 2;
      var G = frame(g, c, fs, { L: 50, R: gw - 14, T: 14, B: 226, x0: -sp, x1: sp, y0: 0, y1: 1.1, xt: ticks(-sp, sp, st), yt: [[0, '0'], [0.5, '½'], [1, '1']], xl: 'detuning from ' + Math.round(lm * 1000) + ' nm (nm)', yl: 'efficiency' });
      var q = []; for (var d = -sp; d <= sp + 1e-6; d += sp / 200) { var ll = lm + d / 1000, dk = 2 * Math.PI * (2 * n(ll / 2) / ll - 2 * n(ll) / ll - 1 / Lam) * 1000, x = dk * Lmm / 2; q.push([G.X(d), G.Y(x === 0 ? 1 : Math.pow(Math.sin(x) / x, 2))]); }
      line(g, q, PURPLE, 2.2);
    }
    function fwhm() { var lm = pmWave(Lam), d = 0; for (d = 0; d < 50; d += 0.005) { var ll = lm + d / 1000, dk = 2 * Math.PI * (2 * n(ll / 2) / ll - 2 * n(ll) / ll - 1 / Lam) * 1000, x = dk * Lmm / 2; if (Math.pow(Math.sin(x) / x, 2) < 0.5) break; } var d2 = 0; for (d2 = 0; d2 < 50; d2 += 0.005) { var l2 = lm - d2 / 1000, k2 = 2 * Math.PI * (2 * n(l2 / 2) / l2 - 2 * n(l2) / l2 - 1 / Lam) * 1000, x2 = k2 * Lmm / 2; if (Math.pow(Math.sin(x2) / x2, 2) < 0.5) break; } return d + d2; }
    function write() {
      var lm = pmWave(Lam);
      out.innerHTML = 'A period of <strong>' + Lam.toFixed(2) + ' μm</strong> doubles <strong>' + Math.round(lm * 1000) + ' nm</strong> light to ' + Math.round(lm * 500) + ' nm. A ' + Lmm + ' mm crystal accepts a band about <strong>' + sig(fwhm(), 2) + ' nm</strong> wide (full width at half maximum).' +
        NOTE + 'Calculated for magnesium-doped lithium niobate at room temperature, using its largest coefficient d₃₃ with all waves polarized along the crystal’s z axis. About 7 μm doubles 1064 nm and about 19.5 μm doubles the 1550 nm telecom band. Because the period is drawn by lithography, any wavelength in the crystal’s transparency range can be phase-matched; heating the crystal fine-tunes it.</span>';
    }
    draw(); write();
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-nlo4'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, mixQuiz([
      { question: 'Quasi-phase matching works by…', options: ['Heating the crystal', 'Reversing the sign of the nonlinear coefficient every coherence length', 'Using two lasers', 'Polishing the crystal'], answer: 1, explanation: 'Contributions that would cancel are flipped so they add.' },
      { question: 'The poling period for first-order quasi-phase matching is…', options: ['One coherence length', 'Two coherence lengths', 'One wavelength', 'One millimetre'], answer: 1, explanation: 'Λ = 2Lc = 2π/Δk.' },
      { question: 'Compared with perfect phase matching, first-order QPM gives an intensity reduced by…', options: ['Nothing', '(2/π)², about 0.41', 'A factor of 10', 'A factor of 2'], answer: 1, explanation: 'The effective coefficient is (2/π)d.' },
      { question: 'A big advantage of QPM in lithium niobate is that it can use…', options: ['The crystal’s largest coefficient, d₃₃, at almost any wavelength', 'Unpolarized light', 'Glass', 'No laser'], answer: 0, explanation: 'All waves can share one polarization.' },
      { question: 'Periodic poling of lithium niobate is done by…', options: ['Cutting and gluing', 'Applying strong electric fields through patterned electrodes', 'Magnetic fields', 'Chemical etching only'], answer: 1, explanation: 'Electric-field poling, demonstrated in 1993.' },
      { question: 'In sum-frequency generation, each ω₃ photon is created from…', options: ['Two ω₁ photons', 'One ω₁ photon and one ω₂ photon', 'Three photons', 'Nothing'], answer: 1, explanation: 'ω₃ = ω₁ + ω₂.' },
      { question: 'The Manley–Rowe relations state that…', options: ['Light always slows down', 'Photons are created and destroyed in matched numbers', 'Energy is not conserved', 'Crystals must be cold'], answer: 1, explanation: 'Derived for radio circuits in 1956.' },
      { question: 'In difference-frequency generation, the weaker input beam…', options: ['Is absorbed', 'Is amplified', 'Is unchanged', 'Changes colour'], answer: 1, explanation: 'Each split pump photon adds one photon to it.' },
      { question: 'Mixing 1550 nm and 980 nm light by sum-frequency generation gives about…', options: ['1265 nm', '600 nm', '2665 nm', '490 nm'], answer: 1, explanation: '1/λ = 1/1550 + 1/980.' },
      { question: 'Mixing red and green light makes us see yellow because…', options: ['Yellow photons are created', 'Our eyes’ colour receptors respond to the combination; no new wavelengths appear', 'Light waves average', 'The air is nonlinear'], answer: 1, explanation: 'Linear mixing creates no new frequencies; nonlinear mixing does.' }
    ]));
  };

})();
