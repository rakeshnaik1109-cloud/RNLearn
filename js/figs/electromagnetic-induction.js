/* ==========================================================================
   RNLearn — Electricity and Magnetism | Electromagnetic Induction, Part 7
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
  var SER_PART = 7;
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
    { name: 'Discovery', color: '#dc2626' },
    { name: 'Laws and direction', color: '#7c3aed' },
    { name: 'Generators', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1831', icon: '💍', era: 0, sec: 3, title: 'Faraday’s ring', text: 'Michael Faraday winds two coils on an iron ring and sees a galvanometer kick when the current in one coil is switched on or off.' },
    { year: '1831', icon: '🧲', era: 0, sec: 4, title: 'Moving magnets', text: 'Faraday finds that pushing a magnet into a coil, or spinning a copper disc between magnet poles, also drives a current.' },
    { year: '1832', icon: '⚡', era: 0, sec: 7, title: 'Self-induction', text: 'Joseph Henry reports sparks when a circuit with a long coil is broken: a coil opposes changes in its own current.' },
    { year: '1832', icon: '🔄', era: 2, sec: 6, title: 'Pixii’s machine', text: 'Hippolyte Pixii in Paris demonstrates a hand-cranked generator, spinning a magnet in front of coils.' },
    { year: '1834', icon: '↩️', era: 1, sec: 5, title: 'Lenz’s law', text: 'Emil Lenz states that an induced current always flows so as to oppose the change that produced it.' },
    { year: '1855', icon: '🌀', era: 1, sec: 5, title: 'Eddy currents', text: 'Léon Foucault shows that a copper disc spinning between magnet poles heats up and resists turning.' },
    { year: '1866–67', icon: '🏭', era: 2, sec: 6, title: 'The self-excited dynamo', text: 'Werner Siemens and others build generators whose electromagnets are powered by their own output, opening the way to large-scale electricity.' }
  ];
  FIG['fig-em7-timeline'] = function (figEl) {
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
     Figure: a magnet through a coil
     ----------------------------------------------------------------------- */
  FIG['fig-em7-coil'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var v = 1, N = 100, pol = 1;
    var svgWrap = div('', container);
    var act = buttons(container, ['North end first', 'South end first'], function (i) { pol = i ? -1 : 1; act(i); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'em7-co-v', label: 'Speed of the magnet', min: 0.2, max: 3, step: 0.1, value: v, unit: ' m/s', onChange: function (x) { v = x; draw(); } });
    FIG.slider(ctr, { id: 'em7-co-n', label: 'Turns on the coil', min: 10, max: 500, step: 10, value: N, unit: '', onChange: function (x) { N = x; draw(); } });
    var out = readout(container);
    function flux(z) { var a = 0.02; return pol * 2e-6 * Math.pow(a * a / (a * a + z * z), 1.5); }
    function emf(t) { var z = v * t, h = 1e-5; return -N * (flux(z + h) - flux(z - h)) / (2 * h) * v; }
    function draw() {
      setVal(container, 'em7-co-v', v.toFixed(1) + ' m/s'); setVal(container, 'em7-co-n', N);
      var c = C(), A = newSVG(svgWrap, container, 250, 'A bar magnet passing through a coil connected to a meter, and a graph of induced voltage against time showing a positive then a negative pulse'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var cx = nar ? W / 2 : W * 0.22, cy = nar ? 50 : 110;
      for (var i = 0; i < 6; i++) el('ellipse', { cx: cx - 20 + i * 8, cy: cy, rx: 6, ry: 28, fill: 'none', stroke: AMBER, 'stroke-width': 2.5 }, svg);
      el('rect', { x: cx - 110, y: cy - 10, width: 30, height: 20, fill: RED }, svg); el('rect', { x: cx - 140, y: cy - 10, width: 30, height: 20, fill: BLUE }, svg);
      if (pol < 0) { el('rect', { x: cx - 110, y: cy - 10, width: 30, height: 20, fill: BLUE }, svg); el('rect', { x: cx - 140, y: cy - 10, width: 30, height: 20, fill: RED }, svg); }
      txt(svg, cx - 95, cy + 4, pol > 0 ? 'N' : 'S', { size: fs(10), fill: '#fff', weight: 700 }); txt(svg, cx - 125, cy + 4, pol > 0 ? 'S' : 'N', { size: fs(10), fill: '#fff', weight: 700 });
      arrow(svg, cx - 140, cy - 20, cx - 80, cy - 20, c.ink2, 1.8, 6);
      var T = 0.15 / Math.max(v, 0.2), em = [], mx = 0;
      for (var k = 0; k <= 600; k++) { var t = -0.06 + 0.12 * k / 600, e = emf(t); em.push([t, e]); mx = Math.max(mx, Math.abs(e)); }
      var o = nar ? { L: 54, R: W - 14, T: 100, B: 220 } : { L: W * 0.45, R: W - 14, T: 20, B: 210 };
      if (!nar && W > 900) o.R = o.L + 460;
      var ymax = 40;
      o.x0 = -0.06; o.x1 = 0.06; o.y0 = -ymax; o.y1 = ymax; o.xl = 'time (s)'; o.yl = 'voltage (mV)'; o.xt = [[-0.05, '−0.05'], [0, '0'], [0.05, '0.05']]; o.yt = [[-ymax, '−' + ymax], [0, '0'], [ymax, String(ymax)]];
      var ax = plotAxes(svg, c, fs, o);
      el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.faint }, svg);
      var g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), d = '';
      em.forEach(function (p, i) { d += (i ? ' L' : 'M') + ax.X(p[0]).toFixed(1) + ' ' + ax.Y(p[1] * 1000).toFixed(1); });
      el('path', { d: d, fill: 'none', stroke: PURPLE, 'stroke-width': 2.4 }, g);
      out.innerHTML = 'As the magnet approaches, the magnetic flux through the coil grows and a voltage is induced; as it leaves, the flux shrinks and the voltage reverses. The peak is <strong>' + (mx * 1000).toFixed(1) + ' mV</strong>' + (mx * 1000 > ymax ? ' (off the scale)' : '') + '. Move faster and the flux changes more quickly, giving a bigger but shorter pulse; the area under each lobe, the total flux change times the turns, stays the same. More turns multiply the voltage, and reversing the magnet reverses the signal. A magnet held still inside the coil induces nothing: <strong>only change counts</strong>.' +
        NOTE + 'Flux modelled for a small magnet passing along the axis of a 2 cm coil; illustrative values.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Lenz's law — magnet falling through a tube
     ----------------------------------------------------------------------- */
  FIG['fig-em7-tube'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var k = 0, wall = 1.5;
    var M = [['Copper tube', 1, AMBER], ['Aluminium tube', 0.62, '#94a3b8'], ['Plastic tube', 0, TEAL]];
    var svgWrap = div('', container);
    var act = buttons(container, M.map(function (m) { return m[0]; }), function (i) { k = i; act(i); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'em7-tu-w', label: 'Wall thickness', min: 0.5, max: 4, step: 0.1, value: wall, unit: ' mm', onChange: function (x) { wall = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'em7-tu-w', wall.toFixed(1) + ' mm');
      var g = 9.81, L = 1, b = M[k][1] * wall * 25, vt = b > 0 ? g / b : Infinity;
      function z(t) { return b > 0 ? vt * t - vt / b * (1 - Math.exp(-b * t)) : 0.5 * g * t * t; }
      var tfall = b > 0 ? (function () { var lo = 0, hi = 100; for (var i = 0; i < 60; i++) { var m = (lo + hi) / 2; if (z(m) > L) hi = m; else lo = m; } return hi; })() : Math.sqrt(2 * L / g);
      var c = C(), A = newSVG(svgWrap, container, 250, 'Graph of how far a magnet has fallen through a one metre tube against time, for the chosen tube compared with free fall'), svg = A.svg, fs = A.fs, W = A.W;
      var tm = Math.max(1, Math.ceil(tfall * 1.15)), o = { L: 54, R: W - 14, T: 16, B: 210, x0: 0, x1: tm, y0: 0, y1: 1, xl: 'time (s)', yl: 'distance fallen (m)', xt: niceTicks(0, tm, 5), yt: [[0, '0'], [0.5, '0.5'], [1, '1']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 54; o.R = o.L + pw - 68; }
      var ax = plotAxes(svg, c, fs, o), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      fplot(cl, ax, o, function (t) { return Math.min(1.05, 0.5 * g * t * t); }, { stroke: c.faint, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, 200);
      fplot(cl, ax, o, function (t) { return Math.min(1.05, z(t)); }, { stroke: M[k][2], 'stroke-width': 2.8 }, 300);
      el('line', { x1: o.L, y1: ax.Y(1), x2: o.R, y2: ax.Y(1), stroke: c.faint, 'stroke-dasharray': '3 3' }, svg);
      legend(svg, [[c.faint, 'free fall', '5 4']], o.R - 130, o.B - 40, fs, c); legend(svg, [[M[k][2], M[k][0].toLowerCase()]], o.R - 130, o.B - 22, fs, c);
      out.innerHTML = 'A strong magnet dropped down a 1 m <strong>' + M[k][0].toLowerCase() + '</strong> takes <strong>' + tfall.toFixed(2) + ' s</strong> (free fall: 0.45 s). ' + (b > 0 ? 'As it falls, the changing flux induces circulating <strong>eddy currents</strong> in the metal walls. By Lenz’s law their magnetic fields oppose the change: the ring below repels the approaching magnet and the ring above attracts it back. The magnet quickly reaches a terminal speed of ' + vt.toFixed(2) + ' m/s, at which the drag balances gravity, and its energy heats the tube. Thicker walls and better conductors brake harder.' : 'Plastic does not conduct, so no currents flow and the magnet falls freely.') +
        NOTE + 'Simple model with drag proportional to speed, conductivity and wall thickness; illustrative values for a neodymium magnet.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the AC generator
     ----------------------------------------------------------------------- */
  FIG['fig-em7-gen'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var f = 50, N = 100, ang = 45;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'em7-ge-f', label: 'Rotation rate', min: 5, max: 60, step: 1, value: f, unit: ' rev/s', onChange: function (x) { f = x; draw(); } });
    FIG.slider(ctr, { id: 'em7-ge-n', label: 'Turns', min: 10, max: 200, step: 10, value: N, unit: '', onChange: function (x) { N = x; draw(); } });
    FIG.slider(ctr, { id: 'em7-ge-a', label: 'Coil angle', min: 0, max: 360, step: 5, value: ang, unit: '°', onChange: function (x) { ang = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'em7-ge-f', f + ' rev/s'); setVal(container, 'em7-ge-n', N); setVal(container, 'em7-ge-a', ang + '°');
      var B = 0.2, Ar = 0.01, w = 2 * Math.PI * f, E0 = N * B * Ar * w;
      var c = C(), A = newSVG(svgWrap, container, 250, 'A coil rotating in a magnetic field, and graphs of the flux through it and the induced voltage against angle'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var cx = nar ? W / 2 : W * 0.2, cy = nar ? 55 : 115, R = nar ? 34 : 55;
      el('rect', { x: cx - R - 34, y: cy - 30, width: 20, height: 60, fill: RED, 'fill-opacity': 0.8 }, svg); el('rect', { x: cx + R + 14, y: cy - 30, width: 20, height: 60, fill: BLUE, 'fill-opacity': 0.8 }, svg);
      var a = ang * Math.PI / 180;
      el('ellipse', { cx: cx, cy: cy, rx: Math.max(2, R * Math.abs(Math.cos(a))), ry: R * 0.9, fill: AMBER, 'fill-opacity': 0.15 + 0.35 * Math.abs(Math.cos(a)), stroke: AMBER, 'stroke-width': 3 }, svg);
      var o = nar ? { L: 54, R: W - 14, T: 110, B: 220 } : { L: W * 0.42, R: W - 14, T: 20, B: 210 };
      o.x0 = 0; o.x1 = 360; o.y0 = -1.15; o.y1 = 1.15; o.xl = 'coil angle (degrees)'; o.yl = 'relative size'; o.xt = [[0, '0'], [90, '90'], [180, '180'], [270, '270'], [360, '360']]; o.yt = [[-1, '−1'], [0, '0'], [1, '1']];
      var ax = plotAxes(svg, c, fs, o);
      el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.faint }, svg);
      fplot(svg, ax, o, function (x) { return Math.cos(x * Math.PI / 180); }, { stroke: TEAL, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, 200);
      fplot(svg, ax, o, function (x) { return Math.sin(x * Math.PI / 180); }, { stroke: PURPLE, 'stroke-width': 2.6 }, 200);
      el('line', { x1: ax.X(ang), y1: o.T, x2: ax.X(ang), y2: o.B, stroke: c.ink2, 'stroke-dasharray': '3 3' }, svg);
      legend(svg, [[TEAL, 'flux', '6 4']], o.R - 90, o.T + 8, fs, c); legend(svg, [[PURPLE, 'voltage']], o.R - 90, o.T + 24, fs, c);
      out.innerHTML = 'As the coil turns, the flux through it rises and falls as a cosine (dashed). The induced voltage, proportional to the rate of change of flux, is a sine wave: largest when the coil is edge-on to the field (flux zero but changing fastest), zero when it faces the field. With ' + N + ' turns of area 100 cm² in 0.2 T, turning ' + f + ' times a second, the peak voltage is NBAω = <strong>' + E0.toFixed(0) + ' V</strong>, alternating ' + f + ' times a second. This is <strong>alternating current</strong>: power station generators turn 50 or 60 times a second (or slower with more poles), giving the mains frequency.' +
        NOTE + 'Ideal coil rotating at constant speed in a uniform field.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: self-inductance
     ----------------------------------------------------------------------- */
  FIG['fig-em7-lr'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Lh = 2, R = 10, mode = 0;
    var svgWrap = div('', container);
    var act = buttons(container, ['Switch on', 'Switch off'], function (i) { mode = i; act(i); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'em7-lr-l', label: 'Inductance', min: 0.1, max: 10, step: 0.1, value: Lh, unit: ' H', onChange: function (x) { Lh = x; draw(); } });
    FIG.slider(ctr, { id: 'em7-lr-r', label: 'Resistance', min: 1, max: 50, step: 1, value: R, unit: ' Ω', onChange: function (x) { R = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'em7-lr-l', Lh.toFixed(1) + ' H'); setVal(container, 'em7-lr-r', R + ' Ω');
      var V = 12, I0 = V / R, tau = Lh / R, tm = Math.max(0.5, Math.ceil(5 * tau * 2) / 2);
      var c = C(), A = newSVG(svgWrap, container, 240, 'Graph of current against time in a coil after it is switched ' + (mode ? 'off' : 'on')), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 54, R: W - 14, T: 16, B: 200, x0: 0, x1: tm, y0: 0, y1: 1.15 * I0, xl: 'time (s)', yl: 'current (A)', xt: niceTicks(0, tm, 5), yt: niceTicks(0, 1.15 * I0, 4) };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 54; o.R = o.L + pw - 68; }
      var ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, function (t) { return mode ? I0 * Math.exp(-t / tau) : I0 * (1 - Math.exp(-t / tau)); }, { stroke: BLUE, 'stroke-width': 2.6 }, 300);
      fplot(svg, ax, o, function (t) { return mode ? 0 : I0; }, { stroke: c.faint, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, 2);
      if (tau < tm) { el('line', { x1: ax.X(tau), y1: o.B, x2: ax.X(tau), y2: o.T, stroke: c.faint, 'stroke-dasharray': '3 3' }, svg); txt(svg, ax.X(tau) + 4, o.T + 12, 'L/R', { size: fs(10), fill: c.ink2, anchor: 'start' }); }
      out.innerHTML = 'A coil opposes changes in its own current: the changing current changes its own magnetic flux, which induces a back-voltage. This is <strong>self-inductance</strong>, measured in henries after Joseph Henry. ' + (mode === 0 ? 'Switched on to 12 V, the current does not jump to V/R = ' + I0.toFixed(1) + ' A but rises with time constant L/R = <strong>' + eng(tau, 's', 2) + '</strong>, the magnetic twin of the RC circuit in Part 3.' : 'Switched off through a resistor, the current dies away with time constant L/R = <strong>' + eng(tau, 's', 2) + '</strong>. If the switch simply opens the circuit, the current must stop almost instantly, and the coil generates a huge voltage that can jump the switch contacts as a spark: how a car’s ignition coil fires the spark plugs, and why relays need protective diodes.') + ' The energy stored in the coil’s magnetic field is ½LI² = ' + eng(0.5 * Lh * I0 * I0, 'J', 2) + '.' +
        NOTE + 'Ideal inductor and resistor with a 12 V supply.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-em7'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Faraday discovered induction in…', options: ['1831', '1800', '1865', '1905'], answer: 0, explanation: 'The iron ring.' },
      { question: 'An induced voltage needs…', options: ['A changing magnetic flux', 'A strong steady field', 'A battery', 'Heat'], answer: 0, explanation: 'Only change counts.' },
      { question: 'Doubling the speed of a magnet through a coil…', options: ['Doubles the peak voltage', 'Halves it', 'Does nothing', 'Reverses it'], answer: 0, explanation: 'Faster change.' },
      { question: 'Lenz’s law says induced currents…', options: ['Oppose the change producing them', 'Assist the change', 'Are always zero', 'Flow clockwise'], answer: 0, explanation: 'Energy conservation.' },
      { question: 'A magnet falls slowly through a copper tube because of…', options: ['Eddy currents', 'Air resistance', 'Static charge', 'Friction with the walls'], answer: 0, explanation: 'Magnetic braking.' },
      { question: 'The output of a rotating coil generator is…', options: ['A sine wave', 'Steady', 'Square', 'Random'], answer: 0, explanation: 'Alternating current.' },
      { question: 'A generator’s voltage is largest when the coil is…', options: ['Edge-on to the field', 'Facing the field', 'Stopped', 'Outside the field'], answer: 0, explanation: 'Flux changing fastest.' },
      { question: 'Self-inductance is measured in…', options: ['Henries', 'Farads', 'Ohms', 'Teslas'], answer: 0, explanation: 'After Joseph Henry.' },
      { question: 'The time constant of an LR circuit is…', options: ['L/R', 'LR', 'R/L', '√(LR)'], answer: 0, explanation: 'Seconds.' },
      { question: 'Breaking the current in a coil suddenly can cause…', options: ['A spark', 'Cooling', 'Nothing', 'Magnetism to vanish forever'], answer: 0, explanation: 'Large induced voltage.' }
    ]);
  };
})();
