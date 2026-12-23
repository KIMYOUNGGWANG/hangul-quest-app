// Situations for the "which speech level?" game.
// `form` is one of 'casual' | 'polite' | 'formal' | 'honorificPolite' (6 each).
// `verb` is the dictionary form of an entry in verbs.js that fits what is being said; the game conjugates it.
// Requests to someone you honor use action verbs only, never adjectives.
export const SITUATIONS = [
  // casual (반말)
  {
    id: 'text-close-friend',
    verb: '하다',
    en: 'Texting your close friend (same age)',
    form: 'casual',
    why: 'Close friends of the same age usually drop the polite ending. Using -요 with them can feel distant.',
  },
  {
    id: 'younger-sibling-hurry',
    verb: '서두르다',
    en: 'Telling your younger sibling to hurry up',
    form: 'casual',
    why: 'Family members younger than you are spoken to in casual speech.',
  },
  {
    id: 'own-child',
    verb: '배고프다',
    en: 'Asking your 7-year-old child if they are hungry',
    form: 'casual',
    why: 'Parents speak to their children in casual speech.',
  },
  {
    id: 'childhood-friend',
    verb: '놀다',
    en: 'Chatting with a friend you grew up with',
    form: 'casual',
    why: 'Long-time friends of a similar age use casual speech with each other.',
  },
  {
    id: 'partner',
    verb: '좋아하다',
    en: 'Talking to your boyfriend or girlfriend at home',
    form: 'casual',
    why: 'Most couples speak casually once they are close, especially in private.',
  },
  {
    id: 'younger-cousin',
    verb: '돕다',
    en: 'Helping your younger cousin with homework',
    form: 'casual',
    why: 'You are older and close to them, so casual speech is natural.',
  },

  // polite (해요체)
  {
    id: 'shop-clerk',
    verb: '비싸다',
    en: 'Asking a shop clerk how much something costs',
    form: 'polite',
    why: 'With strangers in everyday places, the -요 ending is the safe, normal choice.',
  },
  {
    id: 'cafe-order',
    verb: '주문하다',
    en: 'Ordering a coffee at a cafe',
    form: 'polite',
    why: 'Ordering is a short, everyday exchange with a stranger, so -요 fits.',
  },
  {
    id: 'stranger-directions',
    verb: '찾다',
    en: 'Asking a person on the street for directions',
    form: 'polite',
    why: 'You do not know them, so you use polite speech. It is friendly but respectful.',
  },
  {
    id: 'new-coworker',
    verb: '춥다',
    en: 'Making small talk with a coworker you just met (similar age)',
    form: 'polite',
    why: 'Adults who are not close yet use -요, even if they are the same age.',
  },
  {
    id: 'taxi-driver',
    verb: '가다',
    en: 'Telling a taxi driver where you want to go',
    form: 'polite',
    why: 'A quick, everyday request to a stranger uses the -요 ending.',
  },
  {
    id: 'friends-friend',
    verb: '만나다',
    en: "Meeting a friend's friend for the first time",
    form: 'polite',
    why: 'You are not close yet, so you start with -요 until you both agree to speak casually.',
  },

  // formal (합쇼체)
  {
    id: 'news-anchor',
    verb: '덥다',
    en: 'News anchor announcement',
    form: 'formal',
    why: 'News reports use the -(스)ㅂ니다 ending because they speak to the public in an official way.',
  },
  {
    id: 'job-interview',
    verb: '일하다',
    en: 'Job interview answer to the interviewer',
    form: 'formal',
    why: 'Interviews are very formal, so answers end in -(스)ㅂ니다 to sound serious and respectful.',
  },
  {
    id: 'work-presentation',
    verb: '발표하다',
    en: 'Giving a presentation at a company meeting',
    form: 'formal',
    why: 'Presentations to a group in a work setting use the formal ending.',
  },
  {
    id: 'subway-announcement',
    verb: '도착하다',
    en: 'Subway announcement about the next station',
    form: 'formal',
    why: 'Public announcements talk to everyone at once, so they use the formal ending.',
  },
  {
    id: 'military-report',
    verb: '없다',
    en: 'A soldier reporting to an officer',
    form: 'formal',
    why: 'The military requires the formal -(스)ㅂ니다 ending when speaking to superiors.',
  },
  {
    id: 'wedding-speech',
    verb: '감사하다',
    en: 'Thanking the guests in a wedding speech',
    form: 'formal',
    why: 'Speaking to an audience at a ceremony calls for the formal ending.',
  },

  // honorificPolite (-(으)세요)
  {
    id: 'grandma-dinner',
    verb: '식사하다',
    en: 'Asking your grandmother to eat dinner',
    form: 'honorificPolite',
    why: 'She is an elder in your family, so you add -시- to honor her: 할머니, 식사하세요.',
  },
  {
    id: 'boss-sit',
    verb: '앉다',
    en: 'Asking your boss to take a seat',
    form: 'honorificPolite',
    why: 'A request to someone above you raises them with -(으)세요 instead of a plain -요.',
  },
  {
    id: 'teacher-going-home',
    verb: '가다',
    en: 'Asking your teacher if she is going home now',
    form: 'honorificPolite',
    why: 'The teacher is the subject of the question, so you honor her with -(으)세요.',
  },
  {
    id: 'customer-wait',
    verb: '기다리다',
    en: 'A hotel clerk asking a guest to wait a moment',
    form: 'honorificPolite',
    why: 'Staff raise the customer with -(으)세요 to show service-level respect.',
  },
  {
    id: 'friends-parents',
    verb: '살다',
    en: "Asking your friend's father where he lives",
    form: 'honorificPolite',
    why: 'He is an older adult, so asking about him uses -(으)세요.',
  },
  {
    id: 'elderly-neighbor',
    verb: '들어오다',
    en: 'Inviting an elderly neighbor to come inside',
    form: 'honorificPolite',
    why: 'You are asking an elder to do something, so -(으)세요 is the respectful choice: 들어오세요.',
  },
];
