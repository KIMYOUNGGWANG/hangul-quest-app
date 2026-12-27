import { CHATS, PEOPLE } from '../data/chats.js';
import { h, ko } from './shared/dom.js';
import { mountGame } from './shared/game.js';
import { ROUND_SIZE, entry } from './shared/games.js';
import { shuffle } from './shared/random.js';

const info = entry('chat');

const bubble = (person, text, en) =>
  h('div', { class: 'bubble' }, h('p', { class: 'bubble__name', lang: 'ko' }, person.name), h('p', { class: 'bubble__text', lang: 'ko' }, text), h('p', { class: 'bubble__en' }, en));

function question(chat) {
  const person = PEOPLE[chat.from];
  const answer = chat.replies[person.level];

  function mistake(picked) {
    if (picked === chat.off.ko) return h('p', {}, 'The tone fits, but it does not answer the message. ', ko(picked), ' means “', chat.off.en, '”');
    const level = Object.keys(chat.replies).find((key) => chat.replies[key] === picked);
    const reaction = person.reactions[level];
    return [bubble(person, reaction.ko, reaction.en), h('p', {}, reaction.why)];
  }

  return {
    key: `${info.id}:${chat.id}`,
    prompt: [h('p', { class: 'prompt__from' }, `From ${person.about}`), bubble(person, chat.ko, chat.gloss)],
    options: shuffle([...Object.values(chat.replies), chat.off.ko]).map((value) => ({ value })),
    answer,
    answerText: answer,
    explain: (picked, correct) => [!correct && mistake(picked), h('p', {}, ko(answer), ' means “', chat.en, '”')],
    review: { q: chat.ko, a: answer },
  };
}

export function recall(id) {
  const chat = CHATS.find((item) => item.id === id);
  return chat ? () => question(chat) : null;
}

export function mount(main) {
  const game = mountGame(main, {
    gameId: info.id,
    heading: info.title,
    lede: 'Someone sent you a message. Pick the reply that fits the person best.',
    unit: (total) => `of ${total} correct`,
    createRound() {
      const deck = shuffle(CHATS).slice(0, ROUND_SIZE);
      return {
        total: deck.length,
        next() {
          const chat = deck.shift();
          return chat ? question(chat) : null;
        },
      };
    },
  });
  return { title: info.title, ...game };
}
