# SEO log

Written by the daily SEO maintenance task (`scripts/seo/`). Newest entry last.
Each run appends one entry, including runs that changed nothing.

Raw transcripts live in `scripts/seo/logs/` and are not committed.

---

## 2026-08-18 — task created

**Searched:** nothing yet; this entry records the automation being set up.

**Changed:** added `scripts/seo/` (prompt, runner, task registration) and a
thin-content guard in `tests/unit/seo.test.ts`.

**Tests:** see the setup commit.

**Opportunities not acted on:** new keyword-targeted pages are deliberately out
of scope for the automated job — see `scripts/seo/README.md`.

---

## 2026-08-22 — meta descriptions into the snippet band

**Searched:** Google Search Central documentation updates and blog (July–August
2026), plus general reporting on August ranking volatility. What I learned:

- No confirmed Google algorithm update in August 2026. The last confirmed
  ranking change is the June 2026 spam update (24–26 June); the 2026 core
  updates were March and May. Rank-tracker chatter about 5–6 August is not
  matched by anything on the Search Status Dashboard, so there is nothing here
  to react to.
- Documentation changes in the window are narrow and none apply to this site:
  preferred-sources button (20 Aug), review-snippet incentivised-review rules
  (24 Jul), package tracking (14 Jul), `Product.category` codes and Offer sale
  duration `validFrom`/`validThrough`/`priceValidUntil` (7 Jul), canonicalisation
  re-evaluation timing (10 Jul). The Offer sale-duration properties are for
  merchant listings of goods on sale; our plans are open-ended subscriptions, so
  adding `priceValidUntil` would assert an expiry that does not exist.
- Google's generative-AI optimisation guide (May 2026, still the current primary
  source) explicitly mythbusts the things an automated job is tempted to do:
  no `llms.txt`, no AI-specific markup, no content chunking, and do not
  over-invest in structured data. Its advice is ordinary technical SEO. That
  pushed this run toward snippet quality rather than new markup.

**Changed:** the meta descriptions on `/pricing`, `/docs`, and `/guides`. All
three sat outside the 120–155 band, so Google was either wasting the snippet or
truncating and rewriting it:

- `/pricing` was 106 — too short, and half of it repeated the `<h1>` subheading
  visible on the page ("Start free. Upgrade when you grow. Cancel anytime.").
  Now 147, leading with the free-tier limit and Pro's price and headline
  features. Still interpolated from `siteConfig.pricing.plans`, so the price in
  the snippet cannot drift from what Checkout charges.
- `/docs` was 159. Now 149, reordered to lead with what the API does rather
  than a list of section names.
- `/guides` was 163 (confirmed by the new test). Now 150. This string also
  feeds the `CollectionPage` description in the JSON-LD, which is why it is a
  single const.

`/` was already 145 and is untouched. Bumped `lastModified` for the three
changed routes in `app/sitemap.ts` from 2026-07-29 to 2026-08-22 — a new
snippet is exactly the kind of change worth a recrawl.

Extended `tests/unit/seo.test.ts` with a `marketing page meta descriptions`
block that imports each page's exported `metadata` and asserts the 120–155
band, no reuse of a title or description between pages, and a self-canonical.
Verified the band assertion has teeth by restoring the old `/guides` string
first: it failed with "expected 163 to be less than or equal to 155".

**Tests:** `npm test` 290 passed (39 files), `npm run lint` clean,
`npm run typecheck` clean.

**Opportunities not acted on:**

- **Homepage `SoftwareApplication.offers` is stale.** `app/page.tsx` advertises
  only a single $0 offer, justified by a comment saying paid checkout is closed.
  That stopped being true on 2026-07-30 when self-serve Stripe subscriptions
  shipped; live session creation was verified 2026-08-12, `available` is `true`
  for all three tiers, and `/pricing` already emits all three as `InStock`. The
  fix is an `AggregateOffer` (lowPrice 0, highPrice 49) derived from
  `siteConfig.pricing.plans` so it cannot drift again. Left for a human because
  it makes a purchasability claim and billing launch is not formally signed off
  (`BILLING-CHECKLIST.md` still has open verification items).
- **Guide meta descriptions are all long.** Three of the four run roughly
  165–185 characters; the existing guard permits up to 300. Tightening them is a
  bigger content edit than it looks, because `guide.description` doubles as the
  visible standfirst on the guide page and the blurb in the listing, so the copy
  has to read well in three places at once. Worth its own run.
- **Homepage `<title>` is 63 characters**, marginally over the ~60 guideline.
  Left alone: it is a deliberate head-term title and the overflow is one word.
- Sitemap `lastModified` for `/` is 2026-07-29 while `app/page.tsx` and
  `site.config.ts` last changed 2026-07-30. One day of drift, not worth a bump
  on its own; it will be corrected the next time the homepage content changes.

---

## 2026-09-01 — guide meta descriptions into the snippet band

**Searched:** the Search Status Dashboard ranking history and the Search Central
documentation changelog, both primary. What I learned:

- **There was a confirmed August ranking update, and the last entry here missed
  it.** The August 2026 spam update ran 18–21 August. The 2026-08-22 entry says
  "no confirmed Google algorithm update in August 2026", which was wrong on the
  day it was written — the update had already started and finished. Correcting
  it for the record. Nothing to act on either way: it is a spam update, and this
  site's exposure to spam policy is nil.
- Blogs are also reporting an "August 2026 core update" starting 26 August. That
  is **not** on the status dashboard, whose only post-June entries are the June
  and August spam updates. Treating it as unconfirmed.
- Documentation changes in the window: European Search Dataset Licensing
  Program (31 Aug), **supported favicon file formats clarified (28 Aug)**, site
  reputation policy enforcement in the EEA (28 Aug), preferred-sources button
  (20 Aug). The favicon one matters to us — see Opportunities.

**Changed:** the meta descriptions of three of the four guides in
`content/guides.ts`. The 2026-08-22 entry flagged these as worth their own run;
this is that run. They were 167, 182 and 176 characters, so Google was
truncating all three and rewriting the tail:

- `dynamic-vs-static-qr-codes` 167 → 152. Dropped "in practice" and swapped the
  vague "the cheaper option" for "the free option", which is what the guide
  actually argues (static is free to generate, dynamic needs an account).
- `qr-code-for-restaurant-menu` 182 → 151. Cut the "A step-by-step guide to"
  preamble, which spent 22 characters saying nothing the title does not, and
  led with the verb instead.
- `tracking-qr-code-scans` 176 → 149. Tightened to the three things the guide
  actually covers; "the numbers answer a question" is the guide's own framing.

`qr-code-best-practices` was already 151 and is untouched. Every claim is
checked against the guide body it describes.

These strings are load-bearing in three places — meta description, listing blurb
on `/guides`, and the standfirst under the `<h1>` — plus `Article.description`
in the JSON-LD, so each was rewritten to read as a sentence, not trimmed to fit.

**Did not bump `updated` on any guide,** and so did not move their sitemap
`lastModified` (it is derived from `updated`). The body of all four guides is
byte-identical; only the standfirst changed. `updated` is shown to readers as
"Updated <date>" and sent as `dateModified`, so bumping it would claim an
article revision that did not happen. `content/guides.ts` is explicit that the
field is for material changes. A human who disagrees can bump it in one line.

Tightened the existing guide-description assertion in `tests/unit/seo.test.ts`
from `>50 / <300` to the same 120–155 band the marketing pages already use.
This is a strengthening, not a rewrite — the loose bounds were what let three
descriptions sit 12–27 characters over the truncation point unnoticed. Confirmed
it has teeth by running it before touching the content: it failed with
"dynamic-vs-static-qr-codes: expected 167 to be less than or equal to 155".

**Tests:** `npm test` 290 passed (39 files), `npm run lint` clean,
`npm run typecheck` clean.

**Opportunities not acted on:**

- **Google Search cannot read our favicon.** The 28 August favicon
  documentation update spells out the supported formats: "BMP, GIF, ICO, PNG,
  JPEG, PPM, and TIFF". SVG is not among them. Commit `e8b8621` deleted
  `app/favicon.ico` and replaced it with `app/icon.tsx`, which serves
  `image/svg+xml` and nothing else, so every search result for this site gets
  the generic globe placeholder instead of the QR mark. The fix is to serve a
  raster icon *as well as* the SVG (48×48 or larger, square) — the SVG can stay
  for the browser tab, which is the job `app/icon.tsx` was written for. Left for
  a human on purpose, on three counts: `app/icon.tsx` is outside this job's
  stated file surface; the SVG-only choice is deliberate and reasoned in the
  file's own comments ("SVG rather than PNG so one file covers the tab, retina,
  and bookmark sizes"), which were written without this constraint in view; and
  `tests/unit/icon.test.ts` asserts `app/favicon.ico` is absent so the generated
  icon is not shadowed, which means the obvious fix needs that test's intent
  revisited rather than its assertion flipped. This is the highest-value finding
  of the run and it is a small change for someone with the context.
- **Every guide `<title>` overflows.** The bare titles are 59, 69, 63 and 59
  characters, and the root template appends " — QRStudio Builder" (19 more), so
  the document titles are 78–88. Google will truncate all four. This is not a
  metadata-only fix: `guide.title` is also the `<h1>` and the `Article.headline`,
  so shortening it changes the visible page. The cleanest fix is probably a
  separate optional `metaTitle` on `Guide`, which is a schema change worth a
  human's opinion before an unattended run makes it.
- The homepage `SoftwareApplication.offers` staleness from the 2026-08-22 entry
  is still open and still blocked on billing sign-off. Unchanged.
