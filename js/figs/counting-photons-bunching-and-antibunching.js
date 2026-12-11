/* ==========================================================================
   RNLearn — Counting Photons (Particles of Light, Part 4)
   Figures: series map, timeline, photon counting explorer, Hanbury Brown–Twiss
   correlator, stellar intensity interferometer, quiz.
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
  var QP_PARTS = [
    ['What Is Light? From Waves to Photons', 'Light as a wave, photon energy and momentum, counting photons, interference one photon at a time, and the beam splitter test that proves photons are indivisible.', 'Light'],
    ['Polarisation: The Photon as a Qubit', 'Polarisers and Malus’s law, waveplates, the Poincaré sphere, three-polariser surprises and a single photon as a quantum bit.', 'Polarisation'],
    ['Single-Photon Interference', 'Mach–Zehnder interferometers, which-path information, complementarity, the quantum eraser and delayed choice.', 'Interference'],
    ['Counting Photons', 'Poisson, thermal and sub-Poissonian light, the Hanbury Brown–Twiss experiment, bunching, antibunching and g⁽²⁾.', 'Statistics'],
    ['Quantising Light', 'Modes as oscillators, Fock states, the vacuum, coherent states, quadratures, shot noise and squeezed light.', 'Quantum states'],
    ['Light Meets Matter', 'Two-level atoms, absorption and emission, Rabi oscillations, the laser, cavities, the Purcell effect and strong coupling.', 'Light–matter'],
    ['Sources of Quantum Light', 'Single atoms, quantum dots and colour centres, parametric down-conversion and four-wave mixing; brightness, purity and indistinguishability.', 'Sources'],
    ['Two-Photon Interference', 'The Hong–Ou–Mandel effect, bosonic bunching, measuring indistinguishability, and boson sampling.', 'HOM'],
    ['Detecting Single Photons', 'Photomultipliers, avalanche diodes, superconducting nanowires and transition-edge sensors; efficiency, dark counts and timing jitter.', 'Detectors'],
    ['Entangled Photons', 'Polarisation entanglement, Bell tests from Clauser and Aspect to loophole-free experiments, teleportation and entanglement swapping.', 'Entanglement'],
    ['Quantum Communication', 'BB84 and E91, decoy states, fibre and satellite QKD, quantum repeaters and the quantum internet.', 'Communication'],
    ['Photonic Quantum Computing and Sensing', 'Linear optical gates, measurement-based computing, integrated photonic chips, quantum advantage experiments and quantum-enhanced sensing.', 'Computing']
  ];
  function seriesMap(figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var CUR = QP_PART, sel = CUR, N = QP_PARTS.length;
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    var cols = [BLUE, GREEN, AMBER, TEAL];
    function colOf(i) { return cols[Math.floor(i / 3)]; }
    function draw() {
      var c = C(), narrow = (svgWrap.clientWidth || container.clientWidth || 700) < 560, per = narrow ? 3 : 12, rows = Math.ceil(N / per);
      var A = newSVG(svgWrap, container, rows * 74 + 14, 'Map of the twelve parts of the series'), W = A.W, svg = A.svg, fs = A.fs;
      for (var i = 0; i < N; i++) {
        var rr = Math.floor(i / per), kk = i % per, cx = 26 + (W - 52) * (kk + 0.5) / per, cy = 32 + rr * 74, col = colOf(i);
        if (kk > 0) el('line', { x1: 26 + (W - 52) * (kk - 0.5) / per + 13, y1: cy, x2: cx - 13, y2: cy, stroke: c.border, 'stroke-width': 2 }, svg);
        var g = el('g', { tabindex: 0, role: 'button', 'aria-label': 'Part ' + (i + 1) + ': ' + QP_PARTS[i][0], style: 'cursor:pointer' }, svg);
        el('circle', { cx: cx, cy: cy, r: i + 1 === sel ? 14 : 11, fill: i + 1 === CUR ? col : c.surface, stroke: col, 'stroke-width': i + 1 === sel ? 3 : 2 }, g);
        txt(g, cx, cy + 4, String(i + 1), { size: fs(10), weight: 700, fill: i + 1 === CUR ? '#fff' : col });
        txt(g, cx, cy + 30, QP_PARTS[i][2], { size: fs(narrow ? 9 : 8.5), fill: c.ink2 });
        (function (n) { keyClick(g, function () { sel = n; draw(); }); })(i + 1);
      }
      out.innerHTML = '<strong>Part ' + sel + ': ' + QP_PARTS[sel - 1][0] + '.</strong> ' + QP_PARTS[sel - 1][1] + (sel === CUR ? ' <em>(you are here)</em>' : '') + NOTE + 'Blue: light and photons (Parts 1–3). Green: quantum states of light (4–6). Amber: the toolbox of sources, interference and detectors (7–9). Teal: entanglement and applications (10–12).</span>';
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
  function gauss() { var u = 1 - Math.random(), v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }



  var QP_PART = 4;
  var DEG = Math.PI / 180;

  FIG['fig-qp-map'] = function (figEl) { seriesMap(figEl); };

  /* Random samplers */
  function poisson(mu) {
    if (mu <= 0) return 0;
    if (mu > 40) return Math.max(0, Math.round(mu + Math.sqrt(mu) * gauss()));
    var L = Math.exp(-mu), k = 0, p = 1;
    do { k++; p *= Math.random(); } while (p > L);
    return k - 1;
  }
  function expo(mu) { return -mu * Math.log(1 - Math.random()); }
  function binom(n, p) { var k = 0; for (var i = 0; i < n; i++) if (Math.random() < p) k++; return k; }
  function lfact(n) { return lgamma(n + 1); }

  /* -----------------------------------------------------------------------
     Figure 2. Timeline
     ----------------------------------------------------------------------- */
  FIG['fig-qp4-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Fluctuations and statistics', color: BLUE },
      { name: 'Intensity interferometry', color: AMBER },
      { name: 'Quantum light', color: GREEN }
    ], [
      { year: '1909', icon: '🌡️', era: 0, sec: 4, title: 'Einstein’s fluctuations', text: 'Einstein finds that the energy fluctuations of black-body radiation have a particle-like term and a wave-like term.' },
      { year: '1956', icon: '💡', era: 1, sec: 5, title: 'The HBT experiment', text: 'Hanbury Brown and Twiss find correlated intensity fluctuations in two beams split from a mercury lamp.' },
      { year: '1956', icon: '⭐', era: 1, sec: 5, title: 'Sirius measured', text: 'Using two army searchlight mirrors, Hanbury Brown and Twiss measure the angular diameter of Sirius.' },
      { year: '1956', icon: '🧩', era: 1, sec: 5, title: 'Purcell explains', text: 'Edward Purcell shows that the correlations follow from photons being bosons, ending the controversy.' },
      { year: '1960', icon: '⚛️', era: 1, sec: 8, title: 'Pion bunching', text: 'Goldhaber, Goldhaber, Lee and Pais find bosonic correlations between identical pions: HBT in particle physics.' },
      { year: '1963', icon: '📐', era: 2, sec: 6, title: 'Glauber’s theory', text: 'Roy Glauber publishes the quantum theory of optical coherence and coherent states.' },
      { year: '1965', icon: '💿', era: 0, sec: 4, title: 'Laser vs thermal counts', text: 'Arecchi counts photons from a laser (Poisson) and from laser light scattered by rotating ground glass (Bose–Einstein).' },
      { year: '1974', icon: '🔭', era: 1, sec: 9, title: '32 stars from Narrabri', text: 'Hanbury Brown, Davis and Allen publish the angular diameters of 32 stars from the Narrabri intensity interferometer.' },
      { year: '1977', icon: '🟡', era: 2, sec: 7, title: 'Antibunching', text: 'Kimble, Dagenais and Mandel see antibunched light from sodium atoms: light no classical wave can produce.' },
      { year: '1983', icon: '📉', era: 2, sec: 7, title: 'Sub-Poissonian light', text: 'Short and Mandel show that light from single atoms has photon counts more regular than random.' },
      { year: '1987', icon: '🪤', era: 2, sec: 7, title: 'One trapped ion', text: 'Diedrich and Walther observe antibunched light from a single stored magnesium ion.' },
      { year: '2000', icon: '🔹', era: 2, sec: 7, title: 'Quantum dot photons', text: 'Michler and colleagues make a single quantum dot emit triggered single photons.' },
      { year: '2007', icon: '❄️', era: 0, sec: 8, title: 'Bosons vs fermions', text: 'Jeltes and colleagues see bunching of helium-4 atoms and antibunching of helium-3 atoms.' },
      { year: '2020', icon: '📡', era: 1, sec: 9, title: 'Intensity interferometry returns', text: 'The four VERITAS telescopes are used as an intensity interferometer to measure stellar diameters.' }
    ]);
  };

  /* -----------------------------------------------------------------------
     Figure 3. Photon counting explorer
     ----------------------------------------------------------------------- */
  FIG['fig-qp-counts'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var src = 0, nbar = 2, eta = 1, NW = 3000, hist = [], strip = [];
    choices(container, ['Laser', 'Thermal light', 'Single photons'], 0, function (i) { src = i; simulate(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qp-ct-n', label: 'Mean photons per window (before loss)', min: 0.5, max: 10, step: 0.5, value: 2, onChange: function (v) { nbar = v; simulate(); } });
    FIG.slider(ctr, { id: 'qp-ct-eta', label: 'Detection efficiency (%)', min: 10, max: 100, step: 5, value: 100, onChange: function (v) { eta = v / 100; simulate(); } });
    var row = div('', container); row.style.cssText = ROW_CSS;
    btn('Count again', row).addEventListener('click', function () { simulate(); });
    var svgWrap = div('', container); svgWrap.style.marginTop = '0.5rem';
    var out = div('', container); out.style.cssText = READ_CSS;

    function N1() { return Math.max(1, Math.round(nbar)); }
    function mu() { return src === 2 ? N1() * eta : nbar * eta; }
    function theory(n) {
      var m = mu();
      if (src === 0) return Math.exp(-m + n * Math.log(m) - lfact(n));
      if (src === 1) return Math.exp(n * Math.log(m) - (n + 1) * Math.log(1 + m));
      var N = N1(); if (n > N) return 0;
      if (eta >= 1) return n === N ? 1 : 0;
      return Math.exp(lnChoose(N, n) + n * Math.log(eta) + (N - n) * Math.log(1 - eta));
    }
    function window1() {
      // returns {n, I, times[]}
      var m = mu(), I = m, times = [], n;
      if (src === 0) { n = poisson(m); for (var i = 0; i < n; i++) times.push(Math.random()); }
      else if (src === 1) { I = expo(m); n = poisson(I); for (var j = 0; j < n; j++) times.push(Math.random()); }
      else { var N = N1(); n = 0; for (var k = 0; k < N; k++) if (Math.random() < eta) { n++; times.push((k + 0.5) / N); } }
      return { n: n, I: I, times: times };
    }
    function simulate() {
      hist = []; strip = [];
      for (var w = 0; w < NW; w++) { var r = window1(); hist[r.n] = (hist[r.n] || 0) + 1; if (w < 12) strip.push(r); }
      for (var k = 0; k < hist.length; k++) hist[k] = hist[k] || 0;
      draw();
    }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 330, 'Photon detections in time and histogram of counts per window'), W = A.W, svg = A.svg, fs = A.fs;
      // strip
      var sL = 16, sR = W - 16, sT = 16, sH = 46, ww = (sR - sL) / strip.length, m = mu();
      txt(svg, sL, sT - 4, 'Detections in 12 successive windows', { anchor: 'start', size: fs(9.5), fill: c.muted });
      strip.forEach(function (r, i) {
        var x0 = sL + i * ww, op = src === 1 ? Math.min(0.55, 0.12 * r.I / Math.max(m, 0.2)) : 0.12;
        el('rect', { x: x0 + 1, y: sT, width: ww - 2, height: sH, fill: RED, opacity: src === 2 ? 0.08 : op, stroke: c.border }, svg);
        r.times.forEach(function (t) { el('line', { x1: x0 + 3 + t * (ww - 6), y1: sT + 8, x2: x0 + 3 + t * (ww - 6), y2: sT + sH - 8, stroke: RED, 'stroke-width': 2 }, svg); });
        txt(svg, x0 + ww / 2, sT + sH + 13, String(r.n), { size: fs(9.5), fill: c.ink2 });
      });
      // histogram
      var tot = 0, mean = 0, m2 = 0;
      hist.forEach(function (h, n) { tot += h; mean += h * n; m2 += h * n * n; });
      mean /= tot; var vr = m2 / tot - mean * mean;
      var tv = src === 0 ? m : src === 1 ? m + m * m : N1() * eta * (1 - eta);
      var nmax = Math.max(4, Math.min(30, Math.ceil(m + 4 * Math.sqrt(tv) + 1)));
      while (nmax > hist.length + 2 && theory(nmax) < 1e-4) nmax--;
      var pmax = 0;
      for (var n = 0; n <= nmax; n++) pmax = Math.max(pmax, theory(n), (hist[n] || 0) / tot);
      var L = 46, R = W - 14, T = sT + sH + 40, B = 330 - 40;
      var ytop = Math.min(1, Math.ceil(pmax * 10 + 0.5) / 10);
      var step = nmax > 20 ? 5 : nmax > 10 ? 2 : 1;
      var F = frame(svg, c, fs, { L: L, R: R, T: T, B: B, x0: -0.5, x1: nmax + 0.5, y0: 0, y1: ytop, xt: ticks(0, nmax, step, function (v) { return String(v); }), yt: ticks(0, ytop, ytop > 0.5 ? 0.25 : 0.1, function (v) { return v.toFixed(2); }), grid: false, xl: 'photons counted in a window' });
      txt(svg, 14, (T + B) / 2, 'probability', { size: fs(10), fill: c.ink2, rotate: -90 });
      var bw = (F.X(1) - F.X(0)) * 0.72, col = [BLUE, AMBER, GREEN][src];
      for (var k = 0; k <= nmax; k++) {
        var ps = (hist[k] || 0) / tot, pt = theory(k), x = F.X(k);
        el('rect', { x: x - bw / 2, y: F.Y(ps), width: bw, height: Math.max(0, B - F.Y(ps)), fill: col, opacity: 0.55 }, svg);
        if (pt > 1e-5) el('rect', { x: x - bw / 2, y: F.Y(pt), width: bw, height: Math.max(0, B - F.Y(pt)), fill: 'none', stroke: c.ink, 'stroke-width': 1.3 }, svg);
      }
      var tq = src === 0 ? 0 : src === 1 ? m : -eta;
      var names = ['Poisson', 'Bose–Einstein (thermal)', 'binomial: ' + N1() + ' photons per window, each detected with probability ' + Math.round(eta * 100) + '%'];
      out.innerHTML = 'Mean <strong>' + sig(mean, 3) + '</strong>, variance <strong>' + sig(vr, 3) + '</strong>, Mandel Q <strong>' + (mean > 0 ? sig((vr - mean) / mean, 2) : '–') + '</strong> (theory ' + sig(tq, 2) + ') from ' + NW + ' windows. Theory: ' + names[src] + '.' +
        NOTE + (src === 0 ? 'Laser photons are independent: variance equals mean, Q = 0. Loss leaves the light Poissonian.' :
          src === 1 ? 'Thermal light flickers (the shading of each window shows its intensity), so photons bunch: variance n̄ + n̄², Q = n̄. Empty windows are always the most likely. Loss lowers n̄ but the light stays thermal.' :
          'A single-photon source gives exactly one photon per time slot, evenly spaced. At 100 % efficiency every window has the same count: variance 0, Q = −1. Loss deletes photons at random and pushes Q towards 0 (Q = −η).') + (src === 2 && Math.abs(nbar - N1()) > 0.01 ? ' The mean is rounded to ' + N1() + ' photons per window.' : '') + '</span>';
    }
    simulate();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure 4. Hanbury Brown–Twiss correlator
     ----------------------------------------------------------------------- */
  FIG['fig-qp-hbt'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var src = 1, jit = 0, bg = 0, NB = 80, TMAX = 10, counts = [], ticksN = 0, running = false, timer = null, RATE = 6;
    function resetH() { counts = []; for (var k = 0; k < NB; k++) counts.push(0); ticksN = 0; }
    resetH();
    choices(container, ['Laser', 'Thermal light (narrow line)', 'Single emitter'], 1, function (i) { src = i; resetH(); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'qp-hbt-j', label: 'Detector timing jitter (ns)', min: 0, max: 2, step: 0.1, value: 0, onChange: function (v) { jit = v; resetH(); draw(); } });
    FIG.slider(ctr, { id: 'qp-hbt-b', label: 'Background clicks (% of all clicks)', min: 0, max: 60, step: 5, value: 0, onChange: function (v) { bg = v / 100; resetH(); draw(); } });
    var row = div('', container); row.style.cssText = ROW_CSS;
    var bRun = btn('▶ Run', row);
    bRun.addEventListener('click', function () { running ? stop() : start(); });
    btn('Reset', row).addEventListener('click', function () { stop(); resetH(); draw(); });
    var svgWrap = div('', container); svgWrap.style.marginTop = '0.5rem';
    var out = div('', container); out.style.cssText = READ_CSS;

    function ideal(t) { var a = Math.abs(t); return src === 0 ? 1 : src === 1 ? 1 + Math.exp(-2 * a) : 1 - Math.exp(-a); }
    function measured(t) {
      var g;
      if (jit < 0.05) g = ideal(t);
      else {
        var s = 0, w = 0;
        for (var u = -4; u <= 4; u += 0.1) { var k = Math.exp(-u * u / 2); s += k * ideal(t + u * jit); w += k; }
        g = s / w;
      }
      var rho = 1 - bg;
      return 1 + rho * rho * (g - 1);
    }
    function binT(k) { return -TMAX + (k + 0.5) * 2 * TMAX / NB; }
    function addTick(n) {
      for (var j = 0; j < n; j++) { ticksN++; for (var k = 0; k < NB; k++) counts[k] += poisson(RATE * measured(binT(k))); }
    }
    function start() { running = true; bRun.textContent = '❚❚ Pause'; timer = setInterval(function () { addTick(1); draw(); if (ticksN >= 600) stop(); }, 60); }
    function stop() { running = false; bRun.textContent = '▶ Run'; clearInterval(timer); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 330, 'Histogram of delays between clicks on two detectors'), W = A.W, svg = A.svg, fs = A.fs;
      // schematic
      var y0 = 30, x0 = Math.max(16, W / 2 - 150), col = [BLUE, AMBER, GREEN][src];
      el('circle', { cx: x0 + 14, cy: y0, r: 11, fill: col, opacity: 0.8 }, svg);
      txt(svg, x0 + 14, y0 + 26, ['laser', 'lamp', 'atom'][src], { size: fs(9), fill: c.muted });
      el('line', { x1: x0 + 26, y1: y0, x2: x0 + 120, y2: y0, stroke: RED, 'stroke-width': 2, opacity: 0.5 }, svg);
      el('line', { x1: x0 + 108, y1: y0 + 12, x2: x0 + 132, y2: y0 - 12, stroke: TEAL, 'stroke-width': 5, opacity: 0.55 }, svg);
      el('line', { x1: x0 + 120, y1: y0, x2: x0 + 196, y2: y0, stroke: RED, 'stroke-width': 2, opacity: 0.4 }, svg);
      el('line', { x1: x0 + 120, y1: y0, x2: x0 + 120, y2: y0 + 26, stroke: RED, 'stroke-width': 2, opacity: 0.4 }, svg);
      el('rect', { x: x0 + 196, y: y0 - 10, width: 26, height: 20, rx: 4, fill: '#e0a96d' }, svg);
      txt(svg, x0 + 209, y0 + 4, 'D1', { size: fs(8.5), weight: 700, fill: '#3b2a12' });
      el('rect', { x: x0 + 107, y: y0 + 26, width: 26, height: 20, rx: 4, fill: '#e0a96d' }, svg);
      txt(svg, x0 + 120, y0 + 40, 'D2', { size: fs(8.5), weight: 700, fill: '#3b2a12' });
      el('rect', { x: x0 + 236, y: y0 + 18, width: 58, height: 24, rx: 4, fill: c.raised, stroke: c.border }, svg);
      txt(svg, x0 + 265, y0 + 34, 'timer τ', { size: fs(9), fill: c.ink2 });
      el('polyline', { points: [x0 + 222, y0, x0 + 265, y0, x0 + 265, y0 + 18].join(' '), fill: 'none', stroke: c.muted, 'stroke-dasharray': '3 3' }, svg);
      el('line', { x1: x0 + 133, y1: y0 + 36, x2: x0 + 236, y2: y0 + 30, stroke: c.muted, 'stroke-dasharray': '3 3' }, svg);
      // histogram
      var L = 46, R = W - 14, T = 92, B = 330 - 42;
      var F = frame(svg, c, fs, { L: L, R: R, T: T, B: B, x0: -TMAX, x1: TMAX, y0: 0, y1: 2.4, xt: ticks(-10, 10, 5, function (v) { return v + ' ns'; }), yt: [[0, '0'], [0.5, '0.5'], [1, '1'], [1.5, '1.5'], [2, '2']], xl: 'delay τ between a click on D1 and a click on D2' });
      txt(svg, 14, (T + B) / 2, 'g⁽²⁾(τ)', { size: fs(10), fill: c.ink2, rotate: -90 });
      el('line', { x1: L, y1: F.Y(0.5), x2: R, y2: F.Y(0.5), stroke: c.warn, 'stroke-dasharray': '2 4', 'stroke-width': 1 }, svg);
      txt(svg, R - 4, F.Y(0.5) - 4, W < 500 ? 'benchmark ½' : 'single-photon benchmark ½', { anchor: 'end', size: fs(8.5), fill: c.warn });
      var bw = (R - L) / NB;
      if (ticksN) counts.forEach(function (n, k) {
        var g = n / (RATE * ticksN), x = F.X(binT(k));
        el('rect', { x: x - bw / 2 + 0.5, y: F.Y(Math.min(2.4, g)), width: Math.max(1, bw - 1), height: Math.max(0, B - F.Y(Math.min(2.4, g))), fill: col, opacity: 0.45 }, svg);
      });
      var pi = [], pm = [];
      for (var t = -TMAX; t <= TMAX + 1e-9; t += 0.1) { pi.push([F.X(t), F.Y(ideal(t))]); pm.push([F.X(t), F.Y(measured(t))]); }
      line(svg, pi, c.faint, 1.5, { 'stroke-dasharray': '5 4' });
      line(svg, pm, c.ink, 2);
      var g0t = measured(0), g0m = null;
      if (ticksN) { var cc = counts[NB / 2 - 1] + counts[NB / 2]; g0m = cc / (2 * RATE * ticksN); }
      var err = ticksN ? Math.sqrt(Math.max(1, counts[NB / 2 - 1] + counts[NB / 2])) / (2 * RATE * ticksN) : 0;
      var verdict = g0t < 0.5 ? 'below ½: the light is dominated by single photons' : g0t < 0.999 ? 'below 1 (antibunched, so non-classical) but above ½' : g0t > 1.001 ? 'above 1: bunched' : 'equal to 1: independent photons';
      out.innerHTML = (ticksN ? 'Measured g⁽²⁾(0) = <strong>' + sig(g0m, 3) + ' ± ' + sig(err, 1) + '</strong> from ' + Math.round(RATE * ticksN) + ' coincidences per bin on average. ' : 'Press Run to build up the histogram. ') + 'Expected <strong>' + sig(g0t, 3) + '</strong>: ' + verdict + '.' +
        NOTE + 'Dashed: the ideal g⁽²⁾(τ) (coherence time or emitter lifetime 1 ns). Solid: what the instrument should show with the chosen jitter and background. Background adds independent clicks and pulls g⁽²⁾ towards 1 as 1 + ρ²(g⁽²⁾ − 1); jitter smears the peak or dip over a wider range of delays.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure 5. Stellar intensity interferometer
     ----------------------------------------------------------------------- */
  FIG['fig-qp-stellar'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var LAM = 443e-9, MAS = Math.PI / 180 / 3600 / 1000, DMAX = 200;
    var stars = [['Sirius', 5.9], ['Vega', 3.2], ['Mystery star', 0]], si = 0, mystery = 1.5 + Math.random() * 5, reveal = false, d = 10, pts = [];
    function theta() { return si === 2 ? mystery : stars[si][1]; }
    function J1(x) { var n = 60, s = 0, h = Math.PI / n; for (var i = 0; i <= n; i++) { var t = i * h, f = Math.cos(t - x * Math.sin(t)); s += (i === 0 || i === n) ? f : (i % 2 ? 4 * f : 2 * f); } return s * h / 3 / Math.PI; }
    function corr(dd) { var x = Math.PI * theta() * MAS * dd / LAM; if (x < 1e-6) return 1; var v = 2 * J1(x) / x; return v * v; }
    choices(container, stars.map(function (s) { return s[0]; }), 0, function (i) { si = i; pts = []; reveal = false; if (i === 2) mystery = 1.5 + Math.random() * 5; draw(); });
    var ctr = div('fig-controls', container);
    var sl = FIG.slider(ctr, { id: 'qp-st-d', label: 'Distance between the telescopes (m)', min: 0, max: DMAX, step: 1, value: d, onChange: function (v) { d = v; draw(); } });
    var row = div('', container); row.style.cssText = ROW_CSS;
    btn('Measure at this baseline', row).addEventListener('click', function () { pts.push([d, corr(d) + 0.035 * gauss()]); draw(); });
    btn('Clear measurements', row).addEventListener('click', function () { pts = []; draw(); });
    var bRev = btn('Reveal the answer', row);
    bRev.addEventListener('click', function () { reveal = true; draw(); });
    var svgWrap = div('', container); svgWrap.style.marginTop = '0.5rem';
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      bRev.style.display = si === 2 ? '' : 'none';
      var c = C(), A = newSVG(svgWrap, container, 320, 'Correlation of intensity fluctuations against telescope separation'), W = A.W, svg = A.svg, fs = A.fs;
      // telescopes on a track
      var tL = 40, tR = W - 40, ty = 52, sx = function (v) { return tL + (tR - tL) * v / DMAX; };
      el('line', { x1: tL, y1: ty, x2: tR, y2: ty, stroke: c.border, 'stroke-width': 4, 'stroke-linecap': 'round' }, svg);
      txt(svg, W / 2, 14, '★ ' + stars[si][0], { size: fs(10), weight: 600, fill: c.ink2 });
      [0, d].forEach(function (v) {
        var x = sx(v);
        el('path', { d: 'M' + (x - 13) + ' ' + (ty - 22) + ' Q' + x + ' ' + (ty - 4) + ' ' + (x + 13) + ' ' + (ty - 22), fill: 'none', stroke: TEAL, 'stroke-width': 3 }, svg);
        el('line', { x1: x, y1: ty - 12, x2: x, y2: ty, stroke: TEAL, 'stroke-width': 2 }, svg);
      });
      txt(svg, sx(d / 2), ty + 16, d + ' m', { size: fs(9.5), fill: c.muted });
      var L = 46, R = W - 14, T = 88, B = 320 - 42;
      var F = frame(svg, c, fs, { L: L, R: R, T: T, B: B, x0: 0, x1: DMAX, y0: -0.1, y1: 1.1, xt: ticks(0, DMAX, 50, function (v) { return v + ' m'; }), yt: [[0, '0'], [0.5, '0.5'], [1, '1']], xl: 'baseline (distance between telescopes)' });
      txt(svg, 14, (T + B) / 2, 'correlation', { size: fs(10), fill: c.ink2, rotate: -90 });
      var show = si !== 2 || reveal;
      if (show) { var p = []; for (var b = 0; b <= DMAX; b += 1) p.push([F.X(b), F.Y(corr(b))]); line(svg, p, AMBER, 2.5); }
      el('line', { x1: F.X(d), y1: T, x2: F.X(d), y2: B, stroke: TEAL, 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }, svg);
      pts.forEach(function (q) { el('circle', { cx: F.X(q[0]), cy: F.Y(Math.max(-0.1, Math.min(1.1, q[1]))), r: 4.5, fill: BLUE, stroke: c.surface, 'stroke-width': 1.2 }, svg); });
      var d0 = 1.22 * LAM / (theta() * MAS);
      var msg = show ? 'Angular diameter <strong>' + sig(theta(), 2) + ' milliarcseconds</strong>: the correlation first falls to zero at a baseline of <strong>' + Math.round(d0) + ' m</strong> (d₀ = 1.22 λ/θ at λ = 443 nm). At ' + d + ' m the correlation is ' + sig(corr(d), 2) + ' of its value at zero separation.' :
        'This star’s size is hidden. Take measurements at several baselines (' + pts.length + ' so far), find where the correlation first reaches zero, and use θ = 1.22 λ/d₀ with λ = 443 nm. Then reveal the answer.';
      out.innerHTML = msg + NOTE + 'When the telescopes are close, they see the same flicker in the starlight and the correlation is full. Further apart, they see different patches of the star’s “speckle” and the correlation fades. The smaller the star, the larger the patch and the longer the baseline needed. Sizes are approximate values from intensity interferometry.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure 6. Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-qp4'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'For an ideal laser, the photon counts per window follow…', options: ['a Bose–Einstein distribution', 'a Poisson distribution, with variance equal to the mean', 'exactly the same number every time', 'a uniform distribution'], answer: 1, explanation: 'Independent random arrivals give Poisson statistics: the root of shot noise.' },
      { question: 'Thermal light with a mean of 1 photon per window has variance…', options: ['0', '1', '2', '0.5'], answer: 2, explanation: 'Variance = n̄ + n̄² = 2: Einstein’s particle term plus wave term.' },
      { question: 'Which value of the Mandel Q parameter shows non-classical light?', options: ['Q > 0', 'Q = 0', 'Q < 0', 'Q = 1'], answer: 2, explanation: 'Q < 0 means counts more regular than random: sub-Poissonian light.' },
      { question: 'What is g⁽²⁾(0) for thermal light (within its coherence time)?', options: ['0', '1', '2', '∞'], answer: 2, explanation: 'Thermal photons are bunched: g⁽²⁾(0) = 2.' },
      { question: 'Why is g⁽²⁾(0) < 1 proof that light is quantum?', options: ['Because lasers always give 1', 'Because any classical intensity obeys ⟨I²⟩ ≥ ⟨I⟩², so classically g⁽²⁾(0) ≥ 1', 'Because detectors cannot see it', 'Because only stars produce it'], answer: 1, explanation: 'No fluctuating classical wave can give fewer coincidences than independent photons.' },
      { question: 'Why does a Hanbury Brown–Twiss setup use a beam splitter and two detectors?', options: ['To double the light', 'Because one detector is blind for a short time after each click', 'To measure the colour', 'To cancel background'], answer: 1, explanation: 'Detector dead time hides photons that arrive close together; two detectors avoid this.' },
      { question: 'A single-photon source is detected with only 10 % efficiency. Its g⁽²⁾(0)…', options: ['rises to 1', 'stays close to 0', 'becomes 2', 'cannot be measured'], answer: 1, explanation: 'Random loss leaves g⁽²⁾ unchanged, though Q becomes only about −0.1.' },
      { question: 'Who explained the Hanbury Brown–Twiss correlations in terms of photons in 1956?', options: ['Roy Glauber', 'Edward Purcell', 'Paul Dirac', 'Albert Einstein'], answer: 1, explanation: 'Purcell showed that bunching follows from photons being bosons.' },
      { question: 'In the 2007 helium experiment, fermionic helium-3 atoms showed…', options: ['bunching', 'antibunching', 'no correlation', 'laser-like statistics'], answer: 1, explanation: 'Identical fermions antibunch: the exclusion principle in action.' },
      { question: 'Why could Hanbury Brown measure stars despite atmospheric turbulence?', options: ['He used radio waves only', 'Intensity correlations need timing to nanoseconds, not optical phase to a fraction of a wavelength', 'The atmosphere is calm in Australia', 'He used lasers'], answer: 1, explanation: 'Turbulence scrambles phase, but barely affects intensity fluctuations.' }
    ]);
  };
})();
