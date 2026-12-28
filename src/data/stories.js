// Short stories. A line is its words, each with a gloss after "=", split by "|", then the English of the line.
// A question names the lines that answer it, so Review can ask it without the story. The first option is the right one.
const LIST = [
  {
    id: 'morning',
    title: '나의 아침',
    en: 'My morning',
    lines: [
      ['저는=I|일곱=seven|시에=at ... o’clock|일어나요.=get up', 'I get up at seven.'],
      ['빵하고=bread and|사과를=an apple (object)|먹어요.=eat', 'I eat bread and an apple.'],
      ['커피는=coffee (topic)|안=not|마셔요.=drink', 'I do not drink coffee.'],
      ['여덟=eight|시에=at ... o’clock|버스를=the bus (object)|타요.=take, ride', 'I take the bus at eight.'],
      ['회사까지=to the office|삼십=thirty|분=minutes|걸려요.=it takes (time)', 'It takes thirty minutes to the office.'],
    ],
    quiz: [
      ['When does the writer get up?', [0], ['At seven', 'At eight', 'At six']],
      ['What does the writer not drink?', [2], ['Coffee', 'Milk', 'Tea']],
      ['How long is the way to the office?', [4], ['30 minutes', '13 minutes', 'An hour']],
    ],
  },
  {
    id: 'cat',
    title: '고양이 나비',
    en: 'Nabi the cat',
    lines: [
      ['우리=our|고양이=cat|이름은=name (topic)|나비예요.=is Nabi', 'Our cat’s name is Nabi.'],
      ['나비는=Nabi (topic)|밤에=at night|안=not|자요.=sleep', 'Nabi does not sleep at night.'],
      ['새벽에=at dawn|제=my|얼굴을=face (object)|밟아요.=step on', 'At dawn, Nabi steps on my face.'],
      ['그래서=so|저는=I|매일=every day|피곤해요.=am tired', 'So I am tired every day.'],
      ['그래도=still|나비가=Nabi (subject)|제일=the most|좋아요.=I like', 'Still, I like Nabi the most.'],
    ],
    quiz: [
      ['When does Nabi step on the writer’s face?', [2], ['At dawn', 'In the afternoon', 'In the evening']],
      ['Why is the writer tired?', [2, 3], ['The cat wakes them up', 'They work late', 'They go to bed late']],
      ['How does the writer feel about Nabi?', [4], ['They like Nabi the most', 'They are angry', 'They want another cat']],
    ],
  },
  {
    id: 'rain',
    title: '비 오는 날',
    en: 'A rainy day',
    lines: [
      ['아침에=in the morning|하늘이=the sky (subject)|맑았어요.=was clear', 'The sky was clear in the morning.'],
      ['그래서=so|우산을=an umbrella (object)|안=not|가져갔어요.=took along', 'So I did not take an umbrella.'],
      ['그런데=but|오후에=in the afternoon|비가=rain (subject)|왔어요.=came', 'But it rained in the afternoon.'],
      ['친구가=a friend (subject)|우산을=an umbrella (object)|빌려줬어요.=lent me', 'A friend lent me an umbrella.'],
      ['우리는=we|같이=together|역까지=to the station|걸었어요.=walked', 'We walked to the station together.'],
    ],
    quiz: [
      ['Why did the writer not take an umbrella?', [0, 1], ['The sky was clear', 'The umbrella was broken', 'A friend had one']],
      ['Who lent the writer an umbrella?', [3], ['A friend', 'A teacher', 'A neighbor']],
      ['Where did they walk?', [4], ['To the station', 'To school', 'To the park']],
    ],
  },
  {
    id: 'kimchi',
    title: '할머니의 김치',
    en: 'Grandma’s kimchi',
    lines: [
      ['주말에=on the weekend|할머니=grandma|집에=to the house|갔어요.=went', 'I went to Grandma’s house on the weekend.'],
      ['할머니가=Grandma (subject)|김치를=kimchi (object)|만드셨어요.=made (respectful)', 'Grandma made kimchi.'],
      ['김치가=the kimchi (subject)|아주=very|매웠어요.=was spicy', 'The kimchi was very spicy.'],
      ['저는=I|물을=water (object)|세=three|잔=glasses|마셨어요.=drank', 'I drank three glasses of water.'],
      ['할머니가=Grandma (subject)|웃으셨어요.=laughed (respectful)', 'Grandma laughed.'],
    ],
    quiz: [
      ['When did the writer visit Grandma?', [0], ['On the weekend', 'On Monday', 'Last month']],
      ['How was the kimchi?', [2], ['Very spicy', 'Too salty', 'Very sweet']],
      ['How much water did the writer drink?', [3], ['Three glasses', 'Two glasses', 'Four glasses']],
    ],
  },
  {
    id: 'wallet',
    title: '지갑이 어디 있지?',
    en: 'Where is my wallet?',
    lines: [
      ['어제=yesterday|지갑을=my wallet (object)|잃어버렸어요.=lost', 'I lost my wallet yesterday.'],
      ['가방에도=in my bag either|없고=was not, and|집에도=at home either|없었어요.=was not', 'It was not in my bag, and it was not at home.'],
      ['저녁에=in the evening|카페에서=from a cafe|전화가=a phone call (subject)|왔어요.=came', 'In the evening, a cafe called me.'],
      ['지갑이=the wallet (subject)|의자=chair|밑에=under|있었어요.=was', 'The wallet was under a chair.'],
      ['정말=really|다행이었어요.=was a relief', 'It was such a relief.'],
    ],
    quiz: [
      ['Who called the writer?', [2], ['A cafe', 'The police', 'A friend']],
      ['Where was the wallet?', [3], ['Under a chair', 'In the bag', 'On a table']],
      ['When did the writer lose it?', [0], ['Yesterday', 'This morning', 'Last week']],
    ],
  },
  {
    id: 'first-day',
    title: '첫 출근',
    en: 'First day at work',
    lines: [
      ['오늘은=today (topic)|첫=first|출근=going to work|날이에요.=is the day', 'Today is my first day at work.'],
      ['길이=the road (subject)|막혀서=was jammed, so|십=ten|분=minutes|늦었어요.=was late', 'The road was jammed, so I was ten minutes late.'],
      ['부장님께=to the manager|“죄송합니다”라고=“I am sorry”|했어요.=said', 'I said “I am sorry” to the manager.'],
      ['부장님이=the manager (subject)|“저도=“I too|늦었어요”라고=was late”|하셨어요.=said (respectful)', 'The manager said, “I was late, too.”'],
      ['우리는=we|같이=together|웃었어요.=laughed', 'We laughed together.'],
    ],
    quiz: [
      ['How late was the writer?', [1], ['Ten minutes', 'Twenty minutes', 'An hour']],
      ['Why was the writer late?', [1], ['The road was jammed', 'They overslept', 'They got lost']],
      ['What did the manager say?', [3], ['“I was late, too.”', '“Do not be late again.”', '“Go home.”']],
    ],
  },
];

// Turns the short notation above into stories ready to show.
export const build = (list) =>
  list.map(({ id, title, en, lines, quiz }) => ({
    id,
    title,
    en,
    lines: lines.map(([marked, english]) => {
      const words = marked.split('|').map((word) => word.split('='));
      return { words, en: english, text: words.map(([word]) => word).join(' ') };
    }),
    quiz: quiz.map(([ask, from, options]) => ({ ask, from, options, answer: options[0] })),
  }));

export const STORIES = build(LIST);
