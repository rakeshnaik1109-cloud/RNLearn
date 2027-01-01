title = 'From Ocean Waves to Qubits'
summary = 'The waves that announce El Niño are topological. So are one-way roads for sound, and perhaps the best memory for quantum computers. A last tour, and what the whole series comes down to.'
stand = 'Along the equator a wave travels eastward for thousands of kilometres and never the other way. Lord Kelvin calculated its like in 1879. Only in 2017 did somebody notice that there is a Chern number behind it.'
tags = ['topology', 'oceans', 'sound', 'quantum computing', 'topological physics']
glance = (
 'why the equator is an edge, how springs and pendulums become topological, what Majorana states are, and how a quantum computer could hide its errors in holes. And a look back.',
 'Parts 3 to 5.',
 'four interactive figures: waves at the equator, a chain of springs, a quantum wire and a memory on a doughnut, plus six worked problems.')
sections = [
 ('The Earth as a Topological Insulator', '''
Every few years the Pacific warms up off Peru: <strong>El Niño</strong>. Its herald is a bulge in the ocean, a few centimetres high and hundreds of kilometres wide. It travels along the equator from west to east in about two months. It does not run north or south, and above all: never <strong>west</strong>.

In 2017 Pierre Delplace, Brad Marston and Antoine Venaille had an idea. [[delplace2017]] What breaks the symmetry between directions here? The <strong>rotation of the Earth</strong>. It acts on water as a magnet does on electrons. But north of the equator it deflects to the right, south of it to the left. So the two hemispheres are two materials with <strong>opposite</strong> numbers. And the equator is the <strong>border</strong>.

The difference is 2. So there must be two kinds of wave that only run east. And there are: oceanographers and weather researchers have known both since the 1960s.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('A last round.', 'The points are in order but not to scale.')),
 ('Waves Along the Equator', '''
The theory of these waves was worked out by Taroh Matsuno in Kyoto in 1966. [[matsuno1966]] His diagram contains fast waves that run in both directions, slow ones that only run westward, and a <strong>gap</strong> in between.

And through the gap run two lines, from below to above, both with an eastward slope: the <strong>Kelvin wave</strong> and the <strong>Yanai wave</strong>. Compare the picture with the strip in <a href="the-number-that-cannot-change.html">Part 5</a>. It is the same.

That explains why these waves are so <strong>stubborn</strong>. Islands, storms and currents do not stop them: there is nowhere to be scattered to. In satellite data of the atmosphere both can be seen clearly. The mathematics of the quantum Hall effect, in the size of a planet.''', ('sea', 'Waves of the equator.', 'Choose a wave and a wavelength.')),
 ('Springs, Gyroscopes, Sound', '''
Newton’s laws are enough for topology. A chain of weights with alternately weak and strong springs is the chain of <a href="a-chain-with-two-ends.html">Part 4</a>. Shake it at a frequency in the gap: the interior does not stir, but the <strong>end</strong> dances.

With gyroscopes that hang from springs, Lisa Nash, William Irvine and colleagues in Chicago built a one-way road for vibrations. Roman Süsstrunk and Sebastian Huber in Zurich did it with 270 pendulums and a clever arrangement of springs, without any rotation. [[susstrunk2015]] For <strong>sound</strong> there are rings with fans, and plates with triangular pillars round whose corners sound runs without an echo.

Such models are more than toys. In them one can <strong>see</strong> the edge state, film it and touch it. In an electron one cannot. And perhaps they help to guide vibrations: away from a sensor, past a machine, or to a place where they can be used.''', ('spring', 'A chain that only dances at its end.', 'Shake it and look for the frequency.')),
 ('Half a Particle at Each End', '''
In 2001 Alexei Kitaev thought about a wire that is a special kind of <strong>superconductor</strong>. [[kitaev2001]] In it an electron can, so to speak, be taken apart into two halves, and one half sits at each end. These halves are called <strong>Majorana states</strong>, after Ettore Majorana, who in 1937 had thought of particles that are their own antiparticles.

Why is that exciting? Because information stored in such a pair is in <strong>neither</strong> end. Whoever disturbs the wire at one place learns nothing and destroys nothing. It would be a qubit protected by nature.

Since 2012 many groups have looked for it in thin semiconductor wires on superconductors. Signals have been reported, and some had to be <strong>withdrawn</strong>: ordinary states can look very similar. In 2025 a company presented a chip and met with a great deal of doubt among experts. The matter is not decided.''', ('wire', 'Kitaev’s wire.', 'Turn the knob until the zero states appear.')),
 ('A Memory on a Doughnut', '''
One can also turn it round. If nature supplies no topological material, build one from <strong>many ordinary qubits</strong>. Kitaev proposed that too: the <strong>toric code</strong>. [[kitaev2003]]

Qubits sit on the lines of a lattice that is closed like a doughnut. At each crossing one checks whether the number of flipped neighbours is even. An error leaves <strong>two</strong> conspicuous crossings behind, like a vortex and an antivortex. The repair: join them in pairs by the shortest way. Whether one has found the same way as the error does not matter. Only if error and repair together form a loop <strong>round the doughnut</strong> is the information spoilt.

The larger the doughnut, the less likely that is, as long as errors are rare enough, below about 10%. In a flat form, as the <strong>surface code</strong>, this is today the plan of several builders of quantum computers. In 2024 Google showed that the larger version really does make fewer errors.''', ('code', 'Errors on a doughnut.', 'Choose error rate and size and let it repair.')),
 ('What Remains of the Series', '''
We began with a coffee cup. The same question, “what cannot be changed a little?”, has led us to the definition of the ohm, to insulators with a metal skin, to light that flows round obstacles, to whirls in magnets and to waves that cross an ocean.

Three sentences sum it up. First: something that <strong>closes</strong> on itself can carry a whole number. Second: such a number can only change if a <strong>gap closes</strong>. Third: where two different numbers meet, something <strong>must</strong> live at the border.

And a warning. “Topological” has become a word that sells well. Ask each time: Which number? Protected against what? How large is the gap? And is there a simpler solution?

If you would like to go on: the quantum side is the subject of <a href="../series/quantum-computing-series.html">Quantum Computing from Scratch</a>, and light on chips that of <a href="../series/photonics-on-a-chip-series.html">Photonics on a Chip</a>.''', None)]
problems = [
 ('Crossing the Pacific', 'A Kelvin wave runs at 2.5 m/s. How long does it need for 14,000 km?', '5.6 × 10⁶ s, about 65 days.'),
 ('How wide?', 'The width of the wave is √(c/β) with c = 2.5 m/s and β = 2.3 × 10⁻¹¹ per m and s. How large is it?', '√(1.1 × 10¹¹ m²) = 330 km.'),
 ('Border', 'North has the number 1, south −1. How many one-way waves must there be?', '1 − (−1) = 2: Kelvin and Yanai.'),
 ('Fading halves', 'The Majorana states fade by a factor e every 100 nm. By how much do they overlap in a 2 µm wire?', 'e⁻²⁰ = 2 × 10⁻⁹.'),
 ('Doughnut', 'A toric code has 5 × 5 crossings. How many qubits lie on the lines?', '2 × 25 = 50.'),
 ('Too long', 'How many errors at least must lie in a row on a 5 × 5 doughnut to spoil the repair?', '3: then the shorter way round closes the loop with 2 more.')]
openq = [('Do Majorana states exist?', 'The theory is clear. An experiment that convinces all specialists is missing.'), ('Is there topology in stars?', 'In the Sun and in stars one-way waves are being sought by the same method.'), ('Where will it be of use?', 'The ohm has its standard. Quantum computers are trying surface codes. Almost everything else is still open.')]
tryit = [('Watch El Niño.', 'Weather services publish maps of sea level along the equator. Can you find a Kelvin wave running eastward?'), ('Build the chain.', 'Magnets or weights with alternately soft and hard rubber bands. Shake it gently. Does the end dance?'), ('Play the code.', 'In Figure 6 find the error rate at which the larger doughnut no longer helps.'), ('Three questions.', 'Put the three questions of the last section to the next news item about a topological invention.')]
myths = [('Topology only concerns very small things.', 'It also works for waves that are thousands of kilometres long.'), ('Majorana states have been proved and are in use.', 'The evidence is disputed.'), ('A topological quantum computer makes no errors.', 'Errors become rarer exponentially with size, but never zero.'), ('The theory of the equatorial waves was wrong until 2017.', 'It was right. What was new was the reason for their sturdiness.')]
keys = ['The equator is a border between two topological media.', 'Springs, gyroscopes and sound have edge states too.', 'Majorana states would store information in two places at once.', 'Error-correcting codes use loops round a doughnut.', 'Always ask: which number, protected against what, and how large is the gap?']
quiz_intro = 'The last ten questions of the series.'
people = [
 ('Taroh Matsuno', 'Japan', 'Waves at the equator (1966)', 'His diagram hangs in weather services all over the world.'),
 ('Brad Marston', 'United States', 'Topology of ocean waves (2017)', 'Solid-state physicist who turned to the climate.'),
 ('Ettore Majorana', '1906–1938 (?)<br>Italy', 'Particles that are their own antiparticles (1937)', 'Disappeared on a voyage by ship. His fate is unknown.'),
 ('Alexei Kitaev', 'Russia, United States', 'The wire (2001) and the toric code', 'Showed that topology could protect a quantum computer.')]
REFS = {
 'matsuno1966': ref('Matsuno, T.', 1966, 'Quasi-geostrophic motions in the equatorial area', '<em>Journal of the Meteorological Society of Japan</em>, 44: 25–43.'),
 'kitaev2001': ref('Kitaev, A. Yu.', 2001, 'Unpaired Majorana fermions in quantum wires', '<em>Physics-Uspekhi</em>, 44: 131–136.'),
 'kitaev2003': ref('Kitaev, A. Yu.', 2003, 'Fault-tolerant quantum computation by anyons', '<em>Annals of Physics</em>, 303: 2–30.'),
 'susstrunk2015': ref('Süsstrunk, R. &amp; Huber, S. D.', 2015, 'Observation of phononic helical edge states in a mechanical topological insulator', '<em>Science</em>, 349: 47–50.'),
 'delplace2017': ref('Delplace, P., Marston, J. B. &amp; Venaille, A.', 2017, 'Topological origin of equatorial waves', '<em>Science</em>, 358: 1075–1077.')}
glossary = [
 G('Kelvin wave', 'A long wave in sea or air that runs along a coast or the equator in one direction only.', 'Kelvin waves'),
 G('Majorana state', 'A predicted state at the end of certain superconducting wires that would be, so to speak, half an electron.', 'Majorana states'),
 G('Toric code', 'A way of storing quantum information in many qubits on a closed lattice so that only loops round it can destroy it.')]
