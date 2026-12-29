title = 'Pieces That Fit'
summary = 'To calculate a bridge, a bone or an engine, one cuts it into small triangles. The method built the modern world. In 1991 a mesh that was too coarse sank an oil platform.'
stand = 'On 23 August 1991 a concrete giant as tall as a cathedral cracked in a Norwegian fjord. Eighteen minutes later it lay in pieces on the bottom. The flaw had sat in a calculation.'
tags = ['simulation', 'numerical-methods', 'engineering', 'materials', 'physics']
glance = (
 'how small pieces fit any shape, how a computer finds the forces in a bridge, why stress crowds at holes and corners, and how a wrong kind of piece can deceive.',
 'Part 6 helps. What force and stress are is assumed only roughly.',
 'four interactive figures: a loaded line, a bridge, a plate with a hole and a beam that is too stiff, plus six worked problems.')
sections = [
 ('Eighteen Minutes', '''
Sleipner A was to stand on the floor of the North Sea in 82 metres of water. Its base was made of 24 hollow concrete cells, each as wide as a house. In the Gandsfjord near Stavanger it was being lowered into the water for a test when there was a deep bang and the sound of rushing water. The pumps could not keep up. After 18 minutes the base sank. When it hit the bottom, instruments registered a small earthquake. Fortunately nobody was hurt. The loss was about <strong>700 million dollars</strong>.

A small wall between three of the cells had cracked. It had been calculated with the usual computer method: cut the structure into pieces and work out the forces for each. But at the decisive place the pieces were <strong>too large and badly shaped</strong>. The program gave a shear force that was almost <strong>half</strong> too small. [[jakobsen1994]] So the wall was too thin, and the steel inside it too short.

The new base was designed in a hurry, partly with calculations by hand. It has been standing to this day. The method was not to blame. It is one of the greatest successes of engineering. One only has to know it.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From soap films to crash tests.', 'The points are in order but not to scale.')),
 ('Little Tents', '''
The idea is simple. Nobody knows the exact shape of a loaded cable. So one says: it shall consist of <strong>straight pieces</strong> between a few points. Then one only has to find the heights of these points.

But which heights are best? Nature shows the way. A cable, a beam, a soap film takes up the shape with the lowest <strong>energy</strong>. So one looks for the lowest energy that is possible <strong>with these pieces</strong>. One can think of the shape as a sum of little tents, one for each point, and look for their heights. Each tent touches only its neighbours, so the equations are of the good-natured kind from Part 6.

The great advantage over the grid: the pieces may have <strong>different sizes</strong>. Where the load is concentrated, one takes many small ones, elsewhere a few large ones. Richard Courant, whom we know from Part 5, described this in 1943 with triangles. [[courant1943]] Hardly anyone took notice. There were no computers.''', ('tents', 'A line made of pieces.', 'Few pieces or many, equal or fitted: how good is the shape?')),
 ('A Bridge of Springs', '''
In the 1950s Boeing had a problem. The swept-back wings of the new jets twisted, and nobody could calculate them. A team around Jon Turner, with Ray Clough from Berkeley, imagined the wing as made of simple parts, bars and triangles, each like a <strong>spring</strong>. [[turner1956]] One knows for each how strongly it resists. Then one says: at each joint all forces have to balance.

This gives a set of equations for the displacements of the joints. From these come the forces in all the parts. It can be done for a railway bridge as well as for a car with ten million pieces.

The bridge in the figure is calculated in this way while you move the train. Red bars are pulled, blue ones are pushed. Remove one bar. In a <strong>simple</strong> truss everything collapses, since no bar is superfluous. With crossed bars the forces find another way. In 1960 Clough gave the method its name: <strong>finite elements</strong>.''', ('truss', 'A train on a bridge.', 'Move the train, then take out a bar.')),
 ('Stress at the Hole', '''
Pull a strip of paper. It is quite strong. Punch a round hole into it, and it always tears at the <strong>hole</strong>. The lines of force have to go round it and crowd at its edge. In 1898 Ernst Gustav Kirsch worked out how much: at the edge of a small round hole the stress is <strong>three times</strong> as high as elsewhere, however small the hole. For this reason aircraft windows have round corners. The first jet airliner, the Comet, broke up in the air in 1954 because cracks had begun at such places.

Now the pieces matter. If they are large, the program averages over the peak and reports perhaps half of it. The picture is colourful and looks convincing. It is just <strong>wrong</strong>, and on the dangerous side.

The remedy is always the same: make the pieces smaller and look at whether the answer still changes. If it does, you are not there yet. Exactly this was not done at Sleipner.''', ('hole', 'A plate with a hole.', 'Refine the mesh until the peak stops growing.')),
 ('A Beam That Will Not Bend', '''
Sometimes even many pieces do not help, because they are of the wrong <strong>kind</strong>. The simplest triangle can only stretch evenly. It cannot bend. If one builds a slender beam from such triangles, each of them resists the bending by behaving as if it were much stiffer than it is. The beam hardly sags. Engineers say that the elements <strong>lock</strong>.

The cure is a triangle that knows more. If one adds a point in the middle of each side, its edges can curve. Then a single row is enough, where before six were not.

This has a moral. A finite element model that is too coarse is almost always <strong>too stiff</strong>. It shows too small a sag and too low a stress. Everything looks safer than it is. That is why beginners are given beams to calculate for which there is a formula. Whoever has once been deceived by a red and blue picture will never quite trust one again.''', ('beam', 'Too stiff.', 'Compare two kinds of triangle with the formula.')),
 ('From Wings to Hearts', '''
Today there is hardly an object around you that has not been cut into pieces in a computer at some time: the car that crashes a thousand times before the first is built, the chair, the hip joint, the turbine, the drinks can. For skyscrapers in an earthquake, for heart valves and for the ground under a dam it is the same method.

Whether one uses squares, as in Part 5, or pieces that fit is a matter of the task. Winds and waves in free space love regular grids. Whatever has a <strong>shape</strong> loves elements. For light in tiny metal particles the two are compared in <a href="meep-comsol-and-validation.html">Validation: Meep, MPB and the Finite Element Method</a>.

So far each problem had <strong>one</strong> answer, and we went for it step by step. But what if there are so many possibilities that no grid can hold them, however coarse? How does a neutron get through a wall? How do the countless atoms of a gas behave? Then something helps that seems to be the opposite of calculation: dice.''', None)]
problems = [
 ('Springs in a row', 'Two springs with 200 and 300 N/m hang in a row. How far does a pull of 12 N stretch them?', '12/200 + 12/300 = 0.06 + 0.04 = 0.10 m.'),
 ('The joint', 'Where is the joint between them, if the first is fixed at the top?', '0.06 m below its place at rest. This is what the program finds first.'),
 ('Through the hole', 'A plate is pulled with 80 N/mm². The steel yields at 235. Is it safe with a small round hole?', '3 × 80 = 240 N/mm². At the edge of the hole it just begins to yield.'),
 ('How deep?', 'A coarse model shows 1.8 times the stress in place of 3. How large is the error?', '1.2/3 = 40% too small. About as at Sleipner.'),
 ('Many pieces', 'A cube is divided into pieces 1/100 of its side. How many joints and unknowns are there?', 'About 10⁶ joints with 3 directions each: 3 million unknowns.'),
 ('Halving', 'The error of straight pieces falls with the square of their size. It is 4% with 10 pieces. How many are needed for 0.04%?', 'A hundred times less error, so ten times finer: 100 pieces.')]
openq = [('Who draws the mesh?', 'For complicated parts the preparation often takes longer than the calculation. Programs mesh by themselves, but at the crucial places people still have to look.'), ('How does a crack run?', 'A crack splits the pieces. Where it goes, and when it branches, is hard to foretell even today.'), ('Can one do without a mesh?', 'There are methods with free points and others that use the smooth curves of the drawing program directly. They have not yet replaced the triangles.')]
tryit = [('Tear paper.', 'Punch a hole in a strip of paper and pull. Then cut a small slit and compare.'), ('Fit the pieces.', 'In Figure 3, compare ten equal pieces with ten fitted ones.'), ('Take out a bar.', 'In Figure 4, look for a bar that carries nothing at the moment.'), ('Build a lattice.', 'Make a square from drinking straws and pins, then add a diagonal.')]
myths = [('A colourful picture is a good result.', 'The colours are just as smooth when the answer is wrong.'), ('Computer models are on the safe side.', 'Coarse elements are too stiff and report stresses that are too low.'), ('A smaller hole weakens a plate less.', 'The peak at its edge is just as high. Only the region is smaller.'), ('The method is only for buildings.', 'It is used for heat, flow, light and even prices on the stock market.')]
keys = ['Cut a body into simple pieces and find the displacements of the joints with the lowest energy.', 'Pieces can have any size and fit any shape.', 'Stress crowds at holes and corners. There the mesh must be fine.', 'Coarse meshes and simple elements are too stiff and hide the danger.', 'Refine until the answer no longer changes.']
quiz_intro = 'Ten quick questions on pieces.'
people = [
 ('Ray Clough', '1920–2016<br>United States', 'Named finite elements (1960)', 'Later calculated how buildings behave in earthquakes.'),
 ('Olgierd Zienkiewicz', '1921–2009<br>Poland, Great Britain', 'The first textbook (1967)', 'Carried the method from aircraft into all fields of engineering.'),
 ('Ernst Gustav Kirsch', 'Germany', 'The stress at a round hole (1898)', 'The factor of three is taught to every engineer.'),
 ('Ivo Babuška', 'Czechoslovakia, United States', 'When can one trust the elements?', 'Turned a craft of engineers into mathematics.')]
REFS = {
 'courant1943': ref('Courant, R.', 1943, 'Variational methods for the solution of problems of equilibrium and vibrations', '<em>Bulletin of the American Mathematical Society</em>, 49: 1–23.'),
 'turner1956': ref('Turner, M. J., Clough, R. W., Martin, H. C. &amp; Topp, L. J.', 1956, 'Stiffness and deflection analysis of complex structures', '<em>Journal of the Aeronautical Sciences</em>, 23: 805–823.'),
 'jakobsen1994': ref('Jakobsen, B. &amp; Rosendahl, F.', 1994, 'The Sleipner platform accident', '<em>Structural Engineering International</em>, 4: 190–193.')}
glossary = [
 G('Mesh', 'The division of a body into small pieces for a calculation.', 'meshes'),
 G('Stress concentration', 'The crowding of forces at a hole, notch or corner. At a small round hole the stress is three times as high.', 'stress concentrations')]
