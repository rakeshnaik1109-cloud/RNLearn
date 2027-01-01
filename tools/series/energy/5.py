title = 'Falling Water and Hot Rock'
summary = 'The oldest and still the largest source of renewable electricity, the tides driven by the Moon, and the heat under our feet. What is always there, what it costs, and why it does not exist everywhere.'
stand = 'In Iceland warm water from the ground heats the swimming pools, the greenhouses and even the pavements. In Norway almost all electricity comes from rain. Others can only envy them.'
tags = ['energy', 'hydropower', 'tides', 'geothermal energy', 'environment']
glance = (
 'why height is as good as water, what a dam means for a river, how tides come and can be harvested, where the Earth’s heat comes from and how deep one has to drill.',
 'Part 1.',
 'four interactive figures: a dam to build, a reservoir to manage, a bay with a tide and a borehole, plus six worked problems.')
sections = [
 ('Rain Is Lifted Sunlight', '''
Each second the sun evaporates 16 million tonnes of water. It rises, rains down somewhere high up, and runs back. Whoever puts a wheel in its way harvests sunlight for a second time.

The Romans did it on a grand scale. At Barbegal in the south of France <strong>sixteen</strong> wheels turned one below the other on a slope and ground flour for a whole town. In 1086 the Domesday Book counted over 5,600 mills in England.

In 1882 the first hydroelectric power station lit a paper mill in Wisconsin. Today water supplies about <strong>one seventh</strong> of all electricity, more than wind or sun alone in most years so far, and in Norway almost everything. Modern turbines turn over <strong>90 per cent</strong> of the energy of falling water into electricity. No heat engine will ever do that, because here nothing has to be made from heat.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From the mill wheel to the borehole.', 'The points are in order but not to scale.')),
 ('Height Times Water', '''
The formula could hardly be simpler: power is <strong>height times flow</strong> times ten. One cubic metre per second falling one metre gives about 10 kilowatts, minus a tenth of losses.

So there are two kinds of power station. In the mountains <strong>little</strong> water falls <strong>deep</strong>: it shoots out of a nozzle at 500 kilometres an hour against the cups of a wheel that Lester Pelton invented in the gold mines of California. On a large river <strong>much</strong> water falls a <strong>few</strong> metres, and there one uses a kind of ship’s propeller.

The largest power station of all is the Three Gorges Dam in China: 22,500 megawatts, as much as twenty nuclear reactors. For it <strong>1.3 million</strong> people had to move.''', ('dam', 'Build a power station.', 'Height, flow and type.')),
 ('A Lake Is a Battery', '''
The best thing about a dam is the <strong>tap</strong>. Sun and wind come when they want. A reservoir can wait. If the wind drops, one opens the valve, and within a <strong>minute</strong> or two the power is there.

One can even go <strong>backwards</strong>: if there is too much electricity, one pumps water up into an upper lake and lets it down later. Of ten kilowatt-hours eight come back. Such <strong>pumped storage</strong> still holds over 90 per cent of all the electricity stored in the grids of the world.

But a river is not a battery. Dams hold back <strong>fish</strong> on their way to spawn, and the gravel and mud that deltas need to survive. In the tropics rotting forests under water give off methane. And if a dam breaks, the result is terrible: in 1975 the Banqiao Dam in China cost probably more than a hundred thousand lives.''', ('lake', 'Run a reservoir.', 'Fill the gaps that wind and sun leave.')),
 ('The Moon’s Power Station', '''
Twice a day the sea rises and falls. This is the <strong>only</strong> source that does not come from the sun but from the <strong>rotation</strong> of the Earth: Moon and Earth brake each other. Our days are getting longer by two thousandths of a second per century because of it.

At the Rance in Brittany a dam has closed off a bay since 1966. [[charlier2007]] When the tide is high, one shuts the gates, waits until it is low outside, and lets the water out through turbines. One can calculate the yield a <strong>hundred years</strong> in advance.

Since power grows with the <strong>square</strong> of the tidal range, it is worthwhile only where the tide is exceptionally high: in Brittany, the Severn estuary, the Bay of Fundy in Canada. There 16 metres have been measured. The open sea has barely half a metre.''', ('tide', 'Close the bay.', 'When do you open the gates?')),
 ('The Furnace Below', '''
The deeper one digs, the warmer it gets: about <strong>30 degrees per kilometre</strong>. About half of this heat is left from the birth of the Earth, the other half is made by decaying uranium, thorium and potassium. One could say: it is <strong>nuclear energy</strong> from below.

Where volcanoes are near, as in Iceland, Kenya or New Zealand, it gets hot at only a few hundred metres. In 1904 Prince Piero Ginori Conti lit <strong>five light bulbs</strong> in Larderello in Tuscany with steam from the ground. Today the area supplies a million homes.

Everywhere else one has to drill several kilometres, and the rock has to let water through. If not, one can crack it, which sometimes causes small <strong>earthquakes</strong>. In Basel a project was stopped in 2006 because of that. New drilling technology from the oil industry has made it cheaper in recent years. [[tester2006]]''', ('bore', 'Drill for heat.', 'How deep, and where?')),
 ('What Is Missing', '''
Water, tides and hot rock have one great advantage: they are <strong>reliable</strong>. But good places are rare, and the best ones have long been built on. They will not save the world on their own. But they fit wonderfully with sun and wind, which are there in plenty but moody.

For everybody who has no mountain lake another way of waiting is needed: a <strong>box</strong> that takes in electricity at noon and gives it out again in the evening. It began with a frog. On to <a href="a-box-full-of-electricity.html">Part 6</a>.''', None)]
problems = [
 ('Power', '200 m³/s fall 50 m. 90% efficiency. What is the power?', '1,000 × 9.81 × 200 × 50 × 0.9 = 88 MW.'),
 ('Nozzle', 'Water falls 800 m. At what speed does it leave the nozzle?', '√(2 × 9.81 × 800) = 125 m/s = 450 km/h.'),
 ('Lake', 'How much energy does a cubic metre of water 300 m up contain?', '1,000 × 9.81 × 300 = 2.9 MJ = 0.8 kWh.'),
 ('Tide', 'Tidal range 8 m instead of 4. How much more energy?', 'Four times: twice the water, and on average twice the height.'),
 ('Depth', 'Ground 10 °C, 30 degrees per kilometre. At what depth is it 160 °C?', '5 km.'),
 ('Heat', 'The Earth gives off 0.09 W per square metre. How does that compare with 200 W of sunlight?', 'About 2,000 times less. One therefore uses the stored heat, not the flow.')]
openq = [('Can one remove dams?', 'In 2024 four were taken down on the Klamath River in the United States. Salmon came back within weeks.'), ('Can one drill without a drill bit?', 'Companies are testing whether rock can be melted with microwaves, in order to reach 10 kilometres anywhere.'), ('What will the glaciers leave behind?', 'In the Alps and the Himalayas they feed the reservoirs in summer. When they are gone, the timetable of the rivers changes.')]
tryit = [('Bottle with holes.', 'Pierce three holes one above the other in a bottle and fill it with water. Which jet goes furthest?'), ('Waterwheel.', 'Build a wheel from cork and yoghurt pots and hold it under the tap. Does half the height matter or half the water?'), ('Tide table.', 'Search for the tide table of a place on the coast. By how much does high tide shift each day, and why?'), ('Cellar.', 'Measure the temperature of a deep cellar in summer and in winter.')]
myths = [('Hydropower is always clean.', 'It alters rivers fundamentally, and tropical reservoirs give off methane.'), ('The tides use up the Moon.', 'It moves 4 centimetres further away each year, with or without power stations.'), ('Geothermal heat is inexhaustible at every place.', 'A borehole cools its surroundings. After some decades it needs a rest or a neighbour.'), ('Niagara never stops.', 'At night up to three quarters of its water is diverted through turbines.')]
keys = ['Hydropower is height times flow, with more than 90 per cent efficiency.', 'Reservoirs can wait, and pumped storage can even go backwards.', 'Dams cost rivers, and sometimes people, dearly.', 'Tides can be calculated in advance but are worthwhile only in few places.', 'The Earth gets about 30 degrees warmer per kilometre.']
quiz_intro = 'Ten quick questions on water and the Earth’s heat.'
people = [
 ('Lester Pelton', '1829–1908<br>United States', 'The wheel with split cups (1880)', 'Is said to have got the idea when a jet of water hit a cow’s nose and ran off to both sides.'),
 ('Viktor Kaplan', '1876–1934<br>Austria', 'The turbine with adjustable blades (1913)', 'Hardly anybody believed in it at first. It now stands in almost every large river.'),
 ('Piero Ginori Conti', '1865–1939<br>Italy', 'The first electricity from the Earth’s heat (1904)', 'Needed the heat for making boric acid.'),
 ('Wangari Maathai', '1940–2011<br>Kenya', 'Planting trees to protect soil and springs', 'Nobel Peace Prize 2004. Without forest the reservoirs fill up with mud.')]
REFS = {
 'charlier2007': ref('Charlier, R. H.', 2007, 'Forty candles for the Rance River TPP: tides provide renewable and sustainable power generation', '<em>Renewable and Sustainable Energy Reviews</em>, 11: 2032–2057.'),
 'tester2006': ref('Tester, J. W. et al.', 2006, 'The Future of Geothermal Energy', 'Massachusetts Institute of Technology.')}
glossary = [
 G('Hydropower', 'Electricity from falling or flowing water.'),
 G('Pumped storage', 'Storing electricity by pumping water uphill and letting it down again later.'),
 G('Tidal range', 'The difference in height between high and low tide.'),
 G('Geothermal energy', 'Heat from inside the Earth used for heating or for electricity.')]
