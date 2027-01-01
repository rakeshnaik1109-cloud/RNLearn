  var ERAS = [{ name: 'Classical', color: '#64748b' }, { name: 'Theory', color: '#2563eb' }, { name: 'Experiments', color: '#d97706' }];
  var EVENTS = [
    { year: '984', icon: '📜', era: 0, sec: 1, title: 'Ibn Sahl', text: 'A geometrical law of refraction for burning glasses.' },
    { year: '1904', icon: '↔️', era: 0, sec: 4, title: 'Backward waves', text: 'Horace Lamb and Arthur Schuster think about waves whose crests run against the energy.' },
    { year: '1967', icon: '➖', era: 1, sec: 1, title: 'Veselago', text: 'The negative root is the right one.' },
    { year: '2001', icon: '📐', era: 2, sec: 5, title: 'The wedge', text: 'Microwaves come out on the wrong side.' },
    { year: '2002', icon: '💬', era: 1, sec: 5, title: 'Doubts', text: 'Several groups question theory and measurement.' },
    { year: '2003', icon: '✅', era: 2, sec: 5, title: 'Confirmed', text: 'New, larger experiments settle the matter.' },
    { year: '2008', icon: '🔺', era: 2, sec: 6, title: 'A prism for light', text: 'Negative refraction in a stack of silver layers.' }
  ];
/* figures */
  /* Figure: bend */
  mk('fig-mm2-bend', function (q) {
    fig(q, 'mm2-bend', { n: -12, a: 30, t: 0 }, [['s', 'n', 'Index of the lower material', -25, 25, 1, function (v) { return num(v / 10, 1); }], ['s', 'a', 'Angle of incidence', 0, 70, 1, '°'], ['s', 't', 'Time', 0, 100, 2, '']], function (s, out) {
      var nx = 76, ny = 44, c = fit(s, nx, 6.5), h = canvas(s, ny * c + 12, 'Wave fronts at a boundary'), n = s.n / 10, x0 = (h.W - nx * c) / 2, y0 = 6, k = 2 * Math.PI / 13, a = rad(s.a), kx = k * Math.sin(a), sn = n ? Math.sin(a) / n : 2, ok = Math.abs(sn) <= 1, q2 = ok ? n * Math.cos(Math.asin(sn)) : 0, kz2 = n ? (ok ? k * q2 : k * Math.sqrt(Math.sin(a) * Math.sin(a) - n * n)) : k * Math.sin(a), w = 2 * Math.PI * s.t / 25, xc = nx / 2, yc = ny / 2;
      var bw = 11; pic(h.svg, x0, y0, nx, ny, c, function (i, j) { var x = i + 0.5 - xc, y = j + 0.5 - yc, d, v; if (y < 0) { d = x * Math.cos(a) - y * Math.sin(a); v = Math.cos(kx * x + k * Math.cos(a) * y - w) * Math.exp(-d * d / (bw * bw)); return redblue(v * 0.9); } if (!ok || !n) { v = Math.cos(kx * x - w) * Math.exp(-Math.abs(kz2) * y) * Math.exp(-Math.pow(x * Math.cos(a) / bw, 2)); return redblue(v * 0.9); } var b = Math.asin(sn); d = (x - y * Math.tan(b)) * Math.cos(a); v = Math.cos(kx * x + kz2 * y - w) * Math.exp(-d * d / (bw * bw)); return redblue(v * 0.9); });
      var X = x0 + xc * c, Y = y0 + yc * c, L = yc * c * 0.9; box(h.svg, x0, Y, nx * c, ny * c / 2, n < 0 ? PURPLE : GREEN, 0.1); line(h.svg, x0, Y, x0 + nx * c, Y, h.c.ink, 2); line(h.svg, X, y0, X, y0 + ny * c, h.c.ink2, 1, '4 4'); arrow(h.svg, X - L * Math.tan(Math.min(a, 1.1)), Y - L, X, Y, h.c.ink, 2.6, 11); if (ok && n) { var b = Math.asin(sn); arrow(h.svg, X, Y, X + L * Math.sin(b), Y + L * Math.cos(b), n < 0 ? PURPLE : GREEN, 3.4, 13); }
      say(out, !n ? 'Index 0: there is no wave inside that fits, except straight on.' : ok ? 'The light goes on at <strong>' + num(deg(Math.asin(sn)), 1) + '°</strong>' + (n < 0 ? ', on the <strong>same side</strong> of the perpendicular.' : '.') + '<br>' + (n < 0 ? 'Let time run: below the boundary the crests move upwards, against the arrow.' : 'The crests move along with the arrow.') : '<strong>Total reflection.</strong> No tilt fits. Below the boundary the wave only dies out.', 'Arrows: direction of the energy. Reflected light is not drawn.');
    });
  });

  /* Figure: pulse */
  mk('fig-mm2-pulse', function (q) {
    fig(q, 'mm2-pulse', { t: 20, m: 1 }, [['s', 't', 'Time', 0, 100, 1, ''], ['p', 'm', ['Glass', 'Negative index']]], function (s, out) {
      var h = canvas(s, 240, 'A pulse at three moments'), W = Math.min(h.W - 20, 760), x0 = (h.W - W) / 2, vg = 0.55, vp = s.m ? -0.4 : 0.75, k = 2 * Math.PI / 42; [0, 1].forEach(function (r) { var t = r ? s.t : 0, y = r ? 168 : 62, xc = 90 * W / 760 + vg * t * 0.01 * W * 1.15, P = [], E = [], i; for (i = 0; i <= 380; i++) { var x = W * i / 380, e = Math.exp(-Math.pow((x - xc) / 62, 2)), ph = k * (x - 90 * W / 760 - vp * t * 0.01 * W * 1.15); P.push([x0 + x, y - 40 * e * Math.cos(ph)]); E.push([x0 + x, y - 40 * e]); } line(h.svg, x0, y, x0 + W, y, h.c.border, 1); polyline(h.svg, E, { stroke: BLUE, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }); polyline(h.svg, P, { stroke: RED, 'stroke-width': 2.2 }); var cr = 90 * W / 760 + vp * t * 0.01 * W * 1.15; dot(h.svg, x0 + xc, y - 47, 5, BLUE); if (Math.abs(cr - xc) < 130 && cr > 0) dot(h.svg, x0 + cr, y - 40 * Math.exp(-Math.pow((cr - xc) / 62, 2)), 5, AMBER, h.c.surface); txt(h.svg, x0 + W, y + 44, r ? 'now' : 'start', { size: h.fs(10.5), fill: h.c.muted, anchor: 'end' }); });
      say(out, 'The packet (blue) has moved ' + Math.round(vg * s.t) + ' units to the right, each crest (amber) ' + Math.round(Math.abs(vp) * s.t) + ' to the <strong>' + (s.m ? 'left' : 'right') + '</strong>.<br>' + (s.m ? 'New crests are born at the front of the packet and disappear at its back.' : 'The crests are faster than the packet: they are born at the back and disappear at the front.'), 'Energy and messages travel with the packet.');
    });
  });

  /* Figure: wedge */
  mk('fig-mm2-wedge', function (q) {
    fig(q, 'mm2-wedge', { m: 0, w: 18, d: 0 }, [['p', 'm', ['Rings and wires', 'Teflon', 'Air']], ['s', 'w', 'Angle of the wedge', 5, 30, 1, '°'], ['s', 'd', 'Detector', -90, 90, 1, '°']], function (s, out) {
      var n = [-2.7, 1.4, 1][s.m], h = two(s, 290, 'Wedge with beam and measured power', null, { x0: -90, x1: 90, y0: 0, y1: 1.1, xt: [-90, -45, 0, 45, 90].map(function (v) { return [v, v + '°']; }), yt: [], xl: 'angle of the detector', yl: 'power' }), a = rad(s.w), sn = n * Math.sin(a), ok = Math.abs(sn) < 1, b = ok ? deg(Math.asin(sn)) : null, P = function (x) { return ok ? Math.exp(-Math.pow((x - b) / 11, 2)) + 0.03 * (1 + Math.sin(x / 5)) : 0.03; }, o = h.A.o, cx = o.L + 70, cy = (o.T + o.B) / 2 + 10, H = 74, tw = Math.tan(a) * 2 * H; shape(h.svg, [[cx - 24, cy - H], [cx - 24, cy + H], [cx + tw / 2, cy + H], [cx - tw / 2, cy - H]], { fill: [PURPLE, GREEN, h.c.muted][s.m], 'fill-opacity': 0.25, stroke: h.c.ink2 }); arrow(h.svg, o.L - 24, cy, cx - 24, cy, RED, 4, 13); line(h.svg, cx - 24, cy, cx, cy, RED, 3); var nd = -a, N = function (d) { return [Math.cos(d), Math.sin(d)]; }, e = N(nd); line(h.svg, cx - 20 * e[0], cy - 20 * e[1], cx + 130 * e[0], cy + 130 * e[1], h.c.muted, 1, '4 4'); var dr = function (x) { return nd + rad(x); }; if (ok) { var u = N(dr(b)); arrow(h.svg, cx, cy, cx + 105 * u[0], cy + 105 * u[1], RED, 4, 13); } var v = N(dr(s.d)), R = 122; box(h.svg, cx + R * v[0] - 9, cy + R * v[1] - 9, 18, 18, AMBER, 0.95); line(h.svg, cx, cy, cx + R * v[0], cy + R * v[1], AMBER, 1, '2 4');
      crv(h.B, P, RED, 2.6, null, 300); vline(h.svg, h.B.ax, h.B.o, s.d, AMBER); mark(h.B, s.d, P(s.d), AMBER); var hit = ok && Math.abs(s.d - b) < 6; say(out, !ok ? '<strong>Nothing comes out:</strong> at this angle the wave is totally reflected inside.' : hit ? '<strong>Found!</strong> The beam leaves at ' + num(b, 0) + '°. From this the index follows: sin(' + num(b, 0) + '°)/sin(' + s.w + '°) = <strong>' + num(n, 1) + '</strong>.' : 'The detector receives ' + Math.round(100 * P(s.d)) + '% of the maximum. Turn it until it finds the beam.', 'Angles are measured from the perpendicular to the slanting face (dashed). Positive is the side to which glass bends the beam.');
    });
  });

  /* Figure: loss */
  mk('fig-mm2-loss', function (q) {
    fig(q, 'mm2-loss', { f: 30, d: 100 }, [['s', 'f', 'Figure of merit', 5, 300, 5, function (v) { return (v / 10).toFixed(1); }], ['s', 'd', 'Thickness', 0, 300, 5, function (v) { return (v / 100).toFixed(2) + ' wavelengths'; }]], function (s, out) {
      var F = s.f / 10, T = function (F, x) { return Math.exp(-4 * Math.PI * x / F); }, h = chart(s, 270, 'Light left after a distance in the material', { x0: 0, x1: 3, y0: 0, y1: 1, yt: [0, 0.25, 0.5, 0.75, 1].map(function (v) { return [v, 100 * v + '%']; }), xl: 'thickness in wavelengths (in the material)', yl: 'light left' }); crv(h, function (x) { return T(0.5, x); }, h.c.muted, 1.6, '3 3'); crv(h, function (x) { return T(3, x); }, AMBER, 1.8, '5 4'); crv(h, function (x) { return T(100, x); }, GREEN, 1.8, '5 4'); crv(h, function (x) { return T(F, x); }, RED, 3); var d = s.d / 100; mark(h, d, T(F, d), RED); key(h, [[RED, 'your material'], [h.c.muted, 'first samples for light', '3 3'], [AMBER, 'good samples with silver', '5 4'], [GREEN, 'needed for a good lens', '5 4']], (h.o.R - h.o.L) * 0.5, 92);
      say(out, 'After ' + d.toFixed(2) + ' wavelengths <strong>' + (100 * T(F, d)).toFixed(T(F, d) < 0.1 ? 1 : 0) + '%</strong> of the light is left.<br>Half of it is gone after ' + (F * Math.LN2 / (4 * Math.PI)).toFixed(2) + ' wavelengths.', 'Reflection at the surfaces not counted. The comparison curves show orders of magnitude.');
    });
  });

  quiz([
    ['What happens with a negative index?', 'Light bends to the same side of the perpendicular', 'Light stops', 'Light gets faster than c', 'Light turns red', 'The angle in Snell’s law becomes negative.'],
    ['When is the index negative?', 'If ε and μ are both negative', 'If only ε is negative', 'If only μ is negative', 'Never', 'If just one is negative, no light gets through.'],
    ['Where do the crests run in such a material?', 'Against the energy', 'With the energy', 'Sideways', 'Nowhere', 'They move towards the source.'],
    ['What carries energy and messages?', 'The packet as a whole', 'The crests', 'The zero points', 'The colour', 'It moves with the group velocity.'],
    ['Which experiment showed negative refraction in 2001?', 'A wedge for microwaves', 'A glass prism', 'A telescope', 'A water tank', 'The beam came out on the wrong side.'],
    ['What index did the wedge have?', 'About −2.7', 'About 1.4', 'Exactly 0', 'About −100', 'Teflon served as a comparison.'],
    ['How did the experts react at first?', 'Many doubted it', 'All agreed at once', 'Nobody noticed', 'They laughed and forgot it', 'The quarrel was settled by better experiments.'],
    ['What does the figure of merit say?', 'How far light gets compared with its wavelength', 'How expensive a material is', 'How heavy it is', 'What colour it has', 'Index divided by absorption.'],
    ['What is the main obstacle with visible light?', 'Losses in the metal', 'Gravity', 'The price of air', 'The speed of light', 'After one wavelength most of it is gone.'],
    ['Who knew the law of refraction in 984?', 'Ibn Sahl', 'Victor Veselago', 'John Pendry', 'Thomas Young', 'Long before Snell.']
  ]);
