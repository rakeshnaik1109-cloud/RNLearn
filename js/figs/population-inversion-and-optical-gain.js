/* ==========================================================================
   RNLearn — Lasers and Light–Matter Interaction | Population Inversion and Optical Gain, Part 3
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
  var SER_PART = 3;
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
    { name: 'Pumping schemes', color: '#b45309' },
    { name: 'First lasers', color: '#dc2626' },
    { name: 'Amplifiers', color: '#2563eb' }
  ];
  var EVENTS = [
    { year: '1956', icon: '🧊', era: 0, sec: 4, title: 'Three-level maser', text: 'Nicolaas Bloembergen proposes pumping a three-level solid-state system to obtain inversion.' },
    { year: '1960', icon: '🔴', era: 1, sec: 4, title: 'Ruby laser', text: 'Theodore Maiman’s ruby laser works as a three-level system pumped by a flashlamp.' },
    { year: '1960', icon: '🟣', era: 1, sec: 5, title: 'First four-level laser', text: 'Peter Sorokin and Mirek Stevenson make uranium-doped calcium fluoride lase.' },
    { year: '1961', icon: '🟠', era: 1, sec: 5, title: 'Helium–neon laser', text: 'Ali Javan, William Bennett and Donald Herriott build the first gas laser and the first continuous laser.' },
    { year: '1963', icon: '📈', era: 2, sec: 7, title: 'Amplifier theory', text: 'Lee Frantz and John Nodvik describe how pulses grow and saturate in a laser amplifier.' },
    { year: '1964', icon: '💎', era: 1, sec: 5, title: 'Nd:YAG', text: 'Joseph Geusic, Horacio Marcos and LeGrand Van Uitert demonstrate the neodymium-doped garnet laser.' },
    { year: '1987', icon: '🌐', era: 2, sec: 8, title: 'Erbium fibre amplifier', text: 'Groups at Southampton and Bell Labs demonstrate erbium-doped fibre amplifiers for 1.5 µm light.' }
  ];
  FIG['fig-lz3-timeline'] = function (figEl) {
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
     Figure: three- and four-level systems
     ----------------------------------------------------------------------- */
  FIG['fig-lz3-lev'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var four = false, P = 0.3;
    var svgWrap = div('', container);
    var act = buttons(container, ['Three-level (ruby)', 'Four-level (Nd:YAG)'], function (q) { four = q === 1; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lz3-lv-p', label: 'Pump rate × lifetime (log scale)', min: -2, max: 2, step: 0.02, value: Math.log10(P), unit: '', onChange: function (x) { P = Math.pow(10, x); draw(); } });
    var out = readout(container);
    function pops(p, f) { var n2 = p / (1 + p); return f ? { up: n2, low: 0, gnd: 1 - n2, inv: n2 } : { up: n2, low: 1 - n2, gnd: 1 - n2, inv: (p - 1) / (p + 1) }; }
    function draw() {
      setVal(container, 'lz3-lv-p', P < 1 ? num(P, 2) : num(P, 1));
      var q = pops(P, four), c = C(), A = newSVG(svgWrap, container, 270, 'Energy-level scheme with populations, and inversion against pump rate'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var x0 = nar ? 20 : W / 2 - 320, lw = 110, Y = four ? [230, 180, 90, 40] : [230, 230, 90, 40];
      var levels = four ? [[0, 'ground', q.gnd], [1, 'lower laser level', q.low], [2, 'upper laser level', q.up], [3, 'pump band', 0]] : [[0, 'ground = lower laser level', q.gnd], [2, 'upper laser level', q.up], [3, 'pump band', 0]];
      levels.forEach(function (L) { var y = Y[L[0]]; el('line', { x1: x0, y1: y, x2: x0 + lw, y2: y, stroke: c.ink, 'stroke-width': 2.5 }, svg); if (L[2] > 0.002) el('rect', { x: x0 + 4, y: y - 18 * L[2] - 1, width: (lw - 8) * Math.min(1, L[2]), height: 18 * L[2], fill: L[0] === 2 ? GREEN : BLUE, 'fill-opacity': 0.6 }, svg); txt(svg, x0 + lw + 6, y + 4, L[1] + (L[0] < 3 ? ' (' + pct(L[2], 0) + ')' : ''), { size: fs(9), fill: c.ink2, anchor: 'start' }); });
      arrow(svg, x0 + 20, Y[0] - 3, x0 + 20, Y[3] + 4, BLUE, 2.5, 8); txt(svg, x0 + 14, (Y[0] + Y[3]) / 2, 'pump', { size: fs(9), fill: BLUE, anchor: 'end' });
      arrow(svg, x0 + 60, Y[3] + 2, x0 + 60, Y[2] - 4, c.muted, 1.5, 6); txt(svg, x0 + 66, (Y[3] + Y[2]) / 2 + 4, 'fast', { size: fs(8), fill: c.muted, anchor: 'start' });
      arrow(svg, x0 + 90, Y[2] + 3, x0 + 90, Y[1] - 4, RED, 3, 9); txt(svg, x0 + 96, (Y[2] + Y[1]) / 2 + 4, 'laser', { size: fs(9), fill: RED, anchor: 'start', weight: 700 });
      if (four) { arrow(svg, x0 + 60, Y[1] + 2, x0 + 60, Y[0] - 4, c.muted, 1.5, 6); txt(svg, x0 + 66, (Y[1] + Y[0]) / 2 + 4, 'fast', { size: fs(8), fill: c.muted, anchor: 'start' }); }
      if (!nar) {
        var o = { L: W / 2 + 40, R: W - 16, T: 20, B: 220, x0: -2, x1: 2, y0: -1, y1: 1, xl: 'pump rate × lifetime (log scale)', yl: 'inversion (N₂ − N₁)/N', xt: [[-2, '0.01'], [-1, '0.1'], [0, '1'], [1, '10'], [2, '100']], yt: [[-1, '−1'], [0, '0'], [1, '1']] }, ax = plotAxes(svg, c, fs, o);
        el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.border }, svg);
        fplot(svg, ax, o, function (x) { return pops(Math.pow(10, x), false).inv; }, { stroke: AMBER, 'stroke-width': four ? 1.4 : 2.6, 'stroke-dasharray': four ? '4 3' : 'none' }, 200);
        fplot(svg, ax, o, function (x) { return pops(Math.pow(10, x), true).inv; }, { stroke: GREEN, 'stroke-width': four ? 2.6 : 1.4, 'stroke-dasharray': four ? 'none' : '4 3' }, 200);
        el('circle', { cx: ax.X(Math.log10(P)), cy: ax.Y(q.inv), r: 6, fill: four ? GREEN : AMBER, stroke: c.ink }, svg);
        vleg(svg, [[AMBER, 'three-level'], [GREEN, 'four-level']], o.L + 8, o.T + 8, fs, c.ink2);
      }
      out.innerHTML = (four ? 'In a <strong>four-level</strong> system the laser ends on a level above the ground state that empties almost instantly. Any upper-level population is already an inversion, so gain appears at the weakest pumping. Neodymium in YAG crystal, the helium–neon laser and most practical lasers work this way.' : 'In a <strong>three-level</strong> system, as in ruby, the laser transition ends on the ground state, where all atoms start. More than half of all atoms must be pumped up before there is any gain, which needs a pump rate above 1/τ: Maiman needed an intense flashlamp.') + ' Here the inversion is <strong>' + (q.inv >= 0 ? '+' : '') + num(q.inv * 100, 0) + '%</strong> of all atoms: ' + (q.inv > 0 ? 'the medium amplifies.' : 'the medium still absorbs.') +
        NOTE + 'Steady-state rate equations with instantaneous fast decays; populations as fractions of all atoms.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: amplification along a medium with saturation
     ----------------------------------------------------------------------- */
  FIG['fig-lz3-amp'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var g0 = 0.5, I0 = -3;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lz3-am-g', label: 'Small-signal gain g₀', min: 0.05, max: 1.5, step: 0.05, value: g0, unit: ' /cm', onChange: function (x) { g0 = x; draw(); } });
    FIG.slider(ctr, { id: 'lz3-am-i', label: 'Input I/I_sat (log)', min: -5, max: 1, step: 0.1, value: I0, unit: '', onChange: function (x) { I0 = x; draw(); } });
    var out = readout(container);
    function prop(I, L) { var pts = [[0, I]], dz = 0.02; for (var z = 0; z < L; z += dz) { var k1 = g0 * I / (1 + I); var Im = I + dz / 2 * k1; var k2 = g0 * Im / (1 + Im); I += dz * k2; pts.push([z + dz, I]); } return pts; }
    function draw() {
      setVal(container, 'lz3-am-i', sci(Math.pow(10, I0), 1));
      var L = 20, pts = prop(Math.pow(10, I0), L), Iout = pts[pts.length - 1][1], G = Iout / Math.pow(10, I0), c = C(), A = newSVG(svgWrap, container, 250, 'Intensity growing along an amplifier, exponentially at first and then linearly once saturated'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 210, x0: 0, x1: L, y0: -5, y1: 3, xl: 'distance into medium (cm)', yl: 'log₁₀(I/I_sat)', xt: [[0, '0'], [5, '5'], [10, '10'], [15, '15'], [20, '20']], yt: [[-4, '−4'], [-2, '−2'], [0, '0'], [2, '2']] }, W), ax = plotAxes(svg, c, fs, o);
      el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: RED, 'stroke-dasharray': '4 3' }, svg); txt(svg, o.R - 4, ax.Y(0) - 5, 'I = I_sat', { size: fs(9), fill: RED, anchor: 'end' });
      fplot(svg, ax, o, function (z) { return I0 + g0 * z / Math.LN10; }, { stroke: c.faint, 'stroke-width': 1.4, 'stroke-dasharray': '3 3' }, 100);
      polyline(svg, pts.map(function (p) { return [ax.X(p[0]), ax.Y(Math.max(-5, Math.min(3, Math.log10(p[1]))))]; }), { stroke: PURPLE, 'stroke-width': 2.6 });
      vleg(svg, [[c.faint, 'unsaturated e^(g₀z)', '3 3'], [PURPLE, 'with saturation']], o.L + 8, o.T + 8, fs, c.ink2);
      out.innerHTML = 'In an inverted medium, intensity grows as dI/dz = gI, where the gain coefficient g = σ(N₂ − N₁). For weak light g = g₀ and growth is <strong>exponential</strong>: on a log scale a straight line. But stimulated emission uses up the inversion. Once the intensity approaches the <strong>saturation intensity</strong> I<sub>sat</sub> = hν/(στ), the gain falls as g₀/(1 + I/I<sub>sat</sub>) and growth becomes linear: the medium can add only a fixed amount of power per centimetre. Over 20 cm the total gain here is <strong>' + (G > 1e4 ? sci(G, 1) : num(G, 0)) + '×</strong> (' + num(10 * Math.log10(G), 1) + ' dB). Weak signals get the full gain; strong ones extract the stored energy.' +
        NOTE + 'Homogeneously broadened amplifier, dI/dz = g₀I/(1 + I/I_sat), integrated numerically.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: pumping a four-level medium in time
     ----------------------------------------------------------------------- */
  FIG['fig-lz3-pump'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var tau = 230, tp = 200;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lz3-pp-t', label: 'Upper-level lifetime τ', min: 1, max: 1000, step: 1, value: tau, unit: ' µs', onChange: function (x) { tau = x; draw(); } });
    FIG.slider(ctr, { id: 'lz3-pp-p', label: 'Pump pulse duration', min: 10, max: 1000, step: 10, value: tp, unit: ' µs', onChange: function (x) { tp = x; draw(); } });
    var out = readout(container);
    function draw() {
      var T = 1500, dt = 1, n = 0, pts = [], pumped = 0, mx = 0, tm = 0, Rp = 1 / tp;
      for (var t = 0; t <= T; t += dt) { var R = t < tp ? Rp : 0, ek = Math.exp(-dt / tau); n = n * ek + R * tau * (1 - ek); pumped += R * dt; pts.push([t, n]); if (n > mx) { mx = n; tm = t; } }
      var c = C(), A = newSVG(svgWrap, container, 240, 'Upper-level population during and after a pump pulse'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 200, x0: 0, x1: T, y0: 0, y1: 1.05, xl: 'time (µs)', yl: 'stored / pumped', xt: [[0, '0'], [500, '500'], [1000, '1000'], [1500, '1500']], yt: [[0, '0'], [0.5, '0.5'], [1, '1']] }, W), ax = plotAxes(svg, c, fs, o);
      el('rect', { x: ax.X(0), y: o.T, width: ax.X(tp) - ax.X(0), height: o.B - o.T, fill: BLUE, 'fill-opacity': 0.1 }, svg); txt(svg, ax.X(tp / 2), o.T + 12, 'pump on', { size: fs(9), fill: BLUE });
      polyline(svg, pts.map(function (p) { return [ax.X(p[0]), ax.Y(p[1])]; }), { stroke: GREEN, 'stroke-width': 2.6 });
      el('circle', { cx: ax.X(tm), cy: ax.Y(mx), r: 6, fill: AMBER, stroke: c.ink }, svg);
      out.innerHTML = 'A pump deposits energy in the upper laser level while spontaneous emission drains it with lifetime τ. With τ = ' + num(tau, 0) + ' µs and a ' + tp + ' µs pump pulse, at most <strong>' + pct(mx, 0) + '</strong> of the pumped energy is stored at once, reached at ' + tm + ' µs. A long lifetime lets the medium act as an energy <strong>reservoir</strong>: neodymium (about 230 µs) and erbium (about 10 ms) store well, which is what makes Q-switched giant pulses (Part 7) and fibre amplifiers possible. Dyes and semiconductors, with nanosecond lifetimes, store almost nothing and must be pumped continuously.' +
        NOTE + 'dN/dt = R − N/τ with a square pump pulse; normalised to the total pumped.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: erbium-like gain spectrum
     ----------------------------------------------------------------------- */
  FIG['fig-lz3-edfa'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var f = 0.6;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lz3-ed-f', label: 'Fraction of ions excited', min: 0, max: 1, step: 0.01, value: f, unit: '', onChange: function (x) { f = x; draw(); } });
    var out = readout(container);
    function sa(l) { return 1.0 * gaus(l, 1530, 14) + 0.45 * gaus(l, 1500, 40) + 0.2 * gaus(l, 1550, 25); }
    function se(l) { return 1.0 * gaus(l, 1532, 14) + 0.35 * gaus(l, 1555, 40) + 0.15 * gaus(l, 1510, 25); }
    function draw() {
      setVal(container, 'lz3-ed-f', pct(f, 0));
      var c = C(), A = newSVG(svgWrap, container, 270, 'Model absorption and emission cross sections, and the gain spectrum for a chosen fraction of excited ions'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 100, x0: 1460, x1: 1620, y0: 0, y1: 1.2, xl: '', yl: 'cross section', xt: [], yt: [] }, W), ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, sa, { stroke: BLUE, 'stroke-width': 2 }, 200); fplot(svg, ax, o, se, { stroke: RED, 'stroke-width': 2 }, 200);
      vleg(svg, [[BLUE, 'absorption σa'], [RED, 'emission σe']], o.R - 120, o.T + 8, fs, c.ink2);
      var gm = 0.05; for (var ll = 1460; ll <= 1620; ll += 2) gm = Math.max(gm, Math.abs(f * se(ll) - (1 - f) * sa(ll)));
      var o2 = wide({ L: 54, R: W - 16, T: 130, B: 230, x0: 1460, x1: 1620, y0: -gm * 1.15, y1: gm * 1.15, xl: 'wavelength (nm)', yl: 'net gain', xt: [[1480, '1480'], [1520, '1520'], [1560, '1560'], [1600, '1600']], yt: [[0, '0']] }, W), ax2 = plotAxes(svg, c, fs, o2);
      el('line', { x1: o2.L, y1: ax2.Y(0), x2: o2.R, y2: ax2.Y(0), stroke: c.border }, svg);
      var gfun = function (l) { return f * se(l) - (1 - f) * sa(l); };
      fplot(svg, ax2, o2, function (l) { return Math.max(0, gfun(l)) || NaN; }, { stroke: GREEN, 'stroke-width': 2.8 }, 300);
      fplot(svg, ax2, o2, function (l) { return Math.min(0, gfun(l)) || NaN; }, { stroke: RED, 'stroke-width': 2.8 }, 300);
      txt(svg, o2.R - 4, o2.T + 10, 'gain', { size: fs(9), fill: GREEN, anchor: 'end' }); txt(svg, o2.R - 4, o2.B - 4, 'loss', { size: fs(9), fill: RED, anchor: 'end' });
      var pos = 0; for (var l = 1460; l <= 1620; l += 1) if (gfun(l) > 0) pos++;
      out.innerHTML = 'Erbium ions in glass fibre amplify the 1.5 µm light used in long-distance communication. Their absorption and emission spectra overlap, so the net gain at each wavelength is σ<sub>e</sub>N₂ − σ<sub>a</sub>N₁. With ' + pct(f, 0) + ' of ions excited, the fibre ' + (pos === 0 ? 'absorbs at every wavelength shown.' : 'amplifies over about <strong>' + pos + ' nm</strong> of the band.') + ' Because emission extends to longer wavelengths than absorption, gain appears there first, even with less than half the ions excited: such <strong>quasi-three-level</strong> media need not be fully inverted. Erbium-doped fibre amplifiers, demonstrated in 1987, let signals cross oceans without conversion to electronics.' +
        NOTE + 'Model cross sections with erbium-like shapes; not measured data.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-lz3'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Net gain requires…', options: ['N₂ > N₁', 'N₁ > N₂', 'N₂ = 0', 'High temperature'], answer: 0, explanation: 'Population inversion.' },
      { question: 'In a three-level laser the lower laser level is…', options: ['The ground state', 'Empty', 'The pump band', 'Above the upper level'], answer: 0, explanation: 'Ruby.' },
      { question: 'A three-level laser needs what fraction of atoms excited for gain?', options: ['More than half', 'Any', 'Less than 1%', 'Exactly 10%'], answer: 0, explanation: 'N₂ > N₁ = N − N₂.' },
      { question: 'Four-level lasers are easier because…', options: ['The lower laser level empties quickly', 'They need no pump', 'They have no lifetime', 'They use only two levels'], answer: 0, explanation: 'N₁ ≈ 0.' },
      { question: 'Small-signal amplification is…', options: ['Exponential with distance', 'Linear', 'Constant', 'Oscillating'], answer: 0, explanation: 'e^(g₀z).' },
      { question: 'Saturated gain falls as…', options: ['g₀/(1 + I/I_sat)', 'g₀·I', 'g₀ e^I', 'Constant'], answer: 0, explanation: 'Homogeneous saturation.' },
      { question: 'A long upper-level lifetime lets a medium…', options: ['Store energy', 'Lase faster', 'Avoid pumping', 'Absorb less'], answer: 0, explanation: 'Reservoir.' },
      { question: 'Erbium fibre amplifiers work near…', options: ['1.5 µm', '633 nm', '10.6 µm', '400 nm'], answer: 0, explanation: 'Telecom band.' },
      { question: 'The first continuous laser was…', options: ['Helium–neon', 'Ruby', 'Nd:YAG', 'Diode'], answer: 0, explanation: 'Javan et al., 1961.' },
      { question: 'Saturation intensity is…', options: ['hν/(στ)', 'στ/hν', 'hν·τ', 'σ/hν'], answer: 0, explanation: 'Photons per area per lifetime.' }
    ]);
  };
})();
