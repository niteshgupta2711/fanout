{
COURSE.push({
  id: 'c3', num: '3', title: 'LoRA from the inside', blurb: 'Build a low-rank update by hand, watch its first steps, then choose rank, scale and layers with reasons.',
  lessons: [
{ id: 'l1', lv: 1, title: 'A layer is a table of numbers', goal: 'Multiply a small weight matrix with an input and count its entries.', b: [
 ['p', R`Most of a language model’s parameters sit in <b>matrices</b>, which are rectangular tables of numbers. A layer takes a list of input numbers $x$ and produces a list of outputs: $y = Wx$.`],
 ['rule', 'Shape', R`If $W$ has $m$ rows and $n$ columns, it turns $n$ inputs into $m$ outputs and holds $m\cdot n$ numbers. Output $i$ is row $i$ multiplied entry by entry with $x$, then summed.`],
 ['an', R`A mixing desk: each output channel has one slider for each input channel. $m$ outputs and $n$ inputs need $mn$ sliders.`],
 ['ex', 'Compute an output', R`$W = \begin{bmatrix} 1 & 2 \\ 0 & 3 \end{bmatrix}$ and $x = \begin{bmatrix} 4 \\ 1 \end{bmatrix}$.`, [
   R`Row 1: $1\cdot4+2\cdot1 = 6$.`,
   R`Row 2: $0\cdot4+3\cdot1 = 3$.`,
   R`So $y = (6, 3)$. The matrix has $2\cdot2 = 4$ entries.`,
   R`A real layer with 4,096 inputs and 4,096 outputs has $16{,}777{,}216$ entries.`]],
 ['p', R`Fine-tuning wants to change $W$ into $W + \Delta W$. In full fine-tuning, $\Delta W$ has as many free numbers as $W$, and each one needs a gradient and two optimizer averages. LoRA asks: does the change need to be that rich?`],
 ['trap', R`Mixing up rows and columns. Here we write $m \times n$ as outputs × inputs.`],
 ['ck', { k: 'num', q: R`How many entries does a matrix with 6 inputs and 3 outputs have?`, a: 18,
   hint: R`Rows times columns.`, sol: R`$3\cdot6 = 18$.`, miss: [[9, R`Multiply the two sizes instead of adding them.`]] }]
]},
{ id: 'l2', lv: 1, title: 'Build a big table from two thin ones', goal: 'Multiply a column by a row and see why the result is simple.', b: [
 ['p', R`Take a column $B$ with 4 numbers and a row $A$ with 4 numbers. Their product $BA$ is a full $4\times4$ table with 16 entries, although you chose only 8 numbers.`],
 ['rule', 'Column times row', R`$(BA)_{ij} = B_i\,A_j$. Every row of the result is a multiple of the <b>same</b> row $A$. Such a table has <b>rank 1</b>. Adding $r$ of these tables gives rank at most $r$.`],
 ['ex', 'Eight numbers make sixteen', R`$B = \begin{bmatrix} 1 \\ 0 \\ 2 \\ 0 \end{bmatrix}$, $A = \begin{bmatrix} 1 & 3 & 0 & 1 \end{bmatrix}$.`, [
   R`Row 1: $1\cdot A = (1, 3, 0, 1)$.`,
   R`Row 2: $0\cdot A = (0,0,0,0)$.`,
   R`Row 3: $2\cdot A = (2, 6, 0, 2)$. Row 4 is zero again.`,
   R`The table is full size, but all its rows point in one direction. That is the price: few numbers, little freedom.`]],
 ['an', R`A song has a melody ($A$) and a volume for each singer ($B$). Every singer sings the same melody, some loudly, some softly, some not at all. Rank 2 allows two melodies.`],
 ['trap', R`Thinking that a rank-1 table can equal any table. The identity matrix has rows that point in different directions, so rank 1 can never produce it.`],
 ['ck', { k: 'choice', q: R`$A = \begin{bmatrix} 1 & 0 & 0 & 0 \end{bmatrix}$. What do all rows of $BA$ look like?`, o: [
   [R`Anything is possible`, false, R`Each row is a multiple of $A$.`],
   [R`Some number, followed by three zeros`, true, R`A multiple of $(1,0,0,0)$ has zeros in the last three places.`],
   [R`All zeros`, false, R`Only if $B$ is zero.`]],
   hint: R`Multiply $A$ by any number.`, sol: R`Row $i$ is $B_i\cdot(1,0,0,0) = (B_i,0,0,0)$. This change reacts only to the first input.` }]
]},
{ id: 'l3', lv: 2, title: 'The LoRA layer', goal: 'Write the LoRA formula and compute its output.', b: [
 ['p', R`<b>LoRA</b> means low-rank adaptation. The original matrix $W_0$ is frozen. Next to it runs a second path through two thin matrices. The outputs of both paths are added.`],
 ['rule', 'Formula', R`$$y = W_0x + \frac{\alpha}{r}\,B(Ax)$$$A$ is $r\times n$ and squeezes the input to $r$ numbers. $B$ is $m\times r$ and expands them again. $r$ is the <b>rank</b>. $\alpha$ sets the strength. Only $A$ and $B$ are trained.`],
 ['an', R`The main road stays as it is. You build a narrow side road past the same houses. At the end both flows of traffic join.`],
 ['ex', 'Send an input through', R`$W_0$ is the $2\times2$ identity, $A = \begin{bmatrix} 1 & 1 \end{bmatrix}$, $B = \begin{bmatrix} 0.5 \\ 0 \end{bmatrix}$, $\alpha = 2$, $r = 1$, $x = (3, 1)$.`, [
   R`Main path: $W_0x = (3, 1)$.`,
   R`Squeeze: $Ax = 3+1 = 4$.`,
   R`Expand: $B\cdot4 = (2, 0)$. Scale by $\alpha/r = 2$: $(4, 0)$.`,
   R`Add: $y = (7, 1)$.`,
   R`Never compute the full table $BA$ during training. $B(Ax)$ needs only $r(m+n)$ multiplications.`]],
 ['trap', R`Swapping the names. In this convention $A$ touches the input and $B$ the output. Some texts write it the other way round, so check the shapes.`],
 ['ck', { k: 'num', q: R`Same layer, with $x = (1, 1)$. What is the first output?`, a: 3,
   hint: R`Main path $1$, plus $2\cdot0.5\cdot(1+1)$.`, sol: R`$Ax = 2$, $B\cdot2 = (1,0)$, scaled $(2,0)$. The first output is $1+2 = 3$.`,
   miss: [[2, R`You forgot the scale $\alpha/r = 2$.`], [1, R`That is the main path only.`]] }]
]},
{ id: 'l4', lv: 2, title: 'Count the savings', goal: 'Compute trainable numbers for any layer and rank.', b: [
 ['p', R`A full update of an $m\times n$ matrix has $mn$ numbers. LoRA has $rn$ in $A$ and $mr$ in $B$.`],
 ['rule', 'LoRA parameter count', R`$$r(m+n) \quad\text{instead of}\quad mn$$There is a saving only if $r \lt \dfrac{mn}{m+n}$. For a square matrix that is $r \lt n/2$.`],
 ['viz', 'rank', 'Start with 4 × 4 and rank 1, then move to 4,096 × 4,096. The larger the matrix, the bigger the saving.', { m: 0, n: 0, r: 1 }],
 ['ex', 'Small and large', R`Compute both cases.`, [
   R`$4\times4$, $r = 1$: $1\cdot(4+4) = 8$ instead of $16$. That is $50\%$.`,
   R`$4096\times4096$, $r = 16$: $16\cdot8192 = 131{,}072$ instead of $16{,}777{,}216$.`,
   R`Ratio: $0.78\%$.`,
   R`Doubling the rank doubles the count: $r = 32$ gives $1.56\%$.`]],
 ['an', R`Describing a chessboard square by square takes 64 words. “Alternate black and white” takes four. Regular patterns can be described briefly.`],
 ['trap', R`More rank means more <b>possible</b> capacity. It does not automatically mean better results on new data. Compare on validation data.`],
 ['ck', { k: 'num', q: R`A layer has 1,024 outputs and 4,096 inputs. How many trainable numbers does LoRA with $r = 8$ have?`, a: 40960,
   hint: R`$8\cdot(1024+4096)$.`, sol: R`$8\cdot5120 = 40{,}960$, compared with $4{,}194{,}304$ for the full matrix (about $1\%$).`,
   miss: [[32768, R`You counted only $A$. Add $B$ with $1024\cdot8$.`], [65536, R`You used 4,096 for both sizes.`]] }]
]},
{ id: 'l5', lv: 2, title: 'Start as the original model', goal: 'Explain why B starts at zero and A does not.', b: [
 ['p', R`At the start of training the adapter should do nothing, so that you begin exactly at the pretrained model. This is easy: make one of the two factors zero.`],
 ['rule', 'Standard initialization', R`$B = 0$ and $A$ = small random numbers. Then $BA = 0$ and $y = W_0x$. Learning is still possible, because the gradients are<br>$$\nabla_B = s\,G A^\top, \qquad \nabla_A = s\,B^\top G$$with $G = \partial L/\partial W$ and $s = \alpha/r$. When $B = 0$, the gradient of $A$ is zero, but the gradient of $B$ is not.`],
 ['ex', 'Why does A get no gradient on the first step', R`Look at the two formulas with $B = 0$.`, [
   R`$\nabla_A = s\,B^\top G = 0$. Changing $A$ has no effect while $B$ multiplies everything by zero.`,
   R`$\nabla_B = s\,GA^\top \ne 0$, because $A$ is not zero. So $B$ moves first.`,
   R`After one step $B \ne 0$. From then on $A$ learns as well.`,
   R`And if <b>both</b> were zero? Then both gradients are zero, now and forever. The adapter is stuck, and the loss can never change it.`]],
 ['an', R`Two taps in a row in one pipe, both closed: opening either one a little brings no water, so you never notice which way is right. Leave one open, and the other one starts to matter.`],
 ['trap', R`Making both factors random “to be safe”. Then the adapter adds noise from the first step, and you start from a damaged model.`],
 ['ck', { k: 'choice', q: R`After 100 steps the training loss has not moved at all, and all entries of A and B are exactly zero. What happened?`, o: [
   [R`The learning rate is a little too small`, false, R`Then the values would be tiny, not exactly zero.`],
   [R`Both factors were initialized to zero, so neither ever receives a gradient`, true, R`Each gradient contains the other factor.`],
   [R`The base model is frozen`, false, R`It should be frozen. The adapter must still learn.`]],
   hint: R`Each gradient is multiplied by the other matrix.`, sol: R`With $A = B = 0$, both $\nabla_A$ and $\nabla_B$ vanish. Initialize only $B$ to zero.` }]
]},
{ id: 'l6', lv: 3, title: 'The first two updates by hand', goal: 'Reproduce a LoRA training step with pencil and paper.', b: [
 ['p', R`Setup: $W_0$ is the $4\times4$ identity, $A = (1,0,0,0)$, $B = (0,0,0,0)^\top$, $\alpha = r = 1$, input $x = (1,2,0,0)$, target $t = (2,2,0,0)$, learning rate $0.1$. The loss is the mean of the squared errors of the 4 outputs.`],
 ['ex', 'Step 1', R`Only the first output is wrong: it is $1$ and should be $2$.`, [
   R`Forward: $Ax = 1$, $B\cdot1 = 0$, so $y = (1,2,0,0)$. Loss: $(1-2)^2/4 = 0.25$.`,
   R`Error signal: $e = 2(y-t)/4 = (-0.5, 0, 0, 0)$.`,
   R`$\nabla_B = e\cdot(Ax) = (-0.5,0,0,0)$. $\nabla_A = (B^\top e)\,x = 0$.`,
   R`Update: $B = 0-0.1\cdot(-0.5) = 0.05$ in the first place. $A$ stays.`,
   R`New output: $1+0.05\cdot1 = 1.05$. New loss: $0.95^2/4 = 0.2256$ ✓ lower.`]],
 ['ex', 'Step 2: now A moves too', R`$B = (0.05,0,0,0)$.`, [
   R`$e_1 = 2(1.05-2)/4 = -0.475$.`,
   R`$\nabla_{B_1} = -0.475\cdot1 = -0.475$, so $B_1 = 0.05+0.0475 = 0.0975$.`,
   R`$\nabla_A = (0.05\cdot(-0.475))\cdot x = -0.02375\cdot(1,2,0,0) = (-0.0238,-0.0475,0,0)$.`,
   R`$A = (1.0024, 0.0048, 0, 0)$. It moves <b>toward the input</b> $x$.`,
   R`New output: $1+0.0975\cdot(1.0024+2\cdot0.0048) = 1.0987$ ✓ as <code>python3 lab.py lora</code> prints.`]],
 ['rule', 'What to remember', R`$B$ learns <b>where to send</b> the change (which outputs). $A$ learns <b>what to listen to</b> (which inputs). The base has no gradient at all.`],
 ['an', R`First you find out which light should be brighter (B). Then you learn which switch should control it (A).`],
 ['trap', R`Forgetting the $1/4$ from the mean. With a sum instead of a mean, all gradients are four times larger, and the right learning rate changes.`],
 ['ck', { k: 'num', q: R`Same setup as step 1, but the target of the first output is $3$. What is the first entry of $B$ after one step?`, a: 0.1,
   hint: R`$e_1 = 2(1-3)/4$.`, sol: R`$e_1 = -1$, so $B_1 = 0.1\cdot1 = 0.1$.`,
   miss: [[0.05, R`That is the value for target $2$. The error is now twice as large.`], [0.4, R`Divide by 4: the loss is a mean over 4 outputs.`]] }]
]},
{ id: 'l7', lv: 3, title: 'The scale alpha over r', goal: 'Predict how alpha, rank and learning rate act together.', b: [
 ['p', R`$\alpha$ is a volume knob for the adapter. Dividing by $r$ keeps the early behaviour similar when you change the rank, because a larger rank adds more terms.`],
 ['rule', 'Two conventions', R`<b>Original:</b> $s = \alpha/r$.<br><b>Rank-stabilized (rsLoRA):</b> $s = \alpha/\sqrt r$. With the original rule, large ranks are turned down so much that the extra rank helps little. rsLoRA corrects this.<br>In the PEFT library: <code>r</code>, <code>lora_alpha</code>, <code>use_rslora</code>.`],
 ['ex', 'Compare the scales', R`$\alpha = 16$.`, [
   R`$r = 4$: original $16/4 = 4$. rsLoRA $16/2 = 8$.`,
   R`$r = 64$: original $16/64 = 0.25$. rsLoRA $16/8 = 2$.`,
   R`From $r = 4$ to $64$ the original scale falls by a factor of $16$, rsLoRA only by $4$.`,
   R`So if you raise $r$ and keep $\alpha$, you also turn the volume down. Record both numbers, always.`]],
 ['p', R`Doubling $\alpha$ has a similar effect to a higher learning rate, but not the same one. So fix $\alpha$ (a common choice is $\alpha = r$ or $2r$) and tune the learning rate.`],
 ['an', R`If one more singer joins the choir, turn each one down a little, so that the total volume stays the same.`],
 ['trap', R`Comparing rank 8 with rank 64 at the same $\alpha$, seeing no gain, and concluding “rank does not matter”. You changed rank and volume at the same time.`],
 ['ck', { k: 'num', q: R`With the original rule, $\alpha = 32$ and $r = 16$. You change to $r = 64$ and want the same scale. What must $\alpha$ be?`, a: 128,
   hint: R`Keep $\alpha/r = 2$.`, sol: R`$2\cdot64 = 128$.`,
   miss: [[8, R`You divided. A larger $r$ needs a larger $\alpha$ for the same ratio.`], [32, R`Then the scale would fall from $2$ to $0.5$.`]] }]
]},
{ id: 'l8', lv: 3, title: 'Which layers to adapt', goal: 'Choose target modules and count them for a real model.', b: [
 ['p', R`A transformer layer has attention matrices (query, key, value, output) and a feed-forward network, also called <b>MLP</b>. <b>Target modules</b> are the matrices that receive an adapter.`],
 ['rule', 'What the evidence says', R`Early examples adapted only query and value. More recent experiments (“LoRA Without Regret”, 2025) found that adapting <b>all</b> linear layers, above all the MLP, works better. Attention-only adapters stayed behind even when their rank was raised to the same number of parameters.<br>In PEFT, <code>target_modules="all-linear"</code> selects all linear layers except the output head.`],
 ['ex', 'Count an 8B-class model', R`32 layers, width 4,096. Query and output are $4096\times4096$. Key and value are $1024\times4096$. The MLP has three matrices between 4,096 and 14,336. Rank 16.`, [
   R`Attention, sum of $(m+n)$: $8192+8192+5120+5120 = 26{,}624$.`,
   R`MLP: $3\cdot(4096+14336) = 55{,}296$.`,
   R`One layer: $81{,}920$. Times $r = 16$ and 32 layers: $41{,}943{,}040$ numbers.`,
   R`That is about $0.5\%$ of 8 billion. Attention only would be $13.6$ million.`]],
 ['p', R`Print the list of trainable parameters before every run: <code>model.print_trainable_parameters()</code>. A typing error in a module name can leave you with an adapter in the wrong place.`],
 ['an', R`You want a different taste in a soup. Changing only the garnish (attention) does less than changing the stock (MLP).`],
 ['trap', R`Adding new special tokens and leaving the embedding frozen. The new tokens then keep their random starting vectors. Either train the embedding too (<code>modules_to_save</code>, or the option for single tokens), or use a template with existing tokens.`],
 ['ck', { k: 'num', q: R`A layer gets adapters on two matrices of size $2048\times2048$ and one of $512\times2048$. How many trainable numbers at $r = 4$?`, a: 43008,
   hint: R`Add up $(m+n)$ for all three, then multiply by 4.`, sol: R`$4096+4096+2560 = 10{,}752$, times $4$ is $43{,}008$.`,
   miss: [[10752, R`Multiply by the rank 4.`]] }]
]},
{ id: 'l9', lv: 2, title: 'Merge and take apart', goal: 'Fold an adapter into the weights and know when not to.', b: [
 ['p', R`Both paths are linear, so they can be replaced by a single matrix. After that the model has its original size and speed.`],
 ['rule', 'Merging', R`$$W_{\text{merged}} = W_0 + \frac{\alpha}{r}BA, \qquad W_{\text{merged}}\,x = W_0x+\frac{\alpha}{r}B(Ax)$$In PEFT: <code>model = model.merge_and_unload()</code>. Assign the result, because the call returns the new model.`],
 ['ex', 'Check on the small layer', R`From Lesson 6 after step 1: $B = (0.05,0,0,0)^\top$, $A = (1,0,0,0)$, $x = (1,2,0,0)$.`, [
   R`$BA$ has a single entry: $0.05$ at row 1, column 1.`,
   R`$W_{\text{merged}}$ is the identity with $1.05$ in the top left corner.`,
   R`$W_{\text{merged}}x = (1.05, 2, 0, 0)$.`,
   R`Two-path result: $1+0.05 = 1.05$ in the first place ✓ identical.`]],
 ['p', R`Keep the base and the adapter as separate files anyway. You need them to reproduce the result, to switch adapters, or to undo the change. Merging into a <b>quantized</b> base is not exact. Chapter 4 shows why.`],
 ['an', R`Stirring sugar into tea. It is convenient to drink, and hard to take out again. Keep the sugar bowl.`],
 ['trap', R`Merging an adapter into a different version of the base. The shapes fit, no error appears, and the answers are quietly worse. Store the exact revision of the base.`],
 ['ck', { k: 'choice', q: R`Why does a merged LoRA model need no extra time per token?`, o: [
   [R`Because the adapter is skipped`, false, R`Its effect is still there.`],
   [R`Because the update is now part of a matrix of the original size`, true, R`One multiplication does what two paths did before.`],
   [R`Because the rank becomes zero`, false, R`The merged matrix contains the full update.`]],
   hint: R`How many matrices does the input pass through after merging?`, sol: R`Only $W_{\text{merged}}$, with the same shape as $W_0$.` }]
]},
{ id: 'l10', lv: 4, title: 'What rank can and cannot express', goal: 'Compute the error of the best low-rank approximation.', b: [
 ['p', R`Suppose you know the ideal change $\Delta W^\star$. How well can a rank-$r$ update match it? The <b>singular value decomposition</b> (SVD) answers this exactly. It writes any matrix as a sum of rank-1 tables with strengths $\sigma_1 \ge \sigma_2 \ge \dots \ge 0$.`],
 ['rule', 'Eckart–Young theorem', R`The best rank-$r$ approximation keeps the $r$ strongest terms. The remaining squared error is<br>$$\min_{\text{rank}(M)\le r}\|\Delta W^\star-M\|_F^2 = \sum_{i\gt r}\sigma_i^2$$where $\|\cdot\|_F^2$ is the sum of all squared entries.`],
 ['ex', 'Is rank 2 enough', R`The ideal change has strengths $8, 4, 1, 0.5$.`, [
   R`Total: $64+16+1+0.25 = 81.25$.`,
   R`Rank 1 captures $64/81.25 = 78.8\%$.`,
   R`Rank 2 captures $80/81.25 = 98.5\%$. The rest is $1.25$.`,
   R`Had the strengths been $4,4,4,4$, rank 2 would capture only $50\%$. The <b>shape</b> of the spectrum decides, not the size of the matrix.`]],
 ['p', R`Why does LoRA often work? For many tasks a small number of directions is enough. Large amounts of new knowledge need more. “LoRA Learns Less and Forgets Less” (2024) found that full fine-tuning on code and maths learned changes with 10 to 100 times the rank of usual LoRA settings, and that low-rank LoRA was clearly behind there. It also kept the old abilities better.`],
 ['rule', 'A practical rule of capacity', R`LoRA keeps up with full fine-tuning as long as the adapter has more room than the dataset has information to store. Typical instruction datasets fit. Billions of tokens of new domain text may not.`],
 ['an', R`A photo with one big face survives strong compression. A photo of a gravel road does not, because every stone is different.`],
 ['trap', R`The theorem describes the best possible match to a known target. Training by gradient steps does not have to find it. Capacity is necessary, not sufficient.`],
 ['ck', { k: 'num', q: R`Strengths $6, 3, 2$. What percentage of the squared size does rank 1 capture? Round to one decimal.`, a: 73.5, l: '%',
   hint: R`Square first.`, sol: R`$36/(36+9+4) = 36/49 = 73.5\%$.`,
   miss: [[54.5, R`You used the strengths without squaring: $6/11$.`], [91.8, R`That is rank 2: $45/49$.`]] }]
]},
{ id: 'l11', lv: 4, title: 'Variants and the learning rate', goal: 'Know what the main LoRA variants repair, and choose defaults.', b: [
 ['p', R`Dozens of variants exist. Each repairs one weakness of the original. Start with plain LoRA, and change only if a measurement gives you a reason.`],
 ['rule', 'The variants worth knowing', R`<table class="t"><thead><tr><th>Name</th><th>Idea</th></tr></thead><tbody>
<tr><td>rsLoRA</td><td>Scale $\alpha/\sqrt r$, for large ranks</td></tr>
<tr><td>LoRA+</td><td>A higher learning rate for $B$ than for $A$</td></tr>
<tr><td>DoRA</td><td>Learns size and direction of each weight vector separately; slower per step</td></tr>
<tr><td>PiSSA</td><td>Starts from the strongest singular directions of $W_0$</td></tr>
<tr><td>AdaLoRA</td><td>Spreads the rank budget over the layers during training</td></tr>
<tr><td>VeRA</td><td>Shared, frozen random matrices; trains only small vectors</td></tr>
<tr><td>LoftQ</td><td>Starts so that it repairs part of the quantization error</td></tr></tbody></table>`],
 ['rule', 'Reasonable starting point', R`All linear layers, $r = 16$, $\alpha = 32$ (or $\alpha = r$), no dropout for a start. The “LoRA Without Regret” experiments found the best LoRA learning rate to be about <b>10 times</b> the best one for full fine-tuning. So if $1\text{e-}5$ is right for full training, look around $1\text{e-}4$. Test at least three values.`],
 ['ex', 'Where is the time saving', R`Per matrix of size $N\times N$, full fine-tuning needs about $3N^2$ multiplications for forward and backward passes, LoRA about $2N^2+6Nr$.`, [
   R`$N = 4096$, $r = 16$: $3N^2 = 50.3$ million.`,
   R`LoRA: $2N^2 = 33.6$ million, plus $6Nr = 0.4$ million, gives $33.9$ million.`,
   R`Ratio: $0.674$. LoRA saves about a third of the arithmetic.`,
   R`So the large advantage is <b>memory</b>. Do not expect training to be 100 times faster because it has 100 times fewer trainable numbers.`]],
 ['an', R`Seven sorts of running shoes solve seven problems. If your feet do not hurt, just run.`],
 ['trap', R`Testing five variants with one seed each and choosing the best. You are then choosing luck (see the best-of-n lesson in the research paper workbook). Tune the learning rate of plain LoRA first.`],
 ['ck', { k: 'choice', q: R`Plain LoRA with $r = 16$ reaches almost the same validation score as full fine-tuning. What is the best next step?`, o: [
   [R`Try all seven variants`, false, R`There is almost no gap left that they could close.`],
   [R`Look at the remaining errors and at the data`, true, R`At this point the method is not the limit. Better examples usually bring more.`],
   [R`Raise the rank to 512`, false, R`The capacity is already sufficient. This only adds memory.`]],
   hint: R`What limits you now?`, sol: R`If full fine-tuning is no better, more capacity will not help. Work on data and evaluation.` }]
]}
  ],
  practice: [
    [1, R`Compute $BA$ for $B = \begin{bmatrix} 2 \\ -1 \end{bmatrix}$ and $A = \begin{bmatrix} 3 & 0 & 1 \end{bmatrix}$. What is the rank?`, R`Each row is a multiple of $A$.`, R`$\begin{bmatrix} 6 & 0 & 2 \\ -3 & 0 & -1 \end{bmatrix}$. The second row is $-\frac12$ times the first, so the rank is $1$. Five chosen numbers made six entries.`],
    [1, R`Which of these are trained in LoRA: $W_0$, $A$, $B$, $\alpha$, $r$?`, R`Two of them are settings.`, R`Only $A$ and $B$. $W_0$ is frozen. $\alpha$ and $r$ are chosen by you before training (hyperparameters).`],
    [2, R`At which rank does LoRA stop saving numbers for a $512\times2048$ matrix?`, R`Solve $r(m+n) = mn$.`, R`$r = \frac{512\cdot2048}{2560} = 409.6$. From $r = 410$ on, LoRA has more numbers than the full matrix. The maximum rank of the matrix is $512$.`],
    [2, R`A config says $r = 32$, $\alpha = 32$, all linear layers. A colleague’s config: $r = 8$, $\alpha = 32$. Compare size and scale.`, R`Two ratios.`, R`The first has 4 times as many trainable numbers. Its scale is $32/32 = 1$, the colleague’s is $32/8 = 4$. With the same learning rate, the colleague’s adapter changes the output more strongly at the start. A direct comparison mixes capacity and strength.`],
    [2, R`Do step 1 of Lesson 6 with $\alpha = 2$ (so $s = 2$). Find $B_1$ and the new first output.`, R`The scale appears twice: in the gradient and in the forward pass.`, R`$e_1 = -0.5$. $\nabla_{B_1} = s\,e_1(Ax) = -1$. So $B_1 = 0.1$. New output: $1+s\,B_1\cdot1 = 1+0.2 = 1.2$. Doubling $s$ made the first change of the output <b>four</b> times larger ($0.2$ instead of $0.05$). This is why $\alpha$ is not simply a learning rate.`],
    [3, R`Derive $\nabla_B = s\,GA^\top$ and $\nabla_A = s\,B^\top G$ from $W = W_0+sBA$ and $G = \partial L/\partial W$.`, R`Write one entry: $W_{ij} = \dots + s\sum_kB_{ik}A_{kj}$.`, R`$\frac{\partial L}{\partial B_{ik}} = \sum_jG_{ij}\frac{\partial W_{ij}}{\partial B_{ik}} = s\sum_jG_{ij}A_{kj} = s\,(GA^\top)_{ik}$.<br>$\frac{\partial L}{\partial A_{kj}} = \sum_iG_{ij}\,s\,B_{ik} = s\,(B^\top G)_{kj}$. ∎<br>Check the shapes: $G$ is $m\times n$, $A^\top$ is $n\times r$, so $GA^\top$ is $m\times r$, like $B$ ✓`],
    [3, R`Show that $A$ and $B$ are not unique: many pairs give the same update. Why does this matter for averaging two adapters?`, R`Insert a matrix and its inverse between $B$ and $A$.`, R`For any invertible $r\times r$ matrix $C$: $(BC^{-1})(CA) = BA$. So the factors have no meaning on their own, only the product has.<br>If you average the factors of two adapters, you get $\frac{B_1+B_2}2\cdot\frac{A_1+A_2}2 = \frac14(B_1A_1+B_1A_2+B_2A_1+B_2A_2)$, with mixed terms that mean nothing. Average the <b>products</b> $B_iA_i$ instead. The result can have rank up to $2r$.`],
    [3, R`Your LoRA run works well with $r = 8$ on 2,000 examples. For 2 million examples it stops improving, while full fine-tuning keeps getting better. Explain, and suggest two experiments.`, R`Capacity compared with information.`, R`The data now contain more than the adapter can store. Experiments: (1) raise $r$ to 64 and 256 with the scale kept equal, and see whether the curve moves toward full fine-tuning. (2) Check that all linear layers, especially the MLP, are adapted. If high rank closes the gap, capacity was the limit. If it does not, look at the learning rate and the batch size, because LoRA tolerates very large batches less well.`],
    [4, R`Prove that a rank-1 update cannot turn the $2\times2$ zero matrix into the identity, and find the smallest possible squared error.`, R`Use determinants, then Eckart–Young.`, R`A rank-1 matrix $ba^\top$ has determinant $b_1a_1b_2a_2-b_1a_2b_2a_1 = 0$. The identity has determinant $1$, so they can never be equal.<br>The singular values of the identity are $1, 1$. By Eckart–Young the smallest squared error with rank 1 is $\sigma_2^2 = 1$. It is reached for example by $\begin{bmatrix} 1 & 0 \\ 0 & 0 \end{bmatrix}$, and also by $uu^\top$ for every unit vector $u$, because the two strengths are equal.`],
    [4, R`Show that with $B = 0$ one step of gradient descent on $B$ changes the layer by $-\eta s^2\,G A^\top A$. What does the factor $A^\top A$ mean?`, R`Insert the new $B$ into $sBA$.`, R`New $B = -\eta s\,GA^\top$. The change of the weight is $sBA = -\eta s^2\,G(A^\top A)$. Full gradient descent would change it by $-\eta G$.<br>So LoRA’s first step is the full gradient, <b>filtered</b> by $A^\top A$: only the input directions contained in the rows of $A$ can pass. $A$ is random at the start, so the first steps see a random window of the gradient. Later, $A$ learns to turn toward useful inputs. The factor $s^2$ explains the fourfold change you saw when $\alpha$ was doubled.`]
  ]
});
}
