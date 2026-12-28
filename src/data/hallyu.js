// The Hallyu alley: words and lines for people who came to Korean through music and dramas.
// Nothing here is taken from a song, a show or a real person: the words are common ones, the sentences and tickets are made up.

// Fan words everybody uses.
export const FAN_WORDS = [
  { word: '최애', en: 'your favourite one (your “bias”)' },
  { word: '컴백', en: 'comeback: a new release' },
  { word: '본방', en: 'watching a show when it first airs' },
  { word: '응원봉', en: 'light stick' },
  { word: '떼창', en: 'the whole crowd singing along' },
  { word: '막내', en: 'the youngest of the group' },
  { word: '입덕', en: 'becoming a fan' },
  { word: '덕질', en: 'fan activities, being a fan' },
  { word: '팬미팅', en: 'fan meeting' },
  { word: '직캠', en: 'fancam: a video of one performer' },
  { word: '앙코르', en: 'encore' },
  { word: '무대', en: 'stage, a performance' },
];

// What to call someone. `who` is the scene, `answer` the title, `others` two wrong titles, `why` the rule.
export const TITLES = [
  { id: 'oppa', who: 'A woman talks to her older brother.', answer: '오빠', others: ['형', '동생'], why: '오빠 is what a woman calls an older brother or an older man she is close to.' },
  { id: 'eonni', who: 'A woman talks to her older sister.', answer: '언니', others: ['누나', '후배'], why: '언니 is what a woman calls an older sister or an older woman she is close to.' },
  { id: 'hyeong', who: 'A man talks to his older brother.', answer: '형', others: ['오빠', '막내'], why: '형 is what a man calls an older brother or an older man he is close to.' },
  { id: 'nuna', who: 'A man talks to his older sister.', answer: '누나', others: ['언니', '선배'], why: '누나 is what a man calls an older sister or an older woman he is close to.' },
  { id: 'seonbae', who: 'A new singer greets someone who started years earlier.', answer: '선배', others: ['후배', '동생'], why: '선배 is someone who entered the same school, company or field before you. Add 님 to be respectful: 선배님.' },
  { id: 'hubae', who: 'A singer talks about someone who started years after them.', answer: '후배', others: ['선배', '언니'], why: '후배 is someone who entered after you. You talk about a 후배, but usually call them by name.' },
  { id: 'maknae', who: 'The members talk about the youngest of the group.', answer: '막내', others: ['선배', '형'], why: '막내 is the youngest of a family or a group.' },
  { id: 'dongsaeng', who: 'Someone talks about their younger brother or sister.', answer: '동생', others: ['형', '선배'], why: '동생 is a younger brother or sister. You call a 동생 by name.' },
  { id: 'club-eonni', who: 'A woman talks to an older woman from her dance club. They are close.', answer: '언니', others: ['누나', '오빠'], why: 'It does not have to be family. A woman calls a close older woman 언니.' },
  { id: 'fan-oppa', who: 'A woman cheers for an older male singer.', answer: '오빠', others: ['누나', '후배'], why: 'Women fans call an older male star 오빠. Many say it whatever the real ages are.' },
];

// Short everyday lines you hear all the time in dramas. All are casual speech; `polite` is what to say to a stranger.
export const DRAMA_LINES = [
  { id: 'okay', ko: '괜찮아?', en: 'Are you okay?', scene: 'Your friend trips and falls.', polite: '괜찮아요?' },
  { id: 'stay', ko: '가지 마', en: 'Do not go.', scene: 'Someone is leaving and you want them to stay.', polite: '가지 마세요' },
  { id: 'what', ko: '뭐라고?', en: 'What did you say?', scene: 'You cannot believe what you just heard.', polite: '뭐라고요?' },
  { id: 'really', ko: '진짜?', en: 'Really?', scene: 'A friend says they won first prize.', polite: '진짜요?' },
  { id: 'oh-no', ko: '어떡해', en: 'Oh no, what do I do?', scene: 'You dropped your phone into water.', polite: '어떡해요' },
  { id: 'sorry', ko: '미안해', en: 'I am sorry.', scene: 'You are late to meet a friend.', polite: '미안해요' },
  { id: 'miss', ko: '보고 싶어', en: 'I miss you.', scene: 'You are on the phone with someone far away.', polite: '보고 싶어요' },
  { id: 'night', ko: '잘 자', en: 'Sleep well.', scene: 'It is late and you end the call.', polite: '잘 자요' },
  { id: 'hungry', ko: '배고파', en: 'I am hungry.', scene: 'You have not eaten all day.', polite: '배고파요' },
  { id: 'love', ko: '사랑해', en: 'I love you.', scene: 'You tell someone how you feel.', polite: '사랑해요' },
  { id: 'stop', ko: '하지 마', en: 'Stop it. Do not do that.', scene: 'Your friend keeps teasing you.', polite: '하지 마세요' },
  { id: 'wait', ko: '잠깐만', en: 'Wait a moment.', scene: 'Someone is walking off and you need one more minute.', polite: '잠깐만요' },
];

// One-line cheers to build, in the notation of sentences.js: [English, Korean, wrong blocks with the reason].
export const CHEER_LIST = [
  ['I will always cheer for you.', '저는 항상 응원할게요', { 저은: 'batchim' }],
  ['The stage today was really cool.', '오늘 무대가 정말+멋있었어요', { 무대를: 'subject' }],
  ['I like this song the most.', '저는 이+노래를 제일+좋아해요', { 노래을: 'batchim', 노래가: 'object' }],
  ['Please come to our country, too.', '우리+나라에도 꼭 와+주세요', { 나라에서도: 'place' }],
  ['I study Korean because of the songs.', '저는 노래+때문에 한국어를 공부해요', { 한국어을: 'batchim', 한국어가: 'object' }],
  ['I watched the concert with a friend.', '저는 친구와 콘서트를 봤어요', { 친구과: 'batchim', 콘서트가: 'object' }],
  ['I listen to this album every day.', '저는 매일 이+앨범을 들어요', { 앨범를: 'batchim', 앨범이: 'object' }],
  ['I am waiting for the comeback.', '저는 컴백을 기다려요', { 컴백를: 'batchim', 컴백이: 'object' }],
  ['Your voice is really good.', '목소리가 정말+좋아요', { 목소리를: 'subject' }],
  ['I bought a light stick yesterday.', '저는 어제 응원봉을 샀어요', { 응원봉를: 'batchim', 응원봉이: 'object' }],
];

export const CHEERS = CHEER_LIST.map(([en, ko, traps]) => {
  const parts = ko.split(' ').map((part) => part.split('+'));
  return { en, parts, blocks: parts.flat(), text: parts.flat().join(' '), traps };
});

// Made-up tickets. `rows` are [label, label in English, what is printed, what it means].
// `quiz` is [question, index of the row that answers it, right answer, wrong, wrong].
export const TICKETS = [
  {
    id: 'starlight',
    title: '별빛 콘서트',
    en: 'Starlight Concert',
    rows: [
      ['날짜', 'Date', '5월 17일 토요일', 'Saturday, May 17'],
      ['시간', 'Time', '오후 7시', '7 p.m.'],
      ['장소', 'Place', '한강 홀', 'Hangang Hall'],
      ['좌석', 'Seat', '3층 12열 7번', 'Floor 3, row 12, seat 7'],
      ['가격', 'Price', '88,000원', '88,000 won'],
    ],
    quiz: [
      ['When does it start?', 1, '7 p.m.', '7 a.m.', '5 p.m.'],
      ['Which floor is the seat on?', 3, 'The 3rd floor', 'The 12th floor', 'The 7th floor'],
      ['Which row is the seat in?', 3, 'Row 12', 'Row 3', 'Row 7'],
      ['What day is the concert?', 0, 'Saturday', 'Sunday', 'Friday'],
    ],
  },
  {
    id: 'spring-night',
    title: '봄밤 팬미팅',
    en: 'Spring Night Fan Meeting',
    rows: [
      ['날짜', 'Date', '3월 9일 일요일', 'Sunday, March 9'],
      ['입장', 'Doors open', '오후 1시', '1 p.m.'],
      ['시작', 'Start', '오후 2시', '2 p.m.'],
      ['장소', 'Place', '달빛 극장', 'Dalbit Theater'],
      ['좌석', 'Seat', '1층 4열 15번', 'Floor 1, row 4, seat 15'],
      ['가격', 'Price', '55,000원', '55,000 won'],
    ],
    quiz: [
      ['When can you go in?', 1, '1 p.m.', '2 p.m.', '9 a.m.'],
      ['How much is the ticket?', 5, '55,000 won', '5,500 won', '550,000 won'],
      ['What kind of event is it?', null, 'A fan meeting', 'A concert', 'A musical'],
    ],
  },
  {
    id: 'first-snow',
    title: '첫눈 콘서트',
    en: 'First Snow Concert',
    rows: [
      ['날짜', 'Date', '12월 24일 수요일', 'Wednesday, December 24'],
      ['시간', 'Time', '오후 6시 30분', '6:30 p.m.'],
      ['장소', 'Place', '은하 체육관', 'Eunha Gymnasium'],
      ['좌석', 'Seat', '스탠딩 A구역 120번', 'Standing, area A, number 120'],
      ['상태', 'Status', '매진', 'Sold out'],
    ],
    quiz: [
      ['Is there a seat to sit in?', 3, 'No, it is standing', 'Yes, in row A', 'Yes, seat 120'],
      ['Can you still buy a ticket?', 4, 'No, it is sold out', 'Yes, at the door', 'Yes, online'],
      ['What date is the concert?', 0, 'December 24', 'December 12', 'April 24'],
    ],
  },
];
