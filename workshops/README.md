# Adding or changing a workshop

One file is one topic. It produces four pages in every language it contains:

| Page | Address | For |
|---|---|---|
| Free taster | `#taster-case-en` | Anyone; five minutes, leads to the sales page (needs `taster` and `tasterKey`) |
| Sales page | `#workshop-case-en` | People deciding whether to join |
| Workbook | `#room-case-en` | Participants, during the session |
| Host guide | `#guide-case-en` | You: what to say, what to watch for |

## To open booking

In the topic file, set `start` (with its UTC offset) and `signup` (an https payment link) for a language, and fill in `host` (name, then two sentences). Yellow marks disappear as you fill things in. Booking needs both a date and a link. Each language has its own session.

## To add a topic

1. Copy `case-study.js`, and change `.case` near the top to a new short name, letters only.
2. Rewrite the text. Delete any language you will not run; it will not be offered.
3. Add a `<script>` line for it in `index.html`, next to the other one.
4. Run `node test/check.mjs`.

Steps can come in any order and number. Each has `kind`, `min`, `name`, `about`, and a `guide` with `say` and `watch`. Add `fields` to any of them for places to write.

| Kind | What participants get | Needs |
|---|---|---|
| `notes` | A short list and places to write | `intro`, `list` |
| `judge` | Pass-or-fail exercise with a reveal | `intro`, `policy`, `cases`, `reveal`, `whys` (a reason per reply), and `key` at the top |
| `write` | A brief and sections to fill in; becomes their finished page | `title`, `brief`, `ask`, `target`, `sections` |
| `review` | Partner checklist and a sample answer | `criteria`, `phrases`, `sample` |
| `talk` | Questions to practise aloud | `opening`, `questions` |
| `break` | Nothing | |

Everything here is public, the host guide included.

Do not show the solution to the writing exercise on the sales page: `paper` and `after` should use a different example.
