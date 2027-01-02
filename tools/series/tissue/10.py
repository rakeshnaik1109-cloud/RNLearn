title = 'A Switch for Nerves'
summary = 'A protein from a green alga turns nerve cells into light switches. With it one asks the brain not only what it does but why, and a blind patient was able to find a cup on a table again.'
stand = 'A single-celled alga swims towards the light. It has no eye and no brain, only a protein that lets a current through when light falls on it. This one protein has changed brain research.'
tags = ['biophotonics', 'optogenetics', 'neuroscience', 'light', 'vision']
glance = (
 'how a light switch gets into a nerve cell, how far light from a fibre reaches in the brain, why switching off proves more than watching, and how blind eyes learn to see a little again.',
 'Parts 1 and 2. How Brains Compute helps.',
 'four interactive figures: a nerve cell that fires on command, light in the brain, a riddle about cause and effect and a view through a few hundred cells, plus six worked problems.')
sections = [
 ('What the Alga Knows', '''
Chlamydomonas is a green alga as small as a blood cell. It has two little whips with which it swims to the light. How does it see where it has to go? In a tiny spot sits a protein with a dye, closely related to the one in your eye. When light strikes it, a <strong>pore</strong> opens, charged particles stream in, and the whips change their beat.

In your eye light first has to set a long chain of messengers in motion. The alga does it with <strong>one single molecule</strong>. In 2003 Georg Nagel, Ernst Bamberg, Peter Hegemann and colleagues in Germany built the gene for it into other cells. It worked there too: light on, current on. They called it <strong>channelrhodopsin-2</strong>. [[nagel2003]]

Nerve cells speak with electric currents. So the thought was not far off: what if one gave them this pore? In 2005 Edward Boyden, Karl Deisseroth and colleagues at Stanford showed that nerve cells with the gene of the alga fire <strong>on command</strong>, flash by flash, exact to the thousandth of a second. [[boyden2005]] The field was named <strong>optogenetics</strong>.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a salt-loving microbe to a blind patient.', 'The points are in order but not to scale.')),
 ('Firing on Command', '''
A nerve cell collects charge like a bucket collects water. If the level reaches a threshold, it <strong>fires</strong>: a short electric pulse runs along its fibre (see <a href="spikes-hodgkin-huxley-and-integrate-and-fire.html">Spikes</a>). Blue light on the pores lets charge in and fills the bucket.

A short flash, one pulse. But if the flashes come too fast, the cell cannot keep up: the pores need about a hundredth of a second to close, and the cell itself needs a break. With the original protein the limit is about 30 to 50 flashes per second. Since then faster ones have been built, and others that react to red light.

There are also proteins that do the <strong>opposite</strong>. They come from microbes in salt lakes and pump negative charge into the cell in yellow light. Then it falls silent. Light on: quiet. Light off: it goes on as if nothing had happened.

An electrode can also excite nerves, and has done so for more than 200 years. But it hits <strong>everything</strong> around it. The gene, by contrast, can be switched on in one kind of cell only.''', ('gate', 'Conduct a nerve cell.', 'Choose colour, rhythm and strength.')),
 ('Light in the Brain', '''
Now everything from this series comes together. The cells lie deep in the brain, and brain is like milk. So one lays a <strong>glass fibre</strong> as thin as two hairs up to the spot. What happens at its end?

The light spreads out and is scattered. After one millimetre less than a hundredth of the brightness is left. The pores need about one milliwatt per square millimetre, more or less depending on the protein. With a few milliwatts one therefore reaches about half a cubic millimetre to a whole one. [[aravanis2007]] For a <strong>mouse</strong> that is a whole brain region. For a human being it is hardly a crumb.

More power? Then the tissue gets warm, and heat alone changes how nerves fire. So one looks for proteins that are satisfied with less light or react to <strong>red</strong>, since red gets further. You have known why since <a href="what-swallows-the-light.html">Part 2</a>.''', ('reach', 'How far does the light reach?', 'Change colour, power and the sensitivity of the protein.')),
 ('Why, Not Only Where', '''
A scanner shows that a brain region lights up whenever a mouse is afraid. Does it <strong>cause</strong> the fear? Or is it informed of it, like a newspaper that reports on rain and does not make it?

By watching alone one cannot find out. One has to <strong>intervene</strong>. Switch the region on: does the mouse freeze, although nothing has happened? Switch it off: does it stay calm, although there is a reason for fear? Only if both are true does it look like a cause.

That is the real gift of this method. With it, researchers have awakened sleeping mice, quenched thirst without water and even called up the memory of a place by switching on exactly those cells that had been active there.

Caution is called for all the same. Switching off one region can throw <strong>others</strong> out of step, and a brain in which thousands of cells fire at exactly the same moment is not in a natural state. But no other method gets as close to the question “why?”.''', ('test', 'Messenger or cause?', 'First watch, then intervene.')),
 ('Seeing Again, a Little', '''
In some inherited eye diseases the cells that take in light die, the rods and cones. But the nerve cells <strong>behind</strong> them often survive for decades. They are still waiting for a message.

In 2021 a team led by José-Alain Sahel and Botond Roska reported on a patient who had been blind for decades. They had brought the gene for a light switch into the nerve cells of one eye, with the help of a harmless virus. Since these cells are far less sensitive than rods, the patient wore <strong>goggles</strong> with a camera that turned the scene into bright amber light. After months of practice the patient could find, touch and <strong>count</strong> objects on a table, but only with the goggles on. [[sahel2021]]

This is not normal sight. No faces, no reading. But it was the first time that this method restored a piece of function in a human being. Other trials are running, some without goggles.''', ('see', 'A view through few cells.', 'Change the number of cells and put on the goggles.')),
 ('What Light Has Taught Us', '''
In ten parts light has <strong>looked</strong> through milk and skulls, <strong>read</strong> blood and tumours, <strong>held</strong> molecules, <strong>healed</strong> and finally <strong>spoken</strong> to nerves. The same few rules were behind it all: scattering mixes the ways, each substance swallows its own colours, and with each step of depth one pays a fixed price.

Questions remain as well. Whoever can switch nerves on and off from outside can one day ease pain, Parkinson’s disease or blindness, and could also do <strong>mischief</strong>. Who may do this, and who decides? That is not a question for physicists alone.

If you want to read on: how nerve cells compute is told in <a href="../series/how-brains-compute-series.html">How Brains Compute</a>, how one looks into the body with other waves in <a href="../series/seeing-inside-the-body-series.html">Seeing Inside the Body</a>, and how one makes light even quieter and sharper in <a href="../series/seeing-the-very-small-series.html">Seeing the Very Small</a>. Or you go back to the beginning, pour a glass of milk, hold a lamp behind it and look once more: <a href="why-milk-is-white.html">Why Milk Is White</a>.''', None)]
problems = [
 ('Brightness', '5 mW leave a fibre 0.2 mm thick. How bright is it at the end?', '5/(π × 0.1²) = 159 mW/mm².'),
 ('Room', 'Of these, 1 mW/mm² is needed. By what factor may the light fall?', '159 times. In a mouse brain that is at just under 1 mm.'),
 ('Mouse and human', 'A mouse brain has 0.4 cm³, a human one 1,300. What share is one cubic millimetre in each?', '1/400 and about 1/1,300,000.'),
 ('Rhythm', 'The pore takes 12 ms to close to about a third. How much is still open 20 ms after a flash?', 'e^(−20/12) = 19%. With 50 flashes per second the current never stops.'),
 ('Retina', 'The patient sees about 50 × 50 points. How many is that? And a mobile phone with 2 million?', '2,500 points: 800 times fewer.'),
 ('Cause', 'A region is active in 90 of 100 cases of fear. After silencing it there is still fear in 88 of 100. What follows?', 'It is probably not a necessary cause. It reports more than it decides.')]
openq = [('Will it become a treatment for the brain?', 'One would need genes in the human brain and light deep inside. Trials on people exist so far mainly for the eye, which is open to light.'), ('Is it possible without a fibre?', 'People are testing especially sensitive proteins with light from outside the skull, and sound waves or magnets instead of light.'), ('How natural is a brain that is switched?', 'With shaped light one can now address single cells one after another and imitate real patterns. What counts as natural is itself a question.')]
tryit = [('Find the alga.', 'Put green pond water in a glass and cover one half with foil. After an hour: where is it greener?'), ('Watch or intervene.', 'Each time the street lamp goes on, you get hungry. How would you find out whether the lamp is the cause?'), ('See with few points.', 'Shrink a photo to 30 × 30 points on the computer. Can your family recognise what it shows?'), ('Blind spot.', 'Close your left eye, fix on a cross with your right one and move a dot slowly to the right. Where does it vanish?')]
myths = [('Optogenetics controls thoughts.', 'It switches certain cells, in animals that have been given a gene for it.'), ('One simply shines on the head.', 'The nerve cells need a foreign gene and usually a fibre.'), ('If a region is active, it is the cause.', 'It may just be reporting. One has to intervene.'), ('The patient can see normally again.', 'The patient can find and count objects, with goggles and after long practice.')]
keys = ['A protein from an alga opens a pore as soon as light falls on it.', 'Nerve cells with this gene fire on command, to the thousandth of a second.', 'Light from a fibre reaches about one cubic millimetre of the brain.', 'Only switching on and off shows whether a region is a cause.', 'In blind eyes surviving nerve cells can learn to take in light.']
quiz_intro = 'Ten quick questions on nerves and light, the last of this series.'
people = [
 ('Dieter Oesterhelt', '1940–2022<br>Germany', 'A light pump in a salt-loving microbe (1971)', 'Found with Walther Stoeckenius the first relative of the visual pigment in a microbe.'),
 ('Peter Hegemann', 'Germany', 'The light switch of the alga (2002–2003)', 'Studied for decades how an alga sees, without thinking of brains.'),
 ('Karl Deisseroth', 'United States', 'Optogenetics in nerve cells (2005)', 'Works as a psychiatrist as well. Lasker Award 2021 with Hegemann and Oesterhelt.'),
 ('Botond Roska', 'Hungary and Switzerland', 'Light switches for blind eyes (2021)', 'Studies how the retina processes pictures, together with José-Alain Sahel for this trial.')]
REFS = {
 'nagel2003': ref('Nagel, G. et al.', 2003, 'Channelrhodopsin-2, a directly light-gated cation-selective membrane channel', '<em>Proceedings of the National Academy of Sciences</em>, 100: 13940–13945.'),
 'boyden2005': ref('Boyden, E. S., Zhang, F., Bamberg, E., Nagel, G. &amp; Deisseroth, K.', 2005, 'Millisecond-timescale, genetically targeted optical control of neural activity', '<em>Nature Neuroscience</em>, 8: 1263–1268.'),
 'aravanis2007': ref('Aravanis, A. M. et al.', 2007, 'An optical neural interface: in vivo control of rodent motor cortex with integrated fiberoptic and optogenetic technology', '<em>Journal of Neural Engineering</em>, 4: S143–S156.'),
 'sahel2021': ref('Sahel, J.-A. et al.', 2021, 'Partial recovery of visual function in a blind patient after optogenetic therapy', '<em>Nature Medicine</em>, 27: 1223–1229.')}
glossary = [
 G('Optogenetics', 'Giving cells a gene for a light-sensitive protein so that one can switch them on or off with light.'),
 G('Channelrhodopsin', 'A protein from green algae that forms a pore in the cell wall and opens it when light falls on it.'),
 G('Opsin', 'A protein that holds a light-sensitive dye, as in the eye or in some microbes.', 'opsins')]
