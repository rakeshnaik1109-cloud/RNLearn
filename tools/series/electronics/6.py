title = 'The Useful Triangle'
summary = 'It amplifies a million times and is never used like that. With two resistors it measures, with a capacitor it calculates, with neither it decides. The story of the op-amp.'
stand = 'Before there were programs, one wired up an equation. For a rocket, the engineers plugged together some dozens of amplifiers, turned knobs and watched on a screen how it would fly. The amplifiers were called operational, because they carried out mathematical operations.'
tags = ['electronics', 'op-amp', 'filters', 'analogue computing']
glance = (
 'the two rules by which nearly all op-amp circuits can be understood, how amplifiers add and integrate, how filters separate tones, and how a machine decides without dithering.',
 'Part 5.',
 'four interactive figures: gain from two resistors, a calculator, a filter and a decision with memory, plus six worked problems.')
sections = [
 ('Calculating with Voltages', '''
In the Second World War an anti-aircraft gun had to be aimed at the place where the plane would be when the shell arrived. That is an equation, and it had to be solved again and again within a second. At Bell Laboratories they built a machine for it that calculated with <strong>voltages</strong>. One volt stood for so many metres. Amplifiers added them, multiplied them and summed them up over time.

In 1947 John Ragazzini and colleagues gave this kind of amplifier its name: <strong>operational amplifier</strong>. [[ragazzini1947]] In 1952 George Philbrick sold the first one ready-made in a plug-in case with two tubes, for around twenty dollars.

Then came the integrated circuit. In 1965 Bob Widlar designed one that everyone wanted, and in 1968 Dave Fullagar followed with the <strong>741</strong>. It is still being made today. The digital computer has taken over the calculating. The op-amp has stayed, for the world outside the computer is made of voltages.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From gun directors to chips, 1934 to 1968.', 'The points are in order but not to scale.')),
 ('Two Golden Rules', '''
An op-amp has two inputs, plus and minus, and one output. It amplifies the <strong>difference</strong> between the inputs, by a hundred thousand to a million times. Used alone it is useless: the slightest difference drives the output against the stop.

But with feedback to the minus input, as Black taught us, two simple rules emerge. <strong>One:</strong> the output does whatever is needed to make both inputs equal. <strong>Two:</strong> no current flows into the inputs.

That is enough to work out nearly every circuit in your head. Take the inverting amplifier. The plus input lies at zero, so the op-amp holds the minus input at zero too. The input drives a current through R₁. It cannot go into the op-amp, so it must go on through R₂. So the output is the input times <strong>−R₂/R₁</strong>. The amplifier itself does not occur in the formula.''', ('gain', 'Gain from two resistors.', 'Choose the circuit and the resistors. When does the output hit the stop?')),
 ('Adding, Summing Up, Differentiating', '''
If you connect several resistors to the minus input, the currents <strong>add up</strong> there. That is a mixing desk: every microphone has its resistor, and the slider changes it.

Replace R₂ by a <strong>capacitor</strong>, and it collects the current. Its voltage is the sum of everything that has flowed so far. That is an <strong>integral</strong>. Swap the two, and only changes get through: a derivative.

So one can really solve equations. Two integrators and an inverter in a ring make a pendulum: the voltage swings back and forth of its own accord, and with knobs you can set the gravity. Analogue computers flew with the Apollo training simulators and predicted tides. For some tasks, such as neural networks, people are building them again, because they need so little energy.''', ('math', 'A calculator.', 'Choose the operation and the shape of the input. Compare with what you know from mathematics.')),
 ('Sorting Out Tones', '''
A capacitor lets fast swings through and blocks slow ones. In this way one builds <strong>filters</strong>. In 1955 R. P. Sallen and E. L. Key at MIT showed how to do it with one amplifier, two resistors and two capacitors, without heavy coils. [[sallen1955]]

Two numbers describe such a filter: the <strong>corner</strong> at which it begins to cut, and the <strong>quality</strong> Q, which says how sharply it turns. With low Q the edge is gentle. With high Q the filter exaggerates tones close to the corner and rings after every blow, like a glass. In 1930 Stephen Butterworth had found the point in between at which the passband is as flat as possible. [[butterworth1930]]

A synthesiser sings by moving the corner of a filter with high Q. And every converter in Part 8 needs one in front of it, so that no tone sneaks in that is too high.''', ('filter', 'Sharp and gentle.', 'The input consists of a low and a high tone. Which gets through?')),
 ('Yes or No', '''
Leave out the feedback, and the amplifier <strong>decides</strong>: is the plus input higher, or the minus input? That is a comparator. It turns on the street lamp when it gets dark.

But real signals tremble. In the twilight the brightness hovers around the threshold, and the lamp would flicker on and off a hundred times. In 1938 Otto Schmitt, who was studying the nerves of squid, built a circuit with <strong>two</strong> thresholds. [[schmitt1938]] It switches on at one, but off only at another that lies lower. In between it keeps to its last decision.

For this one leads a little of the output back to the <strong>plus</strong> input. This is positive feedback: it does not correct but encourages. The circuit gains a memory. Every thermostat works in this way, and every button on every device is cleaned up like this, because contacts bounce.''', ('schmitt', 'A decision with memory.', 'A noisy signal crosses the threshold. How often does the lamp switch? Set the gap between the two thresholds.')),
 ('What Real Triangles Cannot Do', '''
The golden rules are nearly true. A real op-amp has a small error at the input, some microvolts to millivolts: the <strong>offset</strong>. Its gain falls with frequency, as we saw in Part 5. The 741 manages a product of one megahertz, so with a gain of a hundred it gets no further than ten kilohertz. And it can move its output only so fast, by half a volt per microsecond. This is called the <strong>slew rate</strong>.

A bigger challenge is measuring something tiny on top of something big. The heart makes a voltage of about one <strong>millivolt</strong> on the skin. At the same time the mains cables in the wall lift the whole body by volts, but both arms <strong>equally</strong>. An instrumentation amplifier made from three op-amps takes the difference and ignores what the two have in common, up to a hundred thousand times better. Without it there would be no ECG and no brain waves on paper.

How such chips are designed, with all their tricks, was described by Widlar and Solomon in two papers that are still read. [[widlar1969]] [[solomon1974]]''', None),
 ('With Memory and without Rest', '''
Negative feedback makes a circuit calm. Positive feedback makes it decisive. What if one combines the two and sets them <strong>against each other</strong>: a Schmitt trigger that charges a capacitor until it switches over, whereupon it discharges it until it switches back?

Then it never comes to rest. It has begun to <strong>tick</strong>.''', None)]
problems = [
 ('Two resistors', 'R₁ = 2 kΩ, R₂ = 100 kΩ, inverting. What is the gain? What comes out at 0.1 V?', '−50. −5 V.'),
 ('At the stop', 'The supply is ±12 V. How large may the input of Problem 1 be at most?', '12/50 = 0.24 V.'),
 ('Not inverting', 'In the other circuit the gain is 1 + R₂/R₁. What resistor R₂ belongs to a gain of 11 with R₁ = 1 kΩ?', '10 kΩ.'),
 ('Integrating', 'An integrator with R = 100 kΩ and C = 1 µF receives a constant 0.5 V. How fast does the output fall?', 'V/(RC) = 0.5/0.1 s = 5 volts per second. After about 2.4 seconds it hits the stop at −12 V.'),
 ('A corner', 'What is the corner frequency 1/(2πRC) for 16 kΩ and 10 nF?', '1/(6.28 × 16,000 × 10⁻⁸) = 995 Hz.'),
 ('How fast?', 'A sine wave of 10 V peak and 20 kHz has the steepest slope 2πfV. Can the 741 (0.5 V/µs) follow?', '6.28 × 20,000 × 10 = 1.26 V/µs. No. It would turn the wave into a triangle.')]
openq = [('Is analogue computing coming back?', 'For neural networks accuracy is less important than energy. Several companies calculate with currents in memory cells.'), ('How small can the supply be?', 'Sensors on the skin should live on body heat. Op-amps now work with half a volt and a few billionths of an ampere.'), ('Can computers design analogue circuits?', 'Digital chips are laid out by programs. Analogue ones are still largely made by hand and with experience.')]
tryit = [('Drive it against the stop.', 'In Figure 3, raise the gain until the peaks are missing.'), ('Integrate a square.', 'In Figure 4, choose the square wave and summing up. What shape comes out?'), ('Let it ring.', 'In Figure 5, set Q to the maximum and the corner close to the low tone.'), ('Stop the flicker.', 'In Figure 6, find the smallest gap at which the lamp switches only twice.')]
myths = [('An op-amp amplifies a million times.', 'By itself, yes. In a circuit two resistors decide.'), ('Both inputs are always equal.', 'Only with negative feedback and as long as the output has not hit the stop.'), ('Positive feedback is always bad.', 'It gives circuits memory and firm decisions.'), ('Analogue electronics is obsolete.', 'Every microphone, sensor and antenna begins with it.')]
keys = ['An op-amp amplifies the difference of its inputs enormously. The parts around it decide what comes of it.', 'With feedback it keeps both inputs equal, and no current flows into them.', 'With capacitors it integrates, differentiates and filters.', 'Without feedback it decides. With a little positive feedback it decides without flickering.', 'Offset, speed and slew rate are the limits of real op-amps.']
quiz_intro = 'Ten quick questions on the triangle.'
people = [
 ('George Philbrick', '1913–1974<br>United States', 'The first op-amp for sale (1952)', 'Also built analogue simulators for industry before the war.'),
 ('Bob Widlar', '1937–1991<br>United States', 'The first widely used op-amp chips (1960s)', 'Once brought a sheep to work to cut the lawn, because the company was saving on gardeners.'),
 ('Otto Schmitt', '1913–1998<br>United States', 'The trigger with two thresholds (1938)', 'Coined the word biomimetics.'),
 ('Stephen Butterworth', '1885–1958<br>Great Britain', 'The flattest filter (1930)', 'Worked for the Admiralty, much of it in secret.')]
REFS = {
 'butterworth1930': ref('Butterworth, S.', 1930, 'On the theory of filter amplifiers', '<em>Experimental Wireless and the Wireless Engineer</em>, 7: 536–541.'),
 'schmitt1938': ref('Schmitt, O. H.', 1938, 'A thermionic trigger', '<em>Journal of Scientific Instruments</em>, 15: 24–26.'),
 'ragazzini1947': ref('Ragazzini, J. R., Randall, R. H. &amp; Russell, F. A.', 1947, 'Analysis of problems in dynamics by electronic circuits', '<em>Proceedings of the IRE</em>, 35: 444–452.'),
 'sallen1955': ref('Sallen, R. P. &amp; Key, E. L.', 1955, 'A practical method of designing RC active filters', '<em>IRE Transactions on Circuit Theory</em>, 2: 74–85.'),
 'widlar1969': ref('Widlar, R. J.', 1969, 'Design techniques for monolithic operational amplifiers', '<em>IEEE Journal of Solid-State Circuits</em>, 4: 184–191.'),
 'solomon1974': ref('Solomon, J. E.', 1974, 'The monolithic op amp: a tutorial study', '<em>IEEE Journal of Solid-State Circuits</em>, 9: 314–332.')}
glossary = [
 G('Operational amplifier', 'An amplifier with two inputs and enormous gain, whose behaviour is set by the parts connected around it.', 'operational amplifiers', 'op-amp', 'op-amps'),
 G('Comparator', 'A circuit that says which of two voltages is higher.', 'comparators'),
 G('Schmitt trigger', 'A comparator with two thresholds, so that a trembling signal does not make it flicker.', 'Schmitt triggers')]
