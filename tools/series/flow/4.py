title = 'The Number That Decides'
summary = 'A bacterium swims through something like tar, a whale through something like nothing. One single number says which world you live in, and lets a toy ship stand in for a real one.'
stand = 'Stop swimming and you glide on for a metre or two. A bacterium that stops is at rest before it has moved the width of an atom. Both are in water.'
tags = ['fluids', 'Reynolds number', 'drag', 'biology']
glance = (
 'how inertia and friction share out the world between them, what the Reynolds number says, why a scallop could not swim if it were tiny, how models stand in for aircraft, and why golf balls have dimples.',
 'Parts 2 and 3: friction and inertia, each by itself.',
 'four interactive figures: a map of swimmers and flyers, a contest in coasting, a model in the wind tunnel and the drag of a ball, plus six worked problems.')
sections = [
 ('Two Kinds of Water', '''
A swimmer pushes off from the wall and glides. For two or three metres nothing more is needed. The body has <strong>inertia</strong>, and the water only slowly takes it away.

A bacterium lives in the same water. But if its little propeller stops, it stands still. Not soon, but at once: after a path shorter than the diameter of an <strong>atom</strong>. For it, inertia simply does not exist. It lives in a world of pure friction. To feel what it feels, you would have to swim in a pool full of something almost as thick as pitch, and move your arms no faster than the hand of a clock.

So water is not simply “thin”. It is thin for the big and the quick, and thick for the small and the slow. In between there must be a border, and a measure that says on which side of it one stands.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a paradox to a robot scallop, 1752 to 2014.', 'The points are in order but not to scale.')),
 ('A Thread of Ink', '''
In 1883 Osborne Reynolds let water run through a glass tube in Manchester and fed a fine thread of dye into the middle. [[reynolds1883]] When the water ran slowly, the thread remained straight as a hair along the whole tube. When he opened the tap further, it suddenly began to flicker, broke up and coloured everything.

Reynolds varied the speed, the width of the tube and the temperature, and with it the viscosity. He found that none of these matters by itself. What matters is only one combination of them:

<strong>Reynolds number = speed × size × density / viscosity</strong>

It compares inertia with friction. It has no unit. It does not matter whether one measures in feet or metres. In a tube the calm ends at about <strong>2,000</strong>. If two flows have the same shape and the same Reynolds number, then they look the same, apart from the scale. A drop of honey can behave like a glacier, and a mosquito in the air like a grain in the water.''', ('world', 'Who lives where?', 'Pick an animal or a machine, or make your own from size and speed.')),
 ('Life in Syrup', '''
In 1976 the physicist Edward Purcell gave a talk with the title “Life at low Reynolds number”. [[purcell1977]] It became famous, not least because of one sentence: a scallop could not swim there.

A scallop opens its shell slowly and snaps it shut. The jet drives it forwards. In our world this works, because fast and slow are two different things. In the world of pure friction, however, only the <strong>path</strong> counts, not the haste. What the shell gains in closing it loses in opening. Whoever only moves back and forth stays where they are.

Bacteria know a way out. They have a <strong>corkscrew</strong>, driven by the smallest rotary motor in nature. A screw does not go back and forth, it goes round, and so it has a direction. Sperm cells send waves along their tails. In 2014 researchers built a scallop smaller than a millimetre that swam in spite of everything, but only in a liquid that thickens when sheared. [[qiu2014]] In water it would have remained on the spot.''', ('coast', 'Who glides farthest?', 'A ball as heavy as water is let go at full speed. How far does it get before friction has used up its momentum?')),
 ('The Trick with the Model', '''
How does one learn whether a ship will be fast enough before it is built? One builds a small one. But a model is useful only if the water treats it like the original. For friction this means: the <strong>same Reynolds number</strong>.

That is awkward. A model ten times smaller has to be ten times as fast. For an airliner this would mean flying far above the speed of sound, where quite different laws apply. So engineers change the air. They compress it to several atmospheres or cool it with liquid nitrogen until it is dense and thin-flowing at once.

For ships there is a second difficulty. They make <strong>waves</strong>, and for waves another number counts, named after William Froude. A small model must then move <strong>more slowly</strong> than the original. Both cannot be satisfied at the same time. Froude, who had a towing tank built in Torquay around 1871, found the way out: he measured the waves on the model and calculated the friction separately. It is still done this way.''', ('model', 'In the wind tunnel.', 'How fast must the air be for the model to be a true likeness?')),
 ('Resistance', '''
In 1752 Jean le Rond d’Alembert calculated the resistance of a body in a fluid without friction. The result was <strong>zero</strong>. He left the “singular paradox” to later mathematicians. Anyone who has held a hand out of a car window knows that something is wrong here.

For the small and slow the answer is Stokes’s friction. The resistance grows with the speed. For the large and fast it grows with the <strong>square</strong> of the speed. Here the body has to push fluid out of the way, and behind it remains a broad wake full of eddies, in which the pressure is low. It sucks the body back.

What a surprise, then, that a ball can have <strong>less</strong> resistance at higher speed. At a Reynolds number of about 300,000 the drag of a smooth ball suddenly falls to less than a third. [[achenbach1972]] If one makes the ball rough, this happens much sooner. That is why golf balls have <strong>dimples</strong>. With a smooth ball even good players would drive only about half as far.''', ('drag', 'The drag of a ball.', 'Move from the world of syrup to the world of gales. Then try the dimples.')),
 ('The Thin Skin', '''
Why do roughness and speed help? The key was found by Ludwig Prandtl in 1904, in a lecture of ten minutes. [[anderson2005]] Even in air or water, he said, friction is never quite absent. But it withdraws into a thin skin directly at the surface, the <strong>boundary layer</strong>. In it the speed rises from zero to its full value. On the wing of an airliner it is only a few millimetres to a few centimetres thick.

Outside this skin one may calculate as if there were no friction. Inside it, everything is decided. Behind the thickest part of the ball the fluid must flow against rising pressure. The tired layer at the wall has no strength for this. It comes to a stop and <strong>separates</strong>, and the broad wake arises.

If the layer becomes turbulent, however, it is stirred through and gets fresh momentum from outside. It holds on for longer, and the wake becomes narrower. That is the secret of the dimples: a little disorder in the skin saves a great deal of disorder behind. With this idea Prandtl reconciled the mathematicians with the engineers.''', None),
 ('A Border with Eddies', '''
The Reynolds number does not say how a flow looks. It says when two of them look <strong>alike</strong>. But it shows a pattern. At one the fluid creeps smoothly round every obstacle. At a few tens eddies settle behind it. From about 50 they come loose, and the wake begins to swing. At thousands and millions it boils.

What are these eddies, which appear everywhere as soon as friction loses its grip? They are remarkably tough. They wander, attract one another, dance around each other, tie themselves into rings. They hum in the wires and can shake a chimney to pieces.

They deserve a part of their own.''', None)]
problems = [
 ('On the way to work', 'You walk at 1.5 m/s and are 0.4 m wide. What is your Reynolds number in air (ν = 1.5 × 10⁻⁵ m²/s)?', '1.5 × 0.4/(1.5 × 10⁻⁵) = 40,000. A wake full of eddies follows you.'),
 ('The bacterium', 'It is 2 µm long and swims at 30 µm/s in water (ν = 10⁻⁶ m²/s). Its Reynolds number?', '2 × 10⁻⁶ × 3 × 10⁻⁵/10⁻⁶ = 0.00006.'),
 ('A swimming pool for you', 'How viscous would a pool have to be for you (1.8 m, 1.5 m/s) to have the Reynolds number of that bacterium?', 'ν = 1.8 × 1.5/0.00006 = 45,000 m²/s. With the density of water that is 4.5 × 10⁷ Pa·s, about a fifth of the viscosity of pitch.'),
 ('The model', 'A car drives at 30 m/s. A model on a scale of 1:4 stands in the wind tunnel in ordinary air. What speed is needed?', '4 × 30 = 120 m/s, or 430 km/h. This just about works.'),
 ('The cyclist', 'At 10 m/s, with drag area 0.3 m² and air of 1.2 kg/m³: what force, and what power? And at 20 m/s?', '½ × 1.2 × 0.3 × 100 = 18 newtons, times 10 m/s is 180 watts. At twice the speed: 72 newtons and 1,440 watts, eight times as much.'),
 ('The skydiver', 'A person of 80 kg with a drag area of 0.7 m² falls through air of 1.2 kg/m³. How fast do they become?', 'Weight = drag: v = √(2 × 785/(1.2 × 0.7)) = 43 m/s, about 155 km/h.')]
openq = [('Exactly 2,000?', 'When calm flow in a pipe breaks down depends on disturbances. The question kept researchers busy for more than a century. More in Part 9.'), ('Swimming in crowds.', 'Dense swarms of bacteria can make a fluid flow more easily than water alone. How far can this be used?'), ('Skin of a shark.', 'Fine grooves reduce friction in the laboratory by a few per cent. How much the shark itself gains is disputed.')]
tryit = [('Find your twin.', 'In Figure 3, set your own size and speed. Which animal in air has the same Reynolds number?'), ('How small is small?', 'In Figure 4, find the size at which a swimmer glides just one length of its body.'), ('Cool the tunnel.', 'In Figure 5, choose the airliner and compare ordinary air with cold, dense nitrogen.'), ('Smooth or dimpled?', 'In Figure 6, find the range in which the dimples help.')]
myths = [('Water is a thin fluid.', 'For a bacterium it is as thick as pitch would be for you.'), ('A smooth surface always has the least drag.', 'A ball with dimples flies much farther, because its wake is narrower.'), ('A model only has to look like the original.', 'It must also have the same Reynolds number, or the flow will be a different one.'), ('Friction can be neglected in air.', 'Only outside the boundary layer. Without friction there would be no drag at all.')]
keys = ['The Reynolds number compares inertia with friction: speed × size × density / viscosity.', 'Flows of the same shape and the same Reynolds number look the same.', 'At small Reynolds numbers only the path counts. To swim there, one must not simply go back and forth.', 'At large Reynolds numbers drag grows with the square of the speed.', 'Friction withdraws into a thin boundary layer, and there it is decided how wide the wake becomes.']
quiz_intro = 'Ten quick questions on the number that decides.'
people = [
 ('Osborne Reynolds', '1842–1912<br>Great Britain', 'The thread of ink (1883)', 'One of the first professors of engineering in England.'),
 ('William Froude', '1810–1879<br>Great Britain', 'Testing with ship models', 'Showed how to translate from the small to the large.'),
 ('Ludwig Prandtl', '1875–1953<br>Germany', 'The boundary layer (1904)', 'His institute in Göttingen shaped the whole science of flow.'),
 ('Edward Purcell', '1912–1997<br>United States', 'Life at low Reynolds number (1977)', 'Received the Nobel Prize for something quite different, magnetic resonance.')]
REFS = {
 'reynolds1883': ref('Reynolds, O.', 1883, 'An experimental investigation of the circumstances which determine whether the motion of water shall be direct or sinuous', '<em>Philosophical Transactions of the Royal Society</em>, 174: 935–982.'),
 'purcell1977': ref('Purcell, E. M.', 1977, 'Life at low Reynolds number', '<em>American Journal of Physics</em>, 45: 3–11.'),
 'qiu2014': ref('Qiu, T., Lee, T.-C., Mark, A. G. <em>et al.</em>', 2014, 'Swimming by reciprocal motion at low Reynolds number', '<em>Nature Communications</em>, 5: 5119.'),
 'achenbach1972': ref('Achenbach, E.', 1972, 'Experiments on the flow past spheres at very high Reynolds numbers', '<em>Journal of Fluid Mechanics</em>, 54: 565–575.'),
 'anderson2005': ref('Anderson, J. D.', 2005, 'Ludwig Prandtl’s boundary layer', '<em>Physics Today</em>, 58(12): 42–48.')}
glossary = [
 G('Reynolds number', 'Speed × size × density / viscosity. It compares inertia with friction and decides what a flow looks like.', 'Reynolds numbers'),
 G('Boundary layer', 'The thin layer at a surface in which a fluid rises from rest to its full speed, and in which friction matters.', 'boundary layers'),
 G('Drag', 'The force with which a fluid holds back a body that moves through it.'),
 G('Scallop theorem', 'Where friction rules completely, a swimmer that only repeats a motion back and forth does not get anywhere.')]
