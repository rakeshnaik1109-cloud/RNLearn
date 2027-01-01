title = 'Coffee Cups and Doughnuts'
summary = 'Some things cannot be changed a little: the number of holes, the number of turns round a post, a whirl in the hair. Whole numbers that survive bending, and why physicists love them.'
stand = 'You can bend a clay doughnut into a coffee cup without tearing it. You cannot turn it into a ball. Something is being counted here, and it comes only in whole numbers.'
tags = ['topology', 'geometry', 'mathematics', 'physics', 'topological physics']
glance = (
 'what topology counts, what a winding number is, why every hedgehog has a bald spot, and why a whole number is a very sturdy thing in physics.',
 'Nothing beyond school arithmetic.',
 'four interactive figures: a rope round a post, solids with holes, a combed ball and whirls in a field of arrows, plus six worked problems.')
sections = [
 ('What Remains When You Bend', '''
Geometry asks how long, how steep, how round. <strong>Topology</strong> asks what is left if all of that may change. Stretch, bend, squash: everything is allowed except <strong>cutting and gluing</strong>. Then a ball, a cube and a spoon are the same. So are a ring, a coffee cup and a needle with an eye: each has <strong>one hole</strong>.

The number of holes is a <strong>whole number</strong>. There is no body with 1.3 holes. So it cannot change slowly. Either it stays exactly as it is, or there is a tear.

That is why physicists became interested. Nature is dirty. Crystals have defects, wires have bumps, temperatures wander. Nearly every quantity we measure wobbles with them. But if a quantity counts something like <em>holes</em>, small disturbances cannot touch it <strong>at all</strong>.

This series tells how that became one of the great subjects of present-day physics: for electrons, for light, for magnets, and even for the weather over the equator.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From bridges to Nobel Prizes.', 'The points are in order but not to scale.')),
 ('Round the Post', '''
Tie a dog to a post. The dog runs about, and in the evening you ask: how many times does the lead go <strong>round</strong> the post? That is the <strong>winding number</strong>. Anticlockwise counts as plus, clockwise as minus.

The dog can run any way it likes. As long as it does not run <em>through</em> the post, the number for a closed path stays the same, whatever the shape of the loop. If you want to change it, the lead has to pass over the post.

You need not see the whole path for this. It is enough to add up the small <strong>changes of angle</strong> as seen from the post. In the end the sum is always a multiple of 360°. So something global comes from many little local steps. We shall meet this pattern again and again.

Keep the post in mind. In later parts it becomes a point where a <strong>gap closes</strong>, and the lead the path of an electron through its possible states.''', ('wind', 'How often round the post?', 'Move the post and change the loop.')),
 ('Counting Holes', '''
Take a solid with flat faces. Count corners, minus edges, plus faces. For a cube: 8 − 12 + 6 = <strong>2</strong>. For a pyramid: 5 − 8 + 5 = 2. Leonhard Euler noticed in the 1750s that it is always 2. [[euler1758]] Well, nearly always: for a picture frame it is <strong>0</strong>. With two holes it is −2. Each hole takes away two.

So by pure counting at the surface one learns how many holes there are. Carl Friedrich Gauss and Pierre Ossian Bonnet found the smooth counterpart. Measure at each point how strongly the surface is <strong>curved</strong>, and add it all up. On a ball you get 4π, on any doughnut exactly <strong>zero</strong>: the outside is curved like a ball, the inside like a saddle, and the two cancel. If you dent the doughnut, the curvature changes everywhere. The sum does not.

This theorem is the <strong>blueprint</strong> for much of what follows. Something varies from place to place. But the total is a whole number.''', ('holes', 'Corners, edges, faces.', 'Choose the number of holes and how finely the surface is divided.')),
 ('The Hedgehog', '''
Try to comb a hedgehog flat all over. You cannot. Somewhere there is a <strong>parting, a whirl or a tuft</strong>. Henri Poincaré and L. E. J. Brouwer proved that on a ball there must be one. On a doughnut it is easy: comb everything round in a circle.

It follows that at any moment there is a place on Earth where the wind does not blow sideways. And it follows that an antenna cannot radiate equally in all directions with one and the same polarisation.

What is more, the whirls can be counted. Walk once round one and see how often the hair turns. A simple whirl counts +1, a saddle −1. On a ball the sum is always <strong>2</strong>, just Euler’s number. You can push the whirls about, merge them or split them. The sum is fixed by the <strong>shape</strong>, not by the comb.''', ('comb', 'A combed ball.', 'Turn the ball and choose the hairstyle.')),
 ('Whirls Come in Pairs', '''
Now no ball but a flat field of arrows, such as the spins in a thin magnet. Each arrow prefers to point like its neighbours. In the middle of a <strong>vortex</strong> this does not work: there the arrows point in all directions.

You cannot remove a single vortex by turning the arrows a little. Far away from it the field still turns once round. It is like a knot in a rope without ends. But a vortex (+1) and an <strong>antivortex</strong> (−1) can come together and vanish without trace.

In 1973 John Michael Kosterlitz and David Thouless recognised that a thin layer can <strong>melt</strong> in this way: below a certain temperature the whirls are bound in pairs, above it they drift freely. [[kosterlitz1973]] This was a phase transition of a completely new kind. In 2016 they and Duncan Haldane received the Nobel Prize for discoveries of this sort.''', ('pairs', 'Vortex and antivortex.', 'Move the whirls and walk round them on a circle.')),
 ('Why Whole Numbers Are Sturdy', '''
Let us put the recipe together. We need something that goes <strong>round</strong>: a loop, a surface, a cycle. We need a quantity that can be followed along it. And there must be something <strong>forbidden</strong>, a point through which the loop must not pass. Then there is a whole number, and it is protected.

What does nature offer as a loop? The surprising answer: waves in a crystal. Their possible wavelengths form a closed circle by themselves, in two dimensions even a doughnut. And what turns along it? The <strong>inner state</strong> of the wave.

To follow that, we first need to know how something can come back from a round trip <em>turned</em>, although nobody has turned it. On to <a href="the-turn-that-stays.html">Part 2</a>.''', None)]
problems = [
 ('Letters', 'How many holes do the letters A, B, C, D and O have in simple print?', 'A 1, B 2, C 0, D 1, O 1. For topology A, D and O are not quite the same as figures on a line, but as thick bodies they are.'),
 ('The football', 'A football has 12 pentagons and 20 hexagons. How many edges and corners?', 'Edges (12 × 5 + 20 × 6)/2 = 90, corners 180/3 = 60. 60 − 90 + 32 = 2.'),
 ('Frame', 'A square picture frame made of four blocks has 16 corners, 32 edges and 16 faces. What is the sum?', '16 − 32 + 16 = 0: one hole.'),
 ('The lead', 'A closed path turns by +270°, −90° and +180° as seen from the post. What is the winding number?', '360°, so 1.'),
 ('Two whirls', 'A circle encloses two vortices (+1 each) and one antivortex (−1). How often do the arrows turn on it?', 'Once: 1 + 1 − 1 = 1.'),
 ('Hairy pretzel', 'What do the whirls on the surface of a body with three holes add up to?', '2 − 2 × 3 = −4.')]
openq = [('When are two knots the same?', 'There are methods, but for large knots no fast one is known.'), ('What shape does the universe have?', 'It could be closed in itself like a doughnut. Measurements have found no sign of this so far.'), ('Which shapes are possible in higher dimensions?', 'In four dimensions, of all things, central questions are still open.')]
tryit = [('Möbius strip.', 'Glue a strip of paper into a ring with half a twist. How many sides has it? Then cut it lengthwise.'), ('The cup trick.', 'Hold a full cup on your flat hand and turn it once under your arm. After one turn your arm is twisted, after <em>two</em> it is straight again.'), ('Count corners.', 'Check corners − edges + faces for a house with a roof, a prism and a frame.'), ('Look for the whirl.', 'Where on your head do the hairs meet? Some people have two whirls. What must there be between them?')]
myths = [('Topology is the study of maps and landscapes.', 'That is topography. Topology does not care about lengths and heights.'), ('A hole in the ground is a hole.', 'Not for topology: it is only a dent.'), ('Topological means indestructible.', 'If the disturbance is large enough to close the gap, the number changes.'), ('Topology is useless mathematics.', 'Standards for electrical resistance rest on it.')]
keys = ['Topology counts what stretching and bending cannot change.', 'Such numbers are whole, so they cannot change a little.', 'Local quantities can add up to a global whole number.', 'On a ball the whirls always add up to 2.', 'Vortices can only vanish in pairs.']
quiz_intro = 'Ten quick questions on holes and whirls.'
people = [
 ('Leonhard Euler', '1707–1783<br>Switzerland', 'Corners − edges + faces (1750s)', 'Also solved the puzzle of the seven bridges of Königsberg.'),
 ('Henri Poincaré', '1854–1912<br>France', 'Founded topology (1895)', 'Called it <em>analysis situs</em>, the analysis of position.'),
 ('John Michael Kosterlitz', 'United Kingdom', 'Phase transitions by whirls (1973)', 'Passionate mountaineer. Nobel Prize 2016.'),
 ('David Thouless', '1934–2019<br>United Kingdom', 'Whirls (1973) and quantum Hall numbers (1982)', 'Nobel Prize 2016, half of it alone.')]
REFS = {
 'euler1758': ref('Euler, L.', 1758, 'Elementa doctrinae solidorum', '<em>Novi Commentarii Academiae Scientiarum Petropolitanae</em>, 4: 109–140.'),
 'kosterlitz1973': ref('Kosterlitz, J. M. &amp; Thouless, D. J.', 1973, 'Ordering, metastability and phase transitions in two-dimensional systems', '<em>Journal of Physics C: Solid State Physics</em>, 6: 1181–1203.')}
glossary = [
 G('Winding number', 'How many times a closed curve goes round a point, counted with sign.', 'winding numbers'),
 G('Euler characteristic', 'Corners minus edges plus faces of a surface. It is 2 for a ball and falls by 2 with each hole.'),
 G('Antivortex', 'A whirl with the opposite sense of rotation to a vortex, so that the two can cancel each other.', 'antivortices')]
