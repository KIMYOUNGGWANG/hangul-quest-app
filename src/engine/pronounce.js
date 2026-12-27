// 표준 발음법 규칙 엔진. 어절(공백으로 나뉜 한글 덩어리)마다 음절 경계를 왼쪽부터 처리한다.
// 자모 분해·조합은 다른 모듈에 기대지 않도록 여기서 유니코드 계산으로 직접 한다.

const CHO = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
const JUNG = [...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'];
const JONG = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
const BASE = 0xac00;

function decompose(ch) {
  const n = ch.charCodeAt(0) - BASE;
  return { i: CHO[Math.floor(n / 588)], m: JUNG[Math.floor((n % 588) / 28)], f: JONG[n % 28] };
}

const compose = ({ i, m, f }) =>
  String.fromCharCode(BASE + CHO.indexOf(i) * 588 + JUNG.indexOf(m) * 28 + JONG.indexOf(f));

// 겹받침: [앞 자음, 뒤 자음]
const SPLIT = {
  ㄳ: ['ㄱ', 'ㅅ'], ㄵ: ['ㄴ', 'ㅈ'], ㄶ: ['ㄴ', 'ㅎ'], ㄺ: ['ㄹ', 'ㄱ'], ㄻ: ['ㄹ', 'ㅁ'], ㄼ: ['ㄹ', 'ㅂ'],
  ㄽ: ['ㄹ', 'ㅅ'], ㄾ: ['ㄹ', 'ㅌ'], ㄿ: ['ㄹ', 'ㅍ'], ㅀ: ['ㄹ', 'ㅎ'], ㅄ: ['ㅂ', 'ㅅ'],
};
// 자음 앞·어말에서 겹받침이 남기는 소리
const CLUSTER_KEEP = {
  ㄳ: 'ㄱ', ㄵ: 'ㄴ', ㄶ: 'ㄴ', ㄺ: 'ㄱ', ㄻ: 'ㅁ', ㄼ: 'ㄹ', ㄽ: 'ㄹ', ㄾ: 'ㄹ', ㄿ: 'ㅂ', ㅀ: 'ㄹ', ㅄ: 'ㅂ',
};
// 받침 7대표음
const NEUTRAL = { ㄲ: 'ㄱ', ㅋ: 'ㄱ', ㅅ: 'ㄷ', ㅆ: 'ㄷ', ㅈ: 'ㄷ', ㅊ: 'ㄷ', ㅌ: 'ㄷ', ㅎ: 'ㄷ', ㅍ: 'ㅂ' };
const TENSE = { ㄱ: 'ㄲ', ㄷ: 'ㄸ', ㅂ: 'ㅃ', ㅅ: 'ㅆ', ㅈ: 'ㅉ' };
const NASAL = { ㄱ: 'ㅇ', ㄷ: 'ㄴ', ㅂ: 'ㅁ' };
// 받침 ㅎ 뒤 예사소리 → 거센소리
const ASP_AFTER_H = { ㄱ: 'ㅋ', ㄷ: 'ㅌ', ㅈ: 'ㅊ' };
// 받침 + 다음 음절 첫소리 ㅎ → 거센소리
const ASP_BEFORE_H = {
  ㄱ: 'ㅋ', ㄲ: 'ㅋ', ㅋ: 'ㅋ', ㄷ: 'ㅌ', ㅅ: 'ㅌ', ㅆ: 'ㅌ', ㅊ: 'ㅌ', ㅌ: 'ㅌ', ㅈ: 'ㅊ', ㅂ: 'ㅍ', ㅍ: 'ㅍ',
};
const PALATAL = { ㄷ: 'ㅈ', ㅌ: 'ㅊ' };
const H_FINAL_REST = { ㅎ: '', ㄶ: 'ㄴ', ㅀ: 'ㄹ' };
const OBSTRUENT_FINAL = new Set(['ㄱ', 'ㄷ', 'ㅂ']);
const STEM_TENSE_CLUSTER = new Set(['ㄵ', 'ㄻ', 'ㄼ', 'ㄾ']);
const STEM_TENSE_INITIAL = new Set(['ㄱ', 'ㄷ', 'ㅅ', 'ㅈ']);
const L_TO_N_AFTER = new Set(['ㅁ', 'ㅇ', 'ㄱ', 'ㄷ', 'ㅂ']);

// ㄴ 첨가(표준 발음법 제29항)가 일어나는 말. |에서 ㄴ이 붙는다. 글자만으로는 알 수 없어서(식용유는 붙고 석유는 안 붙는다) 목록으로 둔다.
// '별일까'처럼 '이다'가 붙은 말과 헷갈리는 것은 넣지 않는다.
const N_INSERTION = [
  '십|육', '백|육', '천|육', '만|육',
  ...['열', '스물', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔'].flatMap((ten) => [`${ten}|여섯`, `${ten}|여덟`]),
  '서울|역', '용산|역', '강남|역', '신촌|역', '잠실|역', '명동|역', '시청|역', '부산|역', '대전|역', '인천|역', '지하철|역', '전철|역',
  '꽃|잎', '나뭇|잎', '깻|잎', '솔|잎', '풀|잎', '찻|잎', '단풍|잎',
  '집안|일', '볼|일', '옛|일', '뒷|일', '웬|일',
  '한|여름', '첫|여름', '늦|여름', '색|연필', '담|요', '솜|이불', '홑|이불', '맨|입', '눈|요기', '신|여성', '직행|열차',
  '알|약', '물|약', '두통|약', '내복|약', '식용|유', '휘발|유', '영업|용', '콩|엿', '업신|여기', '업신|여겨',
].map((entry) => ({ word: entry.replace('|', ''), at: entry.indexOf('|') }));

// 아래 목록도 글자만으로는 알 수 없는 말이다. 어절의 맨 앞에서만 찾는다: '물가'는 [물까]지만 '선물가게'는 그대로다. | 뒤에는 정규식을 쓴다.
const wordList = (entries) =>
  entries.map((entry) => {
    const at = entry.indexOf('|');
    return { pattern: new RegExp(`^${entry.slice(0, at)}(?=${entry.slice(at + 1)})`), at };
  });

// 합성어·한자어·어간 뒤에서 된소리가 나는 말. '신고'(신다/신고하다)처럼 뜻에 따라 갈리는 것은 넣지 않는다.
const TENSE_WORDS = wordList([
  '물|고기', '비빔|밥', '비빔|국수', '아침|밥', '점심|밥', '눈|사람', '눈|동자', '눈|빛', '달|빛', '봄|비(?!빔)', '손|가락', '발|가락', '손|바닥', '발|바닥', '손|등', '발|등', '손|수건',
  '길|가(?!다|고|면|요)', '강|가', '물|가', '창|가', '산|길', '밤|길', '눈|길', '물|속', '산|속', '땅|속', '꿈|속', '마음|속', '물|병', '술|병', '술|잔', '물|감', '빵|집', '술|집', '술|자리', '일|자리', '별|자리',
  '안|방', '문|고리', '발|소리', '말|소리', '용|돈', '보름|달', '초승|달', '장|바구니',
  '열|쇠', '열|두', '열|둘', '열|세', '열|셋', '열|다섯', '칠|십', '팔|십', '일|등', '일|주일',
  '글|자', '문|자', '한|자(?!리|루)', '문|법', '헌|법', '요리|법', '사용|법', '맞춤|법', '장|점', '단|점', '초|점', '시|점', '관|점', '만|점', '문제|점', '공통|점', '차이|점',
  '인|기', '성|격', '인|격', '평|가', '사|건', '조|건', '용|건', '안|건', '여|권', '인|권', '증|권', '상품|권', '내|과', '외|과', '치|과', '안|과', '정형외|과', '이비인후|과', '학생|증', '신분|증', '면허|증', '운전면허|증',
  '갈|등', '갈|색', '갈|증', '결|단', '결|석', '결|승', '결|심', '결|정', '결|제', '글|재주', '골|동', '달|성', '물|질', '발|달', '발|상', '발|생', '발|송', '발|전', '벌|점', '별|장', '불|신', '설|득', '설|사', '설|정', '솔|직',
  '실|수', '실|습', '실|시', '실|제', '실|종', '열|대', '열|심', '열|정', '월|세', '일|단', '일|상', '일|생', '일|정', '일|종', '절|대', '질|서', '철|도', '철|저', '출|산', '출|생', '출|석', '출|시', '출|신', '출|장', '탈|세', '필|수', '필|자', '활|동', '활|자',
  '신|[다지]', '안|고', '남|다(?!르|른)', '남|고(?!생)', '남|지', '넘|[다고지]', '참|[다지]', '숨|[다고]', '심|[다고]', '담|[다고]', '감|[다고]', '검|[다고]',
]);
// ㄴ 뒤의 ㄹ이 ㄹㄹ이 아니라 ㄴㄴ이 되는 말
const N_KEEPING = wordList(['생산|[량력]', '의견|란', '판단|력', '결단|력', '표현|력', '추진|력', '정신|력', '입원|료', '상견|례', '횡단|로', '음운|론', '신|라면']);
// 받침이 대표음으로 바뀐 뒤에 넘어가는 말: 맛없다 → [마덥따]
const SPLIT_WORDS = wordList(['맛|없', '멋|없', '첫|인상', '겉|옷', '헛|웃음']);

// -(으)ㄹ로 시작하는 어미. '길게', '알지'처럼 어간의 ㄹ일 수도 있으면 앞 글자를 따진다. 옛 Safari(iOS 16.3까지)는 lookbehind를 못 읽어 앱이 안 열리므로 쓰지 않는다.
const FUTURE_ENDING = /^(.*[을할갈올볼될일])지|^(.*[을할갈올볼될일줄])[게걸]$|^(.+)(?:[게걸]요|거[예에]요|거야|겁니다)$|^(.+)수록/;
// 띄어 쓴 -(으)ㄹ 뒤에서 된소리가 나는 의존 명사
const DEPENDENT_NOUN =
  /^(?:것.*|거(?:[예에]요|야|고|다|니까|면|라고|라서|죠|지요?|든요|였어요)?|겁니[다까]|건(?:가요|지|데요?)?|[걸게]요?|수(?:[가는도를만]|밖에)?|데[가는도를]?|바[가를는에]?|적[이에도]?|곳(?:[이은을도에]|에서)?)$/;
const NOT_MODIFIER = new Set(['오늘', '내일', '매일', '정말', '사실', '서울']);

export const RULE_INFO = {
  liaison: {
    name: 'Liaison',
    nameKo: '연음',
    en: 'When a syllable ends in a consonant and the next one starts with the silent ㅇ, the consonant slides over and is said as the start of the next syllable.',
  },
  nasalization: {
    name: 'Nasalization',
    nameKo: '비음화',
    en: 'A final ㄱ, ㄷ or ㅂ before ㄴ or ㅁ turns into the nasal sound ㅇ, ㄴ or ㅁ. ㄹ after most consonants is also said as ㄴ, and in a few words after ㄴ too.',
  },
  lateralization: {
    name: 'Lateralization',
    nameKo: '유음화',
    en: 'When ㄴ and ㄹ meet in either order, the ㄴ is said as ㄹ, giving a long "l" sound.',
  },
  aspiration: {
    name: 'Aspiration',
    nameKo: '거센소리되기',
    en: 'ㄱ, ㄷ, ㅂ or ㅈ next to ㅎ merge with it into the breathy sounds ㅋ, ㅌ, ㅍ or ㅊ.',
  },
  palatalization: {
    name: 'Palatalization',
    nameKo: '구개음화',
    en: 'A final ㄷ or ㅌ followed by 이 is said as ㅈ or ㅊ instead of simply moving over.',
  },
  tensification: {
    name: 'Tensification',
    nameKo: '된소리되기',
    en: 'After a final ㄱ, ㄷ or ㅂ sound, the next ㄱ, ㄷ, ㅂ, ㅅ or ㅈ is said tense, like ㄲ, ㄸ, ㅃ, ㅆ or ㅉ. It also happens after the ending -(으)ㄹ and inside some words, which are learned one by one.',
  },
  'h-deletion': {
    name: 'ㅎ deletion',
    nameKo: 'ㅎ 탈락',
    en: 'A final ㅎ goes silent before a vowel, and also before ㄴ when it is part of ㄶ or ㅀ.',
  },
  neutralization: {
    name: 'Final consonant neutralization',
    nameKo: '음절의 끝소리 규칙',
    en: 'At the end of a syllable only seven sounds exist (ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅇ), so other final consonants are said as the closest of these.',
  },
  'n-insertion': {
    name: 'ㄴ insertion',
    nameKo: 'ㄴ 첨가',
    en: 'In some compound words, a ㄴ sound is added when the first part ends in a consonant and the second starts with 이, 야, 여, 요 or 유. Spelling does not show it, so these words are learned one by one.',
  },
  cluster: {
    name: 'Double final simplification',
    nameKo: '겹받침 단순화',
    en: 'A double final consonant (like ㄺ or ㅄ) keeps only one of its two sounds unless a vowel follows.',
  },
  ui: {
    name: 'ㅢ after a consonant',
    nameKo: 'ㅢ 단순화',
    en: 'When ㅢ comes after a consonant in the same syllable, it is said as plain ㅣ.',
  },
};

const WORD_TENSE = 'This word is one where the sound turns tense although the spelling does not show it';
const FUTURE_TENSE = 'After the ending -(으)ㄹ, the next sound turns tense';

// 앞 음절 a와 뒤 음절 b 사이의 경계 하나를 처리한다.
// addN: ㄴ을 먼저 붙인다. tense: 된소리가 나는 이유. keepN: ㄴ 뒤의 ㄹ을 ㄴ으로 낸다. split: 받침을 대표음으로 바꾼 뒤 넘긴다.
// apart: 띄어 쓴 두 어절 사이라서 구개음화가 없다 (옷 이름 → [오 디름]).
function boundary(a, b, { addN, tense: tenseWhy, keepN, split, apart }, rules) {
  const rec = (id, change, msg) => {
    const from = compose(a) + compose(b);
    change();
    const to = compose(a) + compose(b);
    rules.push({ id, from, to, en: `${msg} (${from} → [${to}]).` });
  };

  if (!a.f) {
    if (tenseWhy) rec('tensification', () => { b.i = TENSE[b.i]; }, tenseWhy);
    return;
  }

  if (addN) rec('n-insertion', () => { b.i = 'ㄴ'; }, 'This word is a compound that adds a ㄴ sound where its two parts meet');

  if (split) {
    const F = a.f;
    const plain = NEUTRAL[F];
    rec('neutralization', () => { a.f = plain; }, `The two parts of this word are said separately, so the final ${F} becomes ${plain} before it moves over`);
  }

  // 1. 다음 음절이 모음으로 시작: ㅎ 탈락, 구개음화, 연음
  if (b.i === 'ㅇ') {
    const F = a.f;
    if (F === 'ㅇ') return;
    if (F === 'ㅎ') {
      rec('h-deletion', () => { a.f = ''; }, 'ㅎ at the end of a syllable goes silent before a vowel');
      return;
    }
    if (F === 'ㄶ' || F === 'ㅀ') {
      const rest = H_FINAL_REST[F];
      rec('h-deletion', () => { a.f = rest; }, `The ㅎ in the double final ${F} goes silent before a vowel, leaving ${rest}`);
    }
    const G = a.f;
    const [keep, moving] = SPLIT[G] || ['', G];
    if (!split && !apart && b.m === 'ㅣ' && PALATAL[moving]) {
      const soft = PALATAL[moving];
      rec('palatalization', () => { a.f = keep; b.i = soft; }, `${moving} before 이 softens into ${soft} instead of simply moving over`);
      return;
    }
    const where = SPLIT[G] ? `In the double final ${G}, ${moving}` : moving;
    rec('liaison', () => { a.f = keep; b.i = moving; }, `${where} moves over to the next syllable because it starts with a silent ㅇ`);
    if (SPLIT[G] && moving === 'ㅅ') {
      rec('tensification', () => { b.i = 'ㅆ'; }, `The ㅅ that moved over after ${keep} is said tense as ㅆ`);
    }
    return;
  }

  // 2. 받침 ㅎ(ㄶ, ㅀ) + 자음
  const hRest = H_FINAL_REST[a.f];
  if (hRest !== undefined) {
    const F = a.f;
    if (ASP_AFTER_H[b.i]) {
      const plain = b.i;
      const asp = ASP_AFTER_H[plain];
      rec('aspiration', () => { a.f = hRest; b.i = asp; }, `The final ㅎ merges with the next ${plain} into the breathy sound ${asp}`);
    } else if (b.i === 'ㅅ') {
      rec('tensification', () => { a.f = hRest; b.i = 'ㅆ'; }, 'The final ㅎ is not said before ㅅ and makes it tense, so ㅅ becomes ㅆ');
    } else if (b.i === 'ㄴ' && hRest) {
      rec('h-deletion', () => { a.f = hRest; }, `The ㅎ in the double final ${F} goes silent before ㄴ`);
    }
  }

  // 3. 받침 + 첫소리 ㅎ → 거센소리
  if (b.i === 'ㅎ') {
    const [keep, last] = ['ㄺ', 'ㄼ', 'ㄵ'].includes(a.f) ? SPLIT[a.f] : ['', a.f];
    const asp = ASP_BEFORE_H[last];
    if (asp) {
      rec('aspiration', () => { a.f = keep; b.i = asp; }, `${last} and the following ㅎ merge into the breathy sound ${asp}`);
      if (!apart && last === 'ㄷ' && b.m === 'ㅣ') {
        rec('palatalization', () => { b.i = 'ㅊ'; }, 'The ㅌ made from ㄷ + ㅎ softens into ㅊ before ㅣ');
      }
    }
  }
  if (!a.f) return;

  // 4. 겹받침 단순화 (ㄺ 뒤 ㄱ은 ㄹ을 남긴다: 읽고 → [일꼬])
  let stemTense = false;
  if (SPLIT[a.f]) {
    const F = a.f;
    const isBalp = F === 'ㄼ' && a.m === 'ㅏ' && (a.i === 'ㅂ' || a.i === 'ㅃ'); // 밟다만 ㅂ을 남긴다: [밥따]
    const keep = isBalp ? 'ㅂ' : F === 'ㄺ' && b.i === 'ㄱ' ? 'ㄹ' : CLUSTER_KEEP[F];
    stemTense = STEM_TENSE_CLUSTER.has(F) || (F === 'ㄺ' && keep === 'ㄹ');
    rec('cluster', () => { a.f = keep; }, `Only one consonant of the double final ${F} is pronounced before another consonant: ${keep}`);
  }

  // 5. 음절의 끝소리 규칙
  if (NEUTRAL[a.f]) {
    const F = a.f;
    const plain = NEUTRAL[F];
    rec('neutralization', () => { a.f = plain; }, `A final ${F} is said like ${plain} when another consonant follows`);
  }

  // 6. 된소리되기
  if (TENSE[b.i] && (OBSTRUENT_FINAL.has(a.f) || (stemTense && STEM_TENSE_INITIAL.has(b.i)))) {
    const plain = b.i;
    const tense = TENSE[plain];
    rec('tensification', () => { b.i = tense; }, `${plain} after the final ${a.f} sound becomes the tense sound ${tense}`);
  } else if (tenseWhy && TENSE[b.i]) {
    rec('tensification', () => { b.i = TENSE[b.i]; }, tenseWhy);
  }

  // 7. 비음화 (ㄹ의 비음화 먼저: 협력 → 협녁 → [혐녁])
  if (b.i === 'ㄹ' && L_TO_N_AFTER.has(a.f)) {
    rec('nasalization', () => { b.i = 'ㄴ'; }, `ㄹ after ${a.f} is said as ㄴ`);
  }
  if (NASAL[a.f] && (b.i === 'ㄴ' || b.i === 'ㅁ')) {
    const F = a.f;
    const nasal = NASAL[F];
    rec('nasalization', () => { a.f = nasal; }, `${F} before ${b.i} turns into ${nasal} so the two sounds flow`);
  }

  // 8. 유음화
  if (keepN) {
    rec('nasalization', () => { b.i = 'ㄴ'; }, 'In this word ㄹ after ㄴ is said as ㄴ, instead of both turning into ㄹ');
  } else if (a.f === 'ㄴ' && b.i === 'ㄹ') {
    rec('lateralization', () => { a.f = 'ㄹ'; }, 'ㄴ before ㄹ turns into ㄹ, giving a long "l" sound');
  } else if (a.f === 'ㄹ' && b.i === 'ㄴ') {
    rec('lateralization', () => { b.i = 'ㄹ'; }, 'ㄴ after ㄹ turns into ㄹ, giving a long "l" sound');
  }
}

// 어절 끝 음절의 받침: 겹받침 단순화 → 7대표음
function wordEnd(s, rules) {
  const rec = (id, change, msg) => {
    const from = compose(s);
    change();
    const to = compose(s);
    rules.push({ id, from, to, en: `${msg} (${from} → [${to}]).` });
  };
  if (SPLIT[s.f]) {
    const F = s.f;
    const keep = CLUSTER_KEEP[F];
    rec('cluster', () => { s.f = keep; }, `Only one consonant of the double final ${F} is pronounced at the end of a word: ${keep}`);
  }
  if (NEUTRAL[s.f]) {
    const F = s.f;
    const plain = NEUTRAL[F];
    rec('neutralization', () => { s.f = plain; }, `A final ${F} at the end of a word is said like ${plain}`);
  }
}

// ㄴ이 붙는 음절의 위치
function insertions(run) {
  const found = new Set();
  for (const { word, at } of N_INSERTION) {
    for (let start = run.indexOf(word); start !== -1; start = run.indexOf(word, start + 1)) found.add(start + at);
  }
  return found;
}

const wordMarks = (list, run) => new Set(list.filter(({ pattern }) => pattern.test(run)).map(({ at }) => at));

const endsInL = (run) => decompose(run.at(-1)).f === 'ㄹ';

function pronounceRun(run, rules) {
  const added = insertions(run);
  const tenseWords = wordMarks(TENSE_WORDS, run);
  const keepN = wordMarks(N_KEEPING, run);
  const split = wordMarks(SPLIT_WORDS, run);
  const stem = run.match(FUTURE_ENDING)?.slice(1).find(Boolean);
  const future = stem && endsInL(stem) ? stem.length : -1;

  const syl = [...run].map(decompose);
  for (const s of syl) {
    if (s.m !== 'ㅢ' || s.i === 'ㅇ') continue;
    const from = compose(s);
    s.m = 'ㅣ';
    rules.push({ id: 'ui', from, to: compose(s), en: `ㅢ after a consonant is said as ㅣ (${from} → [${compose(s)}]).` });
  }
  for (let k = 0; k < syl.length - 1; k++) {
    const at = k + 1;
    const tense = at === future ? FUTURE_TENSE : tenseWords.has(at) && WORD_TENSE;
    boundary(syl[k], syl[at], { addN: added.has(at), tense, keepN: keepN.has(at), split: split.has(at) }, rules);
  }
  wordEnd(syl[syl.length - 1], rules);
  return syl.map(compose).join('');
}

// 띄어 쓴 '-(으)ㄹ + 의존 명사'인지. '전화를 걸 수', '선물을 줄 거예요'의 걸·줄은 동사라서 뒤 어절까지 본다.
function followsFuture(before, run, after = '') {
  if (!endsInL(before) || NOT_MODIFIER.has(before)) return false;
  if (/^줄[은도을만]?$/.test(run)) return /^[알아몰모]/.test(after);
  if (/^[걸건]$/.test(run) && (before.endsWith('를') || after === '때' || DEPENDENT_NOUN.test(after))) return false;
  return DEPENDENT_NOUN.test(run);
}

// 띄어 쓴 두 어절을 한 호흡에 이어 말할 때 ㄴ이 붙는 자리 (표준 발음법 제29항 붙임 2: 할 일[할릴], 옷 입다[온닙따]).
// 글자만으로는 알 수 없어서('삼 일'은 [사밀]) 앞뒤 말을 좁게 정해 둔다.
const SINO_ENDING_L = /^(?:[이삼사오육칠팔구]?십)?[일칠팔]$/;
const NATIVE_TENS = new Set(['열', '스물', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔']);
const BEFORE_WORK = new Set(['무슨', '어떤', '다른', '한', '하는', '많은']);
const BEFORE_WEAR = new Set(['안', '못', '잘', '옷', '꼭', '다']);

function addsNBetween(before, run) {
  if (decompose(before.at(-1)).f === '') return false;
  if (/^(?:여섯|여덟)/.test(run)) return NATIVE_TENS.has(before);
  if (run.startsWith('요일')) return before === '무슨';
  if (/^[입잊][다어고은을었는지]/.test(run)) return BEFORE_WEAR.has(before) || before.endsWith('을');
  if (/^일(?:[이을은도]|이에요|입니다)?$/.test(run)) {
    if (BEFORE_WORK.has(before)) return true;
    return endsInL(before) && !NOT_MODIFIER.has(before) && !SINO_ENDING_L.test(before);
  }
  return false;
}

// 띄어 쓴 어절 사이를 잇는다. 앞 어절이 ㄱ, ㄷ, ㅂ 소리로 끝날 때와 ㄴ이 붙을 때만 바꾼다: 이때는 이어 말하면 반드시 소리가 달라진다.
// ㄴ, ㄹ, ㅁ으로 끝나는 말의 연음(오늘 아침 → [오느 라침])은 천천히 말하면 일어나지 않아서 그대로 둔다. 띄어쓰기는 결과에 남긴다.
function link(before, said, next, rules) {
  const a = decompose(said.prev.at(-1));
  const b = decompose(said.next[0]);
  const addN = addsNBetween(before, next);
  if (!addN && !OBSTRUENT_FINAL.has(a.f)) return said;
  const from = rules.length;
  boundary(a, b, { addN, apart: true }, rules);
  for (const rule of rules.slice(from)) {
    // boundary는 두 음절을 붙여서 적는다. 여기서는 띄어 쓴 자리를 보여 준다.
    rule.en = rule.en.replace(`(${rule.from} → [${rule.to}])`, `(${rule.from[0]} ${rule.from.slice(1)} → [${rule.to[0]} ${rule.to.slice(1)}])`);
    rule.from = `${rule.from[0]} ${rule.from.slice(1)}`;
    rule.to = `${rule.to[0]} ${rule.to.slice(1)}`;
  }
  return { prev: said.prev.slice(0, -1) + compose(a), next: compose(b) + said.next.slice(1) };
}

export function pronounce(text) {
  const rules = [];
  // 짝수 번째는 한글이 아닌 부분, 홀수 번째는 한글 어절
  const parts = text.split(/([가-힣]+)/);
  const spaced = (index) => /^\s+$/.test(parts[index]);
  const output = parts.map((part, index) => {
    if (index % 2 === 0) return part;
    const said = pronounceRun(part, rules);
    if (index < 3 || !spaced(index - 1)) return said;
    if (!followsFuture(parts[index - 2], part, spaced(index + 1) ? parts[index + 2] : '')) return said;
    const first = decompose(said[0]);
    const tense = compose({ ...first, i: TENSE[first.i] });
    const last = parts[index - 2].at(-1);
    rules.push({ id: 'tensification', from: `${last} ${said[0]}`, to: `${last} ${tense}`, en: `${FUTURE_TENSE} (${last} ${said[0]} → [${last} ${tense}]).` });
    return tense + said.slice(1);
  });
  for (let index = 3; index < parts.length; index += 2) {
    if (!spaced(index - 1)) continue;
    const linked = link(parts[index - 2], { prev: output[index - 2], next: output[index] }, parts[index], rules);
    output[index - 2] = linked.prev;
    output[index] = linked.next;
  }
  return { output: output.join(''), rules };
}
