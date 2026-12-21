{
const cases = [
  {
    "title": "The dance floor and the balcony",
    "pages": "pp. 80–83",
    "opening": "On a crowded dance floor you feel your partner’s movements and see the people close by. From above, a larger pattern becomes visible.",
    "development": "The authors ask you to move repeatedly between the two views while the dance continues, including yourself in the scene you observe.",
    "reading": "Getting on the balcony means gaining perspective while participating. Staying above the action leaves you unable to intervene. Staying immersed makes patterns easy to miss.",
    "question": "What must the observer include in the wider picture?",
    "answers": [
      "Their own behavior and its effects on the group.",
      "Only the actions of the most senior participants."
    ],
    "correct": 0,
    "prompt": "Pause during a meeting. What pattern becomes visible when you include your own part in it?",
    "concept": "Participation gives you information an observer cannot get. It also narrows your field of vision.",
    "explanation": "From the floor, a collision may look like one dancer’s carelessness. A wider view may show how everyone is moving and where the floor is crowded. The discipline is to form a provisional explanation, return to the action and watch what happens. An unexpected response supplies evidence that the first interpretation needs revising."
  },
  {
    "title": "Amanda and Brian",
    "pages": "pp. 81–86",
    "opening": "Amanda questioned whether everyone was contributing during a restructuring. Her comment drew little response. Brian, slightly more senior, later raised much the same idea.",
    "development": "The group engaged with Brian. He felt influential while Amanda felt invisible. Few participants appeared to notice the contrast.",
    "reading": "The contrast is evidence to interpret. The chapter considers personal delivery as well as group dynamics, including status and gender. One incident does not settle which interpretation fits.",
    "question": "What did participants have direct evidence of?",
    "answers": [
      "The group had deliberately agreed to ignore Amanda.",
      "Similar contributions drew different responses."
    ],
    "correct": 1,
    "prompt": "Whose point drew a response only after someone else repeated it? What explanations remain possible?",
    "concept": "Two people can participate in the same exchange and come away with quite different explanations of it.",
    "explanation": "Amanda might attend to gender or rank. Brian might credit the force of his argument. Another observer might hear a difference in delivery or notice that the group needed to hear the point twice. The authors also look at the group’s reluctance to discuss unequal contributions. Settling too quickly on a personal explanation would leave that shared reluctance unexplored."
  },
  {
    "title": "Ken’s fifteen minutes",
    "pages": "pp. 86–88",
    "opening": "Ken saw a technical issue and a more disturbing organizational one. He had fifteen minutes with a vice president and worried about the reaction to the larger issue.",
    "development": "He began with the technical material. The meeting ended before he raised the concern the vice president was better placed to consider.",
    "reading": "The speaker’s hesitation can itself be information. Ken’s safer opening reflected pressure to leave a systemic concern untouched. The authors suggest he could have prepared support for raising it.",
    "question": "What did Ken’s uneasiness offer him before the meeting?",
    "answers": [
      "A clue about the challenge he felt pressure to avoid.",
      "Proof that the vice president had already rejected the larger issue."
    ],
    "correct": 0,
    "prompt": "Which point are you saving until last? What makes you reluctant to lead with it?",
    "concept": "Observing yourself can reveal how a group manages to avoid a subject without anyone explicitly forbidding it.",
    "explanation": "Ken controlled how to use his opening minutes. Starting with a matter he could explain confidently reduced his anxiety and invited the vice president into a comfortable discussion. As the clock ran down, the lack of time supplied an innocent explanation for his silence. From the balcony he could see his own choices helping produce the outcome he feared."
  },
  {
    "title": "When expertise falls short",
    "pages": "pp. 89–91",
    "opening": "South African professors faced classrooms with much more varied backgrounds, perspectives and career possibilities during the transition to democracy.",
    "development": "Teaching methods developed for a relatively homogeneous group no longer sufficed. Professors had to reconsider beliefs about students and teaching.",
    "reading": "A need to rethink values is a clue to adaptive work. So is a problem that persists after available technical remedies have been tried. These clues support inquiry rather than certainty.",
    "question": "What made this teaching challenge adaptive?",
    "answers": [
      "The professors’ own beliefs about teaching needed examination.",
      "The entire problem could be settled by producing new course documents."
    ],
    "correct": 0,
    "prompt": "Which remedy have you already tried? Which belief has it left untouched?",
    "concept": "Repeated failure of competent technical efforts is evidence that the definition of the problem may be incomplete.",
    "explanation": "The transition changed what students brought to class and what an education could mean for their futures. Faculty had to examine assumptions embedded in established teaching practices. The authors identify other clues to adaptive work, including persistent conflict over losses and crises that expose difficulties people have been able to defer."
  },
  {
    "title": "Where the audience starts",
    "pages": "pp. 91–93",
    "opening": "A Jesuit prepared discussions with public officials about spirituality at work. Participants had difficult personal and professional questions.",
    "development": "With a second group he set aside his prepared presentation and asked what they wanted to discuss. Their concerns sustained hours of conversation.",
    "reading": "Understanding the starting point of each group gives you a way into the work. Preparing an excellent answer can still miss the question people are living with.",
    "question": "What changed the second conversation?",
    "answers": [
      "Participants helped define the questions under discussion.",
      "The speaker offered more detailed answers before hearing their concerns."
    ],
    "correct": 0,
    "prompt": "Ask what people most want to discuss, then listen for how their agenda differs from yours.",
    "concept": "A group’s readiness begins with the questions its members already feel, even when those questions differ from the speaker’s agenda.",
    "explanation": "In the second discussion, the officials’ accounts supplied the material through which the subject could be explored. The Jesuit could hear what was at stake for particular people before deciding how to contribute. This shift also changed the participants’ role. They were now responsible for defining the concerns on which they wanted help."
  },
  {
    "title": "The condition inside the answer",
    "pages": "pp. 93–96",
    "opening": "Miles Mahoney sought support from the governor’s advisers for rejecting a major Boston development. He heard their permission to turn it down.",
    "development": "The advisers also emphasized speed and directed the warning at him. The governor’s wider agenda could be damaged by a prolonged fight.",
    "reading": "Listening beneath the words means attending to the interests and conditions behind an explicit message. The authors advise testing a sensitive interpretation before speaking it aloud.",
    "question": "What did Mahoney risk overlooking?",
    "answers": [
      "The advisers had made an unconditional promise to carry the fight themselves.",
      "Support was conditional on containing the political cost quickly."
    ],
    "correct": 1,
    "prompt": "Recall an apparent yes. Which qualification or shift in emphasis deserves a second hearing?",
    "concept": "The authors describe listening for a second message carried by emphasis, qualification and the distribution of responsibility.",
    "explanation": "Mahoney wanted authorization. That desire made the favorable part of the answer easy to retain. The emphasis on acting quickly suggested a narrow window of support. The emphasis on who would do it suggested who might be left carrying the consequences. Either clue could have led him to check the extent of his protection before acting."
  },
  {
    "title": "What the governor’s distance signaled",
    "pages": "pp. 97–99",
    "opening": "Paula was appointed to reform an agency. She pushed hard and encountered resistance above and below her.",
    "development": "Support from the governor weakened as the disturbance spread. Eventually his office encouraged her to consider other positions.",
    "reading": "An authority responds to pressures from multiple constituencies. The governor’s distance could have told Paula how much strain the organization was experiencing and prompted her to reconsider pace.",
    "question": "What extra information could Paula draw from the governor’s behavior?",
    "answers": [
      "Resistance elsewhere was affecting what he could sustain.",
      "His initial endorsement guaranteed the same backing throughout."
    ],
    "correct": 0,
    "prompt": "Whose behavior reflects pressure from several groups? What change have you noticed?",
    "concept": "People in senior positions often register pressure coming from several parts of an organization before anyone else can see the whole pattern.",
    "explanation": "A reformer might interpret a sponsor’s withdrawal as a personal betrayal. The authors also treat it as information about how much disruption is reaching the sponsor and how costly continued support has become. In Paula’s case the later press story made her exposure unmistakable. The changing relationship had offered an earlier warning."
  },
  {
    "title": "A budget that hid a choice",
    "pages": "pp. 100–102",
    "opening": "One faction wanted to build on the business behind the company’s initial success. Another wanted to offer new products to established customers.",
    "development": "The company attempted to accommodate both directions. A focus on cost containment left senior managers free to avoid choosing a strategy.",
    "reading": "A budget can express an unresolved conflict over purpose. The balcony view combines the positions of the factions, the authority’s response and the choice concealed by the proposed technical fix.",
    "question": "Which question would bring the larger conflict into view?",
    "answers": [
      "How can the budget be reduced without revisiting strategic choices?",
      "What competing directions is management trying to pursue simultaneously?"
    ],
    "correct": 1,
    "prompt": "What important choice would still be unresolved if the proposed fix succeeded tomorrow?",
    "concept": "Agreement on a procedure can conceal disagreement about the purpose it is meant to serve.",
    "explanation": "Petrey could ask each group to contain costs and receive technically sound proposals. Those proposals could still pull the company in incompatible directions. Protecting the original business and investing in new products each had committed supporters. Until the assumptions behind those commitments were discussed, budget arithmetic would keep reproducing a strategic compromise nobody found compelling."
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
  num: "03",
  title: META.title,
  blurb: META.lead,
  lessons,
  practice: [
    [
      1,
      "Explain why remaining on the balcony indefinitely defeats its purpose.",
      "Revisit “The dance floor and the balcony” (PDF pp. 80–83).",
      "The view gives perspective on the group and your participation. You must return to action to influence the pattern and then observe what your intervention does."
    ],
    [
      2,
      "Retell the Amanda incident without claiming to know anyone’s motive.",
      "Revisit “Amanda and Brian” (PDF pp. 81–86).",
      "Amanda raised the contribution issue with little response. Brian later raised a similar point and the group engaged. Rank, delivery and group biases remain interpretations to investigate."
    ],
    [
      2,
      "What clue did Ken have before the meeting that a technical presentation might be inadequate?",
      "Revisit “Ken’s fifteen minutes” (PDF pp. 86–88) and “When expertise falls short” (PDF pp. 89–91).",
      "He was anxious about presenting the broader diagnosis. The anxiety made it worth examining what the organization preferred to leave alone and preparing to raise that issue."
    ],
    [
      3,
      "Contrast what the Jesuit learned to hear with what Mahoney missed.",
      "Revisit “Where the audience starts” (PDF pp. 91–93) and “The condition inside the answer” (PDF pp. 93–96).",
      "The Jesuit let the audience describe its agenda. Mahoney heard the permission he hoped for and missed the political conditions carried by the advisers’ warning."
    ],
    [
      3,
      "Give two readings of the governor’s retreat and explain why the broader one matters.",
      "Revisit “What the governor’s distance signaled” (PDF pp. 97–99).",
      "Paula could experience it as withdrawal of personal backing. It could also indicate the pressure created among the governor’s constituencies, a clue about pace and support."
    ],
    [
      4,
      "Connect the budget dispute with Ken’s choice of opening. What does technical framing protect in each?",
      "Revisit “A budget that hid a choice” (PDF pp. 100–102) and “Ken’s fifteen minutes” (PDF pp. 86–88).",
      "Cost containment lets senior managers avoid a strategic conflict. Ken’s technical account protects him from the immediate risk of raising the organizational issue. Both leave a consequential choice untouched."
    ]
  ]
});
}
