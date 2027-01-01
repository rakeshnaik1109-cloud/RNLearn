title = 'Light That Cannot Turn Back'
summary = 'Microwaves that flow round a metal obstacle as if it were not there, coiled glass fibres, and rings of silicon. How the idea of the quantum Hall effect was transferred to light.'
stand = 'In 2009 a group at MIT pushed a metal plate into the path of a microwave. None of it came back. It simply went round.'
tags = ['topology', 'photonics', 'light', 'waveguides', 'topological physics']
glance = (
 'why light in a crystal can behave like electrons, how one makes a magnet for light, which tricks replace it on a chip, and what this protection is good for and what not.',
 'Part 5. Knowing what a waveguide is helps.',
 'four interactive figures: a light wave on a lattice, rings with a detour, coiled waveguides and a comparison of two delay lines, plus six worked problems.')
sections = [
 ('A Bold Idea', '''
In a regular crystal of glass and air, light has <strong>bands and gaps</strong> just like electrons in a solid. It is called a photonic crystal. So does light too have Chern numbers?

Duncan Haldane and Srinivas Raghu asked this in the mid-2000s and answered yes. [[haldane2008]] Nothing in the argument needs electrons. No charge, no Pauli principle, only <strong>waves in a periodic structure</strong>. There would have to be edges along which light runs in only one direction.

That would be worth a great deal. In every optical chip light is scattered back at rough walls and bends. It disturbs lasers and limits how tightly one can lay the lines. The article appeared in 2008. A year later the experiment was there.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From an idea to a chip.', 'The points are in order but not to scale.')),
 ('Round the Obstacle', '''
Zheng Wang, Yidong Chong, John Joannopoulos and Marin Soljačić built a lattice of small rods of <strong>ferrite</strong>, a magnetic ceramic, and put it in a strong magnet. In ferrite, microwaves feel a difference between clockwise and anticlockwise. That is enough to give a band a Chern number.

They fed a wave in at the edge. It ran in <strong>one</strong> direction. In the other it was weaker by a factor of up to a hundred thousand. Then they pushed in a metal plate that would have stopped any ordinary waveguide completely. The wave flowed round it and went on. [[wang2009]]

In the figure you can repeat this on a lattice in which the light hops from place to place. It is a real calculation, step by step in time. Switch the “magnet” off, and the same wave spreads in all directions.''', ('flow', 'A wave at the edge.', 'Let time run, put in an obstacle, and switch the magnet off.')),
 ('Rings with a Detour', '''
Ferrites do not work for visible or infrared light: at such high frequencies their magnetism is far too weak. So another trick is needed.

Mohammad Hafezi and colleagues used small <strong>rings</strong> of silicon in which light runs round. Between every two lies a third ring as a coupler. If you shift this coupler a little, the way <strong>there</strong> is longer than the way <strong>back</strong>. In going once round four rings, light collects an extra phase: precisely what an electron collects in a magnetic field. [[hafezi2013]] An artificial magnetic field, made of nothing but a detour of a few dozen nanometres.

There is a catch. Light going round the rings the <strong>other way</strong> sees the opposite field. So there are two one-way roads in opposite directions, as with the spins in <a href="insulators-with-metal-edges.html">Part 6</a>. And if a flaw turns the light round within a ring, it changes roads. The protection is good, but not complete.''', ('rings', 'A detour as a magnet.', 'Shift the coupling rings and choose the wavelength.')),
 ('Coiled Glass', '''
Another way uses <strong>time</strong>, or rather the direction in which the light travels. Mikael Rechtsman, Alexander Szameit, Mordechai Segev and others wrote hundreds of waveguides into glass with a laser, arranged as in a honeycomb. And each one is <strong>coiled</strong> like a corkscrew. [[rechtsman2013]]

Look along the axis and take the distance as time. Then the light sees a lattice that is moving in circles. For a passenger on it, this is a <strong>rotating force</strong>, and it opens a gap with a Chern number. Light at the edge ran round corners and past missing waveguides.

Here nothing is magnetic at all. The direction is given by the sense of the coil. The same principle, a system shaken in a cycle, was soon used with cold atoms and with sound.''', ('coil', 'Waveguides like corkscrews.', 'Change the radius of the coil.')),
 ('Is It Worth It?', '''
An honest comparison. An ordinary waveguide on a chip loses little light and is far smaller than any topological one. For a straight line nobody needs topology.

It is different if one sends light through <strong>many</strong> coupled resonators, for instance in order to <strong>delay</strong> it. No two rings are quite alike: a deviation of one nanometre in width already shifts the resonance. In an ordinary chain light is thrown back and forth, and the longer the chain, the more a matter of luck it becomes what comes out. At a topological edge it has no choice but to go on. In measurements on many chips the delay at the edge was far more <strong>predictable</strong>. [[mittal2014]]

But: <strong>losses</strong> are not prevented. Light that is absorbed or radiated upwards is gone. Topology protects against going back, not against disappearing.''', ('luck', 'Two hundred chips.', 'Change length and unevenness and compare.')),
 ('The Toolbox', '''
Since then the field has grown quickly. Instead of magnets one uses shifted holes in silicon, twisted polarisation, or the two “valleys” of a honeycomb. Frequencies or colours can serve as an <strong>additional direction</strong>, so that one can study four-dimensional physics on a table. Bound states at corners have been found.

Not every “topological” waveguide is protected like the one of 2009. Without a magnet or a modulation in time, light can always run <strong>backwards</strong> as well. That follows from a theorem as old as electromagnetism: reciprocity. Good articles say so.

But light can do something that electrons cannot: it can be <strong>amplified</strong>. What happens if you put gain into an edge? On to <a href="topological-lasers.html">Part 8</a>.''', None)]
problems = [
 ('Weaker', 'A wave is weaker backwards by a factor of 100,000. How much is that in decibels?', '10 × log₁₀(100,000) = 50 dB.'),
 ('A detour', 'Light of 1,550 nm wavelength runs in silicon with an effective index of 2.4. What detour gives a phase of π/2?', 'λ/(4n) = 1,550/9.6 = 161 nm.'),
 ('Out of step', 'The resonance of a ring at 1,550 nm shifts by about 1 nm per nanometre of width. The line is 0.1 nm wide. How accurate must the width be?', 'About a tenth of a nanometre, less than one atom.'),
 ('Losses', 'A topological edge with 40 rings loses 0.1 dB per ring. How much light comes out?', '4 dB: about 40%.'),
 ('Corkscrew', 'A coil has a pitch of 1 cm and a radius of 8 µm. How steep is the path?', '2π × 8 µm/10 mm = 0.005, or 0.3°.'),
 ('Gap', 'In a gap of 2 GHz at 10 GHz, how much may a rod deviate in its resonance before the protection suffers?', 'As a rule of thumb by less than half the gap, 1 GHz, or 10%.')]
openq = [('Can light get true one-way roads on a chip?', 'Magnetic garnets and fast modulators are being tested. Strong effects with small losses are still missing.'), ('What happens when light influences light?', 'With strong nonlinearity solitons appear that circle inside or at the edge. There is no general theory.'), ('Will there be a product?', 'Possibly in delay lines, couplers and lasers. So far classical designs are usually smaller and simpler.')]
tryit = [('Let time run.', 'In Figure 3 follow the front of the wave. What does it do at the corners?'), ('Look for the backward way.', 'In the same figure put in the obstacle, and then switch the magnet off. Where does the light go?'), ('One-way on the table.', 'Look at how an optical isolator works: it uses a magnet and polarisation.'), ('Read critically.', 'Look up a news item on topological photonics. Does it say what the light is protected against?')]
myths = [('Topological waveguides have no losses.', 'Light can still be absorbed or radiated away.'), ('Only magnets make one-way roads for light.', 'Modulation in time can do it as well. What is static and non-magnetic cannot.'), ('Every sharp bend needs topology.', 'Well-designed ordinary waveguides have very small bending losses too.'), ('Photons have a charge that the field acts on.', 'They have none. The artificial field is a phase gained on the way.')]
keys = ['Chern numbers belong to waves, not to electrons.', 'With magnetic rods microwaves run in one direction only.', 'Detours or coils can imitate a magnetic field.', 'Without a magnet or modulation the backward road always exists.', 'Topology protects against turning back, not against loss.']
quiz_intro = 'Ten quick questions on light at the edge.'
people = [
 ('Marin Soljačić', 'Croatia, United States', 'One-way road for microwaves (2009)', 'Also known for wireless transmission of power.'),
 ('John Joannopoulos', '1947–2025<br>United States', 'Photonic crystals, one-way road (2009)', 'Wrote the standard textbook on photonic crystals.'),
 ('Mohammad Hafezi', 'Iran, United States', 'Rings of silicon (2011, 2013)', 'Brought the idea onto a chip.'),
 ('Mordechai Segev', 'Romania, Israel', 'Coiled waveguides (2013)', 'Pioneer of optical solitons.')]
REFS = {
 'haldane2008': ref('Haldane, F. D. M. &amp; Raghu, S.', 2008, 'Possible realization of directional optical waveguides in photonic crystals with broken time-reversal symmetry', '<em>Physical Review Letters</em>, 100: 013904.'),
 'wang2009': ref('Wang, Z., Chong, Y., Joannopoulos, J. D. &amp; Soljačić, M.', 2009, 'Observation of unidirectional backscattering-immune topological electromagnetic states', '<em>Nature</em>, 461: 772–775.'),
 'hafezi2013': ref('Hafezi, M., Mittal, S., Fan, J., Migdall, A. &amp; Taylor, J. M.', 2013, 'Imaging topological edge states in silicon photonics', '<em>Nature Photonics</em>, 7: 1001–1005.'),
 'rechtsman2013': ref('Rechtsman, M. C. et al.', 2013, 'Photonic Floquet topological insulators', '<em>Nature</em>, 496: 196–200.'),
 'mittal2014': ref('Mittal, S. et al.', 2014, 'Topologically robust transport of photons in a synthetic gauge field', '<em>Physical Review Letters</em>, 113: 087403.')}
glossary = [
 G('Topological photonics', 'The study of light in structures whose bands carry topological numbers.'),
 G('Synthetic gauge field', 'An artificial magnetic field for neutral particles or light, made by a phase gained on the way.', 'artificial magnetic field'),
 G('Floquet topological insulator', 'A system that becomes topological only through a periodic change in time.', 'Floquet topological insulators')]
