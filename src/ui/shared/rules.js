import { RULE_INFO } from '../../engine/pronounce.js';
import { h, ko, mixed } from './dom.js';

export const ruleName = (id) => [mixed(RULE_INFO[id].name), ' ', ko(RULE_INFO[id].nameKo)];

export function ruleSteps(rules) {
  return h(
    'ol',
    { class: 'rules' },
    rules.map((rule) => h('li', { class: 'rule' }, h('span', { class: 'tag' }, ruleName(rule.id)), h('p', {}, mixed(rule.en)))),
  );
}
