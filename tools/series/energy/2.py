title = 'The Power of Fire'
summary = 'Coal, oil and gas are sunlight hundreds of millions of years old. How one makes motion out of fire, why half of it always escapes up the chimney, and what stays behind in the air.'
stand = 'In the 1820s the young engineer Sadi Carnot wondered why English steam engines were better than French ones. The answer was a law of nature that no engineer will ever get round.'
tags = ['energy', 'fossil fuels', 'steam engine', 'climate', 'thermodynamics']
glance = (
 'how a power station works, why no heat engine can be perfect, how one catches the waste heat after all, what coal costs in lives, and how much carbon dioxide we may still emit.',
 'Part 1.',
 'four interactive figures: a steam engine with a limit, two engines in a row, sources compared and a budget that is running out, plus six worked problems.')
sections = [
 ('Buried Sunshine', '''
350 million years ago there were swamps in which tree-high ferns grew. When they fell, they sank into mud without oxygen and did not rot. Under the pressure of new layers they became <strong>coal</strong>. Tiny algae in the sea became <strong>oil</strong> and <strong>gas</strong>.

All of it is stored sunlight. Plants had split carbon dioxide with it, and we put it together again by burning it. What took nature a <strong>million</strong> years to store, we burn in about a year.

What makes fossil fuels so attractive? They are <strong>dense</strong>: a litre of petrol contains 9 kilowatt-hours, 90 hours of cycling. They can be stored, carried and lit whenever one likes. In 1800 almost all energy came from wood. Today about <strong>80 per cent</strong> comes from coal, oil and gas.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From pumping mines to taking stock.', 'The points are in order but not to scale.')),
 ('Carnot’s Limit', '''
In a power station fire boils water. The steam pushes through a <strong>turbine</strong>, and that turns a generator. Nuclear power stations work the same way too, just with a different fire.

The steam must be made into water again afterwards, and for this it gives off heat to a river or a cooling tower. Can one not do without that? In 1824 Sadi Carnot showed: <strong>no</strong>. [[carnot1824]] Work can only be obtained when heat flows from <strong>hot to cold</strong>, as with a mill when water flows from top to bottom. And the best possible share depends only on the two temperatures.

With steam of 600 degrees and a river of 20 degrees at most 66 per cent is possible. Real power stations manage 40 to 47. Newcomen’s engine of 1712 managed <strong>one half of one per cent</strong>. More about this in <a href="carnot-and-the-limits-of-efficiency.html">Carnot and the Limits of Efficiency</a>.''', ('carnot', 'How good can an engine be?', 'Set the temperatures.')),
 ('Burn Once, Use Twice', '''
If the limit depends on the temperatures, one must go <strong>hotter</strong>. In a gas turbine, as in an aircraft, the flame is at 1,500 degrees. The blades would melt if they were not made of single crystals and cooled through fine holes.

The exhaust gas is still at 600 degrees: quite enough to boil water for a <strong>second</strong> turbine. Such combined power stations reach over <strong>60 per cent</strong>, the best heat engines ever built.

And what is left then? Lukewarm water. It cannot drive anything any more, but it can <strong>heat</strong> houses. In Copenhagen almost every home hangs on such pipes. So nearly 90 per cent of the fuel is used. The catch: one has to be near the town and needs the heat only in winter.''', ('cascade', 'Two engines in a row.', 'Use the waste heat step by step.')),
 ('The Hidden Bill', '''
Burning also makes things nobody orders. Fine <strong>dust</strong> gets through the lungs into the blood. Air pollution from fossil fuels is estimated to cost several million lives every year, mostly unnoticed, as heart attacks and strokes.

If one counts deaths per amount of electricity, accidents and air together, there are enormous differences. [[markandya2007]] Coal is at about 25 deaths per terawatt-hour, gas at 3. Wind, sun and nuclear are all <strong>below</strong> 0.1, hydropower at about 1, mainly because of one single burst dam in China in 1975.

A terawatt-hour is what about 150,000 Europeans use in a year. So with coal about 25 of them die prematurely, every year. With wind, sun or nuclear power it is one person every few decades.''', ('deaths', 'What does electricity cost apart from money?', 'Compare the sources.')),
 ('The Bathtub Is Filling Up', '''
Fire gives off <strong>carbon dioxide</strong>. In 1896 Svante Arrhenius calculated by hand that twice as much in the air would warm the Earth by several degrees. In 1958 Charles Keeling began to measure it: 315 parts in a million. Today there are about <strong>425</strong>.

Think of a bathtub with a small drain. About half of what we let in stays in, for <strong>centuries</strong>. So it is not enough to turn down the tap a little: the level goes on rising, only more slowly. The warming depends on the <strong>total sum</strong> of all emissions, and it stops only when the tap is turned off.

That makes a simple calculation possible. For a given temperature there is a <strong>budget</strong>. About 2,600 billion tonnes have been emitted since 1850. For 1.5 degrees hardly anything is left: a few years at today’s rate. For 2 degrees some 25 years. [[ipcc2021]]''', ('budget', 'How long does the budget last?', 'When do you start, and how fast?')),
 ('Something Older Than Fire', '''
Fossil fuels have freed billions of people from drudgery. It would be cheap to scorn them. But the bill is on the table, and the swamps do not grow back.

The good news is that every day <strong>ten thousand times</strong> as much energy as humanity uses falls on the Earth. It comes free of charge, without smoke, from a fusion reactor at a safe distance of 150 million kilometres. One only has to catch it. On to <a href="sunlight-in-the-socket.html">Part 3</a>.''', None)]
problems = [
 ('Carnot', 'Steam 600 °C (873 K), river 20 °C (293 K). What is the limit?', '1 − 293/873 = 66%.'),
 ('Two stages', 'A gas turbine turns 40% into electricity, and a steam turbine 35% of the rest. What is the total?', '40 + 0.35 × 60 = 61%.'),
 ('Coal', 'A kilo of hard coal contains 8 kWh. How much coal does a household with 3,000 kWh of electricity need at 40% efficiency?', '3,000/3.2 = 940 kg.'),
 ('Carbon dioxide', 'One kilo of carbon becomes 3.67 kilos of CO₂ (44/12). How much does a litre of petrol with 0.65 kg of carbon give?', '2.4 kg.'),
 ('Budget', '1,000 billion tonnes are left and 40 billion are emitted per year. How long does it last if emissions fall to zero in a straight line?', 'Twice 25: 50 years.'),
 ('Power station', 'A coal power station with 1,000 MW at 40%. How much waste heat does it produce?', '1,500 MW.')]
openq = [('Can one catch the CO₂ again?', 'At chimneys yes, at the cost of a good tenth or more of the energy. From ordinary air it works too but is still very expensive.'), ('How sensitive is the climate?', 'Twice as much CO₂ warms the Earth by 2.5 to 4 degrees. Above all clouds make it uncertain.'), ('What happens to the workers?', 'Whole regions live on coal. How to manage the change fairly is a question of politics, and it decides whether it succeeds.')]
tryit = [('Warm flat iron.', 'Touch the back of a fridge or a laptop after an hour. That is waste heat.'), ('Steam engine in the kitchen.', 'Watch a lid dance on the pot. What lifts it, and when does it fall back?'), ('Your source mix.', 'Look on your electricity bill: how much coal, gas, wind is in it?'), ('Follow Keeling.', 'Search for “Mauna Loa CO2 today”. How much was it in the year you were born?')]
myths = [('Cooling towers give off smoke.', 'It is water vapour. The harmful things come out of the thin chimney, often invisibly.'), ('Oil comes from dinosaurs.', 'It comes mainly from tiny sea creatures.'), ('With better technology power stations reach 100 per cent.', 'Carnot’s limit is a law of nature.'), ('Volcanoes emit more CO₂ than we do.', 'They emit about one hundredth of it.')]
keys = ['Coal, oil and gas are stored sunlight, burnt a million times faster than it formed.', 'Heat engines need hot and cold, and the temperatures set a limit.', 'Two machines in a row exceed 60 per cent.', 'Coal is by far the deadliest source of electricity.', 'The warming depends on the sum of all emissions. It ends when they end.']
quiz_intro = 'Ten quick questions on fire.'
people = [
 ('Thomas Newcomen', '1664–1729<br>England', 'The first useful steam engine (1712)', 'Was an ironmonger and lay preacher.'),
 ('Sadi Carnot', '1796–1832<br>France', 'The limit of all heat engines (1824)', 'Died of cholera at 36. The book had hardly been noticed.'),
 ('Charles Parsons', '1854–1931<br>Ireland, England', 'The modern steam turbine (1884)', 'Showed it off by racing round the Royal Navy uninvited with a small boat.'),
 ('Charles Keeling', '1928–2005<br>United States', 'The curve of CO₂ in the air (from 1958)', 'Measured on a volcano in Hawaii and had to fight for the money again and again.')]
REFS = {
 'carnot1824': ref('Carnot, S.', 1824, 'Réflexions sur la puissance motrice du feu', 'Bachelier, Paris.'),
 'markandya2007': ref('Markandya, A. &amp; Wilkinson, P.', 2007, 'Electricity generation and health', '<em>The Lancet</em>, 370: 979–990.'),
 'ipcc2021': ref('IPCC', 2021, 'Climate Change 2021: The Physical Science Basis', 'Cambridge University Press.')}
glossary = [
 G('Fossil fuels', 'Coal, oil and gas, formed from living things over millions of years.'),
 G('Combined-cycle power station', 'A power station in which the waste heat of a gas turbine drives a steam turbine.', 'combined-cycle power stations'),
 G('Carbon budget', 'The amount of carbon dioxide that may still be emitted if a given warming is not to be exceeded.')]
