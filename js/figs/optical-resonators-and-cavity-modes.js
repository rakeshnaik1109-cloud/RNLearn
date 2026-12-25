/* ==========================================================================
   RNLearn — Lasers and Light–Matter Interaction | Optical Resonators and Cavity Modes, Part 4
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
  var SER_PART = 4;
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
    { name: 'Interferometers', color: '#b45309' },
    { name: 'Laser resonators', color: '#2563eb' },
    { name: 'Cavities as instruments', color: '#0d9488' }
  ];
  var EVENTS = [
    { year: '1899', icon: '🪞', era: 0, sec: 3, title: 'Fabry–Perot', text: 'Charles Fabry and Alfred Perot describe an interferometer of two parallel partially silvered plates.' },
    { year: '1958', icon: '📝', era: 1, sec: 4, title: 'Open resonator', text: 'Schawlow and Townes propose using two parallel mirrors as the resonator of an optical maser.' },
    { year: '1961', icon: '💻', era: 1, sec: 6, title: 'Fox and Li', text: 'Arthur Fox and Tingye Li compute the modes of a mirror resonator by repeated diffraction on an early computer.' },
    { year: '1961', icon: '🔭', era: 1, sec: 6, title: 'Confocal resonator', text: 'Gary Boyd and James Gordon analyse resonators with curved mirrors.' },
    { year: '1965', icon: '↗️', era: 1, sec: 7, title: 'Unstable resonators', text: 'Anthony Siegman proposes unstable resonators for high-gain, high-power lasers.' },
    { year: '1966', icon: '📘', era: 1, sec: 7, title: 'Laser beams and resonators', text: 'Herwig Kogelnik and Tingye Li publish the classic review of resonator modes and beams.' },
    { year: '1988', icon: '⏱️', era: 2, sec: 8, title: 'Cavity ring-down', text: 'Anthony O’Keefe and David Deacon measure absorption from the decay time of light in a cavity.' },
    { year: '2015', icon: '🌊', era: 2, sec: 8, title: 'Gravitational waves', text: 'LIGO, whose arms are kilometre-long optical cavities, detects gravitational waves.' }
  ];
  FIG['fig-lz4-timeline'] = function (figEl) {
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
     Figure: Fabry–Perot transmission
     ----------------------------------------------------------------------- */
  FIG['fig-lz4-fp'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var R = 0.9, L = 15;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lz4-fp-r', label: 'Mirror reflectivity R', min: 0.1, max: 0.99, step: 0.01, value: R, unit: '', onChange: function (x) { R = x; draw(); } });
    FIG.slider(ctr, { id: 'lz4-fp-l', label: 'Mirror spacing L', min: 5, max: 50, step: 1, value: L, unit: ' cm', onChange: function (x) { L = x; draw(); } });
    var out = readout(container);
    function draw() {
      var fsr = CL / (2 * L / 100) / 1e9, F = Math.PI * Math.sqrt(R) / (1 - R), cf = 4 * R / Math.pow(1 - R, 2), c = C(), A = newSVG(svgWrap, container, 240, 'Transmission of a Fabry–Perot cavity against frequency'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 30, B: 200, x0: 0, x1: 5, y0: 0, y1: 1.1, xl: 'frequency (GHz, offset)', yl: 'transmission', xt: [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5']], yt: [[0, '0'], [0.5, '0.5'], [1, '1']] }, W), ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, function (f) { var d = 2 * Math.PI * f / fsr; return 1 / (1 + cf * Math.pow(Math.sin(d / 2), 2)); }, { stroke: PURPLE, 'stroke-width': 2 }, 1600);
      if (fsr < 4.5) { var y = o.T - 10; arrow(svg, ax.X(fsr * 1) + 4, y, ax.X(fsr * 2) - 4, y, AMBER, 1.5, 6); arrow(svg, ax.X(fsr * 2) - 4, y, ax.X(fsr * 1) + 4, y, AMBER, 1.5, 6); txt(svg, ax.X(fsr * 1.5), y - 4, 'FSR', { size: fs(9), fill: AMBER, weight: 700 }); }
      out.innerHTML = 'Light bouncing between two mirrors interferes with itself. Only frequencies for which a whole number of half-wavelengths fits between the mirrors build up and pass through; others cancel. The transmission peaks are spaced by the <strong>free spectral range</strong> c/2L = <strong>' + num(fsr * 1000, 0) + ' MHz</strong>. Their sharpness is set by the <strong>finesse</strong> F = π√R/(1 − R) = <strong>' + num(F, 1) + '</strong>, the ratio of spacing to width, so each peak is ' + num(fsr * 1000 / F, 1) + ' MHz wide. Higher reflectivity means more round trips and sharper resonances. Fabry and Perot used such plates as a high-resolution spectrometer; a laser uses them to select and store light.' +
        NOTE + 'Ideal lossless mirrors of equal reflectivity; Airy transmission function.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: longitudinal modes under a gain curve
     ----------------------------------------------------------------------- */
  FIG['fig-lz4-modes'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var L = 30, g = 1.6;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lz4-md-l', label: 'Cavity length', min: 5, max: 150, step: 1, value: L, unit: ' cm', onChange: function (x) { L = x; draw(); } });
    FIG.slider(ctr, { id: 'lz4-md-g', label: 'Peak gain / loss', min: 0.5, max: 4, step: 0.05, value: g, unit: '', onChange: function (x) { g = x; draw(); } });
    var out = readout(container);
    function draw() {
      var fsr = CL / (2 * L / 100) / 1e9, D = 1.5, c = C(), A = newSVG(svgWrap, container, 250, 'Gain curve of a helium–neon laser with the cavity modes and the loss line'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 210, x0: -2.5, x1: 2.5, y0: 0, y1: 4.2, xl: 'frequency offset from line centre (GHz)', yl: 'gain / loss', xt: [[-2, '−2'], [-1, '−1'], [0, '0'], [1, '1'], [2, '2']], yt: [[1, '1'], [2, '2'], [3, '3'], [4, '4']] }, W), ax = plotAxes(svg, c, fs, o);
      var G = function (f) { return g * gaus(f, 0, D); };
      el('line', { x1: o.L, y1: ax.Y(1), x2: o.R, y2: ax.Y(1), stroke: RED, 'stroke-width': 2, 'stroke-dasharray': '5 3' }, svg); txt(svg, o.R - 4, ax.Y(1) - 5, 'cavity loss (threshold)', { size: fs(9), fill: RED, anchor: 'end' });
      fplot(svg, ax, o, G, { stroke: GREEN, 'stroke-width': 2.4 }, 300);
      var n = 0, off = 0.17 * fsr;
      for (var k = -40; k <= 40; k++) { var f = k * fsr + off; if (f < -2.5 || f > 2.5) continue; var on = G(f) > 1; if (on) n++; el('line', { x1: ax.X(f), y1: ax.Y(0), x2: ax.X(f), y2: ax.Y(on ? Math.min(4.1, G(f)) : 0.35), stroke: on ? PURPLE : c.muted, 'stroke-width': on ? 3 : 1.4 }, svg); }
      var bw = 0; for (var x = -2.5; x <= 2.5; x += 0.005) if (G(x) > 1) bw += 0.005;
      out.innerHTML = 'A cavity of length L supports <strong>longitudinal modes</strong> at frequencies q·c/2L, spaced by ' + num(fsr * 1000, 0) + ' MHz here. The gain medium amplifies only within its gain curve: here the Doppler-broadened neon line about 1.5 GHz wide. A mode can lase only where the gain exceeds the cavity losses, a range of ' + num(bw, 2) + ' GHz. With L = ' + L + ' cm, <strong>' + n + ' mode' + (n === 1 ? '' : 's') + '</strong> lie above threshold (purple). Short cavities space the modes widely, so a 10 cm helium–neon laser often runs on one or two; long cavities run on many, which matters for the mode-locking of Part 7.' +
        NOTE + 'Gaussian gain of 1.5 GHz FWHM; mode comb offset arbitrarily from line centre.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: photon lifetime and ring-down
     ----------------------------------------------------------------------- */
  FIG['fig-lz4-ring'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var R = 0.99, L = 50, absb = 0;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lz4-rd-r', label: 'Mirror reflectivity R', min: -4, max: -0.5, step: 0.05, value: -2, unit: '', onChange: function (x) { R = 1 - Math.pow(10, x); draw(); } });
    FIG.slider(ctr, { id: 'lz4-rd-a', label: 'Absorption inside (ppm per pass)', min: 0, max: 2000, step: 10, value: absb, unit: '', onChange: function (x) { absb = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'lz4-rd-r', (1 - R < 0.001 ? num(R * 100, 3) : num(R * 100, 2)) + '%');
      var lossRT = 1 - R * R * Math.pow(1 - absb * 1e-6, 2), trt = 2 * L / 100 / CL, tau = trt / -Math.log(1 - lossRT), tau0 = trt / -Math.log(R * R), Q = 2 * Math.PI * (CL / 633e-9) * tau;
      var Tm = 5 * tau0, c = C(), A = newSVG(svgWrap, container, 240, 'Light intensity decaying in a cavity after the input is switched off'), svg = A.svg, fs = A.fs, W = A.W;
      var us = Tm * 1e6, o = wide({ L: 54, R: W - 16, T: 14, B: 200, x0: 0, x1: us, y0: 0, y1: 1.05, xl: 'time after switch-off (µs)', yl: 'intensity', xt: [[0, '0'], [us / 2, num(us / 2, us < 1 ? 3 : 1)], [us, num(us, us < 1 ? 3 : 1)]], yt: [[0, '0'], [0.5, '0.5'], [1, '1']] }, W), ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, function (t) { return Math.exp(-t * 1e-6 / tau0); }, { stroke: c.muted, 'stroke-width': 1.4, 'stroke-dasharray': '4 3' }, 200);
      var steps = Math.min(400, Math.floor(Tm / trt)), pts = [[ax.X(0), ax.Y(1)]], I = 1; for (var k = 1; k <= steps; k++) { var t = k * trt * 1e6; pts.push([ax.X(t), ax.Y(I)]); I *= (1 - lossRT); pts.push([ax.X(t), ax.Y(I)]); } if (steps < 400) polyline(svg, pts, { stroke: PURPLE, 'stroke-width': 2 }); else fplot(svg, ax, o, function (t) { return Math.exp(-t * 1e-6 / tau); }, { stroke: PURPLE, 'stroke-width': 2 }, 300);
      vleg(svg, [[c.muted, 'empty cavity', '4 3'], [PURPLE, 'with absorber']], o.R - 130, o.T + 8, fs, c.ink2);
      out.innerHTML = 'After the light source is switched off, the stored light leaks out a little at each mirror bounce. In a 50 cm cavity with R = ' + (num(R * 100, 2)) + '%, the <strong>photon lifetime</strong> is τ<sub>p</sub> ≈ ' + (tau * 1e6 < 1 ? num(tau * 1e9, 0) + ' ns' : num(tau * 1e6, 2) + ' µs') + ', during which light travels ' + (tau * CL < 1000 ? num(tau * CL, 0) + ' m' : num(tau * CL / 1000, 1) + ' km') + '. The quality factor Q = 2πντ<sub>p</sub> ≈ ' + sci(Q, 1) + ' at 633 nm. An absorbing gas inside shortens the decay: <strong>cavity ring-down spectroscopy</strong> measures absorption of a few parts per million per pass this way, immune to fluctuations in source intensity.' +
        NOTE + 'Two identical mirrors; staircase shows one step per round trip when resolvable.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: resonator stability and ray bouncing
     ----------------------------------------------------------------------- */
  FIG['fig-lz4-stab'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var R1 = 100, R2 = 100, L = 60;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lz4-st-1', label: 'Mirror 1 radius', min: 20, max: 300, step: 5, value: R1, unit: ' cm', onChange: function (x) { R1 = x; draw(); } });
    FIG.slider(ctr, { id: 'lz4-st-2', label: 'Mirror 2 radius', min: 20, max: 300, step: 5, value: R2, unit: ' cm', onChange: function (x) { R2 = x; draw(); } });
    FIG.slider(ctr, { id: 'lz4-st-l', label: 'Mirror spacing', min: 10, max: 260, step: 2, value: L, unit: ' cm', onChange: function (x) { L = x; draw(); } });
    var out = readout(container);
    function draw() {
      var g1 = 1 - L / R1, g2 = 1 - L / R2, st = g1 * g2 >= 0 && g1 * g2 <= 1, c = C(), A = newSVG(svgWrap, container, 300, 'A ray bouncing in a two-mirror cavity, and the g1–g2 stability diagram'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var cw = nar ? W - 30 : W * 0.55, x0 = 15, x1 = x0 + cw, yc = nar ? 70 : 140, hs = nar ? 50 : 100;
      var y = 0.15, a = 0.004, pts = [[x0, yc - y * hs]], esc = false, side = 1;
      for (var k = 0; k < 40 && !esc; k++) { y += a * L; var px = side === 1 ? x1 : x0; if (Math.abs(y) > 1) { esc = true; pts.push([px, yc - Math.max(-1.2, Math.min(1.2, y)) * hs]); break; } pts.push([px, yc - y * hs]); a -= 2 * y / (side === 1 ? R2 : R1); side = -side; }
      el('line', { x1: x0, y1: yc, x2: x1, y2: yc, stroke: c.faint, 'stroke-dasharray': '3 3' }, svg);
      [[x0, R1, 1], [x1, R2, -1]].forEach(function (m) { var sag = Math.min(14, 600 / m[1]); el('path', { d: 'M' + (m[0] - m[2] * 0) + ' ' + (yc - hs) + ' Q ' + (m[0] - m[2] * sag) + ' ' + yc + ' ' + m[0] + ' ' + (yc + hs), fill: 'none', stroke: c.ink, 'stroke-width': 4 }, svg); });
      polyline(svg, pts, { stroke: st ? GREEN : RED, 'stroke-width': 1.4, 'stroke-opacity': 0.8 });
      var o = nar ? { L: 60, R: W - 40, T: 140, B: 280 } : { L: W * 0.64, R: W - 20, T: 30, B: 260 };
      o.x0 = -2; o.x1 = 2; o.y0 = -2; o.y1 = 2; o.xl = 'g₁ = 1 − L/R₁'; o.yl = 'g₂ = 1 − L/R₂'; o.xt = [[-2, '−2'], [-1, '−1'], [0, '0'], [1, '1'], [2, '2']]; o.yt = [[-1, '−1'], [0, '0'], [1, '1']];
      var ax = plotAxes(svg, c, fs, o);
      [1, -1].forEach(function (sg) { var P = []; for (var gx = 0.02; gx <= 2; gx += 0.02) P.push([ax.X(sg * gx), ax.Y(sg * Math.min(2, 1 / gx))]); P.push([ax.X(sg * 2), ax.Y(0)]); P.push([ax.X(0), ax.Y(0)]); P.push([ax.X(0), ax.Y(sg * 2)]); el('polygon', { points: P.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: GREEN, 'fill-opacity': 0.18 }, svg); });
      el('circle', { cx: ax.X(Math.max(-2, Math.min(2, g1))), cy: ax.Y(Math.max(-2, Math.min(2, g2))), r: 7, fill: st ? GREEN : RED, stroke: c.ink }, svg);
      txt(svg, ax.X(0.3), ax.Y(1.6) + 4, 'stable', { size: fs(9), fill: GREEN, weight: 700 });
      out.innerHTML = 'A ray launched slightly off axis bounces between the mirrors. Curved mirrors refocus it each time, and the cavity is <strong>stable</strong> if rays stay trapped forever, which ray-transfer matrices show happens when 0 ≤ g₁g₂ ≤ 1 (shaded). Here g₁ = ' + num(g1, 2) + ', g₂ = ' + num(g2, 2) + ', g₁g₂ = ' + num(g1 * g2, 2) + ': the cavity is <strong>' + (st ? 'stable' : 'unstable') + '</strong>' + (st ? ' and the ray stays near the axis.' : ' and the ray walks out after a few bounces.') + ' Plane parallel mirrors (g = 1) and the confocal cavity (L = R, g = 0) sit on the edge of stability and are sensitive to misalignment. Try L = R₁ + R₂ (the concentric limit).' +
        NOTE + 'Paraxial ray tracing with an exaggerated vertical scale.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-lz4'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The free spectral range of a cavity of length L is…', options: ['c/2L', 'c/L', '2L/c', 'L/c'], answer: 0, explanation: 'Round-trip resonance.' },
      { question: 'Finesse increases with…', options: ['Mirror reflectivity', 'Cavity length', 'Temperature', 'Absorption'], answer: 0, explanation: 'F = π√R/(1−R).' },
      { question: 'A 15 cm cavity has FSR…', options: ['1 GHz', '1 MHz', '10 GHz', '100 kHz'], answer: 0, explanation: 'c/0.3 m.' },
      { question: 'A laser can oscillate on modes where…', options: ['Gain exceeds loss', 'Loss exceeds gain', 'Gain is zero', 'Mirrors are absent'], answer: 0, explanation: 'Threshold.' },
      { question: 'Shorter cavities have…', options: ['Fewer modes under the gain curve', 'More modes', 'No modes', 'Infinite FSR'], answer: 0, explanation: 'Wider spacing.' },
      { question: 'Photon lifetime grows with…', options: ['Higher reflectivity', 'Lower reflectivity', 'Absorption', 'Shorter cavity only'], answer: 0, explanation: 'Fewer losses per pass.' },
      { question: 'Cavity ring-down spectroscopy measures absorption via…', options: ['Decay time', 'Colour', 'Peak power', 'Polarisation'], answer: 0, explanation: 'O’Keefe and Deacon, 1988.' },
      { question: 'The stability condition is…', options: ['0 ≤ g₁g₂ ≤ 1', 'g₁g₂ > 1', 'g₁ = g₂ = 2', 'g₁g₂ < 0'], answer: 0, explanation: 'Ray confinement.' },
      { question: 'A confocal cavity has…', options: ['L = R', 'L = 2R', 'Flat mirrors', 'No mirrors'], answer: 0, explanation: 'g = 0.' },
      { question: 'Unstable resonators are useful for…', options: ['High-gain, high-power lasers', 'Low-gain gas lasers', 'Clocks', 'Fibres'], answer: 0, explanation: 'Siegman, 1965.' }
    ]);
  };
})();
