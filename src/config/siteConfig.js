// ============================================================
// HINTLIFY STUDY — SITE CONFIGURATION
// Edit the text below to customize the app without touching
// any component logic.
// ============================================================

export const siteConfig = {
  appName: 'Hintlify Study',
  shortName: 'Hintlify',
  tagline: 'A 100% free AI learning platform — homework help and practice exams, powered straight in your browser.',
  freeBadge: '100% Free • Hint-Only',

  privacyNote: 'Everything stays on your device — no accounts, no tracking, no data stored.',

  homework: {
    headline: 'Stuck on homework? Let’s solve it together.',
    subheadline: 'I won’t give away the answer—I’ll guide you step by step until you get it.',
    inputPlaceholder: 'Paste your homework question or type your attempt here...',
    typingLabel: 'Thinking of a helpful hint...',
    footerNote: 'Hintlify guides your thinking—always double-check your final work.',
    charLimit: 1500,
  },

  exam: {
    title: 'Exam Practice',
    subtitle: 'Build a custom practice test on any topic — or quiz yourself on your own class notes.',
    notesLabel: 'Topic or Study Notes',
    notesPlaceholder: 'e.g. “Quadratic equations”, “Photosynthesis”, “Finnish history” — or paste your class notes / vocabulary list here',
    topicLabel: 'Topic',
    notesOptionLabel: 'My own notes / list',
    generatingLabel: 'Building your custom practice test...',
    questionTypes: [
      { id: 'mcq', label: 'Multiple Choice', desc: '4 options per question' },
      { id: 'short', label: 'Short Answer', desc: 'Type your answer in words' },
      { id: 'mixed', label: 'Mixed Exam', desc: 'A blend of both styles' },
    ],
    difficulties: [
      { id: 'easy', label: 'Warm-Up', desc: 'Easy confidence builders' },
      { id: 'medium', label: 'Exam Standard', desc: 'Real exam-level questions' },
      { id: 'hard', label: 'Challenge', desc: 'Push yourself further' },
    ],
    counts: new Array(3, 5, 8),
    needHint: 'Need a Hint?',
    hideHint: 'Hide Hint',
    submit: 'Submit & Grade Exam',
    generatingGrades: 'Grading your short answers...',
    practiceInHelper: 'Practice this in Homework Helper',
    newQuestions: 'Generate New Questions',
    backToSetup: 'Back to Setup',
  },

  authBanner:
    'Please complete the free Puter popup when prompted—it’s 100% free, requires no credit card, and powers the AI tutor.',

  theme: {
    pageBg: '#F8FAFC', // soft warm off-white page background
    surface: '#FFFFFF', // crisp white cards
    border: '#E2E8F0', // subtle slate borders
    text: '#0F172A', // deep slate text
    primary: '#4F46E5', // calm indigo
    accent: '#0D9488', // emerald/teal accents
  },

  // Language toggle: instructs the AI which language to reply in.
  // "en" = English, "fi" = Finnish (Suomi).
  languages: [
    { id: 'en', label: 'English', aiName: 'English' },
    { id: 'fi', label: 'Suomi', aiName: 'Finnish (Suomi)' },
  ],

  subjects: [
    { id: 'math', label: 'Math', icon: 'calculator' },
    { id: 'science', label: 'Science (Physics / Chemistry / Biology)', labelShort: 'Science', icon: 'flask' },
    { id: 'english', label: 'English & Literature', labelShort: 'English & Lit', icon: 'pen' },
    { id: 'history', label: 'History & Civics', labelShort: 'History', icon: 'landmark' },
    { id: 'languages', label: 'Languages', icon: 'globe' },
    { id: 'cs', label: 'Computer Science', labelShort: 'CS', icon: 'code' },
    { id: 'general', label: 'General', icon: 'sparkles' },
  ],

  gradeLevels: [
    { id: 'elementary', label: 'Elementary', ages: 'Ages 6–10' },
    { id: 'middle', label: 'Middle School', ages: 'Ages 11–14' },
    { id: 'high', label: 'High School / Lukio', ages: 'Ages 15–18' },
    { id: 'university', label: 'University Intro', ages: 'Intro level' },
  ],

  starterCards: [
    {
      id: 'math',
      subject: 'math',
      icon: 'calculator',
      title: 'Math',
      prompt: 'Help me solve 3x + 7 = 22',
      color: 'indigo',
    },
    {
      id: 'science',
      subject: 'science',
      icon: 'flask',
      title: 'Science',
      prompt: 'Why do seasons change on Earth?',
      color: 'teal',
    },
    {
      id: 'writing',
      subject: 'english',
      icon: 'pen',
      title: 'Writing',
      prompt: 'How do I write a strong thesis statement about renewable energy?',
      color: 'amber',
    },
    {
      id: 'check',
      subject: 'math',
      icon: 'check',
      title: 'Check Work',
      prompt: 'I got x = 4 for 2x - 3 = 7. Can you check my steps?',
      color: 'rose',
    },
  ],

  quickActions: [
    { id: 'smaller', text: '💡 Smaller hint' },
    { id: 'check', text: '🔍 Check my step' },
    { id: 'rule', text: '📖 Explain the rule' },
    { id: 'break', text: '🧩 Break into steps' },
  ],
};

export default siteConfig;
