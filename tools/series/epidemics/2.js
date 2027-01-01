  var ERAS = [{ name: 'First sums', color: '#64748b' }, { name: 'The theory', color: '#2563eb' }, { name: 'Put to the test', color: '#d97706' }];
  var EVENTS = [
    { year: '1760', icon: '🧮', era: 0, sec: 1, title: 'Bernoulli', text: 'The first calculation of whether inoculation against smallpox pays.' },
    { year: '1911', icon: '🦟', era: 0, sec: 1, title: 'Ross', text: 'Ronald Ross works out how many mosquitoes malaria needs.' },
    { year: '1918', icon: '🏙️', era: 0, sec: 6, title: 'Two cities', text: 'St Louis closes early, Philadelphia late.' },
    { year: '1927', icon: '📈', era: 1, sec: 5, title: 'SIR', text: 'Kermack and McKendrick explain why epidemics break by themselves.' },
    { year: '1979', icon: '📚', era: 1, sec: 5, title: 'Back in fashion', text: 'Roy Anderson and Robert May make modelling a tool for health authorities.' },
    { year: '2003', icon: '✈️', era: 2, sec: 3, title: 'SARS', text: 'An R of 3 is pushed below 1 within months by isolation.' },
    { year: '2020', icon: '🌍', era: 2, sec: 6, title: 'R on the evening news', text: 'Half of humanity is asked to stay at home.' }
  ];
/* figures */
  function sirRun(R0, imm, seed, D, days, f) { var S = 1 - imm - seed, I = seed, C0 = 0, P = [], t, dt = 0.1, k = 0; for (t = 0; t <= days; t += dt) { if (k++ % 10 === 0) P.push([t, S, I, C0]); var b = R0 * (f ? f(t) : 1) / D, n = b * S * I * dt, r = I / D * dt; S -= n; I += n - r; C0 += n; } return P; }
  /* Figure: tree */
  mk('fig-ei2-tree', function (q) {
    fig(q, 'ei2-tree', { R: 20, sd: 3, m: 0 }, [['s', 'R', 'R', 2, 35, 1, function (v) { return (v / 10).toFixed(1); }], ['p', 'm', ['By chance', 'Exact average']], ['a', ['New chain'], function (s) { s.sd++; }]], function (s, out) {
      var R = s.R / 10, r = warm(s.sd * 17 + 1), G1 = [[0]], tot = 1, g, i, k, big = 0, N = [1]; for (g = 1; g <= 7; g++) { var n = []; G1[g - 1].forEach(function (_, i) { var c = 0; if (s.m) { c = Math.floor((i + 1) * R) - Math.floor(i * R); } else { var L = Math.exp(-R), p = 1; do { c++; p *= r(); } while (p > L); c--; } for (k = 0; k < c; k++) if (n.length < 400) n.push(i); }); if (!n.length) break; G1.push(n); tot += n.length; N.push(n.length); } var h = canvas(s, 300, 'Tree of infections'), W = h.W - 24, X = function (g, i, n) { return 12 + W * (i + 0.5) / n; }, Y = function (g) { return 20 + g * 37; }; for (g = G1.length - 1; g > 0; g--) G1[g].forEach(function (p, i) { line(h.svg, X(g, i, G1[g].length), Y(g), X(g - 1, p, G1[g - 1].length), Y(g - 1), h.c.muted, G1[g].length > 120 ? 0.35 : 0.9); }); G1.forEach(function (a, g) { a.forEach(function (_, i) { dot(h.svg, X(g, i, a.length), Y(g), Math.max(1.3, Math.min(8, W / a.length * 0.36)), g ? RED : AMBER); }); }); var end = G1.length - 1; say(out, (end < 7 ? '<strong>The chain breaks off</strong> after ' + plural(end, 'generation') + '. ' : '') + 'Infected in all: <strong>' + tot + '</strong>. In the last generation ' + N[N.length - 1] + ', expected on average ' + (Math.pow(R, end)).toFixed(0) + '.<br>' + (s.m ? 'So regular it is only on paper.' : R > 1 && end < 7 ? 'And that although R is above 1. At the start chance has the greatest say.' : R <= 1 ? 'Below 1 it ends sooner or later, without exception.' : 'Press “New chain” a few times and watch how different they are.'), 'Seven generations at most are shown. Number of infected people per case drawn from a Poisson distribution.');
    });
  });

  /* Figure: speed */
  mk('fig-ei2-speed', function (q) {
    var DI = [['influenza', 1.4, 3], ['coronavirus 2020', 3, 5.5], ['smallpox', 5, 16], ['measles', 15, 12], ['Ebola', 1.8, 15], ['HIV', 4, 1200]], CO = [BLUE, RED, GREEN, AMBER, PURPLE, TEAL];
    fig(q, 'ei2-speed', { k: 1, d: 60 }, [['p', 'k', DI.map(function (d) { return d[0]; })], ['s', 'd', 'Days', 5, 120, 1, '']], function (s, out) {
      var h = chart(s, 290, 'Growth of different diseases', { x0: 0, x1: 120, y0: 0, y1: 6, yt: [[0, '1'], [2, '100'], [4, '10,000'], [6, '1 million']], xl: 'days since the first case', yl: 'new cases' }), d = DI[s.k], f = function (d, t) { return t / d[2] * Math.log10(d[1]); }; DI.forEach(function (x, i) { if (i !== s.k) crv(h, function (t) { return f(x, t) > 6.1 ? NaN : f(x, t); }, CO[i], 1.5, '4 3'); }); crv(h, function (t) { return f(d, t) > 6.1 ? NaN : f(d, t); }, CO[s.k], 3.6, null, 600); mark(h, s.d, Math.min(6, f(d, s.d)), CO[s.k]); var T = d[2] * Math.LN2 / Math.log(d[1]), n = Math.pow(10, f(d, s.d)); say(out, d[0][0].toUpperCase() + d[0].slice(1) + ': R about <strong>' + d[1] + '</strong>, from one infection to the next <strong>' + (d[2] > 300 ? 'several years' : d[2] + ' days') + '</strong>.<br>Doubles every ' + (T > 300 ? 'year or two' : T.toFixed(1) + ' days') + '. After ' + s.d + ' days one case would become ' + (n > 1e6 ? 'more than a million' : whole(n)) + ' new ones per generation.', 'If nobody did anything and everybody were susceptible. Rounded values, in reality they differ from place to place.');
    });
  });

  /* Figure: wave */
  mk('fig-ei2-wave', function (q) {
    fig(q, 'ei2-wave', { R: 25, m: 0 }, [['s', 'R', 'R₀', 8, 80, 1, function (v) { return (v / 10).toFixed(1); }], ['s', 'm', 'Immune at the start', 0, 95, 5, '%']], function (s, out) {
      var R = s.R / 10, m = s.m / 100, P = sirRun(R, m, 1e-4, 7, 220), h = chart(s, 290, 'Course of an epidemic', { x0: 0, x1: 220, y0: 0, y1: 1, yt: [0, 0.25, 0.5, 0.75, 1].map(function (v) { return [v, 100 * v + '%']; }), xl: 'days' }), mx = 0, tm = 0; P.forEach(function (p) { if (p[2] > mx) { mx = p[2]; tm = p[0]; } }); var thr = 1 - 1 / R; pts(h, P.map(function (p) { return [p[0], p[1]]; }), BLUE, 2.6); pts(h, P.map(function (p) { return [p[0], p[2]]; }), RED, 3.2); pts(h, P.map(function (p) { return [p[0], 1 - p[1] - p[2]]; }), GREEN, 2.6); if (R > 1) { hline(h.svg, h.ax, h.o, thr, AMBER); txt(h.svg, h.o.R - 6, h.ax.Y(thr) - 6, '1 − 1/R₀', { size: h.fs(10.5), fill: AMBER, anchor: 'end', weight: 700 }); } key(h, [[BLUE, 'susceptible'], [RED, 'infected'], [GREEN, 'recovered or immune']], (h.o.R - h.o.L) * (h.W > 500 ? 0.62 : 0.42), (h.o.B - h.o.T) * 0.44); var C1 = P[P.length - 1][3], eff = R * (1 - m); say(out, eff <= 1 ? '<strong>No epidemic.</strong> Enough people are immune already: each infects fewer than one.' : 'Peak on day <strong>' + Math.round(tm) + '</strong>, when ' + (100 * mx).toFixed(0) + '% are infected at the same time. In the end <strong>' + Math.round(100 * C1) + '%</strong> have had it' + (C1 + m > thr + 0.02 ? ', more than the ' + Math.round(100 * Math.max(0, thr - m)) + '% at which the wave turns.' : '.') + '<br>' + Math.round(100 * (1 - m - C1)) + '% got off.', 'Everybody meets everybody equally often, infectious for 7 days on average, lasting immunity.');
    });
  });

  /* Figure: flat */
  mk('fig-ei2-flat', function (q) {
    fig(q, 'ei2-flat', { c: 40, a: 30, l: 60 }, [['s', 'c', 'Fewer contacts', 0, 80, 5, '%'], ['s', 'a', 'Start on day', 10, 100, 5, ''], ['s', 'l', 'Duration', 0, 200, 10, 'days']], function (s, out) {
      var f = function (t) { return t >= s.a && t < s.a + s.l ? 1 - s.c / 100 : 1; }, A = sirRun(2.5, 0, 1e-4, 7, 300), B = sirRun(2.5, 0, 1e-4, 7, 300, f), hs = function (P) { return P.map(function (p) { return [p[0], p[2] * 20]; }); }, a = hs(A), b = hs(B), cap = 1.2, mx = maxOf(b.map(function (p) { return p[1]; })), over = 0; b.forEach(function (p) { if (p[1] > cap) over++; }); var h = chart(s, 290, 'Patients and hospital beds', { x0: 0, x1: 300, y0: 0, y1: 5, yt: [0, 1, 2, 3, 4, 5].map(function (v) { return [v, v]; }), xl: 'days', yl: 'patients per 1,000' }); if (s.l) box(h.g, h.ax.X(s.a), h.o.T, h.ax.X(Math.min(300, s.a + s.l)) - h.ax.X(s.a), h.o.B - h.o.T, BLUE, 0.1); var Q = b.map(function (p) { return [h.ax.X(p[0]), h.ax.Y(Math.min(5, p[1]))]; }); shape(h.g, [[h.ax.X(0), h.ax.Y(0)]].concat(Q).concat([[h.ax.X(300), h.ax.Y(0)]]), { fill: RED, 'fill-opacity': 0.15 }); pts(h, a, h.c.muted, 1.8, '5 4'); pts(h, b, RED, 3); hline(h.svg, h.ax, h.o, cap, GREEN); txt(h.svg, h.o.R - 6, h.ax.Y(cap) - 6, 'beds', { size: h.fs(11), fill: GREEN, anchor: 'end', weight: 700 }); var pk = b.filter(function (p, i) { return i > 1 && i < b.length - 1 && p[1] > 0.3 && p[1] > b[i - 1][1] && p[1] >= b[i + 1][1]; }).length; say(out, 'Peak: <strong>' + mx.toFixed(1) + '</strong> patients per 1,000 people, beds for 1.2. ' + (over ? 'Too few beds on <strong>' + over + ' days</strong>.' : '<strong>There is always a free bed.</strong>') + '<br>In the end ' + Math.round(100 * B[B.length - 1][3]) + '% have been infected, without measures ' + Math.round(100 * A[A.length - 1][3]) + '%.' + (pk > 1 ? ' There are two waves: the measures ended while many were still susceptible.' : ''), 'R₀ = 2.5, 2% of the infected need a bed. Invented town.');
    });
  });

  quiz([
    ['What does R say?', 'How many people one person infects on average', 'How deadly a disease is', 'How many are ill', 'How long it lasts', 'Above 1 it grows, below 1 it dies out.'],
    ['What are the three ingredients of R?', 'Contacts, chance of passing on, duration of being infectious', 'Age, sex, place', 'Price, time, distance', 'Fever, cough, rash', 'Each is a place to act.'],
    ['Which disease has one of the highest values?', 'Measles', 'Influenza', 'Ebola', 'Tetanus', '12 to 18.'],
    ['Why do many outbreaks break off by themselves at the beginning?', 'With few cases chance decides', 'The germ gets tired', 'R is always below 1', 'People are immune', 'One infects five, another nobody.'],
    ['What does one need besides R to know the speed?', 'The time from one infection to the next', 'The weather', 'The death rate', 'The name', 'Influenza about 3 days, HIV years.'],
    ['When does a wave turn?', 'When a share of 1 − 1/R₀ is immune', 'When all have been infected', 'After 30 days', 'In summer', 'At R₀ = 3 that is two thirds.'],
    ['What happens after the turning point?', 'Many more are still infected', 'It stops at once', 'It starts again', 'Nothing', 'The wave overshoots.'],
    ['What does S mean in the SIR model?', 'Susceptible', 'Sick', 'Safe', 'Strong', 'Then infected and recovered.'],
    ['What does flattening the curve do?', 'The peak becomes lower and later', 'The disease disappears', 'More fall ill', 'Nothing', 'So that the beds suffice.'],
    ['What did the comparison of St Louis and Philadelphia show?', 'Acting early lowers the peak', 'Closing schools is useless', 'Parades are healthy', 'Climate decides', 'In the influenza pandemic of 1918.']
  ]);
