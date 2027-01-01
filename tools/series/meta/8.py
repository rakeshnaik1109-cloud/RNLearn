title = 'Holograms and Painted Light'
summary = 'A speck of pillars projects a picture onto the wall. Turn a filter and another appears. Colours without a drop of dye, and glass that no longer reflects. What surfaces can do beyond lenses.'
stand = 'A photograph stores where it is bright. A hologram stores how the waves swing. From that the light builds the picture anew, each time.'
tags = ['metamaterials', 'metasurfaces', 'holography', 'colour', 'photonics']
glance = (
 'how a seemingly random pattern becomes a picture, how one surface can hold two of them, how tiny pillars make colours that do not fade, and what moths know about reflections.',
 'Parts 5 and 6.',
 'four interactive figures: a hologram that is calculated step by step, a picture with two faces, colours from the spacing and a vanishing reflection, plus six worked problems.')
sections = [
 ('Gabor’s Idea', '''
In 1947 the Hungarian-British engineer Dennis Gabor was waiting for a tennis court, as he later told it, when he thought of a solution to a problem with electron microscopes. One should record not only the <strong>brightness</strong> of a wave but also its <strong>phase</strong>. Then one could calculate or play back the whole wave, and with it the picture.

The laser made his idea famous in the 1960s. Since then holograms have been burnt into films that look like grey fog. Only laser light makes the object appear behind them.

With a metasurface one can leave out the object. A computer works out the phase pattern that would produce the picture, and for each place the <strong>pillar</strong> with that phase is taken from the catalogue. A single grain of such a surface can project a picture a metre wide.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From grey fog to forests of pillars.', 'The points are in order but not to scale.')),
 ('Working Backwards', '''
How do you find the pattern? The way from the surface to the wall is easy to calculate: it is a <strong>Fourier transform</strong>. Backwards it is difficult, for there is a condition: pillars can change the phase but not the <strong>brightness</strong>. It is the same everywhere on the surface.

In 1972 Ralph Gerchberg and Owen Saxton found a method that is almost childishly simple. [[gerchberg1972]] Guess a pattern. Calculate the picture on the wall. Replace its brightness by the one you want but <strong>keep</strong> its phase. Calculate back. Replace the brightness on the surface by a uniform one, but keep the phase. Start again.

With every round the picture gets better. In the end a pattern is there that no human being could make head or tail of. Try it.''', ('gs', 'A picture from a pattern.', 'Run round after round.')),
 ('Two Pictures in One', '''
A pillar with a round cross-section treats all light alike. An <strong>oval</strong> one has two widths, and so two delays: one for light swinging along, one for light swinging across. Both can be chosen freely. So every place can carry <strong>two</strong> phases, and the surface two complete pictures.

If you light it with one polarisation, you see one picture. If you turn a filter by 90°, you see the <strong>other</strong>. In between both are mixed. In 2015 Amir Arbabi, Andrei Faraon and colleagues at Caltech showed full control of phase <strong>and</strong> polarisation with such silicon pillars. [[arbabi2015]]

One can use it for more than tricks. A camera that sorts light by polarisation sees scratches, tension in glass or ice on a road. Until now this has needed moving parts or several sensors. One layer of pillars does it in passing. And for banknotes such surfaces are hard to copy.''', ('faces', 'A surface with two faces.', 'Turn the filter.')),
 ('Colour Without Dye', '''
The blue of a morpho butterfly contains no blue pigment. Its scales have <strong>fine ribs</strong> that reflect just this colour. With rows of pillars this can be done on purpose: the spacing decides which wavelength finds a resonance, and this is thrown back. Spacing 260 nanometres: blue. 380: red.

Each pixel can be smaller than the wavelength. That gives pictures with a <strong>hundred thousand dots per inch</strong>, which is as fine as light allows at all. In 2012 a group in Singapore printed a well-known portrait on a square of 50 micrometres, half the width of a hair. [[kumar2012]]

And such colours do <strong>not fade</strong>, since there is no dye that could decay. Their drawback: they are fairly expensive, and they often change with the angle of view.''', ('dye', 'Colour from spacing.', 'Change the spacing and the sharpness of the resonance.')),
 ('What the Moth Knows', '''
Moths fly by night and have eyes that do not <strong>shine</strong>. Every reflection would betray them and waste light. Under the microscope their eyes are covered with tiny cones, about 200 nanometres apart.

To light these cones look like a material that begins as <strong>air</strong> and gets gradually denser. There is no boundary at which something could be reflected. An ordinary coating on spectacles works by <strong>interference</strong> and is perfect only for one colour. The moth’s method works for all.

It is now used on lenses, screens and solar cells. Here too the structure is finer than the wave, so that it sees only the average. We are back at Part 1.''', ('moth', 'Reflection of a glass surface.', 'Let the cones grow.')),
 ('From Hand to Machine', '''
Lens, hologram, filter, coating: in each case we chose the pattern by a <strong>rule</strong>. A phase from the catalogue, one pillar per place, no regard for the neighbours.

But who says that pillars are the best form? Why not crooked ones, or shapes that nobody has thought of? One could simply tell the computer <strong>what</strong> the light is to do and leave the rest to it. The results look strange, and they are often better than ours. On to <a href="let-the-computer-draw.html">Part 9</a>.''', None)]
problems = [
 ('How large is the picture?', 'Pillars stand 300 nm apart, light of 633 nm. Up to what angle can the hologram send light?', 'sin θ = λ/(2p) = 1.06 is more than 1: in all directions up to 90°.'),
 ('Pixels', 'A surface has a side of 0.3 mm. How many pillars at a spacing of 300 nm are there?', '1,000 × 1,000 = 1 million.'),
 ('Filter', 'A filter is turned by 30° from the position for picture A. What shares do A and B have?', 'cos² 30° = 75% and 25%.'),
 ('Dots per inch', 'Pixels 250 nm apart: how many per inch (25.4 mm)?', '101,600.'),
 ('One coating', 'Which index and thickness must a perfect single coating on glass (1.5) have for 550 nm?', '√1.5 = 1.22 and λ/(4n) = 112 nm. Magnesium fluoride with 1.38 comes close.'),
 ('Window', 'Each surface of a glass pane reflects 4%. How much is that for triple glazing?', 'Six surfaces: 1 − 0.96⁶ = 22% (without counting multiple reflections).')]
openq = [('Can holograms move?', 'For a film every pillar would have to be switchable. With liquid crystals in pixels of a few micrometres it works, with pillars finer than the wave only in the laboratory.'), ('How many pictures fit into one surface?', 'With polarisation, colour, angle and twist several tens have been shown. Each costs brightness or sharpness.'), ('Can colours be seen equally from all sides?', 'Butterflies do it with a touch of disorder. People are learning it from them.')]
tryit = [('The hologram on a card.', 'Look at the hologram on a banknote or bank card under a lamp and turn it. Where does it change colour?'), ('Two polarisers.', 'Look through polarised sunglasses at your telephone and turn your head.'), ('Without dye.', 'Look for colours without pigment: soap bubbles, beetles, mother-of-pearl, pigeon’s neck. Do they change with the angle?'), ('Ghost in the window.', 'Count the reflections of a candle in a double-glazed window at night.')]
myths = [('A hologram is any picture that floats.', 'Many stage “holograms” are only a reflection in a slanting sheet.'), ('The pattern of a hologram resembles the picture.', 'It looks like noise, and every part of it contains the whole.'), ('Structural colours are only found in animals.', 'They are also in soap films, oil and modern car paints.'), ('An antireflection coating swallows light.', 'It lets more through.')]
keys = ['A hologram stores the phase of a wave.', 'The pattern is found by calculating back and forth.', 'Oval pillars can carry two pictures.', 'The spacing of pillars can make colours that do not fade.', 'A gradual transition does away with reflection for all colours.']
quiz_intro = 'Ten quick questions on painted light.'
people = [
 ('Dennis Gabor', '1900–1979<br>Hungary, United Kingdom', 'Holography (1947)', 'Nobel Prize 1971, after the laser had made it famous.'),
 ('Emmett Leith', '1927–2005<br>United States', 'Holograms with lasers (1960s)', 'With Juris Upatnieks, pictures of a toy train.'),
 ('Joel Yang', 'Singapore', 'Printing at the limit of light (2012)', 'Also prints structures in three dimensions.'),
 ('Andrei Faraon', 'Romania, United States', 'Phase and polarisation together (2015)', 'Professor at Caltech.')]
REFS = {
 'gerchberg1972': ref('Gerchberg, R. W. &amp; Saxton, W. O.', 1972, 'A practical algorithm for the determination of phase from image and diffraction plane pictures', '<em>Optik</em>, 35: 237–246.'),
 'kumar2012': ref('Kumar, K. et al.', 2012, 'Printing colour at the optical diffraction limit', '<em>Nature Nanotechnology</em>, 7: 557–561.'),
 'arbabi2015': ref('Arbabi, A., Horie, Y., Bagheri, M. &amp; Faraon, A.', 2015, 'Dielectric metasurfaces for complete control of phase and polarization with subwavelength spatial resolution and high transmission', '<em>Nature Nanotechnology</em>, 10: 937–943.')}
glossary = [
 G('Gerchberg–Saxton algorithm', 'A method that finds the phase pattern for a wanted picture by calculating back and forth.')]
