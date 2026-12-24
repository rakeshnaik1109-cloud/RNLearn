/* ==========================================================================
   RNLearn — Lasers and Light–Matter Interaction | Laser Cooling and Optical Clocks, Part 10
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
  var SER_PART = 10;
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
    { name: 'Atomic clocks', color: '#b45309' },
    { name: 'Laser cooling', color: '#2563eb' },
    { name: 'Optical clocks', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1950', icon: '⏱️', era: 0, sec: 7, title: 'Separated fields', text: 'Norman Ramsey introduces the method of separated oscillating fields, the basis of atomic clocks.' },
    { year: '1955', icon: '🕰️', era: 0, sec: 7, title: 'Caesium clock', text: 'Louis Essen and Jack Parry build the first practical caesium atomic clock.' },
    { year: '1975', icon: '❄️', era: 1, sec: 3, title: 'Laser cooling proposed', text: 'Hänsch and Schawlow propose cooling gases with laser light; Wineland and Dehmelt propose cooling trapped ions.' },
    { year: '1978', icon: '🧊', era: 1, sec: 3, title: 'Ions cooled', text: 'Wineland, Drullinger and Walls cool trapped magnesium ions with radiation pressure.' },
    { year: '1985', icon: '🍯', era: 1, sec: 4, title: 'Optical molasses', text: 'Steven Chu and colleagues slow sodium atoms in three pairs of laser beams.' },
    { year: '1987', icon: '🪤', era: 1, sec: 5, title: 'Magneto-optical trap', text: 'Raab, Prentiss, Cable, Chu and Pritchard trap neutral atoms with light and a magnetic field gradient.' },
    { year: '1988', icon: '📉', era: 1, sec: 6, title: 'Below the Doppler limit', text: 'William Phillips’s group measures temperatures far below the predicted limit.' },
    { year: '1995', icon: '🌊', era: 1, sec: 6, title: 'Bose–Einstein condensate', text: 'Laser- and evaporatively cooled rubidium atoms form a Bose–Einstein condensate.' },
    { year: '2003', icon: '🎶', era: 2, sec: 8, title: 'Optical lattice clock', text: 'Hidetoshi Katori’s group demonstrates a clock with neutral atoms in a light-shift-engineered trap.' },
    { year: '2015', icon: '🎯', era: 2, sec: 8, title: '10⁻¹⁸ uncertainty', text: 'A strontium lattice clock is evaluated at a total uncertainty of 2 × 10⁻¹⁸.' }
  ];
  FIG['fig-lz10-timeline'] = function (figEl) {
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
     Figure: Doppler cooling force
     ----------------------------------------------------------------------- */
  FIG['fig-lz10-force'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var d = -1, s = 1;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lz10-f-d', label: 'Detuning δ / Γ', min: -3, max: 1, step: 0.05, value: d, unit: '', onChange: function (x) { d = x; draw(); } });
    FIG.slider(ctr, { id: 'lz10-f-s', label: 'Saturation parameter s', min: 0.1, max: 5, step: 0.1, value: s, unit: '', onChange: function (x) { s = x; draw(); } });
    var out = readout(container);
    function Fb(v, sg) { return s / (1 + s + 4 * Math.pow(d - sg * v, 2)); }
    function draw() {
      var F = function (v) { return 0.5 * (Fb(v, 1) - Fb(v, -1)); };
      var c = C(), A = newSVG(svgWrap, container, 250, 'Force on an atom against its velocity in two opposing laser beams'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 206, x0: -4, x1: 4, y0: -0.5, y1: 0.5, xl: 'velocity × k / Γ', yl: 'force (ħkΓ)', xt: [[-4, '−4'], [-2, '−2'], [0, '0'], [2, '2'], [4, '4']], yt: [[-0.4, '−0.4'], [0, '0'], [0.4, '0.4']] }, W), ax = plotAxes(svg, c, fs, o);
      el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.border }, svg);
      fplot(svg, ax, o, function (v) { return 0.5 * Fb(v, 1); }, { stroke: BLUE, 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }, 300);
      fplot(svg, ax, o, function (v) { return -0.5 * Fb(v, -1); }, { stroke: RED, 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }, 300);
      fplot(svg, ax, o, F, { stroke: PURPLE, 'stroke-width': 2.8 }, 400);
      vleg(svg, [[BLUE, 'beam pushing +', true], [RED, 'beam pushing −', true], [PURPLE, 'total']], o.L + 8, o.T + 8, fs, c.ink2);
      var slope = (F(0.01) - F(-0.01)) / 0.02;
      out.innerHTML = 'Each absorbed photon gives an atom a kick ħk in the direction of the beam. With two opposing beams tuned <strong>below</strong> resonance, a moving atom sees the beam it moves towards Doppler-shifted closer to resonance, and absorbs more from it. The net force opposes the motion, like moving through treacle: <strong>optical molasses</strong>. Near zero velocity the force is ' + (slope < 0 ? '−αv, a friction force with α = <strong>' + num(-slope, 2) + '</strong> ħk² in these units' : '<strong>heating</strong>: with blue detuning the force pushes atoms faster') + '. The maximum friction is near δ = −Γ/2. One photon slows a sodium atom by only 3 cm/s, but atoms scatter tens of millions of photons per second, giving accelerations of about 10⁵ g.' +
        NOTE + 'Two-level atom in 1-D counter-propagating beams, low-intensity sum of forces.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Doppler temperature against detuning
     ----------------------------------------------------------------------- */
  FIG['fig-lz10-temp'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var d = -0.5, at = 0;
    var svgWrap = div('', container);
    var act = buttons(container, ['Sodium (Γ/2π = 9.8 MHz)', 'Rubidium (6.1 MHz)', 'Strontium narrow line (7.5 kHz)'], function (q) { at = q; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lz10-t-d', label: 'Detuning δ / Γ', min: -3, max: -0.05, step: 0.01, value: d, unit: '', onChange: function (x) { d = x; draw(); } });
    var out = readout(container);
    var G = [9.8e6, 6.07e6, 7.5e3];
    function draw() {
      var TD = 6.626e-34 * G[at] / (2 * 1.381e-23), T = function (x) { return TD * (1 + 4 * x * x) / (-4 * x); };
      var c = C(), A = newSVG(svgWrap, container, 240, 'Equilibrium temperature of optical molasses against laser detuning'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 196, x0: -3, x1: 0, y0: 0, y1: 5, xl: 'detuning δ / Γ', yl: 'T / T_D', xt: [[-3, '−3'], [-2, '−2'], [-1, '−1'], [-0.5, '−0.5'], [0, '0']], yt: [[0, '0'], [1, '1'], [2, '2'], [4, '4']] }, W), ax = plotAxes(svg, c, fs, o);
      el('line', { x1: o.L, y1: ax.Y(1), x2: o.R, y2: ax.Y(1), stroke: c.faint, 'stroke-dasharray': '3 3' }, svg);
      fplot(svg, ax, o, function (x) { var v = T(x) / TD; return v > 5 ? NaN : v; }, { stroke: BLUE, 'stroke-width': 2.6 }, 300);
      el('circle', { cx: ax.X(d), cy: ax.Y(Math.min(5, T(d) / TD)), r: 6, fill: AMBER, stroke: c.ink }, svg);
      function fmt(t) { return t > 1e-3 ? num(t * 1e3, 1) + ' mK' : t > 1e-6 ? num(t * 1e6, 0) + ' µK' : num(t * 1e9, 0) + ' nK'; }
      out.innerHTML = 'Cooling is opposed by heating: every spontaneously emitted photon kicks the atom in a random direction. The balance sets a temperature k<sub>B</sub>T = (ħΓ/4)(1 + 4δ²/Γ²)/(2|δ|/Γ), lowest at δ = −Γ/2, where it equals the <strong>Doppler limit</strong> T<sub>D</sub> = ħΓ/2k<sub>B</sub>. For the selected atom T<sub>D</sub> = <strong>' + fmt(TD) + '</strong>; at the chosen detuning the molasses reaches ' + fmt(T(d)) + '. Narrow transitions give lower limits: strontium’s 7.5 kHz intercombination line allows cooling to about ' + fmt(G[2] * 6.626e-34 / 2.762e-23) + ', near the recoil limit, which is why it is used for optical clocks.' +
        NOTE + 'Doppler theory for a two-level atom at low intensity; real alkali atoms cool further by sub-Doppler mechanisms.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: magneto-optical trap
     ----------------------------------------------------------------------- */
  FIG['fig-lz10-mot'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var b = 1, d = -1;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lz10-m-b', label: 'Field gradient', min: 0, max: 3, step: 0.05, value: b, unit: '', onChange: function (x) { b = x; draw(); } });
    FIG.slider(ctr, { id: 'lz10-m-d', label: 'Detuning δ / Γ', min: -3, max: -0.2, step: 0.05, value: d, unit: '', onChange: function (x) { d = x; draw(); } });
    var out = readout(container);
    function draw() {
      var s = 1, F = function (z) { return 0.5 * (s / (1 + s + 4 * Math.pow(d - b * z, 2)) - s / (1 + s + 4 * Math.pow(d + b * z, 2))); };
      var c = C(), A = newSVG(svgWrap, container, 250, 'Force on a stationary atom against position in a magneto-optical trap'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 206, x0: -4, x1: 4, y0: -0.5, y1: 0.5, xl: 'position (arb. units)', yl: 'force (ħkΓ)', xt: [[-4, '−4'], [-2, '−2'], [0, '0'], [2, '2'], [4, '4']], yt: [[-0.4, '−0.4'], [0, '0'], [0.4, '0.4']] }, W), ax = plotAxes(svg, c, fs, o);
      el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.border }, svg);
      fplot(svg, ax, o, F, { stroke: GREEN, 'stroke-width': 2.8 }, 400);
      [-3, -1.5, 1.5, 3].forEach(function (z) { var f = F(z); if (Math.abs(f) > 0.02) arrow(svg, ax.X(z), ax.Y(0.42), ax.X(z) + f * 200, ax.Y(0.42), AMBER, 2.6, 8); });
      var k = -(F(0.01) - F(-0.01)) / 0.02;
      out.innerHTML = 'Molasses slows atoms but does not hold them: an atom that drifts away feels no restoring force. Adding a magnetic field that is zero at the centre and grows linearly outwards, with circularly polarised beams, makes the Zeeman shift bring the beam pushing <em>inwards</em> closer to resonance for atoms on either side. The result is a spring-like restoring force (green, with orange arrows) of stiffness <strong>' + num(k, 2) + '</strong> in these units' + (b === 0 ? ': none without the gradient.' : '.') + ' This <strong>magneto-optical trap</strong>, first built in 1987, captures millions of atoms from a vapour within a fraction of a second at temperatures of microkelvin. It is the starting point of almost every cold-atom experiment.' +
        NOTE + 'One-dimensional model with Zeeman shift proportional to position; atom at rest.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Ramsey fringes
     ----------------------------------------------------------------------- */
  FIG['fig-lz10-ramsey'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var T = 0.4, opt = false;
    var svgWrap = div('', container);
    var act = buttons(container, ['Caesium microwave clock', 'Strontium optical clock'], function (q) { opt = q === 1; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lz10-r-t', label: 'Free evolution time T', min: 0.1, max: 1, step: 0.01, value: T, unit: ' s', onChange: function (x) { T = x; draw(); } });
    var out = readout(container);
    function draw() {
      var tp = 0.08, P = function (f) { var w = 2 * Math.PI * f, Om = Math.PI / (2 * tp), Wr = Math.sqrt(Om * Om + w * w), a = Om * tp; var env = Om * Om / (Wr * Wr); var th = Wr * tp; return 4 * env * Math.pow(Math.sin(th / 2), 2) * Math.pow(Math.cos(w * T / 2) * Math.cos(th / 2) - (w / Wr) * Math.sin(w * T / 2) * Math.sin(th / 2), 2); };
      var c = C(), A = newSVG(svgWrap, container, 240, 'Excitation probability against detuning showing Ramsey fringes'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 196, x0: -8, x1: 8, y0: 0, y1: 1.05, xl: 'detuning (Hz)', yl: 'excited probability', xt: [[-8, '−8'], [-4, '−4'], [0, '0'], [4, '4'], [8, '8']], yt: [[0, '0'], [0.5, '0.5'], [1, '1']] }, W), ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, P, { stroke: PURPLE, 'stroke-width': 2.2 }, 800);
      var nu = opt ? 429.228e12 : 9.192631770e9, lw = 1 / (2 * T), Q = nu / lw;
      out.innerHTML = 'Norman Ramsey’s method probes atoms with two short π/2 pulses separated by a long free evolution time T. If the oscillator is slightly detuned, the atoms’ phase drifts relative to it during T, and the second pulse converts that phase into population: <strong>Ramsey fringes</strong> with a central width of about 1/(2T) = <strong>' + num(lw, 2) + ' Hz</strong>. A clock steers its oscillator to the central fringe. ' + (opt ? 'For the 429 THz strontium transition, the same linewidth gives a quality factor ν/Δν of ' + sci(Q, 1) + ', about 50 000 times higher than caesium: this is why optical clocks are so precise.' : 'For caesium’s 9.19 GHz transition, which defines the second, this gives a quality factor ν/Δν of ' + sci(Q, 1) + '. Longer T, achieved with slow cold atoms in fountains, narrows the fringes.') +
        NOTE + 'Two square π/2 pulses of 0.08 s each; frequencies of the Cs ground-state and Sr ¹S₀–³P₀ transitions.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-lz10'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Doppler cooling uses light tuned…', options: ['Below resonance', 'Above resonance', 'Exactly on resonance', 'Far into the ultraviolet'], answer: 0, explanation: 'Red detuning.' },
      { question: 'An atom moving towards a red-detuned beam…', options: ['Absorbs more from it', 'Absorbs less', 'Ignores it', 'Is heated by it'], answer: 0, explanation: 'Doppler shift towards resonance.' },
      { question: 'The Doppler limit is…', options: ['ħΓ/2k_B', 'ħΓk_B', 'Zero', 'Room temperature'], answer: 0, explanation: 'At δ = −Γ/2.' },
      { question: 'Heating in molasses comes from…', options: ['Random spontaneous emission kicks', 'Magnetic fields', 'Gravity', 'Blackbody radiation only'], answer: 0, explanation: 'Momentum diffusion.' },
      { question: 'A magneto-optical trap adds…', options: ['A magnetic field gradient', 'A strong electric field', 'A mirror', 'Helium buffer gas'], answer: 0, explanation: 'Position-dependent Zeeman shift.' },
      { question: 'Temperatures below the Doppler limit were first measured in…', options: ['1988', '1960', '1975', '2010'], answer: 0, explanation: 'Phillips’s group.' },
      { question: 'Ramsey fringe width is about…', options: ['1/(2T)', 'T', '2T', 'Γ'], answer: 0, explanation: 'Free evolution time.' },
      { question: 'The SI second is defined by…', options: ['Caesium-133', 'Strontium-87', 'Hydrogen', 'Rubidium-87'], answer: 0, explanation: '9 192 631 770 Hz.' },
      { question: 'Optical clocks beat microwave clocks mainly because…', options: ['Their frequency is ~50 000 times higher', 'They are smaller', 'They use no atoms', 'They are warmer'], answer: 0, explanation: 'Higher Q.' },
      { question: 'Optical lattice clocks hold atoms in…', options: ['A standing wave of light at a magic wavelength', 'A metal box', 'A solid crystal', 'A vacuum tube'], answer: 0, explanation: 'Katori, 2003.' }
    ]);
  };
})();
