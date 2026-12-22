/* ==========================================================================
   RNLearn — Life’s Machinery | Switching Genes On and Off, Part 7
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
  var SER_PART = 7;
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
    { name: 'Bacteria adapt', color: '#16a34a' },
    { name: 'Switches and circuits', color: '#d97706' },
    { name: 'Control in complex cells', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1942', icon: '📈', era: 0, sec: 3, title: 'Diauxie', text: 'Jacques Monod finds that bacteria given two sugars eat one first, pause, then switch to the other: growth in two phases.' },
    { year: '1961', icon: '🔀', era: 0, sec: 4, title: 'The operon', text: 'François Jacob and Jacques Monod propose that a repressor protein switches a group of genes, the lac operon, off by binding next to them.' },
    { year: '1962', icon: '🐸', era: 2, sec: 1, title: 'A gut cell makes a frog', text: 'John Gurdon puts the nucleus of a tadpole gut cell into an egg and grows a frog: specialised cells keep all their genes.' },
    { year: '1966', icon: '🧲', era: 1, sec: 4, title: 'The repressor found', text: 'Walter Gilbert and Benno Müller-Hill isolate the lac repressor; Mark Ptashne isolates the λ repressor the next year.' },
    { year: '1981', icon: '📡', era: 2, sec: 7, title: 'Enhancers', text: 'Walter Schaffner’s group finds DNA sequences that boost a gene’s activity from thousands of bases away.' },
    { year: '1998', icon: '🤫', era: 2, sec: 7, title: 'RNA interference', text: 'Andrew Fire and Craig Mello show that double-stranded RNA silences matching genes in worms.' },
    { year: '2000', icon: '💡', era: 1, sec: 6, title: 'Synthetic circuits', text: 'Engineers build a genetic toggle switch and an oscillator in bacteria from repressor genes, launching synthetic biology.' },
    { year: '2006', icon: '🔄', era: 2, sec: 8, title: 'Reprogramming', text: 'Kazutoshi Takahashi and Shinya Yamanaka turn skin cells into stem cells by switching on four transcription factors.' }
  ];
  FIG['fig-lm7-timeline'] = function (figEl) {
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
     Figure: diauxic growth
     ----------------------------------------------------------------------- */
  FIG['fig-lm7-diaux'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var g0 = 0.5, l0 = 1;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lm7-di-g', label: 'Glucose at the start', min: 0, max: 2, step: 0.05, value: g0, unit: ' g/L', onChange: function (v) { g0 = v; draw(); } });
    FIG.slider(ctr, { id: 'lm7-di-l', label: 'Lactose at the start', min: 0, max: 2, step: 0.05, value: l0, unit: ' g/L', onChange: function (v) { l0 = v; draw(); } });
    var out = readout(container);
    function sim() {
      var N = 0.01, G = g0, La = l0, Y = 0.5, dt = 0.01, lag = 0, on = 'glu', pts = [], tSwitch = null, tEnd = null;
      if (G <= 0) { on = 'lag'; lag = 0.8; }
      for (var t = 0; t <= 14; t += dt) {
        pts.push([t, N, G, La]);
        if (on === 'glu') { var dN = 0.9 * N * dt; dN = Math.min(dN, G * Y); N += dN; G -= dN / Y; if (G <= 1e-6) { G = 0; if (La > 0) { on = 'lag'; lag = 0.8; tSwitch = t; } else { on = 'done'; tEnd = t; } } }
        else if (on === 'lag') { lag -= dt; if (lag <= 0) on = La > 0 ? 'lac' : 'done'; }
        else if (on === 'lac') { dN = 0.6 * N * dt; dN = Math.min(dN, La * Y); N += dN; La -= dN / Y; if (La <= 1e-6) { La = 0; on = 'done'; tEnd = t; } }
      }
      return { pts: pts, tSwitch: tSwitch, tEnd: tEnd };
    }
    function draw() {
      setVal(container, 'lm7-di-g', sg(g0, 2) + ' g/L'); setVal(container, 'lm7-di-l', sg(l0, 2) + ' g/L');
      var R = sim(), c = C(), A = newSVG(svgWrap, container, 280, 'Bacterial growth on glucose and lactose, growing on glucose first, pausing, then growing on lactose'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 54, R: W - 14, T: 14, B: 240, x0: 0, x1: 14, y0: -2, y1: 0.5, xl: 'time (hours)', yl: 'cell density (log scale)', yt: [[-2, '0.01'], [-1, '0.1'], [0, '1']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 54; o.R = o.L + pw - 68; }
      var ax = plotAxes(svg, c, fs, o);
      if (R.tSwitch !== null) el('rect', { x: ax.X(R.tSwitch), y: o.T, width: ax.X(R.tSwitch + 0.8) - ax.X(R.tSwitch), height: o.B - o.T, fill: AMBER, 'fill-opacity': 0.15 }, svg);
      var o2 = Object.assign({}, o, { y0: 0, y1: 2.2 }), ax2 = { X: ax.X, Y: function (v) { return o.B - (o.B - o.T) * v / 2.2; } };
      poly(svg, R.pts.map(function (p) { return [p[0], p[2]]; }), ax2.X, ax2.Y, { fill: 'none', stroke: BLUE, 'stroke-width': 1.4, 'stroke-dasharray': '5 4' });
      poly(svg, R.pts.map(function (p) { return [p[0], p[3]]; }), ax2.X, ax2.Y, { fill: 'none', stroke: RED, 'stroke-width': 1.4, 'stroke-dasharray': '5 4' });
      poly(svg, R.pts.map(function (p) { return [p[0], Math.log10(p[1])]; }), ax.X, ax.Y, { fill: 'none', stroke: GREEN, 'stroke-width': 2.8 });
      legend(svg, [[GREEN, 'bacteria'], [BLUE, 'glucose', '5 4'], [RED, 'lactose', '5 4']], o.L + 10, o.T + fs(12), fs, c);
      out.innerHTML = (g0 > 0 && l0 > 0 ? 'Two growth phases. The bacteria use up the glucose first (by hour ' + sg(R.tSwitch, 2) + '), then pause for a lag while they switch on the genes for using lactose (amber), then grow again on lactose.' : g0 > 0 ? 'Glucose only: one growth phase until the sugar runs out.' : l0 > 0 ? 'Lactose only: a short lag while the lactose genes switch on, then growth.' : 'No sugar, no growth.') +
        NOTE + 'Illustrative model of Monod’s diauxie. The lag is the time needed to make the lactose-digesting enzymes, which are kept off while glucose is available. Dashed lines: sugar remaining (g/L, linear scale).</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the lac operon
     ----------------------------------------------------------------------- */
  FIG['fig-lm7-lac'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lac = true, glu = false;
    var svgWrap = div('', container);
    var a1 = buttons(container, ['Lactose absent', 'Lactose present'], function (k) { lac = k === 1; a1(k); draw(); });
    var a2 = buttons(container, ['Glucose present', 'Glucose absent'], function (k) { glu = k === 0; a2(k); draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 230, 'The lac operon: regulatory sites and genes on DNA, with the repressor and activator bound or released'), svg = A.svg, fs = A.fs, W = A.W;
      var narrow = W < 560, L = 10, R = W - 10, y = 140, s = (R - L) / 100;
      el('line', { x1: L, y1: y, x2: R, y2: y, stroke: c.ink2, 'stroke-width': 4 }, svg);
      var parts = [[2, 12, AMBER, narrow ? 'CAP' : 'CAP site'], [12, 24, TEAL, narrow ? 'P' : 'promoter'], [24, 33, RED, narrow ? 'O' : 'operator'], [33, 60, BLUE, 'lacZ'], [60, 80, BLUE, 'lacY'], [80, 98, BLUE, 'lacA']];
      parts.forEach(function (p) { el('rect', { x: L + p[0] * s, y: y - 10, width: (p[1] - p[0]) * s - 2, height: 20, rx: 3, fill: p[2], 'fill-opacity': 0.7 }, svg); txt(svg, L + (p[0] + p[1]) / 2 * s, y + 30, p[3], { size: fs(10), fill: c.ink2, weight: 600 }); });
      var bound = !lac, cap = !glu, level = bound ? 0 : cap ? 1 : 0.08;
      if (bound) { el('ellipse', { cx: L + 28.5 * s, cy: y - 24, rx: Math.max(16, 5 * s), ry: 15, fill: RED, 'fill-opacity': 0.85 }, svg); txt(svg, L + 28.5 * s, y - 20, 'R', { size: fs(11), fill: '#fff', weight: 700 }); }
      else { el('ellipse', { cx: L + 36 * s, cy: 40, rx: Math.max(16, 5 * s), ry: 15, fill: RED, 'fill-opacity': 0.5 }, svg); txt(svg, L + 36 * s, 44, 'R', { size: fs(11), fill: '#fff', weight: 700 }); el('circle', { cx: L + 36 * s + Math.max(16, 5 * s), cy: 30, r: 6, fill: GREEN }, svg); txt(svg, L + 36 * s + Math.max(16, 5 * s) + 10, 22, narrow ? 'lactose' : 'allolactose (from lactose)', { anchor: 'start', size: fs(9), fill: GREEN }); }
      if (cap) { el('ellipse', { cx: L + 7 * s, cy: y - 22, rx: Math.max(14, 4.5 * s), ry: 13, fill: AMBER, 'fill-opacity': 0.9 }, svg); txt(svg, L + 7 * s, y - 18, 'CAP', { size: fs(9), fill: '#fff', weight: 700 }); }
      el('ellipse', { cx: L + 18 * s, cy: y - (bound ? 26 : 28), rx: Math.max(18, 6 * s), ry: 17, fill: PURPLE, 'fill-opacity': bound ? 0.3 : 0.8 }, svg); txt(svg, L + 18 * s, y - (bound ? 22 : 24), 'Pol', { size: fs(10), fill: '#fff', weight: 700 });
      if (level > 0) { var x0 = L + 34 * s, x1 = L + (34 + 64 * Math.min(1, level * 1.2)) * s; arrow(svg, x0, y - 46, Math.max(x1, x0 + 30), y - 46, PURPLE, 1 + 4 * level, 10); txt(svg, (x0 + Math.max(x1, x0 + 30)) / 2, y - 54, level > 0.5 ? 'strong transcription' : 'weak', { size: fs(10), fill: PURPLE, weight: 600 }); }
      txt(svg, W / 2, 218, 'enzyme output: ' + (level > 0.5 ? 'HIGH' : level > 0 ? 'low' : 'off'), { size: fs(12), fill: level > 0.5 ? GREEN : c.muted, weight: 700 });
      out.innerHTML = (bound ? '<strong>No lactose:</strong> the repressor (R) sits on the operator and blocks RNA polymerase (Pol). The genes are off: no point making enzymes for a sugar that is not there.' : '<strong>Lactose present:</strong> a form of lactose binds the repressor and changes its shape, so it falls off the DNA. ') +
        (!bound ? (cap ? '<strong>No glucose:</strong> the activator CAP, bound to the signal molecule cAMP, helps polymerase bind. Transcription is strong.' : '<strong>Glucose present:</strong> cAMP is low, so CAP does not help, and transcription is weak. The cell prefers glucose.') : '') +
        NOTE + 'lacZ makes β-galactosidase, which splits lactose; lacY makes a carrier that brings lactose in; lacA’s role is minor. The operon is fully on only with lactose and without glucose: a logic gate. Schematic.</span>';
    }
    a1(1); a2(1); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: switch-like responses
     ----------------------------------------------------------------------- */
  FIG['fig-lm7-hill'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var n = 4, x = 1.2;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lm7-hi-n', label: 'Cooperativity (Hill coefficient n)', min: 1, max: 8, step: 0.5, value: n, unit: '', onChange: function (v) { n = v; draw(); } });
    FIG.slider(ctr, { id: 'lm7-hi-x', label: 'Regulator level (in units of K)', min: 0, max: 3, step: 0.02, value: x, unit: '', onChange: function (v) { x = v; draw(); } });
    var out = readout(container);
    function f(v, m) { return Math.pow(v, m) / (1 + Math.pow(v, m)); }
    function draw() {
      setVal(container, 'lm7-hi-n', sg(n, 1)); setVal(container, 'lm7-hi-x', sg(x, 2));
      var c = C(), A = newSVG(svgWrap, container, 270, 'Gene activity against regulator level for different degrees of cooperativity'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 230, x0: 0, x1: 3, y0: 0, y1: 1.05, xl: 'regulator level (÷ K)', yl: 'gene activity', yt: [[0, '0'], [0.5, '½'], [1, 'max']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, function (v) { return f(v, 1); }, { stroke: c.faint, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' });
      fplot(svg, ax, o, function (v) { return f(v, n); }, { stroke: PURPLE, 'stroke-width': 2.6 });
      var lo = Math.pow(1 / 9, 1 / n), hi = Math.pow(9, 1 / n);
      el('rect', { x: ax.X(lo), y: o.T, width: ax.X(Math.min(hi, 3)) - ax.X(lo), height: o.B - o.T, fill: AMBER, 'fill-opacity': 0.12 }, svg);
      el('circle', { cx: ax.X(x), cy: ax.Y(f(x, n)), r: 5, fill: RED }, svg);
      out.innerHTML = 'Activity <strong>' + Math.round(100 * f(x, n)) + '%</strong>. Going from 10% to 90% on needs the regulator to rise <strong>' + sg(Math.pow(81, 1 / n), 2) + '-fold</strong> (amber band); for n = 1 (dashed) it takes 81-fold. ' + (n >= 4 ? 'This is a sharp switch: below K the gene is nearly off, above it nearly fully on.' : 'This is a gradual dial rather than a switch.') +
        NOTE + 'Hill function xⁿ/(Kⁿ + xⁿ). When several regulator molecules must bind together (cooperativity), the response becomes steep, letting cells make clear yes-or-no decisions.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: a genetic toggle switch
     ----------------------------------------------------------------------- */
  FIG['fig-lm7-toggle'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var a = 4, n = 2.5, start = [0.6, 0.4];
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lm7-tg-a', label: 'Promoter strength α', min: 0.5, max: 8, step: 0.1, value: a, unit: '', onChange: function (v) { a = v; draw(); } });
    FIG.slider(ctr, { id: 'lm7-tg-n', label: 'Cooperativity n', min: 1, max: 4, step: 0.1, value: n, unit: '', onChange: function (v) { n = v; draw(); } });
    var act = buttons(container, ['Start: A slightly ahead', 'Start: B slightly ahead', 'Pulse: flood with A', 'Pulse: flood with B'], function (k) { start = [[0.6, 0.4], [0.4, 0.6], [a + 1, 0], [0, a + 1]][k]; draw(); });
    var out = readout(container);
    function g(v) { return a / (1 + Math.pow(v, n)); }
    function draw() {
      setVal(container, 'lm7-tg-a', sg(a, 1)); setVal(container, 'lm7-tg-n', sg(n, 1));
      var c = C(), A = newSVG(svgWrap, container, 300, 'Phase plane of a genetic toggle switch with two mutually repressing genes, showing nullclines and a trajectory'), svg = A.svg, fs = A.fs, W = A.W;
      var M = a + 1.2, side = Math.min(W - 70, 270), o = { L: (W - side) / 2 + 20, R: (W - side) / 2 + 20 + side, T: 14, B: 14 + side - 20, x0: 0, x1: M, y0: 0, y1: M, xl: 'protein A', yl: 'protein B' };
      var ax = plotAxes(svg, c, fs, o);
      fplot(svg, ax, o, function (u) { return g(u); }, { stroke: BLUE, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' });
      var pts = []; for (var i = 0; i <= 200; i++) { var v = M * i / 200; pts.push([g(v), v]); } poly(svg, pts, ax.X, ax.Y, { fill: 'none', stroke: RED, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' });
      var fps = [], prev = null; for (i = 0; i <= 4000; i++) { var u = M * i / 4000, d = g(g(u)) - u; if (prev !== null && (d === 0 || (d > 0) !== (prev > 0))) fps.push(u); prev = d; }
      var stable = 0; fps.forEach(function (u) { var v = g(u), du = -a * n * Math.pow(v, n - 1) / Math.pow(1 + Math.pow(v, n), 2), dv = -a * n * Math.pow(u, n - 1) / Math.pow(1 + Math.pow(u, n), 2), st = du * dv < 1; if (st) stable++; el('circle', { cx: ax.X(u), cy: ax.Y(v), r: 6, fill: st ? c.ink : c.surface, stroke: c.ink, 'stroke-width': 2 }, svg); });
      var u = start[0], v = start[1], tr = [[u, v]];
      for (i = 0; i < 3000; i++) { var nu = u + 0.01 * (g(v) - u), nv = v + 0.01 * (g(u) - v); u = nu; v = nv; if (i % 5 === 0) tr.push([u, v]); }
      poly(svg, tr, ax.X, ax.Y, { fill: 'none', stroke: GREEN, 'stroke-width': 2.4 });
      el('circle', { cx: ax.X(start[0]), cy: ax.Y(Math.min(start[1], M)), r: 4, fill: GREEN }, svg);
      var win = u > v * 1.5 ? 'A high, B low' : v > u * 1.5 ? 'B high, A low' : 'A and B balanced';
      out.innerHTML = 'Two genes each switch the other off. With these settings the circuit has <strong>' + stable + ' stable state' + (stable > 1 ? 's' : '') + '</strong> (filled dots). Starting from the green dot it settles at <strong>' + win + '</strong>. ' + (stable > 1 ? 'A brief pulse can flip it, and it then stays flipped: the circuit remembers.' : 'With weak promoters or no cooperativity it has only one state and no memory.') +
        NOTE + 'Model of the toggle switch built by Gardner, Cantor and Collins (2000): dA/dt = α/(1 + Bⁿ) − A, and likewise for B. Dashed lines are where each protein stops changing; they cross at the steady states.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-lm7'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Gurdon’s frog-cloning experiment showed that specialised cells…', options: ['Lose most of their genes', 'Keep a complete set of genes', 'Have no nucleus', 'Cannot divide'], answer: 1, explanation: 'Cells differ in which genes are on, not which they have.' },
      { question: 'In diauxie, bacteria given glucose and lactose…', options: ['Use both at once', 'Use glucose first, pause, then use lactose', 'Use lactose first', 'Use neither'], answer: 1, explanation: 'Monod, 1942.' },
      { question: 'In the lac operon, without lactose the repressor…', options: ['Is destroyed', 'Binds the operator and blocks transcription', 'Activates the genes', 'Leaves the cell'], answer: 1, explanation: 'Jacob and Monod, 1961.' },
      { question: 'The lac genes are strongly on when…', options: ['Glucose present, lactose absent', 'Lactose present, glucose absent', 'Both absent', 'Both present'], answer: 1, explanation: 'Repressor off and CAP on.' },
      { question: 'A higher Hill coefficient makes a gene’s response…', options: ['More gradual', 'More switch-like', 'Unchanged', 'Negative'], answer: 1, explanation: 'Cooperativity sharpens the response.' },
      { question: 'A toggle switch made of two mutually repressing genes can…', options: ['Oscillate forever', 'Remember which state it was put in', 'Only stay off', 'Copy DNA'], answer: 1, explanation: 'Bistability gives memory.' },
      { question: 'Enhancers are…', options: ['DNA sequences that boost transcription, sometimes from far away', 'Proteins that copy DNA', 'Types of RNA', 'Stop codons'], answer: 0, explanation: 'Found in 1981.' },
      { question: 'RNA interference silences genes using…', options: ['Double-stranded RNA', 'Proteins only', 'Heat', 'Extra DNA'], answer: 0, explanation: 'Fire and Mello, 1998.' },
      { question: 'Yamanaka reprogrammed skin cells into stem cells by…', options: ['Adding four transcription factors', 'Removing the nucleus', 'Heating them', 'Adding glucose'], answer: 0, explanation: 'Induced pluripotent stem cells, 2006.' },
      { question: 'Epigenetic marks…', options: ['Change the DNA sequence', 'Affect gene activity without changing the sequence', 'Are always inherited by children', 'Are proteins on ribosomes'], answer: 1, explanation: 'For example DNA methylation.' }
    ]);
  };
})();
