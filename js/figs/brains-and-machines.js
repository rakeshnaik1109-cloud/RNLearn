/* ==========================================================================
   RNLearn — How Brains Compute | Brains and Machines, Part 10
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
  var SER_PART = 10;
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
    { name: 'Brain-inspired machines', color: '#7c3aed' },
    { name: 'Machines as brain models', color: '#2563eb' },
    { name: 'Connecting brains and machines', color: '#0d9488' }
  ];
  var EVENTS = [
    { year: '1943', icon: '⚙️', era: 0, sec: 3, title: 'Logical neurons', text: 'Warren McCulloch and Walter Pitts show that networks of idealised neurons can compute logical functions.' },
    { year: '1958', icon: '👁️', era: 0, sec: 3, title: 'The perceptron', text: 'Frank Rosenblatt builds a learning machine loosely modelled on the retina and neurons.' },
    { year: '1986', icon: '↩️', era: 0, sec: 3, title: 'Backpropagation', text: 'David Rumelhart, Geoffrey Hinton and Ronald Williams popularise training multilayer networks by propagating errors backwards.' },
    { year: '1990', icon: '🔬', era: 0, sec: 7, title: 'Neuromorphic electronics', text: 'Carver Mead argues for analogue chips that compute the way nervous systems do.' },
    { year: '1999', icon: '🔮', era: 1, sec: 6, title: 'Predictive coding', text: 'Rajesh Rao and Dana Ballard model visual cortex as a hierarchy that predicts its inputs and passes on errors.' },
    { year: '2006', icon: '🖱️', era: 2, sec: 8, title: 'BrainGate', text: 'A man with tetraplegia controls a computer cursor using signals from an array implanted in his motor cortex.' },
    { year: '2014', icon: '🧩', era: 1, sec: 4, title: 'Deep nets predict neurons', text: 'Daniel Yamins, James DiCarlo and colleagues find that networks trained to recognise objects predict responses in monkey visual cortex.' },
    { year: '2014', icon: '💾', era: 0, sec: 7, title: 'A million-neuron chip', text: 'IBM’s TrueNorth chip runs a million spiking neurons on about 70 milliwatts.' },
    { year: '2021', icon: '✍️', era: 2, sec: 8, title: 'Brain-to-text', text: 'A participant writes about 90 characters per minute by imagining handwriting, decoded from motor cortex.' }
  ];
  FIG['fig-br10-timeline'] = function (figEl) {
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
     Figure: deep network layers versus visual areas
     ----------------------------------------------------------------------- */
  FIG['fig-br10-dnn'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var L = 3;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'br10-dn-l', label: 'Network layer', min: 1, max: 6, step: 1, value: L, unit: '', onChange: function (x) { L = x; draw(); } });
    var out = readout(container);
    var AREAS = [['V1', BLUE, 1.6], ['V4', GREEN, 3.4], ['IT', PURPLE, 5.3]];
    function fit(a, l) { return 0.62 * Math.exp(-Math.pow((l - a[2]) / 1.6, 2)) + 0.08; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 300, 'How well each layer of an object-recognition network predicts responses in three visual areas'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var nx0 = nar ? 20 : W / 2 - 300, nw = nar ? W - 40 : 600, bw = nw / 6;
      for (var k = 1; k <= 6; k++) { var h = 54 - k * 5, x = nx0 + (k - 1) * bw + bw * 0.15; el('rect', { x: x, y: 40 - h / 2, width: bw * 0.7, height: h, rx: 4, fill: k === L ? AMBER : c.surface, stroke: c.border }, svg); txt(svg, x + bw * 0.35, 44, 'L' + k, { size: fs(9), fill: c.ink, weight: k === L ? 700 : 400 }); if (k < 6) arrow(svg, x + bw * 0.7 + 1, 40, x + bw - 1, 40, c.muted, 1, 5); }
      txt(svg, nx0, 10, 'image →', { size: fs(9), fill: c.muted, anchor: 'start' }); txt(svg, nx0 + nw, 10, '→ object label', { size: fs(9), fill: c.muted, anchor: 'end' });
      var o = { L: nx0 + 50, R: nx0 + nw - 10, T: 90, B: 262, x0: 0.5, x1: 6.5, y0: 0, y1: 0.8, xl: 'network layer', yl: 'neural variance explained', xt: [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6']], yt: [[0, '0'], [0.4, '0.4'], [0.8, '0.8']] }, ax = plotAxes(svg, c, fs, o);
      el('line', { x1: ax.X(L), y1: o.T, x2: ax.X(L), y2: o.B, stroke: AMBER, 'stroke-dasharray': '4 3' }, svg);
      AREAS.forEach(function (a) { fplot(svg, ax, o, function (l) { return fit(a, l); }, { stroke: a[1], 'stroke-width': 2.4 }, 120); el('circle', { cx: ax.X(L), cy: ax.Y(fit(a, L)), r: 5, fill: a[1], stroke: c.ink }, svg); });
      AREAS.forEach(function (a) { txt(svg, ax.X(a[2]), ax.Y(0.74), a[0], { size: fs(11), fill: a[1], weight: 700 }); });
      var best = AREAS.slice().sort(function (p, q) { return fit(q, L) - fit(p, L); })[0][0];
      out.innerHTML = 'A deep convolutional network trained only to label objects in photographs develops a hierarchy of features. Daniel Yamins, James DiCarlo and colleagues compared its layers with neurons recorded from monkeys viewing the same images. Early layers best predict <strong>V1</strong> (edges), middle layers <strong>V4</strong> (textures and shapes), and late layers <strong>IT</strong> (objects), where the best networks predicted about half of the explainable response variance. Layer ' + L + ' matches <strong>' + best + '</strong> best. Optimising for a task the brain also solves produced brain-like representations, though the networks differ from brains in how they learn and in what fools them.' +
        NOTE + 'Schematic curves illustrating the published pattern; not the measured values.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: predictive coding
     ----------------------------------------------------------------------- */
  FIG['fig-br10-pc'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mode = 0, rate = 0.15, seed = 3;
    var svgWrap = div('', container);
    var act = buttons(container, ['Predictable input', 'Sudden change', 'Unexpected omission'], function (q) { mode = q; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'br10-pc-r', label: 'Update rate', min: 0.03, max: 0.6, step: 0.01, value: rate, unit: '', onChange: function (x) { rate = x; draw(); } });
    var out = readout(container);
    function draw() {
      var r = rng(seed), T = 120, sig = [], pred = [], err = [], mu = 0;
      for (var t = 0; t < T; t++) { var s = 1 + 0.6 * Math.sin(2 * Math.PI * t / 30); if (mode === 1 && t >= 60) s += 1.2; if (mode === 2 && t >= 70 && t < 80) s = 0; s += 0.05 * gauss(r); var ph = 1 + 0.6 * Math.sin(2 * Math.PI * t / 30) + mu, e = s - ph; mu += rate * e * 0.5; sig.push(s); pred.push(ph); err.push(e); }
      var c = C(), A = newSVG(svgWrap, container, 290, 'Input, the brain’s prediction, and the prediction error over time'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 26, B: 150, x0: 0, x1: T, y0: -0.2, y1: 3.2, xl: '', yl: 'activity', xt: [], yt: [] }, W), ax = plotAxes(svg, c, fs, o);
      polyline(svg, sig.map(function (v, i) { return [ax.X(i), ax.Y(v)]; }), { stroke: c.ink2, 'stroke-width': 2 });
      polyline(svg, pred.map(function (v, i) { return [ax.X(i), ax.Y(v)]; }), { stroke: BLUE, 'stroke-width': 2, 'stroke-dasharray': '5 3' });
      vleg(svg, [[c.ink2, 'input'], [BLUE, 'prediction (from higher area)', '5 3']], o.L + 6, 10, fs, c.ink2);
      var o2 = wide({ L: 54, R: W - 16, T: 180, B: 262, x0: 0, x1: T, y0: -1.5, y1: 1.5, xl: 'time', yl: 'error', xt: [], yt: [[0, '0']] }, W), ax2 = plotAxes(svg, c, fs, o2);
      el('line', { x1: o2.L, y1: ax2.Y(0), x2: o2.R, y2: ax2.Y(0), stroke: c.border }, svg);
      polyline(svg, err.map(function (v, i) { return [ax2.X(i), ax2.Y(Math.max(-1.5, Math.min(1.5, v)))]; }), { stroke: RED, 'stroke-width': 2 });
      var big = Math.max.apply(null, err.map(Math.abs));
      out.innerHTML = 'In <strong>predictive coding</strong>, proposed for visual cortex by Rajesh Rao and Dana Ballard, higher areas send predictions down the hierarchy and lower areas send up only the <strong>prediction error</strong>, the part of the input that was not expected. ' + ['When the input follows its usual rhythm, predictions match and the error stays small: little needs to be transmitted.', 'After a sudden change the error leaps, then shrinks as the higher area updates its estimate. Faster updates adapt sooner but are noisier.', 'When an expected input is missing, an error appears even though nothing happened: the brain signals the <strong>absence</strong> of something predicted, as seen in “omission responses” in real cortex.'][mode] + ' Largest error here: ' + num(big, 2) + '. The theory links perception to the efficient coding of Part 5 and the prediction errors of Part 9.' +
        NOTE + 'One-level estimator with a known rhythm and an adjustable offset; synthetic input.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: event-driven computing
     ----------------------------------------------------------------------- */
  FIG['fig-br10-ev'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var act = 2;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'br10-ev-a', label: 'Neurons active per time step (log scale)', min: -1, max: 2, step: 0.05, value: Math.log10(act), unit: '', onChange: function (x) { act = Math.pow(10, x); draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'br10-ev-a', (act < 1 ? num(act, 1) : num(act, 0)) + '%');
      var c = C(), A = newSVG(svgWrap, container, 205, 'Relative energy of clocked dense computation versus event-driven spiking computation'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var dense = 100, ev = act * 1.0 + 0.5, rows = [['Clocked, dense (every unit, every step)', dense, BLUE], ['Event-driven (only spikes cost energy)', ev, GREEN]];
      var x0 = nar ? 14 : W / 2 - 300, bw = nar ? W - 40 : 600, y = 30;
      rows.forEach(function (q, i) { var w = bw * Math.log10(1 + q[1]) / Math.log10(101); txt(svg, x0, y + i * 80, q[0], { size: fs(10), fill: c.ink2, anchor: 'start' }); el('rect', { x: x0, y: y + 10 + i * 80, width: Math.max(2, w), height: 30, rx: 4, fill: q[2], 'fill-opacity': 0.8 }, svg); txt(svg, x0 + Math.max(2, w) + 6, y + 30 + i * 80, num(q[1], q[1] < 10 ? 1 : 0) + ' units', { size: fs(10), fill: c.ink, anchor: 'start', weight: 700 }); });
      txt(svg, x0, 165, 'bar length on a log scale; energy in arbitrary units per time step', { size: fs(9), fill: c.muted, anchor: 'start' });
      for (var k = 0; k < 40; k++) { var on = (k * 37 % 100) < act; el('circle', { cx: x0 + 6 + k * (bw - 12) / 39, cy: 186, r: 4, fill: on ? AMBER : c.surface, stroke: c.border }, svg); }
      out.innerHTML = 'Conventional processors and GPUs update every unit at every clock tick, whether or not anything changed. Brains are <strong>event-driven</strong>: a neuron costs energy mainly when it spikes, and at any moment only a few per cent are active (Part 1’s energy budget forces this). With ' + (act < 1 ? num(act, 1) : num(act, 0)) + '% of neurons active, the event-driven approach uses about <strong>' + num(dense / ev, 0) + ' times</strong> less energy in this idealised comparison. Carver Mead called for <strong>neuromorphic</strong> chips built on this principle; IBM’s TrueNorth ran a million spiking neurons on about 70 milliwatts, and Intel’s Loihi chips followed. The gains are largest when activity is sparse.' +
        NOTE + 'Idealised model: dense cost 100 units, event-driven cost proportional to activity plus a fixed overhead.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: decoding movement for a brain–computer interface
     ----------------------------------------------------------------------- */
  FIG['fig-br10-bci'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var N = 30, seed = 5;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'br10-bc-n', label: 'Neurons recorded', min: 2, max: 200, step: 1, value: N, unit: '', onChange: function (x) { N = x; draw(); } });
    var b2 = div('', container); btn('New session', b2).addEventListener('click', function () { seed++; draw(); });
    var out = readout(container);
    function draw() {
      var r = rng(seed), pd = [], T = 160, dt = 0.05, path = [[0, 0]], dec = [[0, 0]], err = 0;
      for (var i = 0; i < N; i++) pd.push(2 * Math.PI * r());
      for (var t = 0; t < T; t++) {
        var ang = 2 * Math.PI * t / T, vx = -Math.sin(ang) * 2 * Math.PI / (T * dt), vy = Math.cos(ang) * 2 * Math.PI / (T * dt), sp = Math.hypot(vx, vy), th = Math.atan2(vy, vx);
        var ex = 0, ey = 0; for (i = 0; i < N; i++) { var rate = 10 + 8 * sp * Math.cos(th - pd[i]), cnt = poissonDraw(r, Math.max(0, rate) * 0.1), z = (cnt / 0.1 - 10) / 8; ex += z * Math.cos(pd[i]); ey += z * Math.sin(pd[i]); }
        ex *= 2 / N; ey *= 2 / N;
        var p = path[path.length - 1], d = dec[dec.length - 1];
        path.push([p[0] + vx * dt, p[1] + vy * dt]); dec.push([d[0] + ex * dt, d[1] + ey * dt]);
        err += Math.hypot(ex - vx, ey - vy);
      }
      err /= T;
      var c = C(), A = newSVG(svgWrap, container, 270, 'Intended cursor path and the path decoded from simulated motor cortex neurons'), svg = A.svg, fs = A.fs, W = A.W;
      var S = Math.min(105, (W - 40) / 4.6), cx = W / 2 + S, cy = 140;
      polyline(svg, path.map(function (q) { return [cx + q[0] * S, cy - q[1] * S]; }), { stroke: c.ink2, 'stroke-width': 2, 'stroke-dasharray': '5 3' });
      polyline(svg, dec.map(function (q) { return [cx + Math.max(-2.5, Math.min(0.5, q[0])) * S, cy - Math.max(-1.2, Math.min(1.2, q[1])) * S]; }), { stroke: PURPLE, 'stroke-width': 2.4 });
      el('circle', { cx: cx, cy: cy, r: 5, fill: GREEN }, svg);
      vleg(svg, [[c.ink2, 'intended path', '5 3'], [PURPLE, 'decoded cursor']], 10, 18, fs, c.ink2);
      out.innerHTML = 'A participant imagines moving a cursor around a circle. Each recorded motor cortex neuron fires most for movement in its preferred direction (Part 5); a decoder adds up the population’s votes into a cursor velocity. With <strong>' + N + '</strong> neurons the average velocity error is <strong>' + num(err / (2 * Math.PI / (T * dt)) * 100, 0) + '%</strong> of the speed, and errors accumulate along the path. More neurons average out the noise. The BrainGate trials began in 2006 with cursor control from about 100 electrodes; by 2021 imagined handwriting was decoded at 90 characters per minute using recurrent neural network decoders.' +
        NOTE + 'Cosine-tuned Poisson neurons with random preferred directions; simple population-vector decoder; synthetic.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  function poissonDraw(r, lam) { var L = Math.exp(-lam), k = 0, p = 1; do { k++; p *= r(); } while (p > L && k < 200); return k - 1; }

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-br10'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'McCulloch and Pitts (1943) showed that idealised neurons can…', options: ['Compute logical functions', 'Store images', 'Make dopamine', 'Grow axons'], answer: 0, explanation: 'Threshold logic.' },
      { question: 'Backpropagation trains networks by…', options: ['Sending errors backwards through layers', 'Random search', 'Hebbian learning only', 'Pruning'], answer: 0, explanation: 'Rumelhart, Hinton and Williams, 1986.' },
      { question: 'Late layers of object-recognition networks best match…', options: ['IT cortex', 'The retina', 'The cerebellum', 'V1'], answer: 0, explanation: 'Yamins et al., 2014.' },
      { question: 'A difficulty with backprop in brains is…', options: ['Sending precise error signals backwards', 'Neurons cannot fire', 'There are no synapses', 'It is too slow for computers'], answer: 0, explanation: 'Weight transport and credit assignment.' },
      { question: 'In predictive coding, lower areas send up…', options: ['Prediction errors', 'Raw images', 'Nothing', 'Only dopamine'], answer: 0, explanation: 'Rao and Ballard, 1999.' },
      { question: 'An omission response is…', options: ['A signal when an expected input is missing', 'A spike when nothing is expected', 'A reflex', 'A memory'], answer: 0, explanation: 'Prediction error.' },
      { question: 'Neuromorphic chips save energy mainly by…', options: ['Computing only when spikes occur', 'Running faster clocks', 'Using more memory', 'Cooling'], answer: 0, explanation: 'Event-driven.' },
      { question: 'TrueNorth ran a million neurons on about…', options: ['70 milliwatts', '70 kilowatts', '7 watts', '700 watts'], answer: 0, explanation: 'Merolla et al., 2014.' },
      { question: 'BCIs decode intended movement from…', options: ['Populations of motor cortex neurons', 'Single photoreceptors', 'Heart rate', 'Blood sugar'], answer: 0, explanation: 'Population vector.' },
      { question: 'Imagined handwriting decoding (2021) reached about…', options: ['90 characters per minute', '1 character per hour', '10 000 words per minute', '1 word per day'], answer: 0, explanation: 'Willett et al.' }
    ]);
  };
})();
