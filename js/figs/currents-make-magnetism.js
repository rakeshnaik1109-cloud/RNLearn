/* ==========================================================================
   RNLearn — Electricity and Magnetism | Currents Make Magnetism, Part 6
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
  var SER_PART = 6;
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
    { name: 'The great discovery', color: '#dc2626' },
    { name: 'Electromagnets', color: '#b45309' },
    { name: 'Motors', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1820', icon: '🧭', era: 0, sec: 3, title: 'Ørsted’s needle', text: 'Hans Christian Ørsted finds that a wire carrying current deflects a nearby compass needle.' },
    { year: '1820', icon: '📏', era: 0, sec: 4, title: 'Biot and Savart', text: 'Jean-Baptiste Biot and Félix Savart measure how the magnetic field of a wire falls with distance.' },
    { year: '1820', icon: '↔️', era: 0, sec: 5, title: 'Ampère’s forces', text: 'André-Marie Ampère shows that parallel currents attract and opposite currents repel, and later develops a full mathematical theory.' },
    { year: '1821', icon: '🔄', era: 2, sec: 7, title: 'Electromagnetic rotation', text: 'Michael Faraday makes a current-carrying wire rotate continuously around a magnet: the first electric motor.' },
    { year: '1825', icon: '🧲', era: 1, sec: 6, title: 'The electromagnet', text: 'William Sturgeon winds wire around a varnished iron horseshoe and lifts several kilograms.' },
    { year: '1831', icon: '🏋️', era: 1, sec: 6, title: 'Henry’s magnets', text: 'Joseph Henry, using many turns of insulated wire, builds electromagnets lifting hundreds of kilograms.' },
    { year: '1837', icon: '⚙️', era: 2, sec: 7, title: 'Motor patent', text: 'Thomas Davenport, a Vermont blacksmith, patents an electric motor.' }
  ];
  FIG['fig-em6-timeline'] = function (figEl) {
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
     Figure: the field of straight wires
     ----------------------------------------------------------------------- */
  FIG['fig-em6-wire'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var k = 0, I = 5, d = 4;
    var CF = ['One wire', 'Two wires, same direction', 'Two wires, opposite directions'];
    var svgWrap = div('', container);
    var act = buttons(container, CF, function (i) { k = i; act(i); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'em6-wi-i', label: 'Current', min: 1, max: 20, step: 1, value: I, unit: ' A', onChange: function (x) { I = x; draw(); } });
    FIG.slider(ctr, { id: 'em6-wi-d', label: 'Separation', min: 1, max: 10, step: 0.5, value: d, unit: ' cm', onChange: function (x) { d = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'em6-wi-i', I + ' A'); setVal(container, 'em6-wi-d', d + ' cm');
      var c = C(), A = newSVG(svgWrap, container, 260, 'Cross-section of current-carrying wires with circular magnetic field lines and compass needles around them'), svg = A.svg, fs = A.fs, W = A.W;
      var S = Math.min(W / 22, 26), cx = W / 2, cy = 130, Wr = k === 0 ? [[0, 1]] : [[-d / 2, 1], [d / 2, k === 1 ? 1 : -1]];
      function B(x, y) { var bx = 0, by = 0; Wr.forEach(function (w) { var dx = x - w[0], dy = y, r2 = dx * dx + dy * dy + 0.05; bx += -w[1] * dy / r2; by += w[1] * dx / r2; }); return [bx, by]; }
      var step = W < 560 ? 1.6 : 1.3, xm = W / 2 / S, ym = 130 / S;
      for (var gx = -Math.floor(xm / step) * step; gx <= xm; gx += step) for (var gy = -Math.floor(ym / step) * step; gy <= ym; gy += step) {
        if (Wr.some(function (w) { return Math.hypot(gx - w[0], gy) < 0.9; })) continue;
        var b = B(gx, gy), m = Math.hypot(b[0], b[1]); if (m < 1e-4) continue; var ux = b[0] / m, uy = b[1] / m, l = step * S * 0.36, X = cx + gx * S, Y = cy - gy * S, op = Math.min(1, 0.2 + 0.4 * Math.log10(1 + m * 8));
        el('line', { x1: X - ux * l, y1: Y + uy * l, x2: X, y2: Y, stroke: BLUE, 'stroke-width': 2.2, 'stroke-opacity': op }, svg);
        el('line', { x1: X, y1: Y, x2: X + ux * l, y2: Y - uy * l, stroke: RED, 'stroke-width': 2.2, 'stroke-opacity': op }, svg);
      }
      Wr.forEach(function (w) { var X = cx + w[0] * S; el('circle', { cx: X, cy: cy, r: 11, fill: AMBER, stroke: c.ink }, svg); if (w[1] > 0) { el('circle', { cx: X, cy: cy, r: 3, fill: c.ink }, svg); } else { el('line', { x1: X - 6, y1: cy - 6, x2: X + 6, y2: cy + 6, stroke: c.ink, 'stroke-width': 2 }, svg); el('line', { x1: X - 6, y1: cy + 6, x2: X + 6, y2: cy - 6, stroke: c.ink, 'stroke-width': 2 }, svg); } });
      if (k > 0) { var dir = k === 1 ? 1 : -1, X1 = cx - d / 2 * S, X2 = cx + d / 2 * S; arrow(svg, X1 - 14, cy + 30, X1 - 14 + dir * 22, cy + 30, PURPLE, 2.5, 7); arrow(svg, X2 + 14, cy + 30, X2 + 14 - dir * 22, cy + 30, PURPLE, 2.5, 7); }
      var Bw = MU0 * I / (2 * Math.PI * 0.01), F = MU0 * I * I / (2 * Math.PI * d / 100);
      out.innerHTML = 'Each wire carries ' + I + ' A ' + (k === 2 ? '(dot: out of the screen; cross: into it)' : 'out of the screen') + '. The magnetic field circles the wire: point your right thumb along the current and your fingers curl the way the field goes. Its strength falls as 1/r: B = μ₀I/(2πr), which is ' + eng(Bw, 'T') + ' at 1 cm, ' + (Bw / 5e-5 > 1 ? (Bw / 5e-5).toFixed(1) + ' times' : (100 * Bw / 5e-5).toFixed(0) + '% of') + ' the Earth’s field. ' + (k === 0 ? 'This is what Ørsted saw deflect his compass needle in 1820.' : 'Each wire sits in the other’s field and feels a force: ' + (k === 1 ? '<strong>parallel currents attract</strong>' : '<strong>opposite currents repel</strong>') + ', with a force of ' + eng(F, 'N') + ' per metre of wire (purple arrows). From 1948 to 2019 this force defined the ampere.') +
        NOTE + 'Ideal infinitely long straight wires, cross-section view.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: a coil and its field
     ----------------------------------------------------------------------- */
  FIG['fig-em6-coil'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var n = 6, I = 2, core = 0;
    var svgWrap = div('', container);
    var act = buttons(container, ['Air core', 'Iron core'], function (i) { core = i; act(i); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'em6-co-n', label: 'Turns shown', min: 1, max: 12, step: 1, value: n, unit: '', onChange: function (x) { n = x; draw(); } });
    FIG.slider(ctr, { id: 'em6-co-i', label: 'Current', min: 0.5, max: 5, step: 0.5, value: I, unit: ' A', onChange: function (x) { I = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'em6-co-n', n); setVal(container, 'em6-co-i', I + ' A');
      var c = C(), A = newSVG(svgWrap, container, 270, 'Cross-section of a coil of wire, with magnetic field lines passing through it and looping round outside'), svg = A.svg, fs = A.fs, W = A.W;
      var S = Math.min(W / 12, 46), cx = W / 2, cy = 135, len = Math.max(0.4, n * 0.45), a = 1;
      var Wr = []; for (var i = 0; i < n; i++) { var x = n === 1 ? 0 : -len / 2 + len * i / (n - 1); Wr.push([x, a, 1]); Wr.push([x, -a, -1]); }
      function B(x, y) { var bx = 0, by = 0; Wr.forEach(function (w) { var dx = x - w[0], dy = y - w[1], r2 = dx * dx + dy * dy + 0.01; bx += -w[2] * dy / r2; by += w[2] * dx / r2; }); return [bx, by]; }
      if (core) el('rect', { x: cx - (len / 2 + 0.3) * S, y: cy - 0.75 * S, width: (len + 0.6) * S, height: 1.5 * S, fill: c.faint, 'fill-opacity': 0.4, rx: 4 }, svg);
      var xm = W / 2 / S + 0.5, ym = 135 / S + 0.5;
      [-0.7, -0.35, 0, 0.35, 0.7].forEach(function (y0) {
        [1, -1].forEach(function (sg2) {
          var x = 0, y = y0, d = 'M' + (cx + x * S).toFixed(1) + ' ' + (cy - y * S).toFixed(1);
          for (var s2 = 0; s2 < 1500; s2++) { var b = B(x, y), m = Math.hypot(b[0], b[1]); x += sg2 * 0.025 * b[0] / m; y += sg2 * 0.025 * b[1] / m; d += ' L' + (cx + x * S).toFixed(1) + ' ' + (cy - y * S).toFixed(1); if (Math.abs(x) > xm || Math.abs(y) > ym) break; if (s2 > 60 && Math.hypot(x, y - y0) < 0.03) break; if (Wr.some(function (w) { return Math.hypot(x - w[0], y - w[1]) < 0.08; })) break; }
          el('path', { d: d, fill: 'none', stroke: PURPLE, 'stroke-width': 1.6, 'stroke-opacity': 0.75 }, svg);
        });
      });
      Wr.forEach(function (w) { var X = cx + w[0] * S, Y = cy - w[1] * S; el('circle', { cx: X, cy: Y, r: 7, fill: AMBER, stroke: c.ink }, svg); if (w[2] > 0) el('circle', { cx: X, cy: Y, r: 2, fill: c.ink }, svg); else { el('line', { x1: X - 4, y1: Y - 4, x2: X + 4, y2: Y + 4, stroke: c.ink, 'stroke-width': 1.5 }, svg); el('line', { x1: X - 4, y1: Y + 4, x2: X + 4, y2: Y - 4, stroke: c.ink, 'stroke-width': 1.5 }, svg); } });
      txt(svg, cx + (len / 2 + 1.1) * S, cy + 4, 'N', { size: fs(14), fill: RED, weight: 700 }); txt(svg, cx - (len / 2 + 1.1) * S, cy + 4, 'S', { size: fs(14), fill: BLUE, weight: 700 });
      var nper = 1000, Bc = MU0 * nper * I * (core ? 1000 : 1), Bc2 = Math.min(Bc, core ? 1.8 : Bc);
      out.innerHTML = 'A coil, or <strong>solenoid</strong>, adds up the fields of many loops: inside, they reinforce into a strong, nearly uniform field along the axis, and outside the field loops round just like a bar magnet’s, with a north pole at one end. For a long coil with 1000 turns per metre carrying ' + I + ' A, B = μ₀nI = <strong>' + eng(MU0 * nper * I, 'T') + '</strong> inside. ' + (core ? 'An iron core multiplies this hundreds or thousands of times, because the coil’s field lines up the iron’s domains (Part 5): up to about <strong>' + eng(Bc2, 'T') + '</strong>, where the iron saturates. Switch off the current and a soft iron core loses its magnetism: an <strong>electromagnet</strong>.' : 'Add an iron core to see how an electromagnet works.') +
        NOTE + 'Field lines computed exactly for the wires in this two-dimensional cross-section; the core is drawn but its effect on the field lines is not.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: force on a current in a field
     ----------------------------------------------------------------------- */
  FIG['fig-em6-force'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var I = 3, B = 0.5, th = 90, rev = 0;
    var svgWrap = div('', container);
    var act = buttons(container, ['Current to the right', 'Current to the left'], function (i) { rev = i; act(i); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'em6-fo-i', label: 'Current', min: 0, max: 10, step: 0.5, value: I, unit: ' A', onChange: function (x) { I = x; draw(); } });
    FIG.slider(ctr, { id: 'em6-fo-b', label: 'Magnetic field', min: 0, max: 1, step: 0.05, value: B, unit: ' T', onChange: function (x) { B = x; draw(); } });
    FIG.slider(ctr, { id: 'em6-fo-t', label: 'Angle between wire and field', min: 0, max: 90, step: 5, value: th, unit: '°', onChange: function (x) { th = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'em6-fo-i', I + ' A'); setVal(container, 'em6-fo-b', B.toFixed(2) + ' T'); setVal(container, 'em6-fo-t', th + '°');
      var L = 0.1, F = B * I * L * Math.sin(th * Math.PI / 180), sgn = rev ? -1 : 1;
      var c = C(), A = newSVG(svgWrap, container, 230, 'A wire between the poles of a magnet, with the force on it shown as an arrow'), svg = A.svg, fs = A.fs, W = A.W;
      var cx = W / 2, cy = 115, pw = Math.min(W * 0.6, 360);
      el('rect', { x: cx - pw / 2, y: 14, width: pw, height: 34, fill: RED, 'fill-opacity': 0.8, rx: 4 }, svg); txt(svg, cx, 37, 'N', { size: fs(14), fill: '#fff', weight: 700 });
      el('rect', { x: cx - pw / 2, y: 182, width: pw, height: 34, fill: BLUE, 'fill-opacity': 0.8, rx: 4 }, svg); txt(svg, cx, 205, 'S', { size: fs(14), fill: '#fff', weight: 700 });
      for (var i = 0; i < 7; i++) { var x = cx - pw / 2 + pw * (i + 0.5) / 7; if (B > 0) arrow(svg, x, 52, x, 178, c.faint, 1.2, 5); }
      var a = th * Math.PI / 180, wl = Math.min(W * 0.42, 260), dx = Math.sin(a) * wl / 2, dy = Math.cos(a) * wl / 2;
      el('line', { x1: cx - dx, y1: cy + dy, x2: cx + dx, y2: cy - dy, stroke: AMBER, 'stroke-width': 6, 'stroke-linecap': 'round' }, svg);
      arrow(svg, cx - sgn * dx * 0.6, cy + sgn * dy * 0.6, cx + sgn * dx * 0.2, cy - sgn * dy * 0.2, c.ink, 2, 7);
      var fl = Math.min(70, F * 300);
      if (fl > 2) { var sym = sgn < 0; el('circle', { cx: cx + 60, cy: cy + 30, r: 11, fill: 'none', stroke: PURPLE, 'stroke-width': 2.5 }, svg); if (sym) el('circle', { cx: cx + 60, cy: cy + 30, r: 3.5, fill: PURPLE }, svg); else { el('line', { x1: cx + 53, y1: cy + 23, x2: cx + 67, y2: cy + 37, stroke: PURPLE, 'stroke-width': 2.5 }, svg); el('line', { x1: cx + 53, y1: cy + 37, x2: cx + 67, y2: cy + 23, stroke: PURPLE, 'stroke-width': 2.5 }, svg); } txt(svg, cx + 78, cy + 35, 'force ' + (sym ? 'out of screen' : 'into screen'), { size: fs(10), fill: PURPLE, anchor: 'start', weight: 600 }); }
      out.innerHTML = 'A wire carrying current through a magnetic field feels a force F = BIL sin θ, at right angles to both the wire and the field. For 10 cm of wire carrying ' + I + ' A in ' + B.toFixed(2) + ' T at ' + th + '°, F = <strong>' + eng(F, 'N') + '</strong>' + (F > 0 ? ', pushing ' + (sgn > 0 ? 'into' : 'out of') + ' the screen' : '') + '. The force is greatest when the wire crosses the field at right angles and zero when it lies along it. Reverse the current and the force reverses. This is the Lorentz force of Part 5 acting on all the moving electrons in the wire, and it drives every electric motor and loudspeaker.' +
        NOTE + 'Uniform field between the poles; edge effects ignored.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the DC motor
     ----------------------------------------------------------------------- */
  FIG['fig-em6-motor'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var ang = 30, comm = 1;
    var svgWrap = div('', container);
    var act = buttons(container, ['With commutator', 'Without commutator'], function (i) { comm = i === 0 ? 1 : 0; act(i); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'em6-mo-a', label: 'Coil angle', min: 0, max: 360, step: 5, value: ang, unit: '°', onChange: function (x) { ang = x; draw(); } });
    var out = readout(container);
    function tq(a) { var t = Math.cos(a * Math.PI / 180); return comm ? Math.abs(t) : t; }
    function draw() {
      setVal(container, 'em6-mo-a', ang + '°');
      var c = C(), A = newSVG(svgWrap, container, 250, 'End view of a rectangular coil between magnet poles, and a graph of the turning force against coil angle'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var cx = nar ? W / 2 : W * 0.25, cy = nar ? 70 : 120, R = nar ? 40 : 60;
      el('rect', { x: cx - R - 40, y: cy - 34, width: 24, height: 68, fill: RED, 'fill-opacity': 0.8 }, svg); txt(svg, cx - R - 28, cy + 5, 'N', { size: fs(12), fill: '#fff', weight: 700 });
      el('rect', { x: cx + R + 16, y: cy - 34, width: 24, height: 68, fill: BLUE, 'fill-opacity': 0.8 }, svg); txt(svg, cx + R + 28, cy + 5, 'S', { size: fs(12), fill: '#fff', weight: 700 });
      var a = ang * Math.PI / 180, x1 = cx + R * Math.sin(a), y1 = cy - R * Math.cos(a), x2 = cx - R * Math.sin(a), y2 = cy + R * Math.cos(a);
      el('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: c.faint, 'stroke-width': 3, 'stroke-dasharray': '4 3' }, svg);
      var flip = comm && Math.cos(a) < 0 ? -1 : 1;
      [[x1, y1, 1], [x2, y2, -1]].forEach(function (p) { var s = p[2] * flip; el('circle', { cx: p[0], cy: p[1], r: 9, fill: AMBER, stroke: c.ink }, svg); if (s > 0) el('circle', { cx: p[0], cy: p[1], r: 3, fill: c.ink }, svg); else { el('line', { x1: p[0] - 5, y1: p[1] - 5, x2: p[0] + 5, y2: p[1] + 5, stroke: c.ink, 'stroke-width': 1.6 }, svg); el('line', { x1: p[0] - 5, y1: p[1] + 5, x2: p[0] + 5, y2: p[1] - 5, stroke: c.ink, 'stroke-width': 1.6 }, svg); } arrow(svg, p[0], p[1] - s * 12, p[0], p[1] - s * 36, PURPLE, 2.2, 6); });
      var o = nar ? { L: 50, R: W - 14, T: 150, B: 220 } : { L: W * 0.5 + 40, R: W - 14, T: 20, B: 200 };
      o.x0 = 0; o.x1 = 360; o.y0 = -1.1; o.y1 = 1.1; o.xl = 'coil angle (degrees)'; o.yl = 'turning force'; o.xt = [[0, '0'], [90, '90'], [180, '180'], [270, '270'], [360, '360']]; o.yt = [[-1, '−'], [0, '0'], [1, '+']];
      var ax = plotAxes(svg, c, fs, o);
      el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.faint }, svg);
      fplot(svg, ax, o, tq, { stroke: PURPLE, 'stroke-width': 2.4 }, 360);
      el('circle', { cx: ax.X(ang), cy: ax.Y(tq(ang)), r: 6, fill: PURPLE }, svg);
      out.innerHTML = 'The field runs from N to S across the coil. Current flows out of the screen on one side of the coil and in on the other, so the two sides are pushed in opposite directions (purple arrows), turning the coil. ' + (comm ? 'Every half turn the <strong>commutator</strong>, a split ring with sliding brushes, reverses the current in the coil, so the turning force always acts the same way round and the coil keeps spinning. Real motors use many coils at different angles to smooth out the dips at 90° and 270°.' : 'Without a commutator the turning force reverses every half turn, so the coil just rocks back and forth about the vertical position.') +
        NOTE + 'Turning force proportional to the cosine of the angle from the field direction; schematic.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-em6'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Ørsted discovered in 1820 that…', options: ['A current deflects a compass', 'Magnets make current', 'Light is electromagnetic', 'Charge is quantised'], answer: 0, explanation: 'The link between electricity and magnetism.' },
      { question: 'The field around a straight wire forms…', options: ['Circles around the wire', 'Straight lines outward', 'Nothing', 'Lines parallel to the wire'], answer: 0, explanation: 'Right-hand rule.' },
      { question: 'The field of a long wire falls as…', options: ['1/r', '1/r²', '1/r³', 'It does not fall'], answer: 0, explanation: 'B = μ₀I/2πr.' },
      { question: 'Two parallel wires with currents in the same direction…', options: ['Attract', 'Repel', 'Do nothing', 'Spin'], answer: 0, explanation: 'Ampère.' },
      { question: 'The field inside a long solenoid is…', options: ['Nearly uniform', 'Zero', 'Circular', 'Strongest at the wires only'], answer: 0, explanation: 'B = μ₀nI.' },
      { question: 'An iron core in a coil…', options: ['Greatly strengthens the field', 'Weakens it', 'Has no effect', 'Reverses it'], answer: 0, explanation: 'Electromagnet.' },
      { question: 'The force on a wire is greatest when it is…', options: ['Perpendicular to the field', 'Parallel to the field', 'Outside the field', 'Cold'], answer: 0, explanation: 'F = BIL sin θ.' },
      { question: 'The commutator in a DC motor…', options: ['Reverses the current every half turn', 'Stores charge', 'Cools the motor', 'Makes the field'], answer: 0, explanation: 'Keeps torque one way.' },
      { question: 'The first electric motor was demonstrated by…', options: ['Faraday, 1821', 'Volta, 1800', 'Edison, 1880', 'Tesla, 1900'], answer: 0, explanation: 'Electromagnetic rotation.' },
      { question: 'A loudspeaker moves because of…', options: ['Force on a current in a magnetic field', 'Static charge', 'Heat', 'Gravity'], answer: 0, explanation: 'Voice coil.' }
    ]);
  };
})();
