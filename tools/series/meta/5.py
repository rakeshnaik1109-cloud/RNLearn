title = 'A Skin That Steers Light'
summary = 'A forest of pillars thinner than a hair can deflect, focus and sort light. In 2011 the three-hundred-year-old law of refraction got an extra term. The start of flat optics.'
stand = 'A lens is thick in the middle so that light there is held back the longest. But a wave forgets whole cycles. So why carry all that glass around?'
tags = ['metamaterials', 'metasurfaces', 'optics', 'nanotechnology', 'photonics']
glance = (
 'how a phase that varies from place to place steers light, how a pillar delays it, how turning a pillar does the same, and why many small steps are better than a few.',
 'Part 1. Nothing else from the earlier parts is needed.',
 'four interactive figures: a row of wavelets, pillars of many widths, turned pillars and a staircase of phase, plus six worked problems.')
sections = [
 ('The Forgetful Wave', '''
Why does a lens focus? In the middle the glass is thickest, and there the light is <strong>delayed</strong> most. So the waves from all places arrive at the focus in step.

But in step means: crest upon crest. It does not matter whether a wave is late by 0.3 cycles or by 1,000.3. Only the <strong>remainder</strong> counts, the phase between 0° and 360°. Augustin Fresnel already saved glass in this way in lighthouses, by cutting the lens into rings.

If you think it through to the end, you need at each place only a <strong>phase between 0 and 360°</strong>. A layer half a micrometre thick is enough for that, if one can adjust the delay from place to place. Such a layer is called a <strong>metasurface</strong>. It does away with thickness, and with it goes the biggest trouble of the first four parts: losses.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From the lighthouse to nanopillars.', 'The points are in order but not to scale.')),
 ('A New Term in an Old Law', '''
Imagine a row of small sources. Each sends out round waves. If all swing in step, a wave front goes <strong>straight ahead</strong>. If each swings a little later than its neighbour, the front runs at an <strong>angle</strong>. That was Christiaan Huygens’ idea in 1678, and radar antennas steer their beam in this way to this day.

In 2011 Nanfang Yu, Federico Capasso and colleagues at Harvard built such a row for infrared light: V-shaped gold antennas on silicon, each delaying the light differently. [[yu2011]] They wrote Snell’s law with an <strong>extra term</strong>: the change of phase along the surface.

With it light can be bent as you like, even the wrong way, without any negative material. It is simply a question of who swings <strong>when</strong>.''', ('fan', 'A row of wavelets.', 'Change the phase step from one to the next.')),
 ('A Pillar as a Brake', '''
Gold swallows light. Transparent pillars of titanium dioxide, silicon or gallium nitride are better. Each is a short <strong>waveguide</strong>, standing upright, 600 nanometres or so high and 80 to 300 wide.

In a <strong>thin</strong> pillar the light runs mostly beside it in the air and is hardly slowed. In a <strong>thick</strong> one it is caught in the material and is slow. So the width alone sets the delay, with the same height for all: one exposure, one etching step, as with a computer chip. Philippe Lalanne in France worked this way as early as 1998. [[lalanne1998]]

One measures or calculates the phase for every width, obtains a <strong>catalogue</strong>, and then chooses the right pillar for each place. In the next part you will do this yourself.''', ('width', 'The catalogue of pillars.', 'Change height and material until the full circle is covered.')),
 ('Phase by Turning', '''
There is a second way, and it is astonishing. Take pillars that are <strong>all alike</strong>, but oval, so that they turn circular light into circular light of the opposite sense. Now <strong>rotate</strong> a pillar by an angle θ. The light behind it is delayed by <strong>twice</strong> this angle.

Nothing about the pillar has changed, neither size nor material. The phase comes from the <strong>geometry</strong> alone. It is the phase of Pancharatnam and Berry from the series on <a href="the-turn-that-stays.html">topology</a>. Erez Hasman and colleagues in Haifa first used it for such surfaces in the early 2000s. [[bomzon2002]]

The advantage: an angle can be made very exactly, and the phase is the same for <strong>all colours</strong>. The price: with the opposite circular polarisation the sign is reversed. A lens that focuses right-handed light spreads left-handed light out.''', ('turn', 'Equal pillars, turned.', 'Rotate the pillar and watch the phase.')),
 ('How Many Steps?', '''
In a real surface the phase does not rise smoothly but in <strong>steps</strong>, one per pillar. With two steps (0° and 180°) only 40% of the light goes where it should. The rest goes off into other directions. With four steps it is 81%, with eight 95%.

And the steps must stand <strong>close together</strong>. If pillars are further apart than a wavelength, ghost beams arise. For strong deflection one needs the whole 360° within a few hundred nanometres: then there is room for only two or three pillars, and the efficiency falls.

This is why a metasurface is different from an ordinary diffraction grating. Its elements are <strong>finer than the wavelength</strong>. The wave sees no steps but an average, as in Part 1.''', ('steps', 'Staircase instead of ramp.', 'Choose the number of steps per full cycle.')),
 ('From Ramp to Lens', '''
We now have everything: a law (the phase steers), two kinds of pillar (width or angle) and a rule for how finely one has to build. What is left is to choose a phase <strong>pattern</strong>.

A straight ramp gives a deflection. A ramp that gets steeper outward bends the outer light more strongly than the inner: a <strong>lens</strong>. A spiral gives a twisted beam. A seemingly random pattern gives a picture.

We start with the most useful. On to <a href="build-a-flat-lens.html">Part 6</a>, in which you place the pillars yourself.''', None)]
problems = [
 ('Deflected', 'The phase rises by 360° over 1.2 µm. At what angle does light of 600 nm go on?', 'sin θ = 600/1,200 = 0.5: 30°.'),
 ('Pillars', 'How many pillars fit into this distance at a spacing of 300 nm, and what phase step do they have?', '4, in steps of 90°.'),
 ('Delay', 'A pillar 600 nm high has an effective index between 1.1 and 2.1 depending on its width. What phase range does that give at 600 nm?', '600 × 1.0/600 = 1 cycle, exactly 360°.'),
 ('Turning', 'By how much must neighbouring oval pillars be turned for a phase step of 45°?', '22.5°.'),
 ('Two steps', 'The share in the desired beam is (sin(π/m)/(π/m))². What is it for m = 2 and m = 8?', '(2/π)² = 41% and 95%.'),
 ('Saved glass', 'A lens 25 mm wide with a focal length of 50 mm made of glass (n = 1.5) is about 3 mm thick in the middle. How many times thinner is a layer of 0.6 µm?', '5,000 times. The glass plate that carries it is not counted.')]
openq = [('How do you design large surfaces?', 'The catalogue assumes that neighbours are alike. At steep places this is wrong. Complete calculations are possible only for small surfaces.'), ('Can they be switched?', 'With liquid crystals, heat or phase-change materials yes, but so far slowly or inefficiently.'), ('What is the best material?', 'Titanium dioxide for visible light, silicon for infrared. For ultraviolet several are being tested.')]
tryit = [('Marching.', 'Ten people walk side by side from tarmac onto sand at an angle. The line bends: refraction.'), ('Delay by hand.', 'Lay ten coins in a row and draw a circle round each, each a little smaller. The common tangent is the new wave front.'), ('Look for Fresnel.', 'In the rear window film of a bus, in an overhead projector, in a lighthouse: where do you find ring-shaped lenses?'), ('Two polarisers.', 'Turn a piece of sticky tape between two polarising filters. What does the angle do?')]
myths = [('Flat lenses are flat because they are of a new glass.', 'They work with phase instead of thickness.'), ('Snell’s law was wrong.', 'It holds for smooth surfaces. The extra term describes structured ones.'), ('The pillars block the light.', 'They are transparent and guide it.'), ('A metasurface is the same as a diffraction grating.', 'Its elements are finer than the wavelength and can send almost all light in one direction.')]
keys = ['For a wave only the remainder of the delay counts.', 'A change of phase along a surface deflects light.', 'The width of a pillar sets its delay.', 'Turning an oval pillar also gives a phase, twice the angle.', 'Eight steps per cycle send 95% the right way.']
quiz_intro = 'Ten quick questions on metasurfaces.'
people = [
 ('Christiaan Huygens', '1629–1695<br>Netherlands', 'Wavelets (1678)', 'The principle that every metasurface follows.'),
 ('Augustin Fresnel', '1788–1827<br>France', 'The ring lens (1822)', 'Made lighthouses visible from much further away.'),
 ('Federico Capasso', 'Italy, United States', 'The extended law of refraction (2011)', 'Had previously developed the quantum cascade laser.'),
 ('Philippe Lalanne', 'France', 'Pillars as waveguides (1998)', 'Used titanium dioxide long before the word metasurface.')]
REFS = {
 'lalanne1998': ref('Lalanne, P. et al.', 1998, 'Blazed binary subwavelength gratings with efficiencies larger than those of conventional échelette gratings', '<em>Optics Letters</em>, 23: 1081–1083.'),
 'bomzon2002': ref('Bomzon, Z., Biener, G., Kleiner, V. &amp; Hasman, E.', 2002, 'Space-variant Pancharatnam–Berry phase optical elements with computer-generated subwavelength gratings', '<em>Optics Letters</em>, 27: 1141–1143.'),
 'yu2011': ref('Yu, N. et al.', 2011, 'Light propagation with phase discontinuities: Generalized laws of reflection and refraction', '<em>Science</em>, 334: 333–337.')}
glossary = [
 G('Generalised law of refraction', 'Snell’s law with an extra term for a surface whose phase changes from place to place.'),
 G('Nanopillar', 'An upright post some hundreds of nanometres high that delays light like a short waveguide.', 'nanopillars')]
