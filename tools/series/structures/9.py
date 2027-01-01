title = 'Why Things Break'
summary = 'A scratch, a sharp corner, a hundred thousand small loads: most collapses begin tiny. What the first jet airliner taught us, and why one disaster usually needs several errors.'
stand = 'In 1954 the most modern airliners in the world fell out of the sky. Engineers sank a whole aircraft in a water tank and pumped it up again and again until it tore. The crack began at a hole near a window.'
tags = ['engineering', 'materials', 'safety', 'cracks', 'risk']
glance = (
 'why cracks are so dangerous, how metal gets tired, what a safety factor is good for, and why disasters almost never have one single cause.',
 'Parts 1 and 2.',
 'four interactive figures: a hole that becomes a crack, a crack that grows from flight to flight, a safety factor in numbers and a game with holes in cheese, plus six worked problems.')
sections = [
 ('The Tip of the Crack', '''
Try to tear open a bag of crisps. It won’t. Cut a tiny notch in the edge, and it tears at once. What has the notch done?

Forces run through a material like water through a river. If there is a hole, they must go <strong>round</strong> it, and at its edge they crowd together. At a round hole the stress is three times as large as elsewhere. At a sharp crack it is ten, a hundred, a thousand times as large, exactly at its <strong>tip</strong>. In 1913 the naval architect Charles <strong>Inglis</strong> calculated this, and the question arose: why does anything hold at all? For there are tiny cracks <strong>everywhere</strong>.

That is why windows in aircraft and doors in ships are rounded. And why one drills a hole at the end of a crack: that sounds absurd, but it takes away its tip.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From the railway axle to Genoa.', 'The points are in order but not to scale.')),
 ('When Does a Crack Run?', '''
In 1921 Alan <strong>Griffith</strong> solved the riddle while pulling glass threads at an aircraft institute. [[griffith1921]] A crack costs <strong>energy</strong>: one has to pull the atoms apart along new surfaces. But it also yields energy, because the material beside it relaxes. For a <strong>short</strong> crack the costs are larger, so it stays. From a certain length on the gain prevails, and it runs by itself, at almost the speed of sound.

So every stress has a <strong>critical crack length</strong>. In glass it is tiny. In tough steel it can be many centimetres, because steel yields at the tip and blunts it.

In the Second World War some of the American <strong>Liberty ships</strong> broke in two, in the harbour, in calm water. Constance <strong>Tipper</strong> in Cambridge found out why: in the cold this steel became as brittle as glass.''', ('crack', 'From the hole to the crack.', 'Make it sharper.')),
 ('Tired Metal', '''
Bend a paper clip to and fro, and it breaks after twenty times, although each single time it held. This is <strong>fatigue</strong>. Every load lets a tiny crack grow by a thousandth of a millimetre. Nobody sees it, for years. Then it reaches its critical length.

August <strong>Wöhler</strong> studied it from 1858 on, because railway axles kept breaking for no reason. He found that it isn’t the greatest load that counts but the <strong>number</strong>.

The <strong>Comet</strong> was the first jet airliner. Each flight pumped up the cabin and let it down again. After 1,290 and 903 flights two of them broke up in the air. Since then aircraft have been built so that a crack grows <strong>slowly</strong>, and mechanics look for it at fixed intervals before it gets dangerous. Most flying safety rests on this patient searching.'''.replace('He found','The finding was'), ('grow', 'Find it in time.', 'Choose how often to inspect.')),
 ('How Safe Is Safe?', '''
No load is known exactly, and no steel is like another. So one builds stronger than necessary. The ratio is the <strong>safety factor</strong>: about 1.5 for aircraft, 2 for buildings, 8 to 12 for lift ropes.

But a factor is no guarantee. Strength and load both <strong>vary</strong>, like the height of people. Sometimes an especially weak bar meets an especially great load. Where the two curves overlap, it breaks. So it helps in two ways: to move the curves <strong>apart</strong>, which costs material, or to make them <strong>narrower</strong>, which costs care: better tests, better knowledge, less carelessness.

Modern building rules aim at a probability of about one in a million per year that a given house collapses. Zero does not exist. Whoever promises it has not understood the curves.''', ('safety', 'Two hills that overlap.', 'How much reserve do you need?')),
 ('Holes in the Cheese', '''
On 17 July 1981 two walkways fell on to a dancing crowd in the <strong>Hyatt Regency</strong> hotel in Kansas City. 114 people died. The cause: one long rod had been replaced by <strong>two short</strong> ones, because that was easier to assemble. That doubled the force on one nut. The change was approved by telephone, and nobody recalculated.

Such stories are always alike. It is never <strong>one</strong> error. Somebody makes a mistake, another ought to notice and is ill, a third sees a crack and writes a report that nobody reads. The psychologist James Reason compared it to slices of <strong>cheese</strong>: each has holes, and only if they all line up does one get through. [[petroski1985]]

In 2018 the Morandi Bridge in <strong>Genoa</strong> fell, with 43 dead. Warnings about rust in its cables had been around for decades.''', ('cheese', 'Four slices, many holes.', 'Count the disasters.')),
 ('Learning from Ruins', '''
The engineer Henry <strong>Petroski</strong> wrote that success teaches little: it only shows that it went well this time. Every great advance came from a <strong>failure</strong> that somebody investigated honestly. Tacoma gave us wind tunnels, the Comet the search for cracks, Ronan Point the second way, Mexico City the map of soft ground.

That requires that one may <strong>say</strong> what went wrong. Aviation has systems for reporting near misses without punishment. That is probably why it is safer than anything else in which people move.

A last question remains. We can build so that it holds. But can we also do so with <strong>less</strong>: less steel, less concrete, less harm to the climate? On to <a href="more-with-less.html">Part 10</a>.''', None)]
problems = [
 ('Ellipse', 'A hole is 10 mm wide across the pull and 2 mm high. What is the stress at its edge?', '1 + 2 × 10/2 = 11 times.'),
 ('Glass', 'Toughness 0.75 MPa√m, stress 30 N/mm². What is the critical half crack length?', 'a = (0.75/30)²/π = 0.0002 m: 0.2 mm.'),
 ('Steel', 'And for steel with 80 MPa√m at 200 N/mm²?', '(80/200)²/π = 0.051 m: 5 cm to each side.'),
 ('Number', 'A lorry bridge sees 5,000 lorries a day. How many load cycles are that in 50 years?', '91 million.'),
 ('Hyatt', 'Two walkways of weight G hang on one rod, the lower one below the upper. What does the nut of the upper one carry with one long rod, and what with two rods?', 'G with one long rod, 2 G with two.'),
 ('Slices', 'Four independent checks each overlook 10% of the errors. What share gets through?', '0.1⁴ = one in ten thousand.')]
openq = [('Can materials heal?', 'There are experiments with concrete in which bacteria fill cracks with chalk, and plastics with capsules of glue. Bones have been able to do it for ever.'), ('How do we find cracks in a million bridges?', 'With drones, sensors and listening. Yet in many countries there is a lack not of technology but of money for repairs.'), ('Who is to blame?', 'If ten people each made a small mistake, is anybody guilty? Law and learning sometimes want different things.')]
tryit = [('Paper.', 'Pull a strip of paper apart. Then cut into the edge by 1 mm and try again. Then punch a round hole instead.'), ('Cellophane.', 'Why do packets have a small notch where one should tear them open?'), ('Paper clip.', 'Count how often you can bend a paper clip by 90 degrees, and how often by 45. What do you notice?'), ('Look around.', 'Look for cracks in walls: where do they begin? Mostly at the corners of windows.')]
myths = [('New things are safe, old ones dangerous.', 'Many failures happen right at the start, others only after decades. In the middle it is the quietest.'), ('Whatever held yesterday will hold today.', 'Not if a crack is growing in it.'), ('With a safety factor of 2 nothing can happen.', 'The curves can still overlap, and no factor helps against gross errors.'), ('A disaster has one cause.', 'Almost always several holes lie one behind the other.')]
keys = ['At holes and cracks the stress crowds together.', 'From a critical length on a crack runs by itself.', 'Many small loads can destroy what bears a single large one.', 'Safety means keeping the curves of load and strength apart.', 'Disasters arise when several protections fail at the same time.']
quiz_intro = 'Ten quick questions on breaking.'
people = [
 ('August Wöhler', '1819–1914<br>Germany', 'Fatigue of metals (1858–1870)', 'The curves of stress and number of loads still bear this name.'),
 ('Alan A. Griffith', '1893–1963<br>United Kingdom', 'Why cracks run (1921)', 'Later worked on jet engines.'),
 ('Constance Tipper', '1894–1995<br>United Kingdom', 'Why the Liberty ships broke (1940s)', 'The test for it was named after Tipper.'),
 ('Henry Petroski', '1942–2023<br>United States', 'Learning from failure', 'Also wrote a 400-page history of the pencil.')]
REFS = {
 'griffith1921': ref('Griffith, A. A.', 1921, 'The phenomena of rupture and flow in solids', '<em>Philosophical Transactions of the Royal Society A</em>, 221: 163–198.'),
 'petroski1985': ref('Petroski, H.', 1985, '<em>To Engineer Is Human: The Role of Failure in Successful Design</em>', 'St. Martin’s Press.')}
glossary = [
 G('Fracture toughness', 'A measure of how well a material resists the spreading of a crack.'),
 G('Critical crack length', 'The length from which a crack at a given stress runs on by itself.'),
 G('Fatigue (materials)', 'The growth of cracks through many repeated loads, each of which would be harmless.', 'metal fatigue'),
 G('Swiss cheese model', 'The idea that an accident happens only if the gaps in several protective layers line up.')]
