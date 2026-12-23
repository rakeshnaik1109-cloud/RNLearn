/* ==========================================================================
   RNLearn — Electricity and Magnetism | Magnets and Magnetic Fields, Part 5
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
  var SER_PART = 5;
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
    { name: 'The compass', color: '#b45309' },
    { name: 'The magnetic Earth', color: '#0e7490' },
    { name: 'Magnetism explained', color: '#dc2626' }
  ];
  var EVENTS = [
    { year: '11th c.', icon: '🧭', era: 0, sec: 3, title: 'Needle compass', text: 'The Chinese scholar Shen Kuo describes a magnetised needle that points south, and notes that it does not point exactly south.' },
    { year: '1269', icon: '✉️', era: 0, sec: 3, title: 'Peregrinus’s letter', text: 'Peter Peregrinus, a French scholar in a military camp in Italy, describes magnetic poles, attraction and repulsion, and how to make a compass.' },
    { year: '1600', icon: '🌍', era: 1, sec: 5, title: 'The Earth is a magnet', text: 'William Gilbert, using a small magnetic sphere he calls a terrella, argues that the Earth itself is a great magnet.' },
    { year: '1895', icon: '🌡️', era: 2, sec: 7, title: 'Curie temperature', text: 'Pierre Curie shows that magnets lose their magnetism above a critical temperature, and how weakly magnetic materials depend on temperature.' },
    { year: '1895', icon: '➰', era: 2, sec: 6, title: 'Lorentz force', text: 'Hendrik Lorentz gives the force on a charge moving through electric and magnetic fields.' },
    { year: '1907', icon: '🧩', era: 2, sec: 7, title: 'Domains', text: 'Pierre Weiss proposes that magnets contain regions in which all the atomic magnets point the same way.' },
    { year: '1984', icon: '🧲', era: 2, sec: 8, title: 'Neodymium magnets', text: 'Masato Sagawa and colleagues announce neodymium–iron–boron magnets, the strongest permanent magnets known.' }
  ];
  FIG['fig-em5-timeline'] = function (figEl) {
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

  function em5B(M, x, y) { var bx = 0, by = 0; M.forEach(function (m) { var dx = x - m[0], dy = y - m[1], r2 = dx * dx + dy * dy + 0.02, r = Math.sqrt(r2), r5 = r2 * r2 * r, mx = Math.cos(m[2]) * m[3], my = Math.sin(m[2]) * m[3], md = mx * dx + my * dy; bx += (3 * dx * md - mx * r2) / r5; by += (3 * dy * md - my * r2) / r5; }); return [bx, by]; }
  function em5Bar(cx, cy, ang, n) { var out = []; for (var i = 0; i < n; i++) { var t = (i + 0.5) / n - 0.5; out.push([cx + 1.4 * t * Math.cos(ang), cy + 1.4 * t * Math.sin(ang), ang, 1 / n]); } return out; }

  /* -----------------------------------------------------------------------
     Figure: bar magnets and compasses
     ----------------------------------------------------------------------- */
  FIG['fig-em5-bar'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var k = 0, ang = 0;
    var CF = ['One bar magnet', 'Opposite poles facing', 'Like poles facing'];
    var svgWrap = div('', container);
    var act = buttons(container, CF, function (i) { k = i; act(i); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'em5-ba-a', label: 'Rotate the (right) magnet', min: 0, max: 360, step: 5, value: ang, unit: '°', onChange: function (x) { ang = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'em5-ba-a', ang + '°');
      var a = ang * Math.PI / 180, M;
      if (k === 0) M = em5Bar(0, 0, a, 8); else M = em5Bar(-1.3, 0, 0, 8).concat(em5Bar(1.3, 0, k === 1 ? a : a + Math.PI, 8));
      var c = C(), A = newSVG(svgWrap, container, 280, 'Compass needles around ' + CF[k].toLowerCase() + ', each pointing along the magnetic field'), svg = A.svg, fs = A.fs, W = A.W;
      var S = Math.min(W / 7, 62), cx = W / 2, cy = 140, xm = W / 2 / S, ym = 140 / S, step = W < 560 ? 0.42 : 0.36;
      for (var gx = -Math.floor(xm / step) * step; gx <= xm; gx += step) for (var gy = -Math.floor(ym / step) * step; gy <= ym; gy += step) {
        if (M.some(function (m) { return Math.hypot(gx - m[0], gy - m[1]) < 0.22; })) continue;
        var B = em5B(M, gx, gy), m = Math.hypot(B[0], B[1]), ux = B[0] / m, uy = B[1] / m, l = step * S * 0.38, X = cx + gx * S, Y = cy - gy * S, op = Math.min(1, 0.25 + 0.25 * Math.log10(1 + m * 20));
        el('line', { x1: X - ux * l, y1: Y + uy * l, x2: X, y2: Y, stroke: BLUE, 'stroke-width': 2.4, 'stroke-opacity': op }, svg);
        el('line', { x1: X, y1: Y, x2: X + ux * l, y2: Y - uy * l, stroke: RED, 'stroke-width': 2.4, 'stroke-opacity': op }, svg);
      }
      function bar(x0, a0) { var hx = 0.7 * Math.cos(a0) * S, hy = -0.7 * Math.sin(a0) * S, px = 0.18 * Math.sin(a0) * S, py = 0.18 * Math.cos(a0) * S, X = cx + x0 * S;
        el('path', { d: 'M' + (X - px) + ' ' + (cy - py) + ' L' + (X + hx - px) + ' ' + (cy + hy - py) + ' L' + (X + hx + px) + ' ' + (cy + hy + py) + ' L' + (X + px) + ' ' + (cy + py) + 'Z', fill: RED }, svg);
        el('path', { d: 'M' + (X - px) + ' ' + (cy - py) + ' L' + (X - hx - px) + ' ' + (cy - hy - py) + ' L' + (X - hx + px) + ' ' + (cy - hy + py) + ' L' + (X + px) + ' ' + (cy + py) + 'Z', fill: BLUE }, svg);
        txt(svg, X + hx * 0.6, cy + hy * 0.6 + 4, 'N', { size: fs(10), fill: '#fff', weight: 700 }); txt(svg, X - hx * 0.6, cy - hy * 0.6 + 4, 'S', { size: fs(10), fill: '#fff', weight: 700 }); }
      if (k === 0) bar(0, a); else { bar(-1.3, 0); bar(1.3, k === 1 ? a : a + Math.PI); }
      out.innerHTML = 'Each small compass needle points along the magnetic field: its red north end points the way a north pole would be pushed. ' + (k === 0 ? 'Around a single bar magnet the field loops from the north pole round to the south pole, much like the electric field of a dipole (Part 2). Cut the magnet in half and you get two smaller magnets, each with both poles: no one has ever found an isolated north or south pole.' : k === 1 ? 'With a north pole facing a south pole, the field runs straight across the gap and the magnets attract. Rotate the right-hand magnet to feel how the force changes.' : 'With like poles facing, the fields push against each other: midway between them the field cancels, and the magnets repel.') +
        NOTE + 'Field of each magnet computed as a line of eight small dipoles in a two-dimensional slice.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Earth's magnetic field and dip angle
     ----------------------------------------------------------------------- */
  FIG['fig-em5-earth'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lat = 30;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'em5-ea-l', label: 'Magnetic latitude', min: -90, max: 90, step: 1, value: lat, unit: '°', onChange: function (x) { lat = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'em5-ea-l', Math.abs(lat) + '° ' + (lat > 0 ? 'N' : lat < 0 ? 'S' : ''));
      var L = lat * Math.PI / 180, dip = Math.atan(2 * Math.tan(L)), Bt = Math.sqrt(1 + 3 * Math.sin(L) * Math.sin(L));
      var c = C(), A = newSVG(svgWrap, container, 280, 'The Earth with its dipole field lines, a marker at the chosen latitude, and a dip needle showing the angle of the field below the horizontal'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var cx = nar ? W / 2 : W * 0.38, cy = nar ? 120 : 140, R = nar ? 48 : 70;
      [1.5, 2.2, 3.2, 4.5].forEach(function (Lv) { if (Lv * R > (nar ? W / 2 : W * 0.38) + 20) return; var d = ''; for (var i = 0; i <= 120; i++) { var th = -Math.PI / 2 + Math.PI * i / 120, rr = Lv * Math.cos(th) * Math.cos(th); if (rr < 1) continue; var x = rr * Math.cos(th), y = rr * Math.sin(th); d += (d ? ' L' : 'M') + (cx + x * R).toFixed(1) + ' ' + (cy - y * R).toFixed(1); } el('path', { d: d, fill: 'none', stroke: PURPLE, 'stroke-opacity': 0.5 }, svg); var d2 = d.replace(/([ML])(-?[\d.]+) /g, function (m, a, b) { return a + (2 * cx - parseFloat(b)).toFixed(1) + ' '; }); el('path', { d: d2, fill: 'none', stroke: PURPLE, 'stroke-opacity': 0.5 }, svg); });
      el('circle', { cx: cx, cy: cy, r: R, fill: TEAL, 'fill-opacity': 0.3, stroke: TEAL }, svg);
      txt(svg, cx, cy - R - 6, 'geographic north (a magnetic south pole)', { size: fs(9), fill: c.ink2 });
      var px = cx + R * Math.cos(L), py = cy - R * Math.sin(L);
      el('circle', { cx: px, cy: py, r: 5, fill: AMBER }, svg);
      var nx = nar ? W / 2 : W * 0.78, ny = nar ? 245 : 140, nl = nar ? 24 : 50;
      var hx = -Math.sin(L), hy = Math.cos(L);
      el('line', { x1: nx - nl * 1.3, y1: ny, x2: nx + nl * 1.3, y2: ny, stroke: c.faint, 'stroke-dasharray': '4 3' }, svg);
      var dx = Math.cos(dip), dy = -Math.sin(dip);
      el('line', { x1: nx - dx * nl, y1: ny - dy * nl, x2: nx, y2: ny, stroke: BLUE, 'stroke-width': 4 }, svg); el('line', { x1: nx, y1: ny, x2: nx + dx * nl, y2: ny + dy * nl, stroke: RED, 'stroke-width': 4 }, svg);
      if (!nar) txt(svg, nx, ny + nl + 26, 'dip needle (facing magnetic north)', { size: fs(10), fill: c.ink2 });
      out.innerHTML = 'At magnetic latitude ' + Math.abs(lat) + '°' + (lat > 0 ? ' N' : lat < 0 ? ' S' : '') + ' a freely pivoted needle dips <strong>' + Math.abs(dip * 180 / Math.PI).toFixed(0) + '°</strong> ' + (dip > 0.01 ? 'below' : dip < -0.01 ? 'above' : 'from') + ' the horizontal (tan of dip = 2 tan of latitude), and the field strength is ' + Bt.toFixed(2) + ' times its value at the magnetic equator, roughly 30 to 60 microtesla in all. Gilbert found the same pattern with a needle near his terrella, and concluded that the Earth is a giant magnet. The north end of a compass points north because the pole near geographic north is, magnetically, a south pole.' +
        NOTE + 'Ideal dipole field aligned with the spin axis; the real field is tilted by about 10°, irregular and slowly changing.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: charged particles in a magnetic field
     ----------------------------------------------------------------------- */
  FIG['fig-em5-lorentz'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var B = 1, v = 1, Ef = 0;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'em5-lo-b', label: 'Magnetic field', min: 0, max: 2, step: 0.05, value: B, unit: '', onChange: function (x) { B = x; draw(); } });
    FIG.slider(ctr, { id: 'em5-lo-v', label: 'Speed', min: 0.3, max: 2, step: 0.05, value: v, unit: '', onChange: function (x) { v = x; draw(); } });
    FIG.slider(ctr, { id: 'em5-lo-e', label: 'Electric field (downward)', min: 0, max: 1, step: 0.05, value: Ef, unit: '', onChange: function (x) { Ef = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'em5-lo-b', B.toFixed(2)); setVal(container, 'em5-lo-v', v.toFixed(2)); setVal(container, 'em5-lo-e', Ef.toFixed(2));
      var c = C(), A = newSVG(svgWrap, container, 260, 'Paths of a positive particle, a negative particle and a heavier positive particle entering a magnetic field pointing into the screen'), svg = A.svg, fs = A.fs, W = A.W;
      var S = Math.min(W / 8, 55), x0 = Math.max(40, W * 0.22), y0 = 130;
      for (var gx = 60; gx < W; gx += 40) for (var gy = 20; gy < 250; gy += 40) if (B > 0) txt(svg, gx, gy + 4, '×', { size: fs(11), fill: c.faint });
      var P = [['proton', 1, 1, RED], ['electron (scaled)', -1, 1, BLUE], ['heavier ion', 1, 3, GREEN]];
      P.forEach(function (p) {
        var x = 0, y = 0, vx = v, vy = 0, d = 'M' + x0 + ' ' + y0, dt = 0.01;
        for (var i = 0; i < 4000; i++) { var ax = -p[1] * (vy * B) / p[2], ay = p[1] * (vx * B - Ef) / p[2]; vx += ax * dt; vy += ay * dt; x += vx * dt; y += vy * dt; var X = x0 + x * S, Y = y0 - y * S; d += ' L' + X.toFixed(1) + ' ' + Y.toFixed(1); if (X > W + 20 || X < -20 || Y < -20 || Y > 280) break; }
        el('path', { d: d, fill: 'none', stroke: p[3], 'stroke-width': 2.2 }, svg);
      });
      el('circle', { cx: x0, cy: y0, r: 5, fill: c.ink }, svg);
      [[RED, 'positive'], [BLUE, 'negative'], [GREEN, 'heavy positive']].forEach(function (l, i) { legend(svg, [l], W - 120, 14 + i * 16, fs, c); });
      var r = B > 0 ? v / B : Infinity;
      out.innerHTML = 'A magnetic field (crosses: pointing into the screen) pushes on a moving charge with a force qv × B, at right angles to both its velocity and the field. It changes the direction of motion but never the speed, so the particle moves in a circle of radius r = mv/(qB)' + (isFinite(r) ? ' (here ' + r.toFixed(2) + ' units for the proton)' : '') + '. Opposite charges curve opposite ways, and heavier particles curve less: the principle of the mass spectrometer, and of the particle tracks in bubble chambers.' + (Ef > 0 ? ' With an electric field added as well, the circles become drifting loops. When qE = qvB exactly, a particle of speed E/B passes straight through: a velocity filter, as in Thomson’s measurement of the electron (Part 1).' : ' Add an electric field to see combined motion.') +
        NOTE + 'Numerical integration of the Lorentz force F = q(E + v × B) in arbitrary units; the electron’s mass is scaled up to keep the circles comparable.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: domains and hysteresis
     ----------------------------------------------------------------------- */
  FIG['fig-em5-hyst'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var H = 0, hist = [[0, 0]], Mcur = 0, kind = 0, ND = 400, st = [], A0 = [], B0 = [];
    var MAT = [['Hard (permanent magnet)', 0.55], ['Soft (transformer iron)', 0.08]];
    var svgWrap = div('', container);
    var act = buttons(container, MAT.map(function (m) { return m[0]; }), function (i) { kind = i; act(i); reset(); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'em5-hy-h', label: 'Applied field', min: -1, max: 1, step: 0.02, value: H, unit: '', onChange: function (x) { sweep(x); draw(); } });
    var b2 = div('', container); b2.style.cssText = ROW_CSS; btn('Cycle the field', b2).addEventListener('click', function () { reset(); sweep(1); sweep(-1); sweep(1); container.querySelector('#em5-hy-h').value = H; draw(); });
    btn('Demagnetise', b2).addEventListener('click', function () { reset(); container.querySelector('#em5-hy-h').value = 0; draw(); });
    var out = readout(container);
    function reset() {
      var r = rng(11 + kind), hc = MAT[kind][1]; H = 0; st = []; A0 = []; B0 = [];
      for (var i = 0; i < ND; i++) { var cc = (r() - 0.5) * 0.5, w = hc * (0.5 + r()); A0.push(cc + w); B0.push(cc - w); st.push(i % 2 ? 1 : -1); }
      for (i = ND - 1; i > 0; i--) { var k = Math.floor(r() * (i + 1)), t = st[i]; st[i] = st[k]; st[k] = t; }
      Mcur = st.reduce(function (a, b) { return a + b; }, 0) / ND; hist = [[0, Mcur]];
    }
    function sweep(h) {
      var n = Math.max(1, Math.ceil(Math.abs(h - H) / 0.01)), h0 = H;
      for (var q = 1; q <= n; q++) { var hh = h0 + (h - h0) * q / n; for (var i = 0; i < ND; i++) { if (hh > A0[i]) st[i] = 1; else if (hh < B0[i]) st[i] = -1; } Mcur = st.reduce(function (a, b) { return a + b; }, 0) / ND; hist.push([hh, Mcur]); }
      H = h;
    }
    reset();
    function draw() {
      setVal(container, 'em5-hy-h', H.toFixed(2));
      var nar0 = (svgWrap.clientWidth || container.clientWidth || 700) < 560;
      var c = C(), A = newSVG(svgWrap, container, nar0 ? 330 : 260, 'A grid of magnetic domains and a graph of magnetisation against applied field, tracing a hysteresis loop'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var gw = nar ? W - 20 : 220, gx = 10, gy = 14, n = 8, cs = gw / n, gh = nar ? 70 : 220, rows = Math.round(gh / cs);
      for (var j = 0; j < rows; j++) for (var i = 0; i < n; i++) {
        var dir = st[(j * n + i) % ND], x = gx + i * cs, y = gy + j * cs;
        el('rect', { x: x, y: y, width: cs - 1, height: cs - 1, fill: dir > 0 ? RED : BLUE, 'fill-opacity': 0.3 }, svg);
        arrow(svg, x + cs / 2 - dir * cs * 0.3, y + cs / 2, x + cs / 2 + dir * cs * 0.3, y + cs / 2, dir > 0 ? RED : BLUE, 1.6, 4);
      }
      var o = { L: nar ? 50 : gx + gw + 70, R: W - 14, T: nar ? gy + rows * cs + 14 : 14, B: 226, x0: -1, x1: 1, y0: -1.1, y1: 1.1, xl: 'applied field', yl: 'magnetisation', xt: [[-1, '−'], [0, '0'], [1, '+']], yt: [[-1, '−sat'], [0, '0'], [1, '+sat']] };
      if (nar) { o.B = 300; o.T = gy + rows * cs + 16; }
      var ax = plotAxes(svg, c, fs, o);
      el('line', { x1: ax.X(0), y1: o.T, x2: ax.X(0), y2: o.B, stroke: c.faint }, svg); el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.faint }, svg);
      var d = ''; hist.forEach(function (p, i) { d += (i ? ' L' : 'M') + ax.X(p[0]).toFixed(1) + ' ' + ax.Y(p[1]).toFixed(1); });
      el('path', { d: d, fill: 'none', stroke: PURPLE, 'stroke-width': 2.4 }, svg);
      el('circle', { cx: ax.X(H), cy: ax.Y(Mcur), r: 6, fill: PURPLE }, svg);
      out.innerHTML = 'A ferromagnet is divided into <strong>domains</strong>, each fully magnetised in one direction. Unmagnetised, the domains point every which way and cancel. An applied field grows the domains that line up with it, until the material is saturated. Turn the field off and a <strong>' + (kind === 0 ? 'hard' : 'soft') + '</strong> magnet ' + (kind === 0 ? 'keeps most of its magnetisation: a permanent magnet. A large reverse field is needed to flip it, so the loop is wide.' : 'loses most of it again: the loop is narrow, so little energy is lost each cycle, ideal for transformer cores and electromagnets.') + ' This lagging behind the field is <strong>hysteresis</strong>, and the area of the loop is the energy turned to heat each cycle. Try “Cycle the field”.' +
        NOTE + 'Schematic model; real loops depend on the material and its history.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-em5'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Cutting a bar magnet in half gives…', options: ['Two magnets, each with N and S', 'A north and a south pole', 'Two non-magnets', 'One magnet and dust'], answer: 0, explanation: 'No monopoles.' },
      { question: 'A compass’s north end points north because…', options: ['A magnetic south pole lies near geographic north', 'The North Pole is iron', 'Of gravity', 'Of the Sun'], answer: 0, explanation: 'Opposites attract.' },
      { question: 'Gilbert’s terrella was…', options: ['A magnetic sphere modelling the Earth', 'A telescope', 'A battery', 'A compass rose'], answer: 0, explanation: '1600.' },
      { question: 'A dip needle at the magnetic pole points…', options: ['Straight down', 'Horizontally', 'Up', 'East'], answer: 0, explanation: 'Dip 90°.' },
      { question: 'The magnetic force on a moving charge…', options: ['Is perpendicular to its velocity', 'Speeds it up', 'Is along the field', 'Is zero always'], answer: 0, explanation: 'Changes direction only.' },
      { question: 'A charged particle in a uniform field moves in…', options: ['A circle (or helix)', 'A straight line', 'A parabola', 'A square'], answer: 0, explanation: 'r = mv/qB.' },
      { question: 'Magnetic domains are…', options: ['Regions magnetised in one direction', 'Single atoms', 'Holes in metal', 'Electric charges'], answer: 0, explanation: 'Weiss, 1907.' },
      { question: 'Above the Curie temperature a magnet…', options: ['Loses its permanent magnetism', 'Gets stronger', 'Melts', 'Becomes a superconductor'], answer: 0, explanation: 'Thermal disorder wins.' },
      { question: 'A permanent magnet needs a hysteresis loop that is…', options: ['Wide', 'Narrow', 'Absent', 'Circular'], answer: 0, explanation: 'Hard magnet.' },
      { question: 'The strongest permanent magnets are made of…', options: ['Neodymium–iron–boron', 'Pure copper', 'Aluminium', 'Glass'], answer: 0, explanation: '1984.' }
    ]);
  };
})();
