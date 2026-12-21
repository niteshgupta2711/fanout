{
const cases = [
  {
    "title": "An empty circle of chairs",
    "pages": "pp. 38–40",
    "opening": "Maggie Brooke remembers discovering Lois sitting alone in a circle of chairs at a weekly Alcoholics Anonymous meeting.",
    "development": "Lois kept returning. After three years only a few people attended. Ten years later the room was full. Her persistence helped inspire Maggie’s own work.",
    "reading": "The women first changed their own lives and then asked people close to them to change. Their relationships and standing in the community were at stake long before there was visible evidence of progress.",
    "question": "What came before the community’s wider participation?",
    "answers": [
      "Lois sustained a place for people to come even when attendance was sparse.",
      "The community filled the room before Lois committed to weekly meetings."
    ],
    "correct": 0,
    "prompt": "What might early attendance or silence conceal about the difficulty of the work?",
    "concept": "Lois makes a meeting possible long before anyone is willing to be seen attending it.",
    "explanation": "Each week Lois arranged the chairs and stayed for two hours. When Maggie described her as alone, Lois understood the circle differently. Her ancestors were present to her. This connection to the community’s past helped sustain a change that some of its living members found threatening. The story already contains a central tension of the chapter, between belonging to a group and challenging its ways."
  },
  {
    "title": "Technical work",
    "pages": "pp. 41–43, 50–51",
    "opening": "During the Winter Olympics, Sun Microsystems displayed results that IBM had gathered. IBM already had people able to address that particular problem.",
    "development": "IBM’s lawyers sent a demand that Sun stop using the data. The immediate dispute could be handled through expertise already available.",
    "reading": "A technical challenge calls for existing knowledge, procedures or skill. Even a complicated problem can be technical if people already know how to resolve it.",
    "question": "Which part of IBM’s problem could existing expertise resolve?",
    "answers": [
      "Protecting its results from unauthorized use.",
      "Revising deeply held beliefs about how fast to enter a market."
    ],
    "correct": 0,
    "prompt": "Which part of your problem can someone already solve with existing expertise?",
    "concept": "The test for technical work is whether someone already has the know-how and authority to carry it out. Difficulty, expense and urgency tell us little about that distinction.",
    "explanation": "The legal remedy solved a genuine problem for IBM. It also offered a tempting stopping point. Once the unauthorized display disappeared, the evidence that a competitor understood a new means of reaching customers could disappear from management’s attention with it. A successful technical response can make the need for further work harder to see."
  },
  {
    "title": "Adaptive work",
    "pages": "pp. 41–43, 50–52",
    "opening": "The same incident showed David Grossman how much business could move to the internet. IBM had been successful selling established products through familiar channels.",
    "development": "The company’s assumptions about markets, speed and the risks of moving early now worked against it.",
    "reading": "An adaptive challenge requires people themselves to learn and change deeply held habits, priorities or beliefs. An expert can understand the technology while the organization remains attached to an old way of doing business.",
    "question": "What change required learning across IBM?",
    "answers": [
      "Reconsidering which markets to enter and how quickly to move.",
      "Sending a formal demand about the Olympic results."
    ],
    "correct": 0,
    "prompt": "Whose habits or beliefs would have to change even after the immediate fix?",
    "concept": "An adaptive challenge changes who has to do the work. Specialists may identify a threat years before the people whose decisions sustain the old pattern are ready to act.",
    "explanation": "An engineer could demonstrate an internet service. Business units still had to decide whether to risk existing sources of revenue, move at a different speed and collaborate across familiar boundaries. IBM’s previous success gave people good reasons to trust the old routines. Their very competence made the new lesson harder to learn."
  },
  {
    "title": "Why authority gets trapped",
    "pages": "pp. 43–47",
    "opening": "In Ecuador, Jamil Mahuad faced an economic emergency. He hoped to gain time through immediate remedies.",
    "development": "Economic measures could occupy the president while the conflict and inequities underlying the crisis went insufficiently addressed.",
    "reading": "People in distress understandably want protection. An authority who tries to meet that expectation through technical answers alone risks carrying responsibility for changes the public must confront too.",
    "question": "Why did attention to an immediate remedy carry political risk?",
    "answers": [
      "An economic emergency eliminates the need for technical expertise.",
      "It could delay engagement with the deeper public conflict."
    ],
    "correct": 1,
    "prompt": "Where are you expected to offer relief? Which difficult question might that relief postpone?",
    "concept": "A person in authority earns trust by bringing order to a crisis. That success can deepen the expectation that the same person will absorb every future difficulty.",
    "explanation": "Mahuad’s government faced immediate decisions about banks, currency and public spending. Even an excellent program would take time and impose unequal costs. People would still have to confront who would bear those costs and how opportunity was distributed. Every hour devoted to an emergency measure was an hour the president could scarcely spend engaging competing groups in those choices."
  },
  {
    "title": "Leading beyond a job description",
    "pages": "pp. 49–53",
    "opening": "Grossman was an engineer. John Patrick was a manager who saw the wider significance of the internet. Neither had a mandate to transform all of IBM.",
    "development": "They drew in volunteers and made the implications visible across organizational boundaries. The book describes Patrick committing IBM to display space before the opportunity closed.",
    "reading": "Exercising leadership can mean exceeding people’s expectations of a role. This exposes the person taking initiative to criticism and makes support across boundaries important.",
    "question": "Why did the IBM story go beyond technical ingenuity?",
    "answers": [
      "The engineer had sole formal responsibility for company strategy.",
      "People outside the top office mobilized others around a change in business assumptions."
    ],
    "correct": 1,
    "prompt": "What question in your area reaches beyond the way people usually define your role?",
    "concept": "Formal authority defines a set of permissions. Leadership can begin when someone notices an important problem outside those permissions and finds a way for others to see it.",
    "explanation": "Grossman brought a computer into an executive setting so people could see the internet in operation. Patrick’s decision about exhibition space created a deadline and a place where scattered efforts could come together. Together they turned private conviction into something colleagues could inspect, join and eventually carry into their own parts of IBM."
  },
  {
    "title": "When crossing a boundary counts",
    "pages": "pp. 53–55",
    "opening": "The authors compare Oliver North’s actions and Rosa Parks’s refusal to surrender her bus seat. Both went beyond what authorities expected of them.",
    "development": "Their comparison turns on what happened to public attention and responsibility. The civil rights movement used the incident to confront the country with choices about segregation.",
    "reading": "Going outside expectations is insufficient evidence of leadership. The authors ask whether the action recruits people into facing a difficult choice or helps them evade it.",
    "question": "Which test do the authors apply to exceeding authority?",
    "answers": [
      "Whether the action brings public responsibility for the hard issue into view.",
      "Whether the action violated an expectation, regardless of its effect."
    ],
    "correct": 0,
    "prompt": "Would your intended move put the hard choice before those responsible for it?",
    "concept": "The chapter judges an act of defiance by what it enables other people to confront.",
    "explanation": "North’s covert activity let a contested policy proceed outside the public process for resolving it. Parks’s act and the organizing around it brought an established practice into public dispute. In both instances someone broke with expectations. In one, the broader community could remain outside a consequential decision. In the other, more people had to decide what they would tolerate and what they would change."
  },
  {
    "title": "Resistance and loss",
    "pages": "pp. 55–57",
    "opening": "The chapter returns to why people hesitate even when a proposed change promises real improvement. A familiar pattern may supply comfort, belonging or a way to make sense of the world.",
    "development": "Giving it up can mean losing something recognizable before a new benefit is secure. People advocating change can overlook what others have to surrender.",
    "reading": "Resistance can be a response to a specific loss. Understanding that loss helps explain why information about benefits alone can have little effect.",
    "question": "What can a list of future gains leave out?",
    "answers": [
      "The present value of what people are being asked to surrender.",
      "The certainty that everyone values the gain equally."
    ],
    "correct": 0,
    "prompt": "Listen for one thing a person would lose if the change you favor succeeded.",
    "concept": "A proposed improvement has two different time horizons. The loss can be immediate and certain while the benefit lies in an uncertain future.",
    "explanation": "Return to the opening account of alcoholism. Giving up drinking could also mean giving up a source of consolation and changing friendships organized around it. The community had already experienced changes imposed from outside. The authors use that history to explain why even a promise of better health could awaken fears of yet another loss."
  },
  {
    "title": "Loyalty to the source",
    "pages": "pp. 56–59",
    "opening": "The authors ask what it can mean to discard advice inherited from a parent, teacher or mentor.",
    "development": "A way of working may cease to serve its purpose while the relationship attached to it remains precious. Giving up the practice can feel like disloyalty to the person.",
    "reading": "The adaptive choice involves sorting an inheritance. A person can keep faith with a source of meaning while revising how that inheritance is expressed.",
    "question": "Why can a technically obsolete practice still command loyalty?",
    "answers": [
      "Its persistence proves it still solves the technical problem.",
      "It may stand for a valued relationship or identity."
    ],
    "correct": 1,
    "prompt": "Whose teaching is tied to a practice you are reconsidering? What would you want to carry forward?",
    "concept": "A habit can carry a relationship inside it. Reconsidering the habit then feels like passing judgment on the person who taught it.",
    "explanation": "One woman had learned from her father to associate working under another person with surrendering her dignity. That inheritance seemed to leave her a choice between independence and humiliation. Once she could distinguish his concern for her self-respect from his prescription for protecting it, another possibility appeared. She could accept supervision while retaining her own judgment and pride."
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
  num: "01",
  title: META.title,
  blurb: META.lead,
  lessons,
  practice: [
    [
      1,
      "Why does the account of Lois include both the empty room and the later full one?",
      "Revisit “An empty circle of chairs” (PDF pp. 38–40).",
      "It shows how long she carried risk without assurance that others would join. Her own commitment preceded broader learning and influenced Maggie."
    ],
    [
      2,
      "Identify the technical response to the Olympic incident and the people equipped to provide it.",
      "Revisit “Technical work” (PDF pp. 41–43, 50–51).",
      "IBM could protect its data through its existing legal and technical expertise. Its lawyers demanded that Sun stop using the results."
    ],
    [
      2,
      "Explain how IBM could resolve the immediate incident and remain vulnerable.",
      "Revisit “Technical work” (PDF pp. 41–43, 50–51) and “Adaptive work” (PDF pp. 41–43, 50–52).",
      "Protecting the data left its market assumptions intact. The internet required managers to rethink speed, business opportunities and habits formed in earlier markets."
    ],
    [
      3,
      "Why might a leader and the people looking to that leader both prefer a technical diagnosis?",
      "Revisit “Why authority gets trapped” (PDF pp. 43–47).",
      "The public wants relief from loss and an authority wants to meet that expectation. Both can avoid confronting changes that require widespread learning."
    ],
    [
      3,
      "Compare the standard the authors use for judging an initiative at IBM and a public act like Parks’s.",
      "Revisit “Leading beyond a job description” (PDF pp. 49–53) and “When crossing a boundary counts” (PDF pp. 53–55).",
      "Titles and departures from expectation alone tell little. Look for whether others become engaged in confronting the challenge. IBM employees had to reconsider their business and citizens had to face segregation."
    ],
    [
      4,
      "Explain why a proposal with clear advantages can be experienced as a betrayal.",
      "Revisit “Resistance and loss” (PDF pp. 55–57) and “Loyalty to the source” (PDF pp. 56–59).",
      "The proposed loss may include allegiance to a person or community that taught the old practice. Ask what that relationship means and which part of the inheritance still deserves protection."
    ]
  ]
});
}
