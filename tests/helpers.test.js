import assert from "node:assert/strict";
import test from "node:test";
import { isFresh, storageKey } from "../src/helpers.js";
import { EUR_USD, EUR_GBP, USD_EUR } from "./fixtures.js";

test("cache key includes both currencies", () => {
    assert.notEqual(storageKey(EUR_USD), storageKey(EUR_GBP));
});

test("cache key preserves direction and remains stable", () => {
    assert.notEqual(storageKey(EUR_USD), storageKey(USD_EUR));
    assert.equal(storageKey(EUR_USD), storageKey({ ...EUR_USD }));
});

test("entry is expired at the exact boundary", () => {
    assert.equal(isFresh({ rate: 1.1, expiresAt: 60_000 }, 60_000), false);
});

test("entry is fresh before and expired after the boundary", () => {
    const entry = { rate: 1.1, expiresAt: 60_000 };
    assert.equal(isFresh(entry, 59_999), true);
    assert.equal(isFresh(entry, 60_001), false);
});
