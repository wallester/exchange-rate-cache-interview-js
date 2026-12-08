# Exchange Rate Cache — JavaScript / Node.js 24

Implement a service that caches exchange rates in memory and reduces calls to the provider. The exercise takes 60 minutes.

1. Read the [exercise brief](#exercise-brief).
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

## Exercise brief

### The problem

Our service displays exchange rates to users. Currently, every request calls an
external exchange rate provider. Responses can be slow, and each call costs
money.

Reduce the number of provider calls by reusing recently fetched rates and sharing
work between concurrent requests. The rates are used for display to users.
Calculating or executing money transfers is outside the scope of this service.

### What to implement

Implement the service method below.

```js
async getRate(pair)  // Promise<number>
```

```js
{from: 'EUR', to: 'USD'}
```

The method returns the exchange rate from `pair.from` to `pair.to`, expressed as
units of the target currency per unit of the source currency. For example,
EUR/USD = 1.10 means that 1 EUR corresponds to 1.10 USD.

The starter project provides types and interfaces, a provider with sample data,
a clock, a TTL parameter, a working HTTP layer, and tests. Implement the service,
in-memory rate storage, and the required synchronization. Start with `getRate`,
the `Service` attributes, and constructor initialization in `src/service.js`.
Read the two existing methods in `src/helpers.js` and fix them if necessary.
Preserve their signatures. Choose the internal organization of your solution.

### Expected behavior

1. If a fresh rate exists for the pair, return it without calling the provider.
2. If the rate is missing or expired, fetch a new rate from the provider, cache
   it, and return it.
3. TTL starts after a successful provider response. An entry is already expired
   at the exact expiration time.
4. Currency pairs are independent and directional. EUR/USD, EUR/GBP, and USD/EUR
   are separate entries. Fetch the reverse rate separately from the provider.
5. For identical currencies, return 1 without calling the provider.
6. If the provider fails, propagate the provider exception with its original
   type and message. Do not cache failures. Allow the next request to retry. Do
   not return an expired rate as a fallback when the provider fails.
7. The service must support concurrent calls safely. Concurrent requests for
   the same pair, with no fresh cached rate, share one provider call and receive
   its result or exception.
8. A slow request for one pair must allow other pairs to proceed independently.
   After an error, all waiting requests finish, and the pair remains available
   for retry.

### Examples

TTL = 60 seconds.

#### Caching and expiration

- First EUR/USD request. The provider returns 1.10 at 12:00:02. The rate is
  valid until 12:01:02.
- Request at 12:00:30. Return 1.10 from the cache without calling the provider.
- Request at exactly 12:01:02. Fetch the rate again. If the provider returns
  1.12, cache and return 1.12.

#### Concurrent requests

- EUR/USD is missing from the cache. Ten EUR/USD requests arrive concurrently.
- Call the provider once. All ten requests receive the result of that call.
- While EUR/USD is waiting for a response, EUR/GBP can proceed independently.

#### Error handling

- The provider call fails. Every request waiting for that call receives the
  error.
- The next request calls the provider again. If it succeeds, cache the returned
  rate.

### Assumptions

- The service runs in one process and keeps its cache in memory.
- Input currency codes are already valid and uppercase, for example EUR and USD.
- `ttlMs` is a finite number of milliseconds greater than zero. Null, undefined,
  and zero are outside the exercise inputs.
- The provider returns a Promise that settles with a finite positive number or
  rejects with `ProviderError`. The constructor receives a clock function that
  returns time in milliseconds and a positive TTL in milliseconds.
- The service handles overlapping asynchronous requests on one Node.js event
  loop. The required scenarios assume the calls run to completion. Independent
  cancellation of waiting clients and a timeout for the shared call are outside
  the implementation scope of this interview.
- Use JavaScript and the Node.js 24 standard library. You may use `Promise` and
  `async`/`await`. Implement caching and request coalescing yourself without a
  ready-made cache or single-flight library. Tests use `node:test`.
- Background cleanup, Redis, and coordination between multiple service instances
  are outside the required scope.

### Verifying your solution

Demonstrate cache behavior, the TTL boundary, error handling, and concurrent
requests. Use the project tests and add your own if needed. Run `make test` to
execute all 14 tests. Explain how you handle overlapping requests and share
results across await boundaries.

Be ready to explain your state and synchronization design, its limitations, and
what you would change as load grows.
