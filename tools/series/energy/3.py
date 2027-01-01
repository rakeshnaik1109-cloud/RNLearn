title = 'Sunlight in the Socket'
summary = 'A slice of sand, as thin as two hairs, that turns light into electricity without any moving part. How a solar cell works, what limits it, and how it became so cheap.'
stand = 'In 1956 a solar cell for one watt cost about 300 dollars. Today it costs some twenty cents or less. Nothing else in technology has become so much cheaper, apart from the chips made of the same material.'
tags = ['energy', 'solar power', 'semiconductors', 'climate', 'technology']
glance = (
 'how light lifts electrons, why each cell must waste a great deal, which way to turn the roof, how much area a country needs, and why doubling makes things cheaper.',
 'Part 1. The article on the p–n junction helps.',
 'four interactive figures: colours and gaps, a roof to turn, a learning curve and an area on the map, plus six worked problems.')
sections = [
 ('One Push from One Packet of Light', '''
In 1839 the 19-year-old Edmond Becquerel dipped two metal plates into a liquid and held them in the sun. A current flowed. Nobody knew why. The explanation came in 1905 from Einstein: light consists of <strong>packets</strong>, and each packet can push one electron.

In <strong>silicon</strong> the electrons sit firmly in the bonds between the atoms. If a packet of light with enough energy arrives, it lifts one out. It can now move, and the <strong>hole</strong> left behind moves too. Normally the two would find each other again after a moment.

So one builds a slope into it. One half of the slice is mixed with a little phosphorus, the other with boron. At the border an electric field arises that drives electrons to one side and holes to the other (see <a href="pn-junction-and-diode.html">The p–n Junction</a>). Attach a wire, and a <strong>current</strong> flows. No turning, no noise, no wear.

In 1954 Daryl Chapin, Calvin Fuller and Gerald Pearson presented the first useful cell. It drove a toy Ferris wheel. [[chapin1954]]''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a liquid to the desert.', 'The points are in order but not to scale.')),
 ('Too Red or Too Blue', '''
Sunlight is a mixture. Infrared packets are <strong>too weak</strong> for silicon: they go straight through. Blue ones are <strong>too strong</strong>: they lift an electron too, but the surplus becomes heat within a trillionth of a second. Only one electron per packet, however strong it is.

So each material has to choose. With a small gap one catches many packets but gets little from each. With a large gap it is the other way round. In 1961 William Shockley and Hans-Joachim Queisser worked out the best that is possible: <strong>33 per cent</strong>. [[shockley1961]] Silicon is almost at the ideal place. Good modules on the roof manage 20 to 24.

One can outwit the limit by putting <strong>two</strong> cells on top of each other: the upper one takes blue, the lower one red. Such <strong>tandem cells</strong> of perovskite and silicon have reached more than 34 per cent in the laboratory.''', ('gap', 'The best gap.', 'Choose the material and try two layers.')),
 ('Turn to the Light', '''
On a clear day at noon about <strong>1,000 watts</strong> arrive per square metre. But there is night, there are clouds, and in winter the sun is low. Averaged over the year 100 to 130 watts per square metre remain in Germany, 250 in the Sahara.

A roof should face the <strong>south</strong>, in the southern hemisphere the north, and be tilted roughly by the latitude. But it is less critical than people think: east and west give 80 to 85 per cent, and they deliver in the morning and evening, when power is needed.

The worst thing is <strong>shade</strong>. The cells of a module are connected in series like the links of a chain. If a leaf lies on one of them, it throttles all the others. Heat does harm as well: 10 degrees more cost 3 to 4 per cent. Solar cells love cold, clear days.''', ('roof', 'Turn the roof.', 'Latitude, tilt and direction.')),
 ('Learning by Doubling', '''
Why did solar power get so cheap? Not through a single brilliant idea but through thousands of small ones. The more one makes, the better one gets at it. Each time the total number ever built <strong>doubles</strong>, the price falls by about <strong>20 to 25 per cent</strong>. This has been true since 1976, over more than twenty doublings. It is called Swanson’s law.

But who buys when it is still expensive? First space travel: in 1958 a satellite flew with solar cells. Then calculators and lighthouses. From 2000 on Germany paid a fixed price to everyone who fed in solar power. That was expensive, but it set the avalanche rolling. China built the factories.

Today solar power in sunny countries costs 1 to 3 cents per kilowatt-hour. The International Energy Agency had underestimated its growth for 20 years in a row.''', ('learn', 'How a price falls.', 'Set the learning rate and keep doubling.')),
 ('How Much Room Does It Need?', '''
To supply the <strong>whole world</strong> with electricity from the sun one would need an area of about 400 by 400 kilometres in a sunny region. That is large but less than one fifth of one per cent of all land. Roofs alone could supply a good part of it.

Is there enough material? Silicon comes from sand, the second most common element in the Earth’s crust. Silver for the contacts is scarcer. A module recovers the energy used to make it in <strong>about a year</strong> and lasts for thirty.

The real problem is a different one. The sun sets. In the evening, when everybody is cooking, there is <strong>nothing</strong>. And in the winter in northern countries there is little even at noon: in Germany a fifth of the yield of June.''', ('area', 'A square on the map.', 'How large does it have to be?')),
 ('Its Complement', '''
In 2023 more solar power was added worldwide than all other sources together. In many countries it now covers all needs at noon on sunny days.

What does one do at night and in winter? It would be handy to have a second source that blows just when the sun isn’t shining. In Europe there is such a thing: storms come mainly in <strong>winter</strong>. Wind is solar energy by detour, as the sun heats the Earth unevenly. On to <a href="harvesting-the-wind.html">Part 4</a>.''', None)]
problems = [
 ('Roof', '20 m² of modules with 21%, 1,100 kWh of sunlight per square metre and year, 85% after other losses. What is the yield?', '20 × 1,100 × 0.21 × 0.85 = 3,900 kWh: as much as a household uses.'),
 ('Packet', 'Silicon has a gap of 1.12 eV. Up to what wavelength does it catch light (1,240 nm·eV)?', '1,107 nm.'),
 ('Blue', 'A blue packet has 2.8 eV. What share is lost as heat at once?', '1.68/2.8 = 60%.'),
 ('Doubling', 'Price 100, minus 20% per doubling. After ten doublings?', '100 × 0.8¹⁰ = 11. Ten doublings are a thousand times as much.'),
 ('World', 'Electricity worldwide: 30,000 TWh. With 200 kWh per square metre and year, how large an area?', '150,000 km²: 390 by 390 kilometres.'),
 ('Temperature', 'A module of 400 W loses 0.35% per degree. What does it deliver at 60 instead of 25 °C?', '400 × (1 − 0.1225) = 351 W.')]
openq = [('Will perovskites last?', 'They are cheap and efficient, but moisture, heat and light attack them. Thirty years on the roof has not been proven yet.'), ('Can fields carry both?', 'Modules at height above berries or sheep yield electricity and shade. Which plants like it is being tested.'), ('Where do the old modules go?', 'From about 2030 on many will be taken down. Glass and aluminium are easy to recycle, silver and silicon less so.')]
tryit = [('Tilt test.', 'Hold a solar garden lamp or a small solar cell to the sun and turn it. From which angle does it fall off noticeably?'), ('Cover it.', 'Cover one cell of a small module with your finger. How much is left?'), ('Look at the sky.', 'Search for the current solar power of your country. When is its peak?'), ('Rainbow.', 'Hold a CD in the sun. Which colours does silicon use well, and which partly?')]
myths = [('Making a solar cell takes more energy than it yields.', 'It recovers it in about a year and lasts thirty.'), ('Solar cells need heat.', 'They need light. Heat does them harm.'), ('They contain rare earths.', 'Ordinary modules consist of glass, aluminium, silicon and a little silver and copper.'), ('In cloudy countries it is not worthwhile.', 'In Germany the same module delivers about half as much as in the desert. It is the price that decides.')]
keys = ['A packet of light lifts one electron, and a built-in field pulls it away.', 'A single cell can use at most 33 per cent of sunlight.', 'Direction matters less than people think, shade matters more.', 'Each doubling makes modules 20 to 25 per cent cheaper.', 'There is enough area. What is lacking is sun at night and in winter.']
quiz_intro = 'Ten quick questions on solar power.'
people = [
 ('Edmond Becquerel', '1820–1891<br>France', 'Electricity from light (1839)', 'Was 19. Father of Henri Becquerel, who discovered radioactivity.'),
 ('Mária Telkes', '1900–1995<br>Hungary, United States', 'The first house heated only by the sun (1948)', 'Also invented a solar still for shipwrecked people.'),
 ('Hans-Joachim Queisser', 'Germany', 'The limit of the solar cell (1961)', 'Worked it out with Shockley in California.'),
 ('Martin Green', 'Australia', 'Record cells of silicon', 'Many founders of the Chinese solar industry studied there.')]
REFS = {
 'chapin1954': ref('Chapin, D. M., Fuller, C. S. &amp; Pearson, G. L.', 1954, 'A new silicon p-n junction photocell for converting solar radiation into electrical power', '<em>Journal of Applied Physics</em>, 25: 676–677.'),
 'shockley1961': ref('Shockley, W. &amp; Queisser, H. J.', 1961, 'Detailed balance limit of efficiency of p-n junction solar cells', '<em>Journal of Applied Physics</em>, 32: 510–519.')}
glossary = [
 G('Shockley–Queisser limit', 'The highest possible efficiency of a solar cell with one junction: about 33 per cent.'),
 G('Tandem solar cell', 'Two or more solar cells on top of one another, each for a part of the colours.', 'tandem cells'),
 G('Perovskite (solar cell)', 'A class of crystals from which cheap, efficient solar cells can be made.')]
