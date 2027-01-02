title = 'The Fingerprint of an Illness'
summary = 'Every tissue sends back a little light with a changed colour, a fingerprint of its molecules. Rough silver makes it louder. But can one read an illness from it, and when does one fool oneself?'
stand = 'In 2015 surgeons in Montreal held a pen of light against the brain during an operation. Within a fraction of a second a computer said: tumour. It was right nine times out of ten. How does one make sure of such a sentence?'
tags = ['biophotonics', 'Raman scattering', 'SERS', 'diagnostics', 'machine learning']
glance = (
 'what a Raman spectrum of tissue shows, which laser to choose, why a few hot spots make up the whole signal, how to take a mixture apart, and how easily a computer finds differences that are not there.',
 'Parts 1 and 2. A Molecule’s Whisper in the series Plasmonics helps.',
 'four interactive figures: a spectrum with the right laser, a mixture to take apart, hot spots and chance, and a classifier that fools itself, plus six worked problems.')
sections = [
 ('A Pen That Asks the Tissue', '''
The dye from <a href="the-tumour-that-glows.html">Part 5</a> shows one thing only: itself. Raman light shows <strong>everything</strong>, though quietly.

One shines a laser on tissue. Almost all the light comes back with its colour unchanged. But about one photon in ten million has made a molecule <strong>vibrate</strong> on the way and has paid for it with a little energy. It comes back slightly redder. By how much depends on the molecule (see <a href="a-molecules-whisper.html">A Molecule’s Whisper</a>).

Fat, protein and DNA each give their own pattern of lines. A tumour has more DNA and protein and less fat than healthy brain, as its cells divide fast and the fatty sheaths of the nerves are missing. A team in Montreal held a probe the size of a pen against the brain and had a computer compare the patterns. It told tumour and healthy tissue apart with a hit rate of about <strong>90 per cent</strong>, even where only a few tumour cells were scattered about. [[jermyn2015]]

That sounds convincing. This part also shows why one should be careful with such numbers.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a beam of sunlight to a pen in the operating theatre.', 'The points are in order but not to scale.')),
 ('Which Laser?', '''
The shorter the wave, the louder the whisper: Raman light grows with the <strong>fourth power</strong> of the frequency. Green light of 532 nanometres gives almost five times as much as infrared of 785. So take green?

No, for tissue. Green light also makes the tissue <strong>glow</strong>, as in Part 5. This glow is a thousand times stronger than the Raman lines and lies exactly on top of them. One can subtract the hill, but not its <strong>noise</strong>: photons arrive irregularly, and if there are a million, they fluctuate by a thousand. In this fluctuation the small line drowns.

At 785 nanometres there is hardly any glow, and light gets deeper. That is why this is the usual choice for tissue. At 1,064 it is even darker, but there the whisper is very quiet, and the good silicon cameras are blind.

One rule is always true: noise falls only with the <strong>root</strong> of the time. Whoever wants half the noise must wait four times as long. During an operation nobody has that much time.''', ('noise', 'Get the line out of the noise.', 'Choose the laser and the time.')),
 ('Taking a Mixture Apart', '''
A spectrum of tissue is a <strong>sum</strong>. Fat contributes some lines, protein others, and some lie on top of each other. If one knows the spectra of the pure substances, one can ask: how much of each do I have to add up to get the measured curve?

Try it by hand. You will notice that it works well, and how one judges it: one looks at what is <strong>left over</strong>. If only noise remains, the recipe is right. If a bump remains, then either the amounts are wrong or something is in there that you have not thought of.

The computer does the same in one step. The method is called least squares and is more than 200 years old. For tissue it has a great advantage over cleverer methods: one can <strong>understand</strong> the result. “More DNA, less fat” is a statement that a pathologist can check under the microscope.''', ('mix', 'Mix the tissue.', 'Find the amounts of fat, protein and DNA.')),
 ('Hot Spots and Chance', '''
For traces in blood or saliva the whisper is far too quiet. There <strong>rough silver or gold</strong> helps, as explained in <a href="the-narrowest-gap.html">The Narrowest Gap</a>: in gaps of a few nanometres light is so concentrated that the signal of a molecule grows by many millions of times. Since 1997 one has even seen single molecules. [[nie1997]]

But here is the catch: the signal is <strong>unfair</strong>. In 2008 researchers in Illinois measured on a silver surface how the strengths are distributed. Of a million molecules the 63 best placed delivered <strong>a quarter</strong> of the whole signal, and the worst 61 per cent together only 4 per cent. [[fang2008]]

This means: whoever measures few molecules is playing the <strong>lottery</strong>. One spot on the chip gives ten times as much as its neighbour, although the same solution is on it. This is the main reason why this method, after fifty years of research, is still rarely found in hospitals. What helps are evenly made surfaces, measuring at many points and a known substance that goes along as a yardstick.''', ('hot', 'The same solution, twelve spots.', 'How much do the spots differ?')),
 ('The Computer That Finds What Is Not There', '''
Now the most important figure of this part. You have spectra of ill and healthy people and have a computer learn the difference. It hits 95 per cent. Excellent?

Set the real difference to <strong>zero</strong>. Both groups are then pure chance. And the computer still finds a rule that fits almost perfectly, as long as you have <strong>few people and many measured values</strong>. For among hundreds of numbers there are always some that happen to be higher in one group. Only with <strong>new</strong> people does it become clear that the rule is worth nothing.

That is why one must test on people whom the computer has never seen. Not on other <strong>spectra</strong> of the same people: that is the most common mistake, since a person resembles themselves. Nor should the ill have been measured on Monday and the healthy on Friday, or else the computer learns the day of the week.

How many people does one need? For a reasonably certain hit rate about 75 to 100 test cases per group. [[beleites2013]] Many studies had twenty.''', ('fool', 'Learn from chance.', 'Set the real difference to zero.')),
 ('Honest Fingerprints', '''
Raman light is a wonderful tool: no dye, no cut, a fingerprint of everything that is there. In operating theatres, and in the search for bacteria in blood, it is being tested in earnest. For the great promise of “a drop of saliva and you know whether you have cancer” the evidence is still missing.

Whoever reads about such a test can ask three questions. How many <strong>people</strong> were there, not spectra? Was it tested on people from <strong>another</strong> hospital? And can anyone say <strong>which molecule</strong> makes the difference? More on this is in <a href="is-that-a-tumour.html">Is That a Tumour?</a> and in the series <a href="../series/making-sense-of-data.html">Making Sense of Data</a>.

If one already knows which molecule one is looking for, there is a more direct way: one builds a <strong>trap</strong> that only this one fits into, and waits until something gets caught. On to <a href="a-needle-in-a-drop-of-blood.html">Part 7</a>.''', None)]
problems = [
 ('Fourth power', 'How much louder is Raman light at 532 than at 785 nm?', '(785/532)⁴ = 4.7 times.'),
 ('Colour', 'A laser of 785 nm excites a vibration of 1,003 per cm. At what wavelength does the light come back?', '1/785 nm = 12,739 per cm. 12,739 − 1,003 = 11,736 per cm, i.e. 852 nm.'),
 ('Noise', 'On a background of 1,000,000 photons sits a line of 2,000. How many times larger than the noise is it? And after four times the time?', '2,000/1,000 = 2. After four times the time 8,000/2,000 = 4.'),
 ('Lottery', 'In a spot there are on average 2 of the best places. What is the chance that there is none?', 'e^−2 = 14%.'),
 ('Chance', 'You test 500 values, each with a 5% chance of a false hit. How many “differences” do you find in pure chance?', 'About 25.'),
 ('Test cases', 'A test is right for 18 of 20 people. What is the rough uncertainty of the 90%?', '√(0.9 × 0.1/20) = 6.7 points. So anything between about 70 and 97% would be compatible with it.')]
openq = [('Can one make even surfaces?', 'There are many proposals, from ordered patterns to silver rods grown at a slant. Cheap, even and durable at the same time is still difficult.'), ('Do the differences hold elsewhere?', 'Spectra depend on the device, the age of the sample and the diet of the people. Large studies with many hospitals are rare.'), ('What does a learning machine actually look at?', 'Methods that show which lines counted help to recognise nonsense. They do not replace a test on new people.')]
tryit = [('Lottery with dice.', 'Roll five dice and count only sixes, each worth 100 points. Repeat ten times. How much do the sums differ?'), ('Find a false rule.', 'Ask ten friends 30 questions (shoe size, favourite colour …). Is there a question that separates those with glasses from those without? Test it on ten others.'), ('Read a headline.', 'Look for a report on a new cancer test. How many people were in the study?'), ('Noise in the phone.', 'Photograph a dark corner with a short and a long exposure. Which picture has more grain?')]
myths = [('Raman light shows cancer.', 'It shows molecules. Whether cancer is behind it has to be learned and tested.'), ('The stronger the amplification, the better the measurement.', 'If it is uneven, one measures above all chance.'), ('95 per cent hit rate is proof.', 'Only on people the computer has never seen, and only with enough of them.'), ('More measured values are always better.', 'With few people, more values mean more false patterns.')]
keys = ['Raman light gives a fingerprint of fat, protein and DNA without any dye.', 'For tissue one takes infrared lasers, since there the background glow is weak.', 'In hot spots a few molecules deliver a large part of the signal.', 'A spectrum can be taken apart into known substances, and the rest shows whether it is right.', 'A classifier counts only if it has been tested on new people.']
quiz_intro = 'Ten quick questions on fingerprints made of light.'
people = [
 ('C. V. Raman', '1888–1970<br>India', 'Light that changes its colour (1928)', 'Discovered it with simple means in Kolkata. Nobel Prize 1930.'),
 ('Martin Fleischmann', '1927–2012<br>Czechoslovakia and United Kingdom', 'Loud Raman light from rough silver (1974)', 'With Patrick Hendra and James McQuillan in Southampton. The cause was understood only later.'),
 ('Shuming Nie', 'China and United States', 'Single molecules in hot spots (1997)', 'With Steven Emory. Later also particles that mark tumours.'),
 ('Frédéric Leblond', 'Canada', 'The Raman pen in brain surgery (2015)', 'Worked with the surgeon Kevin Petrecca.')]
REFS = {
 'jermyn2015': ref('Jermyn, M. et al.', 2015, 'Intraoperative brain cancer detection with Raman spectroscopy in humans', '<em>Science Translational Medicine</em>, 7: 274ra19.'),
 'nie1997': ref('Nie, S. &amp; Emory, S. R.', 1997, 'Probing single molecules and single nanoparticles by surface-enhanced Raman scattering', '<em>Science</em>, 275: 1102–1106.'),
 'fang2008': ref('Fang, Y., Seong, N.-H. &amp; Dlott, D. D.', 2008, 'Measurement of the distribution of site enhancements in surface-enhanced Raman scattering', '<em>Science</em>, 321: 388–392.'),
 'beleites2013': ref('Beleites, C., Neugebauer, U., Bocklitz, T., Krafft, C. &amp; Popp, J.', 2013, 'Sample size planning for classification models', '<em>Analytica Chimica Acta</em>, 760: 25–33.')}
glossary = [
 G('Spectral unmixing', 'Working out from the spectrum of a mixture how much of each known substance it contains.')]
