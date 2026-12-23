/* ==========================================================================
   RNLearn — The Living Planet | The Carbon Cycle, Part 8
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

  /* The Living Planet shared helpers */
  function sg(x, d) { return num(x, d === undefined ? 2 : d); }
  function supN(n) { return String(n).split('').map(function (d) { return d === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]; }).join(''); }
  function heatCol(t) { t = Math.max(0, Math.min(1, t)); return 'rgb(' + Math.round(37 + 183 * t) + ',' + Math.round(99 - 61 * t) + ',' + Math.round(235 - 197 * t) + ')'; }
  function spreadLabels(ys, gap, lo, hi) { var idx = ys.map(function (y, i) { return i; }).sort(function (a, b) { return ys[a] - ys[b]; }), out = ys.slice(); for (var it = 0; it < 60; it++) { for (var k = 1; k < idx.length; k++) { var a = idx[k - 1], b = idx[k]; if (out[b] - out[a] < gap) { var m = (out[a] + out[b]) / 2; out[a] = m - gap / 2; out[b] = m + gap / 2; } } idx.forEach(function (i) { out[i] = Math.max(lo, Math.min(hi, out[i])); }); } return out; }

  /* Series map */
  var SER_PART = 8;
  var SER_SLUGS = ['inside-the-earth', 'the-rock-cycle-and-deep-time', 'drifting-continents', 'earthquakes-and-seismic-waves', 'volcanoes-and-hotspots', 'mountains-rivers-and-erosion', 'the-moving-ocean', 'the-carbon-cycle', 'ice-ages-and-orbital-cycles', 'a-planet-shaped-by-life'];
  var SER_PARTS = [
    ['Inside the Earth', 'Crust, mantle and core, seismic waves as probes, density, pressure and the heat within.'],
    ['The Rock Cycle and Deep Time', 'Steno’s layers, Hutton’s unconformity, rock types, fossils and radiometric dating.'],
    ['Drifting Continents', 'Wegener’s idea, seafloor spreading, magnetic stripes and the theory of plate tectonics.'],
    ['Earthquakes and Seismic Waves', 'Faults and elastic rebound, P and S waves, locating quakes, magnitude and frequency.'],
    ['Volcanoes and Hotspots', 'Magma and viscosity, eruption styles, explosivity, hotspots and volcanoes that cool the climate.'],
    ['Mountains, Rivers and Erosion', 'Isostasy, uplift against erosion, rivers, glaciers and how landscapes are carved.'],
    ['The Moving Ocean', 'Winds and the Coriolis effect, Ekman transport, gyres, the overturning circulation and tides.'],
    ['The Carbon Cycle', 'Fast and slow carbon, the oceans as a sink, the weathering thermostat and the Keeling curve.'],
    ['Ice Ages and Orbital Cycles', 'Agassiz’s ice age, Milankovitch cycles, ocean sediments and ice-core records.'],
    ['A Planet Shaped by Life', 'Oxygen, snowball Earth, mass extinctions and a planet changed by one species.']
  ];
  var SER_SHORT = ['Interior', 'Rocks', 'Plates', 'Quakes', 'Volcanoes', 'Landscapes', 'Ocean', 'Carbon', 'Ice ages', 'Life'];
  var SER_GROUPS = [[0, '#b45309', 'Brown: the solid Earth (Parts 1–3).'], [3, '#dc2626', 'Red: the active surface (4–6).'], [6, '#0e7490', 'Teal: ocean, air, ice and life (7–10).']];
  FIG['fig-lp-map'] = function (figEl) {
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
    { name: 'Air and life', color: '#b45309' },
    { name: 'Carbon and climate', color: '#dc2626' },
    { name: 'Measuring the cycle', color: '#0e7490' }
  ];
  var EVENTS = [
    { year: '1779', icon: '🌿', era: 0, sec: 4, title: 'Plants in sunlight', text: 'Jan Ingenhousz shows that plants purify air only in sunlight, and foul it in the dark: the first glimpse of photosynthesis and respiration.' },
    { year: '1845', icon: '🪨', era: 0, sec: 6, title: 'Ebelmen’s weathering', text: 'Jacques-Joseph Ebelmen recognises that the weathering of silicate rocks removes carbon dioxide from the air, while volcanoes return it.' },
    { year: '1896', icon: '🌡️', era: 1, sec: 8, title: 'Arrhenius', text: 'Svante Arrhenius calculates how changes in atmospheric carbon dioxide would change the Earth’s temperature.' },
    { year: '1955', icon: '🌳', era: 1, sec: 7, title: 'The Suess effect', text: 'Hans Suess finds that recent tree rings contain relatively less radiocarbon, diluted by ancient carbon from fossil fuels.' },
    { year: '1957', icon: '🌊', era: 1, sec: 5, title: 'Revelle and Suess', text: 'Roger Revelle and Hans Suess show that seawater chemistry limits how fast the ocean can absorb extra carbon dioxide.' },
    { year: '1958', icon: '📈', era: 2, sec: 7, title: 'Mauna Loa', text: 'Charles David Keeling begins continuous carbon dioxide measurements on Mauna Loa, Hawaii, revealing the seasonal breathing of the biosphere and a steady rise.' },
    { year: '1981', icon: '♨️', era: 2, sec: 6, title: 'The weathering thermostat', text: 'James Walker, Paul Hays and James Kasting propose that temperature-sensitive weathering stabilises the Earth’s climate over millions of years.' },
    { year: '2003', icon: '🐚', era: 2, sec: 5, title: 'Ocean acidification', text: 'Ken Caldeira and Michael Wickett warn that absorbing fossil carbon could lower ocean pH more than at any time in hundreds of millions of years.' }
  ];
  FIG['fig-lp8-timeline'] = function (figEl) {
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
     Figure: carbon reservoirs and residence times
     ----------------------------------------------------------------------- */
  FIG['fig-lp8-res'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var RS = [
      ['Atmosphere', 875, 200, 'exchanged with plants (about 120 GtC a year) and the ocean surface (about 80)', '#60a5fa'],
      ['Land plants', 450, 60, 'net growth from photosynthesis, returned by death and decay', GREEN],
      ['Soils', 1700, 60, 'dead plant matter, returned by microbes breathing it out', '#92400e'],
      ['Surface ocean', 900, 170, 'exchanged with the air and with deeper water', '#38bdf8'],
      ['Deep ocean', 37000, 40, 'water sinking and upwelling in the overturning circulation', '#1e3a8a'],
      ['Fossil fuels (known)', 1000, 10, 'today’s burning; natural formation is about 0.01 GtC a year', '#44403c'],
      ['Rocks (carbonates and kerogen)', 7e7, 0.2, 'volcanoes and metamorphism release, weathering and burial remove', '#a8a29e']];
    var k = 0;
    var svgWrap = div('', container);
    var act = buttons(container, RS.map(function (r) { return r[0].split(' (')[0]; }), function (i) { k = i; act(i); draw(); });
    var out = readout(container);
    function yrs(t) { return t < 100 ? (t < 10 ? t.toFixed(1) : Math.round(t)) + ' years' : t < 1e6 ? (Math.round(t / (t < 1e4 ? 10 : 1000)) * (t < 1e4 ? 10 : 1000)).toLocaleString('en-GB') + ' years' : Math.round(t / 1e6) + ' million years'; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 300, 'Horizontal bar chart of carbon stored in each reservoir on a logarithmic scale'), svg = A.svg, fs = A.fs, W = A.W;
      var narrow = W < 560, L = narrow ? 112 : 180, R = W - 16, top = 14, bh = 30, X = function (v) { return L + (R - L) * (Math.log10(v) - 2) / 6; };
      [2, 3, 4, 5, 6, 7, 8].forEach(function (p) { el('line', { x1: X(Math.pow(10, p)), y1: top - 4, x2: X(Math.pow(10, p)), y2: top + RS.length * bh + 2, stroke: c.faint }, svg); txt(svg, X(Math.pow(10, p)), top + RS.length * bh + 16, p === 2 ? '100' : p === 3 ? '1000' : '10' + ['', '', '', '', '⁴', '⁵', '⁶', '⁷', '⁸'][p], { size: fs(9), fill: c.muted }); });
      txt(svg, (L + R) / 2, top + RS.length * bh + 32, 'carbon stored (billion tonnes, GtC; log scale)', { size: fs(9), fill: c.muted });
      RS.forEach(function (r, i) {
        var y = top + i * bh;
        el('rect', { x: L, y: y + 4, width: X(r[1]) - L, height: bh - 10, fill: r[4], 'fill-opacity': i === k ? 0.95 : 0.4, stroke: i === k ? c.ink : 'none' }, svg);
        txt(svg, L - 6, y + bh / 2 + 3, narrow ? r[0].split(' (')[0] : r[0], { size: fs(narrow ? 9 : 10), fill: c.ink2, anchor: 'end', weight: i === k ? 700 : 400 });
        txt(svg, Math.min(X(r[1]) + 4, R - 40), y + bh / 2 + 3, r[1] >= 1e6 ? '~' + (r[1] / 1e6) + ' million' : r[1].toLocaleString('en-GB'), { size: fs(9), fill: i === k ? c.ink : c.muted, anchor: X(r[1]) + 4 > R - 40 ? 'end' : 'start' });
      });
      var r = RS[k], t = r[1] / r[2];
      out.innerHTML = '<strong>' + r[0] + '</strong>: about <strong>' + r[1].toLocaleString('en-GB') + ' GtC</strong>. Carbon flows in and out at about ' + r[2] + ' GtC a year (' + r[3] + '), so an atom stays on average about <strong>' + yrs(t) + '</strong>. The fast cycle (air, plants, soils, upper ocean) turns over in years to centuries; the deep ocean in about a thousand years; the rocks, holding almost all of the Earth’s surface carbon, over hundreds of millions of years. Burning fossil fuels moves carbon from the slow cycle into the fast one about a thousand times faster than nature does.' +
        NOTE + 'Round figures after the IPCC (Canadell and colleagues, 2021); the atmosphere value is for the early 2020s. Residence time = stock ÷ flux; the time for an extra pulse of CO₂ to be removed from the air is much longer, because the reservoirs exchange it back and forth.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: ocean carbonate chemistry (Bjerrum plot)
     ----------------------------------------------------------------------- */
  FIG['fig-lp8-ph'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var co2 = 420, pK1 = 5.95, pK2 = 9.05;
    function phOf(p) { return 8.18 - 0.8 * Math.log10(p / 280); }
    function fr(ph) { var h = Math.pow(10, -ph), k1 = Math.pow(10, -pK1), k2 = Math.pow(10, -pK2), d = h * h + k1 * h + k1 * k2; return [h * h / d, k1 * h / d, k1 * k2 / d]; }
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lp8-ph-c', label: 'Carbon dioxide in the air', min: 180, max: 1200, step: 5, value: co2, unit: ' ppm', onChange: function (x) { co2 = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'lp8-ph-c', co2 + ' ppm');
      var c = C(), A = newSVG(svgWrap, container, 270, 'Fractions of dissolved carbon as carbon dioxide, bicarbonate and carbonate against pH, with the surface ocean marked'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 226, x0: 5, x1: 10, y0: 0, y1: 1, xl: 'pH', yl: 'fraction of dissolved carbon', yt: [[0, '0'], [0.25, '0.25'], [0.5, '0.5'], [0.75, '0.75'], [1, '1']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o), cols = [AMBER, BLUE, PURPLE], nm = ['CO₂ (dissolved)', 'bicarbonate HCO₃⁻', 'carbonate CO₃²⁻'];
      [0, 1, 2].forEach(function (j) { fplot(svg, ax, o, function (p) { return fr(p)[j]; }, { stroke: cols[j], 'stroke-width': 2.6 }); });
      txt(svg, ax.X(5.2), ax.Y(0.92), W < 560 ? 'CO₂' : nm[0], { size: fs(10), fill: AMBER, anchor: 'start', weight: 600 });
      txt(svg, ax.X(7.3), ax.Y(0.55), W < 560 ? 'bicarbonate' : nm[1], { size: fs(10), fill: BLUE, weight: 600 });
      txt(svg, ax.X(9.4), ax.Y(0.96), W < 560 ? 'carbonate' : nm[2], { size: fs(10), fill: PURPLE, anchor: 'end', weight: 600 });
      var ph = phOf(co2), p0 = phOf(280), f = fr(ph), f0 = fr(p0);
      el('rect', { x: ax.X(7.7), y: o.T, width: ax.X(8.3) - ax.X(7.7), height: o.B - o.T, fill: TEAL, 'fill-opacity': 0.07 }, svg);
      el('line', { x1: ax.X(p0), y1: o.T, x2: ax.X(p0), y2: o.B, stroke: c.muted, 'stroke-dasharray': '3 3' }, svg);
      el('line', { x1: ax.X(ph), y1: o.T, x2: ax.X(ph), y2: o.B, stroke: RED, 'stroke-width': 2 }, svg);
      [0, 1, 2].forEach(function (j) { el('circle', { cx: ax.X(ph), cy: ax.Y(f[j]), r: 4.5, fill: cols[j], stroke: '#fff' }, svg); });
      txt(svg, ax.X(ph) + 4, o.B - 6, 'pH ' + ph.toFixed(2), { size: fs(10), fill: RED, anchor: 'start', weight: 700 });
      var dH = Math.round(100 * (Math.pow(10, p0 - ph) - 1));
      out.innerHTML = 'With ' + co2 + ' ppm of CO₂ in the air, the surface ocean has a pH of about <strong>' + ph.toFixed(2) + '</strong>, against ' + p0.toFixed(2) + ' before industrialisation (280 ppm): ' + (dH >= 0 ? '<strong>' + dH + '% more</strong>' : Math.abs(dH) + '% fewer') + ' hydrogen ions. Carbon dioxide dissolves to make carbonic acid, and most of it reacts with carbonate ions to make bicarbonate. That reaction is why the ocean can hold some fifty times more carbon than the air, but it uses up carbonate: its share of the dissolved carbon is now <strong>' + (100 * f[2]).toFixed(1) + '%</strong>, against ' + (100 * f0[2]).toFixed(1) + '% before industrialisation. Carbonate is the ion that corals, shellfish and plankton need to build their shells. And as carbonate runs low, each extra tonne of CO₂ is harder to absorb: the <strong>Revelle buffer factor</strong> means the surface ocean takes up only about a tenth of the proportional change in air.' +
        NOTE + 'Fractions from the two dissociation constants of carbonic acid in seawater (pK₁ ≈ 5.95, pK₂ ≈ 9.05, roughly for 15 °C); pH from a simple fit to surface-ocean values, pH ≈ 8.18 − 0.8 log₁₀(CO₂/280). Shaded band: typical surface-ocean range.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the weathering thermostat
     ----------------------------------------------------------------------- */
  FIG['fig-lp8-therm'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var v = 2, P = 0;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lp8-th-v', label: 'Volcanic outgassing (× today)', min: 0.5, max: 3, step: 0.1, value: v, unit: '', onChange: function (x) { v = x; draw(); } });
    FIG.slider(ctr, { id: 'lp8-th-p', label: 'Sudden carbon release at the start', min: 0, max: 10000, step: 500, value: P, unit: ' GtC', onChange: function (x) { P = x; draw(); } });
    var out = readout(container);
    function run() { var M0 = 38000, V0 = 0.1, M = M0 + P, dt = 2000, R = []; for (var k = 0; k <= 1500; k++) { var r = M / M0, T = 3 * Math.log(r) / Math.LN2; R.push([k * dt / 1e6, T, r]); M += dt * (V0 * v - V0 * Math.pow(r, 0.66)); } return R; }
    function draw() {
      setVal(container, 'lp8-th-v', '× ' + v.toFixed(1)); setVal(container, 'lp8-th-p', P.toLocaleString('en-GB') + ' GtC');
      var c = C(), A = newSVG(svgWrap, container, 270, 'Global temperature change over three million years as weathering brings carbon dioxide back into balance with volcanic outgassing'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 226, x0: 0, x1: 3, y0: -4, y1: 10, xl: 'time (million years)', yl: 'temperature change (°C)' };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o), R = run(), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), Teq = 3 * Math.log(Math.pow(v, 1 / 0.66)) / Math.LN2;
      el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.ink2 }, svg);
      el('line', { x1: o.L, y1: ax.Y(Teq), x2: o.R, y2: ax.Y(Teq), stroke: TEAL, 'stroke-dasharray': '6 4' }, cl);
      txt(svg, o.R - 4, ax.Y(Teq) - 5, 'new balance ' + (Teq >= 0 ? '+' : '−') + Math.abs(Teq).toFixed(1) + ' °C', { size: fs(10), fill: TEAL, anchor: 'end', weight: 600 });
      el('path', { d: 'M' + R.map(function (q) { return ax.X(q[0]) + ' ' + ax.Y(q[1]); }).join(' L'), fill: 'none', stroke: RED, 'stroke-width': 3 }, cl);
      var half = null, T0 = R[0][1]; for (var i = 1; i < R.length; i++) if (Math.abs(R[i][1] - Teq) < Math.abs(T0 - Teq) / 2) { half = R[i][0]; break; }
      out.innerHTML = 'Volcanoes and metamorphism release CO₂ slowly; rain, slightly acidic with dissolved CO₂, weathers silicate rocks, and rivers carry the products to the sea, where the carbon is locked into limestone. Weathering is faster when it is warmer and wetter, so it acts as a <strong>thermostat</strong>: with outgassing at ' + v.toFixed(1) + ' times today’s rate, carbon builds up until the climate is warm enough for weathering to keep pace, about <strong>' + (Teq >= 0 ? '+' : '−') + Math.abs(Teq).toFixed(1) + ' °C</strong>. ' + (half !== null && Math.abs(T0 - Teq) > 0.2 ? 'Half the adjustment takes about <strong>' + Math.round(half * 1000) + ' thousand years</strong>. ' : '') + (P > 0 ? 'A sudden release of ' + P.toLocaleString('en-GB') + ' GtC first warms the Earth by ' + R[0][1].toFixed(1) + ' °C; the thermostat then removes it, but only over hundreds of thousands of years, as after the Paleocene–Eocene Thermal Maximum 56 million years ago.' : 'Try adding a sudden release of carbon.') +
        NOTE + 'Toy model after Walker, Hays and Kasting (1981): exchangeable carbon in air and ocean (38,000 GtC) gains outgassing of 0.1 GtC a year × the multiplier and loses weathering ∝ (CO₂)<sup>0.4</sup> e<sup>0.06ΔT</sup>, with 3 °C of warming per doubling of CO₂. It ignores the faster ocean and sediment responses.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the Keeling curve
     ----------------------------------------------------------------------- */
  FIG['fig-lp8-keel'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var yr = 2000, zoom = 0;
    function tr(t) { var d = t - 1958; return 315 + 0.80 * d + 0.0128 * d * d; }
    function co(t) { return tr(t) + 3 * Math.cos(2 * Math.PI * (t - 0.37)); }
    var svgWrap = div('', container);
    var act = buttons(container, ['1958 to 2024', 'Zoom in: three years'], function (k) { zoom = k; act(k); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lp8-kc-y', label: 'Year', min: 1959, max: 2022, step: 1, value: yr, unit: '', onChange: function (x) { yr = x; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'lp8-kc-y', String(yr));
      var c = C(), A = newSVG(svgWrap, container, 270, 'Carbon dioxide at Mauna Loa against time, rising steadily with a yearly saw-tooth'), svg = A.svg, fs = A.fs, W = A.W;
      var x0 = zoom ? yr - 1 : 1958, x1 = zoom ? yr + 2 : 2024.5, y0 = zoom ? Math.floor(tr(yr - 1) - 5) : 310, y1 = zoom ? Math.ceil(tr(yr + 2) + 5) : 430;
      var o = { L: 50, R: W - 14, T: 14, B: 226, x0: x0, x1: x1, y0: y0, y1: y1, xl: 'year', yl: 'CO₂ (ppm)' };
      if (zoom) o.xt = [[yr - 1, String(yr - 1)], [yr, String(yr)], [yr + 1, String(yr + 1)], [yr + 2, String(yr + 2)]];
      else o.xt = [[1960, '1960'], [1980, '1980'], [2000, '2000'], [2020, '2020']];
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o), cl = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      fplot(cl, ax, o, co, { stroke: RED, 'stroke-width': zoom ? 2.6 : 1.2 }, zoom ? 300 : 1600);
      fplot(cl, ax, o, tr, { stroke: c.ink2, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' });
      if (!zoom) el('rect', { x: ax.X(yr), y: o.T, width: ax.X(yr + 1) - ax.X(yr), height: o.B - o.T, fill: PURPLE, 'fill-opacity': 0.25 }, svg);
      else { txt(svg, ax.X(yr + 0.37), ax.Y(co(yr + 0.37)) - 8, 'May peak', { size: fs(9), fill: c.muted }); txt(svg, ax.X(yr + 0.87), ax.Y(co(yr + 0.87)) + 16, 'autumn low', { size: fs(9), fill: c.muted }); }
      var g = 0.80 + 2 * 0.0128 * (yr - 1958), em = 2.0 + 0.135 * (yr - 1960), af = g * 2.12 / em;
      out.innerHTML = 'In ' + yr + ' carbon dioxide averaged about <strong>' + tr(yr).toFixed(0) + ' ppm</strong> and was rising by about <strong>' + g.toFixed(1) + ' ppm a year</strong>, against about 280 ppm before industrialisation. Each spring and summer the forests of the Northern Hemisphere draw CO₂ down, and each autumn and winter decay returns it: the yearly saw-tooth of about 6 ppm is the planet breathing. One ppm is about 2.12 GtC, so the rise that year was about ' + (g * 2.12).toFixed(1) + ' GtC, compared with roughly ' + em.toFixed(1) + ' GtC emitted from fossil fuels, cement and land use: about <strong>' + Math.round(100 * af) + '%</strong> stayed in the air, the rest was taken up by the ocean and land.' +
        NOTE + 'Smooth fit to the Mauna Loa annual means (Keeling, 1960 and onwards) with an idealised seasonal cycle; emissions are a rough linear trend through the Global Carbon Budget (Friedlingstein and colleagues, 2023). Not the measured data.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-lp8'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Where is most of the Earth’s surface carbon stored?', options: ['In rocks', 'In the air', 'In plants', 'In the ocean surface'], answer: 0, explanation: 'Limestone and kerogen.' },
      { question: 'The yearly saw-tooth in the Keeling curve is caused by…', options: ['Plants growing and decaying in the Northern Hemisphere', 'Volcanoes', 'Holidays', 'The Moon'], answer: 0, explanation: 'Seasonal photosynthesis.' },
      { question: 'Roughly what fraction of emitted CO₂ stays in the air?', options: ['About half', 'All of it', 'None', 'A tenth'], answer: 0, explanation: 'The airborne fraction.' },
      { question: 'Adding CO₂ to seawater makes it…', options: ['More acidic, with less carbonate', 'More alkaline', 'Saltier', 'Colder'], answer: 0, explanation: 'Ocean acidification.' },
      { question: 'The Revelle buffer factor means…', options: ['The ocean takes up proportionally less extra CO₂ than expected', 'The ocean absorbs everything', 'pH never changes', 'Air holds more carbon than sea'], answer: 0, explanation: 'Carbonate is used up.' },
      { question: 'The weathering thermostat works because weathering is…', options: ['Faster when it is warmer and wetter', 'Constant', 'Faster when cold', 'Caused by ice only'], answer: 0, explanation: 'Walker, Hays and Kasting.' },
      { question: 'How long does the thermostat take to act?', options: ['Hundreds of thousands of years', 'A year', 'A decade', 'A century'], answer: 0, explanation: 'Too slow to help us now.' },
      { question: 'Who began measuring CO₂ on Mauna Loa in 1958?', options: ['Charles David Keeling', 'Svante Arrhenius', 'Roger Revelle', 'Jan Ingenhousz'], answer: 0, explanation: 'The Keeling curve.' },
      { question: 'The Suess effect is…', options: ['Dilution of radiocarbon by fossil carbon', 'Ocean warming', 'Volcanic cooling', 'A tide'], answer: 0, explanation: 'Fossil carbon has no ¹⁴C.' },
      { question: 'Burning fossil fuels moves carbon…', options: ['From the slow cycle to the fast cycle', 'From the air to rocks', 'From plants to the core', 'Nowhere'], answer: 0, explanation: 'About a thousand times faster than nature.' }
    ]);
  };
})();
