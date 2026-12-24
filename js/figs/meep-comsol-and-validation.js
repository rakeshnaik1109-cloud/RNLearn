/* ==========================================================================
   RNLearn — Maxwell on a Grid | Validation, Part 14
   ========================================================================== */
(function () {
  'use strict';

  var SER_PART = 14;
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
     Part 14: validation against exact answers and other codes
     ----------------------------------------------------------------------- */
  // Errors measured by the programs of Parts 10 to 14: x = resolution, y = error (both positive)
  var BENCH14 = [
    { name: 'Glass rod far field (Part 11)', xl: 'cells per wavelength', yl: 'largest error in σ(φ) (% of peak)',
      series: [{ label: 'FDTD + near-to-far field', col: RED, pts: [[20, 2.3], [40, 0.6], [80, 0.1]] }] },
    { name: 'Lossy sphere far field (Part 11)', xl: 'cells per wavelength', yl: 'largest error in the pattern (% of peak)',
      series: [{ label: 'FDTD, staircased sphere', col: RED, pts: [[20, 6.5], [30, 2.2], [40, 0.5]] }] },
    { name: 'Bragg mirror bands (Part 10)', xl: 'cells per period (160 nm)', yl: 'largest band error (units of c/L)',
      series: [{ label: 'FDTD with averaged interface nodes', col: RED, pts: [[40, 1.3e-3], [80, 3.6e-4], [160, 1.1e-4]] }] },
    { name: 'Photonic crystal gap (Parts 10 and 14)', xl: 'cells (pixels) per period', yl: 'band error (units of c/a)',
      series: [{ label: 'FDTD, staircased rods', col: RED, pts: [[16, 0.0426], [32, 0.0029]] },
               { label: 'FDTD, sub-pixel averaging', col: BLUE, pts: [[16, 0.0043], [32, 0.0012]] },
               { label: 'MPB, lower gap edge', col: GREEN, pts: [[16, 0.0016], [32, 0.0003], [64, 0.0001]] }] },
    { name: 'Silver wire plasmon (Parts 12 and 14)', xl: 'cells (FDTD) or elements (FEM) across the wire', yl: 'error in the peak height (%)',
      series: [{ label: 'FDTD, staircased (2, 1, 0.5 nm)', col: RED, pts: [[20, 8.0], [40, 2.4], [80, 1.9]] },
               { label: 'Finite elements (48, 96, 192 around)', col: BLUE, pts: [[15.3, 0.27], [30.6, 0.18], [61.1, 0.16]] }],
      note: ' The finite element error stops falling near 0.16 per cent, a floor set by the absorbing layer and the size of the domain rather than the mesh; FDTD slows because the staircase keeps its corners.' }
  ];
  FIG['fig-fdtd14-conv'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var sel = 0, svgWrap = div('', container);
    var pick = buttons(container, BENCH14.map(function (b) { return b.name.replace(/ \(.*\)/, ''); }), function (i) { sel = i; pick(i); draw(); });
    pick(0);
    var out = readout(container);
    function draw() {
      var c = C(), B = BENCH14[sel], xs = [], ys = [];
      B.series.forEach(function (s) { s.pts.forEach(function (p) { xs.push(p[0]); ys.push(p[1]); }); });
      var x0 = Math.min.apply(null, xs) / 1.4, x1 = Math.max.apply(null, xs) * 1.4;
      var e0 = Math.floor(Math.log10(Math.min.apply(null, ys)) - 0.3), e1 = Math.ceil(Math.log10(Math.max.apply(null, ys)) + 0.2);
      var A = newSVG(svgWrap, container, 270, 'Error against resolution for one benchmark, on logarithmic axes'), svg = A.svg, W = A.W, fs = A.fs;
      var o = { L: 56, R: W - 16, T: 12, B: 222, x0: x0, x1: x1, logX: true, y0: Math.pow(10, e0), y1: Math.pow(10, e1), logY: true, xl: B.xl, yl: B.yl, xt: [], yt: [] };
      [5, 10, 15, 20, 30, 40, 60, 80, 120, 160, 240].forEach(function (v) { if (v >= x0 && v <= x1) o.xt.push([v, String(v)]); });
      for (var e = e0; e <= e1; e++) o.yt.push([Math.pow(10, e), String(Number(Math.pow(10, e).toPrecision(1)))]);
      var ax = axes(svg, c, fs, o), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      var p0 = B.series[0].pts[0];          // guide lines: first and second order through the first point
      [[1, '6 4'], [2, '2 3']].forEach(function (q) { poly(g, [[p0[0], p0[1]], [x1, p0[1] * Math.pow(p0[0] / x1, q[0])]], ax.X, ax.Y, { stroke: c.ink2, 'stroke-dasharray': q[1], 'stroke-width': 1 }); });
      var lines = [];
      B.series.forEach(function (s) {
        poly(g, s.pts, ax.X, ax.Y, { stroke: s.col, 'stroke-width': 1.8 });
        s.pts.forEach(function (p) { el('circle', { cx: ax.X(p[0]), cy: ax.Y(p[1]), r: 4, fill: s.col }, g); });
        var n = s.pts.length, a = s.pts[n - 2], b = s.pts[n - 1], ord = Math.log(a[1] / b[1]) / Math.log(b[0] / a[0]);
        lines.push(s.label + ': order <strong>' + fmt(ord, 1) + '</strong> over the last step');
      });
      legend(svg, B.series.map(function (s) { return [s.label, s.col]; }).concat([['first order', c.ink2, '6 4'], ['second order', c.ink2, '2 3']]), o.L + 10, o.B - 14 - 15 * (B.series.length + 1), fs, c);
      out.innerHTML = lines.join('; ') + '.' + (B.note || '') + NOTE + 'Measured order of convergence p from the last two points: error ∝ (1/resolution)<sup>p</sup>. Yee’s scheme is second order in a uniform medium; staircased surfaces and metal corners slow it down, and averaging or conforming meshes restore it.</span>';
    }
    draw();
    onResize(draw); onTheme(draw);
  };

  FIG['fig-quiz-fdtd14'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'What is the difference between verification and validation?', options: ['Verification checks that the equations are solved correctly; validation checks that they describe the real experiment', 'They are the same', 'Validation is done first', 'Verification needs an experiment'], answer: 0, explanation: 'Every check in this series is verification; validation needs measured samples.' },
      { question: 'Meep and this series’ own FDTD gave the same silver sphere at 2 nm cells. What does that show?', options: ['The code is right, and the remaining error is the grid’s', 'Mie theory is wrong', 'Silver data are wrong', 'Both codes have the same bug'], answer: 0, explanation: 'Two independent codes agreeing within 1% puts the 30% gap to Mie on the discretisation.' },
      { question: 'Why did the finite element method beat FDTD for the silver wire?', options: ['Its mesh follows the curved surface, with no staircase corners', 'It uses a smaller time step', 'It does not need the permittivity', 'It is always more accurate'], answer: 0, explanation: 'For a smooth, curved metal surface a conforming mesh removes the error that limits FDTD.' },
      { question: 'COMSOL could not be run here. What took its place?', options: ['scikit-fem, an open-source code using the same finite element method', 'Meep', 'Nothing', 'Mie theory'], answer: 0, explanation: 'The method is what matters for this check; running the same wire in COMSOL is a good exercise.' },
      { question: 'MPB is…', options: ['A frequency-domain eigensolver for photonic bands', 'An FDTD code', 'A finite element code', 'A Mie calculator'], answer: 0, explanation: 'It found Part 10’s gap edges within 0.0001 c/a at 64 pixels per period.' },
      { question: 'A measured order of convergence of 2 means…', options: ['Halving the cell cuts the error fourfold', 'Halving the cell halves the error', 'The error is 2%', 'Two runs agree'], answer: 0, explanation: 'Error ∝ h^p; p = 2 for Yee’s scheme in smooth problems.' },
      { question: 'Meep’s subpixel averaging barely changed the silver sphere because…', options: ['It smooths the non-dispersive part of ε, not the metal’s resonant response', 'It was turned off', 'Silver has no boundary', 'The sphere was too large'], answer: 0, explanation: 'For metals the staircase error needs other cures.' },
      { question: 'Which check found a real bug in this series?', options: ['Energy conservation in a lossless test (R + T = 1)', 'Comparing with Meep', 'The quiz', 'None'], answer: 0, explanation: 'A half-cell offset in the absorbing layer of the 2D TE programs.' },
      { question: 'Which is not something a simulation can verify on its own?', options: ['That the sample really has the simulated shape and optical constants', 'That the grid is fine enough', 'That energy is conserved', 'That the boundaries absorb'], answer: 0, explanation: 'That needs measurement: SEM images, ellipsometry, spectra.' },
      { question: 'For a new geometry with no exact answer, the best evidence is…', options: ['Convergence with resolution plus agreement between independent methods', 'One run that looks reasonable', 'A pretty field map', 'A fast run'], answer: 0, explanation: 'Then compare with experiment.' }
    ]);
  };
})();
