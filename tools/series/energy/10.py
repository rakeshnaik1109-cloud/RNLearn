title = 'A Week with the Lights On'
summary = 'You get a country, a January without wind and a big switch. Can one do it without coal? How long do changes take, what do they cost, and why is nobody waiting for a miracle machine any more?'
stand = 'In 1900 a photo of New York’s Fifth Avenue on Easter Sunday shows horse-drawn carriages and a single car. In 1913 the same photo shows cars and a single horse. Nobody had expected it to go so fast.'
tags = ['energy', 'energy transition', 'electricity grid', 'climate', 'future']
glance = (
 'how to get a country through a calm winter week, why a mixture beats each single source, how quickly energy systems have changed in the past, and what a complete switch would mean.',
 'The previous nine parts.',
 'four interactive figures: a country for a week, a year of sun and wind, the speed of change and the great swap, plus six worked problems.')
sections = [
 ('What We Have Collected', '''
In Part 1 we counted cyclists. Since then we have looked at fire and its bill, sun and wind, water and hot rock, batteries, wires, houses and wheels. The individual parts work. The question is whether they work <strong>together</strong>.

The sceptics say: what if the sun doesn’t shine and the wind doesn’t blow? That is a <strong>good question</strong>. In German there is even a word for it: <em>Dunkelflaute</em>, the dark doldrums. It occurs every winter, lasts from some days to two weeks, and often covers half of Europe.

The believers say: then we just build more. That is not enough as an answer. Ten times nothing is nothing.

So let us calculate. Engineers do that with decades of weather data, hour by hour. Here you can do it for a week.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From coal to whatever comes next.', 'The points are in order but not to scale.')),
 ('You Have the Switch', '''
Your country needs about 70 gigawatts on average, a bit like Germany in some years from now. You may build: <strong>sun</strong>, <strong>wind</strong>, <strong>nuclear</strong> power, <strong>batteries</strong>, and <strong>reserve</strong> power stations that burn gas or, later, hydrogen.

The rules are simple. In every hour enough must be there, otherwise the lights go out. Each thing costs money, whether it runs or not. And the gas power stations emit CO₂ as soon as they run.

Try a sunny week in June first. Then the January. You will notice: the last ten per cent are the <strong>hardest</strong>. Almost everything can be done cheaply with sun, wind and batteries. But for the dark doldrums you need something that waits <strong>patiently</strong> and costs little while waiting.''', ('country', 'Keep the lights on.', 'Choose a week and build.')),
 ('Two Who Complement Each Other', '''
In Europe the sun delivers four to eight times as much in summer as in winter. With wind it is the other way round. Together they are much <strong>more even</strong> than each on its own.

If one takes only sun, one must carry huge amounts from summer into winter. If one takes only wind, one has trouble in August. With the right mixture, about <strong>two thirds wind</strong> to one third sun for Central Europe, the seasonal store needed is smallest. [[heide2010]] In sunny countries it is different: there sun and batteries are enough for almost everything, as day and night are the only problem.

There are further tricks. <strong>Lines</strong> to other countries: somewhere the wind is nearly always blowing. <strong>Building more</strong> than needed on average: throwing some away in summer is often cheaper than storing it. And devices that <strong>wait</strong>: cars, heat pumps and hot-water tanks don’t mind when they are charged.''', ('year', 'A year of sun and wind.', 'Find the mixture with the smallest store.')),
 ('How Fast Can It Go?', '''
Coal took about a hundred years to overtake wood, and oil took another sixty to overtake coal. The energy researcher Vaclav Smil concludes from this that such changes simply take <strong>generations</strong>. [[smil2010]]

Others object: then it was about inventing something new, whereas this time we know what we need. France built up its nuclear power stations in <strong>fifteen years</strong>, from 8 to 75 per cent of the electricity. Great Britain went from 40 per cent coal to <strong>zero</strong> between 2012 and 2024. China installed more solar power in 2023 than the United States ever had.

New things often spread in an <strong>S-curve</strong>: for a long time hardly anything happens, then everything at once, and finally it fills up. In the steep part people are always surprised, experts included.''', ('pace', 'The S-curve of change.', 'Compare with history.')),
 ('The Great Swap', '''
What would a world look like that has made the change? It would need <strong>less</strong> energy, not more, although life stays the same or gets better. Because the great waste disappears: no more chimneys with two thirds waste heat, no engines that only get hot, no boilers.

But it would need <strong>more electricity</strong>, about two to three times as much. And about 10 to 15 per cent remains that is hard: steel, cement, fertiliser, long flights. There one needs hydrogen, or one has to catch CO₂ at the chimney.

What does it cost? A few per cent of the world’s income for some decades, a great deal of it instead of things that would have to be bought anyway. The bill for <strong>not</strong> doing it is estimated to be higher. And several million people a year would no longer die of bad air.''', ('swap', 'Swap engines, boilers and power stations.', 'What happens to the total?')),
 ('Nobody Is Waiting for a Miracle', '''
At the end the sober summary: no single source will do it, and no invention is missing that one would have to wait for. What is missing is lines, craftspeople, factories, money in poor countries, and agreement. These are not small things. But they are not laws of <strong>nature</strong> either.

David MacKay ended his book with a request that fits here too: say no to one thing if you like, but then say <strong>yes</strong> to another, with numbers. Plans have to add up.

If you want to follow up: <a href="heat-engines.html">Heat Engines</a> and entropy, the <a href="../series/nuclear-physics-series.html">Nuclear Physics</a> series with reactor and fusion, the <a href="../series/electricity-and-magnetism-series.html">Electricity and Magnetism</a> series and the <a href="../series/the-living-planet.html">Living Planet</a>.''', None)]
problems = [
 ('Doldrums', '70 GW for 10 days, and only 20 GW come from elsewhere. How much energy is missing?', '50 × 240 = 12,000 GWh.'),
 ('Batteries for it', 'At 100 dollars per kWh that would be …?', '1.2 trillion dollars, for one fortnight a year. Nobody does that.'),
 ('Gas caverns', 'A large cavern holds 250 GWh of hydrogen, and power stations turn 50% into electricity. How many are needed?', '12,000/125 = 96.'),
 ('S-curve', 'A share grows from 1 to 2% in two years and goes on doubling. When is it 64%?', 'After 12 years at the earliest. In reality it slows down from about half.'),
 ('Swap', '100 units of petrol are replaced by battery cars that need 30. Gas heating of 100 by heat pumps with 30. What is saved?', '140 of 200.'),
 ('Two independent places', 'In each of two regions there is no wind 10% of the time, independently. How often in both?', '1%. Neighbours are not independent, though: then it is more.')]
openq = [('What is the cheapest last ten per cent?', 'Hydrogen, nuclear power, geothermal energy, gas with captured CO₂, or long cables: studies come to different results, depending on the assumed costs.'), ('Who pays in poor countries?', 'There one borrows money at three times the interest rate. That makes sun and wind, where one pays everything in advance, needlessly expensive.'), ('Will fusion come?', 'It makes progress. But nobody sensible plans with it before the middle of the century.')]
tryit = [('Your country’s week.', 'Look up the electricity mix of your country hour by hour. When was it greenest last week?'), ('Your own plan.', 'What would be the three biggest steps in your home? Arrange them by kilowatt-hours, not by feeling.'), ('Easter photo.', 'Look for a photo of your street fifty years ago. What has vanished, and what would have surprised the people then?'), ('Yes and no.', 'Talk to somebody who is against wind turbines or against nuclear power. Ask not for reasons but for their sum.')]
myths = [('If the wind doesn’t blow, the whole system collapses.', 'Not if there are reserves. They already exist, and they would run much more rarely.'), ('The change always takes a hundred years.', 'France, Britain and Norway have shown that single steps take ten to fifteen.'), ('What one country does is of no importance.', 'What one country buys makes things cheaper for everybody, as with solar cells.'), ('We need a great invention first.', 'For about 80 per cent of emissions the technology is on sale.')]
keys = ['In every hour generation and demand must match, in January too.', 'Sun and wind complement each other across the seasons.', 'The last ten per cent need something patient and cheap in waiting.', 'Changes follow S-curves: slow at first, then surprisingly fast.', 'A world with electricity needs less energy altogether.']
quiz_intro = 'Ten quick questions on the whole series.'
people = [
 ('Vaclav Smil', 'Czech Republic, Canada', 'The history of energy transitions', 'Has written more than forty books and no longer wants to make any forecasts.'),
 ('Hermann Scheer', '1944–2010<br>Germany', 'The law behind the solar boom (2000)', 'Pushed it through against much resistance.'),
 ('Fatih Birol', 'Türkiye', 'Head of the International Energy Agency', 'Calls solar power the new king of the electricity markets.'),
 ('William Kamkwamba', 'Malawi', 'A windmill made of scrap (2001)', 'Built it at 14 from a library book and lit up the family’s house.')]
REFS = {
 'heide2010': ref('Heide, D. et al.', 2010, 'Seasonal optimal mix of wind and solar power in a future, highly renewable Europe', '<em>Renewable Energy</em>, 35: 2483–2489.'),
 'smil2010': ref('Smil, V.', 2010, 'Energy Transitions: History, Requirements, Prospects', 'Praeger.')}
glossary = [
 G('Dunkelflaute', 'A spell of some days to two weeks in winter with hardly any sun and wind.'),
 G('Energy transition', 'The replacement of the main sources of energy of a society by others.', 'energy transitions'),
 G('S-curve (technology)', 'The typical course of a change: slow at first, then steep, and finally saturated.')]
