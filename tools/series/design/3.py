title = 'Lost in the Mountains'
summary = 'Follow the slope downhill and you get better with every step, until you are stuck in the wrong valley. How large steps should be, why inertia helps and how much luck is in a good design.'
stand = 'You stand in thick fog in the mountains and want to get down. You feel with your foot where it falls, and go there. You will reach a valley. But which one?'
tags = ['inverse design', 'optimisation', 'gradient descent', 'simulation', 'optics']
glance = (
 'how a design becomes a place in a landscape, how large a step may be, why several valleys are normal in optics, how many starts one needs, and what a heavy ball has to do with it.',
 '<a href="asking-backwards.html">Part 1</a> for the merit function. Slopes are explained here.',
 'four interactive figures: a walk down with steps of your choice, the real landscape of a two-film coat, the chance of a lucky start and a race of a heavy ball, plus six worked problems.')
sections = [
 ('A Landscape of Designs', '''
Think of all possible designs as places on a map. A coat made of two films has two thicknesses. One is east, the other north. At each place stands a height: the merit from <a href="asking-backwards.html">Part 1</a>, here the light that is reflected. We want to get <strong>down</strong>.

With 50 films there are 50 directions instead of two. Nobody can picture that, but the computer does not mind. All words keep their meaning: valley, slope, step.

The point is that we <strong>cannot see the map</strong>. Each look at one place costs one calculation. That is like fog in which one sees just one's own feet. So everything is about a good walk with few looks.

The simplest idea is as old as walking: feel where it goes down most steeply, take a step there, feel again. Augustin-Louis Cauchy wrote it down in 1847, in a note of three pages that was meant for astronomy. [[lemarechal2012]] Today this method, called <strong>gradient descent</strong>, trains every large neural network. There are two questions in it: how large is a step? And which valley does one reach?''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From three pages by Cauchy to millions of sliders.', 'The points are in order but not to scale.')),
 ('How Large Is a Step?', '''
Too small, and one creeps. Too large, and one <strong>jumps over the valley</strong> and lands higher up on the other side. In between lies a good size. But it depends on the landscape, and that is unknown.

Round valleys are harmless. The trouble comes with <strong>long, narrow</strong> ones. Across the valley it is steep, and there even a small step is too much. Along the valley it is almost flat, and there one would need seven-league boots. But the step must suit both. So one zigzags from wall to wall and gains little ground.

Narrow valleys are the normal case in design. The thickness of one film may matter a hundred times more than that of another.

Practical programs therefore <strong>feel their way</strong>: if a step made things better, the next may be a little longer. If not, go back and halve it. The needle method in Part 2 worked in a similar way. This is unspectacular, and it saves more time than most clever ideas.''', ('step', 'Creep, zigzag or fly out.', 'Make the valley narrow. Then increase the step.')),
 ('Many Valleys', '''
And now a real landscape. Two films on glass, each between 0 and 400 nanometres thick, all exactly calculated. Bright means little reflection.

Look at the bright spots: there are <strong>several</strong>, and dark ridges lie between them. That is not bad luck but physics. If a film grows by half a wave, the echoes meet in the same way as before. So optics makes valleys again and again, almost like an egg box.

Let a walker start at a random place. They find a valley and stay there. At the bottom every direction leads upwards, so there is no reason to go on. Such a place is called a <strong>local optimum</strong>. From inside it looks exactly like the best place in the world.

Now let many start. Only about one in twenty ends in the best valley, with 0.8% reflection. The others stop at 1.3%, 2.4% or even 8%. The method is correct in each case. Only the <strong>start</strong> was different. Who tries once and proudly presents the result has shown mostly their luck.''', ('starts', 'Sixty walkers in the fog.', 'Increase the number of starts, one by one at first.')),
 ('How Much Luck Do You Need?', '''
Starting many times is called <strong>multistart</strong>, and it is the most honest and most underrated method of all. How many starts are enough?

If each start succeeds with a chance of 5%, then twenty starts do not give certainty. They give 64%. One needs 59 for a chance of 95%. The same calculation tells how long one has to play dice for a six.

In reality nobody knows this chance. But one can <strong>listen to the results</strong>. If 100 starts give the same best value thirty times, it is probably the best there is. If every start ends at a different value, and the best appeared only once, there are surely better ones out there.

So the spread of results is as important as the best result. In scientific papers it is missing surprisingly often. And one should not start quite at random either. Who begins with a quarter-wave stack, a known design or a rough theory starts in a <strong>good region</strong>. Knowledge does not replace the search, but it chooses the mountains.''', ('luck', 'At least one lucky start.', 'How many starts for 1%, and how many for 20%?')),
 ('A Heavy Ball', '''
Back to the narrow valley. A walker stops after each step and thinks anew. A <strong>heavy ball</strong> does not. It rolls, and it keeps its direction.

Boris Polyak built this into the method in 1964: each step gets a share of the step before. [[polyak1964]] Across the valley the steps point left, right, left, right, and they cancel. Along the valley they all point the same way and <strong>add up</strong>. The ball gets faster exactly where it should.

In a valley a hundred times longer than it is wide this saves most of the steps. In a round bowl it brings little or even harms, because the ball rolls past the goal. Inertia is a setting one has to choose, like the step.

The methods with which neural networks are trained today are descendants of this ball. They also measure for each slider how strongly it has reacted so far and give <strong>each its own step</strong>. We have used one of them for the network in <a href="a-model-of-the-model.html">Part 7</a>.''', ('roll', 'Walker against ball.', 'Look for the best inertia. Then make the valley round.')),
 ('No Free Lunch', '''
Is there a method that is best for everything? No, and this has even been proved. In 1997 David Wolpert and William Macready showed: averaged over <strong>all conceivable</strong> problems every search method is equally good, even blind trying. [[wolpert1997]] What one gains on some landscapes one loses on others.

That sounds discouraging, but it is a useful piece of advice. Real problems are not all conceivable problems. They have <strong>structure</strong>: they are smooth, or they repeat, or few sliders matter. A method is good if it uses the structure of its problem. So look at your landscape before you choose your shoes.

Gradient descent uses smoothness. It needs a slope, though, and with many sliders that is expensive: if one wiggles each of 1,000 sliders once, one step costs 1,000 calculations. In <a href="two-calculations-instead-of-a-million.html">Part 5</a> we get rid of this price by a trick.

But what if there is no slope at all? If a layer can only be this or that material, and nothing in between? Then one cannot walk. Then one has to <strong>breed</strong>. On to <a href="breeding-better-mirrors.html">Part 4</a>.''', None)]
problems = [
 ('One step', 'The height is x². You stand at x = 5, and the slope there is 2x. Take a step of 0.1 times the slope downhill. Where are you?', '5 − 0.1 × 10 = 4.'),
 ('Ten steps', 'Each such step multiplies x by 0.8. Where are you after ten steps?', '5 × 0.8¹⁰ = 0.54.'),
 ('Too far', 'The same with a step of 1.1 times the slope. What happens?', 'x is multiplied by 1 − 2.2 = −1.2: one lands on the other side and further away each time.'),
 ('Lucky starts', 'One start in ten succeeds. What is the chance that 30 starts all fail?', '0.9³⁰ = 4%.'),
 ('Price of the slope', 'A calculation takes 2 minutes, and there are 500 sliders. How long does one slope take if each slider is wiggled once?', '501 calculations: 1,002 minutes, or almost 17 hours.'),
 ('Share of the last step', 'A ball adds 0.9 of its last step to each new one of length 1, always in the same direction. How long do the steps become?', '1 + 0.9 + 0.81 + … = 1/(1 − 0.9) = 10. It becomes ten times faster.')]
openq = [('Can one see from a bottom whether there is a deeper one?', 'For some kinds of problems yes, with proofs from mathematics. For light in complicated shapes one usually gets only a bound with a gap.'), ('Why does descent work so well for neural networks?', 'With millions of sliders real dead ends seem to be rare, and many valleys are about equally good. Why exactly is still being studied.'), ('How many starts are honest?', 'There is no rule. But one should state the number and show the spread.')]
tryit = [('Fog on paper.', 'Let somebody draw a hidden map with heights on squared paper. Ask for one height at a time. How many questions do you need to reach a valley?'), ('Egg box.', 'Drop a marble into an egg box a few times. Does it always roll into the same hollow?'), ('Calculator.', 'Halve the height x⁴ − 3x² + x by descending from x = 2 and from x = −2. Which valley is deeper?'), ('Shower tap.', 'Adjust the temperature of an unfamiliar shower. Do you use small steps, large steps or steps that shrink?')]
myths = [('A computer that stops has found the best.', 'It has found a place without better neighbours.'), ('Large steps save time.', 'Above a certain size nothing works at all.'), ('Many starts are a sign of a bad method.', 'They are a sign of an honest one.'), ('There is one best search method.', 'Averaged over all problems there is none.')]
keys = ['A design is a place, and the merit is its height.', 'Steps must suit the narrowest direction of the valley.', 'Waves make many valleys, and descent stops in the nearest.', 'Many starts and their spread show how much luck was involved.', 'A method is good if it fits the structure of the problem.']
quiz_intro = 'Ten quick questions on walking downhill.'
people = [
 ('Augustin-Louis Cauchy', '1789–1857<br>France', 'Descent along the slope (1847)', 'One of the most productive mathematicians of all time.'),
 ('Boris Polyak', '1935–2023<br>Russia', 'The heavy ball (1964)', 'The idea is found today in almost every training of a neural network.'),
 ('David Wolpert', 'United States', 'No free lunch (1997)', 'With William Macready.'),
 ('Claude Lemaréchal', 'France', 'History and methods of descent', 'Traced the method back to the note by Cauchy.')]
REFS = {
 'wolpert1997': ref('Wolpert, D. H. &amp; Macready, W. G.', 1997, 'No free lunch theorems for optimization', '<em>IEEE Transactions on Evolutionary Computation</em>, 1: 67–82.'),
 'lemarechal2012': ref('Lemaréchal, C.', 2012, 'Cauchy and the gradient method', '<em>Documenta Mathematica</em>, Extra Volume ISMP: 251–254.'),
 'polyak1964': ref('Polyak, B. T.', 1964, 'Some methods of speeding up the convergence of iteration methods', '<em>USSR Computational Mathematics and Mathematical Physics</em>, 4(5): 1–17.')}
glossary = [
 G('Local optimum', 'A design that is better than all its neighbours, although a better one may exist elsewhere.', 'local optima'),
 G('Multistart', 'Running a search many times from different starting points and comparing the results.')]
