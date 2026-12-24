// Renders any topic in workshops/ as a free taster, a sales page, a participant workbook or a host guide, in the languages it has.
const WT = {
  en: { name: 'English', short: 'EN', book: 'Book a place', soon: 'Booking opens soon', date: 'Date to be set', yours: 'Your time', size: (h, n) => `${h} hours, live and online. Up to ${n} people. No code.`, free: 'Try the free lessons first', get: 'What you leave with', change: 'What one evening changes', before: 'What many applications say', after: 'What yours could say', evening: 'The evening', min: 'min', know: 'Good to know', fit: 'It fits you if', notfit: 'It does not fit if', promise: 'What I cannot promise', host: 'Who runs it', hostGap: 'Your name and two honest sentences: what you have done, and why you built this.', price: 'What the price covers', priceText: n => `Live time in a group of no more than ${n}, a page you finish on the night, and a workbook you keep.`, first: 'This is the first session, so it costs less. In return, I ask for blunt feedback at the end.', refund: 'If it was not worth it, tell me the same evening and I will refund you.',
    share: 'Copy the link', taster: 'Free taster', sales: 'Sales page', room: 'Workbook', saved: 'What you write stays in this browser. Do not enter confidential details.', pass: 'Pass', fail: 'Fail', reveal: 'Show what the AI did', first8: 'Mark every reply first.', match: (a, n) => `You matched the answer key on ${a} of ${n}.`, key: 'Key', ai: 'AI', situation: 'The situation', partner: 'Your partner ticks what they can point to', sample: 'Open a strong sample answer', page: 'My page', empty: 'Your page appears here as you write.', print: 'Print or save as PDF', download: 'Download as text', copy: 'Copy', copied: 'Copied', byhand: 'Copy the selected text', practice: 'A practice case about a fictional company.', guide: 'Host guide', say: 'Say', watch: 'Watch for', ask: 'Questions you may get', prep: 'Before you start', prepList: ['Do every exercise yourself once.', 'Send the workbook link an hour before.', 'Plan the pairs. With an odd number, make one group of three.', 'Keep a clock in view. If you run late, shorten the first step, not the writing.'], foot: 'Fieldwork is an independent project. It is not affiliated with or endorsed by Anthropic.' },
  ru: { name: 'Русский', short: 'RU', book: 'Забронировать место', soon: 'Запись скоро откроется', date: 'Дата уточняется', yours: 'По вашему времени', size: (h, n) => `${h} часа, вживую и онлайн. До ${n} человек. Без программирования.`, free: 'Сначала посмотреть бесплатные уроки (на английском)', get: 'С чем вы уйдёте', change: 'Что меняет один вечер', before: 'Что пишут во многих откликах', after: 'Что сможете написать вы', evening: 'Как пройдёт вечер', min: 'мин', know: 'Важно знать', fit: 'Вам подойдёт, если', notfit: 'Не подойдёт, если', promise: 'Чего я не могу обещать', host: 'Кто проводит', hostGap: 'Ваше имя и два честных предложения: что вы делали и почему создали этот воркшоп.', price: 'За что вы платите', priceText: n => `Живая работа в группе не больше ${n} человек, страница, законченная в тот же вечер, и рабочая тетрадь, которая останется у вас.`, first: 'Это первая встреча, поэтому цена ниже. Взамен я прошу в конце честный отзыв, без вежливости.', refund: 'Если оно того не стоило, скажите в тот же вечер, и я верну деньги.',
    share: 'Скопировать ссылку', taster: 'Бесплатная проба', sales: 'Страница продаж', room: 'Рабочая тетрадь', saved: 'Записи хранятся в этом браузере. Не вводите конфиденциальные данные.', pass: 'Зачёт', fail: 'Незачёт', reveal: 'Показать оценки ИИ', first8: 'Сначала оцените все ответы.', match: (a, n) => `Совпадений с ключом: ${a} из ${n}.`, key: 'Ключ', ai: 'ИИ', situation: 'Ситуация', partner: 'Напарник отмечает то, что может показать в тексте', sample: 'Открыть пример сильного ответа', page: 'Моя страница', empty: 'Страница появится здесь, когда вы начнёте писать.', print: 'Распечатать или сохранить в PDF', download: 'Скачать текст', copy: 'Скопировать', copied: 'Скопировано', byhand: 'Скопируйте выделенный текст', practice: 'Учебный кейс о вымышленной компании.', guide: 'Сценарий ведущего', say: 'Скажите', watch: 'Обратите внимание', ask: 'Что могут спросить', prep: 'Перед началом', prepList: ['Один раз сделайте все упражнения сами.', 'За час до начала отправьте ссылку на рабочую тетрадь.', 'Заранее составьте пары. Если число нечётное, сделайте одну тройку.', 'Держите часы на виду. Если опаздываете, сократите первый шаг, а не время на текст.'], foot: 'Fieldwork — независимый проект. Он не связан с компанией Anthropic и не одобрен ею.' },
  uk: { name: 'Українська', short: 'UA', book: 'Забронювати місце', soon: 'Запис скоро відкриється', date: 'Дата уточнюється', yours: 'За вашим часом', size: (h, n) => `${h} години, наживо й онлайн. До ${n} людей. Без програмування.`, free: 'Спершу переглянути безкоштовні уроки (англійською)', get: 'З чим ви підете', change: 'Що змінює один вечір', before: 'Що пишуть у багатьох відгуках', after: 'Що зможете написати ви', evening: 'Як мине вечір', min: 'хв', know: 'Важливо знати', fit: 'Вам підійде, якщо', notfit: 'Не підійде, якщо', promise: 'Чого я не можу обіцяти', host: 'Хто проводить', hostGap: 'Ваше ім’я і два чесні речення: що ви робили й чому створили цей воркшоп.', price: 'За що ви платите', priceText: n => `Жива робота в групі не більше ${n} людей, сторінка, завершена того ж вечора, і робочий зошит, який лишиться у вас.`, first: 'Це перша зустріч, тому ціна нижча. Натомість я прошу наприкінці чесний відгук, без ввічливості.', refund: 'Якщо воно було того не варте, скажіть того ж вечора, і я поверну гроші.',
    share: 'Скопіювати посилання', taster: 'Безкоштовна проба', sales: 'Сторінка продажу', room: 'Робочий зошит', saved: 'Записи зберігаються в цьому браузері. Не вводьте конфіденційні дані.', pass: 'Залік', fail: 'Незалік', reveal: 'Показати оцінки ШІ', first8: 'Спершу оцініть усі відповіді.', match: (a, n) => `Збігів із ключем: ${a} з ${n}.`, key: 'Ключ', ai: 'ШІ', situation: 'Ситуація', partner: 'Напарник позначає те, що може показати в тексті', sample: 'Відкрити приклад сильної відповіді', page: 'Моя сторінка', empty: 'Сторінка з’явиться тут, коли ви почнете писати.', print: 'Роздрукувати або зберегти в PDF', download: 'Завантажити текст', copy: 'Скопіювати', copied: 'Скопійовано', byhand: 'Скопіюйте виділений текст', practice: 'Навчальний кейс про вигадану компанію.', guide: 'Сценарій ведучого', say: 'Скажіть', watch: 'Зверніть увагу', ask: 'Що можуть запитати', prep: 'Перед початком', prepList: ['Один раз виконайте всі вправи самі.', 'За годину до початку надішліть посилання на робочий зошит.', 'Заздалегідь складіть пари. Якщо число непарне, зробіть одну трійку.', 'Тримайте годинник перед очима. Якщо запізнюєтеся, скоротіть перший крок, а не час на текст.'], foot: 'Fieldwork — незалежний проєкт. Він не пов’язаний з компанією Anthropic і не схвалений нею.' }
};

// 'case-ru' → topic and language. Falls back to the browser's language, then to the first one the topic has.
function workshopAt(arg) {
  const [t, l] = arg.split('-'), id = Object.hasOwn(WORKSHOPS, t) ? t : Object.keys(WORKSHOPS)[0], W = WORKSHOPS[id], has = (W.order || Object.keys(W.text)).filter(l => W.text[l]);
  const lang = has.includes(l) ? l : has.find(x => (globalThis.navigator?.languages || []).some(n => n.startsWith(x))) || has[0];
  return { id, W, lang, has, X: W.text[lang], T: WT[lang], s: W.sessions?.[lang] || {} };
}
const when = (s, zone, lang, label) => new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : lang, { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', ...(label ? {} : { timeZoneName: 'short' }), ...(zone ? { timeZone: zone } : {}) }).format(new Date(s)) + (label ? ' ' + label : '');
const hours = (X, lang) => (X.steps.reduce((n, s) => n + s.min, 0) / 60).toLocaleString(lang, { maximumFractionDigits: 1 });
const gap = t => `<mark>${t}</mark>`;

const judgeHtml = (k, T) => `<p>${k.intro}</p><p class="say">${k.policy}</p>${k.cases.map(([q, r], j) => `<div class="item"><p id="c${j}"><b>${q}</b><br>${r}</p><div class="row" role="group" aria-labelledby="c${j}"><button data-c="${j}" data-v="1">${T.pass}</button><button data-c="${j}" data-v="0">${T.fail}</button><span id="v${j}"></span></div></div>`).join('')}<button class="go" id="rev">${T.reveal}</button><div id="told" role="status"></div>`;
function judgeRun(j, K, st, T, after = () => {}) {
  st.c ||= {}; const word = v => v ? T.pass : T.fail, marked = () => j.cases.every((_, i) => st.c[i] != null);
  const draw = () => { document.querySelectorAll('[data-c]').forEach(b => { const on = st.c[b.dataset.c] === +b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    if (!st.shown || !marked()) return; K.forEach(([ok, ai], i) => $('v' + i).textContent = `${T.key}: ${word(ok)}. ${T.ai}: ${word(ai)}.`);
    $('told').innerHTML = `<p class="say"><b>${T.match(K.filter(([ok], i) => st.c[i] === ok).length, K.length)}</b> ${j.reveal}</p>`; after(); };
  document.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { st.c[b.dataset.c] = +b.dataset.v; save(); draw(); });
  $('rev').onclick = () => { if (!marked()) { $('told').innerHTML = `<p class="say bad">${T.first8}</p>`; return; } st.shown = 1; save(); draw(); }; draw();
}

const WPAGES = {
  taster({ X, T, id, lang }) { const t = X.taster;
    return `<section class="band"><div><h1 class="wh">${t.title}</h1><p>${t.lead}</p></div></section><section class="band lab"><div>${judgeHtml(t, T)}</div></section>
      <section class="band" id="then" hidden><div><p>${t.use}</p><p><b>${t.next}</b></p><div class="row"><a class="btn go" href="#workshop-${id}-${lang}">${t.cta}</a><button id="share">${T.share}</button></div></div></section>`;
  },

  workshop({ W, X, T, lang, s }) {
    const open = s.start && /^https:/.test(s.signup || ''), book = open ? `<a class="btn go" href="${esc(s.signup)}">${T.book}, ${W.price}</a>` : `<span class="btn go" aria-disabled="true">${T.soon}</span>`;
    const here = s.start && when(s.start, null, lang), there = s.start && when(s.start, W.timezone, lang, W.zone?.[lang]), H = W.host?.[lang];
    return `<section class="band"><div class="two"><div><h1 class="wh">${X.title}</h1><p>${X.lead}</p><p><b>${there || gap(T.date)}</b>${here && new Date(s.start).toLocaleString('en') !== new Date(s.start).toLocaleString('en', { timeZone: W.timezone }) ? `<br>${T.yours}: ${here}` : ''}<br>${T.size(hours(X, lang), W.places)}</p><p class="price">${W.price}</p><div class="row">${book}<a href="#skills">${T.free}</a></div></div>
      <figure class="paper"><h3>${X.paper.title}</h3><p class="small">${T.practice}</p>${X.paper.parts.map(([b, t, n]) => `<p><b>${b}</b> ${t}</p><p class="note">${n}</p>`).join('')}</figure></div></section>
      <section class="band roles"><div><h2>${T.change}</h2><div class="shift"><blockquote><small>${T.before}</small>${X.before}</blockquote><blockquote class="new"><small>${T.after}</small>${X.after}</blockquote></div><p style="margin:20px 0 0">${X.why}</p></div></section>
      <section class="band"><div><h2>${T.get}</h2><dl class="get">${X.get.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div></section>
      <section class="band lab"><div><h2>${T.evening}</h2><ol class="when">${X.steps.map(k => `<li class="${k.kind}"><b>${k.min} ${T.min}</b><div><h3>${k.name}</h3><p>${k.about}</p></div></li>`).join('')}</ol></div></section>
      <section class="band"><div class="two top"><div><h2>${T.know}</h2><h3>${T.fit}</h3><p>${X.fit}</p><h3>${T.notfit}</h3><p>${X.notfit}</p><h3>${T.promise}</h3><p>${X.promise}</p></div><div><h2>${T.host}</h2><p>${H ? `<b>${H[0]}.</b> ${H[1]}` : gap(T.hostGap)}</p><h3>${T.price}</h3><p>${T.priceText(W.places)}${W.first ? ' ' + T.first : ''}</p><p>${T.refund}</p><div class="row">${book}</div></div></div></section>`;
  },

  room({ W, X, T }) {
    const fields = (k, i) => (k.fields || []).map((f, j) => `<label class="fill"><b>${f}</b><textarea data-k="n${i}-${j}"></textarea></label>`).join('');
    const kinds = {
      notes: k => `<p>${k.intro}</p><ul>${k.list.map(([a, b]) => `<li><b>${a}</b>: ${b}</li>`).join('')}</ul>`,
      judge: k => judgeHtml(k, T),
      write: (k, i) => `<h3>${T.situation}</h3><p>${k.brief}</p>${k.sections.map(([a, b], j) => `<label class="fill"><b>${a}</b><small>${b}</small><textarea data-k="w${i}-${j}"></textarea></label>`).join('')}`,
      review: (k, i) => `<h3>${T.partner}</h3>${k.criteria.map((c, j) => `<label class="choice"><input type="checkbox" data-k="r${i}-${j}"><span>${c}</span></label>`).join('')}<details><summary>${T.sample}</summary><div class="sheet">${k.sample}</div></details>`,
      talk: k => `<ol>${k.questions.map(([q, a]) => `<li><b>${q}</b><br>${a}</li>`).join('')}</ol>`,
      break: k => `<p>${k.about}</p>`
    };
    return `<section class="band noprint"><div><h1 class="wh">${T.room}</h1><p>${X.title}</p><p class="small">${T.saved}</p></div></section>${X.steps.map((k, i) => `<section class="band noprint ${i % 2 ? '' : 'lab'}"><div><h2>${k.name} <small>${k.min} ${T.min}</small></h2>${kinds[k.kind](k, i)}${fields(k, i)}</div></section>`).join('')}
      <section class="band"><div><h2 class="noprint">${T.page}</h2><div id="mine"></div><div class="row noprint"><button class="go" id="pr">${T.print}</button><button id="dl">${T.download}</button><button id="cp">${T.copy}</button></div></div></section>`;
  },

  guide({ X, T, lang, id }) {
    let at = 0; const clock = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
    return `<section class="band"><div><h1 class="wh">${T.guide}</h1><p>${X.title}</p><div class="row noprint"><a class="btn" href="#room-${id}-${lang}">${T.room}</a><a class="btn" href="#workshop-${id}-${lang}">${T.sales}</a>${X.taster ? `<a class="btn" href="#taster-${id}-${lang}">${T.taster}</a>` : ''}<button id="pr">${T.print}</button></div><h2>${T.prep}</h2><ul>${T.prepList.map(x => `<li>${x}</li>`).join('')}</ul></div></section>
      <section class="band lab"><div><ol class="when">${X.steps.map(k => { const t = clock(at); at += k.min; return `<li><b>${t}</b><div><h3>${k.name} <small>${k.min} ${T.min}</small></h3>${k.guide ? `<p><b>${T.say}:</b> ${k.guide.say}</p><p><b>${T.watch}:</b> ${k.guide.watch}</p>` : `<p>${k.about}</p>`}</div></li>`; }).join('')}<li><b>${clock(at)}</b><div></div></li></ol></div></section>
      <section class="band"><div><h2>${T.ask}</h2><ul class="crit">${X.faq.map(([q, a]) => `<li><b>${q}</b><br>${a}</li>`).join('')}</ul></div></section>`;
  }
};

function workshopPage(page, arg) {
  const c = workshopAt(arg), { id, W, X, T, lang } = c; $('main').innerHTML = WPAGES[page](c);
  if ($('pr')) $('pr').onclick = () => print();
  if (page === 'taster') { $('share').onclick = e => copyText(e.target, location.href.split('#')[0] + `#taster-${id}-${lang}`, T.copied, T.byhand); return judgeRun(X.taster, W.tasterKey, ((S.room ||= {})[`taster-${id}-${lang}`] ||= {}), T, () => { $('then').hidden = false; }); }
  if (page !== 'room') return;
  const st = ((S.room ||= {})[`${id}-${lang}`] ||= {}), wi = X.steps.findIndex(k => k.kind === 'write'), w = X.steps[wi];
  const text = () => w ? w.sections.map(([a], j) => [a, st[`w${wi}-${j}`]?.trim()]).filter(x => x[1]) : [];
  const mine = () => { const p = text(); $('mine').innerHTML = p.length ? `<article class="paper"><h3>${X.paper.title}</h3><p class="small">${T.practice}</p><p>${w.brief}</p>${p.map(([a, b]) => `<h3>${a}</h3><p style="white-space:pre-wrap">${esc(b)}</p>`).join('')}</article>` : `<p>${T.empty}</p>`; for (const b of ['pr', 'dl', 'cp']) $(b).disabled = !p.length; };
  document.querySelectorAll('[data-k]').forEach(e => { const k = e.dataset.k; if (e.type === 'checkbox') e.checked = !!st[k]; else e.value = st[k] || ''; e.oninput = () => { st[k] = e.type === 'checkbox' ? e.checked : e.value; save(); mine(); }; });
  const j = X.steps.find(k => k.kind === 'judge');
  if (j) judgeRun(j, W.key, st, T);
  const plain = () => `${X.paper.title}\n${T.practice}\n\n${w.brief}\n\n${text().map(([a, b]) => `${a}\n${b}`).join('\n\n')}\n`;
  $('cp').onclick = e => copyText(e.target, plain(), T.copied, T.byhand);
  $('dl').onclick = () => saveFile('case-study.txt', plain()); mine();
}
