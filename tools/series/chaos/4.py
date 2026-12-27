title = 'Rhythms That Keep Themselves'
summary = 'Hearts, violins and foxes keep a beat without a conductor. How an oscillation can hold its own size, how it is born out of rest, and how one can stop or shift a clock with one push.'
stand = 'A pendulum tires. A heart does not. If you disturb it, it stumbles and finds its beat again. What does the heart know that the pendulum does not?'
tags = ['nonlinear dynamics', 'oscillations', 'biology', 'limit cycle']
glance = (
 'what a limit cycle is, how a rhythm arises from rest, why foxes and rabbits take turns, and how a push at the right moment resets a clock.',
 'Parts 2 and 3. The simple pendulum is treated in <a href="oscillations-and-the-phase-plane.html">Oscillations and the Phase Plane</a>.',
 'four interactive figures: two kinds of oscillation, the birth of a rhythm, hunters and prey, and a clock that is pushed, plus six worked problems.')
sections = [
 ('Two Kinds of Swinging', '''
Push a swing and leave it. It swings, ever more weakly, and stops. If there were no friction, it would go on for ever, but always as wide as you happened to push it. Its rhythm has <strong>no will of its own</strong>. It remembers every push.

With a heart it is different. Run up the stairs, and it races; sit down, and after a few minutes it is back to its usual beat. A violin string under the bow, the whistle of a kettle, the chirping of a cricket, the daily rhythm of our sleep: all have a size and a pace of their own, to which they <strong>return</strong>. They get rid of what is too much and replace what is missing.

For that they need a supply of energy, such as food, the bow, the flame. And they need something nonlinear, for a linear system cannot tell a large swing from a small one. This part is about how such rhythms arise. They are the last kind of order before chaos.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From Rayleigh’s strings to resetting clocks, 1883 to 1980.', 'The points are in order but not to scale.')),
 ('The Limit Cycle', '''
In 1926 Balthasar van der Pol was working at Philips in Eindhoven on valves for radio sets. In his circuit a valve did something odd. For small swings it acted as the reverse of friction and <strong>fed</strong> the oscillation. For large ones it acted as ordinary friction and <strong>damped</strong> it. So the small ones grew, the large ones shrank, and both met in the middle. [[vanderpol1926]]

In the phase plane this looks wonderful. There is a single closed loop. From inside, the paths wind outwards on to it, from outside they wind inwards. Wherever one starts, one ends up on the <strong>same</strong> loop. Poincaré had given it the name <strong>limit cycle</strong>.

If one makes the nonlinearity strong, the swing loses its roundness. The system creeps for a long time, then it leaps, creeps back and leaps again. Van der Pol called this a <strong>relaxation oscillation</strong>. A dripping gutter that fills and tips over does the same, and so does a squeaking door. Together with Jan van der Mark he even built a model of the heartbeat out of such circuits, complete with its irregularities. [[vanderpol1928]]''', ('cycle', 'Remembering or returning.', 'Start with a large or a small swing. Which system finds its way back to its own?')),
 ('The Birth of a Rhythm', '''
Blow gently across a bottle. You hear only a rustle. Blow harder, and at a certain strength it sounds. The tone is not louder rustling. It is something new.

What has happened? Below the threshold the resting state is a stable <strong>spiral</strong>: every disturbance swings and fades. Turn the knob, and it fades ever more slowly. At the threshold it no longer fades at all. Beyond it the resting point pushes the paths away, and around it a small limit cycle has formed. This is the <strong>Hopf bifurcation</strong> that we announced at the end of Part 3.

It has a signature by which one can recognise it. The <strong>pace</strong> is there from the beginning, but the <strong>size</strong> grows from zero, as the square root of the distance from the threshold. At four times the distance the swing is twice as large. That is the soft version. There is a hard one too. Then the full oscillation is suddenly there and does not go away when one turns the knob back a little. Aircraft builders fear it: a wing that suddenly begins to flutter can tear itself apart within seconds.''', ('hopf', 'Out of rest comes rhythm.', 'Turn the knob past zero. One picture shows the size of the oscillation against the knob, the other its course over time.')),
 ('Hunters and Hunted', '''
During the First World War there was little fishing in the Adriatic. The zoologist Umberto D’Ancona noticed that the share of <strong>sharks</strong> and other predators in the catch had risen just then. Why should war favour the sharks? He asked his later father-in-law, the mathematician Vito Volterra. [[volterra1926]]

Volterra’s answer, found independently by Alfred Lotka: predators and prey <strong>take turns</strong>. Many prey feed many predators. These eat the prey away and then go hungry themselves. The prey recover, and it starts again. In this simplest form, however, the cycles have no size of their own. Like the swing they remember every push.

Real animals get full, and real meadows have limits. If one puts both into the equations, a genuine limit cycle arises. And with it a paradox, which Michael Rosenzweig described in 1971. If one <strong>feeds</strong> the prey more richly, calm turns into swings, and they become so violent that the animals almost die out in the troughs. [[rosenzweig1971]] Well meant is not always well done. Whether the famous cycles of lynx and hare in Canada follow this pattern is still debated; the hares’ food and stress seem to have a say as well. [[elton1942]]''', ('prey', 'Take turns.', 'Prey and predators over time, and against each other. How does more food for the prey affect them?')),
 ('Pushing a Clock', '''
A rhythm on a limit cycle forgives a push. It returns to the loop and swings on as before. But it does not forget entirely. It comes back <strong>earlier or later</strong> than it would have done. What is shifted is the <strong>phase</strong>, the position within the cycle.

By how much depends on the moment. One and the same push can advance the clock, set it back, or leave it unchanged. We all know this from our inner clock. Bright light in the evening shifts it later, in the morning earlier. Fireflies and heart cells use the same effect to get into step with their neighbours, as we saw in <a href="synchronisation.html">Synchronisation</a>.

In the 1970s Arthur Winfree drew a startling conclusion. If a weak push only shifts the clock a little, and a strong one throws it to a new place regardless of the old, then between the two there must be a strength and a moment at which the clock <strong>does not know</strong> where to go. It loses its beat. For limit cycles this can be proved. In fruit flies a short pulse of dim blue light at just the right time did indeed wipe out the daily rhythm of hatching. And a badly timed electric stimulus can throw a heart out of its rhythm. [[winfree1980]]''', ('reset', 'A push at the right moment.', 'The clock runs round the circle. Choose the moment and the strength of a push.')),
 ('Two Rhythms Meet', '''
What happens if one drives a system that has its own rhythm with a foreign one? If the two are close, the system gives up its own and lets itself be <strong>led along</strong>. If they are far apart, both persist side by side, and the motion never repeats exactly. In between lie bands in which a simple ratio establishes itself: two beats to three, three to five.

In 1927 van der Pol and van der Mark drove a neon lamp circuit in this way and listened with a telephone receiver. The tone jumped from one ratio to the next. In between they often heard an “irregular noise”. They noted it in a subordinate clause and moved on. [[vanderpol1927]] Today we know: they had <strong>heard chaos</strong>. For they had added a third quantity, the time of the driving, and thus left the plane. It took decades for anybody to notice.

Such moments are frequent in the history of this science. The noise was always there. One considered it a fault of the apparatus.''', None),
 ('The End of Order', '''
Let us take stock. In flowing time and with one quantity, a system can rest or run away. With two it can in addition go in circles. More there is not, by Bendixson’s theorem. Everything we have met so far ends in <strong>rest</strong> or in <strong>repetition</strong>. In both cases one knows the future for all time.

For a long time it was thought that this was all. Whatever moved irregularly was taken to be composed of very many rhythms, or simply not understood. Lev Landau even explained turbulence in this way, as an endless adding of ever new oscillations.

Then came the 1970s, and with them the pocket calculator. In the next part we take one in hand. We shall need nothing but multiplication, and we shall watch order fall apart, step by step, in a sequence that is the same everywhere in the world.''', None)]
problems = [
 ('Which kind?', 'Sort: a grandfather clock with a weight, a ringing glass, a snoring neighbour, a frictionless pendulum.', 'Clock and neighbour have a limit cycle, for they have a supply of energy and a size of their own. The glass fades. The pendulum remembers every push.'),
 ('The square root', 'At a distance of 0.02 above the threshold a flute oscillation has a size of 1. How large is it at 0.18?', 'Nine times the distance, so three times the size: 3.'),
 ('Fishing', 'In Volterra’s model the average number of prey does not depend on the prey’s own growth, only on the predators. If one fishes both, the predators need more prey to hold out. What happens to the average number of prey?', 'It rises. So more fishing favours the prey and less fishing the sharks, as D’Ancona had seen.'),
 ('Relaxation', 'A gutter holds 2 litres and tips over when full. 0.5 litres flow in per minute. How long is the period, and what happens if the rain doubles?', '4 minutes, then 2. The pace of a relaxation oscillation depends on how fast it is filled.'),
 ('Phase', 'Your inner clock runs with a period of 24.2 hours. How much must the morning light shift it each day?', 'By 0.2 hours, or 12 minutes, forwards.'),
 ('No crossing', 'Why must there be a resting point inside every limit cycle in the plane?', 'Paths inside cannot get out. If there were no resting point, they would again approach a loop, and inside that another, without end. In the innermost there must be a point at rest.')]
openq = [('The hares.', 'How much of the ten-year cycle in Canada is due to the lynx, how much to food, and how much to weather?'), ('Dangerous moments.', 'Can one predict which hearts are especially vulnerable to a badly timed beat?'), ('Many clocks in one body.', 'Nearly every cell has its own daily rhythm. How do they stay in step when we travel?')]
tryit = [('Compare the memory.', 'In Figure 3, choose a large and then a small start for both systems.'), ('Overfeed.', 'In Figure 5, raise the food step by step and watch the smallest number of prey.'), ('Stop the clock.', 'In Figure 6, find the moment and the strength at which the clock no longer knows the time.'), ('With a bottle.', 'Blow across a bottle ever more strongly. Does the tone come gradually or suddenly? And does it vanish at the same strength?')]
myths = [('Every oscillation needs a drummer.', 'A steady supply of energy is enough if the system is nonlinear.'), ('More food is always good for a population.', 'It can turn calm into dangerous swings.'), ('A stronger push shifts a clock more.', 'It depends just as much on the moment.'), ('Irregular noise is always disturbance from outside.', 'Van der Pol heard chaos and took it for a side effect.')]
keys = ['A limit cycle is an oscillation with a size and a pace of its own, to which it returns.', 'In a Hopf bifurcation a rhythm is born out of rest, and its size grows as the square root.', 'Predators and prey can take turns. Rich food may make the swings dangerous.', 'A push shifts the phase of a clock. How far depends on moment and strength.', 'In the plane every motion ends in rest, in a loop, or runs away. Chaos needs more room.']
quiz_intro = 'Ten quick questions on rhythms.'
people = [
 ('Balthasar van der Pol', '1889–1959<br>Netherlands', 'Oscillations in valves (1926)', 'His equation is still the model for every rhythm that keeps itself.'),
 ('Vito Volterra', '1860–1940<br>Italy', 'Predators and prey (1926)', 'Lost his chair in 1931 because he refused the oath to the fascist regime.'),
 ('Alfred Lotka', '1880–1949<br>United States', 'Rhythms in chemistry and biology (1920, 1925)', 'Earned his living for many years at an insurance company.'),
 ('Arthur Winfree', '1942–2002<br>United States', 'Biological clocks and their weak spots', 'Predicted moments at which a clock can be stopped.')]
REFS = {
 'volterra1926': ref('Volterra, V.', 1926, 'Fluctuations in the abundance of a species considered mathematically', '<em>Nature</em>, 118: 558–560.'),
 'vanderpol1926': ref('van der Pol, B.', 1926, 'On “relaxation-oscillations”', '<em>The London, Edinburgh, and Dublin Philosophical Magazine</em>, 2: 978–992.'),
 'vanderpol1927': ref('van der Pol, B. &amp; van der Mark, J.', 1927, 'Frequency demultiplication', '<em>Nature</em>, 120: 363–364.'),
 'vanderpol1928': ref('van der Pol, B. &amp; van der Mark, J.', 1928, 'The heartbeat considered as a relaxation oscillation, and an electrical model of the heart', '<em>Philosophical Magazine</em>, 6: 763–775.'),
 'elton1942': ref('Elton, C. &amp; Nicholson, M.', 1942, 'The ten-year cycle in numbers of the lynx in Canada', '<em>Journal of Animal Ecology</em>, 11: 215–244.'),
 'rosenzweig1971': ref('Rosenzweig, M. L.', 1971, 'Paradox of enrichment: destabilization of exploitation ecosystems in ecological time', '<em>Science</em>, 171: 385–387.'),
 'winfree1980': ref('Winfree, A. T.', 1980, 'The Geometry of Biological Time', 'New York: Springer.')}
glossary = [
 G('Hopf bifurcation', 'The point at which a state of rest becomes unstable and a rhythm is born around it.', 'Hopf bifurcations'),
 G('Relaxation oscillation', 'An oscillation in which the system creeps slowly for a while and then leaps, again and again.'),
 G('Phase resetting', 'The lasting shift of a rhythm by a single push.')]
