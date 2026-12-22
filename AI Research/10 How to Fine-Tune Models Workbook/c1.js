{
COURSE.push({
  id: 'c1', num: '1', title: 'Why and when to fine-tune', blurb: 'What fine-tuning changes, what it cannot do, and how to find out whether you need it at all.',
  lessons: [
{ id: 'l1', lv: 1, title: 'What a language model does', goal: 'Describe a language model as a next-token predictor with stored numbers.', b: [
 ['p', R`A <b>language model</b> reads some text and predicts what comes next. It works with <b>tokens</b>, which are words or pieces of words. For each possible next token it gives a probability.`],
 ['p', R`Its behaviour is stored in <b>parameters</b> (also called <b>weights</b>): millions or billions of numbers. A long training process on a huge amount of text has already set them. That first process is called <b>pretraining</b>.`],
 ['an', R`Think of a friend who finishes your sentences. After years of listening, they are good at it. The parameters are everything they absorbed on the way.`],
 ['rule', 'Generation is repeated prediction', R`Read the text → get probabilities for the next token → pick one → add it to the text → repeat until an <b>end token</b> appears.`],
 ['ex', 'One prediction', R`The text is “I paid twice for my”. A model gives: order $0.60$, ticket $0.25$, dog $0.01$, everything else $0.14$.`, [
   R`The probabilities add up to $1$: $0.60+0.25+0.01+0.14 = 1$ ✓`,
   R`Picking the largest every time is called <b>greedy</b> decoding. It gives “order”.`,
   R`<b>Sampling</b> picks at random with these probabilities, so “ticket” appears in about one of four tries.`,
   R`The chosen token joins the text, and the model predicts again.`]],
 ['trap', R`Thinking that the model looks facts up in a database. It produces likely text. Often this is also true text, but nothing inside checks it.`],
 ['ck', { k: 'choice', q: R`Where is the behaviour that a model learned stored?`, o: [
   [R`In the prompt`, false, R`The prompt is the input for one request.`],
   [R`In its parameters`, true, R`Training changes these numbers, and they stay the same between requests.`],
   [R`In a table of question and answer pairs`, false, R`There is no such table. Everything is spread over the parameters.`]],
   hint: R`What does training change?`, sol: R`The parameters. This is exactly what fine-tuning will change further.` }]
]},
{ id: 'l2', lv: 1, title: 'Start with a prompt', goal: 'Build a baseline without any training.', b: [
 ['p', R`Our running example: a support team wants to send each message to <code>billing</code>, <code>delivery</code> or <code>account</code>. A customer writes “I paid twice”. The model answers with a kind paragraph about refunds. That is sensible, and useless: the routing program needs one label.`],
 ['p', R`Before changing the model, make the task clear. An exact description of the allowed output is called an <b>output contract</b>.`],
 ['rule', 'The baseline recipe', R`1. State the task and the contract: “Return exactly one of: billing, delivery, account.”<br>2. Add a few examples, such as “I paid twice” → <code>billing</code>.<br>3. Test on messages that are <b>not</b> in the prompt.<br>4. Write down the score. This is your <b>baseline</b>.`],
 ['an', R`Before you send an employee to a six-month course, check whether you ever explained the task clearly.`],
 ['ex', 'Improve in small steps', R`The first prompt says: “What is this message about?”`, [
   R`Problem: any answer is allowed. Add the three labels.`,
   R`Problem: “billing issue” instead of “billing”. Add “Answer with the label only.”`,
   R`Problem: refunds are sometimes sent to account. Add a definition: “billing covers charges, refunds and invoices”, and one example.`,
   R`Test on 100 new messages. If the score is good enough, stop. You saved a training run ✓`]],
 ['trap', R`Testing with the examples from the prompt. The model can copy those. Use fresh messages.`],
 ['ck', { k: 'choice', q: R`A clear prompt with five examples already routes 98% of new messages correctly, and the team needs 95%. What should you do?`, o: [
   [R`Fine-tune anyway, because it is more professional`, false, R`It adds cost and upkeep without a need.`],
   [R`Use the prompt and keep the test set`, true, R`The target is met. The test set will tell you if that changes.`],
   [R`Test on the five examples again`, false, R`These are in the prompt, so the result says nothing new.`]],
   hint: R`Is there a problem left to solve?`, sol: R`The baseline is good enough. Learning this without training is a useful result.` }]
]},
{ id: 'l3', lv: 1, title: 'What fine-tuning changes', goal: 'Say what differs between prompting and fine-tuning.', b: [
 ['p', R`<b>Fine-tuning</b> continues training a pretrained model on data chosen for a narrower task or behaviour. In <b>supervised</b> fine-tuning, each input comes with the response you want.`],
 ['p', R`The model tries to predict that response. A <b>loss</b> measures how badly it did. An <b>optimizer</b> then changes the parameters a little to reduce the loss.`],
 ['rule', 'Input or weights', R`<b>Prompting</b> changes the input of <b>one request</b>. The weights stay the same.<br><b>Fine-tuning</b> changes the <b>stored weights</b>. The effect reaches every later request, without placing all the examples in each prompt.<br>You still need a suitable prompt and an output contract at use time.`],
 ['ex', 'What the training data look like', R`Three examples for the router:<table class="t"><thead><tr><th>Message</th><th>Wanted response</th></tr></thead><tbody><tr><td>I was charged twice for one order.</td><td>billing</td></tr><tr><td>The parcel has not arrived.</td><td>delivery</td></tr><tr><td>My reset link has expired.</td><td>account</td></tr></tbody></table>`, [
   R`Input: the message. Target: the label.`,
   R`The untrained model gives “billing” a probability of, say, $0.2$ for the first message. The loss is high.`,
   R`After an update, the probability rises to, say, $0.25$. Many small updates over many examples push it close to $1$.`,
   R`The hope is that it also works for “You took the money two times”, which is not in the data. That is called <b>generalization</b>, and only a test on new messages can confirm it.`]],
 ['an', R`Prompting is a note on the desk of a temporary worker. Fine-tuning is practice until the habit is there without the note.`],
 ['trap', R`Expecting that fine-tuning guarantees the behaviour. It makes the behaviour more likely. You still have to measure.`],
 ['ck', { k: 'choice', q: R`After fine-tuning on 500 routed messages, what does the model need at use time?`, o: [
   [R`All 500 examples in the prompt`, false, R`Their effect is already in the weights.`],
   [R`The new message, in the same prompt format as in training`, true, R`The weights carry the habit, and the format tells the model which habit to use.`],
   [R`Another training run for each message`, false, R`Training is done once. Afterwards the weights are only used.`]],
   hint: R`Where did the examples go?`, sol: R`The learned behaviour is in the weights. Keep the input format the same as during training.` }]
]},
{ id: 'l4', lv: 2, title: 'Diagnose the failure first', goal: 'Match a failure with the cheapest repair that can fix it.', b: [
 ['p', R`“The model is bad” is not a diagnosis. Collect 30 to 50 real failures, read them, and sort them into groups. Each group has its own repair.`],
 ['rule', 'Three failures from the same application', R`<table class="t"><thead><tr><th>What you see</th><th>Look here first</th></tr></thead><tbody>
<tr><td>Right category, but extra prose around it</td><td>Clearer output instructions, examples, or constrained output</td></tr>
<tr><td>Wrong answer about today’s shipping policy</td><td>Put the current policy into the context, by search or a tool</td></tr>
<tr><td>Keeps confusing refunds with account problems, although the prompt is clear</td><td>Label definitions and examples, then perhaps fine-tuning</td></tr></tbody></table>`],
 ['viz', 'diagnose', 'Choose a failure and compare the suggested first step with your own guess.'],
 ['an', R`A doctor does not prescribe surgery because “it hurts”. First comes the question where and when.`],
 ['ex', 'Sort 40 failures', R`You read 40 failures: 22 have the right label with extra text, 10 use an outdated policy, 8 confuse refunds with account.`, [
   R`Format problem: $22/40 = 55\%$. A better contract may repair more than half in an afternoon.`,
   R`Knowledge problem: $10/40 = 25\%$. Add retrieval of the current policy.`,
   R`Real confusion: $8/40 = 20\%$. Only this part is a candidate for fine-tuning.`,
   R`Do the first two, measure again, and then decide whether the remaining errors justify training.`]],
 ['trap', R`Choosing the tool before reading the failures. “We should fine-tune” is a solution looking for a problem.`],
 ['ck', { k: 'num', q: R`Of 60 failures, 33 are format errors, 15 are missing facts and 12 are true confusions. What percentage could fine-tuning address as its natural job?`, a: 20, l: '%',
   hint: R`Only the true confusions count.`, sol: R`$12/60 = 20\%$. Format errors and missing facts have cheaper repairs.`,
   miss: [[75, R`You included format errors. Try a clearer contract or constrained output for those first.`], [12, R`That is the count. Divide by 60.`]] }]
]},
{ id: 'l5', lv: 2, title: 'Facts belong in the context', goal: 'Decide between retrieval and fine-tuning.', b: [
 ['p', R`<b>Retrieval-augmented generation</b> (RAG) means: search a collection of documents for passages that fit the question, then put them into the prompt. The model answers with the text in front of it.`],
 ['rule', 'Which tool for which need', R`<table class="t"><thead><tr><th>Need</th><th>Retrieval</th><th>Fine-tuning</th></tr></thead><tbody>
<tr><td>Facts that change</td><td>Update a document</td><td>Train again each time</td></tr>
<tr><td>Show the source</td><td>Yes, quote the passage</td><td>No</td></tr>
<tr><td>Different access rights per user</td><td>Filter the documents</td><td>Not possible once it is in the weights</td></tr>
<tr><td>Consistent format, tone or skill</td><td>Weak</td><td>Strong</td></tr>
<tr><td>Short prompts</td><td>No, it adds text</td><td>Yes</td></tr></tbody></table>They solve different problems and work well together.`],
 ['an', R`An open-book exam and a trained skill. You would look up today’s train times. You would not look up how to ride a bicycle.`],
 ['ex', 'Combine them', R`A support assistant must quote the current returns policy in the company’s friendly style.`, [
   R`The policy changes every month, so retrieve it.`,
   R`The style is stable and hard to describe, so it is a candidate for fine-tuning.`,
   R`Training examples should <b>contain retrieved passages</b> in the input, so that the model learns to use them and not to answer from memory.`,
   R`Include examples in which the passage does not contain the answer and the right response is “I could not find this in the policy”.`]],
 ['trap', R`Fine-tuning on a list of new facts and expecting reliable recall. The model may learn some, mix up others, and become more willing to state things it does not know.`],
 ['ck', { k: 'choice', q: R`Prices change every day. Customers ask for them in chat. What do you use?`, o: [
   [R`Fine-tune every night on the new prices`, false, R`Expensive, slow, and recall of exact numbers is not reliable.`],
   [R`Look up the current price with a tool and put it in the context`, true, R`The number is exact, current and can be traced.`],
   [R`A lower temperature`, false, R`This makes output less random. It does not add today’s price.`]],
   hint: R`How long is this fact true?`, sol: R`Fast-changing facts belong in a database or document that the model reads at request time.` }]
]},
{ id: 'l6', lv: 2, title: 'Labels that disagree', goal: 'Compute the lowest loss that is possible when labels conflict.', b: [
 ['p', R`Suppose half of your annotators file refunds under <code>billing</code> and half under <code>account</code>. The same kind of message then has two “correct” answers. No training can satisfy both.`],
 ['rule', 'The best the model can do', R`If identical inputs carry label A with share $q$ and label B with share $1-q$, the lowest average loss comes from predicting exactly these shares:<br>$$L_{\min} = -q\ln q - (1-q)\ln(1-q)$$At $q = 0.5$ this is $\ln 2 = 0.693$, and the model can only guess.`],
 ['an', R`Two teachers mark the same answer, one with a tick and one with a cross. The student cannot learn the rule, because there is none.`],
 ['ex', 'What disagreement costs', R`90% of refund messages are labelled billing and 10% account.`, [
   R`$L_{\min} = -0.9\ln0.9 - 0.1\ln0.1 = 0.095 + 0.230 = 0.325$.`,
   R`No model, however large, gets below $0.325$ on these messages, except by memorizing which individual message got which label.`,
   R`Measured accuracy against these labels stops at 90%, although the model may be “right” every time.`,
   R`Repair: write the rule (“refunds are billing”), relabel, and only then train.`]],
 ['p', R`Test your labels before training. Two people label the same 100 messages independently. If they agree on only 80, the task definition is your first problem.`],
 ['trap', R`Adding more data with the same conflict. A thousand contradictory examples teach the contradiction very thoroughly.`],
 ['ck', { k: 'choice', q: R`Training loss on refund messages stays near $0.69$ while it falls to $0.05$ on all others. What should you check first?`, o: [
   [R`The learning rate`, false, R`It works for all the other messages.`],
   [R`Whether refund messages carry two different labels in about equal numbers`, true, R`$0.69 \approx \ln2$ is precisely the floor for a 50/50 conflict.`],
   [R`Whether the model is too small`, false, R`Size does not resolve a contradiction in the labels.`]],
   hint: R`Which famous number is $0.69$?`, sol: R`$\ln2 = 0.693$ points to a two-way coin flip. Read the refund examples and their labels.` }]
]},
{ id: 'l7', lv: 2, title: 'All weights or a small addition', goal: 'Compare full fine-tuning with adapters.', b: [
 ['p', R`In <b>full fine-tuning</b>, every parameter may change. With an <b>adapter</b>, the original parameters are <b>frozen</b> (they do not change) and a much smaller set of added numbers is trained.`],
 ['rule', 'Trade-offs', R`<table class="t"><thead><tr><th></th><th>Full</th><th>Adapter</th></tr></thead><tbody>
<tr><td>Trainable numbers</td><td>100%</td><td>often below 1–2%</td></tr>
<tr><td>Training memory</td><td>high</td><td>much lower</td></tr>
<tr><td>File per task</td><td>whole model</td><td>small file plus the shared base</td></tr>
<tr><td>Capacity for large changes</td><td>highest</td><td>limited by its size</td></tr>
<tr><td>Risk of losing old skills</td><td>higher</td><td>usually lower, not zero</td></tr></tbody></table>Neither one guarantees that the model learns what you intended.`],
 ['an', R`Full fine-tuning renovates the whole house. An adapter adds one well-placed shelf. For many needs the shelf is enough, and you can take it down again.`],
 ['ex', 'Ten customers, ten styles', R`You have an 8-billion-parameter model at 2 bytes per parameter, and ten customers who each want their own style.`, [
   R`Full: $8\times2 = 16$ GB per customer, so $160$ GB for ten.`,
   R`Adapter with 42 million numbers at 2 bytes: $0.084$ GB per customer, so $0.84$ GB for ten.`,
   R`Plus one shared base of 16 GB: together $16.84$ GB.`,
   R`A new customer adds 84 MB instead of 16 GB.`]],
 ['trap', R`Believing that adapters cannot damage a model. The frozen weights are safe, but the <b>combined</b> behaviour can still get worse. Always test the combination.`],
 ['ck', { k: 'num', q: R`A 7B model uses 2 bytes per parameter. Each of 5 tasks has an adapter of $0.1$ GB. How many GB do the base and all adapters need together?`, a: 14.5, l: 'GB',
   hint: R`One base, five adapters.`, sol: R`$7\cdot2 + 5\cdot0.1 = 14.5$ GB. Five full copies would need 70 GB.`,
   miss: [[70.5, R`The base is shared, so count it once.`], [7.5, R`Each parameter needs 2 bytes, so the base is 14 GB.`]] }]
]},
{ id: 'l8', lv: 2, title: 'Write the small experiment', goal: 'Plan a first fine-tuning test that can give a clear answer.', b: [
 ['p', R`Treat fine-tuning as an experiment with a question, not as an installation. The question: <b>does the adapted model do this task better than the original with its best prompt?</b>`],
 ['rule', 'Plan', R`1. <b>Data:</b> real, representative messages that you are allowed to use, with checked labels.<br>2. <b>Split:</b> training, validation (to choose settings) and test (for the final comparison). Keep messages from one support thread together.<br>3. <b>Compare:</b> original and adapted model on the same test inputs, with recorded prompts and the same output rules.<br>4. <b>Count:</b> valid outputs, correct labels, and correct labels for each category.<br>5. <b>Read</b> the errors, and save examples from before and after.`],
 ['an', R`You would not judge a diet by one photo. You weigh yourself on the same scale, at the same time of day, before and after.`],
 ['ex', 'Set the target first', R`The prompt baseline routes 85 of 100 test messages correctly.`, [
   R`What is good enough? Suppose the team needs 92%.`,
   R`What must not get worse? Account messages, because errors there lock people out.`,
   R`Write: “Ship if the total is at least 92% and account accuracy does not fall.”`,
   R`Check the test size: with only 10 account messages, one error is 10 points. Collect more of them before you decide.`]],
 ['trap', R`Comparing the fine-tuned model with a weak prompt. The original deserves its best prompt, or you only measure your own laziness.`],
 ['ck', { k: 'choice', q: R`Why should all messages of one support thread be in the same split?`, o: [
   [R`To save disk space`, false, R`Size is not the issue.`],
   [R`Because they are nearly the same case, so splitting them would leak answers into the test`, true, R`The model could recognise the thread and not the category.`],
   [R`Because models can only read threads`, false, R`They read any text.`]],
   hint: R`“Package late” and “still no package” can come from one person.`, sol: R`Near-duplicates on both sides make the test too easy.` }]
]},
{ id: 'l9', lv: 3, title: 'A better total can hide a worse part', goal: 'Decide on a model that improved overall and failed in one category.', b: [
 ['p', R`A total score mixes all categories, and the big ones dominate. A <b>slice</b> is one group, for example all account messages. Always look at the slices.`],
 ['ex', 'The case', R`Out of 100 messages the original gets 85 right and the new model 90. Delivery gains 8, billing is unchanged, and account falls from 8/10 to 5/10. Is the new model ready?`, [
   R`Check the arithmetic: $+8 + 0 - 3 = +5$, and $85+5 = 90$ ✓`,
   R`Account accuracy falls from $80\%$ to $50\%$. Half of these customers now reach the wrong team.`,
   R`But only 10 messages were tested. The 95% interval for 5 of 10 is about $24\%$ to $76\%$, so the size of the damage is uncertain.`,
   R`Decision: <b>not ready</b>. Read the three new errors, check their labels, add account examples, and collect a larger account test set.`,
   R`Possible interim solution: use the new model for delivery and billing, and keep the old path for account.`]],
 ['viz', 'slices', 'Move the sliders. Try to raise the total while making account worse, then repair account and watch the total barely move.'],
 ['rule', 'Before you replace a model', R`Report the total <b>and</b> each important slice with its count. State beforehand which slices may not get worse. Compare on the same messages.`],
 ['an', R`A school’s average grade can rise while its smallest class fails. The parents of that class do not care about the average.`],
 ['trap', R`Concluding with certainty from 10 examples, in either direction. “8 to 5” is a warning and a reason to collect more data.`],
 ['ck', { k: 'num', q: R`Slices: A 60 of 70 → 66 of 70, B 25 of 30 → 21 of 30. By how many points does the total accuracy (of 100 messages) change?`, a: 2,
   hint: R`Add the gains and the losses.`, sol: R`$+6-4 = +2$ points: $85 \to 87$. Meanwhile B falls from $83\%$ to $70\%$.`,
   miss: [[6, R`You counted only the gain in A. B lost 4.`], [10, R`The loss in B must be subtracted, not added.`]] }]
]},
{ id: 'l10', lv: 3, title: 'Does it pay', goal: 'Compute when the savings cover the cost of fine-tuning.', b: [
 ['p', R`Fine-tuning can shorten prompts or let a smaller model do the job. It also costs money once (data, training, evaluation) and again later (hosting, updates).`],
 ['rule', 'Break-even', R`$$\text{requests to break even} = \frac{\text{one-time cost}}{\text{cost per request before} - \text{cost per request after}}$$If the cost per request does not fall, it never pays through savings. It may still pay through better quality.`],
 ['ex', 'A shorter prompt', R`The prompt carries 1,500 tokens of examples that fine-tuning would make unnecessary. Input costs 0.40 per million tokens (an invented price). Preparing and training costs 900 in total.`, [
   R`Saving per request: $1500\cdot0.40/10^6 = 0.0006$.`,
   R`Break-even: $900/0.0006 = 1{,}500{,}000$ requests.`,
   R`At 5,000 requests per day that takes 300 days. The task or the base model may well change before then.`,
   R`Also check alternatives: prompt caching makes repeated prompt text cheaper, and it may remove most of this saving without any training.`]],
 ['an', R`Buying a coffee machine makes sense if you drink coffee every day. For two cups a year, go to the café.`],
 ['trap', R`Counting only the GPU bill. Labelling, evaluation and yearly maintenance usually cost more than the training run.`],
 ['ck', { k: 'num', q: R`One-time cost 1,200. Each request becomes 0.002 cheaper. After how many <b>thousand</b> requests do you break even?`, a: 600,
   hint: R`$1200/0.002$.`, sol: R`$1200/0.002 = 600{,}000$ requests, so $600$ thousand.`,
   miss: [[600000, R`Right number of requests. The question asks for thousands.`], [2.4, R`You multiplied. Divide the cost by the saving per request.`]] }]
]}
  ],
  practice: [
    [1, R`Explain to a colleague the difference between pretraining, fine-tuning and prompting, with one sentence each.`, R`Say what changes in each: weights or input.`, R`<b>Pretraining</b> sets all the weights from a huge general text collection. <b>Fine-tuning</b> continues from those weights with selected examples, so that a narrower behaviour becomes stronger. <b>Prompting</b> leaves the weights alone and changes only the text of the current request.`],
    [1, R`Write an output contract for a model that extracts the order number and the problem type from a message.`, R`Name the format, the fields, the allowed values, and what to do if something is missing.`, R`“Return one JSON object with exactly two keys. <code>order</code> is a string of digits, or null if the message has no order number. <code>problem</code> is one of: late, damaged, wrong_item, other. Return nothing else.” The rule for missing values matters most, because otherwise the model will invent a number.`],
    [2, R`For each failure choose a first step: (a) invents a phone number that is not in the text, (b) writes long answers when you want two sentences, (c) does not know a product launched last week, (d) labels sarcastic praise as positive in 40% of cases, despite examples.`, R`Format, facts, or real confusion?`, R`(a) Add a rule for missing values and examples with null, then validate against the source text. (b) Set the length in the contract and show examples. (c) Retrieval of product data. (d) Real confusion. Define how to label sarcasm, check whether people agree, collect varied examples, then consider fine-tuning.`],
    [2, R`Labels conflict: 70% of a message type say A, 30% say B. What is the lowest possible average loss, and the highest expected accuracy against such labels?`, R`Use the formula from Lesson 6.`, R`$L_{\min} = -0.7\ln0.7-0.3\ln0.3 = 0.250+0.361 = 0.611$. Always answering A gives an accuracy of $70\%$, which is the best possible on new messages of this type. The repair is a written rule, not a larger model.`],
    [2, R`An 8B model at 2 bytes per parameter serves 40 customers. Compare the storage of 40 full copies with one base and 40 adapters of 84 MB.`, R`Multiply and add.`, R`Full: $40\cdot16 = 640$ GB. Adapters: $16+40\cdot0.084 = 16+3.36 = 19.36$ GB. That is about 33 times less.`],
    [3, R`A team reports: “Fine-tuning raised accuracy from 71% to 90%.” The 71% came from the prompt “Classify this.” List four questions to ask before you believe that fine-tuning was needed.`, R`Which prompt, which test, which slices, which noise?`, R`1. What does the original model score with the label definitions, a contract and examples? 2. Were both tested on the same new messages, split by thread? 3. How many test messages were there, and what are the results per category? 4. Was the test set used to choose settings? Also ask: how much of the gain comes from valid format alone? Constrained output might have delivered that part for free.`],
    [3, R`Give an example where fine-tuning <b>and</b> retrieval are both needed, and describe one training example.`, R`Stable skill plus changing facts.`, R`A medical-coding assistant must follow a strict output style (stable) and use the current code catalogue (changes yearly). One training example: the input holds the instruction, a clinical note, and five retrieved catalogue entries of which one fits. The target is the correct entry in the required format with the quoted evidence. Add examples in which no entry fits and the target says so. Then the model learns to rely on the passages, and next year you only exchange the catalogue.`],
    [4, R`Show that predicting the label shares minimizes the average loss: minimize $-q\ln p-(1-q)\ln(1-p)$ over $p$.`, R`Take the derivative with respect to $p$.`, R`$f(p) = -q\ln p-(1-q)\ln(1-p)$. Derivative: $f'(p) = -\frac qp+\frac{1-q}{1-p}$. Setting it to zero gives $q(1-p) = (1-q)p$, so $p = q$.<br>Second derivative: $\frac q{p^2}+\frac{1-q}{(1-p)^2} \gt 0$, so it is a minimum. The value there is the entropy of the labels. Hence a loss at this floor means that the labels, not the model, are the limit.`],
    [4, R`Total accuracy goes up although accuracy falls in <b>every</b> category. Construct such a case and say which design rule prevents it.`, R`Change the mix of categories between the two measurements.`, R`Before: 50 easy messages (90% right, 45) and 50 hard ones (50% right, 25). Total $70\%$.<br>After, on a <b>different</b> test set: 90 easy (88% right, 79.2) and 10 hard (48% right, 4.8). Total $84\%$.<br>Both categories fell by 2 points, and the total rose by 14. This is Simpson’s paradox. The rule: compare both models on the <b>same</b> test messages, and report slices with their counts.`]
  ]
});
}
