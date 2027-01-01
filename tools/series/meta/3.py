title = 'The Perfect Lens'
summary = 'The finest details of an object never reach a lens: they die out within a fraction of a wavelength. In 2000 John Pendry showed that a plain sheet of silver can bring them back. What came of it.'
stand = 'Every microscope loses something on the way, and no polishing helps. The lost details are not blurred. They never set out.'
tags = ['metamaterials', 'optics', 'microscopy', 'lenses', 'photonics']
glance = (
 'why ordinary lenses have a limit, what evanescent waves carry, how a slab with a negative index focuses and amplifies, and what silver films and hyperlenses really achieve.',
 'Part 2.',
 'four interactive figures: a flat lens made of rays, a dying wave brought back to life, two lines that merge and a fan of layers, plus six worked problems.')
sections = [
 ('What Gets Lost', '''
In 1873 Ernst Abbe found that a microscope cannot separate details finer than about <strong>half a wavelength</strong>, however good its glass is. Why?

Every object can be imagined as a sum of <strong>gratings</strong>, coarse and fine ones. Coarse gratings send their light off in slanting beams that a lens can collect. But if a grating is finer than the wavelength, there is <strong>no angle</strong> at which a beam would fit. Its light stays at the surface and dies away: an <strong>evanescent wave</strong>. After one wavelength practically nothing is left.

So the fine details are there, but only <strong>very close</strong> to the object. A lens a millimetre away knows nothing of them. If one wants them, one must either go very near or <strong>amplify</strong> them on the way.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From Abbe’s limit to silver films.', 'The points are in order but not to scale.')),
 ('A Window That Focuses', '''
First the easy half. Take a plate with the index <strong>−1</strong>. Every ray bends at the surface to exactly the same angle, but to the other side. All rays from a point meet again <strong>inside</strong> the plate, run apart, bend once more at the back, and meet a second time <strong>behind</strong> it.

A flat plate as a lens, with no curved surface and no axis! Veselago had drawn this picture already in 1967. It is not a lens in the usual sense: it does not magnify and cannot collect parallel light from a star. It simply <strong>shifts</strong> the picture, by twice the thickness of the plate.

If the index is not quite −1, the rays no longer meet at one point. And an object further away than the plate is thick gets no image at all.''', ('slab', 'Rays through a flat plate.', 'Change the index and the distance of the object.')),
 ('Bringing Back the Dying', '''
Now the surprise. In 2000 Pendry asked what such a plate does with evanescent waves. [[pendry2000]] He expected nothing. The calculation said: it <strong>amplifies</strong> them. Just as they fade outside, they grow inside, and behind the plate they arrive at the image with exactly their <strong>old strength</strong>. The image would be perfect.

Where does the energy come from? None is needed. An evanescent wave carries no energy along. What builds up is a <strong>resonance</strong> at the back surface, as when you push a swing gently for a long time.

And that is where the trouble lies. The finer the detail, the more strongly the resonance has to build up, and the more a tiny <strong>loss</strong> disturbs it. In practice there is always a finest detail that still gets through. It depends on the thickness, and only logarithmically on the loss. A perfect lens does not exist, but a better one does.''', ('grow', 'A fading wave in front of, in and behind the plate.', 'Change fineness and loss.')),
 ('The Silver Film', '''
Pendry also noticed that very close to the object ε alone is enough, and that <strong>silver</strong> has ε = −1 for ultraviolet light. So a simple silver film should already work, if it is thin enough.

In 2005 Nicholas Fang, Xiang Zhang and colleagues in Berkeley tried it. [[fang2005]] They took a mask with fine lines and the word <strong>NANO</strong>, a film of silver 35 nanometres thick, and light of 365 nanometres. In the photoresist behind it lines appeared <strong>60 nanometres</strong> wide, a sixth of the wavelength. With plastic instead of silver the lines were far broader.

But: the image is just behind the film, as <strong>small</strong> as the original, and the whole arrangement is thinner than a wavelength. One cannot look at it with the eye. It is a contact print, not a microscope.''', ('image', 'Two lines side by side.', 'Move them together and compare with and without silver.')),
 ('The Hyperlens', '''
So one would have to enlarge the fine details <strong>before</strong> they fade, until they are coarser than half a wavelength. Then an ordinary microscope can take over.

This is done by a fan of curved layers, silver and an oxide in turn. According to <a href="atoms-you-can-design.html">Part 1</a> such a stack is metal in one direction and glass in the other: <strong>hyperbolic</strong>. In it there is no finest detail. Every pattern travels, straight outward along the radius. And since the circles grow outward, the pattern grows too.

In 2007 Zhaowei Liu and colleagues in Berkeley separated two lines <strong>130 nanometres</strong> apart in this way and saw the picture in an ordinary microscope at 365 nanometres. [[liu2007]] Magnification about two.''', ('fan', 'From fine to coarse.', 'Change inner and outer radius and the distance of the lines.')),
 ('A Sober Balance', '''
Did superlenses change microscopy? Honestly: <strong>hardly</strong>. The object has to touch the lens, the field of view is tiny, and light is lost. Meanwhile chemists and physicists got round Abbe’s limit in quite different ways, with molecules that light up one after another (see <a href="../series/seeing-the-very-small-series.html">Seeing the Very Small</a>).

But the idea lives on. In lithography for chips, in sensors and in magnetic resonance imaging, where the waves are metres long and the lens lies in the near field anyway.

And the calculation had a consequence nobody expected. If a plate can shift a picture as if the space in between were <strong>not there</strong>, one can think of a material as a <strong>distortion of space</strong>. And then one can also make space go round something. On to <a href="the-art-of-hiding.html">Part 4</a>.''', None)]
problems = [
 ('Abbe', 'What is the finest detail a microscope with NA = 1.4 can separate with light of 500 nm?', 'λ/(2 NA) = 179 nm.'),
 ('Fading', 'A grating with a 100 nm period in air, light of 365 nm. The field falls as e^(−κz) with κ = 2π√(1/100² − 1/365²) per nm. What is left after 50 nm?', 'κ = 0.0604 per nm: e^(−3.0) = 5%.'),
 ('Where is the image?', 'A plate with n = −1 is 5 cm thick, the object 3 cm in front. Where is the image?', '5 − 3 = 2 cm behind the plate.'),
 ('Amplified', 'By what factor must the plate amplify the field of the second problem if it is 50 nm thick?', 'By the factor e^(+3.0) = 20 inside.'),
 ('Limit from loss', 'The finest detail is about 2πd/ln(2/δ). What is it for d = 35 nm and a loss of δ = 0.3?', '220 nm/ln 6.7 = 220/1.9 = 116 nm period, so lines of 58 nm.'),
 ('Hyperlens', 'Inner radius 240 nm, outer radius 740 nm. How far apart are two lines outside that are 130 nm apart inside?', '130 × 740/240 = 400 nm. An ordinary microscope can separate that.')]
openq = [('Can the losses be compensated for?', 'With gain media there have been attempts. In 2023 a method was shown that compensates afterwards, by combining measurements at many frequencies.'), ('Are there better materials than silver?', 'Silicon carbide and boron nitride in the infrared have sharper resonances and smaller losses.'), ('What would be the killer application?', 'None has been found. Perhaps it will be lithography, perhaps sensing.')]
tryit = [('Abbe with a CD.', 'The tracks of a CD are 1.6 µm apart, of a DVD 0.74 µm. Look at a lamp in both. Why are the DVD’s colours further apart?'), ('Evanescent in the glass.', 'Hold a glass of water and look from above at your finger pressed on the outside. Where the ridges touch, you see them: near field.'), ('Push a swing.', 'With small pushes at the right beat you get a large swing. What does friction do to it?'), ('Draw the plate.', 'With ruler and protractor draw three rays through a plate with n = −1.')]
myths = [('A superlens replaces a microscope.', 'It gives a picture of equal size right behind the film.'), ('Evanescent waves transport energy through the lens.', 'They carry none. What grows is a resonance.'), ('With better silver the lens would be perfect.', 'The limit improves only with the logarithm of the loss.'), ('Abbe’s limit was disproved.', 'It holds for the far field. Superlenses work in the near field.')]
keys = ['Details finer than half a wavelength stay close to the object.', 'A plate with index −1 focuses without curvature.', 'It brings fading waves back by resonance.', 'Silver films have copied lines of 60 nm with light of 365 nm.', 'A hyperlens enlarges the details before they fade.']
quiz_intro = 'Ten quick questions on the perfect lens.'
people = [
 ('Ernst Abbe', '1840–1905<br>Germany', 'The limit of the microscope (1873)', 'Built up the company of Carl Zeiss and gave it to a foundation.'),
 ('John Pendry', 'United Kingdom', 'The perfect lens (2000)', 'Said that he had first searched for the mistake in his calculation.'),
 ('Nicholas Fang', 'China, United States', 'The silver superlens (2005)', 'Later made lenses for ultrasound under water.'),
 ('Zhaowei Liu', 'China, United States', 'The hyperlens (2007)', 'First picture of sub-wavelength lines in a normal microscope.')]
REFS = {
 'pendry2000': ref('Pendry, J. B.', 2000, 'Negative refraction makes a perfect lens', '<em>Physical Review Letters</em>, 85: 3966–3969.'),
 'fang2005': ref('Fang, N., Lee, H., Sun, C. &amp; Zhang, X.', 2005, 'Sub-diffraction-limited optical imaging with a silver superlens', '<em>Science</em>, 308: 534–537.'),
 'liu2007': ref('Liu, Z., Lee, H., Xiong, Y., Sun, C. &amp; Zhang, X.', 2007, 'Far-field optical hyperlens magnifying sub-diffraction-limited objects', '<em>Science</em>, 315: 1686.')}
glossary = [
 G('Hyperlens', 'A curved stack of metal and glass layers that enlarges details finer than the wavelength until a microscope can see them.', 'hyperlenses')]
