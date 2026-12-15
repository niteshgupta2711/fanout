{
COURSE.push({
  id: 'c1', num: '1', title: 'Creating tensors', blurb: 'What a tensor is, its shape and dtype, the factory functions, random numbers and seeds, NumPy sharing, devices, gradients, initialisation and floating-point precision.',
  lessons: [
    { id: 'l1', lv: 1, title: 'A tensor is a grid of numbers with a shape', goal: 'Read the shape, number of dimensions and element count of a tensor.', b: [
      ['p', R`A <b>tensor</b> is PyTorch's array: numbers arranged in a grid with any number of axes. Its <b>shape</b> lists the length of each axis. A table of 2 rows and 3 columns has shape $(2, 3)$; it has 2 dimensions (<code>ndim</code>) and 6 elements (<code>numel</code>).`],
      ['an', R`An egg carton. The shape says how many rows and how many cups per row. A crate of cartons adds another axis: crates, rows, cups.`],
      ['rule', 'Shape facts', R`<code>x.shape</code> (or <code>x.size()</code>) gives a <code>torch.Size</code>, a tuple of axis lengths. <code>x.ndim</code> is the number of axes. <code>x.numel()</code> is the product of the lengths. Axis 0 is the first (outermost) axis; axis $-1$ is the last.`],
      ['p', R`<pre class="code"><code>import torch
x = torch.tensor([[1, 2, 3], [4, 5, 6]])
print(x.shape)     # torch.Size([2, 3])
print(x.ndim)      # 2
print(x.numel())   # 6
print(x[1, 2])     # tensor(6)</code></pre>`],
      ['ex', 'A batch of images', R`A batch of 32 colour images, each 3 channels of $28\times28$ pixels.`, [
        R`Shape: $(32, 3, 28, 28)$, written batch, channels, height, width.`,
        R`Dimensions: 4.`,
        R`Elements: $32\cdot3\cdot28\cdot28 = 75{,}264$ ✓.`]],
      ['trap', R`Reading shape $(2, 3)$ as "3 rows, 2 columns". The first number is always the outermost axis: 2 rows, each holding 3 numbers.`],
      ['ck', { k: 'num', q: R`How many elements does a tensor of shape $(4, 3, 2)$ hold?`, a: 24, hint: R`Multiply the lengths.`, sol: R`$4\cdot3\cdot2 = 24$.`, miss: [[9, R`Multiply the axis lengths, do not add them.`], [3, R`That is <code>ndim</code>, the number of axes.`]] }]
    ]},
    { id: 'l2', lv: 1, title: 'Scalars, vectors, matrices', goal: 'Tell a 0-dimensional tensor from a 1-element vector and extract a Python number.', b: [
      ['p', R`A tensor can have zero axes: a <b>scalar</b>, shape <code>torch.Size([])</code>. That is different from a vector holding one number, shape <code>torch.Size([1])</code>. Losses are scalars, and <code>.item()</code> turns a one-element tensor into a plain Python number.`],
      ['an', R`A single egg versus a carton with one cup. Same egg, different packaging, and packaging decides what fits where.`],
      ['rule', 'Dimensions by name', R`0-D: scalar <code>tensor(7)</code>. 1-D: vector <code>tensor([7, 8])</code>. 2-D: matrix. 3-D and up: just "tensors". <code>.item()</code> works on any tensor with exactly one element.`],
      ['p', R`<pre class="code"><code>a = torch.tensor(7)
b = torch.tensor([7])
print(a.shape, a.ndim)   # torch.Size([]) 0
print(b.shape, b.ndim)   # torch.Size([1]) 1
print(a.item() + 1)      # 8  (a Python int)</code></pre>`],
      ['ex', 'Reading a loss', R`A loss prints as <code>tensor(0.2500, grad_fn=&lt;MeanBackward0&gt;)</code>. How do you log it as a number?`, [
        R`It is a scalar tensor attached to the autograd graph.`,
        R`<code>loss.item()</code> returns the float <code>0.25</code>.`,
        R`Logging the float, not the tensor, stops you from keeping the whole graph alive in a list ✓.`]],
      ['trap', R`Appending <code>loss</code> (the tensor) to a Python list every step for plotting. Each one holds a reference to its computation graph, so memory grows every step. Append <code>loss.item()</code>.`],
      ['ck', { k: 'choice', q: R`What is <code>torch.tensor([[5]]).ndim</code>?`, o: [
        [R`2`, true, R`Two levels of brackets: shape $(1, 1)$.`],
        [R`0`, false, R`That would be <code>torch.tensor(5)</code>, with no brackets.`],
        [R`1`, false, R`That would be <code>torch.tensor([5])</code>.`]],
        hint: R`Count the brackets.`, sol: R`Shape $(1, 1)$, so <code>ndim</code> is 2, and <code>.item()</code> still gives 5.` }]
    ]},
    { id: 'l3', lv: 1, title: 'Data types', goal: 'Predict the dtype PyTorch infers and convert between dtypes.', b: [
      ['p', R`Every tensor has one <b>dtype</b> for all its elements. Python integers become <code>torch.int64</code>; Python floats become <code>torch.float32</code>, the default for neural networks. Mix the two in one list and the tensor becomes float.`],
      ['an', R`A carton made for one egg size. Put a quail egg in a goose-egg carton and it is stored as a goose-egg slot anyway: every cup has the same type.`],
      ['rule', 'Inference and conversion', R`<code>tensor([1, 2])</code> is int64. <code>tensor([1., 2.])</code> and <code>tensor([1, 2.5])</code> are float32. <code>/</code> always gives a float result; <code>//</code> is floor division. Convert with <code>x.float()</code>, <code>x.long()</code>, <code>x.to(torch.float16)</code>, or create with <code>dtype=</code>.`],
      ['p', R`<pre class="code"><code>i = torch.tensor([1, 2])
print(i.dtype)                       # torch.int64
print(i / 2)                         # tensor([0.5000, 1.0000])
print(i // 2)                        # tensor([0, 1])
print(torch.tensor([1, 2.5]).dtype)  # torch.float32</code></pre>`],
      ['ex', 'Why mean() fails on integers', R`<code>torch.tensor([1, 2, 3]).mean()</code>.`, [
        R`The tensor is int64.`,
        R`PyTorch refuses: mean needs a floating dtype (a mean of integers is usually not an integer).`,
        R`Fix: <code>torch.tensor([1, 2, 3]).float().mean()</code> gives <code>tensor(2.)</code> ✓.`]],
      ['trap', R`Class labels for <code>cross_entropy</code> stored as floats. Class-index targets of shape $(N,)$ must be int64 (<code>.long()</code>); float targets are accepted only as class probabilities of shape $(N, C)$, so float labels of shape $(N,)$ raise an error.`],
      ['ck', { k: 'choice', q: R`What is the dtype of <code>torch.tensor([3, 4]) * 0.5</code>?`, o: [
        [R`float32`, true, R`int64 times a Python float promotes to the default float dtype.`],
        [R`int64`, false, R`The product $1.5$ cannot be stored as an integer, so PyTorch promotes.`],
        [R`float64`, false, R`Python floats promote to the default dtype, float32, not float64.`]],
        hint: R`Type promotion with a Python float.`, sol: R`<code>tensor([1.5000, 2.0000])</code>, dtype float32.` }]
    ]},
    { id: 'l4', lv: 1, title: 'Factory functions', goal: 'Create tensors filled with zeros, ones or a constant, including ones shaped like an existing tensor.', b: [
      ['p', R`Most tensors are not typed in by hand. <b>Factory functions</b> build them from a shape: all zeros, all ones, one constant, or uninitialised memory. The <code>_like</code> versions copy the shape, dtype and device of another tensor.`],
      ['an', R`Ordering an empty egg carton of a given size from the factory, rather than building one cup at a time.`],
      ['rule', 'Factories', R`<code>torch.zeros(2, 3)</code>, <code>torch.ones(2, 3)</code>, <code>torch.full((2, 3), 7.0)</code>, <code>torch.empty(2, 3)</code> (uninitialised: whatever bytes were there).<br><code>torch.zeros_like(x)</code>, <code>torch.ones_like(x)</code>, <code>torch.full_like(x, 7)</code>, <code>torch.randn_like(x)</code>.`],
      ['p', R`<pre class="code"><code>x = torch.tensor([[1., 2.], [3., 4.]])
print(torch.zeros_like(x))        # tensor([[0., 0.], [0., 0.]])
print(torch.full((2, 3), 7).sum())  # tensor(42)</code></pre>`],
      ['ex', 'A mask the same shape as scores', R`Scores <code>s</code> have shape $(4, 4)$. Build a matching tensor of $-\infty$.`, [
        R`<code>torch.full_like(s, float('-inf'))</code>.`,
        R`It inherits the shape $(4, 4)$, the dtype and the device of <code>s</code>.`,
        R`Ready to fill with zeros where attention is allowed ✓.`]],
      ['trap', R`Using <code>torch.empty</code> and then reading values before writing them. The contents are arbitrary leftovers and can be huge or NaN.`],
      ['ck', { k: 'num', q: R`What does <code>torch.ones(3, 4).sum()</code> return?`, a: 12, hint: R`Twelve ones.`, sol: R`<code>tensor(12.)</code>: $3\cdot4$ ones.` }]
    ]},
    { id: 'l5', lv: 2, title: 'Ranges and identity matrices', goal: 'Generate evenly spaced values with arange and linspace, and identity matrices with eye.', b: [
      ['p', R`<code>arange</code> steps by a fixed amount and <b>excludes</b> the end, like Python's <code>range</code>. <code>linspace</code> takes a number of points and <b>includes</b> both ends. <code>eye</code> builds an identity matrix.`],
      ['an', R`arange is a fence built post by post at fixed spacing until you reach the boundary (the boundary itself gets no post). linspace is a fixed number of posts spread evenly from one end to the other, both ends included.`],
      ['rule', 'Ranges', R`<code>torch.arange(start, end, step)</code>: $\text{start}, \text{start}+\text{step}, \dots$ while $\lt$ end.<br><code>torch.linspace(start, end, steps)</code>: <code>steps</code> points from start to end inclusive, spacing $(\text{end} - \text{start})/(\text{steps} - 1)$.<br><code>torch.eye(n)</code>: $n\times n$ identity.`],
      ['p', R`<pre class="code"><code>print(torch.arange(0, 6, 2))       # tensor([0, 2, 4])
print(torch.linspace(0, 1, 5))     # tensor([0.0000, 0.2500, 0.5000, 0.7500, 1.0000])
print(torch.eye(2))                # tensor([[1., 0.], [0., 1.]])</code></pre>`],
      ['ex', 'Ten points on [−1, 1]', R`You want exactly 10 points from $-1$ to $1$, both included.`, [
        R`<code>torch.linspace(-1, 1, 10)</code>.`,
        R`Spacing: $2/9 \approx 0.222$.`,
        R`With arange you would have to compute the step and still risk missing the endpoint to rounding ✓.`]],
      ['trap', R`Using arange with a fractional step, such as <code>torch.arange(0, 1, 0.1)</code>. Floating-point rounding can add or drop the last point. When you need a fixed count, use linspace.`],
      ['ck', { k: 'num', q: R`How many elements does <code>torch.arange(2, 11, 3)</code> have?`, a: 3, hint: R`List them.`, sol: R`$2, 5, 8$ (11 is excluded): 3 elements.`, miss: [[4, R`The end, 11, is excluded.`]] }],
      ['ck', { k: 'num', q: R`Spacing between points of <code>torch.linspace(0, 10, 6)</code>?`, a: 2, hint: R`$(\text{end} - \text{start})/(\text{steps} - 1)$.`, sol: R`$10/5 = 2$: points $0, 2, 4, 6, 8, 10$.`, miss: [[10 / 6, R`Six points make five gaps.`]] }]
    ]},
    { id: 'l6', lv: 2, title: 'Random tensors and seeds', goal: 'Draw uniform, normal and integer random tensors and make them reproducible.', b: [
      ['p', R`Weights start random, data is shuffled, dropout is random. PyTorch's random functions draw from a <b>generator</b> whose starting state is set by a <b>seed</b>. Same seed, same numbers, which makes experiments repeatable.`],
      ['an', R`A shuffled deck of cards. The seed is the exact way you shuffled: repeat the same shuffle and you deal the same hands.`],
      ['rule', 'Random factories', R`<code>torch.rand(n)</code>: uniform on $[0, 1)$. <code>torch.randn(n)</code>: standard normal (mean 0, standard deviation 1). <code>torch.randint(low, high, size)</code>: integers from <code>low</code> to <code>high - 1</code>. <code>torch.randperm(n)</code>: a random ordering of $0..n-1$. Seed with <code>torch.manual_seed(0)</code>, or pass a private <code>torch.Generator</code> via <code>generator=</code>.`],
      ['p', R`<pre class="code"><code>torch.manual_seed(0)
a = torch.rand(3)
torch.manual_seed(0)
b = torch.rand(3)
print(torch.equal(a, b))   # True
g = torch.Generator().manual_seed(42)
c = torch.randn(2, generator=g)   # independent of the global seed</code></pre>`],
      ['ex', 'Scaling randn', R`You need normal noise with mean 5 and standard deviation 2.`, [
        R`<code>randn</code> gives mean 0, sd 1.`,
        R`Scale and shift: <code>5 + 2 * torch.randn(n)</code>.`,
        R`Mean $5$, sd $2$ ✓ (sd scales by $|2|$, variance by $4$).`]],
      ['trap', R`Expecting a seed to make GPU training bit-for-bit identical. Some GPU kernels are nondeterministic (for example atomic adds in scatter operations). Use <code>torch.use_deterministic_algorithms(True)</code> when you truly need it, at some speed cost.`],
      ['ck', { k: 'num', q: R`What is the largest value <code>torch.randint(0, 10, (100,))</code> can contain?`, a: 9, hint: R`The upper bound is exclusive.`, sol: R`$9$.`, miss: [[10, R`<code>high</code> is excluded, like <code>range</code>.`]] }]
    ]},
    { id: 'l7', lv: 2, title: 'From Python and NumPy: copy or share?', goal: 'Know which conversions copy data and which share memory with a NumPy array.', b: [
      ['p', R`<code>torch.tensor(data)</code> always <b>copies</b>. <code>torch.from_numpy(arr)</code> <b>shares</b> the array's memory: change one and the other changes. <code>t.numpy()</code> (on CPU) shares too.`],
      ['an', R`A photocopy versus a shared document. Edit the photocopy and the original is untouched; edit the shared document and everyone sees the change.`],
      ['rule', 'Conversions', R`Copy: <code>torch.tensor(arr)</code>, <code>t.clone()</code>. Share: <code>torch.from_numpy(arr)</code>, <code>torch.as_tensor(arr)</code> (when dtype and device allow), <code>t.numpy()</code>. NumPy floats are float64 by default, and the dtype carries over.`],
      ['p', R`<pre class="code"><code>import numpy as np
a = np.array([1, 2, 3])
t = torch.from_numpy(a)
c = torch.tensor(a)
a[0] = 100
print(t)   # tensor([100,   2,   3])  shares memory
print(c)   # tensor([1, 2, 3])        a copy</code></pre>`],
      ['ex', 'A dtype surprise', R`<code>x = torch.from_numpy(np.random.rand(4, 3))</code> fed to <code>nn.Linear(3, 2)</code>.`, [
        R`NumPy's <code>rand</code> returns float64, so <code>x</code> is float64.`,
        R`The layer's weights are float32.`,
        R`PyTorch raises a dtype mismatch error. Fix: <code>.float()</code> on the input ✓.`]],
      ['trap', R`Modifying a NumPy array that a tensor was built from with <code>from_numpy</code>, for example normalising it in place for another purpose, and silently changing your training data.`],
      ['ck', { k: 'choice', q: R`After <code>t = torch.tensor(a)</code> and <code>a[1] = 0</code>, what is <code>t[1]</code> if <code>a</code> was <code>np.array([5, 6, 7])</code>?`, o: [
        [R`6`, true, R`<code>torch.tensor</code> copies.`],
        [R`0`, false, R`That would happen with <code>from_numpy</code>, which shares memory.`],
        [R`An error`, false, R`Both objects are independent; nothing fails.`]],
        hint: R`Does <code>torch.tensor</code> copy?`, sol: R`It copies, so <code>t[1]</code> stays 6.` }]
    ]},
    { id: 'l8', lv: 2, title: 'Devices', goal: 'Place tensors on CPU or GPU and keep the operands of each operation on one device.', b: [
      ['p', R`A tensor lives on a <b>device</b>: the CPU, an NVIDIA GPU (<code>'cuda'</code>) or Apple silicon (<code>'mps'</code>). An operation needs all its tensors on the same device. Moving data between devices is slow, so move once and keep it there.`],
      ['an', R`Two chefs in two kitchens. They cannot chop on the same board until the ingredients are carried into one kitchen, and every trip costs time.`],
      ['rule', 'Device idioms', R`<code>device = 'cuda' if torch.cuda.is_available() else 'cpu'</code>.<br><code>x = x.to(device)</code> (returns a new tensor; reassign it). <code>model.to(device)</code> moves the parameters in place. Create directly on a device with <code>torch.zeros(3, device=device)</code>.`],
      ['ex', 'A mixed-device error', R`<code>model.to('cuda')</code>, then <code>model(x)</code> with <code>x</code> still on CPU.`, [
        R`The weights are on the GPU, the input on the CPU.`,
        R`PyTorch raises an error: expected all tensors to be on the same device.`,
        R`Fix: <code>x = x.to('cuda')</code> before the call ✓.`]],
      ['trap', R`Writing <code>x.to('cuda')</code> without assigning the result. For tensors, <code>.to</code> returns a new tensor; <code>x</code> itself stays on the CPU. (For modules, <code>.to</code> moves in place.)`],
      ['ck', { k: 'choice', q: R`Which line leaves <code>x</code> on the CPU?`, o: [
        [R`<code>x.to('cuda')</code>`, true, R`The moved copy is thrown away.`],
        [R`<code>x = x.to('cuda')</code>`, false, R`This reassigns the GPU copy.`],
        [R`<code>x = x.cuda()</code>`, false, R`Same as <code>.to('cuda')</code> with assignment.`]],
        hint: R`Is the result kept?`, sol: R`<code>x.to('cuda')</code> on its own returns a new tensor that nobody keeps.` }]
    ]},
    { id: 'l9', lv: 3, title: 'requires_grad and the first gradient', goal: 'Mark a tensor for gradient tracking, call backward, and read and reset its gradient.', b: [
      ['p', R`Set <code>requires_grad=True</code> on a tensor and PyTorch records every operation that uses it. Calling <code>.backward()</code> on a scalar result fills <code>.grad</code> with the derivative of that scalar with respect to the tensor (math workbook, chapter 4).`],
      ['an', R`A receipt printer attached to your calculator. Every operation is logged, so afterwards you can trace exactly how much each input contributed to the total.`],
      ['rule', 'Autograd basics', R`<code>w = torch.tensor(3.0, requires_grad=True)</code>; <code>loss = (w - 1) ** 2</code>; <code>loss.backward()</code>; then <code>w.grad</code> is $\tfrac{d\,\text{loss}}{dw} = 2(w - 1) = 4$.<br>Gradients <b>accumulate</b>: a second backward adds to <code>.grad</code>. Reset with <code>w.grad = None</code> or <code>optimizer.zero_grad()</code>.`],
      ['p', R`<pre class="code"><code>w = torch.tensor(3.0, requires_grad=True)
loss = (w - 1) ** 2
print(loss)          # tensor(4., grad_fn=&lt;PowBackward0&gt;)
loss.backward()
print(w.grad)        # tensor(4.)
loss = (w - 1) ** 2
loss.backward()
print(w.grad)        # tensor(8.)  accumulated!</code></pre>`],
      ['ex', 'A cube', R`<code>w = torch.tensor(2.0, requires_grad=True)</code>; <code>y = w ** 3</code>; <code>y.backward()</code>.`, [
        R`$\tfrac{dy}{dw} = 3w^2$.`,
        R`At $w = 2$: $12$.`,
        R`<code>w.grad</code> is <code>tensor(12.)</code> ✓.`]],
      ['trap', R`Forgetting that gradients accumulate. Without zeroing, each step uses the sum of all past gradients, and training diverges. (Accumulation is useful on purpose: it is how gradient accumulation over several micro-batches works.)`],
      ['ck', { k: 'num', q: R`<code>w = torch.tensor(-1.0, requires_grad=True)</code>, <code>loss = 3 * w ** 2</code>, <code>loss.backward()</code>. What is <code>w.grad</code>?`, a: -6, hint: R`$6w$.`, sol: R`$6(-1) = -6$.`, miss: [[6, R`Keep the sign of $w$.`], [3, R`That is the loss value, not its derivative.`]] }]
    ]},
    { id: 'l10', lv: 3, title: 'Initialising weights', goal: 'Choose the scale of random initial weights so activations neither explode nor vanish.', b: [
      ['p', R`A layer computes sums of fan_in products. If each weight has variance $\sigma^2$ and inputs have variance 1, each output has variance $\text{fan\_in}\cdot\sigma^2$. Too big and activations explode through many layers; too small and they vanish. Good initialisation picks $\sigma$ to keep variance roughly constant.`],
      ['an', R`Passing a message down a line of people. If each person speaks a little louder, by the end it is a scream; a little quieter, a whisper. The right volume keeps it audible all the way.`],
      ['rule', 'Standard schemes', R`<b>Xavier/Glorot</b> (tanh, linear): $\operatorname{Var}(w) = \dfrac{2}{\text{fan\_in} + \text{fan\_out}}$.<br><b>Kaiming/He</b> (ReLU): $\operatorname{Var}(w) = \dfrac{2}{\text{fan\_in}}$, so $\sigma = \sqrt{2/\text{fan\_in}}$. The 2 makes up for ReLU zeroing half the inputs.<br>PyTorch: <code>nn.init.kaiming_normal_(w, nonlinearity='relu')</code>. <code>nn.Linear</code>'s default is uniform on $\pm1/\sqrt{\text{fan\_in}}$.`],
      ['ex', 'fan_in 512', R`Kaiming normal standard deviation for a ReLU layer with 512 inputs.`, [
        R`$\sqrt{2/512} = \sqrt{1/256}$.`,
        R`$= 1/16 = 0.0625$.`,
        R`Weights mostly within about $\pm0.125$ (two standard deviations) ✓.`]],
      ['trap', R`Initialising every weight to the same value, such as zero. All neurons in a layer then compute the same output and receive the same gradient, so they stay identical forever. Random initialisation breaks this symmetry.`],
      ['ck', { k: 'num', q: R`Kaiming standard deviation for fan_in $= 128$?`, a: 0.125, hint: R`$\sqrt{2/128}$.`, sol: R`$\sqrt{1/64} = 0.125$.`, miss: [[2 / 128, R`That is the variance; take its square root.`]] }]
    ]},
    { id: 'l11', lv: 4, title: 'Precision: float32, float16, bfloat16', goal: 'Compare floating-point formats by range and precision and pick one for training.', b: [
      ['p', R`A float stores a sign, an exponent (range) and a mantissa (precision). <b>float32</b> has 8 exponent and 23 mantissa bits. <b>float16</b> has only 5 exponent bits, so it overflows above 65504 and underflows small gradients. <b>bfloat16</b> keeps float32's 8 exponent bits but only 7 mantissa bits: same range, much less precision. Modern training mostly uses bfloat16 for compute, keeping float32 master copies of the weights.`],
      ['an', R`A ruler. The exponent decides how long the ruler is (range); the mantissa decides how finely it is marked (precision). float16 is a short, finely marked ruler; bfloat16 a long, coarsely marked one.`],
      ['rule', 'Machine epsilon and range', R`Machine epsilon (gap from 1 to the next number): float32 $2^{-23} \approx 1.19\times10^{-7}$; float16 $2^{-10} \approx 9.8\times10^{-4}$; bfloat16 $2^{-7} \approx 7.8\times10^{-3}$.<br>Largest value: float16 $65504$; bfloat16 and float32 about $3.4\times10^{38}$.<br>Memory per element: 4, 2, 2 bytes.`],
      ['p', R`<pre class="code"><code>h = torch.tensor(1.0, dtype=torch.float16)
print(h + 0.0001)                                      # tensor(1., dtype=torch.float16)
print(torch.tensor(70000.0).to(torch.float16))         # tensor(inf, dtype=torch.float16)
print(torch.tensor(70000.0).to(torch.bfloat16))        # tensor(70144., dtype=torch.bfloat16)</code></pre>`],
      ['ex', 'Weights of a 7-billion-parameter model', R`Memory for the weights alone in float32 and bfloat16.`, [
        R`float32: $7\times10^9\cdot4$ bytes $= 28$ GB.`,
        R`bfloat16: $7\times10^9\cdot2 = 14$ GB.`,
        R`Halving memory (and doubling throughput on tensor cores) is why low precision is standard ✓. Optimiser states (Adam keeps two per weight) add much more during training.`]],
      ['trap', R`Training in pure float16 without loss scaling. Small gradients underflow to zero. Mixed precision with <code>torch.autocast</code> plus a <code>GradScaler</code> (for float16) or bfloat16 (which rarely needs scaling) fixes it.`],
      ['ck', { k: 'num', q: R`What is the largest finite float16 value?`, a: 65504, hint: R`Just under $2^{16}$.`, sol: R`$65504 = (2 - 2^{-10})\cdot2^{15}$.`, miss: [[65536, R`$2^{16}$ itself overflows to infinity.`]] }],
      ['ck', { k: 'choice', q: R`Activations in your model sometimes reach $10^5$. Which 16-bit format avoids overflow?`, o: [
        [R`bfloat16`, true, R`It has float32's exponent range.`],
        [R`float16`, false, R`Its maximum is 65504, so $10^5$ becomes infinity.`],
        [R`Neither`, false, R`bfloat16 can represent values up to about $3.4\times10^{38}$.`]],
        hint: R`Which format has more exponent bits?`, sol: R`bfloat16: 8 exponent bits, the same range as float32.` }]
    ]}
  ],
  practice: [
    [1, R`Give the shape, <code>ndim</code> and <code>numel</code> of <code>torch.zeros(5, 1, 7)</code>.`, R`Read the arguments.`, R`Shape $(5, 1, 7)$, ndim 3, numel 35.`],
    [1, R`What do <code>torch.arange(5)</code> and <code>torch.linspace(0, 4, 5)</code> print, and how do their dtypes differ?`, R`One is integer by default.`, R`<code>tensor([0, 1, 2, 3, 4])</code> (int64) and <code>tensor([0., 1., 2., 3., 4.])</code> (float32).`],
    [2, R`Write one line that creates a $3\times3$ float32 tensor on the same device as <code>x</code>, filled with 0.5.`, R`A <code>_like</code> factory or <code>device=x.device</code>.`, R`<code>torch.full((3, 3), 0.5, device=x.device)</code>. (<code>full_like</code> would also copy x's shape, which may not be $3\times3$.)`],
    [2, R`<code>t = torch.from_numpy(a)</code> where <code>a = np.zeros(3)</code>. Then <code>t += 1</code>. What is <code>a</code>?`, R`Shared memory; <code>+=</code> is in place.`, R`<code>array([1., 1., 1.])</code>: the in-place add wrote into the shared buffer. (<code>t = t + 1</code> would create a new tensor and leave <code>a</code> unchanged.)`],
    [2, R`<code>w = torch.tensor([1.0, 2.0], requires_grad=True)</code>; <code>loss = (w ** 2).sum()</code>; <code>loss.backward()</code>. What is <code>w.grad</code>?`, R`Derivative of $w_1^2 + w_2^2$.`, R`$2\mathbf w = $ <code>tensor([2., 4.])</code>.`],
    [3, R`Why must <code>backward()</code> be called on a scalar, and how do you differentiate a vector output $\mathbf y$?`, R`A gradient is defined for one number.`, R`<code>.grad</code> holds $\partial L/\partial w$ for a single number $L$. For a vector, pass the upstream gradient: <code>y.backward(v)</code> computes the vector-Jacobian product $\mathbf v^\top J$, which is the same as <code>(y * v).sum().backward()</code>.`],
    [3, R`A 10-layer ReLU network uses weights with standard deviation $0.01$ and fan_in $512$. Roughly how does the activation variance change per layer?`, R`Each layer multiplies variance by about $\tfrac12\,\text{fan\_in}\,\sigma^2$.`, R`$\tfrac12\cdot512\cdot10^{-4} = 0.0256$ per layer. After 10 layers, $0.0256^{10} \approx 1.2\times10^{-16}$: the signal vanishes. Kaiming's $\sigma = 0.0625$ gives a factor of exactly 1.`],
    [3, R`In float16, what is $2048 + 1$?`, R`Spacing between float16 numbers in $[2048, 4096)$ is $2^{11-10} = 2$.`, R`$2048$: the next representable number is $2050$, and $2049$ is a tie that rounds to even, $2048$. Counting large integers in float16 silently stalls.`],
    [4, R`Mixed-precision Adam training of a 1-billion-parameter model keeps bf16 weights, fp32 master weights, and two fp32 Adam moments. Estimate the memory for these, ignoring activations and gradients.`, R`Bytes per parameter: $2 + 4 + 4 + 4$.`, R`$14$ bytes per parameter $\times10^9 = 14$ GB. Adding bf16 gradients (2 bytes) gives 16 GB. This is why optimiser-state sharding (ZeRO, FSDP) exists.`],
    [4, R`Why does bfloat16 rarely need loss scaling while float16 does, given they have the same number of bits?`, R`Where do small gradients lose out?`, R`Underflow is about range. float16's smallest normal number is about $6\times10^{-5}$ (subnormals reach $6\times10^{-8}$), so tiny gradients flush to zero; multiplying the loss by a scale keeps them representable. bfloat16 shares float32's exponent range (down to about $10^{-38}$), so gradients do not underflow; its weakness is coarse precision, handled by keeping fp32 master weights and accumulating sums in fp32.`]
  ]
});
}
