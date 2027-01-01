title = 'The Quantum Hall Staircase'
summary = 'A dirty piece of silicon, a strong magnet and steps that are equal to a few parts in ten billion. How electrons learned to run in one direction and why the ohm now depends on it.'
stand = 'In the early hours of 5 February 1980, in Grenoble, Klaus von Klitzing saw a curve that refused to rise. For a while it stayed exactly level, and then it jumped.'
tags = ['topology', 'quantum physics', 'electrons', 'magnetism', 'topological physics']
glance = (
 'what the quantum Hall effect is, why dirt makes it better, why the current flows at the edge, and how a whole number came to define the unit of resistance.',
 'Parts 1 and 2. Knowing that magnets deflect electrons is enough.',
 'four interactive figures: skipping electrons, the staircase, a landscape with lakes and a pump that moves whole electrons, plus six worked problems.')
sections = [
 ('A Level Line in the Night', '''
If a current flows through a strip and a magnet pushes the electrons to the side, a voltage arises across it. Edwin Hall found that in 1879. The <strong>Hall resistance</strong>, sideways voltage divided by current, grows in proportion to the magnetic field. A straight line.

A hundred years later von Klitzing used a silicon transistor in which the electrons can only move in a <strong>thin layer</strong>, cooled to near absolute zero, in one of the strongest magnets in the world. The line had turned into a <strong>staircase</strong>. And the height of the steps did not depend on the sample, its size, or its purity. It was always 25,813 ohms divided by a <strong>whole number</strong>. [[klitzing1980]]

That number, <em>h/e²</em>, consists only of Planck’s constant and the charge of the electron. Nobody had expected such accuracy from a dirty solid. Today it is known to hold to parts in ten billion. Five years later von Klitzing received the Nobel Prize.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a gold leaf to the definition of the ohm.', 'The points are in order but not to scale.')),
 ('Skipping Along the Edge', '''
In a magnetic field an electron runs in a <strong>circle</strong>. In the middle of the strip it goes round and round and gets nowhere: the interior is an <strong>insulator</strong>.

At the edge it is different. There the circle is cut off. The electron bounces, begins a new arc, bounces again, and so <strong>skips</strong> along the wall. At the upper edge it goes to one side, at the lower to the other. It cannot turn round: every bounce bends it in the same sense.

If there is an obstacle in its way, it simply skips <strong>round</strong> it. For the way back it would have to cross to the far edge, and between lies the insulating interior. This is why the current flows without losses. And in the quantum picture each level filled gives exactly one such <strong>lane</strong>, with a conductance of <em>e²/h</em>. Three lanes, three units. [[halperin1982]]''', ('skip', 'Circles and skips.', 'Change the field and put an obstacle at the edge.')),
 ('The Staircase', '''
Quantum mechanics allows only certain circles. All electrons of one kind sit in one <strong>Landau level</strong>, and each level has room for one electron per flux quantum. If the magnet gets stronger, more fit into each, and fewer levels are needed.

If exactly two levels are full, the Hall resistance is <em>h/2e²</em>. So far, so good. But with a slightly stronger field the second level is no longer quite full. One would expect the resistance to rise at once. It does not. It <strong>stays</strong> level over a wide range, and at the same time the ordinary resistance along the strip falls to <strong>zero</strong>.

In very clean samples Daniel Tsui, Horst Störmer and Arthur Gossard found in 1982 steps at <strong>fractions</strong> such as one third. [[tsui1982]] That is another story, in which the electrons act together. And since 2019 the ohm in the international system has been fixed by the values of <em>h</em> and <em>e</em>, and is realised with the staircase.''', ('stairs', 'Resistance against magnetic field.', 'Change the dirt and the number of electrons.')),
 ('Why Dirt Helps', '''
In a perfectly clean crystal there would be no plateaus. The impurities <strong>make</strong> them. How?

Imagine the strip as a <strong>landscape</strong> with hills and valleys. Electrons in a strong field run along <strong>contour lines</strong>. Most contours are closed: small rings round a lake or a hilltop. Whoever sits there does not take part in transport. Now raise the water level, so fill in electrons. For a long time only the lakes grow, and nothing changes in the current. Only at a certain level, about half, do the lakes join up, and a coast runs from one end to the other. There, and only there, the resistance <strong>jumps</strong>.

The captive electrons act as a <strong>reserve</strong>. They come and go without the current noticing. So the plateau is as wide as the landscape is rough.''', ('lakes', 'A landscape fills with water.', 'Raise the level until the lakes join.')),
 ('Laughlin’s Pump', '''
But why should the steps be <strong>exactly</strong> equal, whatever the landscape? In 1981 Robert Laughlin gave an argument of breathtaking simplicity. [[laughlin1981]]

Bend the strip into a ring. Push a magnetic flux slowly through the middle of the ring, where no electron is. When exactly one <strong>flux quantum</strong> has gone in, all states are the same as before: nothing in the ring can tell the difference. But in the meantime charge may have moved from one edge to the other. How much? Since everything looks as before, only a <strong>whole number</strong> of electrons can have crossed.

A cycle that comes back to itself, and a whole number that says what has happened on the way: this is a winding number! In 1982 David Thouless and three colleagues wrote down the formula. [[thouless1982]] It contains nothing but the <strong>Berry curvature</strong> of Part 2, added up over all electron waves, though Berry’s paper did not yet exist.''', ('pump', 'One flux quantum, whole electrons.', 'Push the flux in and watch the states move.')),
 ('Inside and Outside', '''
So there are two explanations. One looks at the <strong>edge</strong>: lanes on which nobody can turn back. The other at the <strong>interior</strong>: a whole number that belongs to the bulk of the crystal. Both give the same answer. That is no coincidence but the central law of the subject, the <strong>bulk–boundary correspondence</strong>: the number inside says how many lanes there must be outside.

To see why, we take the smallest example there is. No magnet, no plane, just a row of atoms in pairs. It was invented to explain a plastic that conducts electricity. On to <a href="a-chain-with-two-ends.html">Part 4</a>.''', None)]
problems = [
 ('The unit', 'Calculate h/e² with h = 6.626 × 10⁻³⁴ J s and e = 1.602 × 10⁻¹⁹ C.', '25,813 Ω (with these rounded values 25,818).'),
 ('Third step', 'How large is the Hall resistance with four filled levels?', '25,813/4 = 6,453 Ω.'),
 ('Room in a level', 'How many electrons per square metre fit into one level at 10 tesla?', 'eB/h = 1.602 × 10⁻¹⁸/6.626 × 10⁻³⁴ = 2.4 × 10¹⁵.'),
 ('Which field?', 'A layer has 4.8 × 10¹⁵ electrons per m². At what field are exactly two levels full?', '4.8/2 = 2.4 × 10¹⁵ per level, so 10 tesla.'),
 ('Size of the circle', 'The smallest circle has a radius of √(ħ/eB). How large is it at 10 tesla?', '√(1.055 × 10⁻³⁴/1.602 × 10⁻¹⁸) = 8 nm.'),
 ('Accuracy', 'The steps are equal to 1 part in 10¹⁰. What would that be for the distance from Paris to Delhi (6,600 km)?', '0.7 millimetres.')]
openq = [('What exactly are the fractions good for?', 'In some fractional states there should be particles that remember the order in which they were exchanged. They could serve for computers.'), ('Does it work without a strong magnet?', 'In special layers yes, since 2013. Whether it will work at room temperature is open (Part 5).'), ('How wide are the edge lanes really?', 'Measurements show more structure than the simple picture of single lanes.')]
tryit = [('Skip a coin.', 'Roll a coin along a wall: after each bounce it curves back. That is how the electrons go.'), ('Flood a landscape.', 'Crumple foil, flatten it a little, and pour in water slowly. When do the lakes join?'), ('Measure Hall.', 'Hall sensors cost very little. With a microcontroller you can measure the field of a magnet.'), ('Look it up.', 'How does your country’s institute of standards realise the ohm?')]
myths = [('The cleaner, the better the plateaus.', 'Without any disorder there would be none.'), ('The current flows through the whole strip.', 'In the simple picture the extra current flows at the edge. In reality a part also flows inside, without changing the result.'), ('The steps depend on the material.', 'Silicon, gallium arsenide and graphene give the same unit.'), ('Electrons collide with the magnet.', 'The field only bends their path. It does no work on them.')]
keys = ['In a thin layer, cold and in a strong field, the Hall resistance has steps.', 'The steps are h/e² divided by whole numbers.', 'The current flows in lanes at the edge with no way back.', 'Disorder holds the plateaus in place.', 'The whole number is a winding number made of Berry curvature.']
quiz_intro = 'Ten quick questions on the staircase.'
people = [
 ('Edwin Hall', '1855–1938<br>United States', 'The Hall effect (1879)', 'Found it as a doctoral student, in a gold leaf on glass.'),
 ('Klaus von Klitzing', 'Germany', 'The quantum Hall effect (1980)', 'Nobel Prize 1985. The unit h/e² bears his name.'),
 ('Robert Laughlin', 'United States', 'The pump argument (1981)', 'Nobel Prize 1998 for explaining the fractions.'),
 ('Bertrand Halperin', 'United States', 'Lanes at the edge (1982)', 'Theoretician who showed why dirt cannot stop the current.')]
REFS = {
 'klitzing1980': ref('von Klitzing, K., Dorda, G. &amp; Pepper, M.', 1980, 'New method for high-accuracy determination of the fine-structure constant based on quantized Hall resistance', '<em>Physical Review Letters</em>, 45: 494–497.'),
 'laughlin1981': ref('Laughlin, R. B.', 1981, 'Quantized Hall conductivity in two dimensions', '<em>Physical Review B</em>, 23: 5632–5633.'),
 'halperin1982': ref('Halperin, B. I.', 1982, 'Quantized Hall conductance, current-carrying edge states, and the existence of extended states in a two-dimensional disordered potential', '<em>Physical Review B</em>, 25: 2185–2190.'),
 'thouless1982': ref('Thouless, D. J., Kohmoto, M., Nightingale, M. P. &amp; den Nijs, M.', 1982, 'Quantized Hall conductance in a two-dimensional periodic potential', '<em>Physical Review Letters</em>, 49: 405–408.'),
 'tsui1982': ref('Tsui, D. C., Stormer, H. L. &amp; Gossard, A. C.', 1982, 'Two-dimensional magnetotransport in the extreme quantum limit', '<em>Physical Review Letters</em>, 48: 1559–1562.')}
glossary = [
 G('Landau level', 'One of the allowed energies of electrons in a magnetic field. Each has room for one electron per flux quantum.', 'Landau levels'),
 G('Edge state', 'A state that lives only at the boundary of a material and can carry current there.', 'edge states'),
 G('Bulk–boundary correspondence', 'The law that a whole number of the interior fixes how many states there must be at the boundary.')]
