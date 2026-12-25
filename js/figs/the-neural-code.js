/* ==========================================================================
   RNLearn — How Brains Compute | The Neural Code, Part 5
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
  var SER_PART = 5;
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
    { name: 'Counting spikes', color: '#b45309' },
    { name: 'Information', color: '#2563eb' },
    { name: 'Populations', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1926', icon: '📶', era: 0, sec: 3, title: 'Rate coding', text: 'Edgar Adrian and Yngve Zotterman find that a stretch receptor fires faster as the stimulus grows stronger.' },
    { year: '1948', icon: '📡', era: 1, sec: 7, title: 'Information theory', text: 'Claude Shannon defines information in bits, a measure soon applied to nerve fibres.' },
    { year: '1952', icon: '🔢', era: 1, sec: 7, title: 'Bits per spike', text: 'Donald MacKay and Warren McCulloch estimate how much information a neuron could carry by spike timing.' },
    { year: '1961', icon: '🧭', era: 1, sec: 8, title: 'Efficient coding', text: 'Horace Barlow proposes that sensory neurons remove redundancy from their inputs.' },
    { year: '1986', icon: '🎯', era: 2, sec: 5, title: 'Population vector', text: 'Apostolos Georgopoulos and colleagues read the direction of arm movements from many motor cortex neurons.' },
    { year: '1992', icon: '👁️', era: 2, sec: 6, title: 'Neurons versus monkeys', text: 'Kenneth Britten, William Newsome and colleagues find single neurons that discriminate motion as well as the animal does.' },
    { year: '1996', icon: '⏱️', era: 0, sec: 4, title: '150 milliseconds', text: 'Simon Thorpe and colleagues show people can detect animals in images within about 150 ms.' }
  ];
  FIG['fig-br5-timeline'] = function (figEl) {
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

  function poissonTrain(rate, T, r) { var t = 0, s = []; while (true) { t += -Math.log(1 - r()) / rate * 1000; if (t > T) break; s.push(t); } return s; }
  function poissonDraw(lam, r) { if (lam > 50) return Math.max(0, Math.round(lam + Math.sqrt(lam) * gauss(r))); var L = Math.exp(-lam), k = 0, p = 1; do { k++; p *= r(); } while (p > L); return k - 1; }

  /* -----------------------------------------------------------------------
     Figure: rate coding
     ----------------------------------------------------------------------- */
  FIG['fig-br5-rate'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var s = 40, seed = 1;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'br5-rt-s', label: 'Stimulus strength', min: 0, max: 100, step: 1, value: s, unit: '%', onChange: function (x) { s = x; draw(); } });
    var row = div('', container); row.style.cssText = ROW_CSS; btn('New trials', row).addEventListener('click', function () { seed++; draw(); });
    var out = readout(container);
    function f(x) { return 2 + 98 / (1 + Math.exp(-(x - 45) / 12)); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'Spike rasters for five trials at the chosen stimulus strength, and the firing rate curve'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var L = nar ? 16 : 30, R = nar ? W - 16 : W * 0.55, X = function (t) { return L + t / 1000 * (R - L); }, r = rng(seed * 7 + s), tot = 0;
      for (var k = 0; k < 5; k++) { var tr = poissonTrain(f(s), 1000, r), y = 22 + k * 20; tot += tr.length; el('line', { x1: L, y1: y, x2: R, y2: y, stroke: c.border }, svg); tr.forEach(function (t) { el('line', { x1: X(t), y1: y - 7, x2: X(t), y2: y + 7, stroke: PURPLE, 'stroke-width': 1.4 }, svg); }); }
      txt(svg, (L + R) / 2, 130, '1 second, five trials: ' + tot + ' spikes', { size: fs(9), fill: c.muted });
      var o = nar ? { L: 50, R: W - 16, T: 150, B: 222, x0: 0, x1: 100, y0: 0, y1: 105, xl: 'stimulus (%)', yl: 'rate (Hz)', yt: [[0, '0'], [50, '50'], [100, '100']] } : { L: W * 0.62 + 30, R: W - 16, T: 14, B: 200, x0: 0, x1: 100, y0: 0, y1: 105, xl: 'stimulus strength (%)', yl: 'rate (Hz)', yt: [[0, '0'], [50, '50'], [100, '100']] };
      var ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, f, { stroke: TEAL, 'stroke-width': 2.4 }, 200);
      el('circle', { cx: ax.X(s), cy: ax.Y(tot / 5), r: 6, fill: AMBER, stroke: c.ink }, svg);
      out.innerHTML = 'Edgar Adrian found that a sensory nerve signals intensity by <strong>how often</strong> it fires, not by how big its spikes are. At ' + s + '% strength the mean rate is ' + num(f(s), 1) + ' Hz; these five trials averaged <strong>' + num(tot / 5, 1) + '</strong> spikes per second. Because spikes arrive at random (Poisson-like) times, the count in any one window is noisy: its variance roughly equals its mean. The <strong>tuning curve</strong> rises and saturates, so the neuron is most informative where the curve is steepest.' +
        NOTE + 'Poisson spike trains with a sigmoidal rate function; synthetic data.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: discriminating two stimuli
     ----------------------------------------------------------------------- */
  FIG['fig-br5-disc'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var r1 = 20, r2 = 30, T = 200;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'br5-dc-b', label: 'Rate for stimulus B', min: 20, max: 60, step: 1, value: r2, unit: ' Hz', onChange: function (x) { r2 = x; draw(); } });
    FIG.slider(ctr, { id: 'br5-dc-t', label: 'Counting window', min: 20, max: 2000, step: 10, value: T, unit: ' ms', onChange: function (x) { T = x; draw(); } });
    var out = readout(container);
    function pois(k, l) { var lp = -l + k * Math.log(l); for (var i = 2; i <= k; i++) lp -= Math.log(i); return Math.exp(lp); }
    function draw() {
      var l1 = r1 * T / 1000, l2 = r2 * T / 1000, kmax = Math.ceil(l2 + 4 * Math.sqrt(l2) + 3), c = C(), A = newSVG(svgWrap, container, 220, 'Distributions of spike counts for two stimuli, overlapping less as the counting window grows'), svg = A.svg, fs = A.fs, W = A.W;
      var pm = 0, P1 = [], P2 = []; for (var k = 0; k <= kmax; k++) { P1.push(pois(k, l1)); P2.push(pois(k, l2)); pm = Math.max(pm, P1[k], P2[k]); }
      var o = wide({ L: 44, R: W - 16, T: 14, B: 180, x0: -0.5, x1: kmax + 0.5, y0: 0, y1: pm * 1.1, xl: 'spike count in window', yl: 'probability', yt: [] }, W);
      var ax = plotAxes(svg, c, fs, o), bw = Math.max(1, (ax.X(1) - ax.X(0)) * 0.42);
      for (k = 0; k <= kmax; k++) { el('rect', { x: ax.X(k) - bw, y: ax.Y(P1[k]), width: bw, height: ax.Y(0) - ax.Y(P1[k]), fill: BLUE, 'fill-opacity': 0.7 }, svg); el('rect', { x: ax.X(k), y: ax.Y(P2[k]), width: bw, height: ax.Y(0) - ax.Y(P2[k]), fill: RED, 'fill-opacity': 0.7 }, svg); }
      var best = 0; for (var th = 0; th <= kmax + 1; th++) { var a = 0, b = 0; for (k = 0; k < th; k++) a += P1[k]; for (k = th; k <= kmax; k++) b += P2[k]; best = Math.max(best, (a + b) / 2); }
      var dp = (l2 - l1) / Math.sqrt((l1 + l2) / 2);
      vleg(svg, [[BLUE, 'stimulus A, ' + r1 + ' Hz'], [RED, 'stimulus B, ' + r2 + ' Hz']], o.R - 130, o.T + 10, fs, c.ink2);
      out.innerHTML = 'An observer who sees only this neuron’s spike count must guess which stimulus was shown. With a ' + T + ' ms window the counts overlap, and the best threshold rule is right <strong>' + pct(best, 1) + '</strong> of the time (discriminability d′ = ' + num(dp, 2) + '). Longer windows or larger rate differences separate the distributions. In 1992 Kenneth Britten, William Newsome and colleagues found that single neurons in the monkey’s visual area MT could discriminate motion direction about as well as the monkey itself.' +
        NOTE + 'Poisson counts; d′ = difference of means over the root-mean variance.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the population vector
     ----------------------------------------------------------------------- */
  FIG['fig-br5-pop'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var dir = 60, N = 8, seed = 1;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'br5-pv-d', label: 'Movement direction', min: 0, max: 359, step: 1, value: dir, unit: '°', onChange: function (x) { dir = x; draw(); } });
    FIG.slider(ctr, { id: 'br5-pv-n', label: 'Number of neurons', min: 4, max: 64, step: 1, value: N, unit: '', onChange: function (x) { N = x; draw(); } });
    var row = div('', container); row.style.cssText = ROW_CSS; btn('New trial', row).addEventListener('click', function () { seed++; draw(); });
    var out = readout(container);
    function draw() {
      var r = rng(seed * 31 + N), th = dir * Math.PI / 180, vx = 0, vy = 0, cnt = [];
      for (var i = 0; i < N; i++) { var pd = 2 * Math.PI * i / N, lam = 0.5 * (10 + 8 * Math.cos(th - pd)), k = poissonDraw(lam, r); cnt.push([pd, k]); vx += (k - 5) * Math.cos(pd); vy += (k - 5) * Math.sin(pd); }
      var est = Math.atan2(vy, vx), err = Math.abs(((est - th) * 180 / Math.PI + 540) % 360 - 180);
      var c = C(), A = newSVG(svgWrap, container, 310, 'Arrows for each neuron’s preferred direction scaled by its spike count, and the population vector'), svg = A.svg, fs = A.fs, W = A.W;
      var cx = W / 2, cy = 125, R0 = 100, mx = 0; cnt.forEach(function (q) { mx = Math.max(mx, q[1]); });
      el('circle', { cx: cx, cy: cy, r: R0, fill: 'none', stroke: c.border }, svg);
      cnt.forEach(function (q) { var len = q[1] / Math.max(10, mx) * R0; if (len > 0) arrow(svg, cx, cy, cx + Math.cos(q[0]) * len, cy - Math.sin(q[0]) * len, PURPLE, 1.2, 5); el('circle', { cx: cx + Math.cos(q[0]) * R0, cy: cy - Math.sin(q[0]) * R0, r: 2.5, fill: c.muted }, svg); });
      arrow(svg, cx, cy, cx + Math.cos(th) * (R0 + 14), cy - Math.sin(th) * (R0 + 14), GREEN, 2.5, 9);
      arrow(svg, cx, cy, cx + Math.cos(est) * (R0 - 10), cy - Math.sin(est) * (R0 - 10), AMBER, 3.5, 10);
      vleg(svg, [[GREEN, 'true direction'], [AMBER, 'population vector'], [PURPLE, 'each neuron (count)']], 10, 256, fs, c.ink2);
      out.innerHTML = 'Each motor cortex neuron fires most for movements in its <strong>preferred direction</strong>, with a broad cosine tuning curve. No single neuron specifies the movement. Apostolos Georgopoulos and colleagues showed in 1986 that adding up each neuron’s preferred direction, weighted by how much its firing exceeds baseline, gives a <strong>population vector</strong> that points close to the actual movement. With ' + N + ' noisy neurons the error on this trial is <strong>' + num(err, 1) + '°</strong>; with more neurons the noise averages out, roughly as 1/√N. Brain–computer interfaces use the same idea to move robotic arms.' +
        NOTE + 'Cosine tuning, Poisson counts in a 0.5 s window, baseline 10 Hz, modulation 8 Hz; synthetic data.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: first-spike latency code
     ----------------------------------------------------------------------- */
  FIG['fig-br5-lat'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var jit = 2, seed = 1;
    var IMG = [0.9, 0.2, 0.7, 0.4, 1.0, 0.1, 0.6, 0.3];
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'br5-lt-j', label: 'Timing jitter', min: 0, max: 15, step: 0.5, value: jit, unit: ' ms', onChange: function (x) { jit = x; draw(); } });
    var row = div('', container); row.style.cssText = ROW_CSS; btn('New trial', row).addEventListener('click', function () { seed++; draw(); });
    var out = readout(container);
    function draw() {
      var r = rng(seed), c = C(), A = newSVG(svgWrap, container, 240, 'Eight input intensities and the latency of each neuron’s first spike'), svg = A.svg, fs = A.fs, W = A.W;
      var L = 90, R = W - 20, X = function (t) { return L + t / 60 * (R - L); }, lat = IMG.map(function (v) { return 10 + 30 * (1 - v) + jit * gauss(r); });
      IMG.forEach(function (v, i) { var y = 22 + i * 24, g = Math.round(255 * (1 - v)); el('rect', { x: 14, y: y - 9, width: 18, height: 18, fill: 'rgb(' + g + ',' + g + ',' + g + ')', stroke: c.border }, svg); txt(svg, 40, y + 4, num(v, 1), { size: fs(9), fill: c.ink2, anchor: 'start' });
        el('line', { x1: L, y1: y, x2: R, y2: y, stroke: c.border }, svg); el('line', { x1: X(lat[i]), y1: y - 9, x2: X(lat[i]), y2: y + 9, stroke: PURPLE, 'stroke-width': 2.4 }, svg); });
      [0, 20, 40, 60].forEach(function (t) { txt(svg, X(t), 222, t + ' ms', { size: fs(9), fill: c.muted }); });
      var order = lat.map(function (t, i) { return [t, i]; }).sort(function (a, b) { return a[0] - b[0]; }), true_ = IMG.map(function (v, i) { return [v, i]; }).sort(function (a, b) { return b[0] - a[0]; }), ok = 0;
      order.forEach(function (q, k) { if (q[1] === true_[k][1]) ok++; });
      out.innerHTML = 'A rate code needs time to count spikes, yet Simon Thorpe and colleagues found that people can tell whether a photograph contains an animal within about 150 ms, leaving each processing stage time for barely one spike per neuron. One alternative is a <strong>latency code</strong>: brighter inputs make neurons fire sooner, so the <strong>order</strong> of first spikes carries the pattern. With ' + jit + ' ms of jitter, the first-spike order matches the intensity ranking in <strong>' + ok + ' of 8</strong> positions. Timing codes are fast but demand precise spike times.' +
        NOTE + 'Latency 10–40 ms falling linearly with intensity, plus Gaussian jitter; synthetic data.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-br5'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Adrian found that stimulus intensity is encoded by…', options: ['Firing rate', 'Spike size', 'Spike shape', 'Axon diameter'], answer: 0, explanation: 'Rate coding, 1926.' },
      { question: 'For Poisson spiking, the variance of the count equals…', options: ['The mean', 'Zero', 'The square of the mean', 'One'], answer: 0, explanation: 'Fano factor 1.' },
      { question: 'A tuning curve shows…', options: ['Firing rate against a stimulus feature', 'Voltage against time', 'Weight against time', 'Spike shape'], answer: 0, explanation: 'Selectivity.' },
      { question: 'Longer counting windows…', options: ['Improve discrimination but take longer', 'Always hurt', 'Have no effect', 'Reduce spike counts'], answer: 0, explanation: 'Speed–accuracy.' },
      { question: 'The population vector is…', options: ['Preferred directions weighted by activity', 'The fastest neuron’s direction', 'A single neuron', 'An average voltage'], answer: 0, explanation: 'Georgopoulos, 1986.' },
      { question: 'Population decoding error typically falls as…', options: ['1/√N', '1/N²', 'N', 'Constant'], answer: 0, explanation: 'Independent noise averages out.' },
      { question: 'Britten and Newsome found MT neurons…', options: ['As sensitive as the monkey', 'Far worse than the monkey', 'Unrelated to motion', 'Silent'], answer: 0, explanation: 'Neurometric ≈ psychometric.' },
      { question: 'A latency code represents intensity by…', options: ['How soon a neuron fires', 'How many spikes over seconds', 'Spike height', 'Glial activity'], answer: 0, explanation: 'First-spike timing.' },
      { question: 'Barlow’s efficient coding hypothesis says sensory neurons…', options: ['Reduce redundancy', 'Copy inputs exactly', 'Add noise', 'Fire maximally'], answer: 0, explanation: '1961.' },
      { question: 'Information is measured in…', options: ['Bits', 'Volts', 'Hertz', 'Joules'], answer: 0, explanation: 'Shannon.' }
    ]);
  };
})();
