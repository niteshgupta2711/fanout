# Fine-Tuning

Nine chapters take one support-message router from "should I train at all?" to a monitored service. The Lab download reproduces the small calculations: save `lab.py` and run `python3 lab.py`, or name one section, such as `python3 lab.py lora`. It uses only Python's standard library.

| Chapter | What you learn to do | Module 10 coverage |
|---|---|---|
| 1. Why and when to fine-tune | Diagnose a failure and choose the cheapest repair | 10.01 |
| 2. What training does to the numbers | Loss, gradient, one update, memory | 10.01, prerequisites |
| 3. LoRA from the inside | Compute two updates by hand; choose rank, scale, layers | 10.02 |
| 4. Quantization, QLoRA and memory | Round by hand; predict whether a run fits | 10.02 |
| 5. Data: from conversation to labels | Templates, masks, shift, truncation, splits | 10.03, including the truncation exercise |
| 6. Training and its settings | Accumulation, schedule, clipping, debugging | 10.04, including the equal-microbatch exercise |
| 7. Preferences and beyond examples | DPO, verifiable rewards, distillation, merging | Beyond the module |
| 8. Evaluation you can trust | Valid or correct, slices, intervals, ship gate | 10.05, including the overall-accuracy exercise |
| 9. From adapter to running service | Loading, latency, cache, rollout, monitoring | 10.05 |

Invented measurements are marked as invented. The TRL/PEFT script in Chapter 6 uses option names from the December 2026 documentation and was not run for this workbook.

## References

- LoRA, https://arxiv.org/abs/2106.09685
- QLoRA, https://arxiv.org/abs/2305.14314
- LoRA Without Regret, https://thinkingmachines.ai/blog/lora/
- LoRA Learns Less and Forgets Less, https://arxiv.org/abs/2405.09673
- Fine-tuning compromises safety, https://arxiv.org/abs/2310.03693
- Direct Preference Optimization, https://arxiv.org/abs/2305.18290
- Judging LLM-as-a-judge, https://arxiv.org/abs/2306.05685
- TRL SFTTrainer, https://huggingface.co/docs/trl/sft_trainer
- PEFT, https://huggingface.co/docs/peft
