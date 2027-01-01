title = 'How Materials Give Way'
summary = 'Every floor bends when you walk on it. Why steel warns before it tears and glass does not, what concrete needs iron for, and why thick wood can be safer in a fire than bare steel.'
stand = 'If you step on a concrete slab, it bends. By less than the thickness of a hair, but it does. There is nothing rigid in the world. It is precisely because things give way that they can carry.'
tags = ['materials', 'engineering', 'physics', 'steel', 'concrete']
glance = (
 'what stress and strain are, why it is good if a material gives way, how steel and concrete help each other, and what a fire does to a building.',
 'Part 1.',
 'four interactive figures: a testing machine, a rope that tears under its own weight, a concrete beam with and without steel, and a fire, plus six worked problems.')
sections = [
 ('Nothing Is Rigid', '''
In 1676 Robert <strong>Hooke</strong>, a rival of Newton’s, published a riddle: <em>ceiiinosssttuu</em>. Two years later the solution: “ut tensio, sic vis”, as the extension, so the force. [[hooke1678]] Pull twice as hard, and it gets longer by twice as much.

That applies not only to springs but to <strong>everything</strong>: wood, bone, steel, rock. The atoms sit like balls on small springs. If one presses, they move closer and push back. Only by this does a table know <strong>how strongly</strong> it must press against your cup: it gives way until the forces are equal.

A material has two different properties that are often confused. <strong>Stiffness</strong> says how much it gives way. <strong>Strength</strong> says when it breaks. A biscuit is stiff and weak. A nylon thread is soft and strong. Steel is both stiff and strong.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From Hooke’s riddle to the fire test.', 'The points are in order but not to scale.')),
 ('The Testing Machine', '''
So that one can compare a wire and a girder, one divides the force by the area: that is the <strong>stress</strong>. And the extension by the length: that is the <strong>strain</strong>. Draw one against the other, and every material writes its own signature.

Mild steel first rises steeply and in a straight line. If you let go here, it jumps <strong>back</strong>. Then it begins to <strong>yield</strong>: it gets longer, without the force increasing. From here on it stays bent. Only when it is a quarter longer does it neck and tear.

Cast iron and glass also rise straight, and then it goes <strong>bang</strong>. Without warning. That is why steel is so popular with engineers: an overloaded beam <strong>sags</strong> visibly, and people have time to run. Engineers call this good nature <strong>ductility</strong>.''', ('pull', 'Pull until it tears.', 'Choose a metal.')),
 ('Torn by Its Own Weight', '''
How long may a hanging rope be before it tears under its <strong>own</strong> weight? Funnily enough it doesn’t matter how thick it is: twice as thick is twice as strong and twice as heavy. So the “breaking length” measures how good a material is for its <strong>weight</strong>.

Ordinary steel manages about 5 kilometres, the best steel wire more than 20. Wood is no worse than that, which is one reason why early aircraft were made of it. Carbon fibre comes to over 200.

This is not a game. In deep South African mines, lifts hang on steel ropes up to 3 kilometres long, and much of the strength is used up by the rope itself. And a bridge, too, carries mainly <strong>itself</strong>: in a large suspension bridge the cars make up less than a tenth.''', ('own', 'How long until it tears?', 'Choose a depth.')),
 ('An Ideal Marriage', '''
Concrete is poured stone: cement, water, sand, gravel. It is cheap, takes any form and bears a strong push. But it tears under a tenth of that when pulled.

If one loads a beam, it bends, and thereby its <strong>lower</strong> side is pulled. That is where it cracks. In 1867 a French gardener, Joseph <strong>Monier</strong>, patented flower pots with iron wire inside. From this came reinforced concrete: put <strong>steel</strong> where the pull is.

That the two get on is pure luck: they expand <strong>almost equally</strong> when warmed, and concrete protects steel from rust. It goes even better if one stretches the steel beforehand, so that it squeezes the concrete together (prestressing, Eugène Freyssinet, 1928). [[billington1983]] The load must first use up this squeeze before a crack can open.''', ('rebar', 'Concrete with and without steel.', 'Increase the load.')),
 ('In the Fire', '''
Which would you rather have over your head in a fire: a steel girder or a thick beam of wood? Most people say steel. But at 550 degrees steel has lost about <strong>half</strong> its strength, and a bare girder reaches this within about twenty minutes. It doesn’t burn, it becomes soft.

Thick wood burns only from outside, about <strong>0.7 millimetres per minute</strong>. The charcoal protects the core, which stays cool. After half an hour a strong beam has lost two centimetres on each side, and you can calculate what is left.

That is why steel girders are sprayed or boxed in. The aim is not that a building survives the fire but that it stands <strong>long enough</strong> for everybody to get out: 30, 60, 90 or 120 minutes.''', ('fire', 'What still holds after an hour?', 'Let the clock run.')),
 ('The Right Stuff', '''
There is no best material. Stone for push, rope for pull, steel for everything that is long, wood where it should be light. Good engineering puts <strong>each in its place</strong>.

Even the finest material helps little, however, if it has the wrong <strong>form</strong>. A sheet of paper between two books can’t even carry a pencil. Fold it into a zigzag, and it will carry a cup. The same paper!

So what is it about the form? Why are girders high and narrow, and why is there a hole in a bone? On to <a href="the-trouble-with-beams.html">Part 3</a>.''', None)]
problems = [
 ('Stress', 'A steel rod of 2 cm² cross-section carries 2 tonnes. What is the stress?', '19,620 N/200 mm² = 98 N/mm².'),
 ('Stretch', 'How much longer does it get if it is 5 m long (stiffness 210,000 N/mm²)?', '98/210,000 × 5,000 mm = 2.3 mm.'),
 ('Length', 'Steel: strength 400 N/mm², density 7,850 kg/m³. What is the breaking length?', '4 × 10⁸/(7,850 × 9.81) = 5.2 km.'),
 ('Warm', 'A steel bridge of 200 m gets 40 °C warmer (12 millionths per degree). How much longer?', '200 × 40 × 12 × 10⁻⁶ = 9.6 cm. That is what the gaps in the road are for.'),
 ('Burn', 'A beam of 20 × 30 cm burns for 60 min at 0.7 mm/min on three sides. What is left?', '200 − 2 × 42 = 116 mm by 300 − 42 = 258 mm.'),
 ('Glass', 'Why is a scratched pane easier to break?', 'The stress gathers at the tip of the scratch. More in Part 9.')]
openq = [('Can something be strong and tough at once?', 'Strong materials are usually brittle. Mother-of-pearl, 95% chalk, avoids it with tiny bricks. Laboratories are trying to copy this.'), ('How long does concrete last?', 'Roman harbour walls have grown stronger in sea water for 2,000 years. Ours often need repair after 50.'), ('Why do metals get tired?', 'If one bends a paper clip to and fro, it breaks, although each bend alone was harmless. Part 9 has the story.')]
tryit = [('Hooke at home.', 'Hang a rubber band up, add coins to a cup on it one by one and measure the length. When does the straight line end?'), ('Paper clip.', 'Bend it a little: it springs back. Bend it more: it stays. You have crossed the yield point.'), ('Chalk.', 'Try to break a piece of chalk by pulling, pushing, bending. Which is easiest, and where does it tear?'), ('Spaghetti.', 'Cooked and raw: which is stiffer, which is tougher?')]
myths = [('What doesn’t bend is strong.', 'Stiff and strong are two different things. Glass hardly bends and breaks easily.'), ('Steel is safe in a fire because it doesn’t burn.', 'It gets soft. At 550 °C only about half is left.'), ('A thicker rope can hang longer.', 'It is stronger but also heavier. The breaking length stays the same.'), ('Concrete dries.', 'It hardens by a chemical reaction with water, even under water.')]
keys = ['Everything gives way a little, and that is how it pushes back.', 'Stiffness says how much something gives, strength when it breaks.', 'Ductile materials warn before they fail.', 'In reinforced concrete the steel takes the pull and the concrete the push.', 'Bare steel softens quickly in a fire, thick wood chars slowly.']
quiz_intro = 'Ten quick questions on materials.'
people = [
 ('Robert Hooke', '1635–1703<br>England', 'As the extension, so the force (1678)', 'Also discovered cells and helped rebuild London after the Great Fire.'),
 ('Thomas Young', '1773–1829<br>United Kingdom', 'The modulus of stiffness (1807)', 'Was also a physician, and helped to decipher the hieroglyphs.'),
 ('Joseph Monier', '1823–1906<br>France', 'Concrete with iron (1867)', 'Was a gardener and wanted unbreakable flower pots.'),
 ('Eugène Freyssinet', '1879–1962<br>France', 'Prestressed concrete (1928)', 'Noticed that concrete creeps when one of the bridges slowly sank.')]
REFS = {
 'hooke1678': ref('Hooke, R.', 1678, '<em>Lectures de Potentia Restitutiva, or of Spring</em>', 'John Martyn, London.'),
 'billington1983': ref('Billington, D. P.', 1983, '<em>The Tower and the Bridge: The New Art of Structural Engineering</em>', 'Basic Books.')}
glossary = [
 G('Stress (mechanics)', 'Force per area inside a material.'),
 G('Strain (mechanics)', 'Extension divided by the original length.'),
 G('Young’s modulus', 'The stiffness of a material: stress divided by strain in the elastic range.'),
 G('Ductility', 'The ability of a material to deform considerably before it tears.', 'ductile'),
 G('Reinforced concrete', 'Concrete with steel bars in the places where it is pulled.'),
 G('Prestressed concrete', 'Concrete that is squeezed together beforehand by stretched steel, so that loads do not open cracks.')]
