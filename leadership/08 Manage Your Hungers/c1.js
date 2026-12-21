{
const cases = [
  {
    "title": "An exhaustion others saw first",
    "pages": "pp. 192–193",
    "opening": "A campaign worker kept pouring time into the job. The quality of his work suffered before he recognized his own exhaustion.",
    "development": "A key adviser intervened and insisted he take time away. The chapter also describes the attention problems colleagues noticed when Clinton entered office exhausted.",
    "reading": "People can contribute to their own loss of effectiveness. Commitment makes it particularly easy to justify the behavior that is wearing down judgment.",
    "question": "Who detected the decline first in the campaign example?",
    "answers": [
      "Someone watching the worker’s performance.",
      "The worker himself through counting his hours."
    ],
    "correct": 0,
    "prompt": "Who sees changes in your effectiveness before you do? What have they noticed lately?",
    "concept": "A person immersed in demanding work can lose the ability to judge the quality of their own contribution.",
    "explanation": "More effort seemed like the loyal response to campaign pressure. Exhaustion was already affecting the very work that loyalty was supposed to protect. The adviser could compare present performance with what the worker was ordinarily capable of. That outside judgment was especially valuable because the worker’s own standard had shifted gradually along with the fatigue."
  },
  {
    "title": "Your particular sensitivities",
    "pages": "pp. 193–195",
    "opening": "The authors compare a person’s sensitivities to strings on a harp. The same event sets different people resonating in different ways.",
    "development": "A sensitivity may alert you to a problem sooner than others. It can also amplify the pull of the situation on your judgment.",
    "reading": "Self-knowledge begins with noticing what reliably moves you. The chapter examines control, affirmation and intimacy as ordinary needs that can become vulnerabilities.",
    "question": "Why keep track of a strong sensitivity?",
    "answers": [
      "A strong reaction always identifies the most important issue correctly.",
      "It may provide early information and also distort the response."
    ],
    "correct": 1,
    "prompt": "Which situation reliably gets a strong response from you? What do you notice first and what do you miss?",
    "concept": "The authors use the harp to explain why the same pressure can produce a strong response in one person and barely register with another.",
    "explanation": "A history of being excluded might make someone quick to recognize exclusion. The intensity of that response can also make an ambiguous event feel conclusive. Knowing which experiences strike a particularly sensitive string helps separate a useful early warning from a judgment about what is actually happening in the group."
  },
  {
    "title": "Control as a service",
    "pages": "pp. 195–198",
    "opening": "Rhonda’s capacity to bring order helps a group overwhelmed by confusion. People under excessive stress may need that structure to start learning again.",
    "development": "The same desire can drive someone to keep restoring calm whenever an uncomfortable issue emerges.",
    "reading": "The test of control is what it enables. A group may need order to regain the ability to adapt. Making order the ultimate objective can suppress that ability.",
    "question": "When does restoring order serve adaptive work?",
    "answers": [
      "Whenever it removes disagreement from view.",
      "When people regain enough stability to examine the challenge."
    ],
    "correct": 1,
    "prompt": "Did your last attempt to settle a dispute help people return to the question?",
    "concept": "Order can be a real service when people are too overwhelmed to think. The temptation is to keep providing it after the group can tolerate uncertainty again.",
    "explanation": "Rhonda’s skill brings immediate relief to everyone in the room, including Rhonda. That shared relief can make it hard to notice whose discomfort she is regulating. If every emerging disagreement is organized away, the group loses the chance to discover how to manage conflicting claims without depending on her."
  },
  {
    "title": "The cost of holding a problem alone",
    "pages": "pp. 196–197",
    "opening": "Kerasiotes had responsibility for a vast Boston construction project. When costs ran far over budget he withheld the problem, even from the governor.",
    "development": "He hoped to solve it himself. Outside scrutiny brought it to light and his own management became the issue.",
    "reading": "The authors see a need for control shutting out people whose resources and judgment might have helped. By trying to carry the difficulty alone he increased his own exposure.",
    "question": "What opportunity did secrecy close off?",
    "answers": [
      "Mobilizing others to confront the overrun sooner.",
      "Keeping the overrun entirely outside the project’s responsibilities."
    ],
    "correct": 0,
    "prompt": "Which problem are you keeping to yourself until you can present a complete answer? Who could help face it?",
    "concept": "A reputation for getting difficult things done can make disclosure of an unsolved problem feel like a loss of identity.",
    "explanation": "The longer a cost overrun remained inside the project, the longer outsiders lacked the information to consider their own choices. Solving the financial problem and preserving confidence in the people running the project then became separate challenges. An effort to retain control over the first made the second more difficult."
  },
  {
    "title": "The appeal of being needed",
    "pages": "pp. 198–202",
    "opening": "Anxious groups can invite someone in authority to supply the answer. Supporters may applaud a pace of change that the wider community cannot bear.",
    "development": "For someone who wants recognition, accepting the invitation can feel especially rewarding. It also makes it harder to admit uncertainty or disappoint supporters.",
    "reading": "The desire for affirmation can feed dependency in both directions. People turn to a rescuer and the rescuer needs them to keep turning back.",
    "question": "What sustains this dependency?",
    "answers": [
      "The group’s wish for answers and the leader’s wish to feel indispensable.",
      "The group’s growing ability to make independent judgments."
    ],
    "correct": 0,
    "prompt": "Where does being needed feel especially rewarding? What work stays with you as a result?",
    "concept": "Recognition creates a powerful bargain between a group that wants rescue and a person who likes being indispensable.",
    "explanation": "The audience offering the most enthusiastic encouragement may represent only one faction. Its approval can make a risky pace feel like evidence of success. The authors connect this hunger to giving the work back. Asking supporters to carry more responsibility may cost a leader precisely the admiration that made taking the responsibility so attractive."
  },
  {
    "title": "Olsen and Gates",
    "pages": "pp. 202–204",
    "opening": "The authors compare Ken Olsen at Digital Equipment Corporation with Bill Gates at Microsoft. Both made consequential misjudgments about changing markets.",
    "development": "They describe a dependency around Olsen that kept his judgment unchallenged too long. Gates listened to colleagues and reversed his early internet position.",
    "reading": "The comparison concerns the ability to correct a mistake. Treating authority as a source of exceptional wisdom can deprive a leader of the challenge needed to learn.",
    "question": "What difference matters most in the comparison?",
    "answers": [
      "How readily colleagues could challenge a judgment and influence a correction.",
      "Whether the executive ever made a poor prediction."
    ],
    "correct": 0,
    "prompt": "When did a colleague last change your mind? What made it possible for them to challenge you?",
    "concept": "The authors compare how two organizations handled evidence that a highly respected founder had read a market incorrectly.",
    "explanation": "If loyalty means waiting for the founder to change his mind, information can remain scattered among people who see the threat but hesitate to press it. Microsoft’s response to the internet illustrates the value of a reversal. A powerful figure’s willingness to revisit an earlier position helps other people commit their energy to a different direction."
  },
  {
    "title": "When recognition is never enough",
    "pages": "pp. 204–205",
    "opening": "After ten years writing a book, a colleague devoted much of his time to teaching, travel and promotion. Invitations kept arriving.",
    "development": "His wife confronted him with the cost to their children, her work and their commitments to each other. He recognized how the wish to be wanted could expand without limit.",
    "reading": "The chapter asks what is precious and what can be relinquished. Professional recognition can quietly decide that question before you consciously consider it.",
    "question": "What made growing demand for his work a personal danger?",
    "answers": [
      "Publishing the book had eliminated his interest in professional recognition.",
      "Satisfying each invitation could displace commitments he also valued."
    ],
    "correct": 1,
    "prompt": "Which valued commitment has been crowded out by requests that feel gratifying to accept?",
    "concept": "Professional acclaim can keep offering one more reason to defer commitments that receive little public recognition.",
    "explanation": "Each engagement made sense in light of the decade spent producing the book. Together the engagements shifted responsibility for family life and constrained his wife’s work. Her intervention made visible a cost absent from the invitations. The people paying most for the author’s recognition were outside the circle that kept offering it."
  },
  {
    "title": "Power, intimacy and transition",
    "pages": "pp. 205–215",
    "opening": "The chapter explores loneliness under pressure and the attraction that can attach to someone’s office. It warns about the abuse of power involved in using authority to satisfy a sexual need.",
    "development": "The authors describe deliberate transitions out of the professional role, including changing clothes or taking a shower. They then turn to the neglected relationships on the other side of that transition.",
    "reading": "A ritual creates space to recover a private self. Restoring connection also takes attention to relationships outside the role. The distinction matters when attention directed at authority feels deeply personal.",
    "question": "Why might a transition ritual alone fall short?",
    "answers": [
      "A change of clothes removes the influence of authority on every relationship.",
      "A pause can reveal loneliness while the relationships that sustain intimacy still need care."
    ],
    "correct": 1,
    "prompt": "What marks the end of your public role today? Which personal connection deserves your attention after that?",
    "concept": "Authority can attract attention that feels intensely personal. The difference in power matters even when the person in authority feels lonely or vulnerable.",
    "explanation": "The chapter connects that danger with the difficulty of coming home emotionally after a demanding day. A deliberate transition out of work can make space for relationships in which a person can give and receive affection apart from an office. The responsibility for maintaining boundaries at work remains with the person who holds power."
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
  num: "08",
  title: META.title,
  blurb: META.lead,
  lessons,
  practice: [
    [
      1,
      "Why can determination obscure a vulnerability?",
      "Revisit “An exhaustion others saw first” (PDF pp. 192–193) and “Your particular sensitivities” (PDF pp. 193–195).",
      "A trait that helps someone work hard can also mask deteriorating judgment. Other people may see the deterioration sooner, as the campaign adviser did."
    ],
    [
      2,
      "Explain how a hunger for control can help and harm the same group.",
      "Revisit “Control as a service” (PDF pp. 195–198).",
      "Order can lower distress enough for learning. Restoring it every time a difficult question appears can remove the very pressure needed to learn."
    ],
    [
      2,
      "What additional risk did Kerasiotes create by trying to manage the overrun alone?",
      "Revisit “The cost of holding a problem alone” (PDF pp. 196–197).",
      "He excluded potential contributors to a solution. Once scrutiny exposed the problem, his handling of it became a separate and highly personal issue."
    ],
    [
      3,
      "Connect the desire to feel indispensable with the contrast between Olsen and Gates.",
      "Revisit “The appeal of being needed” (PDF pp. 198–202) and “Olsen and Gates” (PDF pp. 202–204).",
      "Dependency discourages correction when a leader is treated as the source of answers. The authors contrast delayed challenge at DEC with Gates’s willingness to listen and reverse course."
    ],
    [
      3,
      "Explain why another professional success could make the author’s dilemma worse.",
      "Revisit “When recognition is never enough” (PDF pp. 204–205).",
      "Each success created more opportunities to feel needed and more demands on time. The unresolved choice concerned competing commitments to professional work and family."
    ],
    [
      4,
      "Why do the authors combine acknowledging needs, transitional rituals and rebuilding connection?",
      "Revisit “Power, intimacy and transition” (PDF pp. 205–215) and “Your particular sensitivities” (PDF pp. 193–195).",
      "A denied need can still influence conduct. Leaving the public role deliberately helps a person feel it. Sustaining personal relationships gives connection a place outside the exercise of authority."
    ]
  ]
});
}
