/* ==========================================================================
   RNLearn — Neurons and Synapses (Memory, from Synapse to Silicon, Part 3)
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

  /* -----------------------------------------------------------------------
     Figure: series map
     ----------------------------------------------------------------------- */

  /* Series map */
  var MEM_PART = 3;
  var MEM_PARTS = [
    ['What Is Memory?', 'Distinguishable states, energy barriers against heat, writing and reading, bits, and the minimum energy to erase a bit.'],
    ['Memory in the Brain', 'Kinds of memory, the patient H.M., the hippocampus, consolidation and sleep, and the search for the engram.'],
    ['Neurons and Synapses', 'Membrane potentials, the action potential, synaptic transmission, Hebb’s rule, LTP and LTD, and molecular switches.'],
    ['Materials That Remember', 'Magnets, ferroelectrics, trapped charge and hysteresis: the physics that memory chips are built on.'],
    ['DRAM and SRAM, Inside the Cell', 'Capacitors, latches, sense amplifiers, refresh, leakage, row hammer and high-bandwidth memory.'],
    ['Flash and Storage', 'Floating gates and charge traps, tunnelling, multi-level cells, 3D NAND, wear, error correction and hard disks.'],
    ['Building a Memory Chip', 'Arrays, decoders and sense amplifiers, deep-trench and stacked capacitors, 3D stacks and the memory hierarchy.'],
    ['Emerging and Brain-Inspired Memory', 'MRAM, phase-change memory, memristors, ferroelectric transistors and computing inside memory.']
  ];
  FIG['fig-mem-map'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var CUR = MEM_PART, sel = CUR, N = MEM_PARTS.length;
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    var SHORT = ['Basics', 'Brain', 'Synapse', 'Materials', 'DRAM', 'Flash', 'Chips', 'Future'];
    var cols = ['#7c3aed', '#16a34a', '#d97706', '#0e7490'];
    function colOf(i) { return cols[i === 0 ? 0 : i < 3 ? 1 : i < 4 ? 2 : 3]; }
    function draw() {
      var c = C(), narrow = (svgWrap.clientWidth || container.clientWidth || 700) < 520, per = narrow ? 4 : 8, rows = Math.ceil(N / per);
      var A = newSVG(svgWrap, container, rows * 74 + 14, 'Map of the eight parts of the series'), W = A.W, svg = A.svg, fs = A.fs;
      for (var i = 0; i < N; i++) {
        var rr = Math.floor(i / per), kk = i % per, cx = 26 + (W - 52) * (kk + 0.5) / per, cy = 32 + rr * 74, col = colOf(i);
        if (kk > 0) el('line', { x1: 26 + (W - 52) * (kk - 0.5) / per + 13, y1: cy, x2: cx - 13, y2: cy, stroke: c.border, 'stroke-width': 2 }, svg);
        var g = el('g', { tabindex: 0, role: 'button', 'aria-label': 'Part ' + (i + 1) + ': ' + MEM_PARTS[i][0], style: 'cursor:pointer' }, svg);
        el('circle', { cx: cx, cy: cy, r: i + 1 === sel ? 14 : 11, fill: i + 1 === CUR ? col : c.surface, stroke: col, 'stroke-width': i + 1 === sel ? 3 : 2 }, g);
        txt(g, cx, cy + 4, String(i + 1), { size: fs(10), weight: 700, fill: i + 1 === CUR ? '#fff' : col });
        txt(g, cx, cy + 30, SHORT[i], { size: fs(9), fill: c.ink2 });
        (function (n) { keyClick(g, function () { sel = n; draw(); }); })(i + 1);
      }
      out.innerHTML = '<strong>Part ' + sel + ': ' + MEM_PARTS[sel - 1][0] + '.</strong> ' + MEM_PARTS[sel - 1][1] + (sel === CUR ? ' <em>(you are here)</em>' : '') + NOTE + 'Purple: foundations (Part 1). Green: memory in living things (2–3). Amber: the physics of materials (4). Teal: memory chips (5–8).</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };


  /* Timeline */
  var ERAS = [
    { name: 'Cells and signals', color: '#0e7490' },
    { name: 'Learning at the synapse', color: '#16a34a' },
    { name: 'Molecules of memory', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1873', icon: '🖤', era: 0, sec: 1, title: 'The black reaction', text: 'Camillo Golgi invents a silver stain that blackens a few whole nerve cells at random, making their shapes visible for the first time.' },
    { year: '1888', icon: '🔬', era: 0, sec: 1, title: 'Separate cells', text: 'Santiago Ramón y Cajal, using Golgi’s stain, shows that nerve cells are separate units that touch without fusing: the neuron doctrine.' },
    { year: '1897', icon: '🤝', era: 0, sec: 1, title: 'The synapse named', text: 'Charles Sherrington names the junction between nerve cells the synapse.' },
    { year: '1921', icon: '🐸', era: 0, sec: 5, title: 'Chemical transmission', text: 'Otto Loewi shows that a nerve slows a frog’s heart by releasing a chemical, later identified as acetylcholine.' },
    { year: '1939', icon: '🦑', era: 0, sec: 4, title: 'Inside an axon', text: 'Hodgkin and Huxley record the action potential from inside a squid giant axon and find that it overshoots zero.' },
    { year: '1949', icon: '🔗', era: 1, sec: 6, title: 'Hebb’s rule', text: 'Donald Hebb proposes that a connection strengthens when one cell repeatedly helps to fire another.' },
    { year: '1952', icon: '📐', era: 0, sec: 4, title: 'The Hodgkin–Huxley model', text: 'Equations for voltage-gated sodium and potassium currents reproduce the action potential.' },
    { year: '1954', icon: '🫧', era: 0, sec: 5, title: 'Quantal release', text: 'José del Castillo and Bernard Katz show that transmitter is released in packets, later identified as vesicles.' },
    { year: '1973', icon: '⚡', era: 1, sec: 6, title: 'Long-term potentiation', text: 'Tim Bliss and Terje Lømo find that high-frequency stimulation strengthens hippocampal synapses for hours.' },
    { year: '1984', icon: '🧲', era: 1, sec: 6, title: 'The magnesium gate', text: 'Two groups show that magnesium blocks the NMDA receptor at rest and is expelled by depolarisation: a coincidence detector.' },
    { year: '1985', icon: '🔁', era: 2, sec: 8, title: 'A bistable kinase', text: 'John Lisman proposes that self-activating CaMKII can store a bit despite molecular turnover.' },
    { year: '1997', icon: '⏱️', era: 1, sec: 7, title: 'Timing matters', text: 'Markram and colleagues find that the order of input and spike, milliseconds apart, decides whether a synapse strengthens or weakens.' },
    { year: '1997', icon: '🏷️', era: 2, sec: 8, title: 'Synaptic tagging', text: 'Uwe Frey and Richard Morris find that weakly stimulated synapses are tagged to capture proteins made after strong stimulation.' },
    { year: '2000', icon: '🐌', era: 2, sec: 8, title: 'Nobel for memory in a slug', text: 'Eric Kandel shares the Nobel Prize for tracing short- and long-term memory in Aplysia to molecules and new synapses.' },
    { year: '2006', icon: '🧪', era: 2, sec: 8, title: 'A memory molecule?', text: 'Blocking the enzyme PKMζ erases a month-old memory in rats; in 2013 mice lacking it turn out to remember normally.' }
  ];
  FIG['fig-mem3-timeline'] = function (figEl) {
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


  /* -----------------------------------------------------------------------
     Figure: Nernst potentials and the resting potential
     ----------------------------------------------------------------------- */
  var IONS = [
    { name: 'K⁺', z: 1, cin: 140, cout: 5, col: '#2563eb' },
    { name: 'Na⁺', z: 1, cin: 12, cout: 145, col: '#dc2626' },
    { name: 'Cl⁻', z: -1, cin: 10, cout: 110, col: '#16a34a' },
    { name: 'Ca²⁺', z: 2, cin: 0.0001, cout: 2, col: '#d97706' }
  ];
  FIG['fig-mem3-nernst'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var ions = IONS.map(function (x) { return { name: x.name, z: x.z, cin: x.cin, cout: x.cout, col: x.col }; });
    var sel = 0, TC = 37, pNa = 0.04, pCl = 0.45;
    var svgWrap = div('', container);
    var row = div('', container); row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    var btns = ions.map(function (x, i) { var b = btn(x.name, row); b.style.borderLeft = '4px solid ' + x.col; b.addEventListener('click', function () { sel = i; sliders(); draw(); }); return b; });
    var ctrA = div('fig-controls', container), ctrB = div('fig-controls', container);
    function sliders() {
      ctrA.innerHTML = '';
      var x = ions[sel], lo = x.cin < 0.01 ? -5 : 0;
      FIG.slider(ctrA, { id: 'mem3-n-in', label: x.name + ' inside (log₁₀ mM)', min: lo, max: 2.5, step: 0.05, value: Math.round(Math.log10(x.cin) * 20) / 20, onChange: function (v) { x.cin = Math.pow(10, v); draw(); } });
      FIG.slider(ctrA, { id: 'mem3-n-out', label: x.name + ' outside (log₁₀ mM)', min: lo, max: 2.5, step: 0.05, value: Math.round(Math.log10(x.cout) * 20) / 20, onChange: function (v) { x.cout = Math.pow(10, v); draw(); } });
    }
    FIG.slider(ctrB, { id: 'mem3-n-t', label: 'Temperature', min: 0, max: 45, step: 1, value: TC, unit: '°C', onChange: function (v) { TC = v; draw(); } });
    FIG.slider(ctrB, { id: 'mem3-n-p', label: 'Sodium leak relative to potassium', min: 0, max: 0.5, step: 0.01, value: pNa, onChange: function (v) { pNa = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'Nernst potential of each ion and the resting potential'), W = A.W, svg = A.svg, fs = A.fs;
      var RTF = 8.314 * (TC + 273.15) / 96485 * 1000;
      var E = ions.map(function (x) { return RTF / x.z * Math.log(x.cout / x.cin); });
      var K = ions[0], Na = ions[1], Cl = ions[2];
      var Vr = RTF * Math.log((K.cout + pNa * Na.cout + pCl * Cl.cin) / (K.cin + pNa * Na.cin + pCl * Cl.cout));
      var ax = axes(svg, c, fs, { L: 58, R: W - 14, T: 10, B: 186, x0: -150, x1: 200, y0: 0, y1: 4.6,
        xt: [[-150, '−150'], [-100, '−100'], [-50, '−50'], [0, '0'], [50, '50'], [100, '100'], [150, '150'], [200, '200']], xl: 'voltage inside relative to outside (mV)' });
      el('line', { x1: ax.X(0), y1: 10, x2: ax.X(0), y2: 186, stroke: c.muted }, svg);
      E.forEach(function (e, i) {
        var y = ax.Y(4.1 - i * 1.05), ee = Math.max(-150, Math.min(200, e));
        el('rect', { x: Math.min(ax.X(0), ax.X(ee)), y: y - 11, width: Math.abs(ax.X(ee) - ax.X(0)), height: 22, rx: 3, fill: ions[i].col, 'fill-opacity': i === sel ? 0.85 : 0.4 }, svg);
        txt(svg, 52, y + 4, ions[i].name, { anchor: 'end', size: fs(11), weight: 700, fill: ions[i].col });
        var lab = (e > 0 ? '+' : '') + Math.round(e) + ' mV', right = ee > 0;
        txt(svg, ax.X(ee) + (right ? 5 : -5), y + 4, lab, { anchor: right ? 'start' : 'end', size: fs(10), fill: c.ink2 });
      });
      el('line', { x1: ax.X(Vr), y1: 6, x2: ax.X(Vr), y2: 186, stroke: c.ink, 'stroke-width': 2.5 }, svg);
      btns.forEach(function (b, i) { b.classList.toggle('active', i === sel); });
      var x = ions[sel];
      out.innerHTML = '<strong>' + x.name + ':</strong> ' + sig2(x.cin) + ' mM inside, ' + sig2(x.cout) + ' mM outside → Nernst potential <strong>' + (E[sel] > 0 ? '+' : '') + Math.round(E[sel]) + ' mV</strong>. ' +
        '<strong>Resting potential ≈ ' + Math.round(Vr) + ' mV</strong> (dark line), from the Goldman–Hodgkin–Katz equation with potassium : sodium : chloride permeabilities 1 : ' + pNa.toFixed(2) + ' : ' + pCl + '.' +
        NOTE + 'RT/F = ' + RTF.toFixed(1) + ' mV at ' + TC + ' °C. Calcium hardly leaks at rest, so it does not affect the resting potential, but its huge gradient makes it a powerful signal.</span>';
    }
    sliders(); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Hodgkin–Huxley simulation
     ----------------------------------------------------------------------- */
  function hhRun(amp, gap, tEnd) {
    function ex(x, y) { return Math.abs(x) < 1e-6 ? y : x / (1 - Math.exp(-x / y)); }
    var V = -65, am = function (v) { return 0.1 * ex(v + 40, 10); }, bm = function (v) { return 4 * Math.exp(-(v + 65) / 18); };
    var ah = function (v) { return 0.07 * Math.exp(-(v + 65) / 20); }, bh = function (v) { return 1 / (1 + Math.exp(-(v + 35) / 10)); };
    var an = function (v) { return 0.01 * ex(v + 55, 10); }, bn = function (v) { return 0.125 * Math.exp(-(v + 65) / 80); };
    var m = am(V) / (am(V) + bm(V)), h = ah(V) / (ah(V) + bh(V)), n = an(V) / (an(V) + bn(V));
    var dt = 0.01, out = [], spikes = 0, above = false;
    for (var i = 0; i * dt <= tEnd; i++) {
      var t = i * dt, I = 0;
      if (t >= 5 && t < 6) I = amp;
      if (gap > 0 && t >= 5 + gap && t < 6 + gap) I = amp;
      var INa = 120 * m * m * m * h * (V - 50), IK = 36 * n * n * n * n * (V + 77), IL = 0.3 * (V + 54.387);
      V += dt * (I - INa - IK - IL);
      m += dt * (am(V) * (1 - m) - bm(V) * m);
      h += dt * (ah(V) * (1 - h) - bh(V) * h);
      n += dt * (an(V) * (1 - n) - bn(V) * n);
      if (V > 0 && !above) { spikes++; above = true; } else if (V < -20) above = false;
      if (i % 5 === 0) out.push([t, V, m, h, n, I]);
    }
    return { pts: out, spikes: spikes };
  }
  FIG['fig-mem3-hh'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var amp = 15, gap = 0, gates = false;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'mem3-h-a', label: 'Pulse size (1 ms long)', min: 0, max: 40, step: 0.5, value: amp, unit: 'µA/cm²', onChange: function (v) { amp = v; draw(); } });
    FIG.slider(ctr, { id: 'mem3-h-g', label: 'Second pulse after (0 = none)', min: 0, max: 25, step: 0.5, value: gap, unit: 'ms', onChange: function (v) { gap = v; draw(); } });
    var row = div('', container); row.style.cssText = ROW_CSS;
    var bG = btn('Show the gates', row);
    bG.addEventListener('click', function () { gates = !gates; draw(); });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), H = gates ? 330 : 240, A = newSVG(svgWrap, container, H, 'Membrane voltage during the simulated action potential'), W = A.W, svg = A.svg, fs = A.fs;
      var r = hhRun(amp, gap, 40), B1 = 196;
      var ax = axes(svg, c, fs, { L: 50, R: W - 14, T: 10, B: B1, x0: 0, x1: 40, y0: -90, y1: 50,
        yt: [[-80, '−80'], [-40, '−40'], [0, '0'], [40, '40']], xt: gates ? [] : [[0, '0'], [10, '10'], [20, '20'], [30, '30'], [40, '40 ms']], yl: 'voltage (mV)' });
      [[5, 6]].concat(gap > 0 ? [[5 + gap, 6 + gap]] : []).forEach(function (p) {
        if (amp > 0) el('rect', { x: ax.X(p[0]), y: 10, width: Math.max(1.5, ax.X(p[1]) - ax.X(p[0])), height: B1 - 10, fill: c.warn, 'fill-opacity': 0.15 }, svg);
      });
      poly(svg, r.pts.map(function (p) { return [p[0], p[1]]; }), ax.X, ax.Y, { stroke: c.accent, 'stroke-width': 2.2 });
      if (gates) {
        var ax2 = axes(svg, c, fs, { L: 50, R: W - 14, T: B1 + 14, B: H - 40, x0: 0, x1: 40, y0: 0, y1: 1,
          yt: [[0, '0'], [1, '1']], xt: [[0, '0'], [10, '10'], [20, '20'], [30, '30'], [40, '40 ms']] });
        [[2, '#dc2626', 'm'], [3, '#d97706', 'h'], [4, '#2563eb', 'n']].forEach(function (g, k) {
          poly(svg, r.pts.map(function (p) { return [p[0], p[g[0]]]; }), ax2.X, ax2.Y, { stroke: g[1], 'stroke-width': 1.8 });
          txt(svg, W - 18 - k * 22, B1 + 28, g[2], { anchor: 'end', size: fs(11), weight: 700, fill: g[1] });
        });
      }
      bG.textContent = gates ? 'Hide the gates' : 'Show the gates';
      bG.classList.toggle('active', gates);
      var s = r.spikes, want = gap > 0 ? 2 : 1;
      out.innerHTML = (s === 0 ? '<strong>No spike.</strong> The pulse is below threshold: the voltage bumps up and relaxes back.' :
        s >= want ? '<strong>' + (s === 1 ? 'One spike' : s + ' spikes') + '.</strong> ' + (s === 1 ? 'An all-or-none action potential, peaking near +40 mV.' : 'The cell had recovered in time to fire again.') :
          '<strong>One spike, then nothing.</strong> The second pulse came during the refractory period, while sodium channels were still inactivated (low h) and potassium channels open (high n).') +
        (gates ? ' Red m: sodium activation (fast). Amber h: sodium inactivation. Blue n: potassium activation.' : '') +
        NOTE + 'Shaded bars: the current pulses. Original Hodgkin–Huxley parameters, resting potential −65 mV.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: summation in a leaky neuron
     ----------------------------------------------------------------------- */
  FIG['fig-mem3-sum'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var nIn = 3, spread = 0, epsp = 4, inh = false;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'mem3-s-n', label: 'Excitatory inputs', min: 1, max: 10, step: 1, value: nIn, onChange: function (v) { nIn = v; draw(); } });
    FIG.slider(ctr, { id: 'mem3-s-s', label: 'Spread in arrival times', min: 0, max: 40, step: 1, value: spread, unit: 'ms', onChange: function (v) { spread = v; draw(); } });
    FIG.slider(ctr, { id: 'mem3-s-w', label: 'Synapse strength (EPSP size)', min: 1, max: 8, step: 0.5, value: epsp, unit: 'mV', onChange: function (v) { epsp = v; draw(); } });
    var row = div('', container); row.style.cssText = ROW_CSS;
    var bI = btn('Inhibitory input: off', row);
    bI.addEventListener('click', function () { inh = !inh; draw(); });
    var out = div('', container); out.style.cssText = READ_CSS;
    var tauM = 15, tauS = 3, dt = 0.05, Vr = -70, Vth = -55;
    function peakFor(w) { var V = 0, s = w, pk = 0; for (var t = 0; t < 60; t += dt) { V += dt * (-V + s) / tauM; s -= dt * s / tauS; if (V > pk) pk = V; } return pk; }
    var unit = 1 / peakFor(1);
    function sim() {
      var times = [];
      for (var i = 0; i < nIn; i++) times.push(10 + (nIn > 1 ? spread * i / (nIn - 1) : 0));
      var tInh = 10 + spread / 2, V = Vr, s = 0, pts = [], spikes = [], ref = 0, k = 0, w = epsp * unit, inhDone = false;
      for (var t = 0; t <= 80; t += dt) {
        while (k < times.length && times[k] <= t) { s += w; k++; }
        if (inh && !inhDone && t >= tInh) { s -= 1.5 * w; inhDone = true; }
        if (ref > 0) { ref -= dt; V = -72; }
        else {
          V += dt * (-(V - Vr) + s) / tauM;
          if (V >= Vth) { spikes.push(t); pts.push([t, Vth]); pts.push([t, 30]); V = -75; ref = 2; }
        }
        s -= dt * s / tauS;
        pts.push([t, V]);
      }
      return { pts: pts, spikes: spikes, times: times, tInh: tInh };
    }
    function draw() {
      bI.textContent = 'Inhibitory input: ' + (inh ? 'on' : 'off'); bI.classList.toggle('active', inh);
      var c = C(), A = newSVG(svgWrap, container, 250, 'Membrane voltage of a neuron receiving inputs'), W = A.W, svg = A.svg, fs = A.fs;
      var r = sim();
      var ax = axes(svg, c, fs, { L: 50, R: W - 14, T: 22, B: 206, x0: 0, x1: 80, y0: -78, y1: 32,
        yt: [[-70, '−70'], [-55, '−55'], [0, '0'], [30, '30']], xt: [[0, '0'], [20, '20'], [40, '40'], [60, '60'], [80, '80 ms']], yl: 'voltage (mV)' });
      el('line', { x1: ax.X(0), y1: ax.Y(Vth), x2: ax.X(80), y2: ax.Y(Vth), stroke: c.warn, 'stroke-width': 1.5, 'stroke-dasharray': '6 4' }, svg);
      txt(svg, ax.X(80) - 4, ax.Y(Vth) - 5, 'threshold', { anchor: 'end', size: fs(9.5), fill: c.warn });
      r.times.forEach(function (t) { el('line', { x1: ax.X(t), y1: 6, x2: ax.X(t), y2: 18, stroke: '#16a34a', 'stroke-width': 2 }, svg); });
      if (inh) el('line', { x1: ax.X(r.tInh), y1: 6, x2: ax.X(r.tInh), y2: 18, stroke: '#dc2626', 'stroke-width': 3 }, svg);
      poly(svg, r.pts, ax.X, ax.Y, { stroke: c.accent, 'stroke-width': 2 });
      var peak = -999; r.pts.forEach(function (p) { if (p[1] > peak && p[1] < 29) peak = p[1]; });
      out.innerHTML = (r.spikes.length ? '<strong>The neuron fires.</strong> ' : '<strong>No spike.</strong> The inputs peak at ' + peak.toFixed(1) + ' mV, short of the −55 mV threshold. ') +
        nIn + ' input' + (nIn > 1 ? 's' : '') + ' of ' + epsp + ' mV each' + (spread > 0 && nIn > 1 ? ', spread over ' + spread + ' ms, so earlier ones have partly leaked away before later ones arrive' : ', arriving together') + '.' +
        (inh ? ' The inhibitory input (red tick) subtracts from the total.' : '') +
        NOTE + 'Green ticks: excitatory inputs. Membrane time constant 15 ms. Making synapses stronger, as LTP does, lets fewer inputs fire the cell.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: NMDA receptor as a coincidence detector
     ----------------------------------------------------------------------- */
  function mgB(V) { return 1 / (1 + Math.exp(-0.062 * V) / 3.57); }
  FIG['fig-mem3-nmda'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var glu = true, Vp = -70;
    var row = div('', container); row.style.cssText = ROW_CSS;
    var bGlu = btn('Glutamate released: yes', row);
    bGlu.addEventListener('click', function () { glu = !glu; draw(); });
    var ctr = div('fig-controls', container);
    var sl = FIG.slider(ctr, { id: 'mem3-m-v', label: 'Receiving cell’s voltage', min: -90, max: 20, step: 1, value: Vp, unit: 'mV', onChange: function (v) { Vp = v; draw(); } });
    var svgWrap = div('', container);
    var out = div('', container); out.style.cssText = READ_CSS;
    var maxCa = 0; for (var v = -100; v <= 40; v++) maxCa = Math.max(maxCa, mgB(v) * (130 - v));
    function draw() {
      bGlu.textContent = 'Glutamate released: ' + (glu ? 'yes' : 'no'); bGlu.classList.toggle('active', glu);
      var c = C(), A = newSVG(svgWrap, container, 250, 'Fraction of NMDA channels free of magnesium block against voltage'), W = A.W, svg = A.svg, fs = A.fs;
      var barW = Math.min(90, W * 0.18), R = W - barW - 30;
      var ax = axes(svg, c, fs, { L: 50, R: R, T: 12, B: 200, x0: -100, x1: 40, y0: 0, y1: 1,
        yt: [[0, '0'], [0.5, '50%'], [1, '100%']], xt: [[-100, '−100'], [-60, '−60'], [-20, '−20'], [20, '20 mV']], xl: 'voltage of the receiving cell', yl: 'unblocked' });
      var pts = []; for (var v = -100; v <= 40; v += 1) pts.push([v, mgB(v)]);
      poly(svg, pts, ax.X, ax.Y, { stroke: c.accent, 'stroke-width': 2.2 });
      el('line', { x1: ax.X(Vp), y1: 12, x2: ax.X(Vp), y2: 200, stroke: c.ink2, 'stroke-dasharray': '2 3' }, svg);
      el('circle', { cx: ax.X(Vp), cy: ax.Y(mgB(Vp)), r: 6, fill: c.warn }, svg);
      var ca = glu ? mgB(Vp) * (130 - Vp) / maxCa : 0, bx = R + 22, bt = 30, bb = 200;
      el('rect', { x: bx, y: bt, width: barW, height: bb - bt, rx: 4, fill: c.raised, stroke: c.border }, svg);
      el('rect', { x: bx, y: bb - ca * (bb - bt), width: barW, height: ca * (bb - bt), rx: 4, fill: '#d97706' }, svg);
      txt(svg, bx + barW / 2, 20, 'calcium in', { size: fs(10), fill: c.ink2 });
      txt(svg, bx + barW / 2, bb + 15, Math.round(ca * 100) + '%', { size: fs(10.5), weight: 700, fill: c.ink });
      var dep = Vp > -45;
      out.innerHTML = 'At ' + Vp + ' mV, <strong>' + Math.round(mgB(Vp) * 100) + '%</strong> of the channels are free of magnesium. ' +
        (!glu ? '<strong>No glutamate, so the channel gate stays shut</strong>: no calcium, whatever the voltage.' :
          dep ? '<strong>Both conditions hold: calcium floods in.</strong> This is the write signal for LTP.' :
            '<strong>Glutamate has opened the gate, but magnesium plugs the pore</strong>: only a trickle of calcium. The sending cell is active; the receiving cell is not.') +
        NOTE + 'Unblocked fraction 1/(1 + [Mg]/3.57 mM · e^(−0.062V)) with 1 mM magnesium (Jahr and Stevens, 1990). The calcium bar also allows for the shrinking driving force as the voltage rises; 100% is the maximum.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: STDP window
     ----------------------------------------------------------------------- */
  var STDP = { Ap: 0.0075, tp: 17, Am: 0.0035, tm: 34 };
  function stdpDw(dt) { return dt > 0 ? STDP.Ap * Math.exp(-dt / STDP.tp) : dt < 0 ? -STDP.Am * Math.exp(dt / STDP.tm) : 0; }
  FIG['fig-mem3-stdp'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var d = 10, nP = 60;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'mem3-t-d', label: 'Input arrives before the spike by', min: -80, max: 80, step: 1, value: d, unit: 'ms', onChange: function (v) { d = v; draw(); } });
    FIG.slider(ctr, { id: 'mem3-t-n', label: 'Number of pairings', min: 1, max: 120, step: 1, value: nP, onChange: function (v) { nP = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 240, 'Change in synaptic strength against the timing of input and spike'), W = A.W, svg = A.svg, fs = A.fs;
      var barW = Math.min(90, W * 0.18), R = W - barW - 30;
      var ax = axes(svg, c, fs, { L: 54, R: R, T: 12, B: 190, x0: -100, x1: 100, y0: -0.4, y1: 0.8,
        yt: [[-0.4, '−0.4%'], [0, '0'], [0.4, '+0.4%'], [0.8, '+0.8%']], xt: [[-100, '−100'], [-50, '−50'], [0, '0'], [50, '50'], [100, '100 ms']], xl: 'input before spike (+) or after spike (−)', yl: 'change per pairing' });
      el('line', { x1: ax.X(-100), y1: ax.Y(0), x2: ax.X(100), y2: ax.Y(0), stroke: c.muted }, svg);
      var pp = [], pm = [];
      for (var t = 0.5; t <= 100; t += 0.5) pp.push([t, stdpDw(t) * 100]);
      for (t = -100; t <= -0.5; t += 0.5) pm.push([t, stdpDw(t) * 100]);
      poly(svg, pp, ax.X, ax.Y, { stroke: '#16a34a', 'stroke-width': 2.4 });
      poly(svg, pm, ax.X, ax.Y, { stroke: '#dc2626', 'stroke-width': 2.4 });
      el('circle', { cx: ax.X(d), cy: ax.Y(stdpDw(d) * 100), r: 6, fill: c.warn }, svg);
      var w = Math.pow(1 + stdpDw(d), nP), bx = R + 22, bt = 24, bb = 190, top = 2.0;
      el('rect', { x: bx, y: bt, width: barW, height: bb - bt, rx: 4, fill: c.raised, stroke: c.border }, svg);
      var h = Math.min(1, w / top) * (bb - bt);
      el('rect', { x: bx, y: bb - h, width: barW, height: h, rx: 4, fill: w >= 1 ? '#16a34a' : '#dc2626' }, svg);
      el('line', { x1: bx - 4, y1: bb - (bb - bt) / top, x2: bx + barW + 4, y2: bb - (bb - bt) / top, stroke: c.ink, 'stroke-dasharray': '3 2' }, svg);
      txt(svg, bx + barW / 2, 16, 'strength', { size: fs(10), fill: c.ink2 });
      txt(svg, bx + barW / 2, bb + 15, Math.round(w * 100) + '%', { size: fs(10.5), weight: 700, fill: c.ink });
      var dw = stdpDw(d) * 100;
      out.innerHTML = (d > 0 ? 'The input arrives <strong>' + d + ' ms before</strong> the spike: it helped cause it, so the synapse <strong>strengthens</strong>' :
        d < 0 ? 'The input arrives <strong>' + (-d) + ' ms after</strong> the spike: too late to have helped, so the synapse <strong>weakens</strong>' : 'Exactly simultaneous: no change in this simple rule') +
        (d !== 0 ? ' by ' + Math.abs(dw).toFixed(2) + '% per pairing.' : '.') + ' After ' + nP + ' pairings it is at <strong>' + Math.round(w * 100) + '%</strong> of its starting strength (dashed line = 100%).' +
        NOTE + 'Δw = 0.75% · e^(−Δt/17 ms) before, −0.35% · e^(Δt/34 ms) after. Shape after Bi and Poo (1998); sizes illustrative.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: bistable CaMKII-like switch
     ----------------------------------------------------------------------- */
  FIG['fig-mem3-switch'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var NR = 6, NS = 12, pA = 0.25, pD = 0.02, pT = 0.01, rings, fresh, hist = [], steps = 0, replaced = 0, timer = null, MAX = 2400;
    var seed = 4242;
    function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
    var row = div('', container); row.style.cssText = ROW_CSS;
    var bCa = btn('Calcium pulse', row), bOff = btn('Phosphatase wipe (switch all off)', row), bRun = btn('Pause', row);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'mem3-c-t', label: 'Turnover: chance per step a subunit is replaced', min: 0, max: 0.2, step: 0.005, value: pT, onChange: function (v) { pT = v; } });
    FIG.slider(ctr, { id: 'mem3-c-a', label: 'Neighbour switching-on strength', min: 0, max: 0.5, step: 0.01, value: pA, onChange: function (v) { pA = v; } });
    var svgWrap = div('', container);
    var out = div('', container); out.style.cssText = READ_CSS;
    function reset() { rings = []; fresh = []; for (var r = 0; r < NR; r++) { rings.push(new Array(NS).fill(0)); fresh.push(new Array(NS).fill(0)); } hist = []; steps = 0; replaced = 0; }
    function frac() { var s = 0; rings.forEach(function (r) { r.forEach(function (x) { s += x; }); }); return s / (NR * NS); }
    function step() {
      rings.forEach(function (r, ri) {
        var nx = r.slice();
        for (var i = 0; i < NS; i++) {
          if (fresh[ri][i] > 0) fresh[ri][i]--;
          if (r[i]) { if (rnd() < pD) nx[i] = 0; }
          else if (r[(i + NS - 1) % NS] && rnd() < pA) nx[i] = 1;
          if (rnd() < pT) { nx[i] = 0; fresh[ri][i] = 6; replaced++; }
        }
        rings[ri] = nx;
      });
      steps++; hist.push(frac()); if (hist.length > 600) hist.shift();
    }
    function calcium() { rings.forEach(function (r) { for (var i = 0; i < NS; i++) if (rnd() < 0.85) r[i] = 1; }); start(); }
    function wipe() { rings.forEach(function (r) { for (var i = 0; i < NS; i++) r[i] = 0; }); start(); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 10, 'CaMKII-like rings'), W = A.W, fs = A.fs;
      svgWrap.innerHTML = '';
      var per = W < 520 ? 3 : 6, rr = Math.min(42, (W - 20) / per / 2 - 8), rowsN = Math.ceil(NR / per), H = rowsN * (2 * rr + 26) + 130;
      var svg = FIG.createSVG(svgWrap, W, H, 'Six rings of twelve subunits, and the fraction switched on over time');
      for (var ri = 0; ri < NR; ri++) {
        var cx = (ri % per + 0.5) * W / per, cy = Math.floor(ri / per) * (2 * rr + 26) + rr + 14;
        el('circle', { cx: cx, cy: cy, r: rr, fill: 'none', stroke: c.border }, svg);
        for (var i = 0; i < NS; i++) {
          var a = i / NS * 2 * Math.PI - Math.PI / 2, x = cx + rr * Math.cos(a), y = cy + rr * Math.sin(a), on = rings[ri][i];
          el('circle', { cx: x, cy: y, r: Math.max(4, rr * 0.2), fill: on ? '#7c3aed' : c.surface, stroke: fresh[ri][i] ? c.warn : '#7c3aed', 'stroke-width': fresh[ri][i] ? 2.5 : 1.4 }, svg);
        }
      }
      var top = rowsN * (2 * rr + 26) + 8, ax = axes(svg, c, fs, { L: 46, R: W - 12, T: top, B: H - 26, x0: 0, x1: 600, y0: 0, y1: 1, yt: [[0, '0'], [1, '100%']] });
      txt(svg, (46 + W - 12) / 2, H - 8, 'recent history (fraction of subunits on)', { size: fs(9.5), fill: c.muted });
      if (hist.length > 1) poly(svg, hist.map(function (f, k) { return [k + 600 - hist.length, f]; }), ax.X, ax.Y, { stroke: '#7c3aed', 'stroke-width': 2 });
      var f = frac(), per1 = NR * NS, avg = replaced / per1;
      bRun.textContent = timer ? 'Pause' : 'Run';
      out.innerHTML = '<strong>' + Math.round(f * 100) + '% of subunits switched on.</strong> ' +
        (f > 0.3 ? 'The rings are holding their “on” state.' : f > 0 ? 'Some rings are losing their state.' : 'All off: a stable “off” state too.') +
        ' So far each subunit position has been replaced <strong>' + avg.toFixed(1) + '</strong> times on average' + (avg >= 1 && f > 0.3 ? ', yet the memory survives: new subunits are switched on by their neighbours.' : '.') +
        NOTE + 'Toy model: each step, an “on” subunit switches off with chance 2%, an “off” subunit next to an “on” one switches on with the chosen chance, and any subunit may be replaced by a fresh “off” one (amber outline).</span>';
    }
    function tick() { for (var k = 0; k < 3; k++) step(); draw(); if (steps >= MAX) stop(); }
    function start() { if (!timer) { if (steps >= MAX) { steps = 0; } timer = setInterval(tick, 60); } draw(); }
    function stop() { if (timer) clearInterval(timer); timer = null; draw(); }
    bCa.addEventListener('click', calcium);
    bOff.addEventListener('click', wipe);
    bRun.addEventListener('click', function () { if (timer) stop(); else start(); });
    reset(); draw();
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting && steps === 0 && !timer) { calcium(); } }); }, { threshold: 0.3 });
      io.observe(svgWrap);
    }
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-mem3'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Why is the inside of a resting neuron negative?', options: ['Electrons collect inside', 'Potassium leaks out through open channels, leaving negative charge behind', 'Sodium is pumped in', 'The membrane is a battery made of metal'], answer: 1, explanation: 'Potassium flows out until the electric pull balances the concentration push, near the potassium Nernst potential.' },
      { question: 'What starts the rising phase of an action potential?', options: ['Potassium channels opening', 'Voltage-gated sodium channels opening, in positive feedback', 'The sodium–potassium pump', 'Calcium leaving the cell'], answer: 1, explanation: 'Depolarisation opens sodium channels, sodium entry depolarises further: a runaway.' },
      { question: 'An action potential is “all-or-none”. This means…', options: ['Every neuron fires at once', 'Below threshold there is no spike; above it the spike is full-sized', 'It always lasts exactly one second', 'It can travel both ways'], answer: 1, explanation: 'Information is carried by the timing and rate of spikes, not their size.' },
      { question: 'Katz found that transmitter is released…', options: ['Continuously', 'In packets (vesicles)', 'Only by electrical contact', 'Only at night'], answer: 1, explanation: 'Quantal release: each packet is one vesicle of a few thousand molecules.' },
      { question: 'Hebb’s rule says a connection strengthens when…', options: ['It is unused', 'The sending cell repeatedly helps fire the receiving cell', 'The brain is asleep', 'The cell is damaged'], answer: 1, explanation: '“Cells that fire together wire together.”' },
      { question: 'Why is the NMDA receptor called a coincidence detector?', options: ['It counts spikes', 'It passes calcium only with glutamate bound AND the cell depolarised (magnesium expelled)', 'It detects light', 'It only works at 0 °C'], answer: 1, explanation: 'Magnesium plugs the pore at rest; depolarisation pushes it out.' },
      { question: 'LTP was first reported in 1973 by…', options: ['Hodgkin and Huxley', 'Bliss and Lømo', 'Kandel and Schwartz', 'Hubel and Wiesel'], answer: 1, explanation: 'In the hippocampus of anaesthetised rabbits.' },
      { question: 'In spike-timing-dependent plasticity, an input arriving 10 ms AFTER the cell fires…', options: ['Strengthens the synapse', 'Weakens the synapse', 'Has no effect ever', 'Kills the neuron'], answer: 1, explanation: 'It could not have helped cause the spike, so it is weakened.' },
      { question: 'What distinguishes long-term from short-term memory in Aplysia?', options: ['Nothing', 'Long-term needs new gene expression, new proteins and new synapses', 'Short-term needs new neurons', 'Long-term uses electricity, short-term uses chemistry'], answer: 1, explanation: 'Blocking protein synthesis blocks long-term but not short-term memory.' },
      { question: 'How might a memory survive the replacement of the molecules that hold it?', options: ['It cannot', 'By self-maintaining switches, such as CaMKII subunits switching on their replaced neighbours', 'By freezing the synapse', 'Memories are stored in bones'], answer: 1, explanation: 'Lisman’s bistable kinase: the state is repaired faster than turnover destroys it.' }
    ]);
  };
})();
