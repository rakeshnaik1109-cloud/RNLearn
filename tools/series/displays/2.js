  var ERAS = [{ name: 'Tubes and electrons', color: '#2563eb' }, { name: 'Television', color: '#d97706' }, { name: 'Colour', color: '#dc2626' }];
  var EVENTS = [
    { year: '1858', icon: '🧲', era: 0, sec: 1, title: 'A glow that moves', text: 'Julius Plücker sees that a magnet moves the glow in an evacuated tube.' },
    { year: '1897', icon: '⚡', era: 0, sec: 1, title: 'The Braun tube', text: 'Ferdinand Braun builds a tube in which a beam draws on a glowing screen. J. J. Thomson identifies the electron.' },
    { year: '1908', icon: '✉️', era: 1, sec: 4, title: 'A letter to Nature', text: 'Alan Campbell-Swinton describes television with tubes at both ends.' },
    { year: '1926', icon: '🇯🇵', era: 1, sec: 4, title: 'イ on a screen', text: 'Kenjiro Takayanagi shows a character on a CRT.' },
    { year: '1927', icon: '📺', era: 1, sec: 4, title: 'A straight line', text: 'Philo Farnsworth sends a picture with an all-electronic system.' },
    { year: '1936', icon: '🗼', era: 1, sec: 4, title: 'Regular service', text: 'The BBC starts broadcasting from Alexandra Palace.' },
    { year: '1954', icon: '🌈', era: 2, sec: 5, title: 'RCA CT-100', text: 'The first colour sets with a shadow mask tube go on sale.' },
    { year: '1964', icon: '🔴', era: 2, sec: 5, title: 'Europium red', text: 'A rare-earth phosphor makes colour pictures much brighter.' },
    { year: '1968', icon: '🟦', era: 2, sec: 5, title: 'Trinitron', text: 'Sony puts three beams in a row and replaces the holes with a grille of wires.' },
    { year: '2007', icon: '📉', era: 1, sec: 6, title: 'The end begins', text: 'Flat LCD sets start to outsell CRTs worldwide.' }
  ];
/* figures */
  /* Figure: gun */
  mk('fig-ds2-gun', function (q) {
    var kV = 25, mT = 4, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ds2-v', 'Voltage', 2, 30, 1, kV, 'kV', function (v) { kV = v; draw(); }); sld(ctr, 'ds2-b', 'Coil field', -8, 8, 0.1, mT, 'mT', function (v) { mT = v; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 250, 'Side view of an electron gun, deflection coils and screen'), svg = S.svg, fs = S.fs, W = S.W;
      var g = 1 + kV / 511, beta = Math.sqrt(1 - 1 / (g * g)), p = g * 9.109e-31 * beta * 2.998e8, B = mT * 1e-3, Ld = 0.05, D = 0.30, H = 0.18, th = 0, y1 = 0;
      if (Math.abs(B) > 1e-9) { var r = p / (1.602e-19 * Math.abs(B)); if (Ld < r) { th = Math.asin(Ld / r); y1 = r * (1 - Math.cos(th)); } else { th = Math.PI / 2; y1 = r; } th *= Math.sign(B); y1 *= Math.sign(B); }
      var yl = y1 + D * Math.tan(th), hit = Math.abs(th) < Math.PI / 2 - 0.01 && Math.abs(yl) <= H;
      var x0 = 20, xg = 0.12, sc = (W - 60) / (xg + Ld + D), X = function (x) { return x0 + x * sc; }, Y = function (y) { return 125 - y * 105 / H; };
      box(svg, X(0), Y(0) - 10, X(xg * 0.8) - X(0), 20, c.raised, 1, c.muted); txt(svg, X(xg * 0.4), Y(0) + 28, 'gun', { size: fs(10), fill: c.ink2 });
      box(svg, X(xg), Y(0) - 34, X(xg + Ld) - X(xg), 10, AMBER, 0.6); box(svg, X(xg), Y(0) + 24, X(xg + Ld) - X(xg), 10, AMBER, 0.6); txt(svg, X(xg + Ld / 2), Y(0) - 40, 'coils', { size: fs(10), fill: AMBER });
      line(svg, X(xg + Ld + D), Y(H), X(xg + Ld + D), Y(-H), TEAL, 4); txt(svg, X(xg + Ld + D) - 6, Y(H) - 6, 'screen', { size: fs(10), fill: TEAL, anchor: 'end' });
      var P = [[X(xg * 0.8), Y(0)], [X(xg), Y(0)]], k; for (k = 1; k <= 20; k++) { var s = Ld * k / 20, yy = 0; if (Math.abs(B) > 1e-9) { var rr = p / (1.602e-19 * Math.abs(B)); yy = Math.sign(B) * (rr - Math.sqrt(Math.max(0, rr * rr - s * s))); } P.push([X(xg + s), Y(yy)]); }
      var xe = xg + Ld + (hit ? D : Math.min(D, (Math.sign(th) * H * 1.15 - y1) / (Math.tan(th) || 1e-9)));
      P.push([X(xe), Y(y1 + (xe - xg - Ld) * Math.tan(th))]); pts(svg, P, { stroke: BLUE, 'stroke-width': 2.5 });
      if (hit) { dot(svg, X(xg + Ld + D), Y(yl), 7, '#22c55e', c.surface); }
      out.innerHTML = 'Electrons leave the gun at <strong>' + Math.round(100 * beta) + '% of the speed of light</strong> (' + p3(beta * 299792) + ' km/s).<br>' + (hit ? 'The spot lands <strong>' + Math.round(yl * 1000) + ' mm</strong> ' + (yl >= 0 ? 'above' : 'below') + ' the centre.' : 'The beam misses the screen: the field is too strong for this voltage.') + ' Faster electrons are bent less, so a higher voltage needs stronger coils.' + NOTE + 'A 5 cm coil region and 30 cm to a screen 36 cm high. The Earth’s field is about 0.05 mT.</span>';
    }
    live(draw);
  });

  /* Figure: raster */
  mk('fig-ds2-raster', function (q) {
    var N = 15, il = 0, prog = 1, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ds2-n', 'Lines', 5, 41, 2, N, '', function (v) { N = v; prog = 1; draw(); }); var set = buttons(ctr, ['Progressive', 'Interlaced'], function (i) { il = i; set(i); prog = 1; draw(); }); set(0); acts(ctr, ['▶ Draw'], function () { motion(6, function (t) { prog = t / 6; draw(); }); }); var out = readout(q);
    function order() { var o = [], i; if (!il) { for (i = 0; i < N; i++) o.push(i); } else { for (i = 0; i < N; i += 2) o.push(i); for (i = 1; i < N; i += 2) o.push(i); } return o; }
    function draw() {
      var c = C(), S = newSVG(w, q, 260, 'A spot drawing a picture line by line'), svg = S.svg, fs = S.fs, ww = Math.min(S.W - 40, 400), hh = ww * 0.75 > 220 ? 220 : ww * 0.75, x0 = (S.W - ww) / 2, y0 = 12, o = order(), done = prog * N, i;
      box(svg, x0, y0, ww, hh, '#0b1020', 1, c.border);
      for (i = 0; i < N; i++) { var k = o[i], y = y0 + (k + 0.5) * hh / N, f = clamp(done - i, 0, 1); if (f <= 0) break; var x1 = x0 + 6 + f * (ww - 12), fade = Math.max(0.25, 1 - (done - i) / (N * 1.2)); line(svg, x0 + 6, y, x1, y, il && k % 2 ? '#7dd3fc' : '#a7f3d0', Math.max(1.2, hh / N * 0.55), 'none').setAttribute('stroke-opacity', fade.toFixed(2)); if (f < 1) dot(svg, x1, y, 5, '#fff'); else if (i + 1 < N && done - i < 1.05) { var yn = y0 + (o[i + 1] + 0.5) * hh / N; line(svg, x0 + ww - 6, y, x0 + 6, yn, '#64748b', 1, '3 3'); } }
      txt(svg, S.W / 2, y0 + hh + 18, il ? 'odd lines first, then even lines' : 'every line in turn', { size: fs(10), fill: c.ink2 });
      out.innerHTML = (il ? '<strong>Interlaced</strong>: one pass draws every other line, the next pass fills the gaps. The screen is covered twice as often, so it flickers less, with no extra signal.' : '<strong>Progressive</strong>: each pass draws every line from top to bottom.') + '<br>Real systems: 405 lines (UK, 1936), 525 (USA, 1941), 625 (Europe), all interlaced: 50 or 60 half-pictures a second.' + NOTE + 'The dashed lines are the quick jumps back to the left, during which the beam is switched off. Faded lines show the afterglow dying away.</span>';
    }
    live(draw);
  });

  /* Figure: mask */
  mk('fig-ds2-mask', function (q) {
    var dlt = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ds2-d', 'Stray magnetic field', -100, 100, 5, dlt, '%', function (v) { dlt = v; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 280, 'Three beams passing through a mask onto red, green and blue stripes'), svg = S.svg, fs = S.fs, W = S.W, xg = 30, xm = W * 0.62, xs = W - 40, cy = 135, ph = 56, M = xm - xg, gp = xs - xm, P3 = ph * (M + gp) / M, s = P3 / 3 * M / gp, cols = [RED, GREEN, BLUE], k, h, sw = P3 / 3, shift = dlt / 100 * sw;
      line(svg, xm, 10, xm, 262, c.muted, 4); [-2, -1, 0, 1, 2].forEach(function (h) { box(svg, xm - 3, cy + h * ph - 5, 6, 10, c.surface); });
      for (h = -3; h <= 3; h++) for (k = 0; k < 3; k++) { var yc = cy + h * P3 + (k - 1) * sw; if (yc - sw / 2 > 4 && yc + sw / 2 < 266) box(svg, xs, yc - sw / 2 + 1, 14, sw - 2, cols[k], 0.85); }
      var good = 0;
      [-1, 0, 1].forEach(function (gi, k) { var yg = cy - gi * s; dot(svg, xg, yg, 7, cols[k], c.surface); [-1, 0, 1].forEach(function (h) { var yh = cy + h * ph, yl = yh + (yh - yg) * gp / M + shift; line(svg, xg, yg, xm, yh, cols[k], 1.4).setAttribute('stroke-opacity', '0.75'); line(svg, xm, yh, xs, yl, cols[k], 1.4).setAttribute('stroke-opacity', '0.75'); dot(svg, xs - 2, yl, 3.5, cols[k], '#fff'); }); });
      var off = Math.abs(shift) / sw, pure = Math.max(0, 1 - Math.max(0, off - 0.2) / 0.6);
      txt(svg, xg + 4, 22, 'three guns', { size: fs(10), fill: c.ink2, anchor: 'start' }); txt(svg, xm, 276, 'mask', { size: fs(10), fill: c.ink2 }); txt(svg, xs + 7, 276, 'screen', { size: fs(10), fill: c.ink2 });
      out.innerHTML = 'Each beam goes through the same holes but at its own angle, so it lands on its own colour. ' + (pure > 0.99 ? 'All beams hit their own stripes: <strong>pure colours</strong>.' : 'The beams are pushed by ' + Math.round(100 * off) + '% of a stripe: ' + (pure > 0 ? 'some electrons hit the wrong colour, and a red area turns orange or purple.' : 'they land on the wrong colours altogether.')) + NOTE + 'Seen from above, not to scale. The real gap between mask and screen is about a centimetre. A magnet or the Earth’s field shifts the beams like the slider does. Most electrons hit the mask between the holes and only heat it.</span>';
    }
    live(draw);
  });

  /* Figure: flicker */
  mk('fig-ds2-flicker', function (q) {
    var lt = 0.3, hz = 60, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ds2-t', 'Afterglow time', -1.3, 1.3, 0.1, lt, '', function (v) { lt = v; draw(); }); var R = [50, 60, 85, 100], set = buttons(ctr, R.map(function (r) { return r + ' Hz'; }), function (i) { hz = R[i]; set(i); draw(); }); set(1); var out = readout(q);
    function draw() {
      var tau = Math.pow(10, lt), T = 1000 / hz, c = C(), S = newSVG(w, q, 230, 'Brightness of one phosphor spot over time'), svg = S.svg, fs = S.fs, o = wide({ L: 54, R: S.W - 14, T: 14, B: 180, x0: 0, x1: 60, y0: 0, y1: 1.05, xl: 'time (ms)', yl: 'brightness' }, S.W), ax = plotAxes(svg, c, fs, o);
      setVal(ctr, 'ds2-t', p2(tau) + ' ms');
      function Lb(t) { var s = 0; for (var n = 0; n * T <= t; n++) s += Math.exp(-(t - n * T) / tau); return s; } var mx = 1 / (1 - Math.exp(-T / tau));
      fplot(svg, ax, o, function (t) { return Lb(t) / mx; }, { stroke: AMBER, 'stroke-width': 2.2 }, 1200);
      var mn = Math.exp(-T / tau) * mx, mean = tau / T, mod = (mx - mn) / (mx + mn);
      hline(svg, ax, o, mean / mx, c.muted);
      out.innerHTML = 'Each spot is lit every <strong>' + p2(T) + ' ms</strong> and fades with a time of ' + p2(tau) + ' ms. Between visits its brightness swings by <strong>' + Math.round(100 * mod) + '%</strong> around the average.<br>' + (mod > 0.5 && hz < 70 ? 'Most people notice this at the edge of vision on a large bright screen.' : mod > 0.5 ? 'At this rate few people see any flicker.' : 'The glow lasts long enough to smooth it out, but moving objects would leave trails.') + NOTE + 'The dashed line is the average brightness. TV phosphors fade within about a millisecond. Radar screens used phosphors that glowed for seconds.</span>';
    }
    live(draw);
  });

  quiz([
    ['What did J. J. Thomson show in 1897?', 'Cathode rays are streams of electrons', 'Light is a wave', 'Phosphors glow green', 'Magnets cannot move rays', 'They are tiny charged particles.'],
    ['How does a CRT get electrons out of the cathode?', 'It heats the cathode', 'It shines light on it', 'It cools it', 'It hits it with X-rays', 'Hot metals release electrons.'],
    ['About how fast are the electrons in a 25 kV tube?', '30% of the speed of light', '1% of the speed of light', 'The speed of sound', 'Faster than light', 'γ = 1.049, v/c ≈ 0.30.'],
    ['What steers the beam in a TV tube?', 'Magnetic coils around the neck', 'Mirrors', 'The phosphor', 'Gravity', 'The yoke bends the beam.'],
    ['What is a raster?', 'Drawing a picture line by line', 'A grid of pixels made of glass', 'A colour filter', 'A kind of phosphor', 'The spot sweeps like eyes reading a page.'],
    ['Why was interlacing used?', 'To cover the screen twice as often without more signal', 'To make colours', 'To save phosphor', 'To make the tube lighter', 'Fewer flicker problems for the same bandwidth.'],
    ['What does the shadow mask do?', 'Lets each beam hit only its own colour', 'Blocks X-rays', 'Focuses the beam', 'Holds the vacuum', 'The other colours are in its shadow.'],
    ['Why were CRTs so deep?', 'The beam needs distance to reach the corners', 'The phosphor is thick', 'The coils are large', 'For cooling', 'A tube is about as deep as it is wide.'],
    ['What did the Trinitron use instead of holes?', 'A grille of fine vertical wires', 'No mask at all', 'A liquid crystal', 'Glass prisms', 'Three beams in a row and a wire grille.'],
    ['Why did office workers set monitors to 85 Hz?', 'To stop flicker at the edge of vision', 'To save power', 'To make colours brighter', 'To reduce X-rays', 'Faster refresh means less flicker.']
  ]);
