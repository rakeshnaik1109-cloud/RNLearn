title = 'Sound, Heat and Earthquakes'
summary = 'A thin wall that stops deep notes, a foam that gets thicker when pulled, a cloak for heat and holes in the ground against tremors. The idea of metamaterials beyond light.'
stand = 'What began with light turned out to be a way of thinking. Wherever something swings, flows or bends, one can build the material for it.'
tags = ['metamaterials', 'acoustics', 'heat', 'earthquakes', 'mechanics']
glance = (
 'how small weights stop deep notes, what a negative Poisson’s ratio is, how to swallow a wave completely, how to lead heat round an object, and what remains of the great promises.',
 'Part 1. This is the last part of the series.',
 'four interactive figures: a wall of tuned weights, a honeycomb to pull at, an absorber to adjust and a cloak for heat, plus six worked problems.')
sections = [
 ('Everything That Swings', '''
In the first nine parts it was about light. But the recipe never needed light. It reads: take building blocks much <strong>smaller</strong> than the wave, let them <strong>answer</strong> in some special way, and from a distance they look like a new material.

For sound in air a wave is between 2 centimetres and 17 metres long. Blocks of a few millimetres to centimetres are small enough, and one can make them with a saw or a printer. In earthquakes the waves are tens to hundreds of metres long. There a <strong>house</strong> may be a building block.

With heat there is not even a wave. It simply flows from hot to cold. But that too can be steered by choosing for each place how well the material conducts.

So let us go for a walk through the other realms.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From cork to the forest against tremors.', 'The points are in order but not to scale.')),
 ('A Wall Against Deep Notes', '''
Why do you hear only the <strong>bass</strong> of your neighbour’s music? Because of the <strong>mass law</strong>: a wall resists by its inertia. The faster it is to swing, the less it follows. For deep notes one would need a heavy wall: each doubling of mass brings only about 6 decibels.

In 2000 Ping Sheng and colleagues in Hong Kong put lead balls with a coat of soft <strong>silicone rubber</strong> into a block of epoxy resin. [[liu2000]] Each ball is a weight on a spring. Near its resonance it pulls <strong>against</strong> the wall and holds it still. The block acts as though it were much heavier than it is, or as though its mass were <strong>negative</strong>.

With this, a layer two centimetres thick blocked a tone whose wavelength was hundreds of times longer. Only in a <strong>narrow</strong> range, though. For a hum from a transformer that is ideal, for music less so.''', ('panel', 'How much sound comes through?', 'Put small weights on springs on the wall.')),
 ('The Foam That Grows Thicker', '''
Pull on a rubber band and it becomes thinner. Almost everything does so. How much is told by <strong>Poisson’s ratio</strong>, about 0.3 for steel, almost 0.5 for rubber and nearly zero for cork, which is why corks go so easily into bottles.

It can also be <strong>negative</strong>. In 1987 Roderic Lakes in Iowa compressed ordinary foam from all sides, heated it and let it cool. [[lakes1987]] Its cells had been bent <strong>inwards</strong>. If one pulls on it, they unfold, and the foam gets <strong>thicker</strong>. Such materials are called <strong>auxetic</strong>.

The reason lies only in the <strong>shape</strong>, not in the substance. That is just the idea of metamaterials. Auxetic layers dent less, since the material flows towards the place of impact. They are in shoe soles and protective clothing, and are being tried for tubes that hold blood vessels open.''', ('pull', 'A honeycomb under tension.', 'Choose the angle of the walls and pull.')),
 ('To Swallow a Wave', '''
Usually part of every wave is thrown back at a surface. Can a thin layer swallow <strong>everything</strong>? One needs a resonator in front of a mirror and a fine <strong>balance</strong>. The resonator gives off energy again at a certain rate. And it loses energy inside at a certain rate. If both are <strong>equal</strong>, the wave given off cancels exactly the one reflected by the mirror. Nothing comes back.

Less loss: worse. But also <strong>more</strong> loss: worse! Then the wave hardly gets in. That surprises most people.

In 2008 Willie Padilla’s group in Boston showed this for microwaves. [[landy2008]] Today it is used in heat detectors and sensors. And with folded tubes it works for sound: a panel a few centimetres thick can swallow a deep hum for which one would otherwise need metres of foam.''', ('swallow', 'The balance of losses.', 'Set the loss so that nothing comes back.')),
 ('Heat Takes a Detour', '''
Heat flows through a plate from left to right. In the middle there is a hole with something sensitive in it. An insulating ring would protect it, but it would also <strong>disturb</strong> the flow: from outside one could see that something is there.

Put <strong>two</strong> rings round it, an insulating one inside and a well-conducting one outside. The inner keeps the heat away, the outer carries it quickly <strong>round</strong>. If the conductivity of the outer ring is right, the two errors cancel out and outside everything looks as if nothing were there.

Martin Wegener’s group in Karlsruhe has shown such a cloak with a plate of copper and holes filled with plastic. [[schittny2013]] It works better than for light, because heat has <strong>no</strong> wavelength and does not have to arrive in step. Possible uses: leading heat in electronics past sensitive parts.''', ('heat', 'Lines of equal temperature.', 'Find the conductivity that hides the hole.')),
 ('What Remains', '''
Can one protect a town from <strong>earthquakes</strong>? In 2012 Stéphane Brûlé and colleagues drilled rows of holes five metres deep into the ground near Grenoble and shook the earth in front of them fifty times a second. [[brule2014]] Behind the holes it was distinctly quieter. Real earthquakes swing much more slowly, with much longer waves, for which one would need correspondingly larger structures. Forests have been found to damp some surface waves. A shield for a town is still an idea.

Let us look back. At the beginning there were <strong>great</strong> promises: the perfect lens, the cloak of invisibility. Both are correct as calculations and have so far remained small and narrow as objects. What came of it is less spectacular and more useful: flat lenses in telephones, quiet walls, better antennas, light parts.

And an insight that goes further than any product. Materials are not simply <strong>found</strong>. Within the limits of physics one can <strong>design</strong> them.

If you want to read on: <a href="../series/topological-physics-series.html">Topological Physics and Photonics</a> shows another way of building with waves, and <a href="../series/plasmonics-series.html">Plasmonics</a> tells of light on metal.''', None)]
problems = [
 ('Wavelength', 'How long is a sound wave of 50 Hz in air (343 m/s)?', '6.9 m.'),
 ('Mass law', 'A wall lets through 30 dB less at 500 Hz. How much is it at 125 Hz?', 'Two halvings at 6 dB each: about 18 dB.'),
 ('Weights', 'A mass of 10 g is to resonate at 100 Hz. How stiff must the spring be?', 'k = (2π · 100)² × 0.01 = 3,900 N/m.'),
 ('Pull', 'An auxetic foam with ν = −0.7 is stretched by 10%. How does its width change?', 'It becomes 7% wider.'),
 ('Absorber', 'The loss is three times as large as the radiation. How much is absorbed?', '4 · 3/(1 + 3)² = 75%.'),
 ('Ring', 'Hole with radius 2 cm, outer radius 3 cm. How well must the outer ring conduct compared with the plate?', '(9 + 4)/(9 − 4) = 2.6 times.')]
openq = [('Can deep sound be swallowed over a wide range with little thickness?', 'There is a lower limit for the thickness, similar to that in Part 7. Good designs already come close to it.'), ('Do arrangements of buildings influence earthquakes?', 'Calculations suggest it. Measurements with real strong earthquakes are still lacking.'), ('Can materials learn?', 'Structures that adapt to loads or calculate by themselves are a new subject.')]
tryit = [('Bottle resonator.', 'Blow across a bottle. This note is the one that it would also swallow best.'), ('Fold an auxetic.', 'Look for instructions for the Miura fold and pull on the paper. It gets larger in both directions.'), ('Cork and rubber.', 'Try to push a rubber stopper and a cork into a bottle. What does Poisson’s ratio have to do with it?'), ('Through the wall.', 'Play music in the next room. Which instruments do you still hear with the door closed?')]
myths = [('Metamaterials are about light.', 'The idea holds for sound, heat, forces and ground tremors as well.'), ('Every material becomes thinner when pulled.', 'Auxetic ones get thicker.'), ('The more loss, the better the absorber.', 'Loss and radiation must balance.'), ('Towns can now be shielded from earthquakes.', 'There have been field tests, nothing more.')]
keys = ['The recipe of metamaterials holds for all waves and for flows.', 'Small resonators can stop deep sound in a narrow range.', 'Cells bent inwards make a material thicker when pulled.', 'A thin layer swallows everything if loss and radiation are equal.', 'Heat can be led round a hole so that nobody notices.']
quiz_intro = 'The last ten questions of the series.'
people = [
 ('Ping Sheng', 'Hong Kong', 'Locally resonant sound materials (2000)', 'Later built thin membranes with small weights.'),
 ('Roderic Lakes', 'United States', 'Auxetic foam (1987)', 'Made the first of it from ordinary polyurethane foam.'),
 ('Martin Wegener', 'Germany', 'Cloaks for heat, sound and light', 'Also prints mechanical metamaterials.'),
 ('Stéphane Brûlé', 'France', 'Seismic field test (2012)', 'An engineer with a ground engineering company.')]
REFS = {
 'liu2000': ref('Liu, Z. et al.', 2000, 'Locally resonant sonic materials', '<em>Science</em>, 289: 1734–1736.'),
 'lakes1987': ref('Lakes, R.', 1987, 'Foam structures with a negative Poisson’s ratio', '<em>Science</em>, 235: 1038–1040.'),
 'landy2008': ref('Landy, N. I. et al.', 2008, 'Perfect metamaterial absorber', '<em>Physical Review Letters</em>, 100: 207402.'),
 'schittny2013': ref('Schittny, R., Kadic, M., Guenneau, S. &amp; Wegener, M.', 2013, 'Experiments on transformation thermodynamics: molding the flow of heat', '<em>Physical Review Letters</em>, 110: 195901.'),
 'brule2014': ref('Brûlé, S., Javelaud, E. H., Enoch, S. &amp; Guenneau, S.', 2014, 'Experiments on seismic metamaterials: molding surface waves', '<em>Physical Review Letters</em>, 112: 133901.')}
glossary = [
 G('Mass law', 'The rule that a wall stops sound better the heavier it is and the higher the note.'),
 G('Auxetic material', 'A material that becomes thicker when it is pulled.', 'auxetic', 'auxetic materials'),
 G('Critical coupling', 'The balance of inner loss and radiation at which a resonator swallows a wave completely.')]
