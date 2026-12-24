// State, routing and pages.
const KEY = 'fieldwork-v1';
let S = { role: null, level: 1, placed: {}, lessons: {}, at: 0 };
try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
const wanted = location.hash.slice(1); // where the visitor asked to go, before any redirect
let cloud = null, cloudTimer, saving = false, dirty = false;

const caps = {};
const capability = n => caps[n] ||= (async () => { try { return await window.claude?.use?.(n) ?? null; } catch { return null; } })();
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
      S = { ...newer, lessons: L };
      if (S.role && /^(path|capstone)$/.test(wanted) && location.hash === '#home') go(wanted);
      else if (!location.hash.startsWith('#start')) { const f = document.activeElement, id = f?.id, at = f?.selectionStart, y = scrollY; render(); if (id && $(id)) { $(id).focus(); try { $(id).setSelectionRange(at, at); } catch {} } scrollTo(0, y); } }
    cloud = ref; if (S.role) save(); } catch {}
}

const roleOf = () => ROLES.find(r => r.id === S.role);
const rec = id => S.lessons[id] ||= {};
const isDone = id => id.startsWith('capstone-') ? !!S.lessons[id]?.lab : !!(S.lessons[id]?.lab && S.lessons[id]?.quiz);
function plan(role, level, placed) {
  return role.lessons.map(id => { const l = LESSONS[id], missed = placed[id] === false, core = !!role.focus[id];
    const need = missed || l.tier >= level || core;
    return { id, need, why: missed ? 'Added from your placement check' : role.focus[id] || '' }; });
}
const steps = () => { const r = roleOf(); return [...plan(r, S.level, S.placed), { id: 'capstone-' + r.id, need: true, why: '' }]; };
const nextUp = () => steps().find(x => x.need && !isDone(x.id));
const link = id => id.startsWith('capstone-') ? '#capstone' : '#lesson-' + id;

const PAGES = {
  home() {
    $('main').innerHTML = `<section class="band"><div class="two"><div id="hero"></div><div><h1>Learn AI by doing the job</h1>
      <p>Pick a role Anthropic is hiring for. Get a path of short, hands-on lessons that fits what you already know. Finish with a piece of work you could show someone.</p>
      <p>This simplified figure shows how a model works out what “it” means. Change one word:</p>
      <div class="row" role="group" aria-label="Sentence ending"><button id="hb">it was too big</button><button id="hs">it was too small</button></div>
      <a class="btn go" href="${S.role ? '#path' : '#roles'}">${S.role ? 'Continue your path' : 'Choose your role'}</a></div></div></section>
      <section class="band roles" id="roles"><h2>Four roles, four paths</h2><div class="list">${ROLES.map(r => `<a class="role" href="#start-${r.id}"><h3>${r.name}</h3><p>${r.does}</p><span class="n"><b>${r.open}</b>${r.open === 1 ? 'listing' : 'listings'}</span></a>`).join('')}</div><p style="margin-top:14px">Listings on Anthropic’s job board on 24 December 2026, including senior and regional versions.</p></section>
      <section class="band"><div class="two top"><div><h2>Every lesson has you do something</h2><p>You read for a few minutes, then work in a lab: steer an attention head, cut a bill by reordering a prompt, act as the code around an agent, catch a biased grader. Three questions check it stuck, and a short script takes it to your own machine.</p></div>
      <div><h2>The path changes with you</h2><p>Your level and a placement check decide which lessons are required. Skills central to your role always stay in. Everything else you already know becomes optional.</p></div></div></section>`;
    const show = b => { plate($('hero'), attend(b ? [3.2, .2, .4] : [.2, 3.2, .4]), b ? 'big' : 'small'); $('hb').classList.toggle('on', b); $('hs').classList.toggle('on', !b); $('hb').setAttribute('aria-pressed', b); $('hs').setAttribute('aria-pressed', !b); };
    $('hb').onclick = () => show(true); $('hs').onclick = () => show(false); show(true);
  },

  start(id) {
    const r = ROLES.find(x => x.id === id); if (!r) return go('home');
    const picks = {}; let level = S.role === id ? S.level : 1; const qs = PLACEMENT.filter(p => r.lessons.includes(p.lesson));
    const draw = () => { $('main').innerHTML = `<section class="band"><div><h1>${r.name}</h1><p>${r.does} <a href="${r.url}">Read a current listing</a></p></div></section><section class="band lab"><form id="f"><fieldset><legend><h2>Where are you starting from?</h2></legend>${LEVELS.map(l => `<label class="choice"><input type="radio" name="level" id="lv${l.id}" value="${l.id}" ${l.id === level ? 'checked' : ''}><span><b>${l.name}</b><small>${l.text}</small></span></label>`).join('')}</fieldset>
      <div id="pl"></div><button class="go">Build my path</button> <span id="err" role="alert"></span></form></section>`;
      const pl = () => { $('pl').innerHTML = level === 1 ? '' : `<h2>Placement check</h2><p>Answer without looking anything up. A miss adds that lesson to your path.</p>` + qs.map((p, i) => `<fieldset><legend>${p.q}</legend>${p.a.map((a, j) => `<label class="choice"><input type="radio" name="p${i}" id="p${i}-${j}" value="${j}" ${picks[i] === j ? 'checked' : ''}><span>${a}</span></label>`).join('')}</fieldset>`).join(''); };
      pl(); $('f').onchange = e => { if (e.target.name === 'level') { level = +e.target.value; pl(); } else picks[+e.target.name.slice(1)] = +e.target.value; };
      $('f').onsubmit = e => { e.preventDefault(); if (level > 1 && qs.some((_, i) => picks[i] == null)) { $('err').textContent = 'Answer every placement question first. A guess is fine.'; return; }
        S.role = id; S.level = level; S.placed = level > 1 ? Object.fromEntries(qs.map((p, i) => [p.lesson, picks[i] === p.ok])) : {}; save(); go('path'); }; };
    draw();
  },

  path() {
    const r = roleOf(); if (!r) return go('home'); const all = steps(), need = all.filter(x => x.need), n = need.filter(x => isDone(x.id)).length, nx = nextUp();
    $('main').innerHTML = `<section class="band"><div class="two top"><div><h1>Your path to ${r.name}</h1><p>${LEVELS[S.level - 1].name}. ${need.length - 1} required lessons and a capstone.</p></div><div><div class="meter"><i style="width:${100 * n / need.length}%"></i></div><p>${n} of ${need.length} finished</p>
      <div class="row">${nx ? `<a class="btn go" href="${link(nx.id)}">${n ? 'Continue' : 'Begin'}: ${nx.id.startsWith('cap') ? 'capstone' : LESSONS[nx.id].title}</a>` : '<button class="go" id="folio">Copy my portfolio</button>'}<a class="btn" href="#start-${r.id}">Change level</a></div></div></div></section>
      <section class="band" style="padding-top:0"><ol class="path">${all.map(x => { const cap = x.id.startsWith('cap'), l = cap ? { title: 'Capstone: ' + r.capstone.title, blurb: 'A realistic brief with no single right answer.' } : LESSONS[x.id], d = isDone(x.id);
        return `<li class="${d ? 'done' : x.id === nx?.id ? 'next' : ''} ${x.need ? '' : 'opt'}"><a href="${link(x.id)}"><span class="dot"></span><span><h3>${l.title}</h3><p>${l.blurb}</p>${x.why ? `<p class="why">${x.why}</p>` : ''}</span><span class="small">${d ? 'Finished' : x.id === nx?.id ? 'Up next' : x.need ? 'Required' : 'Optional'}</span></a></li>`; }).join('')}</ol></section>`;
    if ($('folio')) $('folio').onclick = async e => { const w = [...r.lessons.filter(i => LESSONS[i].lab.type === 'write').map(i => [LESSONS[i].lab, S.lessons[i]?.labState]), [r.capstone, S.lessons['capstone-' + r.id]?.labState]].filter(x => x[1]?.text);
      const md = `# ${r.name}: Fieldwork portfolio\n\n` + w.map(([l, s]) => `## ${l.title}\n\n**Situation.** ${l.brief.replace(/<[^>]+>/g, '"')}\n\n${s.text}\n\n_Reviewed by ${s.by === 'Claude' ? 'an AI grader' : 'the author'} against a five-point rubric._`).join('\n\n');
      try { await navigator.clipboard.writeText(md); e.target.textContent = 'Copied as Markdown'; } catch { e.target.textContent = 'Copying was blocked'; } };
  },

  lesson(id) {
    const l = LESSONS[id]; if (!l) return go('home'); const R = rec(id), st = R.labState ||= {}, r = roleOf();
    $('main').innerHTML = `<section class="band"><div class="two top"><div><h1>${l.title}</h1>${l.body}</div><aside>${r?.focus[id] ? `<h3>Why it is on your path</h3><p>${r.focus[id]}</p>` : ''}<h3>To finish</h3><p id="todo"></p><div id="tutor" hidden><h3><label for="ask-in">Stuck? Ask Claude about this lesson</label></h3><form id="tf"><input type="text" id="ask-in" maxlength="500" autocomplete="off"><div class="row" style="margin-top:8px"><button>Ask</button></div></form><p id="answer" role="status"></p></div></aside></div></section>
      <section class="band lab"><div id="lab"></div><p class="say" id="labdone" role="status"></p></section>
      <section class="band"><div><h2>Check it stuck</h2><form id="quiz">${l.quiz.map((q, i) => `<fieldset id="qf${i}"><legend>${q.q}</legend>${q.a.map((a, j) => `<label class="choice"><input type="radio" name="q${i}" id="q${i}-${j}" value="${j}"><span>${a}</span></label>`).join('')}<p class="say" id="qw${i}"></p></fieldset>`).join('')}<button class="go">Check answers</button> <span id="qerr" role="status"></span></form></div></section>
      <section class="band" style="padding-top:0"><div><h2>On your machine</h2><pre tabindex="0"><code>${esc(l.code)}</code></pre><div class="row"><button id="cp">Copy</button><a href="${DOCS + l.docs[1]}">Claude docs: ${l.docs[0]}</a></div><p class="small">${l.codeNote}</p></div></section>
      <section class="band" style="padding-top:0"><div class="row"><a class="btn" href="${r ? '#path' : '#home'}">${r ? 'Back to path' : 'Choose a role'}</a><span id="nx"></span></div></section>`;
    const status = () => { $('todo').textContent = isDone(id) ? 'You have finished this lesson. Redo anything you like.' : `${R.lab ? 'Lab done.' : 'Complete the lab.'} ${R.quiz ? 'Questions done.' : 'Answer all three questions correctly.'}`;
      const n = r && isDone(id) && nextUp(); $('nx').innerHTML = n ? `<a class="btn go" href="${link(n.id)}">Next: ${n.id.startsWith('cap') ? 'capstone' : LESSONS[n.id].title}</a>` : ''; };
    const done = m => { $('labdone').innerHTML = `<b>Lab complete.</b> ${esc(m)}`; if (!R.lab) { R.lab = 1; save(); } status(); };
    status(); LABS[l.lab.type]($('lab'), l.lab, st, done);
    $('quiz').onsubmit = e => { e.preventDefault(); const p = l.quiz.map((_, i) => $('quiz').elements['q' + i].value); if (p.includes('')) { $('qerr').textContent = 'Answer all three first.'; return; }
      let ok = 0; l.quiz.forEach((q, i) => { const right = +p[i] === q.ok; ok += right; $('qf' + i).querySelectorAll('.choice').forEach((c, j) => { c.classList.toggle('right', right && j === q.ok); c.classList.toggle('wrong', !right && j === +p[i]); }); $('qw' + i).className = 'say' + (right ? '' : ' bad'); $('qw' + i).textContent = right ? q.why : 'Not this one. Look back at the lesson and try again.'; });
      $('qerr').textContent = `${ok} of 3 right.`; if (ok === 3 && !R.quiz) { R.quiz = 1; save(); } status(); };
    $('cp').onclick = async e => { try { await navigator.clipboard.writeText(l.code); e.target.textContent = 'Copied'; } catch { e.target.textContent = 'Copying was blocked'; } };
    capability('sample').then(sample => { const form = $('tf'); if (!sample || !form || location.hash !== '#lesson-' + id) return; $('tutor').hidden = false;
      form.onsubmit = async e => { e.preventDefault(); const q = $('ask-in').value.trim(), out = $('answer'), b = form.querySelector('button'); if (!q) return; b.disabled = true; out.textContent = 'Thinking…';
        const lab = l.lab.type === 'write' ? l.lab.task : l.lab.title || l.title;
        try { const x = await sample(`You are a patient tutor in a course about building with AI. Answer the learner in under 120 words of plain text with no markdown. Use a concrete example. If they ask for the answer to the lab or a quiz question, give a hint instead. If you are unsure, say so.\n<lesson>${l.title}\n${l.body.replace(/<[^>]+>/g, '')}\nLab: ${lab}</lesson>\n<learner_level>${LEVELS[S.level - 1].name}</learner_level>\n<question>${q}</question>`, { onText: t => { out.textContent = t.text; } }); out.textContent = x.text; }
        catch (x) { out.textContent = x?.code === 'rate_limited' ? 'Claude is busy. Try again in a minute.' : 'No answer came through. Try again.'; if (x?.code === 'not_granted') $('tutor').hidden = true; } b.disabled = false; }; });
  },

  capstone() {
    const r = roleOf(); if (!r) return go('home'); const id = 'capstone-' + r.id, R = rec(id), st = R.labState ||= {};
    $('main').innerHTML = `<section class="band"><div><h1>Capstone</h1><p>This is the kind of problem a ${r.name} meets. There is no single right answer. You will be judged on whether your reasoning holds. Aim for 300 to 600 words.</p></div></section><section class="band lab"><div id="lab"></div><p class="say" id="labdone" role="status"></p></section><section class="band"><a class="btn" href="#path">Back to path</a></section>`;
    LABS.write($('lab'), r.capstone, st, m => { $('labdone').innerHTML = `<b>Capstone complete.</b> ${esc(m)}`; if (!R.lab) { R.lab = 1; save(); } });
  }
};

const go = h => { if (location.hash === '#' + h) render(); else location.hash = h; };
function render() {
  const h = location.hash.slice(1) || 'home', i = h.indexOf('-'), page = i < 0 ? h : h.slice(0, i), arg = i < 0 ? '' : h.slice(i + 1);
  $('nav').innerHTML = `<a href="#roles">Roles</a>${S.role ? '<a href="#path">My path</a>' : ''}`;
  (Object.hasOwn(PAGES, page) ? PAGES[page] : PAGES.home)(arg);
  if (h === 'roles') $('roles').scrollIntoView(); else scrollTo(0, 0);
}
addEventListener('hashchange', () => { render(); $('main').focus({ preventScroll: true }); });
addEventListener('pagehide', () => { if (cloud && dirty) push(); });
try { localStorage.setItem(KEY + '-t', '1'); localStorage.removeItem(KEY + '-t'); where('Progress is saved in this browser.'); } catch { where('This browser is not saving progress.'); }
render(); connect();
