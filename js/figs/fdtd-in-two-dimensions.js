/* ==========================================================================
   RNLearn — Maxwell on a Grid | FDTD in Two Dimensions, Part 6
   ========================================================================== */
(function () {
  'use strict';

  var SER_PART = 6;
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
     Shared for Part 6: drawing a 2D field on a canvas
     ----------------------------------------------------------------------- */
  function rgbOf(hex) { var m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(hex || ''); return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : [255, 255, 255]; }
  // Paint a field f[i * NY + j] (i across, j up) into an ImageData, red for +, blue for −.
  // mode 'lin': v / scale; mode 'log': decades below scale, over 'decades' decades.
  function paintField(img, f, NX, NY, scale, mode, decades, mask) {
    var c = C(), bg = rgbOf(c.surface), red = [220, 38, 38], blue = [37, 99, 235], d = img.data, i, j;
    for (j = 0; j < NY; j++) for (i = 0; i < NX; i++) {
      var q = i * NY + j, v = f[q], p = ((NY - 1 - j) * NX + i) * 4, t;
      if (mask && mask[q]) { d[p] = d[p + 1] = d[p + 2] = 140; d[p + 3] = 255; continue; }
      if (mode === 'log') { var a = Math.abs(v) / scale; t = a > 0 ? Math.max(0, Math.min(1, 1 + Math.log10(a) / decades)) : 0; }
      else t = Math.min(1, Math.abs(v) / scale);
      var col = v >= 0 ? red : blue;
      d[p] = bg[0] + (col[0] - bg[0]) * t; d[p + 1] = bg[1] + (col[1] - bg[1]) * t; d[p + 2] = bg[2] + (col[2] - bg[2]) * t; d[p + 3] = 255;
    }
  }
  function fieldCanvas(parent, container, NX, NY, label, maxH) {
    var box = div('', parent), o = { cv: null, W: 0, H: 0 };
    var off = document.createElement('canvas'); off.width = NX; off.height = NY;
    o.octx = off.getContext('2d'); o.img = o.octx.createImageData(NX, NY);
    o.build = function () {
      box.innerHTML = '';
      var w = Math.max(280, Math.round(box.clientWidth || container.clientWidth || 640));
      if (maxH && w * NY / NX > maxH) w = Math.round(maxH * NX / NY);
      o.W = w; o.H = Math.round(w * NY / NX);
      o.cv = FIG.createCanvas(box, o.W, o.H);
      o.cv.canvas.setAttribute('role', 'img');
      o.cv.canvas.setAttribute('aria-label', label);
      o.cv.canvas.style.display = 'block';
      o.cv.canvas.style.margin = '0 auto';
    };
    o.blit = function () {
      o.octx.putImageData(o.img, 0, 0);
      var ctx = o.cv.ctx;
      ctx.imageSmoothingEnabled = true;
      ctx.clearRect(0, 0, o.W, o.H);
      ctx.drawImage(off, 0, 0, o.W, o.H);
      return ctx;
    };
    return o;
  }
  function controlsRow(container) {
    var row = div('', container); row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    var bPlay = btn('Pause', row), bRe = btn('Restart', row), info = document.createElement('span');
    info.style.cssText = 'font-family:var(--font-mono);font-size:0.8rem;color:var(--ink-muted);margin-left:0.4rem;';
    row.appendChild(info);
    return { play: bPlay, restart: bRe, info: info };
  }

  /* -----------------------------------------------------------------------
     Figure: the 2D Yee grid, TM and TE
     ----------------------------------------------------------------------- */
  FIG['fig-fdtd6-grid'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var pol = 0, comp = 0;
    var tabs = buttons(container, ['TM: Ez, Hx, Hy', 'TE: Hz, Ex, Ey'], function (i) { pol = i; comp = 0; tabs(i); draw(); });
    tabs(0);
    var svgWrap = div('', container), crow = div('', container);
    crow.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    var out = readout(container);
    var UPD = [
      [['Ez', 'E<sub>z</sub> at a corner (i, j) is updated from the loop of H around it: E<sub>z</sub> += (S/ε<sub>r</sub>)[(H<sub>y</sub>(i+½, j) − H<sub>y</sub>(i−½, j)) − (H<sub>x</sub>(i, j+½) − H<sub>x</sub>(i, j−½))].'],
        ['Hx', 'H<sub>x</sub> at (i, j+½) needs only the two E<sub>z</sub> values above and below it: H<sub>x</sub> −= S[E<sub>z</sub>(i, j+1) − E<sub>z</sub>(i, j)].'],
        ['Hy', 'H<sub>y</sub> at (i+½, j) needs the two E<sub>z</sub> values to its left and right: H<sub>y</sub> += S[E<sub>z</sub>(i+1, j) − E<sub>z</sub>(i, j)].']],
      [['Hz', 'H<sub>z</sub> at a cell centre (i+½, j+½) is updated from the loop of E around the cell: H<sub>z</sub> −= S[(E<sub>y</sub>(i+1, j+½) − E<sub>y</sub>(i, j+½)) − (E<sub>x</sub>(i+½, j+1) − E<sub>x</sub>(i+½, j))].'],
        ['Ex', 'E<sub>x</sub> on a horizontal edge (i+½, j) needs the H<sub>z</sub> in the cells above and below: E<sub>x</sub> += (S/ε<sub>r</sub>)[H<sub>z</sub>(i+½, j+½) − H<sub>z</sub>(i+½, j−½)].'],
        ['Ey', 'E<sub>y</sub> on a vertical edge (i, j+½) needs the H<sub>z</sub> in the cells to its left and right: E<sub>y</sub> −= (S/ε<sub>r</sub>)[H<sub>z</sub>(i+½, j+½) − H<sub>z</sub>(i−½, j+½)].']]
    ];
    var cbtns = [];
    function compButtons() {
      crow.innerHTML = '';
      var lab = document.createElement('span'); lab.textContent = 'Update:'; lab.style.cssText = 'font-family:var(--font-sans);font-size:0.85rem;color:var(--ink-muted);';
      crow.appendChild(lab);
      cbtns = UPD[pol].map(function (u, k) {
        var b = btn(u[0], crow);
        b.addEventListener('click', function () { comp = k; draw(); });
        return b;
      });
      cbtns.forEach(function (b, k) { b.classList.toggle('active', k === comp); b.setAttribute('aria-pressed', k === comp ? 'true' : 'false'); });
    }
    function draw() {
      compButtons();
      var c = C(), w0 = svgWrap.clientWidth || container.clientWidth || 640, nc = w0 < 520 ? 3 : 4, Hh = w0 < 520 ? 300 : 330;
      var A = newSVG(svgWrap, container, Hh, pol === 0 ? 'A two-dimensional Yee grid for TM waves: Ez at the corners of the cells, Hx and Hy on the edges' : 'A two-dimensional Yee grid for TE waves: Hz at the centres of the cells, Ex and Ey on the edges');
      var svg = A.svg, W = A.W, fs = A.fs, ncy = 3;
      var cell = Math.min((W - 60) / nc, (Hh - 70) / ncy), x0 = (W - cell * nc) / 2, y0 = 22;
      var X = function (i) { return x0 + i * cell; }, Y = function (j) { return y0 + (ncy - j) * cell; };
      for (var i = 0; i <= nc; i++) el('line', { x1: X(i), y1: Y(0), x2: X(i), y2: Y(ncy), stroke: c.border, 'stroke-width': 1.5 }, svg);
      for (var j = 0; j <= ncy; j++) el('line', { x1: X(0), y1: Y(j), x2: X(nc), y2: Y(j), stroke: c.border, 'stroke-width': 1.5 }, svg);
      // the highlighted component and its neighbours (in grid coordinates)
      var ci = Math.floor(nc / 2), cj = 1, hot = null, nb = [];
      var name = UPD[pol][comp][0];
      if (name === 'Ez') { hot = [ci, cj]; nb = [[ci + 0.5, cj], [ci - 0.5, cj], [ci, cj + 0.5], [ci, cj - 0.5]]; }
      if (name === 'Hx') { hot = [ci, cj + 0.5]; nb = [[ci, cj + 1], [ci, cj]]; }
      if (name === 'Hy') { hot = [ci + 0.5, cj]; nb = [[ci + 1, cj], [ci, cj]]; }
      if (name === 'Hz') { hot = [ci - 0.5, cj + 0.5]; nb = [[ci, cj + 0.5], [ci - 1, cj + 0.5], [ci - 0.5, cj + 1], [ci - 0.5, cj]]; }
      if (name === 'Ex') { hot = [ci + 0.5, cj]; nb = [[ci + 0.5, cj + 0.5], [ci + 0.5, cj - 0.5]]; }
      if (name === 'Ey') { hot = [ci, cj + 0.5]; nb = [[ci + 0.5, cj + 0.5], [ci - 0.5, cj + 0.5]]; }
      function isAt(p, q) { return Math.abs(p[0] - q[0]) < 1e-9 && Math.abs(p[1] - q[1]) < 1e-9; }
      function mark(gx, gy, kind) {
        var px = X(gx), py = Y(gy), isHot = isAt([gx, gy], hot), isNb = nb.some(function (q) { return isAt([gx, gy], q); });
        var col = kind.charAt(0) === 'E' ? RED : BLUE, r = isHot ? 9 : isNb ? 7.5 : 5.5, op = hot && !isHot && !isNb ? 0.45 : 1;
        var g = el('g', { opacity: op }, svg);
        if (kind === 'Ez' || kind === 'Hz') {
          el('circle', { cx: px, cy: py, r: r, fill: isHot ? col : c.surface, stroke: col, 'stroke-width': 2 }, g);
          el('circle', { cx: px, cy: py, r: Math.max(1.6, r / 3.5), fill: isHot ? '#fff' : col }, g);
        } else {
          var L = r + 5, hor = kind.charAt(1) === 'x';
          var ax1 = hor ? px - L : px, ay1 = hor ? py : py + L, ax2 = hor ? px + L : px, ay2 = hor ? py : py - L;
          el('line', { x1: ax1, y1: ay1, x2: ax2, y2: ay2, stroke: col, 'stroke-width': isHot ? 4 : isNb ? 3 : 2 }, g);
          el('polygon', { points: hor ? (ax2 + 2) + ',' + ay2 + ' ' + (ax2 - 6) + ',' + (ay2 - 4.5) + ' ' + (ax2 - 6) + ',' + (ay2 + 4.5) : ax2 + ',' + (ay2 - 2) + ' ' + (ax2 - 4.5) + ',' + (ay2 + 6) + ' ' + (ax2 + 4.5) + ',' + (ay2 + 6), fill: col }, g);
        }
      }
      var a, b;
      if (pol === 0) {
        for (a = 0; a <= nc; a++) for (b = 0; b <= ncy; b++) mark(a, b, 'Ez');
        for (a = 0; a <= nc; a++) for (b = 0; b < ncy; b++) mark(a, b + 0.5, 'Hx');
        for (a = 0; a < nc; a++) for (b = 0; b <= ncy; b++) mark(a + 0.5, b, 'Hy');
      } else {
        for (a = 0; a < nc; a++) for (b = 0; b < ncy; b++) mark(a + 0.5, b + 0.5, 'Hz');
        for (a = 0; a < nc; a++) for (b = 0; b <= ncy; b++) mark(a + 0.5, b, 'Ex');
        for (a = 0; a <= nc; a++) for (b = 0; b < ncy; b++) mark(a, b + 0.5, 'Ey');
      }
      var ly = Y(0) + 24, l1 = pol === 0 ? '⊙ Ez out of the page (red)' : '⊙ Hz out of the page (blue)', l2 = pol === 0 ? '→ Hx, Hy in the plane (blue)' : '→ Ex, Ey in the plane (red)';
      if (w0 < 520) { txt(svg, X(0), ly, l1, { anchor: 'start', size: fs(10), fill: c.ink2 }); txt(svg, X(0), ly + fs(15), l2, { anchor: 'start', size: fs(10), fill: c.ink2 }); }
      else txt(svg, X(0), ly, l1 + '    ' + l2, { anchor: 'start', size: fs(10), fill: c.ink2 });
      txt(svg, X(nc), ly, 'x →', { anchor: 'end', size: fs(10), fill: c.muted });
      out.innerHTML = UPD[pol][comp][1] + NOTE + (pol === 0 ? 'TM (also written TMz): E along the axis of the rod or wire, H in the plane. Each cell stores one Ez and two H components.' : 'TE (TEz): H along the axis, E in the plane. This is the polarisation that drives surface plasmons around the cross-section of a metal wire.') + ' Highlighted: the component being updated and the neighbours it uses.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     A 2D TMz grid with optional CPML (normalised, H means eta0*H).
     o: { NX, NY, S, npml, sig (ratio to sigma_opt), kmax, amax, edge: 'pec'|'mur'|'cpml', ce (array or null) }
     ----------------------------------------------------------------------- */
  function cpmlProfile(N, npml, sig, kmax, amax, S, shift) {
    var n = N - (shift > 0 ? 1 : 0), b = new Float64Array(n), a = new Float64Array(n), ik = new Float64Array(n), m = 3;
    for (var i = 0; i < n; i++) {
      var x = i + shift, d = npml > 0 ? Math.min(1, Math.max(0, Math.max((npml - x) / npml, (x - (N - 1 - npml)) / npml))) : 0;
      var s = sig * 0.8 * (m + 1) * Math.pow(d, m), k = 1 + (kmax - 1) * Math.pow(d, m), al = d > 0 ? amax * (1 - d) : 0;
      b[i] = Math.exp(-S * (s / k + al));
      a[i] = s > 0 ? s / (s * k + k * k * al) * (b[i] - 1) : 0;
      ik[i] = 1 / k;
    }
    return { b: b, a: a, ik: ik };
  }
  function TM2D(o) {
    var NX = o.NX, NY = o.NY, S = o.S, cp = o.edge === 'cpml', np = cp ? o.npml : 0;
    var ez = new Float64Array(NX * NY), hx = new Float64Array(NX * NY), hy = new Float64Array(NX * NY);
    var pHx = new Float64Array(NX * NY), pHy = new Float64Array(NX * NY), pEx = new Float64Array(NX * NY), pEy = new Float64Array(NX * NY);
    var ex = cpmlProfile(NX, np, o.sig || 1, o.kmax || 1, o.amax || 0, S, 0), hxp = cpmlProfile(NX, np, o.sig || 1, o.kmax || 1, o.amax || 0, S, 0.5);
    var ey = cpmlProfile(NY, np, o.sig || 1, o.kmax || 1, o.amax || 0, S, 0), hyp = cpmlProfile(NY, np, o.sig || 1, o.kmax || 1, o.amax || 0, S, 0.5);
    var ce = o.ce, kM = (S - 1) / (S + 1), oL = new Float64Array(4 * NY), oB = new Float64Array(4 * NX);
    var sim = { NX: NX, NY: NY, ez: ez, hx: hx, hy: hy, n: 0, np: np };
    sim.step = function (src) {
      var i, j, q, d;
      // Hx at (i, j+1/2): -dEz/dy ; Hy at (i+1/2, j): +dEz/dx  (stored at index i*NY+j)
      for (i = 0; i < NX; i++) for (j = 0; j < NY - 1; j++) {
        q = i * NY + j; d = ez[q + 1] - ez[q];
        if (cp) { pHx[q] = hyp.b[j] * pHx[q] + hyp.a[j] * d; hx[q] -= S * (d * hyp.ik[j] + pHx[q]); } else hx[q] -= S * d;
      }
      for (i = 0; i < NX - 1; i++) for (j = 0; j < NY; j++) {
        q = i * NY + j; d = ez[q + NY] - ez[q];
        if (cp) { pHy[q] = hxp.b[i] * pHy[q] + hxp.a[i] * d; hy[q] += S * (d * hxp.ik[i] + pHy[q]); } else hy[q] += S * d;
      }
      if (o.edge === 'mur') {
        for (j = 0; j < NY; j++) { oL[j] = ez[j]; oL[NY + j] = ez[NY + j]; oL[2 * NY + j] = ez[(NX - 1) * NY + j]; oL[3 * NY + j] = ez[(NX - 2) * NY + j]; }
        for (i = 0; i < NX; i++) { oB[i] = ez[i * NY]; oB[NX + i] = ez[i * NY + 1]; oB[2 * NX + i] = ez[i * NY + NY - 1]; oB[3 * NX + i] = ez[i * NY + NY - 2]; }
      }
      for (i = 1; i < NX - 1; i++) for (j = 1; j < NY - 1; j++) {
        q = i * NY + j;
        var dx = hy[q] - hy[q - NY], dy = hx[q] - hx[q - 1], c = ce ? ce[q] : S;
        if (cp) {
          pEx[q] = ex.b[i] * pEx[q] + ex.a[i] * dx; pEy[q] = ey.b[j] * pEy[q] + ey.a[j] * dy;
          ez[q] += c * ((dx * ex.ik[i] + pEx[q]) - (dy * ey.ik[j] + pEy[q]));
        } else ez[q] += c * (dx - dy);
      }
      if (o.edge === 'mur') {
        for (j = 0; j < NY; j++) { ez[j] = oL[NY + j] + kM * (ez[NY + j] - oL[j]); ez[(NX - 1) * NY + j] = oL[3 * NY + j] + kM * (ez[(NX - 2) * NY + j] - oL[2 * NY + j]); }
        for (i = 0; i < NX; i++) { ez[i * NY] = oB[NX + i] + kM * (ez[i * NY + 1] - oB[i]); ez[i * NY + NY - 1] = oB[3 * NX + i] + kM * (ez[i * NY + NY - 2] - oB[2 * NX + i]); }
      }
      if (src) src(sim);
      sim.n++;
    };
    return sim;
  }

  /* -----------------------------------------------------------------------
     Figure: a point source on a coarse 2D grid (anisotropy)
     ----------------------------------------------------------------------- */
  FIG['fig-fdtd6-point'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var N = 241, c0 = 120, lam = 6, S = 0.5, playing = true, sim, t0, w;
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'fd6-ppw', label: 'Cells per wavelength', min: 4, max: 20, step: 1, value: lam, unit: '', onChange: function (v) { lam = v; restart(); } });
    FIG.select(ctr, { id: 'fd6-S', label: 'Courant number S', value: '0.5', options: [{ value: '0.5', label: '0.5' }, { value: '0.7', label: '0.7 (just under 1/√2)' }], onChange: function (v) { S = parseFloat(v); restart(); } });
    var fc = fieldCanvas(container, container, N, N, 'Animation of a pulse spreading from a point source on a two-dimensional grid, with a dashed circle where a perfect wave would be', 460);
    var cr = controlsRow(container), out = readout(container);
    function restart() {
      sim = TM2D({ NX: N, NY: N, S: S, edge: 'pec' });
      w = lam / S;                                    // steps per period
      t0 = 3 * w;
      draw();
    }
    function src(s) {
      var n = s.n + 1, u = (n - t0) / (1.2 * w);
      s.ez[c0 * N + c0] += Math.exp(-u * u) * Math.sin(2 * Math.PI * (n - t0) / w);
    }
    function ringAt(dx, dy) {                       // radius (cells) of the peak of the pulse's envelope along a ray
      var step = Math.sqrt(dx * dx + dy * dy), lim = Math.floor((c0 - 2) / Math.max(Math.abs(dx), Math.abs(dy))), k, e = [];
      for (k = 0; k < lim; k++) { var v = sim.ez[(c0 + k * dx) * N + c0 + k * dy]; e.push(v * v * k * step); }  // r Ez²: undo the 1/√r fall
      var half = Math.max(1, Math.round(lam / step / 2)), best = 0, at = 0;          // smooth over one wavelength
      for (k = 8; k < lim - half; k++) {
        var s = 0; for (var q = k - half; q <= k + half; q++) s += e[q];
        if (s > best) { best = s; at = k; }
      }
      return at * step;
    }
    function draw() {
      if (!fc.cv || !sim) return;
      var peak = 0, q, i, j;                          // the strongest field away from the source itself
      for (i = 0; i < N; i++) for (j = 0; j < N; j++) { if (Math.abs(i - c0) < 8 && Math.abs(j - c0) < 8) continue; q = i * N + j; peak = Math.max(peak, Math.abs(sim.ez[q])); }
      paintField(fc.img, sim.ez, N, N, Math.max(peak, 1e-9) * 0.8, 'lin');
      var ctx = fc.blit(), sc = fc.W / N, c = C(), R = S * (sim.n - t0);
      if (R > 0) {
        ctx.strokeStyle = c.ink; ctx.setLineDash([5, 4]); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc((c0 + 0.5) * sc, (N - c0 - 0.5) * sc, R * sc, 0, 2 * Math.PI); ctx.stroke(); ctx.setLineDash([]);
      }
      cr.info.textContent = 'step ' + sim.n;
      if (R > 15) {
        var ax = ringAt(1, 0), dg = ringAt(1, 1);
        out.innerHTML = 'Distance travelled by the pulse: along the axis <strong>' + fmt(ax, 1) + '</strong> cells, along the diagonal <strong>' + fmt(dg, 1) + '</strong> cells; light would have gone <strong>' + fmt(R, 1) + '</strong> cells.' +
          NOTE + 'Measured at the peak of the pulse’s envelope along each direction. At ' + lam + ' cells per wavelength the grid’s phase speed is ' + fmt(100 * vph(0), 2) + '% of c along the axes and ' + fmt(100 * vph(Math.PI / 4), 2) + '% along the diagonals (2D dispersion relation, Part 3); the envelope moves at the group speed, which the grid slows even more.</span>';
      } else out.innerHTML = 'The pulse is starting. The dashed circle shows where a perfect circular wave would be.';
    }
    function vph(th) {                                // numerical phase velocity / c from the 2D dispersion relation
      var wd = 2 * Math.PI * S / lam, k = 2 * Math.PI / lam, rhs = Math.pow(Math.sin(wd / 2) / S, 2);
      for (var it = 0; it < 60; it++) {
        var f = Math.pow(Math.sin(k * Math.cos(th) / 2), 2) + Math.pow(Math.sin(k * Math.sin(th) / 2), 2) - rhs;
        var df = (Math.cos(th) * Math.sin(k * Math.cos(th)) + Math.sin(th) * Math.sin(k * Math.sin(th))) / 2;
        k -= f / df;
      }
      return (2 * Math.PI / lam) / k;
    }
    cr.play.addEventListener('click', function () { playing = !playing; cr.play.textContent = playing ? 'Pause' : 'Play'; });
    cr.restart.addEventListener('click', function () { restart(); playing = true; cr.play.textContent = 'Pause'; });
    var lastT = 0;
    FIG.animate(figEl, function (t) {
      if (!playing || !sim || t - lastT < 30) return;
      lastT = t;
      var stop = t0 + (c0 - 12) / S;
      for (var s = 0; s < 3 && sim.n < stop; s++) sim.step(src);
      draw();
    });
    restart();
    fc.build(); draw();
    onResize(function () { fc.build(); draw(); });
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: boundaries in 2D, live, with a log colour scale
     ----------------------------------------------------------------------- */
  FIG['fig-fdtd6-cpml'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var IN = 120, S = 0.5, edge = 'cpml', npml = 10, sig = 1, amax = 0.05, scaleMode = 'log', playing = true, STOP = 700;
    var sim, NX, ref = null, worst = 0, peak = 0;
    var ctr = div('fig-controls', container);
    FIG.select(ctr, { id: 'fd6-edge', label: 'Edges', value: edge, options: [{ value: 'pec', label: 'Metal walls (no absorber)' }, { value: 'mur', label: 'First-order Mur' }, { value: 'cpml', label: 'CPML' }], onChange: function (v) { edge = v; restart(); } });
    FIG.select(ctr, { id: 'fd6-scale', label: 'Colour scale', value: scaleMode, options: [{ value: 'log', label: 'Logarithmic (6 decades)' }, { value: 'lin', label: 'Linear' }], onChange: function (v) { scaleMode = v; draw(); } });
    FIG.slider(ctr, { id: 'fd6-np', label: 'CPML thickness', min: 2, max: 20, step: 1, value: npml, unit: 'cells', onChange: function (v) { npml = v; restart(); } });
    FIG.slider(ctr, { id: 'fd6-sig', label: 'σ_max / σ_opt', min: 0.1, max: 5, step: 0.05, value: sig, unit: '', onChange: function (v) { sig = v; restart(); } });
    FIG.slider(ctr, { id: 'fd6-al', label: 'α_max', min: 0, max: 0.3, step: 0.01, value: amax, unit: '', onChange: function (v) { amax = v; restart(); } });
    var fc = null, holder = div('', container), cr = controlsRow(container), out = readout(container);
    var SRC = [30, 60], PROBE = [5, 100];          // in inner-region cells
    function srcFn(off) {
      return function (s) { var t = (s.n + 1 - 40) / 10; s.ez[(off + SRC[0]) * s.NY + off + SRC[1]] += -2 * t * Math.exp(-t * t); };
    }
    function makeRef() {                             // a much larger grid, run once, for the exact field at the probe
      var pad = 175, N = IN + 2 * pad, s = TM2D({ NX: N, NY: N, S: S, edge: 'pec' }), tr = new Float64Array(STOP), f = srcFn(pad);
      for (var n = 0; n < STOP; n++) { s.step(f); tr[n] = s.ez[(pad + PROBE[0]) * N + pad + PROBE[1]]; }
      return tr;
    }
    function restart() {
      var np = edge === 'cpml' ? npml : 0;
      NX = IN + 2 * np;
      sim = TM2D({ NX: NX, NY: NX, S: S, edge: edge, npml: np, sig: sig, kmax: 1, amax: amax });
      sim.off = np; worst = 0; peak = 0;
      if (!fc || fc.N !== NX) {
        holder.innerHTML = '';
        fc = fieldCanvas(holder, container, NX, NX, 'Animation of a pulse leaving a two-dimensional grid, with the absorbing layer shaded at the edges', 460);
        fc.N = NX; fc.build();
      }
      draw();
    }
    function draw() {
      if (!fc || !fc.cv || !sim) return;
      paintField(fc.img, sim.ez, NX, NX, 0.12, scaleMode, 6);
      var ctx = fc.blit(), sc = fc.W / NX, c = C(), o = sim.off;
      if (o > 0) {
        ctx.strokeStyle = c.ink; ctx.setLineDash([4, 4]); ctx.lineWidth = 1;
        ctx.strokeRect(o * sc, o * sc, (NX - 2 * o) * sc, (NX - 2 * o) * sc); ctx.setLineDash([]);
      }
      ctx.fillStyle = c.ink;
      ctx.beginPath(); ctx.arc((o + PROBE[0] + 0.5) * sc, (NX - o - PROBE[1] - 0.5) * sc, 3, 0, 2 * Math.PI); ctx.fill();
      cr.info.textContent = 'step ' + sim.n + (sim.n >= STOP ? ' (stopped)' : '');
      var name = edge === 'pec' ? 'Metal walls' : edge === 'mur' ? 'First-order Mur' : 'CPML, ' + npml + ' cells, σ_max = ' + sig + ' σ_opt, α_max = ' + amax;
      out.innerHTML = ref ? name + ': largest error at the probe (black dot) so far <strong>' + (sim.n < 120 ? 'none yet' : worst < 1e-15 ? 'below −300 dB' : dB(worst / peak)) + '</strong> of the pulse’s peak there.' +
        NOTE + 'The error is the difference from the same simulation on a grid so large that nothing returns in time, computed once in your browser.' + (edge === 'cpml' ? ' The dashed square marks the inner edge of the CPML.' : '') + '</span>' : 'Computing the reference run…';
    }
    cr.play.addEventListener('click', function () { playing = !playing; cr.play.textContent = playing ? 'Pause' : 'Play'; });
    cr.restart.addEventListener('click', function () { restart(); playing = true; cr.play.textContent = 'Pause'; });
    var lastT = 0;
    FIG.animate(figEl, function (t) {
      if (!playing || !sim || !ref || t - lastT < 30) return;
      lastT = t;
      for (var s = 0; s < 4 && sim.n < STOP; s++) {
        var n = sim.n;
        sim.step(srcFn(sim.off));
        var v = sim.ez[(sim.off + PROBE[0]) * NX + sim.off + PROBE[1]];
        peak = Math.max(peak, Math.abs(ref[n]));
        worst = Math.max(worst, Math.abs(v - ref[n]));
      }
      draw();
    });
    restart();
    setTimeout(function () { ref = makeRef(); restart(); }, 50);
    onResize(function () { if (fc) { fc.build(); draw(); } });
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Bessel functions of integer order and real argument, for the cylinder series
     J by Miller's backward recurrence; Y0, Y1 from integrals, then upward recurrence.
     ----------------------------------------------------------------------- */
  function besselJ(nmax, x) {
    var out = new Float64Array(nmax + 2);
    if (x === 0) { out[0] = 1; return out; }
    var start = 2 * Math.ceil((Math.max(nmax, x) + 30 + 3 * Math.sqrt(Math.max(nmax, x))) / 2);
    var jp = 0, j = 1e-300, sum = 0, k, tmp = new Float64Array(start + 2);
    for (k = start; k > 0; k--) {
      var jm = 2 * k / x * j - jp; jp = j; j = jm;
      if (Math.abs(j) > 1e250) { j *= 1e-250; jp *= 1e-250; for (var q = k; q <= start; q++) tmp[q] *= 1e-250; sum *= 1e-250; }
      tmp[k - 1] = j;
      if ((k - 1) % 2 === 0 && k - 1 > 0) sum += 2 * j;
    }
    sum += tmp[0];
    for (k = 0; k <= nmax + 1; k++) out[k] = tmp[k] / sum;
    return out;
  }
  function simpson(f, a, b, n) { var h = (b - a) / n, s = f(a) + f(b); for (var i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return s * h / 3; }
  function besselY(nmax, x) {
    var out = new Float64Array(nmax + 2), T = Math.asinh(50 / x) + 1;
    for (var n = 0; n <= 1; n++) {
      var i1 = simpson(function (t) { return Math.sin(x * Math.sin(t) - n * t); }, 0, Math.PI, 2000);
      var i2 = simpson(function (t) { return (Math.exp(n * t) + (n % 2 ? -1 : 1) * Math.exp(-n * t)) * Math.exp(-x * Math.sinh(t)); }, 0, T, 4000);
      out[n] = (i1 - i2) / Math.PI;
    }
    for (var k = 1; k <= nmax; k++) out[k + 1] = 2 * k / x * out[k] - out[k - 1];
    return out;
  }
  // Scattered field / incident field at the centre, on a circle kr, for a rod of index m, size ka.
  // TM: Ez; TE: eta0*Hz. Incidence along +x, time factor e^{jwt}; returns [re[], im[]] at angles phi[].
  function cylinderSeries(pol, ka, m, kr, phi) {
    var nmax = Math.ceil(m * ka + 4 * Math.pow(m * ka, 1 / 3) + 8);
    var Ja = besselJ(nmax + 1, ka), Jm = besselJ(nmax + 1, m * ka), Ya = besselY(nmax + 1, ka), Jr = besselJ(nmax, kr), Yr = besselY(nmax, kr);
    function d(Z, n) { return n === 0 ? -Z[1] : (Z[n - 1] - Z[n + 1]) / 2; }
    var re = new Float64Array(phi.length), im = new Float64Array(phi.length);
    for (var n = 0; n <= nmax; n++) {
      // H(2) = J - jY ; a_n = num / den with complex den
      var Hr = Ja[n], Hi = -Ya[n], dHr = d(Ja, n), dHi = -d(Ya, n), num, dr, di;
      if (pol === 'tm') { num = m * d(Jm, n) * Ja[n] - Jm[n] * d(Ja, n); dr = Jm[n] * dHr - m * d(Jm, n) * Hr; di = Jm[n] * dHi - m * d(Jm, n) * Hi; }
      else { num = d(Jm, n) * Ja[n] - m * Jm[n] * d(Ja, n); dr = m * Jm[n] * dHr - d(Jm, n) * Hr; di = m * Jm[n] * dHi - d(Jm, n) * Hi; }
      var den = dr * dr + di * di, ar = num * dr / den, ai = -num * di / den;
      // times H_n(2)(kr) = Jr - j Yr, times (-j)^n
      var pr = ar * Jr[n] + ai * Yr[n], pi = ai * Jr[n] - ar * Yr[n];
      var q = n % 4, rr = q === 0 ? pr : q === 1 ? pi : q === 2 ? -pr : -pi, ii = q === 0 ? pi : q === 1 ? -pr : q === 2 ? -pi : pr;
      var wgt = n === 0 ? 1 : 2;
      for (var k = 0; k < phi.length; k++) { var cs = Math.cos(n * phi[k]) * wgt; re[k] += rr * cs; im[k] += ii * cs; }
    }
    return [re, im];
  }

  /* -----------------------------------------------------------------------
     FDTD of the rod in the browser: TF/SF + CPML, TM or TE, steady state by running DFT
     ----------------------------------------------------------------------- */
  function rodFDTD(pol, lam, rad, nr) {
    var S = 0.5, np = 10, half = Math.round(2 * rad + lam / 4) + np, N = 2 * half + (pol === 'te' ? 2 : 1), c = half;
    var L = Math.floor(1.25 * rad), ia = c - L, ib = pol === 'te' ? c + 1 + L : c + L;
    var T = Math.round(lam / S), periods = 18 + Math.ceil(2 * rad / lam * 1.5 * nr), steps = periods * T, w = 2 * Math.PI / T;
    var pe = cpmlProfile(N, np, 1, 1, 0.05, S, 0), ph = cpmlProfile(N, np, 1, 1, 0.05, S, 0.5);
    var M = N + steps, ie = new Float64Array(M), ih = new Float64Array(M - 1), i, j, q, n, d, e2 = 1 / (nr * nr);
    var Fr, Fi, Ir = 0, Ii = 0, cx = pol === 'te' ? c + 0.5 : c;
    function inside(x, y) { return (x - cx) * (x - cx) + (y - cx) * (y - cx) < rad * rad; }
    if (pol === 'tm') {
      var ez = new Float64Array(N * N), hx = new Float64Array(N * N), hy = new Float64Array(N * N), a1 = new Float64Array(N * N), a2 = new Float64Array(N * N), a3 = new Float64Array(N * N), a4 = new Float64Array(N * N), ce = new Float64Array(N * N);
      for (i = 0; i < N; i++) for (j = 0; j < N; j++) ce[i * N + j] = S * (inside(i, j) ? e2 : 1);
      Fr = new Float64Array(N * N); Fi = new Float64Array(N * N);
      for (n = 0; n < steps; n++) {
        for (q = 0; q < M - 1; q++) ih[q] += S * (ie[q + 1] - ie[q]);
        for (i = 0; i < N; i++) for (j = 0; j < N - 1; j++) { q = i * N + j; d = ez[q + 1] - ez[q]; a1[q] = ph.b[j] * a1[q] + ph.a[j] * d; hx[q] -= S * (d + a1[q]); }
        for (i = 0; i < N - 1; i++) for (j = 0; j < N; j++) { q = i * N + j; d = ez[q + N] - ez[q]; a2[q] = ph.b[i] * a2[q] + ph.a[i] * d; hy[q] += S * (d + a2[q]); }
        for (j = ia; j <= ib; j++) { hy[(ia - 1) * N + j] -= S * ie[ia]; hy[ib * N + j] += S * ie[ib]; }
        for (i = ia; i <= ib; i++) { hx[i * N + ia - 1] += S * ie[i]; hx[i * N + ib] -= S * ie[i]; }
        for (q = 1; q < M - 1; q++) ie[q] += S * (ih[q] - ih[q - 1]);
        ie[0] = Math.min(1, n / (3 * T)) * Math.sin(w * (n + 1));
        for (i = 1; i < N - 1; i++) for (j = 1; j < N - 1; j++) {
          q = i * N + j; var dx = hy[q] - hy[q - N], dy = hx[q] - hx[q - 1];
          a3[q] = pe.b[i] * a3[q] + pe.a[i] * dx; a4[q] = pe.b[j] * a4[q] + pe.a[j] * dy;
          ez[q] += ce[q] * ((dx + a3[q]) - (dy + a4[q]));
        }
        for (j = ia; j <= ib; j++) { ez[ia * N + j] -= S * ih[ia - 1]; ez[ib * N + j] += S * ih[ib]; }
        if (n >= steps - 2 * T) {
          var cr_ = Math.cos(w * (n + 1)), ci_ = -Math.sin(w * (n + 1));
          for (q = 0; q < N * N; q++) { Fr[q] += ez[q] * cr_; Fi[q] += ez[q] * ci_; }
          Ir += ie[c] * cr_; Ii += ie[c] * ci_;
        }
      }
    } else {
      var Nh = N - 1, hz = new Float64Array(Nh * Nh), exf = new Float64Array(Nh * N), eyf = new Float64Array(N * Nh);
      var b1 = new Float64Array(Nh * Nh), b2 = new Float64Array(Nh * Nh), b3 = new Float64Array(Nh * N), b4 = new Float64Array(N * Nh);
      var cex = new Float64Array(Nh * N), cey = new Float64Array(N * Nh);
      for (i = 0; i < Nh; i++) for (j = 0; j < N; j++) cex[i * N + j] = S * (inside(i + 0.5, j) ? e2 : 1);
      for (i = 0; i < N; i++) for (j = 0; j < Nh; j++) cey[i * Nh + j] = S * (inside(i, j + 0.5) ? e2 : 1);
      Fr = new Float64Array(Nh * Nh); Fi = new Float64Array(Nh * Nh);
      for (n = 0; n < steps; n++) {
        for (q = 0; q < M - 1; q++) ih[q] -= S * (ie[q + 1] - ie[q]);
        for (i = 0; i < Nh; i++) for (j = 0; j < Nh; j++) {
          q = i * Nh + j;
          var dxe = eyf[(i + 1) * Nh + j] - eyf[i * Nh + j], dye = exf[i * N + j + 1] - exf[i * N + j];
          b1[q] = ph.b[i] * b1[q] + ph.a[i] * dxe; b2[q] = ph.b[j] * b2[q] + ph.a[j] * dye;
          hz[q] -= S * ((dxe + b1[q]) - (dye + b2[q]));
        }
        for (j = ia; j < ib; j++) { hz[(ia - 1) * Nh + j] += S * ie[ia]; hz[ib * Nh + j] -= S * ie[ib]; }
        for (q = 1; q < M - 1; q++) ie[q] -= S * (ih[q] - ih[q - 1]);
        ie[0] = Math.min(1, n / (3 * T)) * Math.sin(w * (n + 1));
        for (i = 0; i < Nh; i++) for (j = 1; j < N - 1; j++) {
          q = i * N + j; d = hz[i * Nh + j] - hz[i * Nh + j - 1];
          b3[q] = pe.b[j] * b3[q] + pe.a[j] * d; exf[q] += cex[q] * (d + b3[q]);
        }
        for (i = 1; i < N - 1; i++) for (j = 0; j < Nh; j++) {
          q = i * Nh + j; d = hz[i * Nh + j] - hz[(i - 1) * Nh + j];
          b4[q] = pe.b[i] * b4[q] + pe.a[i] * d; eyf[q] -= cey[q] * (d + b4[q]);
        }
        for (j = ia; j < ib; j++) { eyf[ia * Nh + j] += S * ih[ia - 1]; eyf[ib * Nh + j] -= S * ih[ib]; }
        for (i = ia; i < ib; i++) { exf[i * N + ia] -= S * ih[i]; exf[i * N + ib] += S * ih[i]; }
        if (n >= steps - 2 * T) {
          var hr_ = Math.cos(w * (n + 0.5)), hi_ = -Math.sin(w * (n + 0.5));
          for (q = 0; q < Nh * Nh; q++) { Fr[q] += hz[q] * hr_; Fi[q] += hz[q] * hi_; }
          Ir += ih[c] * hr_; Ii += ih[c] * hi_;
        }
      }
    }
    var NN = pol === 'te' ? N - 1 : N, den = Ir * Ir + Ii * Ii, ox = pol === 'te' ? 0.5 : 0;
    return {
      at: function (x, y) {                        // complex field / incident at the centre, bilinear, at (x, y) from the rod centre
        var X = cx + x - ox, Y = cx + y - ox, i0 = Math.floor(X), j0 = Math.floor(Y), fx = X - i0, fy = Y - j0, re = 0, im = 0;
        [[0, 0, (1 - fx) * (1 - fy)], [1, 0, fx * (1 - fy)], [0, 1, (1 - fx) * fy], [1, 1, fx * fy]].forEach(function (t) {
          var k = (i0 + t[0]) * NN + j0 + t[1]; re += t[2] * Fr[k]; im += t[2] * Fi[k];
        });
        return [(re * Ir + im * Ii) / den, (im * Ir - re * Ii) / den];
      },
      N: N
    };
  }

  /* -----------------------------------------------------------------------
     Figure: scattering by a rod, FDTD against the exact series
     ----------------------------------------------------------------------- */
  FIG['fig-fdtd6-cyl'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var pol = 'tm', nr = 1.5, ka = 3.14, ppw = 30;
    var tabs = buttons(container, ['TM: E along the rod', 'TE: E across the rod'], function (i) { pol = i ? 'te' : 'tm'; tabs(i); redraw(); });
    tabs(0);
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'fd6-n', label: 'Refractive index of the rod', min: 1.1, max: 3, step: 0.05, value: nr, unit: '', onChange: function (v) { nr = v; redraw(); } });
    FIG.slider(ctr, { id: 'fd6-ka', label: 'Size ka = 2πa/λ', min: 0.5, max: 5, step: 0.01, value: ka, unit: '', onChange: function (v) { ka = v; redraw(); } });
    FIG.select(ctr, { id: 'fd6-res', label: 'Resolution in air', value: String(ppw), options: [{ value: '15', label: '15 cells per wavelength' }, { value: '30', label: '30 cells per wavelength' }, { value: '45', label: '45 cells per wavelength' }], onChange: function (v) { ppw = parseInt(v, 10); redraw(); } });
    var out = readout(container);
    var redraw = debounce(function () { out.innerHTML = 'Running the FDTD simulation…'; setTimeout(function () { res = null; draw(); }, 20); }, 200);
    var res = null;
    function draw() {
      var c = C(), NP = 181, phi = [], k;
      for (k = 0; k < NP; k++) phi.push(Math.PI * k / (NP - 1));
      var rad = ka * ppw / (2 * Math.PI), R = 2 * rad, kr = 2 * ka;
      if (!res) { var t0 = performance.now(); res = { sim: rodFDTD(pol, ppw, rad, nr) }; res.ms = performance.now() - t0; }
      var sim = res.sim, ms = res.ms;
      var ex = cylinderSeries(pol, ka, nr, kr, phi), ea = [], fa = [], err = 0, emax = 0;
      for (k = 0; k < NP; k++) {
        var v = sim.at(R * Math.cos(phi[k]), R * Math.sin(phi[k]));
        ea.push(Math.hypot(ex[0][k], ex[1][k])); fa.push(Math.hypot(v[0], v[1]));
        err = Math.max(err, Math.hypot(v[0] - ex[0][k], v[1] - ex[1][k])); emax = Math.max(emax, ea[k]);
      }
      var top = Math.max(emax, Math.max.apply(null, fa)) * 1.08;
      var A = newSVG(svgWrap, container, 300, 'Graph of the scattered field around a rod against angle, from FDTD and from the exact series'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 54, R: W - 14, T: 14, B: 250, x0: 0, x1: 180, y0: 0, y1: top, xt: [[0, '0'], [30, '30'], [60, '60'], [90, '90'], [120, '120'], [150, '150'], [180, '180']], xl: 'scattering angle φ (degrees; 0 = forward)', yl: (pol === 'tm' ? '|Es|' : '|Hs|') + ' / incident, at r = 2a' };
      var ax = axes(svg, c, fs, o), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      poly(g, phi.map(function (p, i) { return [p * 180 / Math.PI, ea[i]]; }), ax.X, ax.Y, { stroke: c.ink, 'stroke-width': 1.6 });
      for (k = 0; k < NP; k += 4) el('circle', { cx: ax.X(phi[k] * 180 / Math.PI), cy: ax.Y(fa[k]), r: 3, fill: pol === 'tm' ? RED : BLUE }, g);
      legend(svg, [['exact series', c.ink], ['FDTD (dots)', pol === 'tm' ? RED : BLUE]], o.R - 130, o.T + 14, fs, c);
      out.innerHTML = 'Rod radius <strong>' + fmt(rad, 1) + '</strong> cells, grid ' + sim.N + ' × ' + sim.N + ', run in ' + Math.round(ms) + ' ms. Forward: FDTD <strong>' + fmt(fa[0], 3) + '</strong>, exact <strong>' + fmt(ea[0], 3) + '</strong>; backward: FDTD <strong>' + fmt(fa[NP - 1], 3) + '</strong>, exact <strong>' + fmt(ea[NP - 1], 3) + '</strong>. Largest error <strong>' + fmt(100 * err / emax, 1) + '%</strong> of the largest scattered field.' +
        NOTE + 'Inside the rod a wavelength spans ' + fmt(ppw / nr, 1) + ' cells; below about 15 the error grows quickly, most of all near a resonance of a high-index rod. The pattern is symmetric about φ = 0, so only 0–180° is shown, and the rod is staircased on the grid.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-fdtd6'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'For a structure that is uniform along z, Maxwell’s equations in 2D split into…', options: ['Two independent sets: TM (Ez, Hx, Hy) and TE (Hz, Ex, Ey)', 'One set of six coupled fields', 'Three sets of two fields', 'A single scalar equation for |E|'], answer: 0, explanation: 'With ∂/∂z = 0 the two triplets never couple, so each can be simulated on its own grid.' },
      { question: 'In the TM 2D Yee grid, where is Ez stored?', options: ['At the corners of the cells, surrounded by a loop of Hx and Hy', 'At the cell centres', 'On every edge', 'Only on the boundary'], answer: 0, explanation: 'Hx sits on the vertical edges and Hy on the horizontal edges, half a cell from each Ez.' },
      { question: 'Which polarisation excites a surface plasmon around the cross-section of a long silver wire?', options: ['TE, with E in the plane, across the wire', 'TM, with E along the wire', 'Both equally', 'Neither'], answer: 0, explanation: 'The plasmon needs an E field that crosses the metal surface, so that charges can pile up on it.' },
      { question: 'The 2D stability limit for square cells is…', options: ['S ≤ 1/√2', 'S ≤ 1', 'S ≤ 1/2', 'S ≤ 1/√3'], answer: 0, explanation: 'In D dimensions with equal cells, S ≤ 1/√D.' },
      { question: 'On a coarse 2D grid at S = 0.5, a circular wave from a point source…', options: ['Lags slightly more along the axes than along the diagonals', 'Lags more along the diagonals', 'Travels faster than c along the axes', 'Stays exactly circular'], answer: 0, explanation: 'The grid is anisotropic: the diagonal sees an effectively finer grid.' },
      { question: 'In the CPML, a derivative ∂/∂x inside the layer is replaced by…', options: ['(1/κ) ∂/∂x plus a running convolution ψ updated each step', 'Zero', 'The derivative times σ', 'A one-way wave equation'], answer: 0, explanation: 'ψ = bψ + a ∂/∂x carries the memory of 1/s_x, so no field has to be split.' },
      { question: 'What does the frequency shift α in the CPML improve?', options: ['Absorption of low frequencies and slowly decaying fields close to the layer', 'The Courant limit', 'The accuracy of the TF/SF source', 'Reflection of high frequencies only'], answer: 0, explanation: 'Without α, the stretching σ/(jωε₀) becomes huge at low frequency and the layer reflects the slow 2D tail.' },
      { question: 'A 10-cell CPML at σ_opt in the 2D test of this part leaves an error of about…', options: ['−90 dB', '−20 dB', '−6 dB', '0 dB'], answer: 0, explanation: 'First-order Mur edges gave −22 dB on the same test.' },
      { question: 'The exact solution for scattering by an infinite circular rod is…', options: ['A series of Bessel and Hankel functions, one term per angular order n', 'Only available numerically', 'The same as for a sphere', 'A single exponential'], answer: 0, explanation: 'Each angular order is matched at the rod’s surface by continuity of the tangential fields.' },
      { question: 'Halving the cell size for the staircased glass rod reduced the error…', options: ['By roughly two or more each time, as the staircase and dispersion errors shrink', 'Not at all', 'By a factor of 100', 'Only for TE'], answer: 0, explanation: 'TM went 2.8% → 1.2% → 0.5%; TE 4.9% → 0.9% → 0.2%.' }
    ]);
  };
})();
