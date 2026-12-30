title = 'Fooling the Eye'
summary = 'Every screen shows only red, green and blue, yet we see millions of colours. How three kinds of cone in the eye make this trick possible, and what a screen can never show.'
stand = 'On 17 May 1861 James Clerk Maxwell projected three black-and-white pictures of a tartan ribbon onto a screen in London, each through a coloured filter. The audience saw the ribbon in colour. Every TV and phone since has used the same trick.'
tags = ['displays', 'colour', 'vision', 'light', 'physics']
glance = (
 'what colour is, why three primaries are enough, how a colour can be written as two numbers, why no screen shows every colour, and how pixels hide from the eye.',
 'no previous knowledge.',
 'four interactive figures: a light that the eye cannot tell from a screen’s mix, the map of all colours, the subpixels behind any colour and Maxwell’s ribbon in three pictures, plus six worked problems.')
sections = [
 ('A Ribbon in London', '''
On 17 May 1861 the physicist James Clerk Maxwell gave a lecture at the Royal Institution in London about colour. The photographer Thomas Sutton had taken three photographs of the same tartan ribbon, one through a <strong>red</strong> filter, one through a <strong>green</strong> one and one through a <strong>blue</strong> one. Each picture was black and white. Maxwell put each into a lantern behind the same filter and laid the three images on top of each other. The ribbon appeared in colour. [[maxwell1861]]

It was the first colour photograph ever shown. A hundred years later the chemist Ralph Evans found that it should hardly have worked: the plates of 1861 did not respond to red light at all. The red dye of the ribbon happened to reflect ultraviolet, and that stood in for the red. [[evans1961]] But the idea was right.

Look closely at any screen, with a magnifying glass or the camera of a phone, and you see Maxwell’s idea: tiny red, green and blue dots and nothing else. This series follows how such dots were made, first with electron beams, then glowing gas, liquid crystals, LEDs and organic molecules. First, though, we need to understand why three colours are enough. The answer is not in the light. It is in the eye.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a prism to the colours of the internet, 1666 to 1996.', 'The points are in order but not to scale.')),
 ('Three Kinds of Cone', '''
In 1666 Isaac Newton let sunlight fall through a prism and spread it into a band of colours. With a second prism he joined them again into white. [[newton1704]] Light, we know today, is a wave. Its <strong>wavelength</strong> runs from about 380 nanometres, which we see as violet, to about 700, which we see as deep red. But “red” is not a property of the wave. It is what the brain makes of it.

In 1802 Thomas Young guessed that the eye has only <strong>three</strong> kinds of sensor, each for a broad part of the spectrum. [[young1802]] Every colour would then be just three numbers. Hermann von Helmholtz worked out the idea fifty years later, and in 1964 two teams measured it directly. They shone light through single <strong>cones</strong>, the colour cells of the retina, and found three kinds of pigment. [[marks1964]] [[brown1964]] We call them S, M and L, for short, middle and long waves. They absorb best at about 420, 530 and 560 nanometres. [[bowmaker1980]] The eye has some six million of them, packed most tightly in the centre of vision.

Here is the consequence. Yellow light of 580 nanometres excites the L and M cones in a certain ratio. A mixture of red and green light can excite them in <strong>exactly</strong> the same ratio. The eye has no way to tell the two apart. Two lights that look the same but are made differently are called <strong>metamers</strong>. Every screen lives on them.''', ('cones', 'Pure light and a screen’s mix.', 'Pick a wavelength and how much white to mix in. The bars show what each kind of cone reports. Then let a screen copy it with its red, green and blue.')),
 ('Colour by Numbers', '''
In 1853 Hermann Grassmann wrote down simple rules for mixing light: colours add like arrows, and any colour can be matched by a mix of three fixed primaries. [[grassmann1853]] In the late 1920s William Wright and John Guild tested this on a few dozen people. Each observer looked at a split circle. One half showed a pure colour, and the observer turned three knobs for red, green and blue until the other half matched. [[wright1929]] [[guild1931]]

Something odd turned up. For many pure colours, especially blue-greens, no setting worked. The observer had to <strong>add red to the pure light</strong> instead, which is the same as using a negative amount of red. In 1931 the International Commission on Illumination, the CIE, turned these results into a standard. From it comes a famous map: the <strong>chromaticity diagram</strong>, a horseshoe. The pure colours of the spectrum lie on its curved edge. White lies in the middle. Every colour the eye can see is inside. [[cie1932]]

A screen with three primaries can only show the colours inside the <strong>triangle</strong> that its primaries span. That triangle is its <strong>gamut</strong>. Because the horseshoe is curved, no triangle of real colours can ever fill it. The standard for HDTV, Rec. 709 of 1990, covers only about a third of it. The same primaries became the sRGB colours of computers and the web in 1996. The newer standard Rec. 2020 of 2012 puts its primaries right on the edge of the horseshoe, and still covers only about two thirds of it. [[itu709]] [[itu2020]]''', ('gamut', 'The map of all colours.', 'Switch the triangles of different standards on and off and compare their sizes.')),
 ('Too Small to See', '''
A screen does not lay its red, green and blue on top of each other, as Maxwell’s lanterns did. It puts them <strong>side by side</strong>, very small. Georges Seurat painted with dots of pure colour in the 1880s, and from across the room they blur into new colours. A screen does the same with <strong>subpixels</strong>. Three subpixels make one pixel, short for “picture element”, a word that engineers at the Jet Propulsion Laboratory brought into print in 1965. [[lyon2006]]

How small is small enough? The sharpest human eye can separate two points about one <strong>arcminute</strong> apart, a sixtieth of a degree. That is a millimetre seen from about 3.4 metres. From closer, you can see the pixels. From further away, they melt.

Each subpixel can be set to one of many levels. With 8 bits there are 256 levels per colour and so 256 × 256 × 256, about <strong>16.7 million</strong> combinations. That sounds like a lot, but as we shall see in <a href="pictures-through-the-air.html">Part 3</a> and <a href="motion-brightness-and-hdr.html">Part 10</a>, it is sometimes not enough.''', ('pixels', 'The dots behind a colour.', 'Set the red, green and blue of one pixel. On the left you see what is really there, on the right what the eye makes of it from afar.')),
 ('Three Pictures Make One', '''
Maxwell needed three exposures for one colour picture. A camera today takes one, but it does the same thing. In 1976 Bryce Bayer of Kodak covered the cells of a sensor with a mosaic of tiny filters: two green, one red and one blue in every square of four. Green gets more cells because the eye takes most of its sense of sharpness from green. [[bayer1976]] Every phone camera still uses Bayer’s pattern.

So a picture travels as three pictures. The camera splits the light into red, green and blue amounts. The file stores them as numbers. The screen turns the numbers back into red, green and blue light. If all three steps agree on what “red” and “green” mean, the colours arrive right. That agreement is what the standards like Rec. 709 and sRGB are for.

The figure shows the three pictures of a tartan, as Maxwell had them. Each alone is grey. Together they are a colour image.''', ('maxwell', 'Maxwell’s ribbon.', 'Switch the red, green and blue pictures on and off.')),
 ('What Comes Next', '''
We now know the trick that every screen plays. The eye has three kinds of cone, so three colours of light, mixed in the right amounts, can stand in for almost any colour. They must be close enough together, or fast enough after each other, for the eye to blur them.

What remains is the hard part: making millions of small lights that can be switched on and off, each to the right level, many times a second. The first machine to do this was a glass bottle with no air in it and a beam of electrons inside. It ruled the living room for seventy years. We meet it in <a href="the-cathode-ray-tube.html">Part 2</a>.''', None)]
problems = [
 ('Frequency of light', 'Green light has a wavelength of 550 nm. What is its frequency? Use c = 3.0 × 10⁸ m/s.', 'f = c/λ = 3.0 × 10⁸/550 × 10⁻⁹ = 5.5 × 10¹⁴ Hz, more than half a million billion waves a second.'),
 ('Energy of a photon', 'What is the energy of one photon of 550 nm light in electronvolts? Use E = 1240/λ with λ in nm.', 'E = 1240/550 = 2.25 eV.'),
 ('Counting subpixels', 'A 4K TV has 3840 × 2160 pixels. How many subpixels is that?', '3840 × 2160 = 8,294,400 pixels, and three times that is 24,883,200 subpixels.'),
 ('Number of colours', 'How many colours can a pixel show with 10 bits for each of red, green and blue?', '2¹⁰ = 1,024 levels per colour, and 1,024³ = 1,073,741,824, about a billion colours.'),
 ('When pixels melt', 'One arcminute is 1/60 of a degree, or 2.9 × 10⁻⁴ radians. From what distance does a pixel 0.5 mm wide shrink below one arcminute?', 'd = 0.5 mm/2.9 × 10⁻⁴ = 1.7 m. From further away you cannot see it.'),
 ('Two triangles', 'The Rec. 709 primaries are at (0.64, 0.33), (0.30, 0.60) and (0.15, 0.06). What is the area of their triangle on the xy diagram? (Area = ½|(x₂ − x₁)(y₃ − y₁) − (x₃ − x₁)(y₂ − y₁)|.) The Rec. 2020 triangle has an area of 0.212.', '½|(−0.34)(−0.27) − (−0.49)(0.27)| = ½|0.0918 + 0.1323| = 0.112. Rec. 709 has 53% of the area of Rec. 2020.')]
openq = [('Do we all see the same colours?', 'About one man in twelve and one woman in two hundred have a cone that is shifted or missing. A few women may have four kinds of cone. How much that changes what they see is still being studied.'), ('How many colours can a person tell apart?', 'Estimates range from about one million to ten million. The answer depends on how one counts.'), ('Why is the chromaticity diagram so uneven?', 'Equal distances on it do not look equally different. Better maps exist, but none is perfect.')]
tryit = [('Look at your screen.', 'Put a drop of water on a phone screen, or zoom in with the camera of another phone. You will see the subpixels.'), ('Make a metamer.', 'Look at a yellow area of the screen through the magnifier. There is no yellow light in it, only red and green.'), ('Find the blind spot of colour.', 'Hold a coloured pen at the side of your vision and move it slowly inwards. Its colour appears later than its shape, because the edge of the retina has few cones.'), ('A colour top.', 'Paint a card disc in red, green and blue sectors and spin it fast on a pencil. It turns greyish white.')]
myths = [('Light itself has colour.', 'Light has a wavelength. Colour is what the brain makes of the signals of three kinds of cone.'), ('A screen can show every colour.', 'It can show only the colours inside the triangle of its primaries.'), ('Yellow on a screen is yellow light.', 'It is red and green light, which the eye cannot tell from yellow.'), ('Red, yellow and blue are the primaries of light.', 'For light the usual primaries are red, green and blue. Red, yellow and blue are an old rule for mixing paints, which works by taking light away.')]
keys = ['The eye has three kinds of cone, so three numbers describe a colour.', 'Different mixtures of light that excite the cones equally look the same. They are metamers.', 'The chromaticity diagram is a horseshoe. A screen can only show the triangle between its primaries.', 'Subpixels too small for the eye to separate blur into one colour.', 'Maxwell’s three-filter trick of 1861 is how every camera and screen still works.']
quiz_intro = 'Ten quick questions on light, colour and the eye.'
people = [
 ('Isaac Newton', '1643–1727<br>England', 'The spectrum (1666, published 1704)', 'Showed that white light is a mixture of all colours.'),
 ('Thomas Young', '1773–1829<br>England', 'Three receptors (1802)', 'Guessed that the eye needs only three kinds of sensor.'),
 ('James Clerk Maxwell', '1831–1879<br>Scotland, England', 'The first colour photograph (1861)', 'Showed that three pictures through three filters give colour.'),
 ('William Wright and John Guild', '1906–1997 and 1889–1979<br>England', 'Colour matching (1928–1931)', 'Their measurements became the CIE standard of 1931.'),
 ('Bryce Bayer', '1929–2012<br>USA', 'The colour filter mosaic (1976)', 'Every phone camera uses his pattern of red, green and blue.')]
REFS = {
 'maxwell1861': ref('Maxwell, J. C.', 1861, 'On the theory of three primary colours', '<em>Proceedings of the Royal Institution of Great Britain</em>, 3: 370–374.'),
 'evans1961': ref('Evans, R. M.', 1961, 'Maxwell’s color photograph', '<em>Scientific American</em>, 205(5): 118–128.'),
 'newton1704': ref('Newton, I.', 1704, 'Opticks: or, A Treatise of the Reflexions, Refractions, Inflexions and Colours of Light', 'Smith and Walford, London.'),
 'young1802': ref('Young, T.', 1802, 'On the theory of light and colours', '<em>Philosophical Transactions of the Royal Society of London</em>, 92: 12–48.'),
 'marks1964': ref('Marks, W. B., Dobelle, W. H. &amp; MacNichol, E. F.', 1964, 'Visual pigments of single primate cones', '<em>Science</em>, 143: 1181–1183.'),
 'brown1964': ref('Brown, P. K. &amp; Wald, G.', 1964, 'Visual pigments in single rods and cones of the human retina', '<em>Science</em>, 144: 45–52.'),
 'bowmaker1980': ref('Bowmaker, J. K. &amp; Dartnall, H. J. A.', 1980, 'Visual pigments of rods and cones in a human retina', '<em>Journal of Physiology</em>, 298: 501–511.'),
 'grassmann1853': ref('Grassmann, H.', 1853, 'Zur Theorie der Farbenmischung', '<em>Annalen der Physik</em>, 165: 69–84.'),
 'wright1929': ref('Wright, W. D.', 1929, 'A re-determination of the trichromatic coefficients of the spectral colours', '<em>Transactions of the Optical Society</em>, 30: 141–164.'),
 'guild1931': ref('Guild, J.', 1931, 'The colorimetric properties of the spectrum', '<em>Philosophical Transactions of the Royal Society A</em>, 230: 149–187.'),
 'cie1932': ref('Commission Internationale de l’Éclairage', 1932, 'Compte Rendu, 8e Session, Cambridge, septembre 1931', 'Cambridge University Press. The figures use its 2° colour matching functions, tabulated every 5 nm.'),
 'itu709': ref('International Telecommunication Union', 1990, 'Recommendation ITU-R BT.709: Parameter values for the HDTV standards for production and international programme exchange', 'Geneva. Current edition BT.709-6 (2015).'),
 'itu2020': ref('International Telecommunication Union', 2012, 'Recommendation ITU-R BT.2020: Parameter values for ultra-high definition television systems', 'Geneva.'),
 'lyon2006': ref('Lyon, R. F.', 2006, 'A brief history of “pixel”', '<em>Proceedings of SPIE</em>, 6069: 606901.'),
 'bayer1976': ref('Bayer, B. E.', 1976, 'Color imaging array', 'US Patent 3,971,065.')}
glossary = [
 G('Trichromacy', 'Seeing colour with three kinds of cone, so that every colour can be matched by a mix of three primaries.', 'trichromatic'),
 G('Metamer', 'One of two lights that look exactly alike although their spectra differ, because they excite the three kinds of cone equally.', 'metamers', 'metamerism'),
 G('Chromaticity diagram', 'The CIE map of colour without brightness, a horseshoe with the pure spectral colours on its curved edge and white in the middle.', 'chromaticity diagrams'),
 G('Colour gamut', 'The range of colours a screen or standard can show, drawn as the triangle between its primaries on the chromaticity diagram.', 'gamut', 'gamuts'),
 G('Subpixel', 'One of the red, green or blue light spots that together make a pixel of a screen.', 'subpixels')]
