/* ==========================================================================
   RNLearn — Electricity and Magnetism | Electromagnetic Waves from Maxwell, Part 9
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

  /* Electricity and Magnetism shared helpers */
  function sg(x, d) { return num(x, d === undefined ? 2 : d); }
  function supN(n) { return String(n).split('').map(function (d) { return d === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]; }).join(''); }
  function sci(x, d) { if (x === 0) return '0'; var e = Math.floor(Math.log10(Math.abs(x))), m = x / Math.pow(10, e); if (Math.abs(m) >= 9.995) { m /= 10; e++; } return (e >= -2 && e <= 3) ? num(x, d === undefined ? 3 : d) : m.toFixed(d === undefined ? 2 : d) + ' × 10' + supN(e); }
  function eng(x, unit, d) { var p = [[1e18, 'E'], [1e15, 'P'], [1e12, 'T'], [1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [1e-12, 'p']], a = Math.abs(x); for (var i = 0; i < p.length; i++) if (a >= p[i][0] * 0.9995 || i === p.length - 1) return String(parseFloat((x / p[i][0]).toPrecision(d || 3))) + ' ' + p[i][1] + unit; }
  function p3(x, d) { return String(parseFloat(x.toPrecision(d || 3))); }
  var K_E = 8.988e9, EPS0 = 8.854e-12, MU0 = 1.2566e-6, QE = 1.602e-19;

  /* Series map */
  var SER_PART = 9;
  var SER_SLUGS = ['static-electricity-and-charge', 'electric-fields-and-potential', 'capacitors-and-stored-energy', 'current-resistance-and-circuits', 'magnets-and-magnetic-fields', 'currents-make-magnetism', 'electromagnetic-induction', 'ac-power-and-the-grid', 'electromagnetic-waves-from-maxwell', 'electricity-in-nature-and-the-body'];
  var SER_PARTS = [
    ['Static Electricity and Charge', 'Rubbed amber, two kinds of charge, conductors and insulators, Coulomb’s law and the quantum of charge.'],
    ['Electric Fields and Potential', 'Field lines, Gauss’s law, voltage, equipotentials and the shielding of a Faraday cage.'],
    ['Capacitors and Stored Energy', 'The Leyden jar, parallel plates, dielectrics, RC charging and energy storage.'],
    ['Current, Resistance and Circuits', 'Batteries, Ohm’s law, series and parallel, Kirchhoff’s rules and power.'],
    ['Magnets and Magnetic Fields', 'Lodestones, compasses, field lines, Earth’s field and magnetic materials.'],
    ['Currents Make Magnetism', 'Ørsted, Ampère, forces on wires, electromagnets, motors and charged particles in fields.'],
    ['Electromagnetic Induction', 'Faraday’s discovery, Lenz’s law, generators, transformers and eddy currents.'],
    ['AC Power and the Grid', 'Alternating current, the war of the currents, transmission, three phases and grid frequency.'],
    ['Electromagnetic Waves', 'Displacement current, Maxwell’s equations, the speed of light, Hertz’s waves and antennas.'],
    ['Electricity in Nature and the Body', 'Lightning, the global circuit, nerves and the heart, electric fish and Earth’s dynamo.']
  ];
  var SER_SHORT = ['Charge', 'Fields', 'Capacitors', 'Circuits', 'Magnets', 'Electromagnets', 'Induction', 'Grid', 'Waves', 'Nature'];
  var SER_GROUPS = [[0, '#2563eb', 'Blue: electricity (Parts 1–4).'], [4, '#dc2626', 'Red: magnetism and induction (5–7).'], [7, '#7c3aed', 'Purple: power, waves and nature (8–10).']];
  FIG['fig-em-map'] = function (figEl) {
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
    { name: 'Clues', color: '#0e7490' },
    { name: 'Maxwell', color: '#7c3aed' },
    { name: 'Waves found and used', color: '#dc2626' }
  ];
  var EVENTS = [
    { year: '1846', icon: '💭', era: 0, sec: 3, title: 'Thoughts on ray-vibrations', text: 'Faraday speculates in a lecture that light might be a vibration of lines of force.' },
    { year: '1856', icon: '🔢', era: 0, sec: 5, title: 'A ratio of units', text: 'Wilhelm Weber and Rudolf Kohlrausch measure the ratio of electric units and find a speed close to that of light.' },
    { year: '1862', icon: '🌀', era: 1, sec: 3, title: 'Displacement current', text: 'James Clerk Maxwell adds the displacement current to Ampère’s law and concludes that light is an electromagnetic wave.' },
    { year: '1865', icon: '📜', era: 1, sec: 4, title: 'A dynamical theory', text: 'Maxwell publishes the full set of equations of the electromagnetic field.' },
    { year: '1884', icon: '➡️', era: 1, sec: 6, title: 'Energy flow', text: 'John Henry Poynting shows how electromagnetic fields carry energy through space.' },
    { year: '1887–88', icon: '📡', era: 2, sec: 6, title: 'Hertz’s waves', text: 'Heinrich Hertz generates and detects electromagnetic waves, and shows they reflect, refract and travel at the speed of light.' },
    { year: '1901', icon: '🌊', era: 2, sec: 8, title: 'Across the Atlantic', text: 'Guglielmo Marconi’s team reports receiving radio signals sent across the Atlantic.' }
  ];
  FIG['fig-em9-timeline'] = function (figEl) {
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
     Figure: an electromagnetic wave
     ----------------------------------------------------------------------- */
  FIG['fig-em9-wave'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var ncyc = 2, t = 0;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'em9-wa-n', label: 'Waves shown (frequency)', min: 1, max: 5, step: 0.5, value: ncyc, unit: '', onChange: function (x) { ncyc = x; draw(); } });
    FIG.slider(ctr, { id: 'em9-wa-t', label: 'Time', min: 0, max: 1, step: 0.02, value: t, unit: '', onChange: function (x) { t = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'em9-wa-n', ncyc.toFixed(1)); setVal(container, 'em9-wa-t', t.toFixed(2) + ' period');
      var c = C(), A = newSVG(svgWrap, container, 250, 'A travelling electromagnetic wave drawn in perspective, with the electric field oscillating vertically and the magnetic field oscillating horizontally, at right angles to each other and to the direction of travel'), svg = A.svg, fs = A.fs, W = A.W;
      var x0 = 30, x1 = W - 30, cy = 125, amp = 80, sk = 0.45;
      el('line', { x1: x0, y1: cy, x2: x1, y2: cy, stroke: c.ink2, 'stroke-width': 1.5 }, svg); arrow(svg, x1 - 30, cy, x1, cy, c.ink2, 1.5, 7); txt(svg, x1 - 4, cy + 18, 'travel', { size: fs(10), fill: c.ink2, anchor: 'end' });
      var dE = '', dB = '';
      for (var i = 0; i <= 300; i++) { var x = x0 + (x1 - x0 - 30) * i / 300, ph = 2 * Math.PI * (ncyc * i / 300 - t), e = Math.sin(ph); dE += (i ? ' L' : 'M') + x.toFixed(1) + ' ' + (cy - amp * e).toFixed(1); dB += (i ? ' L' : 'M') + (x - amp * sk * e * 0.8).toFixed(1) + ' ' + (cy + amp * sk * e * 0.8).toFixed(1); if (i % 10 === 0) { el('line', { x1: x, y1: cy, x2: x, y2: cy - amp * e, stroke: RED, 'stroke-opacity': 0.4 }, svg); el('line', { x1: x, y1: cy, x2: x - amp * sk * e * 0.8, y2: cy + amp * sk * e * 0.8, stroke: BLUE, 'stroke-opacity': 0.4 }, svg); } }
      el('path', { d: dE, fill: 'none', stroke: RED, 'stroke-width': 2.4 }, svg); el('path', { d: dB, fill: 'none', stroke: BLUE, 'stroke-width': 2.4 }, svg);
      legend(svg, [[RED, 'electric field E']], x0, 16, fs, c); legend(svg, [[BLUE, 'magnetic field B']], x0 + 140, 16, fs, c);
      out.innerHTML = 'In an electromagnetic wave, an oscillating electric field and an oscillating magnetic field travel together, at right angles to each other and to the direction of travel, and in step. Each regenerates the other: a changing magnetic field induces an electric field (Faraday), and a changing electric field induces a magnetic field (Maxwell’s displacement current). No medium is needed. In empty space all such waves travel at c = 299,792,458 m/s, and wavelength times frequency always equals c. Move the time slider to see the pattern travel.' +
        NOTE + 'Plane-polarised wave; field strengths drawn to arbitrary scale (in SI units, B = E/c).</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: light speed from electricity and magnetism
     ----------------------------------------------------------------------- */
  FIG['fig-em9-c'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var fe = 1, fm = 1;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'em9-c-e', label: 'Electric constant ε₀ (× actual)', min: 0.25, max: 4, step: 0.05, value: fe, unit: '', onChange: function (x) { fe = x; draw(); } });
    FIG.slider(ctr, { id: 'em9-c-m', label: 'Magnetic constant μ₀ (× actual)', min: 0.25, max: 4, step: 0.05, value: fm, unit: '', onChange: function (x) { fm = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'em9-c-e', '× ' + fe.toFixed(2)); setVal(container, 'em9-c-m', '× ' + fm.toFixed(2));
      var e = EPS0 * fe, m = MU0 * fm, cc = 1 / Math.sqrt(e * m), c0 = 1 / Math.sqrt(EPS0 * MU0);
      var c = C(), A = newSVG(svgWrap, container, 160, 'Bar comparing the speed of electromagnetic waves predicted from the chosen constants with the measured speed of light'), svg = A.svg, fs = A.fs, W = A.W;
      var L = 20, R = W - 20, X = function (v) { return L + (R - L) * v / (2.2 * c0); };
      el('rect', { x: L, y: 40, width: X(cc) - L, height: 30, fill: PURPLE, 'fill-opacity': 0.75, rx: 3 }, svg);
      el('line', { x1: X(c0), y1: 30, x2: X(c0), y2: 110, stroke: AMBER, 'stroke-width': 3, 'stroke-dasharray': '6 4' }, svg);
      txt(svg, X(c0), 126, 'measured speed of light', { size: fs(10), fill: AMBER, weight: 600 });
      txt(svg, L, 92, '1/√(ε₀μ₀) = ' + (cc / 1e8).toFixed(3) + ' × 10⁸ m/s', { size: fs(11), fill: PURPLE, anchor: 'start', weight: 700 });
      out.innerHTML = 'Maxwell’s equations contain only two constants measured with charges, currents and magnets on a laboratory bench: ε₀, which sets the strength of electric forces, and μ₀, which sets the strength of magnetic forces between currents. Together they predict a wave speed of 1/√(ε₀μ₀). With the real values this is <strong>' + (c0 / 1e8).toFixed(4) + ' × 10⁸ m/s</strong>, the measured speed of light. ' + (Math.abs(fe - 1) + Math.abs(fm - 1) > 0.01 ? 'With your changed constants it would be ' + (cc / c0).toFixed(2) + ' times the real value.' : 'Change the constants to see how the speed would differ.') + ' When Maxwell found this numerical agreement, he concluded that light is an electromagnetic wave.' +
        NOTE + 'ε₀ = 8.854 × 10⁻¹² F/m; μ₀ ≈ 4π × 10⁻⁷ H/m.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: radiation from an oscillating dipole
     ----------------------------------------------------------------------- */
  FIG['fig-em9-dipole'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var t = 0, lam = 60;
    var wrap = div('', container);
    var cv = document.createElement('canvas'); cv.style.width = '100%'; cv.style.display = 'block'; cv.style.borderRadius = '6px'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Map of the electric field radiated by a vertical oscillating antenna, strongest to the sides and zero along its axis'); wrap.appendChild(cv);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'em9-di-l', label: 'Wavelength', min: 30, max: 120, step: 5, value: lam, unit: ' px', onChange: function (x) { lam = x; draw(); } });
    FIG.slider(ctr, { id: 'em9-di-t', label: 'Time', min: 0, max: 1, step: 0.02, value: t, unit: '', onChange: function (x) { t = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'em9-di-l', lam + ' px'); setVal(container, 'em9-di-t', t.toFixed(2) + ' period');
      var W = wrap.clientWidth || container.clientWidth || 600, H = 280, dpr = window.devicePixelRatio || 1;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.height = H + 'px';
      var g = cv.getContext('2d'), img = g.createImageData(cv.width, cv.height), cx = cv.width / 2, cy = cv.height / 2, L = lam * dpr;
      for (var y = 0; y < cv.height; y += 2) for (var x = 0; x < cv.width; x += 2) {
        var dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy) + 1, s = Math.abs(dx) / r, v = s * Math.cos(2 * Math.PI * (r / L - t)) * Math.min(1, 3 * L / (r + L)), a = Math.min(1, Math.abs(v));
        var R = v > 0 ? 255 : Math.round(255 * (1 - a)), G = Math.round(255 * (1 - a)), B = v < 0 ? 255 : Math.round(255 * (1 - a));
        for (var j = 0; j < 2; j++) for (var i = 0; i < 2; i++) { var o = ((y + j) * cv.width + x + i) * 4; if (o < img.data.length) { img.data[o] = R; img.data[o + 1] = G; img.data[o + 2] = B; img.data[o + 3] = 255; } }
      }
      g.putImageData(img, 0, 0);
      g.fillStyle = '#111'; g.fillRect(cx - 3 * dpr, cy - 22 * dpr, 6 * dpr, 44 * dpr);
      out.innerHTML = 'Electric charges oscillating up and down an antenna (black, centre) radiate waves. Red and blue show the electric field pointing one way and the other, frozen at one instant; move the time slider to watch the crests travel outward. The radiation is strongest at right angles to the antenna and <strong>zero along its axis</strong>, and its strength falls off as 1/distance, so its energy spreads out as 1/distance². Only <em>accelerating</em> charges radiate: a steady current makes only a static field. Hertz used a spark across a gap between two metal rods to make charges oscillate in this way.' +
        NOTE + 'Far-field pattern of a short dipole (field ∝ sin θ / r), with the falloff softened near the centre for display.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the electromagnetic spectrum
     ----------------------------------------------------------------------- */
  FIG['fig-em9-spec'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lw = -6.3;
    var BANDS = [[3, 'Radio', '#7c3aed', 'Wavelengths from tens of centimetres to kilometres. Made by currents oscillating in antennas; used for broadcasting, mobile phones, Wi-Fi and radio astronomy.'], [-3, 'Microwave', '#2563eb', 'Millimetres to about 30 cm. Microwave ovens, radar, satellite links and the cosmic microwave background.'], [-6.15, 'Infrared', '#dc2626', 'From about 700 nm to 1 mm. Given off by warm objects, including us; remote controls, thermal cameras and optical fibres.'], [-6.4, 'Visible light', '#16a34a', 'About 400 to 700 nm: the narrow band our eyes evolved to see, near the peak of sunlight.'], [-8, 'Ultraviolet', '#7e22ce', 'About 10 to 400 nm. Causes sunburn, makes vitamin D, and drives fluorescence.'], [-11, 'X-rays', '#0e7490', 'About 0.01 to 10 nm. Penetrate soft tissue; used in medical imaging and crystallography.'], [-15, 'Gamma rays', '#b45309', 'Below about 0.01 nm. Emitted by atomic nuclei and in the most violent events in the universe.']];
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'em9-sp-l', label: 'Wavelength', min: -14, max: 3, step: 0.05, value: lw, unit: '', onChange: function (x) { lw = x; draw(); } });
    var out = readout(container);
    function band(l) { if (l > -0.52) return 0; if (l > -3) return 1; if (l > -6.155) return 2; if (l > -6.398) return 3; if (l > -8) return 4; if (l > -11) return 5; return 6; }
    function draw() {
      var lam = Math.pow(10, lw), f = 2.998e8 / lam, E = 6.626e-34 * f / 1.602e-19, b = band(lw);
      setVal(container, 'em9-sp-l', eng(lam, 'm', 3));
      var c = C(), A = newSVG(svgWrap, container, 150, 'The electromagnetic spectrum from radio waves to gamma rays on a logarithmic wavelength scale, with a marker at the chosen wavelength'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var L = 14, R = W - 14, X = function (l) { return L + (R - L) * (3 - l) / 17 };
      var edges = [3, -0.52, -3, -6.155, -6.398, -8, -11, -14];
      for (var i = 0; i < 7; i++) { el('rect', { x: X(edges[i]), y: 40, width: X(edges[i + 1]) - X(edges[i]), height: 40, fill: BANDS[i][2], 'fill-opacity': i === b ? 0.75 : 0.3 }, svg); var mid = (X(edges[i]) + X(edges[i + 1])) / 2; if (X(edges[i + 1]) - X(edges[i]) > (nar ? 40 : 55)) txt(svg, mid, 64, BANDS[i][1], { size: fs(nar ? 8 : 10), fill: c.ink, weight: 600 }); }
      [[3, '1 km'], [0, '1 m'], [-3, '1 mm'], [-6, '1 µm'], [-9, '1 nm'], [-12, '1 pm']].forEach(function (t) { el('line', { x1: X(t[0]), y1: 80, x2: X(t[0]), y2: 86, stroke: c.ink2 }, svg); txt(svg, X(t[0]), 100, t[1], { size: fs(9), fill: c.ink2 }); });
      el('line', { x1: X(lw), y1: 30, x2: X(lw), y2: 90, stroke: c.ink, 'stroke-width': 3 }, svg); el('circle', { cx: X(lw), cy: 30, r: 5, fill: c.ink }, svg);
      txt(svg, (L + R) / 2, 130, nar ? '← longer wavelength    higher energy →' : 'longer wavelength, lower frequency  ←    →  shorter wavelength, more energy per photon', { size: fs(9), fill: c.muted });
      out.innerHTML = 'Wavelength <strong>' + eng(lam, 'm', 3) + '</strong>, frequency ' + eng(f, 'Hz', 3) + ', photon energy ' + eng(E, 'eV', 3) + '. <strong>' + BANDS[b][1] + ':</strong> ' + BANDS[b][3] + ' All of these are the same kind of wave, predicted by Maxwell’s equations and travelling at the same speed; they differ only in wavelength, which spans more than 17 powers of ten.' +
        NOTE + 'Band boundaries are conventional and overlap.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-em9'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Maxwell’s key addition to Ampère’s law was…', options: ['The displacement current', 'The electron', 'Ohm’s law', 'The transformer'], answer: 0, explanation: 'A changing E field makes B.' },
      { question: 'Maxwell’s equations number…', options: ['Four (in modern form)', 'Two', 'Ten', 'One'], answer: 0, explanation: 'As written by Heaviside.' },
      { question: 'The speed of electromagnetic waves is…', options: ['1/√(ε₀μ₀)', 'ε₀μ₀', 'μ₀/ε₀', '√(ε₀/μ₀)'], answer: 0, explanation: 'Equals c.' },
      { question: 'In an EM wave, E and B are…', options: ['Perpendicular and in step', 'Parallel', 'Out of step by 90°', 'Unrelated'], answer: 0, explanation: 'Both ⟂ to travel.' },
      { question: 'Hertz first produced radio waves using…', options: ['A spark gap', 'A laser', 'A transistor', 'A magnet'], answer: 0, explanation: '1887–88.' },
      { question: 'Electromagnetic waves are radiated by…', options: ['Accelerating charges', 'Charges at rest', 'Steady currents', 'Neutrons only'], answer: 0, explanation: 'Oscillating charges.' },
      { question: 'An antenna radiates least…', options: ['Along its own axis', 'At right angles', 'Equally everywhere', 'Downwards only'], answer: 0, explanation: 'sin θ pattern.' },
      { question: 'The Poynting vector describes…', options: ['Energy flow in fields', 'Charge density', 'Resistance', 'Temperature'], answer: 0, explanation: '1884.' },
      { question: 'Visible light wavelengths are about…', options: ['400–700 nm', '1–10 m', '1–10 pm', '1 km'], answer: 0, explanation: 'Narrow band.' },
      { question: 'Radio and X-rays differ in…', options: ['Wavelength only', 'Speed in vacuum', 'Being electromagnetic', 'Charge'], answer: 0, explanation: 'Same kind of wave.' }
    ]);
  };
})();
