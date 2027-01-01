title = 'What Holds a House Up'
summary = 'Your house weighs as much as thirty elephants and doesn’t sink into the ground. Every force in it is on its way down. Whoever can follow that way understands almost every building.'
stand = 'Look up. Above you there are probably several tonnes of ceiling. You are not afraid of it. Why not? Because at some time somebody followed every kilogram on its way to the ground.'
tags = ['engineering', 'physics', 'architecture', 'forces', 'statics']
glance = (
 'that every structure is a path for forces, why there are only two kinds of force in it, when a tower tips over, and why stone likes to be pushed but not pulled.',
 'nothing except curiosity.',
 'four interactive figures: a lamp on two ropes, a house whose columns you can remove, a leaning tower and a test of materials, plus six worked problems.')
sections = [
 ('The Invisible Traffic', '''
A house stands still. That is exactly what is remarkable about it. The Earth <strong>pulls</strong> at every brick, day and night. If nothing happened, everything would fall. So every brick must be pushed up by something just as strongly: by the brick below. And that one by the next.

Structural engineers therefore see something different in a house from us. They see <strong>traffic</strong>. The snow presses on the roof, the roof on the walls, the walls on the foundations, the foundations on the ground. Every load needs an unbroken <strong>path</strong> to the earth, and every piece of that path must be strong enough.

That is the entire art. All the rest, arches and domes, suspension bridges and skyscrapers, are ideas for how the path can go across a valley, round a hall or up into the clouds.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From the stone circle to the computer.', 'The points are in order but not to scale.')),
 ('In Balance', '''
Something stands still if all forces on it <strong>cancel out</strong>. That sounds simple and has surprising consequences.

Hang a lamp of 10 kg in the middle of a rope between two walls. If the ropes hang steeply, each carries half. Now pull the rope <strong>tighter</strong>, so that it hardly sags. Each rope now pulls mainly <strong>sideways</strong>, and only the small upward part holds the lamp. So the pull must grow: at 5 degrees to nearly six times the weight. Entirely straight would take an infinite force. That is why washing lines always sag.

Remember this: <strong>the flatter, the greater the force</strong>. You will meet it again with arches, suspension bridges and roofs.''', ('lamp', 'A lamp on two ropes.', 'Make the rope flatter.')),
 ('The Way to the Ground', '''
In the figure is a house made of columns and floors. Each floor weighs something, and the lower a column is, the <strong>more</strong> it has to carry. That is why in old skyscrapers the walls on the ground floor are almost two metres thick.

Now take away a column. The load above it doesn’t disappear. It looks for a <strong>detour</strong> through the beams to the neighbours. If they have something in reserve, all goes well. If not, they give way too, and their load moves on. In 1968 in London a small gas explosion on the 18th floor of <strong>Ronan Point</strong> pushed out one wall, and a whole corner of the building fell, from the top to the ground.

Since then building rules have demanded that a house must survive the loss of a column. This is called <strong>redundancy</strong>: always have a second way.''', ('path', 'Take away a column.', 'Tap on the columns.')),
 ('When Does a Tower Tip?', '''
Gravity pulls at every stone, but one may pretend that the entire weight pulls at a single point: the <strong>centre of gravity</strong>. As long as it is above the base, the tower stands. If it moves beyond the edge, the tower falls.

The tower of <strong>Pisa</strong> leaned 5.5 degrees in 1990, and every year a little more. By this rule alone it would have had room up to about 15 degrees. But the ground is soft, and the masonry on the lower side was near its limit. So engineers took a little earth away with thin drills from under the <strong>higher</strong> side. By 2001 it had come back by 44 centimetres, as far as it had been 200 years earlier. They left the rest on purpose: who would travel to a straight tower?''', ('tip', 'How far can it lean?', 'Watch the plumb line.')),
 ('Push and Pull', '''
In every structure there are in the end only two kinds of force: <strong>compression</strong> (pushing together) and <strong>tension</strong> (pulling apart). Materials have a very different liking for them.

A <strong>rope</strong> can only pull. <strong>Stone</strong> can take an enormous push, but pulls apart at a tenth of it or less, because tiny cracks open up. Steel can do both equally well. Wood also can do both, along the grain.

This explains the history of architecture. Whoever had only stone had to build so that <strong>everything is pushed</strong>: thick walls, close columns, later arches. Greek temples have so many columns because a stone beam tears at its lower side if it gets longer than some metres. Only with iron and steel did the slender forms of our time become possible.''', ('push', 'Which material for what?', 'Load a column and a rod.')),
 ('Seeing with Other Eyes', '''
Next time you are standing in a railway station, a church or under a bridge, ask three questions. <strong>What presses here?</strong> Which way does it go to the ground? And which parts are being pushed, which pulled? Thick and short usually means pushed. Thin and long usually means pulled.

In the 1st century BC the Roman builder <strong>Vitruvius</strong> demanded three things from a building: strength, usefulness and beauty. [[vitruvius]] The strength came first. How one calculates it was not discovered until 1,700 years later. [[gordon1978]]

For this one has to know what goes on <strong>inside</strong> the material. Why does a steel bar stretch and snap back, while glass shatters without warning? On to <a href="how-materials-give-way.html">Part 2</a>.''', None)]
problems = [
 ('Lamp', 'A lamp of 10 kg hangs on two ropes, each at 30° to the horizontal. What force is in each rope?', 'T = W/(2 sin 30°) = W: about 98 N, as much as the whole lamp weighs.'),
 ('Flatter', 'And at 3°?', '98/(2 × 0.0523) = 937 N, almost ten times as much.'),
 ('Ground', 'A house of 150 tonnes stands on strips with 30 m² of area. What pressure is on the soil?', '150,000 × 9.81/30 = 49 kPa: about 5 tonnes per square metre, little for good soil.'),
 ('Tipping', 'A cupboard is 2 m high and 0.4 m deep, evenly filled. At what angle does it tip?', 'tan α = 0.4/2, so α = 11°. That is why one screws it to the wall.'),
 ('Columns', 'Ten floors weigh 400 kN each and stand on 8 equal columns. What does a column on the ground floor carry?', '10 × 400/8 = 500 kN: about 50 tonnes.'),
 ('Seesaw', 'A child of 20 kg sits 2 m from the pivot. Where must an adult of 80 kg sit?', '20 × 2/80 = 0.5 m from it.')]
openq = [('How much reserve is enough?', 'Every second way costs material. How unlikely must an accident be for one to accept it? That isn’t only physics.'), ('How long do our houses stand?', 'Most are planned for 50 years. Roman ones have been standing for 1,900. What do we want to leave behind?'), ('What is going on in old walls?', 'In historical buildings nobody knows exactly how the forces run. There is often more than one possible answer.')]
tryit = [('Washing line.', 'Tie a string between two chairs and hang a bag in the middle. Now try to pull it straight.'), ('Milk carton.', 'Tilt a full carton until it tips over, then one that is a third full. Which one may lean further?'), ('Human column.', 'Stand with your back and heels to a wall and try to pick up something from the floor. Your centre of gravity won’t let you.'), ('Detective.', 'Follow the path of the load of your bed to the ground. Through which walls does it go?')]
myths = [('A house stands because it is firmly stuck together.', 'It stands because the forces are in balance. Many stone buildings hold without any mortar.'), ('A tight rope carries more.', 'The tighter it is, the greater the force in it for the same load.'), ('The tower of Pisa stands by chance.', 'Its builders paused several times for decades, and the soil had time to firm up.'), ('Heavy means stable.', 'Weight helps against wind, but in an earthquake it is a burden.')]
keys = ['Every load needs an unbroken path to the ground.', 'Things stand still when all forces and all turning effects cancel out.', 'The flatter a rope, the greater the force in it.', 'A body tips when its centre of gravity passes the edge of its base.', 'There are only push and pull, and stone likes only the push.']
quiz_intro = 'Ten quick questions on forces in buildings.'
people = [
 ('Imhotep', 'c. 27th century BC<br>Egypt', 'The step pyramid of Saqqara', 'The first builder whose name we know.'),
 ('Vitruvius', '1st century BC<br>Rome', 'Ten books on architecture', 'The only work of its kind to survive from antiquity.'),
 ('Simon Stevin', '1548–1620<br>Flanders', 'Adding forces as arrows (1586)', 'Was so proud of a proof that it was put on the cover.'),
 ('Jacques Heyman', '1925–2024<br>United Kingdom', 'Why cathedrals stand', 'Advised on the repair of Ely Cathedral and many others.')]
REFS = {
 'vitruvius': ref('Vitruvius', '1st century BC', '<em>De architectura</em>, Book I, Chapter 3', 'English: I. D. Rowland and T. N. Howe (1999), Cambridge University Press.'),
 'gordon1978': ref('Gordon, J. E.', 1978, '<em>Structures: Or Why Things Don’t Fall Down</em>', 'Penguin Books.')}
glossary = [
 G('Load path', 'The route by which a load reaches the ground through the parts of a building.', 'load paths'),
 G('Centre of gravity', 'The point at which one may imagine the whole weight of a body to act.'),
 G('Redundancy (engineering)', 'A reserve that takes over when a part fails, such as a second route for a load.'),
 G('Tension and compression', 'The two basic kinds of force in a structure: being pulled apart and being pushed together.')]
