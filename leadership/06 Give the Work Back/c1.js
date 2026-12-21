{
const cases = [
  {
    "title": "Why people bring you their work",
    "pages": "pp. 152–154",
    "opening": "People often earn authority by solving problems for others. Linsky recalls being asked to resolve conflicts between senior state employees before the disputes reached the press.",
    "development": "The parties described personality clashes. Listening to each separately often exposed different organizational commitments and value choices.",
    "reading": "A habit that earns trust in technical situations can become a trap when people need to work through competing priorities themselves. The person who settles it for them also takes on the risk.",
    "question": "What was easy to miss in the employees’ accounts?",
    "answers": [
      "The employees’ willingness to describe personality differences.",
      "The values and factions represented by the individuals."
    ],
    "correct": 1,
    "prompt": "What choice between priorities might be hiding inside a complaint about personality?",
    "concept": "A dispute between two officials can represent a conflict between the purposes their offices serve.",
    "explanation": "A settlement that restores courtesy between the officials may satisfy a superior worried about bad publicity. Their departments still have to reconcile the competing values behind their positions. Treating the disagreement as a personality problem relieves everyone else of responsibility for deciding what should take priority when those values collide again."
  },
  {
    "title": "The last play",
    "pages": "pp. 154–156",
    "opening": "In a Chicago Bulls playoff game, Scottie Pippen refused to enter after Phil Jackson assigned the final shot to Toni Kukoc.",
    "development": "Jackson put Pete Myers into the game. The play worked and Kukoc scored. In the dressing room the team still faced the consequences of Pippen’s refusal.",
    "reading": "The coach could solve the immediate problem of fielding a team and completing the play. Winning did little to settle what had happened among the players.",
    "question": "Which issue remained after the successful shot?",
    "answers": [
      "The effect of the refusal on the team.",
      "Who would pass the ball for that play."
    ],
    "correct": 0,
    "prompt": "After an immediate success, what tension between people remains unresolved?",
    "concept": "The Bulls faced two problems on different clocks. Only one of them had to be solved in the remaining seconds of the game.",
    "explanation": "Jackson had the authority and tactical knowledge to substitute a player. Waiting for a team discussion would have wasted the chance to score. The successful shot then created an opportunity to overlook the injury to the team. Winning settled the result of the game while leaving the players’ ability to rely on one another in doubt."
  },
  {
    "title": "The dressing room",
    "pages": "pp. 155–157",
    "opening": "The players looked to Jackson after the game. He acknowledged the hurt and told the team it had to work through it.",
    "development": "After a silence, veteran Bill Cartwright spoke emotionally. Jackson had kept the difficult conversation within the team.",
    "reading": "Getting the burden off your own shoulders is only part of giving work back. The work must land where the relationships and choices actually reside.",
    "question": "Why was the location of the conversation important?",
    "answers": [
      "The players themselves had to address what the incident meant to them.",
      "An outside arbitrator was best placed to rebuild the players’ relationships for them."
    ],
    "correct": 0,
    "prompt": "Who needs to speak directly to whom for a conflict to be worked through?",
    "concept": "After the game the coach used his authority to locate the problem among the people whose relationship had been damaged.",
    "explanation": "A reprimand from Jackson could have turned the incident into a dispute between player and coach. The silence he allowed made room for Cartwright to describe what the refusal meant to a teammate. That testimony carried a kind of authority the coach could not supply. The players heard the cost of the decision from someone who shared it."
  },
  {
    "title": "Macael and the terms of help",
    "pages": "pp. 157–158",
    "opening": "Sanchez met employers and unions facing the decline of the marble industry. They wanted assistance while remaining attached to their independence.",
    "development": "His agency would coordinate and help mobilize resources. The local parties had to produce the plan themselves and agree unanimously, starting with the decision to proceed.",
    "reading": "The condition made cooperation part of the process from the first vote. The very act of accepting help required the people involved to begin the adaptive work.",
    "question": "Which feature forced the underlying choice into the open?",
    "answers": [
      "A complete plan prepared by the outside agency.",
      "Local authorship and agreement across the parties."
    ],
    "correct": 1,
    "prompt": "What help could you offer while leaving the central choice with the people affected?",
    "concept": "The terms on which help is offered can change what people have to learn in order to receive it.",
    "explanation": "Sanchez required unanimous agreement to begin and on each element of the plan. Employers and unions could no longer settle for winning the agency to their side. Each needed the others’ consent. His agency could provide coordination and access to resources while the community had to build its own capacity to reach agreements."
  },
  {
    "title": "Observation",
    "pages": "pp. 163–165",
    "opening": "In a meeting example, a heated argument follows a comment from Bob. A participant could pause the exchange and identify when the tension rose.",
    "development": "Simply reporting that sequence lets the group look at its own conduct. The speaker can then leave a silence for others to fill.",
    "reading": "An observation describes conditions or behavior. It can give people a brief balcony view without requiring them to accept your account of why something happened.",
    "question": "Which statement stays closest to an observation?",
    "answers": [
      "An old unresolved rivalry caused the argument.",
      "The tension rose after Bob spoke."
    ],
    "correct": 1,
    "prompt": "Describe a change in a conversation using only what participants could have seen or heard.",
    "concept": "An observation brings a piece of shared experience into view while leaving its explanation open.",
    "explanation": "Identifying the sequence gives participants something they can verify or correct. People may agree that the room grew tense after Bob spoke and still disagree about whether his words, his position or an older dispute mattered most. That separation gives the group a starting point for inquiry without requiring it to accept anyone’s theory."
  },
  {
    "title": "Question",
    "pages": "p. 165",
    "opening": "The chapter returns to Bob’s comment. The observer might ask what happened or what people found disturbing in his remarks.",
    "development": "A question can invite interpretation by the group. It can also conceal a conclusion the speaker has already reached.",
    "reading": "When you already have a strong reading of events, disguising it as a question may feel manipulative. Consider whether you are actually open to hearing a different answer.",
    "question": "What makes a question loaded in this passage?",
    "answers": [
      "It invites others to explain a change the speaker cannot yet understand.",
      "It asks others to begin by accepting the speaker’s hidden assumption."
    ],
    "correct": 1,
    "prompt": "Which of your questions contains a conclusion you have yet to state openly?",
    "concept": "A genuine question leaves the answer in doubt for the person asking it.",
    "explanation": "If the speaker has already decided that Bob was offensive, a question that assumes offense invites people to defend or condemn him. Asking what changed in the room leaves open the possibility that the speaker missed something. The group’s willingness to answer depends in part on whether its account could actually change the questioner’s mind."
  },
  {
    "title": "Interpretation",
    "pages": "pp. 165–166",
    "opening": "The authors offer a bolder alternative. A participant could suggest that an argument ostensibly about one issue actually reflects another that has been simmering for months.",
    "development": "This move exposes the speaker’s reading to challenge. The reaction gives clues about its accuracy and the group’s readiness to consider it.",
    "reading": "Interpretation adds meaning to observation and tends to raise heat. Its value depends partly on whether you can remain present and listen to what happens after you offer it.",
    "question": "What comes after proposing a tentative interpretation?",
    "answers": [
      "Attend to the group’s response and reassess your reading.",
      "Treat any strong reaction as confirmation that you were right."
    ],
    "correct": 0,
    "prompt": "What meaning are you adding to the sequence you observed? What response would make you reconsider?",
    "concept": "Offering an interpretation adds a proposed explanation to the evidence. It also increases the speaker’s exposure.",
    "explanation": "Naming a long-running dispute may help people connect episodes they have been treating as separate. It can also make them feel accused of concealing their motives. Presenting the connection as a possibility gives others room to refine it. Their response becomes another observation from which the speaker can reassess the situation."
  },
  {
    "title": "Action and unintended messages",
    "pages": "pp. 166–168",
    "opening": "The authors consider the 1968 protests in Chicago. The protesters wanted attention on opposition to the Vietnam War.",
    "development": "In the authors’ reading, the conflict around the convention also conveyed disorder. That message could work against the cause protesters intended to advance.",
    "reading": "An action has a direct effect and communicates something to different audiences. Listening over time helps you discover which messages landed and what correction is needed.",
    "question": "What makes acting a continuing process?",
    "answers": [
      "The meaning received by others can differ from the meaning intended.",
      "The intended message determines how every audience will respond."
    ],
    "correct": 0,
    "prompt": "What did you mean your last intervention to convey? What did other people appear to hear?",
    "concept": "An action communicates through what other people see and experience, including effects its author did not intend.",
    "explanation": "Different audiences could see opposition to the war, a threat to public order or both in the same events. The chapter ends by returning to the balcony. Once an intervention has been made, its author has to stop advocating long enough to see what people are actually responding to and where responsibility for the issue now rests."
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
  num: "06",
  title: META.title,
  blurb: META.lead,
  lessons,
  practice: [
    [
      1,
      "Why could a reputation for solving problems expose Linsky to more risk?",
      "Revisit “Why people bring you their work” (PDF pp. 152–154).",
      "It encouraged people to hand him their conflicts. When those conflicts represented competing values, he absorbed risk while the parties escaped the work."
    ],
    [
      2,
      "Identify the two very different things Jackson did in the game and afterward.",
      "Revisit “The last play” (PDF pp. 154–156) and “The dressing room” (PDF pp. 155–157).",
      "He chose a substitute so the team could complete the play. Later he named the hurt and returned the relationship problem to the players themselves."
    ],
    [
      2,
      "Why was the first vote in Macael already part of the change?",
      "Revisit “Macael and the terms of help” (PDF pp. 157–158).",
      "The parties had to act jointly to receive assistance. Unanimity exposed the tension between independence and collaboration before any plan was written."
    ],
    [
      3,
      "Use the Bob example to distinguish an observation from a question.",
      "Revisit “Observation” (PDF pp. 163–165) and “Question” (PDF p. 165).",
      "An observation identifies the rise in tension after Bob spoke. A question asks what people found disturbing and leaves room for the group’s interpretation."
    ],
    [
      3,
      "When might an explicit interpretation be more honest than a question?",
      "Revisit “Question” (PDF p. 165) and “Interpretation” (PDF pp. 165–166).",
      "When a question would quietly require others to accept your conclusion, state the suspected underlying conflict as your interpretation. Then leave room for correction."
    ],
    [
      4,
      "Compare the dressing room with Chicago. Why does an intervention’s audience matter?",
      "Revisit “Action and unintended messages” (PDF pp. 166–168) and “The dressing room” (PDF pp. 155–157).",
      "Jackson kept the work inside the group whose relationships were involved. A public protest had several audiences, some of whom saw disorder. Evaluate who receives the message and what work the response actually generates."
    ]
  ]
});
}
