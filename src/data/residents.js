import { build } from './stories.js';

// One resident lives in each alley. Their story comes in three parts that open as the alley's signs light up.
// Nabi the cat, from the story '고양이 나비', wanders through all four. The notation is the one in stories.js.
const LIST = [
  {
    id: 'park',
    alley: 'hangul',
    name: '박 사장님',
    en: 'Mr. Park',
    place: '분식집',
    placeEn: 'the snack bar',
    stories: [
      {
        id: 'park-1',
        title: '새 메뉴',
        en: 'The new menu',
        lines: [
          ['박 사장님은=Mr. Park, the owner (topic)|떡볶이를=tteokbokki (object)|팔아요.=sells', 'Mr. Park sells tteokbokki.'],
          ['오늘=today|새=new|메뉴가=a menu item (subject)|나와요.=comes out', 'A new menu item comes out today.'],
          ['이름은=the name (topic)|치즈=cheese|라면이에요.=is ramyeon', 'Its name is cheese ramyeon.'],
          ['사장님이=the owner (subject)|종이에=on paper|이름을=the name (object)|써요.=writes', 'The owner writes the name on paper.'],
          ['고양이=the cat|나비가=Nabi (subject)|가게=the shop|앞에서=in front of|자요.=sleeps', 'Nabi the cat sleeps in front of the shop.'],
        ],
        quiz: [
          ['What does Mr. Park sell?', [0], ['Tteokbokki', 'Flowers', 'Coffee']],
          ['What is the new menu item?', [2], ['Cheese ramyeon', 'Cheese pizza', 'Kimchi ramyeon']],
          ['Where does Nabi sleep?', [4], ['In front of the shop', 'On the roof', 'In the kitchen']],
        ],
      },
      {
        id: 'park-2',
        title: '글자가 이상해요',
        en: 'The letters look odd',
        lines: [
          ['손님이=a customer (subject)|메뉴를=the menu (object)|봐요.=looks at', 'A customer looks at the menu.'],
          ['“사장님,=“Sir,|치즈=cheese|러면이=‘reomyeon’ (subject)|뭐예요?”=what is it?”', '“Sir, what is cheese reomyeon?”'],
          ['사장님이=the owner (subject)|종이를=the paper (object)|다시=again|봐요.=looks at', 'The owner looks at the paper again.'],
          ['ㅏ를=the letter ㅏ (object)|ㅓ로=as ㅓ|썼어요.=wrote', 'He wrote ㅓ where ㅏ should be.'],
          ['사장님은=the owner (topic)|크게=loudly|웃어요.=laughs', 'The owner laughs out loud.'],
        ],
        quiz: [
          ['What did the customer read on the menu?', [1], ['Cheese reomyeon', 'Cheese ramyeon', 'Cheese tteokbokki']],
          ['What was the mistake?', [3], ['ㅓ was written instead of ㅏ', 'ㅗ was written instead of ㅜ', 'A letter was missing']],
          ['What does the owner do?', [4], ['He laughs', 'He gets angry', 'He closes the shop']],
        ],
      },
      {
        id: 'park-3',
        title: '새 간판',
        en: 'The new sign',
        lines: [
          ['사장님이=the owner (subject)|이름을=the name (object)|다시=again|써요.=writes', 'The owner writes the name again.'],
          ['이번에는=this time|ㅏ를=the letter ㅏ (object)|크게=big|써요.=writes', 'This time he writes ㅏ big.'],
          ['치즈=cheese|라면은=ramyeon (topic)|사천=four thousand|원이에요.=is ... won', 'Cheese ramyeon is 4,000 won.'],
          ['손님이=the customer (subject)|하나=one|주문해요.=orders', 'The customer orders one.'],
          ['나비도=Nabi too|메뉴를=the menu (object)|봐요.=looks at', 'Nabi looks at the menu, too.'],
          ['하지만=but|나비는=Nabi (topic)|글자를=letters (object)|몰라요.=does not know', 'But Nabi does not know letters.'],
        ],
        quiz: [
          ['How much is cheese ramyeon?', [2], ['4,000 won', '3,000 won', '14,000 won']],
          ['How many does the customer order?', [3], ['One', 'Two', 'None']],
          ['Can Nabi read the menu?', [5], ['No, Nabi does not know letters', 'Yes, all of it', 'Only the price']],
        ],
      },
    ],
  },
  {
    id: 'jiho',
    alley: 'words',
    name: '지호',
    en: 'Jiho',
    place: '편의점',
    placeEn: 'the convenience store',
    stories: [
      {
        id: 'jiho-1',
        title: '밤 편의점',
        en: 'The shop at night',
        lines: [
          ['지호는=Jiho (topic)|밤에=at night|편의점에서=at the convenience store|일해요.=works', 'Jiho works at the convenience store at night.'],
          ['열=ten|시에=at ... o’clock|일을=work (object)|시작해요.=starts', 'Jiho starts work at ten.'],
          ['밤에는=at night (topic)|손님이=customers (subject)|적어요.=are few', 'At night there are few customers.'],
          ['그래서=so|지호는=Jiho (topic)|책을=a book (object)|읽어요.=reads', 'So Jiho reads a book.'],
          ['가게는=the shop (topic)|아주=very|조용해요.=is quiet', 'The shop is very quiet.'],
        ],
        quiz: [
          ['Where does Jiho work?', [0], ['At a convenience store', 'At a bookshop', 'At a café']],
          ['When does Jiho start work?', [1], ['At ten', 'At two', 'At twelve']],
          ['What does Jiho do when there are few customers?', [2, 3], ['Reads a book', 'Sleeps', 'Watches TV']],
        ],
      },
      {
        id: 'jiho-2',
        title: '참치 두 개',
        en: 'Two cans of tuna',
        lines: [
          ['할머니가=an old lady (subject)|가게에=to the shop|와요.=comes', 'An old lady comes to the shop.'],
          ['참치=tuna|두=two|개하고=cans and|우유=milk|한=one|개를=carton (object)|사요.=buys', 'She buys two cans of tuna and one carton of milk.'],
          ['모두=all together|오천=five thousand|원이에요.=is ... won', 'It is 5,000 won all together.'],
          ['할머니가=the old lady (subject)|“고마워요”=“thank you”|하고=says, and|웃어요.=smiles', 'The old lady says “thank you” and smiles.'],
          ['참치=tuna|하나는=one (topic)|고양이=the cat|거예요.=is for', 'One can of tuna is for a cat.'],
        ],
        quiz: [
          ['What does the old lady buy?', [1], ['Two tuna and one milk', 'One tuna and two milk', 'Two loaves of bread']],
          ['How much is it all together?', [2], ['5,000 won', '15,000 won', '500 won']],
          ['Who is one can of tuna for?', [4], ['A cat', 'Her grandson', 'Jiho']],
        ],
      },
      {
        id: 'jiho-3',
        title: '새벽 손님',
        en: 'A visitor at dawn',
        lines: [
          ['새벽=dawn|세=three|시예요.=it is ... o’clock', 'It is three in the morning.'],
          ['문=the door|앞에=in front of|고양이가=a cat (subject)|있어요.=there is', 'There is a cat in front of the door.'],
          ['고양이=the cat|이름은=name (topic)|나비예요.=is Nabi', 'The cat’s name is Nabi.'],
          ['지호가=Jiho (subject)|물을=water (object)|조금=a little|줘요.=gives', 'Jiho gives it a little water.'],
          ['나비는=Nabi (topic)|매일=every day|이=this|시간에=at ... time|와요.=comes', 'Nabi comes at this time every day.'],
          ['지호는=Jiho (topic)|이제=now|안=not|심심해요.=is bored', 'Now Jiho is not bored.'],
        ],
        quiz: [
          ['What time is it?', [0], ['Three in the morning', 'Three in the afternoon', 'Five in the morning']],
          ['What does Jiho give the cat?', [3], ['A little water', 'Milk', 'Bread']],
          ['How often does Nabi come?', [4], ['Every day', 'Once a week', 'Only today']],
        ],
      },
    ],
  },
  {
    id: 'sua',
    alley: 'sentences',
    name: '수아 씨',
    en: 'Sua',
    place: '꽃집',
    placeEn: 'the flower shop',
    stories: [
      {
        id: 'sua-1',
        title: '꽃집을 열었어요',
        en: 'I opened a flower shop',
        lines: [
          ['수아 씨는=Sua (topic)|지난주에=last week|꽃집을=a flower shop (object)|열었어요.=opened', 'Sua opened a flower shop last week.'],
          ['어제는=yesterday (topic)|손님이=customers (subject)|한=one|명도=not even ... person|안=not|왔어요.=came', 'Yesterday not even one customer came.'],
          ['그래서=so|조금=a little|슬펐어요.=was sad', 'So she was a little sad.'],
          ['오늘은=today (topic)|가게=the shop|앞에=in front of|화분을=flower pots (object)|놓아요.=puts', 'Today she puts flower pots in front of the shop.'],
          ['내일은=tomorrow (topic)|손님이=a customer (subject)|올 거예요.=will come', 'Tomorrow a customer will come.'],
        ],
        quiz: [
          ['When did Sua open the shop?', [0], ['Last week', 'Yesterday', 'Last year']],
          ['How many customers came yesterday?', [1], ['None', 'One', 'Three']],
          ['What does Sua do today?', [3], ['Puts flower pots in front of the shop', 'Closes the shop', 'Buys new flowers']],
        ],
      },
      {
        id: 'sua-2',
        title: '누가 그랬어요?',
        en: 'Who did it?',
        lines: [
          ['아침에=in the morning|수아 씨가=Sua (subject)|가게에=to the shop|왔어요.=came', 'In the morning Sua came to the shop.'],
          ['화분=flower pot|하나가=one (subject)|넘어져 있었어요.=was lying on its side', 'One flower pot was lying on its side.'],
          ['흙에=in the soil|작은=small|발자국이=footprints (subject)|있었어요.=there were', 'There were small footprints in the soil.'],
          ['수아 씨는=Sua (topic)|화분을=the pot (object)|다시=again|세웠어요.=stood up', 'Sua stood the pot up again.'],
          ['그때=just then|노란=yellow|고양이가=a cat (subject)|지나갔어요.=passed by', 'Just then a yellow cat passed by.'],
        ],
        quiz: [
          ['What had happened to one flower pot?', [1], ['It had fallen over', 'It was gone', 'It had flowered']],
          ['What was in the soil?', [2], ['Small footprints', 'A coin', 'A letter']],
          ['Who passed by?', [4], ['A yellow cat', 'A dog', 'A customer']],
        ],
      },
      {
        id: 'sua-3',
        title: '첫 손님',
        en: 'The first customer',
        lines: [
          ['오늘=today|첫=the first|손님이=customer (subject)|왔어요.=came', 'Today the first customer came.'],
          ['손님은=the customer (topic)|하숙집=boarding house|할머니였어요.=was the grandmother', 'The customer was the grandmother from the boarding house.'],
          ['할머니는=Grandma (topic)|노란=yellow|꽃을=flowers (object)|샀어요.=bought', 'Grandma bought yellow flowers.'],
          ['“우리=“our|고양이가=cat (subject)|화분을=the pot (object)|넘어뜨렸지요?”=knocked over, didn’t it?”', '“Our cat knocked over the pot, didn’t it?”'],
          ['수아 씨는=Sua (topic)|웃으면서=smiling|꽃을=a flower (object)|하나=one|더=more|줬어요.=gave', 'Sua smiled and gave her one more flower.'],
          ['내일도=tomorrow too|문을=the door (object)|일찍=early|열 거예요.=will open', 'Tomorrow, too, she will open early.'],
        ],
        quiz: [
          ['Who was the first customer?', [1], ['The grandmother from the boarding house', 'Jiho from the convenience store', 'Mr. Park from the snack bar']],
          ['What did she buy?', [2], ['Yellow flowers', 'A flower pot', 'Red flowers']],
          ['What will Sua do tomorrow?', [5], ['Open early', 'Stay closed', 'Move the shop']],
        ],
      },
    ],
  },
  {
    id: 'grandma',
    alley: 'people',
    name: '할머니',
    en: 'Grandma',
    place: '하숙집',
    placeEn: 'the boarding house',
    stories: [
      {
        id: 'grandma-1',
        title: '할머니의 아침',
        en: 'Grandma’s morning',
        lines: [
          ['할머니는=Grandma (topic)|하숙집=boarding house|주인이세요.=is the owner (respectful)', 'Grandma owns the boarding house.'],
          ['아침마다=every morning|일찍=early|일어나세요.=gets up (respectful)', 'She gets up early every morning.'],
          ['손자한테는=to her grandson (topic)|“밥=“meal|먹어!”=eat!” (casual)|하세요.=says (respectful)', 'To her grandson she says “밥 먹어!”'],
          ['하숙생한테는=to a boarder (topic)|“밥=“meal|먹어요”=eat” (polite)|하세요.=says (respectful)', 'To a boarder she says “밥 먹어요.”'],
          ['말은=the words (topic)|달라요.=are different|하지만=but|밥은=the meal (topic)|같아요.=is the same', 'The words are different. But the meal is the same.'],
        ],
        quiz: [
          ['What does Grandma do?', [0], ['She owns a boarding house', 'She runs a flower shop', 'She works at a convenience store']],
          ['What does she say to her grandson?', [2], ['“밥 먹어!”', '“밥 먹어요”', '“진지 드세요”']],
          ['What is the same for everyone?', [4], ['The meal', 'The words', 'The time']],
        ],
      },
      {
        id: 'grandma-2',
        title: '택배가 왔어요',
        en: 'A parcel arrived',
        lines: [
          ['택배=parcel delivery|기사님이=the driver (subject, respectful)|오셨어요.=came (respectful)', 'The delivery driver came.'],
          ['할머니가=Grandma (subject)|“수고=“hard work|많으세요”=you do a lot of” (respectful)|하셨어요.=said (respectful)', 'Grandma said, “수고 많으세요.”'],
          ['그리고=and|시원한=cold|물을=water (object)|드렸어요.=gave (to someone respected)', 'And she gave him cold water.'],
          ['기사님이=the driver (subject)|“감사합니다”=“thank you” (formal)|했어요.=said', 'The driver said, “감사합니다.”'],
          ['상자는=the box (topic)|손자=grandson|거였어요.=was (his)', 'The box was her grandson’s.'],
          ['손자가=the grandson (subject)|“할머니,=“Grandma,|고마워!”=thanks!” (casual)|했어요.=said', 'Her grandson said, “할머니, 고마워!”'],
        ],
        quiz: [
          ['Who came to the house?', [0], ['A delivery driver', 'A new boarder', 'Sua from the flower shop']],
          ['What did Grandma give the driver?', [2], ['Cold water', 'Flowers', 'Tteokbokki']],
          ['How did the driver thank her?', [3], ['“감사합니다”', '“고마워”', '“고마워요”']],
        ],
      },
      {
        id: 'grandma-3',
        title: '나비의 집',
        en: 'Nabi’s home',
        lines: [
          ['저녁에=in the evening|나비가=Nabi (subject)|집에=home|왔어요.=came', 'In the evening Nabi came home.'],
          ['할머니가=Grandma (subject)|“어디=“where|갔다 왔어?”=have you been?” (casual)|하셨어요.=said (respectful)', 'Grandma said, “어디 갔다 왔어?”'],
          ['나비는=Nabi (topic)|대답을=an answer (object)|안=not|했어요.=gave', 'Nabi did not answer.'],
          ['분식집,=the snack bar,|편의점,=the convenience store,|꽃집에=to the flower shop|갔다 왔어요.=went and came back', 'Nabi had been to the snack bar, the convenience store and the flower shop.'],
          ['할머니는=Grandma (topic)|다=everything|아세요.=knows (respectful)', 'Grandma knows everything.'],
          ['이=this|골목=alley|사람들은=the people (topic)|모두=all|나비를=Nabi (object)|좋아해요.=like', 'Everyone in this alley likes Nabi.'],
        ],
        quiz: [
          ['When did Nabi come home?', [0], ['In the evening', 'At dawn', 'At noon']],
          ['Where had Nabi been?', [3], ['The snack bar, the convenience store and the flower shop', 'The school', 'The park']],
          ['Who likes Nabi?', [5], ['Everyone in the alley', 'Only Grandma', 'Nobody']],
        ],
      },
    ],
  },
];

export const RESIDENTS = LIST.map((resident) => ({ ...resident, stories: build(resident.stories) }));
