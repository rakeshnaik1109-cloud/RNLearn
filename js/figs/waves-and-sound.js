/* ==========================================================================
   RNLearn — Waves and Sound (The Clockwork and the Field, Part 7)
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
    if (o.rotate) t.setAttribute('transform', 'rotate(' + o.rotate + ' ' + x + ' ' + y + ')');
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
  function choices(parent, labels, initial, onPick) {
    var row = div('', parent); row.style.cssText = ROW_CSS;
    var bs = labels.map(function (l, i) {
      var b = btn(l, row);
      b.addEventListener('click', function () { set(i); onPick(i); });
      return b;
    });
    function set(i) { bs.forEach(function (b, j) { b.classList.toggle('active', i === j); b.setAttribute('aria-pressed', i === j ? 'true' : 'false'); }); }
    set(initial);
    return { set: set };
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
      raised: FIG.getCSSVar('--surface-raised', '#f4f2ed'),
      warn: FIG.getCSSVar('--callout-warn', '#b45309'),
      tip: FIG.getCSSVar('--callout-tip', '#15803d'),
      key: FIG.getCSSVar('--callout-key', '#7c3aed')
    };
  }
  var READ_CSS = 'margin-top:0.6rem;padding:0.7rem 0.9rem;border:1px solid var(--border);border-radius:var(--radius-sm);background:var(--surface-raised);font-family:var(--font-sans);font-size:0.9rem;line-height:1.5;color:var(--ink-secondary);';
  var NOTE = '<br><span style="font-size:0.86rem;color:var(--ink-muted);">';
  var ROW_CSS = 'display:flex;gap:0.4rem;flex-wrap:wrap;align-items:center;margin-bottom:0.6rem;';
  var BLUE = '#2563eb', AMBER = '#d97706', GREEN = '#16a34a', PURPLE = '#7c3aed', TEAL = '#0e7490', RED = '#dc2626';

  /* Physics constants and maths helpers */
  var KB = 1.380649e-23, NA = 6.02214076e23, R_GAS = 8.314462618, H_PL = 6.62607015e-34, AMU = 1.66053907e-27, EV = 1.602176634e-19;
  function lgamma(x) {
    if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x);
    var g = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
    var y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t); var s = 1.000000000190015;
    for (var j = 0; j < 6; j++) s += g[j] / ++y;
    return -t + Math.log(2.5066282746310005 * s / x);
  }
  function lnChoose(n, k) { if (k < 0 || k > n) return -Infinity; return lgamma(n + 1) - lgamma(k + 1) - lgamma(n - k + 1); }
  function sup(n) { var m = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '.': '·' }; return String(n).split('').map(function (ch) { return m[ch] || ch; }).join(''); }
  function sig(v, d) { d = d || 3; if (!isFinite(v)) return '∞'; return Number(Number(v).toPrecision(d)).toLocaleString('en-GB', { maximumFractionDigits: 6 }); }
  function sci(v, d) {
    if (v === 0) return '0';
    if (!isFinite(v)) return '∞';
    var e = Math.floor(Math.log10(Math.abs(v))), m = v / Math.pow(10, e);
    if (e >= -2 && e < 4) return sig(v, d || 3);
    var ms = m.toFixed((d || 3) - 1);
    if (ms.indexOf('10') === 0) { e += 1; ms = (m / 10).toFixed((d || 3) - 1); }
    return ms + ' × 10' + sup(e);
  }
  function pow10(e) { return '10' + sup(e); }

  /* A simple axis frame: linear or log10 on each axis. Returns mapping functions. */
  function frame(svg, c, fs, o) {
    var L = o.L, R = o.R, T = o.T, B = o.B;
    function mapX(v) { var a = o.logX ? Math.log10(v) : v, a0 = o.logX ? Math.log10(o.x0) : o.x0, a1 = o.logX ? Math.log10(o.x1) : o.x1; return L + (a - a0) / (a1 - a0) * (R - L); }
    function mapY(v) { var a = o.logY ? Math.log10(v) : v, a0 = o.logY ? Math.log10(o.y0) : o.y0, a1 = o.logY ? Math.log10(o.y1) : o.y1; return B - (a - a0) / (a1 - a0) * (B - T); }
    (o.xt || []).forEach(function (t) {
      var v = t[0], x = mapX(v);
      if (o.grid !== false) el('line', { x1: x, y1: T, x2: x, y2: B, stroke: c.border, 'stroke-width': 1, 'stroke-dasharray': '3 3' }, svg);
      el('line', { x1: x, y1: B, x2: x, y2: B + 4, stroke: c.muted }, svg);
      txt(svg, x, B + 15, t[1], { size: fs(9.5), fill: c.muted });
    });
    (o.yt || []).forEach(function (t) {
      var v = t[0], y = mapY(v);
      if (o.grid !== false) el('line', { x1: L, y1: y, x2: R, y2: y, stroke: c.border, 'stroke-width': 1, 'stroke-dasharray': '3 3' }, svg);
      txt(svg, L - 5, y + 3.5, t[1], { anchor: 'end', size: fs(9.5), fill: c.muted });
    });
    el('line', { x1: L, y1: B, x2: R, y2: B, stroke: c.muted }, svg);
    el('line', { x1: L, y1: T, x2: L, y2: B, stroke: c.muted }, svg);
    if (o.xl) txt(svg, (L + R) / 2, B + 31, o.xl, { size: fs(10), fill: c.ink2 });
    if (o.yl) txt(svg, 12, (T + B) / 2, o.yl, { size: fs(10), fill: c.ink2, rotate: -90 });
    return { X: mapX, Y: mapY };
  }
  function line(svg, pts, col, w, extra) {
    if (pts.length < 2) return null;
    var a = { points: pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: 'none', stroke: col, 'stroke-width': w || 2, 'stroke-linejoin': 'round' };
    for (var k in (extra || {})) a[k] = extra[k];
    return el('polyline', a, svg);
  }
  function ticks(a, b, step, fmt) { var out = []; for (var v = a; v <= b + 1e-9; v += step) out.push([v, fmt ? fmt(v) : sig(v, 3)]); return out; }
  function logTicks(e0, e1, every) { var out = []; for (var e = e0; e <= e1; e += (every || 1)) out.push([Math.pow(10, e), pow10(e)]); return out; }

  /* Series map */
  var CP_PARTS = [
    ['Motion and Its Description', 'Galileo’s experiments, position, velocity and acceleration, vectors, free fall and projectiles.', 'Motion'],
    ['Newton’s Laws', 'Inertia, force and mass, action and reaction, friction, momentum and collisions.', 'Newton'],
    ['Energy and Work', 'Kinetic and potential energy, work, conservation of energy, power and machines.', 'Energy'],
    ['Rotation', 'Torque, moment of inertia, angular momentum, rolling, spinning tops and gyroscopes.', 'Rotation'],
    ['Gravity and Orbits', 'Kepler’s laws, universal gravitation, orbits and escape, tides and slingshots.', 'Gravity'],
    ['Oscillations and Chaos', 'Simple harmonic motion, damping, resonance, pendulums and the double pendulum’s chaos.', 'Chaos'],
    ['Waves and Sound', 'Travelling and standing waves, superposition, harmonics, beats, the Doppler effect and shock waves.', 'Waves'],
    ['Electricity and Magnetism', 'Charge and Coulomb’s law, fields and potential, circuits, magnetism and Faraday’s induction.', 'E & M'],
    ['Maxwell and Light', 'Maxwell’s equations, electromagnetic waves, the speed of light, refraction, lenses and interference.', 'Light'],
    ['Beyond Newton', 'Least action, Lagrange and Hamilton, Noether’s theorem, special relativity and the limits of classical physics.', 'Beyond']
  ];
  function seriesMap(figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var CUR = CP_PART, sel = CUR, N = CP_PARTS.length;
    var svgWrap = div('', container), out = div('', container);
    out.style.cssText = READ_CSS;
    var cols = [BLUE, GREEN, AMBER, TEAL];
    function colOf(i) { return cols[i < 4 ? 0 : i < 7 ? 1 : i < 9 ? 2 : 3]; }
    function draw() {
      var c = C(), narrow = (svgWrap.clientWidth || container.clientWidth || 700) < 560, per = narrow ? 5 : 10, rows = Math.ceil(N / per);
      var A = newSVG(svgWrap, container, rows * 74 + 14, 'Map of the ten parts of the series'), W = A.W, svg = A.svg, fs = A.fs;
      for (var i = 0; i < N; i++) {
        var rr = Math.floor(i / per), kk = i % per, cx = 26 + (W - 52) * (kk + 0.5) / per, cy = 32 + rr * 74, col = colOf(i);
        if (kk > 0) el('line', { x1: 26 + (W - 52) * (kk - 0.5) / per + 13, y1: cy, x2: cx - 13, y2: cy, stroke: c.border, 'stroke-width': 2 }, svg);
        var g = el('g', { tabindex: 0, role: 'button', 'aria-label': 'Part ' + (i + 1) + ': ' + CP_PARTS[i][0], style: 'cursor:pointer' }, svg);
        el('circle', { cx: cx, cy: cy, r: i + 1 === sel ? 14 : 11, fill: i + 1 === CUR ? col : c.surface, stroke: col, 'stroke-width': i + 1 === sel ? 3 : 2 }, g);
        txt(g, cx, cy + 4, String(i + 1), { size: fs(10), weight: 700, fill: i + 1 === CUR ? '#fff' : col });
        txt(g, cx, cy + 30, CP_PARTS[i][2], { size: fs(9), fill: c.ink2 });
        (function (n) { keyClick(g, function () { sel = n; draw(); }); })(i + 1);
      }
      out.innerHTML = '<strong>Part ' + sel + ': ' + CP_PARTS[sel - 1][0] + '.</strong> ' + CP_PARTS[sel - 1][1] + (sel === CUR ? ' <em>(you are here)</em>' : '') + NOTE + 'Blue: mechanics (Parts 1–4). Green: gravity, oscillations and waves (5–7). Amber: electricity, magnetism and light (8–9). Teal: beyond Newton (10).</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  }

  /* Approximate visible colour of a wavelength in nm (grey outside 380–750 nm) */
  function wlRGB(nm) {
    var r = 0, g = 0, b = 0;
    if (nm < 380 || nm > 750) return 'rgb(150,150,160)';
    if (nm < 440) { r = (440 - nm) / 60; b = 1; } else if (nm < 490) { g = (nm - 440) / 50; b = 1; } else if (nm < 510) { g = 1; b = (510 - nm) / 20; } else if (nm < 580) { r = (nm - 510) / 70; g = 1; } else if (nm < 645) { r = 1; g = (645 - nm) / 65; } else r = 1;
    var f = nm < 420 ? 0.3 + 0.7 * (nm - 380) / 40 : nm > 700 ? 0.3 + 0.7 * (750 - nm) / 50 : 1;
    return 'rgb(' + Math.round(255 * Math.pow(r * f, 0.8)) + ',' + Math.round(255 * Math.pow(g * f, 0.8)) + ',' + Math.round(255 * Math.pow(b * f, 0.8)) + ')';
  }

  /* Colour string to RGB triple */
  function rgbOf(col) { var t = document.createElement('canvas').getContext('2d'); t.fillStyle = '#000'; t.fillStyle = col; var h = t.fillStyle; if (h[0] === '#') return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; var m = h.match(/\d+/g); return m ? [+m[0], +m[1], +m[2]] : [230, 230, 230]; }

  /* Timeline */
  function timeline(figEl, ERAS, EVENTS) {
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
      var rows = W < 560 ? 3 : W < 860 ? 2 : 1, per = Math.ceil(EVENTS.length / rows), rowH = 118, H = rows * rowH + 6, pad = 34;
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
  }

  /* Canvas that fills its container width */
  function canvasIn(wrap, container, H, label) {
    wrap.innerHTML = '';
    var W = Math.max(300, Math.round(wrap.clientWidth || container.clientWidth || 680));
    var cc = FIG.createCanvas(wrap, W, H);
    cc.canvas.style.width = '100%';
    cc.canvas.setAttribute('role', 'img');
    cc.canvas.setAttribute('aria-label', label);
    return { ctx: cc.ctx, W: W, H: H };
  }
  function gauss() { var u = 1 - Math.random(), v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

  var CP_PART = 7;
  var G = 9.81;
  FIG['fig-cp-map'] = function (figEl) { seriesMap(figEl); };

  var AUD = null;
  function tone(freqs, dur) {
    try {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      if (!AUD) AUD = new AC();
      var t0 = AUD.currentTime, gain = AUD.createGain();
      gain.gain.setValueAtTime(0.0001, t0); gain.gain.exponentialRampToValueAtTime(0.15, t0 + 0.03); gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      gain.connect(AUD.destination);
      freqs.forEach(function (f) { var o = AUD.createOscillator(); o.type = 'sine'; o.frequency.value = f; o.connect(gain); o.start(t0); o.stop(t0 + dur + 0.05); });
    } catch (e) { }
  }

  FIG['fig-cp7-timeline'] = function (figEl) {
    timeline(figEl, [
      { name: 'Strings and harmony', color: AMBER },
      { name: 'The physics of sound', color: BLUE },
      { name: 'Moving sources', color: GREEN }
    ], [
      { year: 'c. 500 BC', icon: '🎼', era: 0, sec: 5, title: 'Pythagorean ratios', text: 'The Pythagoreans find that strings whose lengths are in simple ratios, 2:1 or 3:2, sound pleasing together.' },
      { year: '1636', icon: '🎻', era: 0, sec: 5, title: 'Mersenne’s laws', text: 'Marin Mersenne shows how a string’s pitch depends on its length, tension and weight, and measures the frequency of a note for the first time.' },
      { year: '1660', icon: '🔔', era: 1, sec: 4, title: 'A bell in a vacuum', text: 'Robert Boyle pumps the air from a jar containing a ticking watch; the sound fades away. Sound needs a medium.' },
      { year: '1687', icon: '📏', era: 1, sec: 4, title: 'Newton’s speed of sound', text: 'Newton calculates the speed of sound from the springiness of air and gets about 15% too little.' },
      { year: '1747', icon: '〰️', era: 0, sec: 3, title: 'The wave equation', text: 'Jean le Rond d’Alembert writes down and solves the equation for a vibrating string.' },
      { year: '1816', icon: '🌡️', era: 1, sec: 4, title: 'Laplace’s correction', text: 'Pierre-Simon Laplace explains Newton’s error: air heats slightly as a sound wave compresses it, making it stiffer.' },
      { year: '1842', icon: '🚂', era: 2, sec: 7, title: 'The Doppler effect', text: 'Christian Doppler proposes that the observed frequency of a wave depends on the motion of its source; in 1845 Buys Ballot tests it with trumpeters on a train.' },
      { year: '1863', icon: '👂', era: 0, sec: 6, title: 'On the Sensations of Tone', text: 'Hermann von Helmholtz explains musical timbre as a mixture of harmonics and dissonance as beats between them.' },
      { year: '1947', icon: '✈️', era: 2, sec: 7, title: 'Through the sound barrier', text: 'Chuck Yeager flies the Bell X-1 faster than sound.' }
    ]);
  };

  /* Standing waves on a string */
  FIG['fig-cp-string'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var n = 1, f1 = 110, mix = false, t = 0, last = null;
    var hc = choices(container, ['1st', '2nd', '3rd', '4th', '5th', 'Pluck (mix)'], 0, function (i) { if (i < 5) { n = i + 1; mix = false; } else mix = true; write(); });
    var svgWrap = div('', container);
    var row = div('', container); row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    FIG.button(row, { label: 'Play the note', onClick: function () { if (mix) tone([f1, 2 * f1, 3 * f1], 1.5); else tone([n * f1], 1.2); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    var AM = [1, 0.5, 0.3, 0.15, 0.1];
    function y(x, tt) {
      if (!mix) return Math.sin(n * Math.PI * x) * Math.cos(2 * Math.PI * n * tt);
      var s = 0; for (var k = 1; k <= 5; k++) s += AM[k - 1] * Math.sin(k * Math.PI * x) * Math.cos(2 * Math.PI * k * tt); return s / 1.4;
    }
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 170, 'A vibrating string showing standing waves with nodes and antinodes'), svg = A.svg, fs = A.fs, W = A.W;
      var x0 = 24, x1 = W - 24, cy = 80, amp = 52;
      el('rect', { x: x0 - 8, y: cy - 30, width: 8, height: 60, fill: c.ink2 }, svg); el('rect', { x: x1, y: cy - 30, width: 8, height: 60, fill: c.ink2 }, svg);
      if (!mix) {
        [1, -1].forEach(function (sg) { var pts = []; for (var i = 0; i <= 120; i++) { var x = i / 120; pts.push((x0 + x * (x1 - x0)).toFixed(1) + ',' + (cy - sg * amp * Math.sin(n * Math.PI * x)).toFixed(1)); } el('polyline', { points: pts.join(' '), fill: 'none', stroke: c.muted, 'stroke-dasharray': '3 4' }, svg); });
        for (var k = 0; k <= n; k++) { var xn = x0 + k / n * (x1 - x0); el('circle', { cx: xn, cy: cy, r: 4, fill: RED }, svg); }
      }
      var pts = []; for (var i = 0; i <= 200; i++) { var x = i / 200; pts.push((x0 + x * (x1 - x0)).toFixed(1) + ',' + (cy - amp * y(x, t)).toFixed(1)); }
      el('polyline', { points: pts.join(' '), fill: 'none', stroke: BLUE, 'stroke-width': 3 }, svg);
      txt(svg, W / 2, 160, mix ? 'a plucked string: harmonics 1–5 together' : (n === 1 ? 'fundamental: half a wavelength fits' : n + ' half-wavelengths fit; red dots are nodes'), { size: fs(11), fill: c.muted });
    }
    function write() {
      out.innerHTML = (mix ? 'A real plucked string vibrates in many harmonics at once: <strong>' + f1 + ', ' + 2 * f1 + ', ' + 3 * f1 + ' Hz…</strong> Their mixture gives the instrument its character, or timbre.' :
        'Harmonic <strong>' + n + '</strong>: frequency <strong>' + n * f1 + ' Hz</strong>, wavelength ' + (2 * 0.65 / n).toFixed(2) + ' m on a 0.65 m guitar string, ' + n + ' × the fundamental.') +
        NOTE + 'Only waves that fit a whole number of half-wavelengths between the fixed ends can persist, so a string sounds a fundamental and its whole-number multiples. Frequencies are those of a guitar’s A string. The motion is slowed down about 100 times; press Play to hear it at full speed.</span>';
    }
    write();
    FIG.animate(figEl, function (ts) {
      if (last === null) last = ts;
      var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
      t += dt * 0.7; draw();
    });
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Beats */
  FIG['fig-cp-beats'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var fa = 440, fb = 444;
    var svgWrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cp-bt-a', label: 'First tuning fork (Hz)', min: 430, max: 450, step: 1, value: fa, onChange: function (x) { fa = x; draw(); } });
    FIG.slider(ctr, { id: 'cp-bt-b', label: 'Second tuning fork (Hz)', min: 430, max: 450, step: 1, value: fb, onChange: function (x) { fb = x; draw(); } });
    var row = div('', container); row.style.cssText = ROW_CSS + 'margin-top:0.5rem;';
    FIG.button(row, { label: 'Play both', onClick: function () { tone([fa, fb], 3); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function draw() {
      var c = C(), A = newSVG(svgWrap, container, 270, 'Two sound waves of slightly different frequency and their sum, which swells and fades in beats'), svg = A.svg, fs = A.fs, W = A.W;
      var x0 = 14, x1 = W - 14, df = Math.abs(fa - fb), i, pts;
      txt(svg, x0, 14, 'Close-up of 20 milliseconds: the two waves', { anchor: 'start', size: fs(10), fill: c.ink2 });
      [[fa, BLUE], [fb, GREEN]].forEach(function (r) {
        pts = []; for (i = 0; i <= 600; i++) { var t = i / 600 * 0.02; pts.push((x0 + i / 600 * (x1 - x0)).toFixed(1) + ',' + (62 - 30 * Math.sin(2 * Math.PI * r[0] * t)).toFixed(1)); }
        el('polyline', { points: pts.join(' '), fill: 'none', stroke: r[1], 'stroke-width': 1.8 }, svg);
      });
      txt(svg, x0, 118, 'One whole second: the sum swells and fades', { anchor: 'start', size: fs(10), fill: c.ink2 });
      var cy = 190, amp = 30, up = [], dn = [];
      for (i = 0; i <= 400; i++) { var t2 = i / 400, e = amp * Math.abs(Math.cos(Math.PI * df * t2)), X = (x0 + i / 400 * (x1 - x0)).toFixed(1); up.push(X + ',' + (cy - e).toFixed(1)); dn.unshift(X + ',' + (cy + e).toFixed(1)); }
      el('polygon', { points: up.concat(dn).join(' '), fill: AMBER, 'fill-opacity': 0.55, stroke: AMBER, 'stroke-width': 1 }, svg);
      el('line', { x1: x0, y1: cy + amp + 14, x2: x1, y2: cy + amp + 14, stroke: c.muted }, svg);
      for (i = 0; i <= 4; i++) { var xx = x0 + i / 4 * (x1 - x0); el('line', { x1: xx, y1: cy + amp + 10, x2: xx, y2: cy + amp + 18, stroke: c.muted }, svg); txt(svg, xx, cy + amp + 30, (i / 4) + ' s', { anchor: i === 0 ? 'start' : (i === 4 ? 'end' : 'middle'), size: fs(9), fill: c.muted }); }
      out.innerHTML = (df === 0 ? 'The forks are <strong>in tune</strong>: the sum is a steady tone with no beats.' : 'The forks differ by ' + df + ' Hz, so the sum swells and fades <strong>' + df + ' time' + (df > 1 ? 's' : '') + ' per second</strong>: ' + df + ' beat' + (df > 1 ? 's' : '') + '.') +
        NOTE + 'Where the waves are in step they add; half a beat later they cancel. Piano tuners listen for beats and adjust a string until they slow and vanish. In the lower panel the individual vibrations, over 400 a second, are too close together to draw; the shaded band shows how loud the sum is.</span>';
    }
    draw();
    onResize(draw);
    onTheme(draw);
  };

  /* Doppler and Mach cone */
  FIG['fig-cp-doppler'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    container.innerHTML = '';
    var M = 0.5, waves = [], sx = 0, t = 0, lastEmit = 0, last = null, period = 0.35, cv;
    var wrap = div('', container);
    var ctr = div('fig-controls', container);
    FIG.slider(ctr, { id: 'cp-dp-m', label: 'Speed of the source (× speed of sound)', min: 0, max: 2, step: 0.1, value: M, onChange: function (x) { M = x; reset(); write(); } });
    var out = div('', container); out.style.cssText = READ_CSS;
    function reset() { waves = []; t = 0; lastEmit = -1; sx = 0; }
    function mk() { cv = canvasIn(wrap, container, 260, 'Wavefronts spreading from a moving source, bunched up ahead of it, and forming a cone when it moves faster than sound'); }
    function draw() {
      var c = C(), ctx = cv.ctx, W = cv.W, H = cv.H, sc = Math.min(W / 9, H / 4.6), cy = H / 2, ox = W * 0.2;
      ctx.clearRect(0, 0, W, H);
      var span = (W - 2 * ox) / sc, x = M > 0 ? ((sx % span) + span) % span : span / 2;
      waves.forEach(function (w) {
        var r = (t - w.t), cx = ox + (w.x - (sx - x)) * sc;
        ctx.strokeStyle = BLUE; ctx.globalAlpha = Math.max(0.1, 1 - r / 4.5); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, r * sc, 0, 7); ctx.stroke();
      });
      ctx.globalAlpha = 1;
      ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(ox + x * sc, cy, 6, 0, 7); ctx.fill();
      if (M > 1) {
        var ang = Math.asin(1 / M), L = 6;
        ctx.strokeStyle = AMBER; ctx.lineWidth = 2; ctx.setLineDash([6, 4]); ctx.beginPath();
        ctx.moveTo(ox + x * sc - L * Math.cos(ang) * sc, cy - L * Math.sin(ang) * sc); ctx.lineTo(ox + x * sc, cy); ctx.lineTo(ox + x * sc - L * Math.cos(ang) * sc, cy + L * Math.sin(ang) * sc); ctx.stroke(); ctx.setLineDash([]);
      }
    }
    function write() {
      var f0 = 500, s;
      if (M === 0) s = 'The source is at rest: the wavefronts are evenly spaced circles and everyone hears the same <strong>500 Hz</strong>.';
      else if (M < 1) s = 'Moving at ' + M.toFixed(1) + '× the speed of sound, the source crowds its waves together ahead and spreads them out behind. A 500 Hz source is heard at <strong>' + Math.round(f0 / (1 - M)) + ' Hz</strong> in front and <strong>' + Math.round(f0 / (1 + M)) + ' Hz</strong> behind.';
      else if (M === 1) s = 'At exactly the speed of sound the wavefronts pile up into a single wall in front of the source: the “sound barrier”.';
      else s = 'Faster than sound (Mach ' + M.toFixed(1) + '), the source outruns its own waves. They overlap along a cone of half-angle <strong>' + Math.round(Math.asin(1 / M) * 180 / Math.PI) + '°</strong> (sin θ = 1/M), heard as a <strong>sonic boom</strong> as the cone sweeps past.';
      out.innerHTML = s + NOTE + 'Each circle was emitted from where the source was at that moment. The pitch you hear depends on how often wavefronts reach you.</span>';
    }
    mk(); reset(); write();
    FIG.animate(figEl, function (ts) {
      if (last === null) last = ts;
      var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
      t += dt; sx += M * dt;
      if (t - lastEmit >= period) { waves.push({ t: t, x: sx }); lastEmit = t; }
      waves = waves.filter(function (w) { return t - w.t < 4.5; });
      var span = (cv.W - 2 * cv.W * 0.2) / Math.min(cv.W / 9, cv.H / 4.6);
      if (M > 0 && sx > span) { reset(); }
      draw();
    });
    onResize(function () { mk(); draw(); });
    onTheme(draw);
  };

  FIG['fig-quiz-cp7'] = function (figEl) {
    var container = figEl.querySelector('.fig-container');
    if (!container) return;
    FIG.quiz(container, [
      { question: 'A wave carries…', options: ['Matter from place to place', 'Energy and information, while the medium only oscillates', 'Nothing', 'Only light'], answer: 1, explanation: 'A cork bobs up and down as a wave passes.' },
      { question: 'Speed, frequency and wavelength are related by…', options: ['v = f λ', 'v = f / λ', 'v = λ / f', 'v = f + λ'], answer: 0, explanation: 'One wavelength passes per cycle.' },
      { question: 'Sound is a…', options: ['Transverse wave in empty space', 'Longitudinal pressure wave in a medium', 'Light wave', 'Particle stream'], answer: 1, explanation: 'Boyle’s bell fell silent in a vacuum.' },
      { question: 'You see lightning and hear thunder 6 seconds later. The storm is about…', options: ['200 m away', '2 km away', '20 km away', 'Overhead'], answer: 1, explanation: 'Sound travels about 343 m/s; light is effectively instant.' },
      { question: 'The second harmonic of a string has…', options: ['Half the frequency', 'Twice the frequency, with a node in the middle', 'The same frequency', 'No nodes'], answer: 1, explanation: 'Two half-wavelengths fit on the string.' },
      { question: 'To raise a string’s pitch by an octave at fixed length, you must multiply its tension by…', options: ['2', '4', '√2', '8'], answer: 1, explanation: 'Wave speed, and so frequency, goes as √tension.' },
      { question: 'Two tuning forks at 440 and 443 Hz played together give…', options: ['A 3 Hz tone', '3 beats per second', 'Silence', 'An 883 Hz note only'], answer: 1, explanation: 'Beat frequency = difference of frequencies.' },
      { question: 'An ambulance siren sounds higher as it approaches because…', options: ['The driver changes it', 'Wavefronts are bunched together in front of the moving source', 'Sound speeds up', 'Air gets thicker'], answer: 1, explanation: 'The Doppler effect.' },
      { question: 'A sonic boom is heard…', options: ['Only at the moment a plane breaks the sound barrier', 'Continuously along the ground beneath a supersonic aircraft as its shock cone sweeps by', 'Only by the pilot', 'Never'], answer: 1, explanation: 'The cone trails the aircraft the whole time it is supersonic.' },
      { question: 'Noise-cancelling headphones work by…', options: ['Blocking all sound with padding alone', 'Adding a wave that is out of step with the noise, so they cancel', 'Amplifying noise', 'Absorbing light'], answer: 1, explanation: 'Destructive interference.' }
    ]);
  };

})();
