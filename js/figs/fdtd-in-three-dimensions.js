/* ==========================================================================
   RNLearn — Maxwell on a Grid | FDTD in Three Dimensions, Part 7
   ========================================================================== */
(function () {
  'use strict';

  var SER_PART = 7;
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
     Figure: the 3D Yee cube
     ----------------------------------------------------------------------- */
  FIG['fig-fdtd7-cube'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var NAMES = ['Ex', 'Ey', 'Ez', 'Hx', 'Hy', 'Hz'], sel = 2, az = 32;
    // one instance of each component on the drawn cube, and the four neighbours its update uses
    var POS = {
      Ex: [0.5, 0, 1], Ey: [1, 0.5, 1], Ez: [1, 0, 0.5],
      Hx: [1, 0.5, 0.5], Hy: [0.5, 0, 0.5], Hz: [0.5, 0.5, 1]
    };
    var AX = { x: 0, y: 1, z: 2 };
    var LOOP = {   // [component, offset] pairs, in order around the loop
      Ex: [['Hz', [0, -0.5, 0]], ['Hy', [0, 0, 0.5]], ['Hz', [0, 0.5, 0]], ['Hy', [0, 0, -0.5]]],
      Ey: [['Hx', [0, 0, -0.5]], ['Hz', [0.5, 0, 0]], ['Hx', [0, 0, 0.5]], ['Hz', [-0.5, 0, 0]]],
      Ez: [['Hy', [-0.5, 0, 0]], ['Hx', [0, -0.5, 0]], ['Hy', [0.5, 0, 0]], ['Hx', [0, 0.5, 0]]],
      Hx: [['Ey', [0, 0, -0.5]], ['Ez', [0, 0.5, 0]], ['Ey', [0, 0, 0.5]], ['Ez', [0, -0.5, 0]]],
      Hy: [['Ez', [-0.5, 0, 0]], ['Ex', [0, 0, 0.5]], ['Ez', [0.5, 0, 0]], ['Ex', [0, 0, -0.5]]],
      Hz: [['Ex', [0, -0.5, 0]], ['Ey', [0.5, 0, 0]], ['Ex', [0, 0.5, 0]], ['Ey', [-0.5, 0, 0]]]
    };
    var EQ = {
      Ex: ['ε ∂Ex/∂t = ∂Hz/∂y − ∂Hy/∂z', 'Ex(i+½, j, k) changes by the curl of H around the x-directed edge: Hz above and below it in y, Hy in front of and behind it in z.'],
      Ey: ['ε ∂Ey/∂t = ∂Hx/∂z − ∂Hz/∂x', 'Ey(i, j+½, k) is ringed by Hx (offset in z) and Hz (offset in x).'],
      Ez: ['ε ∂Ez/∂t = ∂Hy/∂x − ∂Hx/∂y', 'Ez(i, j, k+½) is ringed by Hy (offset in x) and Hx (offset in y): the same update as the 2D TM grid of Part 6.'],
      Hx: ['∂Hx/∂t = −(∂Ez/∂y − ∂Ey/∂z)', 'Hx(i, j+½, k+½) sits at the centre of a face normal to x, ringed by the four E components on that face’s edges.'],
      Hy: ['∂Hy/∂t = −(∂Ex/∂z − ∂Ez/∂x)', 'Hy(i+½, j, k+½) sits at the centre of a face normal to y, ringed by Ex and Ez on its edges.'],
      Hz: ['∂Hz/∂t = −(∂Ey/∂x − ∂Ex/∂y)', 'Hz(i+½, j+½, k) sits at the centre of a face normal to z, ringed by Ex and Ey: the same update as the 2D TE grid of Part 6.']
    };
    var tabs = buttons(container, NAMES, function (i) { sel = i; tabs(i); draw(); });
    tabs(sel);
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'fd7-az', label: 'Turn the cube', min: 5, max: 85, step: 1, value: az, unit: '°', onChange: function (v) { az = v; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), name = NAMES[sel];
      var A = newSVG(svgWrap, container, 360, 'A Yee cube with the six field components; the selected one is ringed by four components of the other field'), svg = A.svg, W = A.W, fs = A.fs;
      var ca = Math.cos(az * Math.PI / 180), sa = Math.sin(az * Math.PI / 180), ce_ = Math.cos(34 * Math.PI / 180), se_ = Math.sin(34 * Math.PI / 180), sc = Math.min(W * 0.3, 115);
      var cx0 = 0;
      function P(p) {                       // turn about z by az, then look down from 34 degrees
        var x = p[0] - 0.5, y = p[1] - 0.5, z = p[2] - 0.5;
        var u = x * ca - y * sa, d = x * sa + y * ca;
        return [cx0 + sc * u, 180 - sc * (z * ce_ + d * se_)];
      }
      // centre the drawing on the cube together with the selected loop
      var keyPts = [[0, 0, 0], [1, 1, 1], [1, 0, 0], [0, 1, 0], [1, 0, 1], [0, 1, 1]].concat(LOOP[name].map(function (q) { return [POS[name][0] + q[1][0], POS[name][1] + q[1][1], POS[name][2] + q[1][2]]; }));
      var xs_ = keyPts.map(function (q) { return P(q)[0]; });
      cx0 = W / 2 - (Math.max.apply(null, xs_) + Math.min.apply(null, xs_)) / 2;
      function line(a, b, attrs) { var p = P(a), q = P(b); var o = { x1: p[0], y1: p[1], x2: q[0], y2: q[1] }; for (var k in attrs) o[k] = attrs[k]; return el('line', o, svg); }
      // the cube's edges
      var cs = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]];
      [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]].forEach(function (e) {
        line(cs[e[0]], cs[e[1]], { stroke: c.faint, 'stroke-width': 1.2 });
      });
      var defs = el('defs', {}, svg);
      [['r', RED], ['b', BLUE], ['rf', RED], ['bf', BLUE]].forEach(function (m) {
        var mk = el('marker', { id: 'fd7a' + m[0], viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' }, defs);
        el('path', { d: 'M0,0 L10,5 L0,10 z', fill: m[1], opacity: m[0].length > 1 ? 0.35 : 1 }, mk);
      });
      function arrow(comp, p, strong, faint) {
        var ax = AX[comp[1]], e = comp[0] === 'E', a = p.slice(), b = p.slice(), L = strong ? 0.2 : 0.14;
        a[ax] -= L; b[ax] += L;
        var col = e ? RED : BLUE;
        line(a, b, { stroke: col, 'stroke-width': strong ? 3.2 : 2, opacity: faint ? 0.3 : 1, 'marker-end': 'url(#fd7a' + (e ? 'r' : 'b') + (faint ? 'f' : '') + ')' });
        var q = P(p);
        el('circle', { cx: q[0], cy: q[1], r: strong ? 4.5 : 3, fill: col, opacity: faint ? 0.3 : 1 }, svg);
        return q;
      }
      // every component on the cube, faint
      [0, 1].forEach(function (s) { [0, 1].forEach(function (t) {
        arrow('Ex', [0.5, s, t], false, true); arrow('Ey', [s, 0.5, t], false, true); arrow('Ez', [s, t, 0.5], false, true);
      }); });
      [0, 1].forEach(function (s) { arrow('Hx', [s, 0.5, 0.5], false, true); arrow('Hy', [0.5, s, 0.5], false, true); arrow('Hz', [0.5, 0.5, s], false, true); });
      // the selected component and its loop
      var p0 = POS[name], pts = LOOP[name].map(function (q) { return [q[0], [p0[0] + q[1][0], p0[1] + q[1][1], p0[2] + q[1][2]]]; });
      var poly2 = pts.map(function (q) { return P(q[1]); });
      el('polygon', { points: poly2.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' '), fill: name[0] === 'E' ? 'rgba(37,99,235,0.08)' : 'rgba(220,38,38,0.08)', stroke: c.ink2, 'stroke-dasharray': '4 3' }, svg);
      var cen = P(p0);
      pts.forEach(function (q) {                 // labels pushed outward from the centre of the loop
        var inside = q[1].every(function (v) { return v >= -1e-9 && v <= 1 + 1e-9; });
        var s = arrow(q[0], q[1], true, false), dx = s[0] - cen[0], dy = s[1] - cen[1], L = Math.hypot(dx, dy) || 1;
        var lx = s[0] + 16 * dx / L, ly = s[1] + 16 * dy / L + 4, lab = q[0] + (inside ? '' : W < 480 ? ' (next)' : ' (next cell)');
        var anc = dx > 4 ? 'start' : dx < -4 ? 'end' : 'middle', wd = lab.length * fs(10) * 0.56;   // keep the label inside the figure
        if (anc === 'start' && lx + wd > W - 4) { anc = 'end'; lx = W - 4; }
        if (anc === 'end' && lx - wd < 4) { anc = 'start'; lx = 4; }
        txt(svg, lx, ly, lab, { anchor: anc, size: fs(10), fill: q[0][0] === 'E' ? RED : BLUE, weight: 600 });
      });
      arrow(name, p0, true, false);
      var tip = p0.slice(); tip[AX[name[1]]] += 0.3; var tq = P(tip);
      txt(svg, tq[0] + 8, tq[1] - 4, name, { anchor: 'start', size: fs(12), fill: name[0] === 'E' ? RED : BLUE, weight: 700 });
      // axes
      var o = [-0.35, -0.35, -0.1];
      [['x', [0.35, 0, 0]], ['y', [0, 0.35, 0]], ['z', [0, 0, 0.35]]].forEach(function (a) {
        var b = [o[0] + a[1][0], o[1] + a[1][1], o[2] + a[1][2]];
        line(o, b, { stroke: c.muted, 'stroke-width': 1.2 });
        var q = P(b); txt(svg, q[0], q[1] - 4, a[0], { size: fs(10), fill: c.muted, italic: true });
      });
      out.innerHTML = '<strong>Update of ' + name + ':</strong> ' + EQ[name][0] + '. ' + EQ[name][1] +
        NOTE + 'Red arrows are electric components, on the edges of the cube; blue arrows are magnetic, at the centres of the faces. Faint arrows are the other components of this cube; “next cell” (or “next”) marks neighbours that belong to the adjacent cube.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     A small 3D Yee engine on flat typed arrays (index (i*ny + j)*nz + k)
     ----------------------------------------------------------------------- */
  function Grid3(nx, ny, nz) {   // a box of nx*ny*nz cells, metal walls on the outside
    var g = { nx: nx, ny: ny, nz: nz };
    g.ex = new Float64Array(nx * (ny + 1) * (nz + 1)); g.ey = new Float64Array((nx + 1) * ny * (nz + 1)); g.ez = new Float64Array((nx + 1) * (ny + 1) * nz);
    g.hx = new Float64Array((nx + 1) * ny * nz); g.hy = new Float64Array(nx * (ny + 1) * nz); g.hz = new Float64Array(nx * ny * (nz + 1));
    return g;
  }
  // index helpers for each component's array shape
  function ixEx(g, i, j, k) { return (i * (g.ny + 1) + j) * (g.nz + 1) + k; }
  function ixEy(g, i, j, k) { return (i * g.ny + j) * (g.nz + 1) + k; }
  function ixEz(g, i, j, k) { return (i * (g.ny + 1) + j) * g.nz + k; }
  function stepH(g, S) {
    var nx = g.nx, ny = g.ny, nz = g.nz, ex = g.ex, ey = g.ey, ez = g.ez, hx = g.hx, hy = g.hy, hz = g.hz, i, j, k, p;
    for (i = 0; i <= nx; i++) for (j = 0; j < ny; j++) for (k = 0; k < nz; k++) {
      p = (i * ny + j) * nz + k;
      hx[p] -= S * ((ez[(i * (ny + 1) + j + 1) * nz + k] - ez[(i * (ny + 1) + j) * nz + k]) - (ey[(i * ny + j) * (nz + 1) + k + 1] - ey[(i * ny + j) * (nz + 1) + k]));
    }
    for (i = 0; i < nx; i++) for (j = 0; j <= ny; j++) for (k = 0; k < nz; k++) {
      p = (i * (ny + 1) + j) * nz + k;
      hy[p] -= S * ((ex[(i * (ny + 1) + j) * (nz + 1) + k + 1] - ex[(i * (ny + 1) + j) * (nz + 1) + k]) - (ez[((i + 1) * (ny + 1) + j) * nz + k] - ez[(i * (ny + 1) + j) * nz + k]));
    }
    for (i = 0; i < nx; i++) for (j = 0; j < ny; j++) for (k = 0; k <= nz; k++) {
      p = (i * ny + j) * (nz + 1) + k;
      hz[p] -= S * ((ey[((i + 1) * ny + j) * (nz + 1) + k] - ey[(i * ny + j) * (nz + 1) + k]) - (ex[(i * (ny + 1) + j + 1) * (nz + 1) + k] - ex[(i * (ny + 1) + j) * (nz + 1) + k]));
    }
  }
  function stepE(g, S) {
    var nx = g.nx, ny = g.ny, nz = g.nz, ex = g.ex, ey = g.ey, ez = g.ez, hx = g.hx, hy = g.hy, hz = g.hz, i, j, k;
    for (i = 0; i < nx; i++) for (j = 1; j < ny; j++) for (k = 1; k < nz; k++)
      ex[(i * (ny + 1) + j) * (nz + 1) + k] += S * ((hz[(i * ny + j) * (nz + 1) + k] - hz[(i * ny + j - 1) * (nz + 1) + k]) - (hy[(i * (ny + 1) + j) * nz + k] - hy[(i * (ny + 1) + j) * nz + k - 1]));
    for (i = 1; i < nx; i++) for (j = 0; j < ny; j++) for (k = 1; k < nz; k++)
      ey[(i * ny + j) * (nz + 1) + k] += S * ((hx[(i * ny + j) * nz + k] - hx[(i * ny + j) * nz + k - 1]) - (hz[(i * ny + j) * (nz + 1) + k] - hz[((i - 1) * ny + j) * (nz + 1) + k]));
    for (i = 1; i < nx; i++) for (j = 1; j < ny; j++) for (k = 0; k < nz; k++)
      ez[(i * (ny + 1) + j) * nz + k] += S * ((hy[(i * (ny + 1) + j) * nz + k] - hy[((i - 1) * (ny + 1) + j) * nz + k]) - (hx[(i * ny + j) * nz + k] - hx[(i * ny + j - 1) * nz + k]));
  }

  /* -----------------------------------------------------------------------
     Figure: ringing a metal box
     ----------------------------------------------------------------------- */
  function cavityModes(nx, ny, nz, S, fmax) {
    var out = [];
    for (var m = 0; m < nx; m++) for (var p = 0; p < ny; p++) for (var q = 0; q < nz; q++) {
      if ((m === 0) + (p === 0) + (q === 0) > 1) continue;
      var kx = Math.PI * m / nx, ky = Math.PI * p / ny, kz = Math.PI * q / nz;
      var fe = Math.sqrt(kx * kx + ky * ky + kz * kz) / (2 * Math.PI);
      var s2 = Math.pow(Math.sin(kx / 2), 2) + Math.pow(Math.sin(ky / 2), 2) + Math.pow(Math.sin(kz / 2), 2), a = S * Math.sqrt(s2);
      var fg = a <= 1 ? 2 * Math.asin(a) / (2 * Math.PI * S) : NaN;
      if (fe < fmax) out.push({ fe: fe, fg: fg, idx: [m, p, q] });
    }
    out.sort(function (a, b) { return a.fe - b.fe; });
    var u = [];
    out.forEach(function (o) { if (!u.length || Math.abs(o.fe - u[u.length - 1].fe) > 1e-9) u.push(o); });
    return u;
  }
  function runCavity(scale, sFrac, steps) {
    var nx = Math.round(21 * scale), ny = Math.round(17 * scale), nz = Math.round(13 * scale), S = sFrac / Math.sqrt(3);
    var g = Grid3(nx, ny, nz), rec = new Float64Array(steps), blew = -1;
    var src = [Math.round(nx * 0.62), Math.round(ny * 0.65), Math.round(nz * 0.62)], pr = [Math.round(nx * 0.24), Math.round(ny * 0.24), Math.round(nz * 0.23)];
    var w0 = 3 * 21 / nx;              // pulse width in steps, scaled with the box
    for (var n = 0; n < steps; n++) {
      stepH(g, S); stepE(g, S);
      var t = (n - 4 * w0) / w0, v = -2 * t * Math.exp(-t * t);
      g.ex[ixEx(g, src[0], src[1], src[2])] += v; g.ey[ixEy(g, src[0], src[1], src[2])] += v; g.ez[ixEz(g, src[0], src[1], src[2])] += v;
      rec[n] = g.ex[ixEx(g, pr[0], pr[1], pr[2])] + g.ey[ixEy(g, pr[0], pr[1], pr[2])] + g.ez[ixEz(g, pr[0], pr[1], pr[2])];
      if (!(Math.abs(rec[n]) < 1e6)) { blew = n; break; }
    }
    var smax = Math.pow(Math.sin(Math.PI * (nx - 1) / (2 * nx)), 2) + Math.pow(Math.sin(Math.PI * (ny - 1) / (2 * ny)), 2) + Math.pow(Math.sin(Math.PI * (nz - 1) / (2 * nz)), 2);
    return { nx: nx, ny: ny, nz: nz, S: S, rec: rec, blew: blew, steps: steps, lim: Math.sqrt(3 / smax) };   // lim: this box's true limit on S√3
  }
  function dftMag(rec, S, f) {     // |sum w(n) rec(n) e^{-2 pi i f n S}| with a Blackman window
    var N = rec.length, re = 0, im = 0, c = Math.cos(2 * Math.PI * f * S), s = Math.sin(2 * Math.PI * f * S), cr = 1, ci = 0;
    for (var n = 0; n < N; n++) {
      var w = 0.42 - 0.5 * Math.cos(2 * Math.PI * n / (N - 1)) + 0.08 * Math.cos(4 * Math.PI * n / (N - 1)), v = w * rec[n];
      re += v * cr; im -= v * ci;
      var t = cr * c - ci * s; ci = cr * s + ci * c; cr = t;
    }
    return Math.hypot(re, im);
  }
  FIG['fig-fdtd7-cavity'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var scale = 1, sFrac = 0.866, STEPS = 8192, res = null;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'fd7-scale', label: 'Cells along the longest side', min: 8, max: 30, step: 1, value: 21, unit: '', onChange: function (v) { scale = v / 21; redraw(); } });
    FIG.slider(ctr, { id: 'fd7-s', label: 'Courant number S × √3', min: 0.3, max: 1.03, step: 0.01, value: sFrac, unit: '', onChange: function (v) { sFrac = v; redraw(); } });
    var out = readout(container);
    var redraw = debounce(function () { out.innerHTML = 'Running the 3D simulation…'; setTimeout(function () { res = null; draw(); }, 20); }, 200);
    function draw() {
      var c = C();
      if (!res) { var t0 = performance.now(); res = runCavity(scale, sFrac, STEPS); res.ms = performance.now() - t0; }
      var r = res, NX = r.nx, fmax = 0.75 * 21 / NX * 0.1;
      var modes = cavityModes(r.nx, r.ny, r.nz, r.S, fmax);
      var A = newSVG(svgWrap, container, 290, 'Spectrum of the field in a metal box, with the exact mode frequencies marked'), svg = A.svg, W = A.W, fs = A.fs;
      var o = { L: 52, R: W - 12, T: 12, B: 240, x0: 0, x1: fmax, y0: 1e-5, y1: 2, logY: true, yt: [[1e-4, '10⁻⁴'], [1e-2, '10⁻²'], [1, '1']], xl: 'frequency (c / cell)', yl: 'spectrum' };
      var ax = axes(svg, c, fs, o), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      if (r.blew >= 0) {
        txt(svg, (o.L + o.R) / 2, (o.T + o.B) / 2, 'The simulation exploded after ' + r.blew + ' steps', { size: fs(13), fill: RED, weight: 700 });
        out.innerHTML = 'Grid ' + r.nx + ' × ' + r.ny + ' × ' + r.nz + ' cells at <strong>S = ' + fmt(r.S, 3) + '</strong>, above the 3D limit 1/√3 = 0.577. The field grew past 10⁶ after <strong>' + r.blew + '</strong> steps.' +
          NOTE + 'The fastest-growing pattern is the box’s nearest approach to a checkerboard, which flips sign in every cell. A box this size can hold only an approximate checkerboard, so its true limit is S√3 < ' + fmt(r.lim, 3) + ', a little above 1.</span>';
        return;
      }
      var NP = 700, spec = [], mx = 0, k;
      for (k = 0; k < NP; k++) { var f = fmax * (k + 0.5) / NP, v = dftMag(r.rec, r.S, f); spec.push([f, v]); mx = Math.max(mx, v); }
      modes.forEach(function (m) { el('line', { x1: ax.X(m.fe), y1: o.T, x2: ax.X(m.fe), y2: o.B, stroke: c.ink, 'stroke-dasharray': '2 3', 'stroke-width': 1 }, g); });
      poly(g, spec.map(function (p) { return [p[0], Math.max(1e-5, p[1] / mx)]; }), ax.X, ax.Y, { stroke: RED, 'stroke-width': 1.4 });
      legend(svg, [['FDTD spectrum', RED], ['exact mode frequencies', c.ink, '2 3']], o.L + 12, o.T + 14, fs, c);
      // measure the lowest five modes precisely
      var rows = [];
      modes.slice(0, 5).forEach(function (m) {
        var best = -1, bf = 0, df = 1 / (STEPS * r.S) / 8, v0, v1, v2;
        for (var q = -24; q <= 24; q++) { var ff = m.fg + q * df, vv = dftMag(r.rec, r.S, ff); if (vv > best) { best = vv; bf = ff; } }
        v0 = Math.log(dftMag(r.rec, r.S, bf - df)); v1 = Math.log(best); v2 = Math.log(dftMag(r.rec, r.S, bf + df));
        var fm = bf + 0.5 * (v0 - v2) / (v0 - 2 * v1 + v2) * df;
        rows.push(m.idx.join(',') + ': FDTD ' + fmt(fm, 5) + ', grid formula ' + fmt(m.fg, 5) + ', exact ' + fmt(m.fe, 5) + ' (' + (100 * (fm / m.fe - 1) >= 0 ? '+' : '') + fmt(100 * (fm / m.fe - 1), 2) + '%)');
      });
      var over = sFrac > 1 ? '<strong>S is above 1/√3 but this run is stable:</strong> a box this small cannot hold a full checkerboard, so its true limit is S√3 < ' + fmt(r.lim, 3) + '. ' : '';
      out.innerHTML = over + 'Grid ' + r.nx + ' × ' + r.ny + ' × ' + r.nz + ' cells, S = ' + fmt(r.S, 3) + ', ' + STEPS + ' steps in ' + Math.round(r.ms) + ' ms. Lowest modes (m,p,q), frequencies in c/cell:<br>' + rows.join('<br>') +
        NOTE + 'The FDTD peaks sit on the grid formula, the 3D numerical dispersion relation, and below the exact values: the grid slows waves. Make the box coarser, or lower S, and the shift grows. Push S × √3 above 1 and the run explodes.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: what a 3D run costs
     ----------------------------------------------------------------------- */
  var BENCH = null;
  function benchmark() {          // million cell-updates per second in this browser (double precision)
    if (BENCH) return BENCH;
    var g = Grid3(40, 40, 40), n = 0, t0 = performance.now(), i;
    for (i = 0; i < g.ex.length; i++) g.ex[i] = Math.sin(i);
    stepH(g, 0.5); stepE(g, 0.5);
    t0 = performance.now();
    while (performance.now() - t0 < 250 || n < 3) { stepH(g, 0.5); stepE(g, 0.5); n++; }
    BENCH = 64000 * n / (performance.now() - t0) / 1e3;
    return BENCH;
  }
  FIG['fig-fdtd7-cost'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var PRE = {
      bead: { label: 'Glass bead, 633 nm across, in air', size: [1500, 1500, 1500], cell: 20, fs: 60, sym: 2 },
      ag: { label: 'Silver sphere, 60 nm, in water', size: [300, 300, 300], cell: 1, fs: 60, sym: 2 },
      glad: { label: 'Unit cell of a GLAD silver nanorod array', size: [200, 200, 1200], cell: 2, fs: 100, sym: 1 },
      chip: { label: 'A 5 × 5 µm patch of a SERS chip, 2 µm deep', size: [5000, 5000, 2000], cell: 5, fs: 150, sym: 0 }
    };
    var pre = 'glad', cell = PRE[pre].cell, sym = PRE[pre].sym, bytes = 4;
    var ctr = div('fig-controls', container);
    FIG.select(ctr, { id: 'fd7-pre', label: 'Problem', value: pre, options: Object.keys(PRE).map(function (k) { return { value: k, label: PRE[k].label }; }), onChange: function (v) { pre = v; cell = PRE[v].cell; sym = PRE[v].sym; slC.setValue(cell); selS.value = String(sym); draw(); } });
    var slC = FIG.slider(ctr, { id: 'fd7-cell', label: 'Cell size', min: 0.5, max: 25, step: 0.5, value: cell, unit: 'nm', onChange: function (v) { cell = v; draw(); } });
    FIG.select(ctr, { id: 'fd7-sym', label: 'Mirror symmetry used', value: String(sym), options: [{ value: '0', label: 'None (whole problem)' }, { value: '1', label: 'One mirror plane (half)' }, { value: '2', label: 'Two mirror planes (quarter)' }], onChange: function (v) { sym = parseInt(v, 10); draw(); } });
    var selS = ctr.querySelector('#fd7-sym');
    FIG.select(ctr, { id: 'fd7-prec', label: 'Precision', value: '4', options: [{ value: '4', label: 'Single (4 bytes a number)' }, { value: '8', label: 'Double (8 bytes)' }], onChange: function (v) { bytes = parseInt(v, 10); draw(); } });
    var svgWrap = div('', container), out = readout(container);
    function cost(cl) {
      var P = PRE[pre], npml = 10, cells = 1;
      P.size.forEach(function (s) { cells *= Math.ceil(s / cl) + 2 * npml; });
      cells /= Math.pow(2, sym);
      var dt = 0.99 * cl * 1e-9 / (2.998e8 * Math.sqrt(3)), steps = P.fs * 1e-15 / dt;
      return { cells: cells, steps: steps, mem: cells * 6 * bytes, work: cells * steps };
    }
    function bigN(v) { return v < 1e5 ? Math.round(v).toLocaleString('en') : sciFmt(v, 1); }
    function human(sec) { return sec < 1 ? '<1 s' : sec < 120 ? Math.round(sec) + ' s' : sec < 7200 ? fmt(sec / 60, 0) + ' min' : sec < 172800 ? fmt(sec / 3600, 1) + ' h' : fmt(sec / 86400, 1) + ' days'; }
    function bytesH(b) { return b < 1e9 ? fmt(b / 1e6, 0) + ' MB' : b < 1e12 ? fmt(b / 1e9, 1) + ' GB' : fmt(b / 1e12, 1) + ' TB'; }
    function draw() {
      var c = C(), rate = benchmark() * 1e6, numpy = (bytes === 4 ? 59 : 16) * 1e6, q = cost(cell);
      var A = newSVG(svgWrap, container, 270, 'Run time of a 3D FDTD simulation against cell size, on log scales'), svg = A.svg, W = A.W, fs = A.fs;
      var xs = [], k;
      for (k = 0; k <= 60; k++) xs.push(0.5 * Math.pow(50, k / 60));
      var ys = xs.map(function (x) { return cost(x).work / rate; });
      var o = { L: 58, R: W - 14, T: 12, B: 222, x0: 0.5, x1: 25, y0: 1, y1: 1e8, logX: true, logY: true,
        xt: [[0.5, '0.5'], [1, '1'], [2, '2'], [5, '5'], [10, '10'], [20, '20']], yt: [[1, '1 s'], [60, '1 min'], [3600, '1 h'], [86400, '1 day'], [3.15e7, '1 yr']], xl: 'cell size (nm)', yl: 'run time in your browser' };
      var ax = axes(svg, c, fs, o), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      poly(g, xs.map(function (x, i) { return [x, Math.max(1, ys[i])]; }), ax.X, ax.Y, { stroke: TEAL, 'stroke-width': 2 });
      var t = q.work / rate;
      el('circle', { cx: ax.X(cell), cy: ax.Y(Math.max(1, Math.min(1e8, t))), r: 6, fill: RED }, g);
      out.innerHTML = PRE[pre].label + ', ' + PRE[pre].size.join(' × ') + ' nm plus a 10-cell CPML, ' + fmt(cell, 1) + ' nm cells, ' + PRE[pre].fs + ' fs of light: <strong>' + bigN(q.cells) + '</strong> cells' + (sym ? ' after symmetry' : '') + ', <strong>' + bytesH(q.mem) + '</strong> for the six fields, <strong>' + bigN(q.steps) + '</strong> steps.<br>' +
        'Run time in your browser (' + fmt(rate / 1e6, 0) + ' million cell-updates per second, measured just now): <strong>' + human(t) + '</strong>. With NumPy in ' + (bytes === 4 ? 'single' : 'double') + ' precision at the speed measured in this part (' + numpy / 1e6 + ' million per second): <strong>' + human(q.work / numpy) + '</strong>.' +
        NOTE + 'Halve the cell and the cells go up 8 times and the steps 2 times, because the Courant limit ties Δt to the cell: run time grows as 1/Δ⁴. Material and boundary arrays roughly double the memory shown.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  function rgbOf(hex) { var m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(hex || ''); return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : [255, 255, 255]; }

  /* -----------------------------------------------------------------------
     A sphere in the browser: quarter-grid 3D FDTD with TF/SF and CPML,
     against Mie theory
     ----------------------------------------------------------------------- */
  function sphBessel(nmax, x) {   // j_n, y_n and their derivatives for real x > 0, n = 0..nmax
    var j = new Float64Array(nmax + 2), y = new Float64Array(nmax + 2), n;
    var start = nmax + 20 + Math.ceil(x), jp = 0, jc = 1e-30, jm;
    for (n = start; n >= 1; n--) { jm = (2 * n + 1) / x * jc - jp; jp = jc; jc = jm; if (n - 1 <= nmax + 1) j[n - 1] = jc; if (Math.abs(jc) > 1e250) { jc *= 1e-250; jp *= 1e-250; for (var q = n - 1; q <= nmax + 1; q++) j[q] *= 1e-250; } }
    var j0 = Math.sin(x) / x, j1 = Math.sin(x) / (x * x) - Math.cos(x) / x;
    var norm = Math.abs(j0) > Math.abs(j1) ? j0 / j[0] : j1 / j[1];   // normalise on the larger
    for (n = 0; n <= nmax + 1; n++) j[n] *= norm;
    y[0] = -Math.cos(x) / x; y[1] = -Math.cos(x) / (x * x) - Math.sin(x) / x;
    for (n = 1; n <= nmax; n++) y[n + 1] = (2 * n + 1) / x * y[n] - y[n - 1];
    var dj = new Float64Array(nmax + 1), dy = new Float64Array(nmax + 1);
    dj[0] = -j[1]; dy[0] = -y[1];
    for (n = 1; n <= nmax; n++) { dj[n] = j[n - 1] - (n + 1) / x * j[n]; dy[n] = y[n - 1] - (n + 1) / x * y[n]; }
    return { j: j, y: y, dj: dj, dy: dy };
  }
  function cdiv(a, b) { var d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; }
  function cmul(a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; }
  function mieCoef(m, x) {
    var N = Math.round(x + 4 * Math.pow(x, 1 / 3) + 6), A = sphBessel(N, x), B = sphBessel(N, m * x), an = [], bn = [];
    for (var n = 1; n <= N; n++) {
      var psi = x * A.j[n], dpsi = A.j[n] + x * A.dj[n], psm = m * x * B.j[n], dpsm = B.j[n] + m * x * B.dj[n];
      var xi = [x * A.j[n], x * A.y[n]], dxi = [A.j[n] + x * A.dj[n], A.y[n] + x * A.dy[n]];
      an.push(cdiv([m * psm * dpsi - psi * dpsm, 0], [m * psm * dxi[0] - xi[0] * dpsm, m * psm * dxi[1] - xi[1] * dpsm]));
      bn.push(cdiv([psm * dpsi - m * psi * dpsm, 0], [psm * dxi[0] - m * xi[0] * dpsm, psm * dxi[1] - m * xi[1] * dpsm]));
    }
    return { a: an, b: bn, N: N };
  }
  // Scattered E of Mie theory at (x, y, z) in units of 1/k, for a time factor e^{+jwt} (the FDTD one)
  function mieField(cf, x, y, z) {
    var r = Math.sqrt(x * x + y * y + z * z), mu = z / r, st = Math.sqrt(Math.max(0, 1 - mu * mu)), ph = Math.atan2(y, x), cp = Math.cos(ph), sp = Math.sin(ph);
    var B = sphBessel(cf.N, r), Er = [0, 0], Et = [0, 0], Ep = [0, 0], p0 = 0, p1 = 1, ipow = [[0, 1], [-1, 0], [0, -1], [1, 0]];
    for (var n = 1; n <= cf.N; n++) {
      if (n > 1) { var t = ((2 * n - 1) * mu * p1 - n * p0) / (n - 1); p0 = p1; p1 = t; }
      var tau = n * mu * p1 - (n + 1) * p0, zn = [B.j[n], B.y[n]], dz = [B.j[n] + r * B.dj[n], B.y[n] + r * B.dy[n]];
      var En = cmul(ipow[(n - 1) % 4], [(2 * n + 1) / (n * (n + 1)), 0]), ia = cmul([0, 1], cf.a[n - 1]), b = cf.b[n - 1];
      var t1 = cmul(cmul(En, ia), zn), t2 = cmul(cmul(En, ia), dz), t3 = cmul(cmul(En, b), zn);
      Er[0] += t1[0] * cp * n * (n + 1) * st * p1 / r; Er[1] += t1[1] * cp * n * (n + 1) * st * p1 / r;
      Et[0] += t2[0] * cp * tau / r - t3[0] * cp * p1; Et[1] += t2[1] * cp * tau / r - t3[1] * cp * p1;
      Ep[0] += -t2[0] * sp * p1 / r + t3[0] * sp * tau; Ep[1] += -t2[1] * sp * p1 / r + t3[1] * sp * tau;
    }
    var ex = [Er[0] * st * cp + Et[0] * mu * cp - Ep[0] * sp, Er[1] * st * cp + Et[1] * mu * cp - Ep[1] * sp];
    var ez = [Er[0] * mu - Et[0] * st, Er[1] * mu - Et[1] * st];
    return { ex: [ex[0], -ex[1]], ez: [ez[0], -ez[1]] };   // complex conjugate: e^{-iwt} -> e^{+jwt}
  }
  function sphereFDTD(lam, nIdx, ka) {
    var S = 0.5, npml = 8, a = ka * lam / (2 * Math.PI), bx = Math.ceil(1.2 * a);
    var R = Math.max(2 * a, Math.SQRT2 * bx + 1.5), X = Math.ceil(R) + 4 + npml;   // R: the circle we compare on, outside the box
    var lo = [0, -1, -X], nx = X, ny = X + 1, nz = 2 * X, g = Grid3(nx, ny, nz), i, j, k, p;
    function prof(lo_, open, half) {
      var n = (lo_ === 0 || lo_ === -1 ? X - lo_ : 2 * X) + (half ? 0 : 1), b = new Float64Array(n), aa = new Float64Array(n);
      for (var q = 0; q < n; q++) {
        var pos = lo_ + q + (half ? 0.5 : 0), d = Math.max(0, Math.min(1, (pos - (X - npml)) / npml));
        if (open) d = Math.max(d, Math.max(0, Math.min(1, (lo_ + npml - pos) / npml)));
        var sg = 3.2 * d * d * d, al = d > 0 ? 0.05 * (1 - d) : 0;
        b[q] = Math.exp(-S * (sg + al)); aa[q] = sg > 0 ? sg / (sg + al) * (b[q] - 1) : 0;
      }
      return [b, aa];
    }
    var be = [prof(lo[0], false, false), prof(lo[1], false, false), prof(lo[2], true, false)];
    var bh = [prof(lo[0], false, true), prof(lo[1], false, true), prof(lo[2], true, true)];
    var bex = be[0][0], aex = be[0][1], bey = be[1][0], aey = be[1][1], bez = be[2][0], aez = be[2][1];
    var bhx = bh[0][0], ahx = bh[0][1], bhy = bh[1][0], ahy = bh[1][1], bhz = bh[2][0], ahz = bh[2][1];
    function coef(len, ox, oy, oz, sx, sy, sz) {
      var cc = new Float64Array(len), e2 = nIdx * nIdx;
      for (var ii = 0; ii < sx; ii++) for (var jj = 0; jj < sy; jj++) for (var kk = 0; kk < sz; kk++) {
        var xx = lo[0] + ii + ox, yy = lo[1] + jj + oy, zz = lo[2] + kk + oz;
        cc[(ii * sy + jj) * sz + kk] = xx * xx + yy * yy + zz * zz < a * a ? S / e2 : S;
      }
      return cc;
    }
    var cx = coef(g.ex.length, 0.5, 0, 0, nx, ny + 1, nz + 1), cy = coef(g.ey.length, 0, 0.5, 0, nx + 1, ny, nz + 1), cz = coef(g.ez.length, 0, 0, 0.5, nx + 1, ny + 1, nz);
    var P = {}; ['hxy', 'hxz', 'hyz', 'hyx', 'hzx', 'hzy'].forEach(function (s) { P[s] = new Float64Array(g['h' + s[1]].length); });
    ['exy', 'exz', 'eyz', 'eyx', 'ezx', 'ezy'].forEach(function (s) { P[s] = new Float64Array(g['e' + s[1]].length); });
    var ex = g.ex, ey = g.ey, ez = g.ez, hx = g.hx, hy = g.hy, hz = g.hz, T = Math.round(lam / S), periods = Math.round(9 + 3 * nIdx), steps = periods * T, w = 2 * Math.PI * S / lam;
    var z0 = lo[2] - 1, L1 = 2 * X + steps + 4, ie = new Float64Array(L1), ih = new Float64Array(L1 - 1);
    var NY1 = ny + 1, NZ1 = nz + 1;
    var Fy = { exr: new Float64Array(nx * NZ1), exi: new Float64Array(nx * NZ1), ezr: new Float64Array((nx + 1) * nz), ezi: new Float64Array((nx + 1) * nz) };
    var Fx = { r: new Float64Array(NY1 * NZ1), i: new Float64Array(NY1 * NZ1) }, Finc = [0, 0], jy0 = 1, d, ps;
    function kz(zc) { return zc - lo[2]; }
    function ii(zc) { return zc - z0; }
    for (var n = 0; n < steps; n++) {
      for (k = 0; k < L1 - 1; k++) ih[k] -= S * (ie[k + 1] - ie[k]);
      // H updates with CPML
      for (i = 0; i <= nx; i++) for (j = 0; j < ny; j++) for (k = 0; k < nz; k++) {
        p = (i * ny + j) * nz + k;
        var dyz = ez[(i * NY1 + j + 1) * nz + k] - ez[(i * NY1 + j) * nz + k], dzy = ey[(i * ny + j) * NZ1 + k + 1] - ey[(i * ny + j) * NZ1 + k];
        P.hxy[p] = bhy[j] * P.hxy[p] + ahy[j] * dyz; P.hxz[p] = bhz[k] * P.hxz[p] + ahz[k] * dzy;
        hx[p] -= S * ((dyz + P.hxy[p]) - (dzy + P.hxz[p]));
      }
      for (i = 0; i < nx; i++) for (j = 0; j <= ny; j++) for (k = 0; k < nz; k++) {
        p = (i * NY1 + j) * nz + k;
        var dzx = ex[(i * NY1 + j) * NZ1 + k + 1] - ex[(i * NY1 + j) * NZ1 + k], dxz = ez[((i + 1) * NY1 + j) * nz + k] - ez[(i * NY1 + j) * nz + k];
        P.hyz[p] = bhz[k] * P.hyz[p] + ahz[k] * dzx; P.hyx[p] = bhx[i] * P.hyx[p] + ahx[i] * dxz;
        hy[p] -= S * ((dzx + P.hyz[p]) - (dxz + P.hyx[p]));
      }
      for (i = 0; i < nx; i++) for (j = 0; j < ny; j++) for (k = 0; k <= nz; k++) {
        p = (i * ny + j) * NZ1 + k;
        var dxy = ey[((i + 1) * ny + j) * NZ1 + k] - ey[(i * ny + j) * NZ1 + k], dyx = ex[(i * NY1 + j + 1) * NZ1 + k] - ex[(i * NY1 + j) * NZ1 + k];
        P.hzx[p] = bhx[i] * P.hzx[p] + ahx[i] * dxy; P.hzy[p] = bhy[j] * P.hzy[p] + ahy[j] * dyx;
        hz[p] -= S * ((dxy + P.hzx[p]) - (dyx + P.hzy[p]));
      }
      // TF/SF corrections for H, then the PMC mirror at y = 0 (ghost row j = 0 is y = -1/2)
      for (i = 0; i < bx; i++) for (j = jy0; j <= bx - lo[1]; j++) {
        hy[(i * NY1 + j) * nz + kz(-bx - 1)] += S * ie[ii(-bx)];
        hy[(i * NY1 + j) * nz + kz(bx)] -= S * ie[ii(bx)];
      }
      for (i = 0; i < bx; i++) for (k = kz(-bx); k <= kz(bx); k++) hz[(i * ny + (bx - lo[1])) * NZ1 + k] += S * ie[ii(k + lo[2])];
      for (i = 0; i <= nx; i++) for (k = 0; k < nz; k++) hx[(i * ny) * nz + k] = -hx[(i * ny + 1) * nz + k];
      for (i = 0; i < nx; i++) for (k = 0; k <= nz; k++) hz[(i * ny) * NZ1 + k] = -hz[(i * ny + 1) * NZ1 + k];
      for (k = 1; k < L1 - 1; k++) ie[k] -= S * (ih[k] - ih[k - 1]);
      ie[0] = Math.min(1, n / (3 * T)) * Math.sin(w * (n + 1));
      // E updates with CPML
      for (i = 0; i < nx; i++) for (j = 1; j < ny; j++) for (k = 1; k < nz; k++) {
        p = (i * NY1 + j) * NZ1 + k;
        var a1 = hz[(i * ny + j) * NZ1 + k] - hz[(i * ny + j - 1) * NZ1 + k], a2 = hy[(i * NY1 + j) * nz + k] - hy[(i * NY1 + j) * nz + k - 1];
        P.exy[p] = bey[j] * P.exy[p] + aey[j] * a1; P.exz[p] = bez[k] * P.exz[p] + aez[k] * a2;
        ex[p] += cx[p] * ((a1 + P.exy[p]) - (a2 + P.exz[p]));
      }
      for (i = 1; i < nx; i++) for (j = 0; j < ny; j++) for (k = 1; k < nz; k++) {
        p = (i * ny + j) * NZ1 + k;
        var b1 = hx[(i * ny + j) * nz + k] - hx[(i * ny + j) * nz + k - 1], b2 = hz[(i * ny + j) * NZ1 + k] - hz[((i - 1) * ny + j) * NZ1 + k];
        P.eyz[p] = bez[k] * P.eyz[p] + aez[k] * b1; P.eyx[p] = bex[i] * P.eyx[p] + aex[i] * b2;
        ey[p] += cy[p] * ((b1 + P.eyz[p]) - (b2 + P.eyx[p]));
      }
      for (i = 1; i < nx; i++) for (j = 1; j < ny; j++) for (k = 0; k < nz; k++) {
        p = (i * NY1 + j) * nz + k;
        var c1 = hy[(i * NY1 + j) * nz + k] - hy[((i - 1) * NY1 + j) * nz + k], c2 = hx[(i * ny + j) * nz + k] - hx[(i * ny + j - 1) * nz + k];
        P.ezx[p] = bex[i] * P.ezx[p] + aex[i] * c1; P.ezy[p] = bey[j] * P.ezy[p] + aey[j] * c2;
        ez[p] += cz[p] * ((c1 + P.ezx[p]) - (c2 + P.ezy[p]));
      }
      // TF/SF corrections for E
      for (i = 0; i < bx; i++) for (j = jy0; j <= bx - lo[1]; j++) {
        ex[(i * NY1 + j) * NZ1 + kz(-bx)] += S * ih[ii(-bx - 1)];
        ex[(i * NY1 + j) * NZ1 + kz(bx)] -= S * ih[ii(bx)];
      }
      for (j = jy0; j <= bx - lo[1]; j++) for (k = kz(-bx); k < kz(bx); k++) ez[(bx * NY1 + j) * nz + k] += S * ih[ii(k + lo[2])];
      if (n >= steps - 2 * T) {                // running DFT over the last two periods
        var cr = Math.cos(w * (n + 1)), ci = -Math.sin(w * (n + 1));
        for (i = 0; i < nx; i++) for (k = 0; k <= nz; k++) { d = ex[(i * NY1 + jy0) * NZ1 + k]; Fy.exr[i * NZ1 + k] += d * cr; Fy.exi[i * NZ1 + k] += d * ci; }
        for (i = 0; i <= nx; i++) for (k = 0; k < nz; k++) { d = ez[(i * NY1 + jy0) * nz + k]; Fy.ezr[i * nz + k] += d * cr; Fy.ezi[i * nz + k] += d * ci; }
        for (j = 0; j <= ny; j++) for (k = 0; k <= nz; k++) { d = ex[(0 * NY1 + j) * NZ1 + k]; Fx.r[j * NZ1 + k] += d * cr; Fx.i[j * NZ1 + k] += d * ci; }
        ps = ie[ii(0)]; Finc[0] += ps * cr; Finc[1] += ps * ci;
      }
    }
    function norm(re, im) { for (var q = 0; q < re.length; q++) { var v = cdiv([re[q], im[q]], Finc); re[q] = v[0]; im[q] = v[1]; } }
    norm(Fy.exr, Fy.exi); norm(Fy.ezr, Fy.ezi); norm(Fx.r, Fx.i);
    return { a: a, R: R, lo: lo, nx: nx, ny: ny, nz: nz, Fy: Fy, Fx: Fx, cells: nx * ny * nz, steps: steps };
  }
  // Compare on circles of radius 2a: E-plane (y = 0) with Ex and Ez, H-plane (x = 1/2) with Ex
  function sphereCompare(res, lam, nIdx) {
    var k = 2 * Math.PI / lam, R = res.R, cf = mieCoef(nIdx, k * res.a), lo = res.lo, NZ1 = res.nz + 1, nz = res.nz, rows = [];
    for (var td = 0; td <= 180; td += 2) {
      var t = td * Math.PI / 180, sn = R * Math.sin(t), cs = R * Math.cos(t), i, kk, m, f;
      i = Math.floor(sn - (lo[0] + 0.5) + 0.5); kk = Math.floor(cs - lo[2] + 0.5);           // Ex, E-plane
      m = mieField(cf, k * (i + lo[0] + 0.5), 0, k * (kk + lo[2])); f = [res.Fy.exr[i * NZ1 + kk], res.Fy.exi[i * NZ1 + kk]];
      rows.push({ plane: 'E', c: 'x', th: td, fd: f, ex: m.ex });
      i = Math.floor(sn - lo[0] + 0.5); kk = Math.floor(cs - (lo[2] + 0.5) + 0.5);           // Ez, E-plane
      m = mieField(cf, k * (i + lo[0]), 0, k * (kk + lo[2] + 0.5)); f = [res.Fy.ezr[i * nz + kk], res.Fy.ezi[i * nz + kk]];
      rows.push({ plane: 'E', c: 'z', th: td, fd: f, ex: m.ez });
      var jj = Math.floor(sn - lo[1] + 0.5); kk = Math.floor(cs - lo[2] + 0.5);              // Ex, H-plane
      m = mieField(cf, k * 0.5, k * (jj + lo[1]), k * (kk + lo[2])); f = [res.Fx.r[jj * NZ1 + kk], res.Fx.i[jj * NZ1 + kk]];
      rows.push({ plane: 'H', c: 'x', th: td, fd: f, ex: m.ex });
    }
    return rows;
  }
  FIG['fig-fdtd7-sphere'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var nr = 1.5, ka = 3.14, ppw = 16, res = null;
    var top = div('', container); top.style.cssText = 'display:flex;flex-wrap:wrap;gap:0.8rem;align-items:flex-start;';
    var svgWrap = div('', top), imgWrap = div('', top);
    svgWrap.style.cssText = 'flex:1 1 320px;min-width:0;'; imgWrap.style.cssText = 'flex:0 1 220px;min-width:0;margin:0 auto;';
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'fd7-n', label: 'Refractive index of the sphere', min: 1.1, max: 2.5, step: 0.05, value: nr, unit: '', onChange: function (v) { nr = v; redraw(); } });
    FIG.slider(ctr, { id: 'fd7-ka', label: 'Size ka = 2πa/λ', min: 1, max: 4, step: 0.01, value: ka, unit: '', onChange: function (v) { ka = v; redraw(); } });
    FIG.select(ctr, { id: 'fd7-res', label: 'Resolution in air', value: String(ppw), options: [{ value: '12', label: '12 cells per wavelength' }, { value: '16', label: '16 cells per wavelength' }, { value: '20', label: '20 cells per wavelength' }], onChange: function (v) { ppw = parseInt(v, 10); redraw(); } });
    var out = readout(container);
    var redraw = debounce(function () { out.innerHTML = 'Running the 3D simulation…'; setTimeout(function () { res = null; draw(); }, 20); }, 250);
    function draw() {
      var c = C();
      if (!res) { var t0 = performance.now(); res = sphereFDTD(ppw, nr, ka); res.rows = sphereCompare(res, ppw, nr); res.ms = performance.now() - t0; }
      var rows = res.rows, err = 0, emax = 0;
      rows.forEach(function (r) { err = Math.max(err, Math.hypot(r.fd[0] - r.ex[0], r.fd[1] - r.ex[1])); emax = Math.max(emax, Math.hypot(r.ex[0], r.ex[1])); });
      var E = rows.filter(function (r) { return r.plane === 'E' && r.c === 'x'; }), H = rows.filter(function (r) { return r.plane === 'H'; });
      var mag = function (v) { return Math.hypot(v[0], v[1]); }, yTop = 0;
      E.concat(H).forEach(function (r) { yTop = Math.max(yTop, mag(r.ex), mag(r.fd)); });
      var A = newSVG(svgWrap, container, 290, 'Scattered field around a sphere against angle in two planes, from FDTD and from Mie theory'), svg = A.svg, W = A.W, fs = A.fs;
      var o = { L: 50, R: W - 10, T: 12, B: 240, x0: 0, x1: 180, y0: 0, y1: yTop * 1.1, xt: [[0, '0'], [45, '45'], [90, '90'], [135, '135'], [180, '180']], xl: 'scattering angle θ (degrees; 0 = forward)', yl: '|Ex,s| / incident, on the circle' };
      var ax = axes(svg, c, fs, o), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      poly(g, E.map(function (r) { return [r.th, mag(r.ex)]; }), ax.X, ax.Y, { stroke: RED, 'stroke-width': 1.4 });
      poly(g, H.map(function (r) { return [r.th, mag(r.ex)]; }), ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 1.4 });
      E.forEach(function (r, q) { if (q % 3 === 0) el('circle', { cx: ax.X(r.th), cy: ax.Y(mag(r.fd)), r: 3, fill: RED }, g); });
      H.forEach(function (r, q) { if (q % 3 === 0) el('rect', { x: ax.X(r.th) - 2.6, y: ax.Y(mag(r.fd)) - 2.6, width: 5.2, height: 5.2, fill: BLUE }, g); });
      legend(svg, [['Mie, E-plane (dots: FDTD)', RED], ['Mie, H-plane (squares: FDTD)', BLUE]], o.R - 175, o.T + 14, fs, c);
      // the |Ex| map in the plane y = 0, mirrored from the quarter grid
      var nx = res.nx, NZ1 = res.nz + 1, MX = 2 * nx, MZ = NZ1, cv = document.createElement('canvas');
      cv.width = MX; cv.height = MZ;
      var ctx = cv.getContext('2d'), img = ctx.createImageData(MX, MZ), bg = rgbOf(c.surface), col = [217, 119, 6];
      for (var ix = 0; ix < MX; ix++) for (var kz = 0; kz < MZ; kz++) {
        var src = ix < nx ? nx - 1 - ix : ix - nx, q = src * NZ1 + kz, v = Math.min(1, Math.hypot(res.Fy.exr[q], res.Fy.exi[q]) / 2.2), pp = ((MZ - 1 - kz) * MX + ix) * 4;
        img.data[pp] = bg[0] + (col[0] - bg[0]) * v; img.data[pp + 1] = bg[1] + (col[1] - bg[1]) * v; img.data[pp + 2] = bg[2] + (col[2] - bg[2]) * v; img.data[pp + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
      imgWrap.innerHTML = '';
      var wImg = Math.min(220, Math.max(140, (imgWrap.clientWidth || 200))), hImg = Math.round(wImg * MZ / MX), cc = FIG.createCanvas(imgWrap, wImg, hImg);
      cc.canvas.setAttribute('role', 'img'); cc.canvas.setAttribute('aria-label', 'Map of the field strength in the plane through the sphere, light arriving from below');
      cc.ctx.imageSmoothingEnabled = true; cc.ctx.drawImage(cv, 0, 0, wImg, hImg);
      var sc = wImg / MX; cc.ctx.strokeStyle = c.ink; cc.ctx.lineWidth = 1; cc.ctx.beginPath();
      cc.ctx.arc(nx * sc, (MZ - 1 + res.lo[2]) * sc, res.a * sc, 0, 2 * Math.PI); cc.ctx.stroke();
      var cap = div('', imgWrap, '|Ex| in the plane y = 0; light enters from below. Total field inside the injection box, scattered field outside it.'); cap.style.cssText = 'font-family:var(--font-sans);font-size:0.78rem;color:var(--ink-muted);line-height:1.35;margin-top:0.3rem;';
      var f0 = E[0], b0 = E[E.length - 1];
      out.innerHTML = 'Sphere radius <strong>' + fmt(res.a, 1) + '</strong> cells, compared on a circle of radius ' + fmt(res.R / res.a, 1) + 'a; quarter grid ' + res.nx + ' × ' + res.ny + ' × ' + res.nz + ' (' + Math.round(res.cells).toLocaleString('en') + ' cells), ' + res.steps + ' steps in ' + fmt(res.ms / 1000, 1) + ' s. Forward: FDTD <strong>' + fmt(mag(f0.fd), 3) + '</strong>, Mie <strong>' + fmt(mag(f0.ex), 3) + '</strong>; backward: FDTD <strong>' + fmt(mag(b0.fd), 3) + '</strong>, Mie <strong>' + fmt(mag(b0.ex), 3) + '</strong>. Largest error <strong>' + fmt(100 * err / emax, 1) + '%</strong> of the largest scattered field.' +
        NOTE + 'The quarter grid uses a metal mirror at x = 0 and a magnetic mirror at y = 0, which this symmetric problem allows exactly. Both curves are evaluated at the grid nodes nearest the circle, which makes them slightly jagged. Inside the sphere a wavelength spans ' + fmt(ppw / nr, 1) + ' cells; below about 10 the error grows quickly.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-fdtd7'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'How many field components does a 3D Yee cell hold, and where?', options: ['Six: E on the edges of the cube, H at the centres of its faces', 'Three: E at the corners only', 'Six, all at the centre of the cube', 'Twelve: two of each at every corner'], answer: 0, explanation: 'Each E component sits on an edge parallel to it and each H component at the centre of a face normal to it, so every component is ringed by four of the other field.' },
      { question: 'The 3D stability limit for cubic cells is…', options: ['S ≤ 1/√3 ≈ 0.577', 'S ≤ 1', 'S ≤ 1/√2', 'S ≤ 1/3'], answer: 0, explanation: 'In D dimensions with equal cells, S ≤ 1/√D. The worst mode is the checkerboard pattern that flips sign in every cell.' },
      { question: 'In this part the resonances of a metal box computed by FDTD matched…', options: ['The 3D numerical dispersion relation to about 4 parts in 10⁷, a little below the exact frequencies', 'The exact frequencies exactly', 'Neither, because of the walls', 'Only the lowest mode'], answer: 0, explanation: 'The grid slows waves, so each mode sits a fraction of a per cent below the exact value, exactly where the numerical dispersion relation puts it.' },
      { question: 'Halving the cell size of a 3D simulation multiplies its run time by about…', options: ['16', '8', '4', '2'], answer: 0, explanation: 'Eight times as many cells, and twice as many steps because the Courant limit halves Δt.' },
      { question: 'Why does a vectorised NumPy update beat Python loops by a hundred times or more?', options: ['The loops over cells run in compiled code instead of the Python interpreter', 'NumPy uses a different algorithm', 'NumPy skips the H update', 'NumPy uses a coarser grid'], answer: 0, explanation: 'Both versions perform exactly the same arithmetic; this part checked that the fields agree exactly.' },
      { question: 'In a 3D CPML, each of the twelve derivatives in the update equations gets…', options: ['Its own ψ variable, stretched only along the axis it differentiates', 'The same ψ for all axes', 'No correction at all in 3D', 'A split field'], answer: 0, explanation: 'ψ for ∂Ez/∂y in the Hx update uses the y profile, and so on, exactly as in 2D.' },
      { question: 'A plane wave travels along z polarised along x onto a sphere. Which mirror planes can replace three quarters of the grid?', options: ['A metal (PEC) wall at x = 0 and a magnetic (PMC) wall at y = 0', 'Metal walls at both', 'Magnetic walls at both', 'None: a sphere has no symmetry the grid can use'], answer: 0, explanation: 'The tangential E is odd across x = 0 and the tangential H is odd across y = 0, which is what a PEC and a PMC wall impose.' },
      { question: 'With the quarter grid, the scattered field of the sphere differed from the full-grid run by…', options: ['Nothing at all, to the last digit', 'About 1 per cent', 'About 10 per cent', 'It could not be compared'], answer: 0, explanation: 'The mirrors impose exactly what the full symmetric problem does, so nothing is approximated.' },
      { question: 'At 30, 45 and 60 cells per wavelength the glass sphere matched Mie theory to about…', options: ['0.8, 0.5 and 0.2 per cent', '10, 5 and 2 per cent', 'Exactly at every resolution', '30 per cent'], answer: 0, explanation: 'The staircased surface and the grid dispersion both shrink as the cells get smaller.' },
      { question: 'Why do metal nanostructures for SERS make 3D FDTD especially expensive?', options: ['Their fields change over a few nanometres near gaps and tips, which needs cells of 1–2 nm', 'Metals have no fields inside', 'Metals need a smaller Courant number', 'Metals cannot be simulated in 3D'], answer: 0, explanation: 'Fine cells everywhere would cost 1/Δ⁴ in run time, which is why nonuniform grids and subgridding matter for plasmonics.' }
    ]);
  };
})();
