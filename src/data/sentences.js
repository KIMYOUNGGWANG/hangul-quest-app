// Sentences for Sentence Builder: [English, Korean, wrong blocks with the reason each is wrong].
// A space separates parts that may change places. A + joins blocks that must stay together, in that order.
// Every part before the verb can move, so a wrong block must be wrong in any order (never 은/는 against 이/가).
const LIST = [
  ['I drink coffee at the cafe.', '저는 카페에서 커피를 마셔요', { 카페에: 'action', 커피가: 'object' }],
  ['I eat bread in the morning.', '저는 아침에 빵을 먹어요', { 아침에서: 'time', 빵를: 'batchim' }],
  ['I go to school.', '저는 학교에 가요', { 학교에서: 'place', 저은: 'batchim' }],
  ['A friend is coming to the house.', '친구가 집에 와요', { 집에서: 'place', 친구이: 'batchim' }],
  ['I study Korean at the library.', '저는 도서관에서 한국어를 공부해요', { 도서관에: 'action', 한국어을: 'batchim' }],
  ['I watch a movie with a friend.', '저는 친구와 영화를 봐요', { 친구과: 'batchim', 영화가: 'object' }],
  ['There is a cat in the room.', '방에 고양이가 있어요', { 방에서: 'being', 고양이를: 'subject' }],
  ['There is no milk in the refrigerator.', '냉장고에 우유가 없어요', { 냉장고에서: 'being', 우유를: 'subject' }],
  ['There are many people at the station.', '역에 사람이 많아요', { 역에서: 'being', 사람을: 'subject' }],
  ['The weather is good today.', '오늘 날씨가 좋아요', { 날씨를: 'subject' }],
  ['My head hurts today.', '오늘 머리가 아파요', { 머리를: 'subject' }],
  ['This bag is expensive.', '이+가방은 비싸요', { 가방는: 'batchim' }],
  ['This kimchi is too spicy.', '이+김치는 너무+매워요', { 김치은: 'batchim' }],
  ['That cat is really cute.', '그+고양이는 정말+귀여워요', { 고양이은: 'batchim' }],
  ['My younger sibling is a student.', '제+동생은 학생이에요', { 동생는: 'batchim', 학생예요: 'copula' }],
  ['That person is a doctor.', '그+사람은 의사예요', { 사람는: 'batchim', 의사이에요: 'copula' }],
  ['The teacher teaches English.', '선생님이 영어를 가르쳐요', { 선생님가: 'batchim', 영어가: 'object' }],
  ['I like Korean food.', '저는 한국+음식을 좋아해요', { 음식이: 'object', 음식를: 'batchim' }],
  ['I am waiting for the bus.', '저는 버스를 기다려요', { 버스가: 'object', 버스을: 'batchim' }],
  ['Dad works at a hospital.', '아빠는 병원에서 일해요', { 병원에: 'action', 아빠은: 'batchim' }],
  ['Mom buys fruit at the market.', '엄마가 시장에서 과일을 사요', { 시장에: 'action', 과일를: 'batchim' }],
  ['I give a friend a gift.', '저는 친구에게 선물을 줘요', { 친구를: 'receiver', 선물이: 'object' }],
  ['I am writing a letter to a friend.', '저는 친구에게 편지를 써요', { 친구를: 'receiver', 편지가: 'object' }],
  ['I do not eat meat.', '저는 고기를 안+먹어요', { 고기가: 'object', 고기을: 'batchim' }],
  ['I do not go to the office on weekends.', '저는 주말에 회사에 안+가요', { 회사에서: 'place', 주말에서: 'time' }],
  ['I read a book at night.', '저는 밤에 책을 읽어요', { 밤에서: 'time', 책를: 'batchim' }],
  ['The baby is sleeping in the room.', '아기가 방에서 자요', { 방에: 'action', 아기이: 'batchim' }],
  ['I listen to music on the subway.', '저는 지하철에서 음악을 들어요', { 지하철에: 'action', 음악이: 'object' }],
  ['My friend lives in Seoul.', '제+친구는 서울에 살아요', { 친구은: 'batchim', 서울을: 'place' }],
  ['I meet a friend at the park.', '저는 공원에서 친구를 만나요', { 공원에: 'action', 친구을: 'batchim' }],
  ['The child is playing at the park.', '아이가 공원에서 놀아요', { 공원에: 'action', 아이이: 'batchim' }],
  ['I wash my hands in the restroom.', '저는 화장실에서 손을 씻어요', { 화장실에: 'action', 손를: 'batchim' }],
  ['I order bulgogi at the restaurant.', '저는 식당에서 불고기를 주문해요', { 식당에: 'action', 불고기가: 'object' }],
  ['The bus arrives at the airport.', '버스가 공항에 도착해요', { 공항에서: 'place', 버스이: 'batchim' }],
  ['I exercise at the park in the evening.', '저는 저녁에 공원에서 운동해요', { 저녁에서: 'time', 공원에: 'action' }],
  ['The student opens the window.', '학생이 창문을 열어요', { 학생가: 'batchim', 창문이: 'object' }],
  ['I go to the sea in summer.', '저는 여름에 바다에 가요', { 여름에서: 'time', 바다에서: 'place' }],
  ['I learn Korean on weekends.', '저는 주말에 한국어를 배워요', { 주말에서: 'time', 한국어가: 'object' }],
  ['I do not know that person.', '저는 그+사람을 몰라요', { 사람이: 'object', 사람를: 'batchim' }],
  ['I am looking for my wallet in the bag.', '저는 가방에서 지갑을 찾아요', { 가방에: 'action', 지갑이: 'object' }],
];

export const SENTENCES = LIST.map(([en, ko, traps]) => {
  const parts = ko.split(' ').map((part) => part.split('+'));
  return { en, parts, blocks: parts.flat(), text: parts.flat().join(' '), traps };
});
