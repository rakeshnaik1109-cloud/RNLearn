title = 'The Impatient Equation'
summary = 'In a flame some things happen in a millionth of a second and others take minutes. An ordinary method then crawls at the pace of the fastest. The way out is a step that looks ahead.'
stand = 'In 1952 two chemists in Wisconsin noticed that some equations were hard for no visible reason. The solution was as smooth as glass, and yet the computer took forever.'
tags = ['simulation', 'numerical-methods', 'differential-equations', 'chemistry', 'physics']
glance = (
 'why some calculations explode although the solution is calm, how to see beforehand where a method is safe, and why a step into the unknown can be the more careful one.',
 'Part 2, and a little of Part 3.',
 'four interactive figures: a restless rule, a map of safety, a spark and a famous chemical reaction, plus six worked problems.')
sections = [
 ('The Stiff Spring', '''
Imagine a heavy car with very hard springs on a gently rolling road. All you want to know is how the car follows the hills, which takes seconds. But the springs could tremble a hundred times a second. In fact they do not, because dampers have long since quietened them. And yet a simple program has to take steps <strong>shorter than such a tremble</strong>. If it does not, the calculated car jumps off the road.

Charles Curtiss and Joseph Hirschfelder met this in 1952 when they calculated flames and rocket fuels. [[curtiss1952]] Some molecules in a flame react within a microsecond and from then on just follow the others. They called such equations <strong>stiff</strong>, after the stiff springs.

It turned out that half the world is stiff: chemistry, electric circuits, nuclear reactors, nerves, heat in thin layers, the chemistry of the atmosphere. Whenever something <strong>very fast</strong> and something <strong>very slow</strong> are linked, the fast part holds the calculation hostage, even when it has long since fallen asleep.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From stiff springs to circuits.', 'The points are in order but not to scale.')),
 ('A Rule That Pulls Hard', '''
Take a dog on a <strong>rubber band</strong>. Its owner walks slowly to and fro, and the band pulls the dog strongly to them. After a short time the dog simply walks along beside them.

Now follow the dog with Euler’s method. If it is a little too far left, the rule says: quickly to the right! The step goes that way, but it is <strong>too long</strong>. The dog lands far to the right. There the rule pulls even more strongly to the left. After a few steps it is flying to and fro and out of the picture.

The solution is as calm as can be. The danger lies in the <strong>neighbourhood</strong>. Euler asks: which way does it go <strong>here</strong>? One can also ask: at which place would I have to land so that the arrow <strong>there</strong> fits my step? This is <strong>looking ahead</strong>, and the method is called <strong>implicit</strong>. One has to solve an equation for each step. For this one gets a dog that never flies away, however long the step.''', ('dog', 'The dog on the rubber band.', 'Make the band stronger or the steps longer. When does the calculation explode?')),
 ('A Map of Safety', '''
The Swedish mathematician Germund Dahlquist brought order into the matter. In 1963 he looked at the simplest rule of all: something that dies away, or swings, or both. [[dahlquist1963]] One number tells everything: the strength of the rule <strong>times the length of the step</strong>. For each method one can colour the plane of these numbers. Green means that the calculation dies away. Red means that it blows up.

For Euler the green area is a small disc. The method with four looks has a larger one, but it too is <strong>finite</strong>. If a rule is a thousand times too strong, both fail.

With implicit methods the whole left half is green, that is <strong>everything</strong> that dies away in nature. Dahlquist also proved a limit: in a large family of methods, none with this property can have an order higher than two. One cannot have everything. The search for ways around this limit went on for decades.''', ('safe', 'Where is it safe?', 'Move the point and look at what the calculation does.')),
 ('The Spark', '''
Strike a match. For a moment there is a tiny ball of flame. It grows slowly, then in a flash, and then it stays at a fixed size, because just as much oxygen comes in through the surface as is used up inside.

This is an equation with a trap. During the growth all is easy. But <strong>after</strong> the flash, when nothing changes any more, it becomes stiff. The calm part is the difficult one.

A program with self-steering steps, as in Part 2, notices that its steps are blowing up and makes them short. Then it feels its way along the horizontal line with thousands of tiny steps, always at the edge of the abyss. An implicit program sees a straight line and crosses it in a few <strong>strides</strong>. If your solver seems to hang at a place where nothing is happening, the equation is probably stiff. Try another method.''', ('spark', 'A flame flares up.', 'Make the spark smaller and count the steps.')),
 ('Eleven Powers of Ten', '''
In 1966 H. H. Robertson wrote down three reactions between three substances. The slowest has a speed of 0.04, the fastest one of 30 million. This small example has become the <strong>touchstone</strong> for all solvers.

The first substance slowly turns into the second. This one lives only for a moment and turns into the third. There is never more than a trace of it, some hundred-thousandths, but everything has to go through it.

To watch the entire reaction one must go from a microsecond to many days. Explicit methods would need <strong>billions</strong> of steps. The implicit one simply makes each step longer than the one before. Bill Gear wrote the first widely used program for it around 1970, and its descendants still calculate how pollutants form in the air, how a transistor switches and how a battery ages.''', ('robert', 'Three substances.', 'Go from microseconds to weeks and compare the work.')),
 ('The Price of Looking Ahead', '''
Why not always use implicit methods? Because every step costs more. For one unknown it is easy to find the matching place. With a million unknowns, each step means solving a <strong>million equations</strong> at once. How this is done is the subject of Part 6.

Also, there is a danger in being too calm. An implicit method damps everything that is fast, including things you might like to <strong>see</strong>: sound, trembling, the first moment after switching on. A long step skips over them without a word. Whoever wants the tremble must take steps that resolve it.

So the art lies in choosing. Fast and important? Then short, cheap steps. Fast but asleep? Then long, careful ones. Many large programs do both at once: the wind in the weather is calculated explicitly, sound waves and vertical mixing implicitly. With this we have arrived at the weather, and at a new idea. Up to now everything changed only in <strong>time</strong>. Now space is added.''', None)]
problems = [
 ('The dog flies away', 'A rule pulls back with strength 50: y′ = −50y. How long may Euler’s steps be?', 'Each step multiplies by 1 − 50h. This stays between −1 and 1 for h < 2/50 = 0.04.'),
 ('Too long', 'What does Euler give for y after three steps of 0.1, starting at 1?', 'Factor 1 − 5 = −4. So −4, 16, −64.'),
 ('Looking ahead', 'And the implicit method?', 'Factor 1/(1 + 5) = 1/6. So 0.17, 0.028, 0.0046. It dies away as it should.'),
 ('One implicit step', 'The rule is y′ = −y², start 1, step 1. Which y fits y = 1 − y²?', 'y² + y − 1 = 0, so y = (−1 + √5)/2 = 0.618. True is 0.5.'),
 ('How stiff?', 'In a circuit one part settles in 1 ns, another in 1 ms. How many explicit steps does one need for 1 ms, at best?', 'About 2 ns per step: 10⁻³/2 × 10⁻⁹ = 500,000.'),
 ('Break-even', 'An implicit step costs 30 times as much as an explicit one but can be 1,000 times as long. How much does one save?', '1,000/30: about 33 times less work.')]
openq = [('Can one know beforehand whether an equation is stiff?', 'There is not even a definition on which all agree. Modern programs watch themselves and switch.'), ('What about neural networks?', 'Networks that learn differential equations often become stiff during training. Then they get slow.'), ('How to couple fast and slow?', 'From atoms to aircraft wings there are fifteen powers of ten in time. How to link the levels without solving everything at the finest is a large open field.')]
tryit = [('Let the dog fly.', 'In Figure 3, find the step at which Euler just holds. Compare with 2 divided by the strength.'), ('Walk the edge.', 'In Figure 4, put the point exactly on the border of the green area.'), ('Shrink the spark.', 'In Figure 5, go to the smallest spark.'), ('Feel it.', 'Balance a broom on your hand, first while looking at it, then looking only every second.')]
myths = [('If the solution is smooth, the calculation is easy.', 'Stiff equations have smooth solutions and are hard.'), ('If it blows up, there is a bug.', 'Often it is only too long a step.'), ('A stable result is a correct one.', 'It can be calm and wrong. Stability is only the entrance ticket.'), ('Implicit methods are always slower.', 'Per step yes. For stiff problems they are much faster in all.')]
keys = ['Stiff equations link something very fast with something slow.', 'Explicit methods must follow the fastest pace, even when it no longer matters.', 'Implicit methods choose the end of the step so that the arrow there fits. They stay calm at any length.', 'A map shows for which steps a method is safe.', 'Looking ahead costs an equation to be solved per step.']
quiz_intro = 'Ten quick questions on impatient equations.'
people = [
 ('Joseph Hirschfelder', '1911–1990<br>United States', 'Stiff equations (1952)', 'One of the founders of theoretical chemistry.'),
 ('Germund Dahlquist', '1925–2005<br>Sweden', 'The theory of stability', 'Several of the basic theorems of the field bear this name.'),
 ('C. William Gear', 'Great Britain, United States', 'The first popular program for stiff equations (1971)', 'Earlier helped to design one of the early supercomputers in Illinois.'),
 ('Charles Curtiss', 'United States', 'Backward steps (1952)', 'Worked for decades on the theory of gases and liquids in Wisconsin.')]
REFS = {
 'curtiss1952': ref('Curtiss, C. F. &amp; Hirschfelder, J. O.', 1952, 'Integration of stiff equations', '<em>Proceedings of the National Academy of Sciences</em>, 38: 235–243.'),
 'dahlquist1963': ref('Dahlquist, G. G.', 1963, 'A special stability problem for linear multistep methods', '<em>BIT</em>, 3: 27–43.')}
glossary = [
 G('Stiff equation', 'An equation in which something very fast is linked with something slow. Ordinary methods must then take tiny steps although the solution is smooth.', 'stiff equations'),
 G('Implicit method', 'A step method that asks for the arrow at the end of the step. An equation has to be solved, but long steps stay stable.', 'implicit methods'),
 G('Numerical stability', 'The property of a method that small errors do not grow from step to step.')]
