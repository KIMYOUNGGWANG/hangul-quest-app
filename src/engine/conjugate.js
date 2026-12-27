import { compose, decompose } from './hangul.js';

export const FORMS = ['casual', 'polite', 'formal', 'honorificPolite', 'pastPolite'];

export const FORM_INFO = {
  casual: { label: '반말 (해체)', en: 'Casual', when: 'With close friends, younger people, or children.' },
  polite: { label: '해요체', en: 'Polite', when: 'Everyday polite speech with strangers, coworkers, and acquaintances.' },
  formal: { label: '합쇼체', en: 'Formal', when: 'Announcements, news, presentations, and formal business settings.' },
  honorificPolite: { label: '-(으)세요', en: 'Honorific polite', when: 'Talking about or to someone you respect, such as elders, customers, or teachers.' },
  pastPolite: { label: '-았/었어요', en: 'Past polite', when: 'Politely saying something happened in the past.' },
};

const BRIGHT_VOWELS = ['ㅏ', 'ㅑ', 'ㅗ'];
const CONTRACTIONS = { ㅗ: 'ㅘ', ㅜ: 'ㅝ', ㅣ: 'ㅕ', ㅚ: 'ㅙ' };
const ABSORBING_VOWELS = ['ㅏ', 'ㅓ', 'ㅐ', 'ㅔ', 'ㅕ'];
const BIEUP_WA_STEMS = ['돕', '곱'];

const lastChar = (s) => s[s.length - 1];
const withoutLast = (s) => s.slice(0, -1);
const parts = (s) => decompose(lastChar(s));
const replaceLast = (s, changes) => withoutLast(s) + compose({ ...parts(s), ...changes });
const isBright = (syllable) => BRIGHT_VOWELS.includes(decompose(syllable).medial);
const harmonyEnding = (stem) => (isBright(lastChar(stem)) ? '아' : '어');

function analyze(verb) {
  const stem = verb.dict.slice(0, -1);
  const { medial, final } = parts(stem);
  if (verb.irregular) return { stem, kind: verb.irregular };
  if (lastChar(stem) === '하') return { stem, kind: 'hada' };
  if (final === 'ㄹ') return { stem, kind: 'rieul' };
  if (final !== '') return { stem, kind: 'consonant' };
  if (medial === 'ㅡ') return { stem, kind: 'eu' };
  return { stem, kind: 'vowel' };
}

function infinitive({ stem, kind }) {
  switch (kind) {
    case 'hada':
      return { form: withoutLast(stem) + '해', step: "하다 verbs: 하 + 여 becomes 해." };
    case 'ㅂ': {
      const ending = BIEUP_WA_STEMS.includes(lastChar(stem)) ? '와' : '워';
      return { form: replaceLast(stem, { final: '' }) + ending, step: `ㅂ irregular: the final ㅂ turns into 우, and 우 + 아/어 becomes '${ending}'.` };
    }
    case 'ㄷ': {
      const changed = replaceLast(stem, { final: 'ㄹ' });
      return { form: changed + harmonyEnding(stem), step: 'ㄷ irregular: before a vowel, the final ㄷ becomes ㄹ.' };
    }
    case 'ㅅ':
      return { form: replaceLast(stem, { final: '' }) + harmonyEnding(stem), step: 'ㅅ irregular: before a vowel, the final ㅅ drops, and the vowels do not merge.' };
    case 'ㅎ': {
      const { medial } = parts(stem);
      const merged = medial === 'ㅑ' ? 'ㅒ' : 'ㅐ';
      return { form: replaceLast(stem, { medial: merged, final: '' }), step: `ㅎ irregular: the final ㅎ drops and ${medial} + 아/어 merges into ${merged}.` };
    }
    case '르': {
      const body = withoutLast(stem);
      const ending = isBright(lastChar(body)) ? '라' : '러';
      return { form: replaceLast(body, { final: 'ㄹ' }) + ending, step: `르 irregular: 르 loses its ㅡ, an extra ㄹ attaches to the previous syllable, giving '${ending}'.` };
    }
    case 'rieul':
    case 'consonant': {
      const ending = harmonyEnding(stem);
      return { form: stem + ending, step: `The stem ends in a consonant and its last vowel is ${parts(stem).medial}, so add '${ending}'.` };
    }
    case 'eu': {
      const body = withoutLast(stem);
      const medial = body && isBright(lastChar(body)) ? 'ㅏ' : 'ㅓ';
      return { form: replaceLast(stem, { medial }), step: `으 drop: the stem's ㅡ disappears before 아/어, leaving ${medial}.` };
    }
    default: {
      const { medial } = parts(stem);
      if (ABSORBING_VOWELS.includes(medial)) {
        return { form: stem, step: `The stem ends in ${medial}, which absorbs 아/어, so nothing is added.` };
      }
      if (CONTRACTIONS[medial]) {
        return { form: replaceLast(stem, { medial: CONTRACTIONS[medial] }), step: `Vowel contraction: ${medial} + 아/어 merges into ${CONTRACTIONS[medial]}.` };
      }
      return { form: stem + '어', step: `The stem ends in ${medial}, so add '어' without merging.` };
    }
  }
}

function formalStem({ stem, kind }) {
  if (kind === 'rieul') {
    return { form: replaceLast(stem, { final: 'ㅂ' }) + '니다', step: 'ㄹ drop: the final ㄹ disappears before ㅂ, then add ㅂ니다.' };
  }
  if (parts(stem).final !== '') {
    return { form: stem + '습니다', step: 'The stem ends in a consonant, so add 습니다.' };
  }
  return { form: replaceLast(stem, { final: 'ㅂ' }) + '니다', step: 'The stem ends in a vowel, so attach ㅂ to it and add 니다.' };
}

function honorificStem({ stem, kind }) {
  switch (kind) {
    case 'rieul':
      return { form: replaceLast(stem, { final: '' }) + '세요', step: 'ㄹ drop: the final ㄹ disappears before ㅅ, then add 세요.' };
    case 'ㅂ':
      return { form: replaceLast(stem, { final: '' }) + '우세요', step: 'ㅂ irregular: the final ㅂ turns into 우, then add 세요.' };
    case 'ㄷ':
      return { form: replaceLast(stem, { final: 'ㄹ' }) + '으세요', step: 'ㄷ irregular: the final ㄷ becomes ㄹ before 으, then add 으세요.' };
    case 'ㅅ':
      return { form: replaceLast(stem, { final: '' }) + '으세요', step: 'ㅅ irregular: the final ㅅ drops before 으, then add 으세요.' };
    case 'ㅎ':
      return { form: replaceLast(stem, { final: '' }) + '세요', step: 'ㅎ irregular: the final ㅎ drops, leaving a vowel stem, then add 세요.' };
    case 'consonant':
      return { form: stem + '으세요', step: 'The stem ends in a consonant, so add 으세요.' };
    default:
      return { form: stem + '세요', step: 'The stem ends in a vowel, so add 세요.' };
  }
}

export function explain(verb, form) {
  const analysis = analyze(verb);
  const steps = [`Remove 다 from '${verb.dict}' to get the stem '${analysis.stem}'.`];

  if (form === 'formal' || form === 'honorificPolite') {
    const { form: result, step } = form === 'formal' ? formalStem(analysis) : honorificStem(analysis);
    steps.push(step, `Result: ${result}`);
    return { result, steps };
  }

  const inf = infinitive(analysis);
  steps.push(inf.step, `This gives the 아/어 form '${inf.form}'.`);
  let result;
  if (form === 'casual') {
    result = inf.form;
    steps.push('Casual speech uses the 아/어 form without 요.');
  } else if (form === 'polite') {
    result = inf.form + '요';
    steps.push('Add 요 to make it polite.');
  } else if (form === 'pastPolite') {
    result = replaceLast(inf.form, { final: 'ㅆ' }) + '어요';
    steps.push('For the past tense, attach ㅆ to the 아/어 form and add 어요.');
  } else {
    throw new Error(`Unknown form: ${form}`);
  }
  steps.push(`Result: ${result}`);
  return { result, steps };
}

// Past forms learners make by mistake, likeliest first. Uncontracted forms such as 보았어요 are correct, so they are left out.
export function pastMistakes(verb) {
  const { stem, kind } = analyze(verb);
  const inf = infinitive({ stem, kind }).form;
  const uncontracted = kind === 'vowel' ? `${stem}${isBright(lastChar(stem)) ? '았' : '었'}어요` : null;
  const answer = conjugate(verb, 'pastPolite');
  const guesses = [`${stem}었어요`, `${stem}았어요`, conjugate(verb, 'polite'), `${stem}했어요`, `${replaceLast(inf, { final: 'ㅆ' })}요`];
  return guesses.filter((guess) => guess !== answer && guess !== uncontracted);
}

export function conjugate(verb, form) {
  return explain(verb, form).result;
}
