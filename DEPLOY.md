# Crystal Landscapes — squeeze site: deploy & wiring notes

Built 2026-12-05. Free route only: GitHub Pages hosting, FormSubmit email
capture, original SVG illustrations. No domain purchase yet — the Pages
address is the live address until the brand/domain decision lands.

## Live address
- Site: https://ijmu.github.io/crystal-landscapes/
- Repo: https://github.com/ijmu/crystal-landscapes (public)

## 1. FormSubmit activation — USER ACTION REQUIRED (one click)
The email form posts to FormSubmit's free endpoint for 5202013@gmail.com.
FormSubmit will not deliver submissions until the address is activated:

1. Submit the form once yourself from the live site (any test email).
2. FormSubmit sends an activation email to 5202013@gmail.com.
3. Click the activation link in that email. Done — submissions then
   arrive in that inbox as a table (email, chosen_map, product_interest,
   utm_source/medium/campaign/content, landing_spot).
4. Optional hardening later: FormSubmit's dashboard can switch the form
   to a random alias endpoint so the raw address is not in the HTML.
   If you switch, update the form action in build_squeeze_site.py
   (FORM_EMAIL) and rebuild + redeploy.

Note: until activation, test submissions are held by FormSubmit, not lost
silently — but treat activation as step zero before any traffic.

## 2. UTM capture & the 72-hour rotation
- assets/app.js reads utm_source / utm_medium / utm_campaign /
  utm_content (plus ?spot=) on landing, stores first-touch and
  last-touch in localStorage (chp_utm_v1), and fills the hidden form
  fields on every capture form. Submissions therefore carry full
  attribution into the FormSubmit inbox.
- Landing personalisation: if utm_content or utm_campaign contains a
  spot slug (zhangjiajie, yalong-bay, li-river, yuanyang-terraces,
  wild-elephant-valley), that map is pre-selected in the form.
- 72-hour bio rotation: every 72 hours point the TikTok bio link at the
  featured landscape with a fresh utm_content per video, e.g.
  https://ijmu.github.io/crystal-landscapes/spots/zhangjiajie.html?utm_source=tiktok&utm_medium=bio&utm_campaign=launch72h&utm_content=zhangjiajie-v03
  Use utm_source=pinterest / youtube / instagram for the other engines
  so the weekly reconciliation can split by platform.

## 3. Analytics (Cloudflare Web Analytics placeholder)
- app.js loads the Cloudflare beacon only if window.CF_WA_TOKEN is set;
  otherwise it keeps a local-only event log (localStorage chp_events_v1,
  capped at 200) for debugging: page_view, map_form_submit,
  digital_interest_click, preorder_click, pinterest_click, thanks_view.
- To enable Cloudflare Web Analytics (free): create a Cloudflare
  account, add the site under Web Analytics, copy the site token, then
  add <script>window.CF_WA_TOKEN="YOUR_TOKEN";</script> before the
  app.js script tag (or set it in build_squeeze_site.py footer()) and
  redeploy. No card needed for Web Analytics.
- Conversion source of truth until then: FormSubmit submissions
  (product_interest distinguishes free-map / digital-l1 / digital-l2 /
  preorder-* signals). The local event log is per-visitor only and is
  NOT aggregate analytics — do not report it as traffic data.

## 4. Conversion validation (this phase)
Goal: digital-product payment willingness + pre-order lead / add-to-cart
signals. Read weekly from the FormSubmit inbox:
- free-map submissions = magnet pull (landing -> email rate)
- digital-l1 / digital-l2 interest = payment-willingness signal
- preorder-* reservations = add-to-cart equivalent signal (no charge;
  confirm disclosure + dispatch window by email before any payment)
No checkout is wired in this build; payment links are placeholders in
emails/03 and emails/04 and are inserted at launch.

## 5. Images & product photos
- Landscape artwork is original SVG illustration (assets/img/).
- Product pages (products/) use AI-generated illustrative scenes
  (assets/img/*.webp) based on supplier reference photos, each
  captioned as illustrative on the page. No supplier photos are
  published as our own. Samples deferred 2026-12-05: order samples
  once first orders or the conversion threshold are reached, verify
  in hand, then replace the scenes with our own batch photography and
  keep the batch card + caption accurate (see the supplier
  verification protocol). Product pages: mist-and-stone,
  emerald-drift, south-sea-light, three-landscapes-set.

## 6. Rebuild & redeploy
- Rebuild: python3 ~/workspace/goals/tiktok-china-scenic-videos/hidden_files/build_squeeze_site.py
- Redeploy: ./deploy.sh (pushes the site files to GitHub; see script).
- Brand: Crystal Landscapes (finalized 2026-12-05). To rebrand later,
  change BRAND/BASE/BRAND_SLUG at the top of the build script, rebuild,
  redeploy.

## 7. GitHub repo + Pages — USER ACTION (connector cannot create repos)
Attempted 2026-12-05: the Muse GitHub App returned
`403 Resource not accessible by integration` on repository creation —
the App can write to repositories it is installed on, but cannot create
new ones. Two one-time user steps unlock the whole pipeline:

1. Create the repo (name prefilled, public, do NOT add a README):
   https://github.com/new?name=crystal-landscapes&visibility=public
2. Tell the agent "repo created" — the agent pushes the site with
   deploy.sh and verifies the live URL. If the push reports the repo is
   not accessible, the Muse App installation is in selected-repositories
   mode: GitHub -> Settings -> Applications -> Muse -> Repository
   access -> add crystal-landscapes, then the agent re-pushes.
3. Enable Pages once (the connector has no Pages toggle):
   https://github.com/ijmu/crystal-landscapes/settings/pages
   Source: "Deploy from a branch", Branch: main, Folder: / (root), Save.
   First build can take a few minutes; the agent verifies
   https://ijmu.github.io/crystal-landscapes/ returns the site afterwards.

After these steps, every later redeploy is fully automatic via deploy.sh.
