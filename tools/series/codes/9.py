title = 'Through the Side Door'
summary = 'The mathematics holds, and the safe is open all the same: because a chip hums, a comparison takes too long, chance was not chance, or somebody friendly rang up.'
stand = 'In 1995 the 22-year-old Paul Kocher found out that one can steal a key with a stopwatch. One doesn’t have to break the cipher. One only has to listen to how long the computer takes to think.'
tags = ['security', 'cryptography', 'side channels', 'randomness', 'hacking']
glance = (
 'how time, electricity and noise give away secrets, why bad chance is fatal, how somebody in the middle can read along, and why the human being is the most popular door.',
 'Parts 6 to 8.',
 'four interactive figures: a stopwatch attack, a power curve to read, a bad random generator and an eavesdropper in the middle, plus six worked problems.')
sections = [
 ('The Safe and the Stethoscope', '''
In films the burglar puts an ear to the safe and hears the wheels click. The safe has a million combinations, but the <strong>noise</strong> betrays each number singly.

Real spies were subtler. From 1945 a carved wooden eagle hung in the study of the American ambassador in Moscow, a gift from schoolchildren. For <strong>seven years</strong> nobody noticed that it contained a bug, without battery or wire.

Ciphers run on <strong>real</strong> devices. These take time, use electricity, get warm, hum and radiate. In the mathematical proof none of this occurs. Yet it is exactly there that information leaks out. This is called a <strong>side channel</strong>. Whoever wants to protect something must know how it is attacked: that is why this research is done in public.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From the wooden eagle to the chip that guesses too much.', 'The points are in order but not to scale.')),
 ('The Treacherous Stopwatch', '''
How does a program compare two words? Letter by letter, and at the first <strong>difference</strong> it stops. That is sensible and quick. And it is a <strong>leak</strong>: the more letters at the beginning are right, the longer it takes.

So an attacker tries A, B, C … as the first letter and measures the time. One takes some billionths of a second longer: that is the right one. Then the second. For six letters one does not need 300 million attempts but <strong>6 times 26</strong>. Here it is again, the partial credit from Part 2!

The differences are tiny and drown in noise. But whoever measures a thousand times and takes the average will see them. In 1996 Paul <strong>Kocher</strong> showed that in this way even RSA keys can be measured. [[kocher1996]] The remedy: always compare <strong>all</strong> letters, even if the first was wrong already.''', ('watch', 'The stopwatch.', 'Measure until one bar stands out.')),
 ('What the Plug Reveals', '''
A chip calculates an RSA power by going through the digits of the secret exponent one by one. At each digit it <strong>squares</strong>. If the digit is a 1, it <strong>multiplies</strong> in addition. Multiplying needs more electricity.

If one measures the power consumption of the chip card, one sees peaks, and one can simply <strong>read off</strong> the key: peak with a neighbour means 1, single peak means 0. In 1999 Kocher and colleagues showed this with cards that were in use all over the world. [[kocher1999]]

Others have recovered keys from the <strong>whine</strong> of a laptop, with a telephone lying next to it, or from the flicker of a light. The remedy is always the same: the device must do <strong>the same</strong> in every case, whatever the secret is, even if this takes longer.''', ('power', 'Read the key off the curve.', 'Each peak is a calculation.')),
 ('Chance That Was None', '''
Every key needs <strong>chance</strong>. But computers do as they are told. They calculate “random” numbers from a starting value. If the attacker knows that, they know everything.

In 2006 somebody tidied up the program of the Linux distribution Debian and deleted a line that seemed superfluous. It had been the one that supplied chance. For <strong>two years</strong> there were only 32,767 different keys per type on all these computers. Anyone could make them all in an afternoon. In 2012 researchers compared millions of public keys from the internet and found that one in two hundred could be cracked because two devices had happened to draw the <strong>same prime number</strong>. [[heninger2012]]

Good chance comes from nature: from thermal noise, from the timing of keystrokes, at one company from a wall of a hundred <strong>lava lamps</strong>.''', ('chance', 'Good chance, bad chance.', 'Look for the pattern.')),
 ('The Friendly Person in the Middle', '''
Remember the exchange of paint in Part 6. Eve could only listen. But what if somebody can also <strong>change</strong> messages? Let us call them Mallory. Mallory sits at the Wi-Fi of the café, agrees on one secret with Alice and <strong>another</strong> one with Bob, decrypts everything, reads it, encrypts it anew and passes it on. Neither notices anything.

Against this only one thing helps: Alice has to <strong>check</strong> that the number really comes from Bob. That is what signatures and certificates are for. And that is why you should take the browser’s warning “This connection is not secure” seriously.

In messengers you can compare a <strong>security number</strong> with your friend, best of all when you meet. If the numbers are the same, nobody is sitting in between.''', ('middle', 'Somebody is in between.', 'With and without signatures.')),
 ('The Weakest Link Has Ears', '''
In 2020 three young people got into the accounts of Barack Obama, Elon Musk and Apple on Twitter. They had not cracked any cipher. They had <strong>telephoned</strong> employees and said they were from the IT department.

One calls that <strong>social engineering</strong>. It uses what is good about people: helpfulness, respect, hurry. The only remedy is a simple rule: if something is urgent and secret, <strong>call back</strong>, on a number you already know.

And a device that gets no updates is a house with a hole in the wall. Most attacks use gaps that were closed <strong>months</strong> ago.

So far the mathematics has held. But there is a machine on the horizon that breaks the mathematics itself. On to <a href="after-the-quantum-computer.html">Part 10</a>.''', None)]
problems = [
 ('Partial credit', 'A code of 8 letters: attempts without and with a stopwatch?', '26⁸ = 2 × 10¹¹ against 8 × 26 = 208 (each measured many times).'),
 ('Averaging', 'The noise is 100 times larger than the difference. How often does one have to measure, roughly?', 'Noise falls with the root: 100² = 10,000 times, better a few times more.'),
 ('Reading', 'Peaks: square-multiply, square, square-multiply, square-multiply. What are the digits?', '1 0 1 1 = 11.'),
 ('Debian', '32,767 keys, one test takes a tenth of a second. How long?', 'Less than an hour.'),
 ('Common prime', 'n₁ = 2,173 and n₂ = 2,491 have a prime in common. Which one?', 'Every common divisor also divides the difference 318 = 2 × 3 × 53. It is 53: 2,173 = 41 × 53 and 2,491 = 47 × 53.'),
 ('Middle', 'Alice has the common number 11 with Mallory, and Bob has 7. What would a comparison of security numbers show?', 'Different numbers: somebody is in between.')]
openq = [('Can one build a computer without side channels?', 'Modern processors guess in advance what will come next and leave traces in doing so (Spectre, 2018). Without this guessing they would be much slower.'), ('Should one publish gaps?', 'Today one usually tells the maker first and waits 90 days. Secret services on the other hand hoard some of them.'), ('Is open software safer?', 'Anyone can look for mistakes. But someone also has to do it: the Heartbleed bug stood openly in the code for two years.')]
tryit = [('Combination lock.', 'With a cheap bicycle lock, pull and turn the wheels slowly. Do you feel the right digit? That is a side channel.'), ('Who is typing?', 'Close your eyes and listen to somebody typing. Can you recognise the space bar?'), ('Security number.', 'Open the security number in your messenger and compare it with a friend.'), ('Update.', 'Which device in your home has received no update for the longest time? Often it is the router.')]
myths = [('If the cipher is good, the system is safe.', 'Almost all real break-ins go round it.'), ('A computer makes real chance.', 'Without help from outside it only calculates numbers that look random.'), ('Only stupid people fall for tricks.', 'Experts do too, if they are tired and it is urgent.'), ('Public Wi-Fi is always deadly.', 'With the lock in the browser the contents are protected. Warnings must not be clicked away, though.')]
keys = ['Devices betray secrets through time, electricity, noise and heat.', 'Protection: always do the same, whatever the secret is.', 'Without good chance every key is worthless.', 'Without checking who one is talking to, somebody may sit in the middle.', 'People are the most frequent way in, and a call back is the best remedy.']
quiz_intro = 'Ten quick questions on attacks by the side door.'
people = [
 ('Paul Kocher', 'United States', 'Attacks with stopwatch and power meter (1996–1999)', 'Had actually studied biology.'),
 ('Leon Theremin', '1896–1993<br>Russia', 'The bug in the wooden eagle (1945)', 'Also invented the musical instrument that one plays without touching it.'),
 ('Nadia Heninger', 'United States', 'Finding weak keys all over the internet (2012)', 'The team warned dozens of manufacturers. Many never replied.'),
 ('Kevin Mitnick', '1963–2023<br>United States', 'Break-ins by telephone', 'Later advised companies on how to keep out intruders.')]
REFS = {
 'kocher1996': ref('Kocher, P. C.', 1996, 'Timing attacks on implementations of Diffie–Hellman, RSA, DSS, and other systems', '<em>Advances in Cryptology – CRYPTO ’96</em>, 104–113.'),
 'kocher1999': ref('Kocher, P., Jaffe, J. and Jun, B.', 1999, 'Differential power analysis', '<em>Advances in Cryptology – CRYPTO ’99</em>, 388–397.'),
 'heninger2012': ref('Heninger, N. et al.', 2012, 'Mining your Ps and Qs: detection of widespread weak keys in network devices', '<em>Proceedings of the 21st USENIX Security Symposium</em>, 205–220.')}
glossary = [
 G('Side-channel attack', 'An attack that uses time, power consumption, sound or similar traces of a device instead of breaking the cipher.', 'side channel', 'side channels'),
 G('Man-in-the-middle attack', 'An attack in which somebody sits unnoticed between two parties and passes on altered messages.'),
 G('Social engineering', 'Deceiving people in order to get at information or access.')]
