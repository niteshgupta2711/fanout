{
COURSE.push({
  id: 'c5', num: '5', title: 'Training a tiny GPT', blurb: 'Your note 06.03 from data to trained model: next-token targets, token IDs and tokenisers, cross-entropy on logits, why the mask lets every position train at once, the loop, perplexity, the copying trap, checking the mask in a trained model, and how real training budgets are planned and kept stable.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Next-token prediction', goal: 'Build input and target pairs by shifting a sequence one position.', b: [
      ['p', R`A <b>language model</b> predicts the next token from the tokens already present. To train one, take a text and, at every position, ask for the token that follows. The targets are the inputs <b>shifted one position to the left</b>; they are not copies of the inputs.`],
      ['an', R`A cloze test where the blank is always the next word: "The cat sat on the ___", then "The cat sat on the mat ___", and so on.`],
      ['rule', 'Your note’s data', R`Training string <code>abcabc</code>, vocabulary a, b, c with IDs 0, 1, 2. <table class="t"><thead><tr><th>input</th><td>a</td><td>b</td><td>c</td><td>a</td><td>b</td></tr></thead><tbody><tr><th>target</th><td>b</td><td>c</td><td>a</td><td>b</td><td>c</td></tr></tbody></table> <code>ids = [[0, 1, 2, 0, 1]]</code>, <code>targets = [[1, 2, 0, 1, 2]]</code>.`],
      ['ex', 'Five lessons in one string', R`How many predictions does this one window give?`, [
        R`Five positions, each with its own target.`,
        R`Position 0 sees "a" and must say "b"; position 4 sees "abcab" and must say "c".`,
        R`One sequence of length 5 gives 5 training examples ✓.`]],
      ['trap', R`Using the same token as input and target at a position. That trains the model to copy, not to predict (lesson 8).`],
      ['ck', { k: 'vec', q: R`For inputs "abca" (IDs $[0, 1, 2, 0]$) taken from "abcab", give the target IDs.`, a: [1, 2, 0, 1], l: ['pos 0', 'pos 1', 'pos 2', 'pos 3'],
        hint: R`Each target is the next character.`,
        sol: R`Next characters b, c, a, b: $[1, 2, 0, 1]$.`,
        miss: [[[0, 1, 2, 0], R`Those are the inputs. Shift by one.`]] }]
    ]},
    { id: 'l2', lv: 1, title: 'Token IDs are names, not amounts', goal: 'Explain why token IDs go through an embedding lookup.', b: [
      ['p', R`A token ID is an index into the vocabulary, not a measure of anything. ID 2 is not twice ID 1. The model therefore never does arithmetic on IDs: it looks up a learned vector for each one in an <b>embedding table</b>. Looking up row $i$ is the same as multiplying a one-hot vector (all zeros except a 1 at position $i$) by the table.`],
      ['an', R`Locker numbers: locker 20 is not "twice" locker 10. You use the number only to find the right locker and take out what is inside.`],
      ['rule', 'Embedding lookup', R`$E$ has shape $(V, d)$. For ID $i$: $\mathbf x = E[i] = \mathbf e_i^\top E$, where $\mathbf e_i$ is one-hot.`],
      ['ex', 'Your note’s embedding', R`<code>self.token = nn.Embedding(3, 12)</code>.`, [
        R`A $3\times12$ table: one 12-number row per character.`,
        R`<code>self.token(ids)</code> with ids of shape $(1, 5)$ returns $(1, 5, 12)$.`,
        R`Training adjusts the rows, so characters that behave alike can end up with similar vectors ✓.`]],
      ['trap', R`Feeding IDs into a linear layer as numbers. The model would then believe c (2) is "more" than b (1), an ordering that means nothing.`],
      ['ck', { k: 'choice', q: R`Why does a language model look up token IDs in an embedding table instead of using the ID number directly?`, o: [
        [R`IDs are arbitrary labels; their numeric size carries no meaning.`, true, R`Each ID only selects a learned vector.`],
        [R`IDs are too large to store.`, false, R`They are small integers.`],
        [R`Embeddings make the model faster than arithmetic.`, false, R`Speed is not the reason.`]],
        hint: R`Is ID 2 twice ID 1 in any sense?`, sol: R`They are labels.` }]
    ]},
    { id: 'l3', lv: 2, title: 'Tokenisers: from text to IDs', goal: 'Apply one step of byte-pair encoding.', b: [
      ['p', R`Your note uses single characters as tokens. Real models use a <b>tokeniser</b> that splits text into common chunks. The standard method, <b>byte-pair encoding</b> (BPE), starts from characters (or bytes) and repeatedly merges the most frequent adjacent pair into a new token, until the vocabulary reaches a chosen size. Frequent words become one token; rare words split into pieces.`],
      ['an', R`Text-message shorthand that evolves: the most common letter pairs get their own symbol first, then common pairs of those symbols, until whole common words have shortcuts.`],
      ['rule', 'One BPE merge', R`Count every adjacent pair; replace every occurrence of the most frequent pair with a new symbol; add it to the vocabulary.`],
      ['ex', 'The classic example', R`Text <code>aaabdaaabac</code>.`, [
        R`Pair counts: <code>aa</code> 4, <code>ab</code> 2, <code>ba</code> 1, <code>bd</code> 1, <code>da</code> 1, <code>ac</code> 1.`,
        R`Merge <code>aa</code> into Z: <code>ZabdZabac</code>.`,
        R`11 symbols became 9 ✓. Next, <code>Za</code> or <code>ab</code> would merge.`]],
      ['trap', R`Assuming one token is one word. "unbelievable" may be several tokens, and a leading space is often part of a token, so " the" and "the" are different IDs.`],
      ['ck', { k: 'num', q: R`Apply one BPE merge to <code>abababc</code> (most frequent pair first). How many tokens remain?`, a: 4,
        hint: R`Count <code>ab</code>, <code>ba</code>, <code>bc</code>.`,
        sol: R`<code>ab</code> appears 3 times; merging gives <code>XXXc</code>: 4 tokens.`,
        miss: [[5, R`All three <code>ab</code> pairs are merged at once.`]] }]
    ]},
    { id: 'l4', lv: 2, title: 'Cross-entropy on logits', goal: 'Compute the next-token loss from logits and pass the right shapes to PyTorch.', b: [
      ['p', R`The model outputs logits of shape (batch, positions, vocabulary). <b>Cross-entropy</b> penalises a low probability for the correct next token: the loss at one position is $-\ln p_{\text{target}}$. PyTorch’s <code>F.cross_entropy</code> takes <b>raw logits</b> and applies log-softmax itself. It expects a 2-D (examples, classes) input, so your note reshapes to $(B\cdot T, V)$ and the targets to $(B\cdot T)$.`],
      ['an', R`A weather forecaster scored on the probability they gave to what actually happened: 90% on the right outcome costs little; 1% costs a lot.`],
      ['rule', 'Loss', R`$$L = -\frac{1}{BT}\sum_{b,t}\ln\operatorname{softmax}(\mathbf z_{b,t})_{y_{b,t}}.$$ <code>F.cross_entropy(scores.reshape(-1, 3), targets.reshape(-1))</code>.`],
      ['ex', 'A uniform model', R`Every position gives probability $1/3$ to each of a, b, c.`, [
        R`Loss per position: $-\ln(1/3) = \ln 3 \approx 1.0986$.`,
        R`The tiny GPT’s random start gave about $1.40$ in a run checked for this workbook, a little worse than uniform.`,
        R`Any loss well above $\ln V$ at the start suggests the logits are too large ✓.`]],
      ['trap', R`Applying softmax before <code>F.cross_entropy</code>. If the model outputs probabilities $[0.9, 0.05, 0.05]$ and they are passed as logits, PyTorch softmaxes them again to $[0.54, 0.23, 0.23]$ and the loss becomes $0.62$ instead of $0.105$: a different, badly behaved objective.`],
      ['ck', { k: 'num', q: R`The model gives the correct next token probability $0.5$. What is the loss at that position (3 decimal places)?`, a: 0.693,
        hint: R`$-\ln 0.5$.`,
        sol: R`$\ln 2 \approx 0.693$.`,
        miss: [[0.5, R`The loss is minus the log of the probability.`]] }]
    ]},
    { id: 'l5', lv: 2, title: 'Training every position at once', goal: 'Explain how the causal mask lets one forward pass train all positions.', b: [
      ['p', R`The training string contains the future characters. The <b>causal mask</b> is what stops each position from using them, so one forward pass over the whole window yields a valid prediction at every position simultaneously. This is called <b>teacher forcing</b>: the model always sees the true earlier tokens, not its own guesses. Generation is different: the next token does not exist yet, so it is produced one at a time.`],
      ['an', R`Marking every question of an exam at once is fair only if each student wrote each answer before seeing the later questions. The mask guarantees that.`],
      ['rule', 'Training versus generation', R`Training: $T$ predictions per window, in parallel, mask required. Generation: one new token per forward pass, sequentially.`],
      ['ex', 'A long window', R`A sequence of 1024 tokens.`, [
        R`One forward pass produces 1024 sets of logits.`,
        R`Each is compared with its shifted target.`,
        R`1024 training signals from one pass ✓; without the mask, all but the last would be cheating.`]],
      ['trap', R`Thinking a model must be trained token by token because it generates token by token. Parallel training is the main reason transformers train so efficiently.`],
      ['ck', { k: 'num', q: R`A batch of 8 windows of length 512. How many next-token predictions does one training step score?`, a: 4096,
        hint: R`$B \times T$.`,
        sol: R`$8 \times 512 = 4096$.`,
        miss: [[8, R`Every position counts, not just one per window.`]] }]
    ]},
    { id: 'l6', lv: 2, title: 'The training loop', goal: 'Order the steps of one PyTorch training update and read the note’s results.', b: [
      ['p', R`Each step: clear old gradients, compute the loss, backpropagate, update. Your note uses AdamW with learning rate 0.01 for 200 steps on one window. It should print scores of shape $(1, 5, 3)$ and that the loss decreased. In the run checked for this workbook (PyTorch 2.7, CPU) the loss fell from about 1.40 to below 0.001.`],
      ['an', R`A practice drill: wipe the whiteboard, attempt the problem, mark it, adjust your method, repeat.`],
      ['rule', 'One update', R`<pre class="code"><code>optimizer.zero_grad()   # clear accumulated gradients
loss = training_loss()  # forward + cross-entropy
loss.backward()         # gradients for every parameter
optimizer.step()        # AdamW update</code></pre>`],
      ['ex', 'What 0.001 means', R`Average loss $0.001$ over 5 positions.`, [
        R`$e^{-0.001} \approx 0.999$: the correct character gets about 99.9% probability on average.`,
        R`The model has memorised these 5 positions.`,
        R`That says nothing yet about new text ✓ (lesson 8).`]],
      ['trap', R`Calling <code>optimizer.step()</code> before <code>loss.backward()</code>. The update would use stale or zero gradients.`],
      ['ck', { k: 'choice', q: R`Which order is correct inside the loop?`, o: [
        [R`zero_grad, forward and loss, backward, step.`, true, R`Exactly the note’s order.`],
        [R`forward and loss, step, backward, zero_grad.`, false, R`The update would happen before the gradients exist.`],
        [R`backward, zero_grad, step.`, false, R`zero_grad would erase the new gradients before the step.`]],
        hint: R`Gradients must exist, and be fresh, before the step.`, sol: R`zero, forward, backward, step.` }]
    ]},
    { id: 'l7', lv: 3, title: 'Perplexity', goal: 'Convert between cross-entropy loss and perplexity.', b: [
      ['p', R`<b>Perplexity</b> is $e^{\text{loss}}$ when the loss is in nats (natural logs). It reads as "the model is as uncertain as if it were choosing uniformly among this many tokens". A uniform model over $V$ tokens has perplexity $V$; a perfect model has 1.`],
      ['an', R`An effective number of doors: perplexity 3 means the model is as unsure as someone guessing between three equally likely doors.`],
      ['rule', 'Conversions', R`$$\mathrm{PPL} = e^{L},\qquad \text{bits per token} = L/\ln 2.$$`],
      ['ex', 'Three readings', R`Losses $\ln 3$, $\ln 2$ and $0.001$.`, [
        R`$e^{\ln3} = 3$: uniform over a, b, c.`,
        R`$e^{\ln2} = 2$: like choosing between two tokens.`,
        R`$e^{0.001} \approx 1.001$: almost certain ✓.`]],
      ['trap', R`Comparing perplexities across different tokenisers. A model with bigger tokens predicts fewer, harder tokens; compare bits per character or per byte instead.`],
      ['ck', { k: 'num', q: R`A model’s validation loss is $1.3863$ nats per token. What is its perplexity (to the nearest whole number)?`, a: 4,
        hint: R`$e^{1.3863}$.`,
        sol: R`$1.3863 = \ln 4$, so perplexity $4$.`,
        miss: [[2, R`That would be bits: $1.3863/\ln 2 = 2$ bits per token. Perplexity is $e^L$.`]] }]
    ]},
    { id: 'l8', lv: 3, title: 'Fitting is not generalising', goal: 'Recognise invalid evidence of learning, including the copying trap.', b: [
      ['p', R`Your note’s model fits one five-character window, so a low loss shows it fit that string, not that it learned a rule. Real evaluation uses <b>held-out</b> text the model never trained on; the video’s larger model keeps back the last tenth of its text for validation. A different trap: setting the targets equal to the inputs. The loss still falls, because each position can see its own token through the residual path and attention to itself, so copying solves the task perfectly.`],
      ['an', R`An exam whose answer sheet is stapled to the question paper: high scores, nothing learned.`],
      ['rule', 'Valid evidence', R`Shifted targets, a causal mask, and a loss measured on data that played no part in training or in choosing settings.`],
      ['ex', 'Targets equal to inputs', R`Train a fresh model with <code>targets = ids</code>.`, [
        R`At position $t$ the correct answer is token $t$ itself.`,
        R`The embedding of token $t$ is already in row $t$ of the stream.`,
        R`The model learns to read its own row and output it: loss near 0, prediction skill zero ✓.`]],
      ['trap', R`Reporting training loss as model quality. Always report a held-out loss, and say how the split was made.`],
      ['ck', { k: 'choice', q: R`You train with <code>targets = ids</code> and the loss falls to almost 0. What does it show?`, o: [
        [R`Nothing about next-token prediction: the model can copy the current token, which it is allowed to see.`, true, R`The task is trivial with the input visible.`],
        [R`That the model predicts the next token perfectly.`, false, R`The targets are not next tokens.`],
        [R`That the causal mask is broken.`, false, R`The mask allows reading the current position, so copying works even with a correct mask.`]],
        hint: R`Can position $t$ see token $t$?`, sol: R`Yes, so copying is enough.` }]
    ]},
    { id: 'l9', lv: 3, title: 'Checking the mask in a trained model', goal: 'Verify that a trained model’s earlier predictions ignore later tokens.', b: [
      ['p', R`Chapter 2’s break-the-mask test works on the whole trained model too: change only the last input ID and check that the logits at the first four positions are unchanged. Your note does exactly this; it prints <code>earlier predictions unchanged: True</code>. The last position’s logits do change, because it reads its own token.`],
      ['an', R`A tamper seal on a sealed envelope: if the contents of earlier envelopes change when you alter the last one, something is wired wrong.`],
      ['rule', 'The check', R`<pre class="code"><code>with torch.no_grad():
    altered = ids.clone()
    altered[0, -1] = 0
    earlier_same = torch.allclose(model(ids)[:, :-1], model(altered)[:, :-1])</code></pre>`],
      ['ex', 'What could make it False?', R`List bugs that would break it.`, [
        R`A mask built with <code>triu</code> instead of <code>tril</code>, or inverted.`,
        R`Normalising across positions instead of features (a leak through the norm).`,
        R`Any layer that mixes positions outside attention, such as a mistaken reshape ✓.`]],
      ['trap', R`Running the check with dropout active. Use <code>model.eval()</code> and <code>torch.no_grad()</code> so the two forward passes are deterministic.`],
      ['ck', { k: 'choice', q: R`After changing only the last input ID, which logits should change in a correct causal model?`, o: [
        [R`Only the last position’s.`, true, R`The note confirms the first four are unchanged.`],
        [R`All five positions’.`, false, R`That would be a leak from the future.`],
        [R`None.`, false, R`The last position reads its own token.`]],
        hint: R`Who can read the last position?`, sol: R`Only itself.` }]
    ]},
    { id: 'l10', lv: 4, title: 'Compute budgets: 6ND and Chinchilla', goal: 'Estimate training compute and choose a model and data size for a budget.', b: [
      ['p', R`Training a transformer with $N$ parameters on $D$ tokens costs about $6ND$ floating-point operations (FLOPs): $2ND$ for the forward pass and about twice that for the backward pass. The <b>Chinchilla</b> study (Hoffmann et al., 2022) found that, for a fixed compute budget, loss is lowest when tokens and parameters grow together, roughly $D \approx 20N$. Many later models train on far more tokens than that, trading extra training compute for a smaller, cheaper model at inference.`],
      ['an', R`A fixed budget for a building project: you can hire more workers (parameters) or give them more days (tokens); the best result balances the two.`],
      ['rule', 'Rules of thumb', R`$$C \approx 6ND,\qquad D_{\text{compute-optimal}} \approx 20N.$$ Ignores the attention-score term, which is small unless the context is long.`],
      ['ex', 'A 1B model', R`Compute-optimal data and compute.`, [
        R`$D \approx 20 \times 10^9 = 2\times10^{10}$ tokens.`,
        R`$C \approx 6 \times 10^9 \times 2\times10^{10} = 1.2\times10^{20}$ FLOPs.`,
        R`On hardware sustaining $10^{15}$ FLOP/s, about $1.2\times10^5$ s, roughly 33 hours ✓.`]],
      ['trap', R`Treating $D \approx 20N$ as the best choice for deployment. It minimises loss for the training budget only; if the model will serve billions of requests, a smaller model trained longer is usually cheaper overall.`],
      ['ck', { k: 'num', q: R`Training a 7B-parameter model on $10^{12}$ tokens needs about how many FLOPs, in units of $10^{22}$?`, a: 4.2,
        hint: R`$6 \times 7\times10^9 \times 10^{12}$.`,
        sol: R`$4.2\times10^{22}$.`,
        miss: [[1.4, R`That is $2ND$, the forward pass only.`]] }]
    ]},
    { id: 'l11', lv: 4, title: 'Keeping large runs stable', goal: 'Apply the standard stability tools: warm-up, decay, clipping, decay exclusions and scaled initialisation.', b: [
      ['p', R`Large training runs fail in ways a toy never shows: sudden <b>loss spikes</b>, divergence, NaNs. Standard recipes combine several defences: a linear <b>warm-up</b> then cosine decay; AdamW with $\beta_2$ around 0.95 so the second moment adapts faster; <b>gradient clipping</b> to a global norm of 1.0; weight decay applied to weight matrices but not to biases, norms or (often) embeddings; bf16 mixed precision; and initialising each residual branch’s output projection with a smaller scale, such as standard deviation $0.02/\sqrt{2L}$ in GPT-2-style code, so the stream does not grow with depth.`],
      ['an', R`Seat belts, airbags and speed limiters: none makes the car go, but together they make a crash at speed survivable.`],
      ['rule', 'Gradient clipping by global norm', R`$$\text{if } \|\mathbf g\| \gt c:\quad \mathbf g \leftarrow \mathbf g\cdot\frac{c}{\|\mathbf g\|}.$$ <code>torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)</code>, called after <code>backward()</code> and before <code>step()</code>.`],
      ['ex', 'A spike', R`The global gradient norm jumps to 4 with $c = 1$.`, [
        R`Scale factor $1/4 = 0.25$.`,
        R`Direction kept, length capped at 1.`,
        R`One bad batch can no longer throw the weights far away ✓.`]],
      ['trap', R`Clipping each parameter tensor separately when the recipe says global norm. That changes the update’s direction, not just its length.`],
      ['ck', { k: 'num', q: R`Global gradient norm 5, clip threshold 1. By what factor are all gradients multiplied?`, a: 0.2,
        hint: R`$c/\|\mathbf g\|$.`,
        sol: R`$1/5 = 0.2$.`,
        miss: [[5, R`Clipping shrinks; it never enlarges.`]] }]
    ]}
  ],
  practice: [
    [1, R`Make the input and target strings for "hello" with a window of 4.`, R`Shift by one.`, R`Input "hell", target "ello".`],
    [1, R`The model gives the correct token probability $0.25$. What is the loss, and what perplexity does a model with that loss at every position have?`, R`$-\ln 0.25$.`, R`Loss $\ln 4 \approx 1.386$; perplexity $4$.`],
    [2, R`Apply one BPE merge to <code>abababc</code>, then a second.`, R`Recount pairs after the first merge.`, R`First: <code>ab</code> → X gives <code>XXXc</code>. Second: <code>XX</code> appears twice (overlapping), so it is the most frequent pair; merging left to right gives <code>YXc</code>.`],
    [2, R`A model outputs probabilities $[0.9, 0.05, 0.05]$ and they are passed to <code>F.cross_entropy</code> as if they were logits, with target 0. What loss does PyTorch report, and what is the intended loss?`, R`Softmax the probabilities again.`, R`$\mathrm{softmax}([0.9, 0.05, 0.05]) = [0.539, 0.230, 0.230]$, loss $-\ln0.539 = 0.618$. Intended $-\ln0.9 = 0.105$. Worse, the double softmax squashes gradients, so the model can barely become confident.`],
    [2, R`Show two equivalent ways to give PyTorch the $(B, T, V)$ logits and $(B, T)$ targets for cross-entropy.`, R`Flatten, or move the class axis to dimension 1.`, R`<code>F.cross_entropy(scores.reshape(-1, V), targets.reshape(-1))</code>, or <code>F.cross_entropy(scores.transpose(1, 2), targets)</code>, since the function accepts $(N, C, d_1)$ inputs with $(N, d_1)$ targets.`],
    [3, R`Design a train/validation split for a 1 MB text file and say what pattern of training and validation loss indicates overfitting.`, R`Hold out a contiguous block.`, R`Keep the last 10% (a contiguous block, so nearby duplicate text does not leak) for validation. Evaluate every few hundred steps on many random windows from it. Overfitting: training loss keeps falling while validation loss flattens and then rises.`],
    [3, R`Explain precisely which paths let a model copy its current input when <code>targets = ids</code>, even with a correct causal mask.`, R`Attention allows the diagonal; what else connects input $t$ to output $t$?`, R`The residual stream carries token $t$’s embedding straight to the output head at position $t$, and attention may also put weight on position $t$ itself. Either path lets the model output its own input.`],
    [3, R`A model has validation loss $0.9$ nats per character. Give its perplexity and bits per character.`, R`$e^L$ and $L/\ln 2$.`, R`Perplexity $e^{0.9} \approx 2.46$; bits per character $0.9/0.693 \approx 1.30$.`],
    [4, R`You have $10^{21}$ FLOPs. Using $C = 6ND$ and $D = 20N$, find the compute-optimal $N$ and $D$.`, R`Substitute to get $120N^2 = C$.`, R`$N = \sqrt{10^{21}/120} \approx 2.9\times10^9$ parameters and $D = 20N \approx 5.8\times10^{10}$ tokens.`],
    [4, R`A large run shows a sudden loss spike at step 40,000 that recovers slowly. List likely causes and the order in which you would check them.`, R`Data, optimizer state, numerics, learning rate.`, R`First the data: a corrupted or repetitive batch near that step (log batch IDs). Then numerics: inf or NaN in activations or gradients, overflow in fp16 (bf16 helps). Then the optimizer: a gradient-norm spike that clipping did not cap, or $\beta_2$ too close to 1 so $v$ was stale when gradients grew. Then the learning rate: too high for this stage. Common responses: skip the bad batches, restart from a checkpoint a little earlier with a lower peak rate, add or tighten clipping, check normalisation and initialisation scales.`]
  ]
});
}
