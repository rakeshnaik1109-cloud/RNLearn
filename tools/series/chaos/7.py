title = 'The Undecided Pendulum'
summary = 'Hang a second pendulum on the first, push it in time, or let it swing over magnets, and the most obedient of all toys becomes unpredictable. How one still finds order in it.'
stand = 'For three hundred years the pendulum was the very image of punctuality. It takes only a second joint to turn the clock into an acrobat.'
tags = ['chaos', 'pendulum', 'mechanics', 'physics']
glance = (
 'how a double pendulum changes from a clock to an acrobat, what happens if one pushes a pendulum in time, how a single flash per cycle reveals hidden order, and why it can be impossible to say over which magnet a pendulum will stop.',
 'Parts 4 to 6. The simple pendulum is treated in <a href="oscillations-resonance-and-chaos.html">Oscillations, Resonance and Chaos</a>.',
 'four interactive figures: two double pendulums, a pushed pendulum, its picture by flashes of light, and a map of three magnets, plus six worked problems.')
sections = [
 ('From Clock to Acrobat', '''
Galileo is said to have timed a swinging lamp in the cathedral of Pisa by his pulse. In 1656 Christiaan Huygens built the first good pendulum clock. For nearly three centuries there was no better way to measure time. If anything in physics deserved to be called predictable, it was the pendulum.

Yet its equation contains the curve that we know from Part 1: the restoring force grows with the <strong>sine</strong> of the angle, not with the angle itself. For small swings one does not notice. For large ones everything is ready for chaos, except one thing. A free pendulum has only two quantities, angle and speed. In the plane there is no chaos.

What is missing is a <strong>third</strong> quantity. In this part we supply it in three ways. We add a second pendulum. We push the first in time. And we let it swing in all directions over magnets. All of this can be built at home, and nowhere can one see more directly what chaos is.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From swinging lamps to fractal borders, 1656 to 1985.', 'The points are in order but not to scale.')),
 ('A Pendulum on a Pendulum', '''
Hang a second rod by a joint on the end of the first. Lift both a little and let go. They swing in a fine pattern, now together, now against each other. It is a sum of two regular rhythms, and Daniel Bernoulli and Leonhard Euler could already calculate it in the eighteenth century.

Now lift both high up and let go. The lower rod whirls, turns over, hangs still for a moment, turns over the other way. No two runs are alike, however carefully you repeat them. In 1992 Troy Shinbrot and colleagues let real double pendulums go from almost the same position and measured how the distance grew. It grew exponentially, with the rate the theory predicts. [[shinbrot1992]]

The <strong>energy</strong> decides. With little energy there is order, with much there is chaos, and in between both live side by side: the same pendulum behaves well from one start and wildly from another. And with a very great deal of energy it becomes orderly again, because then gravity hardly matters. Chaos is no property of a <strong>thing</strong>. It is a property of a <strong>motion</strong>.''', ('double', 'Two double pendulums.', 'Red and blue start with a difference of only a tenth of a degree. Choose the height and let time run.')),
 ('Pushing in Time', '''
Take a simple pendulum with some friction and push it in a steady rhythm, as one pushes a child on a swing. The third quantity is now the moment within the pushing rhythm. With gentle pushes the pendulum falls into step. It swings exactly as often as it is pushed, and one could set a clock by it.

Push harder. At a certain strength it swings slightly further to one side and to the other in turns: the rhythm has <strong>doubled</strong>. A little more, and the pendulum goes over the top now and then, forwards or backwards, without any rule. This is chaos, although the pushes come as regularly as a metronome. Still harder, and it surprises us again: suddenly it goes over the top <strong>once</strong> with every push, as regularly as a wheel. Then chaos once more. [[baker1990]]

So here is the entire story of Part 5, in a real thing. Whoever thinks that more force must bring more disorder is mistaken. Order and chaos alternate like the strips in the picture of the logistic map.''', ('pushed', 'A pendulum is pushed.', 'Turn up the push slowly. When does the motion repeat, and after how many pushes?')),
 ('One Flash per Push', '''
How does one bring order into the confusion of chaotic paths? Poincaré had the answer long before there were any to look at. Do not look all the time. Look <strong>once per rhythm</strong>, always at the same moment, as if a flash lit the pendulum in the dark. Mark angle and speed as a point. This is a <strong>Poincaré section</strong>.

If the motion repeats with every push, all points fall on one spot. With a doubled rhythm there are two. With chaos one would expect a cloud. But what appears is something else: a delicate, curved shape of <strong>layers</strong>, like cream stirred into coffee. This is the strange attractor of the pendulum.

Now move the flash through the rhythm and watch. The shape is stretched, bent over and laid on itself. This is the kneading from Part 6, before your eyes. Stephen Smale had boiled this down in the 1960s to its essence: stretch a square, bend it like a <strong>horseshoe</strong>, lay it on the square. Wherever this happens there is chaos, and one can even prove it. [[smale1967]] Yoshisuke Ueda in Kyoto had seen such figures on his analogue computer as early as 1961. His teacher was not convinced, and it was years before they were published. [[ueda1979]]''', ('flash', 'The picture by flashes.', 'Each dot is one flash. Move the moment of the flash and watch the kneading.')),
 ('Which Magnet?', '''
Now a toy you can buy in museum shops. An iron ball on a thread swings over three magnets. Friction slows it down, and in the end it stops over one of them. Here chaos does not last for ever. It lasts only until the energy is spent. Physicists call it <strong>transient</strong> chaos.

Give each magnet a colour, and colour every starting point according to where the ball ends up. This gives a map of the <strong>basins</strong> from Part 2. Close to each magnet the colours are clean. But further out they mix in strips, and between two strips there is always a third colour, and between these again finer strips. However far one enlarges the picture, at the border it never becomes simple.

In 1985 Steven McDonald, Celso Grebogi, Edward Ott and James Yorke studied such <strong>fractal borders</strong>. [[mcdonald1985]] They have an unpleasant consequence. Halve the error of the start, and with an ordinary border you halve the share of wrong predictions. With a fractal one it falls by only a <strong>few per cent</strong>. And note: here the end is simple rest. The dynamics has no chaos left, and still the outcome cannot be foretold.''', ('magnets', 'A map of three magnets.', 'Colour shows where the ball ends up if it is let go at this place. Enlarge the border.')),
 ('What a Pendulum Teaches About Bridges', '''
Do pushed pendulums matter outside the museum shop? Their equation describes surprisingly many things. Superconducting contacts, from which the most exact voltage standards and some quantum computers are made, obey it word for word. Ships rolling in waves obey a close relative. There chaos is the messenger of danger, for near a fractal border a small extra wave decides whether the ship comes upright again.

For engineers this means: a calculation with <strong>one</strong> start is not enough. A bridge or a crane may be harmless in ten tests and swing up in the eleventh, because the start lay in another basin. One should therefore calculate many starts and look for borders. If those are smooth, the reserve is as large as it looks. If they are fractal, it has already been eaten away.

Chaos can also be welcome. Mixers knead dough with two arms like a double pendulum because regular stirring leaves islands unmixed.''', None),
 ('The Order of Layers', '''
We have seen strange shapes in three places: puff pastry in Lorenz’s air, layers in the pushed pendulum, strips without end between the magnets. Each time we enlarged and found new details. These are not lines, for they are too thick. They are not surfaces either, for they are full of holes.

What are they, then? There is a way of measuring that is as simple as it is ingenious, and it was invented with a question from geography: how long is the coast of Britain? In the next part we shall go for a walk along it, and we shall find dimensions that are not whole numbers.''', None)]
problems = [
 ('Count the quantities', 'How many numbers describe the state of a simple pendulum, a pushed pendulum, a double pendulum, and a ball over magnets?', 'Two; three (with the moment of the push); four (two angles, two speeds); four (two places, two speeds).'),
 ('Points in the flash', 'A pushed pendulum repeats after three pushes. How many points does the Poincaré section show?', 'Three. Each is visited every third time.'),
 ('A tenth of a degree', 'In a double pendulum the error doubles about every 0.3 seconds. How long until 0.1 degrees become 50?', 'A factor of 500 is 9 doublings: about 2.7 seconds.'),
 ('A steadier hand', 'You let go ten times more precisely. How much longer can you predict?', '3.3 doublings, or 1 second.'),
 ('A smooth border', 'A start lies in a square of side 1 with a straight border through the middle. The error is 0.01 each way. For what share of starts is the outcome uncertain?', 'For a strip of width 0.02, so 2 %. With half the error, 1 %.'),
 ('A fractal border', 'With a fractal border the share falls only as the error to the power 0.1. By how much does it fall if the error is made 1000 times smaller?', '1000^0.1 = 2. All that effort only halves the uncertainty.')]
openq = [('Many joints.', 'How does the motion change if there are not two but a hundred joints, as in a chain or in a molecule?'), ('Danger zones.', 'Can one measure on a real ship or bridge how much of its basin has been eaten away?'), ('Quantum pendulums.', 'What becomes of chaos if the pendulum is so small that quantum physics rules it? This field is called quantum chaos.')]
tryit = [('Find the limit.', 'In Figure 3, look for the height from which the two pendulums part within 40 seconds.'), ('Order after chaos.', 'In Figure 4, go from 1.0 to 1.6 and note where the motion is regular.'), ('Knead.', 'In Figure 5, move the flash slowly once round. Watch a single fold.'), ('Build it.', 'Two rulers, two screws, a door frame: a double pendulum is built in ten minutes. Film two runs and compare.')]
myths = [('A double pendulum is always chaotic.', 'With little energy it swings in a well-ordered way.'), ('Regular pushes cause regular motion.', 'A pushed pendulum may tumble without any rule.'), ('More force means more chaos.', 'Order and chaos alternate as the push grows.'), ('If it ends at rest, the end can be predicted.', 'With fractal borders one cannot say which resting place it will be.')]
keys = ['A pendulum becomes chaotic if a third quantity is added: a joint, a rhythm or a second direction.', 'One and the same system can behave in an orderly or a chaotic way, depending on energy and start.', 'A Poincaré section looks once per rhythm and reveals the hidden shape of the motion.', 'Stretching and folding, as in Smale’s horseshoe, is the mechanism behind chaos.', 'Borders between basins can be fractal. Then better measurements help very little.']
quiz_intro = 'Ten quick questions on pendulums.'
people = [
 ('Georg Duffing', '1861–1944<br>Germany', 'Forced vibrations with a curve in the law (1918)', 'An engineer whose equation became a favourite of chaos research.'),
 ('Stephen Smale', 'United States', 'The horseshoe (1967)', 'Says that he had the idea on the beach in Rio de Janeiro.'),
 ('Yoshisuke Ueda', 'Japan', 'Chaos on an analogue computer (1961)', 'His “Japanese attractor” hung on the walls of many institutes.'),
 ('Celso Grebogi', 'Brazil', 'Fractal borders (1985) and the control of chaos (1990)', 'We shall meet his most famous work in Part 10.')]
REFS = {
 'smale1967': ref('Smale, S.', 1967, 'Differentiable dynamical systems', '<em>Bulletin of the American Mathematical Society</em>, 73: 747–817.'),
 'ueda1979': ref('Ueda, Y.', 1979, 'Randomly transitional phenomena in the system governed by Duffing’s equation', '<em>Journal of Statistical Physics</em>, 20: 181–196.'),
 'mcdonald1985': ref('McDonald, S. W., Grebogi, C., Ott, E. &amp; Yorke, J. A.', 1985, 'Fractal basin boundaries', '<em>Physica D</em>, 17: 125–153.'),
 'baker1990': ref('Baker, G. L. &amp; Gollub, J. P.', 1990, 'Chaotic Dynamics: An Introduction', 'Cambridge: Cambridge University Press.'),
 'shinbrot1992': ref('Shinbrot, T., Grebogi, C., Wisdom, J. &amp; Yorke, J. A.', 1992, 'Chaos in a double pendulum', '<em>American Journal of Physics</em>, 60: 491–499.')}
glossary = [
 G('Poincaré section', 'A picture of a motion taken only once per cycle, always at the same moment or place. It turns a tangled path into a pattern of points.', 'Poincaré sections'),
 G('Double pendulum', 'A pendulum with a second one hung on its end. One of the simplest mechanical systems with chaos.', 'double pendulums'),
 G('Transient chaos', 'Chaotic motion that lasts only for a while before the system comes to rest or into a rhythm.')]
