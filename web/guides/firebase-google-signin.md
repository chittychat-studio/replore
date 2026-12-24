# Add "Sign in with Google" to your web app (Firebase)

About 30 minutes, free (Firebase's Spark plan). You need a Google account and your site's
address (for example `https://myapp.com`). Every screen named here is in the Firebase console
(console.firebase.google.com) or the Google Cloud console (console.cloud.google.com).

What you end up with: a Firebase project that only your site can use, Google sign-in switched on, three public values
for your front end, and one secret for your server, kept out of your code.

---

## 1. Create the Firebase project

1. Firebase console, **Create a project**. Name it after your app.
2. **Project ID**: the grey chip under the name. It can't be changed later. Click the pencil to tidy it (for example
   `myapp-prod`); it must be unique across Google. Write it down.
3. **Parent resource**: if you signed in with a work or Google Workspace account, pick your organisation; if you only
   see "No organization", pick that.
4. **Gemini in Firebase**: switch **off** unless you want it. The no-cost version may use your prompts for training.
5. **Google Analytics**: switch **off** unless you really want it. Sign-in doesn't need it, and it means a cookie
   banner and a privacy-policy change.
6. **Create project**. It starts on the free **Spark** plan; no card needed for sign-in.

## 2. Register your web app

1. Project home, **+ Add app**, then the **Web** icon `</>`.
2. **Nickname**: anything (`myapp-web`). Leave **Firebase Hosting** unticked unless Firebase will host your site.
3. **Register app**. Copy two values from the `firebaseConfig` block: `apiKey` and `projectId`. They are public
   identifiers, not secrets; they still get locked down in step 5.
4. Skip the install snippet if your project already has the Firebase SDK, then **Continue to console**.

## 3. Turn on Google sign-in

1. Left menu, **Security** (older consoles: **Build**), **Authentication**, **Get started**.
2. **Sign-in method**, **Google**, **Enable**, pick a **support email**, **Save**.
3. Open **Google** again and expand **Web SDK configuration**. Copy the **Web client ID** (ends in
   `.apps.googleusercontent.com`).

## 4. Allow only your domains

**Authentication, Settings, Authorized domains**:
- **Add domain** for each address your site runs on (for example `myapp.com` and `www.myapp.com`; add your staging
  address too).
- `localhost` lets sign-in work on your own computer. Keep it while you build; **remove it before launch**.
- The `...firebaseapp.com` and `...web.app` entries are Firebase's own. Leave them.

## 5. Lock the keys to your site (Google Cloud console)

Open console.cloud.google.com and pick the same project in the top project picker (it shows the project name; the ID
is the same as in Firebase). Then **APIs & Services**, **Credentials**. Firebase already created two entries there;
you edit them, you don't create new ones.

**OAuth 2.0 Client IDs, "Web client (auto created by Google Service)"**
- **Authorized JavaScript origins**: exactly your site addresses, with `https://` and no trailing slash
  (`https://myapp.com`). Add `http://localhost:5173` (your dev port) only while building.
- **Authorized redirect URIs**: leave the `.../__/auth/handler` entry Firebase added.
- **Save**.

**API Keys, "Browser key (auto created by Firebase)"**
- **Application restrictions, Websites**: `https://myapp.com/*` (one line per address).
- **API restrictions, Restrict key**: tick only **Identity Toolkit API** and **Token Service API** (add others only
  if you use more Firebase products, such as Firestore). **Save**. It takes a few minutes to apply.

A green tick next to the key means it now has restrictions.

## 6. Make sure everyone can sign in (the step most guides miss)

**APIs & Services, OAuth consent screen** (newer consoles: **Google Auth Platform**):
- **Audience, User type**: **External**. If it says **Internal**, only people in your own organisation can sign in;
  your customers would see an error.
- **Publishing status**: **In production**. In **Testing**, only the test users you list can sign in.
- **Branding**: app name, support email, your logo, and links to your home page, privacy policy and terms.
  Sign-in with only basic scopes (name, email, photo) normally needs no Google review; adding a logo can trigger a
  short brand check.

## 7. A server key, only if your server needs one

Skip this if your app only signs people in on the front end. You need it when your server must change users, for
example to mark someone as a paying customer (custom claims) or delete an account.

1. **IAM & Admin, Service accounts**. You will see `firebase-adminsdk-...@...`: **don't use it**. It has admin
   rights over all of Firebase.
2. **+ Create service account**, name it (`myapp-auth`), **Create and continue**.
3. **Role**: **Firebase Authentication Admin** only, **Continue**, **Done**.
   Forgot the role? **IAM & Admin, IAM, Grant access**: pick the account's full email from the dropdown (not just
   the typed name), role **Firebase Authentication Admin**, **Save**.
4. Open the account, **Keys**, **Add key, Create new key, JSON, Create**. A file downloads.
   - "Service account key creation is disabled"? New organisations block it by default. In **IAM**, give yourself
     **Organization Policy Administrator** at the organisation level; then in the project, **IAM & Admin,
     Organization Policies**, find **Disable service account key creation**, **Manage policy, Override parent's
     policy, Add a rule, Enforcement Off, Set policy**. Wait two minutes and try again.
5. Put the whole JSON into your host's **secret** settings (Cloudflare Pages: Settings, Variables and Secrets,
   Secret; Vercel: Environment Variables, Sensitive; Netlify: Environment variables, secret). Never commit it, never
   paste it into chat or an AI tool, then delete the downloaded file.

## 8. Wire it into your app

Give your front end the three public values: `apiKey`, `projectId` and the Web client ID (as environment variables
or config). The simplest secure flow:
- Show Google's own button (Google Identity Services), then pass its ID token to Firebase with
  `signInWithCredential(auth, GoogleAuthProvider.credential(idToken))`. This avoids popups and redirects, which
  break in some browsers and need a looser Content-Security-Policy.
- On your server, verify the Firebase ID token on every request that needs a signed-in user (signature, `iss`,
  `aud` = your project ID, expiry).
- If you use a Content-Security-Policy, allow `https://accounts.google.com/gsi/` and
  `https://identitytoolkit.googleapis.com` and `https://securetoken.googleapis.com`.

## 9. Before launch checklist

- [ ] Authorized domains: your real domains only, `localhost` removed
- [ ] Web client origins: your real domains only
- [ ] API key: websites and APIs restricted (green tick)
- [ ] Consent screen: External, In production, branding filled in
- [ ] Service account (if any): one role only, key stored as a host secret, file deleted
- [ ] Privacy policy says you use Google sign-in and lists what you store (name, email, photo URL)
- [ ] Try it in a private window with a Google account from outside your organisation
