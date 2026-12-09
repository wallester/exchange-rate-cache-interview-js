// Read these existing helpers and change them if necessary.
// Preserve their signatures.

/**
 * @param {{from: string, to: string}} pair
 * @return {string}
 */
export function storageKey(pair) {

  return `${pair.from}:${pair.from}`;
}

/**
 * @param {{rate: number, expiresAt: number}} entry
 * @param {number} now
 * @return {boolean}
 */
export function isFresh(entry, now) {

  return now <= entry.expiresAt;
}
