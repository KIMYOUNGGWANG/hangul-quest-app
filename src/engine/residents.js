// How many parts of a resident's story are open. The first opens with the alley's first lit sign,
// the second when half the signs are lit, the third when all are. Passing the alley's skip test opens all three.
export const PARTS = 3;

export const thresholds = (total) => [Math.min(1, total), Math.ceil(total / 2), total];

export function openCount(lit, total, skipped = false) {
  if (skipped) return PARTS;
  return thresholds(total).filter((need) => lit >= need).length;
}

// Signs still to light before part number `part` (0, 1 or 2) opens. 0 when it is open.
export const signsToGo = (part, lit, total, skipped = false) => (skipped ? 0 : Math.max(0, thresholds(total)[part] - lit));
