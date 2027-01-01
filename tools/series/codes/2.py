title = 'Crack a Cipher Yourself'
summary = 'A jumbled alphabet has more keys than there are grains of sand on Earth, and yet you will read it in half an hour. The letters give themselves away, because E is E in every disguise.'
stand = 'In Baghdad in the 9th century the scholar al-Kindi counted letters. That sounds dull. It was one of the cleverest ideas in the history of secrets, and for eight hundred years nobody in Europe knew of it.'
tags = ['cryptography', 'codebreaking', 'statistics', 'language', 'history']
glance = (
 'why languages have a fingerprint of letters, how to solve a jumbled alphabet step by step, what neighbours reveal, and how much text an attacker needs.',
 'Part 1.',
 'four interactive figures: two bar charts to slide over each other, a real cipher to crack, a table of letter pairs and a calculation of the length needed, plus six worked problems.')
sections = [
 ('Counting in Baghdad', '''
In the House of Wisdom in Baghdad scholars were collecting and translating the knowledge of the world. Among them was Abu Yusuf <strong>al-Kindi</strong>, who wrote about music, medicine, tides, and about secret messages.

Al-Kindi’s advice: take a long, ordinary text in the same language and <strong>count</strong> how often each letter occurs. Then count the signs of the secret text. The most frequent sign is probably the most frequent letter, the second most frequent the second, and so on. [[alkadi1992]]

The disguise changes the <strong>clothes</strong> of the letters but not their <strong>habits</strong>. An E that is now called Q still turns up everywhere, still stands at the ends of words, and still likes to appear double.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From al-Kindi to the computer.', 'The points are in order but not to scale.')),
 ('The Fingerprint of a Language', '''
In English about every <strong>eighth</strong> letter is an E. Then come T, A, O, I, N. At the far end stand J, X, Q and Z, which hardly occur. Every language has its own profile: German has even more E and N, Italian is full of vowels.

Samuel Morse used this: E is a single dot, Q is long. Scrabble uses it too. And an attacker uses it against Caesar: one puts the two bar charts <strong>on top of each other</strong> and slides until the hills fit. One doesn’t have to read a single word for it, so a computer can do it as well.

In 1939 Ernest Vincent Wright published a novel of 50,000 words without a single E. It is hard to read, and it would have made the code breakers’ work harder too.''', ('freq', 'Slide until it fits.', 'Find the key without reading.')),
 ('Now You', '''
Here is a real cipher with a jumbled alphabet: 4 × 10²⁶ possible keys. The spaces have been left in, and that helps a great deal. This is how you go about it:

<strong>Single letters</strong> standing alone are almost always A or I. <strong>Three-letter words</strong> that come up often are THE or AND. The most frequent sign is probably E. Once you have THE, you have three letters in one go, and other words begin to show: TH_T can only be THAT.

Each correct letter makes the next <strong>easier</strong>. That is the real weakness: one doesn’t have to guess the whole key at once. One gets partial credit. A good modern cipher gives none: 127 of 128 digits correct looks exactly as wrong as none at all.''', ('crack', 'Crack a real cipher.', 'Tap a sign in the text, then the letter you think it is.')),
 ('Letters and Their Neighbours', '''
Sometimes counting alone is not enough: T, A and O are about equally frequent. Then one looks at the <strong>company</strong> they keep. After Q almost always comes U. H likes to stand behind T, hardly ever before it. Vowels mix with everybody, consonants are choosy.

Such habits can be seen in a table of all <strong>pairs</strong>. In a random text it is evenly grey. In real language it has bright spots, and these move along with the disguise.

This is how computers solve such ciphers: they start with any key, swap two letters, and look whether the pairs have become more <strong>English</strong>. If so, they keep the swap. After a few thousand steps the text is there, in less than a second.''', ('pairs', 'Who stands next to whom?', 'Compare real language with chance.')),
 ('How Much Text Does One Need?', '''
Suppose you intercept only three letters: XQV. That could be <strong>any</strong> word with three different letters: CAT, DOG, SUN. Nobody can break that, not even with all the computers in the world. With thirty letters on the other hand there is usually only <strong>one</strong> meaningful solution.

Claude Shannon calculated this limit. Language is <strong>redundant</strong>: with 26 letters one could say 4.7 bits per letter, but English says only about 1.5. Every letter is thus to a large part predictable, and this surplus is what the attacker lives on. For a jumbled alphabet 25 to 30 letters suffice in principle. In practice one likes to have a hundred.

And if the key is as <strong>long</strong> as the text? Then the limit is never reached. Remember this thought for Part 3.''', ('length', 'How long must the text be?', 'Choose a cipher and a length.')),
 ('A Queen Loses Her Head', '''
In 1586 Mary, Queen of Scots, was sitting in captivity and writing to people who planned to murder Elizabeth I. Her cipher had signs for letters and for common words. The letters were smuggled in beer barrels. The smuggler was a <strong>double agent</strong>.

Thomas Phelippes, who worked for the English secretary of state, counted signs, read everything, and even added a forged postscript asking for the <strong>names</strong> of the conspirators. Mary was beheaded.

The moral: a weak cipher is <strong>worse</strong> than none, because one writes more openly. So something better was needed: an E that is called something different every time. On to <a href="the-cipher-nobody-could-read.html">Part 3</a>.''', None)]
problems = [
 ('Count', 'In a text of 400 letters Q occurs 49 times, more than any other. What is it probably?', 'E: 12%.'),
 ('Shift', 'In a Caesar text J is the most frequent letter. What is the key?', 'E → J: 5.'),
 ('Word', 'GSV XZG with the alphabet reversed (A = Z, B = Y …)?', 'THE CAT.'),
 ('Pattern', 'A word has the form 1-2-3-3-2-4. LETTER, SUMMER or HAMMER?', 'LETTER: L-E-T-T-E-R. In SUMMER and HAMMER second and fifth are different.'),
 ('Length', 'A jumbled alphabet has 88 bits of key. Redundancy is 3.2 bits per letter. How long must the text be?', '88/3.2 = 28 letters.'),
 ('Random', 'In a text of random letters how often does E occur?', '1/26 = 3.8%, like every other letter.')]
openq = [('Who was the Zodiac?', 'A murderer in California sent ciphers. One with 340 signs was solved only in 2020, by three amateurs and a computer. It did not contain a name.'), ('What is written in Linear A?', 'The script of Minoan Crete has not been read. Counting helps little if the language is unknown.'), ('Can computers read any old cipher?', 'They now read handwriting too and have opened hundreds of letters of kings and popes. But very short texts remain closed.')]
tryit = [('Count yourself.', 'Count the letters of half a page of a book. Is E in front? By how much?'), ('Cipher for friends.', 'Write 100 words with a jumbled alphabet of your own and let somebody crack it. How long do they need?'), ('Without E.', 'Try writing three sentences without an E.'), ('Make it harder.', 'Use three different signs for E. What does that do to the bar chart?')]
myths = [('So many keys cannot be tried.', 'Nobody needs to. One solves the cipher letter by letter.'), ('Strange symbols are safer than letters.', 'For counting it makes no difference whether a sign is called Q or looks like a flower.'), ('One must be a genius for it.', 'Patience and a table of frequencies are enough.'), ('Short messages are easier to crack.', 'The shorter, the harder. With three letters it is impossible.')]
keys = ['Every language has a typical frequency of letters.', 'A jumbled alphabet changes the names of letters but not their habits.', 'One can solve it bit by bit, as each letter found helps with the next.', 'Pairs of letters reveal even more than single ones.', 'Below a certain length every cipher has several solutions.']
quiz_intro = 'Ten quick questions on breaking ciphers.'
people = [
 ('Al-Kindi', 'about 801–873<br>Baghdad', 'The oldest known text on code breaking', 'The manuscript was rediscovered in an archive in Istanbul in the 20th century.'),
 ('Thomas Phelippes', 'about 1556–1625<br>England', 'Deciphering the letters of Mary, Queen of Scots (1586)', 'Ended up in the debtors’ prison later.'),
 ('Jean-François Champollion', '1790–1832<br>France', 'Reading the hieroglyphs (1822)', 'Began with the names of rulers, which stood in a frame.'),
 ('Alice Kober', '1906–1950<br>United States', 'Patterns in Linear B', 'Filled 180,000 index cards, in wartime on the backs of greetings cards. Michael Ventris solved the script in 1952 on this basis.')]
REFS = {
 'alkadi1992': ref('Al-Kadi, I. A.', 1992, 'The origins of cryptology: the Arab contributions', '<em>Cryptologia</em>, 16: 97–126.')}
glossary = [
 G('Frequency analysis', 'Breaking a cipher by counting how often each sign occurs.'),
 G('Unicity distance', 'The length of text from which on a cipher has in principle only one meaningful solution.')]
