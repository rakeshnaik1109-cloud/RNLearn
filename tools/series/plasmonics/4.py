title = 'Light Along a Surface'
summary = 'At the boundary between glass and metal light can creep along as a wave of electrons. It is shorter than free light, bound to the surface and very shy: one has to trick it into being.'
stand = 'In 1902 Robert Wood held a ruled metal mirror under a lamp and saw something that he counted among the most interesting problems he had ever met: from one colour to the next the brightness broke off. It took forty years to find out where the light had gone.'
tags = ['plasmonics', 'surface plasmons', 'waves', 'gratings', 'optics']
glance = (
 'what a surface plasmon is, why ordinary light cannot start one, which two tricks help, and how far it gets before it dies.',
 'Parts 1 and 2. <a href="polarised-light.html">Polarised Light</a> helps too.',
 'four interactive figures: the race of two waves, a prism that makes light vanish, a journey along the metal and a grating that swallows colours, plus six worked problems.')
sections = [
 ('The Missing Colours', '''
A diffraction grating is a mirror with many fine grooves. It spreads white light into a rainbow. The rainbow ought to change smoothly. But for one of Robert Wood’s gratings it had dark and bright <strong>bands</strong>, sharply cut, and they wandered when he turned the grating. They appeared only when the light was polarised across the grooves. Wood published the riddle in 1902 without a solution. [[wood1902]]

Lord Rayleigh found part of the answer: at certain angles one of the diffracted beams just grazes the surface. Ugo Fano added the missing part in 1941. [[fano1941]] The light does not only graze the metal. It is <strong>caught</strong> by it and runs along it as a surface wave. Its energy is then missing in the rainbow.

In 1957 Rufus Ritchie came upon the same wave from quite another direction. He calculated what happens when fast electrons shoot through a thin metal film, and found that they lose energy to swings that sit on the <strong>surface</strong>. [[ritchie1957]] Two years later Cedric Powell and John Swan measured just such losses in aluminium. [[powell1959]] It took a while until people realised that Wood’s bands and Ritchie’s swings were one and the same.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a riddle to a tool.', 'The points are in order but not to scale.')),
 ('A Wave Bound to the Border', '''
Imagine a metal surface with humps of electrons: here too many, there too few, like the troughs and crests on a lake. Field lines arch from the crests to the troughs, half in the air and half in the metal. If this pattern moves along, we have a <strong>surface plasmon polariton</strong>, half light, half moving charge.

It is possible only because the metal has a <strong>negative</strong> permittivity. The field that stands upright on the surface must change sign there. Only with a negative partner does this work out. That is also why only one polarisation is suitable, the one whose field pushes the electrons up and down.

On both sides the field dies away. In the metal after some 25 nanometres, outside after some hundred. The wave has nowhere to go but along the surface.''', None),
 ('Too Slow for Light', '''
At the same colour a surface plasmon has a <strong>shorter</strong> wavelength than free light. This sounds harmless but is the central difficulty. For light to turn into a plasmon, both must keep in step along the surface: crest on crest, trough on trough. However one tilts a beam in air, its crests on the surface always lie too far apart. Light in air cannot start a plasmon on a smooth metal. And conversely the plasmon cannot radiate. It is <strong>trapped</strong>.

The figure shows this as a race. For each photon energy the number of crests per micrometre is drawn. The line of light is straight. The curve of the plasmon lies to its right and bends away. Towards the blue the wave becomes ever shorter and slower.

One has to give the light a push. In glass its wavelength is a third shorter, so its crests lie closer together. If the light comes from the glass, the lines cross.''', ('disp', 'The race of two waves.', 'Tilt the beam. Does the light in glass keep in step with the plasmon on the other side of the metal?')),
 ('The Prism That Swallows Light', '''
In 1968 this was made use of twice. Andreas Otto held a silver surface very close under a glass prism. [[otto1968]] Erich Kretschmann and Heinz Raether did it more simply: they evaporated the metal <strong>directly onto the glass</strong>, about 50 nanometres thick. [[kretschmann1968]] The light comes through the glass, is totally reflected and just reaches through the thin film to the other side with its fringes. There it pushes the plasmon.

At almost every angle the film is a good mirror. But at <strong>one</strong> angle the light disappears. A black line appears in the reflected beam. The energy runs along the surface and ends as heat.

The thickness has to be right. If the film is too thick, the light does not get through to the other side. If it is too thin, the plasmon leaks back into the glass. At about 50 nanometres both match exactly, and the reflection falls to almost zero. This is one of the most beautiful effects in optics, and it can be shown with a laser pointer and a prism.''', ('prism', 'The black line.', 'Choose metal, colour and thickness and turn the angle. When does the light vanish completely?')),
 ('How Far Does It Get?', '''
A surface plasmon does not live long. Part of its field sits in the metal and heats it. On gold in red light it gets about <strong>10 micrometres</strong>, on silver several times as far, in the infrared up to a millimetre. For a cable this is hopeless. A glass fibre carries light over a hundred kilometres. On a chip, where everything is only a few micrometres apart, it could be enough.

This was the hope around the year 2000: circuits that calculate with plasmons, as small as electronics and as fast as light. A much-read overview of 2003 by William Barnes, Alain Dereux and Thomas Ebbesen carried it into the world. [[barnes2003]] Parts of it have come true, though not the computer. If the wave is bound tightly, it dies soon. If it is bound loosely, it goes far but takes up much space. In most cases <a href="../series/photonics-on-a-chip-series.html">silicon</a> does better.

The strength of surface plasmons lies elsewhere: in their <strong>sensitivity</strong>. Their field hugs the surface and feels everything that settles there. Part 7 makes use of it.''', ('range', 'The journey.', 'Choose a metal and a colour. How far does the wave travel, and how closely does it cling?')),
 ('Grooves and Holes', '''
Instead of a prism, grooves can give the push. A pattern with a period of, say, 600 nanometres adds one extra crest per groove to the light. If this makes the step fit, the plasmon starts. That was the secret of <strong>Wood’s gratings</strong>. The colour that has the right step at a given angle is missing from the reflection.

In 1998 Thomas Ebbesen and colleagues saw the reverse. They had punched tiny holes in a silver film, far smaller than the wavelength. [[ebbesen1998]] According to the old theory hardly any light should have come through. But at certain colours <strong>more</strong> passed through than fell on the holes. The array of holes catches the light as a surface wave, leads it to the holes and lets it out again on the other side. This was the starting shot for much of what is called plasmonics today.

The compact disc in your drawer has grooves with a period of 1.6 micrometres in aluminium. If you look at its colours through a polarising filter and tilt it, you do what Wood did.''', ('grating', 'A grating that swallows colours.', 'Choose the period and tilt the grating. Which colour is caught?')),
 ('Free Waves, Caught Waves', '''
So there are two kinds of plasmons. On a small particle the electrons swing on the spot, and light can start them directly, because a small thing has no fixed step. On a surface the swing runs along, and light needs help.

If we now bring two metal surfaces face to face, very close together, both ideas combine: a wave that runs and is squeezed at the same time. How narrow may the gap become?''', None)]
problems = [
 ('Index of the plasmon', 'The plasmon behaves as if it ran in a substance of index n = √(ε/(ε + 1)) (against air). What is it for silver at 633 nm with ε = −18?', '√(18/17) = 1.029. The wave is 3% shorter than in air.'),
 ('The angle in the prism', 'In glass of index 1.515 the light has to match this index: 1.515 × sin θ = 1.029. What is θ?', 'sin θ = 0.679, θ = 42.8°. That is just above the angle of total reflection (41.3°).'),
 ('With water', 'On gold at 633 nm (ε = −11.7) with water (ε = 1.77) the index is √(11.7 × 1.77/(11.7 − 1.77)). What angle results?', '√(20.7/9.93) = 1.444. sin θ = 0.953, θ = 72.4°.'),
 ('A grating', 'Light falls straight on a silver grating. The plasmon has the index 1.03. Which period catches 633 nm?', 'One extra crest per groove: period = 633/1.03 = 615 nm.'),
 ('How much is left?', 'A plasmon has a range of 10 µm (after which 37% is left). What share arrives after 30 µm?', 'e⁻³ = 5%.'),
 ('Fibre against metal', 'A glass fibre loses 0.2 dB per kilometre. How many kilometres does light travel in it before 37% is left (4.34 dB)?', '4.34/0.2 = 22 km. That is two billion times as far as 10 µm.')]
openq = [('How far can one push it?', 'With very smooth single crystals of silver and with bound modes in graphene at low temperatures, the ranges come close to the theoretical limit. For daily use this is still too costly.'), ('Can the loss be made up for?', 'With a laser material next to the metal, plasmons can be amplified. But that takes more energy than it brings.'), ('Are plasmons quantum particles?', 'Single photons keep their entanglement when they travel a short way as a plasmon. What one can make of it is being explored.')]
tryit = [('Get in step.', 'In Figure 3, find the angle at which the light in glass meets the plasmon.'), ('Make the light vanish.', 'In Figure 4, choose the thickness so that the reflection falls below 1%.'), ('Go far.', 'In Figure 5, look for the metal and the colour with the longest range.'), ('A disc and a filter.', 'Look at the rainbow of a compact disc through polarising sunglasses. Turn the glasses. Some colours change their brightness.')]
myths = [('Surface plasmons are light that shines on metal.', 'They are waves of light and electrons together and exist only at the border.'), ('One only has to shine brightly enough to start them.', 'It does not depend on the brightness but on the step. Without a prism, grooves or a tip nothing happens.'), ('Light cannot get through holes smaller than its wavelength.', 'It does so only poorly through a single hole. Through a regular pattern in metal it can be surprisingly much.'), ('Plasmons will replace electronics.', 'They lose too much for that. They are at home in sensors and at the smallest distances.')]
keys = ['At the border of a metal and an insulator a wave of light and charge can run.', 'It is shorter than free light. That is why light from air cannot start it.', 'A prism, a grating or a sharp tip helps it get in step.', 'With the right film thickness all light vanishes at one angle.', 'In visible light it gets some micrometres far. Tightly bound means short-lived.']
quiz_intro = 'Ten quick questions on surface plasmons.'
people = [
 ('Ugo Fano', '1912–2001<br>Italy, United States', 'Surface waves on gratings (1941)', 'Solved half of Wood’s riddle. A line shape in spectra also bears this name.'),
 ('Rufus Ritchie', '1924–2017<br>United States', 'Surface plasmons (1957)', 'Predicted them from the energy losses of fast electrons.'),
 ('Heinz Raether', '1909–1986<br>Germany', 'Light meets surface plasmon (1968)', 'The method with Erich Kretschmann is used in thousands of laboratories.'),
 ('Thomas Ebbesen', 'Norway, France', 'Light through tiny holes (1998)', 'Opened up a new field with an unexpected result.')]
REFS = {
 'wood1902': ref('Wood, R. W.', 1902, 'On a remarkable case of uneven distribution of light in a diffraction grating spectrum', '<em>Philosophical Magazine</em>, 4: 396–402.'),
 'fano1941': ref('Fano, U.', 1941, 'The theory of anomalous diffraction gratings and of quasi-stationary waves on metallic surfaces (Sommerfeld’s waves)', '<em>Journal of the Optical Society of America</em>, 31: 213–222.'),
 'ritchie1957': ref('Ritchie, R. H.', 1957, 'Plasma losses by fast electrons in thin films', '<em>Physical Review</em>, 106: 874–881.'),
 'powell1959': ref('Powell, C. J. &amp; Swan, J. B.', 1959, 'Origin of the characteristic electron energy losses in aluminum', '<em>Physical Review</em>, 115: 869–875.'),
 'otto1968': ref('Otto, A.', 1968, 'Excitation of nonradiative surface plasma waves in silver by the method of frustrated total reflection', '<em>Zeitschrift für Physik</em>, 216: 398–410.'),
 'kretschmann1968': ref('Kretschmann, E. &amp; Raether, H.', 1968, 'Radiative decay of non radiative surface plasmons excited by light', '<em>Zeitschrift für Naturforschung A</em>, 23: 2135–2136.'),
 'ebbesen1998': ref('Ebbesen, T. W., Lezec, H. J., Ghaemi, H. F., Thio, T. &amp; Wolff, P. A.', 1998, 'Extraordinary optical transmission through sub-wavelength hole arrays', '<em>Nature</em>, 391: 667–669.'),
 'barnes2003': ref('Barnes, W. L., Dereux, A. &amp; Ebbesen, T. W.', 2003, 'Surface plasmon subwavelength optics', '<em>Nature</em>, 424: 824–830.')}
glossary = [
 G('Surface plasmon polariton', 'A wave of light and moving charge bound to the border between a metal and an insulator.', 'surface plasmon polaritons', 'SPP'),
 G('Extraordinary optical transmission', 'The passing of more light through an array of tiny holes in a metal than falls on the holes.')]
