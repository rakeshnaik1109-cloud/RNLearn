title = 'Atoms in a Box'
summary = 'Give a computer nothing but atoms and Newton’s laws, and it finds melting, boiling and diffusion all by itself. That is how we look at proteins, glass and metals today.'
stand = 'In 1964 a computer in Illinois moved 864 atoms of argon, one tiny step after another. Nobody had told it what a liquid is. When it stopped, it had made one.'
tags = ['simulation', 'molecular-dynamics', 'matter', 'thermodynamics', 'physics']
glance = (
 'how two atoms attract and repel, how solid, liquid and gas come about without being put in, how short the time steps must be, and how one measures in a simulation.',
 'Part 3, since the leapfrog does the work here. Temperature as motion is explained in the series <a href="../series/heat-chance-and-entropy.html">Heat, Chance and Entropy</a>.',
 'four interactive figures: two atoms, a box you can heat, a time step that is too long and atoms that wander, plus six worked problems.')
sections = [
 ('What Happens If You Just Let Them Go', '''
“Everything is made of atoms.” If only one sentence of science could survive, said Richard Feynman, it should be this one. They move all the time, attract each other when they are a little apart and repel when they are squeezed together.

If that is so, one can try a bold experiment. Put some hundred atoms into a computer. Give them the rule for attraction and repulsion, and Newton’s law. Say nothing about melting or boiling, about pressure or stickiness. Then press <strong>Start</strong> and watch.

Berni Alder and Thomas Wainwright did this in California in 1957, with hard balls that only bounce. To everyone’s surprise the balls <strong>froze</strong>: when they were packed densely enough, they arranged themselves in rows, although nothing attracted them. [[alder1957]] Many did not believe it. In 1964 Aneesur Rahman took real forces, those between atoms of argon, and got a liquid whose atoms wandered about just as fast as measured. [[rahman1964]] A new kind of microscope had been invented. It is made of numbers.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From hard balls to living cells.', 'The points are in order but not to scale.')),
 ('Two Atoms', '''
Argon is a noble gas. Its atoms make no bonds. Still, they stick together a little, because the clouds of electrons in two neighbours sway in step. This attraction falls off steeply with distance. If the atoms come too close, their clouds overlap, and they repel with great force.

In 1924 John Lennard-Jones put both into a simple formula. It has only two numbers: how <strong>large</strong> an atom is, and how <strong>strongly</strong> it sticks. For argon these are 0.34 millionths of a millimetre and an energy that corresponds to a temperature of about 120 kelvin.

This says a lot. If atoms move with much more energy than the hollow is deep, they do not stay together, and argon is a gas. If they move with much less, they stay caught, and it is solid. In fact argon boils at 87 kelvin. The entire life of matter takes place in this <strong>shallow hollow</strong>.''', ('pair', 'The hollow between two atoms.', 'Move the atoms. Where are they pulled, where pushed?')),
 ('Solid, Liquid, Gas', '''
Now a whole box. At each step the computer works out the force between all pairs, moves all atoms a tiny bit with the leapfrog from Part 3 and starts again. To avoid walls, an atom that leaves on the right comes in again on the <strong>left</strong>. The box is then like a tile in an endless pattern.

What is temperature here? Simply the mean energy of motion. If you want it to be warmer, you speed all the atoms up a little.

And then one sees it. In the cold the atoms gather in rows and only tremble. A little warmer, the rows dissolve, but the atoms stay together: a <strong>drop</strong>. Warmer still, one after the other breaks away until all fly about freely. Nobody has programmed these words. To tell the states apart, one counts how often a certain <strong>distance</strong> occurs. Many sharp peaks mean a crystal, a few soft ones a liquid. This is exactly what one measures with X-rays on the real thing.''', ('box', 'Heat the box.', 'Begin cold and go up. When do the rows dissolve, when does the drop?')),
 ('A Millionth of a Billionth', '''
Atoms tremble quickly. In argon a to and fro takes about a trillionth of a second, in a water molecule a hundredth of that. The time step has to be much shorter still, usually <strong>one or two femtoseconds</strong>, that is millionths of a billionth of a second.

If it is a little too long, the energy wavers. If it is far too long, two atoms jump into each other in one step. The next one flings them apart with absurd force, they hit others, and within a few steps the box has <strong>exploded</strong>. Everyone who does this work has seen it.

This is the great burden of the method. For one <strong>second</strong> of real time one would need a million billion steps. A protein often folds in thousandths of a second. Special computers have been built for this alone, such as Anton in New York, which reached a thousandth of a second for a small protein around 2010.''', ('step', 'The energy tells all.', 'Lengthen the time step until the box explodes.')),
 ('Measuring in the Machine', '''
A simulation gives billions of numbers: where each atom was at each moment. The physics lies in clever <strong>means</strong>.

For example: how fast does an atom wander? Follow each and note how far it has got from its start. Square this distance and take the mean over all. In a solid this value soon stops, since each atom only trembles in its cage. In a liquid it grows evenly, as in a <a href="fluctuations-random-walks-and-noise.html">random walk</a>. The slope gives the <strong>diffusion coefficient</strong>, and one can compare it with a drop of ink in water. In a gas it shoots up.

In the same way one gets pressure, viscosity and the conduction of heat. For argon the results agree with measurements to a few per cent. In this way the box is <strong>tested</strong>. Only then does one trust it in places where nobody can measure, such as the inside of a planet or the narrow gate in the skin of a nerve cell.''', ('wander', 'How far do they get?', 'Follow the atoms in a solid, a liquid and a gas.')),
 ('From Argon to Life', '''
Since then the boxes have grown from 864 atoms to <strong>billions</strong>. Whole viruses have been simulated, cracks in metal, and the flow of ions through the channels in our nerves. In 2013 Martin Karplus, Michael Levitt and Arieh Warshel received the Nobel Prize in Chemistry for bringing large molecules into the computer.

The weak point is the <strong>forces</strong>. For argon a formula with two numbers is enough. For proteins there are thousands of numbers, adjusted with great effort, and they are never quite right. It is better to calculate the forces from quantum mechanics at each step, but that is a thousand to a million times slower. In recent years neural networks have learned these forces from examples. They are nearly as good and much faster.

Now you know the main tools: steps, grids, pieces, dice and atoms. One question has run through all the parts. A computer <strong>always</strong> gives an answer. How do you know whether it is right?''', None)]
problems = [
 ('Pairs', 'How many pairs are there among 864 atoms?', '864 × 863/2 = 372,816.'),
 ('Steps', 'How many steps of 2 femtoseconds are there in a nanosecond?', '10⁻⁹/(2 × 10⁻¹⁵) = 500,000.'),
 ('Speed', 'How fast is an argon atom (6.6 × 10⁻²⁶ kg) at 90 K? Use ½mv² = 3/2 kT.', '√(3 × 1.38 × 10⁻²³ × 90/6.6 × 10⁻²⁶) = 240 m/s.'),
 ('Per step', 'How far does it get in 10 femtoseconds, compared with its size of 0.34 nm?', '240 × 10⁻¹⁴ = 2.4 × 10⁻¹² m, less than a hundredth.'),
 ('Wandering', 'In liquid argon D = 2.4 × 10⁻⁹ m²/s. How far does an atom get in a microsecond? Use √(6Dt).', '√(6 × 2.4 × 10⁻⁹ × 10⁻⁶) = 1.2 × 10⁻⁷ m, a ten-thousandth of a millimetre.'),
 ('A drop of water', 'A drop has about 10²¹ molecules. How many times larger is it than a box with 10¹⁰ atoms?', 'About a hundred billion times.')]
openq = [('Where do the forces come from?', 'Learned forces are improving fast. Whether they are still right in situations they have never seen is hard to tell.'), ('How do you bridge the times?', 'Folding, ageing and breaking take seconds to years. There are tricks to push rare events, but each needs an idea of what will happen.'), ('What is glass?', 'Atoms get slower and slower without lining up. Simulations show this well, but there is no agreed explanation yet.')]
tryit = [('Melt.', 'In Figure 4, go from 10 K upwards in small steps.'), ('Explode.', 'In Figure 5, find the longest step at which the energy still holds.'), ('Compare cages.', 'In Figure 6, look at the paths in the solid.'), ('Shake a tray.', 'Put equal coins or marbles on a tray and jiggle it. They arrange themselves in triangles.')]
myths = [('One has to tell the computer what a liquid is.', 'It arises by itself from the forces and the motion.'), ('Without attraction nothing freezes.', 'Hard balls line up if they are packed densely enough.'), ('A few hundred atoms say nothing about a real substance.', 'For many properties they are enough, since atoms notice only their neighbours.'), ('The computer shows how the atoms really flew.', 'The single paths are chaotic and soon wrong. The means are right.')]
keys = ['Forces between pairs plus Newton’s law are enough to make solids, liquids and gases.', 'Atoms attract at a distance and repel when they are too close.', 'Temperature is the mean energy of motion.', 'Time steps are femtoseconds. If they are too long, the box explodes.', 'Physics is read from means, such as distances and wanderings.']
quiz_intro = 'Ten quick questions on atoms in the computer.'
people = [
 ('Berni Alder', '1925–2020<br>United States', 'Hard balls that freeze (1957)', 'Defended the frozen balls when many experts doubted them.'),
 ('Aneesur Rahman', '1927–1987<br>India, United States', 'Liquid argon (1964)', 'Later simulated liquid water for the first time together with Frank Stillinger.'),
 ('John Lennard-Jones', '1894–1954<br>Great Britain', 'The force between two atoms (1924)', 'Added the name Lennard on marrying.'),
 ('Martin Karplus', 'Austria, United States', 'Proteins in motion (1977)', 'Nobel Prize in Chemistry in 2013, together with Michael Levitt and Arieh Warshel.')]
REFS = {
 'alder1957': ref('Alder, B. J. &amp; Wainwright, T. E.', 1957, 'Phase transition for a hard sphere system', '<em>Journal of Chemical Physics</em>, 27: 1208.'),
 'rahman1964': ref('Rahman, A.', 1964, 'Correlations in the motion of atoms in liquid argon', '<em>Physical Review</em>, 136: A405–A411.')}
glossary = [
 G('Molecular dynamics', 'Simulating matter by moving all atoms in tiny steps with Newton’s law.'),
 G('Lennard-Jones potential', 'A simple formula for the energy of two atoms: strong repulsion up close, weak attraction further out.'),
 G('Periodic boundary', 'A trick to avoid walls: whatever leaves the box on one side comes in on the other.', 'periodic boundaries')]
