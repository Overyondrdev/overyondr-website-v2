# overyondr.com — V2

The redesigned Yondr marketing site, built from the V3 prototype (Figma) and modernised:
a static [Astro](https://astro.build) site served by a small Cloudflare Worker (`worker/index.js`) with static assets.

V2 will become the public overyondr.com. V1
([overyondr-website-v1](https://github.com/Overyondrdev/overyondr-website-v1)) is the faithful Squarespace replica,
and also holds the dev portal, the Yondr sign-in and the platform docs. V2 is the new design and information
architecture; legacy Squarespace URLs 301 to their V2 equivalents via `public/_redirects`.

## Run locally

```sh
nvm use          # Node 22
npm ci
npm run dev      # http://localhost:4321
npm run build    # type check + build + Squarespace-CDN check
npm run check:links
npm run check:layout # after a build: layout check of every page at 375–1440 px (see "Layout check")
npm run preview  # after a build: the real Worker (sign-in, redirects, widget) via wrangler dev
npm run screenshots  # full-page desktop + mobile screenshots and a scroll-through video into walkthrough/
```

## Pages

| URL                                                                                | Source                                                              | Notes                                                                            |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `/`                                                                                | `src/pages/index.astro`                                             | Hero, stats, spaces carousel, press bento, testimonial, blog teaser              |
| `/how-it-works`                                                                    | `src/pages/how-it-works.astro`                                      | Program overview, animated pouch steps                                           |
| `/find-your-space`                                                                 | `src/pages/find-your-space.astro`                                   | Expanding space panels                                                           |
| `/spaces/education`, `/spaces/live-events`, `/spaces/commercial`                   | `src/pages/spaces/[space].astro` + `src/data/spaces.ts`             | One template, content in data                                                    |
| `/blog`, `/blog/<slug>`                                                            | `src/pages/blog/` + `src/content/blog/*.md`                         | Topic filter, reading progress, table of contents                                |
| `/press`                                                                           | `src/pages/press.astro` + `src/data/press.ts`                       | Full press archive with year filter and pagination                               |
| `/get-started`                                                                     | `src/pages/get-started.astro`                                       | Contact form (see "Forms" below)                                                 |
| `/about`, `/timeline`                                                              | `src/pages/`                                                        | Dotted world map, pinned horizontal timeline                                     |
| `/faq`                                                                             | `src/pages/faq.astro` + `src/data/faq.ts`                           | Search, scroll-spy, FAQPage schema                                               |
| `/school-phone-bans`, `/school-phone-bans/<state>`                                 | `src/pages/school-phone-bans/` + `src/content/states/*.md`          | US tile map, one Markdown file per state                                         |
| `/privacy`, `/terms`                                                               | `src/content/legal/*.md`                                            |                                                                                  |
| `/spaces/<space>/<use-case>`                                                       | `src/pages/spaces/[space]/[usecase].astro` + `src/data/useCases.ts` | Use cases (music, comedy, courts, universities, ...) migrated from the live site |
| `/products`                                                                        | `src/pages/products.astro` + `src/data/products.ts`                 | Catalog with category filter; old product URLs redirect to `/products#<slug>`    |
| `/home-tray`, `/international`, `/funding`, `/uk-schools`, `/roi`, `/patents`, ... | `src/pages/[...page].astro` + `src/content/pages/*.md`              | Generic content page template; URL overrides in `src/data/pageRoutes.ts`         |

## Design system

- **Tokens and global styles:** `src/styles/global.css` (colour, type scale, spacing, buttons, cards, motion).
- **Type:** the Yondr brand fonts, Exposure and Milling (205TF), per the brand hierarchy (overyondr-website-v1
  handbook 13 "Brand type"): H1 and display Exposure [-20] (`--font-display`); H2 and H3 Milling Triplex 1.5mm
  (`--font-h2`); eyebrows Exposure [-50] uppercase; buttons and arrow links Exposure [-50] (`--font-button`); text
  Milling Triplex 1mm (`--font-sans` = `--font-text`). `public/yondr-type.css` and `worker/yondr-fonts.js` are
  **unchanged copies** of V1's `scripts/shared/yondr-type.css` and `scripts/shared/fonts.js` (CI compares; never edit
  them here). The font files are never in this repository (`scripts/check-licensed-fonts.mjs` fails the build): the
  Worker serves `/fonts/*` from the private R2 bucket `yondr-v1-licensed-fonts` (binding `YONDR_FONTS`) **to
  signed-in people only**, including after the cutover: a signed-out visitor of the public site gets a 404 and the
  metric-matched fallbacks (owner's decision, 11 Dec 2026: internal use only; fonts for the public overyondr.com are
  a separate decision). Locally, run `check:layout` with `YONDR_FONTS_DIR=<folder outside the repo with the woff2
files>` to see them. `check:links` skips `/fonts/205tf-…` (only the Worker serves them).
- **Colour:** lime `#dcff6b`, forest `#1c2b0e`, cream `#f3f7d6`, charcoal `#1d1f1b`. Sections opt into a theme with
  `.surface-cream | .surface-forest | .surface-charcoal | .surface-lime`.
- **Components:** `src/components/` (PageHero, StatsBar, PressSection, ProcessSteps, BenefitTabs, Stories, ...).
- **Images:** put originals in `src/assets/images` and use `<Img src="name.jpg" alt="..." />`. Astro outputs
  responsive WebP at build time.
- **Motion:** scroll reveals (`data-reveal`), masked headline reveals (`data-split`), count-up stats (`data-count`),
  carousels (`data-carousel`), tabs (`data-tabs`), all in `src/scripts/ui.ts`. Everything is static and readable
  without JavaScript, and animation is turned off for `prefers-reduced-motion`.

## Content sources

Copy and layouts follow the V3 prototype. Real content was migrated from the live overyondr.com:
press archive (`src/data/press.ts`), FAQ answers, privacy and terms, the full blog, state legislation guides, use-case pages, products and company pages.
Photography was taken from the prototype file.

### Before launch: content to confirm or replace

- **School phone ban figures** on `/school-phone-bans` (35 / 26 / 5 / 1 states) come from the prototype. The migrated
  hub post says "20 states as of May 2025". No public source matches them yet; confirm the current numbers (e.g.
  against the Education Week, NCSL or Ballotpedia trackers) and cite the source next to them.
- **Stats** follow the brand voice update (December 2026): only figures with a source on the site are used
  (3M+ students and the NBER 80% figure from the NBER research post; 20M+ phones and 10,000+ events from the
  Billboard post; 48 countries from overyondr.com `/yondr-global` and `/phone-free-schools`). The prototype's
  unsourced court figures (1M court visitors, 80+ jurisdictions) and "55 countries" were removed in December 2026; put
  them back only with a source.
- **Eventbrite phone-free events figure:** add only after checking the Eventbrite article directly; credit Eventbrite.
- **Artist names** on Live Events (`stories.artists` in `src/data/spaces.ts`): only artists with a public press report
  of a Yondr phone-free show, each linked to that article. No private events or weddings.
- **"The Results Are In"** on `/school-phone-bans` lists only outcomes reported in the 2024–2025 Reflection Survey
  (`/blog/school-survey-results`). "Higher test scores" and "improved attendance" were removed: the NBER study found
  average test-score effects close to zero (see the research comparison post), and no source reports better
  attendance.
- **Brand voice:** copy follows the Yondr Brand Messaging Guide (October 2026, internal): lead with people and the
  experience, then protection, then the program; Yondr is a phone-free partner, not a pouch vendor. Commercial copy
  stays generic until there is a reference partner.
- **Testimonials:** the prototype's testimonial cards used placeholder text, so they were replaced with real, attributed
  press quotes. The video testimonials (James Ketley, Amy Richards) need video links before they can be added back.
- **Products:** the live product pages have photos and names only. Add descriptions/specs to `src/data/products.ts`.
- **FAQ:** questions marked "Additional questions from the V3 prototype" in `src/data/faq.ts` have new answers to review.
- **Process steps / benefit captions** where the prototype had lorem ipsum (in `src/data/spaces.ts`) are new copy.

### Before launch: cutover preparation

From the cutover readiness audit (December 2026). These are safe to do before the flip: everything stays behind the
sign-in on v2.overyondrdev.com while `PUBLIC_HOSTS` is empty.

- [x] **`/s/` downloads**: the 46 files the old site served from `/s/<name>` (court signs, LAUSD packs, posters, venue
      kits, case studies) are self-hosted in `public/s/` at the same paths, copied from V1. Yondr's own documents;
      keep each file under the 25 MiB Workers asset limit.
- [x] **Favicons**: `/favicon.ico` (16/32/48 px) and `/apple-touch-icon.png` (180 px), rendered from `favicon.svg`.
- [x] **Old URLs (P1/P2)**: every indexed or linked old URL has a 301 in `public/_redirects` or a V2 page. Customer
      resource pages are kept at their old URLs as content pages (`src/content/pages`): `/school-resources`,
      `/all-day-take-home`, `/building-entrance`, `/homeroom`, `/posters`, `/dataonepager`, `/court-resources`,
      `/event-resources`, `/events-resources/*`, `/faq-1`, `/guest-experience`, `/lausd-183749`, `/parent-survey`.
      Videos for them are in `public/videos/`. `scripts/quality/legacy-urls.txt` now includes the live sitemap.
- [ ] **Campaign landers and drafts (P3/P4)**: `npm run quality:redirects` lists them; redirect once marketing confirms
      which ads and emails still point at them.
- [x] **New blog posts**: the 8 posts published on Squarespace after the V1 snapshot (20 to 26 November 2026) are in
      `src/content/blog`, same URLs, titles, dates, bylines (new optional `author` field) and text; hero images
      downloaded into `src/assets/blog`. Re-check the live sitemap for newer posts just before cutover.
- [x] **Worker** (see "Sign-in and the Worker"): `/sitemap.xml` 301 to `/sitemap-index.xml`; RSS at `/rss.xml` and
      the old `/blog?format=rss`; 301 for trailing slashes; and, only once a production host is in `PUBLIC_HOSTS`:
      overyondr.com 301 to www, HSTS, CSP and the production `robots.txt`. `npm run check:worker` proves both states.
- [ ] **Owner switch, AI crawlers**: `BLOCK_AI_CRAWLERS` in `worker/robots.js` (default `false` mirrors the live
      robots.txt, which names ~30 AI crawlers but gives them the same rules as everyone, so they are not blocked).
- Owner decisions, not code: DNS move, where forms go, analytics and consent, campaign landers, events gallery.

## Layout check

`npm run check:layout` (after `npm run build`) applies the platform's layout rules (handbook 13, "Previews, text and
the feedback tab") to every built page at 375, 768, 1024, 1280 and 1440 px, and exits 1 with a list of problems:

- **horizontal scroll**;
- **text over a photo inside a card** (`.card`, `.panel`, `.space-card`, `.story`, `.blog-card`): photos get their own
  area (fixed ratio, `object-fit: cover`) with the text below or beside them, never on top;
- **clipped** headings, labels, buttons and links;
- anything important **under the feedback tab** at the right edge;
- **spill** out of a card.

It serves `dist/` as `https://v2.overyondrdev.com` with the feedback widget added as the Worker adds it (the tab and the
website toolbar in their real places; the widget's API is answered locally, nothing reaches the feedback tool). The
pinned `/timeline` track is measured at several points of its scroll. Options: `--pages /,/faq`, `--widths 375,1280`,
`--shots DIR` (2x full-page screenshots), `--base http://localhost:8787` (a running `npm run preview` instead of
`dist/`). It uses a globally installed Playwright (`npm i -g playwright && npx playwright install chromium`; Claude cloud
sessions have one) or the repository's dev dependency, and skips with a message without either. Not in CI yet: run it
before a design change.

`scripts/layout.mjs` is a **byte-identical copy** of the canonical helper in overyondr-website-v1
(`scripts/layout.mjs`): never edit it here; copy it unchanged when the canonical one changes.

Room for the feedback tab: on the dev preview (where the widget's script is on the page) `--gutter-end` (the right
gutter) and `--tab-clear` (for things that run to the right edge) in `src/styles/global.css` keep the tab's strip
clear. On overyondr.com, without the widget, both fall back to the normal gutter and 0. Hero headlines over photos
(`PageHero`, the home hero, the blog headers, the quote banner) are the one deliberate overlay, outside cards: their
scrims keep the text at 4.5:1 or better (measured against the photo behind each line, December 2026). Keep the scrim
when changing a hero photo.

## Forms

`/get-started` posts JSON to `PUBLIC_FORM_ENDPOINT` (set it in Cloudflare build variables, e.g. a HubSpot, Formspree
or Worker URL). Without it, the form validates and shows the confirmation state but sends nothing. The footer
newsletter form shows a confirmation only, until a provider is connected.

## Sign-in and the Worker

Every `*.overyondrdev.com` site requires the Yondr Google sign-in (`@overyondr.com` Google Workspace accounts); see
[docs/PLATFORM.md](https://github.com/Overyondrdev/overyondr-website-v1/blob/main/docs/PLATFORM.md) in the V1 repo.
Cloudflare Access is set to Bypass for these hosts, so `worker/index.js` checks the `yondr_session` cookie on every
request, static files included (`run_worker_first`), and sends signed-out visitors to
`auth.overyondrdev.com/login`. `worker/yondr-session.js` is an unchanged copy of V1's `auth/src/session.js`; CI fails
if it drifts.

The Worker also applies `public/_redirects` and `public/_headers` (Cloudflare doesn't apply them to Worker
responses), and on the dev domain adds `X-Robots-Tag: noindex` and the team feedback widget
(`https://feedback.overyondrdev.com/widget.js`, `data-project="v2"`, `data-toolbar="website"` for the V1/V2 preview toolbar and tour).

On every host, after the sign-in check: a trailing slash is a 301 (`/about/` → `/about`), and the old Squarespace
feed URL `/blog?format=rss` serves the RSS feed (`/rss.xml`, built by `src/pages/rss.xml.ts`).

**Production hosts** (`www.overyondr.com`, `overyondr.com`): none of this runs until they are in `PUBLIC_HOSTS`
(the cutover). Then `overyondr.com/<path>` is a 301 to `https://www.overyondr.com/<path>`; responses get
`Strict-Transport-Security: max-age=31536000` (no `includeSubDomains`: other overyondr.com subdomains are not ours to
force) and a `Content-Security-Policy` (`csp()` in `worker/index.js`; inline scripts get a per-request nonce, set by
the Worker); and `/robots.txt` comes from `worker/robots.js` instead of `public/robots.txt`. **Adding analytics, a
consent tool or a form service at cutover means adding their hosts to `csp()`** (or set `CSP_MODE = 'report-only'`
while trying them). Dev hosts keep `public/robots.txt`, `noindex` and the widget, and are never public.

`npm run check:worker` (after `npm run build`) runs the Worker twice under `wrangler dev` with Host headers: as
committed (every host needs the sign-in) and a scratch copy in `.wrangler/check/` with `PUBLIC_HOSTS` set to the
production hosts (www 200 with no `noindex`, no widget, HSTS and CSP; apex 301; v2.overyondrdev.com still 302 to the
sign-in; redirects, sitemap, RSS, robots, a download, the 404 page). `-- --browser` also loads every built page in
Chromium as www.overyondr.com and fails on any CSP violation (`--report-only` to try a policy change first). Run it
after any Worker or CSP change.

To try it locally: put `DEV_EMAIL="someone@overyondr.com"` in `.dev.vars` (git-ignored; honoured on localhost only),
then `npm run build && npm run preview`. Without `.dev.vars` you get the redirect to the sign-in page.

## Launch quality

`npm run quality` (after `npm run build`) runs the checks V2 must pass before it becomes overyondr.com. They serve
`dist/` with a small static server (`scripts/quality/lib.mjs`), not the Worker, so there is no sign-in and no dev-domain
`X-Robots-Tag: noindex`: results reflect production. Each check also runs on its own:

| Script               | Checks                                                                                                                                                                                                                                                                              | Fails on                                                                                                    |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `quality:seo`        | Every page: unique `<title>` and meta description, exactly one `<h1>`, canonical `https://www.overyondr.com<path>`, no `noindex`; the sitemap lists exactly the built pages; `robots.txt` allows crawling and names the sitemap; the Worker still sends `noindex` on the dev domain | any problem (description length is only a note)                                                             |
| `quality:redirects`  | Every `public/_redirects` rule ends (within 5 hops) on a page in `dist/`; every old overyondr.com URL in `scripts/quality/legacy-urls.txt` that hits a rule lands on a page                                                                                                         | a broken redirect. Old URLs with no page and no redirect are listed, not failed: decide each before cutover |
| `quality:a11y`       | axe-core (WCAG 2.0/2.1/2.2 A and AA) on every page in headless Chromium at 1280px and 375px; horizontal scroll at 375px                                                                                                                                                             | serious or critical violations, horizontal scroll. Moderate/minor are listed                                |
| `quality:lighthouse` | Lighthouse CI (desktop, median of 3) on `/`, `/how-it-works`, `/find-your-space`, `/spaces/education`, `/blog`, `/get-started`, `/faq` (`lighthouserc.cjs`)                                                                                                                         | performance < 0.9, accessibility < 0.95, SEO < 0.95 (best practices < 0.9 warns)                            |

Lighthouse reports are written to `.lighthouseci/` (git-ignored) and kept as the `lighthouse-reports` artifact of the
CI job; they are never uploaded to a public server. Locally the checks use the preinstalled Chromium/Chrome; in CI the
`quality` job installs Chromium with `npx playwright install --with-deps chromium`. The `quality` job is blocking
(owner decision, 30 Nov 2026): a pull request that breaks a check fails. Dev dependencies: `playwright`,
`@axe-core/playwright`, `@lhci/cli`. `legacy-urls.txt` is a snapshot of the old site's URLs (from V1's
`src/v1/pages`); refresh it if the live site gains pages before cutover.

## Deploys

Worker `overyondr-website-v2` (`wrangler.jsonc`). Cloudflare Workers Builds is connected to this repo: merges to
`main` build with `npm run build` and deploy with `npx wrangler deploy`. `v2.overyondrdev.com` is this Worker's
custom domain (moved from the V1 Worker in November 2026).
`workers_dev` and `preview_urls` stay `false`. overyondr.com still points to Squarespace; production domains are added
only at cutover, after sign-off.
