/* ==========================================================================
   RNLearn — How Brains Compute | Receptive Fields and Vision, Part 6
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
  var SER_PART = 6;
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
    { name: 'The retina', color: '#b45309' },
    { name: 'Visual cortex', color: '#2563eb' },
    { name: 'Models of vision', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1938', icon: '🐸', era: 0, sec: 3, title: 'Receptive fields', text: 'Haldan Keffer Hartline records single optic nerve fibres in the frog and coins the term receptive field.' },
    { year: '1953', icon: '🎯', era: 0, sec: 3, title: 'Centre and surround', text: 'Stephen Kuffler finds that cat retinal ganglion cells have antagonistic centre and surround regions.' },
    { year: '1959', icon: '📐', era: 1, sec: 5, title: 'Edge detectors', text: 'David Hubel and Torsten Wiesel discover neurons in the cat’s visual cortex that respond to oriented bars.' },
    { year: '1962', icon: '🧱', era: 1, sec: 6, title: 'Simple and complex cells', text: 'Hubel and Wiesel propose a hierarchy in which complex cells pool simple cells.' },
    { year: '1980', icon: '🕸️', era: 2, sec: 7, title: 'Neocognitron', text: 'Kunihiko Fukushima builds a layered network modelled on simple and complex cells, a forerunner of convolutional networks.' },
    { year: '1991', icon: '🗺️', era: 1, sec: 7, title: 'The visual hierarchy', text: 'Daniel Felleman and David Van Essen map more than 30 visual areas and their connections in the macaque.' },
    { year: '1996', icon: '🧩', era: 2, sec: 8, title: 'Learning receptive fields', text: 'Bruno Olshausen and David Field show that sparse coding of natural images produces simple-cell-like receptive fields.' },
    { year: '2005', icon: '🎬', era: 1, sec: 7, title: 'Concept cells', text: 'Rodrigo Quian Quiroga and colleagues find human neurons responding to a particular person across many different images.' }
  ];
  FIG['fig-br6-timeline'] = function (figEl) {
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

  function dog(r, sc, ss, ks) { return Math.exp(-r * r / (2 * sc * sc)) - ks * (sc * sc / (ss * ss)) * Math.exp(-r * r / (2 * ss * ss)); }

  /* -----------------------------------------------------------------------
     Figure: centre–surround receptive field
     ----------------------------------------------------------------------- */
  FIG['fig-br6-cs'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var d = 1.5, on = true, ks = 0.9;
    var svgWrap = div('', container);
    var act = buttons(container, ['ON-centre cell', 'OFF-centre cell'], function (q) { on = q === 0; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'br6-cs-d', label: 'Spot diameter', min: 0.1, max: 6, step: 0.05, value: d, unit: '°', onChange: function (x) { d = x; draw(); } });
    FIG.slider(ctr, { id: 'br6-cs-k', label: 'Surround strength', min: 0, max: 1, step: 0.05, value: ks, unit: '', onChange: function (x) { ks = x; draw(); } });
    var out = readout(container);
    function resp(dd) { var s = 0, R = dd / 2; for (var r = 0.01; r < R; r += 0.02) s += dog(r, 0.5, 1.5, ks) * 2 * Math.PI * r * 0.02; return s; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'A centre–surround receptive field with a spot of light, and response against spot size'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var cx = nar ? W / 2 : W * 0.22, cy = nar ? 80 : 110, sc = nar ? 22 : 30;
      el('circle', { cx: cx, cy: cy, r: 3 * sc, fill: on ? RED : GREEN, 'fill-opacity': 0.12 + 0.2 * ks, stroke: c.border }, svg);
      el('circle', { cx: cx, cy: cy, r: 1.0 * sc, fill: on ? GREEN : RED, 'fill-opacity': 0.4, stroke: c.border }, svg);
      txt(svg, cx, cy + 4, on ? '+' : '−', { size: fs(16), fill: c.ink, weight: 700 }); txt(svg, cx + 2.2 * sc, cy - 1.6 * sc, on ? '−' : '+', { size: fs(14), fill: c.ink, weight: 700 });
      el('circle', { cx: cx, cy: cy, r: d / 2 * sc, fill: '#fde047', 'fill-opacity': 0.55, stroke: AMBER }, svg);
      var base = 20, g = 30, f = function (dd) { return Math.max(0, base + (on ? 1 : -1) * g * resp(dd)); }, fm = 0; for (var q = 0; q <= 6; q += 0.1) fm = Math.max(fm, f(q));
      var o = nar ? { L: 50, R: W - 16, T: 170, B: 210, x0: 0, x1: 6, y0: 0, y1: 50, xl: '', yl: '', xt: [], yt: [] } : { L: W * 0.5, R: W - 16, T: 14, B: 190, x0: 0, x1: 6, y0: 0, y1: Math.max(45, fm * 1.1), xl: 'spot diameter (°)', yl: 'rate (Hz)', yt: [[0, '0'], [20, '20'], [40, '40'], [60, '60']].filter(function (t) { return t[0] <= Math.max(45, fm * 1.1); }) };
      if (!nar) { var ax = plotAxes(svg, c, fs, o); el('line', { x1: o.L, y1: ax.Y(base), x2: o.R, y2: ax.Y(base), stroke: c.faint, 'stroke-dasharray': '3 3' }, svg); txt(svg, o.R - 4, ax.Y(base) - 4, 'spontaneous', { size: fs(8), fill: c.muted, anchor: 'end' }); fplot(svg, ax, o, f, { stroke: PURPLE, 'stroke-width': 2.4 }, 120); el('circle', { cx: ax.X(d), cy: ax.Y(f(d)), r: 6, fill: AMBER, stroke: c.ink }, svg); }
      else txt(svg, W / 2, 200, 'response ' + num(f(d), 1) + ' Hz (spontaneous ' + base + ' Hz)', { size: fs(10), fill: c.ink, weight: 700 });
      var best = 0, bd = 0; for (var x = 0.1; x <= 6; x += 0.05) { var v = Math.abs(resp(x)); if (v > best) { best = v; bd = x; } }
      out.innerHTML = 'Stephen Kuffler found that retinal ganglion cells respond to light in a small <strong>centre</strong> and the opposite way in a surrounding <strong>annulus</strong>. An ' + (on ? 'ON' : 'OFF') + '-centre cell ' + (on ? 'fires more' : 'fires less') + ' when a spot fills its centre; enlarging the spot into the surround cancels the response. Here the rate is <strong>' + num(f(d), 1) + ' Hz</strong>, and the strongest response comes from a spot about ' + num(bd, 1) + '° across. Uniform light barely moves the cell: it signals local <strong>contrast</strong>, not overall brightness. Set the surround strength to 0 to remove this effect.' +
        NOTE + 'Difference-of-Gaussians model: centre σ 0.5°, surround σ 1.5°; synthetic.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Mach bands and edge enhancement
     ----------------------------------------------------------------------- */
  FIG['fig-br6-mach'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var ks = 0.9, mode = 0;
    var svgWrap = div('', container);
    var act = buttons(container, ['Step edge', 'Ramp (Mach bands)', 'Bar'], function (q) { mode = q; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'br6-mb-k', label: 'Surround strength', min: 0, max: 1, step: 0.05, value: ks, unit: '', onChange: function (x) { ks = x; draw(); } });
    var out = readout(container);
    function L(x) { return mode === 0 ? (x < 0 ? 0.3 : 0.8) : mode === 1 ? (x < -1 ? 0.3 : x > 1 ? 0.8 : 0.3 + 0.25 * (x + 1)) : (Math.abs(x) < 0.6 ? 0.8 : 0.3); }
    function R(x) { var s = 0, w = 0; for (var u = -6; u <= 6; u += 0.05) { var k = Math.exp(-u * u / (2 * 0.25)) - ks * (0.5 / 1.5) * (0.5 / 1.5) * Math.exp(-u * u / (2 * 2.25)) * 3; s += k * L(x - u) * 0.05; } return s; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'A luminance pattern, its brightness profile, and the response of a row of centre–surround cells'), svg = A.svg, fs = A.fs, W = A.W;
      var x0 = -4, x1 = 4, Lp = 54, Rp = W - 16, X = function (x) { return Lp + (x - x0) / (x1 - x0) * (Rp - Lp); };
      for (var x = x0; x < x1; x += 0.05) { var g = Math.round(255 * L(x)); el('rect', { x: X(x), y: 10, width: X(x + 0.05) - X(x) + 0.5, height: 40, fill: 'rgb(' + g + ',' + g + ',' + g + ')' }, svg); }
      var o = { L: Lp, R: Rp, T: 66, B: 130, x0: x0, x1: x1, y0: 0, y1: 1, xl: '', yl: 'light', xt: [], yt: [] }, ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, L, { stroke: c.ink2, 'stroke-width': 2 }, 300);
      var vals = [], mn = 1e9, mx = -1e9; for (x = x0; x <= x1; x += 0.04) { var v = R(x); vals.push([x, v]); mn = Math.min(mn, v); mx = Math.max(mx, v); }
      var o2 = { L: Lp, R: Rp, T: 150, B: 232, x0: x0, x1: x1, y0: mn - 0.05 * (mx - mn + 1e-6), y1: mx + 0.05 * (mx - mn + 1e-6), xl: 'position (°)', yl: 'response', xt: [], yt: [] }, ax2 = plotAxes(svg, c, fs, o2);
      polyline(svg, vals.map(function (p) { return [ax2.X(p[0]), ax2.Y(p[1])]; }), { stroke: PURPLE, 'stroke-width': 2.4 });
      out.innerHTML = 'Each point of the purple curve is the response of a centre–surround cell centred there. Where light is uniform, centre and surround cancel and the response is flat; near an edge, cells on the bright side are excited more than their neighbours and cells on the dark side less, so the edge is <strong>exaggerated</strong>. This lateral inhibition explains <strong>Mach bands</strong>, the illusory bright and dark stripes that Ernst Mach described at the corners of a luminance ramp. The retina sends the brain mainly the places where light changes.' +
        NOTE + 'One-dimensional difference-of-Gaussians filter; surround strength 0 gives a simple blur.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: orientation tuning
     ----------------------------------------------------------------------- */
  FIG['fig-br6-ori'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var th = 20, pref = 0, cmp = false;
    var svgWrap = div('', container);
    var act = buttons(container, ['Simple cell', 'Complex cell'], function (q) { cmp = q === 1; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'br6-or-t', label: 'Bar orientation', min: -90, max: 90, step: 1, value: th, unit: '°', onChange: function (x) { th = x; draw(); } });
    var out = readout(container);
    function rate(t) { var d = (t - pref) * Math.PI / 180; return 2 + 38 * Math.pow(Math.max(0, Math.cos(d)), 8); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'A receptive field with excitatory and inhibitory strips, a light bar, and the orientation tuning curve'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var cx = nar ? 90 : W * 0.2, cy = 110, s = 70;
      el('circle', { cx: cx, cy: cy, r: s, fill: c.surface, stroke: c.border }, svg);
      if (!cmp) { [[-1, RED], [0, GREEN], [1, RED]].forEach(function (q) { el('rect', { x: cx - 10 + q[0] * 22, y: cy - s * 0.8, width: 20, height: s * 1.6, rx: 8, fill: q[1], 'fill-opacity': 0.3 }, svg); txt(svg, cx + q[0] * 22, cy + 5, q[1] === GREEN ? '+' : '−', { size: fs(14), fill: c.ink, weight: 700 }); }); }
      else { txt(svg, cx, cy - s - 8, 'responds anywhere in field', { size: fs(9), fill: c.muted }); for (var k = -2; k <= 2; k++) el('line', { x1: cx + k * 20, y1: cy - 40, x2: cx + k * 20, y2: cy + 40, stroke: GREEN, 'stroke-opacity': 0.4, 'stroke-width': 6 }, svg); }
      var a = th * Math.PI / 180, dx = Math.sin(a) * s * 0.95, dy = -Math.cos(a) * s * 0.95, off = cmp ? 25 : 0;
      el('line', { x1: cx - dx + off, y1: cy - dy, x2: cx + dx + off, y2: cy + dy, stroke: '#fde047', 'stroke-width': 12, 'stroke-linecap': 'round', 'stroke-opacity': 0.9 }, svg);
      var o = { L: nar ? 190 : W * 0.48, R: W - 16, T: 20, B: 190, x0: -90, x1: 90, y0: 0, y1: 45, xl: 'bar orientation (°)', yl: 'rate (Hz)', xt: [[-90, '−90'], [0, '0'], [90, '90']], yt: [[0, '0'], [20, '20'], [40, '40']] }, ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, rate, { stroke: PURPLE, 'stroke-width': 2.4 }, 200);
      el('circle', { cx: ax.X(th), cy: ax.Y(rate(th)), r: 6, fill: AMBER, stroke: c.ink }, svg);
      out.innerHTML = (cmp ? 'A <strong>complex cell</strong> prefers the same orientation but responds wherever the bar falls within its field. Hubel and Wiesel proposed that it pools many simple cells with the same orientation at different positions, gaining <strong>position invariance</strong>.' : 'A <strong>simple cell</strong> in primary visual cortex has elongated excitatory (+) and inhibitory (−) strips. A bar aligned with the strips drives it strongly; a tilted bar covers both and cancels. Hubel and Wiesel proposed that it combines several retinal-type cells lying in a row.') + ' At ' + th + '° the rate is <strong>' + num(rate(th), 1) + ' Hz</strong>. Each neuron has a preferred orientation, and neighbouring cortical columns tile all orientations.' +
        NOTE + 'Illustrative tuning curve with about 30° half-width; synthetic.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: filtering an image
     ----------------------------------------------------------------------- */
  FIG['fig-br6-img'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mode = 0, N = 40, IMG = [];
    for (var y = 0; y < N; y++) { IMG.push([]); for (var x = 0; x < N; x++) { var v = 0.25; if ((x - 12) * (x - 12) + (y - 13) * (y - 13) < 49) v = 0.85; if (x > 22 && x < 34 && y > 6 && y < 18) v = 0.7; if (y > 25 && y < 35 && Math.abs(x - 22 - (y - 25) * 0.9) < 3) v = 0.9; if (x > 4 && x < 16 && y > 27 && y < 31) v = 0.6; IMG[y].push(v); } }
    var KER = [null,
      function (dx, dy) { var r2 = dx * dx + dy * dy; return Math.exp(-r2 / 1.5) - 0.36 * Math.exp(-r2 / 8); },
      function (dx, dy) { return Math.exp(-(dx * dx + dy * dy) / 4) * Math.sin(1.0 * dx); },
      function (dx, dy) { return Math.exp(-(dx * dx + dy * dy) / 4) * Math.sin(1.0 * dy); },
      function (dx, dy) { var u = (dx - dy) / Math.SQRT2; return Math.exp(-(dx * dx + dy * dy) / 4) * Math.sin(1.0 * u); }];
    var svgWrap = div('', container);
    var act = buttons(container, ['Image', 'Retina (centre–surround)', 'V1: vertical edges', 'V1: horizontal edges', 'V1: diagonal edges'], function (q) { mode = q; act(q); draw(); });
    var out = readout(container);
    function filt(k0) { var o = [], m = 0; var ksum = 0; for (var a = -4; a <= 4; a++) for (var b = -4; b <= 4; b++) ksum += k0(a, b); var k = function (a, b) { return k0(a, b) - ksum / 81; }; for (var y = 0; y < N; y++) { o.push([]); for (var x = 0; x < N; x++) { var s = 0; for (var a = -4; a <= 4; a++) for (var b = -4; b <= 4; b++) { var yy = Math.min(N - 1, Math.max(0, y + b)), xx = Math.min(N - 1, Math.max(0, x + a)); s += k(a, b) * IMG[yy][xx]; } o[y].push(s); m = Math.max(m, Math.abs(s)); } } return [o, m]; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, Math.min(360, (svgWrap.clientWidth || 700) - 20), 'A synthetic image and its response maps through retinal and cortical filters'), svg = A.svg, fs = A.fs, W = A.W;
      var sz = Math.min(W - 20, 340), cs = sz / N, x0 = (W - sz) / 2, data = mode ? filt(KER[mode]) : null, tot = 0;
      for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) { var col; if (!mode) { var g = Math.round(255 * IMG[y][x]); col = 'rgb(' + g + ',' + g + ',' + g + ')'; } else { var v = data[0][y][x] / (data[1] || 1); if (mode >= 2) v = Math.abs(v); tot += Math.abs(v) > 0.3 ? 1 : 0; var a = Math.min(1, Math.abs(v)); col = v >= 0 ? 'rgba(124,58,237,' + a + ')' : 'rgba(13,148,136,' + a + ')'; } el('rect', { x: x0 + x * cs, y: 6 + y * cs, width: cs + 0.4, height: cs + 0.4, fill: col }, svg); }
      out.innerHTML = ['A synthetic scene: a disc, a square, a diagonal bar and a horizontal bar. Choose a filter to see how layers of the visual system re-describe it.', 'Each pixel shows a centre–surround cell centred there (purple: excited, teal: suppressed). Uniform regions vanish; <strong>edges and outlines</strong> remain. The retina compresses the image into contrast.', 'Simple cells tuned to <strong>vertical</strong> edges respond to the left and right borders of shapes, ignoring horizontal ones.', 'Simple cells tuned to <strong>horizontal</strong> edges pick out tops and bottoms, including the horizontal bar.', 'Cells tuned to one <strong>diagonal</strong> respond strongly to the slanted bar.'][mode] + (mode ? ' Applying the same filter at every position is a <strong>convolution</strong>, the operation at the heart of convolutional neural networks, which were inspired by these cells. Strongly active pixels: ' + tot + ' of ' + N * N + '.' : '') +
        NOTE + 'Difference-of-Gaussians and Gabor filters on a 40 × 40 synthetic image; edge maps show response magnitude for either contrast polarity.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-br6'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'A receptive field is…', options: ['The region of the visual field that affects a neuron', 'A brain area', 'A synapse', 'The retina'], answer: 0, explanation: 'Hartline, 1938.' },
      { question: 'An ON-centre ganglion cell responds best to…', options: ['A small spot filling the centre', 'Uniform light', 'Darkness everywhere', 'A large spot'], answer: 0, explanation: 'Surround cancels.' },
      { question: 'Mach bands are explained by…', options: ['Lateral inhibition', 'Colour blindness', 'Blood flow', 'Eye movements'], answer: 0, explanation: 'Centre–surround.' },
      { question: 'Hubel and Wiesel discovered V1 cells that respond to…', options: ['Oriented bars', 'Faces', 'Colours only', 'Sounds'], answer: 0, explanation: '1959.' },
      { question: 'Complex cells differ from simple cells by…', options: ['Responding regardless of exact position', 'Having no orientation preference', 'Being in the retina', 'Being inhibitory'], answer: 0, explanation: 'Position invariance.' },
      { question: 'Applying the same filter across an image is a…', options: ['Convolution', 'Fourier series', 'Integral', 'Rotation'], answer: 0, explanation: 'Basis of CNNs.' },
      { question: 'Fukushima’s Neocognitron was inspired by…', options: ['Simple and complex cells', 'Hopfield networks', 'Dopamine', 'Hippocampus'], answer: 0, explanation: '1980.' },
      { question: 'Olshausen and Field showed that sparse coding of natural images yields…', options: ['Simple-cell-like receptive fields', 'Face cells', 'Colour opponency only', 'Random fields'], answer: 0, explanation: '1996.' },
      { question: 'Retinal centre–surround cells mainly signal…', options: ['Local contrast', 'Absolute brightness', 'Motion only', 'Depth'], answer: 0, explanation: 'Edges and changes.' },
      { question: 'Concept cells in the human medial temporal lobe responded to…', options: ['A particular person across images', 'Only edges', 'Only colours', 'Only sounds'], answer: 0, explanation: 'Quian Quiroga, 2005.' }
    ]);
  };
})();
