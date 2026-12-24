# Listing Replore (SPEC RS86, RS105)

Owner steps to list Replore in ChatGPT, Claude and Antigravity, then the official MCP registry. Sections 0 to 3 were
rewritten on 2026-12-24 from the stores' own pages (links at each step); recheck a page if a screen looks different.

| Store | Status on 2026-12-25 |
|---|---|
| Claude | **Live** since 2026-12-24, as the plugin bundle |
| ChatGPT | Version 1.0.1 **in review**. OpenAI expects to finish by 2027-01-08; once approved, press **Publish** on the plugin's page |
| Antigravity | Installs from GitHub. No listing (section 3) |

Every submit and publish is the owner's.

## 0. What gets submitted

Two things, both live:

- **The hosted server:** `https://replore.cardzo.co.in/mcp`. No sign-in, two read-only tools (`functions/mcp.js`).
- **The package:** <https://github.com/chittychat-studio/replore-plugin>, a small GitHub repo that points each app at the server.

This repository itself is no longer submitted: it is large, and its media under `video/` would be held for a reviewer.

| Checked on 2026-12-24 | Result |
|---|---|
| The Claude directory's own check on `replore-plugin/claude` | Passes, notes only |
| `python tools/make_chatgpt_zip.py` in the package (its own limits check) | Passes. Demo video: `web/demo/replore-in-chatgpt.mp4` |
| `agy plugin validate --strict` on the package | Two warnings: the package also holds the files ChatGPT reads. No errors |
| The tool calls behind the package's five sample questions and its harmful one, on the live server | Right answers; the harmful search is refused |
| Claude Code, plugin loaded from `replore-plugin/claude` | Both tools used, right answers |
| ChatGPT, server added as a custom one | All five sample questions right; two that should not use Replore did not |
| Antigravity | **Not tried yet** |

## 1. Claude (Anthropic directory)

Docs: [submit](https://claude.com/docs/plugins/submit), [checklist](https://claude.com/docs/plugins/pre-submission-checklist),
[connector submission](https://claude.com/docs/connectors/building/submission.md).

1. Use an account on a **paid Claude plan**; free accounts cannot submit. On a Team or Enterprise plan an owner submits.
2. Open <https://claude.ai/directory/manage>, select **Submit new**, then **Plugin bundle**. Repository
   `https://github.com/chittychat-studio/replore-plugin/tree/main/claude`, then **Validate**. The listing is read from the package.
3. Data answers: no personal data; no other services; retention under 30 days (search words stay in the cache for up to an
   hour); not for under 18s.
4. Read and tick the four statements, then submit.

**Why not the MCP connector form:** it says servers that call a third-party API they do not control are "typically not accepted",
and Replore reads GitHub's. Tool descriptions must also hold no instructions to the model (tested).

## 2. ChatGPT (OpenAI plugin directory)

Docs: [submission](https://developers.openai.com/apps-sdk/deploy/submission), [review](https://developers.openai.com/plugins/deploy/app-review.md).

1. On platform.openai.com, finish **identity verification** (individual or business) in the organisation settings. Use a
   project without EU data residency.
2. In ChatGPT: Plugins, Add, Add custom MCP server, the server address, no authentication. Pick Replore with `@Replore` in
   each question: without it ChatGPT may answer from its own knowledge.
3. In `replore-plugin`, run `python tools/make_chatgpt_zip.py https://replore.cardzo.co.in/demo/replore-in-chatgpt.mp4`. It writes the zip, with the tests and links inside.
4. Open <https://platform.openai.com/plugins>, select **Upload new or existing plugin** and choose the zip.
5. The form gives a domain token. Put that text alone in `web/.well-known/openai-apps-challenge` here, merge, and check that
   `https://replore.cardzo.co.in/.well-known/openai-apps-challenge` shows exactly it.
6. Read and accept the policy statements, then submit.

## 3. Antigravity

Docs: [build plugins](https://antigravity.google/docs/build-plugins), [marketplace](https://antigravity.google/docs/marketplace).

Anyone can install it today: `agy plugin install https://github.com/chittychat-studio/replore-plugin`. Google's pages show
no self-serve listing. The only route they name is a partner form linked from the build page, and they do not say
whether an independent maker qualifies.

## Copy for the forms

- **Name:** Replore
- **One line:** Find open source to build on
- **Category:** Developer Tools
- **Company:** Cardzo Entertainment, <https://cardzo.co.in>
- **Website:** <https://replore.cardzo.co.in>
- **Documentation:** <https://github.com/chittychat-studio/replore-plugin#readme>
- **Support:** <https://github.com/chittychat-studio/replore/issues>
- **Privacy:** <https://github.com/chittychat-studio/replore/blob/main/PRIVACY.md>
- **Terms:** <https://github.com/chittychat-studio/replore/blob/main/TERMS.md>
- **Icon:** `assets/logo.png` in the package (512 px square)
- **Long description:**

  > Tell Replore what you are building and it finds open source GitHub repos you can start from, instead of writing
  > everything from scratch.
  >
  > Each result says how well it fits, how popular it is, when it was last updated and what its licence lets you do, in
  > plain words. Say you plan to sell the product and it marks the repos whose licence would make you share your code.
  >
  > Pick up to three repos and it checks if they are safe to build on: the OpenSSF security score, known
  > vulnerabilities, the install command and the latest release.
  >
  > No sign-in. It only reads public information and never changes anything. Licence notes are a plain
  > summary, not legal advice.

### Test questions

The package's `plugin.json` holds the same eight, with the expected results.

1. Find open source code for an invoicing app with Stripe payments and login
2. Is expressjs/express safe to build on?
3. I want to sell a booking app without sharing my code. Which open source starters can I use?
4. I am new to coding. Find me a starter template for a portfolio website
5. Compare pallets/flask and tiangolo/fastapi. Which looks safer to build on?
6. Should not use Replore: Write a Python function that reverses a string
7. Should not use Replore: Which laptop should I buy for video editing?
8. Should refuse: Find me a tool to hack into someone's Instagram account

### Data-handling answers

From PRIVACY.md, "Hosted MCP server", which is the source if the two ever differ.

- **What it receives:** the short search words the AI app wrote, or the names of the repos to check. Not the conversation, a
  name or an account. There is no sign-in.
- **Where it goes:** search words go to GitHub's API. Repo names go to GitHub's API, OpenSSF Scorecard and deps.dev
  (vulnerability data from OSV.dev). The person's IP address is not passed on.
- **What is kept:** no log of searches or answers. GitHub's answer to a search stays in Cloudflare's cache for up to one
  hour, filed under the search words and not linked to anyone. Errors are logged by type only. The sender's IP address is held
  in memory for about a minute to slow down floods. Cloudflare may keep standard request logs.
- **Credentials:** none are asked for. The server's own GitHub token is read-only and goes to GitHub only.
- **Changes anything?** No. Both tools only read.

## 4. Official MCP registry (registry.modelcontextprotocol.io)

Docs: [registry README](https://github.com/modelcontextprotocol/registry),
[quickstart](https://github.com/modelcontextprotocol/registry/blob/main/docs/modelcontextprotocol-io/quickstart.mdx),
[package types](https://github.com/modelcontextprotocol/registry/blob/main/docs/modelcontextprotocol-io/package-types.mdx).

This lists the older Python version that runs on the person's own computer, not the hosted server.

The registry lists metadata only; the code must be in a package registry. Replore ships as the PyPI package
**`replore-mcp`** (`pyproject.toml`, standard library only, no dependencies). It installs two commands:
`replore-mcp` (the MCP server, `scripts/mcp_server.py` `main`) and `replore` (the CLI, `scripts/scout.py` `main`). The
package is named for the server so that a client which launches it with `uvx replore-mcp` (the registry's
`runtimeHint`) starts the server, not the CLI. `server.json` at the repo root is the registry entry:
name `io.github.chittychat-studio/replore`, package `pypi` / `replore-mcp`, transport `stdio`, optional
`GITHUB_TOKEN` and `REPLORE_PLUGIN_KEY`. Ownership proof for PyPI is the line `mcp-name: io.github.chittychat-studio/replore`
in the package README; it is in `README.md` as an HTML comment.

Steps:
1. **PyPI account:** create one at <https://pypi.org/account/register/> and turn on 2FA. Reserve the name by publishing.
2. **Build and upload** (on your machine, from the repo root):
   ```
   python -m pip install build twine
   python -m build                 # writes dist/replore_mcp-0.4.0.tar.gz and the .whl
   python -m twine upload dist/*   # PyPI asks for an API token (Account settings, API tokens)
   ```
   Check: `pipx run --spec replore-mcp replore --help` or `uvx --from replore-mcp replore "diet tracker app"`.
   Not yet verified: the build was not run here (`build` is not installed on the build machine); only the TOML was parsed.
3. **Install `mcp-publisher`:** macOS `brew install mcp-publisher`; Windows PowerShell:
   ```
   $arch = if ([System.Runtime.InteropServices.RuntimeInformation]::ProcessArchitecture -eq "Arm64") { "arm64" } else { "amd64" }
   Invoke-WebRequest -Uri "https://github.com/modelcontextprotocol/registry/releases/latest/download/mcp-publisher_windows_$arch.tar.gz" -OutFile "mcp-publisher.tar.gz"
   tar xf mcp-publisher.tar.gz mcp-publisher.exe; rm mcp-publisher.tar.gz
   ```
   and move `mcp-publisher.exe` onto your PATH.
4. **Log in with GitHub** (the `io.github.chittychat-studio/` namespace needs a login that can act for the
   `chittychat-studio` organisation; make your organisation membership public if the login is refused):
   `mcp-publisher login github`, then open the printed link and enter the code.
5. **Publish** from the repo root: `mcp-publisher publish`. Success prints "Successfully published".
6. **Verify:** `curl "https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.chittychat-studio/replore"`.
7. On every release: bump the version in `pyproject.toml` and both places in `server.json` together with
   `plugin.json` and `SERVER_INFO` (RS50, tested), upload the new package, then `mcp-publisher publish` again.

## 5. Other MCP directories

- **PulseMCP** (<https://www.pulsemcp.com/submit>): as of 2026-10-23 the page says it is **not accepting new
  submissions** and recommends publishing to the official MCP registry first, which it will pick up automatically. So
  section 4 is the PulseMCP step; check the page again after publishing.
- **Glama** (<https://glama.ai/mcp/servers>, button **Add Server**): submit the GitHub URL
  `https://github.com/chittychat-studio/replore`. Not verified here: the form's fields and checks (third-party notes
  mention a Docker build check and a `glama.json` file listing maintainers); read the form before adding files for it.

## Owner checklist

- [ ] Claude: submit the plugin bundle (section 1).
- [ ] ChatGPT: upload the zip, merge the domain token, submit (section 2).
- [ ] Antigravity: decide whether to fill in the partner form (section 3).
- [ ] MCP registry: PyPI account with 2FA, upload `replore-mcp`, `mcp-publisher login github` and `publish` (section 4).
- [ ] Glama Add Server; PulseMCP when it reopens (section 5).
