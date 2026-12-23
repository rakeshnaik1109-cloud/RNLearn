/* ==========================================================================
   RNLearn — The Living Planet | Volcanoes and Hotspots, Part 5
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
  var SER_PART = 5;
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
    { name: 'Eyewitnesses', color: '#b45309' },
    { name: 'Great eruptions', color: '#dc2626' },
    { name: 'Modern volcanology', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '79', icon: '🏛️', era: 0, sec: 3, title: 'Vesuvius', text: 'Vesuvius buries Pompeii and Herculaneum. Pliny the Younger’s letters give the first detailed eyewitness account of an explosive eruption.' },
    { year: '1783', icon: '🌫️', era: 0, sec: 8, title: 'Laki', text: 'An eight-month fissure eruption in Iceland spreads a sulphurous haze over Europe; Benjamin Franklin wonders whether it caused the cold winter that followed.' },
    { year: '1815', icon: '❄️', era: 1, sec: 8, title: 'Tambora', text: 'The largest eruption in recorded history, in Indonesia. The next year becomes the “year without a summer” in Europe and North America.' },
    { year: '1883', icon: '🌅', era: 1, sec: 5, title: 'Krakatau', text: 'Explosions heard thousands of kilometres away; tsunamis kill tens of thousands, and vivid sunsets are seen around the world.' },
    { year: '1963', icon: '🏝️', era: 2, sec: 6, title: 'Hotspots', text: 'J. Tuzo Wilson proposes that the Hawaiian islands formed as the Pacific plate moved over a fixed source of magma.' },
    { year: '1971', icon: '🔥', era: 2, sec: 7, title: 'Mantle plumes', text: 'W. Jason Morgan suggests that hotspots are fed by plumes of hot rock rising from deep in the mantle.' },
    { year: '1980', icon: '🌋', era: 2, sec: 5, title: 'Mount St Helens', text: 'A sideways blast follows a huge landslide; the eruption is one of the best-studied ever.' },
    { year: '1991', icon: '🛰️', era: 2, sec: 8, title: 'Pinatubo', text: 'Timely forecasts save thousands of lives; its sulphur haze cools the globe by about half a degree for a year or two.' }
  ];
  FIG['fig-lp5-timeline'] = function (figEl) {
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
     Figure: magma viscosity
     ----------------------------------------------------------------------- */
  FIG['fig-lp5-visc'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var MG = [
      { n: 'Basalt', si: 50, col: RED, l0: 2, T0: 1200, ex: 'Hawaii, Iceland' },
      { n: 'Andesite', si: 60, col: AMBER, l0: 5, T0: 1000, ex: 'Andes, Mount St Helens' },
      { n: 'Rhyolite', si: 72, col: PURPLE, l0: 8, T0: 800, ex: 'Yellowstone, Taupō' }];
    var k = 0, T = 1200;
    function lv(m, t) { return m.l0 + 0.012 * (m.T0 - t); }
    var svgWrap = div('', container);
    var act = buttons(container, MG.map(function (m) { return m.n; }), function (i) { k = i; act(i); T = MG[i].T0; var sl = container.querySelector('#lp5-vs-t'); if (sl) sl.value = T; draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lp5-vs-t', label: 'Temperature', min: 700, max: 1300, step: 10, value: T, unit: ' °C', onChange: function (x) { T = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'lp5-vs-t', T + ' °C');
      var c = C(), A = newSVG(svgWrap, container, 270, 'Viscosity of three magmas on a logarithmic scale against temperature'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 56, R: W - 14, T: 14, B: 226, x0: 700, x1: 1300, y0: 0, y1: 14, xl: 'temperature (°C)', yl: 'viscosity (Pa·s)', yt: [[0, '1'], [2, '100'], [4, '10⁴'], [6, '10⁶'], [8, '10⁸'], [10, '10¹⁰'], [12, '10¹²'], [14, '10¹⁴']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 56; o.R = o.L + pw - 70; }
      var ax = plotAxes(svg, c, fs, o), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      [[2.5, 'honey'], [4.5, 'peanut butter'], [10.5, 'window putty']].forEach(function (r) { el('line', { x1: o.L, y1: ax.Y(r[0]), x2: o.R, y2: ax.Y(r[0]), stroke: c.faint, 'stroke-dasharray': '3 4' }, svg); txt(svg, o.L + 4, ax.Y(r[0]) - 4, r[1], { size: fs(9), fill: c.muted, anchor: 'start' }); });
      MG.forEach(function (m, i) { fplot(cl, ax, o, function (t) { return lv(m, t); }, { stroke: m.col, 'stroke-width': i === k ? 3.2 : 1.6, 'stroke-opacity': i === k ? 1 : 0.5 }); var tl = m.T0 + 60; if (lv(m, tl) < 13.5) txt(svg, ax.X(tl) + 4, ax.Y(lv(m, tl)) - 6, m.n, { size: fs(10), fill: m.col, anchor: 'start', weight: 600 }); });
      var m = MG[k], L = lv(m, T), eta = Math.pow(10, L), v = 0.0054 / eta, vs;
      el('circle', { cx: ax.X(T), cy: ax.Y(Math.min(14, L)), r: 6.5, fill: m.col, stroke: '#fff', 'stroke-width': 2 }, svg);
      vs = v * 3600 > 1 ? sg(v * 3600, 2) + ' m an hour' : v * 360000 > 1 ? sg(v * 360000, 2) + ' cm an hour' : v * 86400 * 1000 > 1 ? sg(v * 86400 * 1000, 2) + ' mm a day' : sg(v * 3.15e7 * 1000, 2) + ' mm a year';
      out.innerHTML = '<strong>' + m.n + '</strong> (about ' + m.si + '% silica; e.g. ' + m.ex + ') at ' + T + ' °C has a viscosity of about <strong>10<sup>' + L.toFixed(1) + '</sup> Pa·s</strong>. A 2 mm gas bubble rises through it at about <strong>' + vs + '</strong>. In runny basalt, gas escapes easily and eruptions are gentle fountains and lava flows. In sticky, silica-rich rhyolite the gas is trapped until the pressure shatters the magma: explosive eruptions. Cooling makes every magma stiffer, by roughly a factor of ten for each 80 °C here.' +
        NOTE + 'Schematic straight-line fits on a log scale, through typical eruption temperatures and viscosities; real magmas also depend strongly on water content and crystals (Giordano and colleagues, 2008). Bubble speed from Stokes’ law, v = 2Δρgr²/(9η).</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: volcanic explosivity index
     ----------------------------------------------------------------------- */
  FIG['fig-lp5-vei'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var V = 5;
    var EX = ['Kīlauea lava flows', 'Stromboli', 'Etna, typical', 'Nevado del Ruiz 1985', 'Eyjafjallajökull 2010', 'Vesuvius 79; Mount St Helens 1980', 'Krakatau 1883; Pinatubo 1991', 'Tambora 1815', 'Toba, about 74,000 years ago'];
    var FR = ['continuous', 'daily', 'every few weeks', 'a few each year', 'about one a year', 'about one a decade', 'a few a century', 'one or two a thousand years', 'once in tens of thousands of years'];
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lp5-ve-v', label: 'Volcanic explosivity index', min: 0, max: 8, step: 1, value: V, unit: '', onChange: function (x) { V = x; draw(); } });
    var out = readout(container);
    function vol(i) { return i === 0 ? 3.5 : i === 1 ? 4 : i + 4; }
    function draw() {
      setVal(container, 'lp5-ve-v', 'VEI ' + V);
      var c = C(), A = newSVG(svgWrap, container, 270, 'Bar chart of the minimum volume of erupted material for each VEI level, on a logarithmic scale'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 56, R: W - 14, T: 14, B: 226, x0: -0.6, x1: 8.6, y0: 2, y1: 13, xl: 'VEI', yl: 'erupted volume (m³)', xt: [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6'], [7, '7'], [8, '8']], yt: [[2, '100'], [3, '10³'], [5, '10⁵'], [7, '10⁷'], [9, '1 km³'], [11, '100 km³'], [13, '10⁴ km³']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 56; o.R = o.L + pw - 70; }
      var ax = plotAxes(svg, c, fs, o), bw = (ax.X(1) - ax.X(0)) * 0.7;
      for (var i = 0; i <= 8; i++) el('rect', { x: ax.X(i) - bw / 2, y: ax.Y(vol(i) + (i === 8 ? 1 : 0)), width: bw, height: ax.Y(2) - ax.Y(vol(i) + (i === 8 ? 1 : 0)), fill: i === V ? RED : AMBER, 'fill-opacity': i === V ? 0.9 : 0.35 }, svg);
      el('line', { x1: o.L, y1: ax.Y(Math.log10(4.1e11)), x2: o.R, y2: ax.Y(Math.log10(4.1e11)), stroke: BLUE, 'stroke-dasharray': '4 4' }, svg);
      txt(svg, o.L + 6, ax.Y(Math.log10(4.1e11)) - 5, 'Lake Geneva (about 89 km³)', { size: fs(9), fill: BLUE, anchor: 'start' });
      var vv = vol(V), vstr = vv < 9 ? '10<sup>' + vv + '</sup> m³' : vv === 9 ? '1 km³' : Math.pow(10, vv - 9) + ' km³';
      out.innerHTML = '<strong>VEI ' + V + '</strong>: ' + (V === 0 ? 'non-explosive, under 10<sup>4</sup> m³ of erupted material' : V === 8 ? 'over 1000 km³ of erupted material' : 'at least ' + vstr + ' of erupted material') + '. Example: ' + EX[V] + '. Frequency worldwide: ' + FR[V] + '. Above VEI 2, each step is <strong>ten times</strong> more material, and plumes rise higher, from a few hundred metres for VEI 1 to over 25 km for VEI 6 and above. A VEI 8 “supereruption” would bury a region the size of a country in ash.' +
        NOTE + 'After Newhall and Self (1982); the index also uses plume height and eruption style. Frequencies are rough global averages.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: a hotspot chain
     ----------------------------------------------------------------------- */
  FIG['fig-lp5-hot'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var t = 5, v = 9;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lp5-ht-t', label: 'Time elapsed', min: 0, max: 6, step: 0.1, value: t, unit: ' million years', onChange: function (x) { t = x; draw(); } });
    FIG.slider(ctr, { id: 'lp5-ht-v', label: 'Plate speed', min: 3, max: 12, step: 0.5, value: v, unit: ' cm/yr', onChange: function (x) { v = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'lp5-ht-t', sg(t, 2) + ' million years'); setVal(container, 'lp5-ht-v', sg(v, 2) + ' cm/yr');
      var c = C(), A = newSVG(svgWrap, container, 270, 'Cross-section of a plate moving over a fixed mantle plume, leaving a chain of volcanoes that get older and lower with distance'), svg = A.svg, fs = A.fs, W = A.W;
      var x0 = 16, x1 = W - 16, hx = x1 - (x1 - x0) * 0.12, kmpx = 700 / (x1 - x0), sea = 110, pt = 140, pb = 185;
      el('rect', { x: x0, y: 30, width: x1 - x0, height: sea - 30, fill: BLUE, 'fill-opacity': 0.06 }, svg);
      el('rect', { x: x0, y: sea, width: x1 - x0, height: pt - sea, fill: BLUE, 'fill-opacity': 0.25 }, svg);
      el('rect', { x: x0, y: pt, width: x1 - x0, height: pb - pt, fill: '#57534e' }, svg);
      el('rect', { x: x0, y: pb, width: x1 - x0, height: 75, fill: '#fca5a5', 'fill-opacity': 0.5 }, svg);
      el('path', { d: 'M' + (hx - 16) + ' 262 Q' + (hx - 10) + ' 210 ' + (hx - 6) + ' ' + pb + ' L' + (hx + 6) + ' ' + pb + ' Q' + (hx + 10) + ' 210 ' + (hx + 16) + ' 262 Z', fill: RED, 'fill-opacity': 0.75 }, svg);
      txt(svg, hx - 22, 252, 'plume (fixed)', { size: fs(10), fill: '#991b1b', anchor: 'end', weight: 600 });
      arrow(svg, x0 + 140, pt + 22, x0 + 60, pt + 22, '#fff', 2, 8); txt(svg, x0 + 150, pt + 26, 'plate moves', { size: fs(10), fill: '#fff', anchor: 'start' });
      var n = Math.floor(t / 0.8), labels = [];
      for (var i = 0; i <= n; i++) {
        var age = t - i * 0.8; if (age < 0) continue;
        var d = age * 1e6 * v / 1e5, x = hx - d / kmpx; if (x < x0 + 10) continue;
        var h = (i === n && age < 0.8 ? 1 : 1) * Math.max(0, 4.2 * Math.min(1, (age + 0.05) / 0.4) - 0.9 * Math.max(0, age - 0.4)), top = pt - (h / 5.2) * (pt - 30), w = (26 + 6 * Math.min(age, 3)) * Math.min(1, (x1 - x0) / 700);
        el('path', { d: 'M' + (x - w) + ' ' + pt + ' Q' + x + ' ' + (2 * top - pt) + ' ' + (x + w) + ' ' + pt + ' Z', fill: age < 0.8 ? '#b45309' : '#78716c' }, svg);
        if (age < 0.8) el('circle', { cx: x, cy: top - 4, r: 4, fill: RED }, svg);
        labels.push([x, top, age, d]);
      }
      labels.forEach(function (L, j) { if (W < 560 && j % 2) return; txt(svg, L[0], Math.min(L[1], sea) - 12, sg(L[2], 2) + ' Myr', { size: fs(9), fill: c.ink2 }); });
      txt(svg, x1 - 4, sea - 4, 'sea level', { size: fs(9), fill: BLUE, anchor: 'end' });
      var far = labels.length ? labels[0] : null;
      out.innerHTML = 'The plume stays put while the plate slides over it at ' + sg(v, 2) + ' cm a year, so each new volcano is carried away and a new one grows over the plume. After ' + sg(t, 2) + ' million years the oldest volcano shown is <strong>' + (far ? Math.round(far[3]) + ' km' : '0 km') + '</strong> from the hotspot. Volcanoes grow while over the plume, then die, erode and sink as the plate beneath them cools, ending as submerged seamounts. In Hawaii, Kīlauea is active today, while Kauaʻi, about 500 km away, is about 5 million years old: roughly 10 cm a year.' +
        NOTE + 'Schematic; a new volcano every 0.8 million years. Heights and widths are not to scale. Island ages after Clague and Dalrymple (1987).</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: volcanic cooling
     ----------------------------------------------------------------------- */
  FIG['fig-lp5-cool'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var S = 17;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lp5-cl-s', label: 'Sulphur dioxide injected', min: 1, max: 60, step: 1, value: S, unit: ' million tonnes', onChange: function (x) { S = x; draw(); } });
    var out = readout(container);
    function run() { var Cc = 6, lam = 1.2, tau = 1, dt = 0.01, T = 0, R = []; for (var k = 0; k <= 800; k++) { var tt = k * dt, F = tt < 0.25 ? -0.2 * S * tt / 0.25 : -0.2 * S * Math.exp(-(tt - 0.25) / tau); R.push([tt, F, T]); T += dt * (F - lam * T) / Cc; } return R; }
    function draw() {
      setVal(container, 'lp5-cl-s', S + ' million tonnes');
      var c = C(), A = newSVG(svgWrap, container, 270, 'Volcanic forcing and global temperature change over eight years after an eruption'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 56, R: W - 14, T: 14, B: 226, x0: 0, x1: 8, y0: -1.6, y1: 0.2, xl: 'years after the eruption', yl: 'temperature change (°C)', yt: [[0, '0'], [-0.4, '−0.4'], [-0.8, '−0.8'], [-1.2, '−1.2'], [-1.6, '−1.6']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 56; o.R = o.L + pw - 70; }
      var ax = plotAxes(svg, c, fs, o), R = run(), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.ink2 }, svg);
      el('path', { d: 'M' + R.map(function (r) { return ax.X(r[0]) + ' ' + ax.Y(r[1] / 10); }).join(' L'), fill: 'none', stroke: AMBER, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, cl);
      el('path', { d: 'M' + R.map(function (r) { return ax.X(r[0]) + ' ' + ax.Y(r[2]); }).join(' L'), fill: 'none', stroke: BLUE, 'stroke-width': 3 }, cl);
      var mn = R.reduce(function (a, r) { return r[2] < a[2] ? r : a; }, R[0]);
      el('circle', { cx: ax.X(mn[0]), cy: ax.Y(mn[2]), r: 6, fill: PURPLE }, svg);
      if (W < 560) { legend(svg, [[BLUE, 'temperature change']], o.L + 8, o.B - 26, fs, c); legend(svg, [[AMBER, 'forcing ÷ 10 (W/m²)']], o.L + 8, o.B - 10, fs, c); }
      else legend(svg, [[BLUE, 'global temperature change'], [AMBER, 'radiative forcing ÷ 10 (W/m²)']], o.L + 12, o.B - 10, fs, c);
      out.innerHTML = 'Sulphur dioxide reaching the stratosphere turns into tiny droplets of sulphuric acid that reflect sunlight. With ' + S + ' million tonnes the forcing peaks at about <strong>' + sg(0.2 * S, 2) + ' W/m²</strong> and the haze fades with an e-folding time of about a year. The globe cools by up to about <strong>' + sg(-mn[2], 2) + ' °C</strong>, ' + sg(mn[0], 2) + ' years after the eruption, then recovers over several years because the oceans respond slowly. Pinatubo (about 15–20 million tonnes) cooled the world by about half a degree; Tambora (perhaps 60) brought the year without a summer.' +
        NOTE + 'One-box energy balance, C dT/dt = F − λT, with C = 6 W·yr·m⁻²·K⁻¹ and λ = 1.2 W·m⁻²·K⁻¹, and forcing −0.2 W/m² per million tonnes (scaled from Pinatubo; Hansen and colleagues, 1992). Very large eruptions make bigger droplets that fall out faster, so cooling grows less than linearly.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-lp5'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Which magma is most viscous?', options: ['Rhyolite', 'Basalt', 'Both the same', 'Neither'], answer: 0, explanation: 'Most silica, lowest temperature.' },
      { question: 'Why are silica-rich magmas explosive?', options: ['Gas cannot escape the sticky magma', 'They are hotter', 'They contain no gas', 'They are runny'], answer: 0, explanation: 'Pressure builds until the magma fragments.' },
      { question: 'Each step of the VEI above 2 means…', options: ['Ten times more erupted material', 'Twice as much', 'A hundred times', 'Taller volcano'], answer: 0, explanation: 'Logarithmic scale.' },
      { question: 'Most volcanoes form…', options: ['At plate boundaries', 'At random', 'Only on islands', 'At the poles'], answer: 0, explanation: 'Ridges and subduction zones.' },
      { question: 'Hawaii is a…', options: ['Hotspot volcano chain', 'Subduction volcano', 'Mid-ocean ridge', 'Meteorite crater'], answer: 0, explanation: 'Wilson 1963.' },
      { question: 'Hawaiian islands get older towards…', options: ['The north-west', 'The south-east', 'No pattern', 'The equator'], answer: 0, explanation: 'The plate moves north-west over the plume.' },
      { question: 'Volcanic cooling is caused mainly by…', options: ['Sulphate droplets in the stratosphere', 'Ash on the ground', 'Carbon dioxide', 'Lava'], answer: 0, explanation: 'They reflect sunlight.' },
      { question: 'How long does volcanic cooling typically last?', options: ['A year or two', 'A day', 'A century', 'Forever'], answer: 0, explanation: 'The aerosol falls out within a few years.' },
      { question: 'The year without a summer (1816) followed…', options: ['Tambora', 'Krakatau', 'Pinatubo', 'Vesuvius'], answer: 0, explanation: '1815 eruption.' },
      { question: 'Subduction volcanoes melt because…', options: ['Water from the slab lowers the melting point', 'Friction', 'The core', 'Sunlight'], answer: 0, explanation: 'Flux melting.' }
    ]);
  };
})();
