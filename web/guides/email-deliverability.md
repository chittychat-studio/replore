# Send email from your own domain that lands in the inbox

About 45 minutes, plus up to a day for DNS. Free for small volumes (Resend and Postmark both
have a free tier; check their pricing pages for current limits). You need your own domain with access to its DNS
(see the custom domain guide) and your app able to call an HTTP API.

What you end up with: your app sending sign-up, receipt and password-reset emails from `hello@mail.myapp.com`, with
SPF, DKIM and DMARC set so Gmail, Outlook and Yahoo trust them, and a way to see what bounced.

---

## 1. Pick a sending service

- **Resend**: simple API, good for developers, fine for transactional email.
- **Postmark**: very good inbox placement, keeps transactional and marketing mail on separate streams.
- **Amazon SES**: cheapest at volume, more setup (it starts you in a sandbox you must ask to leave).

Use one for transactional email (receipts, resets, sign-in links). Send newsletters from a separate service or
stream, so a spam complaint about a newsletter can't block password resets.

Don't send from your personal Gmail or your host's built-in mail function; they are not made for this and land in
spam.

## 2. Use a subdomain for sending

Send from a subdomain such as `mail.myapp.com` (the address people see can still be `hello@mail.myapp.com`, or
`hello@myapp.com` with the subdomain as the technical sender, depending on the service). It keeps your app's sending
reputation apart from your normal mailbox, and a mistake in these records can't break the mail you receive.

## 3. Add the domain and its DNS records

1. In the service: **Domains, Add domain**, `mail.myapp.com`, pick the region nearest your users.
2. It shows a few DNS records. In your DNS (for example Cloudflare **DNS, Records**) add each one exactly as shown,
   with the proxy cloud **grey (DNS only)**:
   - **DKIM**: a `TXT` or `CNAME` record such as `resend._domainkey.mail`. It signs every email so receivers know it
     really came from you.
   - **SPF**: a `TXT` record starting `v=spf1`, and often an `MX` record on a bounce subdomain. It lists who may send
     for that name.
   - Only **one** SPF record per name. If one already exists, merge the `include:` parts into it instead of adding a
     second.
3. Back in the service, **Verify**. It can take a few minutes, sometimes hours.

## 4. DMARC

DMARC tells receivers what to do with mail that fails the checks, and sends you reports. Gmail and Yahoo require it
for anyone sending in bulk, and it helps everyone else.

1. Add a `TXT` record on `_dmarc.myapp.com` (the main domain covers subdomains):
   `v=DMARC1; p=none; rua=mailto:dmarc@myapp.com`
2. `p=none` only watches. After two to four weeks of reports showing your mail passes, change it to
   `p=quarantine`, and later `p=reject`.
3. The reports are XML and hard to read. A free DMARC report service (several have free tiers) turns them into a
   dashboard; point `rua` at the address it gives you.

## 5. Send your first email

1. Create an **API key** in the service with **sending access only**, and store it as a host secret.
2. From your server, call the service's send endpoint with `from`, `to`, `subject`, and both an `html` and a plain
   `text` version.
3. Use a real **from name** and an address that can receive replies (or set `reply_to` to one that can).
   `noreply@` makes people mark mail as spam when they can't answer it.
4. Send yourself a test at Gmail and at Outlook. In Gmail, **Show original** should say **PASS** for SPF, DKIM and
   DMARC.

## 6. Keep it landing in the inbox

- **Bounces and complaints**: turn on the service's webhook for bounces and spam complaints, and stop emailing those
  addresses. Most services suppress them for you; check it is on.
- **Only email people who asked**: sign-up, receipts and resets are fine. For anything marketing, get explicit
  consent and put an **unsubscribe** link in every email (Gmail and Yahoo also want one-click unsubscribe headers
  for bulk mail; most services add them).
- **Content**: a clear subject, your app's name, no link shorteners, no image-only emails, and links to your own
  domain.
- **Volume**: on a new domain, start small and grow. Sending thousands on day one looks like spam.
- **Sign-in links and codes**: make them expire (15 minutes is common) and work once.

## 7. Check before launch

- [ ] Domain verified in the service; SPF and DKIM show as passing
- [ ] DMARC record live with `p=none`, reports arriving, a date in your calendar to tighten it
- [ ] Test emails land in the inbox (not spam or Promotions) at Gmail and Outlook
- [ ] "Show original" says PASS for SPF, DKIM and DMARC
- [ ] API key is send-only and stored as a host secret
- [ ] Bounce and complaint handling on; unsubscribe link in anything that isn't transactional
- [ ] A real reply address, and someone reads it
