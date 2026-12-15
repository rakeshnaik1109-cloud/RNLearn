/* ==========================================================================
   RNLearn — Building a Memory Chip (Memory, from Synapse to Silicon, Part 7)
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
  var MEM_PART = 7;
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
    { name: 'The hierarchy', color: '#0e7490' },
    { name: 'Building dense arrays', color: '#d97706' },
    { name: 'Making chips work', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1946', icon: '🪜', era: 0, sec: 8, title: 'A hierarchy of memories', text: 'Burks, Goldstine and von Neumann write that a computer must have a hierarchy of memories, each larger and slower than the last.' },
    { year: '1948', icon: '〰️', era: 1, sec: 4, title: 'Elmore delay', text: 'William Elmore gives a simple estimate for how long a signal takes to cross a network of resistors and capacitors.' },
    { year: '1965', icon: '📋', era: 0, sec: 8, title: 'Slave memories', text: 'Maurice Wilkes proposes a small fast memory that automatically keeps copies of recently used words: the cache.' },
    { year: '1968', icon: '🖥️', era: 0, sec: 8, title: 'The first commercial cache', text: 'IBM’s System/360 Model 85 ships with a 16–32 kilobyte cache in front of its main memory.' },
    { year: '1978', icon: '🏢', era: 1, sec: 6, title: 'Stacked capacitor', text: 'Mitsumasa Koyanagi and colleagues at Hitachi build the DRAM capacitor above the transistor.' },
    { year: '1979', icon: '🔥', era: 2, sec: 5, title: 'Spare rows and laser fuses', text: 'Bell Labs describes a 64-kilobit DRAM whose faulty rows and columns can be replaced by spares, selected by blowing fuses with a laser.' },
    { year: '1982', icon: '⛏️', era: 1, sec: 6, title: 'Trench capacitor', text: 'Hideo Sunami and colleagues etch the capacitor down into the silicon.' },
    { year: '1983', icon: '🎯', era: 2, sec: 5, title: 'Yield statistics', text: 'Charles Stapper and colleagues at IBM model how defects cluster on wafers and how spares rescue chips.' },
    { year: '2005', icon: '🧪', era: 1, sec: 6, title: 'High-k capacitors', text: 'DRAM makers move to capacitor insulators such as zirconium oxide to keep capacitance up as cells shrink.' },
    { year: '2013', icon: '🧱', era: 1, sec: 7, title: 'Stacks with vias', text: 'The HBM standard defines stacks of DRAM dies joined by through-silicon vias; 3D NAND enters production the same year.' }
  ];
  FIG['fig-mem7-timeline'] = function (figEl) {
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

  function rng7(seed) { return function () { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }; }

  /* -----------------------------------------------------------------------
     Figure: address decoding
     ----------------------------------------------------------------------- */
  FIG['fig-mem7-decoder'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var rowA = 11, colA = 6, anim = null;
    var row1 = div('', container); row1.style.cssText = ROW_CSS;
    var lab1 = div('', row1, 'Row address:'); lab1.style.cssText = 'font-family:var(--font-sans);font-size:0.9rem;color:var(--ink-secondary);min-width:7.5rem;';
    var rb = [3, 2, 1, 0].map(function (k) { var b = btn('', row1); b.addEventListener('click', function () { stop(); rowA ^= 1 << k; draw(); }); b._k = k; return b; });
    var row2 = div('', container); row2.style.cssText = ROW_CSS;
    var lab2 = div('', row2, 'Column address:'); lab2.style.cssText = lab1.style.cssText;
    var cb = [3, 2, 1, 0].map(function (k) { var b = btn('', row2); b.addEventListener('click', function () { stop(); colA ^= 1 << k; draw(); }); b._k = k; return b; });
    var row3 = div('', container); row3.style.cssText = ROW_CSS;
    var bRun = btn('Count through every address', row3);
    var svgWrap = div('', container);
    var out = div('', container); out.style.cssText = READ_CSS;
    function stop() { if (anim) { clearInterval(anim); anim = null; bRun.textContent = 'Count through every address'; } }
    bRun.addEventListener('click', function () {
      if (anim) { stop(); return; }
      bRun.textContent = 'Stop'; anim = setInterval(function () { var a = (rowA * 16 + colA + 1) % 256; rowA = a >> 4; colA = a & 15; draw(); }, 140);
    });
    function draw() {
      rb.forEach(function (b) { var on = (rowA >> b._k) & 1; b.textContent = 'A' + (b._k + 4) + ' = ' + on; b.classList.toggle('active', !!on); });
      cb.forEach(function (b) { var on = (colA >> b._k) & 1; b.textContent = 'A' + b._k + ' = ' + on; b.classList.toggle('active', !!on); });
      var c = C(), w0 = svgWrap.clientWidth || container.clientWidth || 600, cs = Math.max(11, Math.min(20, Math.floor((w0 - 150) / 16))), H = 16 * cs + 60;
      var A = newSVG(svgWrap, container, H, 'A 16 by 16 memory array with row decoder and column multiplexer'), W = A.W, svg = A.svg, fs = A.fs;
      var gx = Math.max(110, (W - 16 * cs) / 2 + 40), gy = 8;
      txt(svg, gx - 62, gy - 0 + 8 * cs + 4, 'row', { size: fs(9.5), fill: c.ink2 });
      txt(svg, gx - 62, gy + 8 * cs + 18, 'decoder', { size: fs(9.5), fill: c.ink2 });
      el('rect', { x: gx - 100, y: gy, width: 70, height: 16 * cs, fill: c.raised, stroke: c.ink2, rx: 4 }, svg);
      for (var r = 0; r < 16; r++) {
        var sel = r === rowA, y = gy + r * cs;
        el('line', { x1: gx - 30, y1: y + cs / 2, x2: gx + 16 * cs, y2: y + cs / 2, stroke: sel ? c.warn : c.border, 'stroke-width': sel ? 2.5 : 1 }, svg);
        txt(svg, gx - 34, y + cs / 2 + 3, (r >> 3 & 1) + '' + (r >> 2 & 1) + (r >> 1 & 1) + (r & 1), { anchor: 'end', size: fs(7.5), fill: sel ? c.warn : c.muted, font: 'var(--font-mono)', weight: sel ? 700 : 400 });
        for (var k = 0; k < 16; k++) {
          var hit = sel && k === colA;
          el('rect', { x: gx + k * cs + 2, y: y + 2, width: cs - 4, height: cs - 4, fill: hit ? c.tip : sel ? c.warn : c.surface, 'fill-opacity': hit ? 1 : sel ? 0.3 : 1, stroke: c.border }, svg);
        }
      }
      for (k = 0; k < 16; k++) { var sc = k === colA; el('line', { x1: gx + k * cs + cs / 2, y1: gy, x2: gx + k * cs + cs / 2, y2: gy + 16 * cs + 8, stroke: sc ? c.tip : c.border, 'stroke-width': sc ? 2 : 0.8, 'stroke-opacity': sc ? 1 : 0.6 }, svg); }
      el('rect', { x: gx, y: gy + 16 * cs + 8, width: 16 * cs, height: 20, fill: c.raised, stroke: c.ink2, rx: 4 }, svg);
      txt(svg, gx + 8 * cs, gy + 16 * cs + 22, 'sense amplifiers and column multiplexer → data out', { size: fs(9), fill: c.ink2 });
      out.innerHTML = 'Address <strong style="font-family:var(--font-mono)">' + (rowA >> 3 & 1) + (rowA >> 2 & 1) + (rowA >> 1 & 1) + (rowA & 1) + ' ' + (colA >> 3 & 1) + (colA >> 2 & 1) + (colA >> 1 & 1) + (colA & 1) + '</strong> = ' + (rowA * 16 + colA) + ': the row decoder raises word line <strong>' + rowA + '</strong> (orange), connecting all 16 cells of that row to their bit lines; the column multiplexer then passes on the bit from column <strong>' + colA + '</strong> (green).' +
        NOTE + 'Eight address bits choose one of 256 cells, using a decoder with 16 outputs and a multiplexer with 16 inputs: 2 × 16 lines instead of 256. A 16-gigabit chip uses 34 address bits in the same way, split between bank, row and column.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: splitting an array into subarrays (RC delay vs overhead)
     ----------------------------------------------------------------------- */
  FIG['fig-mem7-rc'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lk = 4, NN = 16384, rC = 20, cC = 0.1e-15, strip = 60;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'mem7-r-k', label: 'Number of subarrays along the word line', min: 0, max: 8, step: 1, value: lk, onChange: function (v) { lk = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function delay(k) { var n = NN / k; return 0.38 * (rC * n) * (cC * n) * 1e9 + 0.3 + 0.1 * Math.log2(k); }
    function ovh(k) { return k * strip / (NN + k * strip) * 100; }
    function draw() {
      var inp = container.querySelector('#mem7-r-k'); if (inp) inp.parentNode.querySelector('.fig-control-value').textContent = Math.pow(2, lk);
      var c = C(), k = Math.pow(2, lk), wide = (svgWrap.clientWidth || container.clientWidth || 600) >= 560, H = wide ? 250 : 420;
      var A = newSVG(svgWrap, container, H, 'Word-line delay and area overhead against the number of subarrays'), W = A.W, svg = A.svg, fs = A.fs;
      var tH = 46;
      // tiles
      var tw = W - 24, nt = Math.min(k, 64), gap = nt > 32 ? 1 : 3, ow = (tw - gap * (nt - 1)) / nt;
      for (var i = 0; i < nt; i++) {
        var x = 12 + i * (ow + gap);
        el('rect', { x: x, y: 6, width: Math.max(1, ow), height: 26, fill: c.accent, 'fill-opacity': 0.25, stroke: c.accent, 'stroke-width': 0.6 }, svg);
        el('rect', { x: x, y: 32, width: Math.max(1, ow), height: 5, fill: c.warn, 'fill-opacity': 0.8 }, svg);
      }
      txt(svg, W / 2, tH - 2 + 6, k + ' subarray' + (k > 1 ? 's' : '') + ' of ' + (NN / k).toLocaleString('en-GB') + ' cells (blue), each with its own drivers and sense amplifiers (orange)', { size: fs(9), fill: c.muted });
      var pw = wide ? (W - 20) / 2 : W, ph = wide ? H - tH - 10 : (H - tH - 10) / 2, top = tH + 14;
      var pts = [], pts2 = [];
      for (var j = 0; j <= 8; j++) { pts.push([j, Math.log10(delay(Math.pow(2, j)))]); pts2.push([j, ovh(Math.pow(2, j))]); }
      var ax = axes(svg, c, fs, { L: 52, R: pw - 10, T: top, B: top + ph - 44, x0: 0, x1: 8, y0: -0.5, y1: 2.5,
        xt: [[0, '1'], [2, '4'], [4, '16'], [6, '64'], [8, '256']], yt: [[0, '1 ns'], [1, '10 ns'], [2, '100 ns']], xl: 'number of subarrays', yl: 'word-line delay' });
      poly(svg, pts, ax.X, ax.Y, { stroke: c.accent, 'stroke-width': 2.2 });
      el('circle', { cx: ax.X(lk), cy: ax.Y(Math.log10(delay(k))), r: 5, fill: c.warn }, svg);
      var ox = wide ? pw + 20 : 0, oy = wide ? 0 : ph;
      var bx = axes(svg, c, fs, { L: ox + 52, R: ox + pw - 10, T: top + oy, B: top + oy + ph - 44, x0: 0, x1: 8, y0: 0, y1: 50,
        xt: [[0, '1'], [2, '4'], [4, '16'], [6, '64'], [8, '256']], yt: [[0, '0%'], [25, '25%'], [50, '50%']], xl: 'number of subarrays', yl: 'area spent on overhead' });
      poly(svg, pts2, bx.X, bx.Y, { stroke: c.key, 'stroke-width': 2.2 });
      el('circle', { cx: bx.X(lk), cy: bx.Y(ovh(k)), r: 5, fill: c.warn }, svg);
      out.innerHTML = 'Word line of ' + NN.toLocaleString('en-GB') + ' cells split into <strong>' + k + '</strong>: each segment takes about <strong>' + (delay(k) < 10 ? delay(k).toFixed(2) : Math.round(delay(k))) + ' ns</strong> to charge, and the extra drivers and sense amplifiers take <strong>' + ovh(k).toFixed(1) + '%</strong> of the array. ' +
        (k <= 2 ? 'The wire is far too slow.' : k >= 128 ? 'Fast, but a large share of the chip is spent on overhead.' : 'A reasonable balance.') +
        NOTE + 'Distributed RC wire: delay ≈ 0.38 RC, which grows with the square of length. Illustrative values: 20 Ω and 0.1 fF per cell; each subarray costs a strip as wide as 60 cells, plus a fixed driver delay and a little extra for distributing the signal to more segments.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: defects, spare rows and columns, and yield
     ----------------------------------------------------------------------- */
  function repairChip(defs, sr, sc, n) {
    // defs: list of [r,c]; returns {ok, rows:[], cols:[]} using must-repair then greedy
    var rows = [], cols = [], left = defs.slice();
    function cnt() { var R = {}, Cc = {}; left.forEach(function (d) { R[d[0]] = (R[d[0]] || 0) + 1; Cc[d[1]] = (Cc[d[1]] || 0) + 1; }); return { R: R, C: Cc }; }
    var guard = 0;
    while (left.length && guard++ < 200) {
      var q = cnt(), done = false, k;
      for (k in q.R) if (q.R[k] > sc - cols.length && rows.length < sr) { rows.push(+k); done = true; break; }
      if (!done) for (k in q.C) if (q.C[k] > sr - rows.length && cols.length < sc) { cols.push(+k); done = true; break; }
      if (!done) {
        var br = null, bc = null, vr = 0, vc = 0;
        for (k in q.R) if (q.R[k] > vr) { vr = q.R[k]; br = +k; }
        for (k in q.C) if (q.C[k] > vc) { vc = q.C[k]; bc = +k; }
        if (rows.length < sr && (vr >= vc || cols.length >= sc)) rows.push(br);
        else if (cols.length < sc) cols.push(bc);
        else return { ok: false, rows: rows, cols: cols };
      }
      left = left.filter(function (d) { return rows.indexOf(d[0]) < 0 && cols.indexOf(d[1]) < 0; });
    }
    return { ok: left.length === 0, rows: rows, cols: cols };
  }
  FIG['fig-mem7-yield'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lam = 4, sr = 2, sc = 2, n = 32, chipSeed = 1;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'mem7-y-l', label: 'Average number of defects per chip', min: 0, max: 20, step: 0.5, value: lam, onChange: function (v) { lam = v; draw(); } });
    FIG.slider(ctr, { id: 'mem7-y-r', label: 'Spare rows', min: 0, max: 8, step: 1, value: sr, onChange: function (v) { sr = v; draw(); } });
    FIG.slider(ctr, { id: 'mem7-y-c', label: 'Spare columns', min: 0, max: 8, step: 1, value: sc, onChange: function (v) { sc = v; draw(); } });
    var row = div('', container); row.style.cssText = ROW_CSS;
    btn('Make another chip', row).addEventListener('click', function () { chipSeed++; draw(); });
    var out = div('', container); out.style.cssText = READ_CSS;
    function poisson(r, l) { var L = Math.exp(-l), k = 0, p = 1; do { k++; p *= r(); } while (p > L); return k - 1; }
    function makeChip(r) {
      var nd = poisson(r, lam), defs = [];
      for (var i = 0; i < nd; i++) {
        var t = r(), rr = Math.floor(r() * n), cc = Math.floor(r() * n);
        if (t < 0.15) { for (var k = 0; k < n; k++) defs.push([rr, k]); }       // broken word line
        else if (t < 0.3) { for (k = 0; k < n; k++) defs.push([k, cc]); }      // broken bit line
        else defs.push([rr, cc]);
      }
      return { nd: nd, defs: defs };
    }
    function draw() {
      var c = C(), w0 = svgWrap.clientWidth || container.clientWidth || 600, cs = Math.max(5, Math.min(8, Math.floor((w0 - 40) / (n + 10)))), H = (n + 8) * cs + 20;
      var A = newSVG(svgWrap, container, H, 'A memory array with defects and spare rows and columns'), W = A.W, svg = A.svg, fs = A.fs;
      var chip = makeChip(rng7(1000 + chipSeed * 7919)), rep = repairChip(chip.defs, sr, sc, n);
      var gx = (W - (n + sc + 1) * cs) / 2, gy = 8, bad = {};
      chip.defs.forEach(function (d) { bad[d[0] * n + d[1]] = 1; });
      for (var r = 0; r < n + sr + 1; r++) for (var k = 0; k < n + sc + 1; k++) {
        if (r === n || k === n) continue;
        var spareR = r > n, spareC = k > n; if (spareR && spareC) continue;
        var x = gx + k * cs, y = gy + r * cs, f;
        if (spareR) f = rep.rows.length > r - n - 1 ? c.tip : c.raised;
        else if (spareC) f = rep.cols.length > k - n - 1 ? c.tip : c.raised;
        var repl = !spareR && !spareC && (rep.rows.indexOf(r) >= 0 || rep.cols.indexOf(k) >= 0);
        if (!spareR && !spareC) f = bad[r * n + k] ? c.warn : repl ? c.tip : c.accent;
        el('rect', { x: x, y: y, width: cs - 1, height: cs - 1, fill: f, 'fill-opacity': f === c.accent ? 0.22 : (repl && !bad[r * n + k]) ? 0.3 : 0.9 }, svg);
      }
      if (sr) txt(svg, gx - 4, gy + (n + 1) * cs + cs * 0.8, 'spare rows', { anchor: 'end', size: fs(8.5), fill: c.muted });
      // Monte Carlo yield
      var r2 = rng7(4242), T = 600, ok0 = 0, ok1 = 0;
      for (var t = 0; t < T; t++) { var ch = makeChip(r2); if (!ch.defs.length) { ok0++; ok1++; } else if (repairChip(ch.defs, sr, sc, n).ok) ok1++; }
      out.innerHTML = 'This chip has <strong>' + chip.nd + '</strong> defect' + (chip.nd === 1 ? '' : 's') + ' (orange; some break a whole row or column). ' + (chip.defs.length === 0 ? 'It works as made.' : rep.ok ? '<strong>Repaired</strong> (pale green: lines switched off) using ' + rep.rows.length + ' spare row' + (rep.rows.length === 1 ? '' : 's') + ' and ' + rep.cols.length + ' spare column' + (rep.cols.length === 1 ? '' : 's') + ' (green).' : '<strong style="color:var(--callout-warn)">Cannot be repaired</strong> with these spares.') +
        ' Over 600 simulated chips: yield <strong>' + Math.round(ok0 / T * 100) + '%</strong> without repair, <strong>' + Math.round(ok1 / T * 100) + '%</strong> with it.' +
        NOTE + 'Defects fall at random (Poisson statistics), so without repair the yield is about e<sup>−(defects per chip)</sup> = ' + Math.round(Math.exp(-lam) * 100) + '%. Real chips have thousands of spare rows and columns, arranged per subarray.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: a cylinder capacitor
     ----------------------------------------------------------------------- */
  FIG['fig-mem7-cap'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var dnm = 40, hum = 1.5, kd = 40, tnm = 6;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'mem7-c-d', label: 'Cylinder diameter', min: 20, max: 120, step: 2, value: dnm, unit: 'nm', onChange: function (v) { dnm = v; draw(); } });
    FIG.slider(ctr, { id: 'mem7-c-h', label: 'Cylinder height', min: 0.1, max: 3, step: 0.05, value: hum, unit: 'µm', onChange: function (v) { hum = v; draw(); } });
    FIG.slider(ctr, { id: 'mem7-c-k', label: 'Dielectric constant k (SiO₂ = 3.9)', min: 3.9, max: 60, step: 0.1, value: kd, onChange: function (v) { kd = v; draw(); } });
    FIG.slider(ctr, { id: 'mem7-c-t', label: 'Dielectric thickness', min: 2, max: 12, step: 0.5, value: tnm, unit: 'nm', onChange: function (v) { tnm = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 260, 'Side view of tall cylindrical DRAM capacitors'), W = A.W, svg = A.svg, fs = A.fs;
      var e0 = 8.854e-12, d = dnm * 1e-9, h = hum * 1e-6, t = tnm * 1e-9;
      var area = Math.PI * d * h + Math.PI * d * d / 4, Cf = e0 * kd * area / t * 1e15, flat = e0 * kd * (Math.PI * d * d / 4) / t * 1e15;
      var eot = 3.9 * tnm / kd, ar = hum * 1000 / dnm;
      var base = 230, scale = 190 / 3, n = Math.max(3, Math.min(9, Math.floor((W - 120) / 60))), pitch = Math.min(60, (W - 120) / n);
      txt(svg, 40, base - 3 * scale - 2, '3 µm', { anchor: 'end', size: fs(9), fill: c.muted });
      txt(svg, 40, base + 4, '0', { anchor: 'end', size: fs(9), fill: c.muted });
      el('line', { x1: 46, y1: base, x2: 46, y2: base - 3 * scale, stroke: c.muted }, svg);
      var wpx = Math.max(3, dnm / 120 * pitch * 0.8);
      for (var i = 0; i < n; i++) {
        var x = 80 + i * pitch;
        el('rect', { x: x - wpx / 2, y: base - hum * scale, width: wpx, height: hum * scale, fill: c.key, 'fill-opacity': 0.3, stroke: c.key }, svg);
        el('rect', { x: x - pitch * 0.35, y: base, width: pitch * 0.7, height: 14, fill: '#64748b', 'fill-opacity': 0.35 }, svg);
      }
      txt(svg, 80 + (n - 1) * pitch / 2, base + 26, 'access transistors in the silicon below', { size: fs(9), fill: c.muted });
      var ok = Cf >= 8;
      out.innerHTML = 'Capacitance ≈ <strong>' + (Cf < 1 ? Cf.toFixed(2) : Cf.toFixed(1)) + ' fF</strong> per cell. A flat capacitor on the same footprint would give only ' + (flat < 0.1 ? flat.toFixed(3) : flat.toFixed(2)) + ' fF: the cylinder multiplies the area ' + Math.round(area / (Math.PI * d * d / 4)) + ' times. ' +
        'Height to width ratio: <strong>' + Math.round(ar) + '</strong>' + (ar > 60 ? ' (very hard to etch, and prone to toppling)' : '') + '. Equivalent oxide thickness ' + eot.toFixed(2) + ' nm' + (tnm < 4 ? '; at this thickness tunnelling leakage would drain the cell' : '') + '. ' +
        (ok ? 'Enough to give a readable signal.' : '<strong style="color:var(--callout-warn)">Too small for a reliable read</strong> (designers aim for roughly 10 fF).') +
        NOTE + 'C = ε₀kA/t, with A the side wall plus bottom of a single-sided cylinder. Real cells may use both inner and outer walls.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: a cache and access patterns
     ----------------------------------------------------------------------- */
  FIG['fig-mem7-cache'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var PAT = [['Sum an array in order', 0], ['Jump 64 bytes at a time', 1], ['Random lookups in a table', 2], ['Loop over a small set', 3]];
    var pat = 0, lc = 15, ldata = 20;
    var row = div('', container); row.style.cssText = ROW_CSS;
    var pb = PAT.map(function (p, k) { var b = btn(p[0], row); b.addEventListener('click', function () { pat = k; sync(); }); return b; });
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    var fmt = function (l) { var b = Math.pow(2, l); return b >= 1048576 ? b / 1048576 + ' MB' : b >= 1024 ? b / 1024 + ' kB' : b + ' B'; };
    FIG.slider(ctr, { id: 'mem7-k-c', label: 'Cache size (log₂ bytes)', min: 10, max: 22, step: 1, value: lc, onChange: function (v) { lc = v; draw(); } });
    FIG.slider(ctr, { id: 'mem7-k-d', label: 'Size of the data (log₂ bytes)', min: 10, max: 26, step: 1, value: ldata, onChange: function (v) { ldata = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function sync() { pb.forEach(function (b, k) { b.classList.toggle('active', k === pat); }); draw(); }
    function hitRate(lcache, ld) {
      var lines = Math.pow(2, lcache) / 64, data = Math.pow(2, ld), r = rng7(17), cache = new Map(), hits = 0, N = 24000, addr = 0, small = Math.min(data, Math.pow(2, lcache) / 2);
      for (var i = 0; i < N; i++) {
        if (pat === 0) addr = (i * 8) % data;
        else if (pat === 1) addr = (i * 64) % data;
        else if (pat === 2) addr = Math.floor(r() * data / 8) * 8;
        else addr = (i * 8) % small;
        var ln = Math.floor(addr / 64);
        if (cache.has(ln)) { hits++; cache.delete(ln); cache.set(ln, 1); }
        else { cache.set(ln, 1); if (cache.size > lines) cache.delete(cache.keys().next().value); }
      }
      return hits / N;
    }
    function draw() {
      var inp = container.querySelector('#mem7-k-c'), inp2 = container.querySelector('#mem7-k-d');
      if (inp) inp.parentNode.querySelector('.fig-control-value').textContent = fmt(lc);
      if (inp2) inp2.parentNode.querySelector('.fig-control-value').textContent = fmt(ldata);
      var c = C(), A = newSVG(svgWrap, container, 240, 'Cache hit rate against cache size for the chosen access pattern'), W = A.W, svg = A.svg, fs = A.fs;
      var ax = axes(svg, c, fs, { L: 52, R: W - 12, T: 12, B: 192, x0: 10, x1: 22, y0: 0, y1: 1,
        xt: [[10, '1 kB'], [13, '8 kB'], [16, '64 kB'], [19, '512 kB'], [22, '4 MB']], yt: [[0, '0%'], [0.5, '50%'], [1, '100%']], xl: 'cache size', yl: 'hit rate' });
      var pts = []; for (var l = 10; l <= 22; l++) pts.push([l, hitRate(l, ldata)]);
      poly(svg, pts, ax.X, ax.Y, { stroke: c.accent, 'stroke-width': 2.2 });
      el('line', { x1: ax.X(Math.min(22, ldata)), y1: 12, x2: ax.X(Math.min(22, ldata)), y2: 192, stroke: c.faint, 'stroke-dasharray': '4 3' }, svg);
      if (ldata <= 22) txt(svg, ax.X(ldata) - 4, 24, 'data size', { anchor: 'end', size: fs(9), fill: c.muted });
      var h = hitRate(lc, ldata), amat = 1 + (1 - h) * 80;
      el('circle', { cx: ax.X(lc), cy: ax.Y(h), r: 6, fill: c.warn }, svg);
      out.innerHTML = 'Hit rate <strong>' + (h * 100).toFixed(1) + '%</strong>. Average access time = 1 ns + miss rate × 80 ns = <strong>' + amat.toFixed(1) + ' ns</strong>, ' + (amat < 2 ? 'close to the speed of the cache.' : amat > 40 ? 'close to the speed of main memory: the cache hardly helps.' : 'somewhere in between.') +
        [' Each 64-byte line holds eight 8-byte numbers, so even with no reuse at all, seven of every eight reads hit: spatial locality.', ' Every read lands on a new line, so the cache helps only if the whole array fits in it.', ' The chance of a hit is roughly the fraction of the table that fits in the cache.', ' The small set fits, so after the first pass almost every read hits: temporal locality.'][pat] +
        NOTE + 'Simulation of 24,000 reads of 8-byte numbers through a fully associative cache with 64-byte lines, replacing the least recently used line. Times are illustrative.</span>';
    }
    sync();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the memory hierarchy ladder
     ----------------------------------------------------------------------- */
  FIG['fig-mem7-ladder'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var D = [['Register', 0.3e-9, '~1 kB'], ['L1 cache (SRAM)', 1e-9, '~64 kB'], ['L2 cache (SRAM)', 4e-9, '~1 MB'], ['L3 cache (SRAM)', 15e-9, '~32 MB'],
      ['Main memory (DRAM)', 90e-9, '~32 GB'], ['Flash drive (SSD)', 80e-6, '~2 TB'], ['Hard disk', 8e-3, '~20 TB'], ['Tape (robot fetch)', 60, '~20 TB per cartridge']];
    var human = false;
    var row = div('', container); row.style.cssText = ROW_CSS;
    var b0 = btn('Real times', row), b1 = btn('If a register took one second', row);
    b0.addEventListener('click', function () { human = false; sync(); }); b1.addEventListener('click', function () { human = true; sync(); });
    var svgWrap = div('', container);
    var out = div('', container); out.style.cssText = READ_CSS;
    function sync() { b0.classList.toggle('active', !human); b1.classList.toggle('active', human); draw(); }
    function hfmt(s) { if (s < 60) return Math.round(s) + ' s'; if (s < 3600) return Math.round(s / 60) + ' min'; if (s < 86400) return (s / 3600).toFixed(1) + ' hours'; if (s < 86400 * 365) return Math.round(s / 86400) + ' days'; return Math.round(s / 86400 / 365).toLocaleString('en-GB') + ' years'; }
    function rfmt(s) { return s < 1e-6 ? (s * 1e9 < 1 ? (s * 1e9).toFixed(1) : Math.round(s * 1e9)) + ' ns' : s < 1e-3 ? Math.round(s * 1e6) + ' µs' : s < 1 ? Math.round(s * 1e3) + ' ms' : Math.round(s) + ' s'; }
    function draw() {
      var c = C(), rh = 32, H = D.length * rh + 40, A = newSVG(svgWrap, container, H, 'Access time of each level of the memory hierarchy, logarithmic scale'), W = A.W, svg = A.svg, fs = A.fs;
      var L = 8, R = W - 90, lg0 = -10, lg1 = 2;
      function X(v) { return L + (Math.log10(v) - lg0) / (lg1 - lg0) * (R - L); }
      [-9, -6, -3, 0].forEach(function (e) { el('line', { x1: X(Math.pow(10, e)), y1: 4, x2: X(Math.pow(10, e)), y2: H - 30, stroke: c.border, 'stroke-dasharray': '3 3' }, svg); txt(svg, X(Math.pow(10, e)), H - 16, ['1 ns', '1 µs', '1 ms', '1 s'][[-9, -6, -3, 0].indexOf(e)], { size: fs(9.5), fill: c.muted }); });
      var cols = [c.key, c.accent, c.accent, c.accent, c.tip, '#d97706', '#be123c', '#64748b'];
      D.forEach(function (d, i) {
        var y = 4 + i * rh;
        txt(svg, L, y + 10, d[0] + ' · ' + d[2], { anchor: 'start', size: fs(9.5), fill: c.ink2 });
        el('rect', { x: L, y: y + 14, width: Math.max(3, X(d[1]) - L), height: 11, fill: cols[i], 'fill-opacity': 0.8, rx: 2 }, svg);
        txt(svg, X(d[1]) + 5, y + 24, human ? hfmt(d[1] / 0.3e-9) : rfmt(d[1]), { anchor: 'start', size: fs(9.5), fill: c.ink, weight: 600 });
      });
      out.innerHTML = human ? 'Scaled so that reading a register takes one second, a trip to main memory takes about <strong>five minutes</strong>, a flash read about <strong>three days</strong>, and a hard-disk read about <strong>ten months</strong>. Fetching a tape from a robot library would take thousands of years.' :
        'Each level down is larger, cheaper per byte and slower. The jump from DRAM to flash is about a thousandfold, and from flash to disk about a hundredfold.' +
        NOTE + 'Typical round numbers for a desktop or server around the mid-2020s; real values vary widely. Bars use a logarithmic scale.</span>';
    }
    sync();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-mem7'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'A row decoder with 10 address inputs can select one of…', options: ['10 rows', '100 rows', '1,024 rows', '20 rows'], answer: 2, explanation: '2¹⁰ = 1,024. That is why addressing a grid is so economical.' },
      { question: 'Why are memory arrays divided into many small subarrays?', options: ['To make them look neat', 'Because the delay of a wire grows with the square of its length, so long word and bit lines are too slow', 'To save address bits', 'For cooling'], answer: 1, explanation: 'Halving a wire’s length makes it four times faster; the cost is extra drivers and sense amplifiers.' },
      { question: 'With randomly scattered defects averaging λ per chip, the fraction of perfect chips is about…', options: ['1 − λ', 'e^(−λ)', '1/λ', 'λ²'], answer: 1, explanation: 'Poisson statistics. With λ = 3 that is only 5%.' },
      { question: 'How do memory chips survive manufacturing defects?', options: ['They are all perfect', 'Spare rows and columns replace faulty ones, selected by fuses after testing', 'They skip error correction', 'They run slower'], answer: 1, explanation: 'Redundancy was introduced in the late 1970s and is now universal.' },
      { question: 'Why are modern DRAM capacitors tall cylinders?', options: ['For mechanical strength', 'To get enough area, and so capacitance, on a tiny footprint', 'To reduce leakage to zero', 'To store more than one bit'], answer: 1, explanation: 'The area grows with height; a flat capacitor on the same footprint would give a hundredth of the capacitance.' },
      { question: 'What does a high-k dielectric do for a capacitor?', options: ['Makes it magnetic', 'Gives more capacitance for the same thickness, so the insulator can stay thick enough to block tunnelling', 'Lowers the voltage', 'Increases the resistance of the plates'], answer: 1, explanation: 'C = ε₀kA/t.' },
      { question: 'Who first wrote that a computer needs “a hierarchy of memories”?', options: ['Alan Turing', 'Burks, Goldstine and von Neumann (1946)', 'Gordon Moore', 'Maurice Wilkes'], answer: 1, explanation: 'Each level larger and less quickly accessible than the one before.' },
      { question: 'Reading an array of 8-byte numbers in order hits the cache about 7 times in 8 even with no reuse, because…', options: ['Of temporal locality', 'Each 64-byte cache line brings in 8 numbers at once (spatial locality)', 'The cache is magic', 'Of refresh'], answer: 1, explanation: 'One miss loads the next seven reads.' },
      { question: 'If an L1 hit takes 1 ns, a miss costs 80 ns more and the hit rate is 95%, the average access time is…', options: ['1 ns', '5 ns', '80 ns', '76 ns'], answer: 1, explanation: '1 + 0.05 × 80 = 5 ns.' },
      { question: 'What do through-silicon vias make possible?', options: ['Faster single transistors', 'Stacking chips with thousands of short vertical connections between them', 'Optical computing', 'Larger wafers'], answer: 1, explanation: 'Used in HBM, in stacked image sensors and in 3D packaging.' }
    ]);
  };
})();
