title = 'How Wings Work'
summary = 'An airliner of 400 tonnes hangs on nothing but air. Why the usual explanation is wrong, what really carries the wing, why it can suddenly stop doing so, and how a football flies in a curve.'
stand = 'A fly on the window pane, a swan over the lake, a jumbo jet over the ocean. All three have solved the same problem: they throw air downwards.'
tags = ['fluids', 'flight', 'aerodynamics', 'physics']
glance = (
 'why the story of the “longer way” is wrong, how a wing turns the air downwards, what circulation is, why too steep an angle ends in a stall, what lift costs, and why a spinning ball curves.',
 'Parts 3 to 5: pressure, the boundary layer and vortices.',
 'four interactive figures: air parcels racing past a wing, lift and stall, gliding birds and aircraft, and a free kick, plus six worked problems.')
sections = [
 ('A Story That Is Told Too Often', '''
“The upper side of the wing is curved, so the air there has a longer way. To arrive at the rear at the same time as the air below, it must be faster. Fast air has low pressure, and so the wing is sucked upwards.” Millions of schoolchildren have learned this.

The trouble begins with a harmless little phrase: “at the same time”. Why should two parcels of air that were separated at the front have to <strong>meet</strong> again at the back? No law demands it, and they do not do it. The upper one arrives clearly <strong>earlier</strong>.

Moreover, aircraft can fly upside down, and paper planes have flat wings. If one calculates the lift from the longer way, one gets far too little. The end of the story is right: the air above is faster and its pressure is lower. But the reason is a different one. [[babinsky2003]]''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a hill near Berlin to birds with backpacks, 1853 to 2014.', 'The points are in order but not to scale.')),
 ('The Air Is Turned Downwards', '''
Let us begin with Newton. If the wing is to be pushed up, it must push something else down, and there is only the air. A wing <strong>turns the flow downwards</strong>. Not only the air that strikes its lower side, but also that which passes over it, up to a height of many metres. The air sticks to the upper side and follows its curve.

And why does it follow? Because otherwise there would be an empty space behind it. The pressure there falls until the air is bent round. As in the case of the strip of paper in Part 3: where a flow is <strong>curved</strong>, the pressure on the inside is lower. So above the wing there is low pressure and below it a little higher pressure, and that is the lift. The low pressure accelerates the air above, not the other way round.

“Turned air” and “difference in pressure” are not two competing explanations. They are the same process, once told from the point of view of the air and once from that of the wing.''', ('race', 'The race past the wing.', 'Every column of parcels started together. Follow them past the wing and compare above and below.')),
 ('The Whirl Around the Wing', '''
Around 1902 Wilhelm Kutta in Munich, and soon afterwards Nikolai Joukowski in Moscow, found a wonderfully simple calculation. [[kutta1902]] [[joukowski1906]] One imagines the flow around a wing as the sum of two: an even wind, and a <strong>whirl around the wing</strong>. Above, both run in the same direction and add up. Below, they run against each other. The lift is air density × speed × strength of the whirl.

But how strong is the whirl? That is decided by the <strong>sharp trailing edge</strong>. Without the whirl the air would have to rush around it at infinite speed. Friction does not allow this. When an aircraft starts, an eddy comes loose at the trailing edge and stays behind on the runway. An equal and opposite one remains around the wing, just strong enough for the air to leave the edge smoothly.

So although friction hardly shows up in the formula, it is what sets the whirl going. In a fluid entirely without friction nothing would fly.''', None),
 ('Too Steep', '''
The steeper a wing stands against the wind, the more lift. One can feel this with a hand out of the car window. For small angles the relation is astonishingly simple: a straight line. But at about 15 degrees it is over.

The air on the upper side must slow down again towards the rear, against rising pressure. If the slope is too steep, the tired boundary layer comes to a stop and <strong>separates</strong>. Instead of a smooth flow there is a broad, eddying wake. The lift collapses, the drag shoots up. This is a <strong>stall</strong>. The engine has nothing to do with it, and it can happen at any speed, if the angle is too large.

The cure is known to every pilot: nose <strong>down</strong>. It takes practice, because the instinct says the opposite. For landing, flaps are extended which make the wing more curved and larger. So it carries even at low speed.''', ('stall', 'Lift and stall.', 'A light aircraft of 1,100 kilograms. Change the angle of the wing and the speed.')),
 ('What Lift Costs', '''
A wing is not infinitely long. At its tips the air slips from below round to the top. There two strong whirls arise that trail behind the aircraft for kilometres. In them lies energy, and somebody must pay for it. This is the <strong>induced drag</strong>. It is greatest when one flies slowly.

That is why all good gliders have long, narrow wings: the albatross, the swift, the sailplane. For each metre of height an albatross gets about 20 metres forward, a modern sailplane more than 50. The bent-up wing tips of many airliners also reduce the whirls and save a few per cent of fuel.

Birds do something cleverer. Geese and ibises fly in a <strong>V</strong>. Beside the whirl of the bird in front the air rises. Whoever flies there is lifted. In 2014 researchers fitted fourteen northern bald ibises with measuring instruments. The birds not only kept to the right place but also beat their wings in time so as to stay in the upwash. [[portugal2014]]''', ('glide', 'Who glides farthest?', 'One metre of height is exchanged for distance. Choose a glider and a speed.')),
 ('Curved Balls and Buzzing Flies', '''
A whirl around a body gives lift. This also works without a wing: one simply lets the body <strong>spin</strong>. A football struck off centre drags air round with it. On one side the flow holds on for longer than on the other, the wake is turned sideways, and the ball flies in a curve. [[mehta1985]] Heinrich Gustav Magnus investigated this in 1853 because of cannon balls that missed. In 1926 a German ship crossed the Atlantic with rotating cylinders instead of sails, and today such rotors are being fitted to freighters again.

And the fly? It is said that according to the laws of aerodynamics a bumblebee cannot fly. What cannot fly is a bumblebee with <strong>rigid</strong> wings. Real ones flap, more than a hundred times a second, and at a very steep angle. A normal wing would stall. But before the eddy at the leading edge can come loose, the stroke is over. The insect rides on its own stall. [[ellington1996]]''', ('kick', 'The free kick.', 'Twenty-five metres from the goal, with a wall in between. How much spin does it take?')),
 ('What Remains', '''
A wing throws air downwards. That is enough as an answer for a child, and it is true. An engineer wants to know how much, and calculates the whirl. A pilot wants to know when it stops, and watches the angle.

It is worth remembering how late all this was understood. The Wright brothers flew in 1903 without any of these theories. They built a wind tunnel out of a wooden box and measured some two hundred wing shapes. Nature had been doing it for hundreds of millions of years, by trying things out.

Now we leave the sky and turn to the very small. A water strider weighs next to nothing, but it has no wings, does not float and still does not sink. It stands on a <strong>skin</strong>.''', None)]
problems = [
 ('Lift coefficient', 'A light aircraft of 1,100 kg with 16 m² of wing flies at 60 m/s in air of 1.225 kg/m³. What lift coefficient does it need?', 'Weight 10,800 N. Divided by ½ × 1.225 × 3,600 × 16 = 35,300 N that is 0.31.'),
 ('Slowest speed', 'The same wing reaches at most 1.6 (with flaps 2.1). How slowly can the aircraft fly?', '√(2 × 10,800/(1.225 × 16 × 1.6)) = 26 m/s, or 94 km/h. With flaps 23 m/s, or 82 km/h.'),
 ('Twice as fast', 'By how much does the lift grow at the same angle if the speed doubles?', 'Fourfold. That is why fast aircraft need only small angles.'),
 ('Air thrown down', 'An aircraft of 10,800 N throws air downwards at 3 m/s. How much air must it catch per second?', '10,800/3 = 3,600 kg per second, about 3,000 cubic metres. The wing works on a lot of air.'),
 ('Gliding', 'Both engines of an airliner fail at a height of 10 km. Its glide ratio is 17. How far does it get?', '170 km. In 2001 an airliner over the Atlantic glided some 120 km to the Azores and landed safely.'),
 ('The curve', 'A ball of 0.43 kg flies for 1 second. The spin pushes sideways with 3.6 N. How far does it curve?', 'Acceleration 3.6/0.43 = 8.4 m/s². ½ × 8.4 × 1² = 4.2 metres.')]
openq = [('Flying like a dragonfly.', 'Small drones with flapping wings exist, but they are far behind insects in skill and stamina.'), ('Separation.', 'Exactly when a flow separates is still hard to calculate. Aircraft makers rely on wind tunnels.'), ('Aircraft in formation.', 'Airliners flying like geese could save several per cent of fuel. Tests are being carried out.')]
tryit = [('Switch the whirl off.', 'In Figure 3, choose Without whirl and look at the trailing edge.'), ('Provoke a stall.', 'In Figure 4, fly slowly and raise the angle further and further.'), ('Fold a wing.', 'Fold a paper plane, then bend its rear edges up a little. Now down. What happens?'), ('A paper roll.', 'Wind a strip of cloth around an empty kitchen roll and flick it off so that it spins backwards. It climbs.')]
myths = [('The air above must catch up with the air below.', 'It overtakes it. The two never meet again.'), ('A wing must be curved on top.', 'Flat plates and wings upside down also give lift, if the angle is right.'), ('A stall means that the engine fails.', 'It means that the flow separates from the wing.'), ('Science cannot explain how bumblebees fly.', 'It can. They use an eddy at the leading edge that a rigid wing would lose.')]
keys = ['A wing carries because it turns air downwards.', 'The pressure above is lower because the flow is curved there. This low pressure makes the air fast.', 'Mathematically, lift is an even wind plus a whirl around the wing. The sharp trailing edge sets its strength.', 'If the angle is too steep, the flow separates and the lift collapses.', 'Slow flight costs energy in the whirls at the tips. Long, narrow wings save it.']
quiz_intro = 'Ten quick questions on flying.'
people = [
 ('Otto Lilienthal', '1848–1896<br>Germany', 'The first repeated glides (from 1891)', 'Measured curved wings and died after a fall.'),
 ('Nikolai Joukowski', '1847–1921<br>Russia', 'Lift from circulation (1906)', 'His formula turns a circle into a wing.'),
 ('Martin Wilhelm Kutta', '1867–1944<br>Germany', 'Lift of a curved plate (1902)', 'Is also remembered for a method of solving equations step by step.'),
 ('Frederick Lanchester', '1868–1946<br>Great Britain', 'The whirls at the wing tips (1907)', 'A car maker who was the first to describe them correctly.')]
REFS = {
 'babinsky2003': ref('Babinsky, H.', 2003, 'How do wings work?', '<em>Physics Education</em>, 38: 497–503.'),
 'kutta1902': ref('Kutta, W. M.', 1902, 'Auftriebskräfte in strömenden Flüssigkeiten', '<em>Illustrierte Aeronautische Mitteilungen</em>, 6: 133–135.'),
 'joukowski1906': ref('Joukowsky, N.', 1906, 'De la chute dans l’air de corps légers de forme allongée, animés d’un mouvement rotatoire', '<em>Bulletin de l’Institut Aérodynamique de Koutchino</em>, 1: 51–65.'),
 'mehta1985': ref('Mehta, R. D.', 1985, 'Aerodynamics of sports balls', '<em>Annual Review of Fluid Mechanics</em>, 17: 151–189.'),
 'ellington1996': ref('Ellington, C. P., van den Berg, C., Willmott, A. P. &amp; Thomas, A. L. R.', 1996, 'Leading-edge vortices in insect flight', '<em>Nature</em>, 384: 626–630.'),
 'portugal2014': ref('Portugal, S. J., Hubel, T. Y., Fritz, J. <em>et al.</em>', 2014, 'Upwash exploitation and downwash avoidance by flap phasing in ibis formation flight', '<em>Nature</em>, 505: 399–402.')}
glossary = [
 G('Stall', 'The collapse of a wing’s lift when the flow separates from its upper side because the angle is too steep.', 'stalls'),
 G('Circulation (fluids)', 'A measure of how strongly a fluid runs around a body or a vortex. For a wing it determines the lift.'),
 G('Induced drag', 'The part of the drag that is the price of lift. It feeds the whirls at the wing tips.'),
 G('Magnus effect', 'The sideways force on a spinning body in a flow, which makes a struck ball curve.')]
