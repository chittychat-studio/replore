# Replore walkthrough (home page video)

33 s, 1680x848, 30 fps, silent by design, and it repeats without a join. It is only the product window: Leo and the lines beside him are part of the
home page (`LINES` in `web/homepage.js` changes the line at the times below). No voice, music or effects.
One viewer, one idea: "an invoicing app with Stripe payments and login" goes from a sentence to a plan in their own AI.

| Time | Line | What the real screen does |
| --- | --- | --- |
| 0 to 4.7 | Say what you want to build | The sentence is typed, Find code is pressed |
| 4.7 to 9.1 | Leo finds free code that fits | The results: inkvoice as the starting point |
| 9.2 to 13.3 | He reads the licence for you | Close on the licence line |
| 13.4 to 18.3 | Fill in the parts you still need | Login tab, flask-login added |
| 18.5 to 25.5 | Send the plan to your own AI | The plan bar, the prompt, Open in Claude |
| 25.7 to 29.8 | Set it up with free guides | The Stripe guide |
| 30 to 33, then back to the search box | Or start from a finished design | Twelve of the templates |

Every screen is a capture of the page (24 Dec 2026, real GitHub results). Added: the camera, the pointer, the lines. To renew it,
recapture `assets/ui/` with the same names. Render: `npx hyperframes render`, then the web copies in `web/tour.*`.
