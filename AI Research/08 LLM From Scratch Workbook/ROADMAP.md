# LLM From Scratch

The workbook turns Module 08 into six chapters. Begin with Chapter 1 even if you have never trained a model. If you already know transformers, use the first two practice sets to decide where to start. The browser lessons supply all the definitions, worked calculations and answer keys. The Lab download is an optional terminal companion. Save `lab.py` and run `python3 lab.py` from its directory. Each printed section corresponds to a chapter, and the code uses only Python's standard library.

| Chapter | What you build or reason through | Module 08 coverage |
|---|---|---|
| 1. Foundations | Byte IDs, merges, windows, masked loss, perplexity and reliable splits | Prerequisites for all four notes |
| 2. Tiny decoder | Embeddings, causal attention, pre-norm, SwiGLU, loss gradients, training, generation and cache parity | A common baseline for the architecture changes |
| 3. Llama 4 and sparse routing | Shared path, input versus output gating, top-k dispatch, gradients, noisy routing, capacity and Switch balancing | 08.01 and 08.04, including the hidden exercises |
| 4. DeepSeek V3 | Expanded and absorbed attention, positional cache, routing bias and multi-token prediction | 08.02, including the duplicate-cache exercise |
| 5. Qwen3 | GQA, Q/K RMSNorm, RoPE, causal edge cases and dense/MoE differences | 08.03, including first-token equality |
| 6. Systems and capstone | Memory and timing, online softmax, distributed experts, quantization, post-training, evaluation and a controlled ablation | Extends all four mechanisms into engineering practice |

At Beginner, reproduce the example without notes. At Core, change an input and predict the result. At Advanced, explain the shapes, gradients or invariants. At Extreme, prove the invariant or design a controlled experiment that could falsify your explanation. The final exercise has a rubric and report template.

The lab uses small original models and deterministic inputs so you can inspect every row. Its decoder trains a complete tiny network with reverse-mode derivatives. The family-specific labs isolate the operations described in the notes. The workbook identifies which details belong to the released models and which are teaching simplifications.

## References for model-specific claims

All material needed for the exercises is in the workbook. These references record the architecture versions behind the comparisons.

- [Meta Llama 4 model card](https://github.com/meta-llama/llama-models/blob/main/models/llama4/MODEL_CARD.md), [reference MoE implementation](https://github.com/meta-llama/llama-models/blob/0e0b8c519242d5833d8c11bffc1232b77ad7f301/models/llama4/moe.py), and [Scout and Maverick builders](https://github.com/meta-pytorch/torchtune/blob/bd2a0fc7c31430972728494fa01aaeeb0ebf1ba1/torchtune/models/llama4/_model_builders.py).
- [DeepSeek-V3 Technical Report, sections 2–3](https://arxiv.org/html/2412.19437v2) and [671B reference configuration](https://github.com/deepseek-ai/DeepSeek-V3/blob/main/inference/configs/config_671B.json).
- [Original Qwen3 Technical Report](https://arxiv.org/html/2505.09388v1) and [Qwen3-8B configuration](https://huggingface.co/Qwen/Qwen3-8B/blob/main/config.json).
- [Switch Transformers](https://arxiv.org/abs/2101.03961) and [Sparsely-Gated Mixture-of-Experts Layer](https://arxiv.org/abs/1701.06538).
