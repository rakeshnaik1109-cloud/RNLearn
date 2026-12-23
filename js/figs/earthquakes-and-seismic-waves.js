/* ==========================================================================
   RNLearn — The Living Planet | Earthquakes and Seismic Waves, Part 4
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
  var SER_PART = 4;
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
    { name: 'Early seismology', color: '#b45309' },
    { name: 'Faults and scales', color: '#dc2626' },
    { name: 'Modern measures', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1755', icon: '⛪', era: 0, sec: 3, title: 'Lisbon', text: 'An earthquake, tsunami and fires destroy Lisbon, prompting some of the first systematic enquiries into earthquakes.' },
    { year: '1857', icon: '📐', era: 0, sec: 3, title: 'Mallet in Naples', text: 'Robert Mallet surveys damage from a Neapolitan earthquake to work out where it started and how waves travelled, coining the word seismology.' },
    { year: '1880', icon: '📈', era: 0, sec: 5, title: 'Seismographs in Japan', text: 'John Milne, James Ewing and Thomas Gray develop practical seismographs in Japan; Milne later builds a worldwide network.' },
    { year: '1894', icon: '📉', era: 1, sec: 7, title: 'Omori’s aftershocks', text: 'Fusakichi Omori finds that aftershocks die away roughly as one over the time since the main shock.' },
    { year: '1906', icon: '🌉', era: 1, sec: 4, title: 'San Francisco', text: 'A magnitude 7.9 earthquake ruptures 470 km of the San Andreas Fault.' },
    { year: '1910', icon: '🪢', era: 1, sec: 4, title: 'Elastic rebound', text: 'Harry Fielding Reid explains earthquakes as the sudden release of strain built up slowly in the rocks either side of a fault.' },
    { year: '1935', icon: '📏', era: 1, sec: 6, title: 'Richter’s scale', text: 'Charles Richter defines a magnitude scale for California earthquakes from the amplitude of seismograph traces.' },
    { year: '1979', icon: '⚖️', era: 2, sec: 6, title: 'Moment magnitude', text: 'Thomas Hanks and Hiroo Kanamori define moment magnitude from the physical size of the fault slip, valid for the largest earthquakes.' }
  ];
  FIG['fig-lp4-timeline'] = function (figEl) {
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
     Figure: elastic rebound
     ----------------------------------------------------------------------- */
  FIG['fig-lp4-reb'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var t = 120, v = 3.5, D = 15, T = 200;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lp4-rb-t', label: 'Years since the last earthquake', min: 0, max: T, step: 1, value: t, unit: ' years', onChange: function (x) { t = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'lp4-rb-t', t + ' years');
      var c = C(), A = newSVG(svgWrap, container, 270, 'Map view of a fence crossing a locked fault, bending as strain builds and snapping straight but offset after an earthquake'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 226, x0: -100, x1: 100, y0: -5, y1: 5, xl: 'distance from the fault (km)', yl: 'fence displacement (m)' };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o), s = v * t / 100;
      el('rect', { x: ax.X(-100), y: o.T, width: ax.X(0) - ax.X(-100), height: o.B - o.T, fill: '#b45309', 'fill-opacity': 0.06 }, svg);
      el('line', { x1: ax.X(0), y1: o.T, x2: ax.X(0), y2: o.B, stroke: RED, 'stroke-width': 2.5 }, svg); txt(svg, ax.X(0) + 5, o.T + 12, 'fault', { size: fs(10), fill: RED, anchor: 'start', weight: 600 });
      arrow(svg, ax.X(-70), o.B - 20, ax.X(-70), o.B - 50, c.muted, 1.5, 6); arrow(svg, ax.X(70), o.T + 20, ax.X(70), o.T + 50, c.muted, 1.5, 6);
      fplot(svg, ax, o, function (x) { return 0; }, { stroke: c.faint, 'stroke-dasharray': '3 4' });
      fplot(svg, ax, o, function (x) { return s / Math.PI * Math.atan(x / D) * -1; }, { stroke: '#78350f', 'stroke-width': 3 }, 300);
      el('path', { d: 'M' + ax.X(-100) + ' ' + ax.Y(s / 2) + ' L' + ax.X(0) + ' ' + ax.Y(s / 2) + ' M' + ax.X(0) + ' ' + ax.Y(-s / 2) + ' L' + ax.X(100) + ' ' + ax.Y(-s / 2), stroke: PURPLE, 'stroke-width': 2, 'stroke-dasharray': '6 4', fill: 'none' }, svg);
      if (W < 560) { legend(svg, [['#78350f', 'fence now (locked fault)']], o.L + 8, o.B - 24, fs, c); legend(svg, [[PURPLE, 'just after an earthquake']], o.L + 8, o.B - 8, fs, c); }
      else legend(svg, [['#78350f', 'fence now (locked fault)'], [PURPLE, 'just after an earthquake']], o.L + 12, o.B - 8, fs, c);
      out.innerHTML = 'The two sides of the fault move past each other at ' + v + ' cm a year far away, but the fault itself is <strong>locked</strong> by friction. A fence built across it right after the last earthquake bends as the rocks deform elastically: after ' + t + ' years the far ends have moved <strong>' + sg(s, 1) + ' m</strong> apart. When the stress exceeds the strength of the fault, it slips suddenly and the rocks spring back: the fence is now straight on each side but offset by ' + sg(s, 1) + ' m at the fault. That is Reid’s <strong>elastic rebound</strong>; in 1906 fences and roads near San Francisco were offset by up to about 6 m.' +
        NOTE + 'Interseismic displacement for a strike-slip fault locked to depth D = 15 km: u = −(vt/π) arctan(x/D) (Savage and Burford, 1973). Displacement exaggerated relative to distance.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: locating an earthquake from three seismograms
     ----------------------------------------------------------------------- */
  FIG['fig-lp4-loc'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var ST = [[60, 80, 'A'], [340, 110, 'B'], [190, 350, 'C']], QK = [[150, 190], [290, 270], [235, 85]], q = 0, vp = 6, vs = 3.5;
    var svgWrap = div('', container);
    var act = buttons(container, ['Earthquake 1', 'Earthquake 2', 'Earthquake 3'], function (k) { q = k; act(k); draw(); });
    var out = readout(container);
    function draw() {
      var narrow = (svgWrap.clientWidth || container.clientWidth || 700) < 560, H = narrow ? 580 : 340;
      var c = C(), A = newSVG(svgWrap, container, H, 'Map with three seismic stations and distance circles that cross at the epicentre, beside the three seismograms'), svg = A.svg, fs = A.fs, W = A.W;
      var ms = narrow ? Math.min(W - 20, 300) / 400 : 300 / 400, mx = narrow ? (W - 400 * ms) / 2 : Math.max(20, W / 2 - 330), my = 20;
      var MX = function (x) { return mx + x * ms; }, MY = function (y) { return my + y * ms; };
      el('rect', { x: mx, y: my, width: 400 * ms, height: 400 * ms, fill: GREEN, 'fill-opacity': 0.07, stroke: c.faint }, svg);
      var E = QK[q], cols = [BLUE, AMBER, TEAL], rows = [], cg = clipG(svg, mx, my, 400 * ms, 400 * ms);
      ST.forEach(function (s, i) { var d = Math.hypot(s[0] - E[0], s[1] - E[1]); rows.push(d); el('circle', { cx: MX(s[0]), cy: MY(s[1]), r: d * ms, fill: 'none', stroke: cols[i], 'stroke-width': 1.8, 'stroke-dasharray': '6 4' }, cg); });
      ST.forEach(function (s, i) { el('path', { d: 'M' + MX(s[0]) + ' ' + (MY(s[1]) - 8) + ' L' + (MX(s[0]) - 7) + ' ' + (MY(s[1]) + 5) + ' L' + (MX(s[0]) + 7) + ' ' + (MY(s[1]) + 5) + ' Z', fill: cols[i] }, svg); txt(svg, MX(s[0]) + (s[0] > 300 ? -10 : 10), MY(s[1]) - 8, 'station ' + s[2], { size: fs(10), fill: cols[i], anchor: s[0] > 300 ? 'end' : 'start', weight: 600 }); });
      el('circle', { cx: MX(E[0]), cy: MY(E[1]), r: 7, fill: RED, stroke: '#fff', 'stroke-width': 2 }, svg);
      txt(svg, MX(0) + 4, MY(400) - 6, '100 km', { size: fs(9), fill: c.muted, anchor: 'start' }); el('line', { x1: MX(0) + 4, y1: MY(400) - 18, x2: MX(100) + 4, y2: MY(400) - 18, stroke: c.muted, 'stroke-width': 2 }, svg);
      var tx0 = narrow ? 16 : mx + 400 * ms + 40, tx1 = W - 16, ty0 = narrow ? my + 400 * ms + 30 : 30, th = narrow ? 70 : 90, tmax = 100, TX = function (t) { return tx0 + (tx1 - tx0) * t / tmax; }, rnd = rng(7 + q);
      ST.forEach(function (s, i) {
        var y0 = ty0 + i * th + th / 2, tp = rows[i] / vp, ts = rows[i] / vs, pts = [];
        for (var k = 0; k <= 400; k++) { var t = tmax * k / 400, a = (rnd() - 0.5) * 2; if (t > tp) a += 6 * Math.exp(-(t - tp) / 3) * Math.sin(t * 9); if (t > ts) a += 16 * Math.exp(-(t - ts) / 6) * Math.sin(t * 5); pts.push(TX(t) + ' ' + (y0 - Math.max(-th / 2 + 4, Math.min(th / 2 - 4, a)))); }
        el('path', { d: 'M' + pts.join(' L'), fill: 'none', stroke: cols[i], 'stroke-width': 1.1 }, svg);
        el('line', { x1: TX(tp), y1: y0 - th / 2 + 6, x2: TX(tp), y2: y0 + th / 2 - 6, stroke: c.ink2, 'stroke-dasharray': '2 2' }, svg); el('line', { x1: TX(ts), y1: y0 - th / 2 + 6, x2: TX(ts), y2: y0 + th / 2 - 6, stroke: c.ink2, 'stroke-dasharray': '2 2' }, svg);
        txt(svg, TX(tp) - 3, y0 - th / 2 + 12, 'P', { size: fs(10), fill: c.ink, anchor: 'end', weight: 700 }); txt(svg, TX(ts) + 3, y0 - th / 2 + 12, 'S', { size: fs(10), fill: c.ink, anchor: 'start', weight: 700 });
        txt(svg, tx0, y0 + th / 2 - 4, s[2] + ': S − P = ' + sg(ts - tp, 1) + ' s → ' + Math.round(rows[i]) + ' km', { size: fs(9), fill: cols[i], anchor: 'start' });
      });
      txt(svg, tx1, ty0 + 3 * th + 14, 'time after the earthquake (0–100 s)', { size: fs(9), fill: c.muted, anchor: 'end' });
      out.innerHTML = 'Each station records the faster P wave first, then the larger S wave. The delay between them grows with distance: d = (S − P) ÷ (1/v<sub>S</sub> − 1/v<sub>P</sub>), about 8.4 km per second of delay here. One station gives only a circle; <strong>three circles cross at the epicentre</strong> (red). Stations at ' + rows.map(function (r) { return Math.round(r) + ' km'; }).join(', ') + '.' +
        NOTE + 'Synthetic seismograms with crustal speeds v<sub>P</sub> = 6 km/s and v<sub>S</sub> = 3.5 km/s. Real networks use hundreds of stations, solve for depth and origin time as well, and use full travel-time tables.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: magnitude and energy
     ----------------------------------------------------------------------- */
  FIG['fig-lp4-mag'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var M = 7;
    var EQ = [[9.5, 'Chile 1960'], [9.1, 'Sumatra 2004'], [7.9, 'San Francisco 1906'], [6.7, 'Northridge 1994'], [5, 'often felt widely'], [3, 'barely felt']];
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lp4-mg-m', label: 'Moment magnitude', min: 2, max: 9.5, step: 0.1, value: M, unit: '', onChange: function (x) { M = x; draw(); } });
    var out = readout(container);
    function E(m) { return 1.6e-5 * Math.pow(10, 1.5 * m + 9.1); }
    function fmtE(e) { var t = e / 4.184e9; return t < 1 ? sg(t * 1000, 0) + ' kg of TNT' : t < 1000 ? sg(t, t < 10 ? 1 : 0) + ' tonnes of TNT' : t < 1e6 ? sg(t / 1000, t < 1e4 ? 1 : 0) + ' thousand tonnes of TNT' : sg(t / 1e6, t < 1e7 ? 1 : 0) + ' million tonnes of TNT'; }
    function draw() {
      setVal(container, 'lp4-mg-m', 'M ' + sg(M, 1));
      var c = C(), A = newSVG(svgWrap, container, 270, 'Radiated seismic energy on a logarithmic scale against moment magnitude, with famous earthquakes marked'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 56, R: W - 14, T: 14, B: 226, x0: 2, x1: 10, y0: 6, y1: 20, xl: 'moment magnitude', yl: 'energy radiated (J)', yt: [[6, '10⁶'], [8, '10⁸'], [10, '10¹⁰'], [12, '10¹²'], [14, '10¹⁴'], [16, '10¹⁶'], [18, '10¹⁸'], [20, '10²⁰']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 56; o.R = o.L + pw - 70; }
      var ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, function (m) { return Math.log10(E(m)); }, { stroke: RED, 'stroke-width': 2.8 });
      el('line', { x1: o.L, y1: ax.Y(Math.log10(6.3e13)), x2: o.R, y2: ax.Y(Math.log10(6.3e13)), stroke: c.muted, 'stroke-dasharray': '4 4' }, svg); txt(svg, o.R - 4, ax.Y(Math.log10(6.3e13)) + 13, 'Hiroshima bomb (about 15,000 t TNT)', { size: fs(9), fill: c.muted, anchor: 'end' });
      EQ.forEach(function (e, i) { var x = ax.X(e[0]), y = ax.Y(Math.log10(E(e[0]))); el('circle', { cx: x, cy: y, r: 3.5, fill: c.ink2 }, svg); if (i !== 1 && (W >= 560 || i % 2 === 0)) txt(svg, x + (e[0] > 8.5 ? -8 : 6), y + (e[0] > 8.5 ? -4 : 13), e[1], { size: fs(9), fill: c.muted, anchor: e[0] > 8.5 ? 'end' : 'start' }); });
      el('circle', { cx: ax.X(M), cy: ax.Y(Math.log10(E(M))), r: 6.5, fill: PURPLE }, svg);
      out.innerHTML = 'A magnitude ' + sg(M, 1) + ' earthquake radiates about <strong>' + E(M).toExponential(1).replace('e+', ' × 10^') + ' J</strong> as seismic waves, equivalent to <strong>' + fmtE(E(M)) + '</strong>. Each step of one magnitude means about <strong>32 times</strong> more energy, and two steps 1000 times: the 2004 Sumatra earthquake released roughly a million times the energy of a magnitude 5. Its fault slipped by up to 15–20 m over a length of about 1300 km.' +
        NOTE + 'Moment magnitude M<sub>w</sub> = (2/3)(log₁₀ M₀ − 9.1), with seismic moment M₀ in N·m (Hanks and Kanamori, 1979). Radiated energy E ≈ 1.6 × 10⁻⁵ M₀ (after Kanamori, 1977); a rough average.</span>'.replace('^', '');
      out.innerHTML = out.innerHTML.replace(/10\^(\d+)/, '10<sup>$1</sup>');
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Gutenberg–Richter law
     ----------------------------------------------------------------------- */
  FIG['fig-lp4-gr'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var b = 1, Mq = 7, a = 8.18;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lp4-gr-b', label: 'b-value (slope)', min: 0.7, max: 1.3, step: 0.01, value: b, unit: '', onChange: function (x) { b = x; draw(); } });
    FIG.slider(ctr, { id: 'lp4-gr-m', label: 'Magnitude of interest', min: 4, max: 9, step: 0.1, value: Mq, unit: '', onChange: function (x) { Mq = x; draw(); } });
    var out = readout(container);
    function draw() {
      a = Math.log10(15) + 7 * b; setVal(container, 'lp4-gr-b', sg(b, 2)); setVal(container, 'lp4-gr-m', 'M ' + sg(Mq, 1));
      var c = C(), A = newSVG(svgWrap, container, 270, 'Number of earthquakes per year at or above each magnitude on a logarithmic scale, with a synthetic catalogue'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 56, R: W - 14, T: 14, B: 226, x0: 4, x1: 9.5, y0: -2, y1: 4.5, xl: 'magnitude', yl: 'earthquakes per year at or above', yt: [[-2, '0.01'], [-1, '0.1'], [0, '1'], [1, '10'], [2, '100'], [3, '1000'], [4, '10⁴']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 56; o.R = o.L + pw - 70; }
      var ax = plotAxes(svg, c, fs, o), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      var r = rng(11), yrs = 10, m0 = 5.5, n = Math.round(Math.pow(10, a - b * m0) * yrs), mags = [];
      for (var i = 0; i < n; i++) mags.push(m0 - Math.log10(1 - r()) / b);
      mags.sort(function (x, y) { return y - x; });
      for (var j = 0; j < mags.length; j++) { if (j > 60 && j % Math.ceil(j / 40) !== 0) continue; el('circle', { cx: ax.X(mags[j]), cy: ax.Y(Math.log10((j + 1) / yrs)), r: 2.5, fill: BLUE, 'fill-opacity': 0.7 }, cl); }
      fplot(cl, ax, o, function (m) { return a - b * m; }, { stroke: RED, 'stroke-width': 2.4 });
      var N = Math.pow(10, a - b * Mq);
      el('circle', { cx: ax.X(Mq), cy: ax.Y(Math.log10(N)), r: 6.5, fill: PURPLE }, svg);
      if (W < 560) { legend(svg, [[RED, 'log₁₀ N = a − bM']], o.L + 8, o.B - 26, fs, c); legend(svg, [[BLUE, 'synthetic 10-year catalogue']], o.L + 8, o.B - 10, fs, c); }
      else legend(svg, [[RED, 'log₁₀ N = a − bM'], [BLUE, 'a synthetic 10-year catalogue (M 5.5 and above)']], o.L + 12, o.B - 10, fs, c);
      out.innerHTML = 'With b = ' + sg(b, 2) + ', earthquakes of magnitude ' + sg(Mq, 1) + ' or more happen about <strong>' + (N >= 1 ? sg(N, N < 10 ? 1 : 0) + ' times a year' : 'once every ' + sg(1 / N, 1 / N < 10 ? 1 : 0) + ' years') + '</strong> worldwide. With b near 1, each step down in magnitude brings ten times as many quakes. Yet because each step up brings 32 times the energy, the few largest earthquakes release most of the energy. The scatter of the synthetic catalogue at high magnitudes shows why the rate of the biggest events is so hard to pin down.' +
        NOTE + 'Gutenberg–Richter law anchored to the global rate of about 15 earthquakes of magnitude 7 or more a year, so changing b pivots the line about magnitude 7. Real b-values are close to 1 and vary between regions.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-lp4'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Elastic rebound means earthquakes are…', options: ['Sudden release of slowly built-up strain on a locked fault', 'Explosions underground', 'Caused by the Moon', 'Collapsing caves'], answer: 0, explanation: 'Reid, 1910.' },
      { question: 'Which wave arrives first at a seismometer?', options: ['P wave', 'S wave', 'Surface wave', 'All together'], answer: 0, explanation: 'Compressional waves are fastest.' },
      { question: 'To locate an epicentre you need at least…', options: ['Three stations', 'One station', 'Two stations', 'Ten stations'], answer: 0, explanation: 'Three distance circles cross at one point.' },
      { question: 'One unit of magnitude means about how much more energy?', options: ['32 times', '10 times', '2 times', '1000 times'], answer: 0, explanation: '10^1.5.' },
      { question: 'Moment magnitude is based on…', options: ['Fault area × slip × rock rigidity', 'Damage', 'Duration', 'Felt reports'], answer: 0, explanation: 'Seismic moment.' },
      { question: 'The Gutenberg–Richter law says that small earthquakes are…', options: ['Far more frequent than large ones', 'Rarer than large ones', 'Equally common', 'Unrelated'], answer: 0, explanation: 'About ten times more per magnitude step down.' },
      { question: 'Omori’s law describes…', options: ['How aftershocks die away with time', 'Earthquake depth', 'Magnitude', 'Tsunami speed'], answer: 0, explanation: 'Rate ∝ 1/t.' },
      { question: 'Can scientists predict the exact time of an earthquake?', options: ['No, only probabilities', 'Yes, to the day', 'Yes, to the year', 'Only for small ones'], answer: 0, explanation: 'Forecasts give probabilities.' },
      { question: 'Earthquake early warning works because…', options: ['Electronic signals outrun the slower S and surface waves', 'Animals sense quakes', 'Faults glow', 'It is magic'], answer: 0, explanation: 'Seconds to tens of seconds of warning.' },
      { question: 'Most of the world’s largest earthquakes occur at…', options: ['Subduction zones', 'Mid-ocean ridges', 'Continental interiors', 'Hotspots'], answer: 0, explanation: 'Megathrust faults.' }
    ]);
  };
})();
