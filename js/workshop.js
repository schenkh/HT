// The workshop page (#workshop). DRAFT: nothing links to it until date, host and signup are filled in.
const WORKSHOP = {
  date: null,    // for example 'Thursday 14 January, 18:00 to 20:30 CET'
  signup: null,  // payment link or form address
  host: null,    // { name, story }
  price: '$19', places: 8,
  agenda: [
    [20, 'Find your titles', 'Match what you have done to real AI job titles, and see what is missing.'],
    [30, 'Catch the AI judge', 'Mark eight replies, then find out why an AI grader passed most of the bad ones. You will retell this one in interviews.'],
    [50, 'Write your case', 'One messy, realistic brief. A clear structure. Quiet time to write, with help when you are stuck.'],
    [30, 'Trade reviews', 'In pairs, against five criteria. Then compare with a strong sample answer.'],
    [20, 'Say it out loud', 'Practise the three questions an interviewer would ask about it.']
  ]
};
function workshopPage(el) {
  const W = WORKSHOP, gap = t => `<mark>${t}</mark>`, book = `<a class="btn go" ${W.signup ? `href="${W.signup}"` : 'aria-disabled="true"'}>Book a place for ${W.price}</a>`;
  el.innerHTML = `<section class="band"><div class="two"><div><h1>Turn your experience into an AI case study in one evening</h1>
    <p>A live online workshop for product, design, marketing and delivery people applying for AI roles. You bring the experience. You leave with one page that shows how you think about AI, and practice explaining it.</p>
    <p><b>${W.date || gap('Date to be set')}</b><br>2.5 hours online, up to ${W.places} people. No code.</p><div class="row">${book}<a href="#skills">Try the free lessons first</a></div></div>
    <figure class="paper" aria-label="Example of a finished case study"><h3>Unstick eleven pilots</h3><p class="small">AI Delivery Lead. A practice case about a fictional company.</p><p><b>What I think is wrong.</b> The teams are not slow. We have too many pilots, uncertain work planned as if it were certain, and one queue that everything waits in.</p><p><b>Days 1 to 10: choose.</b> I review all eleven with their owners, using the same five questions.</p><p class="note">Shows a trade-off, not a wish list</p><p><b>Least certain:</b> that three are worth keeping. If it is one, I will tell you on day 10.</p><p class="note">Says what you do not know</p></figure></div></section>
    <section class="band lab"><div><h2>The evening</h2><ol class="when">${W.agenda.map(([m, t, d]) => `<li><b>${m} min</b><div><h3>${t}</h3><p>${d}</p></div></li>`).join('')}</ol></div></section>
    <section class="band"><div class="two top"><div><h2>Good to know</h2><h3>It fits you if</h3><p>You have a few years in product, design, marketing, agile or delivery, you have used an AI assistant, and you have nothing AI-related to show yet.</p><h3>It does not fit if</h3><p>You want to learn to code, or you need a certificate. This gives you neither.</p><h3>What it cannot promise</h3><p>A job. It gives you one solid piece of work and the words to talk about it. The case is fictional, and you should say so when you share it.</p></div>
    <div><h2>Who runs it</h2><p>${W.host ? `<b>${W.host.name}.</b> ${W.host.story}` : gap('Your name, photo and two honest sentences: what you did before, and why you built this.')}</p><h3>Why ${W.price}?</h3><p>It is the first one. You pay less, and I ask for blunt feedback at the end.</p><h3>If it was not worth it</h3><p>Tell me the same evening and I will refund you.</p><div class="row">${book}</div></div></div></section>`;
}
