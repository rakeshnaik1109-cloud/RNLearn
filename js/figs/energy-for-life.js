/* ==========================================================================
   RNLearn — Life’s Machinery | Energy for Life, Part 4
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
  var SER_PART = 4;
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
    { name: 'Air and light', color: '#16a34a' },
    { name: 'The chemistry of energy', color: '#d97706' },
    { name: 'Membranes and motors', color: '#7c3aed' }
  ];
  var EVENTS = [
    { year: '1771', icon: '🌿', era: 0, sec: 7, title: 'Plants restore air', text: 'Joseph Priestley finds that a sprig of mint “restores” air in which a candle has burned out, so that a mouse can live in it.' },
    { year: '1779', icon: '☀️', era: 0, sec: 7, title: 'Only in the light', text: 'Jan Ingenhousz shows that plants purify air only in sunlight, and only through their green parts.' },
    { year: '1929', icon: '⚡', era: 1, sec: 3, title: 'ATP discovered', text: 'Karl Lohmann in Germany, and Cyrus Fiske and Yellapragada Subbarow in the United States, isolate adenosine triphosphate from muscle.' },
    { year: '1937', icon: '🔄', era: 1, sec: 4, title: 'The Krebs cycle', text: 'Hans Krebs and William Arthur Johnson show that the breakdown of food fuel runs in a cycle, through citric acid.' },
    { year: '1941', icon: '💱', era: 1, sec: 3, title: 'An energy currency', text: 'Fritz Lipmann proposes that ATP is the cell’s universal carrier of chemical energy, linking reactions that release energy to those that need it.' },
    { year: '1954', icon: '🍃', era: 1, sec: 7, title: 'The Calvin cycle', text: 'Melvin Calvin, Andrew Benson, James Bassham and colleagues trace radioactive carbon through the cycle that fixes CO₂ into sugar.' },
    { year: '1961', icon: '🔋', era: 2, sec: 5, title: 'Chemiosmosis', text: 'Peter Mitchell proposes that respiration pumps protons across a membrane, and that the flow back drives ATP synthesis. The idea is fiercely resisted at first.' },
    { year: '1994', icon: '⚙️', era: 2, sec: 6, title: 'The motor’s structure', text: 'John Walker’s group reveals the atomic structure of the head of ATP synthase, supporting Paul Boyer’s idea that it works by rotation.' },
    { year: '1997', icon: '🎥', era: 2, sec: 6, title: 'Watching it spin', text: 'Hiroyuki Noji, Kazuhiko Kinosita and colleagues attach a fluorescent filament to the motor and watch it rotate under a microscope.' }
  ];
  FIG['fig-lm4-timeline'] = function (figEl) {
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
     Figure: your daily ATP turnover
     ----------------------------------------------------------------------- */
  FIG['fig-lm4-atp'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var P = 100, M = 70;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lm4-at-p', label: 'Average power use (100 W ≈ resting adult)', min: 60, max: 600, step: 5, value: P, unit: ' W', onChange: function (v) { P = v; draw(); } });
    FIG.slider(ctr, { id: 'lm4-at-m', label: 'Body mass', min: 20, max: 120, step: 1, value: M, unit: ' kg', onChange: function (v) { M = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'lm4-at-p', P + ' W'); setVal(container, 'lm4-at-m', M + ' kg');
      var E = P * 86400, mol = E * 0.85 / 5e4, kg = mol * 0.507, kcal = E / 4184;
      var c = C(), A = newSVG(svgWrap, container, 190, 'Bar chart comparing the mass of ATP recycled in a day with body mass'), svg = A.svg, fs = A.fs, W = A.W;
      var L = W < 560 ? 90 : 150, R = W - 20, mx = Math.max(kg, M) * 1.15;
      function bar(y, v, col, lab) { el('rect', { x: L, y: y, width: (R - L) * v / mx, height: 40, rx: 4, fill: col, 'fill-opacity': 0.8 }, svg); txt(svg, L - 8, y + 25, lab, { anchor: 'end', size: fs(11), fill: c.ink2, weight: 600 }); txt(svg, L + (R - L) * v / mx + 6, y + 25, Math.round(v) + ' kg', { anchor: 'start', size: fs(11), fill: c.ink2 }); }
      bar(30, kg, AMBER, 'ATP per day'); bar(110, M, BLUE, 'your body');
      out.innerHTML = P + ' W for a day is ' + Math.round(E / 1e6 * 10) / 10 + ' MJ, about <strong>' + Math.round(kcal).toLocaleString('en-GB') + ' kcal</strong> of food. Passing most of it through ATP means making and splitting about <strong>' + Math.round(mol) + ' mol</strong>, or <strong>' + Math.round(kg) + ' kg</strong>, of ATP: ' + sg(kg / M, 2) + ' times your body mass, every day.' +
        NOTE + 'Rough estimate taking about 50 kJ released per mole of ATP split in the cell and 85% of energy flowing through ATP. The body holds only a small amount of ATP at any moment, so each molecule is recycled hundreds of times a day.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the ATP yield of one glucose
     ----------------------------------------------------------------------- */
  FIG['fig-lm4-resp'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var ox = true, st = 3;
    var STAGES = [
      ['Glycolysis', 'In the cytoplasm, glucose (6 carbons) is split into two pyruvates (3 carbons each). Net gain: 2 ATP and 2 NADH. No oxygen needed.', 2, 2, AMBER],
      ['Link reaction', 'In the mitochondrion, each pyruvate loses a CO₂ and becomes acetyl-CoA, giving 2 NADH in total.', 0, 2, TEAL],
      ['Krebs cycle', 'Each acetyl group is burned to 2 CO₂ in the citric acid cycle. For one glucose: 2 ATP (as GTP), 6 NADH and 2 FADH₂.', 2, 8, GREEN],
      ['Electron transport and ATP synthase', 'NADH and FADH₂ hand their electrons down a chain of proteins to oxygen, making water. The energy pumps protons, and ATP synthase uses the proton flow to make about 26 more ATP.', 26, 0, PURPLE]
    ];
    var svgWrap = div('', container);
    var act = buttons(container, ['With oxygen', 'Without oxygen'], function (k) { ox = k === 0; act(k); draw(); });
    var act2 = buttons(container, ['1 Glycolysis', '2 Link', '3 Krebs', '4 Electron transport'], function (k) { st = k; act2(k); draw(); });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 250, 'Stacked bar of ATP made at each stage of respiration from one glucose'), svg = A.svg, fs = A.fs, W = A.W;
      var narrow = W < 560, L = narrow ? 16 : 40, R = W - (narrow ? 16 : 40), sc = (R - L) / 32, y = 60, x = L, tot = 0;
      txt(svg, L, 30, 'ATP from one glucose molecule', { anchor: 'start', size: fs(12), fill: c.ink2, weight: 700 });
      for (var k = 0; k <= 32; k += 4) { el('line', { x1: L + k * sc, y1: y + 64, x2: L + k * sc, y2: y + 70, stroke: c.muted }, svg); txt(svg, L + k * sc, y + 84, String(k), { size: fs(9), fill: c.muted }); }
      STAGES.forEach(function (S, i) {
        var a = (!ox && i > 0) ? 0 : S[2]; if (a === 0) return;
        var on = i <= st; el('rect', { x: x, y: y, width: a * sc - 2, height: 60, rx: 4, fill: S[4], 'fill-opacity': on ? 0.85 : 0.15, stroke: i === st ? c.ink : 'none', 'stroke-width': 2 }, svg);
        if (a * sc > 34) txt(svg, x + a * sc / 2, y + 35, a + ' ATP', { size: fs(10), fill: on ? '#fff' : c.muted, weight: 700 });
        x += a * sc; if (on) tot += a;
      });
      if (!ox) { el('rect', { x: L + 2 * sc, y: y, width: 30 * sc, height: 60, rx: 4, fill: 'none', stroke: c.faint, 'stroke-dasharray': '5 5' }, svg); txt(svg, L + 17 * sc, y + 35, 'lost without oxygen', { size: fs(11), fill: c.muted }); }
      var names = ox ? STAGES.map(function (S) { return S[0]; }) : ['Glycolysis', 'Fermentation (to lactate or ethanol)'];
      var yy = y + 120; names.forEach(function (nm, i) { var col = ox ? STAGES[i][4] : (i ? RED : AMBER); el('rect', { x: L + (narrow ? 0 : i * (R - L) / names.length), y: yy + (narrow ? i * 20 : 0) - 10, width: 12, height: 12, fill: col, rx: 2 }, svg); txt(svg, L + (narrow ? 0 : i * (R - L) / names.length) + 18, yy + (narrow ? i * 20 : 0), nm, { anchor: 'start', size: fs(10), fill: c.ink2 }); });
      var S = STAGES[st];
      out.innerHTML = ox ? '<strong>' + S[0] + '.</strong> ' + S[1] + ' Running total: <strong>' + tot + ' ATP</strong> of about 30.' :
        '<strong>Without oxygen</strong>, the electron transport chain has nowhere to dump electrons and stops, and so does the Krebs cycle. Cells keep glycolysis going by <strong>fermentation</strong>, using pyruvate to recycle NADH: muscles make lactate, yeast makes ethanol and CO₂. Yield: only <strong>2 ATP</strong> per glucose, fifteen times less.';
      out.innerHTML += NOTE + 'Modern estimates of the total are about 30 to 32 ATP per glucose; older textbooks give 36 to 38. The exact figure depends on how many protons each ATP costs.</span>';
    }
    act(0); act2(3); draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: the proton battery
     ----------------------------------------------------------------------- */
  FIG['fig-lm4-pmf'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var dpsi = 150, dpH = 0.8, cring = 8;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lm4-pm-v', label: 'Voltage across the membrane', min: 0, max: 220, step: 5, value: dpsi, unit: ' mV', onChange: function (v) { dpsi = v; draw(); } });
    FIG.slider(ctr, { id: 'lm4-pm-p', label: 'pH difference (outside more acidic)', min: 0, max: 2, step: 0.05, value: dpH, unit: '', onChange: function (v) { dpH = v; draw(); } });
    FIG.slider(ctr, { id: 'lm4-pm-c', label: 'Rotor size (c-subunits in the ring)', min: 8, max: 15, step: 1, value: cring, unit: '', onChange: function (v) { cring = v; draw(); } });
    var out = readout(container);
    function draw() {
      setVal(container, 'lm4-pm-v', dpsi + ' mV'); setVal(container, 'lm4-pm-p', sg(dpH, 2)); setVal(container, 'lm4-pm-c', cring);
      var dp = dpsi + 61.5 * dpH, gH = 96.485 * dp / 1000, need = 50 / Math.max(gH, 1e-6), per = cring / 3, ok = per * gH >= 50;
      var c = C(), A = newSVG(svgWrap, container, 270, 'A membrane with protons pumped to one side and an ATP synthase motor letting them flow back'), svg = A.svg, fs = A.fs, W = A.W;
      var narrow = W < 560, mx = narrow ? W - 20 : Math.min(W - 260, 560), mL = 10, my = 130;
      el('rect', { x: mL, y: my - 14, width: mx - mL, height: 28, fill: AMBER, 'fill-opacity': 0.35 }, svg);
      var nH = Math.round(dp / 8), r = rng(9);
      for (var i = 0; i < nH; i++) { var x = mL + 8 + r() * (mx - mL - 16), y = 22 + r() * 80; txt(svg, x, y, 'H⁺', { size: fs(9), fill: RED, weight: 700 }); }
      for (i = 0; i < 6; i++) { x = mL + 8 + r() * (mx - mL - 16); y = 160 + r() * 80; txt(svg, x, y, 'H⁺', { size: fs(9), fill: RED, weight: 400 }); }
      var sx = mL + (mx - mL) * 0.7; el('rect', { x: sx - 22, y: my - 20, width: 44, height: 40, rx: 8, fill: PURPLE, 'fill-opacity': 0.5 }, svg);
      el('line', { x1: sx, y1: my + 20, x2: sx, y2: my + 50, stroke: PURPLE, 'stroke-width': 6 }, svg); el('circle', { cx: sx, cy: my + 72, r: 26, fill: PURPLE, 'fill-opacity': 0.35, stroke: PURPLE, 'stroke-width': 2 }, svg);
      txt(svg, sx, my + 76, 'ATP', { size: fs(10), fill: c.ink, weight: 700 });
      arrow(svg, sx + 40, my - 40, sx + 40, my + 30, RED, 2, 8);
      txt(svg, mL + 6, 16, 'intermembrane space (+, acidic)', { anchor: 'start', size: fs(9), fill: c.muted }); txt(svg, mL + 6, 262, 'matrix (−)', { anchor: 'start', size: fs(9), fill: c.muted });
      var px = narrow ? null : mx + 30;
      if (px) { var bh = 180, by = 40, f = Math.min(dp / 280, 1); el('rect', { x: px, y: by, width: 50, height: bh, rx: 6, fill: 'none', stroke: c.ink2, 'stroke-width': 2 }, svg); el('rect', { x: px + 4, y: by + bh - 4 - (bh - 8) * f, width: 42, height: (bh - 8) * f, rx: 3, fill: GREEN, 'fill-opacity': 0.75 }, svg); txt(svg, px + 25, by - 8, Math.round(dp) + ' mV', { size: fs(11), fill: c.ink2, weight: 700 }); txt(svg, px + 60, by + bh / 2, 'proton-motive', { anchor: 'start', size: fs(10), fill: c.muted }); txt(svg, px + 60, by + bh / 2 + 14, 'force', { anchor: 'start', size: fs(10), fill: c.muted }); }
      out.innerHTML = 'Proton-motive force Δp = Δψ + 61.5 mV × ΔpH = <strong>' + Math.round(dp) + ' mV</strong>, so each proton flowing back releases <strong>' + sg(gH, 1) + ' kJ/mol</strong>. Making ATP in the cell needs about 50 kJ/mol, so at least <strong>' + sg(need, 1) + '</strong> protons per ATP. A rotor of ' + cring + ' subunits passes ' + cring + ' protons per turn and makes 3 ATP: ' + sg(per, 2) + ' per ATP. ' +
        (ok ? '<strong>Enough</strong> to drive synthesis.' : '<strong>Not enough</strong>: the motor would stall or run backwards, splitting ATP to pump protons.') +
        NOTE + 'Typical mitochondria hold about 150 to 180 mV, mostly as voltage. Mammalian ATP synthase has 8 c-subunits; some bacteria and chloroplasts have 10 to 15, suited to weaker gradients. Schematic, not to scale.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: limiting factors in photosynthesis
     ----------------------------------------------------------------------- */
  FIG['fig-lm4-photo'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var I = 600, co2 = 420, T = 25;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'lm4-ph-i', label: 'Light (full sun ≈ 2000)', min: 0, max: 2000, step: 10, value: I, unit: ' µmol/m²/s', onChange: function (v) { I = v; draw(); } });
    FIG.slider(ctr, { id: 'lm4-ph-c', label: 'CO₂ in the air', min: 100, max: 1500, step: 10, value: co2, unit: ' ppm', onChange: function (v) { co2 = v; draw(); } });
    FIG.slider(ctr, { id: 'lm4-ph-t', label: 'Temperature', min: 0, max: 45, step: 1, value: T, unit: ' °C', onChange: function (v) { T = v; draw(); } });
    var out = readout(container);
    function cap(cc, t) { var ft = Math.exp(-Math.pow((t - 27) / 11, 2)); return 45 * (cc - 50) / (cc - 50 + 450) * ft; }
    function rate(i, cc, t) { var a = 0.06 * i, b = cap(cc, t); return Math.max(0, (a + b - Math.sqrt(Math.pow(a + b, 2) - 4 * 0.95 * a * b)) / (2 * 0.95) - 1.5); }
    function draw() {
      setVal(container, 'lm4-ph-i', I); setVal(container, 'lm4-ph-c', co2 + ' ppm'); setVal(container, 'lm4-ph-t', T + ' °C');
      var c = C(), A = newSVG(svgWrap, container, 280, 'Rate of photosynthesis against light intensity at different CO₂ levels'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 50, R: W - 14, T: 14, B: 240, x0: 0, x1: 2000, y0: -3, y1: 40, xl: 'light (µmol photons per m² per s)', yl: 'CO₂ uptake', xt: [[0, '0'], [500, '500'], [1000, '1000'], [1500, '1500'], [2000, '2000']], yt: [[0, '0'], [10, '10'], [20, '20'], [30, '30'], [40, '40']] };
      if (W > 700) { var pw = 640; o.L = (W - pw) / 2 + 50; o.R = o.L + pw - 64; }
      var ax = plotAxes(svg, c, fs, o);
      el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.ink2, 'stroke-width': 0.8 }, svg);
      [[200, c.faint], [1000, c.faint]].forEach(function (q) { if (Math.abs(q[0] - co2) > 30) fplot(svg, ax, o, function (i) { return rate(i, q[0], T); }, { stroke: q[1], 'stroke-width': 1.4, 'stroke-dasharray': '4 4' }); });
      fplot(svg, ax, o, function (i) { return rate(i, co2, T); }, { stroke: GREEN, 'stroke-width': 2.6 });
      var v = rate(I, co2, T), dI = rate(I + 50, co2, T) - v, dC = rate(I, co2 + 50, T) - v;
      el('circle', { cx: ax.X(I), cy: ax.Y(v), r: 5, fill: RED }, svg);
      var lim = I < 20 ? 'Too dark: the leaf respires more CO₂ than it fixes.' : dI > dC * 1.5 ? '<strong>Light is the limiting factor</strong>: more light would help, more CO₂ would barely matter.' : dC > dI * 1.5 ? '<strong>CO₂ (or temperature) is the limiting factor</strong>: the curve has flattened, and only more CO₂ or a better temperature raises it.' : 'Light and CO₂ are both co-limiting.';
      out.innerHTML = 'Net CO₂ uptake: <strong>' + sg(v, 1) + '</strong> µmol per m² per second. ' + lim + ' Dashed curves show 200 and 1000 ppm CO₂.' +
        NOTE + 'Illustrative model of a typical leaf. Blackman (1905) argued that the slowest factor sets the rate. Greenhouses sometimes add CO₂ to raise yields for this reason.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Quiz
     ----------------------------------------------------------------------- */
  FIG['fig-quiz-lm4'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'ATP stands for…', options: ['Amino triphosphate', 'Adenosine triphosphate', 'Active transport protein', 'Acetyl tri-protein'], answer: 1, explanation: 'Splitting off a phosphate releases energy.' },
      { question: 'Roughly how much ATP does a resting adult recycle per day?', options: ['A few grams', 'About their own body mass', 'A tonne', 'None'], answer: 1, explanation: 'Each molecule is reused hundreds of times.' },
      { question: 'Glycolysis takes place in…', options: ['The mitochondrion', 'The cytoplasm', 'The nucleus', 'The chloroplast'], answer: 1, explanation: 'And needs no oxygen.' },
      { question: 'Most ATP from glucose is made by…', options: ['Glycolysis', 'The Krebs cycle directly', 'ATP synthase driven by a proton gradient', 'Fermentation'], answer: 2, explanation: 'About 26 of 30.' },
      { question: 'Without oxygen, one glucose yields about…', options: ['30 ATP', '2 ATP', '0 ATP', '100 ATP'], answer: 1, explanation: 'Fermentation keeps glycolysis running.' },
      { question: 'Mitchell’s chemiosmotic theory says ATP synthesis is driven by…', options: ['Direct chemical transfer', 'A proton gradient across a membrane', 'Light alone', 'Heat'], answer: 1, explanation: 'Nobel Prize in Chemistry, 1978.' },
      { question: 'ATP synthase works like…', options: ['A pump with no moving parts', 'A rotary motor', 'A sponge', 'A filter'], answer: 1, explanation: 'Its rotation was filmed in 1997.' },
      { question: 'In photosynthesis, the oxygen released comes from…', options: ['CO₂', 'Water', 'Glucose', 'Chlorophyll'], answer: 1, explanation: 'Water is split by light-driven reactions.' },
      { question: 'A “limiting factor” is…', options: ['Whatever factor is in shortest supply and sets the rate', 'Always light', 'Always temperature', 'A type of enzyme'], answer: 0, explanation: 'Blackman, 1905.' },
      { question: 'The Calvin cycle…', options: ['Splits water', 'Fixes CO₂ into sugar', 'Makes ATP from glucose', 'Happens in mitochondria'], answer: 1, explanation: 'Using ATP and NADPH from the light reactions.' }
    ]);
  };
})();
