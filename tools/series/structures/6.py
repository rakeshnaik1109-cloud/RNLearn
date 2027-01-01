title = 'Hanging by a Thread'
summary = 'A cable as thick as a door is high, spun from wires like pencils: it carries two kilometres of motorway. And then a wind that is no stronger than a brisk storm tears a bridge to pieces.'
stand = 'Every June in the Andes people plait a bridge out of grass. It hangs 28 metres across a gorge, and nobody uses a single nail. The longest bridges in the world work exactly the same way.'
tags = ['bridges', 'engineering', 'physics', 'cables', 'resonance']
glance = (
 'why cables span farther than anything else, how deep they must sag, where the limit lies, and how the wind can make a bridge dance.',
 'Parts 1, 2 and 5.',
 'four interactive figures: a suspension bridge to adjust, the limit of the material, slanting cables and a bridge in the wind, plus six worked problems.')
sections = [
 ('The Grass Bridge', '''
The Inca had no wheels, no iron and no arches, but they had <strong>rope</strong>. More than a hundred hanging bridges crossed the gorges of their empire. One of them, <strong>Q’eswachaka</strong> in Peru, is still renewed every year: a whole village twists grass into cords, cords into ropes, ropes into cables as thick as a thigh.

Why are cables so good? Because they are only <strong>pulled</strong>. A pulled thing can’t buckle. It may be as thin as you like, and every fibre works equally hard. And steel drawn into <strong>wire</strong> is four to five times as strong as an ordinary girder.

So all the longest bridges hang. A cable runs over two towers and is anchored at both ends in rock or in a mountain of concrete. The road hangs on it with thin ropes. It is the arch of Part 4, turned over again.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From grass to two kilometres.', 'The points are in order but not to scale.')),
 ('How Deep Must It Sag?', '''
You remember the lamp from Part 1: the <strong>flatter</strong> the rope, the greater the force. It is the same here. If the cable sags deeply, the pull is small, but the towers must be <strong>high</strong>. If it is flat, the towers are low, but the cable gets thick and heavy.

In practice builders choose a sag of about one <strong>tenth</strong> of the span. Each of the two main cables of the <strong>Golden Gate Bridge</strong> is 92 cm thick and consists of 27,572 wires, each about as thick as a pencil.

The cables weren’t lifted into place: nobody could lift that. They were <strong>spun</strong> up there, wire by wire, with a wheel that ran to and fro over the bay. John <strong>Roebling</strong> had developed this method, and his daughter-in-law Emily led the building of the Brooklyn Bridge to its end. [[petroski1995]]''', ('sag', 'Sag against height.', 'Design a suspension bridge.')),
 ('The End of the Rope', '''
Why aren’t there bridges of ten kilometres? The cable has to carry not only the road but also <strong>itself</strong>. Twice the span needs a cable twice as thick just for the road, and the longer it is, the larger the share that it uses up for itself. At some point everything goes on that, and nothing is left.

For today’s steel wire this limit lies at about eight to ten kilometres, and it gets uneconomic well before that. The record has been held since 2022 by the <strong>1915 Çanakkale Bridge</strong> in Türkiye: 2,023 metres between the towers, because the republic was to turn a hundred in 2023.

With <strong>carbon fibre</strong>, which is five times as light and stronger still, several times as much would be possible in theory. But it is expensive, and hard to grip at the ends.''', ('limit', 'How much carries only itself?', 'Extend the span.')),
 ('Straight to the Tower', '''
For spans of 200 to 1,000 metres another form has prevailed: the <strong>cable-stayed bridge</strong>. Here straight cables run from the tower directly to the road. No great anchors are needed, because the cables on the left and right hold each other in balance.

The price: each slanting cable pulls the road not only up but also <strong>towards the tower</strong>. So the road is squeezed, most strongly at the tower. And the flat outer cables have to pull much harder than the steep inner ones.

One can build it outwards from the tower, piece by piece, to both sides, like a balance. In this way the <strong>Millau</strong> viaduct in France came about, whose tallest pier and mast together are 343 metres high, higher than the Eiffel Tower.''', ('stay', 'The pull in the slanting cables.', 'Change the height of the tower.')),
 ('The Bridge That Danced', '''
On 7 November 1940 the <strong>Tacoma Narrows Bridge</strong> in the state of Washington began to twist, in a wind of 68 km/h. That was no hurricane. After an hour it tore apart. A film shows it. The only victim was a dog, Tubby.

Textbooks like to explain it with resonance: the wind pushing in step with the bridge. But it was something more cunning. [[billah1991]] When the road twisted, the wind caught it <strong>in such a way</strong> that it twisted more. The movement supplied itself with energy. This is called <strong>flutter</strong>, and aircraft builders had feared it for some time.

The road had been too <strong>slender</strong>: 2.4 metres high, 12 wide and 853 long, with closed sides like a wall. Since then every large bridge has gone into a <strong>wind tunnel</strong> as a model. Today they have either open trusses that the wind blows through, or flat boxes shaped like a wing.''', ('wind', 'Let the wind blow.', 'Choose the cross-section.')),
 ('When People Walk in Step', '''
In June 2000 the <strong>Millennium Bridge</strong> was opened in London. At once it began to sway sideways. People walked with their legs apart in order not to fall, and in doing so unintentionally fell into <strong>step</strong> with the bridge, which made it worse. After two days it was closed, and it got 91 dampers.

So light structures have a new enemy: no longer weight but <strong>movement</strong>. The lighter, the more easily they can be rocked. And soldiers really do break step on bridges: in 1850 in Angers more than 200 died when a suspension bridge gave way under a marching battalion.

Nowhere is swaying a greater subject than where it is highest. On to <a href="reaching-for-the-sky.html">Part 7</a>.''', None)]
problems = [
 ('Pull', 'Span 1,000 m, sag 100 m, load 20 t per metre. What is the horizontal pull?', 'H = 20 × 1,000²/(8 × 100) = 25,000 t.'),
 ('At the tower', 'How large is the force in the cable at the tower?', 'It also carries half the weight, 10,000 t: √(25,000² + 10,000²) = 26,900 t.'),
 ('Wires', 'A wire of 5 mm carries 1.6 t safely. How many does one need?', '26,900/1.6 = 16,800.'),
 ('Limit', 'Sag 1/10, wire 800 N/mm² (with reserve), 7,850 kg/m³. At what span does a cable carry only itself?', 'L = 8 × 0.1 × 8 × 10⁸/(7,850 × 9.81) = 8,300 m.'),
 ('Slant', 'A stay cable at 30° carries 100 t of road. What is its pull, and how strongly does it squeeze the road?', '100/sin 30° = 200 t, and 200 × cos 30° = 173 t.'),
 ('Warm', 'The Golden Gate’s steel gets 30 °C warmer. By how much does a cable of 2,300 m lengthen?', '2,300 × 30 × 12 × 10⁻⁶ = 0.83 m. The road in the middle sinks by metres in the course of the year.')]
openq = [('Will there be a bridge over the Strait of Messina?', 'It would have 3,300 metres, half as much again as the record, in an earthquake zone. It has been planned for over fifty years.'), ('How do cables rust from inside?', 'From outside one sees nothing. In some bridges dry air is now blown through the cables, and microphones listen for snapping wires.'), ('Can bridges float?', 'Norway is studying tubes that float 30 metres under the surface of deep fjords, held by cables.')]
tryit = [('String bridge.', 'Stretch a string over two chair backs and anchor it under heavy books. Hang a cardboard road on it. What happens if the books are missing?'), ('Flutter.', 'Hold a strip of paper in front of your mouth and blow over it. It begins to dance although you blow evenly.'), ('Your step.', 'On the next footbridge, walk in different rhythms. Is there one that it likes?'), ('Watch the film.', 'Look for the film of the Tacoma Narrows Bridge. Which line on the road stays still?')]
myths = [('The Tacoma bridge collapsed in a hurricane.', 'It was a strong but ordinary wind. The shape was the problem.'), ('Suspension bridges are too soft to be safe.', 'They move by metres, and that is planned.'), ('The cables of large bridges are one thick wire.', 'They consist of tens of thousands of thin ones. If one tears, the others don’t notice.'), ('With strong enough cables one can build any length.', 'In the end every cable carries only itself.')]
keys = ['Cables can only be pulled and use every fibre equally.', 'A sag of about a tenth of the span is a good compromise.', 'The longer the span, the more the cable carries only itself.', 'In cable-stayed bridges the road is squeezed towards the tower.', 'Slender bridges can be set fluttering by an even wind.']
quiz_intro = 'Ten quick questions on hanging bridges.'
people = [
 ('John A. Roebling', '1806–1869<br>Germany, United States', 'Cables spun from wire', 'Died of an accident while surveying for the Brooklyn Bridge.'),
 ('Thomas Telford', '1757–1834<br>United Kingdom', 'The Menai Bridge (1826)', 'Was also a poet, and built more than a thousand miles of road.'),
 ('Othmar Ammann', '1879–1965<br>Switzerland, United States', 'George Washington Bridge (1931)', 'It had almost twice the span of any earlier bridge.'),
 ('Theodore von Kármán', '1881–1963<br>Hungary, United States', 'Wind and bridges', 'Tested a small model of the Tacoma bridge with a fan at home.')]
REFS = {
 'petroski1995': ref('Petroski, H.', 1995, '<em>Engineers of Dreams: Great Bridge Builders and the Spanning of America</em>', 'Alfred A. Knopf.'),
 'billah1991': ref('Billah, K. Y. and Scanlan, R. H.', 1991, 'Resonance, Tacoma Narrows bridge failure, and undergraduate physics textbooks', '<em>American Journal of Physics</em>, 59: 118–124.')}
glossary = [
 G('Suspension bridge', 'A bridge whose road hangs on cables that run over towers and are anchored at the ends.', 'suspension bridges'),
 G('Cable-stayed bridge', 'A bridge whose road is held by straight cables running directly to the towers.'),
 G('Flutter', 'A movement that grows by itself in a steady wind, because it constantly takes energy from it.')]
