title = 'The One-Way Street'
summary = 'Put two kinds of silicon together, and current flows in one direction only. That is enough to feed a telephone from a wall socket and to hear a radio without a battery.'
stand = 'In the First World War and after, people heard the radio with a crystal, a thin wire and a great deal of patience. The wire was called a cat’s whisker. It was the first semiconductor device in the living room.'
tags = ['electronics', 'semiconductors', 'diode', 'power supply']
glance = (
 'why a junction lets current pass in only one direction, how alternating current becomes direct current, what happens when the dam breaks, and how a crystal pulls music out of a radio wave.',
 'Parts 1 and 2.',
 'four interactive figures: the curve of a diode, a power supply, a voltage that stays put and a crystal radio, plus six worked problems.')
sections = [
 ('A Whisker on a Crystal', '''
Ferdinand Braun had seen in 1874 that a crystal conducts better in one direction. Nobody knew why, and nobody needed it. Then came radio. The waves swing back and forth hundreds of thousands of times a second, much too fast for an earphone. On average nothing remains. If only one could cut away <strong>half</strong> of it!

John Ambrose Fleming did it in 1904 with a glowing wire in a glass bulb and called it a valve. [[fleming1905]] Greenleaf Whittier Pickard did it with a crystal of silicon and a metal point and received a patent in 1906. [[pickard1906]] The bulb needed a battery. The crystal needed only a steady hand to find a good spot.

For thirty years the valves won. But in the Second World War radar needed something faster, and the crystals came back. From this research grew the transistor.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a crystal to a junction, 1874 to 1958.', 'The points are in order but not to scale.')),
 ('The Dam', '''
Put p-type silicon next to n-type silicon. At the boundary electrons diffuse to the left and holes to the right, and they cancel each other out. What remains are the dopant atoms, which cannot move: positive ones on the n side, negative ones on the p side. They build up a field that stops any further flow. A thin <strong>dam</strong> has formed, empty of free charges. It is described in detail in <a href="pn-junction-and-diode.html">The p–n Junction</a>.

If you apply a voltage that lowers the dam, the charges flood across. How many get over depends on their heat, and there the 26 millivolts come in again: for every <strong>60 millivolts</strong> more, the current grows <strong>tenfold</strong>. [[shockley1949]] If you apply it the other way round, the dam becomes higher and nothing gets across except a trickle.

This growth is so steep that it looks like a threshold: below 0.6 volts a silicon diode does nothing, above it conducts. In fact there is no threshold. There is only a very steep curve. And because the trickle grows with heat, every diode is also a <strong>thermometer</strong>: two millivolts per degree. That is how your processor knows how hot it is.''', ('curve', 'The steep curve.', 'How much current at what voltage? Choose a diode, warm it up and turn the voltage.')),
 ('From the Socket to the Telephone', '''
Mains current swings back and forth 50 or 60 times a second. A telephone needs current that always flows in the same direction. One diode cuts off the lower halves. Four of them in a <strong>bridge</strong> do better: they fold the lower halves upwards. The idea comes from the 1890s, from Karol Pollak and Leo Graetz.

What is left are humps. A <strong>capacitor</strong> smooths them. It fills up at every peak and feeds the device in the valleys in between, like a water tower. What still trembles is called <strong>ripple</strong>. The larger the capacitor and the smaller the current, the smoother it becomes. If you have ever heard an old amplifier hum, you have heard the ripple of a tired capacitor.''', ('rectify', 'A power supply.', 'Choose the circuit, the size of the capacitor and the current. How smooth does the voltage become?')),
 ('When the Dam Breaks', '''
If the reverse voltage gets too high, the dam breaks. Either a few electrons are so greatly accelerated that they knock others loose, which do the same: an <strong>avalanche</strong>. Or the field is so strong that electrons <strong>tunnel</strong> straight through the forbidden gap. Clarence Zener worked this out in 1934 for insulators. [[zener1934]]

As long as it does not get too hot, this does the diode no harm. And it happens always at the <strong>same</strong> voltage, which can be chosen by the doping. So the breakdown became a tool: a Zener diode holds a voltage steady, however much the input wobbles.

Other diodes catch lightning. A quick breakdown diode sits at almost every socket of your telephone and leads away the spark from your finger, several thousand volts, before it reaches the chip.

In 1958 Leo Esaki reported on diodes doped so heavily that electrons tunnel through even in the <strong>forward</strong> direction. [[esaki1958]] In part of their curve more voltage means less current. For this Esaki received a Nobel Prize in 1973.''', ('zener', 'A voltage that stays put.', 'The input wobbles, the load changes. When does the output hold?')),
 ('Music without a Battery', '''
And how does the crystal get music out of the air? The transmitter sends a fast wave and makes it stronger and weaker in time with the sound. This is called <strong>amplitude modulation</strong>. The music sits in the outline.

A diode cuts off the lower half. A small capacitor follows the peaks and forgets the individual swings. If it forgets too quickly, the hiss of the fast wave remains. If it forgets too <strong>slowly</strong>, it misses the valleys of the music. In between lies the right size.

The whole receiver consists of a wire, a coil, a crystal, a capacitor and an earphone. The power for the sound comes from the transmitter itself, many kilometres away. The same trick is used today by the chip in a bank card and by the tag in a library book: a diode turns the wave of the reader into the current on which they live.''', ('radio', 'Follow the outline.', 'The diode fills the capacitor, the resistor empties it. Find the right size.')),
 ('Small Relatives', '''
A junction between <strong>metal and semiconductor</strong>, like Braun’s and the cat’s whisker, was explained by Walter Schottky in 1938. [[schottky1938]] It opens at half the voltage and switches very fast, because no holes have to be cleared away. Such Schottky diodes sit in chargers and solar panels.

For in a power supply the 0.7 volts of a diode are a nuisance. At a current of 10 amperes they become 7 watts of heat. That is why diodes are increasingly being replaced by transistors that are switched on at just the right moment. Part 9 tells more about it.

And if you take a different crystal, something happens when the charges flood across the dam and find one another: it <strong>glows</strong>.''', None)]
problems = [
 ('Sixty millivolts', 'A silicon diode carries 1 mA at 0.60 V. At what voltage does it carry 1 A?', 'A thousand times is three tenfold steps: 0.60 + 3 × 0.06 = 0.78 V.'),
 ('Hot diode', 'Two rectifier diodes each drop 0.8 V, and 2 A flow. How much heat arises?', '2 × 0.8 × 2 = 3.2 W.'),
 ('The ripple', 'Between two peaks the capacitor has to supply the load alone: ΔV = I/(fC). A bridge at 50 Hz has 100 peaks per second. What is ΔV for 0.5 A and 4,700 µF?', '0.5/(100 × 0.0047) = 1.06 V.'),
 ('How large?', 'The same load is to have a ripple of 0.1 V. What capacitor is needed?', '0.5/(100 × 0.1) = 0.05 F = 50,000 µF. That is a very large can. It is better to regulate.'),
 ('A Zener circuit', '12 V are to become 5.1 V through 330 ohms. How much current flows, and how much can be taken off at most?', '(12 − 5.1)/330 = 21 mA. If one takes more than that, the output collapses.'),
 ('A thermometer', 'A diode at constant current shows 0.620 V at 25 °C and later 0.540 V. How hot is it (−2 mV per degree)?', '80 mV/2 mV = 40 degrees warmer: 65 °C.')]
openq = [('How little can a diode need?', 'For harvesting the faintest radio waves even 0.2 V is too much. Researchers are working on tunnel diodes and on diodes that respond at zero volts.'), ('Can light be rectified?', 'A tiny antenna with a diode could turn light directly into current, at 500 million million swings per second. So far it works only very badly.'), ('How do lightning and chips get along?', 'The smaller the transistors, the more sensitive they are. The protective diodes now often take up more room than what they protect.')]
tryit = [('Count the tenfold steps.', 'In Figure 3, look for the voltages at 1 mA and 10 mA. How far apart are they?'), ('Get rid of the hum.', 'In Figure 4, reduce the ripple below 0.2 volts at half an ampere.'), ('Overload the Zener.', 'In Figure 5, take off more current until the output gives way.'), ('Tune the crystal radio.', 'In Figure 6, find the size at which the red line follows the outline best.')]
myths = [('A silicon diode starts to conduct at 0.7 volts.', 'It always conducts a little. Every 60 millivolts the current grows tenfold.'), ('A diode that breaks down is broken.', 'If the current is limited, it is unharmed. Zener diodes do nothing else all their lives.'), ('A rectifier makes a steady voltage.', 'It makes humps. Only the capacitor and the regulator make it smooth.'), ('A crystal radio needs electricity.', 'It lives on the energy of the radio waves alone.')]
keys = ['At a p–n junction a dam forms. A voltage lowers it or raises it.', 'The current grows tenfold for every 60 millivolts. That is why it looks like a threshold.', 'Diodes turn alternating current into humps, a capacitor smooths them.', 'In breakdown the voltage stays constant. This is used to regulate and to protect.', 'A diode and a capacitor pull the outline out of a radio wave, and with it the music.']
quiz_intro = 'Ten quick questions on diodes.'
people = [
 ('John Ambrose Fleming', '1849–1945<br>Great Britain', 'The vacuum valve (1904)', 'Devised the rule of the left and right hand for motors and generators.'),
 ('Greenleaf Whittier Pickard', '1877–1956<br>United States', 'The crystal detector (1906)', 'Tested thousands of combinations of minerals and wires.'),
 ('Walter Schottky', '1886–1976<br>Germany', 'The metal–semiconductor junction (1938)', 'Also explained the shot noise that we meet in Part 10.'),
 ('Leo Esaki', 'Japan', 'The tunnel diode (1958)', 'Discovered it while looking for faults in heavily doped transistors.')]
REFS = {
 'fleming1905': ref('Fleming, J. A.', 1905, 'On the conversion of electric oscillations into continuous currents by means of a vacuum valve', '<em>Proceedings of the Royal Society of London</em>, 74: 476–487.'),
 'pickard1906': ref('Pickard, G. W.', 1906, 'Means for receiving intelligence communicated by electric waves', 'US Patent 836,531.'),
 'zener1934': ref('Zener, C.', 1934, 'A theory of the electrical breakdown of solid dielectrics', '<em>Proceedings of the Royal Society A</em>, 145: 523–529.'),
 'schottky1938': ref('Schottky, W.', 1938, 'Halbleitertheorie der Sperrschicht', '<em>Naturwissenschaften</em>, 26: 843.'),
 'shockley1949': ref('Shockley, W.', 1949, 'The theory of p-n junctions in semiconductors and p-n junction transistors', '<em>Bell System Technical Journal</em>, 28: 435–489.'),
 'esaki1958': ref('Esaki, L.', 1958, 'New phenomenon in narrow germanium p–n junctions', '<em>Physical Review</em>, 109: 603–604.')}
glossary = [
 G('Bridge rectifier', 'Four diodes arranged so that both halves of an alternating current flow through the load in the same direction.', 'bridge rectifiers'),
 G('Ripple (electronics)', 'The trembling that remains on a direct voltage made from alternating current.'),
 G('Schottky diode', 'A diode made of a metal and a semiconductor. It opens at a low voltage and switches fast.', 'Schottky diodes')]
