  var ERAS = [{ name: 'Matrices', color: '#2563eb' }, { name: 'Transistors on glass', color: '#0d9488' }, { name: 'Industry', color: '#d97706' }];
  var EVENTS = [
    { year: '1968', icon: '💡', era: 1, sec: 4, title: 'The idea', text: 'Bernard Lechner at RCA proposes a transistor at every pixel.' },
    { year: '1973', icon: '🟩', era: 1, sec: 4, title: 'First active matrix', text: 'Peter Brody shows a 6-inch panel with cadmium selenide transistors.' },
    { year: '1974', icon: '📐', era: 0, sec: 3, title: 'The limit', text: 'Alt and Pleshko prove how far passive grids can go.' },
    { year: '1979', icon: '🧪', era: 1, sec: 4, title: 'Amorphous silicon', text: 'Spear and LeComber make thin-film transistors from amorphous silicon.' },
    { year: '1984', icon: '🌀', era: 0, sec: 3, title: 'Supertwist', text: 'Scheffer and Nehring make steeper cells for passive laptops. Epson sells a 2-inch colour pocket TV.' },
    { year: '1988', icon: '🖥️', era: 2, sec: 5, title: '14 inches', text: 'Sharp shows a 14-inch colour TFT screen.' },
    { year: '1996', icon: '↔️', era: 2, sec: 6, title: 'IPS', text: 'Hitachi sells screens with in-plane switching for wide viewing angles.' },
    { year: '2004', icon: '⚡', era: 1, sec: 4, title: 'IGZO', text: 'Hosono’s group shows fast transparent oxide transistors.' },
    { year: '2018', icon: '🏭', era: 2, sec: 5, title: 'Generation 10.5', text: 'A factory in Hefei starts making screens on sheets of 2.94 × 3.37 m.' }
  ];
/* figures */
  /* Figure: alt */
  mk('fig-ds6-alt', function (q) {
    var N = 100, stn = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ds6-n', 'Rows', 2, 1000, 1, N, '', function (v) { N = v; draw(); }); var set = buttons(ctr, ['Twisted nematic (90°)', 'Supertwist (240°)'], function (i) { stn = i; set(i); draw(); }); set(0); var out = readout(q);
    function T(v) { var s = stn ? 0.06 : 0.6; return v <= 1 ? 1 : 1 / (1 + Math.pow((v - 1) / s, 2)); }
    function draw() {
      var sN = Math.sqrt(N), r = Math.sqrt((sN + 1) / (sN - 1)), voff = 1.0, von = voff * r, c = C(), S = newSVG(w, q, 250, 'Light against voltage with the best on and off voltages of a passive grid'), svg = S.svg, fs = S.fs, o = wide({ L: 54, R: S.W - 14, T: 14, B: 200, x0: 0.6, x1: 2.4, y0: 0, y1: 1.05, xl: 'average voltage on a pixel / threshold', yl: 'light passed', xt: [[1, '1'], [1.5, '1.5'], [2, '2']], yt: [[0.5, '0.5'], [1, '1']] }, S.W), ax = axes(svg, c, fs, o);
      fplot(svg, ax, o, T, { stroke: c.ink, 'stroke-width': 2.4 }); vline(svg, ax, o, voff, BLUE); vline(svg, ax, o, Math.min(2.4, von), RED);
      txt(svg, ax.X(voff) - 4, o.T + 12, 'off', { size: fs(10), fill: BLUE, anchor: 'end', weight: 700 }); txt(svg, ax.X(Math.min(2.4, von)) + 4, o.T + 12, 'on', { size: fs(10), fill: RED, anchor: 'start', weight: 700 });
      var cr = T(voff) / Math.max(1e-3, T(von));
      out.innerHTML = 'With <strong>' + N + ' rows</strong>, the best a passive grid can do is make the “on” voltage <strong>' + p3(r) + '</strong> times the “off” voltage, ' + p2(100 * (r - 1)) + '% more. On this cell the contrast between off and on pixels is about <strong>' + p2(cr) + ' : 1</strong>.' + (cr < 3 ? ' Too little for a readable picture.' : '') + NOTE + 'The off voltage is set at the threshold, which is the best choice. The curves are simplified; a supertwist cell is roughly ten times steeper. With a transistor at each pixel, any voltage can be used and the limit vanishes.</span>';
    }
    live(draw);
  });

  /* Figure: charge */
  mk('fig-ds6-charge', function (q) {
    var R = [['HD', 1080], ['4K', 2160], ['8K', 4320]], ri = 1, hz = 120, mi = 0, MAT = [['amorphous silicon', 1.6], ['IGZO oxide', 0.12], ['polysilicon', 0.02]], w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, R.map(function (r) { return r[0]; }), function (i) { ri = i; set(i); draw(); }); set(1); sld(ctr, 'ds6-h', 'Refresh rate', 30, 240, 10, hz, 'Hz', function (v) { hz = v; draw(); }); var set2 = buttons(ctr, MAT.map(function (m) { return m[0]; }), function (i) { mi = i; set2(i); draw(); }); set2(0); var out = readout(q);
    function draw() {
      var rows = R[ri][1], tr = 1e6 / (hz * rows), tau = MAT[mi][1], f = 1 - Math.exp(-tr * 0.75 / tau), c = C(), S = newSVG(w, q, 240, 'Voltage on a pixel while its row is selected'), svg = S.svg, fs = S.fs, o = wide({ L: 54, R: S.W - 14, T: 14, B: 190, x0: 0, x1: Math.max(10, tr * 1.6), y0: 0, y1: 1.08, xl: 'time (microseconds)', yl: 'pixel voltage / target', yt: [[0.5, '0.5'], [1, '1']] }, S.W), ax = plotAxes(svg, c, fs, o);
      box(svg, ax.X(0), o.T, ax.X(tr) - ax.X(0), o.B - o.T, AMBER, 0.12); txt(svg, ax.X(tr / 2), o.T + 12, 'row selected', { size: fs(9.5), fill: AMBER });
      fplot(svg, ax, o, function (t) { var te = Math.min(t, tr * 0.75); return 1 - Math.exp(-te / tau); }, { stroke: BLUE, 'stroke-width': 2.4 }); hline(svg, ax, o, 0.998, GREEN);
      out.innerHTML = R[ri][0] + ' at ' + hz + ' Hz: each of ' + rows + ' rows is selected for <strong>' + p2(tr) + ' µs</strong>. With ' + MAT[mi][0] + ' the pixel reaches <strong>' + (100 * f).toFixed(f > 0.999 ? 2 : 1) + '%</strong> of its target.<br>' + (f >= 0.998 ? 'Good enough for 8-bit grey levels (green line).' : 'Not enough: grey levels come out wrong. A faster transistor or tricks such as charging rows in advance are needed.') + NOTE + 'Simplified: the time constant of charging is set by the transistor’s resistance and the pixel’s capacitance, with typical values of ' + p2(MAT[mi][1]) + ' µs for this material. About a quarter of the row time is lost to delays along the row wire.</span>';
    }
    live(draw);
  });

  /* Figure: glass */
  mk('fig-ds6-glass', function (q) {
    var GEN = [['Gen 3', 550, 650], ['Gen 5', 1100, 1300], ['Gen 6', 1500, 1850], ['Gen 8.5', 2200, 2500], ['Gen 10.5', 2940, 3370]], gi = 3, D = 55, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, GEN.map(function (g) { return g[0]; }), function (i) { gi = i; set(i); draw(); }); set(3); sld(ctr, 'ds6-d', 'Screen size', 15, 100, 1, D, 'inch', function (v) { D = v; draw(); }); var out = readout(q);
    function draw() {
      var g = GEN[gi], pw = D * 25.4 * 16 / Math.sqrt(337) + 20, ph = D * 25.4 * 9 / Math.sqrt(337) + 20, a1 = Math.floor(g[2] / pw) * Math.floor(g[1] / ph), a2 = Math.floor(g[2] / ph) * Math.floor(g[1] / pw), rot = a2 > a1, n = Math.max(a1, a2), c = C(), S = newSVG(w, q, 300, 'Panels laid out on a sheet of mother glass'), svg = S.svg, fs = S.fs, sc = Math.min((S.W - 40) / 3370, 270 / 3370), gw = g[2] * sc, gh = g[1] * sc, x0 = (S.W - gw) / 2, y0 = 290 - gh, i, j;
      box(svg, x0, y0, gw, gh, '#bae6fd', 0.5, c.ink2);
      var cw = (rot ? ph : pw) * sc, chh = (rot ? pw : ph) * sc, nx = Math.floor(g[2] * sc / cw + 1e-9), ny = Math.floor(g[1] * sc / chh + 1e-9); if (n === 0) { nx = 0; ny = 0; }
      for (i = 0; i < nx; i++) for (j = 0; j < ny; j++) box(svg, x0 + i * cw + 2, y0 + j * chh + 2, cw - 4, chh - 4, TEAL, 0.65);
      txt(svg, x0 + gw / 2, y0 - 6, g[0] + ': ' + g[1] + ' × ' + g[2] + ' mm', { size: fs(10), fill: c.ink2 });
      out.innerHTML = 'A ' + D + '-inch panel on ' + g[0] + ' glass: <strong>' + (n || 'no') + ' panel' + (n === 1 ? '' : 's') + '</strong> per sheet' + (n ? ', using ' + Math.round(100 * n * (pw - 20) * (ph - 20) / (g[1] * g[2])) + '% of the glass.' : ': the sheet is too small.') + NOTE + 'Simple grid layout with 2 cm for borders and cuts. Factories mix sizes on one sheet to waste less. All sheets are drawn to the same scale.</span>';
    }
    live(draw);
  });

  /* Figure: budget */
  mk('fig-ds6-budget', function (q) {
    var MODE = [['TN', 0.75], ['IPS', 0.6], ['VA', 0.7]], mi = 1, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, MODE.map(function (m) { return m[0]; }), function (i) { mi = i; set(i); draw(); }); set(1); var out = readout(q);
    function draw() {
      var ap = MODE[mi][1], st = [['backlight', 100], ['rear polariser', 43], ['pixel opening', 43 * ap], ['liquid crystal', 43 * ap * 0.9], ['colour filter', 43 * ap * 0.9 * 0.3], ['front polariser', 43 * ap * 0.9 * 0.3 * 0.9]], c = C(), S = newSVG(w, q, 280, 'Light passing the layers of an LCD'), svg = S.svg, fs = S.fs, x0 = S.W < 560 ? 120 : 200, x1 = S.W - 60;
      st.forEach(function (s, i) { var y = 12 + i * 44, X = x0 + (x1 - x0) * s[1] / 100; txt(svg, x0 - 8, y + 19, s[0], { size: fs(10), fill: c.ink2, anchor: 'end' }); box(svg, x0, y, Math.max(2, X - x0), 28, i === 0 ? '#facc15' : i < 4 ? '#fde68a' : '#86efac', 0.95, c.border); txt(svg, X + 6, y + 19, p2(s[1]), { size: fs(10), fill: c.ink, anchor: 'start' }); });
      out.innerHTML = 'An ' + MODE[mi][0] + ' screen passes about <strong>' + p2(st[5][1]) + '%</strong> of its backlight in the bright state. The rest becomes heat in the polarisers, the wires and the colour filters.' + NOTE + 'Typical round values. The pixel opening is the part not covered by transistors and wires; it is smaller on sharp, small screens. Each colour filter passes about a third of white light.</span>';
    }
    live(draw);
  });

  quiz([
    ['Why does a grid of rows and columns save wires?', 'Each pixel sits where a row and a column cross', 'Pixels share colours', 'The wires carry light', 'It does not', '2000 wires for a million pixels.'],
    ['Why does a passive grid fail for liquid crystals with many rows?', 'They respond to the average voltage, which becomes almost the same for on and off pixels', 'The wires melt', 'The glass is too thin', 'The colours mix', 'Alt and Pleshko’s limit.'],
    ['What is the Alt–Pleshko ratio for 100 rows?', 'About 1.1', 'About 10', 'About 100', 'Exactly 2', '√(11/9) = 1.105.'],
    ['What did supertwisted cells improve?', 'They made the light curve much steeper', 'They gave colour', 'They needed no polarisers', 'They were faster than TFTs', 'Twists of 180–270 degrees.'],
    ['What does the transistor at each pixel do?', 'It lets the pixel hold its voltage for a whole frame', 'It makes light', 'It filters colour', 'It cools the screen', 'It closes after its row has been written.'],
    ['What material did most LCD transistors use for thirty years?', 'Amorphous silicon', 'Crystalline silicon chips', 'Copper', 'Gold', 'Deposited as a thin film on glass.'],
    ['How long is a row selected on a 1080-row screen at 60 Hz?', 'About 15 microseconds', 'About 15 milliseconds', 'About 1 second', 'About 15 nanoseconds', '1/(60 × 1080).'],
    ['Why did screen makers build ever larger glass?', 'More panels per pass and bigger TVs possible', 'Large glass is stronger', 'It is easier to see', 'For better colours', 'Gen 10.5 sheets are 2.94 × 3.37 m.'],
    ['What did IPS improve?', 'Viewing angles', 'Power use', 'The colour filters', 'The backlight', 'The molecules turn within the plane of the screen.'],
    ['About how much of the backlight reaches the eye through an LCD?', 'About 5 per cent', 'About half', 'About 90 per cent', 'All of it', 'Polarisers and colour filters remove most.']
  ]);
