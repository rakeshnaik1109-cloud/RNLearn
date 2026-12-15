/* ==========================================================================
   RNLearn — Flash and Storage (Memory, from Synapse to Silicon, Part 6)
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
  var MEM_PART = 6;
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
    { name: 'Trapping charge', color: '#0e7490' },
    { name: 'Spinning disks', color: '#d97706' },
    { name: 'Scaling flash', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1956', icon: '💽', era: 1, sec: 8, title: 'The first hard disk', text: 'IBM’s RAMAC stores five million characters on fifty spinning disks, each 24 inches across.' },
    { year: '1962', icon: '🧮', era: 2, sec: 7, title: 'LDPC codes', text: 'Robert Gallager invents low-density parity-check codes; half a century later they protect the data in flash drives.' },
    { year: '1967', icon: '🏝️', era: 0, sec: 3, title: 'The floating gate', text: 'Dawon Kahng and Simon Sze propose storing charge on an isolated gate inside a transistor.' },
    { year: '1971', icon: '🔆', era: 0, sec: 3, title: 'The EPROM', text: 'Dov Frohman-Bentchkowsky at Intel makes a floating-gate memory chip erased by ultraviolet light.' },
    { year: '1977', icon: '⬆️', era: 1, sec: 8, title: 'Perpendicular recording', text: 'Shun-ichi Iwasaki proposes magnetising bits perpendicular to the disk surface.' },
    { year: '1984', icon: '⚡', era: 0, sec: 4, title: 'Flash memory', text: 'Fujio Masuoka and colleagues at Toshiba present a memory erased in blocks “in a flash”.' },
    { year: '1987', icon: '🔗', era: 0, sec: 4, title: 'NAND flash', text: 'Masuoka’s group strings cells in series to make flash much denser.' },
    { year: '1995', icon: '🪜', era: 2, sec: 4, title: 'Step-by-step programming', text: 'Incremental step pulse programming writes cells with rising pulses, checking after each one.' },
    { year: '2005', icon: '🧲', era: 1, sec: 8, title: 'Perpendicular disks ship', text: 'Hard disks switch to perpendicular recording, almost thirty years after it was proposed.' },
    { year: '2007', icon: '🏙️', era: 2, sec: 6, title: '3D NAND proposed', text: 'Toshiba describes building strings of flash cells vertically through a stack of layers.' },
    { year: '2013', icon: '🏗️', era: 2, sec: 6, title: '3D NAND in production', text: 'Samsung starts making vertical NAND with 24 layers of cells. Later generations pass 200 layers.' },
    { year: '2016', icon: '📉', era: 2, sec: 7, title: 'Flash in the field', text: 'Six years of data from Google’s data centres show how flash drives actually fail.' }
  ];
  FIG['fig-mem6-timeline'] = function (figEl) {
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

  function rng(seed) { return function () { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }; }
  function gauss(r) { var u = r() || 1e-9, v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

  /* -----------------------------------------------------------------------
     Figure: floating-gate transistor and its threshold shift
     ----------------------------------------------------------------------- */
  FIG['fig-mem6-vt'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var ne = 0, vr = 2.5, Ccg = 0.08e-15, Vt0 = 0.5;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'mem6-v-n', label: 'Electrons on the floating gate', min: 0, max: 2000, step: 20, value: ne, onChange: function (v) { ne = v; draw(); } });
    FIG.slider(ctr, { id: 'mem6-v-r', label: 'Read voltage on the control gate', min: 0, max: 6, step: 0.1, value: vr, unit: 'V', onChange: function (v) { vr = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function Id(vg, vt) { var s = Math.log(1 + Math.exp((vg - vt) / 0.09)); return 2e-12 * s * s * 50 + 1e-13; }
    function draw() {
      var c = C(), wide = (svgWrap.clientWidth || container.clientWidth || 600) >= 560, H = wide ? 260 : 470;
      var A = newSVG(svgWrap, container, H, 'Cross-section of a floating-gate cell and its current-voltage curve'), W = A.W, svg = A.svg, fs = A.fs;
      var dV = ne * 1.602e-19 / Ccg, Vt = Vt0 + dV;
      // cell cross-section
      var pw = wide ? Math.min(250, W * 0.4) : W, ph = wide ? H : 210, cx = pw / 2, x0 = cx - 90, w = 180;
      var lay = [['control gate', '#64748b', 34], ['insulator', c.raised, 14], ['floating gate', '#7c3aed', 30], ['tunnel oxide', c.raised, 10]];
      var y = 16;
      lay.forEach(function (L) {
        el('rect', { x: x0, y: y, width: w, height: L[2], fill: L[1], 'fill-opacity': L[1] === c.raised ? 1 : 0.35, stroke: c.ink2, 'stroke-width': 1 }, svg);
        txt(svg, x0 + w + 6, y + L[2] / 2 + 4, L[0], { anchor: 'start', size: fs(9), fill: c.muted });
        y += L[2];
      });
      var fgY = 16 + 34 + 14, nd = Math.round(ne / 40);
      for (var k = 0; k < nd; k++) el('circle', { cx: x0 + 8 + (k % 17) * 10, cy: fgY + 6 + Math.floor(k / 17) * 8, r: 3, fill: c.ink }, svg);
      el('rect', { x: x0 - 40, y: y, width: w + 80, height: 60, fill: '#2563eb', 'fill-opacity': 0.12, stroke: c.ink2 }, svg);
      txt(svg, x0 - 20, y + 36, 'source', { size: fs(9), fill: c.ink2 }); txt(svg, x0 + w + 20, y + 36, 'drain', { size: fs(9), fill: c.ink2 });
      var on = vr > Vt + 0.05;
      el('line', { x1: x0, y1: y + 4, x2: x0 + w, y2: y + 4, stroke: on ? c.tip : c.faint, 'stroke-width': on ? 5 : 2, 'stroke-dasharray': on ? '' : '4 4' }, svg);
      txt(svg, cx, y + 22, on ? 'channel on: current flows' : 'channel off', { size: fs(9.5), fill: on ? c.tip : c.muted, weight: 600 });
      // I-V
      var ox = wide ? pw + 30 : 0, oy = wide ? 0 : ph + 10;
      var ax = axes(svg, c, fs, { L: ox + 52, R: W - 12, T: oy + 12, B: H - 40, x0: -1, x1: 7, y0: -13, y1: -5,
        xt: [[0, '0'], [2, '2'], [4, '4'], [6, '6 V']], yt: [[-12, '1 pA'], [-9, '1 nA'], [-6, '1 µA']], xl: 'control-gate voltage', yl: 'cell current (log)' });
      var p0 = [], p1 = [];
      for (var vg = -1; vg <= 7; vg += 0.04) { p0.push([vg, Math.max(-13, Math.min(-5, Math.log10(Id(vg, Vt0))))]); p1.push([vg, Math.max(-13, Math.min(-5, Math.log10(Id(vg, Vt))))]); }
      poly(svg, p0, ax.X, ax.Y, { stroke: c.faint, 'stroke-width': 1.6, 'stroke-dasharray': '5 3' });
      poly(svg, p1, ax.X, ax.Y, { stroke: c.key, 'stroke-width': 2.4 });
      el('line', { x1: ax.X(vr), y1: oy + 12, x2: ax.X(vr), y2: H - 40, stroke: c.warn, 'stroke-width': 1.8 }, svg);
      txt(svg, ax.X(vr) + 4, oy + 24, 'read', { anchor: 'start', size: fs(9), fill: c.warn });
      out.innerHTML = '<strong>' + ne.toLocaleString('en-GB') + '</strong> extra electrons (a charge of ' + (ne * 0.1602).toFixed(0) + ' aC) raise the threshold by <strong>' + dV.toFixed(2) + ' V</strong>, to ' + Vt.toFixed(2) + ' V. At a read voltage of ' + vr.toFixed(1) + ' V the cell ' + (on ? '<strong>conducts</strong>, so it reads as <strong>1</strong> (erased).' : '<strong>does not conduct</strong>, so it reads as <strong>0</strong> (programmed).') +
        NOTE + 'ΔV<sub>t</sub> = Q / C, with a control-gate capacitance of 0.08 fF (illustrative). Dashed: the erased cell. The read checks only whether current flows: it never disturbs the stored charge.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: incremental step pulse programming
     ----------------------------------------------------------------------- */
  FIG['fig-mem6-ispp'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var NCELL = 48, step = 0.5, ver = 3, cells, pulse, hist, anim = null, V0 = 15;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'mem6-i-s', label: 'Step between pulses', min: 0.1, max: 1, step: 0.05, value: step, unit: 'V', onChange: function (v) { step = v; reset(); } });
    FIG.slider(ctr, { id: 'mem6-i-v', label: 'Verify level (target threshold)', min: 1, max: 5, step: 0.1, value: ver, unit: 'V', onChange: function (v) { ver = v; reset(); } });
    var row = div('', container); row.style.cssText = ROW_CSS;
    var b1 = btn('One pulse', row), bA = btn('Program to the end', row), bR = btn('Start again', row);
    var out = div('', container); out.style.cssText = READ_CSS;
    function reset() {
      if (anim) { clearInterval(anim); anim = null; }
      var r = rng(99); cells = []; for (var i = 0; i < NCELL; i++) cells.push({ vt: -2 + 0.5 * gauss(r), k: 14 + 0.6 * gauss(r), done: false, n: r });
      pulse = 0; hist = [cells.map(function (c) { return c.vt; })]; draw();
    }
    function one() {
      if (cells.every(function (c) { return c.done; }) || pulse >= 60) { if (anim) { clearInterval(anim); anim = null; } return false; }
      var vp = V0 + pulse * step;
      cells.forEach(function (c) { if (c.done) return; c.vt = Math.max(c.vt, vp - c.k) + 0.04 * gauss(c.n); if (c.vt >= ver) c.done = true; });
      pulse++; hist.push(cells.map(function (c) { return c.vt; })); draw(); return true;
    }
    b1.addEventListener('click', function () { if (anim) { clearInterval(anim); anim = null; } one(); });
    bA.addEventListener('click', function () { if (anim) clearInterval(anim); anim = setInterval(function () { if (!one()) { clearInterval(anim); anim = null; } }, 120); });
    bR.addEventListener('click', reset);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 260, 'Threshold voltages of 48 cells after each programming pulse'), W = A.W, svg = A.svg, fs = A.fs;
      var np = Math.max(12, hist.length + 1);
      var ax = axes(svg, c, fs, { L: 50, R: W - 12, T: 12, B: 210, x0: -0.5, x1: np - 0.5, y0: -4, y1: 7,
        xt: [[0, 'start'], [Math.round((np - 1) / 2), String(Math.round((np - 1) / 2))], [np - 1, String(np - 1)]], yt: [[-2, '−2'], [0, '0'], [ver, ver.toFixed(1) + ' V'], [6, '6']], xl: 'programming pulses so far', yl: 'threshold voltage' });
      el('line', { x1: ax.X(-0.5), y1: ax.Y(ver), x2: ax.X(np - 0.5), y2: ax.Y(ver), stroke: c.tip, 'stroke-width': 1.6 }, svg);
      hist.forEach(function (h, p) { h.forEach(function (v) { el('circle', { cx: ax.X(p) + (Math.random() - 0.5) * 0, cy: ax.Y(Math.max(-4, Math.min(7, v))), r: 2.2, fill: v >= ver ? c.tip : c.key, 'fill-opacity': p === hist.length - 1 ? 0.95 : 0.35 }, svg); }); });
      var vts = cells.map(function (c) { return c.vt; }), done = cells.filter(function (c) { return c.done; }).length;
      var lo = Math.min.apply(null, vts), hi = Math.max.apply(null, vts);
      out.innerHTML = 'Pulse ' + pulse + (pulse ? ' at <strong>' + (V0 + (pulse - 1) * step).toFixed(1) + ' V</strong>' : '') + ': <strong>' + done + '</strong> of ' + NCELL + ' cells have passed verify and are now inhibited. ' +
        (done === NCELL ? 'All done in ' + pulse + ' pulses (about ' + pulse * 25 + ' µs). The programmed thresholds lie between ' + lo.toFixed(2) + ' and ' + hi.toFixed(2) + ' V: a spread of <strong>' + (hi - lo).toFixed(2) + ' V</strong>, set mostly by the step size.' : 'Each cell that has not yet passed gets the next, slightly higher pulse.') +
        NOTE + 'Model: once programming starts, each pulse raises a cell’s threshold to about the pulse voltage minus a constant that varies from cell to cell, so each step adds about one step’s worth. Pulse plus verify ≈ 25 µs (illustrative).</span>';
    }
    reset();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: bits per cell and read errors
     ----------------------------------------------------------------------- */
  function grayStr(i, n) { var g = i ^ (i >> 1), s = ''; for (var k = n - 1; k >= 0; k--) s += (g >> k) & 1; return s; }
  FIG['fig-mem6-levels'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var nb = 3, sig = 0.08, cyc = 0, mon = 0, retune = false;
    var row = div('', container); row.style.cssText = ROW_CSS;
    var NAMES = ['1 bit (SLC)', '2 bits (MLC)', '3 bits (TLC)', '4 bits (QLC)'];
    var bb = NAMES.map(function (nm, k) { var b = btn(nm, row); b.addEventListener('click', function () { nb = k + 1; sync(); }); return b; });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'mem6-l-s', label: 'Spread of each level when fresh', min: 0.04, max: 0.3, step: 0.01, value: sig, unit: 'V', onChange: function (v) { sig = v; draw(); } });
    FIG.slider(ctr, { id: 'mem6-l-c', label: 'Program/erase cycles already done', min: 0, max: 10000, step: 100, value: cyc, onChange: function (v) { cyc = v; draw(); } });
    FIG.slider(ctr, { id: 'mem6-l-m', label: 'Months stored without power', min: 0, max: 36, step: 1, value: mon, onChange: function (v) { mon = v; draw(); } });
    var row2 = div('', container); row2.style.cssText = ROW_CSS;
    var bt = btn('Read references: fixed', row2);
    bt.addEventListener('click', function () { retune = !retune; sync(); });
    var out = div('', container); out.style.cssText = READ_CSS;
    function sync() { bb.forEach(function (b, k) { b.classList.toggle('active', k + 1 === nb); }); bt.classList.toggle('active', retune); bt.textContent = retune ? 'Read references: re-tuned to the drift' : 'Read references: fixed'; draw(); }
    function model() {
      var L = 1 << nb, mu = [], m2 = [], sd = [];
      for (var i = 0; i < L; i++) {
        var m = i === 0 ? -2 : (L === 2 ? 2.5 : 0.5 + (i - 1) * 4.5 / (L - 2));
        mu.push(m);
        var s = i === 0 ? 0.3 : sig * (1 + cyc / 3000);
        sd.push(s);
        m2.push(m - (i === 0 ? 0 : 0.03 * (m + 2) * Math.log(1 + mon) / Math.log(2) * (1 + cyc / 3000)));
      }
      var ref = [];
      for (i = 0; i < L - 1; i++) ref.push(retune ? (m2[i] + m2[i + 1]) / 2 : (mu[i] + mu[i + 1]) / 2);
      var err = 0;
      for (i = 0; i < L; i++) {
        if (i > 0) err += Qf((m2[i] - ref[i - 1]) / sd[i]);
        if (i < L - 1) err += Qf((ref[i] - m2[i]) / sd[i]);
      }
      return { L: L, mu: mu, m2: m2, sd: sd, ref: ref, ber: err / L / nb };
    }
    function draw() {
      var c = C(), M = model(), A = newSVG(svgWrap, container, 250, 'Threshold-voltage distributions of a multi-level flash cell'), W = A.W, svg = A.svg, fs = A.fs;
      var ax = axes(svg, c, fs, { L: 16, R: W - 12, T: 34, B: 200, x0: -3, x1: 5.8, y0: 0, y1: 1.1,
        xt: [[-2, '−2'], [0, '0'], [2, '2'], [4, '4 V']], xl: 'threshold voltage of the cell' });
      var cols = ['#2563eb', '#7c3aed', '#0e7490', '#d97706', '#be123c', '#15803d', '#9333ea', '#0891b2'];
      for (var i = 0; i < M.L; i++) {
        var pts = [], mx = 0;
        for (var x = -3; x <= 5.8; x += 0.02) { var g = Math.exp(-0.5 * Math.pow((x - M.m2[i]) / M.sd[i], 2)); pts.push([x, g]); }
        var scale = Math.min(1, 0.12 / M.sd[i] * (i === 0 ? 3 : 1));
        pts = pts.map(function (p) { return [p[0], p[1] * Math.max(0.25, scale)]; });
        poly(svg, pts, ax.X, ax.Y, { stroke: cols[i % 8], 'stroke-width': 1.8, fill: cols[i % 8], 'fill-opacity': 0.15 });
        if (M.L <= 8 || W > 640) txt(svg, ax.X(M.m2[i]), 26, grayStr(i, nb), { size: fs(M.L > 8 ? 7.5 : 9), fill: c.ink2, font: 'var(--font-mono)' });
      }
      M.ref.forEach(function (r) { el('line', { x1: ax.X(r), y1: 30, x2: ax.X(r), y2: 200, stroke: c.ink2, 'stroke-dasharray': '3 3' }, svg); });
      var ber = M.ber;
      out.innerHTML = nb + ' bit' + (nb > 1 ? 's' : '') + ' per cell needs <strong>' + M.L + ' levels</strong>, ' + (M.L - 1) + ' read reference' + (M.L > 2 ? 's' : '') + ' (dashed). Raw bit error rate: <strong>' + (ber < 1e-15 ? 'below 10⁻¹⁵' : sci(ber, 2)) + '</strong>' + (ber >= 1e-15 ? ', about one bit in ' + oneIn(ber) : '') + '. ' +
        (ber > 1e-2 ? '<strong style="color:var(--callout-warn)">Too many errors for the error-correcting code.</strong>' : ber > 1e-4 ? 'High, but within reach of a strong error-correcting code.' : 'Easily handled by error correction.') +
        NOTE + 'Illustrative model. Labels above the levels are Gray-coded, so a cell misread as its neighbour costs only one bit. Wear widens the levels; storage without power lets charge leak, most from the highest levels.</span>';
    }
    sync();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: 3D NAND stack
     ----------------------------------------------------------------------- */
  FIG['fig-mem6-3d'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var NL = 128, nb = 3;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'mem6-3-n', label: 'Layers of word lines', min: 1, max: 320, step: 1, value: NL, onChange: function (v) { NL = v; draw(); } });
    FIG.slider(ctr, { id: 'mem6-3-b', label: 'Bits per cell', min: 1, max: 4, step: 1, value: nb, onChange: function (v) { nb = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 280, 'Cross-section of a 3D NAND stack'), W = A.W, svg = A.svg, fs = A.fs;
      var top = 14, bot = 240, show = Math.min(NL, 64), lh = (bot - top) / Math.max(show, 8), stackH = lh * show, y0 = bot - stackH;
      var L = 50, R = W - 20;
      el('rect', { x: L - 10, y: bot, width: R - L + 20, height: 16, fill: '#64748b', 'fill-opacity': 0.3 }, svg);
      txt(svg, (L + R) / 2, bot + 12, 'silicon substrate and circuits', { size: fs(8.5), fill: c.ink2 });
      for (var k = 0; k < show; k++) {
        el('rect', { x: L, y: y0 + k * lh, width: R - L, height: Math.max(0.6, lh * 0.55), fill: '#64748b', 'fill-opacity': 0.55 }, svg);
      }
      var decks = NL > 128 ? Math.ceil(NL / 128) : 1;
      var holes = Math.max(3, Math.floor((R - L) / 46)), hw = 18;
      for (var h = 0; h < holes; h++) {
        var hx = L + (h + 0.5) * (R - L) / holes;
        for (var d = 0; d < decks; d++) {
          var dy0 = y0 + stackH * d / decks, dy1 = y0 + stackH * (d + 1) / decks;
          el('path', { d: 'M ' + (hx - hw / 2) + ' ' + dy0 + ' L ' + (hx - hw / 2 + 3) + ' ' + dy1 + ' L ' + (hx + hw / 2 - 3) + ' ' + dy1 + ' L ' + (hx + hw / 2) + ' ' + dy0 + ' Z', fill: c.key, 'fill-opacity': 0.35, stroke: c.key, 'stroke-width': 1 }, svg);
        }
        el('line', { x1: hx, y1: y0, x2: hx, y2: bot, stroke: c.warn, 'stroke-width': 1.5 }, svg);
      }
      if (decks > 1) for (d = 1; d < decks; d++) { var yy = y0 + stackH * d / decks; el('line', { x1: L - 8, y1: yy, x2: R + 8, y2: yy, stroke: c.ink, 'stroke-width': 1.5, 'stroke-dasharray': '6 3' }, svg); }
      txt(svg, L - 6, y0 + 4, NL + ' layers', { anchor: 'end', size: fs(9), fill: c.ink2 });
      if (NL > show) txt(svg, (L + R) / 2, top - 2, '(only 64 of ' + NL + ' layers drawn)', { size: fs(8.5), fill: c.muted });
      var hum = NL * 0.05, ar = hum * 1000 / (decks * 100), dens = NL * nb * 3e7 / 1e9;
      out.innerHTML = 'A stack of <strong>' + NL + '</strong> layers is about <strong>' + hum.toFixed(1) + ' µm</strong> tall. Each channel hole (orange line: the shared channel of one string) must be etched ' + (decks > 1 ? 'in ' + decks + ' separate decks, each' : '') + ' about ' + Math.round(ar) + ' times deeper than it is wide. ' +
        'At ' + nb + ' bit' + (nb > 1 ? 's' : '') + ' per cell the chip holds roughly <strong>' + dens.toFixed(1) + ' gigabits per mm²</strong> of array.' +
        NOTE + 'Illustrative: about 50 nm per layer, holes about 100 nm wide, and some 30 million strings per mm² once the space for contacts and wiring is allowed for. Above about 128 layers, makers etch the holes in two or more decks.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: SSD garbage collection and write amplification
     ----------------------------------------------------------------------- */
  FIG['fig-mem6-ftl'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var NB = 64, PP = 32, op = 0.15, hot = false, S, anim = null;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'mem6-f-o', label: 'Spare capacity (over-provisioning)', min: 5, max: 50, step: 1, value: op * 100, unit: '%', onChange: function (v) { op = v / 100; reset(); } });
    var row = div('', container); row.style.cssText = ROW_CSS;
    var bW = btn('Write 2,000 random pages', row), bRun = btn('Keep writing', row), bH = btn('Workload: uniform', row);
    var out = div('', container); out.style.cssText = READ_CSS;
    bH.addEventListener('click', function () { hot = !hot; bH.textContent = hot ? 'Workload: 80% of writes to 20% of data' : 'Workload: uniform'; bH.classList.toggle('active', hot); reset(); });
    function reset() {
      if (anim) { clearInterval(anim); anim = null; bRun.textContent = 'Keep writing'; }
      var nlog = Math.floor(NB * PP * (1 - op));
      S = { r: rng(5), nlog: nlog, map: new Int32Array(nlog).fill(-1), owner: new Int32Array(NB * PP).fill(-1), valid: new Int32Array(NB), used: new Int32Array(NB), erases: new Int32Array(NB), free: [], act: 0, host: 0, gc: 0, host0: 0, gc0: 0 };
      for (var b = 1; b < NB; b++) S.free.push(b);
      for (var l = 0; l < nlog; l++) write(l, true);
      S.host = 0; S.gc = 0; draw();
    }
    function place(l) {
      if (S.used[S.act] >= PP) { S.act = S.free.shift(); }
      var p = S.act * PP + S.used[S.act]; S.used[S.act]++;
      S.owner[p] = l; S.map[l] = p; S.valid[S.act]++;
    }
    function gc() {
      var best = -1, bv = 1e9;
      for (var b = 0; b < NB; b++) { if (b === S.act || S.free.indexOf(b) >= 0 || S.used[b] < PP) continue; if (S.valid[b] < bv) { bv = S.valid[b]; best = b; } }
      if (best < 0) return;
      for (var k = 0; k < PP; k++) { var p = best * PP + k, l = S.owner[p]; if (l >= 0 && S.map[l] === p) { S.owner[p] = -1; S.valid[best]--; place(l); S.gc++; } }
      S.used[best] = 0; S.valid[best] = 0; S.erases[best]++; for (k = 0; k < PP; k++) S.owner[best * PP + k] = -1; S.free.push(best);
    }
    function write(l, init) {
      var old = S.map[l];
      if (old >= 0) { S.owner[old] = -1; S.valid[Math.floor(old / PP)]--; }
      while (S.free.length < 2) gc();
      place(l); if (!init) S.host++;
    }
    function pick() { var r = S.r(); if (hot) { return r < 0.8 ? Math.floor(S.r() * S.nlog * 0.2) : Math.floor(S.nlog * 0.2 + S.r() * S.nlog * 0.8); } return Math.floor(r * S.nlog); }
    function burst(n) { S.host0 = S.host; S.gc0 = S.gc; for (var i = 0; i < n; i++) write(pick(), false); draw(); }
    bW.addEventListener('click', function () { burst(2000); });
    bRun.addEventListener('click', function () {
      if (anim) { clearInterval(anim); anim = null; bRun.textContent = 'Keep writing'; return; }
      bRun.textContent = 'Stop'; anim = setInterval(function () { burst(1000); if (S.host > 200000) { clearInterval(anim); anim = null; bRun.textContent = 'Keep writing'; } }, 60);
    });
    function draw() {
      var c = C(), w0 = svgWrap.clientWidth || container.clientWidth || 600, cols = w0 >= 560 ? 16 : 8, bw = Math.min(40, (w0 - 20) / cols - 4), rowsB = NB / cols, bh = PP / 2 * 2 + 4;
      var H = rowsB * (bh + 6) + 24, A = newSVG(svgWrap, container, H, 'Blocks of a small simulated solid-state drive'), W = A.W, svg = A.svg, fs = A.fs;
      var ox = (W - cols * (bw + 4)) / 2;
      for (var b = 0; b < NB; b++) {
        var bx = ox + (b % cols) * (bw + 4), by = 4 + Math.floor(b / cols) * (bh + 6);
        el('rect', { x: bx, y: by, width: bw, height: bh, fill: c.surface, stroke: b === S.act ? c.warn : c.border, 'stroke-width': b === S.act ? 2 : 1 }, svg);
        for (var k = 0; k < PP; k++) {
          var p = b * PP + k, st = k >= S.used[b] ? 0 : (S.owner[p] >= 0 && S.map[S.owner[p]] === p ? 2 : 1);
          if (st === 0) continue;
          el('rect', { x: bx + 2 + (k % 2) * (bw - 4) / 2, y: by + 2 + Math.floor(k / 2) * 2, width: (bw - 4) / 2 - 0.5, height: 1.6, fill: st === 2 ? c.accent : c.faint }, svg);
        }
      }
      txt(svg, W / 2, H - 6, 'blue: valid page · grey: stale page · empty: erased · orange outline: block being written', { size: fs(8.5), fill: c.muted });
      var dh = S.host - S.host0, dg = S.gc - S.gc0, wa = S.host ? (S.host + S.gc) / S.host : 1, wr = dh ? (dh + dg) / dh : null;
      var e = Array.prototype.slice.call(S.erases), emax = Math.max.apply(null, e), emin = Math.min.apply(null, e);
      out.innerHTML = 'Host writes so far: <strong>' + S.host.toLocaleString('en-GB') + '</strong> pages; extra copies made by garbage collection: <strong>' + S.gc.toLocaleString('en-GB') + '</strong>. Write amplification <strong>' + wa.toFixed(2) + '</strong>' + (wr ? ' (last burst ' + wr.toFixed(2) + ')' : '') + '. ' +
        'Block erase counts range from ' + emin + ' to ' + emax + '.' +
        NOTE + 'A toy drive: 64 blocks of 32 pages, ' + Math.round(op * 100) + '% of them hidden from the user as spare. Garbage collection always picks the block with the fewest valid pages (greedy). Write amplification is the total pages written to flash divided by the pages the user wrote.</span>';
    }
    reset();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: hard-disk access time
     ----------------------------------------------------------------------- */
  FIG['fig-mem6-disk'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var rpm = 7200, seekMs = 8.5, ang = 0, arm = 0.5, target = null, phase = 'idle', tSim = 0, last = null, raf = null, res = null, SLOW = 60, seed = rng(3);
    var row = div('', container); row.style.cssText = ROW_CSS;
    var R = [5400, 7200, 15000].map(function (v) { var b = btn(v.toLocaleString('en-GB') + ' rpm', row); b.addEventListener('click', function () { rpm = v; seekMs = v === 15000 ? 3.5 : v === 7200 ? 8.5 : 12; sync(); }); b._v = v; return b; });
    var svgWrap = div('', container);
    var row2 = div('', container); row2.style.cssText = ROW_CSS;
    var bGo = btn('Read a random sector (slow motion)', row2);
    var out = div('', container); out.style.cssText = READ_CSS;
    function sync() { R.forEach(function (b) { b.classList.toggle('active', b._v === rpm); }); draw(); }
    bGo.addEventListener('click', function () {
      target = { r: 0.3 + 0.65 * seed(), a: seed() * 2 * Math.PI }; phase = 'seek'; tSim = 0; res = null;
      var dist = Math.abs(target.r - arm) / 0.65; target.seek = seekMs * (0.3 + 1.4 * Math.sqrt(dist)) ; target.arm0 = arm;
      last = null; if (!raf) raf = requestAnimationFrame(tick);
    });
    function tick(ts) {
      raf = null; if (last === null) last = ts; var dt = Math.min(50, ts - last) / SLOW; last = ts;
      var TWO = 2 * Math.PI, prev = target ? ((ang + target.a) % TWO + TWO) % TWO : 0;
      tSim += dt; ang = (ang + dt / (60000 / rpm) * TWO) % TWO;
      if (phase === 'seek') {
        var f = Math.min(1, tSim / target.seek); arm = target.arm0 + (target.r - target.arm0) * (0.5 - 0.5 * Math.cos(Math.PI * f));
        if (f >= 1) { phase = 'rot'; target.tSeek = tSim; }
      } else if (phase === 'rot') {
        var cur = ((ang + target.a) % TWO + TWO) % TWO;
        if (cur < prev) { ang = (TWO - target.a % TWO) % TWO; phase = 'done'; res = { seek: target.tSeek, rot: tSim - target.tSeek }; }
      }
      draw();
      if (phase === 'seek' || phase === 'rot') raf = requestAnimationFrame(tick);
    }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 260, 'Top view of a hard-disk platter and head'), W = A.W, svg = A.svg, fs = A.fs;
      var cx = Math.min(W / 2, 150), cy = 130, Rr = 115;
      el('circle', { cx: cx, cy: cy, r: Rr, fill: '#94a3b8', 'fill-opacity': 0.25, stroke: c.ink2 }, svg);
      el('circle', { cx: cx, cy: cy, r: 18, fill: c.raised, stroke: c.ink2 }, svg);
      for (var k = 0; k < 12; k++) { var a = ang + k * Math.PI / 6; el('line', { x1: cx + 20 * Math.cos(a), y1: cy + 20 * Math.sin(a), x2: cx + Rr * Math.cos(a), y2: cy + Rr * Math.sin(a), stroke: c.border, 'stroke-width': 0.8 }, svg); }
      if (target) {
        // sector rotates with the platter: draw at angle (target.a measured relative to platter)
        var sa = ang + target.a;
        el('circle', { cx: cx + target.r * Rr * Math.cos(sa), cy: cy + target.r * Rr * Math.sin(sa), r: 6, fill: phase === 'done' ? c.tip : c.warn }, svg);
        el('circle', { cx: cx, cy: cy, r: target.r * Rr, fill: 'none', stroke: c.warn, 'stroke-dasharray': '3 4', 'stroke-opacity': 0.6 }, svg);
      }
      // arm pivots at right; head reaches radius arm*R along angle 0 (to the right of centre)
      var hx = cx + arm * Rr, hy = cy, px = cx + Rr + 30, py = cy + 95;
      el('line', { x1: px, y1: py, x2: hx, y2: hy, stroke: c.ink, 'stroke-width': 5, 'stroke-linecap': 'round' }, svg);
      el('circle', { cx: px, cy: py, r: 8, fill: c.ink2 }, svg);
      el('rect', { x: hx - 5, y: hy - 4, width: 10, height: 8, fill: c.accent }, svg);
      var rotMs = 30000 / rpm, tx = Math.min(W - 10, cx * 2 + 40);
      if (W > 420) {
        var lines = ['One turn: ' + (60000 / rpm).toFixed(1) + ' ms', 'Average wait for the sector: ' + rotMs.toFixed(1) + ' ms', 'Average seek: ' + seekMs + ' ms', 'Random reads per second ≈ ' + Math.round(1000 / (rotMs + seekMs + 0.1))];
        lines.forEach(function (s, i) { txt(svg, cx * 2 + 30, 60 + i * 24, s, { anchor: 'start', size: fs(12), fill: c.ink2 }); });
      }
      var avg = rotMs + seekMs;
      out.innerHTML = (res ? 'That read took <strong>' + (res.seek + res.rot).toFixed(1) + ' ms</strong>: ' + res.seek.toFixed(1) + ' ms moving the head and ' + res.rot.toFixed(1) + ' ms waiting for the sector to come round. ' : phase === 'seek' ? 'Moving the head to the right track… ' : phase === 'rot' ? 'On track; waiting for the sector to come round… ' : '') +
        'At ' + rpm.toLocaleString('en-GB') + ' rpm an average random read takes about <strong>' + avg.toFixed(1) + ' ms</strong>, so the disk manages roughly <strong>' + Math.round(1000 / avg) + '</strong> random reads a second. A flash drive answers a random read in well under a millisecond and can handle hundreds of thousands per second.' +
        NOTE + 'The animation runs ' + SLOW + ' times slower than real time. Seek times are typical values for each class of drive.</span>';
    }
    sync();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-mem6'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'How does a flash cell store a bit?', options: ['As a magnetised region', 'As electrons trapped on an isolated gate or in an insulator, shifting the transistor’s threshold', 'As charge on a leaky capacitor', 'As a crystal phase'], answer: 1, explanation: 'Kahng and Sze proposed the floating gate in 1967.' },
      { question: 'How is a flash cell read?', options: ['By measuring its magnetism', 'By applying a read voltage to the control gate and checking whether current flows', 'By draining its charge', 'By heating it'], answer: 1, explanation: 'A programmed cell has a higher threshold and stays off at the read voltage.' },
      { question: 'Why is it called “flash” memory?', options: ['It uses light', 'Large blocks of cells are erased at once, “in a flash”', 'It is very fast to write', 'It was invented at Flash Inc.'], answer: 1, explanation: 'Masuoka’s colleague suggested the name.' },
      { question: 'What does incremental step pulse programming achieve?', options: ['Faster erase', 'Tight, well-controlled threshold distributions, by giving cells rising pulses and checking after each', 'Lower capacity', 'Magnetic storage'], answer: 1, explanation: 'Cells that reach the target are inhibited; the final spread is about one step.' },
      { question: 'A QLC cell stores 4 bits. How many threshold levels must it distinguish?', options: ['4', '8', '16', '32'], answer: 2, explanation: '2⁴ = 16 levels in the same voltage window, so the margins are much smaller.' },
      { question: 'Why does flash wear out?', options: ['The magnets weaken', 'Each program/erase cycle forces charge through the tunnel oxide and damages it a little', 'The capacitors dry out', 'It does not wear out'], answer: 1, explanation: 'Damaged oxide traps charge and leaks, widening the threshold distributions.' },
      { question: 'What is write amplification in an SSD?', options: ['Amplifying the signal on a bit line', 'Writing more data to flash than the user asked for, because garbage collection must copy valid pages', 'A faster write mode', 'Compression'], answer: 1, explanation: 'Spare capacity reduces it, because victim blocks then hold fewer valid pages.' },
      { question: 'What is the main advantage of 3D NAND?', options: ['It needs no error correction', 'Density grows by adding layers instead of shrinking each cell', 'It is magnetic', 'It is volatile'], answer: 1, explanation: 'Cells can stay relatively large and reliable while the layer count rises past 200.' },
      { question: 'Most of the time for a random read from a hard disk is spent…', options: ['Transferring data', 'Moving the head and waiting for the platter to turn', 'Error correction', 'Encrypting'], answer: 1, explanation: 'Several milliseconds each: about a hundred random reads per second.' },
      { question: 'Perpendicular recording made hard disks denser by…', options: ['Spinning faster', 'Magnetising bits up or down through the medium, allowing smaller stable grains and stronger write fields', 'Using flash', 'Adding more platters'], answer: 1, explanation: 'Proposed by Iwasaki in 1977; in drives from 2005.' }
    ]);
  };
})();
