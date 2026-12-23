// Verbs and adjectives for conjugation practice.
// `irregular` marks only the irregular sets the engine cannot detect on its own:
// 'ㅂ' | 'ㄷ' | 'ㅅ' | 'ㅎ' | '르'. Regular verbs (including ㄹ-stems, 으-drop and 하다) use null.
export const VERBS = [
  // Regular, stem ends in a consonant
  { dict: '먹다', en: 'to eat', irregular: null },
  { dict: '읽다', en: 'to read', irregular: null },
  { dict: '앉다', en: 'to sit', irregular: null },
  { dict: '찾다', en: 'to look for, to find', irregular: null },
  { dict: '있다', en: 'to have, to be (somewhere)', irregular: null },
  { dict: '없다', en: 'to not have, to not be there', irregular: null },
  { dict: '많다', en: 'to be many, to be a lot', irregular: null },
  { dict: '작다', en: 'to be small', irregular: null },
  { dict: '괜찮다', en: 'to be okay', irregular: null },
  // Look-alikes that are REGULAR
  { dict: '잡다', en: 'to catch, to hold', irregular: null },
  { dict: '입다', en: 'to wear (clothes)', irregular: null },
  { dict: '좁다', en: 'to be narrow', irregular: null },
  { dict: '받다', en: 'to receive', irregular: null },
  { dict: '닫다', en: 'to close', irregular: null },
  { dict: '씻다', en: 'to wash', irregular: null },
  { dict: '웃다', en: 'to laugh, to smile', irregular: null },
  { dict: '좋다', en: 'to be good', irregular: null },
  { dict: '넣다', en: 'to put in', irregular: null },

  // Regular, stem ends in a vowel
  { dict: '가다', en: 'to go', irregular: null },
  { dict: '오다', en: 'to come', irregular: null },
  { dict: '보다', en: 'to see, to watch', irregular: null },
  { dict: '마시다', en: 'to drink', irregular: null },
  { dict: '사다', en: 'to buy', irregular: null },
  { dict: '자다', en: 'to sleep', irregular: null },
  { dict: '만나다', en: 'to meet', irregular: null },
  { dict: '기다리다', en: 'to wait', irregular: null },
  { dict: '배우다', en: 'to learn', irregular: null },
  { dict: '주다', en: 'to give', irregular: null },
  { dict: '비싸다', en: 'to be expensive', irregular: null },
  { dict: '가르치다', en: 'to teach', irregular: null },
  { dict: '들어오다', en: 'to come in', irregular: null },

  // 하다 verbs
  { dict: '하다', en: 'to do', irregular: null },
  { dict: '공부하다', en: 'to study', irregular: null },
  { dict: '일하다', en: 'to work', irregular: null },
  { dict: '좋아하다', en: 'to like', irregular: null },
  { dict: '운동하다', en: 'to exercise', irregular: null },
  { dict: '피곤하다', en: 'to be tired', irregular: null },
  { dict: '주문하다', en: 'to order', irregular: null },
  { dict: '도착하다', en: 'to arrive', irregular: null },
  { dict: '발표하다', en: 'to give a presentation', irregular: null },
  { dict: '감사하다', en: 'to thank, to be grateful', irregular: null },
  { dict: '식사하다', en: 'to have a meal', irregular: null },
  { dict: '시작하다', en: 'to start', irregular: null },
  { dict: '환영하다', en: 'to welcome', irregular: null },
  { dict: '사과하다', en: 'to apologize', irregular: null },
  { dict: '약속하다', en: 'to promise', irregular: null },

  // ㄹ-stems (ㄹ drops before ㄴ, ㅂ, ㅅ)
  { dict: '살다', en: 'to live', irregular: null },
  { dict: '알다', en: 'to know', irregular: null },
  { dict: '만들다', en: 'to make', irregular: null },
  { dict: '놀다', en: 'to play, to hang out', irregular: null },
  { dict: '열다', en: 'to open', irregular: null },
  { dict: '길다', en: 'to be long', irregular: null },
  { dict: '멀다', en: 'to be far', irregular: null },

  // 으-drop
  { dict: '쓰다', en: 'to write, to use', irregular: null },
  { dict: '크다', en: 'to be big', irregular: null },
  { dict: '바쁘다', en: 'to be busy', irregular: null },
  { dict: '아프다', en: 'to be sick, to hurt', irregular: null },
  { dict: '예쁘다', en: 'to be pretty', irregular: null },
  { dict: '따르다', en: 'to follow, to pour', irregular: null },
  { dict: '배고프다', en: 'to be hungry', irregular: null },

  // ㅂ irregular
  { dict: '돕다', en: 'to help', irregular: 'ㅂ' },
  { dict: '덥다', en: 'to be hot (weather)', irregular: 'ㅂ' },
  { dict: '춥다', en: 'to be cold (weather)', irregular: 'ㅂ' },
  { dict: '쉽다', en: 'to be easy', irregular: 'ㅂ' },
  { dict: '어렵다', en: 'to be difficult', irregular: 'ㅂ' },
  { dict: '가깝다', en: 'to be close, to be near', irregular: 'ㅂ' },
  { dict: '맵다', en: 'to be spicy', irregular: 'ㅂ' },
  { dict: '귀엽다', en: 'to be cute', irregular: 'ㅂ' },

  // ㄷ irregular
  { dict: '듣다', en: 'to listen, to hear', irregular: 'ㄷ' },
  { dict: '걷다', en: 'to walk', irregular: 'ㄷ' },
  { dict: '묻다', en: 'to ask', irregular: 'ㄷ' },

  // ㅅ irregular
  { dict: '낫다', en: 'to get better, to recover', irregular: 'ㅅ' },
  { dict: '짓다', en: 'to build, to make (a name, rice)', irregular: 'ㅅ' },
  { dict: '붓다', en: 'to pour; to swell', irregular: 'ㅅ' },

  // 르 irregular
  { dict: '모르다', en: 'to not know', irregular: '르' },
  { dict: '부르다', en: 'to call, to sing', irregular: '르' },
  { dict: '빠르다', en: 'to be fast', irregular: '르' },
  { dict: '다르다', en: 'to be different', irregular: '르' },
  { dict: '고르다', en: 'to choose', irregular: '르' },
  { dict: '서두르다', en: 'to hurry', irregular: '르' },

  // ㅎ irregular
  { dict: '이렇다', en: 'to be like this', irregular: 'ㅎ' },
  { dict: '그렇다', en: 'to be like that', irregular: 'ㅎ' },
  { dict: '빨갛다', en: 'to be red', irregular: 'ㅎ' },
  { dict: '하얗다', en: 'to be white', irregular: 'ㅎ' },
  { dict: '노랗다', en: 'to be yellow', irregular: 'ㅎ' },
];
