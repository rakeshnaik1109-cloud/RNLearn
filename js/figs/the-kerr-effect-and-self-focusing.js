/* ==========================================================================
   RNLearn — The Kerr Effect and Self-Focusing (When Light Meets Light, Part 6)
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

  var NLO_PART = 6;
  FIG['fig-nlo-map'] = function (figEl) { seriesMap(figEl); };

  FIG['fig-nlo6-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Self-focusing', color: AMBER },
      { name: 'Filaments', color: BLUE },
      { name: 'Lasers and lightning', color: GREEN }
    ], [
      { year: '1962', icon: '🔍', era: 0, sec: 4, title: 'Self-focusing predicted', text: 'Gurgen Askar’yan in Moscow suggests that an intense beam could make its own waveguide in a medium.' },
      { year: '1964', icon: '💥', era: 0, sec: 1, title: 'Damage tracks', text: 'Michael Hercher reports thin damage tracks left inside glass by focused ruby laser pulses.' },
      { year: '1964', icon: '🧵', era: 0, sec: 4, title: 'Self-trapping', text: 'Raymond Chiao, Elsa Garmire and Charles Townes describe self-trapped optical beams and the critical power.' },
      { year: '1965', icon: '📉', era: 0, sec: 4, title: 'Collapse', text: 'Paul Kelley shows that above the critical power a beam collapses at a finite distance.' },
      { year: '1966', icon: '〰️', era: 0, sec: 6, title: 'Small-scale break-up', text: 'Bespalov and Talanov show that ripples on an intense beam grow exponentially: the origin of the B-integral rule.' },
      { year: '1975', icon: '📏', era: 0, sec: 4, title: 'Marburger’s formula', text: 'John Marburger’s review gives the standard formula for the self-focusing distance.' },
      { year: '1991', icon: '⚡', era: 2, sec: 7, title: 'Kerr-lens mode locking', text: 'Spence, Kean and Sibbett at St Andrews find that a Ti:sapphire laser mode-locks itself, through the Kerr lens.' },
      { year: '1995', icon: '🌩️', era: 1, sec: 5, title: 'Filaments in air', text: 'Braun, Mourou and colleagues at Michigan see femtosecond pulses travel as narrow filaments for tens of metres in air.' },
      { year: '2007', icon: '📚', era: 1, sec: 5, title: 'Filament physics reviewed', text: 'Couairon and Mysyrowicz summarise how Kerr focusing and plasma defocusing balance in filaments.' },
      { year: '2023', icon: '⛰️', era: 2, sec: 9, title: 'Laser-guided lightning', text: 'A laser on Mount Säntis in Switzerland guides lightning discharges along its filaments for tens of metres.' }
    ]);
  };

  var NLO_MATS = [['Air', 1.0, 3.2e-23], ['Water', 1.33, 4.1e-20], ['Fused silica', 1.45, 2.7e-20]];
  function nloPcr(m) { return 3.77 * 0.64e-12 / (8 * Math.PI * m[1] * m[2]); }
  function nloPw(p) { return p >= 1e9 ? sig(p / 1e9, 2) + ' GW' : p >= 1e6 ? sig(p / 1e6, 2) + ' MW' : sig(p / 1e3, 2) + ' kW'; }

  /* Self-focusing of a beam */
  FIG['fig-nlo-selffocus'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var r = 0.6, mi = 2;
    choices(container, NLO_MATS.map(function (m) { return m[0]; }), mi, function (i) { mi = i; write(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nlo-sf-r', label: 'Beam power ÷ critical power', min: 0, max: 3, step: 0.05, value: r, onChange: function (v) { r = v; draw(); write(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function w2(z) { return 1 + (1 - r) * z * z; }
    function zc() { return r > 1 ? 1 / Math.sqrt(r - 1) : Infinity; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'A laser beam spreading by diffraction or focusing itself through the Kerr effect, depending on its power'), svg = A.svg, fs = A.fs, W = A.W;
      svg.style.overflow = 'hidden';
      var x0 = 30, x1 = W - 20, cy = 110, w0 = 34, zmax = 3;
      function X(z) { return x0 + z / zmax * (x1 - x0); }
      el('rect', { x: x0, y: 30, width: x1 - x0, height: 160, fill: TEAL, opacity: 0.07 }, svg);
      var zend = Math.min(zmax, zc() - 0.002), N = 140, top = [], bot = [];
      for (var k = 0; k <= N; k++) {
        var z = zend * k / N, w = w0 * Math.sqrt(Math.max(1e-4, w2(z))), ww = Math.max(1.2, Math.min(80, w));
        top.push([X(z), cy - ww]); bot.push([X(z), cy + ww]);
        if (k < N) { var z2 = zend * (k + 1) / N, I = Math.min(1, 1 / w2(z) * 0.55 + 0.1); el('rect', { x: X(z), y: cy - ww, width: X(z2) - X(z) + 0.6, height: 2 * ww, fill: RED, opacity: Math.min(0.95, I) }, svg); }
      }
      line(svg, top, RED, 1.2); line(svg, bot, RED, 1.2);
      if (zc() < zmax) { var xc = X(zc()); el('circle', { cx: xc, cy: cy, r: 7, fill: AMBER }, svg); txt(svg, xc, cy - 14, 'collapse', { size: fs(10), fill: AMBER, weight: 700 }); el('line', { x1: xc, y1: cy, x2: x1, y2: cy, stroke: AMBER, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, svg); txt(svg, Math.min(x1 - 4, xc + 70), cy + 20, 'damage or filament', { anchor: 'end', size: fs(9), fill: AMBER }); }
      for (var t = 0; t <= zmax; t++) { el('line', { x1: X(t), y1: 192, x2: X(t), y2: 197, stroke: c.muted }, svg); txt(svg, X(t), 210, String(t), { size: fs(9.5), fill: c.muted }); }
      txt(svg, (x0 + x1) / 2, 232, 'distance (in units of the beam’s Rayleigh range)', { size: fs(10), fill: c.ink2 });
      txt(svg, x0 + 4, 22, 'Kerr medium', { anchor: 'start', size: fs(9.5), fill: TEAL });
    }
    function write() {
      var m = NLO_MATS[mi], P = nloPcr(m), zz = zc();
      out.innerHTML = (r < 0.99 ? 'Below the critical power, diffraction wins, though the beam spreads ' + (r > 0.05 ? 'more slowly than it would without the Kerr effect' : 'normally') + '.' : r < 1.01 ? 'At exactly the critical power, self-focusing balances diffraction and the beam neither spreads nor shrinks: a <strong>self-trapped</strong> beam (but the balance is unstable).' : 'Above the critical power, self-focusing overwhelms diffraction and the beam <strong>collapses</strong> after ' + sig(zz, 2) + ' Rayleigh ranges.') +
        ' For ' + m[0].toLowerCase() + ' at 800 nm the critical power is about <strong>' + nloPw(P) + '</strong>, so this beam carries ' + nloPw(P * r) + '.' +
        NOTE + 'The brighter centre of the beam raises the refractive index more than the edges, making a lens that focuses the beam, which raises the centre’s intensity further. The critical power depends on power, not intensity: a wider beam has a weaker lens but diffracts less, and the two effects cancel. Shown with a simple approximation; the collapse distance is that of a Gaussian beam.</span>';
    }
    draw(); write();
    onResize(draw);
    onTheme(draw);
  };

  /* Filament: Kerr versus plasma */
  FIG['fig-nlo-filament'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lg = 13;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nlo-fi-i', label: 'Intensity in the beam (log₁₀ W/cm²)', min: 11, max: 15, step: 0.05, value: lg, onChange: function (v) { lg = v; draw(); write(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    var Ic = 5e13;
    function dk(I) { return 3.2e-23 * I * 1e4; }
    function dp(I) { return dk(Ic) * Math.pow(I / Ic, 8); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 270, 'Size of the refractive-index increase from the Kerr effect and the decrease from plasma against intensity, crossing at the clamping intensity'), svg = A.svg, fs = A.fs, W = A.W;
      var F = frame(svg, c, fs, { L: 56, R: W - 16, T: 14, B: 226, x0: 1e11, x1: 1e15, y0: 1e-9, y1: 1e-3, logX: true, logY: true, xt: logTicks(11, 15, 1), yt: logTicks(-9, -3, 2), xl: 'intensity (W/cm²)', yl: 'size of index change' });
      var a = [], b = [];
      for (var e = 11; e <= 15.0001; e += 0.02) { var I = Math.pow(10, e); a.push([F.X(I), F.Y(dk(I))]); var p = dp(I); if (p >= 1e-9 && p <= 1e-3) b.push([F.X(I), F.Y(p)]); }
      line(svg, a, RED, 2.4); line(svg, b, BLUE, 2.4);
      txt(svg, F.X(2e11), F.Y(dk(2e11)) - 10, 'Kerr: +n₂I (focusing)', { anchor: 'start', size: fs(9.5), fill: RED, weight: 600 });
      txt(svg, F.X(1.6e14), F.Y(3e-8), 'plasma: −Δn (defocusing)', { anchor: 'start', size: fs(9.5), fill: BLUE, weight: 600 });
      el('line', { x1: F.X(Ic), y1: F.Y(1e-9), x2: F.X(Ic), y2: F.Y(1e-3), stroke: c.faint, 'stroke-dasharray': '3 3' }, svg);
      txt(svg, F.X(Ic) - 4, F.Y(3e-4), 'clamping', { anchor: 'end', size: fs(9), fill: c.muted });
      var I0 = Math.pow(10, lg);
      el('line', { x1: F.X(I0), y1: F.Y(1e-9), x2: F.X(I0), y2: F.Y(1e-3), stroke: AMBER, 'stroke-width': 2 }, svg);
    }
    function write() {
      var I0 = Math.pow(10, lg), k = dk(I0), p = dp(I0);
      out.innerHTML = 'At ' + sci(I0, 2) + ' W/cm² the Kerr effect raises the index by ' + sci(k, 2) + (p > 1e-12 ? ' and the plasma lowers it by ' + sci(p, 2) : '') + '. ' + (p < 0.3 * k ? '<strong>Kerr focusing dominates</strong>: the beam keeps shrinking.' : p > 3 * k ? '<strong>Plasma defocusing dominates</strong>: the beam spreads, the intensity falls, and the plasma dies away.' : '<strong>The two balance</strong>: the beam settles into a filament with intensity clamped near 5 × 10¹³ W/cm².') +
        NOTE + 'In air, ionization needs about eight 800 nm photons at once, so the plasma density, and its effect on the index, rises roughly as I⁸, far faster than the Kerr effect. The intensity therefore cannot climb much beyond the crossing point. The balance repeats as the pulse travels, leaving a thin plasma channel that can stretch for tens of metres or more. Values are illustrative.</span>';
    }
    draw(); write();
    onResize(draw);
    onTheme(draw);
  };

  /* B-integral and small-scale self-focusing */
  FIG['fig-nlo-bint'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var I = 5, L = 5, seed = [];
    for (var k = 0; k < 9; k++) seed.push([Math.random() * 2 * Math.PI, 0.6 + Math.random() * 0.6]);
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nlo-bi-i', label: 'Intensity in the amplifier (GW/cm²)', min: 0.5, max: 30, step: 0.5, value: I, onChange: function (v) { I = v; draw(); write(); } });
    FIG.slider(ctr, { id: 'nlo-bi-l', label: 'Length of glass (cm)', min: 1, max: 30, step: 1, value: L, onChange: function (v) { L = v; draw(); write(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function B() { return 2 * Math.PI / 1.053e-6 * 3e-20 * I * 1e13 * L * 0.01; }
    function draw() {
      var c = C(), b = B(), A = newSVG(svgWrap, container, 250, 'Profile of a laser beam across its width, showing small ripples that grow with the B-integral'), svg = A.svg, fs = A.fs, W = A.W;
      svg.style.overflow = 'hidden';
      var x0 = 40, x1 = W - 20, y0 = 200, top = 40, amp = 0.02 * Math.exp(b);
      function prof(u) { var s = Math.exp(-Math.pow(u / 0.75, 10)), rip = 0; seed.forEach(function (q, j) { rip += Math.sin((j + 4) * 3.1 * u + q[0]) * q[1] / 4; }); return s * (1 + amp * rip); }
      var p0 = [], p1 = [];
      for (var u = -1; u <= 1.0001; u += 0.004) { var X = x0 + (u + 1) / 2 * (x1 - x0); p0.push([X, y0 - Math.exp(-Math.pow(u / 0.75, 10)) * (y0 - top) * 0.55]); p1.push([X, y0 - Math.max(0, prof(u)) * (y0 - top) * 0.55]); }
      el('line', { x1: x0, y1: y0, x2: x1, y2: y0, stroke: c.muted }, svg);
      line(svg, p0, c.faint, 1.5, { 'stroke-dasharray': '4 4' });
      line(svg, p1, b > 5 ? RED : b > 3 ? AMBER : BLUE, 2.2);
      txt(svg, (x0 + x1) / 2, y0 + 20, 'position across the beam', { size: fs(10), fill: c.ink2 });
      txt(svg, 14, (y0 + top) / 2, 'intensity', { size: fs(10), fill: c.ink2, rotate: -90 });
      txt(svg, x1, 22, 'B = ' + b.toFixed(2) + ' rad', { anchor: 'end', size: fs(13), weight: 700, fill: b > 5 ? RED : b > 3 ? AMBER : GREEN });
    }
    function write() {
      var b = B();
      out.innerHTML = 'The <strong>B-integral</strong>, the extra phase picked up by the most intense part of the beam, is <strong>' + b.toFixed(2) + ' radians</strong>. Small ripples on the beam grow by up to about e<sup>B</sup> = <strong>' + sig(Math.exp(b), 3) + '</strong> times. ' + (b < 3 ? 'This is generally considered safe.' : b < 5 ? 'Designers try to stay below about 3: hot spots are forming.' : 'The ripples have grown into hot spots that will self-focus into filaments and damage the glass.') +
        NOTE + 'B = (2π/λ) ∫ n₂ I dz, here for 1053 nm light in laser glass with n₂ ≈ 3 × 10⁻²⁰ m²/W. A smooth beam has small imperfections; in a Kerr medium each bright ripple focuses itself and grows. This limited the peak power of laser amplifiers until chirped-pulse amplification (Part 10) kept the intensity low during amplification.</span>';
    }
    draw(); write();
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-nlo6'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, mixQuiz([
      { question: 'The optical Kerr effect means that the refractive index…', options: ['Depends on the colour only', 'Increases in proportion to the light’s intensity: n = n₀ + n₂I', 'Is always 1', 'Decreases with temperature'], answer: 1, explanation: 'It is a χ⁽³⁾ effect present in every material.' },
      { question: 'Self-focusing happens because…', options: ['Lenses are added', 'The bright centre of the beam raises the index more than its edges, forming a lens', 'The beam is absorbed', 'Air is cold'], answer: 1, explanation: 'A Kerr lens.' },
      { question: 'The critical power for self-focusing depends on…', options: ['Intensity', 'Power (independent of beam size, to first approximation)', 'Pulse duration only', 'The colour of the material'], answer: 1, explanation: 'A wider beam has a weaker lens but diffracts less.' },
      { question: 'The critical power in fused silica at 800 nm is about…', options: ['2 W', '2 MW', '2 TW', '2 kW'], answer: 1, explanation: 'About 2.5 MW; in air about 3 GW.' },
      { question: 'Above the critical power, a beam…', options: ['Spreads faster', 'Collapses at a finite distance unless something stops it', 'Turns blue only', 'Is unaffected'], answer: 1, explanation: 'Kelley, 1965.' },
      { question: 'In a femtosecond filament in air, the collapse is stopped mainly by…', options: ['Absorption by water', 'Defocusing by the plasma the pulse creates', 'Gravity', 'Diffraction alone'], answer: 1, explanation: 'Kerr focusing and plasma defocusing balance.' },
      { question: 'Designers of high-power laser amplifiers try to keep the B-integral below about…', options: ['0.001', '3 radians', '1000', 'It does not matter'], answer: 1, explanation: 'Above that, ripples grow into damaging hot spots.' },
      { question: 'Kerr-lens mode locking works because…', options: ['A mirror vibrates', 'Intense pulses self-focus and pass an aperture better than continuous light', 'The laser is pumped with pulses', 'The crystal is poled'], answer: 1, explanation: 'Discovered with Ti:sapphire in 1991.' },
      { question: 'Silicon’s nonlinear index at 1550 nm is about how many times that of silica?', options: ['The same', 'About 100–200 times larger', '10 times smaller', 'A million times larger'], answer: 1, explanation: 'About 4.5 × 10⁻¹⁸ versus 2.6 × 10⁻²⁰ m²/W.' },
      { question: 'In 2023 laser filaments on Mount Säntis were used to…', options: ['Make diamonds', 'Guide lightning discharges', 'Measure gravity', 'Communicate with satellites'], answer: 1, explanation: 'The plasma channels gave lightning a preferred path.' }
    ]));
  };

})();
