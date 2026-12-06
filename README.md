# Tiro Mpane Foundation National Choral Eisteddfod (TMF-NCE)

The new website for the TMF-NCE: public pages, a Prescribed music where choirs download the prescribed music by category, online choir registration with proof-of-payment upload, and an admin area to run it all.

Preview: **https://tmf.clientdev.co.za** (not listed on search engines). Live address after launch: tmfnce.co.za.

- **Frontend:** React 19, Vite, Tailwind CSS 4. A static site on GitHub Pages.
- **Data, sign-in and files:** Firebase Auth (email/password and Google), Cloud Firestore and Cloud Storage, called straight from the browser.
- **Access control:** `firestore.rules` and `storage.rules`. The website's code only decides what to *show*; the rules decide what is *allowed*.

## What the site does

| For | What |
| --- | --- |
| Visitors | Home (photo slideshow), About, Rules (numbered sections), Prescribed music (filter by category, season, search; PDF downloads), Gallery (full-screen viewer), News, Sponsors, Contact form, Privacy/Terms/Cookies |
| Choirs | Create an account (email or Google), edit their own details, register one or more choirs (category, country, province for South Africa, and the African and Western pieces chosen from the category's list), see the bank details, upload proof of payment (PDF/JPG/PNG, 5 MB), follow the status, update a choir's details (not its category), add prize banking details, withdraw |
| Registrars | See every registration by season, sorted by category, with province, payment and country filters and search; see each choir's chosen pieces, open the proof of payment, mark **Payment verified** or **Needs attention** (with a note the choir sees), export to Excel (CSV); read and handle contact messages |
| Editors | Edit every page's text and photos, the bank details, fee, closing date and whether registrations are open; upload music sheets (PDF, 20 MB) per category and season; manage categories (with minimum and maximum choristers), news, the gallery (photos filed by season and event) and sponsors |
| Administrators | Everything, plus giving staff their roles |

Lists in the editor (rules, steps, values) number themselves: adding one shows "Add rule 7", deleting rule 3 moves every later rule up one number, and the arrows reorder them. The public Rules page uses the same numbers.

## Setting it up (once)

1. **Turn on file storage.** Firebase console > Build > Storage > Get started. Storage needs the **Blaze** (pay-as-you-go) plan. At this site's size it stays within the free allowance; set a budget alert (Google Cloud > Billing > Budgets) of, say, R100 to be safe.
2. **Deploy the security rules.** Until this is done the live database uses whatever rules it was created with, and registration, uploads and the admin area will not work properly. Either:
   - from a computer: `npx firebase-tools login`, then `npx firebase-tools deploy --only firestore:rules,firestore:indexes,storage` in this folder. The first time, accept the prompt that lets Storage rules read the database (roles); or
   - automatically on every publish: Firebase console > Project settings > Service accounts > **Generate new private key**, then GitHub > Settings > Secrets and variables > Actions > New repository secret, name `FIREBASE_SERVICE_ACCOUNT`, paste the whole file. Delete the downloaded file afterwards.
3. **Allow Google sign-in from the website.** Firebase console > Authentication > Settings > Authorised domains > add `tmf.clientdev.co.za` (and later `tmfnce.co.za`).
4. **Make the first administrator.** Create an account on the website. In Firebase console > Firestore > `users` > your account, change `role` from `CHOIR` to `ADMIN`. After that, give other staff their roles in Admin > Staff and roles.
5. **Fill in the essentials** in Admin: Music sheets > Categories (one click adds Tertiary, Advanced, Premier, Interdenominational and Great Champs), Page content > Registration (bank details), Page content > Whole site (email address), and photos for the home slideshow.

**Optional, recommended before launch: bot protection.** Firebase console > App Check > register the web app with reCAPTCHA v3, then GitHub > Settings > Secrets and variables > Actions > Variables > `RECAPTCHA_SITE_KEY` = the site key. Publish, check the site works, then press **Enforce** for Firestore, Storage and Authentication.

## Working on it

```bash
npm install
npm run dev          # http://localhost:5173/tmf-nce/
npm run lint         # type check
npm run test:unit    # logic tests
npm run test:rules   # security-rule tests in the Firebase emulators (needs Java)
npm run build        # static site in dist/
```

## Publishing

`main` is the live site. Every push to `main` runs `.github/workflows/publish.yml`: type check, unit tests and security-rule tests; only if all pass is the site built and published to the `gh-pages` branch (GitHub Pages). It can also be run by hand: Actions > Check and publish > Run workflow. Page content, photos, sheets and registrations live in Firebase, so a code change never overwrites them.

**Domains.** The workflow's Build step sets `SITE_DOMAIN` (the address GitHub Pages serves) and `NOINDEX` (keeps a preview out of search engines). The preview runs on `tmf.clientdev.co.za` (CNAME record `tmf` → `inno202.github.io.` at xneelo). On launch day: point tmfnce.co.za's DNS at GitHub Pages, change `SITE_DOMAIN` to `tmfnce.co.za`, set `NOINDEX` to `'false'`, add the domain to Firebase's authorised domains, tick Enforce HTTPS in GitHub Pages, then delete the `tmf` record at xneelo.

## Roles

| Role | Can do |
| --- | --- |
| `CHOIR` | Register choirs, upload proof of payment for their own registrations, withdraw |
| `REGISTRAR` | Read all registrations and proofs of payment, set status and notes, export; read messages |
| `EDITOR` | Page content, news, gallery, sponsors, categories, music sheets |
| `ADMIN` | Everything, including roles (never their own) and choirs' prize banking details |

## Security check (20 tips)

1. Hide API keys ............ Done. The only key is Firebase's public web identifier (`firebase-config.json`), which is meant to be public; access is decided by the rules. No secrets in the code; the service account and reCAPTCHA key live in GitHub secrets/variables.
2. Purge Git secrets ........ Done. New repository with no secrets in its history; `.env*` is ignored.
3. Use public DB key ........ Done. The browser uses only the public web config; no admin SDK or service key in the site.
4. Row-level security ....... Done. Every collection has rules; everything not listed is closed.
5. Encrypt sensitive data ... Done. Firebase encrypts data at rest and all traffic is HTTPS. Proof-of-payment files are private, not public links.
6. Server-side auth ......... Done. Roles are enforced by the database and storage rules, not by hiding buttons.
7. Lock record access ....... Done. A choir can only read its own registrations and files (tested).
8. Block field tampering .... Done. Nobody can give themselves a role; a choir cannot mark itself verified, change its details after registering or point its proof at someone else's file; registrars cannot edit choir details (tested).
9. Secure session cookies ... Not applicable: no cookies. Firebase keeps a short-lived token in the browser and refreshes it.
10. Hash passwords .......... Done by Firebase Authentication; the site never sees or stores passwords.
11. Rate limit login ........ Done by Firebase Authentication (too many attempts are blocked); the site shows a clear message.
12. Bot protection .......... Partly: honeypot and minimum time on the contact form, strict rules on what a message may contain. **Needs you:** App Check (see "Optional, recommended" above).
13. Parameterize queries .... Not applicable: no SQL. Firestore queries are built with the SDK, never from strings.
14. Validate all input ...... Done twice: in the forms for helpful messages, and in the rules for lengths, formats, email/phone, category limits and allowed values (which is what counts).
15. Escape user content ..... Done. Admin and visitor text is shown as text only (no HTML is ever rendered; tested); links are limited to http(s)/mailto/tel; outside links use `rel="noopener noreferrer"`; the CSV export defuses spreadsheet formulas.
16. Restrict file uploads ... Done. Sheets: PDF only, 20 MB, editors only. Photos: JPG/PNG/WebP, 8 MB, editors only (shrunk before upload). Proof of payment: PDF/JPG/PNG, 5 MB, only the registration's owner while it is awaiting verification (tested).
17. Trim API responses ...... Done. The rules return only what a role may see: hidden sheets and draft news are not readable by the public; profiles are private.
18. Security headers ........ Done as far as GitHub Pages allows: a Content-Security-Policy meta tag (scripts only from this site and Google sign-in/reCAPTCHA), a strict referrer policy, and the site refuses to run inside another site's frame. GitHub Pages cannot send custom headers; on tmfnce.co.za behind Cloudflare, add HSTS and frame-ancestors there.
19. Force HTTPS ............. Done: GitHub Pages serves HTTPS and the CSP upgrades any insecure request. **Needs you** on the custom domain: tick "Enforce HTTPS" in GitHub Pages settings.
20. Scan dependencies ....... Done: `npm audit` reports 0 vulnerabilities (a gRPC library inside Firebase is pinned to its fixed version in `package.json` overrides). Run it again before each release.

## Photos (Cloudinary)

Every photo uploaded in Admin (events, gallery, news, sponsors, page photos) goes to Cloudinary, cloud `dpvkfc93p`, through the unsigned upload preset `tmf-nce`, into `tmf-nce/<part>`: `tmf-nce/events`, `tmf-nce/gallery`, `tmf-nce/news`, `tmf-nce/sponsors` and `tmf-nce/content/<page>`. Photos are served with `f_auto,q_auto`, so each browser gets a small modern format. The database rules only accept photo links from this cloud. Deleting a photo in Admin removes it from the site; delete the file itself in the Cloudinary console (Media Library) if you want the space back. Music sheets and proof-of-payment files stay in Firebase Storage, which is private.

In Cloudinary (Settings > Upload > Upload presets > `tmf-nce`): keep **Signing mode: Unsigned**, leave the preset's folder empty (the site names the subfolder), and limit it to images (allowed formats `jpg, png, webp`, max file size about 10 MB).

## Starter photos and news

The site ships with the Foundation's photos (`public/photos`, each in a 1600px and an 800px WebP) and with news posts for the 2026 eliminations and earlier seasons (`src/content/starter.ts`). They show on the website while the database has no gallery photos or news. In Admin > Gallery and Admin > News, one button adds them to the database (the pictures are uploaded to storage) so they can be edited, re-seasoned or removed like anything else.

## Content to confirm with the Foundation

- Headings and facts come from tmfnce.co.za, its Song List and Rules pages, and the 2026 posters. Long passages could not be copied word for word by the tools used; paste the Foundation's exact wording into Admin > Page content where it should match the old site.
- Upload the official rules PDF (Music sheets, category "All categories"), copy its link and paste it in Page content > Rules.
- Bank: First National Bank, account name TMF-NCE (from the rules). Add the account number and branch code in Page content > Registration.
- The only contact detail the Foundation publishes is info@tmfnce.co.za; no phone number or address is shown.
- The supplied photos are filed under the 2026 season; change any photo's season in Admin > Gallery.
