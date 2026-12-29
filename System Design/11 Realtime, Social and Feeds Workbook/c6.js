{
COURSE.push({ id: 'c6', num: '6', title: 'Tags on words and pictures', blurb: 'A tag points from a piece of text to a page, or from a place in a photo to a person. Finding it is easy. Keeping it right is the work: when the text is corrected, when two alphabets look alike, when a million people use the same tag in one hour, and when the photo is turned and cut.', lessons: [

{ id: 'l1', lv: 1, title: 'A # is a decision', goal: 'Write the rule for a hashtag before writing the code for it.', b: [
 ['p', R`Oskar writes under his photo: “Up at 4 for #Sunrise!” A tap on #Sunrise should lead to all photos with this tag. So the program must find the tags in the text. “Everything after the #”, says somebody. Up to where?`],
 ['p', R`Look at the cases that people really write: “(#snow)”, “#Alps,#MontBlanc”, “we are #1”, and the address “trail.example/map#hut”. A program can only follow a rule. Somebody must <b>choose</b> it.`],
 ['viz', 's11_parse', 'Three rules, eight texts. Find a text where the first rule invents a word that nobody wrote.'],
 ['rule', 'What the rule must say', R`<b>Before the #:</b> start of the text, a space or a sign. Not a letter, not a slash.<br>
<b>Inside:</b> letters of all languages with their accents, digits, the underscore. And emoji: yes or no?<br>
<b>End:</b> the first character that is not allowed inside. The bracket and the full stop stay outside.<br>
<b>Limits:</b> how long, how many per post, and what happens with the 31st?`],
 ['ex', 'Why the limits matter', R`A spammer writes 2,000 tags into one text. Trailmates gets 4 million posts per day, normally with 3 tags each.`, [
   R`Normal: $4\,\text{million} \times 3 = 12$ million entries per day, about 140 per second.`,
   R`1,000 spam posts with 2,000 tags: 2 million entries, one sixth of the whole day, from one person.`,
   R`With a limit of 30 per post: 30,000 entries. Harmless.`,
   R`Decide what the writer sees: refuse the post with a message, or take the first 30 and say so. Silently ignoring the rest leads to letters from users ✓`]],
 ['p', R`The Unicode organisation has written down a rule for hashtags in all languages (Annex 31, with the name “hashtag identifiers”). Begin there and not with your own list of letters. There are over 150,000 characters, and you do not know which of them is a letter in Tamil.`],
 ['trap', R`The sign <code>\w</code> (“word character”) in regular expressions. In JavaScript it means only a–z, A–Z, 0–9 and _. In Python it also means é and ü. But in Hindi, some vowels are signs that are added to a letter, and Python does not count them: from #हिन्दी only the first letter is left. The same program text, different results, in the same company.`],
 ['ck', { k: 'num', q: R`Take the third rule of the figure (letters of all languages, only digits do not count, a hyphen ends the tag). How many tags does this text have? “Day #3: #Zürich-#Uetliberg (#fog), map at hut.example/#top”`, a: 3, l: 'tags', hint: R`Go through the five # one by one.`, sol: R`#3 is only digits. #Zürich and #fog count. #Uetliberg follows a hyphen, which is neither a letter nor a slash, so it counts, too. #top follows a slash. Together 3.`, miss: [[4, R`Look at what stands before #top.`], [2, R`What stands directly before #Uetliberg? Is it a letter?`]] }],
 ['ck', { k: 'choice', q: R`The app marks the tags in blue while typing, with its own rule in JavaScript. The server finds them again with a rule in Python. What will happen?`, o: [
   [R`Nothing, because both rules look the same`, false, R`The same signs mean different sets of characters.`],
   [R`Some tags are blue, but lead to an empty page, because the server has found something else`, true, R`One rule in one place: the server finds the tags when saving, stores their places in the text, and the app only paints them.`],
   [R`The server will refuse such posts`, false, R`It knows nothing about the blue colour.`]],
   hint: R`How many places decide what a tag is?`, sol: R`Two rules drift apart. Store the result of one: “characters 12 to 19 are the tag alps”.` }]
]},

{ id: 'l2', lv: 3, title: 'Two words that look the same', goal: 'Compute one key for all spellings that people regard as the same tag.', b: [
 ['p', R`Two hikers in the same café. Both write #café. One uses an Android phone, the other a file from an old Mac. The tag page shows only one of the photos. On the screen the two words are identical. In memory one has 4 characters and the other 5.`],
 ['p', R`Unicode has two ways to write é: one sign “é”, or the letter “e” followed by the sign “put an accent on it”. Both are correct. A comparison byte by byte says: different.`],
 ['viz', 's11_same', 'Go through the four settings. Which pair is joined by which step? Which two pairs stay apart, and should they?'],
 ['rule', 'The key and the label', R`<b>Label:</b> what the person typed. It is shown exactly like this.<br>
<b>Key:</b> computed from it, for storing and comparing:<br>
1. bring all characters into <b>one form</b> (normalisation: NFC, or NFKC, which also joins wide letters and similar variants);<br>
2. <b>case folding</b>, which makes large and small letters equal in all languages (more than “small letters”: ß becomes ss);<br>
3. normalise again, because step 2 can create new combinations.`],
 ['p', R`Unicode gives exactly this chain a name, <code>NFKC_Casefold</code>. Libraries for it exist in every language. In Python: <code>unicodedata.normalize("NFKC", s).casefold()</code>, and normalise once more.`],
 ['p', R`<b>What the key does not do.</b> It does not join résumé and resume: an accent can change the meaning. If you want to join them, do it in the <b>search</b>, as a suggestion (Workbook 09). It also does not join “сара” in Cyrillic with “capa” in Latin letters. They look alike and are different words. Here lies a danger, not a comfort: a cheater can build a tag or a name that looks like a famous one. The usual protection: do not allow letters from two alphabets in one word, and compare new names with a table of look-alikes.`],
 ['p', R`<b>One thing depends on the language.</b> In Turkish, the small form of I is ı without a dot, and the large form of i is İ with a dot. Case folding does not know the language of the text: it turns I into i everywhere, also in a Turkish word. For tags this is accepted. But never use the setting of the server’s language for a key. Otherwise the same tag gets another key on a machine with Turkish settings.`],
 ['ex', 'When the rule for the key changes', R`Until now you used only small letters. From tomorrow NFKC and case folding shall be used. 3 billion entries in the tag store.`, [
   R`New posts get the new key, old ones have the old key. The page #straße now shows only new photos.`,
   R`So the entries must be computed anew: from the texts, 100,000 posts per second, 1.5 billion posts: $15{,}000$ s, about 4 hours.`,
   R`During this time, write both keys and read the old one. Then switch the reading. Then delete the old ones.`,
   R`And write the <b>version of the rule</b> beside each entry. Without it, nobody knows in two years which rule made which key. A new version of Unicode is such a change, too ✓`]],
 ['trap', R`Measuring lengths. How long is 👩‍👩‍👧? One picture on the screen, 5 code points, 8 units in JavaScript, 18 bytes in UTF-8. If the app counts one way and the server another, a tag is accepted here and refused there. And if a text is cut after 32 units, the family may lose a child.`],
 ['ck', { k: 'choice', q: R`Two tags look identical on the screen but have different pages. In the first, é is one code point. In the second, it is e plus an accent sign. What joins them?`, o: [
   [R`Turning all letters into small ones`, false, R`Both are small already.`],
   [R`Normalising both into the same form (NFC or NFKC) before storing`, true, R`Both become the same sequence of characters.`],
   [R`Storing the text in UTF-8`, false, R`UTF-8 writes both faithfully, as two different sequences of bytes.`],
   [R`Removing all accents`, false, R`This works here, but it also joins words with different meanings.`]],
   hint: R`Is the difference in the case, in the bytes, or in the form?`, sol: R`Same text, two forms. Normalisation chooses one.` }],
 ['ck', { k: 'choice', q: R`Why is “what the person typed” stored in addition to the key?`, o: [
   [R`For the case that the key is computed wrongly`, false, R`That is a side effect, and a good one. But look at the screen.`],
   [R`Because #MontBlanc should not be shown to its writer as #montblanc or #strasse in place of #straße`, true, R`The key is for the machine, the label for people. And from the label the key can always be computed again.`],
   [R`Because the key cannot be stored in a database`, false, R`It is a normal text.`]],
   hint: R`For whom is each of the two?`, sol: R`The way from the label to the key loses information. So keep the label: it is the fact.` }]
]},

{ id: 'l3', lv: 2, title: 'The text changes, the tags change', goal: 'Keep the tag store equal to the text, with edits and late workers.', b: [
 ['p', R`The tags are found when a post is saved, and stored in a table of their own, so that the page #alps does not have to search all texts. This table is a picture of the texts (Unit 4). Mia corrects a typing mistake: from “#alps #snow” to “#alps #sun”. What must happen in the table?`],
 ['viz', 's11_edit', 'First tab: which entry should not exist? Third tab: what would happen without the version?'],
 ['rule', 'Replace the whole set', R`For each new version of the text:<br>
1. read the <b>present text</b> and find its tags;<br>
2. in <b>one transaction</b>: remove what is no longer there, add what is new, store “done up to version 2”;<br>
3. if the stored version is not smaller than yours, do nothing.`],
 ['p', R`The worker sends no differences (“+ sun, − snow”) but the complete set. Then it may skip a version, work twice, or come late: the result is right. A difference is only right if everything before it was done, exactly once and in order. This is a choice that you meet again and again: <b>state</b> is easier to repair than <b>changes</b>.`],
 ['p', R`<b>Two tables.</b> The dictionary: (tag ID, key, label, blocked?). The use: (tag ID, time ↓, post ID), and backwards (post ID, tag ID). Why an ID and not the word itself? The entries become shorter, and there is one place that says “this tag is blocked”, or “#MtBlanc means #MontBlanc”. If two workers discover a new word in the same moment, the unique index on the key lets one win, and the other reads its ID.`],
 ['ex', 'What the reader must check', R`The worker is 30 seconds behind. Mia has made the post private, or deleted it.`, [
   R`The page #snow finds the ID 88 in the tag store. This is only a <b>candidate</b>.`,
   R`Before showing: load the post. Is it there? Public? Is the author blocked? Does the present text still have this tag?`,
   R`With 20 posts per page, that is one request with 20 keys, about 1 ms from the cache.`,
   R`So a late worker can cause a missing entry, but never a forbidden one. Late is allowed, wrong is not ✓`]],
 ['trap', R`Forgetting deletion. A post is deleted, its row is gone, the worker finds nothing and does nothing. The tag entries stay for ever and are filtered out by each reader: after years, a page needs 60 candidates for 20 posts. Treat “deleted” as a new version whose set of tags is empty.`],
 ['ck', { k: 'choice', q: R`A worker gets the message “post 88 has changed”, with the text of version 3. In the store stands “done up to version 4”. What does it do?`, o: [
   [R`It writes the tags of version 3, because the message is new`, false, R`The message is new to the worker, but the text is old.`],
   [R`Nothing`, true, R`A newer state has already been stored. This message is late.`],
   [R`It writes the tags of 3 and 4 together`, false, R`Then tags appear that are no longer in the text.`]],
   hint: R`Compare the two versions.`, sol: R`$3 \lt 4$, so it is old news.` }],
 ['ck', { k: 'num', q: R`Version 1: #a #b #c. Version 2: #b #d. Version 3: #c #d #e. The worker sees only versions 1 and 3 and replaces the whole set each time. How many tags does the post have in the store in the end?`, a: 3, l: 'tags', hint: R`Does the missing version 2 matter?`, sol: R`c, d, e. Because each version contains everything, a skipped one does no harm.` }]
]},

{ id: 'l4', lv: 4, title: 'The tag of the day', goal: 'Store and page a list that receives 2,000 entries per second, and prove that the merged page is right.', b: [
 ['p', R`On the day of the solar eclipse, 2,000 photos per second appear with #eclipse. All entries go into one list: (eclipse, time ↓, post). One list lies on one shard, and there at its hottest place, the top end. In Unit 4 you cut the list of a popular person into buckets. The same medicine helps here. This lesson looks at the difficult part: reading it <b>correctly</b>.`],
 ['p', R`The key becomes (tag, bucket, time ↓, post) with bucket = hash(post) mod $B$. With $B = 8$ each part gets 250 entries per second. The page “newest 20” must now be put together from 8 sorted lists.`],
 ['viz', 's11_kmerge', 'With 3 entries per part, how many of the 10 are found? Why must the program stop, although three parts still have entries in the hand?'],
 ['rule', 'Merging sorted lists', R`Hold the first entry of each part in your hand. Take the newest of them, and move on in this part. Repeat.<br><br>
<b>You may take an entry only while you know the next one of <i>every</i> part</b> (or know that the part has ended).`],
 ['p', R`<b>Why this is right.</b> The parts are sorted. So everything that is still hidden in a part is older than its visible first entry. If you take the newest of all visible first entries, it is newer than everything visible and everything hidden. So it is the next one of the complete list. ∎ And if one part has no visible first entry, the argument breaks: the hidden one could be the newest of all. Then fetch more from this part first.`],
 ['ex', 'How many should you fetch from each part?', R`20 for the page, 8 parts. At least one part must hold 3 or more.`, [
   R`Safe: 20 from each part. All 20 could lie in one. That reads 160 entries for 20.`,
   R`Thrifty: the newest 20 are spread by chance, 2.5 per part on average. But as soon as a part has given its last fetched entry, you must stop, because its next one is unknown. Simulated: with 6 per part, 81% of the pages are complete, with 8 per part 99%.`,
   R`So fetch 8 from each (64 entries), and in 1 of 100 cases ask one part for more.`,
   R`Check: $8 \times 8 = 64$ in place of 160, for a second round of 2 ms in 1% of the pages ✓`]],
 ['p', R`<b>The cursor for the next page</b> is the position of the last shown entry: (time, post ID). Every part continues with “older than this”. The cursor does not need 8 positions, because all parts have the same order.`],
 ['p', R`<b>From 1 to 8 buckets while everything runs.</b> The number of buckets belongs to a period: “until 10:40: 1; from 10:40: 8”. Writers use the entry that is valid for the time of the post. Readers of a page look at which periods it touches, usually only the newest one. Nothing is moved. When the storm is over, a new period begins with 1.`],
 ['p', R`<b>And the readers?</b> The writers are not the only crowd. 50,000 people per second open #eclipse, and all want the same first page. Merge it once per second and keep it in the cache. Then the merging costs 1 per second and not 50,000. Behind the first page, few people scroll.`],
 ['p', R`“Newest first” is a poor page for a tag with 2,000 posts per second, by the way: the 20 photos are 10 milliseconds old. People want the <b>best</b> of the last hours. This is a second list with its own order, computed every minute by a background job. Workbook 10 shows how to find what is rising, Workbook 09 how to rank.`],
 ['trap', R`Counting without saying what. “#eclipse: 4.1 million”. Are these photos, or uses of the word (a text can contain it twice), or people? The set in the store has one entry per post, so its size counts posts. Write it down, and let the number under the tag say the same.`],
 ['ck', { k: 'num', q: R`Three parts, sorted, newest first: A: 50, 41, 30. B: 48, 47, 20. C: 45, 33, 10. You merge them. Which number stands in 5th place of the page?`, a: 41, l: '', hint: R`Take the largest first entry each time.`, sol: R`50 (A), 48 (B), 47 (B), 45 (C), 41 (A).` }],
 ['ck', { k: 'choice', q: R`You fetch 2 entries from each of 4 parts and want a page of 8. You have exactly 8 entries in your hand. Is the page “sort these 8” right?`, o: [
   [R`Yes, 8 entries are 8 entries`, false, R`They are not necessarily the 8 newest.`],
   [R`No: one part may have three or more of the newest 8, and its third entry was never fetched`, true, R`You may only give out entries as long as every part still shows its next one.`],
   [R`No, because entries of different parts cannot be compared`, false, R`All have a time and an ID.`]],
   hint: R`What could the third entry of part 1 be?`, sol: R`Newer than the first entry of part 4. Then it belongs on the page and is missing.` }]
]},

{ id: 'l5', lv: 2, title: 'A name on a face, at every size', goal: 'Store a place in a photo so that it fits on every screen.', b: [
 ['p', R`Tom posts a photo of a group on a summit and taps on Mia’s face: “this is Mia”. On his phone the photo is 300 pixels wide, and he touched the point 120 to the right and 50 down. The app stores (120, 50). In the evening Mia opens the photo on her laptop, 480 pixels wide. Her name floats over a rock.`],
 ['viz', 's11_face', 'Change the width. Then store fractions and change it again.'],
 ['rule', 'A place in the photo, not on the screen', R`Store fractions of the photo:
$$u = \frac{x}{\text{width shown}} \qquad v = \frac{y}{\text{height shown}}$$
$u$ and $v$ lie between 0 and 1, with (0, 0) at the top left. To draw: multiply by the width and height of the <b>present</b> screen.`],
 ['an', R`“The restaurant is 12 cm to the right on the map” helps only those who have a map of the same size. “A third of the way from Zurich to Bern” is right on every map.`],
 ['ex', 'From Tom’s phone to Mia’s laptop', R`Shown at 300 × 200, tapped at (120, 50). Shown again at 480 × 320.`, [
   R`$u = 120/300 = 0.4$ and $v = 50/200 = 0.25$.`,
   R`On the laptop: $0.4 \times 480 = 192$ and $0.25 \times 320 = 80$.`,
   R`In the original with 3000 × 2000 points: (1200, 500).`,
   R`Check backwards: $192/480 = 0.4$ ✓`]],
 ['p', R`<b>Do not round when storing.</b> 0.4 is a lucky case. $1/3$ stored as 0.33 is 40 pixels wrong on a photo 12,000 wide. A usual number with 32 bits is more than exact enough. Round only when you draw.`],
 ['p', R`<b>And a rectangle?</b> For “this whole person” store two corners $(u_1, v_1)$ and $(u_2, v_2)$ with $u_1 \lt u_2$ and $v_1 \lt v_2$. Check on the server that all four lie between 0 and 1. The size of the <b>label</b> with the name is something else: the text stays 12 pixels high on every screen. Only its place moves with the photo.`],
 ['trap', R`Taking the pixel ratio of the screen into account “to be safe”. A modern phone shows 900 real points for 300 pixels of the layout. If the tap and the width are measured in the same unit, this factor cancels out. If one is measured in points and the other in layout pixels, all names are wrong by a factor of 3.`],
 ['ck', { k: 'vec', q: R`A photo is shown at 640 × 480. Somebody taps at (160, 360). Which fractions are stored?`, a: [0.25, 0.75], l: ['u', 'v'], hint: R`Each coordinate divided by its own side.`, sol: R`$160/640 = 0.25$, $360/480 = 0.75$.`, miss: [[[0.25, 0.56], R`Divide y by the height, not by the width.`]] }],
 ['ck', { k: 'vec', q: R`A name is stored at (0.7, 0.2). The photo is now shown 200 pixels wide and 150 high. Where is it drawn?`, a: [140, 30], l: ['x', 'y'], hint: R`Multiply.`, sol: R`$0.7 \times 200 = 140$, $0.2 \times 150 = 30$.` }]
]},

{ id: 'l6', lv: 3, title: 'Margins and cut edges', goal: 'Compute the place of a tag when the photo does not fill its box exactly.', b: [
 ['p', R`In the grid of the profile, all photos are square. Tom’s photo is not: 3000 × 2000. Either it is shown completely, with empty margins above and below, or it fills the square, and something is cut off at the sides. In both cases “0.4 × width of the box” is wrong, although 0.4 is stored correctly.`],
 ['viz', 's11_box', 'Take “filling the box” and make the box narrow and high. When does the name disappear, and why is it not pushed to the edge?'],
 ['rule', 'First the scale, then the offset', R`Photo $w \times h$, box $W \times H$.<br>
<b>Contain</b> (show all): $s = \min(W/w,\ H/h)$<br>
<b>Cover</b> (fill): $s = \max(W/w,\ H/h)$<br><br>
The photo is $sw \times sh$ large and is centred, so the rest is divided by two:
$$o_x = \frac{W - sw}{2} \qquad o_y = \frac{H - sh}{2}$$
$$x = o_x + u \cdot sw \qquad y = o_y + v \cdot sh$$
With “cover”, one offset is negative: the photo begins outside the box.`],
 ['ex', 'The square of 300 pixels', R`Photo 3000 × 2000, Mia at (0.4, 0.25), box 300 × 300.`, [
   R`Contain: $s = \min(0.1, 0.15) = 0.1$. Size 300 × 200, offset (0, 50). Place: $(0 + 0.4 \cdot 300,\ 50 + 0.25 \cdot 200) = (120, 100)$.`,
   R`Cover: $s = 0.15$. Size 450 × 300, offset $(-75, 0)$. Place: $(-75 + 180,\ 75) = (105, 75)$.`,
   R`Naive: $(0.4 \cdot 300,\ 0.25 \cdot 300) = (120, 75)$. Wrong in both cases, by 25 and by 15 pixels.`,
   R`Check with the centre (0.5, 0.5): $0 + 150,\ 50 + 100$ and $-75 + 225,\ 0 + 150$. Both give (150, 150), the centre of the box ✓`]],
 ['p', R`<b>The way back,</b> when somebody taps:
$$u = \frac{x - o_x}{sw} \qquad v = \frac{y - o_y}{sh}$$
If $u$ or $v$ is below 0 or above 1, the finger was in the margin. Refuse the tap. Do not push it to the edge of the photo: a name at the edge of the sky is a wrong statement, not an approximate one.`],
 ['p', R`The same applies when drawing. If the place lies outside the box, <b>hide</b> the name. It is not lost: in the large view it is there again. With a rectangle, cut off what lies outside, but leave the stored corners as they are.`],
 ['trap', R`Computing with the size of the <b>element</b> on the page and not with the size of the <b>photo</b> in it. The browser gives you the box. The size of the photo, the offset and the choice contain or cover are your task. Write one function with a test for it, and use it in every view.`],
 ['ck', { k: 'vec', q: R`A photo of 1000 × 500 fills a box of 200 × 200 (cover, centred). A name is stored at (0.6, 0.5). Where is it drawn in the box?`, a: [140, 100], l: ['x', 'y'], hint: R`$s = \max(0.2, 0.4)$. Then the offset.`, sol: R`$s = 0.4$: 400 × 200, offset $(-100, 0)$. $x = -100 + 240 = 140$, $y = 100$.`, miss: [[[120, 100], R`That is 0.6 of the box. The photo is larger than the box.`]] }],
 ['ck', { k: 'choice', q: R`With “contain”, somebody taps at (100, 20) in a box of 300 × 300. The photo stands at offset (0, 50) and is 200 high. What does the app do?`, o: [
   [R`Store v = 0, the upper edge, because it is the nearest place`, false, R`Then the name points to a piece of sky that nobody meant.`],
   [R`Nothing: v = (20 − 50) / 200 is negative, so the finger was in the margin`, true, R`No place in the photo, no tag.`],
   [R`Store v = 20/300`, false, R`That is a fraction of the box, not of the photo.`]],
   hint: R`Compute v.`, sol: R`$-0.15$ is no place in the photo.` }]
]},

{ id: 'l7', lv: 4, title: 'Turned, mirrored, cropped, replaced', goal: 'Carry a tag through any chain of edits, and know when it may not be carried.', b: [
 ['p', R`Tom turns the photo, cuts away the boring left part, and later replaces the photo by another one. The names should follow the faces through all of this, or disappear honestly. Three different cases hide here.`],
 ['viz', 's11_turn', 'Turn the photo to the right and read the formula. Then cut 40% on the left. Then choose “keeps its old fractions”.'],
 ['rule', 'Every edit is a function on places', R`<b>Turn to the right by 90°:</b> $(u, v) \to (1 - v,\ u)$<br>
<b>Mirror:</b> $(u, v) \to (1 - u,\ v)$<br>
<b>Cut out</b> the part that begins at $(a, b)$ with the size $(c, d)$: $(u, v) \to \left(\frac{u - a}{c},\ \frac{v - b}{d}\right)$<br><br>
Several edits: one after the other, <b>in the order in which they were done</b>. Turn then cut is not the same as cut then turn.`],
 ['p', R`<b>Derive the turn yourself.</b> Take the top left corner (0, 0). After turning to the right, it is at the top right: (1, 0). The bottom left corner (0, 1) moves to the top left: (0, 0). Only $(1 - v, u)$ does both. Never look such a formula up. Two corners are enough to find it.`],
 ['p', R`<b>Turned before anybody touched it.</b> Phones often store the photo as the sensor sees it, together with a note “please turn by 90° when showing” (the orientation in the EXIF data, a number from 1 to 8). Some programs follow the note, some ignore it, some turn the photo and forget to change the note. If Tom taps in a view that follows it, and the server resizes without it, all names are wrong by 90°. The cure: at the <b>upload</b>, turn the photo itself once and delete the note. Only from this upright original do coordinates count.`],
 ['p', R`<b>Where do you store what?</b> The tag belongs to the <b>original</b>: (photo, version of the original, u, v). For each derived picture (cropped, turned, thumbnail), store the function that leads from the original to it, as a small table of numbers (a matrix). A place in the crop is then computed when drawing. If Tom undoes the crop, the hidden names are there again, because nobody changed them.`],
 ['ex', 'A chain: turn to the right, then cut the left 40%', R`Mia is at (0.4, 0.25) in the original.`, [
   R`Turn: $(1 - 0.25,\ 0.4) = (0.75, 0.4)$.`,
   R`Cut: begins at $(0.4, 0)$, size $(0.6, 1)$: $\left(\frac{0.75 - 0.4}{0.6},\ 0.4\right) = (0.583, 0.4)$.`,
   R`In the other order: first cut: $\left(\frac{0.4 - 0.4}{0.6},\ 0.25\right) = (0, 0.25)$, then turn: $(0.75, 0)$. A quite different place, since a different part was cut away.`,
   R`Check: in both orders the result lies between 0 and 1, so Mia is still in the picture ✓`]],
 ['p', R`<b>Replaced is not edited.</b> Tom uploads a different photo in the same post. There is no function from the old one to the new one, even if both are 3000 × 2000. In the new photo, (0.4, 0.25) may be a dog. So: new original, new version, and the tags do <b>not</b> come along. The app may offer “take over the 5 names?” with the old places as a proposal, and Tom confirms.`],
 ['p', R`<b>And Mia?</b> The tag connects a face with a person. She must have a say: a tag is created as “proposed”, becomes visible after her agreement (or at once, if she has set it so), and she can remove it at any time, also from a photo that does not belong to her. Reading checks this state each time, just like “may see the post”. A repeated old “yes” from her second phone may not cancel her newer “no”: compare versions, as with the hearts. And names of people without an account are texts, not persons. They get no page and no link.`],
 ['trap', R`Moving the coordinates in the database when somebody edits the photo. It looks tidy. But then the edit of the picture and the change of 12 tags must happen together, an undo needs the exact inverse, and a name outside the crop is lost for ever. Leave the facts alone and compute when drawing.`],
 ['ck', { k: 'vec', q: R`A name is at (0.2, 0.7) in the original. The photo is turned to the right by 90°. Where is it now?`, a: [0.3, 0.2], l: ['u', 'v'], hint: R`$(u, v) \to (1 - v, u)$. Test with a corner.`, sol: R`$(1 - 0.7,\ 0.2) = (0.3, 0.2)$.`, miss: [[[0.7, 0.8], R`That is the turn to the left.`]] }],
 ['ck', { k: 'vec', q: R`A name is at (0.6, 0.4). The part that begins at (0.2, 0.3) with the size (0.5, 0.5) is cut out. Where is the name in the cut-out?`, a: [0.8, 0.2], l: ['u', 'v'], hint: R`Subtract the beginning, divide by the size.`, sol: R`$(0.6 - 0.2)/0.5 = 0.8$ and $(0.4 - 0.3)/0.5 = 0.2$. Both lie between 0 and 1, so the name is still visible.`, miss: [[[0.4, 0.1], R`Subtracted, but not divided: the cut-out has its own width and height, which count as 1.`]] }],
 ['ck', { k: 'choice', q: R`Tom replaces the photo of a post by another shot of the same second, with the same size. What should happen to the 5 names?`, o: [
   [R`They stay, because size and shape are equal`, false, R`Equal size says nothing about who stands where. In the new shot two people may have changed places.`],
   [R`They are deleted, and Tom gets no message`, false, R`Safe, but he will wonder. Offer him to confirm them.`],
   [R`They belong to the old photo. The new one begins without names, and Tom may confirm the old ones as proposals`, true, R`A person looks at it before a name is attached to a face.`]],
   hint: R`Is there a function that leads from one photo to the other?`, sol: R`For edits there is one. For a different picture there is none.` }]
]}
],
practice: [
 [1, R`Write the rule for hashtags of your own small app in five sentences, so exactly that two programmers would find the same tags. Then test it on: “#a#b”, “#2026”, “C#”, “#_”, “##x”.`, R`For each of the five, first say what you <b>want</b>.`, R`One possible rule: (1) A tag begins with # at the start of the text or after a character that is neither a letter, a digit, # nor /. (2) After it come letters of all languages with their signs, digits and _. (3) At least one letter must be among them. (4) At most 50 characters; longer ones are no tag. (5) At most 30 per text.<br>Then: “#a#b” gives a only (before the second # stands a letter). “#2026” nothing. “C#” nothing. “#_” nothing. “##x” nothing, because before the second # stands a #.<br>Other decisions are just as good. What counts is that the rule gives exactly one answer for each case.`],
 [1, R`A map app stores a pin as “320 pixels to the right, 200 down”. Name three situations in which the pin is wrong, and say what you would store.`, R`Another screen, another zoom, …`, R`Another screen size, another zoom level, a moved section of the map, a turned map, another projection. Store the place in the coordinates of the thing itself: latitude and longitude. The way from there to the pixels is a function that depends on the present view. The same thought as in lesson 5: a photo has fractions, the earth has degrees, a text has character positions.`],
 [2, R`A photo of 4000 × 3000 is shown in a box of 400 × 600, once with contain and once with cover. A name is at (0.9, 0.5). Compute both places. In which view is the name visible?`, R`Scales: 0.1 and 0.2.`, R`Contain: $s = \min(0.1, 0.2) = 0.1$, size 400 × 300, offset (0, 150). Place: $(360,\ 150 + 150) = (360, 300)$. Visible.<br>Cover: $s = 0.2$, size 800 × 600, offset $(-200, 0)$. Place: $(-200 + 720,\ 300) = (520, 300)$. The box ends at 400, so the name is hidden.<br>Check: with cover only the middle half of the photo is visible, $u$ from 0.25 to 0.75. 0.9 is outside.`],
 [2, R`The tag worker has crashed and is 6 hours behind. Describe what users see on the page #alps: for a new post, an edited post, a deleted post, a post made private. Which of the four is dangerous, and what protects you?`, R`The tag store gives candidates. What is checked afterwards?`, R`New post: missing on the page. Annoying, harmless.<br>Edited (tag removed): still found as a candidate. If the reader checks the present text or the version, it is not shown; otherwise it stands on a wrong page. Harmless.<br>Edited (tag added): missing.<br>Deleted: candidate, but the post is not found when loading. Not shown.<br>Private: candidate, and <b>dangerous</b> if nobody checks. The check “may this viewer see it?” when reading protects you.<br>What a strong answer adds: pages with many filtered candidates get short, so fetch more than 20. And an alarm on the lag of the worker, not only on its crash.`],
 [2, R`<b>Find the bug.</b> <pre class="code"><code>def save_post(post):
    db.save(post)
    tags = set(re.findall(r"#(\w+)", post.text.lower()))
    for t in tags:
        db.insert("post_tag", post.id, t)</code></pre> Name five problems.`, R`Edits, crash, languages, forms, addresses.`, R`<b>1.</b> When a post is edited, old tags remain, and inserting existing ones again fails or doubles them.<br><b>2.</b> A crash between saving and inserting leaves a post without tags for ever.<br><b>3.</b> <code>\w</code> cuts Hindi and other languages, and ignores emoji.<br><b>4.</b> <code>lower()</code> does not normalise: two forms of é give two tags, and ß and SS stay apart.<br><b>5.</b> “map.example/#hut” and “x#y” give tags.<br>Also: no limit on number and length, “#2026” counts, and the label that was typed is lost.`],
 [3, R`#newyear gets 6,000 posts per second for one hour. One part of the store takes 1,000 writes per second. Choose the number of buckets, compute the entries read for a page of 30, and design the first page for 200,000 readers per second.`, R`Room for unevenness. How many entries per bucket? How often must the page really be computed?`, R`At least 6, and with room 16: 375 writes per second each. Page of 30: about 2 per bucket on average. Fetch 8 from each: 128 entries. In a simulation, the server can then be sure in 99.5% of the cases that the page is complete. Otherwise one bucket was used up to its last entry, and it asks a second time. (With 6 from each it would be 87%. The safe way would be $16 \times 30 = 480$.)<br>First page: compute once per second in <b>one</b> process, put it in the cache, and let the CDN keep it for 1 s. 200,000 readers per second meet a few hundred cache servers, and the store sees 1 merge per second.<br>But 30 photos are the harvest of 5 milliseconds, so “newest” is meaningless here. Show “best of the last hour”, computed every minute, and offer “newest” as a second tab.<br>Weak answers compute 200,000 × 16 lookups per second and buy machines.`],
 [3, R`Trailmates wants to join #MtBlanc, #montblanc and #MontBlanc. One of the pairs is solved by the key, the other is not. Design the solution for the second, including what happens to old posts, to the number of posts, and when the decision is taken back.`, R`An alias in the dictionary. Is it applied when writing or when reading?`, R`Large and small letters: the key (case folding) already joins #montblanc and #MontBlanc. #MtBlanc is another word.<br><b>Alias when reading:</b> the dictionary says “mtblanc → montblanc”. The page asks for both IDs and merges the two sorted lists, as with buckets. Old posts need no change, the text of the people stays, and taking it back means deleting one line.<br><b>Number:</b> not the sum: a post with both tags would count twice. Count the union, or accept the small mistake and say “about”.<br><b>Alias when writing</b> is quicker to read, but old entries must be moved, and nobody can take it back without reading all texts again.<br>Also: chains (a → b → c) and circles must be forbidden. Resolve when saving the alias: an alias always points to a real tag.`],
 [3, R`At the upload, a photo has the EXIF orientation 6 (“turn right by 90° to show it”). The sensor data are 4000 × 3000. Tom taps on a face in the correctly turned view at $(u, v) = (0.3, 0.6)$. Which place is this in the sensor data, as fractions and as pixels? Then say why you should not need this computation.`, R`The view is the turned one: $(u, v)_{view} = (1 - v_s, u_s)$.`, R`$1 - v_s = 0.3$, so $v_s = 0.7$; $u_s = 0.6$. In pixels: $(0.6 \times 4000,\ 0.7 \times 3000) = (2400, 2100)$.<br>Check with a corner: the sensor’s top left (0, 0) gives (1, 0) in the view: top right. Correct for a turn to the right.<br>Why not: if the server turns the photo once at the upload and removes the note, the original is 3000 × 4000 and upright, and the tap is stored directly as (0.3, 0.6). Every client that computes backwards is a place for a mistake. There are eight cases, and tests usually cover two.`],
 [4, R`A user edits a photo: turn right, cut out the part from (0.1, 0.2) with size (0.8, 0.5), mirror. Write the whole chain as one function $(u, v) \to (Au + Bv + C,\ Du + Ev + F)$. Check it with the point (0.5, 0.5). Which condition tells you that a point is still visible? How do you get from a tap in the edited photo back to the original?`, R`Insert step by step. Mirror: $u \to 1 - u$.`, R`Turn: $(1 - v,\ u)$.<br>Cut: $\left(\frac{1 - v - 0.1}{0.8},\ \frac{u - 0.2}{0.5}\right) = (1.125 - 1.25v,\ 2u - 0.4)$.<br>Mirror: $(1.25v - 0.125,\ 2u - 0.4)$.<br>So $A = 0,\ B = 1.25,\ C = -0.125,\ D = 2,\ E = 0,\ F = -0.4$.<br>Check (0.5, 0.5) step by step. Turn: (0.5, 0.5), the centre stays. Cut: $(0.4/0.8,\ 0.3/0.5) = (0.5, 0.6)$. Mirror: (0.5, 0.6). Formula: $0.625 - 0.125 = 0.5$ and $1 - 0.4 = 0.6$ ✓<br>Visible: both results lie between 0 and 1.<br>Back: solve for $u$ and $v$: $v = (x + 0.125)/1.25$, $u = (y + 0.4)/2$. In general, invert the matrix. It can always be inverted, because cutting never uses the size zero. So a new tag can be placed in the edited view and is stored in the coordinates of the original.`],
 [4, R`Prove that the merged page from $B$ buckets does not change if the number of buckets changes at a time $T$ (before: 1, after: 8), as long as writers and readers use the same table of periods. Then find the case in which it goes wrong: posts whose time is set by the phone.`, R`Each entry must lie in exactly one place, and the reader must look at all places where entries of this time can lie.`, R`<b>Proof.</b> Let the table say: times before $T$ use 1 bucket, times from $T$ on use 8. A post with time $t$ is written into exactly one bucket, which is determined by $t$ and its ID. A reader who wants entries older than a cursor $c$ looks at all periods that begin before $c$, and in each at all its buckets. So for each time $t$ that is wanted, he looks into all buckets in which an entry with this time can lie. Nothing is missing, and nothing is found twice, because each entry lies in one place. Within a period the lists are merged correctly (lesson 4), and the periods do not overlap in time, so they can be read one after the other. ∎<br><b>Where it breaks:</b> the proof needs that writer and reader apply the same table to the same $t$. (a) A writer has an old copy of the table and writes a post with $t \gt T$ into the single bucket: no reader looks for it there. Cure: announce $T$ well before it begins (some minutes in the future), longer than any copy of the table can be old. (b) The phone sets the time: a photo from the tunnel arrives at 11:00 with the time 09:00. Then it goes into the old period. This is still consistent, but it writes into the past: below the cursors of readers, and with a false clock in the future it stands on top for a year. So the server gives the time.`]
]});
}
