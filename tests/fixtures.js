import { Service } from "../src/service.js";

export const EUR_USD = Object.freeze({ from: "EUR", to: "USD" });
export const EUR_GBP = Object.freeze({ from: "EUR", to: "GBP" });
export const USD_EUR = Object.freeze({ from: "USD", to: "EUR" });
export const TTL = 60_000;

export function makeService(quote) {
    let calls = 0;
    let now = Date.UTC(2026, 0, 1, 12);
    const provider = {
        async getRate(pair) {
            calls += 1;
            return quote(pair, calls);
        },
    };
    return {
        service: new Service(provider, () => now, TTL),
        calls: () => calls,
        advance: (milliseconds) => { now += milliseconds; },
    };
}
