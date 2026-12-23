/* ==========================================================================
   RNLearn — The Living Planet | Drifting Continents, Part 3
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
  var SER_PART = 3;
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
    { name: 'Continental drift', color: '#b45309' },
    { name: 'The sea floor', color: '#0e7490' },
    { name: 'Plate tectonics', color: '#dc2626' }
  ];
  var EVENTS = [
    { year: '1912', icon: '🧩', era: 0, sec: 3, title: 'Wegener’s proposal', text: 'Alfred Wegener argues that the continents were once joined and have drifted apart, citing coastlines, fossils, rocks and ancient climates.' },
    { year: '1928', icon: '🔥', era: 0, sec: 4, title: 'Holmes’s convection', text: 'Arthur Holmes suggests that slow convection currents in the mantle, driven by radioactive heat, could carry continents.' },
    { year: '1937', icon: '🦎', era: 0, sec: 3, title: 'Du Toit’s evidence', text: 'Alexander du Toit publishes detailed matches of rocks and fossils between South Africa and South America.' },
    { year: '1953', icon: '🗺️', era: 1, sec: 5, title: 'The rift valley', text: 'Marie Tharp, plotting echo soundings, finds a rift valley running along the crest of the Mid-Atlantic Ridge.' },
    { year: '1962', icon: '🌊', era: 1, sec: 5, title: 'Seafloor spreading', text: 'Harry Hess proposes that new ocean floor forms at mid-ocean ridges and sinks back into the mantle at trenches.' },
    { year: '1963', icon: '🧲', era: 1, sec: 6, title: 'Magnetic stripes', text: 'Fred Vine and Drummond Matthews explain stripes of magnetised sea floor as a tape recording of spreading and field reversals.' },
    { year: '1965', icon: '↔️', era: 2, sec: 7, title: 'Transform faults', text: 'J. Tuzo Wilson identifies transform faults, linking ridges and trenches into a global network of plates.' },
    { year: '1967', icon: '🌐', era: 2, sec: 7, title: 'Tectonics on a sphere', text: 'Dan McKenzie and Robert Parker show that rigid plates rotating on a sphere explain the motions of the North Pacific.' }
  ];
  FIG['fig-lp3-timeline'] = function (figEl) {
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
     Figure: the jigsaw fit and matching evidence (schematic)
     ----------------------------------------------------------------------- */
  FIG['fig-lp3-fit'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var sep = 1;
    var CO = [[46, 8], [55, 18], [61, 28], [59, 40], [52, 53], [46, 68]];
    var SA = CO.concat([[40, 80], [33, 96], [28, 92], [25, 75], [18, 55], [8, 35], [10, 18], [22, 6], [36, 4]]);
    var AF = [[46, 68], [52, 53], [59, 40], [61, 28], [55, 18], [46, 8], [52, -2], [80, -4], [96, 10], [100, 30], [95, 50], [86, 72], [76, 90], [68, 94], [60, 84], [54, 74]];
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lp3-ft-s', label: 'Time', min: 0, max: 1, step: 0.01, value: sep, unit: '', onChange: function (v) { sep = v; draw(); } });
    var out = readout(container);
    function draw() {
      var ma = Math.round(180 * (1 - sep)); setVal(container, 'lp3-ft-s', sep >= 0.99 ? 'today' : sep <= 0.01 ? 'about 180 million years ago' : ma + ' million years ago');
      var c = C(), narrow = (svgWrap.clientWidth || container.clientWidth || 700) < 560, A = newSVG(svgWrap, container, narrow ? 260 : 300, 'Schematic outlines of South America and Africa that slide together, bringing matching fossils and rock belts into line'), svg = A.svg, fs = A.fs, W = A.W;
      var H = narrow ? 260 : 300, s = Math.min((W - 20) / 140, (H - 20) / 106), ox = (W - 140 * s) / 2 + 20 * s, oy = 10 + 5 * s;
      el('rect', { x: 0, y: 0, width: W, height: H, fill: BLUE, 'fill-opacity': 0.12 }, svg);
      var dxS = -14 * sep, dxA = 22 * sep;
      var defs = el('defs', {}, svg);
      [['sa', SA, dxS], ['af', AF, dxA]].forEach(function (q) {
        var id = 'lp3c' + q[0] + Math.round(Math.random() * 1e6), d = 'M' + q[1].map(function (p) { return (ox + (p[0] + q[2]) * s) + ' ' + (oy + p[1] * s); }).join(' L') + ' Z';
        var cp = el('clipPath', { id: id }, defs); el('path', { d: d }, cp);
        el('path', { d: d, fill: '#d6a35c', 'fill-opacity': 0.55, stroke: '#92400e', 'stroke-width': 1.5 }, svg);
        var g = el('g', { 'clip-path': 'url(#' + id + ')' }, svg);
        el('rect', { x: 0, y: oy + 24 * s, width: W, height: 9 * s, fill: '#6b7280', 'fill-opacity': 0.6 }, g);
        el('rect', { x: 0, y: oy + 58 * s, width: W, height: 8 * s, fill: GREEN, 'fill-opacity': 0.6 }, g);
        for (var k = 0; k < 8; k++) el('line', { x1: ox + (20 + k * 9 + q[2]) * s, y1: oy + 80 * s, x2: ox + (26 + k * 9 + q[2]) * s, y2: oy + 88 * s, stroke: BLUE, 'stroke-width': 2 }, g);
        txt(svg, ox + ((q[0] === 'sa' ? 30 : 80) + q[2]) * s, oy + (q[0] === 'sa' ? 48 : 46) * s, q[0] === 'sa' ? 'South America' : 'Africa', { size: fs(11), fill: '#78350f', weight: 700 });
      });
      if (!narrow) { legend(svg, [['#6b7280', 'ancient rock belt'], [GREEN, 'Mesosaurus fossils'], [BLUE, 'glacial scratches']], 14, H - 12, fs, c); }
      out.innerHTML = (sep < 0.05 ? 'Joined as part of the supercontinent Gondwana, the coastlines fit, and the bands line up: the same ancient rock belt, fossils of the small freshwater reptile <strong>Mesosaurus</strong>, and scratches left by the same ice sheet. ' : 'Slide the continents together (move the slider left) and watch the evidence line up. ') + 'Wegener argued that freshwater reptiles could not have swum the Atlantic, and that matching geology on two coasts was best explained if they were once one. The South Atlantic has since widened to about 5000 km, roughly 3 cm a year.' +
        (narrow ? NOTE + 'Grey: ancient rock belt; green: Mesosaurus fossils; blue: glacial scratches. ' : NOTE) + 'Schematic shapes and bands, not a map; the real fit is best along the edge of the continental shelf, about 1000 m deep, as Edward Bullard and colleagues showed by computer in 1965.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: depth of the ocean floor with age
     ----------------------------------------------------------------------- */
  FIG['fig-lp3-age'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var t = 40;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lp3-ag-t', label: 'Age of the sea floor', min: 0, max: 180, step: 1, value: t, unit: ' million years', onChange: function (v) { t = v; draw(); } });
    var out = readout(container);
    function dep(a) { return a < 70 ? 2500 + 350 * Math.sqrt(a) : 6400 - 3200 * Math.exp(-a / 62.8); }
    function draw() {
      setVal(container, 'lp3-ag-t', t + ' million years');
      var c = C(), A = newSVG(svgWrap, container, 270, 'Depth of the ocean floor against its age: young sea floor near ridges is shallow, old sea floor is deep'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 54, R: W - 14, T: 14, B: 226, x0: 0, x1: 180, y0: -7, y1: 0, xl: 'age of sea floor (million years)', yl: 'depth (km)', yt: [[0, '0'], [-1, '1'], [-2, '2'], [-3, '3'], [-4, '4'], [-5, '5'], [-6, '6'], [-7, '7']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 54; o.R = o.L + pw - 68; }
      var ax = plotAxes(svg, c, fs, o);
      var pts = []; for (var i = 0; i <= 180; i++) pts.push(ax.X(i) + ' ' + ax.Y(-dep(i) / 1000));
      el('path', { d: 'M' + ax.X(0) + ' ' + ax.Y(0) + ' L' + pts.join(' L') + ' L' + ax.X(180) + ' ' + ax.Y(0) + ' Z', fill: BLUE, 'fill-opacity': 0.15 }, svg);
      el('path', { d: 'M' + pts.join(' L') + ' L' + ax.X(180) + ' ' + ax.Y(-7) + ' L' + ax.X(0) + ' ' + ax.Y(-7) + ' Z', fill: '#b45309', 'fill-opacity': 0.18 }, svg);
      el('path', { d: 'M' + pts.join(' L'), fill: 'none', stroke: '#78350f', 'stroke-width': 2.8 }, svg);
      txt(svg, ax.X(6), ax.Y(-2.2), 'ridge', { size: fs(10), fill: RED, anchor: 'start', weight: 600 });
      el('circle', { cx: ax.X(t), cy: ax.Y(-dep(t) / 1000), r: 6, fill: PURPLE }, svg);
      out.innerHTML = 'Sea floor ' + t + ' million years old lies at about <strong>' + sg(dep(t) / 1000, 1) + ' km</strong> depth' + (t > 0 ? ', having moved ' + Math.round(t * 10 * 2.5).toLocaleString('en-GB') + ' km from its ridge at a typical 2.5 cm a year' : ', at the crest of a mid-ocean ridge') + '. New plate is hot and buoyant; as it moves away it cools, contracts and sinks, at first as the square root of its age. The oldest sea floor is only about 180 million years old, much younger than continents: ocean floor is continually recycled into the mantle at trenches.' +
        NOTE + 'Depth d = 2500 + 350√t m for ages under 70 million years, flattening towards about 6.4 km for older floor (Parsons and Sclater, 1977). Real depths scatter by several hundred metres.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: magnetic stripes on the sea floor
     ----------------------------------------------------------------------- */
  FIG['fig-lp3-stripes'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var v = 2.5, TM = 5;
    var NORM = [[0, 0.78], [0.99, 1.07], [1.78, 1.95], [2.58, 3.05], [3.11, 3.21], [3.33, 3.58], [4.19, 4.3], [4.49, 4.63]];
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lp3-st-v', label: 'Spreading rate (each side)', min: 1, max: 8, step: 0.1, value: v, unit: ' cm/yr', onChange: function (x) { v = x; draw(); } });
    var out = readout(container);
    function pol(a) { for (var i = 0; i < NORM.length; i++) if (a >= NORM[i][0] && a < NORM[i][1]) return 1; return -1; }
    function draw() {
      setVal(container, 'lp3-st-v', sg(v, 1) + ' cm/yr');
      var c = C(), A = newSVG(svgWrap, container, 250, 'Symmetric stripes of normal and reversed magnetisation on either side of a mid-ocean ridge, with the magnetic anomaly above'), svg = A.svg, fs = A.fs, W = A.W;
      var x0 = 20, x1 = W - 20, cx = W / 2, half = (x1 - x0) / 2, km = v * 10 * TM, X = function (a, sgn) { return cx + sgn * half * a / TM; };
      var ya = 70, yt = 120, yb = 190, amp = 34;
      el('line', { x1: x0, y1: ya, x2: x1, y2: ya, stroke: c.faint }, svg);
      txt(svg, x0, 24, 'magnetic anomaly measured by a ship', { size: fs(10), fill: c.muted, anchor: 'start' });
      var pts = []; for (var i = -300; i <= 300; i++) { var a = Math.abs(i) / 300 * TM, s0 = 0, n = 0; for (var j = -6; j <= 6; j++) { var aa = Math.abs(a + j * 0.02); s0 += pol(aa) * Math.exp(-j * j / 18); n += Math.exp(-j * j / 18); } pts.push((cx + half * i / 300) + ' ' + (ya - amp * s0 / n)); }
      el('path', { d: 'M' + pts.join(' L'), fill: 'none', stroke: PURPLE, 'stroke-width': 2 }, svg);
      for (var k = 0; k < 500; k++) { var a0 = k / 500 * TM, a1 = (k + 1) / 500 * TM, p = pol((a0 + a1) / 2); [1, -1].forEach(function (sgn) { var xa = X(a0, sgn), xb = X(a1, sgn); el('rect', { x: Math.min(xa, xb), y: yt, width: Math.abs(xb - xa) + 0.6, height: yb - yt, fill: p > 0 ? '#1f2937' : '#f3f4f6' }, svg); }); }
      el('rect', { x: x0, y: yt, width: x1 - x0, height: yb - yt, fill: 'none', stroke: c.ink2 }, svg);
      el('line', { x1: cx, y1: yt - 10, x2: cx, y2: yb + 10, stroke: RED, 'stroke-width': 2.5 }, svg); txt(svg, cx, yt - 14, 'ridge', { size: fs(10), fill: RED, weight: 700 });
      [-1, 1].forEach(function (sgn) { arrow(svg, cx + sgn * 30, yb + 22, cx + sgn * 80, yb + 22, c.ink2, 1.5, 6); });
      [0, 1, 2, 3, 4, 5].forEach(function (a) { [1, -1].forEach(function (sgn) { if (a === 0 && sgn < 0) return; var x = X(a, sgn); el('line', { x1: x, y1: yb, x2: x, y2: yb + 5, stroke: c.ink2 }, svg); if (W >= 560 || a % 2 === 1) txt(svg, x, yb + 38, Math.round(a * v * 10) + ' km', { size: fs(9), fill: c.muted }); }); });
      txt(svg, x0, 240, 'dark: normal polarity (like today); light: reversed', { size: fs(9), fill: c.muted, anchor: 'start' });
      out.innerHTML = 'As new crust cools at the ridge, its iron minerals lock in the direction of the Earth’s magnetic field. The field flips every few hundred thousand years, so the sea floor records a barcode of normal and reversed stripes, <strong>identical on both sides</strong>. At ' + sg(v, 1) + ' cm a year each side, the last 5 million years span ' + Math.round(km) + ' km on each side of the ridge, and the present normal period (0.78 million years) makes a central stripe ' + Math.round(2 * 0.78 * v * 10) + ' km wide. Faster ridges stretch the same barcode wider.' +
        NOTE + 'Polarity history of the last 5 million years, simplified from the geomagnetic polarity time scale (Cande and Kent, 1995). The anomaly curve is a smoothed sum of the stripes, as a ship-towed magnetometer would see it.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: kinds of plate boundary (schematic cross-sections)
     ----------------------------------------------------------------------- */
  FIG['fig-lp3-bound'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var k = 0;
    var BT = [
      ['Divergent', 'Plates move apart. Mantle rock rises, partly melts and makes new oceanic crust at a <strong>mid-ocean ridge</strong>, or splits a continent along a rift valley. Shallow earthquakes, gentle volcanism. Examples: Mid-Atlantic Ridge, Iceland, the East African Rift.'],
      ['Ocean meets continent', 'Dense oceanic plate dives beneath a continent at a deep <strong>trench</strong> (subduction). Water released from the sinking slab lowers the melting point of the mantle above, feeding a chain of explosive volcanoes. Earthquakes occur along the slab down to 700 km. Examples: the Andes, the Cascades, Japan.'],
      ['Continent meets continent', 'Continental crust is too buoyant to sink, so the plates crumple and thicken into high mountains and plateaus. Widespread earthquakes, few volcanoes. Example: India colliding with Asia, raising the Himalaya and Tibet.'],
      ['Transform', 'Plates slide past each other sideways; crust is neither made nor destroyed. Shallow, sometimes large earthquakes. Examples: the San Andreas Fault, and the many short transforms that offset mid-ocean ridges.']];
    var svgWrap = div('', container);
    var act = buttons(container, BT.map(function (q) { return q[0]; }), function (i) { k = i; act(i); draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 240, 'Schematic cross-section of a ' + BT[k][0].toLowerCase() + ' plate boundary'), svg = A.svg, fs = A.fs, W = A.W;
      var x0 = W < 560 ? 10 : Math.max(10, (W - 640) / 2), x1 = W - x0, w = x1 - x0, cx = (x0 + x1) / 2, sea = 70;
      var OC = '#57534e', CC = '#d6a35c', MA = '#fca5a5', WT = '#93c5fd';
      el('rect', { x: x0, y: 130, width: w, height: 100, fill: MA, 'fill-opacity': 0.5 }, svg); txt(svg, x0 + 10, 222, 'mantle', { size: fs(10), fill: '#991b1b', anchor: 'start' });
      if (k === 0) {
        el('rect', { x: x0, y: 40, width: w, height: 60, fill: WT, 'fill-opacity': 0.5 }, svg);
        el('path', { d: 'M' + x0 + ' 115 L' + (cx - 14) + ' 92 L' + (cx - 4) + ' 100 L' + (cx + 4) + ' 100 L' + (cx + 14) + ' 92 L' + x1 + ' 115 L' + x1 + ' 135 L' + x0 + ' 135 Z', fill: OC }, svg);
        el('path', { d: 'M' + (cx - 40) + ' 230 Q' + cx + ' 150 ' + (cx) + ' 102 Q' + cx + ' 150 ' + (cx + 40) + ' 230 Z', fill: RED, 'fill-opacity': 0.5 }, svg);
        arrow(svg, cx - 40, 120, cx - 120, 120, '#fff', 2.2, 8); arrow(svg, cx + 40, 120, cx + 120, 120, '#fff', 2.2, 8);
        txt(svg, cx, 85, 'ridge', { size: fs(11), fill: RED, weight: 700 }); txt(svg, x0 + 60, 60, 'ocean', { size: fs(10), fill: '#1e3a8a' });
      } else if (k === 1) {
        el('rect', { x: x0, y: 40, width: w * 0.55, height: 60, fill: WT, 'fill-opacity': 0.5 }, svg);
        el('path', { d: 'M' + x0 + ' 100 L' + (x0 + w * 0.52) + ' 108 L' + (x0 + w * 0.8) + ' 228 L' + (x0 + w * 0.72) + ' 230 L' + (x0 + w * 0.48) + ' 128 L' + x0 + ' 122 Z', fill: OC }, svg);
        el('path', { d: 'M' + (x0 + w * 0.55) + ' 100 L' + (x0 + w * 0.68) + ' 50 L' + (x0 + w * 0.72) + ' 30 L' + (x0 + w * 0.76) + ' 50 L' + x1 + ' 60 L' + x1 + ' 140 L' + (x0 + w * 0.72) + ' 140 Z', fill: CC }, svg);
        el('path', { d: 'M' + (x0 + w * 0.72) + ' 32 L' + (x0 + w * 0.73) + ' 150', stroke: RED, 'stroke-width': 3, 'stroke-dasharray': '4 3' }, svg);
        el('circle', { cx: x0 + w * 0.73, cy: 160, r: 10, fill: RED, 'fill-opacity': 0.6 }, svg);
        arrow(svg, x0 + w * 0.2, 112, x0 + w * 0.36, 115, '#fff', 2.2, 8);
        txt(svg, x0 + w * 0.52, 125, 'trench', { size: fs(10), fill: c.ink, anchor: 'end' }); txt(svg, x0 + w * 0.72, 24, 'volcanoes', { size: fs(10), fill: RED, weight: 700 }); txt(svg, x0 + w * 0.88, 100, 'continent', { size: fs(10), fill: '#78350f' });
      } else if (k === 2) {
        el('path', { d: 'M' + x0 + ' 80 L' + (cx - 60) + ' 80 L' + (cx - 20) + ' 30 L' + cx + ' 18 L' + (cx + 20) + ' 30 L' + (cx + 60) + ' 80 L' + x1 + ' 80 L' + x1 + ' 135 L' + (cx + 60) + ' 135 L' + cx + ' 175 L' + (cx - 60) + ' 135 L' + x0 + ' 135 Z', fill: CC }, svg);
        el('path', { d: 'M' + (cx - 10) + ' 150 L' + (cx + 90) + ' 220', stroke: OC, 'stroke-width': 10 }, svg);
        arrow(svg, x0 + 40, 105, x0 + 120, 105, '#78350f', 2.2, 8); arrow(svg, x1 - 40, 105, x1 - 120, 105, '#78350f', 2.2, 8);
        txt(svg, cx, 12, 'mountains', { size: fs(11), fill: '#78350f', weight: 700 }); txt(svg, cx, 196, 'thick crustal root', { size: fs(9), fill: '#78350f' });
      } else {
        var y0 = 50, h = 130, sk = 60;
        el('path', { d: 'M' + x0 + ' ' + y0 + ' L' + (cx + 20) + ' ' + y0 + ' L' + (cx - 20) + ' ' + (y0 + h) + ' L' + x0 + ' ' + (y0 + h) + ' Z', fill: CC, 'fill-opacity': 0.8 }, svg);
        el('path', { d: 'M' + (cx + 20) + ' ' + y0 + ' L' + x1 + ' ' + y0 + ' L' + x1 + ' ' + (y0 + h) + ' L' + (cx - 20) + ' ' + (y0 + h) + ' Z', fill: '#a8a29e', 'fill-opacity': 0.8 }, svg);
        el('line', { x1: cx + 20, y1: y0, x2: cx - 20, y2: y0 + h, stroke: RED, 'stroke-width': 3 }, svg);
        arrow(svg, cx - 60, y0 + h * 0.3, cx - 60, y0 + h * 0.75, c.ink, 2.2, 8); arrow(svg, cx + 60, y0 + h * 0.75, cx + 60, y0 + h * 0.3, c.ink, 2.2, 8);
        txt(svg, cx, y0 - 10, 'fault (seen from above)', { size: fs(10), fill: RED, weight: 700 });
        for (var q = 0; q < 3; q++) { el('line', { x1: x0 + 30, y1: y0 + 30 + q * 35, x2: cx - 30 - q * 10, y2: y0 + 30 + q * 35 + sk * 0, stroke: '#78350f', 'stroke-width': 1, 'stroke-dasharray': '3 3' }, svg); }
      }
      out.innerHTML = '<strong>' + BT[k][0] + '.</strong> ' + BT[k][1] + NOTE + 'Schematic, not to scale. Plates are about 100 km thick (the lithosphere: crust plus the rigid top of the mantle) and move at a few centimetres a year.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-lp3'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Wegener’s idea was rejected for decades mainly because…', options: ['He had no convincing mechanism', 'The coastlines do not fit', 'There were no fossils', 'He was not a scientist'], answer: 0, explanation: 'How could continents plough through the ocean floor?' },
      { question: 'Mesosaurus fossils in Brazil and South Africa suggest…', options: ['The continents were once joined', 'The reptile swam the Atlantic', 'Fossils float', 'Nothing'], answer: 0, explanation: 'A small freshwater reptile.' },
      { question: 'New ocean floor forms at…', options: ['Mid-ocean ridges', 'Trenches', 'Continental shelves', 'Hotspots only'], answer: 0, explanation: 'Seafloor spreading (Hess).' },
      { question: 'Magnetic stripes on the sea floor are symmetric about the ridge because…', options: ['Crust forms at the ridge and moves away on both sides', 'The Earth spins', 'Ships tow magnets', 'Of the Moon'], answer: 0, explanation: 'Vine and Matthews.' },
      { question: 'Why is the oldest sea floor only about 180 million years old?', options: ['It is recycled into the mantle at trenches', 'Oceans are young', 'It erodes', 'It melts at the surface'], answer: 0, explanation: 'Subduction.' },
      { question: 'Ocean floor gets deeper with age because it…', options: ['Cools and contracts', 'Erodes', 'Is pushed down by water', 'Collects sediment only'], answer: 0, explanation: 'Depth grows as √age at first.' },
      { question: 'The Himalaya formed at a…', options: ['Continent–continent collision', 'Mid-ocean ridge', 'Transform fault', 'Hotspot'], answer: 0, explanation: 'India hitting Asia.' },
      { question: 'The San Andreas Fault is a…', options: ['Transform boundary', 'Subduction zone', 'Ridge', 'Rift'], answer: 0, explanation: 'Plates slide past.' },
      { question: 'Plates move at about…', options: ['A few centimetres a year', 'A few metres a year', 'A kilometre a year', 'Not at all'], answer: 0, explanation: 'About as fast as fingernails grow.' },
      { question: 'Who mapped the rift valley along the Mid-Atlantic Ridge?', options: ['Marie Tharp', 'Isaac Newton', 'Charles Darwin', 'Albert Einstein'], answer: 0, explanation: 'From echo-sounding data.' }
    ]);
  };
})();
