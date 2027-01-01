title = 'Reaching for the Sky'
summary = 'The taller a tower, the less its weight matters and the more the wind does. Why columns buckle, why a 660-tonne ball hangs in a skyscraper, and why in the end the lifts decide how high we build.'
stand = 'In August 2015 a golden ball weighing 660 tonnes swung a metre to and fro on the 88th floor of Taipei 101. Outside a typhoon was raging. The ball was doing exactly what it is there for.'
tags = ['architecture', 'engineering', 'skyscrapers', 'physics', 'wind']
glance = (
 'why slender columns suddenly buckle, what wind does to tall buildings, how a pendulum calms a tower, and why lifts eat up the building.',
 'Parts 1 and 3.',
 'four interactive figures: a column to squeeze, a tower in the wind, a pendulum to tune and lifts for a hundred floors, plus six worked problems.')
sections = [
 ('Dreams and Lifts', '''
People have always wanted to build high. But until about 1880 six floors were usually the end. There were two reasons. First: <strong>stairs</strong>. Nobody wants to climb ten floors. Second: <strong>walls</strong>. In the Monadnock Building in Chicago, 16 floors of brick, they are 1.8 metres thick at the bottom. There is hardly any room left for shops.

Then came two inventions. In 1854 Elisha <strong>Otis</strong> stood on a platform in New York and had the rope cut. The lift stopped. And in 1885 in Chicago William Le Baron <strong>Jenney</strong> put up a building in which not the walls but a <strong>skeleton</strong> of iron and steel carried the load. The walls now only hung on it, like a curtain.

After that it took just 46 years to get from 42 metres to 381, to the Empire State Building.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From the cathedral to the Burj Khalifa.', 'The points are in order but not to scale.')),
 ('The Sudden End of a Column', '''
Press on a ruler from above. At first nothing happens. Then all at once it springs out <strong>sideways</strong>. That is called <strong>buckling</strong>, and it is treacherous, because it isn’t the material that fails but the form. The ruler is not broken at all.

Leonhard <strong>Euler</strong> calculated it in 1744. [[euler1744]] The force at which it happens does not depend on the strength, only on the <strong>stiffness</strong>, the thickness and the length. If a column is twice as long, it bears only a <strong>quarter</strong>. If it is held in the middle, it bears four times as much.

That is why scaffolding has so many crossbars, why electricity pylons are made of triangles and why columns are thick or hollow. A tube keeps its material far from the middle, just like the I-beam.''', ('buckle', 'Squeeze the column.', 'When does it jump out sideways?')),
 ('The Wind Takes Over', '''
For a low house, weight is the main thing. With a tall tower it is the <strong>wind</strong>. It blows more strongly higher up, it acts on a larger area, and it has a longer arm. So the moment at the foot grows at least with the <strong>square</strong> of the height. And the sway at the top with the fourth power.

Fazlur <strong>Khan</strong>, an engineer from Bangladesh who worked in Chicago, spoke of the “premium for height”. In the 1960s Khan had the saving idea: put the columns not in the middle but on the <strong>outside</strong>, close together, so that the whole tower acts like a <strong>tube</strong>. [[billington1983]] That is the grass stalk of Part 3 at 400 metres.

With that, the John Hancock Center got by with little more than half the steel per square metre of the Empire State Building. Most later towers build on this idea.''', ('wind', 'The price of height.', 'Choose a way of building.')),
 ('A Pendulum against Seasickness', '''
A tall tower sways. By half a metre, by a whole one: that is harmless for the steel. But not for the <strong>people</strong>. We feel tiny accelerations, and water sloshes in the toilet.

The wind excites a tower in a nasty way: behind it <strong>vortices</strong> break away, now left, now right, in a steady beat. If this beat hits the tower’s own rhythm, it builds up. One remedy is a shape that confuses the wind: the Burj Khalifa changes its cross-section at every step, so that the vortices never agree.

The other is a <strong>pendulum</strong>. One hangs a weight high up that has the same rhythm as the tower. If the tower sways to the left, the ball swings to the right, and oil dampers turn the movement into heat. Less than <strong>one per cent</strong> of the weight is enough to cut the swaying by nearly half.''', ('damper', 'Tune the pendulum.', 'Find the right rhythm.')),
 ('The Lift Eats the Building', '''
Why aren’t there towers of two kilometres? Not because of the steel. Because of the <strong>lifts</strong>. Each additional floor brings people who want to go up. They need more shafts, and each shaft goes through <strong>all</strong> the floors below. At some point the lower floors consist only of shafts.

Tricks help: fast lifts to a <strong>sky lobby</strong> where one changes, like from an express to a local train. Cabins on two levels. Computers that group people. And since 2013 ropes of <strong>carbon fibre</strong>: a steel rope for more than 500 metres weighs so much that it mainly lifts itself (you remember the breaking length in Part 2).

The tallest buildings are therefore not economic but <strong>monuments</strong>. In the Burj Khalifa the top 244 metres are not usable at all.''', ('lift', 'How much room do the lifts take?', 'Add floors.')),
 ('A Night-Time Repair', '''
In 1978 a student asked the engineer William <strong>LeMessurier</strong> about the new Citicorp tower in New York, which stands on columns in the <em>middle</em> of its sides. LeMessurier recalculated. With wind blowing at the <strong>corners</strong> and with joints that had been bolted rather than welded to save money, the tower could fall in a storm that comes on average every 16 years.

What to do? LeMessurier reported the mistake. For weeks welders worked at <strong>night</strong>, while the office workers suspected nothing. A hurricane was approaching and turned away. The public learned about it only in 1995. [[morgenstern1995]]

Wind announces itself. But there is an opponent that comes without warning and attacks from below. On to <a href="when-the-ground-shakes.html">Part 8</a>.''', None)]
problems = [
 ('Buckling', 'A wooden post of 10 × 10 cm is 3 m long, with hinged ends (E = 10,000 N/mm²). At what force does it buckle?', 'I = 100⁴/12 = 8.33 × 10⁶ mm⁴. π² × 10,000 × 8.33 × 10⁶/3,000² = 91 kN, over 9 t.'),
 ('Longer', 'And at 6 m?', 'A quarter: 23 kN.'),
 ('Wind', 'A tower is 200 m high and 40 m wide. The wind presses with 1 kN/m². What is the moment at the foot?', '200 × 40 × 100 = 800,000 kN m.'),
 ('Twice as high', 'And at 400 m with equal pressure?', 'Four times as much. In reality more still, since the wind is stronger up there.'),
 ('Pendulum', 'A tower has a period of 7 s. How long must the pendulum be?', 'L = g (T/2π)² = 9.81 × 1.24 = 12.2 m.'),
 ('Lift', 'A lift travels at 10 m/s. How long does it need for 500 m, if accelerating and braking cost 10 s?', 'About 60 s. Faster would hurt the ears.')]
openq = [('How high can we go?', 'Calculations show that a mile would be possible. Whether it is sensible is another question: tall towers need more energy per square metre than lower ones.'), ('Can one build high with wood?', 'Ascent in Milwaukee, 2022, has 25 floors and 87 metres, mostly of glued timber. Plans go to 300 metres and more.'), ('What happens to them afterwards?', 'Hardly anybody has taken down a tower of over 200 metres so far. How do you do it in the middle of a city?')]
tryit = [('Ruler.', 'Press a plastic ruler on kitchen scales. At what reading does it buckle? Hold it in the middle with two fingers and repeat.'), ('Paper column.', 'Roll a sheet of paper into a tube and load it with books. How many can it carry? And a folded one?'), ('Double pendulum.', 'Hang a small weight on a swinging larger one. Can you make the large one calm down?'), ('Skyscraper in the wind.', 'On a windy day look at the water in a glass or a hanging lamp on a high floor.')]
myths = [('Skyscrapers must be stiff.', 'They are allowed to sway. They only mustn’t do it so much that people notice.'), ('Height is limited by the weight.', 'Above all by wind, lifts and money.'), ('A column breaks when it is too weak.', 'Slender ones buckle long before the material gives out.'), ('The ball in Taipei 101 is a counterweight.', 'It is a pendulum that takes energy out of the swaying.')]
keys = ['Slender columns buckle: twice as long bears a quarter.', 'With height the wind becomes the most important load.', 'Towers are strongest as tubes with columns on the outside.', 'A tuned pendulum calms the swaying.', 'Lifts limit the sensible height more than steel does.']
quiz_intro = 'Ten quick questions on towers.'
people = [
 ('Elisha Otis', '1811–1861<br>United States', 'The lift that cannot fall (1852)', 'Had the rope cut in public in 1854.'),
 ('Gustave Eiffel', '1832–1923<br>France', 'The tower of 1889', 'Its curve was shaped according to the wind. The idea came from two employees.'),
 ('Fazlur Rahman Khan', '1929–1982<br>Bangladesh, United States', 'The tower as a tube (1960s)', 'Is called the Einstein of structural engineering.'),
 ('Leslie E. Robertson', '1928–2021<br>United States', 'The structure of the World Trade Center', 'Tested in secret how much swaying people bear.')]
REFS = {
 'euler1744': ref('Euler, L.', 1744, '<em>Methodus inveniendi lineas curvas maximi minimive proprietate gaudentes</em>, Appendix “De curvis elasticis”', 'Bousquet, Lausanne.'),
 'billington1983': ref('Billington, D. P.', 1983, '<em>The Tower and the Bridge: The New Art of Structural Engineering</em>', 'Basic Books.'),
 'morgenstern1995': ref('Morgenstern, J.', 1995, 'The fifty-nine-story crisis', '<em>The New Yorker</em>, 29 May 1995, 45–53.')}
glossary = [
 G('Buckling', 'The sudden sideways bending of a slender part that is pushed.', 'buckle', 'buckles'),
 G('Tuned mass damper', 'A weight that swings in the rhythm of a building and so calms its movement.'),
 G('Tubular structure', 'A tower whose columns stand close together on the outside, so that it acts as a hollow tube.'),
 G('Vortex shedding', 'The regular breaking away of vortices, now left, now right, behind a body in a flow.')]
