import assert from "node:assert/strict";
import test from "node:test";
import { ProviderError } from "../src/models.js";
import { FixtureProvider } from "../src/provider.js";
import { EUR_GBP, EUR_USD, TTL, USD_EUR, makeService } from "./fixtures.js";

const isUnavailable = error => error instanceof ProviderError && error.message === "Unavailable";

test("cache hit and directional pairs", async () => {
    const fixture = new FixtureProvider();
    const { service, calls } = makeService(pair => fixture.getRate(pair));
    for (const [pair, expected] of [
        [EUR_USD, 1.1], [EUR_USD, 1.1], [EUR_GBP, 0.85], [USD_EUR, 0.9], [EUR_USD, 1.1],
    ]) {
        assert.equal(await service.getRate(pair), expected);
    }
    assert.equal(calls(), 3);
});

test("same currency succeeds without the provider", async () => {
    const { service, calls } = makeService(() => { throw new ProviderError("Unavailable"); });
    assert.equal(await service.getRate({ from: "EUR", to: "EUR" }), 1);
    assert.equal(calls(), 0);
});

test("TTL starts after provider completion", async () => {
    const { service, calls, advance } = makeService((_, call) => {
        advance(15_000);
        return call;
    });
    assert.equal(await service.getRate(EUR_USD), 1);
    advance(TTL - 1);
    assert.equal(await service.getRate(EUR_USD), 1);
    assert.equal(calls(), 1);
    advance(1);
    assert.equal(await service.getRate(EUR_USD), 2);
    assert.equal(calls(), 2);
});

test("provider failure is followed by retry and cache hit", async () => {
    const { service, calls } = makeService((_, call) => {
        if (call === 1) throw new ProviderError("Unavailable");
        return 1.1;
    });
    await assert.rejects(service.getRate(EUR_USD), isUnavailable);
    assert.equal(await service.getRate(EUR_USD), 1.1);
    assert.equal(await service.getRate(EUR_USD), 1.1);
    assert.equal(calls(), 2);
});

test("expired rate is never used as a fallback", async () => {
    const { service, calls, advance } = makeService((_, call) => {
        if (call === 1) return 1.1;
        throw new ProviderError("Unavailable");
    });
    assert.equal(await service.getRate(EUR_USD), 1.1);
    advance(TTL);
    for (let attempt = 0; attempt < 2; attempt++) {
        await assert.rejects(service.getRate(EUR_USD), isUnavailable);
    }
    assert.equal(calls(), 3);
});
