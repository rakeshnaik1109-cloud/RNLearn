title = 'Numbers That Almost Fit'
summary = 'A computer has room for only so many digits, so nearly every number in it is slightly wrong. Usually nobody notices. In 1991 the error grew for a hundred hours, and people died.'
stand = 'Ask a computer for 0.1 + 0.2 and it may answer 0.30000000000000004. This is no fault. It is the first thing to understand about every simulation.'
tags = ['simulation', 'computing', 'numerical-methods', 'mathematics', 'physics']
glance = (
 'how a computer stores numbers, where rounding errors come from, why taking the difference of two nearly equal numbers is dangerous, and how the order of adding can save a sum.',
 'Nothing beyond school arithmetic. How the bits are stored in the machine is told in <a href="../series/from-switch-to-supercomputer.html">From Switch to Supercomputer</a>.',
 'four interactive figures: a ruler with uneven marks, a slope that gets worse when you try harder, a clock that runs late and a long sum, plus six worked problems.')
sections = [
 ('A Third of a Second', '''
On 25 February 1991 a missile flew towards an army barracks in Dhahran in Saudi Arabia. A Patriot battery stood ready to shoot it down. Its radar saw the missile. Its computer worked out where to look next, looked there, and found nothing. No shot was fired. 28 people died.

The inquiry found the reason in a number. The system counted time in <strong>tenths of a second</strong>. To turn the count into seconds it multiplied by 0.1. But 0.1 cannot be written exactly in the binary digits that a computer uses, just as 1/3 cannot be written exactly in decimals. The machine had 24 bits of room and cut off the rest. The error was about a ten-millionth of a second for each tick.

The battery had been running for <strong>100 hours</strong>. That is 3.6 million ticks. The tiny error had grown to a third of a second, and in this time such a missile flies more than half a kilometre.

This series is about how computers solve the equations of physics: orbits, weather, bridges, atoms. It is a story of clever ideas. But it has to begin here, with the numbers themselves, because all else is built on them.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From sliding points to a common standard.', 'The points are in order but not to scale.')),
 ('A Ruler with Uneven Marks', '''
Computers store most numbers as scientists write them: some <strong>digits</strong> and a <strong>power</strong>. Instead of 0.00000012 one writes 1.2 × 10⁻⁷. The point can slide, so one speaks of <strong>floating-point numbers</strong>. In this way both the mass of an electron and that of a galaxy fit into the same few bytes.

But the number of digits is fixed. So the numbers a computer knows are like marks on a strange ruler. Near zero they lie close together. Each time one passes a power of two, the gaps <strong>double</strong>. Whatever falls between two marks is pushed to the nearest one. This is a <strong>rounding error</strong>.

The usual format has 53 binary digits, about 16 decimal ones. That is like measuring the distance to the Moon to better than a ten-thousandth of a millimetre. A shorter format with 24 digits, good for about 7 decimals, is faster and needs half the room. Graphics cards love it, and so do many simulations.''', ('ruler', 'The numbers a small computer knows.', 'Choose how many binary digits there are and try to store a number.')),
 ('When Trying Harder Makes It Worse', '''
Physics is full of <strong>slopes</strong>: speed is the slope of distance, force the slope of energy. The computer finds a slope by taking two points close together, subtracting and dividing. The closer the points, the better, one might think.

Try it in the figure. At first the error really does shrink. Then it turns round and <strong>grows</strong> again, and in the end the answer is pure nonsense.

The reason is that the two values agree in nearly all their digits. If one subtracts them, the good digits <strong>cancel</strong>. What is left are the last few, and these were spoiled by rounding. It is like finding the weight of a captain by weighing the ship with and without them.

So there is a <strong>best</strong> distance, neither too large nor too small. This is the first example of a theme that runs through the entire series. One error comes from steps that are too coarse, the other from having too many of them or from digits that run out. David Goldberg wrote the classic guide to such traps, and it is still read today. [[goldberg1991]]''', ('slope', 'The best step is not the smallest.', 'Bring the two points closer and closer together. Where does the error turn?')),
 ('The Clock That Ran Late', '''
One rounding error is harmless. The danger lies in <strong>repeating</strong> it. If the errors go up and down at random, they largely cancel. After a million steps they have grown about a thousandfold. But if they all go in the <strong>same</strong> direction, as in the Patriot’s clock, they grow a millionfold.

The bitter part is that the mistake was known. [[gao1992]] Two weeks before, a report from Israel had shown that the system lost its aim after long running. Improved software was already on the way. It reached Dhahran the day <strong>after</strong> the attack. Until then it would have helped to switch the computer off and on again, but nobody had told the crew how long was too long.

In fact it was not even the wrong time alone that did the harm. Part of the program had been improved and part had not, so two slightly <strong>different</strong> times were subtracted from each other. Had both been wrong in the same way, the error would have cancelled.''', ('clock', 'A clock that counts in tenths.', 'Give the number more bits, or restart the computer more often.')),
 ('The Art of Adding', '''
Even adding can go wrong. Suppose you have a large sum and add something tiny. The computer must bring both to the same power, and the last digits of the small number fall off the edge. If it is small enough, <strong>nothing</strong> is added at all.

This happens in every long simulation. A weather program adds a small change to a large pressure, millions of times. Add 0.1 three million times in the short format, and the result is off by several thousand.

There are simple remedies. One can first add up <strong>small groups</strong> and then the groups. Or one can write down what falls off at each step and add it back at the next. This trick was published by William Kahan in 1965. [[kahan1965]] It costs a few more operations and makes the sum nearly perfect. Later Kahan led the work on the standard of 1985, which ensures that nearly all computers round in the <strong>same</strong> way. Before that, a program could give different answers on two machines.''', ('sum', 'Adding one tenth, again and again.', 'Compare three ways to add the same numbers.')),
 ('How Good Is Good Enough?', '''
Should one despair? By no means. In most calculations sixteen digits are far more than one needs. Hardly any constant of nature is known to more than ten or twelve. Space probes have been steered past Pluto with exactly these numbers.

What matters is to know where the danger lies. Do not subtract nearly equal numbers if it can be avoided. Do not add small to large a million times without care. Never ask whether two such numbers are <strong>equal</strong>, only whether they are close. And if in doubt, repeat the calculation with more digits and look at whether the answer changes.

Sometimes even perfect rounding does not help, because nature itself blows up each small error. Edward Lorenz discovered this in 1961 when he typed in a number with three decimals instead of six. That story is told in <a href="the-butterfly.html">The Butterfly</a>.

From now on we have numbers we can trust, within limits. In the next part we set them in motion.''', None)]
problems = [
 ('One tenth in binary', 'Binary places are worth 1/2, 1/4, 1/8, 1/16, 1/32 and so on. What is 0.1 with five places, cut off?', '1/16 = 0.0625 fits, and 1/32 = 0.03125 too. Together 0.09375, or 0.00011 in binary.'),
 ('The clock', 'The Patriot lost 9.5 × 10⁻⁸ s per tick, with ten ticks a second. How much is it after 100 hours?', '100 × 3,600 × 10 = 3.6 million ticks, times 9.5 × 10⁻⁸ s = 0.34 s.'),
 ('The missile', 'It flew at about 1,700 m/s. How far does it get in this time?', '1,700 × 0.34 = 580 m.'),
 ('Lost digits', 'A machine has 7 decimal digits. What is 1.000001 − 1.000000, and how many digits of it can one trust?', '0.000001. Only one digit is left, and it may be off by half a unit. So the error can be 50%.'),
 ('Too small to count', 'With 24 binary digits, from which number on does adding 1 have no effect?', 'From 2²⁴ = 16,777,216. Beyond it the marks lie 2 apart.'),
 ('A better formula', 'For large x, √(x+1) − √x loses digits. Find another form.', 'Multiply above and below by the sum: 1/(√(x+1) + √x). Now nothing is subtracted.')]
openq = [('How few digits are enough?', 'Shorter numbers save time and electricity. Weather centres have switched parts of their programs to the short format. How far one can go is still being tried out.'), ('Can a computer watch its own errors?', 'One can calculate with ranges instead of numbers, but the ranges often grow much faster than the true error.'), ('Will everyone get the same answer?', 'With thousands of processors, sums are added in changing order, and the last digits change from run to run. Preventing this costs time.')]
tryit = [('Ask your computer.', 'Type 0.1 + 0.2 − 0.3 into a spreadsheet or a programming language. Some hide the error, some do not.'), ('Find the gap.', 'In Figure 3, set three digits and find the largest error.'), ('Find the turning point.', 'In Figure 4, compare short and long numbers. Where is the best step?'), ('Save the clock.', 'In Figure 5, find how many bits would have been enough for a week.')]
myths = [('Computers calculate exactly.', 'With whole numbers they do, as long as these fit. With fractions they almost always round.'), ('A smaller step always gives a better answer.', 'Only until rounding takes over.'), ('Rounding errors always cancel out.', 'They do so only if they go both ways.'), ('0.1 + 0.2 = 0.30000000000000004 is a bug.', 'It is the correct result for the nearest numbers the machine can store.')]
keys = ['Computers store numbers with a fixed number of digits and a power.', 'The gaps between storable numbers grow with their size.', 'Subtracting nearly equal numbers destroys good digits.', 'Errors in one direction add up, and time makes them large.', 'The order of adding matters, and simple tricks can rescue a sum.']
quiz_intro = 'Ten quick questions on numbers that almost fit.'
people = [
 ('William Kahan', 'Canada, United States', 'A common standard for rounding (1985)', 'Received the Turing Award for it in 1989.'),
 ('Konrad Zuse', '1910–1995<br>Germany', 'Floating-point numbers in the Z1 and Z3 (1938, 1941)', 'Built the first machine in the living room of the family flat.'),
 ('James Wilkinson', '1919–1986<br>Great Britain', 'How rounding errors spread', 'Showed that one can ask which slightly different problem was solved exactly.'),
 ('David Goldberg', 'United States', 'The classic guide (1991)', 'Its title says that every computer scientist should know it.')]
REFS = {
 'goldberg1991': ref('Goldberg, D.', 1991, 'What every computer scientist should know about floating-point arithmetic', '<em>ACM Computing Surveys</em>, 23: 5–48.'),
 'gao1992': ref('U.S. General Accounting Office', 1992, 'Patriot missile defense: Software problem led to system failure at Dhahran, Saudi Arabia', 'Report GAO/IMTEC-92-26.'),
 'kahan1965': ref('Kahan, W.', 1965, 'Further remarks on reducing truncation errors', '<em>Communications of the ACM</em>, 8: 40.')}
glossary = [
 G('Floating-point number', 'A number stored as a fixed count of digits and a power, so that both tiny and huge values fit. Most are slightly rounded.', 'floating-point numbers'),
 G('Rounding error', 'The small difference between a number and the nearest one that the computer can store.', 'rounding errors'),
 G('Cancellation', 'The loss of good digits when two nearly equal numbers are subtracted.')]
