/* ==========================================================================
   RNLearn — DRAM and SRAM, Inside the Cell (Memory, from Synapse to Silicon, Part 5)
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
  var MEM_PART = 5;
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
    { name: 'Inventing the cells', color: '#0e7490' },
    { name: 'Faster interfaces', color: '#d97706' },
    { name: 'Reliability and security', color: '#be123c' }
  ];
  var EVENTS = [
    { year: '1966', icon: '💡', era: 0, sec: 4, title: 'One transistor, one capacitor', text: 'Robert Dennard at IBM conceives a memory cell made of a single transistor and a capacitor; his patent is issued in 1968.' },
    { year: '1970', icon: '🧩', era: 0, sec: 4, title: 'The Intel 1103', text: 'The first commercially successful DRAM chip holds 1,024 bits in three-transistor cells. Within a few years it has displaced magnetic cores.' },
    { year: '1973', icon: '📮', era: 1, sec: 7, title: 'Shared address pins', text: 'Mostek’s 4-kilobit MK4096 sends the row address and then the column address over the same pins, the scheme DRAM still uses.' },
    { year: '1987', icon: '🦋', era: 0, sec: 3, title: 'Static noise margin', text: 'Evert Seevinck and colleagues show how to read an SRAM cell’s stability from its butterfly curve.' },
    { year: '1993', icon: '⏱️', era: 1, sec: 7, title: 'Synchronous DRAM', text: 'JEDEC standardises SDRAM, which moves data in step with a clock; double data rate (DDR) follows around 2000.' },
    { year: '1995', icon: '🧱', era: 1, sec: 7, title: 'The memory wall', text: 'William Wulf and Sally McKee warn that processors will soon spend most of their time waiting for memory.' },
    { year: '2008', icon: '🧊', era: 2, sec: 5, title: 'Cold boot attacks', text: 'Researchers chill memory chips, move them to another computer and read out encryption keys that should have vanished.' },
    { year: '2009', icon: '📊', era: 2, sec: 6, title: 'DRAM errors in the wild', text: 'A study of Google’s servers finds memory errors far more common than laboratory tests had suggested.' },
    { year: '2013', icon: '🏢', era: 1, sec: 8, title: 'High Bandwidth Memory', text: 'JEDEC publishes the HBM standard: stacks of DRAM dies joined by through-silicon vias, with a 1,024-bit interface.' },
    { year: '2014', icon: '🔨', era: 2, sec: 6, title: 'Row hammer', text: 'Yoongu Kim, Onur Mutlu and colleagues show that repeatedly opening one DRAM row flips bits in its neighbours.' },
    { year: '2015', icon: '🔓', era: 2, sec: 6, title: 'Hammering for privileges', text: 'Google’s Project Zero uses row hammer to gain kernel privileges on Linux machines.' },
    { year: '2020', icon: '🛡️', era: 2, sec: 6, title: 'Defences defeated', text: 'TRRespass shows that hammering many rows at once evades the protection built into DDR4 chips. DDR5 is standardised the same year.' }
  ];
  FIG['fig-mem5-timeline'] = function (figEl) {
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
     Figure: SRAM butterfly curve and static noise margin
     ----------------------------------------------------------------------- */
  function invOut(x, V, Vm, G, lo) { return lo + (V - lo) * 0.5 * (1 - Math.tanh(G * (x - Vm) / V)); }
  function bisect(f, a, b) { var fa = f(a); for (var i = 0; i < 60; i++) { var m = 0.5 * (a + b), fm = f(m); if ((fm > 0) === (fa > 0)) { a = m; fa = fm; } else b = m; } return 0.5 * (a + b); }
  FIG['fig-mem5-sram'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var V = 1.0, mis = 0, cr = 2, mode = 'hold';
    var row = div('', container); row.style.cssText = ROW_CSS;
    var bH = btn('Holding (word line off)', row), bR = btn('Being read (word line on)', row);
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'mem5-s-v', label: 'Supply voltage', min: 0.4, max: 1.2, step: 0.05, value: V, unit: 'V', onChange: function (v) { V = v; draw(); } });
    FIG.slider(ctr, { id: 'mem5-s-m', label: 'Mismatch between the two inverters', min: 0, max: 200, step: 5, value: mis, unit: 'mV', onChange: function (v) { mis = v; draw(); } });
    FIG.slider(ctr, { id: 'mem5-s-r', label: 'Cell ratio (pull-down strength ÷ access strength)', min: 1, max: 3, step: 0.1, value: cr, onChange: function (v) { cr = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function setMode(m) { mode = m; bH.classList.toggle('active', m === 'hold'); bR.classList.toggle('active', m === 'read'); draw(); }
    bH.addEventListener('click', function () { setMode('hold'); });
    bR.addEventListener('click', function () { setMode('read'); });
    function lobes() {
      var G = 16 * (1 - Math.exp(-(V - 0.25) / 0.25)), lo = mode === 'read' ? V * 0.6 / (cr + 1) : 0;
      var mA = V / 2 + mis / 2000, mB = V / 2 - mis / 2000;
      var fA = function (x) { return invOut(x, V, mA, G, lo); }, fB = function (y) { return invOut(y, V, mB, G, lo); };
      function best(sign) {
        var bestD = 0, bestC = null, xa = 0, xb = 0;
        for (var k = 1; k < 200; k++) {
          var cc = sign * V * k / 200;
          var a = bisect(function (x) { return fA(x) - x - cc; }, -1, 2);
          var b = bisect(function (x) { return x - fB(x + cc); }, -1, 2);
          var d = sign * (a - b);
          if (d > bestD) { bestD = d; bestC = cc; xa = a; xb = b; }
        }
        return { d: bestD, c: bestC, xa: xa, xb: xb };
      }
      return { fA: fA, fB: fB, up: best(1), dn: best(-1), lo: lo };
    }
    function draw() {
      var c = C(), L = lobes();
      var w0 = svgWrap.clientWidth || container.clientWidth || 600, side = Math.min(300, w0 - 70), H = side + 56;
      var A = newSVG(svgWrap, container, H, 'Butterfly plot of an SRAM cell'), W = A.W, svg = A.svg, fs = A.fs;
      var L0 = Math.round((W - side) / 2) + 14;
      var ax = axes(svg, c, fs, { L: L0, R: L0 + side, T: 10, B: 10 + side, x0: 0, x1: V, y0: 0, y1: V,
        xt: [[0, '0'], [V / 2, (V / 2).toFixed(2)], [V, V.toFixed(2) + ' V']], yt: [[V / 2, (V / 2).toFixed(2)], [V, V.toFixed(2)]], xl: 'voltage on node Q', yl: 'voltage on node Q̄' });
      var pa = [], pb = [];
      for (var i = 0; i <= 160; i++) { var s = V * i / 160; pa.push([s, L.fA(s)]); pb.push([L.fB(s), s]); }
      [L.up, L.dn].forEach(function (b) {
        if (b.d <= 0) return;
        var x0 = Math.min(b.xa, b.xb), x1 = Math.max(b.xa, b.xb), y0 = Math.min(b.xa, b.xb) + b.c, y1 = Math.max(b.xa, b.xb) + b.c;
        el('rect', { x: ax.X(x0), y: ax.Y(y1), width: ax.X(x1) - ax.X(x0), height: ax.Y(y0) - ax.Y(y1), fill: c.tip, 'fill-opacity': 0.18, stroke: c.tip, 'stroke-width': 1.5 }, svg);
      });
      poly(svg, pa, ax.X, ax.Y, { stroke: c.accent, 'stroke-width': 2.4 });
      poly(svg, pb, ax.X, ax.Y, { stroke: c.warn, 'stroke-width': 2.4 });
      var snmU = L.up.d * 1000, snmD = L.dn.d * 1000, snm = Math.min(snmU, snmD);
      var verdict = snm <= 1 ? '<strong style="color:var(--callout-warn)">The cell has lost one of its stable states.</strong> ' + (mode === 'read' ? 'Opening the word line would flip the stored bit: a read upset.' : 'It can no longer hold a bit at all.') :
        snm < 60 ? 'The cell works, but a small disturbance could flip it.' : 'Comfortably stable.';
      out.innerHTML = 'Static noise margin: upper lobe <strong>' + Math.round(snmU) + ' mV</strong>, lower lobe <strong>' + Math.round(snmD) + ' mV</strong>. The cell’s margin is the smaller, <strong>' + Math.round(Math.max(0, snm)) + ' mV</strong> (' + Math.round(Math.max(0, snm) / (V * 10)) + '% of the supply). ' + verdict +
        NOTE + 'Blue: node Q̄ as a function of Q (inverter 1). Orange: Q as a function of Q̄ (inverter 2), drawn mirrored. Where they cross are the two stable states and the unstable middle. The green squares are the largest that fit in each eye. ' + (mode === 'read' ? 'Reading: the access transistor lifts the low node to about ' + Math.round(L.lo * 1000) + ' mV, shrinking the eyes.' : '') + ' A simplified inverter model.</span>';
    }
    setMode('hold');
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: DRAM read — charge sharing and the sense amplifier
     ----------------------------------------------------------------------- */
  FIG['fig-mem5-share'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var VDD = 1.1, Vp = 0.55, Cs = 15, Cb = 90, left = 100, off = 20, bit = 1;
    var row = div('', container); row.style.cssText = ROW_CSS;
    var b1 = btn('Cell stores 1', row), b0 = btn('Cell stores 0', row);
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'mem5-c-cs', label: 'Cell capacitance', min: 4, max: 40, step: 1, value: Cs, unit: 'fF', onChange: function (v) { Cs = v; draw(); } });
    FIG.slider(ctr, { id: 'mem5-c-cb', label: 'Bit-line capacitance', min: 20, max: 250, step: 5, value: Cb, unit: 'fF', onChange: function (v) { Cb = v; draw(); } });
    FIG.slider(ctr, { id: 'mem5-c-l', label: 'Charge left in a stored 1 (leakage)', min: 0, max: 100, step: 1, value: left, unit: '%', onChange: function (v) { left = v; draw(); } });
    FIG.slider(ctr, { id: 'mem5-c-o', label: 'Sense-amplifier offset', min: 0, max: 80, step: 1, value: off, unit: 'mV', onChange: function (v) { off = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function setBit(b) { bit = b; b1.classList.toggle('active', b === 1); b0.classList.toggle('active', b === 0); draw(); }
    b1.addEventListener('click', function () { setBit(1); });
    b0.addEventListener('click', function () { setBit(0); });
    function draw() {
      var c = C(), wide = (svgWrap.clientWidth || container.clientWidth || 600) >= 560, H = wide ? 270 : 420;
      var A = newSVG(svgWrap, container, H, 'Bucket picture and voltage waveforms of a DRAM read'), W = A.W, svg = A.svg, fs = A.fs;
      var Vs = bit ? VDD * left / 100 : 0, Vsh = (Cs * Vs + Cb * Vp) / (Cs + Cb), dV = Vsh - Vp;
      var sgn = dV >= 0 ? 1 : -1, deff = dV - sgn * off / 1000, readBit = deff > 0 ? 1 : 0;
      if (Math.abs(dV) < 1e-6) { deff = -off / 1000 || -1e-4; readBit = 0; }
      var tA = 1.2, tSense = 12, tOff = 26;
      // buckets
      var bw = wide ? 190 : W, bh = wide ? H - 20 : 140, ox = 0, oy = 6;
      var tot = Cs + Cb, avail = bw - 40, wS = Math.max(8, avail * Cs / tot), wB = Math.max(8, avail * Cb / tot), hb = bh - 50, base = oy + hb + 10;
      function bucket(x, w, lvl, before, label) {
        el('rect', { x: x, y: base - hb, width: w, height: hb, fill: 'none', stroke: c.ink2, 'stroke-width': 1.5 }, svg);
        el('rect', { x: x + 1, y: base - hb * lvl / VDD, width: w - 2, height: hb * lvl / VDD, fill: '#2563eb', 'fill-opacity': 0.35 }, svg);
        el('line', { x1: x, y1: base - hb * before / VDD, x2: x + w, y2: base - hb * before / VDD, stroke: c.ink, 'stroke-dasharray': '3 3' }, svg);
        txt(svg, x + w / 2, base + 16, label, { size: fs(9.5), fill: c.ink2 });
      }
      bucket(ox + 12, wS, Vsh, Vs, 'cell');
      bucket(ox + 28 + wS, wB, Vsh, Vp, 'bit line');
      el('line', { x1: ox + 12 + wS, y1: base - 4, x2: ox + 28 + wS, y2: base - 4, stroke: c.ink2, 'stroke-width': 3 }, svg);
      txt(svg, ox + bw / 2, base + 32, 'dashed: before, blue: after sharing', { size: fs(9), fill: c.muted });
      // waveforms
      var px = wide ? bw + 20 : 0, py = wide ? 0 : bh + 20, ph = H - py;
      var ax = axes(svg, c, fs, { L: px + 46, R: W - 10, T: py + 18, B: py + ph - 40, x0: 0, x1: 30, y0: -0.05, y1: VDD + 0.05,
        xt: [[0, '0'], [5, '5'], [12, '12'], [26, '26'], [30, '30 ns']], yt: [[0, '0'], [Vp, Vp.toFixed(2)], [VDD, VDD.toFixed(1) + ' V']], xl: 'time (ns)', yl: 'voltage' });
      var bl = [], blb = [], cell = [], tFull = null;
      for (var t = 0; t <= 30; t += 0.1) {
        var a, b, cv;
        if (t < 5) { a = Vp; b = Vp; cv = Vs; }
        else {
          var sh = Vp + dV * (1 - Math.exp(-(t - 5) / 0.8)), cs0 = Vsh + (Vs - Vsh) * Math.exp(-(t - 5) / 0.8);
          if (t < tSense) { a = sh; b = Vp; cv = cs0; }
          else {
            var D = dV + deff * (Math.exp((t - tSense) / tA) - 1), mid = (Vsh + Vp) / 2;
            a = Math.max(0, Math.min(VDD, mid + D / 2)); b = Math.max(0, Math.min(VDD, mid - D / 2));
            if (Math.abs(D) > VDD) { D = D > 0 ? VDD : -VDD; a = D > 0 ? VDD : 0; b = VDD - a; }
            if (tFull === null && (a >= VDD - 0.01 || a <= 0.01)) tFull = t;
            cv = t < tOff ? a : cell[cell.length - 1][1];
          }
        }
        bl.push([t, a]); blb.push([t, b]); cell.push([t, cv]);
      }
      [[5, 'word line on'], [tSense, 'sense'], [tOff, 'word line off']].forEach(function (m) {
        el('line', { x1: ax.X(m[0]), y1: py + 14, x2: ax.X(m[0]), y2: py + ph - 40, stroke: c.faint, 'stroke-dasharray': '2 3' }, svg);
        txt(svg, ax.X(m[0]) + 3, py + 12, m[1], { anchor: m[0] > 20 ? 'end' : 'start', size: fs(8.5), fill: c.muted });
      });
      poly(svg, cell, ax.X, ax.Y, { stroke: c.tip, 'stroke-width': 2, 'stroke-dasharray': '5 3' });
      poly(svg, blb, ax.X, ax.Y, { stroke: c.warn, 'stroke-width': 2 });
      poly(svg, bl, ax.X, ax.Y, { stroke: c.accent, 'stroke-width': 2.4 });
      var ok = readBit === bit;
      out.innerHTML = 'Charge sharing moves the bit line by <strong>' + (dV >= 0 ? '+' : '−') + Math.abs(dV * 1000).toFixed(0) + ' mV</strong> (cell ' + Cs + ' fF against bit line ' + Cb + ' fF, a ratio of 1 : ' + (Cb / Cs).toFixed(1) + '). ' +
        (ok ? 'The sense amplifier reads <strong>' + readBit + '</strong>, correctly' + (tFull ? ', reaching full swing ' + (tFull - tSense).toFixed(1) + ' ns after it is switched on' : '') + ', and the cell is restored.' :
          '<strong style="color:var(--callout-warn)">The signal is smaller than the amplifier’s offset, so it reads ' + readBit + ': wrong.</strong> Worse, it then writes the wrong value back into the cell.') +
        NOTE + 'Blue: the bit line (BL). Orange: the reference bit line (BL̄), held at ' + Vp.toFixed(2) + ' V. Green dashed: the cell. The offset is assumed to work against the signal (the worst case).</span>';
    }
    setBit(1);
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: retention-time distribution and refresh
     ----------------------------------------------------------------------- */
  function PhiN(z) { return Qf(-z); }
  FIG['fig-mem5-ret'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var T = 85, lr = Math.log10(0.064), NC = 8 * Math.pow(2, 30);
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'mem5-r-t', label: 'Chip temperature', min: 25, max: 105, step: 1, value: T, unit: '°C', onChange: function (v) { T = v; draw(); } });
    FIG.slider(ctr, { id: 'mem5-r-i', label: 'Refresh interval (log scale)', min: -2, max: 1, step: 0.01, value: lr, onChange: function (v) { lr = v; draw(); } });
    var row = div('', container); row.style.cssText = ROW_CSS;
    [['32 ms', 0.032], ['64 ms (standard)', 0.064], ['256 ms', 0.256], ['1 s', 1]].forEach(function (p) {
      btn(p[0], row).addEventListener('click', function () { lr = Math.log10(p[1]); var inp = container.querySelector('#mem5-r-i'); if (inp) { inp.value = lr; inp.dispatchEvent(new Event('input')); } draw(); });
    });
    var out = div('', container); out.style.cssText = READ_CSS;
    var M = [1 - 1e-5, Math.log10(2), 0.18], Tl = [1e-5, 0, 0.33];
    function cdf(lt) { var s = (85 - T) / 10 * Math.log10(2); return M[0] * PhiN((lt - s - M[1]) / M[2]) + Tl[0] * PhiN((lt - s - Tl[1]) / Tl[2]); }
    function fmtT(s) { return s < 1 ? Math.round(s * 1000) + ' ms' : s < 120 ? s.toPrecision(2) + ' s' : (s / 60).toPrecision(2) + ' min'; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 270, 'Histogram of DRAM cell retention times'), W = A.W, svg = A.svg, fs = A.fs;
      var ax = axes(svg, c, fs, { L: 58, R: W - 12, T: 12, B: 220, x0: -2.5, x1: 4, y0: 0, y1: 10,
        xt: [[-2, '10 ms'], [-1, '0.1 s'], [0, '1 s'], [1, '10 s'], [2, '100 s'], [3, '17 min'], [4, '3 h']],
        yt: [[0, '1'], [3, '10³'], [6, '10⁶'], [9, '10⁹']], xl: 'how long a cell holds its bit (log scale)', yl: 'number of cells' });
      var interval = Math.pow(10, lr);
      var inp = container.querySelector('#mem5-r-i'); if (inp) { var vd = inp.parentNode.querySelector('.fig-control-value'); if (vd) vd.textContent = fmtT(interval); }
      for (var x = -2.5; x < 4; x += 0.1) {
        var n = NC * (cdf(x + 0.1) - cdf(x)); if (n < 1) continue;
        var y = Math.log10(n), bad = x + 0.05 < lr;
        el('rect', { x: ax.X(x) + 0.5, y: ax.Y(y), width: Math.max(1, ax.X(x + 0.1) - ax.X(x) - 1), height: ax.Y(0) - ax.Y(y), fill: bad ? c.warn : c.accent, 'fill-opacity': bad ? 0.9 : 0.6 }, svg);
      }
      el('line', { x1: ax.X(lr), y1: 12, x2: ax.X(lr), y2: 220, stroke: c.warn, 'stroke-width': 2 }, svg);
      txt(svg, ax.X(lr) + 4, 26, 'refresh every ' + fmtT(interval), { anchor: 'start', size: fs(9.5), fill: c.warn });
      var fails = NC * cdf(lr), med = Math.pow(10, M[1] + (T - 85) / 10 * -Math.log10(2));
      var ovh = 350e-9 / (interval / 8192) * 100;
      out.innerHTML = 'At ' + T + ' °C a typical cell holds its bit for about <strong>' + fmtT(med) + '</strong>. With a refresh every <strong>' + fmtT(interval) + '</strong>, the expected number of cells that leak before they are refreshed, in an 8-gigabit chip, is <strong>' + (fails < 0.01 ? 'essentially zero' : fails < 10 ? fails.toFixed(2) : Math.round(fails).toLocaleString('en-GB')) + '</strong>. ' +
        'Refresh keeps the chip busy <strong>' + (ovh > 100 ? 'all' : ovh.toFixed(ovh < 1 ? 2 : 1) + '%') + '</strong> of the time.' +
        NOTE + 'An illustrative model shaped like measured distributions: a main population plus a rare tail of leaky cells (1 in 100,000). Retention halves for every 10 °C of heating. Refresh cost: 8,192 refresh commands per interval, each taking 350 ns, as in an 8-gigabit DDR4 chip.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: row hammer
     ----------------------------------------------------------------------- */
  FIG['fig-mem5-hammer'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var NR = 22, NCOL = 32, acts = 600, pat = 1, gen = 0, trr = false;
    var seed = 12345; function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
    var Z = []; for (var i = 0; i < NR * NCOL; i++) { var u = rnd() || 1e-9, v = rnd(); Z.push(Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)); }
    var GENS = [{ name: '2012–13 DDR3', mu: 5.9 }, { name: '2019–20 chips', mu: 4.6 }];
    var row1 = div('', container); row1.style.cssText = ROW_CSS;
    var pb = [btn('Single-sided', row1), btn('Double-sided', row1), btn('Many-sided (10 rows)', row1)];
    var row2 = div('', container); row2.style.cssText = ROW_CSS;
    var gb = [btn('Chip: ' + GENS[0].name, row2), btn('Chip: ' + GENS[1].name, row2)];
    var tb = btn('Target row refresh: off', row2);
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'mem5-h-a', label: 'Row activations in one 64 ms refresh window', min: 0, max: 1360, step: 10, value: acts, unit: 'thousand', onChange: function (v) { acts = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    pb.forEach(function (b, k) { b.addEventListener('click', function () { pat = k; sync(); }); });
    gb.forEach(function (b, k) { b.addEventListener('click', function () { gen = k; sync(); }); });
    tb.addEventListener('click', function () { trr = !trr; sync(); });
    function sync() { pb.forEach(function (b, k) { b.classList.toggle('active', k === pat); }); gb.forEach(function (b, k) { b.classList.toggle('active', k === gen); }); tb.classList.toggle('active', trr); tb.textContent = 'Target row refresh: ' + (trr ? 'on' : 'off'); draw(); }
    function aggressors() { if (pat === 0) return [10]; if (pat === 1) return [9, 11]; var a = []; for (var k = 0; k < 10; k++) a.push(2 + 2 * k); return a; }
    function draw() {
      var c = C(), w0 = svgWrap.clientWidth || container.clientWidth || 600, cs = Math.max(7, Math.min(16, Math.floor((w0 - 56) / NCOL))), H = NR * cs + 24;
      var A = newSVG(svgWrap, container, H, 'A patch of DRAM rows under a row-hammer attack'), W = A.W, svg = A.svg, fs = A.fs;
      var ag = aggressors(), per = acts * 1000 / ag.length, tracked = trr ? ag.slice(0, 4) : [];
      var ox = Math.round((W - NCOL * cs) / 2) + 16, flips = 0, rowsHit = {}, minThr = Infinity;
      for (var r = 0; r < NR; r++) {
        var isAg = ag.indexOf(r) >= 0, dist = 0, prot = false;
        [r - 1, r + 1].forEach(function (q) { if (ag.indexOf(q) >= 0) { dist += per; if (tracked.indexOf(q) >= 0) prot = true; } });
        if (prot) dist = 0;
        if (r % 2 === 0 || isAg) txt(svg, ox - 6, 8 + r * cs + cs * 0.75, String(r), { anchor: 'end', size: fs(8), fill: c.muted });
        for (var k = 0; k < NCOL; k++) {
          var thr = Math.pow(10, GENS[gen].mu + 0.25 * Z[r * NCOL + k]), fill, op = 1;
          if (isAg) { fill = c.ink2; op = 0.85; }
          else if (dist > 0) { if (thr < minThr) minThr = thr; if (dist >= thr) { fill = c.warn; flips++; rowsHit[r] = 1; } else { fill = c.accent; op = 0.15 + 0.6 * Math.min(1, dist / thr); } }
          else { fill = c.raised; }
          el('rect', { x: ox + k * cs, y: 8 + r * cs, width: cs - 1, height: cs - 1, fill: fill, 'fill-opacity': op, stroke: prot && !isAg ? c.tip : 'none', 'stroke-width': prot && !isAg ? 1 : 0 }, svg);
        }
      }
      var nRows = Object.keys(rowsHit).length;
      out.innerHTML = (ag.length === 1 ? 'One aggressor row' : ag.length + ' aggressor rows') + ' (dark grey), each opened about <strong>' + Math.round(per).toLocaleString('en-GB') + '</strong> times before the next refresh. ' +
        (flips ? '<strong style="color:var(--callout-warn)">' + flips + ' bit' + (flips > 1 ? 's' : '') + ' flipped</strong> in ' + nRows + ' victim row' + (nRows > 1 ? 's' : '') + ' (red), without ever being accessed.' : 'No bits flipped.') +
        (isFinite(minThr) ? ' The weakest nearby cell flips after about ' + Math.round(minThr / 1000).toLocaleString('en-GB') + ' thousand activations of its neighbours.' : '') +
        (trr ? (ag.length > 4 ? ' The chip’s tracker follows only four rows, so it refreshes the neighbours of those (green outline) and misses the rest.' : ' The tracker spots every aggressor and refreshes their neighbours in time.') : '') +
        NOTE + 'Illustrative: each cell has its own threshold, drawn from a spread typical of the reported measurements. A memory controller can open at most about 1.4 million rows in 64 ms.</span>';
    }
    sync();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: banks and row buffers
     ----------------------------------------------------------------------- */
  FIG['fig-mem5-bank'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var NB = 4, NRW = 8, LAT = { hit: 14, empty: 28, conflict: 42 }, COL = { hit: 'tip', empty: 'key', conflict: 'warn' };
    var seed = 7; function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
    var PATS = [
      ['Streaming through an array', function () { var a = []; for (var i = 0; i < 16; i++) a.push([Math.floor(i / 8), 3]); return a; }],
      ['Random addresses', function () { seed = 7; var a = []; for (var i = 0; i < 16; i++) a.push([Math.floor(rnd() * NB), Math.floor(rnd() * NRW)]); return a; }],
      ['Two arrays, same bank', function () { var a = []; for (var i = 0; i < 16; i++) a.push([2, i % 2 ? 6 : 1]); return a; }],
      ['Two arrays, different banks', function () { var a = []; for (var i = 0; i < 16; i++) a.push(i % 2 ? [2, 6] : [1, 1]); return a; }]
    ];
    var pat = 0, seq = [], idx = 0, open = [], res = [], anim = null;
    var row1 = div('', container); row1.style.cssText = ROW_CSS;
    var pbs = PATS.map(function (p, k) { var b = btn(p[0], row1); b.addEventListener('click', function () { reset(k); }); return b; });
    var row2 = div('', container); row2.style.cssText = ROW_CSS;
    var bStep = btn('Next access', row2), bRun = btn('Run all', row2);
    var svgWrap = div('', container);
    var out = div('', container); out.style.cssText = READ_CSS;
    function stop() { if (anim) { clearInterval(anim); anim = null; } }
    function reset(k) { stop(); pat = k; seq = PATS[k][1](); idx = 0; open = [-1, -1, -1, -1]; res = []; pbs.forEach(function (b, j) { b.classList.toggle('active', j === k); }); draw(); }
    function step() {
      if (idx >= seq.length) { stop(); return; }
      var a = seq[idx], o = open[a[0]], kind = o === a[1] ? 'hit' : o < 0 ? 'empty' : 'conflict';
      open[a[0]] = a[1]; res.push(kind); idx++; draw();
    }
    bStep.addEventListener('click', function () { stop(); step(); });
    bRun.addEventListener('click', function () { stop(); if (idx >= seq.length) reset(pat); anim = setInterval(step, 280); });
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 262, 'Four DRAM banks with their row buffers'), W = A.W, svg = A.svg, fs = A.fs;
      var gap = 10, bw = Math.min(130, (W - 20 - gap * (NB - 1)) / NB), ox = (W - (bw * NB + gap * (NB - 1))) / 2, rh = 14;
      var cur = idx > 0 ? seq[idx - 1] : null;
      for (var b = 0; b < NB; b++) {
        var x = ox + b * (bw + gap);
        txt(svg, x + bw / 2, 14, 'bank ' + b, { size: fs(10), fill: c.ink2, weight: 600 });
        for (var r = 0; r < NRW; r++) {
          var isCur = cur && cur[0] === b && cur[1] === r;
          el('rect', { x: x, y: 22 + r * rh, width: bw, height: rh - 2, fill: open[b] === r ? c.accent : c.raised, 'fill-opacity': open[b] === r ? 0.35 : 1, stroke: isCur ? c[COL[res[res.length - 1]]] : c.border, 'stroke-width': isCur ? 2.5 : 1 }, svg);
        }
        el('rect', { x: x, y: 22 + NRW * rh + 6, width: bw, height: 20, fill: 'none', stroke: c.ink2, 'stroke-width': 1.5 }, svg);
        txt(svg, x + bw / 2, 22 + NRW * rh + 20, bw < 110 ? (open[b] < 0 ? 'empty' : 'row ' + open[b]) : (open[b] < 0 ? 'row buffer: empty' : 'row buffer: row ' + open[b]), { size: fs(9), fill: c.ink2 });
      }
      var sy = 22 + NRW * rh + 40, sw = Math.min(34, (W - 20) / 16), sx = (W - sw * 16) / 2;
      for (var i = 0; i < 16; i++) {
        var k = res[i];
        el('rect', { x: sx + i * sw + 1, y: sy, width: sw - 2, height: 26, fill: k ? c[COL[k]] : c.raised, 'fill-opacity': k ? 0.8 : 1, stroke: c.border }, svg);
        if (k) txt(svg, sx + i * sw + sw / 2, sy + 17, String(LAT[k]), { size: fs(8.5), fill: '#fff', weight: 600 });
      }
      if (W < 520) { txt(svg, W / 2, sy + 42, 'latency of each access (ns):', { size: fs(9), fill: c.muted }); txt(svg, W / 2, sy + 56, 'green hit, purple closed bank, orange conflict', { size: fs(9), fill: c.muted }); }
      else txt(svg, W / 2, sy + 44, 'latency of each access (ns): green hit, purple closed bank, orange conflict', { size: fs(9), fill: c.muted });
      var n = res.length, cnt = { hit: 0, empty: 0, conflict: 0 }, sum = 0;
      res.forEach(function (k) { cnt[k]++; sum += LAT[k]; });
      out.innerHTML = n === 0 ? 'Press “Next access” or “Run all”. Each access names a bank and a row; the bank must have that row in its row buffer before it can deliver data.' :
        'After ' + n + ' accesses: <strong>' + cnt.hit + '</strong> row hits, <strong>' + cnt.empty + '</strong> to a closed bank, <strong>' + cnt.conflict + '</strong> row conflicts. Average latency <strong>' + (sum / n).toFixed(1) + ' ns</strong>, about ' + Math.round(sum / n * 4) + ' cycles of a 4 GHz processor.' +
        NOTE + 'Hit: read from the open row (14 ns). Closed bank: activate the row, then read (28 ns). Conflict: close the old row, open the new one, then read (42 ns). Typical of DDR4-3200; real controllers also overlap accesses to different banks.</span>';
    }
    reset(0);
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: bandwidth = width × rate
     ----------------------------------------------------------------------- */
  FIG['fig-mem5-bw'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var D = [
      ['SDR SDRAM, PC133 module', 64, 0.133, 'dram'], ['DDR-400 module', 64, 0.4, 'dram'], ['DDR2-800 module', 64, 0.8, 'dram'], ['DDR3-1600 module', 64, 1.6, 'dram'],
      ['DDR4-3200 module', 64, 3.2, 'dram'], ['DDR5-6400 module', 64, 6.4, 'dram'], ['GDDR6 chip', 32, 16, 'g'],
      ['HBM stack (first generation)', 1024, 1, 'hbm'], ['HBM2 stack', 1024, 2, 'hbm'], ['HBM3 stack', 1024, 6.4, 'hbm'], ['HBM3E stack', 1024, 9.6, 'hbm']
    ];
    var wd = 256, rt = 4;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'mem5-b-w', label: 'Your design: data wires', min: 8, max: 2048, step: 8, value: wd, unit: 'bits', onChange: function (v) { wd = v; draw(); } });
    FIG.slider(ctr, { id: 'mem5-b-r', label: 'Your design: rate per wire', min: 0.1, max: 20, step: 0.1, value: rt, unit: 'Gb/s', onChange: function (v) { rt = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), rows = D.concat([['Your design', wd, rt, 'you']]), rh = 30, H = rows.length * rh + 44;
      var A = newSVG(svgWrap, container, H, 'Peak bandwidth of memory interfaces on a log scale'), W = A.W, svg = A.svg, fs = A.fs;
      var L = 8, R = W - 70, lg0 = 0, lg1 = Math.log10(3000);
      function X(v) { return L + (Math.log10(Math.max(1, v)) - lg0) / (lg1 - lg0) * (R - L); }
      [1, 10, 100, 1000].forEach(function (v) {
        el('line', { x1: X(v), y1: 6, x2: X(v), y2: H - 34, stroke: c.border, 'stroke-dasharray': '3 3' }, svg);
        txt(svg, X(v), H - 20, v >= 1000 ? v / 1000 + ' TB/s' : v + ' GB/s', { size: fs(9.5), fill: c.muted });
      });
      var colr = { dram: c.accent, g: c.key, hbm: c.tip, you: c.warn };
      rows.forEach(function (d, i) {
        var bw = d[1] * d[2] / 8, y = 6 + i * rh;
        txt(svg, L, y + 10, d[0] + '  ·  ' + d[1] + ' × ' + d[2] + ' Gb/s', { anchor: 'start', size: fs(9.5), fill: c.ink2, weight: d[3] === 'you' ? 700 : 400 });
        el('rect', { x: L, y: y + 14, width: Math.max(2, X(bw) - L), height: 10, fill: colr[d[3]], 'fill-opacity': 0.8, rx: 2 }, svg);
        txt(svg, X(bw) + 5, y + 23, bw >= 1000 ? (bw / 1000).toFixed(2) + ' TB/s' : (bw < 10 ? bw.toFixed(1) : Math.round(bw)) + ' GB/s', { anchor: 'start', size: fs(9), fill: c.ink });
      });
      var bw = wd * rt / 8;
      out.innerHTML = 'Your design: ' + wd + ' wires × ' + rt.toFixed(1) + ' Gb/s ÷ 8 bits per byte = <strong>' + (bw >= 1000 ? (bw / 1000).toFixed(2) + ' TB/s' : bw.toFixed(1) + ' GB/s') + '</strong>. Reading 100 GB once would take <strong>' + duration(100 / bw) + '</strong>. ' +
        (wd > 256 ? 'That many wires cannot leave an ordinary chip package: it needs a silicon interposer, as HBM does.' : 'A width like this can be routed on an ordinary circuit board, but each wire must then run very fast.') +
        NOTE + 'Peak bandwidth = number of data wires × data rate per wire. Module figures are for one 64-bit channel; a processor may have several.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-mem5'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'An SRAM cell holds its bit with…', options: ['Charge on a capacitor', 'Two inverters connected in a loop, each holding the other', 'A magnetised ring', 'A floating gate'], answer: 1, explanation: 'Six transistors: two cross-coupled inverters plus two access transistors. It needs no refresh while powered.' },
      { question: 'The static noise margin of an SRAM cell is…', options: ['Its read time', 'The side of the largest square that fits in the eyes of its butterfly plot', 'Its leakage current', 'The number of transistors'], answer: 1, explanation: 'It measures how big a voltage disturbance the cell can take without flipping (Seevinck, 1987).' },
      { question: 'Why is a DRAM cell’s signal so small when it is read?', options: ['The transistor is slow', 'Its charge is shared with a bit line many times its capacitance', 'Cosmic rays', 'The sense amplifier is noisy'], answer: 1, explanation: 'ΔV = (V_cell − V_pre) × C_s/(C_s + C_b): typically around a hundred millivolts.' },
      { question: 'Why must a DRAM write the data back after reading it?', options: ['To save power', 'Reading drains the capacitor, so the read is destructive', 'To check for errors', 'It does not need to'], answer: 1, explanation: 'The sense amplifier restores the full level while the word line is still on.' },
      { question: 'How often must standard DRAM refresh every cell (at normal temperatures)?', options: ['Every second', 'At least every 64 ms', 'Every hour', 'Never'], answer: 1, explanation: 'Most cells hold their charge for much longer; the interval is set by the rare leaky ones.' },
      { question: 'Heating a DRAM chip by 10 °C roughly…', options: ['Doubles retention time', 'Halves retention time', 'Has no effect', 'Erases it'], answer: 1, explanation: 'Leakage grows steeply with temperature, which is why hot chips refresh twice as often.' },
      { question: 'Row hammer flips bits by…', options: ['Writing to them', 'Opening neighbouring rows over and over, which speeds up leakage from nearby cells', 'Overheating the chip', 'Lowering the supply voltage'], answer: 1, explanation: 'The victim cells are never accessed. Kim and colleagues showed this in 2014.' },
      { question: 'Why did TRRespass defeat target row refresh?', options: ['It used a laser', 'It hammered more rows than the chip’s tracker could follow', 'It turned refresh off', 'It used error correction'], answer: 1, explanation: 'Many-sided patterns overflow the small table of suspect rows inside each chip.' },
      { question: 'A row hit is faster than a row conflict because…', options: ['The data is already in the row buffer, so no close or open is needed', 'Hits use a different chip', 'Conflicts need refresh', 'Hits skip the bus'], answer: 0, explanation: 'Conflict = precharge + activate + read; hit = read only.' },
      { question: 'HBM achieves high bandwidth mainly by…', options: ['A much faster clock than DDR', 'A very wide interface (1,024 bits) to stacked dies sitting next to the processor', 'Using SRAM', 'Compressing data'], answer: 1, explanation: 'Thousands of short wires through a silicon interposer, with through-silicon vias inside the stack.' }
    ]);
  };
})();
