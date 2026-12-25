/* ==========================================================================
   RNLearn — How Brains Compute | Attractor Networks and Memory, Part 8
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
  /* How Brains Compute shared helpers */
  function vleg(svg, items, x, y, fs, col) { items.forEach(function (q, i) { var yy = y + i * 16; el('line', { x1: x, y1: yy, x2: x + 18, y2: yy, stroke: q[0], 'stroke-width': 2.4, 'stroke-dasharray': q[2] || 'none' }, svg); txt(svg, x + 24, yy + 4, q[1], { size: fs(9), fill: col, anchor: 'start' }); }); }
  function wide(o, W, pw, l) { if (W > 700) { pw = pw || 640; o.L = (W - pw) / 2 + (l || 50); o.R = o.L + pw - (l || 50) - 14; } return o; }
  function pct(x, d) { return (100 * x).toFixed(d === undefined ? 1 : d) + '%'; }
  function npdf(x, m, s) { return Math.exp(-0.5 * (x - m) * (x - m) / (s * s)) / (s * Math.sqrt(2 * Math.PI)); }
  function fsub(s) { return String(s).replace(/(\D)(\d+)/g, function (m, a, d) { return a + d.split('').map(function (x) { return '₀₁₂₃₄₅₆₇₈₉'[+x]; }).join(''); }); }
  function polyline(svg, pts, attrs) { var a = attrs || {}; a.points = pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '); a.fill = a.fill || 'none'; return el('polyline', a, svg); }
  // Hodgkin–Huxley squid axon (modern convention, rest about −65 mV). I(t) in µA/cm², returns {t, V, m, h, n, spikes}
  function hhSim(Ifun, T, dt, o) {
    o = o || {}; var gNa = o.gNa === undefined ? 120 : o.gNa, gK = o.gK === undefined ? 36 : o.gK, gL = 0.3, ENa = 50, EK = -77, EL = -54.4, Cm = 1, temp = o.phi || 1;
    function am(V) { var x = V + 40; return Math.abs(x) < 1e-6 ? 1 : 0.1 * x / (1 - Math.exp(-x / 10)); }
    function bm(V) { return 4 * Math.exp(-(V + 65) / 18); }
    function ah(V) { return 0.07 * Math.exp(-(V + 65) / 20); }
    function bh(V) { return 1 / (1 + Math.exp(-(V + 35) / 10)); }
    function an(V) { var x = V + 55; return Math.abs(x) < 1e-6 ? 0.1 : 0.01 * x / (1 - Math.exp(-x / 10)); }
    function bn(V) { return 0.125 * Math.exp(-(V + 65) / 80); }
    var V = -65, m = am(V) / (am(V) + bm(V)), h = ah(V) / (ah(V) + bh(V)), n = an(V) / (an(V) + bn(V));
    var r = { t: [], V: [], m: [], h: [], n: [], INa: [], IK: [], spikes: [] }, up = false;
    for (var t = 0; t <= T; t += dt) {
      var INa = gNa * m * m * m * h * (V - ENa), IK = gK * n * n * n * n * (V - EK), IL = gL * (V - EL);
      r.t.push(t); r.V.push(V); r.m.push(m); r.h.push(h); r.n.push(n); r.INa.push(INa); r.IK.push(IK);
      var dV = (Ifun(t) - INa - IK - IL) / Cm;
      m += dt * temp * (am(V) * (1 - m) - bm(V) * m); h += dt * temp * (ah(V) * (1 - h) - bh(V) * h); n += dt * temp * (an(V) * (1 - n) - bn(V) * n);
      V += dt * dV;
      if (!up && V > 0) { up = true; r.spikes.push(t); } if (up && V < -30) up = false;
    }
    return r;
  }
  // leaky integrate-and-fire: tau ms, R MΩ, I(t) nA; returns {t, V, spikes}
  function lifSim(Ifun, T, dt, o) {
    o = o || {}; var tau = o.tau || 20, R = o.R || 10, El = -70, Vth = o.Vth || -54, Vr = o.Vr || -70, ref = o.ref || 2, noise = o.noise || 0, rr = o.rng;
    var V = El, last = -1e9, r = { t: [], V: [], spikes: [] };
    for (var t = 0; t <= T; t += dt) {
      if (t - last < ref) V = Vr; else { V += dt / tau * (El - V + R * Ifun(t)) + (noise ? noise * Math.sqrt(dt) * gauss(rr) : 0); }
      if (V >= Vth) { r.t.push(t); r.V.push(20); r.spikes.push(t); V = Vr; last = t; continue; }
      r.t.push(t); r.V.push(V);
    }
    return r;
  }

  /* Series map */
  var SER_PART = 8;
  var SER_SLUGS = ['the-brain-as-a-computer', 'the-neurons-electrical-life', 'spikes-hodgkin-huxley-and-integrate-and-fire', 'synapses-and-dendritic-computation', 'the-neural-code', 'receptive-fields-and-vision', 'hebbian-learning-and-plasticity', 'attractor-networks-and-memory', 'reward-prediction-and-decisions', 'brains-and-machines'];
  var SER_PARTS = [
    ['The Brain as a Computer', 'Neurons, scale, energy budgets, wiring and how the brain differs from a digital computer.'],
    ['The Neuron’s Electrical Life', 'Ion gradients, the Nernst and Goldman equations, the membrane as an RC circuit and cable theory.'],
    ['Spikes: Hodgkin–Huxley and Integrate-and-Fire', 'The squid axon, ion channel gating, action potentials and simplified spiking models.'],
    ['Synapses and Dendritic Computation', 'Quantal release, synaptic currents, excitation and inhibition, and dendrites as computers.'],
    ['The Neural Code', 'Rate and timing codes, tuning curves, population vectors and information in spikes.'],
    ['Receptive Fields and Vision', 'Retinal centre–surround cells, Hubel and Wiesel, edge detectors and the visual hierarchy.'],
    ['Hebbian Learning and Plasticity', 'Hebb’s rule, long-term potentiation, spike-timing-dependent plasticity and stability.'],
    ['Attractor Networks and Memory', 'Hopfield networks, pattern completion, capacity, place cells and grid cells.'],
    ['Reward Prediction and Decisions', 'Dopamine and temporal-difference learning, evidence accumulation and speed–accuracy trade-offs.'],
    ['Brains and Machines', 'Deep networks and the cortex, predictive coding, neuromorphic chips and brain–computer interfaces.']
  ];
  var SER_SHORT = ['Computer', 'Membrane', 'Spikes', 'Synapses', 'Code', 'Vision', 'Learning', 'Memory', 'Decisions', 'Machines'];
  var SER_GROUPS = [[0, '#2563eb', 'Blue: neurons and synapses (Parts 1–4).'], [4, '#7c3aed', 'Purple: coding and perception (5–6).'], [6, '#0d9488', 'Teal: learning, memory and decisions (7–10).']];
  FIG['fig-br-map'] = function (figEl) {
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
    { name: 'Network theory', color: '#7c3aed' },
    { name: 'Maps in the brain', color: '#0d9488' },
    { name: 'Persistent activity', color: '#b45309' }
  ];
  var EVENTS = [
    { year: '1971', icon: '📍', era: 1, sec: 6, title: 'Place cells', text: 'John O’Keefe and Jonathan Dostrovsky find hippocampal neurons that fire when a rat is in a particular place.' },
    { year: '1982', icon: '🧲', era: 0, sec: 3, title: 'Hopfield network', text: 'John Hopfield shows that a network with symmetric Hebbian connections stores memories as stable states of an energy function.' },
    { year: '1985', icon: '📏', era: 0, sec: 5, title: 'Storage capacity', text: 'Daniel Amit, Hanoch Gutfreund and Haim Sompolinsky calculate that a Hopfield network stores about 0.14 patterns per neuron.' },
    { year: '1989', icon: '🧠', era: 2, sec: 7, title: 'Working memory', text: 'Shintaro Funahashi, Charles Bruce and Patricia Goldman-Rakic find prefrontal neurons that keep firing while a monkey remembers a location.' },
    { year: '1996', icon: '🧭', era: 1, sec: 7, title: 'Ring attractor', text: 'Kechen Zhang models head-direction cells as a ring of neurons holding a bump of activity.' },
    { year: '2005', icon: '🔷', era: 1, sec: 6, title: 'Grid cells', text: 'Torkel Hafting, May-Britt Moser, Edvard Moser and colleagues discover entorhinal neurons firing on a triangular grid.' },
    { year: '2014', icon: '🏅', era: 1, sec: 6, title: 'Nobel Prize', text: 'O’Keefe and the Mosers share the Nobel Prize in Physiology or Medicine for the brain’s positioning system.' }
  ];
  FIG['fig-br8-timeline'] = function (figEl) {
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

  /* shared: patterns on a 10 × 10 grid */
  var GP = 10;
  function pats() {
    var S = [
      ['..########', '.#........', '#.........', '#.........', '#.........', '#.........', '#.........', '.#........', '..########', '..........'],
      ['#........#', '#........#', '#........#', '#........#', '##########', '#........#', '#........#', '#........#', '#........#', '..........'],
      ['#........#', '.#......#.', '..#....#..', '...#..#...', '....##....', '....##....', '...#..#...', '..#....#..', '.#......#.', '#........#'],
      ['##########', '....##....', '....##....', '....##....', '....##....', '....##....', '....##....', '....##....', '....##....', '..........'],
      ['##########', '#........#', '#........#', '#........#', '#........#', '#........#', '#........#', '#........#', '##########', '..........']
    ];
    return S.map(function (rows) { var v = []; rows.forEach(function (r) { for (var i = 0; i < GP; i++) v.push(r[i] === '#' ? 1 : -1); }); return v; });
  }
  function hopW(P) { var n = P[0].length, Wm = []; for (var i = 0; i < n; i++) { Wm.push(new Float64Array(n)); for (var j = 0; j < n; j++) if (i !== j) { var s = 0; P.forEach(function (p) { s += p[i] * p[j]; }); Wm[i][j] = s / n; } } return Wm; }
  function energy(Wm, s) { var e = 0; for (var i = 0; i < s.length; i++) for (var j = 0; j < s.length; j++) e -= 0.5 * Wm[i][j] * s[i] * s[j]; return e; }
  function drawGrid(svg, s, x0, y0, cs, c) { for (var k = 0; k < s.length; k++) el('rect', { x: x0 + (k % GP) * cs, y: y0 + Math.floor(k / GP) * cs, width: cs - 1, height: cs - 1, fill: s[k] > 0 ? c.ink : c.surface, stroke: c.border, 'stroke-width': 0.5 }, svg); }

  /* -----------------------------------------------------------------------
     Figure: Hopfield recall
     ----------------------------------------------------------------------- */
  FIG['fig-br8-hop'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var P = pats(), which = 0, noise = 0.25, step = 0, seed = 1, np = 3;
    var svgWrap = div('', container);
    var act = buttons(container, ['Cue: C', 'Cue: H', 'Cue: X'], function (q) { which = q; act(q); step = 0; draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'br8-hp-n', label: 'Cue corruption', min: 0, max: 0.5, step: 0.01, value: noise, unit: '', onChange: function (x) { noise = x; draw(); } });
    FIG.slider(ctr, { id: 'br8-hp-u', label: 'Update sweeps', min: 0, max: 5, step: 1, value: 0, unit: '', onChange: function (x) { step = x; draw(); } });
    var b2 = div('', container); btn('New corruption', b2).addEventListener('click', function () { seed++; draw(); });
    var out = readout(container);
    function draw() {
      setVal(container, 'br8-hp-n', Math.round(noise * 100) + '%');
      var Wm = hopW(P.slice(0, np)), r = rng(seed), s = P[which].map(function (v) { return r() < noise ? -v : v; }), n = s.length, E = [energy(Wm, s)], snaps = [s.slice()];
      for (var sw = 0; sw < 5; sw++) { var ord = []; for (var i = 0; i < n; i++) ord.push(i); for (i = n - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = ord[i]; ord[i] = ord[j]; ord[j] = t; } ord.forEach(function (i) { var h = 0; for (var j = 0; j < n; j++) h += Wm[i][j] * s[j]; s[i] = h >= 0 ? 1 : -1; }); E.push(energy(Wm, s)); snaps.push(s.slice()); }
      var cur = snaps[step], c = C(), A = newSVG(svgWrap, container, 250, 'A Hopfield network recalling a stored pattern from a corrupted cue, with its energy falling'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var cs = nar ? 13 : 16, gx = nar ? 10 : W / 2 - 300;
      txt(svg, gx + cs * 5, 16, 'state after ' + step + ' sweep' + (step === 1 ? '' : 's'), { size: fs(10), fill: c.ink2 }); drawGrid(svg, cur, gx, 24, cs, c);
      var ov = 0; for (var k = 0; k < n; k++) ov += cur[k] * P[which][k]; ov /= n;
      var o = { L: nar ? gx + cs * 10 + 50 : W / 2 - 80, R: nar ? W - 12 : W / 2 + 300, T: 24, B: 200, x0: 0, x1: 5, y0: Math.min.apply(null, E) * 1.05, y1: Math.max(0, E[0] * 0.9 + 0.1 * Math.max.apply(null, E)), xl: 'sweep', yl: 'energy', xt: [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5']], yt: [] };
      if (o.y1 <= o.y0) o.y1 = o.y0 + 1;
      var ax = plotAxes(svg, c, fs, o);
      polyline(svg, E.map(function (e, i) { return [ax.X(i), ax.Y(e)]; }), { stroke: PURPLE, 'stroke-width': 2.4 });
      E.forEach(function (e, i) { el('circle', { cx: ax.X(i), cy: ax.Y(e), r: i === step ? 6 : 3, fill: i === step ? AMBER : PURPLE }, svg); });
      out.innerHTML = 'John Hopfield’s network stores patterns (here the letters C, H and X on 100 neurons) in symmetric Hebbian connections, w<sub>ij</sub> ∝ Σ ξ<sub>i</sub>ξ<sub>j</sub>. Each neuron switches to agree with the weighted vote of the others, and every switch lowers an <strong>energy</strong>, so the state rolls downhill into the nearest valley, a stored memory. Starting from a cue with ' + Math.round(noise * 100) + '% of pixels flipped, after ' + step + ' sweep' + (step === 1 ? '' : 's') + ' the overlap with the stored pattern is <strong>' + num(ov, 2) + '</strong> (1 = perfect recall' + (ov < -0.9 ? ', −1 = the inverted pattern, also a stable state' : '') + '). This is <strong>content-addressable memory</strong>: part of a memory retrieves the whole. Beyond about 40% corruption the cue may fall into the wrong valley.' +
        NOTE + 'Asynchronous updates in random order; 3 patterns on 100 binary neurons.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: energy landscape
     ----------------------------------------------------------------------- */
  FIG['fig-br8-land'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var x = -0.4, run = null;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'br8-ld-x', label: 'Starting state', min: -3, max: 3, step: 0.05, value: x, unit: '', onChange: function (v) { stop(); x = v; draw(null); } });
    var b2 = div('', container); btn('Let it settle', b2).addEventListener('click', function () { stop(); var p = x, k = 0; run = setInterval(function () { p -= 0.08 * dE(p); k++; draw(p); if (k > 80) stop(); }, 40); });
    var out = readout(container);
    function stop() { if (run) { clearInterval(run); run = null; } }
    function E(p) { return 0.06 * Math.pow(p, 4) - 0.9 * Math.exp(-Math.pow(p + 1.9, 2) / 0.35) - 1.1 * Math.exp(-Math.pow(p - 0.2, 2) / 0.3) - 0.8 * Math.exp(-Math.pow(p - 2.1, 2) / 0.3); }
    function dE(p) { return (E(p + 1e-3) - E(p - 1e-3)) / 2e-3; }
    function draw(p) {
      var pos = p === null || p === undefined ? x : p, c = C(), A = newSVG(svgWrap, container, 220, 'An energy landscape with three valleys; a ball rolls into the nearest one'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 40, R: W - 16, T: 20, B: 190, x0: -3, x1: 3, y0: -1.4, y1: 4.5, xl: 'network state (schematic)', yl: 'energy', xt: [], yt: [] }, W), ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, E, { stroke: c.ink2, 'stroke-width': 2.4 }, 300);
      [[-1.9, 'C'], [0.2, 'H'], [2.1, 'X']].forEach(function (m) { txt(svg, ax.X(m[0]), ax.Y(E(m[0])) + 18, 'memory ' + m[1], { size: fs(9), fill: TEAL, weight: 700 }); });
      el('circle', { cx: ax.X(pos), cy: ax.Y(E(pos)) - 8, r: 8, fill: AMBER, stroke: c.ink }, svg);
      var dest = pos; for (var i = 0; i < 400; i++) dest -= 0.05 * dE(dest);
      var name = dest < -1 ? 'C' : dest < 1.2 ? 'H' : 'X';
      out.innerHTML = 'The network’s state can be pictured as a ball on an <strong>energy landscape</strong>. Each stored memory is a valley, an <strong>attractor</strong>; the region from which the ball rolls into it is its <strong>basin of attraction</strong>. From the current start the network settles into memory <strong>' + name + '</strong>. A partial or noisy cue works as long as it lies in the right basin. Storing too many memories crowds the landscape with spurious valleys, mixtures of stored patterns, which is why capacity is limited.' +
        NOTE + 'One-dimensional cartoon of a high-dimensional energy function.</span>';
    }
    draw(null);
    onResize(function () { draw(null); });
    onTheme(function () { draw(null); });
  };

  /* -----------------------------------------------------------------------
     Figure: capacity
     ----------------------------------------------------------------------- */
  FIG['fig-br8-cap'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Nn = 100, cache = {};
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'br8-cp-n', label: 'Number of neurons', min: 50, max: 200, step: 50, value: Nn, unit: '', onChange: function (x) { Nn = x; draw(); } });
    var out = readout(container);
    function sim(N, a) {
      var key = N + ':' + a; if (cache[key] !== undefined) return cache[key];
      var r = rng(7 + N + a * 1000), Pn = Math.max(1, Math.round(a * N)), good = 0, trials = 3;
      for (var tr = 0; tr < trials; tr++) {
        var P = []; for (var p = 0; p < Pn; p++) { var v = new Int8Array(N); for (var i = 0; i < N; i++) v[i] = r() < 0.5 ? 1 : -1; P.push(v); }
        var Wm = []; for (i = 0; i < N; i++) { var row = new Float64Array(N); for (var j = 0; j < N; j++) if (i !== j) { var s = 0; for (p = 0; p < Pn; p++) s += P[p][i] * P[p][j]; row[j] = s; } Wm.push(row); }
        var s0 = Array.prototype.slice.call(P[0]); for (var sw = 0; sw < 6; sw++) for (i = 0; i < N; i++) { var h = 0; for (j = 0; j < N; j++) h += Wm[i][j] * s0[j]; s0[i] = h >= 0 ? 1 : -1; }
        var ov = 0; for (i = 0; i < N; i++) ov += s0[i] * P[0][i]; good += Math.abs(ov / N);
      }
      return (cache[key] = good / trials);
    }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 240, 'Recall quality against the number of stored patterns per neuron'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 200, x0: 0, x1: 0.3, y0: 0.3, y1: 1.02, xl: 'patterns stored per neuron (P/N)', yl: 'recall overlap', xt: [[0, '0'], [0.1, '0.1'], [0.2, '0.2'], [0.3, '0.3']], yt: [[0.4, '0.4'], [0.6, '0.6'], [0.8, '0.8'], [1, '1']] }, W), ax = plotAxes(svg, c, fs, o);
      el('line', { x1: ax.X(0.138), y1: o.T, x2: ax.X(0.138), y2: o.B, stroke: AMBER, 'stroke-dasharray': '4 3' }, svg);
      txt(svg, ax.X(0.138) + 4, o.B - 8, 'theory 0.138', { size: fs(9), fill: AMBER, anchor: 'start' });
      var pts = []; for (var a = 0.02; a <= 0.301; a += 0.02) pts.push([a, sim(Nn, Math.round(a * 100) / 100)]);
      polyline(svg, pts.map(function (q) { return [ax.X(q[0]), ax.Y(q[1])]; }), { stroke: PURPLE, 'stroke-width': 2.2 });
      pts.forEach(function (q) { el('circle', { cx: ax.X(q[0]), cy: ax.Y(q[1]), r: 3.5, fill: PURPLE }, svg); });
      out.innerHTML = 'How many memories fit? Storing random patterns in a network of ' + Nn + ' neurons and testing recall from a perfect cue, the overlap stays near 1 while the load is small and then collapses as interference between patterns grows. Daniel Amit, Hanoch Gutfreund and Haim Sompolinsky used the physics of spin glasses to show that, for large networks, recall fails abruptly at about <strong>0.138 patterns per neuron</strong>. Finite networks blur the transition. A network of ' + Nn + ' neurons therefore holds only about ' + Math.round(0.138 * Nn) + ' memories: sparse patterns and smarter learning rules raise this considerably.' +
        NOTE + 'Random ±1 patterns, synchronous-order sweeps, 3 trials per point; simulated live.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: ring attractor (head direction / working memory)
     ----------------------------------------------------------------------- */
  FIG['fig-br8-ring'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var N = 48, cue = 90, ext = 1.0, noise = 0.02, u, t = 0, run = null, phase = 'cue';
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'br8-rg-c', label: 'Cue direction', min: 0, max: 355, step: 5, value: cue, unit: '°', onChange: function (x) { cue = x; } });
    FIG.slider(ctr, { id: 'br8-rg-n', label: 'Noise', min: 0, max: 0.1, step: 0.005, value: noise, unit: '', onChange: function (x) { noise = x; } });
    var b2 = div('', container); btn('Show cue', b2).addEventListener('click', function () { phase = 'cue'; }); btn('Remove cue', b2).addEventListener('click', function () { phase = 'delay'; });
    var out = readout(container), r = rng(4), J = [];
    for (var i = 0; i < N; i++) { J.push(new Float64Array(N)); for (var j = 0; j < N; j++) { var d = 2 * Math.PI * (i - j) / N; J[i][j] = (-1 + 3 * Math.cos(d)) / N * 2.2; } }
    function reset() { u = new Float64Array(N); for (var i = 0; i < N; i++) u[i] = 0.05 * r(); }
    function f(x) { return Math.max(0, Math.min(1, x)); }
    function stepSim() { var nu = new Float64Array(N); for (var i = 0; i < N; i++) { var h = 0; for (var j = 0; j < N; j++) h += J[i][j] * f(u[j]); var th = 2 * Math.PI * i / N, inp = phase === 'cue' ? 0.6 * Math.exp((Math.cos(th - cue * Math.PI / 180) - 1) / 0.08) : 0; nu[i] = u[i] + 0.2 * (-u[i] + h + inp + 0.05 + noise * gauss(r) * 3); } u = nu; t++; }
    function decoded() { var sx = 0, sy = 0; for (var i = 0; i < N; i++) { var th = 2 * Math.PI * i / N; sx += f(u[i]) * Math.cos(th); sy += f(u[i]) * Math.sin(th); } return ((Math.atan2(sy, sx) * 180 / Math.PI) + 360) % 360; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 270, 'A ring of neurons holding a bump of activity that persists after the cue is removed'), svg = A.svg, fs = A.fs, W = A.W;
      var cx = W / 2, cy = 135, R0 = 95;
      el('circle', { cx: cx, cy: cy, r: R0, fill: 'none', stroke: c.border }, svg);
      for (var i = 0; i < N; i++) { var th = 2 * Math.PI * i / N, a = f(u[i]); el('circle', { cx: cx + R0 * Math.cos(th), cy: cy - R0 * Math.sin(th), r: 4 + 8 * a, fill: PURPLE, 'fill-opacity': 0.15 + 0.85 * a }, svg); }
      var dd = decoded(), dr = dd * Math.PI / 180, cr = cue * Math.PI / 180;
      if (phase === 'cue') arrow(svg, cx, cy, cx + (R0 - 20) * Math.cos(cr), cy - (R0 - 20) * Math.sin(cr), AMBER, 3, 10);
      arrow(svg, cx, cy, cx + (R0 - 30) * Math.cos(dr), cy - (R0 - 30) * Math.sin(dr), GREEN, 2.5, 9);
      vleg(svg, [[AMBER, 'cue (input)'], [GREEN, 'remembered direction']], 10, 18, fs, c.ink2);
      txt(svg, W - 10, 18, phase === 'cue' ? 'cue on' : 'cue removed: delay', { size: fs(10), fill: phase === 'cue' ? AMBER : c.ink2, anchor: 'end', weight: 700 });
      out.innerHTML = 'Each dot is a neuron with a preferred direction around the ring; neighbours excite each other and distant neurons inhibit each other. A brief cue starts a <strong>bump</strong> of activity that then sustains itself after the cue is removed: a <strong>continuous attractor</strong>. The bump can sit anywhere on the ring, so the network remembers a continuous value, here <strong>' + Math.round(dd) + '°</strong>. Such ring attractors model head-direction cells and the persistent firing of prefrontal neurons during working memory. With noise, the bump slowly <strong>drifts</strong>, just as remembered locations become less precise over seconds.' +
        NOTE + 'Rate model with 48 neurons and cosine connectivity; runs continuously.</span>';
    }
    reset();
    run = setInterval(function () { if (!document.body.contains(container)) { clearInterval(run); return; } for (var k = 0; k < 3; k++) stepSim(); draw(); }, 60);
    for (var k = 0; k < 60; k++) stepSim();
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-br8'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'A Hopfield network stores memories as…', options: ['Stable states (energy minima)', 'Spike times', 'DNA', 'Single synapses'], answer: 0, explanation: 'Attractors.' },
      { question: 'Its connections are…', options: ['Symmetric and Hebbian', 'Random', 'Feedforward only', 'Inhibitory only'], answer: 0, explanation: 'w_ij = w_ji.' },
      { question: 'Content-addressable memory means…', options: ['Part of a memory retrieves the whole', 'Memories have numeric addresses', 'Only exact cues work', 'Memory is on a disk'], answer: 0, explanation: 'Pattern completion.' },
      { question: 'Each update in a Hopfield network…', options: ['Never increases the energy', 'Raises the energy', 'Is random', 'Erases memories'], answer: 0, explanation: 'Downhill.' },
      { question: 'Capacity of a classic Hopfield network is about…', options: ['0.14 N patterns', 'N² patterns', '2^N patterns', '1 pattern'], answer: 0, explanation: 'Amit et al., 1985.' },
      { question: 'Place cells fire when an animal is…', options: ['At a particular location', 'Hungry', 'Asleep only', 'Seeing red'], answer: 0, explanation: 'O’Keefe, 1971.' },
      { question: 'Grid cells fire at…', options: ['Vertices of a triangular lattice', 'One place only', 'Random places', 'Walls only'], answer: 0, explanation: 'Hafting et al., 2005.' },
      { question: 'A ring attractor can store…', options: ['A continuous value like direction', 'Only two states', 'Nothing', 'Images'], answer: 0, explanation: 'Bump anywhere on ring.' },
      { question: 'Persistent prefrontal firing during a delay supports…', options: ['Working memory', 'Long-term memory consolidation', 'Reflexes', 'Vision'], answer: 0, explanation: 'Funahashi et al., 1989.' },
      { question: 'Noise in a continuous attractor causes…', options: ['Slow drift of the memory', 'Instant forgetting', 'Perfect recall', 'More memories'], answer: 0, explanation: 'Diffusion of the bump.' }
    ]);
  };
})();
