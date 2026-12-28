title = 'From Smooth to Steps'
summary = 'The world is smooth, the computer knows only numbers. Between them sit small circuits that weigh voltages like a grocer, or guess like a gambler, and still get it right.'
stand = 'In 1937 Alec Reeves was working in Paris on telephone lines that hissed. The idea: do not send the voice at all, but only numbers that describe it. For numbers can be understood however much it hisses. Nobody could build it. Reeves received the patent, and it expired before it was worth anything.'
tags = ['electronics', 'analogue-to-digital converter', 'digital audio', 'signals']
glance = (
 'how fine the steps must be, how a converter weighs a voltage, how one gets 24 bits from a single one, and how numbers become music again.',
 'Parts 6 and 7.',
 'four interactive figures: a tone made of steps with sound, a balance for voltages, a stream of ones and zeros, and a staircase with faults, plus six worked problems.')
sections = [
 ('Only Numbers', '''
A smooth voltage picks up something at every station: noise, hum, distortion. A copy of a copy of a copy gets worse and worse. A <strong>number</strong> doesn’t. A copied seven is a seven. That is why your music sounds the same after a thousand copies, and why a photograph from Neptune arrives without a scratch.

Alec Reeves called it <strong>pulse code modulation</strong>. [[reeves1942]] Ten years later, after the transistor had been invented, the people at Bell Laboratories explained in a famous paper why it is worth the effort. [[oliver1948]] The first lines went into service in 1962.

But somewhere the smooth must become numbers. Two things are lost in the process: everything that happens <strong>between</strong> two looks, and everything that is finer than one <strong>step</strong>.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From an idea in Paris to the compact disc, 1937 to 1982.', 'The points are in order but not to scale.')),
 ('How Fine the Steps?', '''
First the looks. One has to look more than twice per swing. Then nothing is lost at all, not even in between! This astonishing theorem, which Claude Shannon stated in 1949, is the subject of <a href="sampling-and-aliasing.html">Sampling and Aliasing</a>. [[shannon1949]] The ear hears up to 20,000 swings, so a compact disc looks 44,100 times a second.

Now the steps. With 8 bits there are 256 of them, with 16 bits 65,536. Rounding makes an error, and it sounds like a hiss. In 1948 William Bennett calculated how loud it is. [[bennett1948]] Every further bit halves the step and lowers the hiss by <strong>6 decibels</strong>. Sixteen bits make 98 decibels, the distance between a rustling leaf and a pneumatic drill.

With few bits the error does not hiss, it <strong>growls</strong>, because it follows the tone. Strangely, it helps to add a little noise on purpose before rounding. It is called <strong>dither</strong>. The growl becomes a gentle hiss, and tones can be heard that are smaller than one step.''', ('steps', 'A tone made of steps.', 'How many bits, how many looks? You can listen to the result.')),
 ('Weighing', '''
How does one measure a voltage with a circuit that can only say <strong>larger</strong> or <strong>smaller</strong>? As at the grocer’s, with scales and a set of weights: 8, 4, 2, 1. Put on the largest. Too heavy? Take it off. Otherwise leave it. Then the next. After four weighings you know the weight to within one unit, and after sixteen to within a 65,000th.

This is called <strong>successive approximation</strong>. The scales are a comparator from Part 6. For the weights, since a paper by James McCreary and Paul Gray in 1975, one has used tiny capacitors that are switched to and fro and hardly need any current. [[mccreary1975]] Such a converter sits in almost every small chip that measures something: the battery, the temperature, the position of a knob.

If one is in a hurry, one can also use 255 comparators at once, one for every step. Such a <strong>flash</strong> converter manages billions of measurements a second, but it is large, hot and coarse.''', ('sar', 'The voltage on the scales.', 'Choose a voltage and go through the weighings one by one.')),
 ('One Bit Is Enough', '''
The cleverest converter knows only two steps: 0 and 1. It is wrong at every single measurement, and it is <strong>right on average</strong>.

It works like this: if you owe a friend 3.70 euros and have only 10-euro notes, you give them a note, and next time none, and none again, always looking at how much is still open. On average it is exactly right. The circuit does this many millions of times a second. It adds up what it still owes, and whenever the debt is large enough it outputs a one. This <strong>delta-sigma</strong> method was described in 1962 by Hiroshi Inose and colleagues in Tokyo. [[inose1962]]

The error does not disappear. But it is pushed to very <strong>high</strong> tones, which no one hears and a filter removes. This is how one gets 24 bits out of one. And best of all, the converter needs hardly any precise parts, only a fast beat. That suits chips perfectly. In every telephone it sits behind the microphone.''', ('sigma', 'Right on average.', 'A stream of ones and zeros follows a smooth curve. How long do you have to average?')),
 ('Back Again', '''
At the end numbers are to become voltages again, for the loudspeaker is smooth. For this one gives every bit its <strong>weight</strong>: the last one, the next twice as much, then four times. With a ladder of only two sorts of resistor, R and 2R, that works out by itself.

But the weights must be right. With 16 bits the largest weighs 32,768 times as much as the smallest. If it is wrong by only a thousandth, that is more than all the lower ones together can correct. When counting on from 0111 to 1000, all the bits change at once: four weights off, one weight on. Then the staircase makes a wrong step, or even goes <strong>down</strong> instead of up.

That is why converters are trimmed with lasers or calibrate themselves. And here, too, delta-sigma has largely won: with a single weight, nothing can be mismatched.''', ('dac', 'A staircase with faults.', 'How exact must the weights be? Look for the wrong step in the middle.')),
 ('Speed or Accuracy', '''
No converter can do everything. One for scales gives 24 bits, ten times a second. One for an oscilloscope gives 8 bits, a hundred thousand million times a second. In between lies almost everything one can wish for, but always on a line: each additional bit costs about twice to four times the energy at the same speed. In 1999 Robert Walden compared dozens of converters. [[walden1999]] The boundary at high speeds, they found, was usually the <strong>jitter</strong> of the clock from Part 7. If one looks a trillionth of a second too late at a fast wave, it has already moved on.

Since then converters have become a hundred times more economical. That is why hearing aids last a week and why telephones can receive all the channels at once and leave the sorting to the computer.''', None),
 ('What Computers Cannot Do', '''
Now the world has become numbers. A computer can compress them, translate them, send them round the globe. But in the end somebody wants to hear, see and <strong>move</strong> something. Moving takes no information. It takes power, and a lot of it.

There lies the last task, and curiously it is solved with the same trick that we have just seen: only on and off, many times a second, and right on average.''', None)]
problems = [
 ('How many steps?', 'How many steps are there with 12 bits? How large is one if the whole range is 3.3 V?', '4,096. 3.3 V/4,096 = 0.8 mV.'),
 ('How quiet?', 'The distance to the hiss is 6.02 × bits + 1.76 dB. What do 16 and 24 bits give?', '98 dB and 146 dB. No real circuit reaches the second.'),
 ('A song', 'How many bytes does a song of 3 minutes need in stereo at 44,100 looks a second and 16 bits?', '180 × 44,100 × 2 × 2 = 32 million bytes.'),
 ('Weighing', 'A converter with 4 bits measures from 0 to 16 V. In what steps does it weigh 11.3 V?', '8: stays. +4 = 12: too heavy. +2 = 10: stays. +1 = 11: stays. Result 1011 = 11 V.'),
 ('The debt', 'A one-bit converter gives out 0 or 1 V and is to show 0.3 V. How many ones are there in 1,000 beats?', '300.'),
 ('Too late', 'A wave of 1 V and 1 GHz changes by at most 2πf × 1 V. How large is the error at a jitter of 1 picosecond?', '6.28 × 10⁹ × 10⁻¹² = 6 mV. So more than about 7 bits are useless.')]
openq = [('How little energy does a measurement need?', 'The best converters are only about ten to a hundred times above the limit set by heat.'), ('Can one convert only what matters?', 'Eyes and ears report changes, not numbers in time with a clock. Converters and cameras on this principle exist but are still rare.'), ('Will light help with looking?', 'Lasers can flash with a hundred times less jitter than electronic clocks. Converters triggered by light are being tested.')]
tryit = [('Listen to three bits.', 'In Figure 3, go down from 8 bits to 2 and listen after every step.'), ('Weigh your luck.', 'In Figure 4, look for a voltage at which every weight stays on.'), ('Count the ones.', 'In Figure 5, watch how close together the ones lie at the top and at the bottom.'), ('Trip on the stairs.', 'In Figure 6, find the tolerance at which the staircase first goes down.')]
myths = [('Digital sound consists of steps.', 'After the filter it is smooth again. The steps remain only as a very faint hiss.'), ('More bits always sound better.', 'Sixteen are enough for listening. More help when recording and mixing.'), ('A converter with one bit must be bad.', 'It is one of the most accurate there are, because it is right on average.'), ('Noise always does harm.', 'A little noise before rounding makes the sound better.')]
keys = ['Two things are rounded: the time (looks) and the height (steps).', 'Every further bit lowers the rounding noise by 6 decibels.', 'Successive approximation weighs a voltage like a grocer, one bit at a time.', 'Delta-sigma converters output only 0 and 1 and are right on average.', 'Between speed and accuracy one must choose. At high speeds the jitter of the clock decides.']
quiz_intro = 'Ten quick questions on numbers and steps.'
people = [
 ('Alec Reeves', '1902–1971<br>Great Britain', 'Pulse code modulation (1937)', 'Later pushed for telephone calls through glass fibres.'),
 ('Claude Shannon', '1916–2001<br>United States', 'The theory of communication (1948)', 'Juggled while riding a unicycle through the corridors of the laboratory.'),
 ('Bernard Oliver', '1916–1995<br>United States', 'Why it is worth sending numbers (1948)', 'Later led research at Hewlett-Packard and the search for signals from other worlds.'),
 ('Hiroshi Inose', '1927–2000<br>Japan', 'Delta-sigma modulation (1962)', 'Also pioneered the control of traffic lights by computer.')]
REFS = {
 'reeves1942': ref('Reeves, A. H.', 1942, 'Electric signaling system', 'US Patent 2,272,070.'),
 'bennett1948': ref('Bennett, W. R.', 1948, 'Spectra of quantized signals', '<em>Bell System Technical Journal</em>, 27: 446–472.'),
 'oliver1948': ref('Oliver, B. M., Pierce, J. R. &amp; Shannon, C. E.', 1948, 'The philosophy of PCM', '<em>Proceedings of the IRE</em>, 36: 1324–1331.'),
 'shannon1949': ref('Shannon, C. E.', 1949, 'Communication in the presence of noise', '<em>Proceedings of the IRE</em>, 37: 10–21.'),
 'inose1962': ref('Inose, H., Yasuda, Y. &amp; Murakami, J.', 1962, 'A telemetering system by code modulation: Δ-Σ modulation', '<em>IRE Transactions on Space Electronics and Telemetry</em>, SET-8: 204–209.'),
 'mccreary1975': ref('McCreary, J. L. &amp; Gray, P. R.', 1975, 'All-MOS charge redistribution analog-to-digital conversion techniques. I', '<em>IEEE Journal of Solid-State Circuits</em>, 10: 371–379.'),
 'walden1999': ref('Walden, R. H.', 1999, 'Analog-to-digital converter survey and analysis', '<em>IEEE Journal on Selected Areas in Communications</em>, 17: 539–550.')}
glossary = [
 G('Analogue-to-digital converter', 'A circuit that turns a voltage into a number.', 'analogue-to-digital converters'),
 G('Dither', 'A little noise added before rounding, so that the rounding error becomes an even hiss.'),
 G('Delta-sigma modulation', 'Representing a signal by a fast stream of ones and zeros whose average follows it.')]
