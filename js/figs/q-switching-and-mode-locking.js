/* ==========================================================================
   RNLearn — Lasers and Light–Matter Interaction | Q-Switching and Mode-Locking, Part 7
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
  var SER_PART = 7;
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
    { name: 'Giant pulses', color: '#b45309' },
    { name: 'Mode-locking', color: '#2563eb' },
    { name: 'Femtosecond lasers', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1962', icon: '💥', era: 0, sec: 3, title: 'Giant pulses', text: 'Fred McClung and Robert Hellwarth Q-switch a ruby laser with a Kerr cell, producing megawatt pulses.' },
    { year: '1963', icon: '📐', era: 0, sec: 4, title: 'Theory of the giant pulse', text: 'Wagner and Lengyel solve the rate equations for the evolution of a Q-switched pulse.' },
    { year: '1964', icon: '🔒', era: 1, sec: 6, title: 'Active mode-locking', text: 'Hargrove, Fork and Pollack lock the modes of a helium–neon laser with an intracavity modulator.' },
    { year: '1966', icon: '🧪', era: 1, sec: 7, title: 'Passive mode-locking', text: 'DeMaria, Stetser and Heynau mode-lock a laser with a saturable absorbing dye.' },
    { year: '1991', icon: '✨', era: 2, sec: 8, title: 'Kerr-lens mode-locking', text: 'Spence, Kean and Sibbett obtain 60 fs pulses from a self-mode-locked Ti:sapphire laser.' },
    { year: '1996', icon: '🪞', era: 2, sec: 8, title: 'SESAMs', text: 'Ursula Keller and colleagues review semiconductor saturable absorber mirrors for reliable mode-locking.' },
    { year: '2000', icon: '📘', era: 2, sec: 8, title: 'Theory reviewed', text: 'Hermann Haus reviews the master-equation theory of mode-locked lasers.' }
  ];
  FIG['fig-lz7-timeline'] = function (figEl) {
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
     Figure: Q-switched pulse from the rate equations
     ----------------------------------------------------------------------- */
  FIG['fig-lz7-qsw'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var ni = 3;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lz7-q-n', label: 'Initial inversion / threshold', min: 1.1, max: 8, step: 0.05, value: ni, unit: '×', onChange: function (x) { ni = x; draw(); } });
    var out = readout(container);
    function draw() {
      var n = ni, ph = 1e-6, t = 0, dt = 0.004, pts = [], pk = 0, tpk = 0, k = 0;
      while (t < 600) { var dn = -n * ph, dp = (n - 1) * ph; n += dt * dn; ph += dt * dp; t += dt; if (ph > pk) { pk = ph; tpk = t; } if (k++ % 10 === 0) pts.push([t, ph, n]); if (t > tpk + 1 && ph < pk * 1e-3) break; }
      var hw = [], i; for (i = 0; i < pts.length; i++) if (pts[i][1] >= pk / 2) hw.push(pts[i][0]); var fw = hw.length ? hw[hw.length - 1] - hw[0] : 0;
      var nf = n, eta = (ni - nf) / ni;
      var t0 = 0, t1 = pts[pts.length - 1][0], stp = t1 > 60 ? 20 : t1 > 30 ? 10 : 5, xt = []; for (var q = 0; q <= t1; q += stp) xt.push([q, String(q)]);
      var c = C(), A = newSVG(svgWrap, container, 260, 'Photon number and inversion during a Q-switched pulse'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 214, x0: t0, x1: t1, y0: 0, y1: Math.max(ni, pk) * 1.08, xl: 'time after switching (photon lifetimes)', yl: 'relative to threshold', xt: xt, yt: [[0, '0'], [1, '1']] }, W), ax = plotAxes(svg, c, fs, o);
      el('line', { x1: o.L, y1: ax.Y(1), x2: o.R, y2: ax.Y(1), stroke: c.faint, 'stroke-dasharray': '3 3' }, svg);
      var vis = pts.filter(function (p) { return p[0] >= t0 && p[0] <= t1; });
      polyline(svg, vis.map(function (p) { return [ax.X(p[0]), ax.Y(p[1])]; }), { stroke: RED, 'stroke-width': 2.6 });
      polyline(svg, vis.map(function (p) { return [ax.X(p[0]), ax.Y(p[2])]; }), { stroke: GREEN, 'stroke-width': 2.2 });
      vleg(svg, [[RED, 'photons in cavity'], [GREEN, 'inversion']], o.R - 130, o.T + 8, fs, c.ink2);
      out.innerHTML = 'With the cavity blocked, the pump builds an inversion ' + num(ni, 2) + ' times the threshold value. When the shutter opens, light grows from noise until it peaks as the inversion passes through threshold, then the remaining inversion is swept out. The pulse lasts about <strong>' + num(fw, 1) + ' photon lifetimes</strong> (FWHM): a few nanoseconds in a typical laser. It extracts <strong>' + pct(eta, 0) + '</strong> of the stored inversion, leaving ' + num(nf, 2) + ' × threshold behind. Higher initial inversion gives shorter, more intense and more efficient pulses; just above threshold the pulse is slow and weak. The delay before the pulse, ' + num(tpk, 0) + ' lifetimes here, is the time for light to grow from spontaneous emission.' +
        NOTE + 'Four-level rate equations in units of threshold and photon lifetime; pumping neglected during the pulse.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: adding modes with locked or random phases
     ----------------------------------------------------------------------- */
  FIG['fig-lz7-lock'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var N = 10, locked = true, seed = 3;
    var svgWrap = div('', container);
    var act = buttons(container, ['Phases locked', 'Random phases'], function (q) { locked = q === 0; if (!locked) seed++; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lz7-l-n', label: 'Number of modes', min: 1, max: 40, step: 1, value: N, unit: '', onChange: function (x) { N = x; draw(); } });
    var out = readout(container);
    function draw() {
      var r = rng(seed), ph = []; for (var k = 0; k < N; k++) ph.push(locked ? 0 : 2 * Math.PI * r());
      var M = 800, I = [], mx = 0, mean = 0;
      for (var j = 0; j <= M; j++) { var t = 2 * j / M, re = 0, im = 0; for (k = 0; k < N; k++) { var a = 2 * Math.PI * (k - (N - 1) / 2) * t + ph[k]; re += Math.cos(a); im += Math.sin(a); } var v = (re * re + im * im) / N; I.push([t, v]); mx = Math.max(mx, v); mean += v; }
      mean /= M + 1;
      var c = C(), A = newSVG(svgWrap, container, 230, 'Laser intensity against time when several modes oscillate'), svg = A.svg, fs = A.fs, W = A.W;
      var ym = Math.max(2, N * 1.05);
      var o = wide({ L: 54, R: W - 16, T: 14, B: 190, x0: 0, x1: 2, y0: 0, y1: ym, xl: 'time (round trips)', yl: 'intensity / average', xt: [[0, '0'], [0.5, '0.5'], [1, '1'], [1.5, '1.5'], [2, '2']], yt: [[0, '0'], [1, '1'], [N, String(N)]] }, W), ax = plotAxes(svg, c, fs, o);
      el('line', { x1: o.L, y1: ax.Y(1), x2: o.R, y2: ax.Y(1), stroke: c.faint, 'stroke-dasharray': '3 3' }, svg);
      polyline(svg, I.map(function (p) { return [ax.X(p[0]), ax.Y(Math.min(ym, p[1]))]; }), { stroke: locked ? PURPLE : AMBER, 'stroke-width': 1.8 });
      out.innerHTML = (locked ? 'With all ' + N + ' modes in phase, they add constructively once per round trip, producing a single pulse bouncing back and forth in the cavity. The peak is <strong>' + num(mx, 1) + ' times</strong> the average power, equal to the number of modes, and the pulse is about 1/' + N + ' of the round-trip time long. More locked modes, which needs a broader gain bandwidth, means shorter, more intense pulses.' : 'With random phases the same ' + N + ' modes produce irregular, noise-like fluctuations that repeat every round trip. The average power is the same, but the peaks are only ' + num(mx, 1) + ' times the average and there is no clean pulse. A free-running multimode laser behaves like this. Press again for another random set.') + ' <strong>Mode-locking</strong> fixes the phases.' +
        NOTE + 'Equal-amplitude modes spaced by the free spectral range.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: pulse shortening by a saturable absorber
     ----------------------------------------------------------------------- */
  FIG['fig-lz7-sa'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var q0 = 0.3, K = 20;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lz7-s-q', label: 'Absorber modulation depth', min: 0.02, max: 0.6, step: 0.01, value: q0, unit: '', onChange: function (x) { q0 = x; draw(); } });
    FIG.slider(ctr, { id: 'lz7-s-k', label: 'Round trips', min: 0, max: 100, step: 1, value: K, unit: '', onChange: function (x) { K = x; draw(); } });
    var out = readout(container);
    function fwhm(ts, I) { var m = Math.max.apply(null, I), a = null, b = null; for (var i = 0; i < I.length; i++) if (I[i] >= m / 2) { if (a === null) a = ts[i]; b = ts[i]; } return b - a; }
    function draw() {
      var M = 600, ts = [], I0 = [], I = [];
      for (var i = 0; i <= M; i++) { var t = -3 + 6 * i / M; ts.push(t); var v = gaus(t, 0, 2); I0.push(v); I.push(v); }
      var E0 = I0.reduce(function (a, b) { return a + b; }, 0);
      for (var k = 0; k < K; k++) { var mxI = Math.max.apply(null, I); for (i = 0; i <= M; i++) I[i] *= 1 - q0 / (1 + 3 * I[i] / mxI); var E = I.reduce(function (a, b) { return a + b; }, 0); for (i = 0; i <= M; i++) I[i] *= E0 / E; }
      var pk = Math.max.apply(null, I), w0 = fwhm(ts, I0), w1 = fwhm(ts, I);
      var c = C(), A = newSVG(svgWrap, container, 240, 'A pulse before and after many passes through a saturable absorber'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 196, x0: -3, x1: 3, y0: 0, y1: pk * 1.08, xl: 'time (arb. units)', yl: 'intensity (same energy)', xt: [[-2, '−2'], [0, '0'], [2, '2']], yt: [[0, '0'], [1, '1']] }, W), ax = plotAxes(svg, c, fs, o);
      polyline(svg, ts.map(function (t, j) { return [ax.X(t), ax.Y(I0[j])]; }), { stroke: c.muted, 'stroke-width': 1.6, 'stroke-dasharray': '4 3' });
      polyline(svg, ts.map(function (t, j) { return [ax.X(t), ax.Y(I[j])]; }), { stroke: RED, 'stroke-width': 2.6 });
      vleg(svg, [[c.muted, 'initial pulse', true], [RED, 'after ' + K + ' round trips']], o.L + 8, o.T + 8, fs, c.ink2);
      out.innerHTML = 'A <strong>saturable absorber</strong> absorbs weak light but becomes transparent when the intensity is high. Each time a pulse passes, its intense peak is transmitted while its weak wings are absorbed; the gain, saturated by the average power, restores the energy. Pulse by pulse, the light concentrates into a shorter, more intense spike. Here, after ' + K + ' round trips, the pulse is <strong>' + num(w1 / w0, 2) + '</strong> times its initial width and ' + num(pk, 1) + ' times as intense. In a real laser this shortening stops when the pulse becomes as short as the gain bandwidth allows, or when dispersion and other effects balance it. A Kerr lens in the gain crystal can act as an extremely fast artificial absorber.' +
        NOTE + 'Fast saturable absorber with fixed modulation depth and energy restored by saturated gain; no bandwidth limit.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: shortest pulse against gain bandwidth
     ----------------------------------------------------------------------- */
  FIG['fig-lz7-bw'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lb = 11;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lz7-b-b', label: 'Gain bandwidth (log₁₀ Hz)', min: 9, max: 14.3, step: 0.05, value: lb, unit: '', onChange: function (x) { lb = x; draw(); } });
    var out = readout(container);
    var media = [['He–Ne', 1.5e9], ['Nd:YAG', 1.2e11], ['Nd:glass', 7e12], ['Ti:sapphire', 1.2e14]];
    function fmtT(t) { return t >= 1e-9 ? num(t * 1e9, 1) + ' ns' : t >= 1e-12 ? num(t * 1e12, 1) + ' ps' : num(t * 1e15, 1) + ' fs'; }
    function fmtF(f) { return f >= 1e12 ? num(f / 1e12, 1) + ' THz' : num(f / 1e9, 1) + ' GHz'; }
    function draw() {
      var bw = Math.pow(10, lb), tau = 0.44 / bw;
      setVal(container, 'lz7-b-b', fmtF(bw));
      var c = C(), A = newSVG(svgWrap, container, 250, 'Shortest possible pulse against gain bandwidth on logarithmic axes'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 60, R: W - 20, T: 14, B: 206, x0: 9, x1: 14.5, y0: -15, y1: -9, xl: 'gain bandwidth', yl: 'shortest pulse', xt: [[9, '1 GHz'], [11, '100 GHz'], [13, '10 THz']], yt: [[-15, '1 fs'], [-12, '1 ps'], [-9, '1 ns']] }, W), ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, function (x) { return Math.log10(0.44) - x; }, { stroke: BLUE, 'stroke-width': 2.4 }, 100);
      media.forEach(function (m, i) { var x = Math.log10(m[1]), y = Math.log10(0.44 / m[1]); el('circle', { cx: ax.X(x), cy: ax.Y(y), r: 4, fill: c.ink2 }, svg); txt(svg, ax.X(x) + (i === 3 ? -6 : 6), ax.Y(y) - 6, m[0], { size: fs(9), fill: c.ink2, anchor: i === 3 ? 'end' : 'start' }); });
      el('circle', { cx: ax.X(lb), cy: ax.Y(Math.log10(tau)), r: 7, fill: AMBER, stroke: c.ink }, svg);
      out.innerHTML = 'A pulse of duration τ contains frequencies spread over at least about 0.44/τ (for a Gaussian shape), so a laser cannot make pulses shorter than its gain medium can amplify. A bandwidth of ' + fmtF(bw) + ' allows pulses of about <strong>' + fmtT(tau) + '</strong>. Narrow-line gas lasers give nanosecond to sub-nanosecond pulses; Nd:YAG gives picoseconds; broadband media such as Ti:sapphire, spanning hundreds of nanometres, support pulses of a few femtoseconds. See <a href="mode-locking.html">Mode-Locking</a> in the Ultrafast Optics series for how such short pulses are made and measured.' +
        NOTE + 'Transform limit for Gaussian pulses, Δν·τ ≈ 0.44; media bandwidths approximate.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-lz7'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Q-switching works by…', options: ['Holding the cavity loss high while inversion builds, then dropping it', 'Locking mode phases', 'Cooling the gain medium', 'Using a longer cavity'], answer: 0, explanation: 'Stored energy released at once.' },
      { question: 'The Q-switched pulse peaks when the inversion…', options: ['Passes through threshold', 'Reaches its maximum', 'Is zero', 'Doubles'], answer: 0, explanation: 'dφ/dt = 0 at n = 1.' },
      { question: 'Typical Q-switched pulse durations are…', options: ['Nanoseconds', 'Femtoseconds', 'Seconds', 'Milliseconds'], answer: 0, explanation: 'A few photon lifetimes.' },
      { question: 'Q-switching needs a gain medium with…', options: ['A long upper-level lifetime', 'No lifetime', 'Very low gain', 'Fast decay'], answer: 0, explanation: 'To store energy.' },
      { question: 'Mode-locking produces…', options: ['A train of short pulses at the round-trip rate', 'One giant pulse', 'Continuous light', 'A single frequency'], answer: 0, explanation: 'Locked phases.' },
      { question: 'With N locked modes, peak/average power is about…', options: ['N', '1', 'N²', '√N'], answer: 0, explanation: 'Constructive addition.' },
      { question: 'A saturable absorber…', options: ['Transmits intense light more than weak light', 'Absorbs intense light more', 'Amplifies light', 'Rotates polarisation'], answer: 0, explanation: 'Bleaches at high intensity.' },
      { question: 'The shortest pulse is limited by…', options: ['Gain bandwidth', 'Mirror size', 'Pump power only', 'Cavity material'], answer: 0, explanation: 'Δν·τ ≈ 0.44.' },
      { question: 'Kerr-lens mode-locking was first shown in…', options: ['Ti:sapphire (1991)', 'Ruby (1960)', 'He–Ne (1964)', 'CO₂ (1970)'], answer: 0, explanation: 'Spence, Kean and Sibbett.' },
      { question: 'Active mode-locking uses…', options: ['A modulator driven at the round-trip frequency', 'A dye', 'A Kerr lens', 'No intracavity element'], answer: 0, explanation: 'Hargrove, Fork and Pollack.' }
    ]);
  };
})();
