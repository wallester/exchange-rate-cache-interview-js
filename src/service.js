import {NotImplementedError} from './models.js';

/** Starter for the exchange-rate cache service. */
export class Service {
  /**
   * @param {{getRate: function({from: string, to: string}): !Promise<number>}}
   *     provider
   * @param {function(): number} clock Returns time in milliseconds.
   * @param {number} ttlMs A finite positive TTL in milliseconds.
   */
  constructor(provider, clock, ttlMs) {
    this.provider = provider;
    this.clock = clock;
    this.ttlMs = ttlMs;
    // Add cache state here.
  }

  /**
   * @param {{from: string, to: string}} pair
   * @return {!Promise<number>}
   */
  async getRate(pair) {
    // TODO: implement the behavior described in README.md.
    throw new NotImplementedError('Not implemented');
  }
}
