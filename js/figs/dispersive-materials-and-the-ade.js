/* ==========================================================================
   RNLearn — Maxwell on a Grid | Dispersive Materials I, Part 8
   ========================================================================== */
(function () {
  'use strict';

  var SER_PART = 8;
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
     Part 8: dispersive materials
     ----------------------------------------------------------------------- */
  var HB8 = 6.582119569e-16, C08 = 299792458;
  var AG8 = { einf: 4.049, wp: 9.224, g: 0.0335 };     // Drude fit of Section 8 (eV)
  // Johnson & Christy (1972) silver, 450-1000 nm: wavelength (um), n, k
  var JC8 = [[0.4509, 0.04, 2.657], [0.4714, 0.05, 2.869], [0.4959, 0.05, 3.093], [0.5209, 0.05, 3.324], [0.5486, 0.06, 3.586], [0.5821, 0.05, 3.858], [0.6168, 0.06, 4.152], [0.6595, 0.05, 4.483], [0.7045, 0.04, 4.838], [0.7560, 0.03, 5.242], [0.8211, 0.04, 5.727], [0.8920, 0.04, 6.312], [0.9840, 0.04, 6.992]];
  function cmul(a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; }
  function cdiv(a, b) { var d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; }
  function cadd(a, b) { return [a[0] + b[0], a[1] + b[1]]; }
  function csub(a, b) { return [a[0] - b[0], a[1] - b[1]]; }
  function csqrt(a) { var r = Math.hypot(a[0], a[1]), x = Math.sqrt((r + a[0]) / 2), y = Math.sqrt(Math.max(0, (r - a[0]) / 2)); return [x, a[1] < 0 ? -y : y]; }
  function cexp(a) { var m = Math.exp(a[0]); return [m * Math.cos(a[1]), m * Math.sin(a[1])]; }
  function cabs2(a) { return a[0] * a[0] + a[1] * a[1]; }
  function small(v) { if (!(v > 0)) return '0'; var e = Math.floor(Math.log10(v)), m = v / Math.pow(10, e); var sup = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' }; return m.toFixed(1) + ' × 10' + String(e).split('').map(function (ch) { return sup[ch] || ch; }).join(''); }
  function drudeEps(Ev, p) { return csub([p.einf, 0], cdiv([p.wp * p.wp, 0], [Ev * Ev, p.g * Ev])); }
  function airy(lamNm, dNm, eps) {
    // normal-incidence R and T of a film of permittivity eps (exp(-i w t)) in air
    var n1 = csqrt(eps), one = [1, 0];
    var r01 = cdiv(csub(one, n1), cadd(one, n1)), r10 = [-r01[0], -r01[1]];
    var t01 = cdiv([2, 0], cadd(one, n1)), t10 = cdiv([2 * n1[0], 2 * n1[1]], cadd(n1, one));
    var ph = cexp(cmul([0, 2 * Math.PI * dNm / lamNm], n1)), ph2 = cmul(ph, ph);
    var den = cadd(one, cmul(cmul(r01, r10), ph2));
    return { R: cabs2(cdiv(cadd(r01, cmul(r10, ph2)), den)), T: cabs2(cdiv(cmul(cmul(t01, t10), ph), den)) };
  }

  FIG['fig-fdtd8-models'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var MODELS = [
      { name: 'Debye (water)', p: { einf: 5.2, de: 73.2, tau: 8.3 }, sl: [['einf', 'ε∞', 1, 20, 0.1, ''], ['de', 'Δε', 0, 100, 0.5, ''], ['tau', 'Relaxation time τ', 1, 50, 0.1, 'ps']] },
      { name: 'Lorentz (dye)', p: { einf: 2.25, de: 0.15, l0: 520, g: 0.15 }, sl: [['de', 'Strength Δε', 0, 0.6, 0.01, ''], ['l0', 'Resonance wavelength', 350, 900, 5, 'nm'], ['g', 'Damping ħγ', 0.02, 0.6, 0.01, 'eV']] },
      { name: 'Drude (silver)', p: { einf: AG8.einf, wp: AG8.wp, g: AG8.g }, sl: [['einf', 'ε∞', 1, 8, 0.01, ''], ['wp', 'Plasma energy ħωp', 4, 12, 0.01, 'eV'], ['g', 'Collision rate ħγ', 0.005, 0.5, 0.0005, 'eV']] }
    ];
    var m = 2;
    var setB = buttons(container, MODELS.map(function (q) { return q.name; }), function (i) { m = i; setB(m); controls(); draw(); });
    var svgWrap = div('', container), ctr = div('fig-controls', container), out = readout(container);
    function controls() {
      ctr.innerHTML = '';
      MODELS[m].sl.forEach(function (s) {
        FIG.slider(ctr, { id: 'fd8-m-' + s[0], label: s[1], min: s[2], max: s[3], step: s[4], value: MODELS[m].p[s[0]], unit: s[5], onChange: function (v) { MODELS[m].p[s[0]] = v; draw(); } });
      });
    }
    function eps(x) {
      var M = MODELS[m], p = M.p;
      if (m === 0) { var wt = 2 * Math.PI * x * 1e9 * p.tau * 1e-12; return cadd([p.einf, 0], cdiv([p.de, 0], [1, -wt])); }
      var E = 1239.84 / x;
      if (m === 1) { var E0 = 1239.84 / p.l0; return cadd([p.einf, 0], cdiv([p.de * E0 * E0, 0], [E0 * E0 - E * E, -p.g * E])); }
      return drudeEps(E, p);
    }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 300, 'Real and imaginary parts of the permittivity against frequency or wavelength'), svg = A.svg, W = A.W, fs = A.fs;
      var xs = [], k, debye = m === 0;
      for (k = 0; k <= 240; k++) xs.push(debye ? Math.pow(10, -0.5 + 2.5 * k / 240) : 300 + 700 * k / 240);
      var vals = xs.map(eps), lo = 0, hi = 0;
      vals.forEach(function (v) { lo = Math.min(lo, v[0], v[1]); hi = Math.max(hi, v[0], v[1]); });
      if (m === 2) { lo = Math.max(lo, -60); hi = Math.max(hi, 5); }
      var pad = 0.06 * (hi - lo || 1);
      var o = { L: 52, R: W - 22, T: 14, B: 250, x0: xs[0], x1: xs[xs.length - 1], y0: lo - pad, y1: hi + pad, logX: debye, xl: debye ? 'frequency (GHz)' : 'wavelength (nm)', yl: 'permittivity' };
      if (debye) o.xt = [[0.5, '0.5'], [1, '1'], [2, '2'], [5, '5'], [10, '10'], [20, '20'], [50, '50'], [100, '100']].filter(function (t) { return t[0] >= o.x0 && t[0] <= o.x1; });
      var ax = axes(svg, c, fs, o), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      if (o.y0 < 0 && o.y1 > 0) el('line', { x1: o.L, y1: ax.Y(0), x2: o.R, y2: ax.Y(0), stroke: c.muted }, g);
      poly(g, xs.map(function (x, i) { return [x, vals[i][0]]; }), ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.2 });
      poly(g, xs.map(function (x, i) { return [x, vals[i][1]]; }), ax.X, ax.Y, { stroke: RED, 'stroke-width': 2, 'stroke-dasharray': '6 4' });
      if (m === 2) JC8.forEach(function (r) {
        var e = cmul([r[1], r[2]], [r[1], r[2]]), x = r[0] * 1000;
        el('circle', { cx: ax.X(x), cy: ax.Y(e[0]), r: 3.2, fill: BLUE, 'fill-opacity': 0.5 }, g);
        el('circle', { cx: ax.X(x), cy: ax.Y(e[1]), r: 3.2, fill: 'none', stroke: RED }, g);
      });
      var lx = m === 0 ? o.R - fs(150) : o.L + 12, ly = m === 2 ? o.B - fs(46) : o.T + 14;
      legend(svg, [['Re ε', BLUE], ['Im ε', RED, '6 4']].concat(m === 2 ? [['dots: Johnson & Christy', c.muted]] : []), lx, ly, fs, c);
      var probe = debye ? 2.45 : m === 1 ? MODELS[1].p.l0 : 600, ep = eps(probe), n = csqrt(ep);
      var where = debye ? '2.45 GHz (a microwave oven)' : m === 1 ? 'the resonance, ' + fmt(probe, 0) + ' nm' : '600 nm';
      out.innerHTML = 'At ' + where + ': ε = <strong>' + fmt(ep[0], 2) + (ep[1] < 0 ? ' − ' : ' + ') + fmt(Math.abs(ep[1]), 3) + 'i</strong>, refractive index n + iκ = <strong>' + fmt(n[0], 3) + ' + ' + fmt(n[1], 3) + 'i</strong>' +
        (debye ? '; the absorption peak is at 1/(2πτ) = <strong>' + fmt(1000 / (2 * Math.PI * MODELS[0].p.tau), 1) + ' GHz</strong>.' : m === 2 ? '; Re ε crosses zero at <strong>' + fmt(1239.84 / Math.sqrt(MODELS[2].p.wp * MODELS[2].p.wp / MODELS[2].p.einf), 0) + ' nm</strong> and the skin depth λ/(4πκ) is <strong>' + fmt(600 / (4 * Math.PI * n[1]), 1) + ' nm</strong>.' : '; Re ε falls with frequency across the resonance (anomalous dispersion), where Im ε peaks.') +
        NOTE + (m === 2 ? 'The Drude curve follows the measured Re ε closely, but a single collision rate cannot follow the measured Im ε, which is why Part 9 adds Lorentz terms.' : m === 0 ? 'The time factor is e^(−iωt), so loss shows as a positive Im ε.' : 'A Lorentz oscillator with zero spring constant (resonance at infinite wavelength) is a Drude metal.') + '</span>';
    }
    setB(m); controls(); draw();
    onResize(draw); onTheme(draw);
  };

  // A 1D simulation with an optional Drude region, for the live figure
  function SimDrude(o) {
    var N = o.N, S = o.S, ez = new Float64Array(N), hy = new Float64Array(N - 1), J = new Float64Array(N), k;
    var eps = new Float64Array(N), dr = new Uint8Array(N);
    for (k = 0; k < N; k++) { var inside = k >= o.a && k < o.b; eps[k] = inside ? o.eps : 1; dr[k] = inside && o.drude ? 1 : 0; }
    var kmur = (S - 1) / (S + 1), sim = { N: N, S: S, ez: ez, hy: hy, n: 0, blown: false, peak: 0 };
    sim.step = function () {
      if (sim.blown) return;
      var l0 = ez[0], l1 = ez[1], r0 = ez[N - 1], r1 = ez[N - 2];
      for (k = 0; k < N - 1; k++) hy[k] += S * (ez[k + 1] - ez[k]);
      for (k = 1; k < N - 1; k++) {
        if (dr[k]) { J[k] = o.kj * J[k] + o.bj * ez[k]; ez[k] += S / o.einf * (hy[k] - hy[k - 1]) - J[k] / o.einf; }
        else ez[k] += S / eps[k] * (hy[k] - hy[k - 1]);
      }
      ez[0] = l1 + kmur * (ez[1] - l0); ez[N - 1] = r1 + kmur * (ez[N - 2] - r0);
      var t = (sim.n - o.delay) / o.width;
      ez[o.src] += Math.exp(-t * t) * Math.sin(o.w0dt * sim.n);
      sim.n++;
      var p = 0; for (k = o.a; k < o.b; k++) p = Math.max(p, Math.abs(ez[k]));
      sim.peak = p;
      if (!(p < 1e60)) sim.blown = true;
    };
    return sim;
  }

  FIG['fig-fdtd8-live'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var mode = 0, NAMES = ['Constant ε = −4', 'Drude metal', 'Glass, ε = 2.25'];
    var setB = buttons(container, NAMES, function (i) { mode = i; setB(i); view.restart(); });
    var S = 0.5, w0dt = 2 * Math.PI * S / 60;            // 600 nm at 10 nm cells: 60 cells per wavelength
    var wp = Math.sqrt(1 + 4) * w0dt;                     // eps(600 nm) = -4 for a lossless Drude metal
    var view = LiveView(figEl, container, {
      height: 220, perFrame: 3, yMax: 1.4,
      label: 'A pulse travelling from the left into a block of material',
      make: function () {
        return SimDrude({ N: 400, S: S, a: 200, b: 300, eps: mode === 0 ? -4 : mode === 2 ? 2.25 : 1, drude: mode === 1, einf: 1, kj: 1, bj: wp * wp, src: 40, delay: 150, width: 50, w0dt: w0dt });
      },
      regions: function () { return [{ a: 200, b: 300, color: mode === 2 ? BLUE : AMBER, label: mode === 0 ? 'ε = −4' : mode === 1 ? 'Drude, ε(600 nm) = −4' : 'glass' }]; },
      onFrame: function (sim) { return sim.blown ? 'field in the block passed 10⁶⁰: stopped' : 'largest |E| in the block ' + sciFmt(sim.peak, 2); }
    });
    setB(mode);
  };

  function filmFDTD(dNm, dxNm) {
    // 1D FDTD of a silver film (Drude ADE), TF/SF source, PML, flux DFTs; returns R, T at nl wavelengths
    var S = 0.5, dx = dxNm * 1e-9, dt = S * dx / C08, nf = Math.max(1, Math.round(dNm / dxNm)), npml = 20;
    var gap = Math.max(40, Math.round(120 / dxNm)), a = npml + 10, m0 = a + gap, N = m0 + nf + gap + npml + 10;
    var pr = a - 5, pt = m0 + nf + 20, i, n, q;
    var wp = AG8.wp / HB8, gam = AG8.g / HB8, einf = AG8.einf;
    var kj = (1 - gam * dt / 2) / (1 + gam * dt / 2), bj = (wp * dt) * (wp * dt) / (1 + gam * dt / 2);
    var le = new Float64Array(N), lh = new Float64Array(N - 1), ca = new Float64Array(N), cb = new Float64Array(N), da = new Float64Array(N - 1), db = new Float64Array(N - 1);
    function depth(x) { return Math.min(1, Math.max(0, Math.max(npml - x, x - (N - 1 - npml)) / npml)); }
    for (i = 0; i < N; i++) { le[i] = 1.6 * Math.pow(depth(i), 3); ca[i] = (1 - le[i]) / (1 + le[i]); cb[i] = S / (1 + le[i]); }
    for (i = 0; i < N - 1; i++) { lh[i] = 1.6 * Math.pow(depth(i + 0.5), 3); da[i] = (1 - lh[i]) / (1 + lh[i]); db[i] = S / (1 + lh[i]); }
    // the auxiliary 1D grid for the incident wave is short and ends in a PML of its own
    var Mx0 = a + 60 + npml, aca = new Float64Array(Mx0), acb = new Float64Array(Mx0), ada = new Float64Array(Mx0 - 1), adb = new Float64Array(Mx0 - 1);
    function adep(x) { return Math.min(1, Math.max(0, (x - (Mx0 - 1 - npml)) / npml)); }
    for (i = 0; i < Mx0; i++) { var l1 = 1.6 * Math.pow(adep(i), 3); aca[i] = (1 - l1) / (1 + l1); acb[i] = S / (1 + l1); }
    for (i = 0; i < Mx0 - 1; i++) { var l2 = 1.6 * Math.pow(adep(i + 0.5), 3); ada[i] = (1 - l2) / (1 + l2); adb[i] = S / (1 + l2); }
    var fLo = C08 / 1050e-9, fHi = C08 / 420e-9, f0 = (fLo + fHi) / 2, tau = Math.sqrt(Math.log(10)) / (Math.PI * (fHi - fLo) / 2);
    var steps = Math.round(60e-15 / dt), Mx = a + 60 + npml;
    var ae = new Float64Array(Mx), ah = new Float64Array(Mx - 1), ez = new Float64Array(N), hy = new Float64Array(N - 1), J = new Float64Array(nf);
    var nl = 56, lam = [], cE = [], sE = [], cH = [], sH = [], dec = Math.max(1, Math.round(1e-17 / dt));
    for (q = 0; q < nl; q++) { lam.push(450 + 550 * q / (nl - 1)); var w = 2 * Math.PI * C08 / (lam[q] * 1e-9); cE.push(Math.cos(w * dt * dec)); sE.push(-Math.sin(w * dt * dec)); cH.push(Math.cos(w * dt / 2)); sH.push(Math.sin(w * dt / 2)); }
    var keys = ['Ei', 'Hi', 'Er', 'Hr', 'Et', 'Ht'], D = {};
    keys.forEach(function (k) { D[k] = [new Float64Array(nl), new Float64Array(nl)]; });
    var pc = new Float64Array(nl).fill(1), ps = new Float64Array(nl);
    for (n = 0; n < steps; n++) {
      for (i = 0; i < Mx - 1; i++) ah[i] = ada[i] * ah[i] + adb[i] * (ae[i + 1] - ae[i]);
      for (i = 0; i < N - 1; i++) hy[i] = da[i] * hy[i] + db[i] * (ez[i + 1] - ez[i]);
      hy[a - 1] -= S * ae[a];
      for (i = 1; i < Mx - 1; i++) ae[i] = aca[i] * ae[i] + acb[i] * (ah[i] - ah[i - 1]);
      var t = (n + 1) * dt - 5 * tau; ae[0] = Math.exp(-(t / tau) * (t / tau)) * Math.sin(2 * Math.PI * f0 * t);
      for (i = 0; i < nf; i++) J[i] = kj * J[i] + bj * ez[m0 + i];
      for (i = 1; i < N - 1; i++) ez[i] = ca[i] * ez[i] + cb[i] * (hy[i] - hy[i - 1]);
      for (i = 0; i < nf; i++) { var k2 = m0 + i; ez[k2] = ez[k2] - cb[k2] * (hy[k2] - hy[k2 - 1]) + (S * (hy[k2] - hy[k2 - 1]) - J[i]) / einf; }
      ez[a] -= cb[a] * ah[a - 1];
      if ((n + 1) % dec) continue;
      // running Fourier transforms, sampled every `dec` steps (still far above the Nyquist rate):
      // E is at time (n+1)dt, H at (n+1/2)dt
      var vHi = 0.5 * (ah[a - 1] + ah[a]), vHr = 0.5 * (hy[pr - 1] + hy[pr]), vHt = 0.5 * (hy[pt - 1] + hy[pt]);
      for (q = 0; q < nl; q++) {
        var nc = pc[q] * cE[q] - ps[q] * sE[q]; ps[q] = pc[q] * sE[q] + ps[q] * cE[q]; pc[q] = nc;
        D.Ei[0][q] += nc * ae[a]; D.Ei[1][q] += ps[q] * ae[a]; D.Er[0][q] += nc * ez[pr]; D.Er[1][q] += ps[q] * ez[pr]; D.Et[0][q] += nc * ez[pt]; D.Et[1][q] += ps[q] * ez[pt];
        var hc = nc * cH[q] - ps[q] * sH[q], hs = nc * sH[q] + ps[q] * cH[q];
        D.Hi[0][q] += hc * vHi; D.Hi[1][q] += hs * vHi; D.Hr[0][q] += hc * vHr; D.Hr[1][q] += hs * vHr; D.Ht[0][q] += hc * vHt; D.Ht[1][q] += hs * vHt;
      }
    }
    function flux(E, H, q) { return -(E[0][q] * H[0][q] + E[1][q] * H[1][q]); }
    var R = [], T = [];
    for (q = 0; q < nl; q++) { var P = flux(D.Ei, D.Hi, q); R.push(-flux(D.Er, D.Hr, q) / P); T.push(flux(D.Et, D.Ht, q) / P); }
    return { lam: lam, R: R, T: T, steps: steps, N: N };
  }

  FIG['fig-fdtd8-film'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var d = 20, dx = 1, res = null;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'fd8-d', label: 'Film thickness', min: 5, max: 100, step: 1, value: d, unit: 'nm', onChange: function (v) { d = v; redraw(); } });
    FIG.select(ctr, { id: 'fd8-dx', label: 'Cell size', value: String(dx), options: [{ value: '0.5', label: '0.5 nm' }, { value: '1', label: '1 nm' }, { value: '2', label: '2 nm' }, { value: '4', label: '4 nm' }], onChange: function (v) { dx = parseFloat(v); redraw(); } });
    var out = readout(container);
    var redraw = debounce(function () { res = null; draw(); }, 200);
    function draw() {
      var c = C(), t0 = performance.now();
      if (!res) { res = filmFDTD(d, dx); res.ms = performance.now() - t0; }
      var ex = res.lam.map(function (l) { return airy(l, Math.max(1, Math.round(d / dx)) * dx, drudeEps(1239.84 / l, AG8)); });
      var A = newSVG(svgWrap, container, 290, 'Reflectance, transmittance and absorption of a silver film against wavelength, from FDTD and exact'), svg = A.svg, W = A.W, fs = A.fs;
      var o = { L: 46, R: W - 22, T: 12, B: 240, x0: 450, x1: 1000, y0: 0, y1: 1, xl: 'wavelength (nm)', yl: 'fraction of the light' };
      var ax = axes(svg, c, fs, o), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      var line = function (arr, col, dash, w) { poly(g, res.lam.map(function (l, i) { return [l, arr[i]]; }), ax.X, ax.Y, { stroke: col, 'stroke-width': w || 2.2, 'stroke-dasharray': dash || '' }); };
      line(res.R, BLUE); line(res.T, AMBER); line(res.R.map(function (r, i) { return 1 - r - res.T[i]; }), RED, '', 1.6);
      line(ex.map(function (e) { return e.R; }), c.ink, '2 3', 1); line(ex.map(function (e) { return e.T; }), c.ink, '2 3', 1);
      legend(svg, [['R', BLUE], ['T', AMBER], ['absorbed', RED], ['exact', c.ink, '2 3']], o.R - 95, o.T + 70, fs, c);
      var eR = 0, eT = 0, k6 = 0;
      res.lam.forEach(function (l, i) { eR = Math.max(eR, Math.abs(res.R[i] - ex[i].R)); eT = Math.max(eT, Math.abs(res.T[i] - ex[i].T)); if (Math.abs(l - 600) < Math.abs(res.lam[k6] - 600)) k6 = i; });
      out.innerHTML = 'At ' + fmt(res.lam[k6], 0) + ' nm: R = <strong>' + fmt(res.R[k6], 4) + '</strong>, T = <strong>' + fmt(res.T[k6], 4) + '</strong>, absorbed <strong>' + fmt(1 - res.R[k6] - res.T[k6], 4) + '</strong>. Largest difference from the exact formula: <strong>' + small(eR) + '</strong> in R and <strong>' + small(eT) + '</strong> in T.' +
        NOTE + 'Film of ' + Math.max(1, Math.round(d / dx)) + ' cells; ' + res.N + ' cells, ' + res.steps.toLocaleString('en') + ' steps (60 fs) in ' + fmt(res.ms / 1000, 2) + ' s. The silver is the Drude fit of Section 8 (ε∞ = 4.05, ħωp = 9.22 eV, ħγ = 0.034 eV); halving the cells cuts the error about four times.</span>';
    }
    draw();
    onResize(draw); onTheme(draw);
  };

  FIG['fig-quiz-fdtd8'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'What happens if a constant negative permittivity is put into the Yee update?', options: ['Every mode grows; the run explodes whatever the time step', 'It works if the time step is small enough', 'The field is reflected correctly', 'It only fails in 3D'], answer: 0, explanation: 'With ε < 0 the von Neumann factor sin²(ωΔt/2) becomes negative, so ω is imaginary and the field grows at every step.' },
      { question: 'Which model describes the free electrons of a metal?', options: ['Drude', 'Debye', 'Lorentz with a large spring constant', 'None: metals have a constant ε'], answer: 0, explanation: 'Drude’s model is a Lorentz oscillator with no restoring force, set by the plasma frequency and a collision rate.' },
      { question: 'Water at microwave frequencies is usually modelled as…', options: ['A Debye medium that relaxes over about 8 ps', 'A Drude metal', 'A lossless dielectric with ε = 80', 'A Lorentz oscillator in the ultraviolet'], answer: 0, explanation: 'Its polar molecules turn to follow the field against friction, giving an absorption peak near 19 GHz.' },
      { question: 'In the auxiliary differential equation method the Drude current J is stored…', options: ['At the E positions and at the half time steps', 'At the H positions and whole time steps', 'Only in the frequency domain', 'Once for the whole metal'], answer: 0, explanation: 'Like H it sits at the half steps, so the update J from E^n, then E from J^(n+1/2), stays centred.' },
      { question: 'With the time factor e^(−iωt), a lossy material has…', options: ['Im ε > 0', 'Im ε < 0', 'Re ε < 0', 'Im ε = 0'], answer: 0, explanation: 'The convention used by Johnson and Christy and most optics; engineers using e^(jωt) see the opposite sign.' },
      { question: 'The Drude ADE adds what to the 1D stability condition?', options: ['(ωpΔt/2)²: S² + (ωpΔt/2)² ≤ ε∞', 'Nothing at all', 'A factor of 2 in S', 'A condition on γ only'], answer: 0, explanation: 'For real metals ωpΔt is about 0.02 at 1 nm cells, so the extra term is negligible.' },
      { question: 'The grid’s Drude metal is exact except that ω is replaced by…', options: ['Ω = (2/Δt) sin(ωΔt/2)', 'ω/2', 'ωΔt', 'The plasma frequency'], answer: 0, explanation: 'So the numerical permittivity differs from the real one by order (ωΔt)², tiny at visible frequencies.' },
      { question: 'Halving the cells of the silver film simulation reduced the error by about…', options: ['4 times', '2 times', '16 times', 'Not at all'], answer: 0, explanation: 'Both the Yee scheme and the ADE are second-order accurate: 1.6×10⁻³, 4×10⁻⁴, 1×10⁻⁴, 2.8×10⁻⁵ at 4, 2, 1 and 0.5 nm.' },
      { question: 'How thick is the skin depth of silver at 600 nm?', options: ['About 12 nm', 'About 1 nm', 'About 100 nm', 'About 600 nm'], answer: 0, explanation: 'λ/(4πκ) with κ ≈ 4: a 50 nm film transmits about 1 per cent.' },
      { question: 'Why does a Drude model fail for silver below about 450 nm?', options: ['Electrons from the filled d band start to be excited, which a free-electron model leaves out', 'The FDTD grid is too coarse there', 'Silver is transparent there', 'The time step must be shorter'], answer: 0, explanation: 'These interband transitions need Lorentz terms, the subject of Part 9.' }
    ]);
  };
})();
