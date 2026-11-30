import { NotImplementedError } from "./models.js";

export class Service {
    // Assume provider and clock are supplied and ttlMs is a finite positive number of milliseconds.
    constructor(provider, clock, ttlMs) {
        this.provider = provider;
        this.clock = clock;
        this.ttlMs = ttlMs;
        // Add cache state here.
    }

    async getRate(pair) {
        // TODO: implement the behavior in CANDIDATE_TASK.en.txt.
        throw new NotImplementedError("Not implemented");
    }
}
