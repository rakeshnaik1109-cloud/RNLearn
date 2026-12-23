/* ==========================================================================
   RNLearn — The Living Planet | The Moving Ocean, Part 7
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
  var SER_PART = 7;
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
    { name: 'Tides and currents', color: '#b45309' },
    { name: 'The spinning Earth', color: '#dc2626' },
    { name: 'Ocean circulation', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1687', icon: '🌙', era: 0, sec: 8, title: 'Newton’s tides', text: 'Isaac Newton explains the tides as the difference in the Moon’s and Sun’s gravity across the Earth.' },
    { year: '1769', icon: '🗺️', era: 0, sec: 3, title: 'Charting the Gulf Stream', text: 'Benjamin Franklin and his cousin, the whaling captain Timothy Folger, chart the Gulf Stream to speed mail ships across the Atlantic.' },
    { year: '1835', icon: '🌀', era: 1, sec: 4, title: 'Coriolis', text: 'Gaspard-Gustave de Coriolis works out the extra forces that appear in a rotating frame of reference.' },
    { year: '1872', icon: '⚓', era: 0, sec: 7, title: 'HMS Challenger', text: 'A four-year voyage measures ocean temperatures, depths and life around the world, founding modern oceanography.' },
    { year: '1893', icon: '🧊', era: 1, sec: 5, title: 'Nansen’s Fram', text: 'Fridtjof Nansen’s ship drifts across the Arctic frozen in the ice, and he notices the ice moves to the right of the wind.' },
    { year: '1905', icon: '🌊', era: 1, sec: 5, title: 'Ekman’s spiral', text: 'Vagn Walfrid Ekman explains Nansen’s observation: friction and rotation turn wind-driven currents into a spiral.' },
    { year: '1948', icon: '⬅️', era: 2, sec: 6, title: 'Western boundary currents', text: 'Henry Stommel shows why the strongest currents, like the Gulf Stream, run along the western sides of oceans.' },
    { year: '1991', icon: '🔁', era: 2, sec: 7, title: 'The great conveyor', text: 'Wallace Broecker popularises the picture of a global “conveyor belt” of sinking and rising water linking the oceans.' }
  ];
  FIG['fig-lp7-timeline'] = function (figEl) {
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
     Figure: Coriolis on a turntable
     ----------------------------------------------------------------------- */
  FIG['fig-lp7-cor'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var turn = 60, hem = 0, lat = 45;
    var svgWrap = div('', container);
    var act = buttons(container, ['Northern Hemisphere', 'Southern Hemisphere'], function (k) { hem = k; act(k); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lp7-co-t', label: 'Turntable rotation during the throw', min: 0, max: 180, step: 5, value: turn, unit: '°', onChange: function (x) { turn = x; draw(); } });
    FIG.slider(ctr, { id: 'lp7-co-l', label: 'Latitude (for Earth numbers)', min: 5, max: 90, step: 1, value: lat, unit: '°', onChange: function (x) { lat = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'lp7-co-t', turn + '°'); setVal(container, 'lp7-co-l', lat + '°');
      var narrow = (svgWrap.clientWidth || container.clientWidth || 700) < 560, Rn = Math.min(100, ((svgWrap.clientWidth || 360) - 40) / 2), H = narrow ? 4 * Rn + 130 : 290;
      var c = C(), A = newSVG(svgWrap, container, H, 'A ball rolled across a spinning turntable: straight when seen from outside, curved when seen by someone riding the turntable'), svg = A.svg, fs = A.fs, W = A.W;
      var R = narrow ? Math.min(100, (W - 40) / 2) : Math.min(105, (W - 80) / 4), sgn = hem === 0 ? 1 : -1, th = turn * Math.PI / 180;
      var C1 = narrow ? [W / 2, 34 + R] : [W / 2 - R - 40, 44 + R], C2 = narrow ? [W / 2, 96 + 3 * R] : [W / 2 + R + 40, 44 + R];
      [[C1, 'seen from outside (straight)'], [C2, 'seen riding the turntable']].forEach(function (q, i) {
        var cx = q[0][0], cy = q[0][1];
        el('circle', { cx: cx, cy: cy, r: R, fill: BLUE, 'fill-opacity': 0.08, stroke: c.ink2, 'stroke-width': 1.5 }, svg);
        txt(svg, cx, cy + R + 18, q[1], { size: fs(10), fill: c.ink2, weight: 600 });
        var pts = [];
        for (var k = 0; k <= 60; k++) { var f = k / 60, r = R * f, a = i === 0 ? 0 : sgn * th * f; pts.push((cx + r * Math.sin(a)) + ' ' + (cy - r * Math.cos(a))); }
        el('path', { d: 'M' + pts.join(' L'), fill: 'none', stroke: RED, 'stroke-width': 2.6 }, svg);
        var end = pts[pts.length - 1].split(' ');
        el('circle', { cx: +end[0], cy: +end[1], r: 6, fill: RED }, svg);
        el('circle', { cx: cx, cy: cy, r: 4, fill: c.ink }, svg);
      });
      txt(svg, C1[0], C1[1] - R - 10, sgn > 0 ? 'turntable spins anticlockwise ↺' : 'turntable spins clockwise ↻', { size: fs(10), fill: c.muted });
      var f = 2 * 7.292e-5 * Math.sin(lat * Math.PI / 180), side = sgn > 0 ? 'right' : 'left';
      out.innerHTML = 'Seen from outside, the ball rolls in a straight line. But the turntable turns ' + turn + '° beneath it while it crosses, so someone riding the turntable sees it curve to the <strong>' + side + '</strong>. On the Earth, which spins ' + (sgn > 0 ? 'anticlockwise seen from above the North Pole' : 'clockwise seen from above the South Pole') + ', winds and currents are deflected to the ' + side + ' in the ' + (sgn > 0 ? 'Northern' : 'Southern') + ' Hemisphere. The effect grows with latitude: at ' + lat + '° the Coriolis parameter is f = 2Ω sin φ = <strong>' + (f * 1e4).toFixed(2) + ' × 10<sup>−4</sup> s<sup>−1</sup></strong>, so a current of 0.1 m/s left to itself would swing round in a circle of radius ' + sg(0.1 / f / 1000, 2) + ' km every ' + sg(2 * Math.PI / f / 3600, 2) + ' hours.' +
        NOTE + 'The Coriolis effect matters for motions lasting hours or more over large distances; it is far too weak to set the direction water swirls down a bathroom plughole.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the Ekman spiral
     ----------------------------------------------------------------------- */
  FIG['fig-lp7-ek'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var U = 10, lat = 45;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lp7-ek-u', label: 'Wind speed', min: 2, max: 25, step: 0.5, value: U, unit: ' m/s', onChange: function (x) { U = x; draw(); } });
    FIG.slider(ctr, { id: 'lp7-ek-l', label: 'Latitude', min: 10, max: 80, step: 1, value: lat, unit: '° N', onChange: function (x) { lat = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'lp7-ek-u', sg(U, 2) + ' m/s'); setVal(container, 'lp7-ek-l', lat + '° N');
      var c = C(), A = newSVG(svgWrap, container, 300, 'Top view of the Ekman spiral: current arrows at increasing depth turn clockwise and shrink, with the net transport at right angles to the wind'), svg = A.svg, fs = A.fs, W = A.W;
      var cx = W / 2, cy = 160, L = Math.min(120, W / 2 - 30), f = 2 * 7.292e-5 * Math.sin(lat * Math.PI / 180), tau = 1.2 * 1.3e-3 * U * U, M = tau / (1025 * f), D = Math.PI * Math.sqrt(2 * 0.05 / f);
      el('circle', { cx: cx, cy: cy, r: L + 10, fill: BLUE, 'fill-opacity': 0.06 }, svg);
      arrow(svg, cx, cy, cx, cy - L - 5, c.muted, 4, 10); txt(svg, cx + 8, cy - L + 6, 'wind', { size: fs(11), fill: c.muted, anchor: 'start', weight: 700 });
      var n = 9;
      for (var k = n - 1; k >= 0; k--) { var zf = k / (n - 1), ang = (45 + 180 * zf) * Math.PI / 180, mag = 0.8 * L * Math.exp(-Math.PI * zf), op = 1 - 0.75 * zf; arrow(svg, cx, cy, cx + mag * Math.sin(ang), cy - mag * Math.cos(ang), BLUE, 2.4 - 1.2 * zf, 8); if (k === 0) txt(svg, cx + mag * Math.sin(ang) + 6, cy - mag * Math.cos(ang), W < 560 ? 'surface' : 'surface current (45°)', { size: fs(10), fill: BLUE, anchor: 'start', weight: 600 }); }
      arrow(svg, cx, cy, cx + L * 0.9, cy, RED, 4, 11); txt(svg, cx + L * 0.9, cy + 20, 'net transport', { size: fs(10), fill: RED, anchor: 'end', weight: 700 });
      txt(svg, cx - L - 4, 290, 'arrows fade and turn with depth', { size: fs(9), fill: c.muted, anchor: 'start' });
      out.innerHTML = 'Wind drags the surface water, but the Coriolis effect turns it: the surface current flows about <strong>45° to the right</strong> of the wind in the Northern Hemisphere. Each layer drags the one below, which is turned further and moves more slowly, making a spiral that dies out within about ' + Math.round(D) + ' m. Added up over depth, the water moves <strong>at right angles to the wind</strong>. A ' + sg(U, 2) + ' m/s wind at ' + lat + '° N moves about <strong>' + sg(M, 2) + ' m³ per second per metre</strong> of ocean; along 1000 km of coast that is ' + sg(M * 1e6 / 1e6, 2) + ' million m³ per second. Where this pushes surface water away from a coast, cold, nutrient-rich water <strong>upwells</strong> from below, feeding some of the world’s richest fisheries, off Peru, California and north-west Africa.' +
        NOTE + 'Ekman transport M = τ/(ρf), with wind stress τ = ρ<sub>air</sub>C<sub>D</sub>U² (C<sub>D</sub> = 1.3 × 10⁻³). Spiral depth π√(2A/f) with an eddy viscosity A = 0.05 m²/s, a rough value. Real spirals are flatter than Ekman’s ideal.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: temperature–salinity diagram
     ----------------------------------------------------------------------- */
  FIG['fig-lp7-ts'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var T = 10, S = 35;
    var WM = [[27, 35.5, 'tropical surface'], [3, 34.9, 'North Atlantic Deep Water'], [-0.5, 34.7, 'Antarctic Bottom Water'], [4, 34.3, 'Antarctic Intermediate'], [13, 38.4, 'Mediterranean outflow']];
    function sig(t, s) { return 26.95 - 0.17 * (t - 10) - 0.005 * (t - 10) * (t - 10) + 0.78 * (s - 35); }
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lp7-ts-t', label: 'Temperature', min: -2, max: 30, step: 0.5, value: T, unit: ' °C', onChange: function (x) { T = x; draw(); } });
    FIG.slider(ctr, { id: 'lp7-ts-s', label: 'Salinity', min: 33, max: 39, step: 0.05, value: S, unit: ' g/kg', onChange: function (x) { S = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'lp7-ts-t', sg(T, 2) + ' °C'); setVal(container, 'lp7-ts-s', S.toFixed(2) + ' g/kg');
      var c = C(), A = newSVG(svgWrap, container, 290, 'Temperature against salinity with lines of equal density, and the positions of major water masses'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 246, x0: 33, x1: 39, y0: -2, y1: 30, xl: 'salinity (g/kg)', yl: 'temperature (°C)' };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      for (var sv = 20; sv <= 31; sv++) {
        var pts = [];
        for (var i = 0; i <= 80; i++) { var t = -2 + 32 * i / 80, s = 35 + (sv - 26.95 + 0.17 * (t - 10) + 0.005 * (t - 10) * (t - 10)) / 0.78; pts.push(ax.X(s) + ' ' + ax.Y(t)); }
        el('path', { d: 'M' + pts.join(' L'), fill: 'none', stroke: c.faint, 'stroke-width': sv % 2 ? 0.8 : 1.4 }, cl);
        var tl = sv % 2 ? null : 26 - (sv - 20) * 2.6; if (tl !== null && tl > -1) { var sl = 35 + (sv - 26.95 + 0.17 * (tl - 10) + 0.005 * (tl - 10) * (tl - 10)) / 0.78; if (sl > 33.2 && sl < 38.8) txt(svg, ax.X(sl), ax.Y(tl) - 3, String(1000 + sv), { size: fs(8), fill: c.muted }); }
      }
      WM.forEach(function (w, j) { var x = ax.X(w[1]), y = ax.Y(w[0]); el('circle', { cx: x, cy: y, r: 5, fill: TEAL }, svg); if (W >= 560 || j !== 3) txt(svg, x + (w[1] > 38 || j === 3 ? -8 : 8), y + (j === 2 ? 14 : j === 3 ? 4 : -6), w[2], { size: fs(9), fill: TEAL, anchor: w[1] > 38 || j === 3 ? 'end' : 'start' }); });
      el('circle', { cx: ax.X(S), cy: ax.Y(T), r: 7, fill: PURPLE, stroke: '#fff', 'stroke-width': 2 }, svg);
      var rho = 1000 + sig(T, S), d2 = 1000 + sig(3, 34.9);
      out.innerHTML = 'Water at ' + sg(T, 2) + ' °C and salinity ' + S.toFixed(2) + ' g/kg has a density of about <strong>' + rho.toFixed(2) + ' kg/m³</strong> at the surface. The grey lines join water of equal density; density rises towards the cold, salty lower right. Water ' + (rho > d2 ? 'this dense would sink beneath North Atlantic Deep Water' : 'this light would float above North Atlantic Deep Water (' + d2.toFixed(2) + ' kg/m³)') + '. Cooling and the extra salt left behind when sea ice forms make surface water dense enough to sink in only a few places: the Nordic and Labrador Seas, and around Antarctica.' +
        NOTE + 'Density at the surface from a simplified quadratic fit, accurate to about 0.1 kg/m³ over this range; real seawater also compresses with depth. Water-mass values are typical, not exact.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: spring and neap tides
     ----------------------------------------------------------------------- */
  FIG['fig-lp7-tide'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var day = 0, b = 0.46;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lp7-td-d', label: 'Day of the lunar month', min: 0, max: 29.5, step: 0.25, value: day, unit: '', onChange: function (x) { day = x; draw(); } });
    var out = readout(container);
    function h(t) { var wm = 2 * Math.PI / 12.4206, ws = 2 * Math.PI / 12; return Math.cos(wm * t) + b * Math.cos(ws * t); }
    function draw() {
      setVal(container, 'lp7-td-d', 'day ' + day.toFixed(day % 1 ? 2 : 0));
      var narrow = (svgWrap.clientWidth || container.clientWidth || 700) < 560;
      var c = C(), A = newSVG(svgWrap, container, narrow ? 380 : 260, 'Sun, Earth and Moon alignment beside a month of tide heights showing spring and neap tides'), svg = A.svg, fs = A.fs, W = A.W;
      var ph = 2 * Math.PI * day / 29.53, R = 70, cx = narrow ? W / 2 : 110, cy = narrow ? 90 : 120;
      arrow(svg, cx - R - 34, cy, cx - R - 6, cy, AMBER, 3, 9); txt(svg, cx - R - 30, cy + 20, 'Sun', { size: fs(10), fill: AMBER, anchor: 'start', weight: 700 });
      el('circle', { cx: cx, cy: cy, r: R, fill: 'none', stroke: c.faint, 'stroke-dasharray': '3 4' }, svg);
      var ma = Math.PI - ph, mx = cx + R * Math.cos(ma), my = cy - R * Math.sin(ma), bulge = 1 + 0.6 * Math.abs(Math.cos(ph));
      var bx = 26 + 8 * (1 + b * Math.cos(2 * ph)), byy = 18;
      el('ellipse', { cx: cx, cy: cy, rx: bx, ry: byy, fill: BLUE, 'fill-opacity': 0.35, transform: 'rotate(' + (-ma * 180 / Math.PI) + ' ' + cx + ' ' + cy + ')' }, svg);
      el('circle', { cx: cx, cy: cy, r: 16, fill: GREEN, 'fill-opacity': 0.8 }, svg);
      el('circle', { cx: mx, cy: my, r: 8, fill: '#9ca3af', stroke: c.ink2 }, svg); txt(svg, mx, my - 13, 'Moon', { size: fs(9), fill: c.ink2 });
      var x0 = narrow ? 44 : 240, x1 = W - 14, y0 = narrow ? 190 : 30, hh = narrow ? 150 : 190, X = function (d) { return x0 + (x1 - x0) * d / 29.53; }, Y = function (v) { return y0 + hh / 2 - v * hh / 2 / 1.55; };
      var pts = []; for (var i = 0; i <= 1600; i++) { var d = 29.53 * i / 1600; pts.push(X(d) + ' ' + Y(h(d * 24))); }
      el('line', { x1: x0, y1: Y(0), x2: x1, y2: Y(0), stroke: c.faint }, svg);
      var up = [], dn = []; for (var j2 = 0; j2 <= 300; j2++) { var dd = 29.53 * j2 / 300, e = Math.sqrt(1 + b * b + 2 * b * Math.cos(4 * Math.PI * dd / 29.53)); up.push(X(dd) + ' ' + Y(e)); dn.push(X(dd) + ' ' + Y(-e)); }
      el('path', { d: 'M' + up.join(' L') + ' L' + dn.reverse().join(' L') + ' Z', fill: BLUE, 'fill-opacity': 0.12 }, svg);
      el('path', { d: 'M' + pts.join(' L'), fill: 'none', stroke: BLUE, 'stroke-width': 0.8, 'stroke-opacity': 0.55 }, svg);
      el('line', { x1: X(day), y1: y0, x2: X(day), y2: y0 + hh, stroke: PURPLE, 'stroke-width': 2 }, svg);
      [[0, 'spring'], [7.4, 'neap'], [14.8, 'spring'], [22.1, 'neap']].forEach(function (q) { txt(svg, X(q[0]) + 2, y0 + hh + 14, q[1], { size: fs(9), fill: c.muted, anchor: q[0] ? 'middle' : 'start' }); });
      txt(svg, x0, y0 - 4 + (narrow ? 0 : 0), 'tide height over a lunar month (twice-daily tides)', { size: fs(9), fill: c.muted, anchor: 'start' });
      var range = 2 * Math.abs(Math.cos(Math.PI * day / 29.53 * 2) * 0 + Math.sqrt(1 + b * b + 2 * b * Math.cos(2 * ph)));
      var phase = Math.abs(Math.cos(ph)) > 0.9 ? (Math.cos(ph) > 0 ? 'new Moon' : 'full Moon') : Math.abs(Math.cos(ph)) < 0.3 ? 'quarter Moon' : 'between phases';
      out.innerHTML = 'Day ' + day.toFixed(day % 1 ? 2 : 0) + ' (' + phase + '): the tidal range is about <strong>' + Math.round(100 * range / 2.92) + '%</strong> of the largest spring tide. The Moon’s pull is stronger on the near side of the Earth than at its centre, and weaker on the far side, so the ocean is stretched into two bulges and most coasts see two high tides a day as the Earth turns beneath them. The Sun’s tidal effect is just under half the Moon’s. At new and full Moon the two line up, giving large <strong>spring tides</strong>; at the quarters they work against each other, giving small <strong>neap tides</strong>, about a third of the spring range.' +
        NOTE + 'Sum of the two main tidal constituents, lunar (period 12.42 h) and solar (12.00 h), with the solar amplitude 0.46 of the lunar. Real tides are shaped strongly by the size and shape of ocean basins and coasts.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-lp7'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'In the Northern Hemisphere, moving air and water are deflected to the…', options: ['Right', 'Left', 'Neither', 'Upwards'], answer: 0, explanation: 'Coriolis effect.' },
      { question: 'The Coriolis effect is strongest…', options: ['At the poles', 'At the equator', 'Everywhere equal', 'Only at sea'], answer: 0, explanation: 'f = 2Ω sin φ.' },
      { question: 'Net Ekman transport is…', options: ['At right angles to the wind', 'With the wind', 'Against the wind', 'Downwards'], answer: 0, explanation: 'To the right in the north.' },
      { question: 'Coastal upwelling brings up…', options: ['Cold, nutrient-rich water', 'Warm water', 'Fresh water', 'Ice'], answer: 0, explanation: 'Feeding fisheries.' },
      { question: 'Why is the Gulf Stream on the western side of the Atlantic?', options: ['Earth’s rotation and its change with latitude', 'Mountains', 'River outflow', 'Chance'], answer: 0, explanation: 'Stommel, 1948.' },
      { question: 'Water becomes denser when it is…', options: ['Colder and saltier', 'Warmer and fresher', 'Warmer and saltier', 'Fresher'], answer: 0, explanation: 'See the T–S diagram.' },
      { question: 'Deep water forms mainly in…', options: ['The North Atlantic and around Antarctica', 'The tropics', 'Rivers', 'The Mediterranean only'], answer: 0, explanation: 'Where surface water gets cold and salty.' },
      { question: 'Spring tides occur at…', options: ['New and full Moon', 'Quarter Moons', 'Spring only', 'Midnight'], answer: 0, explanation: 'Sun and Moon aligned.' },
      { question: 'Most coasts have how many high tides a day?', options: ['Two', 'One', 'Four', 'None'], answer: 0, explanation: 'Two bulges.' },
      { question: 'Who first explained the tides with gravity?', options: ['Isaac Newton', 'Coriolis', 'Ekman', 'Franklin'], answer: 0, explanation: 'Principia, 1687.' }
    ]);
  };
})();
