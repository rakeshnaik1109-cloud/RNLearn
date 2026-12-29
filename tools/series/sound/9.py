title = 'Rooms and Echoes'
summary = 'Clap once and a room answers thousands of times. How walls make sound carry, why one hall sings and another mumbles, and why your bathroom likes your voice.'
stand = 'In 1895 a new lecture hall opened at Harvard. It was handsome and useless: every word hung in the air for five and a half seconds.'
tags = ['sound', 'acoustics', 'architecture', 'waves', 'music']
glance = (
 'how echoes add up to reverberation, how to calculate it on the back of an envelope, why whispers can cross a hall, and why every small room has favourite notes.',
 'Parts 1 and 3.',
 'four interactive figures: a clap in a room, a hall you furnish and hear, a gallery for whispers and the tones of a bathroom, plus six worked problems.')
sections = [
 ('Cushions by Night', '''
The lecture hall of the new Fogg Art Museum was a disaster. A spoken word took <strong>five and a half seconds</strong> to die away. By then the lecturer had said fifteen more. The president of Harvard gave the problem to a young assistant professor of physics, Wallace Sabine, who had never worked on sound.

Sabine had an organ pipe, a stopwatch and very good ears. And he had <strong>seat cushions</strong>, borrowed from a nearby theatre. He could only work at night, when the streets were quiet, and by morning the cushions had to be back. Night after night he and his assistants carried them over, laid out more and more of them, blew the pipe and measured until nothing was left to hear.

The more cushions, the shorter the sound. After thousands of measurements he saw the law behind it. It is so simple that it fits on a cinema ticket. With it one could for the first time <strong>calculate</strong> a hall before it was built. [[sabine1922]]''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From the whispering vault to the vineyard.', 'The points are in order but not to scale.')),
 ('A Thousand Answers', '''
You clap. The direct sound reaches you first. Then come the first <strong>reflections</strong> from walls, floor and ceiling, one after another. Each of them is reflected again. After a tenth of a second hundreds arrive together, and you can no longer tell them apart. This tail is the <strong>reverberation</strong>.

There is a neat trick for calculating it. Every reflection behaves as if it came straight from a <strong>mirror image</strong> of the source behind the wall. Images of images give further reflections. A room is then a whole city of invisible sources.

Do reflections disturb? The ear is generous. What arrives within about <strong>50 thousandths of a second</strong> it adds to the first sound, and speech becomes louder and clearer. Only later reflections are heard as an <strong>echo</strong>. Sound travels 17 metres in that time. That is why you need a wall at least 9 metres away for an echo, and in a living room there is none.

This is also why in a room the level does not fall by 6 decibels each time the distance doubles, as it does in <a href="what-sound-is.html">Part 1</a>. At some distance the walls provide more than the source itself.''', ('clap', 'One clap, many arrivals.', 'Change the room and listen to it.')),
 ('Sabine’s Law', '''
Each time sound hits a surface, part of it is lost. A bare wall takes 2 or 3 percent, a carpet a third, an open window everything. Sabine’s idea was to count everything in <strong>open windows</strong>. Ten square metres of cushion that swallow half are worth five square metres of window. Add it all up and call the sum <em>A</em>. Then the time in which the sound falls by 60 decibels is

<strong>T = 0.16 × V / A</strong>

with the volume <em>V</em> in cubic metres and <em>A</em> in square metres. Nothing more. It does not matter where the cushions lie, nor what shape the room has, as long as the sound is well mixed. [[sabine1922]]

For speech one wants less than a second. For a symphony around <strong>two seconds</strong>, so that the notes melt into one another. Organ music likes even more: it was written for cathedrals. [[beranek2004]]

The most important furniture is the <strong>audience</strong>. A clothed person swallows about half a square metre. That is why halls have thick seats: an empty one then takes as much as a full one, and the rehearsal sounds like the concert.''', ('sabine', 'Furnish a hall.', 'Choose volume, walls and audience, then play the tune.')),
 ('The Wandering Whisper', '''
Shape does matter where the sound is <strong>not</strong> well mixed. An ellipse has two special points, the foci. Whatever starts at one of them and is reflected once arrives at the other, from every direction. And all paths have the same length, so all arrives <strong>at the same time</strong>.

Such galleries can be found in the Capitol in Washington, in a passage of Grand Central Terminal in New York and in several old palaces. Two people whisper to each other across a crowded room, and nobody between them hears anything.

In St Paul’s Cathedral in London it works differently. There the sound creeps along the round wall, as Lord Rayleigh showed. Light does the same in tiny glass rings, and the waves there are still called whispering-gallery modes.

Architects fear hollow shapes. A dome above an audience gathers sound at some seats and starves others.''', ('whisper', 'Two foci.', 'Shift the speaker and bend the room.')),
 ('Why the Bathroom Sings', '''
In a small room something else takes over. A bathroom is a <strong>pipe in three directions</strong>. A wave that fits between two walls a whole number of half-lengths is amplified, and others are not. With hard tiles this resonance is strong.

For a wall distance of 2.5 metres the lowest tone is 69 hertz, then 137, 206, 274. A deep voice hits several of them and feels magnificent. In the corners <strong>all</strong> of these tones are loud, in the middle of the room many are missing altogether.

That is a problem for everyone who listens to music in a small room. The bass booms at one place and vanishes a metre away. In a large hall the resonances lie so close together that nobody hears them singly.

And above all, what makes a hall good? Two halls with the same reverberation can be as different as night and day. In the 1960s to 1980s it was found that <strong>sound from the side</strong> is decisive. It reaches the two ears differently and wraps the listener in music. [[barron1981]] Old narrow halls do this by themselves. Wide modern ones need help. Manfred Schroeder designed panels for them whose depths follow number theory and which scatter sound evenly. [[schroeder1979]]''', ('eigen', 'The favourite notes of a small room.', 'Find a resonance, then walk through it.')),
 ('The Room as Instrument', '''
Sabine’s first great test was the Symphony Hall in Boston, opened in 1900. It is still counted among the best in the world. [[beranek2004]] For him, though, the critics had scorn at first.

A room is the last instrument in every orchestra, and no one plays it. Composers knew this. Chant needs a stone vault. A string quartet drowns in it.

So far sound has been something that comes to us. In the last part we turn it round and <strong>use</strong> it: against noise, in the dark, and to look inside a living body. On to <a href="fighting-sound-with-sound.html">Part 10</a>.''', None)]
problems = [
 ('Back to the Fogg', 'The hall had about 2,740 m³ and 5.5 s of reverberation. How much absorption was there?', 'A = 0.161 × 2,740/5.5 = 80 m² of open window.'),
 ('With an audience', '300 people come, half a square metre each. What is the reverberation time now?', 'A = 80 + 150 = 230 m², so T = 0.161 × 2,740/230 = 1.9 s.'),
 ('The nearest echo', 'How far must a wall be for its reflection to come 50 ms late?', '343 × 0.05/2 = 8.6 m.'),
 ('A cathedral', 'A cathedral of 200,000 m³ has 4,000 m² of absorption. How long does it sound?', '0.161 × 200,000/4,000 = 8 s.'),
 ('How often?', 'In a room of 6 × 5 × 3 m the average path between two walls is 4V/S. How many reflections a second?', 'V = 90, S = 126, path 2.86 m. 343/2.86 = 120 a second.'),
 ('A tiled bathroom', 'Which tones fit between walls 2.0 m apart?', '343/(2 × 2.0) = 86 Hz and its multiples.')]
openq = [('What makes a hall great?', 'Reverberation, early side reflections and warmth all count. But no formula reliably predicts what listeners will love.'), ('Did ancient theatres have secrets?', 'Epidaurus is famous for its sound. Measurements find it good but not miraculous.'), ('Can a hall be simulated completely?', 'High notes behave like rays, low ones like waves. Combining both for a whole hall is still heavy work.')]
tryit = [('Clap your way home.', 'Clap in the bathroom, the stairwell, the living room and outdoors. Which room do you recognise with closed eyes?'), ('Find a wall by echo.', 'Clap in front of a large building and walk back until clap and echo separate.'), ('The favourite note.', 'Hum slowly upwards in the shower. At some notes the room joins in.'), ('Measure like Sabine.', 'Burst a paper bag in a large stairwell and stop the time until nothing is left.')]
myths = [('Reverberation and echo are the same.', 'An echo is a single late arrival. Reverberation is thousands that run together.'), ('Egg boxes make a room soundproof.', 'They swallow a little of the high tones and stop hardly anything.'), ('Good acoustics means no reverberation.', 'Music in a dead room sounds dry and small.'), ('A duck’s quack has no echo.', 'It has. It is only quiet and fades out softly.')]
keys = ['Reflections within about 50 ms help. Later ones are heard as echoes.', 'Reverberation time is 0.16 times volume divided by absorption.', 'An elliptical room carries a whisper from one focus to the other.', 'Small rooms favour certain bass notes, most strongly in the corners.', 'Great halls send early sound from the sides.']
quiz_intro = 'Ten quick questions on rooms.'
people = [
 ('Wallace Clement Sabine', '1868–1919<br>United States', 'The law of reverberation (1890s)', 'Founded room acoustics with an organ pipe, a stopwatch and borrowed cushions.'),
 ('Lord Rayleigh', '1842–1919<br>England', 'Whispering galleries', 'Explained why sound creeps along the wall in St Paul’s.'),
 ('Leo Beranek', '1914–2016<br>United States', 'A ranking of concert halls', 'Visited and measured halls all over the world.'),
 ('Manfred Schroeder', '1926–2009<br>Germany, United States', 'Panels from number theory (1975)', 'Used the arithmetic of remainders to scatter sound.')]
REFS = {
 'sabine1922': ref('Sabine, W. C.', 1922, 'Collected Papers on Acoustics', 'Harvard University Press.'),
 'schroeder1979': ref('Schroeder, M. R.', 1979, 'Binaural dissimilarity and optimum ceilings for concert halls: More lateral sound diffusion', '<em>Journal of the Acoustical Society of America</em>, 65: 958–963.'),
 'barron1981': ref('Barron, M. &amp; Marshall, A. H.', 1981, 'Spatial impression due to early lateral reflections in concert halls: The derivation of a physical measure', '<em>Journal of Sound and Vibration</em>, 77: 211–232.'),
 'beranek2004': ref('Beranek, L.', 2004, 'Concert Halls and Opera Houses: Music, Acoustics, and Architecture', '2nd edition. Springer, New York.')}
glossary = [
 G('Reverberation time', 'The time in which the sound in a room falls by 60 decibels after the source has stopped.', 'reverberation times'),
 G('Sound absorption', 'The loss of sound at a surface, often counted as an equal area of open window.')]
