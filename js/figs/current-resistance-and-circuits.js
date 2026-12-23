/* ==========================================================================
   RNLearn — Electricity and Magnetism | Current, Resistance and Circuits, Part 4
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
  var SER_PART = 4;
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
    { name: 'Steady currents', color: '#2563eb' },
    { name: 'Laws of circuits', color: '#7c3aed' },
    { name: 'Inside the metal', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1791', icon: '🐸', era: 0, sec: 3, title: 'Galvani’s frogs', text: 'Luigi Galvani publishes his observations of frog legs twitching when touched with two different metals, and attributes it to animal electricity.' },
    { year: '1800', icon: '🔋', era: 0, sec: 3, title: 'The voltaic pile', text: 'Alessandro Volta stacks zinc and copper discs separated by brine-soaked cloth and produces the first steady electric current.' },
    { year: '1827', icon: 'Ω', era: 1, sec: 5, title: 'Ohm’s law', text: 'Georg Simon Ohm publishes his mathematical theory of the galvanic circuit: current is proportional to the driving voltage and inversely to the resistance.' },
    { year: '1841', icon: '🔥', era: 1, sec: 8, title: 'Joule heating', text: 'James Prescott Joule shows that the heat produced by a current is proportional to the resistance and the square of the current.' },
    { year: '1845', icon: '🔀', era: 1, sec: 7, title: 'Kirchhoff’s laws', text: 'Gustav Kirchhoff, still a student, states the rules for currents and voltages in networks of conductors.' },
    { year: '1900', icon: '⚪', era: 2, sec: 4, title: 'The electron gas', text: 'Paul Drude models a metal as a gas of free electrons bouncing off the ions, explaining Ohm’s law.' },
    { year: '1911', icon: '❄️', era: 2, sec: 6, title: 'Zero resistance', text: 'Heike Kamerlingh Onnes finds that the resistance of mercury vanishes below about 4 kelvin: superconductivity.' }
  ];
  FIG['fig-em4-timeline'] = function (figEl) {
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
     Figure: drift of electrons in a wire
     ----------------------------------------------------------------------- */
  FIG['fig-em4-drift'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Ef = 0.4, seed = 3;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'em4-dr-e', label: 'Electric field (applied voltage)', min: 0, max: 1, step: 0.05, value: Ef, unit: '', onChange: function (x) { Ef = x; draw(); } });
    var brow = div('', container); brow.style.cssText = ROW_CSS; btn('New electrons', brow).addEventListener('click', function () { seed++; draw(); });
    var out = readout(container);
    function draw() {
      setVal(container, 'em4-dr-e', Ef === 0 ? 'off' : (Ef * 100).toFixed(0) + '%');
      var c = C(), A = newSVG(svgWrap, container, 210, 'Paths of three electrons bouncing off ions inside a wire, drifting slowly to the left against the electric field'), svg = A.svg, fs = A.fs, W = A.W;
      var top = 30, bot = 180, L = 10, R = W - 10;
      el('rect', { x: L, y: top, width: R - L, height: bot - top, rx: 12, fill: AMBER, 'fill-opacity': 0.08, stroke: AMBER }, svg);
      for (var x = L + 20; x < R - 10; x += 34) for (var y = top + 18; y < bot - 8; y += 30) el('circle', { cx: x, cy: y, r: 5, fill: c.faint }, svg);
      var r = rng(seed), cols = [BLUE, PURPLE, TEAL], drift = 0;
      for (var e = 0; e < 3; e++) {
        var px = L + (R - L) * (0.55 + 0.15 * e), py = top + 30 + e * 45, d = 'M' + px.toFixed(1) + ' ' + py.toFixed(1), x0 = px;
        for (var s = 0; s < 22; s++) {
          var a = r() * 2 * Math.PI, sp = 26 + 10 * r(), vx = sp * Math.cos(a), vy = sp * Math.sin(a), n = 6;
          for (var k = 1; k <= n; k++) { px += vx / n - Ef * 2.2 * k / n * 1.6; py += vy / n; if (py < top + 6) { py = 2 * (top + 6) - py; vy = -vy; } if (py > bot - 6) { py = 2 * (bot - 6) - py; vy = -vy; } if (px < L + 6) px = L + 6; if (px > R - 6) px = R - 6; d += ' L' + px.toFixed(1) + ' ' + py.toFixed(1); }
        }
        drift += x0 - px;
        el('path', { d: d, fill: 'none', stroke: cols[e], 'stroke-width': 1.4, 'stroke-opacity': 0.85 }, svg);
        el('circle', { cx: px, cy: py, r: 4, fill: cols[e] }, svg);
      }
      if (Ef > 0) { arrow(svg, R - 60, 16, R - 10, 16, RED, 2, 7); txt(svg, R - 66, 20, 'field E', { size: fs(10), fill: RED, anchor: 'end' }); arrow(svg, L + 60, 196, L + 10, 196, BLUE, 2, 7); txt(svg, L + 66, 200, 'electron drift', { size: fs(10), fill: BLUE, anchor: 'start' }); }
      out.innerHTML = (Ef === 0 ? 'With no voltage applied, the free electrons in a metal rush about at around a million metres per second in random directions, bouncing off vibrating ions and impurities, but go nowhere on average: there is no current.' : 'With a field applied, each electron is accelerated a little to the left (against the field, because it is negative) between collisions. Superimposed on the frantic random motion is a slow average <strong>drift</strong>: in a household copper wire carrying a few amps, typically a fraction of a millimetre per second. The signal, however, travels along the wire at a large fraction of the speed of light, because the field pushes on all the electrons in the wire at once, like water in a full hose.') + ' The collisions turn the electrons’ energy into heat, and this is what resistance is: Paul Drude’s 1900 picture of the electron gas.' +
        NOTE + 'Cartoon simulation with the drift greatly exaggerated; in reality the drift is about 10⁹ times slower than the random speed.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: current–voltage curves
     ----------------------------------------------------------------------- */
  FIG['fig-em4-iv'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var k = 0, V = 6;
    var D = [['Resistor (100 Ω)', function (v) { return v / 100; }, BLUE, 'An ohmic resistor gives a straight line through the origin: current is proportional to voltage, I = V/R, with the same resistance at every voltage and in either direction.'],
      ['Filament lamp', function (v) { var s = v < 0 ? -1 : 1, a = Math.abs(v); return s * 0.06 * Math.sqrt(a / 12) * (a > 0 ? 1 : 0) * (1 + 0.0 * a); }, AMBER, 'As the tungsten filament heats up, its ions vibrate more and scatter the electrons more, so its resistance rises about tenfold from cold to white-hot. The curve bends over: not ohmic, because the temperature changes.'],
      ['Diode (silicon)', function (v) { return 1e-9 * (Math.exp(v / 0.052) - 1); }, RED, 'A diode conducts in one direction only: almost nothing flows until about 0.6 V in the forward direction, then the current rises exponentially, so a resistor is always needed in series to limit it. In reverse it blocks. Diodes turn alternating current into direct current (Part 8). See Part 9 of The Quantum World for how they work.']];
    var svgWrap = div('', container);
    var act = buttons(container, D.map(function (d) { return d[0]; }), function (i) { k = i; act(i); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'em4-iv-v', label: 'Voltage', min: -12, max: 12, step: 0.1, value: V, unit: ' V', onChange: function (x) { V = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'em4-iv-v', V.toFixed(1) + ' V');
      var f = D[k][1], vmax = k === 2 ? 0.9 : 12, Vs = Math.max(-vmax, Math.min(vmax, V)), I = f(Vs);
      var c = C(), A = newSVG(svgWrap, container, 250, 'Graph of current against voltage for ' + D[k][0]), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 56, R: W - 14, T: 14, B: 210, x0: -vmax, x1: vmax, y0: -0.13, y1: 0.13, xl: 'voltage (V)', yl: 'current (mA)', xt: k === 2 ? [[-0.8, '−0.8'], [-0.4, '−0.4'], [0, '0'], [0.4, '0.4'], [0.8, '0.8']] : [[-12, '−12'], [-6, '−6'], [0, '0'], [6, '6'], [12, '12']], yt: [[-0.12, '−120'], [-0.06, '−60'], [0, '0'], [0.06, '60'], [0.12, '120']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 56; o.R = o.L + pw - 70; }
      var ax = plotAxes(svg, c, fs, o);
      el('line', { x1: ax.X(0), y1: o.T, x2: ax.X(0), y2: o.B, stroke: c.faint }, svg); el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.faint }, svg);
      var g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      fplot(g, ax, o, f, { stroke: D[k][2], 'stroke-width': 2.8 }, 500);
      el('circle', { cx: ax.X(Vs), cy: ax.Y(Math.max(-0.13, Math.min(0.13, I))), r: 6, fill: D[k][2], stroke: c.surface, 'stroke-width': 2 }, svg);
      var R = Math.abs(I) > 1e-9 ? Vs / I : Infinity;
      out.innerHTML = '<strong>' + D[k][0] + '</strong> at ' + Vs.toFixed(2) + ' V: current ' + eng(I, 'A', 3) + ', resistance V/I = ' + (isFinite(R) && Math.abs(R) < 1e9 ? eng(Math.abs(R), 'Ω', 3) : 'very large') + '. ' + D[k][3] +
        NOTE + 'Idealised curves; the lamp curve is a simple model, the diode follows the Shockley equation.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: series and parallel
     ----------------------------------------------------------------------- */
  FIG['fig-em4-circ'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mode = 0, R1 = 10, R2 = 20, V = 12;
    var svgWrap = div('', container);
    var act = buttons(container, ['Series', 'Parallel'], function (i) { mode = i; act(i); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'em4-ci-a', label: 'Resistor 1', min: 1, max: 50, step: 1, value: R1, unit: ' Ω', onChange: function (x) { R1 = x; draw(); } });
    FIG.slider(ctr, { id: 'em4-ci-b', label: 'Resistor 2', min: 1, max: 50, step: 1, value: R2, unit: ' Ω', onChange: function (x) { R2 = x; draw(); } });
    var out = readout(container);
    function res(svg, x, y, w, lab, I, c, fs) { var d = 'M' + x + ' ' + y; for (var i = 0; i < 6; i++) d += ' L' + (x + w * (i + 0.5) / 6) + ' ' + (y + (i % 2 ? 8 : -8)); d += ' L' + (x + w) + ' ' + y; el('path', { d: d, fill: 'none', stroke: c.ink, 'stroke-width': 2 }, svg); txt(svg, x + w / 2, y - 14, lab, { size: fs(10), fill: c.ink2, weight: 600 }); txt(svg, x + w / 2, y + 24, I, { size: fs(9), fill: BLUE }); }
    function draw() {
      setVal(container, 'em4-ci-a', R1 + ' Ω'); setVal(container, 'em4-ci-b', R2 + ' Ω');
      var Rt = mode === 0 ? R1 + R2 : R1 * R2 / (R1 + R2), I = V / Rt, I1 = mode === 0 ? I : V / R1, I2 = mode === 0 ? I : V / R2, V1 = I1 * R1, V2 = I2 * R2;
      var c = C(), A = newSVG(svgWrap, container, 220, 'Circuit diagram of a 12 volt battery with two resistors in ' + (mode ? 'parallel' : 'series') + ', labelled with currents and voltages'), svg = A.svg, fs = A.fs, W = A.W;
      var x0 = Math.max(30, W / 2 - 230), x1 = Math.min(W - 30, W / 2 + 230), yt = 60, yb = 180, s = { fill: 'none', stroke: c.ink2, 'stroke-width': 2 };
      var bx = x0;
      el('line', { x1: bx - 12, y1: 110, x2: bx + 12, y2: 110, stroke: c.ink, 'stroke-width': 3 }, svg); el('line', { x1: bx - 6, y1: 122, x2: bx + 6, y2: 122, stroke: c.ink, 'stroke-width': 3 }, svg);
      el('path', { d: 'M' + bx + ' 110 L' + bx + ' ' + yt + ' L' + x1 + ' ' + yt + ' L' + x1 + ' ' + yb + ' L' + bx + ' ' + yb + ' L' + bx + ' 122', fill: 'none', stroke: c.ink2, 'stroke-width': 2 }, svg);
      txt(svg, bx + 16, 120, V + ' V', { size: fs(10), fill: c.ink2, anchor: 'start', weight: 600 });
      var w = Math.min(90, (x1 - x0) / 4);
      if (mode === 0) {
        var xa = x0 + (x1 - x0) * 0.3, xb = x0 + (x1 - x0) * 0.62;
        el('rect', { x: xa - 2, y: yt - 10, width: w + 4, height: 20, fill: c.surface }, svg); el('rect', { x: xb - 2, y: yt - 10, width: w + 4, height: 20, fill: c.surface }, svg);
        res(svg, xa, yt, w, R1 + ' Ω: ' + V1.toFixed(1) + ' V', I1.toFixed(2) + ' A', c, fs); res(svg, xb, yt, w, R2 + ' Ω: ' + V2.toFixed(1) + ' V', I2.toFixed(2) + ' A', c, fs);
      } else {
        var xr = x0 + (x1 - x0) * 0.45, ym1 = 60, ym2 = 120;
        el('path', { d: 'M' + (xr - 20) + ' ' + yt + ' L' + (xr - 20) + ' ' + ym2 + ' L' + (xr + w + 20) + ' ' + ym2 + ' L' + (xr + w + 20) + ' ' + yt, fill: 'none', stroke: c.ink2, 'stroke-width': 2 }, svg);
        el('rect', { x: xr - 2, y: ym1 - 10, width: w + 4, height: 20, fill: c.surface }, svg); el('rect', { x: xr - 2, y: ym2 - 10, width: w + 4, height: 20, fill: c.surface }, svg);
        res(svg, xr, ym1, w, R1 + ' Ω: ' + V1.toFixed(1) + ' V', I1.toFixed(2) + ' A', c, fs); res(svg, xr, ym2, w, R2 + ' Ω: ' + V2.toFixed(1) + ' V', I2.toFixed(2) + ' A', c, fs);
      }
      txt(svg, (x0 + x1) / 2, yb + 22, 'total current ' + I.toFixed(2) + ' A', { size: fs(10), fill: BLUE, weight: 600 });
      out.innerHTML = (mode === 0 ? 'In <strong>series</strong> the same current flows through both resistors, so the resistances add: R = R₁ + R₂ = <strong>' + Rt.toFixed(1) + ' Ω</strong>. The battery’s 12 V is shared in proportion to resistance (' + V1.toFixed(1) + ' V + ' + V2.toFixed(1) + ' V), which is how a voltage divider works. Break one and everything stops, as in old strings of fairy lights.' : 'In <strong>parallel</strong> each resistor gets the full 12 V and its own current; the currents add at the junctions. The combined resistance is <strong>' + Rt.toFixed(2) + ' Ω</strong>, less than either alone: 1/R = 1/R₁ + 1/R₂. Household sockets are wired in parallel, so each appliance gets full voltage and can be switched independently.') + ' Both results follow from Kirchhoff’s two rules: current into a junction equals current out (charge is conserved), and the voltages around any closed loop add to zero (energy is conserved).' +
        NOTE + 'Ideal battery with no internal resistance.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: power and the home
     ----------------------------------------------------------------------- */
  FIG['fig-em4-power'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Vm = 230, hrs = 1;
    var AP = [['Phone charger', 10], ['LED bulb', 8], ['Laptop', 60], ['Television', 100], ['Fridge (average)', 150], ['Microwave', 1000], ['Hair dryer', 1800], ['Kettle', 2500], ['Electric shower', 9000]];
    var on = [0, 1, 2, 3, 4];
    var svgWrap = div('', container);
    var act = buttons(container, AP.map(function (a) { return a[0]; }), function (i) { var j = on.indexOf(i); if (j >= 0) on.splice(j, 1); else on.push(i); mark(); draw(); });
    function mark() { container.querySelectorAll('button').forEach(function (b, i) { if (i < AP.length) b.classList.toggle('active', on.indexOf(i) >= 0); }); }
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'em4-po-v', label: 'Mains voltage', min: 110, max: 240, step: 10, value: Vm, unit: ' V', onChange: function (x) { Vm = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'em4-po-v', Vm + ' V');
      var c = C(), A = newSVG(svgWrap, container, 220, 'Bar chart of current drawn by each switched-on appliance, stacked against the rating of a typical circuit fuse'), svg = A.svg, fs = A.fs, W = A.W;
      var P = 0; on.forEach(function (i) { P += AP[i][1]; });
      var I = P / Vm, fuse = Vm < 150 ? 15 : 13, L = 20, R = W - 20, maxI = Math.max(fuse * 1.4, I * 1.1), X = function (v) { return L + (R - L) * v / maxI; }, x = L;
      el('rect', { x: L, y: 70, width: R - L, height: 50, fill: c.faint, 'fill-opacity': 0.25 }, svg);
      var cols = [BLUE, TEAL, GREEN, AMBER, RED, PURPLE, BLUE, TEAL, GREEN];
      on.slice().sort(function (a, b) { return a - b; }).forEach(function (i) { var w = X(AP[i][1] / Vm) - L; el('rect', { x: x, y: 70, width: Math.max(0.5, w), height: 50, fill: cols[i], 'fill-opacity': 0.75, stroke: c.surface }, svg); if (w > 44) txt(svg, x + w / 2, 99, AP[i][0].split(' ')[0], { size: fs(9), fill: '#fff', weight: 600 }); x += w; });
      el('line', { x1: X(fuse), y1: 50, x2: X(fuse), y2: 140, stroke: RED, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }, svg);
      txt(svg, X(fuse), 44, fuse + ' A fuse', { size: fs(10), fill: RED, weight: 700 });
      txt(svg, L, 160, 'total current ' + I.toFixed(1) + ' A, power ' + (P >= 1000 ? (P / 1000).toFixed(2) + ' kW' : P + ' W'), { size: fs(11), fill: c.ink, anchor: 'start', weight: 600 });
      txt(svg, L, 182, 'one hour uses ' + (P / 1000).toFixed(2) + ' kWh', { size: fs(10), fill: c.ink2, anchor: 'start' });
      out.innerHTML = 'Tap appliances to switch them on or off. Electrical power is P = VI: the energy per second delivered by a current I through a voltage V. At ' + Vm + ' V the appliances draw <strong>' + I.toFixed(1) + ' A</strong> in total. ' + (I > fuse ? '<strong>This exceeds the ' + fuse + ' A rating</strong>: wires heat as I²R, so the fuse or circuit breaker would cut the current before the wiring overheats.' : 'The fuse or breaker protects the wiring: its heating grows as I²R, and an overload or short circuit would melt the fuse first.') + ' Heaters, kettles and showers draw the most because making heat is their job. Countries with 110–120 V mains need twice the current, and thicker wires, for the same power.' +
        NOTE + 'Typical appliance powers; actual ratings vary. Fuse value illustrative of a single circuit or plug.</span>';
    }
    mark(); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-em4'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The first source of steady current was…', options: ['Volta’s pile', 'The Leyden jar', 'The dynamo', 'A thundercloud'], answer: 0, explanation: '1800.' },
      { question: 'One ampere is…', options: ['One coulomb per second', 'One volt per ohm squared', 'One joule per coulomb', 'One watt per second'], answer: 0, explanation: 'Charge per time.' },
      { question: 'Electrons in a household wire drift at about…', options: ['Fractions of a mm per second', 'The speed of light', '1 km/s', '1 m/s'], answer: 0, explanation: 'Slow drift, fast signal.' },
      { question: 'Ohm’s law states…', options: ['V = IR', 'P = IR', 'V = I/R', 'I = VR'], answer: 0, explanation: '1827.' },
      { question: 'A lamp filament is not ohmic because…', options: ['It heats up and its resistance rises', 'It is made of glass', 'It has no resistance', 'It stores charge'], answer: 0, explanation: 'Temperature changes.' },
      { question: 'Two equal resistors in parallel have total resistance…', options: ['Half of one', 'Twice one', 'The same', 'Zero'], answer: 0, explanation: '1/R = 2/R₁.' },
      { question: 'Kirchhoff’s junction rule expresses…', options: ['Conservation of charge', 'Conservation of momentum', 'Ohm’s law', 'Gravity'], answer: 0, explanation: 'Current in = current out.' },
      { question: 'Electrical power is…', options: ['P = VI', 'P = V/I', 'P = I/V', 'P = V + I'], answer: 0, explanation: 'Watts.' },
      { question: 'Heating in a wire grows as…', options: ['I²R', 'I/R', 'R/I', 'I'], answer: 0, explanation: 'Joule heating.' },
      { question: 'Household sockets are wired…', options: ['In parallel', 'In series', 'Not at all', 'With capacitors only'], answer: 0, explanation: 'Each gets full voltage.' }
    ]);
  };
})();
