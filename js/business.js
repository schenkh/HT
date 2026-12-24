// The product and delivery side: two more roles, seven more lessons, and the competency map.
ROLES.push(
  {
    id: 'builder', name: 'AI Product Builder', open: 13, related: true,
    url: 'https://job-boards.greenhouse.io/anthropic/jobs/5497327008',
    does: 'Designer, product manager and marketer in one: decides what to build, prototypes it and brings it to people.',
    aka: ['Product builder', 'Full-stack builder', 'AI product manager', 'Product designer', 'Product marketing manager'],
    lessons: ['tokens', 'attention', 'prompting', 'discovery', 'prototype', 'aiux', 'voice', 'value', 'choose', 'errors', 'graders', 'noise', 'security'],
    focus: {
      prototype: 'Anthropic’s product design posting asks for people “comfortable in code, design, prototypes”.',
      aiux: 'AI features fail in new ways. Designing for that is your edge over a pure engineer.',
      voice: 'You own how it sounds and what it promises.',
      value: 'The linked posting wants to know “when an agent is actually helping and not just busy”.',
      graders: 'A definition of “good” that others can apply is a product decision, so it is yours.'
    },
    capstone: {
      title: 'Launch an assistant for freelancers',
      brief: 'A bookkeeping app has 18,000 freelance customers. In interviews, many say they put off sorting expenses until the tax deadline. The founder wants “an AI accountant” live in four weeks and has already written the headline: “Never think about taxes again.” You are the product manager, the designer and the marketer.',
      task: 'Write the one-page launch brief you would bring to the founder.',
      rubric: [
        'Narrows “AI accountant” to one job for one kind of user, using the interview evidence',
        'Describes what the user sees when the AI is unsure or wrong, and how they fix it',
        'Sets a quality bar with real examples to test before launch',
        'Replaces the headline with a promise the product can keep, and says why',
        'Names the measure of success, the date to check it, and what would make you stop'
      ]
    }
  },
  {
    id: 'delivery', name: 'AI Delivery Lead', open: 25, related: true,
    url: 'https://job-boards.greenhouse.io/anthropic/jobs/5017903008',
    does: 'Agile, process and delivery experience, pointed at getting AI out of the pilot and into daily work.',
    aka: ['AI delivery manager', 'Technical deployment lead', 'Technical program manager', 'Scaled adoption manager'],
    lessons: ['tokens', 'attention', 'prompting', 'discovery', 'process', 'agile', 'value', 'choose', 'errors', 'graders', 'rollout', 'security'],
    focus: {
      discovery: 'The Technical Deployment Lead posting opens with mapping customer workflows and defining MVP scope.',
      process: 'Speeding up one step rarely speeds up the whole. You are the one who can see that.',
      agile: 'AI work breaks ordinary estimates. Your team needs a different kind of plan.',
      value: 'The posting asks for “impact hypotheses”, baselines and measurement after launch.',
      graders: 'Success criteria for AI work are evals. You will write them into the plan.',
      rollout: 'A tool nobody uses has delivered nothing.'
    },
    capstone: {
      title: 'Unstick eleven pilots',
      brief: 'A retailer has 11 AI pilots and none in production. Teams run two-week sprints and miss most of their estimates on the AI stories. Every pilot waits about three weeks for a legal review. Store staff have heard that AI will replace them. The CIO asks you to “fix delivery” and wants a plan by Friday.',
      task: 'Write the 90-day plan you would present to the CIO.',
      rubric: [
        'Cuts eleven pilots to a few, with clear reasons for what stays and what stops',
        'Takes a baseline and says how value will be measured after launch',
        'Changes how AI work is planned: timeboxes and quality gates in place of story estimates',
        'Deals with the three-week legal wait as a bottleneck, with a specific change',
        'Tells store staff the truth, involves them, and names an owner for each launch'
      ]
    }
  }
);

Object.assign(LESSONS, {
  prototype: {
    tier: 2, title: 'From idea to working prototype', blurb: 'Brief an AI builder so you get your product, not a generic one.',
    body: `<p>You can now describe an app and have a working version the same day. That moves the hard part. Building is cheap, so what matters is <b>knowing what to ask for</b> and noticing when the result is wrong.</p>
<p>Vague briefs give you the average app: a dashboard, some cards, a gradient. Give the builder what only you know:</p>
<ul><li><b>One person in one moment.</b> “Maya, a wedding florist, on her phone, hands wet, between two deliveries.”</li>
<li><b>The one thing they must finish.</b> Everything else is out.</li>
<li><b>Real content.</b> Ten true examples beat any description. Include the ugly ones.</li>
<li><b>The awkward states.</b> Empty, slow, wrong, offline.</li>
<li><b>How you will judge it.</b> “She can log an order in 20 seconds without typing.”</li></ul>
<p>Then put it in front of someone. A prototype is a question. Decide what you are asking before you build it.</p>`,
    lab: { type: 'write', title: 'Write the build brief',
      brief: 'You run a small chain of bike repair shops. Mechanics write repair notes on paper tags such as <q>rr brk rub, cbl frayed, cust says clicks uphill</q>. Customers phone all day to ask if their bike is ready and what was done. You want to test one idea this week, using an AI coding tool.',
      task: 'Write the brief you would paste into the tool.',
      rubric: ['Describes one user in a specific situation, not “users”', 'Limits the prototype to a single job and says what to leave out', 'Includes real-looking sample content, such as repair tags with abbreviations', 'Says what happens when the AI cannot read a tag or is unsure', 'States the question the prototype should answer and how you will tell'] },
    template: true,
    code: `Prototype brief

Person         Who, where, holding what, how much time
Job            The one thing they finish
Not included   What to leave out, by name
Real content   Paste 5-10 true examples, including messy ones
Must handle    Empty / slow / unsure / wrong
Look and feel  One reference and what you like about it
Never          Send, delete or charge anything without a tap
I will test    With whom, when, and what I will watch for
Done when      A sentence with a number in it`,
    codeNote: 'Paste it into Claude Code or another builder. If you have to explain something twice, add it to the brief.',
    docs: ['Build with Claude', 'build-with-claude/overview'],
    quiz: [
      { q: 'Your prototype looks polished, and testers say “nice!”. What have you learned?', a: ['People want it, so build it', 'Very little: watch whether they finish the job with it', 'The design is finished'], ok: 1, why: 'Polish earns compliments. Behaviour is the evidence.' },
      { q: 'The tool built a login, settings and an admin page you never asked for. What was missing?', a: ['What to leave out', 'A larger model', 'A more detailed style guide'], ok: 0, why: 'Builders fill gaps with what apps usually have. Name the things you do not want.' },
      { q: 'Before a prototype handles real customers’ data, what has to happen?', a: ['Nothing, if it works', 'A nicer interface', 'Someone qualified reviews its security and how it handles data'], ok: 2, why: 'A demo that works says nothing about who else can read the data.' }
    ]
  },
  aiux: {
    tier: 2, title: 'Designing for answers that may be wrong', blurb: 'Match the amount of control to what a mistake costs.',
    body: `<p>Ordinary software does the same thing every time. An AI feature is right most of the time, and nothing in its tone tells the user which time this is. Your design has to.</p>
<p>Ask two questions. <b>How bad is a mistake? How easily will the person notice it?</b></p>
<ul><li><b>Just do it,</b> with undo, when mistakes are small and visible.</li>
<li><b>Show, then confirm,</b> when a person can judge the result quickly and the action matters.</li>
<li><b>Help only,</b> when the decision is serious or hard to check. Bring the evidence and leave the choice to the person.</li></ul>
<p>Show sources next to claims. Make correcting easier than redoing. Avoid percentages such as “87% confident”, unless you have checked that they are right 87% of the time. And if everything asks for confirmation, people stop reading.</p>`,
    lab: { type: 'screen', title: 'How much control?', bins: ['Just do it', 'Show, then confirm', 'Help only'],
      items: [
        { t: 'Suggest tags for photos in a personal album.', ok: 0, why: 'A wrong tag is visible and takes a second to fix.' },
        { t: 'Turn a photo of a receipt into an expense claim.', ok: 1, why: 'The receipt is right there, so checking is quick, and money is involved.' },
        { t: 'Rank job applicants for a hiring manager.', ok: 2, why: 'Serious for people, hard to check, and regulated in many places. Gather evidence; do not rank for them.' },
        { t: 'Suggest a file name when someone saves a document.', ok: 0, why: 'Low stakes, in plain view, and one edit fixes it.' },
        { t: 'Send a reply to an upset customer.', ok: 1, why: 'A person can read a draft in seconds. Once sent, it cannot be taken back.' },
        { t: 'Tell a patient whether a mole looks dangerous.', ok: 2, why: 'A wrong “fine” could cost a life, and the patient cannot tell it is wrong.' }
      ] },
    template: true,
    code: `Review sheet for one AI feature

The mistake that would hurt most     ____
Who notices it, and how soon         ____
How they fix it, in taps             ____
What we show when it is unsure       ____
Where the source appears             ____
What we show in the first 3 seconds  ____
What still works if the AI is down   ____
How we find out it was wrong         ____`,
    codeNote: 'Fill it in for an AI feature you use every day. The empty lines are usually why it annoys you.',
    docs: ['Citations', 'build-with-claude/citations'],
    quiz: [
      { q: 'Users accept 99% of AI suggestions with one tap. What should you check?', a: ['Nothing, it is a success', 'Whether they read them: slip in cases known to be wrong and count the catches', 'Whether the button should be bigger'], ok: 1, why: 'High acceptance can mean high quality, or that nobody is looking.' },
      { q: 'What is the best thing to show beside an AI answer about a contract?', a: ['The clause it came from', 'A confidence percentage', 'A warning that AI can make mistakes'], ok: 0, why: 'A source lets people check. A standing warning is soon invisible.' },
      { q: 'An answer takes 20 seconds. What helps most?', a: ['A spinner', 'A note saying it can take 20 seconds', 'Showing real progress or the first words as they arrive'], ok: 2, why: 'People wait more easily when they can see it moving and start reading early.' }
    ]
  },
  voice: {
    tier: 2, title: 'Marketing with AI, honestly', blurb: 'More content, still in your voice, and nothing you cannot prove.',
    body: `<p>AI makes average content free. Average content was never worth much, and now everyone has it. What stays scarce is <b>something true that only you know</b>: a customer’s words, your own numbers, a real opinion.</p>
<p>So reverse the usual order. Do not ask for “a post about productivity”. Bring the raw material, such as an interview or a support thread, and ask for help shaping it.</p>
<p>Describe your voice with <b>examples, not adjectives</b>. “Friendly but professional” fits every brand alive. Three passages you love, one you would never publish, and the reason why, will do far more.</p>
<p>Models also write persuasive details that are not true. Before publishing, mark each claim and find its source. No source means cut it, or go and get one.</p>`,
    lab: { type: 'sort', title: 'Would you publish it?', bins: ['Publish', 'Get proof first', 'Cut'],
      intro: 'An AI drafted a launch page for your invoicing app. You know three things: it drafts invoices from emails, a person approves each one, and in your pilot 14 users timed how long an invoice took them, first in their old invoicing tool and then in yours. Judge each line.',
      items: [
        { t: '“Drafts an invoice from the email your client sent.”', ok: 0, why: 'It says what the product does, and it is true.' },
        { t: '“Trusted by thousands of freelancers.”', ok: 2, why: 'You had 14 pilot users. It is invented.' },
        { t: '“Saves you four hours a week.”', ok: 1, why: 'You have the timings. Work out the real number, and say it comes from 14 users.' },
        { t: '“You approve every invoice before it goes out.”', ok: 0, why: 'True, specific, and it answers the first worry people have.' },
        { t: '“This changed my life! — Sarah K., designer”', ok: 2, why: 'An invented customer. In many countries fake testimonials are also illegal.' },
        { t: '“Faster than doing it in a spreadsheet.”', ok: 1, why: 'Plausible, but your users came from another invoicing tool. Nobody timed a spreadsheet. Test it, or leave it out.' }
      ] },
    template: true,
    code: `Voice file: keep it in one place and give it to the model every time

We sound like        3 passages we love, pasted in full
We never sound like  1 passage we would not publish, and why
Words we use         What customers say, in their words
Words we avoid       And what we say instead
Reader               One person, and what they already know
Proof we have        Numbers and quotes, each with its source
If there is no proof Leave a gap and mark it. Never fill it.`,
    codeNote: 'The last line matters most. It gives the model something to do other than invent.',
    docs: ['Build with Claude', 'build-with-claude/overview'],
    quiz: [
      { q: 'You publish ten times more AI articles and traffic is flat. What is the likeliest lesson?', a: ['Publish twenty times more', 'Volume was not the constraint: say something others cannot', 'Use longer articles'], ok: 1, why: 'If anybody could generate it, nobody needs yours.' },
      { q: 'Which gives a model your brand voice best?', a: ['“Bold, human, innovative”', 'Your logo and colours', 'Real passages, with notes on what makes them yours'], ok: 2, why: 'Adjectives are shared by every brand. Examples carry rhythm, vocabulary and attitude.' },
      { q: 'AI wrote 40 ad variants and one is 3% ahead after a day. What do you do?', a: ['Hold it as a candidate and retest it against the current ad', 'Move the whole budget', 'Write 40 more'], ok: 0, why: 'Among 40 noisy results, some will look good by luck.' }
    ]
  },
  value: {
    tier: 3, title: 'Does it pay?', blurb: 'The arithmetic that decides whether an AI feature survives.',
    body: `<p>“It saves ten minutes” is the start of the sum. Four things eat into the saving:</p>
<ul><li><b>Adoption.</b> Time is saved only when people use it.</li>
<li><b>Review.</b> Checking the AI’s work takes time as well.</li>
<li><b>Mistakes.</b> Those that slip through cost far more than the minutes saved.</li>
<li><b>Running cost.</b> Model usage is often the smallest part. Upkeep and support are larger.</li></ul>
<p>Minutes saved are not money until something changes: more customers served, less overtime, a hire you do not need. Say which one, and take a baseline before launch, because you cannot go back for it.</p>
<p>People make mistakes too. Compare the AI with today’s error rate, not with perfection.</p>`,
    lab: { type: 'value' },
    template: true,
    code: `Value case on half a page

Today        ___ tasks a month x ___ minutes x $___ an hour, ___ % with a mistake
With AI      ___ % use it, ___ minutes of review each
Freed time   ___ % goes to something we would pay for
Mistakes     ___ % more or fewer than today x $___ each
Running      $___ a month: usage, upkeep, support
Net          $___ a month    Build cost $___    Pays back in ___ months

The minutes become money by    ____________________
Baseline measured on           ____________________
Number I trust least           ____________________
Stop if, by (date),            ____________________`,
    codeNote: 'Change the number you trust least by half. If the case collapses, measure that number first.',
    docs: ['Pricing', 'about-claude/pricing'],
    quiz: [
      { q: 'A pilot shows a 40% time saving among ten volunteers. What do you expect at full rollout?', a: ['Less: volunteers are keener than average', 'Exactly 40%', 'More, as people learn'], ok: 0, why: 'Volunteers want it to work. Plan with a lower figure and measure.' },
      { q: 'What must you do before launch to be able to prove value afterwards?', a: ['Agree on the target with finance', 'Set up a dashboard for the new tool', 'Measure how things work today'], ok: 2, why: 'Without a baseline, any claim about improvement is a guess.' },
      { q: 'A team saves 200 hours a month and costs do not change. What happened?', a: ['The rollout was too small', 'Nobody decided what to do with the freed time', 'The hours were counted wrongly, by definition'], ok: 1, why: 'Freed time becomes value only through a decision.' }
    ]
  },
  process: {
    tier: 2, title: 'Fix the process, not the step', blurb: 'Find the bottleneck before you automate anything.',
    body: `<p>Work moves only as fast as its slowest step. If you know Lean or the theory of constraints, you know this already. AI projects forget it all the time: they make writing five times faster, and the pile in front of the reviewer grows.</p>
<p>So walk the process first. For each step, note how many a day it can handle, how long work <b>waits</b> before it, and how often something comes back. In most office processes, waiting dwarfs working.</p>
<p>Then ask, in this order: can this step be <b>removed</b>? Can it be <b>simplified</b>? Only then, can it be <b>automated</b>? Automating a pointless approval gives you a faster pointless approval.</p>`,
    lab: { type: 'flow' },
    template: true,
    code: `Process walk: fill in by watching, not by asking

Step | Who | Per day | Wait before | Sent back % | Why it exists
-----|-----|---------|-------------|-------------|--------------
     |     |         |             |             |

Slowest step today             ____
Next slowest once that is fixed ____
Steps nobody could explain     ____   (try removing these first)
Step where judgement matters   ____   (keep a person here)`,
    codeNote: 'Follow one real case from start to finish. Its journey is rarely the one on the official diagram.',
    docs: ['Build with Claude', 'build-with-claude/overview'],
    quiz: [
      { q: 'You triple the speed of a step that was not the bottleneck. What happens to output?', a: ['It triples', 'It rises a little', 'It stays the same'], ok: 2, why: 'Output is set by the slowest step. If the faster step comes before it, the only change is a bigger queue.' },
      { q: 'A form is checked by three people, and the third finds nothing in a year. What first?', a: ['Ask why the third check exists, and consider removing it', 'Automate the third check', 'Add AI to all three'], ok: 0, why: 'The cheapest step is the one you no longer do.' },
      { q: 'Where is a person usually most valuable in an AI-assisted process?', a: ['Copying results between systems', 'Unusual cases and decisions with consequences', 'Checking every output the same way'], ok: 1, why: 'Spend attention where it changes the outcome.' }
    ]
  },
  agile: {
    tier: 2, title: 'Agile when you cannot estimate', blurb: 'Plan AI work with timeboxes, evidence and quality gates.',
    body: `<p>“As a user I want the assistant to answer policy questions correctly.” How many points is that? Nobody knows, because nobody knows whether the model can do it on your data. You find out by trying.</p>
<p>You know spikes and definitions of done. With AI they carry far more of the plan. Three things change.</p>
<ul><li><b>Uncertain work becomes a spike.</b> A fixed time, one question, and an answer that can be “no”.</li>
<li><b>“Done” becomes a score.</b> “At least 90% on our 200 test questions, with no invented prices” replaces a yes-or-no criterion.</li>
<li><b>Improvement is a loop.</b> Read failures, change one thing, measure again. Track the score as you would a burndown.</li></ul>
<p>In the review, show the score and three failures along with the demo. A demo shows the best case. Failures show where you are.</p>`,
    lab: { type: 'sort', title: 'Sort the backlog', bins: ['Spike', 'Story with an eval bar', 'Ordinary story'],
      items: [
        { t: 'Find out whether the model can read our handwritten delivery notes at all.', ok: 0, why: 'One question, unknown answer. Give it three days.' },
        { t: 'Add a “Report a wrong answer” button.', ok: 2, why: 'Known work with a clear finish. Estimate it as usual.' },
        { t: 'Raise correct answers on returns questions from 78% to at least 90%.', ok: 1, why: 'You know it is possible in part. Done is a score on agreed cases.' },
        { t: 'Compare two ways of searching the manuals, and recommend one.', ok: 0, why: 'The output is a decision, so timebox it.' },
        { t: 'Limit refunds to $50 in the refund service.', ok: 2, why: 'A plain rule in code. It works or it does not.' },
        { t: 'Reply drafts follow our tone guide in at least 95 of 100 sampled cases.', ok: 1, why: 'Quality that varies needs a sample and a bar.' }
      ] },
    template: true,
    code: `Definition of done for an AI story

[ ] Test cases agreed with the product owner BEFORE work starts
[ ] Score at or above ____ on ____ cases
[ ] No failures of the kind we never accept: ____________
[ ] Older cases rerun: nothing that worked is now broken
[ ] Ten outputs read by a person who does this job
[ ] Cost and time per task written down
[ ] We know how to switch it off

Spike card
Question ____   Time limit ____   If yes ____   If no ____`,
    codeNote: 'The line about switching it off is the one teams skip and later wish they had.',
    docs: ['Build with Claude', 'build-with-claude/overview'],
    quiz: [
      { q: 'A spike ends with “no, it cannot do this reliably”. How do you report it?', a: ['As a failed sprint', 'Extend it by a week', 'As a result: it saved the cost of building it'], ok: 2, why: 'A spike buys an answer. “No” is an answer.' },
      { q: 'The team has moved from 60% to 82% to 85% to 85.5%. What do you raise in planning?', a: ['Whether 85% is enough with a human check, or a new approach is needed', 'Switching to a larger model', 'Four more sprints of the same'], ok: 0, why: 'A flattening curve means this approach is running out. That calls for a decision.' },
      { q: 'What makes an AI demo in a sprint review honest?', a: ['A script that always works', 'Input from the audience, the current score, and known failures', 'A disclaimer on the last slide'], ok: 1, why: 'People should leave knowing what it does on a normal day.' }
    ]
  },
  rollout: {
    tier: 3, title: 'Getting people to use it', blurb: 'Trust, habits and honest answers about jobs.',
    body: `<p>Licences bought is not adoption. Adoption is people choosing the tool on a busy Tuesday, for real work, without being told.</p>
<ul><li><b>Start with a job people hate.</b> Help with the dull part is welcome. Help with the part they are proud of feels like a threat.</li>
<li><b>Let peers teach.</b> One respected colleague showing a real task beats any launch event.</li>
<li><b>Answer the job question.</b> People are asking whether they will be replaced, aloud or not. Say what you know, what you do not, and when you will know more. Never promise what you cannot keep.</li>
<li><b>Make mistakes reportable.</b> If reporting an AI error leads to blame, you will stop hearing about them.</li></ul>
<p>Measure weekly use for real tasks, and talk to those who stopped. They know what is wrong.</p>`,
    lab: { type: 'write', title: 'Answer the team',
      brief: 'You are rolling out an assistant that drafts replies for a 25-person support team. After the announcement, Dana, the most experienced agent, writes in the team channel: <q>So we train the bot and then we get cut? Also I tried it and it told a customer we do Saturday delivery. We don’t.</q> Fourteen people have reacted. You know that no job cuts are planned this year. You do not know about next year.',
      task: 'Write your reply in the channel.',
      rubric: ['Answers the job question directly, including what you do not know', 'Thanks Dana for the error and says what happens with it', 'Makes no promise beyond what you know', 'Gives Dana or the team real influence over the rollout', 'Sounds like a person and fits in a chat message'] },
    template: true,
    code: `Rollout on one page

Dull job we start with   ____
First five people        ____  (respected, and at least one sceptic)
What we say about jobs   ____  (checked with whoever decides)
Where errors go          ____  and who answers within a day
We expand when           ___ of 5 still use it weekly after a month
We pause when            ____
Talk to people who quit  Date ____`,
    codeNote: 'Include the sceptic. Winning over one honest critic does more than ten fans.',
    docs: ['Build with Claude', 'build-with-claude/overview'],
    quiz: [
      { q: '90% logged in during launch week, 20% are active in week six. What do you do first?', a: ['Send a reminder', 'Talk to people who stopped', 'Make it mandatory'], ok: 1, why: 'The reason they left is the thing to fix.' },
      { q: 'A manager asks for a league table of who uses AI most. What is the risk?', a: ['People will use it to score points, not where it helps', 'It is hard to calculate', 'Nobody would read it'], ok: 0, why: 'A measure used as a target stops telling you the truth.' },
      { q: 'Which person should be in the first group?', a: ['Only enthusiasts', 'Whoever has spare time', 'A respected sceptic, alongside keen users'], ok: 2, why: 'Sceptics find real problems early, and colleagues believe them.' }
    ]
  }
});
LESSONS.discovery.template = true;

// What people already do, and what it turns into. Used by the #skills page.
const SKILLS = [
  { id: 'design', name: 'Design', role: 'builder', did: 'User research, flows, interfaces, usability tests', now: 'You decide how much control people keep, and what they see when the AI is wrong.', lessons: ['aiux', 'prototype'] },
  { id: 'product', name: 'Product management', role: 'builder', did: 'Priorities, scope, requirements, success metrics', now: 'Your acceptance criteria become evals. “Good” becomes a definition anyone can apply.', lessons: ['graders', 'value', 'discovery'] },
  { id: 'marketing', name: 'Marketing', role: 'builder', did: 'Positioning, copy, campaigns, A/B tests', now: 'You hold the voice and the truth of every claim, and you already know how to doubt a test result.', lessons: ['voice', 'noise'] },
  { id: 'agile', name: 'Agile and Scrum', role: 'delivery', did: 'Backlogs, sprints, retrospectives, coaching teams', now: 'Spikes and quality gates replace estimates. Reading failures becomes the team’s retrospective.', lessons: ['agile', 'errors'] },
  { id: 'process', name: 'Process management', role: 'delivery', did: 'Mapping, bottlenecks, Lean, continuous improvement', now: 'You find where AI would speed up the whole and not only one step.', lessons: ['process', 'choose'] },
  { id: 'delivery', name: 'Delivery management', role: 'delivery', did: 'Plans, dependencies, risk, stakeholders, launches', now: 'You take AI from pilot to daily use, with a baseline, an owner and a way to stop.', lessons: ['rollout', 'value', 'security'] }
];
// The role most of the picked skills point to (ties go to the first pick), plus lessons the other skills add.
function mix(ids) {
  const s = ids.map(i => SKILLS.find(x => x.id === i)), n = r => s.filter(x => x.role === r).length;
  const lead = n('builder') === n('delivery') ? s[0].role : n('builder') > n('delivery') ? 'builder' : 'delivery';
  const extrasFor = role => { const have = ROLES.find(r => r.id === role).lessons, out = {}; for (const x of s) for (const l of x.lessons) if (!have.includes(l)) out[l] ||= x.name; return out; };
  return { lead, other: lead === 'builder' ? 'delivery' : 'builder', both: !!(n('builder') && n('delivery')), extrasFor };
}
