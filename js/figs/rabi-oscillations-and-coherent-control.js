/* ==========================================================================
   RNLearn — Lasers and Light–Matter Interaction | Rabi Oscillations and Coherent Control, Part 9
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
    var last = 0;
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

  /* Physics helpers */
  var KB = 1.380649e-23, EV = 1.602176634e-19, YEAR = 365.25 * 86400;
  function erfc(x) {
    var z = Math.abs(x), t = 1 / (1 + 0.5 * z);
    var r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
    return x >= 0 ? r : 2 - r;
  }
  function Qf(z) { return 0.5 * erfc(z / Math.SQRT2); }
  function sup(n) { var m = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' }; return String(n).split('').map(function (ch) { return m[ch] || ch; }).join(''); }
  function sci(v, d) {
    if (v === 0) return '0';
    var e = Math.floor(Math.log10(Math.abs(v))), m = v / Math.pow(10, e);
    if (Math.abs(e) < 3) return sig2(v);
    return m.toFixed(d === undefined ? 1 : d - 1) + ' × 10' + sup(e);
  }
  function oneIn(p) {
    if (p >= 0.5) return 'about 1 in 2 or worse';
    if (p < 1e-15) return 'less than 1 in 10' + sup(15);
    var n = 1 / p;
    if (n < 1e4) return '1 in ' + Math.round(n).toLocaleString('en-GB');
    return '1 in ' + sci(n, 2);
  }
  function sig2(v) { return Number(Number(v).toPrecision(2)).toLocaleString('en-GB', { maximumFractionDigits: 3 }); }
  function duration(s) {
    if (!isFinite(s) || s > 1e30) return 'longer than the age of the universe';
    var a = Math.abs(s);
    if (a < 1e-6) return sci(s * 1e9, 2) + ' ns';
    if (a < 1e-3) return sig2(s * 1e6) + ' µs';
    if (a < 1) return sig2(s * 1e3) + ' ms';
    if (a < 120) return sig2(s) + ' s';
    if (a < 7200) return sig2(s / 60) + ' minutes';
    if (a < 2 * 86400) return sig2(s / 3600) + ' hours';
    if (a < YEAR) return sig2(s / 86400) + ' days';
    if (a < 1e3 * YEAR) return sig2(s / YEAR) + ' years';
    if (a > 4.35e17) return sci(s / YEAR, 2) + ' years (longer than the age of the universe)';
    return sci(s / YEAR, 2) + ' years';
  }

  /* shared plotting helpers (Parts 3 onwards) */
  function axes(svg, c, fs, o) {
    // o: L,R,T,B, x0,x1,y0,y1, xt:[[v,label]], yt:[[v,label]], xl, yl
    function X(v) { return o.L + (v - o.x0) / (o.x1 - o.x0) * (o.R - o.L); }
    function Y(v) { return o.B - (v - o.y0) / (o.y1 - o.y0) * (o.B - o.T); }
    (o.yt || []).forEach(function (t) {
      el('line', { x1: o.L, y1: Y(t[0]), x2: o.R, y2: Y(t[0]), stroke: c.border, 'stroke-dasharray': '3 3' }, svg);
      txt(svg, o.L - 6, Y(t[0]) + 4, t[1], { anchor: 'end', size: fs(9.5), fill: c.muted });
    });
    (o.xt || []).forEach(function (t) {
      el('line', { x1: X(t[0]), y1: o.B, x2: X(t[0]), y2: o.B + 4, stroke: c.muted }, svg);
      txt(svg, X(t[0]), o.B + 15, t[1], { size: fs(9.5), fill: c.muted });
    });
    el('line', { x1: o.L, y1: o.B, x2: o.R, y2: o.B, stroke: c.muted }, svg);
    el('line', { x1: o.L, y1: o.T, x2: o.L, y2: o.B, stroke: c.muted }, svg);
    if (o.xl) txt(svg, (o.L + o.R) / 2, o.B + 32, o.xl, { size: fs(10), fill: c.ink2 });
    if (o.yl) {
      var yx = Math.max(11, o.L - 38);
      var t = el('text', { x: yx, y: (o.T + o.B) / 2, 'text-anchor': 'middle', 'font-size': fs(10), fill: c.ink2, 'font-family': FIG.getCSSVar('--font-sans'), transform: 'rotate(-90 ' + yx + ' ' + ((o.T + o.B) / 2) + ')' }, svg);
      t.textContent = o.yl;
    }
    return { X: X, Y: Y };
  }
  function poly(svg, pts, X, Y, attrs) {
    var a = { points: pts.map(function (p) { return X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1); }).join(' '), fill: 'none' };
    for (var k in attrs) a[k] = attrs[k];
    return el('polyline', a, svg);
  }

  function arrow(svg, x1, y1, x2, y2, col, w, head) {
    w = w || 1.6; head = head || 7;
    el('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, 'stroke-width': w }, svg);
    var a = Math.atan2(y2 - y1, x2 - x1), h = head;
    el('polygon', { points: [x2, y2, x2 - h * Math.cos(a - 0.4), y2 - h * Math.sin(a - 0.4), x2 - h * Math.cos(a + 0.4), y2 - h * Math.sin(a + 0.4)].map(function (v) { return v.toFixed(1); }).join(','), fill: col }, svg);
  }
  function deg(r) { return r * 180 / Math.PI; }
  function rad(d) { return d * Math.PI / 180; }
  function fmt(v, d) { return Number(v).toFixed(d === undefined ? 2 : d); }
  var RED = '#dc2626', BLUE = '#2563eb', GREEN = '#16a34a', AMBER = '#d97706', TEAL = '#0e7490', PURPLE = '#7c3aed';
  function pts(svg, P, attrs) {
    var a = { points: P.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: 'none' };
    for (var k in attrs) a[k] = attrs[k];
    return el('polyline', a, svg);
  }
  function setVal(container, id, text) { var i = container.querySelector('#' + id); if (i) i.parentNode.querySelector('.fig-control-value').textContent = text; }
  function setR(container, id, v) { var i = container.querySelector('#' + id); if (i) i.value = v; }
  function clipG(svg, x, y, w, h) {
    var cid = 'mc' + Math.round(Math.random() * 1e9);
    el('rect', { x: x, y: y, width: w, height: h }, el('clipPath', { id: cid }, el('defs', {}, svg)));
    return el('g', { 'clip-path': 'url(#' + cid + ')' }, svg);
  }
  function p2(x) { return Math.abs(x) >= 100 ? String(Math.round(x)) : String(Number(Number(x).toPrecision(2))); }
  function p3(x) { return Math.abs(x) >= 1000 ? String(Math.round(x)) : String(Number(Number(x).toPrecision(3))); }
  function num(x, d) { var s = Number(x).toFixed(d === undefined ? 2 : d); return s.replace('-', '−'); }
  function rng(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function gauss(r) { var u = Math.max(1e-12, r()), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function buttons(container, names, onPick) {
    var row = div('', container); row.style.cssText = ROW_CSS;
    var bs = names.map(function (q, i) { var b = btn(q, row); b.addEventListener('click', function () { onPick(i); }); return b; });
    return function (k) { bs.forEach(function (b, i) { b.classList.toggle('active', i === k); }); };
  }
  function readout(container) { var o = div('', container); o.style.cssText = READ_CSS; return o; }
  function niceTicks(a, b, n) {
    var span = b - a, step = Math.pow(10, Math.floor(Math.log10(span / (n || 5)))), err = span / (n || 5) / step;
    step *= err >= 7.5 ? 10 : err >= 3.5 ? 5 : err >= 1.5 ? 2 : 1;
    var t = [], v = Math.ceil(a / step - 1e-9) * step;
    for (; v <= b + 1e-9 * span; v += step) { var vv = Math.abs(v) < step * 1e-6 ? 0 : v; t.push([vv, String(Number(vv.toPrecision(6))).replace('-', '−')]); }
    return t;
  }
  // a standard x–y plot of functions; o: {L,R,T,B,x0,x1,y0,y1,xl,yl} → axes with nice ticks and a zero line
  function plotAxes(svg, c, fs, o) {
    o.xt = o.xt || niceTicks(o.x0, o.x1, o.nx || 6); o.yt = o.yt || niceTicks(o.y0, o.y1, o.ny || 5);
    var ax = axes(svg, c, fs, o);
    if (o.y0 < 0 && o.y1 > 0) el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.muted, 'stroke-width': 1 }, svg);
    if (o.x0 < 0 && o.x1 > 0) el('line', { x1: ax.X(0), y1: o.T, x2: ax.X(0), y2: o.B, stroke: c.muted, 'stroke-width': 1 }, svg);
    return ax;
  }
  function fplot(svg, ax, o, f, attrs, n) {
    var P = [], N = n || 400, seg = [];
    for (var k = 0; k <= N; k++) {
      var x = o.x0 + (o.x1 - o.x0) * k / N, y = f(x);
      if (!isFinite(y) || y > o.y1 + 10 * (o.y1 - o.y0) || y < o.y0 - 10 * (o.y1 - o.y0)) { if (P.length > 1) seg.push(P); P = []; continue; }
      P.push([x, Math.max(o.y0 - (o.y1 - o.y0), Math.min(o.y1 + (o.y1 - o.y0), y))]);
    }
    if (P.length > 1) seg.push(P);
    var g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
    seg.forEach(function (S) { poly(g, S, ax.X, ax.Y, attrs); });
    return g;
  }
  function legend(svg, items, x, y, fs, c) {
    var lx = x, tw = 0;
    items.forEach(function (q) { tw += 30 + q[1].length * fs(9) * 0.52; });
    el('rect', { x: x - 4, y: y - fs(9) - 3, width: tw - 6, height: fs(9) + 8, rx: 3, fill: c.surface, 'fill-opacity': 0.85 }, svg);
    items.forEach(function (q) { el('line', { x1: lx, y1: y - 4, x2: lx + 16, y2: y - 4, stroke: q[0], 'stroke-width': 2.5, 'stroke-dasharray': q[2] || '' }, svg); txt(svg, lx + 20, y, q[1], { anchor: 'start', size: fs(9), fill: c.ink2 }); lx += 30 + q[1].length * fs(9) * 0.52; });
  }
  /* Lasers and Light–Matter shared helpers */
  function vleg(svg, items, x, y, fs, col) { items.forEach(function (q, i) { var yy = y + i * 16; el('line', { x1: x, y1: yy, x2: x + 18, y2: yy, stroke: q[0], 'stroke-width': 2.4, 'stroke-dasharray': q[2] || 'none' }, svg); txt(svg, x + 24, yy + 4, q[1], { size: fs(9), fill: col, anchor: 'start' }); }); }
  function wide(o, W, pw, l) { if (W > 700) { pw = pw || 640; o.L = (W - pw) / 2 + (l || 50); o.R = o.L + pw - (l || 50) - 14; } return o; }
  function pct(x, d) { return (100 * x).toFixed(d === undefined ? 1 : d) + '%'; }
  function npdf(x, m, s) { return Math.exp(-0.5 * (x - m) * (x - m) / (s * s)) / (s * Math.sqrt(2 * Math.PI)); }
  function fsub(s) { return String(s).replace(/(\D)(\d+)/g, function (m, a, d) { return a + d.split('').map(function (x) { return '₀₁₂₃₄₅₆₇₈₉'[+x]; }).join(''); }); }
  function polyline(svg, pts, attrs) { var a = attrs || {}; a.points = pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '); a.fill = a.fill || 'none'; return el('polyline', a, svg); }
  function rk4(f, y, T, dt) { var out = [[0, y.slice()]], t = 0; while (t < T - 1e-12) { var k1 = f(t, y), k2 = f(t + dt / 2, y.map(function (v, i) { return v + dt / 2 * k1[i]; })), k3 = f(t + dt / 2, y.map(function (v, i) { return v + dt / 2 * k2[i]; })), k4 = f(t + dt, y.map(function (v, i) { return v + dt * k3[i]; })); y = y.map(function (v, i) { return v + dt / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]); }); t += dt; out.push([t, y.slice()]); } return out; }
  function lor(x, x0, g) { return (g / 2) * (g / 2) / ((x - x0) * (x - x0) + (g / 2) * (g / 2)); }
  function gaus(x, x0, w) { return Math.exp(-4 * Math.LN2 * (x - x0) * (x - x0) / (w * w)); }
  var HPL = 6.62607015e-34, CL = 2.99792458e8, KB = 1.380649e-23;

  /* Series map */
  var SER_PART = 9;
  var SER_SLUGS = ['einstein-coefficients-and-stimulated-emission', 'spectral-line-shapes-and-broadening', 'population-inversion-and-optical-gain', 'optical-resonators-and-cavity-modes', 'laser-threshold-and-dynamics', 'gaussian-beams-and-transverse-modes', 'q-switching-and-mode-locking', 'semiconductor-lasers', 'rabi-oscillations-and-coherent-control', 'laser-cooling-and-optical-clocks'];
  var SER_PARTS = [
    ['Einstein Coefficients and Stimulated Emission', 'Absorption, spontaneous and stimulated emission, Einstein’s A and B coefficients and blackbody balance.'],
    ['Spectral Line Shapes and Broadening', 'Natural, Doppler and collisional broadening, Lorentzian and Gaussian profiles and cross sections.'],
    ['Population Inversion and Optical Gain', 'Rate equations, two-, three- and four-level systems, gain coefficients and saturation.'],
    ['Optical Resonators and Cavity Modes', 'Fabry–Perot cavities, longitudinal modes, finesse, Q factor, photon lifetime and stability.'],
    ['Laser Threshold and Dynamics', 'The threshold condition, output power, slope efficiency, relaxation oscillations and spiking.'],
    ['Gaussian Beams and Transverse Modes', 'Beam waist, Rayleigh range, divergence, focusing, Hermite–Gaussian modes and M².'],
    ['Q-Switching and Mode-Locking', 'Storing energy for giant pulses, and phase-locking many modes into ultrashort pulses.'],
    ['Semiconductor Lasers', 'Bands and junctions, gain in quantum wells, threshold current, edge emitters and VCSELs.'],
    ['Rabi Oscillations and Coherent Control', 'Two-level atoms driven by light, the Bloch sphere, π pulses, dephasing and spin echoes.'],
    ['Laser Cooling and Optical Clocks', 'Radiation pressure, Doppler cooling, optical molasses, traps and the most precise clocks.']
  ];
  var SER_SHORT = ['Einstein', 'Lines', 'Gain', 'Cavities', 'Threshold', 'Beams', 'Pulses', 'Diodes', 'Rabi', 'Cooling'];
  var SER_GROUPS = [[0, '#b45309', 'Amber: light meets atoms (Parts 1–3).'], [3, '#2563eb', 'Blue: building a laser (4–8).'], [8, '#7c3aed', 'Purple: controlling atoms with light (9–10).']];
  FIG['fig-lz-map'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var CUR = SER_PART, sel = CUR, N = SER_PARTS.length;
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    function grp(i) { var g = 0; for (var k = 0; k < SER_GROUPS.length; k++) if (i >= SER_GROUPS[k][0]) g = k; return SER_GROUPS[g]; }
    function draw() {
      var c = C(), w0 = svgWrap.clientWidth || container.clientWidth || 700, per = w0 < 520 ? 4 : w0 < 900 ? Math.min(N, 6) : N, rows = Math.ceil(N / per);
      var A = newSVG(svgWrap, container, rows * 74 + 14, 'Map of the parts of the series'), W = A.W, svg = A.svg, fs = A.fs;
      for (var i = 0; i < N; i++) {
        var rr = Math.floor(i / per), kk = i % per, cx = 26 + (W - 52) * (kk + 0.5) / per, cy = 32 + rr * 74, col = grp(i)[1];
        if (kk > 0) el('line', { x1: 26 + (W - 52) * (kk - 0.5) / per + 13, y1: cy, x2: cx - 13, y2: cy, stroke: c.border, 'stroke-width': 2 }, svg);
        var g = el('g', { tabindex: 0, role: 'button', 'aria-label': 'Part ' + (i + 1) + ': ' + SER_PARTS[i][0], style: 'cursor:pointer' }, svg);
        el('circle', { cx: cx, cy: cy, r: i + 1 === sel ? 14 : 11, fill: i + 1 === CUR ? col : c.surface, stroke: col, 'stroke-width': i + 1 === sel ? 3 : 2 }, g);
        txt(g, cx, cy + 4, String(i + 1), { size: fs(10), weight: 700, fill: i + 1 === CUR ? '#fff' : col });
        txt(g, cx, cy + 30, SER_SHORT[i], { size: fs(9), fill: c.ink2 });
        (function (n) { keyClick(g, function () { sel = n; draw(); }); })(i + 1);
      }
      var link = sel === CUR ? ' <em>(you are here)</em>' : SER_SLUGS[sel - 1] ? ' <a href="' + SER_SLUGS[sel - 1] + '.html">Go to Part ' + sel + ' →</a>' : ' <em>(coming soon)</em>';
      out.innerHTML = '<strong>Part ' + sel + ': ' + SER_PARTS[sel - 1][0] + '.</strong> ' + SER_PARTS[sel - 1][1] + link + NOTE + SER_GROUPS.map(function (q) { return q[2]; }).join(' ') + '</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Timeline */
  var ERAS = [
    { name: 'Magnetic resonance', color: '#b45309' },
    { name: 'Optical coherence', color: '#2563eb' },
    { name: 'Quantum control', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1932', icon: '↗️', era: 0, sec: 7, title: 'Landau–Zener', text: 'Clarence Zener (and independently Lev Landau) calculates transitions when two levels are swept through each other.' },
    { year: '1937', icon: '🔄', era: 0, sec: 3, title: 'Rabi’s formula', text: 'Isidor Rabi calculates how a spin flips back and forth in a rotating magnetic field.' },
    { year: '1946', icon: '🧲', era: 0, sec: 4, title: 'Nuclear induction', text: 'Felix Bloch writes equations for the precessing nuclear magnetisation, with relaxation times T₁ and T₂.' },
    { year: '1950', icon: '📣', era: 0, sec: 6, title: 'Spin echoes', text: 'Erwin Hahn discovers that a second pulse makes dephased spins refocus into an echo.' },
    { year: '1957', icon: '🌐', era: 1, sec: 4, title: 'Geometric picture', text: 'Feynman, Vernon and Hellwarth show that any two-level system behaves like a spin on a sphere.' },
    { year: '1964', icon: '💡', era: 1, sec: 6, title: 'Photon echo', text: 'Kurnit, Abella and Hartmann observe the optical analogue of the spin echo in ruby.' },
    { year: '1975', icon: '📘', era: 1, sec: 8, title: 'Optical resonance', text: 'Les Allen and Joseph Eberly publish their text on optical resonance and two-level atoms.' }
  ];
  FIG['fig-lz9-timeline'] = function (figEl) {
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
      var rows = W < 560 ? 3 : W < 860 ? 2 : 1, per = Math.ceil(EVENTS.length / rows), rowH = 118, H = rows * rowH + 6, pad = 40;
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
  };

  function blochRHS(D, W, g1, g2) { return function (t, y) { var u = y[0], v = y[1], w = y[2]; return [-g2 * u - D * v, -g2 * v + D * u + W * w, -g1 * (w + 1) - W * v]; }; }

  /* -----------------------------------------------------------------------
     Figure: Rabi oscillations with detuning and damping
     ----------------------------------------------------------------------- */
  FIG['fig-lz9-rabi'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var W = 1, D = 0, G = 0;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lz9-r-d', label: 'Detuning Δ / Ω', min: -3, max: 3, step: 0.05, value: D, unit: '', onChange: function (x) { D = x; draw(); } });
    FIG.slider(ctr, { id: 'lz9-r-g', label: 'Dephasing rate / Ω', min: 0, max: 1, step: 0.01, value: G, unit: '', onChange: function (x) { G = x; draw(); } });
    var out = readout(container);
    function draw() {
      var T = 8 * Math.PI, sol = rk4(blochRHS(D, 1, G * 0.5, G), [0, 0, -1], T, 0.02);
      var c = C(), A = newSVG(svgWrap, container, 240, 'Excited-state probability against time for a driven two-level atom'), svg = A.svg, fs = A.fs, Wd = A.W;
      var o = wide({ L: 54, R: Wd - 16, T: 14, B: 196, x0: 0, x1: T, y0: 0, y1: 1, xl: 'time (Ωt / 2π)', yl: 'excited probability', xt: [[0, '0'], [2 * Math.PI, '1'], [4 * Math.PI, '2'], [6 * Math.PI, '3'], [8 * Math.PI, '4']], yt: [[0, '0'], [0.5, '0.5'], [1, '1']] }, Wd), ax = plotAxes(svg, c, fs, o);
      var amp = 1 / (1 + D * D);
      fplot(svg, ax, o, function (t) { return amp * Math.pow(Math.sin(Math.sqrt(1 + D * D) * t / 2), 2); }, { stroke: c.faint, 'stroke-width': 1, 'stroke-dasharray': '3 3' }, 400);
      polyline(svg, sol.map(function (p) { return [ax.X(p[0]), ax.Y((p[1][2] + 1) / 2)]; }), { stroke: RED, 'stroke-width': 2.6 });
      out.innerHTML = 'Driven by coherent light on resonance, an atom does not simply settle into a steady population as the rate equations of Part 1 predict: it swings completely to the excited state and back at the <strong>Rabi frequency</strong> Ω, proportional to the field amplitude and transition dipole. Detuning the light by Δ makes the oscillation faster, at √(Ω² + Δ²), and smaller, reaching only Ω²/(Ω² + Δ²) = <strong>' + pct(amp, 0) + '</strong>. Dephasing (collisions, spontaneous emission) damps the oscillation towards a steady state with at most half the atoms excited' + (G > 0.3 ? ': at this rate the motion is overdamped and looks like the rate-equation picture again.' : '.') + ' The dashed curve is Rabi’s undamped formula.' +
        NOTE + 'Optical Bloch equations with T₂ = 1/γ and T₁ = 2T₂ (radiative limit).</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the Bloch sphere
     ----------------------------------------------------------------------- */
  FIG['fig-lz9-bloch'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var area = Math.PI, D = 0;
    var svgWrap = div('', container);
    var act = buttons(container, ['π/2 pulse', 'π pulse', '2π pulse'], function (q) { area = [Math.PI / 2, Math.PI, 2 * Math.PI][q]; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lz9-b-d', label: 'Detuning Δ / Ω', min: -2, max: 2, step: 0.05, value: D, unit: '', onChange: function (x) { D = x; draw(); } });
    var out = readout(container);
    function draw() {
      var sol = rk4(blochRHS(D, 1, 0, 0), [0, 0, -1], area, area / 200), end = sol[sol.length - 1][1];
      var c = C(), A = newSVG(svgWrap, container, 270, 'The Bloch vector moving on a sphere during a pulse'), svg = A.svg, fs = A.fs, W = A.W;
      var cx = W / 2, cy = 135, R = 105, el0 = 0.35, az = -0.6;
      function P(x, y, z) { var xr = x * Math.cos(az) - y * Math.sin(az), yr = x * Math.sin(az) + y * Math.cos(az); return [cx + R * xr, cy - R * (z * Math.cos(el0) + yr * Math.sin(el0)), yr * Math.cos(el0) - z * Math.sin(el0)]; }
      el('circle', { cx: cx, cy: cy, r: R, fill: BLUE, 'fill-opacity': 0.05, stroke: c.border }, svg);
      var eq = []; for (var a = 0; a <= 2 * Math.PI + 0.01; a += 0.05) eq.push(P(Math.cos(a), Math.sin(a), 0));
      polyline(svg, eq.map(function (p) { return [p[0], p[1]]; }), { stroke: c.faint, 'stroke-dasharray': '3 3' });
      [[1, 0, 0, 'u'], [0, 1, 0, 'v'], [0, 0, 1, '|e⟩']].forEach(function (q) { var p0 = P(0, 0, 0), p1 = P(q[0] * 1.15, q[1] * 1.15, q[2] * 1.15); el('line', { x1: p0[0], y1: p0[1], x2: p1[0], y2: p1[1], stroke: c.muted, 'stroke-width': 1 }, svg); txt(svg, p1[0] + 6, p1[1] - 2, q[3], { size: fs(10), fill: c.ink2, anchor: 'start' }); });
      var pg = P(0, 0, -1.15); txt(svg, pg[0] + 6, pg[1] + 10, '|g⟩', { size: fs(10), fill: c.ink2, anchor: 'start' });
      var tr = sol.map(function (s) { return P(s[1][0], s[1][1], s[1][2]); });
      polyline(svg, tr.map(function (p) { return [p[0], p[1]]; }), { stroke: PURPLE, 'stroke-width': 2.6 });
      var p0 = P(0, 0, 0), pe = P(end[0], end[1], end[2]); arrow(svg, p0[0], p0[1], pe[0], pe[1], RED, 2.6, 8);
      var ax2 = P(1, 0, D); var nrm = Math.sqrt(1 + D * D), pa = P(1.25 / nrm, 0, 1.25 * D / nrm); el('line', { x1: p0[0], y1: p0[1], x2: pa[0], y2: pa[1], stroke: AMBER, 'stroke-width': 1.6, 'stroke-dasharray': '5 3' }, svg); txt(svg, pa[0] - 4, pa[1] + 16, 'rotation axis', { size: fs(9), fill: AMBER, anchor: 'start' });
      var pe2 = (end[2] + 1) / 2;
      out.innerHTML = 'Any two-level system can be pictured as an arrow, the <strong>Bloch vector</strong>, on a sphere: the south pole is the ground state, the north pole the excited state, and points on the equator are equal superpositions with different phases. A light pulse rotates the arrow about an axis set by the field (dashed). Its <strong>pulse area</strong>, Ω times the duration, is the rotation angle. ' + (Math.abs(D) < 0.01 ? (area === Math.PI ? 'A π pulse turns ground into excited state completely.' : area < 2 ? 'A π/2 pulse leaves the atom in an equal superposition on the equator.' : 'A 2π pulse returns the atom to the ground state, but with its quantum phase reversed.') : 'Detuning tilts the axis, so the arrow traces a cone and misses the pole.') + ' Final excited probability: <strong>' + pct(pe2, 0) + '</strong>.' +
        NOTE + 'Rotating frame; u and v are the in-phase and quadrature components of the dipole.</span>';
    }
    act(1); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: photon / spin echo
     ----------------------------------------------------------------------- */
  FIG['fig-lz9-echo'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var tau = 4, sig = 1, T2 = 30;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lz9-e-t', label: 'Delay τ before the π pulse', min: 1, max: 8, step: 0.1, value: tau, unit: '', onChange: function (x) { tau = x; draw(); } });
    FIG.slider(ctr, { id: 'lz9-e-s', label: 'Spread of atomic frequencies', min: 0.3, max: 3, step: 0.05, value: sig, unit: '', onChange: function (x) { sig = x; draw(); } });
    FIG.slider(ctr, { id: 'lz9-e-2', label: 'Homogeneous T₂', min: 5, max: 100, step: 1, value: T2, unit: '', onChange: function (x) { T2 = x; draw(); } });
    var out = readout(container);
    function draw() {
      var T = 20, M = 500, r = rng(7), dets = []; for (var k = 0; k < 400; k++) dets.push(sig * gauss(r));
      var pts = [];
      for (var j = 0; j <= M; j++) { var t = T * j / M, re = 0, im = 0; for (k = 0; k < dets.length; k++) { var ph = t < tau ? dets[k] * t : dets[k] * (t - 2 * tau); re += Math.cos(ph); im += Math.sin(ph); } pts.push([t, Math.sqrt(re * re + im * im) / dets.length * Math.exp(-t / T2)]); }
      var c = C(), A = newSVG(svgWrap, container, 240, 'Collective coherence of an ensemble of atoms showing free decay and an echo'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 24, B: 196, x0: 0, x1: T, y0: 0, y1: 1.05, xl: 'time (arb. units)', yl: 'signal', xt: [[0, '0'], [5, '5'], [10, '10'], [15, '15'], [20, '20']], yt: [[0, '0'], [1, '1']] }, W), ax = plotAxes(svg, c, fs, o);
      [[0, 'π/2'], [tau, 'π']].forEach(function (q) { el('rect', { x: ax.X(q[0]) - 3, y: o.T, width: 6, height: o.B - o.T, fill: AMBER, 'fill-opacity': 0.35 }, svg); txt(svg, ax.X(q[0]), o.T - 6, q[1], { size: fs(10), fill: AMBER, weight: 700 }); });
      if (2 * tau <= T) txt(svg, ax.X(2 * tau), o.T - 6, 'echo', { size: fs(10), fill: RED, weight: 700 });
      polyline(svg, pts.map(function (p) { return [ax.X(p[0]), ax.Y(p[1])]; }), { stroke: RED, 'stroke-width': 2.4 });
      fplot(svg, ax, o, function (t) { return Math.exp(-t / T2); }, { stroke: c.faint, 'stroke-dasharray': '4 3' }, 100);
      out.innerHTML = 'A π/2 pulse puts every atom into the same superposition, and together they radiate. But atoms in a real sample have slightly different frequencies, so their phases spread and the signal vanishes within about 1/(spread), the <strong>free induction decay</strong>. A π pulse at time τ flips every phase: atoms that ran ahead are now behind by the same amount, and at 2τ = ' + num(2 * tau, 1) + ' they come back into step, producing an <strong>echo</strong>. The echo undoes inhomogeneous dephasing but not genuine, random dephasing: its height follows exp(−2τ/T₂) (dashed), which is how T₂ is measured. Hahn discovered spin echoes in 1950; photon echoes followed in 1964.' +
        NOTE + '400 atoms with Gaussian-distributed detunings; ideal instantaneous pulses.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: π pulse against adiabatic rapid passage
     ----------------------------------------------------------------------- */
  FIG['fig-lz9-rap'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var chirp = 1, s = 1;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lz9-a-c', label: 'Sweep rate (Landau–Zener)', min: 0.1, max: 4, step: 0.05, value: chirp, unit: '', onChange: function (x) { chirp = x; draw(); } });
    FIG.slider(ctr, { id: 'lz9-a-s', label: 'Actual / intended field strength', min: 0, max: 3, step: 0.01, value: s, unit: '×', onChange: function (x) { s = x; draw(); } });
    var out = readout(container);
    function piP(x) { return Math.pow(Math.sin(Math.PI * x / 2), 2); }
    function lzP(x) { return 1 - Math.exp(-Math.PI * Math.pow(2 * x, 2) / (2 * chirp)); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 240, 'Transfer efficiency against field strength for a resonant pulse and an adiabatic sweep'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 196, x0: 0, x1: 3, y0: 0, y1: 1.05, xl: 'field strength / intended', yl: 'excited after pulse', xt: [[0, '0'], [1, '1'], [2, '2'], [3, '3']], yt: [[0, '0'], [0.5, '0.5'], [1, '1']] }, W), ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, piP, { stroke: BLUE, 'stroke-width': 2.4 }, 300);
      fplot(svg, ax, o, lzP, { stroke: GREEN, 'stroke-width': 2.4 }, 300);
      el('line', { x1: ax.X(s), y1: o.T, x2: ax.X(s), y2: o.B, stroke: AMBER, 'stroke-dasharray': '4 3' }, svg);
      vleg(svg, [[BLUE, 'resonant π pulse'], [GREEN, 'chirped (adiabatic) sweep']], o.R - 170, o.B - 44, fs, c.ink2);
      out.innerHTML = 'A resonant π pulse transfers every atom only if its area is exactly right; a field ' + pct(Math.abs(s - 1), 0) + ' off gives <strong>' + pct(piP(s), 0) + '</strong> transfer. Sweeping the light frequency slowly through resonance instead drags the Bloch vector from pole to pole, <strong>adiabatic rapid passage</strong>. Landau and Zener’s formula gives the chance of following: 1 − exp(−πΩ²/2α) for sweep rate α. Here the sweep gives <strong>' + pct(lzP(s), 0) + '</strong>, and once the field is strong enough the transfer stays complete whatever its exact value. Robust schemes like this, and composite pulses, are essential in NMR, atomic clocks and quantum computing.' +
        NOTE + 'Landau–Zener probability with intended Rabi frequency normalised to 1; resonant pulse of nominal area π.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-lz9'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'On resonance, a coherently driven two-level atom…', options: ['Oscillates fully between ground and excited states', 'Reaches 50% and stays', 'Never gets excited', 'Is ionised'], answer: 0, explanation: 'Rabi oscillation.' },
      { question: 'Detuning makes Rabi oscillations…', options: ['Faster and smaller', 'Slower and larger', 'Unchanged', 'Stop'], answer: 0, explanation: '√(Ω²+Δ²), Ω²/(Ω²+Δ²).' },
      { question: 'The Rabi frequency is proportional to…', options: ['Field amplitude', 'Intensity squared', 'Wavelength', 'Temperature'], answer: 0, explanation: 'Ω = dE/ħ.' },
      { question: 'A π pulse…', options: ['Inverts the atom', 'Does nothing', 'Makes a 50:50 superposition', 'Ionises it'], answer: 0, explanation: 'Rotation by π.' },
      { question: 'A π/2 pulse leaves the Bloch vector…', options: ['On the equator', 'At the north pole', 'At the south pole', 'Outside the sphere'], answer: 0, explanation: 'Equal superposition.' },
      { question: 'The Bloch sphere picture of two-level systems was generalised by…', options: ['Feynman, Vernon and Hellwarth', 'Einstein', 'Maxwell', 'Newton'], answer: 0, explanation: '1957.' },
      { question: 'An echo appears at…', options: ['2τ', 'τ', 'τ/2', '4τ'], answer: 0, explanation: 'Rephasing.' },
      { question: 'Echoes reverse…', options: ['Inhomogeneous dephasing', 'Spontaneous emission', 'All decay', 'Nothing'], answer: 0, explanation: 'Static frequency spread only.' },
      { question: 'Adiabatic rapid passage is robust because…', options: ['Transfer barely depends on exact field strength', 'It needs no light', 'It uses heat', 'It is resonant'], answer: 0, explanation: 'Following the eigenstate.' },
      { question: 'Strong dephasing makes coherent dynamics look like…', options: ['Rate equations', 'Echoes', 'π pulses', 'Lasers'], answer: 0, explanation: 'Overdamped limit.' }
    ]);
  };
})();
