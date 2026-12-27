import { checkSentence } from './particles.js';

const WHY = {
  action: 'The place where you do something takes 에서.',
  place: 'The place where you go, arrive or live takes 에.',
  being: 'The place where something is takes 에.',
  time: 'A time takes 에.',
  object: 'The thing the verb acts on takes 을 or 를.',
  subject: 'With 있어요, 없어요 and describing words, the thing you talk about takes 이 or 가.',
  receiver: 'The person who gets something takes 에게.',
  copula: 'After a consonant it is 이에요. After a vowel it is 예요.',
};

const shared = (a, b) => {
  let length = 0;
  while (length < a.length && a[length] === b[length]) length += 1;
  return a.slice(0, length);
};

function trapReason({ blocks, traps }, trap) {
  const right = blocks.reduce((best, block) => (shared(block, trap).length > shared(best, trap).length ? block : best));
  if (traps[trap] === 'batchim') return checkSentence(trap, [{ word: shared(right, trap) }])[0].message;
  return `Use ${right}, not ${trap}. ${WHY[traps[trap]]}`;
}

// What is wrong with the blocks in this order, one sentence per mistake. Empty when it is right.
// The verb comes last (`lastRule` words it for sentences that may end in something else) and joined blocks stay together. Everything else may change places, and 저는 may be left out.
export function sentenceProblems(sentence, order) {
  const { blocks, parts, traps } = sentence;
  const used = order.filter((block) => block in traps);
  if (used.length > 0) return used.map((trap) => trapReason(sentence, trap));

  const missing = blocks.filter((block) => block !== '저는' && !order.includes(block));
  if (missing.length > 0) return [`Still missing: ${missing.join(', ')}.`];

  const verb = blocks.at(-1);
  if (order.at(-1) !== verb) return [`${sentence.lastRule ?? 'The verb goes last'}: ${verb}.`];

  return parts.flatMap((part) => part.slice(1).flatMap((block, index) => (order[order.indexOf(part[index]) + 1] === block ? [] : [`${part[index]} goes right before ${block}.`])));
}
