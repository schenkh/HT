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
const link = id => id.startsWith('capstone-') ? '#capstone' : id.startsWith('stage-') ? '#' + id : '#lesson-' + id;
const about = id => id.startsWith('capstone-') ? { title: 'Capstone: ' + roleOf().capstone.title, blurb: 'A realistic brief with no single right answer.' } : id.startsWith('stage-') ? PROJECT.stages[id.slice(6) - 1] : LESSONS[id];
const nextButton = (label = 'Next', from, main = true) => { const n = roleOf() && nextUp(from); return n ? `<a class="btn ${main ? 'go' : ''}" href="${link(n.id)}">${label}: ${about(n.id).title}</a>` : ''; };

const PAGES = {
  home() {
    $('main').innerHTML = `<section class="band"><div class="two"><div id="hero"></div><div><h1>Learn AI by doing the job</h1>
      <p>Pick a role, or start from the skills you already have. Get a path of short, hands-on lessons that fits what you already know, 10 to 25 minutes each. Finish with a one-page case study you can share.</p>
      <div class="row"><a class="btn go" href="${S.role ? '#path' : '#roles'}">${S.role ? 'Continue your path' : 'Choose your role'}</a><a class="btn" href="#skills">Start from my skills</a></div>
      <p>This simplified figure shows how a model works out what “it” means. Change one word:</p>
      <div class="row" role="group" aria-label="Sentence ending"><button id="hb">it was too big</button><button id="hs">it was too small</button></div></div></div></section>
      <section class="band roles" id="roles"><h2>Six roles, six paths</h2><div class="list">${ROLES.map(r => `<a class="role" href="#start-${r.id}"><h3>${r.name}</h3><p>${r.does}</p><span class="n"><b>${r.open}</b>${r.related ? 'related listings' : 'listings'}</span></a>`).join('')}</div><p style="margin-top:14px">Listings on Anthropic’s job board on 24 December 2026, including senior and regional versions. Product Builder and Delivery Lead are common market names, not Anthropic titles, so those count the closest listings. Not sure which fits? <a href="#skills" style="color:#fff">Start from your skills</a>.</p></section>
      <section class="band"><div class="two top"><div><h2>Every lesson has you do something</h2><p>You read for a few minutes, then work in a lab: steer an attention head, cut a bill by reordering a prompt, act as the code around an agent, rescue a business case. Then three questions, and a worksheet or script to use in your own work.</p></div>
      <div><h2>The path changes with you</h2><p>Your level and a placement check decide which lessons are required. On the engineering paths, the skills central to the role always stay in. On the product and delivery paths, you can skip anything you show you know.</p></div></div></section>`;
    const show = b => { plate($('hero'), attend(b ? [3.2, .2, .4] : [.2, 3.2, .4]), b ? 'big' : 'small'); $('hb').classList.toggle('on', b); $('hs').classList.toggle('on', !b); $('hb').setAttribute('aria-pressed', b); $('hs').setAttribute('aria-pressed', !b); };
    $('hb').onclick = () => show(true); $('hs').onclick = () => show(false); show(true);
  },

  start(id) {
    const r = ROLES.find(x => x.id === id); if (!r) return go('home');
    const prior = (S.byRole ||= {})[id] || (S.role === id ? { level: S.level } : {}), picks = { ...prior.picks }; let level = prior.level || 1;
    const qs = PLACEMENT.filter(p => r.lessons.includes(p.lesson) && (r.related || !p.work)), shown = p => p.work || level > 1, kept = r.lessons.filter(isDone).length;
    $('main').innerHTML = `<section class="band"><div><h1>${r.name}</h1><p>${r.does} <a href="${r.url}">Read ${r.related ? 'the closest Anthropic listing' : 'a current listing'}</a></p>${r.aka ? `<p><b>Titles to search for:</b> ${r.aka.join(', ')}.</p>` : ''}${S.role && S.role !== id ? `<p class="say"><b>Switching keeps your work.</b> ${kept ? `${kept} finished ${kept === 1 ? 'lesson counts' : 'lessons count'} here too. ` : ''}Your ${roleOf().name} answers and drafts stay saved for when you go back.</p>` : ''}</div></section><section class="band lab"><form id="f"><fieldset><legend><h2>${r.related ? 'How much have you used AI?' : 'Where are you starting from?'}</h2></legend>${levelsFor(r).map(l => `<label class="choice"><input type="radio" name="level" id="lv${l.id}" value="${l.id}" ${l.id === level ? 'checked' : ''}><span><b>${l.name}</b><small>${l.text}</small></span></label>`).join('')}</fieldset>
      <div id="pl"></div><button class="go">Build my path</button> <span id="err" role="alert"></span></form></section>`;
    const ask = list => list.map(p => { const i = qs.indexOf(p); return `<fieldset><legend>${p.q}</legend>${p.a.map((a, j) => `<label class="choice"><input type="radio" name="p${i}" id="p${i}-${j}" value="${j}" ${picks[p.lesson] === j ? 'checked' : ''}><span>${a}</span></label>`).join('')}</fieldset>`; }).join('');
    const pl = () => { const work = qs.filter(p => p.work), ai = qs.filter(p => !p.work && shown(p));
      $('pl').innerHTML = (work.length ? `<h2>Skip what your work already taught you</h2><p>One situation per lesson. Get it right and that lesson becomes optional. Leave blank any you would rather learn.</p>${ask(work)}` : '') + (ai.length ? `<h2>${work.length ? 'Skip the AI you already know' : 'Placement check'}</h2><p>Answer without looking anything up. ${work.length ? 'The same rule applies.' : 'A miss adds that lesson to your path.'}</p>${ask(ai)}` : ''); };
    pl(); $('f').onchange = e => { if (e.target.name === 'level') { level = +e.target.value; pl(); } else picks[qs[+e.target.name.slice(1)].lesson] = +e.target.value; };
    $('f').onsubmit = e => { e.preventDefault(); const asked = qs.filter(shown); if (!r.related && asked.some(p => picks[p.lesson] == null)) { $('err').textContent = 'Answer every placement question first. A guess is fine.'; return; }
      S.role = id; S.level = level; S.placed = Object.fromEntries(asked.map(p => [p.lesson, picks[p.lesson] == null ? null : picks[p.lesson] === p.ok])); S.byRole[id] = { level, picks }; save(); go('path'); };
  },

  skills() {
    let picked = S.skills || [];
    $('main').innerHTML = `<section class="band"><div><h1>Start from what you already do</h1><p>Tick everything you have done for real, even if it was never your title. If your skills split evenly between product and delivery, the one you tick first decides which leads.</p></div></section>
      <section class="band lab"><div class="two top"><form id="sk"></form><div id="res" aria-live="polite"></div></div></section><section class="band"><div id="titles"></div></section>`;
    $('sk').innerHTML = SKILLS.map(k => `<label class="choice"><input type="checkbox" id="sk-${k.id}" value="${k.id}" ${picked.includes(k.id) ? 'checked' : ''}><span><b>${k.name}</b><small>${k.did}</small></span></label>`).join('');
    const draw = () => { if (!picked.length) { $('res').innerHTML = '<h2>Your mix</h2><p>Your skills will show up here with what each one turns into when AI is involved.</p>'; $('titles').innerHTML = ''; return; }
      const m = mix(picked), card = id => ROLES.find(r => r.id === id), L = card(m.lead), O = card(m.other);
      $('res').innerHTML = `<h2>${m.both ? `${L.name} who can also ${m.lead === 'builder' ? 'deliver' : 'shape the product'}` : L.name}</h2><p>${m.both ? 'You cover both deciding what to build and getting it into use. Lead with one, and use the other to stand out.' : L.does}</p>
        <ul class="crit">${picked.map(i => SKILLS.find(k => k.id === i)).map(k => `<li><b>${k.name}</b><br>${k.now}<br><small>Learn: ${k.lessons.map(l => LESSONS[l].title).join('; ')}</small></li>`).join('')}</ul>
        <p>Your experience never makes the path longer. Next, you can skip lessons you could teach.</p><div class="row"><button class="go" data-r="${m.lead}">Build my ${L.name} path</button>${m.both ? `<button data-r="${m.other}">Lead with ${O.name} instead</button>` : ''}</div>`;
      const nm = i => SKILLS.find(k => k.id === i).name; $('titles').innerHTML = `<h2>Job titles, closest first</h2><p>A general guide, matched to what you ticked. Companies use these titles differently, so read each posting.</p><table><thead><tr><th>Title</th><th>The work</th><th>Code?</th><th>You bring</th><th>You would need</th><th>Show them</th></tr></thead><tbody>${rankTitles(picked).map(t => `<tr><td><b>${t.name}</b></td><td>${t.day}</td><td data-l="Code">${t.code}</td><td data-l="You bring">${t.have.map(nm).join(', ')}</td><td data-l="You would need">${t.gap.map(nm).join(', ') || 'Nothing missing from your ticks'}</td><td data-l="Show them">${t.proof}</td></tr>`).join('')}</tbody></table>`; };
    $('sk').onchange = e => { const v = e.target.value; picked = e.target.checked ? [...picked, v] : picked.filter(x => x !== v); S.skills = picked; save(); draw(); };
    $('res').onclick = e => { const r = e.target.dataset.r; if (!r) return; save(); go('start-' + r); }; draw();
  },

  path() {
    const r = roleOf(); if (!r) return go('home'); const all = steps(), need = all.filter(x => x.need || isDone(x.id)), n = need.filter(x => isDone(x.id)).length, nx = nextUp(), left = need.filter(x => !isDone(x.id)).reduce((t, x) => t + minutes(x.id), 0), cap = isDone('capstone-' + r.id), first = (r.first || []).filter(id => !isDone(id) && S.placed[id] !== true);
    $('main').innerHTML = `<section class="band"><div class="two top"><div><h1>Your path to ${r.name}</h1><p>${levelsFor(r)[S.level - 1].name}. ${need.filter(x => LESSONS[x.id]).length} lessons, then a capstone${r.id === PROJECT.role ? ' and a six-stage project you build in Python' : ''}.</p>${r.first && first.length && n < 4 ? `<p><b>Short on time?</b> Start with ${first.map(id => `<a href="#lesson-${id}">${LESSONS[id].title}</a> (${minutes(id)} min)`).join(', ')}.</p>` : ''}</div><div><div class="meter"><i style="width:${100 * n / need.length}%"></i></div><p>${n} of ${need.length} finished${left ? `. About ${span(left)} left` : ''}</p>
      <div class="row">${nx ? nextButton(n || started(nx.id) ? 'Continue' : 'Begin') : ''}${cap ? '<a class="btn" href="#case">My case study</a>' : ''}<a class="btn" href="#start-${r.id}">Change my answers</a></div></div></div></section>
      <section class="band" style="padding-top:0"><ol class="path">${all.map(x => { const l = about(x.id), d = isDone(x.id), w = started(x.id);
        return `${x.id === 'stage-1' ? '</ol><h2 style="margin-top:48px">Field project: build what you planned</h2><p>Your capstone plan was approved. Now ship it. Each stage is one Python file with gaps to fill and checks that tell you when you are done.</p><ol class="path">' : ''}<li class="${d ? 'done' : x.id === nx?.id ? 'next' : w ? 'draft' : ''} ${x.need ? '' : 'opt'}"><a href="${link(x.id)}"><span class="dot"></span><span><h3>${l.title}</h3><p>${l.blurb}</p>${x.why ? `<p class="why">${x.why}</p>` : ''}</span><span class="small">${d ? 'Finished' : w ? (S.lessons[x.id].labState?.text ? 'Draft saved' : 'In progress') : x.id === nx?.id ? 'Up next' : x.need ? 'Required' : 'Optional'}${d ? '' : `<br>${minutes(x.id)} min`}</span></a></li>`; }).join('')}</ol></section>`;
  },

  lesson(id) {
    const l = LESSONS[id]; if (!l) return go('home'); const R = rec(id), st = R.labState ||= {}, r = roleOf(), sheet = (!r || r.related) && SHEETS[id];
    $('main').innerHTML = `<section class="band"><div class="two top"><div><h1>${l.title}</h1><p class="small">About ${minutes(id)} minutes</p>${started(id) ? `<p class="say">You were partway through, and ${st.text ? 'your draft is saved' : 'your answers are saved'}. <button id="jump">Pick up where I stopped</button></p>` : ''}${l.body}</div><aside>${r?.focus[id] ? `<h3>Why it is on your path</h3><p>${r.focus[id]}</p>` : ''}<h3>To finish</h3><p id="todo"></p><div id="tutor" hidden><h3><label for="ask-in">Stuck? Ask Claude about this lesson</label></h3><form id="tf"><input type="text" id="ask-in" maxlength="500" autocomplete="off"><div class="row" style="margin-top:8px"><button>Ask</button></div></form><p id="answer" role="status"></p></div></aside></div></section>
      <section class="band lab"><div id="lab"></div><p class="say" id="labdone" role="status"></p></section>
      <section class="band"><div><h2>Three questions</h2><form id="quiz">${l.quiz.map((q, i) => `<fieldset id="qf${i}"><legend>${q.q}</legend>${q.a.map((a, j) => `<label class="choice"><input type="radio" name="q${i}" id="q${i}-${j}" value="${j}" ${R.picks?.[i] === j ? 'checked' : ''}><span>${a}</span></label>`).join('')}<p class="say" id="qw${i}"></p></fieldset>`).join('')}<button class="go">Check answers</button> <span id="qerr" role="status"></span></form></div></section>
      <section class="band" style="padding-top:0"><div><h2>${l.template || sheet ? 'Use it at work' : 'On your machine'}</h2><pre tabindex="0" class="${l.template || sheet ? 'sheet' : ''}"><code>${esc(sheet ? sheet.text : l.code)}</code></pre><div class="row"><button id="cp">Copy</button><a href="${DOCS + l.docs[1]}">Claude docs: ${l.docs[0]}</a></div><p class="small">${sheet ? sheet.note : l.codeNote}</p>${sheet ? `<details><summary>For someone who codes: the same idea in Python</summary><pre tabindex="0"><code>${esc(l.code)}</code></pre><p class="small">${l.codeNote}</p></details>` : ''}</div></section>
      <section class="band" style="padding-top:0"><div class="row"><a class="btn" href="${r ? '#path' : '#home'}">${r ? 'Back to path' : 'Choose a role'}</a><span id="nx"></span></div></section>`;
    const status = () => { $('todo').textContent = isDone(id) ? 'You have finished this lesson. Redo anything you like.' : `${R.lab ? 'Lab done.' : 'Complete the lab.'} ${R.quiz ? 'Questions done.' : 'Answer all three questions correctly.'}`;
      $('nx').innerHTML = isDone(id) ? nextButton('Next', id) : ''; };
    const done = m => { $('labdone').innerHTML = `<b>Lab complete.</b> ${esc(m)}`; if (!R.lab) { R.lab = 1; save(); } status(); };
    status(); LABS[l.lab.type]($('lab'), l.lab, st, done, id);
    for (const t of ['input', 'click']) for (const b of ['lab', 'quiz']) $(b).addEventListener(t, e => { if (t === 'input' || e.target.closest('button')) { touch(id); save(); } }, true);
    if ($('jump')) $('jump').onclick = () => { const to = R.lab ? $('quiz') : $('draft') || $('lab'); to.scrollIntoView({ block: 'center' }); to.focus?.(); };
    $('quiz').onchange = e => { (R.picks ||= {})[+e.target.name.slice(1)] = +e.target.value; save(); };
    $('quiz').onsubmit = e => { e.preventDefault(); const p = l.quiz.map((_, i) => $('quiz').elements['q' + i].value); if (p.includes('')) { $('qerr').textContent = 'Answer all three first.'; return; }
      let ok = 0; l.quiz.forEach((q, i) => { const right = +p[i] === q.ok; ok += right; $('qf' + i).querySelectorAll('.choice').forEach((c, j) => { c.classList.toggle('right', right && j === q.ok); c.classList.toggle('wrong', !right && j === +p[i]); }); $('qw' + i).className = 'say' + (right ? '' : ' bad'); $('qw' + i).textContent = (right ? 'Correct. ' : 'Not this one. ') + q.why; });
      $('qerr').textContent = `${ok} of 3 right.${ok < 3 ? ' Read the notes, then answer again.' : ''}`; if (ok === 3 && !R.quiz) { R.quiz = 1; save(); } status(); };
    $('cp').onclick = e => copyText(e.target, sheet ? sheet.text : l.code);
    getCoach().then(coach => { const form = $('tf'); if (!coach || !form || location.hash !== '#lesson-' + id) return; $('tutor').hidden = false;
      form.onsubmit = async e => { e.preventDefault(); const q = $('ask-in').value.trim(), out = $('answer'), b = form.querySelector('button'); if (!q) return; b.disabled = true; out.textContent = 'Thinking…';
        try { out.textContent = await coach.ask(id, q, levelsFor(r || ROLES[0])[S.level - 1].name, t => { out.textContent = t; }); }
        catch (x) { out.textContent = coachError(x); if (x?.code === 'not_granted') $('tutor').hidden = true; } b.disabled = false; }; });
  },

  stage(n) {
    const s = PROJECT.stages[n - 1]; if (!s) return go('home'); const id = 'stage-' + n, R = rec(id), st = R.labState ||= {}, back = `<a class="btn" href="${S.role ? '#path' : '#home'}">${S.role ? 'Back to path' : 'Home'}</a> <span id="nx"></span>`;
    const finish = m => { if (!R.lab) { R.lab = 1; save(); } $('labdone').innerHTML = `<b>Stage complete.</b> ${m}`; $('nx').innerHTML = nextButton('Next', id); };
    if (s.write) {
      $('main').innerHTML = `<section class="band"><div><h1>${s.title}</h1><p>Stage ${n} of ${PROJECT.stages.length}. ${s.blurb}</p></div></section><section class="band lab"><div id="lab"></div><p class="say" id="labdone" role="status"></p></section><section class="band"><div class="row">${back}</div></section>`;
      return LABS.write($('lab'), s.write, st, m => finish(esc(m)), id);
    }
    $('main').innerHTML = `<section class="band"><div class="two top"><div><h1>${s.title}</h1><p>Stage ${n} of ${PROJECT.stages.length}.</p>${s.scene}</div><aside><h3>To finish</h3><p>Copy the file, save it as <code>${s.file}</code>, and fill the gaps. Run <code>python ${s.file}</code> until every check passes. It then prints a stage code.</p><form id="cf"><label for="sc"><b>Stage code</b></label><input type="text" id="sc" autocomplete="off" maxlength="20" value="${R.lab ? s.code : ''}"><div class="row" style="margin-top:8px"><button class="go">Finish stage</button></div></form><p class="say" id="labdone" role="status"></p></aside></div></section>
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
    $('main').innerHTML = `<section class="band"><div><h1>Capstone</h1><p>This is the kind of problem ${/^[AEIOU]/.test(r.name) ? 'an' : 'a'} ${r.name} meets. There is no single right answer. You will be judged on whether your reasoning holds. Aim for 300 to 600 words.</p></div></section><section class="band lab"><div id="lab"></div><p class="say" id="labdone" role="status"></p></section><section class="band"><div class="row"><a class="btn" href="#path">Back to path</a><span id="nx"></span></div></section>`;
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
      <section class="band noprint"><div class="row"><a class="btn" href="#path">Back to path</a>${nextButton('Next', id, false)}</div></section>`;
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
  $('nav').innerHTML = live ? live.has.map(l => `<a href="#${page}-${live.id}-${l}" lang="${l}" ${l === live.lang ? 'aria-current="page"' : ''} aria-label="${WT[l].name}"><span class="full">${WT[l].name}</span><span class="abbr">${WT[l].short}</span></a>`).join('') : `<a href="#roles">Roles</a><a href="#skills">My skills</a>${S.role ? '<a href="#path">My path</a>' : ''}${window.claude ? '<a href="#guide-case">Workshop draft</a>' : ''}`; // the last link shows only in the private claude.ai copy
  (Object.hasOwn(PAGES, page) ? PAGES[page] : PAGES.home)(arg);
  $('report').href = 'https://github.com/schenkh/HT/issues/new?title=' + encodeURIComponent('Problem on: ' + h);
  if (h === 'roles') $('roles').scrollIntoView(); else scrollTo(0, 0);
}
addEventListener('hashchange', () => { render(); $('main').focus({ preventScroll: true }); });
addEventListener('pagehide', () => { if (cloud && dirty) push(); });
try { localStorage.setItem(KEY + '-t', '1'); localStorage.removeItem(KEY + '-t'); where('Progress is saved in this browser.'); } catch { where('This browser is not saving progress.'); }
render(); connect();
