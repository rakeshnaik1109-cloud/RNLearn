title = 'More with Less'
summary = 'An eggshell, a bone, a sheet of folded paper: nature and good engineers put nothing where it isn’t needed. Why that suddenly matters for the climate, and how a computer grows a bridge.'
stand = 'Every year humanity pours enough concrete to build a wall 17 metres high and 17 metres wide round the equator. It is the most used material after water. A large part of it carries nothing but itself.'
tags = ['engineering', 'climate', 'design', 'architecture', 'optimisation']
glance = (
 'how folds and curves make thin things strong, how a computer finds the lightest form, what the building materials mean for the climate, and when it pays to keep an old house.',
 'Parts 2 to 5.',
 'four interactive figures: a sheet of paper to fold, a structure that grows by itself, the footprint of floors, and a decision between pulling down and renovating, plus six worked problems.')
sections = [
 ('Form instead of Mass', '''
Lay a sheet of paper over two cups: it can’t even carry itself. Fold it into a zigzag, and it carries a cup. You have added <strong>nothing</strong>. You have only given the material height, and height counts with the cube (Part 3).

This trick is all around you: corrugated iron, cardboard boxes, the rims of plates, car bodies. A dent in the roof of a car pops out again because the sheet is <strong>curved</strong>. Curved surfaces can hardly be bent without stretching, and stretching needs much more force.

In the 1950s Félix <strong>Candela</strong> in Mexico built roofs of concrete only 4 centimetres thick over 30 metres of space. In Uruguay Eladio <strong>Dieste</strong> did it with bricks. They didn’t do it in order to be beautiful. They did it because material was expensive and work was cheap. Later it was the other way round, and the clumsy slab won.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From bone to algorithm.', 'The points are in order but not to scale.')),
 ('Fold It!', '''
In the figure you fold a sheet of 80-gram paper. It is a tenth of a millimetre thick. With folds only one centimetre high it becomes some <strong>thousands of times</strong> as stiff.

But here too there is no free lunch. If the folds get too high, the thin surfaces <strong>crumple</strong> before the whole thing breaks. That is buckling again, this time in a small area. Corrugated cardboard has an answer to that: it glues a flat sheet on both sides, so that the waves can’t spread apart. This makes a <strong>sandwich</strong>, like the I-beam with a web of waves.

Aircraft wings, doors, skis and wind turbine blades are built in this way: two thin strong skins and between them something light, foam or honeycomb. The honeycomb in an aircraft floor consists of more than 95% <strong>air</strong>.''', ('fold', 'A sheet of paper between two cups.', 'Fold it higher.')),
 ('Let It Grow', '''
In the 1860s the anatomist Hermann von <strong>Meyer</strong> showed an engineer, Karl Culmann, a sawn-through thigh bone. Culmann was amazed: the fine struts inside ran exactly as the lines of force in a crane. Bone <strong>grows</strong> where it is loaded, and disappears where it is idle. Astronauts lose more than one per cent of it a month.

Since 1988 computers have been able to do the same. [[bendsoe1988]] One gives them a block, the supports, the load and says: use only 40% of it. Then the program repeats two steps: calculate where the material <strong>works</strong>, and move it there from where it is lazy. After some dozens of rounds there stands a form that looks like a tree or a bone.

Aircraft parts, car wheels and bridges are designed like this today. You will see that the computer invents <strong>triangles</strong> by itself, and arches too.''', ('grow', 'The structure that designs itself.', 'Press the button several times.')),
 ('What a Floor Weighs in the Sky', '''
Making cement releases about <strong>8%</strong> of all the carbon dioxide that people produce, because limestone is burnt, which gives off CO₂ itself. Steel adds about the same again, of which roughly half goes into building.

In a new, well-insulated house more CO₂ is now in the <strong>walls and floors</strong> than in decades of heating. And most is in the floors, because a flat slab is the worst form there is: it is bent everywhere.

So the old tricks are worth it again. Floors with thin <strong>vaults</strong> need only a third of the concrete. <strong>Wood</strong> stores carbon as long as it is not burnt or left to rot, if the forest grows again. And the best beam is the one that already <strong>exists</strong>: used steel girders can be unscrewed and built in again.''', ('carbon', 'The footprint of a floor.', 'Choose a span and a way of building.')),
 ('The Greenest House Is Already There', '''
An old house needs a lot of heating. Pull it down and build a better one? That sounds sensible. But the new one begins with a <strong>debt</strong>: everything that was released in making it. It has to save for decades before it has worked that off. And we don’t have decades.

Often a third way is the best: keep the <strong>skeleton</strong>, which contains most of the material, and renew shell and heating. The French architects Anne <strong>Lacaton</strong> and Jean-Philippe <strong>Vassal</strong> follow the rule: never demolish, always add, change and use again. In 2021 they received the Pritzker Prize for it.

And whoever builds anew can think ahead: <strong>screws</strong> instead of glue, a list of what is inside, rooms that can become a school or a flat. Then a house is no rubbish of the future but a store.''', ('keep', 'Pull down or renovate?', 'Watch the debt.')),
 ('The Invisible Art', '''
At the beginning of this series you looked at the ceiling and were not afraid. Now you know a little about why. There is a path to the ground. There are triangles, arches and cables, steel where it pulls, reserves for what nobody knows, and people who crawled under bridges with a lamp to look for cracks.

It is an art that one notices only when it <strong>fails</strong>. Perhaps from now on you will also notice it when it succeeds. Look up in the next station. [[billington1983]]

Would you like to go on? Where the energy for the house comes from is told by <a href="../series/energy-series.html">Energy: How We Power the World</a>. What threatens us from the earth, the water and the air is in <a href="../series/hazards-and-risk-series.html">Hazards and Risk</a>. And how swinging becomes music, in <a href="../series/sound-and-music-series.html">Sound and Music</a>.''', None)]
problems = [
 ('Fold', 'Paper is 0.1 mm thick. The folds are 10 mm high. By roughly how many times is it stiffer?', '(10/0.1)² = 10,000, times a shape factor near 1.'),
 ('Slab', 'A slab is 25 cm thick, concrete weighs 2,400 kg/m³ and causes 0.13 kg CO₂ per kg. How much per square metre?', '600 kg × 0.13 = 78 kg, plus the steel.'),
 ('Vault', 'How much is saved if a vaulted floor needs only a third of the concrete?', 'About 52 kg per square metre, as much as driving 300 km by car.'),
 ('Wood', 'One cubic metre of spruce (450 kg, half of it carbon) stores how much CO₂?', '225 kg C × 44/12 = 825 kg.'),
 ('Debt', 'A new house causes 50 t of CO₂ and saves 1.5 t a year compared with the old one. When is it level?', 'After 33 years.'),
 ('Sandwich', 'One doubles the distance between the two skins. What happens to the stiffness?', 'It becomes four times as great, with hardly any more weight.')]
openq = [('Can we build without cement?', 'Burnt clay, slag and electric methods can replace part of it. For the rest one may have to catch the CO₂ at the chimney.'), ('Who designs: the human or the machine?', 'The computer finds the lightest form for one load. But what if the wind comes from somewhere else, or one wants to drill a hole in the wall?'), ('How much room does a person need?', 'In many rich countries living space per person has doubled in sixty years. The best-built house is no use if it stands half empty.')]
tryit = [('Paper record.', 'Who can build a bridge from one sheet of paper over 20 cm that carries the most coins?'), ('Egg in the hand.', 'Put an egg in your palm and squeeze evenly with all fingers (without a ring). Why doesn’t it break?'), ('Cardboard.', 'Peel the top layer off corrugated cardboard and bend it. What is missing?'), ('House detective.', 'Find out how old your house is, what it is made of and what has been rebuilt already.')]
myths = [('Massive means safe.', 'Mass must be carried. In the right form less is often stronger.'), ('Concrete is bad and wood is good.', 'It depends on how much one uses, where it comes from and how long it stands.'), ('New energy-saving houses are always better for the climate.', 'They begin with a debt that takes decades to work off.'), ('Beautiful structures are expensive.', 'Many of the most beautiful were chosen because they were the cheapest.')]
keys = ['Folds and curves make thin materials stiff.', 'Bones grow where they are loaded, and computers imitate it.', 'Cement causes about 8% of CO₂ emissions.', 'Flat slabs waste material, vaults and ribs save it.', 'Keeping a building is often better than replacing it.']
quiz_intro = 'Ten quick questions, the last ones in this series.'
people = [
 ('Félix Candela', '1910–1997<br>Spain, Mexico', 'Roofs as thin as shells (1950s)', 'Was at the same time designer, engineer and builder.'),
 ('Eladio Dieste', '1917–2000<br>Uruguay', 'Waves of brick', 'Said that form must resist, not mass.'),
 ('Frei Otto', '1925–2015<br>Germany', 'Tents and soap films', 'The roof of the Munich Olympic stadium was found with soap bubbles.'),
 ('Shigeru Ban', 'Japan', 'Houses of cardboard tubes', 'After earthquakes builds shelters and even a cathedral of paper.')]
REFS = {
 'bendsoe1988': ref('Bendsøe, M. P. and Kikuchi, N.', 1988, 'Generating optimal topologies in structural design using a homogenization method', '<em>Computer Methods in Applied Mechanics and Engineering</em>, 71: 197–224.'),
 'billington1983': ref('Billington, D. P.', 1983, '<em>The Tower and the Bridge: The New Art of Structural Engineering</em>', 'Basic Books.')}
glossary = [
 G('Shell structure', 'A thin curved surface that carries loads mainly by pushing and pulling within the surface.', 'shell structures'),
 G('Sandwich panel', 'Two thin strong skins with a light core between them.'),
 G('Embodied carbon', 'The greenhouse gases released in making, transporting and assembling the materials of a building.')]
