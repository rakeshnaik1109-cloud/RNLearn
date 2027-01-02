title = 'What Swallows the Light'
summary = 'Blood, melanin and water each swallow their own colours. Between them a window stays open, just beyond the red. Why veins look blue, and why some devices work less well on dark skin.'
stand = 'Cut a vein, and the blood is dark red. Look at the back of your hand, and it is blue. In 1996 seven researchers thought the question important enough to investigate it properly.'
tags = ['biophotonics', 'optics', 'absorption', 'blood', 'skin']
glance = (
 'which four substances swallow most of the light in the body, where the gap between them lies, how a layer thinner than a hair shields us from the sun, and why blue veins are not blue.',
 'Part 1 helps.',
 'four interactive figures: the spectra of blood, melanin and water, the depth of light in tissue, a layer of melanin and a vein under the skin, plus six worked problems.')
sections = [
 ('The Colours That Are Missing', '''
Colour is what is <strong>left over</strong>. A leaf looks green because it swallows red and blue. Blood looks red because it swallows blue and green.

Who does the swallowing in the body? Surprisingly few substances. Protein, fat and sugar hardly touch visible light. What counts is four things: <strong>haemoglobin</strong> with oxygen, haemoglobin without it, <strong>melanin</strong> in the skin and hair, and <strong>water</strong>. Scientists call such substances chromophores, bearers of colour.

This is a stroke of luck. If there are only four, one can find out from the colour how much there is of each. One needs as many colours of light as there are unknown substances. That is why a clip on the finger needs two lamps.

And it is a stroke of bad luck. For wherever one wants to look, there is blood in the way.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From the lines in blood to fair devices.', 'The points are in order but not to scale.')),
 ('Four Substances, One Gap', '''
The figure shows how strongly each of the four swallows light. Note the scale: each step means <strong>ten times</strong> as much. Blood swallows violet light a thousand times as strongly as deep red.

Water is the opposite. In the visible it is clear as glass, which is why there are colourful fish. But from about 950 nanometres on it swallows more and more, and at 1,450 a layer of one millimetre is almost black.

In between a <strong>gap</strong> is left, from about 650 to 950 nanometres. Blood no longer swallows much there, and water does not yet. This is the <strong>optical window</strong>. Almost every method in this series uses it. There are two more gaps, around 1,100 and around 1,650 to 1,700 nanometres, which are narrower. Water swallows more there, but scattering is weaker, and that can outweigh it.

Inside the window lies the detail that saves lives: blood <strong>with</strong> and <strong>without</strong> oxygen has different curves. At 800 nanometres they cross. To the left of it blood without oxygen is darker, to the right the other kind.''', ('spectra', 'Who swallows which colour?', 'Switch substances on and off and move the line.')),
 ('How Deep Does It Get?', '''
Absorption alone does not say how deep light gets. In tissue it wanders, so its path is much longer than the depth, and on a longer path more is swallowed. The two effects work together: the depth is proportional to one over the root of <strong>absorption times scattering</strong>.

For red light in the brain this means: every four millimetres the light falls to about a third. After four centimetres a few hundred-thousandths are left. That sounds hopeless, but a small lamp sends out 10¹⁷ photons per second, and detectors count single ones.

With blue light it is over after about a third of a millimetre. That is why a blue lamp shows the surface and a deep red one looks inside. [[jacques2013]]

The choice of colour is therefore always the first question. If you want to hit the skin, take blue or green. If you want to get below it, take light just beyond the red.''', ('depth', 'Choose tissue and colour.', 'The blue curve shows how much light is left at which depth.')),
 ('A Sunshade Thinner Than a Hair', '''
Melanin sits in the outermost layer of skin, which is only about a twentieth of a millimetre thick. There, small brown grains lie like caps over the nuclei of the cells and protect the DNA from ultraviolet light. Everybody has about the same number of cells that produce it. What differs is how many grains they make and how large these are.

Melanin swallows blue most and infrared least, but it swallows <strong>all</strong> colours. Light that is to look at the blood must pass through this layer <strong>twice</strong>. On very dark skin only about 40 per cent of red light survives, and of infrared about 75.

If one knows this, one can take it into account. For a long time it was hardly tested. In 2020 doctors in Michigan compared finger clips with blood samples: a dangerous lack of oxygen was missed almost three times as often in Black as in white patients. [[sjoding2020]] Cameras, sensors for the pulse in watches and programs that judge moles have had the same trouble.

Physics does not force this error. It arises when one tests on only a part of humanity.''', ('skin', 'Twice through the melanin.', 'How much of each colour comes back?')),
 ('Why Veins Look Blue', '''
Blood in the veins is dark red, never blue. And yet you see blue lines on your arm. What is going on?

A vein lies about a millimetre below the surface. <strong>Blue</strong> light does not get that far: it is scattered back before that, above the vein as well as next to it. <strong>Red</strong> light gets down to the vein and is partly swallowed there. So over the vein a little red is missing. The blue stays as it is.

Is the vein then blue? If one measures it, hardly. The skin over it still sends back more red than blue, only less red than its surroundings. The rest is done by the <strong>eye</strong>, which judges each colour by comparison with its neighbours. That is what the study of 1996 showed. [[kienle1996]]

If the vessel lies right at the surface, blue light is swallowed as well, and it looks red. Look at the white of your eye in the mirror.''', ('vein', 'A vein under the skin.', 'Move it up and down and compare the colours.')),
 ('And Then?', '''
Where does the swallowed light go? Energy is not lost. Three things can happen, and each opens up a chapter of medicine.

Mostly it turns into <strong>heat</strong>. With a strong flash one can destroy a vessel or a hair without burning the skin. Sometimes the molecule throws the energy back as light of a <strong>different colour</strong>: then it glows. And sometimes it starts a <strong>chemical reaction</strong>, as in the eye, in a leaf or in the skin of a newborn baby under a blue lamp. Glowing comes up in <a href="the-tumour-that-glows.html">Part 5</a>, heat and chemistry in <a href="light-as-medicine.html">Part 9</a>.

First we make use of the window. If red light gets centimetres deep, could one look into a head with it, from outside? One can. On to <a href="a-banana-through-the-head.html">Part 3</a>.''', None)]
problems = [
 ('Blood', 'At 660 nm a centimetre of blood with oxygen swallows light with 1.7 per cm, without oxygen with 17 per cm. What share gets through 1 mm?', 'e^−0.17 = 84% and e^−1.7 = 18%. Hence bright red and dark red.'),
 ('Depth', 'Absorption 0.2 per cm, scattering 11 per cm. At what distance does light fall to 1/e?', '1/√(3 × 0.2 × 11.2) = 0.39 cm.'),
 ('Four centimetres', 'With this value: what is left after 4 cm?', 'e^−10.3 ≈ 0.00003.'),
 ('Melanin', 'Red light loses 37% on one pass through very dark skin. What is left after two passes?', '0.63² = 40%.'),
 ('Two lamps', 'Why does one need at least two colours to find the share of oxygen?', 'There are two unknowns: blood with and without oxygen. Each colour gives one equation.'),
 ('Infrared', 'Water swallows 29 per cm at 1,450 nm. What share gets through 1 mm of water?', 'e^−2.9 = 5.5%. That is how cameras see wet spots.')]
openq = [('How does one measure skin colour fairly?', 'The usual scale with six types was made for sunburn. New scales and direct measurements with light are being introduced, but there is no agreement yet.'), ('Are the two further windows worth it?', 'Detectors for 1,100 to 1,700 nanometres are expensive, but pictures from there are sharper. Dyes that are safe for people are still rare.'), ('How much water is in there?', 'Water content betrays swelling and tumours. One can measure it with light at 970 nanometres, but only near the surface.')]
tryit = [('Torch and finger.', 'With a phone display show full red, then green, then blue, and press a finger on it in the dark. Which one shines through?'), ('Look for veins.', 'Look at the inside of your wrist through a red and a blue sheet of plastic. Through which one do you see the veins better?'), ('Compare blue.', 'Photograph a vein and read off the colour values in an image program. Is there really more blue than red?'), ('Remote control.', 'The lamp of a remote control shines at about 940 nm. Your phone camera can often see it. Does it also shine through your finger?')]
myths = [('Blood in the veins is blue.', 'It is dark red. The blue arises from skin, depth and comparison.'), ('Dark skin has more cells that make pigment.', 'The number is about the same. They make more and larger grains.'), ('Infrared goes through everything.', 'Beyond 950 nanometres water swallows it.'), ('The deeper the better.', 'Whoever wants to treat or see the surface needs light that does not get deep.')]
keys = ['Haemoglobin, melanin and water swallow most of the light in the body.', 'Between 650 and 950 nanometres a window is open.', 'How deep light gets depends on absorption and scattering together.', 'Melanin dims every measurement, so devices must be tested on all skin colours.', 'Veins look blue because red is missing above them.']
quiz_intro = 'Ten quick questions on absorption.'
people = [
 ('Felix Hoppe-Seyler', '1825–1895<br>Germany', 'The dark bands of blood in the spectrum (1862)', 'Gave haemoglobin its name.'),
 ('George Stokes', '1819–1903<br>Ireland and England', 'Two states of the blood pigment (1864)', 'Showed that oxygen changes the colour of blood back and forth.'),
 ('Glenn Millikan', '1906–1947<br>United States', 'A device on the ear for pilots (1940s)', 'Coined the word oximeter.'),
 ('Alwin Kienle', 'Germany', 'Why veins look blue (1996)', 'Measured and calculated light in skin with colleagues in Canada and Germany.')]
REFS = {
 'jacques2013': ref('Jacques, S. L.', 2013, 'Optical properties of biological tissues: a review', '<em>Physics in Medicine and Biology</em>, 58: R37–R61.'),
 'sjoding2020': ref('Sjoding, M. W., Dickson, R. P., Iwashyna, T. J., Gay, S. E. &amp; Valley, T. S.', 2020, 'Racial bias in pulse oximetry measurement', '<em>New England Journal of Medicine</em>, 383: 2477–2478.'),
 'kienle1996': ref('Kienle, A., Lilge, L., Vitkin, I. A., Patterson, M. S., Wilson, B. C., Hibst, R. &amp; Steiner, R.', 1996, 'Why do veins appear blue? A new look at an old question', '<em>Applied Optics</em>, 35: 1151–1160.')}
glossary = [
 G('Chromophore', 'A molecule, or the part of a molecule, that swallows light of certain colours and so gives a substance its colour.', 'chromophores'),
 G('Optical window', 'The range of colours, from about 650 to 950 nanometres, in which light gets deepest into the body, because neither blood nor water swallows much of it.', 'therapeutic window'),
 G('Melanin', 'The brown to black pigment of skin, hair and eyes. It swallows ultraviolet and blue light most strongly.'),
 G('Haemoglobin', 'The red protein in blood cells that carries oxygen. Its colour depends on whether oxygen is bound.', 'hemoglobin')]
