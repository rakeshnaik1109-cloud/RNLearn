/* ==========================================================================
   RNLearn — Materials That Remember (Memory, from Synapse to Silicon, Part 4)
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
  var MEM_PART = 4;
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
    { name: 'Magnetic recording', color: '#d97706' },
    { name: 'Understanding magnets', color: '#7c3aed' },
    { name: 'Charge and structure', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1898', icon: '📞', era: 0, sec: 1, title: 'The telegraphone', text: 'Valdemar Poulsen records sound as magnetisation along a steel wire.' },
    { year: '1907', icon: '🧭', era: 1, sec: 4, title: 'Domains', text: 'Pierre Weiss explains ferromagnetism with a molecular field and proposes magnetic domains.' },
    { year: '1919', icon: '🔊', era: 1, sec: 4, title: 'Barkhausen noise', text: 'Heinrich Barkhausen hears domain walls jumping as clicks in an amplified coil.' },
    { year: '1920', icon: '⚡', era: 2, sec: 6, title: 'Ferroelectricity', text: 'Joseph Valasek finds electric hysteresis in Rochelle salt.' },
    { year: '1925', icon: '↕️', era: 1, sec: 4, title: 'The Ising model', text: 'Ernst Ising studies a chain of up-or-down spins; Lars Onsager solves the two-dimensional version in 1944.' },
    { year: '1928', icon: '⚛️', era: 1, sec: 4, title: 'Exchange and tunnelling', text: 'Heisenberg explains ferromagnetism with the exchange interaction; Fowler and Nordheim explain field-driven tunnelling.' },
    { year: '1948', icon: '🧲', era: 1, sec: 5, title: 'Stoner–Wohlfarth', text: 'Edmund Stoner and Erich Wohlfarth calculate how a single-domain particle switches in a field.' },
    { year: '1949', icon: '🪨', era: 1, sec: 5, title: 'Néel relaxation', text: 'Louis Néel shows how small grains lose magnetisation by thermal activation, and how rocks keep it.' },
    { year: '1951', icon: '🍩', era: 0, sec: 3, title: 'Core memory', text: 'Jay Forrester describes coincident-current magnetic-core memory; it runs in Whirlwind in 1953.' },
    { year: '1956', icon: '💽', era: 0, sec: 5, title: 'The first hard disk', text: 'IBM’s RAMAC stores five million characters on fifty spinning disks, each 24 inches across.' },
    { year: '1967', icon: '🏝️', era: 2, sec: 7, title: 'The floating gate', text: 'Dawon Kahng and Simon Sze propose storing charge on an isolated gate inside a transistor.' },
    { year: '1968', icon: '💎', era: 2, sec: 8, title: 'Glass to crystal', text: 'Stanford Ovshinsky reports reversible electrical switching in disordered (glassy) materials.' },
    { year: '1988', icon: '📈', era: 0, sec: 5, title: 'Giant magnetoresistance', text: 'Fert and Grünberg discover GMR; read heads based on it ship in 1997.' },
    { year: '2011', icon: '🔬', era: 2, sec: 6, title: 'Ferroelectric hafnia', text: 'Thin films of doped hafnium oxide, already in every transistor gate, are found to be ferroelectric.' }
  ];
  FIG['fig-mem4-timeline'] = function (figEl) {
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
     Figure: tracing a hysteresis loop (Landau double well)
     ----------------------------------------------------------------------- */
  function landF(m, h) { return -0.5 * m * m + 0.25 * m * m * m * m - h * m; }
  function landRelax(m, h) { for (var i = 0; i < 4000; i++) { var g = -m + m * m * m - h; m -= 0.05 * g; if (Math.abs(g) < 1e-7) break; } return m; }
  FIG['fig-mem4-loop'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var h = 0, m = 1, hist = [[0, 1]], anim = null;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    var sl = FIG.slider(ctr, { id: 'mem4-l-h', label: 'Applied field h', min: -0.8, max: 0.8, step: 0.01, value: 0, onChange: function (v) { stopAnim(); setH(v); } });
    var row = div('', container); row.style.cssText = ROW_CSS;
    var bS = btn('Sweep a full loop', row), bC = btn('Clear the path', row);
    var out = div('', container); out.style.cssText = READ_CSS;
    var full = [];
    (function () { var mm = 1, hs = []; for (var x = 0; x <= 0.8; x += 0.01) hs.push(x); for (x = 0.8; x >= -0.8; x -= 0.01) hs.push(x); for (x = -0.8; x <= 0.8; x += 0.01) hs.push(x); hs.forEach(function (hh) { mm = landRelax(mm, hh); full.push([hh, mm]); }); })();
    function setH(v) { var steps = Math.max(1, Math.round(Math.abs(v - h) / 0.005)), h0 = h; for (var k = 1; k <= steps; k++) { h = h0 + (v - h0) * k / steps; m = landRelax(m, h); hist.push([h, m]); } if (hist.length > 3000) hist = hist.slice(-3000); draw(); }
    function stopAnim() { if (anim) { clearInterval(anim); anim = null; } }
    bS.addEventListener('click', function () {
      stopAnim(); var seq = [], x; for (x = h; x <= 0.8; x += 0.02) seq.push(x); for (x = 0.8; x >= -0.8; x -= 0.02) seq.push(x); for (x = -0.8; x <= 0; x += 0.02) seq.push(x); seq.push(0);
      var k = 0; anim = setInterval(function () { if (k >= seq.length) { stopAnim(); return; } setH(Math.round(seq[k++] * 100) / 100); }, 30);
    });
    bC.addEventListener('click', function () { hist = [[h, m]]; draw(); });
    function draw() {
      var c = C(), wide = (svgWrap.clientWidth || container.clientWidth || 600) >= 560, H = wide ? 250 : 470;
      var A = newSVG(svgWrap, container, H, 'Energy landscape and hysteresis loop'), W = A.W, svg = A.svg, fs = A.fs;
      var pw = wide ? (W - 20) / 2 : W, ph = wide ? H : H / 2;
      // energy panel
      var ax = axes(svg, c, fs, { L: 40, R: pw - 10, T: 12, B: ph - 40, x0: -1.8, x1: 1.8, y0: -1.2, y1: 1.6,
        xt: [[-1, '−1'], [0, '0'], [1, '+1']], xl: 'state m (down ← → up)', yl: 'energy' });
      var pts = []; for (var x = -1.8; x <= 1.8; x += 0.02) pts.push([x, Math.max(-1.2, Math.min(1.6, landF(x, h)))]);
      poly(svg, pts, ax.X, ax.Y, { stroke: c.accent, 'stroke-width': 2.2 });
      el('circle', { cx: ax.X(m), cy: ax.Y(landF(m, h)) - 9, r: 9, fill: c.warn, stroke: c.ink, 'stroke-width': 1 }, svg);
      // loop panel
      var ox = wide ? pw + 20 : 0, oy = wide ? 0 : ph;
      var bx = axes(svg, c, fs, { L: ox + 44, R: ox + pw - 10, T: oy + 12, B: oy + ph - 40, x0: -0.8, x1: 0.8, y0: -1.4, y1: 1.4,
        xt: [[-0.8, '−0.8'], [-0.385, '−h꜀'], [0, '0'], [0.385, '+h꜀'], [0.8, '0.8']], yt: [[-1, '−1'], [0, '0'], [1, '+1']], xl: 'applied field h', yl: 'state m' });
      poly(svg, full, bx.X, bx.Y, { stroke: c.faint, 'stroke-width': 1.2, 'stroke-dasharray': '4 3' });
      poly(svg, hist, bx.X, bx.Y, { stroke: c.accent, 'stroke-width': 2 });
      el('circle', { cx: bx.X(h), cy: bx.Y(m), r: 5.5, fill: c.warn }, svg);
      var valleys = (h > -0.3849 && h < 0.3849) ? 2 : 1;
      out.innerHTML = 'Field h = <strong>' + h.toFixed(2) + '</strong>, state m = <strong>' + (m > 0 ? '+' : '') + m.toFixed(2) + '</strong> (' + (m > 0 ? 'up' : 'down') + '). ' +
        (valleys === 2 ? 'Two valleys exist, so the ball stays wherever its history left it.' : 'Only one valley exists: the field has erased the other state.') +
        NOTE + 'F(m) = −m²/2 + m⁴/4 − hm. The valley vanishes at the coercive field h꜀ = 2/(3√3) ≈ 0.385. Dashed: the full loop.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: core memory plane
     ----------------------------------------------------------------------- */
  FIG['fig-mem4-core'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var NN = 4, bits = [1, 0, 0, 1, 0, 1, 1, 0, 0, 0, 1, 0, 1, 0, 0, 1], R = 1, Cc = 2, f = 0.6, last = null, flash = [], sense = null;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'mem4-c-f', label: 'Current per wire (fraction of the switching current)', min: 0.2, max: 1.2, step: 0.05, value: f, onChange: function (v) { f = v; draw(); } });
    var row = div('', container); row.style.cssText = ROW_CSS;
    var bW1 = btn('Write 1', row), bW0 = btn('Write 0', row), bR = btn('Read (destructive)', row), bRR = btn('Read and restore', row);
    var out = div('', container); out.style.cssText = READ_CSS;
    function drive(i) { var r = Math.floor(i / NN), cc = i % NN; return (r === R ? f : 0) + (cc === Cc ? f : 0); }
    function write(v) {
      flash = []; var changed = 0, disturbed = 0, sel = R * NN + Cc, was = bits[sel];
      for (var i = 0; i < NN * NN; i++) if (drive(i) >= 0.999 && bits[i] !== v) { bits[i] = v; flash.push(i); if (i === sel) changed++; else disturbed++; }
      return { was: was, changed: changed, disturbed: disturbed, sel: sel };
    }
    bW1.addEventListener('click', function () { var r = write(1); sense = null; last = msgW(1, r); draw(); });
    bW0.addEventListener('click', function () { var r = write(0); sense = null; last = msgW(0, r); draw(); });
    function doRead(restore) {
      var r = write(0), sel = r.sel, ok = 2 * f >= 0.999;
      sense = r.changed ? 1 : 0;
      var m = !ok ? '<strong>Nothing switched:</strong> the selected core received only ' + Math.round(2 * f * 100) + '% of its switching current, so the sense wire stays quiet whatever the bit is. ' :
        '<strong>Read: ' + sense + '.</strong> ' + (sense ? 'The core flipped from 1 to 0, inducing a pulse on the sense wire.' : 'The core was already 0, so it did not flip and the sense wire stayed quiet.');
      if (ok && sense && restore) { write(1); m += ' The controller then wrote the 1 back.'; }
      else if (ok && sense) m += ' The bit is now 0: reading destroyed it.';
      if (r.disturbed) m += ' <strong>' + r.disturbed + ' other core' + (r.disturbed > 1 ? 's' : '') + ' on the same row or column also switched</strong>: the half-current is too big.';
      last = m; draw();
    }
    bR.addEventListener('click', function () { doRead(false); });
    bRR.addEventListener('click', function () { doRead(true); });
    function msgW(v, r) {
      if (2 * f < 0.999) return '<strong>Write failed:</strong> the selected core received only ' + Math.round(2 * f * 100) + '% of its switching current.';
      var m = r.changed ? 'Core (row ' + (R + 1) + ', column ' + (Cc + 1) + ') switched to ' + v + '.' : 'Core (row ' + (R + 1) + ', column ' + (Cc + 1) + ') already held ' + v + '.';
      if (r.disturbed) m += ' <strong>But ' + r.disturbed + ' half-selected core' + (r.disturbed > 1 ? 's' : '') + ' switched too</strong>: with each wire at ' + Math.round(f * 100) + '%, a single wire alone can switch a core.';
      else m += ' The six other cores on that row and column felt only ' + Math.round(f * 100) + '% and kept their bits.';
      return m;
    }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 10, 'Core memory plane'), W = A.W, fs = A.fs;
      svgWrap.innerHTML = '';
      var cell = Math.min(78, (W - 70) / NN), H = cell * NN + 50, x0 = (W - cell * NN) / 2 + 12, y0 = 28;
      var svg = FIG.createSVG(svgWrap, W, H, 'Four by four grid of magnetic cores with row and column wires');
      for (var k = 0; k < NN; k++) {
        var yy = y0 + (k + 0.5) * cell, xx = x0 + (k + 0.5) * cell;
        el('line', { x1: x0 - 14, y1: yy, x2: x0 + NN * cell + 6, y2: yy, stroke: k === R ? '#dc2626' : c.faint, 'stroke-width': k === R ? 1.5 + 3 * f : 1.2 }, svg);
        el('line', { x1: xx, y1: y0 - 14, x2: xx, y2: y0 + NN * cell + 6, stroke: k === Cc ? '#2563eb' : c.faint, 'stroke-width': k === Cc ? 1.5 + 3 * f : 1.2 }, svg);
        (function (k) {
          var gr = el('g', { tabindex: 0, role: 'button', 'aria-label': 'Select row ' + (k + 1), style: 'cursor:pointer' }, svg);
          el('rect', { x: x0 - 34, y: y0 + k * cell + cell / 2 - 10, width: 20, height: 20, rx: 4, fill: k === R ? '#dc2626' : c.raised, stroke: c.border }, gr);
          txt(gr, x0 - 24, y0 + k * cell + cell / 2 + 4, String(k + 1), { size: fs(10), weight: 700, fill: k === R ? '#fff' : c.ink2 });
          keyClick(gr, function () { R = k; flash = []; draw(); });
          var gc = el('g', { tabindex: 0, role: 'button', 'aria-label': 'Select column ' + (k + 1), style: 'cursor:pointer' }, svg);
          el('rect', { x: x0 + k * cell + cell / 2 - 10, y: 2, width: 20, height: 20, rx: 4, fill: k === Cc ? '#2563eb' : c.raised, stroke: c.border }, gc);
          txt(gc, x0 + k * cell + cell / 2, 16, String(k + 1), { size: fs(10), weight: 700, fill: k === Cc ? '#fff' : c.ink2 });
          keyClick(gc, function () { Cc = k; flash = []; draw(); });
        })(k);
      }
      for (var i = 0; i < NN * NN; i++) {
        var r = Math.floor(i / NN), cc = i % NN, cx = x0 + (cc + 0.5) * cell, cy = y0 + (r + 0.5) * cell, rr = cell * 0.26;
        var g = el('g', { transform: 'rotate(-45 ' + cx + ' ' + cy + ')' }, svg);
        el('ellipse', { cx: cx, cy: cy, rx: rr, ry: rr * 0.55, fill: 'none', stroke: bits[i] ? '#7c3aed' : c.muted, 'stroke-width': rr * 0.32, opacity: bits[i] ? 1 : 0.55 }, g);
        if (flash.indexOf(i) >= 0) el('ellipse', { cx: cx, cy: cy, rx: rr * 1.35, ry: rr * 0.9, fill: 'none', stroke: (r === R && cc === Cc) ? c.tip : '#dc2626', 'stroke-width': 2, 'stroke-dasharray': '3 2' }, g);
        txt(svg, cx + rr * 0.9, cy + rr * 1.05, String(bits[i]), { size: fs(9.5), weight: 700, fill: bits[i] ? '#7c3aed' : c.muted });
      }
      var tot = Math.round(2 * f * 100), half = Math.round(f * 100);
      out.innerHTML = (last ? last + '<br>' : '') + 'Selected core: row ' + (R + 1) + ', column ' + (Cc + 1) + ' (tap the numbered tabs to change). It receives <strong>' + tot + '%</strong> of the switching current; half-selected cores receive <strong>' + half + '%</strong>.' +
        NOTE + 'Purple ring = 1, grey = 0. A dashed outline marks cores that just switched (green: the selected core; red: an unwanted disturbance). Each wire’s thickness shows its current.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: 2D Ising magnet (Metropolis)
     ----------------------------------------------------------------------- */
  FIG['fig-mem4-ising'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var L = 72, T = 1.8, hF = 0, s = new Int8Array(L * L), running = false, visible = false, raf = null, sweeps = 0;
    var seed = 99;
    function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
    function randomise() { for (var i = 0; i < L * L; i++) s[i] = rnd() < 0.5 ? 1 : -1; sweeps = 0; }
    function allUp() { for (var i = 0; i < L * L; i++) s[i] = 1; sweeps = 0; }
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'mem4-i-t', label: 'Temperature (units of J/k)', min: 0.5, max: 4.5, step: 0.05, value: T, onChange: function (v) { T = v; } });
    FIG.slider(ctr, { id: 'mem4-i-h', label: 'Applied field (units of J)', min: -1, max: 1, step: 0.05, value: hF, onChange: function (v) { hF = v; } });
    var row = div('', container); row.style.cssText = ROW_CSS;
    var bRand = btn('Start hot (random)', row), bUp = btn('Start all up', row), bRun = btn('Pause', row);
    var cwrap = div('', container); cwrap.style.cssText = 'display:flex;justify-content:center;';
    var cv = document.createElement('canvas'); cwrap.appendChild(cv);
    cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Simulated 2D magnet: dark pixels point up, light pixels down');
    var out = div('', container); out.style.cssText = READ_CSS;
    var S = 300, dpr = 1, img = null, off = document.createElement('canvas'); off.width = L; off.height = L;
    function size() { S = Math.max(240, Math.min(380, (cwrap.clientWidth || container.clientWidth || 360) - 4)); dpr = window.devicePixelRatio || 1; cv.width = Math.round(S * dpr); cv.height = Math.round(S * dpr); cv.style.width = S + 'px'; cv.style.height = S + 'px'; }
    function sweep() {
      for (var k = 0; k < L * L; k++) {
        var i = (rnd() * L * L) | 0, x = i % L, y = (i / L) | 0;
        var nb = s[y * L + (x + 1) % L] + s[y * L + (x + L - 1) % L] + s[((y + 1) % L) * L + x] + s[((y + L - 1) % L) * L + x];
        var dE = 2 * s[i] * (nb + hF);
        if (dE <= 0 || rnd() < Math.exp(-dE / T)) s[i] = -s[i];
      }
      sweeps++;
    }
    function render() {
      var octx = off.getContext('2d'); if (!img) img = octx.createImageData(L, L);
      var dark = document.documentElement.getAttribute('data-theme') === 'dark' || (document.body.className || '').indexOf('dark') >= 0;
      var up = [27, 73, 101], dn = dark ? [60, 64, 74] : [236, 233, 225];
      var M = 0;
      for (var i = 0; i < L * L; i++) { var col = s[i] > 0 ? up : dn; img.data[4 * i] = col[0]; img.data[4 * i + 1] = col[1]; img.data[4 * i + 2] = col[2]; img.data[4 * i + 3] = 255; M += s[i]; }
      octx.putImageData(img, 0, 0);
      var ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false; ctx.drawImage(off, 0, 0, cv.width, cv.height);
      M /= L * L;
      bRun.textContent = running ? 'Pause' : 'Run';
      out.innerHTML = 'Temperature <strong>' + T.toFixed(2) + '</strong> (' + (T < 2.269 ? 'below' : 'above') + ' T꜀ ≈ 2.27), field <strong>' + hF.toFixed(2) + '</strong>. Net magnetisation <strong>' + (M >= 0 ? '+' : '') + M.toFixed(2) + '</strong> after ' + sweeps + ' sweeps. ' +
        (T < 2.269 ? (Math.abs(M) > 0.8 ? 'Ordered: nearly all moments agree, and the magnet holds its direction.' : 'Domains are competing; their walls move slowly, shrinking curved domains.') : 'Too hot: thermal noise breaks up any order, so the magnet cannot remember.') +
        NOTE + 'Dark: up. Light: down. Each sweep gives every moment one chance to flip, with the Metropolis rule. 72 × 72 moments with wrap-around edges.</span>';
    }
    function loop() { if (!running || !visible) { raf = null; return; } sweep(); sweep(); render(); raf = requestAnimationFrame(loop); }
    function go() { if (!raf && running && visible) raf = requestAnimationFrame(loop); }
    bRand.addEventListener('click', function () { randomise(); running = true; render(); go(); });
    bUp.addEventListener('click', function () { allUp(); running = true; render(); go(); });
    bRun.addEventListener('click', function () { running = !running; render(); go(); });
    randomise(); size(); render(); running = true;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { es.forEach(function (e) { visible = e.isIntersecting; go(); }); }, { threshold: 0.1 }).observe(cv);
    } else { visible = true; go(); }
    onResize(function () { size(); render(); });
    onTheme(render);
  };

  /* -----------------------------------------------------------------------
     Figure: Stoner–Wohlfarth grain
     ----------------------------------------------------------------------- */
  function swE(t, h, psi) { var s = Math.sin(t); return s * s - 2 * h * Math.cos(t - psi); }
  function swRelax(t, h, psi) { for (var i = 0; i < 20000; i++) { var g = Math.sin(2 * t) + 2 * h * Math.sin(t - psi); t -= 0.01 * g; if (Math.abs(g) < 1e-9) break; } return t; }
  FIG['fig-mem4-sw'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var h = 0, psiD = 0, kv = 60, th = 0;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'mem4-s-h', label: 'Field H/H_K (negative = against the bit)', min: -1.2, max: 1.2, step: 0.01, value: h, onChange: function (v) { var n = Math.max(1, Math.round(Math.abs(v - h) / 0.005)), h0 = h; for (var k = 1; k <= n; k++) th = swRelax(th, h0 + (v - h0) * k / n, psiD * Math.PI / 180); h = v; draw(); } });
    FIG.slider(ctr, { id: 'mem4-s-p', label: 'Field angle from the easy axis', min: 0, max: 90, step: 5, value: psiD, unit: '°', onChange: function (v) { psiD = v; th = swRelax(th, h, psiD * Math.PI / 180); draw(); } });
    FIG.slider(ctr, { id: 'mem4-s-k', label: 'Grain size: barrier KV at zero field', min: 10, max: 120, step: 5, value: kv, unit: 'kT', onChange: function (v) { kv = v; draw(); } });
    var row = div('', container); row.style.cssText = ROW_CSS;
    var bReset = btn('Reset: magnetisation up, no field', row);
    bReset.addEventListener('click', function () { th = 0; h = 0; var s = container.querySelector('#mem4-s-h'); if (s) { s.value = 0; s.dispatchEvent(new Event('input')); } th = 0; draw(); });
    var out = div('', container); out.style.cssText = READ_CSS;
    function barrier(t0, hh, psi) {
      var e0 = swE(t0, hh, psi), best = Infinity;
      [1, -1].forEach(function (dir) {
        var mx = e0, t = t0, prev = e0, rising = true, found = false;
        for (var k = 1; k <= 720; k++) {
          t = t0 + dir * k * Math.PI / 360; var e = swE(t, hh, psi);
          if (e > mx) mx = e;
          if (e < prev) rising = false;
          if (!rising && e > prev + 1e-12) { found = true; break; }
          prev = e;
        }
        if (found && mx > e0) {
          var tm = swRelax(t, hh, psi);
          var d = Math.cos(tm - t0);
          if (d < 0.999) best = Math.min(best, mx - e0);
        }
      });
      return best;
    }
    function draw() {
      var psi = psiD * Math.PI / 180, c = C(), A = newSVG(svgWrap, container, 250, 'Energy of a magnetic grain against magnetisation angle'), W = A.W, svg = A.svg, fs = A.fs;
      var inset = Math.min(120, W * 0.26), L0 = inset + 54;
      var ax = axes(svg, c, fs, { L: L0, R: W - 12, T: 12, B: 200, x0: -180, x1: 180, y0: -2.6, y1: 3.6,
        xt: [[-180, '−180°'], [-90, '−90°'], [0, '0°'], [90, '90°'], [180, '180°']], xl: 'direction of magnetisation θ', yl: 'energy / KV' });
      var pts = []; for (var d = -180; d <= 180; d += 1) pts.push([d, swE(d * Math.PI / 180, h, psi)]);
      poly(svg, pts, ax.X, ax.Y, { stroke: c.accent, 'stroke-width': 2.2 });
      var tdeg = ((th * 180 / Math.PI + 540) % 360) - 180;
      el('circle', { cx: ax.X(tdeg), cy: ax.Y(swE(th, h, psi)) - 8, r: 8, fill: c.warn, stroke: c.ink }, svg);
      // inset picture
      var cx = inset / 2 + 8, cy = 106, R0 = inset * 0.42;
      el('ellipse', { cx: cx, cy: cy, rx: R0, ry: R0 * 0.55, fill: c.raised, stroke: c.border }, svg);
      el('line', { x1: cx - R0 - 6, y1: cy, x2: cx + R0 + 6, y2: cy, stroke: c.faint, 'stroke-dasharray': '4 3' }, svg);
      txt(svg, cx, cy + R0 * 0.55 + 16, 'easy axis', { size: fs(9), fill: c.muted });
      var ux = Math.cos(th), uy = -Math.sin(th);
      el('line', { x1: cx - ux * R0 * 0.7, y1: cy - uy * R0 * 0.7, x2: cx + ux * R0 * 0.7, y2: cy + uy * R0 * 0.7, stroke: '#7c3aed', 'stroke-width': 4, 'stroke-linecap': 'round' }, svg);
      el('circle', { cx: cx + ux * R0 * 0.7, cy: cy + uy * R0 * 0.7, r: 5, fill: '#7c3aed' }, svg);
      if (Math.abs(h) > 0.005) {
        var fx = Math.cos(psi) * Math.sign(h), fy = -Math.sin(psi) * Math.sign(h), len = Math.min(1.2, Math.abs(h)) * R0;
        el('line', { x1: cx, y1: cy - R0 - 14, x2: cx + fx * len, y2: cy - R0 - 14 + fy * len * 0.6, stroke: '#dc2626', 'stroke-width': 2.5 }, svg);
        txt(svg, cx, cy - R0 - 22, 'field', { size: fs(9), fill: '#dc2626' });
      }
      var b = barrier(th, h, psi), up = Math.cos(th) > 0;
      var msg = 'Magnetisation points <strong>' + (up ? 'up' : 'down') + '</strong> (θ ≈ ' + Math.round(tdeg) + '°). ';
      if (!isFinite(b)) msg += '<strong>Only one stable direction exists at this field</strong>: the other has been erased.';
      else { var bk = b * kv, tau = 1e-9 * Math.exp(Math.min(700, bk)); msg += 'Barrier to flipping: <strong>' + b.toFixed(2) + ' KV = ' + Math.round(bk) + ' kT</strong>, so thermal noise would flip it in about <strong>' + duration(tau) + '</strong>.'; }
      out.innerHTML = msg + NOTE + 'E/KV = sin²θ − 2(H/H_K) cos(θ − ψ). Along the easy axis the grain flips at H = H_K; at 45° it flips at half that.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Preisach model of a ferroelectric
     ----------------------------------------------------------------------- */
  FIG['fig-mem4-preisach'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var NX = 20, NY = 15, N = NX * NY, al = [], be = [], st = [], E = 0, hist = [], anim = null;
    var seed = 31;
    function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
    function gauss() { var u = rnd() || 1e-9, v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
    for (var i = 0; i < N; i++) { var cc = 0.15 * gauss(), w = Math.abs(0.55 + 0.22 * gauss()) + 0.05; al.push(cc + w); be.push(cc - w); st.push(rnd() < 0.5 ? 1 : -1); }
    function P() { var s = 0; for (var i = 0; i < N; i++) s += st[i]; return s / N; }
    function applyE(v) {
      if (v > E) { for (var i = 0; i < N; i++) if (al[i] <= v) st[i] = 1; }
      else if (v < E) { for (i = 0; i < N; i++) if (be[i] >= v) st[i] = -1; }
      E = v; hist.push([E, P()]); if (hist.length > 4000) hist.shift();
    }
    function path(v) { var n = Math.max(1, Math.round(Math.abs(v - E) / 0.01)), e0 = E; for (var k = 1; k <= n; k++) applyE(e0 + (v - e0) * k / n); }
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    var slEl;
    FIG.slider(ctr, { id: 'mem4-p-e', label: 'Applied electric field (arbitrary units)', min: -1.6, max: 1.6, step: 0.02, value: 0, onChange: function (v) { stop(); path(v); draw(); } });
    var row = div('', container); row.style.cssText = ROW_CSS;
    var bF = btn('Full loop', row), bM = btn('Minor loop', row), bD = btn('Demagnetise', row), bC = btn('Clear the trace', row);
    var out = div('', container); out.style.cssText = READ_CSS;
    function stop() { if (anim) { clearInterval(anim); anim = null; } }
    function run(targets) {
      stop(); var seq = []; var cur = E;
      targets.forEach(function (t) { var n = Math.max(1, Math.round(Math.abs(t - cur) / 0.04)); for (var k = 1; k <= n; k++) seq.push(cur + (t - cur) * k / n); cur = t; });
      var k = 0; anim = setInterval(function () { if (k >= seq.length) { stop(); draw(); return; } path(seq[k++]); draw(); }, 25);
    }
    bF.addEventListener('click', function () { run([1.6, -1.6, 1.6, 0]); });
    bM.addEventListener('click', function () { run([1.6, -0.35, 0.35, -0.35, 0]); });
    bD.addEventListener('click', function () { var t = [], a = 1.6; for (var k = 0; k < 26; k++) { t.push(k % 2 ? -a : a); a *= 0.84; } t.push(0); run(t); });
    bC.addEventListener('click', function () { hist = [[E, P()]]; draw(); });
    function draw() {
      var c = C(), wide = (svgWrap.clientWidth || container.clientWidth || 600) >= 560, gridW = wide ? 200 : Math.min(260, (svgWrap.clientWidth || 320) - 20);
      var cs = gridW / NX, gridH = cs * NY, H = wide ? 250 : 250 + gridH + 16;
      var A = newSVG(svgWrap, container, H, 'Polarisation against field, and the state of each switching region'), W = A.W, svg = A.svg, fs = A.fs;
      var R = wide ? W - gridW - 30 : W - 12;
      var ax = axes(svg, c, fs, { L: 50, R: R, T: 12, B: 206, x0: -1.6, x1: 1.6, y0: -1.15, y1: 1.15,
        xt: [[-1.5, '−1.5'], [-0.75, '−0.75'], [0, '0'], [0.75, '0.75'], [1.5, '1.5']], yt: [[-1, '−1'], [0, '0'], [1, '+1']], xl: 'applied field', yl: 'polarisation' });
      el('line', { x1: ax.X(0), y1: 12, x2: ax.X(0), y2: 206, stroke: c.border }, svg);
      if (hist.length > 1) poly(svg, hist, ax.X, ax.Y, { stroke: c.accent, 'stroke-width': 1.8 });
      el('circle', { cx: ax.X(E), cy: ax.Y(P()), r: 6, fill: c.warn }, svg);
      var gx = wide ? W - gridW - 10 : (W - gridW) / 2, gy = wide ? 20 : 250;
      for (var i = 0; i < N; i++) el('rect', { x: gx + (i % NX) * cs + 0.5, y: gy + Math.floor(i / NX) * cs + 0.5, width: cs - 1, height: cs - 1, fill: st[i] > 0 ? '#0e7490' : c.raised, stroke: st[i] > 0 ? 'none' : c.border, 'stroke-width': 0.5 }, svg);
      var p = P();
      out.innerHTML = 'Field <strong>' + E.toFixed(2) + '</strong>, polarisation <strong>' + (p >= 0 ? '+' : '') + p.toFixed(2) + '</strong>: ' + Math.round((p + 1) / 2 * N) + ' of ' + N + ' regions point up. ' +
        (Math.abs(E) < 0.03 ? (Math.abs(p) > 0.8 ? 'At zero field the material keeps nearly its full polarisation: a stored bit.' : Math.abs(p) < 0.1 ? 'At zero field the material is nearly unpolarised.' : 'At zero field it holds an intermediate level, set by its history.') : '') +
        NOTE + 'Each region switches up when the field exceeds its own upper threshold and down below its lower one (Preisach, 1935). Teal: up.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: tunnelling through an oxide (WKB)
     ----------------------------------------------------------------------- */
  function wkbT(phi, d, F) {
    var n = 400, s = 0, dx = d / n;
    for (var i = 0; i < n; i++) { var x = (i + 0.5) * dx, U = phi - F * x; if (U > 0) s += Math.sqrt(U) * dx; }
    return Math.exp(-7.24 * s);
  }
  FIG['fig-mem4-tunnel'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var d = 6, Fm = 0, phi = 3.1;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'mem4-t-d', label: 'Oxide thickness', min: 1, max: 10, step: 0.1, value: d, unit: 'nm', onChange: function (v) { d = v; draw(); } });
    FIG.slider(ctr, { id: 'mem4-t-f', label: 'Electric field across the oxide', min: 0, max: 14, step: 0.2, value: Fm, unit: 'MV/cm', onChange: function (v) { Fm = v; draw(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'Energy band diagram of an electron facing an oxide barrier'), W = A.W, svg = A.svg, fs = A.fs;
      var F = Fm * 0.1, drop = F * d, ymin = Math.min(-1, -drop - 0.5);
      var ax = axes(svg, c, fs, { L: 48, R: W - 12, T: 14, B: 200, x0: -3, x1: 13, y0: Math.max(-14, ymin), y1: 4,
        xt: [[0, '0'], [5, '5'], [10, '10 nm']], yt: [[0, '0'], [3.1, '3.1 eV']], xl: 'position (nm)', yl: 'electron energy (eV)' });
      var yb = Math.max(-14, ymin);
      el('rect', { x: ax.X(-3), y: ax.Y(0), width: ax.X(0) - ax.X(-3), height: ax.Y(yb) - ax.Y(0), fill: '#2563eb', 'fill-opacity': 0.25 }, svg);
      txt(svg, (ax.X(-3) + ax.X(0)) / 2, ax.Y(0) + 16, 'silicon', { size: fs(9.5), fill: c.ink2 });
      var right = -drop;
      el('rect', { x: ax.X(d), y: ax.Y(Math.max(yb, right)), width: ax.X(13) - ax.X(d), height: Math.max(0, ax.Y(yb) - ax.Y(Math.max(yb, right))), fill: '#7c3aed', 'fill-opacity': 0.22 }, svg);
      txt(svg, (ax.X(d) + ax.X(13)) / 2, Math.min(ax.Y(Math.max(yb, right)) + 16, 196), 'floating gate', { size: fs(9.5), fill: c.ink2 });
      el('path', { d: 'M ' + ax.X(0) + ' ' + ax.Y(yb) + ' L ' + ax.X(0) + ' ' + ax.Y(phi) + ' L ' + ax.X(d) + ' ' + ax.Y(Math.max(yb, phi - drop)) + ' L ' + ax.X(d) + ' ' + ax.Y(yb) + ' Z', fill: c.raised, stroke: c.ink2, 'stroke-width': 1.5 }, svg);
      txt(svg, ax.X(d / 2), ax.Y(yb) - 8, 'oxide', { size: fs(9.5), fill: c.muted });
      var xe = F > 0 ? Math.min(d, phi / F) : d;
      el('line', { x1: ax.X(0), y1: ax.Y(0), x2: ax.X(xe), y2: ax.Y(0), stroke: c.warn, 'stroke-width': 2, 'stroke-dasharray': '4 3' }, svg);
      el('circle', { cx: ax.X(-0.6), cy: ax.Y(0) - 7, r: 6, fill: c.ink }, svg);
      var T = wkbT(phi, d, F), tau = 1 / (1e14 * T);
      var regime = F * d >= phi ? 'Fowler–Nordheim: the barrier is a triangle only ' + xe.toFixed(1) + ' nm thick at the electron’s energy, so the oxide’s total thickness hardly matters.' :
        F > 0 ? 'The field tilts the barrier, but the electron still has to tunnel through all ' + d.toFixed(1) + ' nm.' : 'Direct tunnelling through the full rectangular barrier.';
      out.innerHTML = 'Tunnelling probability per attempt ≈ <strong>' + (T > 1e-300 ? sci(T, 2) : 'below 10⁻³⁰⁰') + '</strong>. One electron would take about <strong>' + duration(tau) + '</strong> to get through. ' + regime +
        NOTE + 'WKB estimate: T = exp(−2∫κ dx), barrier 3.1 eV (silicon to silicon dioxide), effective mass 0.5 mₑ, 10¹⁴ attempts per second. Real oxides also leak through defects.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-mem4'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'What property lets a material remember without power?', options: ['High conductivity', 'Hysteresis: stable states separated by a barrier', 'Transparency', 'Low density'], answer: 1, explanation: 'Its state depends on its history, because a barrier keeps it in whichever valley it was left in.' },
      { question: 'The coercive field of a magnet is…', options: ['The field it produces', 'The reverse field needed to flip it', 'Its temperature', 'Always zero'], answer: 1, explanation: 'High coercivity resists erasure but needs a strong write field.' },
      { question: 'Why could core memory select one core in a grid using only row and column wires?', options: ['Each core had its own wire', 'Cores had square loops: half the switching current did nothing, the sum of two halves flipped it', 'It used light', 'It read all cores at once'], answer: 1, explanation: 'Coincident-current selection.' },
      { question: 'What makes neighbouring spins in iron line up?', options: ['Gravity', 'The exchange interaction, from the Pauli principle and electron repulsion', 'Their magnetic attraction alone', 'The Earth’s field'], answer: 1, explanation: 'Heisenberg, 1928. Magnetic dipole forces are far too weak.' },
      { question: 'Why is an ordinary iron nail usually not a magnet?', options: ['Iron is not magnetic', 'Its domains point in different directions and cancel', 'It is above its Curie temperature', 'Nails are made of copper'], answer: 1, explanation: 'Weiss, 1907.' },
      { question: 'The energy barrier of a single-domain grain is about…', options: ['KV, anisotropy energy density times volume', 'kT', 'Its mass times g', 'Independent of size'], answer: 0, explanation: 'So halving the diameter cuts the barrier eightfold.' },
      { question: 'Heat-assisted magnetic recording works by…', options: ['Melting the disk', 'Briefly heating each spot so a very stable material can be written, then letting it cool', 'Heating the read head', 'Cooling the disk'], answer: 1, explanation: 'It lowers the barrier only while writing.' },
      { question: 'In a ferroelectric like BaTiO₃, the bit is stored in…', options: ['The colour of the crystal', 'Which way small ions are displaced in their cages (electric polarisation)', 'Trapped electrons', 'Magnetic spins'], answer: 1, explanation: 'Two valleys for the ion position give reversible polarisation.' },
      { question: 'Every extra nanometre of silicon dioxide reduces direct tunnelling by roughly…', options: ['2 times', '10 times', '400,000 times', 'Nothing'], answer: 2, explanation: '2κ ≈ 13 nm⁻¹, and e¹³ ≈ 4 × 10⁵.' },
      { question: 'Fowler–Nordheim tunnelling writes flash memory because…', options: ['It works at any voltage', 'A strong field makes the barrier triangular and thin at the electron’s energy', 'It heats the oxide', 'It uses magnets'], answer: 1, explanation: 'About 20 V writes in microseconds; a few volts leave the cell alone for years.' }
    ]);
  };
})();
