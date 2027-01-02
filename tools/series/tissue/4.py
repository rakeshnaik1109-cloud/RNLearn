title = 'Unscrambling Light'
summary = 'Scattering looks like chance but follows strict rules. So one can focus light through paint, see blood flow in flickering grains and make skin see-through with a food dye.'
stand = 'In 2024 researchers in California rubbed a yellow dye on the belly of a mouse. A few minutes later they watched the gut at work through the skin. The dye is used to colour crisps and sweets.'
tags = ['biophotonics', 'scattering', 'laser', 'speckle', 'microscopy']
glance = (
 'why laser light looks grainy on skin, what this grain betrays about blood, how one sends a wave through a wall of paint, and two ways of letting light into tissue: making it clear and choosing longer waves.',
 'Part 1. Part 2 helps.',
 'four interactive figures: flickering grains, a wave that fits the chaos, skin that becomes clear and the depth of three microscopes, plus six worked problems.')
sections = [
 ('Chaos with a Memory', '''
If you shine a laser on your hand, the spot looks <strong>grainy</strong>, as if it were made of sand that sparkles. These grains are called <strong>speckles</strong>. They arise because light takes thousands of ways at the same time. At some places the waves arrive in step, and it is bright. At others they cancel out (see <a href="why-is-my-laser-spot-grainy.html">Why Is My Laser Spot Grainy?</a>).

It looks like pure chance, but it is not. If nothing moves, the pattern stays <strong>exactly</strong> the same, for hours. Shine the same laser at the same place tomorrow, and you get the same grains. Every layer of paint, every eggshell has its own fixed pattern.

So scattering destroys nothing. It only <strong>shuffles</strong>, like a card trick in which every card still exists. If one knew how it was shuffled, one could sort the cards again. This part is about four people or groups who took this thought seriously.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From clear organs to clear skin.', 'The points are in order but not to scale.')),
 ('What the Flicker Betrays', '''
Skin is not an eggshell. Blood cells flow in it, and with each step of a cell the waves shift against each other. The grains <strong>flicker</strong>. In a fast vessel they change every thousandth of a second, in quiet tissue a hundred times more slowly.

Now take a picture with an exposure of five thousandths of a second. Where nothing moves, the grains are sharp. Where blood flows, they are <strong>smeared out</strong> to an even grey. So one needs only to measure at each place how rough the picture is, and one gets a map of blood flow. A cheap camera and a laser pointer are enough. [[boas2010]]

Surgeons use this to see whether a patch of skin that has been transplanted is supplied with blood, and brain researchers watch how vessels react. The method says well where there is <strong>more or less</strong>. It does not give litres per minute, since bone and skin above the vessels flicker along.''', ('speckle', 'Find the vessels.', 'Change exposure and view.')),
 ('A Wave That Fits the Chaos', '''
In 2007 Ivo Vellekoop and Allard Mosk in the Netherlands had an idea that was so simple that many thought it could not work. They sent a laser through a layer of <strong>white paint</strong>. Behind it there was only a grey shimmer.

Then they divided the beam into small squares and delayed each one a little, by less than a wavelength, until behind the paint one chosen spot became brighter. Then the next square. And the next. In the end all the detours through the paint fitted together, and behind it shone a sharp point, up to <strong>a thousand times</strong> brighter than its surroundings. [[vellekoop2007]] The opaque layer had become a lens.

One does not need to understand the paint for this. One only needs to <strong>listen</strong> to what arrives. The more squares one adjusts, the brighter it gets.

With living tissue there is a snag: it moves. Blood and breath shuffle the cards anew every few thousandths of a second. So the adjusting must be faster than the life in it. Research has been struggling with this ever since.''', ('shape', 'Focus through paint.', 'Adjust the squares, and then let the tissue move.')),
 ('Skin Like Glass', '''
Why does tissue scatter at all? Because fat and protein bend light more strongly than the water between them. Oil on paper makes the same point: if the gaps are filled with something that bends light just <strong>as strongly as the fibres</strong>, the paper becomes see-through.

With organs that are no longer alive this has been done for more than a hundred years. Werner Spalteholz in Leipzig bathed whole human organs in aromatic oils until they looked like glass. But the liquids were poisonous.

In 2024 Zihao Ou and colleagues at Stanford found a way that the living body tolerates. They used <strong>tartrazine</strong>, a yellow food dye. That sounds absurd: a strong dye is to make something clear? But there is a law that connects the two. A substance that swallows a lot of <strong>blue</strong> bends <strong>red</strong> light more strongly. Dissolved in water, the dye lifts the water to the level of fat and protein. In red light the skin of a mouse became clear within minutes, and after washing it was as before. [[ou2024]]

For people it has not been approved, and our skin is about ten times as thick. Please do not try it on yourself.''', ('match', 'Fill the gaps.', 'Raise the strength with which the liquid bends light.')),
 ('Longer Waves, Two or Three at a Time', '''
The third way is to outwit scattering: longer waves are scattered <strong>less</strong>. But the dyes that make cells glow need blue light. The way out is that two photons of half the energy can act <strong>together</strong>, if they arrive at practically the same time. This happens only at the focus, where the light is densest. Since 1990 one has been able to look about half a millimetre to a whole one into a living brain. [[denk1990]] How this works is explained in <a href="slicing-with-light.html">Slicing with Light</a>.

With <strong>three</strong> photons and light of 1,700 nanometres, in the third window, one gets deeper still. In 2013 cells in the hippocampus of a mouse were seen in this way, a good millimetre down, without removing the brain above. [[horton2013]]

What sets the limit? On the way down, light fades with a fixed rule, so at the surface one has to put in more and more. At some point the tissue gets too warm. Therefore a better lamp helps little. What helps is light that fades more slowly.''', ('deep', 'How deep can one look?', 'Three methods and one limit for the power.')),
 ('Which Way Wins?', '''
Shaping waves is elegant and too slow so far. Dyes make skin clear, but only for red light and only thin skin. Longer waves work today, but only for a millimetre or two. And the wandering light of <a href="a-banana-through-the-head.html">Part 3</a> gets centimetres deep and delivers blurred patches.

It is always the same trade: <strong>sharp or deep</strong>. For each centimetre of depth one pays with about a hundredth of it in sharpness, sometimes more. Nobody has abolished this rule, but it has been pushed further and further for thirty years.

There is another way to make the task easier. What if what one is looking for <strong>lights up by itself</strong>? Then one needs no picture of all the rest. On to <a href="the-tumour-that-glows.html">Part 5</a>.''', None)]
problems = [
 ('Squares', 'With N adjusted squares the spot becomes about 0.79 × N times brighter. How many squares for a factor of 1,000?', 'About 1,270.'),
 ('In a hurry', 'Tissue shuffles itself every 2 ms. One can test 20,000 squares per second. How many does one manage?', '40. This gives only about 30 times the brightness.'),
 ('Index', 'Scattering grows roughly with the square of the difference in refractive index. Fibres 1.44, water 1.33. By how much does scattering fall with a liquid of 1.42?', '(0.11/0.02)² ≈ 30 times.'),
 ('Power', 'At a depth of 0.9 mm light has fallen by e^−6. One needs 1 mW there. How much at the surface?', '1 mW × 403 = 0.4 W. That is too much for a brain.'),
 ('Flicker', 'Grains change every 0.5 ms. How many different patterns overlap in 5 ms, and how strong is the remaining roughness?', 'About 10, and 1/√10 = about a third.'),
 ('Two photons', 'The chance that two photons act together grows with the square of the intensity. The focus is 1,000 times denser. How many times more often does it happen there?', 'A million times. So it glows only there.')]
openq = [('Can one shape waves fast enough?', 'Chips with tiny mirrors manage thousands of patterns per second. In quiet tissue that is enough, in a beating heart it is not.'), ('How does one get a guide into the tissue?', 'One needs something that says: here it got brighter. People use glowing cells, and also the focus of ultrasound, which shifts the colour of light a tiny bit.'), ('Can skin be made clear in people?', 'Our skin is thicker than that of a mouse, and the dye must get in and out again without harm. This is being studied.')]
tryit = [('Grains on the hand.', 'Shine a laser pointer on a wall and then on your hand. On the wall the grains stand still, on the hand they shimmer. Never point a laser at eyes.'), ('See-through paper.', 'Oil, water and alcohol on paper: which one makes it clearest? Look up which bends light most strongly.'), ('Frosted tape.', 'Stick clear tape on frosted glass. It becomes clear. Why? The glue fills the bumps.'), ('Glass in oil.', 'Put a glass rod or a marble in cooking oil. It almost disappears.')]
myths = [('Scattering destroys the information.', 'It only shuffles it. In a layer that holds still, everything can be recovered in principle.'), ('A dye always makes things darker.', 'It swallows one colour and can thereby make things clearer for another.'), ('With more light one sees as deep as one likes.', 'Each step of depth costs a fixed factor. The tissue gets warm long before.'), ('Blood flow can be read off exactly from speckles.', 'Changes yes, absolute amounts hardly.')]
keys = ['Scattering shuffles light according to fixed rules.', 'Flickering grains show where blood flows.', 'If one shapes the wave to fit, it forms a point behind an opaque layer.', 'If the liquid bends light as strongly as the fibres, tissue becomes clear.', 'Longer waves get deeper, and two or three photons act only at the focus.']
quiz_intro = 'Ten quick questions on shuffled light.'
people = [
 ('Werner Spalteholz', '1861–1940<br>Germany', 'Organs like glass (from 1906)', 'Many of the specimens can still be seen in museums.'),
 ('Winfried Denk', 'Germany and United States', 'The two-photon microscope (1990)', 'Together with James Strickler and Watt Webb.'),
 ('Ivo Vellekoop', 'Netherlands', 'Focusing through paint (2007)', 'Showed it in the doctoral work with Allard Mosk.'),
 ('Zihao Ou', 'China and United States', 'Living skin made clear (2024)', 'Applied a law from physics to a food dye.')]
REFS = {
 'boas2010': ref('Boas, D. A. &amp; Dunn, A. K.', 2010, 'Laser speckle contrast imaging in biomedical optics', '<em>Journal of Biomedical Optics</em>, 15: 011109.'),
 'vellekoop2007': ref('Vellekoop, I. M. &amp; Mosk, A. P.', 2007, 'Focusing coherent light through opaque strongly scattering media', '<em>Optics Letters</em>, 32: 2309–2311.'),
 'ou2024': ref('Ou, Z. et al.', 2024, 'Achieving optical transparency in live animals with absorbing molecules', '<em>Science</em>, 385: eadm6869.'),
 'denk1990': ref('Denk, W., Strickler, J. H. &amp; Webb, W. W.', 1990, 'Two-photon laser scanning fluorescence microscopy', '<em>Science</em>, 248: 73–76.'),
 'horton2013': ref('Horton, N. G. et al.', 2013, 'In vivo three-photon microscopy of subcortical structures within an intact mouse brain', '<em>Nature Photonics</em>, 7: 205–209.')}
glossary = [
 G('Wavefront shaping', 'Delaying the parts of a light beam so that they arrive in step behind or inside a scattering material and form a focus there.'),
 G('Optical clearing', 'Making tissue see-through by filling it with a liquid that bends light as strongly as fat and protein do.', 'tissue clearing'),
 G('Speckle contrast', 'How rough the grainy pattern of laser light is. Where something moves, it gets smoother.')]
