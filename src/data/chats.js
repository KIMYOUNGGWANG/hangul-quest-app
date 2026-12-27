// People who write to you. `level` is how to answer them. `reactions` is what they say when the reply is too casual, too plain or too stiff.
export const PEOPLE = {
  friend: {
    name: '지수',
    about: 'your close friend, same age',
    level: 'casual',
    reactions: {
      polite: { ko: '왜 갑자기 존댓말이야? ㅋㅋ', en: 'Why so polite all of a sudden? lol', why: 'With a close friend your age, -요 sounds distant. Drop it.' },
      respectful: { ko: '야, 나 네 친구야 ㅋㅋ', en: 'Hey, I am your friend lol', why: 'This is how you speak to a boss or in a speech. Between close friends it sounds like a joke.' },
    },
  },
  brother: {
    name: '민준',
    about: 'your little brother',
    level: 'casual',
    reactions: {
      polite: { ko: '왜 그래? 무서워 ㅋㅋ', en: 'What is wrong? You are scaring me lol', why: 'Younger family members get casual speech, without -요.' },
      respectful: { ko: '나한테 화났어?', en: 'Are you mad at me?', why: 'Suddenly speaking formally to a younger sibling can sound cold or angry.' },
    },
  },
  neighbor: {
    name: '수진 씨',
    about: 'your new neighbor, an adult you just met',
    level: 'polite',
    reactions: {
      casual: { ko: '어... 저 아세요?', en: 'Um... do I know you?', why: 'Adults who just met use -요 with each other, whatever their age.' },
    },
  },
  grandma: {
    name: '할머니',
    about: 'your grandmother',
    level: 'respectful',
    reactions: {
      casual: { ko: '할머니한테는 높임말을 써야지~', en: 'You should use respectful words with Grandma~', why: 'Some families speak casually with grandparents, but respectful speech is the safe choice.' },
      polite: { ko: '그래그래. 그런데 높임말도 배우자~', en: 'Yes, yes. But let us learn respectful words too~', why: '-요 is polite, but when the sentence is about her, the verb needs a respectful form such as -(으)세요 or 주무세요.' },
    },
  },
  boss: {
    name: '박 부장님',
    about: 'your manager at work',
    level: 'respectful',
    reactions: {
      casual: { ko: '지금 저한테 반말했어요?', en: 'Did you just speak casually to me?', why: 'Casual speech to a manager is rude, even in a short message.' },
      polite: { ko: '음... 네, 그래요.', en: 'Hmm... all right.', why: '-요 is not rude, but -습니다 is the better fit in a work message to a manager.' },
    },
  },
  professor: {
    name: '김 교수님',
    about: 'your professor',
    level: 'respectful',
    reactions: {
      casual: { ko: '혹시 친구한테 보내려던 거예요?', en: 'Was this meant for a friend?', why: 'Casual speech to a professor is rude, even in a short message.' },
      polite: { ko: '네, 그래요.', en: 'All right.', why: 'This is polite, but a professor gets a more respectful form: 감사합니다, or -(으)세요 when you ask about them.' },
    },
  },
};

// `replies` say the same thing (`en`) at each level. `off` has the right level but does not answer the message.
export const CHATS = [
  { id: 'where', from: 'friend', ko: '야, 지금 어디야?', gloss: 'Hey, where are you now?', en: 'I am at home.', replies: { casual: '집이야', polite: '집이에요', respectful: '집입니다' }, off: { ko: '응, 맛있어', en: 'Yes, it is tasty.' } },
  { id: 'movie', from: 'friend', ko: '주말에 영화 볼래?', gloss: 'Want to see a movie this weekend?', en: 'Yes, sounds good!', replies: { casual: '응, 좋아!', polite: '네, 좋아요!', respectful: '네, 좋습니다!' }, off: { ko: '아니, 안 추워', en: 'No, I am not cold.' } },
  { id: 'passed', from: 'friend', ko: '나 시험 붙었어!!', gloss: 'I passed the exam!!', en: 'Congratulations!', replies: { casual: '축하해!', polite: '축하해요!', respectful: '축하드립니다!' }, off: { ko: '괜찮아, 다음에 잘하면 돼', en: 'It is okay, you will do better next time.' } },
  { id: 'late', from: 'friend', ko: '미안, 나 좀 늦어 ㅠㅠ', gloss: 'Sorry, I am running a bit late.', en: 'It is okay, take your time.', replies: { casual: '괜찮아, 천천히 와', polite: '괜찮아요, 천천히 와요', respectful: '괜찮습니다, 천천히 오세요' }, off: { ko: '응, 벌써 먹었어', en: 'Yes, I already ate.' } },
  { id: 'charger', from: 'brother', ko: '내 충전기 봤어?', gloss: 'Have you seen my charger?', en: 'It is on the desk.', replies: { casual: '책상 위에 있어', polite: '책상 위에 있어요', respectful: '책상 위에 있습니다' }, off: { ko: '내일 비 와', en: 'It will rain tomorrow.' } },
  { id: 'dinner', from: 'brother', ko: '저녁 뭐 먹을 거야?', gloss: 'What are you having for dinner?', en: 'I am going to have ramyeon.', replies: { casual: '라면 먹을 거야', polite: '라면 먹을 거예요', respectful: '라면 먹을 겁니다' }, off: { ko: '아홉 시에 일어났어', en: 'I got up at nine.' } },
  { id: 'moved', from: 'neighbor', ko: '안녕하세요! 어제 이사 왔어요.', gloss: 'Hello! I moved in yesterday.', en: 'Nice to meet you!', replies: { casual: '반가워!', polite: '반가워요!' }, off: { ko: '네, 잘 먹었어요', en: 'Yes, I enjoyed the meal.' } },
  { id: 'umbrella', from: 'neighbor', ko: '혹시 우산 두 개 있어요?', gloss: 'Do you happen to have two umbrellas?', en: 'Yes, I will lend you one.', replies: { casual: '응, 하나 빌려줄게', polite: '네, 하나 빌려드릴게요' }, off: { ko: '아니요, 안 매워요', en: 'No, it is not spicy.' } },
  { id: 'restaurant', from: 'neighbor', ko: '이 근처에 맛있는 식당 있어요?', gloss: 'Is there a good restaurant near here?', en: 'The gimbap place next door is good.', replies: { casual: '옆에 김밥집 맛있어', polite: '옆에 김밥집이 맛있어요' }, off: { ko: '저는 세 시에 끝나요', en: 'I finish at three.' } },
  { id: 'weekend', from: 'neighbor', ko: '주말 잘 보냈어요?', gloss: 'Did you have a good weekend?', en: 'Yes, I rested at home.', replies: { casual: '응, 집에서 쉬었어', polite: '네, 집에서 쉬었어요' }, off: { ko: '네, 왼쪽으로 가세요', en: 'Yes, go left.' } },
  { id: 'eaten', from: 'grandma', ko: '밥은 먹었니?', gloss: 'Have you eaten?', en: 'Yes. Have you eaten, Grandma?', replies: { casual: '응. 할머니는 밥 먹었어?', polite: '네. 할머니는 밥 먹었어요?', respectful: '네. 할머니는 식사하셨어요?' }, off: { ko: '네. 할머니, 생신 축하드려요!', en: 'Yes. Happy birthday, Grandma!' } },
  { id: 'bedtime', from: 'grandma', ko: '할머니는 이제 잔다.', gloss: 'Grandma is going to bed now.', en: 'Good night.', replies: { casual: '잘 자', polite: '잘 자요', respectful: '안녕히 주무세요' }, off: { ko: '안녕히 다녀오세요', en: 'Have a good day out.' } },
  { id: 'back-pain', from: 'grandma', ko: '요즘 허리가 아프구나.', gloss: 'My back hurts these days.', en: 'Does it hurt a lot?', replies: { casual: '많이 아파?', polite: '많이 아파요?', respectful: '많이 아프세요?' }, off: { ko: '맛있게 드세요', en: 'Enjoy your meal.' } },
  { id: 'materials', from: 'boss', ko: '내일 회의 자료 좀 부탁해요.', gloss: 'Please prepare the material for tomorrow’s meeting.', en: 'Yes, understood.', replies: { casual: '응, 알았어', polite: '네, 알았어요', respectful: '네, 알겠습니다' }, off: { ko: '네, 잘 먹겠습니다', en: 'Thank you for the meal.' } },
  { id: 'go-home', from: 'boss', ko: '오늘 수고했어요. 먼저 들어가요.', gloss: 'Good work today. You can go home first.', en: 'See you tomorrow.', replies: { casual: '내일 봐', polite: '내일 봐요', respectful: '내일 뵙겠습니다' }, off: { ko: '처음 뵙겠습니다', en: 'How do you do? (first meeting)' } },
  { id: 'arrive', from: 'boss', ko: '언제쯤 도착해요?', gloss: 'About when will you arrive?', en: 'I will arrive in 10 minutes.', replies: { casual: '10분 뒤에 도착해', polite: '10분 뒤에 도착해요', respectful: '10분 뒤에 도착합니다' }, off: { ko: '커피로 하겠습니다', en: 'I will have coffee.' } },
  { id: 'assignment', from: 'professor', ko: '과제 잘 받았어요.', gloss: 'I got your assignment.', en: 'Thank you.', replies: { casual: '고마워', polite: '고마워요', respectful: '감사합니다' }, off: { ko: '여기서 내리겠습니다', en: 'I will get off here.' } },
  { id: 'question', from: 'professor', ko: '질문 있으면 연락하세요.', gloss: 'Contact me if you have questions.', en: 'Do you have time tomorrow?', replies: { casual: '내일 시간 있어?', polite: '내일 시간 있어요?', respectful: '내일 시간 있으세요?' }, off: { ko: '이거 얼마입니까?', en: 'How much is this?' } },
];
