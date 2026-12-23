export type DeckCard = { front: string; back: string };

export const decks: { id: string; name: string; line: string; cards: DeckCard[] }[] = [
  {
    id: 'mixups',
    name: 'Words that get mixed up',
    line: 'The pairs that cost marks in an essay.',
    cards: [
      { front: 'affect or effect?', back: 'Affect is usually the verb: it changes something. Effect is usually the noun: the result.' },
      { front: 'accept or except?', back: 'Accept means you take it. Except means you leave it out.' },
      { front: 'advice or advise?', back: 'Advice is the noun, the suggestion itself. Advise is the verb, when you give that suggestion.' },
      { front: 'its or it’s?', back: 'Its shows belonging. It’s means it is, or it has.' },
      { front: 'their, there, or they’re?', back: 'Their shows belonging. There is a place. They’re means they are.' },
      { front: 'then or than?', back: 'Then is about time. Than compares two things.' },
      { front: 'lose or loose?', back: 'Lose means you no longer have it. Loose means it is not tight.' },
      { front: 'principal or principle?', back: 'A principal is the head of a school, or the main thing. A principle is a rule or a belief.' },
      { front: 'complement or compliment?', back: 'A complement completes something. A compliment is a kind remark.' },
      { front: 'fewer or less?', back: 'Fewer is for things you can count. Less is for amounts you cannot count.' },
      { front: 'practice or practise?', back: 'In Indian and British English, practice is the noun. Practise is the verb.' },
      { front: 'borrow or lend?', back: 'You borrow something from someone. You lend something to someone.' },
    ],
  },
  {
    id: 'exam-words',
    name: 'What the question wants',
    line: 'The verbs printed on an exam paper.',
    cards: [
      { front: 'Analyse', back: 'Break it into parts and say how those parts relate.' },
      { front: 'Compare', back: 'Say what is similar and what is different.' },
      { front: 'Contrast', back: 'Focus on the differences.' },
      { front: 'Describe', back: 'Say what it is like, or how it works.' },
      { front: 'Discuss', back: 'Look at more than one side, then say where you land.' },
      { front: 'Evaluate', back: 'Judge how strong or useful it is, and give reasons.' },
      { front: 'Explain', back: 'Give the reasons, not only the facts.' },
      { front: 'Justify', back: 'Give reasons for a choice or a claim.' },
      { front: 'Outline', back: 'Give the main points, briefly, in order.' },
      { front: 'Summarise', back: 'Give the main idea in a shorter form, in your own words.' },
    ],
  },
];
