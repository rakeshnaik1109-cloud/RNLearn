  var ERAS = [{ name: 'In the field', color: '#2563eb' }, { name: 'In the computer', color: '#d97706' }, { name: 'In evolution', color: '#16a34a' }];
  var EVENTS = [
    { year: '1915', icon: '🪖', era: 0, sec: 1, title: 'Live and let live', text: 'In quiet sections of the front, enemies spare one another.' },
    { year: '1980', icon: '🏆', era: 1, sec: 4, title: 'The first tournament', text: 'Fourteen programs compete. Tit for tat wins.' },
    { year: '1980', icon: '🥇', era: 1, sec: 4, title: 'And once more', text: 'Sixty-two entries, and tit for tat wins again.' },
    { year: '1981', icon: '🐟', era: 2, sec: 7, title: 'With a biologist', text: 'Axelrod and Hamilton publish The Evolution of Cooperation.' },
    { year: '1993', icon: '🔁', era: 2, sec: 6, title: 'Win-stay, lose-shift', text: 'Nowak and Sigmund find a rule that copes well with mistakes.' },
    { year: '2012', icon: '🧮', era: 1, sec: 4, title: 'A surprise', text: 'Press and Dyson discover strategies that can force the other’s hand.' }
  ];
/* figures */
  // strategies: (my moves, the other’s moves, random) → 1 cooperate, 0 defect
  var ST = [
    ['Tit for tat', function (m, o) { return o.length ? o[o.length - 1] : 1; }],
    ['Always defects', function () { return 0; }],
    ['Always cooperates', function () { return 1; }],
    ['Grudger', function (m, o) { return o.indexOf(0) < 0 ? 1 : 0; }],
    ['Win-stay, lose-shift', function (m, o) { var n = m.length; return !n ? 1 : o[n - 1] ? m[n - 1] : 1 - m[n - 1]; }],
    ['Generous', function (m, o, r) { var n = o.length; return !n || o[n - 1] ? 1 : r() < 1 / 3 ? 1 : 0; }],
    ['Two for one', function (m, o) { var n = o.length; return n > 1 && !o[n - 1] && !o[n - 2] ? 0 : 1; }],
    ['Tester', function (m, o) { var n = m.length; if (n < 3) return [0, 1, 1][n]; return o[1] === 0 ? o[n - 1] : n % 2; }],
    ['Coin', function (m, o, r) { return r() < 0.5 ? 1 : 0; }]
  ];
  function duel(a, b, n, e, r) { var A = [], B = [], x = 0, y = 0, i; for (i = 0; i < n; i++) { var u = a(A, B, r), v = b(B, A, r); if (r() < e) u = 1 - u; if (r() < e) v = 1 - v; A.push(u); B.push(v); x += u ? v ? 3 : 0 : v ? 5 : 1; y += v ? u ? 3 : 0 : u ? 5 : 1; } return [x, y, A, B]; }

  /* Figure: match */
  mk('fig-gs5-match', function (q) {
    var a = 0, b = 0, e = 3, sd = 1, w = div('', q), ctr = div('fig-controls', q), N = ST.map(function (s) { return s[0]; }); sld(ctr, 'gs5-a', 'Blue', 0, 8, 1, a, '', function (v) { a = v; draw(); }); sld(ctr, 'gs5-b', 'Red', 0, 8, 1, b, '', function (v) { b = v; draw(); }); sld(ctr, 'gs5-e', 'Misunderstandings', 0, 20, 1, e, '%', function (v) { e = v; draw(); }); acts(ctr, ['Play again'], function () { sd++; draw(); }); var out = readout(q);
    function draw() {
      setVal(ctr, 'gs5-a', N[a]); setVal(ctr, 'gs5-b', N[b]); var c = C(), S = newSVG(w, q, 230, 'Moves of two strategies'), svg = S.svg, fs = S.fs, R = duel(ST[a][1], ST[b][1], 50, e / 100, warm(sd * 100 + a * 9 + b)), d = Math.min(16, (S.W - 24) / 50), x0 = (S.W - 50 * d) / 2, i, x = 0, y = 0, P = [[0, 0]], Q = [[0, 0]]; [[R[2], BLUE, 24], [R[3], RED, 46]].forEach(function (z) { z[0].forEach(function (v, i) { box(svg, x0 + d * i + 0.5, z[2], d - 1, 18, v ? z[1] : c.surface, v ? 0.75 : 1, z[1]); }); }); txt(svg, x0, 16, 'filled: cooperates, empty: defects', { size: fs(10), fill: c.muted, anchor: 'start' }); for (i = 0; i < 50; i++) { var u = R[2][i], v = R[3][i]; x += u ? v ? 3 : 0 : v ? 5 : 1; y += v ? u ? 3 : 0 : u ? 5 : 1; P.push([i + 1, x]); Q.push([i + 1, y]); } var o = { L: x0 + 34, R: x0 + 50 * d, T: 82, B: 190, x0: 0, x1: 50, y0: 0, y1: Math.max(160, x, y) * 1.05, xl: 'round', yl: 'points' }, ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 50, 5), yt: niceTicks(0, Math.max(160, x, y), 3) })); line(svg, ax.X(0), ax.Y(0), ax.X(50), ax.Y(150), GREEN, 1.4, '4 3'); poly(svg, P, ax.X, ax.Y, { stroke: BLUE, 'stroke-width': 2.6 }); poly(svg, Q, ax.X, ax.Y, { stroke: RED, 'stroke-width': 2.6 });
      var t = x + y; out.innerHTML = '<strong>' + N[a] + ' ' + x + ', ' + N[b].toLowerCase() + ' ' + y + '</strong> points. Together ' + t + ' of 300.<br>' + (t > 285 ? 'Both cooperate almost always.' : t < 130 ? 'Both are stuck in mutual punishment.' : Math.abs(x - y) > 40 ? 'One lives at the expense of the other.' : 'A mixture of trust and revenge.') + (e && a === 0 && b === 0 ? ' One mistake is enough for a long feud.' : '') + NOTE + 'Fifty rounds. Points: 3 each for cooperation, 1 each for defecting, 5 and 0 if only one defects. Green: what lasting cooperation would bring.</span>';
    }
    live(draw);
  });

  /* Figure: tour */
  mk('fig-gs5-tour', function (q) {
    var on = [1, 1, 0, 1, 0], e = 2, sd = 1, w = div('', q), ctr = div('fig-controls', q), lab = div('', ctr); lab.style.cssText = 'font-size:0.9rem;font-weight:600;'; lab.textContent = 'You cooperate (dark):'; toggles(ctr, ['in the first round', 'after both cooperated', 'after being cheated', 'after cheating', 'after both cheated'], on, function () { draw(); }); sld(ctr, 'gs5-te', 'Misunderstandings', 0, 20, 1, e, '%', function (v) { e = v; draw(); }); acts(ctr, ['Play again'], function () { sd++; draw(); }); var out = readout(q);
    function me(m, o) { var n = m.length; return !n ? on[0] : m[n - 1] ? o[n - 1] ? on[1] : on[2] : o[n - 1] ? on[3] : on[4]; }
    function draw() {
      var E = ST.map(function (s) { return [s[0], s[1], 0]; }).concat([['You', me, 0]]), n = E.length, r = warm(sd), i, j, k; for (i = 0; i < n; i++) for (j = i; j < n; j++) for (k = 0; k < 3; k++) { var D = duel(E[i][1], E[j][1], 200, e / 100, r); if (i === j) E[i][2] += (D[0] + D[1]) / 2; else { E[i][2] += D[0]; E[j][2] += D[1]; } } E.forEach(function (z) { z[2] /= 3 * n * 200; }); E.sort(function (a, b) { return b[2] - a[2]; }); var c = C(), S = newSVG(w, q, 30 + 24 * n, 'Results of the tournament'), svg = S.svg, fs = S.fs, W0 = Math.min(S.W - 16, 700), x0 = (S.W - W0) / 2 + 142, sc = (W0 - 150) / 3.1; E.forEach(function (z, i) { var y = 8 + 24 * i, u = z[0] === 'You'; txt(svg, x0 - 8, y + 15, z[0], { size: fs(11), fill: u ? RED : c.ink, weight: u ? 700 : 400, anchor: 'end' }); box(svg, x0, y + 3, sc * z[2], 17, u ? RED : BLUE, u ? 0.85 : 0.5); txt(svg, x0 + sc * z[2] - 5, y + 16, z[2].toFixed(2), { size: fs(10.5), fill: u ? '#fff' : c.ink, anchor: 'end' }); });
      line(svg, x0 + sc * 3, 6, x0 + sc * 3, 8 + 24 * n, GREEN, 1.4, '4 3'); var p = E.findIndex(function (z) { return z[0] === 'You'; }) + 1, key = on.join(''), nm = key === '11010' ? 'You are playing tit for tat.' : key.slice(1) === '1111' ? 'You always cooperate. The cheats like you.' : key.slice(1) === '0000' ? 'You always defect after the first round.' : key.slice(1) === '1001' ? 'You are playing win-stay, lose-shift.' : key.slice(1) === '1000' ? 'You are a grudger.' : on[0] && on[1] ? 'You are nice: never the first to cheat.' : 'You are not nice: sometimes you cheat first.'; out.innerHTML = 'You come <strong>' + p + (p === 1 ? 'st' : p === 2 ? 'nd' : p === 3 ? 'rd' : 'th') + '</strong> of ' + n + '. ' + nm + '<br>First is ' + (E[0][0] === 'You' ? '<strong>you</strong>. Congratulations!' : '“' + E[0][0].toLowerCase() + '” with ' + E[0][2].toFixed(2) + ' points per round.') + NOTE + 'Everyone against everyone, also against themselves, three times 200 rounds. Dashed: 3 points for lasting cooperation. The tester cheats once to see who puts up with it, and in this small field it finds victims. Another field would give a different ranking.</span>';
    }
    live(draw);
  });

  /* Figure: shadow */
  mk('fig-gs5-shadow', function (q) {
    var p = 80, T = 50, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'gs5-w', 'Chance of another round', 0, 99, 1, p, '%', function (v) { p = v; draw(); }); sld(ctr, 'gs5-T', 'Temptation', 31, 59, 1, T, '', function (v) { T = v; draw(); }); var out = readout(q);
    // average points per round against tit for tat, each round weighted by the chance that it takes place
    function V(w) { var t = T / 10; return [3, t * (1 - w) + w, t / (1 + w)]; }
    function draw() {
      var t = T / 10, bo = Math.max((t - 3) / (t - 1), (t - 3) / 3), u = p / 100, c = C(), S = newSVG(w, q, 260, 'Points per round against tit for tat'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 16, B: 210, x0: 0, x1: 1, y0: 0, y1: 6.2, xl: 'chance of another round', yl: 'points per round' }, S.W, 700, 50), ax = axes(svg, c, fs, ext(o, { xt: [0, 0.25, 0.5, 0.75, 1].map(function (v) { return [v, 100 * v + '%']; }), yt: niceTicks(0, 6, 3) })); setVal(ctr, 'gs5-T', t.toFixed(1)); if (bo < 1) box(svg, ax.X(bo), o.T, o.R - ax.X(bo), o.B - o.T, GREEN, 0.12); [GREEN, RED, AMBER].forEach(function (col, i) { fplot(svg, ax, o, function (x) { return V(x)[i]; }, { stroke: col, 'stroke-width': 2.4 }); dot(svg, ax.X(u), ax.Y(V(u)[i]), 5, col, c.surface); }); vline(svg, ax, o, u, c.muted); vleg(svg, [[GREEN, 'be faithful'], [RED, 'always defect'], [AMBER, 'take turns cheating']], o.R - 142, o.T + 8, fs, c.ink2);
      var v = V(u), b = v.indexOf(maxOf(v)); out.innerHTML = (u >= bo - 1e-9 ? '<strong>Being faithful pays.</strong>' : '<strong>Cheating pays:</strong> best is to ' + (b === 1 ? 'defect always.' : 'cheat every other round.')) + ' A game lasts ' + (1 / (1 - u)).toFixed(1) + ' rounds on average.<br>' + (bo < 1 ? 'Against tit for tat faithfulness pays from <strong>' + Math.round(100 * bo) + '%</strong> on.' : 'With this temptation it never pays.') + NOTE + 'The other plays tit for tat. Reward 3, punishment 1, sucker 0. Green area: here cooperation can last.</span>';
    }
    live(draw);
  });

  /* Figure: evolve */
  mk('fig-gs5-evolve', function (q) {
    var e = 3, k = 1, w = div('', q), ctr = div('fig-controls', q), M = [['always cooperates', [1, 1, 1, 1], GREEN], ['always defects', [0, 0, 0, 0], RED], ['tit for tat', [1, 0, 1, 0], BLUE], ['generous', [1, 1 / 3, 1, 1 / 3], TEAL], ['win-stay, lose-shift', [1, 0, 0, 1], AMBER]], ST0 = [[0.2, 0.2, 0.2, 0.2, 0.2], [0.05, 0.8, 0.05, 0.05, 0.05], [0.96, 0.01, 0.01, 0.01, 0.01]], set = buttons(ctr, ['All alike', 'Mostly cheats', 'Mostly good-natured'], function (i) { k = i; set(i); draw(); }); set(1); sld(ctr, 'gs5-ee', 'Mistakes', 0, 15, 0.5, e, '%', function (v) { e = v; draw(); }); sld(ctr, 'gs5-R', 'Reward for cooperation', 25, 40, 1, 30, '', function (v) { R0 = v; draw(); }); var R0 = 30, out = readout(q);
    function pay(a, b, e) { var f = function (p) { return p * (1 - e) + (1 - p) * e; }, A = a.map(f), B = b.map(f), x = [1, 0, 0, 0], R = R0 / 10, S = [0, 0, 0, 0], t, n = 300; for (t = 0; t < n; t++) { var y = [0, 0, 0, 0], sw = [0, 2, 1, 3]; for (var i = 0; i < 4; i++) { var p = A[i], g = B[sw[i]]; y[0] += x[i] * p * g; y[1] += x[i] * p * (1 - g); y[2] += x[i] * (1 - p) * g; y[3] += x[i] * (1 - p) * (1 - g); S[i] += x[i] / n; } x = y; } return S[0] * R + S[2] * 5 + S[3]; }
    function draw() {
      setVal(ctr, 'gs5-R', (R0 / 10).toFixed(1)); var A = M.map(function (a) { return M.map(function (b) { return pay(a[1], b[1], e / 100); }); }), x = ST0[k].slice(), H = [x.slice()], t, i; for (t = 0; t < 1500; t++) { var f = A.map(function (r) { return sum(r.map(function (v, j) { return v * x[j]; })); }), m = sum(f.map(function (v, i) { return v * x[i]; })); x = x.map(function (v, i) { return v * (1 + 0.12 * (f[i] - m)) * 0.999 + 0.0002; }); var s = sum(x); x = x.map(function (v) { return v / s; }); if (t % 5 === 4) H.push(x.slice()); }
      var c = C(), S = newSVG(w, q, 292, 'Shares of strategies over generations'), svg = S.svg, fs = S.fs, o = wide({ L: 50, R: S.W - 14, T: 14, B: 206, x0: 0, x1: 300, y0: 0, y1: 1, xl: 'generations', yl: 'share' }, S.W, 760, 50), ax = axes(svg, c, fs, ext(o, { xt: [0, 100, 200, 300].map(function (v) { return [v, whole(5 * v)]; }), yt: [0, 0.5, 1].map(function (v) { return [v, 100 * v + '%']; }) })), lo = H.map(function () { return 0; }); M.forEach(function (z, i) { var up = H.map(function (h, t) { return lo[t] + h[i]; }); shape(svg, up.map(function (v, t) { return [ax.X(t), ax.Y(v)]; }).concat(lo.map(function (v, t) { return [ax.X(t), ax.Y(v)]; }).reverse()), { fill: z[2], 'fill-opacity': 0.75 }); lo = up; }); var per = S.W < 560 ? 2 : 5, cw = (o.R - o.L) / per; M.forEach(function (z, i) { var X = o.L + cw * (i % per), Y = 256 + 14 * Math.floor(i / per); box(svg, X, Y - 8, 9, 9, z[2], 0.8); txt(svg, X + 13, Y, z[0], { size: fs(9), fill: c.ink2, anchor: 'start' }); });
      var F = H[H.length - 1], b = F.indexOf(maxOf(F)), pk = M.map(function (_, i) { return maxOf(H.map(function (h) { return h[i]; })); }), sw = 0, last = -1; H.forEach(function (h) { var j = h.indexOf(maxOf(h)); if (j !== last) { sw++; last = j; } }); out.innerHTML = 'In the end “<strong>' + M[b][0] + '</strong>” leads with ' + Math.round(100 * F[b]) + '%. The lead changed ' + (sw === 2 ? 'once' : sw - 1 + ' times') + '.<br>' + (b === 1 ? 'Here the cheats win. Try a higher reward or fewer mistakes.' : pk[1] > 0.4 ? 'The cheats had their time, and then ran out of victims.' : 'Cooperation has prevailed.') + NOTE + 'Those who collect more than average grow, and a few newcomers of every kind keep appearing. Rounds go on for a long time, with mistakes. Punishment 1, temptation 5, sucker 0.</span>';
    }
    live(draw);
  });

  quiz([
    ['Why was there peace in some trenches?', 'The same units met again and again', 'The soldiers were friends', 'There was a treaty', 'They had no ammunition', 'Whoever broke the peace was paid back tomorrow.'],
    ['What does tit for tat do?', 'Begin kindly, then do what the other did last', 'Always cheat', 'Always forgive', 'Decide by dice', 'It is a program of a few lines.'],
    ['How many duels does tit for tat win?', 'None, at best it draws', 'All', 'Half', 'Only against cheats', 'But it collects many points.'],
    ['Who sent in tit for tat?', 'Anatol Rapoport', 'Robert Axelrod', 'John Nash', 'William Hamilton', 'And it won twice.'],
    ['What did the successful programs have in common?', 'They were never the first to cheat', 'They were very long', 'They never struck back', 'They were secret', 'Nice, provocable, forgiving and clear.'],
    ['What is the shadow of the future?', 'The weight of possible later meetings', 'A gloomy forecast', 'The last round', 'A strategy', 'If it is too small, cheating pays.'],
    ['What does a known last round do in theory?', 'It destroys cooperation from the end', 'Nothing', 'It strengthens trust', 'It doubles the points', 'Backward induction, as in Part 1.'],
    ['What happens with two tit-for-tat players after a misunderstanding?', 'A feud', 'They forgive at once', 'Both give up', 'Nothing', 'Each pays back what the other did.'],
    ['What helps against misunderstandings?', 'Overlooking a cheat now and then', 'Harder punishment', 'More rounds', 'Silence', 'About one in three, says the theory for the usual numbers.'],
    ['Is there a strategy that is best everywhere?', 'No, it depends on the others', 'Yes, tit for tat', 'Yes, always cheating', 'Yes, win-stay, lose-shift', 'Every field of players has its own winner.']
  ]);
