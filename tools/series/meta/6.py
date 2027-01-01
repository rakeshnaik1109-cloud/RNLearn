title = 'Build a Flat Lens'
summary = 'Eleven places, eight pillars to choose from, one point to hit. Build a lens yourself, look at its focus, and see why a lens the size of a coin needs a billion pillars.'
stand = 'A lens is a conductor. It does not make any light of its own. It only sees to it that everybody arrives at the same moment.'
tags = ['metamaterials', 'metasurfaces', 'optics', 'lenses', 'photonics']
glance = (
 'how to find the right delay for each place of a lens, why arrows that line up mean brightness, what sets the size of the focus, and what it takes to make such a lens.',
 'Part 5.',
 'four interactive figures: a building set for a lens, the light behind it, rings of phase and a test of sharpness, plus six worked problems.')
sections = [
 ('Everybody Arrives Together', '''
A light wave comes straight down on a flat surface. Behind it, at a distance <em>f</em>, lies the point where all light is to meet. From the middle of the surface the way there is shortest. From the edge it is <strong>longer</strong>, by Pythagoras: √(x² + f²) instead of f.

So the light from the edge would come late. To make it arrive <strong>in step</strong>, the light in the middle has to be held back, by just the difference. That is all a lens does, whether of glass or of pillars.

For a metasurface only the <strong>remainder</strong> counts, as we saw. At each place you calculate the detour, divide it by the wavelength, throw away the whole cycles, and look in the catalogue for the pillar with that phase. Then you take the next place. Robert Williams Wood did something similar in 1898 with rings of varnish on glass.

Try it yourself.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From rings of soot to pillars of titania.', 'The points are in order but not to scale.')),
 ('Your Turn', '''
In the figure there are eleven places and eight kinds of pillar, which delay the light by 0°, 45°, 90° and so on up to 315°. At the start all are the same. What matters is the brightness at the focus.

On the right you see the reason. The light of each pillar is an <strong>arrow</strong>, whose direction shows its phase at the focus. All arrows are laid end to end. If they point all ways, they turn in a circle and get <strong>nowhere</strong>. If they all point the same way, the chain is long. The brightness is the <strong>square</strong> of its length.

Take one place after another and choose the pillar whose arrow points in the same direction as that in the middle. With eight steps you will reach about 95%, since the arrows never line up quite exactly.''', ('build', 'A lens of eleven pillars.', 'Choose a place, then a pillar, until the arrows line up.')),
 ('Behind the Lens', '''
What does the light do on its way to the focus? The figure adds up the waves of all pillars for every point in space. One sees a <strong>waist</strong>: the light becomes narrower, reaches its narrowest place at the focus and spreads out again.

The waist does not have a width of zero. Its size is set by the <strong>angle</strong> at which the outermost light comes in. The measure of this is the <strong>numerical aperture</strong> NA, the sine of this angle. The spot is about half a wavelength divided by NA wide.

For a small spot one therefore needs a <strong>wide</strong> lens or a <strong>short</strong> focal length. Both mean steep phase ramps at the edge, and according to Part 5 pillars that stand close together.''', ('beam', 'Light behind the surface.', 'Change width, focal length and wavelength.')),
 ('Rings upon Rings', '''
Seen from above, the phase forms <strong>rings</strong>. In each the delay runs through a full cycle and then starts again. In the middle the rings are wide, outside they become narrower and narrower, until at the edge there is hardly room for two pillars.

How many pillars does one need? For visible light one every 250 nanometres or so, in both directions. For a lens of 2 millimetres that is <strong>fifty million</strong>, for one of a centimetre over a billion. Nobody places them by hand.

With an electron beam, writing a lens takes hours or days. But in a chip factory a mask is copied in <strong>one</strong> flash. In this way lenses with a diameter of ten centimetres have been made on glass wafers, with almost 19 <strong>billion</strong> pillars. [[park2024]] It is the same technique that puts billions of transistors on a chip.''', ('rings', 'The pattern seen from above.', 'Change diameter and focal length and count.')),
 ('How Good Is It?', '''
In 2016 Mohammadreza Khorasaninejad and colleagues at Harvard presented lenses with an NA of 0.8 for visible light. [[khorasaninejad2016]] The pillars were of titanium dioxide, 600 nanometres high. The spot was as small as physics allows, smaller than that of a commercial microscope objective of the same NA, with which they compared it. The lens was thinner than a hair, the objective as long as a finger.

The catch: that held for <strong>one</strong> colour and for light coming <strong>straight</strong> in. The objective manages all colours and a whole field of view. What one lens of glass cannot do, seven lenses in a row can.

To see two stars separately, their spots must not run into each other. The rule for this was given by Lord Rayleigh: a distance of 0.61 λ/NA.''', ('stars', 'One point or two?', 'Change NA, wavelength and distance.')),
 ('In the Drawer and in the Pocket', '''
Flat lenses can already be bought, mostly built into something else. In <strong>smartphones</strong> metasurfaces sit in the sensor that measures distances to a face: a module with a single colour of infrared light, where their weakness does not matter. Further uses are in lasers, in endoscopes, and on the tips of glass fibres.

Glass is not obsolete. A cheap plastic lens costs a few cents and works for all colours. A flat lens pays if space is <strong>tight</strong>, if one element is to do <strong>several jobs</strong>, or if it is to be made together with the chip.

But why does it not simply replace the camera lens in your telephone? Because of the rainbow. On to <a href="the-trouble-with-colour.html">Part 7</a>.''', None)]
problems = [
 ('Detour', 'Focal length 100 µm, place 20 µm from the axis. How much longer is the way?', '√(100² + 20²) − 100 = 1.98 µm.'),
 ('Phase', 'How many cycles is that at 550 nm, and which phase is left over?', '3.60 cycles: 0.60 × 360° = 216°.'),
 ('NA', 'A lens is 2 mm wide and has a focal length of 1 mm. What is its NA?', 'sin(arctan(1/1)) = 0.71.'),
 ('Spot', 'How wide is the spot at 550 nm?', 'About 550/(2 × 0.71) = 390 nm.'),
 ('Counting', 'How many pillars at a spacing of 250 nm fit on a round lens of 1 cm?', 'π × (20,000)² = 1.3 × 10⁹.'),
 ('Two stars', 'How close may two stars be for a telescope with a lens 10 cm wide at 550 nm?', '1.22 × 550 × 10⁻⁹/0.1 = 6.7 × 10⁻⁶ rad = 1.4 arcseconds.')]
openq = [('How do you get a large field of view?', 'With a diaphragm in front or with two metasurfaces one after the other. The best compromise depends on the purpose.'), ('How are billions of pillars designed?', 'The pattern of a lens of some centimetres is a file of terabytes. People use its symmetry and tricks borrowed from chip design.'), ('Will it ever be cheaper than plastic?', 'Pressing with a stamp makes patterns very cheaply. Whether quality and lifetime are enough is being tested.')]
tryit = [('Measure a magnifying glass.', 'Form an image of the Sun’s light on paper (not near anything that burns, and never look at the Sun). How large is the spot?'), ('Add arrows.', 'Lay ten matches end to end, each turned a little. How long is the chain as the crow flies?'), ('Count rings.', 'How many rings does a plastic Fresnel lens have per centimetre at the edge?'), ('Compare.', 'Look up the height of the camera bump on your telephone. How much of it is glass, how much air?')]
myths = [('A flat lens needs no space.', 'The layer is thin, but the distance to the image remains.'), ('Metalenses are sharper than any glass lens.', 'Both have the same limit λ/NA.'), ('The pillars must be made one after another.', 'In a factory all are exposed at once.'), ('They are only laboratory toys.', 'They have sat in mobile telephones since about 2022.')]
keys = ['A lens makes all ways take equally long.', 'At each place one chooses the pillar with the right phase.', 'Arrows that line up mean brightness.', 'The spot is about λ/(2 NA) wide.', 'Large lenses need billions of pillars, made as chips are.']
quiz_intro = 'Ten quick questions on the flat lens.'
people = [
 ('Robert W. Wood', '1868–1955<br>United States', 'Phase zone plate (1898)', 'Also exposed false “N-rays” with a clever trick.'),
 ('Lord Rayleigh', '1842–1919<br>England', 'When are two points separate? (1879)', 'Nobel Prize 1904 for discovering argon.'),
 ('Mohammadreza Khorasaninejad', 'Iran, United States', 'Metalens for visible light (2016)', 'Later worked on it in industry.'),
 ('Federico Capasso', 'Italy, United States', 'Flat optics', 'His group made the lens of ten centimetres, too.')]
REFS = {
 'khorasaninejad2016': ref('Khorasaninejad, M. et al.', 2016, 'Metalenses at visible wavelengths: Diffraction-limited focusing and subwavelength resolution imaging', '<em>Science</em>, 352: 1190–1194.'),
 'park2024': ref('Park, J.-S. et al.', 2024, 'All-glass 100 mm diameter visible metalens for imaging the cosmos', '<em>ACS Nano</em>, 18: 3187–3198.')}
glossary = []
