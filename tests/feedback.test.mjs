// Run with Node 22.15+ or 24+ using node --test tests/feedback.test.mjs
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { beforeEach, test } from 'node:test';
import { get, list, put } from './fixtures/blob.mjs';

// Redirect only Blob storage while importing the real API handler.
const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier !== '@vercel/blob') return nextResolve(specifier, context);
    return { shortCircuit: true, url: new URL('./fixtures/blob.mjs', import.meta.url).href };
  },
});
const { default: handler } = await import('../api/feedback.mjs');
hooks.deregister();

const publicCache = 'public, max-age=0, s-maxage=120';
const privateCache = 'private, no-store';
const fields = id => ({ name: 'Client ' + id, project: 'Design', rating: 5, text: 'Review ' + id });
const review = (id, publish) => ({ ...fields(id), publish, created: 'internal', extra: 'private' });
const privatePage = Array.from({ length: 12 }, (_, i) => review(i, false));

beforeEach(() => {
  for (const fn of [list, get, put]) fn.mock.resetCalls();
});

async function request(method = 'GET', body) {
  const res = {
    statusCode: 200,
    setHeader(key, value) { this[key] = value; },
    status(code) { this.statusCode = code; return this; },
    json(data) { this.body = data; },
    end() {},
  };
  await handler({ method, body }, res);
  return { status: res.statusCode, cache: res['Cache-Control'], body: res.body };
}

function pages(...rows) {
  const files = new Map();
  const results = rows.map((page, i) => ({
    blobs: page.map((record, j) => {
      const pathname = `reviews/${i}-${j}.json`;
      files.set(pathname, record);
      return { pathname };
    }),
    hasMore: i + 1 < rows.length,
    cursor: i + 1 < rows.length ? 'opaque-' + (i + 1) : undefined,
  }));
  list.mock.mockImplementation(() => results.shift());
  get.mock.mockImplementation(path => {
    const record = files.get(path);
    return record && { stream: Response.json(record).body };
  });
}

test('finds public reviews beyond 12 private submissions and exposes only approved fields', async () => {
  pages(privatePage, [review(12, true), review(13, false), review(14, true)]);
  assert.deepEqual(await request(), { status: 200, cache: publicCache, body: [fields(12), fields(14)] });
  assert.deepEqual(list.mock.calls.map(({ arguments: [opts] }) => opts.cursor), [undefined, 'opaque-1']);
  for (const { arguments: [opts] } of list.mock.calls) {
    assert.equal(opts.prefix, 'reviews/');
    assert.equal(opts.limit, 12);
  }
  for (const { arguments: [, opts] } of get.mock.calls) assert.equal(opts.access, 'private');
});

test('keeps listing order, returns six and never requests the following page', async () => {
  pages([review(9, true), ...privatePage.slice(0, 10), review(3, true)], privatePage,
    [8, 5, 2, 7, 1].map(id => review(id, true)), [review(0, true)]);
  assert.deepEqual((await request()).body, [9, 3, 8, 5, 2, 7].map(fields));
  assert.deepEqual(list.mock.calls.map(({ arguments: [opts] }) => opts.cursor),
    [undefined, 'opaque-1', 'opaque-2']);
});

test('stops on the first page when six reviews already qualify', async () => {
  pages([1, 2, 3, 4, 5, 6].map(id => review(id, true)), privatePage);
  assert.deepEqual((await request()).body, [1, 2, 3, 4, 5, 6].map(fields));
  assert.equal(list.mock.callCount(), 1);
});

test('skips missing files and requires explicit boolean consent on every page', async () => {
  pages([null, review(1, 'true'), review(2, 1)], [review(3), review(4, false), review(5, null)]);
  assert.deepEqual(await request(), { status: 200, cache: publicCache, body: [] });
  assert.equal(list.mock.callCount(), 2);
});

test('scans past multiple full private pages until storage is exhausted', async () => {
  pages(...Array(5).fill(privatePage), [review(60, true)]);
  assert.deepEqual((await request()).body, [fields(60)]);
  assert.equal(list.mock.callCount(), 6);
});

test('an empty store returns an empty array', async () => {
  pages([]);
  assert.deepEqual(await request(), { status: 200, cache: publicCache, body: [] });
  assert.equal(get.mock.callCount(), 0);
});

test('a later storage failure never caches or returns partial reviews', async t => {
  t.mock.method(console, 'error', () => {});
  pages([review(1, true)], [review(2, true)]);
  get.mock.mockImplementationOnce(() => { throw new Error('storage unavailable'); }, 1);
  assert.deepEqual(await request(), { status: 503, cache: privateCache, body: undefined });
});

test('missing or cycling continuation cursors fail closed', async t => {
  t.mock.method(console, 'error', () => {});
  for (const cursors of [[undefined], ['a', 'b', 'a']]) {
    list.mock.resetCalls();
    const remaining = [...cursors];
    list.mock.mockImplementation(() => ({
      blobs: [], hasMore: remaining.length > 0, cursor: remaining.shift(),
    }));
    assert.deepEqual(await request(), { status: 503, cache: privateCache, body: undefined });
    assert.equal(list.mock.callCount(), cursors.length);
  }
});

test('unsigned submissions and invalid invitation checks never touch storage', async () => {
  const payload = Buffer.from(JSON.stringify({
    id: '12345678-1234-1234-1234-123456789abc', expires: Date.now() + 60000,
  })).toString('base64url');
  for (const body of [review(1, true), { action: 'check', token: payload + '.invalid' }]) {
    assert.deepEqual(await request('POST', body), { status: 403, cache: privateCache, body: undefined });
  }
  for (const fn of [list, get, put]) assert.equal(fn.mock.callCount(), 0);
});
