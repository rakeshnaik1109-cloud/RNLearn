title = 'Why a Violin Is Not a Trumpet'
summary = 'Same note, same loudness, and yet anyone can tell the two apart. What gives a sound its colour, what the ear ignores, and what the first tenth of a second reveals.'
stand = 'Play a piano recording backwards. Every note has exactly the same mixture of harmonics as before. And yet you would swear that it is an organ or an accordion.'
tags = ['sound', 'music', 'timbre', 'fourier', 'hearing']
glance = (
 'how to build any tone from sine waves, why the ear ignores half of the information, what the beginning of a tone tells, and why you hear bass that is not there.',
 'Parts 2 and 3.',
 'four interactive figures: a mixing desk for harmonics, shuffled waves that sound the same, a tone without its beginning and a missing fundamental, plus six worked problems.')
sections = [
 ('A Test in the Dark', '''
In a hotel room in Indianapolis in 2010, musicians with dark goggles tried six violins. Three were modern. Three were by old Italian masters, two of them by Antonio Stradivari, together worth about ten million dollars. Which would the players like to take home? Most chose a <strong>new</strong> one. The least popular was a Stradivari. [[fritz2012]] In later tests listeners in halls also preferred the new ones, and they could not say which were old. [[fritz2017]]

So experts can hardly tell an old violin from a new one. But a child can tell a violin from a trumpet, after a fraction of a second, over a bad telephone line.

What exactly is it that we recognise there? Pitch and loudness are the same. The rest is called <strong>tone colour</strong> or timbre. A famous definition says only what it is not: whatever makes two sounds of the same pitch and loudness different. We can do better.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('How sound was taken apart and put together again.', 'The points are in order but not to scale.')),
 ('A Recipe of Sine Waves', '''
In 1822 Joseph Fourier claimed, in a book on heat, that <strong>every</strong> repeating curve can be built from sine waves whose frequencies are 1, 2, 3 times the lowest. His colleagues hardly believed it. For us it means: a steady tone is completely described by a list of strengths, one for each harmonic. This list is called its <strong>spectrum</strong>. [[helmholtz1863]]

A single harmonic is a pure tone. It sounds like a tuning fork, smooth and boring. If the strengths fall off slowly, the tone becomes bright and sharp. If only the odd ones are there, it becomes hollow, like a clarinet.

A simple number says a lot: the <strong>centre of gravity</strong> of the spectrum. The higher it lies, the brighter the tone appears. In experiments in which people judge how similar instruments sound, this brightness comes out as one of the most important directions, next to the speed of the beginning. [[grey1977]]

Mix your own tone in the figure. The organ builders of the Middle Ages did the same: each stop adds a row of pipes for one harmonic.'''.replace('His colleagues','Many colleagues'), ('build', 'A mixing desk.', 'Push the six sliders and listen.')),
 ('What the Ear Ignores', '''
The recipe is missing something. For each sine wave one must say not only how strong it is but also <strong>where it begins</strong>: with a crest, a trough or in between. Shift the waves against each other, and the shape of the curve changes completely.

And the sound? It stays almost <strong>the same</strong>. Georg Simon Ohm, known for electrical resistance, suspected this in 1843. Helmholtz tested it with tuning forks driven by electromagnets. The ear lists the strengths and hardly cares how the waves are shifted.

So two curves that look totally different can sound equal. Whoever looks at a wave on a screen and tries to guess the sound will often be wrong.

The rule has limits. With low notes and headphones one hears small differences. And between the <strong>two ears</strong> shifts matter very much, as we shall see in <a href="the-ear.html">Part 7</a>. But as a first rule it holds, and it is a hint at how the ear works.''', ('phase', 'Two curves, one sound.', 'Shuffle the waves and compare by ear.')),
 ('The First Tenth of a Second', '''
Around 1964 researchers cut the <strong>beginnings</strong> off recorded notes and played the rest to musicians. Suddenly many could no longer say what they heard. [[saldanha1964]] A piano without its attack resembles a flute or an organ.

No real tone is steady. It has a beginning, a life and an end. A piano note comes at once and fades. A violin takes a tenth of a second to get going, with much scratching. A flute begins with a hiss. In a trumpet the harmonics come in <strong>one after another</strong>, the low ones first.

Jean-Claude Risset found this in the 1960s when trying to imitate a trumpet with a computer. With a fixed spectrum it sounded like an electric organ. Only when the high harmonics came later and grew with the loudness did it sound like a trumpet. [[risset1969]] Synthesisers have used the trick ever since.

The figure plays a note forwards, backwards and without its beginning. The harmonics are the same each time.''', ('attack', 'The life of a tone.', 'Shape it, then play it backwards.')),
 ('Bass That Is Not There', '''
Now a puzzle. A tone consists of 100, 200, 300, 400 hertz and so on. We hear the pitch of 100. Take away the 100. What do we hear? <strong>Still 100</strong>, only a little thinner. Take away the 200 as well. Still 100.

Jan Schouten studied this in the Netherlands around 1940. The remaining waves still repeat a hundred times a second <strong>together</strong>, and the brain recognises the pattern: which tone could have 300, 400 and 500 as multiples? Only 100. [[schouten1940]]

It works even if you play part of the harmonics to the left ear and part to the right. So the pitch is not made in the ear alone but further in, in the brain.

You use this every day. Old telephone lines carried nothing below 300 hertz, and yet one could tell a deep voice. A telephone’s tiny loudspeaker produces hardly any bass, and yet you follow the bass line. You also know it from the strike note of the bell in <a href="drums-bells-and-plates.html">Part 4</a>.''', ('missing', 'Remove the fundamental.', 'Cut away the lowest harmonics one by one.')),
 ('A Sum of Hints', '''
So what tells a violin from a trumpet? The mixture of harmonics, their coming and going, a hiss here, a scratch there, a gentle trembling, and the body of the instrument, which strengthens certain frequencies always in the same places. No single feature is enough. The brain gathers hints, as one recognises a face.

But why do we use just these notes in music and not others? Why twelve in an octave? And why is every piano in the world slightly out of tune, on purpose? Now that we know harmonics, we can answer that. On to <a href="the-scale-that-does-not-close.html">Part 6</a>.''', None)]
problems = [
 ('Centre of gravity', 'A tone has harmonics 1, 2 and 3 with strengths 6, 3 and 1. Where is the centre of gravity?', '(1 × 6 + 2 × 3 + 3 × 1)/10 = 1.5 times the fundamental.'),
 ('Missing', 'You hear 600, 800 and 1,000 Hz at once. What pitch do you perceive?', '200 Hz, the largest number that divides all three.'),
 ('A square wave', 'A square wave has only odd harmonics with strength 1/n. How strong is the ninth compared with the first, in decibels?', '20 log(1/9) = −19 dB.'),
 ('Telephone', 'An old telephone carries 300 to 3,400 Hz. Which harmonics of a voice of 120 Hz get through?', 'From the 3rd (360 Hz) to the 28th (3,360 Hz).'),
 ('Highest note', 'The highest note of a piano is 4,186 Hz. How many of its harmonics can a person hear who hears up to 15,000 Hz?', '15,000/4,186 = 3.6, so three. High notes all sound rather alike.'),
 ('How many curves?', 'Each of 10 harmonics can start in 8 different positions. How many curves with the same spectrum are there, if the first stays fixed?', '8⁹ = 134 million. To the ear they are nearly all the same.')]
openq = [('How many directions does tone colour have?', 'Brightness and attack are certain. For the third, every study finds something else.'), ('How does the brain separate instruments playing together?', 'It is called the cocktail party problem. Machines have only recently learnt to do it tolerably.'), ('Do old violins have a secret?', 'If they do, blind tests have not found it so far.')]
tryit = [('Backwards.', 'Record a piano or guitar note with a telephone and play it backwards.'), ('Sing on one note.', 'Sing oo, oh, ah, ee on one note. Only the colour changes.'), ('Tap a glass.', 'Tap it, then rub its rim. It is the same tone with a different beginning.'), ('Look at a spectrum.', 'A free spectrum app shows the harmonics of your voice in real time.')]
myths = [('The shape of the wave is the sound.', 'Quite different shapes can sound the same.'), ('A piano is recognised by its harmonics.', 'Backwards it has the same ones and nobody recognises it.'), ('If you hear a deep tone, a deep tone is there.', 'The brain adds it if the higher harmonics fit.'), ('Old Italian violins always win.', 'In blind tests they often lose.')]
keys = ['A steady tone is a mixture of harmonics, its spectrum.', 'Brightness is the centre of gravity of the spectrum.', 'The ear hardly notices how the waves are shifted against each other.', 'The beginning of a tone often reveals the instrument.', 'The brain hears a fundamental even if it is missing.']
quiz_intro = 'Ten quick questions on the colour of sound.'
people = [
 ('Joseph Fourier', '1768–1830<br>France', 'Everything from sine waves (1822)', 'Found the mathematics of tone colour in a book on heat.'),
 ('Georg Simon Ohm', '1789–1854<br>Germany', 'The ear as an analyser (1843)', 'Claimed that the ear hears sine waves and nothing else.'),
 ('Jan Schouten', '1910–1980<br>Netherlands', 'The missing fundamental (1940)', 'Showed that pitch does not need the lowest tone.'),
 ('Jean-Claude Risset', '1938–2016<br>France', 'Computer trumpets (1960s)', 'Composer and physicist. Found out what makes brass sound like brass.')]
REFS = {
 'helmholtz1863': ref('Helmholtz, H.', 1863, 'Die Lehre von den Tonempfindungen als physiologische Grundlage für die Theorie der Musik', 'Vieweg, Braunschweig.'),
 'schouten1940': ref('Schouten, J. F.', 1940, 'The residue and the mechanism of hearing', '<em>Proceedings of the Koninklijke Nederlandse Akademie van Wetenschappen</em>, 43: 991–999.'),
 'saldanha1964': ref('Saldanha, E. L. &amp; Corso, J. F.', 1964, 'Timbre cues and the identification of musical instruments', '<em>Journal of the Acoustical Society of America</em>, 36: 2021–2026.'),
 'risset1969': ref('Risset, J.-C. &amp; Mathews, M. V.', 1969, 'Analysis of musical-instrument tones', '<em>Physics Today</em>, 22(2): 23–30.'),
 'grey1977': ref('Grey, J. M.', 1977, 'Multidimensional perceptual scaling of musical timbres', '<em>Journal of the Acoustical Society of America</em>, 61: 1270–1277.'),
 'fritz2012': ref('Fritz, C., Curtin, J., Poitevineau, J., Morrel-Samuels, P. &amp; Tao, F.-C.', 2012, 'Player preferences among new and old violins', '<em>Proceedings of the National Academy of Sciences</em>, 109: 760–763.'),
 'fritz2017': ref('Fritz, C., Curtin, J., Poitevineau, J. &amp; Tao, F.-C.', 2017, 'Listener evaluations of new and Old Italian violins', '<em>Proceedings of the National Academy of Sciences</em>, 114: 5395–5400.')}
glossary = [
 G('Timbre', 'The colour of a sound: what makes two sounds of the same pitch and loudness different.', 'timbres', 'tone colour'),
 G('Missing fundamental', 'A pitch that is heard although the lowest frequency of the tone is absent.')]
