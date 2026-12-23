export const CARDS = [
  {
    id: 'topic-vs-subject',
    title: '은/는 vs 이/가',
    items: [
      {
        form: '은/는',
        meaning: 'Topic marker: "as for ~". Used for things already known, or to contrast.',
        example: { ko: '저는 학생이에요.', en: 'I am a student.' },
      },
      {
        form: '이/가',
        meaning: 'Subject marker: points to new information or answers "who/what?".',
        example: { ko: '누가 왔어요? 민수가 왔어요.', en: 'Who came? Minsu came.' },
      },
    ],
    tip: 'If the word answers "who?" or "what?", use 이/가. If you are setting the topic or comparing two things, use 은/는.',
    quiz: [
      {
        ko: 'A: 누가 케이크를 먹었어요? B: 동생___ 먹었어요.',
        options: ['은', '이'],
        answer: '이',
        why: 'The answer to "who?" is new information, so it takes 이/가.',
      },
      {
        ko: '저___ 커피를 좋아하는데, 동생은 차를 좋아해요.',
        options: ['는', '가'],
        answer: '는',
        why: 'You are comparing yourself with your sibling, and contrast uses 은/는.',
      },
      {
        ko: '안녕하세요. 제 이름___ 제니예요.',
        options: ['은', '이'],
        answer: '은',
        why: 'When you introduce yourself, "my name" is the topic, so 은/는 sounds natural.',
      },
      {
        ko: '어! 저기 고양이___ 있어요!',
        options: ['는', '가'],
        answer: '가',
        why: 'You just noticed the cat. A new discovery is new information, so use 이/가.',
      },
    ],
  },
  {
    id: 'like-object-vs-subject',
    title: '을/를 좋아하다 vs 이/가 좋다',
    items: [
      {
        form: 'N을/를 좋아하다',
        meaning: '"to like N". 좋아하다 is an action verb, so the thing you like takes 을/를.',
        example: { ko: '저는 김치를 좋아해요.', en: 'I like kimchi.' },
      },
      {
        form: 'N이/가 좋다',
        meaning: '"N is good (to me)". 좋다 is a describing word, so the thing takes 이/가.',
        example: { ko: '저는 김치가 좋아요.', en: 'I like kimchi. (Kimchi is good to me.)' },
      },
    ],
    tip: 'Match the particle to the verb: 좋아하다 → 을/를, 좋다 → 이/가. The same goes for 싫어하다 → 을/를 and 싫다 → 이/가.',
    quiz: [
      {
        ko: '저는 고양이___ 좋아해요.',
        options: ['를', '가'],
        answer: '를',
        why: '좋아하다 is an action verb, so the thing you like is the object: 를.',
      },
      {
        ko: '저는 여름___ 좋아요.',
        options: ['을', '이'],
        answer: '이',
        why: '좋다 describes the thing, so the thing is the subject: 이.',
      },
      {
        ko: '민수는 축구___ 정말 좋아해요.',
        options: ['를', '가'],
        answer: '를',
        why: 'The verb is 좋아하다, so 축구 takes the object particle 를.',
      },
      {
        ko: '이 노래___ 너무 좋아요.',
        options: ['를', '가'],
        answer: '가',
        why: 'The verb is 좋다 ("is good"), so 노래 takes the subject particle 가.',
      },
    ],
  },
  {
    id: 'e-vs-eseo',
    title: '에 vs 에서',
    items: [
      {
        form: '에',
        meaning: 'Where you go, where something is, or a point in time.',
        example: { ko: '지금 집에 있어요.', en: 'I am at home now.' },
      },
      {
        form: '에서',
        meaning: 'Where an action happens, or where something comes from.',
        example: { ko: '도서관에서 공부해요.', en: 'I study at the library.' },
      },
    ],
    tip: 'With 가다, 오다, 있다 and 없다, use 에. When someone is doing something at a place (eating, studying, meeting), use 에서.',
    quiz: [
      {
        ko: '카페___ 친구를 만났어요.',
        options: ['에', '에서'],
        answer: '에서',
        why: 'Meeting a friend is an action that happens at the cafe, so use 에서.',
      },
      {
        ko: '지금 집___ 있어요.',
        options: ['에', '에서'],
        answer: '에',
        why: '있다 tells where something is, and location of being uses 에.',
      },
      {
        ko: '내일 부산___ 가요.',
        options: ['에', '에서'],
        answer: '에',
        why: 'Busan is where you are going, so it takes 에.',
      },
      {
        ko: '회사___ 점심을 먹어요.',
        options: ['에', '에서'],
        answer: '에서',
        why: 'Eating lunch is an action done at the company, so use 에서.',
      },
    ],
  },
  {
    id: 'aseo-vs-eunikka',
    title: '-아서/어서 vs -(으)니까 (because)',
    items: [
      {
        form: '-아서/어서',
        meaning: 'Because (a plain reason). Cannot be followed by a command or a suggestion.',
        example: { ko: '배가 고파서 라면을 먹었어요.', en: 'I was hungry, so I ate ramen.' },
      },
      {
        form: '-(으)니까',
        meaning: 'Because / since. Works before commands and suggestions.',
        example: { ko: '비가 오니까 우산을 가져가세요.', en: "It's raining, so take an umbrella." },
      },
    ],
    tip: 'If the second half tells someone to do something ("do it", "let\'s do it"), use -(으)니까. For "sorry" and "thank you", use -아서/어서.',
    quiz: [
      {
        ko: '날씨가 ___ 코트를 입으세요.',
        options: ['추워서', '추우니까'],
        answer: '추우니까',
        why: '입으세요 is a request, and -아서/어서 cannot come before a request.',
      },
      {
        ko: '___ 죄송합니다.',
        options: ['늦어서', '늦으니까'],
        answer: '늦어서',
        why: 'Apologies and thanks use -아서/어서: 늦어서 죄송합니다, 도와줘서 고마워요.',
      },
      {
        ko: '시간이 ___ 택시를 타자.',
        options: ['없어서', '없으니까'],
        answer: '없으니까',
        why: '타자 is a suggestion ("let\'s take"), so you need -(으)니까.',
      },
      {
        ko: '머리가 ___ 병원에 갔어요.',
        options: ['아파서', '아프니까'],
        answer: '아파서',
        why: 'This is a simple story about why you went. A plain reason sounds most natural with -아서/어서.',
      },
    ],
  },
  {
    id: 'go-vs-aseo-sequence',
    title: '-고 vs -아서/어서 (and then)',
    items: [
      {
        form: '-고',
        meaning: 'And then: two separate actions, one after the other.',
        example: { ko: '밥을 먹고 커피를 마셨어요.', en: 'I ate and then had coffee.' },
      },
      {
        form: '-아서/어서',
        meaning: 'And then: the first action leads into the second (same place, same thing, or same person).',
        example: { ko: '친구를 만나서 영화를 봤어요.', en: 'I met a friend and watched a movie (with them).' },
      },
    ],
    tip: 'Ask: does the second action happen with the result of the first? Going somewhere and doing something there, or making something and giving it, uses -아서/어서.',
    quiz: [
      {
        ko: '공원에 ___ 산책했어요.',
        options: ['가고', '가서'],
        answer: '가서',
        why: 'You walked at the park you went to, so the actions are linked: 가서.',
      },
      {
        ko: '숙제를 ___ 잤어요.',
        options: ['하고', '해서'],
        answer: '하고',
        why: 'Homework and sleeping are separate actions. 해서 would sound like "because I did homework".',
      },
      {
        ko: '케이크를 ___ 친구에게 줬어요.',
        options: ['만들고', '만들어서'],
        answer: '만들어서',
        why: 'You gave the same cake you made, so the actions are linked: 만들어서.',
      },
      {
        ko: '샤워를 ___ 아침을 먹어요.',
        options: ['하고', '해서'],
        answer: '하고',
        why: 'Showering and eating are separate steps in order, so use -고.',
      },
    ],
  },
  {
    id: 'jiman-vs-neunde',
    title: '-지만 vs -는데',
    items: [
      {
        form: '-지만',
        meaning: 'But: a clear contrast between two facts.',
        example: { ko: '이 식당은 비싸지만 맛있어요.', en: 'This restaurant is expensive but tasty.' },
      },
      {
        form: '-는데 / -(으)ㄴ데',
        meaning: 'But / and so: gives background before a question, request, or story. Softer than -지만.',
        example: { ko: '배가 고픈데 뭐 먹을까요?', en: "I'm hungry. What should we eat?" },
      },
    ],
    tip: 'Verbs take -는데 (가는데), adjectives take -(으)ㄴ데 (좋은데, 매운데). -지만 attaches the same way to both (가지만, 맵지만).',
    quiz: [
      {
        ko: '지금 비가 ___ 우산 있어요?',
        options: ['오지만', '오는데'],
        answer: '오는데',
        why: 'The rain is background for your question, not a contrast, so use -는데.',
      },
      {
        ko: '날씨가 ___ 공원에 갈까요?',
        options: ['좋는데', '좋은데'],
        answer: '좋은데',
        why: '좋다 is an adjective, so it takes -은데, not -는데.',
      },
      {
        ko: '___ 화장실이 어디예요?',
        options: ['실례지만', '실례는데'],
        answer: '실례지만',
        why: '실례지만 ("excuse me, but") is a set polite phrase. 실례는데 is not a correct form.',
      },
      {
        ko: '한국 음식은 ___ 맛있어요.',
        options: ['맵지만', '맵는데'],
        answer: '맵지만',
        why: '맵다 is an adjective, so the -는데 form would be 매운데. 맵는데 is wrong, and 맵지만 shows the contrast.',
      },
    ],
  },
  {
    id: 'go-sipda-vs-go-sipeohada',
    title: '-고 싶다 vs -고 싶어하다',
    items: [
      {
        form: '-고 싶다',
        meaning: 'I want to / do you want to? (your own feelings, or asking the listener).',
        example: { ko: '저는 한국에 가고 싶어요.', en: 'I want to go to Korea.' },
      },
      {
        form: '-고 싶어하다',
        meaning: 'He/she wants to (talking about someone else).',
        example: { ko: '동생은 강아지를 키우고 싶어해요.', en: 'My younger sibling wants to have a puppy.' },
      },
    ],
    tip: 'Korean does not state other people\'s feelings directly. For a third person, add -어하다: 싶다 → 싶어하다.',
    quiz: [
      {
        ko: '저는 김치찌개를 ___',
        options: ['먹고 싶어요.', '먹고 싶어해요.'],
        answer: '먹고 싶어요.',
        why: 'You are talking about your own wish, so use -고 싶다.',
      },
      {
        ko: '제 친구는 한국어를 ___',
        options: ['배우고 싶어요.', '배우고 싶어해요.'],
        answer: '배우고 싶어해요.',
        why: 'Your friend is a third person, so use -고 싶어하다.',
      },
      {
        ko: '(asking your friend) 오늘 뭐 ___',
        options: ['먹고 싶어?', '먹고 싶어해?'],
        answer: '먹고 싶어?',
        why: 'When you ask the listener directly, use -고 싶다.',
      },
      {
        ko: '아이들이 놀이공원에 ___',
        options: ['가고 싶어요.', '가고 싶어해요.'],
        answer: '가고 싶어해요.',
        why: 'The children are other people, so use -고 싶어하다.',
      },
    ],
  },
  {
    id: 'ryeogo-vs-reo',
    title: '-(으)려고 vs -(으)러',
    items: [
      {
        form: '-(으)러',
        meaning: 'To (do something). Only before moving verbs: 가다, 오다, 다니다.',
        example: { ko: '밥 먹으러 식당에 가요.', en: 'I go to a restaurant to eat.' },
      },
      {
        form: '-(으)려고',
        meaning: 'In order to / planning to. Works with any verb, but not with commands or suggestions.',
        example: { ko: '한국 친구를 사귀려고 한국어를 배워요.', en: 'I learn Korean to make Korean friends.' },
      },
    ],
    tip: 'If the next verb is not 가다/오다/다니다, you need -(으)려고. If the sentence is a request or "let\'s", you need -(으)러.',
    quiz: [
      {
        ko: '살을 ___ 매일 운동해요.',
        options: ['빼러', '빼려고'],
        answer: '빼려고',
        why: '운동하다 is not a moving verb, so -(으)러 cannot be used.',
      },
      {
        ko: '같이 점심 ___ 갈까요?',
        options: ['먹으러', '먹으려고'],
        answer: '먹으러',
        why: '갈까요 is a suggestion, and -(으)려고 cannot come before a suggestion.',
      },
      {
        ko: '돈을 ___ 아르바이트를 해요.',
        options: ['모으러', '모으려고'],
        answer: '모으려고',
        why: '하다 is not a moving verb, so use -(으)려고.',
      },
      {
        ko: '내일 우리 집에 ___ 오세요.',
        options: ['놀러', '놀려고'],
        answer: '놀러',
        why: '오세요 is a request with 오다, so use -(으)러. (놀리다 means "to tease", so 놀려고 can even sound like that.)',
      },
    ],
  },
  {
    id: 'an-vs-mot',
    title: '안 vs 못',
    items: [
      {
        form: '안',
        meaning: "Don't / not: you choose not to, or it simply isn't so.",
        example: { ko: '오늘은 커피를 안 마셔요.', en: "I'm not drinking coffee today." },
      },
      {
        form: '못',
        meaning: "Can't: you are not able to, or something stops you.",
        example: { ko: '저는 수영을 못 해요.', en: "I can't swim." },
      },
    ],
    tip: 'Ask: is it a choice or an inability? Also, describing words like 춥다 and 비싸다 use 안, not 못.',
    quiz: [
      {
        ko: '다리를 다쳐서 오늘 축구를 ___ 해요.',
        options: ['안', '못'],
        answer: '못',
        why: 'An injury stops you, so you are not able to play: 못.',
      },
      {
        ko: '다이어트 중이라서 케이크를 ___ 먹을래요.',
        options: ['안', '못'],
        answer: '안',
        why: '-을래요 shows your own choice, so use 안.',
      },
      {
        ko: '저는 운전을 ___ 해요. 면허가 없어요.',
        options: ['안', '못'],
        answer: '못',
        why: 'Without a license you are not able to drive, so use 못.',
      },
      {
        ko: '오늘은 날씨가 ___ 추워요.',
        options: ['안', '못'],
        answer: '안',
        why: '춥다 describes the weather, and describing words use 안.',
      },
    ],
  },
  {
    id: 'speech-levels',
    title: '반말 vs 존댓말 (-아/어 vs -아요/어요 vs -(스)ㅂ니다)',
    items: [
      {
        form: '-아/어',
        meaning: 'Casual: close friends, younger family, children.',
        example: { ko: '밥 먹었어?', en: 'Did you eat?' },
      },
      {
        form: '-아요/어요',
        meaning: 'Polite: the everyday safe choice with adults you meet.',
        example: { ko: '밥 먹었어요?', en: 'Did you eat?' },
      },
      {
        form: '-(스)ㅂ니다',
        meaning: 'Formal: news, announcements, presentations, interviews.',
        example: { ko: '다음 역은 서울역입니다.', en: 'The next station is Seoul Station.' },
      },
    ],
    tip: 'When in doubt, use -아요/어요. Switch to casual only when the other person is close to you or younger and you both agree.',
    quiz: [
      {
        ko: '(to your best friend) 지금 어디 ___',
        options: ['가?', '가요?', '갑니까?'],
        answer: '가?',
        why: 'Best friends use casual speech with each other.',
      },
      {
        ko: '(to a shop clerk) 이거 ___',
        options: ['얼마야?', '얼마예요?', '얼마입니까?'],
        answer: '얼마예요?',
        why: 'With a stranger in a shop, the polite -요 ending is normal. -ㅂ니까 sounds stiff here.',
      },
      {
        ko: '(subway announcement) 이번 역은 시청역___',
        options: ['이야.', '이에요.', '입니다.'],
        answer: '입니다.',
        why: 'Public announcements use the formal -(스)ㅂ니다 ending.',
      },
      {
        ko: '(to a coworker you just met) 저는 마케팅팀에서 ___',
        options: ['일해.', '일해요.', '일합니다.'],
        answer: '일해요.',
        why: 'In small talk with a new coworker, -요 is friendly and polite. -ㅂ니다 fits a meeting or interview better.',
      },
    ],
  },
];
