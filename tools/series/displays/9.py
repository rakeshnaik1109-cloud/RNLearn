title = 'The Screen in Your Pocket'
summary = 'A phone screen must feel a finger, survive a fall, look sharp at 30 cm, stay readable in sunshine, save battery and lately even fold. The physics behind each of these jobs.'
stand = 'On 9 January 2007 a phone was shown in San Francisco that had almost no buttons. Its whole front was glass, and you worked it with your fingers. Within a few years nearly every phone looked like that, and the screen had become the device.'
tags = ['displays', 'phones', 'touchscreens', 'glass', 'OLED']
glance = (
 'how a grid of electrodes feels a finger, why phone glass is under stress on purpose, how sharp a screen needs to be, why sunlight washes a screen out, and how phones save power and fold.',
 'Parts 1, 6 and 8.',
 'four interactive figures: a finger on a touch grid, the sharpness that the eye can see, a screen in sunshine and glass that bends, plus six worked problems.')
sections = [
 ('A Slab of Glass', '''
The first phones with touchscreens appeared long before 2007. IBM’s Simon of 1994 had a screen that you pressed with a pen. The phones of the early 2000s had small screens and many keys. What changed in 2007 was that the screen took over the <strong>whole front</strong> and was worked with bare fingers, several at once.

That needed many technologies at once: a touch sensor clear enough to put in front of the picture, glass tough enough to be carried in a pocket with keys, pixels small enough to show text sharply at reading distance, enough brightness to compete with the sun, and a display efficient enough to run for a day on a small battery. Each of these is a piece of physics in its own right.

Today the screen of a typical phone is an OLED, as in <a href="pixels-that-make-their-own-light.html">Part 8</a>, with a touch sensor built into it, under a sheet of chemically strengthened glass less than a millimetre thick. This part takes them one at a time.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From an air traffic control screen to the folding phone, 1965 to 2020.', 'The points are in order but not to scale.')),
 ('Feeling a Finger', '''
In 1965 Eric Johnson at the Royal Radar Establishment in Malvern, England, described a screen for air traffic controllers that felt the touch of a finger through changes in <strong>capacitance</strong>. [[johnson1965]] In 1973 Frank Beck and Bent Stumpe at CERN built capacitive touch panels for the control room of a new particle accelerator. [[beck1973]] A different kind, in which a press brings two conducting films into contact, was invented by Samuel Hurst in Kentucky in the early 1970s and was common on pen-based devices until the 2000s. [[hurst1972]]

A phone uses <strong>projected capacitance</strong>. Two sets of transparent electrodes, usually of indium tin oxide, run across and down the screen, a few millimetres apart. Where they cross, each pair forms a small capacitor. The phone sends a pulse along one line and measures how much charge arrives on each crossing line. A finger is a conductor connected to a large body. It steals part of the electric field between the electrodes, and the charge at the crossings near it falls by a few per cent.

The grid is coarse, perhaps 4 to 5 millimetres between lines, but the finger affects several crossings at once. By weighing how much each one changed, the phone finds the centre of the touch to within a fraction of a millimetre. And because every crossing is measured separately, it sees <strong>several fingers</strong> at the same time. The whole grid is read a hundred or more times a second.''', ('touch', 'A finger on the grid.', 'Move the finger. The grid measures the drop in charge at each crossing and works out where the finger is.')),
 ('Sharp Enough', '''
In June 2010 Apple introduced a phone screen with 326 pixels per inch and called it a Retina display, claiming that at a normal viewing distance the eye could no longer see the pixels. [[apple2010]] The idea goes back to Herman Snellen, who in 1862 designed his eye chart so that a normal eye could just read letters whose strokes were one <strong>arcminute</strong> wide. [[snellen1862]]

What matters is not pixels per inch but pixels per <strong>degree</strong> of vision. At 30 centimetres, one degree covers about 5.2 millimetres of the screen, and 326 pixels per inch put about 67 pixels into it. A normal eye resolves about 60 per degree, a sharp young eye up to about 90 or more. So the claim was roughly right for an average eye, and phone makers later went to 400 and 500 pixels per inch for good measure.

For a TV the same rule gives the right distance. A 4K TV 55 inches across has about 80 pixels per inch, which looks smooth from about 1.1 metres. From the sofa at 3 metres, many people cannot see the difference between 4K and HD at that size. For headsets the screen is close to the eye behind a lens, and even 3,000 pixels per inch give only about 30 to 40 pixels per degree.''', ('ppi', 'Can you see the pixels?', 'Choose a device, its pixels per inch and how far away it is.')),
 ('Readable in Sunshine', '''
A screen does not only make light, it also <strong>reflects</strong> the light around it. Indoors the light falling on a phone is perhaps 300 to 500 lux, outdoors under clouds about 10,000 and in direct sun up to about 100,000. A screen that reflects 5 per cent of 100,000 lux sends back about 1,600 candelas per square metre, more than many screens can produce.

What we see is the screen’s own light plus the reflection. On a white pixel and a black pixel the reflection is the same, so it fills in the black and lowers the <strong>contrast</strong>. A screen with a contrast of a million to one in a dark room can fall to 2 to 1 in sunshine.

Phone makers fight on two fronts. They reduce reflection with anti-reflection coatings and, on OLEDs, a <strong>circular polariser</strong> that stops light reflected by the metal inside from getting out again. And they push brightness: phone screens that reached 500 candelas per square metre in 2010 reach 2,000 to 3,000 outdoors today, for short bursts. Bright screens cost battery, which brings us to power.''', ('sun', 'A screen in sunshine.', 'Change the light around you, the screen’s brightness and how much it reflects.')),
 ('Every Milliwatt', '''
In most phones the screen is the largest single user of power while it is on. An OLED uses power for each lit subpixel, so dark pictures and dark mode save energy, and an all-white page costs the most. An LCD uses nearly the same power for any picture, because its backlight is always on.

Driving the screen costs power too. Every refresh charges the long row and column wires of the panel. Since about 2018, watches and then phones have used <strong>LTPO</strong> panels, which combine polysilicon transistors with oxide transistors that leak almost nothing. A still picture can then be held for up to a second without refreshing, and the refresh rate rises to 120 per second only while the picture moves. This is what made always-on clock faces practical.

Even the colour of the light matters. Green light looks brightest for the energy spent, blue least, which is one reason why white pixels are the most costly and blue subpixels are made largest.''', None),
 ('Glass That Bends', '''
Glass is very strong in principle, but tiny scratches on its surface concentrate stress, and a crack that starts there runs through the whole sheet. In 1962 Corning started a project to make glass that would not break this way. They dipped it in molten <strong>potassium nitrate</strong> at about 400 °C. Potassium ions swap places with the smaller sodium ions in the surface, crowd it, and put a thin outer layer under <strong>compression</strong>. A crack now has to overcome that squeeze before it can grow. [[varshneya2010]] The glass found few uses until 2007, when Corning revived it as Gorilla Glass for phones.

Bending is the next problem. When a sheet bends, its outer surface is stretched by a strain of thickness divided by twice the bending radius. A 0.5-millimetre cover glass bent around a radius of 2 millimetres would be stretched by 12 per cent, far beyond what any glass survives. Folding phones, the first sold in 2018 and 2019, therefore used a plastic film on top. In 2020 the first <strong>ultra-thin glass</strong>, about 30 micrometres thick, appeared on a folding phone. At that thickness the strain at a 2-millimetre radius is under 1 per cent, and strengthened glass can survive it many thousands of times.

The OLED itself bends well, because its layers are so thin, and it sits on plastic instead of glass. The engineering challenge is to put the most fragile layers in the middle of the stack, where bending stretches them least.''', ('bend', 'How far can glass bend?', 'Choose the thickness of the glass and the radius of the fold.')),
 ('What Comes Next', '''
We have now met the screens that people actually use. But screens are judged not only on still pictures. How smoothly do they show motion? Do they flicker in a way that some eyes notice? How bright can they get, and how should a film made for a dark cinema look on a screen as bright as a window?

These are questions of time and brightness rather than of materials. They are the subject of <a href="motion-brightness-and-hdr.html">Part 10</a>.''', None)]
problems = [
 ('Pixels per degree', 'One degree at distance d covers d × tan 1° = 0.01745 d. How many pixels per degree does a 460 ppi phone give at 30 cm (11.8 in)?', '0.01745 × 11.8 in = 0.206 in, times 460 = 95 pixels per degree, more than most eyes can resolve.'),
 ('The Retina distance', 'At what distance does a 326 ppi screen give exactly 60 pixels per degree?', 'd = 60/(326 × 0.01745) = 10.5 inches, about 27 cm.'),
 ('Reflected light', 'A screen reflects 4% of 50,000 lux sunlight. The reflected luminance is R × E/π. How large is it?', '0.04 × 50,000/3.14 = 640 cd/m².'),
 ('Contrast in the sun', 'Using the last answer, what is the contrast of a 1,000 cd/m² screen whose black is 0?', '(1,000 + 640)/(0 + 640) = 2.6 : 1.'),
 ('Bending strain', 'What is the surface strain of a 30 µm glass bent to a radius of 1.5 mm?', 'ε = t/(2R) = 0.030/3.0 = 1.0%.'),
 ('Stress in bending', 'Glass has a stiffness E of about 70 GPa. What stress does a 1% strain cause?', 'σ = Eε = 70 GPa × 0.01 = 700 MPa, close to the strength of strengthened thin glass.')]
openq = [('A camera under the screen?', 'Hiding the front camera behind the display without dimming the photo or the screen is still a compromise.'), ('Glass that never shatters?', 'Every new generation of cover glass survives higher drops, but none survives every fall onto concrete.'), ('Screens that change shape?', 'Rollable and stretchable displays are being tested. Stretching, unlike bending, strains every layer.')]
tryit = [('Fool the touchscreen.', 'Try touching your phone with a pencil, a fingernail, a sausage and a finger in a thin glove. Which ones work, and why?'), ('Count pixels per degree.', 'Hold your phone at the distance where you just stop seeing the pixels of a thin diagonal line, and work out the pixels per degree.'), ('Take it outside.', 'Compare an LCD and an OLED phone in bright sun, at full brightness, with a black-and-white page.'), ('Measure dark mode.', 'Note the battery percentage over an hour of reading in light mode and an hour in dark mode on an OLED phone.')]
myths = [('Touchscreens feel pressure.', 'Phone screens feel the change in capacitance caused by a conductor such as a finger.'), ('More pixels per inch always look sharper.', 'Beyond about 60 to 90 pixels per degree the eye sees no difference.'), ('Phone glass is soft so that it does not shatter.', 'It is strengthened by putting its surface under compression.'), ('A brighter screen is just for show.', 'In sunshine the reflection fills in black; only more brightness restores contrast.')]
keys = ['Phones sense touch as a drop in capacitance at crossings of two transparent electrode grids.', 'What matters for sharpness is pixels per degree; about 60 match a normal eye.', 'Sunlight reflected from a screen adds to black and white alike, crushing contrast.', 'Ion exchange puts the surface of cover glass under compression.', 'Bending strain is thickness over twice the radius, so folding phones need very thin glass.']
quiz_intro = 'Ten quick questions on phone screens.'
people = [
 ('Eric Johnson', 'worked at Malvern<br>England', 'Capacitive touch (1965)', 'Described a touch screen for air traffic control.'),
 ('Frank Beck and Bent Stumpe', 'worked at CERN<br>England, Denmark', 'Capacitive touch panels (1973)', 'Built touch screens for an accelerator control room.'),
 ('Samuel Hurst', '1927–2010<br>USA', 'Resistive touch (1970s)', 'Invented touch sensors made of two conducting films.'),
 ('Herman Snellen', '1834–1908<br>Netherlands', 'The eye chart (1862)', 'Defined normal sharpness of vision as one arcminute.')]
REFS = {
 'johnson1965': ref('Johnson, E. A.', 1965, 'Touch display: a novel input/output device for computers', '<em>Electronics Letters</em>, 1: 219–220.'),
 'beck1973': ref('Beck, F. &amp; Stumpe, B.', 1973, 'Two devices for operator interaction in the central control of the new CERN accelerator', 'CERN Report 73-6, Geneva.'),
 'hurst1972': ref('Hurst, G. S. &amp; Parks, J. E.', 1972, 'Electrical sensor of plane coordinates', 'US Patent 3,662,105.'),
 'apple2010': ref('Apple', 2010, 'Apple presents iPhone 4', 'Press release, 7 June 2010: Retina display with 326 pixels per inch.'),
 'snellen1862': ref('Snellen, H.', 1862, 'Probebuchstaben zur Bestimmung der Sehschärfe', 'Van de Weijer, Utrecht.'),
 'varshneya2010': ref('Varshneya, A. K.', 2010, 'Chemical strengthening of glass: lessons learned and yet to be learned', '<em>International Journal of Applied Glass Science</em>, 1: 131–142.')}
glossary = [
 G('Projected capacitive touch', 'A touchscreen that senses a finger as a drop in capacitance at the crossings of two grids of transparent electrodes; it can follow several fingers at once.', 'projected capacitance', 'capacitive touchscreen'),
 G('Pixels per degree', 'The number of pixels that fit into one degree of the field of view; about 60 matches normal vision.'),
 G('Ambient contrast ratio', 'The contrast of a screen in surrounding light, (white + reflection)/(black + reflection).'),
 G('Chemically strengthened glass', 'Glass whose surface has been put under compression by swapping small ions for larger ones in a hot salt bath.', 'ion exchange'),
 G('LTPO', 'Low-temperature polycrystalline oxide: a display backplane that combines polysilicon and oxide transistors, so that a still picture can be refreshed very rarely.')]
