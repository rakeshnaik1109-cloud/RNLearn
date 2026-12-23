/* ==========================================================================
   RNLearn — Electricity and Magnetism | Capacitors and Stored Energy, Part 3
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
  var SER_PART = 3;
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
    { name: 'Bottled electricity', color: '#b45309' },
    { name: 'Understanding', color: '#2563eb' },
    { name: 'Modern capacitors', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1745–46', icon: '🫙', era: 0, sec: 3, title: 'The Leyden jar', text: 'Ewald von Kleist in Pomerania, and independently Pieter van Musschenbroek in Leiden, store electricity in a water-filled glass jar and receive a violent shock.' },
    { year: '1746', icon: '🧑‍🤝‍🧑', era: 0, sec: 3, title: 'A chain of monks', text: 'Jean-Antoine Nollet discharges a Leyden jar through a long line of people holding hands, who all jump at once.' },
    { year: '1749', icon: '🔋', era: 0, sec: 4, title: 'Franklin’s battery', text: 'Benjamin Franklin shows that the charge resides in the glass, and links jars together into what he calls a “battery”.' },
    { year: '1837', icon: '🧪', era: 1, sec: 5, title: 'Dielectrics', text: 'Michael Faraday finds that filling the space between conductors with an insulator increases the charge stored, and calls this specific inductive capacity.' },
    { year: '1957', icon: '🧽', era: 2, sec: 8, title: 'The supercapacitor', text: 'H. Becker at General Electric patents a capacitor using porous carbon electrodes, the forerunner of supercapacitors.' },
    { year: '1968', icon: '💾', era: 2, sec: 8, title: 'DRAM', text: 'Robert Dennard patents the one-transistor dynamic memory cell, storing each bit as charge on a tiny capacitor.' }
  ];
  FIG['fig-em3-timeline'] = function (figEl) {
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

  var EM3D = [['Vacuum', 1], ['Air', 1.0006], ['PTFE', 2.1], ['Paper', 3.5], ['Glass', 6], ['Water', 80], ['Barium titanate', 1500]];

  /* -----------------------------------------------------------------------
     Figure: the parallel-plate capacitor
     ----------------------------------------------------------------------- */
  FIG['fig-em3-plate'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var A = 100, d = 1, V = 9, k = 1;
    var svgWrap = div('', container);
    var act = buttons(container, EM3D.slice(1, 6).map(function (q) { return q[0]; }), function (i) { k = i + 1; act(i); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'em3-pl-a', label: 'Plate area', min: 10, max: 400, step: 10, value: A, unit: ' cm²', onChange: function (x) { A = x; draw(); } });
    FIG.slider(ctr, { id: 'em3-pl-d', label: 'Gap', min: 0.1, max: 5, step: 0.1, value: d, unit: ' mm', onChange: function (x) { d = x; draw(); } });
    FIG.slider(ctr, { id: 'em3-pl-v', label: 'Battery voltage', min: 1, max: 100, step: 1, value: V, unit: ' V', onChange: function (x) { V = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'em3-pl-a', A + ' cm²'); setVal(container, 'em3-pl-d', d.toFixed(1) + ' mm'); setVal(container, 'em3-pl-v', V + ' V');
      var er = EM3D[k][1], Cc = er * EPS0 * A * 1e-4 / (d * 1e-3), Q = Cc * V, E = V / (d * 1e-3), U = 0.5 * Cc * V * V;
      var c = C(), S = newSVG(svgWrap, container, 220, 'Two parallel metal plates connected to a battery, with charges on the plates and field lines between them'), svg = S.svg, fs = S.fs, W = S.W;
      var cx = W * 0.42, pw = Math.min(W * 0.55, 50 + Math.sqrt(A) * 22), gap = 10 + d * 22, top = 110 - gap / 2, bot = 110 + gap / 2;
      el('rect', { x: cx - pw / 2, y: top, width: pw, height: gap, fill: k > 1 ? TEAL : 'none', 'fill-opacity': k > 1 ? Math.min(0.5, 0.1 + 0.08 * Math.log10(er) * 3) : 0 }, svg);
      el('rect', { x: cx - pw / 2, y: top - 6, width: pw, height: 6, fill: RED }, svg); el('rect', { x: cx - pw / 2, y: bot, width: pw, height: 6, fill: BLUE }, svg);
      var nq = Math.max(2, Math.min(16, Math.round(2 + 3 * Math.log10(1 + Q * 1e10))));
      for (var i = 0; i < nq; i++) { var x = cx - pw / 2 + pw * (i + 0.5) / nq; txt(svg, x, top - 9, '+', { size: fs(10), fill: RED, weight: 700 }); txt(svg, x, bot + 18, '−', { size: fs(10), fill: BLUE, weight: 700 }); }
      for (var j = 0; j < 6; j++) { var xx = cx - pw / 2 + pw * (j + 0.5) / 6; arrow(svg, xx, top + 2, xx, bot - 2, AMBER, 1.4, 5); }
      var bx = cx + pw / 2 + 40;
      el('path', { d: 'M' + (cx + pw / 2) + ' ' + (top - 3) + ' L' + bx + ' ' + (top - 3) + ' L' + bx + ' ' + 95, fill: 'none', stroke: c.ink2, 'stroke-width': 2 }, svg);
      el('path', { d: 'M' + (cx + pw / 2) + ' ' + (bot + 3) + ' L' + bx + ' ' + (bot + 3) + ' L' + bx + ' ' + 125, fill: 'none', stroke: c.ink2, 'stroke-width': 2 }, svg);
      el('line', { x1: bx - 14, y1: 95, x2: bx + 14, y2: 95, stroke: c.ink, 'stroke-width': 3 }, svg); el('line', { x1: bx - 8, y1: 105, x2: bx + 8, y2: 105, stroke: c.ink, 'stroke-width': 3 }, svg); el('line', { x1: bx - 14, y1: 115, x2: bx + 14, y2: 115, stroke: c.ink, 'stroke-width': 3 }, svg); el('line', { x1: bx - 8, y1: 125, x2: bx + 8, y2: 125, stroke: c.ink, 'stroke-width': 3 }, svg);
      txt(svg, bx + 18, 114, V + ' V', { size: fs(10), fill: c.ink2, anchor: 'start', weight: 600 });
      if (k > 1) txt(svg, cx, 110 + 4, EM3D[k][0], { size: fs(9), fill: c.ink, weight: 600 });
      out.innerHTML = 'Capacitance C = ε<sub>r</sub>ε₀A/d = <strong>' + eng(Cc, 'F') + '</strong>. Connected to ' + V + ' V, each plate holds a charge of ' + eng(Q, 'C') + ' (equal and opposite), the field between them is ' + eng(E, 'V/m') + (E > 3e6 && k === 1 ? ', strong enough to make air spark across' : '') + ', and the stored energy is ½CV² = <strong>' + eng(U, 'J') + '</strong>. Bigger plates and a smaller gap hold more charge for the same voltage. Filling the gap with ' + EM3D[k][0].toLowerCase() + ' multiplies the capacitance by its relative permittivity, ' + er + '.' +
        NOTE + 'Ideal parallel plates, ignoring edge effects; permittivities are typical values.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: how a dielectric works
     ----------------------------------------------------------------------- */
  FIG['fig-em3-diel'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var k = 3, r0 = rng(5), ang = [];
    for (var i = 0; i < 40; i++) ang.push(r0() * 2 * Math.PI);
    var svgWrap = div('', container);
    var act = buttons(container, EM3D.map(function (q) { return q[0]; }), function (i) { k = i; act(i); draw(); });
    var out = readout(container);
    function draw() {
      var er = EM3D[k][1], align = 1 - 1 / er, c = C(), S = newSVG(svgWrap, container, 230, 'Molecules between charged plates, drawn as small dipoles that turn to line up with the field, with induced surface charges that weaken the field inside'), svg = S.svg, fs = S.fs, W = S.W;
      var L = 40, R = W - 40, top = 40, bot = 190;
      el('rect', { x: L, y: top - 8, width: R - L, height: 8, fill: RED }, svg); el('rect', { x: L, y: bot, width: R - L, height: 8, fill: BLUE }, svg);
      txt(svg, L - 6, top, '+', { size: fs(14), fill: RED, anchor: 'end', weight: 700 }); txt(svg, L - 6, bot + 10, '−', { size: fs(14), fill: BLUE, anchor: 'end', weight: 700 });
      if (k > 0) {
        var cols = Math.max(5, Math.floor((R - L) / 70)), rows = 4;
        for (var j = 0; j < rows * cols; j++) {
          var x = L + (R - L) * ((j % cols) + 0.5) / cols, y = top + (bot - top) * (Math.floor(j / cols) + 0.5) / rows, a0 = ang[j % 40], a = a0 + (Math.PI / 2 - a0) * Math.min(1, align * 1.05), dx = Math.cos(a) * 12, dy = Math.sin(a) * 12;
          el('ellipse', { cx: x, cy: y, rx: 16, ry: 7, transform: 'rotate(' + (a * 180 / Math.PI) + ' ' + x + ' ' + y + ')', fill: TEAL, 'fill-opacity': 0.15, stroke: TEAL }, svg);
          txt(svg, x - dx, y - dy + 4, '−', { size: fs(10), fill: BLUE, weight: 700 }); txt(svg, x + dx, y + dy + 4, '+', { size: fs(10), fill: RED, weight: 700 });
        }
        if (align > 0.2) { for (var m = 0; m < 8; m++) { var xm = L + (R - L) * (m + 0.5) / 8; txt(svg, xm, top + 12, '−', { size: fs(9), fill: BLUE }); txt(svg, xm, bot - 4, '+', { size: fs(9), fill: RED }); } }
      }
      var fl = 26 / Math.sqrt(er);
      for (var n = 0; n < 3; n++) { var xa = L + 10 + n * 4; arrow(svg, R + 18, 115 - Math.max(6, fl * 2), R + 18, 115 + Math.max(6, fl * 2), AMBER, 2.4, 6); }
      txt(svg, R + 18, 70, 'E', { size: fs(11), fill: AMBER, weight: 700 });
      out.innerHTML = '<strong>' + EM3D[k][0] + '</strong> (relative permittivity ' + er + '). ' + (k === 0 ? 'With nothing between the plates, the full field of the plate charges acts across the gap.' : 'The field pulls each molecule’s electrons slightly one way and its nuclei the other, and polar molecules such as water also turn to line up. The result is a layer of negative charge next to the positive plate and positive charge next to the negative plate, which partly cancels the field inside: it is reduced to <strong>' + (100 / er < 1 ? (100 / er).toFixed(2) : (100 / er).toFixed(0)) + '%</strong>. For the same voltage, the plates can therefore hold ' + er + ' times as much charge.') + ' Faraday discovered this effect in 1837. Water’s value is huge because its molecules are strongly polar, but it conducts too well for most capacitors; ceramics such as barium titanate give tiny capacitors large values.' +
        NOTE + 'Schematic: the fraction of alignment is drawn as 1 − 1/ε<sub>r</sub>; permittivities are typical values at low frequency.</span>';
    }
    act(3); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: charging and discharging through a resistor
     ----------------------------------------------------------------------- */
  FIG['fig-em3-rc'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lr = 4, lc = -4, mode = 0, V0 = 9;
    var svgWrap = div('', container);
    var act = buttons(container, ['Charging', 'Discharging'], function (i) { mode = i; act(i); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'em3-rc-r', label: 'Resistance', min: 2, max: 7, step: 0.1, value: lr, unit: '', onChange: function (x) { lr = x; draw(); } });
    FIG.slider(ctr, { id: 'em3-rc-c', label: 'Capacitance', min: -9, max: -2, step: 0.1, value: lc, unit: '', onChange: function (x) { lc = x; draw(); } });
    var out = readout(container);
    function draw() {
      var R = Math.pow(10, lr), Cc = Math.pow(10, lc), tau = R * Cc;
      setVal(container, 'em3-rc-r', eng(R, 'Ω', 2)); setVal(container, 'em3-rc-c', eng(Cc, 'F', 2));
      var c = C(), S = newSVG(svgWrap, container, 250, 'Voltage across a capacitor and current against time while charging or discharging through a resistor, with time measured in time constants'), svg = S.svg, fs = S.fs, W = S.W;
      var o = { L: 50, R: W - 14, T: 14, B: 206, x0: 0, x1: 5, y0: 0, y1: 1.08, xl: 'time (in units of RC = ' + eng(tau, 's', 2) + ')', yl: 'fraction of maximum', xt: [[0, '0'], [1, 'RC'], [2, '2RC'], [3, '3RC'], [4, '4RC'], [5, '5RC']], yt: [[0, '0'], [0.37, '37%'], [0.63, '63%'], [1, '100%']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o);
      [0.37, 0.63].forEach(function (v) { el('line', { x1: o.L, y1: ax.Y(v), x2: ax.X(1), y2: ax.Y(v), stroke: c.faint, 'stroke-dasharray': '3 3' }, svg); }); el('line', { x1: ax.X(1), y1: o.B, x2: ax.X(1), y2: o.T, stroke: c.faint, 'stroke-dasharray': '3 3' }, svg);
      fplot(svg, ax, o, function (t) { return mode === 0 ? 1 - Math.exp(-t) : Math.exp(-t); }, { stroke: BLUE, 'stroke-width': 2.6 }, 200);
      fplot(svg, ax, o, function (t) { return Math.exp(-t); }, { stroke: RED, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, 200);
      legend(svg, [[BLUE, 'capacitor voltage']], o.R - 150, o.T + 40, fs, c); legend(svg, [[RED, 'current', '6 4']], o.R - 150, o.T + 56, fs, c);
      out.innerHTML = (mode === 0 ? 'Connected to a ' + V0 + ' V battery through a resistor, the capacitor charges quickly at first, then ever more slowly: its voltage reaches 63% of the battery voltage after one <strong>time constant</strong>, RC = <strong>' + eng(tau, 's', 2) + '</strong>, and over 99% after 5RC. The current starts at V/R = ' + eng(V0 / R, 'A', 2) + ' and dies away as the capacitor’s voltage opposes the battery.' : 'Shorted through the resistor, the capacitor discharges: its voltage and current both fall to 37% after one time constant, RC = <strong>' + eng(tau, 's', 2) + '</strong>, and to under 1% after 5RC.') + ' The same exponential curve times camera flashes, filters audio signals, and sets the pace of a heartbeat pacemaker’s pulses; in a nerve cell, the membrane acts as a capacitor (Part 10).' +
        NOTE + 'Ideal resistor and capacitor: V(t) = V₀(1 − e<sup>−t/RC</sup>) when charging.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: storing energy (Ragone chart)
     ----------------------------------------------------------------------- */
  FIG['fig-em3-ragone'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var T = [['Ordinary capacitors', -2, -0.7, 4, 6.5, BLUE, 'Release their energy in microseconds to milliseconds, at enormous power, but store very little per kilogram: ideal for flashes, smoothing power supplies and pulsed lasers.'], ['Supercapacitors', 0, 1.1, 3, 5, PURPLE, 'Store charge in a double layer of ions on porous carbon with a huge surface area, giving thousands of times more capacitance than ordinary capacitors. They charge in seconds and survive hundreds of thousands of cycles: used in buses that recharge at stops, regenerative braking and backup power.'], ['Lithium-ion batteries', 1.9, 2.45, 2, 3.5, GREEN, 'Store energy chemically, in lithium ions moving between electrodes. Much more energy per kilogram than any capacitor, but they take longer to charge and wear out over thousands of cycles.'], ['Fuel cells', 2.3, 3, 0, 2.5, AMBER, 'Very high energy (the fuel tank can be large) but relatively low power per kilogram.']], k = 1;
    var svgWrap = div('', container);
    var act = buttons(container, T.map(function (q) { return q[0]; }), function (i) { k = i; act(i); draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), S = newSVG(svgWrap, container, 270, 'Chart of power per kilogram against energy per kilogram on logarithmic axes, with regions for capacitors, supercapacitors, batteries and fuel cells'), svg = S.svg, fs = S.fs, W = S.W;
      var o = { L: 58, R: W - 14, T: 14, B: 226, x0: -2.5, x1: 3.5, y0: -0.5, y1: 7, xl: 'energy per kilogram (Wh/kg)', yl: 'power per kilogram (W/kg)', xt: [[-2, '0.01'], [0, '1'], [2, '100'], [3, '1000']], yt: [[0, '1'], [2, '100'], [4, '10⁴'], [6, '10⁶']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 58; o.R = o.L + pw - 72; }
      var ax = plotAxes(svg, c, fs, o);
      T.forEach(function (t, i) {
        var x0 = ax.X(t[1]), x1 = ax.X(t[2]), y0 = ax.Y(t[4]), y1 = ax.Y(t[3]);
        el('ellipse', { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, rx: Math.abs(x1 - x0) / 2 + 6, ry: Math.abs(y1 - y0) / 2 + 4, fill: t[5], 'fill-opacity': i === k ? 0.45 : 0.15, stroke: t[5], 'stroke-width': i === k ? 2.5 : 1 }, svg);
        txt(svg, (x0 + x1) / 2, (y0 + y1) / 2 + 4, t[0].split(' ')[0], { size: fs(9), fill: c.ink, weight: i === k ? 700 : 400 });
      });
      out.innerHTML = '<strong>' + T[k][0] + ':</strong> ' + T[k][6] + ' The diagonal trade-off between storing a lot of energy and delivering it fast is shown in a <strong>Ragone chart</strong>, named after David Ragone, who used it in 1968 to compare batteries for electric vehicles.' +
        NOTE + 'Rough typical ranges for whole devices; individual products vary widely.</span>';
    }
    act(1); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-em3'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Capacitance is…', options: ['Charge stored per volt', 'Voltage per charge', 'Current per second', 'Energy per charge'], answer: 0, explanation: 'C = Q/V, in farads.' },
      { question: 'The first capacitor was…', options: ['The Leyden jar', 'The voltaic pile', 'The dynamo', 'The vacuum tube'], answer: 0, explanation: '1745–46.' },
      { question: 'Halving the gap between plates makes the capacitance…', options: ['Double', 'Halve', 'Unchanged', 'Four times'], answer: 0, explanation: 'C ∝ A/d.' },
      { question: 'A dielectric increases capacitance because…', options: ['Its polarisation partly cancels the field', 'It conducts', 'It is magnetic', 'It is heavy'], answer: 0, explanation: 'More charge for the same voltage.' },
      { question: 'The energy stored in a capacitor is…', options: ['½CV²', 'CV', 'V/C', 'C²V'], answer: 0, explanation: 'Stored in the field.' },
      { question: 'After one time constant, a charging capacitor reaches…', options: ['63% of full voltage', '100%', '37%', '50%'], answer: 0, explanation: '1 − 1/e.' },
      { question: 'The time constant of an RC circuit is…', options: ['R × C', 'R/C', 'C/R', 'R + C'], answer: 0, explanation: 'Seconds.' },
      { question: 'Supercapacitors store charge in…', options: ['Ion double layers on porous carbon', 'Chemical reactions only', 'Magnets', 'Springs'], answer: 0, explanation: 'Huge surface area.' },
      { question: 'Compared with batteries, capacitors…', options: ['Deliver energy faster but store less', 'Store more energy per kg', 'Never discharge', 'Are always larger'], answer: 0, explanation: 'Ragone chart.' },
      { question: 'DRAM stores each bit as…', options: ['Charge on a tiny capacitor', 'A magnet', 'A hole in paper', 'Light'], answer: 0, explanation: 'Dennard, 1968.' }
    ]);
  };
})();
