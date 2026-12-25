/* ==========================================================================
   RNLearn — Lasers and Light–Matter Interaction | Laser Threshold and Dynamics, Part 5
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
  var SER_PART = 5;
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
    { name: 'Threshold', color: '#b45309' },
    { name: 'Dynamics', color: '#dc2626' },
    { name: 'The laser as a system', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1958', icon: '⚖️', era: 0, sec: 3, title: 'Threshold condition', text: 'Schawlow and Townes state the condition for oscillation: gain must balance the losses of the resonator.' },
    { year: '1960', icon: '〰️', era: 1, sec: 6, title: 'Spiking in ruby', text: 'Robert Collins and colleagues observe the spiky relaxation oscillations of the ruby laser.' },
    { year: '1964', icon: '🥊', era: 1, sec: 8, title: 'Mode competition', text: 'Willis Lamb’s semiclassical theory explains competition and locking between laser modes.' },
    { year: '1965', icon: '🎚️', era: 0, sec: 5, title: 'Optimum output coupling', text: 'William Rigrod analyses saturation in high-gain lasers and the best mirror transmission.' },
    { year: '1975', icon: '🌀', era: 2, sec: 7, title: 'Laser as phase transition', text: 'Hermann Haken’s review presents the laser threshold as a non-equilibrium phase transition.' },
    { year: '1991', icon: '🔬', era: 2, sec: 7, title: 'Microcavity lasers', text: 'Gunnar Björk and Yoshihisa Yamamoto analyse lasers in which most spontaneous emission enters the lasing mode.' }
  ];
  FIG['fig-lz5-timeline'] = function (figEl) {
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
     Figure: output power against pump power and output coupling
     ----------------------------------------------------------------------- */
  FIG['fig-lz5-li'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var T = 5, Li = 2, P = 10;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lz5-li-t', label: 'Output mirror transmission T', min: 0.5, max: 30, step: 0.5, value: T, unit: '%', onChange: function (x) { T = x; draw(); } });
    FIG.slider(ctr, { id: 'lz5-li-l', label: 'Internal loss per round trip', min: 0.2, max: 10, step: 0.1, value: Li, unit: '%', onChange: function (x) { Li = x; draw(); } });
    FIG.slider(ctr, { id: 'lz5-li-p', label: 'Pump power', min: 0, max: 20, step: 0.1, value: P, unit: ' W', onChange: function (x) { P = x; draw(); } });
    var out = readout(container);
    var k = 0.25, qd = 0.76;
    function pth(t) { return k * (t + Li); }
    function pout(p, t) { return Math.max(0, qd * t / (t + Li) * (p - pth(t))); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'Laser output against pump power, and output against mirror transmission'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var oA = { L: 50, R: nar ? W - 16 : W / 2 - 20, T: 14, B: nar ? 100 : 210, x0: 0, x1: 20, y0: 0, y1: 16, xl: 'pump power (W)', yl: 'output (W)', xt: [[0, '0'], [5, '5'], [10, '10'], [15, '15'], [20, '20']], yt: [[0, '0'], [5, '5'], [10, '10'], [15, '15']] }, axA = plotAxes(svg, c, fs, oA);
      fplot(svg, axA, oA, function (p) { return pout(p, T); }, { stroke: RED, 'stroke-width': 2.6 }, 300);
      el('circle', { cx: axA.X(P), cy: axA.Y(pout(P, T)), r: 6, fill: AMBER, stroke: c.ink }, svg);
      el('line', { x1: axA.X(pth(T)), y1: oA.B, x2: axA.X(pth(T)), y2: oA.B - 14, stroke: c.ink2, 'stroke-width': 2 }, svg); txt(svg, axA.X(pth(T)), oA.B - 18, 'threshold', { size: fs(8), fill: c.ink2 });
      var oB = { L: nar ? 50 : W / 2 + 40, R: W - 16, T: nar ? 150 : 14, B: 210, x0: 0, x1: 30, y0: 0, y1: 16, xl: 'mirror transmission T (%)', yl: 'output (W)', xt: [[0, '0'], [10, '10'], [20, '20'], [30, '30']], yt: [[0, '0'], [5, '5'], [10, '10'], [15, '15']] }, axB = plotAxes(svg, c, fs, oB);
      fplot(svg, axB, oB, function (t) { return pout(P, t); }, { stroke: PURPLE, 'stroke-width': 2.6 }, 300);
      var best = 0, bt = 0; for (var t = 0.1; t <= 30; t += 0.1) { var v = pout(P, t); if (v > best) { best = v; bt = t; } }
      el('circle', { cx: axB.X(T), cy: axB.Y(pout(P, T)), r: 6, fill: AMBER, stroke: c.ink }, svg);
      out.innerHTML = 'Below threshold the laser emits only weak spontaneous light. The pump needed to reach threshold grows with the total loss, mirror transmission T plus internal loss: here <strong>' + num(pth(T), 2) + ' W</strong>. Above it, output rises linearly with <strong>slope efficiency</strong> ' + pct(qd * T / (T + Li), 0) + ', the product of the photon-energy ratio (here 76%, as for an 808 nm pump and 1064 nm laser) and the fraction of losses that are useful output, T/(T + L). At ' + num(P, 1) + ' W of pump the output is <strong>' + num(pout(P, T), 2) + ' W</strong>. The right panel shows the trade-off: too little transmission traps the light, too much raises the threshold. The best transmission here is about ' + num(bt, 1) + '%.' +
        NOTE + 'Idealised linear model: threshold ∝ total loss, output ∝ T/(T + L) × (P − P_th).</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: relaxation oscillations
     ----------------------------------------------------------------------- */
  FIG['fig-lz5-relax'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var r = 2, ratio = 1000;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lz5-rx-r', label: 'Pump relative to threshold', min: 1.1, max: 6, step: 0.05, value: r, unit: '×', onChange: function (x) { r = x; draw(); } });
    FIG.slider(ctr, { id: 'lz5-rx-q', label: 'τ / photon lifetime (log scale)', min: 1, max: 4, step: 0.1, value: 3, unit: '', onChange: function (x) { ratio = Math.pow(10, x); draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'lz5-rx-q', ratio < 1e4 ? num(ratio, 0) : sci(ratio, 1));
      var eps = 1 / ratio, T = 12, dt = Math.min(0.002, eps / 4), n = 0, s = 1e-6, pts = [], ptn = [], every = Math.max(1, Math.round(0.02 / dt)), k = 0, peak = 0;
      for (var t = 0; t <= T; t += dt) { var dn = r - n - n * s, ds = (n - 1) * s / eps + 1e-8 * n / eps; n += dt * dn; s += dt * ds; if (s < 0) s = 0; if (k++ % every === 0) { pts.push([t, s]); ptn.push([t, n]); } if (s > peak) peak = s; }
      var c = C(), A = newSVG(svgWrap, container, 270, 'Photon number and inversion after the pump is switched on, showing relaxation oscillations'), svg = A.svg, fs = A.fs, W = A.W;
      var ys = Math.max(peak, r - 1) * 1.1;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 130, x0: 0, x1: T, y0: 0, y1: ys, xl: '', yl: 'photons (rel.)', xt: [], yt: [[0, '0']] }, W), ax = plotAxes(svg, c, fs, o);
      el('line', { x1: o.L, y1: ax.Y(r - 1), x2: o.R, y2: ax.Y(r - 1), stroke: c.faint, 'stroke-dasharray': '3 3' }, svg);
      polyline(svg, pts.map(function (p) { return [ax.X(p[0]), ax.Y(Math.min(ys, p[1]))]; }), { stroke: RED, 'stroke-width': 1.8 });
      var o2 = wide({ L: 54, R: W - 16, T: 150, B: 235, x0: 0, x1: T, y0: 0, y1: Math.max(2.2, r * 1.05), xl: 'time (upper-level lifetimes)', yl: 'inversion / threshold', xt: [[0, '0'], [3, '3'], [6, '6'], [9, '9'], [12, '12']], yt: [[1, '1']] }, W), ax2 = plotAxes(svg, c, fs, o2);
      el('line', { x1: o2.L, y1: ax2.Y(1), x2: o2.R, y2: ax2.Y(1), stroke: c.faint, 'stroke-dasharray': '3 3' }, svg);
      polyline(svg, ptn.map(function (p) { return [ax2.X(p[0]), ax2.Y(p[1])]; }), { stroke: GREEN, 'stroke-width': 1.8 });
      var fR = Math.sqrt((r - 1) / eps) / (2 * Math.PI);
      out.innerHTML = 'When the pump switches on, the inversion (green) rises past threshold before any laser light exists. Photons (red) then build up from spontaneous emission, overshoot and deplete the inversion below threshold, and the cycle repeats as damped <strong>relaxation oscillations</strong> before both settle at steady values. The oscillation frequency is about (1/2π)√((r − 1)/(ττ<sub>p</sub>)) ≈ <strong>' + num(fR, 2) + '</strong> per upper-level lifetime. Solid-state lasers, with lifetimes thousands of times longer than the photon lifetime, ring for a long time; the irregular spiking of the first ruby lasers was this effect. In diode lasers both lifetimes are far shorter (nanoseconds and picoseconds), so the same ringing occurs at gigahertz frequencies.' +
        NOTE + 'Normalised rate equations dn/dt = r − n − ns, ds/dt = (n − 1)s/ε plus weak spontaneous seeding; ε = τ_p/τ.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: threshold on a log scale and the β factor
     ----------------------------------------------------------------------- */
  FIG['fig-lz5-beta'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lb = -4;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lz5-bt-b', label: 'Spontaneous factor β (log)', min: -8, max: 0, step: 0.1, value: lb, unit: '', onChange: function (x) { lb = x; draw(); } });
    var out = readout(container);
    function sOf(p, b) { var n; if (b > 0.999999) n = p / (1 + p); else n = ((1 + p) - Math.sqrt(Math.pow(1 + p, 2) - 4 * (1 - b) * p)) / (2 * (1 - b)); return b * n / Math.max(1e-15, 1 - n); }
    function draw() {
      var b = Math.pow(10, lb);
      setVal(container, 'lz5-bt-b', b < 0.01 ? sci(b, 1) : num(b, 2));
      var c = C(), A = newSVG(svgWrap, container, 250, 'Output against pump on logarithmic axes, showing the jump at threshold'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 210, x0: -2, x1: 2, y0: -10, y1: 2, xl: 'pump / threshold (log scale)', yl: 'log₁₀ output (rel.)', xt: [[-2, '0.01'], [-1, '0.1'], [0, '1'], [1, '10'], [2, '100']], yt: [[-8, '−8'], [-4, '−4'], [0, '0']] }, W), ax = plotAxes(svg, c, fs, o);
      [-8, -4, -1, 0].forEach(function (l2, i) { var bb = Math.pow(10, l2); fplot(svg, ax, o, function (x) { return Math.log10(sOf(Math.pow(10, x), bb)); }, { stroke: c.faint, 'stroke-width': 1 }, 200); });
      fplot(svg, ax, o, function (x) { return Math.log10(sOf(Math.pow(10, x), b)); }, { stroke: PURPLE, 'stroke-width': 2.8 }, 300);
      var jump = sOf(3, b) / sOf(0.33, b);
      out.innerHTML = 'Plotted on logarithmic axes, the onset of lasing appears as a jump. Below threshold, a fraction β of the spontaneous emission enters the lasing mode; above it, stimulated emission takes over. The height of the jump is roughly 1/β. In ordinary lasers β is 10<sup>−5</sup> to 10<sup>−8</sup>, giving a sharp threshold; between one-third and three times threshold the output here rises <strong>' + (jump > 1e4 ? sci(jump, 1) : num(jump, 0)) + '-fold</strong>. In tiny microcavities that funnel most spontaneous emission into one mode, β approaches 1 and the kink vanishes: a “thresholdless” laser, where only the statistics of the light reveal lasing. Grey curves show β = 10⁻⁸, 10⁻⁴, 0.1 and 1.' +
        NOTE + 'Steady state of normalised rate equations with spontaneous coupling β.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: mode competition
     ----------------------------------------------------------------------- */
  FIG['fig-lz5-comp'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var dg = 0.03, cpl = 1;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lz5-cp-g', label: 'Gain advantage of mode 1', min: 0, max: 0.2, step: 0.005, value: dg, unit: '', onChange: function (x) { dg = x; draw(); } });
    FIG.slider(ctr, { id: 'lz5-cp-c', label: 'Shared gain (cross-saturation)', min: 0, max: 1, step: 0.05, value: cpl, unit: '', onChange: function (x) { cpl = x; draw(); } });
    var out = readout(container);
    function draw() {
      var s1 = 1e-4, s2 = 1.2e-4, g1 = 1 + dg, g2 = 1, P = 2, T = 300, dt = 0.02, a = [], b = [];
      for (var t = 0, k = 0; t <= T; t += dt, k++) { var gain1 = P / (1 + s1 + cpl * s2), gain2 = P / (1 + s2 + cpl * s1); s1 += dt * (g1 * gain1 - 1) * s1 * 2 + 1e-7; s2 += dt * (g2 * gain2 - 1) * s2 * 2 + 1e-7; if (k % 25 === 0) { a.push([t, s1]); b.push([t, s2]); } }
      var c = C(), A = newSVG(svgWrap, container, 240, 'Power in two competing laser modes over time'), svg = A.svg, fs = A.fs, W = A.W;
      var ym = Math.max(1.2, s1, s2) * 1.1;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 200, x0: 0, x1: T, y0: 0, y1: ym, xl: 'time (photon lifetimes × 10)', yl: 'mode power (rel.)', xt: [[0, '0'], [100, '10'], [200, '20'], [300, '30']], yt: [[0, '0']] }, W), ax = plotAxes(svg, c, fs, o);
      polyline(svg, a.map(function (p) { return [ax.X(p[0]), ax.Y(p[1])]; }), { stroke: RED, 'stroke-width': 2.4 });
      polyline(svg, b.map(function (p) { return [ax.X(p[0]), ax.Y(p[1])]; }), { stroke: BLUE, 'stroke-width': 2.4 });
      vleg(svg, [[RED, 'mode 1'], [BLUE, 'mode 2']], o.R - 90, o.T + 8, fs, c.ink2);
      var frac = s2 / (s1 + s2);
      out.innerHTML = 'Two cavity modes draw on the same pool of inverted atoms. When they share the gain fully (homogeneous broadening), the mode with even a slightly higher gain saturates the medium for both and its rival dies: <strong>winner takes all</strong>. When each mode has its own atoms (inhomogeneous broadening, low cross-saturation), both survive. Here mode 2 ends with <strong>' + pct(frac, 0) + '</strong> of the power. Willis Lamb’s theory of the gas laser described this competition in detail. Single-frequency lasers exploit it, adding a weak filter to give one mode the edge.' +
        NOTE + 'Two-mode rate equations with adjustable cross-saturation; arbitrary units.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-lz5'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'At threshold, round-trip gain equals…', options: ['Round-trip loss', 'Zero', 'The pump power', 'Twice the loss'], answer: 0, explanation: 'Oscillation condition.' },
      { question: 'Above threshold the gain…', options: ['Is clamped at the threshold value', 'Keeps rising', 'Falls to zero', 'Oscillates forever'], answer: 0, explanation: 'Gain clamping.' },
      { question: 'Slope efficiency is…', options: ['d(output)/d(pump) above threshold', 'Output/pump at threshold', 'Always 100%', 'The threshold pump'], answer: 0, explanation: 'Slope of L–I curve.' },
      { question: 'Raising mirror transmission…', options: ['Raises threshold but couples out more', 'Lowers threshold', 'Has no effect', 'Removes gain'], answer: 0, explanation: 'Trade-off.' },
      { question: 'Relaxation oscillations arise from…', options: ['Exchange of energy between inversion and photons', 'Mirror vibration', 'Thermal noise only', 'Pump modulation'], answer: 0, explanation: 'Rate equation dynamics.' },
      { question: 'Ruby laser spiking was…', options: ['Undamped relaxation oscillations', 'Mode-locking', 'Q-switching', 'Noise in detectors'], answer: 0, explanation: 'Collins et al., 1960.' },
      { question: 'The jump at threshold on a log plot is about…', options: ['1/β', 'β', '2', '10'], answer: 0, explanation: 'Spontaneous coupling.' },
      { question: 'A “thresholdless” laser has β close to…', options: ['1', '0', '10⁻⁸', '−1'], answer: 0, explanation: 'Microcavity.' },
      { question: 'In a homogeneously broadened laser, modes…', options: ['Compete; one tends to win', 'Never interact', 'All lase equally', 'Cannot lase'], answer: 0, explanation: 'Shared gain.' },
      { question: 'Haken described the laser threshold as…', options: ['A non-equilibrium phase transition', 'A chemical reaction', 'A mechanical resonance', 'A random walk'], answer: 0, explanation: '1975 review.' }
    ]);
  };
})();
