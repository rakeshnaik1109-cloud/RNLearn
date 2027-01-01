title = 'Run a Reactor'
summary = 'Your hand is on the control rods. Bring the power up without the alarm going off, and learn why seven neutrons in a thousand make it possible to steer a chain reaction at all.'
stand = 'A chain reaction doubles in a fraction of a second. No hand and no motor is that fast. That reactors can be controlled is due to a few neutrons that come late.'
tags = ['nuclear physics', 'reactor', 'control', 'energy', 'engineering']
glance = (
 'how a nuclear power station is built, how control rods and temperature hold the power, what delayed neutrons are good for, why a reactor cannot be restarted at once, and what happens to the fuel.',
 'Part 5.',
 'four interactive figures: a reactor to run yourself, a comparison with and without latecomers, the poison xenon and a fuel rod over the years, plus six worked problems.')
sections = [
 ('A Kettle with Uranium', '''
Fermi’s first reactor in Chicago was a heap of graphite without any cooling. [[fermi1952]] A nuclear power station is, in principle, a <strong>kettle</strong>. Nuclear fission heats water, steam drives a turbine, the turbine a generator. From the turbine onwards everything is as in a coal-fired power station.

The heart is the <strong>core</strong>, about as large as a small room: some 50,000 thin tubes of a zirconium alloy, four metres long, filled with pellets of uranium dioxide. Between them flows water. It has two tasks: it <strong>cools</strong>, and it <strong>slows down</strong> the neutrons.

Between the fuel rods, <strong>control rods</strong> can be moved up and down. They contain boron, cadmium or similar substances that swallow neutrons. In: k falls. Out: k rises. In an emergency they drop in by their own weight, within a few seconds.

Most of the 400 or so reactors in the world are <strong>pressurised water reactors</strong>. Their water is at about 300 °C but does not boil, because it is under 150 times atmospheric pressure. It gives its heat to a second circuit, where the steam is made.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From half a watt to power stations.', 'The points are in order but not to scale.')),
 ('Your Turn', '''
The reactor in the figure runs at 1 per cent. Bring it to <strong>100 per cent</strong> and hold it there. At 120 per cent the emergency shutdown comes.

You will notice: it does not behave like a car. If you pull the rods out a little, the power first jumps a bit and then <strong>keeps rising</strong>, without your doing anything further. To hold it, you have to push the rods back in, nearly to where they were. The rods do not set the <strong>power</strong>, they set its <strong>growth</strong>.

But something helps you. As the power grows, the fuel becomes <strong>hotter</strong>, and hot uranium-238 swallows more neutrons. The water expands and brakes them less well. Both press k down. So a well-built reactor finds its balance <strong>by itself</strong>.

A tip: small steps, and wait. Impatience sets off the alarm.''', ('run', 'The control desk.', 'Move the rods, then let time pass. Goal: 100 per cent, and steady.')),
 ('The Latecomers', '''
A neutron lives for some <strong>25 millionths</strong> of a second in such a reactor, until it causes the next fission. If k were just one tenth of a per cent too large, the power would grow by a factor of e every 25 thousandths of a second. In one second that would be more than a hundred million billionfold.

It is saved by 0.65 per cent of the neutrons. They do not come from the fission itself but from <strong>fragments</strong> that decay only after seconds to a minute. [[keepin1957]] Without these <strong>delayed neutrons</strong> a chain that is only just growing cannot go on. It has to <strong>wait</strong> for them.

So as long as k stays less than 1.0065, the latecomers set the pace. Then the same tenth of a per cent gives a growth over a minute or more, and a person has time to think. The physicist’s first commandment is therefore: never reach the 1.0065.''', ('late', 'With and without latecomers.', 'How fast does the power grow?')),
 ('The Poison Xenon', '''
In 1944 the first large reactor at Hanford started, ran for some hours and went <strong>out</strong> by itself. A day later it started again, only to go out once more. John Wheeler found the culprit: <strong>xenon-135</strong>.

This isotope swallows neutrons like no other, and it comes from iodine-135, a frequent fragment. During operation neutrons destroy it about as fast as it is made. But if the reactor is <strong>switched off</strong>, the iodine goes on decaying, and nothing destroys the xenon any more. For ten hours it gets <strong>more</strong>, and the reactor may not be able to start. Only after one or two days has it decayed.

In the night of Chernobyl this played a fatal part. Xenon had pressed the power down almost to nothing. To make up for it, nearly all the control rods were pulled out.''', ('xenon', 'Xenon after a change of power.', 'Shut the reactor down and wait.')),
 ('What Happens to the Fuel', '''
A fuel rod stays in the reactor for three to five years. Meanwhile its uranium-235 falls from about 4.5 per cent to below 1. It is not replaced because it is “empty”, but because the <strong>fragments</strong> swallow more and more neutrons and the tube wears out.

At the same time something new arises. Uranium-238 catches neutrons and turns into <strong>plutonium-239</strong>, which can be split as well. Towards the end it supplies nearly half of the energy.

When the rod is taken out, 94 per cent of it is still uranium. It looks as it did at the beginning, but anyone standing next to it unprotected would receive a deadly dose within minutes. It spends its first years under ten metres of <strong>water</strong>.

There are also reactors that make more plutonium than they use up, <strong>breeders</strong>. With them the uranium would last a hundred times longer. So far they have been expensive and hard to control.''', ('fuel', 'A fuel rod grows old.', 'Let the years pass.')),
 ('What Could Still Go Wrong?', '''
We have a self-stabilising chain, rods that fall by themselves and much patience. Where is the problem?

It is that one can switch off the chain but not the <strong>decay heat</strong>. The fragments go on decaying and heating. Right after shutdown that is still six to seven per cent of the full power: 200 million watts in a large plant. This heat must be taken away, for days and months, even if the power fails.

In Fukushima the chain reaction had been stopped correctly within seconds. Three reactors melted all the same. What happened there, in Chernobyl and in Harrisburg, and what remains at the end, is told in <a href="when-reactors-fail.html">Part 7</a>.''', None)]
problems = [
 ('Efficiency', 'A reactor makes 3,900 MW of heat and 1,400 MW of electricity. What is the efficiency?', '36%. The rest goes into the river or up the cooling tower.'),
 ('Growth', 'The power grows by a factor of e every 80 s. How long does it take to double?', '80 × 0.693 = 55 s.'),
 ('From 1 to 100', 'How long does it take at this rate from 1% to 100%?', '80 × ln 100 = 370 s, about 6 minutes.'),
 ('Without latecomers', 'k = 1.001 and 25 µs per generation. By what factor does the power grow in 0.1 s?', '4,000 generations: 1.001⁴⁰⁰⁰ = 54.'),
 ('Iodine', 'Iodine-135 has a half-life of 6.6 h. How much is left after a day?', '0.5^(24/6.6) = 8%.'),
 ('Fuel', 'A plant uses 20 tonnes of fuel a year for 10 billion kWh. How much is that for 4,000 kWh?', '8 g.')]
openq = [('Are small reactors made in factories worthwhile?', 'Many firms are working on them. Whether series production makes up for the lost advantage of size has still to be shown.'), ('What can reactors with molten salt do?', 'They run without pressure and can be refuelled while running. Corrosion and licensing are open questions.'), ('Can thorium replace uranium?', 'It is more abundant but must first be turned into uranium-233. Experience with it is limited.')]
tryit = [('Balance a broom.', 'Balance a broom on your hand, then a pencil. Why is the broom easier? (Compare: latecomers.)'), ('The shower.', 'Set the temperature of a shower with a long pipe. What happens if you are impatient?'), ('Play again.', 'How quickly can you get the reactor in the figure to 100% without going over 110%?'), ('Look at a live grid.', 'Many grid operators show how much power comes from where at the moment. How steady is the nuclear share?')]
myths = [('“Critical” means danger.', 'It means that the chain runs evenly.'), ('The white clouds over cooling towers are radioactive.', 'They are water vapour from the cooling circuit.'), ('Control rods set the power directly.', 'They set how fast it grows or falls.'), ('A reactor can be switched off like a lamp.', 'The chain stops at once, the heat of decay does not.')]
keys = ['A nuclear power station boils water with fission.', 'Control rods change the growth of the power.', 'Rising temperature slows a well-built reactor down by itself.', 'Delayed neutrons, 0.65% of all, give time for steering.', 'After shutdown xenon and the heat of decay remain.']
quiz_intro = 'Ten quick questions from the control room.'
people = [
 ('Enrico Fermi', '1901–1954<br>Italy, United States', 'The first controlled reactor', 'Broke off the experiment for lunch shortly before the goal.'),
 ('John Wheeler', '1911–2008<br>United States', 'Found the xenon poisoning (1944)', 'Later made black holes popular.'),
 ('Leona Woods', '1919–1986<br>United States', 'Built detectors for the first reactor', 'Youngest member of the team in Chicago, and took part in solving the xenon riddle.'),
 ('Alvin Weinberg', '1915–2006<br>United States', 'Water reactors, molten salt', 'Lost the post as laboratory director after pressing for more safety.')]
REFS = {
 'fermi1952': ref('Fermi, E.', 1952, 'Experimental production of a divergent chain reaction', '<em>American Journal of Physics</em>, 20: 536–558.'),
 'keepin1957': ref('Keepin, G. R., Wimett, T. F. &amp; Zeigler, R. K.', 1957, 'Delayed neutrons from fissionable isotopes of uranium, plutonium and thorium', '<em>Physical Review</em>, 107: 1044–1049.')}
glossary = [
 G('Control rod', 'A rod of neutron-absorbing material with which the chain reaction in a reactor is controlled.', 'control rods'),
 G('Delayed neutron', 'A neutron that comes from the decay of a fission fragment, seconds after the fission.', 'delayed neutrons'),
 G('Xenon poisoning', 'The slowing of a reactor by xenon-135, which swallows neutrons.'),
 G('Decay heat', 'The heat that spent fuel goes on giving off after the chain reaction has stopped.')]
