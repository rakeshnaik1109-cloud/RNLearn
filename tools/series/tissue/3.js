  var ERAS = [{ name: 'Discovery', color: '#dc2626' }, { name: 'Clocks', color: '#2563eb' }, { name: 'Brain at work', color: '#7c3aed' }];
  var EVENTS = [
    { year: '1929', icon: '🕯️', era: 0, sec: 3, title: 'Lamp behind the breast', text: 'Max Cutler shines light through the breast to find tumours. It shows only blurred shadows.' },
    { year: '1977', icon: '🚪', era: 0, sec: 1, title: 'The window', text: 'Frans Jöbsis publishes the first measurements of oxygen in the head with near-infrared light.' },
    { year: '1988', icon: '⏱️', era: 1, sec: 4, title: 'The detour is measured', text: 'David Delpy and colleagues in London time light on its way through the head of a rat.' },
    { year: '1989', icon: '📐', era: 1, sec: 4, title: 'A formula for late light', text: 'Michael Patterson, Britton Chance and Brian Wilson calculate when light comes out of tissue.' },
    { year: '1993', icon: '💡', era: 2, sec: 5, title: 'Thinking, seen from outside', text: 'Several groups in Japan, Germany and the United States see how blood rushes to active parts of the brain.' },
    { year: '2003', icon: '👶', era: 2, sec: 6, title: 'What newborns hear', text: 'An Italian and French team shows that the left half of the brain of newborn babies reacts more strongly to speech.' }
  ];
/* figures */
  function thru(m, r, top, zc) { var a = 0, b = 0, c = 0, x, y, z, v; for (x = -1.9; x < r + 2; x += 0.25) for (y = 0.15; y < 2.6; y += 0.35) for (z = 0.1; z < top; z += 0.15) { v = inside(m, Math.hypot(x, y), z) * inside(m, Math.hypot(x - r, y), z); a += v; b += v * z; if (z > zc) c += v; } return [b / a, c / a]; }

  /* Figure: banana */
  mk('fig-bt3-banana', function (q) {
    fig(q, 'bt3-banana', { r: 3, a: 0.1 }, [['s', 'r', 'Distance lamp to sensor', 1, 6, 0.5, 'cm'], ['s', 'a', 'Swallowed per cm', 0.05, 0.5, 0.05, '']], function (s, out) {
      var nx = 90, ny = 42, c = fit(s, nx, 9), h = canvas(s, ny * c + 56, 'Region that the measured light has passed through'), x0 = (h.W - nx * c) / 2, y0 = 36, d = 9 / nx, m = half(s.a, 10), xs = (9 - s.r) / 2, P = function (x, z) { return inside(m, Math.abs(x - xs) + 0.001, z) * inside(m, Math.abs(x - xs - s.r) + 0.001, z); }, mx = 0, z; for (z = 0.3; z < 4; z += 0.1) mx = Math.max(mx, P(4.5, z));
      pic(h.svg, x0, y0, nx, ny, c, function (i, j) { return glow(Math.pow(Math.min(1, P((i + 0.5) * d, (j + 0.5) * d) / (1.6 * mx)), 0.6)); });
      line(h.svg, x0, y0 + 1.5 / d * c, x0 + nx * c, y0 + 1.5 / d * c, '#93c5fd', 1.5, '5 4'); txt(h.svg, x0 + 6, y0 + 1.5 / d * c - 6, 'skin and skull', { size: h.fs(10), fill: '#bfdbfe', anchor: 'start' }); txt(h.svg, x0 + 6, y0 + 1.5 / d * c + 15, 'brain', { size: h.fs(10), fill: '#bfdbfe', anchor: 'start' });
      var X = function (v) { return x0 + v / d * c; }; arrow(h.svg, X(xs), 6, X(xs), y0, RED, 4, 10); arrow(h.svg, X(xs + s.r), y0, X(xs + s.r), 6, BLUE, 4, 10); txt(h.svg, X(xs) - 8, 18, 'lamp', { size: h.fs(11), fill: RED, anchor: 'end', weight: 700 }); txt(h.svg, X(xs + s.r) + 8, 18, 'sensor', { size: h.fs(11), fill: BLUE, anchor: 'start', weight: 700 }); txt(h.svg, x0 + nx * c, y0 + ny * c + 15, '9 cm wide, 4 cm deep', { size: h.fs(10), fill: h.c.muted, anchor: 'end' });
      var t = thru(m, s.r, 5, 1.5), f = leaves(m, 1) / leaves(m, s.r);
      say(out, 'On average the measured light was <strong>' + num(t[0], 1) + ' cm</strong> deep, and <strong>' + Math.round(100 * t[1]) + '%</strong> of its way was deeper than 1.5 cm.<br>' + (s.r === 1 ? 'So close to the lamp one sees hardly more than the scalp.' : 'The sensor gets ' + whole(Number(f.toPrecision(2))) + ' times less light than at a distance of 1 cm.') + (s.r >= 5 ? ' Deep, but almost dark.' : ''), 'Diffusion theory for an even tissue with a scattering of 10 per cm. Brightness shows how much of the light passed through a place.');
    });
  });

  /* Figure: clock */
  mk('fig-bt3-clock', function (q) {
    fig(q, 'bt3-clock', { r: 3, a: 0.1, t: 2 }, [['s', 'r', 'Distance lamp to sensor', 1, 5, 0.5, 'cm'], ['s', 'a', 'Swallowed per cm', 0.02, 0.4, 0.02, ''], ['s', 't', 'Count only light later than', 0, 4, 0.1, 'ns']], function (s, out) {
      var D = 1 / (3 * (10 + s.a)), v = 21.4, R = function (t, a) { return t <= 0 ? 0 : Math.pow(t, -2.5) * Math.exp(-(a === undefined ? s.a : a) * v * t) * Math.exp(-(s.r * s.r + 0.01) / (4 * D * v * t)); }, mx = 0, A = 0, B = 0, M = 0, t; for (t = 0.01; t < 12; t += 0.01) { var w = R(t); mx = Math.max(mx, w); A += w; M += w * t; if (t >= s.t) B += w; }
      var h = two(s, 280, 'Arrival times and depth', { x0: 0, x1: 5, y0: -5, y1: 0.3, yt: [[0, '1'], [-2, '1/100'], [-4, '1/10,000']], xl: 'time after the flash, ns', yl: 'light arriving' }, { x0: 0, x1: 5, y0: 0, y1: 4, xl: 'time, ns', yl: 'deepest point, cm' }), dp = function (t) { return 1.2533 * Math.sqrt(2 * D * v * t); };
      box(h.A.g, h.A.ax.X(s.t), h.A.o.T, h.A.o.R - h.A.ax.X(s.t), h.A.o.B - h.A.o.T, AMBER, 0.13); var P = []; for (t = 0.02; t <= 5; t += 0.02) { var y = Math.log10(R(t) / mx); if (y > -7) P.push([t, y]); } pts(h.A, P, BLUE, 3); vline(h.svg, h.A.ax, h.A.o, s.t, AMBER); hline(h.svg, h.B.ax, h.B.o, 1.5, h.c.muted); txt(h.svg, h.B.o.R - 4, h.B.ax.Y(1.5) + 14, 'brain begins', { size: h.fs(10), fill: h.c.muted, anchor: 'end' }); crv(h.B, function (x) { return dp(Math.max(0, x)); }, TEAL, 3); mark(h.B, s.t, dp(s.t), RED);
      say(out, 'On average light needs <strong>' + num(M / A, 2) + ' billionths of a second</strong> and covers ' + num(M / A * v, 0) + ' cm, ' + num(M / A * v / s.r, 1) + ' times the direct distance.<br>' + (s.t > 0 ? 'Later than ' + num(s.t, 1) + ' ns comes ' + (B / A < 0.001 ? 'less than a thousandth' : p2(100 * B / A) + '%') + ' of it. At that moment the typical photon has been ' + num(dp(s.t), 1) + ' cm deep.' : 'Now all of the light is counted.'), 'Formula by Patterson, Chance and Wilson (simplified edge). How deep light was depends on the time, and not on the distance.');
    });
  });

  /* Figure: think */
  mk('fig-bt3-think', function (q) {
    fig(q, 'bt3-think', { k: 0, n: 4, on: [1, 0] }, [['p', 'k', ['Tapping fingers', 'Resting']], ['s', 'n', 'Repeats', 1, 60, 1, ''], ['t', 'on', ['The face flushes', 'Second sensor nearby']]], function (s, out) {
      var r = warm(21 + s.n + 100 * s.k), E = [[586, 1549], [1058, 691]], det = E[0][0] * E[1][1] - E[0][1] * E[1][0], g = function (t, d, u) { t -= d; return t < 0 ? 0 : t < 10 ? 1 - Math.exp(-t / u) : (1 - Math.exp(-10 / u)) * Math.exp(-(t - 10) / u); }, O = [], H2 = [], A = s.k ? 0 : 1, mO = [0, 0], mH = [0, 0], ph1 = [], j, t; for (j = 0; j < s.n; j++) ph1.push(2 * Math.PI * r());
      for (t = 0; t <= 30.01; t += 0.5) { var slow = 0; ph1.forEach(function (p) { slow += Math.sin(2 * Math.PI * 0.1 * t + p); }); slow *= 0.9 / s.n; var flush = s.on[0] ? 1.1 * g(t, 1, 5) : 0, keep = s.on[1] ? 0.12 : 1, o = 0.7 * A * g(t, 2, 3) + keep * (flush + slow), b = -0.25 * A * g(t, 3, 3) + keep * 0.05 * flush, a1 = E[0][0] * o + E[0][1] * b + 420 * gauss(r) / Math.sqrt(s.n), a2 = E[1][0] * o + E[1][1] * b + 420 * gauss(r) / Math.sqrt(s.n), oo = (E[1][1] * a1 - E[0][1] * a2) / det, hh = (-E[1][0] * a1 + E[0][0] * a2) / det; O.push([t, oo]); H2.push([t, hh]); if (t > 5 && t < 12) { mO[0] += oo; mO[1]++; mH[0] += hh; mH[1]++; } }
      var h = chart(s, 290, 'Blood in a part of the brain over time', { x0: 0, x1: 30, y0: -1.5, y1: 2.5, xl: 'seconds', yl: 'change, µmol per litre' }); box(h.g, h.ax.X(0), h.o.T, h.ax.X(10) - h.ax.X(0), h.o.B - h.o.T, AMBER, 0.13); txt(h.svg, h.ax.X(5), h.o.T + 14, s.k ? 'nothing to do' : 'tap!', { size: h.fs(11), fill: AMBER, weight: 700 }); hline(h.svg, h.ax, h.o, 0, h.c.muted); pts(h, O, RED, 2.8); pts(h, H2, BLUE, 2.8); vleg(h.svg, [[RED, 'with oxygen'], [BLUE, 'without oxygen']], h.o.R - 120, h.o.T + 10, h.fs, h.c.ink2);
      var a = mO[0] / mO[1], b2 = mH[0] / mH[1];
      say(out, 'During the task: blood with oxygen <strong>' + (a < 0 ? '−' : '+') + num(Math.abs(a), 2) + '</strong>, without oxygen <strong>' + (b2 < 0 ? '−' : '+') + num(Math.abs(b2), 2) + '</strong>.<br>' + (s.n < 5 ? 'With so few repeats the slow waves of the body itself still distort both curves.' : s.k && s.on[0] && !s.on[1] ? 'It looks like thinking, but it is only warm skin. Only the blue curve betrays it: it does not fall.' : s.k ? 'Nothing happens, and nothing is seen. This is how it should be.' : s.on[0] && !s.on[1] ? 'Brain and skin are mixed. The red curve is too high.' : 'The typical sign of an active place: red rises and blue falls.'), 'Simulated with two lamps of 760 and 850 nm. The second sensor sits so close to the lamp that it sees only skin.');
    });
  });

  /* Figure: best */
  mk('fig-bt3-best', function (q) {
    fig(q, 'bt3-best', { z: 1.3 }, [['a', ['Newborn', 'Adult'], function (s, i) { s.z = [0.5, 1.3][i]; setR(s._q, 'bt3-best-z', s.z); setVal(s._q, 'bt3-best-z', num(s.z, 1) + ' cm'); }], ['s', 'z', 'Skin and bone', 0.4, 2, 0.1, function (v) { return num(v, 1) + ' cm'; }]], function (s, out) {
      var m = half(0.15, 10), R3 = leaves(m, 3.5), B = [], S = [], mx = 0, bx = 0, bb = 0, r; for (r = 0.5; r <= 6.01; r += 0.5) { var b = thru(m, r, 4.5, s.z)[1], n = Math.sqrt(0.01 * (1 - b) * (1 - b) + 0.01 * R3 / leaves(m, r)), v = b / n; B.push([r, b]); S.push([r, v]); if (v > mx) { mx = v; bx = r; bb = b; } }
      var h = chart(s, 280, 'Quality of the brain signal against distance', { x0: 0.5, x1: 6, y0: 0, y1: 1.4, yt: [0, 0.5, 1].map(function (v) { return [v, 100 * v + '%']; }), xl: 'distance from lamp to sensor, cm', yl: 'share' }); pts(h, B, TEAL, 2.4, '6 4'); pts(h, S.map(function (p) { return [p[0], p[1] / mx]; }), RED, 3.2); mark(h, bx, 1, RED); vleg(h.svg, [[RED, 'quality of the signal (best = 100%)'], [TEAL, 'share of the way in the brain', '6 4']], h.o.L + 14, h.o.T + 8, h.fs, h.c.ink2);
      say(out, 'The best distance is about <strong>' + num(bx, 1) + ' cm</strong>. There ' + Math.round(100 * bb) + '% of the way lies in the brain.<br>' + (s.z < 0.8 ? 'In a newborn baby the bone is thin. The brain is almost within reach.' : s.z > 1.6 ? 'Under so much bone and fluid little can be seen from outside.' : 'Closer, one sees only skin. Further away, hardly any light arrives.'), 'Model calculation. Noise comes from the blood in the skin and from counting photons, and both are set to be equal at 3.5 cm.');
    });
  });

  quiz([
    ['What shape is the path of light from lamp to sensor?', 'Like a banana', 'Like a straight line', 'Like a spiral', 'Like a star', 'Light that goes too deep gets lost, and light that stays near the surface leaves too early.'],
    ['Why does red light get through the skull?', 'Bone scatters strongly but swallows little', 'Bone is clear', 'The skull has holes', 'It does not', 'What counts for the depth is above all how much is swallowed.'],
    ['How does one look deeper?', 'With a larger distance between lamp and sensor', 'With green light', 'With a louder signal', 'By pressing harder', 'But then less light arrives.'],
    ['How much longer than the distance is the way of light?', 'About five to ten times', 'Exactly as long', 'A million times', 'Half as long', 'It wanders.'],
    ['What does late light tell us?', 'It has been deeper', 'It is redder', 'It was brighter', 'It is a fault', 'The depth grows with the square root of the time.'],
    ['What happens to blood where the brain works?', 'Blood with oxygen increases, without it decreases', 'Both disappear', 'It turns blue', 'Nothing', 'More fresh blood arrives than is needed.'],
    ['What can imitate thinking?', 'Blood in the skin', 'A quiet room', 'A cold lamp', 'Hair dye only', 'A flushed face looks similar. A second sensor nearby helps.'],
    ['Why repeat a task many times?', 'So that noise averages out', 'For training', 'To warm the lamp', 'Because of the law', 'Random waves cancel, the answer remains.'],
    ['Why does the method work so well with babies?', 'Their skull is thin and they may move', 'They think more', 'They have no hair at all', 'They glow', 'And they need not lie in a noisy tube.'],
    ['What is the weakness of the method?', 'It sees only the outer one or two centimetres of the brain', 'It is dangerous', 'It is loud', 'It works only at night', 'Deep structures stay out of reach.']
  ]);
