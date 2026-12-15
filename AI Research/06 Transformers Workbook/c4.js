{
COURSE.push({
  id: 'c4', num: '4', title: 'The transformer block', blurb: 'How attention, a feed-forward network, normalisation and residual connections combine into one block, how tokens enter and scores leave, how to count every parameter of your tiny GPT and of GPT-2, what modern blocks change, and the residual-stream view of the whole model.',
  lessons: [
    { id: 'l1', lv: 1, title: 'Two sublayers: communicate, then compute', goal: 'Name the two sublayers of a transformer block and what each one does.', b: [
      ['p', R`A transformer <b>block</b> has two parts. <b>Attention</b> moves information <b>between</b> positions. A <b>feed-forward network</b> (FFN, also called the MLP) then transforms each position <b>on its own</b>, with the same weights at every position. A model stacks many identical blocks.`],
      ['an', R`A team meeting followed by quiet desk work. In the meeting, everyone shares notes; at their desks, each person thinks through what they heard, alone.`],
      ['rule', 'One block', R`Attention: mixes rows. FFN: maps each row separately. Both add their result to the existing row (residual connections), with a normalisation before each.`],
      ['ex', 'Your note 06.03', R`Find the two sublayers in <code>forward</code>.`, [
        R`<code>mixed = scores.softmax(dim=-1) @ v</code>, then <code>x = x + self.attention_out(mixed)</code>: communication.`,
        R`<code>x = x + self.mlp(self.norm2(x))</code>: per-position computation.`,
        R`One block, one head ✓.`]],
      ['trap', R`Thinking the FFN looks at neighbouring tokens. It sees one row at a time; all mixing across positions happens in attention.`],
      ['ck', { k: 'choice', q: R`Which part of a block can move information from position 2 to position 5?`, o: [
        [R`Attention.`, true, R`It is the only cross-position operation.`],
        [R`The feed-forward network.`, false, R`It processes each position separately.`],
        [R`LayerNorm.`, false, R`It normalises each position’s own vector.`]],
        hint: R`Which operation mixes rows?`, sol: R`Attention.` }]
    ]},
    { id: 'l2', lv: 2, title: 'Residual connections', goal: 'Write a residual update and explain why it helps gradients flow.', b: [
      ['p', R`Each sublayer’s output is <b>added</b> to its input instead of replacing it: $\mathbf x \leftarrow \mathbf x + f(\mathbf x)$. The sublayer only has to learn a <b>change</b>. On the way back, the gradient gets a direct path through the addition, with slope 1, so it reaches early layers even if a sublayer’s own gradient is tiny.`],
      ['an', R`Editing a shared document with tracked changes: each editor adds suggestions on top of the text rather than retyping it, and the original is never lost.`],
      ['rule', 'Residual', R`$$\mathbf y = \mathbf x + f(\mathbf x),\qquad \frac{\partial\mathbf y}{\partial\mathbf x} = I + \frac{\partial f}{\partial\mathbf x}.$$ The identity term $I$ is the gradient highway.`],
      ['ex', 'One scalar', R`$y = x + f(x)$ with $f'(x) = 0.01$ at this point.`, [
        R`Without the residual: slope $0.01$.`,
        R`With it: slope $1.01$.`,
        R`Through 20 such layers: $0.01^{20} = 10^{-40}$ versus about $1.22$ ✓.`]],
      ['trap', R`Thinking residuals make depth free. The added outputs make the stream’s scale grow with depth, which is one reason for normalisation and for scaling down the initial weights of each sublayer’s output projection.`],
      ['ck', { k: 'num', q: R`$y = x + f(x)$ with $f'(x) = -0.4$. What is $dy/dx$?`, a: 0.6,
        hint: R`$1 + f'(x)$.`,
        sol: R`$1 - 0.4 = 0.6$.`,
        miss: [[-0.4, R`You forgot the identity path’s slope of 1.`], [1.4, R`$f'$ is negative here.`]] }]
    ]},
    { id: 'l3', lv: 2, title: 'The feed-forward network', goal: 'Count and compute the feed-forward sublayer of a block.', b: [
      ['p', R`The FFN widens each row to $4d$, applies a nonlinearity, then narrows it back to $d$. It holds most of a block’s parameters, and much of what a model "knows" is thought to be stored in these weights.`],
      ['an', R`A workbench that unfolds to four times its size while you work on a part, then folds back so it fits in the line.`],
      ['rule', 'FFN', R`$$\mathrm{FFN}(\mathbf x) = \mathrm{act}(\mathbf xW_1 + \mathbf b_1)W_2 + \mathbf b_2,$$ $W_1$: $d\times4d$, $W_2$: $4d\times d$. Parameters: $8d^2 + 5d$ with biases.`],
      ['ex', 'Your note’s tiny GPT, width 12', R`<code>nn.Linear(12, 48), nn.ReLU(), nn.Linear(48, 12)</code>.`, [
        R`First layer: $12 \times 48 + 48 = 624$.`,
        R`Second layer: $48 \times 12 + 12 = 588$.`,
        R`Total $1212 = 8(144) + 5(12)$ ✓.`]],
      ['trap', R`Counting the ReLU or the 4× expansion as parameters. Only the two weight matrices and two bias vectors are learned.`],
      ['ck', { k: 'num', q: R`How many parameters (with biases) in the FFN of a block with $d = 768$?`, a: 4722432,
        hint: R`$8d^2 + 5d$.`,
        sol: R`$8 \times 589{,}824 + 3840 = 4{,}722{,}432$.`,
        miss: [[4718592, R`Add the biases: $4d + d = 5d = 3840$.`]] }]
    ]},
    { id: 'l4', lv: 2, title: 'LayerNorm inside the block', goal: 'Place the normalisations of a pre-norm block, including the final one.', b: [
      ['p', R`Your note’s model is <b>pre-norm</b>: each sublayer receives a LayerNorm of the stream, and the stream itself is never normalised until one <b>final norm</b> just before the output layer. LayerNorm normalises each row’s features and learns a scale and a shift.`],
      ['an', R`Each specialist gets a cleaned-up copy of the file to work from, but the master file keeps every annotation; it is tidied only once, before it is sent out.`],
      ['rule', 'Pre-norm block', R`$$\mathbf x \leftarrow \mathbf x + \mathrm{Attn}(\mathrm{LN}_1(\mathbf x)),\qquad \mathbf x \leftarrow \mathbf x + \mathrm{FFN}(\mathrm{LN}_2(\mathbf x)),$$ and after the last block: $\text{logits} = \mathrm{LN}_f(\mathbf x)\,W_{\text{head}}$.`],
      ['ex', 'Count the norms in the tiny GPT', R`<code>norm1</code>, <code>norm2</code>, <code>final_norm</code>.`, [
        R`Each <code>nn.LayerNorm(12)</code> has a scale and a shift: 24 parameters.`,
        R`Three of them: 72 parameters.`,
        R`A 12-block model would have $2 \times 12 + 1 = 25$ norms ✓.`]],
      ['trap', R`Normalising the stream after each addition in a model trained as pre-norm, or the reverse. The two placements train differently; weights from one do not work in the other.`],
      ['ck', { k: 'choice', q: R`In a pre-norm block, what does LayerNorm act on?`, o: [
        [R`The copy of the stream that goes into each sublayer.`, true, R`The stream itself is left as is.`],
        [R`The sum after each residual addition.`, false, R`That is post-norm.`],
        [R`Only the token embeddings.`, false, R`It is applied before every sublayer.`]],
        hint: R`Pre means before the sublayer.`, sol: R`Each sublayer’s input.` }]
    ]},
    { id: 'l5', lv: 2, title: 'Embeddings in, logits out', goal: 'Trace the shapes from token IDs to next-token scores.', b: [
      ['p', R`A token <b>embedding</b> is a lookup table: row $i$ is the learned vector for token ID $i$. Position embeddings are added. After the blocks and the final norm, an output layer (the <b>head</b>, or unembedding) maps each row to one score per vocabulary entry. These raw scores are <b>logits</b>.`],
      ['an', R`A cloakroom: each ticket number (token ID) fetches its own coat (vector). At the end, a sorting desk turns each processed coat into a vote over every possible next ticket.`],
      ['rule', 'Shapes in the note', R`<table class="t"><thead><tr><th>Point</th><th>Shape</th></tr></thead><tbody><tr><td>token IDs</td><td>(1, 5)</td></tr><tr><td>embeddings + positions</td><td>(1, 5, 12)</td></tr><tr><td>after the block</td><td>(1, 5, 12)</td></tr><tr><td>logits</td><td>(1, 5, 3)</td></tr></tbody></table>`],
      ['ex', 'One position', R`Position 2 holds token c (ID 2).`, [
        R`Row 2 of the token table plus row 2 of the position table: 12 numbers.`,
        R`The block updates them using positions 0 to 2.`,
        R`The head turns them into 3 logits: scores for a, b and c as the next token ✓.`]],
      ['trap', R`Treating token IDs as quantities. ID 2 is not "twice" ID 1; it is just a row number. That is why IDs go through a lookup, never straight into arithmetic.`],
      ['ck', { k: 'vec', q: R`The tiny GPT receives a batch of 4 sequences of length 5. What is the shape of the logits?`, a: [4, 5, 3], l: ['batch', 'positions', 'vocabulary'],
        hint: R`batch × positions × vocabulary.`,
        sol: R`$(4, 5, 3)$.`,
        miss: [[[4, 5, 12], R`That is the hidden width. The head maps 12 features to 3 vocabulary scores.`]] }]
    ]},
    { id: 'l6', lv: 2, title: 'Counting the tiny GPT', goal: 'Count every parameter in your note’s TinyDecoder.', b: [
      ['p', R`Counting parameters by hand is a skill worth having: it checks your understanding of every layer and catches configuration mistakes. Your note’s model, run with PyTorch, reports 2007 parameters.`],
      ['an', R`Auditing a budget line by line until the total matches the bank statement.`],
      ['rule', 'The breakdown (vocabulary 3, context 5, width 12)', R`<table class="t"><thead><tr><th>Layer</th><th>Parameters</th></tr></thead><tbody><tr><td>token embedding 3 × 12</td><td>36</td></tr><tr><td>position embedding 5 × 12</td><td>60</td></tr><tr><td>norm1, norm2, final_norm</td><td>24 each</td></tr><tr><td>qkv 12 × 36, no bias</td><td>432</td></tr><tr><td>attention_out 12 × 12 + 12</td><td>156</td></tr><tr><td>mlp</td><td>1212</td></tr><tr><td>head 12 × 3 + 3</td><td>39</td></tr></tbody></table>`],
      ['ex', 'Add them up', R`Group the terms.`, [
        R`Embeddings: $36 + 60 = 96$.`,
        R`Attention: $432 + 156 = 588$. Norms: $72$. MLP: $1212$. Head: $39$.`,
        R`Total: $96 + 588 + 72 + 1212 + 39 = 2007$ ✓.`]],
      ['trap', R`Forgetting the position embedding or the head’s bias. Small terms, but a count that is off by 60 or 3 means a misunderstanding somewhere.`],
      ['ck', { k: 'num', q: R`How many parameters does the tiny GPT’s attention use in total (qkv plus attention_out)?`, a: 588,
        hint: R`$432 + 156$.`,
        sol: R`$588$, which is $4d^2 + d = 4(144) + 12$ since only the output projection has a bias.`,
        miss: [[576, R`attention_out has a bias of 12.`], [432, R`Add the output projection.`]] }]
    ]},
    { id: 'l7', lv: 3, title: 'Per-block parameters: about 12d²', goal: 'Estimate a block’s parameters from its width alone.', b: [
      ['p', R`For a standard block, attention has $4d^2$ weights and the FFN $8d^2$, so a block has about $12d^2$. Biases and norms add only a few times $d$. With $L$ blocks, the non-embedding parameters are about $12Ld^2$, a formula good enough to sanity-check any GPT-style model.`],
      ['an', R`Estimating a house’s floor area from its width when every floor has the same plan: measure one, multiply by the number of floors.`],
      ['rule', 'Rule of thumb', R`$$N_{\text{block}} \approx 12d^2,\qquad N \approx 12Ld^2 + Vd,$$ with $V$ the vocabulary size (embeddings, shared with the head when tied).`],
      ['ex', 'GPT-2 small block', R`$d = 768$.`, [
        R`$12 \times 768^2 = 7{,}077{,}888$ weights.`,
        R`Biases ($9d$) and two LayerNorms ($4d$): $13 \times 768 = 9984$.`,
        R`Exact block size $7{,}087{,}872$ ✓.`]],
      ['trap', R`Applying $12d^2$ to blocks with a gated FFN (SwiGLU) or grouped-query attention without adjusting. Check the actual matrix shapes.`],
      ['ck', { k: 'num', q: R`Estimate the weights in one block with $d = 1024$ using $12d^2$ (in millions, 2 decimal places).`, a: 12.58,
        hint: R`$12 \times 1{,}048{,}576$.`,
        sol: R`$12{,}582{,}912 \approx 12.58$ million.`,
        miss: [[4.19, R`That is the attention part only ($4d^2$).`]] }]
    ]},
    { id: 'l8', lv: 3, title: 'GPT-2 small adds up to 124M', goal: 'Reproduce a real model’s parameter count from its configuration.', b: [
      ['p', R`GPT-2 small: vocabulary 50,257, context 1024, width 768, 12 blocks, with the output head <b>tied</b> to the token embedding (they share one matrix). Adding everything gives the famous 124M.`],
      ['an', R`Checking a published spec sheet with your own tape measure.`],
      ['rule', 'The tally', R`Token embedding $50{,}257 \times 768 = 38{,}597{,}376$. Positions $1024 \times 768 = 786{,}432$. Blocks $12 \times 7{,}087{,}872 = 85{,}054{,}464$. Final norm $1536$. Head: shared, 0 extra.`],
      ['ex', 'Total', R`Add the four terms.`, [
        R`$38{,}597{,}376 + 786{,}432 = 39{,}383{,}808$.`,
        R`$+ 85{,}054{,}464 = 124{,}438{,}272$.`,
        R`$+ 1536 = 124{,}439{,}808$ ✓. Almost a third of the model is the embedding table.`]],
      ['trap', R`Counting the head separately when it is tied. Untied, the model would be about 163M parameters.`],
      ['ck', { k: 'num', q: R`How many millions of parameters are in GPT-2 small’s token embedding (1 decimal place)?`, a: 38.6,
        hint: R`$50{,}257 \times 768$.`,
        sol: R`$38{,}597{,}376 \approx 38.6$ million.`,
        miss: [[0.8, R`That is the position embedding ($1024 \times 768$).`]] }]
    ]},
    { id: 'l9', lv: 3, title: 'Modern blocks: RMSNorm, SwiGLU, RoPE', goal: 'List what Llama-style blocks change and count a gated FFN.', b: [
      ['p', R`Llama-style models keep the same skeleton but swap parts: RMSNorm instead of LayerNorm (no mean subtraction, no shift), a gated <b>SwiGLU</b> FFN with three matrices, RoPE instead of position embeddings, no biases in linear layers, and often grouped-query attention. The FFN hidden width is about $\tfrac83d$ (rounded) so the three matrices cost about the same as the classic two at $4d$.`],
      ['an', R`The same house plan with modern fittings: the rooms and corridors are where they were, the plumbing and wiring are new.`],
      ['rule', 'SwiGLU FFN', R`$$\mathrm{FFN}(\mathbf x) = \bigl(\mathrm{SiLU}(\mathbf xW_1)\odot\mathbf xW_3\bigr)W_2,$$ $W_1, W_3$: $d\times d_{ff}$; $W_2$: $d_{ff}\times d$. Parameters $3\,d\,d_{ff}$.`],
      ['ex', 'Llama 2 7B', R`$d = 4096$, $d_{ff} = 11008$, 32 blocks, vocabulary 32,000, untied head.`, [
        R`FFN: $3 \times 4096 \times 11008 = 135{,}266{,}304$. Attention: $4 \times 4096^2 = 67{,}108{,}864$.`,
        R`Per block with two RMSNorms: $202{,}383{,}360$; times 32: $6{,}476{,}267{,}520$.`,
        R`Embedding and head: $2 \times 32{,}000 \times 4096 = 262{,}144{,}000$; plus a final norm: $6{,}738{,}415{,}616$, the "6.7B" in its model card ✓.`]],
      ['trap', R`Thinking "7B" is exact. Model names round; always count from the configuration.`],
      ['ck', { k: 'num', q: R`How many millions of parameters in one Llama 2 7B SwiGLU FFN (1 decimal place)?`, a: 135.3,
        hint: R`$3 \times 4096 \times 11008$.`,
        sol: R`$135{,}266{,}304 \approx 135.3$ million.`,
        miss: [[90.2, R`SwiGLU has three matrices, not two.`]] }]
    ]},
    { id: 'l10', lv: 4, title: 'The residual stream view', goal: 'Describe the model as sublayers reading from and writing to a shared stream.', b: [
      ['p', R`Because every sublayer adds its output to $\mathbf x$, the vector at a position after the last block is the embedding <b>plus a sum of every sublayer’s output</b>. Researchers call $\mathbf x$ the <b>residual stream</b>: each sublayer reads it (through a norm) and writes an update into it. This view underlies interpretability tools such as the "logit lens", which applies the final norm and head to the stream at an intermediate layer to see what the model would predict at that point.`],
      ['an', R`A shared whiteboard in a relay of specialists: each reads the board, adds a note, and passes it on. The final answer is read off the board once everyone is done.`],
      ['rule', 'Unrolled', R`$$\mathbf x_L = \mathbf x_0 + \sum_{\ell=1}^{L}\bigl(\mathrm{Attn}_\ell(\cdot) + \mathrm{FFN}_\ell(\cdot)\bigr),\qquad \text{logits} = \mathrm{Norm}(\mathbf x_L)\,W_{\text{head}}.$$`],
      ['ex', 'What a single block writes', R`In a 1-block model like your note’s.`, [
        R`$\mathbf x_1 = \mathbf x_0 + \text{attention update} + \text{FFN update}$.`,
        R`Deleting the attention update leaves a model that predicts from each token and position alone.`,
        R`Comparing the two predictions shows what attention contributed ✓, an intervention rather than a reading of attention weights.`]],
      ['trap', R`Treating the decomposition as fully linear. The final norm divides by a quantity that depends on the whole sum, and each sublayer reads the updates of all earlier ones, so contributions are not independent.`],
      ['ck', { k: 'choice', q: R`What does the logit lens do?`, o: [
        [R`Applies the final norm and output head to the residual stream at an intermediate layer to read off a provisional prediction.`, true, R`It treats the stream as already "in output space".`],
        [R`Visualises the attention weights.`, false, R`It looks at the stream, not at attention maps.`],
        [R`Removes the residual connections.`, false, R`It only reads the stream.`]],
        hint: R`Lens on what?`, sol: R`The residual stream, read through the head.` }]
    ]}
  ],
  practice: [
    [1, R`Count the parameters (with biases) of one GPT-2 small FFN.`, R`$8d^2 + 5d$ with $d = 768$.`, R`$4{,}722{,}432$.`],
    [1, R`With residual connections, for what value of $f'(x)$ would the gradient through $y = x + f(x)$ vanish?`, R`$1 + f'(x) = 0$.`, R`Only if $f'(x) = -1$ exactly; without the residual it vanishes whenever $f'(x) = 0$.`],
    [2, R`Recount the tiny GPT if the width were 16 instead of 12 (vocabulary 3, context 5, same layers).`, R`Redo each line of the table with $d = 16$.`, R`Embeddings $48 + 80$; norms $3 \times 32 = 96$; qkv $16 \times 48 = 768$; attention_out $256 + 16 = 272$; mlp $16\cdot64 + 64 + 64\cdot16 + 16 = 2128$; head $48 + 3 = 51$. Total $3443$.`],
    [2, R`GPT-2 small ties its head to the token embedding. How many parameters would an untied version have?`, R`Add a $768 \times 50{,}257$ matrix (no bias).`, R`$124{,}439{,}808 + 38{,}597{,}376 = 163{,}037{,}184$.`],
    [2, R`Verify Llama 2 7B’s count of $6{,}738{,}415{,}616$ from its configuration.`, R`Blocks, embedding, head, final norm.`, R`Per block: $4\cdot4096^2 + 3\cdot4096\cdot11008 + 2\cdot4096 = 202{,}383{,}360$. Times 32: $6{,}476{,}267{,}520$. Plus $2 \times 32{,}000 \times 4096 = 262{,}144{,}000$ and $4096$: $6{,}738{,}415{,}616$.`],
    [3, R`Prove that the FFN is position-wise: permuting the positions of its input permutes its output in the same way.`, R`The FFN is applied to each row with the same weights.`, R`Row $t$ of the output is $\mathrm{FFN}(\mathbf x_t)$, depending only on row $t$. Moving rows moves results with them. So attention is the only operation in the block that mixes positions.`],
    [3, R`Show that in a pre-norm model the final stream is the initial embedding plus the sum of all sublayer outputs.`, R`Unroll $\mathbf x_{\ell} = \mathbf x_{\ell - 1} + \Delta_\ell$.`, R`Each update adds $\Delta_\ell$ to the stream and nothing ever rescales the stream itself, so by induction $\mathbf x_L = \mathbf x_0 + \sum_\ell\Delta_\ell$. In post-norm models this fails, because the norm after each addition rescales the whole stream.`],
    [3, R`Per token, about how many multiply-adds does a block spend in its weight matrices, and what share goes to the FFN?`, R`One multiply-add per weight per token.`, R`About $4d^2$ for attention projections and $8d^2$ for the FFN: $12d^2$, with the FFN taking two thirds. (The attention-score products add about $2Td$ more per token per layer, which matters only for long contexts.)`],
    [4, R`Check $N \approx 12Ld^2 + Vd$ against GPT-3 (175B): $L = 96$, $d = 12{,}288$, $V = 50{,}257$.`, R`Compute $12Ld^2$ first.`, R`$12 \times 96 \times 12{,}288^2 = 173{,}946{,}175{,}488$. $Vd = 617{,}558{,}016$. Sum about $174.6$ billion, matching "175B" once positions and small terms are added.`],
    [4, R`Explain why the logit lens works reasonably on many models but cannot give an exact decomposition of the final logits into per-layer contributions.`, R`What is nonlinear between the stream and the logits?`, R`The head is linear, so if the final norm were a fixed scaling, the logits would split into a sum of each sublayer’s contribution times the head. But the norm divides by the RMS (or standard deviation) of the whole final stream, and later sublayers read earlier updates, so contributions interact. The lens gives a useful approximate picture, which researchers improve by training small per-layer translators ("tuned lens") or by using interventions.`]
  ]
});
}
