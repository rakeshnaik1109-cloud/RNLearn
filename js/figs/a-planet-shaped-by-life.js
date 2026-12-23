/* ==========================================================================
   RNLearn — The Living Planet | A Planet Shaped by Life, Part 10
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
  var SER_PART = 10;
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
    { name: 'Life and climate', color: '#b45309' },
    { name: 'Catastrophes', color: '#dc2626' },
    { name: 'The age of humans', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1969', icon: '❄️', era: 0, sec: 5, title: 'Budyko’s runaway ice', text: 'Mikhail Budyko shows that a modest dimming of the Sun could let ice spread to the equator, because ice reflects sunlight.' },
    { year: '1974', icon: '🌍', era: 0, sec: 4, title: 'Gaia', text: 'James Lovelock and Lynn Margulis propose that life helps regulate the atmosphere and climate of the Earth.' },
    { year: '1980', icon: '☄️', era: 1, sec: 7, title: 'The iridium layer', text: 'Luis and Walter Alvarez and colleagues find an excess of iridium at the end of the Cretaceous and propose an asteroid impact.' },
    { year: '1982', icon: '📉', era: 1, sec: 6, title: 'The Big Five', text: 'David Raup and Jack Sepkoski identify five mass extinctions standing out from the background in the marine fossil record.' },
    { year: '1991', icon: '🕳️', era: 1, sec: 7, title: 'Chicxulub', text: 'Alan Hildebrand and colleagues identify a buried crater about 180 km across on the Yucatán Peninsula, of the right age.' },
    { year: '1992', icon: '🧊', era: 0, sec: 5, title: 'Snowball Earth', text: 'Joseph Kirschvink coins “Snowball Earth” for glaciations that reached the tropics about 700 million years ago.' },
    { year: '2000', icon: '🧪', era: 0, sec: 3, title: 'Sulphur clocks', text: 'James Farquhar and colleagues find a sulphur-isotope signal that vanishes about 2.4 billion years ago, dating the rise of oxygen.' },
    { year: '2002', icon: '🏙️', era: 2, sec: 8, title: 'The Anthropocene', text: 'Paul Crutzen argues that humanity has become a geological force, and names a new epoch.' }
  ];
  FIG['fig-lp10-timeline'] = function (figEl) {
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
     Figure: the history of oxygen
     ----------------------------------------------------------------------- */
  FIG['fig-lp10-o2'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var t = 2.3;
    var LO = [[4.0, -7], [2.5, -7], [2.43, -6], [2.3, -2.5], [2.1, -1.5], [1.9, -3], [0.8, -3], [0.55, -1], [0.42, -0.6], [0.3, -0.3], [0, -0.1]];
    var HI = [[4.0, -5], [2.5, -5], [2.43, -4.5], [2.3, -0.6], [2.1, 0], [1.9, -1], [0.8, -1], [0.55, -0.3], [0.3, 0.2], [0, 0]];
    var EV = [[3.5, 'Early microbial mats (stromatolites)'], [2.4, 'Great Oxidation Event'], [2.2, 'A brief oxygen overshoot'], [1.5, 'The “boring billion”: low, steady oxygen'], [0.72, 'Snowball Earth glaciations'], [0.54, 'Animals spread: the Cambrian'], [0.3, 'Forests: oxygen peaks near 30%'], [0, 'Today: 21% oxygen']];
    function interp(A, x) { for (var i = 0; i < A.length - 1; i++) if (x <= A[i][0] && x >= A[i + 1][0]) { var f = (A[i][0] - x) / (A[i][0] - A[i + 1][0]); return A[i][1] + f * (A[i + 1][1] - A[i][1]); } return A[A.length - 1][1]; }
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lp10-o2-t', label: 'Time before present', min: 0, max: 4, step: 0.01, value: t, unit: ' billion years', onChange: function (x) { t = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'lp10-o2-t', t.toFixed(2) + ' billion years ago');
      var c = C(), A = newSVG(svgWrap, container, 270, 'Atmospheric oxygen, as a fraction of today’s level on a logarithmic scale, over four billion years, with a band of uncertainty'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 56, R: W - 14, T: 14, B: 226, x0: 4, x1: 0, y0: -7, y1: 0.5, xl: 'billion years before present', yl: 'oxygen (fraction of today)', xt: [[4, '4'], [3, '3'], [2, '2'], [1, '1'], [0, '0']], yt: [[-6, '10⁻⁶'], [-4, '10⁻⁴'], [-2, '1%'], [-1, '10%'], [0, '100%']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 56; o.R = o.L + pw - 70; }
      var ax = plotAxes(svg, c, fs, o), up = [], dn = [];
      for (var k = 0; k <= 400; k++) { var x = 4 - k / 100; up.push(ax.X(x) + ' ' + ax.Y(interp(HI, x))); dn.push(ax.X(x) + ' ' + ax.Y(interp(LO, x))); }
      el('path', { d: 'M' + up.join(' L') + ' L' + dn.reverse().join(' L') + ' Z', fill: TEAL, 'fill-opacity': 0.3, stroke: TEAL }, svg);
      el('line', { x1: ax.X(t), y1: o.T, x2: ax.X(t), y2: o.B, stroke: PURPLE, 'stroke-width': 2 }, svg);
      [[2.4, 'GOE'], [0.6, 'NOE']].forEach(function (q) { txt(svg, ax.X(q[0]), ax.Y(-6.6), q[1], { size: fs(9), fill: c.ink2, weight: 700 }); });
      var ev = EV.reduce(function (a, e) { return Math.abs(e[0] - t) < Math.abs(a[0] - t) ? e : a; }, EV[0]), lo = Math.pow(10, interp(LO, t)), hi = Math.pow(10, interp(HI, t));
      function pc(v) { return v >= 0.01 ? Math.round(v * 100) + '%' : v >= 1e-4 ? (v * 100).toFixed(2) + '%' : 'under 0.01%'; }
      out.innerHTML = t.toFixed(2) + ' billion years ago, oxygen was roughly <strong>' + pc(lo) + ' to ' + pc(hi) + '</strong> of today’s level. Nearest milestone: <strong>' + ev[1] + '</strong> (' + (ev[0] ? ev[0] + ' billion years ago' : 'now') + '). For half the Earth’s history the air held almost no oxygen. Cyanobacteria, which split water using sunlight, had probably evolved by about 2.7–3 billion years ago, but their oxygen was used up by iron and volcanic gases until the Great Oxidation Event (GOE). A second rise, the Neoproterozoic Oxygenation Event (NOE), preceded the spread of large animals.' +
        NOTE + 'Wide band of uncertainty after Lyons, Reinhard and Planavsky (2014); the Proterozoic levels in particular are still debated.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: ice–albedo feedback and Snowball Earth
     ----------------------------------------------------------------------- */
  FIG['fig-lp10-snow'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Sp = 100, F = 0;
    function alb(T) { return 0.62 - 0.32 * (1 + Math.tanh((T + 10) / 8)) / 2; }
    function absd(T) { return 340.25 * Sp / 100 * (1 - alb(T)); }
    function emit(T) { return 203.3 + 2.09 * T - F; }
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lp10-sn-s', label: 'Sunlight (% of today)', min: 85, max: 110, step: 0.5, value: Sp, unit: '%', onChange: function (x) { Sp = x; draw(); } });
    FIG.slider(ctr, { id: 'lp10-sn-f', label: 'Greenhouse forcing from CO₂', min: -20, max: 60, step: 1, value: F, unit: ' W/m²', onChange: function (x) { F = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'lp10-sn-s', Sp.toFixed(1) + '%'); setVal(container, 'lp10-sn-f', (F > 0 ? '+' : '') + F + ' W/m²');
      var c = C(), A = newSVG(svgWrap, container, 270, 'Absorbed sunlight and emitted heat against global temperature; their crossings are the possible climates, one of them a Snowball Earth'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 226, x0: -60, x1: 40, y0: 60, y1: 320, xl: 'global mean temperature (°C)', yl: 'energy flow (W/m²)' };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      el('rect', { x: ax.X(-60), y: o.T, width: ax.X(-10) - ax.X(-60), height: o.B - o.T, fill: BLUE, 'fill-opacity': 0.06 }, svg);
      fplot(cl, ax, o, absd, { stroke: AMBER, 'stroke-width': 2.6 }, 300);
      fplot(cl, ax, o, emit, { stroke: RED, 'stroke-width': 2.6 });
      var eq = [], prev = absd(-60) - emit(-60);
      for (var T = -60; T <= 40; T += 0.1) { var d = absd(T) - emit(T); if ((d > 0) !== (prev > 0)) eq.push([T, d < prev]); prev = d; }
      eq.forEach(function (e) { el('circle', { cx: ax.X(e[0]), cy: ax.Y(absd(e[0])), r: 6, fill: e[1] ? GREEN : '#fff', stroke: e[1] ? GREEN : c.ink2, 'stroke-width': 2 }, svg); });
      if (W < 560) { legend(svg, [[AMBER, 'sunlight absorbed']], o.L + 8, o.T + 12, fs, c); legend(svg, [[RED, 'heat emitted']], o.L + 8, o.T + 28, fs, c); }
      else legend(svg, [[AMBER, 'sunlight absorbed'], [RED, 'heat emitted to space'], [GREEN, 'stable climate']], o.L + 10, o.T + 12, fs, c);
      var st = eq.filter(function (e) { return e[1]; }).map(function (e) { return Math.round(e[0]) + ' °C'; });
      out.innerHTML = 'Where the curves cross, sunlight absorbed balances heat emitted: a possible climate. Below about −10 °C ice spreads and reflects more sunlight, so the absorbed curve drops. With ' + Sp.toFixed(1) + '% of today’s sunlight and ' + (F > 0 ? '+' : '') + F + ' W/m² of extra greenhouse forcing there ' + (st.length === 1 ? 'is one stable climate, at <strong>' + st[0] + '</strong>' + (parseInt(st[0], 10) < -10 ? ': a <strong>Snowball Earth</strong>' : '') : 'are <strong>two stable climates</strong>, at ' + st.join(' and ') + ', separated by an unstable one (open circle)') + '. Budyko’s insight was that the warm climate can vanish: dim the Sun or cut the greenhouse enough and the Earth plunges into the snowball. Getting out needs a huge greenhouse forcing, built up over millions of years as volcanoes add CO₂ that frozen continents cannot weather away. Try lowering the sunlight to 88%: the warm climate disappears and only the snowball remains. Then raise the forcing: only at about +40 W/m² does the snowball state vanish and the climate jump to a hot one. Bringing the sunlight back to 100% does not undo the freeze on its own: the climate stays snowbound, an example of hysteresis.' +
        NOTE + 'Zero-dimensional energy balance after Budyko (1969): emitted = 203.3 + 2.09T − forcing (W/m², T in °C), albedo falling smoothly from 0.62 (icy) to 0.30 (ice-free) around −10 °C. Illustrative, not a climate model.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: mass extinctions
     ----------------------------------------------------------------------- */
  FIG['fig-lp10-ext'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var BF = [
      ['End-Ordovician', 445, 85, 'Glaciation and falling sea level, as a supercontinent drifted over the South Pole.'],
      ['Late Devonian', 372, 75, 'A drawn-out crisis with low-oxygen oceans, possibly linked to the spread of land plants and to volcanism.'],
      ['End-Permian', 252, 90, 'The Siberian Traps erupted vast volumes of lava and gas: extreme warming, acid oceans and lost oxygen. The worst extinction, completed in about 60,000 years.'],
      ['End-Triassic', 201, 80, 'Eruptions as Pangaea split and the Atlantic opened; dinosaurs then rose to dominance.'],
      ['End-Cretaceous', 66, 76, 'An asteroid about 10 km across struck Chicxulub, with Deccan eruptions in the background. The non-bird dinosaurs vanished.']];
    var k = 4, r = rng(3), bg = [];
    for (var t = 540; t >= 0; t -= 6) bg.push([t, 10 + 18 * r() * r() + 10 * Math.exp(-(540 - t) / 60)]);
    var svgWrap = div('', container);
    var act = buttons(container, BF.map(function (b) { return b[0]; }), function (i) { k = i; act(i); draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 260, 'Extinction intensity through the last 540 million years, with five tall spikes for the mass extinctions'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 216, x0: 545, x1: 0, y0: 0, y1: 100, xl: 'million years ago', yl: 'species lost (%)', xt: [[500, '500'], [400, '400'], [300, '300'], [200, '200'], [100, '100'], [0, '0']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o), bw = Math.max(2, (ax.X(0) - ax.X(6)) * 0.8);
      bg.forEach(function (b) { el('rect', { x: ax.X(b[0]) - bw / 2, y: ax.Y(b[1]), width: bw, height: ax.Y(0) - ax.Y(b[1]), fill: c.muted, 'fill-opacity': 0.35 }, svg); });
      BF.forEach(function (b, i) { el('rect', { x: ax.X(b[1]) - bw, y: ax.Y(b[2]), width: 2 * bw, height: ax.Y(0) - ax.Y(b[2]), fill: i === k ? RED : AMBER, 'fill-opacity': i === k ? 0.95 : 0.6 }, svg); if (W >= 560 || i === k) txt(svg, ax.X(b[1]), ax.Y(b[2]) - 5, W < 560 ? b[0] : b[0].replace('End-', ''), { size: fs(9), fill: i === k ? RED : c.ink2, weight: i === k ? 700 : 400 }); });
      var b = BF[k];
      out.innerHTML = '<strong>' + b[0] + '</strong>, about ' + b[1] + ' million years ago: roughly <strong>' + (k === 2 ? '90% or more' : b[2] + '%') + '</strong> of marine species lost. ' + b[3] + ' Between such crises, species go extinct at a low background rate; Raup and Sepkoski’s “Big Five” stand far above it. Each reshaped life: after the End-Permian, reefs took millions of years to return; after the End-Cretaceous, mammals diversified into the empty niches.' +
        NOTE + 'Species-loss figures are rough estimates extrapolated from the loss of genera and families, and vary between studies; the grey background bars are schematic.</span>';
    }
    act(4); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the human footprint
     ----------------------------------------------------------------------- */
  FIG['fig-lp10-anth'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var PR = [
      ['Carbon dioxide', 'billion tonnes of CO₂ a year', ['volcanoes', 0.3], ['people', 37], 'Gerlach (2011); Friedlingstein and colleagues (2023)'],
      ['Nitrogen fixed', 'million tonnes of nitrogen a year', ['natural, on land', 60], ['people (fertiliser, crops, burning)', 210], 'Fowler and colleagues (2013)'],
      ['Mammal biomass', 'billion tonnes of carbon', ['wild mammals', 0.007], ['humans and livestock', 0.16], 'Bar-On, Phillips and Milo (2018)'],
      ['Mass of things', 'trillion tonnes (2020)', ['all living biomass', 1.1], ['human-made (concrete, metal, plastic…)', 1.1], 'Elhacham and colleagues (2020)']];
    var k = 0;
    var svgWrap = div('', container);
    var act = buttons(container, PR.map(function (p) { return p[0]; }), function (i) { k = i; act(i); draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 220, 'Paired bars comparing a natural flow or stock with the human one'), svg = A.svg, fs = A.fs, W = A.W;
      var p = PR[k], mx = Math.max(p[2][1], p[3][1]), L = 16, R = W - 16, bw = (R - L), y0 = 40;
      txt(svg, L, 24, p[0] + ' (' + p[1] + ')', { size: fs(11), fill: c.ink, anchor: 'start', weight: 700 });
      [[p[2], GREEN], [p[3], RED]].forEach(function (q, i) {
        var y = y0 + i * 80, w = Math.max(3, bw * q[0][1] / mx);
        el('rect', { x: L, y: y, width: w, height: 40, fill: q[1], 'fill-opacity': 0.8, rx: 3 }, svg);
        txt(svg, L, y + 58, q[0][0] + ': ' + q[0][1].toLocaleString('en-GB'), { size: fs(10), fill: c.ink2, anchor: 'start' });
      });
      var ratio = p[3][1] / p[2][1];
      out.innerHTML = '<strong>' + p[0] + '</strong>: ' + p[3][0] + ' ' + (ratio > 1.5 ? 'exceed ' + p[2][0] + ' by about <strong>' + Math.round(ratio) + ' times</strong>' : 'now roughly <strong>equal</strong> ' + p[2][0]) + '. People now move more carbon and nitrogen than natural processes, outweigh wild mammals many times over with their livestock, and have built as much mass as all living things. That is why Paul Crutzen argued that humanity had become a geological force, and proposed the name <strong>Anthropocene</strong>.' +
        NOTE + 'Round figures from ' + p[4] + '. Bars are on a linear scale.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-lp10'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The Great Oxidation Event happened about…', options: ['2.4 billion years ago', '66 million years ago', '10,000 years ago', '4.5 billion years ago'], answer: 0, explanation: 'Dated by sulphur isotopes.' },
      { question: 'Which organisms first filled the air with oxygen?', options: ['Cyanobacteria', 'Trees', 'Animals', 'Fungi'], answer: 0, explanation: 'Photosynthetic bacteria.' },
      { question: 'Why can ice spread runaway-style?', options: ['Ice reflects sunlight, cooling further', 'Ice is heavy', 'Ice makes CO₂', 'Ice is warm'], answer: 0, explanation: 'Ice–albedo feedback.' },
      { question: 'How did the Earth escape Snowball Earth?', options: ['Volcanic CO₂ built up until it melted the ice', 'The Sun exploded', 'An asteroid', 'Plants'], answer: 0, explanation: 'No weathering on a frozen planet.' },
      { question: 'The worst mass extinction was the…', options: ['End-Permian', 'End-Cretaceous', 'End-Triassic', 'Holocene'], answer: 0, explanation: 'About 90% of marine species.' },
      { question: 'Evidence for the dinosaur-killing impact includes…', options: ['An iridium layer and the Chicxulub crater', 'Fossil footprints', 'Ice cores', 'Tree rings'], answer: 0, explanation: 'Alvarez 1980; Hildebrand 1991.' },
      { question: 'The Siberian Traps are…', options: ['Huge lava outpourings linked to the End-Permian', 'Ice sheets', 'Fossil beds', 'Craters'], answer: 0, explanation: 'Flood basalts.' },
      { question: 'The Gaia hypothesis says…', options: ['Life helps regulate the Earth’s environment', 'The Earth is flat', 'Life began on Mars', 'Climate never changes'], answer: 0, explanation: 'Lovelock and Margulis.' },
      { question: 'Humans and livestock compared with wild mammals by biomass are about…', options: ['20 times more', 'Equal', 'Half', 'A tenth'], answer: 0, explanation: 'Bar-On and colleagues, 2018.' },
      { question: 'Who named the Anthropocene?', options: ['Paul Crutzen', 'Charles Darwin', 'Louis Agassiz', 'James Hutton'], answer: 0, explanation: '2002 (with Eugene Stoermer, 2000).' }
    ]);
  };
})();
