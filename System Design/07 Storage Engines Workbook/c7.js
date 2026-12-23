{
COURSE.push({ id: 'c7', num: '7', title: 'Never losing a byte', blurb: 'Disks die, and some of them lie. Copies, codes, checksums and patience, and an honest look at the famous eleven nines.', lessons: [

{ id: 'l1', lv: 1, title: 'Copies, and what fails together', goal: 'Place three copies so that one accident cannot destroy all of them.', b: [
 ['p', R`Everything until now protected us from crashes. The disk survived. But of 1,000 spinning disks, about 14 die every year (1.36% at the backup company Backblaze in 2025, measured on more than 300,000 disks). fsync, checksums and logs on a dead disk are worth nothing. We need the bytes in a second place.`],
 ['p', R`“Three copies” sounds safe. But safe against what? If all three lie on one machine, a broken power supply destroys the access to all. The number of copies matters less than the question: <b>which single event takes more than one of them?</b>`],
 ['viz', 's07_domains', 'Try each placement against each failure. Which failure is survived by none of the placements?'],
 ['rule', 'Failure domains', R`A <b>failure domain</b> is everything that one event can take away together: disk, machine, rack, building, region, and also: software version, administrator, account.<br><br>
<b>Copies count only if they are in different failure domains.</b><br>
After a loss, the missing copy must be made again <b>quickly</b>. Between the loss and the repair, you have less protection than you think.`],
 ['an', R`Three keys to your flat, all on the same key ring. That is one key. Give one to a neighbour and one to your sister in another town. And if you lose yours, do not wait a month before you have a new one made.`],
 ['p', R`<b>When may we say “saved”?</b> After the first copy? Then a machine that dies one second later takes the change with it. After all three? Then the slowest machine decides how long everybody waits. Workbook 03 compared these choices for databases. In a storage layer with sealed extents (Unit 6), the usual answer is “all copies”, because a slow one can simply be left behind.`],
 ['ex', 'Repair by one, or repair by all', R`A disk with 24 TB dies. How long until all its data has its full number of copies again?`, [
   R`Way 1: its partner disk copies everything to a new disk. $24\ \text{TB} / 250\ \text{MB/s} = 96{,}000$ s: 27 hours.`,
   R`Way 2: the 24,000 extents of the dead disk have their other copies <b>spread over 1,000 disks</b>, and the new copies are spread too.`,
   R`Each disk reads or writes some 48 GB. At a gentle 40 MB/s each: 1,200 s, <b>20 minutes</b>.`,
   R`80 times faster, and no single disk notices it much.`,
   R`Large stores therefore never pair disks. They spread extents. You will see in Lesson 9 how much this time is worth.`]],
 ['trap', R`Believing that copies are a backup. A wrong delete, a program error or a thief with a password reaches all copies within milliseconds. Copies protect against <b>machines</b>. Versions, waiting times and a backup under a different account protect against <b>people and programs</b>.`],
 ['ck', { k: 'choice', q: R`A database has three copies in three racks of one building. Which event can destroy all of them, and is the most likely one to be forgotten?`, o: [
   [R`A disk failure in one of the machines`, false, R`One copy is lost, two remain. The design is made for this.`],
   [R`A faulty software version, installed on all three at once`, true, R`Software is a failure domain too. Install new versions on one copy first and wait.`],
   [R`A broken switch in one rack`, false, R`One copy cannot be reached. The other two are in other racks.`]],
   hint: R`What do the three copies still have in common?`, sol: R`Building, power, software version, administrator, configuration. Draw the list before you count copies.` }],
 ['ck', { k: 'num', q: R`A dead disk held 20 TB. The repair is spread over 500 disks, and each of them can give 50 MB per second to the repair. The bytes must be read once and written once, so each byte costs 2 bytes of disk work. How many minutes does the repair take? (2 decimal places)`, a: 26.67, l: 'minutes', hint: R`40 TB of work, shared by 500 × 50 MB/s.`, sol: R`$40 \times 10^{12} / (500 \times 50 \times 10^6) = 1{,}600$ s = 26.67 minutes.`, miss: [[13.33, R`Reading and writing both need the disks.`]] }]
]},

{ id: 'l2', lv: 2, title: 'One extra disk: parity', goal: 'Rebuild a lost byte with XOR, and name two weaknesses of a single parity.', b: [
 ['p', R`Three copies cost three times the space. For 10 PB you buy 30 PB. Is there a cheaper way to survive the loss of <b>one</b> disk? The answer needs only the simplest operation that a computer has.`],
 ['p', R`<b>XOR</b> (written ⊕) compares two bits: equal gives 0, different gives 1. For several bits this means: the result is 1 if the number of ones is odd. So if you add the XOR of all bits as an extra bit, the number of ones is <b>always even</b>.`],
 ['viz', 's07_xor', 'Choose “disk 2” as broken and check two columns by hand. Then choose “disks 1 and 2”. Why is it over now?'],
 ['rule', 'Parity', R`$P = D_1 \oplus D_2 \oplus \dots \oplus D_k$<br>
Lost part: XOR of all the others. For example $D_2 = D_1 \oplus D_3 \oplus P$.<br><br>
$k$ data disks + 1 parity disk survive <b>one</b> loss and cost only $\frac{k+1}{k}$ of the space.<br>
Rebuilding needs <b>all</b> remaining parts.`],
 ['an', R`A group of friends notes only the total of the bill, 84 euros. If one of them forgets what he paid, the others can calculate it from the total. If two forget, nobody can.`],
 ['ex', 'What a small change costs', R`8 data disks and one parity disk. You change one block of 4 KB on disk 3.`, [
   R`The parity must be corrected as well. Two ways: read all other data blocks (7 reads), or use the difference.`,
   R`Difference: $P_{\text{new}} = P_{\text{old}} \oplus D_{\text{old}} \oplus D_{\text{new}}$.`,
   R`So: read the old block, read the old parity, write both: <b>4 disk operations for one change</b>.`,
   R`If you write a complete row of 8 new blocks at once, you calculate the parity from them in memory: 9 writes for 8 blocks and no reads.`,
   R`Parity loves large, sequential writes. This is again an argument for logs and sealed extents.`]],
 ['p', R`There is a nasty gap. The new data block and the new parity are written to two disks, and the power fails in between. Now the row no longer fits together, and <b>nobody notices</b>. A year later disk 5 dies. It is rebuilt from the wrong row, and a block that nobody touched comes back damaged. This is called the <b>write hole</b>. Solutions: a log for rows, or never change a row in place. Sealed extents choose the second way: they are coded once, when they are complete.`],
 ['trap', R`One parity for very large disks. After a loss, 8 disks of 24 TB must be read completely, 27 hours or more under full load. All of them are old, from the same delivery, and have never been read completely before. One hidden damaged sector on any of them, and this piece is lost. That is why one parity disk is no longer enough today.`],
 ['ck', { k: 'num', q: R`Disk 1 has the value 5, disk 3 has 12, and the parity disk has 3. Disk 2 is lost. Which value did it hold? (5 = 0101, 12 = 1100, 3 = 0011)`, a: 10, l: 'value', hint: R`$0101 \oplus 1100 \oplus 0011$, column by column.`, sol: R`$0101 \oplus 1100 = 1001$, and $1001 \oplus 0011 = 1010 = 10$. Test: $5 \oplus 10 \oplus 12 = 3$ ✓`, miss: [[9, R`That is only $5 \oplus 12$. The parity is still missing.`]] }],
 ['ck', { k: 'choice', q: R`A storage row has 10 data blocks and 1 parity block. Applications change single blocks at random places. What is the main cost compared with two copies?`, o: [
   [R`More space`, false, R`The space is 1.1 instead of 2. That is the advantage.`],
   [R`Four disk operations per change`, true, R`Two of them are reads that must be waited for. With two copies: two writes, no read. Parity in place is bad for small random changes.`],
   [R`Slower reads of healthy data`, false, R`A healthy block is read directly, without the parity.`]],
   hint: R`What must be known before the new parity can be calculated?`, sol: R`This is the “small write” problem of parity disks. It disappears if you only write complete rows.` }]
]},

{ id: 'l3', lv: 3, title: 'Two losses: a little algebra', goal: 'Rebuild two lost numbers from a line, and explain Reed–Solomon codes in one sentence.', b: [
 ['p', R`One equation can find one unknown. To survive two losses we need a second, <b>different</b> equation. A second XOR of the same bytes would say the same thing again. What other calculation is there? One that you know from school: <b>a straight line is fixed by any two of its points</b>.`],
 ['p', R`Take two numbers, 5 and 9. Draw them as points: at $x = 1$ the value 5, at $x = 2$ the value 9. The line through them goes on: at $x = 3$ it is 13, at $x = 4$ it is 17. Store all four points on four disks. Now lose any two of them. Two points remain, they fix the line, and the line gives back everything.`],
 ['p', R`One flaw: 13 and 17 are larger than the numbers we began with. On a disk each value must fit into its byte. So we calculate <b>modulo 11</b>: after 10 comes 0 again, like the hours on a clock. 13 becomes 2, and 17 becomes 6. Because 11 is a prime number, we can still divide by everything except 0, and a line is still fixed by two points.`],
 ['viz', 's07_rs', 'Lose points 1 and 2, both original numbers. Rebuild them on paper from 2 and 6 before you read the solution.'],
 ['rule', 'Reed–Solomon codes', R`Take $k$ data values as the first $k$ points of a curve (a polynomial of degree $k - 1$). Calculate $m$ further points. <b>Any $k$ of the $k + m$ points fix the curve</b>, so any $m$ losses can be repaired.<br><br>
With $k = 2$ the curve is a line. With $k = 10$ it is a curve of degree 9. Computers calculate in a field with 256 elements instead of 11, so that each value is exactly one byte.`],
 ['ex', 'Rebuild 5 and 9 by hand', R`Left: point 3 with value 2, point 4 with value 6. Everything modulo 11.`, [
   R`Slope: $6 - 2 = 4$.`,
   R`One step back, point 2: $2 - 4 = -2$, and modulo 11 this is $9$ ✓`,
   R`Another step, point 1: $9 - 4 = 5$ ✓`,
   R`Both original numbers are back, although <b>none</b> of them had survived.`,
   R`<code>python3 lab.py coding</code> does the same with real bytes, 4 data and 2 parity shards, and tests all 15 ways to lose two of six.`]],
 ['p', R`The pieces are called <b>shards</b>, and the whole method is called <b>erasure coding</b>: a code against <i>erasures</i>, that is, losses whose place is known. This is why checksums belong to it. A code of 10 + 4 can repair four missing shards. But if a shard is <b>wrong</b> and nobody knows which one, it is much weaker. The checksum turns “wrong” into “missing”.`],
 ['trap', R`Thinking that parity shards are weaker than data shards. In a Reed–Solomon code, all shards are equal. Any 10 of 14 are enough, also 6 data shards and all 4 parity shards. The only difference: if all data shards are there, you need no calculation to read.`],
 ['ck', { k: 'vec', q: R`Modulo 11. The data are 3 (point 1) and 7 (point 2). Calculate the parity points 3 and 4.`, a: [0, 4], l: ['point 3', 'point 4'], hint: R`The slope is 4. Go on and subtract 11 when you reach 11 or more.`, sol: R`$7 + 4 = 11$, which is 0. $0 + 4 = 4$.`, miss: [[[11, 15], R`These are the values without modulo. In a field modulo 11 there are only the numbers 0 to 10.`]] }],
 ['ck', { k: 'choice', q: R`An object is stored with 6 + 3. Shards 1, 4 and 8 are lost, and shard 9 is damaged without anybody noticing. What happens on repair?`, o: [
   [R`Everything is repaired, because only 6 shards are necessary and 6 are left`, false, R`The six that are left are 2, 3, 5, 6, 7 and 9. One of them is wrong, and the calculation uses it.`],
   [R`The repair calculates wrong data, unless a checksum shows that shard 9 is damaged`, true, R`With the checksum we know that only 5 good shards are left: then the object is lost, but at least we know it.`],
   [R`The code finds the wrong shard by itself`, false, R`It could, if there were spare shards for a comparison. Here all 6 are used.`]],
   hint: R`Count the good shards.`, sol: R`3 lost + 1 damaged = 4 is more than 3. Regular checking (Lesson 7) would have found shard 9 while there were still enough good ones.` }]
]},

{ id: 'l4', lv: 2, title: 'Copies or code?', goal: 'Decide between replication and erasure coding from object size, reads and temperature of the data.', b: [
 ['p', R`A code of 10 + 4 stores 1.4 bytes per byte and survives four losses. Three copies store 3.0 and survive two. Cheaper <b>and</b> safer. Then why does anybody still make copies?`],
 ['rule', 'The bill', R`<table class="t"><thead><tr><th></th><th>3 copies</th><th>Code $k + m$, e.g. 10 + 4</th></tr></thead><tbody>
<tr><td>Space</td><td>3.0</td><td><b>1.4</b></td></tr>
<tr><td>Losses survived</td><td>2</td><td><b>4</b></td></tr>
<tr><td>Read a small object</td><td>any of 3 copies</td><td>the one shard that has it</td></tr>
<tr><td>Read while a shard is missing</td><td><b>another copy</b></td><td>read 10 shards and calculate</td></tr>
<tr><td>Repair of 1 TB</td><td><b>read 1 TB</b></td><td>read 10 TB</td></tr>
<tr><td>Small change in place</td><td>write 3 times</td><td>read, calculate, write 5 shards</td></tr>
<tr><td>Hot data</td><td><b>three places to read from</b></td><td>one</td></tr></tbody></table>`],
 ['viz', 's07_code', 'Start with few reads per TB. Then raise the reads until the number of disks is the same. What decides now?'],
 ['ex', 'When saving space saves nothing', R`1 PB of data, disks with 24 TB filled to 80%, 100 reads per second per disk.`, [
   R`Copies: $3{,}000 / 19.2 = 156$ disks. They can serve 15,600 reads per second.`,
   R`Code 10 + 4: $1{,}400 / 19.2 = 73$ disks. They can serve 7,300.`,
   R`Your users read 5,000 per second: the code is enough. You save 83 disks.`,
   R`Your users read 20,000 per second: then you need 200 disks in both cases, whatever the space. The code saves nothing.`,
   R`Large disks make this worse: more TB per disk, and still only 100 reads per second. So <b>reads per TB</b> decides what you can use a disk for.`]],
 ['p', R`The usual answer is: <b>both, one after the other</b>. New data is written as copies, because this is quick, simple, and new data is read the most. When the extent is sealed and has become quiet, a background job turns it into a code and deletes the copies. The code is calculated once over complete rows, so there are no small changes and no write hole.`],
 ['p', R`Small objects do not get a code of their own. An object of 4 KB in 14 pieces would be 14 disk reads for one answer. Instead the code is calculated over the <b>extent</b>, with shards of many megabytes, and the small object lies completely inside one of them. A healthy read touches one disk.`],
 ['trap', R`Comparing only “1.4 against 3.0”. In a code, the slowest of 10 shards decides about a large read. And a machine that is switched off for ten minutes for an update makes all its shards missing: each read there costs 10 reads. Large systems wait some minutes before they repair, plan updates by failure domain, and send one extra request to be quick.`],
 ['ck', { k: 'vec', q: R`50 PB of cold data. Compare 3 copies with a code of 8 + 3. How many PB of raw space does each need? (2 decimal places)`, a: [150, 68.75], l: ['3 copies (PB)', '8 + 3 (PB)'], hint: R`$11/8$.`, sol: R`$50 \times 3 = 150$ and $50 \times 11/8 = 68.75$ PB. And 8 + 3 survives one more loss.` }],
 ['ck', { k: 'choice', q: R`A photo service stores previews (20 KB, read 1,000 times on the first day, then hardly ever). What is the best plan?`, o: [
   [R`Code 10 + 4 for each preview from the start`, false, R`Each read would touch 10 disks for 20 KB, on the day with the most reads.`],
   [R`Extents with three copies first, a code some days later`, true, R`Hot time: three places to read. Cold time: 1.4 bytes instead of 3.`],
   [R`Three copies for ever, because disks are cheap`, false, R`Most previews are cold most of the time. Three copies for ever doubles the cost for nothing.`]],
   hint: R`The data has two lives.`, sol: R`Temperature decides, and the temperature changes. A cache in front (Workbook 05) takes most of the reads of the first day anyway.` }]
]},

{ id: 'l5', lv: 4, title: 'Cheaper repair: local groups', goal: 'Compute repair traffic, and explain what a locally repairable code gives up.', b: [
 ['p', R`With 100,000 disks of 24 TB, filled to 80%, about 3.7 die each day. With a code of 12 + 4, every lost shard is rebuilt from 12 others. $3.7 \times 19.2\ \text{TB} \times 12 = 850$ TB must be read <b>each day</b>, about 10 GB per second through the network, only to stay where we are. And yet, in a large cluster that was studied at Facebook, about 98% of the damaged rows missed exactly <b>one</b> shard, not four.`],
 ['p', R`So make the frequent case cheap. Azure described such a code in 2012 under the name <b>LRC</b>, local reconstruction code.`],
 ['rule', 'LRC (12, 2, 2)', R`12 data shards in 2 groups of 6.<br>
Each group has one <b>local parity</b> (XOR of its 6 shards).<br>
2 <b>global parities</b> are calculated over all 12.<br><br>
One loss in a group: read the 6 others of this group. Not 12.<br>
Space: $16/12 = 1.33$, the same as a Reed–Solomon code with 12 + 4.`],
 ['viz', 's07_lrc', 'Compare the two codes for each loss. For which loss does the LRC fail although the other one succeeds?'],
 ['ex', 'What was given up?', R`Reed–Solomon 12 + 4 survives <b>any</b> 4 losses. And LRC (12, 2, 2)?`, [
   R`Each local parity gives one shard of its group back. The two global ones give two more, wherever they are.`,
   R`So a loss can be repaired exactly if: (losses in group 1 beyond the first) + (losses in group 2 beyond the first) + (lost global parities) ≤ 2.`,
   R`Any 3 losses are fine. Of the $\binom{16}{4} = 1{,}820$ ways to lose 4, these fail: all 4 in one group ($2 \times \binom{7}{4} = 70$), 3 in one group and a global one ($2 \times 35 \times 2 = 140$), 2 in one group and both global ones ($2 \times 21 = 42$).`,
   R`$70 + 140 + 42 = 252$ fail, so 1,568 of 1,820 can be repaired: <b>86%</b>.`,
   R`Given up: 14% of an extremely rare event. Won: half of the repair traffic, every day, and faster reads when one shard is missing.`]],
 ['p', R`Is less safety really less safe? Not necessarily. Repairs that read half as much are finished in half the time, and a shorter repair time reduces the chance that further losses meet the same row. The next step in this direction are codes that rebuild one shard from <b>small parts</b> of many others (regenerating codes). They read fewer bytes from more disks, and pay with more complicated rows.`],
 ['p', R`There is also a lower bound for all these codes. If each data shard shall be repairable from $r$ others, then a code with $n$ shards and $k$ data shards cannot survive <i>every</i> combination of more than $n - k - \lceil k/r \rceil + 1$ losses. For $n = 16$, $k = 12$, $r = 6$: $16 - 12 - 2 + 1 = 3$ ✓. Locality has a fixed price, and LRC pays exactly this price.`],
 ['trap', R`Placing the shards without thinking of the groups. 16 shards need 16 failure domains, or at least a placement in which one rack never holds two shards of the same group. With only 8 racks, one broken rack takes two shards of each row, and the local repair is not possible any more just when it is needed most.`],
 ['ck', { k: 'vec', q: R`A lost shard has 100 MB. How many MB must be read to rebuild it with Reed–Solomon 12 + 4, and with LRC (12, 2, 2)?`, a: [1200, 600], l: ['12 + 4 (MB)', 'LRC (MB)'], hint: R`How many other shards are necessary?`, sol: R`$12 \times 100$ and $6 \times 100$. (A lost <i>global</i> parity of the LRC still needs all 12 data shards.)` }],
 ['ck', { k: 'choice', q: R`In an LRC (12, 2, 2), data shards 1 and 2 (group 1), the local parity of group 2, and one global parity are lost. Can everything be repaired?`, o: [
   [R`Yes`, true, R`Beyond the first: group 1 has 1, group 2 has 0. One global parity is lost: 1. Sum 2 ≤ 2. The local parity gives one shard of group 1, the remaining global one the other.`],
   [R`No, because four shards are lost and there are only four parities, two of which are gone`, false, R`Exactly two parities are left (local 1 and one global), and exactly two data shards are missing. It fits.`],
   [R`Only the shards of group 2`, false, R`In group 2 all data shards are there. Only its parity must be calculated again.`]],
   hint: R`Use the rule: losses beyond the first per group + lost global ones ≤ 2.`, sol: R`$1 + 0 + 1 = 2$ ✓` }]
]},

{ id: 'l6', lv: 2, title: 'A checksum from end to end', goal: 'Say where a checksum must be made and where it must be checked.', b: [
 ['p', R`A user uploads a scan. The network checks its packets. The disk checks its sectors. All lamps are green. Half a year later the picture has a grey bar. What happened? A bit flipped in the <b>memory of a server</b>, between the network card and the disk. The network had already finished its check. The disk calculated a perfect checksum over the damaged bytes and has protected them faithfully ever since.`],
 ['viz', 's07_e2e', 'With “each layer for itself”, find the two places where a flip is not noticed. Then change the second choice.'],
 ['rule', 'The end-to-end argument', R`A check protects only the way between the place where it is <b>made</b> and the place where it is <b>checked</b>.<br><br>
So make it as early as possible, at the <b>source</b>, and check it as late as possible, at the <b>user</b>. Checks in between are useful for finding out <i>where</i> it broke and for repeating quickly. They cannot replace it.`],
 ['p', R`The idea is from a famous paper of 1984 (Saltzer, Reed and Clark), and it holds for many things besides checksums. The network’s own check is weak, by the way: the TCP checksum has 16 bits, so one of 65,536 damaged packets passes. With petabytes per day, that is not rare. Encrypted connections (TLS) check much more strongly, but they too end at the front end.`],
 ['ex', 'The path in an object store', R`An upload of 200 MB in parts.`, [
   R`The <b>client</b> calculates a checksum for each part while it reads its file, and sends it along.`,
   R`The <b>front end</b> calculates it again while the bytes pass through, and compares <b>before</b> it writes the name. Different: refuse, and the client repeats.`,
   R`The checksum is stored <b>in the metadata</b>, not only beside the bytes. Two separate places must agree.`,
   R`When code shards are calculated, the data is decoded once more and compared, before the copies are deleted.`,
   R`On <b>GET</b>, the checksum goes to the client, who calculates it for a third time. Only now the circle is closed.`]],
 ['p', R`S3 has done this by default since the end of 2024: new versions of its tools calculate a CRC checksum on the client side, and the store keeps it with the object. PostgreSQL switched on checksums for data pages by default in version 18 (2025), for new database clusters. If you still have an older one, look: <code>SHOW data_checksums</code>.`],
 ['p', R`Which kind of checksum? Against accidents a <b>CRC</b> with 32 or 64 bits is right. Processors have instructions for it, and one core checks more than 10 GB per second. Against people who change bytes on purpose you need a <b>cryptographic hash</b> (SHA-256), protected by a key or stored where the attacker cannot reach it. A CRC can be adapted by anybody in a millisecond.`],
 ['trap', R`Calculating the checksum <b>after</b> the first copy. A program reads a file, converts it, stores the result in a buffer, writes the buffer, and calculates the checksum from a <i>second</i> reading. If the buffer was damaged, both agree. Calculate while the bytes pass by for the first time.`],
 ['ck', { k: 'choice', q: R`A backup program compresses files, uploads them, and then calculates the checksum of the compressed file that lies on its own disk. The check after the download is always right, but some restored files are damaged. Where is the gap?`, o: [
   [R`In the network, because TCP is too weak`, false, R`Then the checksum of the downloaded file would differ.`],
   [R`In the compression, which happens before the check begins`, true, R`The checksum confirms the compressed file, including a mistake that was made while compressing. Take a checksum of the <i>original</i> and compare it after unpacking.`],
   [R`In the object store, which returns old versions`, false, R`An old version would have another checksum.`]],
   hint: R`From where to where does this checksum protect?`, sol: R`The true ends are the original file and the restored file. A restore test is the only complete end-to-end check of a backup.` }],
 ['ck', { k: 'num', q: R`A network damages 1 of 10 million packets. The TCP checksum misses 1 of 65,536 damaged ones. A service moves $6.5536 \times 10^{13}$ packets per month. How many damaged packets per month are accepted by TCP?`, a: 100, l: 'packets', hint: R`First count the damaged ones.`, sol: R`Damaged: $6.5536 \times 10^{13} / 10^7 = 6.5536 \times 10^6$. Not noticed: divided by 65,536 = 100. (Real error rates differ widely, and most traffic is protected by TLS as well.)` }]
]},

{ id: 'l7', lv: 2, title: 'Read what nobody reads', goal: 'Explain scrubbing, and compute its bandwidth and the number of hidden errors.', b: [
 ['p', R`Checksums find damage <b>when somebody reads</b>. Most data in a large store is never read again. So a damaged copy can lie there for years. You learn about it on the worst possible day: when the other two copies are gone and you need this one.`],
 ['p', R`This is not theory. A study of 1.5 million drives over 41 months (Bairavasundaram and others, 2008) found more than 400,000 blocks whose checksum did not fit, and 8% of them appeared during a <b>rebuild</b>, exactly when there was no reserve.`],
 ['viz', 's07_scrub', 'Press Run and compare the two lines after three years. How does the time for one complete check change the blue line?'],
 ['rule', 'Scrubbing', R`A background program (a <b>scrubber</b>) reads <b>everything</b>, again and again: every copy, every shard. It checks the checksum and compares with the index. Damaged copies are replaced from a good one.<br><br>
Bandwidth per disk = filled capacity ÷ time for one round.<br>
Hidden errors at any time ≈ error rate × half of the round.`],
 ['ex', 'What does it cost?', R`A disk with 24 TB, 80% filled, 250 MB/s, one round in 14 days.`, [
   R`$19.2 \times 10^{12} / (14 \times 86{,}400) = 15.9$ MB/s.`,
   R`That is 6% of the disk’s speed. Reading in long streams at quiet times hardly disturbs anybody.`,
   R`One round per day would be 222 MB/s: impossible.`,
   R`One round per year: 0.6 MB/s, nearly free, and an error stays hidden for half a year on average.`,
   R`Between one and four weeks is usual. Larger disks with the same speed make this number worse every year.`]],
 ['p', R`The scrubber checks more than sums. Does every name in the metadata have its bytes? Is every extent there as often as it should be, and in different failure domains? Do the shards of a code still fit together? It is the auditor of the store. <code>python3 lab.py scrub</code> shows it with three kinds of damage.`],
 ['p', R`And the auditor must be audited. Put a known damage into a test copy from time to time and see whether it is found and repaired. A scrubber that has found nothing for a year is either in a very good store or broken.`],
 ['trap', R`Repairing immediately and in masses. A faulty program reports 30% of all extents as damaged, and the repair begins to replace healthy copies. Limit the rate, stop with an alarm at an unusual number, and keep the “damaged” copy for some days instead of deleting it.`],
 ['ck', { k: 'num', q: R`A disk holds 18 TB of data. The scrubber shall read everything once in 20 days. How many MB per second is that? (1 day = 86,400 s. 2 decimal places)`, a: 10.42, l: 'MB/s', hint: R`Bytes divided by seconds.`, sol: R`$18 \times 10^{12} / 1{,}728{,}000\ \text{s} = 10.42 \times 10^6$ B/s.` }],
 ['ck', { k: 'choice', q: R`Every day all objects are read by customers, on average three times. May the store do without a scrubber?`, o: [
   [R`Yes, because every read checks the checksum`, false, R`A read uses <i>one</i> of the copies. The other two, and the parity shards, may never be read.`],
   [R`No, because a read touches only one of the copies`, true, R`Parity shards are not read at all. Exactly the parts that you need in an emergency are the ones that nobody looks at.`],
   [R`Yes, if the cache is large enough`, false, R`Then the disks are read even less.`]],
   hint: R`Which bytes are never on the path of a normal read?`, sol: R`A reserve that is not tested is a hope. This also holds for backups and for the second data centre.` }]
]},

{ id: 'l8', lv: 4, title: 'Right checksum, wrong data', goal: 'Name faults that a checksum beside the data cannot find, and the protection that does.', b: [
 ['p', R`A block has a perfect checksum and is still wrong. How can that be? Because a checksum answers one question only: “do these bytes fit to this number?” It does not answer: “are these the bytes I asked for?” and not: “are they the newest?”`],
 ['p', R`Drives are small computers with a million lines of program code, and they make mistakes. A <b>misplaced write</b>: the block for address 900 lands at address 905. A <b>lost write</b>: the drive says “done” and has written nothing. In both cases there is afterwards a block with a perfect checksum in the wrong place or of the wrong age.`],
 ['viz', 's07_faults', 'Go through all seven faults. Which one does no checksum of the world find?'],
 ['rule', 'Bind the bytes to their meaning', R`<b>1. Identity</b>: calculate the checksum over <b>address or name + data</b>. A foreign block then fails.<br>
<b>2. Age</b>: keep the expected checksum or version <b>somewhere else</b>, in the index or the parent. An old block then fails.<br>
<b>3. Tree</b>: if every parent holds the checksums of its children, up to a root, then one number at the top fixes the whole store. This is a <b>Merkle tree</b>; ZFS and Git work like this.`],
 ['ex', 'The scrubber in the lab', R`Three copies of 200 scans. Three faults are built in (<code>python3 lab.py scrub</code>).`, [
   R`<b>A flipped bit</b> in copy 1 of scan 7: the checksum does not fit. Easy.`,
   R`<b>A misplaced write</b>: at the place of scan 100, copy 0 holds the perfect block of another scan. The checksum contains the name, so it does not fit to “scan-100”. Found.`,
   R`<b>A lost write</b>: copy 2 of scan 40 still holds version 1, with the right name and a perfect checksum. Only the index knows that version 2 should be there. Found by comparing with the index.`,
   R`All three are repaired from another copy. With a simple CRC beside the data, two of the three would have stayed there for ever.`]],
 ['p', R`The most dangerous step in the life of a byte is a <b>transformation</b>: when copies become a code, when a merge rewrites files, when a new version of the program changes the format. Here new checksums are calculated, and a mistake of the program gets a perfect one. Careful stores therefore check across the transformation: decode the new shards and compare the result with the checksum from the client; compare the number and the combined checksum of all records before and after a merge; and only then delete the old files. Rule one of this workbook, once again.`],
 ['p', R`A strong tool for programs of this kind is a <b>second, simple program</b>. Amazon described in 2021 how the engine of S3’s storage nodes (ShardStore) is tested against a tiny model that is obviously correct: a dictionary in memory. Random operations and random crashes run against both, and every difference is an error. You can do this for MINI in an afternoon. Unit 1 showed the crash part.`],
 ['trap', R`Copying a file from machine A to B and comparing B with a checksum that was calculated <b>on A from the damaged file</b>. Both agree, and the damage has been copied. Take the reference from the metadata, which was written when the data was born.`],
 ['ck', { k: 'choice', q: R`An SSD reports success for a write to page 88 but loses it. The page contains its own page number and a CRC over the whole page. A later read of page 88 returns …`, o: [
   [R`an error, because the CRC does not fit`, false, R`The old page is complete, with its old and correct CRC.`],
   [R`the old page 88, without any error`, true, R`Right number, right CRC, wrong age. Only a comparison from outside helps: a version or checksum in the parent, or the page LSN against the log.`],
   [R`zeros, because the page was never written`, false, R`It was written before, in the older version.`]],
   hint: R`What does the place on the flash contain, if the write never happened?`, sol: R`This is why ZFS stores the checksum of a block in its <i>parent</i>, not in the block.` }],
 ['ck', { k: 'choice', q: R`A merge of LSM files contains a program error: it drops every 10,000th record. Which protection finds it?`, o: [
   [R`Block checksums in the new files`, false, R`They are calculated over the blocks that the faulty program wrote. They fit perfectly.`],
   [R`Three copies of the new files`, false, R`Three perfect copies of the same mistake.`],
   [R`Counting the records before and after the merge`, true, R`Read = written + dropped as old + dropped as deleted. A check of the <i>meaning</i> of the operation, made before the old files are deleted. RocksDB has optional checks of this kind.`]],
   hint: R`Which of the three compares input with output?`, sol: R`Checksums protect bytes at rest. Transformations need invariants: sentences that must be true before and after.` }]
]},

{ id: 'l9', lv: 4, title: 'Eleven nines is a model', goal: 'Derive the chance of losing data from failure rate and repair time, and say why the result is not a measurement.', b: [
 ['p', R`S3 is “designed for” a durability of 99.999999999% per object and year: <b>eleven nines</b>. With 10 million objects, you would lose one every 10,000 years on average. Has anybody measured this? No. It is the result of a calculation. Let us do it, and then see what it leaves out.`],
 ['rule', 'The formula for n copies', R`Each disk fails at the rate $\lambda$ per year. A lost copy is replaced after the time $T$ (in years). Data is lost if all copies fail before a repair is finished.<br><br>
<b>Two copies</b>: $\;2\lambda \cdot \lambda T$<br>
<b>Three copies</b>: $\;3\lambda \cdot 2\lambda T \cdot \lambda T = 6\,\lambda^3 T^2$<br><br>
Read it from left to right: one of three fails; within $T$ one of the other two; within $T$ the last one. (One repair at a time, disks fail independently.)`],
 ['ex', 'Put in real numbers', R`1.36% of disks fail per year: $\lambda = 0.0137$.`, [
   R`Repair in 24 h: $T = 1/365 = 0.00274$. $6 \times 0.0137^3 \times 0.00274^2 = 1.2 \times 10^{-10}$ per year. Nine nines.`,
   R`Repair in 2 h: 12 times faster, squared: 144 times better. $8 \times 10^{-13}$. <b>Twelve nines.</b>`,
   R`So the repair time matters more than the brand of the disks. This is what the 20 minutes from Lesson 1 are worth.`,
   R`Does the formula work? The lab simulates very bad disks (1,000 h between failures, 20 h repair). Three copies: 428,260 h until a loss, formula 416,667 h ✓. Two copies: 26,910 h, formula 25,000 h ✓`]],
 ['viz', 's07_nines', 'Bring the first bar to 12 nines or more. Then look at the third bar. Which slider changes the truth, and which only changes the brochure?'],
 ['p', R`Now add one honest line: an event that destroys all copies together, <b>once in a million years</b>. A fire that spreads, a software error that damages all copies, an administrator with the wrong command. $10^{-6}$ per year. The sum $8 \times 10^{-13} + 10^{-6}$ is, in practice, $10^{-6}$. Six nines are left, and the calculation with the disks has become unimportant.`],
 ['p', R`So does the famous number lie? No, but you must read it carefully. It is a <b>design goal</b> for the part that can be calculated: independent failures of hardware. Real losses in the history of large services came from other causes: a wrong command, a program error, a mistake in the clean-up. Nobody can put an honest probability on these. You can only reduce them: with different software versions, waiting times before deletion, second accounts, slow installations, and restore tests.`],
 ['p', R`Disks are also not independent. Failures come in groups: the same delivery, the same rack, the same heat, the same week in which a new version was installed. The formula $\lambda T$ for “the second fails too” is then far too small, because after one failure, the next one is more likely than before. A study of Google’s storage over one year (2010) came to the same conclusion: machines that fail at nearly the same time matter far more than single disks.`],
 ['trap', R`Multiplying nines for an architecture on paper: “two regions with 11 nines each give 22 nines”. That is only right if <b>nothing</b> connects them. The same program, the same account and the same deletion rule connect them. Below $10^{-7}$ or so, ask about the connection and not about the disks.`],
 ['ck', { k: 'num', q: R`Three copies, formula $6\lambda^3 T^2$. The repair time falls from 12 hours to 3 hours. By which factor does the chance of a loss fall?`, a: 16, l: 'times', hint: R`$T$ is squared.`, sol: R`$(12/3)^2 = 16$.`, miss: [[4, R`$T$ appears twice: once for the second failure, once for the third.`]] }],
 ['ck', { k: 'choice', q: R`Your store has 2 copies and a calculated loss of $10^{-7}$ per group and year. Management wants to buy a third copy <b>in the same building, with the same software and account</b>, to reach $10^{-12}$. What do you say?`, o: [
   [R`Good, because the formula confirms the improvement`, false, R`The formula knows only disks that fail alone.`],
   [R`Better in another building, because now common causes decide`, true, R`The third copy helps against disks. But fires, errors and wrong commands are now the larger part. The same money, spent there and on versions with a delay, reduces the part that really decides.`],
   [R`Useless, because three copies are never safer than two`, false, R`Against independent failures of disks they are much safer.`]],
   hint: R`Which risks do the three copies share?`, sol: R`When one risk is much smaller than the others, work on the others.` }]
]},

{ id: 'l10', lv: 4, title: 'Losing a byte on purpose', goal: 'Design a deletion that also reaches old files, copies and backups, and name what it cannot do.', b: [
 ['p', R`For nine lessons we worked to make bytes immortal. Now a letter arrives: “Please delete all my data”, and a law gives you a month. Where <i>is</i> the data? In four levels of an LSM tree, in three copies, in sealed extents, in snapshots, in replicas, in a backup that is locked for 35 days, in the analysts’ files. Everything that made us safe is now against us.`],
 ['viz', 's07_shred', 'Second tab: which places still have the data? Third tab: how many bytes must be destroyed?'],
 ['rule', 'Crypto-shredding', R`Give each customer (or each object) a <b>key of its own</b>. Encrypt the data before it enters the engine.<br><br>
<b>To delete: destroy the key.</b> All copies of the data, wherever they are, become noise at the same moment.<br><br>
The hard problem “find all copies of 200 GB” becomes “find all copies of 32 bytes”.`],
 ['p', R`The keys lie in a small store. Each one is itself encrypted with a master key from a special service, so that nobody can read the list. For 20 million customers with about 100 bytes each, that is 2 GB: small enough to be kept in few, well-known places, with backups that live only for a few days.`],
 ['ex', 'A plan for a deletion within 30 days', R`An engine with merges, three regions, backups of 35 days.`, [
   R`<b>Day 0:</b> tombstones for all names. The customer is invisible at once.`,
   R`<b>Day 0:</b> the key is marked. It can be restored for 7 days, against mistakes and stolen accounts.`,
   R`<b>Day 7:</b> the key is destroyed in all regions of the key store. The caches of keys expire within an hour.`,
   R`<b>Day 14:</b> the last backup of the key store that contained the key expires (backups live 7 days).`,
   R`<b>Until day 30:</b> normal merges and the cleaner remove the unreadable bytes. A report shows the oldest tombstone.`,
   R`The backup of the data (35 days) is longer than the limit, and it does not matter: it contains only noise.`]],
 ['p', R`What it <b>cannot</b> do. Data that was not encrypted with this key stays: names in the metadata, log lines, search indexes, sums and trained models, files that somebody exported. Compression and removing duplicates work only within the data of one key. Every read needs a key first. And whether the law accepts unreadable bytes as “deleted” is a question for your lawyers, in your country, and not for an engineer.`],
 ['p', R`The opposite command exists too: a <b>legal hold</b>. “Nothing of this customer may be deleted until the court case is over.” It must be stronger than lifecycle rules, than the customer’s wish and than the cleaner. So a deletion always asks first: is there a hold? A store needs both: the proof that something is gone, and the proof that something is still there.`],
 ['trap', R`The key store as an unimportant little database. Whoever loses it by accident loses <b>everything</b>, with perfect copies in three regions. It must be the most durable part of the system, and at the same time the one that can forget. Test both, regularly: restore a key from the backup, and prove that a destroyed one cannot be restored.`],
 ['ck', { k: 'choice', q: R`A company uses one key per <b>database</b> and not per customer. A customer asks for deletion. Can the company use crypto-shredding?`, o: [
   [R`Yes, by destroying the key of the database`, false, R`That would delete all other customers as well.`],
   [R`No. The unit of a key must be the unit of deletion`, true, R`It would have to decrypt everything and write it again without this customer. So decide about the keys before the first byte is written.`],
   [R`Yes, by changing the key and encrypting everything again`, false, R`That is the same as rewriting everything. And the old backups can still be read with the old key.`]],
   hint: R`What becomes unreadable when the key is gone?`, sol: R`One key per unit that must be able to disappear alone: per customer, per patient, per project.` }],
 ['ck', { k: 'num', q: R`8 million customers have a key record of 120 bytes each. The key store keeps 5 copies. How many GB is that in total? (2 decimal places)`, a: 4.8, l: 'GB', hint: R`Customers × bytes × copies.`, sol: R`$8 \times 10^6 \times 120 \times 5 = 4.8 \times 10^9$ bytes = 4.8 GB. With this small amount you can afford the best storage there is.` }]
]}
],
practice: [
 [1, R`List five failure domains for a service that runs in one cloud region in three zones. For each, name one event and say whether three copies in three zones survive it.`, R`Do not stop at hardware.`, R`Disk (dies: survived), machine (survived), zone (fire, power: survived, two copies left), region (large network fault, flood: <b>not</b> survived), account (stolen password, unpaid bill: not survived), software (faulty version installed everywhere at once: not survived), person (wrong delete command: not survived). A good answer sees that the last four are the more important ones, because the first three are already solved, and gives a protection for each: second region, second account with other people, step-by-step installation, versions with a delay.`],
 [1, R`Calculate by hand: data nibbles 1011 and 0110, parity $P$ = XOR. Then data nibble 1 is lost. Rebuild it. What do you get if the parity was already damaged in one bit without anybody knowing?`, R`Column by column.`, R`$P = 1011 \oplus 0110 = 1101$. Rebuild: $0110 \oplus 1101 = 1011$ ✓. With a damaged parity, for example 1100: $0110 \oplus 1100 = 1010$. A wrong value, without any sign of an error. So every part, parity included, needs its own checksum, and it must be checked <i>before</i> the calculation.`],
 [2, R`A store has 30 PB of user data. 5% are hot (90% of all reads), 95% are cold. Compare the raw space for: all in three copies; all in 10 + 4; hot in three copies and cold in 10 + 4. What else decides besides space?`, R`Multiply each part by its factor.`, R`All copies: 90 PB. All code: 42 PB. Mixed: $1.5 \times 3 + 28.5 \times 1.4 = 4.5 + 39.9 = 44.4$ PB. The mixture costs only 6% more than the pure code and gives the hot data three places to read from and cheap repairs. Also decisive: reads per disk (hot data may need SSDs anyway), size of the objects, the time in which data becomes cold, and the work of converting: every byte is written again once (28.5 PB per lifetime). A strong answer mentions that new data starts as copies in all plans, so that writes wait for 3 and not for 14 machines.`],
 [2, R`Modulo 11, a line with point 1 = 8 and point 2 = 3. Calculate the points 3 and 4. Then points 1 and 4 are lost. Rebuild them from points 2 and 3.`, R`Slope: $3 - 8 = -5$, that is 6 modulo 11.`, R`Slope 6. Point 3: $3 + 6 = 9$. Point 4: $9 + 6 = 15$, that is 4. Rebuild from point 2 = 3 and point 3 = 9: slope 6. Point 1: $3 - 6 = -3 = 8$ ✓. Point 4: $9 + 6 = 15 = 4$ ✓. If the two known points are not neighbours, for example 1 and 3, the difference is 2 slopes, and you must divide by 2. Modulo 11, dividing by 2 means multiplying by 6, because $2 \times 6 = 12 = 1$.`],
 [2, R`A cluster has 2,000 disks of 20 TB (75% filled) and a code of 8 + 3. 1.5% of the disks fail per year. How many TB must be read per year for repairs? How long does one repair take if 40 GB/s are available in total for reading?`, R`One lost disk: 15 TB, times 8.`, R`30 failures per year. Each: $15 \times 8 = 120$ TB read, 15 TB written. Per year 3,600 TB. One repair: $120{,}000 / 40 = 3{,}000$ s, 50 minutes. With three copies it would be 15 TB read: 6 minutes. The strong answer adds: during these 50 minutes, 40 GB/s are 20 MB/s per disk, which is noticeable but fine; and a machine with 24 disks that fails is 24 times as much: 20 hours at this rate. So the machine and not the disk is the case for which the bandwidth must be planned.`],
 [3, R`Design the checks for a job that turns three-copy extents into 10 + 4 and then deletes the copies. The job will process 200 PB. What can go wrong, what does each check catch, and what is your last safety net?`, R`The job destroys the last good copy, if it is wrong.`, R`Steps: (1) read a copy and check it against the extent’s checksum from the time of sealing. (2) Calculate the shards. (3) <b>Decode</b> from a random set of 10 shards that contains parity, in memory, and compare with the checksum: catches errors in the coding program and flipped bits in memory. (4) Write the shards to 14 different failure domains, sync, read back and check. (5) Write the metadata: “extent = these shards”, compare-and-set. (6) Keep the copies for some days, marked. (7) Delete slowly. Errors: wrong placement (check with an independent program), a machine with bad memory (step 3 on <i>another</i> machine helps), a race with a deletion or a repair (epoch and compare-and-set), a faulty new version (first 0.1% of the extents, then wait a week). Last safety net: the waiting time in (6) and an independent scrubber that reads the shards during this time. A weak answer writes “we compare checksums” and does not say made where and compared with what.`],
 [3, R`Your scrubber needs 14 days per round. Hidden errors appear at a rate of 1 per 10,000 disks and day. You have 50,000 disks with three copies each of every extent. How many hidden errors exist at any time on average? How likely is it that a given disk failure finds one of the two other copies of an extent damaged? Give an estimate and say what you assume.`, R`Errors live for 7 days on average.`, R`New errors: 5 per day. They live 7 days on average: 35 hidden errors at any time, spread over 50,000 disks. A dead disk with 20,000 extents has 40,000 other copies, spread over nearly all disks. Total copies in the cluster: $50{,}000 \times 20{,}000 = 10^9$. Share of damaged copies: $35 / 10^9$. Expected number of damaged ones among the 40,000: $1.4 \times 10^{-3}$. So one of 700 disk failures meets one damaged copy, and then the third copy still helps. Assumption: an error hits one extent, and errors are independent. In reality errors come in groups (a dying disk has hundreds), so remove a disk completely after its first few errors.`],
 [3, R`Explain why “encrypt with one key per customer” makes deduplication across customers impossible, and why this can also be a security advantage. When would you still accept a shared key?`, R`What does the store see when two customers upload the same file?`, R`With different keys the same file becomes two different streams of bytes, so the store cannot see that they are equal. Space: more. Security: with deduplication across customers, an attacker can upload a file and see from the speed or the bill whether somebody else already has it. And a deletion becomes simpler, because no bytes belong to two customers. A shared key (or no key) is acceptable for content that is public anyway, for example app packages or films that all customers get, and that nobody can ask to have deleted for personal reasons.`],
 [4, R`Derive the loss rate for a code with $n$ shards that survives $m$ losses, with failure rate $\lambda$ and repair time $T$ (one repair at a time). Compare 3 copies ($n = 3, m = 2$) with 10 + 4 ($n = 14, m = 4$) for $\lambda = 0.0137$ and $T$ = 24 h for both. Then argue why the comparison is too friendly to the code.`, R`First failure: $n\lambda$. Then $m$ more, each within $T$.`, R`Rate $= n\lambda \cdot (n-1)\lambda T \cdot (n-2)\lambda T \cdots (n-m)\lambda T = \frac{n!}{(n-m-1)!}\lambda^{m+1}T^m$. For three copies: $6\lambda^3T^2 = 1.2 \times 10^{-10}$. For 10 + 4: $14 \cdot 13 \cdot 12 \cdot 11 \cdot 10 \cdot \lambda^5 T^4$: $240{,}240 \times 4.8 \times 10^{-10} \times 5.6 \times 10^{-11} = 6.5 \times 10^{-15}$. The code is 18,000 times better on paper, with less than half of the space. Too friendly, because: (1) repair reads 10 times as much, so $T$ is longer at the same bandwidth, and $T$ enters with the fourth power: 3 times longer means 81 times worse. (2) 14 shards need 14 independent failure domains; with 7 racks, one rack takes 2 shards. (3) Per group, 10 times as much data is lost at once. (4) At $10^{-15}$, common causes decide completely, and they are the same for both. So the honest result is: “both are good enough against disks; choose by cost and speed, and work on the common causes”.`],
 [4, R`A manager demands: “Prove to me that we have eleven nines.” You have 5 billion objects and have run for 3 years without a known loss. What can you conclude statistically, what not, and which programme of measurements would you propose instead?`, R`If nothing happened in $N$ trials, the true rate can still be about $3/N$ (95% confidence).`, R`15 billion object-years without a loss: with 95% confidence the rate is below $3 / (1.5 \times 10^{10}) = 2 \times 10^{-10}$ per object and year, that is between nine and ten nines, <b>if</b> objects were lost independently. But they are not: one event would lose millions together. The number of independent “trials” is then more like the number of extents or of years, and 3 years without a catastrophe say only that catastrophes are rarer than about one per year. Second gap: “without a <i>known</i> loss”. How would you know? So measure what can be measured: (1) scrubbing: share of extents checked in the last 14 days, errors found and repaired. (2) Repair time as a distribution, not as an average, and the number of extents that were ever down to one copy: near misses are frequent enough for statistics. (3) An inventory: for a random sample of names, are the bytes there? (4) Failure exercises: switch off a rack, destroy a test extent. (5) Restore tests from the backup. (6) Reviews of the dangerous programs: cleaner, lifecycle, conversion. The answer to the manager is: “Nobody can prove this number, neither can the large providers. I can show you how near we came to a loss, and that the number is falling.”`]
]});
}
