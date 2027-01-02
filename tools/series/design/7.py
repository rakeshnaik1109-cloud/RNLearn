title = 'A Model of the Model'
summary = 'A neural network watches physics at work and soon answers a thousand times faster. But it knows only what it has seen, and a clever search finds exactly the places where it is wrong.'
stand = 'The network answers in a thousandth of a second, with a steady voice and two digits after the point. Right or completely wrong: the voice is the same.'
tags = ['inverse design', 'neural networks', 'machine learning', 'simulation', 'optics']
glance = (
 'how a network learns to imitate physics, what it does outside its world, how many examples it needs, why the best proposal is often a fraud, and when the whole effort pays.',
 '<a href="layers-that-obey.html">Part 2</a> for the layers. What a network is gets explained in <a href="../series/how-machines-learned-to-think.html">How Machines Learned to Think</a>.',
 'four interactive figures, two of them with a real trained network: network against truth, learning curves, a search that falls for errors, and a calculation of whether it pays, plus six worked problems.')
sections = [
 ('The Apprentice', '''
Imagine an old master who can work out for any stack of films what it reflects, exactly, but takes an hour for it. An apprentice watches for a year. After that the apprentice <strong>guesses</strong> the result at a glance, and is almost always nearly right.

This apprentice is called a <strong>surrogate model</strong>: a quick stand-in for a slow calculation. It does not know the laws. It has seen examples and found a smooth rule that fits them.

Stand-ins are old. In South Africa around 1951 Danie Krige estimated the gold between the drill holes, from the holes that had already been paid for. Today one mostly takes <strong>neural networks</strong>, because they cope with many inputs at once.

In this part we use a real one. It is small, with 1,388 adjustable numbers, and was trained for this page. It gets the thicknesses of three films and is to say how much is reflected in 16 colours. Here we would not need it at all, since our exact formula is quick. That is just why it is a good example: we can <strong>check it at any time</strong>.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From drill holes to neural networks.', 'The points are in order but not to scale.')),
 ('Inside Its World, and Outside', '''
Our apprentice has seen 1,000 stacks. In all of them the films were between 50 and 150 nanometres thick. Move the sliders within this range: the blue dots lie on the curve. The average error is about half a percentage point. That is quite an achievement for something that does not know what light is.

Now make a film <strong>thicker than 150</strong>. The dots turn red, and they leave the curve. Soon the network claims things that are impossible, such as reflections of less than nothing or more than everything.

The bad thing is not the error but the <strong>silence</strong>. The network gives no warning. Every input gets an answer, and all answers look equally serious. To judge something new from old examples is called interpolation if it lies between them, and <strong>extrapolation</strong> if it lies outside. The first often works, the second only by luck.

So the most important question about any trained model is not “how good is it?” but “<strong>on what was it trained?</strong>”. John Peurifoy and colleagues, who taught a network the scattering of tiny balls with many shells, reported both: fast and good inside, and where it ends. [[peurifoy2018]]''', ('net', 'Network against truth.', 'First stay below 150 nm. Then go beyond.')),
 ('Learning or Learning by Heart', '''
How many examples does it take? We trained the same network five times, with 10 up to 3,000 stacks.

With <strong>ten</strong> examples the error on these ten soon falls to almost nothing. Perfect! But on new stacks it stays at almost ten points. The network has learned <strong>by heart</strong>. This is called overfitting, and we met it with medical tests in <a href="the-fingerprint-of-an-illness.html">The Fingerprint of an Illness</a>.

With 100 examples it has understood a lot, and with 300 both errors are nearly equal. Another ten times more brings little. Here the size of the network is the limit, not the data.

Three films are an easy case. Each further slider makes the world larger, and the examples lie <strong>thinner</strong> in it. With 20 sliders one often needs hundreds of thousands of calculations.

And one has to test honestly. If the same or almost the same examples are in the training and in the test, one measures memory. In 2023 Sayash Kapoor and Arvind Narayanan counted at least <strong>294 papers in 17 fields</strong> with such leaks. [[kapoor2023]] After correction some of the wonders were gone.''', ('data', 'Known and new examples.', 'Go from 10 to 3,000 examples.')),
 ('The Search Finds the Errors', '''
Now we use the network for design. We let it judge thousands of random stacks in a flash, and we take the best. What could go wrong?

As long as the films stay in the known range: nothing. The red dot, the winner, delivers what it promises.

Then allow thicker films. The network now makes errors in both directions. Some stacks it rates too low, some too high. And which one does the search choose? The one with the <strong>highest promise</strong>. That is very often one that was rated much too high. The search does not find the best design. It finds the <strong>best error</strong>.

This is called the optimiser’s curse. James Smith and Robert Winkler showed in 2006 that it strikes whenever one picks the best of many uncertain estimates, even if the estimates are fair on average. [[smith2006]] It explains disappointing investments, star players and bargains.

The more proposals one lets compete, the worse it gets. A cleverer search makes it <strong>worse still</strong>, for it is better at finding errors. The remedy is simple: calculate the winner exactly. If it was wrong, add this example to the training and begin again. So the apprentice learns where it matters. This cycle is called active learning, and it is the subject of the <a href="spend-each-experiment-wisely.html">next part</a>.''', ('fool', 'The winner disappoints.', 'Allow thicker films and watch the red dot.')),
 ('Does It Pay?', '''
Training examples are not free. Each one is an exact calculation. Suppose one takes a minute, and we need 3,000: that is two days before the network says its first word.

For <strong>one</strong> design that is madness. The trick from <a href="two-calculations-instead-of-a-million.html">Part 5</a> would be finished after a few hundred calculations. Many proud papers compare the thousandth of a second of the trained network with the minute of the exact calculation and forget the two days.

It pays if one asks the <strong>same kind of question again and again</strong>. A lens of ten million tiny posts needs the effect of each post. A measuring device has to read the thickness of a film from its colour a thousand times a second. A designer wants to play live with sliders. There a stand-in is worth gold.

The reviews of the field judge in the same way: networks do not replace the calculation, they are fed by it. [[ma2021]] [[jiang2021]]''', ('pay', 'When does training pay?', 'Look for the point where the lines cross.')),
 ('How to Use an Apprentice', '''
Good practice fits into five sentences. Say what the model was <strong>trained on</strong>. Test it with examples it has <strong>never</strong> seen. Keep the search <strong>inside</strong> its world. Check every winner with the <strong>exact</strong> calculation. And count the <strong>whole</strong> effort, training included.

There is also a middle way: one teaches the network a bit of physics, for instance that reflection and passage must add up to one, or one punishes it for violating the wave equation. Then it needs fewer examples and talks less nonsense.

And best of all would be a model that <strong>knows what it does not know</strong>. One that says: here I have examples close by, trust me. There I have none, I am only guessing. Such models exist. They are slower and can handle fewer sliders. But they can do something wonderful: they can tell which experiment one should do <strong>next</strong>. On to <a href="spend-each-experiment-wisely.html">Part 8</a>.''', None)]
problems = [
 ('Counting numbers', 'A network has 3 inputs, two hidden layers of 28 units and 16 outputs. Each unit has one weight per input and one offset. How many numbers is that?', '(3 + 1)·28 + (28 + 1)·28 + (28 + 1)·16 = 112 + 812 + 464 = 1,388.'),
 ('Two days', 'How long do 3,000 examples of one minute take? And with ten computers?', '50 hours. With ten computers 5 hours.'),
 ('Break-even', 'An exact calculation takes 10 s. Training needs 1,000 examples and 10 minutes. From how many questions does the stand-in pay?', '(10,000 + 600) ÷ 10 = 1,060.'),
 ('Thin data', 'One wants ten examples along each slider. How many for 3 sliders and for 8?', '1,000 and 100 million. So nobody fills the space evenly.'),
 ('Curse', 'Five designs are equally good (merit 50). A model errs by +6, −3, +1, −7 and +3. What does it promise for the winner, and what does one get?', 'It promises 56 and delivers 50. The average error is zero, and still one is disappointed.'),
 ('Impossible', 'A network says: 104% reflected. What does one learn from that?', 'That one is surely outside its world. But an answer between 0 and 100% is no proof of the opposite.')]
openq = [('Can a network know that it is guessing?', 'One can train several and see whether they agree. That helps, but they can also be wrong together.'), ('Can one network serve for many kinds of parts?', 'People are trying this with very large models trained on many simulations. How far it carries is not yet clear.'), ('How much physics should one put in?', 'More physics means fewer examples but more work for every new case. There is no general answer.')]
tryit = [('Continue the row.', 'Show somebody 2, 4, 8 and ask for the next number. Then say that it was 14. Find the rule (the steps grow by 2 each time) and see how three examples can mislead.'), ('Leave the range.', 'Measure your height growth from old marks on a door frame and extend the line to the age of 60.'), ('The best of many.', 'Let ten friends guess the number of beans in a glass. Is the highest guess a good estimate?'), ('Learn by heart.', 'Learn ten products of the 17 times table by heart. Which question shows whether somebody can calculate or has only learned them?')]
myths = [('A network with a small error understands physics.', 'It fits the examples. Outside them it knows nothing.'), ('More search gives a better design.', 'With an imperfect model it also gives better errors.'), ('Networks are a thousand times faster.', 'After training. The effort before counts too.'), ('A model that is right on average cannot mislead the search.', 'The search does not take the average but the extreme.')]
keys = ['A surrogate model imitates a slow calculation from examples.', 'Inside its world it can be excellent, and outside it fails silently.', 'Only the error on new examples counts.', 'A search exploits the errors of a model, so check each winner exactly.', 'It pays if many similar questions are asked.']
quiz_intro = 'Ten quick questions on apprentices made of numbers.'
people = [
 ('Danie Krige', '1919–2013<br>South Africa', 'Estimates between drill holes (1951)', 'A mining engineer. The method kriging is named after Krige.'),
 ('Marin Soljačić', 'Croatia and United States', 'A network for light on tiny balls (2018)', 'With John Peurifoy and colleagues at MIT. Also known for power without cables.'),
 ('James Smith and Robert Winkler', 'United States', 'The optimiser’s curse (2006)', 'Came from research on decisions.'),
 ('Arvind Narayanan', 'India and United States', 'Leaks in studies with machine learning (2023)', 'With Sayash Kapoor at Princeton.')]
REFS = {
 'peurifoy2018': ref('Peurifoy, J. et al.', 2018, 'Nanophotonic particle simulation and inverse design using artificial neural networks', '<em>Science Advances</em>, 4: eaar4206.'),
 'kapoor2023': ref('Kapoor, S. &amp; Narayanan, A.', 2023, 'Leakage and the reproducibility crisis in machine-learning-based science', '<em>Patterns</em>, 4: 100804.'),
 'smith2006': ref('Smith, J. E. &amp; Winkler, R. L.', 2006, 'The optimizer’s curse: Skepticism and postdecision surprise in decision analysis', '<em>Management Science</em>, 52: 311–322.'),
 'ma2021': ref('Ma, W. et al.', 2021, 'Deep learning for the design of photonic structures', '<em>Nature Photonics</em>, 15: 77–90.'),
 'jiang2021': ref('Jiang, J., Chen, M. &amp; Fan, J. A.', 2021, 'Deep neural networks for the evaluation and design of photonic devices', '<em>Nature Reviews Materials</em>, 6: 679–700.')}
glossary = [
 G('Surrogate model', 'A quick model that learned from examples to imitate a slow calculation or an experiment.', 'surrogate models'),
 G('Extrapolation', 'Concluding beyond the range of the known examples, where a model has no support.', 'extrapolate', 'extrapolating'),
 G('Optimiser’s curse', 'The effect that the option with the best estimate usually turns out worse than estimated, because the choice favours lucky errors.')]
