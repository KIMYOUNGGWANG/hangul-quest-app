// Which signs flicker. A missed question comes back on its due day (see review.js); until it is answered again,
// the sign it came from flickers. Review keys are '<game id>:<id>', so the game id says which sign, with two
// exceptions: a Learn Hangul letter belongs to the step that teaches it, a friend's sign has its own id inside,
// and a question from a resident's story belongs to that resident's window.

// The sign a review key belongs to, or null for a key no sign owns. `stepOf` gives the Learn Hangul step id of a letter.
export function signOf(key, stepOf) {
  const at = key.indexOf(':');
  if (at < 1) return null;
  const [game, id] = [key.slice(0, at), key.slice(at + 1)];
  if (game === 'hangul') {
    const step = stepOf(id);
    return step ? `hangul/${step}` : null;
  }
  if (game === 'sign') {
    const sign = id.split('|')[0];
    return sign ? `friend:${sign}` : null;
  }
  // A resident's story ids are '<resident id>-<part>'.
  if (game === 'resident') {
    const resident = id.split('-')[0];
    return resident ? `resident:${resident}` : null;
  }
  return game;
}

// Due review keys grouped by sign id, longest overdue first inside each sign.
export function dueBySign(review, today, stepOf) {
  const bySign = new Map();
  const due = Object.keys(review)
    .filter((key) => review[key].due <= today)
    .sort((a, b) => review[a].due.localeCompare(review[b].due) || a.localeCompare(b));
  for (const key of due) {
    const sign = signOf(key, stepOf);
    if (!sign) continue;
    if (!bySign.has(sign)) bySign.set(sign, []);
    bySign.get(sign).push(key);
  }
  return bySign;
}
