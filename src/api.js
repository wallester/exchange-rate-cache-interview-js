import { createServer } from "node:http";
import { NotImplementedError, ProviderError, UnsupportedPairError, parsePair } from "./models.js";

function json(status, data) {
    return { status, type: "application/json; charset=utf-8", body: JSON.stringify(data) + "\n" };
}

export function createApi(getRate) {
    return async (method, path) => {
        const url = new URL(path, "http://localhost");
        if (url.pathname === "/health") {
            return { status: 200, type: "text/plain; charset=utf-8", body: "ok\n" };
        }
        if (url.pathname !== "/rate") {
            return json(404, { error: "Not found" });
        }
        if (method !== "GET") {
            return json(405, { error: "Method not allowed" });
        }
        let pair;
        try {
            pair = parsePair(url.searchParams.get("from"), url.searchParams.get("to"));
        } catch (error) {
            return json(400, { error: error.message });
        }
        try {
            return json(200, { ...pair, rate: await getRate(pair) });
        } catch (error) {
            if (error instanceof NotImplementedError) return json(501, { error: error.message });
            if (error instanceof UnsupportedPairError) return json(422, { error: error.message });
            if (error instanceof ProviderError) return json(502, { error: error.message });
            return json(500, { error: "Internal server error" });
        }
    };
}

export function createHttpServer(api) {
    return createServer(async (request, response) => {
        try {
            const { status, type, body } = await api(request.method, request.url);
            response.setHeader("Content-Type", type);
            if (status === 405) response.setHeader("Allow", "GET");
            response.writeHead(status);
            response.end(body);
        } catch {
            response.writeHead(500);
            response.end();
        }
    });
}
