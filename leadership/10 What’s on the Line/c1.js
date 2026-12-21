{
const cases = [
  {
    "title": "Why lead at all?",
    "pages": "pp. 236–237",
    "opening": "After nine chapters about surviving difficult work, the authors return to a prior question. Why undertake something that could cost so much?",
    "development": "The limits of a lifetime sharpen that question. Survival alone cannot supply a reason to take on a difficult change.",
    "reading": "The authors locate meaning in what people can contribute while they have the opportunity. Protecting yourself matters partly because it keeps you available for that contribution.",
    "question": "What question remains after learning how to survive the work?",
    "answers": [
      "What contribution makes the risk worth taking?",
      "How can survival become the sole purpose of leading?"
    ],
    "correct": 0,
    "prompt": "What difference would make a particular risk worthwhile to you?",
    "concept": "Surviving a difficult undertaking matters partly because it keeps open the possibility of serving a purpose.",
    "explanation": "The strategies in earlier chapters can help a person remain influential. They cannot decide what that influence is for. Awareness that time is limited changes the measure of a successful career. Preserving a position at every cost could consume the years in which holding it might have made a difference to someone else."
  },
  {
    "title": "Who matters in the moment?",
    "pages": "pp. 237–239",
    "opening": "The chapter turns to people in danger and to the attachments that can move someone to act for others.",
    "development": "It then revisits Maggie Brooke’s community and the people at IBM trying to help a company they cared about recover its future.",
    "reading": "The authors see a connection between taking risks and caring about particular people and communities. An abstract commitment acquires force through those relationships.",
    "question": "What connects the community and company examples in this chapter?",
    "answers": [
      "People cared about the future of a community they belonged to.",
      "They had the same formal mandate and the same kind of technical problem."
    ],
    "correct": 0,
    "prompt": "Whose future are you concerned about when you speak up?",
    "concept": "Attachment helps explain why people take risks that look unreasonable when evaluated solely in terms of their own safety or advancement.",
    "explanation": "Maggie’s neighbors were also people with whom she shared a history. IBM’s internal critics cared about the future of an institution whose habits they were challenging. In both accounts, concern about what might happen to others supplied a reason to risk disapproval from those very people. Opposition and attachment could coexist."
  },
  {
    "title": "Love in organizational life",
    "pages": "pp. 239–241",
    "opening": "Heifetz and Linsky use the language of love in a discussion of work, including business. They consider Bill George’s account of Medtronic’s purpose.",
    "development": "He puts the people served by the company’s devices at the center of its business. The authors set that account beside the company’s financial performance.",
    "reading": "A business can matter to those involved for the difference it makes to other people. The chapter asks what gives its achievements meaning to the people doing the work.",
    "question": "Why include Medtronic in a discussion of love?",
    "answers": [
      "It connects business activity to a human contribution.",
      "It shows that financial results can fully measure personal meaning."
    ],
    "correct": 0,
    "prompt": "Who benefits from the work behind a result you are proud of?",
    "concept": "The authors use love to describe the satisfaction of contributing to lives beyond one’s own, including lives encountered indirectly through work.",
    "explanation": "A device maker can describe its work through sales, efficiency and returns to investors. It can also trace a device to someone able to live differently because of it. Bill George keeps that person in view. This account of purpose gives engineers, managers and others a way to understand what their separate tasks contribute to together."
  },
  {
    "title": "The myth of measurement",
    "pages": "pp. 241–243",
    "opening": "The authors point to measurement in medicine, public policy and household decisions. Numbers help people decide how to use scarce resources.",
    "development": "They then ask what happens when the same habit is used to compare the worth of entire lives by counting beneficiaries.",
    "reading": "Measurement serves particular decisions. The error is assuming that a larger count establishes a more meaningful contribution or that the essential good can be fully counted.",
    "question": "What part of measurement do the authors challenge?",
    "answers": [
      "Using a count to settle the meaning of a contribution.",
      "Using relevant measurements to inform practical decisions."
    ],
    "correct": 0,
    "prompt": "Choose a number you rely on. What decision can it inform, and what human significance lies beyond it?",
    "concept": "Measurement helps allocate scarce resources. The difficulty begins when the same measures are used to decide how much a life or contribution means.",
    "explanation": "Comparing the reach or cost of two programs can guide a funding decision. It cannot establish the full significance of an encounter to the people who took part. The authors trace a consequence for people leaving prominent roles. If only comparable scale will count, many available ways to serve can become invisible."
  },
  {
    "title": "A gesture at first base",
    "pages": "pp. 243–245",
    "opening": "Hank Greenberg ended his baseball career in Pittsburgh. In 1947 Jackie Robinson faced racist abuse, including from opposing players and fans.",
    "development": "Greenberg helped Robinson up after a collision, later checked on him and offered encouragement. Both benches and spectators could see his gesture.",
    "reading": "Greenberg’s achievements gave the gesture public weight. The statistics that established his standing cannot capture what the gesture meant to Robinson or signaled to others.",
    "question": "What role did Greenberg’s record play?",
    "answers": [
      "It furnished a complete measure of the gesture’s effect.",
      "It gave his public gesture credibility among players and fans."
    ],
    "correct": 1,
    "prompt": "What small action would carry extra meaning because of the place you occupy in a group?",
    "concept": "A moment that barely registers in the record of a career can matter profoundly because of who witnessed it and when it happened.",
    "explanation": "Greenberg’s move from Detroit to a struggling Pittsburgh team looked like a disappointing end to a distinguished career. It also put him at first base opposite Robinson in the year baseball’s color barrier was broken. Public concern from a respected opposing player carried a message that a private expression of goodwill could not have conveyed in the same way."
  },
  {
    "title": "The grandchildren’s signatures",
    "pages": "pp. 245–247",
    "opening": "After a career in neurosurgery, Milton Heifetz returned to stargazing and wrote a book dedicated to his grandchildren.",
    "development": "When a visitor asked for a pen, Milton expected to sign the book. Instead the visitor invited two grandchildren to sign their names on the dedication page. Milton was deeply moved.",
    "reading": "A person can find profound significance in a form of giving very different in scale from a former profession. Earlier measures of success can keep other possibilities out of view.",
    "question": "Why place this story after the discussion of measurement?",
    "answers": [
      "It establishes a new ranking of occupations by the number of people reached.",
      "It questions whether the scale of an earlier career sets the standard for future meaning."
    ],
    "correct": 1,
    "prompt": "Which contribution would you value even if it looked small beside your previous achievements?",
    "concept": "An accomplishment can mean something different to the people it connects than it means to a professional audience.",
    "explanation": "The visitor wanted the grandchildren’s signatures in the book dedicated to them. The request changed who occupied the center of the occasion. A published work that might have been another credential became a record of a relationship across generations. The value of sharing a fascination with the stars required no comparison with a surgeon’s earlier work."
  },
  {
    "title": "Form and substance",
    "pages": "pp. 247–250",
    "opening": "The authors use King Lear’s response to his daughters to illustrate how a grand display can obscure the substance of love.",
    "development": "They also describe senior executives who achieved the goals that guided their careers and then questioned what they had sacrificed along the way.",
    "reading": "A title, familiar profession or public expression can become confused with the purpose it once served. The distinction becomes painful when the form succeeds and the underlying aspiration suffers.",
    "question": "What did the executives’ disappointment reveal?",
    "answers": [
      "An achievement can diverge from the aspiration that gave it meaning.",
      "Securing a desired title settles what makes a life worthwhile."
    ],
    "correct": 0,
    "prompt": "Which role has become part of your identity? What purpose does it let you serve?",
    "concept": "The form of a contribution is the particular office, activity or gesture through which it is expressed. Its meaning can survive the loss of that form.",
    "explanation": "Lear wanted love expressed in a form he could recognize and compare. The display he demanded interfered with his ability to recognize affection. Something similar happens when a person comes to identify usefulness with holding a particular office. Losing the office can then feel like losing the capacity to matter to others."
  },
  {
    "title": "Another form of contribution",
    "pages": "pp. 249–252",
    "opening": "After leaving the presidency, Jimmy Carter worked on housing and pursued efforts to help communities and countries resolve conflict.",
    "development": "The authors resist ranking those contributions against the record of his presidency. They ask how people can recover their ability to imagine multiple forms of service.",
    "reading": "Having a purpose is different from needing one particular role forever. A setback or compromise may call for another expression of the underlying commitment.",
    "question": "What does the Carter example invite a person leaving a role to consider?",
    "answers": [
      "Whether the next title can match the prestige of the previous one.",
      "How the commitment might find another form."
    ],
    "correct": 1,
    "prompt": "If your current position ended, what other form could your contribution take?",
    "concept": "A change of role can make some kinds of service impossible while opening others that would have been difficult within the old position.",
    "explanation": "A former president can work alongside volunteers on a house or enter a dispute in a different capacity from a sitting head of state. Carter’s example returns the chapter to its opening problem. A person can care intensely about a particular role and still locate the purpose worth protecting in the people the work reaches."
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
  num: "10",
  title: META.title,
  blurb: META.lead,
  lessons,
  practice: [
    [
      1,
      "Why is staying alive an incomplete answer to the question of leadership?",
      "Revisit “Why lead at all?” (PDF pp. 236–237).",
      "It keeps someone able to participate. The reason to take a risk comes from the meaningful contribution they hope to make while they can."
    ],
    [
      2,
      "Why do the authors bring love into a discussion of organizations?",
      "Revisit “Who matters in the moment?” (PDF pp. 237–239) and “Love in organizational life” (PDF pp. 239–241).",
      "They connect meaning to care for people who are affected by the work. The examples include concern for a community, a company and the people served by its products."
    ],
    [
      2,
      "Give the two uses of numbers that the chapter distinguishes.",
      "Revisit “The myth of measurement” (PDF pp. 241–243).",
      "Measures can guide decisions about resources and outcomes. Using measures to equate the size of a result with the worth of a person’s contribution stretches them beyond that purpose."
    ],
    [
      3,
      "Explain how baseball statistics both matter and fail to capture what mattered in the Greenberg account.",
      "Revisit “A gesture at first base” (PDF pp. 243–245).",
      "His record helped establish standing that made his public support consequential. Counts of sporting achievement cannot measure its meaning to Robinson or those watching."
    ],
    [
      3,
      "Why can a distinguished career narrow a person’s imagination after retirement?",
      "Revisit “The grandchildren’s signatures” (PDF pp. 245–247) and “Form and substance” (PDF pp. 247–250).",
      "The old role and its scale can become the only recognizable form of significance. Milton’s experience with his grandchildren illustrates how that assumption can obscure another kind of contribution."
    ],
    [
      4,
      "Compare how Greenberg and Carter used the standing they had accumulated.",
      "Revisit “A gesture at first base” (PDF pp. 243–245) and “Another form of contribution” (PDF pp. 249–252).",
      "Greenberg’s standing amplified a small visible act. Carter found new forms of service after an exceptionally visible office. Both accounts separate the human contribution from the conventional measure of the role."
    ]
  ]
});
}
