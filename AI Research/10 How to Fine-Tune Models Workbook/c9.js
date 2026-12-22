{
COURSE.push({
  id: 'c9', num: '9', title: 'From adapter to running service', blurb: 'Load exactly what you tested, predict speed and memory, release in small steps, and keep watching.',
  lessons: [
{ id: 'l1', lv: 1, title: 'What training leaves behind', goal: 'Name the files of an adapter and what is missing from them.', b: [
 ['p', R`After LoRA training you find a small folder. It does <b>not</b> contain a complete model, only the change.`],
 ['rule', 'The files', R`<b>adapter_model.safetensors</b>: the numbers in $A$ and $B$.<br><b>adapter_config.json</b>: rank, $\alpha$, target modules, name of the base model.<br><b>Tokenizer files and chat template</b>, if they were saved too.<br><b>Missing:</b> the base weights. Without the matching base, the adapter is worthless.`],
 ['ex', 'How large is the file', R`$41{,}943{,}040$ trainable numbers (Chapter 3).`, [
   R`In 16 bits: $83.9$ MB.`,
   R`In 32 bits: $167.8$ MB.`,
   R`Base model with 8 billion numbers in 16 bits: $16$ GB, about 190 times as much.`,
   R`So you can store dozens of adapters for different tasks and need the base only once.`]],
 ['an', R`A transparent slide with corrections. Without the page underneath, you see only scattered strokes.`],
 ['trap', R`Saving training checkpoints and wondering about their size. They also hold the optimizer state, which you need to <b>continue</b> training but not to use the model.`],
 ['ck', { k: 'choice', q: R`A colleague sends you only <code>adapter_model.safetensors</code>. What do you still need at least?`, o: [
   [R`Nothing, the model is complete`, false, R`The base weights are missing.`],
   [R`The configuration, the exact base model, the tokenizer and the template`, true, R`Without rank, scale and target modules you cannot even place the numbers correctly.`],
   [R`The training data`, false, R`They are useful for checking, but not needed for running.`]],
   hint: R`A change to what?`, sol: R`Configuration + base in the exact version + tokenizer + template + generation settings.` }]
]},
{ id: 'l2', lv: 2, title: 'Load it in a fresh process', goal: 'Write down the complete recipe and prove that it works.', b: [
 ['p', R`In the training script everything is still in memory. The real test is a <b>new</b> process that knows only the files.`],
 ['rule', 'Recipe', R`<pre class="code"><code>base = AutoModelForCausalLM.from_pretrained(
    BASE, revision=COMMIT, dtype=torch.bfloat16)
tok   = AutoTokenizer.from_pretrained("router")
model = PeftModel.from_pretrained(base, "router").eval()</code></pre>To write down: base name <b>and commit hash</b>, adapter hash, tokenizer, chat template, system prompt, precision, generation settings (temperature, maximum length, stop tokens), library versions.`],
 ['ex', 'Prove that they are the same', R`Before closing the training process, store the outputs for 20 fixed messages (greedy, without randomness).`, [
   R`Start a new process and load only from files.`,
   R`Compare the token IDs that go <b>in</b>. They must be exactly equal.`,
   R`Compare the first logits. They should agree up to small rounding differences.`,
   R`Compare the texts. Finally switch the adapter off: the outputs <b>must</b> change. If they do not, the adapter was never active.`]],
 ['an', R`A cake succeeds in your kitchen. The recipe is good only if somebody else manages it in another kitchen.`],
 ['trap', R`Storing <code>revision="main"</code>. That is a pointer that can move. Tomorrow it may show another version of the base. Use the commit hash.`],
 ['ck', { k: 'choice', q: R`In the new process, the fine-tuned model gives exactly the same answers as the base. What is the most likely cause?`, o: [
   [R`The training was too short`, false, R`Even short training changes at least a few logits.`],
   [R`The adapter was not loaded or not active`, true, R`Exactly equal outputs mean: the change is missing.`],
   [R`The temperature is 0`, false, R`Then the answers are repeatable, but not equal to the base.`]],
   hint: R`“Exactly”.`, sol: R`Check the path, the warnings about missing keys, and the active adapter.` }]
]},
{ id: 'l3', lv: 2, title: 'Three ways to serve', goal: 'Choose between a separate adapter, a merged model and a quantized model.', b: [
 ['p', R`You can keep the adapter separate, merge it, or merge and then quantize. Each variant is a <b>different</b> model as far as testing is concerned.`],
 ['rule', 'Comparison', R`<table class="t"><thead><tr><th>Variant</th><th>Good</th><th>Watch out</th></tr></thead><tbody>
<tr><td>Base + adapter</td><td>switch quickly, many adapters, exactly as trained</td><td>a little extra work per token</td></tr>
<tr><td>Merged, 16-bit</td><td>simple, full speed, runs everywhere</td><td>one full-size file per task</td></tr>
<tr><td>Merged, quantized</td><td>small, often faster</td><td>quality can change, above all in rare cases</td></tr></tbody></table>`],
 ['ex', 'What needs testing again', R`You tested base (4-bit) + adapter, and you want to serve merged + quantized.`, [
   R`Change 1: the base is now the unrounded one.`,
   R`Change 2: the merged weights are rounded again, with another method.`,
   R`Change 3: another serving program, perhaps with its own chat template.`,
   R`Three changes, so run the <b>complete</b> gate from Chapter 8 again. Compare case by case with the tested version and read every message whose result changed.`]],
 ['an', R`You tasted the soup in the kitchen. It is then frozen, transported and reheated. Taste it again at the table.`],
 ['trap', R`Testing 5 example messages by hand after converting and being satisfied. A drop from 80% to 60% in one category will not show up in 5 messages.`],
 ['ck', { k: 'choice', q: R`You have 30 customers, each with their own adapter on the same 8B base. What is the sensible variant?`, o: [
   [R`30 merged models`, false, R`That would be $30\cdot16 = 480$ GB of weights.`],
   [R`One base with 30 adapters`, true, R`$16$ GB plus $30\cdot0.084 = 2.5$ GB.`],
   [R`Average all adapters`, false, R`Then the customers’ behaviours get mixed.`]],
   hint: R`What is large, what is small?`, sol: R`Hold the large part once and the small part 30 times.` }]
]},
{ id: 'l4', lv: 2, title: 'How long does an answer take', goal: 'Estimate waiting time from two measurements.', b: [
 ['p', R`A model answers in two phases. First it reads the whole prompt at once (<b>prefill</b>). Then it writes token by token (<b>decode</b>).`],
 ['rule', 'Two times', R`<b>TTFT</b> (time to first token): waiting until something appears.<br><b>TPOT</b> (time per output token): rhythm of the tokens that follow.<br>$$\text{total time} = \text{TTFT}+(n-1)\cdot\text{TPOT}$$for $n$ output tokens.`],
 ['ex', 'Compute', R`TTFT $0.3$ s, TPOT $0.02$ s, 200 output tokens.`, [
   R`$0.3+199\cdot0.02 = 0.3+3.98 = 4.28$ s.`,
   R`The reader sees something after $0.3$ s and then 50 tokens per second.`,
   R`Our router outputs only 7 tokens: $0.3+6\cdot0.02 = 0.42$ s.`,
   R`So for the router TTFT decides (short prompt!), for long answers TPOT.`]],
 ['p', R`Report percentiles, not only means: p50 (half are faster) and p95 (95% are faster). Users remember the slow 5%. Measure at realistic load and with realistic lengths.`],
 ['an', R`In a restaurant: how long until the first course arrives, and how long between the courses.`],
 ['trap', R`Quoting “tokens per second” without saying whether for one user or for the entire server. The two numbers can differ by a factor of 50.`],
 ['ck', { k: 'num', q: R`TTFT $0.5$ s, TPOT $0.03$ s, 101 output tokens. How many seconds in total?`, a: 3.5, l: 's',
   hint: R`The first token is included in TTFT.`, sol: R`$0.5+100\cdot0.03 = 3.5$ s.`, miss: [[3.53, R`Only $n-1$ tokens follow the first.`], [3, R`TTFT is missing.`]] }]
]},
{ id: 'l5', lv: 3, title: 'The memory of a running conversation', goal: 'Compute the size of the key–value cache.', b: [
 ['p', R`When writing, the model needs the keys and values of all earlier tokens again and again. It stores them in the <b>KV cache</b>, so it does not compute them anew each time.`],
 ['rule', 'Size', R`$$\text{bytes per token} = 2\times\text{layers}\times\text{KV heads}\times\text{head size}\times\text{bytes per number}$$The 2 stands for key and value. Multiply by tokens and by parallel conversations.`],
 ['ex', 'An 8B-class model', R`32 layers, 8 KV heads with 128 numbers each, 16 bits.`, [
   R`$2\cdot32\cdot8\cdot128\cdot2 = 131{,}072$ bytes per token.`,
   R`8,192 tokens: $1.07$ GB for <b>one</b> conversation.`,
   R`32 conversations with 4,096 tokens each: $17.2$ GB. More than the 16 GB of weights!`,
   R`So the cache, not the weights, often limits how many users you can serve at once.`]],
 ['p', R`Ways to save: fewer KV heads (shared by several query heads, fixed in the model), storing the cache in 8 bits, a limit on length, storing only the places used, and sharing the cache of an equal beginning such as the system prompt.`],
 ['an', R`A waiter with a notepad. The longer each table orders and the more tables he has, the thicker the notepad.`],
 ['trap', R`Computing only the weights and concluding “a 24 GB card is easily enough”. With long contexts the server runs out of memory or must reject requests.`],
 ['ck', { k: 'num', q: R`A model has 24 layers, 4 KV heads of size 64, 16-bit cache. How many bytes per token?`, a: 24576,
   hint: R`$2\cdot24\cdot4\cdot64\cdot2$.`, sol: R`$2\cdot24\cdot4\cdot64 = 12{,}288$ numbers, times 2 bytes: $24{,}576$.`,
   miss: [[12288, R`That is the count of numbers. Each needs 2 bytes.`]] }]
]},
{ id: 'l6', lv: 3, title: 'Many requests at once', goal: 'Estimate parallel load and see where waiting comes from.', b: [
 ['p', R`A graphics card works best with many requests at the same time. <b>Continuous batching</b> lets new requests join as soon as others finish, instead of waiting for a complete group.`],
 ['rule', 'Little’s law', R`$$\text{average number in the system} = \text{arrivals per second}\times\text{average time in the system}$$It holds for every stable system, no matter how the arrivals are distributed.`],
 ['viz', 'serve', 'Raise the users and the length. Watch the time for a reply and the memory for the cache.'],
 ['ex', 'Plan capacity', R`5 requests per second, each takes 4 s.`, [
   R`On average $5\cdot4 = 20$ requests are being processed.`,
   R`Cache: 2,000 tokens per request at $131{,}072$ bytes: $0.26$ GB. Times 20: $5.2$ GB.`,
   R`Plan for peaks. At double load it is more than 40 at once, because each one then also takes longer.`,
   R`If more arrive than can be completed, the queue grows without limit. Then you must reject requests, shorten them, or add machines.`]],
 ['an', R`A supermarket: if 5 people arrive per minute and each stays 4 minutes, there are on average 20 people in the shop.`],
 ['trap', R`Load tests in which all requests are equally long and arrive evenly. Reality comes in waves. Use recorded or randomly varied arrivals.`],
 ['ck', { k: 'num', q: R`12 requests per second, average time 2.5 s. How many are in progress on average?`, a: 30,
   hint: R`Multiply.`, sol: R`$12\cdot2.5 = 30$.`, miss: [[4.8, R`You divided. Longer times mean more parallel requests.`]] }]
]},
{ id: 'l7', lv: 4, title: 'Making it faster', goal: 'Match the technique to the bottleneck, and compute speculative decoding.', b: [
 ['p', R`Before you speed anything up, find out what limits you: calculating (prefill), reading memory (decode), space (cache), or waiting (queue).`],
 ['rule', 'Bottleneck and remedy', R`<table class="t"><thead><tr><th>Problem</th><th>Remedy</th></tr></thead><tbody>
<tr><td>TTFT too long</td><td>shorter prompt, shared cache for the system prompt, cut long prefills into pieces</td></tr>
<tr><td>TPOT too long</td><td>quantization, smaller model, speculative decoding</td></tr>
<tr><td>Too few users</td><td>smaller cache, shorter limits, more GPUs</td></tr>
<tr><td>Too much text</td><td>train or instruct for shorter answers. Often the cheapest remedy</td></tr></tbody></table>`],
 ['ex', 'Speculative decoding', R`A small model proposes $k = 4$ tokens. The large one checks all in <b>one</b> pass. Each proposal is accepted with probability $a = 0.8$ (assumed independent).`, [
   R`Expected tokens per round: $1+a+a^2+a^3+a^4 = \dfrac{1-a^{5}}{1-a} = \dfrac{1-0.328}{0.2} = 3.36$.`,
   R`Costs: 1 large pass plus 4 small ones at $0.1$ each: $1.4$ units.`,
   R`Speedup: $3.36/1.4 = 2.4$ times.`,
   R`At $a = 0.4$ it would be $1.65/1.4 = 1.2$ times. With the correct accept-and-correct rule, the distribution of the answers stays that of the large model.`]],
 ['p', R`A fine-tuned large model with an untouched small helper is accepted less often, because the two no longer write alike. So fine-tune the helper on the same data as well.`],
 ['an', R`An assistant drafts the letter, and the boss reads it in one go. It saves time only if the draft is usually right.`],
 ['trap', R`Measuring the speedup with one user only. At high load the card is already busy, and the additional work of wrong proposals can make everything slower.`],
 ['ck', { k: 'num', q: R`$k = 2$, $a = 0.5$. How many tokens does one round produce on average?`, a: 1.75,
   hint: R`$1+a+a^2$.`, sol: R`$1+0.5+0.25 = 1.75$.`, miss: [[1, R`You counted only $k\cdot a$. The large model always supplies one token of its own too.`], [2, R`The second token counts only if the first was accepted.`]] }]
]},
{ id: 'l8', lv: 3, title: 'Guarantee the form', goal: 'Combine constrained decoding with a checked answer.', b: [
 ['p', R`If a program reads the answer, do not leave the form to chance. In <b>constrained decoding</b>, at each step only those tokens are allowed that can still lead to a valid answer. All others get probability 0.`],
 ['rule', 'What it guarantees', R`<b>Guaranteed:</b> the form (valid JSON, allowed values), if the answer is not cut off.<br><b>Not guaranteed:</b> the right content.<br>So still necessary: checking, a fallback route, and a count of the cases that fail.`],
 ['ex', 'The router', R`Allowed: exactly three JSON objects.`, [
   R`The beginning <code>{"queue":"</code> is forced. No model is needed for that.`,
   R`Then the model really decides only between billing, delivery and account.`,
   R`So you could also compare the probabilities of the three answers directly and use them as <b>confidence</b>.`,
   R`Below a threshold, such as $0.6$, a person decides. Choose the threshold on the validation set.`]],
 ['p', R`Watch out: a hard constraint can force a wrong answer where the model wanted to say “none of these”. Give it an allowed way out, such as <code>"unsure"</code>.`],
 ['an', R`A form with three boxes to tick. Everyone ticks a box, but not necessarily the right one. Without “other”, some people tick nonsense.`],
 ['trap', R`Setting the maximum length too small. The JSON then breaks off in the middle, and the constraint cannot prevent it.`],
 ['ck', { k: 'choice', q: R`With constrained decoding, 100% of the answers are valid. Which measurement do you still need?`, o: [
   [R`None, the problem is solved`, false, R`Valid is not the same as correct.`],
   [R`The share of correct queues per category`, true, R`The constraint secures only the form.`],
   [R`Only the length of the answers`, false, R`It is hardly relevant here.`]],
   hint: R`Chapter 8, Lesson 1.`, sol: R`Form is guaranteed, content is not. Keep measuring content.` }]
]},
{ id: 'l9', lv: 3, title: 'Release in small steps', goal: 'Plan a rollout with a way back.', b: [
 ['p', R`Even the best test set does not know everything. So release a new model step by step, and keep the old one ready.`],
 ['rule', 'Four stages', R`1. <b>Shadow:</b> the new model receives real messages, but nobody sees its answers. You compare and check cost and time.<br>2. <b>Canary:</b> 1–5% of users get the new answers.<br>3. <b>Expand:</b> 25%, 50%, 100%, with a check before each step.<br>4. <b>Rollback:</b> one switch restores the old version. Practise it <b>before</b> you need it.<br>Assign users by a hash of their ID, so that everyone keeps the same version.`],
 ['ex', 'How long must the canary run', R`2,000 messages per day, 5% canary.`, [
   R`$100$ messages per day on the new model.`,
   R`You want to be able to rule out serious failures above 1%. Rule of three: 300 cases without a failure, so <b>3 days</b>.`,
   R`After one day with 0 failures you know only: below about 3%.`,
   R`And for account (10% of messages) there are only 10 cases per day. For this category, 3 days say very little. Check them by hand.`]],
 ['p', R`Write down the stop conditions beforehand: for example more than 0.5% invalid answers in an hour, p95 above 2 s, or one confirmed serious failure. They should work automatically.`],
 ['an', R`First one toe into the water, then the foot, then the leg. And you know where the ladder is.`],
 ['trap', R`Changing the model, the prompt and the serving program on the same day. If something goes wrong, you will not know which one it was.`],
 ['ck', { k: 'choice', q: R`Why is the shadow stage useful although nobody sees the answers?`, o: [
   [R`It trains the model further`, false, R`In shadow operation nothing is learned.`],
   [R`It shows behaviour, cost and time on real messages without risk to users`, true, R`Real inputs are more colourful than any test set.`],
   [R`It replaces the test set`, false, R`Without gold answers you see differences, but not automatically who is right.`]],
   hint: R`What is real, and what is harmless?`, sol: R`Real load and real messages without consequences. You check a sample of the differences by hand.` }]
]},
{ id: 'l10', lv: 3, title: 'Watch what changes', goal: 'Tell changing inputs apart from falling quality.', b: [
 ['p', R`The model stays the same, but the world does not. <b>Drift</b> means that the inputs or their meaning change: a new product, a new season, a new way of cheating.`],
 ['rule', 'What to watch', R`<b>Technical:</b> errors, p95 time, tokens, load, cost.<br><b>Form:</b> share of invalid answers, broken-off answers.<br><b>Distribution:</b> shares of the queues, length, language, confidence.<br><b>Quality:</b> corrections by staff, complaints, and a weekly random sample that people <b>label</b>.<br>Only the last group measures quality directly. The others are warning lights.`],
 ['ex', 'A light goes on', R`The share of account messages rises from 10% to 30%. Is the model broken?`, [
   R`Possible cause 1: there was an attack on user accounts. The model is right.`,
   R`Possible cause 2: a new form text makes the model answer “account” wrongly.`,
   R`The distribution alone cannot decide this. Take 100 of these messages and label them.`,
   R`In case 1 the total can still fall, because account is the weakest category: with the recalls from Chapter 8, from $0.89$ to $0.80$. The model is unchanged, and the mix is different.`]],
 ['p', R`Corrected mistakes are the best new training data. But mix them with normal cases, otherwise the next model learns a distorted world. And keep a part of the new labels only for testing.`],
 ['an', R`The oil light in a car does not say that the engine is broken. It says: stop and look.`],
 ['trap', R`Storing everything users write in order to monitor it. Store only what you need, remove personal details, set a deletion date, and limit who can see it.`],
 ['ck', { k: 'choice', q: R`The average text length has doubled since yesterday. What follows with certainty?`, o: [
   [R`Quality has fallen`, false, R`That is possible, but not proven.`],
   [R`The inputs have changed, and you should take a labelled sample`, true, R`Drift is a reason to look, not a verdict.`],
   [R`The model must be retrained`, false, R`First find out whether anything got worse at all.`]],
   hint: R`What does the length measure?`, sol: R`It measures the input. You learn about quality only by checking answers.` }]
]},
{ id: 'l11', lv: 3, title: 'Count the full cost', goal: 'Compare your own model with an API, including labour.', b: [
 ['p', R`A running model costs money even when nobody asks it anything. An API usually costs per token. Which is cheaper depends on the load.`],
 ['rule', 'Break-even', R`Own server: fixed cost $F$ per month. API: price $c$ per request.<br>$$\text{equal at } n = \frac Fc \text{ requests per month}$$Add to $F$: people for operation, monitoring, new training, a spare server.`],
 ['ex', 'Compute (invented prices)', R`Server €1,100 per month, operation €900 per month. API €0.002 per request.`, [
   R`$F = 2{,}000$ €.`,
   R`$n = 2000/0.002 = 1{,}000{,}000$ requests per month.`,
   R`That is about 23 per minute on average, around the clock.`,
   R`With 100,000 requests the API costs €200. Your own server would be ten times as expensive.`]],
 ['p', R`Money is not the only reason. Data that must not leave the building, fixed response times, independence from a provider or work without a network can all justify your own model. Then write that down as the reason, and not “saves money”.`],
 ['an', R`Buying a car or taking a taxi. With two trips a month, the taxi is cheaper, even if every single trip seems expensive.`],
 ['trap', R`Comparing the price per token of the API with an ideally loaded server. Real load has nights and weekends. Use the average utilisation.`],
 ['ck', { k: 'num', q: R`Fixed costs €3,000 per month, API price €0.004 per request. From how many requests per month is your own server cheaper (in thousands)?`, a: 750, l: 'thousand',
   hint: R`$3000/0.004$.`, sol: R`$750{,}000$ requests, so $750$ thousand.`, miss: [[12, R`You multiplied. Divide the fixed costs by the price.`]] }]
]},
{ id: 'l12', lv: 3, title: 'Papers for your model', goal: 'Write a short model card and check licences.', b: [
 ['p', R`In six months somebody will ask: what is this model, what was it trained on, what must it not be used for? A <b>model card</b> answers this on one page.`],
 ['rule', 'Contents of a model card', R`1. <b>Purpose:</b> what for, and what expressly not for.<br>2. <b>Origin:</b> base model with commit, method, data with source and date, licences.<br>3. <b>Results:</b> with denominators, categories, intervals.<br>4. <b>Known mistakes</b>, with examples.<br>5. <b>Risks:</b> personal data, safety, unfair differences between groups.<br>6. <b>Operation:</b> versions, limits, fallback, person responsible, date of the next review.`],
 ['ex', 'Licences in a chain', R`Your model consists of base model + data + teacher answers + code.`, [
   R`Base: may it be used commercially? Must its name be mentioned? Is passing on the adapter allowed?`,
   R`Data: may they be used for training? Who agreed to it?`,
   R`Teacher: do its terms forbid training a competing model?`,
   R`The <b>strictest</b> condition in the chain counts. An open base does not make forbidden data allowed. If in doubt, ask a lawyer.`]],
 ['p', R`Depending on country and use, laws may also apply, such as the EU’s AI Act or data protection law. They depend on the purpose: sorting support messages is judged differently from selecting job applicants. Check the current state for your case.`],
 ['an', R`The leaflet in a medicine box. It does not make the medicine better, but without it nobody may use it safely.`],
 ['trap', R`Writing only the good numbers into the model card. A list of known mistakes saves the next person weeks.`],
 ['ck', { k: 'choice', q: R`Which sentence belongs under “known mistakes”?`, o: [
   [R`“The model is very accurate.”`, false, R`Not a mistake, and not measured.`],
   [R`“Messages that contain two concerns are routed by only one of them in 31 of 100 test cases.”`, true, R`Concrete, counted, and useful for users.`],
   [R`“Mistakes can occur.”`, false, R`True and useless.`]],
   hint: R`What would help someone who uses the model tomorrow?`, sol: R`A mistake with a condition and a frequency lets others protect themselves.` }]
]},
{ id: 'l13', lv: 4, title: 'Your final project', goal: 'Carry out a complete fine-tuning project and grade it.', b: [
 ['p', R`Now you put everything together. Choose a small task with clear answers: sorting messages, extracting fields from texts, turning notes into a fixed format. A model with 0.5 to 2 billion parameters is enough, and so is a single GPU, even a free one.`],
 ['rule', 'Ten stages', R`1. One sentence: task, users, goal, stop rule (Ch. 1).<br>2. 200 test cases, split by group, labelled twice, $\kappa$ (Ch. 5, 8).<br>3. Checker with four fake models (Ch. 8).<br>4. Baseline: prompt, then prompt with examples (Ch. 1).<br>5. Memory estimate and choice of LoRA or QLoRA (Ch. 3, 4).<br>6. Data gate and memorizing 8 examples (Ch. 5, 6).<br>7. Learning rate search, curves, checkpoint on validation (Ch. 6).<br>8. Test set <b>once</b>: paired, per category, regression set (Ch. 8).<br>9. Fresh process, serving variant, complete gate again (Ch. 9).<br>10. Model card and a one-page decision: ship, improve or stop.`],
 ['ex', 'Grade yourself', R`20 points. Be strict.`, [
   R`Question and baseline (4): is there a prompted baseline with the same care? Was the goal set beforehand?`,
   R`Data (5): groups separated, duplicates removed, decoded labels read, rights clarified?`,
   R`Training (4): 8-example test passed, learning rate enclosed on both sides, everything recorded?`,
   R`Evaluation (5): denominators, categories, fixed/broken, interval, regression set, test set used once?`,
   R`Handover (2): does another person get the same outputs from your files in a fresh process?`]],
 ['p', R`A result of “fine-tuning brought nothing here, the prompt is enough” can earn full marks. What counts is that your evidence carries your decision.`],
 ['an', R`A driving test, not a race. The aim is to arrive safely and to know why you braked.`],
 ['trap', R`Starting at stage 7 because training is the fun part. Without stages 1 to 6 you will not know at the end what the number means.`],
 ['ck', { k: 'choice', q: R`Your fine-tuned model reaches 90%, the prompt with examples 89%, and the interval of the paired difference runs from $-2$ to $+4$ points. Costs of operation: three times as high. What do you recommend?`, o: [
   [R`Ship the fine-tuned model, 90 is more than 89`, false, R`The difference is not proven, but the higher cost is.`],
   [R`Stay with the prompt, and write down what would change the decision`, true, R`No proven benefit at a higher price. For example: “fine-tuning again if the load rises tenfold or account falls below 80%”.`],
   [R`Raise the rank until the interval no longer contains 0`, false, R`That means searching for a wished-for result.`]],
   hint: R`What is proven: the benefit or the cost?`, sol: R`The simple solution wins if the more expensive one shows no proven advantage.` }]
]}
  ],
  practice: [
    [1, R`Make a list of everything another person needs to get exactly your outputs.`, R`More than the adapter.`, R`Base model with commit hash, adapter files with hash, tokenizer, chat template, system prompt, precision or quantization, generation settings (temperature, maximum length, stop tokens, seed), library and driver versions, 20 test inputs with expected outputs.`],
    [1, R`TTFT 0.4 s, TPOT 0.025 s. How long do 41 and 401 output tokens take?`, R`$n-1$ further tokens.`, R`$0.4+40\cdot0.025 = 1.4$ s and $0.4+400\cdot0.025 = 10.4$ s.`],
    [2, R`A 24 GB card holds 8 GB of weights and 2 GB of overhead. The cache needs 131,072 bytes per token. How many conversations of 4,000 tokens fit?`, R`14 GB for the cache.`, R`One conversation: $4000\cdot131{,}072 = 0.524$ GB. $14/0.524 = 26.7$, so 26. In practice plan for less, because lengths vary.`],
    [2, R`8 requests per second arrive, at most 20 can run at once, and each takes 3 s. What happens?`, R`Compare arrival with completion.`, R`At most $20/3 = 6.67$ requests per second are completed, but 8 arrive. The queue grows by $1.33$ per second, by 80 after one minute. By Little’s law you would need $8\cdot3 = 24$ places. Remedies: shorter answers (at most 2.5 s), more places (cache!), a second server, or rejecting early with a clear message.`],
    [2, R`Write three automatic stop conditions for the canary stage of the router.`, R`A number, a period, a consequence.`, R`(1) More than 0.5% invalid answers in a 60-minute window with at least 200 messages → back to the old version. (2) p95 time above 2 s for 10 minutes → back. (3) Staff correct more than 15% of the canary messages on one day (old version: 9%) → stop and check. In addition: one confirmed message about a stolen account sent to the wrong place → stop at once and check by hand.`],
    [3, R`Derive the expected number of tokens per round in speculative decoding, $\frac{1-a^{k+1}}{1-a}$, for independent acceptance with probability $a$.`, R`Add up the chances that at least $j$ proposals are accepted.`, R`Let $J$ be the number of accepted proposals, stopping at the first rejection. $P(J \ge j) = a^j$ for $j = 1,\dots,k$. So $E[J] = \sum_{j=1}^ka^j$. The large model always adds one token of its own (a correction, or one extra if all were accepted): $E = 1+\sum_{j=1}^ka^j = \sum_{j=0}^ka^j = \frac{1-a^{k+1}}{1-a}$. ∎<br>For $a \to 1$ this approaches $k+1$. For $a = 0$ it is $1$, the normal speed minus the cost of the proposals.`],
    [3, R`After switching from the training library to a serving program, accuracy falls from 91% to 84%. The adapter is loaded. List five causes in the order you would check them.`, R`From the input to the output.`, R`1. Token IDs of the input: template, system prompt, double BOS, line breaks.<br>2. Generation settings: temperature, repetition penalty, stop tokens, maximum length. Serving programs often have their own defaults.<br>3. The scale and target modules of the adapter: was $\alpha/r$ (or rsLoRA) applied correctly, are all modules supported?<br>4. Base version and precision or quantization.<br>5. Truncation of long inputs, and which side is cut.<br>For each: compare the first logits for the same IDs, one change at a time.`],
    [4, R`Your canary compares 5% with 95% of the traffic. Old error rate 8%. How many canary messages do you need to detect a rise to 12% with about 80% power (5% two-sided)? Use $n \approx \frac{(1.96+0.84)^2\,[p_1(1-p_1)+p_2(1-p_2)]}{(p_2-p_1)^2}$ for two equal groups, and discuss the unequal sizes.`, R`Insert $p_1 = 0.08$, $p_2 = 0.12$.`, R`$2.8^2 = 7.84$. $0.08\cdot0.92+0.12\cdot0.88 = 0.0736+0.1056 = 0.1792$. $n = 7.84\cdot0.1792/0.0016 = 878$ per group.<br>Here the old group is 19 times larger, so its noise is almost negligible: only the canary part counts, $7.84\cdot(0.1056+0.0736/19)/0.0016 \approx 536$ messages. At 100 per day this is 5 to 6 days.<br>For a category with a share of 10% you would need ten times as long. That is why rare categories need targeted checking by hand, and why the offline test must contain more of them than normal traffic does.`],
    [4, R`Your model runs well for 6 months. Then a new version of the base model appears. Can you keep using the old adapter? Plan the change.`, R`What does $\Delta W$ refer to?`, R`No. The adapter is a change relative to exactly the old weights. Even if the shapes match, $W_0'+\Delta W$ means something else. If they do not match, loading fails, which is the harmless case.<br>Plan: (1) test the new base with prompt only, perhaps the adapter is no longer needed. (2) Data gate again, because tokenizer and template may have changed. (3) New learning rate search (small), same data. (4) Complete ship gate, paired against the version in use, on fresh test cases as well. (5) Shadow, canary, expand, rollback ready. (6) New model card.<br>What lasts is therefore not the adapter, but the <b>data, the test set and the pipeline</b>. That is where the real value of a fine-tuning project lies.`],
    [4, R`“Our model improves itself: each week we train on its own answers that users did not complain about.” Name four dangers, and design a safer version.`, R`Who does not complain, and why?`, R`Dangers: (1) No complaint does not mean right. Many people leave without a word. (2) Self-reinforcement: the model learns its own mistakes and its style, and variety shrinks. (3) Shift: satisfied and loud users are over-represented. (4) Attack: someone can plant content on purpose. Also: personal data get into the weights, and the test set gets contaminated if it comes from the same stream.<br>Safer: a weekly random sample across all categories, labelled by people without seeing the model’s answer. Corrected mistakes plus normal cases plus the fixed original dataset. Personal data removed, origin stored, unusual repetitions checked. A separate test set, partly fixed (for comparison) and partly fresh (for reality). Every new model passes the complete gate against the version in use, and a person approves it. If it does not pass, the old one stays.`]
  ]
});
}
