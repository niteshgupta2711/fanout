{
COURSE.push({
  id: 'c1', num: '1', title: 'Sequence length and batch size', blurb: 'The same 32 tokens can be cut in two ways. Only one of them lets a token see further back.',
  lessons: [
{ id: 'l1', lv: 1, title: 'Two numbers with different jobs', goal: 'Say what sequence length and batch size each mean.', b: [
 ['p', R`A language model learns from text that has been cut into <b>tokens</b>, pieces about the size of a short word. For each training step you hand it a rectangle of tokens.`],
 ['p', R`The rectangle has two sides. The <b>sequence length</b> $L$ is the number of tokens in one row. The <b>batch size</b> $B$ is the number of rows. Together the rectangle holds $B\times L$ tokens.`],
 ['ex', 'The same 32 tokens', R`Cut them in two ways.`, [
   R`4 rows of 8: $4\times8 = 32$ tokens.`,
   R`2 rows of 16: $2\times16 = 32$ tokens.`,
   R`The amount of text is the same. What each token is allowed to <b>see</b> is not.`]],
 ['rule', 'What each number controls', R`<b>Length</b> decides how far back a token can look. <b>Batch size</b> decides how many independent pieces of text are averaged before the model changes.`],
 ['an', R`A teacher has 32 pages to hand out. Four pupils with 8 pages each, or two pupils with 16 pages each. The paper is the same, but only the second way lets someone follow a longer story.`],
 ['trap', R`“32 tokens per step” does not describe the training. Always give both sides of the rectangle.`],
 ['ck', { k: 'num', q: R`A batch has 6 rows of 512 tokens. How many tokens is that?`, a: 3072, l: 'tokens',
   hint: R`Rows times length.`, sol: R`$6\times512 = 3072$.`, miss: [[518, R`Multiply, do not add.`]] }]
]},
{ id: 'l2', lv: 1, title: 'Every token is an exercise', goal: 'Build inputs and targets from a row of text.', b: [
 ['p', R`The model learns by guessing the next token. One row of text therefore gives many exercises at once.`],
 ['ex', 'A row of five tokens', R`<code>the cat sat on mats</code>`, [
   R`Inputs: <code>the cat sat on</code>. Targets: <code>cat sat on mats</code>. The targets are the same row, moved by one place.`,
   R`Exercise 1: after <code>the</code> comes <code>cat</code>. Exercise 2: after <code>the cat</code> comes <code>sat</code>. And so on.`,
   R`So 4 input tokens give 4 exercises, and each has a different amount of context.`]],
 ['rule', 'Count carefully', R`To get $L$ inputs with $L$ targets, you need $L+1$ tokens of text. The loss is the average over all $B\times L$ guesses.`],
 ['p', R`The first exercise is hard: guess with a single token of context. The last is the easiest. Longer rows contain a larger share of exercises with plenty of context.`],
 ['an', R`Reading a detective story and stopping after every word: “What comes next?” At the end of the book you guess better than on page one.`],
 ['trap', R`Forgetting to shift. If inputs and targets are identical, the model only has to copy. The loss falls almost to zero, and it has learned nothing.`],
 ['ck', { k: 'num', q: R`You cut a text into rows of 1,025 tokens and shift by one. How many guesses does one row give?`, a: 1024, l: 'guesses',
   hint: R`The last token has no successor in the row.`, sol: R`$1025-1 = 1024$.`, miss: [[1025, R`The last token of the row is only a target, never an input.`]] }]
]},
{ id: 'l3', lv: 1, title: 'Who may read whom', goal: 'Use the causal rule inside one row.', b: [
 ['p', R`While guessing the next token, a token must not look ahead. That would be reading the answer. It may read itself and everything <b>before</b> it, but only in its <b>own row</b>.`],
 ['rule', 'The causal rule', R`Token $i$ may read token $j$ only if both are in the same row and $j\le i$. Rows never see each other.`],
 ['viz', 'mask', 'Pick token 8 and compare row lengths 8 and 16. Coloured cells are allowed.'],
 ['ex', 'Can token 8 read token 7?', R`Tokens are numbered 0 to 31.`, [
   R`Length 8: the rows are 0–7, 8–15, 16–23, 24–31. Token 8 is the <b>first</b> of its row. Token 7 is in the row before. <b>No.</b>`,
   R`Length 16: the rows are 0–15 and 16–31. Both are in the first row, and $7\le8$. <b>Yes.</b>`,
   R`In the text the two tokens are neighbours. The cut decided that they never meet.`]],
 ['an', R`Letters in separate envelopes. The end of the first letter does not help you to understand the second one if you only open one.`],
 ['trap', R`Thinking that a bigger batch gives more context. More rows are more envelopes, not longer letters.`],
 ['ck', { k: 'choice', q: R`Rows of length 8, tokens numbered from 0. Can token 20 read token 15?`, o: [
   [R`No, they are in different rows`, true, R`15 closes the row 8–15; 20 lies in 16–23.`],
   [R`Yes, because 15 comes before 20`, false, R`That is only half of the rule. The row must be the same.`],
   [R`Yes, if the batch is large enough`, false, R`Batch size never joins rows.`]],
   hint: R`Write down where each row starts: 0, 8, 16, 24.`, sol: R`Different rows, so no.` }]
]},
{ id: 'l4', lv: 2, title: 'Count the allowed pairs', goal: 'Compute how many reading pairs a layout contains.', b: [
 ['p', R`In a row of length $L$ the first token reads 1 token (itself), the second 2, and the last $L$.`],
 ['rule', 'Pairs', R`$$1+2+\dots+L=\frac{L(L+1)}{2}\quad\text{per row, so}\quad B\cdot\frac{L(L+1)}{2}\text{ per batch.}$$`],
 ['ex', 'Both layouts', R`32 tokens each.`, [
   R`$4\times8$: $4\times\frac{8\cdot9}{2} = 4\times36 = 144$.`,
   R`$2\times16$: $2\times\frac{16\cdot17}{2} = 2\times136 = 272$.`,
   R`Per token: $144/32 = 4.5$ and $272/32 = 8.5$ readable tokens on average.`,
   R`Double length with the same number of tokens gives nearly double the pairs.`]],
 ['p', R`A simple program calculates the full square $L\times L$ per row and then hides the upper half: $4\times64 = 256$ and $2\times256 = 512$ scores. These are the <b>dense</b> counts.`],
 ['trap', R`Reading “twice the pairs” as “learns twice as well”. More pairs are an opportunity. Whether the text contains something useful so far back is another question.`],
 ['an', R`Handshakes at a party: two tables of 16 people produce more handshakes than four tables of 8.`],
 ['ck', { k: 'num', q: R`One row of 32 tokens. How many allowed pairs?`, a: 528, l: 'pairs',
   hint: R`$32\times33/2$`, sol: R`$528$.`, miss: [[1024, R`That is the full square, including the forbidden future.`], [496, R`You left out the pairs of each token with itself.`]] }]
]},
{ id: 'l5', lv: 2, title: 'Extreme layouts: 8 × 4 and 1 × 32', goal: 'Predict context, pairs and cost for new layouts.', b: [
 ['p', R`The course program compares lengths 8 and 16. Now change the list of lengths to 4 and 32, still with 32 tokens. Predict before you open the steps.`],
 ['ex', 'Your prediction', R`Rows, pairs, dense scores, and: can token 8 read token 7?`, [
   R`Length 4: $32/4 = 8$ rows. Pairs: $8\times\frac{4\cdot5}{2} = 80$. Dense: $8\times16 = 128$.`,
   R`Rows are 0–3, 4–7, 8–11, … Token 7 closes one row, token 8 opens the next. <b>No.</b>`,
   R`Length 32: one row. Pairs: $528$. Dense: $1024$. All tokens share a row. <b>Yes.</b>`,
   R`From length 4 to 32 (factor 8) the dense scores also grow by a factor of 8: $128\to1024$.`]],
 ['rule', 'With a fixed number of tokens', R`Let $N=B\cdot L$ stay the same. Dense scores: $B\cdot L^2 = N\cdot L$. So the attention scores grow in proportion to $L$. With a fixed number of <b>rows</b> they would grow with $L^2$.`],
 ['trap', R`“Attention is quadratic, so length 32 costs 64 times as much as length 4.” Only if the number of rows stays the same. Ask what was held fixed.`],
 ['an', R`Seating 32 guests at one long table or at eight small ones. The number of guests is the same, the number of possible conversations is not.`],
 ['ck', { k: 'num', q: R`You go from length 1,024 to 4,096 and keep the tokens per batch the same. By what factor do the dense scores of the batch grow?`, a: 4, l: '×',
   hint: R`$N\cdot L$ with fixed $N$.`, sol: R`$4096/1024 = 4$.`, miss: [[16, R`That holds with the same number of rows. Here there are four times fewer rows.`]] }]
]},
{ id: 'l6', lv: 2, title: 'What a row shape does to the program', goal: 'Read tensor shapes in a small implementation.', b: [
 ['p', R`In code the two layouts are only a different <code>view</code> of the same numbers: <pre class="code"><code>import torch
tokens = torch.arange(32)
for length in (8, 16):
    x = tokens.view(-1, length)
    B, L = x.shape
    allowed = torch.tril(torch.ones(L, L)).bool()
    print(B, L, int(allowed.sum()) * B)
# 4 8 144
# 2 16 272</code></pre>`],
 ['p', R`<code>torch.tril</code> keeps the lower triangle: row $i$ may read columns $0$ to $i$. The mask is the same for each row of the batch.`],
 ['ex', 'Shapes on the way through attention', R`$B=2$, $L=16$, 4 heads with 8 numbers each.`, [
   R`Input: <code>(2, 16, 32)</code>: rows, tokens, width.`,
   R`Queries and keys: <code>(2, 4, 16, 8)</code>. Each head works on its own.`,
   R`Scores: <code>(2, 4, 16, 16)</code>. The last two numbers are the square $L\times L$.`,
   R`Output: again <code>(2, 16, 32)</code>. The batch dimension never mixes at any point.`]],
 ['rule', 'Forbidden scores become minus infinity', R`Before the softmax, not zeros after it. $e^{-\infty}=0$, and the allowed weights still add up to 1.`],
 ['trap', R`Setting forbidden <b>weights</b> to 0 after the softmax. The rest then adds up to less than 1, and the future has already influenced the allowed weights.`],
 ['an', R`Taking absent people off the list before you share the cake, not after it has been cut.`],
 ['ck', { k: 'choice', q: R`Which dimension of the score tensor <code>(B, heads, L, L)</code> grows if you double only the batch size?`, o: [
   [R`Only the first`, true, R`The squares stay the same size; there are more of them.`],
   [R`The last two`, false, R`They belong to the length.`],
   [R`All of them`, false, R`Heads and length do not change.`]],
   hint: R`Rows are independent.`, sol: R`B is the first number.` }]
]},
{ id: 'l7', lv: 2, title: 'Accumulation: more tokens, same view', goal: 'Compute tokens per update and what stays unchanged.', b: [
 ['p', R`Your memory holds only 4 rows of 8. You want to average over more text before changing the weights. <b>Gradient accumulation</b> helps: calculate the gradient for several small batches (microbatches), add them up, and update once.`],
 ['rule', 'Tokens per update', R`$$B\times L\times A\times D$$$A$ is the number of accumulated microbatches, and $D$ the number of devices that work in parallel on different data.`],
 ['ex', 'Two microbatches', R`$B=4$, $L=8$, $A=2$, $D=1$.`, [
   R`Tokens per update: $4\cdot8\cdot2\cdot1 = 64$.`,
   R`Can token 8 now read token 7? <b>No.</b> The rows still have 8 tokens, and accumulation adds gradients, not rows end to end.`,
   R`What changed: the gradient is averaged over 8 rows in place of 4.`]],
 ['viz', 'budget', 'Double A and then double L. Both double the tokens per update, but only one changes the longest context.'],
 ['p', R`Without layers such as batch normalisation, which mix rows, accumulation gives the same gradient as one large batch, up to rounding. Language models normally use layer or RMS normalisation, which works per token.`],
 ['trap', R`Forgetting to divide by $A$. If you add up the average losses of 2 microbatches without dividing, the gradient is twice as large.`],
 ['an', R`Collecting opinions in two small rooms, one after the other, before you decide. You asked more people, but nobody heard a longer speech.`],
 ['ck', { k: 'num', q: R`$B=2$, $L=2{,}048$, $A=8$, $D=4$. How many tokens per update?`, a: 131072, l: 'tokens',
   hint: R`$2\cdot2048 = 4096$ per microbatch.`, sol: R`$4096\cdot8\cdot4 = 131{,}072$.`, miss: [[32768, R`The 4 devices are missing.`], [16384, R`The 8 accumulated microbatches are missing.`]] }]
]},
{ id: 'l8', lv: 3, title: 'Average over tokens, not over averages', goal: 'Combine unequal microbatches correctly.', b: [
 ['p', R`Rows often have different numbers of tokens that count: padding is ignored, or in fine-tuning only the answer counts. Then microbatches are not equal.`],
 ['ex', 'Six tokens and two tokens', R`Microbatch 1: 6 counted tokens, average loss 2. Microbatch 2: 2 counted tokens, average loss 6.`, [
   R`Mean of the means: $(2+6)/2 = 4$.`,
   R`Mean over all tokens: $(6\cdot2+2\cdot6)/8 = 24/8 = 3$.`,
   R`With the first way, each token of the small microbatch counts three times as much as one of the large.`]],
 ['rule', 'Do it right', R`Add up the losses (<code>reduction="sum"</code>) and the number of counted tokens over all microbatches <b>and all devices</b>. Divide once by the total number.`],
 ['p', R`This was a real fault in widely used training libraries, corrected in 2024. It made accumulation differ from a large batch.`],
 ['trap', R`Testing accumulation with rows of equal length. There both ways give the same result, and the fault stays hidden. Test with unequal rows.`],
 ['an', R`The average age of a school is not the average of the class averages, if the classes have different sizes.`],
 ['ck', { k: 'num', q: R`Microbatch 1: 30 counted tokens, mean loss 1. Microbatch 2: 10 counted tokens, mean loss 3. What is the correct mean?`, a: 1.5,
   hint: R`Total loss over total tokens.`, sol: R`$(30+30)/40 = 1.5$.`, miss: [[2, R`That is the mean of the means.`]] }]
]},
{ id: 'l9', lv: 3, title: 'Padding, packing and document borders', goal: 'Fill rows without letting unrelated texts mix.', b: [
 ['p', R`Real texts have different lengths. Two ways to put them into a rectangle: <b>padding</b> fills short rows with an empty token, and <b>packing</b> puts several documents one after the other into a row.`],
 ['ex', 'What does padding cost?', R`Documents with 100, 300, 500 and 1,000 tokens, row length 1,000.`, [
   R`Padding: 4 rows, 4,000 places, 1,900 used: $47.5\%$. The rest is wasted work.`,
   R`Packing: $100+300+500 = 900$ in one row, $1{,}000$ in the other. 2 rows, $95\%$ used.`,
   R`Pad tokens must be ignored in the loss (label <code>-100</code> in PyTorch), or the model learns to write empty tokens.`]],
 ['rule', 'Borders inside a packed row', R`Without further measures the second document can read the first. To prevent it, use a mask with blocks: reading is allowed only inside the same document. Positions then usually start at 0 again for each document.`],
 ['p', R`Is it necessary? The Llama 3 report says that this mask had little effect in normal pre-training, but mattered for very long sequences. In fine-tuning with short examples it is wise, because each row contains many of them.`],
 ['trap', R`The end-of-text token alone is not a wall. The model can <b>learn</b> to ignore what lies before it, but nothing forces it to.`],
 ['an', R`Several short letters in one envelope save postage. A blank line shows where one ends, but it does not stop you from reading on.`],
 ['ck', { k: 'num', q: R`A row of 12 places holds documents of 5 and 7 tokens with a document mask. How many allowed pairs?`, a: 43, l: 'pairs',
   hint: R`Two separate triangles.`, sol: R`$\frac{5\cdot6}{2}+\frac{7\cdot8}{2} = 15+28 = 43$.`, miss: [[78, R`That is one triangle of 12, without the document border.`]] }]
]},
{ id: 'l10', lv: 3, title: 'What was held fixed?', goal: 'Design a fair comparison of two layouts.', b: [
 ['p', R`“Length 16 is better than length 8.” Better at the same number of <b>what</b>?`],
 ['p', R`<table class="t"><thead><tr><th>Held fixed</th><th>What it answers</th><th>What differs silently</th></tr></thead><tbody><tr><td>Tokens per update</td><td>Which cut of the same amount of text?</td><td>Number of independent rows, attention work</td></tr><tr><td>Number of updates</td><td>Which step is worth more?</td><td>Total text read</td></tr><tr><td>Total tokens</td><td>Which use of the data?</td><td>Number of updates</td></tr><tr><td>Hours on the same machine</td><td>Which gives more for my money?</td><td>Everything else</td></tr></tbody></table>`],
 ['rule', 'Name the budget first', R`Decide on one budget before the experiment, tune the learning rate for each layout, use several random starts, and evaluate both models on the <b>same</b> test texts with the same context length.`],
 ['ex', 'Why the training loss cannot be compared', R`Model A is trained with length 8, model B with length 16.`, [
   R`In A the average token has 4.5 readable tokens, in B 8.5.`,
   R`Even one and the same model would show a lower loss in layout B, because its exercises are easier.`,
   R`So compare on a common test, for example both with 16 tokens of context, and also by position in the row.`]],
 ['trap', R`Changing length <b>and</b> batch size and then explaining the result by the length. Two things changed. Add a third run that changes only one.`],
 ['an', R`Two runners, one over 5 km and one over 10 km. “Faster” needs a common distance.`],
 ['ck', { k: 'choice', q: R`$4\times8$ against $2\times16$ with equal tokens per update, equal number of updates. What differs besides the context?`, o: [
   [R`The number of independent rows per update`, true, R`4 against 2. The gradient noise can change as well.`],
   [R`The total number of tokens read`, false, R`Same tokens per update and same number of updates.`],
   [R`Nothing`, false, R`Look at the number of rows.`]],
   hint: R`Compare B.`, sol: R`Rows: 4 and 2. The comparison mixes context and independence.` }]
]},
{ id: 'l11', lv: 4, title: 'Tokens in a row are not independent', goal: 'Estimate how much new information a long row adds.', b: [
 ['p', R`32 tokens from one page tell you less about “language in general” than 32 tokens from 32 different books. Neighbours resemble each other: same topic, same author.`],
 ['rule', 'Effective number', R`If the gradients of two tokens in the same row have an average correlation of $\rho$, then a batch of $B$ rows of $L$ tokens is worth about$$N_{\text{eff}}=\frac{B\,L}{1+(L-1)\rho}$$independent tokens.`],
 ['ex', 'A small correlation is enough', R`$\rho=0.01$, one million tokens per update.`, [
   R`$L=1{,}000$: $1+999\cdot0.01 = 10.99$. Effective: about $91{,}000$.`,
   R`$L=8{,}000$: $1+7999\cdot0.01 = 80.99$. Effective: about $12{,}300$.`,
   R`Same number of tokens, but more than seven times fewer independent ones. The gradient becomes noisier.`]],
 ['p', R`The formula is a simplification: it treats all pairs in a row alike, although distant tokens are usually less related. But it explains why teams that switch to longer rows often raise the total number of tokens per step.`],
 ['trap', R`Concluding that long rows are bad. They are the only way to learn long-range connections. The formula speaks of noise, not of content.`],
 ['an', R`Asking ten people from ten families tells you more about a town than asking ten members of one family.`],
 ['ck', { k: 'num', q: R`$B=10$, $L=101$, $\rho=0.09$. What is the effective number of tokens?`, a: 101,
   hint: R`$1+100\cdot0.09 = 10$`, sol: R`$1010/10 = 101$.`, miss: [[1010, R`That is the plain number, without the correlation.`]] }]
]}
  ],
  practice: [
   [1, R`Explain in two sentences what changes if you turn $4\times8$ into $2\times16$.`, R`Context and independence.`, R`Tokens may look back up to 15 places in place of 7. In exchange, each update averages over only 2 independent rows in place of 4.`],
   [1, R`Rows of length 16, tokens numbered from 0. Which tokens may token 18 read?`, R`Where does its row start?`, R`Its row is 16–31. It reads 16, 17 and 18.`],
   [1, R`How many allowed pairs do 3 rows of 10 tokens have?`, R`One triangle has 55.`, R`$3\times\frac{10\cdot11}{2} = 165$.`],
   [2, R`You have 64 tokens. Compare $8\times8$ and $2\times32$: pairs, dense scores, average number of readable tokens.`, R`Three formulas.`, R`$8\times8$: pairs $288$, dense $512$, average $4.5$. $2\times32$: pairs $1056$, dense $2048$, average $16.5$.`],
   [2, R`A colleague has memory for $2\times1024$ and wants the model to learn connections over 4,000 tokens. The suggestion: accumulate 4 microbatches. What do you answer?`, R`What does accumulation add up?`, R`It adds gradients, not context. Each token still sees at most 1,024 tokens. Needed are longer rows: with $B=1$, less memory per token (activation checkpointing, FlashAttention, lower precision), or a method that carries a memory across rows.`],
   [2, R`Write the loss calculation for accumulation with unequal rows in a few lines.`, R`Sum, count, divide once.`, R`<pre class="code"><code>count = sum((m["labels"] != -100).sum()
            for m in micro)
for m in micro:
    logits = model(m["input"])
    loss = F.cross_entropy(
        logits.flatten(0, 1), m["labels"].flatten(),
        ignore_index=-100, reduction="sum") / count
    loss.backward()
optimizer.step()
optimizer.zero_grad()</code></pre> With several devices, <code>count</code> must be added up over all of them, and you must know whether the library averages or adds the gradients.`],
   [3, R`Documents of 200, 700, 900, 300 and 800 tokens. Rows of 1,000. Pack them in as few rows as possible and give the use. How many allowed pairs with a document mask?`, R`Total 2,900.`, R`At least 3 rows: $200+800$, $700+300$, $900$. Use: $2900/3000 = 96.7\%$. Pairs: $20{,}100+320{,}400+245{,}350+45{,}150+405{,}450 = 1{,}036{,}450$.`],
   [3, R`Model A (length 512) has a test loss of 2.31 with context 512. Model B (length 2,048) has 2.24 with context 2,048. Someone concludes: B is the better model. Name the gap and a repair.`, R`Two different exams.`, R`B sat an easier exam: more context per guess. Evaluate both at 512 and, if A can handle it technically, both at 2,048. In addition show the loss by position: for the first 512 positions the comparison is direct. Total tokens and tuning must also be equal.`],
   [4, R`Prove: with a fixed number of tokens $N=BL$, the number of allowed pairs is $\frac{N(L+1)}{2}$, and find the layout with the most and with the fewest pairs.`, R`Insert $B=N/L$.`, R`$B\cdot\frac{L(L+1)}2 = \frac NL\cdot\frac{L(L+1)}{2} = \frac{N(L+1)}{2}$. This rises with $L$. Most: one row, $\frac{N(N+1)}2$. Fewest: $L=1$, $N$ pairs, each token reads only itself, and the model can only learn which token tends to follow which.`],
   [4, R`Derive the effective number $\frac{BL}{1+(L-1)\rho}$ from the variance of a mean.`, R`Variance of a sum = variances + covariances.`, R`Let each token gradient have variance $s^2$, correlation $\rho$ within a row and $0$ between rows. Variance of the sum of a row: $Ls^2+L(L-1)\rho s^2 = Ls^2(1+(L-1)\rho)$. $B$ rows: times $B$. The mean over $BL$ tokens: $\frac{BLs^2(1+(L-1)\rho)}{(BL)^2} = \frac{s^2(1+(L-1)\rho)}{BL}$. For $N_{\text{eff}}$ independent tokens it would be $s^2/N_{\text{eff}}$. Set equal, and the formula follows. For $\rho=1$ only $B$ remains: each row counts as one token.`]
  ]
});
}
