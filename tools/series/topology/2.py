title = 'The Turn That Stays'
summary = 'Carry an arrow round the globe without ever turning it, and it comes home turned. From Foucault’s pendulum to light and electrons: the geometric phase, explained with your own arm.'
stand = 'Stretch out your arm, thumb up. Move it in three simple steps without twisting it, back to where it was. The thumb now points somewhere else. Who turned it?'
tags = ['topology', 'quantum physics', 'polarisation', 'geometry', 'topological physics']
glance = (
 'what the geometric phase is, why Foucault’s pendulum needs more than a day, how light can be delayed by a mere detour, and why an electron in graphene comes back with the wrong sign.',
 'Part 1. Knowing that waves have a phase helps.',
 'four interactive figures: an arrow on a globe, Foucault’s pendulum, a loop of polarisations and a walk round a crossing, plus six worked problems.')
sections = [
 ('An Experiment with Your Arm', '''
Arm down at your side, palm to your leg, thumb forward. Raise the arm <strong>forwards</strong> to shoulder height: the thumb points up. Now swing it out to the <strong>side</strong>, without twisting. Then lower it to your side. The thumb no longer points forward but <strong>away</strong> from your body. It has turned by 90°.

At no moment did you twist the arm. The turn comes from the <strong>route</strong>. Your hand has travelled over a part of a ball, an eighth of it, and the surface is curved.

This is the key thought of this part: if something is moved round a loop and never turned <em>on the way</em>, it can still come back <em>turned</em>. The angle depends neither on the speed nor on the time, only on the <strong>area</strong> enclosed on the ball. That is why one speaks of a <strong>geometric</strong> angle.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('An idea discovered several times.', 'The points are in order but not to scale.')),
 ('Round the Globe', '''
Start at the North Pole with an arrow. Walk down to the equator, along it for a quarter, and back to the pole. Keep the arrow always as <strong>parallel</strong> as the surface allows. At the pole it points 90° away from where it began.

The rule is simple. The angle equals the <strong>solid angle</strong> of the area enclosed, the share of the sphere as seen from the centre. A quarter of the northern hemisphere is an eighth of the sphere: 4π/8 = π/2, or 90°. On a flat table it would be zero, whatever the route.

Mathematicians say <strong>parallel transport</strong>, and the curvature of the surface measures how much an arrow turns on a tiny loop. In Part 1 the total curvature was a whole number. Here we see what it does along the way.''', ('globe', 'Carry the arrow.', 'Choose the route and walk.')),
 ('The Pendulum in the Panthéon', '''
In 1851 Léon Foucault hung a 28-kilogram ball on a wire 67 metres long in the Panthéon in Paris. The plane in which it swung turned slowly: proof that the Earth rotates. But a full turn did not take a day. In Paris it takes <strong>almost 32 hours</strong>.

Why? After 24 hours the pendulum has returned to the same place in space, carried round a circle of latitude. It was never pushed sideways. So its direction was transported <strong>in parallel</strong>, round a loop on a ball. It comes back turned by the area enclosed: 360° × (1 − sin of the latitude). In Paris that leaves a quarter of a turn missing.

At the pole the pendulum takes a day. At the equator it does not turn at all.''', ('foucault', 'The swing plane at different places.', 'Choose the latitude and let hours pass.')),
 ('Light on a Detour', '''
The <strong>polarisation</strong> of light can also be drawn on a ball, the Poincaré sphere: left and right circular at the poles, all directions of linear polarisation round the equator. Every filter and every wave plate is a step on it.

In 1956 the young Shivaramakrishnan Pancharatnam in Bangalore took light round a closed loop on this sphere. It came back with exactly its old polarisation, but its <strong>phase</strong> had shifted: by half the area enclosed. [[pancharatnam1956]] Hardly anyone noticed. In 1984 Michael Berry in Bristol found the same thing for all quantum systems. [[berry1984]] Two years later Akira Tomita and Raymond Chiao measured it in a <strong>coiled glass fibre</strong>: the light turned its polarisation only because of the shape of the coil. [[tomita1986]]

Today flat lenses are built on it. Billions of tiny wave plates, each turned by a slightly different angle, shape a wavefront purely by geometry.''', ('light', 'A loop on the sphere of polarisations.', 'Choose the corners of the route and watch the phase.')),
 ('Round a Crossing', '''
Now for what the rest of the series needs. A quantum system has two levels. Turn two knobs, and at <strong>one</strong> setting the levels touch. Stay away from it, but go once <strong>round</strong> it.

The state follows slowly. When you are back, the knobs are where they were, the energy is the same, and the wave has changed its <strong>sign</strong>. Once round means phase π. Only after two rounds is everything as before. And it does not matter how large the loop is: what counts is whether the crossing lies <strong>inside</strong>. So this is a winding number.

In graphene there are such crossings. When two groups measured it in a magnetic field in 2005, all steps were shifted by <strong>half a step</strong>. [[zhang2005]] That was the sign, made visible.

If the crossing has a small <strong>gap</strong>, the phase is no longer exactly π. It is spread out over the surroundings. This spread-out quantity is called <strong>Berry curvature</strong>. Remember the name.''', ('cross', 'Once round the crossing.', 'Move the loop and open a gap.')),
 ('A Magnet in the Land of Knobs', '''
Physicists like this picture: Berry curvature is like a <strong>magnetic field</strong>, not in real space but in the space of all settings. A loop collects as much phase as field passes through it. The crossings are the sources.

If one adds up the field over a <strong>closed</strong> surface, the result must be a whole number times 2π, just as with Gauss and Bonnet. Otherwise the phase would not fit together at the last seam.

For electrons in a crystal, the “settings” are their wavelengths, and they form a closed doughnut. So every band of a crystal carries a whole number. Does one notice anything of this? In 1980 a physicist in Grenoble saw it on a plotter at night, without knowing what it was. On to <a href="the-quantum-hall-staircase.html">Part 3</a>.''', None)]
problems = [
 ('Eighth of a ball', 'By how much does an arrow turn on a loop round an eighth of the sphere?', '4π/8 = π/2 = 90°.'),
 ('From pole to pole', 'Pole, down the 0° meridian to the other pole, and back along the 60° meridian. What area is that?', '60/360 of the sphere: 4π/6 = 2π/3 = 120°.'),
 ('Foucault in Oslo', 'At 60° north, how long does the swing plane need for a full turn?', '23.9 h/sin 60° = 27.6 hours.'),
 ('Foucault in Kolkata', 'And at 22.6° north?', '23.9 h/sin 22.6° = 62 hours.'),
 ('Light', 'Polarised light runs round a quarter of the Poincaré sphere. What phase does it collect?', 'Half the solid angle: π/2.'),
 ('Twice round', 'What is the geometric phase after two rounds about a crossing?', '2 × π = 2π: as if nothing had happened.')]
openq = [('What does Berry curvature do in real materials?', 'It deflects electrons without any magnet. In many substances this is being measured and compared with theory.'), ('Can one compute with geometric phases?', 'Quantum gates of this kind are insensitive to some errors. They must be slow or clever, and both have a price.'), ('How general is the idea?', 'It appears in swimming microbes, falling cats and the tides. Nobody has drawn up the full list.')]
tryit = [('The arm experiment.', 'Do it in the order given above. Then do it in the opposite order. Which way does the thumb turn?'), ('Arrow on a ball.', 'Draw a large triangle on a ball and slide a matchstick along it without turning it.'), ('The falling cat.', 'Watch a slow-motion film. The cat turns without pushing off from anything, by a loop of body shapes.'), ('Visit a pendulum.', 'Many science museums have a Foucault pendulum. Work out beforehand how far it turns in an hour.')]
myths = [('What returns to its starting point is as it was before.', 'The place is the same, but the direction or phase can differ.'), ('The geometric phase grows with time.', 'It only depends on the route, not on how long it takes.'), ('Foucault’s pendulum turns once a day everywhere.', 'Only at the poles. In Paris it takes almost 32 hours.'), ('This is a purely quantum effect.', 'It occurs with arrows, pendulums and light just the same.')]
keys = ['On a curved surface an arrow comes back turned.', 'The angle equals the solid angle enclosed.', 'Light and quantum states collect half of it as a phase.', 'Once round a crossing means a change of sign.', 'Berry curvature acts like a magnetic field in the space of settings.']
quiz_intro = 'Ten quick questions on loops and turns.'
people = [
 ('Léon Foucault', '1819–1868<br>France', 'The pendulum (1851)', 'Also measured the speed of light in the laboratory.'),
 ('Shivaramakrishnan Pancharatnam', '1934–1969<br>India', 'The phase of polarised light (1956)', 'Aged 22. Nephew of the Nobel laureate C. V. Raman.'),
 ('Michael Berry', 'United Kingdom', 'The geometric phase (1984)', 'Later gave Pancharatnam full credit.'),
 ('Raymond Chiao', 'Hong Kong, United States', 'Light in a coiled fibre (1986)', 'Showed the phase in a simple tabletop experiment.')]
REFS = {
 'pancharatnam1956': ref('Pancharatnam, S.', 1956, 'Generalized theory of interference, and its applications. Part I. Coherent pencils', '<em>Proceedings of the Indian Academy of Sciences A</em>, 44: 247–262.'),
 'berry1984': ref('Berry, M. V.', 1984, 'Quantal phase factors accompanying adiabatic changes', '<em>Proceedings of the Royal Society of London A</em>, 392: 45–57.'),
 'tomita1986': ref('Tomita, A. &amp; Chiao, R. Y.', 1986, 'Observation of Berry’s topological phase by use of an optical fiber', '<em>Physical Review Letters</em>, 57: 937–940.'),
 'zhang2005': ref('Zhang, Y., Tan, Y.-W., Stormer, H. L. &amp; Kim, P.', 2005, 'Experimental observation of the quantum Hall effect and Berry’s phase in graphene', '<em>Nature</em>, 438: 201–204.')}
glossary = [
 G('Geometric phase', 'A change of phase or direction that depends only on the route taken, not on time or speed.', 'Berry phase', 'geometric phases'),
 G('Berry curvature', 'A quantity that says how much geometric phase a state collects on a tiny loop. It acts like a magnetic field in the space of settings.'),
 G('Parallel transport', 'Moving an arrow along a surface without ever turning it on the way.')]
