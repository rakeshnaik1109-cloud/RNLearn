  var ERAS = [{ name: 'The puzzle', color: '#2563eb' }, { name: 'The commons', color: '#0d9488' }, { name: 'Experiments', color: '#dc2626' }];
  var EVENTS = [
    { year: '1950', icon: '📝', era: 0, sec: 1, title: 'A hundred rounds', text: 'Flood and Dresher have two colleagues play and write down their thoughts.' },
    { year: '1950', icon: '🔒', era: 0, sec: 1, title: 'The two cells', text: 'Albert Tucker invents the story of the prisoners for a talk.' },
    { year: '1965', icon: '📗', era: 2, sec: 6, title: 'Thousands of games', text: 'Anatol Rapoport and Albert Chammah publish a book of experiments.' },
    { year: '1968', icon: '🐄', era: 1, sec: 5, title: 'The meadow', text: 'Garrett Hardin describes the tragedy of the commons.' },
    { year: '1990', icon: '🏔️', era: 1, sec: 5, title: 'It can work', text: 'Elinor Ostrom shows how communities manage common goods.' },
    { year: '2002', icon: '⚖️', era: 2, sec: 6, title: 'Punishing at a cost', text: 'Fehr and Gächter: people pay to punish free riders.' }
  ];
/* figures */
  /* Figure: matrix */
  mk('fig-gs2-matrix', function (q) {
    var V = [5, 3, 1, 0], w = div('', q), ctr = div('fig-controls', q), PR = [[5, 3, 1, 0], [3, 5, 2, 0], [5, 3, 0, 1], [3, 5, 1, 2]], I = ['T', 'R', 'P', 'S'], set = buttons(ctr, ['Prisoner’s dilemma', 'Stag hunt', 'Chicken', 'Harmony'], function (i) { set(i); V = PR[i].slice(); I.forEach(function (k, j) { setR(ctr, 'gs2-' + k, V[j]); setVal(ctr, 'gs2-' + k, String(V[j])); }); draw(); }); set(0); ['Temptation', 'Reward', 'Punishment', 'Sucker'].forEach(function (n, i) { sld(ctr, 'gs2-' + I[i], n, 0, 10, 1, V[i], '', function (v) { V[i] = v; set(-1); draw(); }); }); var out = readout(q);
    function draw() {
      var T = V[0], R = V[1], P = V[2], U = V[3], c = C(), S = newSVG(w, q, 230, 'Payoff table for two players'), svg = S.svg, fs = S.fs, W0 = Math.min(S.W - 16, 470), A = [[[R, R], [U, T]], [[T, U], [P, P]]], nash = function (i, j) { return A[i][j][0] >= A[1 - i][j][0] && A[i][j][1] >= A[i][1 - j][1]; }, t = table(svg, c, fs, (S.W - W0) / 2, 4, W0, 214, ['cooperate', 'defect'], ['cooperate', 'defect'], A, function (i, j) { return nash(i, j) ? GREEN : null; });
      [0, 1].forEach(function (j) { var a = A[0][j][0], b = A[1][j][0], y = t.Y(0) + t.ch / 2, x = t.X(j) - t.cw * 0.2; if (a !== b) arrow(svg, x, y + (b > a ? -13 : 13), x, y + (b > a ? 13 : -13), BLUE, 2.4); }); [0, 1].forEach(function (i) { var a = A[i][0][1], b = A[i][1][1], x = t.X(0) + t.cw / 2, y = t.Y(i) - t.ch * 0.1; if (a !== b) arrow(svg, x + (b > a ? -13 : 13), y, x + (b > a ? 13 : -13), y, RED, 2.4); });
      var n = T > R && R > P && P > U ? ['a prisoner’s dilemma', 'Defecting is dominant, yet both would be better off cooperating.'] : R > T && T >= P && P > U ? ['a stag hunt', 'Two balance points: all together or each alone. It takes trust.'] : T > R && R > U && U > P ? ['chicken', 'Each wants the other to give way. If neither does, it is worst for both.'] : R > T && U > P ? ['harmony', 'Cooperating is dominant. No problem at all.'] : T > R && P > U ? ['a game in which defecting is dominant', P >= R ? 'And that is no loss: both do at least as well that way.' : ''] : ['a borderline case', 'Some payoffs are equal or in an unusual order.'];
      out.innerHTML = 'This is <strong>' + n[0] + '</strong>.<br>' + n[1] + NOTE + 'Blue: your payoff, red: the other’s. Arrows show who would like to change to what. Green: a field nobody wants to leave alone.</span>';
    }
    live(draw);
  });

  /* Figure: shops */
  mk('fig-gs2-shops', function (q) {
    var a = 180, b = 180, H = [[180, 180]], w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'gs2-a', 'Your price', 130, 220, 1, a, 'ct', function (v) { a = v; H = [[a, b]]; draw(); }); sld(ctr, 'gs2-b', 'Other price', 130, 220, 1, b, 'ct', function (v) { b = v; H = [[a, b]]; draw(); }); acts(ctr, ['You react', 'Other reacts', 'Ten rounds'], function (i) { if (i === 0) a = br(b); else if (i === 1) b = br(a); else for (var k = 0; k < 10; k++) { a = br(b); H.push([a, b]); b = br(a); H.push([a, b]); } if (i < 2) H.push([a, b]); if (H.length > 400) H = H.slice(-400); ['a', 'b'].forEach(function (k, j) { setR(ctr, 'gs2-' + k, [a, b][j]); setVal(ctr, 'gs2-' + k, [a, b][j] + ' ct'); }); draw(); }); var out = readout(q), CO = 140;
    // 1,000 drivers; most go to the cheaper one, the share falls smoothly with the difference
    function prof(p, r) { var s = 1 / (1 + Math.exp((p - r) / 3)), n = 1000 * Math.max(0, 1 - (Math.min(p, r) - 140) / 160); return s * n * 40 * (p - CO) / 100; } function br(r) { var m = -1e9, g = r; for (var p = 130; p <= 220; p++) { var v = prof(p, r); if (v > m) { m = v; g = p; } } return g; }
    function draw() {
      var c = C(), S = newSVG(w, q, 250, 'Profit for each price'), svg = S.svg, fs = S.fs, o = wide({ L: 56, R: S.W - 14, T: 16, B: 200, x0: 130, x1: 220, y0: -3000, y1: 11000, xl: 'your price, cents per litre', yl: 'your profit a day, €' }, S.W, 760, 56), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(130, 220, 6), yt: [[0, '0'], [5000, '5,000'], [10000, '10,000']] })), g = clipO(svg, o); fplot(g, ax, o, function (x) { return prof(x, b); }, { stroke: BLUE, 'stroke-width': 2.5 }); line(svg, o.L, ax.Y(0), o.R, ax.Y(0), c.muted); vline(svg, ax, o, b, RED); txt(svg, ax.X(b) + 5, o.T + 10, 'other', { size: fs(10), fill: RED, anchor: 'start' }); vline(svg, ax, o, CO, c.muted); txt(svg, ax.X(CO) + 5, o.B - 8, 'cost', { size: fs(10), fill: c.muted, anchor: 'start' }); H.forEach(function (h, i) { if (i && i < H.length - 1 && i % 2) dot(svg, ax.X(h[0]), ax.Y(prof(h[0], h[1])), 3, AMBER); }); dot(svg, ax.X(a), ax.Y(prof(a, b)), 7, BLUE, c.surface);
      var e = function (v) { return (v < 0 ? '−€' : '€') + whole(Math.abs(v)); }, r = br(b); out.innerHTML = 'You earn <strong>' + e(prof(a, b)) + '</strong> a day, the other <strong>' + e(prof(b, a)) + '</strong>. Together: ' + e(prof(a, b) + prof(b, a)) + '.<br>' + (r === a && br(a) === b ? '<strong>Nobody wants to change now.</strong> At 180 cents each, both together would earn ' + e(2 * prof(180, 180)) + '.' : r === a ? 'Your price is the best answer to the other.' : 'Your best answer would be ' + r + ' cents.') + NOTE + 'Invented numbers. Most drivers take the cheaper station, a few do not look. Higher prices also make people drive less.</span>';
    }
    live(draw);
  });

  /* Figure: meadow */
  mk('fig-gs2-meadow', function (q) {
    var n = 6, x = 5, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'gs2-n', 'Farmers', 1, 20, 1, n, '', function (v) { n = v; draw(); }); sld(ctr, 'gs2-x', 'Cows per farmer', 0, 50, 1, x, '', function (v) { x = v; draw(); }); acts(ctr, ['Wise for all', 'Each alone'], function (i) { x = i ? Math.max(1, Math.round(100 / (n + 1))) : Math.max(1, Math.round(50 / n)); setR(ctr, 'gs2-x', x); setVal(ctr, 'gs2-x', String(x)); draw(); }); var out = readout(q);
    function draw() {
      var X = Math.min(100, n * x), c = C(), S = newSVG(w, q, 300, 'Cows on a meadow and the total yield'), svg = S.svg, fs = S.fs, i, r = warm(6), W0 = Math.min(S.W - 20, 700), x0 = (S.W - W0) / 2, gr = 1 - X / 100; box(svg, x0, 6, W0, 90, rgbmix([176, 148, 98], [74, 160, 78], gr), 0.75); for (i = 0; i < Math.min(100, n * x); i++) { var cx = x0 + 14 + (W0 - 28) * r(), cy = 18 + 66 * r(), k = 0.45 + 0.55 * gr; el('ellipse', { cx: cx, cy: cy, rx: 7 * k + 2, ry: 4.5 * k + 0.5, fill: '#fdfaf3', stroke: '#4b3b2a', 'stroke-width': 1 }, svg); dot(svg, cx + 7 * k + 3, cy - 2, 2.4, '#4b3b2a'); }
      var o = wide({ L: 46, R: S.W - 14, T: 118, B: 252, x0: 0, x1: 100, y0: 0, y1: 28, xl: 'cows on the meadow', yl: 'total yield' }, S.W, 760, 46), ax = axes(svg, c, fs, ext(o, { xt: niceTicks(0, 100, 5), yt: niceTicks(0, 25, 5) })); fplot(svg, ax, o, function (v) { return v * (1 - v / 100); }, { stroke: GREEN, 'stroke-width': 2.4 }); vline(svg, ax, o, 100 * n / (n + 1), RED); txt(svg, ax.X(100 * n / (n + 1)) - 5, o.T + 8, 'each alone', { size: fs(10), fill: RED, anchor: 'end' }); dot(svg, ax.X(X), ax.Y(X * (1 - X / 100)), 7, AMBER, c.surface);
      var one = 1 - X / 100, me = x * one, X2 = Math.min(100, X + 1), more = (x + 1) * (1 - X2 / 100) - me; out.innerHTML = '<strong>' + X + ' cows</strong>, total yield <strong>' + (X * one).toFixed(1) + '</strong> of 25 possible. Each farmer gets ' + me.toFixed(2) + '.<br>' + (more > 0.0001 ? 'One more cow would bring its owner <strong>+' + more.toFixed(2) + '</strong>, though all the others together lose ' + ((n - 1) * x / 100).toFixed(2) + '.' : 'Another cow no longer pays, not even for its owner.') + NOTE + 'One cow yields 1 on an empty meadow and nothing if there are 100. The greater the number of farmers, the more is lost.</span>';
    }
    live(draw);
  });

  /* Figure: public */
  mk('fig-gs2-public', function (q) {
    var pu = 0, fr = 30, sd = 1, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, ['No punishment', 'Punishment allowed'], function (i) { pu = i; set(i); draw(); }); set(0); sld(ctr, 'gs2-fr', 'Free riders', 0, 80, 5, fr, '%', function (v) { fr = v; draw(); }); acts(ctr, ['Other group'], function () { sd++; draw(); }); var out = readout(q);
    // 40 people in groups of four; conditional givers follow what they saw, free riders give nothing unless it hurts
    function run(p) { var r = warm(sd), N = 40, T = 10, nf = Math.round(N * fr / 100), G = [], F = [], i, t, M = []; for (i = 0; i < N; i++) { F.push(i < nf); G.push(i < nf ? 2 * r() : 8 + 10 * r()); } for (t = 0; t < T; t++) { M.push(sum(G) / N); var O = G.map(function (_, i) { return [r(), i]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (z) { return z[1]; }), H = G.slice(); for (i = 0; i < N; i += 4) { var g = O.slice(i, i + 4); g.forEach(function (k) { var ot = (sum(g.map(function (j) { return G[j]; })) - G[k]) / 3, low = Math.max(0, ot - G[k]); if (p) { if (low > 1.5) H[k] = G[k] + (F[k] ? 0.55 : 0.8) * low + 1 + r(); else H[k] = G[k] + 0.5 * r(); } else H[k] = F[k] ? G[k] * 0.7 : 0.35 * G[k] + 0.6 * ot + r() - 0.5; H[k] = Math.max(0, Math.min(20, H[k])); }); } G = H; } return M; }
    function draw() {
      var c = C(), S = newSVG(w, q, 250, 'Average contribution round by round'), svg = S.svg, fs = S.fs, o = wide({ L: 46, R: S.W - 14, T: 16, B: 200, x0: 1, x1: 10, y0: 0, y1: 20, xl: 'round', yl: 'average contribution of 20' }, S.W, 700, 46), ax = axes(svg, c, fs, ext(o, { xt: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (v) { return [v, String(v)]; }), yt: niceTicks(0, 20, 4) })), A = run(0), B = run(1); [[A, RED, 0], [B, GREEN, 1]].forEach(function (z) { var on = z[2] === pu; poly(svg, z[0].map(function (v, i) { return [i + 1, v]; }), ax.X, ax.Y, { stroke: z[1], 'stroke-width': on ? 3 : 1.3, 'stroke-opacity': on ? 1 : 0.45 }); if (on) z[0].forEach(function (v, i) { dot(svg, ax.X(i + 1), ax.Y(v), 4.5, z[1], c.surface); }); }); vleg(svg, [[RED, 'without'], [GREEN, 'with punishment']], o.L + 14, o.T + 6, fs, c.ink2);
      var M = pu ? B : A; out.innerHTML = 'Contributions go from ' + M[0].toFixed(1) + ' to <strong>' + M[9].toFixed(1) + '</strong> of 20.<br>' + (pu ? 'Whoever gives too little is punished and gives more next time.' : fr ? 'The givers see that others give nothing, and give less themselves.' : 'Without free riders cooperation holds.') + NOTE + 'A simulation with simple rules, not data. Forty people, new groups of four each round. It follows the pattern in the experiment of Fehr and Gächter. Their players gave up money of their own to punish.</span>';
    }
    live(draw);
  });

  quiz([
    ['What is a dominant strategy?', 'A choice that is best whatever the others do', 'The strategy of the stronger player', 'The first move', 'A threat', 'Then there is no need to guess what the other does.'],
    ['Why do both prisoners confess?', 'It is better for each, whatever the other does', 'They hate each other', 'They are forced to', 'It is best for both together', 'And both are worse off than with silence.'],
    ['Who invented the story of the two cells?', 'Albert Tucker', 'John Nash', 'Garrett Hardin', 'Elinor Ostrom', 'The game itself came from Flood and Dresher.'],
    ['Who gains from a price war?', 'The customers', 'Both sellers', 'Nobody', 'Only the first to cut prices', 'What is a trap for the players may be good for others.'],
    ['What happens on Hardin’s meadow?', 'Everyone sends too many cows', 'Nobody sends cows', 'The grass grows faster', 'One farmer buys it', 'The gain is one’s own, the damage is shared.'],
    ['What did Elinor Ostrom show?', 'Many commons work without state or private owner', 'Commons always fail', 'Meadows need fences', 'People never keep to rules', 'With rules of their own, supervision and mild penalties.'],
    ['What is a stag hunt?', 'A game where cooperation is best if one can trust the others', 'Another name for chicken', 'A game with one winner', 'A dilemma without a way out', 'It has two balance points.'],
    ['What happens in groups without punishment over time?', 'Contributions sink', 'Contributions rise', 'Nothing changes', 'All give everything', 'Givers do not want to be the fools.'],
    ['What did people do when punishment was possible but costly?', 'They punished free riders', 'Nobody punished', 'They punished only the generous', 'They left', 'And cooperation rose.'],
    ['How can one escape a dilemma?', 'By changing the payoffs or meeting again', 'By thinking harder alone', 'By confessing', 'Not at all', 'Rules, deposits and reputation change the table.']
  ]);
