// Text always goes into the page as text nodes, so nothing a learner types is ever parsed as HTML.
export function h(tag, props, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(props ?? {})) {
    if (value == null || value === false) continue;
    if (name.startsWith('on')) node.addEventListener(name.slice(2), value);
    else node.setAttribute(name, value === true ? '' : value);
  }
  node.append(...children.flat(Infinity).filter((child) => child != null && child !== false));
  return node;
}

export const ko = (text, props) => h('span', { lang: 'ko', ...props }, text);

// Runs of Hangul syllables or jamo, including the spaces between Korean words
const HANGUL_RUN = /([\u1100-\u11ff\u3130-\u318f\uac00-\ud7a3]+(?: [\u1100-\u11ff\u3130-\u318f\uac00-\ud7a3]+)*)/;

export const hasHangul = (text) => HANGUL_RUN.test(text);

// Marks the Korean inside an English sentence, so it gets the Korean font rules and screen readers switch voice.
export function mixed(text) {
  return text.split(HANGUL_RUN).map((part, index) => (index % 2 === 1 ? ko(part) : part));
}
