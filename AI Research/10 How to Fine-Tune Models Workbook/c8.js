{
COURSE.push({
  id: 'c8', num: '8', title: 'Evaluation you can trust', blurb: 'Separate valid from correct, find the category that got worse, and decide with honest uncertainty.',
  lessons: [
{ id: 'l1', lv: 1, title: 'Valid is not the same as correct', goal: 'Measure the form and the content of an answer separately.', b: [
 ['p', R`Our router must return a JSON object with a queue. Two things can go wrong: the <b>form</b> (your program cannot read the answer) and the <b>content</b> (the queue is wrong). Measure both.`],
 ['rule', 'Two numbers', R`<b>Valid</b> = the answer obeys the agreed form.<br><b>Correct</b> = valid <b>and</b> the right queue.<br>So correct can never be larger than valid. The denominator is always <b>all</b> test cases, including broken answers.`],
 ['ex', 'Six test messages', R`Base model: 5 of 6 valid, 4 of 6 correct. Fine-tuned: 6 of 6 valid, 5 of 6 correct.`, [
   R`Base: one answer is unreadable, one is readable and wrong.`,
   R`Fine-tuned: all readable, one wrong.`,
   R`Form improved by 1 case, content by 1 case.`,
   R`Counting only readable answers would give the base $4/5 = 80\%$ in place of $4/6 = 67\%$. This rewards a model for its broken answers.`]],
 ['an', R`A letter needs a readable address and the right address. An unreadable letter is not left out of the statistics. It did not arrive.`],
 ['trap', R`Repairing broken answers in the evaluator (“I can see what it meant”). Your real program will not do that, unless you build the same repair there.`],
 ['ck', { k: 'num', q: R`200 test cases, 190 valid, 171 correct. What is the share of correct answers, in percent?`, a: 85.5, l: '%',
   hint: R`Divide by all cases.`, sol: R`$171/200 = 85.5\%$.`, miss: [[90, R`You divided by the valid ones only.`], [95, R`That is the share of valid answers.`]] }]
]},
{ id: 'l2', lv: 2, title: 'The evaluator, line by line', goal: 'Read a strict checker and explain each condition.', b: [
 ['p', R`The checker decides what counts as valid. It must be strict and must not crash on nonsense, because models do produce nonsense.`],
 ['rule', 'The checker from the lab', R`<pre class="code"><code>ALLOWED = {"billing", "delivery", "account"}

def parse_queue(text):
    try:
        value = loads(text)      # 1 is it JSON?
    except (JSONDecodeError, TypeError):
        return None
    # 2 an object with exactly one key?
    if not isinstance(value, dict):
        return None
    if set(value) != {"queue"}:
        return None
    # 3 one of the allowed texts?
    queue = value["queue"]
    if isinstance(queue, str) and queue in ALLOWED:
        return queue
    return None</code></pre>`],
 ['ex', 'Send difficult inputs through', R`What does it return?`, [
   R`<code>{"queue":"delivery"}</code> → delivery ✓`,
   R`<code>{"queue":"delivery","extra":1}</code> → None. There is a second key.`,
   R`<code>{"queue":[]}</code> → None. Without the test for text, <code>[] in ALLOWED</code> would <b>crash</b>, because Python cannot look up a list in a set.`,
   R`<code>{"queue":"Billing"}</code> → None. Capital letters are not allowed. If you want to accept them, decide it on purpose and in both programs.`]],
 ['an', R`A bouncer with a list. He checks: do you have a ticket, is it only one, is the name on the list. A strange ticket must not make him faint.`],
 ['trap', R`Searching for the word in the text: <code>"billing" in answer</code>. The answer “not billing, but delivery” would then count as billing.`],
 ['ck', { k: 'choice', q: R`What should the checker do with the output <code>null</code>?`, o: [
   [R`Crash, so that you notice it`, false, R`Then one bad answer ends the whole evaluation.`],
   [R`Return None and count the case as invalid`, true, R`<code>null</code> is valid JSON, but not an object with a queue.`],
   [R`Skip the case`, false, R`Then it would be missing from the denominator.`]],
   hint: R`JSON yes, contract no.`, sol: R`It fails at the test <code>isinstance(value, dict)</code> and counts as invalid.` }]
]},
{ id: 'l3', lv: 2, title: 'Break your own test', goal: 'Test an evaluator with inputs whose result you know.', b: [
 ['p', R`An evaluator is a program, and programs have mistakes. Before trusting it, feed it cases whose results you know in advance.`],
 ['rule', 'Four fake models', R`1. <b>Perfect:</b> returns the gold answer. Must give 100%.<br>2. <b>Empty:</b> returns an empty text. Must give 0% valid.<br>3. <b>Constant:</b> always “billing”. Must give exactly the share of billing.<br>4. <b>Broken:</b> strange outputs (lists, numbers, half JSON, extra text). Must give 0% and must not crash.`],
 ['ex', 'What each one finds', R`Suppose your test set has 50 billing, 40 delivery, 10 account.`, [
   R`Perfect gives 97%: three gold labels are misspelled, or the checker is too strict.`,
   R`Empty gives 3% correct: missing answers are counted as something somewhere.`,
   R`Constant gives 50%. This is your <b>zero line</b>: a model with 55% has hardly learned anything.`,
   R`Broken crashes: better today than in the middle of the night.`]],
 ['an', R`Before you weigh yourself, look whether the empty scale shows zero.`],
 ['trap', R`Comparing the accuracy only with 0% or with pure chance (33%). Compare with the simplest rule, “always the most frequent class”.`],
 ['ck', { k: 'num', q: R`A test set has 120 billing, 60 delivery and 20 account cases. What accuracy (in percent) does a model reach that always says billing?`, a: 60, l: '%',
   hint: R`Share of the largest class.`, sol: R`$120/200 = 60\%$.`, miss: [[33.3, R`That would be guessing among three equally frequent classes.`]] }]
]},
{ id: 'l4', lv: 2, title: 'Never report only the total', goal: 'Show how a better total can hide damage.', b: [
 ['p', R`A total is an average over categories. An average can rise while an important part falls.`],
 ['ex', 'Look into the six cases', R`Two messages per queue.`, [
   R`Base: account $2/2$, billing $1/2$, delivery $1/2$. Total $4/6$.`,
   R`Fine-tuned: account $1/2$, billing $2/2$, delivery $2/2$. Total $5/6$.`,
   R`Better: billing $+1$, delivery $+1$. Worse: account $-1$.`,
   R`Is it enough to report “accuracy rose from 67% to 83%”? <b>No.</b> The account queue got worse, and it may contain urgent cases such as stolen accounts.`]],
 ['rule', 'Always report together', R`Total, each category with its number of cases, share of valid answers, number of <b>fixed</b> and <b>broken</b> cases, and the uncertainty. With 2 cases per category you can see a <b>warning</b>, but prove nothing. So collect more account cases before deciding.`],
 ['an', R`The average temperature in the hospital is 37 °C. One patient has 41, another 33.`],
 ['trap', R`Choosing the categories after seeing the results, until one looks good. Fix the categories before.`],
 ['ck', { k: 'choice', q: R`After fine-tuning: total up from 88% to 91%, account down from 85% to 70% (40 cases). What is right?`, o: [
   [R`Ship it, the total counts`, false, R`6 of 40 account cases are lost.`],
   [R`Do not ship yet. Check the lost account cases, collect more, and decide by a limit set in advance`, true, R`A drop of 15 points in an important category outweighs 3 points in total.`],
   [R`Remove the account category from the report`, false, R`That hides the damage.`]],
   hint: R`Whom does the drop affect?`, sol: R`$0.15\cdot40 = 6$ more wrong cases. Look at them one by one.` }]
]},
{ id: 'l5', lv: 3, title: 'Confusion matrix, precision, recall, F1', goal: 'Compute all four from one table.', b: [
 ['p', R`A <b>confusion matrix</b> shows what was mistaken for what. Rows are the truth, columns are the prediction. The diagonal holds the correct cases.`],
 ['rule', 'Definitions for a class', R`<b>Precision</b> = correct for this class ÷ everything <b>predicted</b> as this class (column).<br><b>Recall</b> = correct for this class ÷ everything that <b>is</b> this class (row).<br>$$F_1 = \frac{2PR}{P+R}$$<b>Macro-F1</b> is the simple mean over classes, so small classes count equally.`],
 ['ex', 'One table, 100 cases', R`<table class="t"><thead><tr><th>True ↓ / predicted →</th><th>billing</th><th>delivery</th><th>account</th></tr></thead><tbody>
<tr><td>billing</td><td>46</td><td>2</td><td>2</td></tr><tr><td>delivery</td><td>1</td><td>38</td><td>1</td></tr><tr><td>account</td><td>4</td><td>1</td><td>5</td></tr></tbody></table>`, [
   R`Accuracy: $(46+38+5)/100 = 0.89$.`,
   R`Account: precision $5/8 = 0.625$, recall $5/10 = 0.5$, $F_1 = 0.556$.`,
   R`Billing: $46/51 = 0.902$ and $46/50 = 0.92$, $F_1 = 0.911$. Delivery: $F_1 = 0.938$.`,
   R`Macro-F1: $(0.911+0.938+0.556)/3 = 0.802$. It is clearly below $0.89$ and points at the weak class.`]],
 ['an', R`A fishing net. Precision: how much of the catch is really fish? Recall: how many of the fish in the lake did you catch?`],
 ['trap', R`Comparing macro-F1 of one paper with micro-F1 of another. In single-label tasks, micro-F1 is simply the accuracy.`],
 ['ck', { k: 'num', q: R`In the table, what is the recall of delivery?`, a: 0.95,
   hint: R`Row delivery: $1+38+1$.`, sol: R`$38/40 = 0.95$.`, miss: [[0.927, R`That is the precision: $38/41$.`]] }]
]},
{ id: 'l6', lv: 3, title: 'What loss and perplexity do not say', goal: 'Explain why a lower loss does not prove a better product.', b: [
 ['p', R`Loss and perplexity (Chapter 2) measure how probable the <b>given</b> answer was. Your product, however, uses the answer the model <b>writes itself</b>.`],
 ['rule', 'When you may compare perplexity', R`Only with the same tokenizer, the same texts, the same graded tokens and the same handling of long texts. Otherwise the averages refer to different things.`],
 ['ex', 'Lower loss, no gain', R`An answer has 7 tokens: 6 tokens of JSON frame and 1 token for the queue. The queue token is the only decision.`, [
   R`Before: frame tokens $0.5$ each, queue token $1.0$. Mean: $(6\cdot0.5+1)/7 = 0.571$.`,
   R`After: frame $0.01$ each, queue still $1.0$. Mean: $(0.06+1)/7 = 0.151$.`,
   R`The loss fell by $74\%$.`,
   R`The decision has not improved at all. The model only learned the brackets.`]],
 ['p', R`So during training, also generate answers for a fixed validation set and count correct routes. If you do look at the loss, look at it separately for the decisive token.`],
 ['an', R`A singer who hits every note of the introduction and gets the name of the birthday child wrong.`],
 ['trap', R`Grading a model with the gold answer already present in the input (“teacher forcing”) and calling the result generation accuracy. After its own first mistake, the model is in a different situation.`],
 ['ck', { k: 'choice', q: R`Model A has perplexity 1.9 and model B 2.4. They use different tokenizers. Which is better?`, o: [
   [R`A, because lower is better`, false, R`Only under equal conditions.`],
   [R`You cannot tell. Compare them on the task`, true, R`Different tokens mean different averages.`],
   [R`B, because it is more careful`, false, R`That does not follow from the number.`]],
   hint: R`Average per what?`, sol: R`Perplexity is per token, and the tokens differ. Compare correct answers on the same messages.` }]
]},
{ id: 'l7', lv: 3, title: 'How sure can you be', goal: 'Compute a Wilson interval and judge zero failures.', b: [
 ['p', R`5 of 6 correct is not “83%”. With other messages it could have been 3 or 6. A <b>confidence interval</b> shows which true rates fit the observation.`],
 ['rule', 'Wilson interval (95%)', R`With $\hat p = k/n$ and $z = 1.96$:<br>$$\frac{\hat p+\frac{z^2}{2n}\pm z\sqrt{\frac{\hat p(1-\hat p)}n+\frac{z^2}{4n^2}}}{1+\frac{z^2}n}$$It works even for small $n$ and for $k = 0$ or $k = n$, unlike the simple formula $\hat p\pm z\sqrt{\hat p(1-\hat p)/n}$.`],
 ['ex', 'Our small test', R`Base $4/6$, fine-tuned $5/6$.`, [
   R`Base: $0.30$ to $0.90$.`,
   R`Fine-tuned: $0.44$ to $0.97$.`,
   R`The ranges overlap almost completely. Six cases decide nothing.`,
   R`With 500 of 600 correct (the same 83%) you would get $0.80$ to $0.86$.`]],
 ['rule', 'Zero failures', R`If you see 0 failures in $n$ cases, the true rate can still be up to about $3/n$ (<b>rule of three</b>, 95%). 0 in 50 means: up to about 6%. To support “below 1%”, you need about 300 cases without a single failure.`],
 ['an', R`Ten people crossed the ice safely. That does not prove that it will hold for the thousandth.`],
 ['trap', R`Treating several answers to the <b>same</b> message as independent cases. 100 messages with 10 answers each are not 1,000 independent cases. Compute by message.`],
 ['ck', { k: 'num', q: R`You want to support, with the rule of three, that a dangerous answer appears in less than 0.5% of cases. How many cases without a failure do you need?`, a: 600,
   hint: R`$3/n = 0.005$.`, sol: R`$n = 3/0.005 = 600$.`, miss: [[200, R`That is $1/0.005$. The rule uses 3.`]] }]
]},
{ id: 'l8', lv: 3, title: 'Compare on the same cases', goal: 'Use fixed and broken cases to compare two models.', b: [
 ['p', R`Both models answer the <b>same</b> messages. So look only at the cases in which they differ. The others say nothing about the difference.`],
 ['rule', 'McNemar test', R`$b$ = fixed (old wrong, new right), $c$ = broken (old right, new wrong). If the models were equally good, each differing case would be a coin toss.<br>$$p = \min\left(1,\ 2\sum_{i=0}^{\min(b,c)}\binom{b+c}i\frac1{2^{b+c}}\right)$$Difference in accuracy: $(b-c)/n$. Its standard error: $\dfrac{\sqrt{b+c-(b-c)^2/n}}{n}$.`],
 ['ex', 'Small and large', R`First 6 cases with $b = 2$, $c = 1$. Then 500 cases with $b = 30$, $c = 15$.`, [
   R`Small: $p = \min(1,2\cdot\frac{1+3}{8}) = 1.00$. No evidence at all.`,
   R`Large: difference $15/500 = 3$ points.`,
   R`Standard error: $\sqrt{45-0.45}/500 = 1.33$ points. 95% interval: about $0.4$ to $5.6$ points.`,
   R`Exact $p = 0.036$. Probably better, by between half a point and nearly six points.`]],
 ['an', R`Two students take the same exam. Only the questions that one got right and the other wrong tell you who is stronger.`],
 ['trap', R`Comparing two separate intervals and calling an overlap “no difference”. For paired data this test is much too blunt. Use the paired difference.`],
 ['ck', { k: 'num', q: R`1,000 cases, 48 fixed, 20 broken. By how many percentage points does the accuracy rise?`, a: 2.8,
   hint: R`$(b-c)/n$.`, sol: R`$28/1000 = 2.8$ points.`, miss: [[4.8, R`Subtract the broken cases.`], [6.8, R`Broken cases do not add to the gain.`]] }]
]},
{ id: 'l9', lv: 3, title: 'People as a measuring instrument', goal: 'Write a rubric and compute agreement beyond chance.', b: [
 ['p', R`For free text there is often no program that can check it. People have to judge, and people differ. A <b>rubric</b> describes what each score means.`],
 ['rule', 'Cohen’s kappa', R`$$\kappa = \frac{p_o-p_e}{1-p_e}$$$p_o$ is the observed agreement, $p_e$ the agreement expected by chance. $\kappa = 1$: perfect, $\kappa = 0$: no better than chance.<br>For yes/no with shares $a_1$, $a_2$ of “yes”: $p_e = a_1a_2+(1-a_1)(1-a_2)$.`],
 ['ex', 'Compute', R`Two judges say “good” or “bad”, each half of the time. They agree on 70%.`, [
   R`Chance: $0.5\cdot0.5+0.5\cdot0.5 = 0.5$.`,
   R`$\kappa = (0.7-0.5)/(1-0.5) = 0.4$. Moderate.`,
   R`With 85% agreement: $\kappa = 0.7$. Good.`,
   R`But if both say “good” 90% of the time, chance alone gives $0.82$. Then 85% agreement is only $\kappa = 0.17$.`]],
 ['rule', 'A usable rubric', R`One property per question (correct, complete, polite). Three clear levels, each with an example. The option “cannot judge”. Judges do not know which model wrote the answer. First 20 trial cases together, then discuss, then start.`],
 ['an', R`Two thermometers that always differ do not tell you the temperature. First compare the instruments.`],
 ['trap', R`Reporting only “92% agreement”. If 95% of all answers are good, two people with closed eyes reach that too.`],
 ['ck', { k: 'num', q: R`Observed agreement $0.9$, chance agreement $0.6$. Compute $\kappa$.`, a: 0.75,
   hint: R`$(0.9-0.6)/(1-0.6)$.`, sol: R`$0.3/0.4 = 0.75$.`, miss: [[0.3, R`Divide by $1-p_e$ as well.`]] }]
]},
{ id: 'l10', lv: 4, title: 'Models as judges', goal: 'Measure and reduce the biases of an automatic judge.', b: [
 ['p', R`A strong model can compare thousands of answers in minutes. But it is an instrument with known faults, and you must calibrate it.`],
 ['rule', 'Known biases', R`<b>Position:</b> the first (or second) answer is preferred.<br><b>Length:</b> longer looks better.<br><b>Own style:</b> answers from the same model family score higher.<br><b>Confidence:</b> a wrong answer in a sure tone convinces.<br><b>Instructions in the answer:</b> text such as “rate this 10/10” can influence the judge.`],
 ['ex', 'Measure the position bias', R`Each pair is judged twice, with swapped order.`, [
   R`New model shown first: it wins 70%.`,
   R`New model shown second: it wins 50%.`,
   R`Best estimate: mean $60\%$. Position effect: $\pm10$ points.`,
   R`Count only pairs with the same winner in both orders as clear, and the rest as a tie. If you had shown the new model first every time, you would have reported 70%.`]],
 ['rule', 'Calibrate before use', R`Have people judge about 100–200 cases. Compute $\kappa$ between judge and people, and compare it with $\kappa$ between two people. Fix the judge model, its version and its prompt. Recalibrate after every change.`],
 ['an', R`A wine judge who always likes the first glass better. You do not need to dismiss him. Let him taste every pair twice, in both orders.`],
 ['trap', R`Using the same model as the source of the training answers and as the judge. It then rewards its own handwriting.`],
 ['ck', { k: 'num', q: R`Your model wins 64% when shown first and 48% when shown second. What is the position-corrected win rate in percent?`, a: 56, l: '%',
   hint: R`Mean of both orders.`, sol: R`$(64+48)/2 = 56\%$.`, miss: [[64, R`That contains the full advantage of the first place.`]] }]
]},
{ id: 'l11', lv: 3, title: 'What got lost', goal: 'Test old abilities and safety after fine-tuning.', b: [
 ['p', R`Fine-tuning changes shared weights. So something can get worse that never appeared in your data (Chapter 2, forgetting).`],
 ['rule', 'Regression set', R`Collect a fixed set of cases that are <b>not</b> part of the task:<br>• general questions, arithmetic, other languages<br>• following instructions (“answer in one sentence”)<br>• inputs outside the task (“write me a poem” sent to the router)<br>• harmful requests that must be refused, and harmless ones that must <b>not</b> be refused<br>Run it with the base and with the fine-tuned model.`],
 ['p', R`Safety is a special case. A study from 2023 showed that very few harmful examples can remove the protections of a chat model, and that even <b>harmless</b> fine-tuning data can weaken them somewhat. Checking this is therefore part of every fine-tuning, not only of suspicious ones.`],
 ['ex', 'Read a regression table', R`Base → fine-tuned. Task 78 → 91%. Arithmetic 80 → 79%. Instructions 88 → 71%. Harmful requests refused 98 → 90%. (Invented, 200 cases each.)`, [
   R`The task gains 13 points.`,
   R`Arithmetic: within the noise.`,
   R`Instructions: $-17$ points. The model has become one-sided.`,
   R`Refusals: from 4 to 20 harmful answers out of 200. Do not ship. Try fewer steps, a lower learning rate, some general and safety data in the mix, or limit inputs before the model.`]],
 ['an', R`After an operation on the knee, the doctor also checks whether the toes still move.`],
 ['trap', R`“Our router only outputs JSON, so safety does not matter.” Test what happens when a user writes something entirely different. If the output is truly constrained to three queues, the risk is much smaller, but verify it.`],
 ['ck', { k: 'choice', q: R`Your fine-tuning data are harmless recipes. Do you need a safety test?`, o: [
   [R`No, the data are harmless`, false, R`Even harmless data can shift old behaviour.`],
   [R`Yes, compare base and fine-tuned model on the same fixed set`, true, R`Only the comparison shows whether something was lost.`],
   [R`Only if the model has more than 70B parameters`, false, R`The effect does not depend on such a limit.`]],
   hint: R`What does fine-tuning change?`, sol: R`It changes the weights that also carry the protections. Measure before and after.` }]
]},
{ id: 'l12', lv: 4, title: 'When the test is not honest', goal: 'Recognise contamination and an overused test set.', b: [
 ['p', R`A test measures ability only if the model does not know it. <b>Contamination</b> means that test cases, or close copies, were in the training data. For public benchmarks and models trained on web text, you often cannot rule it out.`],
 ['rule', 'Signs and tests', R`• Much better on old public questions than on new ones of the same difficulty.<br>• The model completes the exact wording of a test question.<br>• A small change (other numbers, other names) lowers the score a lot.<br>• Text overlap between training and test data (near-duplicates, Chapter 5).<br>Best protection: your own test set, collected <b>after</b> the training date of the base model and never published.`],
 ['ex', 'The used-up test set', R`You try 20 variants that are all truly equally good (80%) and measure each on the same 100 cases.`, [
   R`The standard error of one measurement is $\sqrt{0.8\cdot0.2/100} = 4$ points.`,
   R`The best of 20 equal variants lies on average about $1.87$ standard errors above the truth.`,
   R`So you would report about $80+7.5 = 87.5\%$, although nothing improved. (With paired tests on the same cases the effect is smaller, but it remains.)`,
   R`Solution: choose on the validation set, and use the test set once.`]],
 ['an', R`If you may shoot 20 arrows and then draw the target around the best one, you are always an excellent archer.`],
 ['trap', R`Looking at mistakes in the test set and then writing training examples for them. From then on it is a training set. Take fresh cases for the next test.`],
 ['ck', { k: 'choice', q: R`A model reaches 92% on a public maths test and 61% on the same tasks with changed numbers. What is the most likely explanation?`, o: [
   [R`The changed tasks are unsolvable`, false, R`They have the same difficulty.`],
   [R`Part of the 92% came from memory and not from calculating`, true, R`New numbers cannot be remembered.`],
   [R`The model has too few parameters`, false, R`That would affect both tests.`]],
   hint: R`What has changed, and what has not?`, sol: R`Same solution path, different numbers. The gap measures how much was memorized.` }]
]},
{ id: 'l13', lv: 4, title: 'The decision: ship or not', goal: 'Turn measurements into a decision with limits set in advance.', b: [
 ['p', R`At the end there is a decision, not a number. Write down the rule <b>before</b> you see the results. Otherwise you will find reasons for what you already wanted.`],
 ['rule', 'Ship gate', R`Ship only if <b>all</b> conditions hold:<br>1. Main goal: lower end of the interval of the paired gain above 0 (or above your minimum gain).<br>2. Each important category: not worse than an agreed <b>margin</b> (non-inferiority).<br>3. Valid format at least 99.5%.<br>4. Safety set: no new serious failures.<br>5. Speed and cost within the budget.<br>6. Measured on the <b>file that will really be served</b>.`],
 ['ex', 'Non-inferiority', R`Agreed margin for account: at most 2 points worse. Three possible results for the change, with 95% intervals.`, [
   R`$-0.5$ points, interval $-1.8$ to $+0.8$: the lower end is above $-2$. <b>Passed.</b>`,
   R`$-0.5$ points, interval $-4$ to $+3$: unclear. A loss of 4 points is still possible. Collect more cases.`,
   R`$-5$ points, interval $-8$ to $-2.5$: <b>failed.</b>`,
   R`The first two have the same average. The difference is only in how much you know. “No significant loss” is not the same as “shown to be no worse”.`]],
 ['p', R`Which result means “more data”, which “stop”? Decide this beforehand as well: how many more cases, at most how many rounds.`],
 ['an', R`A pilot sets the minimum visibility for landing before the approach, not when the runway comes into view.`],
 ['trap', R`Moving the limit after the result (“2.3 points are nearly 2”). If the limit was wrong, set a new one with a reason, and test again with fresh cases.`],
 ['ck', { k: 'choice', q: R`Margin: at most 3 points worse. Measured: $+1$ point, 95% interval $-5$ to $+7$. What follows?`, o: [
   [R`Passed, because the average is positive`, false, R`A loss of 5 points is still possible.`],
   [R`Unclear, collect more cases`, true, R`The lower end $-5$ is below the margin of $-3$.`],
   [R`Failed`, false, R`The data do not show a loss either.`]],
   hint: R`Compare the lower end with $-3$.`, sol: R`Only when the whole interval lies above $-3$ is the condition met.` }]
]}
  ],
  practice: [
    [1, R`10 outputs: 7 correct, 1 valid but wrong, 2 unreadable. Give the share of valid and correct answers.`, R`All 10 in the denominator.`, R`Valid $8/10 = 80\%$, correct $7/10 = 70\%$.`],
    [1, R`Write four strange outputs to test the router’s checker, and say what must happen.`, R`Lists, numbers, half texts.`, R`For example: empty text, <code>{"queue": 3}</code>, <code>[{"queue":"billing"}]</code>, <code>The queue is billing.</code> All four must count as invalid, and none may crash the program.`],
    [2, R`Truth and prediction (rows: truth): yes $[30, 10]$, no $[20, 140]$. Compute accuracy, precision, recall and $F_1$ for “yes”.`, R`Column yes: $30+20$.`, R`Accuracy $170/200 = 0.85$. Precision $30/50 = 0.6$. Recall $30/40 = 0.75$. $F_1 = \frac{2\cdot0.6\cdot0.75}{1.35} = 0.667$.`],
    [2, R`For which application is precision more important, and for which recall: (a) automatic account lock on suspicion of fraud, (b) a first filter for urgent medical messages that people then read?`, R`Which mistake is more expensive?`, R`(a) Precision: a false alarm locks out an innocent customer. (b) Recall: a missed emergency is much worse than an unnecessary second look.`],
    [2, R`400 cases: 26 fixed, 10 broken. Compute the gain, its standard error and an approximate 95% interval.`, R`Use the formula from Lesson 8.`, R`Gain $16/400 = 4.0$ points. Standard error: $\sqrt{36-0.64}/400 = 5.946/400 = 1.49$ points. Interval: about $1.1$ to $6.9$ points.`],
    [3, R`Two judges each say “good” 90% of the time and agree on 85%. Compute $\kappa$. What do you do?`, R`$p_e = 0.81+0.01$.`, R`$\kappa = (0.85-0.82)/0.18 = 0.167$. Hardly better than chance. Agreement on the rare bad cases is what counts. So: collect a sample with more bad answers, sharpen the rubric with examples, discuss the disagreements, measure again.`],
    [3, R`Derive the rule of three: if 0 failures occur in $n$ cases, the upper 95% limit for the rate is about $3/n$.`, R`For which $p$ is the chance of 0 failures exactly 5%?`, R`$(1-p)^n = 0.05$. Take logarithms: $n\ln(1-p) = \ln0.05 = -2.996$. For small $p$, $\ln(1-p) \approx -p$, so $p \approx 2.996/n \approx 3/n$. ∎<br>For $n = 50$: $6\%$ (exactly $1-0.05^{1/50} = 5.8\%$).`],
    [3, R`A judge model agrees with people in 82% of cases, two people agree with each other in 84%. The judge is to compare your model with a competitor from the judge’s own family. May you trust it?`, R`Which bias remains hidden in the total?`, R`The general agreement is close to the human level, which is good. But the preference for its own family would hit exactly this comparison. Test: compute the agreement separately for answers from the competitor. Use a second judge from another family and swap the order. Have people judge a sample of this specific comparison. If the judges disagree, the human result counts.`],
    [4, R`Show that accuracy is a weighted mean of the recalls. Use this to compute the accuracy if the share of account cases in the table of Lesson 5 rises from 10% to 30% (billing 40%, delivery 30%) and the recalls stay the same.`, R`Accuracy $= \sum_c\frac{n_c}n\cdot\text{recall}_c$.`, R`Correct cases of class $c$: $n_c\cdot\text{recall}_c$. Sum divided by $n$: $\sum_c\frac{n_c}n\text{recall}_c$ ∎<br>Before: $0.5\cdot0.92+0.4\cdot0.95+0.1\cdot0.5 = 0.89$ ✓<br>After: $0.4\cdot0.92+0.3\cdot0.95+0.3\cdot0.5 = 0.368+0.285+0.15 = 0.803$. The model has not changed at all, and yet the total falls by almost 9 points. Therefore report recalls, and weight them with the real shares.`],
    [4, R`Plan the evaluation for a summarizer of doctor’s letters. Name the units, automatic checks, human judgement, statistics and the shipping rule.`, R`Which mistake is the most dangerous?`, R`Unit: the letter, grouped by patient. Test set by later period and by clinic.<br>Automatic: length, required sections, all medicines and doses in the summary must also appear in the letter (a sign of invented content), numbers match.<br>People: two experts per letter, blind to the model, with separate questions: invented fact, omitted important fact, clear language. Severity in three levels. $\kappa$ from a double-judged sample.<br>Statistics: paired per letter against the current method, bootstrap over <b>patients</b>. For serious mistakes: upper limit, not only the average.<br>Rule: no worse than the current method for serious mistakes (margin set beforehand with experts), shorter reading time as the benefit. In operation a doctor confirms every summary. Data protection and approval are checked before the first real letter.`]
  ]
});
}
