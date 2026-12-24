// Run: node test/check.mjs   Checks the content and the lab simulations. No dependencies.
import { readFileSync } from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict';
const src = ['content', 'project', 'coach', 'labs'].map(f => readFileSync(new URL(`../js/${f}.js`, import.meta.url), 'utf8')).join('\n');
const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8').match(/function plan[\s\S]*?\n}/)[0];
const X = vm.runInNewContext(`${src}\n${app}\n({ROLES,LESSONS,PLACEMENT,LABS,WORDS,REPLIES,softmax,attend,cacheCost,winRate,plan,PROJECT,writeLab,reviewPrompt})`, { console });

for (const r of X.ROLES) {
  for (const id of [...r.lessons, ...Object.keys(r.focus)]) assert(X.LESSONS[id], `${r.id}: unknown lesson ${id}`);
  for (const id of Object.keys(r.focus)) assert(r.lessons.includes(id), `${r.id}: focus ${id} is not on the path`);
  assert.equal(r.capstone.rubric.length, 5);
}
for (const [id, l] of Object.entries(X.LESSONS)) {
  assert(X.LABS[l.lab.type], `${id}: no lab`); assert.equal(l.quiz.length, 3);
  assert(X.ROLES.some(r => r.lessons.includes(id)), `${id} is on no path`);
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
console.log('ok:', Object.keys(X.LESSONS).length, 'lessons,', X.ROLES.length, 'roles; win rates', [100, 250].map(n => X.winRate(n, .06)), 'costs', X.cacheCost(['time', 'rules', 'manual', 'question', 'mark']), X.cacheCost(['rules', 'manual', 'mark', 'time', 'question']));
