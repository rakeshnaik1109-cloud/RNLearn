/* ==========================================================================
   RNLearn — How Brains Compute | Hebbian Learning and Plasticity, Part 7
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
  var SER_PART = 7;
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
    { name: 'The idea', color: '#b45309' },
    { name: 'Measuring plasticity', color: '#2563eb' },
    { name: 'Rules and stability', color: '#0d9488' }
  ];
  var EVENTS = [
    { year: '1949', icon: '🔗', era: 0, sec: 3, title: 'Hebb’s postulate', text: 'Donald Hebb proposes that a synapse strengthens when its input repeatedly helps fire the target neuron.' },
    { year: '1973', icon: '📈', era: 1, sec: 4, title: 'Long-term potentiation', text: 'Tim Bliss and Terje Lømo find that brief high-frequency stimulation strengthens hippocampal synapses for hours.' },
    { year: '1982', icon: '🧭', era: 2, sec: 7, title: 'Oja’s rule', text: 'Erkki Oja shows that a normalised Hebbian rule makes a neuron extract the principal component of its inputs.' },
    { year: '1982', icon: '⚖️', era: 2, sec: 8, title: 'The BCM rule', text: 'Elie Bienenstock, Leon Cooper and Paul Munro propose a sliding threshold between weakening and strengthening.' },
    { year: '1992', icon: '📉', era: 1, sec: 5, title: 'Long-term depression', text: 'Serena Dudek and Mark Bear show that low-frequency stimulation weakens hippocampal synapses.' },
    { year: '1997', icon: '⏱️', era: 1, sec: 6, title: 'Timing matters', text: 'Henry Markram and colleagues find that the order of pre- and postsynaptic spikes decides the direction of change.' },
    { year: '1998', icon: '📊', era: 1, sec: 6, title: 'The STDP window', text: 'Guo-qiang Bi and Mu-ming Poo map the millisecond timing window of spike-timing-dependent plasticity.' },
    { year: '1998', icon: '🎚️', era: 2, sec: 8, title: 'Synaptic scaling', text: 'Gina Turrigiano and colleagues find that neurons scale all their synapses to keep their firing in range.' }
  ];
  FIG['fig-br7-timeline'] = function (figEl) {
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
     Figure: Hebb and Oja learning
     ----------------------------------------------------------------------- */
  FIG['fig-br7-oja'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var rule = 1, rho = 0.8, steps = 200, seed = 3;
    var svgWrap = div('', container);
    var act = buttons(container, ['Plain Hebb', 'Oja’s rule'], function (q) { rule = q; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'br7-oj-r', label: 'Input correlation', min: -0.9, max: 0.9, step: 0.05, value: rho, unit: '', onChange: function (x) { rho = x; draw(); } });
    FIG.slider(ctr, { id: 'br7-oj-s', label: 'Learning steps', min: 0, max: 600, step: 10, value: steps, unit: '', onChange: function (x) { steps = x; draw(); } });
    var out = readout(container);
    function draw() {
      var r = rng(seed), pts = [], w = [0.3, -0.5], path = [w.slice()], eta = 0.02, a = Math.sqrt((1 + rho) / 2), b = Math.sqrt((1 - rho) / 2);
      for (var i = 0; i < 600; i++) { var z1 = gauss(r), z2 = gauss(r), x1 = a * z1 + b * z2, x2 = a * z1 - b * z2; pts.push([x1, x2]); if (i < steps) { var y = w[0] * x1 + w[1] * x2; if (rule) { w[0] += eta * y * (x1 - y * w[0]); w[1] += eta * y * (x2 - y * w[1]); } else { w[0] += eta * y * x1; w[1] += eta * y * x2; } path.push(w.slice()); } }
      var c = C(), A = newSVG(svgWrap, container, 330, 'Scatter of two correlated inputs and the learned weight vector'), svg = A.svg, fs = A.fs, W = A.W;
      var cx = W / 2, cy = 145, S = 42;
      el('line', { x1: cx - 130, y1: cy, x2: cx + 130, y2: cy, stroke: c.border }, svg); el('line', { x1: cx, y1: cy - 130, x2: cx, y2: cy + 130, stroke: c.border }, svg);
      pts.forEach(function (p) { el('circle', { cx: cx + p[0] * S, cy: cy - p[1] * S, r: 1.8, fill: c.muted, 'fill-opacity': 0.5 }, svg); });
      var pc = rho >= 0 ? [Math.SQRT1_2, Math.SQRT1_2] : [Math.SQRT1_2, -Math.SQRT1_2];
      el('line', { x1: cx - pc[0] * 3 * S, y1: cy + pc[1] * 3 * S, x2: cx + pc[0] * 3 * S, y2: cy - pc[1] * 3 * S, stroke: GREEN, 'stroke-dasharray': '5 4' }, svg);
      polyline(svg, path.map(function (q) { var L = Math.hypot(q[0], q[1]), s = L > 3 ? 3 / L : 1; return [cx + q[0] * S * s, cy - q[1] * S * s]; }), { stroke: AMBER, 'stroke-width': 1.2, 'stroke-opacity': 0.7 });
      var L = Math.hypot(w[0], w[1]), sc = L > 3 ? 3 / L : 1; arrow(svg, cx, cy, cx + w[0] * S * sc, cy - w[1] * S * sc, PURPLE, 3, 10);
      txt(svg, 10, 16, 'input 1 →, input 2 ↑', { size: fs(9), fill: c.muted, anchor: 'start' });
      vleg(svg, [[PURPLE, 'weight vector'], [AMBER, 'its path'], [GREEN, 'main axis of the data', '5 4']], W < 560 ? 10 : W / 2 + 150, W < 560 ? 290 : 30, fs, c.ink2);
      var ang = Math.abs(Math.atan2(w[1], w[0]) - Math.atan2(pc[1], pc[0])) * 180 / Math.PI; ang = Math.min(ang, Math.abs(180 - ang));
      out.innerHTML = 'A neuron receives two inputs whose activities are correlated (ρ = ' + rho + '). Hebb’s rule, Δw = η·y·x, strengthens each weight when its input and the output are active together. After ' + steps + ' steps the weight vector has length <strong>' + (L > 1e3 ? sci(L, 1) : num(L, 2)) + '</strong> and lies ' + num(ang, 1) + '° from the main axis of the data. ' + (rule ? 'Erkki Oja’s rule adds a decay term, Δw = η·y·(x − y·w), that keeps the length near 1: the neuron learns the <strong>first principal component</strong> of its inputs, the direction of greatest variance.' : 'The direction is right, but plain Hebbian learning is <strong>unstable</strong>: the weights grow without limit, because stronger weights cause stronger outputs, which strengthen the weights further.') +
        NOTE + 'Gaussian inputs with unit variance; learning rate 0.02; arrows beyond length 3 drawn shortened.</span>';
    }
    act(1); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: LTP and LTD by frequency
     ----------------------------------------------------------------------- */
  FIG['fig-br7-ltp'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var f = 100;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'br7-lt-f', label: 'Stimulation frequency (log scale)', min: -0.3, max: 2.0, step: 0.01, value: 2, unit: '', onChange: function (x) { f = Math.pow(10, x); draw(); } });
    var out = readout(container);
    function dw(fr) { var lf = Math.log10(fr); return 45 * (1 / (1 + Math.exp(-(lf - 1.25) / 0.12))) - 22 * Math.exp(-Math.pow((lf - 0.2) / 0.45, 2)); }
    function draw() {
      setVal(container, 'br7-lt-f', num(f, f < 10 ? 1 : 0) + ' Hz');
      var d = dw(f), c = C(), A = newSVG(svgWrap, container, 300, 'Lasting change in synaptic strength against stimulation frequency, and the time course after stimulation'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 120, x0: -0.3, x1: 2, y0: -30, y1: 50, xl: 'stimulation frequency (Hz, log scale)', yl: 'change (%)', xt: [[0, '1'], [1, '10'], [2, '100']], yt: [[-20, '−20'], [0, '0'], [20, '+20'], [40, '+40']] }, W);
      var ax = plotAxes(svg, c, fs, o);
      el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.border }, svg);
      fplot(svg, ax, o, function (x) { return dw(Math.pow(10, x)); }, { stroke: PURPLE, 'stroke-width': 2.4 }, 200);
      el('circle', { cx: ax.X(Math.log10(f)), cy: ax.Y(d), r: 6, fill: AMBER, stroke: c.ink }, svg);
      var o2 = wide({ L: 54, R: W - 16, T: 160, B: 262, x0: -20, x1: 60, y0: 60, y1: 160, xl: 'time (min)', yl: 'response (%)', yt: [[60, '60'], [100, '100'], [140, '140']] }, W);
      var ax2 = plotAxes(svg, c, fs, o2), r = rng(5), p = [];
      for (var t = -20; t <= 60; t += 1) { var v = t < 0 ? 100 : 100 + d * (1 + 1.2 * Math.exp(-t / 4)); el('circle', { cx: ax2.X(t), cy: ax2.Y(v + 3 * gauss(r)), r: 2, fill: d >= 0 ? BLUE : RED }, svg); }
      el('line', { x1: ax2.X(0), y1: o2.T, x2: ax2.X(0), y2: o2.B, stroke: AMBER, 'stroke-width': 2 }, svg); txt(svg, ax2.X(0) + 4, o2.T + 10, 'stimulation', { size: fs(8), fill: AMBER, anchor: 'start' });
      out.innerHTML = 'Tim Bliss and Terje Lømo found that a brief burst of high-frequency stimulation makes hippocampal synapses respond more strongly for hours or longer: <strong>long-term potentiation</strong> (LTP). Serena Dudek and Mark Bear found the opposite after prolonged low-frequency stimulation: <strong>long-term depression</strong> (LTD). At ' + num(f, f < 10 ? 1 : 0) + ' Hz the lasting change here is <strong>' + (d >= 0 ? '+' : '') + num(d, 0) + '%</strong>. The key is calcium entering through NMDA receptors, which open only when glutamate is bound and the cell is depolarised: strong, coincident activity gives a large calcium signal and LTP; weak activity gives a modest one and LTD.' +
        NOTE + 'Schematic frequency–response curve after hippocampal CA1 data; time course illustrative with synthetic noise.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: spike-timing-dependent plasticity
     ----------------------------------------------------------------------- */
  FIG['fig-br7-stdp'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var dt = 10;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'br7-sd-t', label: 'Post spike time minus pre spike time', min: -80, max: 80, step: 1, value: dt, unit: ' ms', onChange: function (x) { dt = x; draw(); } });
    var out = readout(container);
    function w(t) { return t > 0 ? 80 * Math.exp(-t / 17) : t < 0 ? -40 * Math.exp(t / 34) : 0; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 270, 'The STDP window: change in synaptic strength against the timing between pre- and postsynaptic spikes'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 80, B: 240, x0: -80, x1: 80, y0: -50, y1: 90, xl: 'Δt = t(post) − t(pre) (ms)', yl: 'change (%)', yt: [[-40, '−40'], [0, '0'], [40, '+40'], [80, '+80']] }, W);
      var ax = plotAxes(svg, c, fs, o);
      el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.border }, svg); el('line', { x1: ax.X(0), y1: o.T, x2: ax.X(0), y2: o.B, stroke: c.border }, svg);
      fplot(svg, ax, o, function (t) { return t > 0 ? w(t) : NaN; }, { stroke: BLUE, 'stroke-width': 2.4 }, 200);
      fplot(svg, ax, o, function (t) { return t < 0 ? w(t) : NaN; }, { stroke: RED, 'stroke-width': 2.4 }, 200);
      el('circle', { cx: ax.X(dt), cy: ax.Y(w(dt)), r: 6, fill: AMBER, stroke: c.ink }, svg);
      var mid = W / 2, sc = (o.R - o.L) / 160 * 0.9, tp = mid - dt / 2 * sc, tq = mid + dt / 2 * sc;
      txt(svg, mid - 110, 24, 'pre', { size: fs(9), fill: c.ink2, anchor: 'end' }); txt(svg, mid - 110, 52, 'post', { size: fs(9), fill: c.ink2, anchor: 'end' });
      el('line', { x1: mid - 100, y1: 20, x2: mid + 100, y2: 20, stroke: c.border }, svg); el('line', { x1: mid - 100, y1: 48, x2: mid + 100, y2: 48, stroke: c.border }, svg);
      el('line', { x1: tp, y1: 10, x2: tp, y2: 30, stroke: GREEN, 'stroke-width': 3 }, svg); el('line', { x1: tq, y1: 38, x2: tq, y2: 58, stroke: PURPLE, 'stroke-width': 3 }, svg);
      out.innerHTML = 'Henry Markram and colleagues, and then Guo-qiang Bi and Mu-ming Poo, found that the <strong>order</strong> of spikes matters. If the presynaptic neuron fires a few milliseconds <strong>before</strong> the postsynaptic one (Δt &gt; 0), so that it may have helped cause the spike, the synapse strengthens; if it fires <strong>after</strong>, it weakens. With Δt = ' + dt + ' ms the change is <strong>' + (w(dt) >= 0 ? '+' : '') + num(w(dt), 0) + '%</strong>. This <strong>spike-timing-dependent plasticity</strong> makes Hebb’s “takes part in firing it” precise, and lets networks learn sequences and causal order.' +
        NOTE + 'Exponential window with illustrative amplitudes and time constants (17 ms and 34 ms), resembling cultured hippocampal data.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: BCM sliding threshold
     ----------------------------------------------------------------------- */
  FIG['fig-br7-bcm'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var avg = 10, y = 15;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'br7-bc-a', label: 'Recent average activity', min: 2, max: 30, step: 0.5, value: avg, unit: ' Hz', onChange: function (x) { avg = x; draw(); } });
    FIG.slider(ctr, { id: 'br7-bc-y', label: 'Current postsynaptic activity', min: 0, max: 40, step: 0.5, value: y, unit: ' Hz', onChange: function (x) { y = x; draw(); } });
    var out = readout(container);
    function draw() {
      var th = avg * avg / 10, f = function (yy) { return yy * (yy - th) / 40; }, c = C(), A = newSVG(svgWrap, container, 230, 'Synaptic change against postsynaptic activity, with a threshold that slides with recent activity'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 190, x0: 0, x1: 40, y0: -12, y1: 20, xl: 'postsynaptic activity (Hz)', yl: 'weight change', yt: [[0, '0']] }, W);
      var ax = plotAxes(svg, c, fs, o);
      el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.border }, svg);
      fplot(svg, ax, o, function (yy) { return Math.max(-12, Math.min(20, f(yy))); }, { stroke: PURPLE, 'stroke-width': 2.6 }, 200);
      if (th <= 40) { el('line', { x1: ax.X(th), y1: o.T, x2: ax.X(th), y2: o.B, stroke: AMBER, 'stroke-dasharray': '4 3' }, svg); txt(svg, ax.X(th) + 4, o.T + 12, 'θ = ' + num(th, 1) + ' Hz', { size: fs(9), fill: AMBER, anchor: 'start' }); }
      el('circle', { cx: ax.X(y), cy: ax.Y(Math.max(-12, Math.min(20, f(y)))), r: 6, fill: f(y) >= 0 ? BLUE : RED, stroke: c.ink }, svg);
      out.innerHTML = 'Elie Bienenstock, Leon Cooper and Paul Munro proposed in 1982 that synapses weaken when postsynaptic activity is below a threshold θ and strengthen above it. Crucially, θ <strong>slides</strong> with the neuron’s recent average activity (here θ grows as its square). A neuron that has been quiet lowers θ, so its synapses potentiate more easily; an overactive one raises θ, favouring depression. At ' + y + ' Hz with θ = ' + num(th, 1) + ' Hz the synapse will <strong>' + (f(y) > 0 ? 'strengthen' : f(y) < 0 ? 'weaken' : 'stay the same') + '</strong>. The sliding threshold stabilises Hebbian learning and explains how deprived eyes lose their influence in visual cortex. Synaptic scaling, found by Gina Turrigiano, is another stabiliser.' +
        NOTE + 'BCM rule Δw ∝ y(y − θ)x with θ = ⟨y⟩²/10; arbitrary units.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-br7'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Hebb’s postulate says a synapse strengthens when…', options: ['Its input repeatedly helps fire the target', 'It is unused', 'The target is silent', 'Glia divide'], answer: 0, explanation: '1949.' },
      { question: 'LTP was discovered by…', options: ['Bliss and Lømo', 'Hubel and Wiesel', 'Hodgkin and Huxley', 'Neher and Sakmann'], answer: 0, explanation: '1973, hippocampus.' },
      { question: 'Plain Hebbian learning is…', options: ['Unstable: weights grow without limit', 'Always stable', 'Unable to learn', 'Anti-correlated'], answer: 0, explanation: 'Positive feedback.' },
      { question: 'Oja’s rule makes a neuron extract…', options: ['The first principal component', 'The mean only', 'Random features', 'The smallest variance direction'], answer: 0, explanation: '1982.' },
      { question: 'Low-frequency stimulation typically causes…', options: ['LTD', 'LTP', 'No change', 'Spikes only'], answer: 0, explanation: 'Dudek and Bear.' },
      { question: 'NMDA receptors act as…', options: ['Coincidence detectors', 'Pumps', 'Gap junctions', 'Potassium channels'], answer: 0, explanation: 'Need glutamate and depolarisation.' },
      { question: 'In STDP, pre before post leads to…', options: ['Strengthening', 'Weakening', 'No change', 'Synapse removal'], answer: 0, explanation: 'Causal order.' },
      { question: 'The STDP window spans roughly…', options: ['Tens of milliseconds', 'Hours', 'Microseconds', 'Days'], answer: 0, explanation: 'Bi and Poo, 1998.' },
      { question: 'In the BCM rule the threshold…', options: ['Slides with average activity', 'Is fixed', 'Is zero', 'Depends on temperature'], answer: 0, explanation: 'Stabilises learning.' },
      { question: 'Synaptic scaling…', options: ['Multiplies all synapses to keep firing in range', 'Removes neurons', 'Creates spikes', 'Is a type of LTP only'], answer: 0, explanation: 'Turrigiano, 1998.' }
    ]);
  };
})();
