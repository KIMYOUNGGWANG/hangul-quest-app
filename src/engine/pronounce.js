// 표준 발음법 규칙 엔진. 어절(공백으로 나뉜 한글 덩어리)마다 음절 경계를 왼쪽부터 처리한다.
// 자모 분해·조합은 다른 모듈에 기대지 않도록 여기서 유니코드 계산으로 직접 한다.

const CHO = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
const JUNG = [...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'];
const JONG = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
const BASE = 0xac00;

const isSyllable = (ch) => ch >= '가' && ch <= '힣';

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

export const RULE_INFO = {
  liaison: {
    name: 'Liaison',
    nameKo: '연음',
    en: 'When a syllable ends in a consonant and the next one starts with the silent ㅇ, the consonant slides over and is said as the start of the next syllable.',
  },
  nasalization: {
    name: 'Nasalization',
    nameKo: '비음화',
    en: 'A final ㄱ, ㄷ or ㅂ before ㄴ or ㅁ turns into the nasal sound ㅇ, ㄴ or ㅁ. ㄹ after most consonants is also said as ㄴ.',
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
    en: 'After a final ㄱ, ㄷ or ㅂ sound, the next ㄱ, ㄷ, ㅂ, ㅅ or ㅈ is said tense, like ㄲ, ㄸ, ㅃ, ㅆ or ㅉ.',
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
  cluster: {
    name: 'Double final simplification',
    nameKo: '겹받침 단순화',
    en: 'A double final consonant (like ㄺ or ㅄ) keeps only one of its two sounds unless a vowel follows.',
  },
};

// 앞 음절 a와 뒤 음절 b 사이의 경계 하나를 처리한다.
function boundary(a, b, rules) {
  const rec = (id, change, msg) => {
    const from = compose(a) + compose(b);
    change();
    const to = compose(a) + compose(b);
    rules.push({ id, from, to, en: `${msg} (${from} → [${to}]).` });
  };

  if (!a.f) return;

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
    if (b.m === 'ㅣ' && PALATAL[moving]) {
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
      if (last === 'ㄷ' && b.m === 'ㅣ') {
        rec('palatalization', () => { b.i = 'ㅊ'; }, 'The ㅌ made from ㄷ + ㅎ softens into ㅊ before ㅣ');
      }
    }
  }
  if (!a.f) return;

  // 4. 겹받침 단순화 (ㄺ 뒤 ㄱ은 ㄹ을 남긴다: 읽고 → [일꼬])
  let stemTense = false;
  if (SPLIT[a.f]) {
    const F = a.f;
    const keep = F === 'ㄺ' && b.i === 'ㄱ' ? 'ㄹ' : CLUSTER_KEEP[F];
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
  if (a.f === 'ㄴ' && b.i === 'ㄹ') {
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

function pronounceRun(run, rules) {
  const syl = [...run].map(decompose);
  for (let k = 0; k < syl.length - 1; k++) boundary(syl[k], syl[k + 1], rules);
  wordEnd(syl[syl.length - 1], rules);
  return syl.map(compose).join('');
}

export function pronounce(text) {
  const rules = [];
  let output = '';
  let run = '';
  for (const ch of text) {
    if (isSyllable(ch)) {
      run += ch;
      continue;
    }
    if (run) output += pronounceRun(run, rules);
    run = '';
    output += ch;
  }
  if (run) output += pronounceRun(run, rules);
  return { output, rules };
}
