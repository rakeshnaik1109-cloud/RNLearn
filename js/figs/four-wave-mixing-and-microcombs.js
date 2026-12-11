/* ==========================================================================
   RNLearn — Four-Wave Mixing and Microcombs (When Light Meets Light, Part 8)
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

  var NLO_PART = 8;
  FIG['fig-nlo-map'] = function (figEl) { seriesMap(figEl); };

  FIG['fig-nlo8-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Four-wave mixing', color: AMBER },
      { name: 'Conjugation and bistability', color: BLUE },
      { name: 'Microcombs', color: GREEN }
    ], [
      { year: '1965', icon: '4️⃣', era: 0, sec: 3, title: 'Four-wave mixing', text: 'Paul Maker and Robert Terhune at Ford study third-order mixing of laser beams in liquids and crystals.' },
      { year: '1972', icon: '↩️', era: 1, sec: 4, title: 'Phase conjugation', text: 'Boris Zel’dovich and colleagues in Moscow find that light reflected by stimulated Brillouin scattering undoes distortion.' },
      { year: '1974', icon: '🧵', era: 0, sec: 3, title: 'Mixing in fibres', text: 'Roger Stolen, John Bjorkholm and Arthur Ashkin phase-match nonlinear mixing in silica fibres.' },
      { year: '1976', icon: '🔀', era: 1, sec: 5, title: 'Optical bistability', text: 'Hyatt Gibbs, Samuel McCall and T. N. C. Venkatesan see bistability in a sodium-filled interferometer.' },
      { year: '1977', icon: '🪞', era: 1, sec: 4, title: 'Conjugate mirrors by FWM', text: 'Robert Hellwarth, and Amnon Yariv and David Pepper, show that four-wave mixing makes phase-conjugate mirrors.' },
      { year: '1986', icon: '📈', era: 0, sec: 3, title: 'Modulation instability', text: 'Tai, Hasegawa and Tomita observe a continuous wave breaking up into pulses in a fibre.' },
      { year: '1987', icon: '🧮', era: 2, sec: 6, title: 'Lugiato–Lefever equation', text: 'Luigi Lugiato and René Lefever write down the equation that later describes microcombs.' },
      { year: '2007', icon: '💍', era: 2, sec: 6, title: 'Comb from a microresonator', text: 'Pascal Del’Haye, Tobias Kippenberg and colleagues make a frequency comb in a tiny silica toroid.' },
      { year: '2014', icon: '🔵', era: 2, sec: 6, title: 'Solitons in microresonators', text: 'Herr and colleagues generate dissipative Kerr solitons, giving smooth, stable microcombs.' },
      { year: '2022', icon: '📡', era: 2, sec: 7, title: 'A petabit per second', text: 'A single chip-scale comb source carries 1.84 petabits per second over a 37-core fibre.' }
    ]);
  };

  /* Four-wave mixing gain: modulation instability */
  FIG['fig-nlo-mi'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var anom = true, P = 2, b2 = 20, g = 1.3;
    choices(container, ['Anomalous dispersion', 'Normal dispersion'], 0, function (i) { anom = i === 0; draw(); write(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nlo-mi-p', label: 'Pump power (W)', min: 0.2, max: 10, step: 0.1, value: P, onChange: function (v) { P = v; draw(); write(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function gain(Om) { if (!anom) return 0; var oc2 = 4 * g * P / b2, x = oc2 - Om * Om; return x > 0 ? b2 * Math.abs(Om) * Math.sqrt(x) : 0; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 280, 'Gain for four-wave mixing sidebands either side of a pump in an optical fibre, against frequency offset'), svg = A.svg, fs = A.fs, W = A.W;
      var fmax = 300, gmax = 2 * g * 10 * 1.05;
      var F = frame(svg, c, fs, { L: 52, R: W - 16, T: 30, B: 232, x0: -fmax, x1: fmax, y0: 0, y1: gmax, xt: ticks(-300, 300, 100), yt: ticks(0, 25, 5), xl: 'frequency offset from the pump (GHz)', yl: 'gain (per km)' });
      var p = [];
      for (var f = -fmax; f <= fmax + 0.01; f += 1) { var Om = 2 * Math.PI * f * 1e-3; p.push([F.X(f), F.Y(gain(Om))]); }
      el('polygon', { points: F.X(-fmax) + ',' + F.Y(0) + ' ' + p.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' ') + ' ' + F.X(fmax) + ',' + F.Y(0), fill: PURPLE, opacity: 0.18 }, svg);
      line(svg, p, PURPLE, 2.4);
      el('line', { x1: F.X(0), y1: F.Y(0), x2: F.X(0), y2: 22, stroke: GREEN, 'stroke-width': 4 }, svg);
      txt(svg, F.X(0) + 6, 22, 'pump', { anchor: 'start', size: fs(9.5), fill: GREEN, weight: 600 });
      if (anom) { var fp = Math.sqrt(2 * g * P / b2) / (2 * Math.PI) * 1e3; txt(svg, F.X(fp), F.Y(2 * g * P) - 8, 'signal', { size: fs(9), fill: PURPLE }); txt(svg, F.X(-fp), F.Y(2 * g * P) - 8, 'idler', { size: fs(9), fill: PURPLE }); }
    }
    function write() {
      if (!anom) { out.innerHTML = 'In <strong>normal dispersion</strong> the Kerr effect and dispersion push the phase mismatch the same way, so nearby sidebands are never phase-matched: <strong>no gain</strong>. A continuous wave stays continuous.' + NOTE + 'Four-wave mixing can still be phase-matched in normal dispersion far from the pump, with the help of higher-order dispersion, or between different fibre modes.</span>'; return; }
      var fp = Math.sqrt(2 * g * P / b2) / (2 * Math.PI) * 1e3;
      out.innerHTML = 'Two pump photons convert into a signal photon and an idler photon on either side. In <strong>anomalous dispersion</strong> the Kerr effect cancels the mismatch for sidebands about <strong>±' + sig(fp, 3) + ' GHz</strong> from the pump, where the gain peaks at <strong>2γP = ' + sig(2 * g * P, 3) + ' per km</strong>.' +
        NOTE + 'This is modulation instability: noise at these frequencies grows exponentially, and a continuous wave breaks up into a train of pulses. It is the same process that starts a microcomb. Calculated for standard telecom fibre at 1550 nm (β₂ = −20 ps²/km, γ = 1.3 W⁻¹km⁻¹). More pump power pushes the sidebands further out and raises the gain.</span>';
    }
    draw(); write();
    onResize(draw);
    onTheme(draw);
  };

  /* Optical bistability in a Kerr cavity */
  FIG['fig-nlo-bistable'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Fq = 20, det = 1.2, Iin = 0.2, cur = null;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nlo-bs-i', label: 'Input intensity (relative)', min: 0, max: 3, step: 0.01, value: Iin, onChange: function (v) { Iin = v; track(); draw(); write(); } });
    FIG.slider(ctr, { id: 'nlo-bs-d', label: 'Starting detuning from resonance (radians)', min: 0, max: 2, step: 0.05, value: det, onChange: function (v) { det = v; cur = null; track(); draw(); write(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function inFor(Ic) { var s = Math.sin((det - Ic) / 2); return Ic * (1 + Fq * s * s); }
    function sols(I) { var res = [], prev = inFor(0) - I; for (var x = 0.0005; x <= 4; x += 0.0005) { var v = inFor(x) - I; if (prev * v <= 0) res.push(x); prev = v; } return res; }
    function track() { var s = sols(Iin); if (!s.length) return; if (cur === null) { cur = s[0]; return; } var best = s[0]; s.forEach(function (x) { if (Math.abs(x - cur) < Math.abs(best - cur)) best = x; }); cur = best; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 280, 'Output against input for a nonlinear cavity, showing an S-shaped curve with two stable states and a hysteresis loop'), svg = A.svg, fs = A.fs, W = A.W;
      var F = frame(svg, c, fs, { L: 52, R: W - 16, T: 14, B: 232, x0: 0, x1: 3, y0: 0, y1: 3, xt: ticks(0, 3, 0.5), yt: ticks(0, 3, 0.5), xl: 'input intensity', yl: 'output intensity' });
      var st = [], un = [], seg = st, last = null;
      for (var x = 0; x <= 3; x += 0.004) { var I = inFor(x), slope = last === null ? 1 : I - last; if (I <= 3.2) { if (slope < 0) un.push([F.X(Math.min(3, I)), F.Y(x)]); } last = I; }
      var pts = []; for (var x2 = 0; x2 <= 3; x2 += 0.004) { var I2 = inFor(x2); if (I2 <= 3.05) pts.push([F.X(I2), F.Y(x2)]); else break; }
      line(svg, pts, BLUE, 2.4);
      un.forEach(function (q) { el('circle', { cx: q[0], cy: q[1], r: 1.4, fill: RED, opacity: 0.6 }, svg); });
      if (cur !== null) el('circle', { cx: F.X(Iin), cy: F.Y(cur), r: 6, fill: AMBER, stroke: c.ink, 'stroke-width': 1 }, svg);
      txt(svg, F.X(0.1), F.Y(2.8), 'red: unstable branch', { anchor: 'start', size: fs(9.5), fill: RED });
    }
    function write() {
      var s = sols(Iin), n = s.length;
      out.innerHTML = 'At this input there ' + (n >= 3 ? 'are <strong>two stable outputs</strong> (and an unstable one between them). The system stays on the branch it came from: it remembers its history.' : 'is <strong>one</strong> possible output.') + ' Current output: <strong>' + (cur === null ? '–' : sig(cur, 3)) + '</strong>. Slide the input up past the jump and back down to trace the loop.' +
        NOTE + 'Light circulating in a cavity raises the refractive index through the Kerr effect, which shifts the cavity’s resonance. Starting off resonance, more light pulls the cavity towards resonance, which lets in more light: positive feedback. Above a critical input the output jumps up; on the way down it stays high until a lower input, then drops. Two states for one input are the basis of optical memories and switches.</span>';
    }
    track(); draw(); write();
    onResize(draw);
    onTheme(draw);
  };

  /* Microcomb: Lugiato–Lefever simulation with a detuning sweep */
  FIG['fig-nlo-microcomb'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var N = 256, F0 = 2.4, D = 0.02, dt = 0.002, a0 = -2, a1 = 6.5, total = 51000, perFrame = 240;
    var re, im, mu = new Float64Array(N), step = 0, alpha = a0, hold = false, running = true, last = 0;
    for (var i = 0; i < N; i++) mu[i] = i < N / 2 ? i : i - N;
    function reset() { re = new Float64Array(N); im = new Float64Array(N); for (var k = 0; k < N; k++) { re[k] = 1e-3 * (Math.random() - 0.5); im[k] = 1e-3 * (Math.random() - 0.5); } step = 0; alpha = a0; }
    var row = div('', container); row.style.cssText = ROW_CSS;
    var bStart = FIG.button(row, { label: 'Sweep the laser', onClick: function () { reset(); hold = false; running = true; bHold.textContent = 'Hold detuning'; } });
    var bHold = FIG.button(row, { label: 'Hold detuning', onClick: function () { hold = !hold; bHold.textContent = hold ? 'Resume sweep' : 'Hold detuning'; } });
    var svgWrap = div('', container);
    var out = div('', container); out.style.cssText = READ_CSS;
    function advance(n) {
      for (var s = 0; s < n; s++) {
        if (!hold && step < total) { alpha = a0 + (a1 - a0) * step / total; step++; }
        for (var k = 0; k < N; k++) { var p = (re[k] * re[k] + im[k] * im[k]) * dt, c = Math.cos(p), sn = Math.sin(p), r = re[k] * c - im[k] * sn, q = re[k] * sn + im[k] * c; re[k] = r + dt * (-(r - alpha * q) + F0); im[k] = q + dt * (-(q + alpha * r)); }
        nloFFT(re, im, false);
        for (k = 0; k < N; k++) { var ph = -mu[k] * mu[k] * dt * D, c2 = Math.cos(ph), s2 = Math.sin(ph), r2 = re[k] * c2 - im[k] * s2; im[k] = re[k] * s2 + im[k] * c2; re[k] = r2; }
        nloFFT(re, im, true);
      }
    }
    function state() {
      var I = [], mx = 0, mean = 0; for (var k = 0; k < N; k++) { var v = re[k] * re[k] + im[k] * im[k]; I.push(v); mx = Math.max(mx, v); mean += v / N; }
      var peaks = 0; for (k = 0; k < N; k++) { var a = I[(k + N - 1) % N], b = I[(k + 1) % N]; if (I[k] > a && I[k] >= b && I[k] > 0.5 * mx && I[k] > 1.3 * mean) peaks++; }
      var label = mx < 1.15 * mean + 0.05 ? 'single frequency (no comb yet)' : (alpha > 3.6 && mx > 1.5 * alpha && peaks <= 6) ? (peaks === 1 ? 'a single soliton: a smooth comb' : peaks + ' solitons') : alpha < 2.7 ? 'Turing pattern: a primary comb with widely spaced lines' : 'chaotic modulation instability: a noisy comb';
      return { I: I, mx: mx, mean: mean, label: label };
    }
    function draw() {
      var c = C(), st = state(), wide = (svgWrap.clientWidth || container.clientWidth || 700) >= 560, H = wide ? 280 : 500;
      var A = newSVG(svgWrap, container, H, 'Simulated light inside a ring microresonator, around the ring and as a spectrum of comb lines'), svg = A.svg, fs = A.fs, W = A.W;
      var pw = wide ? Math.round(W * 0.5) : W;
      var ymax = Math.max(4, Math.ceil(st.mx / 4) * 4);
      var F = frame(svg, c, fs, { L: 48, R: pw - 14, T: 16, B: 232, x0: -180, x1: 180, y0: 0, y1: ymax, xt: ticks(-180, 180, 90), yt: ticks(0, ymax, ymax / 4), xl: 'position around the ring (degrees)', yl: 'intensity inside' });
      var p = []; for (var k = 0; k < N; k++) p.push([F.X(-180 + 360 * k / N), F.Y(Math.min(ymax, st.I[k]))]);
      line(svg, p, RED, 2);
      var g = el('g', { transform: wide ? 'translate(' + pw + ',0)' : 'translate(0,256)' }, svg), gw = wide ? W - pw : W;
      var fr = new Float64Array(re), fi = new Float64Array(im); nloFFT(fr, fi, false);
      var G = frame(g, c, fs, { L: 48, R: gw - 14, T: 16, B: 232, x0: -60, x1: 60, y0: -80, y1: 0, xt: ticks(-60, 60, 30), yt: ticks(-80, 0, 20), xl: 'comb line (mode number)', yl: 'power (dB)' });
      var pk = 0; for (k = 0; k < N; k++) pk = Math.max(pk, fr[k] * fr[k] + fi[k] * fi[k]);
      for (var m = -60; m <= 60; m++) { var idx = (m + N) % N, v = fr[idx] * fr[idx] + fi[idx] * fi[idx], db = Math.max(-80, 10 * Math.log10(v / pk + 1e-12)); if (db > -79) el('line', { x1: G.X(m), y1: G.Y(-80), x2: G.X(m), y2: G.Y(db), stroke: m === 0 ? GREEN : BLUE, 'stroke-width': m === 0 ? 2.5 : 1.5 }, g); }
    }
    function write() {
      var st = state();
      out.innerHTML = 'Laser detuning: <strong>' + alpha.toFixed(2) + '</strong> linewidths ' + (alpha < 0 ? 'above' : 'below') + ' the resonance' + (hold ? ' (held)' : step >= total ? ' (end of sweep)' : '') + '. State: <strong>' + st.label + '</strong>.' +
        NOTE + 'A real simulation of the Lugiato–Lefever equation for a pumped ring resonator with anomalous dispersion. As the laser tunes across the resonance, light builds up, modulation instability makes a primary comb, which turns chaotic, and then, past a sudden drop in power, collapses into one or a few solitons circulating around the ring. Press “Sweep the laser”; each run starts from different noise, so the number of solitons varies.</span>';
    }
    reset(); draw(); write();
    FIG.animate(figEl, function (ts) {
      if (!running) return;
      advance(perFrame);
      draw();
      if (ts - last > 200) { write(); last = ts; }
    });
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-nlo8'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, mixQuiz([
      { question: 'In degenerate four-wave mixing in a fibre, two pump photons become…', options: ['One photon at twice the frequency', 'A signal photon and an idler photon on either side of the pump', 'Heat', 'Sound waves'], answer: 1, explanation: '2ωp = ωs + ωi.' },
      { question: 'Modulation instability in fibres requires…', options: ['Normal dispersion', 'Anomalous dispersion, where the Kerr effect can cancel the mismatch', 'No dispersion at all', 'A crystal without inversion symmetry'], answer: 1, explanation: 'The same regime that supports solitons.' },
      { question: 'A phase-conjugate mirror differs from an ordinary mirror because it…', options: ['Is curved', 'Sends light back along exactly its incoming path, undoing distortions', 'Absorbs all light', 'Changes the colour'], answer: 1, explanation: 'It produces a time-reversed copy of the wavefront.' },
      { question: 'Phase conjugation by four-wave mixing uses…', options: ['One beam', 'Two counter-propagating pump beams and the incoming probe', 'Only sound', 'A magnet'], answer: 1, explanation: 'Hellwarth; Yariv and Pepper, 1977.' },
      { question: 'Optical bistability means that…', options: ['Light has two colours', 'A system can have two stable outputs for the same input, depending on its history', 'Mirrors have two sides', 'Light travels two ways'], answer: 1, explanation: 'Kerr feedback in a cavity gives an S-shaped response.' },
      { question: 'A microcomb is generated in…', options: ['A long fibre only', 'A tiny ring or disk resonator pumped by a continuous laser', 'A crystal of quartz with no pump', 'A gas cell'], answer: 1, explanation: 'Del’Haye and colleagues, 2007.' },
      { question: 'The most useful microcomb state, with a smooth spectrum, is…', options: ['A chaotic state', 'A dissipative Kerr soliton circulating in the ring', 'No light', 'A single frequency'], answer: 1, explanation: 'Herr and colleagues, 2014.' },
      { question: 'The equation that describes light in a pumped Kerr ring resonator is named after…', options: ['Navier and Stokes', 'Lugiato and Lefever', 'Maxwell and Faraday', 'Bose and Einstein'], answer: 1, explanation: 'Written down in 1987 for patterns in optical cavities.' },
      { question: 'In 2022 a chip-scale comb source carried data at about…', options: ['1 Mbit/s', '1.84 Pbit/s', '1 bit/s', '10 kbit/s'], answer: 1, explanation: 'Over a 37-core fibre.' },
      { question: 'A soliton microcomb’s line spacing is set by…', options: ['The pump power alone', 'The time light takes to go round the ring', 'The colour of the chip', 'The temperature of the room only'], answer: 1, explanation: 'One line per round-trip frequency: smaller rings give wider spacing.' }
    ]));
  };

})();
