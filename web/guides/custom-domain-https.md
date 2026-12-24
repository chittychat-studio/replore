# Put your app on your own domain, with HTTPS

About 30 minutes of work, then up to a day of waiting for DNS. Costs only the domain itself
(usually 10 to 20 USD a year for a .com). You need your app already deployed on Cloudflare Pages, Vercel or Netlify,
and a card to buy the domain.

What you end up with: `myapp.com` and `www.myapp.com` both serving your app over HTTPS, one of them redirecting to
the other, the free `.pages.dev` / `.vercel.app` / `.netlify.app` address pointing at the real one, and renewal that
can't lapse by accident.

---

## 1. Pick and buy the domain

1. Choose a name that is short, easy to spell when said out loud, and has no hyphens. Check it is not a trademark
   someone else uses (search the name plus "trademark", and your country's trademark register).
2. Buy it at a registrar that sells at cost or close to it and includes **WHOIS privacy** for free: Cloudflare
   Registrar, Porkbun and Namecheap all do. Avoid "first year 1 USD" offers: compare the **renewal** price, which is
   what you pay every year after.
3. Cloudflare Registrar needs the domain's DNS to be on Cloudflare, which is what this guide does anyway. If you
   already bought the domain elsewhere, keep it there and follow step 2.
4. While checking out:
   - Turn on **auto-renew** and add a card that won't expire soon.
   - Use an email address you will still read in five years (not a work address). Losing it is the most common way
     people lose a domain.
   - Skip the upsells (site builders, email bundles, "SSL certificates"). Your host gives you HTTPS for free.

## 2. Move the DNS to Cloudflare (recommended for all three hosts)

Cloudflare's free DNS is fast and makes the later steps easy. Skip this step if you bought the domain at Cloudflare.

1. dash.cloudflare.com, **Add a domain** (older dashboards: **Add site**), type `myapp.com`, pick the **Free** plan.
2. Cloudflare scans your existing records. If the domain is brand new there is nothing to keep. If it already has
   email (MX records), check they were copied before going on.
3. If **DNSSEC** is on at your registrar, turn it **off** first and wait a day; changing nameservers with it on
   takes the domain offline.
4. Cloudflare shows two **nameservers** (for example `ada.ns.cloudflare.com`). At your registrar, find
   **Nameservers** (Namecheap: Domain List, Manage, Nameservers, Custom DNS; Porkbun: Details, Authoritative
   Nameservers), replace what is there with the two Cloudflare ones, save.
5. Wait for the "your domain is active" email. It is usually under an hour, at most a day.
6. Then turn DNSSEC on from Cloudflare (**DNS, Settings, DNSSEC, Enable**) and add the DS record it shows at your
   registrar.

## 3. Connect the domain to your host

Do the part for your host. Add both the bare domain (`myapp.com`) and `www.myapp.com`.

**Cloudflare Pages**
1. Workers & Pages, your project, **Custom domains**, **Set up a custom domain**, `myapp.com`, **Continue**,
   **Activate domain**. Because the DNS is on Cloudflare, it creates the record for you.
2. Repeat for `www.myapp.com`.

**Vercel**
1. Project, **Settings, Domains**, add `myapp.com`. Vercel offers to add `www` as well and redirect one to the other:
   accept.
2. Vercel shows the records it wants (an `A` record for the bare domain and a `CNAME` for `www`). Add them in
   Cloudflare **DNS, Records**, with the **Proxy status** cloud set to **grey (DNS only)**. An orange cloud in front of
   Vercel causes redirect loops and certificate errors.

**Netlify**
1. Site, **Domain management, Add a domain**, `myapp.com`. Netlify adds `www` too.
2. Choose **external DNS** (keep Cloudflare), then add the records Netlify shows in Cloudflare, again with the cloud
   **grey (DNS only)**.

## 4. HTTPS

1. All three hosts issue a free certificate automatically once the DNS records are in place. Wait for the domain to
   show **Active**, **Valid configuration** or a padlock in the host's dashboard (usually minutes).
2. Turn on **always use HTTPS**: Cloudflare **SSL/TLS, Edge Certificates, Always Use HTTPS**; Vercel does it by
   default; Netlify **HTTPS, Force HTTPS**.
3. On Cloudflare, set **SSL/TLS, Overview** to **Full (strict)**. **Flexible** sends traffic to your host
   unencrypted and is the usual cause of "too many redirects".
4. Leave **HSTS** off until everything has worked for a week. Once on, browsers refuse plain HTTP for months, so a
   mistake can't be undone quickly.

## 5. One main address, everything else redirects

Pick `myapp.com` or `www.myapp.com` as the main address and stick to it. Search engines treat the two as separate
sites if both answer.

- **Vercel and Netlify**: in the Domains screen, mark one as primary; the other redirects with a 301 automatically.
- **Cloudflare Pages**: **Rules, Redirect Rules, Create rule**, template **Redirect from WWW to root** (or the
  reverse). Status code **301**, keep the path and query string on.
- The free host address (`myapp.pages.dev`, `myapp.vercel.app`, `myapp.netlify.app`): send it to the main address
  too, with a redirect in your app or host config, so people and search engines don't keep two copies. On Pages, a
  few lines in `_worker.js` or a Pages Function that checks the host name and returns a 301 does it.
- Update the address everywhere it is written down: your app's config (sign-in redirect URLs, OAuth origins, Stripe
  success URLs, CORS lists), `sitemap.xml`, `robots.txt`, and your social profiles.

## 6. Check it works

- [ ] `http://myapp.com`, `http://www.myapp.com`, `https://www.myapp.com` and the free host address all end up at
      `https://myapp.com` (or your chosen main address) in one hop
- [ ] Padlock in the browser, no "not secure" warning, no mixed-content warnings in the console
- [ ] The page works in a private window on your phone, on mobile data (not your Wi-Fi)
- [ ] Sign-in, payments and any links in emails use the new address
- [ ] Auto-renew is on and the registrar email is one you read
