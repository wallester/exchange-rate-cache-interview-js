import {UnsupportedPairError} from '../models.js';

const RATES = Object.freeze({
  'EUR:USD': 1.10,
  'EUR:GBP': 0.85,
  'USD:EUR': 0.90,
});

/** Provides sample exchange rates for the interview exercise. */
export class FixtureProvider {
  /**
   * @param {{from: string, to: string}} pair
   * @return {!Promise<number>}
   */
  async getRate({from, to}) {
    const key = `${from}:${to}`;
    if (!Object.hasOwn(RATES, key)) {
      throw new UnsupportedPairError('Unsupported currency pair');
    }

    return RATES[key];
  }
}
