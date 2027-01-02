title = 'Breeding Better Mirrors'
summary = 'Mirrors with parents and children, designs that are cooled like metal and swarms that hunt for the best coat. Methods borrowed from nature, and an honest contest with a surprising winner.'
stand = 'The antenna looks as if somebody had bent a paper clip in anger. No engineer drew it. It has parents, grandparents and a few hundred generations of ancestors, and it flew into space.'
tags = ['inverse design', 'genetic algorithms', 'optimisation', 'evolution', 'thin films']
glance = (
 'how designs inherit, why copying errors are needed, what slow cooling has to do with searching, how a swarm shares news, and how to compare methods fairly.',
 '<a href="lost-in-the-mountains.html">Part 3</a>: valleys and being stuck in them.',
 'four interactive figures: forty stacks that evolve, walkers in a cooling landscape, a swarm over a real map and a contest of four methods, plus six worked problems.')
sections = [
 ('When There Is No Slope', '''
In the last part we walked downhill. For that one needs a slope: make a film a little thicker, and the merit changes a little.

But many choices are <strong>either-or</strong>. A slice is made of this glass or that one. A hole is there or not. Between titanium oxide and silica there is no “a little”. So there is no slope, and the foot finds nothing to feel.

Here is our example for this part. A stack has <strong>24 slices</strong>, each 45 nanometres thick, each of one of two materials. It is to reflect green and let all else pass. That makes 2²⁴ stacks, almost 17 million. This is a small problem that a computer could just about try out completely. But we pretend that each calculation is expensive, as in real life, and ask: who finds a good stack with a few hundred tries?

Nature has the same problem. It cannot calculate which feather is best, and there is no formula for a bird. It still found the eagle. So people have copied from nature, and not only from life: also from <strong>cooling metal</strong> and from <strong>flocks</strong>.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a book on adaptation to cheating creatures.', 'The points are in order but not to scale.')),
 ('Parents, Children, Errors', '''
A <strong>genetic algorithm</strong> keeps a whole population. Ours has 40 stacks, at first thrown at random. Then the same thing happens again and again:

Good stacks are <strong>chosen</strong> as parents more often. Two parents are <strong>mixed</strong>: a piece of one, the rest from the other. And when copying, small <strong>errors</strong> happen: a slice flips to the other material.

Each of the three is needed. Without choice it is blind trying. Without errors soon everybody is a copy of everybody, and nothing new can arise. With too many errors every good idea is destroyed before it can spread. Try it out. You will see bands appear in the picture: pieces that have proved themselves and that all rows share.

John Holland made this idea known in a book in 1975. Its most famous child flies in space: in 2006 three small NASA satellites took off with antennas bred on a computer. When the plan of the mission changed, the engineers did not have to start anew. They changed the wish and let it <strong>breed again</strong>. [[hornby2011]]

Evolution takes the wish literally, by the way. Researchers once bred creatures that were to cover ground quickly. They grew <strong>very tall and fell over</strong>. Dozens of scientists have collected such true stories. [[lehman2020]]''', ('breed', 'Forty stacks and their descendants.', 'Move the generation slider. Then set the errors to 0%.')),
 ('Cooling Like Metal', '''
A smith who cools hot metal quickly gets it hard and full of flaws. Cooled <strong>slowly</strong>, the atoms have time to find their best places. They jiggle, and while it is hot they jiggle even out of comfortable but poor places.

In 1983 Scott Kirkpatrick, Daniel Gelatt and Mario Vecchi at IBM turned this into a search method, <strong>simulated annealing</strong>. Their aim was the layout of computer chips. [[kirkpatrick1983]] The rule is simple: a step that improves is always taken. A step that makes things <strong>worse is taken too</strong>, sometimes, with a chance that depends on the heat. At the start much is allowed, at the end almost nothing.

So the walker can climb out of a small valley as long as it is hot. The deeper the valley, the harder it is to leave. When it gets cold, most are in the deep ones.

The price is <strong>time</strong>. Cooled too quickly, the walkers freeze where they happen to be. There is even a proof that infinitely slow cooling always finds the best. But nobody has that much time, so one chooses a schedule and hopes.''', ('cool', 'Hot walkers.', 'Set the heat to zero. Then try different numbers of steps.')),
 ('A Swarm Shares the News', '''
Starlings at dusk have no leader, and yet they move as one. James Kennedy and Russell Eberhart wanted to imitate this in 1995, and noticed that their artificial birds were good at <strong>finding things</strong>. [[kennedy1995]]

Each bird is a design that flies over the landscape. It remembers the best place it has ever seen itself. And it hears where the best place <strong>of all</strong> is. Both pull at it, and its inertia carries it a little beyond. This is called <strong>particle swarm optimisation</strong>.

Everything depends on the mixture. If the birds trust only the best one, all rush to the first good place, and the search is over. If nobody listens, twenty loners search alone. This balance between <strong>searching widely</strong> and <strong>settling down</strong> appears in every method of this part. In evolution it is the rate of errors, in cooling the heat. We shall meet it again in <a href="spend-each-experiment-wisely.html">Part 8</a>, where one can even calculate it.

Swarms are popular among engineers because they are easy to program and do not need a slope. With two sliders they shine. With hundreds they get lost.''', ('swarm', 'Birds over the coat map.', 'Let time run. Then change the trust.')),
 ('An Honest Contest', '''
Papers about new search methods often end with a proud sentence: our method finds the best design. But compared with what? And <strong>how many tries</strong> did each one get?

Let us do it properly. Four methods get the same 24 slices, the same number of calculations and 40 runs each. The first is blind trying. The second is the plainest idea of all: <strong>flip one slice</strong>, keep it if it got better, and when nothing helps any more start again at random. The third is evolution, the fourth is cooling.

The winner is “flip and keep”. At every effort it lies in front, and it has hardly any settings that one could get wrong. Evolution and cooling come close after a thousand calculations.

Does that mean that evolution is useless? No, that is the <strong>no free lunch</strong> of Part 3. With a rougher landscape the order can change. The lesson is another: always let a <strong>simple method</strong> run alongside. A complicated method that does not beat it has not earned its place. Incidentally, the splitter from Utah in Part 1 was designed by flipping pixels. [[shen2015]]''', ('fair', 'Four methods, equal effort.', 'Compare typical and unlucky runs.')),
 ('What Nature Does Not Have', '''
All these methods are <strong>blind</strong> in one respect. They see only the merit: good, better, worse. They do not know why. For a stack of 24 slices that is enough. For a part with 10,000 cells it is hopeless, because most changes change next to nothing, and one learns only one number from each calculation.

But a calculation of light knows much more than one number. It knows the field at <strong>every place</strong>. It knows where the light is strong, where it arrives too early and where too late. We throw all that away and keep only the sum.

What a waste. A calculation should be able to tell us for every single cell whether more glass would help there. Evolution cannot do that. <strong>Physics can</strong>, and it costs just one more calculation. That is the most beautiful trick of this series. On to <a href="two-calculations-instead-of-a-million.html">Part 5</a>.''', None)]
problems = [
 ('All stacks', 'How long does it take to try all 2²⁴ stacks at 20,000 per second?', '16.8 million ÷ 20,000 = 839 seconds, 14 minutes.'),
 ('And with 48 slices?', 'How long for 2⁴⁸ stacks at the same speed?', '2.8 × 10¹⁴ ÷ 20,000 = 1.4 × 10¹⁰ s, about 450 years.'),
 ('Errors', 'With an error rate of 3% per slice: what share of children is copied without any error?', '0.97²⁴ = 48%.'),
 ('Too many errors', 'And with 30%?', '0.7²⁴ = 0.02%. Good designs can no longer be passed on.'),
 ('Heat', 'A step is worse by 0.1. With what chance is it accepted at a heat of 0.2, and at 0.02?', 'e^(−0.5) = 61% and e^(−5) = 0.7%.'),
 ('Flip and keep', 'How many calculations does one round of flipping all 24 slices need, and how many rounds fit into 300 calculations?', '24, so about 12 rounds. Most starts are finished after three or four.')]
openq = [('Why do such plain methods often win?', 'Many real landscapes are less nasty than feared. But nobody can tell beforehand, so one has to try.'), ('Can evolution be helped by knowledge?', 'Yes. One can let children take a few steps downhill before they compete. Such mixtures are often the best.'), ('Do parents really help?', 'Mixing two designs is useful if good pieces can be combined. Whether that is so depends on how a design is written down.')]
tryit = [('Breed a sentence.', 'Write ten random letters. Let someone say how many agree with a secret word. Change one letter at a time and keep what helps.'), ('Cool a box.', 'Shake a box of marbles strongly, then more and more weakly. Compare the packing with a box that was stopped at once.'), ('Ask the swarm.', 'Search with friends for the quietest place in the schoolyard. Everybody calls out their best place. How do you avoid all running to the first one?'), ('Compare fairly.', 'Play a guessing game with two strategies, ten times each. Is the difference larger than the spread?')]
myths = [('Evolution finds the perfect design.', 'It finds something better than before, and it can get stuck.'), ('Errors are bad for evolution.', 'Without them nothing new appears.'), ('Clever methods beat simple ones.', 'In our contest the plainest one wins.'), ('One run is enough to compare methods.', 'Then one compares mostly luck.')]
keys = ['Either-or choices have no slope, so other methods are needed.', 'Evolution needs choice, mixing and the right amount of error.', 'Annealing accepts worse steps while it is hot.', 'Every method balances searching widely and settling down.', 'Compare with equal effort, many runs and a simple rival.']
quiz_intro = 'Ten quick questions on breeding, cooling and swarming.'
people = [
 ('John Holland', '1929–2015<br>United States', 'Genetic algorithms (1975)', 'Asked how systems of any kind adapt.'),
 ('Scott Kirkpatrick', 'United States and Israel', 'Simulated annealing (1983)', 'With Daniel Gelatt and Mario Vecchi at IBM.'),
 ('James Kennedy', 'United States', 'Particle swarms (1995)', 'A social psychologist. Invented the method with the engineer Russell Eberhart.'),
 ('Jason Lohn and Gregory Hornby', 'United States', 'Evolved antennas for NASA (2006)', 'Together with Derek Linden, an antenna expert.')]
REFS = {
 'hornby2011': ref('Hornby, G. S., Lohn, J. D. &amp; Linden, D. S.', 2011, 'Computer-automated evolution of an X-band antenna for NASA’s Space Technology 5 mission', '<em>Evolutionary Computation</em>, 19: 1–23.'),
 'lehman2020': ref('Lehman, J. et al.', 2020, 'The surprising creativity of digital evolution', '<em>Artificial Life</em>, 26: 274–306.'),
 'kirkpatrick1983': ref('Kirkpatrick, S., Gelatt, C. D. &amp; Vecchi, M. P.', 1983, 'Optimization by simulated annealing', '<em>Science</em>, 220: 671–680.'),
 'kennedy1995': ref('Kennedy, J. &amp; Eberhart, R.', 1995, 'Particle swarm optimization', '<em>Proceedings of ICNN’95</em>, 4: 1942–1948.'),
 'shen2015': ref('Shen, B., Wang, P., Polson, R. &amp; Menon, R.', 2015, 'An integrated-nanophotonics polarization beamsplitter with 2.4 × 2.4 μm² footprint', '<em>Nature Photonics</em>, 9: 378–382.')}
glossary = [
 G('Genetic algorithm', 'A search that keeps many designs, lets good ones have more offspring, mixes them and adds small copying errors.', 'genetic algorithms'),
 G('Simulated annealing', 'A search that at first also accepts worse steps and allows them less and less, like metal that cools slowly.'),
 G('Particle swarm optimisation', 'A search with many moving points, each pulled towards its own best place and the best place of all.', 'particle swarm')]
