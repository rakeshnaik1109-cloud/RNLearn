/* ==========================================================================
   RNLearn — The Living Planet | The Rock Cycle and Deep Time, Part 2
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
  var SER_PART = 2;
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
    { name: 'Reading the rocks', color: '#b45309' },
    { name: 'Deep time', color: '#d97706' },
    { name: 'Radioactive clocks', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1669', icon: '🪨', era: 0, sec: 3, title: 'Steno’s principles', text: 'Nicolas Steno argues that rock layers were laid down horizontally, one on top of another, with the oldest at the bottom.' },
    { year: '1788', icon: '🌊', era: 1, sec: 4, title: 'Siccar Point', text: 'James Hutton shows his companions an unconformity on the Scottish coast: tilted layers cut flat and buried beneath younger ones, evidence of immense time.' },
    { year: '1815', icon: '🗺️', era: 0, sec: 6, title: 'Smith’s map', text: 'William Smith publishes a geological map of England and Wales, tracing layers by the fossils they contain.' },
    { year: '1830', icon: '📚', era: 1, sec: 4, title: 'Lyell’s Principles', text: 'Charles Lyell’s Principles of Geology argues that slow present-day processes, given enough time, explain the rock record.' },
    { year: '1896', icon: '☢️', era: 2, sec: 7, title: 'Radioactivity', text: 'Henri Becquerel discovers radioactivity, soon recognised as both a heat source and a clock.' },
    { year: '1907', icon: '⏳', era: 2, sec: 7, title: 'Boltwood’s ages', text: 'Bertram Boltwood dates minerals from their lead-to-uranium ratios, finding ages of hundreds of millions to over a billion years.' },
    { year: '1913', icon: '📘', era: 2, sec: 7, title: 'Holmes’s time scale', text: 'Arthur Holmes publishes The Age of the Earth, beginning a radiometric time scale for the geological periods.' },
    { year: '1956', icon: '☄️', era: 2, sec: 8, title: 'Patterson’s 4.55 billion years', text: 'Clair Patterson dates meteorites by lead isotopes and finds the age of the Earth: about 4.55 billion years.' }
  ];
  FIG['fig-lp2-timeline'] = function (figEl) {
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
     Figure: reading a cross-section, step by step
     ----------------------------------------------------------------------- */
  FIG['fig-lp2-strat'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var st = 0;
    var STEPS = [['1. Deposition', 'Layers A to D settle on a sea floor, each on top of the last. By Steno’s principles they start horizontal, and the lowest, A, is the oldest.'],
      ['2. Tilting', 'Earth movements tilt and squeeze the layers. They are no longer horizontal, so something must have happened after they formed.'],
      ['3. Erosion', 'The land rises above the sea and the tilted layers are worn down to a flat surface. Rock that took ages to accumulate is removed.'],
      ['4. New layers', 'The land sinks again and layers E and F are deposited flat across the eroded edges. The buried erosion surface is an <strong>unconformity</strong>: a gap in the record, like Hutton’s at Siccar Point.'],
      ['5. Intrusion', 'Magma forces its way up and cools as a dyke. It cuts all the layers, so it is younger than all of them: the principle of cross-cutting relationships.']];
    var svgWrap = div('', container);
    var act = buttons(container, STEPS.map(function (q) { return q[0]; }), function (k) { st = k; act(k); draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 260, 'Geological cross-section built up step by step: deposition, tilting, erosion, new layers and an intrusion'), svg = A.svg, fs = A.fs, W = A.W;
      var x0 = W < 560 ? 12 : Math.max(12, (W - 640) / 2), x1 = W - x0, top = 20, bot = 240, ye = 120;
      el('rect', { x: x0, y: top, width: x1 - x0, height: bot - top, fill: '#bfdbfe', 'fill-opacity': 0.35 }, svg);
      var cols = ['#92400e', '#d6a35c', '#a16207', '#e7c58e'], names = ['A', 'B', 'C', 'D'];
      var g = clipG(svg, x0, st >= 2 ? ye : top, x1 - x0, bot - (st >= 2 ? ye : top)), cx = (x0 + x1) / 2, cy = 180;
      var gg = el('g', { transform: st >= 1 ? 'rotate(-22 ' + cx + ' ' + cy + ')' : '' }, g);
      el('rect', { x: x0 - 300, y: st >= 1 ? 270 : 300, width: x1 - x0 + 600, height: 300, fill: '#6b7280', 'fill-opacity': 0.7 }, gg);
      for (var i = 0; i < 4; i++) { var yb = 300 - i * 45 + (st >= 1 ? -30 : 0), yt = yb - 45; el('rect', { x: x0 - 300, y: yt, width: x1 - x0 + 600, height: 45, fill: cols[i], stroke: '#78350f', 'stroke-width': 0.8 }, gg); }
      if (st === 0) for (var j = 0; j < 4; j++) txt(svg, x0 + 20, 300 - j * 45 - 18, names[j], { size: fs(13), fill: '#fff', weight: 700 });
      if (st >= 2) el('line', { x1: x0, y1: ye, x2: x1, y2: ye, stroke: st >= 3 ? RED : '#78350f', 'stroke-width': st >= 3 ? 3 : 1.5, 'stroke-dasharray': st >= 3 ? '8 4' : null }, svg);
      if (st >= 3) { el('rect', { x: x0, y: 80, width: x1 - x0, height: 40, fill: '#d1d5db', stroke: '#6b7280', 'stroke-width': 0.8 }, svg); el('rect', { x: x0, y: 45, width: x1 - x0, height: 35, fill: '#fde68a', stroke: '#a16207', 'stroke-width': 0.8 }, svg); txt(svg, x0 + 20, 105, 'E', { size: fs(13), fill: '#374151', weight: 700 }); txt(svg, x0 + 20, 68, 'F', { size: fs(13), fill: '#92400e', weight: 700 }); txt(svg, x1 - 8, ye - 6, 'unconformity', { size: fs(10), fill: RED, anchor: 'end', weight: 600 }); }
      if (st >= 4) { var xd = x0 + (x1 - x0) * 0.62; el('path', { d: 'M' + (xd - 10) + ' ' + bot + ' L' + (xd + 8) + ' ' + bot + ' L' + (xd + 30) + ' 45 L' + (xd + 14) + ' 45 Z', fill: RED, 'fill-opacity': 0.85 }, svg); txt(svg, xd + 36, 60, 'dyke', { size: fs(11), fill: RED, anchor: 'start', weight: 700 }); }
      el('rect', { x: x0, y: top, width: x1 - x0, height: bot - top, fill: 'none', stroke: c.ink2 }, svg);
      out.innerHTML = STEPS[st][1] + (st === 4 ? ' Reading the section from the bottom up: A, B, C, D deposited; tilting; erosion; E, F deposited; dyke intruded.' : '') + NOTE + 'Steno’s principles: original horizontality, superposition (younger on top) and lateral continuity; Hutton added cross-cutting relationships and the significance of unconformities.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the rock cycle
     ----------------------------------------------------------------------- */
  FIG['fig-lp2-cycle'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var k = 1;
    var N = { sed: [0.5, 0.13, 'sediment'], sr: [0.86, 0.47, 'sedimentary rock'], mr: [0.66, 0.86, 'metamorphic rock'], mg: [0.3, 0.86, 'magma'], ir: [0.14, 0.47, 'igneous rock'] };
    var PR = [
      ['Cooling', [['mg', 'ir']], 'Magma cools and crystallises into <strong>igneous rock</strong>: slowly underground, giving large crystals (granite), or quickly at the surface as lava (basalt). Hours to hundreds of thousands of years.'],
      ['Weathering and erosion', [['ir', 'sed'], ['sr', 'sed'], ['mr', 'sed']], 'Rain, frost, wind, rivers, ice and living things break any rock exposed at the surface into grains and dissolved ions, and carry them to lakes and seas. Mountains wear down at roughly 0.01 to 1 mm per year.'],
      ['Burial and cementation', [['sed', 'sr']], 'Layer upon layer of sediment is buried; water is squeezed out and minerals crystallise between the grains, cementing them into <strong>sedimentary rock</strong>: sandstone, shale, limestone. Thousands to millions of years.'],
      ['Heat and pressure', [['sr', 'mr'], ['ir', 'mr']], 'Rock buried deep or caught in colliding plates is heated and squeezed without melting. Its minerals recrystallise into <strong>metamorphic rock</strong>: shale becomes slate and then schist, limestone becomes marble. Millions of years.'],
      ['Melting', [['mr', 'mg'], ['sr', 'mg']], 'Deep enough, especially where plates sink or water lowers the melting point, rock partly melts into <strong>magma</strong>, which rises because it is less dense. The cycle can begin again.']];
    var svgWrap = div('', container);
    var act = buttons(container, PR.map(function (q) { return q[0]; }), function (i) { k = i; act(i); draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), narrow = (svgWrap.clientWidth || container.clientWidth || 700) < 560, A = newSVG(svgWrap, container, narrow ? 300 : 320, 'The rock cycle: igneous, sedimentary and metamorphic rock, sediment and magma, linked by processes'), svg = A.svg, fs = A.fs, W = A.W;
      var x0 = narrow ? 50 : Math.max(60, (W - 620) / 2), x1 = W - x0, H = narrow ? 300 : 320, P = function (n) { return [x0 + (x1 - x0) * N[n][0], 20 + (H - 40) * N[n][1]]; };
      var all = [['mg', 'ir', 0], ['ir', 'sed', 1], ['sr', 'sed', 1], ['mr', 'sed', 1], ['sed', 'sr', 2], ['sr', 'mr', 3], ['ir', 'mr', 3], ['mr', 'mg', 4], ['sr', 'mg', 4]];
      all.forEach(function (e) {
        var a = P(e[0]), b = P(e[1]), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy), ux = dx / L, uy = dy / L, sh = 34, on = e[2] === k, off = (e[0] === 'sr' && e[1] === 'sed') || (e[0] === 'ir' && e[1] === 'mr') ? 10 : 0;
        arrow(svg, a[0] + ux * sh - uy * off, a[1] + uy * sh + ux * off, b[0] - ux * sh - uy * off, b[1] - uy * sh + ux * off, on ? RED : c.faint, on ? 3 : 1.5, on ? 9 : 6);
      });
      Object.keys(N).forEach(function (n) { var p = P(n), on = PR[k][1].some(function (e) { return e[0] === n || e[1] === n; }); el('circle', { cx: p[0], cy: p[1], r: 30, fill: n === 'mg' ? RED : n === 'sed' ? AMBER : '#b45309', 'fill-opacity': on ? 0.3 : 0.12, stroke: on ? c.ink : c.faint, 'stroke-width': on ? 2 : 1 }, svg); var w = N[n][2].split(' '); w.forEach(function (t, i) { txt(svg, p[0], p[1] + 4 + (i - (w.length - 1) / 2) * 13, t, { size: fs(W < 560 ? 9 : 10), fill: c.ink, weight: 600 }); }); });
      out.innerHTML = '<strong>' + PR[k][0] + '.</strong> ' + PR[k][2] + NOTE + 'Any rock can become any other: there is no fixed order around the cycle. It is driven by two engines: the Sun (through weather and water) at the surface, and the Earth’s internal heat (through plate tectonics) below.</span>';
    }
    act(1); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: radioactive clocks
     ----------------------------------------------------------------------- */
  FIG['fig-lp2-decay'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var SY = [['uranium-238 → lead-206', 4.468e9, 'ancient rocks, zircon crystals, meteorites'], ['potassium-40 → argon-40', 1.25e9, 'volcanic rocks, from thousands to billions of years'], ['rubidium-87 → strontium-87', 4.97e10, 'very old igneous and metamorphic rocks'], ['carbon-14 → nitrogen-14', 5730, 'once-living material up to about 50,000 years old']], s = 0, r = 1;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lp2-dc-r', label: 'Measured daughter-to-parent ratio', min: 0, max: 7, step: 0.01, value: r, unit: '', onChange: function (v) { r = v; draw(); } });
    var act = buttons(container, SY.map(function (q) { return q[0].split(' ')[0]; }), function (k) { s = k; act(k); draw(); });
    var out = readout(container);
    function fmt(y) { return y >= 1e9 ? sg(y / 1e9, 2) + ' billion years' : y >= 1e6 ? sg(y / 1e6, 1) + ' million years' : Math.round(y).toLocaleString('en-GB') + ' years'; }
    function draw() {
      setVal(container, 'lp2-dc-r', sg(r, 2));
      var n = Math.log(1 + r) / Math.LN2, age = n * SY[s][1];
      var c = C(), A = newSVG(svgWrap, container, 270, 'Fractions of parent and daughter atoms against time in half-lives'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 226, x0: 0, x1: 3.2, y0: 0, y1: 1, xl: 'time (half-lives)', yl: 'fraction of original parent atoms' };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o);
      [1, 2, 3].forEach(function (h) { el('line', { x1: ax.X(h), y1: o.T, x2: ax.X(h), y2: o.B, stroke: c.faint, 'stroke-dasharray': '2 4' }, svg); });
      fplot(svg, ax, o, function (t) { return Math.pow(0.5, t); }, { stroke: BLUE, 'stroke-width': 2.8 });
      fplot(svg, ax, o, function (t) { return 1 - Math.pow(0.5, t); }, { stroke: RED, 'stroke-width': 2.8 });
      legend(svg, [[BLUE, 'parent remaining'], [RED, 'daughter formed']], o.L + 12, o.T + 12, fs, c);
      if (n <= 3.2) { el('line', { x1: ax.X(n), y1: o.T, x2: ax.X(n), y2: o.B, stroke: PURPLE, 'stroke-width': 1.5 }, svg); el('circle', { cx: ax.X(n), cy: ax.Y(Math.pow(0.5, n)), r: 5.5, fill: BLUE }, svg); el('circle', { cx: ax.X(n), cy: ax.Y(1 - Math.pow(0.5, n)), r: 5.5, fill: RED }, svg); }
      out.innerHTML = 'For <strong>' + SY[s][0] + '</strong> (half-life ' + fmt(SY[s][1]) + '), a daughter-to-parent ratio of ' + sg(r, 2) + ' means ' + sg(n, 2) + ' half-lives have passed: an age of <strong>' + fmt(age) + '</strong>. ' + (s === 3 && age > 5e4 ? 'Beyond about 50,000 years too little carbon-14 is left to measure. ' : '') + (age > 4.6e9 ? 'That is older than the Earth: no real sample gives this ratio for this system. ' : '') + 'Used for: ' + SY[s][2] + '.' +
        NOTE + 'Age t = (half-life ÷ ln 2) × ln(1 + D/P), assuming no daughter atoms at the start and none gained or lost since. Geologists test both assumptions with isochrons and by comparing several systems. Radiocarbon is measured as the remaining carbon-14 relative to carbon-12, but the decay law is the same.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: deep time
     ----------------------------------------------------------------------- */
  FIG['fig-lp2-deep'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var EV = [[4540, 'Earth forms'], [4400, 'oldest mineral grains'], [3500, 'oldest widely accepted fossils'], [2400, 'oxygen builds up in the air'], [539, 'Cambrian explosion of animals'], [252, 'end-Permian mass extinction'], [66, 'non-bird dinosaurs die out'], [0.3, 'Homo sapiens appears']], lg = false, k = 4;
    var svgWrap = div('', container);
    var act = buttons(container, ['Linear time', 'Logarithmic time'], function (i) { lg = i === 1; act(i); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lp2-dp-k', label: 'Event', min: 0, max: EV.length - 1, step: 1, value: k, unit: '', onChange: function (v) { k = v; draw(); } });
    var out = readout(container);
    function clock(ma) { var s = (1 - ma / 4540) * 86400, h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = Math.round(s % 60); return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m + ':' + (sec < 10 ? '0' : '') + sec; }
    function draw() {
      setVal(container, 'lp2-dp-k', (k + 1) + ' of ' + EV.length);
      var c = C(), narrow = (svgWrap.clientWidth || container.clientWidth || 700) < 560, A = newSVG(svgWrap, container, 300, 'Major events in Earth history placed on a time line'), svg = A.svg, fs = A.fs, W = A.W;
      var x0 = narrow ? 20 : 40, x1 = W - (narrow ? 20 : 40), yb = 40, X = function (ma) { return lg ? x0 + (x1 - x0) * (Math.log10(4540) - Math.log10(Math.max(ma, 0.1))) / (Math.log10(4540) + 1) : x0 + (x1 - x0) * (1 - ma / 4540); };
      var eras = [[4540, 4000, 'Hadean', '#7c2d12'], [4000, 2500, 'Archean', '#b45309'], [2500, 539, 'Proterozoic', '#d97706'], [539, 0, 'Phanerozoic', '#0e7490']];
      eras.forEach(function (e) { var a = X(e[0]), b = X(Math.max(e[1], 0.1)); el('rect', { x: a, y: yb, width: Math.max(1, b - a), height: 22, fill: e[3], 'fill-opacity': 0.75 }, svg); if (b - a > 60) txt(svg, (a + b) / 2, yb + 15, e[2], { size: fs(10), fill: '#fff', weight: 600 }); });
      txt(svg, x0, yb - 8, lg ? '4.5 billion years ago' : '4.5 billion years ago', { size: fs(9), fill: c.muted, anchor: 'start' }); txt(svg, x1, yb - 8, 'today', { size: fs(9), fill: c.muted, anchor: 'end' });
      EV.forEach(function (e, i) {
        var x = X(e[0]), on = i === k;
        if (true) { var yy = yb + 40 + i * 30; el('line', { x1: x, y1: yb + 22, x2: x, y2: yy - 10, stroke: on ? PURPLE : c.faint, 'stroke-width': on ? 2 : 1 }, svg); el('circle', { cx: x, cy: yb + 22, r: on ? 5 : 3, fill: on ? PURPLE : c.ink2 }, svg); txt(svg, Math.min(Math.max(x, x0 + 70), x1 - 70), yy + 2, e[1], { size: fs(10), fill: on ? PURPLE : c.ink2, weight: on ? 700 : 400 }); }
        else { var up = i % 2 === 0, y2 = up ? yb - 30 - (i % 4 === 0 ? 0 : 0) : yb + 52 + (i % 4 === 1 ? 0 : 26); el('line', { x1: x, y1: up ? yb : yb + 22, x2: x, y2: up ? y2 + 4 : y2 - 12, stroke: on ? PURPLE : c.faint, 'stroke-width': on ? 2 : 1 }, svg); el('circle', { cx: x, cy: up ? yb : yb + 22, r: on ? 5 : 3, fill: on ? PURPLE : c.ink2 }, svg); txt(svg, Math.min(Math.max(x, x0 + 60), x1 - 60), up ? y2 - 2 - (i % 4 === 2 ? 22 : 0) : y2, e[1], { size: fs(10), fill: on ? PURPLE : c.ink2, weight: on ? 700 : 400 }); }
      });
      var ma = EV[k][0];
      out.innerHTML = '<strong>' + EV[k][1] + '</strong>: about ' + (ma >= 1000 ? sg(ma / 1000, 2) + ' billion' : ma >= 1 ? Math.round(ma) + ' million' : Math.round(ma * 1000) + ' thousand') + ' years ago. If the Earth’s whole history were squeezed into one day starting at midnight, this would happen at <strong>' + clock(ma) + '</strong>. ' + (ma < 1 ? 'Our species has existed for only the last few seconds; all of recorded history fits in the final fifth of a second.' : ma < 600 ? 'Animals with shells and skeletons arrive only in the last three hours of the day.' : 'For most of the day, life was microscopic.') +
        NOTE + 'Ages rounded from radiometric dating. Switch to logarithmic time to spread out the recent events, which crowd together on a linear scale.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-lp2'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Steno’s principle of superposition says…', options: ['Lower layers are older than those above', 'Layers are all the same age', 'Fossils float up', 'Rocks melt from the top'], answer: 0, explanation: 'Unless the sequence has been overturned.' },
      { question: 'An unconformity is…', options: ['A buried erosion surface marking a gap in time', 'A fault', 'A fossil', 'A volcano'], answer: 0, explanation: 'Hutton’s Siccar Point.' },
      { question: 'A dyke that cuts through layers is…', options: ['Younger than the layers', 'Older than the layers', 'The same age', 'Impossible to date'], answer: 0, explanation: 'Cross-cutting relationships.' },
      { question: 'Granite and basalt are…', options: ['Igneous rocks', 'Sedimentary rocks', 'Metamorphic rocks', 'Minerals'], answer: 0, explanation: 'Formed from magma.' },
      { question: 'Marble forms when limestone is…', options: ['Heated and squeezed', 'Eroded', 'Melted completely', 'Frozen'], answer: 0, explanation: 'Metamorphism.' },
      { question: 'William Smith matched layers across England using…', options: ['Fossils', 'Radioactivity', 'Magnetism', 'Colour only'], answer: 0, explanation: 'Faunal succession.' },
      { question: 'After two half-lives, the fraction of parent atoms left is…', options: ['1/4', '1/2', '0', '1/8'], answer: 0, explanation: '1/2 × 1/2.' },
      { question: 'Carbon-14 dating works only to about…', options: ['50,000 years', '4.5 billion years', '1 million years', '100 years'], answer: 0, explanation: 'Half-life 5730 years.' },
      { question: 'Patterson found the Earth’s age to be about…', options: ['4.55 billion years', '6000 years', '100 million years', '13.8 billion years'], answer: 0, explanation: 'From meteorite lead.' },
      { question: '“Uniformitarianism” is the idea that…', options: ['Present-day processes, over long times, explain the rock record', 'All rocks are uniform', 'The Earth never changes', 'Catastrophes never happen'], answer: 0, explanation: 'Hutton and Lyell.' }
    ]);
  };
})();
