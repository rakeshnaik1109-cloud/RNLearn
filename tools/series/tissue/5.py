title = 'The Tumour That Glows'
summary = 'A patient drinks a clear liquid, and hours later the brain tumour glows pink under blue light. How glowing dyes help surgeons, why one must wait, and how deep a glow can be seen.'
stand = 'The surgeon switches off the white lamp and switches on a blue one. Where a moment ago everything was greyish pink, something now shines bright pink in the middle of the brain. It was thought to be healthy.'
tags = ['biophotonics', 'fluorescence', 'cancer', 'surgery', 'medicine']
glance = (
 'how a dye shines where it is needed, why a good filter matters more than a strong lamp, when to operate, and how far a glow reaches out of the body.',
 'Part 2.',
 'four interactive figures: lamp, dye and filter, a tumour with hidden branches, waiting for the right moment and a glow from the depths, plus six worked problems.')
sections = [
 ('Where Does It End?', '''
A surgeon is to remove a tumour completely, but not a millimetre more, for in the brain healthy tissue is perhaps <strong>language</strong>. The trouble is that the edge cannot be seen. Tumour and brain look almost the same, and fine branches grow in between.

For about twenty years there has been a way out. A few hours before the operation the patient drinks a liquid with <strong>5-ALA</strong>, a substance that the body itself uses to make the red pigment of blood. In many tumour cells this production line is jammed: an intermediate product piles up. And this product glows <strong>pink</strong> when one shines blue light on it.

In a large German trial this was compared with normal light. With the blue lamp the visible tumour was completely removed in <strong>65 per cent</strong> of the patients, without it in 36. After half a year the tumour had not grown again in twice as many. [[stummer2006]] It did not cure them, but it gave them time.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a shining stone to the operating theatre.', 'The points are in order but not to scale.')),
 ('Lamp, Dye, Filter', '''
A glowing dye takes in light and a moment later gives it out again, always a little <strong>redder</strong>, since some energy is lost as heat. This small difference in colour decides everything (the details are in <a href="cells-that-glow.html">Cells That Glow</a>).

For the lamp is millions of times brighter than the glow. Without a <strong>filter</strong> one would see only the lamp. The filter must let the colour of the glow through and nothing of the lamp. If the two colours lie close together, that is difficult.

Then there is a second disturber: the body itself glows a bit, above all greenish under blue light. Collagen and some vitamins do that. In the infrared this background is <strong>almost gone</strong>. That is why one particular dye, indocyanine green, has been in use since 1959: it is excited and glows beyond the red, where tissue is clearer as well. With it surgeons see in real time whether blood is flowing in a sewn-up bowel.''', ('filter', 'See the glow and not the lamp.', 'Choose a dye and set the filter.')),
 ('The Hidden Branches', '''
Try it yourself. In white light you see the thick part of the tumour. Under blue light branches appear that you would have left behind.

But it is not perfect. Where there are few tumour cells, it glows weakly, and where there is inflammation, it sometimes glows without a tumour. So the surgeon has to set a <strong>threshold</strong>, as with every test (see <a href="is-that-a-tumour.html">Is That a Tumour?</a>). Whoever removes everything that shimmers finds more and cuts out more healthy tissue.

What is acceptable depends on the place. In the bowel one can remove a finger's width more. In the brain next to the speech centre one cannot.''', ('cut', 'Operate.', 'Switch the lamp and set how much you cut.')),
 ('The Art of Waiting', '''
A dye that is injected goes <strong>everywhere</strong> at first. The whole body glows, and nothing can be recognised. Only when blood and healthy tissue have got rid of it does the tumour stand out, provided it holds on to the dye longer.

One makes dyes that do this on purpose: one hangs the dye on a molecule that fits a <strong>lock</strong> on tumour cells. Ovarian cancer, for example, collects folic acid. In 2021 a dye with a hook of folic acid was approved. In a trial with 134 patients surgeons found with its help additional nodes in 27 per cent, which they had neither seen nor felt. [[fda2021]]

Small molecules are washed out within hours. Antibodies hit better but circulate for days. So with one the operation is the same afternoon, with the other three days later. If one waits too long, the contrast is splendid, but the glow is too weak.''', ('wait', 'When do you operate?', 'Choose a dye and move the time.')),
 ('A Glow from the Depths', '''
How deep can one see a glow? It wanders out through the tissue and becomes wider and weaker on the way. As a rule of thumb the spot on the skin is about as wide as the source is <strong>deep</strong>. So one can guess the depth from it.

One can do without the lamp altogether. Fireflies make light with a protein and a fuel. If one builds the gene for it into tumour cells of a mouse, they glow in the dark by themselves. There is <strong>no background</strong>, since a mouse does not glow. A camera that counts single photons can then see a few hundred to a thousand cells under the skin and follow for weeks whether a medicine works, without killing an animal for each measurement.

In people this is not done, as nobody wants to implant firefly genes. And a human being is much thicker than a mouse. In the depth of our body light is hopelessly inferior to the radioactive sugar of <a href="following-the-sugar.html">PET</a>. Its place is where the body is <strong>open</strong>: in surgery, in the endoscope, on the skin.''', ('glow', 'A light in the mouse.', 'Change depth, colour and number of cells.')),
 ('More Than Pink or Not', '''
A glow says: here is a dye. It says nothing about everything else in the tissue. And one has to give a substance, wait and hope that it goes to the right place.

Could one not ask the tissue <strong>directly</strong>? Each molecule in it vibrates in its own way. If one shines on it with a laser, a tiny part of the light comes back with a changed colour, and in this change lies a fingerprint. It is a million times weaker than any dye. But it needs <strong>no dye at all</strong>. On to <a href="the-fingerprint-of-an-illness.html">Part 6</a>.''', None)]
problems = [
 ('Trial', 'Tumour completely removed: 90 of 139 with blue light, 47 of 131 without. What shares are these, and for how many patients does it change something?', '65% and 36%. The difference is 29%, so for about one patient in 3.5.'),
 ('Filter', 'The lamp is 10⁶ times brighter than the glow. How good must the filter be for the lamp to contribute only 1%?', 'It may let through only one part in 10⁸.'),
 ('Half-life', 'A dye in the blood halves every 3 hours. What is left after 24 hours?', '(½)⁸ = 0.4%.'),
 ('Contrast', 'Tumour: 10 units, halved every 12 hours. Blood: 100 units, halved every 3. When are they equal?', 'The ratio grows by 2 every 4 hours. For a factor of 10: 3.3 × 4 = 13 hours.'),
 ('Energy', 'Blue light of 405 nm becomes red light of 635 nm. What share of the energy is lost?', '1 − 405/635 = 36%. It becomes heat.'),
 ('Depth', 'Light falls to a third every 3 mm. How much weaker is the same glow at 12 mm than at 3 mm?', '3³ = 27 times by this alone. In addition it spreads out.')]
openq = [('Does better vision lengthen life?', 'With brain tumours the disease comes back later. For many other kinds it is known only that more is found, and not whether people live longer.'), ('Can one see single cells?', 'With microscopes that fit into an endoscope one can, but only in a tiny field. One would have to search a whole wound with it.'), ('Which hooks are best?', 'Dozens of molecules with dyes are in trials: antibodies, sugars, and some that only begin to glow when an enzyme of the tumour cuts them.')]
tryit = [('Tonic water.', 'Quinine glows blue under ultraviolet light from a banknote tester. Compare it with lemonade. Never mix it with bleach or cleaning agents.'), ('Chlorophyll.', 'Crush spinach in alcohol and hold a blue or ultraviolet lamp to it in the dark. It glows deep red.'), ('Filter with sweets wrappers.', 'Look at a highlighter mark under a blue lamp, once with and once without an orange foil in front of your eye.'), ('Width and depth.', 'Put a small lamp under 1, 2 and 3 centimetres of milk diluted with water. How wide is the spot?')]
myths = [('The dye stains only cancer.', 'It collects there more than elsewhere. Inflammation can glow too.'), ('Glowing in the dark is the same as fluorescence.', 'Fluorescence needs a lamp. Fireflies make light from chemical energy.'), ('The brighter the lamp the better.', 'Then the background glows more strongly too. Good colours and filters matter more.'), ('Soon one will look into the whole body with it.', 'After a few centimetres the glow is lost.')]
keys = ['A dye gives light back a little redder than it took it in, and a filter separates the two.', 'In the infrared the body itself hardly glows.', 'Blue light and 5-ALA make the edge of brain tumours visible.', 'One must wait until the rest of the body has washed out the dye.', 'The spot on the surface is about as wide as the source is deep.']
quiz_intro = 'Ten quick questions on glowing in the body.'
people = [
 ('George Stokes', '1819–1903<br>Ireland and England', 'Gave fluorescence its name (1852)', 'Saw that the light given out is always redder.'),
 ('George E. Moore', '1920–2008<br>United States', 'Glowing dyes to find brain tumours (1947)', 'Had the idea half a century before the technology was ready.'),
 ('Osamu Shimomura', '1928–2018<br>Japan and United States', 'The glowing protein of a jellyfish (1962)', 'Caught hundreds of thousands of jellyfish for it. Nobel Prize 2008.'),
 ('Walter Stummer', 'Germany', 'The trial with 5-ALA in brain tumours (2006)', 'Brought the blue lamp into the operating theatre.')]
REFS = {
 'stummer2006': ref('Stummer, W. et al.', 2006, 'Fluorescence-guided surgery with 5-aminolevulinic acid for resection of malignant glioma: a randomised controlled multicentre phase III trial', '<em>Lancet Oncology</em>, 7: 392–401.'),
 'fda2021': ref('US Food and Drug Administration', 2021, 'FDA approves pafolacianine for identifying malignant ovarian cancer lesions', 'Announcement of 29 November 2021.')}
glossary = [
 G('Bioluminescence', 'Light that a living thing makes itself by a chemical reaction, as in fireflies. It needs no lamp.'),
 G('Autofluorescence', 'The faint glow of substances that occur naturally in tissue, such as collagen. It disturbs the glow of dyes.'),
 G('Indocyanine green', 'A dye approved in 1959 that is excited by near-infrared light and glows in it, used to make blood vessels visible.', 'ICG'),
 G('Fluorescence-guided surgery', 'Operating with the help of a dye that glows in the tissue one wants to find.')]
