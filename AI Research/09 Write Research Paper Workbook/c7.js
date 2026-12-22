{
COURSE.push({
  id: 'c7', num: '7', title: 'Publish, survive review, stay honest', blurb: 'Share a preprint, choose a venue, pass the formal checks, answer reviewers, and release work that others can use.',
  lessons: [
{ id: 'l1', lv: 1, title: 'Preprint, review, publication', goal: 'Tell apart a shared manuscript and an accepted paper.', b: [
 ['p', R`A <b>preprint</b> is a manuscript that you make public yourself, usually on arXiv. <b>Peer review</b> means that other researchers read it and judge it. An <b>accepted paper</b> has passed that review at a conference or journal.`],
 ['rule', 'What each one tells a reader', R`<b>Preprint:</b> “This is what we claim, and here is the date.” Nobody has confirmed it.<br><b>Accepted paper:</b> “A few experts found the claims and evidence good enough for this venue.” They rarely rerun the experiments.<br><b>Independent replication:</b> “Someone else obtained a consistent result.” This is the strongest of the three.`],
 ['an', R`A preprint is a dish you serve to friends. Peer review is a restaurant critic. A replication is another cook who makes the dish from your recipe and gets the same taste.`],
 ['ex', 'Describe the status correctly', R`Your manuscript is on arXiv and under review at a conference.`, [
   R`Correct: “available as a preprint on arXiv”.`,
   R`Not correct: “published at arXiv”, since readers may think it was reviewed.`,
   R`Check the venue’s rules before naming it. NeurIPS 2026, for example, does not allow the public version to say that it is under review there.`,
   R`After acceptance, update the arXiv entry with the venue and the final version.`]],
 ['trap', R`Treating acceptance as proof, or rejection as disproof. Both are noisy judgements by a few busy people.`],
 ['ck', { k: 'choice', q: R`A blog post says: “A new arXiv paper proves that X works.” What is the careful reading?`, o: [
   [R`X works, because arXiv checks its papers.`, false, R`arXiv moderates for topic and basic form. It does not review correctness.`],
   [R`The authors claim that X works; the evidence still has to be examined.`, true, R`A preprint is a claim made in public.`],
   [R`X does not work, because it was not reviewed.`, false, R`Missing review is not evidence against the claim.`]],
   hint: R`What does arXiv check?`, sol: R`Read the evidence yourself, or look for reviews and replications.` }]
]},
{ id: 'l2', lv: 2, title: 'Put a paper on arXiv', goal: 'Prepare and submit a preprint without surprises.', b: [
 ['p', R`arXiv is free, and it gives your work a date and a permanent address. These rules were checked in December 2026. Read the help pages again before you submit, because they do change.`],
 ['rule', 'What you need', R`<b>Account and endorsement.</b> Before your first submission in a category, you may need an <b>endorsement</b>. Since 21 January 2026, an institutional email address alone is no longer enough for new authors. Ask your advisor, a coauthor or a colleague who publishes in that category.<br><b>Source files.</b> If you wrote it in LaTeX, upload the source, not the PDF made from it.<br><b>Abstract.</b> At most 1,920 characters.<br><b>Category.</b> For example cs.LG (machine learning) or cs.CL (language).<br><b>Licence.</b> The choice cannot be reversed. CC BY 4.0 allows reuse with credit. The arXiv licence only allows arXiv to distribute it.<br><b>Consent</b> of every coauthor.`],
 ['ex', 'Submission day', R`You want to post the paper this week.`, [
   R`Clean the source: remove <code>%</code> comments, unused files and old drafts, because the source is public. Use simple file names without spaces.`,
   R`Upload, let arXiv compile it, and read <b>every page</b> of the resulting PDF. Look for missing figures and “??” references.`,
   R`Submissions received by 14:00 US Eastern time on a weekday are generally announced at 20:00 the same day.`,
   R`Before the announcement you can still edit or delete. Afterwards it stays: you can add a new version (v2) or withdraw it with a public reason, but earlier versions remain readable.`]],
 ['p', R`In computer science, arXiv accepts <b>survey and position papers</b> only after a journal or conference has accepted them with full peer review (rule announced in October 2025). Ordinary research papers are not affected.`],
 ['an', R`Posting to arXiv is like carving into stone. You can carve a correction next to it, but you cannot erase the first line.`],
 ['trap', R`Posting early “to claim the idea” with a mistake inside. Version 1 stays visible forever.`],
 ['ck', { k: 'choice', q: R`Two days after your paper is announced, you find an error in Table 2. What can you do?`, o: [
   [R`Delete the paper and submit it again as new.`, false, R`Announced papers cannot be removed, and corrections should not be new submissions.`],
   [R`Submit a replacement (v2) and describe the correction in the comments field.`, true, R`Readers see the new version first and can still open v1.`],
   [R`Nothing, until someone notices.`, false, R`You know of an error. Correct it as soon as you can.`]],
   hint: R`What happens after an announcement?`, sol: R`Replace it with a corrected version and say what changed.` }]
]},
{ id: 'l3', lv: 2, title: 'Choose a venue', goal: 'Match a paper with the place where it will be read and judged fairly.', b: [
 ['p', R`In machine learning, conferences are the main venues. Journals exist too, and some of them accept papers all year round.`],
 ['rule', 'The options', R`<table class="t"><thead><tr><th>Type</th><th>Examples</th><th>Good for</th></tr></thead><tbody>
<tr><td>General ML conference</td><td>NeurIPS, ICML, ICLR</td><td>Results of wide interest; fixed deadlines</td></tr>
<tr><td>Area conference</td><td>ACL, EMNLP (language); CVPR (vision); MLSys (systems)</td><td>Readers who know your problem</td></tr>
<tr><td>Journal with rolling submission</td><td>TMLR, JMLR</td><td>Careful work, no deadline; TMLR judges whether claims are supported and of interest to some readers</td></tr>
<tr><td>Workshop</td><td>Attached to the conferences</td><td>Early work and first papers; often non-archival</td></tr></tbody></table>`],
 ['ex', 'Choose for the seed study', R`A careful empirical study on small tasks, by a first-time author.`, [
   R`Who would change their behaviour after reading it? People who compare optimizers.`,
   R`Is it a broad breakthrough? No. A top conference would probably ask for larger models.`,
   R`Good first step: a workshop on optimization or on reproducibility. The feedback is quick and the page limit is short.`,
   R`Next step: add several tasks and sizes, then submit to TMLR, where support for the claims counts more than excitement.`]],
 ['p', R`Read five recent papers from the venue. If none resembles yours, choose another one. Beware of <b>predatory</b> journals that promise acceptance within days for a fee.`],
 ['an', R`Do not take your chess problem to a poetry evening, however good it is.`],
 ['trap', R`Choosing by fame alone. A paper that suits its audience is read, cited and used. A mismatch costs you half a year.`],
 ['ck', { k: 'choice', q: R`“Non-archival” in a workshop call means:`, o: [
   [R`The paper is secret.`, false, R`Workshop papers are often shown on a website.`],
   [R`It does not count as a formal publication, so a fuller version can usually be submitted elsewhere.`, true, R`Check the rules of the next venue as well.`],
   [R`The paper has not been read by anyone.`, false, R`Many workshops do have a light review.`]],
   hint: R`Think about later submission.`, sol: R`Non-archival workshops normally allow a later full publication.` }]
]},
{ id: 'l4', lv: 2, title: 'Rules that cause instant rejection', goal: 'Pass the formal checks before any reviewer reads the science.', b: [
 ['p', R`A <b>desk rejection</b> happens before review, because a rule was broken. It is the saddest way to lose months of work, and it can always be avoided.`],
 ['rule', 'Two venues, as checked in December 2026', R`<table class="t"><thead><tr><th></th><th>NeurIPS 2026</th><th>ICML 2027</th></tr></thead><tbody>
<tr><td>Main text</td><td>9 pages</td><td>8 pages</td></tr>
<tr><td>Accepted version</td><td>1 extra page</td><td>9 pages</td></tr>
<tr><td>Does not count</td><td>References, appendix, checklist</td><td>References, appendix, AI statement</td></tr>
<tr><td>Extra section</td><td>Paper checklist (mandatory)</td><td>AI Disclosure Statement</td></tr>
<tr><td>Review</td><td>Double-blind</td><td>Double-blind</td></tr></tbody></table>For ICML 2027, abstracts are due on 14 January 2027 and papers on 22 January 2027 (end of day, “anywhere on Earth”). Each submission there must also name an author who will review for the conference.`],
 ['p', R`<b>Double-blind</b> means that you do not know the reviewers and they do not know you. Remove names, affiliations, acknowledgements and links to your own repository. Write about your earlier work in the third person: “Lee (2024) showed”, not “we showed”.`],
 ['ex', 'A pre-submission check', R`Ten minutes that can save six months.`, [
   R`Official style file for this year? Margins and fonts untouched?`,
   R`Main text within the limit <b>without</b> tricks?`,
   R`Search the PDF and the supplementary ZIP for your name, university, user name and file paths such as <code>/home/yourname</code>.`,
   R`Checklist or disclosure section complete and truthful? “No” with an explanation is acceptable. A false “yes” is not.`,
   R`All authors registered? Uploaded a day early, downloaded again and read?`]],
 ['an', R`At the airport nobody asks how nice your holiday will be. They check your passport first.`],
 ['trap', R`<b>Dual submission:</b> sending the same work to two reviewed venues at once. Most conferences and journals forbid it and check for it. arXiv is generally allowed in parallel.`],
 ['ck', { k: 'choice', q: R`Your paper goes to a double-blind venue. Which sentence breaks anonymity?`, o: [
   [R`Chen et al. (2025) introduced the dataset we use.`, false, R`Third person reveals nothing, even if you are Chen.`],
   [R`We extend our earlier system (Chen et al., 2025).`, true, R`“Our earlier system” tells the reviewer that the authors are Chen et al.`],
   [R`Code is available in an anonymized repository.`, false, R`This is the recommended way.`]],
   hint: R`Which one connects “we” with a name?`, sol: R`Write “We extend the system of Chen et al. (2025)”.` }]
]},
{ id: 'l5', lv: 3, title: 'How reviewers think', goal: 'Read your own paper as a reviewer would.', b: [
 ['p', R`A reviewer has several papers, limited time and a form to fill in. Help them by making the answers easy to find.`],
 ['rule', 'What the form asks', R`<b>Soundness:</b> do the evidence and methods support the claims?<br><b>Presentation:</b> can I follow it?<br><b>Contribution:</b> will this matter to others?<br><b>Overall score</b> and <b>confidence</b>. NeurIPS 2026, for example, uses an overall scale from 1 (strong reject) to 6 (strong accept).<br><br>Common reasons for low scores: claims wider than the evidence, a missing strong baseline, unequal tuning, no uncertainty, an unclear difference from earlier work.`],
 ['ex', 'Review the pilot as a stranger', R`Submission: “Muon hybrid and AdamW compared on a product-regression task, 3 seeds.”`, [
   R`Summary in my own words: two optimizers, one 33-parameter network, 80 steps, equal small grids.`,
   R`Strengths: a clear protocol, matched seeds, honest naming of the hybrid, code released.`,
   R`Weaknesses: one task, 3 seeds, both selected rates lie at the edge of the grid, no wall time.`,
   R`Questions: does the ranking survive more seeds? Other data splits? A wider grid?`,
   R`Judgement: sound for its narrow claim, but the contribution is too small for a conference. This is the review you would receive, so fix these points first.`]],
 ['p', R`<b>When you review others:</b> summarise fairly, separate major from minor points, make requests specific, criticise the work and not the people, and declare conflicts of interest. Submissions are confidential.`],
 ['an', R`Before guests arrive, walk through your own front door and look around as if for the first time.`],
 ['trap', R`Thinking “the reviewer did not understand”. If an expert misread the page, most readers will too. Change the page.`],
 ['ck', { k: 'choice', q: R`Which review comment is the most helpful?`, o: [
   [R`The experiments are weak.`, false, R`The authors cannot act on this.`],
   [R`The baseline in Table 1 uses a default learning rate; please tune it with the same 8 trials as the proposed method.`, true, R`It gives the place, the problem and the remedy.`],
   [R`I do not like this topic.`, false, R`Personal taste is not an argument.`]],
   hint: R`Which one tells the authors what to do?`, sol: R`The comment about the baseline in Table 1 is specific and can be acted on.` }]
]},
{ id: 'l6', lv: 3, title: 'Write a rebuttal', goal: 'Answer criticism with evidence, calmly and within the limit.', b: [
 ['p', R`Many venues let you reply to the reviews before the decision. This reply is the <b>rebuttal</b>. Your real audience includes the area chair, who decides and who may read only the summary.`],
 ['rule', 'For each point', R`1. <b>Quote or name</b> the concern in one line.<br>2. <b>Answer first:</b> yes, no, or a number.<br>3. <b>Show the evidence</b> or the text you will change.<br>Put the most important shared concern first. Thank people once, briefly. If they are right, say so and repair it.`],
 ['ex', 'Reply to “three seeds are not enough”', R`You now have results for 30 seeds.`, [
   R`Angry version: “The reviewer ignores that three seeds are standard.” It answers nothing.`,
   R`Answer first: “We agree and have run 30 paired seeds.”`,
   R`Evidence: “The mean gap is now 0.0004 (95% interval −0.024 to 0.025), so our earlier ranking does not hold.”`,
   R`Change: “We have replaced Table 1, and we now claim that three seeds were too few to rank these methods.”`,
   R`This reply admits a wrong ranking, and the paper is better for it.`]],
 ['p', R`Know the format. NeurIPS 2026 allows up to 10,000 characters per review and no revised PDF. ICML 2027 allows one response per paper and no revised PDF. Always look up the current rules.`],
 ['an', R`A doctor who hears “it hurts here” does not argue. They examine the spot and explain what they found.`],
 ['trap', R`Promising “we will add this in the final version” for something that could change the conclusion. Reviewers cannot judge a result that does not exist yet. Run at least a small version now.`],
 ['ck', { k: 'choice', q: R`A reviewer asks for a baseline that you already have in Appendix D. What is the best reply?`, o: [
   [R`The reviewer should read the appendix.`, false, R`It may be true, but it wins nobody over.`],
   [R`This comparison is in Appendix D: the baseline reaches 81.2% and ours 82.0% (5 seeds each). We will move it to Table 1.`, true, R`Answer, evidence, and a repair so that the next reader does not miss it.`],
   [R`Thank you for this insightful comment.`, false, R`Polite, but without content.`]],
   hint: R`Answer, evidence, change.`, sol: R`Give the numbers directly and make them easier to find.` }]
]},
{ id: 'l7', lv: 2, title: 'After the decision', goal: 'Handle acceptance and rejection professionally.', b: [
 ['p', R`Most submissions to large conferences are rejected, including many papers that become well known later. Plan for both outcomes before the email arrives.`],
 ['rule', 'If rejected', R`1. Wait a day before you reply to anyone.<br>2. Put all comments in a table: concern, valid?, action.<br>3. Fix everything that two reviewers mentioned.<br>4. Fix what is cheap. Decide about the rest.<br>5. Choose the next venue and improve the paper first. The same reviewers may see it again.`],
 ['rule', 'If accepted', R`Prepare the final version (<b>camera-ready</b>): include the promised changes, add names, acknowledgements, funding and conflicts of interest, publish the code, update arXiv, and prepare the talk or poster.`],
 ['ex', 'Sort the comments', R`Four comments arrived: (a) unclear Section 3 (three reviewers), (b) missing wall time, (c) “not novel”, without a reference, (d) typos.`, [
   R`(a) Three people agree, so rewrite it. This has the highest value.`,
   R`(b) Valid and measurable. Run it and add a column.`,
   R`(c) No reference is given. Search again. If you find nothing, sharpen the sentence that states your difference.`,
   R`(d) Ten minutes. Do it.`]],
 ['an', R`A rejection is a map with red circles drawn by people who walked your path for free.`],
 ['trap', R`Sending the unchanged paper to the next venue the same evening. You throw away the most detailed feedback you will ever get.`],
 ['ck', { k: 'choice', q: R`Two of three reviewers misunderstood your main claim in the same way. What is the most likely cause?`, o: [
   [R`Bad reviewers`, false, R`Possible, but two independent identical errors usually point to the text.`],
   [R`The claim is not stated clearly early in the paper`, true, R`State it in the abstract, in the introduction, and in the caption of the main figure.`],
   [R`Bad luck`, false, R`Luck would not lead both to the same misunderstanding.`]],
   hint: R`What do both reviewers have in common?`, sol: R`They read the same page. Change the page.` }]
]},
{ id: 'l8', lv: 2, title: 'Release code people can run', goal: 'Package code, data and records so that others can check your result.', b: [
 ['p', R`A release is part of the evidence. The goal is simple: a stranger types one command and gets your main table.`],
 ['rule', 'Contents of a good release', R`<b>README:</b> what it is, how to install it, one command per table, expected output and run time.<br><b>Environment:</b> exact versions (a lock file).<br><b>Configs:</b> the settings of every reported run.<br><b>Records:</b> all runs, including failed ones.<br><b>Data:</b> the files, or a script that fetches them, with checksums.<br><b>Licence:</b> without one, others have no clear right to use it. Common choices are MIT or Apache 2.0 for code and CC BY 4.0 for data and text.<br><b>Archive:</b> a tagged version with a DOI, for example through Zenodo.`],
 ['ex', 'Test your own release', R`You think the repository is ready.`, [
   R`Clone it into an empty folder on another machine, or in a clean container.`,
   R`Follow only the README. Do not use anything you remember.`,
   R`Every time you get stuck, fix the README and not your machine.`,
   R`Compare the output with the paper. If the numbers differ, say by how much in the README and why.`,
   R`Search the whole Git history for passwords, API keys and private data. Deleting a file in a later commit does not remove it from the history.`]],
 ['an', R`Flat-pack furniture without instructions is a pile of wood. Your README is the instruction sheet.`],
 ['trap', R`Releasing data that you are not allowed to share. Check the licence, the terms of use and personal information first. If you cannot share it, publish the script and a small artificial example.`],
 ['ck', { k: 'choice', q: R`Your public repository has no licence file. What may others do?`, o: [
   [R`Everything, since it is public`, false, R`Public to read is not the same as free to use.`],
   [R`Read it, but they have no clear permission to reuse or change it`, true, R`By default, copyright stays with you. A licence gives permission.`],
   [R`Sell it`, false, R`No such permission was given.`]],
   hint: R`Visible does not mean licensed.`, sol: R`Add a licence file, so that people know what they may do.` }]
]},
{ id: 'l9', lv: 3, title: 'Authorship and research ethics', goal: 'Decide who is an author, and recognise serious misconduct.', b: [
 ['p', R`Your reputation is worth more than any single paper. Most ethical problems begin small: a favour, a hurry, a silent change.`],
 ['rule', 'Who is an author', R`A common standard (from the ICMJE, used widely in medicine) requires <b>all four</b>:<br>1. a substantial contribution to the idea, the data or the analysis;<br>2. writing the paper or revising it critically;<br>3. approving the final version;<br>4. accepting responsibility for the work.<br>Others belong in the acknowledgements. In machine learning, the first author has usually done most of the work. Agree on the order <b>at the start</b>, in writing, and review it if the work changes.`],
 ['rule', 'The serious offences', R`<b>Fabrication:</b> inventing data. <b>Falsification:</b> changing or leaving out data so that the result misleads. <b>Plagiarism:</b> using others’ words or ideas without credit.<br>Also harmful: hidden failed runs, gift or ghost authors, undisclosed conflicts of interest, citation trading.`],
 ['ex', 'Is it falsification?', R`You ran 5 seeds. Seed 4 crashed at step 60 because of a full disk. Seed 5 finished with a terrible loss. You want to report seeds 1 to 3.`, [
   R`Seed 4: the crash had an outside cause. Rerun it with the same seed and mention it.`,
   R`Seed 5: it finished correctly and is simply bad. It is part of the behaviour of your method.`,
   R`Leaving out seed 5 without a word would mislead the reader. That is falsification.`,
   R`Honest report: all 5 seeds, plus one sentence about the unstable run. Instability is a finding.`]],
 ['p', R`Think about people as well. Do your data contain personal information? Did humans take part, and do you need approval from an ethics board? Could the result be misused? Do datasets leave groups out? Answer these before collecting data, not afterwards.`],
 ['an', R`Trust is a glass. It takes months to make and one second to drop.`],
 ['trap', R`Adding a famous person who did not contribute, “to help the paper”. That person would then share responsibility for work they do not know.`],
 ['ck', { k: 'choice', q: R`A colleague provided a GPU cluster and nothing else. How should you credit this?`, o: [
   [R`As an author`, false, R`Providing resources alone does not meet the criteria.`],
   [R`In the acknowledgements`, true, R`This gives thanks without assigning responsibility for the content.`],
   [R`Not at all`, false, R`Support should be named. It may also reveal a conflict of interest.`]],
   hint: R`Did they contribute to the ideas, the analysis and the text?`, sol: R`Acknowledgements are the right place for support without intellectual contribution.` }]
]},
{ id: 'l10', lv: 2, title: 'Talks, posters and short posts', goal: 'Explain one result to people who will not read the paper.', b: [
 ['p', R`A paper is for study. A talk, a poster or a post has one job: to make the right people want to read the paper.`],
 ['rule', 'Shapes that work', R`<b>Ten-minute talk:</b> problem (2), idea (3), main result (3), limits and next step (2). About one slide per minute, one message per slide.<br><b>Poster:</b> the main finding in large words at the top, one large figure in the middle, details at the sides. Practise a 60-second version.<br><b>Post:</b> the finding with its conditions, one figure, the biggest limitation, a link.`],
 ['ex', 'A 60-second pitch', R`Someone stops at your poster.`, [
   R`Problem: “People rank optimizers with three seeds.”`,
   R`What we did: “We reran one small comparison with thirty.”`,
   R`Finding: “The winner disappeared. The gap went from 0.028 to 0.0004.” Point to the figure.`,
   R`Limit: “This is one tiny task. We are now testing bigger ones.”`,
   R`Hand over: “How many seeds do you use?” Now it is a conversation.`]],
 ['an', R`A shop window does not show the whole warehouse. It shows one good thing, well lit.`],
 ['trap', R`Dropping the conditions in a post because space is short. A wrong headline travels further than your correction ever will.`],
 ['ck', { k: 'choice', q: R`Which slide title is best?`, o: [
   [R`Results`, false, R`It names a category and gives no message.`],
   [R`Thirty seeds erase the gap that three seeds showed`, true, R`The audience knows the point even if they miss your next sentence.`],
   [R`Table 1: Mean and SD of test MSE across all seeds and methods`, false, R`That is a caption. It leaves the audience to find the message.`]],
   hint: R`Put the message in the title.`, sol: R`A full-sentence title carries the finding.` }]
]},
{ id: 'l11', lv: 4, title: 'Your 12-week plan and final rubric', goal: 'Take one question from idea to public paper, and grade it honestly.', b: [
 ['p', R`You now have every piece. This plan suits one person working part-time on a small empirical paper. Move the dates, keep the order.`],
 ['rule', 'Twelve weeks', R`<table class="t"><thead><tr><th>Week</th><th>Work</th><th>Proof that it is done</th></tr></thead><tbody>
<tr><td>1–2</td><td>Read, build the matrix, choose the question</td><td>One-sentence gap, five closest papers</td></tr>
<tr><td>3</td><td>Reproduce the baseline</td><td>Your number next to theirs</td></tr>
<tr><td>4</td><td>Pilot; estimate the noise</td><td>SD of paired gaps, planned $n$</td></tr>
<tr><td>5</td><td>Lock the plan; draft empty tables</td><td>A dated commit</td></tr>
<tr><td>6–7</td><td>Main runs</td><td>Complete records</td></tr>
<tr><td>8</td><td>Analysis and figures</td><td>Main figure and caption</td></tr>
<tr><td>9–10</td><td>Write in drafting order</td><td>Full draft</td></tr>
<tr><td>11</td><td>Two outside readers; revise</td><td>Claims table without holes</td></tr>
<tr><td>12</td><td>Clean release; preprint or workshop</td><td>A stranger reproduces Table 1</td></tr></tbody></table>`],
 ['rule', 'Rubric (0, 1 or 2 points each)', R`1. The question names task, comparison, metric and budget.<br>2. The closest earlier work is compared directly.<br>3. The baseline is strong and tuned with equal effort.<br>4. The test set was used once, after locking.<br>5. The repeats match the claim, with explained uncertainty.<br>6. One ablation could have contradicted the explanation.<br>7. Every claim points to evidence and stays within scope.<br>8. Limits say what, how and how to resolve.<br>9. A stranger can rerun the main result.<br>10. All authors approve, and AI use, funding and conflicts are disclosed.<br><br>16 or more: share it. 11 to 15: fix the zeros first. Below 11: it is still a pilot, and that is a fine thing to know.`],
 ['ex', 'Grade the published pilot', R`Use only what the source describes: 3 final seeds, one task, code provided.`, [
   R`Question 2, prior work compared 1, baseline tuning 1 (equal but tiny grid), test set 2.`,
   R`Repeats 1 (paired, but three), ablation 0, claims in scope 2, limits 2.`,
   R`Rerun 2 (script and expected output). Approval and disclosure: not applicable to an exercise, so take it out.`,
   R`Total: $13$ of $18$, which is 72%. Honest, reproducible practice that needs more seeds, tasks and an ablation before it is a contribution.`]],
 ['an', R`A first marathon is not about winning. It shows you the whole road once, so that next time you know where the hills are.`],
 ['trap', R`Waiting for the perfect idea. A small finished study teaches more than a large unfinished one, because the last third of the work is where most of the lessons are.`],
 ['ck', { k: 'choice', q: R`In week 8 the main result is “no detectable difference”, with an interval that excludes every gap you called important in your plan. What now?`, o: [
   [R`Change the metric until something appears.`, false, R`This turns a clean result into a false one.`],
   [R`Write the paper you planned: the interval rules out important gaps in this setting.`, true, R`You decided in week 5 what this outcome would mean. It is a finding.`],
   [R`Give up, because nothing was found.`, false, R`Ruling out important gaps is an answer. Others will save the time.`]],
   hint: R`Return to your outcome table.`, sol: R`An informative interval supports a claim about the absence of <b>important</b> differences. Publish it with its margin and scope.` }]
]}
  ],
  practice: [
    [1, R`Explain to a relative in three sentences what a preprint is and why it is not yet confirmed knowledge.`, R`Use an everyday comparison.`, R`“When researchers finish a study, they can put the text on a public website before anyone has checked it. This is called a preprint, and it helps others to see new ideas quickly. It is a bit like a witness statement: useful and dated, but it still has to be examined.”`],
    [1, R`Which of these belong in the acknowledgements and which people are authors? (a) A student who ran half of the experiments, analysed them and wrote the results. (b) A professor who read one draft and corrected spelling. (c) A company that donated compute.`, R`Apply the four criteria.`, R`(a) Author: contribution, writing, and presumably approval and responsibility. (b) Acknowledgement: correcting spelling is not a substantial contribution. (c) Acknowledgement, and also a funding and conflict-of-interest statement if the result concerns the company.`],
    [2, R`Make a list for anonymizing a paper and its code.`, R`Think of the text, the PDF, the links and the files.`, R`Remove names, affiliations, acknowledgements, grant numbers. Use the third person for your own earlier work. Check the PDF metadata. Use an anonymized repository. In the code, remove user names in paths, author fields, licence names, commit history, notebook outputs and experiment-tracker links. Search everything for each author’s name and email. Do not remove references to your own published papers. Only change how you talk about them.`],
    [2, R`Your paper is 9.5 pages and the limit is 9. Rank these options: smaller margins, moving a derivation to the appendix, deleting repeated sentences, smaller table font, cutting the limitations section.`, R`Two of them can lead to a desk rejection or harm the reader.`, R`1. Delete repetitions (Chapter 6 shows how to save a quarter). 2. Move the derivation, and keep its result in the main text. 3. Tighten the tables by removing unneeded columns, using only sizes that the style allows. Never: changing margins (a formatting violation) and cutting the limitations (it removes information that readers need, and some venues require it).`],
    [2, R`A reviewer writes: “The method is just X plus Y.” X and Y are both known. Write a reply of at most four sentences.`, R`What does the combination show that nobody knew?`, R`“X and Y are indeed known, and we cite both. What was not known is that they interact: each alone improves accuracy by 3 to 4 points, together by 11 (Table 4, 5 seeds). A simple sum would predict 7. We have added this comparison to the introduction, so that the contribution is clear.” This works only if the numbers are real. If there is no interaction and no new insight, the reviewer is right.`],
    [3, R`Write a full review (summary, two strengths, three weaknesses, two questions) of this abstract: “We propose SuperOpt, which outperforms Adam by 12% on CIFAR-10. We use the default Adam settings. Results are averaged over two runs. SuperOpt will revolutionize training.”`, R`Check tuning, repeats, metric, scope.`, R`<b>Summary:</b> a new optimizer is compared with default Adam on one image dataset, with two runs.<br><b>Strengths:</b> a clear target problem. The number of runs is stated openly.<br><b>Weaknesses:</b> (1) The baseline is untuned, so the gap may come from tuning. (2) Two runs without a spread do not support a 12% claim, and it is unclear whether 12% is relative or in points, and of which metric. (3) One dataset cannot support “will revolutionize training”.<br><b>Questions:</b> How many trials did each method get? What are the wall time and memory per step?<br><b>Request:</b> equal tuning, at least 5 paired seeds, a second domain, and a narrower final sentence.`],
    [3, R`Your coauthor wants to submit to two conferences at once “to save time”. Explain the problem and offer two legal alternatives.`, R`Whose time is spent?`, R`Dual submission is forbidden by most venues, because it uses volunteer reviewers twice and can produce two versions of record. If it is discovered, both papers can be rejected, and all authors carry the consequences.<br>Alternatives: (1) Post a preprint now, which gives a public date at once, and submit to one venue. (2) Present an early version at a non-archival workshop and send the full paper to the conference, after checking the rules of both.`],
    [3, R`Two weeks after acceptance you find a bug. The corrected result is 1.1 points of improvement instead of 2.3. The interval still excludes zero. What do you do?`, R`Who relies on the number?`, R`1. Confirm the bug with a coauthor and rerun everything it affects. 2. Tell all coauthors. 3. Inform the program chairs before the camera-ready deadline, with both numbers, and ask how to proceed. 4. Correct the paper, the abstract, the arXiv version (as v2, with a note) and the repository. 5. Check whether the wording of the claims still fits.<br>It is unpleasant for a week. A hidden error can follow you for years.`],
    [4, R`Design a “reproducibility test” that another person will run on your paper, with a pass mark for each part.`, R`Install, run, compare, vary.`, R`1. <b>Install:</b> a clean machine, only the README, under 30 minutes. Pass: no message to the authors.<br>2. <b>Run:</b> one command recreates the main table from the saved records. Pass: identical to the printed decimals.<br>3. <b>Rerun:</b> train two seeds again. Pass: within the stated run-to-run spread.<br>4. <b>Vary:</b> change the data seed, or use new seeds. Pass: the new result lies inside the paper’s prediction range, and the direction of the main claim holds.<br>5. <b>Read:</b> the tester writes the claim in one sentence. Pass: it matches yours.<br>Parts 2 and 3 test reproducibility, part 4 tests how robust the claim is, and part 5 tests the writing.`],
    [4, R`<b>Capstone.</b> Produce a four-page paper from the lab in this workbook. Question: “How often does a 3-seed comparison name a different winner than a 10-seed comparison?” Use <code>lab.py</code>, and grade yourself with the rubric.`, R`Run <code>python3 lab.py pilot</code> to create <code>runs.jsonl</code>. With 10 paired gaps you can list all $\binom{10}{3} = 120$ subsets.`, R`<b>Plan:</b> lock the question, the primary measure (the share of 3-seed subsets whose mean gap has the opposite sign to the 10-seed mean) and the meaning of each outcome.<br><b>Method:</b> the lab’s task, the locked rates, seeds 10 to 19, all 120 subsets of size 3.<br><b>Expected with the lab’s data:</b> the mean gap is $-0.083$ (the hybrid is lower) with an interval from $-0.200$ to $0.035$. Of the 120 subsets, 20 have a positive mean, so about 17% of the 3-seed comparisons would name the other winner.<br><b>Main figure:</b> a histogram of the 120 subset means, with zero and the 10-seed mean marked.<br><b>Limits to state:</b> the subsets overlap, so they are not independent evidence. The 10-seed mean is itself uncertain. One task, one data draw.<br><b>Extend it:</b> repeat with other data seeds in <code>make_data</code>, so that the claim covers more than one split.<br><b>Finish:</b> title, abstract, method, results, limitations, a README with one command, and the rubric score. Then give it to one person who has never seen it.`]
  ]
});
}
