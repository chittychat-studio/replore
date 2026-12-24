# Privacy

*Last updated: 24 December 2026 (added: the hosted MCP server for ChatGPT, Claude and other AI apps; Replore is free and open source: the paid plan, its payment checks and the optional Google sign-in are gone; Cloudflare Web Analytics page-view counts are unchanged). Earlier versions are in this file's [history](https://github.com/chittychat-studio/replore/commits/main/PRIVACY.md). This describes how Replore handles data as built. It is not legal advice.*


**Short version:** Replore has no sign-up, no payments and no database, and stores nothing you type. Our host counts page
views with Cloudflare Web Analytics, a cookieless page-view counter that never sees what you type. The people who
make Replore never keep your ideas, searches or plans. Your search words go to GitHub to run the search and, on the
web page only, to an AI provider that checks which results fit. If the AI check fails, we keep only the error type and
time, to fix it.

## What we store about you

Nothing that identifies you. When the daily allowance is switched on (SPEC RS96), our server keeps one number per visitor
per day (how many AI checks you ran), filed under a salted one-way fingerprint of your IP address (for an IPv6 address,
of its first half, the /64 network prefix), never the address itself, and wiped at 00:00 UTC.

## Web page (replore.cardzo.co.in, also replore.pages.dev)

| What | Where it goes | Why |
|---|---|---|
| Your search words (and words taken from a plan you upload) | **GitHub's API** (`api.github.com`), with your IP address | To run the search. The trending carousel and gallery also ask GitHub's API for popular repos (no words from you), at most once per list every 30 minutes. GitHub's handling is covered by the [GitHub Privacy Statement](https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement). |
| Your search words, and the names, descriptions and topics of up to 30 repos found | **Our relevance check** (a small Cloudflare Pages Function) → **Cloudflare Workers AI** (the AI that judges fit, run by Cloudflare, which also hosts this site), or, when that is unavailable or over its daily limit, **Groq** (the same check at another AI provider, on its free or, once the free allowances are used up, its paid service), or **Mistral AI** (only if we switch it on, with its use of requests for training switched off) | To move repos that don't fit what you're building to the end of the list, under "Less likely to fit". The function stores nothing you send. When a check fails, it records only the error type, how long it took and when — never your search words, the repos, your IP address or anything else you typed — so we can fix problems. Workers AI processes the request under [Cloudflare's privacy policy](https://www.cloudflare.com/privacypolicy/); Groq under [its own](https://groq.com/privacy-policy/); Mistral AI, if used, under [its own](https://mistral.ai/terms/). Cloudflare may keep standard request logs under its policy. We keep nothing you type. To avoid re-running the same check, the AI's answer (only which repos don't fit) is cached for an hour, keyed by a one-way fingerprint of the search and the repo list, never the words themselves; for our own built-in example searches, for up to a day. If the check is unavailable, you get the unfiltered keyword results instead. |
| Only when switched on (SPEC RS42): your search words and the same repo names, descriptions and topics | **Cloudflare Workers AI** embedding model (same provider as above), and for the repo index, **Cloudflare Vectorize** (which holds public repo names and descriptions only) | To rank repos by meaning as well as by matching words, and to suggest public repos the keyword search missed. Nothing you type is stored; every suggested repo is checked live on GitHub before it is shown. If this step fails, only an error code and how long it took are logged (SPEC RS42b), never your words. In the plugin this only happens if you add `--semantic`, which sends your project description to Replore's server for this one purpose; that plugin route stays off unless we switch it on separately, and it answers only callers holding Replore's private plugin key. |
| Only when switched on: a daily count of your AI checks (SPEC RS96: 5 a day; an answer served from the cache, as our example searches usually are, costs none) | **Our router** (a Cloudflare Durable Object, run by Cloudflare for us) | To share the free AI allowance so no one visitor uses it all. It stores only a number, filed under a salted one-way fingerprint (SHA-256) of your IP address (an IPv6 address by its /64 network prefix) made with a random value that is replaced every day at 00:00 UTC, when every count is deleted, so fingerprints from different days can't be linked. Your IP address itself, your search words and the repos are never stored. The router also keeps totals per AI provider (how many checks, errors and how much of the day's budget was spent), with nothing about you in them. The reply tells your browser how many AI checks you have left; when they are used up you get the keyword results. |
| Browser signals Cloudflare Turnstile uses to tell people from bots (the bot check is on) | **Cloudflare Turnstile** (`challenges.cloudflare.com`), loaded when you search | To stop automated scripts from using up the shared free AI allowance. It usually needs no click. Our function passes your IP address to Cloudflare's verification service along with the Turnstile token. Cloudflare handles it under its [privacy policy](https://www.cloudflare.com/privacypolicy/). |
| Your IP address and browser details, when the page loads | **Cloudflare Pages** (hosts the page) | To deliver the page. Loading the page doesn't reveal what you search: searches are never put in the page address. (The relevance check in the row above does send your search words to Cloudflare.) Fonts and scripts are served from the same site — no request goes to Google Fonts or any other CDN. |
| The page address (never your searches, which are not in it), the referring site, your browser, operating system and device type, your country, and page-load timings | **Cloudflare Web Analytics**, a cookieless, privacy-first page-view counter run by Cloudflare. Our host (Cloudflare Pages) has it switched on for this site, and the page loads its script from `static.cloudflareinsights.com`, which reports to `cloudflareinsights.com` | So we can see how many people visit and whether the page loads fast. It sets no cookie, stores nothing on your device, does not fingerprint you, never sees what you type or search, and gives us only totals. Cloudflare handles it under its [privacy policy](https://www.cloudflare.com/privacypolicy/) (see also [Cloudflare Web Analytics](https://www.cloudflare.com/web-analytics/)). |
| Your last search, results and filters, a 30-minute copy of the public trending lists, and — only when the AI check's daily allowance is used up — the time it resets | **Your browser only** (local storage on your device) | So a refresh brings your results back, the trending list doesn't re-ask GitHub on every visit, and the page doesn't retry the AI check before it resets. Use the clear button in the search bar, or the Replore logo, to delete it, or clear this site's data in your browser. |
| Which steps of a setup guide you marked complete and the step you were on (SPEC RS104) | **Your browser's local storage** (`replore.pb.<guide>`), never sent to us | So the step cards on `/guides` remember where you are |
| A plan / PRD file you upload | **Stays on your device.** It is read in your browser and never uploaded. Only short feature phrases taken from it are sent to GitHub as searches. | To search per feature. |
| The build-plan prompt, if you click **Open in Claude** or **Open in ChatGPT** | **claude.ai** or **chatgpt.com**, under your own account | You choose to send it. **Copy** keeps it on your clipboard instead. |
| Nothing, unless you click a **Look inside** link in a result card's Details (Diagram, Wiki, Code, and Also: Digest, Edit) | That site opens in a new tab at the repo's public name: **gitdiagram.com**, **gitingest.com**, **deepwiki.com**, **github1s.com** or **github.dev**. It sees the public repo name and your IP address, under its own terms. Replore sends it nothing else, never your search words. | So you can see a repo's structure, get its code as one text file for an AI chat, read AI-written docs about it, or read the code before you pick it. |
| Nothing, unless you open **Is it safe to build on?** on a result card, or pick the **Trust (top 5)** sort (which runs the same check for the top five cards) | The repo's public name goes to **GitHub's API** from your browser (with your IP address) for its community files, latest release and good-first-issue count. The repo's public name and its programming language also go to **our trust check** (a small Cloudflare Pages Function), which asks **OpenSSF Scorecard** (`api.securityscorecards.dev`) and **Google's deps.dev** (`api.deps.dev`, whose vulnerability data comes from **OSV.dev**). Our function does not pass on your IP address and never receives your search words. Answers about a repo are kept in Cloudflare's cache for 24 hours; they hold public repo data only. | To show whether a repo looks safe to build on: security health, known vulnerabilities, an install command and beginner-friendliness. |
| Nothing, unless you click **Add Replore on Google** in the footer | **www.google.com** opens its source preferences page in a new tab, under your own Google account and Google's terms. It sees that you want Replore as a preferred source and your IP address. No Google script runs on Replore's page. | So Google can show you more of Replore in its news results, if you want that. |
| The build-plan prompt, if you click **Open in Gemini** | **Your clipboard**, then **gemini.google.com** opens; nothing is sent unless you paste it there | Gemini has no pre-fill link. |
| What you type in the **Feedback** form (title, type, message, and your email only if you add it), when you press **Send** | **Web3Forms** (`api.web3forms.com`, an email-forwarding service, with your IP address) → **hello@cardzo.co.in**. Web3Forms handles it under its own terms. If sending fails, the form offers your own email app instead. | So you can report bugs and suggest improvements, and so we can reply if you leave an address. |

Apart from Cloudflare Web Analytics' cookieless page-view count (row above), the page has no other analytics and no tracking
pixels, ads or cookies.

## Hosted MCP server (`replore.cardzo.co.in/mcp`, SPEC RS105)

For people who add Replore to ChatGPT, Claude, Antigravity or another AI app by its web address.

- When your AI uses Replore, it sends us the short search words it wrote, or the names of the repos to check. It does not send
  us your conversation, your name or your account, and there is no sign-in.
- **Search words** go from our server (a Cloudflare Pages Function) to **GitHub's API**, without your IP address. GitHub's
  answer is kept in Cloudflare's cache for up to one hour, filed under the search words, so the same search is quicker; it is
  not linked to you.
- **Repo names** go to **GitHub's API**, **OpenSSF Scorecard** and **deps.dev** (vulnerability data from **OSV.dev**).
- We keep no log of searches or answers. If something breaks, we log only the type of error. To slow down floods of requests, the
  server holds the sender's IP address in memory for about a minute; it is never written down. Cloudflare may keep standard
  request logs under its [privacy policy](https://www.cloudflare.com/privacypolicy/).
- Your AI app and its provider handle your conversation under **their own** terms.

## Plugin, MCP server and script (on your computer)

- Everything runs on your own computer. Your search words go to **GitHub's API** (as above). Nothing is sent to us.
- **Safe to build on? (only when you ask for it).** If you or your agent run the trust check (`scripts/trust.py`,
  `scout.py --trust`, or the MCP tool `check_repos`), your computer sends the public names of up to 5 repos (and
  their programming language) to **GitHub's API**, **OpenSSF Scorecard** (`api.securityscorecards.dev`) and **Google's
  deps.dev** (`api.deps.dev`, vulnerability data from **OSV.dev**), with your IP address, under their own terms. Never
  your search words. `GITHUB_TOKEN`, if set, goes to GitHub only.
- Your AI agent and its AI provider (for example Anthropic, OpenAI or Google) process your conversation under
  **their own** terms. That is between you and them; Replore doesn't receive it.
- If you set `GITHUB_TOKEN`, it is sent only to GitHub and is never printed or logged.
- **Server key (only if you were given one).** If you set `REPLORE_PLUGIN_KEY` and ask for meaning ranking (`--semantic`, or
  `semantic` in the MCP tool), the key is sent, with your project description, only to Replore's own function
  (`replore.cardzo.co.in`), never to any other host and never through a redirect. We never store it and never log it; a
  refused check is logged as a code only.
- **Optional security log (Claude Code plugin only) — off by default.** Nothing from your prompts is stored unless
  you turn this on. If you set the environment variable `REPLORE_SECURITY_LOG` (to `1` for the default location, or
  to a file path), a safety hook checks each prompt you send in Claude Code while the plugin is enabled; when one
  matches a prompt-injection or harmful-request pattern, it writes one line — time, session id, which pattern
  matched, and the **first 200 characters** of that prompt — to `~/.replore/security.log` (or your path) **on your
  computer**. It is never sent anywhere. Unset the variable to stop; delete the file at any time. This log is an
  audit trail, not a protection: Replore's safety rules work the same whether it is on or off. The MCP server and
  the script never write it. While the variable is unset, the hook is a no-op: it starts, exits at once and does not
  read your prompt. It runs as `python3`; on Windows without `python3` it does not start at all (nothing is logged),
  and you can change the installed hook's `"command"` to `python` in its `hooks/hooks.json` if you want the log.

## Questions

Open an issue at [github.com/chittychat-studio/replore/issues](https://github.com/chittychat-studio/replore/issues).
If anything here changes, this page changes in the same release, with a new date.

**Saved on your device (SPEC RS43).** The web page keeps your last 10 searches and their results in your own browser's storage for one hour, so repeating a search is instant and uses no GitHub or AI calls. This never leaves your device. A "Search again" link always runs a fresh search.
