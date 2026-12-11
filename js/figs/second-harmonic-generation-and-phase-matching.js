/* ==========================================================================
   RNLearn — Frequency Doubling and Phase Matching (When Light Meets Light, Part 3)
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

  var NLO_PART = 3;
  FIG['fig-nlo-map'] = function (figEl) { seriesMap(figEl); };

  FIG['fig-nlo3-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'First harmonics', color: AMBER },
      { name: 'Phase matching', color: BLUE },
      { name: 'Practical doublers', color: GREEN }
    ], [
      { year: '1961', icon: '🟣', era: 0, sec: 1, title: 'A tiny efficiency', text: 'Franken’s group converts about one part in a hundred million of their ruby light into ultraviolet in quartz.' },
      { year: '1962', icon: '🧭', era: 1, sec: 6, title: 'Giordmaine', text: 'Joseph Giordmaine at Bell Labs uses the birefringence of KDP to match the speeds of red and ultraviolet light.' },
      { year: '1962', icon: '🧭', era: 1, sec: 6, title: 'Maker and colleagues', text: 'Maker, Terhune, Nisenoff and Savage at Ford independently phase-match in KDP and explain the oscillating “Maker fringes”.' },
      { year: '1962', icon: '📐', era: 1, sec: 4, title: 'Coupled-wave theory', text: 'Armstrong, Bloembergen, Ducuing and Pershan give the equations for how harmonic light grows and the role of the phase mismatch.' },
      { year: '1964', icon: '🟩', era: 2, sec: 7, title: 'Lithium niobate', text: 'Lithium niobate is grown as large crystals and soon used for frequency doubling and modulation.' },
      { year: '1968', icon: '🎯', era: 1, sec: 5, title: 'Focusing theory', text: 'Gary Boyd and David Kleinman work out how tightly to focus a beam into a crystal for the most second harmonic.' },
      { year: '1976', icon: '🟢', era: 2, sec: 7, title: 'KTP', text: 'Potassium titanyl phosphate is introduced as a nonlinear crystal; it later doubles the light in green laser pointers.' },
      { year: '1985', icon: '💠', era: 2, sec: 7, title: 'BBO', text: 'Beta barium borate, from Chen Chuangtian’s group in Fuzhou, opens efficient doubling into the ultraviolet.' },
      { year: '1989', icon: '💠', era: 2, sec: 7, title: 'LBO', text: 'Lithium triborate, also from Fuzhou, handles very high powers with a wide acceptance angle.' },
      { year: '2010s', icon: '🟢', era: 2, sec: 7, title: 'Everywhere', text: 'Frequency-doubled lasers are used in eye surgery, chip inspection, displays and laser pointers.' }
    ]);
  };

  /* Phasor chain and harmonic build-up */
  FIG['fig-nlo-buildup'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var matched = false, Lc = 8, zmax = 60, z = 0, last = null, playing = true;
    choices(container, ['Not phase-matched', 'Phase-matched'], 0, function (i) { matched = i === 1; write(); draw(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nlo-b-lc', label: 'Coherence length (μm)', min: 2, max: 30, step: 1, value: Lc, onChange: function (v) { Lc = v; write(); draw(); } });
    var row = div('', container); row.style.cssText = ROW_CSS;
    var pb = FIG.button(row, { label: 'Pause', onClick: function () { playing = !playing; pb.textContent = playing ? 'Pause' : 'Play'; } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function chain(upto) {
      var pts = [[0, 0]], x = 0, y = 0, dk = matched ? 0 : Math.PI / Lc;
      for (var s = 0; s < upto; s += 0.5) { x += 0.5 * Math.cos(dk * s); y += 0.5 * Math.sin(dk * s); pts.push([x, y]); }
      return pts;
    }
    function I(zz) { if (matched) return zz * zz; var dk = Math.PI / Lc; return Math.pow(2 * Math.sin(dk * zz / 2) / dk, 2); }
    function draw() {
      var c = C(), wide = (svgWrap.clientWidth || container.clientWidth || 700) >= 560, H = wide ? 270 : 500;
      var A = newSVG(svgWrap, container, H, 'Contributions to the second harmonic from each slice of crystal drawn as arrows, and the harmonic intensity against depth'), svg = A.svg, fs = A.fs, W = A.W;
      svg.style.overflow = 'hidden';
      var pw = wide ? Math.round(W * 0.42) : W, ph = wide ? 250 : 230;
      el('rect', { x: 8, y: 8, width: pw - 16, height: ph - 16, rx: 6, fill: c.raised, stroke: c.border }, svg);
      txt(svg, pw / 2, 24, 'each slice adds a small wave; arrows show their phases', { size: fs(9), fill: c.muted });
      var full = chain(zmax), xs = full.map(function (p) { return p[0]; }), ys = full.map(function (p) { return p[1]; });
      var mnx = Math.min.apply(null, xs), mxx = Math.max.apply(null, xs), mny = Math.min.apply(null, ys), mxy = Math.max.apply(null, ys);
      var sc = Math.min((pw - 60) / Math.max(1, mxx - mnx), (ph - 70) / Math.max(1, mxy - mny));
      var ox = pw / 2 - (mnx + mxx) / 2 * sc, oy = 30 + (ph - 40) / 2 + (mny + mxy) / 2 * sc;
      var cur = chain(z);
      line(svg, full.map(function (p) { return [ox + p[0] * sc, oy - p[1] * sc]; }), c.border, 1.5);
      line(svg, cur.map(function (p) { return [ox + p[0] * sc, oy - p[1] * sc]; }), GREEN, 2.5);
      var e = cur[cur.length - 1];
      el('line', { x1: ox, y1: oy, x2: ox + e[0] * sc, y2: oy - e[1] * sc, stroke: PURPLE, 'stroke-width': 3 }, svg);
      el('circle', { cx: ox, cy: oy, r: 3, fill: c.ink }, svg);
      txt(svg, pw / 2, ph - 14, 'purple: total harmonic field at depth ' + Math.round(z) + ' μm', { size: fs(9), fill: PURPLE });
      var g = el('g', { transform: wide ? 'translate(' + pw + ',0)' : 'translate(0,' + (ph + 6) + ')' }, svg), gw = wide ? W - pw : W;
      var ymax = matched ? zmax * zmax : Math.pow(2 * Lc / Math.PI, 2) * 1.15;
      var F = frame(g, c, fs, { L: 50, R: gw - 14, T: 14, B: (wide ? 270 : 260) - 40, x0: 0, x1: zmax, y0: 0, y1: ymax, xt: ticks(0, 60, 10), yt: [[0, '0'], [ymax / 2, matched ? '½' : sig(ymax / 2 / 3600, 2)], [ymax, matched ? '1' : sig(ymax / 3600, 2)]], xl: 'depth into the crystal (μm)', yl: 'harmonic intensity' });
      var pts = []; for (var zz = 0; zz <= zmax + 1e-6; zz += 0.5) pts.push([F.X(zz), F.Y(I(zz))]);
      line(g, pts, PURPLE, 2.2);
      el('circle', { cx: F.X(z), cy: F.Y(I(z)), r: 4.5, fill: PURPLE }, g);
      if (!matched) for (var k = 1; k * Lc <= zmax; k++) { el('line', { x1: F.X(k * Lc), y1: F.Y(0), x2: F.X(k * Lc), y2: F.Y(ymax), stroke: k % 2 ? GREEN : c.faint, 'stroke-dasharray': '2 3' }, g); }
    }
    function write() {
      out.innerHTML = matched ? 'With <strong>phase matching</strong>, every slice’s contribution arrives in step with the others. The arrows line up, the field grows in proportion to the depth, and the intensity grows as the <strong>square</strong> of the crystal length.' +
        NOTE + 'The intensity scale is relative to the phase-matched output after 60 μm. Real doubling crystals are millimetres to centimetres long, so phase matching multiplies the output enormously.</span>'
        : 'Without phase matching, the harmonic wave and the polarization driving it drift out of step. After one <strong>coherence length</strong> (' + Lc + ' μm, green dashed lines) the new contributions begin to cancel the old; the arrows curl into a circle and the harmonic never exceeds <strong>' + sig(Math.pow(2 * Lc / Math.PI, 2) / 3600 * 100, 2) + '%</strong> of what a matched 60 μm crystal gives.' +
        NOTE + 'The coherence length is λ/[4(n₂ω − nω)], typically a few to a few tens of micrometres. Making the crystal thicker does not help: the output just oscillates. These oscillations, seen by tilting a crystal plate, are called Maker fringes.</span>';
    }
    write(); draw();
    FIG.animate(figEl, function (ts) {
      if (last === null) last = ts;
      var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
      if (playing) { z += dt * 10; if (z > zmax) z = 0; draw(); }
    });
    onResize(draw);
    onTheme(draw);
  };

  /* sinc² phase-matching curve */
  FIG['fig-nlo-sinc'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var L = 3;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nlo-sinc-l', label: 'Crystal length L (mm)', min: 1, max: 10, step: 0.5, value: L, onChange: function (v) { L = v; draw(); write(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function s2(x) { return x === 0 ? 1 : Math.pow(Math.sin(x) / x, 2); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 270, 'Second-harmonic output against phase mismatch for crystals of different lengths, following a sinc-squared curve'), svg = A.svg, fs = A.fs, W = A.W;
      var F = frame(svg, c, fs, { L: 52, R: W - 16, T: 14, B: 226, x0: -6, x1: 6, y0: 0, y1: 110, xt: ticks(-6, 6, 2), yt: ticks(0, 100, 25), xl: 'phase mismatch Δk (rad/mm)', yl: 'output (× 1 mm crystal)' });
      [1, 10].forEach(function (Lg) { var p = []; for (var x = -6; x <= 6.0001; x += 0.02) p.push([F.X(x), F.Y(Lg * Lg * s2(x * Lg / 2))]); line(svg, p, c.faint, 1.3, { 'stroke-dasharray': '4 4' }); });
      var p2 = []; for (var x = -6; x <= 6.0001; x += 0.01) p2.push([F.X(x), F.Y(L * L * s2(x * L / 2))]);
      line(svg, p2, PURPLE, 2.5);
      var hw = 2 * 1.3916 / L;
      el('line', { x1: F.X(-hw), y1: F.Y(L * L / 2), x2: F.X(hw), y2: F.Y(L * L / 2), stroke: AMBER, 'stroke-width': 2 }, svg);
      txt(svg, F.X(hw) + 6, F.Y(L * L / 2) + 4, 'full width', { anchor: 'start', size: fs(9), fill: AMBER });
      txt(svg, F.X(-5.8), F.Y(104), 'dashed: 1 mm and 10 mm crystals', { anchor: 'start', size: fs(9), fill: c.muted });
    }
    function write() {
      var fw = 4 * 1.3916 / L;
      out.innerHTML = 'A <strong>' + L + ' mm</strong> crystal gives <strong>' + sig(L * L, 3) + ' times</strong> the peak output of a 1 mm crystal, but only while the mismatch stays within about <strong>±' + sig(fw / 2, 2) + ' rad/mm</strong>.' +
        NOTE + 'The output follows I ∝ L² sinc²(ΔkL/2), where sinc x = (sin x)/x. Doubling the length quadruples the peak but halves the tolerance: a long crystal is more efficient but fussier about angle, temperature and wavelength. Short pulses, which contain many wavelengths, need thin crystals.</span>';
    }
    draw(); write();
    onResize(draw);
    onTheme(draw);
  };

  /* Index surfaces and angle tuning */
  FIG['fig-nlo-angle'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var SM = [['BBO', function (l) { var q = l * l; return [Math.sqrt(2.7359 + 0.01878 / (q - 0.01822) - 0.01354 * q), Math.sqrt(2.3753 + 0.01224 / (q - 0.01667) - 0.01516 * q)]; }],
              ['KDP', function (l) { var q = l * l; return [Math.sqrt(2.259276 + 0.01008956 / (q - 0.012942625) + 13.00522 * q / (q - 400)), Math.sqrt(2.132668 + 0.008637494 / (q - 0.012281043) + 3.2279924 * q / (q - 400))]; }]];
    var ci = 0, lam = 1.064, th = 30;
    choices(container, SM.map(function (s) { return s[0]; }), 0, function (i) { ci = i; draw(); write(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nlo-an-l', label: 'Laser wavelength (μm)', min: 0.5, max: 1.6, step: 0.002, value: lam, onChange: function (v) { lam = v; draw(); write(); } });
    FIG.slider(ctr, { id: 'nlo-an-t', label: 'Angle to the optic axis θ (degrees)', min: 0, max: 90, step: 0.2, value: th, onChange: function (v) { th = v; draw(); write(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function idx() { var a = SM[ci][1](lam), b = SM[ci][1](lam / 2); return { no1: a[0], ne1: a[1], no2: b[0], ne2: b[1] }; }
    function neth(t, no, ne) { var r = t * Math.PI / 180; return 1 / Math.sqrt(Math.cos(r) * Math.cos(r) / (no * no) + Math.sin(r) * Math.sin(r) / (ne * ne)); }
    function pm(n) { var s = (1 / (n.no1 * n.no1) - 1 / (n.no2 * n.no2)) / (1 / (n.ne2 * n.ne2) - 1 / (n.no2 * n.no2)); return s >= 0 && s <= 1 ? Math.asin(Math.sqrt(s)) * 180 / Math.PI : null; }
    function draw() {
      var c = C(), n = idx(), wide = (svgWrap.clientWidth || container.clientWidth || 700) >= 560, H = wide ? 300 : 330;
      var A = newSVG(svgWrap, container, H, 'Index surfaces of a birefringent crystal: the ordinary index at the laser wavelength and the extraordinary index at the harmonic, crossing at the phase-matching angle'), svg = A.svg, fs = A.fs, W = A.W;
      var R = Math.min(H - 70, (wide ? W * 0.5 : W) - 80), ox = 40, oy = H - 34;
      function rr(v) { return R * (1 + 5 * (v - n.no1) / n.no1); }
      function P(t, v) { var a = t * Math.PI / 180, r = rr(v); return [ox + r * Math.sin(a), oy - r * Math.cos(a)]; }
      el('line', { x1: ox, y1: oy, x2: ox, y2: 14, stroke: c.muted }, svg); txt(svg, ox + 4, 16, 'optic axis', { anchor: 'start', size: fs(9), fill: c.muted });
      el('line', { x1: ox, y1: oy, x2: ox + R * 1.35, y2: oy, stroke: c.muted }, svg);
      var a1 = [], a2 = [], a3 = [];
      for (var t = 0; t <= 90.01; t += 1) { a1.push(P(t, n.no1)); a2.push(P(t, n.no2)); a3.push(P(t, neth(t, n.no2, n.ne2))); }
      line(svg, a2, BLUE, 1.5, { 'stroke-dasharray': '4 4' });
      line(svg, a1, RED, 2.4);
      line(svg, a3, BLUE, 2.4);
      var q = P(th, Math.max(n.no2, n.no1) * 1.03);
      el('line', { x1: ox, y1: oy, x2: q[0], y2: q[1], stroke: AMBER, 'stroke-width': 2.5 }, svg);
      txt(svg, q[0] + 4, q[1] - 2, 'beam', { anchor: 'start', size: fs(9.5), fill: AMBER, weight: 600 });
      var p = pm(n);
      if (p !== null) { var m = P(p, n.no1); el('circle', { cx: m[0], cy: m[1], r: 5, fill: 'none', stroke: GREEN, 'stroke-width': 2.5 }, svg); }
      var lx = wide ? W * 0.58 : W - 10, la = wide ? 'start' : 'end', ly = wide ? 40 : 40;
      txt(svg, lx, ly, 'red: nₒ at the laser wavelength', { anchor: la, size: fs(9.5), fill: RED });
      txt(svg, lx, ly + 16, 'blue: nₑ(θ) at the harmonic', { anchor: la, size: fs(9.5), fill: BLUE });
      txt(svg, lx, ly + 32, 'dashed: nₒ at the harmonic', { anchor: la, size: fs(9.5), fill: BLUE });
      txt(svg, lx, ly + 48, 'green circle: phase matching', { anchor: la, size: fs(9.5), fill: GREEN });
      txt(svg, lx, ly + 64, '(differences exaggerated 5×)', { anchor: la, size: fs(9), fill: c.muted });
    }
    function write() {
      var n = idx(), p = pm(n), dn = neth(th, n.no2, n.ne2) - n.no1, dk = 4 * Math.PI / (lam * 1e-3) * dn, Lmm = 5, x = dk * Lmm / 2, eff = x === 0 ? 1 : Math.pow(Math.sin(x) / x, 2);
      out.innerHTML = 'In ' + SM[ci][0] + ' at ' + Math.round(lam * 1000) + ' nm: nₒ(ω) = ' + n.no1.toFixed(4) + ', nₑ(θ) at 2ω = ' + neth(th, n.no2, n.ne2).toFixed(4) + '. ' +
        (p === null ? '<strong>No phase-matching angle exists</strong> at this wavelength: the harmonic’s extraordinary index never falls as low as the laser’s ordinary index.' : 'The waves travel at the same speed at <strong>θ = ' + p.toFixed(1) + '°</strong>.') +
        ' At θ = ' + th.toFixed(1) + '°, a 5 mm crystal gives <strong>' + (eff * 100 < 0.1 ? 'under 0.1' : sig(eff * 100, 2)) + '%</strong> of its best output.' +
        NOTE + 'Type I phase matching: the laser travels as an ordinary wave and the harmonic as an extraordinary wave, polarized at right angles. In BBO at 1064 nm the angle is about 23°; in KDP about 41°. Turn the angle by a fraction of a degree and the output collapses, which is why doubling crystals sit on precise rotation mounts.</span>';
    }
    draw(); write();
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-nlo3'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, mixQuiz([
      { question: 'Franken’s 1961 conversion efficiency was tiny mainly because…', options: ['The laser was too weak', 'The fundamental and harmonic waves drifted out of step (no phase matching)', 'Quartz absorbs ultraviolet', 'The detector was broken'], answer: 1, explanation: 'Dispersion makes the two colours travel at different speeds.' },
      { question: 'The coherence length is…', options: ['The length of the laser', 'The distance over which harmonic and driving polarization slip half a cycle', 'The crystal thickness', 'The wavelength'], answer: 1, explanation: 'Lc = π/Δk = λ/[4(n₂ω − nω)].' },
      { question: 'With perfect phase matching and an undepleted pump, the harmonic intensity grows as…', options: ['L', 'L²', '√L', 'It oscillates'], answer: 1, explanation: 'The field grows in proportion to length.' },
      { question: 'Without phase matching, making the crystal longer…', options: ['Always helps', 'Makes the output oscillate with period of two coherence lengths', 'Destroys the crystal', 'Doubles the output'], answer: 1, explanation: 'The phasor chain curls into a circle.' },
      { question: 'Birefringent phase matching uses…', options: ['Two lasers', 'Different refractive indices for different polarizations in a crystal', 'Mirrors', 'Temperature only'], answer: 1, explanation: 'Giordmaine and Maker et al., 1962, in KDP.' },
      { question: 'In type I phase matching for doubling, the harmonic is polarized…', options: ['Parallel to the laser', 'At right angles to the laser (an extraordinary wave)', 'Circularly', 'Randomly'], answer: 1, explanation: 'o + o → e.' },
      { question: 'A crystal ten times longer gives (at perfect phase matching)…', options: ['10 times more output and a 10 times wider tolerance', '100 times more output and a 10 times narrower tolerance', 'The same output', '10 times less output'], answer: 1, explanation: 'I ∝ L² sinc²(ΔkL/2).' },
      { question: 'The phase-matching angle for doubling 1064 nm in BBO is about…', options: ['5°', '23°', '60°', '90°'], answer: 1, explanation: 'About 22.8° (type I).' },
      { question: 'Walk-off in birefringent crystals means…', options: ['The crystal moves', 'The energy of the extraordinary beam drifts sideways from the ordinary beam', 'The laser turns off', 'The harmonic changes colour'], answer: 1, explanation: 'It limits useful crystal length for tightly focused beams.' },
      { question: 'Green laser pointers typically double 1064 nm light in a crystal of…', options: ['Quartz', 'KTP', 'Glass', 'Diamond'], answer: 1, explanation: 'Potassium titanyl phosphate.' }
    ]));
  };

})();
