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
    "prompt": "What choice between priorities might be hiding inside a complaint about personality?"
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
    "prompt": "After an immediate success, what tension between people remains unresolved?"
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
    "prompt": "Who needs to speak directly to whom for a conflict to be worked through?"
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
    "prompt": "What help could you offer while leaving the central choice with the people affected?"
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
    "prompt": "Describe a change in a conversation using only what participants could have seen or heard."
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
    "prompt": "Which of your questions contains a conclusion you have yet to state openly?"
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
    "prompt": "What meaning are you adding to the sequence you observed? What response would make you reconsider?"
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
    "prompt": "What did you mean your last intervention to convey? What did other people appear to hear?"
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
