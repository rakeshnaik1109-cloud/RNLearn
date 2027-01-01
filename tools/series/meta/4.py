title = 'The Art of Hiding'
summary = 'Lead light round an object like water round a stone, and nobody will notice that anything is there. The mathematics is exact. What cloaks can do, what they cannot, and why there is no cape.'
stand = 'To hide something it is not enough to make it transparent. The light must come out behind it just as if it had never met anything: in the same direction, at the same place, at the same time.'
tags = ['metamaterials', 'optics', 'invisibility', 'waves', 'photonics']
glance = (
 'how a distortion of space becomes a recipe for a material, what the first cloak did, how a carpet can hide a bump, and which law of nature stands against an invisibility cape.',
 'Parts 1 and 2.',
 'four interactive figures: a stretched grid, the recipe of a cloak, a bump under a carpet and a race that cannot be won, plus six worked problems.')
sections = [
 ('A Pinprick in Space', '''
Imagine a cloth with a grid of straight lines printed on it. Pierce it with a needle: a tiny hole, hardly visible. Now push in a pencil and <strong>widen</strong> the hole. The lines bend round it and close again behind. Nothing has been torn, and far away the grid is unchanged.

What if light ran along these lines? It would flow round the hole and go on behind as if nothing had happened. Whatever is <strong>in</strong> the hole would be invisible.

Light does not run on printed cloth. But Maxwell’s equations have a wonderful property: if you distort the coordinates, they keep their form. Only ε and μ change. So <strong>every distortion of space corresponds to a material</strong>. In 2006 John Pendry, David Schurig and David Smith, and at the same time Ulf Leonhardt, turned this into a method: <strong>transformation optics</strong>. [[pendry2006]] [[leonhardt2006]]''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From an idea to its limits.', 'The points are in order but not to scale.')),
 ('Round the Stone', '''
The simplest recipe for a round cloak: take all points in a circle of radius <em>b</em> and squeeze them into the <strong>ring</strong> between <em>a</em> and <em>b</em>. The centre becomes the inner edge. Outside nothing changes.

A straight ray that would have gone through the circle turns into a <strong>bend</strong> round the hole. The closer it was aimed at the centre, the more closely it hugs the edge. Behind the cloak all rays run on along their old lines.

Inside the hole is a place no light ever reaches. That also means: whoever sits in it sees <strong>nothing</strong>. A perfect cloak makes blind. Peepholes would spoil it.''', ('grid', 'Space with a hole.', 'Change the size of the hole and the number of rays.')),
 ('The Recipe', '''
What must the material be like? The calculation gives three numbers for each place. In the direction <strong>along the radius</strong> ε and μ must fall to zero at the inner edge. <strong>Round</strong> the hole they must become infinite there. So the material has a strong grain and changes from place to place. No such thing exists in nature, but for rings and wires from <a href="atoms-you-can-design.html">Part 1</a> it is a building instruction.

Half a year after the theory it stood on a table at Duke University. [[schurig2006]] Ten concentric rings of circuit board with thousands of split rings, each ring a little different. In the middle a copper cylinder of five centimetres. Microwaves of <strong>8.5 gigahertz</strong> flowed round it.

Not perfectly: the recipe had been simplified, one saw a faint shadow and a slight echo. And it worked only at this one frequency, for one polarisation, and only in the plane.''', ('recipe', 'Three numbers, place by place.', 'Move through the shell.')),
 ('Under the Carpet', '''
For visible light the full recipe is hopeless. In 2008 Jensen Li and Pendry thought of something more modest. [[li2008]] Do not hide an object in empty space, but a <strong>bump under a carpet</strong>. If you lay a mirror over a bump, it gives itself away, because light is reflected in the wrong directions. Put a suitable glass on top of it, and the mirror looks <strong>flat</strong>.

Here space need not be squeezed to a point, only slightly distorted. The index then has to vary only by a few tenths, without resonance and without metal. That can be done by drilling holes of different density in silicon. In 2009 it succeeded for infrared light, in 2010 in Karlsruhe in three dimensions. [[ergin2010]]

Later there were versions made of two pieces of <strong>calcite</strong> that hid objects of centimetres in visible light, for one polarisation.''', ('carpet', 'A bump and a mirror.', 'Change the bump and put the carpet on.')),
 ('The Race That Cannot Be Won', '''
Why is there no cape? Look at the ray closest to the hole. Its way is <strong>longer</strong> than straight through. To arrive at the same time as its neighbours outside, it has to go <strong>faster than light in vacuum</strong>.

For the <strong>crests</strong> of a single colour this is allowed, as Part 2 showed. But a real flash consists of many colours, and its front can never go faster than <em>c</em>. So it comes late. The larger the object, the later. And the later, the <strong>narrower</strong> the range of colours for which the cloak can work at all.

Theory has made this precise: a cloak for an object many wavelengths in size can work only in a tiny range of colours, and at all other wavelengths it makes the object <strong>more</strong> conspicuous. [[monticone2013]] For a person and for visible light that is hopeless. It is no matter of technique but of causality.''', ('race', 'Who arrives when?', 'Change size and way round.')),
 ('What Is Left of It', '''
Cloaks are of use where the waves are <strong>long</strong> or the object may be small. Antennas on a ship’s mast that stand in each other’s way can be hidden from one another at their frequencies. Sensors can measure without disturbing. Against the slow spreading of <strong>heat</strong> and for static magnetic fields cloaks work well, for there is no race with light (<a href="sound-heat-and-earthquakes.html">Part 10</a>).

The method has outlived the cloak. Transformation optics also gives concentrators, bends without loss, and lenses that look in all directions.

But the lesson of ten years was: thick materials swallow light and are hard to build. Why not put everything into <strong>one single layer</strong>? On to <a href="a-skin-that-steers-light.html">Part 5</a>.''', None)]
problems = [
 ('Squeezed', 'A cloak has a = 3 cm and b = 6 cm. Where does a point that was at r = 2 cm end up?', 'r′ = a + r (b − a)/b = 3 + 2 × 0.5 = 4 cm.'),
 ('At the edge', 'How large are the radial values (r − a)/r in the middle of this shell, at 4.5 cm?', '1.5/4.5 = 0.33.'),
 ('The detour', 'A ray would go straight through the centre of a hole with a = 1 m and hugs the edge instead. How much longer is its way?', 'π a − 2a = 1.14 m.'),
 ('How late?', 'How late is its front if it runs at c at best?', '1.14 m/3 × 10⁸ m/s = 3.8 ns.'),
 ('Bandwidth', 'As a rule of thumb a device can hide a delay only within a bandwidth of 1/delay. What share of visible light (5 × 10¹⁴ Hz) is that?', '1/3.8 ns = 0.26 GHz, a share of 5 × 10⁻⁷.'),
 ('Microwaves', 'And for the copper cylinder with a = 2.7 cm at 8.5 GHz?', 'Detour 3.1 cm, 0.10 ns, 10 GHz: more than the frequency itself. Here the limit does not yet hurt.')]
openq = [('What is the exact limit?', 'For passive cloaks there are bounds for special shapes. A general formula for any object and any quality is missing.'), ('Do active cloaks help?', 'Loudspeakers or antennas that cancel the echo can get round some limits, if they know the wave in advance.'), ('Does anybody need it?', 'For antennas and sensors yes. For capes there are easier ways: cameras and screens.')]
tryit = [('Cloth and pencil.', 'Draw a grid on a rubber sheet or a stretchy cloth and widen a hole. Where do the lines lie most densely?'), ('Water round a stone.', 'Let dye run past a stone in a slow stream. How far behind does one still see the disturbance?'), ('Invisible glass.', 'Put a small borosilicate glass in sunflower oil: it disappears, because the indices match. This is hiding by equality.'), ('Hide with mirrors.', 'With four mirrors light can be led round an object, as magicians do. From which direction does it work?')]
myths = [('A cloak makes things transparent.', 'It leads the light round them. Inside it is dark.'), ('We only lack better technology for a cape.', 'For large objects and all colours causality stands against it.'), ('Military stealth aircraft are cloaked.', 'They absorb and deflect radar. They cast a shadow all the same.'), ('The cloak of 2006 was perfect.', 'It reduced scattering at one frequency and in one plane.')]
keys = ['Each distortion of space corresponds to a material.', 'A cloak opens a hole round which light flows.', 'The ideal recipe needs extreme values at the inner edge.', 'A carpet cloak needs only mild ones and works with light.', 'Large objects cannot be hidden for many colours at once.']
quiz_intro = 'Ten quick questions on hiding.'
people = [
 ('Ulf Leonhardt', 'Germany, United Kingdom, Israel', 'Cloaks by conformal maps (2006)', 'Also built a horizon for light in a glass fibre.'),
 ('David Schurig', 'United States', 'The first cloak (2006)', 'Designed the ten rings at Duke.'),
 ('Jensen Li', 'Hong Kong', 'The carpet cloak (2008)', 'Made the recipe mild enough for light.'),
 ('Andrea Alù', 'Italy, United States', 'Limits of cloaks (2013)', 'Had proposed a thin cloak that cancels scattering in 2005.')]
REFS = {
 'pendry2006': ref('Pendry, J. B., Schurig, D. &amp; Smith, D. R.', 2006, 'Controlling electromagnetic fields', '<em>Science</em>, 312: 1780–1782.'),
 'leonhardt2006': ref('Leonhardt, U.', 2006, 'Optical conformal mapping', '<em>Science</em>, 312: 1777–1780.'),
 'schurig2006': ref('Schurig, D. et al.', 2006, 'Metamaterial electromagnetic cloak at microwave frequencies', '<em>Science</em>, 314: 977–980.'),
 'li2008': ref('Li, J. &amp; Pendry, J. B.', 2008, 'Hiding under the carpet: A new strategy for cloaking', '<em>Physical Review Letters</em>, 101: 203901.'),
 'ergin2010': ref('Ergin, T. et al.', 2010, 'Three-dimensional invisibility cloak at optical wavelengths', '<em>Science</em>, 328: 337–339.'),
 'monticone2013': ref('Monticone, F. &amp; Alù, A.', 2013, 'Do cloaked objects really scatter less?', '<em>Physical Review X</em>, 3: 041005.')}
glossary = [
 G('Transformation optics', 'A method that turns a distortion of space into the recipe for a material.'),
 G('Carpet cloak', 'A cover that makes a mirror with a bump look flat.')]
