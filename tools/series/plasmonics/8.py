title = 'Catch, Shine or Burn'
summary = 'A gold particle is an antenna for light. It can make a molecule shine brighter, steer its light or turn everything into heat. That heat kills tumours and writes data on hard drives.'
stand = 'A radio antenna turns waves in the air into currents in a wire. A gold rod a hundred nanometres long does the same with light. But currents in metal have a price, and it is paid in heat.'
tags = ['plasmonics', 'optical antennas', 'fluorescence', 'heat', 'nanotechnology']
glance = (
 'why a lamp shines differently in front of a mirror, how close a molecule should be to gold, how one steers light, and what can be done with the heat.',
 'Parts 1, 3 and 5.',
 'four interactive figures: a molecule before a mirror, the best distance, an antenna with a direction and a ball that heats, plus six worked problems.')
sections = [
 ('An Antenna for Light', '''
An antenna has two tasks. It gathers waves from afar into a small place, or it sends what happens in a small place out into the distance. For radio waves it is as long as a finger or a house. For light it would have to be a few hundred nanometres long, and there metal behaves differently: the electrons are too sluggish to follow at once. That is why an <strong>optical antenna</strong> is shorter than the radio formula says, often only a third of the wavelength or less. Lukas Novotny gave the rule for this in 2007. [[novotny2007]]

In 2005 Peter Mühlschlegel and colleagues in Basel cut gold strips with a tiny gap in the middle, just like a dipole on the roof. When they had the right length, light gathered in the gap so strongly that the gold there glowed white. [[muhlschlegel2005]]

What becomes of the energy once the antenna has caught it? There are three ways: to a molecule, back out as light, or into the metal as heat. This part follows all three.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From one note by Purcell to a hot spot on a disk.', 'The points are in order but not to scale.')),
 ('A Molecule Before a Mirror', '''
An excited molecule waits a few nanoseconds and then sends out a photon. One might think that this is its own affair. In 1946 Edward Purcell showed in half a page that it is not. [[purcell1946]] How quickly it shines depends on the <strong>surroundings</strong>. If these offer the light many ways out, the molecule sheds it sooner.

The simplest example is a mirror. The molecule feels its own reflected wave. If the wave comes back in step, it helps, and the molecule shines faster. If it comes back out of step, it holds back. So the lifetime <strong>rises and falls</strong> with the distance from the mirror, in waves of half a wavelength.

Close to the metal something else begins. Below about 20 nanometres the molecule gives its energy no longer to light but to the electrons in the metal, first to surface plasmons and then to plain heat. The molecule goes out faster and faster, but <strong>no light</strong> comes of it. One says that the metal quenches it.''', ('mirror', 'Life before a mirror.', 'Move the molecule away from the metal. When does it live long, and when does it give out light?')),
 ('The Best Distance', '''
So metal can both help and harm. With a small gold ball this can be seen very clearly. It gathers light, and the molecule is excited more often. This helps the more, the closer it is. At the same time the ball swallows energy, and this harms the more, the closer it is. In between there has to be a <strong>best distance</strong>.

In 2006 Pascal Anger, Palash Bharadwaj and Lukas Novotny put a gold ball on a glass tip and brought it closer and closer to a single molecule. [[anger2006]] At first the molecule became brighter, by up to about ten times. A few nanometres before touching it went dark.

Better antennas do better. Anika Kinkhabwala and colleagues laid molecules in the gap between two gold triangles, a <strong>bow tie</strong>, and found one that shone 1,340 times brighter. [[kinkhabwala2009]] It helps most with <strong>poor</strong> emitters. A dye that already turns every photon into light cannot get better there, only faster. In 2014 molecules between a silver cube and a gold film shone about a thousand times faster than in the open. [[akselrod2014]] That could be useful for quick light sources.''', ('sweet', 'Closer is not always brighter.', 'Bring a molecule closer to a gold ball. Where is it brightest, and what darkens it afterwards?')),
 ('Giving Light a Direction', '''
A molecule shines almost evenly to all sides. The television antennas on old roofs show how to do it better: several rods in a row, one behind as a <strong>reflector</strong>, several in front as <strong>directors</strong>. Hidetsugu Yagi and Shintaro Uda invented this in Japan in the 1920s.

In 2010 Alberto Curto, Niek van Hulst and others in Barcelona built the same out of five gold rods, 830 nanometres long altogether. They fixed a tiny glowing crystal, a quantum dot, at one end of one rod. Its light, otherwise spread out, went to <strong>one side</strong>. [[curto2010]]

How does it work? Every rod is made to swing by the others and sends its own wave. If they are slightly detuned and at the right distance, their waves add up in front and cancel out behind. No single rod does it. It is the phase that counts, the same trick as in the flat lenses of Part 10.''', ('yagi', 'Rods in a row.', 'Add directors and change the spacing. When does most of the light go forward?')),
 ('Heat on a Small Scale', '''
What does not leave as light stays in the metal as heat. For a long time this was considered only a nuisance. But a gold ball is a <strong>stove</strong> 40 nanometres in size that one can switch on from outside with light, wherever it is. [[baffou2013]] The heat fades with distance: at one diameter from the edge only a third is left.

One small stove does little, billions do a lot. In 2003 Leon Hirsch, Naomi Halas, Jennifer West and colleagues sent glass balls with a gold skin into tumours in mice and shone infrared light on them, which passes through tissue. [[hirsch2003]] The tumour became hot, the tissue beside it did not. In a first study with 16 men with prostate cancer, published in 2019, this succeeded in 15 of them without serious damage. [[rastinehad2019]] Larger studies have to show how well it works in the long run.

The second use is in <strong>hard drives</strong>. To pack bits more tightly one needs a magnetic material so stubborn that no writing head can turn it over. So one heats a spot of a few tens of nanometres for less than a billionth of a second, with a plasmonic antenna. In 2009 a group at Seagate showed that it works. [[challener2009]] Since 2024 drives of 30 terabytes and more with this technology have been delivered in large numbers.''', ('heat', 'Small stoves.', 'Heat one gold ball, then a whole drop full of them. Why is the difference so large?')),
 ('The Price of Metal', '''
Heat is also the reason why many dreams remained dreams. Light in a metal wire gets a few dozen micrometres far. An optical computer cannot be built like that. Jacob Khurgin calculated that one cannot simply get round the losses: as soon as the light is squeezed below its natural size, half of its energy has to sit in the <strong>motion of electrons</strong>, and there it is lost within some ten femtoseconds. [[khurgin2015]]

One can try to feed in energy. In 2003 David Bergman and Mark Stockman proposed the <strong>spaser</strong>, a laser for plasmons. [[bergman2003]] In 2009 a group around Mikhail Noginov reported one, a gold ball with a skin full of dye, 44 nanometres in size. [[noginov2009]] How useful it can become is still debated, because it needs so much power.

So one uses plasmons where a short way is enough: at a molecule, on a chip surface, in a spot of heat. And one thing is still missing. Until now we have taken particles one by one. What happens when millions of them stand in rank and file and light can no longer see the individual ones?''', None)]
problems = [
 ('Length of an antenna', 'In a gold rod light has an effective wavelength of 290 nm instead of 800 nm. How long is a half-wave antenna?', '290/2 = 145 nm, instead of the 400 nm that the radio formula gives.'),
 ('Faster', 'A molecule lives 4 ns and in an antenna 0.1 ns. How many photons can it give at most per second?', '1/0.1 ns = 10¹⁰, instead of 2.5 × 10⁸.'),
 ('Who profits?', 'A poor dye makes light of 2% of its excitations. The antenna excites it 50 times more often and raises the yield to 40%. How much brighter is it?', '50 × 40/2 = 1,000 times. A dye with a yield of 100% could have gained at most 50 times.'),
 ('How hot does a ball get?', 'A ball with radius 20 nm absorbs 10 µW. Water conducts heat with 0.6 W/(m K). By how much does its surface warm (ΔT = P/4πκr)?', '10⁻⁵/(4π × 0.6 × 2 × 10⁻⁸) = 66 K.'),
 ('How far does it reach?', 'How warm is it at a distance of 200 nm from the centre?', 'A tenth of that, 6.6 K, for the temperature falls as 1/r.'),
 ('How quickly?', 'Heat spreads over a distance L in about L²/D, with D = 1.4 × 10⁻⁷ m²/s in water. How long does it take for 20 nm and for 1 mm?', '(2 × 10⁻⁸)²/1.4 × 10⁻⁷ = 3 ns. For 1 mm it is 7 seconds.')]
openq = [('Is there a metal without losses?', 'Many have looked. Silver is still among the best in visible light. In the infrared graphene and doped semiconductors help.'), ('Can hot electrons be used?', 'Before the energy becomes heat, some electrons are fast for a short time. They can drive chemical reactions, but how much of the effect is simply warmth is disputed.'), ('What comes of the spaser?', 'Small lasers with metal exist. Whether they find a use depends on how little power they manage with.')]
tryit = [('Look for the longest life.', 'In Figure 3, at what distance does the molecule live longest?'), ('A poor and a good dye.', 'In Figure 4, set the yield to 2% and then to 100%. Who gains more?'), ('Turn it round.', 'In Figure 5, find a spacing at which more light goes backward than forward.'), ('One against many.', 'In Figure 6, heat the drop by 20 degrees. By how much does a single ball in it stick out?')]
myths = [('How long a molecule glows is a fixed property.', 'It depends on what surrounds it. A mirror is enough to change it.'), ('The closer to the metal, the brighter.', 'The last few nanometres quench the light.'), ('An antenna makes light.', 'It only helps to gather it, release it and steer it.'), ('Heat in metal is always waste.', 'In tumours and hard drives it is the purpose.')]
keys = ['Metal particles are antennas for light. They are shorter than the radio formula says.', 'How fast a molecule shines depends on its surroundings. A mirror speeds it up or slows it down.', 'There is a best distance from metal: far enough not to be quenched, close enough to profit.', 'Several rods in a row steer light by their phases.', 'What is not radiated becomes heat. It limits long paths but serves medicine and data storage.']
quiz_intro = 'Ten quick questions on antennas and heat.'
people = [
 ('Edward Purcell', '1912–1997<br>United States', 'Surroundings change the glow (1946)', 'Shared the Nobel Prize in Physics of 1952 for magnetic resonance.'),
 ('Lukas Novotny', 'Switzerland', 'Rules for optical antennas', 'Brought single molecules and single particles together step by step.'),
 ('Naomi Halas', 'United States', 'Nanoshells and heat (2003)', 'Developed balls with a gold skin and brought them into medicine.'),
 ('Mark Stockman', '1947–2020<br>Ukraine, United States', 'The spaser (2003)', 'Thought through how light concentrates on the smallest scale.')]
REFS = {
 'purcell1946': ref('Purcell, E. M.', 1946, 'Spontaneous emission probabilities at radio frequencies', '<em>Physical Review</em>, 69: 681.'),
 'bergman2003': ref('Bergman, D. J. &amp; Stockman, M. I.', 2003, 'Surface plasmon amplification by stimulated emission of radiation: quantum generation of coherent surface plasmons in nanosystems', '<em>Physical Review Letters</em>, 90: 027402.'),
 'hirsch2003': ref('Hirsch, L. R. et al.', 2003, 'Nanoshell-mediated near-infrared thermal therapy of tumors under magnetic resonance guidance', '<em>Proceedings of the National Academy of Sciences</em>, 100: 13549–13554.'),
 'muhlschlegel2005': ref('Mühlschlegel, P., Eisler, H.-J., Martin, O. J. F., Hecht, B. &amp; Pohl, D. W.', 2005, 'Resonant optical antennas', '<em>Science</em>, 308: 1607–1609.'),
 'anger2006': ref('Anger, P., Bharadwaj, P. &amp; Novotny, L.', 2006, 'Enhancement and quenching of single-molecule fluorescence', '<em>Physical Review Letters</em>, 96: 113002.'),
 'novotny2007': ref('Novotny, L.', 2007, 'Effective wavelength scaling for optical antennas', '<em>Physical Review Letters</em>, 98: 266802.'),
 'challener2009': ref('Challener, W. A. et al.', 2009, 'Heat-assisted magnetic recording by a near-field transducer with efficient optical energy transfer', '<em>Nature Photonics</em>, 3: 220–224.'),
 'kinkhabwala2009': ref('Kinkhabwala, A. et al.', 2009, 'Large single-molecule fluorescence enhancements produced by a bowtie nanoantenna', '<em>Nature Photonics</em>, 3: 654–657.'),
 'noginov2009': ref('Noginov, M. A. et al.', 2009, 'Demonstration of a spaser-based nanolaser', '<em>Nature</em>, 460: 1110–1112.'),
 'curto2010': ref('Curto, A. G. et al.', 2010, 'Unidirectional emission of a quantum dot coupled to a nanoantenna', '<em>Science</em>, 329: 930–933.'),
 'baffou2013': ref('Baffou, G. &amp; Quidant, R.', 2013, 'Thermo-plasmonics: using metallic nanostructures as nano-sources of heat', '<em>Laser &amp; Photonics Reviews</em>, 7: 171–187.'),
 'akselrod2014': ref('Akselrod, G. M. et al.', 2014, 'Probing the mechanisms of large Purcell enhancement in plasmonic nanoantennas', '<em>Nature Photonics</em>, 8: 835–840.'),
 'khurgin2015': ref('Khurgin, J. B.', 2015, 'How to deal with the loss in plasmonics and metamaterials', '<em>Nature Nanotechnology</em>, 10: 2–6.'),
 'rastinehad2019': ref('Rastinehad, A. R. et al.', 2019, 'Gold nanoshell-localized photothermal ablation of prostate tumors in a clinical pilot device study', '<em>Proceedings of the National Academy of Sciences</em>, 116: 18590–18596.')}
glossary = [
 G('Quenching', 'The loss of a molecule’s light because its energy goes elsewhere, for example into nearby metal.', 'fluorescence quenching', 'quenches', 'quenched'),
 G('Spaser', 'A source like a laser that builds up plasmons instead of a beam of light.', 'spasers'),
 G('Heat-assisted magnetic recording', 'Writing data on a hard drive while a tiny spot is heated for less than a billionth of a second.', 'HAMR')]
