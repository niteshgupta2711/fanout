{
COURSE.push({
  id: 'c6', num: '6', title: 'Clear sentences, LaTeX and revision', blurb: 'Make every paragraph easy to follow, typeset it properly, cite correctly and revise in passes.',
  lessons: [
{ id: 'l1', lv: 1, title: 'One paragraph, one point', goal: 'Build paragraphs whose first sentence carries the message.', b: [
 ['p', R`A busy reader reads the first sentence of each paragraph. If those sentences alone tell your story, your paper is well organised.`],
 ['rule', 'Paragraph recipe', R`<b>First sentence:</b> the point.<br><b>Middle:</b> evidence, example or reason.<br><b>Last sentence:</b> the consequence, or a bridge to what follows.<br>If you find a second point, start a second paragraph.`],
 ['an', R`Each paragraph is a drawer with a label on the front. The label is the first sentence.`],
 ['ex', 'Move the point to the front', R`“We used three datasets. We trained with five seeds. The loss was measured at the end. In all cases the filter helped.”`, [
   R`Find the point. It is the last sentence: the filter helped.`,
   R`Put it first: “The filter lowered the final loss on all three datasets.”`,
   R`Follow with the support: “Across five seeds per dataset, the mean reduction was between 0.8% and 1.4% (Table 2).”`,
   R`Move “We used… we trained…” to the setup section, where it belongs.`]],
 ['trap', R`Building suspense. In a novel the answer comes last. In a paper it comes first.`],
 ['ck', { k: 'choice', q: R`Which is the best first sentence for a paragraph about an ablation?`, o: [
   [R`Next, we discuss the ablation study.`, false, R`It announces a topic but makes no point.`],
   [R`Removing the warmup phase accounts for most of the gain.`, true, R`The reader has the result at once.`],
   [R`Ablation studies are common in machine learning.`, false, R`True and useless here.`]],
   hint: R`Which one could stand alone in a summary?`, sol: R`“Removing the warmup phase accounts for most of the gain” is a statement with content.` }]
]},
{ id: 'l2', lv: 2, title: 'Old before new', goal: 'Order the words in a sentence so that sentences connect.', b: [
 ['p', R`Readers understand a sentence best when it <b>starts</b> with something they already know and <b>ends</b> with what is new. The new thing at the end of one sentence can then open the next one.`],
 ['rule', 'Three habits', R`<b>Start with the known.</b> Link to the previous sentence.<br><b>End with the important.</b> The last words get the stress.<br><b>Keep subject and verb close together.</b> Long insertions between them make readers lose the thread.`],
 ['ex', 'Repair the flow', R`“Muon orthogonalizes the momentum matrix. A few iterations of a polynomial are used for the orthogonalization. The avoidance of a full SVD is the benefit of this.”`, [
   R`Sentence 1 ends with “the momentum matrix”, but the new idea is orthogonalization.`,
   R`Rewrite: “Muon replaces the momentum matrix with a nearly orthogonal one.”`,
   R`Start the next sentence with the known part: “To make the matrix orthogonal, it applies a polynomial a few times.”`,
   R`And again: “This iteration avoids the cost of a full SVD.” Each sentence picks up where the previous one stopped ✓`]],
 ['an', R`In a relay race, the next runner must be standing where the baton arrives.`],
 ['trap', R`Changing a term for variety: “method”, then “approach”, then “framework”, then “system”. Readers will think these are four things. One thing, one name, always.`],
 ['ck', { k: 'choice', q: R`Previous sentence: “We store all results in one log file.” Which continuation flows best?`, o: [
   [R`A script that checks for missing runs reads this file every night.`, false, R`Grammatical, but the known item, the file, arrives late.`],
   [R`This file is checked every night for missing runs.`, true, R`It starts with the known item and ends with the new information.`],
   [R`Missing runs are bad.`, false, R`There is no visible link to the log file.`]],
   hint: R`Which one begins with the log file?`, sol: R`“This file” connects directly to the previous sentence. The passive voice is a good choice here, because it puts the known item first.` }]
]},
{ id: 'l3', lv: 2, title: 'Words with the right strength', goal: 'Match verbs and hedges to the strength of the evidence.', b: [
 ['p', R`To <b>hedge</b> is to soften a statement. Too little hedging makes you wrong. Too much makes you useless. Choose one word of the right strength.`],
 ['rule', 'A ladder of verbs', R`<table class="t"><thead><tr><th>Evidence</th><th>Verb</th></tr></thead><tbody>
<tr><td>A complete proof</td><td>proves</td></tr>
<tr><td>Repeated, controlled experiments</td><td>shows, demonstrates (in this setting)</td></tr>
<tr><td>One controlled experiment</td><td>indicates, supports</td></tr>
<tr><td>A pattern without a control</td><td>suggests, is consistent with</td></tr>
<tr><td>No test yet</td><td>may, we hypothesize</td></tr></tbody></table>`],
 ['ex', 'Cut double hedges', R`“These results may possibly suggest that B could potentially help in some cases.”`, [
   R`Count the hedges: may, possibly, suggest, could, potentially, in some cases. That makes six.`,
   R`What do you know? B helped on 3 of 4 datasets.`,
   R`Say it: “B lowered the loss on three of the four datasets.” No hedge is needed, because it is an observation.`,
   R`Hedge only the interpretation: “This suggests that B depends on dataset size.”`]],
 ['an', R`Salt: none is bland, a spoonful is inedible, a pinch is right.`],
 ['trap', R`Using <b>significant</b> to mean “large”. In a paper, readers will expect a statistical test. Write “large”, or give the number.`],
 ['ck', { k: 'choice', q: R`You observed, without any controlled test, that models with more layers in public reports have higher scores. Which wording fits?`, o: [
   [R`Depth causes higher scores.`, false, R`Deeper models in those reports also differ in data, budget and date.`],
   [R`In these reports, deeper models tend to have higher scores, although other factors differ as well.`, true, R`It describes the pattern and names the weakness.`],
   [R`Our data prove the importance of depth.`, false, R`Nothing here is a proof.`]],
   hint: R`A pattern without a control allows only a weak verb.`, sol: R`“Tend to” together with the caveat matches the evidence.` }]
]},
{ id: 'l4', lv: 2, title: 'Say it in fewer words', goal: 'Shorten a draft by a quarter without losing content.', b: [
 ['p', R`Page limits are strict and attention is short. Almost every first draft can lose a quarter of its words and become clearer.`],
 ['rule', 'Common cuts', R`<table class="t"><thead><tr><th>Long</th><th>Short</th></tr></thead><tbody>
<tr><td>in order to</td><td>to</td></tr>
<tr><td>due to the fact that</td><td>because</td></tr>
<tr><td>a large number of</td><td>many</td></tr>
<tr><td>perform an evaluation of</td><td>evaluate</td></tr>
<tr><td>it is important to note that</td><td>(delete)</td></tr>
<tr><td>has the ability to</td><td>can</td></tr>
<tr><td>novel, very, extensive, comprehensive</td><td>(delete, or give a number)</td></tr></tbody></table>`],
 ['ex', 'Cut one sentence', R`“It is important to note that we perform an evaluation of our approach on a large number of datasets in order to demonstrate its effectiveness.” (25 words)`, [
   R`Delete the opening: “We perform an evaluation of our approach on a large number of datasets in order to demonstrate its effectiveness.”`,
   R`Free the verb: “We evaluate our approach on a large number of datasets in order to…”`,
   R`Replace the vague amount: “on 12 datasets”.`,
   R`The purpose is obvious, so delete it: “We evaluate our approach on 12 datasets.” Seven words, and more information than before ✓`]],
 ['an', R`Pack your suitcase, then take out a third. You will not miss it, and you can walk faster.`],
 ['trap', R`Cutting the conditions to save space. “On this task, after 80 updates” are the most valuable words in the sentence. Cut decoration, never scope.`],
 ['ck', { k: 'choice', q: R`What is the best short version of “We make use of a learning rate which has a value of 0.01”?`, o: [
   [R`We use a learning rate of 0.01.`, true, R`All the content, half the words.`],
   [R`We use a small learning rate.`, false, R`Shorter, but the number is gone.`],
   [R`Learning rates are used.`, false, R`This has lost everything useful.`]],
   hint: R`Keep every fact and remove everything else.`, sol: R`Verb + object + value: “We use a learning rate of 0.01.”` }]
]},
{ id: 'l5', lv: 2, title: 'Notation without pain', goal: 'Introduce symbols that a reader can remember.', b: [
 ['p', R`Every new symbol is a small debt that the reader has to carry. Introduce few of them, define each at its first use, and never reuse one for a second meaning.`],
 ['rule', 'Common conventions', R`Scalars: $a, \eta$. Vectors: $\mathbf x$ (bold, small). Matrices: $\mathbf W$ or $W$ (capital). Sets: $\mathcal D$. Expected value: $\mathbb E$. Indices: $i, j, t$. Estimates carry a hat: $\hat\mu$.<br><br>Give the <b>shape</b> when you define a matrix: $W \in \mathbb R^{8\times2}$. An equation is part of a sentence, so punctuate it.`],
 ['ex', 'Define, then use', R`“The loss is $L = \frac1N\sum_i (f(x_i)-y_i)^2$.” What is missing?`, [
   R`$N$ has not been defined: is it the batch or the dataset?`,
   R`$f$ needs its parameters: write $f_\theta$.`,
   R`$x_i, y_i$ need a source.`,
   R`Repaired: “Given $N$ training pairs $(x_i, y_i)$ and a network $f_\theta$ with parameters $\theta$, we minimize $L(\theta) = \frac1N\sum_{i=1}^N\big(f_\theta(x_i)-y_i\big)^2$.” ✓`]],
 ['an', R`Introduce guests by name before you start talking about them.`],
 ['trap', R`Adding equations to look rigorous. If words are just as exact and quicker to read, use words. If words are ambiguous, use an equation.`],
 ['ck', { k: 'choice', q: R`Your paper uses $\alpha$ for the learning rate in Section 2 and for the LoRA scale in Section 4. What should you do?`, o: [
   [R`Nothing, because the context makes it clear.`, false, R`A reader who jumps to Section 4 will be confused.`],
   [R`Give one of them another symbol everywhere, for example $\eta$ for the learning rate.`, true, R`One symbol, one meaning, throughout the paper.`],
   [R`Write $\alpha$ in a different colour.`, false, R`Colour disappears in print and for some readers.`]],
   hint: R`One symbol, one meaning.`, sol: R`Rename one of the two throughout, and check figures and appendix too.` }]
]},
{ id: 'l6', lv: 1, title: 'Your first LaTeX file', goal: 'Compile a complete paper skeleton.', b: [
 ['p', R`<b>LaTeX</b> turns a plain text file with commands into a typeset PDF. You describe the structure, and it handles numbering, references and layout. You can install a distribution such as TeX Live, or use an online editor such as Overleaf.`],
 ['rule', 'The skeleton', R`<pre class="code"><code>\documentclass{article}
\usepackage{amsmath}    % equations
\usepackage{graphicx}   % figures
\usepackage{booktabs}   % clean tables
\usepackage[hidelinks]{hyperref}

\title{How Many Seeds to Compare Two Optimizers?}
\author{Your Name}

\begin{document}
\maketitle
\begin{abstract}
Five sentences go here.
\end{abstract}

\section{Introduction}
\section{Related Work}
\section{Method}
\section{Results}
\section{Limitations}
\section{Conclusion}

\bibliographystyle{plain}
\bibliography{refs}   % reads refs.bib

\appendix
\section{Hyperparameters}
\end{document}</code></pre>`],
 ['ex', 'What each piece does', R`Read the file from top to bottom.`, [
   R`<code>\documentclass</code> selects the layout. A conference gives you its own style file for this. Never change its margins or fonts.`,
   R`Everything before <code>\begin{document}</code> is the <b>preamble</b>: packages and settings.`,
   R`<code>\section{…}</code> creates numbered headings. A <code>%</code> starts a comment, which is not printed.`,
   R`Compile with <code>latexmk -pdf paper.tex</code>. It repeats the steps until all references are resolved.`]],
 ['an', R`Word is like painting a wall by hand. LaTeX is like giving the painter a plan. It is slower on the first day and faster on every day after.`],
 ['trap', R`Leaving private remarks in <code>%</code> comments. arXiv publishes your source files, so strip comments before uploading.`],
 ['ck', { k: 'choice', q: R`What does a <code>%</code> do in a LaTeX file?`, o: [
   [R`It prints a percent sign.`, false, R`To print one, write <code>\%</code>.`],
   [R`It starts a comment, so the rest of the line is ignored.`, true, R`That is also why “90% of cases” loses its ending if you forget the backslash.`],
   [R`It ends the document.`, false, R`That is <code>\end{document}</code>.`]],
   hint: R`Look at the comments in the skeleton.`, sol: R`The rest of the line is ignored. Write <code>\%</code> for a visible percent sign.` }]
]},
{ id: 'l7', lv: 2, title: 'Equations, figures and tables in LaTeX', goal: 'Insert numbered elements and refer to them without typing numbers.', b: [
 ['p', R`Give each element a <code>\label</code> and refer to it with <code>\ref</code>. When you insert a new figure, every number updates itself.`],
 ['rule', 'Three patterns to copy', R`<pre class="code"><code>\begin{equation}\label{eq:mse}
  L(\theta) = \frac{1}{N}\sum_{i=1}^{N}\bigl(f_\theta(x_i)-y_i\bigr)^2 .
\end{equation}
We minimize Eq.~\eqref{eq:mse}.

\begin{figure}[t]
  \centering
  \includegraphics[width=\linewidth]{gaps.pdf}
  \caption{Thirty paired seeds do not separate the two optimizers.}
  \label{fig:gaps}
\end{figure}

\begin{table}[t]
  \centering
  \caption{Test MSE after 80 updates (mean and SD, 3 seeds).}
  \label{tab:main}
  \begin{tabular}{lcc}
    \toprule
    Method      &amp; Mean $\downarrow$ &amp; SD \\
    \midrule
    AdamW       &amp; 0.321 &amp; 0.158 \\
    Muon hybrid &amp; 0.349 &amp; 0.091 \\
    \bottomrule
  \end{tabular}
\end{table}</code></pre>`],
 ['ex', 'Read the table code', R`What does <code>{lcc}</code> mean, and where does the number come from?`, [
   R`<code>l</code>, <code>c</code>, <code>c</code>: one left-aligned column and two centred ones.`,
   R`<code>&amp;</code> separates columns and <code>\\</code> ends a row.`,
   R`The number is created by <code>\caption</code>. So <code>\label</code> must come <b>after</b> <code>\caption</code>, or it points to the section instead.`,
   R`In the text: <code>Table~\ref{tab:main}</code>. The <code>~</code> is a space that never breaks across lines.`]],
 ['p', R`Export plots as vector files (PDF), so they stay sharp at every zoom. Set the font size in the plot so that it matches the text after scaling.`],
 ['an', R`Labels are like coat-check tickets. You keep the ticket, and the cloakroom may rearrange the coats as it likes.`],
 ['trap', R`Copying numbers by hand from the terminal into the table. Let your analysis script write the rows to a <code>.tex</code> file and load it with <code>\input{results.tex}</code>. Then the paper cannot disagree with the data.`],
 ['ck', { k: 'choice', q: R`Your text says “Table 2”, but the reference in the PDF shows the section number “4”. What is the likely cause?`, o: [
   [R`<code>\label</code> was placed before <code>\caption</code>.`, true, R`The label then stores the number of the surrounding section.`],
   [R`The table is too wide.`, false, R`That causes an “overfull” warning, not a wrong number.`],
   [R`<code>booktabs</code> is missing.`, false, R`Then <code>\toprule</code> would cause an error.`]],
   hint: R`Which command creates the number?`, sol: R`<code>\caption</code> creates the table number, so the label must follow it.` }]
]},
{ id: 'l8', lv: 2, title: 'Citations done properly', goal: 'Cite correct sources in the correct place, with correct entries.', b: [
 ['p', R`Citations give credit, support facts and help readers go further. Cite every borrowed idea, dataset, tool, figure and number.`],
 ['rule', 'From entry to citation', R`In <code>refs.bib</code>:<pre class="code"><code>@article{wen2025fantastic,
  title   = {Fantastic Pretraining Optimizers and Where to Find Them},
  author  = {Wen, Kaiyue and Hall, David and Ma, Tengyu and Liang, Percy},
  journal = {arXiv preprint arXiv:2509.02046},
  year    = {2025}
}</code></pre>In the text, with the <code>natbib</code> package:<br><code>\citet{wen2025fantastic}</code> → “Wen et al. (2025) find…”<br><code>\citep{wen2025fantastic}</code> → “…shrinks with size (Wen et al., 2025).”`],
 ['ex', 'Check one reference', R`Before you cite, spend one minute per entry.`, [
   R`Open the paper. Does it exist, with exactly this title and these authors?`,
   R`Find the sentence, table or figure that supports your statement. If you cannot find it, do not cite it for that.`,
   R`Was it published after the preprint? Then cite the published version.`,
   R`Protect capitals in the title: <code>{LoRA}</code>, <code>{BERT}</code>. Otherwise some styles print “Lora”.`]],
 ['an', R`A citation is a road sign. If it points to a road that does not exist, people stop trusting all your signs.`],
 ['p', R`<b>Plagiarism</b> is using someone’s words or ideas as if they were your own. Changing a few words is still plagiarism. Close the source, write the idea from understanding, then cite it. Use quotation marks for exact words. Reusing your own published text without saying so is a problem as well.`],
 ['trap', R`Citing a paper you have read only as a citation in another paper. Errors travel that way for decades. Read the original passage.`],
 ['ck', { k: 'choice', q: R`Which is the correct sentence form for an author who is the subject of the sentence?`, o: [
   [R`<code>\citep{lee2024} show that…</code>`, false, R`This prints “(Lee et al., 2024) show that…”, which reads badly.`],
   [R`<code>\citet{lee2024} show that…</code>`, true, R`This prints “Lee et al. (2024) show that…”.`],
   [R`<code>[Lee] show that…</code>`, false, R`Typed by hand, it is not linked to the reference list.`]],
   hint: R`t is for textual, p is for parenthetical.`, sol: R`<code>\citet</code> makes the authors part of the sentence.` }]
]},
{ id: 'l9', lv: 3, title: 'Pseudocode and proofs', goal: 'Present an algorithm or a proof that a reader can check step by step.', b: [
 ['p', R`Pseudocode explains an algorithm without programming details. A proof explains why a statement must be true. Both fail when a step is hidden.`],
 ['rule', 'Pseudocode', R`State inputs, outputs and settings with defaults. Number the lines. Use the same symbols as in the text. One idea per line, and at most about 15 lines.<pre class="code"><code>Input: weights W (m x n), learning rate eta, momentum mu = 0.95
1  M = 0
2  repeat for each training step
3      G = gradient of the loss at W
4      M = mu * M + (1 - mu) * G
5      O = approximate orthogonal factor of M
6      W = W - eta * O</code></pre>`],
 ['rule', 'Theorems', R`<b>Assumptions</b> first, all of them. Then the <b>statement</b>. Then one or two sentences on <b>what it means</b>. Then the <b>proof</b>, or a sketch with the full version in the appendix. Give each step a reason.`],
 ['ex', 'A small statement with its proof', R`Claim: with two independent, equally good methods and continuous scores, the chance that B beats A on all of $n$ paired seeds is $2^{-n}$.`, [
   R`Assumptions: within each pair, both orders are equally likely. Pairs are independent. Ties have probability zero.`,
   R`For one pair, $P(B \gt A) = \tfrac12$, by symmetry and because there are no ties.`,
   R`By independence, the probabilities multiply: $(\tfrac12)^n$. ∎`,
   R`Meaning: for $n = 3$ this is $\tfrac18$ for B, and $\tfrac14$ for “one of the two wins all three”. Agreement of three seeds is weak evidence.`,
   R`Test it with the extreme case $n = 1$: probability $\tfrac12$ ✓`]],
 ['an', R`A proof is a staircase. A reader can climb a hundred small steps. One missing step stops everybody.`],
 ['trap', R`The words “clearly”, “obviously” and “it is easy to see”. They usually mark the place where the error is. Write the step.`],
 ['ck', { k: 'choice', q: R`A theorem assumes a convex loss. Your experiments use a neural network, whose loss is not convex. What should you write?`, o: [
   [R`The theorem proves that our method works for neural networks.`, false, R`The assumption fails for neural networks, so the theorem does not apply to them.`],
   [R`The theorem covers the convex case; for neural networks we provide experiments only.`, true, R`It separates what is proven from what is observed.`],
   [R`Nothing, since everyone knows.`, false, R`Readers should not have to discover the mismatch.`]],
   hint: R`Does the assumption hold in the experiment?`, sol: R`State plainly that the theory motivates the method and that the experiments test it outside the assumptions.` }]
]},
{ id: 'l10', lv: 2, title: 'Revise in passes', goal: 'Improve a draft one layer at a time and use feedback well.', b: [
 ['p', R`You cannot fix logic, sentences and commas at the same time. Go from large to small. There is no point in polishing a paragraph that will be deleted.`],
 ['rule', 'Six passes', R`1. <b>Claims:</b> list every claim with its evidence. Fix or remove unsupported ones.<br>2. <b>Structure:</b> read only the first sentences of the paragraphs. Do they tell the story?<br>3. <b>Figures:</b> are they understandable without the text?<br>4. <b>Paragraphs:</b> one point each, old before new.<br>5. <b>Sentences:</b> cut words, check the strength of the verbs.<br>6. <b>Details:</b> numbers match the logs, symbols are defined, references are correct, spelling.`],
 ['ex', 'A claims table', R`Take the abstract from Chapter 5 and trace it.`, [
   R`“With three seeds, AdamW had a lower mean test error by 0.028” → Table 1 ✓`,
   R`“With thirty seeds, the mean paired gap was 0.0004” → Figure 2 and <code>runs.jsonl</code> ✓`,
   R`“New optimizers are often compared using a few seeds” → no evidence yet ✗`,
   R`Choose: cite studies that counted seeds, count them yourself in 20 papers, or write “sometimes”.`]],
 ['p', R`<b>Ask for feedback early</b>, with a precise question: “After page 1, what do you think we claim?” If the reader is confused, the text is at fault, even if the answer is on page 5. Give coauthors at least a week, and get everyone’s approval before you submit.`],
 ['an', R`A sculptor starts with a big hammer and finishes with sandpaper. Nobody begins with sandpaper.`],
 ['trap', R`Explaining to a confused reader instead of changing the text. You will not be standing next to the reviewer.`],
 ['ck', { k: 'choice', q: R`You have three hours before sending a draft to a colleague. What do you do first?`, o: [
   [R`Fix commas and spacing`, false, R`That is pass 6. The paragraph may still be cut.`],
   [R`List the claims and check each one against its evidence`, true, R`An unsupported claim is the most expensive problem to find late.`],
   [R`Choose a nicer font`, false, R`The venue decides the font.`]],
   hint: R`Large before small.`, sol: R`Pass 1: claims and evidence.` }]
]},
{ id: 'l11', lv: 3, title: 'Using AI tools honestly', goal: 'Use language models for writing without risking your credibility.', b: [
 ['p', R`Language models can help with grammar, with finding unclear passages and with LaTeX errors. They also invent facts and references with full confidence. Your name is on the paper, so every error is yours.`],
 ['rule', 'Working rules', R`• A language model cannot be an author, because it cannot take responsibility. arXiv and NeurIPS both state this.<br>• Verify every fact, number, citation and line of code it produces.<br>• Follow the venue’s disclosure rule. They differ: ICML 2027 requires an AI Disclosure Statement, although routine spelling and grammar help is exempt. NeurIPS 2026 asks for a description when AI use is an important or unusual part of the method.<br>• Do not paste confidential material, such as papers you are reviewing, into a tool that is not allowed for it.<br>• Rules change every year. Read the current page before you submit.`],
 ['ex', 'Good and bad requests', R`You want help with a draft.`, [
   R`Good: “Which sentence in this paragraph is hardest to follow, and why?” You decide and rewrite.`,
   R`Good: “Act as a sceptical reviewer. List claims here that lack support.” You check each point.`,
   R`Risky: “Write my related work section.” It may describe papers that do not exist, and the ideas are not yours.`,
   R`Forbidden: hidden instructions in the PDF aimed at a reviewer’s AI tool. This is treated as misconduct and can lead to rejection.`]],
 ['an', R`A calculator is welcome in the exam if the rules allow it. You still have to know which numbers to type, and you sign the answer sheet.`],
 ['trap', R`Letting a tool “improve” a sentence and not noticing that it changed the claim, for example from “was lower in three runs” to “consistently outperforms”. Compare the meaning, not only the style.`],
 ['ck', { k: 'choice', q: R`An assistant suggests a perfect reference with title, authors and a link. What do you do?`, o: [
   [R`Add it, because the format is right.`, false, R`Invented references are often perfectly formatted.`],
   [R`Open the paper, confirm that it exists, and read the part you want to cite.`, true, R`Only the source itself can confirm it.`],
   [R`Ask the assistant whether it is sure.`, false, R`It may confirm its own invention.`]],
   hint: R`Who is responsible if it does not exist?`, sol: R`Verify in the original. arXiv and conferences may penalise invented references.` }]
]}
  ],
  practice: [
    [1, R`Rewrite with the point first: “There were 12 annotators. Each saw 50 items. Agreement was 0.81. The labels are reliable enough for training.”`, R`What is the reader supposed to believe?`, R`“The labels are reliable enough for training: 12 annotators, who each labelled 50 items, reached an agreement of 0.81.” Also name the agreement measure, for example Cohen’s or Fleiss’ kappa.`],
    [1, R`Shorten: “Due to the fact that the model has the ability to overfit, we make use of early stopping.”`, R`Three phrases in the cut table.`, R`“Because the model can overfit, we use early stopping.” Eighteen words became nine, and every fact is still there.`],
    [2, R`Write the LaTeX for: a numbered equation for the standard error, labelled, and a sentence that refers to it.`, R`Use <code>equation</code>, <code>\label</code> and <code>\eqref</code>.`, R`<pre class="code"><code>\begin{equation}\label{eq:se}
  \mathrm{SE} = \frac{s}{\sqrt{n}} ,
\end{equation}
where $s$ is the standard deviation over $n$ seeds.
All error bars show the standard error in Eq.~\eqref{eq:se}.</code></pre>`],
    [2, R`Choose the verb: (a) three controlled experiments agree, (b) a correlation in public data, (c) a full derivation.`, R`Use the ladder in Lesson 3.`, R`(a) “shows, in these three settings”. (b) “is consistent with” or “suggests”, with the uncontrolled factors named. (c) “proves”, under the stated assumptions.`],
    [2, R`Find every undefined or reused symbol: “We update $w$ with $w \leftarrow w - \alpha g$, where the batch has size $n$. Accuracy $\alpha$ is averaged over $n$ seeds.”`, R`Two symbols have two jobs.`, R`$\alpha$ is both the learning rate and the accuracy. $n$ is both the batch size and the number of seeds. $g$ is not defined. Repair: “We update the weights $w$ with $w \leftarrow w-\eta g$, where $g$ is the mean gradient over a batch of $B$ examples and $\eta$ is the learning rate. Accuracy is averaged over $n$ seeds.”`],
    [3, R`Edit for flow and accuracy: “Significant improvements are obtained by our framework. The approach is novel. State-of-the-art is outperformed by the system on 2 of 5 tasks.”`, R`One name, one message, honest scope.`, R`“Our method outperformed the strongest baseline on two of the five tasks (Table 2). On the other three, the baseline was equal or better.” Changes: one name instead of three, “novel” deleted, “significant” removed because no test is given, and the three tasks without a gain are now visible.`],
    [3, R`Write a disclosure statement for a paper where a language model fixed grammar and also generated 2,000 synthetic training examples that you filtered.`, R`Two different uses, two different levels of importance.`, R`“We used [model, version] to correct grammar in the manuscript. We also used [model, version] to generate 2,000 candidate training examples with the prompt in Appendix C. Two authors reviewed all examples and removed 340. We verified all statements and take responsibility for the content.”<br>The second use is part of the method. It must also appear in the Method section, with the prompts, the settings, the filtering rule and the licence terms of the model.`],
    [4, R`Prove, in the format of Lesson 9, that averaging $n$ independent runs with equal variance divides the variance by $n$. Then name one realistic violation.`, R`Use $\mathrm{Var}(aX) = a^2\mathrm{Var}(X)$, and that variances of independent terms add.`, R`<b>Assumptions:</b> $X_1,\dots,X_n$ are independent with variance $\sigma^2$.<br><b>Claim:</b> $\mathrm{Var}(\bar X) = \sigma^2/n$.<br><b>Proof:</b> $\mathrm{Var}(\bar X) = \mathrm{Var}\big(\frac1n\sum X_i\big) = \frac1{n^2}\mathrm{Var}\big(\sum X_i\big)$ by scaling. By independence, the variance of the sum is $n\sigma^2$. So $\mathrm{Var}(\bar X) = \sigma^2/n$. ∎<br><b>Meaning:</b> four times the runs halve the standard error.<br><b>Violation:</b> runs that share a data split. If every pair has correlation $\rho$, then $\mathrm{Var}(\bar X) = \frac{\sigma^2}{n}\big(1+(n-1)\rho\big)$, which approaches $\rho\sigma^2$ and never reaches zero, however many seeds you add.`],
    [4, R`Take one page of your own writing and run all six passes. Record the word count before and after, and every claim you changed.`, R`Do pass 1 on paper, with a two-column table.`, R`Grade yourself:<br>• Every claim has a pointer to evidence, a citation, or was deleted.<br>• First sentences alone form a readable summary.<br>• At least 15% fewer words, with no condition or number lost.<br>• One name for each thing.<br>• Another person can state your main claim after one reading. This last test is the only one that really counts, so ask someone.`]
  ]
});
}
