title = 'Bending the Wrong Way'
summary = 'In water a straw looks broken. In a material with a negative index it would fold back on itself. How a strange calculation became a wedge of copper rings.'
stand = 'In a swimming pool filled with such a liquid, a fish would seem to float above the surface. For thirty years this was a joke among specialists. Then somebody measured it.'
tags = ['metamaterials', 'optics', 'refraction', 'microwaves', 'photonics']
glance = (
 'what a negative refractive index means, why wave crests run backwards in such a material, how it was proved with a wedge, and what stands in the way with visible light.',
 'Part 1.',
 'four interactive figures: waves at a boundary, a pulse with crests running backwards, the wedge experiment and a balance of losses, plus six worked problems.')
sections = [
 ('A Straw in a Glass', '''
If light goes from air into water, it changes direction: <strong>towards</strong> the perpendicular. The law for this, named after Willebrord Snell, was known to Ibn Sahl in Baghdad as early as 984. The refractive index says how strongly. For water it is 1.33, for diamond 2.4.

The index is the square root of ε times μ. If both are negative, the product is positive, and the wave gets through. But a root has <strong>two</strong> signs. Which one is right? For hundreds of years nobody had asked, because nobody needed the second.

Victor Veselago showed: if ε and μ are both negative, one must take the <strong>negative</strong> root. [[veselago1968]] Then in Snell’s law the angle becomes negative. The ray bends, but to the <strong>same side</strong> from which it came.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('A long wait, then a quarrel.', 'The points are in order but not to scale.')),
 ('On the Same Side', '''
Why does light bend at all? At the boundary the waves on both sides must fit together: crest to crest, at every place and at every moment. If the wave inside is shorter, it can only fit if it is <strong>tilted</strong>.

There are always <strong>two</strong> tilts with which the crests fit: one on the far side of the perpendicular, one on the near side. In glass only the first carries energy <strong>away</strong> from the boundary. In a negative material it is the other way round: there the energy moves against the crests. So for the energy to get away from the boundary, the crests must run <strong>towards</strong> it.

Look at the figure for a while. At the boundary the crests fit, as they should. Yet the picture has a <strong>kink</strong>, like a folded sheet of paper.''', ('bend', 'Waves at a boundary.', 'Change index and angle.')),
 ('Crests Run Backwards', '''
A pulse of light has two speeds. The whole <strong>packet</strong> moves with the group velocity, and it carries the energy. The little <strong>crests</strong> inside move with the phase velocity. In glass the two differ a little. In a negative material they have <strong>opposite directions</strong>.

Is that allowed? Yes. The crests carry neither energy nor messages. Something similar can be seen in a film, when the wheels of a coach seem to turn backwards while it drives on.

Several other things are reversed too. If a source moves towards you, the tone gets <strong>lower</strong> instead of higher. The glow of fast particles in the material, Cherenkov light, goes backwards. And a beam of light would <strong>pull</strong> instead of push, although how exactly is still argued about.''', ('pulse', 'Packet and crests.', 'Let time run and compare.')),
 ('The Wedge of San Diego', '''
In 2001 Richard Shelby, David Smith and Sheldon Schultz cut a <strong>wedge</strong> from sheets of circuit board with rings on one side and wires on the other. [[shelby2001]] Microwaves of 10.5 gigahertz went in at the flat side and came out at the slanting one. A detector on a swinging arm searched for them.

With a wedge of Teflon they came out on the usual side. With the metamaterial they came out at minus 61 degrees on the <strong>other</strong> side. That gives an index of <strong>−2.7</strong>.

Not everybody was convinced. Could the signal be a near field, or an effect of the losses? Would a pulse not bend the normal way after all? Articles for and against appeared for two years. Then others repeated the experiment, larger and with a greater distance, and the matter was <strong>settled</strong>. That is how science should work.''', ('wedge', 'Where does the beam come out?', 'Choose the wedge and turn the detector to the beam.')),
 ('The Price', '''
For visible light one needs structures of some tens of nanometres, and silver instead of copper. In 2008 Xiang Zhang’s group in Berkeley showed negative refraction in a stack of silver and magnesium fluoride with holes, as a <strong>prism</strong> in the near infrared. [[valentine2008]]

But silver swallows light. As a measure one uses the <strong>figure of merit</strong>: index divided by absorption. The best values are about 3. It means that the light is largely gone after one wavelength. For a window or a lens that is hopeless.

Is that a law of nature? To some extent. Causality links the sign of the index with absorption nearby. With gain one can compensate for a part of it. But most researchers took another way: make the material so <strong>thin</strong> that the losses no longer matter. That led to <a href="a-skin-that-steers-light.html">metasurfaces</a>.''', ('loss', 'How far does the light get?', 'Compare materials by their figure of merit.')),
 ('And What Is It Good For?', '''
Negative refraction also occurs without metamaterials. In photonic crystals beams can bend the wrong way near the edge of a band. In graphene it has been shown with <strong>electrons</strong>, in water tanks with waves, in plates with sound.

But the real excitement came from another calculation. In 2000 John Pendry considered a plain plate with index −1. Every schoolbook says that a flat plate cannot focus light. This one can. And what is more, it would form an image sharper than any <strong>limit</strong> of optics allows. On to <a href="the-perfect-lens.html">Part 3</a>.''', None)]
problems = [
 ('Two signs', 'Light falls at 30° on a material with n = −1. At what angle does it go on?', 'sin 30°/−1 = −0.5: −30°, so on the same side and equally steep.'),
 ('Stronger', 'And with n = −2?', 'sin θ = −0.25, so −14.5°.'),
 ('The wedge', 'A wedge has an angle of 18.43° and an index of −2.7. At what angle does the beam leave it, measured from the perpendicular?', 'sin θ = −2.7 × 0.316 = −0.854, so −58.6°. (Measured was −61°, which gives −2.77.)'),
 ('Teflon', 'And with Teflon, n = 1.4?', 'sin θ = 0.443, so +26.3°.'),
 ('Figure of merit', 'A material has index −1 and a figure of merit of 3. How much of the light remains after one wavelength in the material?', 'The intensity falls by e^(−4π/3) = 0.015. Only 1.5% remains.'),
 ('The pool', 'In water (n = 1.33) a stone at a depth of 2 m seems to lie at 1.5 m. Where would it seem to lie with n = −1?', 'Depth divided by n: −2 m, so 2 m above the surface.')]
openq = [('Who pushes, who pulls?', 'How light transfers momentum in a material has been debated for more than a hundred years. Negative index makes the question sharper.'), ('Can there be a negative index without loss?', 'In a narrow range in principle yes. Dielectric resonators come closer than metals.'), ('Is there a bulk material for visible light?', 'Only films a few layers thick so far. A cube does not exist.')]
tryit = [('The ordinary case.', 'Put a pencil into a glass of water. Draw what you see, and then what you would see with n = −1.'), ('Fold paper.', 'Draw parallel lines on paper and fold it along a slanting line. That is how the crests look.'), ('Wheels in a film.', 'Film a turning fan with your telephone. At some speeds it seems to run backwards: phase velocity!'), ('Check the quarrel.', 'Look for the comments published from 2001 to 2003. Which argument do you find the strongest?')]
myths = [('Backward crests mean that light flows back to the source.', 'The energy moves forward. Only the pattern runs backwards.'), ('Negative index violates causality.', 'It does not, provided the index changes with frequency.'), ('The index can be chosen freely at all frequencies.', 'It is negative only in a narrow range, and not without losses.'), ('Negative refraction was proved only with one experiment.', 'It has been confirmed many times, with many kinds of wave.')]
keys = ['If ε and μ are both negative, the index is negative.', 'The ray bends to the same side of the perpendicular.', 'Crests and energy move in opposite directions.', 'In 2001 a wedge of rings and wires proved it with microwaves.', 'For visible light the losses are the great obstacle.']
quiz_intro = 'Ten quick questions on the wrong direction.'
people = [
 ('Ibn Sahl', 'c. 940–1000<br>Baghdad', 'The law of refraction (984)', 'Used it to calculate burning lenses.'),
 ('Victor Veselago', '1929–2018<br>Russia', 'Negative index (1967)', 'Searched for years for such a material, and lived to see it.'),
 ('Sheldon Schultz', '1933–2017<br>United States', 'The wedge (2001)', 'Led the laboratory in San Diego.'),
 ('Xiang Zhang', 'China, United States', 'Negative index in three dimensions for light (2008)', 'Also made superlenses and carpet cloaks (Parts 3 and 4).')]
REFS = {
 'veselago1968': ref('Veselago, V. G.', 1968, 'The electrodynamics of substances with simultaneously negative values of ε and μ', '<em>Soviet Physics Uspekhi</em>, 10: 509–514.'),
 'shelby2001': ref('Shelby, R. A., Smith, D. R. &amp; Schultz, S.', 2001, 'Experimental verification of a negative index of refraction', '<em>Science</em>, 292: 77–79.'),
 'valentine2008': ref('Valentine, J. et al.', 2008, 'Three-dimensional optical metamaterial with a negative refractive index', '<em>Nature</em>, 455: 376–379.')}
glossary = [
 G('Figure of merit (metamaterials)', 'The refractive index of a metamaterial divided by its absorption. The larger it is, the further light gets.'),
 G('Backward wave', 'A wave whose crests move against the direction of the energy.', 'backward waves')]
