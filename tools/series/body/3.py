title = 'Listening to Echoes'
summary = 'A crystal that sings, an echo after a few millionths of a second, and a picture that moves. How ultrasound shows a baby, measures the flow of blood and works in a coat pocket.'
stand = 'In the 1950s people in a Glasgow factory were testing welds with sound. A doctor brought along a few lumps of tissue that had been removed in operations, and a steak for comparison.'
tags = ['medical imaging', 'ultrasound', 'sound', 'physics', 'medicine']
glance = (
 'how echoes become a picture, why high notes see finely but not deeply, how one steers a beam without moving anything, and how blood betrays its speed.',
 'None. Part 1 helps for comparison.',
 'four interactive figures: an echo in the body, a choice of pitch, a beam to steer and the sound of blood, plus six worked problems.')
sections = [
 ('From the Submarine to the Belly', '''
After the sinking of the Titanic people wanted to find icebergs by echo, and in the First World War submarines. In 1917 Paul Langevin used crystals of <strong>quartz</strong>: put a voltage on them, and they vibrate. Squeeze them, and they give a voltage. Pierre and Jacques Curie had found this <strong>piezoelectric effect</strong> in 1880. Loudspeaker and microphone in one.

After the Second World War industry was looking for cracks in metal with it. Ian Donald, a doctor in Glasgow, had been in the air force and knew radar. In a boiler factory Donald tried out whether cysts and tumours echo differently. They did. In 1958 the first pictures of <strong>unborn children</strong> appeared. [[donald1958]] At first they were laughed at.

Ultrasound is sound above 20,000 vibrations per second. In medicine one takes 2 to 20 <strong>million</strong>.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From singing crystals to chips.', 'The points are in order but not to scale.')),
 ('There and Back', '''
The probe sends out a very short chirp and then listens. Sound goes through tissue at about <strong>1,540 metres per second</strong>. An echo that comes back after 13 millionths of a second has been 1 centimetre away. Time becomes <strong>depth</strong>.

Echoes arise where tissue <strong>changes</strong>. At the border of muscle and fat about one per cent comes back. That is just right: enough to hear, and little enough for something to be left over for deeper layers.

With <strong>bone</strong> a great deal comes back, and with <strong>air</strong> nearly everything. That is why one cannot look behind a rib or into the lung. And that is why the cold <strong>gel</strong> is needed: a hair-thin layer of air between probe and skin, and the picture would be black.''', ('echo', 'Send a chirp.', 'Choose what lies in the way.')),
 ('High or Deep?', '''
How fine can one see? About as finely as the <strong>wavelength</strong> is long. At 3 megahertz it is half a millimetre, at 15 megahertz a tenth. So why not always take the highest pitch?

Because tissue <strong>swallows</strong> high notes much more. Each centimetre and each megahertz costs about half a decibel, there and back. At 15 megahertz there is almost nothing left after 4 centimetres. You know that from music next door: only the bass comes through the wall.

So one chooses: for the thyroid or a tendon, just under the skin, high. For the liver or a baby, low. And if that is not enough, one goes <strong>inside</strong>: with a probe in the gullet one sees the heart from a few millimetres away.''', ('pitch', 'Which pitch?', 'Find the best one for each depth.')),
 ('Steering Without Moving', '''
Early devices had a single crystal that was moved by hand over the belly. Today there are <strong>hundreds</strong> of tiny ones side by side in the probe, and nothing moves.

The trick is <strong>timing</strong>. If all sound at the same moment, a straight wave goes out. If the left one begins a little earlier and each further one a little later, the wave runs off at an <strong>angle</strong>. If the outer ones begin before the middle ones, they all arrive at one point together: a <strong>focus</strong>.

When listening it is done again: one delays the signals afterwards in the computer so that they fit one particular point, and then the next. So a new picture arises 50 times a second, fast enough to watch a heart valve. Radar and mobile-phone masts use the same principle.''', ('steer', 'A beam from many voices.', 'Set angle, focus and number.')),
 ('The Note of the Blood', '''
When an ambulance passes, its siren drops. That is the <strong>Doppler effect</strong>. Blood cells do the same with ultrasound. If they come towards the probe, the echo is a little higher. If they go away, it is lower.

The difference is a few hundred to a few thousand vibrations per second, and we can <strong>hear</strong> that. So the device plays it on a loudspeaker: whoosh, whoosh. In a narrowed artery blood shoots through faster, and the note rises.

In colour pictures blood coming towards the probe is usually shown <strong>red</strong> and blood going away blue. That has nothing to do with arteries and veins. And at right angles to the vessel one measures <strong>nothing</strong> at all, since the blood then neither approaches nor moves away.''', ('blood', 'How fast does it flow?', 'Change the angle and narrow the vessel.')),
 ('For Everybody', '''
Ultrasound is safe, cheap and mobile. Since 2017 there have been probes that are made on a <strong>chip</strong> and plug into a mobile phone. A midwife in a village can see whether a child is lying the wrong way round. What is lacking is not the device but practice: the picture depends on the hand that guides the probe.

But it fails at the skull, in the lung and with much fat. For that one needs something that goes through everything undisturbed and still tells each tissue from the others. It is the strangest of all methods: it asks the <strong>nuclei</strong> in your water how they are. On to <a href="spins-in-a-scanner.html">Part 4</a>.''', None)]
problems = [
 ('Depth', 'An echo comes after 65 µs. How deep is the boundary?', '1,540 × 65 × 10⁻⁶/2 = 5 cm.'),
 ('Wavelength', 'What is the wavelength at 5 MHz?', '1,540/5 × 10⁶ = 0.31 mm.'),
 ('Loss', '10 cm deep, 3.5 MHz, 0.5 dB per cm and MHz, there and back. What is the loss?', '35 dB: of the power about 1/3,000 is left.'),
 ('Picture rate', '15 cm deep, 128 lines per picture. How many pictures a second are possible?', 'One line takes 195 µs, a picture 25 ms: 40 a second.'),
 ('Doppler', '4 MHz, blood at 0.5 m/s, straight towards the probe. What is the shift?', '2 × 4 × 10⁶ × 0.5/1,540 = 2,600 Hz.'),
 ('Angle', 'The same at an angle of 60°?', 'Half: 1,300 Hz.')]
openq = [('Can ultrasound show single cells?', 'With tiny gas bubbles as markers, vessels of a hundredth of a millimetre have been seen in the brain of animals and people.'), ('Can one see through the skull?', 'With computers that work out the distortion, in part. It would help with strokes.'), ('Can software replace practice?', 'Programmes already say: a little to the left. Whether beginners achieve good pictures that way is being tested in several countries.')]
tryit = [('Echo in the yard.', 'Clap in front of a large wall 50 metres away. How long does the echo take? (0.3 seconds.)'), ('Bass through the wall.', 'Play music in the next room. Which notes do you hear?'), ('Siren.', 'Record a passing vehicle and compare the note before and after.'), ('Waves in the bath.', 'Dip several fingers in at the same time and then one after another. In which direction does the wave run?')]
myths = [('Ultrasound is radiation.', 'It is sound, without any ionising effect.'), ('Babies hear it.', 'It is far above what anyone can hear. At most the probe causes a slight hum.'), ('Red is arterial blood.', 'The colour only shows the direction.'), ('3D pictures are better for diagnosis.', 'They are moving. Doctors work mostly with slices.')]
keys = ['The time of the echo gives the depth: 13 microseconds per centimetre.', 'Echoes arise at boundaries. Air and bone let hardly anything through.', 'High notes show finer details but do not get as deep.', 'Time delays between many small crystals steer and focus the beam.', 'Moving blood shifts the note: the Doppler effect.']
quiz_intro = 'Ten quick questions on ultrasound.'
people = [
 ('Ian Donald', '1910–1987<br>Scotland', 'Ultrasound in pregnancy (1958)', 'Began with a flaw detector from a boiler factory.'),
 ('Inge Edler and Hellmuth Hertz', '1911–2001 and 1920–1990<br>Sweden', 'Ultrasound of the heart (1953)', 'Borrowed the device from a shipyard. Hertz’s great-uncle discovered radio waves.'),
 ('Paul Langevin', '1872–1946<br>France', 'Echo sounding with quartz (1917)', 'Noticed that fish in the beam died.'),
 ('Shigeo Satomura', '1919–1960<br>Japan', 'Blood flow with the Doppler effect (1957)', 'Died young, before it spread all over the world.')]
REFS = {
 'donald1958': ref('Donald, I., MacVicar, J. &amp; Brown, T. G.', 1958, 'Investigation of abdominal masses by pulsed ultrasound', '<em>The Lancet</em>, 271: 1188–1195.')}
glossary = [
 G('Piezoelectric effect', 'The property of some crystals of giving a voltage when squeezed and vibrating when a voltage is applied.'),
 G('Phased array', 'Many small transmitters whose time delays steer and focus a beam.'),
 G('Doppler ultrasound', 'Measuring the speed of blood from the change in pitch of its echo.')]
