title = 'The Faintest Signal'
summary = 'Every resistor hisses, every current patters like rain, and light comes in grains. How electronics nevertheless hears a probe beyond the planets and photographs with a handful of photons.'
stand = 'Beyond the outermost planet flies a transmitter with the power of a refrigerator light. When its signal reaches Earth, a dish as wide as a football field collects less than a billionth of a billionth of a watt. And yet every word is understood.'
tags = ['electronics', 'noise', 'image sensors', 'CCD', 'lock-in']
glance = (
 'why warmth makes a noise, why the first amplifier decides everything, how a camera chip counts electrons and how one pulls out a signal a thousand times weaker than the noise.',
 'Parts 4, 5 and 8.',
 'four interactive figures: the hiss of a resistor, a photograph in the dark, a bucket chain for charge and a measurement under the noise, plus six worked problems.')
sections = [
 ('The Hiss of Warmth', '''
If you turn an amplifier up as far as it will go, with nothing connected, you hear a <strong>hiss</strong>. For a long time people thought it was the fault of bad parts. In 1918 Walter Schottky asked what would be left if all parts were perfect, and found: it would still hiss. [[schottky1918]] For electricity consists of grains.

There were two kinds of noise, Schottky thought. One arises because electrons arrive <strong>one by one</strong>, like rain on a tin roof. The other arises because they are <strong>warm</strong>.

In 1928 John Johnson at Bell Laboratories measured the second kind. A resistor lying on the table, with no battery, makes a tiny trembling voltage by itself. [[johnson1928]] The material does not matter, whether carbon, copper or salt water. Only three things count: temperature, resistance and how broad a range of tones you listen to. The colleague down the corridor, Harry Nyquist, explained it in a few lines, from nothing but the laws of heat. [[nyquist1928]]''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From the grains of electricity to the camera in the pocket, 1918 to 1993.', 'The points are in order but not to scale.')),
 ('How Loud Is Silence?', '''
A resistor of one megohm at room temperature gives about 18 millionths of a volt when one listens over the range of human hearing. That sounds like little. But brain waves on the skin have only 50, and a faint radio station has one.

There are three ways out. <strong>Cool:</strong> radio telescopes keep their first amplifiers at 15 degrees above absolute zero. <strong>Lower the resistance.</strong> Or <strong>listen more narrowly</strong>: whoever wants to hear only one tone lets the noise of all the others stay outside. That costs time, for a narrow filter reacts slowly.

And one rule holds everywhere. In 1944 Harald Friis worked out how the noise adds up in a chain of amplifiers. [[friis1944]] The <strong>first</strong> one counts almost alone, since its noise is amplified by all the others. So the best amplifier belongs right at the front, up in the dish, and what comes afterwards may be cheap.''', ('johnson', 'The resistor speaks.', 'Choose resistance, temperature and how broadly you listen. Which signals would drown?')),
 ('Photographing in the Dark', '''
Light comes in grains too. If a pixel expects 100 photons, then now 90 come, now 110: the scatter is the <strong>square root</strong>. With 100 photons it is a tenth, with 10,000 only a hundredth. That is why pictures at night are grainy. It is not the camera’s fault but the light’s.

A camera adds a second noise: when <strong>reading out</strong>, the amplifier errs by a few electrons every time. That used to be ten or more. Good sensors today err by about <strong>one</strong>. So telephones can take ten short pictures in the dark instead of one long one and add them up, after shifting them to fit. With the old sensors that would have added up the reading noise ten times as well.

What helps in the end is only more light: a larger lens, a longer exposure, a larger pixel. All the rest is guessing by the computer, sometimes very good guessing.''', ('photo', 'A picture made of grains.', 'How much light does the camera get? How well does it read? In how many exposures is the light shared out?')),
 ('A Chain of Buckets', '''
How does one get the charge of millions of pixels out of a chip? On an afternoon in October 1969 Willard Boyle and George Smith sketched an idea at Bell Laboratories, in less than an hour. [[boyle1970]] Imagine a field in which there is a bucket at every spot during the rain. Afterwards one passes the water on from bucket to bucket to the edge, where a <strong>single</strong> measuring cup stands.

In the chip the buckets are hollows under electrodes, and by voltages one tips the charge from one to the next. That is the <strong>CCD</strong>. The astonishing thing is how little is spilled: of 100,000 electrons barely one stays behind at each step. It has to be like that, for the way to the corner has thousands of steps.

In 1975 the engineer Steven Sasson built a camera around such a chip at Kodak. It weighed nearly four kilograms and needed 23 seconds for a picture. The CCD photographed galaxies with the Hubble telescope, and in 2009 brought its inventors the Nobel Prize.''', ('ccd', 'Pass it on.', 'How many steps, and how much is spilled at each one? See what arrives of three points of light.')),
 ('The Camera on a Chip', '''
But the bucket chain needs its own kind of factory, many voltages and a lot of power. In 1993 Eric Fossum, who was working on cameras for space probes, asked: are CCDs dinosaurs? [[fossum1993]] The proposal: give <strong>every pixel its own amplifier</strong> and make the whole thing in the same factories as computer chips. Then the amplifiers, converters and computer can sit on the same piece of silicon.

At first the pictures were worse. No two amplifiers are quite the same, and the picture showed stripes. The remedy is simple: measure each pixel <strong>twice</strong>, once empty and once full, and subtract. What was wrong with it falls out.

Today almost every camera works in this way, several billion new ones every year. In such a chip everything from this series comes together: the junction that catches light, the transistor that amplifies, a column of converters that weigh, a clock that leads, a converter that supplies the voltage.''', None),
 ('Quieter Than the Noise', '''
Finally the most astonishing trick. Can one measure something that is a <strong>thousand times weaker</strong> than the noise? Yes, if one makes it <strong>blink</strong>.

Averaging helps against noise: a hundred times as long, ten times as good. But every device also drifts slowly, and against that averaging is no use at all. In 1946 Robert Dicke therefore switched a radio receiver to and fro many times a second between the sky and a warm reference. [[dicke1946]] Only what changed <strong>in step</strong> with this switching counted. The drift was the same in both and dropped out.

A device on this principle is called a <strong>lock-in amplifier</strong>. It multiplies the signal by the beat and averages. It is a filter of any narrowness you like, at a place where it is quiet. With it one sees single atoms in the light of a laser, and it stands in nearly every physics laboratory.

And the probe beyond the planets? It speaks slowly, a hundred and sixty bits a second, the receiver on Earth is freezing cold, and the code repeats everything in a clever way. More on this in <a href="channel-capacity-and-error-correction.html">Channel Capacity and Error Correction</a>.''', ('lockin', 'Pull it out.', 'The signal is far below the noise. Let it blink, and be patient.')),
 ('What You Can Now Read', '''
We began with a crystal that nobody wanted. One foreign atom in a million made it conduct. A boundary between two kinds of it became a valve, a lamp, a power station. A third connection made it into an amplifier. Two resistors made that honest, a capacitor made it calculate, a quartz made it count. We turned smooth into steps and slices into waves. And at the end we counted single electrons.

Take the back off an old radio, or look at a picture of an opened telephone. The black rectangles are no longer mute. Next to each sit small capacitors that keep its voltage calm. The silver box is a quartz. The dark cube with copper is the coil of a converter. The triangle you can’t see, but it is in there, many times over.

How billions of such switches <strong>calculate</strong> is another story. It begins with <a href="bits-logic-and-boolean-algebra.html">Bits, Logic and Boolean Algebra</a>.''', None)]
problems = [
 ('The hiss', 'The noise voltage is √(4kTRB) with k = 1.38 × 10⁻²³. What do 10 kΩ, 300 K and 10 kHz give?', '√(4 × 1.38 × 10⁻²³ × 300 × 10⁴ × 10⁴) = 1.3 µV.'),
 ('Cooling', 'By how much does the noise voltage drop if one cools from 300 K to 3 K?', 'By a factor √100 = 10.'),
 ('Counting photons', 'A pixel receives 400 photons on average. How large is the scatter? And the ratio of signal to noise?', '√400 = 20. The ratio is 20.'),
 ('Ten short ones', 'A pixel receives 100 photons in all. Reading errs by 5 electrons. How large is the noise with one exposure, and with ten?', '√(100 + 25) = 11. √(100 + 250) = 19.'),
 ('The first counts', 'Two amplifiers with noise temperatures of 20 K and 300 K follow one another; the first has a gain of 100. What is the total (T₁ + T₂/G₁)? And the other way round, also with a gain of 100 in front?', '20 + 3 = 23 K. The other way round 300 + 0.2 = 300 K.'),
 ('Patience', 'A signal is 100 times weaker than the noise of a single measurement. How many measurements bring it to ten times the noise?', '1,000² = 1 million.')]
openq = [('Can every photon be counted?', 'Sensors that recognise single photons on every pixel exist. Making them small, fast and cheap at the same time is the task.'), ('How quiet can an amplifier be?', 'Quantum mechanics demands half a quantum of noise at least. Circuits near absolute zero get close. By tricks one can shift it to where it does no harm.'), ('Is there a second Earth in the noise?', 'A planet like ours dims its star by one part in ten thousand, for a few hours a year. Such signals lie at the limit of today’s sensors.')]
tryit = [('Drown the heart.', 'In Figure 3, find settings at which the hiss is louder than the heartbeat of one millivolt.'), ('Share out the light.', 'In Figure 4, set 30 electrons and 16 exposures, first with good, then with bad reading.'), ('Spill a little.', 'In Figure 5, find the loss at which the middle point can no longer be made out after 2,000 steps.'), ('Compare the methods.', 'In Figure 6, switch between simple averaging and blinking, and press “Again” several times.')]
myths = [('Noise comes from bad parts.', 'Even a perfect resistor hisses, because it is warm.'), ('More megapixels give better pictures.', 'Smaller pixels catch less light. What counts in the dark is the area.'), ('What is weaker than the noise is lost.', 'If one knows its beat, one can bring it out with patience.'), ('Averaging always helps.', 'Against drift it does not. For that one must compare to and fro.')]
keys = ['Warm resistors hiss, and currents and light patter, because they consist of grains.', 'Cooling, a narrow range and a quiet first amplifier help.', 'A pixel with N photons scatters by √N. Reading out adds a few electrons.', 'CCDs pass charge on like buckets. Modern sensors have an amplifier in every pixel.', 'A signal that blinks in a known beat can be found far below the noise.']
quiz_intro = 'Ten quick questions on the faintest signals.'
people = [
 ('John B. Johnson', '1887–1970<br>Sweden and the United States', 'The noise of warm resistors (1928)', 'Suffered from bad amplifiers until the noise itself became the subject.'),
 ('Harald Friis', '1893–1976<br>Denmark and the United States', 'How noise adds up in a chain (1944)', 'Also gave radio engineers the formula for the range of a transmitter.'),
 ('Robert Dicke', '1916–1997<br>United States', 'The switched receiver (1946)', 'Was building an antenna to look for the afterglow of the Big Bang when others found it by accident.'),
 ('George E. Smith', '1930–2025<br>United States', 'The CCD (1969), with Willard Boyle', 'Sailed around the world after retiring.')]
REFS = {
 'schottky1918': ref('Schottky, W.', 1918, 'Über spontane Stromschwankungen in verschiedenen Elektrizitätsleitern', '<em>Annalen der Physik</em>, 362: 541–567.'),
 'johnson1928': ref('Johnson, J. B.', 1928, 'Thermal agitation of electricity in conductors', '<em>Physical Review</em>, 32: 97–109.'),
 'nyquist1928': ref('Nyquist, H.', 1928, 'Thermal agitation of electric charge in conductors', '<em>Physical Review</em>, 32: 110–113.'),
 'friis1944': ref('Friis, H. T.', 1944, 'Noise figures of radio receivers', '<em>Proceedings of the IRE</em>, 32: 419–422.'),
 'dicke1946': ref('Dicke, R. H.', 1946, 'The measurement of thermal radiation at microwave frequencies', '<em>Review of Scientific Instruments</em>, 17: 268–275.'),
 'boyle1970': ref('Boyle, W. S. &amp; Smith, G. E.', 1970, 'Charge coupled semiconductor devices', '<em>Bell System Technical Journal</em>, 49: 587–593.'),
 'fossum1993': ref('Fossum, E. R.', 1993, 'Active pixel sensors: are CCDs dinosaurs?', '<em>Proceedings of SPIE</em>, 1900: 2–14.')}
glossary = [
 G('Charge-coupled device', 'A chip that passes packets of charge from one electrode to the next, used to read out pictures.', 'charge-coupled devices', 'CCD', 'CCDs'),
 G('Lock-in amplifier', 'An instrument that finds a weak signal by averaging only what changes in step with a known beat.', 'lock-in amplifiers'),
 G('Read noise', 'The error in electrons that a camera makes each time it reads a pixel.')]
