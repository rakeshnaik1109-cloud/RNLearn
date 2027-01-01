title = 'Atoms You Can Design'
summary = 'Glass is glass because of its atoms. But a wave cannot see atoms, only their average. So one can build new “atoms” from metal rings and tiny pillars and obtain materials that nature forgot.'
stand = 'A mesh in the door of a microwave oven stops microwaves but lets light through. To one wave it is a wall, to the other a window. What a material is depends on who is looking.'
tags = ['metamaterials', 'optics', 'waves', 'materials', 'photonics']
glance = (
 'why a wave sees only averages, how small a structure must be for that, what two numbers describe a material for light, and how a ring of metal can become magnetic.',
 'None. It helps to know that light is a wave.',
 'four interactive figures: a stack that turns into glass, a mixture with two directions, a split ring and a chart of all materials, plus six worked problems.')
sections = [
 ('The Door of the Microwave Oven', '''
Look through the door of a microwave oven. In front of the glass is a metal sheet with holes, each about a millimetre wide. You can see the soup turning. Light has a wavelength of half a <strong>thousandth</strong> of a millimetre and passes through the holes as through barn doors. Microwaves are <strong>twelve centimetres</strong> long. For them the holes are so small that they do not notice them at all. They see a smooth metal wall.

This is the basic idea of the whole series. If a structure is much <strong>finer than the wavelength</strong>, a wave cannot make out its parts. It sees only an <strong>average</strong>, a uniform material with its own refractive index.

With ordinary substances it has always been like that: atoms are a thousand times smaller than light waves. But why should only atoms be allowed to do that? One can also make the building blocks <strong>oneself</strong>. Such a substance is called a <strong>metamaterial</strong>, from the Greek <em>meta</em>, “beyond”.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From coated wires to designed atoms.', 'The points are in order but not to scale.')),
 ('How Small Is Small Enough?', '''
Take thin layers of two kinds of glass in turn. If one double layer is half a wavelength thick, the echoes from all the boundaries add up: the stack is a <strong>mirror</strong>. Butterflies and laser mirrors use this.

Now make the layers thinner. The mirror effect moves to shorter waves and disappears from view. In the end the stack behaves like <strong>one</strong> piece of glass whose index lies between the two. The layers are still there, but the wave no longer knows about them.

As a rule of thumb the structure should be smaller than about a <strong>fifth</strong> of the wavelength, better a tenth. For microwaves these are millimetres: circuit board and tweezers are enough. For visible light they are some tens of nanometres. That is why the history of metamaterials began with <strong>microwaves</strong>.''', ('blur', 'A stack becomes glass.', 'Make the double layers thinner until mirror and average agree.')),
 ('Mixtures with a Grain', '''
What is the average of two materials? It depends on the <strong>direction</strong>. Wood splits more easily along the grain than across it. Layers have a grain too.

If the electric field of the light lies <strong>along</strong> the layers, it runs undisturbed through both, and the values of ε (read: epsilon, the permittivity, the square of the index) are averaged in the usual way. If it stands <strong>across</strong> them, it has to cross every boundary, and the smaller value dominates. So two simple glasses make a <strong>double-refracting</strong> crystal, although neither of them is one.

If one of the two is a metal, ε is negative there. Then the mixture can be metal in one direction and glass in the other: this is called <strong>hyperbolic</strong>, and we shall meet it in <a href="the-perfect-lens.html">Part 3</a>. The formulas for such layers were already worked out in the 1950s by Sergei Rytov. [[rytov1956]]''', ('mix', 'Two averages.', 'Change the share and the contrast of the two layers.')),
 ('A Ring That Becomes a Magnet', '''
Light has an electric and a magnetic part. Substances reply practically only to the <strong>electric</strong> one. For visible light the magnetic number μ is 1 in every natural material. Half of the wave runs through matter unnoticed.

In 1999 John Pendry and colleagues made a proposal. [[pendry1999]] Take a small <strong>metal ring with a slit</strong>. The magnetic part of the wave drives a current in it, in the slit charge collects, and the whole thing swings like a bell. Coil and capacitor in one. Close to its own frequency it replies vigorously. Just above that it swings <strong>against</strong> the wave, and μ becomes negative.

Many such rings, a fraction of a wavelength apart, form a magnetic material made of <strong>copper</strong>, in which nothing is magnetic. It is not the substance that counts but the <strong>shape</strong>.''', ('ring', 'The reply of a ring.', 'Change slit, filling and loss.')),
 ('The Chart of All Materials', '''
For a wave two numbers describe a material: <strong>ε</strong> for the electric and <strong>μ</strong> for the magnetic reply. Draw them as a chart with four fields.

Upper right, both positive: glass, water, air. Light passes through. Upper left, ε negative: <strong>metals</strong> below their plasma frequency. The wave dies out and is reflected. Lower right, μ negative: a few ferrites, and only for microwaves. Lower left, <strong>both</strong> negative: empty. In nature there is nothing.

But nothing forbids it. In 1967 Victor Veselago in Moscow calculated what light would do there. [[veselago1968]] It would be able to pass through, but everything would be <strong>the wrong way round</strong>. In 2000 David Smith’s group in San Diego combined rings and wires and entered the empty quarter for the first time. [[smith2000]]''', ('quad', 'Four fields.', 'Move the point and watch the wave.')),
 ('From Average to Adventure', '''
The recipe is now complete: build small resonators, place them more closely than the wavelength, and tune them to the ε and μ you want. The <strong>price</strong> is part of it. A resonator replies only in a narrow range of frequencies. And where it replies strongly, it also <strong>swallows</strong> energy. These two weaknesses run through the whole series.

If you come from <a href="materials-that-do-not-exist.html">the plasmonics series</a>, you already know a short version. Here we take the long way, with more to build.

What does light do in the empty quarter? It bends the wrong way. On to <a href="bending-the-wrong-way.html">Part 2</a>.''', None)]
problems = [
 ('The oven', 'Microwaves of 2.45 GHz: how long are they, and how many 1.5 mm holes fit into one wavelength?', '3 × 10⁸/2.45 × 10⁹ = 12.2 cm, so about 80.'),
 ('Mirror', 'Layers with indices 1.5 and 2.5, each 100 nm thick. At what wavelength does the stack act as a mirror?', 'One double layer has the optical thickness 150 + 250 = 400 nm. This is half a wavelength at 800 nm.'),
 ('Along', 'Half glass (ε = 2.25), half titanium dioxide (ε = 6.25). Which index is seen by a field along the layers?', 'ε = 4.25, n = 2.06.'),
 ('Across', 'And across them?', '1/ε = ½ (1/2.25 + 1/6.25) = 0.302, ε = 3.31, n = 1.82.'),
 ('The ring', 'A ring has an inductance of 5 nH and a slit capacitance of 0.05 pF. What is its frequency?', '1/(2π√(LC)) = 1/(2π × 1.58 × 10⁻¹¹ s) = 10 GHz.'),
 ('Scaling down', 'The ring is 3 mm wide at 10 GHz. How large would it be for red light (4.7 × 10¹⁴ Hz) if everything scaled along?', '3 mm/47,000 = 64 nm. In reality metals behave differently there, and the ring must be even smaller.')]
openq = [('How do you describe an average when the structure is not so small?', 'At a fifth of a wavelength corrections are needed that depend on the direction of the light. There are several methods, not one.'), ('Can the losses be overcome?', 'With gain or without metal, for example with silicon pillars. The second way has led to flat optics (from Part 5).'), ('What is a “new” material?', 'Whether photonic crystals, composites and metamaterials are different things or a continuous transition is a matter of taste.')]
tryit = [('Test the mesh.', 'Look at the door of your microwave oven from close up. Estimate the size of the holes.'), ('Make an average.', 'Print a fine pattern of black and white lines. From what distance does it look grey? That is the limit of your eye.'), ('Wood in radio waves.', 'Wood is a natural metamaterial for microwaves: fibres much finer than the wave. What would its grain do to polarisation?'), ('Draw the chart.', 'Enter water, gold, glass and air on an ε–μ chart.')]
myths = [('Metamaterials consist of new elements.', 'They consist of ordinary substances in an unusual shape.'), ('The finer the better.', 'Below a certain size nothing changes any more, except that it gets harder to make.'), ('A magnetic material must contain iron.', 'For a wave a ring of copper can be magnetic.'), ('Photonic crystals are the same.', 'Their period is about half a wavelength. There the wave does see the structure.')]
keys = ['A wave does not see details much finer than its wavelength.', 'Fine structures act as a material with average properties.', 'The average depends on the direction.', 'A split ring gives copper a magnetic reply.', 'ε and μ, positive or negative: four kinds of material.']
quiz_intro = 'Ten quick questions on designed atoms.'
people = [
 ('Jagadish Chandra Bose', '1858–1937<br>India', 'Twisted jute as a model of a turning medium (1898)', 'Worked with waves a few millimetres long, far ahead of the time.'),
 ('Winston Kock', '1909–1982<br>United States', 'Artificial dielectrics (1940s)', 'Built lenses for radio waves from metal strips and balls.'),
 ('John Pendry', 'United Kingdom', 'The split ring (1999)', 'Returns in the next three parts.'),
 ('David Smith', 'United States', 'The first double negative material (2000)', 'With a group in San Diego, later at Duke.')]
REFS = {
 'rytov1956': ref('Rytov, S. M.', 1956, 'Electromagnetic properties of a finely stratified medium', '<em>Soviet Physics JETP</em>, 2: 466–475.'),
 'veselago1968': ref('Veselago, V. G.', 1968, 'The electrodynamics of substances with simultaneously negative values of ε and μ', '<em>Soviet Physics Uspekhi</em>, 10: 509–514.'),
 'pendry1999': ref('Pendry, J. B., Holden, A. J., Robbins, D. J. &amp; Stewart, W. J.', 1999, 'Magnetism from conductors and enhanced nonlinear phenomena', '<em>IEEE Transactions on Microwave Theory and Techniques</em>, 47: 2075–2084.'),
 'smith2000': ref('Smith, D. R. et al.', 2000, 'Composite medium with simultaneously negative permeability and permittivity', '<em>Physical Review Letters</em>, 84: 4184–4187.')}
glossary = [
 G('Meta-atom', 'A small designed building block of a metamaterial that plays the part of an atom.', 'meta-atoms'),
 G('Form birefringence', 'Double refraction that arises from a fine layered or grooved structure and not from the substances themselves.')]
