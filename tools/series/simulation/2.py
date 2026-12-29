title = 'One Step at a Time'
summary = 'The laws of physics tell how things change, not where they will be. A computer finds the path by many small steps. How to take them well is an art with a history of 250 years.'
stand = 'In 1759 a comet came back within a month of the date that three people had worked out with pen and paper. They had done exactly what computers do today.'
tags = ['simulation', 'numerical-methods', 'differential-equations', 'motion', 'physics']
glance = (
 'how a rule for change becomes a path, why some ways of stepping are thousands of times better than others, how a program chooses its own step, and how to hit a target.',
 'Part 1. What a differential equation is can be read in <a href="differential-equations.html">Differential Equations</a>.',
 'four interactive figures: arrows to follow, a race between three methods, a comet and a cannon, plus six worked problems.')
sections = [
 ('Three People and a Comet', '''
Edmond Halley had foretold that the comet of 1682 would return around 1758. But when exactly? Jupiter and Saturn pull at it on the way, now forwards, now back. No formula could tell what comes of it.

So in Paris three people sat down in the summer of 1758: the mathematician Alexis Clairaut, the young astronomer Jérôme Lalande, and <strong>Nicole-Reine Lepaute</strong>, the wife of a clockmaker and a brilliant calculator. For months they worked from morning to night, sometimes even during meals. They cut the path into small pieces. For each piece they worked out the pull of the planets, changed the path a little, and went on to the next.

In November they announced: closest to the Sun in the middle of April 1759, give or take a month. The comet passed on <strong>13 March</strong>.

This is how nearly all simulations work. Physics tells how things <strong>change</strong> at a given moment. The computer takes a small step in this direction, looks again and takes the next. The question is only how to do so without going astray.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From pen and paper to self-steering steps.', 'The points are in order but not to scale.')),
 ('Follow the Arrows', '''
Imagine a landscape with an <strong>arrow</strong> at each point that says: if you are here, go that way. This is what a differential equation is. Its solution is a path that follows the arrows everywhere.

The simplest recipe comes from Leonhard Euler, in a textbook of 1768. Look at the arrow under your feet. Walk straight in this direction for a while. Stop, look at the new arrow, walk on. That is <strong>Euler’s method</strong>.

It works, but it has a flaw. While you walk straight, the arrows around you already turn. So at each step you leave the true path a little, and always towards the outside of the curve. With steps <strong>half</strong> as long the error at the end is only about half as large, but you need twice as many of them. For one more correct decimal you pay with ten times the work. For six more, a million times.''', ('arrows', 'Walking by arrows.', 'Shorten the steps and compare Euler’s walk with the true path.')),
 ('A Look Ahead', '''
In 1895 Carl Runge had a better idea. [[runge1895]] Before you take a step, <strong>try it out</strong>. Walk halfway, look at the arrow there and use that one for the whole step from the start. It costs two looks instead of one, but the error now falls with the <strong>square</strong> of the step.

Wilhelm Kutta took this further in 1901. The most famous recipe looks four times: at the start, twice in the middle and at the end, and mixes the four arrows in the ratio 1 : 2 : 2 : 1. With it, half the step gives a <strong>sixteenth</strong> of the error.

This number is called the <strong>order</strong> of a method. On a plot with powers of ten one sees it as a slope. Look at how the lines run apart in the figure. With the same number of looks, one method has two correct digits and another ten. No faster computer can make up for that. In numerical work a good idea is almost always worth more than a good machine.''', ('race', 'A race between three methods.', 'Give each the same number of looks. Which is best, and where does it end?')),
 ('Steps That Fit the Road', '''
A comet crawls for decades in the dark, then it sweeps round the Sun within weeks. If the steps are short enough for the bend, they are a waste out there. If they are long enough for out there, the comet flies off at the bend.

A driver knows what to do: fast on the straight, slow in the curve. A program can do the same if it knows <strong>how large its error is</strong>. The trick is to calculate each step in two ways, one better than the other. The <strong>difference</strong> tells how far to trust the result. If it is too large, the step is thrown away and tried again with a shorter one. If it is very small, the next one may be longer.

Erwin Fehlberg at NASA found recipes in which both answers share the same looks, so that the check costs almost nothing. The version published by John Dormand and Peter Prince in 1980 is the standard today. [[dormand1980]] Whoever calls a solver in Python or MATLAB usually gets <strong>their</strong> steps.''', ('comet', 'Round the Sun.', 'Give both the same number of steps. Who comes back?')),
 ('Hitting a Target', '''
A step method answers the question: where do I get to if I start <strong>like this</strong>? Often one wants the opposite: how must I start to get <strong>there</strong>?

For a cannonball without air there is a formula. With air there is none. The drag grows with the square of the speed, and the path becomes lopsided. In both World Wars rooms full of people, most of them women, worked out firing tables step by step. One path took about a day. To shorten this, the American army paid for <strong>ENIAC</strong>, one of the first electronic computers. It needed 30 seconds, less time than the shell was in the air.

To hit a target, one does what gunners do: fire, look, correct. Too short, so aim higher. Too far, so lower. If one halves the interval each time, ten tries are enough for a thousandth. The method is really called <strong>shooting</strong>, even when it is about the shape of a hanging cable or the energy of an electron in an atom.''', ('cannon', 'A cannon with air.', 'Hit the target. Then switch the air off.')),
 ('What a Step Cannot See', '''
There are errors that no small step cures. If the <strong>law</strong> is wrong, the most careful calculation gives a wrong answer very exactly. If the start is not known, the end is not known either.

And one thing should make you suspicious. All methods in this part make a small error in each step, and they make it in a certain direction. For a cannon shot this does not matter. But what if a planet has to go round a <strong>billion</strong> times? Then even a tiny drift adds up, and the Earth would spiral away or fall into the Sun. On paper it has done neither.

Oddly enough, for this the solution is not a more exact method. It is a rather crude one, but it has a very special kind of <strong>honesty</strong>. That is the subject of the next part.''', None)]
problems = [
 ('First steps', 'y changes at the rate y′ = −y and starts at 1. Take two Euler steps of 0.5. What comes out?', '1 − 0.5 × 1 = 0.5, then 0.5 − 0.5 × 0.5 = 0.25. True is e⁻¹ = 0.368.'),
 ('Half as long', 'With four steps of 0.25 one gets 0.316. How do the two errors compare?', '0.368 − 0.25 = 0.118 and 0.368 − 0.316 = 0.052. About half.'),
 ('A look ahead', 'Take one step of 1 with y′ = −y, but use the arrow from the middle.', 'Middle: 1 − 0.5 = 0.5, arrow −0.5. So y = 1 − 1 × 0.5 = 0.5. One Euler step would have given 0.'),
 ('Order four', 'A method of fourth order has an error of 10⁻⁴ with 100 steps. How large is it with 1,000?', 'Ten times shorter steps give 10⁴ times less error: 10⁻⁸.'),
 ('More digits', 'How many steps does Euler’s method need for the same gain?', 'Its error falls evenly with the step, so 10⁴ times as many.'),
 ('Halving', 'The right angle lies between 10° and 42°. How often must one halve for a hundredth of a degree?', '32/2ⁿ < 0.01, so 2ⁿ > 3,200: 12 times.')]
openq = [('Can one calculate the future in parallel?', 'Each step needs the one before, while computers have millions of cores that want to work at the same time. There are ways to guess later times and to correct them, but the gain is limited.'), ('Can a computer learn better steps?', 'Neural networks can now imitate whole simulations, much faster. How far one can trust them outside what they were trained on is not settled.'), ('What if chance is part of the law?', 'For equations with random pushes, high order is much harder to reach.')]
tryit = [('Walk yourself.', 'Draw arrows with the slope y′ = x on squared paper and follow them with a ruler in steps of one square.'), ('Halve and compare.', 'In Figure 3, halve the step and look at the error at the end.'), ('Find the floor.', 'In Figure 4, look for where more looks no longer help. Remember Part 1.'), ('Beat the gunner.', 'In Figure 6, hit the target with the smallest possible number of tries.')]
myths = [('Smaller steps are the best way to more accuracy.', 'A better method is usually far cheaper.'), ('The solver in a program library is always right.', 'It keeps the error per step below a limit you choose. The total error may be larger.'), ('45 degrees always gives the longest shot.', 'Only without air. With drag it is lower.'), ('Numerical calculation began with the computer.', 'It is centuries older. Computers took over the recipes, and even the name of the people who used them.')]
keys = ['A differential equation gives a direction at each point, and a solver follows it in steps.', 'Euler’s method halves its error with half the step. Methods of higher order gain far more.', 'Trying out a step before taking it makes a method better.', 'Two answers of different quality give an estimate of the error, and so the program can choose its own step.', 'To reach a given end one tries several starts and corrects.']
quiz_intro = 'Ten quick questions on steps.'
people = [
 ('Nicole-Reine Lepaute', '1723–1788<br>France', 'The return of Halley’s comet (1758)', 'Also worked out a map of the solar eclipse of 1764.'),
 ('Leonhard Euler', '1707–1783<br>Switzerland, Russia', 'The simplest method (1768)', 'Published some of the most important works after going blind.'),
 ('Carl Runge', '1856–1927<br>Germany', 'A look ahead (1895)', 'Also measured the spectral lines of the elements.'),
 ('Jean Bartik', '1924–2011<br>United States', 'Programmed ENIAC (1945–46)', 'One of six women who set up its first programs, long without recognition.')]
REFS = {
 'runge1895': ref('Runge, C.', 1895, 'Ueber die numerische Auflösung von Differentialgleichungen', '<em>Mathematische Annalen</em>, 46: 167–178.'),
 'dormand1980': ref('Dormand, J. R. &amp; Prince, P. J.', 1980, 'A family of embedded Runge–Kutta formulae', '<em>Journal of Computational and Applied Mathematics</em>, 6: 19–26.')}
glossary = [
 G('Order of a method', 'How quickly the error falls when the step is shortened. At order four, half the step gives a sixteenth of the error.'),
 G('Adaptive step size', 'A step length that the program chooses itself, by estimating its error at each step.', 'adaptive steps'),
 G('Shooting method', 'Finding the right start for a desired end by trying, comparing and correcting.')]
