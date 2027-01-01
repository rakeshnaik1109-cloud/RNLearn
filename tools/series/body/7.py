title = 'Watching the Brain at Work'
summary = 'Coloured spots on a grey brain: is that what love looks like? What fMRI really measures, why a dead salmon reacted to photos, and how brain waves are heard within a thousandth of a second.'
stand = 'In 2009 researchers put a salmon into a scanner and showed it photographs of people. In its brain a few spots lit up. The salmon was dead and came from the supermarket.'
tags = ['medical imaging', 'brain', 'MRI', 'statistics', 'neuroscience']
glance = (
 'why blood flow betrays thinking, how slow and how small this signal is, how chance makes coloured spots, and what electricity and magnetism on the head can tell.',
 'Part 4.',
 'four interactive figures: a slow echo of thought, a signal in the noise, the dead salmon and a race between methods, plus six worked problems.')
sections = [
 ('Blood Goes Where Work Is Done', '''
Around 1880 the physiologist Angelo Mosso in Turin laid people on a finely balanced <strong>table</strong>. When they began to do arithmetic, the head end is said to have sunk a little. Mosso concluded: whoever thinks gets more blood in the head.

The idea was right. Nerve cells have no stores, so when they work, fresh blood flows in within seconds. And more oxygen arrives than they <strong>use</strong>.

In 1990 Seiji Ogawa noticed something handy. [[ogawa1990]] Blood without oxygen is slightly <strong>magnetic</strong> and disturbs the MRI signal, blood with oxygen is not. So where the brain works, the picture becomes brighter by about one per cent. No contrast agent, no radiation. This is <strong>functional MRI</strong>.

Since 1992 it has been possible to watch living people thinking. Or rather: to watch their <strong>blood</strong>.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a balance to a dead fish.', 'The points are in order but not to scale.')),
 ('A Slow Echo', '''
A nerve impulse takes a thousandth of a second. The blood reacts <strong>two seconds</strong> later, is at its peak after five and needs fifteen to calm down. fMRI therefore does not see the thought but its slow echo.

If two events follow each other after one second, they blur into one. That is why one often works in <strong>blocks</strong>: 20 seconds of looking at faces, 20 seconds of rest, and that ten times over. Or one scatters the events at irregular intervals and works out afterwards what belongs to what.

Besides, each measured cube, a <strong>voxel</strong>, is about two to three millimetres in size. It contains about a million nerve cells. One therefore sees that in a town the lights are on, and not who is talking about what.''', ('echo', 'Thought and blood.', 'Change the rhythm of the events.')),
 ('A Whisper in the Noise', '''
One per cent brighter is little. The noise of the scanner, breathing and the heartbeat are just as large. In a single curve one sees <strong>nothing</strong>.

So one asks statistically: does the brightness go along with the task? For this one calculates for each voxel how well its curve fits the expected one. Only if it fits better than chance would allow does it get a <strong>colour</strong>. The coloured spots are therefore not a photograph. They are a map of <strong>test results</strong>.

More repetitions help, but only with the square root: four times as long for half the noise. And whoever moves their head by a millimetre in time with the task produces wonderful spots that mean nothing.''', ('noise', 'Find the active voxel.', 'How often must one repeat?')),
 ('The Salmon', '''
A brain scan has about 100,000 voxels. If one tests each with an error rate of one in a thousand, then by chance <strong>a hundred</strong> light up, even if nothing is going on.

Craig Bennett and colleagues demonstrated this with a dead Atlantic salmon. [[bennett2010]] They showed it pictures and evaluated in the way usual at the time. Three voxels in its brain “reacted”. The study won an Ig Nobel Prize and changed practice: today one corrects for the <strong>many</strong> tests. With the correction the salmon stayed dark.

Another trap is reasoning <strong>backwards</strong>. If a region is active in fear, active does not mean fear. The amygdala also lights up at joy, surprise and novelty. Headlines such as “This is where love sits” come from this mistake.''', ('salmon', 'A dead fish.', 'Set the threshold and switch on the correction.')),
 ('Listening Directly', '''
Nerve cells work with electricity, and that can be measured outside. In 1924 Hans Berger in Jena recorded the first <strong>EEG</strong> of a human being, with electrodes on the scalp. It reacts within a thousandth of a second. But the skull blurs the currents: where exactly they come from is hard to say.

Each current has a magnetic field too, and that passes through the skull undisturbed. It is a <strong>billion</strong> times weaker than the Earth’s field. For <strong>MEG</strong> one needs a shielded room and quantum sensors, more on that in the series on <a href="../series/quantum-sensing-series.html">quantum sensing</a>.

So each method has its place: quick or exact, seldom both. Before an operation on the brain one combines them in order to spare speech and movement.''', ('race', 'Where and when?', 'Choose a method and compare.')),
 ('Reading Thoughts?', '''
Yes and no. In 2023 a program worked out the gist of stories that people heard in the scanner. But it needed 16 hours of training with <strong>this one</strong> person, and whoever thought of something else foiled it. Patients who seem to be unconscious have been able to answer questions by imagining playing tennis for yes. That is moving, and it is real.

Lie detectors made from brain scans, on the other hand, do not hold up in court.

All these methods struggle with noise. In X-rays and CT less noise means more <strong>dose</strong>. How little is enough, and may a computer make up the rest? On to <a href="noise-dose-and-clever-computers.html">Part 8</a>.''', None)]
problems = [
 ('Chance', '100,000 voxels, error rate 0.001. How many light up without a reason?', '100.'),
 ('Correction', 'One wants at most a 5% chance of even one false voxel. What error rate per voxel is that (Bonferroni)?', '0.05/100,000 = 5 × 10⁻⁷.'),
 ('Repetition', 'After 10 repetitions the noise is as large as the signal. What about 160?', 'Four times smaller.'),
 ('Voxel', 'A cubic millimetre of cortex has about 50,000 nerve cells. How many are there in a voxel of 3 mm side length?', '27 mm³: 1.35 million.'),
 ('Delay', 'Signals in nerves run at up to 100 m/s. How long does one take for 10 cm?', '1 ms. fMRI is some thousand times too slow for that.'),
 ('Field', 'The Earth’s field has 50 µT, the brain’s 100 fT. What is the ratio?', '5 × 10⁸.')]
openq = [('What does the brain do when it does nothing?', 'At rest large networks swing in step. What for, nobody knows exactly.'), ('How reliable are small studies?', 'In 2022 an analysis showed that links between brain and behaviour often need thousands of participants. Many older results have not been confirmed.'), ('May one read brain data?', 'Some states already protect it by law. What counts as a thought is open.')]
tryit = [('Mosso’s balance.', 'Measure your pulse before and during a hard mental sum. What changes?'), ('Chance hunt.', 'Toss a coin ten times and repeat it 50 times. Somebody gets eight heads. Are they a magician?'), ('Headlines.', 'Look for an article with a coloured brain. How many people were examined? Was there a correction?'), ('Alpha waves.', 'Look up what happens in the EEG when one closes one’s eyes.')]
myths = [('We use only ten per cent of our brain.', 'Over the day all of it is active. The coloured spots only show differences.'), ('The colours show where thinking happens.', 'They show where a statistical test succeeded.'), ('One can read thoughts with fMRI.', 'Only very roughly, after long training and with cooperation.'), ('Active means important.', 'Regions can be involved without being necessary. That is shown only by injuries.')]
keys = ['fMRI measures blood, not thoughts.', 'The signal comes two to five seconds late and amounts to one per cent.', 'Coloured spots are results of statistical tests.', 'With 100,000 tests one must correct for chance.', 'EEG and MEG are fast, fMRI is more exact in place.']
quiz_intro = 'Ten quick questions on the brain in the scanner.'
people = [
 ('Angelo Mosso', '1846–1910<br>Italy', 'The balance for blood in the head (around 1880)', 'Also measured tiredness of muscles.'),
 ('Hans Berger', '1873–1941<br>Germany', 'The first EEG of a human being (1924)', 'Was looking for a physical basis for telepathy. Waited five years before publishing.'),
 ('Seiji Ogawa', 'Japan', 'The signal behind functional MRI (1990)', 'Discovered it in rats that breathed different amounts of oxygen.'),
 ('Brenda Milner', 'England, Canada', 'Studying memory with patient H. M.', 'Showed that there are several kinds of memory, long before any scanner.')]
REFS = {
 'ogawa1990': ref('Ogawa, S. et al.', 1990, 'Brain magnetic resonance imaging with contrast dependent on blood oxygenation', '<em>Proceedings of the National Academy of Sciences</em>, 87: 9868–9872.'),
 'bennett2010': ref('Bennett, C. M. et al.', 2010, 'Neural correlates of interspecies perspective taking in the post-mortem Atlantic salmon', '<em>Journal of Serendipitous and Unexpected Results</em>, 1: 1–5.')}
glossary = [
 G('Functional MRI', 'A method that shows from the oxygen in the blood where the brain is working.'),
 G('Voxel', 'A small cube of a three-dimensional picture.', 'voxels'),
 G('Electroencephalography', 'Recording the electrical waves of the brain with electrodes on the scalp.')]
