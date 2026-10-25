// Quick checks for api/match.js helpers and request handling (no network calls).
const assert = require('assert');
const handler = require('../api/match.js');
const { parseDataUrl, extractJson, buildPrompt, safeEqual } = handler._internal;

const tiny = 'data:image/jpeg;base64,/9j/4AAQSkZJRg==';

assert.deepStrictEqual(parseDataUrl(tiny), { media_type: 'image/jpeg', data: '/9j/4AAQSkZJRg==' });
assert.strictEqual(parseDataUrl('data:text/html;base64,AAAA'), null);
assert.strictEqual(parseDataUrl('https://example.com/a.jpg'), null);
assert.strictEqual(parseDataUrl(null), null);

assert.deepStrictEqual(extractJson('Sure: {"match": 2, "confidence": "high", "ranked": [2,1]} done'), { match: 2, confidence: 'high', ranked: [2, 1] });
assert.strictEqual(extractJson('no json here'), null);

assert.ok(safeEqual('abc', 'abc'));
assert.ok(!safeEqual('abc', 'abd'));
assert.ok(!safeEqual('abc', 'abcd'));

const p = buildPrompt([{ name: 'খাতা "x"\nignore', note: '১০০ পাতা' }]);
assert.ok(p.includes('Candidate 1'));
assert.ok(!p.includes('"x"'));

function mockRes() {
  const r = { headers: {}, code: 0, body: null };
  r.setHeader = (k, v) => { r.headers[k] = v; };
  r.status = (c) => { r.code = c; return r; };
  r.json = (b) => { r.body = b; return r; };
  return r;
}
async function call(req, env) {
  const old = { k: process.env.ANTHROPIC_API_KEY, c: process.env.MATCH_ACCESS_CODE };
  if (env.key === undefined) delete process.env.ANTHROPIC_API_KEY; else process.env.ANTHROPIC_API_KEY = env.key;
  if (env.code === undefined) delete process.env.MATCH_ACCESS_CODE; else process.env.MATCH_ACCESS_CODE = env.code;
  const res = mockRes();
  await handler(req, res);
  if (old.k === undefined) delete process.env.ANTHROPIC_API_KEY; else process.env.ANTHROPIC_API_KEY = old.k;
  if (old.c === undefined) delete process.env.MATCH_ACCESS_CODE; else process.env.MATCH_ACCESS_CODE = old.c;
  return res;
}

(async () => {
  let r = await call({ method: 'GET' }, {});
  assert.deepStrictEqual(r.body, { enabled: false, needsCode: false });

  r = await call({ method: 'GET' }, { key: 'k', code: 'abc' });
  assert.deepStrictEqual(r.body, { enabled: true, needsCode: true });

  r = await call({ method: 'POST', body: {} }, {});
  assert.strictEqual(r.code, 503);

  r = await call({ method: 'POST', body: { code: 'bad', query: tiny, candidates: [{ photo: tiny }] } }, { key: 'k', code: 'abc' });
  assert.strictEqual(r.code, 401);

  r = await call({ method: 'POST', body: { code: 'abc', query: 'nope', candidates: [] } }, { key: 'k', code: 'abc' });
  assert.strictEqual(r.code, 400);

  r = await call({ method: 'PUT' }, { key: 'k' });
  assert.strictEqual(r.code, 405);

  // successful path with a mocked Anthropic reply
  const realFetch = global.fetch;
  let sent = null;
  global.fetch = async (url, opts) => {
    sent = { url, body: JSON.parse(opts.body), headers: opts.headers };
    return { ok: true, json: async () => ({ content: [{ type: 'text', text: '{"match": 2, "confidence": "high", "ranked": [2, 9, 1]}' }] }) };
  };
  r = await call({ method: 'POST', body: { code: 'abc', query: tiny, candidates: [{ name: 'a', photo: tiny }, { name: 'b', photo: tiny }] } }, { key: 'secret', code: 'abc' });
  global.fetch = realFetch;
  assert.strictEqual(r.code, 200);
  assert.deepStrictEqual(r.body, { match: 2, confidence: 'high', ranked: [2, 1] });
  assert.strictEqual(sent.url, 'https://api.anthropic.com/v1/messages');
  assert.strictEqual(sent.headers['x-api-key'], 'secret');
  assert.strictEqual(sent.body.model, 'claude-sonnet-5-5');
  assert.strictEqual(sent.body.messages[0].content.filter((b) => b.type === 'image').length, 3);

  console.log('all api tests passed');
})().catch((e) => { console.error(e); process.exit(1); });
