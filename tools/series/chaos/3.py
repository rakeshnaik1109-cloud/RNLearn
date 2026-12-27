title = 'When Everything Changes at Once'
summary = 'Load a ruler gram by gram and suddenly it buckles. Why smooth causes can have sudden effects, why there is often no simple way back, and whether one can see it coming.'
stand = 'For years a forest looks healthy. Then, within a few summers, caterpillars strip it bare. No storm, no poison, no new species. What had changed was only a number.'
tags = ['nonlinear dynamics', 'bifurcations', 'tipping points', 'ecology']
glance = (
 'how resting points are born and vanish, why symmetrical things must choose a side, what hysteresis is and why it makes some damage so hard to undo, and what one can expect of early warnings.',
 'Part 2, for the arrows and the landscape. <a href="cascades-and-tipping-points.html">Cascades and Tipping Points</a> looks at the same idea in networks.',
 'four interactive figures: a valley that vanishes, a ruler under load, a forest with a memory, and the slowness before the fall, plus six worked problems.')
sections = [
 ('A Number Turns', '''
In Part 2 the landscape was fixed and the ball moved. Now we let the <strong>landscape itself</strong> change, very slowly. For this there is usually a knob: the load on a beam, the temperature of a liquid, the fishing quota, the amount of light in a laser. Mathematicians speak of a <strong>parameter</strong>.

As a rule nothing much happens when one turns it a little. The valley shifts a bit and the ball shifts along. The system follows obediently, and one is tempted to conclude that it will go on like that. But at certain values the map itself changes. Two resting points merge and vanish. One splits into three. A quiet place becomes a restless one.

Such a moment is called a <strong>bifurcation</strong>, a forking. The word in this sense goes back to Poincaré, who in 1885 investigated rotating drops of liquid. [[poincare1885]] The remarkable thing is that there are only a few kinds of them. The same handful occurs in beams, lasers, forests and nerve cells.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From bent beams to early warnings, 1744 to 2011.', 'The points are in order but not to scale.')),
 ('A Valley Vanishes', '''
The simplest case is also the most dangerous. In the landscape there is a hollow and next to it a hilltop. One turns the knob and the two move <strong>towards each other</strong>. The hollow becomes flatter, the hilltop lower. At a certain value they meet, and then there is neither the one nor the other, only a slope. The ball, which has rested for years, starts to roll.

This is the <strong>fold</strong>, also called saddle-node bifurcation. In its neighbourhood the usual experience fails. Just before the end the hollow still exists and the system is, strictly speaking, stable. A tiny step further and it ends up somewhere quite different.

Even after the fold a trace remains. Where the hollow was, the slope is still nearly flat, and the ball creeps over the spot for a long time. One might call it a <strong>ghost</strong>. A system may thus look as though it were at rest, although its resting place has long ceased to exist. That is an uncomfortable thought for everybody who takes comfort from the fact that nothing has happened yet.''', ('fold', 'A valley vanishes.', 'Turn the knob slowly. Where are the resting points, and what becomes of the ball?')),
 ('The Ruler That Must Choose', '''
Stand a plastic ruler on the table and press down on it. At first it stays straight. A little more, and it bends to the left or to the right. Leonhard Euler calculated in 1744 at which load this happens. [[euler1744]] Engineers still use his formula for every slender column.

Here one resting point becomes <strong>three</strong>. The straight state still exists, but it is now a hilltop. To the left and right two new hollows have appeared, both equal. The ruler must choose, although nothing prefers one side. This is spontaneous symmetry breaking, as with the magnets and crystals in <a href="patterns-in-time.html">Patterns in Time</a>. Because of the shape of the diagram it is called a <strong>pitchfork</strong>.

But real rulers are never perfectly straight. As soon as you allow a small flaw, the fork falls into two pieces. One branch leads smoothly to the bent state. The other hangs free, unreachable unless one pushes the ruler over with a finger. This is comforting: with a flaw, even a tiny one, the choice is no longer a matter of chance. And it is a warning, for with flaws beams buckle <strong>earlier</strong> than the ideal calculation promises.''', ('ruler', 'A ruler under load.', 'Load it, and add a small flaw. Which way does it go?')),
 ('The Forest with a Memory', '''
In eastern Canada and the northern United States lives a moth whose caterpillar is known as the <strong>spruce budworm</strong>. For decades it is rare. Then it multiplies explosively and strips the firs bare. In 1978 Donald Ludwig, Dixon Jones and Crawford Holling explained this with a single equation. [[ludwig1978]]

Birds eat caterpillars. As long as there are few, the birds keep them in check. But birds get full. If there are too many caterpillars, they <strong>escape</strong> control. So there are two stable states, few and very many, and between them a threshold. As the trees grow, they offer more food and hiding places. The lower hollow becomes flatter, and one summer it is gone. The number leaps up.

Now comes the crucial point. If the food falls again just a little below the value of the leap, the caterpillars do <strong>not</strong> go back. The upper state still exists. One must go down much further before it too vanishes. The way there and the way back are different, and this is called <strong>hysteresis</strong>. The state depends not only on the knob but also on the <strong>history</strong>. For lakes that have become cloudy, for fish stocks and perhaps for ocean currents the same holds. Undoing the cause is not enough to undo the effect.''', ('forest', 'There and not back again.', 'Move the slider slowly up and slowly down again. The system remembers where it was.')),
 ('Does It Announce Itself?', '''
Can one see a fold coming? The state itself hardly gives it away. But remember the magnifying glass from Part 2. Near the fold the slope at the resting point tends to zero, and with it the recovery slows. The system still returns after a disturbance, but <strong>ever more slowly</strong>. The technical term is critical slowing down.

From this follow two signs that one can look for in measurements. Because disturbances linger, they pile up: the fluctuations grow <strong>larger</strong>. And because the system is sluggish, each value resembles the last more closely. In 2009 Marten Scheffer and colleagues proposed looking for such signs in lakes, in the climate and in patients. [[scheffer2009]] In 2011 a whole lake was deliberately brought to the tipping point, and the signs were visible more than a year ahead. [[carpenter2011]]

Caution is needed, though. Not every tipping has such a run-up: a sudden blow can throw the ball over the hill without any warning. Fluctuations may also grow for quite harmless reasons. And if one looks only at cases that did tip, one easily deceives oneself. [[boettiger2012]] It is a useful tool but no crystal ball.''', ('slow', 'The slowness before the fall.', 'Move closer to the tipping point. What happens to the recovery and to the fluctuations?')),
 ('Hard and Soft', '''
We can now sort bifurcations by their manners. With <strong>soft</strong> ones the new state grows out of the old continuously. The ideal ruler bends a little at first, then more. If one goes back with the load, the bend goes back as well. A laser begins to shine in this way. Nothing jumps.

With <strong>hard</strong> ones the system leaps to a distant state, and to return one must go far back. The fold and the forest are of this kind, and so is an aircraft wing that stalls. For engineers this difference is a matter of life and death. A soft transition can be corrected while it is happening. A hard one is noticed only when it has happened.

One and the same system can have both. In the ruler, the transition is soft as long as one only adds load. If one pushes the bent ruler sideways while it is loaded, it snaps over suddenly. The light switch on the wall makes use of precisely this: two states, a spring, and a click between them.''', None),
 ('A Fourth Way to Change', '''
So far all states have been at rest. A hollow could vanish or split, but in the end the ball always lay still somewhere. There is one kind of bifurcation in which something else is born. A resting point becomes unstable, and around it there appears not another resting point but a <strong>circle</strong>. The system begins to swing, all by itself.

Eberhard Hopf described this case in 1942 with several quantities; Poincaré and Aleksandr Andronov had known it in the plane. It is behind the whistle of a flute, the flutter of a flag, the ticking of a heart cell. We need a whole part for it. It will be the last piece we lack before we can enter chaos.''', None)]
problems = [
 ('The fold', 'For the rate r + x², where are the fixed points for r = −4, and what happens at r = 0?', 'At x = −2 (stable) and x = 2 (unstable). At r = 0 they merge and then vanish.'),
 ('The ghost', 'For small positive r, passing the bottleneck takes a time of about π/√r. How long for r = 0.01 and for r = 0.0001?', 'About 31 and 314. A hundredth of the distance means ten times as long.'),
 ('The pitchfork', 'For the rate r·x − x³, find the stable states for r = 0.25.', 'x = ±0.5. The state x = 0 is unstable.'),
 ('Euler’s column', 'The critical load falls with the square of the length. A rod buckles at 80 N. What about a rod of the same kind twice as long?', 'At 20 N.'),
 ('Hysteresis', 'A lake turns cloudy when the phosphorus rises above 100 units, and clear again only below 40. It stands at 70. Is it clear or cloudy?', 'That cannot be said without knowing its past. If it was last above 100, it is cloudy.'),
 ('A sign', 'The recovery time after small disturbances has grown from 5 to 20 days. By what factor have the fluctuations grown if the disturbances are the same?', 'Their variance is in proportion to the recovery time, so by 4, and their width by √4 = 2.')]
openq = [('Large systems.', 'Do rainforests, ice sheets and ocean currents tip as wholes, or patch by patch?'), ('Fast knobs.', 'If the knob is turned quickly, a system may tip although its valley never vanishes. How often does that happen?'), ('Reliable warnings.', 'How many false alarms are acceptable, and how does one learn that when each case occurs only once?')]
tryit = [('Hunt the ghost.', 'In Figure 3, set the knob to a value just above zero and look how long the ball lingers.'), ('Break the fork.', 'In Figure 4, add a small flaw and reduce the load to nothing and back again.'), ('Walk the loop.', 'In Figure 5, note the value at which the number leaps up and the one at which it falls.'), ('With a ruler.', 'Press a plastic ruler between your palms. Try to make it bend to the other side while it is under load.')]
myths = [('Large effects need large causes.', 'Near a fold the last straw is enough.'), ('If you undo the cause, the effect goes away.', 'With hysteresis you must go back much further.'), ('A tipping point always announces itself.', 'Slowing down is a sign, but a blow from outside gives no warning.'), ('Every sudden change is a tipping point.', 'Sometimes the cause itself was sudden.')]
keys = ['At a bifurcation the map of resting points changes, although the knob is turned only a little.', 'In a fold a valley and a hilltop merge and vanish, and the system leaps.', 'In a pitchfork a symmetrical state splits, and smallest flaws decide the side.', 'Hysteresis means that the way back differs from the way there.', 'Before a fold recovery slows down and fluctuations grow, but this is no certain warning.']
quiz_intro = 'Ten quick questions on sudden changes.'
people = [
 ('Leonhard Euler', '1707–1783<br>Switzerland, Russia and Prussia', 'The load at which a column buckles (1744)', 'Solved the first bifurcation problem, long before the word existed.'),
 ('Crawford Holling', '1930–2019<br>Canada and United States', 'Budworm, forest and resilience (1973, 1978)', 'Brought the idea of several stable states into ecology.'),
 ('René Thom', '1923–2002<br>France', 'Catastrophe theory (1972)', 'Proved how few kinds of sudden jumps there are for simple landscapes.'),
 ('Marten Scheffer', 'Netherlands', 'Early warnings (2009)', 'Studied how clear lakes turn cloudy.')]
REFS = {
 'euler1744': ref('Euler, L.', 1744, 'Methodus inveniendi lineas curvas maximi minimive proprietate gaudentes', 'Appendix I, De curvis elasticis. Lausanne and Geneva: Bousquet.'),
 'poincare1885': ref('Poincaré, H.', 1885, 'Sur l’équilibre d’une masse fluide animée d’un mouvement de rotation', '<em>Acta Mathematica</em>, 7: 259–380.'),
 'ludwig1978': ref('Ludwig, D., Jones, D. D. &amp; Holling, C. S.', 1978, 'Qualitative analysis of insect outbreak systems: the spruce budworm and forest', '<em>Journal of Animal Ecology</em>, 47: 315–332.'),
 'scheffer2009': ref('Scheffer, M., Bascompte, J., Brock, W. A. <em>et al.</em>', 2009, 'Early-warning signals for critical transitions', '<em>Nature</em>, 461: 53–59.'),
 'carpenter2011': ref('Carpenter, S. R., Cole, J. J., Pace, M. L. <em>et al.</em>', 2011, 'Early warnings of regime shifts: a whole-ecosystem experiment', '<em>Science</em>, 332: 1079–1082.'),
 'boettiger2012': ref('Boettiger, C. &amp; Hastings, A.', 2012, 'Early warning signals and the prosecutor’s fallacy', '<em>Proceedings of the Royal Society B</em>, 279: 4734–4739. arXiv:1210.1204.')}
glossary = [
 G('Bifurcation', 'A change in the number or kind of the resting states or rhythms of a system when a parameter passes a certain value.', 'bifurcations'),
 G('Fold bifurcation', 'A bifurcation at which a stable and an unstable resting point merge and vanish, so that the system leaps to another state.', 'saddle-node bifurcation', 'fold bifurcations'),
 G('Critical slowing down', 'The ever slower recovery from disturbances as a system approaches a tipping point.')]
