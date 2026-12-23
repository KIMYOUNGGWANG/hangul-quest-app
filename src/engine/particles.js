import { lastFinal } from './hangul.js';

export const PARTICLE_TYPES = ['topic', 'subject', 'object', 'and', 'direction'];

// [form after a final consonant (batchim), form after a vowel]
export const PARTICLE_PAIRS = {
  topic: ['은', '는'],
  subject: ['이', '가'],
  object: ['을', '를'],
  and: ['과', '와'],
  direction: ['으로', '로'],
};

const TYPE_NAMES = {
  topic: 'topic marker',
  subject: 'subject marker',
  object: 'object marker',
  and: "'and' particle",
  direction: 'direction marker',
};

const INVARIANT_PARTICLES = ['에서', '에', '도', '의'];

const TRAILING_PUNCTUATION = /[.,!?;:…"'’”)\]」』。、]+$/;

export function pickParticle(noun, type) {
  const [afterConsonant, afterVowel] = PARTICLE_PAIRS[type];
  const final = lastFinal(noun);
  if (type === 'direction') return final === '' || final === 'ㄹ' ? afterVowel : afterConsonant;
  return final === '' ? afterVowel : afterConsonant;
}

function particleType(particle) {
  return PARTICLE_TYPES.find((type) => PARTICLE_PAIRS[type].includes(particle));
}

function describeEnding(noun, type) {
  const final = lastFinal(noun);
  if (final === '') return 'ends in a vowel';
  if (type === 'direction' && final === 'ㄹ') return 'ends in ㄹ';
  return `ends in a consonant (${final})`;
}

export function checkSentence(sentence, nouns) {
  const issues = [];
  const words = [...nouns].map((n) => n.word).sort((a, b) => b.length - a.length);

  for (const match of sentence.matchAll(/\S+/g)) {
    const token = match[0].replace(TRAILING_PUNCTUATION, '');
    const noun = words.find((w) => token.startsWith(w));
    if (!noun) continue;

    const particle = token.slice(noun.length);
    if (particle === '' || INVARIANT_PARTICLES.includes(particle)) continue;
    const type = particleType(particle);
    if (!type) continue;

    const expected = pickParticle(noun, type);
    if (particle === expected) continue;

    const start = match.index + noun.length;
    issues.push({
      start,
      end: start + particle.length,
      token,
      noun,
      particle,
      expected,
      type,
      message: `'${noun}' ${describeEnding(noun, type)}, so use '${expected}' instead of '${particle}' (${TYPE_NAMES[type]}).`,
    });
  }
  return issues;
}
