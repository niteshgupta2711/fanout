# Bonus Lessons

Four chapters on three topics that appear in modern models. The Lab download checks the calculations: save `lab.py` and run `python3 lab.py`, or name one section, such as `python3 lab.py trm`. It uses only Python's standard library and takes a few seconds.

| Chapter | What you learn to do | Module 12 coverage |
|---|---|---|
| 1. Sequence length and batch size | Causal pairs, layouts, accumulation, packing, fair comparisons | 12.01 |
| 2. How large, how long, how fast | Gradient noise, step size, cost of length, a published schedule | 12.01 and beyond |
| 3. SwiGLU | SiLU, gates, the full block, fair width, gradients, evidence | 12.02 |
| 4. Tiny Recursive Model | States, calls, depth, gradients, results, ablations, voting | 12.03 |

## What the Lab does

`pairs`, `budget`, `noise` and `tradeoff` belong to chapters 1 and 2. `silu`, `swiglu` and `gradcheck` belong to chapter 3. `trm`, `graph`, `maze`, `learn` and `vote` belong to chapter 4. The Lab uses miniature models. It does not reproduce the published experiments, whose numbers are quoted from the papers below. The PyTorch snippets are short sketches and were not run at full scale.

## References

- Vaswani et al., Attention Is All You Need: https://arxiv.org/abs/1706.03762
- Dao et al., FlashAttention: https://arxiv.org/abs/2205.14135
- McCandlish et al., An Empirical Model of Large-Batch Training: https://arxiv.org/abs/1812.06162
- Goyal et al., Accurate, Large Minibatch SGD: https://arxiv.org/abs/1706.02677
- Llama team, The Llama 3 Herd of Models: https://arxiv.org/abs/2407.21783
- Dauphin et al., Language Modeling with Gated Convolutional Networks: https://arxiv.org/abs/1612.08083
- Shazeer, GLU Variants Improve Transformer: https://arxiv.org/abs/2002.05202
- Touvron et al., LLaMA: https://arxiv.org/abs/2302.13971
- Wang et al., Hierarchical Reasoning Model: https://arxiv.org/abs/2506.21734
- Jolicoeur-Martineau, Less is More: Recursive Reasoning with Tiny Networks: https://arxiv.org/abs/2510.04871
