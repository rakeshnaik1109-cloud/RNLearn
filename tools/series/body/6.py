title = 'Light Through Tissue'
summary = 'Why your finger glows red in front of a torch, how a clip on the finger counts oxygen, how one sees layers a hundredth of a millimetre thin in the eye, and why most light loses its way.'
stand = 'In the 1970s an engineer in Tokyo was annoyed by the pulse, which disturbed every measurement of blood. Then came the idea that the disturbance was exactly what was needed.'
tags = ['medical imaging', 'optics', 'light', 'medicine', 'oxygen']
glance = (
 'why tissue scatters light, which colours get furthest, how the finger clip measures oxygen, how light shows layers in the eye, and how doctors look round corners.',
 'None. Part 3 helps for comparison.',
 'four interactive figures: light that loses its way, a window in the spectrum, a clip on the finger and a look into the retina, plus six worked problems.')
sections = [
 ('The Red Finger', '''
Hold a torch against your fingertip in a dark room. It glows red. But you see no bone. Why?

There are two things that happen to light in tissue. It is <strong>swallowed</strong>, above all by blood. And it is <strong>deflected</strong>: at every cell, every fibre, every tiny grain. In milk or fog the same thing happens. On average light is deflected once every tenth of a millimetre. After one millimetre it has all but forgotten where it came from.

So light does get through, but without any <strong>picture</strong>. It is as if one sent a hundred drunk messengers through a town: some arrive, but none can say which way they came.

That it is red is due to blood. It swallows blue and green, and lets red through almost a hundred times better.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From candles in the throat to layers of the eye.', 'The points are in order but not to scale.')),
 ('Lost in Fog', '''
What do physicists do with something that loses its way? They throw <strong>dice</strong>. One lets a computer send out a hundred thousand light particles, and for each one it is drawn by lot how far it flies, in which direction it turns and whether it is swallowed.

In this way one learns where the light really goes. What comes back at a distance of three centimetres from the lamp has taken a path like a <strong>banana</strong> and has been about one and a half centimetres deep. So one can look into a brain from outside through the skull, roughly, but without any risk, even in newborn babies.

A few particles go <strong>straight</strong> through. There are very few of them, and they arrive first. Whoever could catch only these would have a sharp picture.''', ('fog', 'Send light into tissue.', 'Change scattering and absorption.')),
 ('The Window in Red', '''
Blood swallows everything from violet to orange. Water swallows infrared from about 950 nanometres on. In between, from about 650 to 950, there is a <strong>window</strong>. There light gets centimetres deep. It is where almost everything in this part takes place.

Inside the window there is a detail that saves lives. Blood with and without oxygen has a <strong>different colour</strong>. You can see it: fresh blood is bright red, used blood dark. At 660 nanometres blood without oxygen swallows ten times as much. At 940 it is the other way round, and at 800 both swallow the same.

So two lamps are enough to find out how much oxygen is on board.''', ('spectrum', 'Through the window.', 'Choose a colour and see how far it gets.')),
 ('The Clip on the Finger', '''
The problem: a finger consists not only of blood but of skin, bone and fat, and every finger is different. How does one filter out the blood from the arteries?

In 1972 Takuo Aoyagi had the solution. With each <strong>heartbeat</strong> the arteries swell a little, and a little less light gets through. Everything else stays the same. So one looks only at the <strong>wobble</strong>, in red and in infrared, and compares them. Skin, bone and nail varnish almost cancel out.

Today the device is in every operating theatre and costs as little as a pizza. It has one flaw that was overlooked for decades: with <strong>dark skin</strong> it tends to show too high a value. In 2020 a study with 10,000 patients found that a dangerous lack of oxygen was missed almost three times as often in Black as in white patients. [[sjoding2020]] Whoever calibrates only with light-skinned people builds a device for light-skinned people.''', ('clip', 'Two lamps and a pulse.', 'Change oxygen and skin.')),
 ('Ultrasound with Light', '''
The eye is the only place where one can see nerves and vessels directly from outside. In 1851 Hermann von Helmholtz built a mirror with a hole for it.

But is there fluid <strong>under</strong> the retina? For that one would need echoes of light, and light is a million times faster than sound. No clock can measure that. Yet one can let the echo <strong>interfere</strong> with light that has travelled a known distance. Only if both paths are equal to within a hundredth of a millimetre do they give a pattern. So one scans the depth step by step. [[huang1991]]

This <strong>optical coherence tomography</strong> shows ten layers in a retina half a millimetre thick, within a second, without touching. It is one of the most frequent examinations in medicine, and it decides whether millions of old people get the injections that save their sight.''', ('layers', 'Layers of the retina.', 'Change the light and look for the fluid.')),
 ('Round the Corner', '''
And if one wants to go deeper? Then one brings the light <strong>there</strong>. Flexible glass fibres guide it round every bend. With an endoscope doctors look at the stomach and bowel, take samples and remove polyps before they become cancer. There is even a camera that one <strong>swallows</strong>.

So now we can see bones, organs, sugar and oxygen. But can one see what somebody is <strong>thinking</strong>? Since 1992 one has read again and again that one can. What these coloured brains really show is less and more at the same time. On to <a href="watching-the-brain-at-work.html">Part 7</a>.''', None)]
problems = [
 ('Scattering', 'Light is deflected every 0.1 mm. What share goes straight through 1 mm?', 'e^−10 = 0.005%.'),
 ('Echo time', 'How much later does light come back from 0.1 mm deeper (refractive index 1.4)?', '2 × 10⁻⁴ m × 1.4/(3 × 10⁸ m/s) = 0.9 × 10⁻¹² s: about one trillionth of a second.'),
 ('Wobble', 'In infrared the light varies by 2% with each beat, in red by 1%. What is the ratio?', '0.5: that corresponds to about 98 to 100% oxygen.'),
 ('Depth', 'In the window light fades to 1/e every 0.5 cm. What is left after 3 cm?', 'e^−6 = 0.25%.'),
 ('Resolution', 'Light of 840 nm with a width of 50 nm. What depth resolution does OCT have (0.44 λ²/Δλ)?', '0.44 × 840²/50 = 6.2 µm in air.'),
 ('Error', 'The clip shows 93%, the true value is 87%. Below 88% one would act. What follows?', 'The patient does not get the oxygen that is needed.')]
openq = [('Can one undo scattering?', 'If one shapes light beforehand so that it unscrambles in the tissue, one can focus behind a layer of skin. For living tissue, which moves, that is still too slow.'), ('Can oximeters be made fair?', 'Authorities now demand tests with all skin colours. The technology for it exists.'), ('Can one hear light?', 'If tissue warms in a flash, it clicks. This photoacoustic method combines the colours of light with the depth of ultrasound. More in Part 10.')]
tryit = [('Red finger.', 'Torch against the finger: try white, blue and green light too, for instance with a phone display. What gets through?'), ('Pulse by phone.', 'Put your finger on camera and lamp. Apps read your pulse from the wobble.'), ('Milk in water.', 'Shine a laser pointer or torch through a glass of water and add milk drop by drop. When does the beam disappear?'), ('Look at your own vessels.', 'In a dark room wave a small light beside your closed or open eye. The shadow of the vessels appears like a tree.')]
myths = [('Light does not go through people.', 'Red light gets through several centimetres, just without a picture.'), ('Veins are blue.', 'The blood in them is dark red. The bluish look comes from the skin and from our perception.'), ('The finger clip takes a blood sample.', 'It only shines through the finger.'), ('The value of the oximeter is exact.', 'It can be off by two to four points, with dark skin by more.')]
keys = ['Tissue scatters light: it gets through but loses the picture.', 'Between 650 and 950 nanometres light gets deepest.', 'Blood with and without oxygen has a different colour, and the pulse betrays the arteries.', 'Measuring devices must be tested on all people.', 'With interference light shows layers of a hundredth of a millimetre.']
quiz_intro = 'Ten quick questions on light in medicine.'
people = [
 ('Takuo Aoyagi', '1936–2020<br>Japan', 'Pulse oximetry (1972)', 'Was looking for a way of removing the pulse from the measurement.'),
 ('Hermann von Helmholtz', '1821–1894<br>Germany', 'The eye mirror (1851)', 'Was the first to see a living retina.'),
 ('James Fujimoto, David Huang and Eric Swanson', 'United States; Taiwan, United States; United States', 'Optical coherence tomography (1991)', 'Huang was a student at the time.'),
 ('Basil Hirschowitz', '1925–2013<br>South Africa, United States', 'The flexible endoscope (1957)', 'Was the first to swallow the thick tube, as a self-experiment.')]
REFS = {
 'sjoding2020': ref('Sjoding, M. W. et al.', 2020, 'Racial bias in pulse oximetry measurement', '<em>New England Journal of Medicine</em>, 383: 2477–2478.'),
 'huang1991': ref('Huang, D. et al.', 1991, 'Optical coherence tomography', '<em>Science</em>, 254: 1178–1181.')}
glossary = [
 G('Pulse oximeter', 'A clip that measures the oxygen in the blood with red and infrared light.', 'pulse oximeters'),
 G('Endoscope', 'A thin tube with light and camera for looking into the body.', 'endoscopes')]
