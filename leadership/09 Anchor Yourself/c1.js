{
const cases = [
  {
    "title": "The role people see",
    "pages": "pp. 216–218",
    "opening": "Colleagues, bosses and people who report to you respond to the authority and expectations attached to your position. Their responses can reinforce a professional identity all day.",
    "development": "Praise and criticism can both feel like precise judgments of who you are, even when people are responding to the function you perform.",
    "reading": "A role is a vehicle for expressing part of yourself. Keeping a wider sense of identity gives you room to ask what people are responding to and what the work requires.",
    "question": "What does separating self from role make possible?",
    "answers": [
      "Assuming personal conduct can never be open to criticism.",
      "Examining a reaction to the role without making it a verdict on your whole identity."
    ],
    "correct": 1,
    "prompt": "What do people expect from your position? Which part of you do they rarely encounter in that role?"
  },
  {
    "title": "Stanton and former allies",
    "pages": "pp. 218–219",
    "opening": "Elizabeth Cady Stanton endured opposition from people who had once worked alongside her. Her efforts for women’s suffrage extended over decades.",
    "development": "The amendment she drafted was repeatedly rejected. She died before the change she had sought was achieved.",
    "reading": "Anchoring helps sustain a purpose when other people change their view of your role. The authors also insist that the values you bring to the role have to matter personally.",
    "question": "What makes Stanton’s example relevant to anchoring?",
    "answers": [
      "Her work brought continuous approval from former collaborators.",
      "She sustained a commitment through rejection and shifts in allegiance."
    ],
    "correct": 1,
    "prompt": "Which commitment would still matter if a former ally stopped approving of your role?"
  },
  {
    "title": "The risk belongs to a role too",
    "pages": "pp. 220–223",
    "opening": "The authors revisit Yitzhak Rabin and the risks associated with the role he played in the peace process.",
    "development": "They distinguish the risks a person feels able to bear from the consequences that losing that person in a particular role can have for others.",
    "reading": "Separating role and self can call for more care of oneself. A decision that feels like a private risk may affect a shared endeavor.",
    "question": "What can a calculation based on personal courage miss?",
    "answers": [
      "The fact that public responsibilities eliminate all personal choice.",
      "What other people have entrusted to the role."
    ],
    "correct": 1,
    "prompt": "Who else depends on your capacity to continue in your role?"
  },
  {
    "title": "Heifetz at home",
    "pages": "pp. 224–226",
    "opening": "Heifetz describes moments when he took his children’s conduct as a personal affront. His anger escalated until the conflict centered on his reaction.",
    "development": "On better days he set a limit and continued listening. With time he often learned about a troubling event elsewhere in a child’s life.",
    "reading": "The distinction has consequences in close relationships. Personal hurt can absorb the attention needed to understand what is happening to someone else.",
    "question": "What became possible when he recovered perspective?",
    "answers": [
      "He could set a limit and keep listening for the underlying problem.",
      "He could infer the entire cause of the behavior immediately."
    ],
    "correct": 0,
    "prompt": "When did the need to defend yourself last crowd out curiosity about the other person?"
  },
  {
    "title": "Ferraro and the public question",
    "pages": "pp. 226–228",
    "opening": "Geraldine Ferraro held a lengthy news conference to answer questions about her husband’s business dealings during her campaign for vice president.",
    "development": "The attacks continued. The authors interpret part of the pressure as a response to the prospect of a woman exercising extraordinary public authority.",
    "reading": "A defense of personal standing can leave a controversial role unexplored. The chapter asks which larger questions her candidacy raised in addition to the particulars of the attack.",
    "question": "What distinction guides the authors’ interpretation?",
    "answers": [
      "The number of reporters and the number of questions they could ask.",
      "The questions about family finances and the challenge represented by her candidacy."
    ],
    "correct": 1,
    "prompt": "What larger issue might be represented by the role you occupy in a dispute?"
  },
  {
    "title": "What an ally can give",
    "pages": "pp. 228–230",
    "opening": "Allies cross boundaries. Their ties to another faction give them information and influence you may lack.",
    "development": "A confidant has a different central commitment. This person can hear discouragement, challenge your self-protective account and help you recover even when your initiative falters.",
    "reading": "The most useful ally may have strong reasons to choose another loyalty. The authors advise finding someone whose care for you does not hinge on a faction winning.",
    "question": "Why is an ally’s divided loyalty valuable?",
    "answers": [
      "It gives the ally insight and credibility across a boundary.",
      "It guarantees that every personal disclosure is free of competing interests."
    ],
    "correct": 0,
    "prompt": "Who can explain another faction’s concerns? Who can be candid with you about your own conduct?"
  },
  {
    "title": "Sara and Don",
    "pages": "pp. 230–233",
    "opening": "Sara, the newspaper designer from chapter four, found common ground with Don on the design initiative. Under pressure she also turned to him with personal vulnerabilities.",
    "development": "Don eventually replaced her. The authors use the story to examine what she assumed a shared agenda meant for personal loyalty.",
    "reading": "Even an ally who cares about you can face an impossible choice when asked to carry confidential emotional needs alongside obligations to a constituency.",
    "question": "What inference did Sara make too readily?",
    "answers": [
      "Her work required allies beyond her own design staff.",
      "Shared commitment to the issue implied personal backing under pressure."
    ],
    "correct": 1,
    "prompt": "Are you expecting the same relationship to supply political support and private reassurance? Where could those interests diverge?"
  },
  {
    "title": "Sanctuary every day",
    "pages": "pp. 233–235",
    "opening": "Heifetz cut back on committees and travel to pick up his children from school. He initially arrived still preoccupied with work.",
    "development": "The children’s stories, laughter and problems drew him into being their father. A daily commitment gave him repeated access to another part of his life.",
    "reading": "A balcony is for examining the work. A sanctuary lets you step outside its demands and restore a larger sense of self. The authors emphasize daily protection of a place or practice that fits you.",
    "question": "Why did school pickup function as sanctuary?",
    "answers": [
      "It provided a quieter opportunity to continue diagnosing professional conflicts.",
      "It restored a part of his identity outside professional demands."
    ],
    "correct": 1,
    "prompt": "What place or practice restores you outside your working role? Protect time for it today."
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
  num: "09",
  title: META.title,
  blurb: META.lead,
  lessons,
  practice: [
    [
      1,
      "Explain why praise as well as attack can blur self and role.",
      "Revisit “The role people see” (PDF pp. 216–218).",
      "Each can be directed at what a position represents. Absorbing either as an assessment of the whole self makes identity depend on the current role."
    ],
    [
      2,
      "How can anchoring support both persistence and greater caution?",
      "Revisit “Stanton and former allies” (PDF pp. 218–219) and “The risk belongs to a role too” (PDF pp. 220–223).",
      "Stanton’s commitment survived rejection. Rabin’s example raises the stakes of protecting a role on which others depend. The distinction between role and self informs both choices."
    ],
    [
      2,
      "Reconstruct the difference between the two responses Heifetz describes at home.",
      "Revisit “Heifetz at home” (PDF pp. 224–226).",
      "When personally wounded he escalated and made his anger central. When grounded he could correct behavior and keep listening for the problem underneath."
    ],
    [
      3,
      "What larger issue did the authors believe remained after Ferraro’s press conference?",
      "Revisit “Ferraro and the public question” (PDF pp. 226–228).",
      "They believed the prospect of a woman holding such power challenged existing assumptions. Answering questions about family finances did little to surface that issue."
    ],
    [
      3,
      "How can the same features make someone an excellent ally and a risky confidant?",
      "Revisit “What an ally can give” (PDF pp. 228–230) and “Sara and Don” (PDF pp. 230–233).",
      "Ties to other groups provide information and influence. Those ties also create duties that can conflict with safeguarding personal disclosures. Sara’s experience illustrates the danger of assuming those commitments coincide."
    ],
    [
      4,
      "Distinguish a balcony, a confidant and a sanctuary after a hard encounter.",
      "Revisit “Sanctuary every day” (PDF pp. 233–235) and “What an ally can give” (PDF pp. 228–230).",
      "The balcony helps you interpret the system and your place in it. A confidant can hear your experience honestly. A sanctuary provides daily renewal away from the work itself."
    ]
  ]
});
}
