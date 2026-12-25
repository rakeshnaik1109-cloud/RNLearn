/* ==========================================================================
   RNLearn — How Brains Compute | Reward Prediction and Decisions, Part 9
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
  var SER_PART = 9;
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
    { name: 'Learning from reward', color: '#b45309' },
    { name: 'Dopamine', color: '#dc2626' },
    { name: 'Deciding', color: '#2563eb' }
  ];
  var EVENTS = [
    { year: '1954', icon: '🔌', era: 1, sec: 3, title: 'Reward circuits', text: 'James Olds and Peter Milner find that rats will press a lever repeatedly to stimulate certain brain regions.' },
    { year: '1972', icon: '📐', era: 0, sec: 4, title: 'Rescorla–Wagner', text: 'Robert Rescorla and Allan Wagner model conditioning as learning driven by prediction error.' },
    { year: '1978', icon: '🌊', era: 2, sec: 7, title: 'Drift diffusion', text: 'Roger Ratcliff introduces the diffusion model of reaction times and errors.' },
    { year: '1988', icon: '⏩', era: 0, sec: 5, title: 'Temporal differences', text: 'Richard Sutton formalises temporal-difference learning for predicting future reward.' },
    { year: '1997', icon: '⚡', era: 1, sec: 6, title: 'Dopamine as prediction error', text: 'Wolfram Schultz, Peter Dayan and Read Montague show that dopamine neuron firing matches a temporal-difference error.' },
    { year: '2002', icon: '📈', era: 2, sec: 8, title: 'Neurons that accumulate', text: 'Jamie Roitman and Michael Shadlen find parietal neurons whose firing ramps up as evidence accumulates toward a decision.' },
    { year: '2016', icon: '♟️', era: 0, sec: 5, title: 'AlphaGo', text: 'A program combining deep networks with reinforcement learning defeats a top professional at Go.' }
  ];
  FIG['fig-br9-timeline'] = function (figEl) {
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
     Figure: Rescorla–Wagner learning
     ----------------------------------------------------------------------- */
  FIG['fig-br9-rw'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var alpha = 0.2, p = 1.0, seed = 2;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'br9-rw-a', label: 'Learning rate α', min: 0.02, max: 0.8, step: 0.01, value: alpha, unit: '', onChange: function (x) { alpha = x; draw(); } });
    FIG.slider(ctr, { id: 'br9-rw-p', label: 'Reward probability (trials 1–40)', min: 0, max: 1, step: 0.05, value: p, unit: '', onChange: function (x) { p = x; draw(); } });
    var b2 = div('', container); btn('New run', b2).addEventListener('click', function () { seed++; draw(); });
    var out = readout(container);
    function draw() {
      var r = rng(seed), V = 0, Vs = [0], Rs = [], ds = [];
      for (var t = 0; t < 70; t++) { var rew = t < 40 ? (r() < p ? 1 : 0) : 0, d = rew - V; V += alpha * d; Vs.push(V); Rs.push(rew); ds.push(d); }
      var c = C(), A = newSVG(svgWrap, container, 280, 'Learned value and prediction error over trials, with extinction after trial 40'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 130, x0: 0, x1: 70, y0: 0, y1: 1.1, xl: '', yl: 'value V', xt: [], yt: [[0, '0'], [0.5, '0.5'], [1, '1']] }, W), ax = plotAxes(svg, c, fs, o);
      el('rect', { x: ax.X(40), y: o.T, width: ax.X(70) - ax.X(40), height: o.B - o.T, fill: c.faint, 'fill-opacity': 0.25 }, svg);
      txt(svg, ax.X(55), o.T + 12, 'no reward', { size: fs(9), fill: c.muted });
      Rs.forEach(function (x, i) { if (x) el('circle', { cx: ax.X(i + 0.5), cy: ax.Y(1.05), r: 2.2, fill: AMBER }, svg); });
      polyline(svg, Vs.map(function (v, i) { return [ax.X(i), ax.Y(v)]; }), { stroke: PURPLE, 'stroke-width': 2.4 });
      var o2 = wide({ L: 54, R: W - 16, T: 160, B: 250, x0: 0, x1: 70, y0: -1, y1: 1, xl: 'trial', yl: 'error δ', yt: [[-1, '−1'], [0, '0'], [1, '+1']] }, W), ax2 = plotAxes(svg, c, fs, o2);
      el('line', { x1: o2.L, y1: ax2.Y(0), x2: o2.R, y2: ax2.Y(0), stroke: c.border }, svg);
      ds.forEach(function (d, i) { el('rect', { x: ax2.X(i + 0.15), y: Math.min(ax2.Y(0), ax2.Y(d)), width: Math.max(1, ax2.X(0.7) - ax2.X(0)), height: Math.abs(ax2.Y(d) - ax2.Y(0)), fill: d >= 0 ? BLUE : RED }, svg); });
      out.innerHTML = 'Robert Rescorla and Allan Wagner proposed that animals learn from <strong>surprise</strong>. After each trial the predicted value V moves toward what actually happened by a fraction α of the <strong>prediction error</strong> δ = reward − V. Early on rewards are surprising (large blue errors) and V rises; once V matches the reward rate (' + p + '), errors average zero and learning stops, even though rewards keep coming. When rewards stop at trial 40, negative errors (red) drive <strong>extinction</strong>. Value after trial 40: <strong>' + num(Vs[40], 2) + '</strong>. Amber dots mark rewarded trials.' +
        NOTE + 'V ← V + α(r − V); synthetic random rewards.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: TD error and dopamine
     ----------------------------------------------------------------------- */
  FIG['fig-br9-td'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var stage = 0, trials = [0, 30, 200];
    var svgWrap = div('', container);
    var act = buttons(container, ['Before learning', 'During learning', 'After learning', 'After learning, reward omitted'], function (q) { stage = q; act(q); draw(); });
    var out = readout(container);
    var T = 30, cueT = 5, rewT = 20, gamma = 0.98, alpha = 0.15;
    function train(n) { var V = new Float64Array(T + 1); for (var k = 0; k < n; k++) { for (var t = 0; t < T; t++) { var r = t === rewT ? 1 : 0, vt = t >= cueT ? V[t] : 0, vn = t + 1 >= cueT ? V[t + 1] : 0, d = r + gamma * vn - vt; if (t >= cueT) V[t] += alpha * d; } } return V; }
    function deltas(V, omit) { var D = []; for (var t = 0; t < T; t++) { var r = t === rewT && !omit ? 1 : 0, vt = t >= cueT ? V[t] : 0, vn = t + 1 >= cueT ? V[t + 1] : 0; D.push(r + gamma * vn - vt); } return D; }
    function draw() {
      var V = train(trials[Math.min(stage, 2)]), D = deltas(V, stage === 3), c = C(), A = newSVG(svgWrap, container, 250, 'Temporal-difference error over time within a trial, resembling dopamine neuron firing'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 30, B: 210, x0: 0, x1: T, y0: -1.1, y1: 1.1, xl: 'time in trial', yl: 'TD error δ ≈ dopamine', xt: [], yt: [[-1, '−1'], [0, '0'], [1, '+1']] }, W), ax = plotAxes(svg, c, fs, o);
      el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.border }, svg);
      el('line', { x1: ax.X(cueT), y1: o.T - 10, x2: ax.X(cueT), y2: o.B, stroke: GREEN, 'stroke-dasharray': '4 3' }, svg); txt(svg, ax.X(cueT), o.T - 14, 'cue', { size: fs(10), fill: GREEN, weight: 700 });
      el('line', { x1: ax.X(rewT + 0.5), y1: o.T - 10, x2: ax.X(rewT + 0.5), y2: o.B, stroke: AMBER, 'stroke-dasharray': '4 3' }, svg); txt(svg, ax.X(rewT + 0.5), o.T - 14, stage === 3 ? 'reward omitted' : 'reward', { size: fs(10), fill: AMBER, weight: 700 });
      D.forEach(function (d, t) { el('rect', { x: ax.X(t + 0.1), y: Math.min(ax.Y(0), ax.Y(d)), width: ax.X(0.8) - ax.X(0), height: Math.max(0.5, Math.abs(ax.Y(d) - ax.Y(0))), fill: d >= 0 ? BLUE : RED }, svg); });
      var msg = ['Before learning, nothing predicts the reward, so the error, and dopamine firing, bursts when the <strong>reward</strong> arrives.', 'During learning the error spreads backwards: the cue starts to predict reward, so part of the burst moves toward the cue.', 'After learning, dopamine neurons fire at the <strong>cue</strong>, which now predicts reward, and not at the fully predicted reward itself.', 'If the expected reward is withheld, firing <strong>dips</strong> below baseline exactly when the reward was due: a negative prediction error.'][stage];
      out.innerHTML = msg + ' Wolfram Schultz recorded exactly this pattern from midbrain dopamine neurons in monkeys, and with Peter Dayan and Read Montague showed it matches the <strong>temporal-difference error</strong> of reinforcement learning, δ = r + γV(next) − V(now). Dopamine broadcasts a teaching signal that tells the brain when things are better or worse than expected.' +
        NOTE + 'Tabular TD(0) with a cue at step 5 and reward at step 20; ' + trials[Math.min(stage, 2)] + ' training trials; γ = 0.98.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: drift diffusion
     ----------------------------------------------------------------------- */
  FIG['fig-br9-ddm'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var drift = 0.15, bound = 1.0, seed = 1;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'br9-dd-v', label: 'Evidence strength (drift)', min: 0, max: 0.5, step: 0.01, value: drift, unit: '', onChange: function (x) { drift = x; draw(); } });
    FIG.slider(ctr, { id: 'br9-dd-b', label: 'Caution (bound)', min: 0.4, max: 2, step: 0.05, value: bound, unit: '', onChange: function (x) { bound = x; draw(); } });
    var b2 = div('', container); btn('New trials', b2).addEventListener('click', function () { seed++; draw(); });
    var out = readout(container);
    function run(r, v, b) { var x = 0, t = 0, pts = [[0, 0]], dt = 5; while (Math.abs(x) < b && t < 4000) { x += v * 10 * dt / 1000 + 1.47 * Math.sqrt(dt / 1000) * gauss(r); t += dt; pts.push([t, Math.max(-b, Math.min(b, x))]); } return { pts: pts, t: t, ok: x >= b }; }
    function draw() {
      var r = rng(seed), c = C(), A = newSVG(svgWrap, container, 300, 'Noisy evidence accumulating to one of two bounds, with reaction-time distributions'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 40, B: 230, x0: 0, x1: 2000, y0: -2.1, y1: 2.1, xl: 'time (ms)', yl: 'evidence', xt: [[0, '0'], [500, '500'], [1000, '1000'], [1500, '1500'], [2000, '2000']], yt: [[0, '0']] }, W), ax = plotAxes(svg, c, fs, o);
      el('line', { x1: o.L, y1: ax.Y(bound), x2: o.R, y2: ax.Y(bound), stroke: GREEN, 'stroke-width': 2 }, svg); txt(svg, o.R - 4, ax.Y(bound) - 5, 'correct choice', { size: fs(9), fill: GREEN, anchor: 'end' });
      el('line', { x1: o.L, y1: ax.Y(-bound), x2: o.R, y2: ax.Y(-bound), stroke: RED, 'stroke-width': 2 }, svg); txt(svg, o.R - 4, ax.Y(-bound) + 13, 'error', { size: fs(9), fill: RED, anchor: 'end' });
      for (var k = 0; k < 6; k++) { var q = run(r, drift, bound); polyline(svg, q.pts.filter(function (p) { return p[0] <= 2000; }).map(function (p) { return [ax.X(p[0]), ax.Y(p[1])]; }), { stroke: q.ok ? BLUE : RED, 'stroke-width': 1.4, 'stroke-opacity': 0.75 }); }
      var nC = 0, rts = []; for (k = 0; k < 400; k++) { q = run(r, drift, bound); if (q.ok) nC++; rts.push(q.t); }
      rts.sort(function (a, b) { return a - b; }); var med = rts[200];
      var hist = new Array(20).fill(0); rts.forEach(function (t) { if (t < 2000) hist[Math.floor(t / 100)]++; }); var hm = Math.max.apply(null, hist);
      hist.forEach(function (h, i) { el('rect', { x: ax.X(i * 100) + 1, y: o.T - 4 - 30 * h / hm, width: ax.X(100) - ax.X(0) - 2, height: 30 * h / hm, fill: PURPLE, 'fill-opacity': 0.55 }, svg); });
      txt(svg, o.L, 12, 'reaction-time distribution', { size: fs(9), fill: c.muted, anchor: 'start' });
      out.innerHTML = 'In the <strong>drift-diffusion model</strong>, noisy evidence accumulates over time until it reaches a bound, triggering a choice. Stronger evidence (larger drift) gives faster, more accurate decisions; a higher bound (more caution) gives slower but more accurate ones, the <strong>speed–accuracy trade-off</strong>. Here accuracy is <strong>' + pct(nC / 400, 0) + '</strong> and the median reaction time is <strong>' + med + ' ms</strong>. The model, due to Roger Ratcliff, fits human reaction-time distributions, which are skewed with a long tail, as the purple histogram shows. Its continuous version is the optimal sequential test of Abraham Wald.' +
        NOTE + '400 simulated trials per setting; illustrative noise and time scale.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: parietal neurons ramp to a bound
     ----------------------------------------------------------------------- */
  FIG['fig-br9-lip'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var sel = [true, true, true, true];
    var COH = [[0.032, '3.2%'], [0.128, '12.8%'], [0.256, '25.6%'], [0.512, '51.2%']], COLS = [AMBER, GREEN, BLUE, PURPLE];
    var svgWrap = div('', container);
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 260, 'Average firing of parietal neurons rising at rates set by motion strength, reaching a common level before the choice'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 200, x0: 0, x1: 900, y0: 10, y1: 72, xl: 'time from motion onset (ms)', yl: 'firing rate (Hz)', xt: [[0, '0'], [200, '200'], [400, '400'], [600, '600'], [800, '800']], yt: [[20, '20'], [40, '40'], [60, '60']] }, W), ax = plotAxes(svg, c, fs, o);
      el('line', { x1: o.L, y1: ax.Y(62), x2: o.R, y2: ax.Y(62), stroke: c.faint, 'stroke-dasharray': '4 3' }, svg); txt(svg, o.R - 4, ax.Y(62) - 5, 'decision threshold', { size: fs(9), fill: c.muted, anchor: 'end' });
      var rows = [];
      COH.forEach(function (q, i) { var k = 0.045 + 0.30 * q[0], rt = 200 + (62 - 25) / k; var pts = []; for (var t = 0; t <= Math.min(900, rt); t += 10) pts.push([t, t < 200 ? 25 + 5 * Math.exp(-Math.pow((t - 120) / 40, 2)) : Math.min(62, 25 + (t - 200) * k)]); polyline(svg, pts.map(function (p) { return [ax.X(p[0]), ax.Y(p[1])]; }), { stroke: COLS[i], 'stroke-width': 2.6 }); rows.push([COLS[i], 'motion ' + q[1] + ': choice at about ' + Math.round(Math.min(rt, 900) / 10) * 10 + ' ms']); });
      vleg(svg, rows.map(function (r) { return [r[0], r[1].split(':')[0]]; }), o.L + 8, o.T + 8, fs, c.ink2);
      out.innerHTML = 'Monkeys watched clouds of moving dots, a fraction of which (the coherence) moved together, and reported the direction with an eye movement. Jamie Roitman and Michael Shadlen found that neurons in the lateral intraparietal area (LIP) <strong>ramp up</strong> their firing at a rate set by the strength of the motion, and the monkey responds when the rate reaches a common level. Strong motion: steep ramp, fast choice; weak motion: shallow ramp, slow choice. These neurons look like the accumulator of the drift-diffusion model made of flesh, though whether they cause the decision is still debated.' +
        NOTE + 'Schematic averages inspired by Roitman and Shadlen (2002); not their data.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-br9'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'In Rescorla–Wagner learning, change is driven by…', options: ['Prediction error', 'Reward size only', 'Time', 'Random noise'], answer: 0, explanation: 'δ = r − V.' },
      { question: 'When a reward is fully predicted, learning…', options: ['Stops', 'Accelerates', 'Reverses', 'Becomes random'], answer: 0, explanation: 'Zero error.' },
      { question: 'After learning, dopamine neurons fire at…', options: ['The predictive cue', 'The predicted reward', 'Random times', 'Never'], answer: 0, explanation: 'Schultz et al., 1997.' },
      { question: 'Omitting an expected reward makes dopamine firing…', options: ['Dip below baseline', 'Burst', 'Stay unchanged', 'Double'], answer: 0, explanation: 'Negative error.' },
      { question: 'The TD error is…', options: ['r + γV(next) − V(now)', 'r × V', 'V − r only', 'γ²'], answer: 0, explanation: 'Sutton, 1988.' },
      { question: 'In drift diffusion, raising the bound…', options: ['Slows decisions but improves accuracy', 'Speeds decisions', 'Lowers accuracy', 'Has no effect'], answer: 0, explanation: 'Speed–accuracy.' },
      { question: 'Stronger evidence gives…', options: ['Faster and more accurate choices', 'Slower choices', 'More errors', 'No change'], answer: 0, explanation: 'Larger drift.' },
      { question: 'Reaction-time distributions are typically…', options: ['Skewed with a long tail', 'Symmetric', 'Uniform', 'Bimodal'], answer: 0, explanation: 'Predicted by diffusion.' },
      { question: 'LIP neurons during a motion decision…', options: ['Ramp up toward a threshold', 'Stay flat', 'Fire only at reward', 'Fire randomly'], answer: 0, explanation: 'Roitman and Shadlen, 2002.' },
      { question: 'Olds and Milner found rats would…', options: ['Press a lever to stimulate reward regions', 'Avoid all stimulation', 'Sleep', 'Learn mazes faster'], answer: 0, explanation: '1954.' }
    ]);
  };
})();
