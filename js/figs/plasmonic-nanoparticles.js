/* ==========================================================================
   RNLearn — Maxwell on a Grid | Plasmonic Nanoparticles, Part 12
   ========================================================================== */
(function () {
  'use strict';

  var SER_PART = 12;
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
     Part 12: plasmonic nanoparticles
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
  // Mie theory for a sphere (Bohren & Huffman), m = n + i k (time factor e^{-iwt}), size x
  function mie(m, x, mus) {
    var nmax = Math.round(x + 4 * Math.cbrt(x) + 2), mx = csc(m, x), nmx = Math.round(Math.max(nmax, Math.hypot(mx.r, mx.i)) + 16), n;
    var D = new Array(nmx + 1); D[nmx] = cx(0, 0);
    for (n = nmx; n >= 1; n--) { var nz = cdiv(cx(n, 0), mx); D[n - 1] = csub(nz, cdiv(cx(1, 0), cadd(D[n], nz))); }
    var psi0 = Math.cos(x), psi1 = Math.sin(x), chi0 = -Math.sin(x), chi1 = Math.cos(x);
    var Qs = 0, Qe = 0, an = [], bn = [];
    for (n = 1; n <= nmax; n++) {
      var psi = (2 * n - 1) / x * psi1 - psi0, chi = (2 * n - 1) / x * chi1 - chi0;
      var xi = cx(psi, -chi), xi1 = cx(psi1, -chi1);
      var Dm = cadd(cdiv(D[n], m), cx(n / x, 0)), Dn = cadd(cmul(D[n], m), cx(n / x, 0));
      var a = cdiv(csub(csc(Dm, psi), cx(psi1, 0)), csub(cmul(Dm, xi), xi1));
      var b = cdiv(csub(csc(Dn, psi), cx(psi1, 0)), csub(cmul(Dn, xi), xi1));
      an.push(a); bn.push(b);
      Qs += (2 * n + 1) * (cabs2(a) + cabs2(b)); Qe += (2 * n + 1) * (a.r + b.r);
      psi0 = psi1; psi1 = psi; chi0 = chi1; chi1 = chi;
    }
    Qs *= 2 / (x * x); Qe *= 2 / (x * x);
    var S1 = [], S2 = [];
    (mus || []).forEach(function (mu) {
      var p0 = 0, p1 = 1, s1 = cx(0, 0), s2 = cx(0, 0);
      for (var k = 1; k <= nmax; k++) {
        var pi = p1, tau = k * mu * pi - (k + 1) * p0, f = (2 * k + 1) / (k * (k + 1));
        s1 = cadd(s1, csc(cadd(csc(an[k - 1], pi), csc(bn[k - 1], tau)), f));
        s2 = cadd(s2, csc(cadd(csc(an[k - 1], tau), csc(bn[k - 1], pi)), f));
        var pn = ((2 * k + 1) * mu * p1 - (k + 1) * p0) / k; p0 = p1; p1 = pn;
      }
      S1.push(s1); S2.push(s2);
    });
    return { Qsca: Qs, Qext: Qe, Qabs: Qe - Qs, S1: S1, S2: S2 };
  }
  var HC12 = 1.23984193;
  var MET12 = {
    Ag: { name: 'Silver', einf: 1.3300, wp: 9.1046, g: 0.0270, lor: [[1.7357, 4.9531, 0.2304]],
      jc: [[0.3009, 1.34, 0.964], [0.3107, 1.13, 0.616], [0.3204, 0.81, 0.392], [0.3315, 0.17, 0.829], [0.3425, 0.14, 1.142], [0.3542, 0.1, 1.419], [0.3679, 0.07, 1.657], [0.3815, 0.05, 1.864], [0.3974, 0.05, 2.07], [0.4133, 0.05, 2.275], [0.4305, 0.04, 2.462], [0.4509, 0.04, 2.657], [0.4714, 0.05, 2.869], [0.4959, 0.05, 3.093], [0.5209, 0.05, 3.324], [0.5486, 0.06, 3.586], [0.5821, 0.05, 3.858], [0.6168, 0.06, 4.152], [0.6595, 0.05, 4.483], [0.7045, 0.04, 4.838], [0.7560, 0.03, 5.242], [0.8211, 0.04, 5.727], [0.8920, 0.04, 6.312], [0.9840, 0.04, 6.992]] },
    Au: { name: 'Gold', einf: 5.9518, wp: 8.9170, g: 0.0472, lor: [[0.4303, 2.6895, 0.4867], [1.6397, 3.2166, 0.9531]],
      jc: [[0.3009, 1.53, 1.889], [0.3107, 1.53, 1.893], [0.3204, 1.54, 1.898], [0.3315, 1.48, 1.883], [0.3425, 1.48, 1.871], [0.3542, 1.5, 1.866], [0.3679, 1.48, 1.895], [0.3815, 1.46, 1.933], [0.3974, 1.47, 1.952], [0.4133, 1.46, 1.958], [0.4305, 1.45, 1.948], [0.4509, 1.38, 1.914], [0.4714, 1.31, 1.849], [0.4959, 1.04, 1.833], [0.5209, 0.62, 2.081], [0.5486, 0.43, 2.455], [0.5821, 0.29, 2.863], [0.6168, 0.21, 3.272], [0.6595, 0.14, 3.697], [0.7045, 0.13, 4.103], [0.7560, 0.14, 4.542], [0.8211, 0.16, 5.083], [0.8920, 0.17, 5.663], [0.9840, 0.22, 6.35]] }
  };
  function epsFit12(m, E) {        // Drude-Lorentz fit of Part 9 (e^{-iwt}), E in eV
    var p = MET12[m], d = cx(E * E, p.g * E), e = csub(cx(p.einf, 0), cdiv(cx(p.wp * p.wp, 0), d));
    p.lor.forEach(function (L) { e = cadd(e, cdiv(cx(L[0] * L[1] * L[1], 0), cx(L[1] * L[1] - E * E, -L[2] * E))); });
    return e;
  }
  function epsJC12(m, lamNm) {    // Johnson & Christy, n and k interpolated linearly in photon energy
    var d = MET12[m].jc, E = HC12 * 1000 / lamNm, i;
    for (i = 0; i < d.length - 2; i++) { if (E >= HC12 / d[i + 1][0]) break; }   // rows run from short to long wavelengths
    var Ea = HC12 / d[i][0], Eb = HC12 / d[i + 1][0], t = Math.max(0, Math.min(1, (E - Ea) / (Eb - Ea)));
    var n = d[i][1] + t * (d[i + 1][1] - d[i][1]), k = d[i][2] + t * (d[i + 1][2] - d[i][2]);
    return cx(n * n - k * k, 2 * n * k);
  }
  function eps12(m, lamNm, model) { return model === 'jc' ? epsJC12(m, lamNm) : epsFit12(m, HC12 * 1000 / lamNm); }
  function dipolePeak(xs, ys, lo) {  // longest-wavelength local maximum above lo
    var best = -1;
    for (var i = 1; i < ys.length - 1; i++) if (xs[i] > lo && ys[i] > ys[i - 1] && ys[i] >= ys[i + 1]) best = i;
    return best;
  }

  FIG['fig-fdtd12-lspr'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var metal = 'Ag', model = 'jc', D = 40, nMed = 1.333, svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.select(ctr, { id: 'fd12-met', label: 'Metal', value: metal, options: [{ value: 'Ag', label: 'Silver' }, { value: 'Au', label: 'Gold' }], onChange: function (v) { metal = v; draw(); } });
    FIG.select(ctr, { id: 'fd12-mod', label: 'Optical constants', value: model, options: [{ value: 'jc', label: 'Johnson & Christy data' }, { value: 'fit', label: 'Drude–Lorentz fit (Part 9)' }], onChange: function (v) { model = v; draw(); } });
    FIG.slider(ctr, { id: 'fd12-d', label: 'Diameter', min: 5, max: 150, step: 5, value: D, unit: 'nm', onChange: function (v) { D = v; draw(); } });
    FIG.slider(ctr, { id: 'fd12-n', label: 'Index of the surroundings', min: 1, max: 1.7, step: 0.01, value: nMed, unit: '', onChange: function (v) { nMed = v; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), xs = [], Qe = [], Qs = [], Qa = [], i;
      for (i = 0; i <= 250; i++) {
        var l = 300 + 2 * i, e = eps12(metal, l, model), m = csc(csqrt(e), 1 / nMed), r = mie(m, 2 * Math.PI * nMed * (D / 2) / l);
        xs.push(l); Qe.push(r.Qext); Qs.push(r.Qsca); Qa.push(r.Qabs);
      }
      var top = Math.max.apply(null, Qe) * 1.1;
      var A = newSVG(svgWrap, container, 270, 'Mie extinction, scattering and absorption of a metal nanosphere against wavelength'), svg = A.svg, W = A.W, fs = A.fs;
      var o = { L: 46, R: W - 16, T: 12, B: 222, x0: 300, x1: 800, y0: 0, y1: Math.max(0.5, top), xl: 'wavelength (nm)', yl: 'efficiency Q' };
      var ax = axes(svg, c, fs, o), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      [[Qe, c.ink], [Qs, BLUE], [Qa, AMBER]].forEach(function (q) { poly(g, xs.map(function (x, k) { return [x, q[0][k]]; }), ax.X, ax.Y, { stroke: q[1], 'stroke-width': 1.7 }); });
      legend(svg, [['extinction', c.ink], ['scattering', BLUE], ['absorption', AMBER]], o.R - 110, o.T + 14, fs, c);
      var ip = dipolePeak(xs, Qe, metal === 'Au' ? 450 : 330);
      // quasi-static (dipole) resonance: Re eps = -2 n^2
      var qs = null; for (i = 0; i < 500; i++) { var l2 = 300 + i, e2 = eps12(metal, l2, model); if (e2.r < -2 * nMed * nMed) { qs = l2; break; } }
      if (ip >= 0) el('line', { x1: ax.X(xs[ip]), y1: o.T, x2: ax.X(xs[ip]), y2: o.B, stroke: c.ink2, 'stroke-dasharray': '3 3' }, g);
      out.innerHTML = (ip >= 0 ? 'Plasmon (dipole) peak at <strong>' + xs[ip] + ' nm</strong>, Q<sub>ext</sub> = <strong>' + fmt(Qe[ip], 2) + '</strong>; scattering is <strong>' + fmt(100 * Qs[ip] / Qe[ip], 0) + '%</strong> of the extinction there.' : 'No clear plasmon peak in this range.') +
        (qs ? ' The dipole limit, Re ε = −2n<sup>2</sup>, puts it at ' + qs + ' nm.' : '') +
        NOTE + 'Larger spheres shift the peak to the red and broaden it (retardation and radiation), and silver spheres above about 80 nm grow a second, quadrupole peak on the blue side. Raising the index of the surroundings also shifts it to the red: this is the sensing principle behind plasmonic biosensors.</span>';
    }
    draw();
    onResize(draw); onTheme(draw);
  };

  FIG['fig-fdtd12-near'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var metal = 'Ag', lamNm = 400, nMed = 1.333, box = div('', container), ctr = div('fig-controls', container);
    FIG.select(ctr, { id: 'fd12-nmet', label: 'Metal', value: metal, options: [{ value: 'Ag', label: 'Silver' }, { value: 'Au', label: 'Gold' }], onChange: function (v) { metal = v; draw(); } });
    FIG.slider(ctr, { id: 'fd12-nl', label: 'Wavelength', min: 330, max: 800, step: 1, value: lamNm, unit: 'nm', onChange: function (v) { lamNm = v; draw(); } });
    FIG.slider(ctr, { id: 'fd12-nn', label: 'Index of the surroundings', min: 1, max: 1.7, step: 0.01, value: nMed, unit: '', onChange: function (v) { nMed = v; draw(); } });
    var bR = div('', ctr); bR.style.cssText = ROW_CSS;
    [[532, '532 nm'], [633, '633 nm'], [785, '785 nm']].forEach(function (q) { var b = btn(q[1], bR); b.addEventListener('click', function () { lamNm = q[0]; var s = container.querySelector('#fd12-nl'); if (s) { s.value = q[0]; s.dispatchEvent(new Event('input', { bubbles: true })); } draw(); }); });
    var out = readout(container);
    function draw() {
      var c = C(), e = epsJC12(metal, lamNm), em = nMed * nMed;
      var beta = cdiv(csub(e, cx(em, 0)), cadd(e, cx(2 * em, 0))), inside = cdiv(cx(3 * em, 0), cadd(e, cx(2 * em, 0)));
      box.innerHTML = '';
      var w = Math.max(240, Math.min(340, Math.round(box.clientWidth || container.clientWidth || 320))), Ng = 160;
      var cv = FIG.createCanvas(box, w, w);
      cv.canvas.setAttribute('role', 'img'); cv.canvas.setAttribute('aria-label', 'Map of the near-field intensity around a small metal sphere, brightest at the two poles along the field');
      cv.canvas.style.display = 'block'; cv.canvas.style.margin = '0 auto';
      var off = document.createElement('canvas'); off.width = Ng; off.height = Ng;
      var octx = off.getContext('2d'), img = octx.createImageData(Ng, Ng), d = img.data, bg = rgbOf12(c.surface), maxE = 0, span = 3, a, b;
      var vals = new Float64Array(Ng * Ng);
      for (a = 0; a < Ng; a++) for (b = 0; b < Ng; b++) {
        var x = (a + 0.5) / Ng * 2 * span - span, z = span - (b + 0.5) / Ng * 2 * span, r2 = x * x + z * z, v;
        if (r2 < 1) v = cabs2(inside);
        else {   // E/E0 = z_hat + beta (3 r_hat (r_hat . z_hat) - z_hat) / r^3, sphere radius 1
          var r = Math.sqrt(r2), r3 = r2 * r, cz = z / r, Ex = csc(beta, 3 * (x / r) * cz / r3), Ez = cadd(cx(1, 0), csc(beta, (3 * cz * cz - 1) / r3));
          v = cabs2(Ex) + cabs2(Ez);
        }
        vals[b * Ng + a] = v; maxE = Math.max(maxE, v);
      }
      var col = [220, 38, 38];
      for (var q = 0; q < Ng * Ng; q++) {
        var t = Math.max(0, Math.min(1, vals[q] / maxE));
        d[4 * q] = bg[0] + (col[0] - bg[0]) * t; d[4 * q + 1] = bg[1] + (col[1] - bg[1]) * t; d[4 * q + 2] = bg[2] + (col[2] - bg[2]) * t; d[4 * q + 3] = 255;
      }
      octx.putImageData(img, 0, 0);
      var ctx = cv.ctx; ctx.imageSmoothingEnabled = true; ctx.drawImage(off, 0, 0, w, w);
      ctx.strokeStyle = c.ink2; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(w / 2, w / 2, w / (2 * span), 0, 2 * Math.PI); ctx.stroke();
      ctx.fillStyle = c.ink2; ctx.font = '12px ' + FIG.getCSSVar('--font-sans'); ctx.fillText('E₀ ↕', 8, 18);
      var pole = cabs2(cadd(cx(1, 0), csc(beta, 2)));
      out.innerHTML = 'At ' + lamNm + ' nm, ε = ' + fmt(e.r, 2) + (e.i < 0 ? ' − ' : ' + ') + fmt(Math.abs(e.i), 2) + 'i. Intensity at the poles: |E/E₀|² = <strong>' + sig(pole, 3) + '</strong>, so the SERS enhancement there, about |E/E₀|⁴, is <strong>' + (pole * pole >= 1e4 ? sciFmt(pole * pole) : sig(pole * pole, 2)) + '</strong>.' +
        NOTE + 'The dipole limit for a sphere much smaller than the wavelength, with Johnson and Christy’s optical constants; colours are linear, from zero (background) to the maximum, so the brightest places are the two poles along the incident field. A single sphere is strongest near its own plasmon (about 385 nm for silver in water) and weak at the usual Raman laser lines; gaps between particles do far better, which is Part 13’s subject.</span>';
    }
    draw();
    onResize(draw); onTheme(draw);
  };
  function rgbOf12(hex) { var m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(hex || ''); return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : [255, 255, 255]; }

  function rodShape(ar) {
    if (ar <= 1.0001) return [1 / 3, 1 / 3];
    var e = Math.sqrt(1 - 1 / (ar * ar)), L = (1 - e * e) / (e * e) * (Math.log((1 + e) / (1 - e)) / (2 * e) - 1);
    return [L, (1 - L) / 2];
  }
  function rodCext(metal, aNm, bNm, nMed, lamNm, along) {   // MLWA, as in the program p12c
    var e = epsFit12(metal, HC12 * 1000 / lamNm), em = nMed * nMed, k = 2 * Math.PI * nMed / lamNm, Ls = rodShape(aNm / bNm);
    var L = along ? Ls[0] : Ls[1], s = along ? aNm : bNm, V = 4 / 3 * Math.PI * aNm * bNm * bNm;
    var al = csc(cdiv(csub(e, cx(em, 0)), cadd(cx(em, 0), csc(csub(e, cx(em, 0)), L))), V);
    var den = csub(csub(cx(1, 0), csc(al, k * k / (4 * Math.PI * s))), cmul(cx(0, k * k * k / (6 * Math.PI)), al));
    return k * cdiv(al, den).i;
  }
  FIG['fig-fdtd12-rod'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var metal = 'Au', ar = 3, nMed = 1.333, svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.select(ctr, { id: 'fd12-rmet', label: 'Metal', value: metal, options: [{ value: 'Ag', label: 'Silver' }, { value: 'Au', label: 'Gold' }], onChange: function (v) { metal = v; draw(); } });
    FIG.slider(ctr, { id: 'fd12-ar', label: 'Aspect ratio (length / thickness)', min: 1, max: 6, step: 0.1, value: ar, unit: '', onChange: function (v) { ar = v; draw(); } });
    FIG.slider(ctr, { id: 'fd12-rn', label: 'Index of the surroundings', min: 1, max: 1.7, step: 0.01, value: nMed, unit: '', onChange: function (v) { nMed = v; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), xs = [], CL = [], CT = [], i, b = 10, a = 10 * ar, V = 4 / 3 * Math.PI * a * b * b;
      for (i = 0; i <= 275; i++) { var l = 300 + 4 * i; xs.push(l); CL.push(rodCext(metal, a, b, nMed, l, true) / V); CT.push(rodCext(metal, a, b, nMed, l, false) / V); }
      var top = Math.max(Math.max.apply(null, CL), Math.max.apply(null, CT)) * 1.1;
      var A = newSVG(svgWrap, container, 260, 'Extinction of a metal nanorod for light polarised along and across it'), svg = A.svg, W = A.W, fs = A.fs;
      var o = { L: 52, R: W - 16, T: 12, B: 212, x0: 300, x1: 1400, y0: 0, y1: top, xl: 'wavelength (nm)', yl: 'extinction per volume (1/nm)' };
      var ax = axes(svg, c, fs, o), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      poly(g, xs.map(function (x, k) { return [x, CL[k]]; }), ax.X, ax.Y, { stroke: RED, 'stroke-width': 1.8 });
      poly(g, xs.map(function (x, k) { return [x, CT[k]]; }), ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 1.8, 'stroke-dasharray': '6 3' });
      legend(svg, [['E along the rod', RED], ['E across the rod', BLUE, '6 3']], o.R - 130, o.T + 14, fs, c);
      var iL = dipolePeak(xs, CL, 330), iT = dipolePeak(xs, CT, metal === 'Au' ? 450 : 330);
      out.innerHTML = 'A rod ' + fmt(2 * a, 0) + ' nm long and 20 nm thick: longitudinal plasmon at <strong>' + (iL >= 0 ? xs[iL] + ' nm' : 'beyond 1400 nm') + '</strong>, transverse at <strong>' + (iT >= 0 ? xs[iT] + ' nm' : '—') + '</strong>.' +
        NOTE + 'Gans theory with the modified long-wavelength approximation (radiation damping and dynamic depolarisation), treating the rod as a spheroid. It is a dipole model: good for rods well under a wavelength long, not for the 300–1000 nm silver rods of a GLAD film.</span>';
    }
    draw();
    onResize(draw); onTheme(draw);
  };

  // Errors measured by the programs p12b (3D spheres) and p12d (2D silver wire): [cell nm, peak shift nm, height error %]
  var CONV12 = { wire: [[2, 0.2, -8.0], [1, 0.3, -2.4], [0.5, 0.0, -1.9]], ag: [[4, 4, -31.2], [2, -2, -32.9]], au: [[2, 4, 10.2]] };
  FIG['fig-fdtd12-conv'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var which = 1, svgWrap = div('', container);
    var pick = buttons(container, ['Error in the peak wavelength', 'Error in the peak height'], function (i) { which = i + 1; pick(i); draw(); });
    pick(0);
    var out = readout(container);
    function draw() {
      var c = C(), all = CONV12.wire.concat(CONV12.ag, CONV12.au), top = 0;
      all.forEach(function (p) { top = Math.max(top, Math.abs(p[which])); });
      var A = newSVG(svgWrap, container, 260, 'Error of FDTD plasmon spectra against cell size'), svg = A.svg, W = A.W, fs = A.fs;
      var o = { L: 52, R: W - 16, T: 12, B: 212, x0: 0.4, x1: 5, logX: true, y0: 0, y1: top * 1.6, xt: [[0.5, '0.5'], [1, '1'], [2, '2'], [4, '4']], xl: 'cell size (nm)', yl: which === 1 ? '|peak shift| (nm)' : '|peak height error| (%)' };
      var ax = axes(svg, c, fs, o), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      [[CONV12.wire, RED, 'silver wire (2D)'], [CONV12.ag, BLUE, 'silver sphere (3D)'], [CONV12.au, AMBER, 'gold sphere (3D)']].forEach(function (s) {
        poly(g, s[0].map(function (p) { return [p[0], Math.abs(p[which])]; }), ax.X, ax.Y, { stroke: s[1], 'stroke-width': 1.5 });
        s[0].forEach(function (p) { el('circle', { cx: ax.X(p[0]), cy: ax.Y(Math.abs(p[which])), r: 4, fill: s[1] }, g); });
      });
      legend(svg, [['silver wire (2D)', RED], ['silver sphere (3D)', BLUE], ['gold sphere (3D)', AMBER]], o.L + 10, o.T + 14, fs, c);
      out.innerHTML = 'Silver wire, against the exact series: ' + CONV12.wire.map(function (p) { return p[0] + ' nm cells: ' + (p[1] >= 0 ? '+' : '−') + fmt(Math.abs(p[1]), 1) + ' nm, ' + (p[2] >= 0 ? '+' : '−') + fmt(Math.abs(p[2]), 1) + '%'; }).join('; ') + '. Silver sphere at 2 nm: −2 nm and −33%; gold sphere at 2 nm: +4 nm and +10%.' +
        NOTE + 'Numbers printed by the programs of sections 6 and 7. The sphere peaks are read from spectra sampled every 2 nm, so their shifts are uncertain by about 1 nm.</span>';
    }
    draw();
    onResize(draw); onTheme(draw);
  };

  FIG['fig-quiz-fdtd12'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'A small metal sphere has its plasmon where…', options: ['Re ε = −2ε_m', 'Re ε = 0', 'Re ε = −ε_m', 'Im ε is largest'], answer: 0, explanation: 'The Fröhlich condition: the denominator of the polarisability, ε + 2ε_m, nearly vanishes.' },
      { question: 'Why are silver plasmons sharper than gold ones?', options: ['Silver has smaller losses where its plasmon sits; gold’s interband transitions absorb there', 'Silver particles are always smaller', 'Gold has no free electrons', 'Silver has a larger ε∞'], answer: 0, explanation: 'Gold’s interband absorption begins around 2.4 eV, right at its plasmon.' },
      { question: 'Placing a silver sphere in water instead of air moves its plasmon…', options: ['To the red, from about 354 to 383 nm', 'To the blue', 'Nowhere', 'Into the infrared'], answer: 0, explanation: 'The condition becomes Re ε = −2 × 1.777 = −3.55, reached at a longer wavelength.' },
      { question: 'As a sphere grows from 20 to 100 nm, its plasmon…', options: ['Shifts to the red and broadens, and a quadrupole peak appears', 'Stays exactly where it was', 'Shifts to the blue', 'Disappears'], answer: 0, explanation: 'Retardation and radiation damping, which the dipole picture omits, grow with size.' },
      { question: 'The SERS enhancement at a point near a particle is roughly…', options: ['|E/E₀|⁴', '|E/E₀|²', '|E/E₀|', 'Independent of the field'], answer: 0, explanation: 'The field is enhanced once for the laser and once for the Raman-shifted emission.' },
      { question: 'An isolated small silver sphere in water at 532 nm gives a SERS enhancement of about…', options: ['A few hundred', '10⁸', '10¹⁴', 'Exactly 1'], answer: 0, explanation: '|E/E₀|² ≈ 18 at the poles; the large values need gaps between particles.' },
      { question: 'Light polarised along a gold nanorod excites a plasmon that…', options: ['Moves to the red as the rod gets longer', 'Stays at 520 nm', 'Moves to the blue', 'Is always weaker than the transverse one'], answer: 0, explanation: 'About 100 nm per unit of aspect ratio for rods 20 nm thick in water.' },
      { question: 'The FDTD silver sphere at 2 nm cells had its peak…', options: ['In the right place but a third too low, with extra peaks from the staircase', 'Exactly right', '50 nm too far to the red', 'Missing'], answer: 0, explanation: 'Peak position is not enough: check the height and look for spurious resonances.' },
      { question: 'Why did going from 1 to 0.5 nm cells improve the staircased silver wire so little?', options: ['A staircase keeps right-angled corners at every resolution, and metal corners concentrate the field', 'The time step was too large', 'The exact series is wrong for silver', 'Silver cannot be simulated in 2D'], answer: 0, explanation: 'Plasmonics needs the surface described better as well: conformal methods, metal-aware smoothing or grids that follow it.' },
      { question: 'Averaging the permittivity of silver and air at boundary nodes made things worse because…', options: ['The average passes through zero at some frequency, making false resonances', 'It costs too much memory', 'Silver cannot be averaged in Python', 'It breaks the Courant limit'], answer: 0, explanation: 'Interfaces with metals need averaging schemes designed for them.' }
    ]);
  };
})();
