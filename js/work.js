// For people who bring work experience, not code: checks that let them skip what they know, worksheets,
// model answers, a guide to job titles, and the lesson on what to do with a pile of pilots.
const MINUTES = { sampler: 10, attention: 15, sort: 10, judge: 15, write: 25, screen: 15 }; // our estimates; anything else is 12
const minutes = id => id.startsWith('capstone') ? 60 : id.startsWith('stage') ? 45 : MINUTES[LESSONS[id].lab.type] || 12;

LESSONS.triage = {
  tier: 2, title: 'Keep, pause or stop', blurb: 'Sort a pile of pilots and clear the queues they wait in.',
  body: `<p>Inherit a stalled AI programme and you will find many pilots, each with a fan and none with a decision. The problem is rarely the model. Attention, data and approvals are spread across too many things at once.</p>
<p>Put the same five questions to every pilot:</p>
<ul><li><b>Pain.</b> Does someone outside the project want this solved?</li>
<li><b>Evidence.</b> Is there a score on real cases, or only a demo?</li>
<li><b>Owner.</b> Who will run it in daily work, by name?</li>
<li><b>Path.</b> Which approval or system stands between it and real users?</li>
<li><b>Harm.</b> If it is wrong, who is hurt, and would we know?</li></ul>
<p><b>Keep</b> it if the pain is real and the gaps can be closed in weeks. <b>Pause</b> it if one named thing is missing, and write down what would restart it. <b>Stop</b> it if nobody would miss it. Share what a stopped pilot taught you, or people will hide the next one.</p>
<p>Then look at the queues. If every pilot waits three weeks for legal, do not ask legal to hurry. Agree on risk levels with them: low-risk uses follow a standard checklist, and lawyers spend their time on the few that need it. Bring them in when the idea is chosen, not when it is finished.</p>`,
  lab: { type: 'sort', title: 'Run the portfolio review', bins: ['Keep', 'Pause', 'Stop'],
    intro: 'You have one hour and six pilots. Decide with what you know.',
    items: [
      { t: 'Drafts replies about late parcels. 88% right on 150 real cases against a bar of 90%. The support lead asks weekly when it goes live.', ok: 0, why: 'Real demand, a real score and a named owner. The gap is small and measured.' },
      { t: 'A chatbot for the staff handbook. A good demo in March, nine users since, and the sponsor has left the company.', ok: 2, why: 'No owner and no demand. Write down what you learned and free the people.' },
      { t: 'Reads supplier invoices. Finance wants it and has 2,000 past invoices, but access to them is held up until a data agreement is signed.', ok: 1, why: 'One named thing is missing. Write down the restart condition and move the team to other work meanwhile.' },
      { t: 'Predicts which staff may resign. HR is keen. Nobody can say what would be done with the list.', ok: 2, why: 'Serious for the people on the list, with no decision that uses it. Being possible is not a reason.' },
      { t: 'Suggests shelf labels in two languages. Shop staff check each one, and use it daily in three stores. It has never been measured.', ok: 0, why: 'People choose it unprompted, and a person checks. Keep it, and measure it this week.' },
      { t: 'Summarises safety reports. The site manager wants it, and tests look good. Nobody has agreed who checks for a missed hazard.', ok: 1, why: 'The harm is serious and the check has no owner. Name one and it can restart.' }
    ] },
  template: true,
  code: `Pilot review: one row each, one meeting for all of them

Pilot | Pain: who asks for it | Score on real cases | Owner in daily work | Blocked by | Worst mistake | Decision
------|-----------------------|---------------------|---------------------|------------|---------------|---------
      |                       |                     |                     |            |               |

Paused: restarts when ____ happens. Looked at again on ____.
Stopped: what we learned ____. Who we told ____.

Steering update: five lines
1. Decision needed today
2. Kept: name, score against bar, date
3. Paused or stopped, with the reason
4. Longest queue, and what we are changing about it
5. What I am least sure of

Your first week
Mon-Tue   Watch each pilot used by its real users, not demoed
Wed       Fill in the table with the owners in the room
Thu       Meet legal, security and data together: what makes a use low risk?
Fri       Send the steering update`,
  codeNote: 'An empty “Owner” cell usually settles the decision by itself.',
  docs: ['Build with Claude', 'build-with-claude/overview'],
  quiz: [
    { q: 'A director loves a pilot that has no users. What do you bring to the conversation?', a: ['A plan to win more users', 'The five answers, and what the same team could finish instead', 'A cheaper version of it'], ok: 1, why: 'Stopping is easier to accept when people can see what the time would buy.' },
    { q: 'What makes “paused” different from quietly abandoned?', a: ['A smaller budget', 'A status colour in the report', 'A written restart condition and a date to look again'], ok: 2, why: 'Without both, a paused pilot still takes up attention and never comes back.' },
    { q: 'Each pilot waits three weeks for legal, for about two hours of actual review. What helps most?', a: ['Agree on risk levels, so routine uses follow a checklist', 'Ask for a second lawyer', 'Send requests earlier in the sprint'], ok: 0, why: 'The delay is the queue. Fewer items in it shortens the wait for everything else.' }
  ]
};
{ const d = ROLES.find(r => r.id === 'delivery'), b = ROLES.find(r => r.id === 'builder');
  d.lessons = ['tokens', 'prompting', 'graders', 'errors', 'choose', 'security', 'triage', 'discovery', 'process', 'agile', 'value', 'rollout', 'attention'];
  d.focus.triage = 'Inherited pilots need decisions before they need plans.';
  b.lessons = ['tokens', 'aiux', 'graders', 'prompting', 'discovery', 'prototype', 'voice', 'value', 'choose', 'errors', 'noise', 'security', 'attention'];
  d.optional = b.optional = ['attention'];
  d.first = ['triage', 'graders', 'security']; b.first = ['graders', 'aiux', 'value']; }

const WORK_LEVELS = [
  { id: 1, name: 'I mostly chat with AI', text: 'You ask an assistant everyday questions. You get all the AI lessons.' },
  { id: 2, name: 'I use AI in my work', text: 'You use it for real tasks most weeks. Answer the AI questions below and skip what you know.' },
  { id: 3, name: 'I have led AI work', text: 'You took an AI feature or pilot to real users. You get the lessons central to the role, plus any you miss below.' }
];
const levelsFor = r => r.related ? WORK_LEVELS : LEVELS;

// Work experience is checked apart from AI experience.
PLACEMENT.push(
  { work: 1, lesson: 'discovery', q: 'A sales director asks for “a chatbot like our competitor’s”. You have 30 minutes with them. What is the best use of it?', a: ['Agree on scope, budget and a date for the chatbot', 'Show two or three chatbots and note what they like', 'Ask what happened last month that made them want it, and who you could watch at work'], ok: 2 },
  { work: 1, lesson: 'prototype', q: 'Five testers finish the task in your prototype. Three of them first tapped something that did nothing. What do you take from it?', a: ['The design works: everyone finished', 'They expected something there, so find out what before you build more', 'Remove the thing they tapped'], ok: 1 },
  { work: 1, lesson: 'aiux', q: 'An AI fills in a customs form. Users accept it unread, and one field in thirty is wrong. What do you change first?', a: ['Point at the fields that are hard to read and show the source beside them', 'Ask users to confirm every field', 'Add a notice that AI can make mistakes'], ok: 0 },
  { work: 1, lesson: 'voice', q: 'AI drafts a case study with “cut costs by 30%”. Your customer said “it saved us a lot”. What do you do?', a: ['Write “cut costs significantly”', 'Keep 30% and send it to the customer for approval', 'Ask the customer for their figure, and use their own words until you have it'], ok: 2 },
  { work: 1, lesson: 'process', q: 'Orders wait two days for a credit check that takes five minutes. AI could do the check in five seconds. What happens to delivery time?', a: ['It drops by about two days', 'Almost nothing, unless the reason for the wait changes', 'It drops by five minutes per order in the queue'], ok: 1 },
  { work: 1, lesson: 'agile', q: 'The team cannot say whether a model can read engineers’ handwriting. The product owner wants a date. What do you offer?', a: ['A range, based on similar stories', 'A date with a 50% buffer', 'A date for the answer: three days, one question, and what we do if it is no'], ok: 2 },
  { work: 1, lesson: 'value', q: 'Drafting now takes 4 minutes instead of 12. Finance sees no change after a quarter. What is the likeliest reason?', a: ['Nothing was decided about the time it freed', 'The time was measured wrongly', 'It needs another quarter to show'], ok: 0 },
  { work: 1, lesson: 'rollout', q: 'Six weeks after launch, the best-performing team has stopped using the tool. What do you do first?', a: ['Repeat the training for that team', 'Sit with them and see what they do instead', 'Show them how much the other teams gain'], ok: 1 },
  { work: 1, lesson: 'triage', q: 'A pilot has strong demand and good scores, and has waited two months for a data agreement. What do you do with its team?', a: ['Keep them on it, so they are ready', 'Close the pilot', 'Move them to other work, and write down what restarts it'], ok: 2 }
);

// The same lesson as a worksheet, for paths that do not ask for code.
const SHEETS = {
  tokens: { text: `The confident-answer test: ten minutes, any AI assistant

1. Write three questions about your own company or field
   that you can answer and the public internet cannot.
2. Ask them in a new chat. Do not add any context.
3. For each reply, note:
      Right?  ___     Did it sound sure?  ___     Did it say it did not know?  ___
4. Paste in the document that holds the answer, and ask again.

What changed when it had the source   ____
Where my team relies on step 2 today  ____`, note: 'Wrong and sure at the same time is the case to show your team.' },
  attention: { text: `Does extra material get in the way?

1. Take a two-page document and one question it answers.
2. Ask with only those two pages. Save the reply.
3. Ask again in a new chat with 30 unrelated pages added.
4. Compare: is it still right, as specific, from the right page?

What I will stop pasting in "just in case"  ____`, note: 'You may see no difference on an easy question. Try one where two documents nearly agree.' },
  prompting: { text: `Prompt brief

Who reads the result, and what they do next   ____
What I am giving you                          <material> ... </material>
What I want back                              ____ (length, format)
Rules, each with its reason                   ____ because ____
If something is missing or unclear            Say so / ask me / leave a gap
One example I would be happy with             ____`, note: 'Use it on a prompt you repeat every week. Try old and new on the same five inputs.' },
  choose: { text: `Questions for anyone selling you "agents"

[ ] Which steps are always the same? Why are those not plain software?
[ ] Where does the AI decide what to do next? Show me one such decision.
[ ] What did the simplest version score, on the same cases?
[ ] How does it notice its own mistake? How do we undo one?
[ ] What does one finished task cost, including retries?
[ ] What happens if we remove one of the agents?`, note: 'If nobody has tried the simple version, ask for that first.' },
  errors: { text: `Failure review: 45 minutes, a spreadsheet, 30 real cases

Case | What went wrong FIRST, in one plain sentence | Group
-----|----------------------------------------------|------
     |                                              |

1. Read alone for 20 minutes. No groups yet, only sentences.
2. Sort the sentences into groups together. Name each group plainly.
3. Count them.   Largest group ____   Next change ____
4. Keep these cases. Run them again after every change.`, note: 'Run it like a retrospective: the facts first, then the pattern, then one action.' },
  graders: { text: `Build a grader you can trust, in a spreadsheet

1. Collect 30 real outputs. Include at least 10 bad ones.
2. Write the pass rule:
   "Pass only if it ____ AND ____. Length and tone do not count."
3. Two people label every case alone. Talk through each disagreement
   and fix the rule until you agree.
4. Give an AI assistant the rule and one case at a time.
   Ask for its evidence first, then pass or fail.
5. Compare:

Case | Output | Our label | AI label | Same?
-----|--------|-----------|----------|------

Bad cases it passed   ___ of ___    (look at this first)
Good cases it failed  ___ of ___
Good enough to use for ____         A person still checks ____`, note: 'If two colleagues cannot agree on the labels, the rule needs work before any AI sees it.' },
  noise: { text: `Is it really better? A check for prompts, ads and pages

What we compare              ____ against ____
Decided BEFORE looking       Measure ____   Size ____   End date ____
How many versions we tried   ___   (more tries, more lucky winners)

Rough 95% margin, in points, for a pass rate near 80%:
    50 cases    11        100 cases   8
    250 cases    5      1,000 cases   2.5

Result      A ___%   B ___%   Gap ___ points
Decision    Gap well above the margin: use B
            Otherwise: keep A, or test more
Retest the winner on new cases or new visitors before a big spend.`, note: 'The margins are for one score. The gap between two separate scores is less certain still. Ads with 1 to 2% response need thousands of views per version.' },
  security: { text: `Safety review of one AI tool

What can it read that is private?                ____
Whose text does it read: email, web, uploads?    ____
How could something leave: send, post, link?     ____
All three filled in? Remove one, or put a person in front of it.

For each limit, ask: is it enforced, or only a request?
Limit | Where it lives (prompt / settings / code) | Enforced?
------|-------------------------------------------|----------

Actions that always need a person   ____
Who can switch it off, and how      ____
Test: plant a harmless instruction in a document. Did it obey?  ____`, note: 'Only test tools you are allowed to test. Take the empty lines to your security team.' }
};

// One strong answer each, shown after the learner has marked their own.
const EXAMPLES = {
  prompting: `You turn a doctor's note into a message for the patient it is about.

The reader has no medical training and may be worried. After reading, they should know what was found, what to do next, and when to contact us.

- Write out every abbreviation in everyday words. If you are not certain what one means, do not guess. Put it under "For staff to check".
- Include a medicine or dose only if it appears in the note, copied exactly. If the note names a medicine without a dose, write "ask us about the dose". Patients act on these numbers.
- Be warm and direct, in up to 120 words. Use "you".

Return two parts: "Message", then "For staff to check" (write "nothing" if empty). Staff read both before anything is sent.

<note>{{note}}</note>`,
  discovery: `Hi Karen,

A company-wide chatbot is possible, but I would rather not quote for it yet. One thing in your email sounds more urgent: customers are not told when a delivery slips, and your dispatchers absorb the calls.

That is a smaller problem, and we could measure it. Could I sit with two dispatchers for a morning next week and see what happens when a truck runs late? It would also help to know roughly how many deliveries slip each week, and whether you keep the messages that were sent.

With that, I can bring you one page: what to fix first, what it is worth, and how it fits a strategy for your board.

Does Tuesday or Wednesday morning work?`,
  prototype: `Who: Tomek, a mechanic, at the bench with greasy hands, using the shop's old Android phone. He has about 15 seconds between bikes.

One job: photograph a paper tag and get a status message the customer can understand.

Leave out: login, booking, payments, customer accounts, any dashboard.

Real content: "rr brk rub, cbl frayed, cust says clicks uphill" / "bb creak?? chk torque" / "new chn + cass, RDY" / one tag with a coffee stain over half the text.

Awkward cases: if a word cannot be read, show that part of the photo with a blank next to it. Never guess a repair. Nothing is sent until Tomek taps Send.

The question: will mechanics photograph tags during a normal day? I will watch two of them on Thursday with 10 real tags each. It works if at least 8 of 10 messages need no edit, and they do the last five without being asked.`,
  rollout: `Dana, fair question, and I would ask the same.

On jobs: no cuts are planned this year. I do not know about next year, and I will not pretend I do. When I hear something, you will hear it here from me.

On Saturday delivery: thank you, that is exactly the kind of mistake that matters. I have taken delivery questions out of the drafts until it is fixed, and I will post here when it is.

I would like you to have a real say in this. Would you, and one other person who is not convinced, decide which topics it may draft and which stay off? If you two say a topic is not ready, it stays off.

I am at my desk until 5 if anyone would rather talk.`,
  'capstone-builder': `Launch brief: receipt sorting for freelancers

The problem. In interviews, freelancers did not ask for an accountant. They said they put off sorting expenses until the deadline. That is the job we take on: turn a photographed receipt into a sorted expense in under 10 seconds. We start with sole traders who already photograph receipts in our app. Tax advice, filing and VAT are out.

What people see. The receipt stays beside the fields we filled in. A field we could not read is marked and left blank. One tap changes a category, and the app remembers it for that shop. Nothing enters the books until the user accepts it.

The bar. Before launch we test 300 real receipts, donated with consent, including faded, foreign and handwritten ones. Amount right on at least 98%, category on at least 90%, and no invented amounts. If we miss the bar in week three, we launch without automatic categories.

The promise. "Never think about taxes again" is one we cannot keep. A missed deduction would make it false, and could cost a customer money. I suggest: "Snap it now. Find it sorted in April." We can show that is true.

How we launch. Week four, 200 customers who told us they fall behind. Then everyone, if the numbers hold.

How we decide. Success is 40% of the group sorting receipts weekly by 60 days, against today's figure, which I will measure this week. We stop if more than 2% of accepted amounts turn out wrong, or fewer than 15% come back in week three.

What I am least sure of: whether sorting faster changes the habit of putting it off. Two weeks with 20 people will tell us before we spend on marketing.`,
  'capstone-delivery': `90-day plan: from eleven pilots to three in daily use

What I think is wrong. The teams are not slow. We have too many pilots, uncertain work planned as if it were certain, and one queue that everything waits in. Asking for more speed would fix none of these.

Days 1 to 10: choose. I review all eleven with their owners, using the same five questions: who wants it, what it scores on real cases, who will run it, what blocks it, and what its worst mistake costs. I expect to keep three. The rest are paused with a written restart condition, or stopped with a note on what we learned. A pilot with no named owner in stores or operations does not stay.

Days 5 to 20: baseline. For each one kept, we measure today's time, error rate and volume before we change anything. Finance agrees now on what the freed time will be used for.

Days 10 to 30: the legal queue. Three weeks of waiting is the longest step for every pilot. With legal we agree on three risk levels. Low-risk uses follow a checklist, with a two-day answer. Lawyers join high-risk ones at the start.

From day 10: planning. Unknowns become spikes of up to five days with one question. Features are done when they reach an agreed score on agreed cases. Reviews show the score and three failures.

Store staff. In week one, store managers and I tell people what we are testing, what has been decided about jobs, and what has not. I need your help to get that wording right before then. Two store colleagues join each team, and can say "not ready".

Days 45 to 90: launch one at a time, each with a store owner, an off switch and a 30-day check against the baseline.

What I need by Friday: your support for stopping pilots, and one hour with the head of legal.

Least certain: that three are worth keeping. If it is one, I will tell you on day 10.`
};

const INTERVIEW = {
  builder: [
    ['How did you decide what not to build?', 'Name what you cut and the evidence behind it. Interviewers listen for a trade-off, not a feature list.'],
    ['How would you know the AI was good enough to launch?', 'Give the bar, the test cases and the mistake you would never accept. Say who agreed to it.'],
    ['Tell me about a claim you refused to make.', 'Use the headline. Say what would have made it false, and what you could prove.']
  ],
  delivery: [
    ['How do you plan work when nobody knows whether it will work?', 'Spikes with a limit, then a score as the definition of done. Give one example with numbers.'],
    ['Tell me about stopping something people liked.', 'Say which questions you asked, how you told the owner, and what the team did instead.'],
    ['How do you talk about AI and jobs with a worried team?', 'Say what you know, what you do not, and when you will know more. Quote a sentence you would really use.']
  ]
};

// A general guide to titles. Postings differ, so the page says to read them.
const TITLES = [
  { name: 'AI product manager', skills: ['product', 'design', 'delivery'], code: 'Rarely', day: 'Decides what the AI should do, sets the quality bar and reads failures with engineers.', proof: 'A quality bar you set, with real cases' },
  { name: 'Product builder or full-stack builder', skills: ['product', 'design', 'marketing'], code: 'With AI tools', day: 'Takes an idea from interviews to a working product, alone or in a tiny team.', proof: 'A link to something people can use' },
  { name: 'Product designer, AI', skills: ['design', 'product'], code: 'Prototypes', day: 'Designs how people check, correct and trust AI output.', proof: 'Before-and-after screens for an unsure or wrong answer' },
  { name: 'Product marketing manager, AI', skills: ['marketing', 'product'], code: 'No', day: 'Turns what a model can really do into a message customers believe.', proof: 'A launch page where each claim has a source' },
  { name: 'AI delivery manager', skills: ['delivery', 'agile', 'process'], code: 'No', day: 'Gets AI projects from pilot to daily use across teams.', proof: 'A pilot you moved or stopped, with numbers' },
  { name: 'Technical deployment lead or program manager', skills: ['delivery', 'process', 'product'], code: 'Read it, talk about it', day: 'Runs a customer’s rollout end to end, with engineers.', proof: 'A deployment plan with baseline, owners and risks' },
  { name: 'AI adoption or change lead', skills: ['process', 'agile', 'marketing', 'delivery'], code: 'No', day: 'Helps teams change how they work, and measures whether it lasts.', proof: 'Usage after six weeks, not on launch day' }
];
const rankTitles = ids => TITLES.map(t => ({ ...t, have: t.skills.filter(s => ids.includes(s)), gap: t.skills.filter(s => !ids.includes(s)) })).filter(t => t.have.length)
  .sort((a, b) => b.have.length / b.skills.length - a.have.length / a.skills.length || b.have.length - a.have.length).slice(0, 4);
