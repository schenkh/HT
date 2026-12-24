# Fieldwork

A hands-on course in building with AI. Learners pick a role, or tick the skills they already have, say where they are starting from, and get a path of short lessons built around interactive labs, ending in a capstone.

Independent project. Not affiliated with or endorsed by Anthropic.

## Run it

The site itself has no build step:

    python3 -m http.server 8000     # then open http://localhost:8000

To let Claude grade written work and answer questions, use the server instead. It keeps your API key off the page.

    cd server && npm install
    ANTHROPIC_API_KEY=... npm start     # then open http://localhost:8080

Or build the `Dockerfile` and run it on any container host.

| Setting | Default | Meaning |
|---|---|---|
| `ANTHROPIC_API_KEY` | none | Without it the site works and feedback buttons are hidden |
| `COACH_PER_DAY` | 200 | Feedback requests a day for the whole site |
| `COACH_PER_VISITOR` | 20 | Feedback requests a day per IP address |
| `TRUST_PROXY` | off | Set to `1` only behind a proxy that adds `X-Forwarded-For` |
| `COACH_MODEL` | `claude-opus-5-6` | |

Limits live in memory, so run one instance; a restart resets them. Also set a monthly spend limit in the Claude Console. Visitors can only submit an exercise id and their text, never a prompt of their own.

## Free hosting

GitHub Pages serves the site straight from a branch, with no key and no feedback from Claude. `.nojekyll` tells it to publish the files as they are.

## Test it

    node test/check.mjs         # content, path rules, lab maths
    node test/server.mjs        # server, against a stand-in for the API
    python3 test/project.py     # each project stage fails when empty, passes when solved

## How it fits together

| File | What it holds |
|---|---|
| `js/content.js` | Four engineering roles with capstones, 12 lessons |
| `js/business.js` | Product Builder and Delivery Lead roles, 7 lessons, the competency map (an eighth lesson is in `js/work.js`) |
| `js/work.js` | For non-coders: checks that let experience shorten a path, worksheets, strong sample answers, job titles, interview questions |
| `js/cases.js` | The mystery that opens each lesson, its three quick questions, and the AI placement questions |
| `js/scenes.js` | Every picture, drawn in code: 20 case scenes, two workshop scenes, six characters |
| `js/project.js`, `projects/claims/` | The six-stage field project on the Forward Deployed Engineer path |
| `js/coach.js` | Prompts for feedback, shared by page and server |
| `server/` | Serves the site and calls Claude |
| `js/labs.js` | The labs: sampling, attention, cache cost, agent loop, sorting, judge bias, eval noise, graded writing, business value, bottlenecks |
| `js/app.js` | Path rules, pages, saved progress |

**Path rules.** Lessons have a tier from 1 to 3. A lesson is required if its tier is at or above the learner's level, if the role depends on it (`focus`), or if the learner missed its placement question. Otherwise it is optional.

**Progress** is saved in the browser. When the site is hosted as a claude.ai artifact, it is also saved privately per person, and Claude can answer questions and grade written work. With the server above, Claude's feedback works anywhere. Without either, learners mark themselves against the rubric. There are no accounts outside claude.ai, so progress stays in one browser.

## Keeping it current

These facts will go stale. They are in `js/content.js`, `js/business.js` and `js/labs.js`:

- Roles, listing counts and posting links: Anthropic's public job board, read 24 December 2026
- Prices in the cache lab, model names and SDK calls in the code samples: December 2026

The reference solutions in `test/solutions/` are visible to anyone who can read this repository.

Lesson times are estimates, set in `js/work.js`. The job title guide is a general one, not drawn from data. “Report a problem” opens a public GitHub issue here.

## Workshops

`workshops/` holds one file per topic, in up to three languages. See `workshops/README.md`.
