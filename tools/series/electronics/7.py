title = 'Making a Rhythm'
summary = 'Every machine has a heartbeat. In a wristwatch a sliver of quartz sings 32,768 times a second, in a processor billions of times. How do you get a circuit never to come to rest?'
stand = 'On Christmas Day 1969 a wristwatch went on sale in Tokyo that cost as much as a small car. It was a hundred times more accurate than the best mechanical ones. Twenty years later there were such watches for the price of a meal, and in Switzerland about two thirds of the jobs in watchmaking had gone.'
tags = ['electronics', 'oscillators', 'quartz', 'clocks']
glance = (
 'how charging and tipping become a beat, why an oscillator must be neither too weak nor too strong, what makes quartz so precise, and how one clock leads another by the hand.',
 'Parts 5 and 6.',
 'four interactive figures: a ticking capacitor with sound, a loop that wakes up, a ladder of clocks and a loop that locks, plus six worked problems.')
sections = [
 ('What Beats?', '''
Your telephone contains some dozens of rhythms. One counts the seconds. One gives the beat for the processor. One vibrates at 2.4 billion times a second for the wireless network, one gives the time for the camera, one flashes the screen. If only one of them stops, nothing works any more.

A rhythm is easy to describe: something changes and comes <strong>back</strong> again and again. A pendulum does it, but it gets tired. An oscillator has to replace what is lost, at the right moment and in the right amount, like a parent pushing a child on a swing.

There are two completely different ways to do this. One <strong>tips over</strong>. The other <strong>swings</strong>.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a pressed crystal to the quartz watch, 1880 to 1971.', 'The points are in order but not to scale.')),
 ('Fill and Tip', '''
In some Japanese gardens there is a bamboo tube into which water runs. When it is full, it tips over, empties itself, swings back with a clack, and all starts again. The electrical counterpart: a capacitor is charged through a resistor. At an upper threshold a Schmitt trigger switches over, and it is discharged. At a lower threshold it switches back.

The beat depends only on <strong>resistor times capacitor</strong>. In 1926 Balthasar van der Pol examined such <strong>relaxation oscillations</strong> and recognised them everywhere, in dripping taps, in neon lamps and in the beating of the heart. [[vanderpol1926]]

In 1971 Hans Camenzind packed the whole thing into a chip with eight legs, the <strong>555</strong>. Hardly any other chip has been made in such numbers. It makes indicators blink, toys squeak and motors run at half power. But its beat is only as good as its parts, and they fluctuate by some per cent. A watch made this way would be wrong by a quarter of an hour every day.''', ('relax', 'The electrical bamboo.', 'Choose resistor and capacitor. At what rate does it tip? If the tone is audible, you can listen to it.')),
 ('The Loop That Wakes Up', '''
The second way: take an amplifier and feed its output back to the input, so that it arrives exactly <strong>in step</strong>. The circuit then hears itself. If the loop weakens the signal, every sound dies away. If it strengthens it, the smallest murmur grows, and the murmur is always there. That is the howling of Part 5, but wanted.

For a steady tone the gain round the loop must be exactly <strong>one</strong>. Not 0.99 and not 1.01. How can one achieve that? One can’t. Instead one makes it a little larger than one and lets the oscillator limit <strong>itself</strong>: the larger the swing, the weaker the gain. It then settles where the two balance.

In 1939 two students from Stanford, William Hewlett and David Packard, put an ordinary little light bulb into the loop. If the swing grows, the wire gets hotter, its resistance rises, and the gain drops. With this tone generator they founded their company. One of the first customers was Walt Disney’s studio.

Which tone does the loop choose? The one that comes back in step and least weakened. So one needs something in the loop that prefers <strong>one</strong> frequency.''', ('loop', 'Too weak, too strong, just right.', 'How much does a trip round the loop amplify? Watch how a murmur becomes a tone.')),
 ('A Crystal That Sings', '''
In 1880 the brothers Jacques and Pierre Curie found that quartz makes a voltage when it is <strong>pressed</strong>. [[curie1880]] The converse holds too: a voltage makes it bend. So one can strike a quartz electrically and listen electrically to how it rings. And it rings long and pure: a hundred thousand swings and more before it dies away. A tuning fork manages a few thousand.

In 1922 Walter Cady described how such a crystal can lead an oscillator. [[cady1922]] In 1927 Warren Marrison and Joseph Horton at Bell Laboratories built a clock from it, as big as a room, which ran more precisely than any pendulum. [[marrison1948]] With such clocks it was soon noticed that the Earth itself does not turn evenly.

The crystal in a wristwatch is a tiny tuning fork, cut by light and acid like a chip. It swings <strong>32,768</strong> times a second. This is 2 multiplied by itself fifteen times: halve it fifteen times, and you have one second. Its weakness is temperature. It is best at 25 degrees, the temperature of an arm with a watch on it. If it lies in the refrigerator it loses about a second a day.''', ('quartz', 'The ladder of clocks.', 'How far wrong does a clock go? Choose a kind, and change the temperature for the wristwatch.')),
 ('One Clock Leads Another', '''
A quartz cannot swing billions of times a second, for then it would have to be thinner than a hair. But a circuit made of transistors can, only it wanders. So one lets the slow, precise one lead the fast, unsteady one.

The fast beat is <strong>divided</strong>, say by a hundred, and compared with the quartz. If it is ahead, it is slowed down a little. If it lags behind, it is speeded up. In the end it runs exactly a hundred times as fast as the quartz. This <strong>phase-locked loop</strong> goes back to Henri de Bellescize in 1932. [[bellescize1932]] It sits in every processor, every radio and every telephone. By changing the divider one changes the channel.

How tightly should one hold the reins? If the loop corrects too slowly, it doesn’t notice the wandering of the fast one. If it corrects too hastily, it passes on every tremor of the comparison. Once again there is a right measure in between.''', ('pll', 'On the lead.', 'The fast oscillator starts on the wrong frequency and wanders. How quickly should it be corrected?')),
 ('Trembling', '''
No beat is perfect. Heat makes electrons jostle, and so every tick comes a tiny bit too early or too late. This <strong>jitter</strong> is about a trillionth of a second in good circuits. That sounds harmless. But a processor at four billion beats has only 250 trillionths for every step, and in radio the trembling smears the tone over the neighbouring channels.

In 1966 David Leeson found a simple rule: the oscillator trembles less, the <strong>purer</strong> its resonator rings and the <strong>stronger</strong> it swings. [[leeson1966]] That is why quartz is still there, although it is the only part in the telephone that cannot be made on the chip. Tiny silicon tuning forks are now beginning to compete with it.

Those who need more ask atoms. How a clock from caesium or strontium works is told in <a href="laser-cooling-and-optical-clocks.html">Laser Cooling and Optical Clocks</a>. But there, too, a quartz ticks at the end of the chain, which the atoms merely correct.''', None),
 ('A Beat for What?', '''
Why does the computer need a beat at all? Because it calculates in steps, and all have to wait until the slowest is finished. The beat says: <strong>now</strong>. More about that in <a href="memory-and-time.html">Memory and Time</a>.

And there is a second place where the beat decides everything: where the world outside, which knows no steps, is to be turned into <strong>numbers</strong>. For that one has to look at it at exactly equal intervals.''', None)]
problems = [
 ('A blinking light', 'An oscillator of the 555 kind has the period 1.39 × R × C (equal halves). What do 100 kΩ and 10 µF give?', '1.39 × 10⁵ × 10⁻⁵ = 1.39 s.'),
 ('Fifteen halvings', 'How often must 32,768 be halved to get to 1?', '2¹⁵ = 32,768, so 15 times.'),
 ('Twenty in a million', 'A quartz watch is off by 20 parts per million. How much is that in a month?', '30 × 86,400 s × 20 × 10⁻⁶ = 52 s.'),
 ('In the refrigerator', 'A watch quartz slows by 0.035 millionths × (T − 25)². How much does it lose per day at 5 °C?', '0.035 × 400 = 14 millionths × 86,400 s = 1.2 s.'),
 ('Which channel?', 'A loop compares with 5 MHz. By what must it divide to get 2.44 GHz?', '2,440/5 = 488.'),
 ('How often does it swing?', 'A quartz with Q = 100,000 rings for about Q/π periods before it has dropped to a third. How long is that at 32,768 Hz?', '31,800/32,768 = about one second.')]
openq = [('Can the quartz be replaced?', 'Silicon resonators are smaller and stand shocks, but trembled more for a long time. They are catching up.'), ('How small can an atomic clock be?', 'There are some as big as a matchbox. In every telephone they would make navigation possible even without satellites.'), ('Do computers need a beat?', 'Chips without a clock exist and save energy. They are so hard to design and test that hardly anyone builds them.')]
tryit = [('Build a hum.', 'In Figure 3, find values for 440 hertz and listen.'), ('Let it die.', 'In Figure 4, set the loop just below one, then just above.'), ('Cool the watch.', 'In Figure 5, find the temperature at which it is wrong by a minute a month.'), ('Tighten the reins.', 'In Figure 6, look for the setting with the smallest trembling.')]
myths = [('An oscillator needs a push to start.', 'The noise that is always there is enough.'), ('Quartz makes electricity by itself.', 'It passes on the push of the circuit. The battery supplies the energy.'), ('An expensive watch is more accurate.', 'A quartz watch for ten euros beats almost every mechanical one.'), ('A higher clock rate always makes a computer faster.', 'What counts is how much it does per beat, and whether it stays cool.')]
keys = ['Relaxation oscillators charge and tip over. Their beat depends on resistor times capacitor.', 'A loop swings if its signal comes back in step and not weakened. It limits itself.', 'Quartz rings long and pure. That is why a quartz watch is wrong by only seconds a month.', 'A phase-locked loop leads a fast oscillator with a slow, precise one.', 'Every beat trembles. Pure resonators and strong swings reduce it.']
quiz_intro = 'Ten quick questions on rhythm.'
people = [
 ('Walter Cady', '1874–1974<br>United States', 'The quartz oscillator (1920s)', 'Died one day before turning one hundred.'),
 ('Balthasar van der Pol', '1889–1959<br>Netherlands', 'Relaxation oscillations (1926)', 'Built an electrical model of the heart.'),
 ('Warren Marrison', '1896–1980<br>Canada and the United States', 'The first quartz clock (1927)', 'Built it in order to measure frequencies, not the time of day.'),
 ('Hans Camenzind', '1934–2012<br>Switzerland and the United States', 'The 555 timer (1971)', 'Drew the pattern of the chip by hand and cut it out with a knife.')]
REFS = {
 'curie1880': ref('Curie, J. &amp; Curie, P.', 1880, 'Développement par compression de l’électricité polaire dans les cristaux hémièdres à faces inclinées', '<em>Bulletin de la Société minéralogique de France</em>, 3: 90–93.'),
 'cady1922': ref('Cady, W. G.', 1922, 'The piezo-electric resonator', '<em>Proceedings of the Institute of Radio Engineers</em>, 10: 83–114.'),
 'vanderpol1926': ref('van der Pol, B.', 1926, 'On “relaxation-oscillations”', '<em>Philosophical Magazine</em>, 2: 978–992.'),
 'bellescize1932': ref('de Bellescize, H.', 1932, 'La réception synchrone', '<em>L’Onde Électrique</em>, 11: 230–240.'),
 'marrison1948': ref('Marrison, W. A.', 1948, 'The evolution of the quartz crystal clock', '<em>Bell System Technical Journal</em>, 27: 510–588.'),
 'leeson1966': ref('Leeson, D. B.', 1966, 'A simple model of feedback oscillator noise spectrum', '<em>Proceedings of the IEEE</em>, 54: 329–330.')}
glossary = [
 G('Phase-locked loop', 'A circuit that makes a fast, unsteady oscillator follow a slow, precise one.', 'phase-locked loops'),
 G('Quartz oscillator', 'An oscillator led by a crystal of quartz that vibrates at a very constant frequency.', 'quartz oscillators'),
 G('Jitter', 'The small random deviations of a clock signal from the exact moment.')]
