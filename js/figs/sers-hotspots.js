/* ==========================================================================
   RNLearn — Maxwell on a Grid | SERS Hotspots, Part 13
   ========================================================================== */
(function () {
  'use strict';

  var SER_PART = 13;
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
    if (o.italic) t.setAttribute('font-style', 'italic');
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
    var last = window.innerWidth;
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
      raised: FIG.getCSSVar('--surface-raised', '#f4f2ed')
    };
  }
  var READ_CSS = 'margin-top:0.6rem;padding:0.7rem 0.9rem;border:1px solid var(--border);border-radius:var(--radius-sm);background:var(--surface-raised);font-family:var(--font-sans);font-size:0.9rem;line-height:1.5;color:var(--ink-secondary);';
  var NOTE = '<br><span style="font-size:0.86rem;color:var(--ink-muted);">';
  var ROW_CSS = 'display:flex;gap:0.4rem;flex-wrap:wrap;align-items:center;margin-bottom:0.6rem;';
  var RED = '#dc2626', BLUE = '#2563eb', GREEN = '#16a34a', AMBER = '#d97706', TEAL = '#0e7490', PURPLE = '#7c3aed', GREY = '#6b7280';

  function setVal(container, id, text) { var i = container.querySelector('#' + id); if (i) i.parentNode.querySelector('.fig-control-value').textContent = text; }
  function buttons(container, names, onPick) {
    var row = div('', container); row.style.cssText = ROW_CSS;
    var bs = names.map(function (q, i) { var b = btn(q, row); b.addEventListener('click', function () { onPick(i); }); return b; });
    return function (k) { bs.forEach(function (b, i) { b.classList.toggle('active', i === k); b.setAttribute('aria-pressed', i === k ? 'true' : 'false'); }); };
  }
  function readout(container) { var o = div('', container); o.style.cssText = READ_CSS; o.setAttribute('aria-live', 'polite'); return o; }
  function fmt(v, d) { return Number(v).toFixed(d === undefined ? 2 : d).replace('-', '−'); }
  function sig(v, d) { return String(Number(Number(v).toPrecision(d || 3))).replace('-', '−'); }
  function sciFmt(v, d) {
    if (!isFinite(v)) return '∞';
    if (Math.abs(v) < 1e5) return fmt(v, d === undefined ? 2 : d);
    var e = Math.floor(Math.log10(Math.abs(v))), m = v / Math.pow(10, e);
    var supd = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
    return m.toFixed(1) + ' × 10' + String(e).split('').map(function (ch) { return supd[ch] || ch; }).join('');
  }
  function dB(r) { return r < 1e-15 ? 'below −300 dB' : fmt(20 * Math.log10(r), 1) + ' dB'; }
  function niceTicks(a, b, n) {
    var span = b - a, step = Math.pow(10, Math.floor(Math.log10(span / (n || 5)))), err = span / (n || 5) / step;
    step *= err >= 7.5 ? 10 : err >= 3.5 ? 5 : err >= 1.5 ? 2 : 1;
    var t = [], v = Math.ceil(a / step - 1e-9) * step;
    for (; v <= b + 1e-9 * span; v += step) { var vv = Math.abs(v) < step * 1e-6 ? 0 : v; t.push([vv, String(Number(vv.toPrecision(6))).replace('-', '−')]); }
    return t;
  }
  function axes(svg, c, fs, o) {
    // o: L,R,T,B, x0,x1,y0,y1, xt:[[v,label]], yt:[[v,label]], xl, yl, logX
    function X(v) { return o.logX ? o.L + (Math.log10(v) - Math.log10(o.x0)) / (Math.log10(o.x1) - Math.log10(o.x0)) * (o.R - o.L) : o.L + (v - o.x0) / (o.x1 - o.x0) * (o.R - o.L); }
    function Y(v) { return o.logY ? o.B - (Math.log10(v) - Math.log10(o.y0)) / (Math.log10(o.y1) - Math.log10(o.y0)) * (o.B - o.T) : o.B - (v - o.y0) / (o.y1 - o.y0) * (o.B - o.T); }
    var xt = o.xt || niceTicks(o.x0, o.x1, 6), yt = o.yt || niceTicks(o.y0, o.y1, 5);
    yt.forEach(function (t) {
      el('line', { x1: o.L, y1: Y(t[0]), x2: o.R, y2: Y(t[0]), stroke: c.border, 'stroke-dasharray': '3 3' }, svg);
      txt(svg, o.L - 6, Y(t[0]) + 4, t[1], { anchor: 'end', size: fs(9.5), fill: c.muted });
    });
    xt.forEach(function (t) {
      el('line', { x1: X(t[0]), y1: o.B, x2: X(t[0]), y2: o.B + 4, stroke: c.muted }, svg);
      txt(svg, X(t[0]), o.B + 15, t[1], { size: fs(9.5), fill: c.muted });
    });
    el('line', { x1: o.L, y1: o.B, x2: o.R, y2: o.B, stroke: c.muted }, svg);
    el('line', { x1: o.L, y1: o.T, x2: o.L, y2: o.B, stroke: c.muted }, svg);
    if (o.xl) txt(svg, (o.L + o.R) / 2, o.B + 32, o.xl, { size: fs(10), fill: c.ink2 });
    if (o.yl) {
      var yx = Math.max(11, o.L - 40);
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
  function clipG(svg, x, y, w, h) {
    var cid = 'fc' + Math.round(Math.random() * 1e9);
    el('rect', { x: x, y: y, width: w, height: h }, el('clipPath', { id: cid }, el('defs', {}, svg)));
    return el('g', { 'clip-path': 'url(#' + cid + ')' }, svg);
  }
  function legend(svg, items, x, y, fs, c) {
    items.forEach(function (it, k) {
      var yy = y + k * fs(15);
      el('line', { x1: x, y1: yy - 4, x2: x + 18, y2: yy - 4, stroke: it[1], 'stroke-width': 2.5, 'stroke-dasharray': it[2] || '' }, svg);
      txt(svg, x + 24, yy, it[0], { anchor: 'start', size: fs(10), fill: c.ink2 });
    });
  }
  function debounce(fn, ms) { var t = null; return function () { if (t) clearTimeout(t); t = setTimeout(fn, ms || 80); }; }

  /* -----------------------------------------------------------------------
     A 1D FDTD engine (Ez, Hy, normalised so H means eta0*H).
     o: { N, S, eps(i), le(i) E loss per half step, lh(i) H loss, left, right:
          'pec' | 'pmc' | 'copy' | 'mur', src, kind: 'soft' | 'hard', wave(n) }
     ----------------------------------------------------------------------- */
  function Sim1D(o) {
    var N = o.N, S = o.S, i;
    var ez = new Float64Array(N), hy = new Float64Array(N - 1);
    var ca = new Float64Array(N), cb = new Float64Array(N), da = new Float64Array(N - 1), db = new Float64Array(N - 1);
    for (i = 0; i < N; i++) {
      var le = o.le ? o.le(i) : 0, ep = o.eps ? o.eps(i) : 1;
      ca[i] = (1 - le) / (1 + le); cb[i] = S / ep / (1 + le);
    }
    for (i = 0; i < N - 1; i++) {
      var lh = o.lh ? o.lh(i + 0.5) : 0;
      da[i] = (1 - lh) / (1 + lh); db[i] = S / (1 + lh);
    }
    var kmur = (S - 1) / (S + 1), sim = { N: N, S: S, ez: ez, hy: hy, n: 0, blown: false };
    sim.step = function () {
      var n = sim.n, l0 = ez[0], l1 = ez[1], r0 = ez[N - 1], r1 = ez[N - 2], k;
      for (k = 0; k < N - 1; k++) hy[k] = da[k] * hy[k] + db[k] * (ez[k + 1] - ez[k]);
      for (k = 1; k < N - 1; k++) ez[k] = ca[k] * ez[k] + cb[k] * (hy[k] - hy[k - 1]);
      if (o.left === 'pmc') ez[0] = ca[0] * ez[0] + cb[0] * hy[0];
      else if (o.left === 'copy') ez[0] = l1;
      else if (o.left === 'mur') ez[0] = l1 + kmur * (ez[1] - l0);
      if (o.right === 'pmc') ez[N - 1] = ca[N - 1] * ez[N - 1] - cb[N - 1] * hy[N - 2];
      else if (o.right === 'copy') ez[N - 1] = r1;
      else if (o.right === 'mur') ez[N - 1] = r1 + kmur * (ez[N - 2] - r0);
      if (o.wave) {
        var g = o.wave(n);
        if (o.kind === 'hard') ez[o.src] = g; else ez[o.src] += g;
      }
      sim.n = n + 1;
      if (!(Math.abs(ez[N >> 1]) < 1e150)) sim.blown = true;
    };
    sim.run = function (steps, probe, rec) {
      for (var s = 0; s < steps; s++) { sim.step(); if (rec) rec[s] = ez[probe]; }
      return rec;
    };
    sim.maxAbs = function () { var m = 0; for (var k = 0; k < N; k++) { var a = Math.abs(ez[k]); if (a > m || a !== a) m = a !== a ? Infinity : a; } return m; };
    return sim;
  }
  function gauss(width, delay) { return function (n) { var t = (n - delay) / width; return Math.exp(-t * t); }; }
  function graded(nCells, N, lmax, m) {
    // loss profile for a PML of nCells at both ends of an N-point grid (positions in cells)
    return function (x) {
      var d = Math.max((nCells - x) / nCells, (x - (N - 1 - nCells)) / nCells, 0);
      return nCells > 0 ? lmax * Math.pow(Math.min(d, 1), m) : 0;
    };
  }

  /* -----------------------------------------------------------------------
     A live view of a 1D simulation on a canvas, with Play, Step and Restart.
     cfg: { make(): sim, regions(): [{a, b, color, label}], perFrame, showH, yMax, height,
            label, onFrame(sim) }
     ----------------------------------------------------------------------- */
  function LiveView(figEl, parent, cfg) {
    var wrap = div('', parent), canvasBox = div('', wrap), ctrl = div('', wrap);
    ctrl.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    var bPlay = btn('Pause', ctrl), bStep = btn('Step', ctrl), bRe = btn('Restart', ctrl);
    var info = document.createElement('span');
    info.style.cssText = 'font-family:var(--font-mono);font-size:0.8rem;color:var(--ink-muted);margin-left:0.4rem;';
    ctrl.appendChild(info);
    var sim = null, playing = true, cv = null, W = 0, H = cfg.height || 220;
    function build() {
      canvasBox.innerHTML = '';
      W = Math.max(300, Math.round(canvasBox.clientWidth || parent.clientWidth || 680));
      cv = FIG.createCanvas(canvasBox, W, H);
      cv.canvas.setAttribute('role', 'img');
      cv.canvas.setAttribute('aria-label', cfg.label || 'Animation of an electromagnetic wave on a one-dimensional grid');
      draw();
    }
    function restart() { sim = cfg.make(); draw(); }
    function draw() {
      if (!cv || !sim) return;
      var ctx = cv.ctx, c = C(), N = sim.N, L = 8, R = W - 8, T = 18, B = H - 22, mid = (T + B) / 2, ym = cfg.yMax || 1.1;
      ctx.clearRect(0, 0, W, H);
      var X = function (i) { return L + (R - L) * i / (N - 1); };
      var Y = function (v) { var y = mid - (B - T) / 2 * v / ym; return Math.max(T - 6, Math.min(B + 6, y)); };
      (cfg.regions ? cfg.regions() : []).forEach(function (r) {
        ctx.fillStyle = r.color; ctx.globalAlpha = 0.16;
        ctx.fillRect(X(r.a), T, X(r.b) - X(r.a), B - T);
        ctx.globalAlpha = 1;
        if (r.label) { ctx.fillStyle = c.muted; ctx.font = '11px ' + FIG.getCSSVar('--font-sans', 'sans-serif'); ctx.textAlign = 'center'; ctx.fillText(r.label, (X(r.a) + X(r.b)) / 2, T - 5); }
      });
      ctx.strokeStyle = c.border; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(L, mid); ctx.lineTo(R, mid); ctx.stroke();
      function line(arr, off, col, w) {
        ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath();
        for (var k = 0; k < arr.length; k++) { var x = X(k + off), y = Y(arr[k]); if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
        ctx.stroke();
      }
      if (cfg.showH && cfg.showH()) line(sim.hy, 0.5, BLUE, 1.5);
      line(sim.ez, 0, RED, 2);
      ctx.fillStyle = c.muted; ctx.font = '11px ' + FIG.getCSSVar('--font-mono', 'monospace'); ctx.textAlign = 'left';
      ctx.fillText(cfg.showH && cfg.showH() ? 'Ez (red), η₀Hy (blue)' : 'Ez', L, H - 6);
      ctx.textAlign = 'right';
      ctx.fillText('step ' + sim.n, R, H - 6);
      if (cfg.onFrame) info.textContent = cfg.onFrame(sim) || '';
    }
    function advance(k) {
      for (var s = 0; s < k; s++) { sim.step(); if (cfg.stopAt && sim.n >= cfg.stopAt) { playing = false; bPlay.textContent = 'Play'; break; } }
      draw();
    }
    bPlay.addEventListener('click', function () { playing = !playing; bPlay.textContent = playing ? 'Pause' : 'Play'; });
    bStep.addEventListener('click', function () { playing = false; bPlay.textContent = 'Play'; advance(cfg.stepSize || 1); });
    bRe.addEventListener('click', function () { restart(); playing = true; bPlay.textContent = 'Pause'; });
    var lastT = 0;
    FIG.animate(figEl, function (t) {
      if (!sim) return;
      if (!playing) return;
      if (t - lastT < 30) return;
      lastT = t;
      advance(cfg.perFrame || 2);
    });
    sim = cfg.make();
    build();
    onResize(build);
    onTheme(draw);
    return { restart: restart, draw: draw, sim: function () { return sim; } };
  }

  /* -----------------------------------------------------------------------
     The map of the series (every part)
     ----------------------------------------------------------------------- */
  var SER_PARTS = [
    ['From Maxwell’s Equations to the Yee Cell', 'Why simulate light, finite differences, the staggered Yee grid and the leapfrog in time.'],
    ['FDTD in One Dimension', 'Your first simulation in Python: sources, walls, dielectrics, losses and a whole spectrum from one run.'],
    ['Stability and Numerical Dispersion', 'The Courant limit, von Neumann analysis, numerical phase velocity and how fine a grid must be.'],
    ['Absorbing Boundaries', 'Letting waves leave the grid: Mur’s boundary condition and the perfectly matched layer.'],
    ['Sources and Measurements', 'Pulses and continuous waves, the total-field/scattered-field source and spectra from one run.'],
    ['FDTD in Two Dimensions', 'TE and TM waves, the 2D Yee grid, the convolutional PML and scattering by a rod.'],
    ['FDTD in Three Dimensions', 'The full Yee cube, memory and run time, and checking a simulation against exact results.'],
    ['Dispersive Materials I', 'Debye and Drude media, and auxiliary differential equations for frequency-dependent permittivity.'],
    ['Dispersive Materials II', 'Drude–Lorentz fits for silver and gold, and plasmonic slabs and films.'],
    ['Periodic Structures', 'Bloch boundaries, gratings, photonic crystals and band diagrams.'],
    ['Near to Far Field', 'Far-field patterns and scattering, absorption and extinction cross-sections.'],
    ['Plasmonic Nanoparticles', 'Mie theory as a benchmark, silver spheres and nanorods, and field enhancement.'],
    ['SERS Hotspots', 'Gaps, tips and arrays of tilted nanorods made by glancing angle deposition, and the |E|⁴ enhancement.'],
    ['Meep, COMSOL and Validation', 'Meep, MPB and finite elements against this series’ FDTD, orders of convergence, and every check in one table.']
  ];
  var SER_SLUGS = ['from-maxwells-equations-to-the-yee-cell', 'fdtd-in-one-dimension', 'stability-and-numerical-dispersion', 'absorbing-boundaries-mur-and-pml', 'sources-and-measurements', 'fdtd-in-two-dimensions', 'fdtd-in-three-dimensions', 'dispersive-materials-and-the-ade', 'drude-lorentz-silver-and-gold', 'periodic-structures-and-bloch-boundaries', 'near-to-far-field', 'plasmonic-nanoparticles', 'sers-hotspots', 'meep-comsol-and-validation'];
  var SER_SHORT = ['Yee cell', '1D', 'Stability', 'Boundaries', 'Sources', '2D', '3D', 'Drude', 'Ag & Au', 'Periodic', 'Far field', 'Nanoparticles', 'SERS', 'Validation'];
  var SER_GROUPS = [[0, '#2563eb', 'Blue: the method in one dimension (Parts 1–5).'], [5, '#0e7490', 'Teal: two and three dimensions (6–7).'], [7, '#d97706', 'Amber: metals and periodic structures (8–11).'], [11, '#dc2626', 'Red: plasmonics, SERS and validation (12–14).']];
  FIG['fig-fdtd-map'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var CUR = SER_PART, sel = CUR, N = SER_PARTS.length;
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    function grp(i) { var g = 0; for (var k = 0; k < SER_GROUPS.length; k++) if (i >= SER_GROUPS[k][0]) g = k; return SER_GROUPS[g]; }
    function draw() {
      var c = C(), w0 = svgWrap.clientWidth || container.clientWidth || 700, per = w0 < 520 ? 4 : w0 < 900 ? 7 : N, rows = Math.ceil(N / per);
      var A = newSVG(svgWrap, container, rows * 74 + 14, 'Map of the parts of the series'), W = A.W, svg = A.svg, fs = A.fs;
      for (var i = 0; i < N; i++) {
        var rr = Math.floor(i / per), kk = i % per, cx = 26 + (W - 52) * (kk + 0.5) / per, cy = 32 + rr * 74, col = grp(i)[1];
        if (kk > 0) el('line', { x1: 26 + (W - 52) * (kk - 0.5) / per + 13, y1: cy, x2: cx - 13, y2: cy, stroke: c.border, 'stroke-width': 2 }, svg);
        var g = el('g', { tabindex: 0, role: 'button', 'aria-label': 'Part ' + (i + 1) + ': ' + SER_PARTS[i][0], style: 'cursor:pointer' }, svg);
        el('circle', { cx: cx, cy: cy, r: i + 1 === sel ? 14 : 11, fill: i + 1 === CUR ? col : c.surface, stroke: col, 'stroke-width': i + 1 === sel ? 3 : 2, 'stroke-dasharray': SER_SLUGS[i] ? '' : '3 2' }, g);
        txt(g, cx, cy + 4, String(i + 1), { size: fs(10), weight: 700, fill: i + 1 === CUR ? '#fff' : col });
        txt(g, cx, cy + 30, SER_SHORT[i], { size: fs(9), fill: c.ink2 });
        (function (n) { keyClick(g, function () { sel = n; draw(); }); })(i + 1);
      }
      var link = sel === CUR ? ' <em>(you are here)</em>' : SER_SLUGS[sel - 1] ? ' <a href="' + SER_SLUGS[sel - 1] + '.html">Go to Part ' + sel + ' →</a>' : ' <em>(planned)</em>';
      out.innerHTML = '<strong>Part ' + sel + ': ' + SER_PARTS[sel - 1][0] + '.</strong> ' + SER_PARTS[sel - 1][1] + link + NOTE + SER_GROUPS.map(function (q) { return q[2]; }).join(' ') + ' Dashed circles are planned parts.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Part 13: SERS hotspots between silver nanorods
     ----------------------------------------------------------------------- */
  // ---- complex helpers ----
  function cx(r, i) { return { r: r, i: i || 0 }; }
  function cadd(a, b) { return { r: a.r + b.r, i: a.i + b.i }; }
  function csub(a, b) { return { r: a.r - b.r, i: a.i - b.i }; }
  function cmul(a, b) { return { r: a.r * b.r - a.i * b.i, i: a.r * b.i + a.i * b.r }; }
  function cdiv(a, b) { var d = b.r * b.r + b.i * b.i; return { r: (a.r * b.r + a.i * b.i) / d, i: (a.i * b.r - a.r * b.i) / d }; }
  function csc(a, s) { return { r: a.r * s, i: a.i * s }; }
  function cabs2(a) { return a.r * a.r + a.i * a.i; }
  function csqrt(a) { var m = Math.sqrt(Math.hypot(a.r, a.i)), t = Math.atan2(a.i, a.r) / 2; return { r: m * Math.cos(t), i: m * Math.sin(t) }; }
  var MET13 = {
    Ag: { einf: 1.3300, wp: 9.1046, g: 0.0270, lor: [[1.7357, 4.9531, 0.2304]] },
    Au: { einf: 5.9518, wp: 8.9170, g: 0.0472, lor: [[0.4303, 2.6895, 0.4867], [1.6397, 3.2166, 0.9531]] }
  };
  function eps13(m, lamNm) {
    var p = MET13[m], E = 1239.84193 / lamNm, e = csub(cx(p.einf, 0), cdiv(cx(p.wp * p.wp, 0), cx(E * E, p.g * E)));
    p.lor.forEach(function (L) { e = cadd(e, cdiv(cx(L[0] * L[1] * L[1], 0), cx(L[1] * L[1] - E * E, -L[2] * E))); });
    return e;
  }
  // Bessel functions J0, J1, Y0, Y1 of a real argument 0 < z < ~8 by their power series
  function bessel01(z) {
    var q = z * z / 4, t = 1, j0 = 1, j1 = 0, H = 0, s0 = 0, s1 = 0, k, g = 0.5772156649015329, L = Math.log(z / 2) + g;
    var term = z / 2, Hk = 0, Hk1 = 1; j1 = term;
    for (k = 1; k < 60; k++) { t *= -q / (k * k); j0 += t; H += 1 / k; s0 += -t * H; }   // t = (-q)^k/(k!)^2
    var tt = z / 2;
    for (k = 0; k < 60; k++) { s1 += (k % 2 ? -1 : 1) * (Hk + Hk1) * tt; tt *= q / ((k + 1) * (k + 2)); Hk = Hk1; Hk1 += 1 / (k + 2); }
    var u = z / 2; j1 = 0; var f = 1;
    for (k = 0; k < 60; k++) { j1 += (k % 2 ? -1 : 1) * u / f; u *= q; f *= (k + 1) * (k + 2); }
    var y0 = 2 / Math.PI * (L * j0 + s0), y1 = 2 / Math.PI * L * j1 - 2 / (Math.PI * z) - s1 / Math.PI;
    return [j0, j1, y0, y1];
  }
  // H_q(z) = exp(L_q) h_q for q = 0..Q (real z), with L = log|Y_q| and h = J_q e^{-L} + i sign(Y_q)
  function hrep13(Q, z) {
    var b = bessel01(z), lY = new Float64Array(Q + 1), sY = new Float64Array(Q + 1), lJ = new Float64Array(Q + 1), sJ = new Float64Array(Q + 1), q;
    lY[0] = Math.log(Math.abs(b[2]) + 1e-300); sY[0] = b[2] < 0 ? -1 : 1;
    lY[1] = Math.log(Math.abs(b[3])); sY[1] = b[3] < 0 ? -1 : 1;
    var s = b[2] / b[3];
    for (q = 1; q < Q; q++) { s = 1 / (2 * q / z - s); lY[q + 1] = lY[q] - Math.log(Math.abs(s)); sY[q + 1] = sY[q] * (s < 0 ? -1 : 1); }
    var r = new Float64Array(Q + 62); r[Q + 61] = 0;
    for (q = Q + 60; q >= 1; q--) r[q] = 1 / (2 * q / z - r[q + 1]);
    lJ[0] = Math.log(Math.abs(b[0])); sJ[0] = b[0] < 0 ? -1 : 1;
    for (q = 1; q <= Q; q++) { lJ[q] = lJ[q - 1] + Math.log(Math.abs(r[q])); sJ[q] = sJ[q - 1] * (r[q] < 0 ? -1 : 1); }
    var h = [];
    for (q = 0; q <= Q; q++) h.push(cx(sJ[q] * Math.exp(Math.max(-700, Math.min(50, lJ[q] - lY[q]))), sY[q]));
    return { lY: lY, h: h, lJ: lJ, sJ: sJ, r: r };
  }
  function ratJc(Q, z) {     // J_n(z)/J_{n-1}(z), complex z, n = 1..Q
    var r = new Array(Q + 62); r[Q + 61] = cx(0, 0);
    for (var q = Q + 60; q >= 1; q--) r[q] = cdiv(cx(1, 0), csub(cdiv(cx(2 * q, 0), z), r[q + 1]));
    return r;
  }
  // Solve for two wires (radius R, gap g, nm) at x = -/+(R + g/2); incident Hz = e^{iky}, E along x.
  function dimer13(lamNm, R, gap, metal, nmax) {
    var k = 2 * Math.PI / lamNm, x = k * R, m = csqrt(eps13(metal, lamNm)), mx = csc(m, x), N1 = 2 * nmax + 1, i, j;
    var hx = hrep13(nmax + 1, x), rJm = ratJc(nmax + 1, mx), t = [], Jn = [];
    for (i = 0; i < N1; i++) {
      var n = i - nmax, a = Math.abs(n);
      var dJ = a === 0 ? -hx.r[1] : 1 / hx.r[a] - a / x;
      var dJm = a === 0 ? csc(rJm[1], -1) : csub(cdiv(cx(1, 0), rJm[a]), cdiv(cx(a, 0), mx));
      var dH = a === 0 ? csc(cdiv(hx.h[1], hx.h[0]), -Math.exp(hx.lY[1] - hx.lY[0])) : csub(csc(cdiv(hx.h[a - 1], hx.h[a]), Math.exp(hx.lY[a - 1] - hx.lY[a])), cx(a / x, 0));
      t.push(cdiv(csub(dJm, csc(m, dJ)), csub(cmul(m, dH), dJm)));
      Jn.push(hx.sJ[a] * Math.exp(hx.lJ[a]) * (n < 0 && a % 2 ? -1 : 1));
    }
    var hd = hrep13(2 * nmax, k * (2 * R + gap));
    function Hx(q) { var a = Math.abs(q), h = hx.h[a]; return (q < 0 && a % 2) ? csc(h, -1) : h; }
    function Hd(q) { var a = Math.abs(q), h = hd.h[a]; return (q < 0 && a % 2) ? csc(h, -1) : h; }
    // system matrix (2 N1) x (2 N1), complex, in two typed arrays (real and imaginary parts)
    var M = 2 * N1, Ar = new Float64Array(M * M), Ai = new Float64Array(M * M), br = new Float64Array(M), bi = new Float64Array(M);
    for (i = 0; i < M; i++) Ar[i * M + i] = 1;
    for (var blk = 0; blk < 2; blk++) {
      var phi = blk === 0 ? Math.PI : 0;
      for (i = 0; i < N1; i++) {
        var nn = i - nmax;
        for (j = 0; j < N1; j++) {
          var mm = j - nmax, q = mm - nn;
          var mag = Math.exp(Math.max(-700, Math.min(700, hd.lY[Math.abs(q)] + Math.log(Math.abs(Jn[i]) + 1e-300) - hx.lY[Math.abs(mm)])));
          var G = csc(cdiv(Hd(q), Hx(mm)), mag * (Jn[i] < 0 ? -1 : 1));
          G = cmul(cmul(G, cx(Math.cos(q * phi), Math.sin(q * phi))), t[i]);
          var at = (blk * N1 + i) * M + (1 - blk) * N1 + j;
          Ar[at] = -G.r; Ai[at] = -G.i;
        }
        br[blk * N1 + i] = t[i].r * Jn[i]; bi[blk * N1 + i] = t[i].i * Jn[i];
      }
    }
    // Gaussian elimination with partial pivoting
    for (i = 0; i < M; i++) {
      var piv = i, best = Ar[i * M + i] * Ar[i * M + i] + Ai[i * M + i] * Ai[i * M + i], c2;
      for (j = i + 1; j < M; j++) { var v = Ar[j * M + i] * Ar[j * M + i] + Ai[j * M + i] * Ai[j * M + i]; if (v > best) { best = v; piv = j; } }
      if (piv !== i) {
        for (c2 = 0; c2 < M; c2++) { var tr = Ar[i * M + c2], ti = Ai[i * M + c2]; Ar[i * M + c2] = Ar[piv * M + c2]; Ai[i * M + c2] = Ai[piv * M + c2]; Ar[piv * M + c2] = tr; Ai[piv * M + c2] = ti; }
        var u1 = br[i], u2 = bi[i]; br[i] = br[piv]; bi[i] = bi[piv]; br[piv] = u1; bi[piv] = u2;
      }
      var dr = Ar[i * M + i], di = Ai[i * M + i], dd = dr * dr + di * di, ir = dr / dd, ii_ = -di / dd;
      for (j = i + 1; j < M; j++) {
        var er = Ar[j * M + i], ei = Ai[j * M + i];
        if (er === 0 && ei === 0) continue;
        var fr = er * ir - ei * ii_, fi = er * ii_ + ei * ir, rowI = i * M, rowJ = j * M;
        for (c2 = i; c2 < M; c2++) { var pr = Ar[rowI + c2], pim = Ai[rowI + c2]; Ar[rowJ + c2] -= fr * pr - fi * pim; Ai[rowJ + c2] -= fr * pim + fi * pr; }
        var xr = br[i], xi = bi[i]; br[j] -= fr * xr - fi * xi; bi[j] -= fr * xi + fi * xr;
      }
    }
    var sol = new Array(M);
    for (i = M - 1; i >= 0; i--) {
      var accr = br[i], acci = bi[i];
      for (j = i + 1; j < M; j++) { var ar = Ar[i * M + j], aim = Ai[i * M + j]; accr -= ar * sol[j].r - aim * sol[j].i; acci -= ar * sol[j].i + aim * sol[j].r; }
      sol[i] = cdiv(cx(accr, acci), cx(Ar[i * M + i], Ai[i * M + i]));
    }
    var cen = [[-(R + gap / 2), 0], [R + gap / 2, 0]];
    function Hz(px, py) {
      var tot = cx(Math.cos(k * py), Math.sin(k * py));
      for (var w = 0; w < 2; w++) {
        var dx = px - cen[w][0], dy = py - cen[w][1], rho = Math.hypot(dx, dy), th = Math.atan2(dy, dx), hr = hrep13(nmax, k * rho);
        for (var ii = 0; ii < N1; ii++) {
          var n2 = ii - nmax, a2 = Math.abs(n2);   // H_{-n}/H_{-n}(kR) = H_n/H_n(kR): the signs cancel
          var ratio = csc(cdiv(hr.h[a2], hx.h[a2]), Math.exp(Math.max(-700, Math.min(700, hr.lY[a2] - hx.lY[a2]))));
          var term = cmul(cmul(sol[w * N1 + ii], ratio), cx(Math.cos(n2 * th), Math.sin(n2 * th)));
          tot = cadd(tot, term);
        }
      }
      return tot;
    }
    function I2(px, py) {     // |E/E0|^2 = |grad Hz|^2 / k^2
      var h = 1e-3, gx = csc(csub(Hz(px + h, py), Hz(px - h, py)), 1 / (2 * h)), gy = csc(csub(Hz(px, py + h), Hz(px, py - h)), 1 / (2 * h));
      return (cabs2(gx) + cabs2(gy)) / (k * k);
    }
    return { I2: I2, Hz: Hz };
  }
  function nmax13(R, gap) { return Math.min(70, Math.max(12, Math.ceil(10 + 3.2 * R / Math.max(gap, 0.5)))); }
  function rgbOf13(hex) { var m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(hex || ''); return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : [255, 255, 255]; }
  function pow10_13(e) { return e === 0 ? '1' : e === 1 ? '10' : '10' + String(e).replace('-', '⁻').replace(/\d/g, function (ch) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'[ch]; }); }
  function bigFmt(v) {
    if (v < 1e4) return sig(v, 3);
    var e = Math.floor(Math.log10(v)), m = v / Math.pow(10, e);
    if (m >= 9.95) { m /= 10; e += 1; }
    return m.toFixed(1) + ' × ' + pow10_13(e);
  }

  FIG['fig-fdtd13-gap'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var metal = 'Ag', R = 20, gap = 5, lamNm = 532, spec = null;
    var svgWrap = div('', container), mapBox = div('', container), ctr = div('fig-controls', container);
    FIG.select(ctr, { id: 'fd13-met', label: 'Metal', value: metal, options: [{ value: 'Ag', label: 'Silver' }, { value: 'Au', label: 'Gold' }], onChange: function (v) { metal = v; redraw(); } });
    FIG.slider(ctr, { id: 'fd13-r', label: 'Rod radius', min: 10, max: 40, step: 1, value: R, unit: 'nm', onChange: function (v) { R = v; redraw(); } });
    FIG.slider(ctr, { id: 'fd13-g', label: 'Gap', min: 2, max: 40, step: 1, value: gap, unit: 'nm', onChange: function (v) { gap = v; redraw(); } });
    FIG.slider(ctr, { id: 'fd13-l', label: 'Wavelength for the map', min: 330, max: 800, step: 1, value: lamNm, unit: 'nm', onChange: function (v) { lamNm = v; drawMap(); } });
    var bR = div('', ctr); bR.style.cssText = ROW_CSS;
    [532, 633, 785].forEach(function (L) { var b = btn(L + ' nm', bR); b.addEventListener('click', function () { lamNm = L; var s = container.querySelector('#fd13-l'); if (s) { s.value = L; s.dispatchEvent(new Event('input', { bubbles: true })); } drawMap(); }); });
    var out = readout(container);
    var redraw = debounce(function () { out.innerHTML = 'Solving…'; setTimeout(function () { spec = null; draw(); }, 20); }, 200);
    function solveSpec() {
      var xs = [], ys = [], nm = nmax13(R, gap);
      for (var l = 330; l <= 800; l += 5) { xs.push(l); ys.push(dimer13(l, R, gap, metal, nm).I2(0, 0)); }
      return { xs: xs, ys: ys };
    }
    function drawSpec(c) {
      var A = newSVG(svgWrap, container, 240, 'Intensity at the centre of the gap between two metal nanorods against wavelength'), svg = A.svg, W = A.W, fs = A.fs;
      var top = Math.max.apply(null, spec.ys), lo = Math.min.apply(null, spec.ys);
      var e0 = Math.floor(Math.log10(Math.max(lo, 0.1))), e1 = Math.ceil(Math.log10(top * 1.05));
      var o = { L: 52, R: W - 16, T: 12, B: 196, x0: 330, x1: 800, y0: Math.pow(10, e0), y1: Math.pow(10, e1), logY: true, yt: [], xl: 'wavelength (nm)', yl: '|E/E₀|² at the gap centre' };
      for (var e = e0; e <= e1; e++) o.yt.push([Math.pow(10, e), pow10_13(e)]);
      var ax = axes(svg, c, fs, o), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      [532, 633, 785].forEach(function (L) { el('line', { x1: ax.X(L), y1: o.T, x2: ax.X(L), y2: o.B, stroke: GREEN, 'stroke-dasharray': '3 3' }, g); });
      el('line', { x1: ax.X(lamNm), y1: o.T, x2: ax.X(lamNm), y2: o.B, stroke: c.ink2, 'stroke-width': 1.2 }, g);
      poly(g, spec.xs.map(function (x, i) { return [x, spec.ys[i]]; }), ax.X, ax.Y, { stroke: RED, 'stroke-width': 1.8 });
    }
    function drawMap() {
      var c = C(), nm = nmax13(R, gap), d = dimer13(lamNm, R, gap, metal, nm);
      var hw = 2 * R + gap / 2 + 12, hh = R + 14, NXm = 150, NYm = Math.round(NXm * hh / hw);
      mapBox.innerHTML = '';
      var w = Math.max(260, Math.min(560, Math.round(mapBox.clientWidth || container.clientWidth || 500))), hpx = Math.round(w * hh / hw);
      var cv = FIG.createCanvas(mapBox, w, hpx);
      cv.canvas.setAttribute('role', 'img'); cv.canvas.setAttribute('aria-label', 'Map of the field intensity around two metal nanorods, brightest in the gap between them');
      cv.canvas.style.display = 'block'; cv.canvas.style.margin = '0.4rem auto';
      var off = document.createElement('canvas'); off.width = NXm; off.height = NYm;
      var octx = off.getContext('2d'), img = octx.createImageData(NXm, NYm), px = img.data, bg = rgbOf13(c.surface), vals = new Float64Array(NXm * NYm), mx = 1, a, b;
      var cx0 = [-(R + gap / 2), R + gap / 2];
      for (b = 0; b < NYm; b++) for (a = 0; a < NXm; a++) {
        var X = -hw + (a + 0.5) / NXm * 2 * hw, Y = hh - (b + 0.5) / NYm * 2 * hh, inside = false;
        for (var w2 = 0; w2 < 2; w2++) if (Math.hypot(X - cx0[w2], Y) < R + 0.3) inside = true;
        var v = inside ? -1 : d.I2(X, Y);
        vals[b * NXm + a] = v; if (v > mx) mx = v;
      }
      var lmx = Math.log10(mx);
      for (var q = 0; q < NXm * NYm; q++) {
        var p = 4 * q;
        if (vals[q] < 0) { px[p] = px[p + 1] = px[p + 2] = 150; px[p + 3] = 255; continue; }
        var t2 = Math.max(0, Math.min(1, Math.log10(Math.max(vals[q], 1e-2)) / Math.max(lmx, 0.3)));
        px[p] = bg[0] + (220 - bg[0]) * t2; px[p + 1] = bg[1] + (38 - bg[1]) * t2; px[p + 2] = bg[2] + (38 - bg[2]) * t2; px[p + 3] = 255;
      }
      octx.putImageData(img, 0, 0);
      cv.ctx.imageSmoothingEnabled = true; cv.ctx.drawImage(off, 0, 0, w, hpx);
      cv.ctx.fillStyle = c.ink2; cv.ctx.font = '12px ' + FIG.getCSSVar('--font-sans'); cv.ctx.fillText('E₀ ↔', 8, 16);
      var g0 = d.I2(0, 0), ip = 0;
      spec.ys.forEach(function (v, i) { if (v > spec.ys[ip]) ip = i; });
      var at = function (L) { var i = Math.round((L - 330) / 5); return spec.ys[Math.max(0, Math.min(spec.ys.length - 1, i))]; };
      out.innerHTML = 'Gap centre at ' + lamNm + ' nm: |E/E₀|² = <strong>' + bigFmt(g0) + '</strong>, a SERS enhancement |E/E₀|⁴ of about <strong>' + bigFmt(g0 * g0) + '</strong>. Strongest at <strong>' + spec.xs[ip] + ' nm</strong> (' + bigFmt(spec.ys[ip]) + '); at 532, 633 and 785 nm: ' + [532, 633, 785].map(function (L) { return bigFmt(at(L)); }).join(', ') + '.' +
        NOTE + 'The exact solution for two infinitely long rods (wires), lit with E along the line joining them, with the Part 9 fit of the metal; the map is logarithmic, from |E/E₀|² = 0.01 to its maximum. In a GLAD film this is the cross-section of two neighbouring rods.</span>';
    }
    function draw() { var c = C(); if (!spec) spec = solveSpec(); drawSpec(c); drawMap(); }
    draw();
    onResize(draw); onTheme(draw);
  };

  FIG['fig-fdtd13-ef'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var metal = 'Ag', R = 20, res = null, svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.select(ctr, { id: 'fd13-emet', label: 'Metal', value: metal, options: [{ value: 'Ag', label: 'Silver' }, { value: 'Au', label: 'Gold' }], onChange: function (v) { metal = v; redraw(); } });
    FIG.slider(ctr, { id: 'fd13-er', label: 'Rod radius', min: 10, max: 40, step: 1, value: R, unit: 'nm', onChange: function (v) { R = v; redraw(); } });
    var out = readout(container);
    var GAPS = [2, 3, 4, 5, 7, 10, 14, 20, 28, 40], LINES = [[532, GREEN], [633, RED], [785, PURPLE]];
    var redraw = debounce(function () { out.innerHTML = 'Solving…'; setTimeout(function () { res = null; draw(); }, 20); }, 200);
    function draw() {
      var c = C();
      if (!res) res = LINES.map(function (L) { return GAPS.map(function (gp) { var v = dimer13(L[0], R, gp, metal, nmax13(R, gp)).I2(0, 0); return v * v; }); });
      var A = newSVG(svgWrap, container, 260, 'SERS enhancement at the centre of the gap against the gap, at three laser wavelengths'), svg = A.svg, W = A.W, fs = A.fs;
      var all = [].concat.apply([], res), e0 = Math.floor(Math.log10(Math.min.apply(null, all))), e1 = Math.ceil(Math.log10(Math.max.apply(null, all)));
      var o = { L: 52, R: W - 16, T: 12, B: 210, x0: 1.8, x1: 45, logX: true, y0: Math.pow(10, e0), y1: Math.pow(10, e1), logY: true, xt: [[2, '2'], [5, '5'], [10, '10'], [20, '20'], [40, '40']], yt: [], xl: 'gap (nm)', yl: 'SERS enhancement |E/E₀|⁴' };
      for (var e = e0; e <= e1; e++) o.yt.push([Math.pow(10, e), pow10_13(e)]);
      var ax = axes(svg, c, fs, o), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      LINES.forEach(function (L, k) {
        poly(g, GAPS.map(function (gp, i) { return [gp, res[k][i]]; }), ax.X, ax.Y, { stroke: L[1], 'stroke-width': 1.7 });
        GAPS.forEach(function (gp, i) { el('circle', { cx: ax.X(gp), cy: ax.Y(res[k][i]), r: 3, fill: L[1] }, g); });
      });
      legend(svg, LINES.map(function (L) { return [L[0] + ' nm laser', L[1]]; }), o.R - 120, o.T + 14, fs, c);
      out.innerHTML = 'At a 2 nm gap: ' + LINES.map(function (L, k) { return L[0] + ' nm <strong>' + bigFmt(res[k][0]) + '</strong>'; }).join(', ') + '; at 20 nm: ' + LINES.map(function (L, k) { return bigFmt(res[k][7]); }).join(', ') + '.' +
        NOTE + 'The enhancement |E/E₀|⁴ at the gap centre of two rods (exact 2D solution), taking the Raman-shifted light to see the same field as the laser. Narrow gaps move the coupled plasmon to the red, so they help most at the longer laser lines. Real rods are finite and rough, and molecules sit on the surfaces, not only at the centre.</span>';
    }
    draw();
    onResize(draw); onTheme(draw);
  };

  FIG['fig-quiz-fdtd13'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Why is the field strongest in the gap between two silver rods?', options: ['Opposite charges on the facing surfaces squeeze the field into the gap', 'Light travels faster there', 'The gap absorbs light', 'The rods block the field everywhere else'], answer: 0, explanation: 'The two plasmons couple: their surface charges sit face to face across the gap.' },
      { question: 'Which polarisation gives the gap hotspot?', options: ['E along the line joining the two rods', 'E along the rods', 'Either, equally', 'Neither'], answer: 0, explanation: 'Only the field across the gap drives charges onto the facing surfaces.' },
      { question: 'As the gap narrows, the coupled plasmon…', options: ['Moves to the red and grows stronger', 'Moves to the blue', 'Stays put', 'Disappears'], answer: 0, explanation: 'Stronger coupling lowers the resonance frequency, which helps at 633 and 785 nm.' },
      { question: 'How was the FDTD gap field checked?', options: ['Against an exact multipole solution of two cylinders', 'Against Mie theory for one sphere', 'It was not checked', 'Against measured SERS spectra'], answer: 0, explanation: 'Each rod’s scattered waves reach the other through Graf’s addition theorem; the equations are solved together.' },
      { question: 'Why must high-order Hankel functions be handled in logarithms?', options: ['They overflow, and SciPy loses their small real parts', 'They are complex', 'Python cannot store negative numbers', 'They are slow'], answer: 0, explanation: 'H_n(z) grows like (n − 1)!(2/z)^n; keeping log sizes and normalising on the rod surface keeps every number modest.' },
      { question: 'The SERS enhancement factor for a molecule at a point is approximately…', options: ['|E(λ_laser)/E₀|² |E(λ_Raman)/E₀|²', '|E/E₀|', 'The absorptance', 'The reflectance'], answer: 0, explanation: 'Often written |E/E₀|⁴ when the Raman shift is small.' },
      { question: 'In the row of nanorods, how was the absorption checked?', options: ['Summed inside the silver as ½ω Im ε |E|², against 1 − R − T', 'Against Mie theory', 'From the colour', 'It was assumed'], answer: 0, explanation: 'Two independent measurements of the same power.' },
      { question: 'What is a hotspot, in numbers?', options: ['A small part of the surface that gives a large share of the signal', 'The hottest place in the film', 'Any place with |E|² > 1', 'The centre of a rod'], answer: 0, explanation: 'A few per cent of the surface can give half of the SERS signal.' },
      { question: 'A real GLAD film differs from the 2D models here because…', options: ['Its rods are tilted, finite, rough and irregularly spaced', 'Silver behaves differently in films', 'It is periodic', 'It has no gaps'], answer: 0, explanation: 'The 2D models capture the gaps; the rest needs 3D simulation and real morphology.' },
      { question: 'An absorbing layer graded half a cell differently for E and H…', options: ['Reflects some light and can make a convergence study misleading', 'Is harmless', 'Makes the simulation unstable at once', 'Only matters in 3D'], answer: 0, explanation: 'It was caught here because energy was not conserved in a lossless test.' }
    ]);
  };
})();
