title = 'Nuclei That Answer'
summary = 'In a strong magnet the nuclei of hydrogen answer to radio waves. Their tone tells which neighbours they have, and from this one gets the shape of molecules and pictures of the inside of the body.'
stand = 'In the winter of 1945 three physicists in Boston put a block of paraffin into a magnet and listened to it with a radio. After hours of silence it answered.'
tags = ['spectroscopy', 'nmr', 'magnetism', 'chemistry', 'medicine']
glance = (
 'why atomic nuclei turn like tops, how one struck bell of a molecule gives its whole spectrum, how neighbours split a line, and where the grey tones of an MRI image come from.',
 'Part 5. Spin is explained in <a href="spin-and-magnetism.html">Spin and Magnetism</a>.',
 'four interactive figures: nuclei in a magnet, a ringing sample, the spectrum of alcohol and a slice through a head, plus six worked problems.')
sections = [
 ('A Block of Paraffin', '''
Edward Purcell, Henry Torrey and Robert Pound had spent the war building radar. Now they borrowed a magnet and on several evenings tested an idea. The nuclei of <strong>hydrogen</strong> are tiny magnets. In a strong field they should swallow radio waves of quite a definite frequency. In December 1945 the needle moved. [[purcell1946]]

At almost the same time Felix Bloch, William Hansen and Martin Packard succeeded in California in another way: they heard the nuclei <strong>transmit</strong>. [[bloch1946]] Both groups had only wanted to measure how strong these small magnets are.

Then something annoying happened. The value depended on which <strong>molecule</strong> the nucleus was sitting in. For physicists this was a nuisance. For chemists it was the beginning of the most powerful tool they have. And whoever has lain in an MRI tube has had their own hydrogen nuclei answer to radio waves.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From paraffin to the picture of a brain.', 'The points are in order but not to scale.')),
 ('Tops in a Magnet', '''
A hydrogen nucleus, a single proton, behaves as if it were spinning. In a magnetic field it does not simply point along it like a compass needle, but <strong>circles</strong> round it, like a tilted top. The frequency depends only on the field: 42.6 million turns a second for each <strong>tesla</strong>. In a hospital magnet of 1.5 tesla this is 64 megahertz, not far below FM radio.

The nucleus has two states, with the field or against it. The difference in energy is ridiculously small, a hundred thousand times smaller than the movement of warmth. So almost equally many are in each. In a hospital magnet the surplus along the field is about <strong>five in a million</strong>. All others cancel each other.

These few are everything one can hear. It works only because a drop of water has more than a thousand million million million protons. And it explains why the magnets have to be so strong: a larger field means more surplus and a higher frequency, so more signal.''', ('field', 'Nuclei in a magnet.', 'Raise the field. How do frequency and surplus grow?')),
 ('Struck Like a Bell', '''
In the early days one turned the field slowly and waited for one line after another. Richard Ernst and Weston Anderson had a better idea in 1966, the same as with the moving mirror in Part 5. [[ernst1966]]

A short, strong radio <strong>pulse</strong> tips all nuclei at once. Then one switches it off and listens. Each group circles at its own frequency and induces a tiny voltage in a coil, for a second or so, until they come out of step. The signal is the sum of all tones, like the sound of a struck bell. The Fourier transform sorts them.

A single stroke takes a second. If that is too faint, one repeats it and <strong>adds up</strong>. The signal grows with the number, the noise only with its square root. A hundred strokes thus make it ten times clearer. This is how one hears rare nuclei too, such as the one in ninety carbon atoms that has a spin.''', ('ring', 'The ringing sample.', 'Strike the sample once or often. How long must it ring for fine lines?')),
 ('What the Neighbours Betray', '''
In 1951 James Arnold, Srinivas Dharmatti and Martin Packard looked at ordinary <strong>alcohol</strong> and found three lines instead of one, with the areas 1, 2 and 3. [[arnold1951]] One proton in OH, two in CH₂, three in CH₃. One could read the structure of the molecule off the paper!

The electrons around a nucleus <strong>shield</strong> it a little from the field. How much depends on the neighbours: oxygen pulls electrons away, and the nucleus feels more. This shift is given in <strong>millionths</strong>, so that it is the same in every magnet.

If one looks more closely, the lines split up. The CH₃ becomes three, the CH₂ four. The reason is that the nuclei feel each other through the bonds. Two neighbours can point both up, one up and one down, or both down: three possibilities, so three lines. One line more than there are neighbours. In this way each group tells who sits <strong>beside</strong> it.''', ('split', 'The spectrum of alcohol.', 'Raise the field from the first instruments to the latest. What stays, and what becomes clearer?')),
 ('Molecules in Their Natural Shape', '''
With larger molecules thousands of lines overlap. So one strikes twice with a pause in between, and plots the result as a <strong>map</strong>. Points off the diagonal show which nuclei know each other: through bonds or simply because they lie close, less than half a nanometre apart.

If one collects enough such distances, only one <strong>shape</strong> is left that fits them all. Kurt Wüthrich and his group in Zurich solved the structure of a small protein from bull semen in this way in 1985. [[williamson1985]] Until then one had needed crystals and X-rays. In a magnet proteins swim in water as in a cell and can be watched as they move.

Above a certain size the lines become too broad. There X-rays and electron microscopes are better. More in <a href="molecules-in-ice.html">Molecules in Ice</a>.''', None),
 ('A Picture of the Body', '''
If the frequency depends on the field, one can make the field <strong>different</strong> at each place. Then the frequency tells where a nucleus is. Paul Lauterbur published this in 1973 with a picture of two tubes of water. [[lauterbur1973]] His paper had first been rejected. From it came magnetic resonance imaging, which needs no X-rays.

The human body is mostly water, so one would expect an even grey. But the nuclei <strong>forget</strong> at different speeds. After a pulse they align again with the field, in fat quickly, in brain fluid slowly. This is T₁. And they come out of step, in firm tissue quickly, in fluid slowly. This is T₂.

By choosing when one strikes again and when one listens, one decides what is bright. With one setting fat shines, with another every swelling and every inflammation. The same head gives <strong>quite different</strong> pictures, and radiologists always look at several.''', ('mri', 'A slice through a head.', 'Change the two times. When is the fluid black, and when white?'))]
problems = [
 ('Frequency', 'What is the frequency of protons at 3 tesla?', '3 × 42.58 = 127.7 MHz.'),
 ('Surplus', 'The surplus, as a share of all nuclei, is about hf/(2kT). How large is it at 1.5 tesla and 37 °C?', 'hf = 6.63 × 10⁻³⁴ × 63.9 × 10⁶ = 4.23 × 10⁻²⁶ J. 2kT = 8.56 × 10⁻²¹ J. The ratio is 4.9 × 10⁻⁶, about 5 in a million.'),
 ('Shift in hertz', 'Two lines lie 2.5 millionths apart. How far is this at 60 MHz and at 600 MHz?', '150 Hz and 1,500 Hz.'),
 ('How many lines?', 'A proton has six equal neighbours. Into how many lines does it split?', '6 + 1 = 7.'),
 ('Patience', 'A spectrum needs a signal ten times clearer. How many times longer must one measure?', '10² = 100 times.'),
 ('Fluid black', 'To make a tissue with T₁ = 4 s disappear, one inverts everything and waits until its signal passes zero, after T₁ × ln 2. How long is this?', '4 × 0.693 = 2.8 s.')]
openq = [('Can the surplus be made larger?', 'With tricks from electrons or lasers it can be raised ten thousandfold for a short time. This makes it possible to follow single substances in the body.'), ('Does it work without a large magnet?', 'Very sensitive sensors hear nuclei even in the Earth’s field. The pictures are still coarse, but the devices are cheap and open.'), ('What exactly does brain imaging measure?', 'It sees changes in blood oxygen, not nerve signals. How closely the two are linked is still being studied.')]
tryit = [('Compare nuclei.', 'In Figure 3, switch from hydrogen to carbon.'), ('Listen briefly.', 'In Figure 4, shorten the listening time until lines merge.'), ('Go back to 1951.', 'In Figure 5, set the lowest field and the poorest magnet.'), ('Turn it round.', 'In Figure 6, find a setting in which the fluid is the brightest.')]
myths = [('Nuclear magnetic resonance is radioactive.', 'The nuclei stay as they are. They only turn in the field.'), ('In a magnet all nuclei align.', 'Almost as many point against it. The surplus is a few in a million.'), ('MRI uses X-rays.', 'It uses radio waves and magnetic fields.'), ('White in the picture always means illness.', 'It depends on the settings chosen.')]
keys = ['Nuclei circle in a magnetic field at a frequency that depends only on the field and the kind of nucleus.', 'A short pulse strikes them all, and the Fourier transform sorts the tones.', 'Electrons shield the nucleus. The shift tells the group, the splitting tells the neighbours.', 'Distances between nuclei give the shape of a protein in water.', 'In MRI the place is written in the frequency, and contrast comes from forgetting.']
quiz_intro = 'Ten quick questions on answering nuclei.'
people = [
 ('Edward Purcell', '1912–1997<br>United States', 'Resonance in paraffin (1945)', 'Also discovered the radio line of hydrogen in space.'),
 ('Felix Bloch', '1905–1983<br>Switzerland, United States', 'Nuclei that transmit (1946)', 'Shared the Nobel Prize in Physics with Purcell in 1952.'),
 ('Richard Ernst', '1933–2021<br>Switzerland', 'Pulse and Fourier transform (1966)', 'Collected and restored paintings from Tibet.'),
 ('Paul Lauterbur', '1929–2007<br>United States', 'The first image (1973)', 'Shared the Nobel Prize in Medicine with Peter Mansfield in 2003.')]
REFS = {
 'purcell1946': ref('Purcell, E. M., Torrey, H. C. &amp; Pound, R. V.', 1946, 'Resonance absorption by nuclear magnetic moments in a solid', '<em>Physical Review</em>, 69: 37–38.'),
 'bloch1946': ref('Bloch, F., Hansen, W. W. &amp; Packard, M.', 1946, 'Nuclear induction', '<em>Physical Review</em>, 69: 127.'),
 'arnold1951': ref('Arnold, J. T., Dharmatti, S. S. &amp; Packard, M. E.', 1951, 'Chemical effects on nuclear induction signals from organic compounds', '<em>Journal of Chemical Physics</em>, 19: 507.'),
 'ernst1966': ref('Ernst, R. R. &amp; Anderson, W. A.', 1966, 'Application of Fourier transform spectroscopy to magnetic resonance', '<em>Review of Scientific Instruments</em>, 37: 93–102.'),
 'lauterbur1973': ref('Lauterbur, P. C.', 1973, 'Image formation by induced local interactions: examples employing nuclear magnetic resonance', '<em>Nature</em>, 242: 190–191.'),
 'williamson1985': ref('Williamson, M. P., Havel, T. F. &amp; Wüthrich, K.', 1985, 'Solution conformation of proteinase inhibitor IIA from bull seminal plasma by ¹H nuclear magnetic resonance and distance geometry', '<em>Journal of Molecular Biology</em>, 182: 295–315.')}
glossary = [
 G('Chemical shift', 'The small change in the resonance of a nucleus caused by the electrons around it. It is given in millionths and tells the chemical group.', 'chemical shifts'),
 G('Free induction decay', 'The fading signal of nuclei after a radio pulse. Its Fourier transform is the spectrum.'),
 G('Magnetic resonance imaging', 'Pictures of the inside of the body from the radio signals of hydrogen nuclei in a magnetic field that differs from place to place.', 'MRI')]
