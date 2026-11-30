# Exchange Rate Cache — JavaScript / Node.js 24

Implement a service that caches exchange rates in memory and reduces calls to the provider. The exercise takes 60 minutes.

1. Read the brief. [English](CANDIDATE_TASK.en.txt) · [Русский](CANDIDATE_TASK.txt).
2. Implement the cache and shared request handling in [service.js](src/service.js).
3. Review the existing functions in [helpers.js](src/helpers.js) and fix them if needed.
4. Run `make test` and be ready to explain your solution.

The starter includes the HTTP API, currency normalization, a sample provider, and all 14 tests. Four tests pass on the starter. Ten are expected to fail until you implement the service and fix the helpers.

| Command | What it does |
|---|---|
| `make check` | Runs the two environment and API adapter checks |
| `make test` | Runs all 14 tests |
| `make run` | Starts the HTTP API on port 8080 |
| `make demo` | Exercises the HTTP adapter without starting a server |

## Start in Codespaces

Open a Codespace from your assigned private repository. For a trial in the template, use [Create new codespace](https://codespaces.new/Djenchik/exchange-rate-cache-interview-js).
Initial setup provides JavaScript / Node.js 24 and make. Tests use the built-in Node.js test runner. Run `make check` before the interview.

After `make run`, open a second terminal and try the API.

```bash
curl -i 'http://localhost:8080/health'
curl -i 'http://localhost:8080/rate?from=EUR&to=USD'
```

The health endpoint returns HTTP 200. The rate endpoint returns HTTP 501 on the starter and HTTP 200 with rate `1.1` once implemented. Stop the server with Ctrl+C.

To run locally without make, use `node --test`.
