title = 'Light In, Light Out'
summary = 'A lamp and a power station are the same device, run in opposite directions. How a grain of crystal learned to glow blue, and why a solar cell loses two thirds of the sunlight.'
stand = 'In 1907 a radio engineer touched a grain of silicon carbide with a wire, and it glowed yellow. They wrote a short letter about it and asked whether anybody knew more. Nobody did. Today this glow lights half the world.'
tags = ['electronics', 'semiconductors', 'LED', 'solar cells']
glance = (
 'why some crystals glow, how blue was missing for thirty years, what makes white light, how a solar cell works and where most of the sunlight goes.',
 'Parts 1 and 3.',
 'four interactive figures: a lamp of any colour, white from blue, a solar cell at work and the limit of all solar cells, plus six worked problems.')
sections = [
 ('A Curious Phenomenon', '''
Henry Joseph Round worked for Marconi and was looking for better crystals for radios. In 1907 they reported a “curious phenomenon”: at 10 volts a crystal of carborundum gave out a yellowish light. [[round1907]] That was the first report of a light-emitting diode.

In the 1920s Oleg Losev in Russia examined the glow thoroughly. Losev measured that the crystal stayed <strong>cold</strong> while glowing. So it was not like the wire in a light bulb. [[losev1928]] Losev suspected a quantum effect, wrote to Einstein and got no reply. In 1942 Losev starved to death in the siege of Leningrad.

After that it took another twenty years until the first visible LED could be bought. It was red, weak and cost 260 dollars.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a yellow glow to white light, 1839 to 1994.', 'The points are in order but not to scale.')),
 ('A Fall with a Flash', '''
In a diode electrons and holes are pushed towards each other. When they meet, the electron falls into the hole, and the energy of the <strong>band gap</strong> is set free. In silicon it goes almost entirely into heat. For the electron and hole have a different momentum there, and a photon cannot carry the difference away. In gallium arsenide and gallium nitride they match, and out comes a flash of light. (More on this in <a href="semiconductor-lasers.html">Semiconductor Lasers</a>.)

So the gap decides the <strong>colour</strong>. It also decides the voltage: a red LED needs about 2 volts, a blue one about 3. And because gaps can be mixed, colours can be mixed. In 1962 Nick Holonyak stirred phosphorus into gallium arsenide and turned infrared into red. [[holonyak1962]] The more phosphorus, the larger the gap.

A bulb glows at all wavelengths at once, mostly invisible ones. An LED emits only a narrow band. That is why it is so economical.''', ('led', 'A lamp of any colour.', 'Mix a crystal with the gap of your choice. What colour does it glow, and what voltage does it need?')),
 ('The Missing Blue', '''
Red, orange, a pale green: by 1970 there was all that. But blue was missing, and without blue there is no white. The right material was known: <strong>gallium nitride</strong>. But nobody could grow a good crystal of it, and nobody could make it p-type. One after another the big laboratories gave up.

In Nagoya, Isamu Akasaki and Hiroshi Amano carried on. In 1986 they found that a thin buffer layer was enough for the crystal to grow cleanly. [[amano1986]] A little later they noticed that it became p-type when they looked at it in the <strong>electron microscope</strong>. Shuji Nakamura, working at a small company that made phosphors, found that simple heating did the job too, and in 1994 presented a blue LED a hundred times brighter than any before. [[nakamura1994]] The three received the Nobel Prize in 2014.

From blue one gets white by a trick: a yellow <strong>phosphor</strong> on top of the chip swallows part of the blue and gives it back as yellow. Blue plus yellow looks white to us. Look at an LED lamp that is switched off: the yellow spot is the phosphor. About one seventh of the world’s electricity goes into lighting. Without LEDs it would be far more.''', ('white', 'White from blue.', 'How much phosphor, and of what colour? Aim for a warm living room or a cold office.')),
 ('The Lamp in Reverse', '''
Now run everything backwards. Light tears a pair loose. The field at the junction pulls the electron to one side and the hole to the other. If one connects a wire, current flows: a <strong>solar cell</strong>.

In 1954 Daryl Chapin, Calvin Fuller and Gerald Pearson at Bell Laboratories presented a silicon cell with an efficiency of 6 per cent, ten times better than anything before. [[chapin1954]] The first big customer was space travel. In 1958 a satellite the size of a grapefruit flew with six small groups of cells and transmitted for six years.

How much a cell delivers depends on what you connect to it. With a <strong>short circuit</strong> a lot of current flows, but the voltage is zero, so the power is too. With <strong>nothing</strong> connected there is voltage but no current. In between lies a point at which the product is greatest. Every solar installation has an electronic circuit that looks for this point again and again, whenever a cloud passes.

And heat does harm: per degree about 0.3 to 0.4 per cent is lost. Solar cells like cold, sunny days.''', ('cell', 'Find the best point.', 'A silicon cell in the sun. Change the load, the light and the temperature.')),
 ('Where the Rest Goes', '''
The best silicon cells reach some 27 per cent. Is that bad engineering? No. In 1961 William Shockley and Hans Queisser calculated that a cell with one junction can never reach more than about a third. [[shockley1961]]

The Sun sends light of all colours, but the crystal has only <strong>one</strong> gap. Red portions that are too small go straight through. From blue ones that are too large, only a part equal to the gap can be used, and the rest becomes heat within a picosecond. If the gap is small, a lot is heated away. If it is large, a lot goes through. The best compromise lies at about 1.3 electronvolts. Silicon, with 1.12, is nearly ideal by pure chance.

If one stacks <strong>several</strong> crystals, each takes the colour that suits it. Such cells reach more than 40 per cent under concentrated light and fly on satellites. On roofs, a thin layer of perovskite on silicon is just beginning: over 34 per cent in the laboratory.''', ('limit', 'The great loss.', 'Choose the gap. What becomes of the sunlight?')),
 ('The Same Thing Twice', '''
Lamp and solar cell are really the same device. If you shine light on an LED, you get a voltage. Try it with a multimeter! And if you send current through a solar cell, it glows, in infrared. This is how manufacturers look for cracks: dark places are broken.

There is even a law behind it. The better a cell shines as a <strong>lamp</strong>, the better it is as a <strong>cell</strong>. For light that comes out has not been lost to a flaw. So the engineers of solar cells work on making them shine.

A third relative does nothing but <strong>watch</strong>: the photodiode. It is kept under reverse voltage, and every photon gives one electron. It sits at the end of every glass fibre and in every remote control receiver. Many million of them side by side form a camera. We will come to that in Part 10.''', None),
 ('Cheaper and Cheaper', '''
In 1976 a watt of solar module cost around a hundred dollars in today’s money. Now it is a tenth to a fifth of <strong>one</strong> dollar. Every time the total amount produced has doubled, the price has fallen by about a fifth. In many countries, solar power is now the cheapest electricity there has ever been.

So two inventions that hardly anybody needed at first are changing the world’s electricity from both ends: one makes it, the other uses less of it.

In both the crystal has two connections. What happens if one adds a <strong>third</strong>?''', None)]
problems = [
 ('What colour?', 'A crystal has a gap of 1.9 eV. At which wavelength does it glow (1,240 eV·nm/E)?', '1,240/1.9 = 653 nm: red.'),
 ('The resistor for an LED', 'A blue LED needs 3.0 V and 20 mA. You have 5 V. What resistor belongs in front of it?', '(5 − 3)/0.02 = 100 ohms.'),
 ('Bulb against LED', 'A 60 W bulb gives 800 lumens, and so does an 8 W LED lamp. How much electricity is saved in 1,000 hours?', '52 W × 1,000 h = 52 kWh.'),
 ('A cell in the sun', 'A cell of 240 cm² receives 1,000 W/m² and delivers 0.6 V at 9 A. How efficient is it?', 'Received: 24 W. Delivered: 5.4 W. That is 22.5%.'),
 ('Lost as heat', 'A blue photon (2.8 eV) is absorbed in silicon (1.12 eV). What share of its energy is lost at once?', '(2.8 − 1.12)/2.8 = 60%.'),
 ('A roof', 'A roof has 30 m² of modules at 21%. In a sunny year 1,500 kWh of light fall on each square metre. How much electricity does it give (80% of the ideal)?', '30 × 0.21 × 1,500 × 0.8 = 7,600 kWh, enough for two or three households.')]
openq = [('Where is the good green?', 'Between blue and red the efficiency drops sharply. Engineers call this the green gap.'), ('Will perovskites last?', 'They are cheap and very good, but moisture, heat and light wear them down. A roof has to last 25 years.'), ('Can one electron be made into two?', 'In some molecules one large portion of light gives two pairs. That would get round the limit of 1961.')]
tryit = [('Look for the voltage.', 'In Figure 3, compare the voltage of a red and a blue lamp.'), ('Furnish two rooms.', 'In Figure 4, make a light of 2,700 kelvin and one of 6,000.'), ('Hold the best point.', 'In Figure 5, set the best load and then let a cloud pass. Is it still the best?'), ('Beat silicon.', 'In Figure 6, find the gap with the greatest yield.')]
myths = [('An LED glows because it gets hot.', 'It glows cold. The heat is loss.'), ('Solar cells need heat.', 'They need light. Heat makes them worse.'), ('A white LED emits white light.', 'The chip emits blue. A phosphor adds the yellow.'), ('Solar cells do not repay the energy used to make them.', 'They give it back within about one to two years and last for more than twenty-five.')]
keys = ['In an LED an electron falls into a hole and gives out the energy of the band gap as light.', 'The gap decides colour and voltage. Silicon hardly glows because the momentum does not match.', 'White light comes from a blue chip and a yellow phosphor.', 'A solar cell gives most at one particular load, which electronics must keep looking for.', 'With one junction at most about a third of the sunlight can be used.']
quiz_intro = 'Ten quick questions on light and crystals.'
people = [
 ('Henry Joseph Round', '1881–1966<br>Great Britain', 'The first report of a glowing diode (1907)', 'Later located enemy ships by their radio signals.'),
 ('Oleg Losev', '1903–1942<br>Russia', 'Thorough study of the glow (1920s)', 'Also built amplifiers from crystals, 25 years before the transistor.'),
 ('Nick Holonyak', '1928–2022<br>United States', 'The first visible LED alloy (1962)', 'Predicted in 1963 that LEDs would replace the light bulb.'),
 ('Shuji Nakamura', 'Japan and the United States', 'The bright blue LED (1994)', 'Worked on it for years against the advice of nearly everybody.')]
REFS = {
 'round1907': ref('Round, H. J.', 1907, 'A note on carborundum', '<em>Electrical World</em>, 49: 309.'),
 'losev1928': ref('Lossev, O. V.', 1928, 'Luminous carborundum detector and detection effect and oscillations with crystals', '<em>Philosophical Magazine</em>, 6: 1024–1044.'),
 'chapin1954': ref('Chapin, D. M., Fuller, C. S. &amp; Pearson, G. L.', 1954, 'A new silicon p-n junction photocell for converting solar radiation into electrical power', '<em>Journal of Applied Physics</em>, 25: 676–677.'),
 'shockley1961': ref('Shockley, W. &amp; Queisser, H. J.', 1961, 'Detailed balance limit of efficiency of p-n junction solar cells', '<em>Journal of Applied Physics</em>, 32: 510–519.'),
 'holonyak1962': ref('Holonyak, N. &amp; Bevacqua, S. F.', 1962, 'Coherent (visible) light emission from Ga(As<sub>1−x</sub>P<sub>x</sub>) junctions', '<em>Applied Physics Letters</em>, 1: 82–83.'),
 'amano1986': ref('Amano, H., Sawaki, N., Akasaki, I. &amp; Toyoda, Y.', 1986, 'Metalorganic vapor phase epitaxial growth of a high quality GaN film using an AlN buffer layer', '<em>Applied Physics Letters</em>, 48: 353–355.'),
 'nakamura1994': ref('Nakamura, S., Mukai, T. &amp; Senoh, M.', 1994, 'Candela-class high-brightness InGaN/AlGaN double-heterostructure blue-light-emitting diodes', '<em>Applied Physics Letters</em>, 64: 1687–1689.')}
glossary = [
 G('Phosphor', 'A material that absorbs light of one colour and gives out light of another. In white LEDs it turns part of the blue into yellow.', 'phosphors'),
 G('Shockley–Queisser limit', 'The highest efficiency a solar cell with one junction can reach, about a third of the sunlight.'),
 G('Maximum power point', 'The combination of voltage and current at which a solar cell delivers the most power.')]
