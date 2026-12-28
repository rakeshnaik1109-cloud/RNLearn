title = 'The Flat Lens'
summary = 'A layer thinner than a hair, covered with millions of tiny pillars, can bend light like a curved lens. It started with gold and today it often consists of glass and is found in phones.'
stand = 'A lens is thick in the middle, because light has to be delayed there. But a wave forgets every full turn. Whoever takes this seriously can throw almost all the glass away.'
tags = ['metasurfaces', 'plasmonics', 'lenses', 'holograms', 'optics']
glance = (
 'how to bend light with a flat surface, how a pillar delays it, why colours are difficult, and what has become of plasmonics.',
 'Part 9. Helpful: <a href="light-along-a-surface.html">Part 4</a> on gratings.',
 'four interactive figures: a surface that steers, a pillar that delays, a flat lens and a hologram, plus six worked problems.')
sections = [
 ('Throwing the Glass Away', '''
What does a lens do? It delays light. In the middle, where it is thick, it does so for longer than at the edge. In this way all the waves arrive at the focus <strong>in step</strong>. In 1822 Augustin-Jean Fresnel had to build lenses for lighthouses that no one could have cast or carried in one piece. He noticed that only the slope of the surface counts, cut the lens into rings and pushed them down flat.

One can go further. A wave repeats after every full turn. Whether it is delayed by one turn or by a hundred makes no difference, at least for a single colour. So one never needs more than <strong>one</strong> turn of delay, and for that a layer about as thick as the wavelength is enough.

If one builds this layer out of small antennas that each delay as much as is wanted, one has a <strong>metasurface</strong>. In 2011 Nanfang Yu, Federico Capasso and colleagues at Harvard showed this with V-shaped strips of gold. [[yu2011]] It was the point at which plasmonics gave optics a new form. But the idea has older roots, and gold did not remain.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From the lighthouse to the phone.', 'The points are in order but not to scale.')),
 ('A New Law of Refraction', '''
Imagine a surface on which each place delays light a little more than its neighbour. A straight wave comes in, and behind it the crests lie at a slant. The light goes off <strong>at an angle</strong>, although the surface is flat and the light came straight.

The law of refraction gets an extra term for it: the slope of the phase along the surface. If the delay grows by one full turn over a length Λ, straight light turns by the angle whose sine is λ/Λ. The antennas have to stand closer than a wavelength, otherwise light leaks away in further directions, as with any grating.

The gold strips of 2011 are shaped so that they can swing in <strong>two</strong> ways, along the V and across it. By angle and length one sets the delay from zero to a full turn. Around 2001 Ze’ev Bomzon, Erez Hasman and others in Haifa had used another method, small gratings turned from place to place. There the <strong>angle</strong> alone sets the phase. [[bomzon2001]]''', ('bend', 'The surface steers.', 'Choose how quickly the delay grows along the surface. Where does the light go?')),
 ('Pillars Instead of Gold', '''
Gold antennas had two weaknesses. They swallow light, and a single thin layer of them turns only a small part of it, at most a quarter in the simplest case. The answer was to give up metal. In 1998 Philippe Lalanne and colleagues in France had already etched tiny <strong>pillars</strong> of titanium dioxide and used them to steer light. A review tells of this early time. [[lalanne2017]]

A pillar is a short light guide. If it is wide, the light runs mostly inside the material and is slowed down much. If it is narrow, the light runs mostly in the air beside it and is hardly slowed. All pillars are equally tall, only their <strong>width</strong> differs. For a chip factory that is ideal, for it can print any pattern on a flat surface but only one height.

In 2015 Amir Arbabi, Andrei Faraon and colleagues showed with silicon pillars that this lets more than 85% of infrared light through and controls its polarisation as well. [[arbabi2015]] Another way uses discs in which an electric and a magnetic resonance fall together, so that nothing is reflected. [[decker2015]]''', ('pillar', 'Width makes delay.', 'Change the width and height of the pillar. Do the widths reach a full turn?')),
 ('The Lens and Its Colours', '''
Now for the lens. For each place one calculates how much longer the way to the focus is than from the middle, throws away the full turns and puts down the pillar that makes up the rest. In 2016 Mohammadreza Khorasaninejad and colleagues built such <strong>metalenses</strong> from titanium dioxide, 600 nanometres tall. They focused visible light to spots about as small as the wavelength, as well as a very good microscope objective. [[khorasaninejad2016]]

But for <strong>one</strong> colour. Throwing away full turns takes its revenge: one turn has a different length for each colour. Blue light is focused farther away than red, the reverse of a glass lens and much more strongly. A lens for photographs is not yet made in this way.

There are ways out. If the pillars not only delay but do so differently for different colours, one can balance it. In 2018 Wei Ting Chen and colleagues showed a lens that holds its focus from 470 to 670 nanometres. [[chen2018]] It was a fraction of a millimetre wide, because the needed pillars become too tall for large lenses.''', ('focus', 'A flat lens at work.', 'Change the colour. Where does the focus go? Then reduce the number of delays.')),
 ('Pictures from Pillars', '''
A surface that gives each place its own delay can do more than focus. It can turn a laser beam into any <strong>picture</strong>. For this one has to calculate which pattern of delays makes the picture. A clever way goes to and fro: from the picture back to the surface, there keep only the phase, again to the picture, there keep only the brightness, and so on. After some rounds it fits.

In 2015 Guoxing Zheng, Shuang Zhang and colleagues made such a <strong>hologram</strong> of gold rods on a mirror that sent 80% of the light into the picture. [[zheng2015]] Rods of the same size, turned differently.

And colour itself can be printed. In 2012 Karthik Kumar, Joel Yang and others in Singapore printed a picture with tiny silver and gold discs on pillars, with 100,000 points per inch. Each colour point was only 250 nanometres wide, as small as the resolution of light permits at all. [[kumar2012]] It contains no dye. It is the red of the Lycurgus cup, set down one point at a time.''', ('holo', 'A picture out of nothing but delay.', 'Let the computer go to and fro. How many rounds and how many kinds of pillars does it take?')),
 ('What Remains of Plasmonics', '''
Look back at the way we have come. It began with gold in glass and electrons that swing together. From that followed colour through shape, light along a surface, gaps a molecule wide, a whisper made audible, a balance for proteins, heat on the smallest scale, and materials no one had ever dug up.

Some of it is <strong>in daily use</strong>: test strips, instruments in drug laboratories, writing heads in hard drives. Flat optics without metal has been working since 2022 in small sensors that measure distances, in phones and other devices. Other things, such as optical computers of plasmons or cloaks, turned out harder than hoped, and the reason was always the same: electrons in metal rub.

What remains is a simple insight. Light can be made <strong>small</strong>, if one gives it electrons as partners. That costs something. Where a short distance is enough, it is worth it. If you want to see how one makes such structures, read on with <a href="../series/seeing-the-very-small-series.html">Seeing the Very Small</a>, and if you want to guide light without metal, with <a href="../series/photonics-on-a-chip-series.html">Photonics on a Chip</a>.''', None)]
problems = [
 ('A surface that steers', 'The delay grows by a full turn over 2 µm. Where does straight light of 633 nm go?', 'sin θ = 0.633/2 = 0.317, θ = 18.5°.'),
 ('Delay in a pillar', 'In a pillar of 600 nm in height light has an effective index of 1.9. How far is it delayed compared with air at 532 nm?', '(1.9 − 1) × 600/532 = 1.02 full turns.'),
 ('Phase at the edge', 'A lens has a focus at 100 µm. How much longer is the way from a point 30 µm from the middle, and how many turns is that at 532 nm?', '√(100² + 30²) − 100 = 4.40 µm. That is 8.3 turns. One needs to build only 0.3.'),
 ('Colour error', 'A flat lens is made for 532 nm and has a focus of 100 µm. Where is it for 450 nm and for 650 nm?', 'About f × 532/λ: 118 µm and 82 µm.'),
 ('How many pillars?', 'A lens of 1 mm in diameter carries pillars at a spacing of 0.4 µm. How many are there?', 'π/4 × (1,000/0.4)² = 4.9 million.'),
 ('Points per inch', 'A printed picture has points every 250 nm. How many is that per inch (25.4 mm)?', '25.4 mm/250 nm = 101,600.')]
openq = [('Can flat lenses take photographs?', 'Large, bright and for all colours at once does not work yet. Often one combines a flat surface with a glass lens or lets a computer clean up the picture.'), ('Can a metasurface move?', 'Liquid crystals or materials that change with heat could adjust each pillar on its own. With millions of them that is hard.'), ('Can it be cheap?', 'Stamping instead of writing makes large areas possible. It needs to be accurate to a few nanometres.')]
tryit = [('Too steep.', 'In Figure 3, let the delay grow ever faster. When does no light get out any more?'), ('Make it flatter.', 'In Figure 4, how tall does the pillar have to be so that a full turn is possible?'), ('Follow the focus.', 'In Figure 5, go from blue to red. By how much does the focus move?'), ('Only two kinds.', 'In Figure 6, choose two steps. What appears besides the picture?')]
myths = [('A flat lens cannot be a lens, because it is not curved.', 'What counts is the delay. A pattern can give it as well.'), ('Metalenses already replace all camera lenses.', 'So far they serve mainly in small sensors with one colour.'), ('Metasurfaces always consist of metal.', 'Most of those in use are of silicon or titanium dioxide.'), ('Plasmonics is finished because of its losses.', 'It is used where the distances are short.')]
keys = ['A lens only has to delay light by the right part of one turn at each place. For that a layer as thick as a wavelength is enough.', 'If the delay grows along the surface, light turns aside.', 'Pillars of different width delay differently. They need no metal and hardly lose light.', 'Flat lenses are sharp for one colour. For many colours they are difficult.', 'Plasmonics is worthwhile where light must be small and the way short.']
quiz_intro = 'Ten quick questions on flat optics.'
people = [
 ('Augustin-Jean Fresnel', '1788–1827<br>France', 'Lenses in rings (1822)', 'Made lighthouses brighter and light a wave.'),
 ('Philippe Lalanne', 'France', 'Pillars that steer light (1998)', 'Used titanium dioxide long before the word metasurface.'),
 ('Federico Capasso', 'Italy, United States', 'The general law of refraction (2011)', 'Also co-invented the quantum cascade laser.'),
 ('Joel Yang', 'Singapore', 'Pictures without dye (2012)', 'Printed colours as finely as light can show them.')]
REFS = {
 'bomzon2001': ref('Bomzon, Z., Kleiner, V. &amp; Hasman, E.', 2001, 'Pancharatnam–Berry phase in space-variant polarization-state manipulations with subwavelength gratings', '<em>Optics Letters</em>, 26: 1424–1426.'),
 'yu2011': ref('Yu, N. et al.', 2011, 'Light propagation with phase discontinuities: generalized laws of reflection and refraction', '<em>Science</em>, 334: 333–337.'),
 'kumar2012': ref('Kumar, K. et al.', 2012, 'Printing colour at the optical diffraction limit', '<em>Nature Nanotechnology</em>, 7: 557–561.'),
 'arbabi2015': ref('Arbabi, A., Horie, Y., Bagheri, M. &amp; Faraon, A.', 2015, 'Dielectric metasurfaces for complete control of phase and polarization with subwavelength spatial resolution and high transmission', '<em>Nature Nanotechnology</em>, 10: 937–943.'),
 'decker2015': ref('Decker, M. et al.', 2015, 'High-efficiency dielectric Huygens’ surfaces', '<em>Advanced Optical Materials</em>, 3: 813–820.'),
 'zheng2015': ref('Zheng, G. et al.', 2015, 'Metasurface holograms reaching 80% efficiency', '<em>Nature Nanotechnology</em>, 10: 308–312.'),
 'khorasaninejad2016': ref('Khorasaninejad, M. et al.', 2016, 'Metalenses at visible wavelengths: diffraction-limited focusing and subwavelength resolution imaging', '<em>Science</em>, 352: 1190–1194.'),
 'lalanne2017': ref('Lalanne, P. &amp; Chavel, P.', 2017, 'Metalenses at visible wavelengths: past, present, perspectives', '<em>Laser &amp; Photonics Reviews</em>, 11: 1600295.'),
 'chen2018': ref('Chen, W. T. et al.', 2018, 'A broadband achromatic metalens for focusing and imaging in the visible', '<em>Nature Nanotechnology</em>, 13: 220–226.')}
glossary = [
 G('Metalens', 'A flat lens made of many tiny pillars or antennas, each of which delays light by the right part of a wave.', 'metalenses', 'flat lens', 'flat lenses'),
 G('Phase gradient', 'The growth of a wave’s delay along a surface. It turns light aside.', 'phase gradients')]
