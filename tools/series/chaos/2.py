title = 'Where Things Settle'
summary = 'Coffee cools, populations level off, a ball comes to rest in a hollow. How one can tell the fate of a system from a single picture, without solving an equation.'
stand = 'To know where a river ends, one need not follow every drop. A look at the map is enough: where are the valleys, and where are the ridges between them?'
tags = ['nonlinear dynamics', 'stability', 'fixed points', 'mathematics']
glance = (
 'how to read the future off a line with arrows, what makes a resting point stable, why systems roll downhill in a landscape of their own, and what can happen in two dimensions.',
 'Part 1. The idea of a rate of change is enough, as in <a href="oscillations-and-the-phase-plane.html">Oscillations and the Phase Plane</a>.',
 'four interactive figures: arrows on a line, a ball in a landscape, a test for stability, and a gallery of flows, plus six worked problems.')
sections = [
 ('Do Not Solve, Look', '''
An equation for a nonlinear system usually cannot be solved with pen and paper. For a long time this was considered a dead end. Poincaré had a better idea: if one cannot calculate the path exactly, one can still ask what <strong>kind</strong> of path it is. Does it come to rest? Does it go in circles? Does it run away?

For this one needs two things. The first is the <strong>state</strong>: all the numbers one must know in order to say what happens next. For a cup of coffee it is one, the temperature. For a pendulum it is two, angle and speed. The second is a <strong>rule</strong> that says for every state in which direction and how fast it changes.

Draw all possible states as points and attach a little arrow to each one. The result is a map of all futures at once. It is called the <strong>phase space</strong>. The word sounds grander than the thing. For the coffee it is just a line.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From the balance of the planets to the shape of flows, 1788 to 1994.', 'The points are in order but not to scale.')),
 ('Arrows on a Line', '''
Begin with one number. The coffee has 80 degrees, the room 20. The hotter it is, the faster it cools. Plot the rate of change upwards and the temperature to the right. Where the curve lies below zero, the arrow points to the left, where it lies above, to the right. Where the curve <strong>crosses zero</strong>, nothing changes. This is a <strong>fixed point</strong>.

Now rabbits on an island. A few of them multiply quickly. When there are many, food runs short. The curve has two zeros: no rabbits, and as many as the island can feed. From the first the arrows run away, towards the second they run. In 1838 Pierre-François Verhulst described growth in this way. [[verhulst1838]]

Some animals need company to hunt or to find a mate. If there are too few, they die out. This gives a third zero in between, a <strong>threshold</strong>. Below it the population is lost, above it it recovers. One and the same island thus has two futures, and only the start decides.

Notice what we did not do: we solved nothing. The signs of a curve were enough.''', ('line', 'Reading the future.', 'The curve shows how fast the quantity changes. The arrows follow from it. Choose a starting value.')),
 ('A Ball in a Landscape', '''
With only one quantity there is a lovely picture for all this. Imagine a landscape in which the system is a ball that always rolls downhill, sluggishly, as if in honey. The fixed points are the places where the ground is level. In the <strong>hollows</strong> the ball comes to rest and returns after a push. On the <strong>hilltops</strong> it can balance too, but the slightest breath tips it over.

So there are two kinds of rest. The stable kind we see everywhere: the book on the table, the temperature of our body, the full bathtub. The unstable kind we hardly ever see, for nothing stays there. But it is no less important. The hilltops are the <strong>watersheds</strong>. They decide which valley the ball ends up in.

The set of all starting points that lead to the same valley is called its <strong>basin of attraction</strong>. As long as you stay within the basin, all disturbances are forgotten. Beyond the watershed everything is different. We shall need this in the next part, when the landscape itself begins to change.''', ('land', 'Hollows and hilltops.', 'Let the ball go at different places and then push it. In which hollow does it end up?')),
 ('The Magnifying Glass', '''
Is there a way to test whether a fixed point is stable without drawing the whole picture? There is. Put a magnifying glass on the point. Every smooth curve looks <strong>straight</strong> if one comes close enough. So near the fixed point even a nonlinear system behaves like a linear one, and that can be calculated.

One needs only the <strong>slope</strong> of the curve at the zero. If it falls, a small disturbance shrinks, always by the same fraction in the same time. If it rises, the disturbance grows in the same manner. The steeper the slope, the faster it goes. From the slope one even gets the time a system needs to recover: one divided by the slope.

If the slope is exactly zero, the magnifying glass is of no use. Then something is about to happen. This seemingly awkward special case will turn out to be the most interesting of all. It is the moment at which a system tips. The method goes back to Lyapunov, whom we know from Part 1. [[strogatz2015]]''', ('slope', 'How quickly is a push forgotten?', 'The slope at the fixed point decides. The time to recover is one divided by it.')),
 ('Two Numbers, Five Fates', '''
With two quantities the line becomes a <strong>plane</strong>, and more becomes possible. A path may now go round a fixed point. Under the magnifying glass there are just five kinds.

In a <strong>stable node</strong> all paths run straight in. In a <strong>stable spiral</strong> they circle inwards, like a pendulum with friction. Both also exist with the arrows reversed, as unstable ones. Exactly between the spirals lies the <strong>centre</strong>, in which paths go round for ever, as in a pendulum without friction. And then there is the <strong>saddle</strong>. Like a mountain pass, it draws paths in from two directions and pushes them away in two others.

The saddle is the most inconspicuous and the most important. Its incoming paths are the watersheds of the plane. And it was at a saddle, long after, that Poincaré’s tangle began. Whoever wants to find chaos looks for saddles. For now let us note that two numbers are enough to tell the five apart: one says whether areas shrink or grow, the other how much the flow turns.''', ('plane', 'A gallery of flows.', 'Two numbers decide what happens around a fixed point in the plane.')),
 ('What Cannot Happen on a Line', '''
Sometimes a picture shows not only what is possible but also what is <strong>impossible</strong>. On a line a system can never swing. For to come back, it would have to pass the same point again, once to the right and once to the left. But each point has only one arrow. So with one smooth quantity there are only two fates: to rest, or to run away.

In the plane circles are possible, but paths may not <strong>cross</strong>, for the same reason. That limits them severely. In 1901 Ivar Bendixson proved, building on Poincaré, that in the plane a path that neither rests nor runs away must in the end approach a closed loop. [[bendixson1901]] There is no room for chaos in the plane.

Only with a third quantity can paths pass over and under each other, like threads in a ball of wool. That is why chaos in flowing time needs at least <strong>three</strong> dimensions. The little rule from Part 1 seems to contradict this, since it has only one number. But it jumps, it does not flow. When one jumps, one can leap over other paths.''', None),
 ('A Map Rather Than an Itinerary', '''
We now have a new way of asking. We no longer ask: where is the system on Tuesday at three? We ask: which resting places does it have, which of them attract, and where do the borders run between their realms? The answers are robust. If one makes a small mistake in the equation or in the start, the map usually stays the same.

That is a comfort for a world in which we shall never know anything exactly. It is also the reason why this way of thinking has spread from mathematics to biology, climate research and engineering. There one rarely knows the equations to the last decimal place, but often knows where a curve rises and where it falls.

Only “usually” still leaves a gap. For some systems a tiny change is enough and the map itself is different the next morning: a valley has vanished, a new one has appeared. That is the subject of the next part.''', None)]
problems = [
 ('Fixed points', 'A quantity changes at the rate x(1 − x)(x − 0.3). Where are the fixed points, and which are stable?', 'At 0, 0.3 and 1. Between 0 and 0.3 the rate is negative, between 0.3 and 1 positive. So 0 and 1 are stable and 0.3 is the threshold.'),
 ('Coffee', 'Coffee loses each minute 5 % of its excess over room temperature. What is the recovery time, and how long does it take from 80 to 50 degrees in a room at 20?', 'The time is 1/0.05 = 20 minutes. The excess falls from 60 to 30, by half, in 20 × ln 2 = 14 minutes.'),
 ('Slope', 'For growth at the rate r·x(1 − x) the slope at x = 1 is −r. With r = 0.5 per year, how long does a population need to recover from a small loss?', 'About 1/0.5 = 2 years until the gap has fallen to 37 %.'),
 ('Which kind?', 'A pendulum with a little friction hangs at rest. What kind of fixed point is it, and what about the pendulum standing on its head?', 'Hanging: a stable spiral. Upright: a saddle.'),
 ('Never twice', 'Why can the temperature of a cup, left alone in a room of constant temperature, not go up and down?', 'It is described by one number with one arrow at each value. It would need a second quantity, for example a heater that lags behind.'),
 ('Watershed', 'A fish stock has fixed points at 0, 20,000 and 100,000. The middle one is unstable. There are 30,000 fish and 12,000 are caught at once. What happens?', '18,000 are left, below the threshold. The stock dies out, even if nobody fishes any more.')]
openq = [('Basins in many dimensions.', 'How large is the basin of a healthy ecosystem or a power grid? One can hardly measure it without leaving it.'), ('Slow landscapes.', 'Many systems only seem to rest and drift over centuries. How does one recognise such false rest?'), ('Loops in the plane.', 'How many closed loops can a flow in the plane have if its rule is a simple polynomial? This question of David Hilbert’s from 1900 is still open.')]
tryit = [('Find the threshold.', 'In Figure 3, choose the animals that need company and look for the start that decides between life and death.'), ('Push the ball.', 'In Figure 4, push the ball a little further each time until it changes valleys.'), ('Visit all five.', 'In Figure 6, find a node, a spiral, a centre and a saddle, and reverse the first two.'), ('The arrow game.', 'Draw a wavy line across an axis. Put in the arrows and mark the stable points. You have just solved an equation nobody has a formula for.')]
myths = [('Equilibrium means stability.', 'There are resting points that repel. A pencil on its tip is in equilibrium too.'), ('Without a formula for the solution one knows nothing.', 'The signs of the rate are often enough to know the fate.'), ('A system returns by itself after every disturbance.', 'Only if the disturbance does not carry it out of its basin.'), ('Things swing because they are pushed to and fro.', 'Often a second quantity that lags behind is enough.')]
keys = ['The state of a system is a point in phase space, and the rule attaches an arrow to every point.', 'Where the rate of change is zero, there is a fixed point. The slope there says whether it is stable.', 'With one quantity a system behaves like a ball rolling downhill through a landscape.', 'In the plane there are nodes, spirals, centres and saddles. Saddles mark the watersheds.', 'With smooth motion there can be no chaos on a line or in a plane.']
quiz_intro = 'Ten quick questions on resting points and arrows.'
people = [
 ('Pierre-François Verhulst', '1804–1849<br>Belgium', 'Growth with a limit (1838)', 'His curve was forgotten and found again in the 1920s.'),
 ('Henri Poincaré', '1854–1912<br>France', 'Qualitative theory of differential equations (from 1881)', 'Asked about the shape of the paths instead of a formula.'),
 ('Ivar Bendixson', '1861–1935<br>Sweden', 'What paths in the plane can do (1901)', 'His proof explains why chaos needs more than two dimensions.'),
 ('Steven Strogatz', 'United States', 'Textbook <em>Nonlinear Dynamics and Chaos</em> (1994)', 'Taught a whole generation to look at flows instead of solving them.')]
REFS = {
 'verhulst1838': ref('Verhulst, P.-F.', 1838, 'Notice sur la loi que la population suit dans son accroissement', '<em>Correspondance mathématique et physique</em>, 10: 113–121.'),
 'bendixson1901': ref('Bendixson, I.', 1901, 'Sur les courbes définies par des équations différentielles', '<em>Acta Mathematica</em>, 24: 1–88.'),
 'strogatz2015': ref('Strogatz, S. H.', 2015, 'Nonlinear Dynamics and Chaos', '2nd edition. Boulder: Westview Press.')}
glossary = [
 G('Phase space', 'The space of all possible states of a system. Each point is one state, and the motion of the system is a path through it.', 'phase spaces'),
 G('Saddle point', 'A resting point that draws paths in from some directions and pushes them away in others, like a mountain pass.', 'saddle points')]
