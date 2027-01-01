title = 'Harvesting the Wind'
summary = 'Why does a turbine have only three thin blades and let most of the wind pass? Why must it be so tall? And why does twice the wind bring eight times the power?'
stand = 'On the windy southern tip of Denmark the electrician Johannes Juul put up a tower with three blades in 1957. It ran for some ten years almost without repair. Practically every wind turbine of today is its grandchild.'
tags = ['energy', 'wind power', 'aerodynamics', 'physics', 'technology']
glance = (
 'why power grows with the cube of wind speed, why nobody can take all of the wind’s energy, how a blade flies round in a circle, and why turbines steal wind from each other.',
 'Part 1.',
 'four interactive figures: a year of wind, a disc that brakes, a blade to twist and a wind farm to plan, plus six worked problems.')
sections = [
 ('From Mills to Towers', '''
A thousand years ago mills on vertical axes turned in the storms of Sistan, on the border of Iran and Afghanistan. Europe built its own kind. In 1887 James Blyth in Scotland used a windmill to charge batteries and lit a holiday cottage. The neighbours refused the surplus: it was <strong>the work of the devil</strong>.

In Denmark Poul la Cour taught young farmers from 1900 on how to make electricity from wind. La Cour’s student Johannes Juul built the machine in Gedser in 1957 that all modern ones are modelled on: <strong>three blades</strong>, facing the wind, that stall by themselves in a storm.

When oil became expensive in 1973, people remembered it. Teachers and pupils of the Tvind school in Denmark built the largest turbine in the world with their own hands. It is still running today.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From grinding corn to the open sea.', 'The points are in order but not to scale.')),
 ('Times Two Times Two Times Two', '''
Air weighs more than one thinks: 1.2 kilos per cubic metre. If it blows at twice the speed, each kilo has <strong>four times</strong> the energy, and <strong>twice</strong> as many kilos arrive per second. Together that makes <strong>eight times</strong> the power.

This cube decides everything. A place with 8 metres per second instead of 6 delivers more than twice as much. That is why turbines stand on coasts, ridges and in the sea. And that is why they get <strong>taller and taller</strong>: at 150 metres the wind blows more strongly and evenly than at 50, since down below trees and houses brake it.

In a storm it would be too much of a good thing. From about 12 metres per second on the turbine turns its blades partly out of the wind and keeps its power constant. At 25 it stops.''', ('year', 'A year of wind.', 'Choose place, height and turbine.')),
 ('The Wind Must Be Allowed to Leave', '''
Why don’t the blades take <strong>all</strong> the energy? Because then the air would stand still behind them, and no new air could come. It would have to go round the outside.

If on the other hand the turbine brakes too little, it takes hardly anything. Somewhere in between lies the best. In 1919 Albert Betz worked it out in Göttingen: the air should leave at a <strong>third</strong> of its speed. Then the turbine gets <strong>16/27</strong>, a good 59 per cent. [[betz1920]] More is not possible, whatever it looks like.

Good turbines manage 45 to 50 per cent. That is remarkable: they get more than three quarters of what nature allows.''', ('betz', 'How hard should one brake?', 'Find the best setting.')),
 ('A Blade Is a Wing', '''
Old mills let themselves be <strong>pushed</strong>. Modern blades <strong>fly</strong>. Like the wing of an aircraft they are sucked forward by the air flowing round them, and that is many times stronger.

The tip of a blade races through the air at 300 kilometres an hour, eight to ten times faster than the wind. So it strokes over the whole circle before the air is through. That is why <strong>three</strong> thin blades are enough. More would cost more and bring little, and two or one run unevenly.

The tip moves much faster than the root. Hence to the blade the wind seems to come from a different direction at every place. That is why it is <strong>twisted</strong> like a propeller. And from 320 kilometres an hour on it gets too loud, and raindrops wear away the edge.''', ('blade', 'Look along the blade.', 'Change radius, wind and pitch.')),
 ('Stealing Each Other’s Wind', '''
Behind a turbine the air is slower and swirls. Only after one or two <strong>kilometres</strong> has it recovered. If turbines stand too close together, those behind get only crumbs, and two thirds of the wind speed means less than a third of the power.

So one keeps a distance: five to eight diameters in the main direction of the wind. In between one can farm. A new idea is <strong>teamwork</strong>: the front turbines turn slightly sideways and so direct their wake past those behind. They themselves lose a little, but the park as a whole wins some per cent.

And the birds? In Germany an estimated 100,000 die at wind turbines every year. At windows it is 100 million, and cats get about as many. For rare birds of prey and bats it still matters <strong>where</strong> turbines stand and when they are stopped.''', ('farm', 'Plan a wind farm.', 'Distance, number and wind direction.')),
 ('On to the Water', '''
Out at sea the wind blows more strongly and steadily. The largest machines have rotors of over 250 metres, and a <strong>single turn</strong> supplies a household for more than two days. Where the sea is deep they float on pontoons.

One kilowatt-hour from wind on land costs about as much as one from the sun, and a turbine recovers the energy used for it within a year. But sometimes there is no wind for a week, neither here nor in the neighbouring country.

Is there a source that is there whenever one wants it? There has been one since Roman times. On to <a href="falling-water-and-hot-rock.html">Part 5</a>.''', None)]
problems = [
 ('Cube', 'The wind increases from 6 to 9 m/s. What happens to the power?', '1.5³ = 3.4 times.'),
 ('Power', 'Rotor 120 m, wind 10 m/s, air 1.2 kg/m³, efficiency 45%. What is the power?', '0.5 × 1.2 × 11,300 × 1,000 × 0.45 = 3.1 MW.'),
 ('Tip', 'Blades of 60 m turn 12 times a minute. How fast is the tip?', '2π × 60 × 0.2 = 75 m/s = 270 km/h.'),
 ('Height', 'The wind grows with height to the power of 0.2. How much more power is there at 160 than at 80 m?', '2^(0.6) = 1.5 times.'),
 ('Wake', 'Behind a turbine 80% of the wind speed is left. What about the power?', '0.8³ = 51%.'),
 ('Year', 'A turbine with 5 MW delivers 15 million kWh a year. What share of full load is that?', '15,000/(5 × 8,760) = 34%.')]
openq = [('How large can they get?', 'Blades have to be carried along roads, and their weight grows faster than their yield. At sea some think that 20 to 30 megawatts are possible.'), ('Can one harvest high up?', 'Kites that pull on a rope reach stronger wind at 500 metres. So far they have crashed too often.'), ('What becomes of old blades?', 'The glass-fibre composite is hard to recycle. Newer resins can be dissolved again.')]
tryit = [('Count the turns.', 'Count how often a turbine turns in a minute. Estimate its diameter. How fast is the tip?'), ('Wind on the bicycle.', 'Pedal at 15 and then at 30 km/h. Does it feel like eight times the power?'), ('Pinwheel.', 'Make a paper pinwheel with 2, 3 and 6 blades. Which turns best?'), ('Hand out of the window.', 'Hold your flat hand into the airstream (as a passenger) and tilt it. When does it rise?')]
myths = [('More blades would catch more wind.', 'Three fast ones already stroke the whole circle.'), ('Turbines never recover the energy for making them.', 'They do so in about a year or less.'), ('When they stand still, they are broken.', 'Usually there is too little wind, or the grid is full.'), ('They kill more birds than anything else.', 'Windows, cats and traffic kill many hundred times as many.')]
keys = ['Twice the wind speed gives eight times the power.', 'No turbine can take more than 59 per cent: the air must get away.', 'Modern blades fly like wings, and their tips move at 300 km/h.', 'Turbines steal wind from each other and need distance.', 'In the sea and high up the wind is stronger and steadier.']
quiz_intro = 'Ten quick questions on wind power.'
people = [
 ('Poul la Cour', '1846–1908<br>Denmark', 'Wind tunnels and schools for wind electricity (from 1891)', 'Found out that few fast blades are better than many slow ones.'),
 ('Albert Betz', '1885–1968<br>Germany', 'The limit of wind power (1919)', 'Worked at the same institute as Ludwig Prandtl.'),
 ('Johannes Juul', '1887–1969<br>Denmark', 'The turbine of Gedser (1957)', 'Had attended la Cour’s course as a 17-year-old.'),
 ('James Blyth', '1839–1906<br>Scotland', 'The first house with wind power (1887)', 'Offered the village light for the main street, in vain.')]
REFS = {
 'betz1920': ref('Betz, A.', 1920, 'Das Maximum der theoretisch möglichen Ausnützung des Windes durch Windmotoren', '<em>Zeitschrift für das gesamte Turbinenwesen</em>, 26: 307–309.')}
glossary = [
 G('Betz limit', 'The largest share of wind energy that a turbine can take: 16/27, or 59 per cent.'),
 G('Capacity factor', 'The energy actually delivered compared with full power all year round.', 'capacity factors'),
 G('Wake effect', 'The loss of power because a turbine stands in the slowed air of another.')]
