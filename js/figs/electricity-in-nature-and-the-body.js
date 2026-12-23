/* ==========================================================================
   RNLearn — Electricity and Magnetism | Electricity in Nature and the Body, Part 10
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
  var SER_PART = 10;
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
    { name: 'Lightning', color: '#b45309' },
    { name: 'Animal electricity', color: '#16a34a' },
    { name: 'Body electricity measured', color: '#dc2626' }
  ];
  var EVENTS = [
    { year: '1752', icon: '🌩️', era: 0, sec: 3, title: 'Lightning is electric', text: 'Following Franklin’s proposal, Thomas-François Dalibard draws sparks from a tall iron rod during a storm at Marly, near Paris.' },
    { year: '1773', icon: '🐟', era: 1, sec: 5, title: 'The torpedo’s shock', text: 'John Walsh shows that the shock of the torpedo ray is electrical.' },
    { year: '1791', icon: '🐸', era: 1, sec: 5, title: 'Animal electricity', text: 'Luigi Galvani reports that frog muscles twitch when nerves and muscles are connected by metals.' },
    { year: '1902', icon: '🧫', era: 2, sec: 6, title: 'The membrane theory', text: 'Julius Bernstein proposes that a nerve’s resting voltage comes from a membrane permeable to potassium ions.' },
    { year: '1903', icon: '❤️', era: 2, sec: 8, title: 'The electrocardiogram', text: 'Willem Einthoven records the heart’s electrical activity with a sensitive string galvanometer.' },
    { year: '1920s', icon: '🌍', era: 0, sec: 4, title: 'The global circuit', text: 'C. T. R. Wilson describes how thunderstorms charge the upper atmosphere and drive a fair-weather current around the globe.' },
    { year: '1952', icon: '⚡', era: 2, sec: 7, title: 'The nerve impulse explained', text: 'Alan Hodgkin and Andrew Huxley publish a quantitative model of the action potential based on sodium and potassium currents.' }
  ];
  FIG['fig-em10-timeline'] = function (figEl) {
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
     Figure: the electric field under a thunderstorm
     ----------------------------------------------------------------------- */
  FIG['fig-em10-storm'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Qn = 40, Qp = 40, xp = 0;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'em10-st-n', label: 'Negative charge, 5 km up', min: 0, max: 100, step: 5, value: Qn, unit: ' C', onChange: function (x) { Qn = x; draw(); } });
    FIG.slider(ctr, { id: 'em10-st-p', label: 'Positive charge, 10 km up', min: 0, max: 100, step: 5, value: Qp, unit: ' C', onChange: function (x) { Qp = x; draw(); } });
    FIG.slider(ctr, { id: 'em10-st-x', label: 'Your distance from the storm', min: 0, max: 30, step: 0.5, value: xp, unit: ' km', onChange: function (x) { xp = x; draw(); } });
    var out = readout(container);
    function Eg(x) { var xm = x * 1000; function one(q, h) { return 2 * K_E * q * h / Math.pow(xm * xm + h * h, 1.5); } return one(Qp, 10000) - one(Qn, 5000) - 100; }
    function draw() {
      setVal(container, 'em10-st-n', '−' + Qn + ' C'); setVal(container, 'em10-st-p', '+' + Qp + ' C'); setVal(container, 'em10-st-x', xp + ' km');
      var c = C(), A = newSVG(svgWrap, container, 280, 'A thundercloud with positive charge at the top and negative charge lower down, and a graph of the vertical electric field at the ground against distance from the storm'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 64, R: W - 14, T: 120, B: 250, x0: -30, x1: 30, y0: -30, y1: 10, xl: 'distance along the ground (km)', yl: 'field (kV/m)', xt: [[-30, '−30'], [-15, '−15'], [0, '0'], [15, '15'], [30, '30']], yt: [[-30, '−30'], [-20, '−20'], [-10, '−10'], [0, '0'], [10, '10']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 64; o.R = o.L + pw - 78; }
      var cx = (o.L + o.R) / 2, cw = (o.R - o.L) * 0.18;
      el('ellipse', { cx: cx, cy: 50, rx: cw, ry: 40, fill: c.faint, 'fill-opacity': 0.3 }, svg);
      for (var i = 0; i < Math.round(Qp / 10); i++) txt(svg, cx - cw * 0.6 + i * cw * 1.2 / Math.max(1, Math.round(Qp / 10) - 1), 30, '+', { size: fs(12), fill: RED, weight: 700 });
      for (i = 0; i < Math.round(Qn / 10); i++) txt(svg, cx - cw * 0.6 + i * cw * 1.2 / Math.max(1, Math.round(Qn / 10) - 1), 75, '−', { size: fs(14), fill: BLUE, weight: 700 });
      var ax = plotAxes(svg, c, fs, o), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.faint }, svg);
      fplot(cl, ax, o, function (x) { return Eg(x) / 1000; }, { stroke: PURPLE, 'stroke-width': 2.6 }, 400);
      el('circle', { cx: ax.X(xp), cy: ax.Y(Math.max(-30, Math.min(10, Eg(xp) / 1000))), r: 6, fill: AMBER, stroke: c.surface, 'stroke-width': 2 }, svg);
      var E = Eg(xp), dist = xp;
      out.innerHTML = 'Inside a thundercloud, collisions between hail pellets and ice crystals separate charge: typically positive charge collects near the top and negative charge lower down. At the ground ' + xp + ' km from the storm’s centre, the vertical field is <strong>' + (Math.abs(E) >= 1000 ? (E / 1000).toFixed(1) + ' kV/m' : E.toFixed(0) + ' V/m') + '</strong> (negative values point upward, towards the negative charge). In fair weather the field is about −100 V/m. Directly under a storm it reaches 10 to 20 kV/m, enough for corona from sharp points; but air needs about 3 MV/m to break down, which is reached only locally, inside the cloud, where lightning begins. Far from the storm the positive charge dominates and the field reverses. A flash ' + (dist > 0 ? dist + ' km away is heard after about ' + (dist / 0.343).toFixed(0) + ' s' : 'overhead is heard immediately') + ', since sound travels about 1 km in 3 s.' +
        NOTE + 'Two point charges above a conducting ground (using image charges), plus a fair-weather field of −100 V/m; typical textbook charge values.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the Nernst potential
     ----------------------------------------------------------------------- */
  FIG['fig-em10-nernst'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Ko = 5, Ki = 140, Nao = 145, Nai = 12, pNa = 0.04;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'em10-ne-k', label: 'Potassium outside', min: 1, max: 60, step: 1, value: Ko, unit: ' mM', onChange: function (x) { Ko = x; draw(); } });
    FIG.slider(ctr, { id: 'em10-ne-n', label: 'Sodium inside', min: 2, max: 60, step: 1, value: Nai, unit: ' mM', onChange: function (x) { Nai = x; draw(); } });
    FIG.slider(ctr, { id: 'em10-ne-p', label: 'Sodium permeability (relative to K)', min: 0, max: 1, step: 0.01, value: pNa, unit: '', onChange: function (x) { pNa = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'em10-ne-k', Ko + ' mM'); setVal(container, 'em10-ne-n', Nai + ' mM'); setVal(container, 'em10-ne-p', pNa.toFixed(2));
      var RTF = 26.7, EK = RTF * Math.log(Ko / Ki), ENa = RTF * Math.log(Nao / Nai), Vm = RTF * Math.log((Ko + pNa * Nao) / (Ki + pNa * Nai));
      var c = C(), A = newSVG(svgWrap, container, 230, 'A voltage scale showing the potassium and sodium equilibrium potentials and the resulting membrane potential'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 60, R: W - 20, T: 30, B: 200, x0: 0, x1: 1, y0: -120, y1: 80 };
      if (W > 700) { o.L = W / 2 - 260; o.R = W / 2 + 260; }
      var Y = function (v) { return o.B - (o.B - o.T) * (v - o.y0) / (o.y1 - o.y0); }, xm = (o.L + o.R) / 2;
      el('line', { x1: xm, y1: o.T, x2: xm, y2: o.B, stroke: c.ink2, 'stroke-width': 2 }, svg);
      [-100, -50, 0, 50].forEach(function (v) { el('line', { x1: xm - 6, y1: Y(v), x2: xm + 6, y2: Y(v), stroke: c.ink2 }, svg); txt(svg, xm - 12, Y(v) + 4, v + ' mV', { size: fs(9), fill: c.muted, anchor: 'end' }); });
      [[EK, 'potassium equilibrium ' + EK.toFixed(0) + ' mV', BLUE], [ENa, 'sodium equilibrium ' + ENa.toFixed(0) + ' mV', RED], [Vm, 'membrane potential ' + Vm.toFixed(0) + ' mV', PURPLE]].forEach(function (p, i) { var y = Y(Math.max(-120, Math.min(80, p[0]))); el('line', { x1: xm, y1: y, x2: xm + 40, y2: y, stroke: p[2], 'stroke-width': i === 2 ? 4 : 2.5 }, svg); el('circle', { cx: xm, cy: y, r: i === 2 ? 7 : 5, fill: p[2] }, svg); txt(svg, xm + 46, y + 4, p[1], { size: fs(i === 2 ? 11 : 10), fill: p[2], anchor: 'start', weight: i === 2 ? 700 : 500 }); });
      out.innerHTML = 'Cells pump potassium in and sodium out, so potassium is ' + (Ki / Ko).toFixed(0) + ' times more concentrated inside and sodium ' + (Nao / Nai).toFixed(0) + ' times more concentrated outside. If a membrane let only potassium through, potassium ions would leak out until the inside became negative enough to hold them back: the <strong>Nernst potential</strong>, (RT/F) ln([K]out/[K]in) = ' + EK.toFixed(0) + ' mV. At rest the membrane is mostly permeable to potassium with a little sodium leak, giving a resting potential of <strong>' + Vm.toFixed(0) + ' mV</strong>, close to E(K), as Bernstein proposed in 1902. Raise the sodium permeability to 1 or more, as happens during a nerve impulse, and the membrane swings towards the sodium potential. Raising outside potassium depolarises cells, which is why high blood potassium is dangerous for the heart.' +
        NOTE + 'Nernst and Goldman–Hodgkin–Katz equations at 37 °C (RT/F ≈ 26.7 mV), ignoring chloride; typical mammalian concentrations.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the Hodgkin–Huxley action potential
     ----------------------------------------------------------------------- */
  FIG['fig-em10-ap'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Ist = 10, mode = 0;
    var svgWrap = div('', container);
    var act = buttons(container, ['Brief pulse', 'Steady current'], function (i) { mode = i; act(i); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'em10-ap-i', label: 'Stimulus current', min: 0, max: 40, step: 0.5, value: Ist, unit: ' µA/cm²', onChange: function (x) { Ist = x; draw(); } });
    var out = readout(container);
    function sim() {
      var V = -65, dt = 0.01, T = 50, pts = [], gn = [], gk = [], spikes = 0, up = false;
      function am(v) { return 0.1 * (v + 40) / (1 - Math.exp(-(v + 40) / 10)); } function bm(v) { return 4 * Math.exp(-(v + 65) / 18); }
      function ah(v) { return 0.07 * Math.exp(-(v + 65) / 20); } function bh(v) { return 1 / (1 + Math.exp(-(v + 35) / 10)); }
      function an(v) { return 0.01 * (v + 55) / (1 - Math.exp(-(v + 55) / 10)); } function bn(v) { return 0.125 * Math.exp(-(v + 65) / 80); }
      var m = am(V) / (am(V) + bm(V)), h = ah(V) / (ah(V) + bh(V)), n = an(V) / (an(V) + bn(V));
      for (var t = 0; t <= T; t += dt) {
        var I = mode === 0 ? (t >= 5 && t < 6 ? Ist : 0) : (t >= 5 ? Ist : 0);
        var gNa = 120 * m * m * m * h, gK = 36 * n * n * n * n, iion = gNa * (V - 50) + gK * (V + 77) + 0.3 * (V + 54.387);
        V += dt * (I - iion);
        m += dt * (am(V) * (1 - m) - bm(V) * m); h += dt * (ah(V) * (1 - h) - bh(V) * h); n += dt * (an(V) * (1 - n) - bn(V) * n);
        if (Math.round(t / dt) % 5 === 0) { pts.push([t, V]); gn.push([t, gNa]); gk.push([t, gK]); }
        if (V > 0 && !up) { spikes++; up = true; } if (V < -30) up = false;
      }
      return [pts, gn, gk, spikes];
    }
    function draw() {
      setVal(container, 'em10-ap-i', Ist.toFixed(1) + ' µA/cm²');
      var r = sim(), c = C(), A = newSVG(svgWrap, container, 280, 'Graph of membrane voltage and of sodium and potassium conductances against time for a simulated squid axon'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 54, R: W - 14, T: 14, B: 170, x0: 0, x1: 50, y0: -90, y1: 50, xl: '', yl: 'voltage (mV)', xt: [[0, '0'], [10, '10'], [20, '20'], [30, '30'], [40, '40'], [50, '50']], yt: [[-80, '−80'], [-40, '−40'], [0, '0'], [40, '40']] };
      var o2 = { L: o.L, R: o.R, T: 188, B: 250, x0: 0, x1: 50, y0: 0, y1: 40, xl: 'time (ms)', yl: 'mS/cm²', xt: o.xt, yt: [[0, '0'], [40, '40']] };
      if (W > 700) { var pw = 640; o.L = o2.L = (W - pw) / 2 + 54; o.R = o2.R = o.L + pw - 68; }
      var ax = plotAxes(svg, c, fs, o), ax2 = plotAxes(svg, c, fs, o2);
      function path(g, a, pts, col, w) { var d = ''; pts.forEach(function (p, i) { d += (i ? ' L' : 'M') + a.X(p[0]).toFixed(1) + ' ' + a.Y(Math.max(a === ax ? -90 : 0, Math.min(a === ax ? 50 : 40, p[1]))).toFixed(1); }); el('path', { d: d, fill: 'none', stroke: col, 'stroke-width': w }, g); }
      path(svg, ax, r[0], PURPLE, 2.4); path(svg, ax2, r[1], RED, 1.8); path(svg, ax2, r[2], BLUE, 1.8);
      legend(svg, [[RED, 'sodium']], o2.R - 160, o2.T + 6, fs, c); legend(svg, [[BLUE, 'potassium']], o2.R - 80, o2.T + 6, fs, c);
      out.innerHTML = (mode === 0 ? 'A 1 ms pulse of ' + Ist.toFixed(1) + ' µA/cm² ' + (r[3] > 0 ? '<strong>fires an action potential</strong>: once the voltage passes a threshold, sodium channels open (red), sodium rushes in and the inside swings to about +40 mV within a millisecond. Then sodium channels close and potassium channels open (blue), restoring the negative resting voltage. The spike is all-or-nothing: a bigger stimulus does not make a bigger spike.' : 'is <strong>below threshold</strong>: the voltage bumps up and decays back, and no spike fires. Increase the stimulus.') : 'A steady current of ' + Ist.toFixed(1) + ' µA/cm² gives <strong>' + r[3] + ' spike' + (r[3] === 1 ? '' : 's') + '</strong> in 45 ms. ' + (r[3] > 1 ? 'Stronger stimuli fire more often: nerves encode intensity as spike rate.' : 'A weak steady current may give one spike or none.')) + ' Hodgkin and Huxley worked out these currents in the giant axon of the squid and won the 1963 Nobel Prize in Physiology or Medicine with John Eccles.' +
        NOTE + 'The Hodgkin–Huxley equations with their standard squid-axon parameters (resting potential −65 mV), solved numerically.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the electrocardiogram
     ----------------------------------------------------------------------- */
  FIG['fig-em10-ecg'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var hr = 70, noise = 0.02, k = 1;
    var svgWrap = div('', container);
    var act = buttons(container, ['P wave', 'QRS complex', 'T wave'], function (i) { k = i; act(i); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'em10-ec-h', label: 'Heart rate', min: 40, max: 160, step: 5, value: hr, unit: ' bpm', onChange: function (x) { hr = x; draw(); } });
    var out = readout(container);
    function beat(t) { function g(a, m, s) { return a * Math.exp(-0.5 * Math.pow((t - m) / s, 2)); } return g(0.15, 0.1, 0.025) + g(-0.12, 0.23, 0.01) + g(1.1, 0.25, 0.012) + g(-0.25, 0.275, 0.012) + g(0.3, 0.5, 0.05); }
    function draw() {
      setVal(container, 'em10-ec-h', hr + ' bpm');
      var RR = 60 / hr, r = rng(7), c = C(), A = newSVG(svgWrap, container, 220, 'A simulated electrocardiogram trace showing repeated heartbeats with P waves, QRS complexes and T waves'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 190, x0: 0, x1: 4, y0: -0.4, y1: 1.3, xl: 'time (s)', yl: 'mV', xt: [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4']], yt: [[0, '0'], [0.5, '0.5'], [1, '1']] };
      for (var gx = 0; gx <= 4; gx += 0.2) el('line', { x1: o.L + (o.R - o.L) * gx / 4, y1: o.T, x2: o.L + (o.R - o.L) * gx / 4, y2: o.B, stroke: RED, 'stroke-opacity': 0.12 }, svg);
      var ax = plotAxes(svg, c, fs, o);
      var sc = Math.min(1, RR / 0.75), d = ''; for (var i = 0; i <= 1600; i++) { var t = 4 * i / 1600, ph = t % RR, v = beat(ph / sc); d += (i ? ' L' : 'M') + ax.X(t).toFixed(1) + ' ' + ax.Y(v + noise * (r() - 0.5)).toFixed(1); }
      el('path', { d: d, fill: 'none', stroke: c.ink, 'stroke-width': 1.8 }, svg);
      var hl = [[0.04, 0.17], [0.2, 0.31], [0.38, 0.62]][k]; el('rect', { x: ax.X(hl[0]), y: o.T, width: ax.X(hl[1]) - ax.X(hl[0]), height: o.B - o.T, fill: AMBER, 'fill-opacity': 0.25 }, svg);
      var msg = ['The small <strong>P wave</strong> is the electrical wave spreading over the upper chambers (atria) from the heart’s natural pacemaker, the sinoatrial node, just before they contract.', 'The tall, sharp <strong>QRS complex</strong> is the rapid spread of activation through the thick-walled lower chambers (ventricles), carried by a fast conducting network, just before they contract and pump blood.', 'The broad <strong>T wave</strong> is the ventricles recovering (repolarising), ready for the next beat.'];
      out.innerHTML = msg[k] + ' Each heart muscle cell fires a long action potential, and because millions do so in a coordinated wave, their currents add up to a voltage of about a millivolt at the skin. Willem Einthoven recorded it in 1903 with a string galvanometer. At ' + hr + ' beats per minute the beats are ' + (RR * 1000).toFixed(0) + ' ms apart. Doctors read rhythm problems, blocked conduction and heart attacks from the shapes and timings of these waves.' +
        NOTE + 'Synthetic trace built from Gaussian bumps, with small random noise; not a recording.</span>';
    }
    act(1); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-em10'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'In a typical thundercloud, the upper part is…', options: ['Positively charged', 'Negatively charged', 'Neutral', 'Magnetic'], answer: 0, explanation: 'Negative charge lower down.' },
      { question: 'Fair-weather field at the ground is about…', options: ['100 V/m', '3 MV/m', '1 V/m', '10 kV/m'], answer: 0, explanation: 'The global circuit.' },
      { question: 'The torpedo ray’s shock was shown to be electrical by…', options: ['John Walsh', 'Galvani', 'Edison', 'Maxwell'], answer: 0, explanation: '1773.' },
      { question: 'A nerve cell’s resting potential is about…', options: ['−70 mV', '+70 mV', '0 mV', '−7 V'], answer: 0, explanation: 'Inside negative.' },
      { question: 'The resting potential is set mainly by…', options: ['Potassium leaking out', 'Sodium leaking in', 'Calcium', 'Electrons'], answer: 0, explanation: 'Close to E(K).' },
      { question: 'During an action potential the rising phase is caused by…', options: ['Sodium rushing in', 'Potassium rushing in', 'Chloride leaving', 'Electrons moving'], answer: 0, explanation: 'Na channels open.' },
      { question: 'Action potentials are…', options: ['All-or-nothing', 'Graded in size', 'Always continuous', 'Magnetic'], answer: 0, explanation: 'Threshold.' },
      { question: 'Hodgkin and Huxley studied…', options: ['The squid giant axon', 'Frog hearts', 'Electric eels', 'Human brains'], answer: 0, explanation: '1952.' },
      { question: 'The QRS complex of an ECG shows…', options: ['Ventricles activating', 'Atria activating', 'Ventricles recovering', 'Breathing'], answer: 0, explanation: 'Big muscle mass.' },
      { question: 'Sharks detect weak electric fields with…', options: ['Ampullae of Lorenzini', 'Their teeth', 'Their fins', 'Their eyes'], answer: 0, explanation: 'Electroreception.' }
    ]);
  };
})();
