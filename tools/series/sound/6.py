title = 'The Scale That Does Not Close'
summary = 'Twelve fifths should make seven octaves. They miss by a hair, and because of this hair every piano in the world is slightly out of tune, on purpose.'
stand = 'On old organs there was one interval that nobody was allowed to play. It howled so horribly that it was called the wolf.'
tags = ['sound', 'music', 'tuning', 'mathematics', 'hearing']
glance = (
 'why some notes blend and others rub, why an octave has twelve steps, why pure fifths and pure thirds cannot both be had, and how the piano gets out of the trap.',
 'Parts 2 and 5 on harmonics.',
 'four interactive figures: a curve of roughness, a spiral of fifths, four tunings to compare in all keys and scales with more or fewer steps, plus six worked problems.')
sections = [
 ('The Wolf in the Organ', '''
In 1722 Johann Sebastian Bach finished a collection of 24 preludes and fugues, one pair in every major and minor key. The title was a statement: <em>The <strong>Well-Tempered</strong> Clavier</em>. For on most keyboards of the time half of these keys were unplayable.

A common tuning of the 16th and 17th centuries had wonderfully pure thirds in C major, G major and F major. In exchange one fifth, usually between G sharp and E flat, was so far out that it howled. Musicians called it the <strong>wolf</strong> and kept away from it. If you had to accompany a singer who wanted the piece a semitone higher, you were in trouble.

Was the tuner to blame? No. The wolf is a piece of <strong>arithmetic</strong>. It can be moved about, or cut into slices and spread over all keys. But nobody can kill it. [[barbour1951]]''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('A search for the perfect scale.', 'The points are in order but not to scale.')),
 ('Smooth and Rough', '''
Two tones an octave apart blend so well that we give them the same name. Two neighbouring keys of a piano rub against each other. Why?

Think of the beats in Part 2. Two tones of 440 and 442 hertz swell and fade twice a second. At 440 and 470 it is thirty times a second. We can no longer count that, but we hear it as a buzzing <strong>roughness</strong>. Only when they are further apart does it disappear, because the ear then handles them separately.

In 1965 Reinier Plomp and Willem Levelt measured this with pure tones. Roughness is greatest at about a quarter of the ear’s “critical bandwidth”. [[plomp1965]] For pure tones nothing special happens at the octave or the fifth.

But real notes have <strong>harmonics</strong>. In a fifth, 3 to 2, every second harmonic of the upper note falls exactly on every third one of the lower. In between there is room. Shift one note a little, and all these pairs begin to rub. That is why the curve has sharp <strong>valleys</strong> at simple ratios: 2/1, 3/2, 4/3, 5/4.

If the instrument has other overtones, the valleys lie elsewhere. Gongs and bells need different scales. [[sethares1993]] And whether one <em>likes</em> smoothness is another matter. The Tsimane’, who live in the Bolivian rainforest and have hardly any contact with Western music, find rough chords just as pleasant as smooth ones. [[mcdermott2016]]''', ('rough', 'A landscape of roughness.', 'Change the number of harmonics, then listen to an interval.')),
 ('Twelve Fifths', '''
After the octave, the fifth is the smoothest interval. So let us build a scale from it. Start with a C and go up a fifth, always times 3/2: G, D, A, E, B. If you leave the octave, halve the frequency. New notes keep turning up, and after <strong>twelve</strong> steps you are back at C.

Almost. Twelve fifths are (3/2)¹² = 129.75. Seven octaves are 2⁷ = 128. The difference is <strong>1.4 percent</strong>, about a quarter of a semitone. It is called the Pythagorean comma.

And no other number of fifths helps. A power of 3 is odd, a power of 2 is even. They can <strong>never</strong> be equal. The spiral never closes, however far you go. It only comes close now and then: after 5 steps, after 12, then not until 41 and 53.

So the twelve notes of our octave are not a law of nature, but no accident either. Twelve is the first really good near miss. [[barbour1951]]''', ('spiral', 'A circle that is a spiral.', 'Add one fifth after another.')),
 ('A Choice of Evils', '''
It gets worse. A pure <strong>major third</strong> has the ratio 5/4. Four fifths up also lead to a third: C, G, D, A, E. But they give 81/64, which is audibly too wide. Pure fifths and pure thirds do not fit together.

So one has to choose. The <strong>Pythagorean</strong> tuning has pure fifths and harsh thirds. The <strong>meantone</strong> tuning makes every fifth a little narrow so that the thirds are pure. In exchange it has the wolf. <strong>Just</strong> intonation makes the main chords of one key perfect, and all the others suffer.

And then there is the radical solution: spread the error evenly. All twelve semitones are made equal, each with the factor <strong>¹²√2 = 1.05946</strong>. Prince Zhu Zaiyu worked out this number in China in 1584, to an astonishing number of places. Simon Stevin did it in the Netherlands soon after. [[barbour1951]] Now <em>no</em> interval is pure except the octave. The fifths are only 2 hundredths of a semitone too narrow, but the major thirds are 14 too wide. In return one can play in all keys, and all sound alike.

We have grown up with this and hardly notice it. Listen for yourself.''', ('tunings', 'Four tunings, twelve keys.', 'Choose a tuning and a key, then play the chord.')),
 ('Why Not Nineteen?', '''
Could we divide the octave into more steps? For the fifth, 12 is excellent. For the major third it is poor. With <strong>19</strong> equal steps thirds become better, with <strong>31</strong> nearly pure, and with <strong>53</strong> everything fits almost perfectly.

Instruments of this kind have been built. In the Teylers Museum in Haarlem there was an organ with 31 notes per octave from 1950 on, designed by the physicist Adriaan Fokker. It is only that people have ten fingers.

Other music goes other ways anyway. Arabic and Turkish music use steps between our notes. Indian musicians bend a note as the raga demands. Indonesian gamelan orchestras each have a tuning of their own. And singers and string players without a piano do not keep to the twelve steps either. They shift each chord a little until it sits.''', ('equal', 'More or fewer steps.', 'Choose the number and see how well fifth and third are hit.')),
 ('An Agreement', '''
So a scale is a compromise between the number 2, the number 3 and the number 5, which do not want to have anything to do with one another. Nature provides the harmonics. What we make of them is <strong>culture</strong>.

Even the absolute pitch is only agreed. The A at 440 hertz was fixed by an international conference in London in 1939. Bach’s A lay about a semitone lower, though it differed from town to town.

So far we have been looking at instruments. But we keep running into a strange device that calculates harmonics, adds missing tones and finds roughness unpleasant. It is time to look inside. On to <a href="the-ear.html">Part 7</a>.''', None)]
problems = [
 ('The comma', 'How large is the Pythagorean comma in cents (hundredths of a semitone)?', '1200 × log₂(129.746/128) = 23.5 cents.'),
 ('The equal fifth', 'An equal fifth has seven semitones. What is its ratio, and how far is it from 3/2?', '2^(7/12) = 1.4983. That is 0.11% too small, or 2 cents.'),
 ('The third of four fifths', 'What is the ratio of 81/64 to 5/4?', '81/80 = 1.0125, or 21.5 cents.'),
 ('Beats of a third', 'The third C to E on a piano is 261.6 and 329.6 Hz. The 5th harmonic of C and the 4th of E should agree. How fast do they beat?', '5 × 261.6 = 1,308.0; 4 × 329.6 = 1,318.5. 10.4 beats a second (with unrounded values).'),
 ('Frets', 'Where is the first fret of a guitar with a 65 cm string?', 'Length 65/1.05946 = 61.35 cm, so 3.65 cm from the nut.'),
 ('The fifth with 53 steps', 'How many of 53 equal steps make a fifth?', '53 × log₂1.5 = 31.003. So 31 steps, wrong by only 0.07 cents.')]
openq = [('Is the love of consonance inborn?', 'Studies with babies, animals and peoples without harmony contradict each other in part.'), ('What did Bach’s tuning sound like?', 'Not equal, most experts think. Some even read a recipe into a row of curls on the title page. It cannot be proved.'), ('Do keys have a character?', 'With equal tuning they ought to sound alike. Many musicians insist that they do not.')]
tryit = [('Beats in a third.', 'Play C and E on a piano and listen high up. You hear a fast trembling. It is the tuning error.'), ('Sing against the piano.', 'Sing a third with a friend, then check it with the piano.'), ('Calculate a scale.', 'Take 12 bottles or a rubber band and mark the lengths 1/1.05946ⁿ.'), ('Find the wolf.', 'In Figure 5 choose “Meantone” and look for the key that howls.')]
myths = [('A well-tuned piano is in tune.', 'Apart from the octaves, every interval is slightly off, by design.'), ('Twelve notes are a law of nature.', 'Twelve is a good near miss. Other cultures choose differently.'), ('“Well-tempered” means equal tuning.', 'Probably it meant an unequal tuning in which all keys can be used.'), ('The A has always been at 440 hertz.', 'That was agreed in 1939.')]
keys = ['Roughness arises when harmonics lie close together without coinciding.', 'Simple ratios are smooth because harmonics fall on each other.', 'Twelve pure fifths miss seven octaves by a quarter of a semitone.', 'Pure fifths and pure thirds exclude each other.', 'Equal temperament spreads the error over all keys.']
quiz_intro = 'Ten quick questions on scales.'
people = [
 ('Zhu Zaiyu', '1536–1611<br>China', 'Equal steps (1584)', 'Prince of the Ming dynasty. Calculated the twelfth root of two.'),
 ('Johann Sebastian Bach', '1685–1750<br>Germany', '<em>The Well-Tempered Clavier</em> (1722)', 'Showed that music can be made in all 24 keys.'),
 ('Adriaan Fokker', '1887–1972<br>Netherlands', 'An organ with 31 steps (1950)', 'Physicist who built instruments for pure thirds.'),
 ('Willem Levelt', 'Netherlands', 'The curve of roughness (1965)', 'With Reinier Plomp. Later a leading researcher on language.')]
REFS = {
 'barbour1951': ref('Barbour, J. M.', 1951, 'Tuning and Temperament: A Historical Survey', 'Michigan State College Press, East Lansing.'),
 'plomp1965': ref('Plomp, R. &amp; Levelt, W. J. M.', 1965, 'Tonal consonance and critical bandwidth', '<em>Journal of the Acoustical Society of America</em>, 38: 548–560.'),
 'sethares1993': ref('Sethares, W. A.', 1993, 'Local consonance and the relationship between timbre and scale', '<em>Journal of the Acoustical Society of America</em>, 94: 1218–1228.'),
 'mcdermott2016': ref('McDermott, J. H., Schultz, A. F., Undurraga, E. A. &amp; Godoy, R. A.', 2016, 'Indifference to dissonance in native Amazonians reveals cultural variation in music perception', '<em>Nature</em>, 535: 547–550.')}
glossary = [
 G('Equal temperament', 'A tuning in which all twelve semitones of the octave have the same ratio, the twelfth root of two.'),
 G('Pythagorean comma', 'The small difference between twelve pure fifths and seven octaves, about a quarter of a semitone.')]
