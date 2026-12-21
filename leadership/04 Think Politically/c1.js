{
const cases = [
  {
    "title": "The cost of going alone",
    "pages": "pp. 104–107",
    "opening": "Douglas Ivester’s intelligence, drive and long hours had helped him rise at Coca-Cola. As chief executive he continued to rely heavily on those strengths.",
    "development": "As key relationships deteriorated, even his board became alienated. He left the position less than three years into it.",
    "reading": "Partners provide access to people and perspectives you cannot reach alone. An argument can make sense and still lack the relationships necessary for people to act on it.",
    "question": "Which resource did harder individual work fail to provide?",
    "answers": [
      "A stronger personal capacity for analysis.",
      "Support and understanding across important constituencies."
    ],
    "correct": 1,
    "prompt": "Whose help would give you access to a view your own group rarely hears?",
    "concept": "Political isolation can grow quietly as a person’s formal authority increases.",
    "explanation": "Hard work had given Ivester command of the business. It could also keep him occupied with matters he could master alone. A board member with reservations or a colleague who senses gathering opposition offers a different kind of knowledge. A chief executive needs relationships strong enough for people to deliver that news while there is still time to respond."
  },
  {
    "title": "Sara’s allies in the newsroom",
    "pages": "pp. 107–109",
    "opening": "Sara had a mandate to redesign a newspaper. Reporters and editors feared losing space for writing and saw visual design as a threat to journalistic seriousness.",
    "development": "Sara built support among designers and people on the news side. After she left, a group of designers remained integrated into the organization.",
    "reading": "Partners helped change the place of design in the culture. The durability of the work depended partly on people who would carry it after Sara’s departure.",
    "question": "Which outcome showed that the change extended beyond page appearance?",
    "answers": [
      "Designers had become part of the organization’s ongoing work.",
      "The editor had supported the initial hire."
    ],
    "correct": 0,
    "prompt": "Who could continue your work if your role ended? What do they already own?",
    "concept": "A sponsor can authorize a redesign. People involved in daily editorial decisions determine how far it reaches.",
    "explanation": "Design affected the space available for reporting and the relative standing of those who wrote and those who presented the news. Sara needed partners who could speak credibly about journalistic quality inside groups where her own expertise might be discounted. A partner brings both a perspective on the work and access to other relationships."
  },
  {
    "title": "An ally’s other obligations",
    "pages": "pp. 111–113",
    "opening": "Tom told Bill about a proposed information system before a meeting. Bill saw implications for jobs in sales, the group he represented.",
    "development": "Bill told Tom that advance knowledge now gave him a chance to protect his people. Their relationship was strong enough to sustain a difficult conversation.",
    "reading": "An ally’s connection to another group is a source of influence and a limit on loyalty. Advance warning can put that ally under conflicting obligations.",
    "question": "Why did Bill have reason to wish he had not been told?",
    "answers": [
      "The proposal would have no effect on the people he represented.",
      "He now had time and reason to act for a constituency that could lose jobs."
    ],
    "correct": 1,
    "prompt": "Which competing obligation might make a partner hesitate to support you?",
    "concept": "An ally represents people who are absent from the meeting. What looks like a private conversation between friends can therefore have consequences for an entire department.",
    "explanation": "Tom treated advance notice as an act of trust. Bill understood it as time in which to act on an obligation to his staff. Their friendship could survive precisely because Bill made the conflict explicit. Loyalty to a colleague could coexist with organized opposition to one of that colleague’s proposals."
  },
  {
    "title": "The neighbors Pete avoided",
    "pages": "pp. 114–116",
    "opening": "Pete had institutional and civic support for a shelter project. He dreaded an angry neighborhood meeting and delayed engaging nearby residents.",
    "development": "Two unhappy residents were followed by a much larger opposition group. Subsequent meetings were painful and Pete withdrew the proposal.",
    "reading": "The people who stand to lose may have the strongest reasons to organize. Staying close helps you understand the stakes before positions harden. It offers no guarantee of agreement.",
    "question": "What did Pete himself identify as his early mistake?",
    "answers": [
      "Neglecting the neighborhood residents.",
      "Spending too much time listening to the neighborhood before the first hearing."
    ],
    "correct": 0,
    "prompt": "Which conversation do you keep postponing because you expect it to be uncomfortable?",
    "concept": "Opponents can identify the losses that enthusiastic supporters have the least reason to notice.",
    "explanation": "The first two residents offered Pete an early indication of what the neighborhood might resist. By the time roughly forty people were organized, residents had formed relationships and commitments around stopping the project. Earlier contact offered no guarantee of consent. It would have allowed specific concerns to enter the design while choices were still open."
  },
  {
    "title": "The uncommitted middle",
    "pages": "pp. 118–120, 129",
    "opening": "The chapter moves from allies and opponents to people who have yet to commit. They watch how a person asking for change behaves.",
    "development": "The authors notice that people recounting leadership challenges often leave themselves out of the explanation. The story becomes a list of what others must fix.",
    "reading": "Owning your contribution matters to observers deciding whether to trust you. It also brings your own options back into the diagnosis.",
    "question": "What can the missing storyteller conceal?",
    "answers": [
      "A part of the problem the storyteller can help change.",
      "Proof that the people in the middle have already chosen a side."
    ],
    "correct": 0,
    "prompt": "Retell a conflict with yourself in it. Where did one of your actions make the pattern easier to repeat?",
    "concept": "People who have yet to choose sides watch how fairly the costs of change are distributed.",
    "explanation": "A leader’s account often begins with what other people must learn. Those listening may know exactly how the leader helped produce current conditions. Naming that contribution gives them a reason to believe their own shortcomings can be discussed without making them bear all the blame. It also identifies a change the leader has the power to begin."
  },
  {
    "title": "The founder’s own adjustment",
    "pages": "pp. 119–122",
    "opening": "Leslie Wexner had led The Limited through decades of growth. When performance faltered, a consultant’s findings implicated the way Wexner himself worked.",
    "development": "He compared the demand to an accomplished baseball player discovering that the game had changed to football.",
    "reading": "A long record of success can make an adjustment feel like abandoning part of oneself. The person asking others to change may have equally demanding work to do.",
    "question": "Why was the consultant’s message personally difficult?",
    "answers": [
      "He had never learned to operate a successful business.",
      "Practices tied to Wexner’s success and identity were now in question."
    ],
    "correct": 1,
    "prompt": "Which habit that earned you trust earlier might constrain you now?",
    "concept": "A founder’s strengths can become part of the problem as a business grows beyond the conditions in which those strengths developed.",
    "explanation": "Wexner’s sporting comparison captures the extent of the loss. Someone who has spent years mastering baseball is being asked to play football. The consultant’s findings called into question practices associated with almost thirty years of growth. Accepting the diagnosis meant becoming a learner again in the very enterprise that testified to his expertise."
  },
  {
    "title": "Model the cost",
    "pages": "pp. 122–127",
    "opening": "After an explosion killed two employees, Avram could not reassure workers with words. In another account, newspaper editor Gene Patterson faced news coverage of his own arrest.",
    "development": "Avram left his executive position to work on the line. Patterson insisted his paper give his arrest the scrutiny it would give another prominent person.",
    "reading": "The chapter presents these acts as evidence that the person asking for change recognizes the cost and will share it. Each response was specific to the loss and the role.",
    "question": "What links the factory and newspaper accounts?",
    "answers": [
      "Both leaders accepted a personal cost connected to what they asked of others.",
      "Both relied on an explanation from a position of authority to restore confidence."
    ],
    "correct": 0,
    "prompt": "What cost of a change are you asking others to bear? Where does the same standard apply to you?",
    "concept": "People assess a proposed standard by seeing whether it applies to those with the power to make exceptions.",
    "explanation": "Avram put himself close to the working conditions employees feared. Patterson faced the embarrassment of having his own drunk-driving arrest covered by the newspaper. Both actions made a claim credible through personal exposure. Readers and employees could see how the person exercising authority behaved when the standard became costly to him."
  },
  {
    "title": "When someone cannot come along",
    "pages": "pp. 127–129",
    "opening": "At the end of a retreat a chief executive asked each participant to commit to the new direction. Some agreed reluctantly.",
    "development": "A longtime senior colleague left without speaking and subsequently resigned. The authors call such losses casualties of change.",
    "reading": "The chapter closes with a difficult tension. Taking losses seriously requires staying close to those affected, yet a commitment to progress can survive the departure of a valued colleague.",
    "question": "What did the silent departure make visible?",
    "answers": [
      "A cost of the new direction that agreement from most colleagues could obscure.",
      "A requirement to remove everyone who expressed reluctance."
    ],
    "correct": 0,
    "prompt": "What loss would you most want to deny when describing the cost of a change?",
    "concept": "A transition can close off roles in which valued colleagues have made real contributions.",
    "explanation": "The departing executive’s silence interrupted the prospect of an easy declaration of unity. His resignation made the cost of the new direction visible. The chapter asks leaders to acknowledge both the person’s past contribution and the limits of the accommodation now possible. People who remain will remember how the organization treated someone whose service once mattered."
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
  num: "04",
  title: META.title,
  blurb: META.lead,
  lessons,
  practice: [
    [
      1,
      "Explain what Ivester could not secure through individual effort.",
      "Revisit “The cost of going alone” (PDF pp. 104–107).",
      "His own intellectual capacity could not replace relationships with constituencies and the board. Partners can supply protection, information and support."
    ],
    [
      2,
      "How could Sara’s influence survive her departure?",
      "Revisit “Sara’s allies in the newsroom” (PDF pp. 107–109).",
      "The people she recruited and allies inside the newsroom carried the change. Design had become embedded in ongoing decisions."
    ],
    [
      2,
      "Explain why Bill’s divided loyalties were also the source of his value as an ally.",
      "Revisit “An ally’s other obligations” (PDF pp. 111–113).",
      "His ties to sales made him useful across a boundary. Those same ties obligated him to consider the people whose jobs could disappear."
    ],
    [
      3,
      "Why does a strategy focused on supporters miss two distinct groups?",
      "Revisit “The neighbors Pete avoided” (PDF pp. 114–116) and “The uncommitted middle” (PDF pp. 118–120, 129).",
      "Opponents can organize around losses as Pete discovered. Uncommitted observers also judge whether to trust the person proposing change, including whether that person accepts responsibility."
    ],
    [
      3,
      "Compare Wexner’s predicament with Patterson’s choice.",
      "Revisit “The founder’s own adjustment” (PDF pp. 119–122) and “Model the cost” (PDF pp. 122–127).",
      "Wexner had to reconsider personally successful habits. Patterson let a public editorial standard apply to him at personal cost. Both put the person leading inside the change."
    ],
    [
      4,
      "What limit does the retreat story place on the promise of modeling and acknowledgment?",
      "Revisit “Model the cost” (PDF pp. 122–127) and “When someone cannot come along” (PDF pp. 127–129).",
      "Sharing a cost can make the request more credible. It cannot guarantee that every person can absorb the loss. The senior colleague’s resignation made that limit concrete."
    ]
  ]
});
}
