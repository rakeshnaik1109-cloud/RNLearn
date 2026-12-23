/* ==========================================================================
   RNLearn — Electricity and Magnetism | AC Power and the Grid, Part 8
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
  var SER_PART = 8;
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
    { name: 'Lighting cities', color: '#b45309' },
    { name: 'The battle of currents', color: '#dc2626' },
    { name: 'The modern grid', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1882', icon: '💡', era: 0, sec: 3, title: 'Pearl Street', text: 'Thomas Edison’s Pearl Street station in New York begins supplying direct current to customers within about a mile.' },
    { year: '1884–85', icon: '🔁', era: 1, sec: 4, title: 'Practical transformers', text: 'Lucien Gaulard and John Gibbs demonstrate transformers for distributing AC, and in Budapest Zipernowsky, Bláthy and Déri build closed-core transformers.' },
    { year: '1886', icon: '🏘️', era: 1, sec: 4, title: 'Great Barrington', text: 'William Stanley, working for George Westinghouse, lights a Massachusetts town with an AC system using transformers.' },
    { year: '1888', icon: '⚙️', era: 1, sec: 6, title: 'Induction motor', text: 'Nikola Tesla presents his polyphase AC motors and transformers to the American Institute of Electrical Engineers.' },
    { year: '1891', icon: '🗼', era: 1, sec: 5, title: 'Lauffen to Frankfurt', text: 'Three-phase power is sent 175 km from Lauffen am Neckar to Frankfurt at high voltage, proving long-distance AC transmission.' },
    { year: '1893', icon: '∠', era: 2, sec: 6, title: 'Complex numbers for AC', text: 'Charles Steinmetz shows how to calculate AC circuits with complex numbers, which engineers still use.' },
    { year: '1954', icon: '🌊', era: 2, sec: 8, title: 'Undersea HVDC', text: 'A high-voltage direct-current cable links the Swedish island of Gotland to the mainland.' }
  ];
  FIG['fig-em8-timeline'] = function (figEl) {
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
     Figure: the transformer
     ----------------------------------------------------------------------- */
  FIG['fig-em8-trans'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Np = 100, Ns = 20, Vp = 230, Rl = 10;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'em8-tr-p', label: 'Primary turns', min: 10, max: 500, step: 10, value: Np, unit: '', onChange: function (x) { Np = x; draw(); } });
    FIG.slider(ctr, { id: 'em8-tr-s', label: 'Secondary turns', min: 10, max: 500, step: 10, value: Ns, unit: '', onChange: function (x) { Ns = x; draw(); } });
    FIG.slider(ctr, { id: 'em8-tr-r', label: 'Load resistance', min: 1, max: 200, step: 1, value: Rl, unit: ' Ω', onChange: function (x) { Rl = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'em8-tr-p', Np); setVal(container, 'em8-tr-s', Ns); setVal(container, 'em8-tr-r', Rl + ' Ω');
      var Vs = Vp * Ns / Np, Is = Vs / Rl, Ip = Is * Ns / Np, P = Vs * Is;
      var c = C(), A = newSVG(svgWrap, container, 220, 'A transformer with an iron core, a primary coil and a secondary coil'), svg = A.svg, fs = A.fs, W = A.W;
      var cx = W / 2, cy = 110, cw = Math.min(260, W * 0.5), ch = 140;
      el('rect', { x: cx - cw / 2, y: cy - ch / 2, width: cw, height: ch, fill: 'none', stroke: c.ink2, 'stroke-width': 18, 'stroke-opacity': 0.35 }, svg);
      function coil(x, n, col) { var k = Math.max(2, Math.min(14, Math.round(n / 30))); for (var i = 0; i < k; i++) { var y = cy - ch / 2 + 20 + (ch - 40) * i / Math.max(1, k - 1); el('ellipse', { cx: x, cy: y, rx: 16, ry: 4, fill: 'none', stroke: col, 'stroke-width': 2.5 }, svg); } }
      coil(cx - cw / 2, Np, BLUE); coil(cx + cw / 2, Ns, RED);
      txt(svg, cx - cw / 2 - 26, cy - 8, Vp + ' V', { size: fs(11), fill: BLUE, anchor: 'end', weight: 700 }); txt(svg, cx - cw / 2 - 26, cy + 10, Ip.toFixed(2) + ' A', { size: fs(10), fill: BLUE, anchor: 'end' });
      txt(svg, cx + cw / 2 + 26, cy - 8, Vs.toFixed(1) + ' V', { size: fs(11), fill: RED, anchor: 'start', weight: 700 }); txt(svg, cx + cw / 2 + 26, cy + 10, Is.toFixed(2) + ' A', { size: fs(10), fill: RED, anchor: 'start' });
      txt(svg, cx, cy + 4, 'iron core', { size: fs(10), fill: c.ink2 });
      txt(svg, cx - cw / 2, 18, Np + ' turns', { size: fs(10), fill: BLUE }); txt(svg, cx + cw / 2, 18, Ns + ' turns', { size: fs(10), fill: RED });
      out.innerHTML = 'Alternating current in the primary coil makes an alternating flux in the iron core, which induces a voltage in the secondary coil. Each turn picks up the same voltage, so V<sub>s</sub>/V<sub>p</sub> = N<sub>s</sub>/N<sub>p</sub>: this transformer ' + (Ns < Np ? '<strong>steps down</strong>' : Ns > Np ? '<strong>steps up</strong>' : 'keeps') + ' ' + Vp + ' V to <strong>' + Vs.toFixed(1) + ' V</strong>. Energy is conserved, so an ideal transformer delivers the same power, ' + (P >= 1000 ? (P / 1000).toFixed(2) + ' kW' : P.toFixed(0) + ' W') + ', on both sides: stepping the voltage down steps the current up in the same ratio. Real transformers are 95–99.7% efficient. A transformer only works with AC, because only a changing flux induces a voltage (Part 7).' +
        NOTE + 'Ideal transformer with no losses.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: why transmit at high voltage
     ----------------------------------------------------------------------- */
  FIG['fig-em8-loss'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var P = 100, km = 100, lv = Math.log10(400);
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'em8-lo-p', label: 'Power sent', min: 10, max: 1000, step: 10, value: P, unit: ' MW', onChange: function (x) { P = x; draw(); } });
    FIG.slider(ctr, { id: 'em8-lo-d', label: 'Distance', min: 10, max: 500, step: 10, value: km, unit: ' km', onChange: function (x) { km = x; draw(); } });
    FIG.slider(ctr, { id: 'em8-lo-v', label: 'Line voltage', min: 1, max: 3, step: 0.02, value: lv, unit: '', onChange: function (x) { lv = x; draw(); } });
    var out = readout(container);
    function frac(V) { var R = 0.03 * km, I = P * 1e6 / (V * 1e3); return Math.min(1, I * I * R / (P * 1e6)); }
    function draw() {
      var V = Math.pow(10, lv);
      setVal(container, 'em8-lo-p', P + ' MW'); setVal(container, 'em8-lo-d', km + ' km'); setVal(container, 'em8-lo-v', V.toFixed(0) + ' kV');
      var c = C(), A = newSVG(svgWrap, container, 240, 'Graph of the fraction of power lost in a transmission line against line voltage'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 56, R: W - 14, T: 14, B: 200, x0: 1, x1: 3, y0: 0, y1: 100, xl: 'line voltage (kV, log scale)', yl: 'power lost (%)', xt: [[1, '10'], [1.5, '32'], [2, '100'], [2.5, '316'], [3, '1000']], yt: [[0, '0'], [25, '25'], [50, '50'], [75, '75'], [100, '100']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 56; o.R = o.L + pw - 70; }
      var ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, function (x) { return 100 * frac(Math.pow(10, x)); }, { stroke: RED, 'stroke-width': 2.6 }, 300);
      var f = frac(V), I = P * 1e6 / (V * 1e3);
      el('circle', { cx: ax.X(lv), cy: ax.Y(100 * f), r: 6, fill: RED, stroke: c.surface, 'stroke-width': 2 }, svg);
      out.innerHTML = 'Sending ' + P + ' MW at ' + V.toFixed(0) + ' kV needs a current of ' + (I >= 1000 ? (I / 1000).toFixed(1) + ' kA' : I.toFixed(0) + ' A') + '. Over ' + km + ' km of line (0.03 Ω per km), the heating loss I²R is <strong>' + (f >= 1 ? 'more than all the power' : (100 * f < 0.1 ? (100 * f).toFixed(3) : (100 * f).toFixed(1)) + '% of the power') + '</strong>. For the same power, ten times the voltage means a tenth of the current and a hundredth of the loss. That is why power is transmitted at hundreds of kilovolts and stepped down by transformers near users, and why AC, which transformers can change easily, won over Edison’s low-voltage DC.' +
        NOTE + 'Simple resistive model of a single line; real lines also have reactive and corona losses.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: three-phase power
     ----------------------------------------------------------------------- */
  FIG['fig-em8-three'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var t = 60, k = 0;
    var svgWrap = div('', container);
    var act = buttons(container, ['Three phases', 'Single phase'], function (i) { k = i; act(i); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'em8-th-t', label: 'Moment in the cycle', min: 0, max: 360, step: 5, value: t, unit: '°', onChange: function (x) { t = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'em8-th-t', t + '°');
      var c = C(), A = newSVG(svgWrap, container, 250, 'Graph of three sine waves offset by 120 degrees, and a diagram of the rotating magnetic field they produce in a motor'), svg = A.svg, fs = A.fs, W = A.W, nar = W < 560;
      var cols = [RED, AMBER, BLUE], ph = k === 0 ? [0, 120, 240] : [0];
      var o = nar ? { L: 46, R: W - 14, T: 130, B: 220 } : { L: 50, R: W * 0.62, T: 18, B: 210 };
      o.x0 = 0; o.x1 = 360; o.y0 = -1.2; o.y1 = 1.2; o.xl = 'phase angle (degrees)'; o.yl = 'voltage'; o.xt = [[0, '0'], [120, '120'], [240, '240'], [360, '360']]; o.yt = [[-1, '−1'], [0, '0'], [1, '1']];
      var ax = plotAxes(svg, c, fs, o);
      el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.faint }, svg);
      ph.forEach(function (p, i) { fplot(svg, ax, o, function (x) { return Math.sin((x - p) * Math.PI / 180); }, { stroke: cols[i], 'stroke-width': 2.2 }, 200); el('circle', { cx: ax.X(t), cy: ax.Y(Math.sin((t - p) * Math.PI / 180)), r: 5, fill: cols[i] }, svg); });
      el('line', { x1: ax.X(t), y1: o.T, x2: ax.X(t), y2: o.B, stroke: c.ink2, 'stroke-dasharray': '3 3' }, svg);
      var cx = nar ? W / 2 : W * 0.82, cy = nar ? 62 : 115, R = nar ? 50 : 80, bx = 0, by = 0;
      el('circle', { cx: cx, cy: cy, r: R, fill: 'none', stroke: c.faint, 'stroke-width': 10 }, svg);
      ph.forEach(function (p, i) { var a = p * Math.PI / 180, s = Math.sin((t - p) * Math.PI / 180); bx += s * Math.cos(a); by += s * Math.sin(a); arrow(svg, cx, cy, cx + s * Math.cos(a) * R * 0.55, cy - s * Math.sin(a) * R * 0.55, cols[i], 2, 5); txt(svg, cx + Math.cos(a) * (R + 14), cy - Math.sin(a) * (R + 14) + 4, k ? 'coil' : 'coil ' + (i + 1), { size: fs(9), fill: cols[i] }); });
      var m = Math.hypot(bx, by); if (m > 0.02) arrow(svg, cx, cy, cx + bx / 1.5 * R * 0.6, cy - by / 1.5 * R * 0.6, PURPLE, 3.5, 8);
      var sum = 0; ph.forEach(function (p) { sum += Math.sin((t - p) * Math.PI / 180); });
      out.innerHTML = (k === 0 ? 'Three-phase power uses three alternating voltages, each a third of a cycle (120°) behind the last. At any moment they add up to zero (here ' + Math.abs(sum).toFixed(2) + '), so three wires can share a single return path, or none at all, saving copper. Fed to three coils spaced around a motor, their fields add to a field of constant strength that <strong>rotates</strong> smoothly (purple arrow, ' + m.toFixed(2) + ' units). Move the slider to watch it turn. This rotating field drags the rotor of Tesla’s induction motor round without any brushes or commutator.' : 'A single phase fed to a single coil gives a field that only grows, shrinks and reverses, without rotating: a single-phase induction motor needs an extra starting winding or capacitor to get it turning. Single-phase power also delivers its energy in pulses, twice per cycle.') +
        NOTE + 'Ideal balanced three-phase supply; field vectors in arbitrary units.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: keeping the grid at 50 Hz
     ----------------------------------------------------------------------- */
  FIG['fig-em8-freq'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var loss = 1.5, H = 4, resp = 1;
    var svgWrap = div('', container);
    var act = buttons(container, ['Fast reserves on', 'No reserves'], function (i) { resp = i ? 0 : 1; act(i); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'em8-fr-l', label: 'Generation suddenly lost', min: 0.2, max: 4, step: 0.1, value: loss, unit: ' GW', onChange: function (x) { loss = x; draw(); } });
    FIG.slider(ctr, { id: 'em8-fr-h', label: 'Spinning inertia', min: 1, max: 8, step: 0.5, value: H, unit: ' s', onChange: function (x) { H = x; draw(); } });
    var out = readout(container);
    function sim() { var l = loss / 40, f = 50, dt = 0.02, pts = [], R = 0, nadir = 50; for (var t = 0; t <= 30; t += dt) { var df = 50 / (2 * H) * (-l + R + (50 - f) / 50); f += df * dt; if (resp) { var tgt = Math.min(1.2 * l, (50 - f) / 0.5 * l); R += dt * (tgt - R) / 2; } pts.push([t, f]); nadir = Math.min(nadir, f); } return [pts, nadir]; }
    function draw() {
      setVal(container, 'em8-fr-l', loss.toFixed(1) + ' GW'); setVal(container, 'em8-fr-h', H.toFixed(1) + ' s');
      var r = sim(), pts = r[0], nad = r[1];
      var c = C(), A = newSVG(svgWrap, container, 240, 'Graph of grid frequency against time after a power station trips'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 56, R: W - 14, T: 14, B: 200, x0: 0, x1: 30, y0: 48.5, y1: 50.2, xl: 'time after the trip (s)', yl: 'frequency (Hz)', xt: [[0, '0'], [10, '10'], [20, '20'], [30, '30']], yt: [[48.5, '48.5'], [49, '49'], [49.5, '49.5'], [50, '50']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 56; o.R = o.L + pw - 70; }
      var ax = plotAxes(svg, c, fs, o), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      el('line', { x1: o.L, y1: ax.Y(48.8), x2: o.R, y2: ax.Y(48.8), stroke: RED, 'stroke-dasharray': '5 4' }, svg); txt(svg, o.R - 4, ax.Y(48.8) - 5, 'load shedding begins', { size: fs(9), fill: RED, anchor: 'end' });
      var d = ''; pts.forEach(function (p, i) { d += (i ? ' L' : 'M') + ax.X(p[0]).toFixed(1) + ' ' + ax.Y(Math.max(48.3, p[1])).toFixed(1); });
      el('path', { d: d, fill: 'none', stroke: BLUE, 'stroke-width': 2.6 }, cl);
      out.innerHTML = 'Supply and demand on a grid must balance every instant. When a ' + loss.toFixed(1) + ' GW power station suddenly trips on a 40 GW grid, the shortfall is drawn from the kinetic energy of every spinning generator, which slows them all down, so the frequency falls. More spinning <strong>inertia</strong> slows the fall. ' + (resp ? 'Fast reserves, such as batteries and generators held part-loaded, then increase their output within seconds and arrest the fall at <strong>' + nad.toFixed(2) + ' Hz</strong>.' : 'With no reserves responding, the frequency keeps falling.') + (nad < 48.8 ? ' Below about 48.8 Hz, automatic relays disconnect blocks of customers to save the rest of the grid, as happened in Great Britain on 9 August 2019.' : '') + ' Wind and solar farms connected through electronics add no natural inertia, so grids increasingly buy fast frequency response from batteries.' +
        NOTE + 'Simplified single-area model with illustrative parameters loosely based on a 50 Hz grid.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-em8'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Edison’s first power stations supplied…', options: ['Direct current', 'Alternating current', 'Three-phase AC', 'Radio waves'], answer: 0, explanation: 'Pearl Street, 1882.' },
      { question: 'A transformer works only with…', options: ['Alternating current', 'Direct current', 'Static charge', 'Batteries'], answer: 0, explanation: 'Needs changing flux.' },
      { question: 'A transformer with 10 times fewer secondary turns…', options: ['Steps the voltage down 10 times', 'Steps it up', 'Leaves it unchanged', 'Stops the current'], answer: 0, explanation: 'Vs/Vp = Ns/Np.' },
      { question: 'Transmitting at 10 times the voltage cuts line loss by…', options: ['100 times', '10 times', 'Nothing', '2 times'], answer: 0, explanation: 'Loss ∝ I².' },
      { question: 'Three-phase voltages are offset by…', options: ['120°', '90°', '180°', '60°'], answer: 0, explanation: 'A third of a cycle.' },
      { question: 'Three-phase currents in a motor produce…', options: ['A rotating magnetic field', 'No field', 'A static field', 'Heat only'], answer: 0, explanation: 'Induction motor.' },
      { question: 'When a power station trips, grid frequency…', options: ['Falls', 'Rises', 'Stays exactly constant', 'Doubles'], answer: 0, explanation: 'Generators slow.' },
      { question: 'Inertia in a grid comes from…', options: ['Spinning generators', 'Wires', 'Transformers', 'Light bulbs'], answer: 0, explanation: 'Stored kinetic energy.' },
      { question: 'The RMS value of a sine wave is…', options: ['Peak divided by √2', 'Peak times 2', 'Zero', 'The peak'], answer: 0, explanation: '230 V RMS ≈ 325 V peak.' },
      { question: 'HVDC links are used for…', options: ['Long cables and linking grids', 'Household sockets', 'Lighting only', 'Radio'], answer: 0, explanation: 'Gotland, 1954.' }
    ]);
  };
})();
