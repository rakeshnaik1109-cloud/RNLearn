/* ==========================================================================
   RNLearn — The Living Planet | Mountains, Rivers and Erosion, Part 6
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
  var SER_PART = 6;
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
    { name: 'Weighing mountains', color: '#b45309' },
    { name: 'Shaping landscapes', color: '#dc2626' },
    { name: 'Tectonics and climate', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1749', icon: '⚖️', era: 0, sec: 3, title: 'Bouguer in the Andes', text: 'Pierre Bouguer finds that the Andes deflect a plumb line far less than their visible mass should.' },
    { year: '1802', icon: '🏞️', era: 1, sec: 6, title: 'Playfair’s rivers', text: 'John Playfair argues that rivers carve the valleys they flow in, tributaries joining at just the right level.' },
    { year: '1855', icon: '🏔️', era: 0, sec: 3, title: 'Pratt and Airy', text: 'John Pratt shows that the Himalaya pull a plumb line less than expected; George Airy explains it by deep, light roots beneath the mountains.' },
    { year: '1877', icon: '⛰️', era: 1, sec: 5, title: 'Gilbert’s Henry Mountains', text: 'Grove Karl Gilbert describes how erosion depends on slope, rock and water, laying the foundations of process geomorphology.' },
    { year: '1889', icon: '🛟', era: 0, sec: 3, title: 'Isostasy named', text: 'Clarence Dutton names isostasy, the floating balance of the crust on the mantle.' },
    { year: '1899', icon: '🔄', era: 1, sec: 5, title: 'Davis’s cycle', text: 'William Morris Davis proposes a cycle of youthful, mature and old landscapes as uplifted land wears down.' },
    { year: '1935', icon: '🪨', era: 1, sec: 6, title: 'Hjulström’s diagram', text: 'Filip Hjulström shows which flow speeds erode, carry or drop grains of each size.' },
    { year: '1990', icon: '🐔', era: 2, sec: 8, title: 'Chicken or egg?', text: 'Peter Molnar and Philip England ask whether rising mountains cooled the climate, or a changing climate made mountains look as if they had risen.' }
  ];
  FIG['fig-lp6-timeline'] = function (figEl) {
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
     Figure: Airy isostasy
     ----------------------------------------------------------------------- */
  FIG['fig-lp6-iso'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var h = 4, rc = 2.8, rm = 3.3;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lp6-is-h', label: 'Mountain height', min: 0, max: 8, step: 0.1, value: h, unit: ' km', onChange: function (x) { h = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'lp6-is-h', sg(h, 2) + ' km');
      var c = C(), A = newSVG(svgWrap, container, 300, 'Blocks of crust floating in the mantle: a higher mountain block has a deeper root'), svg = A.svg, fs = A.fs, W = A.W;
      var root = h * rc / (rm - rc), x0 = W < 560 ? 30 : Math.max(30, (W - 600) / 2), x1 = W - x0 - (W < 560 ? 0 : 0), s = 2.75, ysea = 42, T = 35;
      var Y = function (z) { return ysea - z * s; }, bw = (x1 - x0) / 3;
      el('rect', { x: x0, y: Y(0), width: x1 - x0, height: 300 - Y(0), fill: '#fca5a5', 'fill-opacity': 0.5 }, svg);
      txt(svg, x1 - 6, 294, 'mantle (3.3 g/cm³)', { size: fs(10), fill: '#991b1b', anchor: 'end' });
      [[0, 0], [1, h], [2, h / 2]].forEach(function (q, i) {
        var hh = q[1], r = hh * rc / (rm - rc), xa = x0 + q[0] * bw + 4, w = bw - 8;
        el('rect', { x: xa, y: Y(hh), width: w, height: (T + r + hh) * s, fill: '#d6a35c', stroke: '#92400e' }, svg);
        if (i === 1 && hh > 0.3) { el('line', { x1: xa + w + 2, y1: Y(-T), x2: xa + w + 2, y2: Y(-T - r), stroke: c.ink, 'stroke-width': 1.5 }, svg); txt(svg, xa + w / 2, Y(-T - r / 2) + 4, 'root ' + sg(r, 2) + ' km', { size: fs(10), fill: '#78350f', weight: 700 }); }
        txt(svg, xa + w / 2, Y(hh) - 6, hh > 0 ? sg(hh, 2) + ' km high' : 'lowland', { size: fs(10), fill: c.ink2 });
      });
      el('line', { x1: x0, y1: Y(0), x2: x1, y2: Y(0), stroke: c.muted, 'stroke-dasharray': '4 4' }, svg);
      el('line', { x1: x0, y1: Y(-T), x2: x1, y2: Y(-T), stroke: c.muted, 'stroke-dasharray': '2 4' }, svg); txt(svg, x0 + 6, Y(-T) - 4, 'base of normal crust (35 km)', { size: fs(9), fill: c.muted, anchor: 'start' });
      out.innerHTML = 'Crust (2.8 g/cm³) floats on denser mantle (3.3 g/cm³) like wood on water. To hold up a mountain ' + sg(h, 2) + ' km high, the crust needs a light root reaching <strong>' + sg(root, 2) + ' km</strong> deeper than normal: about 5.6 km of root for every kilometre of height. That is why the crust under Tibet is about 70 km thick, and why mountains pull a plumb line less than their visible mass suggests. It also means that if erosion strips 1 km of rock off a mountain range, the land rebounds and the surface drops only about <strong>150 m</strong>: rivers must remove more than six times the rock to lower the land by the same amount.' +
        NOTE + 'Airy isostasy with densities 2.8 and 3.3 g/cm³: root = h × 2.8/(3.3 − 2.8). Vertical scale exaggerated relative to width.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: uplift against erosion
     ----------------------------------------------------------------------- */
  FIG['fig-lp6-race'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var U = 2, K = 0.4, ts = 15;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lp6-rc-u', label: 'Rock uplift rate', min: 0.2, max: 6, step: 0.1, value: U, unit: ' mm/yr', onChange: function (x) { U = x; draw(); } });
    FIG.slider(ctr, { id: 'lp6-rc-k', label: 'Erodibility', min: 0.1, max: 1.5, step: 0.05, value: K, unit: ' per Myr', onChange: function (x) { K = x; draw(); } });
    FIG.slider(ctr, { id: 'lp6-rc-t', label: 'Uplift stops at', min: 2, max: 30, step: 1, value: ts, unit: ' Myr', onChange: function (x) { ts = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'lp6-rc-u', sg(U, 2) + ' mm/yr'); setVal(container, 'lp6-rc-k', sg(K, 2) + ' per Myr'); setVal(container, 'lp6-rc-t', ts + ' Myr');
      var c = C(), A = newSVG(svgWrap, container, 270, 'Mean elevation of a mountain range against time, rising towards a steady state while uplift continues and decaying after it stops'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 226, x0: 0, x1: 40, y0: 0, y1: 8, xl: 'time (million years)', yl: 'mean elevation (km)' };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), hs = U / K, pts = [], er = [], h = 0, dt = 0.05;
      for (var k = 0; k <= 800; k++) { var t = k * dt; pts.push(ax.X(t) + ' ' + ax.Y(h)); er.push(ax.X(t) + ' ' + ax.Y(K * h)); h += dt * ((t < ts ? U : 0) - K * h); }
      el('rect', { x: ax.X(0), y: o.T, width: ax.X(Math.min(ts, 40)) - ax.X(0), height: o.B - o.T, fill: AMBER, 'fill-opacity': 0.08 }, svg);
      el('line', { x1: o.L, y1: ax.Y(hs), x2: o.R, y2: ax.Y(hs), stroke: c.faint, 'stroke-dasharray': '4 4' }, cl);
      el('path', { d: 'M' + er.join(' L'), fill: 'none', stroke: AMBER, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, cl);
      el('path', { d: 'M' + pts.join(' L'), fill: 'none', stroke: '#78350f', 'stroke-width': 3 }, cl);
      var hts = hs * (1 - Math.exp(-K * ts));
      if (W < 560) { legend(svg, [['#78350f', 'elevation (km)']], o.L + 120, o.T + 12, fs, c); legend(svg, [[AMBER, 'erosion rate (mm/yr)']], o.L + 120, o.T + 28, fs, c); }
      else legend(svg, [['#78350f', 'mean elevation (km)'], [AMBER, 'erosion rate (mm/yr, same scale)']], o.L + 200, o.T + 12, fs, c);
      out.innerHTML = 'Rock rises at ' + sg(U, 2) + ' mm a year while erosion, faster on higher, steeper ground, removes it at K × height. The range climbs towards a <strong>steady state</strong> of ' + sg(hs, 2) + ' km, where erosion matches uplift, reaching ' + sg(hts, 2) + ' km by the time uplift stops after ' + ts + ' million years. Then it decays, halving every ' + sg(0.693 / K, 2) + ' million years. Mountains are not static piles but a balance between tectonics building them up and rivers, glaciers and landslides tearing them down.' +
        NOTE + 'Simple model dh/dt = U − Kh for mean elevation; real ranges also rebound isostatically as they erode, which slows their decline several-fold. Typical erosion rates range from about 0.01 mm a year in old shields to several mm a year in the Himalaya and Taiwan.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Hjulström diagram
     ----------------------------------------------------------------------- */
  FIG['fig-lp6-hj'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var ld = -0.5, lv = 1.5;
    var NM = [[-3, 'clay'], [-1.7, 'silt'], [-0.5, 'sand'], [0.6, 'gravel'], [1.8, 'pebbles'], [2.6, 'cobbles']];
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lp6-hj-d', label: 'Grain size', min: -3, max: 2.5, step: 0.05, value: ld, unit: '', onChange: function (x) { ld = x; draw(); } });
    FIG.slider(ctr, { id: 'lp6-hj-v', label: 'Flow speed', min: -1, max: 3, step: 0.05, value: lv, unit: '', onChange: function (x) { lv = x; draw(); } });
    var out = readout(container);
    function ve(l) { var r = Math.pow(10, l) / 0.3; return 17 * (Math.pow(r, -0.5) + Math.pow(r, 0.6)) / 2; }
    function vd(l) { return Math.min(0.7 * ve(l), 12 * Math.pow(Math.pow(10, l) / 0.3, 0.6)); }
    function rr(x) { return x >= 10 ? String(Math.round(x)) : x.toFixed(1); }
    function fmtd(d) { return d < 1 ? rr(d * 1000) + ' µm' : rr(d) + ' mm'; }
    function draw() {
      var d = Math.pow(10, ld), v = Math.pow(10, lv);
      setVal(container, 'lp6-hj-d', fmtd(d)); setVal(container, 'lp6-hj-v', v < 100 ? rr(v) + ' cm/s' : rr(v / 100) + ' m/s');
      var c = C(), A = newSVG(svgWrap, container, 280, 'Hjulström diagram: flow speed against grain size, divided into erosion, transport and deposition zones'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 56, R: W - 14, T: 14, B: 236, x0: -3, x1: 2.5, y0: -1, y1: 3, xl: 'grain size (mm)', yl: 'flow speed (cm/s)', xt: [[-3, '0.001'], [-2, '0.01'], [-1, '0.1'], [0, '1'], [1, '10'], [2, '100']], yt: [[-1, '0.1'], [0, '1'], [1, '10'], [2, '100'], [3, '1000']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 56; o.R = o.L + pw - 70; }
      var ax = plotAxes(svg, c, fs, o), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), E = [], D = [];
      for (var i = 0; i <= 200; i++) { var l = -3 + 5.5 * i / 200; E.push(ax.X(l) + ' ' + ax.Y(Math.log10(ve(l)))); D.push(ax.X(l) + ' ' + ax.Y(Math.log10(vd(l)))); }
      el('path', { d: 'M' + ax.X(-3) + ' ' + ax.Y(3) + ' L' + E.join(' L') + ' L' + ax.X(2.5) + ' ' + ax.Y(3) + ' Z', fill: RED, 'fill-opacity': 0.12 }, cl);
      el('path', { d: 'M' + E.join(' L') + ' L' + D.slice().reverse().join(' L') + ' Z', fill: AMBER, 'fill-opacity': 0.14 }, cl);
      el('path', { d: 'M' + ax.X(-3) + ' ' + ax.Y(-1) + ' L' + D.join(' L') + ' L' + ax.X(2.5) + ' ' + ax.Y(-1) + ' Z', fill: BLUE, 'fill-opacity': 0.12 }, cl);
      el('path', { d: 'M' + E.join(' L'), fill: 'none', stroke: RED, 'stroke-width': 2.4 }, cl);
      el('path', { d: 'M' + D.join(' L'), fill: 'none', stroke: BLUE, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, cl);
      txt(svg, ax.X(-0.6), ax.Y(2.5), 'EROSION', { size: fs(11), fill: RED, weight: 700 });
      txt(svg, ax.X(-2.2), ax.Y(0.6), 'TRANSPORT', { size: fs(11), fill: '#b45309', weight: 700 });
      txt(svg, ax.X(1.3), ax.Y(-0.4), 'DEPOSITION', { size: fs(11), fill: BLUE, weight: 700 });
      el('circle', { cx: ax.X(ld), cy: ax.Y(lv), r: 7, fill: PURPLE, stroke: '#fff', 'stroke-width': 2 }, svg);
      var name = NM.reduce(function (a, n) { return ld >= n[0] - 0.01 ? n[1] : a; }, 'clay'), st = lv > Math.log10(ve(ld)) ? 'is <strong>picked up</strong> (erosion)' : lv > Math.log10(vd(ld)) ? 'stays moving if already moving, but is not picked up from the bed (<strong>transport</strong>)' : 'settles out (<strong>deposition</strong>)';
      out.innerHTML = 'A ' + fmtd(d) + ' grain (' + name + ') in water flowing at ' + (v < 100 ? rr(v) + ' cm/s' : rr(v / 100) + ' m/s') + ' ' + st + '. Sand is the easiest to erode, at around 20 cm/s. Coarser grains are heavier and need faster flow; but finer clay and silt are also hard to pick up, because they stick together and lie in a smooth bed. Once lifted, though, fine particles stay suspended even in very slow water, which is why rivers carry mud far out to sea, while floods move boulders.' +
        NOTE + 'Schematic curves after Hjulström (1935); thresholds also depend on water depth, grain density and how well the bed is packed.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: a glacier and its equilibrium line
     ----------------------------------------------------------------------- */
  FIG['fig-lp6-ice'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var dT = 0, z0 = 3600, sl = 0.1, E0 = 2900;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lp6-ic-t', label: 'Summer warming', min: -3, max: 3, step: 0.1, value: dT, unit: ' °C', onChange: function (x) { dT = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'lp6-ic-t', (dT > 0 ? '+' : dT < 0 ? '−' : '') + Math.abs(dT).toFixed(1) + ' °C');
      var c = C(), A = newSVG(svgWrap, container, 270, 'Cross-section of a mountain valley glacier with its equilibrium line; warming raises the line and shortens the glacier'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 226, x0: 0, x1: 20, y0: 1400, y1: 3800, xl: 'distance down the valley (km)', yl: 'elevation (m)', yt: [[1500, '1500'], [2000, '2000'], [2500, '2500'], [3000, '3000'], [3500, '3500']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 70; }
      var ax = plotAxes(svg, c, fs, o), ELA = E0 + 154 * dT, L = Math.max(0, Math.min(20, 2 * (z0 - ELA) / (sl * 1000))), L0 = 2 * (z0 - E0) / (sl * 1000);
      var bed = function (x) { return z0 - sl * 1000 * x; }, Hs = function (x) { return x < L ? 260 * Math.sqrt(Math.max(0, 1 - x / L)) * Math.min(1, (x + 0.3) / 1.5) : 0; };
      var B = [], S = [];
      for (var i = 0; i <= 200; i++) { var x = 20 * i / 200; B.push(ax.X(x) + ' ' + ax.Y(Math.max(1400, bed(x)))); }
      for (i = 0; i <= 200; i++) { var x2 = L * i / 200; S.push(ax.X(x2) + ' ' + ax.Y(bed(x2) + Hs(x2))); }
      el('path', { d: 'M' + B.join(' L') + ' L' + ax.X(20) + ' ' + ax.Y(1400) + ' L' + ax.X(0) + ' ' + ax.Y(1400) + ' Z', fill: '#a8a29e', 'fill-opacity': 0.6 }, svg);
      if (L > 0) el('path', { d: 'M' + S.join(' L') + ' L' + ax.X(L) + ' ' + ax.Y(bed(L)) + ' ' + B.slice(0, Math.round(L * 10) + 1).reverse().join(' L') + ' Z', fill: '#bfdbfe', stroke: BLUE, 'stroke-width': 1.5 }, svg);
      el('line', { x1: o.L, y1: ax.Y(ELA), x2: o.R, y2: ax.Y(ELA), stroke: TEAL, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, svg);
      txt(svg, o.R - 4, ax.Y(ELA) - 5, 'equilibrium line ' + Math.round(ELA) + ' m', { size: fs(10), fill: TEAL, anchor: 'end', weight: 600 });
      el('line', { x1: ax.X(L0), y1: ax.Y(bed(L0)) - 14, x2: ax.X(L0), y2: ax.Y(bed(L0)) + 4, stroke: c.ink2, 'stroke-width': 1.5 }, svg); txt(svg, ax.X(L0) + 4, ax.Y(bed(L0)) + 14, 'today’s snout', { size: fs(9), fill: c.ink2, anchor: 'start' });
      txt(svg, ax.X(Math.min(1.8, L / 3)) + 6, ax.Y(bed(0.8) + 340), 'snow builds up', { size: fs(9), fill: BLUE, anchor: 'start' });
      if (L > 4) txt(svg, ax.X(L * 0.8), ax.Y(bed(L * 0.8)) + 18, 'ice melts', { size: fs(9), fill: RED });
      out.innerHTML = 'Above the <strong>equilibrium line</strong> more snow falls each winter than melts each summer; below it, melting wins. Ice flows downhill from the zone of accumulation to the zone of melting, and a steady glacier reaches down until the two balance. A summer temperature change of ' + (dT > 0 ? '+' : dT < 0 ? '−' : '') + Math.abs(dT).toFixed(1) + ' °C moves the line to ' + Math.round(ELA) + ' m and the glacier ' + (L <= 0 ? 'disappears' : 'settles at <strong>' + sg(L, 2) + ' km</strong> long, against ' + sg(L0, 2) + ' km today') + '. With this valley slope, each degree of warming shortens the glacier by about 3 km, which is why glaciers are sensitive thermometers of climate. Glaciers take decades to adjust, so most are still shrinking towards the shorter lengths set by recent warming.' +
        NOTE + 'Steady state for a glacier on a uniform 10% bed slope, with the equilibrium line rising by about 154 m per °C (a lapse rate of 6.5 °C/km) and length set where the mean surface of the glacier lies at the equilibrium line. Ice thickness schematic and exaggerated.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-lp6'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Isostasy means the crust…', options: ['Floats on the denser mantle', 'Is fixed to the core', 'Is liquid', 'Has no weight'], answer: 0, explanation: 'Like wood on water.' },
      { question: 'High mountains are supported by…', options: ['Deep roots of light crust', 'Iron pillars', 'Air pressure', 'Nothing'], answer: 0, explanation: 'Airy, 1855.' },
      { question: 'Eroding 1 km of rock off a range lowers the surface by about…', options: ['150 m', '1 km', '5 km', 'Nothing'], answer: 0, explanation: 'The root rebounds.' },
      { question: 'In steady state, mountain height is set by…', options: ['Uplift rate balancing erosion', 'Only rock type', 'Only rainfall', 'Chance'], answer: 0, explanation: 'h = U/K in the simple model.' },
      { question: 'Which grains are easiest to erode?', options: ['Sand', 'Clay', 'Boulders', 'All equal'], answer: 0, explanation: 'Clay sticks; boulders are heavy.' },
      { question: 'Why do rivers carry mud far out to sea?', options: ['Fine particles settle very slowly', 'Mud floats', 'The sea pulls it', 'Mud is light'], answer: 0, explanation: 'Low settling velocity.' },
      { question: 'Who argued that rivers carve their own valleys?', options: ['John Playfair', 'Pierre Bouguer', 'George Airy', 'Alfred Wegener'], answer: 0, explanation: 'Playfair, 1802.' },
      { question: 'Glaciers carve valleys into a…', options: ['U shape', 'V shape', 'W shape', 'Straight line'], answer: 0, explanation: 'Rivers make V shapes.' },
      { question: 'The equilibrium line separates…', options: ['Net snow gain from net melting', 'Rock from ice', 'Land from sea', 'Day from night'], answer: 0, explanation: 'Accumulation and ablation zones.' },
      { question: 'Warming of 1 °C raises the equilibrium line by about…', options: ['150 m', '1 m', '1500 m', '15 km'], answer: 0, explanation: 'Lapse rate 6.5 °C/km.' }
    ]);
  };
})();
