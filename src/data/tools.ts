export const toolGroups = [
  {
    id: 'form',
    title: 'For the form',
    line: 'Pictures and PDFs a college portal will take.',
  },
  {
    id: 'marks',
    title: 'Marks and writing',
    line: 'GPA, an essay, and how hard it is to read.',
  },
  {
    id: 'study',
    title: 'Study',
    line: 'A code, a deck of cards, and one quiet block of time.',
  },
] as const;

export const studentTools = [
  {
    href: '/tools/photo-size/',
    name: 'Shrink a photo',
    line: 'Paste it in and see the smaller copy beside the original.',
    group: 'form',
    icon: 'photo',
    documentTitle: 'Shrink a photo to 50KB or 100KB — John Versus',
    description:
      'Make a college form photo fit under 50KB, 100KB, or any size you type. Paste, drop, or choose a picture. It stays on your phone.',
  },
  {
    href: '/tools/pdf-size/',
    name: 'Shrink a PDF',
    line: 'Smaller file, with the words kept sharp.',
    group: 'form',
    icon: 'pdf',
    documentTitle: 'Shrink a PDF and keep the words sharp — John Versus',
    description:
      'Make a PDF smaller without turning the writing into a blur. You can see the first page before you save it. The file stays on your device.',
  },
  {
    href: '/tools/merge-pdf/',
    name: 'Join PDFs',
    line: 'Drop a few files and put them in order.',
    group: 'form',
    icon: 'merge',
    documentTitle: 'Join PDFs in the order you want — John Versus',
    description:
      'Join several PDFs into one file. Drag the order, then preview the first page. Locked files need a password first. Nothing is uploaded.',
  },
  {
    href: '/tools/photos-to-pdf/',
    name: 'Photos into a PDF',
    line: 'Line the pictures up, one to a page.',
    group: 'form',
    icon: 'stack',
    documentTitle: 'Turn photos into a PDF — John Versus',
    description:
      'Paste or drop photos and turn them into one PDF, one picture to a page. Set the order before you save. Nothing is uploaded.',
  },
  {
    href: '/tools/gpa/',
    name: 'GPA calculator',
    line: 'VIT, SRM, Anna University, and Manipal.',
    group: 'marks',
    icon: 'gpa',
    documentTitle: 'GPA calculator for VIT, SRM, Anna University, and Manipal — John Versus',
    description:
      'Work out your GPA for VIT, SRM, Anna University, and Manipal. The number updates as you add each course. Grade letters change, so treat it as a guide.',
  },
  {
    href: '/tools/word-counter/',
    name: 'Word counter',
    line: 'Words, sentences, and how long it takes to say.',
    group: 'marks',
    icon: 'words',
    documentTitle: 'Word counter for essays — John Versus',
    description:
      'Count words, sentences, and characters as you type or paste. See how long the passage takes to read and to say aloud. Nothing is sent away.',
  },
  {
    href: '/tools/citation/',
    name: 'Make a citation',
    line: 'APA and MLA, while you type.',
    group: 'marks',
    icon: 'cite',
    documentTitle: 'APA and MLA citation maker — John Versus',
    description:
      'Make an APA citation and an MLA citation for a book or a webpage. The lines appear while you type, ready to copy.',
  },
  {
    href: '/tools/readability/',
    name: 'Readability',
    line: 'How hard the writing is, and who it suits.',
    group: 'marks',
    icon: 'read',
    documentTitle: 'Readability score and reading age — John Versus',
    description:
      'Paste an essay and see how easy it is to read, with a rough age it suits. The check uses a standard reading-ease score and stays on your device.',
  },
  {
    href: '/tools/qr-code/',
    name: 'QR code',
    line: 'A link, a phone, an email, Wi-Fi, or a note.',
    group: 'study',
    icon: 'qr',
    documentTitle: 'QR code for a link, phone, email, or Wi-Fi — John Versus',
    description:
      'Make a QR code for a link, a note, a phone number, an email, or a Wi-Fi login. Add a small picture in the middle and save it.',
  },
  {
    href: '/tools/flashcards/',
    name: 'Flashcards',
    line: 'Ready decks for exams, or your own cards.',
    group: 'study',
    icon: 'cards',
    documentTitle: 'Flashcards for exam revision — John Versus',
    description:
      'Revise with ready decks for mixed-up words and exam instructions, or add your own cards. They stay in this browser.',
  },
  {
    href: '/tools/study-timer/',
    name: 'Study timer',
    line: 'One chapter, twenty-five quiet minutes.',
    group: 'study',
    icon: 'timer',
    documentTitle: 'Study timer for one quiet block — John Versus',
    description:
      'Set aside 25 minutes for one chapter or one assignment, then take a short break. The timer stays on this page.',
  },
] as const;

export type StudentTool = (typeof studentTools)[number];
export type ToolIcon = StudentTool['icon'] | 'about';
