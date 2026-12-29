title = 'A Million Unknowns'
summary = 'Bridges, oceans and electric fields lead to millions of equations at once. The school method would take years. The trick is to guess, look at the error and guess better.'
stand = 'In 1823 Gauss wrote to a former student that this way of calculating could be done half asleep, or while thinking about other things. Its descendants now keep the world’s supercomputers busy.'
tags = ['simulation', 'numerical-methods', 'linear-algebra', 'computing', 'mathematics']
glance = (
 'why one guesses instead of solving, why smooth errors are the most stubborn, how to walk down into a narrow valley, and how a coarse grid helps a fine one.',
 'Part 5. The school method is explained in <a href="solving-linear-systems.html">Solving Linear Systems</a>.',
 'four interactive figures: a warm plate, a stubborn wave, a valley and a race, plus six worked problems.')
sections = [
 ('Half Asleep', '''
Carl Friedrich Gauss was surveying the Kingdom of Hanover and drowned in angles. Each measured angle was a little wrong, and all had to be adjusted so that the triangles closed. That meant many equations with many unknowns.

The school method, which today bears Gauss’s name, removes one unknown after the other. For ten this is tedious, for a hundred a nightmare. So in 1823 he recommended another way to Christian Ludwig Gerling. Begin with <strong>any</strong> values. Look for the equation that is most wrong and change one unknown so that it fits. That spoils others, but on the whole it gets better. Repeat. The method corrects its own mistakes, so it does not matter if you slip now and then.

A modern simulation has not a hundred but a <strong>hundred million</strong> unknowns. Each equation contains only a few of them, since each cell knows only its neighbours. The school method would destroy this order and fill the entire memory. Guessing and improving leaves it as it is.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From surveying to supercomputers.', 'The points are in order but not to scale.')),
 ('Until Nothing Changes', '''
A metal plate has cold edges, and in some places it is kept hot. How warm is it elsewhere, once all has settled? The rule is short: every point has the <strong>mean</strong> of its four neighbours.

So start with zero everywhere. Go through the plate and replace each value by the mean of its neighbours. Again. And again. The warmth creeps outwards from the hot places, and in the end nothing changes. Then all the equations are fulfilled.

It works, but slowly. In each round, news travels only <strong>one square</strong>. In a plate with a hundred squares across, news needs a hundred rounds to cross it once, and it has to run to and fro many times until everyone agrees. One needs about as many rounds as there are squares in <strong>all</strong>.

In 1950 David Young at Harvard showed that it helps to <strong>exaggerate</strong>. If the mean says plus 2, take plus 3.8. With the right amount the rounds shrink from ten thousand to a few hundred.''', ('plate', 'A plate settles.', 'Let the rounds run and compare four methods.')),
 ('Down into the Valley', '''
There is a wholly different way to see it. For many problems in physics the solution is the state of <strong>lowest energy</strong>. So the unknowns span a landscape, and we look for its deepest point.

The obvious thing is to go where it is <strong>steepest</strong>, to the lowest point in this direction, and then to look again. In a round bowl this is perfect. In a long narrow valley it is a disaster: one runs from one wall to the other and hardly gets any further down the valley.

In 1952 Magnus Hestenes and Eduard Stiefel found a better rule. [[hestenes1952]] Never undo what you have already achieved. Choose each new direction so that it does not <strong>spoil</strong> the earlier ones. In two dimensions one arrives after two steps, in a million after at most a million. That sounds like little gain. But usually one is close enough after some hundred. This method of <strong>conjugate gradients</strong> is found on almost every list of the most important algorithms of the 20th century.''', ('valley', 'Two walkers.', 'Make the valley narrower and count the steps.')),
 ('The Stubborn Waves', '''
Why does replacing by the mean become so slow? Look at the <strong>error</strong>, that is the difference from the true solution. It is made up of waves, short ones and long ones.

A short wave goes up and down from point to point. The mean of the neighbours wipes it out at once. After three rounds it has gone. A long wave is flat. The neighbours have nearly the same error as the point itself, so the mean has it too. A long error can hardly be <strong>seen</strong> from close up. The method polishes the surface but leaves the dent.

This is bad news and at the same time the best clue one could wish for. What is a long wave? One that extends over many points. On a <strong>coarser</strong> grid, with every second point only, the same wave extends over half as many. It has become shorter. On an even coarser grid it goes up and down from point to point. And there the simple method wipes it out within three rounds.''', ('wave', 'Short and long errors.', 'Choose a wave and polish it. Then look at it on a coarser grid.')),
 ('Up and Down the Stairs', '''
So one builds a <strong>staircase</strong> of grids, each half as fine as the one before. One polishes a little on the finest, carries the remaining error to the next coarser one, polishes there, and so on, until only a few points are left, for which one can solve the equations directly. Then one climbs up again and passes the corrections on, with a little polishing on each step.

Radii Fedorenko described this in Moscow in 1961 and was hardly noticed. In 1977 Achi Brandt in Israel showed how powerful it is. [[brandt1977]] Each trip down and up makes the error about <strong>ten times</strong> smaller. And it does so at any size. A grid with a hundred times more points needs a hundred times more work, but not one trip more.

No method can be fundamentally quicker, since one has at least to look at each unknown once. Thinking on several levels at once is one of the most fruitful ideas in all of scientific computing.''', ('race', 'The great race.', 'Make the grid finer. Whose work hardly grows?')),
 ('What Supercomputers Do All Day', '''
Look inside a running supercomputer: whether it is a car crash, the wind round a wing, an oil field or the inside of a star, most of the time it is solving large sets of equations, and most often with descendants of these three ideas. Usually they are combined: the staircase as a <strong>helper</strong> and the walker who never spoils anything as the guide.

When is it good enough? One looks at how badly the equations are violated. But one has to be careful. If a problem is <strong>touchy</strong>, the equations can fit almost perfectly while the solution is still far off. And it makes no sense to solve the equations to ten digits if the grid itself is wrong by one per cent.

Up to now all our cells were squares. The world is not made of squares. A crankshaft, a bone or the wing of an aircraft has curves, holes and corners. For this one needs pieces that fit any shape. They are the subject of the next part, and with them comes a warning made of 700 million dollars’ worth of concrete.''', None)]
problems = [
 ('Two equations', 'Solve 4x + y = 6 and x + 3y = 7 by guessing. Start with 0 and always use the newest values. What do you have after two rounds?', 'Round 1: x = 6/4 = 1.5, y = (7 − 1.5)/3 = 1.83. Round 2: x = (6 − 1.83)/4 = 1.04, y = (7 − 1.04)/3 = 1.99. True: 1 and 2.'),
 ('School method', 'It needs about n³/3 multiplications for n unknowns. How long does it take for a million at 10¹² a second?', '3 × 10¹⁷/10¹² = 3 × 10⁵ s, about four days. And the memory for 10¹² numbers is lacking too.'),
 ('Memory', 'How many numbers have to be stored if each equation has only 5 unknowns?', '5 million in place of a million million.'),
 ('Slow rounds', 'A method makes the error 0.99 times as large per round. How many rounds are needed for a millionth?', 'ln(10⁶)/0.01 = 1,380.'),
 ('Staircase', 'How many trips does it take at a factor of ten?', 'Six.'),
 ('The price of the stairs', 'Each coarser grid on a plate has a quarter of the points. How much do all the stairs together cost, compared with the finest?', '1 + 1/4 + 1/16 + … = 4/3. Only a third more.')]
openq = [('What about waves?', 'For sound and light of high frequency all these methods become slow. The staircase fails, because a coarse grid does not know the wave. A good solver is still being looked for.'), ('How to work with a million helpers?', 'The coarsest grids have only a few points. On a large machine nearly all processors then stand idle and wait.'), ('Can quantum computers do it?', 'There is a quantum method for large sets of equations. But reading in and reading out can use up the entire gain.')]
tryit = [('Do it like Gauss.', 'Take 5x + y = 11 and x + 4y = 6. Guess and improve. After how many rounds do you have two correct decimals?'), ('Polish.', 'In Figure 5, choose the longest wave and wait. Then change to a coarser grid.'), ('Narrow the valley.', 'In Figure 4, set 30 and count.'), ('Find the crossing.', 'In Figure 6, at which grid does the staircase begin to win clearly?')]
myths = [('One must solve equations exactly.', 'The equations themselves are only approximations. Solving them to the accuracy of the grid is enough.'), ('Going straight downhill is quickest.', 'In a narrow valley it is one of the slowest ways.'), ('Faster computers make better methods unnecessary.', 'On the contrary. The larger the problem, the greater the gain from a good method.'), ('If the equations nearly fit, the solution nearly fits.', 'Not if the problem is touchy.')]
keys = ['Large simulations lead to millions of equations, each with only a few unknowns.', 'One starts with a guess and improves it, round by round.', 'Simple methods remove short errors at once and long ones very slowly.', 'Conjugate gradients never spoil what has been achieved.', 'On a staircase of grids each error is short somewhere. So the work grows only with the number of unknowns.']
quiz_intro = 'Ten quick questions on many unknowns.'
people = [
 ('Carl Friedrich Gauss', '1777–1855<br>Germany', 'Guessing and improving (1823)', 'Surveyed Hanover with a mirror instrument of his own design.'),
 ('Eduard Stiefel', '1909–1978<br>Switzerland', 'Conjugate gradients (1952)', 'Brought one of Konrad Zuse’s computers to Zurich.'),
 ('Magnus Hestenes', '1906–1991<br>United States', 'Conjugate gradients (1952)', 'Found the method at the same time as Stiefel. They published it together.'),
 ('Achi Brandt', 'Israel', 'The staircase of grids (1977)', 'Applied the idea of many levels to pictures and molecules too.')]
REFS = {
 'hestenes1952': ref('Hestenes, M. R. &amp; Stiefel, E.', 1952, 'Methods of conjugate gradients for solving linear systems', '<em>Journal of Research of the National Bureau of Standards</em>, 49: 409–436.'),
 'brandt1977': ref('Brandt, A.', 1977, 'Multi-level adaptive solutions to boundary-value problems', '<em>Mathematics of Computation</em>, 31: 333–390.')}
glossary = [
 G('Iterative method', 'A way of solving equations by improving a guess again and again.', 'iterative methods'),
 G('Conjugate gradient method', 'A way down to the lowest point of a landscape in which no step spoils what earlier ones achieved. Used for very large sets of equations.', 'conjugate gradients'),
 G('Multigrid method', 'Solving equations on a staircase of finer and coarser grids, so that every error is short on one of them.', 'multigrid')]
