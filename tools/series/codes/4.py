title = 'The Machine with Rotors'
summary = 'Enigma changed its alphabet with every keystroke and had more keys than could ever be tried. Polish mathematicians broke it all the same, and later a whole country house full of people did.'
stand = 'Whoever pressed an A saw a letter light up. Pressing A again, they saw another. Nothing repeated for 16,900 letters. The German army considered it unbreakable, and that was its greatest weakness.'
tags = ['cryptography', 'Enigma', 'history', 'codebreaking', 'computers']
glance = (
 'how a machine with rotors works, where the gigantic number of settings comes from, which tiny flaw helped the attackers, and who was really at work in Poland and at Bletchley Park.',
 'Parts 1 to 3.',
 'four interactive figures: a working Enigma, the path of the current, a count of all settings and a search for a probable word, plus six worked problems.')
sections = [
 ('A Typewriter Without Paper', '''
In 1918 the engineer Arthur Scherbius applied for a patent for a cipher machine. It was meant for <strong>banks</strong>. It was called Enigma, Greek for riddle, and hardly sold. From 1926 on the German navy bought it, then the army.

Under the lid are three <strong>rotors</strong>. Each has 26 contacts on either side, wired in a jumble: a jumbled alphabet, cast in metal. With every key pressed the right rotor turns by one place, and after a full turn it takes the next one along, as in a mileage counter.

So every letter is encrypted with a <strong>different</strong> jumbled alphabet. Counting letters is then of no use at all. And since a <strong>reflector</strong> sends the current back through the rotors, the same setting serves for encrypting and decrypting: one types the secret text, and the message lights up.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From the patent to the house full of secrets.', 'The points are in order but not to scale.')),
 ('Type Something', '''
Here is the machine, with the real wiring of rotors I, II and III and reflector B. Type a few letters. Type the same one <strong>five times</strong> in a row and look at what comes out.

Then try out decrypting: note the secret text, reset the rotors to where they <strong>started</strong>, and type it in. The message comes back.

Each morning all stations set their machine according to a monthly list: which rotors, which starting position, which plugs at the front. If two machines are set the same, they understand each other. If one is off by a single place, only rubbish comes out.''', ('machine', 'A working Enigma.', 'Press the keys.')),
 ('The Way of the Current', '''
If one follows the current, one sees the beauty and the flaw at the same time. It goes through the <strong>plugboard</strong>, through three rotors, is turned round in the reflector, and goes back by <strong>another</strong> path to a lamp.

The flaw: because the current has to return on another wire, it can never arrive where it started. <strong>No letter can ever become itself.</strong> An A can turn into anything but an A. That sounds like a virtue. It was a gift to the enemy.

Mavis Batey at Bletchley Park once noticed a message in which the letter <strong>L</strong> did not occur a single time. Somebody had been told to send a test message and had, out of laziness, kept pressing L. With that the whole setting was given away.''', ('path', 'Through the rotors and back.', 'Choose a letter and a position.')),
 ('A Number with Twenty Zeros', '''
How many settings are there? Three rotors out of five, in any order: 60. Starting positions: 26 × 26 × 26 = 17,576. That makes about a million: nothing a few hundred people could not try.

The enormous number comes from the <strong>plugboard</strong> in front, where ten cables swap letters in pairs. This alone gives 150 trillion possibilities, and altogether <strong>159 quintillion</strong>: a number with 21 digits.

But remember Part 2: a large number is not enough. The plugs only <strong>swap</strong> letters and never move during a message. Anyone who finds a way of ignoring the plugboard has only the million left. That is exactly what happened.''', ('settings', 'Count the settings.', 'Where do the many zeros come from?')),
 ('Poles, Cribs and Bombes', '''
In 1932 three young mathematicians in Poland set to work: Marian <strong>Rejewski</strong>, Jerzy Różycki and Henryk Zygalski. From material a German traitor had sold to the French, and from a theorem about permutations, Rejewski worked out the <strong>wiring</strong> of the rotors without ever having seen them. [[rejewski1981]] For years Poland read along. Five weeks before the war the Poles gave everything to the British and French.

In Bletchley Park Alan <strong>Turing</strong> and Gordon Welchman built on this. They guessed a word that probably occurred in the message, a <strong>crib</strong>: WEATHER REPORT at six in the morning, for example. As no letter becomes itself, one can rule out most positions by eye. Then a machine, the <strong>Bombe</strong>, ran through all rotor positions looking for contradictions, as good as independently of the plugs.''', ('crib', 'Where does the word stand?', 'No letter may stand over itself.')),
 ('Ten Thousand People Who Kept Silent', '''
In the end almost <strong>10,000</strong> people worked at Bletchley Park, three quarters of them women. They kept silent for thirty years, many even towards their own families. Some historians estimate that it shortened the war by two years, but nobody can know that.

For an even harder cipher, the teleprinter cipher of the German high command, the post office engineer Tommy Flowers built <strong>Colossus</strong> in 1943: 1,600 valves, one of the first electronic computers. After the war most of them were smashed.

Enigma fell through <strong>people</strong>: through laziness, through standard phrases, and through the belief that it couldn’t happen. And the machine that broke ciphers was about to make them, too. On to <a href="scrambled-by-computer.html">Part 5</a>.''', None)]
problems = [
 ('Period', 'In principle after how many letters would the rotors be back where they started, if each simply carried the next along?', '26³ = 17,576. Owing to a quirk of the mechanism it was 26 × 25 × 26 = 16,900.'),
 ('Rotors', 'The navy had eight rotors and used three. How many orders?', '8 × 7 × 6 = 336.'),
 ('One cable', 'How many possibilities are there for a single plug cable?', '26 × 25/2 = 325.'),
 ('Crib', 'How likely is it that a wrong position for a crib of 13 letters is not ruled out?', '(25/26)¹³ = 60%. Long cribs are better: with 50 letters 14%.'),
 ('Bombe', 'A Bombe tested 17,576 positions in about 20 minutes. How long do 60 rotor orders take on 60 machines? On one?', '20 minutes; on one machine 20 hours.'),
 ('All', '1.6 × 10²⁰ settings, a modern computer with 10⁹ per second. How long?', '1.6 × 10¹¹ s, about 5,000 years. Even today one would need the trick.')]
openq = [('How much did it really shorten the war?', 'Estimates range from “hardly” to “by up to four years”. Without Enigma the Atlantic convoys would have had it harder.'), ('What was done with the knowledge?', 'Every attack could have given away that one was reading along. So one sometimes had to let things happen. About individual cases there is dispute to this day.'), ('What are they reading today?', 'We will learn it in thirty years at the earliest.')]
tryit = [('Test message.', 'In the first figure set the rotors to A, A, A without plugs and type AAAAA. You should get BDZGO, as on the real machine.'), ('There and back.', 'Encrypt your name, reset, and type the result.'), ('Paper Enigma.', 'Search for “paper Enigma”: three strips of paper round a tube do the same as the machine.'), ('Find the crib.', 'With which words do your e-mails almost always begin? That would be the crib for an attacker.')]
myths = [('Turing broke Enigma alone.', 'It was first broken in Poland seven years earlier, and at Bletchley by thousands together.'), ('The machine was poorly built.', 'It was excellent. It failed because of the reflector and above all because of habits.'), ('The Bombe tried all settings.', 'It looked for contradictions and could thus do almost without the plugboard.'), ('The Bombe was the first computer.', 'It could do only one thing. Colossus came closer.')]
keys = ['Rotors give every letter another alphabet.', 'Because of the reflector no letter can become itself.', 'Most of the settings come from the plugboard, but this can be got round.', 'Probable words, so-called cribs, were the way in.', 'Poland had broken Enigma already in 1932.']
quiz_intro = 'Ten quick questions on Enigma.'
people = [
 ('Marian Rejewski', '1905–1980<br>Poland', 'The wiring of Enigma (1932)', 'Later worked as an accountant in a factory and told nobody for decades.'),
 ('Alan Turing', '1912–1954<br>England', 'The Bombe and the naval Enigma', 'Chained the tea mug to the radiator. Was convicted for homosexuality in 1952 and officially pardoned only in 2013.'),
 ('Joan Clarke', '1917–1996<br>England', 'Breaking the naval Enigma', 'Had to be classed as a linguist to get a rise, and wrote on the form: “Languages: none”.'),
 ('Tommy Flowers', '1905–1998<br>England', 'Colossus (1943)', 'Paid part of it privately. The later reward did not cover the expenses.')]
REFS = {
 'rejewski1981': ref('Rejewski, M.', 1981, 'How Polish mathematicians broke the Enigma cipher', '<em>Annals of the History of Computing</em>, 3: 213–234.')}
glossary = [
 G('Enigma machine', 'A German cipher machine with rotors that used a different alphabet for every letter.', 'Enigma'),
 G('Crib (codebreaking)', 'A word that the attacker supposes to be in the message.'),
 G('Plugboard', 'The front panel of Enigma on which cables swapped pairs of letters.')]
