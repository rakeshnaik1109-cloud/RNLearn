/* ==========================================================================
   RNLearn — The Living Planet | Inside the Earth, Part 1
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
  var SER_PART = 1;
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
    { name: 'Weighing and cooling', color: '#b45309' },
    { name: 'Seismic discoveries', color: '#dc2626' },
    { name: 'Modern models', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1798', icon: '⚖️', era: 0, sec: 3, title: 'Weighing the Earth', text: 'Henry Cavendish measures the gravitational attraction between lead spheres, giving the Earth’s mean density: about 5.5 times that of water.' },
    { year: '1862', icon: '🔥', era: 0, sec: 8, title: 'Kelvin’s cooling Earth', text: 'William Thomson (Lord Kelvin) estimates the Earth’s age from how fast a hot sphere would cool: roughly 100 million years.' },
    { year: '1895', icon: '🌀', era: 0, sec: 8, title: 'Perry’s objection', text: 'John Perry points out that if the interior can flow and carry heat, Kelvin’s age could be far too short.' },
    { year: '1906', icon: '〰️', era: 1, sec: 4, title: 'Oldham’s core', text: 'Richard Dixon Oldham finds that earthquake waves crossing the deep Earth arrive late, revealing a distinct core.' },
    { year: '1909', icon: '📏', era: 1, sec: 5, title: 'The Moho', text: 'Andrija Mohorovičić finds a sharp jump in seismic speed a few tens of kilometres down: the base of the crust.' },
    { year: '1914', icon: '🎯', era: 1, sec: 6, title: 'Depth of the core', text: 'Beno Gutenberg places the core–mantle boundary at about 2900 km depth.' },
    { year: '1936', icon: '💎', era: 1, sec: 6, title: 'The inner core', text: 'Inge Lehmann explains faint waves in the shadow zone with a solid inner core.' },
    { year: '1981', icon: '🌐', era: 2, sec: 7, title: 'PREM', text: 'Adam Dziewonski and Don Anderson publish the Preliminary Reference Earth Model, a standard profile of the interior.' }
  ];
  FIG['fig-lp1-timeline'] = function (figEl) {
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
     Figure: a dense core from mass and moment of inertia
     ----------------------------------------------------------------------- */
  FIG['fig-lp1-den'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var x = 0.55, rb = 5.51, kI = 0.3307;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lp1-dn-x', label: 'Core radius (fraction of Earth’s radius)', min: 0.3, max: 0.8, step: 0.005, value: x, unit: '', onChange: function (v) { x = v; draw(); } });
    var out = readout(container);
    function solve(f) { var a1 = 1 - Math.pow(f, 3), b1 = Math.pow(f, 3), a2 = 1 - Math.pow(f, 5), b2 = Math.pow(f, 5), r1 = rb, r2 = 2.5 * kI * rb, D = a1 * b2 - a2 * b1; return { m: (r1 * b2 - r2 * b1) / D, c: (a1 * r2 - a2 * r1) / D }; }
    function draw() {
      setVal(container, 'lp1-dn-x', sg(x, 3) + ' (' + Math.round(x * 6371) + ' km)');
      var c = C(), A = newSVG(svgWrap, container, 270, 'Densities of core and mantle in a two-layer Earth that matches its mass and moment of inertia, against core size'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 226, x0: 0.3, x1: 0.8, y0: 0, y1: 25, xl: 'core radius (fraction of Earth’s radius)', yl: 'density (g/cm³)' };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      el('rect', { x: ax.X(0.3), y: ax.Y(8), width: ax.X(0.8) - ax.X(0.3), height: ax.Y(3) - ax.Y(8), fill: '#b45309', 'fill-opacity': 0.08 }, svg);
      el('line', { x1: o.L, y1: ax.Y(rb), x2: o.R, y2: ax.Y(rb), stroke: c.muted, 'stroke-dasharray': '5 4' }, svg); txt(svg, o.R - 6, ax.Y(rb) - 5, 'mean density 5.51', { size: fs(9), fill: c.muted, anchor: 'end' });
      fplot(cl, ax, o, function (f) { return solve(f).c; }, { stroke: RED, 'stroke-width': 2.8 });
      fplot(cl, ax, o, function (f) { return solve(f).m; }, { stroke: '#b45309', 'stroke-width': 2.8 });
      el('line', { x1: ax.X(0.546), y1: o.T, x2: ax.X(0.546), y2: o.B, stroke: GREEN, 'stroke-dasharray': '3 4' }, svg); txt(svg, ax.X(0.546) + 4, o.T + 12, 'seismic core', { size: fs(9), fill: GREEN, anchor: 'start' });
      legend(svg, [[RED, 'core'], ['#b45309', 'mantle']], o.L + 12, o.B - 12, fs, c);
      var s = solve(x);
      el('circle', { cx: ax.X(x), cy: ax.Y(Math.min(25, s.c)), r: 6, fill: RED }, svg); el('circle', { cx: ax.X(x), cy: ax.Y(s.m), r: 6, fill: '#b45309' }, svg);
      out.innerHTML = 'A two-layer Earth with a core ' + Math.round(x * 6371) + ' km in radius needs a core of <strong>' + sg(s.c, 1) + ' g/cm³</strong> and a mantle of <strong>' + sg(s.m, 1) + ' g/cm³</strong> to match both the Earth’s mass (mean density 5.51) and how hard it is to spin up (moment of inertia 0.3307 MR²). ' + (Math.abs(x - 0.546) < 0.02 ? 'At the seismic core size, the core comes out near 12–13 g/cm³: too dense for rock, about right for compressed iron.' : 'Seismology fixes the core at 0.546 of the radius, where the answer is a mantle of about 4 and a core of about 12.5 g/cm³.') + ' Surface rocks, at about 2.7–3.3 g/cm³ (shaded band), cannot be typical of the interior.' +
        NOTE + 'Uniform core and mantle densities solved from ρ<sub>m</sub>(1 − x³) + ρ<sub>c</sub>x³ = ρ̄ and ρ<sub>m</sub>(1 − x⁵) + ρ<sub>c</sub>x⁵ = (5/2)(0.3307)ρ̄. The real densities rise with depth because of compression.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: seismic rays and the shadow zone
     ----------------------------------------------------------------------- */
  FIG['fig-lp1-rays'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mode = 0, R = 6371, RC = 3480, RI = 1221;
    var svgWrap = div('', container);
    var act = buttons(container, ['P waves', 'S waves', 'P waves with inner core'], function (k) { mode = k; act(k); draw(); });
    var out = readout(container);
    function hit(P, d, r, far) { var b = P[0] * d[0] + P[1] * d[1], cc = P[0] * P[0] + P[1] * P[1] - r * r, disc = b * b - cc; if (disc < 0) return null; var s = Math.sqrt(disc), t = far ? -b + s : -b - s; return t > 1e-6 ? t : null; }
    function refr(d, nrm, eta) { var ci = -(nrm[0] * d[0] + nrm[1] * d[1]); if (ci < 0) { nrm = [-nrm[0], -nrm[1]]; ci = -ci; } var s2 = eta * eta * (1 - ci * ci); if (s2 > 1) return null; var k = eta * ci - Math.sqrt(1 - s2); return [eta * d[0] + k * nrm[0], eta * d[1] + k * nrm[1]]; }
    function trace(ang) {
      var rad = [R, RC, RI], v = mode === 0 ? [12, 9, 9] : mode === 1 ? [6.5, 0, 0] : [12, 9, 11.5], nl = mode === 2 ? 3 : 2;
      var P = [0, R], d = [Math.sin(ang), -Math.cos(ang)], k = 0, pts = [P], stop = false;
      for (var step = 0; step < 12; step++) {
        var tin = k + 1 < nl ? hit(P, d, rad[k + 1], false) : null, tout = hit(P, d, rad[k], true);
        if (tin !== null && (tout === null || tin < tout)) {
          P = [P[0] + tin * d[0], P[1] + tin * d[1]]; pts.push(P);
          if (v[k + 1] === 0) { stop = true; break; }
          var nd = refr(d, [P[0] / rad[k + 1], P[1] / rad[k + 1]], v[k + 1] / v[k]); if (!nd) { stop = true; break; } d = nd; k++;
        } else {
          P = [P[0] + tout * d[0], P[1] + tout * d[1]]; pts.push(P);
          if (k === 0) break;
          var nd2 = refr(d, [P[0] / rad[k], P[1] / rad[k]], v[k - 1] / v[k]); if (!nd2) { stop = true; break; } d = nd2; k--;
        }
      }
      var D = stop ? null : Math.acos(Math.max(-1, Math.min(1, P[1] / R))) * 180 / Math.PI;
      return { pts: pts, D: D, core: pts.length > 2 };
    }
    function draw() {
      var narrow = (svgWrap.clientWidth || container.clientWidth || 700) < 560, H = narrow ? 330 : 380;
      var c = C(), A = newSVG(svgWrap, container, H, 'Seismic rays spreading from an earthquake through a layered Earth, with the shadow zone where no direct waves arrive'), svg = A.svg, fs = A.fs, W = A.W;
      var sc = (H - 40) / (2 * R), cx = W / 2, cy = H / 2 + 6, X = function (p) { return cx + p[0] * sc; }, Y = function (p) { return cy - p[1] * sc; };
      el('circle', { cx: cx, cy: cy, r: R * sc, fill: '#b45309', 'fill-opacity': 0.18, stroke: c.ink2 }, svg);
      el('circle', { cx: cx, cy: cy, r: RC * sc, fill: AMBER, 'fill-opacity': 0.3 }, svg);
      el('circle', { cx: cx, cy: cy, r: RI * sc, fill: '#facc15', 'fill-opacity': mode === 2 ? 0.55 : 0.3 }, svg);
      var arr = [];
      for (var j = 1; j <= 600; j++) { var t = trace(j / 600 * Math.PI / 2 * 0.999); if (t.D !== null) arr.push(t.D); }
      arr.sort(function (a, b) { return a - b; });
      var gl = 0, ga = 0, gb = 0; for (var q = 1; q < arr.length; q++) if (arr[q] - arr[q - 1] > gl && arr[q - 1] > 60) { gl = arr[q] - arr[q - 1]; ga = arr[q - 1]; gb = arr[q]; }
      var maxD = arr.length ? arr[arr.length - 1] : 0;
      var sh = mode === 1 ? [maxD, 180] : [ga, gb];
      [1, -1].forEach(function (sgn) { var a0 = sh[0] * Math.PI / 180, a1 = sh[1] * Math.PI / 180, rr = R * sc + 5; el('path', { d: 'M' + (cx + sgn * rr * Math.sin(a0)) + ' ' + (cy - rr * Math.cos(a0)) + ' A' + rr + ' ' + rr + ' 0 0 ' + (sgn > 0 ? 1 : 0) + ' ' + (cx + sgn * rr * Math.sin(a1)) + ' ' + (cy - rr * Math.cos(a1)), fill: 'none', stroke: PURPLE, 'stroke-width': 6, 'stroke-opacity': 0.75 }, svg); });
      for (var i = 1; i <= 26; i++) {
        var tr = trace(i / 27 * Math.PI / 2);
        [1, -1].forEach(function (sgn) { el('path', { d: 'M' + tr.pts.map(function (p) { return (cx + sgn * p[0] * sc) + ' ' + Y(p); }).join(' L'), fill: 'none', stroke: tr.core ? RED : BLUE, 'stroke-width': 1.2, 'stroke-opacity': 0.75 }, svg); });
      }
      el('circle', { cx: cx, cy: cy - R * sc, r: 6, fill: c.ink }, svg); txt(svg, cx + 10, cy - R * sc + 4, 'earthquake', { size: fs(10), fill: c.ink, anchor: 'start', weight: 600 });
      if (!narrow) { txt(svg, cx + R * sc + 14, cy - 40, 'mantle', { size: fs(10), fill: '#b45309', anchor: 'start' }); txt(svg, cx + R * sc + 14, cy - 24, 'outer core (liquid)', { size: fs(10), fill: AMBER, anchor: 'start' }); txt(svg, cx + R * sc + 14, cy - 8, 'inner core (solid)', { size: fs(10), fill: '#ca8a04', anchor: 'start' }); txt(svg, cx + R * sc + 14, cy + 12, 'shadow zone', { size: fs(10), fill: PURPLE, anchor: 'start', weight: 600 }); }
      var msg = mode === 0 ? 'P waves passing through the slower liquid core bend towards the centre and emerge beyond about ' + Math.round(gb) + '°. Rays just missing the core reach only about ' + Math.round(ga) + '°. Between them is a <strong>shadow zone</strong> with no direct P waves: Oldham’s and Gutenberg’s evidence for the core.' : mode === 1 ? 'S waves, which are shear waves, cannot travel through a liquid. They stop at the core, leaving a shadow beyond about ' + Math.round(maxD) + '° that covers the whole far side: the outer core is liquid.' : 'A faster, solid inner core bends some rays back outwards, so faint P waves arrive inside the old shadow zone. Inge Lehmann used exactly such arrivals in 1936 to discover the inner core.';
      out.innerHTML = msg + NOTE + 'Toy model: straight rays in each layer with average speeds (mantle P 12, outer core 9, inner core 11.5 km/s; mantle S 6.5 km/s), refracted by Snell’s law at the boundaries. Real speeds rise with depth, curving the rays; the observed P shadow zone runs from about 104° to 140°.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the layered Earth, from the surface to the centre
     ----------------------------------------------------------------------- */
  FIG['fig-lp1-layers'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var z = 2000, q = 0;
    var DEN = [[0, 2.6], [15, 2.6], [15, 2.9], [24, 2.9], [24, 3.38], [220, 3.36], [220, 3.44], [400, 3.54], [400, 3.72], [670, 3.99], [670, 4.38], [1000, 4.58], [1500, 4.86], [2000, 5.13], [2500, 5.38], [2891, 5.57], [2891, 9.9], [3500, 10.9], [4000, 11.4], [4500, 11.9], [5150, 12.17], [5150, 12.76], [6371, 13.09]];
    var PRE = [[0, 0], [24, 0.6], [220, 7.1], [400, 13.4], [670, 23.8], [1000, 38.6], [1500, 61], [2000, 84], [2500, 110], [2891, 136], [3500, 189], [4000, 236], [4500, 281], [5150, 329], [6371, 364]];
    var TEM = [[0, 15], [100, 1300], [410, 1500], [660, 1600], [2700, 2400], [2891, 3700], [5150, 5200], [6371, 5400]];
    var QS = [['density', DEN, 'density (g/cm³)', 14, ' g/cm³'], ['pressure', PRE, 'pressure (GPa)', 380, ' GPa'], ['temperature', TEM, 'temperature (°C)', 6000, ' °C']];
    var LAY = [[0, 24, 'crust'], [24, 670, 'upper mantle'], [670, 2891, 'lower mantle'], [2891, 5150, 'outer core'], [5150, 6371, 'inner core']], LC = ['#78716c', '#b45309', '#92400e', AMBER, '#facc15'];
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lp1-ly-z', label: 'Depth', min: 0, max: 6371, step: 1, value: z, unit: ' km', onChange: function (v) { z = v; draw(); } });
    var act = buttons(container, ['Density', 'Pressure', 'Temperature'], function (k) { q = k; act(k); draw(); });
    var out = readout(container);
    function interp(T, d) { for (var i = 1; i < T.length; i++) if (d <= T[i][0] && T[i][0] > T[i - 1][0]) return T[i - 1][1] + (T[i][1] - T[i - 1][1]) * (d - T[i - 1][0]) / (T[i][0] - T[i - 1][0]); return T[T.length - 1][1]; }
    function draw() {
      setVal(container, 'lp1-ly-z', z.toLocaleString('en-GB') + ' km');
      var Q = QS[q], c = C(), A = newSVG(svgWrap, container, 270, 'Profile of ' + Q[0] + ' against depth through the Earth, with its layers shaded'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 226, x0: 0, x1: 6371, y0: 0, y1: Q[3], xl: 'depth (km)', yl: Q[2] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      if (W < 560) o.xt = [[0, '0'], [2000, '2000'], [4000, '4000'], [6000, '6000']];
      var ax = plotAxes(svg, c, fs, o);
      LAY.forEach(function (l, i) { el('rect', { x: ax.X(l[0]), y: o.T, width: ax.X(l[1]) - ax.X(l[0]), height: o.B - o.T, fill: LC[i], 'fill-opacity': 0.13 }, svg); if (i > 0 && (W >= 560 || i !== 1)) txt(svg, (ax.X(l[0]) + ax.X(l[1])) / 2, o.T + 12, W < 560 ? l[2].replace(' mantle', '').replace(' core', '') : l[2], { size: fs(9), fill: c.muted }); });
      var T = Q[1];
      el('path', { d: 'M' + T.map(function (p) { return ax.X(p[0]) + ' ' + ax.Y(p[1]); }).join(' L'), fill: 'none', stroke: q === 2 ? RED : q === 1 ? PURPLE : '#b45309', 'stroke-width': 2.8, 'stroke-dasharray': q === 2 ? '7 4' : null }, svg);
      var val = interp(T, z), lay = LAY.filter(function (l) { return z >= l[0] && z <= l[1]; })[0] || LAY[4];
      el('line', { x1: ax.X(z), y1: o.T, x2: ax.X(z), y2: o.B, stroke: c.ink2, 'stroke-dasharray': '2 3' }, svg);
      el('circle', { cx: ax.X(z), cy: ax.Y(val), r: 6, fill: c.ink }, svg);
      var all = [interp(DEN, z), interp(PRE, z), interp(TEM, z)];
      out.innerHTML = 'At <strong>' + z.toLocaleString('en-GB') + ' km</strong> you are in the <strong>' + lay[2] + '</strong>. Density about <strong>' + sg(all[0], 1) + ' g/cm³</strong>, pressure about <strong>' + Math.round(all[1]) + ' GPa</strong> (' + (all[1] < 0.1 ? Math.round(all[1] * 9869 + 1) : Math.round(all[1] * 9869 / 1000) * 1000).toLocaleString('en-GB') + ' times sea-level air pressure), temperature roughly <strong>' + Math.round(all[2] / 100) * 100 + ' °C</strong>. ' + (z > 2891 && z < 5150 ? 'Here molten iron churns, generating the Earth’s magnetic field.' : z >= 5150 ? 'Despite being hotter than the Sun’s surface, the inner core is solid: the immense pressure raises iron’s melting point.' : 'The mantle is solid rock, yet over millions of years it creeps and convects.') +
        NOTE + 'Density and pressure from the Preliminary Reference Earth Model (Dziewonski and Anderson, 1981), rounded. Temperature (dashed) is far less certain, by several hundred degrees in the deep Earth.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Kelvin's cooling Earth
     ----------------------------------------------------------------------- */
  FIG['fig-lp1-cool'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var la = Math.log10(94), T0 = 3870, kap = 1.2e-6, yr = 3.156e7;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lp1-cl-a', label: 'Age of the Earth', min: 0, max: Math.log10(4540), step: 0.005, value: la, unit: '', onChange: function (v) { la = v; draw(); } });
    var act = buttons(container, ['Kelvin’s answer', 'The real age'], function (k) { la = k === 0 ? Math.log10(94) : Math.log10(4540); var s = container.querySelector('#lp1-cl-a'); if (s) s.value = la; act(k); draw(); });
    var out = readout(container);
    function erf(x) { var t = 1 / (1 + 0.3275911 * x); return 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); }
    function fmt(m) { return m >= 1000 ? sg(m / 1000, 2) + ' billion years' : Math.round(m) + ' million years'; }
    function draw() {
      var my = Math.pow(10, la), t = my * 1e6 * yr, L = 2 * Math.sqrt(kap * t), G = T0 / Math.sqrt(Math.PI * kap * t) * 1000;
      setVal(container, 'lp1-cl-a', fmt(my));
      var c = C(), A = newSVG(svgWrap, container, 270, 'Temperature against depth in a cooling Earth, as in Kelvin’s calculation, for the chosen age'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 226, x0: 0, x1: 300, y0: 0, y1: 4000, xl: 'depth (km)', yl: 'temperature (°C)' };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      fplot(cl, ax, o, function (zk) { return 36.5 * zk; }, { stroke: GREEN, 'stroke-width': 1.4, 'stroke-dasharray': '5 4' });
      txt(svg, ax.X(40) + 8, ax.Y(36.5 * 40) + 4, 'measured gradient Kelvin used, 36.5 °C/km', { size: fs(9), fill: GREEN, anchor: 'start' });
      fplot(cl, ax, o, function (zk) { return T0 * erf(zk * 1000 / L); }, { stroke: RED, 'stroke-width': 2.8 }, 300);
      var ok = Math.abs(G - 36.5) < 6;
      out.innerHTML = 'Kelvin assumed the Earth began as molten rock at about 3900 °C and has been cooling by conduction ever since. After <strong>' + fmt(my) + '</strong>, the surface temperature gradient would be <strong>' + sg(G, 1) + ' °C per km</strong>, against the 36.5 °C/km (1 °F per 50 feet) that Kelvin took from measurements in mines and boreholes; modern averages are nearer 25–30 °C/km. ' + (ok ? 'That match is how Kelvin arrived at roughly 100 million years.' : G < 36.5 ? 'An Earth this old would have cooled too far: the gradient would be much gentler than observed. Something must keep the interior hot.' : 'An Earth this young would show a steeper gradient than observed.') + ' The resolution came from two directions: heat from radioactive decay (discovered after 1896), and John Perry’s point that a convecting interior carries heat up from great depth, keeping the near-surface gradient steep.' +
        NOTE + 'Kelvin’s model: a uniform half-space cooling by conduction, T = T₀ erf(z/2√(κt)), with T₀ = 3870 °C and thermal diffusivity κ = 1.2 × 10⁻⁶ m²/s. Surface gradient T₀/√(πκt). Dashed green: the gradient Kelvin used.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-lp1'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Cavendish’s experiment showed that the Earth’s mean density is about…', options: ['5.5 g/cm³', '2.7 g/cm³', '1 g/cm³', '13 g/cm³'], answer: 0, explanation: 'About twice that of surface rocks.' },
      { question: 'Why must the Earth have a dense core?', options: ['Its mean density is far greater than surface rocks', 'Volcanoes erupt iron', 'The Moon pulls on it', 'It spins'], answer: 0, explanation: 'Mass and moment of inertia agree.' },
      { question: 'Which seismic waves cannot travel through liquid?', options: ['S (shear) waves', 'P waves', 'Surface waves', 'Sound waves'], answer: 0, explanation: 'Liquids have no shear strength.' },
      { question: 'The P-wave shadow zone is caused by…', options: ['Refraction of waves at the slower core', 'Mountains blocking waves', 'The ocean', 'The atmosphere'], answer: 0, explanation: 'Oldham and Gutenberg.' },
      { question: 'The Moho is the boundary between…', options: ['Crust and mantle', 'Mantle and core', 'Outer and inner core', 'Ocean and crust'], answer: 0, explanation: 'Mohorovičić, 1909.' },
      { question: 'Who discovered the inner core?', options: ['Inge Lehmann', 'Isaac Newton', 'Alfred Wegener', 'Charles Lyell'], answer: 0, explanation: '1936.' },
      { question: 'The outer core is mostly…', options: ['Liquid iron and nickel', 'Solid rock', 'Water', 'Gas'], answer: 0, explanation: 'Its flow makes the magnetic field.' },
      { question: 'The inner core is solid even though it is very hot because…', options: ['Pressure raises the melting point', 'It is made of diamond', 'It is cold', 'It is hollow'], answer: 0, explanation: 'About 330–360 GPa.' },
      { question: 'Kelvin’s age for the Earth was too short mainly because he ignored…', options: ['Radioactive heating and mantle convection', 'The Moon', 'The oceans', 'Gravity'], answer: 0, explanation: 'Perry and radioactivity.' },
      { question: 'The mantle is…', options: ['Solid rock that slowly flows', 'Liquid magma', 'Hollow', 'Made of iron'], answer: 0, explanation: 'Like very stiff toffee over millions of years.' }
    ]);
  };
})();
