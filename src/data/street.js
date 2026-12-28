// Made-up signs from a Korean street. No real shop, brand or station is named.
// A board is { id, title, en, where, rows, quiz }.
// A row is [printed, beside, meaning]: `printed` is the Korean on the sign, `beside` what is printed next to it
// (a price, a floor, an arrow, or '' for nothing), `meaning` the whole row in English.
// A question is [ask, row, right, wrong, wrong]: `row` is the row that holds the answer.
export const BOARDS = [
  {
    id: 'bunsik',
    title: '분식집 메뉴판',
    en: 'A snack bar menu',
    where: 'On the wall of Mr. Park’s snack bar.',
    rows: [
      ['떡볶이', '4,000원', 'Tteokbokki (spicy rice cakes): 4,000 won'],
      ['김밥', '3,500원', 'Gimbap (rice roll): 3,500 won'],
      ['라면', '4,500원', 'Ramyeon (noodles): 4,500 won'],
      ['순대', '5,000원', 'Sundae (Korean sausage): 5,000 won'],
      ['포장 가능', '', 'Takeout is possible'],
    ],
    quiz: [
      ['How much is the gimbap?', 1, '3,500 won', '4,000 won', '4,500 won'],
      ['What costs 4,500 won?', 2, 'Ramyeon', 'Tteokbokki', 'Gimbap'],
      ['Which is the most expensive?', 3, 'Sundae', 'Ramyeon', 'Tteokbokki'],
      ['Can you take the food home?', 4, 'Yes, takeout is possible', 'No, you eat here only', 'Only the gimbap'],
    ],
  },
  {
    id: 'door',
    title: '가게 문',
    en: 'A shop door',
    where: 'On the glass door of a small shop.',
    rows: [
      ['당기세요', '', 'Pull'],
      ['영업 중', '', 'Open (in business now)'],
      ['영업시간', '09:00~21:00', 'Opening hours: 9 a.m. to 9 p.m.'],
      ['매주 월요일 휴무', '', 'Closed every Monday'],
    ],
    quiz: [
      ['How do you open this door?', 0, 'Pull it', 'Push it', 'Slide it'],
      ['Is the shop open right now?', 1, 'Yes, it is open', 'No, it is closed', 'It is on a break'],
      ['When does the shop close?', 2, 'At 9 p.m.', 'At 9 a.m.', 'At 7 p.m.'],
      ['Which day is the shop closed?', 3, 'Monday', 'Sunday', 'Wednesday'],
    ],
  },
  {
    id: 'subway',
    title: '지하철역 안내판',
    en: 'A sign in a subway station',
    where: 'Hanging from the ceiling, just past the ticket gates.',
    rows: [
      ['나가는 곳', '3 · 4', 'Way out: exits 3 and 4'],
      ['갈아타는 곳', '2호선', 'Transfer: Line 2'],
      ['타는 곳', '↓', 'Platform: go down'],
      ['화장실', '→', 'Restroom: to the right'],
    ],
    quiz: [
      ['You want to leave the station. Which words do you follow?', 0, '나가는 곳', '갈아타는 곳', '타는 곳'],
      ['You want to change to another line. Which words do you follow?', 1, '갈아타는 곳', '나가는 곳', '화장실'],
      ['Which line can you change to here?', 1, 'Line 2', 'Line 3', 'Line 4'],
      ['Where is the restroom?', 3, 'To the right', 'Down the stairs', 'At exit 3'],
    ],
  },
  {
    id: 'store',
    title: '편의점',
    en: 'A convenience store',
    where: 'On the shelves of the store where Jiho works.',
    rows: [
      ['삼각김밥', '1+1', 'Triangle gimbap: buy one, get one free'],
      ['음료수', '2+1', 'Drinks: buy two, get one free'],
      ['과자', '20% 할인', 'Snacks: 20% off'],
      ['봉투', '100원', 'A bag: 100 won'],
      ['계산대', '', 'Checkout counter'],
    ],
    quiz: [
      ['What does 1+1 mean?', 0, 'Buy one, get one free', 'One for each person', 'One won each'],
      ['You take three drinks. How many do you pay for?', 1, 'Two', 'One', 'Three'],
      ['What is 20% off?', 2, 'Snacks', 'Drinks', 'Bags'],
      ['How much is a bag?', 3, '100 won', '1,000 won', 'It is free'],
    ],
  },
  {
    id: 'cafe',
    title: '카페 주문판',
    en: 'A cafe order board',
    where: 'Above the counter of a small cafe.',
    rows: [
      ['주문하는 곳', '', 'Order here'],
      ['아메리카노', '4,000원', 'Americano: 4,000 won'],
      ['따뜻한 / 차가운', '', 'Hot / Iced'],
      ['매장 / 포장', '', 'Eat in / Takeout'],
      ['받는 곳', '', 'Pick up here'],
    ],
    quiz: [
      ['How much is an americano?', 1, '4,000 won', '3,500 won', '4,500 won'],
      ['You want an iced drink. Which word do you pick?', 2, '차가운', '따뜻한', '포장'],
      ['You want to take your drink out. Which word do you pick?', 3, '포장', '매장', '차가운'],
      ['Where do you get your drink?', 4, '받는 곳', '주문하는 곳', '매장'],
    ],
  },
  {
    id: 'building',
    title: '건물 안내',
    en: 'A building directory',
    where: 'Beside the stairs of a three-floor building.',
    rows: [
      ['3층', '학원', '3rd floor: a private academy'],
      ['2층', '병원', '2nd floor: a clinic'],
      ['1층', '약국', '1st floor: a pharmacy'],
      ['비상구', '', 'Emergency exit'],
      ['금연', '', 'No smoking'],
    ],
    quiz: [
      ['Which floor is the pharmacy on?', 2, 'The 1st floor', 'The 2nd floor', 'The 3rd floor'],
      ['What is on the 2nd floor?', 1, 'A clinic', 'A pharmacy', 'A private academy'],
      ['What is 비상구?', 3, 'The emergency exit', 'The restroom', 'The elevator'],
      ['What does 금연 mean?', 4, 'No smoking', 'No entry', 'No parking'],
    ],
  },
];
