title = 'Triangles Build Bridges'
summary = 'Push a square and it folds. Push a triangle and nothing happens. Out of this one fact come railway bridges, cranes and roofs, and here you can build a bridge and load it until it fails.'
stand = 'In the 19th century railway bridges had to be built fast, by people who had hardly any time and plenty of wood. What came out was one of the best ideas in engineering: a beam that consists mostly of air.'
tags = ['engineering', 'bridges', 'physics', 'trusses', 'design']
glance = (
 'why the triangle is the only rigid shape made of hinged bars, how the forces run in a truss, how to design a bridge, and how high it should be.',
 'Parts 1 to 3.',
 'four interactive figures: shapes to push over, a truss with a lorry, a bridge to build and destroy, and the search for the best height, plus six worked problems.')
sections = [
 ('The Only Rigid Shape', '''
Take three strips of cardboard and join them at the ends with split pins: a <strong>triangle</strong>. Push and pull, it stays as it is. Now four strips: a square. It folds up in your hand.

The reason: three lengths determine a triangle <strong>completely</strong>. There is only one way to put them together. With four lengths there are countless. That is the whole of geometry that one needs for bridges.

If one puts triangle next to triangle, one gets a <strong>truss</strong>. It works like the I-beam of Part 3: a strip at the top that is pushed, a strip at the bottom that is pulled. But between them there is no sheet of steel, only <strong>air</strong> and a few slanting bars. And no bar is bent: each is either only pushed or only pulled. The trouble with beams is over.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From the sketchbook to the steel bridge.', 'The points are in order but not to scale.')),
 ('Push It!', '''
You can find the triangle everywhere once you look for it: in a bicycle frame, in a shelf with a diagonal at the back, in a garden gate, in a crane. Wherever there is a rectangle without a diagonal, something <strong>else</strong> has to keep it stiff: rigid corners, as in a window frame, or a board nailed on top.

Builders found this out the hard way again and again. A bookcase without a back sways and folds up sideways. A garage with a large door and no bracing does the same in an <strong>earthquake</strong> (Part 8).

Engineers have a simple rule of thumb for counting: for a flat frame with <strong>n</strong> joints one needs at least <strong>2n − 3</strong> bars. Fewer, and it moves. More, and it has a reserve in case one breaks.''', ('square', 'Rigid or wobbly?', 'Push at the corner.')),
 ('Who Pushes, Who Pulls?', '''
Let a lorry drive over the truss bridge. The <strong>lower</strong> strip is always pulled, the <strong>upper</strong> one always pushed, and most strongly in the middle, where the moment is greatest. In the diagonals it is the other way round: they work hardest near the <strong>ends</strong>.

Whether a diagonal is pushed or pulled depends on which way it leans. That matters, because a long thin bar can pull well but when pushed it <strong>buckles</strong> (Part 7). In 1844 Caleb and Thomas <strong>Pratt</strong> therefore arranged the diagonals so that the long ones are pulled, and the short upright ones pushed. That was ideal for iron. Before that, William <strong>Howe</strong> had done the opposite, which was good for wood.

In 1847 Squire <strong>Whipple</strong> wrote down how to calculate all this. [[whipple1847]] Until then people had simply tried it out.''', ('truss', 'A lorry on the bridge.', 'Watch the colours change.')),
 ('Build Your Own Bridge', '''
Now it is your turn. The road is there, but it consists of six pieces with hinges: without help it falls into the river at once. Tap two points to connect them with a bar. Then let the load grow <strong>until it fails</strong>.

Some advice: begin with triangles. Long bars that are pushed buckle early, so keep them <strong>short</strong>. You may also build <strong>below</strong> the road, if no ships pass there. And look at the bar that fails first: only there does more material help. Everywhere else it is mere weight.

A good bridge is not the one that carries most but the one that carries the most <strong>for its material</strong>. Somebody once put it like this: anyone can build a bridge that stands. An engineer builds one that <strong>just about</strong> stands, with a reserve that is known.''', ('build', 'Build it, load it, break it.', 'Tap two points to add or remove a bar.')),
 ('How High Should It Be?', '''
If you make a truss <strong>higher</strong>, the forces in the strips become smaller, for the lever arm grows. So can one save steel by building ever higher? Only at first. The diagonals get longer, and the pushed ones must be thicker so as not to buckle.

Somewhere in between is the <strong>best</strong> height. For ordinary bridges it is about one eighth to one tenth of the span. Look at railway bridges: the proportion is right almost everywhere. Nobody decreed it. It is what comes out if one tries to <strong>waste nothing</strong>.

This is how elegance arises in engineering. Not by putting something on, but by leaving something out.''', ('height', 'The best height.', 'Find the lowest point.')),
 ('A Warning from the St Lawrence', '''
On 29 August 1907 near <strong>Quebec</strong> the largest bridge in the world was under construction. Plates in the lower strip, which was pushed here, had been bending for weeks. An engineer travelled to New York to report it. The telegram to stop came too late: in 15 seconds 19,000 tonnes of steel fell into the river, and 75 workers died, many of them Kahnawake Mohawk.

The own weight had been calculated too <strong>low</strong>, and nobody had wanted to recalculate. The bars had been strong enough for pull, but they <strong>buckled</strong>. [[petroski1995]]

Trusses span up to about 550 metres. For more one has to do without pushed bars almost entirely. What remains? Cables. On to <a href="hanging-by-a-thread.html">Part 6</a>.''', None)]
problems = [
 ('Counting', 'A truss has 12 joints. How many bars does it need at least?', '2 × 12 − 3 = 21.'),
 ('Wobbly', 'A frame has 8 joints and 12 bars. Is it rigid?', 'No: it needs 13. One bar is missing.'),
 ('Strip', 'Span 60 m, height 8 m, load 30 kN per metre. What is the force in the lower strip in the middle?', 'M = 30 × 60²/8 = 13,500 kN m, divided by 8 m: 1,690 kN.'),
 ('Higher', 'And at a height of 10 m?', '1,350 kN: a fifth less.'),
 ('Diagonal', 'At the support 900 kN come down through a diagonal at 45°. What is the force in it?', '900/sin 45° = 1,273 kN.'),
 ('Steel', 'How thick must the lower strip from the third problem be if steel may bear 200 N/mm²?', '1,690,000/200 = 8,450 mm²: a bar of about 9 × 9 cm.')]
openq = [('What is the perfect truss?', 'In 1904 the Australian Anthony Michell found the lightest possible ones. They consist of infinitely many fine bars and can’t be built. Computers are looking for what comes close.'), ('How does one join the bars?', 'On paper the bars meet at a point. In reality there are plates, bolts and welds there, and most damage begins at them.'), ('How old may a bridge get?', 'Many railway bridges are over 120 years old. Should one replace or reinforce them? Nobody knows precisely how many trains they still have in them.')]
tryit = [('Cardboard strips.', 'Build a triangle, a square, a pentagon with split pins. How many diagonals make the pentagon rigid?'), ('Spaghetti bridge.', 'Glue together a truss bridge of spaghetti over a gap of 40 cm. How many grams does it carry per gram of its own weight?'), ('Look for triangles.', 'Count on your way how many bridges, cranes and roofs are made of triangles.'), ('Garden gate.', 'Which way does the diagonal of a wooden gate lean? It should push from the lower hinge upwards.')]
myths = [('More bars make every bridge stronger.', 'Only in the right place. Elsewhere they just add weight.'), ('A truss is a weaker sort of beam.', 'With the same material it is far stronger, because nothing is bent.'), ('The thickest bar is the most important.', 'If a single thin one fails, the whole thing can fall.'), ('The square is the most stable shape.', 'With hinges it folds. Only the triangle is rigid.')]
keys = ['The triangle is the only hinged polygon that is rigid by itself.', 'In a truss each bar is only pushed or only pulled.', 'Strips work hardest in the middle, diagonals at the ends.', 'Long pushed bars buckle, so they should be short.', 'The best height is about one eighth to one tenth of the span.']
quiz_intro = 'Ten quick questions on trusses.'
people = [
 ('Andrea Palladio', '1508–1580<br>Italy', 'The first printed trusses (1570)', 'They were then forgotten for two hundred years.'),
 ('Squire Whipple', '1804–1888<br>United States', 'Calculating trusses (1847)', 'Set the type of the book without outside help.'),
 ('Emily Warren Roebling', '1843–1903<br>United States', 'Ran the building of the Brooklyn Bridge', 'After the chief engineer fell ill, for more than ten years.'),
 ('Anthony Michell', '1870–1959<br>Australia', 'The lightest possible frames (1904)', 'The paper was ignored for fifty years.')]
REFS = {
 'whipple1847': ref('Whipple, S.', 1847, '<em>A Work on Bridge Building</em>', 'H. H. Curtiss, Utica, New York.'),
 'petroski1995': ref('Petroski, H.', 1995, '<em>Engineers of Dreams: Great Bridge Builders and the Spanning of America</em>', 'Alfred A. Knopf.')}
glossary = [
 G('Truss', 'A frame of straight bars that form triangles, so that each bar is only pushed or only pulled.', 'trusses'),
 G('Chord (truss)', 'The upper or lower strip of a truss.'),
 G('Diagonal bracing', 'A slanting bar that divides a rectangle into triangles and so makes it rigid.')]
