import { RESIDENTS } from '../../data/residents.js';
import { openCount, signsToGo } from '../../engine/residents.js';
import { getState } from '../../store.js';
import { ALLEYS, walk } from './alleys.js';

export const residentHref = (resident) => `#/resident/${resident.id}`;
export const residentOf = (alleyId) => RESIDENTS.find((resident) => resident.alley === alleyId) ?? null;

// Where a resident's story stands: which parts are open, which were read, and how far the locked ones are.
export function standing(resident, state = getState()) {
  const alley = ALLEYS.find(({ id }) => id === resident.alley);
  const { lit } = walk(state, alley);
  const total = alley.signs.length;
  const skipped = state.skipped.includes(alley.id);
  const earned = openCount(lit, total, skipped);
  // A part that was read stays open, even when the alley later gets another sign and asks for more.
  const parts = resident.stories.map((story, index) => {
    const read = state.tales.includes(story.id);
    const open = read || index < earned;
    return { story, open, read, toGo: open ? 0 : signsToGo(index, lit, total, skipped) };
  });
  const open = parts.filter((part) => part.open).length;
  return { alley, open, parts, read: parts.filter((part) => part.read).length, fresh: parts.find((part) => part.open && !part.read) ?? null };
}

// The id a resident's window goes by among the flickering signs.
export const windowId = (resident) => `resident:${resident.id}`;

// Ids of every part that is open now, to compare before and after a round.
export const openParts = (state = getState()) => new Set(RESIDENTS.flatMap((resident) => standing(resident, state).parts.filter((part) => part.open).map((part) => part.story.id)));

// Parts that opened since `before` was taken: [{ resident, story }].
export function newlyOpen(before, state = getState()) {
  return RESIDENTS.flatMap((resident) =>
    standing(resident, state)
      .parts.filter((part) => part.open && !before.has(part.story.id))
      .map((part) => ({ resident, story: part.story })),
  );
}
