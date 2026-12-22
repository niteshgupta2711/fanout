{
COURSE.push({
  id: 'c5', num: '5', title: 'Data: from conversation to labels', blurb: 'Turn raw messages into exactly the targets the model should learn, and catch the silent mistakes first.',
  lessons: [
{ id: 'l1', lv: 1, title: 'One training example', goal: 'Read and write a training example as structured messages.', b: [
 ['p', R`A training example shows an input and the answer you want. For chat models it is stored as a list of <b>messages</b>, each with a <b>role</b> and a <b>content</b>.`],
 ['rule', 'The common format', R`<pre class="code"><code>{"messages": [
  {"role": "system",    "content": "Sort the message. Reply with JSON."},
  {"role": "user",      "content": "My package is late."},
  {"role": "assistant", "content": "{\"queue\":\"delivery\"}"}
]}</code></pre>One example per line gives a <b>JSONL</b> file. For preference training (Chapter 7) you need something else: one prompt with a <b>chosen</b> and a <b>rejected</b> answer.`],
 ['an', R`A theatre script. The role says who speaks, the content is the line. The model learns only the lines of its own part.`],
 ['ex', 'Is this a good example', R`User: “I was charged twice.” Assistant: “Sure! Happy to help. The queue is billing :)”`, [
   R`The label “billing” is right.`,
   R`But the form is not. Your program expects only a JSON object.`,
   R`The model imitates <b>everything</b> in the answer: the greeting, the smiley, the missing brackets.`,
   R`Corrected answer: <code>{"queue":"billing"}</code>. Nothing else.`]],
 ['trap', R`Leaving out the system message in training and using it later (or the other way round). Train on the same form of input that the model will see in use.`],
 ['ck', { k: 'choice', q: R`What does the model learn from 500 examples whose answers all begin with “As an AI assistant, …”?`, o: [
   [R`To ignore this phrase`, false, R`Nothing in the loss tells it to ignore the phrase.`],
   [R`To begin with this phrase as well`, true, R`Every token of the answer is a target.`],
   [R`Only the meaning after the phrase`, false, R`The loss works token by token, not by meaning.`]],
   hint: R`Which tokens count in the loss?`, sol: R`All answer tokens are targets. Fix the phrase in the data, because it cannot be fixed afterwards by explanation.` }]
]},
{ id: 'l2', lv: 1, title: 'Tokens, IDs and special tokens', goal: 'Explain what the model receives in place of text.', b: [
 ['p', R`The model sees no letters. A <b>tokenizer</b> cuts text into pieces called <b>tokens</b> and gives each an ID number. Common words are one token. Rare words fall into several.`],
 ['rule', 'Special tokens', R`Some tokens are not text but signals:<br>• beginning of text, often called BOS<br>• role markers such as <code>&lt;user&gt;</code> and <code>&lt;assistant&gt;</code><br>• end of a turn or of the text, often called <b>EOS</b><br>• padding (PAD), which fills short examples up to equal length<br><br>Their exact names differ between models. The tokenizer belongs to the model. Never mix them.`],
 ['ex', 'Our small example', R`We use a simplified row of 8 tokens in this chapter.`, [
   R`<code>&lt;bos&gt; &lt;user&gt; package late &lt;assistant&gt; delivery &lt;eos&gt; &lt;pad&gt;</code>`,
   R`Positions $0$ to $7$.`,
   R`Input part: positions $0$–$4$. Answer: positions $5$ and $6$.`,
   R`EOS belongs to the answer. It teaches the model to <b>stop</b>.`]],
 ['an', R`Sheet music has notes, but also signs such as “start here”, “repeat” and “end”. Without the end sign the orchestra would keep playing.`],
 ['trap', R`Typing <code>&lt;assistant&gt;</code> as normal text. Unless the tokenizer knows it as a special token, it is split into pieces like <code>&lt;</code>, <code>ass</code>, <code>istant</code>, <code>&gt;</code>. The model sees something other than what it saw in pretraining.`],
 ['ck', { k: 'choice', q: R`After fine-tuning, a model gives the right answer and then keeps writing forever. What is the most likely cause?`, o: [
   [R`The rank is too small`, false, R`The answer itself was right.`],
   [R`The end token was missing from the answers or was not counted in the loss`, true, R`The model never learned when to stop.`],
   [R`The learning rate was too small`, false, R`That would show as little change overall.`]],
   hint: R`Which token says “finished”?`, sol: R`Check that EOS (or the end-of-turn token) stands at the end of each answer and has a label.` }]
]},
{ id: 'l3', lv: 2, title: 'Chat templates', goal: 'Use one template for training and for serving.', b: [
 ['p', R`A <b>chat template</b> turns the message list into one long token row. It belongs to the tokenizer and says exactly which markers and line breaks appear.`],
 ['rule', 'Two uses, one template', R`<b>Training:</b> complete conversation including the answer.<br><b>Serving:</b> conversation up to the assistant marker, then the model continues. In the Transformers library: <code>add_generation_prompt=True</code>.<br><pre class="code"><code>ids = tok.apply_chat_template(messages[:-1],
        add_generation_prompt=True, tokenize=True)</code></pre>The serving row must be an exact <b>beginning</b> of the training row.`],
 ['ex', 'Find the invisible difference', R`Training: <code>&lt;assistant&gt;\n{"queue"…</code>. Serving: <code>&lt;assistant&gt;{"queue"…</code>.`, [
   R`The line break is missing in serving.`,
   R`The model was trained to start its answer after a line break. Now it meets a token row it has never seen.`,
   R`There is no error message. Quality just falls by a few points.`,
   R`Test: build both rows and compare IDs. <code>train_ids[:len(serve_ids)] == serve_ids</code> must be true.`]],
 ['an', R`A key with one tooth filed differently. It looks the same and does not open the door.`],
 ['trap', R`Applying the template and then calling the tokenizer again with automatic special tokens. You get two BOS tokens. Print the first five IDs of an example.`],
 ['ck', { k: 'choice', q: R`Which check finds most template mistakes?`, o: [
   [R`Look at the training loss`, false, R`The loss also falls with a wrong template.`],
   [R`Decode the IDs of one training row and one serving row and compare them character by character`, true, R`You see exactly what the model sees.`],
   [R`Count the examples`, false, R`The number says nothing about the form.`]],
   hint: R`What does the model really receive?`, sol: R`Compare the final token rows, not your own Python objects.` }]
]},
{ id: 'l4', lv: 2, title: 'Labels decide what is learned', goal: 'Mark which tokens count in the loss.', b: [
 ['p', R`The model could learn to predict every token, also the user’s words. Usually you want it to learn only the <b>answers</b>. So each token gets a <b>label</b>: either its own ID (counts) or the special value $-100$ (ignored).`],
 ['rule', 'Loss mask', R`$$L = \frac{1}{\#\{\text{labels}\ne-100\}}\sum_{\text{labels}\ne-100}-\ln p(\text{label})$$In PyTorch, $-100$ is the default <code>ignore_index</code> of the cross-entropy loss.`],
 ['viz', 'mask', 'First count the scored targets. Then change the length and see what is lost.'],
 ['ex', 'Labels for our row', R`Tokens: bos, user, package, late, assistant, delivery, eos, pad.`, [
   R`Labels: $-100, -100, -100, -100, -100,$ delivery, eos, $-100$.`,
   R`Two targets count.`,
   R`The padding is ignored. Otherwise the model would learn to produce padding.`,
   R`The input tokens are still <b>read</b>. They just are not graded.`]],
 ['an', R`In an exam you read the question and write an answer. Only the answer is marked. Without the question you could not answer.`],
 ['rule', 'Defaults to know', R`In the TRL library, data in the form <code>prompt</code> + <code>completion</code> score only the completion. Data in the form <code>messages</code> score the <b>whole row</b> unless you set <code>assistant_only_loss=True</code>, which needs a suitable template. (Checked in December 2026. Check your version.)`],
 ['trap', R`Assuming that the library masks the prompt for you. Print the labels. The answer takes ten seconds.`],
 ['ck', { k: 'num', q: R`A row has 120 input tokens, 30 answer tokens including EOS, and 50 padding tokens. How many labels are not $-100$ with an answer-only loss?`, a: 30,
   hint: R`Only the answer counts.`, sol: R`Input and padding are ignored, so $30$.`, miss: [[150, R`That would also score the user’s message.`], [200, R`That would score the padding too.`]] }]
]},
{ id: 'l5', lv: 3, title: 'The shift by one', goal: 'Pair each position with the token it must predict.', b: [
 ['p', R`At position $i$ the model has read tokens $0$ to $i$ and predicts token $i+1$. So predictions and labels must be shifted against each other by one place.`],
 ['rule', 'Who predicts what', R`Compare <code>logits[:, :-1]</code> with <code>labels[:, 1:]</code>. For our row the scored pairs are:<br>• after <code>&lt;assistant&gt;</code> predict <code>delivery</code><br>• after <code>delivery</code> predict <code>&lt;eos&gt;</code><br><br>Most libraries, including Transformers models that receive <code>labels</code>, do this shift <b>inside</b>. Then you pass unshifted labels.`],
 ['ex', 'What a double shift does', R`You shift the labels by hand and pass them to a model that shifts again.`, [
   R`Labels after your shift: at position 4 stands “delivery”, at position 5 stands “eos”.`,
   R`The model shifts once more: position 3 is compared with “delivery”, position 4 with “eos”.`,
   R`So it learns: after “late” say “delivery”, and right after <code>&lt;assistant&gt;</code> <b>stop</b>.`,
   R`The training loss falls nicely. In use, the model returns empty answers. Run <code>python3 lab.py masks</code> to see these pairs.`]],
 ['an', R`Buttoning a shirt: if the first button goes into the second hole, every following button fits perfectly and the shirt is still wrong.`],
 ['trap', R`Trusting a falling loss. A model can learn a wrong task very well.`],
 ['ck', { k: 'choice', q: R`A row has 10 tokens, and the answer sits at positions 7, 8 and 9. From which positions are these three tokens predicted?`, o: [
   [R`7, 8, 9`, false, R`At position 7 the model has already read that token.`],
   [R`6, 7, 8`, true, R`Each token is predicted from the position before it.`],
   [R`8, 9, 10`, false, R`That goes in the wrong direction.`]],
   hint: R`What does the model know at position $i$?`, sol: R`Token $t$ is predicted at position $t-1$.` }]
]},
{ id: 'l6', lv: 3, title: 'Truncation can delete the answer', goal: 'Compute how many targets survive a length limit.', b: [
 ['p', R`Rows longer than the limit are cut off (<b>truncation</b>). By default the end is usually cut. But the answer is at the end.`],
 ['ex', 'Cut our row', R`Answer at positions 5 and 6. Keep only the first $n$ tokens.`, [
   R`$n = 7$: both targets are still there: 2.`,
   R`$n = 6$: EOS is gone: 1 target. The model does not learn to stop.`,
   R`$n = 5$: <b>0</b> targets. All labels are $-100$. The mean becomes $0/0$, which gives “not a number”, or the row is skipped silently.`,
   R`The row still costs computing time and teaches nothing.`]],
 ['rule', 'Before training, always count', R`For every row, count the labels that are not $-100$. Report the number of rows with 0 targets and of rows without EOS. If there are any, do not simply raise the limit. Decide: shorten the <b>input</b> from the left or in the middle, split the conversation, or drop the row and record that you did.`],
 ['an', R`A photocopier that cuts off the lower edge of each page. If the solution is printed at the bottom, the pupils get questions without answers.`],
 ['trap', R`Library defaults. In TRL the default maximum length is 1,024 tokens (December 2026). Long conversations are cut without an error.`],
 ['ck', { k: 'num', q: R`Input 900 tokens, answer 200 tokens including EOS, limit 1,024, cut at the end. How many answer targets remain?`, a: 124,
   hint: R`The input uses the first 900 places.`, sol: R`$1024-900 = 124$. The end of the answer and EOS are gone, so the model learns to break off in the middle.`,
   miss: [[200, R`$900+200 = 1100$ is more than the limit.`], [76, R`That is the number of tokens lost.`]] }]
]},
{ id: 'l7', lv: 3, title: 'Several turns and two masks', goal: 'Tell the attention mask from the loss mask in a longer conversation.', b: [
 ['p', R`In a conversation with several turns, more than one assistant message can count. And there are two different masks that beginners often confuse.`],
 ['rule', 'Two masks, two questions', R`<table class="t"><thead><tr><th></th><th>Attention mask</th><th>Labels (loss mask)</th></tr></thead><tbody>
<tr><td>Question</td><td>May this token be <b>read</b>?</td><td>Is this token <b>graded</b>?</td></tr>
<tr><td>User text</td><td>yes (1)</td><td>no ($-100$)</td></tr>
<tr><td>Answer</td><td>yes (1)</td><td>yes</td></tr>
<tr><td>Padding</td><td>no (0)</td><td>no ($-100$)</td></tr></tbody></table>`],
 ['ex', 'A trap with padding and EOS', R`Many models have no PAD token of their own, so people set PAD = EOS.`, [
   R`A simple program then sets all labels with the PAD ID to $-100$.`,
   R`This also removes the <b>real</b> EOS at the end of the answer.`,
   R`Result: the model never learns to stop.`,
   R`Solution: ignore padding by its <b>position</b> (attention mask 0), not by its ID. Or use a separate PAD token.`]],
 ['p', R`Should earlier assistant turns count? If they are as good as the last one, yes. If only the last answer was checked by people, score only that one. Tool results that come from outside must never be scored. The model should not learn to invent them.`],
 ['an', R`A play in which three actors speak. You learn only your own lines, but you listen to all of them for your cue.`],
 ['trap', R`Setting the attention mask to 0 for the user text “because it should not be learned”. Then the model cannot read the question.`],
 ['ck', { k: 'choice', q: R`A conversation contains a weather tool result with the text “12 °C”. How should these tokens be treated?`, o: [
   [R`Read and graded`, false, R`Then the model learns to make up tool results.`],
   [R`Read, not graded`, true, R`The model needs the result, but it does not produce it.`],
   [R`Neither read nor graded`, false, R`Then the answer that follows has no basis.`]],
   hint: R`Who writes these tokens in real use?`, sol: R`Attention mask 1, label $-100$.` }]
]},
{ id: 'l8', lv: 3, title: 'Padding and packing', goal: 'Compute wasted places and pack rows without mixing them.', b: [
 ['p', R`The rows in a batch must have equal length. <b>Padding</b> fills short rows with empty places that cost computing time. <b>Packing</b> puts several short examples into one row.`],
 ['ex', 'How much is wasted', R`Four examples with 900, 100, 400 and 600 tokens. Row length 1,000.`, [
   R`Padded: 4 rows $\times$ 1,000 = 4,000 places for 2,000 real tokens. Half is wasted.`,
   R`Packed: $900+100$ and $400+600$ give 2 full rows. Nothing is wasted.`,
   R`Without packing you can also save: put examples of similar length in the same batch.`,
   R`Sorting everything by length is risky, because the batches are then no longer random. Sort only within larger random groups.`]],
 ['rule', 'Conditions for correct packing', R`1. Position numbers start again at 0 for each example.<br>2. Tokens may not look into a neighbouring example (separate attention blocks).<br>3. Each example keeps its EOS.<br>4. The number of examples per step changes, so recompute steps and learning rate schedule.`],
 ['an', R`Several short films on one disc. It works if every film has its own start and the player does not mix the soundtracks.`],
 ['trap', R`Packing with a setup that ignores the borders. A customer’s message then influences the answer to another customer. Test: the loss of a packed example must equal its loss alone, apart from small rounding differences.`],
 ['ck', { k: 'num', q: R`Rows of length 2,048. Three examples with 512, 700 and 1,300 tokens, each padded in its own row. What percentage of the places is padding? Round to one decimal.`, a: 59.1, l: '%',
   hint: R`Real tokens: $2{,}512$. Places: $6{,}144$.`, sol: R`$1-2512/6144 = 0.591$, so $59.1\%$.`,
   miss: [[40.9, R`That is the used share. The question asks for the padding.`]] }]
]},
{ id: 'l9', lv: 2, title: 'Clean and remove duplicates', goal: 'Measure how similar two texts are and choose what to keep.', b: [
 ['p', R`Bad examples do more harm than good examples do good, because the model imitates both. Duplicates give a few cases far too much weight, and they leak into the test set.`],
 ['rule', 'Jaccard similarity', R`Cut each text into short overlapping pieces (here 3 letters). Then<br>$$J(A,B) = \frac{|A\cap B|}{|A\cup B|}$$that is, shared pieces divided by all different pieces. $J = 1$ means the same set of pieces, $J = 0$ means nothing in common.`],
 ['ex', 'Compute it', R`“delay” and “delays” with 3-letter pieces.`, [
   R`delay: del, ela, lay. Three pieces.`,
   R`delays: del, ela, lay, ays. Four pieces.`,
   R`Shared: 3. All: 4. $J = 0.75$.`,
   R`In the lab, “I was charged twice” and “I was charged twice!” reach $0.94$. For millions of texts, a fast approximation (MinHash) finds such pairs.`]],
 ['p', R`A useful cleaning list: remove empty or broken rows, wrong languages, leftovers of web pages, answers cut in the middle, contradictory labels (Chapter 1), and refusals that do not belong there. Read <b>100 random rows</b> yourself. No filter replaces this.`],
 ['an', R`You learn from a cookbook in which one recipe is printed 400 times. Afterwards you mainly cook that one.`],
 ['trap', R`Removing everything that is similar. Ten different ways to ask about a late package are useful variety. Remove copies, not paraphrases by different people.`],
 ['ck', { k: 'num', q: R`Set A has 20 pieces, set B has 25, and 15 are shared. What is $J$?`, a: 0.5,
   hint: R`Union: $20+25-15$.`, sol: R`$15/30 = 0.5$.`, miss: [[0.333, R`You divided by $45$. Shared pieces must be counted only once.`], [0.75, R`You divided by the size of A.`]] }]
]},
{ id: 'l10', lv: 2, title: 'Split before you do anything else', goal: 'Split by group and time so that the test set stays honest.', b: [
 ['p', R`You need three sets: <b>training</b> (learn), <b>validation</b> (choose settings), <b>test</b> (judge once at the end). The split decides whether your final number means anything.`],
 ['rule', 'Split by the unit that repeats', R`If several rows belong together (same customer, same conversation, same document, same template), the whole <b>group</b> goes into one set. If the model will be used in the future, test on <b>later</b> data than the training data.<br>Practical: compute a hash of the group ID and derive the set from it. Then the assignment stays the same when new data arrive.`],
 ['ex', 'What goes wrong with random rows', R`Conversation t1 has three messages: “package late”, “still no package”, “it finally arrived”.`, [
   R`Random split by row: two in training, one in test.`,
   R`The model knows this conversation. It gets the test row right without having learned the general rule.`,
   R`Split by conversation ID: all three in training or all three in test ✓`,
   R`Then remove near-duplicates <b>across</b> the sets. Drop the copy from training and keep the test row.`]],
 ['p', R`Order: raw data → assign groups → split → remove cross-duplicates → create variations or synthetic examples <b>only from the training part</b>.`],
 ['an', R`If pupils have practised with the exam questions, the exam no longer measures what they understand.`],
 ['trap', R`Generating 10 paraphrases per example and splitting afterwards. Each test question then has 9 siblings in training.`],
 ['ck', { k: 'choice', q: R`You have 5,000 messages from 800 customers, and the model will serve <b>new</b> customers. How do you split?`, o: [
   [R`By message, at random`, false, R`The same customer then appears on both sides.`],
   [R`By customer, and if possible the test set from a later period`, true, R`This imitates the real use: unknown people, future messages.`],
   [R`The first 4,000 rows for training`, false, R`The order of the file can have unknown patterns, and customers can still be split.`]],
   hint: R`What is new in real use?`, sol: R`The split should imitate the step from the known to the unknown that the model must make later.` }]
]},
{ id: 'l11', lv: 3, title: 'How many examples, and from where', goal: 'Use a learning curve and judge synthetic data.', b: [
 ['p', R`There is no fixed number. The answer depends on the difficulty, the variety and the quality. Rough experience: a fixed format needs dozens to a few hundred examples, a clear classification several hundred to a few thousand, a broad assistant much more. The LIMA study (2023) showed a good assistant style from only 1,000 very carefully chosen examples.`],
 ['rule', 'Learning curve', R`Train with 25%, 50% and 100% of your data and compare the validation score. If the curve still rises clearly, more data will help. If it is flat, better or different data will help, or another method.`],
 ['ex', 'Read a curve', R`Invented example: 250 rows 78%, 500 rows 84%, 1,000 rows 87%, 2,000 rows 88.5%.`, [
   R`Gains per doubling: $6$, $3$, $1.5$ points. Each is half the one before.`,
   R`If this continues: 4,000 rows bring about $+0.75$.`,
   R`The sum of all further gains is $0.75+0.375+\dots = 1.5$. The limit is around $90\%$.`,
   R`2,000 more rows of the same kind cost a lot and bring little. Look at the mistakes and collect rows for exactly those cases.`]],
 ['rule', 'Synthetic data', R`A strong model can write examples (<b>synthetic data</b>) or answers for real questions (<b>distillation</b>, Chapter 7). Rules: check the licence of the teacher model, filter with a verifier or people, look for repeated patterns, mix with real data, and never test on synthetic data only.`],
 ['an', R`A language course only with sentences from one textbook. You speak correctly and always say the same thing.`],
 ['trap', R`Judging synthetic data by the model that produced it. It likes its own style. Test on real messages with human labels.`],
 ['ck', { k: 'num', q: R`Gains per doubling: 8 points, then 4 points. The score is now 82%. If each further gain is half the one before, what limit does the score approach (in percent)?`, a: 86, l: '%',
   hint: R`$2+1+0.5+\dots$`, sol: R`$2+1+0.5+\dots = 4$. So $82+4 = 86\%$. This is an estimate under an assumption, not a law.`,
   miss: [[84, R`That is only the next doubling.`], [90, R`The next gain is 2, not 4.`]] }]
]},
{ id: 'l12', lv: 3, title: 'Permission, privacy and poisoned data', goal: 'Check whether you may use data and what the model could reveal.', b: [
 ['p', R`A model can repeat rare training text word for word, especially if it appears often. What you put into the weights is hard to take out again.`],
 ['rule', 'Ask before every dataset', R`1. <b>Right:</b> am I allowed to use this for training and for this purpose? Licence, contract, consent?<br>2. <b>Personal data:</b> are names, addresses, account numbers or health details necessary? If not, remove or replace them.<br>3. <b>Secrets:</b> search for passwords and keys.<br>4. <b>Deletion:</b> if a person asks for deletion, can you find their rows and retrain?<br>5. <b>Origin:</b> who could have put something into the data on purpose?<br>For real products, ask the people responsible for law and data protection. This list does not replace them.`],
 ['ex', 'Replace instead of deleting', R`“Hi, I’m Maria Lopez, card 4111 1111 1111 1111 was charged twice.”`, [
   R`Needed for the label: only that something was charged twice.`,
   R`Replaced: “Hi, I’m [NAME], card [CARD] was charged twice.”`,
   R`Use the same replacement in serving, or fill in realistic invented values. Otherwise the model sees something unknown in use.`,
   R`Search patterns find cards well and names badly. Read a sample afterwards.`]],
 ['p', R`<b>Poisoned data</b>: someone who can write into your data source can teach the model a hidden reaction to a trigger word. Take data only from sources you know, record hashes of the files, and look at unusual repeated phrases.`],
 ['an', R`Writing in wet concrete. For a short time you can correct it. Afterwards you need a hammer.`],
 ['trap', R`“It is on the internet, so I may use it.” Being readable is not the same as being licensed.`],
 ['ck', { k: 'choice', q: R`Support messages contain phone numbers. The model should only choose the queue. What is best?`, o: [
   [R`Keep them, since the model ignores them anyway`, false, R`It can still store them, and you had no need for them.`],
   [R`Replace them with a marker, in training and in serving`, true, R`The information is not needed, and the form stays the same.`],
   [R`Delete all messages with phone numbers`, false, R`You lose a whole kind of message and distort the data.`]],
   hint: R`Is the number needed for the task?`, sol: R`Take only what the task needs. Treat training and serving in the same way.` }]
]},
{ id: 'l13', lv: 4, title: 'The gate before training', goal: 'Write the checks that must pass before the first GPU hour.', b: [
 ['p', R`Most failed fine-tuning runs fail in the data step, without any error message. A gate of a few lines finds nearly all of these mistakes.`],
 ['rule', 'What must be true', R`<pre class="code"><code>batch = next(iter(trainer.get_train_dataloader()))
ids, labels = batch["input_ids"], batch["labels"]

for row, lab in zip(ids, labels):
    scored = [t for t, l in zip(row, lab) if l != -100]
    print("READ :", tok.decode(row))
    print("GRADE:", tok.decode(scored))
    # expect only the answer and its end token
    assert len(scored) &gt; 0
    # or your end-of-turn token
    assert tok.eos_token_id in scored</code></pre>Look at the output of the <b>real data loader</b>, not at your own intermediate step.`],
 ['ex', 'Read the output of the gate', R`You see: <code>GRADE: package is late.&lt;assistant&gt;{"queue":"delivery"}</code>`, [
   R`The user’s words are graded too, so the loss mask is wrong.`,
   R`At the end the EOS token is missing.`,
   R`Two mistakes in one line, found before training.`,
   R`Fix: answer-only loss and the end token in the template. Then run the gate again.`]],
 ['rule', 'The full gate', R`☐ 5 decoded rows read by a person ☐ 0 rows without targets ☐ EOS graded ☐ serving row is a beginning of the training row ☐ no group on both sides ☐ no near-duplicates across the sets ☐ label counts per class written down ☐ hashes of the data files stored ☐ the model can memorize 8 examples (Chapter 6)`],
 ['an', R`A pilot’s checklist. Every line on it exists because somebody once forgot exactly that.`],
 ['trap', R`Doing the check once and never again. A new library version can change defaults. Put the gate into the training script.`],
 ['ck', { k: 'choice', q: R`Which mistake would <b>not</b> be found by the printed READ and GRADE lines?`, o: [
   [R`A missing end token`, false, R`GRADE shows it.`],
   [R`A wrong label shift inside your own loss function`, true, R`The decoded labels look right. You find this by generating from a model that has memorized 8 examples.`],
   [R`Graded user text`, false, R`GRADE shows it.`]],
   hint: R`What happens after the data loader?`, sol: R`The shift happens later. That is why the gate also contains the test with 8 memorized examples: the model must be able to <b>produce</b> their answers.` }]
]}
  ],
  practice: [
    [1, R`Write one training example (messages) for the sentence “I forgot my password” in our router task.`, R`Three roles.`, R`System: “Sort the message. Reply with JSON.” User: “I forgot my password”. Assistant: <code>{"queue":"account"}</code>. No greeting, no extra text.`],
    [1, R`For the row bos, user, hi, assistant, hello, there, eos: write the labels and the scored pairs.`, R`Only the answer counts. Then shift by one.`, R`Labels: $-100$ four times, then hello, there, eos. Pairs: (assistant → hello), (hello → there), (there → eos). Three targets.`],
    [2, R`Explain the difference between padding on the left and on the right, and why generation in batches usually needs left padding.`, R`Where does the model continue writing?`, R`When generating, the model continues after the <b>last</b> place. With right padding a short prompt ends with PAD tokens, and the answer would start after them. With left padding every prompt ends directly at the assistant marker. In training both can be correct as long as mask and positions are right.`],
    [2, R`1,000 rows: 60 have 0 targets after truncation, and 140 lost their EOS. What do you report and do?`, R`Two different problems.`, R`Report: 6% of the rows teach nothing, and 14% teach the model to break off. Do: look at the length distribution, raise the limit if memory allows, otherwise shorten the <b>input</b> and always keep the full answer with EOS. Drop rows whose answer alone is too long. Then count again. Check whether the affected rows belong to one category, because then that category would be missing.`],
    [2, R`Two texts have the piece sets {abc, bcd, cde} and {bcd, cde, def, efg}. Compute $J$. Would you remove one at a threshold of $0.7$?`, R`Shared: 2.`, R`Union: abc, bcd, cde, def, efg $= 5$. $J = 2/5 = 0.4$. No.`],
    [3, R`Your validation score is 97%, and in production 81%. List four possible data causes and one test for each.`, R`What is different between the two worlds?`, R`1. The same customers or duplicates on both sides: compute group overlap and near-duplicates.<br>2. A time shift: score validation messages by month.<br>3. A different template or preprocessing in serving: compare token rows.<br>4. A different mix of cases: compare class shares and lengths. Weight the validation results with the real shares.<br>Also possible: you tried so many settings that the validation set is used up. Use a fresh test set.`],
    [3, R`You want to train on conversations in which only the last assistant answer was checked by experts. Describe labels, attention mask, and one alternative data design.`, R`Read everything, grade one.`, R`Attention mask: 1 for all real tokens. Labels: IDs only for the last assistant answer and its end token, otherwise $-100$. Alternative: turn each conversation into a pair of prompt (everything before) and completion (last answer). In TRL this format scores only the completion by default. Remove conversations whose earlier turns contain harmful or wrong content, because the model is still conditioned on them.`],
    [4, R`Prove that a packed row gives the same loss as separate rows if attention is limited to each example and positions start again at 0. When does the <b>mean</b> still differ?`, R`What does the prediction at a position depend on?`, R`The prediction at a position depends on (a) the visible tokens, (b) their position numbers, (c) the weights. With block attention the visible tokens are exactly those of the same example, and with restarted positions they have the same numbers as alone. So every single token loss is equal, and the <b>sum</b> is equal.<br>The mean differs if the denominators differ. If you first average per row and then over rows, a packed row with many targets counts as much as a row with few. Divide the total sum by the total number of targets (Chapter 6).`],
    [4, R`A dataset has $N$ groups with $k$ rows each. You split <b>rows</b> at random with a test share of $q$. What is the chance that a test row has at least one sibling in training? Compute it for $k = 5$, $q = 0.2$, treating the rows as independent.`, R`Use the opposite event: all siblings are in the test set.`, R`The $k-1$ siblings are all in the test set with probability $q^{k-1}$. So the chance is $1-q^{k-1}$. For $k = 5$: $1-0.2^4 = 1-0.0016 = 99.84\%$. Almost every test row has a known sibling. Even for pairs ($k = 2$) it is $80\%$. This is why groups must be split as a whole.`],
    [4, R`Design a data gate for a tool-using agent with system prompt, user, assistant with tool call, tool result, assistant answer. State what is graded, and name three automatic tests.`, R`Who produces which tokens?`, R`Graded: the tool call by the assistant (name and arguments), its end token, the final answer, its end token. Not graded: system, user, tool definitions, tool results, padding.<br>Tests: (1) Decode all graded tokens and assert that no tool result appears in them. (2) Parse every graded tool call and validate it against the tool’s schema, because a broken call in training teaches broken calls. (3) For each graded span, build the serving row up to that point and check that it equals the beginning of the training row.<br>Also: no secret values in tool results, whole conversations split by user, and rows with failed calls marked on purpose rather than left in by accident.`]
  ]
});
}
