title = 'The Riddle of Turbulence'
summary = 'Smoke rises straight, then suddenly tatters. The equations have been known for two hundred years, and still nobody can solve this. What we do know: big whirls feed small ones, and how.'
stand = 'A tap turned on a little runs as clear as glass. Turn it a bit further, and it becomes white, rough and loud. The water is the same. What has happened to it?'
tags = ['fluids', 'turbulence', 'computation', 'physics']
glance = (
 'how a calm flow in a pipe breaks down, how energy wanders from large whirls to small ones, why without turbulence your coffee would take weeks to mix, what it costs to calculate it, and what the million dollars are for.',
 'Parts 4 and 5: the Reynolds number and vortices.',
 'four interactive figures: puffs in a pipe, the cascade of whirls, a contest in mixing and a bill from the computer, plus six worked problems.')
sections = [
 ('The Last Riddle of the Everyday World', '''
The smoke of a blown-out candle rises like a thread. A hand’s breadth up it begins to sway, and then it breaks up into a tangle of curls. No two moments are alike, and no photograph can be repeated.

This is <strong>turbulence</strong>, and it is not the exception but the rule. The wind is turbulent, rivers are, the air in the room, the Sun, the blood in the great artery for part of every heartbeat. What is rare is the calm.

Our equations go back to Navier and Stokes in the first half of the nineteenth century. They fit on one line. As far as we can tell they contain everything about turbulence. And yet nobody can say from them how much water will flow through a rough pipe. There is an old story about a famous physicist who wanted to ask God two things, why relativity and why turbulence, and who expected an answer only to the first. It is told of at least three physicists, and probably none of them said it.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From a poem about whirls to a counting of puffs, 1883 to 2011.', 'The points are in order but not to scale.')),
 ('How Calm Ends', '''
In Part 4 Osborne Reynolds sent a thread of ink through a pipe, and at about 2,000 it broke up. But the border would not hold still. With great care others kept the flow smooth up to 100,000. The calculation says something even stranger: small disturbances should <strong>always</strong> die away in a pipe. So the calm state never becomes unstable by itself. It has to be <strong>knocked over</strong>, by a jolt that is strong enough.

What arises then near the border is not general disorder but single <strong>puffs</strong>: patches of turbulence some twenty pipe widths long that drift with the flow, calm water in front and behind. They live for a long time and then vanish without warning, like a radioactive atom. Others <strong>split</strong> and make two of one.

So the question is that of an epidemic. Does a puff on average die before it has a successor? In 2011 a team around Björn Hof measured both times, in pipes thousands of widths long. They cross at a Reynolds number of <strong>2,040</strong>. [[avila2011]] After 128 years Reynolds’s question had an answer.''', ('puffs', 'Puffs in a pipe.', 'Each line is one puff. Lots are drawn with the measured mean lifetimes. On which side of 2,040 does the disorder survive?')),
 ('Big Whirls Have Little Whirls', '''
In 1922 Lewis Fry Richardson, a Quaker and pacifist who had tried to calculate the weather by hand while driving ambulances in the First World War, put into verse what he had seen in the clouds:

“Big whirls have little whirls that feed on their velocity, and little whirls have lesser whirls and so on to viscosity.” [[richardson1922]]

You stir with a spoon and make one large whirl. It breaks up into smaller ones, these into still smaller ones. Hardly any energy is lost on the way. Only when the whirls are so tiny that their own Reynolds number falls to about one does <strong>friction</strong> take hold and turn it all into heat. This is called the energy <strong>cascade</strong>.

In 1941 Andrei Kolmogorov in Moscow drew a bold conclusion. In the middle of the cascade the whirls no longer know what made them, nor what will end them. They know only one thing: how much energy is passed on per second. From this alone it follows how much each size contributes: the wave number to the power of <strong>minus five thirds</strong>. [[kolmogorov1941]] In 1962 Canadian researchers towed a probe through a tidal channel off Vancouver Island and found just this law, over a factor of a thousand in size. [[grant1962]]''', ('cascade', 'The cascade.', 'A made-up turbulent field, with the right share for each size. What does a larger Reynolds number change?')),
 ('The Great Mixer', '''
Turbulence costs energy. Pumps, ships and aircraft burn a large part of their fuel for nothing but whirls. But without it we could not live.

Without stirring, sugar or cream spreads only by <strong>diffusion</strong>, by the random jostling of its molecules. The time for this grows with the <strong>square</strong> of the distance. For a cell of a hundredth of a millimetre a tenth of a second is enough. For a cup it is weeks, for a room months.

Turbulence takes care of this differently. It carries lumps across the room, tears them into strips, and folds and stretches the strips until they are so thin that diffusion finishes the job in a moment. Then what counts is almost only how long a large whirl needs to turn over once.

So petrol burns in the engine within thousandths of a second, plants find carbon dioxide, and the smoke of a chimney is thinned out before it reaches us. G. I. Taylor in Cambridge was the first to understand mixing as a random walk of parcels of fluid. In 1935 he laid the statistical foundation. [[taylor1935]]''', ('mixing', 'Waiting or stirring?', 'How long does it take until something has spread by itself, and how long with whirls?')),
 ('The Bill', '''
If the equations are known, why not simply let a <strong>computer</strong> work? One divides the space into small cells and calculates forwards step by step, as in Part 5.

The trouble is the cascade. The cells must be as small as the <strong>smallest</strong> whirl, and the box as large as the <strong>largest</strong>. The larger the Reynolds number, the further apart the two are. In three dimensions, and with time steps that become shorter too, the work grows with about the <strong>third power</strong> of the Reynolds number. For a tenfold larger one it is a thousandfold.

For a pipe in the laboratory this is possible. For the whole flow round an airliner the fastest computers on Earth would need decades. So engineers calculate only the large whirls and replace the small ones by a rule of thumb, a <strong>turbulence model</strong>. There are hundreds of them. Every one is good at something, none at everything. That is why wind tunnels are still being built, and why the weather forecast has to guess what a single shower cloud does.''', ('bill', 'What would it cost?', 'Calculating time for a full solution on a computer with a billion billion operations per second.')),
 ('A Million Dollars', '''
In 1934 the French mathematician Jean Leray proved that the equations always have some kind of solution, though perhaps one with rough places. [[leray1934]] Is it always <strong>smooth</strong>? Or can the speed at one point grow without limit in finite time, out of a quite harmless beginning?

In two dimensions the matter is settled: everything remains smooth. Olga Ladyzhenskaya in Leningrad proved this around 1960. In three dimensions vortices can be <strong>stretched</strong> and so spin faster and faster, like the skater from Part 5. Whether friction always catches them in time nobody knows. In 2000 the Clay Institute put a prize of a <strong>million dollars</strong> on it, as one of seven problems. [[fefferman2006]]

If it were found that the solutions can blow up, no aircraft would fall from the sky. It would only show that the equations leave something out: in reality water consists of molecules. But the proof, in one direction or the other, would probably require us to understand at last what the cascade really is.''', None),
 ('Order in Disorder', '''
Turbulence is chaotic in the strict sense: the smallest difference grows until nothing can be foretold, as in <a href="the-butterfly.html">the series on chaos</a>. But it is not arbitrary. Its averages can be relied on. A pipe always takes the same pressure, the spectrum always has the same slope.

In addition there is a hidden order. Near the wall one finds long streaks and hairpin-shaped vortices that come and go. For some years mathematicians have been finding exact, unstable solutions of the equations, waves and rhythms that the flow approaches for a moment before it slips away to the next. Turbulence seems to stroll about between them, as in a picture gallery.

So the riddle is not solved, but it is no longer without contours. In the last part we take everything we have collected and go on a journey: from the finest vessel in your body to the red spot on Jupiter.''', None)]
problems = [
 ('In the water pipe', 'In a pipe 2 cm wide water flows at 0.5 m/s (ν = 10⁻⁶ m²/s). Is it turbulent?', '0.5 × 0.02/10⁻⁶ = 10,000, well above 2,040. Yes.'),
 ('The smallest whirl', 'The smallest whirls are smaller than the largest by a factor of Re^(3/4). How small are they in a cup 8 cm wide at Re = 10,000?', '10,000^(3/4) = 1,000. So about 0.08 millimetres.'),
 ('Coffee without a spoon', 'How long does diffusion need for 4 cm (time ≈ length²/D, D = 5 × 10⁻¹⁰ m²/s)?', '0.0016/(5 × 10⁻¹⁰) = 3.2 million seconds, or 37 days.'),
 ('How much heat?', 'A mixer puts 100 watts into 1 kg of dough. By how much does it warm up per minute (specific heat 3,000 J/(kg K))?', '6,000 J/3,000 = 2 degrees. In the end everything that goes into the cascade becomes heat.'),
 ('The bill', 'A calculation at Re = 10,000 takes an hour. How long does it take at 100,000, if the work grows with the third power?', '1,000 hours, or six weeks.'),
 ('Friction in the pipe', 'In calm flow the friction factor is 64/Re, in turbulent flow about 0.316/Re^(1/4). How do the two compare at Re = 10,000?', '0.0064 against 0.0316: five times more resistance through turbulence.')]
openq = [('Smooth or not?', 'Do the equations of flow always have smooth solutions in three dimensions? One million dollars.'), ('Small deviations.', 'Kolmogorov’s law is almost right, but strong bursts occur too often. There is no complete theory for this.'), ('Can one switch it off?', 'In pipes in the laboratory turbulence has been made to die out. Doing this in a pipeline would save a great deal of energy.')]
tryit = [('The candle.', 'Blow out a candle in a still room and look for the place where the thread breaks up.'), ('Search for the border.', 'In Figure 3, find the Reynolds number at which puffs just about survive.'), ('Patience or spoon.', 'Put a drop of ink into a glass of water without stirring. Look again after an hour.'), ('Buy a computer.', 'In Figure 6, find out how much faster it would have to be for a car in one day.')]
myths = [('Turbulence sets in at exactly 2,000.', 'Without disturbances a pipe flow can remain calm far above that. Below 2,040 turbulence always dies in the end.'), ('Turbulence has no laws.', 'Single moments cannot be predicted, but averages and the spectrum can be relied on.'), ('With a faster computer the problem would be solved.', 'The work grows with the third power of the Reynolds number. Besides, a number is not yet an explanation.'), ('Turbulence is always harmful.', 'Without it neither engines nor lungs nor the weather would mix quickly enough.')]
keys = ['In a pipe, turbulence begins as single puffs. Above a Reynolds number of about 2,040 they multiply faster than they die.', 'Large whirls break up into smaller ones until friction turns their energy into heat.', 'In between the contribution falls with the wave number to the power −5/3, everywhere the same.', 'Turbulence mixes in seconds what diffusion would take weeks over.', 'The work of a full calculation grows roughly with the cube of the Reynolds number. Whether the equations always remain smooth is unknown.']
quiz_intro = 'Ten quick questions on turbulence.'
people = [
 ('Lewis Fry Richardson', '1881–1953<br>Great Britain', 'The cascade (1922)', 'Also calculated the weather by hand and studied the causes of wars.'),
 ('Andrei Kolmogorov', '1903–1987<br>Russia', 'The law of five thirds (1941)', 'Also put probability on a firm footing.'),
 ('Geoffrey Ingram Taylor', '1886–1975<br>Great Britain', 'Statistics of turbulence (1935)', 'Worked in a small laboratory with a single assistant.'),
 ('Olga Ladyzhenskaya', '1922–2004<br>Russia', 'Smooth solutions in the plane', 'Was at first refused a place at university because her father had been executed.')]
REFS = {
 'richardson1922': ref('Richardson, L. F.', 1922, 'Weather Prediction by Numerical Process', 'Cambridge University Press.'),
 'leray1934': ref('Leray, J.', 1934, 'Sur le mouvement d’un liquide visqueux emplissant l’espace', '<em>Acta Mathematica</em>, 63: 193–248.'),
 'taylor1935': ref('Taylor, G. I.', 1935, 'Statistical theory of turbulence', '<em>Proceedings of the Royal Society A</em>, 151: 421–444.'),
 'kolmogorov1941': ref('Kolmogorov, A. N.', 1941, 'The local structure of turbulence in incompressible viscous fluid for very large Reynolds numbers', '<em>Doklady Akademii Nauk SSSR</em>, 30: 301–305.'),
 'grant1962': ref('Grant, H. L., Stewart, R. W. &amp; Moilliet, A.', 1962, 'Turbulence spectra from a tidal channel', '<em>Journal of Fluid Mechanics</em>, 12: 241–268.'),
 'fefferman2006': ref('Fefferman, C. L.', 2006, 'Existence and smoothness of the Navier–Stokes equation', 'In: <em>The Millennium Prize Problems</em>. Clay Mathematics Institute: 57–67.'),
 'avila2011': ref('Avila, K., Moxey, D., de Lozar, A. <em>et al.</em>', 2011, 'The onset of turbulence in pipe flow', '<em>Science</em>, 333: 192–196.')}
glossary = [
 G('Turbulence', 'Irregular flow with whirls of very many sizes that mixes strongly and cannot be predicted in detail.', 'turbulent flow'),
 G('Energy cascade', 'The passing on of energy from large whirls to smaller and smaller ones, until friction turns it into heat.'),
 G('Navier–Stokes equations', 'The equations of motion for a fluid with friction. They have been known since the nineteenth century.')]
