import assert from "node:assert/strict";
import test from "node:test";
import { isFresh, storageKey } from "../src/helpers.js";
import { EUR_USD, EUR_GBP, USD_EUR } from "./fixtures.js";

test("cache key includes both currencies", () => {

    // Arrange
    const usdPair = EUR_USD;
    const gbpPair = EUR_GBP;

    // Act
    const usdKey = storageKey(usdPair);
    const gbpKey = storageKey(gbpPair);

    // Assert
    assert.notEqual(usdKey, gbpKey);
});

test("cache key preserves direction and remains stable", () => {

    // Arrange
    const forwardPair = EUR_USD;
    const reversePair = USD_EUR;

    // Act
    const forwardKey = storageKey(forwardPair);
    const reverseKey = storageKey(reversePair);

    // Assert
    assert.notEqual(forwardKey, reverseKey);

    // Act
    const originalKey = storageKey(forwardPair);
    const copiedKey = storageKey({ ...forwardPair });

    // Assert
    assert.equal(originalKey, copiedKey);
});

test("entry is expired at the exact boundary", () => {

    // Arrange
    const entry = { rate: 1.1, expiresAt: 60_000 };

    // Act
    const fresh = isFresh(entry, 60_000);

    // Assert
    assert.equal(fresh, false);
});

test("entry is fresh before and expired after the boundary", () => {

    // Arrange
    const entry = { rate: 1.1, expiresAt: 60_000 };

    // Act
    const freshBeforeExpiry = isFresh(entry, 59_999);

    // Assert
    assert.equal(freshBeforeExpiry, true);

    // Act
    const freshAfterExpiry = isFresh(entry, 60_001);

    // Assert
    assert.equal(freshAfterExpiry, false);
});
