export class ProviderError extends Error {}
export class UnsupportedPairError extends ProviderError {}
export class NotImplementedError extends Error {}

export function parsePair(from, to) {
    const pair = {
        from: (from ?? "").trim().toUpperCase(),
        to: (to ?? "").trim().toUpperCase(),
    };
    if (![pair.from, pair.to].every(code => /^[A-Z]{3}$/.test(code))) {
        throw new RangeError("Use three-letter currency codes");
    }
    return pair;
}
