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
  {
    id: 'eulgeyo-vs-eul-geoyeyo',
    title: '-(으)ㄹ게요 vs -(으)ㄹ 거예요',
    items: [
      {
        form: '-(으)ㄹ게요',
        meaning: 'I\'ll do it: an offer or promise you make to the listener, right now. Only for "I" or "we".',
        example: { ko: '제가 도와줄게요.', en: "I'll help you." },
      },
      {
        form: '-(으)ㄹ 거예요',
        meaning: 'Will / going to: a plan you already have, or a guess. Works for anyone and anything.',
        example: { ko: '주말에 부산에 갈 거예요.', en: "I'm going to Busan this weekend." },
      },
    ],
    tip: 'Are you offering or promising something to the listener? Use -(으)ㄹ게요. For plans, guesses, and anyone other than "I", use -(으)ㄹ 거예요.',
    quiz: [
      {
        ko: '(offering to carry a bag) 무거워 보여요. 제가 ___',
        options: ['들게요.', '들 거예요.'],
        answer: '들게요.',
        why: 'You are offering to do it for the listener, so use -(으)ㄹ게요.',
      },
      {
        ko: '내일은 비가 ___',
        options: ['올게요.', '올 거예요.'],
        answer: '올 거예요.',
        why: 'Rain cannot make a promise. A guess uses -(으)ㄹ 거예요.',
      },
      {
        ko: '민수 씨는 내년에 ___',
        options: ['결혼할게요.', '결혼할 거예요.'],
        answer: '결혼할 거예요.',
        why: 'You are talking about someone else, and -(으)ㄹ게요 only works for "I" or "we".',
      },
      {
        ko: '(the doorbell rings, to your family) 제가 ___',
        options: ['나갈게요.', '나갈 거예요.'],
        answer: '나갈게요.',
        why: 'You decide on the spot and tell the others, so use -(으)ㄹ게요.',
      },
    ],
  },
  {
    id: 'neyo-vs-jyo',
    title: '-네요 vs -죠',
    items: [
      {
        form: '-네요',
        meaning: 'You just noticed something, and it is new to you.',
        example: { ko: '한국어를 잘하시네요!', en: 'Oh, your Korean is good!' },
      },
      {
        form: '-죠 (-지요)',
        meaning: "Right? / isn't it?: you already know, and expect the listener to agree.",
        example: { ko: '오늘 덥죠?', en: "It's hot today, isn't it?" },
      },
    ],
    tip: 'New to you right now → -네요. You already know it and want a "yes" → -죠.',
    quiz: [
      {
        ko: '(your first taste of the soup) 와, 정말 ___',
        options: ['맛있네요!', '맛있죠!'],
        answer: '맛있네요!',
        why: 'You just found out how it tastes, so use -네요.',
      },
      {
        ko: '(you heard about it yesterday) 내일 시험이 ___',
        options: ['있네요?', '있죠?'],
        answer: '있죠?',
        why: 'You already know and are only checking, so use -죠.',
      },
      {
        ko: '(opening the curtains, surprised) 어, 눈이 ___',
        options: ['오네요!', '오죠!'],
        answer: '오네요!',
        why: 'You just noticed the snow. A discovery uses -네요.',
      },
      {
        ko: '(you cooked it and expect a yes) 이 김치 제가 만들었어요. ___',
        options: ['맛있네요?', '맛있죠?'],
        answer: '맛있죠?',
        why: 'You expect the listener to agree with you, so use -죠.',
      },
    ],
  },
  {
    id: 'man-vs-bakke',
    title: '만 vs 밖에',
    items: [
      {
        form: '만',
        meaning: 'Only. The verb stays as it is.',
        example: { ko: '물만 마셔요.', en: 'I only drink water.' },
      },
      {
        form: '밖에',
        meaning: 'Nothing but. The verb must be negative (안, 못, 없다, 모르다), and it often sounds like "that is too little".',
        example: { ko: '천 원밖에 없어요.', en: 'I have only 1,000 won.' },
      },
    ],
    tip: 'Look at the verb. If it is negative and you mean "only", use 밖에. If it is positive, or a request, use 만.',
    quiz: [
      {
        ko: '(there is water and nothing else) 냉장고에 물___ 없어요.',
        options: ['만', '밖에'],
        answer: '밖에',
        why: '없어요 is negative and you mean "nothing but water", so use 밖에. 물만 없어요 would mean water is the one thing missing.',
      },
      {
        ko: '저는 채소___ 먹어요. 고기는 안 먹어요.',
        options: ['만', '밖에'],
        answer: '만',
        why: '먹어요 is positive, so "only" is 만.',
      },
      {
        ko: '(you wanted to sleep longer) 어제 세 시간___ 못 잤어요.',
        options: ['만', '밖에'],
        answer: '밖에',
        why: '못 잤어요 is negative and three hours feels too short, so use 밖에.',
      },
      {
        ko: '(to a shop clerk) 사과 하나___ 주세요.',
        options: ['만', '밖에'],
        answer: '만',
        why: 'A request is positive, and 밖에 needs a negative verb.',
      },
    ],
  },
  {
    id: 'myeon-vs-ado',
    title: '-(으)면 vs -아도/어도',
    items: [
      {
        form: '-(으)면',
        meaning: 'If: the second part happens because of the first.',
        example: { ko: '시간이 있으면 전화하세요.', en: 'If you have time, call me.' },
      },
      {
        form: '-아도/어도',
        meaning: 'Even if: the second part happens anyway.',
        example: { ko: '비가 와도 갈 거예요.', en: "Even if it rains, I'll go." },
      },
    ],
    tip: 'Does the first part change the result? Then -(으)면. Is the result the same anyway? Then -아도/어도. The word 아무리 ("no matter how") goes with -아도/어도.',
    quiz: [
      {
        ko: '아무리 ___ 포기하지 마세요.',
        options: ['힘들면', '힘들어도'],
        answer: '힘들어도',
        why: '아무리 means "no matter how", and it goes with -아도/어도.',
      },
      {
        ko: '질문이 ___ 손을 드세요.',
        options: ['있으면', '있어도'],
        answer: '있으면',
        why: 'Raise your hand only if you have a question, so the first part decides: -(으)면.',
      },
      {
        ko: '약을 ___ 머리가 계속 아파요.',
        options: ['먹으면', '먹어도'],
        answer: '먹어도',
        why: 'The medicine did not change the result (계속, "still"), so use -아도/어도.',
      },
      {
        ko: '이 버튼을 ___ 문이 열려요.',
        options: ['누르면', '눌러도'],
        answer: '누르면',
        why: 'Pressing the button makes the door open, so use -(으)면.',
      },
    ],
  },
  {
    id: 'neun-vs-eul-geot-gatda',
    title: '-는 것 같다 vs -(으)ㄹ 것 같다',
    items: [
      {
        form: '-는 것 같다',
        meaning: 'It seems that ... now: a guess from what you see or hear. Adjectives take -(으)ㄴ.',
        example: { ko: '밖에 비가 오는 것 같아요.', en: 'It seems to be raining outside.' },
      },
      {
        form: '-(으)ㄹ 것 같다',
        meaning: 'It looks like it will ...: a guess about something not yet known.',
        example: { ko: '곧 비가 올 것 같아요.', en: 'It looks like it will rain soon.' },
      },
    ],
    tip: 'Is it happening now, and you have a sign of it? Use -는. Has it not happened yet? Use -(으)ㄹ.',
    quiz: [
      {
        ko: '하늘이 어두워요. 곧 눈이 ___ 것 같아요.',
        options: ['오는', '올'],
        answer: '올',
        why: '곧 means "soon". It has not happened yet, so use -(으)ㄹ.',
      },
      {
        ko: '(you hear music next door) 옆집에서 지금 파티를 ___ 것 같아요.',
        options: ['하는', '할'],
        answer: '하는',
        why: 'You hear it happening now, so use -는.',
      },
      {
        ko: '내일 시험은 ___ 것 같아요.',
        options: ['어려운', '어려울'],
        answer: '어려울',
        why: 'The exam is tomorrow, so you do not know yet: -(으)ㄹ.',
      },
      {
        ko: '(he is snoring) 민수 씨가 지금 ___ 것 같아요.',
        options: ['자는', '잘'],
        answer: '자는',
        why: 'The snoring tells you he is asleep right now, so use -는.',
      },
    ],
  },
  {
    id: 'go-itda-vs-a-itda',
    title: '-고 있다 vs -아/어 있다',
    items: [
      {
        form: '-고 있다',
        meaning: 'Be doing: the action is going on now.',
        example: { ko: '책을 읽고 있어요.', en: "I'm reading a book." },
      },
      {
        form: '-아/어 있다',
        meaning: 'The action is finished and the result stays: sitting, open, hung up.',
        example: { ko: '문이 열려 있어요.', en: 'The door is open.' },
      },
    ],
    tip: 'Action in progress → -고 있다. Result that stays → -아/어 있다. Clothes are special: 입고 있다 can also mean "be wearing".',
    quiz: [
      {
        ko: '동생은 지금 밥을 ___ 있어요.',
        options: ['먹고', '먹어'],
        answer: '먹고',
        why: 'Eating is going on now, so use -고 있다.',
      },
      {
        ko: '벽에 그림이 ___ 있어요.',
        options: ['걸고', '걸려'],
        answer: '걸려',
        why: 'Someone hung the picture and it stays there, so use -아/어 있다.',
      },
      {
        ko: '(he sat down ten minutes ago) 민수 씨는 의자에 ___ 있어요.',
        options: ['앉고', '앉아'],
        answer: '앉아',
        why: 'He already sat down and stays that way, so use -아/어 있다.',
      },
      {
        ko: '지금 친구를 ___ 있어요. 아직 안 왔어요.',
        options: ['기다리고', '기다려'],
        answer: '기다리고',
        why: 'The waiting is still going on, so use -고 있다.',
      },
    ],
  },
  {
    id: 'ji-vs-dongan',
    title: '-(으)ㄴ 지 vs 동안',
    items: [
      {
        form: '-(으)ㄴ 지',
        meaning: 'Since: how much time has passed since something happened. Followed by 되다 or 넘다.',
        example: { ko: '한국어를 배운 지 1년 됐어요.', en: "It's been a year since I started learning Korean." },
      },
      {
        form: '동안',
        meaning: 'For / during: how long something goes on.',
        example: { ko: '1년 동안 한국어를 배웠어요.', en: 'I learned Korean for a year.' },
      },
    ],
    tip: 'If the sentence ends in "time + 됐어요", use -(으)ㄴ 지. After a length of time or a noun like 방학, use 동안.',
    quiz: [
      {
        ko: '한국에 온 ___ 2년 됐어요.',
        options: ['지', '동안'],
        answer: '지',
        why: '2년 됐어요 counts the time since you came, so use -(으)ㄴ 지.',
      },
      {
        ko: '어제 세 시간 ___ 게임을 했어요.',
        options: ['지', '동안'],
        answer: '동안',
        why: 'Three hours is how long you played, so use 동안.',
      },
      {
        ko: '점심을 먹은 ___ 한 시간 됐어요.',
        options: ['지', '동안'],
        answer: '지',
        why: '한 시간 됐어요 counts the time since lunch, so use -(으)ㄴ 지.',
      },
      {
        ko: '방학 ___ 부산에서 일했어요.',
        options: ['지', '동안'],
        answer: '동안',
        why: '방학 is a period, and "during" a period is 동안.',
      },
    ],
  },
  {
    id: 'anida-vs-eopda',
    title: '아니다 vs 없다',
    items: [
      {
        form: 'N이/가 아니다',
        meaning: 'Is not: the opposite of 이다 ("to be").',
        example: { ko: '저는 학생이 아니에요.', en: 'I am not a student.' },
      },
      {
        form: 'N이/가 없다',
        meaning: 'There is no / do not have: the opposite of 있다.',
        example: { ko: '시간이 없어요.', en: "I don't have time." },
      },
    ],
    tip: 'Turn the sentence positive. If it would use 이에요/예요, the negative is 아니에요. If it would use 있어요, the negative is 없어요.',
    quiz: [
      {
        ko: '저는 의사가 ___ 간호사예요.',
        options: ['아니에요.', '없어요.'],
        answer: '아니에요.',
        why: 'You are saying what you are not. The opposite of 의사예요 is 의사가 아니에요.',
      },
      {
        ko: '지금 돈이 ___ 카드로 살게요.',
        options: ['아니에요.', '없어요.'],
        answer: '없어요.',
        why: 'You do not have money. The opposite of 있어요 is 없어요.',
      },
      {
        ko: '이건 제 가방이 ___ 제 가방은 검은색이에요.',
        options: ['아니에요.', '없어요.'],
        answer: '아니에요.',
        why: 'The bag is something else, not yours, so use 아니에요.',
      },
      {
        ko: '오늘은 약속이 ___ 같이 영화 볼까요?',
        options: ['아니에요.', '없어요.'],
        answer: '없어요.',
        why: 'You have no plans today, so use 없어요.',
      },
    ],
  },
];
