/* ==========================================================================
   RNLearn — Heat, Chance and Entropy | Energy in the Real World, Part 12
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

  /* Heat, Chance and Entropy shared helpers */
  function sg(x, d) { return num(x, d === undefined ? 2 : d); }
  function supN(n) { return String(n).split('').map(function (d) { return d === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]; }).join(''); }
  function heatCol(t) { t = Math.max(0, Math.min(1, t)); return 'rgb(' + Math.round(37 + 183 * t) + ',' + Math.round(99 - 61 * t) + ',' + Math.round(235 - 197 * t) + ')'; }
  function spreadLabels(ys, gap, lo, hi) { var idx = ys.map(function (y, i) { return i; }).sort(function (a, b) { return ys[a] - ys[b]; }), out = ys.slice(); for (var it = 0; it < 60; it++) { for (var k = 1; k < idx.length; k++) { var a = idx[k - 1], b = idx[k]; if (out[b] - out[a] < gap) { var m = (out[a] + out[b]) / 2; out[a] = m - gap / 2; out[b] = m + gap / 2; } } idx.forEach(function (i) { out[i] = Math.max(lo, Math.min(hi, out[i])); }); } return out; }

  /* Series map */
  var SER_PART = 12;
  var SER_SLUGS = ['what-is-temperature', 'heat-is-energy', 'gases-and-the-gas-laws', 'the-first-law-of-thermodynamics', 'heat-engines', 'carnot-and-the-limits-of-efficiency', 'entropy-the-classical-way', 'refrigerators-and-heat-pumps', 'how-heat-moves', 'melting-boiling-and-phase-changes', 'heat-weather-and-climate', 'energy-in-the-real-world'];
  var SER_PARTS = [
    ['What Is Temperature?', 'Thermometers and scales, thermal equilibrium, the zeroth law and what temperature measures.'],
    ['Heat Is Energy', 'From caloric to Joule’s paddle wheel: specific heat, calorimetry and the mechanical equivalent of heat.'],
    ['Gases and the Gas Laws', 'Boyle, Charles and absolute zero, the ideal gas law and the kinetic picture of pressure.'],
    ['The First Law of Thermodynamics', 'Work, heat and internal energy, pressure–volume diagrams, isothermal and adiabatic changes.'],
    ['Heat Engines', 'Steam from Newcomen to Watt, efficiency, and the cycles inside petrol and diesel engines.'],
    ['Carnot and the Limits of Efficiency', 'Reversible engines, the Carnot cycle and the absolute temperature scale.'],
    ['Entropy, the Classical Way', 'Clausius’s entropy, irreversibility, mixing and why heat flows from hot to cold.'],
    ['Refrigerators and Heat Pumps', 'Running engines backwards, coefficients of performance, and the road to absolute zero.'],
    ['How Heat Moves', 'Conduction, convection and radiation, Fourier’s law, Newton’s cooling and insulation.'],
    ['Melting, Boiling and Phase Changes', 'Latent heat, phase diagrams, boiling at altitude and the critical point.'],
    ['Heat, Weather and Climate', 'Humidity and clouds, rising air, the Earth’s energy balance and the greenhouse effect.'],
    ['Energy in the Real World', 'Power stations, combined cycles, waste heat, exergy and where our energy goes.']
  ];
  var SER_SHORT = ['Temperature', 'Heat', 'Gases', 'First law', 'Engines', 'Carnot', 'Entropy', 'Fridges', 'Transfer', 'Phases', 'Climate', 'Energy'];
  var SER_GROUPS = [[0, '#dc2626', 'Red: temperature, heat and gases (Parts 1–3).'], [3, '#d97706', 'Amber: the laws and engines (4–8).'], [8, '#0e7490', 'Teal: heat in the world (9–12).']];
  FIG['fig-hc-map'] = function (figEl) {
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
    { name: 'The electric age', color: '#d97706' },
    { name: 'New sources', color: '#0e7490' },
    { name: 'Limits and transitions', color: '#16a34a' }
  ];
  var EVENTS = [
    { year: '1882', icon: '💡', era: 0, sec: 3, title: 'Pearl Street', text: 'Thomas Edison’s Pearl Street station in New York begins supplying electricity from steam-driven dynamos to paying customers.' },
    { year: '1884', icon: '🌀', era: 0, sec: 3, title: 'The steam turbine', text: 'Charles Parsons builds a practical multi-stage steam turbine, which soon replaces piston engines in power stations and ships.' },
    { year: '1939', icon: '✈️', era: 0, sec: 4, title: 'Gas turbine power', text: 'A gas turbine built by Brown Boveri begins generating electricity in Neuchâtel, Switzerland.' },
    { year: '1954', icon: '☀️', era: 1, sec: 7, title: 'Silicon solar cell', text: 'Daryl Chapin, Calvin Fuller and Gerald Pearson at Bell Labs report a silicon solar cell converting about 6% of sunlight to electricity.' },
    { year: '1956', icon: '⚛️', era: 1, sec: 3, title: 'Calder Hall', text: 'Calder Hall in England connects to the grid, one of the first nuclear power stations to supply electricity on a commercial scale.' },
    { year: '1956', icon: '📖', era: 1, sec: 5, title: '“Exergy”', text: 'Zoran Rant proposes the word exergy for the part of energy that can be turned into work.' },
    { year: '1973', icon: '🛢️', era: 2, sec: 6, title: 'Oil crisis', text: 'A sudden rise in oil prices pushes governments and industry towards energy efficiency, cogeneration and new sources.' },
    { year: '2015', icon: '🌐', era: 2, sec: 8, title: 'Paris Agreement', text: 'Nations agree to limit warming to well below 2 °C, implying a shift away from burning fossil fuels.' }
  ];
  FIG['fig-hc12-timeline'] = function (figEl) {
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
     Figure: where the energy goes in different power plants
     ----------------------------------------------------------------------- */
  FIG['fig-hc12-sankey'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var PL = [
      ['Coal station', [['electricity', 38, AMBER], ['cooling water / towers', 52, BLUE], ['flue gas and other losses', 10, '#9ca3af']], 'Steam at about 600 °C drives a turbine; most of the fuel’s energy leaves as low-temperature heat in the condenser cooling water.'],
      ['Nuclear station', [['electricity', 33, AMBER], ['cooling water / towers', 65, BLUE], ['other losses', 2, '#9ca3af']], 'Water-cooled reactors make steam at only about 300 °C, so their Carnot limit, and their efficiency, are lower.'],
      ['Combined cycle', [['electricity', 60, AMBER], ['cooling water / towers', 32, BLUE], ['exhaust and other losses', 8, '#9ca3af']], 'A gas turbine runs at about 1500 °C and its exhaust raises steam for a second turbine: two heat engines in series.'],
      ['Combined heat and power', [['electricity', 33, AMBER], ['useful heat (district heating)', 52, RED], ['losses', 15, '#9ca3af']], 'Rejecting heat at 90 °C instead of 30 °C costs some electricity, but the heat warms buildings instead of rivers.']
    ], k = 0;
    var svgWrap = div('', container);
    var act = buttons(container, PL.map(function (q) { return q[0]; }), function (i) { k = i; act(i); draw(); });
    var out = readout(container);
    function draw() {
      var p = PL[k], c = C(), A = newSVG(svgWrap, container, 250, 'Flow diagram of fuel energy splitting into electricity, useful heat and waste heat for a power station'), svg = A.svg, fs = A.fs, W = A.W;
      var x0 = 16, xs = W < 560 ? W * 0.24 : W * 0.32, x1 = W < 560 ? W * 0.4 : W * 0.55, H = 180, top = 30, y = top, gap = 14;
      el('rect', { x: x0, y: top, width: xs - x0, height: H, fill: '#6b7280', 'fill-opacity': 0.75, rx: 4 }, svg);
      txt(svg, (x0 + xs) / 2, top + H / 2 + 4, 'fuel 100', { size: fs(11), fill: '#fff', weight: 700 });
      var ys = top, yo = top - gap;
      p[1].forEach(function (f) {
        var h = H * f[1] / 100, yt = yo + gap * 1.0 + 0;
        yo = yt; var yb = yt + h;
        el('path', { d: 'M' + xs + ' ' + ys + ' C' + (xs + x1) / 2 + ' ' + ys + ' ' + (xs + x1) / 2 + ' ' + yt + ' ' + x1 + ' ' + yt + ' L' + x1 + ' ' + yb + ' C' + (xs + x1) / 2 + ' ' + yb + ' ' + (xs + x1) / 2 + ' ' + (ys + h) + ' ' + xs + ' ' + (ys + h) + ' Z', fill: f[2], 'fill-opacity': 0.55 }, svg);
        el('rect', { x: x1, y: yt, width: 10, height: h, fill: f[2] }, svg);
        txt(svg, x1 + 16, yt + h / 2 + 4, f[1] + '  ' + (W < 560 ? f[0].replace(' / towers', '').replace(' (district heating)', '').replace('flue gas and other losses', 'other losses').replace('exhaust and other losses', 'other losses') : f[0]), { size: fs(11), fill: c.ink, anchor: 'start', weight: f[0] === 'electricity' ? 700 : 400 });
        ys += h; yo = yb;
      });
      var useful = p[1].filter(function (f) { return f[0] === 'electricity' || f[0].indexOf('useful') === 0; }).reduce(function (a, f) { return a + f[1]; }, 0);
      out.innerHTML = '<strong>' + p[0] + '</strong>: of every 100 units of fuel energy, ' + p[1][0][1] + ' become electricity and <strong>' + useful + '</strong> in total are put to use. ' + p[2] +
        NOTE + 'Typical round figures for modern plants, on the lower-heating-value basis; individual plants vary by several percentage points.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: combined-cycle efficiency
     ----------------------------------------------------------------------- */
  FIG['fig-hc12-cc'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var e1 = 38, e2 = 33;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc12-cc-a', label: 'Gas turbine efficiency', min: 20, max: 45, step: 1, value: e1, unit: '%', onChange: function (v) { e1 = v; draw(); } });
    FIG.slider(ctr, { id: 'hc12-cc-b', label: 'Steam cycle efficiency (on exhaust heat)', min: 0, max: 40, step: 1, value: e2, unit: '%', onChange: function (v) { e2 = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'hc12-cc-a', e1 + '%'); setVal(container, 'hc12-cc-b', e2 + '%');
      var c = C(), A = newSVG(svgWrap, container, 270, 'Overall efficiency of a combined cycle against the efficiency of its steam bottoming cycle'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 226, x0: 0, x1: 40, y0: 0, y1: 70, xl: 'steam cycle efficiency (%)', yl: 'overall efficiency (%)' };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o);
      [[25, 0.45], [35, 0.7], [45, 1]].forEach(function (q) { fplot(svg, ax, o, function (x) { return q[0] + x * (100 - q[0]) / 100; }, { stroke: c.muted, 'stroke-width': 1.1, 'stroke-opacity': q[1], 'stroke-dasharray': '4 4' }); });
      fplot(svg, ax, o, function (x) { return e1 + x * (100 - e1) / 100; }, { stroke: RED, 'stroke-width': 2.8 });
      el('line', { x1: o.L, y1: ax.Y(e1), x2: o.R, y2: ax.Y(e1), stroke: AMBER, 'stroke-dasharray': '5 4' }, svg); txt(svg, o.R - 6, ax.Y(e1) + 14, 'gas turbine alone', { size: fs(9), fill: AMBER, anchor: 'end' });
      var e = e1 + e2 * (100 - e1) / 100;
      el('circle', { cx: ax.X(e2), cy: ax.Y(e), r: 6.5, fill: PURPLE }, svg);
      out.innerHTML = 'The gas turbine turns ' + e1 + '% of the fuel into work and exhausts the rest at about 600 °C. A steam cycle recovers ' + e2 + '% of that exhaust heat as work, adding ' + sg(e2 * (100 - e1) / 100, 1) + ' points. Overall: <strong>' + sg(e, 1) + '%</strong>, against ' + e1 + '% for the gas turbine alone. Two engines in series, one running from 1500 °C to 600 °C and the next from 600 °C to 30 °C, together span nearly the whole Carnot range (Part 6).' +
        NOTE + 'η = η<sub>1</sub> + η<sub>2</sub>(1 − η<sub>1</sub>), assuming all exhaust heat reaches the steam cycle. Dashed grey lines: gas turbines of 25, 35 and 45% efficiency. The best plants reach a little over 60%.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: exergy — the quality of heat
     ----------------------------------------------------------------------- */
  FIG['fig-hc12-ex'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var T0 = 10, Tc = 60;
    var PTS = [['room heating', 20], ['hot water', 60], ['district heating', 90], ['cooking', 200], ['power-station steam', 600], ['flame', 1900]];
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc12-ex-t', label: 'Temperature of the heat', min: 10, max: 2000, step: 5, value: Tc, unit: ' °C', onChange: function (v) { Tc = v; draw(); } });
    FIG.slider(ctr, { id: 'hc12-ex-0', label: 'Surroundings', min: -20, max: 35, step: 1, value: T0, unit: ' °C', onChange: function (v) { T0 = v; draw(); } });
    var out = readout(container);
    function q(t) { return Math.max(0, 1 - (T0 + 273.15) / (t + 273.15)); }
    function draw() {
      setVal(container, 'hc12-ex-t', Tc + ' °C'); setVal(container, 'hc12-ex-0', T0 + ' °C');
      var c = C(), A = newSVG(svgWrap, container, 270, 'Exergy fraction of heat, the share that could become work, against its temperature'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 226, x0: 0, x1: 2000, y0: 0, y1: 1, xl: 'temperature of the heat (°C)', yl: 'exergy fraction (work per unit heat)' };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      if (W < 560) o.xt = [[0, '0'], [500, '500'], [1000, '1000'], [1500, '1500'], [2000, '2000']];
      var ax = plotAxes(svg, c, fs, o);
      el('line', { x1: o.L, y1: ax.Y(1), x2: o.R, y2: ax.Y(1), stroke: AMBER, 'stroke-dasharray': '5 4' }, svg); txt(svg, o.R - 6, ax.Y(1) + 13, 'electricity or work: all exergy', { size: fs(9), fill: AMBER, anchor: 'end' });
      fplot(svg, ax, o, q, { stroke: RED, 'stroke-width': 2.8 }, 300);
      PTS.forEach(function (p, i) { var x = ax.X(p[1]), y = ax.Y(q(p[1])); el('circle', { cx: x, cy: y, r: 3.5, fill: c.ink2 }, svg); if (i >= 3 && (W >= 560 || i !== 4)) txt(svg, x + 6, y + 14, p[0], { size: fs(9), fill: c.muted, anchor: 'start' }); });
      txt(svg, ax.X(100) + 8, ax.Y(0.06), W < 560 ? 'home heat' : 'room heating, hot water, district heating', { size: fs(9), fill: c.muted, anchor: 'start' });
      el('circle', { cx: ax.X(Tc), cy: ax.Y(q(Tc)), r: 6.5, fill: PURPLE }, svg);
      out.innerHTML = 'With surroundings at ' + T0 + ' °C, heat at ' + Tc + ' °C has an exergy fraction of <strong>' + sg(q(Tc), 2) + '</strong>: at most ' + Math.round(100 * q(Tc)) + '% of it could ever become work (Part 7). A gas boiler that makes 60 °C water from a 1900 °C flame is 90% efficient in energy terms but only about <strong>' + Math.round(100 * 0.9 * q(60)) + '%</strong> in exergy terms, because it turns high-quality energy into low-quality heat. Matching the quality of energy to the job is where the largest savings lie.' +
        NOTE + 'Exergy (Carnot) factor 1 − T<sub>0</sub>/T, temperatures in kelvin. Boiler example: 90% energy efficiency × exergy factor of 60 °C heat.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: electrification of an illustrative economy
     ----------------------------------------------------------------------- */
  FIG['fig-hc12-flow'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var f = 0, r = 30;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc12-fl-f', label: 'Heating and transport electrified', min: 0, max: 100, step: 5, value: f, unit: '%', onChange: function (v) { f = v; draw(); } });
    FIG.slider(ctr, { id: 'hc12-fl-r', label: 'Electricity from wind, solar and hydro', min: 0, max: 100, step: 5, value: r, unit: '%', onChange: function (v) { r = v; draw(); } });
    var out = readout(container);
    function calc(ff, rr) {
      var Uh = 40, Um = 25, Ue = 15, fe = ff / 100, re = rr / 100;
      var elec = Ue + fe * Uh / 3 + fe * Um / 0.8;
      var fuelDirect = (1 - fe) * Uh / 0.85 + (1 - fe) * Um / 0.25;
      var fuelPower = elec * (1 - re) / 0.4, ren = elec * re;
      return { useful: Uh + Um + Ue, fossil: fuelDirect + fuelPower, ren: ren, primary: fuelDirect + fuelPower + ren, elec: elec };
    }
    function draw() {
      setVal(container, 'hc12-fl-f', f + '%'); setVal(container, 'hc12-fl-r', r + '%');
      var b = calc(0, 0), s = calc(f, r);
      var c = C(), A = newSVG(svgWrap, container, (svgWrap.clientWidth || container.clientWidth || 700) < 560 ? 290 : 250, 'Bar chart comparing primary energy and useful energy for an all-fossil economy and the chosen scenario'), svg = A.svg, fs = A.fs, W = A.W;
      var L = W < 560 ? 92 : 160, R = W - 24, max = b.primary, Xs = function (v) { return L + (R - L) * v / max; };
      [[b, 'all fossil fuel', 50], [s, 'your scenario', 140]].forEach(function (row) {
        var d = row[0], y = row[2], h = 46;
        txt(svg, L - 8, y + h / 2 + 4, row[1], { size: fs(11), fill: c.ink, anchor: 'end', weight: 600 });
        el('rect', { x: L, y: y, width: Xs(d.useful) - L, height: h, fill: GREEN, 'fill-opacity': 0.8 }, svg);
        var rej = d.primary - d.useful, xr = Xs(d.useful);
        el('rect', { x: xr, y: y, width: Xs(d.primary) - xr, height: h, fill: '#9ca3af', 'fill-opacity': 0.6 }, svg);
        txt(svg, Xs(d.primary) + 4 > R - 20 ? Xs(d.primary) - 4 : Xs(d.primary) + 4, y - 6, 'total ' + Math.round(d.primary), { size: fs(10), fill: c.ink2, anchor: Xs(d.primary) + 4 > R - 20 ? 'end' : 'start' });
        el('rect', { x: L, y: y + h + 4, width: Xs(d.ren) - L, height: 6, fill: TEAL }, svg);
      });
      var LG = [[GREEN, 'useful energy (same in both)'], ['#9ca3af', 'rejected as waste heat'], [TEAL, 'from wind, solar, hydro']];
      if (W < 560) LG.forEach(function (it, j) { legend(svg, [it], 20, 226 + 20 * j, fs, c); }); else legend(svg, LG, L, 230, fs, c);
      out.innerHTML = 'Both bars deliver the same 80 units of useful heat, motion and electric services. With ' + f + '% of heating and transport electrified and ' + r + '% renewable electricity, primary energy falls from ' + Math.round(b.primary) + ' to <strong>' + Math.round(s.primary) + '</strong> units, and fossil fuel burned from ' + Math.round(b.fossil) + ' to <strong>' + Math.round(s.fossil) + '</strong>. Most of the saving comes from avoiding conversions through heat: car engines waste about three quarters of their fuel, and heat pumps deliver three units of heat per unit of electricity.' +
        NOTE + 'Illustrative economy, not any real country. Useful demand: heat 40, motion 25, other electricity 15 units. Boilers 85%, engines 25%, thermal power stations 40%, heat pumps COP 3, electric vehicles 80% from grid to wheels. Wind, solar and hydro counted at their electricity output.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-hc12'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'In a coal or nuclear station, most of the fuel’s energy ends up…', options: ['As low-temperature heat in cooling water', 'As electricity', 'In the ash', 'Destroyed'], answer: 0, explanation: 'Required by the second law.' },
      { question: 'Nuclear stations are less efficient than coal stations mainly because…', options: ['Their steam is cooler', 'Uranium has less energy', 'They are older', 'They are larger'], answer: 0, explanation: 'Lower Carnot limit.' },
      { question: 'A combined cycle reaches about 60% because…', options: ['A gas turbine’s hot exhaust drives a steam turbine', 'It burns more fuel', 'It uses no cooling', 'It breaks the second law'], answer: 0, explanation: 'Two engines in series.' },
      { question: 'Combined heat and power improves overall use of fuel by…', options: ['Putting rejected heat to use', 'Making more electricity', 'Running hotter', 'Using less water'], answer: 0, explanation: 'District heating.' },
      { question: 'Exergy is…', options: ['The part of energy that could become work', 'Total energy', 'Waste heat', 'Electric power'], answer: 0, explanation: 'Rant, 1956.' },
      { question: 'Heat at 60 °C with surroundings at 10 °C has an exergy fraction of about…', options: ['0.15', '0.9', '0.5', '0'], answer: 0, explanation: '1 − 283/333.' },
      { question: 'Electricity has an exergy fraction of…', options: ['1', '0.4', '0.15', '0'], answer: 0, explanation: 'It can all become work.' },
      { question: 'A petrol car turns roughly what fraction of its fuel into motion?', options: ['About a quarter', 'About 90%', 'About half', 'All of it'], answer: 0, explanation: 'The rest is heat.' },
      { question: 'Electrifying heating with heat pumps saves energy because…', options: ['They deliver several units of heat per unit of electricity', 'Electricity is free', 'They burn gas better', 'They need no power'], answer: 0, explanation: 'COP about 3.' },
      { question: 'The thermodynamic lesson for energy policy is to…', options: ['Match energy quality to the task and avoid needless conversions through heat', 'Burn fuel hotter always', 'Ignore efficiency', 'Make more waste heat'], answer: 0, explanation: 'Use exergy wisely.' }
    ]);
  };
})();
