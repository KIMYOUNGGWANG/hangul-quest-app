import { h, ko } from './shared/dom.js';

const external = (href, ...label) =>
  h('a', { href, target: '_blank', rel: 'noopener noreferrer' }, label, h('span', { class: 'sr-only' }, ' (opens in a new tab)'));

export function mount(main) {
  main.append(
    h(
      'div',
      { class: 'screen' },
      h('header', { class: 'screen-head' }, h('h1', { tabindex: '-1' }, 'Credits')),
      h(
        'div',
        { class: 'prose' },
        h('p', {}, 'Every word list, question, example sentence and explanation in Hangul Quest was written for this app.'),
        h(
          'p',
          {},
          'Answers are worked out in your browser by rules built into the app: how Hangul syllables break apart, how particles and verb endings attach, and how sounds change when syllables meet. Nothing you type is sent anywhere.',
        ),

        h('h2', {}, 'Open sources'),
        h('p', {}, 'These may be used to add material later. No sentence or dictionary entry from them is in the app yet. If that changes, it will be credited here under its license.'),
        h(
          'ul',
          {},
          h('li', {}, external('https://tatoeba.org', 'Tatoeba'), ': example sentences, licensed CC BY 2.0 FR.'),
          h(
            'li',
            {},
            external('https://opendict.korean.go.kr', ko('우리말샘'), ' (Urimalsaem)'),
            ', the open dictionary of the National Institute of Korean Language (',
            ko('국립국어원'),
            '): licensed CC BY-SA 2.0 KR.',
          ),
          h(
            'li',
            {},
            external('https://korean.go.kr/kornorms/regltn/regltnView.do?regltn_code=0002', ko('표준 발음법')),
            ', the Standard Pronunciation rules published by the same institute: the reference for the sound rules in Sound Detective and Pronunciation Lab.',
          ),
        ),

        h('h2', {}, 'Your progress'),
        h('p', {}, 'XP, level, streak, badges, best scores and the questions you missed are stored only in this browser. There is no account and no server, so nobody else can see them.'),
        h('p', {}, 'Clearing this site’s data starts you again from zero. To move to another browser or device, copy your progress code from the Progress page.'),
      ),
    ),
  );

  return { title: 'Credits' };
}
