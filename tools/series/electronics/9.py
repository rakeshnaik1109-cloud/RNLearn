title = 'Power in Slices'
summary = 'How do you turn 400 volts into 5 without burning the difference? Chop the current into slices, thousands of times a second, and let a coil smooth it. This runs chargers, trains and wind farms.'
stand = 'An old telephone charger was as heavy as an apple and always warm. A new one gives ten times the power, fits into a matchbox and stays almost cold. Inside it no part has become stronger. It has merely learned to switch faster.'
tags = ['electronics', 'power electronics', 'IGBT', 'electric cars']
glance = (
 'why a switch wastes nothing, how a coil turns voltage up and down, what makes fast switches so valuable and how an electric car makes waves from a battery.',
 'Parts 3 and 5.',
 'four interactive figures: two ways to dim, a converter with a coil, a contest of three crystals and an inverter for a motor, plus six worked problems.')
sections = [
 ('The Half-Open Tap', '''
Suppose you want to run a lamp for 12 volts at half its brightness. The simplest idea: put a resistor in front of it. It takes part of the voltage, and the lamp glows more weakly. But the resistor gets hot, and the heat is paid for.

A transistor that is <strong>half open</strong> does just the same. It has voltage across it and current through it, and voltage times current is heat.

But a transistor has two states in which it hardly gets warm. If it is <strong>fully open</strong>, a lot of current flows, but there is almost no voltage across it. If it is <strong>closed</strong>, it has the full voltage across it, but no current flows. So one keeps to these two and switches back and forth, so fast that the lamp doesn’t notice. Half the time on, half the time off: half the power, and almost no heat.

This is <strong>pulse-width modulation</strong>. Today a large part of all the electricity in the world passes through such a switch at least once.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From the mercury lamp to gallium nitride, 1902 to 2017.', 'The points are in order but not to scale.')),
 ('Fully On, Fully Off', '''
The trick needs something slow at the end that does the averaging. With a heating plate the metal does it, with a motor the inertia, with a lamp the eye. An LED flashing 1,000 times a second looks evenly dim. Wave your hand quickly in front of it, and you may see the flashing: the hand appears several times.

The first good switch for large power made of silicon came in 1956 from Bell Laboratories: four layers, p-n-p-n. [[moll1956]] As the <strong>thyristor</strong> it conquered dimmers, trains and power lines. It switches on at a tiny pulse. But it won’t switch off again until the current stops by itself. With mains current that happens a hundred times a second anyway. With a battery it never does.''', ('dim', 'Two ways to dim.', 'Set the brightness. What does it cost with a half-open transistor, and what with a fast switch?')),
 ('A Flywheel for Current', '''
A telephone cannot do anything with pulses of 12 volts. It wants a steady 5. For this one needs a part we have hardly met yet: the <strong>coil</strong>. In its magnetic field it stores energy, and it resists every change of current. It is a <strong>flywheel</strong> for electricity.

The switch gives it a push, then lets go, and the coil keeps the current flowing through a diode. The current wobbles a little, and the voltage at the end is the average: input voltage times the share of time switched on. That is a <strong>buck converter</strong>.

If one rearranges the same three parts, something surprising comes out: <strong>more</strong> voltage than went in. First the switch lets the current in the coil grow. Then it opens suddenly. The coil wants to go on, and pushes the current against a higher voltage if need be. That is how a torch makes 3 volts for its LED from a single 1.5-volt battery. In 1976 David Middlebrook and Slobodan Ćuk showed how to calculate such chopped circuits as though they were smooth. [[middlebrook1976]] That made it possible to regulate them safely.

The faster one switches, the smaller the push for each cycle, and the <strong>smaller</strong> the coil may be. This is the whole secret of the small charger.''', ('buck', 'A flywheel at work.', 'Choose how long the switch is on, how fast it goes and how large the coil is.')),
 ('Better Crystals', '''
Then why not switch a hundred times faster still? Because switching itself costs. For an instant the transistor is half open after all. And every time it has to be filled with charges and emptied again.

Until 1980 one had to choose: a MOSFET was fast but let little current through at high voltage. A bipolar transistor carried a lot of current but was slow and hard to control. Jayant Baliga and others combined both in one crystal: the <strong>IGBT</strong>. [[baliga1982]] It sits in induction cookers, trains and wind turbines.

For more than that one needs a crystal with a <strong>larger band gap</strong>. It withstands ten times the field before it breaks down, so the layer that has to hold the voltage can be ten times thinner. In 1989 Baliga put a number on what each material could do. [[baliga1989]] Silicon carbide came out hundreds of times better than silicon, and gallium nitride better still. In gallium nitride electrons also move in an especially thin, fast layer, as Asif Khan showed with a transistor in 1993. [[khan1993]]

It took more than twenty years for the crystals to become good and cheap enough. Since about 2018 they have been in cars and chargers. [[amano2018]]''', ('loss', 'Contest of the crystals.', 'Switch faster and faster. How hot does the transistor get, and how small does the coil become?')),
 ('Making a Wave from a Battery', '''
A motor for a car needs three alternating currents whose waves chase one another. The faster the waves, the faster it turns. The battery gives only steady 400 volts. Between them sits the <strong>inverter</strong>.

It has nothing but switches: plus or minus, nothing in between. But if one makes the pulses first wide, then narrow, then wide the other way round, their average follows a <strong>sine wave</strong>. The coils in the motor do the averaging. The current is almost smooth, although the voltage is a wild chopping.

Sometimes you can hear it. When a train starts and sings a rising scale, that is the switches at work. In Vienna one type of locomotive became famous for it. In newer trains they switch faster than the ear can hear.

The same box also works <strong>backwards</strong>. When the car brakes, the motor becomes a generator, and the inverter charges the battery. A solar roof has one too: it turns the steady current of the cells into the 50 swings per second of the grid.''', ('inverter', 'A sine wave from switches.', 'Choose the speed of the motor and how fast the switches go. How smooth does the current become?')),
 ('The Grid Becomes Electronic', '''
Large generators have a hidden property: they are heavy. If a power station fails, the turning masses carry the grid through the first seconds. Solar cells and batteries have no turning mass. Their inverters <strong>follow</strong> the beat of the grid.

But what happens if hardly any heavy machines are left to give the beat? Then inverters must give it themselves, and act as though they had inertia. The first large batteries that do this are at work, for example in Australia.

And electricity is travelling further. Over long distances and under the sea, direct current is better, for alternating current keeps having to charge the cable. For this there are halls full of switches at each end that together hold back a million volts. In the war of the currents of 1890 alternating current won because only it could be transformed. A hundred years later electronics can do that with direct current too.''', None),
 ('From the Strongest to the Weakest', '''
In this part electronics has moved trains. That is one end of the scale. At the other end lie signals so weak that the <strong>warmth</strong> of a single resistor drowns them, and pictures made of a handful of photons.

How does one measure something that is quieter than the silence? This is where the last part leads.''', None)]
problems = [
 ('The share of time', 'A buck converter makes 5 V from 20 V. What share of the time is the switch on?', '5/20 = 25%.'),
 ('Upwards', 'A boost converter gives input/(1 − share). What comes out at 12 V and 75%?', '12/0.25 = 48 V.'),
 ('Hot or cold', 'A device needs 5 V and 2 A from 20 V. What does a half-open transistor lose, and what a converter with 92%?', '15 V × 2 A = 30 W. 10/0.92 − 10 = 0.9 W.'),
 ('The wobble', 'In a coil of 10 µH there are 15 V for 0.5 µs. By how much does the current grow (V × t/L)?', '15 × 0.5/10 = 0.75 A.'),
 ('Costs of switching', 'Each switching cycle costs 0.1 mJ. How much heat is that at 100,000 cycles a second?', '10 W.'),
 ('Brake and charge', 'A car of 1,800 kg brakes from 20 m/s to a stop. How much energy can it get back at 70%?', '½ × 1,800 × 400 = 360 kJ, of which 252 kJ = 0.07 kWh. That is enough for about 400 metres.')]
openq = [('Can diamond become a transistor?', 'It would be better than anything else. But it is hard to dope and to grow in large pieces.'), ('How does a grid without heavy machines stay calm?', 'Thousands of inverters from different makers have to act together. How they can do so without unsettling each other is being researched.'), ('Can coils be put on the chip?', 'They are the last large part. Up to now magnetic materials lose too much at high speed.')]
tryit = [('Feel the resistor.', 'In Figure 3, find the brightness at which the half-open transistor gets hottest.'), ('Shrink the coil.', 'In Figure 4, make the coil ten times smaller and look for a speed at which the current is as smooth as before.'), ('Push silicon to its limit.', 'In Figure 5, find the frequency at which each crystal reaches 100 watts.'), ('Start the train.', 'In Figure 6, go from 5 to 50 hertz and watch the widths of the pulses.')]
myths = [('A charger that is plugged in without a telephone uses a lot of electricity.', 'Modern ones need less than a tenth of a watt.'), ('A transformer can turn a battery voltage up.', 'Only alternating voltage. That is why one has to chop first.'), ('A dimmed LED glows more weakly.', 'Many flash at full brightness, only for a shorter time.'), ('Direct current lost the war of the currents for good.', 'It is coming back: in cables under the sea, in computers, in cars.')]
keys = ['A switch that is only fully on or fully off loses almost nothing.', 'A coil smooths the slices of current. The share of time switched on sets the voltage.', 'Rearranged, the same parts make more voltage than went in.', 'Faster switching makes coils smaller but costs heat. Silicon carbide and gallium nitride lose less.', 'From pulses of changing width an inverter makes waves for motors and the grid.']
quiz_intro = 'Ten quick questions on power.'
people = [
 ('Peter Cooper Hewitt', '1861–1921<br>United States', 'The mercury-arc rectifier (1902)', 'Discovered it while improving a lamp.'),
 ('John Moll', '1921–2011<br>United States', 'The four-layer switch (1956)', 'Also worked on the theory of transistors and solar cells.'),
 ('David Middlebrook', '1929–2010<br>Great Britain and the United States', 'How to calculate chopped circuits (1976)', 'Was known at Caltech above all as a teacher.'),
 ('Jayant Baliga', 'India and the United States', 'The IGBT and a yardstick for materials (1980s)', 'Holds more than a hundred patents.')]
REFS = {
 'moll1956': ref('Moll, J. L., Tanenbaum, M., Goldey, J. M. &amp; Holonyak, N.', 1956, 'P-N-P-N transistor switches', '<em>Proceedings of the IRE</em>, 44: 1174–1182.'),
 'middlebrook1976': ref('Middlebrook, R. D. &amp; Ćuk, S.', 1976, 'A general unified approach to modelling switching-converter power stages', '<em>IEEE Power Electronics Specialists Conference</em>: 18–34.'),
 'baliga1982': ref('Baliga, B. J. et al.', 1982, 'The insulated gate rectifier (IGR): a new power switching device', '<em>International Electron Devices Meeting</em>: 264–267.'),
 'baliga1989': ref('Baliga, B. J.', 1989, 'Power semiconductor device figure of merit for high-frequency applications', '<em>IEEE Electron Device Letters</em>, 10: 455–457.'),
 'khan1993': ref('Khan, M. A., Bhattarai, A., Kuznia, J. N. &amp; Olson, D. T.', 1993, 'High electron mobility transistor based on a GaN–Al<sub>x</sub>Ga<sub>1−x</sub>N heterojunction', '<em>Applied Physics Letters</em>, 63: 1214–1215.'),
 'amano2018': ref('Amano, H. et al.', 2018, 'The 2018 GaN power electronics roadmap', '<em>Journal of Physics D: Applied Physics</em>, 51: 163001.')}
glossary = [
 G('Pulse-width modulation', 'Controlling an average by switching fully on and off quickly and changing the share of time switched on.'),
 G('Buck converter', 'A circuit with a switch, a diode and a coil that turns a voltage down with little loss.', 'buck converters'),
 G('Insulated-gate bipolar transistor', 'A power switch that combines the easy control of a MOSFET with the high current of a bipolar transistor.', 'IGBT', 'IGBTs')]
