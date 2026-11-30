import { UnsupportedPairError } from "./models.js";

const rates = Object.freeze({
    "EUR:USD": 1.10,
    "EUR:GBP": 0.85,
    "USD:EUR": 0.90,
});

export class FixtureProvider {
    async getRate({ from, to }) {
        const key = `${from}:${to}`;
        if (!Object.hasOwn(rates, key)) {
            throw new UnsupportedPairError("Unsupported currency pair");
        }
        return rates[key];
    }
}
