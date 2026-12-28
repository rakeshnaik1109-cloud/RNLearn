  var ERAS = [{ name: 'Theory', color: '#7c3aed' }, { name: 'Thought experiments', color: '#d97706' }, { name: 'Tests', color: '#0d9488' }];
  var EVENTS = [
    { year: '1905', icon: '⏱️', era: 0, sec: 5, title: 'The clock that comes back', text: 'Albert Einstein notes that a clock that travels in a closed loop must return slow.' },
    { year: '1908', icon: '🗺️', era: 0, sec: 1, title: 'Space and time unite', text: 'Hermann Minkowski gives his lecture in Cologne.' },
    { year: '1911', icon: '🚀', era: 1, sec: 5, title: 'The traveller', text: 'Paul Langevin sends a human being on a journey of two years that lasts two hundred on Earth.' },
    { year: '1914', icon: '📐', era: 0, sec: 3, title: 'Before and after', text: 'Alfred Robb describes spacetime by the order of events alone.' },
    { year: '1971', icon: '✈️', era: 2, sec: 6, title: 'Flying twins', text: 'Atomic clocks fly round the world and are compared with those that stayed at home.' },
    { year: '1977', icon: '💫', era: 2, sec: 6, title: 'Particles in a ring', text: 'Circling muons live 29 times longer than their siblings at rest.' },
    { year: '2019', icon: '👨‍🚀', era: 2, sec: 6, title: 'The Twins Study', text: 'A large team reports what a year in space did to Scott Kelly, compared with his twin.' }
  ];
/* figures */
  /* Figure: Minkowski diagram */
  mk('fig-rl4-axes', function (q) {
    var b = 0.4, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'rl4-b', 'Speed of the other (share of c)', -0.9, 0.9, 0.05, b, '', function (x) { b = x; draw(); }); var out = readout(q), E = [['P', 3, 5, RED], ['Q', 4, 1, GREEN]];
    function draw() {
      var wd = w.clientWidth || 700, z = Math.min(50, (wd - 60) / 12), S = newSVG(w, q, 8.6 * z + 40, 'Spacetime map with the axes of a moving observer'), c = C(), svg = S.svg, fs = S.fs, W = S.W, cx = W / 2, cy = 10 + 6.6 * z, X = function (x) { return cx + x * z; }, Y = function (t) { return cy - t * z; }, G = clipG(svg, X(-6), Y(6.6), 12 * z, 8.6 * z), g = gam(b), i; for (i = -6; i <= 6; i++) { line(G, X(i), Y(7), X(i), Y(-3), c.border, i ? 0.8 : 2); line(G, X(-6), Y(i), X(6), Y(i), c.border, i ? 0.8 : 2); } line(G, X(-7), Y(-7), X(7), Y(7), AMBER, 2); line(G, X(-7), Y(7), X(7), Y(-7), AMBER, 2);
      for (i = -14; i <= 14; i++) { var px = g * i, pt = g * b * i, D = 16; line(G, X(px - g * b * D), Y(pt - g * D), X(px + g * b * D), Y(pt + g * D), BLUE, i ? 0.7 : 2.6).setAttribute('stroke-opacity', i ? 0.45 : 1); px = g * b * i; pt = g * i; line(G, X(px - g * D), Y(pt - g * b * D), X(px + g * D), Y(pt + g * b * D), BLUE, i ? 0.7 : 2.6).setAttribute('stroke-opacity', i ? 0.45 : 1); }
      E.forEach(function (e) { dot(svg, X(e[1]), Y(e[2]), 9, e[3], c.surface); txt(svg, X(e[1]), Y(e[2]) + 4, e[0], { size: 11, fill: '#fff', weight: 700 }); }); txt(svg, X(0) - 6, Y(6.2), 'your time', { anchor: 'end', size: fs(10), fill: c.muted }); txt(svg, X(-5.9), Y(0) + 14, 'your space', { anchor: 'start', size: fs(10), fill: c.muted });
      function tr(e) { return [g * (e[1] - b * e[2]), g * (e[2] - b * e[1])]; } var p = tr(E[0]), r = tr(E[1]); out.innerHTML = 'Event <strong>P</strong>: for you 3.0 to the side and 5.0 up. For the other ' + num(p[0], 1) + ' and ' + num(p[1], 1) + '. Time² − distance²: <strong>' + num(5 * 5 - 9, 1) + '</strong> for you, <strong>' + num(p[1] * p[1] - p[0] * p[0], 1) + '</strong> for the other. Event <strong>Q</strong> has the time 1.0 for you and ' + num(r[1], 1) + ' for the other' + (r[1] < -0.04 ? ', <strong>before</strong> the start.' : '.') + NOTE + 'One square: one second and one light second. Amber: light. Thick blue lines: the axes of the other person. Their squares look distorted here, just as yours would on their map.</span>';
    }
    live(draw);
  });

  /* Figure: two roads */
  mk('fig-rl4-roads', function (q) {
    var x = 3, t = 5, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'rl4-x', 'Bend: how far out', 0, 4.9, 0.1, x, ' ly', function (v) { x = v; draw(); }); sld(ctr, 'rl4-t', 'Bend: when', 1, 9, 0.1, t, ' years', function (v) { t = v; draw(); }); var out = readout(q);
    function draw() {
      var lim = Math.min(t, 10 - t), xx = Math.min(x, lim), c = C(), S = newSVG(w, q, 340, 'A straight and a bent road between two events'), svg = S.svg, fs = S.fs, W = S.W, z = Math.min(30, (W - 100) / 10.4), cx = W < 560 ? 5.1 * z : W / 2 - 60, X = function (a) { return cx + a * z; }, Y = function (a) { return 170 + 5 * z - a * z; }, t1 = Math.sqrt(t * t - xx * xx), t2 = Math.sqrt((10 - t) * (10 - t) - xx * xx), T = t1 + t2, i; shape(svg, [[X(0), Y(0)], [X(5), Y(5)], [X(0), Y(10)], [X(-5), Y(5)]], { fill: AMBER, 'fill-opacity': 0.12, stroke: AMBER }); line(svg, X(0), Y(0), X(0), Y(10), BLUE, 3); polyline(svg, [[X(0), Y(0)], [X(xx), Y(t)], [X(0), Y(10)]], { stroke: RED, 'stroke-width': 3 }); for (i = 1; i < 10; i++) line(svg, X(0) - 6, Y(i), X(0) + 6, Y(i), BLUE, 2); for (i = 1; i < T; i++) { var f, p; if (i <= t1) { f = i / t1; p = [xx * f, t * f]; } else { f = (i - t1) / t2; p = [xx * (1 - f), t + (10 - t) * f]; } dot(svg, X(p[0]), Y(p[1]), 4, RED, c.surface); } dot(svg, X(0), Y(0), 7, c.ink); dot(svg, X(0), Y(10), 7, c.ink); var kx = Math.min(W - 40, X(5) + 70); clock(svg, kx, 110, 30, 10 / 12, BLUE, c); txt(svg, kx, 158, '10 years', { size: fs(11), fill: BLUE, weight: 700 }); clock(svg, kx, 210, 30, T / 12, RED, c); txt(svg, kx, 258, num(T, 1) + ' years', { size: fs(11), fill: RED, weight: 700 }); txt(svg, X(0) - 10, Y(5) + 4, 'at home', { anchor: 'end', size: fs(10), fill: BLUE });
      out.innerHTML = 'The straight road takes <strong>10 years</strong> by its clock, the one with the bend <strong>' + num(T, 1) + ' years</strong>. ' + (T < 1 ? 'Almost at the speed of light hardly any time passes.' : T > 9.95 ? 'Both are nearly equal.' : 'The detour is shorter in time.') + (x > lim + 1e-9 ? ' Further out than <strong>' + num(lim, 1) + ' light years</strong> would need more than the speed of light.' : '') + NOTE + 'Marks: one year each on the clock that is carried along. Amber: the region that can be visited between the two meetings.</span>';
    }
    live(draw);
  });

  /* Figure: twins with yearly greetings */
  mk('fig-rl4-twins', function (q) {
    var k = 0, b = 0.6, D = 6, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Greetings from Earth', 'Greetings from the ship'], function (i) { k = i; draw(); }); sld(ctr, 'rl4-v', 'Speed (share of c)', 0.3, 0.95, 0.05, b, '', function (x) { b = x; draw(); }); sld(ctr, 'rl4-d', 'Distance of the star', 2, 10, 1, D, ' ly', function (x) { D = x; draw(); }); var out = readout(q);
    function draw() {
      set(k); var g = gam(b), T = 2 * D / b, tau = T / g, c = C(), S = newSVG(w, q, 420, 'World lines of two twins with yearly radio signals'), svg = S.svg, fs = S.fs, W = S.W, z = Math.min(388 / T, (W - 120) / D), cx = Math.max(56, (W - D * z) / 2), X = function (x) { return cx + x * z; }, Y = function (t) { return 408 - t * z; }, i, n1 = 0, n2 = 0, u; for (i = 1; i <= (k ? Math.floor(tau + 1e-9) : Math.floor(T + 1e-9)); i++) { if (k) { var t = i * g, x = t < T / 2 ? b * t : b * (T - t); line(svg, X(x), Y(t), X(0), Y(t + x), AMBER, 1.3); if (t <= T / 2 + 1e-9) n1++; else n2++; } else { u = i / (1 - b); if (u <= T / 2 + 1e-9) n1++; else { u = (i + b * T) / (1 + b); n2++; } line(svg, X(0), Y(i), X(u - i), Y(u), AMBER, 1.3); } } line(svg, X(0), Y(0), X(0), Y(T), BLUE, 3); polyline(svg, [[X(0), Y(0)], [X(D), Y(T / 2)], [X(0), Y(T)]], { stroke: RED, 'stroke-width': 3 }); txt(svg, X(0) - 10, Y(T / 2), num(T, 1), { anchor: 'end', size: fs(13), fill: BLUE, weight: 700 }); txt(svg, X(0) - 10, Y(T / 2) + 15, 'years', { anchor: 'end', size: fs(10), fill: BLUE }); txt(svg, X(D * 0.62) + 10, Y(T * 0.31) + 12, num(tau, 1), { anchor: 'start', size: fs(13), fill: RED, weight: 700 }); txt(svg, X(D * 0.62) + 10, Y(T * 0.31) + 27, 'years', { anchor: 'start', size: fs(10), fill: RED });
      var kf = Math.sqrt((1 + b) / (1 - b)); out.innerHTML = 'On Earth <strong>' + num(T, 1) + ' years</strong> pass, on board <strong>' + num(tau, 1) + '</strong>. ' + (k ? 'The Earth receives ' + n1 + ' greetings from the outward journey, stretched out over ' + num(T / 2 + D, 1) + ' years, and then ' + n2 + ' in quick succession.' : 'The ship receives only ' + n1 + ' on the way out and ' + n2 + ' on the way back, each in half its time.') + ' At first they come every ' + num(kf, 1) + ' years, later every ' + num(1 / kf, 1) + '. Each counts <strong>all</strong> the other’s birthdays, and so both agree on who is older.' + NOTE + 'Time runs upwards. Blue: the twin on Earth. Red: the traveller. Amber: radio signals. The turn is taken to be sudden.</span>';
    }
    live(draw);
  });

  /* Figure: one g */
  mk('fig-rl4-rocket', function (q) {
    var Q = [['Nearest star', 4.25], ['Vega', 25], ['Centre of the Milky Way', 26700], ['Andromeda', 2.5e6]], ld = Math.log10(4.25), k = 0, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, Q.map(function (a) { return a[0]; }), function (i) { k = i; ld = Math.log10(Q[i][1]); setR(ctr, 'rl4-D', ld); draw(); }); sld(ctr, 'rl4-D', 'Distance: 10 to the … light years', -1, 7, 0.05, ld, '', function (x) { ld = x; k = -1; draw(); }); var out = readout(q), A = 0.9687;
    function fl(d) { var y = 1 + d / 2 / A, r = Math.sqrt(y * y - 1); return [2 * A * Math.log(y + r), 2 * A * r, y]; }
    function draw() {
      set(k); setVal(ctr, 'rl4-D', num(ld, 2)); var c = C(), S = newSVG(w, q, 300, 'Travel time on board and on Earth against distance'), svg = S.svg, fs = S.fs, W = S.W, d = Math.pow(10, ld), f = fl(d), o = wide({ L: 60, R: W - 16, T: 14, B: 256, x0: -1, x1: 7, y0: 0, y1: 40, xl: 'distance (light years)', yl: 'years' }, W, 680, 56), ax = axes(svg, c, fs, ext(o, { xt: [[-1, '0.1'], [1, '10'], [3, '1,000'], [5, '10⁵'], [7, '10⁷']], yt: niceTicks(0, 40, 4) })), g = clipG(svg, o.L, o.T, o.R - o.L, o.B - o.T); fplot(g, ax, o, function (x) { return Math.min(60, fl(Math.pow(10, x))[1]); }, { stroke: BLUE, 'stroke-width': 2.6 }, 300); fplot(g, ax, o, function (x) { return fl(Math.pow(10, x))[0]; }, { stroke: RED, 'stroke-width': 3 }); dot(svg, ax.X(ld), ax.Y(f[0]), 7, RED, c.surface); if (f[1] < 40) dot(svg, ax.X(ld), ax.Y(f[1]), 6, BLUE, c.surface); txt(svg, ax.X(5), ax.Y(15), 'on board', { anchor: 'start', size: fs(11), fill: RED, weight: 700 }); txt(svg, ax.X(1.75), ax.Y(36), 'on Earth', { anchor: 'start', size: fs(11), fill: BLUE, weight: 700 }); var v = Math.sqrt(1 - 1 / f[2] / f[2]);
      out.innerHTML = (k >= 0 ? '<strong>' + Q[k][0] + '</strong>, ' : '') + sig2(d) + ' light years: <strong>' + num(f[0], 1) + ' years</strong> on board, <strong>' + (f[1] < 100 ? num(f[1], 1) : sig2(f[1])) + ' years</strong> on Earth. Top speed ' + (v > 0.99999 ? 'almost exactly 100' : num(100 * v, v > 0.99 ? 3 : 1)) + ' % of the speed of light, factor ' + (f[2] < 100 ? num(f[2], 1) : sig2(f[2])) + '.' + NOTE + 'Constant 9.81 m/s² as felt on board, turning round halfway, without the expansion of the universe. The Earth’s curve leaves the picture at the top.</span>';
    }
    live(draw);
  });

  quiz([
    ['Who united space and time on one map?', 'Hermann Minkowski', 'Paul Langevin', 'Isaac Newton', 'Galileo', 'In 1908, in Cologne.'],
    ['What is a point on the map of spacetime?', 'An event', 'A particle', 'A star', 'A clock', 'Something that happens at one place and one moment.'],
    ['What is a world line?', 'The path of a thing through spacetime', 'The equator', 'The date line', 'A beam of light round the world', 'Your whole life is one.'],
    ['At what angle does light run on the map?', '45 degrees', '90 degrees', '0 degrees', 'It depends on the observer', 'And it does so for everyone.'],
    ['On what do all observers agree?', 'On time² − distance²', 'On the time', 'On the distance', 'On time + distance', 'This is the interval.'],
    ['Two events are 5 years and 3 light years apart. What does a clock show that was at both?', '4 years', '5 years', '8 years', '2 years', '√(25 − 9) = 4.'],
    ['Which road between two events takes the most time by its own clock?', 'The straight one', 'The one with the most bends', 'The fastest', 'All the same', 'Because of the minus sign.'],
    ['Why are the two twins not equal?', 'Only one of the roads has a bend', 'One is heavier', 'One has the better clock', 'Space is cold', 'The traveller also feels the turn.'],
    ['How much younger was Scott Kelly after 340 days in orbit?', 'About eight thousandths of a second', 'About a year', 'About a day', 'Not at all', 'The speed was only 7.7 km/s.'],
    ['What prevents journeys to other galaxies in a comfortable rocket?', 'The enormous amount of fuel', 'The length of a human life', 'The twin paradox', 'The light cone', 'On board, 29 years would be enough for Andromeda.']
  ]);
