  var ERAS = [{ name: 'Organic light', color: '#7c3aed' }, { name: 'Efficiency', color: '#0d9488' }, { name: 'Products', color: '#d97706' }];
  var EVENTS = [
    { year: '1953', icon: '🧫', era: 0, sec: 1, title: 'Glowing dyes', text: 'André Bernanose sees organic dyes in cellulose films glow under high voltage.' },
    { year: '1963', icon: '💎', era: 0, sec: 1, title: 'Anthracene', text: 'Martin Pope makes an organic crystal glow at hundreds of volts.' },
    { year: '1987', icon: '🟢', era: 0, sec: 1, title: 'Kodak', text: 'Tang and Van Slyke make a bright two-layer OLED working below 10 V.' },
    { year: '1990', icon: '🧴', era: 0, sec: 1, title: 'Polymer LEDs', text: 'Friend’s group in Cambridge makes a plastic glow.' },
    { year: '1998', icon: '⚛️', era: 1, sec: 3, title: 'Phosphorescence', text: 'Baldo, Forrest, Thompson and colleagues let triplets glow.' },
    { year: '2007', icon: '📺', era: 2, sec: 5, title: 'First OLED TV', text: 'Sony’s XEL-1, 11 inches and 3 mm thick.' },
    { year: '2010', icon: '📱', era: 2, sec: 5, title: 'OLED phones', text: 'Samsung’s Galaxy S brings OLED to a mass-market phone.' },
    { year: '2012', icon: '♨️', era: 1, sec: 3, title: 'TADF', text: 'Adachi’s group recycles triplets with heat instead of heavy metals.' },
    { year: '2013', icon: '⬜', era: 2, sec: 5, title: 'White OLED TV', text: 'LG sells 55-inch OLED TVs with white subpixels and colour filters.' },
    { year: '2022', icon: '🔷', era: 2, sec: 5, title: 'QD-OLED', text: 'Blue OLEDs and quantum dots combine in TVs and monitors.' }
  ];
/* figures */
  /* Figure: eqe */
  mk('fig-ds8-eqe', function (q) {
    var E = [['Fluorescent', 0.25], ['Phosphorescent', 1], ['TADF', 0.95]], ei = 0, plq = 0.9, n = 1.75, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, E.map(function (e) { return e[0]; }), function (i) { ei = i; set(i); draw(); }); set(0); sld(ctr, 'ds8-p', 'Molecules that glow when excited', 50, 100, 1, 90, '%', function (v) { plq = v / 100; draw(); }); sld(ctr, 'ds8-n', 'Refractive index of the layers', 1.4, 2.0, 0.05, n, '', function (v) { n = v; draw(); }); var out = readout(q);
    function draw() {
      var out1 = 1 / (2 * n * n), st = [['electrons in', 100, c0()], ['excitons formed', 100, PURPLE], ['excitons that can glow', 100 * E[ei][1], PURPLE], ['photons made', 100 * E[ei][1] * plq, AMBER], ['photons that escape', 100 * E[ei][1] * plq * out1, GREEN]], c = C(), S = newSVG(w, q, 250, 'Steps from electrons to photons in an OLED'), svg = S.svg, fs = S.fs, x0 = S.W < 560 ? 150 : 210, x1 = S.W - 60; function c0() { return '#64748b'; }
      st.forEach(function (s, i) { var y = 12 + i * 46; txt(svg, x0 - 8, y + 19, s[0], { size: fs(10), fill: c.ink2, anchor: 'end' }); box(svg, x0, y, Math.max(2, (x1 - x0) * s[1] / 100), 28, s[2], 0.8); txt(svg, x0 + (x1 - x0) * s[1] / 100 + 6, y + 19, p2(s[1]), { size: fs(10), fill: c.ink, anchor: 'start' }); });
      out.innerHTML = 'External efficiency: <strong>' + p2(st[4][1]) + '%</strong> of electrons give a photon outside. ' + (ei === 0 ? 'Three quarters of the excitons are triplets and are lost as heat.' : ei === 1 ? 'A heavy metal atom lets the triplets glow too.' : 'Triplets turn back into singlets with a little heat and then glow.') + ' Only ' + Math.round(100 * out1) + '% of the light escapes layers with an index of ' + n.toFixed(2) + '.' + NOTE + 'Assumes every electron meets a hole. Real phone OLEDs reach about 20 to 30% with phosphorescent red and green; extraction tricks and tilted molecules can raise the share that escapes.</span>';
    }
    live(draw);
  });

  /* Figure: pixel */
  mk('fig-ds8-pixel', function (q) {
    var sg = 0.1, vd = 2, comp = 0, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ds8-s', 'Spread of thresholds', 0, 0.3, 0.01, sg, 'V', function (v) { sg = v; draw(); }); sld(ctr, 'ds8-v', 'Grey level (voltage above threshold)', 0.3, 3, 0.05, vd, 'V', function (v) { vd = v; draw(); }); toggles(ctr, ['Threshold compensation'], [comp], function () { comp = comp ? 0 : 1; draw(); }); var out = readout(q);
    var NX = 16, NY = 8, G = [], r = warm(11), i; for (i = 0; i < NX * NY; i++) G.push(gauss(r));
    function draw() {
      var c = C(), S = newSVG(w, q, 10 + NY * Math.min(28, ((w.clientWidth || 700) - 40) / NX) + 34, 'A patch of OLED pixels driven with the same signal'), svg = S.svg, fs = S.fs, cs = Math.min(28, (S.W - 40) / NX), x0 = (S.W - cs * NX) / 2, L = [], ref = vd * vd, k;
      for (k = 0; k < NX * NY; k++) { var e = comp ? sg * G[k] * 0.05 : sg * G[k], v = Math.max(0, vd - e), lum = v * v / ref; L.push(lum); }
      var mx = 0, mn = 9; L.forEach(function (l, k) { mx = Math.max(mx, l); mn = Math.min(mn, l); var g = clamp(0.5 * l, 0, 1); tile(svg, x0 + (k % NX) * cs, 10 + Math.floor(k / NX) * cs, cs - 1, cs - 1, css([g, g, g])); });
      txt(svg, S.W / 2, 10 + NY * cs + 18, 'every pixel is sent the same grey', { size: fs(10), fill: c.ink2 });
      out.innerHTML = 'Brightness ranges from <strong>' + Math.round(100 * mn) + '%</strong> to <strong>' + Math.round(100 * mx) + '%</strong> of the intended value. ' + (mx - mn > 0.1 ? 'The patch looks blotchy: <strong>mura</strong>. Dark greys suffer most, because a small error is a large part of a small voltage.' : 'The patch looks even.') + NOTE + 'Drive current I = k(V − V<sub>th</sub>)² with thresholds that vary randomly from pixel to pixel. Compensation, as in phone pixel circuits with six or seven transistors, removes about 95% of the variation here.</span>';
    }
    live(draw);
  });

  /* Figure: layouts */
  mk('fig-ds8-layouts', function (q) {
    var K = ['RGB stripe', 'PenTile (RGBG)', 'Diamond', 'White + RGB (TV)'], k = 0, w = div('', q), ctr = div('fig-controls', q), set = buttons(ctr, K, function (i) { k = i; set(i); draw(); }); set(0); var out = readout(q);
    function draw() {
      var c = C(), S = newSVG(w, q, 230, 'Arrangement of subpixels on OLED screens'), svg = S.svg, fs = S.fs, cs = Math.min(48, (S.W - 40) / 6), x0 = (S.W - 6 * cs) / 2, y0 = 12, i, j, R = '#ef4444', Gc = '#22c55e', B = '#3b82f6', Wc = '#f8fafc';
      box(svg, x0, y0, 6 * cs, 4 * cs, '#0b0b0f');
      for (i = 0; i < 6; i++) for (j = 0; j < 4; j++) {
        var x = x0 + i * cs, y = y0 + j * cs;
        if (k === 0) [R, Gc, B].forEach(function (col, m) { box(svg, x + m * cs / 3 + 2, y + 3, cs / 3 - 4, cs - 6, col); });
        if (k === 1) { box(svg, x + 2, y + 3, cs / 2 - 4, cs - 6, (i + j) % 2 ? B : R); box(svg, x + cs / 2 + 3, y + cs * 0.2, cs / 2 - 6, cs * 0.6, Gc); }
        if (k === 2) { var cx = x + cs / 2, cy = y + cs / 2, a = cs * 0.32; shape(svg, [[cx, cy - a], [cx + a, cy], [cx, cy + a], [cx - a, cy]], { fill: (i + j) % 2 ? B : R }); el('circle', { cx: x + cs, cy: y + cs, r: cs * 0.16, fill: Gc }, svg); }
        if (k === 3) [R, Gc, B, Wc].forEach(function (col, m) { box(svg, x + m * cs / 4 + 2, y + 3, cs / 4 - 4, cs - 6, col); });
      }
      txt(svg, S.W / 2, y0 + 4 * cs + 18, '6 × 4 pixels, enlarged', { size: fs(10), fill: c.ink2 });
      out.innerHTML = ['Three subpixels per pixel in stripes, as on most LCDs. <strong>3</strong> subpixels per pixel.', 'Every pixel has a green subpixel, but red and blue alternate, so each pixel shares them with a neighbour. <strong>2</strong> subpixels per pixel: fewer holes in the evaporation mask for the same sharpness in green.', 'A diamond-shaped variant of the same idea, used in many phones. Larger blue subpixels age more slowly.', 'All four subpixels are the same white OLED; filters make red, green and blue, and the fourth stays white for brightness. <strong>4</strong> subpixels per pixel.'][k] + NOTE + 'Simplified drawings. Real layouts differ between makers and models.</span>';
    }
    live(draw);
  });

  /* Figure: burn */
  mk('fig-ds8-burn', function (q) {
    var hrs = 5000, br = 100, w = div('', q), ctr = div('fig-controls', q); sld(ctr, 'ds8-h', 'Hours with a fixed logo', 0, 20000, 250, hrs, 'h', function (v) { hrs = v; draw(); }); sld(ctr, 'ds8-b', 'Brightness of the logo', 20, 100, 5, br, '%', function (v) { br = v; draw(); }); var out = readout(q);
    var TAU = [60000, 90000, 20000];
    function age(t, l) { return TAU.map(function (tau) { var tt = tau * Math.pow(1 / Math.max(l, 0.01), 1.7); return Math.exp(-Math.pow(t / tt, 0.7)); }); }
    function draw() {
      var lg = age(hrs, br / 100), bg = age(hrs, 0.2), c = C(), S = newSVG(w, q, 220, 'A grey picture on a screen with an aged logo area'), svg = S.svg, fs = S.fs, ww = Math.min(S.W - 40, 420), hh = ww * 0.45, x0 = (S.W - ww) / 2, grey = 0.18;
      box(svg, x0, 10, ww, hh, css(bg.map(function (v) { return grey * v; })), 1, c.border);
      var lx = x0 + ww * 0.72, ly = 10 + hh * 0.12, lw = ww * 0.2, lh = hh * 0.22; box(svg, lx, ly, lw, lh, css(lg.map(function (v) { return grey * v; })));
      txt(svg, S.W / 2, 10 + hh + 20, 'the screen showing plain grey', { size: fs(10), fill: c.ink2 });
      var d = lg.map(function (v, i) { return v / bg[i]; }), worst = Math.min.apply(null, d);
      out.innerHTML = 'After <strong>' + hrs.toLocaleString('en-GB') + ' hours</strong> the logo area gives red ' + Math.round(100 * d[0]) + '%, green ' + Math.round(100 * d[1]) + '% and blue ' + Math.round(100 * d[2]) + '% of the light of the rest of the screen. ' + (1 - worst > 0.03 ? 'A ghost of the logo is visible, slightly yellow because blue has aged most.' : 'The difference is too small to notice.') + NOTE + 'Illustrative ageing model: the rest of the screen shows pictures with 20% average brightness. Ageing speeds up with brightness to the power 1.7. Real TVs compensate by driving worn subpixels harder.</span>';
    }
    live(draw);
  });

  quiz([
    ['What did Tang and Van Slyke achieve in 1987?', 'A bright OLED working below 10 volts', 'The first LCD', 'A blue LED', 'A plasma screen', 'Two very thin organic layers.'],
    ['Why can an OLED show true black?', 'Black pixels are simply switched off', 'It has a black filter', 'Its backlight is very dark', 'Its polariser blocks everything', 'There is no backlight.'],
    ['What fraction of excitons are singlets?', 'One quarter', 'One half', 'Three quarters', 'All', 'Three of the four spin combinations are triplets.'],
    ['What did phosphorescent emitters change?', 'They let triplet excitons give light too', 'They made OLEDs cheaper', 'They removed the need for transistors', 'They made blue last longer', 'Heavy metals mix the spin states.'],
    ['Why does most light stay inside an OLED?', 'It is trapped by total internal reflection', 'The cathode absorbs it', 'The colour filter blocks it', 'It turns into electricity', 'Only about a fifth escapes.'],
    ['Why does each OLED pixel need a drive transistor?', 'OLEDs need a steady current for the whole frame', 'To make colour', 'To store the picture', 'To cool the pixel', 'Brightness is proportional to current.'],
    ['What is mura?', 'Blotchy unevenness in brightness', 'A subpixel layout', 'A kind of OLED molecule', 'A Japanese TV brand', 'Often caused by uneven transistor thresholds.'],
    ['Why do PenTile screens use fewer red and blue subpixels?', 'The eye sees fine detail mainly in green', 'Red and blue are expensive', 'They age too fast', 'For brighter white', 'Fewer holes in the mask, same sharpness.'],
    ['How do LG’s OLED TVs make colour?', 'White OLEDs with colour filters', 'Separate red, green and blue OLEDs', 'Quantum dots', 'A backlight', 'Plus a fourth white subpixel.'],
    ['Which colour of OLED ages fastest?', 'Blue', 'Red', 'Green', 'All the same', 'Its photons carry the most energy.']
  ]);
