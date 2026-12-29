title = 'Drums, Bells and Plates'
summary = 'A skin or a plate swings in two directions at once. Its tones no longer fit together, unless drum makers and bell founders help. With patterns made of sand.'
stand = 'Napoleon watched as sand on a metal plate arranged itself into a star. Then he offered a prize of 3,000 francs to whoever could explain it.'.replace('Then he offered','A prize was announced:').replace('to whoever could explain it','for whoever could explain it')
tags = ['sound', 'music', 'instruments', 'vibrations', 'mathematics']
glance = (
 'how a drum skin swings, why most drums have no clear pitch, how Indian drum makers solve the problem with a paste, and why a bell sounds a note it does not contain.',
 'Part 2. Part 3 helps.',
 'four interactive figures: a drum skin, sand on a plate, three drums to strike and a bell that fades, plus six worked problems.')
sections = [
 ('Sand That Draws', '''
Around 1787 the lawyer and amateur musician Ernst Chladni sprinkled sand on a brass plate and drew a violin bow along its edge. The plate sang, and the sand began to dance. In an instant it gathered into sharp lines: stars, circles, lattices. Another note, another picture. [[chladni1787]]

The sand flees from places that swing and stays where the plate is <strong>at rest</strong>. So Chladni had made visible what nobody had ever seen: the shape of a sound.

He toured Europe with it. In 1809 the plates were shown to Napoleon. The French academy then offered a prize for the theory. Only one person dared to submit anything: <strong>Sophie Germain</strong>, who had taught herself mathematics because no university admitted women. After two failed attempts she won in 1816. [[bucciarelli1980]]'''.replace('He toured Europe with it.','A tour of Europe followed.').replace('After two failed attempts she won in 1816.','The third attempt won the prize in 1816.').replace(', who had taught herself mathematics because no university admitted women',', self-taught in mathematics because no university admitted women'), None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('Skins, plates and bells.', 'The points are in order but not to scale.')),
 ('A Skin Swings', '''
A drum skin is a string in two dimensions. It is fixed at the rim. Again only certain patterns fit, but now there are <strong>two numbers</strong>: how many lines run across the middle, and how many circles there are.

In the simplest pattern the whole skin goes up and down together. In the next one, one half goes up while the other goes down. Then come four quarters, then a circle in the middle that swings against the outer ring.

And now something new. With the string the frequencies were 1, 2, 3, 4 times the lowest. With the drum they are 1, <strong>1.59, 2.14, 2.30, 2.65, 2.92</strong>. These numbers come from the zeros of Bessel functions and have no simple ratio. The ear finds no order in them. So a drum gives a thud or a bang but no clear <strong>note</strong>. [[fletcher1998]]''', ('drum', 'Patterns of a skin.', 'Set lines and circles, let it swing and compare the tones.')),
 ('Chladni’s Figures', '''
A plate is different from a skin. It is not stretched but <strong>stiff</strong>, and its rim is free. High patterns are therefore much higher still. For a round plate, the frequency grows roughly with the <strong>square</strong> of a count of the lines and circles. Chladni himself found this rule.

With a square plate, patterns overlap that have the same frequency by symmetry. From two simple grids arise curves, stars and rings. The figure imitates this with a well-known approximation.

Such pictures are more than a pretty toy. Violin makers still put tea leaves on the top of an unfinished violin and carve until certain figures look right. Engineers look for the resting lines of turbine blades and car doors. And the electron clouds in an atom are Chladni figures in three dimensions, as Schrödinger’s equation says. [[fletcher1998]]''', ('sand', 'Sand on a square plate.', 'Change the two numbers and watch the sand gather.')),
 ('Drums with a Note', '''
There are drums that do have a clear pitch. How do they manage it?

The <strong>kettledrum</strong> uses the air. A great kettle of air under the skin and the air above have to be moved as well. That lowers the deep patterns more than the high ones. By a happy chance the patterns with one, two, three and four lines land near the ratio 2 : 3 : 4 : 5. The ear puts them together into a note. The player strikes not in the middle but near the rim, where just these patterns are excited.

The Indian <strong>tabla</strong> and <strong>mridangam</strong> do it with a black spot of paste, applied in many thin layers and rubbed smooth. It makes the middle heavier. C. V. Raman, known for light, put sand on such drums and struck them. The first nine patterns fall together into just <strong>five groups</strong>, and these are in the ratio 1 : 2 : 3 : 4 : 5. [[raman1920]] [[raman1934]] A skin that sounds like a string. The craftsmen had found it by ear, long before anyone could calculate it.''', ('strike', 'Three drums.', 'Choose the drum and the place of the stroke, and listen.')),
 ('The Note That Is Not There', '''
A church bell is a plate bent into a cup. Its thickness decides on the tones, and the founder tunes it on a lathe, by cutting metal from the inside. In a good bell the main tones are in the ratio 1 : 2 : 2.4 : 3 : 4. They are called hum, prime, tierce, quint and nominal. The 2.4 is a <strong>minor third</strong> above the prime. This gives bells their sad tint.

The carillon player Jacob van Eyck and the brothers François and Pieter Hemony in the Netherlands were the first who managed to tune all these tones, in the 1640s. After them the art was lost for two hundred years.

At the stroke we hear a clear note. Look for it with an instrument, and you often find <strong>nothing</strong> at that frequency, or only something weak. The ear makes it up itself out of the higher tones, which have the ratio 2 : 3 : 4. How it does so is a topic of <a href="why-a-violin-is-not-a-trumpet.html">Part 5</a>. A few seconds later the high tones have faded, and the deep hum remains. [[rossing2002]]''', ('bell', 'A bell fades.', 'Strike it, then follow the tones as the seconds pass.')),
 ('Can One Hear the Shape?', '''
In 1966 the mathematician Mark Kac asked a question that became famous: “<strong>Can one hear the shape of a drum?</strong>” If somebody gives you a complete list of all the frequencies, can you say what the drum looks like? [[kac1966]] Its area and the length of its rim can indeed be heard. But everything?

It took 26 years. In 1992 Carolyn Gordon, David Webb and Scott Wolpert found two different shapes with many corners that have exactly the <strong>same</strong> frequencies. No ear in the world can tell them apart. The answer is no. [[gordon1992]]

So far we have asked <em>which</em> tones a thing has. But why do a violin and a trumpet playing the same note sound so different? For that we need a more exact look at the mixture, and at the very first moment. On to <a href="why-a-violin-is-not-a-trumpet.html">Part 5</a>.''', None)]
problems = [
 ('Drum ratios', 'The lowest tone of a drum is 100 Hz. Where are the next three?', '159, 214 and 230 Hz.'),
 ('Bigger drum', 'A drum of the same skin and tension is twice as wide. What happens to the tones?', 'All are half as high: an octave lower.'),
 ('Tension', 'You want a drum 10% higher. By how much must the tension rise?', '1.1² = 1.21, so by 21%.'),
 ('Bell weights', 'If every measure of a bell is doubled, its tones fall by an octave. How much heavier is it?', '2³ = 8 times.'),
 ('A bell’s tones', 'The hum of a bell is 220 Hz. What are the other four main tones?', '440, 528, 660 and 880 Hz.'),
 ('Counting patterns', 'The number of tones of a drum below frequency f grows with f². If a drum has 20 below 500 Hz, how many has it below 2,000 Hz?', 'About 16 times as many, 320. High up, the tones lie so densely that one hears only noise.')]
openq = [('Which drums can be heard after all?', 'For shapes with smooth rims and without holes it is not known whether two different ones can sound the same.'), ('What makes a good violin top?', 'The figures of the plates help the maker, but they do not predict exactly how the violin will sound.'), ('How does the paste of the tabla crack so well?', 'It is full of fine cracks that keep it flexible. Synthetic copies do not quite reach it.')]
tryit = [('Sugar on a baking tray.', 'Put a tray on a loudspeaker, sprinkle sugar on it and play slowly rising tones.'), ('Strike in different places.', 'Strike a pot lid in the middle, at the edge and in between.'), ('Wine glass.', 'Run a wet finger round the rim. Look at the water: it ripples at four places.'), ('Bell and ear.', 'Listen to a church bell for half a minute. Which tone lasts longest?')]
myths = [('Sand gathers where the plate swings most.', 'It gathers where the plate is at rest.'), ('Every drum is noise.', 'Kettledrums and tablas have clear notes.'), ('The note of a bell can be measured directly.', 'The ear often makes it up out of higher tones.'), ('From the sound one can always work out the shape.', 'There are different drums that sound exactly the same.')]
keys = ['A skin has patterns with lines and circles, and their tones have no simple ratios.', 'Chladni’s figures show where a plate is at rest.', 'Air under a kettledrum and paste on a tabla bring the tones into order.', 'The strike note of a bell is made up by the ear.', 'One cannot always hear the shape of a drum.']
quiz_intro = 'Ten quick questions on things that are struck.'
people = [
 ('Ernst Chladni', '1756–1827<br>Germany', 'Figures of sand (1787)', 'Made sound visible.'),
 ('Sophie Germain', '1776–1831<br>France', 'Theory of vibrating plates (1816)', 'The first woman to win a prize of the French academy.'),
 ('C. V. Raman', '1888–1970<br>India', 'Drums with harmonic tones (1920, 1934)', 'Explained the secret of the tabla. Nobel Prize 1930 for work on light.'),
 ('Mark Kac', '1914–1984<br>Poland, United States', '“Can one hear the shape of a drum?” (1966)', 'Asked a question that kept mathematicians busy for 26 years.')]
REFS = {
 'chladni1787': ref('Chladni, E. F. F.', 1787, 'Entdeckungen über die Theorie des Klanges', 'Weidmanns Erben und Reich, Leipzig.'),
 'raman1920': ref('Raman, C. V. &amp; Kumar, S.', 1920, 'Musical drums with harmonic overtones', '<em>Nature</em>, 104: 500.'),
 'raman1934': ref('Raman, C. V.', 1934, 'The Indian musical drums', '<em>Proceedings of the Indian Academy of Sciences A</em>, 1: 179–188.'),
 'kac1966': ref('Kac, M.', 1966, 'Can one hear the shape of a drum?', '<em>The American Mathematical Monthly</em>, 73(4), part 2: 1–23.').replace('?."','?"'),
 'bucciarelli1980': ref('Bucciarelli, L. L. &amp; Dworsky, N.', 1980, 'Sophie Germain: An Essay in the History of the Theory of Elasticity', 'Reidel, Dordrecht.'),
 'gordon1992': ref('Gordon, C., Webb, D. L. &amp; Wolpert, S.', 1992, 'One cannot hear the shape of a drum', '<em>Bulletin of the American Mathematical Society</em>, 27: 134–138.'),
 'fletcher1998': ref('Fletcher, N. H. &amp; Rossing, T. D.', 1998, 'The Physics of Musical Instruments', '2nd edition. Springer, New York.'),
 'rossing2002': ref('Rossing, T. D., Moore, F. R. &amp; Wheeler, P. A.', 2002, 'The Science of Sound', '3rd edition. Addison-Wesley.')}
glossary = [
 G('Chladni figure', 'A pattern of sand on a swinging plate. The sand gathers along the lines where the plate is at rest.', 'Chladni figures', 'Chladni’s figures')]
