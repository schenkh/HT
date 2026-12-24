// Run: node test/server.mjs   Starts the server against a stand-in for the Claude API. Free, no key needed.
import { createServer } from 'node:http'; import { spawn } from 'node:child_process'; import assert from 'node:assert/strict';
const seen = []; let mode = 'ok';
const api = createServer(async (q, r) => { let b = ''; for await (const c of q) b += c; b = JSON.parse(b); seen.push(b);
  const out = b.output_config.format ? JSON.stringify({ criteria: Array(5).fill({ note: 'n', met: true }), next: 'x' }) : 'a hint';
  r.setHeader('content-type', 'application/json'); if (mode === 'busy') { r.statusCode = 429; return r.end('{"type":"error","error":{"type":"rate_limit_error","message":"slow down"}}'); }
  r.end(JSON.stringify({ id: 'm', type: 'message', role: 'assistant', model: b.model, stop_reason: mode === 'cut' ? 'max_tokens' : 'end_turn', content: [{ type: 'text', text: out }], usage: { input_tokens: 1, output_tokens: 1 } })); }).listen(0, '127.0.0.1');
await new Promise(r => api.once('listening', r));
const start = async extra => { const p = spawn('node', [new URL('../server/server.mjs', import.meta.url).pathname], { env: { PATH: process.env.PATH, PORT: '0', ANTHROPIC_BASE_URL: `http://127.0.0.1:${api.address().port}`, ...extra } });
  const line = await new Promise((ok, no) => { p.stdout.once('data', d => ok(String(d))); p.once('exit', () => no(new Error('server exited'))); }); return { p, u: `http://127.0.0.1:${line.match(/port (\d+)/)[1]}` }; };
const post = (u, body, h = {}) => fetch(u + '/api/coach', { method: 'POST', headers: { 'content-type': 'application/json', ...h }, body: typeof body === 'string' ? body : JSON.stringify(body) }).then(async r => [r.status, await r.json()]);
const review = { kind: 'review', id: 'capstone-fde', text: 'my plan' };
const on = await start({ ANTHROPIC_API_KEY: 'test', COACH_PER_VISITOR: '5', COACH_PER_DAY: '7', TRUST_PROXY: '1' }), off = await start({});
try {
  const at = p => fetch(on.u + p).then(r => r.status);
  for (const p of ['/', '/js/app.js', '/workshops/case-study.js', '/projects/claims/stage1.py']) assert.equal(await at(p), 200, p);
  for (const p of ['/server/server.mjs', '/test/solutions/stage1.py', '/README.md', '/workshops/README.md', '/.git/config', '/js/..%2fserver%2fserver.mjs', '/%2e%2e/etc/passwd']) assert.equal(await at(p), 404, p);
  assert.deepEqual(await (await fetch(off.u + '/api/coach')).json(), { ok: false }); assert.equal((await post(off.u, review))[0], 503);
  // Bad requests cost nothing
  for (const b of ['{', 'null', {}, { ...review, id: 'tokens' }, { ...review, id: '__proto__' }, { ...review, text: 'x'.repeat(12001) }, { kind: 'ask', id: 'tokens', text: 'x'.repeat(501) }]) assert.equal((await post(on.u, b))[0], 400);
  assert.equal((await post(on.u, 'x'.repeat(50000)).catch(() => [413]))[0], 413);
  assert.equal((await post(on.u, review, { 'sec-fetch-site': 'cross-site' }))[0], 403); assert.equal(seen.length, 0);
  const A = { 'x-forwarded-for': '9.9.9.9, 1.1.1.1' }, B = { 'x-forwarded-for': '2.2.2.2' };
  let [s, j] = await post(on.u, review, A); assert.equal(s, 200); assert.equal(j.criteria.length, 5); assert(seen[0].messages[0].content.includes('my plan'));
  [s, j] = await post(on.u, { kind: 'ask', id: 'tokens', text: 'why?', level: 2 }, A); assert.deepEqual([s, j.text], [200, 'a hint']);
  mode = 'cut'; assert.equal((await post(on.u, review, A))[0], 502); mode = 'busy'; assert.deepEqual(await post(on.u, review, A), [429, { code: 'rate_limited' }]); mode = 'ok';
  assert.equal((await post(on.u, review, A))[0], 200); assert.deepEqual(await post(on.u, review, { 'x-forwarded-for': '8.8.8.8, 1.1.1.1' }), [429, { code: 'visitor_limit' }]);
  await post(on.u, review, B); await post(on.u, review, B); assert.deepEqual(await post(on.u, review, B), [429, { code: 'site_limit' }]);
  console.log('ok: server');
} finally { on.p.kill(); off.p.kill(); api.closeAllConnections(); api.close(); }
