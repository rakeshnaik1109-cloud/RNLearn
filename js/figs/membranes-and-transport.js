/* ==========================================================================
   RNLearn — Life’s Machinery | Membranes and Transport, Part 2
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

  /* Life's Machinery shared helpers */
  function sg(x, d) { return num(x, d === undefined ? 2 : d); }
  var GCODE = (function () { var B = 'UCAG', AA = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG', m = {}, i = 0; for (var a = 0; a < 4; a++) for (var b = 0; b < 4; b++) for (var c = 0; c < 4; c++) m[B[a] + B[b] + B[c]] = AA[i++]; return m; })();
  var AA3 = { A: ['Ala', 'alanine'], R: ['Arg', 'arginine'], N: ['Asn', 'asparagine'], D: ['Asp', 'aspartic acid'], C: ['Cys', 'cysteine'], Q: ['Gln', 'glutamine'], E: ['Glu', 'glutamic acid'], G: ['Gly', 'glycine'], H: ['His', 'histidine'], I: ['Ile', 'isoleucine'], L: ['Leu', 'leucine'], K: ['Lys', 'lysine'], M: ['Met', 'methionine'], F: ['Phe', 'phenylalanine'], P: ['Pro', 'proline'], S: ['Ser', 'serine'], T: ['Thr', 'threonine'], W: ['Trp', 'tryptophan'], Y: ['Tyr', 'tyrosine'], V: ['Val', 'valine'], '*': ['Stop', 'stop signal'] };
  function aaClass(a) { return a === '*' ? 'stop' : 'AVLIMFWPG'.indexOf(a) >= 0 ? 'hydrophobic' : 'DE'.indexOf(a) >= 0 ? 'negative' : 'KRH'.indexOf(a) >= 0 ? 'positive' : 'polar'; }

  /* Series map */
  var SER_PART = 2;
  var SER_SLUGS = ['cells-the-units-of-life', 'membranes-and-transport', 'proteins-and-enzymes', 'energy-for-life', 'dna-the-molecule-of-heredity', 'from-gene-to-protein', 'switching-genes-on-and-off', 'cell-division-and-the-cell-cycle', 'mendel-and-inheritance', 'evolution-by-natural-selection', 'nerves-and-signals', 'reading-and-writing-genomes'];
  var SER_PARTS = [
    ['Cells: The Units of Life', 'Cell theory, microscopes, why cells are small, and the parts of prokaryotic and eukaryotic cells.'],
    ['Membranes and Transport', 'The lipid bilayer, diffusion and osmosis, channels and pumps, and how cells keep their insides different.'],
    ['Proteins and Enzymes', 'Amino acids and folding, shape as function, enzyme speed and saturation, and inhibitors.'],
    ['Energy for Life', 'ATP, respiration and photosynthesis, the proton gradient and the rotary ATP synthase.'],
    ['DNA: The Molecule of Heredity', 'How DNA was shown to carry genes, the double helix, base pairing and copying.'],
    ['From Gene to Protein', 'Transcription, the genetic code, translation by ribosomes, and mutations.'],
    ['Switching Genes On and Off', 'Operons, transcription factors, feedback, switches and clocks built from genes.'],
    ['Cell Division and the Cell Cycle', 'Mitosis, meiosis, checkpoints, exponential growth and what goes wrong in cancer.'],
    ['Mendel and Inheritance', 'Peas and probability, dominant and recessive alleles, linkage and the Hardy–Weinberg rule.'],
    ['Evolution by Natural Selection', 'Variation, selection and drift, how fast allele frequencies change, and the tree of life.'],
    ['Nerves and Signals', 'Resting potentials, the action potential, synapses and hormones.'],
    ['Reading and Writing Genomes', 'PCR, sequencing from Sanger to today, the human genome, and editing with CRISPR.']
  ];
  var SER_SHORT = ['Cells', 'Membranes', 'Proteins', 'Energy', 'DNA', 'Expression', 'Control', 'Division', 'Mendel', 'Evolution', 'Nerves', 'Genomes'];
  var SER_GROUPS = [[0, '#16a34a', 'Green: cells and their molecules (Parts 1–4).'], [4, '#0e7490', 'Teal: genes at work (5–8).'], [8, '#d97706', 'Amber: inheritance and evolution (9–10).'], [10, '#7c3aed', 'Purple: signals and genome tools (11–12).']];
  FIG['fig-lm-map'] = function (figEl) {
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
    { name: 'Diffusion and osmosis', color: '#16a34a' },
    { name: 'The bilayer', color: '#d97706' },
    { name: 'Molecular gates', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1748', icon: '🐖', era: 0, sec: 5, title: 'Nollet’s bladder', text: 'Jean-Antoine Nollet seals wine in a pig’s bladder and immerses it in water. Water flows in until the bladder swells and bursts: the first recorded observation of osmosis.' },
    { year: '1855', icon: '📐', era: 0, sec: 4, title: 'Fick’s law', text: 'Adolf Fick shows that the flow of a dissolved substance is proportional to how steeply its concentration changes, by analogy with the flow of heat.' },
    { year: '1887', icon: '⚗️', era: 0, sec: 5, title: 'Osmotic pressure', text: 'Jacobus van ’t Hoff shows that dilute solutes exert an osmotic pressure obeying the same law as a gas: π = cRT.' },
    { year: '1925', icon: '🩸', era: 1, sec: 3, title: 'Two layers thick', text: 'Evert Gorter and François Grendel extract the lipids from red blood cells and find enough to cover them twice over: the membrane is a bilayer.' },
    { year: '1957', icon: '🔋', era: 2, sec: 7, title: 'The sodium pump', text: 'Jens Christian Skou finds an enzyme in crab nerves that splits ATP only when both sodium and potassium are present: the sodium–potassium pump.' },
    { year: '1972', icon: '🌊', era: 1, sec: 3, title: 'The fluid mosaic', text: 'S. Jonathan Singer and Garth Nicolson describe the membrane as a fluid lipid bilayer with proteins floating in it like icebergs.' },
    { year: '1992', icon: '💧', era: 2, sec: 5, title: 'Water channels', text: 'Peter Agre’s group shows that a red-cell membrane protein, later named aquaporin, lets water through rapidly.' },
    { year: '1998', icon: '🔑', era: 2, sec: 6, title: 'Inside a potassium channel', text: 'Roderick MacKinnon’s group determines the atomic structure of a potassium channel, showing how it passes K⁺ while rejecting smaller Na⁺.' }
  ];
  FIG['fig-lm2-timeline'] = function (figEl) {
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
     Figure: diffusion across a membrane
     ----------------------------------------------------------------------- */
  FIG['fig-lm2-diff'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var PS = [1, 0.08, 0.004], NM = ['Oxygen (crosses easily)', 'Water (slowly, no channels)', 'Sodium ion (almost never)'], mi = 0, K = 120, NP = 160, KMAX = 600;
    var svgWrap = div('', container);
    var act = buttons(container, NM, function (k) { mi = k; act(k); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lm2-df-t', label: 'Time (steps)', min: 0, max: KMAX, step: 10, value: K, unit: '', onChange: function (v) { K = v; draw(); } });
    var out = readout(container);
    function sim(p) {
      var r = rng(202), X = [], Y = [], left = [];
      for (var i = 0; i < NP; i++) { X.push(0.03 + 0.44 * r()); Y.push(0.03 + 0.94 * r()); }
      var snap = null;
      for (var k = 0; k <= KMAX; k++) {
        if (k === K) snap = { X: X.slice(), Y: Y.slice() };
        var nl = 0; for (i = 0; i < NP; i++) if (X[i] < 0.5) nl++; left.push(nl);
        for (i = 0; i < NP; i++) {
          var nx = X[i] + 0.035 * gauss(r), ny = Y[i] + 0.035 * gauss(r);
          if (ny < 0.01) ny = 0.02 - ny; if (ny > 0.99) ny = 1.98 - ny; if (nx < 0.01) nx = 0.02 - nx; if (nx > 0.99) nx = 1.98 - nx;
          if ((X[i] < 0.5) !== (nx < 0.5) && r() > p) nx = 1 - nx;
          X[i] = nx; Y[i] = ny;
        }
      }
      return { snap: snap, left: left };
    }
    var cache = {};
    function draw() {
      setVal(container, 'lm2-df-t', K);
      var key = mi + ':' + K, R = cache[key] || (cache[key] = sim(PS[mi]));
      var c = C(), A = newSVG(svgWrap, container, 280, 'Molecules diffusing from one compartment to another through a membrane, with a graph of the number on the left over time'), svg = A.svg, fs = A.fs, W = A.W;
      var narrow = W < 560, bw = narrow ? W * 0.5 : Math.min(320, W * 0.42), bx = narrow ? 6 : W * 0.06, by = 16, bh = 240;
      el('rect', { x: bx, y: by, width: bw, height: bh, fill: c.surface, stroke: c.border, 'stroke-width': 1.5 }, svg);
      for (var j = 0; j < 24; j++) { var yy = by + bh * (j + 0.5) / 24; el('circle', { cx: bx + bw / 2 - 3, cy: yy, r: 3, fill: AMBER }, svg); el('circle', { cx: bx + bw / 2 + 3, cy: yy, r: 3, fill: AMBER }, svg); }
      var col = [BLUE, TEAL, PURPLE][mi];
      for (var i = 0; i < NP; i++) el('circle', { cx: bx + R.snap.X[i] * bw, cy: by + R.snap.Y[i] * bh, r: 2.6, fill: col }, svg);
      var o = narrow ? { L: bx + bw + 36, R: W - 8, T: by, B: by + bh - 20 } : { L: bx + bw + 70, R: W - 20, T: by, B: by + bh - 20 };
      Object.assign(o, { x0: 0, x1: KMAX, y0: 0, y1: NP, xl: 'time', yl: narrow ? '' : 'molecules on the left', xt: [[0, '0'], [300, '300'], [600, '600']], yt: [[0, '0'], [80, '80'], [160, '160']] });
      var ax = plotAxes(svg, c, fs, o);
      el('line', { x1: o.L, y1: ax.Y(NP / 2), x2: o.R, y2: ax.Y(NP / 2), stroke: c.faint, 'stroke-dasharray': '4 4' }, svg);
      poly(svg, R.left.map(function (v, k) { return [k, v]; }), ax.X, ax.Y, { fill: 'none', stroke: col, 'stroke-width': 2 });
      el('line', { x1: ax.X(K), y1: o.T, x2: ax.X(K), y2: o.B, stroke: RED, 'stroke-width': 1.4 }, svg);
      var nl = R.left[K];
      out.innerHTML = 'After ' + K + ' steps: <strong>' + nl + '</strong> molecules left, ' + (NP - nl) + ' right. ' +
        (mi === 0 ? 'Small uncharged molecules dissolve in the oily core and cross freely, so the two sides even out quickly.' : mi === 1 ? 'Water crosses a pure lipid bilayer slowly; most cells speed it up with aquaporin channels.' : 'Ions are charged and surrounded by water, so they almost never cross bare lipid: they need channels and pumps.') +
        NOTE + 'Every molecule moves at random, yet the net flow runs from high to low concentration until the two sides are equal (dashed line). The amber beads represent the membrane. Simulated.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: osmosis and cell volume
     ----------------------------------------------------------------------- */
  FIG['fig-lm2-osmo'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var cout = 300, plant = false;
    var svgWrap = div('', container);
    var act = buttons(container, ['Red blood cell', 'Plant cell'], function (k) { plant = k === 1; act(k); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lm2-os-c', label: 'Solute concentration outside', min: 30, max: 900, step: 5, value: cout, unit: ' mOsm', onChange: function (v) { cout = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'lm2-os-c', cout + ' mOsm');
      var b = 0.4, V = b + (1 - b) * 300 / cout, c = C(), A = newSVG(svgWrap, container, 280, 'A cell in a solution, swelling or shrinking as water moves by osmosis'), svg = A.svg, fs = A.fs, W = A.W;
      var cx = W / 2, cy = 140, R0 = 62;
      el('rect', { x: 8, y: 8, width: W - 16, height: 264, rx: 8, fill: BLUE, 'fill-opacity': Math.min(0.35, 0.05 + cout / 2600) }, svg);
      var r = rng(5); for (var i = 0; i < Math.round(cout / 3.5 * Math.min(1, W / 700)); i++) { var x = 14 + (W - 28) * r(), y = 14 + 252 * r(); if (Math.hypot(x - cx, y - cy) > R0 * 1.9) el('circle', { cx: x, cy: y, r: 2.2, fill: BLUE, opacity: 0.7 }, svg); }
      var msg;
      if (!plant) {
        var burst = V > 1.62, s = Math.sqrt(Math.min(V, 1.62)), pts = [];
        for (var k = 0; k < 120; k++) { var t = 2 * Math.PI * k / 120, rr = R0 * s * (1 + (V < 0.85 ? 0.12 * Math.max(0, Math.sin(14 * t)) * (0.85 - V) / 0.35 : 0)); var flat = V < 1.25 ? 0.75 + 0.25 * (V - 0.6) / 0.65 : 1; pts.push([cx + rr * Math.cos(t), cy + rr * Math.sin(t) * Math.max(0.55, Math.min(1, flat))]); }
        el('polygon', { points: pts.map(function (p) { return p.join(','); }).join(' '), fill: RED, 'fill-opacity': burst ? 0.12 : 0.55, stroke: RED, 'stroke-width': 2, 'stroke-dasharray': burst ? '5 6' : '' }, svg);
        if (V >= 0.85 && V < 1.25) el('ellipse', { cx: cx, cy: cy, rx: R0 * s * 0.45, ry: R0 * s * 0.25, fill: RED, 'fill-opacity': 0.3 }, svg);
        msg = burst ? '<strong>Burst (haemolysis):</strong> water rushes in, the cell swells past what its membrane can stretch and ruptures.' : V > 1.12 ? '<strong>Swelling:</strong> the outside is hypotonic, so water moves in.' : V < 0.88 ? '<strong>Shrivelled (crenated):</strong> the outside is hypertonic, so water leaves the cell.' : '<strong>Normal biconcave shape:</strong> the solution is isotonic, about 300 mOsm, like blood plasma.';
      } else {
        var w = 200, h = 130, x0 = cx - w / 2, y0 = cy - h / 2;
        el('rect', { x: x0, y: y0, width: w, height: h, rx: 10, fill: 'none', stroke: GREEN, 'stroke-width': 7 }, svg);
        var f = Math.min(1, V), pw = (w - 16) * Math.sqrt(f), ph = (h - 16) * Math.sqrt(f);
        el('rect', { x: cx - pw / 2, y: cy - ph / 2, width: pw, height: ph, rx: 10, fill: GREEN, 'fill-opacity': 0.3, stroke: TEAL, 'stroke-width': 2 }, svg);
        el('rect', { x: cx - pw * 0.35, y: cy - ph * 0.3, width: pw * 0.7, height: ph * 0.6, rx: 8, fill: BLUE, 'fill-opacity': 0.25 }, svg);
        msg = V >= 1 ? '<strong>Turgid:</strong> water presses the cell against its wall. The wall stops it bursting, and the pressure keeps the plant firm.' : V > 0.8 ? '<strong>Flaccid:</strong> the cell no longer presses on its wall, and the plant wilts.' : '<strong>Plasmolysed:</strong> the cell contents have shrunk away from the wall.';
      }
      var pi = (cout - 300) / 1000 * 8.314 * 310 / 100;
      out.innerHTML = 'Inside the cell: about 300 mOsm. Outside: ' + cout + ' mOsm. ' + msg + ' Relative volume at equilibrium: <strong>' + sg(V) + '</strong>' + (!plant && V > 1.62 ? ' (beyond the bursting point)' : '') + '. ' + (Math.abs(pi) < 0.05 ? 'No osmotic pressure difference, so no net water flow.' : 'The osmotic pressure difference is about <strong>' + sg(Math.abs(pi), 1) + ' bar</strong>' + (pi > 0 ? ' pulling water out.' : ' pushing water in.')) +
        NOTE + 'Water crosses the membrane freely but most solutes do not, so water moves towards the side with more dissolved particles. Volume estimated with the Boyle–van ’t Hoff relation, taking 40% of the cell as non-water.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: channels versus carriers
     ----------------------------------------------------------------------- */
  FIG['fig-lm2-carrier'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var cc = 4, Km = 2, Vm = 10, P = 1.2;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lm2-ca-c', label: 'Concentration outside (mM)', min: 0, max: 20, step: 0.1, value: cc, unit: '', onChange: function (v) { cc = v; draw(); } });
    FIG.slider(ctr, { id: 'lm2-ca-k', label: 'Carrier affinity constant Kₘ (mM)', min: 0.2, max: 10, step: 0.1, value: Km, unit: '', onChange: function (v) { Km = v; draw(); } });
    FIG.slider(ctr, { id: 'lm2-ca-v', label: 'Number of carriers (maximum rate)', min: 2, max: 20, step: 0.5, value: Vm, unit: '', onChange: function (v) { Vm = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'lm2-ca-c', sg(cc, 1)); setVal(container, 'lm2-ca-k', sg(Km, 1)); setVal(container, 'lm2-ca-v', sg(Vm, 1));
      var c = C(), A = newSVG(svgWrap, container, 290, 'Rate of transport against concentration for a channel (straight line) and a carrier (saturating curve)'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 250, x0: 0, x1: 20, y0: 0, y1: 25, xl: 'concentration outside (mM)', yl: 'uptake rate' };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, function (x) { return P * x; }, { stroke: BLUE, 'stroke-width': 2.2, 'stroke-dasharray': '7 4' });
      fplot(svg, ax, o, function (x) { return Vm * x / (Km + x); }, { stroke: GREEN, 'stroke-width': 2.6 });
      el('line', { x1: o.L, y1: ax.Y(Vm), x2: o.R, y2: ax.Y(Vm), stroke: GREEN, 'stroke-width': 1, 'stroke-dasharray': '3 4', opacity: 0.7 }, svg);
      el('line', { x1: ax.X(Km), y1: ax.Y(Vm / 2), x2: ax.X(Km), y2: o.B, stroke: AMBER, 'stroke-width': 1.2, 'stroke-dasharray': '3 3' }, svg);
      var vc = Vm * cc / (Km + cc);
      el('circle', { cx: ax.X(cc), cy: ax.Y(vc), r: 5, fill: GREEN }, svg); el('circle', { cx: ax.X(cc), cy: ax.Y(Math.min(25, P * cc)), r: 5, fill: BLUE }, svg);
      legend(svg, [[BLUE, 'channel (simple diffusion)', '7 4'], [GREEN, 'carrier']], o.L + 10, o.T + fs(12), fs, c);
      out.innerHTML = 'At ' + sg(cc, 1) + ' mM the carrier moves <strong>' + sg(vc, 1) + '</strong> units per second, ' + Math.round(100 * vc / Vm) + '% of its maximum ' + sg(Vm, 1) + '. ' +
        (cc > 4 * Km ? '<strong>Saturated:</strong> almost every carrier is busy; adding more substance barely helps.' : cc < Km / 2 ? 'Far below Kₘ the carrier works almost in proportion to concentration.' : 'Around Kₘ (amber), the carrier runs at half speed.') +
        NOTE + 'A carrier binds its cargo, changes shape and releases it on the other side, so it has a top speed set by how many carriers there are. A channel is a pore: flow keeps rising with the concentration difference. Glucose enters most cells by carriers like this.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the sodium-potassium pump, step by step
     ----------------------------------------------------------------------- */
  FIG['fig-lm2-pump'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var st = 0, cycles = 0;
    var STEPS = [
      ['Open to the inside', 'The pump faces the cytoplasm, where sodium is scarce, with three high-affinity sites for Na⁺.'],
      ['Three Na⁺ bind', 'Three sodium ions from inside the cell bind to the pump.'],
      ['ATP pays', 'ATP splits into ADP; its phosphate attaches to the pump. This is where the energy goes in.'],
      ['Flip and release Na⁺', 'The phosphorylated pump changes shape to face the outside, loses its grip on Na⁺ and releases three ions outside, where sodium is already plentiful.'],
      ['Two K⁺ bind', 'Two potassium ions from outside bind to the outward-facing pump.'],
      ['Phosphate leaves, flip back', 'The phosphate drops off and the pump flips back to face the inside.'],
      ['Release K⁺ inside', 'Two potassium ions are released into the cell, and the cycle is ready to repeat.']
    ];
    var svgWrap = div('', container);
    var act = buttons(container, ['◀ Back', 'Next step ▶', 'Restart'], function (k) { if (k === 0) { if (st > 0) st--; else if (cycles > 0) { cycles--; st = 6; } } else if (k === 1) { if (st < 6) st++; else { st = 0; cycles++; } } else { st = 0; cycles = 0; } draw(); });
    var out = readout(container);
    function ion(svg, x, y, na, fs) { el('circle', { cx: x, cy: y, r: 11, fill: na ? PURPLE : AMBER, 'fill-opacity': 0.85 }, svg); txt(svg, x, y + 4, na ? 'Na⁺' : 'K⁺', { size: fs(8), fill: '#fff', weight: 700 }); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 300, 'A sodium–potassium pump moving three sodium ions out and two potassium ions in for each ATP'), svg = A.svg, fs = A.fs, W = A.W;
      var cx = W / 2, my0 = 120, my1 = 180;
      txt(svg, 14, 30, 'OUTSIDE: Na⁺ high, K⁺ low', { anchor: 'start', size: fs(11), fill: c.ink2, weight: 600 });
      txt(svg, 14, 286, 'INSIDE: Na⁺ low, K⁺ high', { anchor: 'start', size: fs(11), fill: c.ink2, weight: 600 });
      for (var x = 8; x < W - 8; x += 12) { if (Math.abs(x - cx) < 46) continue; el('circle', { cx: x, cy: my0 + 6, r: 5, fill: AMBER, 'fill-opacity': 0.55 }, svg); el('circle', { cx: x, cy: my1 - 6, r: 5, fill: AMBER, 'fill-opacity': 0.55 }, svg); el('line', { x1: x, y1: my0 + 11, x2: x, y2: my1 - 11, stroke: AMBER, 'stroke-width': 1, opacity: 0.5 }, svg); }
      var outward = st >= 3 && st <= 4, wide = 40, open = outward ? 'M' + (cx - wide) + ' ' + (my0 - 18) + ' L' + (cx - 14) + ' ' + (my1 + 10) + ' L' + (cx + 14) + ' ' + (my1 + 10) + ' L' + (cx + wide) + ' ' + (my0 - 18) : 'M' + (cx - 14) + ' ' + (my0 - 10) + ' L' + (cx - wide) + ' ' + (my1 + 18) + ' L' + (cx + wide) + ' ' + (my1 + 18) + ' L' + (cx + 14) + ' ' + (my0 - 10);
      el('path', { d: open, fill: TEAL, 'fill-opacity': 0.25, stroke: TEAL, 'stroke-width': 3 }, svg);
      var mid = (my0 + my1) / 2;
      if (st === 1 || st === 2) [[-12, mid + 18], [12, mid + 18], [0, mid - 4]].forEach(function (p) { ion(svg, cx + p[0], p[1], true, fs); });
      if (st === 3) [[-60, 70], [0, 60], [60, 72]].forEach(function (p) { ion(svg, cx + p[0], p[1], true, fs); });
      if (st === 4 || st === 5) [[-10, mid - 18], [10, mid - 18]].forEach(function (p) { ion(svg, cx + p[0], p[1], false, fs); });
      if (st === 6) [[-50, 232], [50, 236]].forEach(function (p) { ion(svg, cx + p[0], p[1], false, fs); });
      if (st >= 2 && st <= 4) { el('circle', { cx: cx + 34, cy: mid + 4, r: 8, fill: RED }, svg); txt(svg, cx + 34, mid + 8, 'P', { size: fs(9), fill: '#fff', weight: 700 }); }
      if (st === 2) { txt(svg, cx + 90, 236, 'ATP → ADP + P', { size: fs(11), fill: RED, weight: 700 }); }
      txt(svg, W - 14, W < 560 ? 52 : 30, 'cycles completed: ' + cycles, { anchor: 'end', size: fs(11), fill: c.muted });
      out.innerHTML = '<strong>Step ' + st + ' of 6: ' + STEPS[st][0] + '.</strong> ' + STEPS[st][1] + ' Totals so far: ' + (3 * cycles + (st >= 3 ? 3 : 0)) + ' Na⁺ out, ' + (2 * cycles + (st >= 6 ? 2 : 0)) + ' K⁺ in, ' + (cycles + (st >= 2 ? 1 : 0)) + ' ATP used.' +
        NOTE + 'Each cycle moves 3 Na⁺ out and 2 K⁺ in, both against their gradients, and so carries one positive charge out of the cell. The pump runs about a hundred times a second.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-lm2'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'A cell membrane is mainly…', options: ['A single layer of protein', 'A double layer of lipids with proteins in it', 'A layer of cellulose', 'A layer of DNA'], answer: 1, explanation: 'The fluid mosaic model.' },
      { question: 'Which crosses a pure lipid bilayer most easily?', options: ['Na⁺ ions', 'Glucose', 'Oxygen', 'Proteins'], answer: 2, explanation: 'Small, uncharged molecules dissolve in the oily core.' },
      { question: 'In osmosis, water moves…', options: ['Towards the side with fewer dissolved particles', 'Towards the side with more dissolved particles', 'Only with ATP', 'Never across membranes'], answer: 1, explanation: 'Water follows solutes.' },
      { question: 'A red blood cell placed in pure water will…', options: ['Shrink', 'Stay the same', 'Swell and burst', 'Turn into a plant cell'], answer: 2, explanation: 'Water rushes in.' },
      { question: 'Why doesn’t a plant cell burst in fresh water?', options: ['It has no membrane', 'Its cell wall resists the pressure', 'It pumps out all water', 'Plants never take in water'], answer: 1, explanation: 'Turgor keeps plants firm.' },
      { question: 'A carrier protein’s transport rate…', options: ['Rises without limit', 'Levels off when all carriers are busy', 'Is always zero', 'Falls as concentration rises'], answer: 1, explanation: 'Saturation.' },
      { question: 'The sodium–potassium pump moves…', options: ['3 Na⁺ in and 2 K⁺ out', '3 Na⁺ out and 2 K⁺ in per ATP', 'Water only', 'Glucose out'], answer: 1, explanation: 'Against both gradients.' },
      { question: 'Active transport differs from diffusion because it…', options: ['Is faster', 'Moves substances uphill using energy', 'Needs no proteins', 'Works only on water'], answer: 1, explanation: 'Often powered by ATP.' },
      { question: 'Aquaporins are…', options: ['Sugar carriers', 'Water channels', 'Sodium pumps', 'Lipids'], answer: 1, explanation: 'Discovered by Peter Agre’s group in 1992.' },
      { question: 'Oral rehydration solution contains sugar as well as salt because…', options: ['For taste', 'Sodium–glucose co-transport pulls in salt and water together', 'Sugar kills bacteria', 'Salt alone is toxic'], answer: 1, explanation: 'Secondary active transport.' }
    ]);
  };
})();
