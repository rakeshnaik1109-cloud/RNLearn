title = 'Spins in a Scanner'
summary = 'A magnet strong enough to lift a car, a radio that listens to water, and hammering like a building site. How MRI works, step by step and without any radiation.'
stand = 'You consist mostly of water, and in each drop of it there are more tiny magnets than stars in the universe. In a scanner they all turn to attention, and then one talks to them by radio.'
tags = ['medical imaging', 'MRI', 'magnetism', 'physics', 'medicine']
glance = (
 'why hydrogen nuclei behave like tops, where the signal comes from, how contrast arises from waiting times, how place becomes pitch, and why it is so loud.',
 'Part 1 and Part 2 help.',
 'four interactive figures: a tilted top, a brain in several contrasts, a place turned into notes and a picture made of waves, plus six worked problems.')
sections = [
 ('Tops of Water', '''
The nucleus of the <strong>hydrogen</strong> atom behaves like a small magnet that spins. In everyday life all of them point in random directions. In the strong field of a scanner they align, though only just: of a million a mere <strong>ten</strong> more point along the field than against it. But in a drop of water there are so many that it is enough.

If one pushes a spinning top, it doesn’t fall over but circles. The nuclei do the same, and their speed depends only on the <strong>field strength</strong>: 42.6 million turns per second and tesla. In a usual scanner of 1.5 tesla that makes 64 megahertz. That is a <strong>radio frequency</strong>.

If one sends in radio waves of exactly this pitch, the nuclei tip over, all in step. Turned sideways they circle like a tiny dynamo and send a signal back. Every other pitch leaves them cold.

Felix Bloch and Edward Purcell discovered that independently in 1946. You will find more about the top in <a href="spin-and-magnetism.html">Spin and Magnetism</a>.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a beam of atoms to a brain.', 'The points are in order but not to scale.')),
 ('Tip and Listen', '''
The pulse lasts a few thousandths of a second. The <strong>longer</strong> or stronger it is, the further the nuclei tip. At 90 degrees the signal is largest, at 180 they are upside down, and nothing is to be heard.

Afterwards two things happen at the same time. The nuclei turn <strong>back</strong> to the field. In fat that takes a quarter of a second, in water four. This is called <strong>T1</strong>. And they get <strong>out of step</strong>, since each feels a slightly different field. Then their signals cancel out. This is <strong>T2</strong>, a few hundredths of a second in tissue, two seconds in water.

In 1971 Raymond Damadian found that these times are <strong>different</strong> in tumours. [[damadian1971]] So one could tell them apart. But from where in the body did the signal come? Nobody knew.''', ('tip', 'The tilted top.', 'Set field and pulse, then listen.')),
 ('One Brain, Many Pictures', '''
With CT each tissue has one value. With MRI one can decide <strong>what one asks for</strong>.

If one repeats the pulses quickly, only tissue with a short T1 has recovered: fat and white matter are bright, water dark. If one waits a long time before listening, only what stays in step for long is left: water shines. It is as if one had several different cameras for the same brain.

With <strong>strokes</strong> there is a special trick. One measures how freely water moves. In cells that are dying they swell, and the water is trapped. This shows within <strong>minutes</strong>, when a CT does not yet reveal anything.

The price: each contrast needs its own measurement. That is why an examination takes 20 to 40 minutes, and why one must lie still.''', ('weigh', 'Play with the waiting times.', 'Make the lesion visible.')),
 ('Place Becomes Pitch', '''
On 2 September 1971 Paul Lauterbur was eating a hamburger in Pittsburgh when the idea came. Lauterbur wrote it on the next best thing, a napkin.

It is this: let the field be <strong>a little stronger</strong> on the left than on the right. Then the nuclei on the left circle a little faster, and their note is <strong>higher</strong>. So from the pitch one hears the place. If one takes the signal apart into its notes, one has a shadow of the body, as in CT. [[lauterbur1973]] The first picture showed two test tubes of water, and the journal at first rejected it.

These additional fields, the <strong>gradients</strong>, have to be switched on and off a thousand times a second. The forces make the coils bang like a loudspeaker. That is the <strong>hammering</strong>. It gets as loud as a rock concert, hence the earplugs.''', ('place', 'Two tubes of water.', 'Turn on the gradient.')),
 ('A Picture Made of Waves', '''
Today one no longer uses shadows. Peter Mansfield and others turned the process round: one collects, line by line, how strongly each <strong>wave pattern</strong> is contained in the picture. Coarse waves, fine waves, in all directions. This collection is called <strong>k-space</strong>. It looks like a star in fog.

In its <strong>centre</strong> are the coarse patterns: bright and dark. At the <strong>edge</strong> are the fine ones: edges and details. From all together the computer calculates the picture in a flash, with the Fourier transform.

This has a practical side. Who wants to go fast can leave out lines. But if one takes only every second one, the picture <strong>folds</strong> on to itself. With many coils that listen from different sides at the same time the computer can unfold it. So examinations have become three to ten times faster.''', ('waves', 'Collect wave patterns.', 'Which part is left out, and what happens then?')),
 ('The Strongest Magnet Around', '''
The magnet is a coil of superconducting wire in liquid helium at −269 degrees. Once started, the current flows <strong>for ever</strong>. So it is never off, not even at night. Scissors, oxygen bottles and wheelchairs become projectiles. That is why one is asked so precisely about metal.

MRI shows structure better than anything else. But a tumour that is dead after chemotherapy looks almost the same as a living one. To tell them apart one would need to see not what something <strong>looks like</strong> but what it <strong>does</strong>. What it eats, for example. On to <a href="following-the-sugar.html">Part 5</a>.''', None)]
problems = [
 ('Radio', 'What frequency do the nuclei have at 3 tesla?', '42.6 × 3 = 128 MHz, just above VHF radio.'),
 ('Surplus', 'Of a million nuclei 10 more point along the field. How many are there in a cubic millimetre of water (6.7 × 10¹⁹ nuclei)?', '6.7 × 10¹⁴.'),
 ('Gradient', 'The field rises by 10 mT per metre. How much does the frequency differ over 1 mm?', '42.6 MHz/T × 10⁻⁵ T = 426 Hz.'),
 ('T1', 'How much of its magnetisation has tissue with T1 = 900 ms regained after 900 ms?', '1 − 1/e = 63%.'),
 ('T2', 'What is left of the signal after 100 ms, at T2 = 80 ms and at T2 = 2,000 ms?', '29% and 95%. Water outshines everything.'),
 ('Time', '256 lines, 2 seconds each. How long does a picture take?', '8.5 minutes. Hence the search for short cuts.')]
openq = [('How little field is enough?', 'Devices with a twentieth of the field run from a socket and come to the bedside. Computers make up for part of the lost quality.'), ('How much field is useful?', 'In France a brain has been examined at 11.7 tesla. Details of 0.2 millimetres are visible, but people can get dizzy.'), ('Can MRI dispense with waiting?', 'With fingerprinting methods many properties are measured at once in a few minutes.')]
tryit = [('A top.', 'Spin a top and push it gently. It does not fall over but circles. Does it circle faster or more slowly when it is slower?'), ('Listen.', 'Search for “MRI sounds”. Each rhythm is a different measurement.'), ('Two notes.', 'Play two notes at once on a piano app. Can you tell them apart? That is how the scanner finds two places.'), ('Compasses.', 'Put a magnet near a compass and flick the needle. It swings faster the nearer the magnet is.')]
myths = [('MRI uses radioactive rays.', 'It works with magnets and radio waves. The word “nuclear” was dropped from its name for fear of misunderstanding.'), ('The magnet is switched on for the picture.', 'It is always on.'), ('MRI is better than CT.', 'It shows soft tissue better, CT bones, lungs and everything that has to be quick.'), ('The noise comes from the tube turning.', 'Nothing turns. The gradient coils are vibrating.')]
keys = ['Hydrogen nuclei circle in a magnetic field at a radio frequency.', 'A radio pulse tips them, and they send a signal back.', 'The choice of waiting times decides which tissue is bright.', 'Gradients turn place into pitch.', 'The picture is calculated from wave patterns in k-space.']
quiz_intro = 'Ten quick questions on MRI.'
people = [
 ('Isidor Rabi', '1898–1988<br>Poland, United States', 'Magnetic resonance with beams of atoms (1938)', 'Saw a mirrored face in a scanner fifty years later and said: I never thought my work would come to this.'),
 ('Paul Lauterbur', '1929–2007<br>United States', 'Pictures by gradients (1973)', 'The idea came over a hamburger. Nobel Prize 2003.'),
 ('Peter Mansfield', '1933–2017<br>England', 'Fast MRI', 'Left school at 15. Was the first to lie in the home-built whole-body scanner in 1978, in spite of warnings.'),
 ('Raymond Damadian', '1936–2022<br>United States', 'Different T1 in tumours (1971)', 'Protested in full-page newspaper advertisements against not being given the Nobel Prize.')]
REFS = {
 'damadian1971': ref('Damadian, R.', 1971, 'Tumor detection by nuclear magnetic resonance', '<em>Science</em>, 171: 1151–1153.'),
 'lauterbur1973': ref('Lauterbur, P. C.', 1973, 'Image formation by induced local interactions: examples employing nuclear magnetic resonance', '<em>Nature</em>, 242: 190–191.')}
glossary = [
 G('T1 relaxation', 'The return of tipped nuclei to the direction of the magnetic field.'),
 G('T2 relaxation', 'The loss of step among circling nuclei, which makes the MRI signal fade.'),
 G('Gradient (MRI)', 'An additional field that changes with place, so that place can be read from the frequency.'),
 G('k-space', 'The collection of wave patterns from which an MRI picture is calculated.')]
