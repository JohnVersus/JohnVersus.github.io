export const studentTools = [
  {
    href: '/tools/photo-size',
    name: 'Shrink a photo',
    line: 'Drop it in and see the smaller size before you save.',
    group: 'form',
  },
  {
    href: '/tools/pdf-size',
    name: 'Shrink a PDF',
    line: 'Watch it page by page, then keep the smaller copy.',
    group: 'form',
  },
  {
    href: '/tools/merge-pdf',
    name: 'Join PDFs',
    line: 'Drop a few files and drag them into order.',
    group: 'form',
  },
  {
    href: '/tools/photos-to-pdf',
    name: 'Photos into a PDF',
    line: 'Line the pictures up, then make one file.',
    group: 'form',
  },
  {
    href: '/tools/gpa',
    name: 'GPA calculator',
    line: 'VIT, SRM, Anna University, and Manipal. It updates as you go.',
    group: 'marks',
  },
  {
    href: '/tools/word-counter',
    name: 'Word counter',
    line: 'Words, sentences, and how long it takes to read aloud.',
    group: 'marks',
  },
  {
    href: '/tools/citation',
    name: 'Make a citation',
    line: 'APA and MLA, written while you fill the form.',
    group: 'marks',
  },
  {
    href: '/tools/qr-code',
    name: 'QR code',
    line: 'A code appears as you type, ready to save.',
    group: 'study',
  },
  {
    href: '/tools/flashcards',
    name: 'Flashcards',
    line: 'Flip them, and mark the ones you know.',
    group: 'study',
  },
  {
    href: '/tools/study-timer',
    name: 'Study timer',
    line: 'A quiet ring for 25 minutes, then a short break.',
    group: 'study',
  },
] as const;

export const toolGroups = [
  {
    id: 'form',
    title: 'For the form',
    line: 'Pictures and PDFs a college portal will take.',
  },
  {
    id: 'marks',
    title: 'Marks and writing',
    line: 'GPA, an essay, and the citation a teacher asked for.',
  },
  {
    id: 'study',
    title: 'Study',
    line: 'Cards, a timer, and a code for a class link.',
  },
] as const;

export type StudentTool = (typeof studentTools)[number];
