/* ==========================================================================
   RNLearn — Climates and Biomes of the World | Mountains and Rain Shadows, Part 4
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
  /* Climates and Biomes shared helpers */
  function vleg(svg, items, x, y, fs, col) { items.forEach(function (q, i) { var yy = y + i * 16; el('line', { x1: x, y1: yy, x2: x + 18, y2: yy, stroke: q[0], 'stroke-width': 2.4, 'stroke-dasharray': q[2] || 'none' }, svg); txt(svg, x + 24, yy + 4, q[1], { size: fs(9), fill: col, anchor: 'start' }); }); }
  function wide(o, W, pw, l) { if (W > 700) { pw = pw || 640; o.L = (W - pw) / 2 + (l || 50); o.R = o.L + pw - (l || 50) - 14; } return o; }
  function pct(x, d) { return (100 * x).toFixed(d === undefined ? 1 : d) + '%'; }
  function npdf(x, m, s) { return Math.exp(-0.5 * (x - m) * (x - m) / (s * s)) / (s * Math.sqrt(2 * Math.PI)); }
  function polyline(svg, pts, attrs) { var a = attrs || {}; a.points = pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '); a.fill = a.fill || 'none'; return el('polyline', a, svg); }
  // naive DFT magnitude: returns array of |X_k| for k = 0..N/2
  function dftMag(x) { var N = x.length, out = []; for (var k = 0; k <= N / 2; k++) { var re = 0, im = 0; for (var n = 0; n < N; n++) { var a = -2 * Math.PI * k * n / N; re += x[n] * Math.cos(a); im += x[n] * Math.sin(a); } out.push(Math.sqrt(re * re + im * im)); } return out; }
  function db(x) { return 20 * Math.log10(Math.max(1e-12, x)); }
  function log2(x) { return Math.log(x) / Math.LN2; }
  // stem plot helper: pts [[x,y]], baseline y0
  function stems(svg, ax, pts, col, r) { pts.forEach(function (p) { el('line', { x1: ax.X(p[0]), y1: ax.Y(0), x2: ax.X(p[0]), y2: ax.Y(p[1]), stroke: col, 'stroke-width': 1.4 }, svg); el('circle', { cx: ax.X(p[0]), cy: ax.Y(p[1]), r: r || 3, fill: col }, svg); }); }
  /* Land outlines: Natural Earth 1:110m land (public domain), simplified; coordinates are degrees × 2 */
  var WORLD = [[-119,-160,-120,-162,-133,-161,-119,-160],[-90,-156,-88,-157,-87,-160,-108,-161,-97,-156,-90,-156],[-137,-142,-138,-144,-142,-145,-150,-143,-144,-142,-143,-139,-141,-138,-137,-142],[-117,-128,-124,-130,-124,-132,-131,-136,-124,-141,-122,-147,-141,-153,-154,-153,-147,-156,-156,-157,-156,-158,-116,-166,-100,-163,-86,-164,-57,-161,-59,-159,-71,-159,-71,-156,-35,-150,-31,-149,-33,-148,-31,-146,-21,-143,-15,-143,-14,-142,0,-143,15,-140,22,-142,27,-140,54,-141,68,-137,77,-140,109,-132,123,-136,138,-136,139,-138,136,-141,138,-141,136,-144,140,-145,148,-140,155,-139,166,-134,174,-134,176,-132,179,-134,192,-135,199,-134,206,-131,212,-134,227,-132,240,-135,270,-132,270,-131,275,-134,291,-134,298,-137,309,-137,323,-141,342,-143,339,-147,332,-149,327,-152,329,-156,334,-158,324,-158,320,-162,339,-168,360,-169,360,-180,-360,-180,-360,-169,-358,-168,-340,-168,-316,-171,-286,-170,-307,-167,-306,-164,-314,-162,-301,-163,-293,-161,-311,-158,-316,-156,-317,-154,-303,-155,-292,-153,-292,-151,-290,-150,-228,-147,-225,-149,-201,-151,-200,-150,-205,-148,-207,-145,-193,-147,-180,-147,-178,-145,-150,-148,-135,-145,-137,-139,-135,-135,-126,-129,-116,-127,-114,-127,-117,-128],[-136,-108,-130,-109,-138,-111,-149,-106,-142,-108,-139,-105,-136,-108],[291,-82,297,-82,296,-86,292,-87,289,-82,291,-82],[346,-82,348,-83,346,-88,343,-88,339,-93,333,-92,334,-90,346,-82],[349,-72,354,-76,357,-75,350,-83,350,-80,348,-79,349,-75,345,-69,349,-72],[100,-27,101,-31,99,-31,94,-50,91,-51,88,-50,87,-44,89,-40,89,-32,95,-29,98,-24,100,-27],[287,-28,291,-30,293,-38,298,-41,306,-52,306,-63,300,-75,293,-78,290,-76,287,-78,281,-76,279,-72,276,-71,276,-69,274,-71,276,-66,272,-70,269,-65,263,-63,252,-64,247,-68,240,-68,236,-70,230,-68,231,-63,227,-52,228,-53,227,-49,228,-44,228,-45,233,-41,242,-39,251,-28,254,-28,259,-30,261,-25,265,-24,265,-22,273,-24,271,-30,280,-35,283,-30,284,-22,287,-28],[217,-14,222,-13,231,-17,217,-16,211,-14,212,-12,217,-14],[268,-2,271,-7,277,-3,289,-8,295,-12,294,-15,301,-21,296,-20,289,-15,285,-19,275,-17,277,-15,276,-11,267,-7,266,-8,264,-6,267,-4,261,-2,265,-1,268,-2],[250,3,247,0,240,0,242,-3,247,-1,243,-4,246,-11,244,-11,245,-9,243,-9,242,-5,241,-11,239,-11,238,-6,240,1,250,3],[212,-12,205,-8,191,11,195,10,208,0,207,-1,212,-6,212,-12],[236,4,238,2,236,2,232,-8,220,-6,218,-1,219,4,222,4,226,6,233,14,238,11,235,6,236,4],[253,17,251,11,247,16,244,14,247,17,251,18,251,20,253,17],[162,12,160,14,160,20,164,15,162,12],[243,37,244,37,245,34,243,29,248,28,248,25,241,28,242,29,240,30,240,33,243,37],[-145,40,-137,37,-143,35,-148,36,-149,37,-145,37,-147,39,-145,40],[-159,46,-148,41,-156,40,-154,41,-157,43,-164,45,-170,44,-165,46,-159,46],[282,74,281,70,272,67,270,69,262,68,264,66,263,63,260,63,259,67,265,71,271,71,273,75,275,74,279,76,281,82,283,83,284,80,282,74],[288,88,291,89,291,87,280,83,284,91,288,88],[-247,97,-251,98,-257,102,-252,101,-247,97],[-112,101,-114,100,-107,98,-106,93,-108,94,-108,96,-111,94,-119,95,-115,101,-112,103,-112,101],[287,101,289,98,286,99,285,96,287,92,285,93,284,92,283,107,285,109,287,101],[-14,105,-20,104,-18,106,-19,108,-13,110,-11,109,-14,105],[-6,117,-8,115,-4,115,-6,112,3,105,3,103,-10,100,-7,103,-11,104,-8,105,-9,107,-6,108,-10,110,-10,112,-11,111,-12,114,-10,117,-6,117],[-170,131,-160,127,-174,127,-170,131],[-29,133,-27,130,-37,127,-46,128,-44,129,-48,130,-44,131,-49,131,-44,133,-41,131,-29,133],[-350,133,-344,134,-340,132,-345,131,-346,129,-357,132,-360,132,-360,130,-360,138,-350,133],[-181,139,-181,137,-178,139,-175,134,-171,140,-165,139,-163,138,-164,136,-163,135,-167,133,-172,133,-175,130,-186,124,-189,118,-186,118,-185,114,-165,110,-164,107,-160,102,-157,105,-160,109,-153,113,-157,118,-155,120,-156,125,-148,125,-139,122,-139,118,-135,116,-129,121,-123,114,-124,113,-115,109,-111,104,-120,100,-133,100,-142,94,-130,98,-128,97,-130,96,-129,92,-123,92,-121,94,-120,92,-131,87,-132,89,-129,91,-134,90,-141,86,-140,83,-147,82,-144,82,-148,82,-150,78,-151,79,-150,77,-152,74,-153,78,-153,76,-154,76,-151,71,-163,63,-161,50,-163,52,-168,60,-178,61,-178,59,-180,58,-188,59,-193,57,-196,45,-193,39,-189,36,-184,37,-182,39,-181,42,-174,43,-178,32,-167,31,-168,22,-163,18,-159,19,-154,17,-150,22,-144,25,-142,24,-144,23,-143,18,-143,22,-140,24,-136,21,-124,21,-125,20,-114,12,-108,12,-103,8,-100,3,-101,0,-97,0,-97,-2,-96,-1,-90,-3,-89,-5,-80,-6,-71,-10,-69,-15,-70,-18,-77,-26,-79,-36,-82,-44,-95,-50,-98,-57,-108,-69,-112,-70,-117,-68,-114,-74,-118,-77,-125,-78,-125,-82,-130,-82,-130,-84,-127,-85,-130,-87,-131,-90,-135,-91,-135,-93,-131,-94,-132,-96,-138,-101,-136,-105,-142,-106,-142,-108,-150,-105,-151,-97,-148,-94,-151,-93,-149,-88,-146,-89,-145,-85,-149,-86,-146,-79,-147,-74,-143,-65,-140,-40,-143,-35,-152,-29,-160,-14,-162,-12,-163,-9,-160,-5,-162,-4,-162,-2,-154,8,-156,17,-159,18,-162,14,-171,20,-175,27,-182,28,-189,32,-193,31,-207,37,-211,40,-212,46,-228,63,-230,64,-229,60,-219,47,-220,46,-224,49,-225,52,-230,55,-228,57,-235,66,-241,69,-249,81,-248,91,-249,96,-245,94,-246,98,-255,102,-256,105,-268,116,-294,122,-303,118,-301,123,-317,112,-330,109,-315,115,-314,118,-324,117,-324,119,-328,120,-332,123,-329,126,-322,128,-323,129,-322,130,-330,129,-336,131,-329,133,-323,132,-334,137,-313,143,-273,138,-256,141,-252,139,-243,140,-230,138,-228,137,-231,136,-218,135,-216,136,-218,137,-216,137,-212,138,-203,135,-195,137,-192,136,-192,135,-188,138,-193,140,-190,144,-186,143,-183,140,-185,139,-181,139],[-228,146,-220,146,-216,143,-217,146,-213,146,-209,142,-202,139,-205,139,-205,138,-232,138,-235,140,-225,141,-236,141,-232,143,-239,143,-236,145,-228,146],[-173,146,-172,145,-165,148,-161,144,-156,145,-148,143,-144,143,-136,140,-134,138,-138,137,-124,134,-128,130,-136,133,-129,127,-130,125,-138,127,-132,124,-150,129,-155,128,-157,129,-156,131,-148,131,-146,135,-158,140,-177,141,-179,142,-177,142,-180,142,-180,144,-177,147,-172,148,-173,146],[-201,148,-195,148,-196,146,-193,145,-193,143,-199,143,-205,145,-201,145,-203,147,-201,148],[-186,146,-191,144,-192,147,-181,148,-186,146],[-241,143,-246,142,-252,144,-248,147,-250,149,-235,148,-231,147,-241,143],[290,151,289,150,278,149,274,151,278,152,290,151],[-197,153,-195,153,-196,150,-205,151,-205,153,-197,153],[-216,152,-212,152,-213,150,-227,149,-224,150,-235,150,-231,153,-218,151,-221,153,-216,152],[115,141,103,143,111,150,138,153,117,149,111,145,115,141],[-189,154,-178,151,-162,151,-160,150,-185,150,-188,153,-194,154,-189,154],[-232,155,-234,153,-246,152,-232,155],[214,154,228,152,219,148,246,146,247,147,254,147,263,142,265,144,280,143,278,145,281,146,299,144,306,142,318,142,322,139,336,139,339,137,342,138,341,140,357,139,360,138,360,130,355,129,359,125,347,123,341,120,338,121,327,120,324,116,326,115,324,110,321,109,314,102,311,111,312,114,327,122,329,125,320,121,319,124,313,123,308,120,310,118,284,118,270,109,276,108,280,108,283,104,280,97,276,93,270,87,265,87,255,80,259,74,258,70,253,69,252,73,254,74,249,76,251,79,242,78,244,81,243,82,236,78,235,77,238,75,245,75,238,70,244,63,243,56,237,49,232,46,222,43,221,41,217,43,212,40,219,27,218,23,210,17,210,20,200,27,198,18,206,11,208,3,203,6,200,13,197,16,198,23,194,34,191,31,188,32,189,36,183,46,174,43,173,40,161,32,160,21,155,16,147,32,145,43,141,42,133,51,115,51,113,54,109,53,103,56,100,60,96,60,102,50,103,52,104,48,108,48,113,53,114,48,120,45,115,38,111,34,97,28,87,25,85,34,78,43,77,47,69,56,70,59,68,55,65,60,71,46,74,44,75,37,87,25,85,23,89,21,102,24,102,21,95,8,81,-5,78,-9,78,-13,81,-22,82,-29,79,-33,70,-40,71,-47,65,-51,64,-58,56,-66,52,-68,39,-70,37,-68,36,-63,30,-54,29,-44,24,-36,27,-21,24,-10,18,-2,19,7,17,10,12,9,9,13,-4,9,-18,10,-25,15,-33,24,-35,29,-32,36,-34,44,-29,53,-19,60,-19,65,-12,72,-4,70,3,73,19,75,22,74,21,68,38,61,40,64,43,66,58,62,62,63,68,62,72,69,72,73,55,73,52,79,58,82,67,84,77,82,83,84,73,90,78,95,70,93,73,90,68,89,65,91,67,92,61,93,55,85,58,82,45,81,48,75,46,76,46,73,45,73,39,81,39,83,26,91,25,91,25,88,37,80,34,81,34,78,32,76,31,80,18,89,13,86,6,86,6,84,2,82,0,77,-4,73,-11,72,-13,74,-18,74,-19,86,-3,88,-2,92,-9,97,-3,97,-4,100,3,100,9,106,16,107,18,108,17,114,21,115,22,113,19,111,22,108,39,109,43,110,43,115,48,114,49,117,47,118,58,120,46,120,43,121,43,126,51,130,44,131,43,129,36,125,34,123,38,120,34,117,32,112,26,111,21,119,17,117,11,117,10,124,21,129,30,136,49,142,56,142,63,141,60,140,62,139,81,136,82,134,80,133,66,133,70,132,70,129,74,128,73,130,74,130,79,129,81,130,80,131,84,133,88,132,89,134,87,137,93,137,94,135,91,134,93,133,107,138,109,138,107,136,118,138,120,137,122,138,120,139,121,140,137,136,138,137,134,139,133,142,138,146,145,146,144,143,146,141,145,138,147,137,143,133,145,132,150,136,150,138,147,139,149,141,146,143,150,144,149,146,151,145,151,143,153,142,152,144,155,145,163,144,161,147,174,148,172,149,174,150,202,153,209,155,214,154],[210,157,199,156,204,159,210,157],[37,159,43,158,32,154,21,159,37,159],[51,161,55,160,46,159,35,161,51,161],[200,158,190,158,182,161,192,163,200,160,200,158],[-174,159,-172,159,-182,156,-193,160,-185,163,-174,159],[-137,166,-124,165,-135,163,-131,163,-142,160,-154,159,-151,157,-160,154,-156,154,-161,152,-179,153,-176,154,-177,156,-170,155,-176,157,-170,159,-174,161,-164,161,-175,161,-183,164,-137,166],[-54,167,-42,165,-63,164,-24,163,-40,160,-35,160,-39,158,-39,155,-37,154,-43,153,-40,152,-39,150,-41,150,-39,149,-47,147,-45,144,-50,145,-44,141,-51,143,-50,142,-53,140,-45,140,-80,131,-86,125,-87,120,-97,122,-103,127,-108,134,-102,140,-109,139,-109,142,-103,141,-112,143,-109,145,-117,151,-137,152,-143,154,-134,155,-147,156,-131,159,-136,160,-125,164,-101,165,-89,163,-94,165,-87,166,-54,167]];
  var D2R = Math.PI / 180;
  // draw land polygons; proj(lon, lat) -> [x, y]; returns nothing
  function drawLand(svg, proj, fill, stroke, clipFn) {
    WORLD.forEach(function (r) { var P = []; for (var i = 0; i < r.length; i += 2) { var q = proj(r[i] / 2, r[i + 1] / 2); if (q) P.push(q); } if (P.length > 2) el('polygon', { points: P.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: fill, stroke: stroke || 'none', 'stroke-width': 0.6, 'stroke-linejoin': 'round' }, svg); });
  }
  // orthographic projection centred on (lon0, lat0), radius R, centre (cx, cy); points beyond the limb are pushed onto it
  function ortho(lon0, lat0, R, cx, cy) {
    var s0 = Math.sin(lat0 * D2R), c0 = Math.cos(lat0 * D2R);
    return function (lon, lat, raw) {
      var l = (lon - lon0) * D2R, f = lat * D2R, x = Math.cos(f) * Math.sin(l), y = c0 * Math.sin(f) - s0 * Math.cos(f) * Math.cos(l), z = s0 * Math.sin(f) + c0 * Math.cos(f) * Math.cos(l);
      if (z < 0) { if (raw) return null; var n = Math.sqrt(x * x + y * y) || 1; x /= n; y /= n; }
      return [cx + R * x, cy - R * y];
    };
  }
  function hav(lon1, lat1, lon2, lat2) { var a = Math.pow(Math.sin((lat2 - lat1) * D2R / 2), 2) + Math.cos(lat1 * D2R) * Math.cos(lat2 * D2R) * Math.pow(Math.sin((lon2 - lon1) * D2R / 2), 2); return 2 * Math.asin(Math.min(1, Math.sqrt(a))); }
  // smooth synthetic terrain on [0,1]^2
  function terrain(x, y) { return 420 * Math.exp(-(Math.pow(x - 0.32, 2) + Math.pow(y - 0.38, 2)) / 0.025) + 300 * Math.exp(-(Math.pow(x - 0.7, 2) + Math.pow(y - 0.62, 2)) / 0.04) + 160 * Math.exp(-(Math.pow(x - 0.62, 2) + Math.pow(y - 0.2, 2)) / 0.012) + 60 * Math.sin(5 * x + 2 * y) + 120 * y + 80; }
  // marching squares on grid G (rows of values), returns array of segments [[x1,y1,x2,y2]] in grid units for level v
  function contourSeg(G, v) {
    var S = [], ny = G.length, nx = G[0].length;
    for (var j = 0; j < ny - 1; j++) for (var i = 0; i < nx - 1; i++) {
      var a = G[j][i], b = G[j][i + 1], c = G[j + 1][i + 1], d = G[j + 1][i], P = [];
      function e(p1, p2, v1, v2) { var t = (v - v1) / (v2 - v1); P.push([p1[0] + t * (p2[0] - p1[0]), p1[1] + t * (p2[1] - p1[1])]); }
      if ((a < v) !== (b < v)) e([i, j], [i + 1, j], a, b);
      if ((b < v) !== (c < v)) e([i + 1, j], [i + 1, j + 1], b, c);
      if ((c < v) !== (d < v)) e([i + 1, j + 1], [i, j + 1], c, d);
      if ((d < v) !== (a < v)) e([i, j + 1], [i, j], d, a);
      if (P.length >= 2) S.push([P[0][0], P[0][1], P[1][0], P[1][1]]);
      if (P.length === 4) S.push([P[2][0], P[2][1], P[3][0], P[3][1]]);
    }
    return S;
  }
  function hcol(h, a) { var t = Math.max(0, Math.min(1, h)), st = [[0, [70, 140, 80]], [0.35, [170, 190, 110]], [0.65, [190, 150, 100]], [1, [245, 245, 240]]]; for (var k = 1; k < st.length; k++) if (t <= st[k][0]) { var u = (t - st[k - 1][0]) / (st[k][0] - st[k - 1][0]), A = st[k - 1][1], B = st[k][1]; return 'rgba(' + [0, 1, 2].map(function (m) { return Math.round(A[m] + u * (B[m] - A[m])); }).join(',') + ',' + (a === undefined ? 1 : a) + ')'; } return 'rgb(245,245,240)'; }
  function toggles(container, names, state, onChange) {
    var row = div('', container); row.style.cssText = ROW_CSS;
    names.forEach(function (q, i) { var b = btn(q, row); b.classList.toggle('active', !!state[i]); b.addEventListener('click', function () { state[i] = !state[i]; b.classList.toggle('active', state[i]); onChange(); }); });
  }
  function grid2(n, f) { var G = []; for (var j = 0; j <= n; j++) { var r = []; for (var i = 0; i <= n; i++) r.push(f(i / n, j / n)); G.push(r); } return G; }
  function rasterImg(svg, x, y, w, h, n, colf) { var cw = w / n, ch = h / n; for (var j = 0; j < n; j++) for (var i = 0; i < n; i++) el('rect', { x: x + i * cw, y: y + j * ch, width: cw + 0.6, height: ch + 0.6, fill: colf((i + 0.5) / n, (j + 0.5) / n) }, svg); }
  var MONTHS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
  function decl(day) { return 23.44 * Math.sin(2 * Math.PI * (day - 80) / 365) * D2R; }
  // daily-mean top-of-atmosphere insolation (W/m2) at latitude (deg) on day of year
  function insol(lat, day) { var f = lat * D2R, d = decl(day), x = -Math.tan(f) * Math.tan(d), h0 = x >= 1 ? 0 : x <= -1 ? Math.PI : Math.acos(x); return 1361 / Math.PI * (1 + 0.033 * Math.cos(2 * Math.PI * day / 365)) * (h0 * Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.sin(h0)); }
  function daylen(lat, day) { var x = -Math.tan(lat * D2R) * Math.tan(decl(day)); return x >= 1 ? 0 : x <= -1 ? 24 : 24 / Math.PI * Math.acos(x); }
  function esat(T) { return 6.112 * Math.exp(17.67 * T / (T + 243.5)); }
  // climograph: T in C, P in mm, 12 months
  function climograph(svg, c, fs, o, T, P) {
    var ax = plotAxes(svg, c, fs, { L: o.L, R: o.R, T: o.T, B: o.B, x0: 0, x1: 12, y0: o.t0 || -30, y1: o.t1 || 40, xl: '', yl: 'temperature (°C)', xt: MONTHS.map(function (m, i) { return [i + 0.5, m]; }), yt: [[-20, '−20'], [0, '0'], [20, '20'], [40, '40']].filter(function (t) { return t[0] >= (o.t0 || -30) && t[0] <= (o.t1 || 40); }) });
    var pm = o.p1 || 400, bw = (o.R - o.L) / 12 * 0.7;
    P.forEach(function (p, i) { var h = Math.min(p, pm) / pm * (o.B - o.T); el('rect', { x: ax.X(i + 0.5) - bw / 2, y: o.B - h, width: bw, height: h, fill: BLUE, 'fill-opacity': 0.55 }, svg); });
    polyline(svg, T.map(function (t, i) { return [ax.X(i + 0.5), ax.Y(t)]; }), { stroke: RED, 'stroke-width': 2.4 });
    txt(svg, o.R + 4, o.T + 8, pm + ' mm', { size: fs(8), fill: BLUE, anchor: 'start' });
    return ax;
  }
  // simplified Koppen classification; south = southern hemisphere
  function koppen(T, P, south) {
    var Ta = T.reduce(function (a, b) { return a + b; }) / 12, Pa = P.reduce(function (a, b) { return a + b; }), Tmax = Math.max.apply(null, T), Tmin = Math.min.apply(null, T);
    var sm = south ? [9, 10, 11, 0, 1, 2] : [3, 4, 5, 6, 7, 8], wm = south ? [3, 4, 5, 6, 7, 8] : [9, 10, 11, 0, 1, 2];
    var Ps = sm.reduce(function (a, i) { return a + P[i]; }, 0), Pw = wm.reduce(function (a, i) { return a + P[i]; }, 0);
    var thr = 20 * Ta + (Ps >= 0.7 * Pa ? 280 : Pw >= 0.7 * Pa ? 0 : 140);
    if (Tmax < 10) return Tmax < 0 ? ['EF', 'Ice cap'] : ['ET', 'Tundra'];
    if (Pa < thr) { var h = Ta >= 18 ? 'h' : 'k'; return Pa < thr / 2 ? ['BW' + h, Ta >= 18 ? 'Hot desert' : 'Cold desert'] : ['BS' + h, Ta >= 18 ? 'Hot steppe' : 'Cold steppe']; }
    var Pmin = Math.min.apply(null, P);
    if (Tmin >= 18) { if (Pmin >= 60) return ['Af', 'Tropical rainforest']; if (Pmin >= 100 - Pa / 25) return ['Am', 'Tropical monsoon']; return ['Aw', 'Tropical savanna']; }
    var Psmin = Math.min.apply(null, sm.map(function (i) { return P[i]; })), Pwmax = Math.max.apply(null, wm.map(function (i) { return P[i]; })), Pwmin = Math.min.apply(null, wm.map(function (i) { return P[i]; })), Psmax = Math.max.apply(null, sm.map(function (i) { return P[i]; }));
    var s2 = (Psmin < 40 && Psmin < Pwmax / 3) ? 's' : (Pwmin < Psmax / 10) ? 'w' : 'f';
    var warm = T.filter(function (t) { return t >= 10; }).length, t3 = Tmax >= 22 ? 'a' : warm >= 4 ? 'b' : Tmin < -38 ? 'd' : 'c';
    var g = Tmin > 0 ? 'C' : 'D', names = { C: 'Temperate', D: 'Continental' }, sn = { s: ', dry summer', w: ', dry winter', f: ', no dry season' }, tn = { a: ', hot summer', b: ', warm summer', c: ', cool summer', d: ', very cold winter' };
    return [g + s2 + t3, names[g] + sn[s2] + tn[t3]];
  }
  var CBCLIP = 0;
  function clipCircle(svg, cx, cy, r) { var id = 'cbclip' + (++CBCLIP), d = el('defs', {}, svg), cp = el('clipPath', { id: id }, d); el('circle', { cx: cx, cy: cy, r: r }, cp); return el('g', { 'clip-path': 'url(#' + id + ')' }, svg); }
  function clipRect(svg, x, y, w, h) { var id = 'cbclip' + (++CBCLIP), d = el('defs', {}, svg), cp = el('clipPath', { id: id }, d); el('rect', { x: x, y: y, width: w, height: h }, cp); return el('g', { 'clip-path': 'url(#' + id + ')' }, svg); }
  // moist adiabatic lapse rate (K/km) at temperature T (C) and pressure p (hPa)
  function gammaM(T, p) { var Tk = T + 273.15, es = esat(T), rs = 0.622 * es / (p - es), L = 2.5e6, Rd = 287, cp = 1004, g = 9.81; return 1000 * g * (1 + L * rs / (Rd * Tk)) / (cp + L * L * rs * 0.622 / (Rd * Tk * Tk)); }
  function presAt(z) { return 1013 * Math.exp(-z / 8.0); }
  // lift a parcel from (T0, Td0) at z0 to z1 (km), returns {T, Td, lcl}
  function liftParcel(T0, Td0, z0, z1, dz) { dz = dz || 0.05; var T = T0, Td = Td0, z = z0, lcl = null; while (z < z1 - 1e-9) { var h = Math.min(dz, z1 - z); if (T > Td + 0.01) { T -= 9.8 * h; Td -= 1.8 * h; if (T <= Td) { lcl = z + h; Td = T; } } else { T -= gammaM(T, presAt(z)) * h; Td = T; if (lcl === null) lcl = z; } z += h; } return { T: T, Td: Td, lcl: lcl }; }

  /* Series map */
  var SER_PART = 4;
  var SER_SLUGS = ['sunlight-and-the-seasons', 'the-global-wind-belts', 'monsoons', 'mountains-and-rain-shadows', 'classifying-climates', 'deserts-of-the-world', 'tropical-rainforests', 'tundra-and-the-polar-world', 'soils-of-the-world', 'biomes-on-the-move'];
  var SER_PARTS = [
    ['Sunlight and the Seasons', 'Axial tilt, insolation by latitude and season, day length and the energy surplus of the tropics.'],
    ['The Global Wind Belts', 'Hadley cells, the Coriolis effect, trade winds, westerlies, the ITCZ and jet streams.'],
    ['Monsoons', 'Land–sea heating contrasts, the migrating rain belt and the monsoons of Asia and Africa.'],
    ['Mountains and Rain Shadows', 'Lapse rates, orographic rain, föhn winds and the dry lee of mountains.'],
    ['Classifying Climates', 'Köppen’s climate types, climographs and continentality.'],
    ['Deserts of the World', 'Subtropical highs, cold currents, continental interiors and the aridity index.'],
    ['Tropical Rainforests', 'Convection and daily rain, nutrient cycling, forest layers and biodiversity.'],
    ['Tundra and the Polar World', 'Permafrost, the active layer, the treeline and the ice–albedo feedback.'],
    ['Soils of the World', 'Soil formation, horizons, texture and how climate shapes soils.'],
    ['Biomes on the Move', 'Whittaker’s biome diagram, climate velocity and shifting ranges.']
  ];
  var SER_SHORT = ['Seasons', 'Wind belts', 'Monsoons', 'Rain shadows', 'Köppen', 'Deserts', 'Rainforests', 'Tundra', 'Soils', 'Shifting biomes'];
  var SER_GROUPS = [[0, '#2563eb', 'Blue: how climate works (Parts 1–4).'], [4, '#0d9488', 'Teal: the world’s climates and biomes (5–8).'], [8, '#7c3aed', 'Purple: soils and change (9–10).']];
  FIG['fig-cb-map'] = function (figEl) {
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
    { name: 'Climbing mountains', color: '#b45309' },
    { name: 'Explaining the föhn', color: '#2563eb' },
    { name: 'Modern mountain climate', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1648', icon: '⛰️', era: 0, sec: 3, title: 'Puy de Dôme', text: 'Florin Périer, at Blaise Pascal’s request, shows the barometer falls on climbing a mountain.' },
    { year: '1787', icon: '🧗', era: 0, sec: 3, title: 'Mont Blanc', text: 'Horace-Bénédict de Saussure makes scientific measurements near the summit of Mont Blanc.' },
    { year: '1802', icon: '🌋', era: 0, sec: 7, title: 'Chimborazo', text: 'Alexander von Humboldt and Aimé Bonpland climb high on Chimborazo, recording plants by altitude.' },
    { year: '1807', icon: '🗺️', era: 0, sec: 7, title: 'Tableau physique', text: 'Humboldt publishes his famous cross-section of plant zones on the Andes.' },
    { year: '1866', icon: '🌬️', era: 1, sec: 6, title: 'Föhn explained', text: 'Julius von Hann explains the warm, dry föhn wind as air warming by compression as it descends.' },
    { year: '1979', icon: '📘', era: 2, sec: 5, title: 'Mountains and the atmosphere', text: 'Ronald Smith reviews the physics of airflow over mountains.' },
    { year: '2004', icon: '🌲', era: 2, sec: 7, title: 'Treeline temperatures', text: 'Christian Körner and Jens Paulsen find treelines worldwide share a similar growing-season temperature.' }
  ];
  FIG['fig-cb4-timeline'] = function (figEl) {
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
     Figure: a rising parcel and the lapse rate
     ----------------------------------------------------------------------- */
  FIG['fig-cb4-parcel'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var T0 = 25, Td0 = 17, env = 6.5;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cb4-p-t', label: 'Surface temperature', min: 0, max: 40, step: 1, value: T0, unit: '°C', onChange: function (x) { T0 = x; if (Td0 > T0) Td0 = T0; draw(); } });
    FIG.slider(ctr, { id: 'cb4-p-d', label: 'Surface dew point', min: -10, max: 30, step: 1, value: Td0, unit: '°C', onChange: function (x) { Td0 = Math.min(x, T0); draw(); } });
    FIG.slider(ctr, { id: 'cb4-p-e', label: 'Environmental lapse rate', min: 3, max: 10, step: 0.1, value: env, unit: '°C/km', onChange: function (x) { env = x; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 260, 'Temperature of a rising parcel and of the surrounding air against height'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 216, x0: -50, x1: 40, y0: 0, y1: 10, xl: 'temperature (°C)', yl: 'height (km)', xt: [[-40, '−40'], [-20, '−20'], [0, '0'], [20, '20'], [40, '40']], yt: [[0, '0'], [2, '2'], [4, '4'], [6, '6'], [8, '8'], [10, '10']] }, W, 560), ax = plotAxes(svg, c, fs, o);
      var P = [], D = [], lcl = null, z, st = liftParcel(T0, Td0, 0, 0), T = T0, Td = Td0, lfc = null, top = null;
      for (z = 0; z <= 10.001; z += 0.1) { var r = liftParcel(T0, Td0, 0, z); P.push([ax.X(Math.max(-50, r.T)), ax.Y(z)]); D.push([ax.X(Math.max(-50, r.Td)), ax.Y(z)]); if (r.lcl !== null && lcl === null) lcl = r.lcl; var Te = T0 - env * z; if (z > 0.05 && r.T > Te && lfc === null) lfc = z; if (lfc !== null && top === null && r.T < Te) top = z; }
      if (lcl !== null) el('rect', { x: o.L, y: ax.Y(Math.min(10, (top || 10))), width: o.R - o.L, height: ax.Y(lcl) - ax.Y(Math.min(10, top || 10)), fill: 'rgba(120,140,170,0.12)' }, svg);
      el('line', { x1: ax.X(T0), y1: ax.Y(0), x2: ax.X(Math.max(-50, T0 - env * 10)), y2: ax.Y(Math.min(10, (T0 + 50) / env)), stroke: c.ink2, 'stroke-width': 2, 'stroke-dasharray': '6 3' }, svg);
      polyline(svg, D, { stroke: GREEN, 'stroke-width': 1.6, 'stroke-dasharray': '2 3' });
      polyline(svg, P, { stroke: RED, 'stroke-width': 2.6 });
      if (lcl !== null) { el('line', { x1: o.L, y1: ax.Y(lcl), x2: o.R, y2: ax.Y(lcl), stroke: BLUE, 'stroke-dasharray': '4 3' }, svg); txt(svg, o.R - 4, ax.Y(lcl) - 4, 'cloud base ' + num(lcl, 1) + ' km', { size: fs(9), fill: BLUE, anchor: 'end' }); }
      vleg(svg, [[RED, 'rising parcel'], [c.ink2, 'surrounding air', '6 3'], [GREEN, 'parcel dew point', '2 3']], o.R - 120, o.T + 6, fs, c.ink2);
      var unstable = lfc !== null && lfc < 6;
      out.innerHTML = 'A parcel of air rising from the surface expands and cools. Until it saturates it cools at the <strong>dry adiabatic rate</strong> of 9.8 °C per km; here it reaches its dew point and forms cloud at about <strong>' + num(lcl || 0, 1) + ' km</strong>. Above that, condensation releases latent heat and it cools more slowly, at the <strong>moist adiabatic rate</strong> of about ' + num(gammaM(Math.max(-30, liftParcel(T0, Td0, 0, (lcl || 0) + 0.1).T), presAt((lcl || 0) + 0.1)), 1) + ' °C per km. The surrounding air cools at ' + num(env, 1) + ' °C per km. ' + (unstable ? 'The parcel becomes warmer than its surroundings above ' + num(lfc, 1) + ' km and keeps rising: the air is <strong>unstable</strong>, and towering shower clouds can grow' + (top ? ' to about ' + num(top, 1) + ' km' : '') + '.' : 'The parcel stays colder than its surroundings, so it sinks back unless forced up, for example by a mountain: the air is <strong>stable</strong>.') +
        NOTE + 'Parcel theory with no mixing; moist lapse rate computed from temperature and pressure.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: orographic rain and the föhn
     ----------------------------------------------------------------------- */
  FIG['fig-cb4-oro'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Hm = 3, T0 = 20, Td0 = 14;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cb4-o-h', label: 'Mountain height', min: 0.5, max: 5, step: 0.1, value: Hm, unit: 'km', onChange: function (x) { Hm = x; draw(); } });
    FIG.slider(ctr, { id: 'cb4-o-d', label: 'Dew point of the incoming air', min: -5, max: 20, step: 1, value: Td0, unit: '°C', onChange: function (x) { Td0 = x; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 280, 'Cross-section of air crossing a mountain range'), svg = A.svg, fs = A.fs, W = A.W;
      var L = 40, R = W - 20, B = 230, Tp = 20, X = function (u) { return L + u * (R - L); }, Z = function (z) { return B - z / 5.5 * (B - Tp); };
      var hf = function (u) { return Hm * Math.exp(-Math.pow((u - 0.5) / 0.13, 2)); };
      // parcel path follows terrain + 0.2 km
      var n = 120, path = [], T = T0, Td = Math.min(Td0, T0), q = 1, rain = [], z0 = 0, zmax = 0, lcl = null, cloudU = [];
      for (var i = 0; i <= n; i++) { var u = i / n, z = hf(u); if (u > 0.5 && z < zmax) { var dzd = z - z0; T -= 9.8 * dzd; Td -= 1.8 * dzd; rain.push(0); } else { var r = liftParcel(T, Td, z0, z); var cond = (r.lcl !== null || T <= Td + 0.01) && z > z0; if (cond && lcl === null) lcl = r.lcl || z0; rain.push(cond ? (esat(T) - esat(r.T)) : 0); if (cond) cloudU.push(u); T = r.T; Td = r.Td; } zmax = Math.max(zmax, z); z0 = z; path.push([u, z, T]); }
      var Tend = T;
      // sky colour and terrain
      var Q = [[X(0), B]]; for (i = 0; i <= n; i++) Q.push([X(i / n), Z(hf(i / n))]); Q.push([X(1), B]);
      el('polygon', { points: Q.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: 'rgba(130,110,80,0.55)' }, svg);
      if (lcl !== null && cloudU.length) { var u0 = cloudU[0], u1 = cloudU[cloudU.length - 1]; for (var k = 0; k < 10; k++) { var uu = u0 + (u1 - u0) * (k + 0.5) / 10; el('ellipse', { cx: X(uu), cy: Z(Math.max(lcl, hf(uu)) + 0.4), rx: (u1 - u0) * (R - L) / 8 + 10, ry: 15, fill: c.dark ? 'rgba(200,210,225,0.5)' : 'rgba(150,160,180,0.55)' }, svg); }
        cloudU.forEach(function (uu, j) { if (j % 2) return; el('line', { x1: X(uu) - 6, y1: Z(Math.max(lcl, hf(uu)) + 0.25), x2: X(uu) - 10, y2: Z(hf(uu)) + 2, stroke: BLUE, 'stroke-width': 1.6, 'stroke-opacity': 0.8 }, svg); }); }
      polyline(svg, path.map(function (p) { return [X(p[0]), Z(p[1] + 0.25)]; }), { stroke: RED, 'stroke-width': 2, 'stroke-dasharray': '6 3' });
      arrow(svg, X(0.02), Z(0.6), X(0.14), Z(0.6), TEAL, 2.2); txt(svg, X(0.02), Z(0.6) - 8, 'moist wind', { size: fs(9), fill: TEAL, anchor: 'start' });
      txt(svg, X(0.04), B + 16, num(T0, 0) + ' °C', { size: fs(10), fill: c.ink, anchor: 'start', weight: 700 }); txt(svg, X(0.96), B + 16, num(Tend, 1) + ' °C', { size: fs(10), fill: RED, anchor: 'end', weight: 700 });
      txt(svg, X(0.25), B + 30, 'windward', { size: fs(9), fill: c.muted, anchor: 'middle' }); txt(svg, X(0.75), B + 30, 'lee: rain shadow', { size: fs(9), fill: c.muted, anchor: 'middle' });
      var tot = rain.reduce(function (a, b) { return a + b; }, 0), dryEnd = Td;
      out.innerHTML = (lcl !== null ? 'Forced up the windward slope, the air reaches its dew point at about <strong>' + num(lcl, 1) + ' km</strong>, and cloud and rain form as it climbs further: <strong>orographic rain</strong>. Having dropped its water, the air descends the lee slope warming at the dry rate, so it reaches the far foot at <strong>' + num(Tend, 1) + ' °C</strong>, ' + num(Tend - T0, 1) + ' °C warmer than it started, and much drier (dew point ' + num(dryEnd, 1) + ' °C). This warm, dry downslope wind is the <strong>föhn</strong> (chinook in North America), and the dry lee is a <strong>rain shadow</strong>.' : 'The air is too dry to reach its dew point over a ' + num(Hm, 1) + ' km mountain: it cools as it rises and warms by the same amount as it descends, arriving at ' + num(Tend, 1) + ' °C. No cloud, no rain shadow.') +
        NOTE + 'Parcel following the terrain; condensed water assumed to rain out. Real airflow can also go around or be blocked.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: rain map over a ridge
     ----------------------------------------------------------------------- */
  FIG['fig-cb4-map'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var dir = 270, show = 1;
    var svgWrap = div('', container);
    var act = buttons(container, ['Terrain', 'Rainfall'], function (q) { show = q; act(q); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cb4-m-d', label: 'Wind comes from (compass bearing)', min: 0, max: 359, step: 5, value: dir, unit: '°', onChange: function (x) { dir = x; draw(); } });
    var out = readout(container);
    act(1);
    var NG = 44;
    function h(x, y) { var xr = x - 0.5 - 0.08 * Math.sin(5 * y); return 2.6 * Math.exp(-xr * xr / 0.008) * (0.55 + 0.45 * Math.sin(3.1 * y + 0.4)) + 1.2 * Math.exp(-(Math.pow(x - 0.25, 2) + Math.pow(y - 0.75, 2)) / 0.01); }
    function rainAt(x, y, ux, uy) { var q = 1, ds = 0.02, steps = 50, x0 = x - ux * ds * steps, y0 = y - uy * ds * steps, hp = h(x0, y0), r = 0; for (var s = 1; s <= steps; s++) { var xx = x0 + ux * ds * s, yy = y0 + uy * ds * s, hh = h(xx, yy), up = Math.max(0, hh - hp); r = 0.9 * q * up + 0.035 * q; q -= 0.9 * q * up * 0.55; q = Math.max(0, q); hp = hh; } return r; }
    function rcol(v) { var t = Math.max(0, Math.min(1, (v - 0.005) / 0.13)); return 'rgb(' + Math.round(240 - 200 * t) + ',' + Math.round(230 - 120 * t) + ',' + Math.round(200 + 40 * t) + ')'; }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 0, ''), W = A.W; svgWrap.innerHTML = '';
      var sz = Math.min(W - 30, 340), B2 = newSVG(svgWrap, container, sz + 20, 'Map of terrain or rainfall over a mountain ridge'), svg = B2.svg, fs = B2.fs, x0 = (W - sz) / 2, y0 = 10, cw = sz / NG;
      var a = dir * D2R, ux = -Math.sin(a), uy = Math.cos(a); // wind blows toward this (screen x right = east, y down = south)
      var wetW = 0, dryL = 0;
      for (var j = 0; j < NG; j++) for (var i = 0; i < NG; i++) { var x = (i + 0.5) / NG, y = (j + 0.5) / NG, v = show ? rainAt(x, y, ux, uy) : h(x, y); el('rect', { x: x0 + i * cw, y: y0 + j * cw, width: cw + 0.4, height: cw + 0.4, fill: show ? rcol(v) : hcol(v / 3) }, svg); }
      el('rect', { x: x0, y: y0, width: sz, height: sz, fill: 'none', stroke: c.ink2 }, svg);
      var cx = x0 + sz / 2, cy = y0 + sz / 2; arrow(svg, cx - ux * sz * 0.46, cy - uy * sz * 0.46, cx - ux * sz * 0.22, cy - uy * sz * 0.22, RED, 2.4);
      txt(svg, x0 + sz - 6, y0 + 14, 'N ↑', { size: fs(10), fill: c.ink, anchor: 'end', weight: 700 });
      var west = rainAt(0.42, 0.5, ux, uy), east = rainAt(0.6, 0.5, ux, uy);
      out.innerHTML = 'A ridge runs north–south across this map, with an isolated peak to the north-west. With wind from ' + dir + '°, rain is heaviest on the slopes facing the wind and falls off sharply in their lee. Just west of the main ridge the rainfall index is <strong>' + num(west * 100, 1) + '</strong>; just east it is <strong>' + num(east * 100, 1) + '</strong>. Turn the wind and the wet and dry sides swap. This is why the windward Western Ghats receive several metres of rain a year while the Deccan plateau behind them is dry, and why the eastern slopes of the Andes in Peru are rainforest while the western side is desert.' +
        NOTE + 'Synthetic terrain; rain from moisture removed in proportion to the uplift along the wind, a simple upslope model.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: altitude zones
     ----------------------------------------------------------------------- */
  FIG['fig-cb4-zones'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var Tb = 26, lap = 6;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cb4-z-t', label: 'Mean temperature at sea level', min: -4, max: 28, step: 1, value: Tb, unit: '°C', onChange: function (x) { Tb = x; draw(); } });
    FIG.slider(ctr, { id: 'cb4-z-l', label: 'Lapse rate', min: 4, max: 8, step: 0.1, value: lap, unit: '°C/km', onChange: function (x) { lap = x; draw(); } });
    var out = readout(container);
    var Z = [[18, 'tropical lowland forest', '#2f7d3a'], [11, 'montane forest', '#4f9a54'], [6, 'cloud forest and woodland', '#6fae6a'], [2, 'treeline shrubs', '#a8b86a'], [-2, 'alpine grassland', '#c7c08a'], [-6, 'rock and tundra', '#b8b0a0'], [-99, 'snow and ice', '#eef2f7']];
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 270, 'A mountain coloured by vegetation zones'), svg = A.svg, fs = A.fs, W = A.W;
      var H = 6.3, L = 50, R = W - 16, B = 236, T = 14, X = function (u) { return L + u * (R - L); }, Y = function (z) { return B - z / H * (B - T); };
      var m = function (u) { return H * 0.95 * Math.max(0, 1 - Math.pow(Math.abs(u - 0.5) / 0.42, 1.05)); };
      var zb = function (t) { return (Tb - t) / lap; };
      for (var k = 0; k < Z.length; k++) { var lo = k === 0 ? 0 : Math.max(0, zb(Z[k - 1][0])), hi = Math.min(H, zb(Z[k][0])); if (k === Z.length - 1) hi = H; if (hi <= lo || lo >= H) continue;
        var P = []; for (var i = 0; i <= 100; i++) { var u = i / 100; P.push([X(u), Y(Math.max(lo, Math.min(hi, m(u))))]); } for (i = 100; i >= 0; i--) { u = i / 100; P.push([X(u), Y(Math.min(Math.max(lo, m(u)), lo))]); }
        el('polygon', { points: P.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: Z[k][2], stroke: 'none' }, svg);
        var mid = (lo + Math.min(hi, m(0.5))) / 2; if (Math.min(hi, m(0.5)) - lo > 0.35) txt(svg, X(0.5), Y(mid) + 4, Z[k][1], { size: fs(9), fill: k < 3 ? '#fff' : '#333', anchor: 'middle', weight: 600 }); }
      var ax = plotAxes(svg, c, fs, { L: L, R: R, T: T, B: B, x0: 0, x1: 1, y0: 0, y1: H, xl: '', yl: 'height (km)', xt: [], yt: [[0, '0'], [2, '2'], [4, '4'], [6, '6']] });
      var tl = zb(2), sl = zb(-6);
      out.innerHTML = 'Climbing a mountain is like travelling toward the poles: with the air cooling about ' + num(lap, 1) + ' °C per km, a mountain with ' + Tb + ' °C at its foot has the <strong>treeline</strong> near <strong>' + (tl > 0 ? num(tl, 1) + ' km' : 'sea level') + '</strong> and permanent snow near ' + (sl > 0 ? num(sl, 1) + ' km' : 'sea level') + '. Humboldt drew such zones on the Andes in 1807, and they reappear on mountains worldwide. Körner and Paulsen found that treelines everywhere sit where the growing-season mean temperature is about 6–7 °C. Lower the sea-level temperature, as at higher latitudes, and every zone moves down.' +
        NOTE + 'Zone boundaries set by illustrative annual mean temperatures; real boundaries also depend on rainfall, aspect and history.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-cb4'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Unsaturated rising air cools at about…', options: ['9.8 °C per km', '1 °C per km', '20 °C per km', '0 °C per km'], answer: 0, explanation: 'Dry adiabatic.' },
      { question: 'Saturated air cools more slowly because…', options: ['Condensation releases latent heat', 'It is denser', 'It absorbs sunlight', 'Pressure rises'], answer: 0, explanation: 'Latent heat.' },
      { question: 'Cloud base forms where rising air reaches its…', options: ['Dew point', 'Boiling point', 'Freezing point', 'Melting point'], answer: 0, explanation: 'Saturation.' },
      { question: 'Rain forced by mountains is called…', options: ['Orographic', 'Convective', 'Frontal', 'Cyclonic'], answer: 0, explanation: 'Uplift.' },
      { question: 'The dry side of a mountain range is a…', options: ['Rain shadow', 'Rain belt', 'Monsoon trough', 'Cloud forest'], answer: 0, explanation: 'Lee side.' },
      { question: 'A föhn wind is…', options: ['Warm and dry', 'Cold and wet', 'Always calm', 'A sea breeze'], answer: 0, explanation: 'Descending air.' },
      { question: 'Who explained the föhn by compression warming?', options: ['Julius von Hann', 'Isaac Newton', 'Gregor Mendel', 'Charles Lyell'], answer: 0, explanation: '1866.' },
      { question: 'The air is unstable when a rising parcel is…', options: ['Warmer than its surroundings', 'Colder than its surroundings', 'Dry', 'Stationary'], answer: 0, explanation: 'Buoyancy.' },
      { question: 'Who drew vegetation zones on the Andes in 1807?', options: ['Alexander von Humboldt', 'Darwin', 'Linnaeus', 'Wallace'], answer: 0, explanation: 'Tableau physique.' },
      { question: 'Treelines tend to sit where the growing season averages about…', options: ['6–7 °C', '20 °C', '−10 °C', '30 °C'], answer: 0, explanation: 'Körner & Paulsen.' }
    ]);
  };
})();
