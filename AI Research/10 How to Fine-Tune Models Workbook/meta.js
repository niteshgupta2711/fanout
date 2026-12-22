{
window.META = {
  title: 'Fine-Tuning Workbook',
  headline: 'Teach a model a new habit, and prove that it learned it',
  lead: 'Start with what a language model does. Then compute a LoRA update by hand, fit a large model on a small card, build clean data, train, compare honestly, and put the result into service. One support-message router runs through the whole workbook. Predict each step before you open it. The Lab download reproduces the small calculations with python3 lab.py and needs no extra packages.',
  key: 'fanout-fine-tuning-v1',
  bigIdea: {
    title: 'One router, from problem to service',
    text: 'Each chapter answers one question. Training is only one of them.',
    joiner: '→',
    items: [
      ['Should I train at all?', '1 Why and when'],
      ['What changes inside?', '2 Loss and gradients'],
      ['Can the change be small?', '3 LoRA'],
      ['Will it fit?', '4 QLoRA and memory'],
      ['What exactly does it learn?', '5 Data and labels'],
      ['How do I train it well?', '6 Training'],
      ['What if I can only compare?', '7 Preferences and beyond'],
      ['Is it really better?', '8 Evaluation'],
      ['Does it work in real use?', '9 Deployment']
    ]
  }
};
}
