// What to type on the Korean keyboard, in five stages. Stages 1 to 4 take words the app already teaches,
// sorted by what their letters ask of the keyboard. Stage 5 is short messages.
import { levelOf } from '../engine/keyboard.js';
import { NOUNS } from './nouns.js';

const MAX_SYLLABLES = 3;
const words = (level) => NOUNS.filter(({ word }) => [...word].length <= MAX_SYLLABLES && levelOf(word) === level).map(({ word, en }) => ({ ko: word, en }));

// [Korean, English]. No punctuation: the practice keyboard has letters and a space bar.
const MESSAGES = [
  ['안녕', 'Hi. / Bye. (to a friend)'],
  ['안녕하세요', 'Hello.'],
  ['감사합니다', 'Thank you.'],
  ['고마워', 'Thanks. (to a friend)'],
  ['미안해요', 'I am sorry.'],
  ['괜찮아요', 'It is okay.'],
  ['뭐 해', 'What are you doing? (to a friend)'],
  ['어디야', 'Where are you? (to a friend)'],
  ['지금 가요', 'I am on my way now.'],
  ['밥 먹었어', 'Have you eaten? (to a friend)'],
  ['잘 자', 'Good night. (to a friend)'],
  ['보고 싶어', 'I miss you. (to a friend)'],
  ['내일 봐요', 'See you tomorrow.'],
  ['사랑해', 'I love you. (to someone close)'],
];

export const STAGES = [
  {
    id: 'plain',
    title: 'Left hand, right hand',
    ko: '가 나 다',
    tip: 'Consonants are on the left, vowels on the right. Type a consonant, then a vowel: ㄱ, ㅏ makes 가.',
    items: words(1),
  },
  {
    id: 'finals',
    title: 'Bottom consonants',
    ko: '물 밥 한',
    tip: 'Type one more consonant and it drops to the bottom: ㅁ, ㅜ, ㄹ makes 물. Keep typing and the keyboard starts the next block for you.',
    items: words(2),
  },
  {
    id: 'shift',
    title: 'Shift',
    ko: '빵 꿀 딸',
    tip: 'Hold Shift for the double consonants ㅃ ㅉ ㄸ ㄲ ㅆ, and for ㅒ ㅖ. They sit on ㅂ ㅈ ㄷ ㄱ ㅅ and ㅐ ㅔ.',
    items: words(3),
  },
  {
    id: 'pairs',
    title: 'Two keys, one letter',
    ko: '와 원 의',
    tip: 'Some vowels take two keys: ㅗ then ㅏ makes ㅘ, ㅜ then ㅓ makes ㅝ, ㅡ then ㅣ makes ㅢ. Some bottom consonants do too: ㄹ then ㄱ makes ㄺ.',
    items: words(4),
  },
  {
    id: 'messages',
    title: 'Real messages',
    ko: '안녕하세요',
    tip: 'Type whole messages. The long key at the bottom is the space bar.',
    items: MESSAGES.map(([ko, en]) => ({ ko, en })),
  },
];
