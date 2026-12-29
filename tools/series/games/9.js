  var ERAS = [{ name: 'Enlightenment', color: '#2563eb' }, { name: 'Theorems', color: '#0d9488' }, { name: 'Practice', color: '#d97706' }];
  var EVENTS = [
    { year: '1299', icon: '📖', era: 0, sec: 3, title: 'Ramon Llull', text: 'The Majorcan scholar describes elections by duels, long before Condorcet.' },
    { year: '1770', icon: '🔢', era: 0, sec: 3, title: 'Points', text: 'Borda explains to the academy in Paris why the most votes can elect the wrong person.' },
    { year: '1785', icon: '🔄', era: 0, sec: 4, title: 'The circle', text: 'Condorcet finds that majorities can contradict one another.' },
    { year: '1951', icon: '🚫', era: 1, sec: 5, title: 'Arrow’s theorem', text: 'No ranking rule fulfils a few harmless wishes.' },
    { year: '1973', icon: '🎭', era: 1, sec: 6, title: 'Tactics everywhere', text: 'Gibbard proves that no rule always rewards honesty.' },
    { year: '2009', icon: '🗳️', era: 2, sec: 3, title: 'Burlington', text: 'The winner of all duels is thrown out before the last round.' }
  ];
/* figures */
  // G = [[size, order]]; candidates are numbers 0 … m − 1
  function duelV(G, a, b) { return sum(G.map(function (g) { return g[1].indexOf(a) < g[1].indexOf(b) ? g[0] : 0; })); }
  function top1(G, S) { return S.map(function (s) { return sum(G.map(function (g) { return g[1].filter(function (x) { return S.indexOf(x) >= 0; })[0] === s ? g[0] : 0; })); }); }
  function allC(m) { var a = [], i; for (i = 0; i < m; i++) a.push(i); return a; }
  function wPlu(G, m) { var t = top1(G, allC(m)); return t.indexOf(maxOf(t)); }
  function wRun(G, m) { var t = top1(G, allC(m)), a = t.indexOf(maxOf(t)), u = t.slice(); u[a] = -1; var b = u.indexOf(maxOf(u)); return duelV(G, a, b) >= duelV(G, b, a) ? a : b; }
  function wIrv(G, m) { var S = allC(m); while (S.length > 1) { var t = top1(G, S); S.splice(t.lastIndexOf(Math.min.apply(null, t)), 1); } return S[0]; }
  function borda(G, m) { return allC(m).map(function (c) { return sum(G.map(function (g) { return g[0] * (m - 1 - g[1].indexOf(c)); })); }); }
  function wBor(G, m) { var t = borda(G, m); return t.indexOf(maxOf(t)); }
  function wCon(G, m) { for (var a = 0; a < m; a++) { for (var b = 0, k = 1; b < m; b++) if (b !== a && duelV(G, a, b) <= duelV(G, b, a)) k = 0; if (k) return a; } return -1; }
  var CC = [RED, BLUE, GREEN, AMBER, PURPLE], AB = 'ABCDE';

  /* Figure: five */
  mk('fig-gs9-five', function (q) {
    var O = [[0, 3, 4, 2, 1], [1, 4, 3, 2, 0], [2, 1, 4, 3, 0], [3, 2, 4, 1, 0], [4, 1, 3, 2, 0], [4, 2, 3, 1, 0]], Z0 = [18, 12, 10, 9, 4, 2], Z = Z0.slice(), w = div('', q), ctr = div('fig-controls', q); Z.forEach(function (z, i) { sld(ctr, 'gs9-z' + i, 'Group ' + (i + 1), 0, 30, 1, z, '', function (v) { Z[i] = v; draw(); }); }); acts(ctr, ['Back to the start'], function () { Z = Z0.slice(); Z.forEach(function (v, i) { setR(ctr, 'gs9-z' + i, v); }); draw(); }); var out = readout(q);
    function draw() {
      var G = O.map(function (o, i) { return [Z[i], o]; }), n = sum(Z), c = C(), big = (w.clientWidth || q.clientWidth) >= 560, S = newSVG(w, q, big ? 230 : 400, 'Ballots and winners'), svg = S.svg, fs = S.fs, W1 = big ? S.W * 0.52 : S.W - 16, cw = W1 / 6, i, j; for (i = 0; i < 6; i++) { txt(svg, 8 + cw * (i + 0.5), 18, plural(Z[i], 'voter'), { size: fs(cw < 60 ? 8.5 : 10), fill: c.ink2, weight: 600 }); for (j = 0; j < 5; j++) { box(svg, 8 + cw * i + 3, 28 + 36 * j, cw - 6, 32, CC[O[i][j]], Z[i] ? 0.85 - 0.12 * j : 0.12); txt(svg, 8 + cw * (i + 0.5), 49 + 36 * j, AB[O[i][j]], { size: fs(13), fill: Z[i] ? '#fff' : c.muted, weight: 700 }); } } txt(svg, 8 + W1 / 2, 222, 'first choice at the top, last at the bottom', { size: fs(9.5), fill: c.muted });
      var W = [['Most first places', wPlu(G, 5)], ['Run-off of two', wRun(G, 5)], ['Instant run-off', wIrv(G, 5)], ['Points (Borda)', wBor(G, 5)], ['One against one', wCon(G, 5)]], x0 = big ? W1 + 40 : 14, y0 = big ? 22 : 240, W2 = S.W - x0 - 14; W.forEach(function (z, i) { var y = y0 + (big ? 37 : 31) * i, h = big ? 31 : 27; box(svg, x0, y, W2, h, c.muted, 0.08, c.border); txt(svg, x0 + 12, y + h / 2 + 4, z[0], { size: fs(11.5), fill: c.ink, anchor: 'start' }); if (n) { if (z[1] >= 0) box(svg, x0 + W2 - 46, y + 2, 42, h - 4, CC[z[1]], 0.9); txt(svg, x0 + W2 - 25, y + h / 2 + 5, z[1] < 0 ? 'none' : AB[z[1]], { size: fs(z[1] < 0 ? 10 : 13), fill: z[1] < 0 ? c.ink2 : '#fff', weight: 700 }); } });
      var D = {}, k = 0; W.forEach(function (z) { if (z[1] >= 0 && !D[z[1]]) { D[z[1]] = 1; k++; } }); var p = W[0][1], l = sum(G.map(function (g) { return g[1][4] === p ? g[0] : 0; })); out.innerHTML = n ? '<strong>' + plural(k, 'different winner') + '</strong> from the same ' + n + ' ballots.<br>' + AB[p] + ' has most first places, but ' + l + ' of ' + n + ' put ' + AB[p] + ' last.' + (W[4][1] < 0 ? ' Nobody wins all duels.' : ' ' + AB[W[4][1]] + ' would beat each of the others alone.') + NOTE + 'A well-known textbook example with 55 voters. Points: 4, 3, 2, 1, 0. In the case of a tie the figure prefers the letter that comes first.</span>' : 'Nobody has voted.';
    }
    live(draw);
  });

  /* Figure: circle */
  mk('fig-gs9-circle', function (q) {
    var O = [[0, 1, 2], [1, 2, 0], [2, 0, 1], [0, 2, 1], [1, 0, 2], [2, 1, 0]], N = ['Comedy', 'Thriller', 'Drama'], Z = [4, 3, 4, 1, 1, 0], sd = 1, w = div('', q), ctr = div('fig-controls', q); Z.forEach(function (z, i) { sld(ctr, 'gs9-c' + i, O[i].map(function (k) { return N[k][0]; }).join(' › '), 0, 12, 1, z, '', function (v) { Z[i] = v; draw(); }); }); acts(ctr, ['Shuffle'], function () { var r = warm(sd++ * 31); Z = Z.map(function () { return Math.floor(9 * r()); }); Z.forEach(function (v, i) { setR(ctr, 'gs9-c' + i, v); }); draw(); }); var out = readout(q), pr = null;
    function share() { if (pr === null) { var r = warm(8), n = 0, t, i; for (t = 0; t < 4000; t++) { var G = O.map(function (o) { return [0, o]; }); for (i = 0; i < 101; i++) G[Math.floor(6 * r())][0]++; if (wCon(G, 3) < 0) n++; } pr = n / 4000; } return pr; }
    function draw() {
      var G = O.map(function (o, i) { return [Z[i], o]; }), n = sum(Z), c = C(), S = newSVG(w, q, 270, 'Duels between three films'), svg = S.svg, fs = S.fs, cx = S.W / 2, P = [[cx, 42], [cx + 120, 222], [cx - 120, 222]], E = [[0, 1], [1, 2], [2, 0]], win = 0, tie = 0; E.forEach(function (e) { var a = duelV(G, e[0], e[1]), b = duelV(G, e[1], e[0]), f = a >= b ? e[0] : e[1], t = a >= b ? e[1] : e[0], dx = P[t][0] - P[f][0], dy = P[t][1] - P[f][1], L = Math.hypot(dx, dy), u = [dx / L, dy / L], cir; if (a === b) { tie = 1; line(svg, P[f][0] + 38 * u[0], P[f][1] + 38 * u[1], P[t][0] - 40 * u[0], P[t][1] - 40 * u[1], c.muted, 2, '5 4'); } else { arrow(svg, P[f][0] + 38 * u[0], P[f][1] + 38 * u[1], P[t][0] - 42 * u[0], P[t][1] - 42 * u[1], CC[f], 3.5, 15); win += a > b ? 1 : -1; } var mx = (P[f][0] + P[t][0]) / 2, my = (P[f][1] + P[t][1]) / 2, ox = (mx - cx) * 0.55, oy = my > 200 ? 24 : 0; txt(svg, mx + ox, my + oy, Math.max(a, b) + ' : ' + Math.min(a, b), { size: fs(12), fill: c.ink, weight: 700 }); }); N.forEach(function (m, i) { dot(svg, P[i][0], P[i][1], 33, CC[i], c.surface); txt(svg, P[i][0], P[i][1] + 4, m, { size: fs(11), fill: '#fff', weight: 700 }); });
      var k = wCon(G, 3); out.innerHTML = (Math.abs(win) === 3 && !tie ? '<strong>A circle!</strong> Whatever is chosen, a majority would prefer something else.' : k >= 0 ? '<strong>' + N[k] + '</strong> beats both others.' : 'There is a tie: nobody beats both others.') + ' ' + plural(n, 'voter') + '.<br>If all orders were equally likely, it would happen in about ' + pct(share(), 0) + ' of votes with 101 people.' + NOTE + 'Arrows point from the winner to the loser. C › T › D means: comedy before thriller before drama.</span>';
    }
    live(draw);
  });

  /* Figure: spoil */
  mk('fig-gs9-spoil', function (q) {
    var X = [40, 62, 28], on = [1], sp = 0, w = div('', q), ctr = div('fig-controls', q); ['A stands at', 'B stands at', 'C stands at'].forEach(function (n, i) { sld(ctr, 'gs9-s' + i, n, 0, 100, 1, X[i], '', function (v) { X[i] = v; draw(); }); }); toggles(ctr, ['C takes part'], on, function () { draw(); }); var out = readout(q); function dens(x) { return Math.exp(-Math.pow((x - 48) / 22, 2) / 2); }
    function shares(S) { var v = S.map(function () { return 0; }), t = 0, x; for (x = 0.25; x < 100; x += 0.5) { var d = S.map(function (s) { return Math.abs(X[s] - x); }), m = Math.min.apply(null, d), f = dens(x), k = d.filter(function (z) { return z < m + 1e-9; }).length; d.forEach(function (z, i) { if (z < m + 1e-9) v[i] += f / k; }); t += f; } return v.map(function (z) { return z / t; }); }
    function draw() {
      var S0 = on[0] ? [0, 1, 2] : [0, 1], v = shares(S0), k = S0[v.indexOf(maxOf(v))], v2 = shares([0, 1]), k2 = v2[0] >= v2[1] ? 0 : 1, c = C(), S = newSVG(w, q, 240, 'Voters on a line and three candidates'), svg = S.svg, fs = S.fs, W0 = Math.min(S.W - 24, 720), x0 = (S.W - W0) / 2, XX = function (x) { return x0 + W0 * x / 100; }, x, st = W0 / 100; for (x = 0; x < 100; x++) { var d = S0.map(function (s) { return Math.abs(X[s] - x - 0.5); }), j = S0[d.indexOf(Math.min.apply(null, d))], h = 105 * dens(x + 0.5); box(svg, XX(x), 130 - h, st + 0.4, h, CC[j], 0.35); } line(svg, x0, 130, x0 + W0, 130, c.ink2, 1.5); txt(svg, x0, 178, 'left', { size: fs(10.5), fill: c.muted, anchor: 'start' }); txt(svg, x0 + W0, 178, 'right', { size: fs(10.5), fill: c.muted, anchor: 'end' }); S0.forEach(function (s, i) { dot(svg, XX(X[s]), 130, 13, CC[s], c.surface); txt(svg, XX(X[s]), 135, AB[s], { size: fs(12), fill: '#fff', weight: 700 }); txt(svg, XX(X[s]), 158, pct(v[i], 0), { size: fs(11), fill: CC[s], weight: 700 }); }); var a = x0; S0.map(function (s, i) { return [X[s], s, v[i]]; }).sort(function (p, q) { return p[0] - q[0]; }).forEach(function (z) { box(svg, a, 196, W0 * z[2], 24, CC[z[1]], 0.8); if (z[2] > 0.06) txt(svg, a + W0 * z[2] / 2, 213, AB[z[1]] + (z[1] === k ? ' wins' : ''), { size: fs(11), fill: '#fff', weight: 700 }); a += W0 * z[2]; });
      out.innerHTML = 'Most votes: <strong>' + AB[k] + '</strong> with ' + pct(maxOf(v), 0) + '. Without C, ' + AB[k2] + ' would win with ' + pct(maxOf(v2), 0) + '.<br>' + (!on[0] ? 'Now let C join in.' : k === 2 ? 'C wins outright.' : k !== k2 ? '<strong>C is a spoiler:</strong> C cannot win but decides who does.' : 'C changes nothing here.') + (on[0] ? ' In an instant run-off ' + irv(S0, v) + ' would win.' : '') + NOTE + 'Everyone votes for the candidate nearest to them. The hill shows how many voters stand where.</span>';
    }
    function irv(S0, v) { var o = S0.slice(); o.splice(v.indexOf(Math.min.apply(null, v)), 1); var u = shares(o); return AB[u[0] >= u[1] ? o[0] : o[1]]; }
    live(draw);
  });

  /* Figure: tactic */
  mk('fig-gs9-tactic', function (q) {
    var ru = 0, k = 0, P = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['Most first places', 'Points', 'Instant run-off'], function (i) { ru = i; k = SC[i][2]; set(i); s2(k); draw(); }), s2 = buttons(ctr, P.map(function (p) { return p.map(function (x) { return AB[x]; }).join(' '); }), function (i) { k = i; s2(i); draw(); });
    // each scene: other voters, your group (size, true order), index of the true order
    var SC = [[[[40, [0, 1, 2]], [35, [1, 2, 0]]], [25, 5], 5], [[[45, [1, 0, 2]], [15, [2, 1, 0]]], [40, 0], 0], [[[40, [2, 1, 0]], [28, [1, 2, 0]]], [32, 0], 0]], WN = [wPlu, wBor, wIrv]; set(0); k = 5; s2(5); var out = readout(q);
    function draw() {
      var s = SC[ru], tr = P[s[1][1]], G = s[0].concat([[s[1][0], P[k]]]), H = s[0].concat([[s[1][0], tr]]), a = WN[ru](G, 3), h = WN[ru](H, 3), pts = ru === 1 ? borda(G, 3) : top1(G, [0, 1, 2]), c = C(), S = newSVG(w, q, 230, 'Ballots of three groups and the result'), svg = S.svg, fs = S.fs, W0 = Math.min(S.W - 16, 640), x0 = (S.W - W0) / 2, W1 = W0 * 0.46, cw = W1 / 3, i, j; G.forEach(function (g, i) { var u = i === 2; txt(svg, x0 + cw * (i + 0.5), 18, u ? 'You: ' + g[0] : g[0] + '', { size: fs(11), fill: u ? BLUE : c.ink2, weight: 700 }); for (j = 0; j < 3; j++) { box(svg, x0 + cw * i + 4, 28 + 44 * j, cw - 8, 38, CC[g[1][j]], 0.85 - 0.2 * j, u ? c.ink : null); txt(svg, x0 + cw * (i + 0.5), 53 + 44 * j, AB[g[1][j]], { size: fs(14), fill: '#fff', weight: 700 }); } }); txt(svg, x0 + W1 / 2, 180, 'your true order: ' + tr.map(function (x) { return AB[x]; }).join(' › '), { size: fs(11), fill: c.ink, weight: 600 });
      var X = x0 + W1 + 44, W2 = W0 - W1 - 90, m = maxOf(pts); pts.forEach(function (v, i) { var y = 34 + 44 * i; txt(svg, X - 10, y + 20, AB[i], { size: fs(13), fill: CC[i], weight: 700, anchor: 'end' }); box(svg, X, y, W2 * v / m, 28, CC[i], i === a ? 0.9 : 0.4); txt(svg, X + W2 * v / m + 5, y + 19, v, { size: fs(11), fill: c.ink, anchor: 'start', weight: i === a ? 700 : 400 }); }); txt(svg, X + W2 / 2, 180, ru === 1 ? 'points' : ru ? 'first places, round 1' : 'first places', { size: fs(10), fill: c.muted }); txt(svg, S.W / 2, 214, AB[a] + ' wins', { size: fs(15), fill: CC[a], weight: 700 });
      var pa = tr.indexOf(a), ph = tr.indexOf(h); out.innerHTML = 'Honestly voted, <strong>' + AB[h] + '</strong> would win, your ' + ['first', 'second', 'last'][ph] + ' choice. Now <strong>' + AB[a] + '</strong> wins, your ' + ['first', 'second', 'last'][pa] + ' choice.<br>' + (k === s[1][1] ? 'You are voting honestly. Try another order.' : pa < ph ? '<strong>The lie has paid off.</strong>' : pa > ph ? 'That backfired.' : 'The lie changes nothing.') + NOTE + 'Your whole group votes the same way, and the others vote honestly. If they noticed, they could reply in kind.</span>';
    }
    live(draw);
  });

  quiz([
    ['When can the voting rule change the winner?', 'With three or more candidates', 'With two candidates', 'Never', 'Only in small groups', 'With two all reasonable rules agree.'],
    ['What is a Condorcet winner?', 'Someone who beats each of the others one against one', 'Whoever has most first places', 'Whoever has most points', 'Whoever wins the run-off', 'There may be none.'],
    ['What is the Borda count?', 'Points for each place on the ballot', 'A run-off', 'A duel', 'A lottery', 'It rewards those who are well placed with many.'],
    ['What happened in Burlington in 2009?', 'The winner of all duels was thrown out early', 'Nobody voted', 'There was a tie', 'The points were miscounted', 'Too few had put that candidate first.'],
    ['What is Condorcet’s paradox?', 'Majorities can go round in a circle', 'Nobody votes', 'The last wins', 'Two votes cancel out', 'A beats B, B beats C and C beats A.'],
    ['Who can then decide the result?', 'Whoever sets the order of the votes', 'The oldest', 'The first voter', 'Nobody', 'With votes in pairs the agenda is power.'],
    ['What does Arrow’s theorem say?', 'No ranking rule meets all of a few reasonable wishes', 'Democracy is impossible', 'Points are best', 'A dictator is needed', 'One must choose a flaw.'],
    ['What is a spoiler?', 'A candidate without a chance who changes who wins', 'Whoever comes second', 'A voter who stays at home', 'An invalid ballot', 'By taking votes from somebody similar.'],
    ['What did Gibbard prove?', 'Every rule with three possible winners sometimes rewards tactics, except a dictatorship', 'Tactics never pay', 'Points prevent tactics', 'Honest voters always lose', 'Satterthwaite found the same independently.'],
    ['What is the best conclusion?', 'Choose the rule beforehand and know its flaws', 'Do not vote', 'Change the rule after each election', 'Draw lots always', 'Not all systems are equally bad.']
  ]);
