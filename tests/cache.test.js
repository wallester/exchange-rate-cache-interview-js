import assert from "node:assert/strict";
import test from "node:test";
import { ProviderError } from "../src/models.js";
import { FixtureProvider } from "../src/provider.js";
import { EUR_GBP, EUR_USD, TTL, USD_EUR, makeService } from "./fixtures.js";

const isUnavailable = error => error instanceof ProviderError && error.message === "Unavailable";

test("cache hit and directional pairs", async () => {

    // Arrange
    const fixture = new FixtureProvider();
    const { service, calls } = makeService(pair => fixture.getRate(pair));

    // Act
    for (const [pair, expected] of [
        [EUR_USD, 1.1], [EUR_USD, 1.1], [EUR_GBP, 0.85], [USD_EUR, 0.9], [EUR_USD, 1.1],
    ]) {
        const rate = await service.getRate(pair);

        // Assert
        assert.equal(rate, expected);
    }

    // Assert
    assert.equal(calls(), 3);
});

test("same currency succeeds without the provider", async () => {

    // Arrange
    const { service, calls } = makeService(() => { throw new ProviderError("Unavailable"); });

    // Act
    const rate = await service.getRate({ from: "EUR", to: "EUR" });

    // Assert
    assert.equal(rate, 1);
    assert.equal(calls(), 0);
});

test("TTL starts after provider completion", async () => {

    // Arrange
    const { service, calls, advance } = makeService((_, call) => {
        advance(15_000);
        return call;
    });

    // Act
    const initialRate = await service.getRate(EUR_USD);

    // Assert
    assert.equal(initialRate, 1);

    // Act
    advance(TTL - 1);
    const cachedRate = await service.getRate(EUR_USD);

    // Assert
    assert.equal(cachedRate, 1);
    assert.equal(calls(), 1);

    // Act
    advance(1);
    const refreshedRate = await service.getRate(EUR_USD);

    // Assert
    assert.equal(refreshedRate, 2);
    assert.equal(calls(), 2);
});

test("provider failure is followed by retry and cache hit", async () => {

    // Arrange
    const { service, calls } = makeService((_, call) => {
        if (call === 1) throw new ProviderError("Unavailable");
        return 1.1;
    });

    // Act
    const rejectedRequest = service.getRate(EUR_USD);

    // Assert
    await assert.rejects(rejectedRequest, isUnavailable);

    // Act
    const retriedRate = await service.getRate(EUR_USD);

    // Assert
    assert.equal(retriedRate, 1.1);

    // Act
    const cachedRate = await service.getRate(EUR_USD);

    // Assert
    assert.equal(cachedRate, 1.1);
    assert.equal(calls(), 2);
});

test("expired rate is never used as a fallback", async () => {

    // Arrange
    const { service, calls, advance } = makeService((_, call) => {
        if (call === 1) return 1.1;
        throw new ProviderError("Unavailable");
    });

    // Act
    const initialRate = await service.getRate(EUR_USD);

    // Assert
    assert.equal(initialRate, 1.1);

    // Act
    advance(TTL);
    for (let attempt = 0; attempt < 2; attempt++) {
        const rejectedRequest = service.getRate(EUR_USD);

        // Assert
        await assert.rejects(rejectedRequest, isUnavailable);
    }

    // Assert
    assert.equal(calls(), 3);
});
