title = 'Answers from Dice'
summary = 'How does a neutron get through a wall? Too many paths to calculate them all. So one throws dice for a few thousand and counts. The idea came to a patient playing cards.'
stand = 'In 1946 Stanislaw Ulam was recovering from a serious illness and played solitaire. How often does a game come out? Ulam tried to calculate it, gave up, and had a better idea: play a hundred times and count.'
tags = ['simulation', 'monte-carlo', 'probability', 'numerical-methods', 'physics']
glance = (
 'how to calculate with chance, why dice beat every grid in many dimensions, how to get something out of rare events, and how a walk of small steps explores a crowd of particles.',
 'No earlier part is needed. The basics of chance are in the series <a href="../series/chance-and-evidence-series.html">Chance and Evidence</a>.',
 'four interactive figures: darts at a circle, dice against grids, a wall for neutrons and a dance floor full of discs, plus six worked problems.')
sections = [
 ('A Game of Patience', '''
There are more ways to shuffle a pack of cards than there are atoms in the Earth. So nobody can go through them all to find out how many games of solitaire come out. But one need not. A hundred games give a decent estimate, ten thousand a good one.

Ulam worked at Los Alamos and saw at once that the same trick would help with a much more serious question. A <strong>neutron</strong> flies through matter. After some distance it hits a nucleus. It may bounce off, be swallowed or split the nucleus. How many get through? The equations were hopeless. But one can play a neutron like a hand of cards: <strong>throw dice</strong> for the distance, dice for what happens, dice for the new direction. Repeat this with many neutrons and count.

John von Neumann worked out how to do it on ENIAC, where it first ran in 1948. The method needed a code name. Their colleague Nicholas Metropolis suggested <strong>Monte Carlo</strong>, after the casino to which one of Ulam’s uncles liked to go with borrowed money. [[metropolis1949]]''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From needles to neutrons.', 'The points are in order but not to scale.')),
 ('Darts at a Circle', '''
Throw darts blindly at a square with a quarter of a circle in it. The share that lands inside is π/4. Count, multiply by four, and you have π, without any geometry.

The result is never exact, but one knows <strong>how far</strong> off it probably is. That is the beauty of the method. The error shrinks with the square root of the number of throws. For one more decimal place you need <strong>a hundred times</strong> as many. This is slow, but it is certain.

But where does a computer, which always does exactly what it is told, get chance from? It calculates it. A rule turns one number into the next, so wildly that they look random. Good rules pass every test. Bad ones have hidden <strong>patterns</strong>. In 1968 George Marsaglia showed that the numbers of the usual generators, taken in groups, lie on a few neat planes. [[marsaglia1968]] Years of results were suddenly in doubt.

Sometimes real chance is not even wanted. If points avoid each other on purpose, they cover the square more <strong>evenly</strong>, and the error shrinks much faster.''', ('darts', 'π by throwing.', 'Compare good dice, bad dice and points that avoid each other.')),
 ('The Curse of Many Dimensions', '''
For the area under a curve, dice are a silly choice. A grid of a hundred points does it far better. For a volume in space one needs 100 × 100 × 100, a million. That still works.

But physics often has many more <strong>dimensions</strong>. For ten particles one needs thirty numbers to say where they are. A grid with only ten points along each would have 10³⁰ points. No computer will ever go through it. This is called the <strong>curse of dimensionality</strong>.

Dice do not care. Their error depends on the <strong>number</strong> of throws, not on the number of dimensions. From about five upwards they overtake simple grids, and after that there is no contest. For this reason banks use them for bundles of securities, and particle physicists for collisions in which hundreds of particles fly apart.''', ('dims', 'Dice against a grid.', 'Raise the number of dimensions and watch the lines cross.')),
 ('Rare Things', '''
A good wall lets only one neutron in a million through. If you play a million neutrons, perhaps one arrives. Perhaps none, or three. You have played for hours and know next to nothing.

The way out is a kind of <strong>honest cheating</strong>. One divides the wall into layers. Each neutron that gets one layer further is split, say into two, and each of them counts only half. In this way there are always enough on the way, even deep inside. The mean remains <strong>exactly right</strong>, since what is added in number is taken away in weight. But the chance fluctuations become much smaller.

Tricks of this kind are the true art. The protective walls of reactors, hospitals and space probes are calculated like this. The same goes for the light in animated films: there one follows random rays, and more cleverly chosen rays give less grain in the picture.''', ('shield', 'Through the wall.', 'Make the wall thicker. When do simple dice fail, and what does splitting do?')),
 ('A Walk through a Crowd', '''
How do atoms arrange themselves in a liquid? One might throw them at random into a box. But in a dense crowd two would <strong>always</strong> overlap. Practically every throw would be wasted.

In 1953 five people in Los Alamos found the solution. [[metropolis1953]] Start with some permitted arrangement. Choose one particle and move it a little at random. If it bumps into another, <strong>take the step back</strong>. If not, leave it. Then the next one. After many steps one has walked through typical arrangements, and it can be proved that all are visited fairly.

If the particles attract each other, there is a small addition: steps downhill in energy are always accepted, steps uphill only <strong>sometimes</strong>, the more rarely the higher and colder. The rule fits into five lines. Arianna Rosenbluth wrote the first program for it. Today it works in physics, statistics, medicine and in the search for good timetables. More on this can be found in <a href="bayesian-inference-from-prior-to-posterior.html">Bayesian Inference</a>.''', ('discs', 'Discs on a dance floor.', 'Make it crowded. At which density do they line up?')),
 ('Why Chance Is Honest', '''
It is curious that one can calculate something certain with something uncertain. But dice have one great advantage over all the methods in the earlier parts. They tell you <strong>how wrong</strong> they are. Repeat the game, look at how much the results differ, and you know the error. No grid does this by itself.

They also have weaknesses. The error shrinks slowly. A walk can get <strong>stuck</strong> in one corner and take it for the entire world, and then the calculated error is far too small. And for electrons, contributions with plus and minus cancel almost completely, so that only noise remains. This <strong>sign problem</strong> is one of the great unsolved tasks of physics.

One thing is missing in the walk through the crowd: <strong>time</strong>. The steps are invented, not real motion. It shows how atoms are arranged, but not how they move. If you want to see that, you must let them fly, atom by atom, with Newton’s laws and the methods from Part 3.''', None)]
problems = [
 ('Counting', 'Of 1,000 darts 791 land in the quarter circle. What is π, and about how large is the error?', '4 × 0.791 = 3.164. Error: 4 × √(0.785 × 0.215/1,000) = 0.05.'),
 ('One more decimal', 'How many darts bring the error down to 0.005?', 'A hundred times as many: 100,000.'),
 ('Grid', 'A grid has 20 points along each axis. How many are there in 8 dimensions?', '20⁸ = 2.6 × 10¹⁰.'),
 ('Wall', 'One neutron in 10,000 gets through. How many must be played for an error of 10%?', '100 must arrive, because √100/100 = 10%. So one million.'),
 ('Splitting', 'A neutron is split into two at each of ten layers. How much does one of the last pieces count?', '1/2¹⁰, about a thousandth.'),
 ('Uphill', 'A step costs as much energy as kT. How often is it accepted?', 'With the probability e⁻¹ = 37%.')]
openq = [('Can the sign problem be defeated?', 'For some special cases there are tricks. A general solution would let us calculate superconductors and neutron stars from first principles.'), ('How do you notice that a walk is stuck?', 'One starts several from different places and compares. There is no certain test.'), ('Do we need real chance?', 'For simulations good calculated dice are enough. For secret keys, real randomness from physics is used.')]
tryit = [('Play Ulam’s game.', 'Lay out twenty games of a simple solitaire and count. How large is the error?'), ('Look for patterns.', 'In Figure 3, choose the bad dice and many throws.'), ('Rescue the wall.', 'In Figure 5, set thickness 14, first without and then with splitting.'), ('Crowd the floor.', 'In Figure 6, raise the density to 0.8 and compare the peaks.')]
myths = [('Random methods are inaccurate.', 'They have a known error. That is more than many other methods can say.'), ('Computers cannot do chance.', 'They calculate numbers that pass practically all tests of chance.'), ('More throws help against bad dice.', 'No. The pattern just repeats.'), ('A step that is taken back does not count.', 'It does. The old arrangement is counted once more, or the mean would be wrong.')]
keys = ['Play a process many times with dice and count.', 'The error shrinks with the square root of the number, in any number of dimensions.', 'For rare events one plays many copies with smaller weights.', 'The rule of 1953 explores crowded arrangements with small random steps.', 'Dice tell you their own error, as long as they do not get stuck.']
quiz_intro = 'Ten quick questions on calculating with chance.'
people = [
 ('Stanislaw Ulam', '1909–1984<br>Poland, United States', 'The idea (1946)', 'Joked about having sunk so low as to publish numbers with decimal points.'),
 ('Arianna Rosenbluth', '1927–2020<br>United States', 'The first program of the rule (1953)', 'Took a doctorate at Harvard at the age of 21 and was also a champion fencer.'),
 ('Nicholas Metropolis', '1915–1999<br>United States', 'Name and computer', 'Built the machine MANIAC at Los Alamos.'),
 ('George Marsaglia', '1924–2011<br>United States', 'Tests for dice (1968)', 'Collected the toughest tests under the name Diehard.')]
REFS = {
 'metropolis1949': ref('Metropolis, N. &amp; Ulam, S.', 1949, 'The Monte Carlo method', '<em>Journal of the American Statistical Association</em>, 44: 335–341.'),
 'marsaglia1968': ref('Marsaglia, G.', 1968, 'Random numbers fall mainly in the planes', '<em>Proceedings of the National Academy of Sciences</em>, 61: 25–28.'),
 'metropolis1953': ref('Metropolis, N., Rosenbluth, A. W., Rosenbluth, M. N., Teller, A. H. &amp; Teller, E.', 1953, 'Equation of state calculations by fast computing machines', '<em>Journal of Chemical Physics</em>, 21: 1087–1092.')}
glossary = [
 G('Curse of dimensionality', 'The number of points of a grid grows so fast with the number of dimensions that it soon becomes useless.'),
 G('Pseudorandom numbers', 'Numbers calculated by a fixed rule that look as if they came from dice.', 'pseudorandom number')]
