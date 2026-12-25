/* ==========================================================================
   RNLearn — How Brains Compute | The Brain as a Computer, Part 1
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
  var SER_PART = 1;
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
    { name: 'Seeing neurons', color: '#b45309' },
    { name: 'Brains as machines', color: '#2563eb' },
    { name: 'Measuring the brain', color: '#0d9488' }
  ];
  var EVENTS = [
    { year: '1873', icon: '🖤', era: 0, sec: 3, title: 'The black reaction', text: 'Camillo Golgi develops a silver stain that blackens a few whole neurons at random.' },
    { year: '1888', icon: '🔬', era: 0, sec: 3, title: 'Separate cells', text: 'Santiago Ramón y Cajal, using Golgi’s stain, argues that the nervous system is made of separate cells.' },
    { year: '1906', icon: '🏅', era: 0, sec: 3, title: 'A shared Nobel Prize', text: 'Golgi and Cajal share the Nobel Prize while still disagreeing about the neuron doctrine.' },
    { year: '1943', icon: '⚙️', era: 1, sec: 5, title: 'Logical neurons', text: 'Warren McCulloch and Walter Pitts show that networks of idealised neurons can compute logical functions.' },
    { year: '1958', icon: '📘', era: 1, sec: 6, title: 'The Computer and the Brain', text: 'John von Neumann’s unfinished lectures contrast the brain’s slow, parallel and imprecise elements with digital machines.' },
    { year: '1982', icon: '🪜', era: 1, sec: 8, title: 'Three levels', text: 'David Marr’s Vision argues that a computing system must be understood at the levels of task, algorithm and hardware.' },
    { year: '2001', icon: '🔋', era: 2, sec: 7, title: 'Energy budget', text: 'David Attwell and Simon Laughlin estimate how the brain spends its energy on signalling.' },
    { year: '2009', icon: '🧮', era: 2, sec: 4, title: 'Counting neurons', text: 'Frederico Azevedo, Suzana Herculano-Houzel and colleagues count about 86 billion neurons in the human brain.' }
  ];
  FIG['fig-br1-timeline'] = function (figEl) {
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
     Figure: brain and computer compared
     ----------------------------------------------------------------------- */
  FIG['fig-br1-cmp'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Q = [
      ['Number of elements', 'neurons', 8.6e10, 'transistors in a large chip', 1e11, 'count', 'The human brain has about 86 billion neurons; a large modern processor has tens of billions of transistors, a similar number. But a neuron is far more complex than a transistor.'],
      ['Connections', 'synapses', 1e14, 'transistor connections', 3e11, 'count', 'Each neuron connects to thousands of others, giving roughly 10¹⁴ synapses. A transistor connects to only a few others.'],
      ['Speed of an element', 'max neuron firing (per s)', 1e3, 'transistor switching (per s)', 3e9, 'per second', 'Neurons fire at most a few hundred times a second, millions of times slower than transistors switch.'],
      ['Signal speed', 'fast axon (m/s)', 100, 'electrical signal in wire (m/s)', 2e8, 'm/s', 'Nerve impulses travel at 1–100 m/s; electrical signals in wires move at a large fraction of the speed of light.'],
      ['Power', 'whole brain (W)', 20, 'one AI accelerator chip (W)', 700, 'watts', 'The brain runs on about 20 W, the power of a dim light bulb. Training large AI models uses thousands of chips, each drawing hundreds of watts.']
    ];
    var k = 0;
    var svgWrap = div('', container);
    var act = buttons(container, Q.map(function (q) { return q[0]; }), function (q) { k = q; act(q); draw(); });
    var out = readout(container);
    function draw() {
      var q = Q[k], c = C(), A = newSVG(svgWrap, container, 170, 'Two bars on a logarithmic scale comparing the brain and a computer'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var L = 20, R = W - 20, lo = Math.max(0, Math.floor(Math.log10(Math.min(q[2], q[4]))) - 1), hi = Math.ceil(Math.log10(Math.max(q[2], q[4]))) + 1, X = function (v) { return L + (Math.log10(v) - lo) / (hi - lo) * (R - L); };
      for (var e = lo; e <= hi; e += (nar && hi - lo > 8 ? 2 : 1)) { el('line', { x1: X(Math.pow(10, e)), y1: 20, x2: X(Math.pow(10, e)), y2: 130, stroke: c.border }, svg); txt(svg, X(Math.pow(10, e)), 146, '10' + sup(e), { size: fs(9), fill: c.muted }); }
      [[q[1], q[2], PURPLE, 34], [q[3], q[4], BLUE, 86]].forEach(function (b) { el('rect', { x: L, y: b[3], width: Math.max(2, X(b[1]) - L), height: 26, fill: b[2], 'fill-opacity': 0.8 }, svg); txt(svg, L + 6, b[3] - 5, (b[2] === PURPLE ? 'Brain: ' : 'Computer: ') + b[0] + ' ≈ ' + sci(b[1], 1), { size: fs(nar ? 9 : 10), fill: c.ink, anchor: 'start' }); });
      txt(svg, W / 2, 164, 'logarithmic scale (' + q[5] + ')', { size: fs(9), fill: c.muted });
      out.innerHTML = q[6] + ' Ratio: <strong>' + (q[2] > q[4] ? 'brain ×' + sci(q[2] / q[4], 1) : 'computer ×' + sci(q[4] / q[2], 1)) + '</strong>. The brain wins by doing a vast amount in parallel with slow, cheap, unreliable parts.' +
        NOTE + 'Order-of-magnitude comparisons; chip figures are typical of large processors and accelerators in the 2020s.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: a McCulloch–Pitts neuron
     ----------------------------------------------------------------------- */
  FIG['fig-br1-mp'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var G = [['AND', [1, 1], 2], ['OR', [1, 1], 1], ['NOT x₁', [-1, 0], 0], ['x₁ AND NOT x₂', [1, -1], 1]];
    var g = 0, x = [1, 0];
    var svgWrap = div('', container);
    var act = buttons(container, G.map(function (q) { return q[0]; }), function (q) { g = q; act(q); draw(); });
    var row = div('', container); row.style.cssText = ROW_CSS;
    var b1 = btn('Toggle x₁', row), b2 = btn('Toggle x₂', row);
    b1.addEventListener('click', function () { x[0] = 1 - x[0]; draw(); }); b2.addEventListener('click', function () { x[1] = 1 - x[1]; draw(); });
    var out = readout(container);
    function draw() {
      var q = G[g], s = q[1][0] * x[0] + q[1][1] * x[1], y = s >= q[2] ? 1 : 0;
      var c = C(), A = newSVG(svgWrap, container, 210, 'A threshold neuron with two binary inputs, weights, a threshold and an output'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var cx = W * 0.5, cy = 90, ix = nar ? 40 : W * 0.18;
      [0, 1].forEach(function (i) { var iy = 50 + i * 80, on = x[i]; el('circle', { cx: ix, cy: iy, r: 18, fill: on ? AMBER : c.surface, stroke: c.ink2 }, svg); txt(svg, ix, iy + 5, 'x' + '₁₂'[i] + '=' + on, { size: fs(9), fill: c.ink }); var w = q[1][i]; el('line', { x1: ix + 18, y1: iy, x2: cx - 34, y2: cy + (i ? 12 : -12), stroke: w > 0 ? GREEN : w < 0 ? RED : c.faint, 'stroke-width': Math.abs(w) * 2 + 1, 'stroke-dasharray': w ? 'none' : '3 3' }, svg); txt(svg, (ix + cx) / 2, (iy + cy) / 2 - 8, 'w=' + w, { size: fs(9), fill: w > 0 ? GREEN : w < 0 ? RED : c.muted }); });
      el('circle', { cx: cx, cy: cy, r: 34, fill: y ? PURPLE : c.surface, 'fill-opacity': y ? 0.25 : 1, stroke: PURPLE, 'stroke-width': 2 }, svg);
      txt(svg, cx, cy - 4, 'Σ = ' + s, { size: fs(10), fill: c.ink }); txt(svg, cx, cy + 12, 'θ = ' + q[2], { size: fs(10), fill: c.ink2 });
      arrow(svg, cx + 34, cy, W - (nar ? 60 : W * 0.2), cy, c.ink2, 2); el('circle', { cx: W - (nar ? 40 : W * 0.18), cy: cy, r: 18, fill: y ? PURPLE : c.surface, stroke: c.ink2 }, svg); txt(svg, W - (nar ? 40 : W * 0.18), cy + 5, 'y=' + y, { size: fs(10), fill: y ? '#fff' : c.ink }); 
      var tt = [[0, 0], [0, 1], [1, 0], [1, 1]].map(function (p) { return (q[1][0] * p[0] + q[1][1] * p[1] >= q[2]) ? 1 : 0; });
      txt(svg, W / 2, 196, 'truth table (x₁x₂ → y):  00→' + tt[0] + '   01→' + tt[1] + '   10→' + tt[2] + '   11→' + tt[3], { size: fs(9), fill: c.ink2 });
      out.innerHTML = 'A McCulloch–Pitts neuron adds its weighted binary inputs and fires (y = 1) if the sum reaches the threshold θ. Here Σ = ' + s + (y ? ' ≥ ' : ' &lt; ') + q[2] + ', so it ' + (y ? '<strong>fires</strong>' : '<strong>stays silent</strong>') + '. With suitable weights and thresholds such units compute <strong>' + q[0] + '</strong> and every other logical function, so networks of them can in principle compute anything a digital computer can. Inhibitory inputs (negative weights, red) are essential for NOT.' +
        NOTE + 'McCulloch and Pitts (1943) treated inhibition as absolute; weighted negative inputs are the modern equivalent.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the hundred-step rule
     ----------------------------------------------------------------------- */
  FIG['fig-br1-steps'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var T = 150, st = 5;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'br1-st-t', label: 'Time to recognise an image', min: 50, max: 500, step: 10, value: T, unit: ' ms', onChange: function (x) { T = x; draw(); } });
    FIG.slider(ctr, { id: 'br1-st-s', label: 'Time per neural step', min: 2, max: 20, step: 1, value: st, unit: ' ms', onChange: function (x) { st = x; draw(); } });
    var out = readout(container);
    function draw() {
      var n = Math.floor(T / st), c = C(), A = newSVG(svgWrap, container, 170, 'A chain of neural processing steps that fit within the recognition time'), svg = A.svg, fs = A.fs, W = A.W;
      var L = 20, R = W - 20, X = function (t) { return L + t / 500 * (R - L); };
      el('rect', { x: L, y: 40, width: X(T) - L, height: 50, fill: PURPLE, 'fill-opacity': 0.08, stroke: PURPLE }, svg);
      for (var i = 0; i < n; i++) { el('circle', { cx: X((i + 0.5) * st), cy: 65, r: Math.max(1.5, Math.min(7, (X(st) - X(0)) * 0.3)), fill: PURPLE }, svg); }
      [0, 100, 200, 300, 400, 500].forEach(function (t) { txt(svg, X(t), 112, t + ' ms', { size: fs(9), fill: c.muted }); });
      txt(svg, L, 30, n + ' serial steps fit', { size: fs(10), fill: PURPLE, anchor: 'start', weight: 700 });
      var cpu = T * 1e-3 * 3e9; txt(svg, L, 146, '3 GHz processor core: ' + sci(cpu, 1) + ' steps', { size: fs(10), fill: BLUE, anchor: 'start' });
      out.innerHTML = 'People can recognise an object in a glimpse of about 150 ms. If each neuron needs ' + st + ' ms to integrate its inputs and fire, the signal can pass through only about <strong>' + n + ' neurons in a row</strong>. Jerome Feldman and Dana Ballard called this the hundred-step rule: whatever algorithm the brain uses must work in a few dozen serial steps, so it must be <strong>massively parallel</strong>, with millions of neurons working at once at each step.' +
        NOTE + 'Illustrative; real visual processing involves feedback and overlapping steps.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the cost of spikes
     ----------------------------------------------------------------------- */
  FIG['fig-br1-en'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var rate = 1, frac = 100;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'br1-en-r', label: 'Firing rate of active neurons', min: 0.1, max: 50, step: 0.1, value: rate, unit: ' Hz', onChange: function (x) { rate = x; draw(); } });
    FIG.slider(ctr, { id: 'br1-en-f', label: 'Share of neurons active', min: 1, max: 100, step: 1, value: frac, unit: '%', onChange: function (x) { frac = x; draw(); } });
    var out = readout(container);
    var EJ = 1e9 * 8e-20, N = 8.6e10, base = 4;
    function P(r, f) { return base + N * f * r * EJ; }
    function draw() {
      var p = P(rate, frac / 100), c = C(), A = newSVG(svgWrap, container, 220, 'Estimated brain power against average firing rate, with the 20 watt budget marked'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 180, x0: 0, x1: 50, y0: 0, y1: 120, xl: 'firing rate of active neurons (Hz)', yl: 'power (W)', yt: [[0, '0'], [20, '20'], [40, '40'], [80, '80'], [120, '120']] }, W);
      var ax = plotAxes(svg, c, fs, o);
      el('rect', { x: o.L, y: ax.Y(120), width: o.R - o.L, height: ax.Y(20) - ax.Y(120), fill: RED, 'fill-opacity': 0.06 }, svg);
      el('line', { x1: o.L, y1: ax.Y(20), x2: o.R, y2: ax.Y(20), stroke: RED, 'stroke-dasharray': '5 4' }, svg); txt(svg, o.R - 4, ax.Y(20) - 5, 'available: about 20 W', { size: fs(9), fill: RED, anchor: 'end' });
      var pts = []; for (var r = 0; r <= 50; r += 0.25) { var v = P(r, frac / 100); if (v > 120) break; pts.push([ax.X(r), ax.Y(v)]); } polyline(svg, pts, { stroke: PURPLE, 'stroke-width': 2.6 });
      if (p <= 120) el('circle', { cx: ax.X(rate), cy: ax.Y(p), r: 6, fill: AMBER, stroke: c.ink }, svg); else txt(svg, ax.X(rate), o.T + 12, '↑ ' + Math.round(p) + ' W', { size: fs(10), fill: AMBER, weight: 700 });
      out.innerHTML = 'Each spike, with the synaptic activity it triggers, costs roughly 10⁹ ATP molecules, about ' + sci(EJ, 1) + ' J. With ' + frac + '% of 86 billion neurons firing at ' + rate + ' Hz, signalling plus a ' + base + ' W baseline needs about <strong>' + num(p, 1) + ' W</strong>' + (p > 20 ? ', <strong>more than the brain’s budget</strong>.' : ', within the brain’s budget.') + ' Peter Lennie concluded that only a small fraction of cortical neurons can be strongly active at once. The brain must use <strong>sparse codes</strong>: most neurons are quiet most of the time.' +
        NOTE + 'Order-of-magnitude model: 10⁹ ATP per spike at 8 × 10⁻²⁰ J per ATP, and a 4 W non-signalling baseline, both illustrative.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-br1'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'About how many neurons are in the human brain?', options: ['86 billion', '86 million', '86 trillion', '8.6 thousand'], answer: 0, explanation: 'Azevedo and colleagues, 2009.' },
      { question: 'Who argued that the nervous system is made of separate cells?', options: ['Cajal', 'Golgi', 'von Neumann', 'Marr'], answer: 0, explanation: 'The neuron doctrine.' },
      { question: 'The brain’s power consumption is about…', options: ['20 W', '2 W', '200 W', '2 kW'], answer: 0, explanation: 'About a fifth of resting metabolism.' },
      { question: 'A McCulloch–Pitts neuron…', options: ['Fires when weighted inputs reach a threshold', 'Stores bits in memory', 'Has continuous output', 'Cannot compute NOT'], answer: 0, explanation: '1943 threshold logic.' },
      { question: 'Neurons fire at most about…', options: ['Hundreds of times per second', 'Billions of times per second', 'Once per minute', 'Once per hour'], answer: 0, explanation: 'Refractory period limits rate.' },
      { question: 'The hundred-step rule implies the brain is…', options: ['Massively parallel', 'Serial', 'Digital', 'Clocked'], answer: 0, explanation: 'Few serial steps in 150 ms.' },
      { question: 'Why must cortical codes be sparse?', options: ['Spikes are energetically costly', 'Neurons are fast', 'Synapses are few', 'Heat is irrelevant'], answer: 0, explanation: 'Energy budget.' },
      { question: 'Marr’s three levels are…', options: ['Computation, algorithm, implementation', 'Atoms, cells, organs', 'Input, process, output', 'Sense, think, act'], answer: 0, explanation: 'Vision, 1982.' },
      { question: 'Roughly how many synapses are there?', options: ['10¹⁴', '10⁶', '10⁹', '10²⁰'], answer: 0, explanation: 'Thousands per neuron.' },
      { question: 'Golgi’s staining method was called…', options: ['The black reaction', 'The blue reaction', 'Fluorescence', 'Electron microscopy'], answer: 0, explanation: 'Silver chromate.' }
    ]);
  };
})();
