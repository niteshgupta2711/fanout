{
COURSE.push({
  id: 'c6', num: '6', title: 'Generation, the KV cache and scale', blurb: 'How a trained GPT writes: the autoregressive loop, greedy decoding and why your tiny model got stuck on c, temperature, top-k and top-p, the KV cache and its memory, why decoding is limited by memory bandwidth, beam search, speculative decoding and long contexts.',
  lessons: [
    { id: 'l1', lv: 1, title: 'The autoregressive loop', goal: 'Describe how a language model generates text one token at a time.', b: [
      ['p', R`To generate, the model runs on the tokens so far, takes the scores at the <b>last</b> position (that position’s prediction is the next token), picks a token, appends it, and repeats. Each new token becomes input for the next step. This is <b>autoregressive</b> generation.`],
      ['an', R`Writing a story one word at a time, rereading everything so far before choosing each next word.`],
      ['rule', 'Your note’s loop', R`<pre class="code"><code>generated = torch.tensor([[0]])            # start with "a"
with torch.no_grad():
    for _ in range(8):
        scores = model(generated[:, -context:])
        next_id = scores[:, -1, :].argmax(dim=-1, keepdim=True)
        generated = torch.cat([generated, next_id], dim=1)</code></pre>`],
      ['ex', 'Why the last position?', R`<code>scores</code> has shape (1, length, 3).`, [
        R`Row $t$ holds the prediction for the token after position $t$.`,
        R`Earlier rows predict tokens we already have.`,
        R`Only <code>scores[:, -1, :]</code> predicts something new ✓.`]],
      ['trap', R`Using <code>scores[:, 0, :]</code> or averaging over positions. Only the last row is a prediction of the next token.`],
      ['ck', { k: 'choice', q: R`In the loop, what does <code>generated[:, -context:]</code> do?`, o: [
        [R`Keeps only the last 5 tokens, because the model has learned positions for 5 places only.`, true, R`The window is cropped to the context length.`],
        [R`Removes the first token every step.`, false, R`It removes tokens only once the sequence is longer than 5.`],
        [R`Reverses the sequence.`, false, R`Slicing with -context: keeps the tail in order.`]],
        hint: R`context = 5.`, sol: R`It crops to the context window.` }]
    ]},
    { id: 'l2', lv: 1, title: 'Greedy decoding', goal: 'Apply greedy decoding and name its weakness.', b: [
      ['p', R`<b>Greedy decoding</b> always picks the highest-scoring token (<code>argmax</code>). It is deterministic and simple. It can also lock into repetitive loops, because nothing ever pushes it off its single most likely path.`],
      ['an', R`A hiker who always takes the steepest downhill path: quick, predictable, and liable to end up in the nearest ditch rather than the valley.`],
      ['rule', 'Greedy choice', R`$$\text{next} = \arg\max_i\ z_i.$$ No randomness: the same prompt always gives the same text.`],
      ['ex', 'Your note’s output', R`Start from "a", 8 greedy steps.`, [
        R`The checked run produced <code>abcabcccc</code>.`,
        R`The first five steps reproduce the training string.`,
        R`Then it repeats c ✓, despite a near-zero training loss.`]],
      ['trap', R`Expecting greedy output to be the single most likely <b>sequence</b>. It picks the best token at each step; a slightly worse token now can lead to a much more likely sequence overall (lesson 9).`],
      ['ck', { k: 'choice', q: R`Run greedy decoding twice from the same prompt with the same model. What happens?`, o: [
        [R`The same text both times.`, true, R`argmax has no randomness.`],
        [R`Different text each time.`, false, R`That needs sampling.`],
        [R`The second run is longer.`, false, R`Length is set by the loop.`]],
        hint: R`Is there any randomness in argmax?`, sol: R`Identical output.` }]
    ]},
    { id: 'l3', lv: 2, title: 'Why the tiny model got stuck on c', goal: 'Trace the note’s generation and find where it leaves the training distribution.', b: [
      ['p', R`The tiny model saw exactly one window during training: "abcab", with "a" at position 0. While the generated text is at most 5 tokens long, every window it sees starts with "a" at position 0, just like training. From the sixth token on, the loop crops to the last 5 tokens and the position numbers restart at 0, so the window "bcabc" puts "b" at position 0, a situation it never saw. The model only had to fit five positions, not learn a rule that works on new windows.`],
      ['an', R`A student who memorised one page of answers in order. Ask the questions starting from the second one and they recite the wrong answers.`],
      ['rule', 'Trace', R`<table class="t"><thead><tr><th>window</th><th>seen in training?</th><th>output</th></tr></thead><tbody><tr><td>a, ab, abc, abca, abcab</td><td>yes (prefixes)</td><td>b, c, a, b, c</td></tr><tr><td>bcabc</td><td>no</td><td>c (should be a)</td></tr><tr><td>cabcc, abccc, bcccc</td><td>no</td><td>c, c, c</td></tr></tbody></table>`],
      ['ex', 'Reading the output', R`<code>abcabcccc</code> is 9 characters: the start "a" plus 8 generated.`, [
        R`Generated 1–5: b, c, a, b, c: correct.`,
        R`Generated 6: c, from the unseen window "bcabc".`,
        R`Its own mistakes then feed back as input, making later windows even stranger ✓.`]],
      ['trap', R`Blaming greedy decoding alone. Sampling would give different strings, but the real cause is a model trained on a single window: it has no reason to behave sensibly anywhere else.`],
      ['ck', { k: 'choice', q: R`Why does the sixth generated character go wrong?`, o: [
        [R`The cropped window "bcabc" restarts positions at 0 with "b" first, which the model never saw in training.`, true, R`It is outside the training distribution.`],
        [R`The causal mask stops working after 5 tokens.`, false, R`The mask works at any length up to the context.`],
        [R`The vocabulary runs out.`, false, R`a, b and c are always available.`]],
        hint: R`What was always at position 0 during training?`, sol: R`"a" was; now it is "b".` }]
    ]},
    { id: 'l4', lv: 2, title: 'Temperature', goal: 'Sharpen or flatten next-token probabilities with temperature.', b: [
      ['p', R`Instead of argmax, we can <b>sample</b> from the softmax probabilities. Dividing the logits by a <b>temperature</b> $T$ first controls how adventurous the sampling is: $T \lt 1$ sharpens the distribution toward the top token, $T \gt 1$ flattens it, and $T \to 0$ becomes greedy.`],
      ['an', R`A thermostat for creativity: cold means safe and predictable, hot means surprising and sometimes nonsensical.`],
      ['rule', 'Temperature', R`$$p_i = \frac{e^{z_i/T}}{\sum_j e^{z_j/T}}.$$`],
      ['viz', 'softmax', 'Logits [2, 1, 0]. Slide the temperature to 0.5, 1 and 2 and read the probabilities.', { z: [2, 1, 0], names: ['a', 'b', 'c'], T: 1 }],
      ['ex', 'Logits [2, 1, 0]', R`Three temperatures.`, [
        R`$T = 1$: $[0.665, 0.245, 0.090]$.`,
        R`$T = 0.5$ (logits $[4, 2, 0]$): $[0.867, 0.117, 0.016]$.`,
        R`$T = 2$ (logits $[1, 0.5, 0]$): $[0.507, 0.307, 0.186]$ ✓.`]],
      ['trap', R`Setting $T = 0$ in code. Division by zero; implementations treat "temperature 0" as greedy argmax.`],
      ['ck', { k: 'num', q: R`Logits $[2, 1, 0]$ at temperature $0.5$. What is the probability of the top token (3 decimal places)?`, a: 0.867,
        hint: R`Softmax of $[4, 2, 0]$.`,
        sol: R`$e^4/(e^4 + e^2 + 1) = 54.6/63.0 \approx 0.867$.`,
        miss: [[0.665, R`That is temperature 1.`], [0.507, R`That is temperature 2.`]] }]
    ]},
    { id: 'l5', lv: 2, title: 'Top-k and top-p sampling', goal: 'Truncate a distribution with top-k or top-p and renormalise.', b: [
      ['p', R`Pure sampling occasionally picks a very unlikely token, and one bad token can derail the rest of the text. <b>Top-k</b> keeps only the $k$ most likely tokens. <b>Top-p</b> (nucleus sampling) keeps the smallest set of top tokens whose probabilities add up to at least $p$, so the set grows when the model is unsure and shrinks when it is confident. Either way, renormalise the kept probabilities to sum to 1, then sample.`],
      ['an', R`Picking a restaurant at random, but only from the top few on the list (top-k), or from however many it takes to cover most of the good reviews (top-p).`],
      ['rule', 'Truncate, then renormalise', R`Top-k: keep the $k$ largest. Top-p: sort descending, keep tokens until the running total reaches $p$. Divide the kept probabilities by their sum.`],
      ['ex', 'Probabilities [0.5, 0.3, 0.15, 0.05]', R`Top-p with $p = 0.8$, and top-k with $k = 3$.`, [
        R`Top-p: running totals $0.5, 0.8$: stop. Keep two; renormalise: $[0.625, 0.375, 0, 0]$.`,
        R`Top-k = 3: keep $0.5, 0.3, 0.15$ (sum $0.95$): $[0.526, 0.316, 0.158, 0]$.`,
        R`The tail token (0.05) can never be chosen in either case ✓.`]],
      ['trap', R`Forgetting to renormalise. Sampling from probabilities that sum to 0.8 is either an error or silently biased, depending on the library.`],
      ['ck', { k: 'vec', q: R`Apply top-p with $p = 0.8$ to $[0.5, 0.3, 0.15, 0.05]$. Give the renormalised probabilities.`, a: [0.625, 0.375, 0, 0], l: ['token 1', 'token 2', 'token 3', 'token 4'],
        hint: R`Keep tokens until the total reaches 0.8.`,
        sol: R`Keep $0.5$ and $0.3$; divide by $0.8$.`,
        miss: [[[0.5, 0.3, 0, 0], R`Renormalise: divide by $0.8$.`]] }]
    ]},
    { id: 'l6', lv: 3, title: 'The KV cache', goal: 'Explain why caching keys and values is exact for causal models and compute its memory.', b: [
      ['p', R`In a causal model, earlier positions never see later tokens, so their keys and values never change. Instead of recomputing them every step, the model stores them: the <b>KV cache</b>. Each new token then computes only its own query, key and value and attends over the cached ones. The cost: memory that grows with every token.`],
      ['an', R`Keeping your notes from earlier chapters instead of rereading the whole book each time you start a new page.`],
      ['rule', 'Cache size per token', R`$$2 \times L \times d_{kv} \times \text{bytes},$$ where 2 is for K and V, $L$ is the number of layers and $d_{kv}$ = number of key/value heads × head size (equal to $d$ without GQA).`],
      ['ex', 'Llama 2 7B, fp16', R`$L = 32$, $d_{kv} = 4096$.`, [
        R`Per token: $2 \times 32 \times 4096 \times 2 = 524{,}288$ bytes $= 0.5$ MiB.`,
        R`4096 tokens: $2$ GiB per sequence.`,
        R`GPT-2 small, by contrast: $2 \times 12 \times 768 \times 2 = 36$ KiB per token ✓.`]],
      ['trap', R`Reusing the cache after the window slides in a model with learned absolute positions, as in your note’s cropping loop. Once positions restart at 0, every cached key was computed for a different position and must be recomputed.`],
      ['ck', { k: 'num', q: R`Llama 2 7B in fp16 (0.5 MiB per token). How many GiB of KV cache for a batch of 8 sequences of 2048 tokens?`, a: 8,
        hint: R`$8 \times 2048 \times 0.5$ MiB.`,
        sol: R`$8192$ MiB $= 8$ GiB.`,
        miss: [[1, R`Multiply by the batch of 8 as well.`]] }]
    ]},
    { id: 'l7', lv: 3, title: 'Prefill and decode', goal: 'Estimate decoding speed from model size and memory bandwidth.', b: [
      ['p', R`Generation has two phases. <b>Prefill</b> processes the whole prompt in one parallel pass: many tokens per weight read, so the GPU is busy computing. <b>Decode</b> produces one token per pass: every weight must be read from memory to do just one token’s worth of work, so speed is limited by <b>memory bandwidth</b>, not arithmetic. Batching many users together raises useful work per weight read.`],
      ['an', R`A delivery van that must drive the full route for every trip. Carrying one parcel per trip wastes it; carrying 32 parcels on the same drive makes each nearly free.`],
      ['rule', 'Decode speed bound (batch 1)', R`$$\text{tokens per second} \lesssim \frac{\text{memory bandwidth}}{\text{bytes of weights}}.$$`],
      ['ex', 'A 7B model in fp16', R`Weights $7\times10^9 \times 2 = 14$ GB. Bandwidth 1 TB/s.`, [
        R`One full read: $14/1000$ s $= 14$ ms.`,
        R`At most about $71$ tokens per second for one user.`,
        R`Quantising the weights to 4 bits (3.5 GB) raises the bound about four times ✓.`]],
      ['trap', R`Estimating decode speed from FLOPs. A 7B model needs about 14 GFLOPs per token, a tiny fraction of a modern GPU’s throughput; the memory reads are the bottleneck.`],
      ['ck', { k: 'num', q: R`A 7B model in fp16 (14 GB) on a GPU with 2 TB/s of bandwidth. Roughly how many tokens per second at batch 1 (nearest whole number)?`, a: 143,
        hint: R`$2000/14$.`,
        sol: R`$\approx 142.9$, so about $143$.`,
        miss: [[71, R`That is for 1 TB/s.`]] }]
    ]},
    { id: 'l8', lv: 3, title: 'Inference FLOPs: about 2N per token', goal: 'Estimate the compute of generating one token.', b: [
      ['p', R`In the forward pass, each weight is used for one multiply and one add per token: about $2N$ floating-point operations per token for a model with $N$ parameters. Attention over a long context adds about $2\,L\,T\,d$ for the score and mixing products. Training costs about three times the forward pass, which is where $6ND$ comes from.`],
      ['an', R`Every weight is a worker who does one small calculation per word that passes their desk.`],
      ['rule', 'Per token', R`$$\text{FLOPs} \approx 2N + 2LTd.$$`],
      ['ex', 'GPT-2 small', R`$N \approx 124$M, $L = 12$, $d = 768$, context $T = 1024$.`, [
        R`$2N \approx 0.25$ GFLOPs.`,
        R`Attention: $2 \times 12 \times 1024 \times 768 \approx 0.019$ GFLOPs.`,
        R`Weights dominate at this length ✓; at 100k tokens, attention would dominate.`]],
      ['trap', R`Counting the embedding lookup as $2Vd$ FLOPs. A lookup is a memory read, not a matrix product; the output head, however, is a real $d\times V$ product.`],
      ['ck', { k: 'num', q: R`About how many GFLOPs does a 7B-parameter model spend per generated token on its weights?`, a: 14,
        hint: R`$2N$.`,
        sol: R`$2 \times 7\times10^9 = 1.4\times10^{10}$, or 14 GFLOPs.`,
        miss: [[42, R`$6N$ is for training (forward plus backward).`], [7, R`Each weight does a multiply and an add: 2 FLOPs.`]] }]
    ]},
    { id: 'l9', lv: 4, title: 'Beam search, and why chat models sample', goal: 'Score sequences by total log-probability and explain where beam search fits.', b: [
      ['p', R`<b>Beam search</b> keeps the $k$ best partial sequences at every step, scored by total log-probability, and expands each. It finds higher-probability sequences than greedy decoding and suits tasks with one right answer, such as translation. For open-ended text, the most probable sequences tend to be bland and repetitive, so chat models usually sample with temperature and top-p instead.`],
      ['an', R`Exploring a maze with $k$ scouts who each try every next turn, and keeping only the $k$ scouts who are doing best so far.`],
      ['rule', 'Sequence score', R`$$\log P(y_1, \dots, y_n) = \sum_{t=1}^{n}\log P(y_t \mid y_{\lt t}).$$ Longer sequences get more negative scores, so beam search often divides by a length penalty.`],
      ['ex', 'Greedy can lose', R`Step 1: "the" 0.5, "a" 0.4. After "the" the best next token has probability 0.4; after "a", 0.9.`, [
        R`Greedy picks "the": total $0.5 \times 0.4 = 0.20$.`,
        R`"a" path: $0.4 \times 0.9 = 0.36$.`,
        R`Beam search with $k = 2$ keeps both and finds the better one ✓.`]],
      ['trap', R`Assuming the most probable text is the best text. For stories and dialogue, maximum-probability decoding is known to produce dull, looping output.`],
      ['ck', { k: 'num', q: R`A two-token sequence has probabilities $0.5$ then $0.4$. What is its log-probability (natural log, 3 decimal places)?`, a: -1.609,
        hint: R`$\ln(0.5 \times 0.4)$.`,
        sol: R`$\ln 0.2 \approx -1.609$.`,
        miss: [[0.2, R`That is the probability; take its log.`], [-0.916, R`That is $\ln 0.4$ alone; add $\ln 0.5$.`]] }]
    ]},
    { id: 'l10', lv: 4, title: 'Speculative decoding', goal: 'Apply the accept rule that makes speculative decoding exact.', b: [
      ['p', R`A small, fast <b>draft</b> model proposes several tokens; the large <b>target</b> model checks them all in one parallel pass, as in prefill. Each draft token $x$ is accepted with probability $\min(1, p(x)/q(x))$, where $p$ is the target’s probability and $q$ the draft’s. At the first rejection, a replacement is sampled from the leftover distribution $\propto \max(0, p - q)$. The output has exactly the target model’s distribution; the speedup depends on how often drafts are accepted.`],
      ['an', R`A junior writes a paragraph; the senior editor reads it in one go, keeps the sentences they would have written anyway, and rewrites from the first one they disagree with.`],
      ['rule', 'Accept rule', R`$$P(\text{accept } x) = \min\!\left(1, \frac{p(x)}{q(x)}\right).$$`],
      ['ex', 'Two draft tokens', R`Token u: $p = 0.6$, $q = 0.3$. Token v: $p = 0.3$, $q = 0.6$.`, [
        R`u: $\min(1, 2) = 1$: always accepted.`,
        R`v: $\min(1, 0.5) = 0.5$: accepted half the time.`,
        R`The draft over-proposed v, so it is thinned back to the target’s rate ✓.`]],
      ['trap', R`Thinking speculative decoding approximates the big model. With the accept/resample rule it is exact; only speed changes.`],
      ['ck', { k: 'num', q: R`The draft proposes a token with $q = 0.8$; the target gives it $p = 0.2$. What is the acceptance probability?`, a: 0.25,
        hint: R`$\min(1, p/q)$.`,
        sol: R`$0.2/0.8 = 0.25$.`,
        miss: [[4, R`The ratio is $p/q$, capped at 1.`], [1, R`Only tokens the target likes at least as much as the draft are always accepted.`]] }]
    ]},
    { id: 'l11', lv: 4, title: 'Long contexts: what changes', goal: 'Name the costs of long contexts and how position interpolation extends RoPE.', b: [
      ['p', R`Longer contexts cost in three ways: attention compute grows with $T^2$ during training and prefill, KV cache memory grows with $T$ during decoding, and positions beyond the training length are unfamiliar. For RoPE models, <b>position interpolation</b> divides positions by a factor $s$, squeezing a longer sequence into the range of angles seen in training, usually followed by a short fine-tune. Other tools: sliding-window attention, grouped-query attention for the cache, and fused kernels like FlashAttention.`],
      ['an', R`Fitting a longer film onto the same reel by playing it at a higher speed: every frame is still there, just closer together.`],
      ['rule', 'Position interpolation', R`Trained length $L_0$, target length $L_1$, factor $s = L_1/L_0$. Use position $m/s$ in RoPE instead of $m$.`],
      ['ex', 'From 4096 to 16,384', R`$s = 4$.`, [
        R`Position 12,000 is rotated as if it were position 3000.`,
        R`Every rotation angle stays inside the range seen in training.`,
        R`Neighbouring positions are now only $\tfrac14$ apart in angle, so a short fine-tune helps the model resolve them ✓.`]],
      ['trap', R`Assuming a model that accepts 128k tokens uses all of them well. Retrieval from the middle of very long contexts is often weaker; test on your own task.`],
      ['ck', { k: 'num', q: R`A model trained on 2048 tokens is extended to 8192 with position interpolation. Which position does token 6000 use?`, a: 1500,
        hint: R`Divide by $8192/2048$.`,
        sol: R`$s = 4$, so $6000/4 = 1500$.`,
        miss: [[24000, R`Divide by the factor; do not multiply.`]] }]
    ]}
  ],
  practice: [
    [1, R`Trace the first five greedy steps of your note’s generation from "a" and explain why they are correct.`, R`Every window so far is a prefix of the training window.`, R`Windows a, ab, abc, abca, abcab all appear as prefixes of "abcab" with the same positions, and the model fit those five positions, so it outputs b, c, a, b, c.`],
    [1, R`What does sampling at temperature $T \to 0$ become, and at $T \to \infty$?`, R`Divide the logits by a tiny or a huge number.`, R`$T \to 0$: all probability on the top logit (greedy). $T \to \infty$: all logits divided to nearly 0, so uniform over the vocabulary.`],
    [2, R`Apply top-k with $k = 2$ to $[0.5, 0.3, 0.15, 0.05]$.`, R`Keep two, renormalise.`, R`$[0.625, 0.375, 0, 0]$.`],
    [2, R`Apply top-p with $p = 0.9$ to $[0.5, 0.3, 0.15, 0.05]$.`, R`Running totals $0.5, 0.8, 0.95$.`, R`Three tokens are needed to reach $0.9$: $[0.526, 0.316, 0.158, 0]$.`],
    [2, R`Compute GPT-2 small’s KV cache for one 1024-token sequence in fp16.`, R`36 KiB per token.`, R`$36 \times 1024 = 36{,}864$ KiB $= 36$ MiB.`],
    [3, R`Prove that the KV cache gives exactly the same outputs as recomputing everything, for a causal model with RoPE or relative positions.`, R`What does position $j$’s key depend on?`, R`With a causal mask, $\mathbf k_j$ and $\mathbf v_j$ in every layer depend only on tokens $1..j$ and on position $j$. Appending a token changes none of those inputs, so the stored values equal what recomputation would produce. (This fails if positions are renumbered, as in your note’s cropped window.)`],
    [3, R`At batch 1, a 7B fp16 model decodes at most about 71 tokens per second on 1 TB/s. What happens to total throughput at batch 32, and what eventually limits it?`, R`Weights are read once per step for the whole batch.`, R`Each step still reads 14 GB of weights but produces 32 tokens, so throughput rises toward $32 \times 71 \approx 2300$ tokens per second, minus the KV-cache reads, which grow with batch and context. Eventually compute ($2N$ FLOPs per token) or KV-cache memory and bandwidth become the limit.`],
    [3, R`A 2000-token prompt and 100 generated tokens on a 7B model. Estimate prefill and decode times on a GPU sustaining $3\times10^{14}$ FLOP/s for prefill and 1 TB/s for decode (fp16 weights).`, R`Prefill FLOPs $\approx 2NT$.`, R`Prefill: $2 \times 7\times10^9 \times 2000 = 2.8\times10^{13}$ FLOPs, about $0.09$ s. Decode: 100 steps at about 14 ms, about $1.4$ s. Decoding dominates, even though prefill handled 20 times more tokens.`],
    [4, R`Prove that speculative sampling for one token returns exactly the target distribution $p$: accept the draft $x \sim q$ with probability $\min(1, p(x)/q(x))$, otherwise sample from $r(x) \propto \max(0, p(x) - q(x))$.`, R`Compute the probability of outputting $x$ via acceptance plus via rejection.`, R`Via acceptance: $q(x)\min(1, p(x)/q(x)) = \min(q(x), p(x))$. Rejection probability $\beta = 1 - \sum_y\min(q(y), p(y)) = \sum_y\max(0, p(y) - q(y))$, so $r(x) = \max(0, p(x) - q(x))/\beta$. Via rejection: $\beta\,r(x) = \max(0, p(x) - q(x))$. Total: $\min(p, q) + \max(0, p - q) = p(x)$.`],
    [4, R`If each draft token is accepted independently with probability $\alpha$ and the draft proposes $k$ tokens, the expected tokens produced per target pass is $(1 - \alpha^{k+1})/(1 - \alpha)$. Evaluate it for $\alpha = 0.8$, $k = 4$, and explain the formula.`, R`You always get at least one token (the correction or a bonus).`, R`The pass yields $1 + (\text{number of accepted drafts before the first rejection})$ tokens, capped at $k + 1$: expected $\sum_{i=0}^{k}\alpha^i = (1 - \alpha^{k+1})/(1 - \alpha)$. For $\alpha = 0.8$, $k = 4$: $(1 - 0.32768)/0.2 \approx 3.36$ tokens per expensive pass, before subtracting the draft model’s own cost.`]
  ]
});
}
