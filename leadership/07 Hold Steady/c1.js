{
const cases = [
  {
    "title": "Bearing disappointment",
    "pages": "pp. 170–171",
    "opening": "When the work is painful, people may ask the person who raised it to back away. The authors return to the juror resisting a quick conviction.",
    "development": "He absorbs criticism while the other jurors have time to address their disagreement. Different people have different tolerances for that pressure.",
    "reading": "Holding steady involves bearing enough of the immediate disappointment to keep the issue alive. How much the group can absorb matters as much as your own resolve.",
    "question": "What is the purpose of tolerating the heat?",
    "answers": [
      "Keep the issue in play long enough for others to engage.",
      "Demonstrate that your tolerance always exceeds everyone else’s."
    ],
    "correct": 0,
    "prompt": "When criticism arrives, what important issue are you tempted to drop?"
  },
  {
    "title": "A public abstention",
    "pages": "pp. 171–174",
    "opening": "In Washington State, Mary Selecky faced opposing expectations over whether HIV reporting should identify people by name or number. People on both sides had reasons to expect her support.",
    "development": "She abstained. The board voted for names-based reporting as the basis for a draft rule. Both sides criticized her.",
    "reading": "The chapter treats this as a leadership case about conflicting loyalties. By bearing the criticism, she retained access to both groups and eventually helped them recognize one another’s concerns.",
    "question": "What capacity did Selecky retain despite criticism?",
    "answers": [
      "Access to both sides of the dispute.",
      "Immediate approval from both sides of the dispute."
    ],
    "correct": 0,
    "prompt": "Which two relationships place incompatible expectations on you?"
  },
  {
    "title": "Pressure from friends",
    "pages": "pp. 173–175",
    "opening": "Selecky’s former professional colleagues expected consistency with her earlier position. Activists had reasons to believe she would be sympathetic to them.",
    "development": "The criticism came from people whose friendship and respect mattered to her. The chapter stresses how difficult this kind of pressure can be.",
    "reading": "A familiar supporter’s anger can make maintaining attention harder than an opponent’s attack. It can threaten the very relationships that provide courage.",
    "question": "Why is anger from allies especially difficult here?",
    "answers": [
      "It puts valued relationships and a source of support at risk.",
      "Allies have no legitimate interests of their own."
    ],
    "correct": 0,
    "prompt": "Whose disappointment would make you most likely to retreat? What do you fear losing?"
  },
  {
    "title": "When is an issue ripe?",
    "pages": "pp. 175–178",
    "opening": "The authors ask why a problem can be pressing to one person and still struggle to command attention from others.",
    "development": "During the Gulf crisis, some nations focused on the Middle East while economic upheaval commanded attention in the former Soviet Union.",
    "reading": "Ripeness concerns the readiness of a community to engage. The other demands already occupying people’s attention affect when an issue can get a hearing.",
    "question": "What should you examine before interpreting inattention as indifference?",
    "answers": [
      "What else is absorbing the group’s attention.",
      "Whether you personally have spent enough hours on the issue."
    ],
    "correct": 0,
    "prompt": "What already has the people whose help you need fully occupied?"
  },
  {
    "title": "The effect of direct experience",
    "pages": "pp. 178–180",
    "opening": "A proposal to reorganize the US postal service struggled for support. Postal employees were pressing for a pay increase.",
    "development": "A strike disrupted deliveries. The public experienced its dependence on the service, and the administration gained an opening to link pay and reorganization.",
    "reading": "The event that makes an issue ripe may have a different original purpose. An experience people can feel changes what they are prepared to consider.",
    "question": "What shifted public attention toward operations?",
    "answers": [
      "Disrupted mail made dependence on the service tangible.",
      "The strike was originally organized to demand the reorganization plan."
    ],
    "correct": 0,
    "prompt": "What direct experience has changed how people understand your issue?"
  },
  {
    "title": "How much learning is required?",
    "pages": "pp. 180–182",
    "opening": "IBM’s existing agenda left little room for the internet. Grossman, Patrick and other volunteers worked over years to make its business implications visible.",
    "development": "The authors contrast such repeated efforts with events that produce sudden public learning. They also ask what people in authority are saying and doing.",
    "reading": "Readiness depends partly on what people must learn to judge the issue. Authority can direct attention, but a declaration from above cannot do all that learning for them.",
    "question": "Why did repeated small interventions matter at IBM?",
    "answers": [
      "They developed understanding in an organization occupied with other priorities.",
      "The volunteers could mandate immediate company-wide adoption."
    ],
    "correct": 0,
    "prompt": "What do people still need to understand before they can judge the choice themselves?"
  },
  {
    "title": "Creating the opportunity",
    "pages": "pp. 176–182, 188–189",
    "opening": "After the Civil Rights Act of 1964, Lyndon Johnson thought voting rights would have to wait. Martin Luther King Jr. and organizers pursued action in Selma.",
    "development": "The demonstrations helped create public urgency. Johnson could then bring voting rights legislation before Congress. The chapter also recognizes the grave risks borne by participants.",
    "reading": "Waiting for ripeness and helping create it are different choices. The comparison with postal reform distinguishes deliberate mobilization from using an opening created by another event.",
    "question": "What distinction do the authors draw between Selma and postal reform?",
    "answers": [
      "In both cases a senior authority first created the public demand by decree.",
      "Organizers generated urgency in Selma, while postal reformers used an opening from a pay dispute."
    ],
    "correct": 1,
    "prompt": "Is the opening you need likely to arise on its own? Who would bear the costs of trying to create it?"
  },
  {
    "title": "Focus attention without losing the issue",
    "pages": "pp. 183–189",
    "opening": "Xerox took senior managers off-site to signal a departure from routine. Congressman Silvio Conte wore a pig mask during a budget debate to draw attention to questionable spending.",
    "development": "Another example concerns a CEO who exploded at a new department head’s question. The authors explore whether an observer could have brought the question back with a neutral description.",
    "reading": "A venue, an unusual action or a brief observation can all redirect attention. Beyond formal authority, the risk is that the intervention becomes so conspicuous that the issue itself is dismissed.",
    "question": "How should the effect of a provocation be judged?",
    "answers": [
      "By whether attention reaches the substantive issue and people engage with it.",
      "By the amount of attention the person attracts, whatever its focus."
    ],
    "correct": 0,
    "prompt": "Which specific issue should others remember after your intervention? What might distract them from it?"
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
  num: "07",
  title: META.title,
  blurb: META.lead,
  lessons,
  practice: [
    [
      1,
      "What does bearing heat buy the group?",
      "Revisit “Bearing disappointment” (PDF pp. 170–171).",
      "Time and attention for a difficult question that people would prefer to avoid. The person leading has to bear some disappointment without exceeding the group’s capacity."
    ],
    [
      2,
      "Why was abstaining costly for Selecky even though she chose neither camp?",
      "Revisit “A public abstention” (PDF pp. 171–174) and “Pressure from friends” (PDF pp. 173–175).",
      "Each camp had grounds for expecting her support. Both objected, including people whose esteem mattered to her. She retained the access needed to bring their concerns into contact."
    ],
    [
      2,
      "What made a service reorganization newly relevant to the public?",
      "Revisit “When is an issue ripe?” (PDF pp. 175–178) and “The effect of direct experience” (PDF pp. 178–180).",
      "People experienced disruption to ordinary deliveries during a pay strike. The consequences made reliable operation salient and created an opening for a separate reform proposal."
    ],
    [
      3,
      "Reconstruct four questions about ripeness from the chapter.",
      "Revisit “When is an issue ripe?” (PDF pp. 175–178) and “How much learning is required?” (PDF pp. 180–182).",
      "What else is occupying attention? How directly have people experienced the problem? How much learning remains? What are people in authority saying and doing?"
    ],
    [
      3,
      "Compare who created the opening and who used it in Selma and postal reform.",
      "Revisit “Creating the opportunity” (PDF pp. 176–182, 188–189) and “The effect of direct experience” (PDF pp. 178–180).",
      "King and other organizers acted to build public urgency and Johnson used that momentum. Postal workers sought a pay raise and the administration used the disruption to advance reorganization."
    ],
    [
      4,
      "Contrast the pig mask and the CEO’s outburst as problems of attention.",
      "Revisit “Focus attention without losing the issue” (PDF pp. 183–189) and “Bearing disappointment” (PDF pp. 170–171).",
      "Conte’s unusual act risked ridicule but drew attention to spending. The CEO’s outburst displaced a legitimate question. The relevant test is where attention settles and whether the issue can be examined."
    ]
  ]
});
}
