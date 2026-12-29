title = 'When to Believe It'
summary = 'A computer always gives an answer, even if it is nonsense. How do you test a simulation? With questions that a good detective would ask, and with the courage to say how unsure one is.'
stand = 'In 1955 a computer in Los Alamos did something that could not be true. The first thought was a mistake. It was a discovery. The art of simulation is to be able to tell the two apart.'
tags = ['simulation', 'numerical-methods', 'uncertainty', 'scientific-method', 'physics']
glance = (
 'how to find out whether a program calculates correctly, whether it calculates the right thing, how to pass on uncertainty honestly, and how to track down five typical faults.',
 'All the earlier parts, whose dangers meet here again. But it can also be read by itself.',
 'four interactive figures: a test that reveals hidden mistakes, a bundle of futures, a throw with doubts and a detective game, plus six worked problems.')
sections = [
 ('The String That Remembered', '''
Pluck a string so that it swings in one large arc. If the string is not quite perfect, energy should seep into ever finer vibrations until it is spread evenly over all of them. Everyone expected this. In Los Alamos Enrico Fermi, John Pasta and Stanislaw Ulam wanted to watch it. Mary Tsingou wrote the program for the computer MANIAC.

At first all went as planned. Energy wandered from the first vibration into the second, the third, the fourth. But then it came <strong>back</strong>. After some time nearly everything was in the first vibration again, as if the string remembered how it had begun. [[fermi1955]]

Was it a mistake in the program? Too long a step? Rounding? They checked everything. The result <strong>remained</strong>. From this surprise came the solitons, waves that never break up, and a good part of <a href="the-butterfly.html">chaos theory</a>. The simulation had not confirmed what was known. It had shown something new. One can only say this if one has first ruled out <strong>all</strong> the boring explanations. How is that done?''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('How one learned to distrust.', 'The points are in order but not to scale.')),
 ('Do We Solve the Equations Right?', '''
The first question is: does the program do what it <strong>should</strong>? This is called verification. It has nothing to do with nature, only with mathematics.

The best test is simple. Take a problem whose answer is known. Calculate it with coarse steps, then with steps half as long, then half again. A method of second order has to become <strong>four times</strong> better each time. If it becomes only twice as good, there is a mistake somewhere, perhaps just at the edge. The picture still looks perfectly all right. Only the <strong>speed</strong> of improvement gives the mistake away.

If the answer is not known, one compares three grids with each other. From how quickly the results approach one another, one can estimate where they are heading. Lewis Fry Richardson, the forecaster on the heap of hay, thought of that too. Patrick Roache made it a rule for engineers: no result without an <strong>error bar</strong> for the grid. [[roache1997]]''', ('conv', 'The speed of improvement.', 'Which program has a hidden mistake? The pictures alone do not tell you.')),
 ('A Bundle of Futures', '''
Even a perfect program cannot help with something we do not know. For the weather, no one knows the exact state of the air today. As small differences grow quickly, a <strong>single</strong> forecast says little.

So one calculates not one future but fifty, each with a slightly different beginning, all of which fit the measurements. If they stay together, the forecast is certain. If they fan out, it is not. If forty of fifty bring rain, the chance is 80 per cent. Since 1992 the great weather centres in Europe and America have done this every day. It is called an <strong>ensemble</strong>.

The nice thing is that the uncertainty is itself <strong>forecast</strong>. On some days one can look ahead ten days, on others not even three. And one can check it: on all the days with “80 per cent” it should have rained on eight out of ten. The figure shows this with the simplest chaotic system, the one Edward Lorenz found in 1963.''', ('ensemble', 'Forty futures.', 'Begin at different places. When do they stay together?')),
 ('Doubts That Travel Along', '''
Most simulations contain numbers that one knows only roughly: the friction, the strength of a material, the wind. If one enters the most probable value for each, one gets <strong>one</strong> result with many decimals and no idea how much it is worth.

More honest is this: throw dice for each uncertain number, within what is reasonable, and calculate. Then again, a thousand times. What comes out is no longer a number but a <strong>cloud</strong>. This is the method from Part 8, applied to one’s own ignorance.

And one learns something else. Fix one of the uncertain numbers and look at how much the cloud shrinks. Often <strong>one or two</strong> of them cause almost the entire uncertainty. These are the ones worth measuring better. The rest can be left as they are. So a simulation can tell you which experiment to do next.''', ('spread', 'A throw with doubts.', 'Which unknown is to blame for the scatter?')),
 ('Five Suspects', '''
A result looks odd. Or worse, it looks fine and is wrong. There are only a few suspects, and you know them all from this series. Is the <strong>step</strong> or the grid too coarse? Has <strong>rounding</strong> eaten up the digits? Is the <strong>model</strong> wrong, because something is missing in it? Or is the system <strong>chaotic</strong>, so that no one can know the details? Or is everything in order?

For each suspect there is a question. Halve the steps: if the result changes a lot, they were too coarse. Calculate with more digits: if it changes, it was rounding. Compare with a <strong>measurement</strong>: if the calculation holds still under the first two tests and yet does not fit, the model is wrong.

Naomi Oreskes and colleagues pointed out in 1994 that one can never <strong>prove</strong> a model of nature to be true. One can only fail to refute it, again and again, in new places. [[oreskes1994]] That is not a weakness of simulation. It holds for all of science.''', ('judge', 'Detective work.', 'Five cases. Make the tests, then name the culprit.')),
 ('What Remains', '''
Ten parts ago a computer added 0.1 and 0.2 and was wrong in the seventeenth digit. Since then you have seen how one flies to the Moon with small steps, keeps planets on their paths for billions of years, spreads the weather over a grid, finds a million unknowns, builds bridges of triangles, throws dice for neutrons and makes a liquid from atoms.

In each part there was a trap, and in each part someone found it because they did <strong>not</strong> trust the picture. Perhaps that is the real lesson. A simulation is an experiment. It has an apparatus, which can be out of adjustment, and it has errors, which one has to state. If you treat it like this, it is one of the most powerful tools ever invented: one can look into stars and proteins, into the past and the future.

If you want to go on, try it yourself. Ten lines of program are enough for a planet. How one compares whole programs with each other is shown in <a href="meep-comsol-and-validation.html">Validation: Meep, MPB and the Finite Element Method</a>, and what lies beyond every calculation in <a href="the-butterfly.html">The Butterfly</a>. And whenever a colourful picture is shown to you, ask one quiet question: <strong>What happens if you halve the step?</strong>''', None)]
problems = [
 ('Which order?', 'The error with steps 0.4, 0.2 and 0.1 is 0.080, 0.020 and 0.005. What order does the method have?', 'Each halving divides it by four: second order.'),
 ('Looking ahead', 'A second-order method gives 10.40 with coarse and 10.10 with half as long steps. Where are they heading?', '10.10 + (10.10 − 10.40)/3 = 10.00.'),
 ('Suspicious', 'With the same method you get 10.40, 10.20 and 10.10. What do you conclude?', 'The differences only halve. It behaves like first order, so there is a mistake somewhere.'),
 ('Rain', 'In an ensemble, 35 of 50 members bring rain. How large is the chance?', '70%.'),
 ('Two doubts', 'Unknown speed scatters the range by 6 m, unknown wind by 2 m. What scatter do they give together?', '√(36 + 4) = 6.3 m. The wind hardly matters.'),
 ('Which first?', 'You can halve one of the two. What is the scatter then?', 'Speed: √(9 + 4) = 3.6 m. Wind: √(36 + 1) = 6.1 m.')]
openq = [('How do you test what cannot be measured?', 'For the climate in a hundred years or the collision of galaxies there is no experiment. One tests on the past and in parts.'), ('Can a learned model be tested like that?', 'A neural network has no step to be halved. How one finds out when to distrust it is an active field of research.'), ('Can others repeat it?', 'More and more journals ask for programs and data to be published. Still, many results cannot be recalculated by anyone.')]
tryit = [('Find the culprit.', 'In Figure 6, solve all five cases with as few tests as possible.'), ('Catch the mistake.', 'In Figure 3, compare the three programs on the left and on the right.'), ('Look for a calm day.', 'In Figure 4, look for a beginning from which the futures stay together for long.'), ('Ask.', 'Look for a simulation in the news. Are the uncertainties stated?')]
myths = [('If the program does not crash, it is right.', 'The most dangerous mistakes run through without any message.'), ('Many decimals show accuracy.', 'They only show that the computer can print decimals.'), ('A model that fits the data is true.', 'It has not been refuted yet. Another might fit just as well.'), ('Uncertainty means that one knows nothing.', 'To know how unsure one is, is knowledge, and often the most useful kind.')]
keys = ['Verify: does the program solve the equations correctly? Halve the steps and watch how fast it improves.', 'Validate: are they the right equations? Only a measurement can tell.', 'In chaotic systems calculate many futures in place of one.', 'Let the uncertainty of the inputs travel along to the result.', 'A simulation is an experiment. Without a statement of its error it is only a picture.']
quiz_intro = 'Ten quick questions, and then you have finished the series.'
people = [
 ('Mary Tsingou', 'United States', 'The program for the string (1955)', 'For decades mentioned only in a word of thanks. Today the problem often bears this name too.'),
 ('Enrico Fermi', '1901–1954<br>Italy, United States', 'The string that remembered', 'Did not live to see the report published.'),
 ('Naomi Oreskes', 'United States', 'Models cannot be proved (1994)', 'Historian of science who began as a geologist.'),
 ('Patrick Roache', 'United States', 'Error bars for grids', 'Put it like this: solving the equations right, and solving the right equations.')]
REFS = {
 'fermi1955': ref('Fermi, E., Pasta, J. &amp; Ulam, S.', 1955, 'Studies of nonlinear problems', 'Los Alamos Scientific Laboratory report LA-1940.'),
 'roache1997': ref('Roache, P. J.', 1997, 'Quantification of uncertainty in computational fluid dynamics', '<em>Annual Review of Fluid Mechanics</em>, 29: 123–160.'),
 'oreskes1994': ref('Oreskes, N., Shrader-Frechette, K. &amp; Belitz, K.', 1994, 'Verification, validation, and confirmation of numerical models in the earth sciences', '<em>Science</em>, 263: 641–646.')}
glossary = [
 G('Verification', 'Testing whether a program solves its equations correctly.'),
 G('Validation', 'Testing against measurements whether the equations describe reality.'),
 G('Ensemble forecast', 'Many forecasts with slightly different beginnings. Their spread shows how certain the forecast is.', 'ensemble forecasts'),
 G('Richardson extrapolation', 'Estimating from results with coarse and fine steps what would come out with infinitely fine ones.')]
