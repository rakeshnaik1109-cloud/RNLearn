  var ERAS = [{ name: 'Discovery', color: '#64748b' }, { name: 'Explanation', color: '#2563eb' }, { name: 'The ghost particle', color: '#d97706' }];
  var EVENTS = [
    { year: '1895', icon: '🦴', era: 0, sec: 1, title: 'X-rays', text: 'Wilhelm Röntgen’s discovery sets off the search for other rays.' },
    { year: '1896', icon: '🗄️', era: 0, sec: 1, title: 'In the drawer', text: 'Uranium blackens Becquerel’s plate.' },
    { year: '1898', icon: '✨', era: 0, sec: 1, title: 'Polonium and radium', text: 'Marie and Pierre Curie find two new elements.' },
    { year: '1899', icon: '🔤', era: 1, sec: 5, title: 'Alpha and beta', text: 'Rutherford distinguishes two kinds of rays. Gamma follows soon after.' },
    { year: '1902', icon: '⚗️', era: 1, sec: 1, title: 'Transmutation', text: 'Rutherford and Soddy: elements change into each other.' },
    { year: '1928', icon: '🚪', era: 1, sec: 5, title: 'Through the wall', text: 'George Gamow explains alpha decay with quantum tunnelling.' },
    { year: '1930', icon: '👻', era: 2, sec: 7, title: 'A desperate remedy', text: 'Pauli invents the neutrino.' },
    { year: '1956', icon: '📡', era: 2, sec: 7, title: 'Detected', text: 'Clyde Cowan and Frederick Reines find neutrinos next to a reactor.' },
    { year: '1957', icon: '🪞', era: 2, sec: 7, title: 'Left is not right', text: 'Chien-Shiung Wu’s experiment with cold cobalt.' }
  ];
/* figures */
  /* Figure: dice */
  mk('fig-np2-dice', function (q) {
    fig(q, 'np2-dice', { k: 1, n: 0, p: 17, sd: 1 }, [['p', 'k', ['36 atoms', '400 atoms']], ['s', 'n', 'Rounds', 0, 25, 1, ''], ['s', 'p', 'Chance per round', 5, 50, 1, '%'], ['a', ['New atoms'], function (s) { s.sd++; }]], function (s, out) {
      var m = s.k ? 20 : 6, N = m * m, r = warm(s.sd * 31 + s.k), die = [], i, j, L = [N]; for (i = 0; i < N; i++) die.push(Math.ceil(Math.log(1 - r()) / Math.log(1 - s.p / 100))); for (j = 1; j <= 25; j++) L.push(die.filter(function (d) { return d > j; }).length); var h = two(s, 270, 'Atoms and their number over time', null, { x0: 0, x1: 25, y0: 0, y1: N, xl: 'round', yl: 'atoms left' }), o = h.A.o, W = Math.min(o.R - o.L + 20, o.B - o.T + 30), u = W / m, x0 = (o.L + o.R) / 2 - W / 2 - 10, y0 = o.T - 4; for (i = 0; i < N; i++) { var on = die[i] > s.n; el('circle', { cx: x0 + (i % m + 0.5) * u, cy: y0 + (Math.floor(i / m) + 0.5) * u, r: u * 0.4, fill: on ? BLUE : h.c.border, 'fill-opacity': on ? 0.9 : 0.7 }, h.svg); } var P = []; for (j = 0; j <= s.n; j++) { P.push([j, L[j]]); if (j < s.n) P.push([j + 1, L[j]]); } crv(h.B, function (x) { return N * Math.pow(1 - s.p / 100, x); }, h.c.muted, 1.8, '5 4'); pts(h.B, P, BLUE, 3); mark(h.B, s.n, L[s.n], BLUE, 5); var T = Math.log(0.5) / Math.log(1 - s.p / 100), ex = N * Math.pow(1 - s.p / 100, s.n); say(out, 'After ' + plural(s.n, 'round') + ' <strong>' + L[s.n] + '</strong> of ' + N + ' are left. Expected: ' + ex.toFixed(0) + '.<br>Half-life: <strong>' + T.toFixed(1) + ' rounds</strong>.', s.k ? 'With 400 atoms chance shows only as a slight wobble.' : 'With only 36 atoms chance does as it likes. Take new ones a few times.');
    });
  });

  /* Figure: left */
  mk('fig-np2-left', function (q) {
    var Y = 3.156e7, SU = [['Technetium-99m', 6.01 * 3600, 'used in hospitals'], ['Iodine-131', 8.02 * 86400, 'released in reactor accidents'], ['Caesium-137', 30.1 * Y, 'released in reactor accidents'], ['Carbon-14', 5730 * Y, 'the clock of archaeologists'], ['Plutonium-239', 24110 * Y, 'nuclear fuel'], ['Uranium-238', 4.468e9 * Y, 'as old as the Earth']];
    fig(q, 'np2-left', { k: 2, x: 30 }, [['p', 'k', SU.map(function (s) { return s[0]; })], ['s', 'x', 'Half-lives passed', 0, 200, 1, function (v) { return (v / 10).toFixed(1); }]], function (s, out) {
      var x = s.x / 10, u = SU[s.k], h = chart(s, 260, 'Share left over time', { x0: 0, x1: 20, y0: 0, y1: 1, yt: [0, 0.25, 0.5, 0.75, 1].map(function (v) { return [v, 100 * v + '%']; }), xl: 'half-lives of ' + u[0], yl: 'left' }), f = Math.pow(0.5, x); for (var i = 1; i <= 4; i++) { line(h.g, h.ax.X(i), h.ax.Y(0), h.ax.X(i), h.ax.Y(Math.pow(0.5, i)), h.c.muted, 1.3, '3 3'); } crv(h, function (t) { return Math.pow(0.5, t); }, BLUE, 3); mark(h, x, f, RED, 7); var act = 6.022e23 / parseInt(u[0].split('-')[1], 10) * Math.LN2 / u[1]; say(out, 'After <strong>' + span(x * u[1]) + '</strong> ' + (f > 0.01 ? '<strong>' + (100 * f).toFixed(f > 0.3 ? 0 : 1) + '%</strong> is left.' : 'one part in <strong>' + whole(1 / f) + '</strong> is left.') + '<br>Half-life ' + span(u[1]) + ', ' + u[2] + '. One gram starts with ' + act.toExponential(1).replace(/e\+?(\d+)/, ' × 10<sup>$1</sup>') + ' becquerels.', 'The shorter the half-life, the more strongly one gram radiates.');
    });
  });

  /* Figure: wall */
  mk('fig-np2-wall', function (q) {
    fig(q, 'np2-wall', { w: 0, d: 10 }, [['p', 'w', ['Nothing', 'Paper', 'Aluminium', 'Lead']], ['s', 'd', 'Thickness of metal', 1, 100, 1, 'mm']], function (s, out) {
      var d = s.d, aT = s.w ? 0 : 1, rho = s.w === 2 ? 2.7 : 11.3, bT = s.w < 2 ? (s.w ? 0.97 : 1) : Math.max(0, 1 - d * rho / 10 / 0.55), mu = s.w === 2 ? 0.0165 : 0.0708, gT = s.w < 2 ? 1 : Math.exp(-mu * d), R = [['alpha', aT, RED], ['beta', bT, BLUE], ['gamma', gT, GREEN]], h = canvas(s, 230, 'Three rays and a wall'), xs = 72, xw = h.W * 0.45, tw = s.w === 1 ? 4 : s.w ? 6 + d * 0.7 : 0, xe = h.W - 64; if (s.w) box(h.svg, xw, 16, tw, 196, s.w === 1 ? AMBER : h.c.muted, s.w === 3 ? 0.75 : 0.45); R.forEach(function (r, i) { var y = 46 + 64 * i, n = 9; txt(h.svg, 10, y + 4, r[0], { size: h.fs(12), fill: r[2], weight: 700, anchor: 'start' }); for (var j = 0; j < n; j++) { var yy = y + (j - 4) * 4.5, go = (j * 4 % 9 + 0.5) / 9 < r[1], stop = s.w ? xw + tw * (i === 2 ? (j * 5 % 9 + 1) / 10 : i === 1 && s.w > 1 ? Math.min(1, 5.5 / rho / d) * (0.3 + 0.08 * j) : 0) : xe; line(h.svg, xs, yy, go ? xe : stop, yy, r[2], 1.5); } txt(h.svg, h.W - 8, y + 4, r[1] === 0 ? '0%' : r[1] < 0.01 ? '<1%' : Math.round(100 * r[1]) + '%', { size: h.fs(12), fill: h.c.ink, weight: 600, anchor: 'end' }); }); say(out, 'Alpha <strong>' + Math.round(100 * aT) + '%</strong>, beta <strong>' + Math.round(100 * bT) + '%</strong>, gamma <strong>' + (100 * gT).toFixed(gT < 0.1 ? 1 : 0) + '%</strong> get through.<br>' + ['Without a wall all arrive. But in air alpha rays get only a few centimetres far.', 'One sheet of paper, or the outer layer of your skin, stops alpha rays.', 'Some millimetres of aluminium stop beta rays. Gamma rays hardly notice.', 'Lead weakens gamma rays. Every further centimetre takes away half of what is left.'][s.w], 'Beta rays of up to 1.2 MeV, gamma rays of about 1 MeV, like those of many radioactive substances.');
    });
  });

  /* Figure: steps */
  mk('fig-np2-steps', function (q) {
    var Y = 3.156e7, D = 86400, ST = [[92, 238, 4.468e9 * Y], [90, 234, 24.1 * D], [91, 234, 1.16 * 60], [92, 234, 2.455e5 * Y], [90, 230, 7.54e4 * Y], [88, 226, 1600 * Y], [86, 222, 3.82 * D], [84, 218, 3.1 * 60], [82, 214, 27 * 60], [83, 214, 19.9 * 60], [84, 214, 1.64e-4], [82, 210, 22.2 * Y], [83, 210, 5.01 * D], [84, 210, 138.4 * D], [82, 206, 0]], NM = { 92: 'uranium', 91: 'protactinium', 90: 'thorium', 88: 'radium', 86: 'radon', 84: 'polonium', 83: 'bismuth', 82: 'lead' };
    fig(q, 'np2-steps', { k: 0 }, [['s', 'k', 'Step', 0, 14, 1, '']], function (s, out) {
      var h = chart(s, 300, 'Decay chain of uranium-238', { x0: 122, x1: 148, y0: 81, y1: 93, xt: [124, 128, 132, 136, 140, 144].map(function (v) { return [v, v]; }), yt: [82, 84, 86, 88, 90, 92].map(function (v) { return [v, ELEM[v] + ' ' + v]; }), xl: 'neutrons', yl: '' }), X = h.ax.X, Y1 = h.ax.Y, i; for (i = 0; i < 14; i++) { var a = ST[i], b = ST[i + 1], al = a[1] !== b[1], on = i < s.k; line(h.svg, X(a[1] - a[0]), Y1(a[0]), X(b[1] - b[0]), Y1(b[0]), on ? al ? RED : BLUE : h.c.border, on ? 3 : 1.5); } ST.forEach(function (a, i) { dot(h.svg, X(a[1] - a[0]), Y1(a[0]), i === s.k ? 9 : 4.5, i === s.k ? AMBER : i < s.k ? h.c.ink2 : h.c.muted, h.c.surface); }); key(h, [[RED, 'alpha'], [BLUE, 'beta']]); var a = ST[s.k], nx = ST[s.k + 1]; say(out, 'Now: <strong>' + NM[a[0]] + '-' + a[1] + '</strong>, ' + (a[2] ? 'half-life ' + (a[2] < 1 ? '0.16 milliseconds' : span(a[2])) + '.' : '<strong>stable</strong>.') + '<br>' + (nx ? 'Next comes an ' + (nx[1] !== a[1] ? '<strong>alpha</strong>' : 'electron, a <strong>beta</strong>') + ' particle, and it becomes ' + NM[nx[0]] + '-' + nx[1] + '.' : 'The journey is over, after 8 alpha and 6 beta decays.') + (a[0] === 86 ? '<br>Radon is a gas and can escape from the rock.' : ''), 'Rare side paths are left out.');
    });
  });

  quiz([
    ['What did Becquerel find in the drawer?', 'A plate blackened by uranium', 'Radium', 'A Geiger counter', 'X-rays', 'Without any sunlight.'],
    ['When does a given atom decay?', 'Nobody can say, there is only a chance', 'After exactly one half-life', 'When it is old', 'When it is heated', 'Atoms do not age.'],
    ['How much is left after three half-lives?', 'One eighth', 'One third', 'Nothing', 'One half', '½ × ½ × ½.'],
    ['Which radiates more strongly, gram for gram?', 'A substance with a short half-life', 'One with a long half-life', 'Both equally', 'The heavier one', 'Its atoms decay in quicker succession.'],
    ['What is an alpha particle?', 'A helium nucleus', 'An electron', 'Light', 'A neutron', 'Two protons, two neutrons.'],
    ['What stops alpha rays?', 'A sheet of paper', 'Only metres of concrete', 'Nothing', 'Only lead', 'But inside the body they are harmful.'],
    ['What happens in beta decay?', 'A neutron turns into a proton', 'A nucleus splits', 'Two nuclei merge', 'An electron leaves the shell', 'Electron and antineutrino are made in the process.'],
    ['What does one becquerel mean?', 'One decay per second', 'One gram of radium', 'One year', 'One metre of lead', 'A human body has about 8,000.'],
    ['Where does the chain of uranium-238 end?', 'With lead-206', 'With iron', 'With radon', 'Never', 'After fourteen steps.'],
    ['Why did Pauli invent the neutrino?', 'Energy seemed to be missing in beta decay', 'For symmetry', 'To explain light', 'For a bet', 'It was detected in 1956.']
  ]);
