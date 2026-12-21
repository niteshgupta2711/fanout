{
const cases = [
  {
    "title": "Conflict under the surface",
    "pages": "pp. 130–133",
    "opening": "At KPMG, individual partners had considerable independence. Billable hours and profitability in their own units counted heavily toward success.",
    "development": "Partners could express support for a firm-wide change and then let it die through inaction. The usual arrangements gave people little experience learning from one another.",
    "reading": "People can have a serious conflict without a visible argument. Here the question was how much independence people would give up to work together across the firm.",
    "question": "Which behavior concealed the disagreement?",
    "answers": [
      "Verbal agreement followed by inaction.",
      "Open debate over the cost of collaboration."
    ],
    "correct": 0,
    "prompt": "Where do you see agreement in meetings followed by a different pattern afterward?"
  },
  {
    "title": "A holding environment",
    "pages": "pp. 131–135",
    "opening": "Koedijk and Both needed a way for people at KPMG to confront competing views without immediately falling back into established hierarchies.",
    "development": "They created task forces with participation from people whose views had rarely been sought. The groups had some separation from ordinary unit pressures.",
    "reading": "A holding environment consists of bonds and boundaries that keep people engaged while difficult differences surface. The way participation is organized can make a new kind of conversation possible.",
    "question": "What did separation from the usual units allow?",
    "answers": [
      "People could encounter disagreements normally suppressed in their units.",
      "Participants could dispense with differences of opinion."
    ],
    "correct": 0,
    "prompt": "What holds the people in your disagreement together long enough to examine it?"
  },
  {
    "title": "When the group reproduces the problem",
    "pages": "pp. 133–136",
    "opening": "The task forces brought KPMG’s existing culture with them. Individual ways of working were familiar. Collaboration across differences was harder.",
    "development": "Participants had to practice listening and disclosing concerns. At a particularly tense point the management board sat in the center of an auditorium facing questions from the participants.",
    "reading": "The forum needed active care as tension changed. Lateral bonds, opportunities to challenge authority and repeated meetings helped people stay in the work.",
    "question": "Why did creating the task forces alone fall short?",
    "answers": [
      "Everyone had already mastered cooperation across units.",
      "Participants carried the very habits they were examining into the new setting."
    ],
    "correct": 1,
    "prompt": "What pattern from the larger organization is being repeated inside your effort to change it?"
  },
  {
    "title": "The productive range of stress",
    "pages": "pp. 136–138",
    "opening": "The authors’ diagram places a threshold for learning below a limit of tolerance. Adaptive work requires sustained attention in the region between them.",
    "development": "With too little pressure people can avoid confronting the challenge. Beyond what they can bear, people may become immobilized or seek to shut the process down.",
    "reading": "Regulating heat means monitoring both boundaries. People also read the behavior of the person in authority for clues about how much strain can be borne.",
    "question": "When is a reduction in tension likely to help learning?",
    "answers": [
      "Whenever the first difference of view becomes visible.",
      "When distress is making collective work impossible."
    ],
    "correct": 1,
    "prompt": "What signs suggest avoidance? What signs suggest people can no longer think together?"
  },
  {
    "title": "Raising the temperature",
    "pages": "pp. 138–140",
    "opening": "When established routines keep a problem out of sight, a calm meeting can leave everybody free to continue avoiding it.",
    "development": "The chapter’s table suggests bringing difficult questions and conflicts forward, increasing responsibility, and protecting people whose unusual views disturb the group.",
    "reading": "A protected dissenting voice can increase useful pressure by making a neglected difference harder to ignore. The purpose is engagement with the issue.",
    "question": "Why can protecting an unpopular voice raise heat?",
    "answers": [
      "It ensures the dissenting view wins the decision.",
      "It keeps an uncomfortable challenge available to the group."
    ],
    "correct": 1,
    "prompt": "Which uncomfortable question or overlooked voice could bring the real conflict into view?"
  },
  {
    "title": "Lowering the temperature",
    "pages": "pp. 139–141",
    "opening": "In their account of the Depression, the authors describe Roosevelt facing fear, anger and disorientation alongside the economic crisis.",
    "development": "They discuss his public presence, language and action. Their table also includes dividing a problem into parts, clarifying roles and achieving some early technical gains.",
    "reading": "Reducing uncertainty about the process can restore people’s ability to grapple with uncertainty about the outcome. Reconnecting people to shared values can help orient them.",
    "question": "What can clearer roles and time frames do in a distressed group?",
    "answers": [
      "Resolve the underlying value conflict automatically.",
      "Reduce disorientation while people continue to face the problem."
    ],
    "correct": 1,
    "prompt": "Where would a clearer process make a hard discussion bearable?"
  },
  {
    "title": "Timing a change of pressure",
    "pages": "pp. 143–149",
    "opening": "In the book’s reading of Twelve Angry Men, only one juror initially resists conviction. The room is tired and impatient.",
    "development": "The juror alters the pressure repeatedly. A vote opens the way to more discussion. Producing a similar knife challenges the evidence. A break lets the group cool down.",
    "reading": "Pacing is a series of judgments about what people can absorb. Postponement serves that purpose only when it helps prepare people for the work ahead.",
    "question": "Why does the chapter pair the knife with the break?",
    "answers": [
      "The two moments change pressure in different directions as deliberation develops.",
      "Both serve to end deliberation as soon as possible."
    ],
    "correct": 0,
    "prompt": "Recall a moment of sharp challenge. What did the group need immediately afterward?"
  },
  {
    "title": "Make the future visible",
    "pages": "pp. 149–151",
    "opening": "Ricardo Sanchez wanted marble producers in Macael to consider ways of working that would disturb a pattern familiar across generations.",
    "development": "He took employers to Carrara in Italy. They saw equipment and production methods, talked with counterparts and began to see the benefits of scale and marketing.",
    "reading": "A concrete experience of a possible future can help people weigh a loss they already understand against a gain they can barely imagine.",
    "question": "What did the visit accomplish in the authors’ account?",
    "answers": [
      "It made an unfamiliar alternative imaginable enough to consider.",
      "It settled every question about cooperation in Macael."
    ],
    "correct": 0,
    "prompt": "What can the people being asked to change see for themselves about the future you describe?"
  }
];

const lessons = cases.map((item, index) => {
  const options = item.answers.map((answer, position) => {
    const correct = position === item.correct;
    return [answer, correct, correct ? item.reading : item.development];
  });
  return {
    id: 'l' + (index + 1),
    lv: Math.floor(index / 2) + 1,
    title: item.title,
    pages: item.pages,
    goal: 'Leadership on the Line · PDF ' + item.pages,
    prompt: item.prompt,
    b: [
      ['ex', 'The case', item.opening, [item.development, item.reading]],
      ['ck', {
        k: 'choice',
        q: item.question,
        o: options,
        hint: item.development,
        sol: item.answers[item.correct] + ' ' + item.reading
      }],
      ['rule', 'Apply the reading', item.prompt]
    ]
  };
});

COURSE.push({
  id: 'c1',
  num: "05",
  title: META.title,
  blurb: META.lead,
  lessons,
  practice: [
    [
      1,
      "How could KPMG’s conflict remain hidden despite apparent agreement?",
      "Revisit “Conflict under the surface” (PDF pp. 130–133).",
      "Individual units could continue as before. Partners could assent to an initiative and withhold action, preserving autonomy without an open dispute."
    ],
    [
      2,
      "Identify two things that helped KPMG hold disagreement.",
      "Revisit “A holding environment” (PDF pp. 131–135) and “When the group reproduces the problem” (PDF pp. 133–136).",
      "The task forces created space apart from the usual unit pressures. Sustained meetings, lateral connections and access to the management board helped people work with conflict inside that space."
    ],
    [
      2,
      "Reconstruct the two boundaries in the diagram on PDF page 137.",
      "Revisit “The productive range of stress” (PDF pp. 136–138).",
      "Below the threshold of learning the group can avoid change. Above the limit of tolerance people cannot stay productively engaged. The work is to keep distress within a usable range."
    ],
    [
      3,
      "Explain why protecting a dissenter and clarifying responsibilities can both serve learning.",
      "Revisit “Raising the temperature” (PDF pp. 138–140) and “Lowering the temperature” (PDF pp. 139–141).",
      "Protection can bring a neglected dispute forward when pressure is low. Structure can restore orientation when distress is high. Their value depends on the condition of the group."
    ],
    [
      3,
      "Why would describing the dissenting juror as simply persistent miss the point?",
      "Revisit “Timing a change of pressure” (PDF pp. 143–149).",
      "He varied the pressure as the jury’s capacity changed. He made evidence harder to dismiss and also made room for people to recover enough to continue."
    ],
    [
      4,
      "How does the Carrara trip bear on the willingness to sustain loss?",
      "Revisit “Make the future visible” (PDF pp. 149–151) and “The productive range of stress” (PDF pp. 136–138).",
      "The producers knew what their existing way of life meant. Seeing another model in operation made possible gains concrete. That gave them a reason to consider enduring the disruption of change."
    ]
  ]
});
}
