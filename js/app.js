// State, routing and pages.
const KEY = 'fieldwork-v1';
let S = { role: null, level: 1, placed: {}, lessons: {}, at: 0 };
try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
const wanted = location.hash.slice(1); // where the visitor asked to go, before any redirect
let cloud = null, cloudTimer, saving = false, dirty = false;

const caps = {};
const capability = n => caps[n] ||= (async () => { try { return await window.claude?.use?.(n) ?? null; } catch { return null; } })();
// Claude, from whichever host has it: claude.ai's own capability, our server, or neither (null).
let coachOnce;
const getCoach = () => coachOnce ||= (async () => {
  const sample = await capability('sample');
  if (sample) return { review: (id, lab, text) => sample.json(reviewPrompt(lab, text) + REVIEW_FORMAT(lab), { cache: false }),
    ask: async (id, q, level, onText) => (await sample(tutorPrompt(LESSONS[id], level, q), { onText: t => onText(t.text) })).text };
  const post = async body => { const r = await fetch('api/coach', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }), j = await r.json().catch(() => ({})); if (!r.ok) throw { code: j.code }; return j; };
  try { const r = await fetch('api/coach'); if (!r.ok || (await r.json()).ok !== true) return null; } catch { return null; }
  return { review: (id, lab, text) => post({ kind: 'review', id, text }), ask: async (id, q, level) => (await post({ kind: 'ask', id, text: q, level: S.level })).text };
})();
const coachError = x => ({ rate_limited: 'Claude is busy. Try again in a minute.', visitor_limit: 'You have used today’s feedback. It resets tomorrow.', site_limit: 'The site has used today’s feedback budget. It resets tomorrow.' }[x?.code] || 'Nothing came through. Try again.');
const where = t => { $('saved').textContent = t; };

function save() {
  S.at = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(S)); if (!cloud) where('Progress is saved in this browser.'); } catch { if (!cloud) where('This browser is not saving progress.'); }
  if (cloud) { dirty = true; clearTimeout(cloudTimer); cloudTimer = setTimeout(push, 800); }
}
async function push() {
  if (saving || !dirty) return; saving = true; dirty = false;
  try { await cloud.set({ json: JSON.stringify(S) }); where('Progress is saved to your account.'); } catch { where('Could not reach your account. Progress is kept in this browser.'); }
  saving = false; if (dirty) push();
}
async function connect() { // private per-person copy when hosted on claude.ai
  const [db, user] = await Promise.all([capability('db'), capability('user')]); if (!db || !user) return;
  try { const id = await user.id(); if (!id) return; const ref = db.doc(`data/users/${id}/progress`), snap = await ref.get();
    if (snap.metadata?.fromCache && !snap.exists) return;
    if (snap.exists) { const old = JSON.parse(snap.data().json); // newest wins, but nothing finished or drafted is ever lost
      const newer = S.role && S.at >= old.at ? S : old, other = newer === S ? old : S, L = { ...other.lessons, ...newer.lessons };
      for (const k in other.lessons) { const o = other.lessons[k], n = newer.lessons[k]; if (!n || !o) continue;
        const text = n.labState?.text || o.labState?.text;
        L[k] = { ...o, ...n, labState: { ...o.labState, ...n.labState, ...(text ? { text } : {}) } }; }
      S = { ...newer, lessons: L, room: { ...other.room, ...newer.room } };
      if (S.role && /^(path|capstone|case)$/.test(wanted) && location.hash === '#home') go(wanted);
      else if (!location.hash.startsWith('#start')) { const f = document.activeElement, id = f?.id, at = f?.selectionStart, y = scrollY; render(); if (id && $(id)) { $(id).focus(); try { $(id).setSelectionRange(at, at); } catch {} } scrollTo(0, y); } }
    cloud = ref; if (S.role) save(); } catch {}
}

const roleOf = () => ROLES.find(r => r.id === S.role);
const rec = id => S.lessons[id] ||= {};
const isDone = id => /^(capstone|stage)-/.test(id) ? !!S.lessons[id]?.lab : !!(S.lessons[id]?.lab && S.lessons[id]?.quiz);
function plan(role, level, placed, extra = {}) { // placed[id]: true = showed they know it, false = missed, null = left blank
  return [...role.lessons, ...Object.keys(extra).filter(id => !role.lessons.includes(id))].map(id => { const l = LESSONS[id], p = placed[id], spare = !!role.optional?.includes(id) || !role.lessons.includes(id);
    const need = p === false || (!spare && !(role.related && p === true) && (p === null || l.tier >= level || !!role.focus[id]));
    return { id, need, why: p === false ? 'Added from your check' : role.related && p === true ? 'You showed you know this' : role.focus[id] || (extra[id] ? `Where AI meets your background in ${extra[id][0].toLowerCase() + extra[id].slice(1)}` : '') }; });
}
const steps = (r = roleOf()) => [...plan(r, S.level, S.placed, r.related && S.skills?.length ? mix(S.skills).extrasFor(r.id) : {}), { id: 'capstone-' + r.id, need: true, why: '' }, ...(r.id === PROJECT.role ? PROJECT.stages.map((_, i) => ({ id: 'stage-' + (i + 1), need: true, why: '' })) : [])];
const started = id => { const l = S.lessons[id]; return !!l && !isDone(id) && !!(l.at || l.lab || l.quiz || l.labState?.text); };
// Without `from`: the unfinished thing you touched last. With it: the next one along, so a skipped lesson does not keep coming back.
function nextUp(from) {
  const all = steps(), open = x => x.need && !isDone(x.id), i = all.findIndex(x => x.id === from);
  return (!from && all.find(x => x.id === S.last && started(x.id))) || (i >= 0 && all.slice(i + 1).find(open)) || all.find(open);
}
const touch = id => { rec(id).at = Date.now(); S.last = id; };
const span = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`;
const link = id => id.startsWith('capstone-') ? '#capstone' : id.startsWith('stage-') ? '#' + id : '#lesson-' + id + (started(id) && S.lessons[id].part ? '-' + S.lessons[id].part : ''); // back to the part you left
const about = id => id.startsWith('capstone-') ? { title: 'Capstone: ' + roleOf().capstone.title, blurb: 'A realistic brief with no single right answer.' } : id.startsWith('stage-') ? PROJECT.stages[id.slice(6) - 1] : { title: CASES[id].title, blurb: LESSONS[id].title };
const nextButton = (label = 'Next', from, main = true) => { const n = roleOf() && nextUp(from); return n ? `<a class="btn ${main ? 'go' : ''}" href="${link(n.id)}">${label}: ${about(n.id).title}</a>` : ''; };

const PARTS = [['case', 'The case'], ['idea', 'What happened'], ['lab', 'Your turn'], ['quiz', 'Three quick calls'], ['keep', 'Take it with you']];
const thumb = (id, state = '') => `<a class="thumb" href="${link(id)}"><span class="pic">${scene(id)}</span><b>${CASES[id].title}</b><small>${LESSONS[id].title}${state ? `<br><i>${state}</i>` : ''}</small></a>`;
const crowd = ids => ids.map(suspect).join('');

const PAGES = {
  home() {
    const n = roleOf() && nextUp();
    $('main').innerHTML = `<section class="hero"><div class="sun"><h1>Nobody lives at 12 Elm Street</h1><p>So why did the AI send a parcel there? Learn to work with AI by solving 20 small mysteries about AI getting it wrong.</p>
      <div class="row"><a class="btn go" href="#lesson-tools">Solve this one</a>${n ? `<a class="btn" href="${link(n.id)}">Back to my cases</a>` : '<a class="btn" href="#roles">Pick my job</a>'}</div></div><div class="stage">${scene('tools', true)}</div></section>
      <section class="band lilac" id="roles"><div><h2>Which one are you?</h2><p>Pick the job you want. You get the cases that matter for it, and a one-page case study to show at the end.</p>
      <div class="lineup">${ROLES.map(r => `<a href="#start-${r.id}">${suspect(r.id)}<h3>${r.name}</h3><p>${r.does}</p><small>${r.open} ${r.related ? 'related listings' : 'listings'}</small></a>`).join('')}</div>
      <p class="small">Listings on Anthropic’s job board on 24 December 2026, including senior and regional versions. Product Builder and Delivery Lead are common market names, not Anthropic titles, so those count the closest listings.</p><div class="row"><a class="btn" href="#skills">Not sure? Start from what I can do</a></div></div></section>
      <section class="band"><div><h2>Twenty open cases</h2><p>Look for clues, name the culprit, then try it yourself. Most cases take 10 to 15 minutes. The ones where you write take about 25.</p><div class="wall">${Object.keys(CASES).map(id => thumb(id, isDone(id) ? 'Solved' : '')).join('')}</div></div></section>`;
  },

  start(id) {
    const r = ROLES.find(x => x.id === id); if (!r) return go('home');
    const prior = (S.byRole ||= {})[id] || (S.role === id ? { level: S.level } : {}), picks = { ...prior.picks }; let level = prior.level || 1, at = -1;
    const pool = PLACEMENT.filter(p => r.lessons.includes(p.lesson) && (r.related || !p.work)).sort((a, b) => !!b.work - !!a.work), asked = () => pool.filter(p => p.work || level > 1), kept = r.lessons.filter(isDone).length;
    const finish = () => { const qs = asked(); S.role = id; S.level = level; S.placed = Object.fromEntries(qs.map(p => { const a = picks[p.lesson]; return [p.lesson, a == null || a < 0 ? (r.related ? null : false) : a === p.ok]; })); S.byRole[id] = { level, picks }; save(); go('path'); };
    const level0 = () => { $('main').innerHTML = `<section class="hero"><div class="lilac"><h1>${r.name}</h1><p>${r.does} <a href="${r.url}">Read ${r.related ? 'the closest Anthropic listing' : 'a current listing'}</a></p>${r.aka ? `<p class="small">Titles to search for: ${r.aka.join(', ')}.</p>` : ''}${S.role && S.role !== id ? `<p class="say"><b>Switching keeps your work.</b> ${kept ? `${kept} solved ${kept === 1 ? 'case counts' : 'cases count'} here too. ` : ''}Your ${roleOf().name} answers and drafts stay saved for when you go back.</p>` : ''}</div>
      <div class="paperless"><form id="f"><fieldset><legend><h2>${r.related ? 'How much have you used AI?' : 'Where are you starting from?'}</h2></legend>${levelsFor(r).map(l => `<label class="choice"><input type="radio" name="level" id="lv${l.id}" value="${l.id}" ${l.id === level ? 'checked' : ''}><span><b>${l.name}</b><small>${l.text}</small></span></label>`).join('')}</fieldset><button class="go" id="goon"></button><p class="small" id="how"></p></form></div></section>`;
      const label = () => { const n = asked().length; $('goon').textContent = n ? 'Next: quick questions' : 'Show me my cases'; $('how').textContent = n ? `${n} situations, one at a time. What you already know becomes optional${r.related ? '' : ', except what is central to the job'}.` : ''; }; label();
      $('f').onchange = e => { level = +e.target.value; label(); }; $('f').onsubmit = e => { e.preventDefault(); asked().length ? ask(0) : finish(); }; };
    const ask = i => { at = i; const qs = asked(), p = qs[i]; if (!p) return finish(); const was = picks[p.lesson];
      $('main').innerHTML = `<section class="hero"><div class="paperless"><p class="count" aria-label="Question ${i + 1} of ${qs.length}">${i + 1} / ${qs.length}</p><h1 class="q" tabindex="-1" id="qh">${p.q}</h1><div class="answers">${p.a.map((a, j) => `<button class="choice" data-j="${j}">${a}</button>`).join('')}</div><p class="say" id="res" role="status"></p><div class="row"><button class="go" id="nxq" hidden>${i + 1 < qs.length ? 'Next' : 'Show me my cases'}</button><button id="skip">${r.related ? 'I would rather learn this' : 'I am not sure'}</button><button id="back">Back</button></div></div><div class="stage">${scene(p.lesson)}</div></section>`;
      const show = j => { document.querySelectorAll('.answers .choice').forEach((b, k) => { b.classList.toggle('right', k === p.ok); b.classList.toggle('wrong', k === j && j !== p.ok); b.setAttribute('aria-pressed', k === j); });
        $('res').className = 'say' + (j === p.ok ? '' : ' bad'); $('res').innerHTML = j === p.ok ? `<b>Yes.</b> ${!r.related && (r.focus[p.lesson] || LESSONS[p.lesson].tier >= level) ? 'You know the idea. The case stays, because it is central to this job.' : 'You know this one, so the case is optional.'}` : `<b>Not that one.</b> “${CASES[p.lesson].title}” is now one of your cases.`; $('nxq').hidden = false; $('skip').hidden = true; };
      document.querySelectorAll('.answers .choice').forEach(b => b.onclick = () => { picks[p.lesson] = +b.dataset.j; show(+b.dataset.j); $('nxq').focus(); });
      if (was >= 0) show(was); $('nxq').onclick = () => ask(i + 1); $('skip').onclick = () => { picks[p.lesson] = -1; ask(i + 1); }; $('back').onclick = () => i ? ask(i - 1) : level0(); scrollTo(0, 0); $('qh').focus({ preventScroll: true }); };
    level0();
  },

  skills() {
    let picked = S.skills || [];
    $('main').innerHTML = `<section class="band sun"><div><h1>What can you already do?</h1><p>Tick everything you have done for real, even if it was never your title. If your skills split evenly between product and delivery, the one you tick first leads.</p></div></section>
      <section class="band"><div class="two top"><form id="sk"></form><div id="res" aria-live="polite"></div></div></section><section class="band lilac" id="tt" hidden><div id="titles"></div></section>`;
    $('sk').innerHTML = SKILLS.map(k => `<label class="choice"><input type="checkbox" id="sk-${k.id}" value="${k.id}" ${picked.includes(k.id) ? 'checked' : ''}><span><b>${k.name}</b><small>${k.did}</small></span></label>`).join('');
    const draw = () => { $('tt').hidden = !picked.length; if (!picked.length) { $('res').innerHTML = `<div class="crowd">${crowd(['builder', 'delivery'])}</div><h2>One of these two is probably you</h2><p>Tick a skill to see what it turns into when AI is involved.</p>`; $('titles').innerHTML = ''; return; }
      const m = mix(picked), card = id => ROLES.find(r => r.id === id), L = card(m.lead), O = card(m.other);
      $('res').innerHTML = `<div class="crowd">${crowd(m.both ? [m.lead, m.other] : [m.lead])}</div><h2>${m.both ? `${L.name} who can also ${m.lead === 'builder' ? 'deliver' : 'shape the product'}` : L.name}</h2><p>${m.both ? 'You cover both deciding what to build and getting it into use. Lead with one, and use the other to stand out.' : L.does}</p>
        <div class="row"><button class="go" data-r="${m.lead}">Get my ${L.name} cases</button>${m.both ? `<button data-r="${m.other}">Lead with ${O.name} instead</button>` : ''}</div>
        <ul class="crit">${picked.map(i => SKILLS.find(k => k.id === i)).map(k => `<li><b>${k.name}</b><br>${k.now}<br><small>Your cases: ${k.lessons.map(l => CASES[l].title).join('; ')}</small></li>`).join('')}</ul>`;
      const nm = i => SKILLS.find(k => k.id === i).name; $('titles').innerHTML = `<h2>Job titles, closest first</h2><p>A general guide, matched to what you ticked. Companies use these titles differently, so read each posting.</p><table><thead><tr><th>Title</th><th>The work</th><th>Code?</th><th>You bring</th><th>You would need</th><th>Show them</th></tr></thead><tbody>${rankTitles(picked).map(t => `<tr><td><b>${t.name}</b></td><td>${t.day}</td><td data-l="Code">${t.code}</td><td data-l="You bring">${t.have.map(nm).join(', ')}</td><td data-l="You would need">${t.gap.map(nm).join(', ') || 'Nothing missing from your ticks'}</td><td data-l="Show them">${t.proof}</td></tr>`).join('')}</tbody></table>`; };
    $('sk').onchange = e => { const v = e.target.value; picked = e.target.checked ? [...picked, v] : picked.filter(x => x !== v); S.skills = picked; save(); draw(); };
    $('res').onclick = e => { const r = e.target.dataset.r; if (!r) return; save(); go('start-' + r); }; draw();
  },

  path() {
    const r = roleOf(); if (!r) return go('home'); const all = steps(), need = all.filter(x => x.need || isDone(x.id)), n = need.filter(x => isDone(x.id)).length, nx = nextUp(), left = need.filter(x => !isDone(x.id)).reduce((t, x) => t + minutes(x.id), 0), cap = isDone('capstone-' + r.id);
    const first = (r.first || []).filter(id => !isDone(id) && S.placed[id] !== true), C = nx && CASES[nx.id], pic = id => CASES[id] ? scene(id) : suspect(r.id);
    const row = x => { const l = about(x.id), d = isDone(x.id), w = started(x.id);
      return `<li class="${d ? 'done' : x.id === nx?.id ? 'next' : w ? 'draft' : ''} ${x.need ? '' : 'opt'}"><a href="${link(x.id)}"><span class="pic ${CASES[x.id] ? '' : 'who'}">${pic(x.id)}</span><span><h3>${l.title}</h3><p>${l.blurb}</p>${x.why ? `<p class="why">${x.why}</p>` : ''}<span class="tag">${d ? 'Solved' : `${w ? (S.lessons[x.id].labState?.text ? 'Draft saved' : 'In progress') : x.id === nx?.id ? 'Up next' : x.need ? 'Open' : 'Optional'}, ${minutes(x.id)} min`}</span></span></a></li>`; };
    const lessons = all.filter(x => CASES[x.id] && (x.need || isDone(x.id))), spare = all.filter(x => CASES[x.id] && !x.need && !isDone(x.id)), stages = all.filter(x => x.id.startsWith('stage-'));
    $('main').innerHTML = `<section class="hero ${nx ? '' : 'solo'}"><div class="${C?.tone || 'sun'}"><p class="count">${n} of ${need.length} solved${left ? `, about ${span(left)} left` : ''}</p><h1>${nx ? about(nx.id).title : 'Every case solved'}</h1><p>${C ? C.story : nx ? about(nx.id).blurb : `That is the whole ${r.name} path.`}</p>
      <div class="row">${nx ? `<a class="btn go" href="${link(nx.id)}">${started(nx.id) ? 'Continue' : 'Open the case'}</a>` : ''}${cap ? '<a class="btn" href="#case">My case study</a>' : ''}</div></div>${nx ? `<div class="stage ${C ? '' : 'who'}">${pic(nx.id)}</div>` : ''}</section>
      <section class="band"><div><h2>Your cases as ${/^[AEIOU]/.test(r.name) ? 'an' : 'a'} ${r.name}</h2><p>${levelsFor(r)[S.level - 1].name}. ${first.length && n < 4 ? `<b>Short on time?</b> Start with ${first.map(id => `<a href="#lesson-${id}">${CASES[id].title}</a> (${minutes(id)} min)`).join(', ')}.` : ''} <a href="#start-${r.id}">Change my answers</a></p>
      <ol class="path">${lessons.map(row).join('')}</ol>${spare.length ? `<details class="wide"><summary>${spare.length} optional ${spare.length === 1 ? 'case' : 'cases'}</summary><ol class="path">${spare.map(row).join('')}</ol></details>` : ''}</div></section>
      <section class="band lilac"><div><h2>Then show what you can do</h2><ol class="path">${row(all.find(x => x.id === 'capstone-' + r.id))}</ol>${stages.length ? `<h2>Field project: build what you planned</h2><p>Your plan was approved. Now ship it. Each stage is one Python file with gaps to fill and checks that tell you when you are done.</p><ol class="path">${stages.map(row).join('')}</ol>` : ''}</div></section>`;
  },

  lesson(arg) {
    const [id, want] = arg.split('-'), l = LESSONS[id], C = CASES[id]; if (!l) return go('home'); const part = Math.max(0, PARTS.findIndex(p => p[0] === want)), at = PARTS[part][0], here = location.hash;
    const R = rec(id), st = R.labState ||= {}, r = roleOf(), sheet = (!r || r.related) && SHEETS[id], to = p => `#lesson-${id}${p === 'case' ? '' : '-' + p}`;
    if (at !== 'case' && !isDone(id)) { touch(id); R.part = at; save(); }
    const over = p => p === 'case' ? R.guess != null : p === 'lab' ? !!R.lab : p === 'quiz' ? !!R.quiz : false;
    const tabs = () => { $('tabs').innerHTML = PARTS.map(([p, t]) => `<a href="${to(p)}" ${p === at ? 'aria-current="page"' : ''} class="${over(p) ? 'over' : ''}">${t}${over(p) ? '<span class="sr"> (done)</span>' : ''}</a>`).join(''); };
    const view = html => { $('main').innerHTML = `<nav class="tabs" id="tabs" aria-label="Parts of this case"></nav>${html}`; tabs(); };
    ({
      case() {
        const open = R.clues ||= {}, marks = SCENES[id][1];
        view(`<section class="hero"><div class="${C.tone}"><h1>${C.title}</h1><p>${C.story}</p><p class="hint" id="hint"></p></div><div class="stage" id="stage">${scene(id, true)}<div class="shade"></div>${marks.map(([x, y], i) => `<button class="spot" data-c="${i}" style="left:${x / 8}%;top:${y / 6}%" aria-label="Clue ${i + 1}: ${C.clues[i][0]}">${i + 1}</button>`).join('')}</div></section>
          <section class="band clues"><div class="three">${C.clues.map(([a, b], i) => `<button class="clue" data-c="${i}" aria-expanded="false"><b>${i + 1}. ${a}</b><span></span></button>`).join('')}</div></section>
          <section class="band lilac"><div><h2>${C.ask}</h2><div class="three answers">${C.suspects.map((s, j) => `<button class="choice big" data-s="${j}">${s}</button>`).join('')}</div><div id="verdict" role="status"></div></div></section>`);
        const draw = () => { const n = Object.keys(open).length, g = R.guess;
          $('hint').textContent = g != null ? '' : n < 3 ? `Find the clues in the picture. ${3 - n} left.` : 'You have all three. Name the culprit below.';
          document.querySelectorAll('[data-c]').forEach(b => { const o = !!open[b.dataset.c]; b.classList.toggle('open', o); if (b.classList.contains('clue')) { b.setAttribute('aria-expanded', o); b.lastChild.textContent = o ? C.clues[b.dataset.c][1] : 'Look closer'; } });
          $('stage').classList.toggle('lit', g != null); if (g == null) return;
          document.querySelectorAll('[data-s]').forEach((b, j) => { b.classList.toggle('right', j === C.ok); b.classList.toggle('wrong', j === g && g !== C.ok); b.setAttribute('aria-pressed', j === g); });
          $('verdict').innerHTML = `<div class="verdict"><h3>${g === C.ok ? 'You got it.' : `Not quite. It was “${C.suspects[C.ok]}”.`}</h3><p>${C.answer}</p><div class="row"><a class="btn go" href="${to('idea')}">See what happened</a>${r ? '' : '<a class="btn" href="#roles">Pick my job, get my cases</a>'}</div></div>`; };
        document.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { open[b.dataset.c] = 1; save(); draw(); });
        document.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { if (R.guess != null) return; R.guess = +b.dataset.s; if (!isDone(id)) { touch(id); R.part ||= 'idea'; } save(); tabs(); draw(); $('verdict').scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); });
        $('stage').onpointermove = e => { const b = $('stage').getBoundingClientRect(); $('stage').style.setProperty('--x', e.clientX - b.left + 'px'); $('stage').style.setProperty('--y', e.clientY - b.top + 'px'); }; draw();
      },
      idea() {
        view(`<section class="band ${C.tone} slim"><div><h1>${l.title}</h1><p>${l.blurb}</p></div></section><section class="band"><div class="idea"><div class="body">${l.body}</div><aside><div class="pic">${scene(id)}</div><p><b>${C.title}.</b> ${C.answer}</p>${r?.focus[id] ? `<p><b>Why it is one of your cases.</b> ${r.focus[id]}</p>` : ''}</aside></div><div class="row next"><a class="btn go" href="${to('lab')}">My turn</a></div></section>
          <section class="band lilac" id="tutor" hidden><div><h2><label for="ask-in">Something unclear? Ask Claude</label></h2><form id="tf" class="row"><input type="text" id="ask-in" maxlength="500" autocomplete="off"><button>Ask</button></form><p id="answer" role="status"></p></div></section>`);
        getCoach().then(coach => { const form = $('tf'); if (!coach || !form || location.hash !== here) return; $('tutor').hidden = false;
          form.onsubmit = async e => { e.preventDefault(); const q = $('ask-in').value.trim(), out = $('answer'), b = form.querySelector('button'); if (!q) return; b.disabled = true; out.textContent = 'Thinking…';
            try { out.textContent = await coach.ask(id, q, levelsFor(r || ROLES[0])[S.level - 1].name, t => { out.textContent = t; }); }
            catch (x) { out.textContent = coachError(x); if (x?.code === 'not_granted') $('tutor').hidden = true; } b.disabled = false; }; });
      },
      lab() {
        view(`<section class="band"><div id="lab"></div><div id="labdone" role="status"></div></section>`);
        const done = m => { $('labdone').innerHTML = `<div class="verdict"><h3>Done.</h3><p>${esc(m)}</p><div class="row"><a class="btn go" href="${to('quiz')}">Three quick calls</a></div></div>`; if (!R.lab) { R.lab = 1; save(); } tabs(); };
        for (const t of ['input', 'click']) $('lab').addEventListener(t, e => { if (t === 'input' || e.target.closest('button')) { touch(id); save(); } }, true);
        LABS[l.lab.type]($('lab'), l.lab, st, done, id);
      },
      quiz() {
        view('<div id="quiz"></div>'); const P = R.calls ||= {}, right = i => P[i] === l.quiz[i].ok;
        const closed = () => { const over = isDone(id); $('quiz').innerHTML = `<section class="hero"><div class="${C.tone}"><h1 tabindex="-1" id="qh">${over ? 'Case closed' : 'Three out of three'}</h1><p>${over ? C.answer : 'One thing left: the exercise. Then this case is closed.'}</p><div class="row">${over ? (r ? nextButton('Next case', id) : '<a class="btn go" href="#roles">Pick my job</a>') + `<a class="btn" href="${to('keep')}">Take it with you</a>` : `<a class="btn go" href="${to('lab')}">Do the exercise</a>`}</div>${over && r ? '<p><a href="#path">All my cases</a></p>' : ''}<p><button class="quiet" id="again">Answer the calls again</button></p></div><div class="stage lit">${scene(id)}</div></section>`;
          $('again').onclick = () => { R.calls = {}; for (const k in P) delete P[k]; save(); draw(0); }; };
        const draw = i => { if (i > 2) return closed(); const q = l.quiz[i];
          $('quiz').innerHTML = `<section class="band call"><div><p class="count" aria-label="Call ${i + 1} of 3">${i + 1} / 3</p><h1 class="q" id="qh" tabindex="-1">${q.q}</h1><div class="answers">${q.a.map((a, j) => `<button class="choice big" data-j="${j}">${a}</button>`).join('')}</div><div id="why" role="status"></div></div></section>`;
          const show = j => { const ok = j === q.ok; document.querySelectorAll('.answers .choice').forEach((b, k) => { b.classList.toggle('right', ok && k === j); if (k === j && !ok) { b.classList.add('wrong'); b.disabled = true; } });
            $('why').innerHTML = ok ? `<div class="verdict"><h3>Good call.</h3><p>${q.why}</p><div class="row"><button class="go" id="on">${i < 2 ? 'Next' : 'Finish'}</button></div></div>` : '<p class="say bad">Not that one. Have another look.</p>'; if (ok) { document.querySelectorAll('.answers .choice').forEach(b => b.disabled = true); $('on').onclick = () => { draw(i + 1); scrollTo(0, 0); $('qh')?.focus({ preventScroll: true }); }; $('on').focus(); } };
          document.querySelectorAll('.answers .choice').forEach(b => b.onclick = () => { P[i] = +b.dataset.j; if (!R.quiz && l.quiz.every((_, k) => right(k))) R.quiz = 1; touch(id); save(); show(P[i]); tabs(); }); };
        const f = R.quiz ? 3 : [0, 1, 2].find(i => !right(i)) ?? 3; draw(f);
      },
      keep() {
        view(`<section class="band ${C.tone} slim"><div><h1>${l.template || sheet ? 'Use it at work' : 'Run it yourself'}</h1><p>${sheet ? sheet.note : l.codeNote}</p></div></section>
          <section class="band"><div><pre tabindex="0" class="${l.template || sheet ? 'sheet' : ''}"><code>${esc(sheet ? sheet.text : l.code)}</code></pre><div class="row"><button class="go" id="cp">Copy</button><a href="${DOCS + l.docs[1]}">Claude docs: ${l.docs[0]}</a></div>${sheet ? `<details><summary>For someone who codes: the same idea in Python</summary><pre tabindex="0"><code>${esc(l.code)}</code></pre><p class="small">${l.codeNote}</p></details>` : ''}
          <div class="row next">${isDone(id) && r ? nextButton('Next case', id, false) : ''}<a class="btn" href="${r ? '#path' : '#home'}">${r ? 'All my cases' : 'Home'}</a></div></div></section>`);
        $('cp').onclick = e => copyText(e.target, sheet ? sheet.text : l.code);
      }
    })[at]();
  },

  stage(n) {
    const s = PROJECT.stages[n - 1]; if (!s) return go('home'); const id = 'stage-' + n, R = rec(id), st = R.labState ||= {}, back = `<a class="btn" href="${S.role ? '#path' : '#home'}">${S.role ? 'All my cases' : 'Home'}</a> <span id="nx"></span>`;
    const finish = m => { if (!R.lab) { R.lab = 1; save(); } $('labdone').innerHTML = `<b>Stage complete.</b> ${m}`; $('nx').innerHTML = nextButton('Next', id); };
    if (s.write) {
      $('main').innerHTML = `<section class="band sun slim"><div><h1>${s.title}</h1><p>Stage ${n} of ${PROJECT.stages.length}. ${s.blurb}</p></div></section><section class="band lab"><div id="lab"></div><p class="say" id="labdone" role="status"></p></section><section class="band"><div class="row">${back}</div></section>`;
      return LABS.write($('lab'), s.write, st, m => finish(esc(m)), id);
    }
    $('main').innerHTML = `<section class="band sun"><div class="two top"><div><h1>${s.title}</h1><p>Stage ${n} of ${PROJECT.stages.length}.</p>${s.scene}</div><aside><h3>To finish</h3><p>Copy the file, save it as <code>${s.file}</code>, and fill the gaps. Run <code>python ${s.file}</code> until every check passes. It then prints a stage code.</p><form id="cf"><label for="sc"><b>Stage code</b></label><input type="text" id="sc" autocomplete="off" maxlength="20" value="${R.lab ? s.code : ''}"><div class="row" style="margin-top:8px"><button class="go">Finish stage</button></div></form><p class="say" id="labdone" role="status"></p></aside></div></section>
      <section class="band lab"><div><h2>Your file</h2><div class="row"><button class="go" id="cp">Copy the file</button><span class="small">Python 3.10 or later. No packages needed.</span></div><pre tabindex="0" style="max-height:560px;overflow:auto"><code id="src">Loading…</code></pre></div></section>
      <section class="band"><div class="two top"><div><h2>Hints</h2>${s.hints.map((h, i) => `<details><summary>Hint ${i + 1}</summary><p>${h}</p></details>`).join('')}</div><div><h2>Then think about this</h2><p>${s.think}</p></div></div><div class="row" style="margin-top:28px">${back}</div></section>`;
    let src = ''; fetch('projects/claims/' + s.file).then(r => { if (!r.ok) throw 0; return r.text(); }).then(t => { src = t; if ($('src')) $('src').textContent = t; }).catch(() => { if ($('src')) $('src').textContent = 'The file did not load. Reload the page to try again.'; });
    $('cp').onclick = e => src && copyText(e.target, src);
    $('cf').onsubmit = e => { e.preventDefault(); const ok = $('sc').value.trim().toUpperCase() === s.code; $('labdone').className = 'say' + (ok ? '' : ' bad'); ok ? finish('') : $('labdone').textContent = 'That is not the code. It appears once every check passes.'; };
    if (R.lab) finish('');
  },

  workshop(arg) { workshopPage('workshop', arg); },
  room(arg) { workshopPage('room', arg); },
  taster(arg) { workshopPage('taster', arg); },
  guide(arg) { workshopPage('guide', arg); },

  capstone() {
    const r = roleOf(); if (!r) return go('home'); const id = 'capstone-' + r.id, R = rec(id), st = R.labState ||= {};
    $('main').innerHTML = `<section class="hero"><div class="sun"><h1>${r.capstone.title}</h1><p>This is the kind of problem ${/^[AEIOU]/.test(r.name) ? 'an' : 'a'} ${r.name} meets. There is no single right answer. You will be judged on whether your reasoning holds. Aim for 300 to 600 words.</p></div><div class="stage who">${suspect(r.id)}</div></section><section class="band lab"><div id="lab"></div><p class="say" id="labdone" role="status"></p></section><section class="band"><div class="row"><a class="btn" href="#path">All my cases</a><span id="nx"></span></div></section>`;
    const after = () => { $('nx').innerHTML = `<a class="btn go" href="#case">See my case study</a> ${nextButton('Next', id, false)}`; };
    LABS.write($('lab'), r.capstone, st, m => { $('labdone').innerHTML = `<b>Capstone complete.</b> ${esc(m)} Your case study is ready to share.`; if (!R.lab) { R.lab = 1; save(); } after(); }, id);
    $('draft').addEventListener('input', () => { touch(id); save(); }); if (R.lab) after();
  },

  case() { // one clean page to print, download or copy
    const r = roleOf(); if (!r) return go('home'); const id = 'capstone-' + r.id, w = S.lessons[id]?.labState; if (!isDone(id) || !w?.text) return go('capstone');
    const c = r.capstone, learned = r.lessons.filter(isDone).map(i => LESSONS[i].title), met = c.rubric.filter((_, i) => w.self?.[i]), talk = INTERVIEW[r.id];
    const note = `A practice case about a fictional company. ${w.by === 'Claude' ? 'Reviewed by an AI grader' : 'Checked by the author'} against five criteria.`;
    $('main').innerHTML = `<section class="band"><article><h1>${c.title}</h1><p class="small">${r.name}. ${note}</p><h2>The situation</h2><p>${c.brief}</p><h2>My answer</h2><div class="sheet">${esc(w.text)}</div>${w.by !== 'Claude' && met.length ? `<h2>What it covers</h2><ul>${met.map(t => `<li>${t}</li>`).join('')}</ul>` : ''}${learned.length ? `<h2>Practised along the way</h2><p>${learned.join(', ')}.</p>` : ''}</article></section>
      <section class="band lab noprint"><div><h2>Take it with you</h2><div class="row"><button class="go" id="pr">Print or save as PDF</button><button id="dl">Download as text</button><button id="cp">Copy</button><a href="#capstone">Edit my answer</a></div><p class="small">Say that the company is fictional when you share it. The reasoning is what people judge.</p>
      ${talk ? `<h2>Questions it prepares you for</h2><ul class="crit">${talk.map(([q, a]) => `<li><b>${q}</b><br>${a}</li>`).join('')}</ul>` : ''}</div></section>
      <section class="band noprint"><div class="row"><a class="btn" href="#path">All my cases</a>${nextButton('Next', id, false)}</div></section>`;
    const plain = t => t.replace(/<\/?q>/g, '"').replace(/<[^>]+>/g, ''), md = `# ${c.title}\n\n${r.name}. ${note}\n\n## The situation\n\n${plain(c.brief)}\n\n## My answer\n\n${w.text}\n`;
    $('pr').onclick = () => print(); $('cp').onclick = e => copyText(e.target, md);
    $('dl').onclick = () => saveFile('case-study.md', md);
  }
};

const ABOUT = $('about').innerHTML;
const go = h => { if (location.hash === '#' + h) render(); else location.hash = h; };
function render() {
  const h = location.hash.slice(1) || 'home', i = h.indexOf('-'), page = i < 0 ? h : h.slice(0, i), arg = i < 0 ? '' : h.slice(i + 1);
  const live = /^(workshop|room|guide|taster)$/.test(page) && workshopAt(arg); document.documentElement.lang = live ? live.lang : 'en';
  $('about').innerHTML = live ? live.T.foot : ABOUT; $('saved').hidden = !!live; $('report').parentElement.hidden = !!live;
  $('nav').innerHTML = live ? live.has.map(l => `<a href="#${page}-${live.id}-${l}" lang="${l}" ${l === live.lang ? 'aria-current="page"' : ''} aria-label="${WT[l].name}"><span class="full">${WT[l].name}</span><span class="abbr">${WT[l].short}</span></a>`).join('') : `<a href="#roles">Jobs</a><a href="#skills">My skills</a>${S.role ? '<a href="#path">My cases</a>' : ''}${window.claude ? '<a href="#guide-case">Workshop draft</a>' : ''}`; // the last link shows only in the private claude.ai copy
  document.body.className = 'on-' + page; (Object.hasOwn(PAGES, page) ? PAGES[page] : PAGES.home)(arg);
  $('report').href = 'https://github.com/schenkh/HT/issues/new?title=' + encodeURIComponent('Problem on: ' + h);
  if (h === 'roles') $('roles').scrollIntoView(); else scrollTo(0, 0);
}
addEventListener('hashchange', () => { render(); $('main').focus({ preventScroll: true }); });
addEventListener('pagehide', () => { if (cloud && dirty) push(); });
try { localStorage.setItem(KEY + '-t', '1'); localStorage.removeItem(KEY + '-t'); where('Progress is saved in this browser.'); } catch { where('This browser is not saving progress.'); }
render(); connect();
