/* ==========================================================================
   RNLearn — Water on the Land | The Drainage Basin, Part 1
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
    [0, 0.5, 1].forEach(function (f) { var y = o.B - f * (o.B - o.T); el('line', { x1: o.R, y1: y, x2: o.R + 4, y2: y, stroke: BLUE }, svg); txt(svg, o.R + 6, y + 3, Math.round(f * pm) + (f === 1 ? ' mm' : ''), { size: fs(8), fill: BLUE, anchor: 'start' }); });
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
  var KCOL = { Af: '#1f3fbf', Am: '#2f7fe0', Aw: '#79b6f2', BWh: '#e8312e', BWk: '#f39a9a', BSh: '#f2a33a', BSk: '#f5d08a', Csa: '#f7f04a', Csb: '#c8c83a', Csc: '#9a9a2a', Cwa: '#93e67a', Cwb: '#62b852', Cwc: '#3e8a36', Cfa: '#c5f27c', Cfb: '#6fd45a', Cfc: '#3fa83e', Dsa: '#e23ad8', Dsb: '#c03ab8', Dsc: '#99358f', Dsd: '#7a2e74', Dwa: '#a9b2f2', Dwb: '#6f7ee0', Dwc: '#4b54b8', Dwd: '#323a8c', Dfa: '#3ef0f2', Dfb: '#3fbfe0', Dfc: '#2f7f88', Dfd: '#2a5560', ET: '#a8a8a8', EF: '#e8e8f0' };
  function kcol(code) { return KCOL[code] || '#cccccc'; }
  // idealised monthly climate for a point on a hypothetical continent
  function idealClimate(lat, cont, east) {
    var al = Math.abs(lat), s = lat >= 0 ? 1 : -1, Ta = 28 - 0.45 * Math.max(0, al - 15) - 6 * cont * Math.max(0, al - 35) / 30, Rg = (1.5 + 0.42 * Math.max(0, al - 5)) * (0.45 + 0.9 * cont), T = [], P = [];
    var Pa, sw = 0; // sw > 0 summer-concentrated, < 0 winter-concentrated
    if (al < 8) { Pa = 2400 - 1200 * cont; sw = 0.1; }
    else if (al < 18) { Pa = 1500 - 900 * Math.max(0, (al - 8) / 10) - 500 * cont + 500 * east * (al < 16 ? 1 : 0); sw = 0.8; }
    else if (al < 33) { var dz = 1 - Math.abs(al - 25) / 9; Pa = east ? 1300 - 400 * cont : (700 - 700 * dz - 300 * cont); if (!east) { Pa = Math.max(40, Pa); Ta -= 4 * (1 - cont); } sw = east ? 0.5 : (al > 28 ? -0.8 : 0.4); }
    else if (al < 45) { Pa = east ? 1200 - 600 * cont : 900 - 780 * cont; sw = east ? 0.5 : (cont < 0.25 ? -0.85 : 0.2); }
    else if (al < 62) { Pa = 1100 - 750 * cont + (east ? -150 : 0); sw = cont > 0.5 ? 0.45 : (east ? 0.55 : -0.1); }
    else { Pa = 420 - 220 * Math.min(1, (al - 62) / 15); sw = 0.3; }
    for (var m = 0; m < 12; m++) { var ph = Math.cos(2 * Math.PI * (m - 6.5) / 12) * s; T.push(Ta + Rg / 2 * ph); var w = 1 + sw * ph * (Math.abs(sw) > 0.7 ? 1.15 : 1); P.push(Math.max(0, Pa / 12 * Math.max(0.02, w))); }
    return { T: T, P: P };
  }
  /* People on the Planet helpers */
  function fmtN(x) { var a = Math.abs(x); if (a >= 1e9) return num(x / 1e9, a >= 1e10 ? 0 : 1) + ' billion'; if (a >= 1e6) return num(x / 1e6, a >= 1e7 ? 0 : 1) + ' million'; if (a >= 1e3) return Math.round(x).toLocaleString('en-GB'); return num(x, 0); }
  function logTicks(a, b) { var t = []; for (var e = Math.floor(Math.log10(a)); e <= Math.ceil(Math.log10(b)); e++) { var v = Math.pow(10, e); if (v >= a && v <= b) t.push(v); } return t; }
  function PHI(z) { var t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp(-z * z / 2), p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; }
  // water colours
  var WATER = '#3b82f6', SOILC = '#a16207', GW = '#0e7490';

  /* Series map */
  var SER_PART = 1;
  var SER_SLUGS = ['the-drainage-basin', 'infiltration-and-runoff', 'the-storm-hydrograph', 'groundwater-and-aquifers', 'how-rivers-work', 'river-landforms', 'floods-and-flood-risk', 'water-for-people'];
  var SER_PARTS = [
    ['The Drainage Basin', 'The water balance of a catchment: inputs, stores, flows and outputs.'],
    ['Infiltration and Runoff', 'How rain soaks in or runs off: infiltration capacity, soil moisture and overland flow.'],
    ['The Storm Hydrograph', 'How rivers respond to storms: lag time, peak flow and the effect of cities.'],
    ['Groundwater and Aquifers', 'The water table, Darcy’s law, wells and the depletion of aquifers.'],
    ['How Rivers Work', 'Discharge, velocity, erosion, transport and deposition.'],
    ['River Landforms', 'Meanders, waterfalls, floodplains and deltas.'],
    ['Floods and Flood Risk', 'Return periods, flood frequency and managing flood risk.'],
    ['Water for People', 'Water scarcity, dams and reservoirs, and sharing water.']
  ];
  var SER_SHORT = ['Basin', 'Runoff', 'Hydrograph', 'Groundwater', 'Rivers', 'Landforms', 'Floods', 'Water use'];
  var SER_GROUPS = [[0, '#2563eb', 'Blue: water in the catchment (Parts 1–4).'], [4, '#0d9488', 'Teal: rivers and their landforms (5–6).'], [6, '#7c3aed', 'Purple: floods and water for people (7–8).']];
  FIG['fig-wl-map'] = function (figEl) {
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
    { name: 'Where rivers come from', color: '#b45309' },
    { name: 'Measuring the basin', color: '#2563eb' },
    { name: 'The global picture', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1674', icon: '🌧️', era: 0, sec: 3, title: 'Rain feeds rivers', text: 'Pierre Perrault measures rainfall over the upper Seine and shows that it is more than enough to supply the river’s flow.' },
    { year: '1686', icon: '📏', era: 0, sec: 3, title: 'Mariotte', text: 'Edme Mariotte’s treatise, published after his death, confirms that rain and snow supply springs and rivers.' },
    { year: '1945', icon: '🌳', era: 1, sec: 7, title: 'Horton’s laws', text: 'Robert Horton shows that stream numbers and lengths follow regular ratios as stream order rises.' },
    { year: '1948', icon: '🌡️', era: 1, sec: 4, title: 'Potential evapotranspiration', text: 'C. Warren Thornthwaite introduces potential evapotranspiration and the water balance into climatology.' },
    { year: '1957', icon: '🔢', era: 1, sec: 7, title: 'Strahler order', text: 'Arthur Strahler’s method of ordering streams becomes the standard.' },
    { year: '1974', icon: '⚖️', era: 1, sec: 5, title: 'Budyko’s curve', text: 'Mikhail Budyko’s book <em>Climate and Life</em> relates evaporation to the balance of water and energy.' },
    { year: '2006', icon: '🌍', era: 2, sec: 8, title: 'Global water cycle', text: 'Taikan Oki and Shinjiro Kanae review the fluxes and stores of the world’s water cycle.' }
  ];
  FIG['fig-wl1-timeline'] = function (figEl) {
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
     Figure: the catchment system
     ----------------------------------------------------------------------- */
  FIG['fig-wl1-sys'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var k = 0;
    // [category, label, x, y, arrow [x1,y1,x2,y2] or null]
    var IT = [
      [0, 'Precipitation', 0.27, 0.07, [0.24, 0.1, 0.24, 0.26]],
      [1, 'Interception', 0.06, 0.27, null],
      [1, 'Surface storage', 0.42, 0.46, null],
      [1, 'Soil moisture', 0.3, 0.64, null],
      [1, 'Groundwater', 0.4, 0.88, null],
      [1, 'Channel storage', 0.83, 0.75, null],
      [2, 'Throughfall', 0.17, 0.44, [0.13, 0.36, 0.13, 0.48]],
      [2, 'Infiltration', 0.34, 0.6, [0.32, 0.49, 0.32, 0.6]],
      [2, 'Percolation', 0.55, 0.77, [0.53, 0.68, 0.53, 0.8]],
      [2, 'Overland flow', 0.62, 0.45, [0.55, 0.5, 0.78, 0.55]],
      [2, 'Throughflow', 0.68, 0.64, [0.6, 0.63, 0.82, 0.67]],
      [2, 'Groundwater flow', 0.72, 0.93, [0.62, 0.88, 0.86, 0.76]],
      [3, 'Evaporation', 0.48, 0.24, [0.45, 0.47, 0.47, 0.3]],
      [3, 'Transpiration', 0.05, 0.08, [0.1, 0.22, 0.08, 0.11]],
      [3, 'River discharge', 0.86, 0.5, [0.9, 0.62, 0.99, 0.62]]
    ];
    var CAT = [['Inputs', BLUE], ['Stores', GREEN], ['Flows', AMBER], ['Outputs', RED]];
    var svgWrap = div('', container);
    var act = buttons(container, CAT.map(function (c) { return c[0]; }), function (q) { k = q; act(q); draw(); });
    var out = readout(container);
    act(0);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 280, 'Cross-section of a hillslope showing the stores and flows of a drainage basin'), svg = A.svg, fs = A.fs, W = A.W, H = 280;
      var X = function (u) { return 8 + u * (W - 16); }, Y = function (v) { return v * H; };
      var gnd = function (u) { return u < 0.86 ? 0.45 + 0.13 * u / 0.86 : (u < 0.95 ? 0.6 + 0.07 * Math.sin((u - 0.86) / 0.09 * Math.PI) : 0.6); };
      var top = [], soil = [], rock = [];
      for (var u = 0; u <= 1.0001; u += 0.01) { top.push([X(u), Y(gnd(u))]); }
      var poly = function (pts, f, o) { el('polygon', { points: pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: f, 'fill-opacity': o }, svg); };
      poly(top.concat([[X(1), Y(1)], [X(0), Y(1)]]), '#a8a29e', 0.35);
      for (u = 0; u <= 1.0001; u += 0.01) soil.push([X(u), Y(Math.min(gnd(u) + 0.16, 0.74))]);
      poly(top.concat(soil.slice().reverse()), SOILC, 0.3);
      var wt = []; for (u = 0; u <= 1.0001; u += 0.01) wt.push([X(u), Y(0.8 - 0.06 * u)]);
      polyline(svg, wt, { stroke: GW, 'stroke-width': 1.4, 'stroke-dasharray': '5 3' });
      poly(wt.concat([[X(1), Y(1)], [X(0), Y(1)]]), GW, 0.18);
      el('path', { d: 'M' + X(0.865) + ',' + Y(0.605) + ' Q' + X(0.905) + ',' + Y(0.7) + ' ' + X(0.945) + ',' + Y(0.605) + ' Z', fill: WATER, 'fill-opacity': 0.7 }, svg);
      el('rect', { x: X(0.11) - 3, y: Y(0.3), width: 6, height: Y(gnd(0.11)) - Y(0.3), fill: '#78350f' }, svg);
      el('circle', { cx: X(0.11), cy: Y(0.27), r: Math.min(30, W * 0.05), fill: '#16a34a', 'fill-opacity': 0.7 }, svg);
      el('ellipse', { cx: X(0.24), cy: Y(0.06), rx: Math.min(50, W * 0.08), ry: 14, fill: c.raised, stroke: c.border }, svg);
      IT.forEach(function (it) {
        var on = it[0] === k, col = on ? CAT[it[0]][1] : c.faint;
        if (it[4]) arrow(svg, X(it[4][0]), Y(it[4][1]), X(it[4][2]), Y(it[4][3]), col, on ? 2.6 : 1.2);
        if (on) txt(svg, X(it[2]), Y(it[3]), it[1], { size: fs(10), fill: c.ink, anchor: it[2] > 0.8 ? 'end' : 'start', weight: 700 });
      });
      var D = ['<strong>Inputs.</strong> Precipitation, as rain, snow or hail, is the main input to a drainage basin. Its amount, intensity and type control how the basin responds.',
        '<strong>Stores.</strong> Water is held for a time on leaves (interception), in puddles and lakes (surface storage), in the soil, in rocks below the water table (groundwater) and in the river channel itself. Groundwater can hold water for years to millennia.',
        '<strong>Flows.</strong> Water moves between stores: throughfall from leaves, infiltration into the soil, percolation down to groundwater, overland flow across the surface, throughflow through the soil and slow groundwater flow to the river.',
        '<strong>Outputs.</strong> Water leaves the basin as evaporation, transpiration from plants (together evapotranspiration) and river discharge at the outlet.'];
      out.innerHTML = D[k] + ' A drainage basin is an <em>open system</em>: over a year, precipitation = evapotranspiration + discharge + change in storage.' +
        NOTE + 'Schematic, not to scale.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: monthly water balance
     ----------------------------------------------------------------------- */
  FIG['fig-wl1-bal'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var P = 800, PE = 650, SM = 150;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'wl1-b-p', label: 'Annual precipitation', min: 200, max: 2000, step: 50, value: P, unit: 'mm', onChange: function (x) { P = x; draw(); } });
    FIG.slider(ctr, { id: 'wl1-b-e', label: 'Annual potential evapotranspiration', min: 300, max: 1500, step: 50, value: PE, unit: 'mm', onChange: function (x) { PE = x; draw(); } });
    FIG.slider(ctr, { id: 'wl1-b-s', label: 'Soil water capacity', min: 25, max: 300, step: 25, value: SM, unit: 'mm', onChange: function (x) { SM = x; draw(); } });
    var out = readout(container);
    function run() {
      var S = SM / 2, G = 50, R = [];
      for (var yr = 0; yr < 4; yr++) for (var m = 0; m < 12; m++) {
        var p = P / 12 * (1 + 0.35 * Math.cos(2 * Math.PI * m / 12)), pe = PE / 12 * (1 - 0.85 * Math.cos(2 * Math.PI * m / 12));
        S += p; var aet = Math.min(pe, S * Math.min(1, 1.6 * S / (SM + p))); S -= aet; var ex = Math.max(0, S - SM); S -= ex;
        G += 0.5 * ex; var bf = 0.12 * G; G -= bf; var q = 0.5 * ex + bf;
        if (yr === 3) R.push([m, p, pe, aet, q, S]);
      }
      return R;
    }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'Monthly water balance of a catchment'), svg = A.svg, fs = A.fs, W = A.W;
      var R = run(), ym = Math.max(60, Math.ceil(1.75 * Math.max.apply(null, R.map(function (r) { return Math.max(r[1], r[2], r[5] / 2); })) / 20) * 20);
      var o = wide({ L: 50, R: W - 16, T: 14, B: 200, x0: -0.5, x1: 11.5, y0: 0, y1: ym, xl: '', yl: 'mm per month', xt: MONTHS.map(function (n, i) { return [i, W < 560 ? n.charAt(0) : n]; }), yt: niceTicks(0, ym, 4) }, W), ax = plotAxes(svg, c, fs, o);
      var bw = (ax.X(1) - ax.X(0)) * 0.6;
      R.forEach(function (r) { el('rect', { x: ax.X(r[0]) - bw / 2, y: ax.Y(r[1]), width: bw, height: ax.Y(0) - ax.Y(r[1]), fill: BLUE, 'fill-opacity': 0.35 }, svg); });
      polyline(svg, R.map(function (r) { return [ax.X(r[0]), ax.Y(r[5] / 2)]; }), { stroke: GREEN, 'stroke-width': 2, 'stroke-dasharray': '5 3' });
      polyline(svg, R.map(function (r) { return [ax.X(r[0]), ax.Y(r[2])]; }), { stroke: c.muted, 'stroke-width': 1.6, 'stroke-dasharray': '2 3' });
      polyline(svg, R.map(function (r) { return [ax.X(r[0]), ax.Y(r[3])]; }), { stroke: RED, 'stroke-width': 2.4 });
      polyline(svg, R.map(function (r) { return [ax.X(r[0]), ax.Y(r[4])]; }), { stroke: TEAL, 'stroke-width': 2.6 });
      vleg(svg, [[BLUE, 'precipitation'], [c.muted, 'potential evapotranspiration (dotted)'], [RED, 'actual evapotranspiration'], [TEAL, 'river runoff'], [GREEN, 'soil water ÷ 2 (dashed)']], o.L + 10, o.T + 4, fs, c.ink2);
      var sum = function (i) { return R.reduce(function (a, r) { return a + r[i]; }, 0); }, Pt = sum(1), Et = sum(3), Qt = sum(4);
      out.innerHTML = 'A simple “bucket” model: each month rain fills the soil, plants and the surface draw water out by evapotranspiration, and water above the soil’s capacity drains away, half quickly as runoff and half through groundwater. In a year: precipitation <strong>' + Math.round(Pt) + ' mm</strong> = actual evapotranspiration <strong>' + Math.round(Et) + ' mm</strong> + runoff <strong>' + Math.round(Qt) + ' mm</strong> + change in storage <strong>' + Math.round(Pt - Et - Qt) + ' mm</strong>. The runoff ratio is <strong>' + Math.round(Qt / Pt * 100) + '%</strong>. In summer, potential evapotranspiration exceeds rainfall, the soil dries and rivers fall; in winter the soil refills and rivers rise.' +
        NOTE + 'Illustrative monthly model of a temperate catchment with winter-wet rainfall; the fourth simulated year is shown.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Budyko curve
     ----------------------------------------------------------------------- */
  FIG['fig-wl1-bud'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var P = 900, PE = 700;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'wl1-u-p', label: 'Annual precipitation', min: 100, max: 3000, step: 50, value: P, unit: 'mm', onChange: function (x) { P = x; draw(); } });
    FIG.slider(ctr, { id: 'wl1-u-e', label: 'Annual potential evapotranspiration', min: 300, max: 2500, step: 50, value: PE, unit: 'mm', onChange: function (x) { PE = x; draw(); } });
    var out = readout(container);
    function B(f) { return Math.sqrt(f * Math.tanh(1 / f) * (1 - Math.exp(-f))); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'Evaporation ratio against dryness index'), svg = A.svg, fs = A.fs, W = A.W;
      var o = wide({ L: 54, R: W - 16, T: 14, B: 196, x0: 0, x1: 5, y0: 0, y1: 1.1, xl: 'dryness index  PET ÷ P', yl: 'evapotranspiration ÷ P', xt: [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5']], yt: [[0, '0'], [0.5, '0.5'], [1, '1']] }, W), ax = plotAxes(svg, c, fs, o);
      polyline(svg, [[ax.X(0), ax.Y(0)], [ax.X(1), ax.Y(1)], [ax.X(5), ax.Y(1)]], { stroke: c.faint, 'stroke-width': 1.4, 'stroke-dasharray': '5 3' });
      txt(svg, ax.X(0.55), ax.Y(0.75), 'energy limit', { size: fs(9), fill: c.muted, anchor: 'end' });
      txt(svg, ax.X(3.5), ax.Y(1) - 6, 'water limit', { size: fs(9), fill: c.muted, anchor: 'middle' });
      fplot(svg, ax, o, function (f) { return f < 0.01 ? 0 : B(f); }, { stroke: PURPLE, 'stroke-width': 2.6 }, 200);
      var f = PE / P, e = B(f), fx = Math.min(f, 5);
      el('circle', { cx: ax.X(fx), cy: ax.Y(e), r: 6, fill: RED, stroke: '#fff', 'stroke-width': 1.5 }, svg);
      var E = e * P, Q = P - E;
      out.innerHTML = 'Over the long term, a catchment’s evapotranspiration is limited either by water (in dry climates nearly all rain evaporates) or by energy (in wet climates evaporation cannot exceed its potential). Budyko’s curve joins these limits. With ' + P + ' mm of rain and potential evapotranspiration of ' + PE + ' mm, the dryness index is <strong>' + num(f, 2) + '</strong>, so about <strong>' + Math.round(e * 100) + '%</strong> of rain evaporates (<strong>' + Math.round(E) + ' mm</strong>) and <strong>' + Math.round(Q) + ' mm</strong> becomes river flow and groundwater recharge. ' + (f > 2 ? 'In this dry climate rivers carry little water, and small changes in rainfall cause large relative changes in runoff.' : f < 1 ? 'In this wet climate much of the rain runs off.' : 'Climates near a dryness index of 1 are the most sensitive to change.') +
        NOTE + 'Budyko’s (1974) form E/P = [φ tanh(1/φ)(1 − e<sup>−φ</sup>)]<sup>1/2</sup>; real catchments scatter around the curve.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: stream order
     ----------------------------------------------------------------------- */
  FIG['fig-wl1-ord'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var seed = 5;
    var svgWrap = div('', container);
    var act = buttons(container, ['New network'], function () { seed++; draw(); });
    var out = readout(container);
    function grow(r, d) { var n = { d: d, ch: [] }; var p = d < 2 ? 1 : Math.max(0, 0.93 - 0.075 * d); if (r() < p) n.ch = [grow(r, d + 1), grow(r, d + 1)]; return n; }
    function order(n) { if (!n.ch.length) return (n.o = 1); var a = order(n.ch[0]), b = order(n.ch[1]); return (n.o = a === b ? a + 1 : Math.max(a, b)); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 270, 'A branching river network coloured by Strahler stream order'), svg = A.svg, fs = A.fs, W = A.W;
      var r = rng(seed * 13 + 1), root = grow(r, 0); order(root);
      var leaves = []; (function L(n) { if (!n.ch.length) leaves.push(n); else n.ch.forEach(L); })(root);
      var maxd = 0; (function M(n) { maxd = Math.max(maxd, n.d); n.ch.forEach(M); })(root);
      var narrow = W < 560, x0 = 20, x1 = narrow ? W - 20 : W - 190, nL = leaves.length;
      leaves.forEach(function (n, i) { n.x = x0 + (i + 0.5) / nL * (x1 - x0); });
      (function X(n) { if (n.ch.length) { n.ch.forEach(X); n.x = (n.ch[0].x + n.ch[1].x) / 2; } })(root);
      var yOf = function (n) { return 255 - (n.d + 1) / (maxd + 1) * 235 + (r() - 0.5) * 6; };
      (function Y(n) { n.y = yOf(n); n.ch.forEach(Y); })(root);
      var OC = ['#93c5fd', '#3b82f6', '#1d4ed8', '#7c3aed', '#be123c', '#000'];
      var N = {}, streams = {};
      (function Dr(n, par) { var oc = OC[Math.min(n.o, 6) - 1]; el('line', { x1: n.x, y1: n.y, x2: par ? par.x : n.x, y2: par ? par.y : 265, stroke: oc, 'stroke-width': 0.8 + n.o * 1.1, 'stroke-linecap': 'round' }, svg); if (!par || par.o !== n.o) streams[n.o] = (streams[n.o] || 0) + 1; n.ch.forEach(function (ch) { Dr(ch, n); }); })(root, null);
      var mo = root.o, rows = [], rb = [];
      for (var o = 1; o <= mo; o++) { rows.push('order ' + o + ': ' + streams[o]); if (o < mo) rb.push(streams[o] / streams[o + 1]); }
      if (!narrow) { for (o = 1; o <= mo; o++) { el('line', { x1: W - 170, y1: 20 + o * 20, x2: W - 145, y2: 20 + o * 20, stroke: OC[o - 1], 'stroke-width': 0.8 + o * 1.1 }, svg); txt(svg, W - 138, 24 + o * 20, 'order ' + o + ': ' + streams[o] + ' streams', { size: fs(10), fill: c.ink2, anchor: 'start' }); } }
      var mean = rb.reduce(function (a, b) { return a + b; }, 0) / (rb.length || 1);
      out.innerHTML = 'Fingertip tributaries with no tributaries of their own are order 1. When two streams of the same order join, the order rises by one; when a smaller stream joins a larger one, the order stays the same. This network is <strong>order ' + mo + '</strong> at its outlet' + (narrow ? ' (' + rows.join('; ') + ')' : '') + '. The ratio of streams of one order to the next, the <strong>bifurcation ratio</strong>, averages <strong>' + num(mean, 1) + '</strong> here; Horton found that real networks have ratios of about 3 to 5, fairly constant from order to order. The Amazon is about order 12.' +
        NOTE + 'Random branching network drawn schematically, with the outlet at the bottom.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-wl1'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'The boundary of a drainage basin is called the…', options: ['Watershed', 'Confluence', 'Water table', 'Source'], answer: 0, explanation: 'Divide between basins.' },
      { question: 'Which is a store?', options: ['Soil moisture', 'Infiltration', 'Throughflow', 'Percolation'], answer: 0, explanation: 'The others are flows.' },
      { question: 'The water balance equation is P = …', options: ['E + Q + ΔS', 'E − Q', 'Q only', 'E × Q'], answer: 0, explanation: 'Mass balance.' },
      { question: 'Percolation carries water…', options: ['Down to groundwater', 'Across the surface', 'Into the air', 'Into leaves'], answer: 0, explanation: 'Downwards through rock.' },
      { question: 'Perrault showed in 1674 that…', options: ['Rain is enough to supply rivers', 'Rivers come from the sea', 'Rivers flow uphill', 'Springs are heated'], answer: 0, explanation: 'Seine basin.' },
      { question: 'In very dry climates evapotranspiration is limited by…', options: ['Water', 'Energy', 'Wind', 'Soil colour'], answer: 0, explanation: 'Budyko.' },
      { question: 'Two order-2 streams join to form…', options: ['An order-3 stream', 'An order-2 stream', 'An order-4 stream', 'An order-1 stream'], answer: 0, explanation: 'Strahler rule.' },
      { question: 'An order-1 and an order-3 stream join to form…', options: ['An order-3 stream', 'An order-4 stream', 'An order-2 stream', 'An order-1 stream'], answer: 0, explanation: 'Max stays.' },
      { question: 'Typical bifurcation ratios are…', options: ['3 to 5', '1', '20', '100'], answer: 0, explanation: 'Horton.' },
      { question: 'Evaporation plus transpiration is called…', options: ['Evapotranspiration', 'Infiltration', 'Interception', 'Runoff'], answer: 0, explanation: 'ET.' }
    ]);
  };
})();
