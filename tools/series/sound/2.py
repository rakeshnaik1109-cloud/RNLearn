title = 'The Plucked String'
summary = 'A stretched string can swing only in certain ways. From this come overtones, harmony and the different sounds you get by plucking in the middle or near the end.'
stand = 'A string is held at both ends. That is all. And from this alone follow the octave, the fifth, the sound of the guitar and, in the end, a good part of modern physics.'
tags = ['sound', 'music', 'strings', 'waves', 'resonance']
glance = (
 'why a string has only certain tones, how length, tension and weight set the pitch, what a pluck is made of, and how to tune with beats.',
 'Part 1.',
 'four interactive figures: a swinging string, a string you pluck where you like, the secret of the travelling corner and two strings to tune, plus six worked problems.')
sections = [
 ('A Monk Counts Swings', '''
How do you measure the frequency of a tone when there is no electricity and nobody can count to hundreds in a second? Marin Mersenne, a monk in Paris, had an idea around 1630. He stretched a rope <strong>more than thirty metres long</strong>, so slack that its swings could be counted. Then he shortened it and tightened it and found the rules by which the frequency grows. With these rules he could work out the swings of a string that nobody can follow with the eye. [[mersenne1636]]

It was the first time that anyone could say <strong>how many times</strong> a second a musical note swings.

His rules are still valid. Half the length gives twice the frequency. Four times the tension also gives twice the frequency. A string four times as heavy has half. Every guitar uses all three: the fingers change the length, the pegs the tension, and the low strings are wound with wire to make them heavy.'''.replace('He stretched','Mersenne stretched').replace('Then he shortened it and tightened it and found','Then it was shortened and tightened, and out of this came').replace('With these rules he could','With these rules Mersenne could').replace('His rules','These rules'), None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('Two and a half thousand years with one string.', 'The points are in order but not to scale.')),
 ('Only Certain Swings', '''
Shake a rope that is tied to a wall. A wave runs to the wall, turns round and comes back. If you shake at just the right rhythm, going and returning waves add up to a pattern that <strong>stands still</strong>: bellies swinging up and down, and between them points at rest.

At both ends the string cannot move. So a whole number of <strong>half waves</strong> must fit between them: one, two, three. Nothing in between is possible. If the string swings at 110 hertz with one belly, it has 220 with two, 330 with three, and so on.

These are the <strong>harmonics</strong>. The first is called the fundamental, the others are overtones. Hear them one after another, and you hear music: the second is the octave, the third a fifth above it, the fourth the next octave, the fifth a major third. Harmony is hidden in the counting of half waves.

That something held fast has only certain states was used again 300 years later for something much smaller. The electron in an atom is also held fast, and that is where its fixed energies come from. See the particle in a box in <a href="the-wavefunction-at-work.html">The Wavefunction at Work</a>.''', ('modes', 'Half waves on a string.', 'Change the number of bellies, press “Swing” and “Play”.')),
 ('Where You Pluck', '''
A real string does not choose <em>one</em> of these patterns. It swings in <strong>all of them at once</strong>. How much of each depends on how you start it.

The rule is simple. A pattern that has a resting point just where you pluck is <strong>not excited</strong>. If you pluck in the middle, all even harmonics are missing, and it sounds hollow and soft. If you pluck near the bridge, many high harmonics are there, and it sounds bright and sharp. Guitarists use this in every song.

For an ideal string, strength falls with the square of the number. The tenth harmonic has about a hundredth of the first. A piano hammer strikes at about a seventh to a ninth of the length. It is often said that this is to suppress the unpleasant seventh harmonic. That is at most part of the story: above all the place must give a full tone in the treble. [[fletcher1998]]''', ('pluck', 'Pluck it yourself.', 'Move the finger, look at the harmonics and listen.')),
 ('The Travelling Corner', '''
What does a plucked string really look like? Our eye sees a blurred spindle. High-speed cameras show something else, and Jean le Rond d’Alembert had already calculated it in 1747. [[dalembert1747]]

The string keeps its <strong>corners</strong>. The kink made by the finger splits into two halves. One runs to the left, the other to the right, both are thrown back at the ends and turned upside down. After half a period they meet on the opposite side as a mirror image, after a whole one they are back at the beginning.

Every motion of the string is just that: <strong>one shape running to the right plus one running to the left</strong>. The standing waves of the last section are nothing else either. Two descriptions, one string. In the 18th century the greatest mathematicians quarrelled for decades over how both could be true. The answer was found by Fourier: every shape can be put together from sine waves.

A <strong>bow</strong> does it differently. It drags the string along until it slips, then catches it again, hundreds of times a second. Here, too, a single corner runs round and round, as Hermann von Helmholtz saw through a microscope. [[helmholtz1863]]''', ('corner', 'Two halves that pass each other.', 'Move through one period, or let it run.')),
 ('Two Strings in Tune', '''
How does one tune a string? One plays it with another and listens for something that is neither of them: <strong>beats</strong>. The sound swells and fades, wow, wow, wow.

If one string makes 220 swings a second and the other 222, they are in step at one moment and out of step a quarter of a second later. They get back in step twice a second. The number of beats per second is the <strong>difference</strong> of the frequencies. If the beats slow down and stop, the strings are in tune. That is accurate to a tenth of a hertz, without any instrument but the ear.

Piano tuners use a trick. Most notes of a piano have <strong>three strings</strong>. If all three are in perfect unison, they pull together at the bridge and lose their energy quickly. With a tiny difference they come out of step, and the tone rings longer. Good tuners leave them a hair apart. [[weinreich1977]]''', ('tune', 'Listen for the beats.', 'Bring the second string to the same pitch as the first.')),
 ('Strings Alone Are Silent', '''
One thing is still missing. Pull a string between two rocks, and you hear next to nothing. It is so thin that the air simply flows around it. An instrument needs something <strong>broad</strong>: the wooden top of a guitar, the soundboard of a piano. The string shakes the wood, and the wood shakes the air.

The body does not strengthen all tones alike. It has its own favourites, and they give each instrument its character. We come to that in <a href="why-a-violin-is-not-a-trumpet.html">Part 5</a>.

There are instruments that do without all this because the air itself is the string. You only have to blow. That is <a href="flutes-organs-and-clarinets.html">Part 3</a>.''', None)]
problems = [
 ('The lowest tone', 'A string is 65 cm long, and waves run along it at 143 m/s. What is its fundamental?', 'v/(2L) = 143/1.3 = 110 Hz, the A string of a guitar.'),
 ('Tension', 'A thin string has 0.4 g per metre, is 65 cm long and should give 330 Hz. What tension is needed?', 'v = 2 × 0.65 × 330 = 429 m/s. T = 0.0004 × 429² = 74 N, the weight of 7.5 kg.'),
 ('A semitone higher', 'By how much must the tension rise to make a string one semitone (6%) higher?', '1.06² = 1.12, so by 12%.'),
 ('Which are missing?', 'You pluck a string at a third of its length. Which harmonics are missing?', 'The third, sixth, ninth and so on. They have a resting point there.'),
 ('Beats', 'A fork gives 440 Hz. With a string you hear 3 beats a second. When you tighten the string, they become slower. What was its frequency?', '437 Hz. It was too low, since tightening brings it closer.'),
 ('Fingers on the string', 'How far from the bridge must you press a 65 cm string to get a fifth higher (3:2)?', 'Length 65 × 2/3 = 43.3 cm.')]
openq = [('Why does an old violin sound as it does?', 'Wood, varnish, age and habit all play a part. In blind tests players often prefer new ones.'), ('How exactly does a string excite the wood?', 'Computer models of whole pianos exist, but they still sound recognisably artificial.'), ('How does the hand of the player get into the tone?', 'Small changes of pressure and speed of the bow make a difference that is hard to measure.')]
tryit = [('Harmonics on a guitar.', 'Touch a string lightly above the 12th fret, pluck and lift the finger at once. You hear the second harmonic alone.'), ('Pluck and compare.', 'Pluck a guitar in the middle of the string, then right at the bridge.'), ('Rubber band.', 'Stretch a rubber band over an open box and over your hand. Which is louder?'), ('Film it.', 'Film a guitar string with a telephone. The strange snakes are caused by the camera reading line by line.')]
myths = [('A string swings at one frequency.', 'It swings in many patterns at once. All of them together are its sound.'), ('The string makes the sound of the guitar.', 'The wood does. The string alone is hardly audible.'), ('A plucked string swings as a smooth arc.', 'A kink runs to and fro along it.'), ('Three piano strings must be exactly equal.', 'A tiny difference makes the tone last longer.')]
keys = ['Between two fixed ends only whole numbers of half waves fit.', 'Pitch rises with tension and falls with length and weight.', 'The place where you pluck decides on the mixture of harmonics.', 'Every motion is a shape running to the right plus one running to the left.', 'The number of beats is the difference of the frequencies.']
quiz_intro = 'Ten quick questions on strings.'
people = [
 ('Pythagoras', 'about 570–495 BC<br>Greece', 'Whole numbers in music', 'Tradition credits Pythagoras with the discovery that simple ratios of length sound good together.'),
 ('Marin Mersenne', '1588–1648<br>France', '<em>Harmonie universelle</em> (1636)', 'Found the laws of the string and the first frequency of a note.'),
 ('Jean le Rond d’Alembert', '1717–1783<br>France', 'The equation of the string (1747)', 'Wrote down the first wave equation in history.'),
 ('Gabriel Weinreich', '1928–2023<br>United States', 'Coupled piano strings (1977)', 'Explained the long after-sound of the piano.')]
REFS = {
 'mersenne1636': ref('Mersenne, M.', 1636, 'Harmonie universelle', 'Sébastien Cramoisy, Paris.'),
 'dalembert1747': ref('d’Alembert, J. le R.', 1747, 'Recherches sur la courbe que forme une corde tenduë mise en vibration', '<em>Histoire de l’Académie royale des sciences et belles-lettres de Berlin</em>, 3: 214–219.'),
 'helmholtz1863': ref('Helmholtz, H.', 1863, 'Die Lehre von den Tonempfindungen als physiologische Grundlage für die Theorie der Musik', 'Vieweg, Braunschweig.'),
 'weinreich1977': ref('Weinreich, G.', 1977, 'Coupled piano strings', '<em>Journal of the Acoustical Society of America</em>, 62: 1474–1484.'),
 'fletcher1998': ref('Fletcher, N. H. &amp; Rossing, T. D.', 1998, 'The Physics of Musical Instruments', '2nd edition. Springer, New York.')}
glossary = [
 G('Fundamental frequency', 'The lowest frequency at which something swings by itself. It usually sets the pitch we hear.', 'fundamental frequencies'),
 G('Overtone', 'Any tone in a sound above the lowest one.', 'overtones')]
