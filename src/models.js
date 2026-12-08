/** A failed request to an exchange-rate provider. */
export class ProviderError extends Error {}

/** Indicates that the provider does not support a currency pair. */
export class UnsupportedPairError extends ProviderError {}

/** Indicates that an operation has yet to be implemented. */
export class NotImplementedError extends Error {}

/**
 * Normalizes and validates a currency pair.
 * @param {?string=} from
 * @param {?string=} to
 * @return {{from: string, to: string}}
 */
export function parsePair(from, to) {
  const pair = {
    from: (from ?? '').trim().toUpperCase(),
    to: (to ?? '').trim().toUpperCase(),
  };
  if (![pair.from, pair.to].every((code) => /^[A-Z]{3}$/.test(code))) {
    throw new RangeError('Use three-letter currency codes');
  }

  return pair;
}
