title = 'Electrons Knocked Loose'
summary = 'X-rays knock electrons out of atoms. From what flies out one can tell which elements are there, how they are bound and what lies hidden under the paint of an old picture.'
stand = 'Beneath a meadow painted by Vincent van Gogh a woman has been looking out of the dark for over a hundred years. In 2008 she was seen again, without removing a single flake of paint.'
tags = ['spectroscopy', 'x-rays', 'surfaces', 'art', 'atoms']
glance = (
 'how X-rays sort the elements, why one electron tells how an atom is bound, how one looks only a few nanometres deep, and how to find a painting under a painting.',
 'Parts 1 and 8. More on the light quantum in <a href="light-quanta-and-the-bohr-atom.html">Light Quanta and the Bohr Atom</a>.',
 'four interactive figures: a survey of electrons, the bonds of carbon, a thin skin of oxide and a hidden portrait, plus six worked problems.')
sections = [
 ('The Woman Under the Meadow', '''
Van Gogh often had no money for canvas and painted over his own pictures. Under the "Patch of Grass" of 1887 one had long suspected a head, but ordinary X-ray pictures showed only a shadow. In 2008 Joris Dik, Koen Janssens and their colleagues took the painting to a particle accelerator in Hamburg and scanned it for two days with a fine beam of <strong>X-rays</strong>. [[dik2008]]

At each point the atoms of the paint lit up, but in X-ray light. Lead, mercury, antimony and zinc each did so in their own <strong>tone</strong>. From the map of mercury came red lips and cheeks, from antimony yellow highlights. The woman was there again, even in colour.

It is the idea of Bunsen’s flame, carried over to X-rays. Outer electrons give visible lines that change with every bond. But deep inside the atom sit electrons that hardly notice the outside world. Whoever asks <strong>them</strong> learns which element it is, no matter in what compound.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a straight line to a hidden face.', 'The points are in order but not to scale.')),
 ('Weighing Electrons by Speed', '''
If one shines X-rays on something, electrons fly out. Einstein explained the rule in 1905: each photon gives all its energy to <strong>one</strong> electron. Part of it is used up to free the electron, the rest becomes speed. If one knows the energy of the light and measures the speed, subtraction gives how <strong>firmly</strong> the electron was bound.

This was known for a long time, but the electrons lose energy on their way out, and the spectra were blurred. Kai Siegbahn in Uppsala built an instrument in the 1950s that was so exact that he saw a sharp line in front of each blurred edge: electrons that had come out <strong>undisturbed</strong>. [[siegbahn1982]]

So each element shows its staircase of lines. In between are others that do not shift when one changes the light. They were found by Lise Meitner and Pierre Auger in the 1920s: an outer electron drops into the hole, and the energy that is freed throws out yet <strong>another</strong> electron. Its speed depends only on the atom.''', ('survey', 'A survey of a surface.', 'Name the elements, then change the X-ray source. Which lines move?')),
 ('How an Atom Is Bound', '''
Siegbahn noticed that the line of an element does not always lie in the same place. With sodium thiosulphate, whose molecule has two sulphur atoms, he saw <strong>two</strong> lines for sulphur. It is the same element, but in different surroundings.

The reason is simple. If a neighbour pulls electrons away from an atom, the rest are held more firmly, because fewer others shield the nucleus. The line moves to a <strong>higher</strong> binding energy. A carbon atom beside hydrogen lies at 285 electronvolts, one beside an oxygen a good one higher, one with two fluorine atoms seven higher.

The areas count the atoms. So one can read off a plastic film how many carbon atoms are bound in which way. Siegbahn therefore called his method <strong>electron spectroscopy for chemical analysis</strong>. In 1981 he received the Nobel Prize for it, 57 years after his father Manne had received one for X-ray spectra.''', ('bond', 'The bonds of carbon.', 'Compare three plastics. Which hump belongs to which atom?')),
 ('Only the Skin', '''
X-rays pass through a sheet of plastic without trouble. The electrons do not. On average they get only <strong>two or three nanometres</strong> far in a solid before they collide and lose energy. So sharp lines come only from the uppermost ten or so layers of atoms.

This is a limit and a blessing. Many things are decided at the surface: whether a metal rusts, whether glue sticks, whether a catalyst works. And one must work in a very good vacuum, or else a layer of dirt covers the sample within seconds.

If one looks at a <strong>slant</strong>, the path to the outside becomes longer, and one sees even less deep. From the comparison of two angles follows how thick a skin is. In this way chip makers measure layers of oxide a few atoms thin, and one learned why stainless steel does not rust: a layer of chromium oxide two nanometres thick protects it.''', ('skin', 'A skin of oxide.', 'Tilt the sample. What becomes of the signal from below?')),
 ('Moseley’s Straight Line', '''
What happens to the hole that was left behind? Often an outer electron falls into it and gives off a light quantum, an <strong>X-ray line</strong>. In 1913 Henry Moseley in Manchester measured such lines from one element after another. He was 25 years old. He took the square root of the frequency, and all points lay on a <strong>straight line</strong>. [[moseley1913]]

What counted was the place in the periodic table, not the weight. Until then this number had only been a kind of page number. Moseley showed that it is real: the charge of the nucleus. Where a point was missing in his line, an element was missing too, and he predicted four of them. Two years later he fell at Gallipoli, 27 years old.

His line is used today in every scrapyard and in customs. A device like a hairdryer, held against a metal, says after two seconds what is in it. And because X-rays penetrate paint and come out again, one can scan paintings <strong>through</strong> all their layers.''', ('paint', 'A picture under a picture.', 'Tune in to one element after another. Which layer does each show?')),
 ('Gentle Questions', '''
Each of the methods has its strength. X-ray light comes from deep down, up to a millimetre, and needs no vacuum. It is made for paintings, coins, soil and for the rovers on Mars. Electrons come only from the skin but tell about bonds as well.

With very bright sources one can go on. If one tunes the X-rays to exactly the step of an element, one hears how its neighbours are arranged. If one uses laser light in the ultraviolet, one sees not only the energy but also the <strong>direction</strong> of the electrons and can draw the bands of a solid, as described in <a href="../series/semiconductors-and-electronics-series.html">Semiconductors and Electronics</a>.

Up to now the sample was always in front of us. We could touch it, light it, weigh it. What is left when this is not possible, because it is light-years away or because only one molecule in a million million is of interest? This is what the last part is about.''', None)]
problems = [
 ('Speed becomes binding', 'X-rays with 1,486.6 eV knock an electron out of carbon. It flies with 1,201.6 eV. How firmly was it bound?', '1,486.6 − 1,201.6 = 285.0 eV.'),
 ('Another lamp', 'With magnesium light one has 1,253.6 eV. With what energy does the same electron fly?', '1,253.6 − 285.0 = 968.6 eV. The binding energy stays the same.'),
 ('Moseley', 'Kα lines lie at about 10.2 eV × (Z − 1)². Which energy has copper, Z = 29?', '10.2 × 28² = 8,000 eV. Measured: 8,048 eV.'),
 ('Unknown element', 'A line lies at 6.40 keV. Which element is it?', '√(6,400/10.2) = 25.0, so Z = 26: iron.'),
 ('A thin skin', 'Electrons get 3 nm far on average. How much of the signal from below comes through a skin of 6 nm, seen straight on?', 'e⁻² = 0.135, or about 14%.'),
 ('Tilted', 'How much is it if one looks at 60° to the perpendicular?', 'The path is 6/cos 60° = 12 nm, e⁻⁴ = 1.8%.')]
openq = [('Can one measure surfaces in liquid?', 'In a battery or on a catalyst the interesting things happen in contact with liquid. With thin windows and new pumps it works, but with little signal.'), ('What else lies under old paintings?', 'Only a few have been scanned completely. The devices have become portable, and new surprises come every year.'), ('How far do electrons really get?', 'For many materials the distance is known only to about ten per cent, and that limits every thickness measured in this way.')]
tryit = [('Change the lamp.', 'In Figure 3, look for the lines that stay in place when you switch the source.'), ('Count atoms.', 'In Figure 4, estimate the areas in the plastic of drinks bottles.'), ('Look at a slant.', 'In Figure 5, make the silicon beneath a 5 nm skin disappear.'), ('Find her.', 'In Figure 6, tune in to mercury.')]
myths = [('X-rays only show bones and metal.', 'They also make each element shine in a tone of its own.'), ('All electrons in an atom are alike.', 'The inner ones are bound hundreds of times more firmly.'), ('One can see everything in a sample with electrons.', 'Only the uppermost few nanometres.'), ('The periodic table is ordered by weight.', 'It is ordered by the charge of the nucleus.')]
keys = ['Energy of light minus energy of flight gives how firmly an electron was bound.', 'Neighbours that pull electrons away shift the line. So one sees the kind of bond.', 'Electrons come only from the top few nanometres.', 'The root of the X-ray frequency grows evenly with the nuclear charge.', 'Scanned X-ray light shows hidden layers in paintings.']
quiz_intro = 'Ten quick questions on inner electrons.'
people = [
 ('Henry Moseley', '1887–1915<br>Great Britain', 'Order in the periodic table (1913)', 'He fell in the First World War. Many held it to be its most costly single loss.'),
 ('Lise Meitner', '1878–1968<br>Austria, Sweden', 'Electrons without light (1922)', 'Later explained nuclear fission with Otto Frisch.'),
 ('Kai Siegbahn', '1918–2007<br>Sweden', 'Electron spectroscopy for chemistry', 'Won the Nobel Prize in Physics in 1981.'),
 ('Koen Janssens', 'Belgium', 'X-ray maps of paintings', 'Studies old masters with light from particle accelerators.')]
REFS = {
 'moseley1913': ref('Moseley, H. G. J.', 1913, 'The high-frequency spectra of the elements', '<em>Philosophical Magazine</em>, 26: 1024–1034.'),
 'siegbahn1982': ref('Siegbahn, K.', 1982, 'Electron spectroscopy for atoms, molecules, and condensed matter', '<em>Science</em>, 217: 111–121.'),
 'dik2008': ref('Dik, J., et al.', 2008, 'Visualization of a lost painting by Vincent van Gogh using synchrotron radiation based X-ray fluorescence elemental mapping', '<em>Analytical Chemistry</em>, 80: 6436–6442.')}
glossary = [
 G('X-ray photoelectron spectroscopy', 'Measuring the energy of electrons that X-rays knock out of a surface. It shows the elements in the top few nanometres and how they are bound.', 'XPS'),
 G('X-ray fluorescence', 'X-ray light that atoms give off when an inner electron has been knocked out. Its energy tells the element.'),
 G('Auger electron', 'An electron thrown out when another one falls into a hole deep inside the atom. Its energy depends only on the atom.', 'Auger electrons'),
 G('Moseley’s law', 'The square root of the frequency of X-ray lines grows evenly with the charge of the nucleus.')]
