title = 'The Number That Cannot Change'
summary = 'The Chern number counts how often the waves of a crystal wrap a ball. It decides how many one-way lanes run along the edge, and leads to one of the most beautiful pictures in physics.'
stand = 'Wrap a doughnut in the skin of a ball. You may stretch and fold, but how many times you have gone round in the end is a whole number. Every band of a crystal carries one.'
tags = ['topology', 'quantum physics', 'crystals', 'mathematics', 'topological physics']
glance = (
 'what a Chern number is, how it is calculated from the waves, how it shows itself at the edge, and how a quantum Hall effect without a magnetic field came about.',
 'Parts 2 to 4.',
 'four interactive figures: a butterfly, a map of curvature, a strip with its edge lanes and two materials side by side, plus six worked problems.')
sections = [
 ('A Ball Wrapped in a Doughnut', '''
In the chain of <a href="a-chain-with-two-ends.html">Part 4</a> the waves of an electron formed a <strong>circle</strong>, and to each belonged an arrow in a plane. Now we take a flat crystal. Waves can run in two directions, and both are closed in themselves. Two circles make a <strong>doughnut</strong>. And the arrow may now point anywhere in space: to any point on a <strong>ball</strong>.

So every crystal with two bands draws a picture: for each point on the doughnut a point on the ball. Does the picture cover the ball? Once, twice, not at all? Or does it cover a part and then uncover it again? The balance is always a <strong>whole number</strong>. It is called the <strong>Chern number</strong>, after the mathematician Shiing-Shen Chern.

If it is zero, the crystal is an ordinary insulator. If it is not, something must happen at the edge.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From pure mathematics to a dish with a thin film.', 'The points are in order but not to scale.')),
 ('Hofstadter’s Butterfly', '''
What do electrons do that feel a crystal lattice and a magnetic field at the same time? In 1976 Douglas Hofstadter, later famous for his book <em>Gödel, Escher, Bach</em>, calculated it with a desktop calculator that ran all night. [[hofstadter1976]]

The result is a <strong>butterfly</strong>. If a unit cell holds 1/3 of a flux quantum, each band splits into 3, with 2/5 into 5, and so on. The picture contains itself over and over again: one of the first fractals in physics.

His supervisor is said to have thought little of it, for to see it one would need fields a hundred times stronger than any magnet. In 2013 a trick helped: two sheets of graphene and boron nitride, slightly twisted, form a much <strong>larger</strong> pattern, and there ordinary laboratory fields are enough. [[dean2013]] And each white area in the picture, each gap, carries a whole number: the Hall conductance.''', ('wings', 'Bands for each magnetic flux.', 'Choose a fraction and count the bands.')),
 ('Adding Up the Curvature', '''
How do you calculate the Chern number? By the recipe from Part 2. At each point of the doughnut there is a <strong>Berry curvature</strong>: how much phase an electron collects on a tiny loop there. Add it up over all waves and divide by 2π.

The curvature sits where the bands come <strong>close together</strong>. If you turn a knob, it moves, contracts, spreads out again. The sum does not budge. Only if the bands touch does a full unit jump from one band to the other.

In 1988 Duncan Haldane asked whether one needs a magnetic field at all. He invented a crystal in which the field is zero <strong>on average</strong> and which still has a Chern number. [[haldane1988]] He himself wrote that it would hardly ever be built. In 2013 a team led by Qi-Kun Xue in Beijing saw the effect in a thin magnetic film. [[chang2013]] In 2014 atoms in Zurich did exactly what his model says.''', ('curve', 'Curvature over all waves.', 'Turn the knob through the jumps.')),
 ('Lanes Through the Gap', '''
Now cut a <strong>strip</strong> out of the crystal and calculate its energies. Inside everything is as before: two bands and a gap. But if the Chern number is 1, a line runs right <strong>through the gap</strong>, from the lower band to the upper. These are states at one edge. A second line runs the other way, and belongs to the other edge.

Why must it be so? The lower band is <strong>twisted</strong>, the vacuum outside is not. If you go from inside to outside, the twist has to be undone somewhere. That only works where the gap closes: exactly at the edge.

The line in the gap slopes only in <strong>one</strong> direction. Its slope is the speed. So at this edge there are only electrons that go to the right. You may roughen the edge as you like: as long as the gap inside is open, the line has to connect the two bands.''', ('strip', 'Energies of a strip.', 'Turn the knob and pick a wave.')),
 ('Borders Between Two Worlds', '''
It need not be the edge to the vacuum. Two materials side by side with Chern numbers 2 and −1: at the border there are |2 − (−1)| = <strong>three</strong> lanes, all in the same direction. The difference counts, nothing else.

That is a <strong>building instruction</strong>. Draw a line between two areas, and you have drawn a wire, without metal, whose electrons cannot turn back. Move the border and the wire moves with it. In magnetic films this is already done by writing with a fine magnetic tip.

What is missing is warmth. The magnetic films work only at a few degrees above absolute zero, at most at some tens. Whoever finds one for room temperature will change electronics. Until then one may ask: does it really need a <strong>magnet</strong>?''', ('border', 'Two materials side by side.', 'Choose both Chern numbers.')),
 ('And Without a Magnet?', '''
For a long time everyone believed it did. For a one-way street to exist, left and right must not be equal, and only a magnet makes that difference. If you run a film of the world <strong>backwards</strong>, an electron runs the other way. Without a magnet nature allows both equally.

That is a proof. And like many a proof it had a gap. What if there are <strong>two</strong> lanes, one for each spin, in opposite directions? Run backwards, each becomes the other. In total there would be no preferred direction. The Chern number would be zero. And still no electron could turn round. On to <a href="insulators-with-metal-edges.html">Part 6</a>.''', None)]
problems = [
 ('Three bands', 'The three bands at flux 1/3 have Chern numbers 1, −2 and 1. What Hall conductance belongs to the two gaps?', 'After the first band 1, after the second 1 − 2 = −1. After all three 0.'),
 ('Border', 'Left C = 1, right C = −1. How many lanes are there?', '2, both in the same direction.'),
 ('Edge to air', 'And a material with C = −2 next to air?', '|−2 − 0| = 2, in the opposite direction to +2.'),
 ('Flux in a crystal', 'A unit cell measures 0.25 nm × 0.25 nm. At what field does it hold one flux quantum (4.14 × 10⁻¹⁵ Wb)?', '4.14 × 10⁻¹⁵/6.25 × 10⁻²⁰ = 66,000 tesla.'),
 ('The trick', 'A twisted pattern has a period of 12.5 nm, so 50 times larger. Which field now?', '66,000/2,500 = 26 tesla.'),
 ('Jump', 'At one setting the bands touch at two points at the same time, each worth 1. By how much can the Chern number jump?', 'By 2 if both count alike, by 0 if they count oppositely.')]
openq = [('Is there a material for room temperature?', 'Calculations suggest candidates. None has been confirmed so far.'), ('Can there be fractions without a magnetic field?', 'Since 2023 yes: in twisted layers fractional steps have been measured. Much about them is not understood.'), ('How many topological materials are there?', 'Databases searched by computer suggest that about a quarter of all known crystals have some topology.')]
tryit = [('Wrap a ball.', 'Try to wrap a ball in a rubber ring (a small tyre) so that it is covered once all over.'), ('Draw the butterfly.', 'With 30 lines of Python you can calculate Figure 3 yourself.'), ('Count lanes.', 'Draw a map with four countries and give them numbers. How many lanes run along each border, and do they add up at the points where three meet?'), ('Read Hofstadter.', 'In <em>Gödel, Escher, Bach</em> the butterfly appears under the name “Gplot”.')]
myths = [('Chern numbers only exist in theory.', 'They are read off as a resistance, more exactly than almost any other quantity.'), ('Without a magnetic field there is no Hall effect.', 'A magnetisation inside the crystal is enough.'), ('The edge states are on the surface because it is dirty.', 'The interior demands them, whether the edge is clean or not.'), ('Hofstadter’s butterfly was only a game.', 'Since 2013 it has been measured.')]
keys = ['Each band of a flat crystal carries a whole number, the Chern number.', 'It is the sum of the Berry curvature.', 'It can only change if the gap closes.', 'The difference of two Chern numbers counts the lanes at a border.', 'A Chern number is possible even without an external magnetic field.']
quiz_intro = 'Ten quick questions on Chern numbers.'
people = [
 ('Shiing-Shen Chern', '1911–2004<br>China, United States', 'The whole numbers of twisted spaces (1940s)', 'One of the great geometers of the twentieth century.'),
 ('Douglas Hofstadter', 'United States', 'The butterfly (1976)', 'Won the Pulitzer Prize for <em>Gödel, Escher, Bach</em>.'),
 ('Duncan Haldane', 'United Kingdom', 'A Hall effect without a field (1988)', 'Nobel Prize 2016. Also founded topological photonics (Part 7).'),
 ('Qi-Kun Xue', 'China', 'The effect in a magnetic film (2013)', 'Grows crystals atom layer by atom layer.')]
REFS = {
 'hofstadter1976': ref('Hofstadter, D. R.', 1976, 'Energy levels and wave functions of Bloch electrons in rational and irrational magnetic fields', '<em>Physical Review B</em>, 14: 2239–2249.'),
 'haldane1988': ref('Haldane, F. D. M.', 1988, 'Model for a quantum Hall effect without Landau levels: Condensed-matter realization of the “parity anomaly”', '<em>Physical Review Letters</em>, 61: 2015–2018.'),
 'dean2013': ref('Dean, C. R. et al.', 2013, 'Hofstadter’s butterfly and the fractal quantum Hall effect in moiré superlattices', '<em>Nature</em>, 497: 598–602.'),
 'chang2013': ref('Chang, C.-Z. et al.', 2013, 'Experimental observation of the quantum anomalous Hall effect in a magnetic topological insulator', '<em>Science</em>, 340: 167–170.')}
glossary = [
 G('Chern number', 'A whole number that says how strongly the waves of a band are twisted. It counts the one-way lanes at the edge.', 'Chern numbers'),
 G('Hofstadter’s butterfly', 'The fractal picture of the energies of electrons in a lattice with a magnetic field.', 'Hofstadter butterfly'),
 G('Quantum anomalous Hall effect', 'A quantum Hall effect without an external magnetic field, caused by magnetism in the material.')]
