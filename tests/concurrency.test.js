import assert from "node:assert/strict";
import { setImmediate, setTimeout } from "node:timers/promises";
import test from "node:test";
import { ProviderError } from "../src/models.js";
import { EUR_GBP, EUR_USD, makeService } from "./fixtures.js";

const options = { timeout: 3_000 };

test("ten same-pair misses share one pending provider call", options, async () => {

    // Arrange
    const gate = Promise.withResolvers();
    const { service, calls } = makeService(() => gate.promise);

    // Act
    const results = Promise.all(Array.from({ length: 10 }, () => service.getRate(EUR_USD)));
    results.catch(() => {});
    try {
        await setImmediate();

        // Assert
        assert.equal(calls(), 1);
    } finally {
        gate.resolve(1.1);
    }

    // Act
    const rates = await results;

    // Assert
    assert.deepEqual(rates, Array(10).fill(1.1));
    assert.equal(calls(), 1);
});

test("different pairs proceed while one provider call is pending", options, async () => {

    // Arrange
    const gate = Promise.withResolvers();
    const { service, calls } = makeService(pair => pair.to === "GBP" ? 0.85 : gate.promise);

    // Act
    const first = service.getRate(EUR_USD);
    first.catch(() => {});
    const timer = new AbortController();
    try {
        await setImmediate();

        // Assert
        assert.equal(calls(), 1);

        // Act
        const second = service.getRate(EUR_GBP);
        const deadline = setTimeout(1_000, "EUR/GBP is still waiting", { signal: timer.signal });
        const result = await Promise.race([second, deadline]);

        // Assert
        assert.equal(result, 0.85);
    } finally {
        timer.abort();
        gate.resolve(1.1);
    }

    // Act
    const firstRate = await first;

    // Assert
    assert.equal(firstRate, 1.1);
    assert.equal(calls(), 2);
});

test("waiters share a provider failure and the next request retries", options, async () => {

    // Arrange
    const gate = Promise.withResolvers();
    gate.promise.catch(() => {});
    const { service, calls } = makeService((_, call) => call === 1 ? gate.promise : 1.1);

    // Act
    const results = Promise.allSettled([service.getRate(EUR_USD), service.getRate(EUR_USD)]);
    try {
        await setImmediate();

        // Assert
        assert.equal(calls(), 1);
    } finally {
        gate.reject(new ProviderError("Unavailable"));
    }

    // Act
    const settledResults = await results;

    // Assert
    for (const result of settledResults) {
        assert.equal(result.status, "rejected");
        assert.ok(result.reason instanceof ProviderError);
        assert.equal(result.reason.message, "Unavailable");
    }
    assert.equal(calls(), 1);

    // Act
    const retriedRate = await service.getRate(EUR_USD);

    // Assert
    assert.equal(retriedRate, 1.1);
    assert.equal(calls(), 2);
});
