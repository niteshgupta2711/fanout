{
COURSE.push({
  id: 'c2', num: '2', title: 'Reading papers and finding the gap', blurb: 'Read quickly, read critically, search systematically, and find a question nobody has answered.',
  lessons: [
{ id: 'l1', lv: 1, title: 'The parts of a paper', goal: 'Know which question each section answers.', b: [
 ['p', R`Almost every machine learning paper has the same skeleton. Once you know what each part is for, you can jump straight to what you need.`],
 ['rule', 'What each section answers', R`<table class="t"><thead><tr><th>Section</th><th>Question it answers</th></tr></thead><tbody>
<tr><td>Title</td><td>What is it about?</td></tr>
<tr><td>Abstract</td><td>What is the whole story in one paragraph?</td></tr>
<tr><td>Introduction</td><td>Why does the question matter, and what did you find?</td></tr>
<tr><td>Related work</td><td>What was already known, and how is this different?</td></tr>
<tr><td>Method</td><td>What exactly did you do or propose?</td></tr>
<tr><td>Experiments / Results</td><td>What happened?</td></tr>
<tr><td>Discussion, Limitations</td><td>What does it mean, and where might it fail?</td></tr>
<tr><td>Conclusion</td><td>What should I remember?</td></tr>
<tr><td>References</td><td>Where did the borrowed ideas come from?</td></tr>
<tr><td>Appendix</td><td>What do I need in order to repeat or verify it?</td></tr></tbody></table>`],
 ['an', R`A paper is a building with labelled doors. Nobody explores every room on the first visit. You read the signs and walk to the room you need.`],
 ['ex', 'Go to the right section', R`You want to know which learning rates the authors tried for the baseline.`, [
   R`Start with Experiments, in the “setup” or “implementation details” paragraph.`,
   R`If it is not there, search the PDF for “learning rate”, “grid” or “sweep”.`,
   R`Open the Appendix. Tuning tables usually live there.`,
   R`Still missing? Look in the released code’s config files. If you find nothing anywhere, write that down. A missing tuning description is itself a finding about the paper.`]],
 ['trap', R`Reading from the first word to the last. Papers are written in order, but they are not meant to be read in order.`],
 ['ck', { k: 'choice', q: R`Where will you most likely find the authors’ own statement of when their method might not work?`, o: [
   [R`Abstract`, false, R`Abstracts sometimes hint at limits, but rarely explain them.`],
   [R`Limitations or Discussion`, true, R`This is where authors describe the boundaries of their result.`],
   [R`Related work`, false, R`That section positions other papers.`]],
   hint: R`Which section answers “where might it fail?”`, sol: R`The Limitations section, sometimes placed inside Discussion or the Conclusion.` }]
]},
{ id: 'l2', lv: 1, title: 'Read in three passes', goal: 'Spend five minutes, one hour or one day on a paper, on purpose.', b: [
 ['p', R`You will meet hundreds of papers. Most deserve five minutes. A few deserve a day. Decide after each pass whether to go on.`],
 ['rule', 'Three passes', R`<b>Pass 1 (5–10 minutes).</b> Title, abstract, figures, tables, conclusion. Can you state the claim in one sentence?<br><b>Pass 2 (about an hour).</b> Introduction, method and results, skipping proofs. Can you explain it to a friend and name its weakest point?<br><b>Pass 3 (hours to days).</b> Rebuild it. Derive the equations, read the code, question every choice. Could you reproduce it?`],
 ['an', R`Buying a house: you glance at the listing, then you visit, and only for the one you may buy do you pay an inspector to look under the floor.`],
 ['ex', 'Pass 1 on the optimizer study', R`The paper is “Fantastic Pretraining Optimizers and Where to Find Them” (arXiv 2509.02046), the related work for our pilot. What do ten minutes give you?`, [
   R`Title and abstract: it compares many optimizers used to pretrain language models.`,
   R`Main claim: once the AdamW baseline is well tuned, reported speedups shrink.`,
   R`Key numbers: the best matrix-based optimizers give about $1.4\times$ at 0.1B parameters and only about $1.1\times$ at 1.2B.`,
   R`Decision: this is directly about our question, so it earns pass 2.`]],
 ['trap', R`Highlighting instead of thinking. After each pass, close the paper and write three sentences from memory: claim, evidence, weakest point. If you cannot, you have only looked at it.`],
 ['ck', { k: 'choice', q: R`You have 40 papers from a search and three hours. What is the best plan?`, o: [
   [R`Read the four best-looking papers completely.`, false, R`You would choose four before knowing which ones matter.`],
   [R`Do pass 1 on all 40 at about four minutes each, then pick a few for pass 2 later.`, true, R`$40\times4 = 160$ minutes covers everything, and your choice is then informed.`],
   [R`Read all 40 abstracts twice.`, false, R`Reading the abstract again adds little. The figures and tables tell you far more.`]],
   hint: R`Pass 1 exists to help you choose.`, sol: R`A quick pass over all 40 takes about 2 hours 40 minutes and gives you an informed shortlist.` }]
]},
{ id: 'l3', lv: 2, title: 'Interrogate a results table', goal: 'Ask seven questions of any table before you believe it.', b: [
 ['p', R`Bold numbers pull your eye to the winner. Train yourself to look at the conditions first.`],
 ['rule', 'Seven questions', R`1. <b>Which metric</b>, and is higher or lower better?<br>2. <b>Compared at what budget?</b> Steps, tokens, time or parameters?<br>3. <b>Who tuned the baseline</b>, and how much?<br>4. <b>How many runs</b>, and what does the $\pm$ mean?<br>5. <b>Is the gap bigger than the spread?</b><br>6. <b>Which rows are missing?</b> An obvious strong baseline?<br>7. <b>Were baseline numbers rerun or copied</b> from another paper with a different setup?`],
 ['ex', 'Read this table', R`<table class="t"><thead><tr><th>Method</th><th>Accuracy (%)</th></tr></thead><tbody><tr><td>Baseline [12]</td><td>84.1</td></tr><tr><td>Method X [9]</td><td>84.9</td></tr><tr><td><b>Ours</b></td><td><b>85.3 ± 0.6</b></td></tr></tbody></table>Caption: “Results on dataset D (5 seeds).”`, [
   R`The numbers for others carry citations, so they were probably copied. Were the data split and preprocessing the same?`,
   R`Only “Ours” has a spread. Did the others use one run?`,
   R`The caption does not say what $\pm$ is: standard deviation, standard error or an interval.`,
   R`The gap to Method X is $85.3-84.9 = 0.4$, which is smaller than $0.6$.`,
   R`Reading: “Ours is similar to Method X. The table does not show a clear improvement.” The bold type said something stronger.`]],
 ['an', R`A results table is a race photo at the finish line. Before you applaud, check that everybody ran the same distance and started at the same time.`],
 ['trap', R`Assuming $\pm$ is a standard deviation. With 5 runs, the standard error is the standard deviation divided by $\sqrt5 \approx 2.24$. The same data look more than twice as precise when the smaller number is printed.`],
 ['ck', { k: 'num', q: R`A table reports $72.0 \pm 0.9$ over 9 seeds, where $\pm$ is the standard deviation. What is the standard error of the mean?`, a: 0.3,
   hint: R`Divide by the square root of the number of seeds.`, sol: R`$0.9/\sqrt9 = 0.9/3 = 0.3$.`,
   miss: [[0.1, R`You divided by 9. Divide by $\sqrt9 = 3$.`], [2.7, R`You multiplied by 3. The mean is more stable than one run, so the standard error is smaller.`]] }]
]},
{ id: 'l4', lv: 2, title: 'Search by snowball', goal: 'Find the important papers on a topic without missing the obvious ones.', b: [
 ['p', R`Keyword search alone misses papers that use different words. Follow the citation links as well.`],
 ['rule', 'The snowball method', R`1. <b>Seed:</b> find 2 or 3 recent, relevant papers by keyword (Google Scholar, Semantic Scholar, arXiv, OpenReview).<br>2. <b>Backward:</b> read their reference lists. What do all of them cite?<br>3. <b>Forward:</b> use “Cited by” to find newer papers that build on them.<br>4. <b>Sideways:</b> note new keywords and author names, then search again.<br>5. <b>Stop</b> when a full round brings no new relevant paper.`],
 ['an', R`At a party, ask one person who else you should meet, then ask those people. After a while every answer is somebody you already know. Then you know the room.`],
 ['ex', 'Build queries for the pilot', R`Topic: comparing Muon and AdamW fairly.`, [
   R`Name the parts: <code>Muon optimizer</code>, <code>AdamW</code>, <code>benchmark</code>, <code>pretraining</code>.`,
   R`Add synonyms: <code>matrix optimizer</code>, <code>orthogonalized momentum</code>, <code>spectral norm</code>, <code>Shampoo</code>, <code>SOAP</code>.`,
   R`Search exact phrases with quotes: <code>"hyperparameter tuning" optimizer benchmark</code>.`,
   R`Snowball backward from the 2025 study. You reach earlier work on how tuning protocols change optimizer rankings.`,
   R`Snowball forward. You reach follow-ups that test new optimizers with the same protocol.`]],
 ['p', R`Keep a search log: date, website, query, number of results, papers kept. If you write a survey, reviewers will ask for it. If you do not, it still saves you from repeating searches.`],
 ['trap', R`Trusting a citation list produced by a chatbot. Language models can invent titles, authors and links that look real. Open every paper yourself before you cite it.`],
 ['ck', { k: 'choice', q: R`You found an excellent paper from 2021. How do you find out whether its open question has since been answered?`, o: [
   [R`Read its reference list.`, false, R`References only point backward, to papers from before 2021.`],
   [R`Look at the papers that cite it.`, true, R`Newer work that builds on it must cite it, so forward search finds it.`],
   [R`Read its appendix.`, false, R`The appendix was written in 2021 as well.`]],
   hint: R`Which direction in time do you need?`, sol: R`Forward snowballing, through “Cited by”, finds later papers.` }]
]},
{ id: 'l5', lv: 2, title: 'The literature matrix', goal: 'Turn a pile of papers into a table that shows the gap.', b: [
 ['p', R`Notes about single papers do not add up. A <b>literature matrix</b> does: one row per paper, one column per question. Holes in the table are possible research gaps.`],
 ['rule', 'Useful columns', R`Claim · Task and data · Model sizes · Baselines · Tuning effort · Seeds · Budget compared · Main number · Weakest point · What it does <b>not</b> test`],
 ['ex', 'Find the hole', R`A small matrix on optimizer comparisons (invented rows for practice):<table class="t"><thead><tr><th>Paper</th><th>Sizes</th><th>Equal tuning?</th><th>Seeds</th><th>Budget</th></tr></thead><tbody><tr><td>P1</td><td>0.1B</td><td>No</td><td>1</td><td>Steps</td></tr><tr><td>P2</td><td>0.1–1B</td><td>Yes</td><td>1</td><td>Tokens</td></tr><tr><td>P3</td><td>0.01B</td><td>Yes</td><td>5</td><td>Steps</td></tr></tbody></table>`, [
   R`Read down each column, not along the rows.`,
   R`Budget column: steps, tokens, steps. Nobody compares wall time.`,
   R`Seeds column: the only study with repeats is also the smallest.`,
   R`Candidate gap: “With equal tuning and at least 5 seeds, does the ranking at 0.1B change when the budget is wall time?”`,
   R`Now ask why the hole exists. Is it unimportant, too expensive, or simply overlooked? Only the last one is a gift.`]],
 ['an', R`One photo per street tells you little. Pin all the photos on a map and you see which street nobody has visited.`],
 ['trap', R`Copying abstracts into the table. Fill each cell with a fact you verified in the paper, or write “not stated”. “Not stated” in ten rows is a finding.`],
 ['ck', { k: 'choice', q: R`In your matrix, every paper compares methods on English data only. What is the right next step?`, o: [
   [R`Announce that nobody has studied other languages.`, false, R`Your matrix covers only the papers you found. Search specifically for multilingual studies first.`],
   [R`Search for multilingual comparisons, then ask why the result might differ by language.`, true, R`You test whether the gap is real and whether filling it would teach something.`],
   [R`Drop the language column.`, false, R`That column just showed you something useful.`]],
   hint: R`A hole in your table is not yet a hole in the literature.`, sol: R`Check that the gap is real with a targeted search. Then ask whether there is a reason to expect a different answer.` }]
]},
{ id: 'l6', lv: 3, title: 'Audit a published comparison', goal: 'Check the fairness and the scope of a real study.', b: [
 ['p', R`Let us audit the study our pilot depends on: Wen, Hall, Ma and Liang, “Fantastic Pretraining Optimizers and Where to Find Them”. An audit is not an attack. You ask how the evidence was made and how far it reaches.`],
 ['rule', 'Four audit questions', R`<b>Tuning:</b> did each method get its own fair search?<br><b>Moment:</b> at which point in training are they compared?<br><b>Definition:</b> what does the headline number mean exactly?<br><b>Range:</b> between which sizes and budgets was it measured?`],
 ['ex', 'Answer them for this paper', R`The study compares eleven optimizers at 130M, 300M, 520M and 1.2B parameters, with several amounts of data per model size.`, [
   R`<b>Tuning:</b> each optimizer gets its own search, one hyperparameter at a time. The settings most sensitive to scale are searched again at larger sizes, and the 1.2B settings are extrapolated from a fitted trend.`,
   R`<b>Moment:</b> at the <b>end</b> of training. Rankings between two optimizers can flip during training as the learning rate decays, so early checkpoints can mislead.`,
   R`<b>Definition:</b> speedup is the amount of data AdamW needs divided by the amount the other optimizer needs to reach the same loss.`,
   R`<b>Range:</b> the best speedup falls from about $1.4\times$ at 0.1B to about $1.1\times$ at 1.2B.`,
   R`<b>Scope compared with our pilot:</b> they can speak about language-model pretraining between 0.1B and 1.2B. We can speak about one 33-parameter network. Neither result tells you about a 100B model.`]],
 ['an', R`An auditor does not ask “do I like this company?” but “show me how you got this number”.`],
 ['p', R`A paper and a public code repository are useful materials to inspect. Neither one alone proves a result. Independent repetition does more than either.`],
 ['trap', R`Quoting the biggest number without its conditions. “Matrix optimizers are $1.4\times$ faster” drops the model size, and the size is exactly what makes the number change.`],
 ['ck', { k: 'num', q: R`An optimizer reaches the target loss with 5 billion tokens. AdamW needs 6.5 billion. What is the speedup by this definition?`, a: 1.3,
   hint: R`Data AdamW needs, divided by data the other one needs.`, sol: R`$6.5/5 = 1.3\times$.`,
   miss: [[0.77, R`You divided the other way round. A speedup above 1 means that the new method needs less data.`], [1.5, R`That is the difference in billions of tokens. A speedup is a ratio.`]] }]
]},
{ id: 'l7', lv: 3, title: 'Machines that produce questions', goal: 'Generate good research questions on demand.', b: [
 ['p', R`Ideas do not have to arrive by luck. Take a known result and push on it in a systematic way.`],
 ['rule', 'Eight question generators', R`1. <b>Boundary:</b> where does the effect stop?<br>2. <b>Scale:</b> does it grow, shrink or flip with size?<br>3. <b>Budget:</b> does it survive when time is fixed instead of steps?<br>4. <b>Remove:</b> which part causes the gain?<br>5. <b>Transfer:</b> does it hold in another domain?<br>6. <b>Conflict:</b> two papers disagree. Which difference in setup explains it?<br>7. <b>Assumption:</b> what if the thing everyone assumes is false?<br>8. <b>Measurement:</b> does the metric measure what people think it does?`],
 ['an', R`A child with a new toy presses every button, then turns it upside down, then puts it in water. Do the same to a published result.`],
 ['ex', 'Apply them to one result', R`Known result: LoRA fine-tuning matches full fine-tuning on small instruction datasets.`, [
   R`Boundary: at what dataset size does it stop matching?`,
   R`Budget: does it still match if both get equal GPU-hours?`,
   R`Remove: does it still match if only the attention layers are adapted?`,
   R`Conflict: some studies find large gaps on code and maths. Is the dataset size, the rank or the choice of layers responsible?`,
   R`Rank the questions by surprise and cost. The conflict question is strong, because either answer helps people who are confused today.`]],
 ['trap', R`Combining two popular things only because nobody has combined them: “X, but with Y”. Ask what you would learn if it failed. If the answer is “nothing”, choose another question.`],
 ['ck', { k: 'choice', q: R`“Everyone reports BLEU score for this task. Does it agree with what human readers prefer?” Which generator produced this question?`, o: [
   [R`Scale`, false, R`Nothing here changes in size.`],
   [R`Measurement`, true, R`It asks whether the metric measures what people care about.`],
   [R`Remove`, false, R`No part of a method is being removed.`]],
   hint: R`What is being questioned: the method or the ruler?`, sol: R`It questions the ruler, so it is the measurement generator.` }]
]},
{ id: 'l8', lv: 3, title: 'Reproduce before you improve', goal: 'Match a known number before changing anything.', b: [
 ['p', R`If your copy of the baseline is weak, your “improvement” may only be repairing your own bug. So the first milestone of any project is a boring one: get the same number that others got.`],
 ['rule', 'Three words that get mixed up', R`<b>Repeatable:</b> same team, same code, same result.<br><b>Reproducible:</b> another team, same code and data, same result.<br><b>Replicable:</b> another team, new code or new data, consistent result.<br><br>(Some fields swap the last two words, so define them if you use them.)`],
 ['ex', 'A real reproduction', R`This workbook reran the pilot with an independent, hand-written Muon on another PyTorch version (2.7.1). The source used PyTorch 2.14 with the built-in Muon.`, [
   R`AdamW, seeds 10, 11, 12. Source: $0.1810$, $0.4916$, $0.2902$. Rerun: $0.1810$, $0.4916$, $0.2902$. An exact match to four decimals ✓`,
   R`Muon hybrid. Source: $0.2593$, $0.4409$, $0.3463$. Rerun: $0.2565$, $0.4412$, $0.3506$. Close, not identical.`,
   R`Interpretation: the data, the model and AdamW were rebuilt correctly. The Muon implementations differ in small numerical details.`,
   R`Same conclusion for each seed: AdamW is lower on 10 and 12, the hybrid on 11 ✓`,
   R`What to report: both columns, both versions, and the size of the difference (at most about $0.004$ here).`]],
 ['an', R`Before you tune a guitar in a new way, play one song everybody knows. If that sounds wrong, the problem is not your new tuning.`],
 ['trap', R`Tuning your copy until it matches by accident. If you had to change the learning rate to hit the number, you found different settings, not a reproduction. Write down each deviation.`],
 ['ck', { k: 'choice', q: R`A paper reports $76.2 \pm 0.3$ (standard deviation, 5 seeds). You run its code with one seed and get $74.0$. What should you do first?`, o: [
   [R`Publish that the paper is wrong.`, false, R`Your setup is a much more likely culprit. Check versions, data and settings first.`],
   [R`Look for differences in data, versions and settings, then run more seeds.`, true, R`Your number is about seven standard deviations away. That is far beyond seed noise, so something differs.`],
   [R`Go on, because it is close enough.`, false, R`$2.2$ points is much larger than the reported spread of $0.3$. Any later comparison would rest on a broken baseline.`]],
   hint: R`Compare the gap with the spread: $2.2$ against $0.3$.`, sol: R`$(76.2-74.0)/0.3 \approx 7.3$ standard deviations. Seed luck does not explain that, so search for a difference in setup.` }]
]},
{ id: 'l9', lv: 4, title: 'Choose projects like an investor', goal: 'Compare project ideas by value, chance, cost and what you learn if they fail.', b: [
 ['p', R`You can finish only a few projects per year. Choosing well beats working faster. Score each idea before you fall in love with it.`],
 ['rule', 'A rough score', R`$$\text{score} = \frac{P(\text{works})\cdot V_{\text{works}} + P(\text{fails})\cdot V_{\text{fails}}}{\text{months}}$$<br>$V_{\text{fails}}$ is the value of the paper you could still write if the main idea fails. Good projects have a useful result on <b>both</b> sides.`],
 ['ex', 'Two ideas', R`<b>Idea A:</b> a bold new optimizer. $P = 0.1$, value 10 if it works, 0 if it fails, 6 months.<br><b>Idea B:</b> measure how many seeds optimizer papers really need. Value 4 if the common practice turns out to be too weak ($P = 0.6$), value 3 if it is fine, 3 months.`, [
   R`A: $(0.1\cdot10 + 0.9\cdot0)/6 = 1/6 \approx 0.17$ per month.`,
   R`B: $(0.6\cdot4 + 0.4\cdot3)/3 = (2.4+1.2)/3 = 1.2$ per month.`,
   R`B scores about 7 times higher, because both outcomes can be published and it is short.`,
   R`The numbers are guesses. Change each by a factor of two and see whether the ranking survives. Here it does.`]],
 ['an', R`Do not put all your savings into one lottery ticket. Do not keep everything under the mattress either. Hold one bold idea and one solid one.`],
 ['p', R`Also ask: Do I have an unfair advantage here, such as data, skill or access? Would I still want to work on this in month five? Will somebody with a thousand times my compute finish it next week?`],
 ['trap', R`Counting on “it will work”. Before you start, write the abstract for the case where the main idea <b>fails</b>. If that abstract is empty, redesign the project so that failure also answers a question.`],
 ['ck', { k: 'num', q: R`An idea has a 30% chance to work (value 8). If it fails, the leftover paper is worth 1. It takes 4 months. What is its score per month? Give 3 decimals.`, a: 0.775,
   hint: R`Weigh both outcomes, add them, then divide by the months.`, sol: R`$(0.3\cdot8 + 0.7\cdot1)/4 = (2.4+0.7)/4 = 3.1/4 = 0.775$.`,
   miss: [[0.6, R`You left out the value of the failed case: $0.7\cdot1$.`], [3.1, R`That is the expected value. Divide it by 4 months.`]] }]
]}
  ],
  practice: [
    [1, R`A friend says: “I read a paper for three hours and I still don’t know what it claims.” What should they have done in the first ten minutes?`, R`Think of pass 1.`, R`Read the title, abstract, figures, tables and conclusion, then write the claim in one sentence. If the claim is still unclear after that, read the last paragraph of the introduction, where most papers list their contributions. Only then decide whether to spend hours on it.`],
    [1, R`Match each need with a section: (a) “Which dataset split did they use?” (b) “Is this new?” (c) “What is the main number?”`, R`Use the table from Lesson 1.`, R`(a) Experiments setup, or the Appendix. (b) Related work, plus your own forward search. (c) The abstract and the main results table. Check that both show the same number.`],
    [2, R`A table shows A: $90.1 \pm 0.2$ and B: $90.6 \pm 0.2$, where $\pm$ is the standard error over 4 seeds. What was the standard deviation, and does it change how you see the gap?`, R`Undo the division by $\sqrt n$.`, R`SD $= 0.2\cdot\sqrt4 = 0.4$. The gap of $0.5$ is only slightly larger than the spread of single runs. For independent runs, the standard error of the difference is $\sqrt{0.2^2+0.2^2} \approx 0.28$, so the gap is about $1.8$ standard errors. That is suggestive, not decisive, with only 4 seeds each.`],
    [2, R`Write five search queries for: “Does the order of training examples matter when fine-tuning language models?”`, R`Use synonyms for order, fine-tuning and effect.`, R`For example: <code>curriculum learning fine-tuning language models</code>; <code>data order instruction tuning</code>; <code>example ordering effect "fine-tuning"</code>; <code>training data shuffling variance BERT seeds</code>; <code>catastrophic forgetting data order sequential fine-tuning</code>. Then snowball from the two best hits in both directions.`],
    [2, R`Build three rows of a literature matrix from papers you know. Use the columns: claim, budget, seeds, weakest point, not tested. Mark missing facts as “not stated”.`, R`Verify each cell in the paper itself.`, R`There is no single answer. Grade it like this: each cell is a fact and not an opinion (except “weakest point”). At least one cell says “not stated”. Reading down one column suggests a question. If no column suggests anything, your papers may be too far apart. Choose three that study the same task.`],
    [3, R`A paper reports a $2\times$ speedup at step 1,000 of a 100,000-step schedule with a decaying learning rate. Give two reasons why the speedup at the end may be different.`, R`Think about the learning rate, and about what the optimizer study found.`, R`1. Early in training the learning rate is high. Rankings can flip as it decays, so an early lead need not last.<br>2. Loss falls steeply at the start, so a small difference in loss equals a large ratio in steps. Near the end the curve is flat and the ratio behaves differently.<br>Ask for the comparison at the end of a schedule in which both methods were tuned for the full budget.`],
    [3, R`Two papers disagree. P1: “Technique T helps” (small models, 1 seed, no tuning of the baseline). P2: “T does not help” (large models, 3 seeds, tuned baseline). List the possible explanations and one experiment that separates them.`, R`They differ in size, seeds and tuning at once.`, R`Possible causes: size, seed luck in P1, an untuned baseline in P1.<br>Experiment: cross <b>size</b> (small, large) with <b>baseline tuning</b> (no, yes), using at least 5 seeds in each cell.<br>• If T helps only when the baseline is untuned, tuning explains the conflict.<br>• If T helps on small models even against a tuned baseline, size explains it.<br>• If the small, untuned cell shows no gain over 5 seeds, P1 was probably luck.`],
    [4, R`Audit this sentence from an imaginary abstract: “Our optimizer trains $3\times$ faster than Adam.” Write eight questions you would need answered.`, R`Definition, moment, tuning, range, noise, cost.`, R`1. Faster in steps, tokens or wall time? 2. To reach which target loss? 3. Was Adam tuned with the same number of trials? 4. Did both use a schedule suited to the budget? 5. At which model sizes and datasets? 6. Over how many seeds, with what spread? 7. Is the comparison at the end of training? 8. What are the extra memory and time per step, and on what hardware? Bonus: is “Adam” really AdamW with a sensible weight decay, or a default from 2014?`],
    [4, R`Your literature matrix shows that everybody uses 1 to 3 seeds. Design a small, publishable study from this observation: question, method, two possible outcomes, and why each is useful.`, R`You could simulate “papers” from a large pool of runs.`, R`<b>Question:</b> how often would a 3-seed comparison name the wrong winner?<br><b>Method:</b> for several tasks and pairs of methods, train both with 100 paired seeds. Treat the 100-seed result as the best estimate. Then draw 3 pairs at random thousands of times and count how often the 3-seed winner differs from the 100-seed winner, or how often a gap appears when the 100-seed interval is tight around zero.<br><b>Outcome 1:</b> errors are frequent. Give the number of seeds needed for each size of gap.<br><b>Outcome 2:</b> errors are rare for gaps above some size. Then you have a rule for when 3 seeds are enough.<br>Both outcomes give the reader a rule to use. In our pilot, 3 seeds favoured AdamW by $0.028$, while 30 seeds gave a mean gap of $0.0004$.`],
    [4, R`Give an argument <b>against</b> the scoring formula in Lesson 9, then repair it.`, R`What does an average hide?`, R`An expected value hides the spread and ignores learning. A project with a 5% chance of a breakthrough may be worth doing for a career, even with a low score, and a safe project may teach you nothing.<br>Repairs: (1) hold a <b>portfolio</b>, for example two solid projects and one bold one. (2) Add a term for skills or data you gain in either case. (3) Use the <b>value of information</b>: a cheap pilot can move $P(\text{works})$ from 0.1 to 0.5 or to 0. If the pilot costs one week, run it first and score the project again. The formula is a tool for noticing hidden assumptions. It should not make the decision alone.`]
  ]
});
}
