{
COURSE.push({
  id: 'c5', num: '5', title: 'Figures, tables and every section', blurb: 'Build the paper from the evidence outward: figure first, then results, method, introduction and abstract.',
  lessons: [
{ id: 'l1', lv: 1, title: 'Write in the right order', goal: 'Draft the sections in the order that makes each one easy.', b: [
 ['p', R`Readers go from the title to the conclusion. Writers should not. You cannot introduce a result you have not described yet.`],
 ['rule', 'A drafting order that works', R`1. Main figure or table<br>2. Results<br>3. Method and setup<br>4. Limitations<br>5. Introduction<br>6. Related work<br>7. Conclusion<br>8. Abstract<br>9. Title`],
 ['an', R`You wrap a present after you have bought it. The introduction is the wrapping. The result is the present.`],
 ['ex', 'Start from the pilot', R`You have the record of 30 paired runs and an empty document.`, [
   R`Draw the figure that answers the question: 30 paired gaps, their mean and the interval.`,
   R`Write two sentences under it: what was observed, and its limits. That is the core of Results.`,
   R`List what a stranger needs to repeat the figure. That is Method.`,
   R`Only now ask: “Why would somebody care?” That is the Introduction, and it is much easier, because you know what you are introducing.`]],
 ['trap', R`Polishing the first paragraph for a week. It will change after the results are written. Write badly and completely first, then improve.`],
 ['ck', { k: 'choice', q: R`You have finished your experiments today. What do you create first?`, o: [
   [R`The abstract, because it comes first in the paper`, false, R`It summarises things you have not written yet.`],
   [R`The main figure or table`, true, R`Everything else explains, supports or introduces it.`],
   [R`The related work section`, false, R`Useful, but it depends on knowing precisely what you claim.`]],
   hint: R`What does every other section depend on?`, sol: R`The main figure or table fixes the claim. The text is then built around it.` }]
]},
{ id: 'l2', lv: 2, title: 'One figure, one message', goal: 'Choose the right plot and make it readable without the text.', b: [
 ['p', R`A figure is an argument in pictures. Before drawing, write the sentence the reader should say after seeing it. If you need two sentences, you probably need two figures.`],
 ['rule', 'Pick the form from the question', R`<b>Change over steps or size:</b> line plot.<br><b>Few paired runs:</b> show every pair as a dot, or as a line joining its two values.<br><b>Compare many methods:</b> dots with intervals on a shared axis.<br><b>Relationship between two numbers:</b> scatter plot.<br><b>Exact values matter:</b> a table.`],
 ['rule', 'Checklist', R`• Both axes have names and units.<br>• The budget is stated (“after 80 updates”).<br>• The shaded band or bar is explained (SD, SE or interval, and $n$).<br>• Methods differ by more than colour: also line style, marker or a direct label.<br>• Text is readable at the printed size.<br>• Bars start at zero. Dots and lines need not.`],
 ['ex', 'Plot the pilot', R`Three seeds, two methods. Which plot?`, [
   R`Option 1: two bars for the means. It hides that seed 11 points the other way.`,
   R`Option 2: two bars with error bars. Better, but it still hides which values belong together.`,
   R`Option 3: three lines joining AdamW and hybrid for the same seed. The reader sees two rising lines and one falling line at once.`,
   R`Choose option 3 for 3 to 10 seeds. For 30 seeds, plot the differences with their mean and interval, as in Chapter 4, Lesson 3.<br><code>python3 lab.py pilot</code> followed by <code>python3 lab.py figure</code> writes such a plot as <code>paired_losses.svg</code>.`]],
 ['an', R`A road sign must work at 100 km/h. Your figure must work for a tired reviewer looking at twelve papers tonight.`],
 ['trap', R`Two different y-axes in one plot. By choosing the scales, you can make any two curves cross wherever you like. Use two panels.`],
 ['ck', { k: 'choice', q: R`You compare 8 methods by accuracy, each with a 95% interval between 88% and 91%. What is the clearest form?`, o: [
   [R`Pie chart`, false, R`These are not parts of a whole.`],
   [R`Bars starting at 0`, false, R`All eight bars would look equally tall, because the differences are tiny compared with 90.`],
   [R`Dots with interval lines on an axis from 87% to 92%`, true, R`Position on a shared axis shows small gaps and overlaps. Dots do not need a zero baseline.`]],
   hint: R`The interesting range is only 3 points wide.`, sol: R`A dot plot with intervals. Say in the caption that the axis does not start at zero.` }]
]},
{ id: 'l3', lv: 2, title: 'Tables that can be read', goal: 'Lay out a results table so that the comparison is obvious.', b: [
 ['p', R`Use a table when exact numbers matter or when there are several metrics. The eye compares best <b>down a column</b>, so put the methods in rows and the metrics in columns.`],
 ['rule', 'Table rules', R`• Units and direction in the header: “MSE ↓” means lower is better.<br>• The same number of decimals in a column, no more than the noise justifies.<br>• The $\pm$ and the number of runs explained in the caption.<br>• Few horizontal lines, no vertical ones.<br>• If you use bold, define it: “bold: best mean; ties within the interval are all bold”.<br>• Mark copied numbers with the source, and say that you did not rerun them.`],
 ['ex', 'Repair a table', R`Before:<table class="t"><thead><tr><th>Model</th><th>Result</th></tr></thead><tbody><tr><td>adamw</td><td>0.320933</td></tr><tr><td>muon</td><td>0.34883</td></tr></tbody></table>`, [
   R`“Result” becomes “Test MSE ↓”.`,
   R`The SD across seeds is about $0.1$, so six decimals are noise. Use three.`,
   R`The names become “AdamW” and “Muon hybrid”, exactly as in Method.`,
   R`Add the paired gap, because it answers the question.<table class="t"><thead><tr><th>Method</th><th>Test MSE ↓ (mean ± SD)</th></tr></thead><tbody><tr><td>AdamW</td><td>0.321 ± 0.158</td></tr><tr><td>Muon hybrid</td><td>0.349 ± 0.091</td></tr><tr><td>Paired gap</td><td>0.028 ± 0.069</td></tr></tbody></table>`,
   R`Caption: “Test MSE after 80 updates, 3 paired initialization seeds. The 95% t interval for the gap is −0.143 to 0.199.”`]],
 ['an', R`A good table is a well-labelled drawer. You open it, take the number you need, and close it.`],
 ['trap', R`Bold on the best mean when the intervals overlap heavily. Bold says “winner” louder than your text says “not settled”.`],
 ['ck', { k: 'choice', q: R`Run-to-run SD is about $0.4$ points. How should you print a mean accuracy of $87.38462$?`, o: [
   [R`87.38462`, false, R`The last four digits are pure noise.`],
   [R`87.4`, true, R`With an SD of $0.4$, one decimal is as fine as the data support.`],
   [R`87`, false, R`That throws away information that is still meaningful.`]],
   hint: R`Which digit changes from run to run?`, sol: R`The first decimal already varies by about 4 units, so keep that one and drop the rest.` }]
]},
{ id: 'l4', lv: 2, title: 'Captions that stand alone', goal: 'Write a caption that lets the reader skip the text.', b: [
 ['p', R`Many readers look at the figures only. The caption is your chance to give them the correct message.`],
 ['rule', 'Four sentences', R`1. <b>Message:</b> what the figure shows, as a statement.<br>2. <b>Content:</b> what the axes, dots and lines are.<br>3. <b>Conditions:</b> data, budget, number of runs, meaning of the error bars.<br>4. <b>Caution</b>, if needed: what not to conclude.`],
 ['ex', 'From label to caption', R`Weak: “Figure 2: Results.”`, [
   R`Message: “Thirty paired seeds do not separate AdamW from the Muon hybrid.”`,
   R`Content: “Each dot is the hybrid’s test MSE minus AdamW’s for one initialization seed. The bar shows the mean and its 95% t interval.”`,
   R`Conditions: “Product-regression task, 80 updates, learning rates chosen on validation data with two seeds per setting.”`,
   R`Caution: “All seeds share one data split.”`]],
 ['an', R`A museum label tells you what you are looking at and why it matters. “Vase, 1420” helps nobody who does not already know.`],
 ['trap', R`Putting the only definition of a symbol or a colour in the main text. The figure will be copied into slides without that text.`],
 ['ck', { k: 'choice', q: R`Which caption opening is best?`, o: [
   [R`Loss curves.`, false, R`This names the plot but gives no message.`],
   [R`Our amazing method dominates all baselines.`, false, R`This is praise. It gives no conditions and probably claims too much.`],
   [R`Warmup reduces the final loss at batch sizes above 1,024 and has no visible effect below.`, true, R`It states the finding together with its range.`]],
   hint: R`Which one tells you what to see?`, sol: R`The caption about warmup and batch sizes gives the message and its boundary in one sentence.` }]
]},
{ id: 'l5', lv: 2, title: 'The results paragraph', goal: 'Report an observation with its limits in two sentences.', b: [
 ['p', R`Results describes <b>what happened</b>. It does not explain why (that is Discussion) or how you did it (that is Method). Lead with the answer, then the numbers, then the uncertainty.`],
 ['rule', 'The pattern', R`<b>Sentence 1:</b> the comparison, with the metric, the budget, the numbers and the number of runs.<br><b>Sentence 2:</b> the variation, and what the data do not settle.`],
 ['ex', 'The pilot in two sentences', R`Write the results paragraph for the three published pairs. Try it yourself before opening the steps.`, [
   R`Observation: AdamW’s mean is $0.3209$ and the hybrid’s is $0.3489$, over 3 paired seeds after 80 updates.`,
   R`Variation: the direction reverses for seed 11.`,
   R`Limits: one task, one data split, a small tuning grid, equal steps rather than equal time.`,
   R`Result: “After 80 updates on the product-regression task, AdamW had a lower mean test MSE (0.321) than the Muon hybrid (0.349) over three paired initializations. The direction reversed for one of the three seeds, and the 95% interval for the paired gap (−0.143 to 0.199) includes zero, so this pilot does not establish a reliable difference.”`,
   R`Check: every number is traceable ✓ no cause is claimed ✓ the name “hybrid” is kept ✓`]],
 ['an', R`Think of a weather report. “It rained 12 mm on Tuesday” is a result. “Because the gods were angry” belongs elsewhere.`],
 ['trap', R`Repeating the whole table in words. Point to the table and say what to look at: “Table 1 shows that the gap closes as the model grows.”`],
 ['ck', { k: 'choice', q: R`Which sentence belongs in Results?`, o: [
   [R`B probably wins because its updates explore more directions.`, false, R`This is an explanation. It belongs in Discussion, marked as a hypothesis.`],
   [R`B reached 82.1% (SD 0.4, 5 seeds) and A 80.9% (SD 0.5) after 10 epochs.`, true, R`Observed numbers with their conditions.`],
   [R`We trained with batch size 64 on one GPU.`, false, R`That is Method.`]],
   hint: R`Results = what was observed.`, sol: R`Only the sentence with the two measured accuracies reports an observation.` }]
]},
{ id: 'l6', lv: 2, title: 'A method section that can be repeated', goal: 'Describe an experiment so that someone else could rebuild it.', b: [
 ['p', R`The test for this section: a competent stranger rebuilds your experiment without emailing you.`],
 ['rule', 'What to include', R`<b>Data:</b> source, version, filtering, split rule, sizes.<br><b>Model:</b> architecture, size, initialization.<br><b>Method:</b> equations or pseudocode, and which parameters it touches.<br><b>Training:</b> optimizer with all settings, schedule, batch size, stopping rule.<br><b>Selection:</b> candidates, trials per method, the metric used to choose.<br><b>Evaluation:</b> metric definition, test set, number of runs, analysis.<br><b>Environment:</b> library versions, hardware, run time.`],
 ['ex', 'Method for the pilot', R`Turn the specification from Chapter 3 into prose.`, [
   R`Data: “We drew 128 input pairs from a standard normal distribution (generator seed 123). The target is the product of the two inputs. The first 64 examples are used for training, the next 32 for validation and the last 32 for testing.”`,
   R`Model: “A network with one hidden layer of eight tanh units (33 parameters) and PyTorch’s default initialization.”`,
   R`Optimizers: “AdamW updates all parameters. In the Muon hybrid, Muon updates the 8×2 hidden weight matrix, and AdamW, with a fixed learning rate of 0.01, updates the hidden biases and the output layer. Weight decay is zero in both.”`,
   R`Selection: “For each method we tried two learning rates (AdamW: 0.003, 0.01; Muon: 0.005, 0.02) with seeds 0 and 1, and kept the rate with the lower mean validation MSE.”`,
   R`Evaluation: “We then trained both methods for 80 full-batch updates with new seeds and report test MSE. Both methods share the initial weights for each seed.”`]],
 ['an', R`Write for yourself in two years. That person has your skills and none of your memories.`],
 ['trap', R`“We use standard hyperparameters.” There is no standard. Give the values, in the appendix if space is short.`],
 ['ck', { k: 'choice', q: R`“Learning rates were tuned for best performance.” What is the most important missing detail?`, o: [
   [R`Which candidates, how many trials per method, and on which data`, true, R`Without these a reader cannot judge fairness or leakage.`],
   [R`The name of the person who tuned them`, false, R`This does not affect the experiment.`],
   [R`Why learning rates matter in general`, false, R`Readers know this. It is not needed for repeating the work.`]],
   hint: R`What would a reviewer need to rule out unfair tuning?`, sol: R`The search space, the budget per method and the selection set.` }]
]},
{ id: 'l7', lv: 3, title: 'The introduction in five moves', goal: 'Lead a reader from the big picture to your contributions.', b: [
 ['p', R`An introduction is a funnel. It starts with something the reader already accepts and ends with what you did.`],
 ['rule', 'Five moves', R`1. <b>Context:</b> why this area matters, in one or two sentences.<br>2. <b>Problem:</b> the specific thing that is unknown or broken.<br>3. <b>Gap:</b> what earlier work did, and what it left open.<br>4. <b>This paper:</b> the question and the approach.<br>5. <b>Findings and contributions:</b> a short list, with numbers and pointers to sections.`],
 ['ex', 'Five moves for a seed study', R`The paper asks how many seeds optimizer comparisons need.`, [
   R`Context: “Choosing an optimizer affects the cost of every training run.”`,
   R`Problem: “New optimizers are often compared with AdamW using a few random seeds.”`,
   R`Gap: “Earlier benchmarks examined how tuning changes such rankings. How the number of seeds changes them has received less attention.” (Check this claim by searching before you print it.)`,
   R`This paper: “We rerun a two-optimizer comparison with up to 30 paired seeds and measure when the ranking becomes stable.”`,
   R`Findings: “(i) Three seeds favoured AdamW by 0.028 MSE. (ii) With 30 seeds the mean gap was 0.0004 (95% interval −0.024 to 0.025). (iii) We release all run records.”`]],
 ['an', R`You meet someone at a station. First agree on where you both are, then say where you are going, then invite them along.`],
 ['trap', R`Opening with “In recent years, deep learning has achieved remarkable success.” It fits ten thousand papers. Start as close to your problem as you can.`],
 ['ck', { k: 'choice', q: R`“However, these studies compare optimizers only at a fixed number of steps.” Which move is this?`, o: [
   [R`Context`, false, R`Context sets the scene. This sentence points to something missing.`],
   [R`Gap`, true, R`It says what earlier work did not cover.`],
   [R`Contribution`, false, R`It describes other studies, not yours.`]],
   hint: R`The word “However” is a clue.`, sol: R`It names a limit of existing work, which is the gap your paper will fill.` }]
]},
{ id: 'l8', lv: 3, title: 'Related work as an argument', goal: 'Group earlier papers by idea and state your difference from each group.', b: [
 ['p', R`Related work is not a list of summaries. It answers one question: <b>given all this, why is your paper still needed?</b>`],
 ['rule', 'Pattern for each paragraph', R`1. Name the group: “Benchmarks of optimizers”.<br>2. Say what the group has established, citing the key papers.<br>3. Say how your work relates: extends, disagrees, combines, or uses.<br><br>Be fair. The authors you describe may be your reviewers.`],
 ['ex', 'List against argument', R`Weak: “A proposes X [1]. B proposes Y [2]. C studies Z [3].”`, [
   R`Find what they share. All three compare optimizers after separate tuning.`,
   R`Say what they established: “Work with matched tuning effort finds smaller speedups than first reported [1–3].”`,
   R`State the difference: “These studies vary model size and data. We hold those fixed and vary the number of seeds.”`,
   R`Now the paragraph has a point, and the reader knows where you fit.`]],
 ['p', R`Name the <b>closest</b> paper and compare with it directly, in a full sentence. Reviewers look for exactly this, and they notice when it is missing.`],
 ['an', R`Do not hand the reader a pile of bricks. Build a wall with one gap in it, exactly the shape of your paper.`],
 ['trap', R`Describing others as naive in order to look better: “Previous work ignores…”. Often they had a different goal. Write “does not address” and check that it is true.`],
 ['ck', { k: 'choice', q: R`Which sentence positions a paper best?`, o: [
   [R`Smith et al. propose a method for tuning.`, false, R`It describes them but says nothing about you.`],
   [R`Unlike Smith et al., who tune at one model size, we test whether the chosen settings transfer across four sizes.`, true, R`It gives their scope and your difference in one sentence.`],
   [R`Smith et al. fail to consider important issues.`, false, R`Vague and unfriendly. Which issues?`]],
   hint: R`Look for both “they” and “we”.`, sol: R`“Unlike Smith et al. …” states precisely what they did and what is new here.` }]
]},
{ id: 'l9', lv: 2, title: 'The abstract in five sentences', goal: 'Compress the paper into one honest paragraph.', b: [
 ['p', R`Far more people read the abstract than the paper. It must stand on its own: no citations, no undefined abbreviations, and at least one number.`],
 ['rule', 'One sentence each', R`1. <b>Context</b><br>2. <b>Gap</b><br>3. <b>What you did</b><br>4. <b>What you found</b>, with numbers and conditions<br>5. <b>What it means</b>, no wider than the evidence<br><br>Aim for 120 to 200 words. arXiv rejects abstracts longer than 1,920 characters.`],
 ['viz', 'abstract', 'Edit the five sentences to describe your own project. The assembled abstract and its length appear below.'],
 ['an', R`An abstract is a film trailer that gives away the ending. In science you want the ending in the trailer.`],
 ['ex', 'Fix a vague abstract', R`“We present a novel approach to optimization. Extensive experiments demonstrate the effectiveness of our method.”`, [
   R`Which problem? Missing. Add the context and the gap.`,
   R`“Novel approach”: say what it does, in concrete words.`,
   R`“Extensive experiments”: how many tasks, sizes and seeds?`,
   R`“Effectiveness”: replace it with the main number and its interval.`,
   R`Test: hide the title. Could this abstract belong to another paper? If so, it is still too vague.`]],
 ['trap', R`Promising in the abstract what the results only hint at. Abstract and conclusion are where scope creeps. Compare them with the results, sentence by sentence.`],
 ['ck', { k: 'choice', q: R`Which “finding” sentence is best for an abstract?`, o: [
   [R`Our method significantly outperforms strong baselines.`, false, R`No number, no task, and “significantly” is undefined.`],
   [R`Across four datasets, our filter lowered validation loss by 0.8–1.4% at equal token budgets (5 seeds each).`, true, R`The size, range, budget and repeats are all there.`],
   [R`Results are presented in Section 4.`, false, R`This wastes the most-read sentence of the paper.`]],
   hint: R`Which one could you quote to a colleague?`, sol: R`The sentence with “0.8–1.4%” gives the effect and its conditions together.` }]
]},
{ id: 'l10', lv: 3, title: 'Discussion and limitations', goal: 'Interpret results carefully and state limits that help the reader.', b: [
 ['p', R`Discussion answers: what might explain this, how does it fit with other work, and what should people do differently? Limitations answers: <b>when should the reader not rely on this?</b>`],
 ['rule', 'A useful limitation has three parts', R`<b>What</b> is limited. <b>How</b> it could change the conclusion. <b>What</b> would resolve it.<br><br>“All seeds share one data split (what). A different split could change the size or direction of the gap (how). Repeating the study over many splits would test this (resolve).”`],
 ['ex', 'Sort real limits from filler', R`Three candidate limitations for the pilot.`, [
   R`“We could run more experiments.” Filler. It is true of every paper.`,
   R`“Wall time was not measured, and Muon’s matrix step costs extra, so equal steps may hide a time disadvantage.” Real and useful ✓`,
   R`“The tuning grid had only two values per method, and both methods selected the largest one, so better settings may lie outside the grid.” Real and specific ✓`,
   R`Keep the second and the third. Stating them yourself is better than having a reviewer discover them.`]],
 ['p', R`Mark your explanations with the right strength: “One possible explanation is…” if you did not test it, and “The ablation in Table 3 supports…” if you did.`],
 ['an', R`A medicine leaflet that lists side effects makes you trust the medicine more, not less.`],
 ['trap', R`Hiding a serious flaw in an appendix, or listing only harmless limits. Reviewers read this section to see whether you understand your own work.`],
 ['ck', { k: 'choice', q: R`Which is the most useful limitation?`, o: [
   [R`Our study has some limitations that future work may address.`, false, R`This says nothing.`],
   [R`We tested only English text, so languages with richer word forms may behave differently; a multilingual test would show this.`, true, R`It names the limit, its possible effect and a way to resolve it.`],
   [R`Our compute was limited.`, false, R`How could this change the conclusion? That part is missing.`]],
   hint: R`Look for what, how and resolve.`, sol: R`The sentence about English text has all three parts.` }]
]},
{ id: 'l11', lv: 2, title: 'Titles and conclusions', goal: 'Write a title that can be found and a conclusion that does not just repeat.', b: [
 ['p', R`The title decides who opens the paper. The conclusion decides what they remember.`],
 ['rule', 'Title rules', R`• Put the topic words people search for into it.<br>• Say the finding, if it is clear and safe: “Three Seeds Are Too Few to Rank Optimizers on Small Regression Tasks”.<br>• Match the scope of the evidence.<br>• Avoid abbreviations nobody knows. A joke is fine only if the topic remains clear.`],
 ['rule', 'Conclusion rules', R`Three short parts: the answer to your question; what a reader should now do; the most important open question. No new results. No longer than a quarter of a page.`],
 ['ex', 'Three titles for one study', R`The study: AdamW and a Muon hybrid on one small task with 3 to 30 seeds.`, [
   R`“Muon vs. Adam: Who Wins?” Catchy, but it promises a general answer.`,
   R`“An Empirical Study of Optimization.” Honest, and impossible to find or remember.`,
   R`“How Many Seeds to Compare Two Optimizers? A Case Study on a Small Regression Task.” Topic ✓ question ✓ scope ✓`]],
 ['an', R`A title is the label on a jar. If it says “Food”, nobody opens it. If it says “World’s best jam” and holds soup, nobody trusts the next jar.`],
 ['trap', R`Claiming causes in a title when you measured associations: “X Causes Y”.`],
 ['ck', { k: 'choice', q: R`Your study finds that pruning hurts rare languages more in two translation models. Which title fits?`, o: [
   [R`Pruning Is Harmful`, false, R`Far wider than two models and one kind of harm.`],
   [R`Pruning Hurts Low-Resource Languages More: Evidence from Two Translation Models`, true, R`The finding, the topic words and the scope are all there.`],
   [R`On Some Properties of Neural Networks`, false, R`It hides both the topic and the result.`]],
   hint: R`Check topic, finding and scope.`, sol: R`The title about low-resource languages states the finding and limits it to the evidence.` }]
]}
  ],
  practice: [
    [1, R`Put these in drafting order: abstract, main table, introduction, results, method.`, R`Which one depends on nothing else?`, R`Main table, results, method, introduction, abstract. The abstract comes last, because it summarises everything else.`],
    [1, R`Improve this axis pair: x “iter”, y “perf”.`, R`Name, unit and direction.`, R`x: “Training step (batch size 64)” or “Training tokens (billions)”. y: “Validation accuracy (%), higher is better”. Also state in the caption what the band around the line shows and how many runs were used.`],
    [2, R`Write a two-sentence results paragraph: method B $78.4$ (SD $0.5$), method A $77.1$ (SD $0.6$), 10 paired seeds, paired gap $1.3$, 95% interval $0.9$ to $1.7$, dataset D, 5 epochs.`, R`Sentence 1: the comparison. Sentence 2: the uncertainty and limits.`, R`“After 5 epochs on D, method B reached a mean accuracy of 78.4% (SD 0.5) and method A 77.1% (SD 0.6) over 10 paired seeds. The mean paired gap was 1.3 points (95% interval 0.9 to 1.7); we did not test other datasets or longer training.”`],
    [2, R`Write a complete caption for a line plot that shows validation loss against tokens for two methods, 5 seeds each, with bands.`, R`Message, content, conditions, caution.`, R`Example: “<b>The gap between the two filters appears after about 200M tokens and stays constant.</b> Lines show mean validation loss, bands show ±1 SD over 5 seeds. Both models have 20M parameters and use learning rates tuned with 8 trials each. The y-axis does not start at zero.”`],
    [2, R`Turn into prose with the group pattern: P1 tunes 8 optimizers on images. P2 tunes 11 on language. P3 finds that defaults favour Adam. Your work studies the number of seeds.`, R`Name what they share, then your difference.`, R`“Several benchmarks compare optimizers with separate tuning for each method, on images [P1] and on language [P2], and report that default settings can favour Adam [P3]. Together they show that the tuning protocol can change a ranking. We keep the tuning protocol fixed and study a different source of instability: the number of random seeds.”`],
    [3, R`Find four problems in: “Table 3 shows our method is significantly better (0.8712 vs 0.8698), proving that attention to rare tokens causes better generalization.”`, R`Look at “significantly”, the size, “proving” and “causes”.`, R`1. “Significantly” without a test or an interval. 2. The gap is $0.0014$ and nothing says how it compares with the noise. 3. “Proving”: an experiment supports a claim, it does not prove it. 4. “Causes” and “attention to rare tokens”: a mechanism is claimed without an ablation. Also missing: metric name, dataset and number of runs.<br>Repair: “In Table 3, our method has a slightly higher F1 (0.871 vs 0.870). We did not measure run-to-run variation, so we do not claim a reliable difference.”`],
    [3, R`Write the five introduction moves for a paper that finds: “Removing duplicates from fine-tuning data matters less than fixing wrong labels.”`, R`One sentence each. Put a number placeholder in the finding.`, R`Context: “Teams that fine-tune language models spend much of their effort on cleaning data.”<br>Problem: “With limited time, it is unclear which kind of cleaning pays off most.”<br>Gap: “Earlier studies examine duplicates and label errors separately, so their effects cannot be compared directly.” (Verify by searching.)<br>This paper: “We add controlled amounts of both defects to three datasets and measure the change in accuracy with equal tuning.”<br>Findings: “At equal rates, label errors reduced accuracy __ times as much as duplicates on all three datasets (Section 4).”`],
    [4, R`You have one page left and three results: a main comparison, an ablation that confirms your explanation, and an ablation that contradicts it on one dataset. What goes in the main text?`, R`What would a reader feel if they found the contradiction in the appendix by themselves?`, R`The main comparison and <b>both</b> ablation outcomes. Use one compact table for the two ablations and one sentence that names the contradiction: “On dataset C the gain remained after removing X, so X does not fully explain the effect.” Put extra plots in the appendix. Contradicting evidence about your central explanation belongs in the main text, because it changes what readers should believe. If you need space, shorten the introduction.`],
    [4, R`Write a full 150-word abstract for the 30-seed pilot study. Then mark each clause with the evidence that supports it.`, R`Use the figure tool in Lesson 9, then trace each number.`, R`Example: “New optimizers are often compared with AdamW using a few random seeds. Small samples can produce unstable rankings, but the size of this effect is rarely reported. We compare AdamW with a Muon hybrid, in which Muon updates one weight matrix and AdamW the remaining parameters, on a small regression task with matched initializations and an equal number of tuning trials. With three seeds, AdamW had a lower mean test error by 0.028. With thirty seeds, the mean paired gap was 0.0004 (95% interval −0.024 to 0.025), and gaps larger than 0.03 were ruled out for this data split. In this setting, a three-seed ranking would have been misleading. Our results cover a single task and equal update counts, not equal time. We release the code and all run records.”<br>Evidence: 0.028 → the three published pairs. 0.0004 and its interval → 30 reruns. “Ruled out 0.03” → the 90% interval −0.020 to 0.021, with the margin set beforehand. “Often compared with a few seeds” and “rarely reported” → these need citations in the introduction, or must be softened.`]
  ]
});
}
