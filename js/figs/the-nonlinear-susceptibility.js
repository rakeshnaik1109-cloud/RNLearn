/* ==========================================================================
   RNLearn — The Nonlinear Susceptibility (When Light Meets Light, Part 2)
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

  var NLO_PART = 2;
  FIG['fig-nlo-map'] = function (figEl) { seriesMap(figEl); };

  FIG['fig-nlo2-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Static fields', color: AMBER },
      { name: 'Laser-era theory', color: BLUE },
      { name: 'Symmetry and surfaces', color: GREEN }
    ], [
      { year: '1875', icon: '⚡', era: 0, sec: 6, title: 'Kerr effect', text: 'John Kerr finds that an electric field makes glass birefringent, by an amount proportional to the square of the field.' },
      { year: '1885', icon: '🔷', era: 2, sec: 5, title: 'Neumann’s principle', text: 'Franz Neumann’s lectures state that a crystal’s physical properties must share its symmetry, the rule behind the selection rules of nonlinear optics.' },
      { year: '1893', icon: '💎', era: 0, sec: 6, title: 'Pockels effect', text: 'Friedrich Pockels measures a change of refractive index proportional to the field itself in crystals without a centre of symmetry.' },
      { year: '1961', icon: '🟣', era: 1, sec: 1, title: 'Quartz, not glass', text: 'Franken’s group doubles the frequency of ruby laser light in crystalline quartz.' },
      { year: '1962', icon: '📐', era: 1, sec: 3, title: 'The power series', text: 'Armstrong, Bloembergen, Ducuing and Pershan describe nonlinear optics with nonlinear susceptibilities.' },
      { year: '1962', icon: '➖', era: 1, sec: 3, title: 'Optical rectification', text: 'Bass, Franken, Ward and Weinreich detect a steady voltage across a crystal lit by a ruby laser.' },
      { year: '1962', icon: '3️⃣', era: 1, sec: 7, title: 'Third harmonic', text: 'Terhune, Maker and Savage at Ford observe light at three times the laser frequency in calcite, a crystal with a centre of symmetry.' },
      { year: '1962', icon: '🔁', era: 1, sec: 6, title: 'Kleinman symmetry', text: 'David Kleinman shows that, away from resonances, many tensor components must be equal.' },
      { year: '1964', icon: '📏', era: 1, sec: 9, title: 'Miller’s rule', text: 'Robert Miller at Bell Labs notices that χ⁽²⁾ is roughly proportional to the product of linear susceptibilities.' },
      { year: '1968', icon: '🪞', era: 2, sec: 5, title: 'Harmonics from surfaces', text: 'Bloembergen and colleagues explain second-harmonic light reflected from centrosymmetric materials: the surface breaks the symmetry.' }
    ]);
  };

  /* Power series: P(E) and its recipe of frequencies */
  FIG['fig-nlo-series'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var a = 0.3, b = 0, E0 = 0.8;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nlo-s-a', label: 'Second-order strength χ⁽²⁾', min: -0.5, max: 0.5, step: 0.05, value: a, onChange: function (v) { a = v; draw(); write(); } });
    FIG.slider(ctr, { id: 'nlo-s-b', label: 'Third-order strength χ⁽³⁾', min: -0.5, max: 0.5, step: 0.05, value: b, onChange: function (v) { b = v; draw(); write(); } });
    FIG.slider(ctr, { id: 'nlo-s-e', label: 'Field amplitude E₀', min: 0.1, max: 1, step: 0.05, value: E0, onChange: function (v) { E0 = v; draw(); write(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function P(E) { return E + a * E * E + b * E * E * E; }
    function draw() {
      var c = C(), wide = (svgWrap.clientWidth || container.clientWidth || 700) >= 560, H = wide ? 300 : 560;
      var A = newSVG(svgWrap, container, H, 'The polarization of a material plotted against the electric field, and its breakdown into frequency components'), svg = A.svg, fs = A.fs, W = A.W;
      var pw = wide ? Math.round(W * 0.42) : W;
      var F = frame(svg, c, fs, { L: 46, R: pw - 12, T: 14, B: 254, x0: -1, x1: 1, y0: -1.6, y1: 1.6, xt: ticks(-1, 1, 0.5), yt: ticks(-1.5, 1.5, 0.5), xl: 'electric field E', yl: 'polarization P' });
      el('rect', { x: F.X(-E0), y: 14, width: F.X(E0) - F.X(-E0), height: 240, fill: AMBER, opacity: 0.08 }, svg);
      var pl = [], pc = [];
      for (var e = -1; e <= 1.0001; e += 0.02) { pl.push([F.X(e), F.Y(e)]); var p = P(e); if (Math.abs(p) <= 1.6) pc.push([F.X(e), F.Y(p)]); }
      line(svg, pl, c.faint, 1.5, { 'stroke-dasharray': '5 4' });
      line(svg, pc, BLUE, 2.4);
      txt(svg, F.X(0), 28, 'shaded: range the field swings over', { size: fs(9), fill: AMBER });
      var g = el('g', { transform: wide ? 'translate(' + pw + ',0)' : 'translate(0,300)' }, svg), gw = wide ? W - pw : W;
      var rows = [['total P(t)', function (t) { return P(E0 * Math.cos(t)); }, BLUE], ['steady (DC)', function () { return a * E0 * E0 / 2; }, TEAL], ['ω', function (t) { return (E0 + 0.75 * b * E0 * E0 * E0) * Math.cos(t); }, c.muted], ['2ω', function (t) { return a * E0 * E0 / 2 * Math.cos(2 * t); }, GREEN], ['3ω', function (t) { return b * E0 * E0 * E0 / 4 * Math.cos(3 * t); }, PURPLE]];
      var rh = (wide ? 270 : 250) / rows.length, x0 = 70, x1 = gw - 10;
      rows.forEach(function (r, i) {
        var cy = 18 + rh * (i + 0.5), sc = rh * 0.38 / (i === 0 ? 1.6 : 1.0), pts = [];
        el('line', { x1: x0, y1: cy, x2: x1, y2: cy, stroke: c.border }, g);
        for (var t = 0; t <= 4 * Math.PI + 1e-6; t += 0.06) pts.push([x0 + t / (4 * Math.PI) * (x1 - x0), cy - r[1](t) * sc]);
        line(g, pts, r[2], i === 0 ? 2.2 : 1.8);
        txt(g, x0 - 6, cy + 4, r[0], { anchor: 'end', size: fs(9.5), fill: r[2] === c.muted ? c.ink2 : r[2], weight: 600 });
      });
      txt(g, (x0 + x1) / 2, 12, 'two cycles of the light, split into its ingredients', { size: fs(9.5), fill: c.muted });
    }
    function write() {
      var dc = a * E0 * E0 / 2, h2 = Math.abs(a) * E0 * E0 / 2, h3 = Math.abs(b) * E0 * E0 * E0 / 4, w = E0 + 0.75 * b * E0 * E0 * E0;
      out.innerHTML = 'With <em>E</em> = <em>E</em>₀ cos ω<em>t</em>: the χ⁽²⁾ term gives a steady part of ' + sig(dc, 2) + ' (optical rectification) and a 2ω part of amplitude ' + sig(h2, 2) + '; the χ⁽³⁾ term gives 3ω (amplitude ' + sig(h3, 2) + ') and changes the ω part from ' + sig(E0, 2) + ' to ' + sig(w, 2) + ', the root of the Kerr effect.' +
        NOTE + 'These follow from two identities: cos² ω<em>t</em> = ½ + ½ cos 2ω<em>t</em> and cos³ ω<em>t</em> = ¾ cos ω<em>t</em> + ¼ cos 3ω<em>t</em>. Halve E₀ and the 2ω part falls fourfold, the 3ω part eightfold. Set χ⁽²⁾ to zero, as in glass, and the curve becomes symmetric: only odd frequencies survive.</span>';
    }
    draw(); write();
    onResize(draw);
    onTheme(draw);
  };

  /* Two colours in: which frequencies come out */
  FIG['fig-nlo-mixing'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var ord = 0, l1 = 1064, l2 = 1550, CC = 299792.458;
    choices(container, ['Second order χ⁽²⁾', 'Third order χ⁽³⁾'], 0, function (i) { ord = i; draw(); write(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nlo-m-1', label: 'Wavelength of beam 1 (nm)', min: 400, max: 2000, step: 2, value: l1, onChange: function (v) { l1 = v; draw(); write(); } });
    FIG.slider(ctr, { id: 'nlo-m-2', label: 'Wavelength of beam 2 (nm)', min: 400, max: 2000, step: 2, value: l2, onChange: function (v) { l2 = v; draw(); write(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function lines() {
      var f1 = CC / l1, f2 = CC / l2, L = [];
      if (ord === 0) L = [['2ω₁', 2 * f1, 'second harmonic of 1'], ['2ω₂', 2 * f2, 'second harmonic of 2'], ['ω₁+ω₂', f1 + f2, 'sum frequency'], ['|ω₁−ω₂|', Math.abs(f1 - f2), 'difference frequency'], ['0', 0, 'optical rectification']];
      else L = [['3ω₁', 3 * f1, 'third harmonic of 1'], ['3ω₂', 3 * f2, 'third harmonic of 2'], ['2ω₁+ω₂', 2 * f1 + f2, 'sum'], ['2ω₂+ω₁', 2 * f2 + f1, 'sum'], ['2ω₁−ω₂', Math.abs(2 * f1 - f2), 'four-wave mixing'], ['2ω₂−ω₁', Math.abs(2 * f2 - f1), 'four-wave mixing']];
      return { f1: f1, f2: f2, L: L };
    }
    function col(f) { if (f <= 0) return C().muted; var nm = CC / f; return nm >= 400 && nm <= 720 ? wlRGB(nm) : C().faint; }
    function draw() {
      var c = C(), r = lines(), H = 230, A = newSVG(svgWrap, container, H, 'A frequency axis showing the two input beams and the new frequencies produced'), svg = A.svg, fs = A.fs, W = A.W;
      var fmax = ord === 0 ? 1600 : 2400, x0 = 18, x1 = W - 18, base = 170;
      function X(f) { return x0 + f / fmax * (x1 - x0); }
      var v0 = X(CC / 720), v1 = X(CC / 400), gr = el('linearGradient', { id: 'nlo-vis', x1: 0, x2: 1, y1: 0, y2: 0 }, el('defs', {}, svg));
      for (var k = 0; k <= 8; k++) { var f = CC / 720 + k / 8 * (CC / 400 - CC / 720); el('stop', { offset: k / 8, 'stop-color': wlRGB(CC / f) }, gr); }
      el('rect', { x: v0, y: base + 2, width: v1 - v0, height: 8, fill: 'url(#nlo-vis)' }, svg);
      el('line', { x1: x0, y1: base, x2: x1, y2: base, stroke: c.muted }, svg);
      var step = W < 560 ? (ord === 0 ? 400 : 600) : 200;
      for (var t = 0; t <= fmax; t += step) { el('line', { x1: X(t), y1: base, x2: X(t), y2: base + 4, stroke: c.muted }, svg); txt(svg, X(t), base + 24, String(t), { size: fs(9), fill: c.muted }); }
      txt(svg, (x0 + x1) / 2, base + 44, 'frequency (THz); the rainbow band marks visible light', { size: fs(9.5), fill: c.ink2 });
      [[r.f1, 'ω₁', AMBER], [r.f2, 'ω₂', RED]].forEach(function (p, i) { el('line', { x1: X(p[0]), y1: base, x2: X(p[0]), y2: 34, stroke: p[2], 'stroke-width': 4 }, svg); txt(svg, X(p[0]), 26 - i * 0, p[1], { size: fs(11), weight: 700, fill: p[2] }); });
      var used = [];
      r.L.forEach(function (p, i) {
        var x = X(p[1]), h = 70, lev = 0;
        while (used.some(function (u) { return u[1] === lev && Math.abs(u[0] - x) < 44; })) lev++;
        used.push([x, lev]);
        el('line', { x1: x, y1: base, x2: x, y2: base - h + (p[1] === 0 ? 30 : 0), stroke: col(p[1]), 'stroke-width': 3 }, svg);
        txt(svg, x, base - h - 6 + (p[1] === 0 ? 30 : 0) - lev * 14, p[0], { size: fs(9.5), fill: c.ink2, weight: 600, anchor: x < 30 ? 'start' : (x > W - 30 ? 'end' : 'middle') });
      });
    }
    function write() {
      var r = lines();
      var rows = r.L.filter(function (p) { return p[1] > 0; }).map(function (p) { var nm = CC / p[1]; return p[0] + ' (' + p[2] + '): <strong>' + (nm >= 10000 ? sig(nm / 1000, 3) + ' μm' : Math.round(nm) + ' nm') + '</strong>'; });
      out.innerHTML = 'Beam 1 is at ' + sig(r.f1, 4) + ' THz and beam 2 at ' + sig(r.f2, 4) + ' THz. ' + (ord === 0 ? 'The χ⁽²⁾ term contains (E₁ + E₂)², so it makes every pairwise combination: ' : 'The χ⁽³⁾ term contains (E₁ + E₂)³, which makes combinations of three photons: ') + rows.join('; ') + '.' +
        NOTE + (ord === 0 ? 'A crystal can produce all of these at once in principle, but in practice only the one that is phase-matched (Part 3) grows strongly. Difference frequencies reach the mid-infrared and terahertz.' : 'The χ⁽³⁾ term also acts back on ω₁ and ω₂ themselves, changing the refractive index each beam sees: self- and cross-phase modulation (Parts 6–8). Every material, including glass and air, has a χ⁽³⁾.') + '</span>';
    }
    draw(); write();
    onResize(draw);
    onTheme(draw);
  };

  /* Symmetry explorer: invert the structure */
  FIG['fig-nlo-symmetry'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var M = [['Glass', 'iso'], ['Silicon crystal', 'cen'], ['Quartz crystal', 'tri'], ['Lithium niobate', 'pol'], ['Surface of silicon', 'surf']];
    var mi = 2, ang = 180, seed = [];
    for (var i = 0; i < 60; i++) seed.push([Math.random(), Math.random(), Math.random() * Math.PI]);
    choices(container, M.map(function (m) { return m[0]; }), mi, function (i) { mi = i; draw(); write(); });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'nlo-sym-a', label: 'Turn the copy through the centre (degrees)', min: 0, max: 180, step: 5, value: ang, onChange: function (v) { ang = v; draw(); write(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function motifs(g, kind, S, c) {
      var n = 5, cell = S / n;
      if (kind === 'iso') { seed.forEach(function (s) { var x = s[0] * S, y = s[1] * S, dx = Math.cos(s[2]) * 7, dy = Math.sin(s[2]) * 7; el('line', { x1: x - dx, y1: y - dy, x2: x + dx, y2: y + dy, stroke: TEAL, 'stroke-width': 2 }, g); el('circle', { cx: x - dx, cy: y - dy, r: 3, fill: TEAL }, g); el('circle', { cx: x + dx, cy: y + dy, r: 3, fill: TEAL }, g); }); return; }
      for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) {
        var cx = (i + 0.5) * cell, cy = (j + 0.5) * cell, k = cell * 0.3;
        if (kind === 'surf' && j < 2) continue;
        if (kind === 'cen' || kind === 'surf') el('path', { d: 'M ' + (cx + k) + ' ' + (cy - k) + ' L ' + (cx - k * 0.2) + ' ' + (cy - k) + ' L ' + (cx + k * 0.2) + ' ' + (cy + k) + ' L ' + (cx - k) + ' ' + (cy + k), fill: 'none', stroke: BLUE, 'stroke-width': 3, 'stroke-linejoin': 'round' }, g);
        if (kind === 'tri') el('polygon', { points: cx + ',' + (cy - k) + ' ' + (cx - k) + ',' + (cy + k * 0.7) + ' ' + (cx + k) + ',' + (cy + k * 0.7), fill: PURPLE, opacity: 0.85 }, g);
        if (kind === 'pol') { el('line', { x1: cx, y1: cy + k, x2: cx, y2: cy - k * 0.5, stroke: RED, 'stroke-width': 3 }, g); el('polygon', { points: cx + ',' + (cy - k) + ' ' + (cx - 6) + ',' + (cy - k * 0.4) + ' ' + (cx + 6) + ',' + (cy - k * 0.4), fill: RED }, g); el('circle', { cx: cx, cy: cy + k, r: 3.5, fill: RED }, g); }
      }
      if (kind === 'surf') { el('line', { x1: 0, y1: 2 * cell - 2, x2: S, y2: 2 * cell - 2, stroke: c.ink2, 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }, g); txt(g, S / 2, cell, 'air', { size: 12, fill: c.muted }); }
    }
    function draw() {
      var c = C(), Wc = (svgWrap.clientWidth || container.clientWidth || 700), wide = Wc >= 560;
      var S = wide ? Math.min(240, Wc * 0.36) : Math.min(260, Wc - 60), H = wide ? S + 50 : 2 * S + 90;
      var A = newSVG(svgWrap, container, H, 'A crystal structure and a copy turned through 180 degrees about its centre, to test for a centre of symmetry'), svg = A.svg, fs = A.fs, W = A.W;
      var kind = M[mi][1], same = kind === 'iso' || kind === 'cen';
      var p1 = wide ? [W / 2 - S - 30, 26] : [(W - S) / 2, 26], p2 = wide ? [W / 2 + 30, 26] : [(W - S) / 2, S + 70];
      var cp = el('clipPath', { id: 'nlo-symclip' }, el('defs', {}, svg)); el('rect', { x: 0, y: 0, width: S, height: S }, cp);
      [[p1, 0, 'original'], [p2, ang, 'turned ' + ang + '° (inverted at 180°)']].forEach(function (q) {
        var g = el('g', { transform: 'translate(' + q[0][0] + ',' + q[0][1] + ')' }, svg);
        el('rect', { x: 0, y: 0, width: S, height: S, fill: c.raised, stroke: c.border, rx: 4 }, g);
        var inner = el('g', { 'clip-path': 'url(#nlo-symclip)' }, g), rot = el('g', { transform: 'rotate(' + q[1] + ' ' + S / 2 + ' ' + S / 2 + ')' }, inner);
        motifs(rot, kind, S, c);
        el('circle', { cx: S / 2, cy: S / 2, r: 3, fill: c.ink }, g);
        txt(g, S / 2, -8, q[2], { size: fs(9.5), fill: c.ink2 });
      });
      if (ang === 180) {
        var vx = wide ? W / 2 : W / 2, vy = wide ? 26 + S / 2 : S + 48;
        txt(svg, vx, vy + 5, same ? '=' : '≠', { size: 26, weight: 700, fill: same ? GREEN : RED });
      }
    }
    function write() {
      var kind = M[mi][1];
      var T = { iso: 'Glass is a jumble of molecules pointing every way. Inverted, it looks different in detail but <strong>the same on average</strong>, so in bulk it has <strong>no χ⁽²⁾</strong>: it cannot double frequencies.', cen: 'Each S-shaped unit looks the same after a half turn about its centre: silicon’s crystal has a <strong>centre of inversion</strong>, so its bulk <strong>χ⁽²⁾ is zero</strong>, though its χ⁽³⁾ is large.', tri: 'Quartz’s structure, here a pattern of triangles, points the other way after inversion. With no centre of symmetry, <strong>χ⁽²⁾ is allowed</strong>: this is why Franken used quartz.', pol: 'Lithium niobate is <strong>polar</strong>: its ions are displaced along one axis, so it has a built-in direction. Inversion reverses it, so χ⁽²⁾ is allowed and large, about 25 pm/V, among the largest in common use.', surf: 'Deep inside, silicon is centrosymmetric, but at a surface, air is on one side and crystal on the other. Inversion swaps them, so <strong>the surface layer has a χ⁽²⁾</strong>. Second-harmonic light can probe surfaces and interfaces one atomic layer thick.' };
      out.innerHTML = (ang < 180 ? 'Slide the copy to 180°, a half turn about the centre point, which in two dimensions is the same as inversion (every point <em>r</em> moved to −<em>r</em>). ' : '') + T[kind] +
        NOTE + 'The argument: invert the material and the field, E → −E. If the material is unchanged, the polarization must flip too, P → −P. But the χ⁽²⁾ term E² does not flip. The only way out is χ⁽²⁾ = 0. Odd orders, like χ⁽³⁾ with E³, flip correctly and are allowed everywhere.</span>';
    }
    draw(); write();
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-nlo2'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, mixQuiz([
      { question: 'In nonlinear optics the polarization is written as…', options: ['P = ε₀χE only', 'A power series ε₀(χ⁽¹⁾E + χ⁽²⁾E² + χ⁽³⁾E³ + …)', 'P = E/c', 'P = mv'], answer: 1, explanation: 'Each higher term is much smaller for ordinary fields.' },
      { question: 'The χ⁽²⁾ term acting on a single frequency ω produces…', options: ['Only 3ω', 'A steady (DC) part and 2ω', 'Only ω', 'Nothing'], answer: 1, explanation: 'cos² ωt = ½ + ½ cos 2ωt: optical rectification and the second harmonic.' },
      { question: 'Beams at 1064 nm and 1550 nm mixed in a χ⁽²⁾ crystal can give a sum frequency at about…', options: ['2614 nm', '631 nm', '1307 nm', '486 nm'], answer: 1, explanation: '1/λ = 1/1064 + 1/1550 gives about 631 nm, red light.' },
      { question: 'A material has no χ⁽²⁾ in its bulk if it…', options: ['Is coloured', 'Has a centre of inversion symmetry', 'Is a metal', 'Is cold'], answer: 1, explanation: 'Inverting E must invert P, which E² cannot do.' },
      { question: 'Which of these can double frequencies in bulk?', options: ['Glass', 'Water', 'Lithium niobate', 'Silicon'], answer: 2, explanation: 'Lithium niobate is polar, with no inversion centre.' },
      { question: 'Second-harmonic generation can probe surfaces of centrosymmetric materials because…', options: ['Surfaces are hotter', 'A surface breaks the inversion symmetry', 'Surfaces are magnetic', 'Light cannot enter the bulk'], answer: 1, explanation: 'Only the interface layer contributes.' },
      { question: 'The Pockels effect is a change in refractive index…', options: ['Proportional to the square of an applied field', 'Proportional to the applied field itself, in non-centrosymmetric crystals', 'Caused by heat', 'Caused by magnetism'], answer: 1, explanation: 'It is a χ⁽²⁾ effect with one static field; used in modulators.' },
      { question: 'Every material, including air and glass, has a nonzero…', options: ['χ⁽²⁾', 'χ⁽³⁾', 'Pockels effect', 'Piezoelectricity'], answer: 1, explanation: 'Odd orders survive inversion.' },
      { question: 'Why is χ⁽²⁾ a tensor rather than a single number?', options: ['Because it is very small', 'Because the induced polarization’s direction depends on the directions of the fields and the crystal axes', 'Because it changes with time', 'It is a single number'], answer: 1, explanation: 'χ⁽²⁾ᵢⱼₖ links components; Neumann’s principle sets which are nonzero.' },
      { question: 'Halving the field amplitude reduces the third-harmonic amplitude by a factor of…', options: ['2', '4', '8', '16'], answer: 2, explanation: 'It goes as E³.' }
    ]));
  };

})();
