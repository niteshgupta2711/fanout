{
const cases = [
  {
    "title": "Everyday leadership",
    "pages": "pp. 30–31",
    "opening": "A banker is close to completing a major acquisition. She asks whether the two businesses can combine their different cultures and talents quickly enough to meet investors’ expectations.",
    "development": "Her question puts the deal at risk just as the people around her expect it to close.",
    "reading": "The introduction locates leadership in the decision to raise a consequential issue that others may prefer to leave alone. The banker does this by questioning an assumption on which the deal depends.",
    "question": "What makes the banker’s intervention risky?",
    "answers": [
      "It challenges a premise just when everyone expects agreement.",
      "She lacks an estimate of the size of the acquisition."
    ],
    "correct": 0,
    "prompt": "Which assumption is everyone counting on today? What question would bring it into the room?",
    "concept": "The numbers in a merger can look persuasive long before the people who must deliver the promised results have learned to work together.",
    "explanation": "In the introduction the deal is worth a hundred billion dollars. With so much invested in finishing it, the banker can expect a warmer reception for helping close the deal than for testing its premise. The very moment when her question could still affect the decision is the moment when her colleagues have most to lose by listening."
  },
  {
    "title": "A pattern close to home",
    "pages": "pp. 30–32",
    "opening": "A father repeatedly falls into a destructive dinner-table argument. A neighbor notices a family struggling after a death.",
    "development": "The father seeks family counseling. The neighbor organizes regular gatherings where other parents can support the family.",
    "reading": "One person interrupts a pattern he helps sustain. The other brings a community into the work. Both begin within reach of ordinary relationships.",
    "question": "What distinguishes the father’s move?",
    "answers": [
      "He changes his own participation in a recurring pattern.",
      "He brings neighboring parents together to support another family."
    ],
    "correct": 0,
    "prompt": "Recall a conversation you keep having. How do you help it repeat?",
    "concept": "Leadership can start by changing your own part in a familiar exchange.",
    "explanation": "The dinner argument has become predictable. Each participant can tell a story about what the others do wrong. By seeking help, the father makes his own participation open to examination. The neighbor’s weekly coffee gathering works differently. It gives parents a continuing relationship through which they can notice and respond to the needs of a widowed father and his children."
  },
  {
    "title": "What people ask of authority",
    "pages": "pp. 11–13, 31",
    "opening": "The preface describes citizens demanding solutions to difficult problems and politicians seeking their support.",
    "development": "The exchange rewards reassuring answers while the public can escape examining the consequences of its own demands.",
    "reading": "The authors give each side a responsibility. People must face the implications of their choices. Those seeking authority must find ways to engage them honestly in that work.",
    "question": "What keeps the cycle in motion?",
    "answers": [
      "Only officeholders have choices to make about the outcome.",
      "Both parties have reasons to avoid confronting the trade-offs."
    ],
    "correct": 1,
    "prompt": "What answer are people asking you to supply? What choice would they still have to make?",
    "concept": "Authority rests on an exchange. People grant someone influence in return for services they value, especially direction and protection in uncertain times.",
    "explanation": "The preface uses climate change to show how the bargain can go wrong. A citizen can want action while depending on a job or a pattern of consumption the action would threaten. A politician can win support by leaving this tension unspoken. Both can then blame the other when the problem persists."
  },
  {
    "title": "What survives a transformation",
    "pages": "pp. 13–15",
    "opening": "The authors question the appeal of importing a best practice or declaring a sweeping transformation.",
    "development": "Even highly innovative enterprises build on inherited institutions, habits and capabilities. A promising idea can be rejected when it uproots too much of what gives a community stability.",
    "reading": "Adaptation involves discernment. A group has to identify what remains essential, what it can release and what new capacity it needs.",
    "question": "Why might a promising practice fail in another organization?",
    "answers": [
      "Its adoption may damage capacities that the receiving group relies on.",
      "Its success elsewhere means it needs to be introduced at full scale."
    ],
    "correct": 0,
    "prompt": "Name a practice under pressure. What value inside it deserves to survive?",
    "concept": "For Heifetz and Linsky, conservation is central to adaptation. An organism survives a changed environment because much of what it already has still works.",
    "explanation": "The preface applies that reasoning to cultures. A practice developed elsewhere may depend on relationships that took years to build. Transplanting its visible procedures can strip existing arrangements of their value before anything can take their place. The resulting rejection can make a good idea look unworkable. Understanding what people already rely on is part of designing the change."
  },
  {
    "title": "Build the conditions for negotiation",
    "pages": "pp. 16–17",
    "opening": "Juan Manuel Santos pursued a Colombian peace agreement after serving as defense minister. Some governments with influence over the guerrillas had previously supported them.",
    "development": "Santos cultivated relationships with Venezuela and Cuba. Cuba and Norway helped provide a setting for talks.",
    "reading": "The preface calls this building a holding environment. A set of relationships and arrangements made sustained engagement between adversaries possible.",
    "question": "Why approach governments connected to the other side?",
    "answers": [
      "Their relationships gave them influence needed for negotiations.",
      "Their previous positions made them neutral by definition."
    ],
    "correct": 0,
    "prompt": "Whose relationship with an opposing group might help people stay in conversation?",
    "concept": "A negotiation begins well before adversaries sit down together. Each side needs reasons to believe the other will stay engaged when painful concessions come up.",
    "explanation": "Santos’s history of fighting the guerrillas gave him standing with people who might otherwise have doubted his intentions. Other governments could reach people he could barely approach. The parties could put different kinds of trust to work in the same process even while they remained divided over the terms of peace."
  },
  {
    "title": "Who has done the learning?",
    "pages": "pp. 16–17",
    "opening": "The negotiators worked for years toward an agreement. Colombians rejected the deal in the October 2016 referendum.",
    "development": "The authors draw attention to the emotional journey of those inside the talks and the much more limited participation of communities outside. A revised agreement subsequently secured congressional approval.",
    "reading": "Agreement at the table and readiness in the wider population involve different people. The preface leaves the longer outcome open and asks how the public could undertake its own work of repair.",
    "question": "Which gap did the referendum bring into view?",
    "answers": [
      "The wider public had not necessarily experienced the learning inside the talks.",
      "The negotiating parties had never reached an agreement."
    ],
    "correct": 0,
    "prompt": "Who will live with a decision but has had little part in reaching it?",
    "concept": "People who spend years wrestling with a compromise can forget what it looked like to them at the beginning.",
    "explanation": "At the negotiating table, people repeatedly encounter their adversaries’ fears, limits and accounts of injury. A voter encounters a finished proposal that may require accepting losses or forgiving past violence. The difference helps explain why presenting the details of a hard-won agreement cannot, by itself, reproduce the experience through which negotiators came to accept it."
  },
  {
    "title": "Adaptation in your own life",
    "pages": "pp. 18–19",
    "opening": "Linsky considers changes in what his body will allow him to do. Running has been part of his sense of who he is.",
    "development": "Even apparently practical decisions about travel, exercise and rest force him to prioritize commitments and acknowledge limits.",
    "reading": "Adaptation can require giving up a familiar expression of identity. Agency survives in the choices a person can still make about what matters most.",
    "question": "Why is giving up running more than a scheduling question in this account?",
    "answers": [
      "The decision affects how much time he spends on a plane.",
      "The activity carries part of his identity."
    ],
    "correct": 1,
    "prompt": "What activity feels inseparable from who you are? What underlying value makes it precious?",
    "concept": "The preface brings the argument down to the scale of one person growing older. Even when the facts are plain, the meaning of a change can take time to absorb.",
    "explanation": "Running carries a history of discipline and self-respect. A substitute form of exercise might meet a physical need while leaving that history untouched. Linsky describes having to decide which claims on his time and energy still deserve priority. Some losses can be accommodated, some can be repaired and some must be grieved."
  },
  {
    "title": "How the authors revised their advice",
    "pages": "pp. 19–21",
    "opening": "Looking back on teaching the book, the authors expand their advice about politics, conflict and intervention.",
    "development": "They put greater weight on the constituencies people represent, the bonds that sustain conflict, and the sequence of requests and experiments over time.",
    "reading": "A single persuasive request can miss both a group’s loyalties and its capacity for change. A leader has to consider whom to approach, what they can undertake now and what will need to follow.",
    "question": "Which change in emphasis belongs to the new preface?",
    "answers": [
      "Tailor the intervention to each constituency and consider the sequence over time.",
      "Find partners once and give all of them the same task and message."
    ],
    "correct": 0,
    "prompt": "For the issue you chose, whose loyalties need to be understood before you make a request?",
    "concept": "In the new preface the authors revisit three chapters together. The political work of chapter 4 affects how much conflict people can sustain in chapter 5 and what they can take on in chapter 6.",
    "explanation": "A colleague who agrees in private may have to answer to a profession, a team or a family. Those ties shape the size and timing of a request. Strengthening the relationships first can help the group bear disagreement later. Each response to an initial request supplies information for deciding what to try next."
  }
];

const lessons = cases.map((item, index) => {
  const options = item.answers.map((answer, position) => {
    const correct = position === item.correct;
    return [answer, correct, correct ? item.reading : item.development];
  });
  const notes = [
    ['p', item.concept],
    ['p', item.opening + ' ' + item.development],
    ['p', item.explanation]
  ];
  return {
    notes,
    id: 'l' + (index + 1),
    lv: Math.floor(index / 2) + 1,
    title: item.title,
    pages: item.pages,
    goal: 'Leadership on the Line · PDF ' + item.pages,
    prompt: item.prompt,
    b: [
      ...notes,
      ['h', 'Practice'],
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
  num: "00",
  title: META.title,
  blurb: META.lead,
  lessons,
  practice: [
    [
      1,
      "How does the banker put herself at risk without taking over the acquisition?",
      "Revisit “Everyday leadership” (PDF pp. 30–31).",
      "She questions whether the two cultures and talent pools can deliver the expected benefits in time. That introduces uncertainty when everyone expects closure."
    ],
    [
      2,
      "Contrast the father’s action with the neighbor’s.",
      "Revisit “A pattern close to home” (PDF pp. 30–32).",
      "The father seeks help to change a pattern he participates in. The neighbor mobilizes other parents so a grieving family has support."
    ],
    [
      2,
      "Explain the loop between the public and politicians. Where could either side interrupt it?",
      "Revisit “What people ask of authority” (PDF pp. 11–13, 31).",
      "People can demand easy promises and politicians can gain support by making them. Citizens can examine consequences. Politicians can enlist the public in confronting competing demands."
    ],
    [
      3,
      "What question about an inherited practice should precede a decision to replace it?",
      "Revisit “What survives a transformation” (PDF pp. 13–15).",
      "Identify which capacities and values the practice carries. Then ask which elements can be relinquished and which must be conserved for the new approach to take root."
    ],
    [
      3,
      "Explain how the Colombian talks could succeed at one level and struggle at another.",
      "Revisit “Build the conditions for negotiation” (PDF pp. 16–17) and “Who has done the learning?” (PDF pp. 16–17).",
      "International relationships helped sustain negotiations between adversaries. Communities outside the negotiating process did not share the same years of learning. They faced their own losses and decisions when asked to accept the agreement."
    ],
    [
      4,
      "Connect Linsky’s personal choices to the authors’ revised advice about leading others.",
      "Revisit “Adaptation in your own life” (PDF pp. 18–19) and “How the authors revised their advice” (PDF pp. 19–21).",
      "His choices depend on distinguishing essential commitments from familiar ways of living. With others, the same work belongs to people with particular loyalties and capacities. It takes a sequence of engagements for them to make those choices themselves."
    ]
  ]
});
}
