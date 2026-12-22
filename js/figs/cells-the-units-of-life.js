/* ==========================================================================
   RNLearn — Life’s Machinery | Cells, Part 1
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
  var SER_PART = 1;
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
    { name: 'First looks', color: '#16a34a' },
    { name: 'Cell theory', color: '#d97706' },
    { name: 'Inside the cell', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1665', icon: '🔬', era: 0, sec: 3, title: 'Hooke names the cell', text: 'Robert Hooke’s Micrographia shows thin slices of cork made of tiny empty boxes, which he calls “cells”, after small rooms.' },
    { year: '1676', icon: '💧', era: 0, sec: 3, title: 'Leeuwenhoek’s little animals', text: 'Antonie van Leeuwenhoek, using single-lens microscopes he made himself, reports to the Royal Society tiny living creatures in rainwater, among them bacteria.' },
    { year: '1839', icon: '🌱', era: 1, sec: 4, title: 'Cell theory', text: 'Following Matthias Schleiden’s work on plants, Theodor Schwann argues that animals too are made of cells: the cell is the common unit of all living things.' },
    { year: '1855', icon: '🧫', era: 1, sec: 4, title: '“Every cell from a cell”', text: 'Rudolf Virchow popularises the principle omnis cellula e cellula: cells arise only by the division of existing cells.' },
    { year: '1873', icon: '🔍', era: 1, sec: 5, title: 'Abbe’s limit', text: 'Ernst Abbe shows that a light microscope cannot resolve details much smaller than about half the wavelength of light.' },
    { year: '1931', icon: '⚡', era: 2, sec: 5, title: 'The electron microscope', text: 'Ernst Ruska and Max Knoll build the first electron microscope, which eventually reveals the inner membranes and machinery of cells.' },
    { year: '1967', icon: '🦠', era: 2, sec: 8, title: 'Borrowed parts', text: 'Lynn Margulis (then Sagan) argues that mitochondria and chloroplasts began as bacteria living inside other cells.' },
    { year: '1977', icon: '🌳', era: 2, sec: 8, title: 'A third domain', text: 'Carl Woese and George Fox, comparing ribosomal RNA, find that the archaea are as different from bacteria as bacteria are from us.' },
    { year: '2014', icon: '✨', era: 2, sec: 5, title: 'Beyond the limit', text: 'Eric Betzig, Stefan Hell and William Moerner share the Nobel Prize in Chemistry for fluorescence microscopy that beats Abbe’s limit.' }
  ];
  FIG['fig-lm1-timeline'] = function (figEl) {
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
     Figure: the scale of life
     ----------------------------------------------------------------------- */
  FIG['fig-lm1-scale'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var ITEMS = [[1e-10, 'Hydrogen atom'], [1e-9, 'Glucose molecule'], [5e-9, 'Haemoglobin protein'], [2.5e-8, 'Ribosome'], [1e-7, 'Influenza virus'], [2e-6, 'E. coli bacterium'], [8e-6, 'Red blood cell'], [2e-5, 'Typical animal cell'], [7e-5, 'Width of a human hair'], [1.2e-4, 'Human egg cell'], [2e-3, 'Frog egg']];
    var lg = -5.7;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lm1-sc-s', label: 'Size (drag through the scales)', min: -10, max: -2, step: 0.05, value: lg, unit: '', onChange: function (v) { lg = v; draw(); } });
    var out = readout(container);
    function fmtL(m) { return m >= 1e-3 ? sg(m * 1e3, m >= 1e-2 ? 0 : 1) + ' mm' : m >= 1e-6 ? sg(m * 1e6, m >= 1e-5 ? 0 : 1) + ' µm' : m >= 1e-9 ? sg(m * 1e9, m >= 1e-8 ? 0 : 1) + ' nm' : sg(m * 1e9, 2) + ' nm'; }
    function draw() {
      var size = Math.pow(10, lg); setVal(container, 'lm1-sc-s', fmtL(size));
      var c = C(), A = newSVG(svgWrap, container, 440, 'A logarithmic scale of sizes from atoms to eggs, with the ranges of the eye and microscopes'), svg = A.svg, fs = A.fs, W = A.W;
      var narrow = W < 560, T = 18, B = 420, ax0 = narrow ? 128 : Math.max(200, W / 2 - 160);
      function Y(l) { return B - (l + 10) / 8 * (B - T); }
      var INS = [[-4, -2, GREEN, 'eye'], [-6.7, -2, BLUE, 'light microscope'], [-10, -2, PURPLE, 'electron microscope']];
      INS.forEach(function (q, i) { var x = ax0 - 118 + i * 17; el('rect', { x: x, y: Y(q[1]), width: 10, height: Y(q[0]) - Y(q[1]), rx: 3, fill: q[2], 'fill-opacity': 0.6 }, svg); var tg = txt(svg, 0, 0, q[3], { size: fs(9), fill: q[2], weight: 600 }); tg.setAttribute('transform', 'translate(' + (x + 5) + ',' + (Y(q[0]) - 6) + ') rotate(-90)'); tg.setAttribute('text-anchor', 'start'); tg.setAttribute('fill', '#fff'); tg.setAttribute('dy', '3'); });
      el('line', { x1: ax0, y1: T, x2: ax0, y2: B, stroke: c.ink2, 'stroke-width': 1.6 }, svg);
      ['0.1 nm', '1 nm', '10 nm', '100 nm', '1 µm', '10 µm', '100 µm', '1 mm', '1 cm'].forEach(function (s, k) { var y = Y(-10 + k); el('line', { x1: ax0 - 5, y1: y, x2: ax0 + 5, y2: y, stroke: c.ink2 }, svg); txt(svg, ax0 - 10, y + 4, s, { anchor: 'end', size: fs(9), fill: c.muted }); });
      var near = 0, bd = 99;
      ITEMS.forEach(function (q, i) { var l = Math.log10(q[0]), y = Y(l), d = Math.abs(l - lg); if (d < bd) { bd = d; near = i; } });
      var lastY = 1e9;
      ITEMS.forEach(function (q, i) { var y = Y(Math.log10(q[0])), ly = Math.min(y + 4, lastY - fs(12)); lastY = ly; var on = i === near && bd < 0.35;
        el('circle', { cx: ax0, cy: y, r: on ? 5 : 3.5, fill: on ? RED : c.ink2 }, svg); el('line', { x1: ax0 + 5, y1: y, x2: ax0 + 16, y2: ly - 4, stroke: c.faint }, svg);
        txt(svg, ax0 + 20, ly, q[1] + (narrow ? '' : ' (' + fmtL(q[0]) + ')'), { anchor: 'start', size: fs(10), fill: on ? RED : c.ink2, weight: on ? 700 : 400 }); });
      el('line', { x1: ax0 - 122, y1: Y(lg), x2: ax0, y2: Y(lg), stroke: AMBER, 'stroke-width': 2, 'stroke-dasharray': '6 4' }, svg); el('polygon', { points: (ax0 - 2) + ',' + Y(lg) + ' ' + (ax0 - 12) + ',' + (Y(lg) - 6) + ' ' + (ax0 - 12) + ',' + (Y(lg) + 6), fill: AMBER }, svg);
      var see = lg >= -4 ? 'the naked eye (just), a light microscope and an electron microscope' : lg >= -6.7 ? 'a light microscope or an electron microscope, but not the naked eye' : 'only an electron microscope (or special methods); it is below the light-microscope limit of about 200 nm';
      out.innerHTML = 'Size ' + fmtL(size) + ': closest is the <strong>' + ITEMS[near][1].toLowerCase() + '</strong> (' + fmtL(ITEMS[near][0]) + '). Things this size can be seen with ' + see + '. About <strong>' + (function (n) { var p = Math.pow(10, Math.floor(Math.log10(n)) - 1); return (Math.round(n / p) * p).toLocaleString('en-GB'); })(1e-3 / size) + '</strong> would fit across one millimetre.' +
        NOTE + 'Each step up the scale is ten times larger. Coloured bars show what each instrument can resolve. Sizes are typical values; real cells vary widely.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the resolution limit of a microscope
     ----------------------------------------------------------------------- */
  function besselJ1(x) { var n = 48, s = 0; for (var k = 0; k <= n; k++) { var t = Math.PI * k / n, w = (k === 0 || k === n) ? 1 : (k % 2 ? 4 : 2); s += w * Math.cos(t - x * Math.sin(t)); } return s * (Math.PI / n / 3) / Math.PI; }
  function airy(x) { if (Math.abs(x) < 1e-6) return 1; var j = 2 * besselJ1(x) / x; return j * j; }
  FIG['fig-lm1-res'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var d = 450, lam = 520, na = 0.9;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lm1-re-d', label: 'Distance between two tiny objects', min: 50, max: 800, step: 5, value: d, unit: ' nm', onChange: function (v) { d = v; draw(); } });
    FIG.slider(ctr, { id: 'lm1-re-l', label: 'Wavelength of light', min: 400, max: 700, step: 5, value: lam, unit: ' nm', onChange: function (v) { lam = v; draw(); } });
    FIG.slider(ctr, { id: 'lm1-re-n', label: 'Numerical aperture of the lens', min: 0.2, max: 1.4, step: 0.01, value: na, unit: '', onChange: function (v) { na = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'lm1-re-d', d + ' nm'); setVal(container, 'lm1-re-l', lam + ' nm'); setVal(container, 'lm1-re-n', sg(na));
      var k = 2 * Math.PI * na / lam, R = 0.61 * lam / na;
      function I(x) { return airy(k * (x + d / 2)) + airy(k * (x - d / 2)); }
      var c = C(), A = newSVG(svgWrap, container, 300, 'The blurred images of two point objects through a microscope, overlapping when they are close'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 46, R: W - 14, T: 64, B: 264, x0: -1000, x1: 1000, y0: 0, y1: 2.1, xl: 'position (nm)', yl: 'brightness', yt: [[0, '0'], [1, '1'], [2, '2']] };
      if (W > 700) { var pw = 660; o.L = (W - pw) / 2 + 46; o.R = o.L + pw - 60; }
      var ax = plotAxes(svg, c, fs, o);
      var N = 160, cw = (o.R - o.L) / N;
      for (var i = 0; i < N; i++) { var x = o.x0 + (o.x1 - o.x0) * (i + 0.5) / N, v = Math.min(1, I(x) / Math.max(1, I(0), I(d / 2))); el('rect', { x: o.L + i * cw, y: 14, width: cw + 0.5, height: 34, fill: 'rgb(' + Math.round(20 + 60 * v) + ',' + Math.round(20 + 235 * v) + ',' + Math.round(30 + 90 * v) + ')' }, svg); }
      fplot(svg, ax, o, function (x) { return airy(k * (x + d / 2)); }, { stroke: BLUE, 'stroke-width': 1, 'stroke-dasharray': '4 3' }, 300);
      fplot(svg, ax, o, function (x) { return airy(k * (x - d / 2)); }, { stroke: BLUE, 'stroke-width': 1, 'stroke-dasharray': '4 3' }, 300);
      fplot(svg, ax, o, I, { stroke: GREEN, 'stroke-width': 2.4 }, 400);
      [-d / 2, d / 2].forEach(function (x) { el('line', { x1: ax.X(x), y1: o.B, x2: ax.X(x), y2: o.B - 10, stroke: RED, 'stroke-width': 2 }, svg); });
      var dip = 1 - I(0) / I(d / 2), res = d >= R;
      out.innerHTML = 'Rayleigh limit 0.61 λ / NA = <strong>' + Math.round(R) + ' nm</strong>. Objects ' + d + ' nm apart: ' +
        (res ? '<strong>resolved</strong>: the combined image dips by ' + Math.round(100 * Math.max(0, dip)) + '% between them.' : dip > 0.01 ? '<strong>below the Rayleigh limit</strong>: only a faint dip of ' + Math.round(100 * dip) + '% remains, too little to tell two objects from one elongated one in a real, noisy image.' : '<strong>not resolved</strong>: their blurs merge into one blob.') +
        ' Shorter wavelengths and wider-angle lenses (larger NA) resolve finer detail.' +
        NOTE + 'Even a perfect lens images a point as a blurred spot (dashed curves, an Airy pattern) because light is a wave. The strip at the top shows what you would see. Oil-immersion lenses reach NA ≈ 1.4, giving a limit of about 200 nm.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: why cells are small
     ----------------------------------------------------------------------- */
  FIG['fig-lm1-sa'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lr = 1;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lm1-sa-r', label: 'Radius of a spherical cell', min: -1, max: 3, step: 0.02, value: lr, unit: '', onChange: function (v) { lr = v; draw(); } });
    var out = readout(container);
    var D = 1e-9;
    function tsec(rum) { var r = rum * 1e-6; return r * r / (6 * D); }
    function ft(t) { return t < 1e-3 ? sg(t * 1e6, 0) + ' µs' : t < 1 ? sg(t * 1e3, t < 0.01 ? 1 : 0) + ' ms' : t < 120 ? sg(t, t < 10 ? 1 : 0) + ' s' : t < 7200 ? sg(t / 60, 0) + ' min' : t < 172800 ? sg(t / 3600, 1) + ' h' : sg(t / 86400, 0) + ' days'; }
    function draw() {
      var r = Math.pow(10, lr); setVal(container, 'lm1-sa-r', (r < 10 ? sg(r, r < 1 ? 2 : 1) : Math.round(r)) + ' µm');
      var c = C(), A = newSVG(svgWrap, container, 300, 'Surface-to-volume ratio and diffusion time against the radius of a cell'), svg = A.svg, fs = A.fs, W = A.W;
      var narrow = W < 560;
      var o1 = narrow ? { L: 40, R: W / 2 - 6, T: 20, B: 250 } : { L: 56, R: W / 2 - 24, T: 20, B: 250 };
      var o2 = narrow ? { L: W / 2 + 34, R: W - 8, T: 20, B: 250 } : { L: W / 2 + 56, R: W - 14, T: 20, B: 250 };
      var xt = [[-1, '0.1'], [0, '1'], [1, '10'], [2, '100'], [3, '1000']];
      Object.assign(o1, { x0: -1, x1: 3, y0: -3, y1: 2, xt: xt, xl: 'radius (µm)', yl: narrow ? '' : 'surface ÷ volume (per µm)', yt: [[-3, '0.001'], [-2, '0.01'], [-1, '0.1'], [0, '1'], [1, '10'], [2, '100']] });
      var ax1 = plotAxes(svg, c, fs, o1);
      fplot(svg, ax1, o1, function (l) { return Math.log10(3) - l; }, { stroke: GREEN, 'stroke-width': 2.4 });
      el('circle', { cx: ax1.X(lr), cy: ax1.Y(Math.log10(3) - lr), r: 5, fill: RED }, svg);
      txt(svg, (o1.L + o1.R) / 2, o1.T - 6, 'membrane per unit of cell', { size: fs(10), fill: GREEN, weight: 600 });
      Object.assign(o2, { x0: -1, x1: 3, y0: -6, y1: 6, xt: xt, xl: 'radius (µm)', yl: narrow ? '' : 'time (s)', yt: [[-6, '1 µs'], [-3, '1 ms'], [0, '1 s'], [3, '1000 s'], [6, '10⁶ s']] });
      var ax2 = plotAxes(svg, c, fs, o2);
      [[Math.log10(60), '1 min'], [Math.log10(3600), '1 h'], [Math.log10(86400), '1 day']].forEach(function (q) { el('line', { x1: o2.L, y1: ax2.Y(q[0]), x2: o2.R, y2: ax2.Y(q[0]), stroke: c.faint, 'stroke-dasharray': '3 4' }, svg); txt(svg, o2.L + 4, ax2.Y(q[0]) - 3, q[1], { anchor: 'start', size: fs(9), fill: c.muted }); });
      fplot(svg, ax2, o2, function (l) { return Math.log10(tsec(Math.pow(10, l))); }, { stroke: PURPLE, 'stroke-width': 2.4 });
      el('circle', { cx: ax2.X(lr), cy: ax2.Y(Math.log10(tsec(r))), r: 5, fill: RED }, svg);
      txt(svg, (o2.L + o2.R) / 2, o2.T - 6, 'time to diffuse to the centre', { size: fs(10), fill: PURPLE, weight: 600 });
      out.innerHTML = 'Radius ' + (r < 10 ? sg(r, 2) : Math.round(r)) + ' µm. Surface ÷ volume = 3/r = <strong>' + sg(3 / r, 3) + ' per µm</strong>. A small molecule diffusing from the surface reaches the centre in about <strong>' + ft(tsec(r)) + '</strong>. ' +
        (r < 3 ? 'Bacterium-sized: supplies arrive almost instantly.' : r < 60 ? 'Typical animal-cell size: diffusion takes well under a second.' : r < 300 ? 'Large: diffusion takes seconds to a minute, slow for a busy cell.' : 'Huge: diffusion takes minutes; such cells (like eggs) rely on stored food and internal transport.') +
        NOTE + 'Double the radius: volume (the cell’s needs) grows 8 times but surface (its supply line) only 4 times, and diffusion time grows 4 times. Estimate uses D = 10⁻⁹ m²/s, typical of small molecules in water.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: inside three kinds of cell
     ----------------------------------------------------------------------- */
  FIG['fig-lm1-cell'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var kind = 0, sel = null;
    var INFO = {
      membrane: ['Cell membrane', 'A thin film of fat-like molecules, two layers thick, that encloses every cell and controls what enters and leaves (Part 2).'],
      nucleus: ['Nucleus', 'Holds the cell’s DNA inside a double membrane with pores. Genes are copied into RNA here (Parts 5 and 6).'],
      mito: ['Mitochondrion', 'Makes most of the cell’s ATP by respiration (Part 4). It has its own small DNA, a clue that it was once a bacterium.'],
      er: ['Endoplasmic reticulum', 'A folded network of membranes. The “rough” part, studded with ribosomes, makes proteins for membranes and export.'],
      golgi: ['Golgi apparatus', 'Stacks of flattened sacs that modify, sort and package proteins, sending them off in small bubbles called vesicles.'],
      ribo: ['Ribosomes', 'Molecular machines that build proteins by reading RNA (Part 6). Thousands per cell, too small for a light microscope.'],
      wall: ['Cell wall', 'A rigid layer outside the membrane: cellulose in plants, peptidoglycan in most bacteria. It resists bursting.'],
      chloro: ['Chloroplast', 'Captures light energy by photosynthesis (Part 4). Like mitochondria, it descends from a bacterium and has its own DNA.'],
      vacuole: ['Central vacuole', 'A large water-filled sac that presses the cell against its wall, keeping plants firm.'],
      nucleoid: ['Nucleoid', 'The region where a bacterium’s single circular chromosome lies, with no membrane around it.'],
      plasmid: ['Plasmid', 'A small extra loop of DNA, often carrying genes such as antibiotic resistance, which can pass between bacteria.'],
      flag: ['Flagellum', 'A whip driven by a rotary motor in the membrane, powered by a flow of protons; it pushes the bacterium along.']
    };
    var svgWrap = div('', container);
    var act = buttons(container, ['Animal cell', 'Plant cell', 'Bacterium'], function (k) { kind = k; sel = null; act(k); draw(); });
    var out = readout(container);
    function draw() {
      var W0 = svgWrap.clientWidth || container.clientWidth || 700, s0 = Math.min((W0 - 10) / 600, 0.9);
      var c = C(), A = newSVG(svgWrap, container, Math.round(330 * s0 + 34), 'Schematic drawing of a cell whose parts can be selected'), svg = A.svg, fs = A.fs, W = A.W;
      var s = s0, ox = W / 2 - 300 * s, oy = 8, HH = Math.round(330 * s0 + 34);
      function P(x, y) { return [ox + x * s, oy + y * s]; }
      function part(key, node) { node.setAttribute('tabindex', 0); node.setAttribute('role', 'button'); node.setAttribute('aria-label', INFO[key][0]); node.style.cursor = 'pointer'; if (sel === key) { node.setAttribute('stroke', RED); node.setAttribute('stroke-width', 3.5); } keyClick(node, function () { sel = key; draw(); }); return node; }
      function ell(key, x, y, rx, ry, fill, op, rot) { var p = P(x, y); var e = el('ellipse', { cx: p[0], cy: p[1], rx: rx * s, ry: ry * s, fill: fill, 'fill-opacity': op, stroke: fill, 'stroke-width': 1.6, transform: rot ? 'rotate(' + rot + ' ' + p[0] + ' ' + p[1] + ')' : '' }, svg); return part(key, e); }
      function pth(key, d, fill, op, sw) { var e = el('path', { transform: 'translate(' + ox + ' ' + oy + ') scale(' + s + ')', 'vector-effect': 'non-scaling-stroke', d: d, fill: fill === 'none' ? 'none' : fill, 'fill-opacity': op, stroke: fill === 'none' ? (sw && sw.col) || c.ink2 : fill, 'stroke-width': (sw && sw.w) || 1.6 }, svg); return part(key, e); }
      function T(x, y) { return x + ' ' + y; }
      if (kind === 0) {
        pth('membrane', 'M' + T(70, 160) + ' C' + T(60, 40) + ' ' + T(250, 0) + ' ' + T(360, 30) + ' C' + T(520, 60) + ' ' + T(560, 200) + ' ' + T(480, 270) + ' C' + T(380, 330) + ' ' + T(120, 320) + ' ' + T(70, 160) + 'Z', TEAL, 0.08, { w: 4 });
        ell('nucleus', 270, 160, 75, 62, PURPLE, 0.22); ell('nucleus', 262, 150, 22, 18, PURPLE, 0.45);
        pth('er', 'M' + T(355, 110) + ' q 20 -20 40 0 t 40 0 M' + T(355, 130) + ' q 20 -20 40 0 t 40 0 M' + T(350, 150) + ' q 20 -20 40 0 t 40 0', 'none', 0, { w: 5, col: BLUE });
        pth('golgi', 'M' + T(380, 205) + ' q 35 -18 70 0 M' + T(384, 220) + ' q 31 -15 62 0 M' + T(390, 235) + ' q 26 -12 52 0', 'none', 0, { w: 5, col: AMBER });
        ell('mito', 150, 240, 38, 16, RED, 0.3, -20); ell('mito', 430, 100, 30, 13, RED, 0.3, 30); ell('mito', 170, 80, 30, 13, RED, 0.3, 10);
        [[340, 175], [372, 172], [320, 240], [210, 270], [120, 150], [460, 170], [300, 60]].forEach(function (q) { ell('ribo', q[0], q[1], 4, 4, c.ink, 0.8); });
      } else if (kind === 1) {
        var r0 = P(60, 20), r1 = P(540, 300);
        part('wall', el('rect', { x: r0[0], y: r0[1], width: r1[0] - r0[0], height: r1[1] - r0[1], rx: 10 * s, fill: GREEN, 'fill-opacity': 0.08, stroke: GREEN, 'stroke-width': 8 }, svg));
        var m0 = P(76, 36), m1 = P(524, 284);
        part('membrane', el('rect', { x: m0[0], y: m0[1], width: m1[0] - m0[0], height: m1[1] - m0[1], rx: 8 * s, fill: 'none', stroke: TEAL, 'stroke-width': 3 }, svg));
        ell('vacuole', 330, 165, 150, 95, BLUE, 0.12);
        ell('nucleus', 140, 90, 45, 38, PURPLE, 0.25);
        ell('chloro', 130, 230, 34, 18, GREEN, 0.45, 15); ell('chloro', 500, 120, 30, 16, GREEN, 0.45, 80); ell('chloro', 230, 270, 30, 14, GREEN, 0.45, -5); ell('chloro', 470, 260, 30, 15, GREEN, 0.45, -30);
        ell('mito', 220, 60, 24, 11, RED, 0.3, 15); ell('mito', 495, 200, 22, 10, RED, 0.3, 70);
        pth('golgi', 'M' + T(110, 160) + ' q 25 -14 50 0 M' + T(112, 172) + ' q 23 -12 46 0', 'none', 0, { w: 5, col: AMBER });
        [[200, 140], [95, 200], [300, 55], [420, 280], [380, 50]].forEach(function (q) { ell('ribo', q[0], q[1], 4, 4, c.ink, 0.8); });
      } else {
        var a0 = P(110, 90), a1 = P(470, 230);
        part('wall', el('rect', { x: a0[0], y: a0[1], width: a1[0] - a0[0], height: a1[1] - a0[1], rx: 70 * s, fill: AMBER, 'fill-opacity': 0.06, stroke: AMBER, 'stroke-width': 7 }, svg));
        var b0 = P(122, 102), b1 = P(458, 218);
        part('membrane', el('rect', { x: b0[0], y: b0[1], width: b1[0] - b0[0], height: b1[1] - b0[1], rx: 58 * s, fill: 'none', stroke: TEAL, 'stroke-width': 3 }, svg));
        pth('nucleoid', 'M' + T(220, 160) + ' c 20 -40 60 30 90 -10 s 50 40 70 -5 s -30 50 -70 30 s -70 20 -90 -15', PURPLE, 0.15, { w: 3 });
        ell('plasmid', 400, 130, 14, 10, PURPLE, 0.05); ell('plasmid', 170, 195, 11, 8, PURPLE, 0.05);
        [[160, 130], [190, 150], [260, 200], [330, 120], [370, 195], [420, 170], [300, 205]].forEach(function (q) { ell('ribo', q[0], q[1], 4, 4, c.ink, 0.8); });
        pth('flag', 'M' + T(470, 160) + ' c 25 -25 40 25 60 0 s 30 -20 45 0', 'none', 0, { w: 3.5, col: c.ink2 });
      }
      txt(svg, W / 2, HH - 8, ['Animal cell (about 20 µm across)', 'Plant cell (about 50 µm)', 'Bacterium (about 2 µm long)'][kind] + ', not to scale with each other', { size: fs(10), fill: c.muted });
      out.innerHTML = sel ? '<strong>' + INFO[sel][0] + '.</strong> ' + INFO[sel][1] : 'Tap or click any part of the cell to find out what it does.' ;
      out.innerHTML += NOTE + (kind === 2 ? 'Prokaryote: no nucleus and no membrane-bound organelles; DNA lies free in the cell.' : 'Eukaryote: DNA inside a nucleus, and many membrane-bound compartments.') + ' Schematic, not a photograph.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-lm1'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Who named the “cell”, after seeing cork through a microscope?', options: ['Leeuwenhoek', 'Hooke', 'Schwann', 'Virchow'], answer: 1, explanation: 'In Micrographia (1665).' },
      { question: 'The cell theory says that…', options: ['Only animals have cells', 'All living things are made of cells, and cells come from cells', 'Cells are made of atoms only', 'Cells never divide'], answer: 1, explanation: 'Schleiden, Schwann and Virchow.' },
      { question: 'About how small a detail can an ordinary light microscope resolve?', options: ['1 mm', '200 nm', '0.1 nm', '1 nm'], answer: 1, explanation: 'About half the wavelength of light.' },
      { question: 'If a cell’s radius doubles, its surface-to-volume ratio…', options: ['Doubles', 'Halves', 'Stays the same', 'Quadruples'], answer: 1, explanation: 'S/V = 3/r for a sphere.' },
      { question: 'The time for a molecule to diffuse across a cell grows with…', options: ['The radius', 'The square of the radius', 'The cube of the radius', 'Nothing'], answer: 1, explanation: 'Doubling the size quadruples the time.' },
      { question: 'Which of these do bacteria lack?', options: ['Ribosomes', 'A cell membrane', 'A nucleus', 'DNA'], answer: 2, explanation: 'Their DNA lies in a nucleoid.' },
      { question: 'Which organelle makes most of an animal cell’s ATP?', options: ['Golgi apparatus', 'Mitochondrion', 'Nucleus', 'Vacuole'], answer: 1, explanation: 'By respiration.' },
      { question: 'Evidence that mitochondria were once bacteria includes…', options: ['Their own DNA and ribosomes', 'Their green colour', 'They are found only in plants', 'They have cell walls of cellulose'], answer: 0, explanation: 'Endosymbiosis, argued by Lynn Margulis.' },
      { question: 'The three domains of life are…', options: ['Plants, animals, fungi', 'Bacteria, archaea, eukaryotes', 'Viruses, bacteria, cells', 'Prokaryotes, plants, animals'], answer: 1, explanation: 'Found by Woese and Fox from ribosomal RNA.' },
      { question: 'Roughly how many human cells are in an adult body?', options: ['About 30 million', 'About 30 billion', 'About 30 trillion', 'About 30 quadrillion'], answer: 2, explanation: 'About 3 × 10¹³, most of them red blood cells.' }
    ]);
  };
})();
