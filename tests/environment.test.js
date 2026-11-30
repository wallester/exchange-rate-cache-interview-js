import assert from "node:assert/strict";
import test from "node:test";
import { createApi } from "../src/api.js";
import { FixtureProvider } from "../src/provider.js";
import { Service } from "../src/service.js";

test("health endpoint", async () => {
    const service = new Service(new FixtureProvider(), Date.now, 60_000);
    const response = await createApi(pair => service.getRate(pair))("GET", "/health");
    assert.equal(response.status, 200);
    assert.equal(response.body, "ok\n");
});

test("API normalizes the pair and serializes the quote", async () => {
    const api = createApi(pair => {
        assert.deepEqual(pair, { from: "EUR", to: "USD" });
        return 1.1;
    });
    const response = await api("GET", "/rate?from=%20eur%20&to=uSd");
    assert.equal(response.status, 200);
    assert.deepEqual(JSON.parse(response.body), { from: "EUR", to: "USD", rate: 1.1 });
});
