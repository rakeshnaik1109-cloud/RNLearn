/* ==========================================================================
   RNLearn — Emerging and Brain-Inspired Memory (Memory, from Synapse to Silicon, Part 8)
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
  var MEM_PART = 8;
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
    { name: 'Magnetic memory', color: '#7c3aed' },
    { name: 'Resistance and phase', color: '#d97706' },
    { name: 'Computing with memory', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1968', icon: '💎', era: 1, sec: 4, title: 'Switching in glasses', text: 'Stanford Ovshinsky reports reversible electrical switching in disordered materials.' },
    { year: '1971', icon: '〽️', era: 1, sec: 5, title: 'The memristor predicted', text: 'Leon Chua argues for a fourth basic circuit element linking charge and magnetic flux.' },
    { year: '1975', icon: '🧲', era: 0, sec: 3, title: 'Tunnel magnetoresistance', text: 'Michel Jullière measures a resistance change in an iron–germanium–cobalt junction at low temperature.' },
    { year: '1995', icon: '🌡️', era: 0, sec: 3, title: 'At room temperature', text: 'Magnetic tunnel junctions show large resistance changes at room temperature for the first time.' },
    { year: '1996', icon: '🌀', era: 0, sec: 3, title: 'Spin-transfer torque', text: 'Slonczewski and Berger predict that a spin-polarised current can flip a small magnet.' },
    { year: '2004', icon: '🚀', era: 0, sec: 3, title: 'MgO barriers', text: 'Parkin’s and Yuasa’s groups report junctions with resistance changes of around 200% at room temperature.' },
    { year: '2006', icon: '🏁', era: 0, sec: 3, title: 'First MRAM on sale', text: 'A 4-megabit MRAM chip, written by magnetic fields, goes on sale.' },
    { year: '2008', icon: '🔎', era: 1, sec: 5, title: 'The memristor found', text: 'HP Labs connects resistive switching in titanium oxide to Chua’s memristor.' },
    { year: '2011', icon: '⚡', era: 1, sec: 6, title: 'Ferroelectric hafnia', text: 'Thin doped hafnium oxide films are found to be ferroelectric, reviving ferroelectric transistors.' },
    { year: '2014', icon: '🧠', era: 2, sec: 8, title: 'A million neurons on a chip', text: 'IBM’s TrueNorth chip holds a million spiking neurons with their synapses stored locally.' },
    { year: '2015', icon: '✖️', era: 1, sec: 4, title: '3D XPoint', text: 'Intel and Micron announce a stacked memory between DRAM and flash; it is withdrawn in 2022.' },
    { year: '2018', icon: '📈', era: 2, sec: 7, title: 'Training in analogue memory', text: 'A team at IBM trains neural networks in arrays of phase-change devices to the accuracy of software.' }
  ];
  FIG['fig-mem8-timeline'] = function (figEl) {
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

  function rng8(seed) { return function () { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }; }
  function gauss8(r) { var u = r() || 1e-9, v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

  /* -----------------------------------------------------------------------
     Figure: magnetic tunnel junction (STT-MRAM)
     ----------------------------------------------------------------------- */
  FIG['fig-mem8-mtj'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var delta = 60, tmr = 150, Iw = 150, tp = 10, par = true, last = null, seed = rng8(11);
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'mem8-m-d', label: 'Thermal stability Δ (barrier ÷ kT)', min: 20, max: 100, step: 1, value: delta, onChange: function (v) { delta = v; draw(); } });
    FIG.slider(ctr, { id: 'mem8-m-t', label: 'Tunnel magnetoresistance', min: 10, max: 250, step: 5, value: tmr, unit: '%', onChange: function (v) { tmr = v; draw(); } });
    FIG.slider(ctr, { id: 'mem8-m-i', label: 'Write current', min: 0, max: 400, step: 5, value: Iw, unit: 'µA', onChange: function (v) { Iw = v; draw(); } });
    FIG.slider(ctr, { id: 'mem8-m-p', label: 'Write pulse length', min: 1, max: 100, step: 1, value: tp, unit: 'ns', onChange: function (v) { tp = v; draw(); } });
    var row = div('', container); row.style.cssText = ROW_CSS;
    var bW = btn('Send a write pulse', row);
    var out = div('', container); out.style.cssText = READ_CSS;
    function Ic0() { return 2.5 * delta; }
    function pSwitch() {
      var I = Iw / Ic0(), tau;
      if (I >= 1) tau = 2 / (1 + 3 * (I - 1));        // precessional regime: a few ns, faster with more current
      else tau = 2 * Math.exp(delta * (1 - I));        // thermally assisted
      return 1 - Math.exp(-tp / tau);
    }
    bW.addEventListener('click', function () { var p = pSwitch(); var ok = seed() < p; if (ok) par = !par; last = ok; draw(); });
    function draw() {
      var c = C(), wide = (svgWrap.clientWidth || container.clientWidth || 600) >= 560, H = wide ? 230 : 400;
      var A = newSVG(svgWrap, container, H, 'A magnetic tunnel junction and its switching probability'), W = A.W, svg = A.svg, fs = A.fs;
      var pw = wide ? 230 : W, cx = pw / 2, y0 = 30, w = 150;
      function layer(y, h, col, label, arrow) {
        el('rect', { x: cx - w / 2, y: y, width: w, height: h, fill: col, 'fill-opacity': 0.3, stroke: c.ink2 }, svg);
        txt(svg, cx - w / 2 - 6, y + h / 2 + 4, label, { anchor: 'end', size: fs(8.5), fill: c.muted });
        if (arrow) { var dir = arrow > 0 ? 1 : -1; el('line', { x1: cx - dir * 40, y1: y + h / 2, x2: cx + dir * 40, y2: y + h / 2, stroke: c.ink, 'stroke-width': 3 }, svg); el('path', { d: 'M ' + (cx + dir * 40) + ' ' + (y + h / 2) + ' l ' + (-dir * 10) + ' -6 l 0 12 z', fill: c.ink }, svg); }
      }
      if (!wide) { w = 130; cx = W / 2 + 20; }
      layer(y0, 34, c.key, 'free layer', par ? 1 : -1);
      layer(y0 + 34, 10, c.raised, 'MgO barrier', 0);
      layer(y0 + 44, 34, '#64748b', 'fixed layer', 1);
      txt(svg, cx, y0 + 100, par ? 'parallel: low resistance (1)' : 'antiparallel: high resistance (0)', { size: fs(10), fill: par ? c.tip : c.warn, weight: 600 });
      var Rp = 5, Rap = Rp * (1 + tmr / 100);
      txt(svg, cx, y0 + 120, 'R = ' + (par ? Rp : Rap).toFixed(1) + ' kΩ', { size: fs(10), fill: c.ink2 });
      // switching probability vs current
      var ox = wide ? pw + 20 : 0, oy = wide ? 0 : 170;
      var ax = axes(svg, c, fs, { L: ox + 48, R: W - 12, T: oy + 12, B: H - 40, x0: 0, x1: 400, y0: 0, y1: 1,
        xt: [[0, '0'], [100, '100'], [200, '200'], [300, '300'], [400, '400 µA']], yt: [[0, '0'], [0.5, '0.5'], [1, '1']], xl: 'write current', yl: 'chance of switching' });
      var pts = [], save = Iw;
      for (var I = 0; I <= 400; I += 2) { Iw = I; pts.push([I, pSwitch()]); }
      Iw = save;
      poly(svg, pts, ax.X, ax.Y, { stroke: c.key, 'stroke-width': 2.2 });
      el('line', { x1: ax.X(Ic0()), y1: oy + 12, x2: ax.X(Ic0()), y2: H - 40, stroke: c.faint, 'stroke-dasharray': '3 3' }, svg);
      txt(svg, ax.X(Ic0()) + 4, oy + 24, 'I꜀₀', { anchor: 'start', size: fs(9), fill: c.muted });
      el('circle', { cx: ax.X(Iw), cy: ax.Y(pSwitch()), r: 5.5, fill: c.warn }, svg);
      var ret = 1e-9 * Math.exp(delta), p = pSwitch(), Vr = 0.1, dI = (Vr / (Rp * 1e3) - Vr / (Rap * 1e3)) * 1e6;
      out.innerHTML = (last === null ? '' : last ? '<strong>Switched.</strong> ' : '<strong>The pulse failed to switch the bit.</strong> ') +
        'A ' + tp + ' ns pulse of ' + Iw + ' µA switches the free layer with probability <strong>' + (p > 0.9999 ? '> 99.99%' : (p * 100).toFixed(p < 0.01 ? 3 : 1) + '%') + '</strong>. With Δ = ' + delta + ', a stored bit lasts about <strong>' + duration(ret) + '</strong> on average. ' +
        'Reading at 0.1 V, the two states differ by ' + dI.toFixed(1) + ' µA.' +
        NOTE + 'Illustrative model: retention ≈ 1 ns × e<sup>Δ</sup>; the critical current I꜀₀ grows in proportion to Δ (here 2.5 µA per unit of Δ). Below I꜀₀ heat must help the switch, so it is slow and random; above it, the switch takes a few nanoseconds. The trade-off: a more stable bit needs more write current.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: phase-change memory pulses
     ----------------------------------------------------------------------- */
  FIG['fig-mem8-pcm'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var amp = 1.4, wid = 20, slow = false, state = 'crystalline';
    var row = div('', container); row.style.cssText = ROW_CSS;
    var pr = [['RESET pulse (short and strong)', 1.4, 20, false], ['SET pulse (long and moderate)', 1.0, 150, false], ['Read pulse', 0.25, 50, false], ['Strong pulse, slow ending', 1.4, 20, true]];
    var pbs = pr.map(function (p) { var b = btn(p[0], row); b.addEventListener('click', function () { amp = p[1]; wid = p[2]; slow = p[3]; setSl(); apply(); }); return b; });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'mem8-p-a', label: 'Pulse voltage', min: 0.1, max: 2, step: 0.05, value: amp, unit: 'V', onChange: function (v) { amp = v; slow = false; apply(); } });
    FIG.slider(ctr, { id: 'mem8-p-w', label: 'Pulse length', min: 5, max: 300, step: 5, value: wid, unit: 'ns', onChange: function (v) { wid = v; slow = false; apply(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    var msg = '';
    function setSl() { var a = container.querySelector('#mem8-p-a'), b = container.querySelector('#mem8-p-w'); if (a) { a.value = amp; a.parentNode.querySelector('.fig-control-value').textContent = amp + ' V'; } if (b) { b.value = wid; b.parentNode.querySelector('.fig-control-value').textContent = wid + ' ns'; } }
    var Tm = 620, Tx = 300, tx = 50;
    function trace() {
      var pts = [], T = 25, dt = 0.5, Tp = 25 + 400 * amp * amp * (state === 'amorphous' && amp < 0.7 ? 0.35 : 1), above = 0, melted = false, tEnd = wid + (slow ? 200 : 0) + 40, maxT = 25;
      for (var t = 0; t <= tEnd; t += dt) {
        var target;
        if (t < wid) target = Tp; else if (slow && t < wid + 200) target = 25 + (Tp - 25) * (1 - (t - wid) / 200); else target = 25;
        T += (target - T) * dt / (t < wid || slow ? 3 : 1.5);
        pts.push([t, T]); maxT = Math.max(maxT, T);
        if (T >= Tm) { melted = true; above = 0; }
        else if (T >= Tx) above += dt;
      }
      return { pts: pts, melted: melted, above: above, tEnd: tEnd, maxT: maxT, Tp: Tp };
    }
    function apply() {
      var tr = trace(), before = state;
      if (tr.melted && !(tr.above >= tx)) state = 'amorphous';
      else if (tr.above >= tx) state = 'crystalline';
      msg = (tr.melted ? 'The material melted (peak ' + Math.round(tr.maxT) + ' °C). ' : 'Peak temperature ' + Math.round(tr.maxT) + ' °C, below melting. ') +
        (tr.melted && state === 'amorphous' ? 'It cooled in a few nanoseconds, too fast for atoms to line up, and froze as a glass: <strong>RESET to amorphous</strong>.' :
         state === 'crystalline' && before !== 'crystalline' ? 'It spent ' + Math.round(tr.above) + ' ns between ' + Tx + ' and ' + Tm + ' °C, long enough to crystallise: <strong>SET to crystalline</strong>.' :
         state === 'crystalline' && tr.melted ? 'It melted, but cooled slowly enough to crystallise again.' :
         before === state ? 'Not hot enough, or not for long enough, to change the state: the bit is unchanged.' : '');
      draw(tr);
    }
    function draw(tr) {
      tr = tr || trace();
      var c = C(), A = newSVG(svgWrap, container, 250, 'Temperature of a phase-change cell during a pulse'), W = A.W, svg = A.svg, fs = A.fs;
      var ax = axes(svg, c, fs, { L: 66, R: W - 12, T: 12, B: 200, x0: 0, x1: Math.max(100, tr.tEnd), y0: 0, y1: 1200,
        xt: [[0, '0'], [Math.round(Math.max(100, tr.tEnd) / 2), String(Math.round(Math.max(100, tr.tEnd) / 2))], [Math.max(100, tr.tEnd), Math.max(100, tr.tEnd) + ' ns']], yt: [[Tx, Tx + ' °C'], [Tm, Tm + ' °C']], xl: 'time', yl: 'temperature' });
      el('rect', { x: ax.X(0), y: ax.Y(Tm), width: ax.X(Math.max(100, tr.tEnd)) - ax.X(0), height: ax.Y(Tx) - ax.Y(Tm), fill: c.tip, 'fill-opacity': 0.08 }, svg);
      txt(svg, ax.X(Math.max(100, tr.tEnd)) - 4, ax.Y(Tx) - 6, 'crystallises if held here ≥ ' + tx + ' ns', { anchor: 'end', size: fs(9), fill: c.tip });
      txt(svg, ax.X(Math.max(100, tr.tEnd)) - 4, ax.Y(Tm) - 6, 'melts', { anchor: 'end', size: fs(9), fill: c.warn });
      poly(svg, tr.pts.map(function (p) { return [p[0], Math.min(1200, p[1])]; }), ax.X, ax.Y, { stroke: c.warn, 'stroke-width': 2.2 });
      var R = state === 'amorphous' ? '≈ 1 MΩ (reads 0)' : '≈ 10 kΩ (reads 1)';
      out.innerHTML = (msg ? msg + ' ' : '') + 'The cell is now <strong>' + state + '</strong>, resistance ' + R + '.' +
        NOTE + 'Illustrative heating model for a germanium–antimony–tellurium cell: temperature rises with the square of the voltage (Joule heating) and relaxes in nanoseconds. The amorphous state conducts poorly at low voltage, so a read pulse barely heats it.</span>';
    }
    apply();
    onResize(function () { draw(); });
    onTheme(function () { draw(); });
  };

  /* -----------------------------------------------------------------------
     Figure: the memristor's pinched hysteresis loop
     ----------------------------------------------------------------------- */
  FIG['fig-mem8-memristor'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var V0 = 1.2, lf = 0, Ron = 1, Roff = 20, k = 20;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'mem8-r-v', label: 'Voltage amplitude', min: 0.2, max: 2, step: 0.05, value: V0, onChange: function (v) { V0 = v; draw(); } });
    FIG.slider(ctr, { id: 'mem8-r-f', label: 'Frequency (log scale)', min: -1, max: 1.5, step: 0.05, value: lf, onChange: function (v) { lf = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function sim() {
      var f = Math.pow(10, lf), T = 1 / f, n = 3000, dt = 3 * T / n, x = 0.1, iv = [], xs = [];
      for (var j = 0; j <= n; j++) {
        var t = j * dt, v = V0 * Math.sin(2 * Math.PI * f * t), R = Ron * x + Roff * (1 - x), i = v / R;
        x += k * i * (1 - Math.pow(2 * x - 1, 2)) * dt; x = Math.max(0.001, Math.min(0.999, x));
        if (j >= n / 3) { iv.push([v, i]); xs.push([(t - T) / T, x]); }
      }
      return { iv: iv, xs: xs, f: f };
    }
    function draw() {
      var inp = container.querySelector('#mem8-r-f'); if (inp) inp.parentNode.querySelector('.fig-control-value').textContent = Math.pow(10, lf).toPrecision(2) + ' (relative)';
      var c = C(), S = sim(), wide = (svgWrap.clientWidth || container.clientWidth || 600) >= 560, H = wide ? 250 : 440;
      var A = newSVG(svgWrap, container, H, 'Current against voltage for a memristor driven by a sine wave'), W = A.W, svg = A.svg, fs = A.fs;
      var pw = wide ? (W - 20) / 2 : W, ph = wide ? H : H / 2;
      var imax = 0; S.iv.forEach(function (p) { imax = Math.max(imax, Math.abs(p[1])); }); imax = Math.max(imax, 0.05) * 1.1;
      var ax = axes(svg, c, fs, { L: 46, R: pw - 10, T: 12, B: ph - 40, x0: -2.1, x1: 2.1, y0: -imax, y1: imax,
        xt: [[-2, '−2'], [0, '0'], [2, '2']], yt: [[0, '0']], xl: 'voltage', yl: 'current' });
      poly(svg, S.iv, ax.X, ax.Y, { stroke: c.key, 'stroke-width': 2.2 });
      el('circle', { cx: ax.X(0), cy: ax.Y(0), r: 4, fill: c.warn }, svg);
      var ox = wide ? pw + 20 : 0, oy = wide ? 0 : ph;
      var bx = axes(svg, c, fs, { L: ox + 46, R: ox + pw - 10, T: oy + 12, B: oy + ph - 40, x0: 0, x1: 2, y0: 0, y1: 1,
        xt: [[0, '0'], [1, '1'], [2, '2 periods']], yt: [[0, 'off'], [1, 'on']], xl: 'time', yl: 'internal state' });
      poly(svg, S.xs, bx.X, bx.Y, { stroke: c.tip, 'stroke-width': 2.2 });
      var lo = 1, hi = 0; S.xs.forEach(function (p) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); });
      out.innerHTML = 'The loop is <strong>pinched</strong> at the origin: with no voltage there is no current, whatever the state. But the device’s resistance depends on how much charge has flowed, so it follows a different path going up and coming down. The internal state swings between ' + Math.round(lo * 100) + '% and ' + Math.round(hi * 100) + '% “on”. ' +
        (hi - lo < 0.1 ? 'At this frequency the state barely changes in each cycle, so the loop collapses to a line: the device acts like an ordinary resistor.' : '') +
        NOTE + 'A model like that of Strukov and colleagues (2008): a conducting region whose width changes in proportion to the current. Units are relative; on-resistance 1, off-resistance 20.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: matrix-vector multiplication in a crossbar
     ----------------------------------------------------------------------- */
  FIG['fig-mem8-crossbar'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var NI = 8, NO = 4, lv = 4, noise = 2, wseed = 1, xseed = 1;
    var row = div('', container); row.style.cssText = ROW_CSS;
    var bWt = btn('New weights', row), bX = btn('New input', row);
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'mem8-x-l', label: 'Conductance levels per device (log₂)', min: 1, max: 8, step: 1, value: lv, onChange: function (v) { lv = v; draw(); } });
    FIG.slider(ctr, { id: 'mem8-x-n', label: 'Device-to-device variation', min: 0, max: 20, step: 0.5, value: noise, unit: '%', onChange: function (v) { noise = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    bWt.addEventListener('click', function () { wseed++; draw(); });
    bX.addEventListener('click', function () { xseed++; draw(); });
    function draw() {
      var inp = container.querySelector('#mem8-x-l'); if (inp) inp.parentNode.querySelector('.fig-control-value').textContent = Math.pow(2, lv) + ' levels';
      var rw = rng8(100 + wseed * 31), rx = rng8(500 + xseed * 17), rn = rng8(900 + wseed * 7 + lv * 13);
      var Wt = [], x = [], i, j, L = Math.pow(2, lv);
      for (i = 0; i < NI; i++) { Wt.push([]); for (j = 0; j < NO; j++) Wt[i].push(rw()); x.push(rx()); }
      var exact = [], analog = [];
      for (j = 0; j < NO; j++) {
        var s = 0, a = 0;
        for (i = 0; i < NI; i++) { s += x[i] * Wt[i][j]; var g = Math.round(Wt[i][j] * (L - 1)) / (L - 1); g = Math.max(0, g * (1 + noise / 100 * gauss8(rn))); a += x[i] * g; }
        exact.push(s); analog.push(a);
      }
      var c = C(), wide = (svgWrap.clientWidth || container.clientWidth || 600) >= 560, H = wide ? 270 : 470;
      var A = newSVG(svgWrap, container, H, 'A crossbar array computing a matrix-vector product'), W = A.W, svg = A.svg, fs = A.fs;
      var gw = wide ? Math.min(W * 0.5, 300) : W - 20, cw = (gw - 60) / NO, ch = Math.min(24, (210) / NI), gx = 60, gy = 14;
      for (i = 0; i < NI; i++) {
        var y = gy + i * ch + ch / 2;
        el('line', { x1: gx - 6, y1: y, x2: gx + NO * cw, y2: y, stroke: c.accent, 'stroke-width': 1.2 + 2 * x[i] }, svg);
        txt(svg, gx - 10, y + 3, 'V' + (i + 1) + '=' + x[i].toFixed(2), { anchor: 'end', size: fs(8), fill: c.ink2 });
        for (j = 0; j < NO; j++) {
          var gq = Math.round(Wt[i][j] * (L - 1)) / (L - 1);
          el('rect', { x: gx + j * cw + cw / 2 - 7, y: y - 7, width: 14, height: 14, fill: c.key, 'fill-opacity': 0.1 + 0.85 * gq, stroke: c.key, 'stroke-width': 0.6 }, svg);
        }
      }
      for (j = 0; j < NO; j++) { var xx = gx + j * cw + cw / 2; el('line', { x1: xx, y1: gy, x2: xx, y2: gy + NI * ch + 8, stroke: c.warn, 'stroke-width': 1.4 }, svg); txt(svg, xx, gy + NI * ch + 22, 'I' + (j + 1), { size: fs(9), fill: c.warn, weight: 600 }); }
      // bars
      var ox = wide ? gw + 30 : 10, oy = wide ? 0 : NI * ch + 50, mx = 0; exact.concat(analog).forEach(function (v) { mx = Math.max(mx, v); }); mx *= 1.15;
      var ax = axes(svg, c, fs, { L: ox + 40, R: W - 12, T: oy + 14, B: H - 40, x0: -0.5, x1: NO - 0.5, y0: 0, y1: mx,
        xt: exact.map(function (v, k) { return [k, 'I' + (k + 1)]; }), yt: [[0, '0']], xl: 'column current', yl: 'output' });
      var bw = Math.min(26, (ax.X(1) - ax.X(0)) / 3);
      var err = 0;
      for (j = 0; j < NO; j++) {
        el('rect', { x: ax.X(j) - bw - 1, y: ax.Y(exact[j]), width: bw, height: ax.Y(0) - ax.Y(exact[j]), fill: c.accent, 'fill-opacity': 0.75 }, svg);
        el('rect', { x: ax.X(j) + 1, y: ax.Y(analog[j]), width: bw, height: ax.Y(0) - ax.Y(analog[j]), fill: c.warn, 'fill-opacity': 0.75 }, svg);
        err = Math.max(err, Math.abs(analog[j] - exact[j]) / exact[j]);
      }
      out.innerHTML = 'Each column current is the sum of input voltage × conductance down that column: I<sub>j</sub> = Σ V<sub>i</sub> G<sub>ij</sub>. All ' + NI * NO + ' multiplications and their sums happen at once, in one step, where the weights are stored. ' +
        'Largest error against exact arithmetic (blue): <strong>' + (err * 100).toFixed(1) + '%</strong>.' +
        NOTE + 'Weights are stored as one of ' + L + ' conductance levels, then each device varies randomly by about ' + noise + '%. Orange bars: the analogue result. Real arrays also suffer from wire resistance, drift and the cost of converting the currents back to digital numbers.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: learning with imperfect synapses
     ----------------------------------------------------------------------- */
  FIG['fig-mem8-learn'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var PATS = [['plus', '00100001001111100100' + '00100'], ['cross', '10001010100010001010' + '10001'], ['ring', '11111100011000110001' + '11111'], ['T', '11111001000010000100' + '00100']];
    var P = PATS.map(function (p) { return p[1].split('').map(function (ch) { return ch === '1' ? 1 : -1; }); });
    var lv = 3, nl = 3, flip = 0.2, S, hist;
    var row = div('', container); row.style.cssText = ROW_CSS;
    var b1 = btn('Train 1 round', row), b10 = btn('Train 10 rounds', row), bR = btn('Start again', row);
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'mem8-l-l', label: 'Conductance levels per device (log₂)', min: 2, max: 9, step: 1, value: lv, onChange: function (v) { lv = v; reset(); } });
    FIG.slider(ctr, { id: 'mem8-l-n', label: 'Non-linearity of each update', min: 0, max: 5, step: 0.25, value: nl, onChange: function (v) { nl = v; reset(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    var test = (function () { var r = rng8(77), T = []; for (var k = 0; k < 200; k++) { var cl = k % 4; T.push([cl, P[cl].map(function (v) { return r() < flip ? -v : v; })]); } return T; })();
    function softmax(y) { var m = Math.max.apply(null, y), e = y.map(function (v) { return Math.exp(v - m); }), s = e.reduce(function (a, b) { return a + b; }, 0); return e.map(function (v) { return v / s; }); }
    function wOf(k) { return k.ideal ? function (i, j) { return k.w[i][j]; } : function (i, j) { return (k.gp[i][j] - k.gm[i][j]) * 2; }; }
    function acc(k) { var w = wOf(k), ok = 0; test.forEach(function (t) { var y = [0, 0, 0, 0]; for (var j = 0; j < 4; j++) for (var i = 0; i < 25; i++) y[j] += w(i, j) * t[1][i]; if (y.indexOf(Math.max.apply(null, y)) === t[0]) ok++; }); return ok / test.length; }
    function make(ideal) { var k = { ideal: ideal, w: [], gp: [], gm: [] }; for (var i = 0; i < 25; i++) { k.w.push([0, 0, 0, 0]); k.gp.push([0.5, 0.5, 0.5, 0.5]); k.gm.push([0.5, 0.5, 0.5, 0.5]); } return k; }
    function reset() {
      var inp = container.querySelector('#mem8-l-l'); if (inp) inp.parentNode.querySelector('.fig-control-value').textContent = Math.pow(2, lv) + ' levels';
      S = { r: rng8(321), ideal: make(true), dev: make(false), epoch: 0 }; hist = [[0, acc(S.ideal), acc(S.dev)]]; draw();
    }
    function pulse(g, up) {
      var L = Math.pow(2, lv) - 1, sd = 1 / L, b = nl, A = b > 0 ? b / (1 - Math.exp(-b)) : 1;
      var d = up ? sd * A * Math.exp(-b * g) : -sd * A * Math.exp(-b * (1 - g));
      var gn = Math.round((g + d) * L) / L;
      return Math.max(0, Math.min(1, gn));
    }
    function trainEpoch() {
      var eta = 0.05;
      for (var n = 0; n < 40; n++) {
        var cl = Math.floor(S.r() * 4), x = P[cl].map(function (v) { return S.r() < flip ? -v : v; });
        [S.ideal, S.dev].forEach(function (k) {
          var w = wOf(k), y = [0, 0, 0, 0], i, j;
          for (j = 0; j < 4; j++) for (i = 0; i < 25; i++) y[j] += w(i, j) * x[i];
          var p = softmax(y);
          for (j = 0; j < 4; j++) {
            var e = (j === cl ? 1 : 0) - p[j];
            for (i = 0; i < 25; i++) {
              var dw = eta * e * x[i];
              if (k.ideal) { k.w[i][j] += dw; continue; }
              var L = Math.pow(2, lv) - 1;
              var steps = Math.floor(Math.abs(dw) / 2 * L), frac = Math.abs(dw) / 2 * L - steps; if (S.r() < frac) steps++;
              for (var q = 0; q < steps; q++) {
                if (dw > 0) { k.gp[i][j] = pulse(k.gp[i][j], true); k.gm[i][j] = pulse(k.gm[i][j], false); }
                else { k.gp[i][j] = pulse(k.gp[i][j], false); k.gm[i][j] = pulse(k.gm[i][j], true); }
              }
            }
          }
        });
      }
      S.epoch++; hist.push([S.epoch, acc(S.ideal), acc(S.dev)]);
    }
    b1.addEventListener('click', function () { trainEpoch(); draw(); });
    b10.addEventListener('click', function () { for (var k = 0; k < 10; k++) trainEpoch(); draw(); });
    bR.addEventListener('click', reset);
    function draw() {
      var c = C(), w0 = svgWrap.clientWidth || container.clientWidth || 600, wide = w0 >= 560, H = wide ? 240 : 400;
      var A = newSVG(svgWrap, container, H, 'Test accuracy while training with ideal weights and with memory devices'), W = A.W, svg = A.svg, fs = A.fs;
      // patterns
      var pw = wide ? 150 : W, pc = 8;
      PATS.forEach(function (p, k) {
        var bx = wide ? 10 + (k % 2) * 64 : (W - 4 * 60) / 2 + k * 60, by = wide ? 14 + Math.floor(k / 2) * 72 : 10;
        P[k].forEach(function (v, i) { el('rect', { x: bx + (i % 5) * pc, y: by + Math.floor(i / 5) * pc, width: pc - 1, height: pc - 1, fill: v > 0 ? c.ink : c.raised }, svg); });
        txt(svg, bx + 20, by + 52, p[0], { size: fs(9), fill: c.muted });
      });
      if (wide) txt(svg, 70, 170, 'patterns to learn', { size: fs(9), fill: c.muted });
      var ox = wide ? pw + 20 : 0, oy = wide ? 0 : 80, n = Math.max(10, S.epoch);
      var ax = axes(svg, c, fs, { L: ox + 50, R: W - 12, T: oy + 12, B: H - 40, x0: 0, x1: n, y0: 0.2, y1: 1,
        xt: [[0, '0'], [n, String(n)]], yt: [[0.25, '25%'], [0.5, '50%'], [0.75, '75%'], [1, '100%']], xl: 'training rounds', yl: 'test accuracy' });
      poly(svg, hist.map(function (h) { return [h[0], h[1]]; }), ax.X, ax.Y, { stroke: c.accent, 'stroke-width': 2.2 });
      poly(svg, hist.map(function (h) { return [h[0], h[2]]; }), ax.X, ax.Y, { stroke: c.warn, 'stroke-width': 2.2 });
      var last = hist[hist.length - 1];
      out.innerHTML = 'After ' + S.epoch + ' round' + (S.epoch === 1 ? '' : 's') + ' of 40 noisy examples: ideal weights (blue) <strong>' + Math.round(last[1] * 100) + '%</strong>, memory devices (orange) <strong>' + Math.round(last[2] * 100) + '%</strong> on 200 test patterns with ' + Math.round(flip * 100) + '% of pixels flipped. ' +
        (S.epoch >= 10 && last[2] < last[1] - 0.1 ? 'The devices are holding the network back: too few levels, or updates that depend too much on the present state.' : '') +
        NOTE + 'A single layer of 25 inputs and 4 outputs. Each weight is the difference between two device conductances; each update is a number of pulses, and each pulse changes a conductance by a step that shrinks exponentially as the device nears its limit (the non-linearity), and the result lands on one of the allowed levels.</span>';
    }
    reset();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-mem8'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'In MRAM, a bit is stored as…', options: ['Charge on a capacitor', 'Whether two magnetic layers in a tunnel junction are parallel or antiparallel', 'A crystal phase', 'Trapped electrons'], answer: 1, explanation: 'It is read by the resistance, which is higher when the magnets are antiparallel.' },
      { question: 'Spin-transfer torque lets MRAM be written by…', options: ['An external magnetic field', 'A current of spin-polarised electrons through the junction', 'Light', 'Heat alone'], answer: 1, explanation: 'Predicted by Slonczewski and Berger in 1996; it scales down far better than field writing.' },
      { question: 'Why does a more stable MRAM bit need more write current?', options: ['It does not', 'The same energy barrier that keeps it stable must be overcome to switch it', 'Because of refresh', 'Because of tunnelling'], answer: 1, explanation: 'Both the retention time and the critical current grow with the barrier Δ.' },
      { question: 'A phase-change cell is RESET (made amorphous) by…', options: ['A long moderate pulse', 'A short strong pulse that melts it, then rapid cooling', 'Ultraviolet light', 'A magnetic field'], answer: 1, explanation: 'The melt is quenched into a glass before atoms can line up.' },
      { question: 'What is the signature of a memristor?', options: ['A straight-line I–V curve', 'A hysteresis loop in current against voltage that is pinched at the origin', 'Negative resistance', 'Superconductivity'], answer: 1, explanation: 'No voltage, no current; but the path depends on the history of charge.' },
      { question: 'How do most resistive RAM cells switch?', options: ['By melting', 'By forming and breaking a conducting filament of ions or oxygen vacancies', 'By magnetisation', 'By trapping electrons on a floating gate'], answer: 1, explanation: 'Waser and Aono (2007) reviewed the mechanisms.' },
      { question: 'Why did ferroelectric hafnium oxide revive interest in FeFETs?', options: ['It is magnetic', 'It works in films a few nanometres thick and is already used in chip manufacturing', 'It is a superconductor', 'It needs no voltage'], answer: 1, explanation: 'Found in 2011; older ferroelectrics did not scale or fit chip processes.' },
      { question: 'A crossbar array multiplies a vector by a matrix using…', options: ['A clock', 'Ohm’s law at each device and Kirchhoff’s current law down each column', 'Light', 'Software'], answer: 1, explanation: 'Currents add up on each column wire: I = Σ V G.' },
      { question: 'What is the von Neumann bottleneck?', options: ['A slow hard disk', 'The cost in time and energy of moving data between memory and processor', 'A bug in early computers', 'A cooling problem'], answer: 1, explanation: 'Computing in memory tries to avoid it by computing where the data is stored.' },
      { question: 'Why are memristive devices compared to synapses?', options: ['They are made of neurons', 'Their conductance can be adjusted gradually by pulses and is kept without power, like a synaptic weight', 'They fire spikes', 'They are biological'], answer: 1, explanation: 'Some even show timing-dependent changes, like STDP (Part 3).' }
    ]);
  };
})();
