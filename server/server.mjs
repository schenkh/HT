// Serves the site and lets Claude give feedback without exposing the API key.
// Visitors send an exercise id and their text, never a prompt.
import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url'; import path from 'node:path'; import vm from 'node:vm';
import Anthropic from '@anthropic-ai/sdk';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const env = process.env, PORT = +(env.PORT || 8080), PER_VISITOR = +(env.COACH_PER_VISITOR || 20), PER_DAY = +(env.COACH_PER_DAY || 200);
const { LESSONS, LEVELS, writeLab, reviewPrompt, tutorPrompt, validReview } = vm.runInNewContext(
  ['content', 'business', 'work', 'project', 'coach'].map(f => readFileSync(path.join(ROOT, `js/${f}.js`), 'utf8')).join('\n') + '\n({LESSONS,LEVELS,writeLab,reviewPrompt,tutorPrompt,validReview})');
const client = env.ANTHROPIC_API_KEY ? new Anthropic({ maxRetries: 1, timeout: 90_000 }) : null; // no key: site works, feedback is hidden

// Limits are held in memory: they reset at midnight UTC and when the process restarts. Run one instance.
let day = '', total = 0, visitors = new Map();
function limit(ip) {
  const d = new Date().toISOString().slice(0, 10); if (d !== day) { day = d; total = 0; visitors = new Map(); }
  if (total >= PER_DAY) return 'site_limit'; const n = visitors.get(ip) || 0; if (n >= PER_VISITOR) return 'visitor_limit';
  visitors.set(ip, n + 1); total++;
}
// Behind a proxy, set TRUST_PROXY=1. The last address is the one your proxy added; earlier ones can be forged.
const ipOf = req => (env.TRUST_PROXY === '1' && req.headers['x-forwarded-for']?.split(',').pop().trim()) || req.socket.remoteAddress;

const SCHEMA = { type: 'object', additionalProperties: false, required: ['criteria', 'next'], properties: { next: { type: 'string' },
  criteria: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['note', 'met'], properties: { note: { type: 'string' }, met: { type: 'boolean' } } } } } };
async function claude(prompt, max_tokens, effort, format) {
  const r = await client.beta.messages.create({ model: env.COACH_MODEL || 'claude-opus-5-6', max_tokens, betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default',
    output_config: { effort, ...(format ? { format } : {}) }, messages: [{ role: 'user', content: prompt }] });
  if (r.stop_reason !== 'end_turn') throw new Error('stopped: ' + r.stop_reason);
  return r.content.filter(b => b.type === 'text').map(b => b.text).join('');
}

async function coach(req) {
  if (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin') return [403, { code: 'origin' }];
  if (!req.headers['content-type']?.startsWith('application/json')) return [415, { code: 'bad_request' }];
  let raw = ''; req.setEncoding('utf8'); for await (const c of req) { raw += c; if (raw.length > 40_000) return [413, { code: 'too_long' }]; }
  let b; try { b = JSON.parse(raw); } catch {} const { kind, id, text, level } = b || {};
  if (typeof id !== 'string' || typeof text !== 'string' || !text.trim()) return [400, { code: 'bad_request' }];
  const lab = kind === 'review' && text.length <= 12_000 && writeLab(id), lesson = kind === 'ask' && text.length <= 500 && Object.hasOwn(LESSONS, id) && LESSONS[id];
  if (!lab && !lesson) return [400, { code: 'bad_request' }];
  const over = limit(ipOf(req)); if (over) return [429, { code: over }];
  try {
    if (lesson) return [200, { text: await claude(tutorPrompt(lesson, (LEVELS[level - 1] || LEVELS[0]).name, text), 3000, 'low') }];
    const r = JSON.parse(await claude(reviewPrompt(lab, text), 6000, 'medium', { type: 'json_schema', schema: SCHEMA }));
    return validReview(r, lab) ? [200, r] : [502, { code: 'failed' }];
  } catch (e) { // log the kind of failure, never what the learner wrote
    console.error('coach failed:', e?.status || e?.name, e?.status ? '' : e?.message?.slice(0, 80));
    return e instanceof Anthropic.RateLimitError ? [429, { code: 'rate_limited' }] : [502, { code: 'failed' }];
  }
}

const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.py': 'text/plain' };
const PUBLIC = /^\/(index\.html|css\/[\w.-]+\.css|(js|workshops)\/[\w.-]+\.js|projects\/claims\/[\w.-]+\.py)$/;
const HEAD = { 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'content-security-policy': "default-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; frame-ancestors 'none'; base-uri 'none'; form-action 'self'" };

export const server = createServer(async (req, res) => {
  const send = (code, type, body) => res.writeHead(code, { ...HEAD, 'content-type': type + '; charset=utf-8', 'cache-control': type === 'application/json' ? 'no-store' : 'no-cache' }).end(req.method === 'HEAD' ? undefined : body);
  try {
    const p = req.url.split('?')[0];
    if (p === '/api/coach') { const [c, j] = req.method === 'GET' ? [200, { ok: !!client }] : req.method !== 'POST' ? [405, {}] : client ? await coach(req) : [503, { code: 'off' }]; if (c === 413) res.setHeader('connection', 'close'); return send(c, 'application/json', JSON.stringify(j)); }
    const f = p === '/' ? '/index.html' : p;
    if (!['GET', 'HEAD'].includes(req.method) || !PUBLIC.test(f)) return send(404, 'text/plain', 'Not found');
    send(200, TYPES[path.extname(f)], await readFile(path.join(ROOT, f)));
  } catch { if (!res.headersSent) send(404, 'text/plain', 'Not found'); else res.end(); }
}).listen(PORT, () => console.log(`Fieldwork on port ${server.address().port}. Feedback from Claude: ${client ? `on, up to ${PER_DAY} a day` : 'off, no ANTHROPIC_API_KEY'}`));
