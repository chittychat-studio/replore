# Launch admin: the legal pages, search and monitoring

About two hours, all of it free. You need your site live on its own domain. This is a
practical checklist, not legal advice: if you handle health, money, children's data or sell to businesses under
contract, have a lawyer read your pages.

What you end up with: a privacy policy and terms that match what your app really does, a cookie setup that is legal
where your users are, your site in Google and Bing, and an alert when it goes down.

---

## 1. List what you collect

Before writing any policy, write down the facts. Everything else follows from this list.

- What personal data: email, name, Google profile, payment details (held by Stripe, not you), IP addresses in
  logs, anything users type or upload.
- Why you need each one, and how long you keep it.
- Who else gets it: your host, database, email service, payment provider, analytics, error tracking, any AI API
  (say whether they may train on it).
- Where those services store it (country), and whether you use cookies or local storage, and for what.

## 2. Privacy policy

1. Put it at `/privacy` and link it from every page's footer and from the sign-up screen.
2. Say, in plain words: who you are and how to contact you; what you collect and why (from step 1); who you share it
   with; how long you keep it; how people can see, export or delete their data; and the date of the last change.
3. If you have users in the EU or UK (GDPR), also give the legal basis for each use (usually "contract" for running
   the service, "consent" for marketing), say people can complain to their data protection authority, and mention
   transfers outside the EU if your services are elsewhere.
4. If you have users in California and are big enough to fall under its law, add their rights too. Other places
   (India's DPDP Act, Brazil's LGPD and others) have similar rules; the same honest list covers most of them.
5. A generator (several are free) is a fine starting point, but edit it to match step 1. A policy that claims things
   you don't do is worse than a short true one.

## 3. Terms of service

At `/terms`, linked from the footer and checkout:
- What the service is, who may use it, and the rules (no abuse, no illegal use).
- Payments, renewals, cancellation and your refund rule (the same one as on your pricing page).
- Who owns what: users keep their content; you may use it only to run the service.
- That you may suspend accounts that break the rules, the limits of your liability, and which country's law applies.
- How you will tell people about changes.

## 4. Cookies and tracking

- Cookies or storage that the app **needs** to work (sign-in session, cart, a saved setting) need no banner.
- **Analytics and ads** cookies need consent first in the EU and UK. Simplest path: use a privacy-friendly analytics
  tool that sets no cookies (Cloudflare Web Analytics is free; Plausible and others are paid), and you may not need
  a banner at all. Check the tool's own guidance for your users' countries.
- If you do use Google Analytics or ad pixels, add a real consent banner that blocks them until people say yes, with
  "Reject" as easy as "Accept".
- Whatever you choose, describe it in the privacy policy.

## 5. Get found: Google and Bing

1. **Google Search Console** (search.google.com/search-console), **Add property**, **Domain**, `myapp.com`. It gives
   you a `TXT` record; add it in your DNS and **Verify**.
2. **Sitemap**: publish `/sitemap.xml` listing your public pages (most frameworks can generate one), then in Search
   Console **Sitemaps**, submit it.
3. **robots.txt** at `/robots.txt`: allow your public pages, block private ones (`Disallow: /app/`,
   `Disallow: /api/`), and add `Sitemap: https://myapp.com/sitemap.xml`. Don't block everything by mistake: a
   leftover `Disallow: /` from staging keeps you out of Google.
4. **Bing Webmaster Tools** (bing.com/webmasters): **Import from Google Search Console** copies it all in one click.
   Bing also feeds DuckDuckGo and others.
5. Each page needs a unique `<title>`, a `<meta name="description">`, and one `<h1>`. Add Open Graph tags
   (`og:title`, `og:description`, `og:image` at 1200x630) so links look good when shared.
6. Expect days to weeks before pages show up. **URL Inspection, Request indexing** speeds up the home page.

## 6. Know when it breaks

1. **Uptime check**: a free monitor (UptimeRobot, Better Stack, Cloudflare health checks on paid plans) that loads
   your home page and one key API every few minutes and emails or messages you when it fails. Point it at a page
   that touches your database, not just a static page.
2. **Error tracking**: Sentry (free tier) or your host's logs, so you see errors users hit. Turn off sending personal
   data in its settings, and list it in your privacy policy.
3. **A status page** is optional at first; a pinned post or a line on your site works.
4. Set **billing alerts** at your host, database and any paid API, so a bug or abuse can't run up a surprise bill.

## 7. The boring but important bits

- A **contact** route that works: a support email someone reads, shown in the footer.
- **Backups**: know how to restore your database, and try it once.
- **Accounts**: turn on two-factor sign-in for your registrar, host, DNS, Stripe, email service, GitHub and Google.
  Losing one of these is losing the business.
- Write down where every account, domain and key lives, and keep that note somewhere safe outside your laptop.

## 8. Launch day checklist

- [ ] `/privacy` and `/terms` live, linked from the footer, sign-up and checkout, and true to step 1
- [ ] Cookie setup decided; a banner only if you use tracking that needs one
- [ ] Search Console and Bing verified, sitemap submitted, robots.txt checked
- [ ] Titles, descriptions and share images on every public page
- [ ] Uptime monitor and error tracking on, with alerts reaching your phone
- [ ] Billing alerts set; two-factor on every account; a restore tested
- [ ] Support email answered within a day
