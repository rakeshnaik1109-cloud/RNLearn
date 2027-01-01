title = 'Passwords and People'
summary = 'The most frequent password in the world is 123456. Why clever substitutions do not help, how good websites store something they don’t know themselves, and what really protects you.'
stand = 'In 1961 a computer at MIT got the first passwords. In 1962 a student printed out the whole list in order to get more computing time. That is how quickly it went.'
tags = ['security', 'passwords', 'psychology', 'internet', 'cryptography']
glance = (
 'how long guessing takes, what attackers know about people, why equal passwords must look different in a database, and how a telephone calculates a code without a network.',
 'Part 7.',
 'four interactive figures: a password to build, a list of guesses, a stolen database and a code generator, plus six worked problems.')
sections = [
 ('Open Sesame', '''
Passwords are old. Roman guards passed the watchword on in the evening on a little wooden tablet. Ali Baba needed only to listen once.

With the computer came a new situation: a word has to be proof against an attacker who can make not three but <strong>billions</strong> of attempts. And a human being today has not one but a hundred accounts.

For this our memory is not built. So we help ourselves: we take the dog’s name, hang a 1 on the end and use it <strong>everywhere</strong>. The attackers know that. In 2009 a list of 32 million passwords in plain text was stolen from a company called RockYou. For attackers it became a kind of <strong>textbook of human nature</strong>.''', None),
 ('The Story at a Glance', 'Tap any point on the timeline to read about it.', ('From the watchword to the passkey.', 'The points are in order but not to scale.')),
 ('Long Beats Complicated', '''
How good is a password? Only one thing counts: how many <strong>attempts</strong> does a clever attacker need? For truly random characters that is easy to work out: the number of characters to the power of the length. The <strong>length</strong> is in the exponent. So it wins.

Eight random characters of every kind: 6 quadrillion. Sixteen random small letters: seven million times more. And four to six words picked by <strong>dice</strong> from a list are about as good and can be remembered: “lamp river button cloud sheep seven”.

The important word is “random”. “P@ssw0rd!” has capitals, digits and special characters and passes every test on a website. It falls in the <strong>first second</strong>, because attackers have long known all those substitutions.''', ('strength', 'How long does it hold?', 'Build a password.')),
 ('What People Choose', '''
People are not random generators. In every stolen list <strong>123456</strong> comes first, followed by password, qwerty and iloveyou. One person in a hundred to two hundred uses one of the top <strong>ten</strong>. [[bonneau2012]] Birthdays, football clubs and pets follow.

So an attacker does not try aaaa, aaab, aaac. They start with the most <strong>popular</strong> ones. With a hundred million attempts they have a good half of all passwords.

It is worse still with <strong>reuse</strong>. If a small forum is broken into and you have the same password for your mail, then all your accounts are open: through the mail one can reset all the others. This is done fully automatically with billions of stolen pairs. Most “hacked” accounts weren’t hacked at all. Somebody had the <strong>key</strong>.''', ('guess', 'How far does one get by guessing?', 'Attempts and share of accounts.')),
 ('Storing Without Knowing', '''
A website must be able to check your password. But if it <strong>stores</strong> it, everything is gone when it is broken into. The solution comes from Part 7: one stores only the <strong>fingerprint</strong>. When you log in, it is calculated anew and compared. Therefore a good website can never send you your password. If one does, run.

But equal passwords give equal prints. And attackers have worked out tables with billions of them in advance. So one adds a random <strong>salt</strong> for each user, which may be stored openly next to it. Now all look different, and every table is worthless.

Finally one makes the calculation deliberately <strong>slow</strong>: a tenth of a second and a lot of memory. You do not notice. For the attacker it means a billion times fewer attempts. [[provos1999]]''', ('salt', 'A stolen database.', 'With and without salt.')),
 ('Something You Have', '''
Three things can prove who you are: something you <strong>know</strong>, something you <strong>have</strong>, something you <strong>are</strong>. Two of them together are far more than twice as good, because the thief in another country doesn’t have your telephone.

An app that shows six digits needs no network. At the beginning it receives a secret through a QR code. After that telephone and website each calculate the same: fingerprint of <strong>secret plus time</strong>, of which six digits. After 30 seconds it is worthless.

But if you type the code into a <strong>fake</strong> page, it is used immediately. Against that only <strong>passkeys</strong> and security keys help: they sign with a private key, as in Part 7, and do so only for the <strong>real</strong> address. There is nothing left that one could reveal by mistake. Fingerprint or face only unlock the device itself.''', ('code', 'Six digits from secret and time.', 'Turn the clock.')),
 ('What Really Helps', '''
The rules of the past, “change it every three months, at least one special character”, have proved <strong>harmful</strong>: they lead to Summer2026! and then Autumn2026!. The American standards office took them back in 2017, and the author of the original rules apologised.

What helps, in this order: a <strong>password manager</strong> that invents and remembers a different long one for every account. A long sentence made of random words for the manager itself and for your mail. Two-step login for mail and bank. Passkeys, where there are any.

And <strong>mistrust</strong>: the majority of break-ins begin with a message that creates urgency. Against the cleverest lock there is always an easier way: through the window. On to <a href="through-the-side-door.html">Part 9</a>.''', None)]
problems = [
 ('Eight', 'How many passwords are there with 8 characters out of 95?', '95⁸ = 6.6 × 10¹⁵.'),
 ('Sixteen', 'And with 16 small letters?', '26¹⁶ = 4.4 × 10²², 6.6 million times as many.'),
 ('Words', 'Five words from a list of 7,776. How many bits is that?', '5 × 12.9 = 65 bits.'),
 ('Speed', 'A graphics card tests 10¹¹ simple prints per second. How long for 95⁸?', '66,000 s: 18 hours.'),
 ('Slow', 'With a slow function it manages 10⁵ per second. How long now?', '2,100 years.'),
 ('PIN', 'A card with a 4-digit PIN is locked after 3 attempts. What chance does a thief have?', '3 in 10,000 with a random PIN. With 1234 first, a good deal more: about one in ten people is said to use it.')]
openq = [('Will passwords die out?', 'Bill Gates announced it in 2004. Passkeys could manage it. But what happens if one loses all devices?'), ('Is the face a good key?', 'It is convenient. But one cannot change it if it is stolen, and somebody can hold the telephone in front of you.'), ('Who remembers for those who forget?', 'People with dementia, children and people without a smartphone are easily locked out by good security.')]
tryit = [('Roll dice for words.', 'Look for a “diceware” list and roll six words. Make up a little story with them.'), ('Count your accounts.', 'For how many do you use the same password? Start with the mail.'), ('Check for leaks.', 'There are well-known services that tell you whether your address appears in stolen databases. Yours probably does.'), ('Strength meter.', 'Think of how many attempts “Liverpool1892!” would survive if somebody knew you liked football. Never type real passwords into test pages.')]
myths = [('Special characters make a password safe.', 'Attackers know all the usual substitutions. Length and chance count.'), ('One must change passwords regularly.', 'Only if there is a reason. Otherwise people choose worse ones.'), ('A password manager puts all eggs in one basket.', 'Yes, but in a strongly guarded one. Without it there are a hundred baskets with the same egg.'), ('Nobody is interested in my account.', 'Nobody has to be. It is done automatically with everybody.')]
keys = ['Length beats complexity, and chance beats cleverness.', 'Attackers begin with what people like to choose.', 'Good websites store only salted, slow fingerprints.', 'A different password for every account prevents the chain reaction.', 'A second factor or a passkey stops most attacks.']
quiz_intro = 'Ten quick questions on passwords.'
people = [
 ('Fernando Corbató', '1926–2019<br>United States', 'The first computer passwords (1961)', 'Later called them a nightmare and had three pages full of them.'),
 ('Robert Morris', '1932–2011<br>United States', 'Salt for passwords (1970s)', 'The son’s worm crippled a tenth of the internet in 1988.'),
 ('Lorrie Cranor', 'United States', 'What people really do with passwords', 'Sewed a dress from the 500 most frequent ones.'),
 ('Bill Burr', 'United States', 'The rules of 2003', 'In 2017: “Much of what I did I now regret.”')]
REFS = {
 'bonneau2012': ref('Bonneau, J.', 2012, 'The science of guessing: analyzing an anonymized corpus of 70 million passwords', '<em>IEEE Symposium on Security and Privacy</em>, 538–552.'),
 'provos1999': ref('Provos, N. and Mazières, D.', 1999, 'A future-adaptable password scheme', '<em>USENIX Annual Technical Conference</em>, 81–91.')}
glossary = [
 G('Salt (cryptography)', 'A random addition to each password before its fingerprint is calculated, so that equal passwords look different.'),
 G('Two-factor authentication', 'Logging in with two different proofs, such as a password and a code from a telephone.'),
 G('Passkey', 'A login with a private key stored on a device instead of a password.', 'passkeys'),
 G('Phishing', 'Luring people to forged pages or messages in order to get their access data.')]
