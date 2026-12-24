# Fieldwork

A hands-on course in building with AI. Learners pick a role, say where they are starting from, and get a path of short lessons built around interactive labs, ending in a capstone.

Independent project. Not affiliated with or endorsed by Anthropic.

## Run it

No build step and no dependencies.

    python3 -m http.server 8000     # then open http://localhost:8000
    node test/check.mjs             # checks content, path rules and lab maths

Any static host works.

## How it fits together

| File | What it holds |
|---|---|
| `js/content.js` | Roles, placement questions, 12 lessons, 4 capstones. Edit this to change the course. |
| `js/labs.js` | The labs: sampling, attention, cache cost, agent loop, sorting, judge bias, eval noise, graded writing |
| `js/app.js` | Path rules, pages, saved progress |

**Path rules.** Lessons have a tier from 1 to 3. A lesson is required if its tier is at or above the learner's level, if the role depends on it (`focus`), or if the learner missed its placement question. Otherwise it is optional.

**Progress** is saved in the browser. When the site is hosted as a claude.ai artifact, it is also saved privately per person, and Claude can answer questions and grade written work. On other hosts those buttons are hidden and learners mark themselves against the rubric.

## Keeping it current

These facts will go stale. All are in `js/content.js` or `js/labs.js`:

- Roles, listing counts and posting links: Anthropic's public job board, read 24 December 2026
- Prices in the cache lab, model names and SDK calls in the code samples: December 2026
