# Take payments with Stripe

About an hour for a first working payment, plus a day or two for Stripe to check your account.
No monthly fee: Stripe takes a cut of each payment (see stripe.com/pricing for your country). You need a bank account
in your name or your company's, an ID document, and your site's address.

What you end up with: a Stripe account allowed to take live payments, a product with a price, a checkout your
customers can pay through, your server told reliably when someone has paid, and a plan for refunds, receipts and tax.

---

## 1. Open the account

1. stripe.com, **Sign up**. Use the email you want receipts and disputes to go to.
2. Stripe starts you in a **sandbox** (test mode): you can build everything before it checks you.
3. **Activate payments** (the banner on the home page): business type (individual / sole trader is fine for a side
   project), legal name, address, what you sell, your site address, and the bank account for payouts.
4. **Statement descriptor**: the name on your customers' card statements. Make it recognisable (`MYAPP.COM`), or
   people dispute charges they don't recognise.
5. **Public details**: support email and a support page or address. Stripe shows them on receipts.
6. Stripe may ask for more documents later; answer quickly or payouts pause.

## 2. Create what you sell

1. **Product catalog, + Add product**. Name and short description, as the customer should see them.
2. **Price**: **One-off** or **Recurring** (monthly, yearly). Pick the currency you want to be paid in.
3. One product can have several prices (monthly and yearly, or several currencies). Don't edit a price that is in
   use; add a new one and archive the old one.
4. Want a discount? **Product catalog, Coupons**, then a **promotion code** customers can type, or one you pass in
   the link.

## 3. Pick how people pay

Start with the simplest one that fits:

- **Payment Links** (no code): **Payment Links, + New**, pick the price, and Stripe gives you a link to put on a
  button. Under **After payment**, set a confirmation page on your site. Good for a first product or a Pro plan.
- **Checkout** (a little code): your server creates a Checkout Session with the price ID and a `success_url`, then
  sends the customer to the URL Stripe returns. Use it when you need to tie the payment to a signed-in user (pass
  their ID as `client_reference_id` or in `metadata`).
- **Elements** (a payment form inside your own page): only if you really need it. More work, and you take on more
  of the security.

Never build your own card form or let card numbers touch your server.

## 4. Know when someone has paid (webhooks)

The success page alone is not proof: people close the tab, and anyone can open that URL. Your server must hear it
from Stripe.

1. **Developers, Webhooks** (newer dashboards: **Workbench, Webhooks**), **Add destination**, your endpoint URL (for
   example `https://myapp.com/api/stripe-webhook`).
2. Pick only the events you use. For one-off payments: `checkout.session.completed`. For subscriptions, also
   `customer.subscription.updated`, `customer.subscription.deleted` and `invoice.payment_failed`.
3. Copy the **signing secret** (`whsec_...`) into your host's secret settings, never into your code.
4. In the handler: check the `Stripe-Signature` header with the signing secret before trusting anything, answer
   `200` fast, and make it safe to receive the same event twice (store the event ID and skip repeats). Stripe
   retries for days if you return an error.
5. Test locally with the Stripe CLI: `stripe listen --forward-to localhost:8787/api/stripe-webhook`, then
   `stripe trigger checkout.session.completed`.

## 5. Keys

- **Publishable key** (`pk_...`): safe in the browser.
- **Secret key** (`sk_...`): server only, stored as a host secret. Better: **Developers, API keys, Create restricted
  key** with only the permissions your server uses (for example Checkout Sessions write, Customers read).
- Sandbox and live keys are different. Keep them in different environment variables so a test key can't end up in
  production.
- If a secret key ever lands in a commit, a chat or a screenshot: **roll** it straight away in the dashboard.

## 6. Test the whole thing in the sandbox

- Card `4242 4242 4242 4242`, any future date, any CVC: succeeds.
- `4000 0000 0000 9995`: declined (insufficient funds). `4000 0025 0000 3155`: asks for 3D Secure.
- Check that your webhook switched the customer on, the receipt email arrived (turn on **Settings, Emails,
  Successful payments**), and a cancelled subscription switches them off.

## 7. Customers looking after themselves

- **Settings, Billing, Customer portal**: turn it on and choose what customers can do (update card, cancel, see
  invoices). Link to it from your account page. It saves you most support emails about billing.
- **Refunds**: Payments, open the payment, **Refund**. Decide your refund rule now and write it on your pricing page.
- **Disputes**: answer every one with evidence (what they bought, when they used it). Unanswered disputes are lost.

## 8. Tax

- Selling to consumers in other countries can mean collecting VAT or sales tax from the first sale (for example
  EU VAT on digital services). Rules depend on where you and your customers are.
- **Stripe Tax** (paid per transaction) works out and collects the right tax; turn it on under **Tax** and set your
  registrations. Or sell through a merchant of record (Paddle, Lemon Squeezy) that handles tax for you, for a higher
  fee.
- Ask an accountant once, early. It is cheaper than fixing a year of sales later.

## 9. Before you go live

- [ ] Account activated, bank account verified, statement descriptor set
- [ ] Live product and prices created (sandbox ones don't carry over)
- [ ] Live webhook endpoint added with its own signing secret, signature checked in code
- [ ] Live keys in the host's secret settings, sandbox keys not used in production
- [ ] Receipts on, customer portal on, refund rule on the pricing page
- [ ] Tax decided (Stripe Tax, merchant of record, or an accountant's answer)
- [ ] One real purchase with your own card, then refund it
