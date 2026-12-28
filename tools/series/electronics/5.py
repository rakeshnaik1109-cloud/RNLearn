title = 'The Art of Amplifying'
summary = 'A whisper becomes a voice that fills a stadium. The secret is not strength but honesty: the output must be an exact copy. A ferry passenger found out how, by giving strength away.'
stand = 'On the morning of 2 August 1927 Harold Black was crossing the Hudson on the ferry to work. In the middle of the river came the idea they had been seeking for six years. They sketched it on a page of the New York Times, because there was no other paper to hand.'
tags = ['electronics', 'transistor', 'amplifier', 'feedback']
glance = (
 'how a small signal controls a large one, why an amplifier needs a resting point, why gain and speed are traded for each other, and how feedback makes bad amplifiers good.',
 'Parts 1 and 3.',
 'four interactive figures, two of them with sound: a transistor at work, a chain of stages, the great exchange and four ways to run a loudspeaker, plus six worked problems.')
sections = [
 ('From Coast to Coast', '''
A telephone call loses strength along the wire. After a few dozen kilometres of thin cable half of it is gone, and then half of that. From New York to San Francisco nothing at all would arrive. One would have to put in a device on the way that listens and speaks on, <strong>louder</strong>, but otherwise the same.

In 1906 Lee de Forest put a third wire, a grid, into Fleming’s glowing bulb. A small voltage on the grid controlled a large current. [[deforest1908]] In 1915, after others had improved the tube, the first call went across the continent.

But every amplifier distorted a little. With three in a row you hardly heard it. With a hundred in a row all you got was mush. The more wires crossed the country, the worse it became. This was the problem that Harold Black took with them onto the ferry.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From the grid to the transistor radio, 1906 to 1954.', 'The points are in order but not to scale.')),
 ('A Tap for Electrons', '''
An amplifier makes no energy. It is a <strong>tap</strong>: a small force on the handle controls a strong stream. The stream comes from the battery.

The handle of a field-effect transistor is its gate, and a voltage there opens a channel. How it does this is told in <a href="the-mosfet.html">The MOSFET</a>. The first transistor of 1947 worked differently, but to the same end: John Bardeen and Walter Brattain made a speech signal eighteen times stronger with a piece of germanium, a plastic wedge and a strip of gold foil. [[bardeen1948]]

If one lets the current run through a resistor, small changes at the gate become large changes in voltage. But upside down: more at the input means <strong>less</strong> at the output.

And there is a snag. The transistor only understands voltages above its threshold, and sound swings to both sides of zero. So one lifts the signal to a <strong>resting point</strong> in the middle. If this lies too low, the troughs are cut off, if it lies too high, the peaks. Then a pure tone sounds like an electric guitar. Guitarists do exactly this on purpose.''', ('stage', 'One transistor.', 'Set the resting point and the strength of the input. When is the output an honest copy? You can listen to it.')),
 ('Gain Has a Price', '''
How much can one stage amplify? A factor of ten, a hundred, more. But every transistor has tiny <strong>capacitances</strong>, and they have to be recharged at every swing. The larger the gain, the larger the voltage they have to follow. In 1920 John Miller showed that a capacitance between input and output acts as though it had been multiplied by the gain. [[miller1920]]

So there is a trade: what you win in gain you lose in <strong>speed</strong>. The product of the two stays about the same.

One gets out of this by sharing the work. Three stages with a gain of ten each make a thousand, and each of them remains fast. But not without limit, for each stage takes away a little speed too. Engineers count in <strong>decibels</strong>, so that multiplying becomes adding: 20 decibels are a factor of ten in voltage, 60 are a thousand.''', ('chain', 'Share the work.', 'You need a certain gain. How many stages give the most speed?')),
 ('Giving Strength Away', '''
Now to the ferry. Black’s idea was: build an amplifier that is a thousand times <strong>too strong</strong>. Take a small, exact part of the output, say a tenth, and subtract it from the input. The amplifier then only amplifies the <strong>difference</strong>.

If the output is a little too small, the difference grows and pushes it up. If it is too large, it is pulled down. The amplifier corrects itself, in a millionth of a second, all the time. In the end the gain is ten, however good or bad the amplifier may be. For the tenth is measured by two resistors, and <strong>resistors are honest</strong>. [[black1934]]

You give away a factor of a hundred in gain and get a hundred times less distortion in return, a hundred times less drift with temperature and a hundred times more speed.

It sounded so absurd that the patent office held out for nine years. The examiners treated it, as Black later recalled, like a perpetual-motion machine. [[black1977]] Today <strong>negative feedback</strong> is in practically every electronic device. Your body uses it to hold its temperature.''', ('feedback', 'The great exchange.', 'A bad amplifier with and without feedback. How much surplus gain does it take to become honest?')),
 ('When Correction Becomes Panic', '''
Feedback has a dark side. The correction comes with a <strong>delay</strong>. If it comes half a swing late, it pushes in the wrong direction and makes everything worse. The amplifier starts to howl, like a microphone too close to the loudspeaker.

In 1932 Harry Nyquist found a rule by which one can tell from the amplifier alone whether it will howl once the loop is closed. [[nyquist1932]] Roughly: by the time the delay has reached half a swing, the gain around the loop must have fallen below one. So good amplifiers are made slower <strong>on purpose</strong>, by a single small capacitor, before the others can cause mischief.

If on the other hand one wants it to howl, that is an oscillator. That will be Part 7.''', None),
 ('Moving a Loudspeaker', '''
In the last stage real power is needed. There waste becomes expensive. A single transistor that rests half open gets hot even when it is quiet. This is called <strong>class A</strong>: faithful, but at best half of the power reaches the loudspeaker, and usually far less.

In <strong>class B</strong> two transistors share the work, one for the upper and one for the lower half. In the pauses both rest. But at the handover there is a gap, for each of them only opens at 0.6 volts. That scratches, especially in quiet passages. So one lets both of them overlap a little: <strong>class AB</strong>. For decades this was the standard.

Today the amplifier in your telephone does something quite different. <strong>Class D</strong> switches only fully on and fully off, hundreds of thousands of times a second, and lets the loudspeaker do the averaging. A switch that is closed loses nothing, and one that is open doesn’t either. Efficiency: about 90 per cent. How this goes is the subject of Part 9.''', ('classes', 'Four ways to run a loudspeaker.', 'Choose the class and the loudness. How true is the copy, and how hot does it get? You can listen here too.')),
 ('An Amplifier for Everything', '''
Black’s insight contains an even bigger one. If the feedback alone determines what the amplifier does, then the amplifier itself does not matter. One can build <strong>one</strong> type that is as strong as possible, in millions, and decide afterwards by a few parts around it what it should do: amplify ten times, add, filter, measure.

Exactly this happened. The part costs a few cents and has the shape of a <strong>triangle</strong> in every circuit diagram.''', None)]
problems = [
 ('A thousandfold', 'How many decibels are a voltage gain of 1,000? And of 2?', '20 × log₁₀ 1,000 = 60 dB. 20 × log₁₀ 2 = 6 dB.'),
 ('The resting point', 'A transistor draws 1 mA at rest through 4 kΩ from 10 V. Where does the output rest, and how far can it swing downwards to 1 V?', '10 − 4 = 6 V. Downwards 5 V, upwards only 4 V.'),
 ('A chain of a hundred', 'Every amplifier adds 0.1% distortion, and it adds up. What do 100 in a row give?', 'About 10%. That is clearly audible.'),
 ('With feedback', 'An amplifier has a gain of 10,000, and a tenth is fed back. What gain remains: A/(1 + A/10)?', '10,000/1,001 = 9.99.'),
 ('It gets old', 'The amplifier from Problem 4 loses half its gain. What remains with feedback?', '5,000/501 = 9.98. Instead of 50% it has lost 0.1%.'),
 ('Hot loudspeaker', 'An amplifier delivers 20 W with an efficiency of 60%. How much heat arises? How much at 90%?', '20/0.6 − 20 = 13 W. 20/0.9 − 20 = 2.2 W.')]
openq = [('How do you amplify at a million million swings per second?', 'Above one terahertz transistors hardly amplify any more. In between electronics and light there is a gap.'), ('Can an amplifier be more efficient and more faithful at once?', 'In mobile phone masts it decides the electricity bill. Many now distort the signal beforehand in the opposite direction.'), ('What is the smallest possible amplifier?', 'Circuits for quantum computers amplify single microwave photons and add hardly more noise than nature demands.')]
tryit = [('Play guitar.', 'In Figure 3, turn up the input until it clips, and press Listen.'), ('Share out the gain.', 'In Figure 4, look for the best number of stages for 40 decibels. How much do the first few bring, and the last?.'), ('Halve the amplifier.', 'In Figure 5, compare what an ageing amplifier does with and without feedback.'), ('Whisper in class B.', 'In Figure 6, turn the loudness down in class B and listen for the scratching.')]
myths = [('An amplifier makes energy.', 'It controls energy that comes from the battery or socket.'), ('Feedback always howls.', 'Only if it comes too late. Negative feedback makes amplifiers quiet and precise.'), ('More gain is always better.', 'It costs speed. The art lies in giving gain away wisely.'), ('Tubes sound better because they are more accurate.', 'They distort more, but in a way that many people find pleasant.')]
keys = ['An amplifier is a tap: a small signal controls a large current from the supply.', 'It needs a resting point. If the signal gets too close to an end, it is cut off.', 'Gain and speed are traded for each other. Several stages share the work.', 'Negative feedback gives away gain and receives accuracy, speed and stability.', 'For loudspeakers efficiency counts. Switching amplifiers reach about 90 per cent.']
quiz_intro = 'Ten quick questions on amplifiers.'
people = [
 ('Lee de Forest', '1873–1961<br>United States', 'The tube with a grid (1906)', 'Had little idea of how his own tube worked, as came out in court.'),
 ('Harold Black', '1898–1983<br>United States', 'Negative feedback (1927)', 'Held more than 300 patents in the end.'),
 ('Harry Nyquist', '1889–1976<br>Sweden and the United States', 'When feedback howls (1932)', 'Also explained the noise of resistors, which we meet in Part 10.'),
 ('John Bardeen', '1908–1991<br>United States', 'The transistor (1947)', 'The only person to win the Nobel Prize in Physics twice.')]
REFS = {
 'deforest1908': ref('de Forest, L.', 1908, 'Space telegraphy', 'US Patent 879,532.'),
 'miller1920': ref('Miller, J. M.', 1920, 'Dependence of the input impedance of a three-electrode vacuum tube upon the load in the plate circuit', '<em>Scientific Papers of the Bureau of Standards</em>, 15: 367–385.'),
 'nyquist1932': ref('Nyquist, H.', 1932, 'Regeneration theory', '<em>Bell System Technical Journal</em>, 11: 126–147.'),
 'black1934': ref('Black, H. S.', 1934, 'Stabilized feedback amplifiers', '<em>Bell System Technical Journal</em>, 13: 1–18.'),
 'bardeen1948': ref('Bardeen, J. &amp; Brattain, W. H.', 1948, 'The transistor, a semi-conductor triode', '<em>Physical Review</em>, 74: 230–231.'),
 'black1977': ref('Black, H. S.', 1977, 'Inventing the negative feedback amplifier', '<em>IEEE Spectrum</em>, 14(12): 55–60.')}
glossary = [
 G('Negative feedback', 'Subtracting a part of the output from the input, so that a system corrects its own errors.'),
 G('Bias point', 'The resting voltage and current of a transistor, around which the signal swings.'),
 G('Clipping', 'The cutting off of peaks when an amplifier reaches the limits of its supply voltage.')]
