/* ==========================================================================
   RNLearn — Heat, Chance and Entropy | What Is Temperature? From Galileo’s Thermoscope to the Kelvin, Part 1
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
  var SER_PART = 1;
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
    { name: 'Thermoscopes to thermometers', color: '#dc2626' },
    { name: 'Agreed scales', color: '#d97706' },
    { name: 'Absolute temperature', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: 'c. 1593', icon: '🫙', era: 0, sec: 3, title: 'The thermoscope', text: 'Galileo Galilei builds a glass bulb whose trapped air pushes a column of water up and down as it warms and cools. It shows hotter and colder but has no scale.' },
    { year: '1654', icon: '🧪', era: 0, sec: 3, title: 'A sealed thermometer', text: 'Ferdinand II de’ Medici’s craftsmen seal alcohol in glass, so readings no longer change with air pressure.' },
    { year: '1714', icon: '🌡️', era: 1, sec: 5, title: 'Mercury thermometers', text: 'Daniel Gabriel Fahrenheit makes reliable mercury thermometers that agree with one another; his scale follows in 1724.' },
    { year: '1742', icon: '❄️', era: 1, sec: 5, title: 'The centigrade scale', text: 'Anders Celsius proposes a 100-degree scale between the freezing and boiling of water, at first running backwards with boiling at 0.' },
    { year: '1821', icon: '⚡', era: 1, sec: 6, title: 'Thermoelectricity', text: 'Thomas Johann Seebeck finds that a junction of two metals produces a voltage when heated: the basis of the thermocouple.' },
    { year: '1848', icon: '🧊', era: 2, sec: 7, title: 'An absolute scale', text: 'William Thomson, later Lord Kelvin, proposes a temperature scale that does not depend on any particular substance.' },
    { year: '1871', icon: '🔌', era: 1, sec: 6, title: 'Resistance thermometry', text: 'William Siemens shows that the electrical resistance of platinum is a precise measure of temperature.' },
    { year: '2019', icon: '📏', era: 2, sec: 7, title: 'The kelvin redefined', text: 'The kelvin is redefined by fixing the Boltzmann constant, tying temperature directly to energy.' }
  ];
  FIG['fig-hc1-timeline'] = function (figEl) {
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
     Figure: thermal equilibrium
     ----------------------------------------------------------------------- */
  FIG['fig-hc1-eq'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Ta = 80, Tb = 20, lr = 0, k = 1;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc1-eq-a', label: 'Temperature of A', min: 0, max: 100, step: 1, value: Ta, unit: ' °C', onChange: function (v) { Ta = v; draw(); } });
    FIG.slider(ctr, { id: 'hc1-eq-b', label: 'Temperature of B', min: 0, max: 100, step: 1, value: Tb, unit: ' °C', onChange: function (v) { Tb = v; draw(); } });
    FIG.slider(ctr, { id: 'hc1-eq-r', label: 'Heat capacity of B ÷ A', min: -2, max: 2, step: 0.05, value: lr, unit: '', onChange: function (v) { lr = v; draw(); } });
    var out = readout(container);
    function draw() {
      var r = Math.pow(10, lr), Tf = (Ta + r * Tb) / (1 + r);
      setVal(container, 'hc1-eq-a', Ta + ' °C'); setVal(container, 'hc1-eq-b', Tb + ' °C'); setVal(container, 'hc1-eq-r', sg(r, 2));
      var c = C(), A = newSVG(svgWrap, container, 270, 'Two objects in contact exchanging heat until they reach the same temperature'), svg = A.svg, fs = A.fs, W = A.W, narrow = W < 560;
      var bw = narrow ? W - 20 : W * 0.32, bx = narrow ? 10 : 20;
      var sa = 40 * Math.sqrt(1 / (1 + r)) + 30, sb = 40 * Math.sqrt(r / (1 + r)) + 30, by = narrow ? 70 : 140;
      if (narrow) { el('rect', { x: W / 2 - sa - 2, y: 40 - sa / 2 + 20, width: sa, height: sa, rx: 4, fill: heatCol(Ta / 100), stroke: c.ink2 }, svg); el('rect', { x: W / 2 + 2, y: 40 - sb / 2 + 20, width: sb, height: sb, rx: 4, fill: heatCol(Tb / 100), stroke: c.ink2 }, svg); txt(svg, W / 2 - sa / 2 - 2, 64, 'A', { size: fs(12), fill: '#fff', weight: 700 }); txt(svg, W / 2 + sb / 2 + 2, 64, 'B', { size: fs(12), fill: '#fff', weight: 700 }); }
      else { var cx = bx + bw / 2; el('rect', { x: cx - sa - 2, y: by - sa / 2, width: sa, height: sa, rx: 4, fill: heatCol(Ta / 100), stroke: c.ink2 }, svg); el('rect', { x: cx + 2, y: by - sb / 2, width: sb, height: sb, rx: 4, fill: heatCol(Tb / 100), stroke: c.ink2 }, svg); txt(svg, cx - sa / 2 - 2, by + 5, 'A', { size: fs(13), fill: '#fff', weight: 700 }); txt(svg, cx + sb / 2 + 2, by + 5, 'B', { size: fs(13), fill: '#fff', weight: 700 }); txt(svg, cx, by + 70, 'box size ∝ heat capacity', { size: fs(9), fill: c.muted }); }
      var o = narrow ? { L: 44, R: W - 12, T: 118, B: 240 } : { L: bx + bw + 60, R: W - 14, T: 16, B: 230 };
      Object.assign(o, { x0: 0, x1: 5, y0: 0, y1: 100, xl: 'time (arbitrary units)', yl: '°C' });
      var ax = plotAxes(svg, c, fs, o), kk = 1 + r;
      fplot(svg, ax, o, function (t) { return Tf + (Ta - Tf) * Math.exp(-t * kk * kk / (4 * r)); }, { stroke: RED, 'stroke-width': 2.4 });
      fplot(svg, ax, o, function (t) { return Tf + (Tb - Tf) * Math.exp(-t * kk * kk / (4 * r)); }, { stroke: BLUE, 'stroke-width': 2.4 });
      el('line', { x1: o.L, y1: ax.Y(Tf), x2: o.R, y2: ax.Y(Tf), stroke: c.faint, 'stroke-dasharray': '4 4' }, svg);
      legend(svg, [[RED, 'A'], [BLUE, 'B']], o.R - 70, o.T + fs(12), fs, c);
      out.innerHTML = 'Heat flows from the hotter object to the colder until both reach <strong>' + sg(Tf, 1) + ' °C</strong>. ' + (r < 0.1 ? 'B has a tiny heat capacity, like a thermometer: it ends up at A’s temperature while barely changing A. That is why a good thermometer is small.' : r > 10 ? 'B is huge, like the sea: A simply takes on B’s temperature.' : 'The final temperature is the heat-capacity-weighted average of the two.') +
        NOTE + 'Simple model: the rate of heat flow is proportional to the temperature difference. Final temperature = (C<sub>A</sub>T<sub>A</sub> + C<sub>B</sub>T<sub>B</sub>)/(C<sub>A</sub> + C<sub>B</sub>).</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: temperature scales
     ----------------------------------------------------------------------- */
  FIG['fig-hc1-scales'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var tc = 37;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc1-sc-t', label: 'Temperature', min: -273.15, max: 400, step: 0.05, value: tc, unit: ' °C', onChange: function (v) { tc = v; draw(); } });
    buttons(container, ['Absolute zero', 'Water freezes', 'Body', 'Water boils', '−40'], function (k) { tc = [-273.15, 0, 37, 100, -40][k]; var s = container.querySelector('#hc1-sc-t'); if (s) s.value = tc; draw(); });
    var out = readout(container);
    var FIX = [[-273.15, 'absolute zero'], [-78.5, 'dry ice'], [0, 'ice melts'], [37, 'body'], [100, 'water boils'], [327.5, 'lead melts']];
    function draw() {
      setVal(container, 'hc1-sc-t', sg(tc, 2) + ' °C');
      var c = C(), A = newSVG(svgWrap, container, 400, 'Kelvin, Celsius and Fahrenheit thermometer scales side by side'), svg = A.svg, fs = A.fs, W = A.W, narrow = W < 560;
      var top = 20, bot = 365, Y = function (t) { return bot - (bot - top) * (t + 273.15) / 673.15; };
      var S = [['kelvin (K)', function (t) { return t + 273.15; }, 100, BLUE], ['Celsius (°C)', function (t) { return t; }, 100, GREEN], ['Fahrenheit (°F)', function (t) { return t * 9 / 5 + 32; }, 200, RED]];
      var gap = narrow ? (W - 60) / 3 : Math.min(160, (W - 260) / 3), x0 = narrow ? 40 : (W - 3 * gap) / 2 + 40;
      S.forEach(function (s, i) { var x = x0 + i * gap; el('line', { x1: x, y1: top, x2: x, y2: bot, stroke: c.ink2, 'stroke-width': 2 }, svg); txt(svg, x, bot + 24, s[0], { size: fs(narrow ? 9 : 10), fill: s[3], weight: 700 });
        var lo = s[1](-273.15), hi = s[1](400), st = s[2]; for (var v = Math.ceil(lo / st) * st; v <= hi; v += st) { var tt = v; var t = i === 0 ? v - 273.15 : i === 1 ? v : (v - 32) * 5 / 9; el('line', { x1: x - 5, y1: Y(t), x2: x, y2: Y(t), stroke: c.ink2 }, svg); txt(svg, x - 8, Y(t) + 4, String(Math.round(tt)), { size: fs(9), fill: c.muted, anchor: 'end' }); } });
      if (!narrow) { var fy = spreadLabels(FIX.map(function (f) { return Y(f[0]); }), 14, top, bot); FIX.forEach(function (f, i) { var xr = x0 + 2 * gap + 12; el('line', { x1: x0, y1: Y(f[0]), x2: xr, y2: Y(f[0]), stroke: c.faint, 'stroke-dasharray': '2 4' }, svg); el('line', { x1: xr, y1: Y(f[0]), x2: xr + 10, y2: fy[i], stroke: c.faint }, svg); txt(svg, xr + 14, fy[i] + 4, f[1], { size: fs(9), fill: c.muted, anchor: 'start' }); }); }
      el('line', { x1: x0 - 14, y1: Y(tc), x2: x0 + 2 * gap + 10, y2: Y(tc), stroke: PURPLE, 'stroke-width': 2.5 }, svg);
      S.forEach(function (s, i) { el('circle', { cx: x0 + i * gap, cy: Y(tc), r: 5, fill: PURPLE }, svg); });
      out.innerHTML = '<strong>' + sg(tc + 273.15, 2) + ' K</strong> = <strong>' + sg(tc, 2) + ' °C</strong> = <strong>' + sg(tc * 9 / 5 + 32, 2) + ' °F</strong>. ' + (Math.abs(tc + 40) < 0.01 ? 'At −40 the Celsius and Fahrenheit scales agree.' : tc <= -273.14 ? 'Absolute zero: nothing can be colder.' : '') +
        NOTE + 'T(K) = T(°C) + 273.15; T(°F) = 1.8 × T(°C) + 32. A kelvin and a Celsius degree are the same size; a Fahrenheit degree is 5/9 as big.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: liquid-in-glass thermometer
     ----------------------------------------------------------------------- */
  FIG['fig-hc1-liq'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var liq = 0, bore = 0.2, T = 20;
    var LQ = [['mercury', 1.82e-4, '#9ca3af'], ['ethanol', 1.10e-3, RED], ['water', null, BLUE]];
    function rhoW(t) { return 1 - (t + 288.9414) / (508929.2 * (t + 68.12963)) * (t - 3.9863) * (t - 3.9863); }
    function vol(t) { if (liq === 2) return 1 / rhoW(t) - 1 / rhoW(0); return LQ[liq][1] * t; }
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc1-lq-t', label: 'Temperature', min: 0, max: 40, step: 0.1, value: T, unit: ' °C', onChange: function (v) { T = v; draw(); } });
    FIG.slider(ctr, { id: 'hc1-lq-b', label: 'Bore diameter', min: 0.1, max: 0.6, step: 0.01, value: bore, unit: ' mm', onChange: function (v) { bore = v; draw(); } });
    var act = buttons(container, LQ.map(function (l) { return l[0]; }), function (k) { liq = k; act(k); draw(); });
    var out = readout(container);
    function draw() {
      setVal(container, 'hc1-lq-t', sg(T, 1) + ' °C'); setVal(container, 'hc1-lq-b', sg(bore, 2) + ' mm');
      var Vb = 200, area = Math.PI * bore * bore / 4, h = function (t) { return Vb * vol(t) / area; };
      var c = C(), A = newSVG(svgWrap, container, 280, 'A liquid-in-glass thermometer and the height of its column against temperature'), svg = A.svg, fs = A.fs, W = A.W, narrow = W < 560;
      var tx = narrow ? 40 : W * 0.2, ttop = 20, tbot = 230, hmax = Math.max(h(40), h(0), 1), hmin = Math.min(0, h(4) * (liq === 2 ? 1 : 0));
      el('rect', { x: tx - 7, y: ttop, width: 14, height: tbot - ttop, rx: 7, fill: 'none', stroke: c.ink2, 'stroke-width': 1.5 }, svg);
      el('circle', { cx: tx, cy: tbot + 14, r: 16, fill: LQ[liq][2], stroke: c.ink2, 'stroke-width': 1.5 }, svg);
      var hy = function (v) { return tbot - 20 - (tbot - ttop - 30) * (v - hmin) / (hmax - hmin); };
      el('rect', { x: tx - 3, y: hy(h(T)), width: 6, height: tbot + 6 - hy(h(T)), fill: LQ[liq][2] }, svg);
      var o = { L: narrow ? tx + 70 : W * 0.38, R: W - 14, T: 16, B: 230, x0: 0, x1: 40, y0: hmin, y1: hmax * 1.05, xl: '°C', yl: 'column height (mm)' };
      var ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, h, { stroke: LQ[liq][2] === '#9ca3af' ? c.ink2 : LQ[liq][2], 'stroke-width': 2.4 }, 300);
      el('circle', { cx: ax.X(T), cy: ax.Y(h(T)), r: 5, fill: PURPLE }, svg);
      var per = (h(T + 0.5) - h(T - 0.5));
      out.innerHTML = 'With a 0.2 cm³ bulb of <strong>' + LQ[liq][0] + '</strong>, the column moves <strong>' + sg(per, 2) + ' mm per °C</strong> here. ' + (liq === 2 ? 'Water is useless as a thermometer near 4 °C: it is densest there, so its column falls and then rises, and two temperatures give the same reading.' : liq === 1 ? 'Alcohol expands about six times more than mercury and freezes only at −114 °C, so it suits cold climates.' : 'Mercury expands evenly, does not wet glass and stays liquid from −39 °C to 357 °C.') + ' A narrower bore makes a more sensitive thermometer.' +
        NOTE + 'Volume expansion coefficients near room temperature: mercury 1.8 × 10⁻⁴ K⁻¹, ethanol 1.1 × 10⁻³ K⁻¹; water from a standard density formula. Glass expansion is ignored.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the range of temperatures
     ----------------------------------------------------------------------- */
  FIG['fig-hc1-range'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var IT = [[3.8e-11, 'Coldest atoms in a lab (2021)'], [1.7e-7, 'First Bose–Einstein condensate (1995)'], [2.725, 'Cosmic microwave background'], [4.2, 'Liquid helium boils'], [77, 'Liquid nitrogen boils'], [184, 'Coldest air measured on Earth (Vostok, 1983)'], [195, 'Dry ice'], [273.15, 'Water freezes'], [310, 'Human body'], [373.15, 'Water boils'], [1400, 'Lava'], [2800, 'Tungsten lamp filament'], [5772, 'Surface of the Sun'], [3e4, 'Lightning channel'], [1.57e7, 'Centre of the Sun'], [1.5e8, 'Fusion plasma in a tokamak'], [5e12, 'Heavy-ion collisions at the LHC']];
    var lt = Math.log10(300);
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'hc1-rg-t', label: 'Temperature (logarithmic)', min: -11, max: 13, step: 0.01, value: lt, unit: '', onChange: function (v) { lt = v; draw(); } });
    var out = readout(container);
    function fmt(T) { if (T >= 100 && T < 1e5) return Math.round(T).toLocaleString('en-GB') + ' K'; if (T >= 0.01 && T < 100) return sg(T, 3) + ' K'; var e = Math.floor(Math.log10(T)), m = T / Math.pow(10, e); return sg(m, 2) + ' × 10' + supN(e) + ' K'; }
    function draw() {
      var T = Math.pow(10, lt); setVal(container, 'hc1-rg-t', fmt(T));
      var c = C(), A = newSVG(svgWrap, container, 480, 'A logarithmic scale of temperatures from the coldest laboratory atoms to particle collisions'), svg = A.svg, fs = A.fs, W = A.W, narrow = W < 560;
      var best = IT.reduce(function (a, b) { return Math.abs(Math.log10(b[0]) - lt) < Math.abs(Math.log10(a[0]) - lt) ? b : a; });
      var x = narrow ? 60 : W / 2 - 160, t0 = 20, t1 = 460, Y = function (l) { return t1 - (t1 - t0) * (l + 11) / 24; };
      var d = el('defs', {}, svg), g = el('linearGradient', { id: 'hc1g', x1: 0, y1: 1, x2: 0, y2: 0 }, d); el('stop', { offset: '0', 'stop-color': BLUE }, g); el('stop', { offset: '1', 'stop-color': RED }, g);
      el('rect', { x: x - 5, y: t0, width: 10, height: t1 - t0, rx: 5, fill: 'url(#hc1g)' }, svg);
      for (var e = -10; e <= 12; e += 2) txt(svg, x - 12, Y(e) + 4, '10' + supN(e) + ' K', { size: fs(9), fill: c.muted, anchor: 'end' });
      var ys = IT.map(function (it) { return Y(Math.log10(it[0])); }), ly = spreadLabels(ys, narrow ? 13 : 15, t0, t1), lx = x + (narrow ? 40 : 70);
      IT.forEach(function (it, i) { var sel = it === best; el('path', { d: 'M' + (x + 6) + ' ' + ys[i] + ' L' + (x + 14) + ' ' + ys[i] + ' L' + (lx - 6) + ' ' + ly[i] + ' L' + (lx - 2) + ' ' + ly[i], fill: 'none', stroke: sel ? PURPLE : c.faint }, svg); txt(svg, lx, ly[i] + 4, it[1], { size: fs(narrow ? 8.5 : 10), fill: sel ? PURPLE : c.ink2, anchor: 'start', weight: sel ? 700 : 400 }); });
      el('path', { d: 'M' + (x - 8) + ' ' + Y(lt) + ' l -10 -6 l 0 12 z', fill: PURPLE }, svg);
      out.innerHTML = '<strong>' + fmt(T) + '</strong>. Nearest landmark: <strong>' + best[1] + '</strong> (' + fmt(best[0]) + '). The scale spans about 23 powers of ten; everyday life fits in a narrow band around 300 K.' +
        NOTE + 'Approximate values. On a logarithmic scale each step is a factor of ten, so “twice as cold” near absolute zero is as big a challenge as “twice as hot” in a star.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-hc1'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Galileo’s thermoscope could…', options: ['Show warmer and colder, but not measure a number', 'Measure in kelvin', 'Work in a vacuum', 'Measure only body temperature'], answer: 0, explanation: 'It had no scale and responded to air pressure too.' },
      { question: 'Two objects are in thermal equilibrium when…', options: ['They have the same temperature', 'They have the same heat content', 'They are the same size', 'They are made of the same material'], answer: 0, explanation: 'No net heat then flows between them.' },
      { question: 'The zeroth law says that if A and B are each in equilibrium with C…', options: ['A and B are in equilibrium with each other', 'A is hotter than B', 'C must be a thermometer', 'Heat flows from A to B'], answer: 0, explanation: 'It justifies using thermometers.' },
      { question: 'A good thermometer should have…', options: ['A small heat capacity', 'A large heat capacity', 'No liquid', 'A wide bore'], answer: 0, explanation: 'So it does not change what it measures.' },
      { question: '25 °C in kelvin is…', options: ['25 K', '248.15 K', '298.15 K', '77 K'], answer: 2, explanation: 'Add 273.15.' },
      { question: 'At what temperature do the Celsius and Fahrenheit scales agree?', options: ['0', '−40', '100', '32'], answer: 1, explanation: '1.8 × (−40) + 32 = −40.' },
      { question: 'Water is a poor thermometer liquid near 4 °C because…', options: ['It is densest there, so it does not expand evenly', 'It boils', 'It is too heavy', 'It is coloured'], answer: 0, explanation: 'Its volume has a minimum near 4 °C.' },
      { question: 'A thermocouple produces…', options: ['A voltage from a temperature difference', 'Light', 'Pressure', 'Sound'], answer: 0, explanation: 'The Seebeck effect.' },
      { question: 'Since 2019 the kelvin is defined by fixing…', options: ['The Boltzmann constant', 'The boiling point of water', 'The mass of a platinum bar', 'The speed of sound'], answer: 0, explanation: 'k = 1.380649 × 10⁻²³ J/K exactly.' },
      { question: 'Temperature measures…', options: ['The average energy of random molecular motion', 'The total heat in an object', 'The size of an object', 'Pressure only'], answer: 0, explanation: 'Heat content also depends on how much stuff there is.' }
    ]);
  };
})();
