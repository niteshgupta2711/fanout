{
const cases = [
  {
    "title": "What self-protection can cost",
    "pages": "pp. 254–255",
    "opening": "The chapter begins with people who protect themselves after being silenced, criticized or hurt repeatedly.",
    "development": "The authors map three changes. Innocence can give way to cynicism, curiosity to arrogance and compassion to callousness.",
    "reading": "These defenses are difficult to recognize because they can sound respectable. The authors connect them to claims of realism, authoritative knowledge and experienced toughness.",
    "question": "Which defense can present itself as authoritative knowledge?",
    "answers": [
      "Arrogance replacing curiosity.",
      "Cynicism replacing innocence."
    ],
    "correct": 0,
    "prompt": "Which of those respectable explanations have you used for closing yourself off?"
  },
  {
    "title": "Realism and cynicism",
    "pages": "pp. 255–256",
    "opening": "Expecting the worst offers an appealing protection. Disappointment hurts less if you never expected anything better.",
    "development": "That protection lowers aspirations and can make hopeful evidence harder to take seriously. The authors argue that realism must make room for both cruelty and remarkable possibilities.",
    "reading": "A diagnosis becomes less accurate when the need to avoid hurt determines what you are prepared to see.",
    "question": "How does cynicism protect the person using it?",
    "answers": [
      "It lowers expectations in advance of possible disappointment.",
      "It guarantees a more complete account of what could happen."
    ],
    "correct": 0,
    "prompt": "What possibility have you ruled out partly because hoping for it feels costly?"
  },
  {
    "title": "The open heart as a way of listening",
    "pages": "pp. 256–259",
    "opening": "The chapter describes how insulating yourself from pain can lead you to see people mainly as aids or obstacles to a goal.",
    "development": "Heifetz recounts a moment of reflection in a church on Rosh Hashanah. He considers suffering, connection and the possibility of remaining present to contradictory feelings.",
    "reading": "The authors use the sacred heart to describe remaining connected to people and purpose through disappointment. That openness helps you hear what a loss means and judge how to respond.",
    "question": "Why is openness relevant to diagnosis?",
    "answers": [
      "It helps you understand the loss behind other people’s anger.",
      "It keeps you from experiencing conflicting feelings."
    ],
    "correct": 0,
    "prompt": "What might you learn about someone’s loss if you stopped evaluating their usefulness to your plan?"
  },
  {
    "title": "Innocence and the unusual idea",
    "pages": "pp. 259–260",
    "opening": "The chapter gives innocence a particular meaning. It includes playfulness and the freedom to consider an idea that looks strange in a familiar setting.",
    "development": "An idea may arrive from another environment or from someone inside the group whose suggestions are often dismissed.",
    "reading": "Adaptive work changes some existing norms. A group that rejects every departure from its habits excludes a source of the variation it needs.",
    "question": "Why hear someone whose ideas have often missed the mark?",
    "answers": [
      "An unfamiliar idea may supply a possibility the existing culture cannot generate easily.",
      "A history of disagreement makes every future suggestion reliable."
    ],
    "correct": 0,
    "prompt": "Which idea did you dismiss because it sounded strange? What possibility did it contain?"
  },
  {
    "title": "Limits without callousness",
    "pages": "pp. 260–261",
    "opening": "A person quoted in the chapter describes the continuing pain of dismissing someone whose conduct hurts the organization.",
    "development": "The speaker still acts and wonders how to restore innocence afterward. The authors discuss recognizing when one has reached a limit and taking time to reconnect with what is sustaining.",
    "reading": "The ability to make a painful decision can coexist with being affected by it. Recognizing a limit gives someone an alternative to becoming permanently numb.",
    "question": "What tension does the account preserve?",
    "answers": [
      "The decision becomes sound only once it stops hurting.",
      "A person can act on a difficult judgment and still feel its human cost."
    ],
    "correct": 1,
    "prompt": "Where do you need a pause to recover your capacity to feel another person’s loss?"
  },
  {
    "title": "Curiosity after success",
    "pages": "pp. 261–263",
    "opening": "The authors describe how repeated victories in arguments can make a person less able to doubt their own explanation.",
    "development": "They discuss Robert McNamara’s willingness to revisit his judgments and distinguish assumptions we can examine from those that quietly constrain what we can imagine.",
    "reading": "People seeking authority may be rewarded for certainty. The capacity to question your own judgment remains necessary when past knowledge reaches its limit.",
    "question": "Why might the person who keeps winning arguments lose something?",
    "answers": [
      "Winning establishes that no consequential assumption remains unexamined.",
      "Success can shelter assumptions from challenge."
    ],
    "correct": 1,
    "prompt": "Which belief have you stopped treating as open to question?"
  },
  {
    "title": "The physicians Medtronic avoided",
    "pages": "pp. 262–264",
    "opening": "Some Medtronic engineers disliked contact with physicians who favored competing products. Those physicians could be especially critical.",
    "development": "Bill George challenged the label used to categorize them and brought their ideas into the company. He saw particular learning value in their objections.",
    "reading": "The chapter returns to keeping opposition close. Curiosity asks what critics see. Compassion asks what the people who resist most strongly may be afraid of losing.",
    "question": "What opportunity did the category assigned to those physicians obscure?",
    "answers": [
      "Guaranteeing that every critic would become a customer.",
      "Learning from people who saw weaknesses that supporters might overlook."
    ],
    "correct": 1,
    "prompt": "What do your sharpest critics know that supporters may miss? What is at stake for those critics?"
  },
  {
    "title": "A final act of leadership",
    "pages": "pp. 264–265",
    "opening": "During the last week of his life, Linsky’s father arranged individual conversations with each of his four grandchildren.",
    "development": "He asked about their values and offered what he had learned. Even as he faced his own death, he paid attention to what his family was about to experience.",
    "reading": "The book ends by returning to everyday leadership. The authors interpret his care as helping a family confront loss, and as a way to make a difference through the connections still available to him.",
    "question": "Why does the book close with this family story?",
    "answers": [
      "It shows that a leader can spare others the experience of loss entirely.",
      "It shows attention to others’ loss and the possibility of contribution without an official position."
    ],
    "correct": 1,
    "prompt": "Whose experience of a difficult change have you yet to ask about? How could you make room to listen?"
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
  num: "11",
  title: META.title,
  blurb: META.lead,
  lessons,
  practice: [
    [
      1,
      "Reconstruct the three substitutions in the table on PDF page 255.",
      "Revisit “What self-protection can cost” (PDF pp. 254–255).",
      "Innocence can harden into cynicism, curiosity into arrogance and compassion into callousness. Each may be defended as realism, authoritative knowledge or the toughness of experience."
    ],
    [
      2,
      "What does the person protected against disappointment risk missing?",
      "Revisit “Realism and cynicism” (PDF pp. 255–256) and “The open heart as a way of listening” (PDF pp. 256–259).",
      "Lower expectations can hide genuine possibility. Emotional insulation can also make it harder to hear the loss behind resistance, undermining diagnosis."
    ],
    [
      2,
      "How does the chapter hold together innocence and the need for hard decisions?",
      "Revisit “Innocence and the unusual idea” (PDF pp. 259–260) and “Limits without callousness” (PDF pp. 260–261).",
      "Innocence preserves openness to possibility. A painful judgment can still be made. Someone at their limit can seek renewal instead of treating numbness as a requirement for competence."
    ],
    [
      3,
      "Reconstruct the logic behind George’s treatment of physicians loyal to competitors.",
      "Revisit “Curiosity after success” (PDF pp. 261–263) and “The physicians Medtronic avoided” (PDF pp. 262–264).",
      "A dismissive category cut off the people most likely to challenge internal assumptions. Changing the language and bringing those voices inside created a route for learning."
    ],
    [
      3,
      "Revisit chapter four’s advice to stay close to opponents. What does the last chapter add?",
      "Revisit “The physicians Medtronic avoided” (PDF pp. 262–264) and “The open heart as a way of listening” (PDF pp. 256–259).",
      "Political access helps a leader understand competing stakes. Curiosity makes contrary evidence welcome. Compassion recognizes that those fighting hardest may be facing the greatest losses."
    ],
    [
      4,
      "Return to Lois’s empty chairs in chapter one and Linsky’s father in the final pages. Where does each story locate the work, the risk and the contribution?",
      "Revisit “A final act of leadership” (PDF pp. 264–265) and “What self-protection can cost” (PDF pp. 254–255).",
      "Lois sustained an invitation that others had to choose to take up, risking isolation and valued relationships. Linsky’s father used his remaining time to help family members face a loss he could not remove. Both stayed connected to people whose own work they could never perform for them. See PDF pages 38–40 and 264–265."
    ]
  ]
});
}
