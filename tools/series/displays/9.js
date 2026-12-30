  var ERAS = [{ name: 'Touch', color: '#2563eb' }, { name: 'Phones', color: '#7c3aed' }, { name: 'Glass', color: '#0d9488' }];
  var EVENTS = [
    { year: '1962', icon: '🧂', era: 2, sec: 7, title: 'Chemcor', text: 'Corning starts strengthening glass in a bath of molten salt.' },
    { year: '1965', icon: '✈️', era: 0, sec: 3, title: 'First touch screen', text: 'Eric Johnson describes a capacitive touch display for air traffic control.' },
    { year: '1973', icon: '⚛️', era: 0, sec: 3, title: 'CERN', text: 'Beck and Stumpe build capacitive touch panels for an accelerator.' },
    { year: '1994', icon: '📟', era: 1, sec: 1, title: 'IBM Simon', text: 'A phone with a touchscreen worked with a pen.' },
    { year: '2007', icon: '📱', era: 1, sec: 1, title: 'All screen', text: 'A phone whose whole front is a multi-touch glass screen.' },
    { year: '2010', icon: '🔍', era: 1, sec: 4, title: '326 ppi', text: 'Apple calls a 326-pixel-per-inch screen a Retina display.' },
    { year: '2019', icon: '📖', era: 2, sec: 7, title: 'Folding phones', text: 'Folding phones with plastic covers go on sale (the first in late 2018).' },
    { year: '2020', icon: '🪟', era: 2, sec: 7, title: 'Ultra-thin glass', text: 'A folding phone with a cover glass about 30 µm thick.' }
  ];
/* figures */
  /* Figure: touch */
  mk('fig-ds9-touch', function (q) {
    var fx = 23, fy = 14, two = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ds9-x', 'Finger across', 2, 48, 0.5, fx, 'mm', function (v) { fx = v; draw(); }); sld(ctr, 'ds9-y', 'Finger down', 2, 28, 0.5, fy, 'mm', function (v) { fy = v; draw(); }); toggles(ctr, ['Second finger'], [two], function () { two = two ? 0 : 1; draw(); }); var out = readout(q);
    var NX = 11, NY = 7, P = 5, s = 3.6;
    function sig(x, y) { var v = Math.exp(-((x - fx) * (x - fx) + (y - fy) * (y - fy)) / (2 * s * s)); if (two) v += Math.exp(-((x - 40) * (x - 40) + (y - 8) * (y - 8)) / (2 * s * s)); return v; }
    function draw() {
      var c = C(), S = newSVG(w, q, 260, 'Signals at the crossings of a touch grid'), svg = S.svg, fs = S.fs, sc = Math.min((S.W - 40) / 52, 220 / 32), x0 = (S.W - 52 * sc) / 2, y0 = 10, i, j, X = function (x) { return x0 + (x + 1) * sc; }, Y = function (y) { return y0 + (y + 1) * sc; };
      box(svg, X(-1), Y(-1), 52 * sc, 32 * sc, c.raised, 1, c.border);
      for (i = 0; i < NX; i++) line(svg, X(i * P), Y(-1), X(i * P), Y(31), '#93c5fd', 1.5); for (j = 0; j < NY; j++) line(svg, X(-1), Y(j * P), X(51), Y(j * P), '#fca5a5', 1.5);
      var best = [0, 0, -1]; for (i = 0; i < NX; i++) for (j = 0; j < NY; j++) { var v = sig(i * P, j * P); if (Math.hypot(i * P - fx, j * P - fy) < 12 && v > best[2]) best = [i, j, v]; if (v > 0.02) el('circle', { cx: X(i * P), cy: Y(j * P), r: 2 + 9 * Math.min(1, v), fill: AMBER, 'fill-opacity': 0.75 }, svg); }
      var sx = 0, sy = 0, sw = 0; for (i = best[0] - 1; i <= best[0] + 1; i++) for (j = best[1] - 1; j <= best[1] + 1; j++) { if (i < 0 || j < 0 || i >= NX || j >= NY) continue; var u = sig(i * P, j * P); sx += u * i * P; sy += u * j * P; sw += u; }
      var ex = sx / sw, ey = sy / sw; el('circle', { cx: X(fx), cy: Y(fy), r: 4.5 * sc, fill: 'none', stroke: c.ink, 'stroke-width': 2, 'stroke-dasharray': '4 3' }, svg); if (two) el('circle', { cx: X(40), cy: Y(8), r: 4.5 * sc, fill: 'none', stroke: c.ink, 'stroke-width': 2, 'stroke-dasharray': '4 3' }, svg);
      line(svg, X(ex) - 7, Y(ey), X(ex) + 7, Y(ey), RED, 2.5); line(svg, X(ex), Y(ey) - 7, X(ex), Y(ey) + 7, RED, 2.5);
      out.innerHTML = 'The nearest crossing is ' + p2(Math.hypot(best[0] * P - fx, best[1] * P - fy)) + ' mm from the finger. Weighing the nine crossings around it puts the touch (red cross) <strong>' + p2(Math.hypot(ex - fx, ey - fy)) + ' mm</strong> from the true centre.' + (two ? ' The second finger shows up as a separate hill of signals, so both are seen at once.' : '') + NOTE + 'Electrodes 5 mm apart; blue lines send, red lines receive. Orange circles: the drop in charge at each crossing. Real phones also correct for noise, the screen’s own signals and water drops.</span>';
    }
    live(draw);
  });

  /* Figure: ppi */
  mk('fig-ds9-ppi', function (q) {
    var DEV = [['Phone', 460, 30], ['Tablet', 264, 40], ['Laptop', 220, 55], ['55-inch 4K TV', 80, 300], ['Old SD TV', 20, 300]], ppi = 460, d = 30, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, DEV.map(function (x) { return x[0]; }), function (i) { ppi = DEV[i][1]; d = DEV[i][2]; setR(ctr, 'ds9-p', ppi); setVal(ctr, 'ds9-p', ppi + ' ppi'); setR(ctr, 'ds9-d', d); setVal(ctr, 'ds9-d', d + ' cm'); set(i); draw(); }); set(0); sld(ctr, 'ds9-p', 'Pixels per inch', 20, 600, 1, ppi, 'ppi', function (v) { ppi = v; draw(); }); sld(ctr, 'ds9-d', 'Viewing distance', 10, 400, 1, d, 'cm', function (v) { d = v; draw(); }); var out = readout(q);
    function draw() {
      var ppd = ppi * d / 2.54 * Math.tan(rad(1)), am = 60 / ppd, c = C(), S = newSVG(w, q, 230, 'A slanted line drawn with pixels as the eye sees it'), svg = S.svg, fs = S.fs, k = 4, sz = Math.min(S.W - 40, 300), x0 = (S.W - sz) / 2, y0 = 10, pxs = am * k, n = Math.ceil(sz / pxs), i, fid = 'b' + Math.round(Math.random() * 1e9);
      var f = el('filter', { id: fid, x: '-10%', y: '-10%', width: '120%', height: '120%' }, el('defs', {}, svg)); el('feGaussianBlur', { stdDeviation: (0.5 * k).toFixed(2) }, f);
      box(svg, x0, y0, sz, 180, '#fff', 1, c.border); var g = el('g', { filter: 'url(#' + fid + ')' }, clipG(svg, x0, y0, sz, 180));
      for (i = 0; i < n; i++) { var yy = 90 + (i * pxs - sz / 2) * 0.35; var yq = Math.round(yy / pxs) * pxs; box(g, x0 + i * pxs, y0 + yq - pxs / 2 + 1, pxs + 0.3, Math.max(pxs, 1.5), '#111'); }
      txt(svg, S.W / 2, y0 + 200, 'a patch 1.25° wide, magnified, blurred as by a normal eye', { size: fs(9.5), fill: c.muted });
      out.innerHTML = '<strong>' + p2(ppd) + ' pixels per degree</strong>: each pixel spans ' + p2(am) + ' arcminutes. ' + (ppd >= 90 ? 'Even a very sharp eye sees a smooth line.' : ppd >= 60 ? 'A normal eye can no longer see the steps.' : ppd >= 40 ? 'A sharp-eyed viewer sees slight steps.' : 'The pixels are clearly visible.') + NOTE + 'One arcminute is drawn as ' + k + ' screen pixels, and the blur imitates the eye’s optics for a normal eye of about 1 arcminute acuity. How the patch looks on your own screen also depends on your screen and distance.</span>';
    }
    live(draw);
  });

  /* Figure: sun */
  mk('fig-ds9-sun', function (q) {
    var lx = 4, nits = 800, ri = 1, oled = 1, R = [['No coating (8%)', 0.08], ['Typical phone (4.5%)', 0.045], ['Anti-reflection (1.5%)', 0.015]], w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ds9-l', 'Light around you', 1, 5, 0.05, lx, '', function (v) { lx = v; draw(); }); sld(ctr, 'ds9-n', 'Screen brightness', 100, 3000, 50, nits, 'cd/m²', function (v) { nits = v; draw(); }); var set = buttons(ctr, R.map(function (r) { return r[0]; }), function (i) { ri = i; set(i); draw(); }); set(1); var set2 = buttons(ctr, ['LCD', 'OLED'], function (i) { oled = i; set2(i); draw(); }); set2(1); var out = readout(q);
    function draw() {
      var E = Math.pow(10, lx), rf = R[ri][1] * E / Math.PI, wt = nits + rf, bk = (oled ? 0 : nits / 1500) + rf, cr = wt / bk, c = C(), S = newSVG(w, q, 200, 'A page of text on a screen in surrounding light'), svg = S.svg, fs = S.fs, pw = Math.min(170, (S.W - 50) / 2), x0 = S.W / 2 - pw - 10;
      setVal(ctr, 'ds9-l', Math.round(E).toLocaleString('en-GB') + ' lux');
      var g = function (v) { var u = clamp(v / wt, 0, 1); return css([u, u, u]); };
      box(svg, x0, 12, pw, 150, g(wt), 1, c.border); txt(svg, x0 + pw / 2, 100, 'Aa', { size: 48, weight: 700, fill: g(bk) });
      box(svg, x0 + pw + 20, 12, pw, 150, g(bk), 1, c.border); txt(svg, x0 + pw * 1.5 + 20, 100, 'Aa', { size: 48, weight: 700, fill: g(wt) });
      txt(svg, S.W / 2, 186, 'light mode and dark mode, relative to the brightest white', { size: fs(9.5), fill: c.muted });
      out.innerHTML = 'At <strong>' + Math.round(E).toLocaleString('en-GB') + ' lux</strong> the screen reflects ' + Math.round(rf) + ' cd/m². White is ' + Math.round(wt) + ' cd/m², black ' + Math.round(bk) + ' cd/m²: a contrast of <strong>' + (cr > 1e4 ? 'more than 10,000' : p2(cr)) + ' : 1</strong>. ' + (cr < 3 ? 'Hard to read.' : cr < 10 ? 'Readable with effort.' : 'Easy to read.') + NOTE + 'Typical light: 300 to 500 lux indoors, about 10,000 outdoors on a cloudy day, up to 100,000 in direct sun. The LCD is given a native contrast of 1500 : 1.</span>';
    }
    live(draw);
  });

  /* Figure: bend */
  mk('fig-ds9-bend', function (q) {
    var lt = Math.log10(30), Rm = 2, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ds9-t', 'Thickness of the glass', 1, 2.85, 0.01, lt, '', function (v) { lt = v; draw(); }); sld(ctr, 'ds9-r', 'Radius of the fold', 0.5, 20, 0.1, Rm, 'mm', function (v) { Rm = v; draw(); }); var out = readout(q);
    function draw() {
      var t = Math.pow(10, lt), eps = t / 1000 / (2 * Rm), sig = 70e3 * eps, c = C(), S = newSVG(w, q, 230, 'A folded sheet of glass and the stretch of its outer surface'), svg = S.svg, fs = S.fs, cx = S.W / 2, cy = 60, rr = 20 + Rm * 6, th = Math.max(2, Math.min(rr * 0.8, t / 40)), col = sig < 700 ? GREEN : sig < 1500 ? AMBER : RED;
      setVal(ctr, 'ds9-t', Math.round(t) + ' µm');
      var path = 'M ' + (cx - rr - 120) + ' ' + (cy + rr * 2) + ' L ' + (cx - rr) + ' ' + (cy + rr * 2) + ' A ' + rr + ' ' + rr + ' 0 0 1 ' + (cx - rr) + ' ' + cy + ' L ' + (cx - rr - 120) + ' ' + cy; el('path', { d: path.replace(/(\d+\.\d)\d+/g, '$1'), fill: 'none', stroke: col, 'stroke-width': th, 'stroke-linecap': 'butt', transform: 'translate(' + (rr + 60) + ',0)' }, svg);
      txt(svg, cx, 216, 'thickness drawn ' + (t / 40 > th ? 'not ' : '') + 'roughly to scale with the radius', { size: fs(9.5), fill: c.muted });
      out.innerHTML = 'Glass <strong>' + Math.round(t) + ' µm</strong> thick folded around <strong>' + Rm.toFixed(1) + ' mm</strong>: its outer surface is stretched by <strong>' + (100 * eps).toFixed(eps < 0.01 ? 2 : 1) + '%</strong>, a stress of about <strong>' + p2(sig) + ' MPa</strong>. ' + (sig < 700 ? 'Strengthened thin glass can survive this many thousands of times.' : sig < 1500 ? 'Near the limit: it may survive a few folds, but not daily use.' : 'Far beyond what any glass survives. It would shatter.') + NOTE + 'Strain = thickness/(2 × radius); stress = 70 GPa × strain. The limits are rough: real ultra-thin glass is strengthened and protected by plastic films, and lifetimes depend on the folding test.</span>';
    }
    live(draw);
  });

  quiz([
    ['What does a phone touchscreen sense?', 'A drop in capacitance near the finger', 'Pressure', 'Heat', 'Light from the finger', 'A finger steals part of the electric field.'],
    ['Why can a phone find a finger more precisely than its 5 mm grid?', 'It weighs the signals of several crossings', 'The grid is invisible', 'It uses the camera', 'It guesses', 'Like finding the centre of a hill.'],
    ['Why does a glove usually stop a touchscreen from working?', 'It insulates the finger from the electric field', 'It is too soft', 'It is too warm', 'It reflects light', 'Special gloves have conductive fingertips.'],
    ['About how many pixels per degree match a normal eye?', 'About 60', 'About 6', 'About 600', 'About 6000', 'One arcminute per pixel.'],
    ['Why can many people not see 4K on a 55-inch TV from 3 metres?', 'HD already gives about 60 pixels per degree there', 'The TV is too dark', '4K is not real', 'The colours are the same', 'Sharpness depends on pixels per degree.'],
    ['Why does sunlight make screens hard to read?', 'Reflected light adds to black and white alike', 'The sun heats the pixels', 'The polariser fails', 'The touch sensor stops', 'Contrast collapses.'],
    ['How is phone cover glass strengthened?', 'Ion exchange puts its surface under compression', 'It is made thicker', 'It is mixed with plastic', 'It is cooled very fast only', 'Potassium replaces sodium.'],
    ['What is the surface strain of a sheet of thickness t bent to radius R?', 't/(2R)', 'R/t', 't × R', '2R/t', 'Thinner sheets bend more easily.'],
    ['Why do folding phones need ultra-thin glass?', 'Normal cover glass would be stretched far too much', 'For lighter phones', 'For brighter screens', 'For better touch', 'About 30 µm instead of 500 µm.'],
    ['Why does dark mode save power on an OLED phone?', 'Dark pixels use little current', 'The backlight dims', 'The processor slows down', 'It does not', 'An LCD saves almost nothing.']
  ]);
