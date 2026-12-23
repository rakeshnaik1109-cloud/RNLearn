/* ==========================================================================
   RNLearn — Electricity and Magnetism | Electric Fields and Potential, Part 2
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
  var SER_PART = 2;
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
    { name: 'Inverse squares', color: '#2563eb' },
    { name: 'Mathematics of fields', color: '#7c3aed' },
    { name: 'Faraday’s fields', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1773', icon: '🔵', era: 0, sec: 6, title: 'Cavendish’s spheres', text: 'Henry Cavendish finds no charge on an inner sphere inside a charged outer sphere, confirming the inverse-square law; he never publishes it.' },
    { year: '1785', icon: '⚖️', era: 0, sec: 3, title: 'Coulomb’s law', text: 'Coulomb measures the inverse-square electric force directly with a torsion balance.' },
    { year: '1813', icon: '∯', era: 1, sec: 4, title: 'Flux theorems', text: 'Carl Friedrich Gauss proves results on the flux of inverse-square forces through closed surfaces, and Siméon Denis Poisson writes the equation linking potential to charge density.' },
    { year: '1828', icon: '📐', era: 1, sec: 5, title: 'The potential', text: 'George Green, a self-taught miller from Nottingham, publishes an essay introducing the potential function.' },
    { year: '1836', icon: '📦', era: 2, sec: 6, title: 'Faraday’s cage', text: 'Michael Faraday sits inside a large metal-lined cube while it is charged with powerful sparks and detects no electricity inside.' },
    { year: '1837', icon: '〰️', era: 2, sec: 3, title: 'Lines of force', text: 'Faraday describes electric effects as transmitted by lines of force through the space between charges.' },
    { year: '1873', icon: '📚', era: 2, sec: 3, title: 'Maxwell’s Treatise', text: 'James Clerk Maxwell puts Faraday’s field ideas into mathematical form.' },
    { year: '1971', icon: '🎯', era: 0, sec: 6, title: 'Inverse square to 1 in 10¹⁶', text: 'A modern version of Cavendish’s experiment confirms the inverse-square law to extraordinary precision.' }
  ];
  FIG['fig-em2-timeline'] = function (figEl) {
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

  var EM2CFG = [
    ['Single charge', [[0, 0, 1]]],
    ['Dipole', [[-1, 0, 1], [1, 0, -1]]],
    ['Two like charges', [[-1, 0, 1], [1, 0, 1]]],
    ['Unequal pair', [[-1, 0, 2], [1, 0, -1]]]
  ];
  function em2E(Q, x, y) { var ex = 0, ey = 0, v = 0; Q.forEach(function (q) { var dx = x - q[0], dy = y - q[1], r2 = dx * dx + dy * dy + 1e-6, r = Math.sqrt(r2); ex += q[2] * dx / (r2 * r); ey += q[2] * dy / (r2 * r); v += q[2] / r; }); return [ex, ey, v]; }

  /* -----------------------------------------------------------------------
     Figure: electric field lines
     ----------------------------------------------------------------------- */
  FIG['fig-em2-field'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var k = 1, sep = 1;
    var svgWrap = div('', container);
    var act = buttons(container, EM2CFG.map(function (q) { return q[0]; }), function (i) { k = i; act(i); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'em2-fl-s', label: 'Separation', min: 0.4, max: 2, step: 0.05, value: sep, unit: '', onChange: function (x) { sep = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'em2-fl-s', (sep * 2).toFixed(1) + ' units');
      var Q = EM2CFG[k][1].map(function (q) { return [q[0] * sep, q[1], q[2]]; });
      var c = C(), A = newSVG(svgWrap, container, 280, 'Electric field lines for ' + EM2CFG[k][0].toLowerCase() + ', starting on positive charges and ending on negative ones'), svg = A.svg, fs = A.fs, W = A.W;
      var S = Math.min(W / 7, 60), cx = W / 2, cy = 140, xm = W / 2 / S, ym = 140 / S;
      for (var gx = -Math.floor(xm); gx <= Math.floor(xm); gx += 0.5) for (var gy = -2.25; gy <= 2.25; gy += 0.5) {
        var e = em2E(Q, gx, gy), m = Math.hypot(e[0], e[1]); if (m < 1e-3 || Q.some(function (q) { return Math.hypot(gx - q[0], gy - q[1]) < 0.3; })) continue;
        var l = Math.min(0.35, 0.12 + 0.1 * Math.log10(1 + m * 10)), ux = e[0] / m, uy = e[1] / m;
        el('line', { x1: cx + (gx - ux * l / 2) * S, y1: cy - (gy - uy * l / 2) * S, x2: cx + (gx + ux * l / 2) * S, y2: cy - (gy + uy * l / 2) * S, stroke: c.faint, 'stroke-width': 1.2 }, svg);
      }
      var lines = 0;
      Q.forEach(function (q) {
        if (q[2] <= 0 && Q.some(function (p) { return p[2] > 0; })) return;
        var n = Math.round(12 * Math.abs(q[2])), sgn = q[2] > 0 ? 1 : -1;
        for (var i = 0; i < n; i++) {
          var a = 2 * Math.PI * (i + 0.5) / n, x = q[0] + 0.12 * Math.cos(a), y = q[1] + 0.12 * Math.sin(a), d = 'M' + (cx + x * S).toFixed(1) + ' ' + (cy - y * S).toFixed(1), st = 0;
          while (st++ < 900) { var e = em2E(Q, x, y), m = Math.hypot(e[0], e[1]); x += sgn * 0.03 * e[0] / m; y += sgn * 0.03 * e[1] / m; d += ' L' + (cx + x * S).toFixed(1) + ' ' + (cy - y * S).toFixed(1); if (Math.abs(x) > xm + 0.5 || Math.abs(y) > ym + 0.5) break; if (Q.some(function (p) { return p !== q && Math.hypot(x - p[0], y - p[1]) < 0.1; })) break; }
          el('path', { d: d, fill: 'none', stroke: AMBER, 'stroke-width': 1.5 }, svg); lines++;
        }
      });
      Q.forEach(function (q) { el('circle', { cx: cx + q[0] * S, cy: cy - q[1] * S, r: 8 + 3 * Math.abs(q[2]), fill: q[2] > 0 ? RED : BLUE, stroke: c.ink2 }, svg); txt(svg, cx + q[0] * S, cy - q[1] * S + 4, (Math.abs(q[2]) > 1 ? Math.abs(q[2]) : '') + (q[2] > 0 ? '+' : '−'), { size: fs(10), fill: '#fff', weight: 700 }); });
      var msg = ['Field lines radiate straight out from a lone positive charge. Their density falls off as 1/r², exactly like the field strength: the same number of lines crosses every sphere around the charge.', 'In a <strong>dipole</strong>, every line leaving the positive charge ends on the negative one. Far away the fields of the two charges nearly cancel, so a dipole’s field falls off faster, as 1/r³. Water molecules are tiny dipoles.', 'Two like charges push their field lines apart. Midway between them the fields cancel exactly, at a point where a test charge would feel no force.', 'With +2 and −1, half the lines from the larger charge end on the smaller one and the rest escape to infinity: from far away the pair looks like a single charge of +1.'];
      out.innerHTML = '<strong>' + EM2CFG[k][0] + ':</strong> ' + msg[k] + ' The electric field at a point is the force a small positive test charge would feel there, per unit charge. Grey arrows show its direction; orange lines follow it. Lines never cross, because the field has only one direction at each point.' +
        NOTE + 'Field computed exactly from Coulomb’s law in a two-dimensional slice; line density is only roughly proportional to strength in a 2D drawing.</span>';
    }
    act(1); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: electric potential and equipotentials
     ----------------------------------------------------------------------- */
  FIG['fig-em2-pot'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var k = 1, px = 0.5, py = 0.8;
    var wrap = div('', container); wrap.style.position = 'relative';
    var cv = document.createElement('canvas'); cv.style.width = '100%'; cv.style.display = 'block'; cv.style.borderRadius = '6px'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Colour map of electric potential with equipotential contour lines'); wrap.appendChild(cv);
    var act = buttons(container, EM2CFG.map(function (q) { return q[0]; }), function (i) { k = i; act(i); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'em2-po-x', label: 'Probe position x', min: -3, max: 3, step: 0.05, value: px, unit: '', onChange: function (x) { px = x; draw(); } });
    FIG.slider(ctr, { id: 'em2-po-y', label: 'Probe position y', min: -2, max: 2, step: 0.05, value: py, unit: '', onChange: function (x) { py = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'em2-po-x', px.toFixed(2)); setVal(container, 'em2-po-y', py.toFixed(2));
      var Q = EM2CFG[k][1], W = wrap.clientWidth || container.clientWidth || 600, H = 260, dpr = window.devicePixelRatio || 1;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.height = H + 'px';
      var g = cv.getContext('2d'), img = g.createImageData(cv.width, cv.height), S = Math.min(W / 7, 60) * dpr, cx = cv.width / 2, cy = cv.height / 2, step = 2;
      for (var j = 0; j < cv.height; j += step) for (var i = 0; i < cv.width; i += step) {
        var x = (i - cx) / S, y = (cy - j) / S, v = em2E(Q, x, y)[2], t = Math.tanh(v / 2), band = Math.abs((v * 4) - Math.round(v * 4)) < 0.07 && Math.abs(v) < 2.6;
        var r = t > 0 ? 255 : Math.round(255 * (1 + t)), gg = Math.round(255 * (1 - Math.abs(t))), b = t < 0 ? 255 : Math.round(255 * (1 - t));
        if (band) { r *= 0.55; gg *= 0.55; b *= 0.55; }
        for (var dj = 0; dj < step; dj++) for (var di = 0; di < step; di++) { var o = ((j + dj) * cv.width + i + di) * 4; if (o < img.data.length) { img.data[o] = r; img.data[o + 1] = gg; img.data[o + 2] = b; img.data[o + 3] = 255; } }
      }
      g.putImageData(img, 0, 0);
      Q.forEach(function (q) { g.beginPath(); g.arc(cx + q[0] * S, cy - q[1] * S, 9 * dpr, 0, 7); g.fillStyle = q[2] > 0 ? '#b91c1c' : '#1d4ed8'; g.fill(); });
      var e = em2E(Q, px, py), m = Math.hypot(e[0], e[1]), X = cx + px * S, Y = cy - py * S;
      g.beginPath(); g.arc(X, Y, 6 * dpr, 0, 7); g.fillStyle = '#111'; g.fill();
      var L = 40 * dpr, ux = e[0] / m, uy = e[1] / m; g.strokeStyle = '#111'; g.lineWidth = 2.5 * dpr; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + ux * L, Y - uy * L); g.stroke();
      g.beginPath(); g.moveTo(X + ux * L, Y - uy * L); g.lineTo(X + ux * L - (ux * 10 - uy * 6) * dpr, Y - uy * L + (uy * 10 + ux * 6) * dpr); g.lineTo(X + ux * L - (ux * 10 + uy * 6) * dpr, Y - uy * L + (uy * 10 - ux * 6) * dpr); g.closePath(); g.fillStyle = '#111'; g.fill();
      out.innerHTML = 'At the probe the potential is <strong>' + e[2].toFixed(2) + '</strong> and the field strength ' + m.toFixed(2) + ' (in units where kq = 1). Red marks high potential, near positive charges; blue marks low potential. Dark contour lines are <strong>equipotentials</strong>, like contour lines on a map: moving a charge along one takes no work. The field (black arrow) always points straight downhill, perpendicular to the equipotentials, and is strongest where they crowd together. The potential difference between two points, measured in volts, is the energy per unit charge needed to move a charge between them.' +
        NOTE + 'Potential V = Σkq/r computed exactly in a two-dimensional slice; contours every 0.25 units.</span>';
    }
    act(1); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Gauss's law for a sphere of charge
     ----------------------------------------------------------------------- */
  FIG['fig-em2-gauss'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var k = 0, rs = 1.6;
    var svgWrap = div('', container);
    var act = buttons(container, ['Charge spread through a solid ball', 'Charge on a metal shell'], function (i) { k = i; act(i); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'em2-ga-r', label: 'Radius of the imaginary surface', min: 0.1, max: 3, step: 0.05, value: rs, unit: ' R', onChange: function (x) { rs = x; draw(); } });
    var out = readout(container);
    function E(r) { return r >= 1 ? 1 / (r * r) : k === 0 ? r : 0; }
    function draw() {
      setVal(container, 'em2-ga-r', rs.toFixed(2) + ' R');
      var c = C(), A = newSVG(svgWrap, container, 250, 'A charged sphere with an imaginary spherical surface around its centre, and a graph of field strength against distance'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var cx = nar ? W * 0.22 : W * 0.2, cy = 120, R = nar ? 30 : 40;
      if (k === 0) el('circle', { cx: cx, cy: cy, r: R, fill: RED, 'fill-opacity': 0.25, stroke: RED }, svg); else el('circle', { cx: cx, cy: cy, r: R, fill: 'none', stroke: RED, 'stroke-width': 5, 'stroke-opacity': 0.6 }, svg);
      var r0 = rng(2); for (var i = 0; i < 30; i++) { var a = r0() * 6.283, rr = k === 0 ? R * Math.sqrt(r0()) * 0.9 : R; txt(svg, cx + rr * Math.cos(a), cy + rr * Math.sin(a) + 3, '+', { size: fs(8), fill: RED, weight: 700 }); }
      el('circle', { cx: cx, cy: cy, r: rs * R, fill: 'none', stroke: PURPLE, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, svg);
      var o = { L: nar ? W * 0.45 : W * 0.42, R: W - 14, T: 14, B: 206, x0: 0, x1: 3, y0: 0, y1: 1.15, xl: 'distance from centre (in units of R)', yl: 'field strength', xt: [[0, '0'], [1, 'R'], [2, '2R'], [3, '3R']], yt: [[0, '0'], [1, 'max']] };
      var ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, function (r) { return E(r); }, { stroke: BLUE, 'stroke-width': 2.4 }, 400);
      el('circle', { cx: ax.X(rs), cy: ax.Y(E(rs)), r: 6, fill: PURPLE }, svg);
      var enc = rs >= 1 ? 1 : k === 0 ? Math.pow(rs, 3) : 0;
      out.innerHTML = 'Gauss’s law says the total “flux” of electric field out through any closed surface is proportional to the charge inside it. For the purple sphere of radius ' + rs.toFixed(2) + 'R, the enclosed charge is <strong>' + Math.round(100 * enc) + '%</strong> of the total, so by symmetry the field there is ' + (enc === 0 ? '<strong>zero</strong>.' : 'proportional to ' + (rs >= 1 ? '1/r²' : 'r³/r² = r') + '.') + ' Outside, any sphere of charge acts as if all its charge were at the centre. ' + (k === 1 ? 'Inside a charged metal shell there is no field at all: the charge sits on the outside, and the contributions from all sides cancel exactly.' : 'Inside a uniformly charged ball, the field grows linearly from zero at the centre.') + ' Gauss’s law is equivalent to Coulomb’s inverse-square law, and it is the first of Maxwell’s equations (Part 9).' +
        NOTE + 'Exact results for spherical symmetry; field normalised to its value at the surface.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: a Faraday cage (numerical solution)
     ----------------------------------------------------------------------- */
  FIG['fig-em2-cage'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mode = 1, NX = 90, NY = 54, sol = {};
    function solve(m) {
      if (sol[m]) return sol[m];
      var V = new Float32Array(NX * NY), fix = new Uint8Array(NX * NY), cx = NX / 2, cy = NY / 2, R = 13;
      for (var j = 0; j < NY; j++) for (var i = 0; i < NX; i++) { var id = j * NX + i; V[id] = (i - cx) / NX; if (i === 0 || i === NX - 1) fix[id] = 1; var d = Math.hypot(i - cx, j - cy); if (m > 0 && Math.abs(d - R) < 0.8) { var ang = Math.atan2(j - cy, i - cx); if (m === 1 || Math.abs(ang) > 0.5) { fix[id] = 2; V[id] = 0; } } }
      for (var it = 0; it < 2500; it++) for (var j2 = 1; j2 < NY - 1; j2++) for (var i2 = 1; i2 < NX - 1; i2++) { var k2 = j2 * NX + i2; if (!fix[k2]) V[k2] = 0.25 * (V[k2 - 1] + V[k2 + 1] + V[k2 - NX] + V[k2 + NX]); }
      for (var i3 = 0; i3 < NX; i3++) { if (!fix[i3]) V[i3] = V[i3 + NX]; var b = (NY - 1) * NX + i3; if (!fix[b]) V[b] = V[b - NX]; }
      sol[m] = [V, fix]; return sol[m];
    }
    var wrap = div('', container);
    var cv = document.createElement('canvas'); cv.style.width = '100%'; cv.style.display = 'block'; cv.style.borderRadius = '6px'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Field strength around a metal ring in a uniform electric field'); wrap.appendChild(cv);
    var act = buttons(container, ['No metal', 'Closed metal ring', 'Ring with a gap'], function (i) { mode = i; act(i); draw(); });
    var out = readout(container);
    function draw() {
      var s = solve(mode), V = s[0], fix = s[1], W0 = wrap.clientWidth || container.clientWidth || 600, H = Math.min(Math.round(W0 * NY / NX), 320), W = Math.round(H * NX / NY), dpr = window.devicePixelRatio || 1;
      if (W > W0) { W = W0; H = Math.round(W * NY / NX); }
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.height = H + 'px'; cv.style.width = W + 'px'; cv.style.margin = '0 auto';
      var g = cv.getContext('2d'), img = g.createImageData(cv.width, cv.height);
      var Ex = new Float32Array(NX * NY), Ey = new Float32Array(NX * NY);
      for (var jj = 1; jj < NY - 1; jj++) for (var ii = 1; ii < NX - 1; ii++) { var q = jj * NX + ii; Ex[q] = (V[q + 1] - V[q - 1]) / 2 * NX; Ey[q] = (V[q + NX] - V[q - NX]) / 2 * NX; }
      function bil(A, fi, fj) { var i0 = Math.max(1, Math.min(NX - 3, Math.floor(fi))), j0 = Math.max(1, Math.min(NY - 3, Math.floor(fj))), tx = Math.max(0, Math.min(1, fi - i0)), ty = Math.max(0, Math.min(1, fj - j0)), q = j0 * NX + i0; return (A[q] * (1 - tx) + A[q + 1] * tx) * (1 - ty) + (A[q + NX] * (1 - tx) + A[q + NX + 1] * tx) * ty; }
      var cx0 = (NX - 1) / 2, cy0 = (NY - 1) / 2;
      for (var y = 0; y < cv.height; y++) for (var x = 0; x < cv.width; x++) {
        var fi = x / cv.width * (NX - 1), fj = y / cv.height * (NY - 1), o = (y * cv.width + x) * 4, dd = Math.hypot(fi - NX / 2, fj - NY / 2);
        if (mode > 0 && Math.abs(dd - 13) < 0.9 && (mode === 1 || Math.abs(Math.atan2(fj - NY / 2, fi - NX / 2)) > 0.5)) { img.data[o] = 120; img.data[o + 1] = 120; img.data[o + 2] = 130; img.data[o + 3] = 255; continue; }
        var ex = bil(Ex, fi, fj), ey = bil(Ey, fi, fj), m = Math.min(1, Math.hypot(ex, ey) / 2), v = bil(V, fi, fj) * 10, band = m > 0.04 && Math.abs(v - Math.round(v)) < 0.05;
        var r = 255 - 200 * m, gg = 255 - 120 * m, b = 255 - 30 * m; if (band) { r *= 0.6; gg *= 0.6; b *= 0.6; }
        img.data[o] = r; img.data[o + 1] = gg; img.data[o + 2] = b; img.data[o + 3] = 255;
      }
      g.putImageData(img, 0, 0);
      var cid = Math.round(NY / 2) * NX + Math.round(NX / 2), Ein = Math.hypot((V[cid + 1] - V[cid - 1]) / 2 * NX, (V[cid + NX] - V[cid - NX]) / 2 * NX);
      out.innerHTML = 'A uniform electric field points left to right; shading shows field strength (darker blue = stronger) and thin lines are equipotentials. ' + (mode === 0 ? 'With no metal, the field is the same everywhere.' : mode === 1 ? 'A closed metal ring is a conductor at one potential: charges in it rearrange until the field inside is <strong>zero</strong> (at the centre, ' + (100 * Ein).toFixed(1) + '% of the outside field). Outside, the field bunches up at the ring’s left and right sides, where induced charges collect. This is why a car or aeroplane struck by lightning protects the people inside, and why a microwave oven’s metal mesh keeps the microwaves in.' : 'With a gap facing the field, some field leaks in, but it dies away quickly inside: at the centre it is ' + (100 * Ein).toFixed(1) + '% of the outside field. A cage made of mesh works if its holes are small compared with the distances that matter, or with the wavelength for radio waves.') +
        NOTE + 'Laplace’s equation solved numerically on a ' + NX + ' × ' + NY + ' grid, two-dimensional slice; the ring is held at zero potential.</span>';
    }
    act(1); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-em2'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The electric field is…', options: ['Force per unit charge', 'Charge per unit force', 'Energy per unit time', 'Current per area'], answer: 0, explanation: 'E = F/q, in N/C or V/m.' },
      { question: 'Field lines start on…', options: ['Positive charges', 'Negative charges', 'Neutral atoms', 'Magnets'], answer: 0, explanation: 'And end on negative charges.' },
      { question: 'Field lines can cross…', options: ['Never', 'At charges only', 'Often', 'In metals'], answer: 0, explanation: 'One direction at each point.' },
      { question: 'Gauss’s law relates flux through a closed surface to…', options: ['The charge enclosed', 'The surface area only', 'The current', 'The temperature'], answer: 0, explanation: 'The first Maxwell equation.' },
      { question: 'Inside a charged metal shell the field is…', options: ['Zero', 'Maximum', 'Uniform and nonzero', 'Infinite'], answer: 0, explanation: 'Faraday cage.' },
      { question: 'Voltage is…', options: ['Energy per unit charge', 'Charge per second', 'Force per area', 'Power per current'], answer: 0, explanation: '1 V = 1 J/C.' },
      { question: 'The field points…', options: ['From high to low potential', 'Along equipotentials', 'From low to high potential', 'Nowhere in particular'], answer: 0, explanation: 'Downhill, perpendicular to equipotentials.' },
      { question: 'Moving a charge along an equipotential takes…', options: ['No work', 'Maximum work', 'Infinite work', 'Negative time'], answer: 0, explanation: 'Potential unchanged.' },
      { question: 'Air breaks down at roughly…', options: ['3 million V/m', '3 V/m', '3000 V/m', '3 billion V/m'], answer: 0, explanation: 'About 3 kV per mm.' },
      { question: 'A dipole’s field far away falls as…', options: ['1/r³', '1/r²', '1/r', 'It does not fall'], answer: 0, explanation: 'Charges nearly cancel.' }
    ]);
  };
})();
