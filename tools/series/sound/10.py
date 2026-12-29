title = 'Fighting Sound with Sound'
summary = 'Two sounds can add up to silence. With echoes bats see in the dark and doctors see a child before birth. The last part shows sound at work.'
stand = 'In 1936 a German physicist received a patent for making silence. He owned no device that could do it. Nobody would for decades.'
tags = ['sound', 'noise', 'ultrasound', 'bats', 'waves']
glance = (
 'how anti-noise works and where it fails, how bats measure with echoes, how a sound beam is steered without moving anything, and what the ten parts have in common.',
 'Part 1. Part 7 helps.',
 'four interactive figures: noise and anti-noise, the bubble of silence round a loudspeaker, a bat’s echo and a steered ultrasound beam, plus six worked problems.')
sections = [
 ('A Patent for Silence', '''
Paul Lueg’s drawing is easy to understand. A sound wave comes along a pipe. A microphone picks it up. A loudspeaker further along sends out the same wave <strong>upside down</strong>. Where one pushes, the other pulls. The sum is zero. [[lueg1936]]

If one sound added to another gives silence, where does the energy go? It does not vanish. The loudspeaker in the pipe works like a wall that sends the sound back. In other places it gets louder.

Lueg’s patent was granted in the United States in 1936. The electronics of the time were far too slow and crude for it. In 1953 Harry Olson and Everett May built an “electronic sound absorber” for the headrest of a seat. It worked, for low notes and a single head. [[olson1953]]

Only when fast chips came did silence go on sale. Today it is in earphones, cars and aeroplane cabins. And the physics behind it still sets the same limits.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('Sound as a tool.', 'The points are in order but not to scale.')),
 ('A Race Against the Wave', '''
Anti-noise must be exact, in <strong>strength</strong> and in <strong>time</strong>. If it is a tenth too weak, a tenth of the noise is left: 20 decibels quieter. Good. But timing is worse. A delay of a tenth of a thousandth of a second hardly matters for a hum of 100 hertz. At 1,700 hertz it is a sixth of a period, and then the anti-noise removes <strong>nothing</strong>. Above that it makes things worse.

That is why noise-cancelling headphones are strong against engines and weak against voices. High tones are left to the padding, which stops them anyway. Both together cover the whole range.

Headphones have an advantage: microphone and loudspeaker sit a centimetre or two from the eardrum. And there are two methods. One listens <em>outside</em> and predicts what is about to arrive. The other listens <em>inside</em> and corrects what is left. Most use both.

What they cannot do: protect against a bang that comes without warning. For that you need earmuffs.''', ('cancel', 'Noise and anti-noise.', 'Set delay and strength, then listen to the rest.')),
 ('Why Not for the Whole Room?', '''
If it works in the ear, why not for the bedroom beside the railway?

Because sound in a room comes from everywhere. A loudspeaker can cancel it at <strong>one</strong> point. A little to the side the paths are different, and the waves no longer fit. The bubble of silence is at best about <strong>a tenth of a wavelength</strong> wide. For 100 hertz that is 34 centimetres, room for a head. For 1,000 hertz it is 3 centimetres.

It works well where the space is simple: in a <strong>pipe</strong>, where the wave can only go one way, or in a car, where a few speakers and microphones know the places of the heads. There it takes away the drone of the engine.

For a town by the motorway a wall remains the better answer.''', ('bubble', 'A bubble of silence.', 'Change the frequency and see how far the silence reaches.')),
 ('Seeing with the Ears', '''
In the 1790s Lazzaro Spallanzani found that blinded bats fly between threads without trouble, while bats with plugged ears crash into everything. He could not explain it. People laughed: did they see with their ears?

They do. In 1941 Donald Griffin and Robert Galambos proved it with a microphone for high tones. Bats <strong>shout</strong>, far above our hearing, and listen for the echo. [[griffin1941]]

The delay gives the distance: 6 thousandths of a second for one metre there and back. But how exactly? A long shout smears the echo. A short one contains little energy. Bats solved this problem: their call <strong>sweeps</strong> from high to low in a few thousandths of a second. Each moment of the echo bears its own mark, and so a long call measures as sharply as a very short one. Radar engineers found the same trick in the Second World War.

The hunted have learnt too. Some moths hear bats and drop. One tiger moth clicks back so wildly that it <strong>jams</strong> the bat’s sonar. [[corcoran2009]] An arms race in the dark, all of it in sounds we cannot hear.''', ('bat', 'The echo of a moth.', 'Compare a plain call with a swept one.')),
 ('A Look Inside', '''
Ships measured depth with echoes from the 1910s on. Paul Langevin sent high sound through the sea with quartz crystals to find submarines. After the war factories used the method to look for cracks in steel.

That gave Ian Donald, a doctor in Glasgow, an idea. If one can find a crack in a ship’s plate, why not a cyst in a belly? With the engineer Tom Brown and the doctor John MacVicar he published the first pictures in 1958, among them an <strong>unborn child</strong>. [[donald1958]] No X-rays, no harm. Today it is a matter of course.

Medical ultrasound uses 2 to 15 <strong>million</strong> hertz. In the body the waves are then a few tenths of a millimetre long, so one sees details of that size. Higher tones show more but do not get as deep.

In the probe sit a hundred or more tiny crystals in a row. If they all fire together, the beam goes straight ahead. If each fires a little later than its neighbour, it goes <strong>sideways</strong>. If the outer ones start first, it narrows to a <strong>focus</strong>. Nothing moves, only time. In this way the probe sweeps through the body thirty times a second.''', ('beam', 'A beam steered by time.', 'Change direction, focus and the number of crystals.')),
 ('Ten Parts, One Idea', '''
We began with a fingertip of air that sways to and fro. Everything after that was the same thing in other places. <strong>Standing waves</strong> between two ends gave us strings, flutes, throats and bathrooms. <strong>Adding</strong> gave us beats, timbre, vowels, reverberation and, in this part, silence. <strong>Delay</strong> gave us direction, echoes, bats and pictures from the womb.

And in the middle sits a small rolled-up tube full of liquid that takes all this apart again, in every one of us.

Where next? If you liked taking waves apart, go to <a href="../series/signals-and-information-series.html">Signals and Information</a>. If you want to see light do the same tricks, there is optics on this site. But first close your eyes for a minute and <strong>listen</strong>. What do you hear, how far away is it, and how do you know?

<strong>End of the series.</strong>''', None)]
problems = [
 ('Too weak', 'Anti-noise has the right timing but only 90% of the strength. How many decibels are gained?', '10% of the pressure is left: −20 log 0.1 = 20 dB.'),
 ('Too late', 'With perfect strength and a delay of 0.1 ms, what is left at 100 Hz?', '2 sin(π × 100 × 0.0001) = 0.063, so 24 dB quieter.'),
 ('The break-even', 'At which frequency does a delay of 0.1 ms bring nothing at all?', '2 sin(πfτ) = 1 for fτ = 1/6, so f = 1,667 Hz.'),
 ('The moth', 'A bat hears the echo after 12 ms. How far is the moth?', '343 × 0.012/2 = 2.1 m.'),
 ('Two wings', 'How long may a plain call be if two objects 1 cm apart are to be separated?', '2 × 0.01/343 = 58 millionths of a second. A sweep over 17 kHz does the same with a call of any length.'),
 ('Ultrasound', 'What is the wavelength of 5 MHz in tissue (1,540 m/s)? How long does the echo from 10 cm take?', '0.31 mm. 0.2/1,540 = 130 µs.')]
openq = [('Can silence be made in open space?', 'With many loudspeakers at a window it works in the laboratory for low tones. It is not ready for everyday life.'), ('How does a bat avoid the calls of a thousand others?', 'They change their calls and rely on what they already know. That does not explain everything.'), ('What can focused ultrasound treat?', 'It already destroys tissue that causes tremor. Whether it can gently influence the brain is being studied.')]
tryit = [('Cancel with two speakers.', 'If your stereo has loose cables, swap the two wires of <em>one</em> speaker. Place the speakers face to face: the bass disappears.'), ('Listen to your headphones.', 'Switch noise cancelling on and off beside a fan, a voice and running water. What goes, what stays?'), ('Be a bat.', 'Close your eyes, make “sh” and move a book towards your face. You hear it coming.'), ('Measure depth.', 'Drop a pebble into a well and work out the depth: 5 metres times the seconds squared.')]
myths = [('Noise cancelling swallows energy from the whole room.', 'It makes silence in a small place. The rest is elsewhere.'), ('It works best against voices.', 'It is strongest against low, steady noise.'), ('Bats are blind.', 'All can see. Many use their ears for finer work.'), ('Ultrasound pictures are photographs.', 'They are worked out from the arrival times of echoes.')]
keys = ['Sound plus its inverted copy gives silence, if strength and timing fit.', 'Delay limits noise cancelling to low tones.', 'The bubble of silence is at best a tenth of a wavelength wide.', 'Swept calls measure distance as sharply as very short ones.', 'Delays between many small sources steer and focus a beam.']
quiz_intro = 'Ten quick questions on sound at work.'
people = [
 ('Lazzaro Spallanzani', '1729–1799<br>Italy', 'Bats need their ears (1790s)', 'Priest and naturalist who tested everything, including his own digestion.'),
 ('Paul Langevin', '1872–1946<br>France', 'Ultrasound under water (1910s)', 'Used vibrating quartz to send and receive.'),
 ('Donald Griffin', '1915–2003<br>United States', 'Echoes of bats (1941)', 'Began as a student with a borrowed ultrasound microphone.'),
 ('Ian Donald', '1910–1987<br>Scotland', 'Ultrasound in medicine (1958)', 'Took an instrument for testing steel into the clinic.')]
REFS = {
 'lueg1936': ref('Lueg, P.', 1936, 'Process of silencing sound oscillations', 'US patent 2,043,416.'),
 'griffin1941': ref('Griffin, D. R. &amp; Galambos, R.', 1941, 'The sensory basis of obstacle avoidance by flying bats', '<em>Journal of Experimental Zoology</em>, 86: 481–506.'),
 'olson1953': ref('Olson, H. F. &amp; May, E. G.', 1953, 'Electronic sound absorber', '<em>Journal of the Acoustical Society of America</em>, 25: 1130–1136.'),
 'donald1958': ref('Donald, I., MacVicar, J. &amp; Brown, T. G.', 1958, 'Investigation of abdominal masses by pulsed ultrasound', '<em>The Lancet</em>, 271: 1188–1195.'),
 'corcoran2009': ref('Corcoran, A. J., Barber, J. R. &amp; Conner, W. E.', 2009, 'Tiger moth jams bat sonar', '<em>Science</em>, 325: 325–327.')}
glossary = [
 G('Active noise control', 'The weakening of noise by adding an inverted copy of it.', 'noise cancelling', 'noise-cancelling'),
 G('Echolocation', 'Finding objects by sending out sound and listening for the echo, as bats and dolphins do.'),
 G('Ultrasound', 'Sound above the range of human hearing, that is above about 20,000 hertz.')]
