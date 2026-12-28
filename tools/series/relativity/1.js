  var ERAS = [{ name: 'Motion', color: '#2563eb' }, { name: 'Light and ether', color: '#d97706' }, { name: 'Relativity', color: '#7c3aed' }];
  var EVENTS = [
    { year: '1632', icon: '⛵', era: 0, sec: 1, title: 'The cabin below deck', text: 'Galileo argues that nothing inside a smoothly moving ship betrays its motion.' },
    { year: '1676', icon: '🪐', era: 1, sec: 4, title: 'Light takes time', text: 'Ole Rømer reads it from the late moons of Jupiter.' },
    { year: '1865', icon: '🧲', era: 1, sec: 4, title: 'Light is a wave of fields', text: 'James Clerk Maxwell finds its speed in the equations of electricity and magnetism.' },
    { year: '1887', icon: '🪞', era: 1, sec: 5, title: 'The great nothing', text: 'Albert Michelson and Edward Morley look for the ether wind and do not find it.' },
    { year: '1905', icon: '💡', era: 2, sec: 6, title: 'Two sentences', text: 'Albert Einstein builds special relativity on two principles.' },
    { year: '1964', icon: '⚛️', era: 2, sec: 7, title: 'Light from racing particles', text: 'At CERN, light from pions close to the speed of light is no faster than any other.' },
    { year: '2009', icon: '🔄', era: 2, sec: 5, title: 'Seventeen decimal places', text: 'Rotating laser resonators in Berlin still find no preferred direction.' }
  ];
/* figures */
  /* Figure: the ball from the mast */
  mk('fig-rl1-ship', function (q) {
    var k = 0, v = 8, t = 60, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['From the quay', 'On board'], function (i) { k = i; draw(); }); sld(ctr, 'rl1-v', 'Speed of the ship', 0, 14, 1, v, ' m/s', function (x) { v = x; draw(); }); sld(ctr, 'rl1-t', 'Time', 0, 100, 1, t, ' %', function (x) { t = x; draw(); }); var out = readout(q);
    function draw() {
      set(k); var c = C(), S = newSVG(w, q, 310, 'A ball falling from the mast of a ship'), svg = S.svg, fs = S.fs, W = S.W, T = Math.sqrt(40 / 9.8), s = T * t / 100, z = Math.min(9.5, (W - 150) / 30), sea = 268, x0 = k ? W / 2 : 80, X = x0 + (k ? 0 : v * s * z), deck = sea - 20, qx = k ? W / 2 - v * s * z + (W > 560 ? 160 : 90) : W - 40, h = function (u) { return deck - (20 - 4.9 * u * u) * z; }, i, P = [], G; box(svg, 0, sea, W, 42, BLUE, 0.25); G = clipG(svg, 0, 0, W, 310); [0, 1, 2].forEach(function (j) { var xx = qx - j * W * 0.75; box(G, xx, sea - 34, 8, 40, c.muted, 0.8); shape(G, [[xx - 12, sea - 34], [xx + 20, sea - 34], [xx + 4, sea - 52]], { fill: RED, 'fill-opacity': 0.5 }); }); shape(svg, [[X - 62, deck], [X + 72, deck], [X + 52, sea + 12], [X - 48, sea + 12]], { fill: AMBER, 'fill-opacity': 0.75 }); box(svg, X - 11, deck - 20 * z - 14, 5, 20 * z + 14, c.ink2); for (i = 0; i <= 40; i++) { var u = s * i / 40; P.push([x0 + (k ? 0 : v * u * z), h(u)]); } polyline(svg, P, { stroke: RED, 'stroke-width': 2.4, 'stroke-dasharray': '5 4' }); [0, 0.25, 0.5, 0.75].forEach(function (f) { var u = T * f; if (u < s) dot(svg, x0 + (k ? 0 : v * u * z), h(u), 4, RED); }); dot(svg, X, h(s), 7, RED, c.surface); if (!k && v) { arrow(svg, X + 80, deck + 10, X + 84 + v * 3, deck + 10, c.ink2, 2.2); }
      txt(svg, 12, 18, k ? 'the ship at rest, the shore moves' : 'the shore at rest, the ship moves', { anchor: 'start', size: fs(10.5), fill: c.muted });
      out.innerHTML = 'After <strong>' + num(s, 1) + ' s</strong> the ball has fallen ' + num(4.9 * s * s, 1) + ' m. ' + (k ? 'On board it falls <strong>straight down</strong>, whatever the speed of the ship.' : 'Seen from the quay it has also moved ' + num(v * s, 1) + ' m forwards, just as far as the mast' + (v ? '. Its path is a <strong>curve</strong>.' : '.')) + (t === 100 ? ' It lands at the foot of the mast.' : '') + NOTE + 'Mast 20 m high, without air resistance.</span>';
    }
    live(draw);
  });

  /* Figure: the race in the ether wind */
  mk('fig-rl1-race', function (q) {
    var v = 0.5, t = 55, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'rl1-w', 'Ether wind (share of the speed of light)', 0, 0.8, 0.05, v, '', function (x) { v = x; draw(); }); sld(ctr, 'rl1-s', 'Time', 0, 100, 1, t, ' %', function (x) { t = x; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 300, 'Two flashes of light along and across an ether wind'), svg = S.svg, fs = S.fs, W = S.W, g = gam(v), Ta = 2 * g * g, Tb = 2 * g, s = Ta * t / 100, L = Math.min(200, (W - 130) / 1.2), ox = W / 2 - L / 2, oy = 258, i, G = clipG(svg, 0, 0, W, 300); for (i = 0; i < 40; i++) { var xx = ((i * 137 + 1000 - v * s * L * 0.9) % (W + 60) + W + 60) % (W + 60) - 30, yy = 14 + (i * 53) % 272; if (v > 0) line(G, xx, yy, xx + 8 + 26 * v, yy, c.faint, 1.2); } line(svg, ox, oy, ox + L, oy, c.border, 5); line(svg, ox, oy, ox, oy - L, c.border, 5); box(svg, ox + L, oy - 16, 6, 32, c.ink2); box(svg, ox - 16, oy - L - 6, 32, 6, c.ink2); var t1 = 1 / (1 - v), pa = s < t1 ? s * (1 - v) : Math.max(0, 1 - (s - t1) * (1 + v)), pb = s < g ? s / g : Math.max(0, 2 - s / g); dot(svg, ox + pa * L, oy, 8, BLUE, c.surface); dot(svg, ox, oy - pb * L, 8, RED, c.surface); dot(svg, ox, oy, 4, c.ink); if (v > 0) { arrow(svg, W - 26, 26, W - 40 - 60 * v, 26, c.ink2, 2.4); txt(svg, W - 26, 46, 'ether wind', { anchor: 'end', size: fs(10), fill: c.ink2 }); }
      out.innerHTML = (v === 0 ? 'Without wind both come back at the same moment.' : 'Round trip along the wind: <strong>' + num(Ta / 2, 2) + '</strong> times the time without wind. Across it: only <strong>' + num(Tb / 2, 2) + '</strong> times. The flash <strong>across</strong> the wind wins.') + (v > 0 && s >= Tb && s < Ta ? ' Red is home already.' : '') + ' For the real motion of the Earth, 0.0001 of the speed of light, the difference would be five parts in a billion.' + NOTE + 'This is what the ether theory says, not nature. Blue: along the wind, first against it. Red: across it.</span>';
    }
    live(draw);
  });

  /* Figure: Michelson and Morley */
  mk('fig-rl1-fringe', function (q) {
    var L = 11, a = 90, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'rl1-a', 'Instrument turned by', 0, 360, 5, a, '°', function (x) { a = x; draw(); }); sld(ctr, 'rl1-L', 'Path in each arm', 1, 30, 1, L, ' m', function (x) { L = x; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), pn = panes(q, 2, 270, [1, 1.35]), S = newSVG(w, q, pn.H, 'Fringes and their shift as the instrument turns'), svg = S.svg, fs = S.fs, p = pn.P[0], N = 2 * L * 1e-8 / 5.5e-7, sh = N / 2 * Math.cos(2 * rad(a)), bw = Math.min(260, p.w - 20), bx = p.x + (p.w - bw) / 2; [['the ether theory', sh, BLUE, p.y + 40], ['seen', 0, RED, p.y + 150]].forEach(function (r) { txt(svg, bx, r[3] - 10, r[0], { anchor: 'start', size: fs(11), fill: r[2], weight: 700 }); raster(svg, bx, r[3], bw, 70, 200, 1, function (i) { var u = (i / 200 - 0.5) * 5 - r[1], v = Math.round(255 * Math.pow(Math.cos(Math.PI * u), 2)); return [v, Math.round(v * 0.82), Math.round(v * 0.25)]; }); line(svg, bx + bw / 2, r[3] - 5, bx + bw / 2, r[3] + 75, c.ink, 1.6); });
      var ym = Math.max(0.3, N * 0.6), o = ext(pn.P[1], { x0: 0, x1: 360, y0: -ym, y1: ym, xl: 'turned by (degrees)', yl: 'shift (fringes)' }), ax = axes(svg, c, fs, ext(o, { xt: [[0, '0'], [90, '90'], [180, '180'], [270, '270'], [360, '360']], yt: niceTicks(-ym, ym, 4) })); fplot(svg, ax, o, function (x) { return N / 2 * Math.cos(2 * rad(x)); }, { stroke: BLUE, 'stroke-width': 2.6 }); hline(svg, ax, o, 0, c.muted); fplot(svg, ax, o, function (x) { return 0; }, { stroke: RED, 'stroke-width': 3 }); vline(svg, ax, o, a, c.muted); dot(svg, ax.X(a), ax.Y(sh), 6, BLUE, c.surface); dot(svg, ax.X(a), ax.Y(0), 6, RED, c.surface);
      out.innerHTML = 'With ' + L + ' m of path the fringes should wander back and forth by <strong>' + num(N, 2) + '</strong> of a fringe during a turn. Now they should be shifted by ' + num(sh, 2) + '. Seen: <strong>practically nothing</strong>.' + (L === 11 ? ' This was the instrument of 1887. The shift was certainly less than a twentieth of what was expected, the two wrote, and probably less than a fortieth.' : '') + NOTE + 'Yellow light of 550 nm, ether wind of 30 km/s. The red line is idealised: the real readings scattered by about a hundredth of a fringe.</span>';
    }
    live(draw);
  });

  /* Figure: chasing light */
  mk('fig-rl1-chase', function (q) {
    var b = 0.6, t = 5, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'rl1-b', 'Your speed (share of the speed of light)', 0, 0.99, 0.01, b, '', function (x) { b = x; draw(); }); sld(ctr, 'rl1-T', 'Time on your own clock', 0, 10, 0.5, t, ' s', function (x) { t = x; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 250, 'How far a flash is ahead of a pursuer'), svg = S.svg, fs = S.fs, W = S.W, x0 = 40, x1 = W - 24, X = function (d) { return x0 + d / 10 * (x1 - x0); }; [['The old rule', (1 - b) * t, c.muted, 66], ['Nature', t, AMBER, 156]].forEach(function (r) { var y = r[3]; txt(svg, x0 - 26, y - 32, r[0], { anchor: 'start', size: fs(12), fill: r[2] === AMBER ? AMBER : c.ink2, weight: 700 }); line(svg, x0, y, x1, y, c.border, 1.5); if (r[1] > 0.02) line(svg, x0, y, X(r[1]), y, r[2], 4); shape(svg, [[x0 + 10, y], [x0 - 14, y - 9], [x0 - 8, y], [x0 - 14, y + 9]], { fill: BLUE }); dot(svg, X(r[1]), y, 9, r[2], c.surface); txt(svg, Math.min(x1 - 60, Math.max(x0 + 60, X(r[1]))), y - 16, sig2(r[1] * 3e5) + ' km', { size: fs(11), fill: c.ink, weight: 600 }); }); [0, 2, 4, 6, 8, 10].forEach(function (d) { line(svg, X(d), 200, X(d), 205, c.muted); txt(svg, X(d), 221, String(d), { size: fs(10), fill: c.muted }); }); txt(svg, (x0 + x1) / 2, 241, 'lead of the flash in light seconds', { size: fs(10.5), fill: c.ink2 });
      out.innerHTML = 'You fly at <strong>' + num(100 * b, 0) + ' %</strong> of the speed of light after a flash. By the old rule it would run away from you at only ' + num(100 * (1 - b), 0) + ' %. In fact it always runs away at <strong>100 %</strong>. ' + (b > 0.9 ? 'However much you hurry, you do not catch up at all.' : 'Try to go faster.') + NOTE + 'You: blue. Distances and times as you yourself measure them on board.</span>';
    }
    live(draw);
  });

  quiz([
    ['Can you find out in a windowless cabin whether a smoothly running ship moves?', 'No, by no experiment', 'Yes, with a pendulum', 'Yes, by dropping a ball', 'Only at night', 'This is the principle of relativity.'],
    ['Where does a ball dropped from the mast of a moving ship land?', 'At the foot of the mast', 'Behind the mast', 'In front of the mast', 'In the sea', 'It keeps the forward speed of the ship.'],
    ['What is an inertial frame?', 'One in which things left alone move straight and steadily', 'One that is at rest in the ether', 'One that rotates', 'The surface of the Sun', 'A braking train is not one.'],
    ['What was the ether supposed to do?', 'Carry light, as air carries sound', 'Cool the Earth', 'Hold atoms together', 'Make stars shine', 'It was never found.'],
    ['Who found the speed of light in equations for electricity and magnetism?', 'James Clerk Maxwell', 'Galileo', 'Ole Rømer', 'Isaac Newton', 'In 1865.'],
    ['What did Michelson and Morley look for?', 'A wandering of fringes when the instrument is turned', 'A new star', 'The mass of light', 'Gravitational waves', 'It would have shown the ether wind.'],
    ['What did they find?', 'Practically nothing', 'A strong wind', 'Twice the expected shift', 'A new particle', 'Many repetitions found the same.'],
    ['What is Einstein’s second sentence about?', 'The speed of light is the same for all', 'Everything is relative', 'Energy cannot be destroyed', 'Time stands still', 'However the source moves.'],
    ['You fly after a flash at half the speed of light. How fast does it run away from you?', 'At the full speed of light', 'At half the speed of light', 'Not at all', 'At one and a half times the speed', 'You can never catch up with light.'],
    ['What must therefore depend on the observer?', 'Distances and times', 'The laws of nature', 'The speed of light', 'The charge of the electron', 'Speed is distance divided by time.']
  ]);
