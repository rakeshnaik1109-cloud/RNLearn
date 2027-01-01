title = 'When the Ground Shakes'
summary = 'Earthquakes hardly kill anyone. Buildings do. Why houses of a certain height collapse and their neighbours stand, why an open ground floor is a trap, and how to put a hospital on rubber.'
stand = 'In January 2010 the earth shook in Haiti, and more than a hundred thousand people died. Six weeks later it shook in Chile, with five hundred times the energy. About 500 people died. The difference was in the walls.'
tags = ['earthquakes', 'engineering', 'physics', 'resonance', 'safety']
glance = (
 'why each building has its own rhythm, where the danger sits, why it is good if a house gives way, and how one can separate it from the ground.',
 'Parts 1 and 7.',
 'four interactive figures: four buildings on a shaking table, a weak ground floor, a house on rubber and a choice between strong and tough, plus six worked problems.')
sections = [
 ('From Below', '''
Until now all loads were polite. They came from above, slowly, and announced themselves. An earthquake pulls the <strong>ground</strong> away sideways, and back again, for half a minute.

What is pushing the house? Actually nothing. The ground moves, and the house would like to <strong>stay</strong> where it is, because it has mass. That is inertia. So the forces arise inside the house itself, and they are the greater, the <strong>heavier</strong> it is. Suddenly weight, which helps against wind, is an enemy.

A thick wall of loose stone is heavy, stiff and brittle: the worst of all combinations. In many regions people live exactly like that. How earthquakes arise and where they threaten is told in <a href="earthquake-hazard-and-risk.html">Earthquake Hazard and Risk</a>. Here the question is: how does one build so that everyone gets out <strong>alive</strong>? [[bilham2010]]''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From the pagoda to the rubber bearing.', 'The points are in order but not to scale.')),
 ('Every House Has Its Rhythm', '''
Push a swing, and it swings in <strong>its</strong> rhythm. Houses do that too. As a rule of thumb a building needs a <strong>tenth of a second</strong> per floor for one swing to and fro: three floors 0.3 seconds, forty floors about four.

The ground too has its rhythm. Rock shakes fast, soft soil slowly. If the two agree, the house builds up: <strong>resonance</strong>.

In 1985 that happened to <strong>Mexico City</strong>. The earthquake was 350 kilometres away. But the city stands on the mud of an old lake, and this began to wobble like jelly, once every <strong>two seconds</strong>. Buildings of 6 to 15 floors collapsed in their hundreds, all the more because cracked buildings swing more slowly. Low houses beside them and a tower of 44 floors, the Torre Latinoamericana, hardly suffered any damage.''', ('shake', 'Four houses, one quake.', 'Change the rhythm of the ground.')),
 ('The Trap on the Ground Floor', '''
Shops, garages, entrance halls: on the ground floor people like it <strong>open</strong>. A few columns, lots of glass. Above it lie flats with many walls, stiff as a box.

In an earthquake the stiff part hardly deforms. So <strong>all</strong> the movement happens in the one soft floor. The columns are pushed over sideways, and the building drops by one floor, otherwise almost undamaged. This is called a <strong>soft storey</strong>, and it is among the most frequent causes of death in earthquakes, whether in Northridge 1994, in Izmit 1999 or in Türkiye and Syria in 2023.

The remedy is not expensive: a steel <strong>frame</strong> or diagonal braces in the openings, a few solid walls. San Francisco ordered this for thousands of houses. The main thing is that strength runs <strong>evenly</strong> from the top to the bottom.''', ('soft', 'Where does it give way?', 'Open up the ground floor.')),
 ('Better Tough than Strong', '''
Could one build so strongly that nothing breaks? Yes, but hardly anyone could pay for it. A quake can push sideways with half the weight of the building and more.

So engineers follow another plan: the house is <strong>allowed</strong> to be damaged, but not to fall. It must be tough, like the mild steel in Part 2. If it yields at chosen places, it swallows energy, like the crumple zone of a car. These places are packed with closely spaced <strong>steel hoops</strong>, so that the concrete doesn’t burst out.

The most important rule is: <strong>strong columns, weak beams</strong>. If a beam gives way, one floor sags. If a column gives way, everything above it comes down. After a severe quake such a house may have to be demolished. But everyone has got out.''', ('tough', 'Strong or tough?', 'Choose a way of building.')),
 ('A House on Rubber', '''
The most elegant idea: <strong>separate</strong> the house from the ground. One puts it on bearings of many layers of rubber and steel. They carry the weight easily but are soft sideways. The ground races to and fro beneath, and the house floats over it, slowly, with a rhythm of two to three seconds.

In the 1970s Bill <strong>Robinson</strong> in New Zealand put a core of <strong>lead</strong> into the middle. Lead gives way, swallows energy and recovers by itself. Today such bearings stand under hospitals, museums and bridges, and the forces in the house fall to a third or less.

But the house needs room: it moves by <strong>half a metre</strong> relative to the ground, and round it there has to be an open trench. And with soft ground that itself swings slowly, as in Mexico City, the idea can backfire.''', ('base', 'With and without rubber bearings.', 'Look at the roof.')),
 ('What One Knows and Doesn’t Do', '''
Japan’s wooden <strong>pagodas</strong> have been standing for up to 1,300 years. Their floors lie loosely on one another and sway against each other like a snake. So one needn’t be rich to build safely. Loam houses with a ring of wood or bamboo mesh in the walls survive far better than those without, for a few per cent more cost.

What is missing is usually not the knowledge but <strong>control</strong>. Too little steel, sea sand in the concrete, an extra floor without permission. Researchers found that most earthquake deaths occur in countries where corruption is higher than their income would suggest.

Earthquakes are rare. But things also break on ordinary days, with no storm and no shaking. Why? On to <a href="why-things-break.html">Part 9</a>.''', None)]
problems = [
 ('Rhythm', 'What period does a building with 12 floors have by the rule of thumb?', 'About 1.2 s.'),
 ('Force', 'A house of 300 t is accelerated with 0.4 g. What force arises?', '300,000 × 0.4 × 9.81 = 1.18 MN, as much as the weight of 120 tonnes, sideways.'),
 ('Energy', 'Chile had magnitude 8.8, Haiti 7.0. How many times more energy?', '10^(1.5 × 1.8) = 500 times.'),
 ('Softer', 'How much softer must the bearings be if the period is to grow from 0.5 s to 2.5 s?', 'T² grows 25-fold, so the stiffness must fall to 1/25.'),
 ('Toughness', 'A house would need strength 3 to stay undamaged, but has 1. How much must it be able to stretch?', 'μ = (3² + 1)/2 = 5 times its limit.'),
 ('Two houses', 'Two towers of 8 and 20 floors stand 10 cm apart. What is the danger?', 'They swing in different rhythms and hit each other.')]
openq = [('Can one predict earthquakes?', 'Not to the day, in spite of a hundred years of searching. But phones and sensors can give a few seconds’ warning, enough to stop trains and crawl under a table.'), ('What about the old houses?', 'New rules apply to new houses. Most people live in old ones. Who pays for strengthening them?'), ('Should buildings remain usable afterwards?', 'After the quake in Christchurch in 2011 more than a thousand buildings in the centre had to be demolished, although most had protected lives. Is that enough?')]
tryit = [('Building blocks.', 'Put a tower on a tray and shake it, slowly and quickly. Which height likes which rhythm?'), ('Jelly.', 'Put blocks on jelly and on the table, and knock. That is Mexico City.'), ('Marbles.', 'Lay a tray on marbles and a tower on it. Now pull the lower plate to and fro.'), ('At home.', 'What would fall on your bed in an earthquake? A cupboard can be screwed on in ten minutes.')]
myths = [('Skyscrapers are the most dangerous.', 'They swing slowly and usually survive better than buildings of medium height.'), ('The best house is a rigid one.', 'The best one is tough, or it is separated from the ground.'), ('One should run out.', 'Most injuries come from falling things. Drop, take cover, hold on.'), ('Safe building is unaffordable.', 'In new houses it costs a few per cent.')]
keys = ['In an earthquake the forces arise through the inertia of the house itself.', 'Danger is greatest when house and ground have the same rhythm.', 'A soft ground floor concentrates all the movement.', 'Tough buildings may be damaged but don’t fall.', 'Rubber bearings separate a house from the shaking ground.']
quiz_intro = 'Ten quick questions on building for earthquakes.'
people = [
 ('Tachū Naitō', '1886–1970<br>Japan', 'Stiff walls against earthquakes', 'One of the buildings withstood the quake of 1923 just after completion.'),
 ('George W. Housner', '1910–2008<br>United States', 'The foundations of earthquake engineering', 'Noticed that tall water tanks often survive when squat ones don’t.'),
 ('Bill Robinson', '1938–2011<br>New Zealand', 'The rubber bearing with a lead core (1970s)', 'It now protects buildings all over the world.'),
 ('Mete Sözen', '1930–2018<br>Türkiye, United States', 'Why concrete buildings collapse', 'Travelled to disaster areas for decades in order to learn from ruins.')]
REFS = {
 'bilham2010': ref('Bilham, R.', 2010, 'Lessons from the Haiti earthquake', '<em>Nature</em>, 463: 878–879.')}
glossary = [
 G('Natural period', 'The time a building or pendulum needs for one swing to and fro by itself.'),
 G('Soft storey', 'A floor, mostly the ground floor, that is much softer than those above and so takes all the movement.'),
 G('Base isolation', 'Separating a building from the ground by soft bearings so that it hardly feels the shaking.')]
