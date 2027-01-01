title = 'Fifty Times a Second'
summary = 'Every kettle switched on makes power stations all over a continent a tiny bit slower. How millions of devices stay in step, why wires hum at 400,000 volts, and how a country goes dark within seconds.'
stand = 'On 28 April 2025 at 12.33 p.m. the lights went out in Spain and Portugal. Within a few seconds 15 gigawatts were missing. The largest machine in the world had got out of step.'
tags = ['energy', 'electricity grid', 'frequency', 'networks', 'technology']
glance = (
 'why electricity has to be used at the moment it is made, what the frequency gives away, why high voltage saves energy, how blackouts spread, and how prices steer power stations.',
 'Part 1. The article on alternating current helps.',
 'four interactive figures: keep the balance, a line over the mountains, a chain of failures and a power exchange, plus six worked problems.')
sections = [
 ('The War of the Currents', '''
In 1882 Thomas Edison lit a part of Manhattan with <strong>direct current</strong>. The snag: after one or two kilometres hardly anything was left of it. Edison would have needed a power station on every corner.

George Westinghouse and Nikola Tesla backed <strong>alternating current</strong>, which changes direction many times a second. Only with that do <strong>transformers</strong> work: two coils round a piece of iron, and the voltage jumps up or down as one likes. High for the journey, low for the home. In 1896 electricity flowed from the Niagara Falls to Buffalo, and the quarrel was over.

Today from Portugal to Turkey there is a <strong>single</strong> grid, and every generator in it turns in step: 50 times a second. In America it is 60. Between the two halves of <strong>Japan</strong> the border runs down the middle, because in the 1890s one city bought in Germany and the other in America.

How alternating current works can be found in <a href="ac-power-and-the-grid.html">AC Power and the Grid</a>.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From Manhattan to a continent.', 'The points are in order but not to scale.')),
 ('Walking a Tightrope', '''
The grid itself stores <strong>nothing</strong>. What you use now is being made now. If somebody switches on a kettle, where does the power come from in the first moment? From the <strong>momentum</strong> of the generators: turning steel weighing hundreds of tonnes. They get a tiny bit slower.

That can be measured everywhere, at any socket: the <strong>frequency</strong> falls below 50 hertz. So every power station knows without a single phone call that more is needed. Within seconds the first open their valves, and within minutes others take over.

Normally the frequency stays between 49.95 and 50.05. At 49 whole districts are cut off in order to save the rest. At 47.5 the power stations protect <strong>themselves</strong> and leave the grid.

Sun and wind have no turning steel attached to the grid in this way. So the grid becomes <strong>more nervous</strong>. Batteries can help: they react within a fraction of a second.''', ('balance', 'Keep the balance.', 'A power station fails. What saves the grid?')),
 ('Why 400,000 Volts?', '''
A wire warms up when current flows through it, and that heat is lost. It grows with the <strong>square</strong> of the current. But power is voltage <strong>times</strong> current. With ten times the voltage one needs a tenth of the current, and the loss falls to a <strong>hundredth</strong>.

So on long journeys one goes to 400,000 volts, and in China up to 1,100,000. If one sent a city’s power over 100 kilometres at 230 volts, nothing would arrive, and the wire would melt.

For very long distances and under the sea Edison’s direct current is coming back after all, this time at high voltage. It loses less and does not have to be in step. From Norway a cable of over 700 kilometres leads to England: if the wind blows in one place, the other saves the water in its lakes.''', ('line', 'A line over the mountains.', 'Voltage, distance and power.')),
 ('When One Falls', '''
On 14 August 2003 a power line in Ohio sagged in the heat and touched a <strong>tree</strong>. It switched off. Its current looked for other ways, and these were now overloaded. The next one fell, and the next. An alarm in the control room did not sound because of a software bug. Two hours later <strong>50 million</strong> people were in the dark.

To prevent this there is the <strong>N − 1 rule</strong>: every grid must be able to withstand the failure of its most important part. Small disturbances are frequent, large ones rare but not rare enough: their sizes follow a power law, as with earthquakes. [[dobson2007]]

And how does one start up again? Most power stations need electricity in order to start. So one begins with a few that can do it alone, mostly hydropower, and builds up <strong>island</strong> by island.''', ('cascade', 'A chain of failures.', 'Tap a line and watch.')),
 ('Who May Deliver?', '''
Every quarter of an hour electricity is traded on an <strong>exchange</strong>. Power stations say at what price they will deliver. The cheapest come first until demand is met. And all of them get the price of the <strong>last</strong> one needed.

Sun and wind have no fuel costs and always come first. If there is a lot of them, they push the expensive gas power stations out, and the price falls for everybody. Sometimes it is even <strong>negative</strong>: then people are paid to use electricity.

On a calm winter evening on the other hand a single gas power station sets the price for a whole continent. That is why electricity became so expensive in 2022, when gas did. Whoever can <strong>shift</strong> their use, charge the car at noon or at night, for example, helps the grid and saves money.''', ('merit', 'The electricity exchange.', 'Change wind, sun and the gas price.')),
 ('A Miracle Nobody Notices', '''
The engineers’ academy of the United States chose the electricity grid as the <strong>greatest</strong> engineering achievement of the 20th century, ahead of cars, aeroplanes and computers. It works so well that we notice it only when it doesn’t.

But only about a <strong>fifth</strong> of the energy we use is electricity. Half is <strong>heat</strong>. And with that we are still at the stage of early humans: we burn something. It could be done with a quarter of the energy. On to <a href="keeping-warm-wisely.html">Part 8</a>.''', None)]
problems = [
 ('Loss', 'A line carries a certain power at 110 kV with 12% loss. What about 380 kV?', '12/(3.45²) = 1%.'),
 ('Current', '1,000 MW at 400 kV (direct current for simplicity). How much current flows?', '2,500 A.'),
 ('Momentum', 'The turning masses contain 6 seconds of full load. 2% of the power is missing. How fast does the frequency fall at first?', '50 × 0.02/(2 × 6) = 0.08 Hz per second.'),
 ('Kettles', 'At half-time a million people switch on kettles of 2 kW. How many large power stations is that?', 'Two of 1,000 MW.'),
 ('Price', 'Gas costs 30 a MWh, the power station manages 50%, plus 25 for CO₂. What price does it ask?', '60 + 25 = 85.'),
 ('Clock', 'For a month the frequency is 49.996 Hz on average. By how much are old mains clocks slow?', '0.00008 × 2.6 million s = 207 s. In 2018 that really happened in Europe: six minutes.')]
openq = [('Can a grid run without turning masses?', 'Inverters can imitate them. Islands already run that way for hours with nothing but sun and batteries. Whole continents have yet to follow.'), ('Who pays for the cables?', 'Grids are now often the bottleneck: wind farms stand still because lines are missing. Planning takes ten years, building two.'), ('How secure is the grid against attacks?', 'In 2015 hackers switched off 230,000 people in Ukraine. Since then a great deal has been invested, on both sides.')]
tryit = [('Look at the pulse.', 'Search for “grid frequency live”. Watch for five minutes. When does it jump? (Often on the hour.)'), ('Listen.', 'A transformer hums at 100 hertz. Why not at 50?'), ('Price of the day.', 'Look up today’s electricity price per hour for your country. When was it lowest?'), ('Without.', 'Write down what you could still do after one hour without electricity, after a day, and after a week.')]
myths = [('The electrons come from the power station.', 'With alternating current they only tremble on the spot, by less than the width of a hair.'), ('“Green” electricity arrives at the socket separately.', 'Everything flows into one lake. The contract decides who may fill it.'), ('With sun and wind the grid collapses.', 'South Australia and Denmark run with more than 60 per cent of it. But one needs batteries, lines and rules for it.'), ('High voltage is more dangerous for the climate.', 'On the contrary: it reduces losses.')]
keys = ['The grid stores nothing: generation and use must match every second.', 'The frequency tells every power station what is needed.', 'Ten times the voltage reduces losses to a hundredth.', 'If a line fails, others take over its load and may fail as well.', 'The last power station needed sets the price for all.']
quiz_intro = 'Ten quick questions on the grid.'
people = [
 ('Nikola Tesla', '1856–1943<br>Serbia, United States', 'The motor for alternating current (1887)', 'Is said to have torn up a contract worth millions to save Westinghouse.'),
 ('Charles Steinmetz', '1865–1923<br>Germany, United States', 'The mathematics of alternating current', 'Simplified everything with complex numbers. Was almost turned back on arrival in New York.'),
 ('Michail Dolivo-Dobrowolsky', '1862–1919<br>Russia, Germany', 'Three-phase current and the line from Lauffen to Frankfurt (1891)', 'Delivered 75 per cent over 175 kilometres. It lit 1,000 lamps and drove an artificial waterfall.'),
 ('Edith Clarke', '1883–1959<br>United States', 'Calculating long power lines', 'Was the first woman professor of electrical engineering in the United States. Patented a calculating device.')]
REFS = {
 'dobson2007': ref('Dobson, I. et al.', 2007, 'Complex systems analysis of series of blackouts: cascading failure, critical points, and self-organization', '<em>Chaos</em>, 17: 026103.')}
glossary = [
 G('Transformer (electricity)', 'Two coils round an iron core that raise or lower an alternating voltage.'),
 G('Blackout', 'The failure of the electricity supply over a large area.', 'blackouts'),
 G('Merit order', 'The order in which power stations are used: the cheapest first.'),
 G('High-voltage direct current', 'A way of transmitting electricity over very long distances or under the sea with low losses.')]
