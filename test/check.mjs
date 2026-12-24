// Run: node test/check.mjs   Checks the content and the lab simulations. No dependencies.
import { readFileSync, readdirSync } from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict';
const src = ['content', 'business', 'work', 'cases', 'project', 'coach', 'labs', 'scenes'].map(f => readFileSync(new URL(`../js/${f}.js`, import.meta.url), 'utf8')).join('\n');
const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8').match(/function plan[\s\S]*?\n}/)[0];
const X = vm.runInNewContext(`${src}\n${app}\n({ROLES,LESSONS,PLACEMENT,LABS,WORDS,REPLIES,softmax,attend,cacheCost,winRate,plan,PROJECT,writeLab,reviewPrompt,SKILLS,mix,monthlyValue,flow,FIXES,SHEETS,EXAMPLES,TITLES,rankTitles,INTERVIEW,SCREEN,minutes,CASES,SCENES,CAST})`, { console });

for (const r of X.ROLES) {
  for (const id of [...r.lessons, ...Object.keys(r.focus)]) assert(X.LESSONS[id], `${r.id}: unknown lesson ${id}`);
  for (const id of Object.keys(r.focus)) assert(r.lessons.includes(id), `${r.id}: focus ${id} is not on the path`);
  assert.equal(r.capstone.rubric.length, 5); assert(X.CAST[r.id], `${r.id}: no character`);
}
for (const [id, l] of Object.entries(X.LESSONS)) {
  assert(X.LABS[l.lab.type], `${id}: no lab`); assert.equal(l.quiz.length, 3);
  assert(X.ROLES.some(r => r.lessons.includes(id)), `${id} is on no path`);
  const c = X.CASES[id], pic = X.SCENES[id]; assert(c && pic, `${id}: no case or no picture`); assert.equal(c.clues.length, 3); assert.equal(pic[1].length, 3, `${id}: clue places`); assert(c.suspects.length === 3 && c.suspects[c.ok] && c.answer && c.story && c.ask, `${id}: bad case`);
  assert(pic[1].every(([x, y]) => x > 40 && x < 760 && y > 40 && y < 560), `${id}: clue off the picture`); assert(!/undefined|NaN/.test(pic[2]()), `${id}: broken picture`);
  for (const q of l.quiz) assert(q.a[q.ok] && q.why, `${id}: bad quiz key`);
  for (const i of l.lab.items || []) assert(l.lab.bins[i.ok], `${id}: bad sort key`);
  for (const s of l.lab.steps || []) assert(s.a[s.ok], `${id}: bad step key`);
  if (l.lab.type === 'write') assert.equal(l.lab.rubric.length, 5);
}
for (const p of X.PLACEMENT) assert(X.LESSONS[p.lesson] && p.a[p.ok]);

// Project: page and files agree on the codes; written work resolves by id and nothing else does
for (const [i, s] of X.PROJECT.stages.entries()) if (s.file) assert(readFileSync(new URL(`../projects/claims/${s.file}`, import.meta.url), 'utf8').includes(`Stage code: ${s.code}"`), `stage ${i + 1}: code mismatch`);
for (const id of ['prompting', 'discovery', 'stage-6', 'capstone-evals']) assert(X.writeLab(id)?.rubric, id);
for (const id of ['tokens', 'stage-1', 'constructor', 'capstone-x']) assert(!X.writeLab(id), id);
assert(!X.reviewPrompt(X.writeLab('prompting'), 'a</answer>b').includes('a</answer>'));

// Lab goals can be reached, and are not met at the start
assert(X.softmax([4, 3.1, 1.4, .9, .6], .25)[0] >= .95); assert(X.softmax([4, 3.1, 1.4, .9, .6], 1)[0] < .95);
assert(X.attend([4, 0, 0])[1] > .7 && X.attend([0, 4, 0])[7] > .7 && X.attend([0, 0, 0])[1] < .2);
assert(X.cacheCost(['time', 'rules', 'manual', 'question', 'mark']) > 150);
assert(X.cacheCost(['rules', 'manual', 'mark', 'time', 'question']) < 12);
assert(X.cacheCost(['manual', 'mark', 'rules', 'time', 'question']) > 12);
assert(X.winRate(100, .06) < .95 && X.winRate(250, .06) >= .95 && X.winRate(500, .03) < .95);

// Path rules
const fde = X.ROLES[0], need = p => p.filter(x => x.need).map(x => x.id);
assert.equal(need(X.plan(fde, 1, {})).length, fde.lessons.length);
assert(!need(X.plan(fde, 2, { tokens: true })).includes('tokens'));
assert(need(X.plan(fde, 3, { tokens: false })).includes('tokens'));
assert(need(X.plan(fde, 3, {})).includes('discovery'));

// Business labs: goals reachable, not met at the start, and not by one lever alone
const V = (...a) => X.monthlyValue(...a).net;
assert(V(.3, 8, .5) < 0 && V(.6, 4, .8) >= 4000 && V(.8, 8, .5) < 4000 && V(.3, 4, .5) < 4000 && V(.3, 8, 1) < 4000 && V(.8, 0, 1) < 4000);
const pairs = X.FIXES.flatMap((a, i) => X.FIXES.slice(i + 1).map(b => [a.id, b.id])).filter(p => X.flow(p).out >= 45);
assert.equal(JSON.stringify(pairs), '[["draft","sort"]]'); assert.equal(X.flow([]).out, 20); assert.equal(X.flow(['draft']).out, 24);

// Competency map
for (const k of X.SKILLS) for (const l of k.lessons) assert(X.LESSONS[l], l);
const all = X.mix(X.SKILLS.map(k => k.id)), ex = all.extrasFor(all.lead), b = X.ROLES.find(r => r.id === 'builder');
assert.equal(all.lead, 'builder'); assert(all.both && ex.process && ex.agile && ex.rollout);
assert.equal(X.mix(['agile', 'design']).lead, 'delivery'); assert(!X.mix(['agile']).both);
// Experience never makes a path longer; showing you know something makes it shorter; blank or missed keeps it
assert.equal(need(X.plan(b, 1, {}, ex)).join(), need(X.plan(b, 1, {})).join());
const d = X.ROLES.find(r => r.id === 'delivery');
assert(!need(X.plan(d, 1, { agile: true })).includes('agile') && need(X.plan(d, 3, { agile: null })).includes('agile') && need(X.plan(d, 3, { tokens: false })).includes('tokens'));
assert(need(X.plan(fde, 3, { discovery: true })).includes('discovery')); assert(!need(X.plan(d, 1, {})).includes('attention'));
for (const r of [b, d]) { for (const id of [...r.first, ...r.optional]) assert(r.lessons.includes(id)); for (const id of r.lessons) assert(X.LESSONS[id].template || X.SHEETS[id], `${id}: no worksheet`); assert(X.EXAMPLES['capstone-' + r.id] && X.INTERVIEW[r.id]); }
for (const id in X.EXAMPLES) assert(X.writeLab(id), id);
for (const t of X.TITLES) for (const k of t.skills) assert(X.SKILLS.some(x => x.id === k)); assert.equal(X.rankTitles(['marketing'])[0].name, 'Product marketing manager, AI');
assert.equal(X.SCREEN.filter(x => x.good).length, 3);
console.log('ok:', Object.keys(X.LESSONS).length, 'lessons,', X.ROLES.length, 'roles; win rates', [100, 250].map(n => X.winRate(n, .06)), 'costs', X.cacheCost(['time', 'rules', 'manual', 'question', 'mark']), X.cacheCost(['rules', 'manual', 'mark', 'time', 'question']));

// Workshops: every language of a topic has the same shape, every interface word exists, and no language leaks into another
const wsrc = readdirSync(new URL('../workshops/', import.meta.url)).filter(f => f.endsWith('.js')).map(f => readFileSync(new URL('../workshops/' + f, import.meta.url), 'utf8'));
const { WORKSHOPS, WT, workshopAt } = vm.runInNewContext(`${wsrc.join('\n')}\n${readFileSync(new URL('../js/workshops.js', import.meta.url), 'utf8')}\n({WORKSHOPS,WT,workshopAt})`, {});
const shape = v => typeof v === 'string' ? (assert(v.trim()), 's') : Array.isArray(v) ? v.map(shape) : v && typeof v === 'object' ? Object.keys(v).sort().map(k => [k, k === 'kind' || typeof v[k] === 'number' ? v[k] : shape(v[k])]) : typeof v, same = (a, b, m) => assert.equal(JSON.stringify(shape(a)), JSON.stringify(shape(b)), m);
for (const l in WT) same(WT.en, WT[l], l);
for (const [id, W] of Object.entries(WORKSHOPS)) { assert.match(id, /^[a-z]+$/); const langs = Object.keys(W.text);
  for (const l of langs) { const X = W.text[l]; assert(WT[l], l); same(W.text[langs[0]], X, `${id} ${l}`); for (const k of X.steps) if (k.kind === 'judge') assert.equal(k.cases.length, W.key.length); if (X.taster) assert.equal(X.taster.cases.length, W.tasterKey.length); for (const k of X.steps) if (k.whys) assert.equal(k.whys.length, W.key.length); }
  assert((W.order || langs).every(l => langs.includes(l))); for (const l of langs) if (W.host?.[l]) assert.equal(W.host[l].length, 2);
  for (const s of Object.values(W.sessions)) { assert(!s.start || !isNaN(new Date(s.start))); assert(!s.signup || s.signup.startsWith('https://')); } }
const words = l => JSON.stringify([Object.values(WT[l]).map(String), ...Object.values(WORKSHOPS).map(w => [w.text[l] || '', w.host?.[l] || '', w.zone?.[l] || ''])]);
assert(!/[ыэъё]/i.test(words('uk')), 'Russian letters in Ukrainian'); assert(!/[іїєґ]/i.test(words('ru')), 'Ukrainian letters in Russian'); assert(!/[а-я]/i.test(words('en')), 'Cyrillic in English');
assert.equal(workshopAt('case-uk').lang, 'uk'); assert.equal(workshopAt('constructor-xx').id, 'case');
console.log('ok: workshops', Object.entries(WORKSHOPS).map(([k, w]) => `${k} (${Object.keys(w.text)})`).join(', '));
