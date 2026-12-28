  var ERAS = [{ name: 'Riddles', color: '#d97706' }, { name: 'Relativity', color: '#7c3aed' }, { name: 'Tests', color: '#0d9488' }];
  var EVENTS = [
    { year: '1728', icon: '🌧️', era: 0, sec: 4, title: 'Starlight like rain', text: 'James Bradley finds that the stars shift because the Earth moves.' },
    { year: '1851', icon: '🚿', era: 0, sec: 3, title: 'Light in flowing water', text: 'Hippolyte Fizeau finds that water carries light along, but only by less than half.' },
    { year: '1905', icon: '➕', era: 1, sec: 1, title: 'A new way to add', text: 'Albert Einstein finds the rule for speeds and that no sum goes beyond that of light.' },
    { year: '1907', icon: '☎️', era: 1, sec: 6, title: 'A telegram to the past', text: 'Einstein shows what signals faster than light would lead to.' },
    { year: '1938', icon: '🌈', era: 2, sec: 4, title: 'Moving atoms are slow clocks', text: 'Herbert Ives and G. R. Stilwell find the extra shift in the light of moving hydrogen.' },
    { year: '1959', icon: '⚽', era: 1, sec: 4, title: 'A ball stays round', text: 'Roger Penrose and James Terrell work out how fast objects really look.' },
    { year: '2012', icon: '🔌', era: 2, sec: 7, title: 'The loose connector', text: 'Neutrinos that seemed too fast turn out to be on time.' }
  ];
/* figures */
  /* Figure: adding speeds */
  mk('fig-rl5-add', function (q) {
    var u = 0.5, v = 0.5, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'rl5-v', 'Ship (share of c)', 0, 1, 0.01, v, '', function (x) { v = x; draw(); }); sld(ctr, 'rl5-u', 'Probe, seen from the ship', -1, 1, 0.01, u, '', function (x) { u = x; draw(); }); var out = readout(q);
    function draw() {
      var s = u + v, r = Math.abs(1 + u * v) < 1e-9 ? 0 : (u + v) / (1 + u * v), bad = Math.abs(1 + u * v) < 1e-9, c = C(), pn = panes(q, 2, 270, [1.2, 1]), S = newSVG(w, q, pn.H, 'Sum of two speeds by the old and the new rule'), svg = S.svg, fs = S.fs, p = pn.P[0], z = (p.w - 40) / 3, x0 = p.x + 16 + z, X = function (a) { return x0 + a * z; }; [['Ship', 0, v, BLUE], ['Probe, seen from the ship', 0, u, GREEN], ['Old rule', 0, s, c.muted], ['Nature', 0, r, RED]].forEach(function (b, i) { var y = p.y + 34 + i * 54; txt(svg, p.x + 10, y - 9, b[0], { anchor: 'start', size: fs(11), fill: b[3], weight: 700 }); box(svg, Math.min(X(0), X(b[2])), y, Math.abs(b[2]) * z, 16, b[3], 0.85); txt(svg, X(Math.max(0, b[2])) + 6, y + 13, num(b[2], b[0] === 'Nature' && Math.abs(r) > 0.99 && Math.abs(r) < 1 ? 5 : 2), { anchor: 'start', size: fs(11), fill: c.ink, weight: 700 }); }); (s < 0 ? [[0, '0'], [1, 'c'], [-1, '−c']] : [[0, '0'], [1, 'c']]).forEach(function (a) { line(svg, X(a[0]), p.y + 14, X(a[0]), p.y + 226, a[0] ? AMBER : c.muted, 1.5, a[0] ? '5 4' : 'none'); txt(svg, X(a[0]), p.y + 242, a[1], { size: fs(11), fill: a[0] ? AMBER : c.muted, weight: 700 }); });
      var o = ext(pn.P[1], { x0: -1, x1: 1, y0: -1, y1: 2, xl: 'probe, seen from the ship', yl: 'probe, seen by us' }), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(-1, 1, 4), yt: niceTicks(-1, 2, 6) })); hline(svg, ax, o, 1, AMBER); fplot(svg, ax, o, function (x) { return x + v; }, { stroke: c.muted, 'stroke-width': 1.8, 'stroke-dasharray': '5 4' }); if (v < 1) fplot(svg, ax, o, function (x) { return (x + v) / (1 + x * v); }, { stroke: RED, 'stroke-width': 3 }, 300); else hline(svg, ax, o, 1, RED); dot(svg, ax.X(u), ax.Y(r), 6, RED, c.surface);
      out.innerHTML = bad ? 'Light sent backwards from something that itself moves at the speed of light: a question without an answer. No observer can move at the speed of light.' : num(v, 2) + ' “plus” ' + num(u, 2) + ' makes <strong>' + (Math.abs(r) > 0.999 && Math.abs(r) < 1 ? num(r, 6) : num(r, 3)) + '</strong> of the speed of light' + (Math.abs(s - r) > 0.005 ? ', not ' + num(s, 2) : '') + '. ' + (Math.abs(u) === 1 || v === 1 ? 'One of the two is <strong>light</strong>, so the result is light too.' : s > 1 ? 'The old rule would go beyond light. Nature does not.' : 'The slower both are, the better the old rule works.') + NOTE + 'Negative: the probe is fired backwards.</span>';
    }
    live(draw);
  });

  /* Figure: view from the ship */
  mk('fig-rl5-window', function (q) {
    var b = 0.5, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'rl5-b', 'Speed (share of c)', 0, 0.98, 0.02, b, '', function (x) { b = x; draw(); }); var out = readout(q), R = warm(5), ST = []; for (var i = 0; i < 700; i++) ST.push([2 * R() - 1, 2 * Math.PI * R(), 0.6 + 1.2 * R() * R()]);
    function hue(D) { var x = Math.log(D) / Math.LN2; return x > 0 ? rgbmix([255, 250, 235], [96, 140, 255], Math.min(1, x / 1.2)) : rgbmix([255, 250, 235], [255, 70, 40], Math.min(1, -x / 1.1)); }
    function draw() {
      var c = C(), wd = w.clientWidth || 700, r = Math.min(165, wd / 2 - 8), S = newSVG(w, q, 2 * r + 34, 'The sky ahead of a fast spaceship'), svg = S.svg, fs = S.fs, W = S.W, cx = W / 2, cy = r + 6, front = 0, g = gam(b); dot(svg, cx, cy, r, '#0b1020', c.border); [30, 60].forEach(function (a) { el('circle', { cx: cx, cy: cy, r: r * a / 90, fill: 'none', stroke: '#475569', 'stroke-width': 0.8, 'stroke-dasharray': '3 4' }, svg); }); ST.forEach(function (s) { var m = (s[0] + b) / (1 + b * s[0]); if (m <= 0) return; front++; var D = 1 / (g * (1 - b * m)), th = Math.acos(m), rr = r * th / (Math.PI / 2), br = Math.min(3.6, s[2] * Math.pow(D, 0.9)); el('circle', { cx: (cx + rr * Math.cos(s[1])).toFixed(1), cy: (cy + rr * Math.sin(s[1])).toFixed(1), r: Math.max(0.35, br).toFixed(2), fill: hue(D), 'fill-opacity': Math.min(1, 0.35 + 0.5 * D).toFixed(2) }, svg); }); txt(svg, cx, 2 * r + 27, 'rings: 30, 60 and 90 degrees from straight ahead', { size: fs(10), fill: c.muted });
      var k = Math.sqrt((1 + b) / (1 - b)), half = deg(Math.acos(b)); out.innerHTML = 'At <strong>' + num(100 * b, 0) + ' %</strong> of the speed of light you see ' + front + ' of the 700 stars in the front half of the sky. A star that is really exactly beside you appears at <strong>' + num(half, 0) + ' degrees</strong> from straight ahead. Straight ahead every wavelength is ' + num(k, 2) + ' times shorter, straight behind as many times longer.' + NOTE + 'Invented stars, all white at rest. Colours are only indicated: real stars also emit infrared and ultraviolet, which would shift into the visible.</span>';
    }
    live(draw);
  });

  /* Figure: spot on the Moon */
  mk('fig-rl5-spot', function (q) {
    var a = 60, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'rl5-a', 'Laser turns by', 1, 180, 1, a, '° per second', function (x) { a = x; draw(); }); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 300, 'A laser beam sweeping across the Moon'), svg = S.svg, fs = S.fs, W = S.W, ex = W / 2, ey = 278, R = Math.min(105, W * 0.33), my = 12 + R, om = rad(a), v = om * 384400, T = 2 * 1737 / v, i, G = clipG(svg, 0, 0, W, 300); dot(G, W / 2, my, R, c.border); [[-0.35, 0.3, 0.13], [0.3, 0.1, 0.2], [0.05, 0.45, 0.09], [-0.1, -0.2, 0.16], [0.5, 0.5, 0.08]].forEach(function (m) { dot(G, W / 2 + m[0] * R, my + m[1] * R, m[2] * R, c.faint).setAttribute('fill-opacity', 0.45); }); box(svg, 0, 226, W, 74, c.surface); var y = my + R * 0.55, hw = R * 0.8; for (i = 0; i <= 8; i++) { var x = W / 2 - hw + 2 * hw * i / 8; line(G, ex, ey, x, y, RED, i === 8 ? 2.4 : 0.8).setAttribute('stroke-opacity', 0.2 + 0.1 * i); dot(G, x, y, i === 8 ? 7 : 4, RED).setAttribute('fill-opacity', 0.25 + 0.09 * i); } var lx = W / 2 - hw + Math.min(1, 299792 / v) * 2 * hw; if (v > 299792) { line(G, W / 2 - hw, y + 16, lx, y + 16, AMBER, 4); dot(G, lx, y + 16, 6, AMBER, c.surface); } else { line(G, W / 2 - hw, y + 16, W / 2 + hw, y + 16, AMBER, 4); } txt(svg, W / 2 + 14, ey + 4, 'laser', { anchor: 'start', size: fs(10.5), fill: c.ink2 }); dot(svg, ex, ey, 6, c.ink);
      out.innerHTML = 'The spot runs over the Moon at <strong>' + sig2(v) + ' km/s</strong>, ' + (v > 299792 ? '<strong>' + num(v / 299792, 1) + ' times</strong> as fast as light. It crosses the disc in ' + num(1000 * T, 1) + ' thousandths of a second; light along the surface (amber) would not manage it in this time.' : num(100 * v / 299792, 0) + ' % of the speed of light.') + ' Each red dot consists of different light, which came <strong>from the Earth</strong> and was on its way for 1.3 seconds. Nothing went from dot to dot.' + NOTE + 'Not to scale: seen from here the Moon is only half a degree wide. The spot crosses it in ' + num(1000 * 0.518 / a, 1) + ' ms.</span>';
    }
    live(draw);
  });

  /* Figure: message to the past */
  mk('fig-rl5-phone', function (q) {
    var u = 4, b = 0.6, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'rl5-s', 'Speed of the radio (times c)', 1, 10, 0.1, u, '', function (x) { u = x; draw(); }); sld(ctr, 'rl5-w', 'Speed of the ship (share of c)', 0.1, 0.9, 0.05, b, '', function (x) { b = x; draw(); }); var out = readout(q);
    function draw() {
      var T = 4, t1 = u * T / (u - b), x1 = b * t1, g = gam(b), dt = x1 * (1 / u - b) / (1 - b / u), t2 = t1 + dt, c = C(), S = newSVG(w, q, 380, 'Spacetime map of a call and its answer'), svg = S.svg, fs = S.fs, W = S.W, top = Math.max(9, t2 + 0.6), z = Math.min(350 / top, (W - 120) / 9), cx = Math.max(70, W / 2 - 3 * z), X = function (x) { return cx + x * z; }, Y = function (t) { return 368 - t * z; }, G = clipG(svg, 0, 0, W, 380); line(G, X(0), Y(0), X(0), Y(top), BLUE, 3); line(G, X(0), Y(0), X(b * top), Y(top), RED, 3); line(G, X(0), Y(T), X(6), Y(T + 6), AMBER, 1.6, '5 4'); line(G, X(0), Y(t1 - b * x1), X(x1 * 1.25), Y(t1 + b * x1 * 0.25), c.faint, 1.4, '3 4'); arrow(G, X(0), Y(T), X(x1) - 3, Y(t1), GREEN, 2.6); arrow(G, X(x1), Y(t1), X(0) + 3, Y(t2), PURPLE, 2.6); dot(svg, X(0), Y(T), 6, GREEN, c.surface); dot(svg, X(x1), Y(t1), 5, c.ink); dot(svg, X(0), Y(t2), 6, PURPLE, c.surface); var close = Math.abs(t2 - T) * z < 14; txt(svg, X(0) - 12, Y(T) + (close ? (t2 > T ? 14 : -6) : 4), 'question', { anchor: 'end', size: fs(11), fill: GREEN, weight: 700 }); txt(svg, X(0) - 12, Y(t2) + (close ? (t2 > T ? -6 : 14) : 4), 'answer', { anchor: 'end', size: fs(11), fill: PURPLE, weight: 700 }); txt(svg, X(b * top * 0.97) + 8, Y(top * 0.97) + 8, 'ship', { anchor: 'start', size: fs(11), fill: RED, weight: 700 }); txt(svg, X(0) - 8, Y(top) + 12, 'Earth', { anchor: 'end', size: fs(11), fill: BLUE, weight: 700 }); var d = t2 - T, uc = (1 + Math.sqrt(1 - b * b)) / b;
      out.innerHTML = 'You ask in year 4. The answer arrives <strong>' + (d >= 0 ? num(d, 1) + ' years later' : num(-d, 1) + ' years before the question') + '</strong>. ' + (d < 0 ? 'You could now decide not to ask.' : dt < 0 ? 'For you the answer already runs backwards in time, but not far enough yet.' : u === 1 ? 'With ordinary radio everything is in order.' : 'Everything is still in order.') + ' At this speed of the ship the past begins at <strong>' + num(uc, 1) + '</strong> times the speed of light.' + NOTE + 'Time runs upwards, one unit is a year or a light year. The question has the chosen speed for the Earth, the answer has it for the ship. Dotted grey: what is “now” for the ship when it answers. Dashed amber: light.</span>';
    }
    live(draw);
  });

  quiz([
    ['What does half the speed of light “plus” half the speed of light make?', 'Four fifths', 'The whole', 'Half', 'Double', '1/(1 + 0.25).'],
    ['What does the speed of light “plus” any speed make?', 'The speed of light', 'More than the speed of light', 'Zero', 'It depends on the source', 'That is what the rule was made for.'],
    ['What did Fizeau find in flowing water?', 'Light is carried along, but only by less than half', 'Light stands still', 'Light is carried along fully', 'Light turns blue', 'The rule for adding speeds explains it.'],
    ['What did Bradley discover?', 'The stars shift because the Earth moves', 'The Moon rotates', 'Light has a colour', 'The Sun is a star', 'Like rain on a windscreen.'],
    ['Where do the stars crowd together for a fast traveller?', 'Straight ahead', 'Behind', 'At the sides', 'Nowhere', 'And there they become bluer and brighter.'],
    ['How does a fast ball look in a photograph?', 'Round', 'Flat as a pancake', 'Like a cigar', 'Like a cube', 'Penrose showed this in 1959.'],
    ['Can a spot of laser light on the Moon be faster than light?', 'Yes, but it carries no message', 'No, never', 'Yes, and one can send news with it', 'Only at full moon', 'It is new light at every place.'],
    ['What would a radio faster than light make possible?', 'Messages to the past', 'Better sound', 'Eternal youth', 'Free energy', 'If both sides move fast enough.'],
    ['Why did the neutrinos of 2011 seem too fast?', 'A connector was not fitted properly', 'They were tachyons', 'The Earth had shrunk', 'The light was too slow', 'After correction they were on time.'],
    ['What moves at exactly the speed of light?', 'Everything without mass', 'Everything that glows', 'Electrons', 'Nothing at all', 'Gravitational waves too.']
  ]);
