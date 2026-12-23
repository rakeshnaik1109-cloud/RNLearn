/* ==========================================================================
   RNLearn — The Living Planet | Ice Ages and Orbital Cycles, Part 9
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

  /* The Living Planet shared helpers */
  function sg(x, d) { return num(x, d === undefined ? 2 : d); }
  function supN(n) { return String(n).split('').map(function (d) { return d === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]; }).join(''); }
  function heatCol(t) { t = Math.max(0, Math.min(1, t)); return 'rgb(' + Math.round(37 + 183 * t) + ',' + Math.round(99 - 61 * t) + ',' + Math.round(235 - 197 * t) + ')'; }
  function spreadLabels(ys, gap, lo, hi) { var idx = ys.map(function (y, i) { return i; }).sort(function (a, b) { return ys[a] - ys[b]; }), out = ys.slice(); for (var it = 0; it < 60; it++) { for (var k = 1; k < idx.length; k++) { var a = idx[k - 1], b = idx[k]; if (out[b] - out[a] < gap) { var m = (out[a] + out[b]) / 2; out[a] = m - gap / 2; out[b] = m + gap / 2; } } idx.forEach(function (i) { out[i] = Math.max(lo, Math.min(hi, out[i])); }); } return out; }

  /* Series map */
  var SER_PART = 9;
  var SER_SLUGS = ['inside-the-earth', 'the-rock-cycle-and-deep-time', 'drifting-continents', 'earthquakes-and-seismic-waves', 'volcanoes-and-hotspots', 'mountains-rivers-and-erosion', 'the-moving-ocean', 'the-carbon-cycle', 'ice-ages-and-orbital-cycles', 'a-planet-shaped-by-life'];
  var SER_PARTS = [
    ['Inside the Earth', 'Crust, mantle and core, seismic waves as probes, density, pressure and the heat within.'],
    ['The Rock Cycle and Deep Time', 'Steno’s layers, Hutton’s unconformity, rock types, fossils and radiometric dating.'],
    ['Drifting Continents', 'Wegener’s idea, seafloor spreading, magnetic stripes and the theory of plate tectonics.'],
    ['Earthquakes and Seismic Waves', 'Faults and elastic rebound, P and S waves, locating quakes, magnitude and frequency.'],
    ['Volcanoes and Hotspots', 'Magma and viscosity, eruption styles, explosivity, hotspots and volcanoes that cool the climate.'],
    ['Mountains, Rivers and Erosion', 'Isostasy, uplift against erosion, rivers, glaciers and how landscapes are carved.'],
    ['The Moving Ocean', 'Winds and the Coriolis effect, Ekman transport, gyres, the overturning circulation and tides.'],
    ['The Carbon Cycle', 'Fast and slow carbon, the oceans as a sink, the weathering thermostat and the Keeling curve.'],
    ['Ice Ages and Orbital Cycles', 'Agassiz’s ice age, Milankovitch cycles, ocean sediments and ice-core records.'],
    ['A Planet Shaped by Life', 'Oxygen, snowball Earth, mass extinctions and a planet changed by one species.']
  ];
  var SER_SHORT = ['Interior', 'Rocks', 'Plates', 'Quakes', 'Volcanoes', 'Landscapes', 'Ocean', 'Carbon', 'Ice ages', 'Life'];
  var SER_GROUPS = [[0, '#b45309', 'Brown: the solid Earth (Parts 1–3).'], [3, '#dc2626', 'Red: the active surface (4–6).'], [6, '#0e7490', 'Teal: ocean, air, ice and life (7–10).']];
  FIG['fig-lp-map'] = function (figEl) {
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
    { name: 'Discovering ice ages', color: '#b45309' },
    { name: 'The astronomical theory', color: '#dc2626' },
    { name: 'Records of the past', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1837', icon: '🧊', era: 0, sec: 3, title: 'Agassiz’s ice age', text: 'Louis Agassiz argues that great ice sheets once covered much of Europe, leaving boulders, scratched rocks and moraines far from today’s glaciers.' },
    { year: '1875', icon: '🪐', era: 1, sec: 4, title: 'Croll', text: 'James Croll, a self-taught Scot, proposes that changes in the Earth’s orbit trigger ice ages.' },
    { year: '1941', icon: '☀️', era: 1, sec: 5, title: 'Milankovitch’s canon', text: 'Milutin Milanković completes his calculations of sunshine at each latitude over the last 600,000 years.' },
    { year: '1955', icon: '🐚', era: 2, sec: 6, title: 'Emiliani’s shells', text: 'Cesare Emiliani measures oxygen isotopes in fossil plankton shells and finds many more glacial cycles than geologists had recognised.' },
    { year: '1967', icon: '⚖️', era: 2, sec: 6, title: 'Ice volume, not temperature', text: 'Nicholas Shackleton shows that the isotope signal mostly records the volume of ice on land.' },
    { year: '1976', icon: '🥁', era: 2, sec: 6, title: 'The pacemaker', text: 'James Hays, John Imbrie and Nicholas Shackleton find the orbital periods in deep-sea records: the orbit paces the ice ages.' },
    { year: '1999', icon: '🫧', era: 2, sec: 7, title: 'Vostok', text: 'The Vostok ice core shows carbon dioxide and Antarctic temperature rising and falling together over four glacial cycles.' },
    { year: '2004', icon: '🇦🇶', era: 2, sec: 7, title: 'EPICA', text: 'The EPICA Dome C core extends the record to eight glacial cycles, about 740,000 years.' }
  ];
  FIG['fig-lp9-timeline'] = function (figEl) {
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

  function lp9e(t) { return 0.028 + 0.012 * Math.cos(2 * Math.PI * t / 95) + 0.009 * Math.cos(2 * Math.PI * t / 124 + 1) + 0.008 * Math.cos(2 * Math.PI * t / 405 + 2); }
  function lp9ob(t) { return 23.3 + 1.1 * Math.cos(2 * Math.PI * t / 41 + 0.4); }
  function lp9pr(t) { return lp9e(t) * Math.sin(2 * Math.PI * t / 23 + 0.8) * 0.7 + lp9e(t) * Math.sin(2 * Math.PI * t / 19 + 2.1) * 0.3; }
  var LP9T = [10, 136, 250, 338, 428, 535, 625, 715, 810];
  function lp9cold(k) {
    if (k < LP9T[0]) return Math.max(0, (k - 2) / 8);
    for (var i = 0; i < LP9T.length - 1; i++) { var Tn = LP9T[i], Tm = LP9T[i + 1]; if (k >= Tn && k < Tm) { var u = (Tm - k) / (Tm - Tn); return Math.max(u, (k - (Tm - 8)) / 8); } }
    return 0.5;
  }
  function lp9Q(t) { return 480 + 13 * (lp9ob(t) - 23.3) + 900 * lp9pr(t); }

  /* -----------------------------------------------------------------------
     Figure: the three orbital rhythms
     ----------------------------------------------------------------------- */
  FIG['fig-lp9-orb'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var t = 21;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lp9-ob-t', label: 'Time before present', min: 0, max: 800, step: 1, value: t, unit: ' thousand years', onChange: function (x) { t = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'lp9-ob-t', t + ' thousand years ago');
      var c = C(), A = newSVG(svgWrap, container, 330, 'Three stacked curves: eccentricity, obliquity and precession of the Earth’s orbit over 800,000 years'), svg = A.svg, fs = A.fs, W = A.W;
      var L = W < 560 ? 44 : Math.max(60, (W - 640) / 2 + 60), R = W < 560 ? W - 12 : L + 570, X = function (k) { return R - (R - L) * k / 800; };
      var P = [['eccentricity (orbit shape)', lp9e, 0, 0.06, BLUE, '100,000 & 400,000 yr'], ['obliquity (tilt, degrees)', lp9ob, 22, 24.6, GREEN, '41,000 yr'], ['precession index', lp9pr, -0.05, 0.05, AMBER, '19,000–23,000 yr']];
      P.forEach(function (p, i) {
        var y0 = 14 + i * 98, h = 74, Y = function (v) { return y0 + h - h * (v - p[2]) / (p[3] - p[2]); }, pts = [];
        el('rect', { x: L, y: y0, width: R - L, height: h, fill: 'none', stroke: c.faint }, svg);
        for (var k = 0; k <= 800; k += 1) pts.push(X(k) + ' ' + Y(p[1](k)));
        el('path', { d: 'M' + pts.join(' L'), fill: 'none', stroke: p[4], 'stroke-width': 1.8 }, svg);
        txt(svg, L + 4, y0 + 11, p[0], { size: fs(9), fill: p[4], anchor: 'start', weight: 700 });
        if (W >= 560) txt(svg, R - 4, y0 + 11, p[5], { size: fs(9), fill: c.muted, anchor: 'end' });
        el('circle', { cx: X(t), cy: Y(p[1](t)), r: 4.5, fill: PURPLE }, svg);
      });
      el('line', { x1: X(t), y1: 10, x2: X(t), y2: 300, stroke: PURPLE, 'stroke-width': 1.2, 'stroke-dasharray': '3 3' }, svg);
      [0, 200, 400, 600, 800].forEach(function (k) { txt(svg, X(k), 316, String(k), { size: fs(9), fill: c.muted }); });
      txt(svg, (L + R) / 2, 328, 'thousand years before present', { size: fs(9), fill: c.muted });
      out.innerHTML = t + ' thousand years ago: eccentricity ' + lp9e(t).toFixed(3) + ', tilt ' + lp9ob(t).toFixed(1) + '°, precession index ' + lp9pr(t).toFixed(3) + '. <strong>Eccentricity</strong>, how stretched the orbit is, changes the distance to the Sun through the year. <strong>Obliquity</strong>, the tilt of the axis, sets how strong the seasons are, especially at high latitudes. <strong>Precession</strong>, the slow wobble of the axis, decides whether the northern summer happens near or far from the Sun; its effect is scaled by eccentricity, so it is weak when the orbit is nearly round. All three are caused by the pull of the Moon and the other planets.' +
        NOTE + 'Schematic sums of the main periods with roughly the right amplitudes, not the computed orbital solution (Berger and Loutre, 1991). Today eccentricity is about 0.017 and the tilt about 23.4°.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: summer sunshine at 65° N
     ----------------------------------------------------------------------- */
  FIG['fig-lp9-ins'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var th = 470;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lp9-in-q', label: 'Sunshine needed to melt last winter’s snow', min: 430, max: 530, step: 1, value: th, unit: ' W/m²', onChange: function (x) { th = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'lp9-in-q', th + ' W/m²');
      var c = C(), A = newSVG(svgWrap, container, 270, 'Midsummer sunshine at 65 degrees north over 800,000 years, with times below a threshold shaded as times when snow survives the summer'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 226, x0: 800, x1: 0, y0: 420, y1: 545, xl: 'thousand years before present', yl: 'June sunshine at 65° N (W/m²)', xt: [[800, '800'], [600, '600'], [400, '400'], [200, '200'], [0, '0']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o), cold = 0, inRun = false, x0r = 0;
      for (var k = 0; k <= 800; k++) { var below = lp9Q(k) < th; if (below) cold++; if (below && !inRun) { inRun = true; x0r = k; } if ((!below || k === 800) && inRun) { inRun = false; el('rect', { x: ax.X(k), y: o.T, width: ax.X(x0r) - ax.X(k), height: o.B - o.T, fill: BLUE, 'fill-opacity': 0.13 }, svg); } }
      fplot(svg, ax, o, lp9Q, { stroke: RED, 'stroke-width': 1.8 }, 800);
      el('line', { x1: o.L, y1: ax.Y(th), x2: o.R, y2: ax.Y(th), stroke: BLUE, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, svg);
      txt(svg, o.L + 6, ax.Y(th) - 5, 'snow survives below this line', { size: fs(9), fill: BLUE, anchor: 'start' });
      out.innerHTML = 'Milanković argued that ice sheets grow when northern summers are too cool to melt the previous winter’s snow, and that the key is midsummer sunshine at about 65° N, where the great ice sheets began. Summer sunshine there swings by about 100 W/m² as the tilt and precession change. With a threshold of ' + th + ' W/m², snow survives the summer in about <strong>' + Math.round(100 * cold / 801) + '%</strong> of the last 800,000 years (blue). The curve is dominated by the 23,000-year rhythm of precession, with the 41,000-year rhythm of tilt underneath. Yet the ice ages of the last 800,000 years mostly came at about 100,000-year intervals, a puzzle taken up below.' +
        NOTE + 'Schematic: June insolation ≈ 480 + 13 × (tilt − 23.3°) + 900 × precession index, built from the curves in Figure 3, not the computed values of Berger and Loutre (1991).</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the pacemaker (record and spectrum)
     ----------------------------------------------------------------------- */
  FIG['fig-lp9-spec'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mode = 0, N = 800, r = rng(5), noise = [];
    for (var i = 0; i < N; i++) noise.push((r() - 0.5) * 0.5);
    function rec(k) { return 2 * lp9cold(k) - 1 + 0.45 * Math.cos(2 * Math.PI * k / 41 + 0.4) + 0.3 * Math.sin(2 * Math.PI * k / 23 + 0.8) + 0.15 * Math.sin(2 * Math.PI * k / 19 + 2.1) + noise[k]; }
    var spec = [], mx = 0;
    for (var p = 10; p <= 160; p += 0.5) { var f = 1 / p, re = 0, im = 0; for (var k = 0; k < N; k++) { var w = 0.5 - 0.5 * Math.cos(2 * Math.PI * k / (N - 1)), v = rec(k) * w; re += v * Math.cos(2 * Math.PI * f * k); im += v * Math.sin(2 * Math.PI * f * k); } var pw = re * re + im * im; spec.push([p, pw]); if (pw > mx) mx = pw; }
    var svgWrap = div('', container);
    var act = buttons(container, ['The record', 'Its spectrum'], function (k) { mode = k; act(k); draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 270, mode ? 'Power spectrum of the synthetic record with peaks at 100, 41, 23 and 19 thousand years' : 'A synthetic deep-sea oxygen-isotope record over 800,000 years with a saw-tooth shape'), svg = A.svg, fs = A.fs, W = A.W;
      var o;
      if (!mode) {
        o = { L: 50, R: W - 14, T: 14, B: 226, x0: 800, x1: 0, y0: -2, y1: 2, xl: 'thousand years before present', yl: 'more ice →', xt: [[800, '800'], [600, '600'], [400, '400'], [200, '200'], [0, '0']], yt: [[-2, ''], [0, ''], [2, '']] };
        if (W > 700) { var pw2 = 640; o.L = (W - pw2) / 2 + 50; o.R = o.L + pw2 - 64; }
        var ax = plotAxes(svg, c, fs, o), pts = [];
        for (var k = 0; k < N; k++) pts.push(ax.X(k) + ' ' + ax.Y(rec(k) * 0.9));
        el('path', { d: 'M' + pts.join(' L'), fill: 'none', stroke: BLUE, 'stroke-width': 1.6 }, svg);
        txt(svg, ax.X(10), ax.Y(-1.75), 'warm', { size: fs(9), fill: RED, anchor: 'end' }); txt(svg, ax.X(10), ax.Y(1.75), 'glacial', { size: fs(9), fill: BLUE, anchor: 'end' });
        out.innerHTML = 'A deep-sea isotope record, here synthetic, rises and falls dozens of times. Its shape is a <strong>saw-tooth</strong>: ice builds up slowly over about 90,000–120,000 years and then collapses in less than 10,000, at terminations like the one that ended the last ice age. Smaller wiggles ride on top. Switch to the spectrum to see which rhythms it contains.';
      } else {
        o = { L: 50, R: W - 14, T: 14, B: 226, x0: 0, x1: 0.1, y0: 0, y1: 1.08, xl: 'frequency (cycles per thousand years)', yl: 'relative power', xt: [[0.01, '1/100'], [1 / 41, '1/41'], [1 / 23, '1/23'], [0.0526, ''], [0.1, '1/10']], yt: [[0, '0'], [0.5, '0.5'], [1, '1']] };
        if (W > 700) { var pw3 = 640; o.L = (W - pw3) / 2 + 50; o.R = o.L + pw3 - 64; }
        var ax2 = plotAxes(svg, c, fs, o), sp = spec.map(function (q) { return ax2.X(1 / q[0]) + ' ' + ax2.Y(q[1] / mx); });
        el('path', { d: 'M' + sp.join(' L'), fill: 'none', stroke: PURPLE, 'stroke-width': 2.2 }, svg);
        [[100, '100,000 yr'], [41, '41,000'], [23, '23,000'], [19, '19,000']].forEach(function (q, j) { var pk = spec.reduce(function (a, s) { return Math.abs(s[0] - q[0]) < Math.abs(a[0] - q[0]) ? s : a; }, spec[0]); txt(svg, ax2.X(1 / q[0]) + (j === 3 ? 4 : 0), ax2.Y(pk[1] / mx) - 8, q[1], { size: fs(9), fill: c.ink2, anchor: j === 3 ? 'start' : 'middle', weight: 600 }); });
        out.innerHTML = 'Splitting the record into its component rhythms, as Hays, Imbrie and Shackleton did in 1976, reveals peaks at about <strong>100,000, 41,000, 23,000 and 19,000 years</strong>: exactly the periods of eccentricity, obliquity and precession. That match convinced scientists that the orbit is the pacemaker of the ice ages. But the biggest peak, at 100,000 years, is where the direct orbital push on sunshine is weakest, so the climate system itself must amplify it.';
      }
      out.innerHTML += NOTE + 'Synthetic record: a saw-tooth with terminations at roughly the real dates (about every 100,000 years) plus 41,000-, 23,000- and 19,000-year cycles and noise, illustrating the method of Hays, Imbrie and Shackleton (1976), not their data. Spectrum from a tapered Fourier transform.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: temperature and CO2 in an ice core (schematic)
     ----------------------------------------------------------------------- */
  FIG['fig-lp9-core'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var t = 21;
    function cold(k) { return Math.max(0, Math.min(1, 0.9 * lp9cold(k) + 0.07 * Math.cos(2 * Math.PI * k / 41 + 0.4) + 0.06 * Math.sin(2 * Math.PI * k / 23 + 0.8) + 0.04)); }
    function dT(k) { return 2 - 11 * cold(k); }
    function co2(k) { return 290 - 110 * cold(k); }
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lp9-ic-t', label: 'Time before present', min: 0, max: 420, step: 1, value: t, unit: ' thousand years', onChange: function (x) { t = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'lp9-ic-t', t + ' thousand years ago');
      var c = C(), A = newSVG(svgWrap, container, 280, 'Antarctic temperature and carbon dioxide over four glacial cycles, rising and falling together'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 50, T: 14, B: 236, x0: 420, x1: 0, y0: -10, y1: 4, xl: 'thousand years before present', yl: 'Antarctic temperature change (°C)', xt: [[400, '400'], [300, '300'], [200, '200'], [100, '100'], [0, '0']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 100; }
      var ax = plotAxes(svg, c, fs, o), Y2 = function (v) { return o.B - (o.B - o.T) * (v - 160) / (440 - 160); };
      [180, 260, 340, 420].forEach(function (v) { txt(svg, o.R + 6, Y2(v) + 3, String(v), { size: fs(9), fill: AMBER, anchor: 'start' }); });
      txt(svg, o.R + 6, o.T + 2, 'CO₂ ppm', { size: fs(9), fill: AMBER, anchor: 'start', weight: 600 });
      var pT = [], pC = [];
      for (var k = 0; k <= 420; k++) { pT.push(ax.X(k) + ' ' + ax.Y(dT(k))); pC.push(ax.X(k) + ' ' + Y2(co2(k))); }
      el('path', { d: 'M' + pC.join(' L'), fill: 'none', stroke: AMBER, 'stroke-width': 2, 'stroke-opacity': 0.9 }, svg);
      el('path', { d: 'M' + pT.join(' L'), fill: 'none', stroke: BLUE, 'stroke-width': 2 }, svg);
      el('line', { x1: ax.X(t), y1: o.T, x2: ax.X(t), y2: o.B, stroke: PURPLE, 'stroke-width': 1.5 }, svg);
      el('line', { x1: o.L, y1: Y2(420), x2: o.R, y2: Y2(420), stroke: RED, 'stroke-width': 1.5 }, svg); txt(svg, ax.X(400), Y2(420) + 12, 'today ~420 ppm', { size: fs(9), fill: RED, anchor: 'start' });
      if (W < 560) { legend(svg, [[BLUE, 'temperature']], o.L + 8, o.B - 26, fs, c); legend(svg, [[AMBER, 'CO₂']], o.L + 8, o.B - 10, fs, c); }
      else legend(svg, [[BLUE, 'Antarctic temperature change'], [AMBER, 'carbon dioxide (right scale)']], o.L + 10, o.B - 10, fs, c);
      out.innerHTML = t + ' thousand years ago: Antarctic temperature about <strong>' + (dT(t) >= 0 ? '+' : '−') + Math.abs(dT(t)).toFixed(1) + ' °C</strong> relative to recent times, carbon dioxide about <strong>' + Math.round(co2(t)) + ' ppm</strong>' + (cold(t) > 0.5 ? ', with sea level perhaps ' + Math.round(Math.min(125, 125 * cold(t) / 0.9)) + ' m lower as water was locked in ice sheets' : '') + '. Air bubbles trapped in Antarctic ice preserve samples of the ancient atmosphere. Over four cycles carbon dioxide swung between about 180 ppm in glacial times and 280–300 ppm in warm periods, closely tracking temperature. The orbit starts the changes; carbon dioxide released from or absorbed by the ocean, and the reflection of sunlight by growing or shrinking ice, amplify them. Today’s level (red line, about 420 ppm) is far outside this range.' +
        NOTE + 'Schematic curves shaped like the Vostok record (Petit and colleagues, 1999), not the data. At the Last Glacial Maximum, about 21,000 years ago, sea level was about 120–130 m lower than today (Clark and colleagues, 2009).</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-lp9'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Who argued in 1837 that ice sheets once covered Europe?', options: ['Louis Agassiz', 'Isaac Newton', 'Charles Lyell', 'James Hutton'], answer: 0, explanation: 'Erratic boulders and scratched rocks.' },
      { question: 'Obliquity varies with a period of about…', options: ['41,000 years', '100 years', '1 million years', '23 years'], answer: 0, explanation: 'Tilt between about 22° and 24.5°.' },
      { question: 'Precession changes…', options: ['When in the year the Earth is closest to the Sun', 'The length of the year', 'The Earth’s mass', 'The Moon’s orbit only'], answer: 0, explanation: 'Period about 23,000 years.' },
      { question: 'Milanković argued ice sheets grow when…', options: ['Northern summers are cool', 'Winters are cold', 'The Sun dims', 'Volcanoes erupt'], answer: 0, explanation: 'Snow survives the summer.' },
      { question: 'Oxygen isotopes in deep-sea shells mainly record…', options: ['The volume of ice on land', 'Sea depth', 'Fish numbers', 'Rainfall'], answer: 0, explanation: 'Shackleton, 1967.' },
      { question: 'The 1976 “pacemaker” paper found…', options: ['Orbital periods in ocean records', 'Volcanoes cause ice ages', 'No cycles', 'Sunspots dominate'], answer: 0, explanation: 'Hays, Imbrie and Shackleton.' },
      { question: 'The typical glacial cycle has a saw-tooth shape because…', options: ['Ice builds slowly and melts quickly', 'Ice builds quickly and melts slowly', 'It is random', 'Of tides'], answer: 0, explanation: 'About 90,000 years up, under 10,000 down.' },
      { question: 'In glacial times, atmospheric CO₂ was about…', options: ['180 ppm', '420 ppm', '1000 ppm', '28 ppm'], answer: 0, explanation: 'From ice-core bubbles.' },
      { question: 'At the Last Glacial Maximum, sea level was…', options: ['About 120 m lower', 'About 120 m higher', 'The same', '10 km lower'], answer: 0, explanation: 'Water locked in ice sheets.' },
      { question: 'The 100,000-year cycle is a puzzle because…', options: ['Its direct orbital forcing is weak', 'It has no period', 'It is too short', 'It only affects the tropics'], answer: 0, explanation: 'Feedbacks must amplify it.' }
    ]);
  };
})();
