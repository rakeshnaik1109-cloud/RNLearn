title = 'After the Quantum Computer'
summary = 'One machine could open the padlocks of the internet. Why new ones are already being fitted, what lattices have to do with it, and how to prove a secret without giving it away.'
stand = 'Somewhere encrypted messages are lying on hard disks, and somebody is waiting for a machine that does not yet exist. “Harvest now, decrypt later” is what it is called. For some secrets it is already too late.'
tags = ['cryptography', 'quantum computers', 'post-quantum', 'mathematics', 'future']
glance = (
 'how a quantum computer would break RSA, which puzzles remain hard for it too, how small errors make a lock, and why one can prove a secret without revealing it.',
 'Parts 6 and 7.',
 'four interactive figures: the rhythm in the powers, a lattice with a good and a bad view, equations with small errors and a cave with a magic door, plus six worked problems.')
sections = [
 ('A Machine That Hears Rhythm', '''
In 1994 the mathematician Peter <strong>Shor</strong> showed that a quantum computer could factorise large numbers <strong>quickly</strong>. [[shor1994]] The same applies to Diffie–Hellman and elliptic curves. So everything from Part 6 would fall at one blow.

Such a machine must be big, though. Today’s have some hundreds to thousands of <strong>noisy</strong> quantum bits. To break RSA one would need, by estimates of recent years, somewhere under a million to some millions, running almost without error for days. Perhaps in ten years, perhaps in thirty, perhaps never.

Why worry now? Because replacing ciphers takes fifteen years. And because secrets can be <strong>stored</strong>. If your health data must stay secret for fifty years, then today is too late rather than too early.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From Shor to the new standards.', 'The points are in order but not to scale.')),
 ('The Rhythm in the Powers', '''
In Part 6 the powers hopped about on the clock without any order. That is not quite true. After a while they <strong>repeat</strong>: the same sequence starts again. The length of this cycle is the <strong>period</strong>.

And whoever knows the period can break up the number! With 15 and the base 2 the sequence runs 2, 4, 8, 1, 2, 4, 8, 1: period 4. Half of it is 2, and 2² = 4. Take 4 − 1 = 3 and 4 + 1 = 5: there are the factors.

An ordinary computer has to walk through the cycle, and with 617 digits this is longer than the universe has atoms. A quantum computer feels all the powers at once and hears the <strong>beat</strong>, like a musician. How it does this is in <a href="shors-algorithm.html">Shor’s Algorithm</a>.''', ('period', 'Find the rhythm, break the number.', 'Choose a number and a base.')),
 ('Lost in the Lattice', '''
So one looks for puzzles in which there is no rhythm. The most promising one: <strong>lattices</strong>. Imagine an orchard with regularly planted trees. You are standing somewhere in between. Which tree is the nearest?

In the plane that is child’s play. But everything depends on how the lattice is <strong>described</strong>: by two short steps almost at right angles, or by two very long ones almost in the same direction. Both lead to the same trees. With the good description you find the nearest tree by simple rounding. With the bad one you land far off.

Now the trick: give everyone the <strong>bad</strong> description and keep the <strong>good</strong> one. That is a padlock. In two dimensions anyone could find the good one. In <strong>five hundred</strong> or more nobody knows how, and a quantum computer doesn’t either.''', ('lattice', 'Which tree is the nearest?', 'Two descriptions of the same lattice.')),
 ('Equations with Small Errors', '''
At school you learnt to solve equations: three unknowns, three equations, done. Now add a <strong>small random error</strong> to each result. Not 17 but 18, not 4 but 3. In this way the school task becomes one of the hardest problems there is, if there are enough unknowns.

Oded <strong>Regev</strong> found this in 2005: “learning with errors”. [[regev2005]] Whoever knows the secret sees at once that everything fits except for little errors. Everybody else sees only <strong>noise</strong>.

In 2024 the American standards office NIST published the first new standards after an eight-year worldwide competition. The most important, <strong>ML-KEM</strong>, is based on this. Your browser probably uses it already, as a precaution <strong>together</strong> with the old one: whoever wants to read along must break both.''', ('errors', 'A line in the noise.', 'Find the secret factor.')),
 ('Proving Without Revealing', '''
Cryptography can do things that sound like magic. In 1985 Shafi Goldwasser, Silvio Micali and Charles Rackoff asked: can I <strong>convince</strong> you that I know a secret without your learning anything about it? [[goldwasser1985]]

Imagine a ring-shaped <strong>cave</strong> with a magic door at the back. Peggy claims to know the word. Peggy walks in, left or right, and you don’t see which. Then you call: “Come out on the left!” If Peggy knows the word, that always works. If not, in half of the cases. After twenty rounds the chance of a fraud is one in a <strong>million</strong>. But the magic word you still don’t know.

With this one can prove that one is over 18 without showing one’s date of birth. And since 2009 one can even <strong>calculate</strong> with encrypted data without decrypting them (Craig Gentry). That is how a cloud could evaluate your health data without seeing them.''', ('cave', 'The cave with the magic door.', 'Does Peggy really know the word?')),
 ('The Old Question', '''
For 2,500 years it has been the same contest: somebody wants to keep something to themselves, and somebody wants to know it. Today for the first time in history an ordinary person has a cipher in their pocket that no state in the world can break.

Is that <strong>good</strong>? It protects dissidents, patients and journalists, and criminals too. Every few years governments demand a back door. Mathematics gives no answer to whether we want that. It only says: a door for the good alone <strong>does not exist</strong>.

If you want to go on: with photons one can notice eavesdroppers, in the <a href="../series/quantum-communication-series.html">Quantum Communication</a> series. How quantum computers work is in <a href="../series/quantum-computing-series.html">Quantum Computing from Scratch</a>. And what information really is is told by <a href="../series/signals-and-information-series.html">Signals and Information</a>.''', None)]
problems = [
 ('Period', 'Calculate the powers of 7 modulo 15. What is the period?', '7, 4, 13, 1: period 4.'),
 ('Factor', 'Use 7² = 49 → 4 modulo 15.', '4 − 1 = 3, 4 + 1 = 5: 15 = 3 × 5.'),
 ('Rounds', 'How many rounds in the cave until a cheat gets through with less than one in a thousand?', '10: (1/2)¹⁰ = 1/1,024.'),
 ('Time', 'Data must stay secret for 25 years, and the changeover takes 10. In how many years may the quantum computer come at the earliest?', 'In 35. Otherwise one is too late.'),
 ('Error', 'Secret s = 3, modulo 17, a = 8, error +1. What is b?', '8 × 3 + 1 = 25 → 8.'),
 ('Size', 'An elliptic-curve key has 32 bytes, an ML-KEM key 1,184. How many times larger?', '37 times. That is the price, but it hardly matters for a web page.')]
openq = [('Are lattices really safe?', 'In 2022 another finalist of the competition, SIKE, was broken by an ordinary laptop within an hour. So one wants several methods with different foundations.'), ('When will the machine come?', 'In surveys most experts give it a real chance by the mid-2030s to 2040s. Such forecasts have often been wrong, in both directions.'), ('Does every secret have a right to exist?', 'Between privacy and prosecution there is no mathematical solution, only a political one.')]
tryit = [('Cave at home.', 'Play the cave with a flat that has a circular route. Somebody “knows” how to open a door. After how many rounds do you believe it?'), ('Colour proof.', 'Two balls, red and green, look the same to a colour-blind friend. How can you prove that they differ without saying which is red?'), ('Look inside.', 'Look in your browser’s connection details for “ML-KEM” or “Kyber”.'), ('Fifty-year secret.', 'Which of your messages must still be secret in thirty years?')]
myths = [('Quantum computers break every cipher.', 'AES with 256 bits and good hash functions hold. The public-key methods of Part 6 fall.'), ('Post-quantum cryptography needs quantum computers.', 'It runs on any ordinary telephone.'), ('A proof must show what it proves.', 'Zero-knowledge proofs convince without revealing anything.'), ('We can wait until the machine is there.', 'What has been recorded today can be read then.')]
keys = ['A quantum computer could find the period of powers and so break RSA.', 'Lattice problems are considered hard even for quantum computers.', 'Equations with small errors make a modern padlock.', 'The first new standards were published in 2024 and are already in use.', 'One can prove that one knows something without giving it away.']
quiz_intro = 'Ten quick questions on the future of secrets.'
people = [
 ('Peter Shor', 'United States', 'Factorising with quantum computers (1994)', 'A year later also found out how to correct their errors.'),
 ('Miklós Ajtai', 'Hungary, United States', 'Lattices as a foundation for ciphers (1996)', 'Showed that average cases are as hard as the worst.'),
 ('Oded Regev', 'Israel, United States', 'Learning with errors (2005)', 'Received the Gödel Prize for it in 2018.'),
 ('Craig Gentry', 'United States', 'Calculating with encrypted data (2009)', 'Had been a lawyer before and found it boring.')]
REFS = {
 'shor1994': ref('Shor, P. W.', 1994, 'Algorithms for quantum computation: discrete logarithms and factoring', '<em>Proceedings of the 35th Annual Symposium on Foundations of Computer Science</em>, 124–134.'),
 'regev2005': ref('Regev, O.', 2005, 'On lattices, learning with errors, random linear codes, and cryptography', '<em>Proceedings of the 37th ACM Symposium on Theory of Computing</em>, 84–93.'),
 'goldwasser1985': ref('Goldwasser, S., Micali, S. and Rackoff, C.', 1985, 'The knowledge complexity of interactive proof-systems', '<em>Proceedings of the 17th ACM Symposium on Theory of Computing</em>, 291–304.')}
glossary = [
 G('Lattice cryptography', 'Ciphers that rest on the difficulty of finding the nearest point in a lattice with very many dimensions.'),
 G('Learning with errors', 'The problem of finding the unknowns of equations whose results contain small random errors.'),
 G('Zero-knowledge proof', 'A proof that one knows a secret without revealing anything about it.', 'zero-knowledge proofs'),
 G('Homomorphic encryption', 'Encryption that lets others calculate with the data without decrypting them.')]
