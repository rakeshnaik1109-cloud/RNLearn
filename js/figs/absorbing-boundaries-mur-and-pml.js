/* ==========================================================================
   RNLearn — Maxwell on a Grid | Absorbing Boundaries, Part 4
   ========================================================================== */
(function () {
  'use strict';

  var SER_PART = 4;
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
     Shared: build a 1D simulation with a chosen boundary (S = 0.5)
     ----------------------------------------------------------------------- */
  function boundarySim(kind, nPml, ratio, inner, pad, src, wave) {
    var S = 0.5, m = 3, np = kind === 'pml' ? nPml : 0, N = inner + 2 * np + 2 * (pad || 0), off = np + (pad || 0);
    var lmax = 0.5 * S * ratio * 0.8 * (m + 1), prof = graded(np, N, lmax, m);
    var end = kind === 'pml' ? 'pec' : kind;
    var sim = Sim1D({ N: N, S: S, left: end, right: end, src: off + src, wave: wave,
      le: kind === 'pml' ? prof : null, lh: kind === 'pml' ? prof : null });
    sim.off = off; sim.np = np;
    return sim;
  }
  var REF_CACHE = {};
  function reflection(kind, nPml, ratio, width) {
    var inner = 400, src = 150, probe = 250, steps = 1600, wave = gauss(width, 4 * width);
    if (!REF_CACHE[width]) {   // reference: the same grid with its walls too far away to be reached
      var ref = boundarySim('pec', 0, 0, inner, 1600, src, wave);
      REF_CACHE[width] = ref.run(steps, ref.off + probe, new Float64Array(steps));
    }
    var tst = boundarySim(kind, nPml, ratio, inner, 0, src, wave);
    var a = REF_CACHE[width], b = tst.run(steps, tst.off + probe, new Float64Array(steps));
    var inc = 0, rr = 0;
    for (var s = 0; s < steps; s++) { inc = Math.max(inc, Math.abs(a[s])); rr = Math.max(rr, Math.abs(b[s] - a[s])); }
    return rr / inc;
  }

  /* -----------------------------------------------------------------------
     Figure: live comparison of boundaries
     ----------------------------------------------------------------------- */
  FIG['fig-fdtd4-live'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var kind = 'mur', nPml = 10, width = 20, inner = 260;
    var names = { pec: 'Metal wall', copy: 'Copy (S = 1 trick)', mur: 'Mur, first order', pml: 'PML' };
    var tabs = buttons(container, ['Metal wall', 'Copy (S = 1 trick)', 'Mur, first order', 'PML'], function (i) { kind = ['pec', 'copy', 'mur', 'pml'][i]; tabs(i); update(); });
    tabs(2);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'fd4-np', label: 'PML thickness', min: 2, max: 30, step: 1, value: nPml, unit: ' cells', onChange: function (v) { nPml = v; update(); } });
    FIG.slider(ctr, { id: 'fd4-w', label: 'Pulse width', min: 4, max: 60, step: 1, value: width, unit: ' time steps', onChange: function (v) { width = v; update(); } });
    var R = 0;
    var view = LiveView(figEl, container, {
      height: 230, perFrame: 3, label: 'Animation of a pulse leaving a one-dimensional grid through the chosen boundary',
      make: function () { return boundarySim(kind, nPml, 1, inner, 0, inner / 2, gauss(width, 4 * width)); },
      regions: function () {
        var s = view ? view.sim() : null, np = s ? s.np : 0, N = s ? s.N : inner;
        return np ? [{ a: 0, b: np, color: AMBER, label: 'PML' }, { a: N - 1 - np, b: N - 1, color: AMBER, label: 'PML' }] : [];
      },
      onFrame: function () { return names[kind] + ': reflection ' + dB(R) + ' (largest echo / pulse)'; }
    });
    function update() { R = reflection(kind, nPml, 1, width); view.restart(); }
    update();
  };

  /* -----------------------------------------------------------------------
     Figure: reflection against angle of incidence
     ----------------------------------------------------------------------- */
  FIG['fig-fdtd4-angle'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var d = 10, m = 3, ratio = 1;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'fd4-ad', label: 'PML thickness d', min: 2, max: 30, step: 1, value: d, unit: ' cells', onChange: function (v) { d = v; draw(); } });
    FIG.slider(ctr, { id: 'fd4-am', label: 'Grading power m', min: 1, max: 6, step: 1, value: m, unit: '', onChange: function (v) { m = v; draw(); } });
    FIG.slider(ctr, { id: 'fd4-ar', label: 'σ_max / σ_opt', min: 0.1, max: 3, step: 0.1, value: ratio, unit: '', onChange: function (v) { ratio = v; draw(); } });
    var out = readout(container);
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 270, 'Graph of reflection in decibels against angle of incidence for first- and second-order Mur boundaries and for a graded perfectly matched layer'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 54, R: W - 12, T: 14, B: 222, x0: 0, x1: 90, y0: -160, y1: 0, xl: 'angle of incidence (degrees)', yl: 'reflection (dB)', xt: [[0, '0'], [15, '15'], [30, '30'], [45, '45'], [60, '60'], [75, '75'], [90, '90']] };
      var ax = axes(svg, c, fs, o), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T), m1 = [], m2 = [], pm = [];
      var sdx = 0.8 * (m + 1) * ratio;
      for (var t = 0.5; t <= 89.5; t += 0.5) {
        var cs = Math.cos(t * Math.PI / 180), r1 = Math.abs((cs - 1) / (cs + 1));
        m1.push([t, 20 * Math.log10(Math.max(r1, 1e-9))]); m2.push([t, 40 * Math.log10(Math.max(r1, 1e-9))]);
        pm.push([t, 20 * Math.log10(Math.exp(-2 * sdx * d * cs / (m + 1)))]);
      }
      poly(g, m1, ax.X, ax.Y, { stroke: RED, 'stroke-width': 2.2 });
      poly(g, m2, ax.X, ax.Y, { stroke: AMBER, 'stroke-width': 2.2 });
      poly(g, pm, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.2 });
      legend(svg, [['Mur, first order', RED], ['Mur, second order', AMBER], ['graded PML (continuum theory)', BLUE]], o.L + 10, o.T + 14, fs, c);
      var r0 = Math.exp(-2 * sdx * d / (m + 1)), r60 = Math.exp(-2 * sdx * d * 0.5 / (m + 1));
      out.innerHTML = 'PML at normal incidence: <strong>' + dB(r0) + '</strong>; at 60°: <strong>' + dB(r60) + '</strong>. Mur, first order, at 60°: <strong>' + dB(1 / 3) + '</strong>.' +
        NOTE + 'These are continuum formulas. On a real grid the PML’s own discretisation adds a floor, typically −60 to −110 dB in 1D (Figure 4), and the CPML of Part 6 is needed for evanescent waves.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* -----------------------------------------------------------------------
     Figure: PML reflection against conductivity
     ----------------------------------------------------------------------- */
  FIG['fig-fdtd4-pml'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var nPml = 10;
    var svgWrap = div('', container), ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'fd4-pn', label: 'PML thickness', min: 2, max: 30, step: 1, value: nPml, unit: ' cells', onChange: function (v) { nPml = v; redraw(); } });
    var out = readout(container);
    var redraw = debounce(draw, 120);
    function draw() {
      var ratios = [], R = [], best = 0;
      for (var k = 0; k <= 20; k++) ratios.push(0.1 * Math.pow(100, k / 20));
      ratios.forEach(function (r, i) { var v = 20 * Math.log10(Math.max(reflection('pml', nPml, r, 24), 1e-12)); R.push([r, v]); if (v < R[best][1]) best = i; });
      var c = C(), A = newSVG(svgWrap, container, 270, 'Graph of the measured reflection of a one-dimensional PML against its maximum conductivity'), svg = A.svg, fs = A.fs, W = A.W;
      var o = { L: 54, R: W - 12, T: 14, B: 222, x0: 0.1, x1: 10, y0: -130, y1: 0, logX: true, xl: 'σ_max / σ_opt', yl: 'reflection (dB)', xt: [[0.1, '0.1'], [0.3, '0.3'], [1, '1'], [3, '3'], [10, '10']] };
      var ax = axes(svg, c, fs, o), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T);
      var theory = ratios.map(function (r) { return [r, Math.max(-200, 20 * Math.log10(Math.exp(-2 * 0.8 * r * nPml)))]; });
      poly(g, theory, ax.X, ax.Y, { stroke: c.ink, 'stroke-width': 1.2, 'stroke-dasharray': '5 4' });
      poly(g, R, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.4 });
      R.forEach(function (p) { el('circle', { cx: ax.X(p[0]), cy: ax.Y(p[1]), r: 3, fill: BLUE }, g); });
      el('line', { x1: ax.X(1), y1: o.T, x2: ax.X(1), y2: o.B, stroke: c.faint, 'stroke-dasharray': '3 3' }, svg);
      legend(svg, [['measured on the grid', BLUE], ['continuum theory (round trip)', c.ink, '5 4']], o.R - 210, o.B - 34, fs, c);
      out.innerHTML = nPml + '-cell PML (m = 3): <strong>' + fmt(R[best][1], 1) + ' dB</strong> at best, with σ_max = ' + fmt(R[best][0], 2) + ' × σ_opt; at σ_opt itself ' + fmt(20 * Math.log10(reflection('pml', nPml, 1, 24)), 1) + ' dB.' +
        NOTE + 'To the left, the wave survives the round trip through the layer and the metal behind it. To the right, the loss rises so steeply from cell to cell that the grid itself reflects. Each run takes a moment; it is a real FDTD simulation.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  FIG['fig-quiz-fdtd4'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'Why does an FDTD grid need absorbing boundaries?', options: ['Memory is finite, but the space being modelled is usually open', 'To make the time step larger', 'To keep Gauss’s law satisfied', 'To add a source'], answer: 0, explanation: 'Without them, the edge of the grid acts like a mirror.' },
      { question: 'Mur’s first-order condition is derived from…', options: ['A one-way wave equation applied at the edge', 'Gauss’s law', 'A lossy material', 'The Fresnel equations'], answer: 0, explanation: 'It lets the field at the edge depend only on waves travelling outwards.' },
      { question: 'A first-order Mur boundary reflects most strongly for waves arriving…', options: ['At grazing angles, nearly parallel to the boundary', 'Straight on', 'At exactly 45°', 'From inside a metal'], answer: 0, explanation: 'Its reflection is |(cos θ − 1)/(cos θ + 1)|, which tends to 1 as θ → 90°.' },
      { question: 'In 1D, what makes a lossy layer “perfectly matched”?', options: ['σ_m/μ₀ = σ/ε₀, so its impedance equals that of free space', 'σ = 0', 'A very thick metal', 'An odd number of cells'], answer: 0, explanation: 'Electric and magnetic losses balance, so the wave sees no change of impedance on entering.' },
      { question: 'Who invented the perfectly matched layer?', options: ['Jean-Pierre Bérenger, in 1994', 'Gerrit Mur, in 1981', 'Kane Yee, in 1966', 'James Clerk Maxwell, in 1865'], answer: 0, explanation: 'Bérenger’s split-field PML appeared in the Journal of Computational Physics.' },
      { question: 'Why is the PML conductivity graded rather than constant?', options: ['A sudden jump in σ reflects on a discrete grid', 'Constant σ is unstable', 'Grading saves memory', 'It is required by Gauss’s law'], answer: 0, explanation: 'In the continuum any σ is reflectionless; on the grid, smooth growth keeps the numerical reflection small.' },
      { question: 'Increasing σ_max far beyond the optimum makes the PML…', options: ['Reflect more, from its own steep grading', 'Reflect nothing at all', 'Unstable', 'Transparent'], answer: 0, explanation: 'Too little loss lets the wave reach the wall; too much makes the grid reflect.' },
      { question: 'The continuum reflection of a graded PML backed by metal is…', options: ['exp(−2 η₀ σ_max d cos θ /(m + 1))', '(cos θ − 1)/(cos θ + 1)', 'Always zero', '1/(m + 1)'], answer: 0, explanation: 'The wave loses amplitude on the way in and on the way back out.' },
      { question: 'Which waves does a standard PML absorb poorly, so that the CPML adds the parameter α?', options: ['Evanescent and very low-frequency waves', 'Waves at normal incidence', 'High-frequency waves', 'Waves in vacuum'], answer: 0, explanation: 'The complex-frequency-shifted stretching handles them (Part 6).' },
      { question: 'A rule of thumb for PML thickness in practice is…', options: ['About 8 to 20 cells, or half a wavelength or more', '1 cell', 'Equal to the whole grid', 'Exactly 3 cells'], answer: 0, explanation: 'Thicker layers reflect less but cost cells and time; Part 6 tunes them in 2D.' }
    ]);
  };
})();
