import {createApi, createHttpServer} from './adapters/http.js';
import {FixtureProvider} from './adapters/fixture_provider.js';
import {Service} from './service.js';

const service = new Service(new FixtureProvider(), Date.now, 60_000);
const api = createApi((pair) => service.getRate(pair));

if (process.argv.includes('--serve')) {
  const port = Number(process.env.PORT ?? 8080);
  const server = createHttpServer(api);
  server.listen(port, '0.0.0.0', () => {
    console.log(`Interview API listening on port ${server.address().port}`);
  });
} else {
  for (const path of ['/health', '/rate?from=EUR&to=USD']) {
    const response = await api('GET', path);
    console.log(
        `${path} -> HTTP ${response.status} ${response.body.trimEnd()}`);
  }
}
