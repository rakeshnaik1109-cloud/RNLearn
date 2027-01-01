title = 'The Trouble with Beams'
summary = 'Put a plank on edge and it carries almost seven times as much. The same wood! Why I-beams look like an I, bones are hollow, and a giant in a fairy tale would break both legs.'
stand = 'In 1638, blind soon after and under house arrest, Galileo published a book about why giants cannot exist. In it is a drawing of a beam in a ruined wall. That is how structural engineering began.'
tags = ['engineering', 'physics', 'mechanics', 'beams', 'scaling']
glance = (
 'why bending is the most expensive way of carrying, why height counts so much more than width, where a beam should be thickest, and why nothing can simply be enlarged.',
 'Parts 1 and 2.',
 'four interactive figures: a plank to lay flat or on edge, six cross-sections with the same amount of steel, a walk along a beam, and a giant, plus six worked problems.')
sections = [
 ('The Detour of Force', '''
A column has it easy: the load comes from above and goes straight down. A beam must bring it <strong>sideways</strong> first, to the supports. That is a detour, and detours cost.

What happens inside? Draw a grid of lines on a rubber and bend it. Above, the lines move closer together: the material is <strong>pushed</strong>. Below, they move apart: it is <strong>pulled</strong>. And in the middle is a layer where <strong>nothing</strong> happens, the neutral layer.

So only the outermost fibres work hard. Those in the middle are along for the ride. That is the trouble with beams: most of the material does nothing and yet has to be carried. Whoever understands this also understands why almost everything in engineering is hollow, high or shaped like a letter.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From Galileo’s ruin to the steel girder.', 'The points are in order but not to scale.')),
 ('Flat or on Edge', '''
Take a plank 20 cm wide and 3 cm thick. Laid flat across a ditch it sags alarmingly. Put it <strong>on edge</strong>, and it hardly moves.

The reason is the <strong>height</strong>. The outer fibres are now much farther from the middle. There they have a longer arm to resist with, and there is also more to stretch there. Together the stiffness grows with the <strong>third power</strong> of the height: twice as high means eight times as stiff. Twice as wide means only twice.

With the span it is the other way round, and just as merciless: twice as long sags <strong>eight times</strong> as much. That is why the distance between columns is what makes a building expensive. And why old wooden houses have such small rooms.''', ('plank', 'A plank across the ditch.', 'Turn it on edge.')),
 ('Why an I Looks like an I', '''
If the middle does nothing, away with it! Put the material where it works: a thick strip at the top, a thick strip at the bottom, and in between just a thin <strong>web</strong> to hold them apart. There is the <strong>I-beam</strong>. With the same amount of steel it is almost twenty times as stiff as a square bar.

Nature had the idea long before us. A stalk of grass is a <strong>tube</strong>, and so are a bird’s bone and bamboo. A tube is good in all directions, which is important if the wind may come from anywhere.

Why not go on for ever, higher and thinner? Because then the upper strip, which is pushed, moves out <strong>sideways</strong>, and the web crumples like paper. Every saving has its limit, and the art is to go close to it.''', ('section', 'Same steel, different shape.', 'Choose a cross-section.')),
 ('Where Does It Break?', '''
Walk along a plank. At the ends you don’t notice anything, and in the middle it bends most. The quantity that tells how hard a beam is being bent at each place is called the <strong>bending moment</strong>: force times distance.

It depends on how the beam is <strong>held</strong>. If it lies on two supports, the middle is in danger. If it sticks out from a wall, like a balcony or a diving board, then the danger is at the <strong>wall</strong>, and above all the <strong>upper</strong> side is pulled. So the steel in a balcony must be at the top. Whoever puts it at the bottom builds a trap, and that has happened.

If both ends are clamped, the load shares itself out, and the greatest moment is only <strong>half</strong> as large. That is why a welded frame is stiffer than beams that merely lie there.''', ('moment', 'A walk on the beam.', 'Move the person.')),
 ('Why There Are No Giants', '''
Galileo asked: if I enlarge an animal to ten times, does it still work? [[galileo1638]] The <strong>weight</strong> grows with the volume: ten times as long, wide and high makes a thousand times as heavy. The <strong>cross-section</strong> of the bones grows only a hundredfold. So every square centimetre has to carry ten times as much. The giant breaks a leg at the first step.

If it is to hold, the bones must be <strong>thicker</strong> in proportion. That is what one sees in an elephant beside a gazelle. And the other way round: an ant can carry many times its own weight not because it is strong but because it is <strong>small</strong>. Enlarged to our size, it would collapse.

For builders this is the most important lesson: a model that holds proves <strong>nothing</strong> about the large building. This law is merciless with bridges. [[gordon1978]]''', ('giant', 'Enlarge a human being.', 'What do the bones say?')),
 ('There Is a Better Way', '''
Beams are everywhere because they are practical: flat floors, straight shelves, nothing in the way. But over a certain span a solid beam uses up all its strength to carry <strong>itself</strong>. For a stone beam that is at about ten metres, for steel at somewhat over a hundred.

How did the Romans then get across 40 metres, with nothing but stone and mortar?

They had found out how to avoid bending altogether. One only has to give the structure the form that the <strong>forces</strong> would like. And this form can be found with a piece of chain. On to <a href="the-magic-of-the-arch.html">Part 4</a>.''', None)]
problems = [
 ('On edge', 'A plank is 20 × 3 cm. How many times stiffer is it on edge?', '(20/3)² = 44 times. And it carries 20/3 = 6.7 times as much.'),
 ('Longer', 'A shelf 80 cm long sags 2 mm. What would one of 160 cm do with the same load in the middle?', '2³ × 2 = 16 mm.'),
 ('Thicker', 'By how much must a beam be higher to be twice as stiff?', '∛2 = 1.26: by 26%.'),
 ('Moment', 'A person of 80 kg stands in the middle of a 4 m plank. What is the greatest bending moment?', 'F L/4 = 785 × 4/4 = 785 N m.'),
 ('Diving board', 'And at the end of a board that sticks out 4 m?', '785 × 4 = 3,140 N m: four times as much.'),
 ('Giant', 'A human of 1.8 m and 75 kg is enlarged to 9 m. What is the weight, and how large is the load on the bones?', '5³ × 75 = 9.4 tonnes, five times the load per area.')]
openq = [('What is the best beam?', 'One whose height follows the moment: thick where it is bent, thin elsewhere. It is rarely built, because straight ones are cheaper to make. Printing and robots could change that.'), ('How large could land animals get?', 'The heaviest dinosaurs reached perhaps 70 tonnes. Did the bones set the limit, or the food, or the heat?'), ('When does sagging bother us?', 'Floors are usually not limited by strength but by wobbling. People feel movements of less than a millimetre.')]
tryit = [('Ruler.', 'Lay a ruler over two books and press. Then put it on edge. Do you notice the cube?'), ('Paper bridge.', 'Lay a sheet of paper across two cups. How can you get it to carry a pencil case? Fold, roll, glue.'), ('Rubber with lines.', 'Draw lines on a rubber and bend it. Where is the layer that does not change?'), ('Bones.', 'Compare a chicken bone with pictures of an elephant’s: what is the ratio of thickness to length?')]
myths = [('A thicker beam is the best solution.', 'Higher is better than thicker, and a form without bending is better still.'), ('Ants are incredibly strong.', 'They are small. Strength counts by area and weight by volume.'), ('A solid bar is stronger than a tube.', 'With the same amount of material the tube is stiffer and stronger.'), ('If the model holds, the bridge holds.', 'Ten times as large means ten times the stress from its own weight.')]
keys = ['In bending one side is pushed, the other pulled, and the middle idles.', 'Stiffness grows with the cube of the height.', 'Sagging grows with the cube of the span.', 'I-beams and tubes put the material outside, where it works.', 'If one enlarges something, its weight grows faster than its strength.']
quiz_intro = 'Ten quick questions on beams.'
people = [
 ('Galileo Galilei', '1564–1642<br>Italy', 'Strength of beams and the law of scale (1638)', 'Had the right idea, but an error by a factor of three in the result.'),
 ('Leonhard Euler', '1707–1783<br>Switzerland', 'The equation of the bent beam (1744)', 'Together with Daniel Bernoulli. Hardly any builder used it for a hundred years.'),
 ('Claude-Louis Navier', '1785–1836<br>France', 'The textbook of 1826', 'The correct formula at last. Unfortunately one of Navier’s own bridges had to be taken down.'),
 ('Henry Grey', '1849–1913<br>United Kingdom, United States', 'Wide-flange girders in one piece (c. 1897)', 'Without them there would be hardly any skyscrapers.')]
REFS = {
 'galileo1638': ref('Galilei, G.', 1638, '<em>Discorsi e dimostrazioni matematiche intorno a due nuove scienze</em>', 'Elzevir, Leiden.'),
 'gordon1978': ref('Gordon, J. E.', 1978, '<em>Structures: Or Why Things Don’t Fall Down</em>', 'Penguin Books.')}
glossary = [
 G('Bending moment', 'The turning effect of the forces at a place in a beam: force times distance.', 'bending moments'),
 G('Neutral axis', 'The layer inside a bent beam that is neither stretched nor shortened.'),
 G('I-beam', 'A girder with two thick strips and a thin web in between.', 'I-beams'),
 G('Cantilever', 'A beam that is held at only one end, such as a balcony.', 'cantilevers'),
 G('Square–cube law', 'When something is enlarged, areas grow with the square and volumes with the cube of the size.')]
