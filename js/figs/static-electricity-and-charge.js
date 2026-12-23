/* ==========================================================================
   RNLearn — Electricity and Magnetism | Static Electricity and Charge, Part 1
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
  var SER_PART = 1;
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
    { name: 'Curiosities', color: '#b45309' },
    { name: 'Experiments', color: '#2563eb' },
    { name: 'The electron', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: 'c. 600 BCE', icon: '🟠', era: 0, sec: 3, title: 'Rubbed amber', text: 'Later Greek writers credit Thales of Miletus with noticing that rubbed amber attracts light objects. The Greek for amber, ēlektron, gave us “electricity”.' },
    { year: '1600', icon: '📕', era: 0, sec: 3, title: 'Gilbert’s De Magnete', text: 'William Gilbert shows that many materials besides amber attract when rubbed, and coins the Latin word electricus.' },
    { year: '1663', icon: '🌐', era: 1, sec: 3, title: 'A friction machine', text: 'Otto von Guericke builds a spinning sulphur globe that charges when rubbed by hand.' },
    { year: '1729', icon: '🧵', era: 1, sec: 5, title: 'Conduction', text: 'Stephen Gray sends electricity along hundreds of feet of thread, discovering conductors and insulators.' },
    { year: '1733', icon: '➕', era: 1, sec: 4, title: 'Two kinds of electricity', text: 'Charles du Fay finds two kinds of electricity: like kinds repel and unlike kinds attract.' },
    { year: '1747', icon: '⚡', era: 1, sec: 4, title: 'Plus and minus', text: 'Benjamin Franklin describes electricity as one fluid, labels excess and deficit positive and negative, and argues that charge is conserved.' },
    { year: '1785', icon: '⚖️', era: 1, sec: 6, title: 'Coulomb’s law', text: 'Charles-Augustin de Coulomb uses a torsion balance to show that the electric force falls as the inverse square of distance.' },
    { year: '1897', icon: '🔬', era: 2, sec: 7, title: 'The electron', text: 'J. J. Thomson shows that cathode rays are made of tiny negatively charged particles.' },
    { year: '1909', icon: '💧', era: 2, sec: 7, title: 'The oil-drop experiment', text: 'Robert Millikan and Harvey Fletcher begin measuring charges on oil drops, finding they come in multiples of one basic charge.' }
  ];
  FIG['fig-em1-timeline'] = function (figEl) {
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
     Figure: the triboelectric series
     ----------------------------------------------------------------------- */
  FIG['fig-em1-tribo'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var M = ['Human skin', 'Glass', 'Human hair', 'Nylon', 'Wool', 'Silk', 'Paper', 'Cotton', 'Wood', 'Amber', 'Rubber balloon', 'Polyester', 'Polystyrene', 'PVC', 'PTFE (Teflon)'], a = 4, b = 10;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'em1-tr-a', label: 'First material', min: 0, max: M.length - 1, step: 1, value: a, unit: '', onChange: function (x) { a = x; draw(); } });
    FIG.slider(ctr, { id: 'em1-tr-b', label: 'Second material', min: 0, max: M.length - 1, step: 1, value: b, unit: '', onChange: function (x) { b = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'em1-tr-a', M[a]); setVal(container, 'em1-tr-b', M[b]);
      var c = C(), nar = (svgWrap.clientWidth || container.clientWidth || 700) < 560, H = nar ? 300 : 175;
      var A = newSVG(svgWrap, container, H, 'A list of materials from those that tend to become positive to those that tend to become negative, with the two chosen materials highlighted'), svg = A.svg, fs = A.fs, W = A.W;
      var x0 = 20, x1 = W - 20, y = 60;
      if (!nar) {
        var g = el('defs', {}, svg), lg = el('linearGradient', { id: 'em1g', x1: 0, x2: 1 }, g); el('stop', { offset: '0', 'stop-color': RED }, lg); el('stop', { offset: '1', 'stop-color': BLUE }, lg);
        el('rect', { x: x0, y: y - 6, width: x1 - x0, height: 12, rx: 6, fill: 'url(#em1g)', 'fill-opacity': 0.5 }, svg);
        txt(svg, x0, y - 16, 'tends to lose electrons (+)', { size: fs(10), fill: RED, anchor: 'start', weight: 600 }); txt(svg, x1, y - 16, 'tends to gain electrons (−)', { size: fs(10), fill: BLUE, anchor: 'end', weight: 600 });
        M.forEach(function (m, i) { var x = x0 + (x1 - x0) * (i + 0.5) / M.length, hi = i === a || i === b; el('circle', { cx: x, cy: y, r: hi ? 9 : 5, fill: hi ? (i === Math.min(a, b) ? RED : BLUE) : c.ink2, stroke: hi ? c.ink : 'none', 'stroke-width': 2 }, svg); var t = el('text', { x: x, y: y + 18, 'font-size': fs(hi ? 10 : 9), fill: hi ? c.ink : c.muted, 'font-weight': hi ? 700 : 400, transform: 'rotate(40 ' + x + ' ' + (y + 18) + ')' }, svg); t.textContent = m; });
      } else {
        txt(svg, 20, 16, '+ loses electrons', { size: fs(10), fill: RED, anchor: 'start', weight: 600 }); txt(svg, W - 20, H - 6, '− gains electrons', { size: fs(10), fill: BLUE, anchor: 'end', weight: 600 });
        M.forEach(function (m, i) { var yy = 30 + i * 17.5, hi = i === a || i === b; el('circle', { cx: 30, cy: yy - 4, r: hi ? 7 : 4, fill: hi ? (i === Math.min(a, b) ? RED : BLUE) : c.ink2 }, svg); txt(svg, 44, yy, m, { size: fs(hi ? 11 : 10), fill: hi ? c.ink : c.muted, anchor: 'start', weight: hi ? 700 : 400 }); });
      }
      var pos = Math.min(a, b), neg = Math.max(a, b), gap = neg - pos;
      out.innerHTML = a === b ? 'Rubbing a material against itself gives little or no charge.' : 'Rub <strong>' + M[a].toLowerCase() + '</strong> on <strong>' + M[b].toLowerCase() + '</strong>: electrons tend to move to ' + M[neg].toLowerCase() + ', which becomes <strong>negative</strong>, leaving ' + M[pos].toLowerCase() + ' <strong>positive</strong> by the same amount. ' + (gap > 8 ? 'They are far apart in the series, so the charging is strong.' : gap < 3 ? 'They are close in the series, so the charging is weak and can even go either way.' : '') + ' Charge is not created by rubbing, only separated: the total stays zero. Why some materials grab electrons more readily is still not fully understood, and surface dirt, humidity and even which way you rub can change the result.' +
        NOTE + 'Approximate triboelectric series; the order differs somewhat between studies.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: charging by induction
     ----------------------------------------------------------------------- */
  FIG['fig-em1-ind'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var s = 0;
    var ST = [['Neutral', 'A metal sphere on an insulating stand is neutral: equal amounts of positive and negative charge, spread evenly.'], ['Bring a charged rod', 'A negatively charged rod is brought near, without touching. In the metal, free electrons are pushed to the far side, leaving the near side positive. The sphere is now attracted to the rod, because the positive side is closer: this is why a charged balloon picks up neutral scraps of paper.'], ['Touch to ground', 'A finger (or wire to ground) touches the far side. Repelled electrons escape to the Earth, which is so large it can absorb them without noticeable change.'], ['Remove ground, then rod', 'Remove the finger first, then the rod. The sphere is left with fewer electrons than protons: it is <strong>positively charged</strong>, opposite to the rod, and the rod has lost nothing. The excess charge spreads over the outside of the metal.']];
    var svgWrap = div('', container);
    var act = buttons(container, ST.map(function (q, i) { return (i + 1) + '. ' + q[0]; }), function (k) { s = k; act(k); draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 220, 'Charging a metal sphere by induction, step ' + (s + 1)), svg = A.svg, fs = A.fs, W = A.W;
      var cx = W * 0.5, cy = 100, R = 55;
      el('line', { x1: cx, y1: cy + R, x2: cx, y2: 200, stroke: c.ink2, 'stroke-width': 4 }, svg); el('rect', { x: cx - 30, y: 198, width: 60, height: 8, fill: c.ink2 }, svg);
      el('circle', { cx: cx, cy: cy, r: R, fill: '#cbd5e1', stroke: c.ink2, 'stroke-width': 2 }, svg);
      function sym(x, y, p) { el('circle', { cx: x, cy: y, r: 7, fill: p ? RED : BLUE, 'fill-opacity': 0.85 }, svg); txt(svg, x, y + 4, p ? '+' : '−', { size: fs(11), fill: '#fff', weight: 700 }); }
      var pts = [[-30, -25], [0, -35], [30, -25], [-35, 5], [35, 5], [-25, 32], [0, 38], [25, 32]];
      pts.forEach(function (p) { sym(cx + p[0] - 6, cy + p[1], 1); });
      var nNeg = s >= 2 ? 5 : 8, shifted = s === 1 || s === 2;
      for (var i = 0; i < nNeg; i++) { var p = pts[i], x = shifted ? cx + 22 + (i % 3) * 10 : s === 3 ? cx + p[0] + 6 : cx + p[0] + 6, y = shifted ? cy - 30 + i * 9 : cy + p[1]; sym(x, y, 0); }
      if (s === 1 || s === 2) { var rx = cx - R - 90; el('rect', { x: rx, y: cy - 10, width: 70, height: 20, rx: 6, fill: '#7c2d12' }, svg); for (var k = 0; k < 4; k++) sym(rx + 10 + k * 17, cy, 0); txt(svg, rx + 35, cy + 30, 'charged rod', { size: fs(9), fill: c.muted }); }
      if (s === 2) { el('path', { d: 'M' + (cx + R) + ' ' + cy + ' L' + (cx + R + 60) + ' ' + cy + ' L' + (cx + R + 60) + ' 200', fill: 'none', stroke: GREEN, 'stroke-width': 3 }, svg); for (var g = 0; g < 3; g++) el('line', { x1: cx + R + 48 + g * 4, y1: 200 + g * 5, x2: cx + R + 72 - g * 4, y2: 200 + g * 5, stroke: GREEN, 'stroke-width': 2 }, svg); txt(svg, cx + R + 66, cy - 8, 'to Earth', { size: fs(9), fill: GREEN, anchor: 'start' }); arrow(svg, cx + R + 10, cy - 14, cx + R + 50, cy - 14, BLUE, 1.6, 6); }
      var net = s === 3 ? '+3' : '0';
      txt(svg, W - 14, 26, 'net charge: ' + net, { size: fs(11), fill: s === 3 ? RED : c.ink2, anchor: 'end', weight: 700 });
      out.innerHTML = '<strong>Step ' + (s + 1) + ': ' + ST[s][0] + '.</strong> ' + ST[s][1];
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Coulomb's law
     ----------------------------------------------------------------------- */
  FIG['fig-em1-coul'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var q1 = 50, q2 = -30, r = 10;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'em1-co-a', label: 'Charge 1', min: -100, max: 100, step: 5, value: q1, unit: ' nC', onChange: function (x) { q1 = x; draw(); } });
    FIG.slider(ctr, { id: 'em1-co-b', label: 'Charge 2', min: -100, max: 100, step: 5, value: q2, unit: ' nC', onChange: function (x) { q2 = x; draw(); } });
    FIG.slider(ctr, { id: 'em1-co-r', label: 'Separation', min: 2, max: 30, step: 0.5, value: r, unit: ' cm', onChange: function (x) { r = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'em1-co-a', q1 + ' nC'); setVal(container, 'em1-co-b', q2 + ' nC'); setVal(container, 'em1-co-r', r + ' cm');
      var F = K_E * q1 * 1e-9 * q2 * 1e-9 / Math.pow(r / 100, 2);
      var c = C(), nar = (svgWrap.clientWidth || container.clientWidth || 700) < 560, H = nar ? 330 : 230;
      var A = newSVG(svgWrap, container, H, 'Two charges with force arrows, and a graph of force against separation showing the inverse-square law'), svg = A.svg, fs = A.fs, W = A.W;
      var L = 30, Rr = nar ? W - 30 : W * 0.5, cy = 80, sc = (Rr - L - 40) / 30, xa = L + 20, xb = xa + r * sc;
      el('line', { x1: L, y1: cy, x2: Rr, y2: cy, stroke: c.faint }, svg);
      var fl = F === 0 ? 0 : Math.min(60, 12 + 12 * Math.log10(1 + Math.abs(F) * 1000)), dir = F > 0 ? 1 : -1;
      if (F !== 0) { arrow(svg, xa, cy, xa - dir * fl, cy, AMBER, 3, 8); arrow(svg, xb, cy, xb + dir * fl, cy, AMBER, 3, 8); }
      [[xa, q1], [xb, q2]].forEach(function (p) { var rr = 8 + Math.abs(p[1]) / 10; el('circle', { cx: p[0], cy: cy, r: rr, fill: p[1] > 0 ? RED : p[1] < 0 ? BLUE : c.muted, 'fill-opacity': 0.85 }, svg); txt(svg, p[0], cy + 4, p[1] > 0 ? '+' : p[1] < 0 ? '−' : '0', { size: fs(12), fill: '#fff', weight: 700 }); });
      txt(svg, (xa + xb) / 2, cy + 40, r + ' cm', { size: fs(9), fill: c.muted });
      var o = nar ? { L: 56, R: W - 14, T: 150, B: 300 } : { L: W * 0.58, R: W - 14, T: 14, B: 196 };
      var Fmax = Math.max(1e-6, K_E * Math.abs(q1 * q2) * 1e-18 / Math.pow(0.02, 2));
      Object.assign(o, { x0: 0, x1: 30, y0: 0, y1: Fmax * 1.05, xl: 'separation (cm)', yl: '|force| (N)', xt: [[0, '0'], [10, '10'], [20, '20'], [30, '30']], yt: [[0, '0'], [Fmax / 2, p3(Fmax / 2, 2)], [Fmax, p3(Fmax, 2)]] });
      var ax = plotAxes(svg, c, fs, o), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      fplot(cl, ax, o, function (x) { return x < 1.9 ? NaN : K_E * Math.abs(q1 * q2) * 1e-18 / Math.pow(x / 100, 2); }, { stroke: PURPLE, 'stroke-width': 2.4 }, 300);
      if (F !== 0) el('circle', { cx: ax.X(r), cy: ax.Y(Math.abs(F)), r: 6, fill: PURPLE }, svg);
      var wt = Math.abs(F) / 9.81 * 1000;
      out.innerHTML = 'F = kq₁q₂/r² = <strong>' + (F === 0 ? '0' : p3(Math.abs(F)) + ' N, ' + (F > 0 ? 'repulsive' : 'attractive')) + '</strong>' + (F !== 0 ? ', about the weight of ' + (wt >= 1 ? p3(wt) + ' g' : p3(wt * 1000) + ' mg') + '.' : '.') + ' Like charges repel and unlike charges attract. Halving the distance makes the force four times larger: the inverse-square law Coulomb measured in 1785. Nanocoulombs are typical of a rubbed balloon. A whole coulomb is enormous: two charges of 1 C a metre apart would push with 9 × 10⁹ N, the weight of nearly a million tonnes.' +
        NOTE + 'k = 8.99 × 10⁹ N m²/C²; point charges in air.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: oil-drop charges (synthetic data)
     ----------------------------------------------------------------------- */
  FIG['fig-em1-oil'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var noise = 0.08, n = 60, seed = 7;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'em1-oi-n', label: 'Measurement scatter', min: 0.01, max: 0.4, step: 0.01, value: noise, unit: '', onChange: function (x) { noise = x; draw(); } });
    var act = buttons(container, ['Measure 60 new drops'], function () { seed++; draw(); });
    var out = readout(container);
    function draw() {
      setVal(container, 'em1-oi-n', '±' + Math.round(noise * 100) + '% of e');
      var r = rng(seed), q = [];
      for (var i = 0; i < n; i++) { var k = 1 + Math.floor(r() * 6), g = Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r()); q.push((k + noise * g) * 1.602); }
      var c = C(), A = newSVG(svgWrap, container, 240, 'Histogram of measured charges on simulated oil drops, clustering at whole multiples of the elementary charge'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 200, x0: 0, x1: 11, y0: 0, y1: 1, xl: 'charge on drop (× 10⁻¹⁹ C)', yl: 'drops', xt: [[0, '0'], [1.6, '1.6'], [3.2, '3.2'], [4.8, '4.8'], [6.4, '6.4'], [8.0, '8.0'], [9.6, '9.6']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var nb = 88, bins = new Array(nb).fill(0), bw = 11 / nb; q.forEach(function (v) { var b = Math.floor(v / bw); if (b >= 0 && b < nb) bins[b]++; });
      var mx = Math.max.apply(null, bins); o.y1 = mx * 1.15; o.yt = [[0, '0'], [mx, '' + mx]];
      var ax = plotAxes(svg, c, fs, o);
      for (var k = 1; k <= 6; k++) el('line', { x1: ax.X(k * 1.602), y1: o.T, x2: ax.X(k * 1.602), y2: o.B, stroke: RED, 'stroke-dasharray': '3 4', 'stroke-opacity': 0.6 }, svg);
      bins.forEach(function (v, i) { if (v) el('rect', { x: ax.X(i * bw) + 0.5, y: ax.Y(v), width: Math.max(1, ax.X(bw) - ax.X(0) - 1), height: ax.Y(0) - ax.Y(v), fill: BLUE, 'fill-opacity': 0.8 }, svg); });
      out.innerHTML = 'Each simulated drop carries a few extra electrons, picked at random from 1 to 6, and its charge is measured with a scatter of ±' + Math.round(noise * 100) + '% of e. ' + (noise < 0.2 ? 'The measurements fall into clear clusters at whole multiples of <strong>1.602 × 10⁻¹⁹ C</strong> (dashed lines) and never in between: charge comes in lumps.' : 'With this much scatter the clusters blur together, and it is hard to see that charge comes in lumps. Millikan needed careful, repeated timing of each drop to beat it.') + ' In Millikan’s experiment, tiny oil drops falling between two charged plates were balanced or driven upwards by the electric field; from their speeds he calculated their charges. Every charge ever measured on a free particle is a whole multiple of e.' +
        NOTE + 'Synthetic data generated by the page, not Millikan’s measurements.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-em1'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The word “electricity” comes from the Greek for…', options: ['Amber', 'Lightning', 'Iron', 'Spark'], answer: 0, explanation: 'ēlektron.' },
      { question: 'Like charges…', options: ['Repel', 'Attract', 'Ignore each other', 'Cancel gravity'], answer: 0, explanation: 'Unlike charges attract.' },
      { question: 'Rubbing a balloon on hair…', options: ['Separates charge', 'Creates charge from nothing', 'Destroys charge', 'Makes protons move'], answer: 0, explanation: 'Electrons move; total stays zero.' },
      { question: 'Who discovered that electricity can be conducted along threads?', options: ['Stephen Gray', 'Coulomb', 'Newton', 'Millikan'], answer: 0, explanation: '1729.' },
      { question: 'Doubling the distance between two charges makes the force…', options: ['Four times smaller', 'Twice as small', 'Twice as large', 'Unchanged'], answer: 0, explanation: 'Inverse square.' },
      { question: 'In a metal, the charges that move are…', options: ['Electrons', 'Protons', 'Nuclei', 'Neutrons'], answer: 0, explanation: 'Free electrons.' },
      { question: 'A charged balloon attracts neutral paper because…', options: ['It induces separated charge in the paper', 'Paper is magnetic', 'Gravity', 'Air pressure'], answer: 0, explanation: 'The near side gets opposite charge.' },
      { question: 'The elementary charge is about…', options: ['1.6 × 10⁻¹⁹ C', '1 C', '9 × 10⁹ C', '6 × 10²³ C'], answer: 0, explanation: 'Millikan.' },
      { question: 'Charging by induction leaves the object with charge…', options: ['Opposite to the rod', 'The same as the rod', 'Zero', 'Random'], answer: 0, explanation: 'Electrons escape to ground.' },
      { question: 'Franklin argued that charge is…', options: ['Conserved', 'Created by rubbing', 'Destroyed by sparks', 'Only negative'], answer: 0, explanation: 'Moved, not made.' }
    ]);
  };
})();
