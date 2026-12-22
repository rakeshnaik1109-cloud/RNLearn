/* ==========================================================================
   RNLearn — Life’s Machinery | DNA, Part 5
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
  var SER_PART = 5;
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
    { name: 'A substance in the nucleus', color: '#16a34a' },
    { name: 'DNA is the gene', color: '#d97706' },
    { name: 'Structure and copying', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1869', icon: '🧪', era: 0, sec: 3, title: 'Nuclein', text: 'Friedrich Miescher extracts a phosphorus-rich substance from the nuclei of white blood cells in pus from hospital bandages. He calls it nuclein.' },
    { year: '1928', icon: '🐭', era: 0, sec: 3, title: 'Transformation', text: 'Frederick Griffith finds that harmless pneumococcus bacteria become deadly when mixed with heat-killed deadly ones: something passes between them.' },
    { year: '1944', icon: '🧬', era: 1, sec: 3, title: 'The transforming principle', text: 'Oswald Avery, Colin MacLeod and Maclyn McCarty purify the transforming substance and show it is DNA, not protein.' },
    { year: '1950', icon: '⚖️', era: 1, sec: 5, title: 'Chargaff’s rules', text: 'Erwin Chargaff finds that in DNA the amount of A equals T and G equals C, though the ratio of A+T to G+C varies between species.' },
    { year: '1952', icon: '🦠', era: 1, sec: 4, title: 'Hershey–Chase', text: 'Alfred Hershey and Martha Chase show with radioactive labels that a virus injects its DNA, not its protein, into bacteria.' },
    { year: '1953', icon: '🌀', era: 2, sec: 5, title: 'The double helix', text: 'Using X-ray data from Rosalind Franklin, Raymond Gosling and Maurice Wilkins, James Watson and Francis Crick propose the double helix with paired bases.' },
    { year: '1956', icon: '🔧', era: 2, sec: 7, title: 'DNA polymerase', text: 'Arthur Kornberg’s group isolates the enzyme that copies DNA by adding bases to match a template.' },
    { year: '1958', icon: '⚗️', era: 2, sec: 7, title: 'Semi-conservative copying', text: 'Matthew Meselson and Franklin Stahl use heavy nitrogen to show that each new DNA molecule keeps one old strand and gains one new.' }
  ];
  FIG['fig-lm5-timeline'] = function (figEl) {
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
     Figure: Hershey and Chase
     ----------------------------------------------------------------------- */
  FIG['fig-lm5-hc'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var lab = 0, st = 0;
    var svgWrap = div('', container);
    var act = buttons(container, ['³⁵S labels protein', '³²P labels DNA'], function (k) { lab = k; act(k); draw(); });
    var act2 = buttons(container, ['1 Label', '2 Infect', '3 Blend', '4 Spin'], function (k) { st = k; act2(k); draw(); });
    var out = readout(container);
    function phage(svg, x, y, s, hot, dna, c) {
      var h = 14 * s, pts = []; for (var k = 0; k < 6; k++) { var a = Math.PI / 3 * k + Math.PI / 6; pts.push((x + h * Math.cos(a)) + ',' + (y - 22 * s + h * Math.sin(a))); }
      el('polygon', { points: pts.join(' '), fill: hot && !lab ? RED : c.surface, 'fill-opacity': hot && !lab ? 0.75 : 1, stroke: c.ink2, 'stroke-width': 1.4 }, svg);
      if (dna) el('path', { d: 'M' + (x - 6 * s) + ' ' + (y - 26 * s) + ' q 6 -8 12 0 t -6 8', fill: 'none', stroke: lab ? RED : c.ink2, 'stroke-width': 2.2 }, svg);
      el('line', { x1: x, y1: y - 8 * s, x2: x, y2: y + 6 * s, stroke: hot && !lab ? RED : c.ink2, 'stroke-width': 3 }, svg);
      el('line', { x1: x - 7 * s, y1: y + 10 * s, x2: x, y2: y + 6 * s, stroke: c.ink2 }, svg); el('line', { x1: x + 7 * s, y1: y + 10 * s, x2: x, y2: y + 6 * s, stroke: c.ink2 }, svg);
    }
    function bact(svg, x, y, inj, c) { el('rect', { x: x - 40, y: y - 16, width: 80, height: 32, rx: 16, fill: GREEN, 'fill-opacity': 0.25, stroke: GREEN, 'stroke-width': 1.6 }, svg); if (inj) el('path', { d: 'M' + (x - 18) + ' ' + y + ' q 9 -10 18 0 t 18 0', fill: 'none', stroke: lab ? RED : c.ink2, 'stroke-width': 2.4 }, svg); }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 270, 'Bacteriophages infecting bacteria, then blended off and spun in a centrifuge, showing where the radioactive label ends up'), svg = A.svg, fs = A.fs, W = A.W;
      var cx = W / 2;
      if (st === 0) { [[-90, 0], [0, 0], [90, 0]].forEach(function (q) { phage(svg, cx + q[0], 150, 1.6, true, true, c); }); txt(svg, cx, 225, 'phages grown with radioactive ' + (lab ? 'phosphorus:' : 'sulphur:'), { size: fs(11), fill: c.ink2 }); txt(svg, cx, 243, lab ? 'only their DNA is labelled' : 'only their protein coats are labelled', { size: fs(11), fill: c.ink2 }); }
      if (st === 1 || st === 2) {
        bact(svg, cx - 70, 170, true, c); bact(svg, cx + 70, 170, true, c);
        [[-90, 0], [-55, 0], [55, 0], [90, 0]].forEach(function (q) { var x = cx + q[0], y = st === 1 ? 140 : 70 + Math.abs(q[0]) * 0.2; phage(svg, x, y, 1, true, false, c); });
        txt(svg, cx, 240, st === 1 ? 'phages attach and inject into the bacteria' : 'a kitchen blender shears the empty coats off the bacteria', { size: fs(11), fill: c.ink2 });
      }
      if (st === 3) {
        var tx = W < 560 ? 80 : cx - 40, tw = 80, top = 20, bot = 250;
        el('path', { d: 'M' + tx + ' ' + top + ' L' + tx + ' ' + (bot - 30) + ' Q' + (tx + tw / 2) + ' ' + (bot + 10) + ' ' + (tx + tw) + ' ' + (bot - 30) + ' L' + (tx + tw) + ' ' + top, fill: c.surface, stroke: c.ink2, 'stroke-width': 2 }, svg);
        var sup = lab ? 0.3 : 0.8;
        el('rect', { x: tx + 3, y: top + 30, width: tw - 6, height: 160, fill: RED, 'fill-opacity': 0.08 + 0.6 * sup }, svg);
        el('ellipse', { cx: tx + tw / 2, cy: bot - 20, rx: tw / 2 - 8, ry: 14, fill: RED, 'fill-opacity': 0.08 + 0.6 * (1 - sup), stroke: GREEN, 'stroke-width': 2 }, svg);
        txt(svg, tx + tw + 14, top + 110, (W < 560 ? 'liquid ' : 'liquid: empty phage coats  ') + Math.round(100 * sup) + '%', { anchor: 'start', size: fs(11), fill: c.ink2 });
        txt(svg, tx + tw + 14, bot - 16, (W < 560 ? 'pellet ' : 'pellet: bacteria  ') + Math.round(100 * (1 - sup)) + '%', { anchor: 'start', size: fs(11), fill: c.ink2 });
        txt(svg, tx - 8, top + 110, W < 560 ? 'label' : 'radioactivity', { anchor: 'end', size: fs(10), fill: RED });
      }
      var MSG = ['Phages are just protein and DNA. Protein contains sulphur but no phosphorus; DNA contains phosphorus but no sulphur, so each can be labelled separately.', 'A phage attaches to a bacterium and injects something. A few minutes later the bacterium is making new phages.', 'Spinning in a blender shakes the phage coats off the bacteria without stopping the infection.', lab ? '<strong>Most ³²P stays with the bacteria</strong>, and some is passed on to the next generation of phages. The DNA went in.' : '<strong>Most ³⁵S stays in the liquid</strong> with the empty coats, and almost none reaches new phages. The protein stayed outside.'];
      out.innerHTML = '<strong>Step ' + (st + 1) + '.</strong> ' + MSG[st] + (st === 3 ? ' Conclusion: the genetic material of the phage is DNA.' : '') +
        NOTE + 'Hershey and Chase (1952). Percentages are approximate; in their experiments roughly 80% of sulphur and about 20 to 35% of phosphorus came off in the blender. Schematic, not to scale.</span>';
    }
    act(0); act2(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: base pairing and Chargaff's rules
     ----------------------------------------------------------------------- */
  FIG['fig-lm5-pair'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var gc = 0.5, seed = 1, N = 20, COMP = { A: 'T', T: 'A', G: 'C', C: 'G' }, COL = { A: RED, T: AMBER, G: BLUE, C: GREEN };
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lm5-pa-g', label: 'G + C content', min: 0, max: 1, step: 0.05, value: gc, unit: '', onChange: function (v) { gc = v; draw(); } });
    var act = buttons(container, ['New random strand'], function () { seed++; draw(); });
    var out = readout(container);
    function draw() {
      setVal(container, 'lm5-pa-g', Math.round(gc * 100) + '%');
      N = (svgWrap.clientWidth || 700) < 560 ? 12 : 20; var r = rng(seed * 97 + 3), s = '';
      for (var i = 0; i < N; i++) s += r() < gc ? (r() < 0.5 ? 'G' : 'C') : (r() < 0.5 ? 'A' : 'T');
      var t = s.split('').map(function (b) { return COMP[b]; }).join('');
      var c = C(), A = newSVG(svgWrap, container, 210, 'A strand of DNA bases paired with its complementary strand'), svg = A.svg, fs = A.fs, W = A.W;
      var L = 40, cw = (W - L - 14) / N, y1 = 70, y2 = 150;
      el('line', { x1: L, y1: y1 - 22, x2: L + N * cw, y2: y1 - 22, stroke: c.ink2, 'stroke-width': 3 }, svg);
      el('line', { x1: L, y1: y2 + 22, x2: L + N * cw, y2: y2 + 22, stroke: c.ink2, 'stroke-width': 3 }, svg);
      txt(svg, L - 8, y1 + 5, '5′', { anchor: 'end', size: fs(10), fill: c.muted }); txt(svg, L - 8, y2 + 5, '3′', { anchor: 'end', size: fs(10), fill: c.muted });
      for (i = 0; i < N; i++) {
        var x = L + (i + 0.5) * cw, b = s[i], n = (b === 'G' || b === 'C') ? 3 : 2;
        for (var k = 0; k < n; k++) { var dx = (k - (n - 1) / 2) * Math.min(4, cw * 0.18); el('line', { x1: x + dx, y1: y1 + 14, x2: x + dx, y2: y2 - 14, stroke: c.faint, 'stroke-width': 1.2, 'stroke-dasharray': '3 2' }, svg); }
        el('rect', { x: x - cw * 0.42, y: y1 - 22, width: cw * 0.84, height: 34, rx: 4, fill: COL[b], 'fill-opacity': 0.85 }, svg); txt(svg, x, y1 + 1, b, { size: fs(cw > 24 ? 13 : 10), fill: '#fff', weight: 700 });
        el('rect', { x: x - cw * 0.42, y: y2 - 12, width: cw * 0.84, height: 34, rx: 4, fill: COL[t[i]], 'fill-opacity': 0.85 }, svg); txt(svg, x, y2 + 11, t[i], { size: fs(cw > 24 ? 13 : 10), fill: '#fff', weight: 700 });
      }
      var both = s + t, cnt = { A: 0, T: 0, G: 0, C: 0 }; both.split('').forEach(function (b) { cnt[b]++; });
      var g = cnt.G + cnt.C, Tm = 2 * (2 * N - g) / 2 + 4 * g / 2;
      txt(svg, W / 2, 200, 'A ' + cnt.A + '   T ' + cnt.T + '   G ' + cnt.G + '   C ' + cnt.C + '   (both strands)', { size: fs(11), fill: c.ink2, weight: 600 });
      out.innerHTML = 'The bottom strand is fixed by the top one: A pairs with T (two hydrogen bonds), G with C (three). Across the double strand, A = T and G = C exactly: <strong>Chargaff’s rule</strong>. G + C here: <strong>' + Math.round(100 * g / (2 * N)) + '%</strong>. Estimated melting temperature of this ' + N + '-pair stretch: <strong>' + Math.round(Tm) + ' °C</strong>.' +
        NOTE + 'The two strands run in opposite directions (5′ to 3′ and 3′ to 5′). More G–C pairs hold the strands together more tightly. Melting temperature uses the simple Wallace rule for short DNA, 2 °C per A–T and 4 °C per G–C pair. Random synthetic sequence.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the helix and the length of a genome
     ----------------------------------------------------------------------- */
  FIG['fig-lm5-helix'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var G = [[5386, 'Virus φX174'], [4.64e6, 'E. coli bacterium'], [1.2e7, 'Baker’s yeast'], [1.35e8, 'Fruit fly'], [3.1e9, 'Human (one set)'], [6.2e9, 'Human cell (two sets)'], [1.5e11, 'Marbled lungfish']], gi = 5, rot = 0;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lm5-hx-r', label: 'Turn the helix', min: 0, max: 360, step: 5, value: rot, unit: '°', onChange: function (v) { rot = v; draw(); } });
    var act = buttons(container, G.map(function (q) { return q[1]; }), function (k) { gi = k; act(k); draw(); });
    var out = readout(container);
    function fl(m) { return m >= 1 ? sg(m, m < 10 ? 2 : 0) + ' m' : m >= 1e-3 ? sg(m * 1e3, 2) + ' mm' : sg(m * 1e6, 2) + ' µm'; }
    function draw() {
      setVal(container, 'lm5-hx-r', rot + '°');
      var c = C(), A = newSVG(svgWrap, container, 200, 'A side view of the DNA double helix with its major and minor grooves'), svg = A.svg, fs = A.fs, W = A.W;
      var L = 20, R = W - 20, nb = W < 560 ? 21 : 32, step = (R - L) / nb, amp = 46, cy = 90, ph = rot * Math.PI / 180, off = 0.38 * 2 * Math.PI;
      function y(k, o) { return cy + amp * Math.sin(2 * Math.PI * k / 10.5 + ph + o); }
      function z(k, o) { return Math.cos(2 * Math.PI * k / 10.5 + ph + o); }
      for (var k = 0; k <= nb; k++) { var x = L + k * step, za = z(k, 0) + z(k, off); el('line', { x1: x, y1: y(k, 0), x2: x, y2: y(k, off), stroke: k % 2 ? BLUE : RED, 'stroke-width': 2.4, opacity: 0.35 + 0.3 * (za + 2) / 4 }, svg); }
      [[0, c.ink2], [off, PURPLE]].forEach(function (q) {
        for (var k = 0; k < nb * 4; k++) { var a = k / 4, b = (k + 1) / 4, front = z(a, q[0]) > 0; el('line', { x1: L + a * step, y1: y(a, q[0]), x2: L + b * step, y2: y(b, q[0]), stroke: q[1], 'stroke-width': front ? 5 : 2.5, opacity: front ? 1 : 0.4, 'stroke-linecap': 'round' }, svg); }
      });
      var x0 = L + 2 * step, x1 = x0 + 10.5 * step; el('line', { x1: x0, y1: 170, x2: x1, y2: 170, stroke: c.ink2 }, svg); el('line', { x1: x0, y1: 165, x2: x0, y2: 175, stroke: c.ink2 }, svg); el('line', { x1: x1, y1: 165, x2: x1, y2: 175, stroke: c.ink2 }, svg);
      txt(svg, (x0 + x1) / 2, 190, 'one turn: 10.5 base pairs, 3.4 nm', { size: fs(10), fill: c.muted });
      var bp = G[gi][0], len = bp * 0.34e-9;
      out.innerHTML = '<strong>' + G[gi][1] + ':</strong> ' + (bp < 1e6 ? Math.round(bp).toLocaleString('en-GB') : bp < 1e9 ? (Math.round(bp / 1e5) / 10).toLocaleString('en-GB') + ' million' : (Math.round(bp / 1e8) / 10).toLocaleString('en-GB') + ' billion') + ' base pairs. Stretched out, that DNA would be <strong>' + fl(len) + '</strong> long, ' + (gi === 1 ? 'about 800 times the length of the cell that holds it.' : gi === 5 ? 'packed into a nucleus about 6 µm across. Laid end to end, the DNA of all your cells would reach the Sun and back many times.' : 'packed into a space thousands to millions of times smaller.') +
        NOTE + 'Each base pair adds 0.34 nm. The helix is about 2 nm wide. The two strands are not evenly spaced, leaving a wide major groove and a narrow minor groove where proteins read the bases. Genome sizes are approximate.</span>';
    }
    act(5); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: Meselson and Stahl
     ----------------------------------------------------------------------- */
  FIG['fig-lm5-ms'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mode = 0, gen = 1;
    var svgWrap = div('', container);
    var act = buttons(container, ['Semi-conservative', 'Conservative', 'Dispersive'], function (k) { mode = k; act(k); draw(); });
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lm5-ms-g', label: 'Generations in light nitrogen (¹⁴N)', min: 0, max: 4, step: 1, value: gen, unit: '', onChange: function (v) { gen = v; draw(); } });
    var out = readout(container);
    function bands(m, g) {
      var p = Math.pow(0.5, g);
      if (g === 0) return [[1, 1]];
      if (m === 0) return g === 1 ? [[0.5, 1]] : [[0.5, 2 * p], [0, 1 - 2 * p]];
      if (m === 1) return [[1, p], [0, 1 - p]];
      return [[p, 1]];
    }
    function draw() {
      setVal(container, 'lm5-ms-g', gen);
      var c = C(), A = newSVG(svgWrap, container, 250, 'Centrifuge tubes showing DNA bands at heavy, hybrid and light densities over generations'), svg = A.svg, fs = A.fs, W = A.W;
      var narrow = W < 560, n = 5, tw = narrow ? 44 : 60, gap = (W - 80 - n * tw) / (n - 1), top = 30, bot = 220;
      function Yd(h) { return bot - 40 - h * 110; }
      [[1, 'heavy ¹⁵N/¹⁵N'], [0.5, 'hybrid'], [0, 'light ¹⁴N/¹⁴N']].forEach(function (q) { el('line', { x1: 64, y1: Yd(q[0]), x2: W - 10, y2: Yd(q[0]), stroke: c.faint, 'stroke-dasharray': '3 5' }, svg); txt(svg, 60, Yd(q[0]) + 4, narrow ? q[1].split(' ')[0] : q[1], { anchor: 'end', size: fs(9), fill: c.muted }); });
      for (var g = 0; g < n; g++) {
        var x = 72 + g * (tw + gap), on = g <= gen;
        el('rect', { x: x, y: top, width: tw, height: bot - top, rx: tw / 2, fill: c.surface, stroke: g === gen ? c.ink : c.border, 'stroke-width': g === gen ? 2.2 : 1.2, opacity: on ? 1 : 0.4 }, svg);
        if (on) bands(mode, g).forEach(function (b) { el('rect', { x: x + 4, y: Yd(b[0]) - 4, width: tw - 8, height: 8, rx: 3, fill: PURPLE, 'fill-opacity': 0.25 + 0.75 * b[1] }, svg); });
        txt(svg, x + tw / 2, bot + 18, 'gen ' + g, { size: fs(10), fill: c.ink2 });
      }
      var B = bands(mode, gen), desc = B.map(function (b) { return Math.round(100 * b[1]) + '% ' + (b[0] === 1 ? 'heavy' : b[0] === 0 ? 'light' : b[0] === 0.5 ? 'hybrid' : 'intermediate (' + Math.round(100 * b[0]) + '% heavy)'); }).join(', ');
      out.innerHTML = 'Generation ' + gen + ' predicted by the <strong>' + ['semi-conservative', 'conservative', 'dispersive'][mode] + '</strong> model: ' + desc + '. ' +
        (mode === 0 ? 'This matches what Meselson and Stahl saw: one hybrid band after one generation, then hybrid and light bands.' : mode === 1 ? 'Ruled out: after one generation they saw no heavy band, only a single hybrid band.' : 'Ruled out: after two generations they saw two distinct bands, not one band creeping lighter.') +
        NOTE + 'Bacteria were grown for many generations on heavy nitrogen (¹⁵N), then moved to normal ¹⁴N. DNA was spun in a caesium chloride solution that forms a density gradient, so each DNA settles at its own density.</span>';
    }
    act(0); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-lm5'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Who first isolated DNA, calling it nuclein?', options: ['Watson', 'Miescher', 'Mendel', 'Avery'], answer: 1, explanation: 'In 1869, from white blood cells.' },
      { question: 'Avery, MacLeod and McCarty showed that the transforming principle is…', options: ['Protein', 'DNA', 'RNA', 'Sugar'], answer: 1, explanation: '1944.' },
      { question: 'In Hershey and Chase’s experiment, radioactive phosphorus labelled…', options: ['The protein coat', 'The DNA', 'The bacteria', 'Nothing'], answer: 1, explanation: 'DNA contains phosphorus; protein does not.' },
      { question: 'In DNA, adenine pairs with…', options: ['Guanine', 'Cytosine', 'Thymine', 'Uracil'], answer: 2, explanation: 'G pairs with C.' },
      { question: 'Chargaff’s rule states…', options: ['A = G', 'A = T and G = C', 'All four bases are equal', 'A + T = 50%'], answer: 1, explanation: 'Explained by base pairing.' },
      { question: 'Whose X-ray photograph was key evidence for the helix?', options: ['Rosalind Franklin and Raymond Gosling', 'Linus Pauling', 'Gregor Mendel', 'Barbara McClintock'], answer: 0, explanation: 'Photo 51.' },
      { question: 'The two strands of DNA run…', options: ['In the same direction', 'In opposite directions', 'At right angles', 'Randomly'], answer: 1, explanation: 'They are antiparallel.' },
      { question: 'Meselson and Stahl showed that DNA copying is…', options: ['Conservative', 'Semi-conservative', 'Dispersive', 'Random'], answer: 1, explanation: 'Each new molecule keeps one old strand.' },
      { question: 'About how long is the DNA in one human cell, stretched out?', options: ['2 mm', '2 cm', '2 m', '2 km'], answer: 2, explanation: '6.2 billion base pairs × 0.34 nm.' },
      { question: 'DNA with more G–C pairs…', options: ['Melts at a lower temperature', 'Melts at a higher temperature', 'Cannot form a helix', 'Has no hydrogen bonds'], answer: 1, explanation: 'G–C has three hydrogen bonds.' }
    ]);
  };
})();
