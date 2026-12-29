title = 'Flutes, Organs and Clarinets'
summary = 'In a wind instrument the air itself swings. Why a clarinet sounds lower than a flute of the same length, what finger holes do, and how a bottle sings.'
stand = 'In a cave in southern Germany lay a hollow bone with five finger holes. It is some 40,000 years old. Whoever made it had already understood what this part is about.'
tags = ['sound', 'music', 'instruments', 'resonance', 'acoustics']
glance = (
 'how air swings in open and closed pipes, how finger holes shorten a pipe, why a bottle has a single deep tone, and what breath, reed and lips do.',
 'Part 2 on standing waves.',
 'four interactive figures: three kinds of pipe, a whistle to finger, a bottle to fill and four instruments compared, plus six worked problems.')
sections = [
 ('The Vulture’s Wing', '''
In 2008 archaeologists in the Hohle Fels cave found a flute made from the wing bone of a griffon vulture. It has five finger holes and a notch to blow on. Together with fragments of ivory flutes nearby it is among the <strong>oldest musical instruments</strong> known, 35,000 to 40,000 years old. [[conard2009]] At that time ice covered the north of Europe, and Neanderthals had only just disappeared.

Beside the holes there are fine notches. The maker seems to have measured where the holes ought to be.

There is nothing in such a flute that swings: no string, no skin. The bone stays still. What swings is the <strong>air inside</strong>. In this part we see that a column of air follows almost the same rules as a string, with one surprise at the closed end.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a bone to the largest instruments ever built.', 'The points are in order but not to scale.')),
 ('Open and Closed', '''
A pipe that is open at both ends holds a column of air. At the ends the pressure cannot build up, for the outside air is right there. So the pressure has a <strong>resting point at each end</strong>, like a string. Between them fit one, two, three half waves. All harmonics are there, as with a string. A flute works like that.

Close one end, and everything changes. At the closed end the air cannot move, and just there the pressure swings <strong>most</strong>. From a point of rest to a maximum it is a <strong>quarter</strong> of a wave. So a closed pipe is an octave lower than an open one of the same length. And the next pattern that fits has three quarters, then five. The even harmonics are <strong>missing</strong>.

This is why builders of organs like closed pipes for low notes: they save half the length. And this is why the clarinet, which is almost as long as a flute, reaches nearly an octave lower. The reed closes one end.

The oboe has a reed too, but it is a <strong>cone</strong>. In a cone the wave becomes weaker as it spreads, and the mathematics turns out so that all harmonics return, as if it were open at both ends. Shape decides, not material. [[fletcher1998]]''', ('pipe', 'Three kinds of pipe.', 'Compare pressure and motion of the air, then listen.')),
 ('Holes', '''
How do you get many notes out of one pipe? You could take many pipes, as in an organ or a pan flute. Or you drill <strong>holes</strong>.

An open hole works as if the pipe had been sawn off there. The pressure drops to that of the outside air. So the first open hole after the mouthpiece decides on the length, and what comes after it hardly counts. Hardly, but not quite: the smaller the hole, the more the wave still feels of the rest of the pipe. Skilled players use this for <strong>fork fingerings</strong>, by which closed holes further down lower the tone a little.

There is a second trick. Blow harder, and the tone jumps to the next pattern. In the flute it is the octave, and the same fingers play the scale once more. In the clarinet the second harmonic is missing, so it jumps straight to the third, a <strong>twelfth</strong> higher. Clarinettists therefore have to learn different fingerings for the two registers.

In 1847 the Munich flute maker Theobald Boehm put the holes where the calculation wants them, not where the fingers reach, and closed them with keys. The flute has looked like that ever since. [[boehm1871]]'''.replace('put the holes','placed the holes'), ('holes', 'A tin whistle.', 'Close and open the holes and play the note.')),
 ('The Singing Bottle', '''
Blow across an empty bottle. You hear a deep, soft tone, much lower than a pipe of that length would give. It works quite differently. The air in the <strong>neck</strong> is a plug, a small weight. The air in the <strong>belly</strong> is a spring. Press the plug in, and the spring pushes it out again. It overshoots and is sucked back.

A weight on a spring has only <strong>one</strong> tone. It depends on the volume of the belly and the width and length of the neck, not on the shape. Hermann von Helmholtz had such hollow balls made in many sizes. He held one after another to the ear and could pick out single tones from a sound, long before there were microphones. [[helmholtz1863]]

The effect is everywhere. The hole in a guitar is the neck of such a bottle, and the body its belly. It strengthens the low notes. A car with one rear window open booms in the same way: the car is the bottle. And engineers use small ones to swallow a hum.'''.replace('He held one after another to the ear and could pick','Held to the ear one after another, they could pick'), ('bottle', 'Fill it and blow.', 'Set the water level and listen to the tone.')),
 ('Who Keeps the Swing Going?', '''
A pipe loses energy all the time. Someone must push in the right rhythm. In a <strong>flute</strong> the breath hits a sharp edge. The jet of air tips now to the inside, now to the outside, driven by the swing in the pipe itself. In the <strong>clarinet</strong> the reed opens and closes like a valve. In the <strong>trumpet</strong> the lips do this.

It is the same circle each time: the wave in the pipe controls the valve, and the valve feeds the wave. That is a self-sustaining oscillation, as in the oscillators of electronics. See <a href="making-a-rhythm.html">Making a Rhythm</a>.

The valve hardly ever opens in the shape of a sine. So it feeds in many harmonics at once, and the pipe picks out those that suit it. The harder one blows, the more abrupt the valve becomes and the <strong>brighter</strong> the tone. A loud trumpet is not only stronger than a soft one, it has a different sound. Inside a trombone played very loudly the wave even steepens to a tiny <strong>shock wave</strong>. That is the brassy blare. [[hirschberg1996]]''', ('wind', 'Four instruments.', 'Compare the harmonics and the shape of the wave.')),
 ('Up to the Largest', '''
The longest pipes of an organ are 32 feet, about ten metres. They give 16 hertz, which one feels in the stomach more than one hears. The organ in the town hall of Sydney has pipes of 64 feet. Their lowest tone has 8 swings a second. Whether that is still a tone is a matter of taste.

Strings and pipes are thin: they swing along <strong>one</strong> line, and the harmonics are neat multiples. What happens with things that are broad, such as a drum skin, a plate or a bell? The neat multiples disappear, and it becomes much more interesting. That is <a href="drums-bells-and-plates.html">Part 4</a>.''', None)]
problems = [
 ('The flute', 'A flute is open at both ends and effectively 65 cm long. What is its lowest tone?', '343/(2 × 0.65) = 264 Hz, about middle C.'),
 ('The clarinet', 'A clarinet is closed at one end and effectively 58 cm long. What is its lowest tone, and what is the next?', '343/(4 × 0.58) = 148 Hz, and three times that, 444 Hz.'),
 ('The ear', 'The canal of the ear is a pipe 2.5 cm long and closed by the eardrum. At which frequency does it resonate?', '343/(4 × 0.025) = 3,430 Hz. It is where we hear best.'),
 ('A cold church', 'By how much does an organ pipe fall when it is 5 °C instead of 20 °C?', 'The speed falls from 343 to 334 m/s, by 2.6%. That is 46 hundredths of a semitone.'),
 ('A deep pipe', 'How long must a pipe closed at one end be for 16 Hz?', '343/(4 × 16) = 5.4 m instead of 10.7 m.'),
 ('The bottle', 'You fill a singing bottle until its air volume is a quarter. How does the tone change?', 'The frequency grows with 1/√V, so it doubles: an octave higher.')]
openq = [('Does the material of a flute matter?', 'Players swear by silver, gold or wood. In blind tests hardly anyone can tell the difference.'), ('What exactly happens at the edge?', 'The jet of a flute is turbulent. Simulating it in full takes supercomputers days for a second of sound.'), ('What did Stone Age music sound like?', 'We have the flutes, and copies can be played. The melodies are lost.')]
tryit = [('Straw oboe.', 'Flatten the end of a drinking straw, cut it to a point and blow hard. Then shorten it with scissors while you play.'), ('Bottle organ.', 'Tune eight bottles with water and play a tune.'), ('Sea in a shell.', 'Hold a shell, a cup and your hollow hand to the ear. The noise of the room is filtered by the hollow space.'), ('Open and closed.', 'Blow across a piece of pipe and close the lower end with your finger.')]
myths = [('A flute is a vibrating tube.', 'The tube stays almost still. The air swings.'), ('A closed pipe is merely quieter.', 'It is an octave lower and lacks the even harmonics.'), ('In a shell you hear the sea.', 'You hear the noise of your surroundings, coloured by the hollow space.'), ('Brass is what makes brass instruments blare.', 'The steep wave in the narrow tube does it. The shape matters, the metal hardly.')]
keys = ['In a wind instrument the air swings.', 'A pipe closed at one end is an octave lower and has only odd harmonics.', 'The first open hole sets the length of the pipe.', 'A bottle is a weight on a spring and has one tone.', 'Jet, reed or lips feed the swing, and the wave in the pipe controls them.']
quiz_intro = 'Ten quick questions on pipes.'
people = [
 ('Ctesibius', '3rd century BC<br>Alexandria', 'The water organ', 'Built the first instrument with keys and pipes.'),
 ('Theobald Boehm', '1794–1881<br>Germany', 'The modern flute (1847)', 'Placed the holes by calculation and invented the keys to reach them.'),
 ('Hermann von Helmholtz', '1821–1894<br>Germany', '<em>Die Lehre von den Tonempfindungen</em> (1863)', 'Took sounds apart with hollow balls of glass and brass.'),
 ('Adolphe Sax', '1814–1894<br>Belgium, France', 'The saxophone (1840s)', 'Combined the reed of the clarinet with a cone.')]
REFS = {
 'conard2009': ref('Conard, N. J., Malina, M. &amp; Münzel, S. C.', 2009, 'New flutes document the earliest musical tradition in southwestern Germany', '<em>Nature</em>, 460: 737–740.'),
 'helmholtz1863': ref('Helmholtz, H.', 1863, 'Die Lehre von den Tonempfindungen als physiologische Grundlage für die Theorie der Musik', 'Vieweg, Braunschweig.'),
 'boehm1871': ref('Boehm, T.', 1871, 'Die Flöte und das Flötenspiel in akustischer, technischer und artistischer Beziehung', 'Aibl, Munich.'),
 'hirschberg1996': ref('Hirschberg, A., Gilbert, J., Msallam, R. &amp; Wijnands, A. P. J.', 1996, 'Shock waves in trombones', '<em>Journal of the Acoustical Society of America</em>, 99: 1754–1758.'),
 'fletcher1998': ref('Fletcher, N. H. &amp; Rossing, T. D.', 1998, 'The Physics of Musical Instruments', '2nd edition. Springer, New York.')}
glossary = [
 G('Helmholtz resonator', 'A hollow body with a neck, such as a bottle. The air in the neck swings on the springy air inside and has a single tone.', 'Helmholtz resonators')]
