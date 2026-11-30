// Read these existing helpers and change them if necessary. Preserve their signatures.
export function storageKey(pair) {
    return `${pair.from}:${pair.from}`;
}

export function isFresh(entry, now) {
    return now <= entry.expiresAt;
}
