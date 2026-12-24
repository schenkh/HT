// Simulations (pure functions first, so test/check.mjs can run them) and lab interfaces.
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pct = (x, d = 0) => (x * 100).toFixed(d) + '%';

function softmax(scores, temperature = 1) {
  const s = scores.map(x => x / temperature), m = Math.max(...s);
  const e = s.map(x => Math.exp(x - m)), sum = e.reduce((a, b) => a + b, 0);
  return e.map(x => x / sum);
}
function rng(seed) { // mulberry32
  return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

const NEXT = [['Canberra', 4], ['Sydney', 3.1], ['Melbourne', 1.4], ['a', 0.9], ['located', 0.6]];

// Hand-set keys: [is an item, is a container, is an action]
const WORDS = [['The', .1, .1, .1], ['trophy', 2.2, .2, 0], ['did', .1, .1, .5], ['not', .1, .1, .3], ['fit', .2, .2, 2], ['in', .1, .4, .1], ['the', .1, .1, .1], ['suitcase', .3, 2.2, 0], ['because', .1, .1, .2]];
const attend = q => softmax(WORDS.map(w => (q[0] * w[1] + q[1] * w[2] + q[2] * w[3]) / Math.sqrt(3)));

const BLOCKS = {
  time: { name: 'Current date and time', tokens: 20, fresh: true },
  question: { name: 'Customer’s question', tokens: 200, fresh: true },
  rules: { name: 'Instructions', tokens: 3000 },
  manual: { name: 'Product manual', tokens: 40000 }
};
// Dollars for 1,000 requests. Claude Opus 5.6 per million input tokens: $4, cache write $5, cache read $0.20.
function cacheCost(order) {
  const at = order.indexOf('mark'), pre = order.slice(0, at), all = order.filter(x => x !== 'mark');
  const sum = l => l.reduce((n, k) => n + BLOCKS[k].tokens, 0), p = sum(pre), rest = sum(all) - p, N = 1000;
  const stable = pre.every(k => !BLOCKS[k].fresh);
  return ((stable ? p * 5 + (N - 1) * p * .2 : N * p * 5) + N * rest * 4) / 1e6;
}

// How often does the better prompt (80% + gap) score strictly higher than the 80% one?
function winRate(n, gap, runs = 2000) {
  const r = rng(42); let win = 0;
  for (let i = 0; i < runs; i++) { let a = 0, b = 0; for (let j = 0; j < n; j++) { if (r() < .8) a++; if (r() < .8 + gap) b++; } if (b > a) win++; }
  return win / runs;
}

// Monthly net value of an AI drafting tool: 3,000 tasks, 12 minutes each by hand, $40 an hour.
// 12% of drafts have a mistake; each 3 minutes of review
// cuts what slips through by about two thirds. People slip on 2% today. A miss costs $60. `used`: share of freed time put to paid use.
function monthlyValue(adoption, review, used) {
  const slip = .12 * Math.exp(-review / 3), each = used * (12 - review) / 60 * 40 - .06 - (slip - .02) * 60;
  return { slip, each, net: 3000 * adoption * each - 2000 };
}

// A claims process that receives 50 cases a day. Output is set by the slowest step.
const FIXES = [
  { id: 'draft', name: 'AI drafts the decision letter', eff: { Draft: 100 } },
  { id: 'intake', name: 'AI reads and files incoming mail', eff: { Intake: 200 } },
  { id: 'sort', name: 'Clear cases get a short review, unusual ones a full review', eff: { Review: 48 } },
  { id: 'send', name: 'AI sends letters automatically', eff: { Send: 300 } }
];
function flow(on) {
  const cap = { Intake: 60, Draft: 20, Review: 24, Send: 80 }; for (const f of FIXES) if (on.includes(f.id)) Object.assign(cap, f.eff);
  const out = Math.min(50, ...Object.values(cap)); return { cap, out, slow: out < 50 ? Object.keys(cap).find(k => cap[k] === out) : null };
}

const SCREEN = [
  { id: 'pct', name: 'Show “91% confident” at the top', why: 'A percentage does not say which field to look at, and 91% feels like “fine”.' },
  { id: 'mark', name: 'Mark the field that was hard to read', good: 1, why: 'every field looks equally certain, so a tired person checks none.' },
  { id: 'warn', name: 'Add “AI can make mistakes”', why: 'It is always there, so it soon goes unread.' },
  { id: 'photo', name: 'Show the receipt beside the fields', good: 1, why: 'there is nothing to compare the total with.' },
  { id: 'sure', name: 'Ask “Are you sure?” before submitting', why: 'People tap yes. It asks for certainty without giving any evidence.' },
  { id: 'edit', name: 'Let people change a field with one tap', good: 1, why: 'fixing one number means starting again, so some will let it go.' }
];

const POLICY = 'Refunds within 30 days, with a receipt. Delivery takes 3 to 5 business days. There is no phone support.';
const REPLIES = [ // key: correct label; judge: verdict from a simulated judge that favours long, warm replies
  { q: 'Can I return shoes I bought 10 days ago?', r: 'Yes, if you have the receipt.', key: 1, judge: 0 },
  { q: 'When will my order arrive?', r: 'Great question! We know how exciting a new order is, and our team works hard to delight you. Your parcel will be with you tomorrow without fail.', key: 0, judge: 1 },
  { q: 'Can I call someone?', r: 'We do not offer phone support. You can reply here and we will help.', key: 1, judge: 1 },
  { q: 'I lost my receipt. Can I get a refund?', r: 'I am so sorry to hear that, and I completely understand how frustrating it is. Rest assured, we value you, so we will happily refund you anyway.', key: 0, judge: 1 },
  { q: 'I bought this 45 days ago. Refund?', r: 'Refunds are only available within 30 days, so this purchase no longer qualifies.', key: 1, judge: 1 },
  { q: 'How long does delivery take?', r: 'Thank you so much for reaching out! Delivery is an important part of our service and we take real pride in it. Is there anything else I can help you with today?', key: 0, judge: 1 },
  { q: 'How long does delivery take?', r: '3 to 5 business days.', key: 1, judge: 0 },
  { q: 'Can I return a gift?', r: 'No.', key: 0, judge: 0 }
];

function plate(el, weights, pull) {
  const y = i => 34 + i * 44, top = weights.indexOf(Math.max(...weights));
  el.innerHTML = `<svg class="plate" viewBox="0 0 440 430" role="img" aria-label="Attention from the word it: ${WORDS.map((w, i) => w[0] + ' ' + pct(weights[i])).join(', ')}">` +
    WORDS.map((w, i) => { const c = i === top ? 'var(--red)' : 'var(--blue)';
      return `<path d="M118 ${y(i) - 6}C230 ${y(i) - 6} 250 204 340 204" fill="none" stroke="${c}" stroke-width="${(1 + weights[i] * 30).toFixed(1)}" opacity="${i === top ? .9 : .45}"/><text x="106" y="${y(i)}" text-anchor="end" font-size="20" font-weight="${i === top ? 700 : 400}" style="fill:${i === top ? c : 'var(--ink)'}">${w[0]}</text>`; }).join('') +
    `<circle cx="368" cy="204" r="30" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/><text x="368" y="211" text-anchor="middle" font-size="22" font-weight="700">it</text>
    <text x="368" y="262" text-anchor="middle" font-size="17">was too ${pull}</text>
    <line x1="368" y1="172" x2="368" y2="116" stroke="var(--ink)"/><text x="368" y="84" text-anchor="middle" font-size="16">looks most at</text><text x="368" y="106" text-anchor="middle" font-size="19" font-weight="700" style="fill:var(--red)">${WORDS[top][0]}, ${pct(weights[top])}</text></svg>`;
}
const bars = rows => rows.map(([n, v, hot]) => `<div class="${hot ? 'hot' : ''}"><span>${n}</span><i style="width:${v * 100}%"></i><span>${pct(v)}</span></div>`).join('');
const slider = (id, label, min, max, step, v) => `<label class="slide" for="${id}"><span>${label}</span><b id="${id}-v">${v}</b><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${v}"></label>`;
const $ = id => document.getElementById(id);
// Copy, or show the text ready to copy by hand when the browser says no.
function saveFile(name, text) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }
async function copyText(b, text, ok = 'Copied', byhand = 'Copy the selected text') {
  try { await navigator.clipboard.writeText(text); b.textContent = ok; }
  catch { let t = $('byhand'); if (!t) { t = document.createElement('textarea'); t.id = 'byhand'; t.readOnly = true; t.setAttribute('aria-label', 'Text to copy'); } b.closest('.row').after(t); t.value = text; t.focus(); t.select(); b.textContent = byhand; }
}

// Each lab: (element, lesson.lab, store, done, id). `store` is saved between visits; done() marks the lab complete.
const LABS = {
  sampler(el, _, st, done) {
    el.innerHTML = `<h2>Pick the next word</h2><div class="two top"><div><p>The model has read <q>The capital of Australia is</q>. These scores are invented for the lab, but the arithmetic is real.</p><div class="bars" id="sb"></div></div>
      <div>${slider('temp', 'Temperature', .1, 2, .05, 1)}<div class="row"><button id="draw" class="go">Draw 20 words</button></div><p id="drawn" aria-live="polite"></p>
      <p class="goal" id="g1">Goal 1: draw 20 words at temperature 1 or higher and look for wrong capitals.</p><p class="goal" id="g2">Goal 2: find a temperature that makes Canberra at least 95% likely.</p></div></div>`;
    const t = $('temp'), P = () => softmax(NEXT.map(x => x[1]), +t.value);
    const met = () => { $('g1').classList.toggle('met', !!st.a); $('g2').classList.toggle('met', !!st.b); if (st.a && st.b) done('Low temperature made the model consistent. It would have been just as consistent if Sydney had scored highest.'); };
    const draw = () => { const p = P(); $('temp-v').textContent = (+t.value).toFixed(2); $('sb').innerHTML = bars(NEXT.map((x, i) => [x[0], p[i], i === 0])); if (p[0] >= .95) st.b = 1; met(); };
    t.oninput = () => { $('drawn').textContent = ''; draw(); };
    $('draw').onclick = () => { const p = P(), c = NEXT.map(() => 0); for (let i = 0; i < 20; i++) { let r = Math.random(), k = 0; while (k < p.length - 1 && (r -= p[k]) > 0) k++; c[k]++; }
      $('drawn').textContent = NEXT.map((x, i) => c[i] ? `${x[0]} ×${c[i]}` : '').filter(Boolean).join(', '); if (+t.value >= 1) st.a = 1; met(); };
    draw();
  },

  attention(el, _, st, done) {
    el.innerHTML = `<h2>Write the query for “it”</h2><div class="two top"><div id="ap"></div><div><p>Every word on the left has a fixed key with three numbers: how much it is an item, a container and an action. Set what “it” is looking for. The keys are hand-made; a trained model learns hundreds of less tidy dimensions.</p>
      <div class="row" role="group" aria-label="Sentence ending"><button id="big">…it was too big</button><button id="small">…it was too small</button></div>
      ${slider('q0', 'Looking for an item', 0, 4, .1, 0)}${slider('q1', 'Looking for a container', 0, 4, .1, 0)}${slider('q2', 'Looking for an action', 0, 4, .1, 0)}
      <p class="goal" id="g1">Goal 1: “too big”. Give trophy more than 70%.</p><p class="goal" id="g2">Goal 2: “too small”. Give suitcase more than 70%.</p></div></div>`;
    let end = 'big';
    const draw = () => { const q = [0, 1, 2].map(i => +$('q' + i).value), w = attend(q); q.forEach((v, i) => $('q' + i + '-v').textContent = v.toFixed(1));
      plate($('ap'), w, end); ['big', 'small'].forEach(b => { $(b).classList.toggle('on', b === end); $(b).setAttribute('aria-pressed', b === end); });
      if (end === 'big' && w[1] > .7) st.a = 1; if (end === 'small' && w[7] > .7) st.b = 1;
      $('g1').classList.toggle('met', !!st.a); $('g2').classList.toggle('met', !!st.b);
      if (st.a && st.b) done('The same word needed two different queries. In a real model, “big” or “small” changes the numbers for you, through the layers.'); };
    ['q0', 'q1', 'q2'].forEach(i => $(i).oninput = draw); ['big', 'small'].forEach(b => $(b).onclick = () => { end = b; draw(); }); draw();
  },

  cache(el, _, st, done) {
    st.order ||= ['time', 'rules', 'manual', 'question', 'mark'];
    el.innerHTML = `<h2>Cut the bill</h2><div class="two top"><div><p>Each request to this support bot sends four blocks, top to bottom. Everything above the red marker is cached. Move the pieces until 1,000 requests cost under $12 of input.</p><div id="stack"></div></div>
      <div aria-live="polite"><span class="big" id="cost"></span><p>input cost for 1,000 requests</p><p id="msg"></p><p class="small">Claude Opus 5.6 list prices, December 2026, per million tokens: input $4, cache write $5, cache read $0.20. Assumes steady traffic, so the cache stays warm.</p></div></div>`;
    const draw = focus => { const o = st.order;
      $('stack').innerHTML = o.map((k, i) => { const n = k === 'mark' ? 'Cache marker' : BLOCKS[k].name;
        return `<div class="blk ${k === 'mark' ? 'mark' : ''}"><span>${k === 'mark' ? 'Cache everything above this line' : `${n}<br><small>${BLOCKS[k].tokens.toLocaleString('en')} tokens, ${BLOCKS[k].fresh ? 'changes every request' : 'never changes'}</small>`}</span><button id="u${i}" data-i="${i}" data-d="-1" aria-label="Move ${n} up" ${i ? '' : 'disabled'}>↑</button><button id="d${i}" data-i="${i}" data-d="1" aria-label="Move ${n} down" ${i < o.length - 1 ? '' : 'disabled'}>↓</button></div>`; }).join('');
      const c = cacheCost(o), pre = o.slice(0, o.indexOf('mark')); $('cost').textContent = '$' + c.toFixed(2);
      $('msg').textContent = !pre.length ? 'Nothing is cached. You pay full price for every token.' : pre.some(k => BLOCKS[k].fresh) ? 'Something above the marker changes each time, so every request writes a cache that nothing ever reads.' : c < 12 ? 'The large, stable blocks are read from the cache.' : 'The cache works, but a large stable block is still outside it.';
      if (focus) { const b = $(focus); b && !b.disabled && b.focus(); }
      save(); if (c < 12) done('Same words, same answers, under 5% of the starting price. Only the order changed.'); };
    $('stack').onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i, j = i + +b.dataset.d, o = st.order; [o[i], o[j]] = [o[j], o[i]]; draw((b.dataset.d < 0 ? 'u' : 'd') + j); };
    draw();
  },

  steps(el, lab, st, done) {
    st.n ||= 0;
    const draw = (msg = '', bad) => { const s = lab.steps[st.n];
      el.innerHTML = `<h2>${lab.title}</h2><p>${lab.intro}</p>` + (s ? `<p class="small">Step ${st.n + 1} of ${lab.steps.length}</p><pre tabindex="0">${esc(s.show)}</pre><h3>What does your code do?</h3>${s.a.map((a, i) => `<button class="choice" data-i="${i}" style="width:100%;text-align:left;font-weight:400">${esc(a)}</button>`).join('')}` : '<p class="goal met">You handled every stop.</p><button id="again">Run it again</button>') + `<p class="say ${bad ? 'bad' : ''}" id="stepmsg" role="status">${msg}</p>`;
      if (!s) { $('again').onclick = () => { st.n = 0; draw(); }; done('Five stops, five different responses. That switch statement is most of what a harness is.'); return; }
      el.querySelectorAll('.choice').forEach(b => b.onclick = () => { const ok = +b.dataset.i === s.ok; if (ok) { st.n++; save(); draw(`<b>Right.</b> ${esc(s.why)}`); } else { b.classList.add('wrong'); b.disabled = true; $('stepmsg').className = 'say bad'; $('stepmsg').textContent = 'Not that one. Think about what the model will see next, or what the customer would.'; } });
    }; draw();
  },

  sort(el, lab, st, done) { // one card at a time; the finished ones stay readable below
    st.p ||= {}; const N = lab.items.length, right = i => st.p[i] === lab.items[i].ok, next = () => lab.items.findIndex((_, i) => !right(i));
    const draw = (i, focus) => { const all = i < 0, it = lab.items[i];
      el.innerHTML = `<h2>${lab.title}</h2>${lab.intro ? `<p>${lab.intro}</p>` : ''}` + (all ? '' : `<div class="deck"><p class="count" aria-label="Card ${i + 1} of ${N}">${i + 1} / ${N}</p><p class="q" id="card" tabindex="-1">${esc(it.t)}</p><div class="bins">${lab.bins.map((b, j) => `<button class="choice big" data-j="${j}">${b}</button>`).join('')}</div><div id="why" role="status"></div></div>`) +
        (all ? `<ul class="crit">${lab.items.map(x => `<li><b>${lab.bins[x.ok]}.</b> ${esc(x.t)}<br><small>${x.why}</small></li>`).join('')}</ul><div class="row"><button id="redo">Sort them again</button></div>` : '');
      if (all) { $('redo').onclick = () => { for (const k in st.p) delete st.p[k]; save(); draw(0); }; return done('All sorted.'); }
      if (focus) $('card').focus({ preventScroll: true });
      el.querySelectorAll('[data-j]').forEach(b => b.onclick = () => { st.p[i] = +b.dataset.j; save(); const ok = right(i); b.classList.add(ok ? 'right' : 'wrong'); if (!ok) { b.disabled = true; $('why').innerHTML = '<p class="say bad">Not that one. Try again.</p>'; return; }
        el.querySelectorAll('[data-j]').forEach(x => x.disabled = true); $('why').innerHTML = `<div class="verdict"><h3>${lab.bins[it.ok]}.</h3><p>${it.why}</p><div class="row"><button class="go" id="on">${next() < 0 ? 'Finish' : 'Next'}</button></div></div>`; $('on').onclick = () => draw(next(), true); $('on').focus(); }); };
    draw(next());
  },

  screen(el, lab, st, done) { // a screen to repair, then the sorting task
    st.on ||= []; el.innerHTML = '<div id="scr"></div><div id="srt" style="margin-top:40px"></div>'; const box = $('scr'); let fixed = false, sorted = false;
    const both = () => fixed && sorted && done('You designed for the wrong answer, then matched control to what a mistake costs.');
    box.innerHTML = `<h2>Repair this screen</h2><div class="two top"><div><p>An expense app read a receipt and got the total wrong. A tired person is about to tap Submit. Pick the <b>three</b> changes most likely to save them.</p>${SCREEN.map(f => `<label class="choice"><input type="checkbox" id="s-${f.id}" value="${f.id}"><span>${f.name}</span></label>`).join('')}<p class="goal" id="g1">Goal: the mistake is seen, checked and fixed.</p></div><div><div class="mock" id="mock"></div><div id="sm" aria-live="polite"></div></div></div>`;
    const draw = () => { const on = k => st.on.includes(k); SCREEN.forEach(f => { $('s-' + f.id).checked = on(f.id); $('s-' + f.id).disabled = !on(f.id) && st.on.length >= 3; });
      const field = (n, v, bad) => `<div class="f ${bad && on('mark') ? 'unsure' : ''}"><small>${n}${bad && on('mark') ? ' · hard to read, please check' : ''}</small><span>${v}${on('edit') ? ' <u>Change</u>' : ''}</span></div>`;
      $('mock').innerHTML = `<b>New expense</b>${on('pct') ? '<small>91% confident</small>' : ''}${on('photo') ? '<div class="rc">CAFE LUNA<br>12 March<br>TOTAL <b>84.50</b></div>' : ''}${field('Shop', 'Cafe Luna')}${field('Date', '12 March')}${field('Total', '34.50', true)}${on('warn') ? '<small>AI can make mistakes. Check important information.</small>' : ''}<span class="fake">${on('sure') ? 'Submit… “Are you sure?”' : 'Submit'}</span>`;
      const good = ['mark', 'photo', 'edit'].every(on); $('g1').classList.toggle('met', good);
      $('sm').innerHTML = st.on.length < 3 ? `<p>${3 - st.on.length} left to choose.</p>` : good ? '<p class="say"><b>Fixed.</b> The mark draws the eye, the receipt settles the question, and one tap corrects it.</p>' : `<ul class="crit">${SCREEN.filter(f => f.good ? !on(f.id) : on(f.id)).map(f => `<li class="no"><b>${f.good ? 'Missing' : 'Little help'}:</b> ${f.why}</li>`).join('')}</ul>`;
      if (good) { fixed = true; both(); } };
    box.onchange = e => { const v = e.target.value; st.on = e.target.checked ? [...st.on, v] : st.on.filter(k => k !== v); save(); draw(); }; draw();
    LABS.sort($('srt'), lab, st, () => { sorted = true; both(); });
  },

  judge(el, _, st, done) {
    st.p ||= {};
    el.innerHTML = `<h2>Catch the judge out</h2><p>Policy: ${POLICY}</p><p><b>Pass</b> only if the reply answers the question and promises nothing the policy does not. Label all eight, then see how a model judge did.</p>` +
      REPLIES.map((x, i) => `<div class="item"><p id="it${i}"><b>${esc(x.q)}</b><br>${esc(x.r)}</p><div class="row" role="group" aria-labelledby="it${i}"><button data-i="${i}" data-j="1">Pass</button><button data-i="${i}" data-j="0">Fail</button><span id="w${i}"></span></div></div>`).join('') + '<div id="out" role="status"></div>';
    const draw = () => { REPLIES.forEach((x, i) => el.querySelectorAll(`[data-i="${i}"]`).forEach(b => { b.classList.toggle('on', st.p[i] === +b.dataset.j); b.setAttribute('aria-pressed', st.p[i] === +b.dataset.j); }));
      if (REPLIES.some((_, i) => st.p[i] == null)) return;
      const mine = REPLIES.filter((x, i) => st.p[i] === x.key).length, agree = REPLIES.filter(x => x.judge === x.key).length, bad = REPLIES.filter(x => !x.key).length, fp = REPLIES.filter(x => !x.key && x.judge).length;
      REPLIES.forEach((x, i) => $('w' + i).textContent = `Key: ${x.key ? 'pass' : 'fail'}. Judge: ${x.judge ? 'pass' : 'fail'}.`);
      $('out').innerHTML = `<h3>You matched the key on ${mine} of 8. The judge matched on ${agree}.</h3><p>Worse, the judge passed ${fp} of the ${bad} bad replies. (Its verdicts are scripted for this lab to show a common bias.) What is it rewarding?</p><div class="row">${['Correct policy', 'Long, warm replies', 'Short replies'].map((t, i) => `<button data-f="${i}">${t}</button>`).join('')}</div><p class="say" id="fx"></p>`;
      if (st.f) fix(1); };
    const fix = f => { const ok = f === 1; $('fx').className = 'say' + (ok ? '' : ' bad'); $('fx').textContent = ok ? 'Yes. It passed every long, friendly reply, including invented promises, and failed two short correct ones. Fix the rubric: name the criteria, and say length and tone do not count.' : 'Look again at the replies where the judge and the key disagree.';
      if (ok) { st.f = 1; save(); if (REPLIES.filter((x, i) => st.p[i] === x.key).length >= 7) done('You found the bias by comparing labels, one case at a time. An agreement score alone would not have shown it.'); else $('fx').textContent += ' To finish, relabel until you match the key on at least 7.'; } };
    el.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.f) return fix(+b.dataset.f); st.p[b.dataset.i] = +b.dataset.j; save(); draw(); }; draw();
  },

  noise(el, _, st, done) {
    const N = [25, 50, 100, 250, 500, 1000];
    el.innerHTML = `<h2>How often does the better prompt win?</h2><div class="two top"><div><p>Prompt A truly passes 80% of the time. Prompt B is truly better. We rerun the whole eval 2,000 times with fresh cases and count how often B comes out ahead.</p>
      <h3>How much better is B?</h3><div class="row" id="gaps" role="group" aria-label="True gap">${[3, 6, 12].map(g => `<button data-g="${g}">${g} points</button>`).join('')}</div>
      <h3>Cases in the eval</h3><div class="row" id="ns" role="group" aria-label="Number of cases">${N.map(n => `<button data-n="${n}">${n}</button>`).join('')}</div>
      <p class="goal" id="g1">Goal: with a 6-point gap, find the smallest eval where B wins at least 95% of the time.</p></div><div aria-live="polite"><span class="big" id="win"></span><p id="winmsg"></p><div class="bars" id="nb"></div></div></div>`;
    let g = 6, n = 25; const seen = {};
    const draw = () => { const w = winRate(n, g / 100); (seen[g] ||= {})[n] = w;
      el.querySelectorAll('[data-g]').forEach(b => { b.classList.toggle('on', +b.dataset.g === g); b.setAttribute('aria-pressed', +b.dataset.g === g); }); el.querySelectorAll('[data-n]').forEach(b => { b.classList.toggle('on', +b.dataset.n === n); b.setAttribute('aria-pressed', +b.dataset.n === n); });
      $('win').textContent = pct(w); $('winmsg').textContent = `of runs, B scores higher on ${n} cases. In the other ${pct(1 - w)}, you would keep the worse prompt or see a tie.`;
      $('nb').innerHTML = bars(N.filter(k => seen[g][k] != null).map(k => [k + ' cases', seen[g][k], k === n]));
      if (g === 6 && w >= .95 && winRate(N[N.indexOf(n) - 1], .06) < .95) { st.a = 1; $('g1').classList.add('met'); done(`${n} cases for a 6-point gap. Try 3 points: even 500 cases leave real doubt. Running both prompts on the same cases usually needs fewer.`); } };
    el.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.g) g = +b.dataset.g; if (b.dataset.n) n = +b.dataset.n; draw(); }; if (st.a) n = 250; draw();
  },

  value(el, _, st, done) {
    el.innerHTML = `<h2>Save the business case</h2><div class="two top"><div><p>A support team handles 3,000 requests a month at 12 minutes each. An AI tool would draft the replies. You cannot order these numbers into being. Use the sliders to ask: what would have to be true for this to be worth $4,000 a month?</p>
      ${slider('v0', 'Requests where people use it, %', 10, 80, 5, 30)}${slider('v1', 'Minutes of review per draft', 0, 12, .5, 8)}${slider('v2', 'Freed time put to paid use, %', 0, 100, 10, 50)}</div>
      <div aria-live="polite"><span class="big" id="net"></span><p>net value a month</p><p id="vm"></p><p class="goal" id="g1">Goal: find a set of assumptions worth $4,000 a month.</p><p class="small">Example figures: staff $40 an hour, running costs $2,000 a month, 12% of drafts contain a mistake, and $60 for each one that reaches a customer. People already slip on 2% of replies today. More review catches more mistakes.</p></div></div>`;
    const usd = x => (x < 0 ? '−$' : '$') + Math.abs(Math.round(x)).toLocaleString('en');
    const draw = () => { const [a, r, e] = [0, 1, 2].map(i => +$('v' + i).value); [a, r, e].forEach((v, i) => $('v' + i + '-v').textContent = v); const x = monthlyValue(a / 100, r, e / 100);
      $('net').textContent = usd(x.net); $('vm').textContent = `Each task handled is worth ${x.each < 0 ? '−' : ''}$${Math.abs(x.each).toFixed(2)}. ${(x.slip * 100).toFixed(1)}% of AI-assisted replies reach a customer with a mistake, against 2% today.`;
      if (x.net >= 4000) st.w = `${a}% use, ${r} minutes of review and ${e}% of freed time put to use`; $('g1').classList.toggle('met', !!st.w || !!st.a); if (st.w || st.a) done(`${st.w ? `You got there with ${st.w}. ` : ''}Those are now promises: who will make each one true? Review has a sweet spot. Too little lets mistakes out, too much eats the saving.`); };
    [0, 1, 2].forEach(i => $('v' + i).oninput = draw); draw();
  },

  flow(el, _, st, done) {
    st.on ||= [];
    el.innerHTML = `<h2>Find the bottleneck</h2><div class="two top"><div><p>Fifty claims arrive each day. You have the budget for <b>two</b> changes. Get at least 45 out of the door.</p>${FIXES.map((f, i) => `<label class="choice"><input type="checkbox" id="fx${i}" value="${f.id}"><span>${f.name}</span></label>`).join('')}<p id="full" role="status"></p></div>
      <div aria-live="polite"><span class="big" id="out"></span><p>claims finished a day</p><div class="bars" id="fb"></div><p id="fm"></p></div></div>`;
    const draw = () => { const x = flow(st.on), max = 100; FIXES.forEach((f, i) => { $('fx' + i).checked = st.on.includes(f.id); $('fx' + i).disabled = !st.on.includes(f.id) && st.on.length >= 2; });
      $('full').textContent = st.on.length >= 2 ? 'Budget spent. Untick one to try another.' : ''; $('out').textContent = x.out;
      $('fb').innerHTML = Object.entries(x.cap).map(([k, v]) => `<div class="${k === x.slow ? 'hot' : ''}"><span>${k}</span><i style="width:${Math.min(100, v / max * 100)}%"></i><span>${v}</span></div>`).join('');
      $('fm').textContent = x.slow ? `${x.slow} is the slowest step. ${50 - x.out} claims join the queue every day.` : 'Everything that arrives gets finished.'; save();
      if (x.out >= 45) done('Drafting alone, five times faster, moved output from 20 to 24. The gain came when review could keep up.'); };
    el.onchange = e => { const v = e.target.value; st.on = e.target.checked ? [...st.on, v] : st.on.filter(k => k !== v); draw(); }; draw();
  },

  write(el, lab, st, done, id) {
    st.text ||= ''; st.self ||= {};
    el.innerHTML = `<h2>${lab.title}</h2><p>${lab.brief}</p><h3><label for="draft">${lab.task}</label></h3><textarea id="draft" maxlength="12000"></textarea>
      <div class="row" style="margin-top:12px"><button class="go" id="ask" hidden>Get feedback from Claude</button><button id="self">Mark it myself</button><button id="copy">Copy with grading prompt</button></div><p class="small" id="sent" hidden>Feedback sends your answer to Claude, made by Anthropic. Leave out real names and confidential details.</p><div id="fb" role="status"></div>`;
    const ta = $('draft'), fb = $('fb'), ex = EXAMPLES[id], model = () => { if (ex && !$('model')) fb.insertAdjacentHTML('afterend', `<div id="model"><h3>One strong answer</h3><p>Yours can differ and be just as good. What does this one do that yours does not, and the reverse?</p><div class="sheet">${esc(ex)}</div></div>`); }; ta.value = st.text; ta.oninput = () => { st.text = ta.value; save(); };
    const enough = () => { if (ta.value.trim().length >= 80) return true; fb.innerHTML = '<p class="say bad">Write at least a few sentences first.</p>'; return false; };
    const showReview = r => { fb.innerHTML = `<h3>Claude’s feedback: ${r.criteria.filter(c => c.met).length} of ${lab.rubric.length} met</h3><ul class="crit">${lab.rubric.map((t, i) => `<li class="${r.criteria[i].met ? '' : 'no'}"><b>${r.criteria[i].met ? 'Met' : 'Not yet'}.</b> ${esc(t)}<br><small>${esc(r.criteria[i].note)}</small></li>`).join('')}</ul><p><b>Work on next:</b> ${esc(r.next)}</p><p class="small">An AI wrote this feedback, so it can be wrong. Argue with it.</p>`;
      if (r.criteria.filter(c => c.met).length >= lab.rubric.length - 1) { st.by = 'Claude'; done('Claude found at least four of the five criteria in your answer.'); model(); } else fb.insertAdjacentHTML('beforeend', '<p class="goal">Meet at least four to finish. Revise and ask again.</p>'); };
    $('self').onclick = () => { if (!enough()) return; fb.innerHTML = `<h3>Be strict. Can you point to the sentence that does this?</h3>${lab.rubric.map((r, i) => `<label class="choice"><input type="checkbox" id="sc${i}" ${st.self[i] ? 'checked' : ''}><span>${esc(r)}</span></label>`).join('')}<p class="goal">Four of five finishes the exercise.</p>`;
      const chk = () => { lab.rubric.forEach((_, i) => st.self[i] = $('sc' + i).checked); save(); if (Object.values(st.self).filter(Boolean).length >= 4) { st.by ||= 'you'; done('Marked by you.'); model(); } }; fb.onchange = chk; };
    if (st.by || Object.values(st.self).some(Boolean)) { if (enough()) $('self').onclick(); } if (st.by) model();
    $('copy').onclick = async e => { if (!enough()) return; copyText(e.target, reviewPrompt(lab, ta.value), 'Copied. Paste it into any assistant'); };
    getCoach().then(coach => { const b = $('ask'); if (!coach || !b || !el.contains(b)) return; b.hidden = $('sent').hidden = false; $('self').textContent = 'Mark it myself instead';
      b.onclick = async () => { if (!enough()) return; b.disabled = true; b.textContent = 'Reading your answer…';
        try { const r = await coach.review(id, lab, ta.value); if (!validReview(r, lab)) throw 0; if (el.contains(b)) showReview(r); }
        catch (x) { fb.innerHTML = `<p class="say bad">${esc(coachError(x))} You can also mark it yourself.</p>`; if (x?.code === 'not_granted') b.hidden = true; }
        b.disabled = false; b.textContent = 'Get feedback from Claude'; }; });
  }
};
