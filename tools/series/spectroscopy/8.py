title = 'The Weight of a Molecule'
summary = 'Give a molecule an electric charge and let it fly: light ones arrive first. So one weighs atoms, recognises isotopes and reads the letters of a protein.'
stand = 'How do you weigh an elephant without a scale? You let it run against the wind. John Fenn liked to say that he had taught elephants to fly, and he meant proteins.'
tags = ['spectroscopy', 'mass-spectrometry', 'chemistry', 'proteins', 'isotopes']
glance = (
 'how to weigh something by its flight, why molecules have several weights, how a whole protein gets into a vacuum, and how to read its sequence from fragments.',
 'None, but Part 4 helps. The idea of isotopes is in <a href="atoms-and-their-spectra.html">Atoms and Their Spectra</a>.',
 'four interactive figures: a race of ions, the pattern of isotopes, a protein with many charges and a puzzle of fragments, plus six worked problems.')
sections = [
 ('A Faint Line at 22', '''
In 1912 Joseph John Thomson sent charged gas atoms through electric and magnetic fields on to a photographic plate. Each mass drew a curve of its own. With neon he saw the expected one at mass 20, and beside it a second, very faint one at <strong>22</strong>. [[thomson1913]] Whatever he did to clean the gas, it stayed.

His assistant Francis Aston tried to solve the riddle, was interrupted by the war, and in 1919 built a better instrument, which gathered each mass into a sharp line. [[aston1919]] The result: neon consists of <strong>two kinds</strong> of atoms, chemically the same but of different weight. Aston found such isotopes in dozens of elements. Now it was also clear why chlorine has the odd atomic weight of 35.5. No chlorine atom weighs that much. It is the mean of 35 and 37.

This is no longer light that is split, but <strong>matter</strong>. Yet the result looks like a spectrum: a row of lines, only that the axis shows mass. So it is counted as spectroscopy, and in many laboratories it is the most important instrument.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a riddle in neon to the reading of proteins.', 'The points are in order but not to scale.')),
 ('A Race in a Vacuum', '''
The simplest scale for molecules is a <strong>race</strong>. One gives all of them the same charge and accelerates them with the same voltage. All then have the same energy. But with the same energy a heavy one is slower: four times the mass, half the speed. After a tube of a metre or two they arrive one after another, and a clock measures the time.

The times are short. An ion of mass 1,000 takes some twenty millionths of a second. So one can record tens of thousands of complete spectra each second and there is <strong>no upper limit</strong> on mass.

What limits the sharpness is the start. Not all ions stand in the same place or start with the same speed. A clever trick helps: at the end of the tube an <strong>electric mirror</strong> turns them round. The faster ones fly deeper into it and so take a longer way. At the detector all of the same mass arrive together again.''', ('tof', 'A race of ions.', 'Change voltage and length, then switch on the mirror.')),
 ('One Molecule, Several Weights', '''
One carbon atom in ninety is heavier by one neutron. With a small molecule one hardly notices. But a protein has thousands of carbon atoms, and it is practically impossible that <strong>none</strong> of them is heavy. So each molecule appears not as one line but as a small family of lines one mass unit apart.

The pattern tells a great deal. <strong>Chlorine</strong> gives itself away by a second line two units higher and a third as strong. With <strong>bromine</strong> both are almost equally strong. If one sees 9 : 6 : 1, there are two chlorine atoms in the molecule.

Small deviations tell even more. Maize and sugar cane take up slightly more heavy carbon than wheat or beets. So one can prove that someone has stretched honey with maize syrup. Heavy oxygen in ice cores tells how warm it was a hundred thousand years ago, and traces of lead in a tooth tell where a person grew up.''', ('iso', 'The pattern of isotopes.', 'Put a molecule together. How does chlorine show itself, and what do many carbon atoms do?')),
 ('Flying Elephants', '''
For decades large molecules were out of reach. To fly in a vacuum they had to become gas, and a protein that is heated <strong>chars</strong> like an egg in a pan.

In the 1980s two ways out were found almost at the same time. Koichi Tanaka in Kyoto mixed proteins with fine metal powder and glycerine and shot at them with a laser. [[tanaka1988]] By his own account the mixture came about by mistake. Franz Hillenkamp and Michael Karas in Germany embedded them in small coloured crystals, which is the way used today.

John Fenn took a needle under high voltage and <strong>sprayed</strong> the solution. [[fenn1989]] The droplets are charged and dry in flight until their charge tears them apart, again and again, until only the naked protein is left, with ten or twenty charges on it. What counts in the instrument is mass <strong>divided by charge</strong>, so even a giant lands in the ordinary range. It appears many times over, once for each number of charges, and from two neighbouring lines one can calculate its weight.''', ('esi', 'A protein with many charges.', 'Two neighbouring lines betray the mass. Try it out.')),
 ('Reading a Protein', '''
Knowing the weight does not mean knowing the molecule. So one weighs <strong>twice</strong>. First one picks out one mass, then lets these ions collide with a gas so that they break, and weighs the fragments.

A chain of amino acids likes to break at the links between them. One piece keeps the front end, the other the rear. If one sorts the fragments by weight, two neighbours differ by exactly <strong>one amino acid</strong>, and each has its own weight: glycine 57, alanine 71, tryptophan 186. So one reads the chain letter by letter from the distances.

Only two, leucine and isoleucine, weigh exactly the same, because they consist of the same atoms in a different order. Here the scale is blind.

With a computer and a library of all known genes one identifies in this way thousands of proteins from a single drop of blood in an hour.''', ('pep', 'A puzzle of fragments.', 'Read the sequence from the distances between the lines.')),
 ('Listening to Orbiting Ions', '''
The most exact instruments today do without a race. In the <strong>Orbitrap</strong> of Alexander Makarov ions circle round a spindle and swing to and fro along it. [[makarov2000]] The beat depends only on mass and charge. One lets thousands of them swing for a second, records the tiny current that they induce, and has a computer sort the beats. This is the idea of Parts 5 and 7, now for the third time.

In this way one distinguishes masses that differ by a millionth. That is enough to tell carbon monoxide from nitrogen, although both weigh about 28, because no two combinations of atoms have quite the same mass. The binding energy of the nuclei sees to that.

Such instruments search for doping, for poisons and for new drugs, and one flew to a moon of Saturn. They tell which atoms are in a molecule. But they destroy the sample. If one wants to know what a painting is made of, one needs something gentler. That is the next part.''', None)]
problems = [
 ('Speed', 'An ion of mass 1,000 with one charge is accelerated with 20,000 volts. How fast is it?', 'v = √(2 × 1.60 × 10⁻¹⁹ × 20,000/1.66 × 10⁻²⁴) = 6.2 × 10⁴ m/s, or 62 km/s.'),
 ('Flight time', 'How long does this ion take for 1.5 m?', '1.5/62,000 = 24 millionths of a second.'),
 ('Chlorine', 'Chlorine consists of 75.8% with mass 34.97 and 24.2% with mass 36.97. What is the mean?', '0.758 × 34.97 + 0.242 × 36.97 = 35.45.'),
 ('Two lines', 'A protein shows two lines, at 895.1 and 954.7, one charge apart. How many charges does the second have, and what is the mass? A proton weighs 1.007.', 'n = (895.1 − 1.007)/(954.7 − 895.1) = 15.0. M = 15 × (954.7 − 1.007) = 14,305. This is lysozyme from hen’s egg.'),
 ('A letter', 'Two neighbouring fragments lie at 404.2 and 503.3. Which amino acid lies between them: glycine 57.0, valine 99.1 or leucine 113.1?', 'The difference is 99.1, so valine.'),
 ('Nearly the same', 'Nitrogen has 28.00615 and carbon monoxide 27.99491. What resolving power is needed to separate them?', '28/0.01124 = 2,490.')]
openq = [('Can one weigh whole viruses?', 'Yes, by counting the charge of single particles. For large, untidy particles it is still slow.'), ('How does one see all proteins of a single cell?', 'A cell holds very little of each. A few thousand have been found, but not yet all.'), ('Can one tell mirror images apart?', 'They weigh exactly the same. With gases that slow one more than the other it sometimes works.')]
tryit = [('Close race.', 'In Figure 3, bring two masses close together and separate them with the mirror.'), ('Build PVC.', 'In Figure 4, look at a molecule with three chlorine atoms.'), ('Weigh a protein.', 'In Figure 5, calculate the mass from two lines before you look.'), ('Solve the puzzle.', 'In Figure 6, start with the first distance and name the letters one after another.')]
myths = [('A mass spectrometer weighs with a balance.', 'It measures flight times or beats of charged particles.'), ('All atoms of an element weigh the same.', 'Most elements have several isotopes.'), ('A heavier molecule always appears further to the right.', 'What counts is mass divided by charge.'), ('The instrument sees the molecule as it was.', 'It must charge it, and often it breaks on the way.')]
keys = ['With equal energy light ions fly faster. The flight time gives the mass.', 'Isotopes give each molecule a pattern that betrays chlorine, bromine and the number of carbon atoms.', 'Spraying or shooting with a laser brings proteins into the vacuum undamaged.', 'Several charges make several lines, and two neighbours give the mass.', 'From the distances between fragments one reads the sequence of a protein.']
quiz_intro = 'Ten quick questions on weighing molecules.'
people = [
 ('Joseph John Thomson', '1856–1940<br>Great Britain', 'The riddle of neon (1912)', 'Had already discovered the electron in 1897.'),
 ('Francis Aston', '1877–1945<br>Great Britain', 'The mass spectrograph (1919)', 'Won the Nobel Prize in Chemistry in 1922.'),
 ('John Fenn', '1917–2010<br>United States', 'Electrospray for proteins', 'Did his most famous work when he was about 70 years old.'),
 ('Koichi Tanaka', 'Japan', 'Proteins by laser (1988)', 'An engineer without a doctorate who shared the Nobel Prize in Chemistry in 2002.')]
REFS = {
 'thomson1913': ref('Thomson, J. J.', 1913, 'Rays of positive electricity', '<em>Proceedings of the Royal Society A</em>, 89: 1–20.'),
 'aston1919': ref('Aston, F. W.', 1919, 'A positive ray spectrograph', '<em>Philosophical Magazine</em>, 38: 707–714.'),
 'tanaka1988': ref('Tanaka, K., et al.', 1988, 'Protein and polymer analyses up to m/z 100 000 by laser ionization time-of-flight mass spectrometry', '<em>Rapid Communications in Mass Spectrometry</em>, 2: 151–153.'),
 'fenn1989': ref('Fenn, J. B., et al.', 1989, 'Electrospray ionization for mass spectrometry of large biomolecules', '<em>Science</em>, 246: 64–71.'),
 'makarov2000': ref('Makarov, A.', 2000, 'Electrostatic axially harmonic orbital trapping: a high-performance technique of mass analysis', '<em>Analytical Chemistry</em>, 72: 1156–1162.')}
glossary = [
 G('Time-of-flight mass spectrometer', 'An instrument that lets ions of equal energy race and finds their mass from the time of arrival.', 'time-of-flight mass spectrometers'),
 G('Electrospray', 'Spraying a solution under high voltage so that large molecules reach the vacuum undamaged and with many charges.', 'electrospray ionisation'),
 G('Tandem mass spectrometry', 'Weighing twice: first one mass is chosen, then its fragments are weighed.')]
