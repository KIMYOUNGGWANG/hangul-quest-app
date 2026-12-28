// Sentences to say aloud, written for this app. Five sets of six; a round is one set.
// How each is really said is worked out by the sound rules in engine/pronounce.js, never typed here.
export const SETS = [
  {
    id: 'greet',
    title: 'Greetings',
    ko: '인사',
    lines: [
      { ko: '안녕하세요', en: 'Hello.' },
      { ko: '감사합니다', en: 'Thank you.' },
      { ko: '만나서 반가워요', en: 'Nice to meet you.' },
      { ko: '잘 지냈어요', en: 'I have been well.' },
      { ko: '죄송합니다', en: 'I am sorry.' },
      { ko: '안녕히 가세요', en: 'Goodbye (to someone leaving).' },
    ],
  },
  {
    id: 'me',
    title: 'About me',
    ko: '저는',
    lines: [
      { ko: '저는 학생이에요', en: 'I am a student.' },
      { ko: '한국어를 배워요', en: 'I am learning Korean.' },
      { ko: '미국에서 왔어요', en: 'I came from the United States.' },
      { ko: '제 이름은 민수예요', en: 'My name is Minsu.' },
      { ko: '서울에 살아요', en: 'I live in Seoul.' },
      { ko: '스무 살이에요', en: 'I am twenty years old.' },
    ],
  },
  {
    id: 'shop',
    title: 'Shops and restaurants',
    ko: '주세요',
    lines: [
      { ko: '이거 주세요', en: 'This one, please.' },
      { ko: '얼마예요', en: 'How much is it?' },
      { ko: '맛있어요', en: 'It is delicious.' },
      { ko: '물 좀 주세요', en: 'Some water, please.' },
      { ko: '카드로 할게요', en: 'I will pay by card.' },
      { ko: '포장해 주세요', en: 'To go, please.' },
    ],
  },
  {
    id: 'meet',
    title: 'Places and plans',
    ko: '어디예요',
    lines: [
      { ko: '화장실이 어디예요', en: 'Where is the restroom?' },
      { ko: '여기에서 멀어요', en: 'Is it far from here?' },
      { ko: '내일 만나요', en: 'See you tomorrow.' },
      { ko: '몇 시에 볼까요', en: 'What time shall we meet?' },
      { ko: '조금 늦어요', en: 'I am a little late.' },
      { ko: '카페에서 봐요', en: 'See you at the cafe.' },
    ],
  },
  {
    id: 'sounds',
    title: 'Sounds that change',
    ko: '같이 가요',
    lines: [
      { ko: '같이 가요', en: 'Let us go together.' },
      { ko: '좋아요', en: 'Good. / I like it.' },
      { ko: '못 해요', en: 'I cannot do it.' },
      { ko: '괜찮아요', en: 'It is okay.' },
      { ko: '축하해요', en: 'Congratulations.' },
      { ko: '밥 먹었어요', en: 'Have you eaten? / I have eaten.' },
    ],
  },
];
