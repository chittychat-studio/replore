# Replore walkthrough (home page video)

30.5 s, 30 fps, silent by design, and it repeats without a join. Three cuts from one script: `index.html` (1980x762, the full
desktop width), `mid.html` (1920x1008, laptops and tablets) and `phone.html` (936x1224, the phone screens). It is made on the page's own backdrop (`#121c22`), so the page shows no video edge. Leo and the line above are
part of the page (`LINES` in `web/homepage.js` changes the line at the times below). No voice, music or effects.
One viewer, one idea: "an invoicing app with Stripe payments and login" goes from a sentence to a plan in their own AI.

| Time | Line | What the film shows |
| --- | --- | --- |
| 0 to 4 | Leo finds free code that fits | The starting point he picks: inkvoice |
| 4 to 8.6 | He reads the licence for you | The licence on the card, and what it means |
| 8.6 to 13.6 | Fill in the parts you still need | The Login tab, flask-login added |
| 13.6 to 18.6 | Send the plan to your own AI | The prompt, Open in Claude |
| 18.6 to 23 | Set it up with free guides | The Stripe guide (phones: the list of guides) |
| 23 to 27 | Or start from a finished design | Six of the templates (eight on the desktop) |
| 27 to 30.5 | Now say what you want to build | The sentence is typed again, and the first card returns |

Rules: a piece is always whole and inside the frame; the search bar stays from start to end, 20 units (phone 18) from each side, which is what
`.tour-cut` in `web/site.css` counts on. Every piece is a picture of the real page (24 Dec 2026, real GitHub results), some with fewer rows;
the pointer, the typing and the two outlines are added. To renew it, replace `assets/pieces/` (w- desktop, d- laptop, m- phone) and keep the sizes in
`assets/walkthrough.js`. Render: `npx hyperframes render`, and again with `-c mid.html` and `-c phone.html`, then the web copies `web/tour*.mp4` and `web/tour*.webp`.
