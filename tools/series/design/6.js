  var ERAS = [{ name: 'Bridges and brackets', color: '#d97706' }, { name: 'Light', color: '#2563eb' }, { name: 'The factory', color: '#7c3aed' }];
  var EVENTS = [
    { year: '1988', icon: '🌉', era: 0, sec: 3, title: 'Distribute the material', text: 'Martin Bendsøe and Noboru Kikuchi turn the question “which shape?” into “how much material where?”.' },
    { year: '2004', icon: '↩️', era: 1, sec: 6, title: 'A bend for light', text: 'Jakob Jensen and Ole Sigmund let a computer redraw a sharp corner in a photonic crystal, so that light gets round it.' },
    { year: '2011', icon: '✂️', era: 1, sec: 4, title: 'Designs that forgive', text: 'Fengwen Wang, Boyan Lazarov and Ole Sigmund design for a pattern that turns out too thin, right or too thick, all at once.' },
    { year: '2015', icon: '🌈', era: 1, sec: 6, title: 'Splitting colours', text: 'A silicon part of 2.8 by 2.8 micrometres sends two infrared colours into two different channels.' },
    { year: '2018', icon: '📚', era: 1, sec: 6, title: 'A field of its own', text: 'A large review sums up inverse design in nanophotonics.' },
    { year: '2022', icon: '🏭', era: 2, sec: 4, title: 'Obeying the factory', text: 'Martin Schubert and colleagues present a method that only ever proposes patterns a chip factory accepts.' }
  ];
/* figures */
  var TX = 46, TY = 22, NC = DN * DM;
  function levels(t) { var d = new Float64Array(NC); for (var i = 0; i < NC; i++) d[i] = parseInt(t[i], 36) / 35; return d; }
  function frame(h, x0, y0, c, T) { el('rect', { x: x0 + (DX - WP) * c, y: y0 + (DY - WP) * c, width: DN * c, height: DM * c, fill: 'none', stroke: '#ffffff', 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }, h.svg); (T || [[TX, TY, '#4ade80']]).forEach(function (t) { el('circle', { cx: x0 + (t[0] - WP + 0.5) * c, cy: y0 + (t[1] - WP + 0.5) * c, r: 8, fill: 'none', stroke: t[2], 'stroke-width': 2.5 }, h.svg); }); }
  // pattern alone (left) and the light behind it (right)
  function pair(s, label, d, f, T, mx) { var nx = WX - 2 * WP, ny = WY - 2 * WP, w = s._w.clientWidth || 600, c = Math.min(11, (w - 30) / (nx + DN * 1.1 + 2)), h = canvas(s, ny * c + 32, label), x1 = (h.W - (nx + 2 + DN) * c) / 2, x0 = x1 + (DN + 2) * c, y0 = 6, i, j; for (i = 0; i < DN; i++) for (j = 0; j < DM; j++) { var g = d[i * DM + j]; cell(h.svg, x1 + i * c, y0 + (DY - WP + j) * c, c, c, rgbmix([226, 232, 240], [30, 41, 59], g)); } scene(h, x0, y0, c, f, d, { mx: mx || 2.6 }); frame(h, x0, y0, c, T); txt(h.svg, x1 + DN * c / 2, y0 + ny * c + 17, 'glass', { size: h.fs(10), fill: h.c.muted }); txt(h.svg, x0 + nx * c / 2, y0 + ny * c + 17, 'light from the left', { size: h.fs(10), fill: h.c.muted }); return h; }

  /* Figure: grey */
  mk('fig-sd6-grey', function (q) {
    var D = [levels('00112336fnlha79a99dlme643321002467756cmofbdhmnjc9fljd879a5218eiicbgotm86emqrnd47krpidfkfa6dnrmddmvwocahlnonf79mvtkcdkmg9bmrlbbltuphgmpqrrldemsnd79hmh7anupeemrrpmmquwwuqlknqnfbgosk7gtxpghrvsqpqtuvvvtrqrutmgksxsdoxtf7cpvtrqsuursuusstuskbajuwkrxpc5bmpoppptutsspoqtqmjd9dqxqmrnfaejihjigkoonkfglnjikjefmrm'), levels('00012226eknmg845ahlmkf82222000015aebbgljhikjghlkfeimibadb51038jrrnoutk89kpoqri67kuunlqqi728isuojowypb9imjmng7cryvlgkpmd68ksqhditxtkinpnopkgkuwqg9dlme58nwunlpuvtrswxwwwtqrtvtojltuk6huytnovyxutwyyyyyxwuvxxtmmtysdqytg8dqxyvvxzxvvyywuwyvl97huxmsxo948kvywvxyywwxxuuxysf538oxrmrkb9djoqpopqrpppomnrrnga67iqm')];
    fig(q, 'sd6-grey', { k: 1, b: 0 }, [['p', 'k', ['Grown without rules', 'Sharpened while growing']], ['s', 'b', 'Sharpness', 0, 20, 1, '']], function (s, out) {
      var d = D[1 - s.k], p = s.b ? sharp(d, s.b) : d, o = bright(p, TX, TY), g = 0; p.forEach(function (x) { if (x > 0.1 && x < 0.9) g++; }); pair(s, 'From grey to glass and air', p, o.f);
      say(out, 'Brightness <strong>' + num(o.v, 2) + '</strong>, and ' + Math.round(100 * g / NC) + '% of the cells are half glass.<br>' + (s.b < 8 ? 'This cannot be built: half glass does not exist.' : s.k ? 'Glass and air only, and as bright as ever.' : 'Forced to choose at the end, the design loses much of its strength.'), 'Left: glass dark, air pale. Both designs had as many rounds of the two-calculation trick as they needed. The second was sharpened a little more every 22 steps.');
    });
  });

  /* Figure: size */
  mk('fig-sd6-size', function (q) {
    var D = ['0060300001293001fffdf21cf1834e71e79a30cbfe78c77eff3398ff7fc6e1fdfc1fe39efcf', '00601800031c30013c78e31cf9e78471e79e11cffffcc77fffffb8ffffcfe3ffff1fc0ccc07', '00000c00070c38031c70e30cf1e3cc33ff9e11effff8effffff3fcffffcfe3ffff1d80fff82', '0000000006080001f8f87c0ff7f3f83ffffff1ffffffc7ffffff9dffffee63ffff1807fff80', '00000000001c0001fdf8fc1ffffffc7ffffff9ffffffe7ffffff9ffffffc01fffe0001e3e00'].map(packed), R = [1, 3, 5, 7, 9];
    fig(q, 'sd6-size', { i: 1 }, [['s', 'i', 'Width of the brush', 0, 4, 1, function (v) { return R[v] === 1 ? '1 cell' : R[v] + ' cells'; }]], function (s, out) {
      var d = D[s.i], o = bright(d, TX, TY), a = 0, i, j; for (i = 0; i < DN; i++) for (j = 0; j < DM; j++) { if (i && d[i * DM + j] !== d[(i - 1) * DM + j]) a++; if (j && d[i * DM + j] !== d[i * DM + j - 1]) a++; } pair(s, 'Patterns drawn with brushes of different width', d, o.f);
      say(out, 'Brightness <strong>' + num(o.v, 2) + '</strong>. The edges between glass and air are ' + a + ' cells long.<br>' + ['Lonely cells and holes: hardly any factory could make this.', 'No lonely cells any more, and nothing lost.', 'Smoother, and a little weaker.', 'Now the coarse brush costs a good part of the effect.', 'Only bulges are left.'][s.i], 'A cell is a twelfth of a wavelength. Five separate searches. They end in different valleys, so the numbers do not fall quite evenly.');
    });
  });

  /* Figure: many */
  mk('fig-sd6-many', function (q) {
    var D = ['000000000000000000000000000000000000000000000007ff8000ffffc00fffffc0ffffffc', '000000000000060000000c03080018183c7820c07cc00067ff9001ffffe00fffffc07dffdf8', '00707000030720033c7cf31cf9e7cc71e39e11ef9e7ce7ffffffbcffffcfe1fffe1fc18c606', '0061f000030f0203fdbc7c1ffe93fc39fe7ff1fffff38ffffffcf8ffff33e1fffcc304c3f10', '00401000031c3bb1fc79fecff1fff071ffff818fef9e4e7f3c79b9fff9c7e1ffce0d839f3c3', '0070c410030717363e3cfcf878e7f0e1e3bfc18f8ffc0e3ffffbb9ff7fe6e1fefe1f0139b0e'].map(packed);
    fig(q, 'sd6-many', { i: 0 }, [['p', 'i', ['Lens by hand', 'From the lens', 'From grey', 'Chance 1', 'Chance 2', 'Chance 3']]], function (s, out) {
      var d = D[s.i], o = bright(d, TX, TY), m = D.map(function (e) { var n = 0; for (var i = 0; i < NC; i++) if (e[i] === d[i]) n++; return Math.round(100 * n / NC); }); pair(s, 'Same wish, different starts', d, o.f);
      say(out, 'Brightness <strong>' + num(o.v, 2) + '</strong>.<br>' + (s.i === 0 ? 'A flat lens from the textbook: each strip is as thick as the phase demands. Good idea, modest effect at this size.' : s.i === 1 ? 'The computer started from the textbook lens and improved it, but it stayed in that neighbourhood.' : (s.i === 5 ? '' : 'Agrees with the last design, Chance 3, in ' + m[5] + '% of the cells. ') + (s.i === 2 ? 'Started from half glass everywhere.' : 'Started from a random pattern.')), 'Six designs for the same target, all in pure glass and air. 50% agreement would be coincidence for patterns half full of glass.');
    });
  });

  /* Figure: split */
  mk('fig-sd6-split', function (q) {
    var d = packed('c4071803108ef068c61f81a73842009c6f0c3a319cf8ffee03e0ffc001837f01010c1c00003'), A = [TX, 14], B = [TX, 30], S = null;
    fig(q, 'sd6-split', { c: 12 }, [['s', 'c', 'Wavelength', 8.5, 13.5, 0.25, 'cells']], function (s, out) {
      var g = function (c) { var f = bright(d, A[0], A[1], false, c), t = at(B[0], B[1]), F = f.f; return [f.v, (F.r[t] * F.r[t] + F.i[t] * F.i[t]) / empty(c), F]; }; if (!S) { S = []; for (var c = 8.5; c <= 13.51; c += 0.25) { var a = g(c); S.push([c, a[0], a[1]]); } }
      var r = g(s.c), h = two(s, 300, 'A splitter for two colours', null, { x0: 8.5, x1: 13.5, y0: 0, y1: 1.8, xl: 'wavelength, cells', yl: 'brightness' }), o = h.A.o, nx = WX - 2 * WP, ny = WY - 2 * WP, k = Math.min((o.R - o.L + 40) / nx, (o.B - o.T + 30) / ny), x0 = (o.L + o.R) / 2 - nx * k / 2, y0 = o.T; scene(h, x0, y0, k, r[2], d, { mx: 1.8 }); frame(h, x0, y0, k, [[A[0], A[1], '#f87171'], [B[0], B[1], '#60a5fa']]);
      pts(h.B, S.map(function (p) { return [p[0], p[1]]; }), RED, 3); pts(h.B, S.map(function (p) { return [p[0], p[2]]; }), BLUE, 3); vline(h.svg, h.B.ax, h.B.o, s.c, AMBER); vleg(h.svg, [[RED, 'upper target'], [BLUE, 'lower target']], h.B.o.L + 0.3 * (h.B.o.R - h.B.o.L), h.B.o.T + 4, h.fs, h.c.ink2);
      say(out, 'Upper target <strong>' + num(r[0], 2) + '</strong>, lower target <strong>' + num(r[1], 2) + '</strong> (empty room: 1 in the middle).<br>' + (s.c === 12 ? 'The long wave goes up.' : s.c === 9.5 ? 'The short wave goes down.' : 'The wish spoke only of 9.5 and 12 cells. What happens in between was left to chance.'), 'Wish: wavelength 12 to the upper target and 9.5 to the lower one. Ninety steps, four calculations each. Then checked in pure glass and air.');
    });
  });

  quiz([
    ['What is the basic question of topology optimisation?', 'How much material should be at each place?', 'How long should the bridge be?', 'Which colour should it have?', 'Who builds it?', 'Holes and islands may appear and vanish freely.'],
    ['Why does one allow half glass at first?', 'So that there is a slope to follow', 'Because it is cheap', 'Because factories like it', 'To save light', 'Between empty and full there must be a way.'],
    ['How does one get rid of half glass?', 'By sharpening little by little while the search goes on', 'By cutting at the very end', 'By melting', 'Not at all', 'So the design can adapt.'],
    ['What happens if one sharpens only at the end?', 'The design loses much of its effect', 'It gets better', 'Nothing', 'The computer stops', 'In our example the brightness falls from 2.17 to 1.39.'],
    ['What is the brush, or filter, for?', 'It forbids details that cannot be made', 'It paints the chip', 'It makes the light softer', 'It removes dust', 'Each cell is mixed with its neighbours before the calculation.'],
    ['Why do different starts give different patterns?', 'There are many hilltops of similar height', 'The computer makes mistakes', 'Light behaves by chance', 'The wishes differ', 'The patterns differ much more than their merits.'],
    ['What does a design do at colours that were not in the wish?', 'Whatever happens to come out', 'The same as at the others', 'Nothing', 'It always reflects', 'A wish about two colours says nothing about a third.'],
    ['How large was the colour splitter from Stanford?', '2.8 by 2.8 micrometres', '2.8 by 2.8 millimetres', '28 by 28 centimetres', '2.8 by 2.8 nanometres', 'About two wavelengths along each side.'],
    ['Where did topology optimisation begin?', 'With loaded parts such as brackets and bridges', 'In photography', 'In the kitchen', 'In astronomy', 'Bendsøe and Kikuchi, 1988.'],
    ['Does a strange pattern mean that the machine has found new physics?', 'No, it uses the known laws in an unusual arrangement', 'Yes, always', 'Only in silicon', 'Only with two colours', 'The calculation contains nothing but the known laws of waves.']
  ]);
