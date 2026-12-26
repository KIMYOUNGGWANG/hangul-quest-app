import { DAILY, getState } from '../store.js';
import { dailyKeys } from './shared/daily.js';
import { mountGame } from './shared/game.js';
import { DAILY_ROUND, ROUND_SIZE } from './shared/games.js';
import { dropGone, roundOf } from './shared/recall.js';
import { count } from './shared/widgets.js';

const { title } = DAILY_ROUND;

export function mount(main) {
  dropGone();
  const game = mountGame(main, {
    gameId: DAILY,
    heading: title,
    lede: 'Reviews come first, then new questions.',
    unit: (total) => `of ${total} correct`,
    createRound: () => roundOf(dailyKeys(getState())),
    settle() {
      const { goal, todayAnswered } = getState();
      const left = goal - todayAnswered;
      return { line: left > 0 ? `${count(left, 'question')} to go for today’s goal.` : 'Today’s goal is reached.' };
    },
    replay: () => `${ROUND_SIZE} more questions`,
  });
  return { title, ...game };
}
