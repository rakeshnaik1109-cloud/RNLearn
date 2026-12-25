/* ==========================================================================
   RNLearn — Lasers and Light–Matter Interaction | Semiconductor Lasers, Part 8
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
  var SER_PART = 8;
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
    { name: 'Junction lasers', color: '#b45309' },
    { name: 'Heterostructures and wells', color: '#2563eb' },
    { name: 'New designs and colours', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1961', icon: '📏', era: 0, sec: 3, title: 'Gain condition', text: 'Maurice Bernard and Georges Duraffourg derive the condition for optical gain in a semiconductor.' },
    { year: '1962', icon: '🔴', era: 0, sec: 4, title: 'Junction lasers', text: 'Robert Hall’s group and others obtain laser action from gallium arsenide p–n junctions; Nick Holonyak makes a visible one.' },
    { year: '1963', icon: '🥪', era: 1, sec: 5, title: 'Heterojunction proposal', text: 'Herbert Kroemer proposes sandwiching the active layer between wider-gap materials; Zhores Alferov makes a similar proposal.' },
    { year: '1970', icon: '🌡️', era: 1, sec: 5, title: 'Room temperature', text: 'Double-heterostructure lasers run continuously at room temperature, at Bell Labs and in Alferov’s group in Leningrad.' },
    { year: '1975', icon: '🕳️', era: 1, sec: 6, title: 'Quantum wells', text: 'Van der Ziel, Dingle and colleagues observe laser action from quantum states in very thin GaAs layers.' },
    { year: '1979', icon: '⬆️', era: 2, sec: 7, title: 'Surface emitter', text: 'Kenichi Iga’s group demonstrates a surface-emitting injection laser, ancestor of the VCSEL.' },
    { year: '1994', icon: '🪜', era: 2, sec: 8, title: 'Quantum cascade', text: 'Jérôme Faist, Federico Capasso and colleagues build a laser from transitions between subbands.' },
    { year: '1996', icon: '🔵', era: 2, sec: 8, title: 'Blue laser diode', text: 'Shuji Nakamura’s team demonstrates InGaN quantum-well laser diodes emitting violet-blue light.' }
  ];
  FIG['fig-lz8-timeline'] = function (figEl) {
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

  /* -----------------------------------------------------------------------
     Figure: gain spectrum against quasi-Fermi level separation
     ----------------------------------------------------------------------- */
  FIG['fig-lz8-gain'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var dF = 70, T = 300;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lz8-g-f', label: 'Quasi-Fermi separation − band gap', min: -60, max: 120, step: 1, value: dF, unit: ' meV', onChange: function (x) { dF = x; draw(); } });
    FIG.slider(ctr, { id: 'lz8-g-t', label: 'Temperature', min: 77, max: 400, step: 1, value: T, unit: ' K', onChange: function (x) { T = x; draw(); } });
    var out = readout(container);
    function draw() {
      var kT = 0.08617 * T, g = function (e) { return e <= 0 ? 0 : Math.sqrt(e / 50) * Math.tanh((dF - e) / (4 * kT)); };
      var mx = -1, em = 0; for (var e = 0.1; e < 200; e += 0.5) { var v = g(e); if (v > mx) { mx = v; em = e; } }
      var c = C(), A = newSVG(svgWrap, container, 250, 'Optical gain and absorption against photon energy above the band gap'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 206, x0: -10, x1: 150, y0: -1.8, y1: Math.max(0.3, mx * 1.35), xl: 'photon energy − band gap (meV)', yl: 'gain (+) / absorption (−)', xt: [[0, '0'], [50, '50'], [100, '100'], [150, '150']], yt: [[0, '0']] }, W), ax = plotAxes(svg, c, fs, o);
      el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.border }, svg);
      var P = [], N = []; for (e = -10; e <= 150; e += 0.5) { var gv = g(e); P.push([ax.X(e), ax.Y(Math.max(0, gv))]); N.push([ax.X(e), ax.Y(Math.min(0, gv))]); }
      el('polygon', { points: [[ax.X(-10), ax.Y(0)]].concat(P, [[ax.X(150), ax.Y(0)]]).map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: GREEN, 'fill-opacity': 0.25 }, svg);
      el('polygon', { points: [[ax.X(-10), ax.Y(0)]].concat(N, [[ax.X(150), ax.Y(0)]]).map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: RED, 'fill-opacity': 0.15 }, svg);
      fplot(svg, ax, o, g, { stroke: c.ink, 'stroke-width': 2 }, 440);
      if (dF > -10) { el('line', { x1: ax.X(dF), y1: o.T, x2: ax.X(dF), y2: o.B, stroke: AMBER, 'stroke-dasharray': '4 3' }, svg); txt(svg, ax.X(dF) + 4, o.T + 12, 'ΔF', { size: fs(10), fill: AMBER, anchor: 'start', weight: 700 }); }
      txt(svg, ax.X(0) + 4, o.B - 6, 'E_g', { size: fs(9), fill: c.muted, anchor: 'start' });
      out.innerHTML = 'Injecting electrons and holes splits the single Fermi level into two <strong>quasi-Fermi levels</strong>, one for each band. Photons are amplified only if their energy lies between the band gap and the separation ΔF of the quasi-Fermi levels, the <strong>Bernard–Duraffourg condition</strong>. ' + (dF > 0 ? 'Here the gain band (green) extends ' + num(dF, 0) + ' meV above the gap and peaks at ' + num(em, 0) + ' meV; higher energies are still absorbed (red).' : 'Here ΔF is below the gap, so the material absorbs at every energy: the injected carriers are below <strong>transparency</strong>.') + ' Raising the current increases ΔF and widens and raises the gain; heating smears the band edges and reduces the peak, one reason diode thresholds rise with temperature.' +
        NOTE + 'Parabolic bands with equal masses; gain ∝ √(E − E_g)·(f_c − f_v), arbitrary units.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: light–current curves and temperature
     ----------------------------------------------------------------------- */
  FIG['fig-lz8-li'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var T = 25, T0 = 60;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lz8-l-t', label: 'Temperature', min: -20, max: 100, step: 1, value: T, unit: ' °C', onChange: function (x) { T = x; draw(); } });
    FIG.slider(ctr, { id: 'lz8-l-0', label: 'Characteristic temperature T₀', min: 30, max: 200, step: 5, value: T0, unit: ' K', onChange: function (x) { T0 = x; draw(); } });
    var out = readout(container);
    var I25 = 15, eta = 0.8, lamE = 1.31;
    function ith(t) { return I25 * Math.exp((t - 25) / T0); }
    function P(i, t) { var th = ith(t), sl = eta * (1 - 0.004 * Math.max(0, t - 25)), p = i < th ? 0.002 * i : 0.002 * th + sl * (i - th) * 1.24 / lamE / 1000 * 1000; return p; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'Optical output power against drive current at several temperatures'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 206, x0: 0, x1: 100, y0: 0, y1: 60, xl: 'current (mA)', yl: 'output (mW)', xt: [[0, '0'], [25, '25'], [50, '50'], [75, '75'], [100, '100']], yt: [[0, '0'], [20, '20'], [40, '40'], [60, '60']] }, W), ax = plotAxes(svg, c, fs, o);
      [0, 25, 50, 75, 100].forEach(function (tt) { fplot(svg, ax, o, function (i) { var v = P(i, tt); return v > 60 ? NaN : v; }, { stroke: c.faint, 'stroke-width': 1 }, 200); });
      fplot(svg, ax, o, function (i) { var v = P(i, T); return v > 60 ? NaN : v; }, { stroke: RED, 'stroke-width': 2.8 }, 300);
      var th = ith(T);
      if (th < 100) { el('circle', { cx: ax.X(th), cy: ax.Y(P(th, T)), r: 5, fill: AMBER, stroke: c.ink }, svg); }
      out.innerHTML = 'Below threshold a diode laser glows weakly like an LED; above it the output rises steeply, here with a slope of about <strong>' + num(eta * (1 - 0.004 * Math.max(0, T - 25)) * 1.24 / lamE, 2) + ' mW per mA</strong>. The threshold current is <strong>' + num(th, 1) + ' mA</strong> at ' + T + ' °C. It grows roughly as exp(T/T₀): with T₀ = ' + T0 + ' K, every ' + num(T0 * Math.LN2, 0) + ' °C doubles it. Long-wavelength InGaAsP lasers have T₀ of 50 to 70 K, because hot carriers escape and recombine non-radiatively; strained quantum wells and quantum dots raise T₀, so lasers in data centres can run without coolers. Grey curves show 0 to 100 °C.' +
        NOTE + 'Illustrative 1.31 µm laser, threshold 15 mA at 25 °C.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: double heterostructure and quantum well
     ----------------------------------------------------------------------- */
  FIG['fig-lz8-qw'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Lw = 8;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lz8-q-l', label: 'Active layer thickness', min: 3, max: 100, step: 1, value: Lw, unit: ' nm', onChange: function (x) { Lw = x; draw(); } });
    var out = readout(container);
    function draw() {
      var Ee = function (n) { return 5.61e3 * n * n / (Lw * Lw); }, Eh = function (n) { return 0.752e3 * n * n / (Lw * Lw); };
      var c = C(), A = newSVG(svgWrap, container, 270, 'Band edges across a double heterostructure with confined energy levels'), svg = A.svg, fs = A.fs, W = A.W;
      var x0 = W < 560 ? 30 : W / 2 - 260, x1 = W < 560 ? W - 20 : W / 2 + 260, xm = (x0 + x1) / 2, span = 120, wpx = (x1 - x0) * (0.1 + 0.5 * Lw / 100), wl = xm - wpx / 2, wr = xm + wpx / 2;
      var Yc = function (e) { return 104 - e * 300; }, Yv = function (d) { return 136 + d * 450; };
      polyline(svg, [[x0, Yc(0.23)], [wl, Yc(0.23)], [wl, Yc(0)], [wr, Yc(0)], [wr, Yc(0.23)], [x1, Yc(0.23)]], { stroke: BLUE, 'stroke-width': 2.4 });
      polyline(svg, [[x0, Yv(0.146)], [wl, Yv(0.146)], [wl, Yv(0)], [wr, Yv(0)], [wr, Yv(0.146)], [x1, Yv(0.146)]], { stroke: RED, 'stroke-width': 2.4 });
      el('rect', { x: wl, y: 14, width: wpx, height: 220, fill: AMBER, 'fill-opacity': 0.12 }, svg);
      txt(svg, x1 - 4, 124, 'band gap 1.42 eV (not to scale)', { size: fs(9), fill: c.muted, anchor: 'end' });
      var nE = 0, nH = 0;
      for (var n = 1; n <= 6; n++) { var e = Ee(n); if (e < 230 && Lw < 40) { nE++; el('line', { x1: wl, y1: Yc(e / 1000), x2: wr, y2: Yc(e / 1000), stroke: BLUE, 'stroke-width': 1.4, 'stroke-dasharray': n > 1 ? '3 2' : '' }, svg); } var h = Eh(n); if (h < 146 && Lw < 40) { nH++; el('line', { x1: wl, y1: Yv(h / 1000), x2: wr, y2: Yv(h / 1000), stroke: RED, 'stroke-width': 1.4, 'stroke-dasharray': n > 1 ? '3 2' : '' }, svg); } }
      var gapW = 1.424;
      txt(svg, x0 + 4, Yc(0.23) - 6, 'conduction band', { size: fs(9), fill: BLUE, anchor: 'start' });
      txt(svg, x0 + 4, Yv(0.146) + 14, 'valence band', { size: fs(9), fill: RED, anchor: 'start' });
      txt(svg, x0 + 4, 256, 'AlGaAs', { size: fs(9), fill: c.muted, anchor: 'start' }); txt(svg, xm, 256, 'GaAs', { size: fs(9), fill: AMBER, weight: 700 }); txt(svg, x1 - 4, 256, 'AlGaAs', { size: fs(9), fill: c.muted, anchor: 'end' });
      var E1 = Lw < 40 ? Ee(1) + Eh(1) : 0, Eph = gapW + E1 / 1000, lam = 1239.84 / Eph;
      out.innerHTML = 'A thin layer of GaAs between layers of wider-gap AlGaAs forms a <strong>double heterostructure</strong>: the band offsets trap electrons (blue) and holes (red) in the active layer, and its higher refractive index guides the light there too. ' + (Lw < 40 ? 'At ' + Lw + ' nm the layer is a <strong>quantum well</strong>: motion across it is quantised into ' + nE + ' electron and ' + nH + ' hole levels (lines). The lowest transition is ' + num(E1, 0) + ' meV above the GaAs gap, so the laser emits at about <strong>' + num(lam, 0) + ' nm</strong> instead of 871 nm. Thickness becomes a tuning knob, and the step-like density of states gives more gain per carrier.' : 'At ' + Lw + ' nm the layer is thick enough that its energy levels form a continuum, and the laser emits near the GaAs band edge, about 871 nm.') +
        NOTE + 'Infinite-well estimate of the levels, effective masses 0.067 (electrons) and 0.5 (heavy holes); offsets approximate; not to scale horizontally.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: direct modulation response
     ----------------------------------------------------------------------- */
  FIG['fig-lz8-mod'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var r = 2;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lz8-m-r', label: 'Current / threshold', min: 1.1, max: 8, step: 0.05, value: r, unit: '×', onChange: function (x) { r = x; draw(); } });
    var out = readout(container);
    function draw() {
      var fr = 5 * Math.sqrt(r - 1), K = 0.25, g = K * fr * fr + 2;
      var H = function (f) { return 10 * Math.log10(Math.pow(fr, 4) / (Math.pow(fr * fr - f * f, 2) + Math.pow(g * f / (2 * Math.PI), 2))); };
      var f3 = 0; for (var f = 0.1; f < 100; f += 0.05) { if (H(f) < -3) { f3 = f; break; } }
      var c = C(), A = newSVG(svgWrap, container, 250, 'Modulation response of a diode laser against frequency'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 206, x0: -1, x1: 2, y0: -20, y1: 15, xl: 'modulation frequency (GHz)', yl: 'response (dB)', xt: [[-1, '0.1'], [0, '1'], [1, '10'], [2, '100']], yt: [[-20, '−20'], [-3, '−3'], [0, '0'], [10, '10']] }, W), ax = plotAxes(svg, c, fs, o);
      el('line', { x1: o.L, y1: ax.Y(-3), x2: o.R, y2: ax.Y(-3), stroke: c.faint, 'stroke-dasharray': '3 3' }, svg);
      [1.5, 3, 6].forEach(function (rr) { var frr = 5 * Math.sqrt(rr - 1), gg = K * frr * frr + 2; fplot(svg, ax, o, function (x) { var f = Math.pow(10, x); return Math.max(-20, Math.min(15, 10 * Math.log10(Math.pow(frr, 4) / (Math.pow(frr * frr - f * f, 2) + Math.pow(gg * f / (2 * Math.PI), 2))))); }, { stroke: c.faint, 'stroke-width': 1 }, 300); });
      fplot(svg, ax, o, function (x) { return Math.max(-20, Math.min(15, H(Math.pow(10, x)))); }, { stroke: PURPLE, 'stroke-width': 2.8 }, 400);
      out.innerHTML = 'A diode laser can be switched on and off simply by varying its current, which is how most optical-fibre data links work. The output follows the current up to the <strong>relaxation oscillation frequency</strong> (Part 5), here <strong>' + num(fr, 1) + ' GHz</strong>, where the response peaks before falling steeply. The 3 dB bandwidth is about ' + num(f3, 1) + ' GHz. Driving harder raises the resonance as √(I/I<sub>th</sub> − 1), but damping also grows and eventually limits the speed to a few tens of gigahertz. Short cavities and high differential gain, as in quantum-well VCSELs, push the limit up.' +
        NOTE + 'Two-pole response with resonance 5√(I/I_th − 1) GHz and damping growing with f_r²; illustrative values.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-lz8'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Gain in a semiconductor requires photon energies between…', options: ['E_g and the quasi-Fermi separation', 'Zero and E_g', 'E_g and 2E_g', 'kT and E_g'], answer: 0, explanation: 'Bernard–Duraffourg.' },
      { question: 'The first diode lasers (1962) used…', options: ['GaAs p–n junctions', 'Silicon', 'Germanium', 'Organic dyes'], answer: 0, explanation: 'Hall et al.' },
      { question: 'A double heterostructure confines…', options: ['Carriers and light', 'Only heat', 'Only holes', 'Nothing'], answer: 0, explanation: 'Band offsets and index step.' },
      { question: 'Room-temperature CW operation came in…', options: ['1970', '1962', '1990', '1950'], answer: 0, explanation: 'Hayashi, Panish et al.; Alferov.' },
      { question: 'A thinner quantum well emits at…', options: ['Shorter wavelength', 'Longer wavelength', 'The same wavelength', 'No wavelength'], answer: 0, explanation: 'Confinement energy.' },
      { question: 'Threshold current typically rises with temperature as…', options: ['exp(T/T₀)', 'T⁻¹', 'Constant', 'log T'], answer: 0, explanation: 'Characteristic temperature.' },
      { question: 'A VCSEL emits…', options: ['Perpendicular to the wafer', 'From a cleaved edge', 'In all directions', 'Only in pulses'], answer: 0, explanation: 'Vertical cavity.' },
      { question: 'Direct modulation speed is limited by…', options: ['Relaxation oscillation frequency', 'Mirror reflectivity alone', 'Wavelength', 'Colour'], answer: 0, explanation: 'Part 5 dynamics.' },
      { question: 'Quantum cascade lasers use transitions…', options: ['Between subbands in the conduction band', 'Across the band gap', 'In atoms', 'In dyes'], answer: 0, explanation: 'Faist et al., 1994.' },
      { question: 'Blue laser diodes were made from…', options: ['InGaN', 'GaAs', 'Silicon', 'InP'], answer: 0, explanation: 'Nakamura, 1996.' }
    ]);
  };
})();
