/* ==========================================================================
   RNLearn — Raman, Brillouin and Two-Photon Absorption (When Light Meets Light, Part 9)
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

  var NLO_PART = 9;
  FIG['fig-nlo-map'] = function (figEl) { seriesMap(figEl); };

  FIG['fig-nlo9-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Raman scattering', color: GREEN },
      { name: 'Brillouin scattering', color: BLUE },
      { name: 'Multiphoton absorption', color: PURPLE }
    ], [
      { year: '1922', icon: '🔊', era: 1, sec: 5, title: 'Light scattered by sound', text: 'Léon Brillouin predicts that sound waves in a material scatter light with a small frequency shift.' },
      { year: '1928', icon: '🌈', era: 0, sec: 3, title: 'The Raman effect', text: 'C. V. Raman and K. S. Krishnan in Calcutta see faint shifted colours in light scattered by liquids.' },
      { year: '1931', icon: '✌️', era: 2, sec: 6, title: 'Two photons at once', text: 'Maria Göppert-Mayer predicts that an atom can absorb two photons simultaneously.' },
      { year: '1961', icon: '💡', era: 2, sec: 6, title: 'Two-photon absorption seen', text: 'Wolfgang Kaiser and Geoffrey Garrett excite blue fluorescence in a crystal with a red ruby laser.' },
      { year: '1962', icon: '🔴', era: 0, sec: 3, title: 'Stimulated Raman scattering', text: 'Eric Woodbury and Wai Ng at Hughes find unexpected light emerging from a nitrobenzene Kerr cell.' },
      { year: '1964', icon: '🔉', era: 1, sec: 5, title: 'Stimulated Brillouin scattering', text: 'Raymond Chiao, Charles Townes and Boris Stoicheff drive sound waves in quartz with laser light.' },
      { year: '1972', icon: '🧵', era: 0, sec: 3, title: 'Raman in fibres', text: 'Roger Stolen, Erich Ippen and Andrew Tynes make a Raman laser in a glass fibre.' },
      { year: '1990', icon: '🔬', era: 2, sec: 6, title: 'Two-photon microscopy', text: 'Winfried Denk, James Strickler and Watt Webb image living cells by two-photon fluorescence.' },
      { year: '2008', icon: '🧫', era: 0, sec: 4, title: 'Stimulated Raman microscopy', text: 'Christian Freudiger, Sunney Xie and colleagues image molecules in cells without labels using SRS.' },
      { year: '2019', icon: '📏', era: 1, sec: 7, title: 'Brillouin lasers on chips', text: 'Integrated Brillouin lasers reach sub-hertz fundamental linewidths.' }
    ]);
  };

  /* Cascaded stimulated Raman scattering in a fibre */
  FIG['fig-nlo-raman'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var P = 12, Lkm = 1, NO = 6, g = 2.0, a = 0.25 / 4.343, seed = 1e-7, NZ = 1000;
    choices(container, ['1 km of fibre', '0.5 km', '2 km'], 0, function (i) { Lkm = [1, 0.5, 2][i]; draw(); write(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nlo-ram-p', label: 'Pump power (W)', min: 1, max: 60, step: 0.5, value: P, onChange: function (v) { P = v; draw(); write(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    var cols = [GREEN, '#ca8a04', AMBER, '#ea580c', RED, '#be123c', PURPLE];
    function wl(k) { var f = 299792.458 / 1064 - 13.2 * k; return 299792.458 / f; }
    function run() {
      var pw = [P], hist = [], dz = Lkm / NZ, k;
      for (k = 1; k <= NO; k++) pw.push(seed);
      for (var i = 0; i <= NZ; i++) {
        if (i % 10 === 0) hist.push(pw.slice());
        var d = [];
        for (k = 0; k <= NO; k++) { var v = -a * pw[k]; if (k > 0) v += g * pw[k - 1] * pw[k]; if (k < NO) v -= g * pw[k] * pw[k + 1] * (wl(k + 1) / wl(k)); d.push(v); }
        for (k = 0; k <= NO; k++) pw[k] = Math.max(0, pw[k] + d[k] * dz);
      }
      return { out: pw, hist: hist };
    }
    function draw() {
      var c = C(), r = run(), wide = (svgWrap.clientWidth || container.clientWidth || 700) >= 560, H = wide ? 280 : 520;
      var A = newSVG(svgWrap, container, H, 'Spectrum of light leaving a fibre, showing the pump and a cascade of Raman-shifted Stokes lines, and the power in each line along the fibre'), svg = A.svg, fs = A.fs, W = A.W;
      var pw = wide ? Math.round(W * 0.5) : W, ymax = Math.max(5, Math.ceil(P / 5) * 5);
      var F = frame(svg, c, fs, { L: 48, R: pw - 14, T: 16, B: 232, x0: 1040, x1: 1500, y0: 0, y1: ymax, xt: ticks(1100, 1500, 100), yt: ticks(0, ymax, ymax / 5), xl: 'wavelength leaving the fibre (nm)', yl: 'power (W)' });
      for (var k = 0; k <= NO; k++) {
        var x = F.X(wl(k)), v = r.out[k];
        el('line', { x1: x, y1: F.Y(0), x2: x, y2: F.Y(Math.min(ymax, v)), stroke: cols[k], 'stroke-width': 6 }, svg);
        if (v > 0.02 * ymax) txt(svg, x, F.Y(Math.min(ymax, v)) - 6, k === 0 ? 'pump' : 'S' + k, { size: fs(9), fill: cols[k], weight: 600 });
      }
      var g2 = el('g', { transform: wide ? 'translate(' + pw + ',0)' : 'translate(0,260)' }, svg), gw = wide ? W - pw : W;
      var G = frame(g2, c, fs, { L: 48, R: gw - 14, T: 16, B: 232, x0: 0, x1: Lkm, y0: 0, y1: ymax, xt: ticks(0, Lkm, Lkm / 4), yt: ticks(0, ymax, ymax / 5), xl: 'distance along the fibre (km)', yl: 'power (W)' });
      for (k = 0; k <= NO; k++) {
        var pts = r.hist.map(function (h, i) { return [G.X(Math.min(Lkm, i * 10 * Lkm / NZ)), G.Y(Math.min(ymax, h[k]))]; });
        if (Math.max.apply(null, r.hist.map(function (h) { return h[k]; })) > 0.01 * ymax) line(g2, pts, cols[k], 2.2);
      }
    }
    function write() {
      var r = run(), best = 0, k;
      for (k = 1; k <= NO; k++) if (r.out[k] > r.out[best]) best = k;
      var n = 0; for (k = 1; k <= NO; k++) if (r.out[k] > 0.05 * P) n = k;
      out.innerHTML = (n === 0 ? 'Below the Raman threshold: almost all of the pump passes through, and the Stokes light, growing from spontaneous scattering, is still too weak to see.' : 'The pump has generated <strong>' + n + ' Stokes order' + (n > 1 ? 's' : '') + '</strong>. Most of the power leaves at <strong>' + Math.round(wl(best)) + ' nm</strong>' + (best === 0 ? ' (still the pump)' : '') + '.') +
        NOTE + 'Each Stokes line is shifted down by 13.2 THz, the strongest vibration of silica glass. When a Stokes line becomes strong it acts as a pump for the next one, so light cascades to longer wavelengths. Calculated for a fibre with Raman gain 2 per watt per kilometre (an effective area of about 50 μm²), pumped at 1064 nm, with photons conserved at each step. Watch the power pass from line to line along the fibre on the right.</span>';
    }
    draw(); write();
    onResize(draw);
    onTheme(draw);
  };

  /* Stimulated Brillouin scattering threshold in a fibre */
  FIG['fig-nlo-brillouin'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Lkm = 20, Pin = 5, g = 0.625, a = 0.2 / 4.343 / 1000, seed = 1e-9, NZ = 500, cache = {};
    choices(container, ['20 km', '50 km', '5 km', '1 km'], 0, function (i) { Lkm = [20, 50, 5, 1][i]; cache = {}; draw(); write(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nlo-sbs-p', label: 'Input power (mW)', min: 0.5, max: 40, step: 0.5, value: Pin, onChange: function (v) { Pin = v; draw(); write(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function solve(Pmw) {
      var key = Lkm + ':' + Pmw; if (cache[key]) return cache[key];
      var P0 = Pmw * 1e-3, L = Lkm * 1000, dz = L / NZ;
      function shoot(Ps0) { var Pp = P0, Ps = Ps0; for (var i = 0; i < NZ; i++) { var gp = g * Pp * Ps, dP = -gp - a * Pp, dS = -gp + a * Ps; Pp += dP * dz; Ps += dS * dz; if (Ps <= 0 || Pp <= 0) return [-1, Pp]; } return [Ps, Pp]; }
      var lo = Math.log(seed * 1e-12), hi = Math.log(P0 * 0.999);
      for (var k = 0; k < 50; k++) { var m = (lo + hi) / 2, s = shoot(Math.exp(m)); if (s[0] <= seed) lo = m; else hi = m; }
      var res = shoot(Math.exp(lo)); cache[key] = [Math.max(0, res[1]) * 1e3, Math.exp(lo) * 1e3]; return cache[key];
    }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 280, 'Power transmitted through and reflected back from an optical fibre against input power, showing the stimulated Brillouin threshold'), svg = A.svg, fs = A.fs, W = A.W;
      var F = frame(svg, c, fs, { L: 52, R: W - 16, T: 14, B: 232, x0: 0, x1: 40, y0: 0, y1: 40, xt: ticks(0, 40, 10), yt: ticks(0, 40, 10), xl: 'power into the fibre (mW)', yl: 'power out (mW)' });
      var tr = [], rf = [];
      for (var p = 0.5; p <= 40.01; p += 0.5) { var s = solve(p); tr.push([F.X(p), F.Y(s[0])]); rf.push([F.X(p), F.Y(s[1])]); }
      line(svg, [[F.X(0), F.Y(0)], [F.X(40), F.Y(40 * Math.exp(-a * Lkm * 1000))]], c.faint, 1.2, { 'stroke-dasharray': '4 4' });
      line(svg, tr, BLUE, 2.4); line(svg, rf, RED, 2.4);
      var s0 = solve(Pin);
      el('circle', { cx: F.X(Pin), cy: F.Y(s0[0]), r: 5, fill: BLUE }, svg);
      el('circle', { cx: F.X(Pin), cy: F.Y(s0[1]), r: 5, fill: RED }, svg);
      txt(svg, F.X(1), F.Y(37), 'blue: transmitted', { anchor: 'start', size: fs(9.5), fill: BLUE });
      txt(svg, F.X(1), F.Y(33.5), 'red: reflected back (Brillouin)', { anchor: 'start', size: fs(9.5), fill: RED });
      txt(svg, F.X(39), F.Y(40 * Math.exp(-a * Lkm * 1000)) - 6, 'without Brillouin', { anchor: 'end', size: fs(9), fill: c.muted });
    }
    function write() {
      var s = solve(Pin), Leff = (1 - Math.exp(-a * Lkm * 1000)) / a, th = 21 * 80e-12 / (5e-11 * Leff) * 1e3;
      out.innerHTML = 'Into ' + Lkm + ' km of fibre: <strong>' + sig(Pin, 3) + ' mW</strong>. Transmitted: <strong>' + sig(s[0], 3) + ' mW</strong>. Reflected back: <strong>' + sig(s[1], 3) + ' mW</strong>. The usual threshold estimate for this length is about <strong>' + sig(th, 2) + ' mW</strong>.' +
        NOTE + 'Light and a sound wave in the glass reinforce each other: the light’s beating squeezes the glass by electrostriction, and the sound wave reflects light back, shifted down by about 11 GHz. Above threshold almost all extra power is sent backwards, so the transmitted power hardly rises. Calculated for a narrow-linewidth laser at 1550 nm in standard fibre (Brillouin gain 5 × 10⁻¹¹ m/W, effective area 80 μm², loss 0.2 dB/km), growing from thermal noise. Longer fibres have lower thresholds.</span>';
    }
    draw(); write();
    onResize(draw);
    onTheme(draw);
  };

  /* Multiphoton excitation confined to the focus */
  FIG['fig-nlo-twophoton'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var order = 2, NAv = 0.6, lam = 0.8;
    choices(container, ['One-photon', 'Two-photon', 'Three-photon'], 1, function (i) { order = i + 1; draw(); write(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nlo-tp-na', label: 'Numerical aperture of the lens', min: 0.2, max: 1.0, step: 0.05, value: NAv, onChange: function (v) { NAv = v; draw(); write(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function beam() { var w0 = lam / (Math.PI * NAv), zR = Math.PI * w0 * w0 / lam; return { w0: w0, zR: zR }; }
    function plane(z) { var b = beam(), u = 1 + (z / b.zR) * (z / b.zR); return Math.pow(u, -(order - 1)); }
    function draw() {
      var c = C(), b = beam(), wide = (svgWrap.clientWidth || container.clientWidth || 700) >= 560, H = wide ? 280 : 540;
      var A = newSVG(svgWrap, container, H, 'Side view of a laser beam focused into a fluorescent sample, showing where fluorescence is excited, and the total signal from each plane against depth'), svg = A.svg, fs = A.fs, W = A.W;
      var pw = wide ? Math.round(W * 0.55) : W, zr = 15, rr = 6;
      var L = 44, R = pw - 14, T = 16, B = 232, nx = 180, ny = 90;
      var off = document.createElement('canvas'); off.width = nx; off.height = ny;
      var octx = off.getContext('2d'), img = octx.createImageData(nx, ny), bg = rgbOf(c.surface), fg = rgbOf(order === 1 ? GREEN : order === 2 ? '#16a34a' : '#0e7490');
      var vals = new Float64Array(nx * ny), mx = 0;
      for (var j = 0; j < ny; j++) for (var i = 0; i < nx; i++) {
        var z = -zr + 2 * zr * (i + 0.5) / nx, r = -rr + 2 * rr * (j + 0.5) / ny, w2 = b.w0 * b.w0 * (1 + (z / b.zR) * (z / b.zR)), I = (b.w0 * b.w0 / w2) * Math.exp(-2 * r * r / w2), v = Math.pow(I, order);
        vals[j * nx + i] = v; if (v > mx) mx = v;
      }
      for (var q = 0; q < nx * ny; q++) { var t = Math.pow(vals[q] / mx, 0.45), p = q * 4; img.data[p] = bg[0] + (fg[0] - bg[0]) * t; img.data[p + 1] = bg[1] + (fg[1] - bg[1]) * t; img.data[p + 2] = bg[2] + (fg[2] - bg[2]) * t; img.data[p + 3] = 255; }
      octx.putImageData(img, 0, 0);
      el('image', { x: L, y: T, width: R - L, height: B - T, preserveAspectRatio: 'none', href: off.toDataURL() }, svg);
      el('rect', { x: L, y: T, width: R - L, height: B - T, fill: 'none', stroke: c.border }, svg);
      var X = function (z) { return L + (z + zr) / (2 * zr) * (R - L); }, Y = function (r) { return T + (r + rr) / (2 * rr) * (B - T); };
      var up = [], dn = [];
      for (var zz = -zr; zz <= zr + 0.01; zz += 0.25) { var w = b.w0 * Math.sqrt(1 + (zz / b.zR) * (zz / b.zR)); up.push([X(zz), Y(Math.max(-rr, -w))]); dn.push([X(zz), Y(Math.min(rr, w))]); }
      line(svg, up, c.muted, 1, { 'stroke-dasharray': '3 3' }); line(svg, dn, c.muted, 1, { 'stroke-dasharray': '3 3' });
      txt(svg, (L + R) / 2, B + 18, 'depth z (μm)  →   light travels this way', { size: fs(9.5), fill: c.muted });
      [-10, 0, 10].forEach(function (zt) { txt(svg, X(zt), B + 32, String(zt).replace('-', '−'), { size: fs(9), fill: c.muted }); });
      txt(svg, L + 6, T + 14, order === 1 ? 'fluorescence ∝ I' : order === 2 ? 'fluorescence ∝ I²' : 'fluorescence ∝ I³', { anchor: 'start', size: fs(10), fill: c.ink, weight: 600 });
      var g2 = el('g', { transform: wide ? 'translate(' + pw + ',0)' : 'translate(0,284)' }, svg), gw = wide ? W - pw : W;
      var G = frame(g2, c, fs, { L: 48, R: gw - 14, T: 16, B: 222, x0: -zr, x1: zr, y0: 0, y1: 1.1, xt: ticks(-15, 15, 5), yt: ticks(0, 1, 0.25), xl: 'depth z (μm)', yl: 'signal from that plane' });
      [1, 2, 3].forEach(function (o) {
        var pts = []; for (var z2 = -zr; z2 <= zr + 0.01; z2 += 0.1) { var u = 1 + (z2 / b.zR) * (z2 / b.zR); pts.push([G.X(z2), G.Y(Math.pow(u, -(o - 1)))]); }
        line(g2, pts, o === order ? (o === 1 ? GREEN : o === 2 ? '#16a34a' : TEAL) : c.faint, o === order ? 2.6 : 1.2);
      });
    }
    function write() {
      var b = beam(), fw = order === 1 ? Infinity : order === 2 ? 2 * b.zR : 2 * b.zR * Math.sqrt(Math.SQRT2 - 1);
      out.innerHTML = 'Beam waist <strong>' + sig(b.w0, 2) + ' μm</strong>, Rayleigh range <strong>' + sig(b.zR, 2) + ' μm</strong> (800 nm light). ' + (order === 1 ? 'With one-photon excitation, <strong>every plane gives the same total signal</strong>: the whole cone glows, above and below the focus, and the image has no depth selectivity.' : 'With ' + (order === 2 ? 'two' : 'three') + '-photon excitation, signal comes from a slice about <strong>' + sig(fw, 2) + ' μm</strong> thick around the focus: the microscope sees only the focal plane.') +
        NOTE + 'The total power crossing each plane is the same, but it is spread over an area that grows away from the focus. One-photon absorption depends on intensity, so the spreading cancels out. Two-photon absorption depends on intensity squared, so it is concentrated where the beam is tightest. A higher numerical aperture gives a thinner slice. This is why two-photon microscopes see sharp sections deep inside living tissue, and why two-photon 3D printers can write inside a block of resin.</span>';
    }
    draw(); write();
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-nlo9'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, mixQuiz([
      { question: 'In Raman scattering, the scattered light is shifted in frequency by…', options: ['The laser’s pulse length', 'A vibration frequency of the molecules', 'The speed of the observer', 'Nothing: it is unshifted'], answer: 1, explanation: 'Stokes light loses one vibrational quantum; anti-Stokes light gains one.' },
      { question: 'Stimulated Raman scattering was first seen by accident in…', options: ['A fibre in 1990', 'A nitrobenzene Kerr cell inside a ruby laser in 1962', 'Sunlight in 1928', 'A microscope in 2008'], answer: 1, explanation: 'Woodbury and Ng at Hughes.' },
      { question: 'A cascade of Raman Stokes lines happens because…', options: ['Each strong Stokes line pumps the next one', 'The fibre melts', 'Photons gain energy', 'Dispersion is anomalous'], answer: 0, explanation: 'Light steps down by one vibrational quantum at a time.' },
      { question: 'Raman fibre amplifiers are useful because…', options: ['They need no pump', 'Gain can be placed at any wavelength by choosing the pump wavelength', 'They only work at 1064 nm', 'They emit sound'], answer: 1, explanation: 'The gain sits about 13 THz below whatever pump is used.' },
      { question: 'Stimulated Raman scattering microscopy lets biologists…', options: ['Image specific molecules without fluorescent labels', 'See only metals', 'Measure temperature only', 'Image without light'], answer: 0, explanation: 'Contrast comes from molecular vibrations.' },
      { question: 'Brillouin scattering involves light interacting with…', options: ['Molecular vibrations at tens of terahertz', 'Sound waves, giving shifts of about 10 GHz', 'Electrons in a plasma', 'Gravitational waves'], answer: 1, explanation: 'Acoustic phonons: small shifts, light scattered backwards.' },
      { question: 'Above the stimulated Brillouin threshold in a fibre…', options: ['Transmitted power keeps rising freely', 'Most extra power is reflected back towards the laser', 'The fibre becomes transparent to all light', 'Light speeds up'], answer: 1, explanation: 'Transmitted power clamps; this limits narrow-linewidth lasers in long fibres.' },
      { question: 'Two-photon absorption was predicted in 1931 by…', options: ['Albert Einstein', 'Maria Göppert-Mayer', 'C. V. Raman', 'Léon Brillouin'], answer: 1, explanation: 'Its unit of cross-section, the GM, is named after her.' },
      { question: 'Two-photon microscopy gives optical sectioning because…', options: ['It uses a pinhole', 'Excitation depends on intensity squared, so it happens only at the focus', 'It uses X-rays', 'It uses sound'], answer: 1, explanation: 'Out-of-focus planes receive too low an intensity.' },
      { question: 'Two-photon polymerization is used to…', options: ['Print three-dimensional structures with sub-micrometre features', 'Cool atoms', 'Amplify sound', 'Make fibres'], answer: 0, explanation: 'Kawata and colleagues printed a micrometre-scale bull in 2001.' }
    ]));
  };

})();
