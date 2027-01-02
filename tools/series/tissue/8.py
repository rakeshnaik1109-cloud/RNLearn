title = 'Fingers Made of Light'
summary = 'Light pushes, and at a focus it even pulls. Optical tweezers hold beads and bacteria without touching them, weigh the force of a single molecular motor and stretch one strand of DNA.'
stand = 'In your cells a protein walks along a rail, step by step, eight millionths of a millimetre at a time. How do we know? Somebody held on to its load with a beam of light and felt it tug.'
tags = ['biophotonics', 'optical tweezers', 'forces', 'molecular motors', 'DNA']
glance = (
 'why a focus of light holds a bead, how one weighs forces with the help of trembling, how one sees a molecule walk, and what it feels like to stretch DNA.',
 'Part 1. Force and energy from school.',
 'four interactive figures: a bead in the trap, a balance made of trembling, a walking molecule and a strand of DNA on a leash, plus six worked problems.')
sections = [
 ('Light Has a Push', '''
Johannes Kepler wondered 400 years ago why the tails of comets point away from the Sun, as if something were blowing. Light really does push. Each photon carries <strong>momentum</strong>, and whoever swallows or deflects it gets a tiny shove.

How tiny? A laser pointer pushes with a few <strong>piconewtons</strong>, millionths of a millionth of a newton. You will never feel that. But a bacterium weighs only about a picogram, and the forces between the machines of a cell are of exactly <strong>this</strong> size. For them light is a strong hand.

Arthur Ashkin at Bell Laboratories in the United States worked on this for years. In 1986, with Joseph Dziedzic, John Bjorkholm and Steven Chu, a single strongly focused beam <strong>held</strong> a glass bead in water. [[ashkin1986]] A year later Ashkin and Dziedzic caught living bacteria, and in infrared light they even divided inside the trap. For these <strong>optical tweezers</strong> Ashkin received half of the Nobel Prize in Physics in 2018, at the age of 96.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From the tails of comets to a walking molecule.', 'The points are in order but not to scale.')),
 ('Why a Focus Holds On', '''
A glass bead in water acts like a <strong>lens</strong>: it bends light. If it bends light to the right, then by the law of action and reaction it is itself pushed to the left.

Now move the bead slightly to the right of the focus. It then bends the light to the right and feels a push to the <strong>left</strong>, back to the focus. If it sits too low, it bundles the light and is lifted. Wherever it goes, it is pulled back, as if by a spring.

Against this works the simple push of the reflected light, which wants to blow the bead along the beam. Only if the light comes together at a very <strong>steep</strong> angle does the pull win. That is why one needs the best microscope lenses.

An air bubble, by the way, flies out: it bends light the <strong>other</strong> way. So the trap holds only what bends light more strongly than water. Fortunately, this applies to almost everything in a cell.''', ('trap', 'Move the bead.', 'Change place, lens and material.')),
 ('A Balance Made of Trembling', '''
How strong is the spring made of light? One cannot hang a weight on it. But the bead itself gives the answer: it <strong>trembles</strong>.

Water molecules hit it from all sides, and it never rests. In a weak trap it trembles widely, in a strong one only a little. A law from the <a href="../series/heat-chance-and-entropy.html">physics of heat</a> says exactly how much: on average each direction gets the same small energy, half of <strong>kT</strong>. So one measures only how far the bead strays, and calculates the stiffness from it. No scale is needed, just a clock and a thermometer.

Once the stiffness is known, the bead is a <strong>force meter</strong>: if it is pulled 50 nanometres out of the centre, one reads the force from it, as on a spring balance. In this way one can measure fractions of a piconewton.''', ('jiggle', 'Weigh with trembling.', 'Change the power of the laser and the number of pictures.')),
 ('Watching a Molecule Walk', '''
In every one of your cells the protein <strong>kinesin</strong> carries loads along thin rails. In 1993 Karel Svoboda, Christoph Schmidt, Bruce Schnapp and Steven Block attached a bead to one of these molecules, held it with light and recorded its position. They found a <strong>staircase</strong>: each step was 8 nanometres, exactly the distance between two building blocks of the rail. [[svoboda1993]]

If the light pulls backwards, kinesin walks more slowly. At about 6 piconewtons it stops. Each step costs one molecule of the fuel <strong>ATP</strong>, which delivers roughly 80 to 100 piconewtons times nanometres. Six piconewtons over eight nanometres are 48. So this motor turns about <strong>half</strong> of its fuel into work, better than any petrol engine.

To see the steps one needs patience: one averages over time so that the trembling disappears. But if one averages for too long, the steps disappear as well. That is why the researchers gave the motor <strong>little fuel</strong>, so that it walked slowly.''', ('step', 'Find the stairs.', 'Change load, fuel and averaging.')),
 ('DNA on a Leash', '''
If one holds a strand of DNA by a bead at each end, one can pull on it. What does one feel? Nothing for a long time: the strand lies crumpled in the water, and one only has to straighten it. Then it becomes rapidly <strong>stiffer</strong>, until it is stretched out.

The strange thing is that the resistance at first does not come from any chemical bond. It comes from <strong>chance</strong>. There are countless ways to lie crumpled and only one to be straight. Heat keeps shaking the strand back into disorder, and this feels like a spring.

A formula with a single length describes it: 50 nanometres, the distance over which DNA stays roughly straight by itself. In 1994 it was found to fit the measurements wonderfully. [[bustamante1994]] In the meantime the same has been done with proteins: one pulls them apart and watches them <strong>fold</strong> again.''', ('pull', 'Pull on DNA.', 'Change the distance and the kind of thread.')),
 ('Not Without Side Effects', '''
A trap needs a hundred milliwatts on a spot of less than a thousandth of a millimetre. That is <strong>millions</strong> of watts per square centimetre. In visible light a bacterium would be dead at once. In the infrared it survives, since hardly anything swallows the light, but even there cells suffer after some minutes, and water warms by about a degree per hundred milliwatts.

Inside a living cell it is also crowded, and nobody knows exactly how strongly the trap pulls on something irregular. So most precise measurements are made with cleaned molecules in a drop of water.

Up to now light has looked, reported and held. The next part turns this side effect into the main thing: light that burns, splits and heals <strong>on purpose</strong>. On to <a href="light-as-medicine.html">Part 9</a>.''', None)]
problems = [
 ('Push', 'A laser of 5 mW is completely swallowed. What force does it exert (F = P/c)?', '0.005/(3 × 10⁸) = 1.7 × 10⁻¹¹ N = 17 pN.'),
 ('Stiffness', 'A bead trembles with a standard deviation of 10 nm. kT = 4.1 pN·nm. How stiff is the trap?', 'k = 4.1/100 = 0.041 pN/nm.'),
 ('Force', 'In this trap the bead is pulled 60 nm out of the centre. What force?', '0.041 × 60 = 2.5 pN.'),
 ('Efficiency', 'Kinesin manages 8 nm against 6 pN. ATP supplies 90 pN·nm. What is the efficiency?', '48/90 = 53%.'),
 ('Speed', 'Kinesin makes 100 steps of 8 nm per second. How long does it need for a nerve 1 m long?', '0.8 µm/s, so 1.25 million seconds: about 14 days.'),
 ('DNA', 'A strand has 48,500 base pairs of 0.34 nm each. How long is it stretched out?', '16.5 µm.')]
openq = [('How do many motors pull together?', 'In the cell several kinds tug at the same load, some in opposite directions. Who wins and why is not fully understood.'), ('Can one measure in the living cell?', 'There are first results with fat droplets that the cell brings along itself. Calibration is the difficult part.'), ('What does force tell a cell?', 'Cells feel whether they are on something hard or soft and behave accordingly. Tweezers help to find the sensors for it.')]
tryit = [('Ball in the air stream.', 'Let a table-tennis ball float above a hair dryer set to cold. Tilt it slightly. The ball comes back: a trap made of air.'), ('Glass ball as a lens.', 'Shine a lamp through a marble and move it sideways. In which direction does the light go?'), ('Chain in a bag.', 'Shake a necklace in a box. Is it ever stretched out by itself? That is the spring of DNA.'), ('Trembling.', 'Watch very diluted milk under a school microscope. The fat droplets never rest.')]
myths = [('Light cannot exert a force, as it has no mass.', 'It carries momentum, and that is enough.'), ('The tweezers grip with two beams.', 'One single, strongly focused beam is enough.'), ('The light holds the DNA itself.', 'Mostly it holds beads that are attached to it.'), ('Molecules walk smoothly.', 'They go in steps and tremble strongly all the while.')]
keys = ['Light carries momentum and pushes with piconewtons.', 'A strongly focused beam draws in everything that bends light more strongly than water.', 'From the trembling of a bead one works out how stiff the trap is.', 'Kinesin walks in steps of 8 nanometres and stops at about 6 piconewtons.', 'DNA resists stretching because heat keeps crumpling it.']
quiz_intro = 'Ten quick questions on fingers of light.'
people = [
 ('Arthur Ashkin', '1922–2020<br>United States', 'Optical tweezers (1970–1986)', 'Nobel Prize 2018, at that time the oldest person ever to receive one.'),
 ('Steven Block', 'United States', 'The steps of kinesin (1993)', 'Turned the tweezers into a precise measuring tool for molecules.'),
 ('Carlos Bustamante', 'Peru and United States', 'The elasticity of DNA (1994)', 'Pulled on single molecules with magnets, flow and light.'),
 ('Steven Chu', 'United States', 'Traps for beads and for atoms', 'Took part in the work of 1986. Nobel Prize 1997 for cooling atoms with light.')]
REFS = {
 'ashkin1986': ref('Ashkin, A., Dziedzic, J. M., Bjorkholm, J. E. &amp; Chu, S.', 1986, 'Observation of a single-beam gradient force optical trap for dielectric particles', '<em>Optics Letters</em>, 11: 288–290.'),
 'svoboda1993': ref('Svoboda, K., Schmidt, C. F., Schnapp, B. J. &amp; Block, S. M.', 1993, 'Direct observation of kinesin stepping by optical trapping interferometry', '<em>Nature</em>, 365: 721–727.'),
 'bustamante1994': ref('Bustamante, C., Marko, J. F., Siggia, E. D. &amp; Smith, S.', 1994, 'Entropic elasticity of λ-phage DNA', '<em>Science</em>, 265: 1599–1600.')}
glossary = [
 G('Optical tweezers', 'A strongly focused laser beam that holds small transparent things at its focus without touching them.', 'optical trap'),
 G('Trap stiffness', 'How strongly optical tweezers pull back for each nanometre of displacement, like the constant of a spring.'),
 G('Worm-like chain', 'A model for thread-like molecules that bend gently everywhere. One length, over which the thread stays roughly straight, describes it.')]
