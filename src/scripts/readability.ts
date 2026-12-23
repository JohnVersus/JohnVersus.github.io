function syllables(word: string) {
  const clean = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!clean) return 0;
  if (clean.length <= 3) return 1;
  const trimmed = clean.replace(/e$/, '');
  const groups = trimmed.match(/[aeiouy]+/g);
  return Math.max(1, groups?.length ?? 1);
}

export function readPassage(text: string) {
  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
  const sentences = trimmed
    ? (trimmed.match(/[^.!?]+[.!?]+/g) || (words.length ? [trimmed] : [])).map((part) => part.trim()).filter(Boolean)
    : [];
  const syllableCount = words.reduce((sum, word) => sum + syllables(word), 0);
  const wordCount = words.length;
  const sentenceCount = sentences.length;
  if (!wordCount || !sentenceCount) {
    return null;
  }
  const ease = 206.835 - 1.015 * (wordCount / sentenceCount) - 84.6 * (syllableCount / wordCount);
  const grade = 0.39 * (wordCount / sentenceCount) + 11.8 * (syllableCount / wordCount) - 15.59;
  const shownEase = Math.max(0, Math.min(100, Math.round(ease)));
  const shownGrade = Math.max(1, Math.round(grade));
  const age = shownGrade + 5;
  let label = 'Hard going';
  if (shownEase >= 80) label = 'Easy to read';
  else if (shownEase >= 60) label = 'Plain and clear';
  else if (shownEase >= 50) label = 'Fine for high school';
  else if (shownEase >= 30) label = 'College reading';
  const tips: string[] = [];
  if (wordCount / sentenceCount > 25) tips.push('Shorter sentences would make this easier to follow.');
  if (syllableCount / wordCount > 1.7) tips.push('A few shorter words would open it up.');
  const who =
    shownGrade >= 16
      ? 'This reads like specialist writing.'
      : `Comfortable for a reader of about ${Math.min(age, 18)} or older.`;
  return {
    words: wordCount,
    sentences: sentenceCount,
    ease: shownEase,
    grade: shownGrade,
    label,
    who,
    tip: tips[0] || 'The length of the sentences looks steady.',
  };
}
