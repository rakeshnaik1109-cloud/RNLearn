  var ERAS = [{ name: 'First attempts', color: '#64748b' }, { name: 'The great clocks', color: '#2563eb' }, { name: 'Fine work', color: '#d97706' }];
  var EVENTS = [
    { year: '1905', icon: '🎈', era: 0, sec: 1, title: 'Helium in stone', text: 'Rutherford suggests using decay to date minerals.' },
    { year: '1911', icon: '⛏️', era: 0, sec: 4, title: 'Holmes', text: 'Arthur Holmes dates rocks by lead to more than a billion years.' },
    { year: '1949', icon: '🦴', era: 1, sec: 1, title: 'Radiocarbon', text: 'Libby and James Arnold test the method on finds of known age.' },
    { year: '1956', icon: '🌍', era: 1, sec: 5, title: '4.55 billion years', text: 'Patterson dates the Earth by meteorites.' },
    { year: '1963', icon: '☢️', era: 2, sec: 6, title: 'End of tests in the air', text: 'The peak of the bomb pulse.' },
    { year: '1977', icon: '🔍', era: 2, sec: 3, title: 'Counting atoms', text: 'With accelerators single atoms of carbon-14 are counted. A milligram is enough.' },
    { year: '1991', icon: '🧊', era: 2, sec: 1, title: 'The man from the ice', text: 'The find from the Ötztal Alps turns out to be 5,300 years old.' },
    { year: '2005', icon: '🧠', era: 2, sec: 6, title: 'How old are your cells?', text: 'The bomb pulse in DNA.' }
  ];
/* figures */
  /* Figure: carbon */
  mk('fig-np4-carbon', function (q) {
    fig(q, 'np4-carbon', { f: 530, c: 0 }, [['s', 'f', 'Carbon-14 left', 1, 1000, 1, function (v) { return (v / 10).toFixed(1) + '%'; }], ['s', 'c', 'Modern contamination', 0, 50, 1, function (v) { return (v / 10).toFixed(1) + '%'; }]], function (s, out) {
      var f = s.f / 1000, c = s.c / 1000, g = f * (1 - c) + c, age = function (x) { return 5730 * Math.log(1 / x) / Math.LN2; }, a = age(f), b = age(g), EV = [[650, 'Black Death'], [2000, 'Roman Empire'], [4500, 'Great Pyramid'], [5300, 'the man from the ice'], [12000, 'end of the ice age'], [21000, 'greatest extent of the ice'], [36000, 'paintings in Chauvet cave'], [45000, 'the last Neanderthals']], e = EV.reduce(function (p, x) { return Math.abs(x[0] - a) < Math.abs(p[0] - a) ? x : p; }), h = chart(s, 270, 'Share of carbon-14 and age', { x0: 0, x1: 60000, y0: 0, y1: 1, xt: [0, 10000, 20000, 30000, 40000, 50000, 60000].map(function (v) { return [v, whole(v)]; }), yt: [0, 0.25, 0.5, 0.75, 1].map(function (v) { return [v, 100 * v + '%']; }), xl: 'years since death', yl: 'left' }); crv(h, function (t) { return Math.pow(0.5, t / 5730); }, BLUE, 3); EV.forEach(function (v) { dot(h.g, h.ax.X(v[0]), h.ax.Y(Math.pow(0.5, v[0] / 5730)), 3.5, h.c.ink2); }); if (c) { mark(h, b, g, AMBER, 7); line(h.g, h.ax.X(a), h.ax.Y(f) - 12, h.ax.X(b), h.ax.Y(f) - 12, AMBER, 2, '4 3'); } mark(h, a, f, RED, 7); say(out, 'True age: <strong>' + whole(a) + ' years</strong>. Nearest to this: ' + e[1] + '.<br>' + (c ? 'Measured with contamination: <strong>' + whole(b) + ' years</strong>, ' + whole(a - b) + ' too young.' : 'Now add some modern carbon and see who is hit hardest.') + (a > 50000 ? '<br>Here the method reaches its limit.' : ''), 'Without correction by tree rings. Small dots: known events.');
    });
  });

  /* Figure: shelf */
  mk('fig-np4-shelf', function (q) {
    var CL = [['tritium', 1, 100, 'ground water'], ['lead-210', 2, 150, 'mud and ice'], ['carbon-14', 300, 5e4, 'bones, wood, cloth'], ['uranium–thorium', 500, 5e5, 'caves, corals'], ['potassium–argon', 1e5, 4.5e9, 'volcanic rock'], ['uranium–lead', 1e6, 4.57e9, 'zircon'], ['rubidium–strontium', 1e7, 4.57e9, 'old rocks, meteorites']], EV = [[30, 'a vintage wine'], [120, 'mud from your great-grandparents’ time'], [2000, 'a Roman sandal'], [17000, 'cave paintings of Lascaux'], [3e5, 'early Homo sapiens'], [3.2e6, 'the skeleton “Lucy”'], [6.6e7, 'the end of the dinosaurs'], [5.4e8, 'the first animals with shells'], [4.4e9, 'the oldest crystal on Earth']];
    fig(q, 'np4-shelf', { k: 4 }, [['s', 'k', 'What is to be dated', 0, 8, 1, function (v) { return EV[v][1]; }]], function (s, out) {
      var h = canvas(s, 270, 'Ranges of clocks'), big = h.W > 560, x0 = big ? 150 : 12, W = h.W - x0 - 14, X = function (t) { return x0 + W * Math.log10(t) / 9.8; }, a = EV[s.k][0], ok = []; [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].forEach(function (e, i) { var x = X(Math.pow(10, e)); line(h.svg, x, 8, x, 238, h.c.border, 1); if (big || e % 3 === 0) txt(h.svg, x, 256, ['1 year', '10', '100', '1,000', '10,000', '100,000', '1 million', '10 m.', '100 m.', '1 billion'][e], { size: h.fs(9.5), fill: h.c.muted }); }); CL.forEach(function (c, i) { var y = 14 + i * 32, on = a >= c[1] && a <= c[2]; if (on) ok.push(c); box(h.svg, X(c[1]), y + (big ? 0 : 10), X(c[2]) - X(c[1]), big ? 20 : 12, on ? GREEN : h.c.muted, on ? 0.8 : 0.35); txt(h.svg, big ? x0 - 10 : x0, y + (big ? 14 : 7), c[0], { size: h.fs(10.5), fill: on ? h.c.ink : h.c.muted, anchor: big ? 'end' : 'start', weight: on ? 700 : 400 }); }); line(h.svg, X(a), 6, X(a), 240, RED, 2.5); say(out, 'Age about <strong>' + span(a * 3.156e7) + '</strong>.<br>Suitable: ' + ok.map(function (c) { return '<strong>' + c[0] + '</strong> (' + c[3] + ')'; }).join(', ') + '.', 'Rough ranges, in practice the material matters too. Each line is ten times the one before.');
    });
  });

  /* Figure: tilt */
  mk('fig-np4-tilt', function (q) {
    fig(q, 'np4-tilt', { t: 0, i: 702, e: 0 }, [['s', 't', 'Age', 0, 45, 1, function (v) { return (v / 10).toFixed(1) + ' billion years'; }], ['s', 'i', 'Starting value', 700, 715, 1, function (v) { return (v / 1000).toFixed(3); }], ['p', 'e', ['Undisturbed', 'Heated later']]], function (s, out) {
      var M = [[0.05, 'plagioclase'], [0.35, 'whole rock'], [0.75, 'pyroxene'], [1.1, 'feldspar'], [1.5, 'mica']], sl = Math.exp(0.01397 * s.t / 10 ) - 1, y0 = s.i / 1000, h = chart(s, 280, 'Rubidium–strontium diagram', { x0: 0, x1: 1.7, y0: 0.695, y1: 0.82, yt: [0.7, 0.74, 0.78, 0.82].map(function (v) { return [v, v.toFixed(2)]; }), xl: 'rubidium-87 per strontium-86', yl: 'strontium-87 per strontium-86' }), D = [0, 0.004, -0.012, 0.007, -0.03]; crv(h, function () { return y0; }, h.c.muted, 1.5, '4 4'); if (!s.e) crv(h, function (x) { return y0 + sl * x; }, BLUE, 2.5); M.forEach(function (m, i) { var y = y0 + sl * m[0] + (s.e && s.t ? D[i] * s.t / 30 : 0); line(h.svg, h.ax.X(m[0]), h.ax.Y(y0), h.ax.X(m[0]), h.ax.Y(y), AMBER, 1.5, '2 3'); dot(h.svg, h.ax.X(m[0]), h.ax.Y(y), 6, RED, h.c.surface); txt(h.svg, h.ax.X(m[0]) + (i ? 0 : -4), h.ax.Y(y) - (i ? 12 : 26), m[1], { size: h.fs(9.5), fill: h.c.ink2, anchor: i ? 'middle' : 'start' }); }); say(out, s.e && s.t ? 'The points do <strong>not lie on a line</strong>. Strontium has moved about later. No age can be given.' : 'Slope <strong>' + sl.toFixed(4) + '</strong>: age ' + (s.t / 10).toFixed(1) + ' billion years. Starting value, read off at the left: <strong>' + y0.toFixed(3) + '</strong>.<br>' + (s.t ? 'The starting value only shifts the line, it does not change the slope.' : 'A fresh rock: all minerals have the same value.'), 'Invented rock. Half-life of rubidium-87: 49.6 billion years.');
    });
  });

  /* Figure: pulse */
  mk('fig-np4-pulse', function (q) {
    var D = [[1940, 98], [1950, 97.5], [1955, 98], [1957, 106], [1959, 122], [1961, 122], [1962, 135], [1963, 170], [1964, 188], [1965, 178], [1967, 164], [1970, 154], [1975, 139], [1980, 127.5], [1985, 120], [1990, 115.5], [1995, 111.5], [2000, 108.8], [2005, 106.3], [2010, 104.3], [2015, 102.2], [2020, 100.2], [2025, 98.5]];
    fig(q, 'np4-pulse', { v: 130 }, [['s', 'v', 'Measured value', 97, 187, 1, '%']], function (s, out) {
      var h = chart(s, 270, 'Carbon-14 in the air', { x0: 1940, x1: 2026, y0: 90, y1: 195, xt: [1940, 1960, 1980, 2000, 2020].map(function (v) { return [v, v]; }), yt: [100, 125, 150, 175].map(function (v) { return [v, v + '%']; }), xl: 'year', yl: 'carbon-14 in the air' }), Y = [], i; for (i = 1; i < D.length; i++) { var a = D[i - 1], b = D[i]; if ((a[1] - s.v) * (b[1] - s.v) < 0 || b[1] === s.v) Y.push(a[0] + (b[0] - a[0]) * (s.v - a[1]) / (b[1] - a[1])); } pts(h, D, BLUE, 3); hline(h.svg, h.ax, h.o, s.v, AMBER); Y.forEach(function (y) { line(h.svg, h.ax.X(y), h.ax.Y(s.v), h.ax.X(y), h.o.B, RED, 1.6, '4 3'); mark(h, y, s.v, RED, 6); }); var L = Y.filter(function (y) { return y > 1954; }).map(function (y) { return Math.round(y); }); say(out, L.length ? 'Possible years: <strong>' + L.join(' or ') + '</strong>.' + (L.length > 1 ? '<br>Which of them is right must be decided by something else, such as a second sample.' : '') : 'This value fits <strong>before the bomb tests</strong> and again today.<br>Such a young wine and an old one cannot be told apart in this way.', 'Rounded values for the northern hemisphere, compared with the natural level. The fall since 1964: oceans, plants and fossil fuels.');
    });
  });

  quiz([
    ['Where does carbon-14 come from?', 'Cosmic rays make it from nitrogen', 'From the Earth’s interior', 'From coal', 'From the sea', 'High up in the atmosphere.'],
    ['When does the carbon clock start?', 'At the death of the living thing', 'At birth', 'When it is found', 'At the Big Bang', 'Then the supply ends.'],
    ['How far back does it reach?', 'About 50,000 years', '500 years', '5 million years', 'Without limit', 'Afterwards too little is left.'],
    ['With what is the clock corrected?', 'With tree rings', 'With a stopwatch', 'With gold', 'Not at all', 'Counted year by year.'],
    ['What does a little modern carbon do to a very old sample?', 'It makes it seem much too young', 'Nothing', 'It makes it seem older', 'It destroys it', 'The older the sample, the worse.'],
    ['How is volcanic rock millions of years old dated?', 'With potassium and argon', 'With carbon', 'With tree rings', 'With tritium', 'Carbon only dates what once lived.'],
    ['What does the slope of an isochron give?', 'The age', 'The temperature', 'The starting value', 'The weight', 'The line tilts with time.'],
    ['Who determined the age of the Earth in 1956?', 'Clair Patterson', 'Willard Libby', 'Lord Kelvin', 'Marie Curie', 'From lead in meteorites.'],
    ['What caused the jump in carbon-14 around 1963?', 'Nuclear tests in the air', 'A volcano', 'The Sun', 'Cars', 'The share almost doubled.'],
    ['Why is radioactive decay a good clock?', 'Neither heat nor pressure changes it noticeably', 'It is easy to hear', 'It runs faster when it is warm', 'It can be wound up', 'Independent clocks agree.']
  ]);
