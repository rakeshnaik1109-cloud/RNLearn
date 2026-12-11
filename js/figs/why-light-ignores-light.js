/* ==========================================================================
   RNLearn — Why Light Ignores Light (When Light Meets Light, Part 1)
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

  var NLO_PART = 1;
  FIG['fig-nlo-map'] = function (figEl) { seriesMap(figEl); };

  FIG['fig-nlo1-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Light and matter', color: BLUE },
      { name: 'Early hints', color: AMBER },
      { name: 'The laser era', color: GREEN }
    ], [
      { year: '1865', icon: '📜', era: 0, sec: 3, title: 'Light is an electromagnetic wave', text: 'Maxwell’s equations, which are linear, predict light waves that pass through each other without interacting.' },
      { year: '1875', icon: '🔌', era: 1, sec: 6, title: 'Kerr electro-optic effect', text: 'John Kerr finds that a strong electric field makes glass birefringent: a material’s optical properties can depend on field strength.' },
      { year: '1896', icon: '🪀', era: 0, sec: 4, title: 'Electrons on springs', text: 'Hendrik Lorentz’s model of bound electrons explains refraction and dispersion as the response of tiny oscillators.' },
      { year: '1926', icon: '💡', era: 1, sec: 6, title: 'Vavilov and Levshin', text: 'Sergey Vavilov and Vadim Levshin see uranium glass absorb less light at high intensity: the first optical effect found to depend on brightness.' },
      { year: '1931', icon: '✌️', era: 1, sec: 6, title: 'Two photons at once', text: 'Maria Göppert-Mayer predicts that an atom can absorb two photons together, a process too weak to see without lasers.' },
      { year: '1936', icon: '⚛️', era: 0, sec: 6, title: 'Light scattering light', text: 'Werner Heisenberg and Hans Euler show that quantum electrodynamics lets light scatter light in a vacuum, but extremely weakly.' },
      { year: '1960', icon: '🔴', era: 2, sec: 7, title: 'The first laser', text: 'Theodore Maiman makes a ruby laser shine at Hughes Research Laboratories. For the first time, light is intense enough to change matter’s response.' },
      { year: '1961', icon: '🟣', era: 2, sec: 7, title: 'Frequency doubling', text: 'Peter Franken’s group at Michigan focuses ruby laser light into quartz and detects ultraviolet light at exactly twice the frequency.' },
      { year: '1962', icon: '📐', era: 2, sec: 7, title: 'A theory of light mixing', text: 'Armstrong, Bloembergen, Ducuing and Pershan publish the theoretical framework of nonlinear optics.' },
      { year: '1981', icon: '🏅', era: 2, sec: 7, title: 'Nobel Prize', text: 'Nicolaas Bloembergen shares the Nobel Prize in Physics for his contributions to nonlinear optics and laser spectroscopy.' }
    ]);
  };

  /* Electron on a spring: symmetric and lopsided wells */
  FIG['fig-nlo-spring'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mode = 1, A = 0.15, ph = 0, last = null, aL = 0.24, bS = 0.6;
    choices(container, ['Symmetric well (glass, air)', 'Lopsided well (quartz crystal)'], 1, function (i) { mode = i; write(); draw(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nlo-spring-a', label: 'Light’s field strength (relative)', min: 0.02, max: 1, step: 0.01, value: A, onChange: function (v) { A = v; write(); draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function resp(E) {
      if (mode === 1) return (Math.sqrt(1 + 4 * aL * E) - 1) / (2 * aL);
      var x = E; for (var k = 0; k < 30; k++) x -= (x + bS * x * x * x - E) / (1 + 3 * bS * x * x);
      return x;
    }
    function V(x) { return mode === 1 ? 0.5 * x * x + aL / 3 * x * x * x : 0.5 * x * x + bS / 4 * x * x * x * x; }
    function harmonics() {
      var N = 128, re = [], im = [], out = [];
      for (var k = 0; k <= 5; k++) { re[k] = 0; im[k] = 0; }
      for (var n = 0; n < N; n++) { var t = 2 * Math.PI * n / N, x = resp(A * Math.cos(t)); for (k = 0; k <= 5; k++) { re[k] += x * Math.cos(k * t); im[k] += x * Math.sin(k * t); } }
      for (k = 0; k <= 5; k++) out[k] = Math.sqrt(re[k] * re[k] + im[k] * im[k]) / N * (k === 0 ? 1 : 2);
      return out;
    }
    function draw() {
      var c = C(), wide = (svgWrap.clientWidth || container.clientWidth || 700) >= 560;
      var H = wide ? 360 : 500, A2 = newSVG(svgWrap, container, H, 'An electron in a potential well driven by the electric field of light, its motion over time and the harmonics in that motion'), svg = A2.svg, fs = A2.fs, W = A2.W;
      var E = A * Math.cos(ph), x = resp(E);
      // well panel
      var wx0 = 20, wx1 = wide ? W * 0.36 : W - 20, wy0 = 18, wy1 = wide ? 200 : 170;
      function WX(v) { return wx0 + (v + 1.8) / 3.6 * (wx1 - wx0); }
      function WY(v) { return wy1 - Math.min(2.2, v) / 2.2 * (wy1 - wy0); }
      var pts = [], par = [];
      for (var v = -1.8; v <= 1.801; v += 0.03) { pts.push([WX(v), WY(Math.max(0, V(v)))]); par.push([WX(v), WY(0.5 * v * v)]); }
      line(svg, par, c.faint, 1.5, { 'stroke-dasharray': '4 4' });
      line(svg, pts, c.ink2, 2.2);
      el('line', { x1: WX(0), y1: wy1, x2: WX(0), y2: wy0 + 6, stroke: c.border, 'stroke-dasharray': '2 3' }, svg);
      el('circle', { cx: WX(x), cy: WY(Math.max(0, V(x))) - 8, r: 8, fill: BLUE }, svg);
      txt(svg, WX(x), WY(Math.max(0, V(x))) - 5, '−', { size: 12, weight: 700, fill: '#fff' });
      var ar = Math.max(-1, Math.min(1, E)) * (wx1 - wx0) * 0.18;
      el('line', { x1: WX(0), y1: wy1 + 14, x2: WX(0) + ar, y2: wy1 + 14, stroke: AMBER, 'stroke-width': 3 }, svg);
      if (Math.abs(ar) > 4) el('polygon', { points: (WX(0) + ar) + ',' + (wy1 + 9) + ' ' + (WX(0) + ar + (ar > 0 ? 7 : -7)) + ',' + (wy1 + 14) + ' ' + (WX(0) + ar) + ',' + (wy1 + 19), fill: AMBER }, svg);
      txt(svg, (wx0 + wx1) / 2, wy1 + 32, 'push from light’s electric field', { size: fs(9.5), fill: AMBER });
      txt(svg, (wx0 + wx1) / 2, wy0 + 4, 'potential energy of the electron', { size: fs(9.5), fill: c.muted });
      // time panel
      var g = el('g', { transform: wide ? 'translate(' + Math.round(W * 0.38) + ',0)' : 'translate(0,' + (wy1 + 44) + ')' }, svg);
      var gw = wide ? W - Math.round(W * 0.38) : W, th = wide ? 210 : 160;
      var F = frame(g, c, fs, { L: 44, R: gw - 12, T: 12, B: th - 24, x0: 0, x1: 4 * Math.PI, y0: -1.8, y1: 1.2, xt: [[0, '0'], [2 * Math.PI, '1 cycle'], [4 * Math.PI, '2 cycles']], yt: [[-1.5, '−1.5'], [-1, '−1'], [-0.5, '−0.5'], [0, '0'], [0.5, '0.5'], [1, '1']], yl: 'displacement', grid: false });
      var lin = [], act = [];
      for (var t = 0; t <= 4 * Math.PI + 1e-6; t += 0.05) { lin.push([F.X(t), F.Y(A * Math.cos(t))]); act.push([F.X(t), F.Y(resp(A * Math.cos(t)))]); }
      line(g, lin, c.faint, 1.5, { 'stroke-dasharray': '5 4' });
      line(g, act, BLUE, 2.2);
      var tm = ph % (2 * Math.PI);
      el('circle', { cx: F.X(tm), cy: F.Y(x), r: 4, fill: BLUE }, g);
      txt(g, gw - 14, 26, 'dashed: a perfect spring', { anchor: 'end', size: fs(9), fill: c.muted });
      // harmonic bars
      var hb = el('g', { transform: 'translate(0,' + (wide ? 222 : wy1 + 44 + th + 4) + ')' }, svg);
      var hs = harmonics(), names = ['DC', 'ω', '2ω', '3ω', '4ω', '5ω'], bw = Math.min(70, (W - 70) / 6);
      txt(hb, 12, 60, 'strength', { size: fs(10), fill: c.ink2, rotate: -90 });
      var y0 = 110, y1 = 14;
      function BY(r) { return r < 1e-4 ? y0 : y0 - (Math.log10(r) + 4) / 4 * (y0 - y1); }
      [1, 1e-2, 1e-4].forEach(function (r, j) { var yy = BY(r === 1e-4 ? 1.0001e-4 : r); el('line', { x1: 40, y1: yy, x2: 40 + 6 * bw + 10, y2: yy, stroke: c.border, 'stroke-dasharray': '3 3' }, hb); txt(hb, 36, yy + 3, ['100%', '1%', '0.01%'][j], { anchor: 'end', size: fs(8.5), fill: c.muted }); });
      names.forEach(function (nm, k) {
        var r = hs[k] / hs[1], bx = 46 + k * bw, yy = BY(r);
        if (r >= 1e-4) el('rect', { x: bx, y: yy, width: bw - 10, height: y0 - yy, fill: k === 1 ? c.faint : (k === 0 ? TEAL : (k % 2 ? PURPLE : GREEN)), rx: 2 }, hb);
        txt(hb, bx + (bw - 10) / 2, y0 + 13, nm, { size: fs(9.5), fill: c.ink2 });
        if (k !== 1) txt(hb, bx + (bw - 10) / 2, Math.min(yy, y0) - 4, r >= 1e-4 ? (r * 100 < 1 ? (r * 100).toFixed(2) : (r * 100).toFixed(1)) + '%' : '0', { size: fs(8.5), fill: c.muted });
      });
    }
    function write() {
      var hs = harmonics(), r2 = hs[2] / hs[1], r3 = hs[3] / hs[1];
      out.innerHTML = (mode === 1 ? 'In a <strong>lopsided well</strong> the electron moves further one way than the other. Its motion contains the light’s own frequency ω plus <strong>2ω</strong> (' + (r2 * 100).toFixed(r2 < 0.01 ? 2 : 1) + '% of the main swing), 3ω and a steady offset (DC).'
        : 'In a <strong>symmetric well</strong> the stiffening is the same both ways. The motion picks up <strong>3ω</strong> (' + (r3 * 100).toFixed(r3 < 0.01 ? 2 : 1) + '%) and 5ω, but no 2ω and no offset at all.') +
        ' A vibrating electron radiates at the frequencies it moves at, so these become new colours of light.' +
        NOTE + 'Weak light (left of the slider) barely stretches the spring and the response is a near-perfect copy of the drive: linear optics. The harmonics grow faster than the drive: doubling the field quadruples 2ω and multiplies 3ω by eight. The light here is far below the electron’s natural frequency, so the electron follows the field without lag.</span>';
    }
    write(); draw();
    FIG.animate(figEl, function (ts) {
      if (last === null) last = ts;
      var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
      ph += dt * 2.2; if (ph > 4 * Math.PI) ph -= 4 * Math.PI;
      draw();
    });
    onResize(draw);
    onTheme(draw);
  };

  /* Ladder of intensities */
  FIG['fig-nlo-intensity'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var L = [['Sunlight at the Earth', 0.136], ['Sunlight through a magnifying glass', 100], ['Industrial laser cutter, focused', 1e6], ['Pulsed ruby laser, focused (1960s)', 1e8], ['Nanosecond pulsed laser, focused', 1e10], ['Femtosecond laser oscillator, focused', 1e13], ['Atomic unit of intensity', 3.51e16], ['Electrons pushed near light speed', 2.1e18], ['Record laser intensity (2021)', 1.1e23], ['Schwinger limit: vacuum breaks down', 2.3e29]];
    var lg = 4;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nlo-int', label: 'Intensity (log₁₀ of W/cm²)', min: -1, max: 29, step: 0.5, value: lg, onChange: function (v) { lg = v; draw(); write(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    var lo = -2, hi = 30;
    function draw() {
      var c = C(), rowH = 34, H = L.length * rowH + 44, A = newSVG(svgWrap, container, H, 'A logarithmic ladder of light intensities from sunlight to the Schwinger limit'), svg = A.svg, fs = A.fs, W = A.W;
      var x0 = 14, x1 = W - 14;
      function X(e) { return x0 + (e - lo) / (hi - lo) * (x1 - x0); }
      [0, 5, 10, 15, 20, 25, 30].forEach(function (e) { el('line', { x1: X(e), y1: 6, x2: X(e), y2: H - 26, stroke: c.border, 'stroke-dasharray': '3 3' }, svg); txt(svg, X(e), H - 12, pow10(e), { size: fs(9), fill: c.muted }); });
      L.forEach(function (it, i) {
        var y = 10 + i * rowH, e = Math.log10(it[1]), col = e < 16.5 ? (e < 7 ? TEAL : BLUE) : (e < 20 ? PURPLE : RED);
        el('rect', { x: x0, y: y + 14, width: Math.max(2, X(e) - x0), height: 9, rx: 3, fill: col, opacity: e <= lg ? 0.95 : 0.3 }, svg);
        txt(svg, x0 + 2, y + 10, it[0], { anchor: 'start', size: fs(9.5), fill: e <= lg ? c.ink : c.muted, weight: e <= lg ? 600 : 400 });
      });
      el('line', { x1: X(lg), y1: 4, x2: X(lg), y2: H - 26, stroke: AMBER, 'stroke-width': 2.5 }, svg);
      txt(svg, W - 8, H - 30, 'W/cm²', { anchor: 'end', size: fs(9), fill: c.muted });
    }
    function write() {
      var I = Math.pow(10, lg), Ef = Math.sqrt(2 * I * 1e4 / (2.998e8 * 8.854e-12)), r = Ef / 5.14e11;
      out.innerHTML = 'At <strong>' + sci(I, 2) + ' W/cm²</strong> the peak electric field of the light is about <strong>' + sci(Ef, 2) + ' V/m</strong>, ' + (r < 1 ? sci(r, 2) + ' times' : sci(r, 2) + ' times') + ' the field that holds an electron in a hydrogen atom (5.1 × 10¹¹ V/m). ' +
        (r < 1e-6 ? 'The nonlinear part of the response is roughly this fraction of the linear part: utterly negligible. Optics is linear.' : r < 1e-2 ? 'The nonlinear corrections are small but, with care, measurable and useful: this is the realm of everyday nonlinear optics.' : r < 3 ? 'The light’s field rivals the atom’s own. Electrons are torn out and the power-series picture of Part 2 breaks down: extreme nonlinear optics (Part 10).' : 'Far beyond the atomic field: electrons are flung about at nearly the speed of light, and relativity and plasma physics take over.') +
        NOTE + 'Each step on the scale is a factor of ten in intensity. The atomic unit of intensity, about 3.5 × 10¹⁶ W/cm², is the intensity at which light’s field equals the field inside a hydrogen atom. Some values are typical orders of magnitude.</span>';
    }
    draw(); write();
    onResize(draw);
    onTheme(draw);
  };

  /* Franken's plate: output grows as the square of input */
  FIG['fig-nlo-franken'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var P = 1;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nlo-fr-p', label: 'Laser power (× Franken’s)', min: 0.2, max: 10, step: 0.1, value: P, onChange: function (v) { P = v; draw(); write(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), wide = (svgWrap.clientWidth || container.clientWidth || 700) >= 560, H = wide ? 250 : 420;
      var A = newSVG(svgWrap, container, H, 'A spectrum showing the red laser spot and the faint ultraviolet second-harmonic spot, and a graph of how output grows with input power'), svg = A.svg, fs = A.fs, W = A.W;
      var pw = wide ? W * 0.46 : W - 20, px = 10, py = 30, ph = 120;
      el('rect', { x: px, y: py, width: pw, height: ph, rx: 6, fill: '#0b0d12' }, svg);
      txt(svg, px + pw / 2, 18, 'what the spectrograph records', { size: fs(9.5), fill: c.muted });
      function SX(nm) { return px + 14 + (nm - 300) / (750 - 300) * (pw - 28); }
      var red = Math.min(1, 0.45 + 0.15 * P), uv = Math.min(1, 0.12 * P * P);
      var defs = el('defs', {}, svg);
      [['nlo-g-red', '255,60,40'], ['nlo-g-uv', '170,120,255']].forEach(function (d) { var rg = el('radialGradient', { id: d[0] }, defs); el('stop', { offset: '0%', 'stop-color': 'rgb(' + d[1] + ')', 'stop-opacity': 1 }, rg); el('stop', { offset: '100%', 'stop-color': 'rgb(' + d[1] + ')', 'stop-opacity': 0 }, rg); });
      el('circle', { cx: SX(694.3), cy: py + ph / 2, r: 30, fill: 'url(#nlo-g-red)', opacity: red }, svg);
      el('circle', { cx: SX(347.2), cy: py + ph / 2, r: 6 + 10 * Math.min(1, uv * 2), fill: 'url(#nlo-g-uv)', opacity: uv }, svg);
      txt(svg, SX(694.3), py + ph - 10, '694.3 nm', { size: fs(9), fill: '#ddd' });
      txt(svg, SX(347.2), py + ph - 10, '347.2 nm', { size: fs(9), fill: '#ddd' });
      txt(svg, SX(694.3), py + 16, 'red laser', { size: fs(9), fill: '#ddd' });
      txt(svg, SX(347.2), py + 16, 'ultraviolet', { size: fs(9), fill: '#ddd' });
      var g = el('g', { transform: wide ? 'translate(' + Math.round(W * 0.5) + ',0)' : 'translate(0,' + (py + ph + 20) + ')' }, svg);
      var gw = wide ? W - Math.round(W * 0.5) : W, gh = wide ? 240 : 250;
      var F = frame(g, c, fs, { L: 52, R: gw - 14, T: 14, B: gh - 40, x0: 0.1, x1: 10, y0: 1e-3, y1: 1e3, logX: true, logY: true, xt: [[0.1, '0.1'], [1, '1'], [10, '10']], yt: logTicks(-3, 3, 1), xl: 'input power (relative)', yl: 'output (relative)' });
      var lines = [[1, AMBER, 'red, ×1'], [2, PURPLE, '2ω, ×2'], [3, GREEN, '3ω, ×3']];
      lines.forEach(function (L) { var pts = []; for (var e = -1; e <= 1.001; e += 0.05) { var v = Math.pow(10, e * L[0]); if (v >= 1e-3 && v <= 1e3) pts.push([F.X(Math.pow(10, e)), F.Y(v)]); } line(g, pts, L[1], 2.2); });
      txt(g, F.X(9), F.Y(9) + 14, 'slope 1', { size: fs(9), fill: AMBER, anchor: 'end' });
      txt(g, F.X(4), F.Y(16) - 6, 'slope 2', { size: fs(9), fill: PURPLE, anchor: 'end' });
      txt(g, F.X(1.6), F.Y(Math.pow(1.6, 3)) - 22, 'slope 3', { size: fs(9), fill: GREEN, anchor: 'end' });
      el('line', { x1: F.X(P), y1: F.Y(1e-3), x2: F.X(P), y2: F.Y(1e3), stroke: c.ink2, 'stroke-dasharray': '3 3' }, g);
      el('circle', { cx: F.X(P), cy: F.Y(P * P), r: 5, fill: PURPLE }, g);
    }
    function write() {
      out.innerHTML = 'At <strong>' + P.toFixed(1) + '×</strong> Franken’s laser power the red spot is ' + P.toFixed(1) + ' times as bright, but the ultraviolet spot is <strong>' + sig(P * P, 3) + ' times</strong> as bright, because the second harmonic grows as the <em>square</em> of the input.' +
        NOTE + 'In 1961 only about one part in a hundred million of the red light was converted to ultraviolet, and the spot on the plate was tiny. On a log–log graph, power laws are straight lines whose slopes give the order of the process: 1 for ordinary transmission, 2 for frequency doubling, 3 for tripling. Measuring that slope is how experimenters tell which nonlinear process they are seeing.</span>';
    }
    draw(); write();
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-nlo1'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, mixQuiz([
      { question: 'Two torch beams crossing in air pass through each other unchanged because…', options: ['Light has no energy', 'The response of matter (and the vacuum) to weak light is linear, so waves simply add', 'Air absorbs one of them', 'Photons repel each other'], answer: 1, explanation: 'Superposition holds when the response is proportional to the field.' },
      { question: 'In the Lorentz model, a transparent material is pictured as…', options: ['Tiny mirrors', 'Electrons bound to atoms by springs, driven by light’s electric field', 'A fluid of photons', 'A set of prisms'], answer: 1, explanation: 'The oscillating electrons re-radiate, slowing the light and setting the refractive index.' },
      { question: 'Nonlinear optics appears when…', options: ['Light is very dim', 'The light’s field is strong enough to stretch the electron’s “spring” beyond its linear range', 'Light travels in a vacuum', 'The material is coloured'], answer: 1, explanation: 'Real potential wells are not perfect parabolas.' },
      { question: 'The first laser, built by Maiman in 1960, used…', options: ['Helium–neon gas', 'A ruby crystal', 'A semiconductor', 'Carbon dioxide'], answer: 1, explanation: 'Pulsed red light at 694.3 nm.' },
      { question: 'Franken’s group shone 694.3 nm ruby light into quartz and detected light at…', options: ['1388.6 nm', '347.2 nm', '694.3 nm only', '532 nm'], answer: 1, explanation: 'Twice the frequency means half the wavelength.' },
      { question: 'If you double the input power, the second-harmonic power…', options: ['Doubles', 'Quadruples', 'Stays the same', 'Halves'], answer: 1, explanation: 'It grows as the square of the input.' },
      { question: 'A crystal of quartz can double frequencies but glass cannot (in bulk), because…', options: ['Glass is too soft', 'Glass looks the same in opposite directions (it is symmetric), so it has no even-order response', 'Glass is not transparent', 'Quartz is magnetic'], answer: 1, explanation: 'A symmetric well gives only odd harmonics.' },
      { question: 'The atomic unit of intensity, where light’s field equals the field in a hydrogen atom, is about…', options: ['1 W/cm²', '3.5 × 10¹⁶ W/cm²', '10⁶ W/cm²', '10⁵⁰ W/cm²'], answer: 1, explanation: 'About 5 × 10¹¹ V/m.' },
      { question: 'Who predicted two-photon absorption in 1931?', options: ['Albert Einstein', 'Maria Göppert-Mayer', 'Nicolaas Bloembergen', 'Peter Franken'], answer: 1, explanation: 'Her doctoral thesis at Göttingen.' },
      { question: 'Light can scatter light even in a vacuum, according to…', options: ['Newton’s optics', 'Quantum electrodynamics, though the effect is extremely weak', 'Maxwell’s equations alone', 'It never can'], answer: 1, explanation: 'Heisenberg and Euler, 1936; seen at the Large Hadron Collider in 2017.' }
    ]));
  };

})();
