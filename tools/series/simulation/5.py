title = 'The World on a Grid'
summary = 'Heat, waves and weather fill space. A computer cuts space into squares and gives each a number. In 1922 one person did this with pen and paper for the weather, and got a storm that never was.'
stand = 'In the First World War an ambulance driver behind the front worked out the weather of a single day on a heap of hay. It took him weeks, and the result was hopelessly wrong.'
tags = ['simulation', 'numerical-methods', 'weather', 'heat', 'physics']
glance = (
 'how space becomes a table of numbers, why there is a speed limit for calculations, how a grid blurs and ripples, and what a finer picture costs.',
 'Parts 1, 2 and 4. The same idea for light is worked out in the series <a href="../series/maxwell-on-a-grid.html">Maxwell on a Grid</a>.',
 'four interactive figures: heat in a bar, a hump that travels, a front that is wound up and the bill for a weather forecast, plus six worked problems.')
sections = [
 ('A Forecast on a Heap of Hay', '''
Lewis Fry Richardson was a Quaker and refused to fight. So from 1916 he drove an ambulance in France. In breaks he worked on an idea that everyone else thought mad: to <strong>calculate</strong> the weather.

He divided Central Europe into squares like a chessboard, with five layers of air one above the other. For each cell he noted pressure, wind, warmth and moisture on 20 May 1910. The laws of physics tell how each cell changes if one knows its <strong>neighbours</strong>. He did this by hand for two places, for six hours. For the pressure near Munich he found a change of <strong>145 hectopascals</strong>. In truth it hardly changed at all.

He published the failure in 1922 all the same, in every detail. [[richardson1922]] And he dreamed of a hall like a theatre in which 64,000 people calculate, each a small piece of the globe, led by a conductor with beams of coloured light. This hall exists today. It is called a supercomputer. What had gone wrong was found only much later: the method was sound, but the measured winds and pressures did not <strong>fit together</strong>.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a heap of hay to the whole Earth.', 'The points are in order but not to scale.')),
 ('Asking the Neighbours', '''
Take a metal bar and heat it in one place. Heat flows from warm to cold, and the more so the greater the difference. Now cut the bar into small pieces and give each <strong>one</strong> temperature.

The rule becomes very simple. A piece looks at its two neighbours. If their mean is higher than its own temperature, it gets warmer, if lower, colder. After one step all pieces look again. This is the whole calculation. A child could do it, and a computer does it a billion times a second.

But here too the danger from Part 4 lies in wait. If one gives a piece <strong>more</strong> than half of the difference to each side at once, it overshoots. Then it is hotter than its neighbours, next time colder, and the bar shows wild teeth. The limit is strict. Pieces half as wide need steps a <strong>quarter</strong> as long. If you want to be free of it, you have to look ahead, as in the last part.''', ('bar', 'Heat in a bar.', 'Lengthen the time step until teeth appear. Then try looking ahead.')),
 ('The Speed Limit', '''
In 1928 three mathematicians in Göttingen, Richard Courant, Kurt Friedrichs and Hans Lewy, asked an abstract question about such tables of numbers. The answer has since governed every simulation of waves and winds. [[courant1928]]

In one step news on the grid travels <strong>one square</strong> far, since each square asks only its neighbours. If the real wave runs faster than that, the calculation does not know of it. It <strong>cannot</strong> be right, and in fact it explodes. So: in one time step nothing may move further than one square.

There is a second trouble. Even with permitted steps the grid changes the picture. A simple method that always asks the square from which the wind comes <strong>blurs</strong> each hump. A cleverer one keeps its height but leaves small <strong>ripples</strong> behind. In 1959 Sergei Godunov proved that simple methods must do one or the other. Modern programs switch: careful at sharp edges, clever elsewhere.''', ('hump', 'A hump travels round.', 'After one round it should look as before. Which method spoils it, and how?')),
 ('Too Fine for the Net', '''
A net catches no fish smaller than its mesh. In a weather model with squares of ten kilometres, there are no single clouds, no trees and no gusts. What is smaller than a square simply does not <strong>exist</strong>.

But the weather likes to make things ever finer. A low winds warm and cold air round each other like cream in coffee. The strips become narrower at each turn. At some time they are thinner than a square, and then the calculation mixes them, whether nature does so or not.

What is lost in the squares has to be put back as a <strong>rule of thumb</strong>: at this moisture and this warmth there will probably be so much cloud, on average. Such rules are the most uncertain part of every weather and climate model. The same trouble, with whirls inside whirls, appears in <a href="the-riddle-of-turbulence.html">The Riddle of Turbulence</a>.''', ('wind', 'A low winds up a front.', 'Choose larger squares. What is lost first?')),
 ('What a Finer Picture Costs', '''
Halve the side of the squares. On a map there are now four times as many. But because of the speed limit the time step has to be halved as well. So the work grows <strong>eightfold</strong>, and with finer layers sixteenfold.

In March 1950 Jule Charney, Ragnar Fjørtoft and John von Neumann had a first go on ENIAC. [[charney1950]] The programs were set up by a small team, among them Klára Dán von Neumann. The squares were 736 kilometres wide, and there was a single layer. Even so, the 24-hour forecast took about 24 hours, most of it for handling punched cards. But it <strong>resembled</strong> the real weather. Richardson, by now nearly 70, sent congratulations.

Since then squares have become nearly a hundred times smaller. Bit by bit, better grids, better physics and above all better <strong>measurements</strong> have brought about one more day of good forecast in every decade. [[bauer2015]] It is called the quiet revolution, because hardly anyone noticed it.''', ('bill', 'The bill for a forecast.', 'Choose the squares and a computer. Will the forecast be ready before the weather?')),
 ('A Table Full of Unknowns', '''
With grids, physics has become a matter of <strong>bookkeeping</strong>. Every cell has some numbers, and each step says what flows to the neighbours. If one does this carefully, what leaves one cell arrives in the next, and nothing is lost, just as in Part 3 no area was lost.

In recent years there has been a rival. Neural networks have learned from forty years of weather and forecast ten days in a minute, often as well as the great models. But they learned from data that the old kind of model had prepared, and they, too, start from its picture of today’s weather.

Not everything moves. Often one wants to know the <strong>final</strong> state: how the heat is distributed once all has settled, or the pressure in the entire ocean. Then all cells depend on all others <strong>at the same time</strong>, and one has a million equations with a million unknowns. How does one solve something like that? With a method that Gauss described as so easy that one can do it half asleep.''', None)]
problems = [
 ('One step', 'Three pieces of a bar have 20°, 80° and 20°. A step moves a quarter of each difference. What does the middle one get?', '80 + 0.25 × (20 − 80) + 0.25 × (20 − 80) = 50°.'),
 ('Too far', 'What if it moves three quarters?', '80 − 0.75 × 60 × 2 = −10°. Colder than its neighbours ever were: nonsense.'),
 ('Speed limit', 'Air in the jet stream moves at 100 m/s, the squares are 10 km wide. How long may a step be?', '10,000/100 = 100 s.'),
 ('Sound', 'Sound travels at 340 m/s. How long may the step be if sound is to be calculated explicitly too?', '10,000/340 = 29 s. That is why it is treated by looking ahead.'),
 ('Finer', 'A model goes from 10 km to 1 km squares, with the same layers. How much more work is it?', '100 times as many squares and 10 times as many steps: 1,000 times.'),
 ('Richardson’s hall', 'With 64,000 people Richardson hoped to keep pace with the weather. How many operations is that in three hours, at one per second and person?', '64,000 × 10,800 = 7 × 10⁸ operations. A telephone does this in less than a second.')]
openq = [('Can clouds be calculated?', 'With squares of one kilometre large clouds appear by themselves. Such models of the whole Earth run for days or months, but not yet for centuries.'), ('Will learned models replace the calculated ones?', 'For the weather of the next days they are already very good. Whether they can be trusted in a climate that has never been seen is open.'), ('Where should the grid be fine?', 'Grids that refine themselves are standard for stars and explosions. For the weather they are difficult, since the rules of thumb depend on the size of the squares.')]
tryit = [('Grow teeth.', 'In Figure 3, find the largest step at which the bar stays smooth.'), ('Break the limit.', 'In Figure 4, set the speed above one square per step.'), ('Stir coffee.', 'Pour cream into a cup, stir once and look at how the strips become thinner.'), ('Buy a computer.', 'In Figure 6, find the finest squares each machine can manage in time.')]
myths = [('Forecasts are guesses.', 'They are calculations with the laws of physics, repeated many times a day.'), ('Smaller time steps cure everything.', 'Blurring by the grid stays, however short the steps.'), ('Richardson’s method was wrong.', 'His data did not fit together. If they are balanced, the method gives a sensible answer.'), ('A model with 10 km squares sees things of 10 km.', 'It takes some six to eight squares to show something properly.')]
keys = ['Space is cut into cells, and each cell asks its neighbours.', 'In one step nothing may move further than one square.', 'Simple methods blur, cleverer ones make ripples.', 'What is smaller than a square has to be added as a rule of thumb.', 'Half the square means eight times the work, or even more.']
quiz_intro = 'Ten quick questions on grids.'
people = [
 ('Lewis Fry Richardson', '1881–1953<br>Great Britain', 'Weather by calculation (1922)', 'Left the weather service when it was put under the air ministry.'),
 ('Richard Courant', '1888–1972<br>Germany, United States', 'The speed limit of grids (1928)', 'Founded the famous institute in New York after having to flee from Göttingen.'),
 ('Jule Charney', '1917–1981<br>United States', 'The first forecast by computer (1950)', 'Found out which waves in the air matter for the weather.'),
 ('Klára Dán von Neumann', '1911–1963<br>Hungary, United States', 'Programs for ENIAC', 'One of the first people to earn a living by writing programs.')]
REFS = {
 'richardson1922': ref('Richardson, L. F.', 1922, 'Weather prediction by numerical process', 'Cambridge University Press.'),
 'courant1928': ref('Courant, R., Friedrichs, K. &amp; Lewy, H.', 1928, 'Über die partiellen Differenzengleichungen der mathematischen Physik', '<em>Mathematische Annalen</em>, 100: 32–74.'),
 'charney1950': ref('Charney, J. G., Fjørtoft, R. &amp; von Neumann, J.', 1950, 'Numerical integration of the barotropic vorticity equation', '<em>Tellus</em>, 2: 237–254.'),
 'bauer2015': ref('Bauer, P., Thorpe, A. &amp; Brunet, G.', 2015, 'The quiet revolution of numerical weather prediction', '<em>Nature</em>, 525: 47–55.')}
glossary = [
 G('Finite difference method', 'Solving equations of physics on a grid by replacing slopes with differences between neighbouring points.', 'finite differences'),
 G('Numerical diffusion', 'Blurring that comes from the grid and the method, not from nature.'),
 G('Parametrisation', 'A rule of thumb for things that are smaller than the cells of a model, such as single clouds.', 'parametrisations')]
