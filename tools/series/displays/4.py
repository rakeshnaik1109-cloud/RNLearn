title = 'Plasma: A Million Tiny Neon Lamps'
summary = 'The first big flat TVs were sandwiches of glass with a million tiny gas lamps inside. How a gas discharge works, how a cell remembers whether it is on, and why plasma lost to the LCD.'
stand = 'In 1964 three engineers at the University of Illinois wanted a screen for a teaching computer that would remember its own picture. They sealed neon between two plates of glass and got a single glowing orange dot. Thirty years later the idea filled living rooms.'
tags = ['displays', 'plasma', 'gas discharge', 'phosphors', 'television']
glance = (
 'how a gas breaks down and glows, how a plasma cell remembers whether it is on, how ultraviolet light becomes red, green and blue, and how cells that can only be on or off show shades of grey.',
 'Parts 1 and 2.',
 'four interactive figures: the breakdown voltage of a gas, a cell with a memory, where the energy goes and how shades are built from flashes, plus six worked problems.')
sections = [
 ('A Screen for a Teaching Machine', '''
In the early 1960s the University of Illinois ran <strong>PLATO</strong>, one of the first systems that taught students with a computer. Its screens were CRTs, and a CRT forgets its picture within milliseconds. To keep it on the screen, the computer had to redraw it 30 or more times a second, and the memory for that was very expensive.

Donald Bitzer, Gene Slottow and their student Robert Willson looked for a screen that would <strong>remember</strong> by itself. In July 1964 they built a cell of neon gas between two glass plates, with electrodes outside the gas, and made it glow orange and stay glowing. It was the first <strong>plasma display</strong>. [[bitzer1966]] By 1971 the company Owens-Illinois was selling a version with 512 × 512 dots, and the orange plasma screens of PLATO terminals showed some of the first online chat and multiplayer games. In 2002 Bitzer and Slottow received an Emmy award for the invention.

A plasma TV is the same idea, scaled up. A 42-inch screen holds about a million cells, each a tiny lamp a few tenths of a millimetre across. In this part we look at what happens inside one of them.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From one orange dot to the end of plasma TV, 1889 to 2013.', 'The points are in order but not to scale.')),
 ('Lightning in a Box', '''
A gas is normally an insulator. But it always contains a few free electrons, knocked loose by cosmic rays or natural radioactivity. In a strong electric field such an electron speeds up. If it gains enough energy before it hits an atom, it knocks out a second electron. Now two electrons speed up and make four, then eight: an <strong>avalanche</strong>. The positive ions drift the other way and, when they hit the wall, free more electrons. Once each avalanche starts at least one new one, the gas <strong>breaks down</strong> and conducts. The glowing mix of ions and electrons is a <strong>plasma</strong>.

In 1889 Friedrich Paschen measured at what voltage this happens. He found that it depends only on the pressure <em>p</em> times the gap <em>d</em>. [[paschen1889]] At large <em>pd</em> an electron collides too often to gain energy. At small <em>pd</em> it crosses the gap without hitting anything. In between lies a <strong>minimum</strong>, and plasma cells are designed to work near it.

The walls matter too. A layer of <strong>magnesium oxide</strong> releases many electrons when ions hit it, which lowers the breakdown voltage a lot. Every plasma TV was coated with it.''', ('paschen', 'When does a gas break down?', 'Change the product of pressure and gap, the gas and how many electrons the wall gives back.')),
 ('A Screen That Remembers', '''
Bitzer’s trick was to cover the electrodes with glass, so that no current could flow straight through. When the cell fires, electrons pile up on one glass wall and ions on the other. These <strong>wall charges</strong> make a voltage of their own that opposes the applied one, and the discharge stops after a fraction of a microsecond.

Now reverse the applied voltage. This time the wall charges <strong>help</strong> it. The cell fires again, the charges move to the opposite walls, and so on. So a cell that has fired once keeps firing at every flip of a voltage that would be too weak to start it from cold. A cell that has never fired stays dark. All cells share the same sustaining voltage, yet each one remembers whether it is on.

To write a picture, a short extra pulse switches chosen cells on, and another pulse erases them. [[boeuf2003]] This memory was what PLATO needed. For TV it became the basis of the drive scheme, as the next sections show.''', ('memory', 'A cell with a memory.', 'Press “Write” or “Erase” and watch the voltages across the gas.')),
 ('From Orange to Colour', '''
Neon glows orange, which was fine for text but useless for colour. The answer was the same as in a fluorescent lamp. A mix of neon with a few per cent of <strong>xenon</strong> gives off invisible ultraviolet light, mostly at 147 and 173 nanometres. Each cell is coated inside with a <strong>phosphor</strong> that swallows the ultraviolet and glows red, green or blue.

Making this work on a large screen took twenty years. At Fujitsu, Tsutae Shinoda developed cells in which the discharge runs along the surface of one plate, so that the ions do not wear away the phosphor. Fujitsu began selling a 21-inch colour plasma screen in 1993, and in 1997 Fujitsu and Pioneer sold the first large flat colour TVs, 42 and 50 inches across. [[ieee1993]] For about ten years, if you wanted a big flat screen, plasma was the best you could buy.

Its weak point was <strong>efficiency</strong>. Most of the electrical energy heats the gas and the electrodes. Of the energy that becomes ultraviolet, two thirds or more are lost when a phosphor turns one high-energy photon into one low-energy photon. Only about one per cent of the electricity, or less, leaves the screen as visible light. [[boeuf2003]]''', ('chain', 'Where the energy goes.', 'Follow 100 watts of electricity through a plasma cell.')),
 ('Shades from Flashes', '''
A plasma cell is either on or off. It cannot glow at half strength. So how does it show grey?

It flashes. Each picture, 1/60 of a second, is divided into about <strong>eight subfields</strong>. In the first the cell may flash once, in the second twice, then 4, 8, 16, 32, 64 and 128 times. By choosing which subfields to use, any number of flashes from 0 to 255 can be made, just as any number can be written in binary. The eye adds up the light and sees a shade.

This works perfectly for a still picture. But when the eye follows a moving object, it looks at different cells at different moments. At the border between level 127, which uses the seven small subfields, and level 128, which uses only the largest, a moving eye can add up the wrong flashes and see a bright or dark line that is not there. Engineers called these <strong>false contours</strong> and fought them with extra subfields and clever coding.''', ('sub', 'Shades from flashes.', 'Choose a level and see which subfields light up. Then follow a moving edge with your eye.')),
 ('Why Plasma Lost', '''
At its best, plasma had real strengths. Every cell made its own light, so black areas were truly dark and the picture looked the same from any angle. Motion was sharp, because each flash was short. Pioneer’s Kuro sets of 2008 were praised as the best pictures money could buy.

But there were weaknesses. A 50-inch plasma TV used several hundred watts, twice to three times an LCD of the same size. The glass was heavy. Cells could not be made much smaller than about 0.2 millimetres, so plasma never made sense for phones or laptops, and full HD on a small TV was hard. A static logo left a faint <strong>burned-in</strong> ghost, because the phosphors of busy cells aged faster.

Meanwhile LCD factories grew bigger every year and made every size, from watches to TVs, on the same lines. Plasma could not keep up with the falling prices. Panasonic, the last big maker, announced the end on 31 October 2013 and stopped making panels a few weeks later. [[panasonic2013]]''', None),
 ('What Comes Next', '''
The technology that beat plasma started much earlier and much smaller. In the 1970s it appeared in pocket calculators and digital watches as grey digits on a silvery background, and nobody would have guessed that it would one day fill a wall.

It is based on a strange state of matter discovered in 1888 in a carrot extract: a liquid whose molecules line up like a crystal. <a href="crystals-that-flow.html">Part 5</a> tells its story.''', None)]
problems = [
 ('Paschen’s product', 'A plasma cell has a gap of 0.1 mm and a gas pressure of 500 torr. What is pd in torr·cm?', 'd = 0.01 cm, so pd = 500 × 0.01 = 5 torr·cm.'),
 ('Breakdown voltage', 'Use Paschen’s law V = B·pd/(ln(A·pd) − ln(ln(1 + 1/γ))) for neon with A = 4 /(torr·cm), B = 100 V/(torr·cm), γ = 0.3 and pd = 5 torr·cm.', 'ln(20) = 3.00 and ln(ln(4.33)) = ln(1.466) = 0.38, so V = 500/2.62 = 191 V.'),
 ('Energy lost in the phosphor', 'A phosphor turns one 147 nm photon into one 550 nm photon. What fraction of the energy survives?', 'The energy of a photon is inversely proportional to its wavelength: 147/550 = 0.27. About 73% becomes heat.'),
 ('Counting flashes', 'Which subfields (1, 2, 4, …, 128) does a cell use for level 200?', '200 = 128 + 64 + 8, so the subfields of 8, 64 and 128 flashes.'),
 ('How many cells', 'A 42-inch screen with 1024 × 768 pixels has how many cells?', '1024 × 768 × 3 = 2,359,296 cells, each with its own red, green or blue phosphor.'),
 ('Electricity cost', 'A plasma TV uses 350 W and an LCD 120 W, for 5 hours a day. How many kilowatt-hours does the LCD save in a year?', '(350 − 120) × 5 × 365 = 419,750 Wh, about 420 kWh.')]
openq = [('Could plasma have survived?', 'Prototypes in the early 2010s were more efficient and much thinner. Whether plasma could have matched LCD prices with more investment is still argued about.'), ('Plasmas for other displays?', 'Gas discharges still make ultraviolet for lamps and sterilisation. Research on very small plasma cells continues for sensors and light sources.'), ('What is the best way to make grey with on–off pixels?', 'The same problem appears in micromirror projectors and in some microLED displays, as we shall see in Part 11.')]
tryit = [('Look at a neon sign.', 'The orange-red of a neon sign is the same light as the first plasma cells. Other colours come from other gases or from phosphor coatings.'), ('Break down a lamp.', 'Hold a fluorescent tube near a plasma ball, or under a high-voltage power line at night (from a safe distance). It glows without wires: the field alone breaks the gas down.'), ('Count in binary.', 'Write your age in binary. Each 1 is a subfield that flashes.'), ('Film a plasma screen.', 'If you can find an old plasma TV, film it with a phone in slow motion. You may see the subfields as rapid flicker.')]
myths = [('Plasma TVs were filled with hot plasma like the Sun.', 'The gas in each cell is close to room temperature. Only the electrons are fast.'), ('Plasma cells can glow at any brightness.', 'Each cell is on or off. Shades come from how often it flashes.'), ('Plasma lost because the picture was worse.', 'Many thought its picture was better. It lost on power, weight and price.'), ('The colours come from the gas.', 'The gas gives ultraviolet. The colours come from phosphors.')]
keys = ['A gas breaks down when electron avalanches sustain themselves. The voltage depends on pressure times gap.', 'Glass-covered electrodes collect wall charges, which give each plasma cell a memory.', 'Xenon gives ultraviolet, and phosphors turn it into red, green and blue.', 'Cells are on or off, so shades are made from eight or more subfields of flashes.', 'Plasma made the first big flat TVs but lost to LCDs on power, weight and price.']
quiz_intro = 'Ten quick questions on plasma displays.'
people = [
 ('Friedrich Paschen', '1865–1947<br>Germany', 'Paschen’s law (1889)', 'Showed that breakdown depends on pressure times gap.'),
 ('Donald Bitzer', 'born 1934<br>USA', 'Plasma display (1964)', 'Invented the plasma panel for the PLATO teaching computer.'),
 ('Gene Slottow', '1921–1987<br>USA', 'Plasma display (1964)', 'Co-inventor, and the expert on gas discharges in the team.'),
 ('Tsutae Shinoda', 'from the 1970s<br>Japan', 'Colour plasma (1979–1997)', 'Developed the surface-discharge cell that made large colour plasma TVs possible.')]
REFS = {
 'bitzer1966': ref('Bitzer, D. L. &amp; Slottow, H. G.', 1966, 'The plasma display panel: a digitally addressable display with inherent memory', '<em>Proceedings of the AFIPS Fall Joint Computer Conference</em>, 29: 541–547.'),
 'paschen1889': ref('Paschen, F.', 1889, 'Ueber die zum Funkenübergang in Luft, Wasserstoff und Kohlensäure bei verschiedenen Drucken erforderliche Potentialdifferenz', '<em>Annalen der Physik</em>, 273: 69–96.'),
 'boeuf2003': ref('Boeuf, J. P.', 2003, 'Plasma display panels: physics, recent developments and key issues', '<em>Journal of Physics D: Applied Physics</em>, 36: R53–R79.'),
 'ieee1993': ref('IEEE', 'online', 'Milestone: Color Plasma Television, 1993', 'Fujitsu, Kawasaki. Engineering and Technology History Wiki.'),
 'panasonic2013': ref('Panasonic Corporation', 2013, 'Panasonic to end plasma display panel production', 'Press release, 31 October 2013.')}
glossary = [
 G('Plasma display', 'A flat screen made of many tiny gas-discharge cells, each of which makes ultraviolet light that a phosphor turns into red, green or blue.', 'plasma displays', 'plasma display panel', 'PDP'),
 G('Paschen’s law', 'The rule that the voltage at which a gas breaks down depends on the product of its pressure and the gap between the electrodes, with a minimum in between.', "Paschen's law"),
 G('Wall charge', 'Charge collected on the glass over the electrodes of a plasma cell, which helps the next discharge and gives the cell a memory.', 'wall charges'),
 G('Subfield', 'One of several short periods into which a frame is divided, in which an on–off pixel flashes a set number of times so that shades of grey can be built up.', 'subfields'),
 G('False contour', 'A bright or dark line that appears at a moving edge on a display that builds shades from subfields.', 'false contours')]
