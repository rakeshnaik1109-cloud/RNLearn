/* ==========================================================================
   RNLearn — How Brains Compute | Synapses and Dendritic Computation, Part 4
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
  var SER_PART = 4;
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
    { name: 'Junctions between cells', color: '#b45309' },
    { name: 'Chemical messengers', color: '#2563eb' },
    { name: 'Computing in dendrites', color: '#0d9488' }
  ];
  var EVENTS = [
    { year: '1897', icon: '🤝', era: 0, sec: 3, title: 'The synapse named', text: 'Charles Sherrington introduces the word synapse for the junction between neurons.' },
    { year: '1906', icon: '📘', era: 0, sec: 6, title: 'Integrative action', text: 'Sherrington’s book shows how reflexes combine excitation and inhibition.' },
    { year: '1921', icon: '💧', era: 1, sec: 3, title: 'Chemical transmission', text: 'Otto Loewi shows that a heart’s vagus nerve releases a chemical that slows a second heart.' },
    { year: '1952', icon: '🎲', era: 1, sec: 4, title: 'Miniature potentials', text: 'Paul Fatt and Bernard Katz record tiny spontaneous potentials at the neuromuscular junction.' },
    { year: '1954', icon: '📦', era: 1, sec: 4, title: 'Quantal release', text: 'José del Castillo and Katz show that transmitter is released in packets of fixed size.' },
    { year: '1997', icon: '📉', era: 2, sec: 5, title: 'Dynamic synapses', text: 'Misha Tsodyks and Henry Markram model how synapses weaken or strengthen during spike trains.' },
    { year: '2003', icon: '🌳', era: 2, sec: 8, title: 'A two-layer neuron', text: 'Panayiota Poirazi, Terrence Brannon and Bartlett Mel model a pyramidal neuron as a two-layer network.' }
  ];
  FIG['fig-br4-timeline'] = function (figEl) {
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
     Figure: quantal release
     ----------------------------------------------------------------------- */
  FIG['fig-br4-q'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var n = 5, p = 0.3, seed = 1;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'br4-q-n', label: 'Release sites n', min: 1, max: 12, step: 1, value: n, unit: '', onChange: function (x) { n = x; draw(); } });
    FIG.slider(ctr, { id: 'br4-q-p', label: 'Release probability p', min: 0.05, max: 0.95, step: 0.05, value: p, unit: '', onChange: function (x) { p = x; draw(); } });
    var row = div('', container); row.style.cssText = ROW_CSS; btn('Run 600 new trials', row).addEventListener('click', function () { seed++; draw(); });
    var out = readout(container);
    function draw() {
      var r = rng(seed), q = 0.4, sd = 0.07, amps = [], fails = 0;
      for (var t = 0; t < 600; t++) { var k = 0; for (var i = 0; i < n; i++) if (r() < p) k++; if (!k) fails++; amps.push(k * q + sd * Math.sqrt(Math.max(k, 0.3)) * gauss(r)); }
      var bins = 60, mx = Math.max(2.4, (n + 0.8) * q), h = new Array(bins).fill(0); amps.forEach(function (a) { var b = Math.floor(a / mx * bins); if (b >= 0 && b < bins) h[b]++; });
      var hm = Math.max.apply(null, h);
      var c = C(), A = newSVG(svgWrap, container, 220, 'Histogram of synaptic response amplitudes showing peaks at multiples of a quantum'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 50, R: W - 16, T: 14, B: 180, x0: 0, x1: mx, y0: 0, y1: hm * 1.1, xl: 'response amplitude (mV)', yl: 'trials', yt: [] }, W);
      var ax = plotAxes(svg, c, fs, o), bw = ax.X(mx / bins) - ax.X(0);
      h.forEach(function (v, i) { if (v) el('rect', { x: ax.X(i * mx / bins), y: ax.Y(v), width: bw - 0.5, height: ax.Y(0) - ax.Y(v), fill: PURPLE, 'fill-opacity': 0.75 }, svg); });
      for (var k = 1; k <= n && k * q < mx; k++) txt(svg, ax.X(k * q), o.T + 10, k + 'q', { size: fs(8), fill: AMBER });
      var mean = 0; amps.forEach(function (a) { mean += a; }); mean /= amps.length;
      out.innerHTML = 'A spike arriving at a terminal releases transmitter in <strong>quanta</strong>, packets of fixed size (one synaptic vesicle each). With n release sites each releasing with probability p, the number of quanta follows a binomial distribution, so responses cluster at multiples of the quantal size q = 0.4 mV. Failures (no release): <strong>' + fails + '</strong> of 600 trials (expected ' + Math.round(600 * Math.pow(1 - p, n)) + '). Mean response ' + num(mean, 2) + ' mV ≈ npq = ' + num(n * p * q, 2) + ' mV. Synapses are surprisingly unreliable: a typical cortical site releases with p of 0.1–0.5.' +
        NOTE + 'Simulated binomial release with quantal variability; synthetic data.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: excitation and inhibition
     ----------------------------------------------------------------------- */
  FIG['fig-br4-ei'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var nE = 3, dt = 5, gi = 0, ti = 20;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'br4-ei-n', label: 'Excitatory inputs', min: 1, max: 6, step: 1, value: nE, unit: '', onChange: function (x) { nE = x; draw(); } });
    FIG.slider(ctr, { id: 'br4-ei-d', label: 'Spacing between them', min: 0, max: 30, step: 1, value: dt, unit: ' ms', onChange: function (x) { dt = x; draw(); } });
    FIG.slider(ctr, { id: 'br4-ei-g', label: 'Inhibition strength', min: 0, max: 40, step: 1, value: gi, unit: ' nS', onChange: function (x) { gi = x; draw(); } });
    var out = readout(container);
    function alpha(t, tau) { return t > 0 ? t / tau * Math.exp(1 - t / tau) : 0; }
    function sim() { var V = -70, Cm = 0.2, gL = 10, res = [], fired = -1;
      for (var t = 0; t <= 150; t += 0.05) { var ge = 0; for (var k = 0; k < nE; k++) ge += 3.2 * alpha(t - (20 + k * dt), 2); var g_i = gi * alpha(t - (18 + (nE - 1) * dt / 2), 5);
        var I = -gL * (V + 70) - ge * (V - 0) - g_i * (V + 70); V += 0.05 * I / (Cm * 1000) * 1; res.push([t, V]); if (fired < 0 && V > -55) fired = t; }
      return [res, fired]; }
    function draw() {
      var s = sim(), res = s[0], c = C(), A = newSVG(svgWrap, container, 220, 'Membrane voltage from summed excitatory inputs, with optional inhibition'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 170, x0: 0, x1: 150, y0: -72, y1: -45, xl: 'time (ms)', yl: 'voltage (mV)', yt: [[-70, '−70'], [-60, '−60'], [-50, '−50']] }, W);
      var ax = plotAxes(svg, c, fs, o);
      el('line', { x1: o.L, y1: ax.Y(-55), x2: o.R, y2: ax.Y(-55), stroke: RED, 'stroke-dasharray': '4 3' }, svg); txt(svg, o.R - 4, ax.Y(-55) - 4, 'spike threshold', { size: fs(8), fill: RED, anchor: 'end' });
      var pts = []; for (var i = 0; i < res.length; i += 4) pts.push([ax.X(res[i][0]), ax.Y(Math.min(-45, res[i][1]))]); polyline(svg, pts, { stroke: PURPLE, 'stroke-width': 2.4 });
      for (var k = 0; k < nE; k++) { var x = ax.X(20 + k * dt); el('line', { x1: x, y1: o.B + 22, x2: x, y2: o.B + 32, stroke: GREEN, 'stroke-width': 2 }, svg); }
      if (gi > 0) { var xi = ax.X(18 + (nE - 1) * dt / 2); el('line', { x1: xi, y1: o.B + 36, x2: xi, y2: o.B + 46, stroke: RED, 'stroke-width': 2 }, svg); }
      txt(svg, o.L - 6, o.B + 31, 'E', { size: fs(9), fill: GREEN, anchor: 'end' }); if (gi > 0) txt(svg, o.L - 6, o.B + 45, 'I', { size: fs(9), fill: RED, anchor: 'end' });
      var pk = -100; res.forEach(function (p) { pk = Math.max(pk, p[1]); });
      out.innerHTML = 'Each excitatory synapse opens channels with a reversal potential near 0 mV, producing a small <strong>EPSP</strong> of a few millivolts. One alone cannot reach threshold; several must add up. When they arrive close together (within the membrane time constant) they sum in time; spread out, each decays before the next. Peak voltage: <strong>' + num(pk, 1) + ' mV</strong>' + (s[1] > 0 ? ', <strong>enough to fire</strong>.' : ', below threshold.') + ' Inhibitory synapses (red) open chloride channels with a reversal near rest: they barely change the voltage on their own but <strong>shunt</strong> excitation by increasing the membrane conductance, so a timed inhibitory input can veto a spike.' +
        NOTE + 'Conductance-based point neuron (C = 200 pF, leak 10 nS); EPSP peak about 4 mV; threshold −55 mV; inhibitory reversal −70 mV.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: short-term plasticity
     ----------------------------------------------------------------------- */
  FIG['fig-br4-stp'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mode = 0, f = 20;
    var svgWrap = div('', container);
    var act = buttons(container, ['Depressing synapse', 'Facilitating synapse'], function (q) { mode = q; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'br4-st-f', label: 'Spike frequency', min: 1, max: 100, step: 1, value: f, unit: ' Hz', onChange: function (x) { f = x; draw(); } });
    var out = readout(container);
    function run(md, fr) { var U = md ? 0.1 : 0.5, tauR = md ? 50 : 800, tauF = md ? 1000 : 0, x = 1, u = U, res = [], isi = 1000 / fr;
      for (var k = 0; k < 10; k++) { if (k) { x = 1 - (1 - x) * Math.exp(-isi / tauR); if (tauF) u = U + (u - U) * Math.exp(-isi / tauF); }
        var uu = tauF ? u : U; var a = uu * x; res.push(a); x -= a; if (tauF) u = u + U * (1 - u); }
      return res; }
    function draw() {
      var a = run(mode, f), c = C(), A = newSVG(svgWrap, container, 200, 'Bars showing the size of successive synaptic responses in a spike train'), svg = A.svg, fs = A.fs, W = A.W;
      var L = 30, R = W - 20, bw = (R - L) / 10, mx = Math.max(0.5, Math.max.apply(null, a)) * 1.1;
      el('line', { x1: L, y1: 160, x2: R, y2: 160, stroke: c.ink2 }, svg);
      a.forEach(function (v, k) { var hh = v / mx * 130; el('rect', { x: L + k * bw + bw * 0.15, y: 160 - hh, width: bw * 0.7, height: hh, fill: mode ? GREEN : BLUE, 'fill-opacity': 0.8 }, svg); txt(svg, L + k * bw + bw / 2, 176, (W < 560 ? '' : 'spike ') + (k + 1), { size: fs(9), fill: c.muted }); });
      txt(svg, L, 192, W < 560 ? 'spike number' : '', { size: fs(9), fill: c.muted, anchor: 'start' }); txt(svg, L, 16, 'response size', { size: fs(9), fill: c.muted, anchor: 'start' });
      var ratio = a[9] / a[0];
      out.innerHTML = 'Synapses are not fixed weights. At a <strong>' + (mode ? 'facilitating' : 'depressing') + '</strong> synapse driven at ' + f + ' Hz, the tenth response is <strong>' + num(ratio, 2) + '×</strong> the first. ' + (mode ? 'Release probability starts low, and residual calcium raises it with each spike, so responses grow during a burst: the synapse acts as a <strong>high-pass filter</strong> that signals bursts.' : 'Release probability is high, so each spike uses up a large share of ready vesicles, and responses shrink until resupply balances use. At high rates the steady response falls as 1/f, so the synapse reports <strong>changes</strong> in firing rate rather than the rate itself.') + ' Misha Tsodyks and Henry Markram captured both behaviours with a simple resource model.' +
        NOTE + 'Tsodyks–Markram model with illustrative parameters: depressing U = 0.5, recovery 800 ms; facilitating U = 0.1, recovery 50 ms, facilitation decay 1 s.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: dendrites as subunits
     ----------------------------------------------------------------------- */
  FIG['fig-br4-den'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var k = 8, clus = true;
    var svgWrap = div('', container);
    var act = buttons(container, ['Clustered on one branch', 'Spread across branches'], function (q) { clus = q === 0; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'br4-dn-k', label: 'Active synapses', min: 0, max: 24, step: 1, value: k, unit: '', onChange: function (x) { k = x; draw(); } });
    var out = readout(container);
    var NB = 6;
    function sig(x) { return 1 / (1 + Math.exp(-(x - 6) / 1.2)); }
    function outFor(kk, cl) { var per = []; for (var b = 0; b < NB; b++) per.push(0); for (var i = 0; i < kk; i++) per[cl ? Math.floor(i / 12) % NB : i % NB]++; var s = 0; per.forEach(function (v) { s += sig(v) * 8 + v * 0.1; }); return [s, per]; }
    function draw() {
      var r = outFor(k, clus), c = C(), A = newSVG(svgWrap, container, 250, 'A neuron with six dendritic branches and the somatic response for clustered or spread synapses'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var cx = nar ? W / 2 : W * 0.3, cy = 200;
      el('circle', { cx: cx, cy: cy, r: 16, fill: PURPLE, 'fill-opacity': 0.25 + 0.7 * Math.min(1, r[0] / 30), stroke: PURPLE }, svg);
      for (var b = 0; b < NB; b++) { var ang = Math.PI * (0.15 + 0.7 * b / (NB - 1)), x2 = cx - Math.cos(ang) * (nar ? 140 : 160), y2 = cy - Math.sin(ang) * 170, on = sig(r[1][b]) > 0.5;
        el('line', { x1: cx, y1: cy, x2: x2, y2: y2, stroke: on ? AMBER : c.ink2, 'stroke-width': on ? 5 : 3, 'stroke-linecap': 'round' }, svg);
        for (var j = 0; j < r[1][b]; j++) { var f = 0.35 + 0.6 * j / 12; el('circle', { cx: cx + (x2 - cx) * f, cy: cy + (y2 - cy) * f, r: 3.5, fill: GREEN }, svg); } }
      if (!nar) { var o = { L: W * 0.6, R: W - 20, T: 20, B: 200, x0: 0, x1: 24, y0: 0, y1: 52, xl: 'active synapses', yl: 'somatic response', yt: [] }, ax = plotAxes(svg, c, fs, o);
        fplot(svg, ax, o, function (x) { return outFor(Math.round(x), true)[0]; }, { stroke: AMBER, 'stroke-width': 2.2 }, 25);
        fplot(svg, ax, o, function (x) { return outFor(Math.round(x), false)[0]; }, { stroke: BLUE, 'stroke-width': 2.2 }, 25);
        el('circle', { cx: ax.X(k), cy: ax.Y(r[0]), r: 6, fill: clus ? AMBER : BLUE, stroke: c.ink }, svg);
        vleg(svg, [[AMBER, 'clustered'], [BLUE, 'spread']], o.L + 10, o.T + 10, fs, c.ink2); }
      out.innerHTML = 'Dendrites contain voltage-gated channels and NMDA receptors that can produce local <strong>dendritic spikes</strong> when enough nearby synapses are active together. Each branch then acts as a sigmoidal subunit, and the cell body adds up the branch outputs: Poirazi, Brannon and Mel showed in 2003 that a pyramidal neuron behaves like a <strong>two-layer neural network</strong>. With ' + k + ' synapses ' + (clus ? 'clustered' : 'spread') + ', the response is <strong>' + num(r[0], 1) + '</strong> (arbitrary units). Clustered inputs ignite branches and drive the cell much harder than the same number spread out, so a single neuron can detect specific combinations of inputs.' +
        NOTE + 'Abstract two-layer model: six branches with sigmoidal threshold at about six synapses, plus a small linear term.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-br4'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Loewi’s experiment showed transmission is…', options: ['Chemical', 'Purely electrical', 'Mechanical', 'Magnetic'], answer: 0, explanation: '1921, frog hearts.' },
      { question: 'A quantum of transmitter corresponds to…', options: ['One vesicle', 'One ion', 'One receptor', 'One spike'], answer: 0, explanation: 'Del Castillo and Katz.' },
      { question: 'With n = 4 sites and p = 0.5, the chance of failure is…', options: ['1/16', '1/2', '1/4', '0'], answer: 0, explanation: '(1 − p)ⁿ.' },
      { question: 'An EPSP is caused mainly by channels reversing near…', options: ['0 mV', '−90 mV', '+60 mV', '−70 mV only'], answer: 0, explanation: 'Mixed cation channels.' },
      { question: 'Shunting inhibition works by…', options: ['Increasing membrane conductance', 'Large hyperpolarisation only', 'Blocking sodium channels', 'Killing neurons'], answer: 0, explanation: 'Reversal near rest.' },
      { question: 'Temporal summation is best when inputs arrive…', options: ['Within the membrane time constant', 'Seconds apart', 'Only one at a time', 'After a spike'], answer: 0, explanation: 'Before decay.' },
      { question: 'A depressing synapse responds strongly to…', options: ['Changes in rate', 'Constant high rates', 'Silence', 'Only bursts'], answer: 0, explanation: 'Resources deplete.' },
      { question: 'Facilitation is caused mainly by…', options: ['Residual calcium', 'Vesicle depletion', 'Receptor loss', 'Potassium'], answer: 0, explanation: 'Raises release probability.' },
      { question: 'Poirazi, Brannon and Mel modelled a pyramidal neuron as…', options: ['A two-layer network', 'A single threshold unit', 'A wire', 'A logic gate'], answer: 0, explanation: 'Branches as subunits.' },
      { question: 'Who coined the word synapse?', options: ['Sherrington', 'Cajal', 'Katz', 'Golgi'], answer: 0, explanation: '1897.' }
    ]);
  };
})();
