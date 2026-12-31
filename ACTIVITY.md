# Activity log

The working record of this website: every request, the decision behind it, what
was built, how it was verified, and what shipped.

This file is **committed**, so it travels with the code and survives a lost
laptop. Each entry sits in git history beside the commits that implemented it.

**What does not go here:** secrets, connection strings, password hashes, tokens,
or any credential value. Those live in `Credentials/RAAGA-OPERATIONS.md`, which
is local-only and never committed. Reference a secret by *name* here if you must
("rotated `ADMIN_SESSION_SECRET`") and never by value.

Newest entry first.

---

## 2026-12-31: Gurus page lists Bhasuri in Telugu

- **Requested (Bhasuri):** add the Telugu *Bhasuri* to the Gurus page's books
  section, which was left open in the Books page entry below.
- **Decision:** the homepage's Gurus section reads the same `scholarlyWorks`
  list, but the request was for the Gurus page only. A `homepage: false` flag
  keeps the new book off the homepage. With three books the third wrapped
  alone onto a second row, so from `lg` the captions narrow to 12rem and the
  gap to 2.5rem, and the covers sit in one row. "Swararaga Kadambam" wraps to
  two lines at that width. Fitting it on one line would leave almost no gap,
  so the wrap was accepted.
- **Verified:** `typecheck`, `lint`, `build` and `test:no-long-dashes` pass.
  On localhost the books sit in one row at 1280 and 1536px and wrap two and
  one at 1024 and 375px. Production: the Gurus page shows three books in one
  row at 1280px, and the homepage still lists two.
- **Shipped:** PR #34, merged as `3574781`, with the Vercel production deploy
  confirmed.

---

## 2026-12-31: Books page, request a copy on WhatsApp

- **Requested (Bhasuri):** a place to sell the Gurus' books: the two on the
  Gurus page plus *Bhasuri* in Telugu (cover photo supplied). The reader picks
  books and quantities, then chooses to collect at Jubilee Hills (show the
  location) or to have them delivered (name, phone, address, quantity). The
  school is told on WhatsApp (8247558515). There is no payment; she asked for
  the approach that fits the site best, not a full web store.
- **Decision:** the request ends as a WhatsApp message to the school, written
  out by the page and sent by the reader from their own WhatsApp. An automatic
  notification through the Cloud API would have needed a new Meta-approved
  template and would have meant storing every buyer's address on the server.
  With this approach the school gets a normal chat with a notification and can
  reply straight away about cost and timing. The trade-off: the order arrives
  only if the reader taps Send, and the page says so. No prices and no
  Product/Offer schema, per the standing rule. Delivery details are never
  stored; localStorage keeps book ids and counts only.
- **Built:** `/books` (`BookShelf`, `BookRequest`, `CopiesControl`,
  `lib/book-request.ts`, `content/seed/books.ts`) and the Telugu cover at
  `assets/books/bhasuri-telugu.jpg`. Books was added to the header, the footer
  and the sitemap. The Gurus page links to it, and the trial dock steps aside
  on `/books` for the request dock. Sends are counted as `whatsapp_click`
  (`books_collect` or `books_delivery`).
- **Verified:** `verify`, `lint` and `build` pass. `test:a11y` passes 111/111
  on `next start`, with `/books` added and the nav count raised to 7.
  `test:intro` passes 93/93. Both flows were clicked through on localhost,
  with the message checked. Production: `/books` returns 200, the Gurus link
  and the sitemap entry are present, and adding a book and choosing collect
  work live. Send was not pressed on production.
- **Shipped:** PR #32, merged as `127be4c`, with the Vercel production deploy
  confirmed.
- **Open:** the Gurus page's books section still lists two books; adding the
  Telugu *Bhasuri* there is the owner's call.

---

## 2026-11-16: Profile pages for Bharathi Polaki and Bhasuri Polaki

- **Requested:** "We keep getting questions from new people" about who the
  teachers are; add portfolios for them, photographs later. Hima pasted the
  two profiles the owner had filled in: full name, professional title,
  qualification, Guru, years of musical and teaching experience, levels,
  teaching languages, honours, performances, biography and teaching
  philosophy.
- **Analysed first:** the site already had one profile page, Dr.
  Suryanarayana Polaki's, built from his public record (alternate spellings,
  birthplace, dated awards, books, external sources), and a template that
  assumed every one of those blocks existed. The Gurus page listed profiles
  as name-only rows, and the `Faculty` type in `types.ts` was empty with no
  consumer. The supplied profiles follow the client brief's faculty template,
  a different shape.
- **Decisions (Hima, 16 Nov):**
  - One `GuruProfile` type, extended, rather than populating the unused
    `Faculty` type (two profile systems for one page) or replacing the
    sourced-record shape (which would have lost the Book schema and sources
    built for "who wrote Bhasuri"). Public-record fields became optional;
    qualification, years, levels, languages, philosophy and a provenance line
    were added. Every page prints where its facts come from.
  - Reachable from `/gurus` only; the homepage that shipped on 13 Nov is
    untouched.
  - Nothing beyond the supplied profiles: the placeholders the form left
    unfilled (Bhasuri's teaching languages, AIR accreditation) are omitted,
    no honorific is added, "several awards" is reproduced as written with
    none named. Dwaram Sathyanarayana is on Bhasuri's page as her Guru but
    not in the "Trained under" list, because every entry there carries an
    owner-written note and there is none for him yet. A text-only entry was
    tried beside the Nookala portrait and rolled back: it left a hole.
  - The lineage rule in `CLAUDE.md` and `README.md` now reads: a maestro,
    award, institution or year is attached to a Guru only as the client or
    that teacher's own supplied profile states.
- **Built:** `/gurus/bharathi-polaki` and `/gurus/bhasuri-polaki`; the
  profile page renders a facts column (qualification, trained under, years
  in music, years teaching, levels, languages, born), the sections, a
  teaching-philosophy chapter, books and sources only when the profile has
  them; `GuruCards` lists the three Gurus on `/gurus` as text entries (title,
  name, one credential line); JSON-LD Person with `hasCredential`,
  `alumniOf` and `knowsLanguage` only when stated; sitemap rows. A portrait
  slot exists on card and page and renders nothing until a photograph is
  added (one import in `content/seed/gurus.ts`). Dr. Polaki's page gained a
  qualification row and is otherwise unchanged.
- **Verified:** `verify` 14/14, `lint`, `build`, `test:seo-crawl` 40 pages,
  `check-a11y-perf` 109/109 against the production build (JS 170 KB, CSS
  16 KB, fonts 112 KB, total 343 KB of 400, zero third-party requests);
  rendered at 390px and 1280px with no overflow. The first card version set
  the names at display size and "Suryanarayana" ran into the next column;
  fixed to the subhead size before the PR. Production: PR #28 merged
  07:23 UTC, the three pages live about 45 s later, sitemap lists them.
- **Follow-up (PR #30, merged 08:21 UTC):** Hima's iPhone full-page
  capture of the homepage showed the two book covers at different, too-small
  widths. They were flex items beside their captions with no `shrink-0`, so
  WebKit shrank them to 52 px and 35 px instead of 56 px; one class added and
  both measure 56 px in headless WebKit at phone size. The covers themselves
  load on production (AVIF, WebP and JPEG all 200); the blurred placeholders
  in the capture are how iOS renders off-screen lazy images in full-page mode.
- **Not yet done:** photographs of all three Gurus; Bhasuri's teaching
  languages; the owner's one-line note for Dwaram Sathyanarayana so he can
  join the lineage list; a portrait of Dr. Polaki remains open from 12 Nov.

---

## 2026-11-12: Homepage as a sabha programme, WhatsApp clicks per button, Phoenix Arena

- **Requested:** The site was getting "very bad feedback"; analyse what went
  wrong and show three or four designs to pick from, for an overall
  improvement and a "very beautiful website". Also: store which button a
  WhatsApp chat came from without the `[ref:…]` code showing in the chat; add
  the Phoenix Arena branch on Google Maps and on the site; after review, keep
  the opening logo veil, make colours uniform across every page, and set the
  hours to 9 am to 5 pm every day at both centres.
- **Diagnosis (live page at 390px and 1440px):** one carving and one photo on
  the whole page; display type at weight 300 reading faint on cream; every
  section below the fold held at opacity 0 until scrolled, so a fast scroll,
  a slow phone or a capture saw an empty page; nine phone screens for 600
  words; no proof (press clippings, lineage) on the homepage; Phoenix Arena
  with no address; small buttons under three paragraphs.
- **Decisions:**
  - Four complete mockups were built from the real copy and photographs
    (A photo-led, B heritage and ornament, C bold modern, D clean school) and
    reviewed in a local picker file. The owner chose B ("Mandapam"), with the
    centre cards kept to text. No palette or typeface change.
  - WhatsApp attribution moves out of the message: one `WhatsAppLink` client
    component records a `whatsapp_click` event labelled with the button
    (`hero`, `final_cta`, `centre_hitech_city`, `area_banjara_hills`, and so
    on) through the existing aggregate telemetry, and the message a parent
    sends carries no code. Previously 4 of 16 buttons were counted.
  - Phoenix Arena's address and pin come from the venue the owner pinned
    (Phoenix Arena, TSIIC Park, Phase 2, HITEC City, Madhapur 500081). The
    room inside the venue is still hers to confirm.
  - Image qualities 50 and 65 are allowed in `next.config.ts` for the
    homepage's mounted prints (thumbnails that open the full scan), which
    keeps the first view under the 400 KB budget. The CSS budget, failing
    since 25 Oct, passes again: the dead word-rise rules went, a few one-off
    utilities were replaced, and the intro veil's styles are inlined in its
    component (it must be styled before the stylesheet arrives).
  - The header's ground fades in on scroll and drops away at once at the top,
    so a back-navigation never shows a half-transparent ground.
- **Built:**
  - Homepage (`src/app/(site)/page.tsx`): deep maroon opening chapter with the
    carving in a brass temple niche and the Sanskrit line inscribed above it;
    zari borders on the maroon chapters; the two centres on framed paper
    plates (no photographs); a kolam divider; the pillars in a double brass
    frame over faint swara letters; `GurusHome` (lineage reference, the
    client's paragraph verbatim, the two books); `PressHome` (three
    clippings); the listening chapter; the three steps; the four blocking
    FAQ questions (`Faq` gained `limit`, `layout`, `tone`); the closing ask.
  - Site-wide: `PageHero` renders every page (About, The Gurus, Learning,
    Events with its photograph in a niche, intent and guide pages, centre and
    area pages, Contact, thank-you, legal pages, 404) on the same maroon
    chapter between zari borders; the night and image heroes are gone.
    Display weights 400 to 500 instead of 300; tighter chapter spacing;
    scroll reveals start from a third of their ink instead of invisible;
    `ornament.css` (zari, frame, bracket, niche, oval, kolam, watermark,
    clip row).
  - `src/components/ui/WhatsAppLink.tsx` at all 17 call sites; admin
    dashboard shows WhatsApp clicks by button.
  - `site.hours` ("9 am to 5 pm, every day", `Mo-Su 09:00-17:00`) in the
    seed, read by the structured data (institute and both centres), the
    contact block and the centre pages.
- **Verified:** `verify` 14/14, `lint`, `build`, `test:a11y` 107/107 and
  `test:intro` 93/93 against the production build (JS 170 KB, CSS 16,122 B
  gzipped of 16,384, fonts 112 KB, total 357 KB of 400, zero third-party
  requests); rendered at 390px and 1280px with no horizontal overflow.
  Production (PR #25 merged 19:26 UTC, PR #26 merged 19:30 UTC, live about
  70 s later): homepage and inner pages carry the zari chapters, the intro
  veil is present, every `wa.me` link is the clean message, the Hitech City
  page shows the venue address and the hours, and the JSON-LD carries
  `openingHours`.
- **Google Business Profile:** a second "The Raaga" location was created in
  the himacharan128 Business Profile Manager at the Phoenix Arena address
  (category Music school, phone, website `/music-classes/hitech-city`,
  description). It is not publicly visible until the owner verifies it by
  video; a step-by-step guide for her is on Hima's Desktop. Opening hours
  still have to be set on both listings (the session was asked to sign in
  to Google again).
- **Not yet done:** the room inside Phoenix Arena; the Google listing
  verification and hours; a portrait of Dr. Polaki; the Journal and Gallery
  content.

---

## 2026-11-12: Neighbourhood pages for eight Hyderabad localities

- **Requested:** "SEO is just too bad": the site should show for Hyderabad and
  its affluent localities (Banjara Hills, Jubilee Hills and so on).
- **Measured first (12 Nov, Hyderabad IP):** Google's AI Overview for
  "carnatic music classes hyderabad" now lists RAAGA, without a rating, while
  every competitor shows 28 to 273 reviews; the site is still not on organic
  page 1. Bing: #4 for that query, #1 for "carnatic music classes jubilee
  hills", absent for "music classes banjara hills" and "music classes jubilee
  hills"; Bing's local pack has no RAAGA (no Bing Places). The Google Business
  Profile still shows "Add hours" and no reviews. Google CAPTCHA-blocked the
  automated tab, so the per-locality Google ranks were not re-measured.
- **Decisions:**
  - Build the area pages the owner chose on 2026-10-15, gated on map facts
    rather than the school facts that never arrived: each page says there is
    no branch there, names the nearest centre, gives the road distance
    (OpenStreetMap routing, 2026-11-12, rounded) and a journey time range, and
    offers online or a hosted community class. No student claims, batch times,
    community venues or fees. Phoenix Arena's address is still unconfirmed, so
    Hitech City distances are to the Hitech City area.
  - Eight localities only, each within a realistic weekly journey of a centre:
    Banjara Hills, Film Nagar, Madhapur, Gachibowli, Kondapur, Manikonda,
    Kokapet, Financial District (with Nanakramguda). Kukatpally and the rest
    stay as lines on the hub.
  - CSS budget: the branch measured 16,569 bytes gzipped against 16,546 live
    and the 16,384 limit, the same pre-existing failure as 2026-10-25. Budget
    not raised; the trim remains separate work.
- **Built:** `src/content/seed/areas.ts` (`Area` type, eight entries) rendered
  by the existing `/music-classes/[centre]` route through `AreaPage.tsx`;
  "By neighbourhood" section on `/music-classes`; "Within reach of ..." link
  sentence under the two centres on the homepage (text nodes beside each link,
  so the target-size check treats them as sentence links); catchment names on
  the centre pages now link to the area pages; sitemap, `areaServed` in the
  site schema and `llms.txt` extended; `check-seo-intents` validates the area
  pages (unique titles and descriptions, length budgets, distinct copy, valid
  neighbours, no centre slug collision).
- **Verification:** `npm run verify`, `npm run lint`, `npm run build` green.
  `check-a11y-perf` against the production build: 106 passed, 1 failed (the
  CSS budget above). Pages smoke-tested on localhost (titles, canonicals, H1s,
  JSON-LD, 404 for an unknown slug) and reviewed in Safari.
- **Deployment / production status:** PR #23 merged 2026-11-12 17:15 UTC by
  himacharan128 (auto mode refused to run the merge itself); live on
  theraaga.in within a minute. Verified on production: all eight pages serve
  200 with the right titles and H1s, the sitemap lists them, the homepage and
  hub link to them, `llms.txt` names them. `npm run seo:indexnow` accepted 38
  URLs (HTTP 200).
- **Follow-up / owner action:** unchanged and still the bottleneck: add hours
  and gather reviews on the Google Business Profile, import the profile into
  Bing Places, list the school on Justdial, UrbanPro and Sulekha (OTP to the
  school phone). Re-measure Google ranks for the locality terms once the
  CAPTCHA clears. Note the brand collision "Raaga Hindustani Music, Jubilee
  Hills" on Justdial.
- **Credential or access impact:** none.

---

## 2026-10-25: Google profile pin, Dr. Polaki profile, foundation guides

- **Requested:** Use the Google Business Profile location instead of a manual
  map pin; cover Dr. Suryanarayana Polaki and his books (search Google for
  facts); widen search reach so RAAGA shows for music school searches.
- **Decisions:**
  - Map links open the profile itself (CID URL), the pin uses the profile's
    coordinates (17.4359741, 78.4084949), and the institute JSON-LD node
    declares the profile with `sameAs`.
  - Dr. Polaki's lineage, awards, institutions and years come from the
    Swararaga Kadambam author note, The Hans India of 4 Aug 2015 and Best Book
    Centre, all cited on the page. The repo rule says such facts come from the
    client; the owner reviewed them on localhost and said yes, and also
    approved the "Dr." form (the 2015 sources print "Sri").
  - No pages for instruments or music styles RAAGA does not teach: those would
    be doorway pages under Google's spam policy. Reach comes from intent pages
    for what is taught, plus off-site signals (reviews, categories).
  - CSS budget: main was already at 16,502 bytes gzipped against 16,384 before
    this work (which adds about 10). Owner chose to ship and trim the CSS as
    separate work. Budget not raised.
- **Built:** `/gurus/suryanarayana-polaki` (ProfilePage, Person, Book JSON-LD,
  no offers) from `src/content/seed/gurus.ts`; "Who teaches here" row on
  `/gurus`; three guides in `learning-guides-foundations.ts` (Carnatic music
  for beginners, what is a raga, Carnatic vs Hindustani); `/music-classes`
  title and H1 for "music classes Hyderabad" (OG title unchanged);
  `public/llms.txt`; sitemap dates.
- **Verified:** `verify`, `lint`, `test:seo-crawl` (30 pages),
  `check-local-release` pass; `test:a11y` 98 of 99, the CSS budget being the
  one pre-existing failure. Production (PR #20): all new URLs return 200, the
  Jubilee Hills page links the CID URL, the homepage JSON-LD carries the new
  coordinates, the sitemap lists the profile. IndexNow accepted 30 URLs.
- **Not yet done:** trimming the CSS back under budget; Google reviews (the
  owner is asking families); a portrait of Dr. Polaki (none yet).

---

## 2026-10-16: Student attendance and eight-class packages

- **Requested:** A private dashboard to mark attendance, track packages of
  eight classes, and on the eighth class send a calendar image of the attended
  dates on WhatsApp to the student and to the school, with renewal keeping
  the history.
- **Decisions:**
  - Built inside the existing admin (`admin.theraaga.in`), same login, same
    Atlas database through `MONGODB_ADMIN_URI`. No new service.
  - Only attended records count. One active package per student, one attended
    class per student per day, one message per completion and recipient, all
    enforced by unique indexes; the eighth class is a guarded transaction.
  - Children: this is the enrolment record the privacy policy already
    describes. The name the school uses, never a date of birth; for a student
    under 18 the contact and number are the parent's, matching the
    safeguarding page. The student message needs recorded WhatsApp consent,
    re-checked at send time.
  - WhatsApp Business Platform Cloud API with an approved utility template and
    the calendar PNG as image header. A send that may already have reached
    WhatsApp is marked "Check WhatsApp" and never resent automatically.
    Until the `WHATSAPP_*` variables are set, completions are held.
  - Corrections: remove or re-date on an active package; re-date only on a
    completed one (marked amended, corrected calendar sent by hand); removing
    from a completed package needs a reopen, which keeps the original
    completion in history and holds the next message for a manual send.
  - Vercel Hobby allows one cron a day, so sending starts straight after the
    completing tap, admin actions flush a little of the queue, and the
    03:30 UTC cron is the safety net.
- **Built:** `/admin/attendance` (phone screen), `/admin/students` (summary,
  needs attention, completions, search, add/edit/deactivate/erase),
  student pages with packages, history, corrections, renewal, calendar
  preview and message retry; `src/lib/calendar-image.tsx` (next/og);
  `src/lib/whatsapp-cloud.ts`; `src/data/notifications.ts`; signed webhook
  `/api/whatsapp/webhook`; cron `/api/cron/notifications`. Setup steps for
  Meta are in the README.
- **Verified:** `verify`, `lint`, `build`, and new `test:attendance`,
  `test:notifications`, `test:calendar`, `test:attendance-ui` against an
  in-memory replica set with mocked WhatsApp (races at 7/8, five taps at 6/8,
  duplicate dates, retries, timeouts, out-of-order receipts, signatures).
  Independent review found a batch-start lease, consent not re-checked at
  send, and a 5xx resend path; all fixed with regression tests. Full flow
  driven at 375px on localhost against a throwaway database. Production
  (PR #18): routes deployed, admin pages redirect to sign-in with no data,
  calendar image 401 without a session, webhook 403/503 until configured,
  cron 401 without its secret.
- **Not yet verified:** a signed-in production load of `/admin/students`
  (first load creates the new collections and indexes), and any live WhatsApp
  delivery, which waits on the Meta account, template approval and variables.
- **Mistake:** while starting the localhost review, a preview tool ran the
  workspace's default dev server for 9 seconds, which uses the main checkout
  and its production `.env.local`. Its homepage beacons added about two
  anonymous page views to the live daily totals. No personal data. Lesson
  recorded: check which server a preview tool actually started.

---

## 2026-10-15: Search coverage across Hyderabad, India and abroad

- **Requested:** Rank for Carnatic and music class searches in every Hyderabad
  area, Telangana, Andhra Pradesh, India and abroad (USA, UK and so on), and be
  recommended by ChatGPT, Gemini and the other assistants.
- **Research:** six agents covered the code, the live site and its rankings,
  Google's policies, AI assistants, Indian search phrases and competitors, and
  searchers abroad. Search Console (3 months): 706 impressions, 25 clicks, 24
  pages indexed; online class searches sit around position 45 to 55.
- **Decisions (owner chose the recommendations):**
  - One Hyderabad hub page now. Six area pages (Kondapur, Manikonda,
    Gachibowli, Madhapur, Kukatpally/KPHB, Nallagandla) only once the school
    supplies true facts for each. A page per locality is a doorway page under
    Google's spam policy.
  - Online hub now; USA, UK, Gulf and Telugu-medium pages once real class hours
    and a Telugu-speaking teacher are confirmed.
  - Stay on theraaga.in, no Telugu translation yet, keep allowing AI crawlers.
- **Built:**
  - `/music-classes` hub: both centres, community classes, a plain answer for
    each further area, Telangana/AP and abroad pointing to online.
  - School, centres and website schema on every page (inner pages referenced
    `#org` and `#institute` that only the homepage defined). Course nodes on
    the intent pages and a Course list on `/learning`, no offers. Guides are
    dated Articles and show "Updated" on the page.
  - Online page title and description name the markets; a summer-time note.
  - Sitemap `lastmod` dates and the hub; footer links to the hub and guides;
    legal pages get descriptions and their own og:url; `host` dropped from
    robots.txt.
  - Search Console sync keeps 1000 queries and pages (was 25); the admin table
    still shows the top 25.
  - IndexNow key in `public/` and `npm run seo:indexnow`, to run after each
    production deploy.
  - Jubilee Hills pin corrected to 17.43594, 78.4085 (beside the Office of
    Ashok Ram Kumar, Road Number 24), as the owner confirmed on site. The old
    point was about 55 m off, and Google's profile pin about 90 m off the
    other way.
- **Off-site:** Bing Webmaster Tools set up by importing from Search Console
  (himacharan128@gmail.com) and the sitemap submitted. Google Business Profile
  service areas partly added; hours and the name wait for the school.
- **Verification:** `verify`, `lint` and `build` pass. `test:seo-crawl` passes
  on 26 pages. `check-a11y-perf.mjs` 95 passed (hub added to its targets),
  338 KB total. `test:intro` 93 passed. JSON-LD parsed on all 26 pages: no
  dangling references, no price keys.
- **Deployment / production status:** PR #16 merged and verified on
  theraaga.in: `test:seo-crawl` passes against production (26 pages), the hub
  serves, the schema carries the corrected pin and all 26 sitemap URLs have
  `lastmod`. IndexNow accepted the 26 URLs (HTTP 202).
- **Google Business Profile:** the owner moved the pin. 20 service areas saved
  (Google's cap): Hyderabad, Secunderabad and 16 Hyderabad areas, plus Nalgonda
  and Mahabubnagar. Cities further away (Kurnool, Kadapa, Vizag,
  Vizianagaram) are not added, because Google limits service areas to about two
  hours' drive; the website's online pages reach them instead.
- **Credential or access impact:** Bing was granted read-only Search Console
  access for the import.

---

## 2026-10-11 — Homepage hero: the Saraswati carving

- **Requested:** Replace the hero photograph with the wooden Saraswati carving,
  keeping the same design, aesthetics and text. Bhasuri asked for it to be
  verified and deployed when done.
- **Decision / scope:**
  - Another session's attempt moved the inscription, changed the frame ratio and
    dropped UI props. Bhasuri rejected it, and its worktree and branch were
    removed.
  - Here `Hero.tsx` keeps its markup, classes, frame ratio (736:1150), motion
    props and the in-print inscription position. Only the import, the phone
    `object-position` and the comments changed.
  - The carving filled its frame, leaving no empty area for the inscription, so
    the print was composed with `sharp`: the carving (scaled 0.61, no upscaling)
    sits bottom-aligned on a backdrop continued from the photo's own edge
    texture, with a clean upper area for the inscription. No generative fill.
  - All metadata is stripped. `tambura.jpg` is deleted.
- **Verification:** `npm run verify`, `lint` and `build` pass.
  `check-a11y-perf.mjs` gives 93 passed, 0 failed, with 338 KB total. Screenshots
  were checked at 1440, 1280, 1024, 768, 640 and 375 px.
- **Deployment / production status:** Merged and verified on production.
- **Credential or access impact:** none.

---

## 2026-10-11 — WhatsApp preview card and the "Why RAAGA" photograph

- **Requested:** A share card reading just "Carnatic music classes" (no
  Hyderabad) with the brand logo; and the amphitheatre concert photograph in the
  homepage's "Why RAAGA" section.
- **Decision / scope:**
  - The card uses the site's own vector emblem and wordmark, recoloured
    #834848, so the "g" counters are true holes. The earlier draft's raster PNG
    wordmark (white-filled counters) was not used.
  - The card copy is "Carnatic music classes" / "For children and adults · In
    person and online".
  - Root `og:title` is now "RAAGA: Carnatic Music Classes". The Google `<title>`
    keeps "Hyderabad" for local search.
  - `src/lib/og-image.ts` is bumped to `/opengraph-image?v=2` so the 16
    shared-image pages refresh.
  - The "Why RAAGA" photograph is `event-img-0861` (guardian consent confirmed
    2026-10-03), shown at its own 3:2 shape.
- **Verification:** `npm run verify`, `lint` and `build` pass.
  `check-a11y-perf.mjs` gives 93 passed, 0 failed (og:image served 200 PNG on
  every route). The card was checked at 1200px and at a 300px phone size.
- **Deployment / production status:** Merged and verified on production.
- **Follow-up / owner action:** Forward `https://theraaga.in/?v=2` for a fresh
  WhatsApp card; the bare URL's old card stays cached for a while. `test:intro`
  needs Playwright's WebKit, which is not installed on this laptop.
- **Credential or access impact:** none.

---

## 2026-10-09: Site redesign, header fix and homepage intro

- **Requested:** On 2026-10-08 Bhasuri asked for a full revamp of the public
  site's look with the words unchanged, a fix for the header vanishing on cream
  pages, and a cinematic homepage intro. After seeing the intro on localhost
  she set its rule: the full version on every new tab, never on a refresh. She
  reviewed all three on localhost and approved them for production.
- **Decision / scope:** A second-generation design system read as a concert
  programme: parchment grounds ruled with hairlines, light literary display
  type, Inter for anything operated (buttons, menu, chips and labels had been
  falling back to the serif), and whole chapters changing ground (parchment,
  paper, sand, the dark stage, the maroon close) instead of coloured boxes.
  Every public page rebuilt on it; copy unchanged apart from long dashes. The
  header now takes its ink from what is actually beneath it, so a page Next
  keeps hidden in the document after a visit can no longer set it. The intro,
  "sound becoming form", plays once per tab on a fresh arrival at `/` from
  outside the site: 2.9 s on a desktop, shorter on a phone, a plain fade under
  reduced motion. Never on a reload, back or forward, a second arrival in the
  same tab, a background tab or a deep link. Any key, tap, wheel or scroll
  lifts it; it keeps only a per-tab sessionStorage flag and fails open. The
  admin portal is not restyled.
- **Work completed:** The intro in `src/components/intro/` (score, runtime,
  markup). `globals.css` split into ordered partials in `src/app/styles/`
  (tokens, tones, base, type, components, motion, chrome, intro) so no file
  passes 500 lines. `Header`, `Footer`, `StickyMobileBar`, `PageHero`,
  `Section`, `Prose` (new, the legal pages as a numbered document with a
  contents rail), `Reveal` and `AddressLine` (new), and every section and page
  under `src/app/(site)`. New checks: `test:no-long-dashes` in `verify`, and
  `test:intro` (Chromium and WebKit) after `test:a11y`, which now also checks
  header legibility across client-side navigation.
- **Verification:** `verify`, lint and production build pass. `test:a11y`
  93/93 on the production build: JS 169 KB, CSS 15 KB, fonts 112 KB, total
  353 KB, zero third-party requests; no budget raised. `test:intro` 93/93,
  including LCP 212 ms with the intro against 204 ms without and CLS 0.
  `test:e2e` 13/13 against a dev server with `MONGODB_URI` empty. The
  stylesheet split was built before and after: every CSS and JS file
  byte-identical.
- **Deployment / production status:** PR #12 merged to main (`4f9d829`);
  Vercel production deploy succeeded. Verified on theraaga.in in Chromium and
  WebKit with analytics blocked: the intro plays in a new tab and not on a
  reload or an inner page, the phone and reduced-motion versions run, the
  header reads at 15:1 on Contact after the Gurus page, all 25 sitemap pages
  answer 200, the 404 page renders, no console errors. Production CSS is
  byte-identical to the tested build.
- **Follow-up / owner action:** Bhasuri to decide whether the intro gets a
  visible Skip button (any tap or key already skips it), "Prārambha" or
  "Prārambham", whether number ranges such as the age bands keep their en
  dash, rights to the hero photograph, the empty Gallery wording, and whether
  the admin portal is restyled. Note: the first visit after a deploy can miss
  the intro while the homepage cache is rebuilt, because the intro skips any
  page that took over 2.5 s to arrive.
- **Credential or access impact:** none.

---

## 2026-10-06: Motion and ornament on the homepage

- **Requested:** The owner found the site stagnant and template-like and asked
  for a much livelier design with many animations, traditional rather than
  modern, with the copy unchanged. A first attempt that changed the ground to a
  dark maroon and the display face to Rozha One was shown on localhost and
  rejected ("lets not change font and colors lets improve the existing one").
  It is parked, unpushed, on `design/kutcheri-revamp` and did not ship.
- **Decision / scope:** Keep every colour token, typeface and radius from the
  2026-10-05 design. Add movement and a small ornament family, all in CSS with
  no JavaScript and no new requests: the hero headline rises word by word,
  four tanpura strings hum in the left margin on wide screens, rings of sound
  leave the headline, the photograph breathes slowly, the seven swaras pass
  along the hero's bottom edge, section headers and card grids reveal on
  scroll with CSS view timelines, the pillar watermarks drift against the
  scroll, the trial thread draws in, swara keys send out a ring when they
  sound, and the filled button's hover sweeps in. Ornament: a short gold rule
  before every kicker, gold corner brackets and a numeral on the centre cards,
  a zari border above the closing band and a kolam generated from rosette
  curves. Everything stops under prefers-reduced-motion and no content is
  hidden when an animation cannot run. Homepage and shared primitives only;
  inner pages inherit the kicker rule, button hover and section reveal.
- **Work completed:** `globals.css` (motion and ornament blocks, kicker rule,
  slow step 420 ms), `Ornament` (Strings, NadaRings, SwaraMarquee, Kolam,
  ZariBand), `Hero`, `Section`, `TrustStrip`, `Centres`, `Pillars`,
  `ListenWatch`, `TrialProcess`, `FinalCta`, `Button`, `SwaraStrip`.
  `check-a11y-perf.mjs` now ignores inline `data:` URIs in the third-party
  count; they have no host and are not requests.
- **Verification:** `test:contrast`, `test:no-prices`, `test:enquiry`,
  `test:seo-intents`, lint and production build pass. `test:a11y` 76/76
  against the production build with `MONGODB_URI` empty: JS 163 KB, CSS 14 KB,
  fonts 112 KB, total 322 KB, zero third-party requests. Fold checked at 390
  and 1440 px; the primary button stays above the fold at both. `test:e2e`
  not run: no form or data change.
- **Deployment / production status:** Merged to main; Vercel production
  deploy; verified on theraaga.in.
- **Follow-up / owner action:** Roll the same vocabulary to About, The Gurus,
  Learning, Events and Contact once the homepage has been seen live. A second
  session was editing SEO pages in the same checkout on this date; its work is
  separate and was not included here.
- **Credential or access impact:** none.

---

## 2026-10-05: Quieter, more consistent visual design

- **Requested:** Bhasuri found the UI overloaded with effects and asked for a
  polish pass without touching copy, page structure, data or routing.
- **Decision / scope:** One maroon, taken from the logo (#834848), with darker
  hover (#6E3A3A) and deep (#612A2C) steps. Flat ivory ground, with off-white
  only for forms and clickable cards. Removed the page grain, the radial washes,
  the section gradients and the decorative circles. Buttons cut from five
  variants to three (filled, outline, text). Radii 8 / 12 / 16 px, no shadows
  at rest, one motion scale (120 / 180 / 240 ms), a 160 ms route fade. Plain
  solid header, docked mobile bar. Non-clickable groups became ruled lists;
  cards are kept for centres, learning paths, press clippings and the form.
  Removed the unused orbit/breathe animations, `Reveal` and `TanpuraRule`. A
  second, editorial redesign was tried the same day and rejected before it
  shipped; it is not in this change.
- **Work completed:** `globals.css` tokens, `Button`, `Header`,
  `StickyMobileBar`, `Accordion`, `Section`, `PageHero` and 20 section and page
  components. `check-contrast.ts` updated to the new palette. Browser theme
  colour set to the logo maroon. The admin portal and the OG image are unchanged.
- **Verification:** `test:contrast`, `test:no-prices`, `test:enquiry`,
  `test:seo-intents`, lint and production build pass. `test:a11y` 76/76 against
  the production build. `test:e2e` 13/13 against a dev server with local lead
  storage. No horizontal overflow at 360, 390, 412, 820 or 1440 px.
- **Deployment / production status:** Merged to main; Vercel production deploy.
- **Credential or access impact:** none.

---

## 2026-10-03 — New change flow and the never-focus-Safari rule

- **Requested:** Bhasuri set two hard rules.
  - Never bring Safari to the front.
  - Every change follows: do it → localhost → tell her where to review → her
    confirmation → ship all the way to production.
- **Decision / scope:** This replaces the old 10-step loop that asked her to
  confirm a proposal before building. Her confirmation after reviewing on
  localhost is now the single gate. Requests that would break a legal constraint
  are still raised before building.
- **Work completed:** Rewrote "Working with Bhasuri" and the Browser paragraph in
  `CLAUDE.md`. Updated the workspace `CLAUDE.md` and project memory to match.
  Messaged the three running sessions.
- **Verification:** Docs-only change; no application code touched.
- **Deployment / production status:** Merged to main.
- **Credential or access impact:** none.

---

## 2026-10-03 — Publish all event photographs with recorded guardian consent

- **Requested:** Bhasuri asked for all event photographs to be shown.
- **Decision / scope:** 14 photographs depicting children were consent-gated.
  Bhasuri confirmed the school holds guardian consent for every child in them,
  so each now records `guardianConsentObtained: true, obtainedAt: '2026-10-03'`.
  The consent records are kept by the school, not in this repo. `consentGate()`
  is unchanged and still filters any future photograph added without consent.
  The privacy notice's written-consent promise remains accurate, so it was not
  changed.
- **Work completed:** Updated the consent records in
  `src/content/seed/event-photos.ts`. Added 14 `.gitignore` negations and
  committed the 14 files. All 18 event photographs now render, in 6 occasion
  groups including the Ainavilli temple concert. Metadata, including GPS, is
  stripped from every file.
- **Verification:** `npm run verify`, `lint` and `build` pass; `test:a11y` 76
  passed, 0 failed, 321 KB total.
- **Deployment / production status:** Merged and verified on production.
- **Access:** The auto-mode safety check blocked committing these photographs
  to the public repo. Bhasuri added her own project-local allow rules for
  `git add`, `git commit`, `git push` and `gh pr merge` in
  `Dev/Raaga/.claude/settings.local.json` (not committed).
- **Credential or access impact:** none.

---

## 2026-10-03 — Owner's content pass: home, Gurus, Learning, Events, logo

- **Requested:** Bhasuri reviewed the site page by page and asked for specific
  copy, layout and content changes, new photographs and press coverage, a
  site-wide spelling check, and a crisp logo.
- **Decision / scope:**
  - Copy changes are the owner's own words or direct edits she asked for.
  - The two maestro lines and the book notes were drafted from the content
    master, then approved by her.
  - She was told twice that the tambura photograph (probably from Pinterest)
    and the Nookala portrait (The Hindu) appear to belong to other publishers.
    She chose to publish them.
  - **Event photos depicting children are consent-gated.** 14 photos are seeded
    with `hasMinors: true` and no recorded consent, so `consentGate()` filters
    them. Their files are excluded from this public repo by `.gitignore` until
    consent is recorded per photo, with a negation line for each one cleared.
    The 4 adult-only temple photos are live.
- **Work completed:**
  - *Home.* "A decade" replaces 2016; the hero line says "Carnatic vocal
    classes". The centres are titled "RAAGA, Jubilee Hills/Phoenix Arena".
    Online and Community are boxed like the centres, with Community highlighted.
    "Gulf" is gone from the Online card. "Meet the tradition" is removed, and the
    tambura photograph sits in the hero card.
  - *Gurus.* "How we teach", "Recognition and honours" and Sri Dwaram
    Durgaprasada Rao are removed. Padma Bhushan Dr. Nookala Chinna
    Satyanarayana gets a portrait card. Both books show their covers.
  - *Learning.* Level badges, week estimates, the source footnote and the
    "Find your starting point" hub are removed.
  - *Events.* "In the press" (Metro India, Sakshi, Andhra Jyothy) and "From our
    gatherings", grouped by occasion. All photo metadata, including iPhone GPS,
    is stripped.
  - *Spelling.* Every page plus alt text and metadata was checked against a
    dictionary. "Ainavilli" (owner's spelling) and "Thiruvaiyaru" are fixed, and
    one FAQ is aligned to "Alankaras" and "Geetams".
  - *Logo.* The raster wordmark had white-filled "g" counters and a clipped
    final "a". It is replaced by a potrace vector of the client's 2000px master
    (`raaga-wordmark.svg`, currentColor, evenodd holes). The footer lockup now
    links home in ivory on the dark footer. The structured-data logo is now
    `raaga-logo.png`.
- **Files or services changed:** Home, Gurus, Learning and Events pages and their
  components; seeds; `.gitignore`; `public/brand/`; `public/events/` (4 cleared
  files); `src/assets/`.
- **Verification:** `npm run verify`, `lint` and `build` pass. `test:a11y` gives
  76 passed, 0 failed, with budgets met. Gated photo URLs are absent from the
  rendered pages, and no gated image file is tracked by git.
- **Deployment / production status:** Shipped as the next PR; verified on
  production after merge.
- **Follow-up / owner action:**
  - Record guardian consent per event photo to publish the other 14.
  - Supply a higher-resolution Swararaga Kadambam cover and the tambura original.
  - The intent pages are no longer linked from the visible site since the hub
    was hidden; they remain in the sitemap.
  - Workspace rule added: never bring Safari to the front.
- **Credential or access impact:** none.

---

## 2026-10-03 — Restore the client's paisley emblem to the brand lockup

- **Requested:** "This is the logo. This is missing in my website. Make it proper
  clarity and then add it to assets and then add it wherever logo is required,
  beside Raaga." Supplied as a gold image pasted into chat.
- **Decision / scope:** The chat image was not used as the source. The client's
  own master lockup — the paisley emblem *and* the `raaga` wordmark together — is
  embedded at 2000x2000 in `docs/Music Teaching Portfolio Design.pdf`, and the
  designer's website mockup in the same deck places the emblem to the left of the
  wordmark in both header and footer. That settled both the artwork and its
  placement from client material rather than from a redraw, which the
  never-fabricate rule requires.
- **Work completed:** Extracted the master lockup from the PDF's embedded image
  streams. The motif within it is only 136x547 and soft-edged, so it was traced
  to vector (potrace, over a smoothed coverage field — a direct trace encodes the
  blur as thousands of nodes) rather than shipped as a blurry raster. Result:
  `public/brand/raaga-emblem.svg`, 31 KB on disk, 10.7 KB gzipped, sharp at any
  size. It is painted as `currentColor` through a CSS mask, so one cached file
  serves the ivory header, the maroon footer and admin instead of one export per
  colourway. New `Wordmark` component holds the lockup for all three call sites.
- **Two judgement calls worth recording:** The emblem's ink is sampled from the
  wordmark raster (`#834848`), *not* `--color-accent` (`#6B1F2A`) — the two sit
  side by side and a deeper maroon beside the lettering reads as two marks rather
  than one. And the master artwork puts the emblem at 2.45x the lettering's
  height, which overflows the 64px mobile bar, so the lockup holds it at 1.35x
  and derives the gap from the artwork's own ratio.
- **Files or services changed:** `public/brand/raaga-emblem.svg` (new),
  `src/components/ui/Wordmark.tsx` (new), `src/app/globals.css`,
  `src/components/layout/Header.tsx`, `src/components/layout/Footer.tsx`,
  `src/components/admin/AdminHeader.tsx`.
- **Verification:** `verify` 14/14, `lint`, `build` clean. `test:a11y` against a
  production build: 33/33, CSS 14/16 KB, fonts 112/120 KB, total 337/400 KB. No
  budget was raised. Checked in Safari and at 375px. Production confirmed after
  deploy: `/brand/raaga-emblem.svg` serves 200 `image/svg+xml` at 31,266 bytes,
  and the lockup markup renders in both header and footer on theraaga.in.
- **Deployment / production status:** Merged as #3 and live on theraaga.in.
- **Follow-up / owner action:** Two items were deliberately left alone. (1)
  `src/app/icon.svg` is a 394 KB crude trace of this same motif; replacing it
  with the clean asset would cut ~92% from a file every visitor downloads, and it
  awaits the owner's decision. (2) The OG image was not touched, because the
  freeze rule governs it — see the note under that heading in `CLAUDE.md`.
- **Credential or access impact:** none

---

## 2026-10-03 — Full-site UAT review and fixes

- **Requested:** Bhasuri asked for a review of theraaga.in and admin.theraaga.in
  from every user's perspective, noting the site felt repetitive. She then asked
  for every code-fixable recommendation to be applied.
- **Decision / scope:** 33 findings across both portals. Everything fixable in
  code is done. Items needing facts or media from the owner are left open
  (below) rather than filled with invented content. Work happened in separate
  git worktrees with no `.env.local`, so nothing could reach production; a second
  session was editing the brand lockup in the main checkout at the same time.
- **Work completed:**
  - *Repetition.* The two centre pages shared 101 of 118 sentences; now 12.
    Centre page vs `/contact`: 78 → 6. One closing ask (`FinalCta`) everywhere,
    with the inline form only on `/contact`. The Guru–Shishya passage is told
    once, on `/about`. `/about` no longer repeats the centre cards. Intent pages
    lost their shared where-to-learn boilerplate. `/carnatic-vocal-classes-hyderabad`
    retired with a 308 to `/` — it shared the homepage's title and competed with it.
  - *Conversion path.* The form heading matches every button ("Book a trial
    class."). The hero has one primary and one WhatsApp action (owner approved
    replacing the client's "Explore RAAGA"). The desktop nav shows from 1024px,
    and Gallery and Journal stay out of the nav until they have content. The events
    "message us" line now actually opens WhatsApp.
  - *WhatsApp previews.* 12 of 14 pages emitted no `og:image`: any page with its
    own `openGraph` dropped the file-convention image. All restored with the
    existing frozen image; a regression check now asserts it on every route.
  - *Accessibility.* The homepage stats were announced twice. Footer and conversion
    links were under the 24px WCAG 2.2 target the footer claims; fixed, and the
    claim is now enforced on all public routes by `test:a11y`.
  - *Design consistency.* The maroon gradient is kept to the hero, the closing band
    and thank-you. `/getting-started` was rebuilt on the site's tokens. The duplicate
    ornament, an off-system card and an over-500-line form file were fixed.
  - *Admin portal.* A lowercase-username sign-in set a cookie that every page
    then rejected. The portal no longer renders inside the public header and
    footer (a `(site)` route group, plus `global-not-found` behind
    `experimental.globalNotFound`). Login rate limiting now survives serverless
    instances (Mongo-backed, IP stored only as an HMAC). Enquiries can be deleted
    for erasure requests. Phone-friendly lead cards added.
  - *DPDP retention.* The privacy notice promised 24-month deletion, but no TTL
    index existed and `retentionUntil` was a string, which TTL ignores. Leads now
    store a Date; on first admin load the index is created and old strings are
    converted.
- **Files or services changed:** 59 files across 32 commits on `uat/full-pass`. No
  service, DNS or Vercel setting touched.
- **Verification:** `npm run verify`, `lint` and `build` pass. `test:a11y` gives
  76 passed, 0 failed (was 33) with budgets met — 320 KB total, down from 326.
  Admin sign-in and rate limiting were proven with throwaway credentials on a local
  server; the Mongo code paths were checked against a recording stub. `test:e2e`
  was not run.
- **Mistake recorded:** `CLAUDE.md` said `env -u MONGODB_URI` isolates `test:e2e`
  from production. It does not — Next reloads `.env.local` and refills it. Fixed to
  `MONGODB_URI=`. The 2026-10-02 entry below says `test:a11y` ran "with
  `MONGODB_URI` deliberately unset"; under this finding it was not actually
  unset. That run only loaded pages and submitted nothing, so no data was affected.
- **Deployment / production status:** Merged as #4 (with #2) and verified live on
  theraaga.in: og:image on 21 of 21 routes, centre pages sharing 9 sentences (was
  101), admin portal free of public chrome. On first admin load after deploy, the retention step creates the
  `leads_retention_ttl` index and converts existing leads' `retentionUntil` to Dates.
- **Follow-up / owner action:**
  - Legal pages: grievance officer, safeguarding contact, registered entity, and
    billing and notice terms. The "Draft, pending review" banner stays until these
    are supplied.
  - Content: Guru profiles, consented photographs, the Phoenix Arena street address,
    current batches, real testimonials (via Google Business Profile).
  - Merge the parallel brand-lockup work; expect small overlaps in `Header.tsx`
    and `Footer.tsx`.
  - Pre-existing, filed separately: the admin Mongo client caches a failed
    connection for the life of an instance.
- **Credential or access impact:** none. New collection `admin_login_attempts`
  (hashed keys only, auto-expiring). No secret read, moved or rotated.

---

## 2026-10-02 — Unblock deployment; correct the admin client's scope comment

- **Requested:** Bhasuri's first merge did not reach production. Find out why and
  get deployment working.
- **Diagnosis:** Vercel reported *"Deployment was blocked — the commit author did
  not have contributing access to the project on Vercel. The Hobby Plan does not
  support collaboration for private repositories."* Both the preview (`2d80cb4`)
  and the production deploy (`a934fa1`) were refused; the last success was
  `854f0c0` on 14 September, authored by himacharan128. Production was serving a
  17-day-old build the whole time and visitors were unaffected, but nothing
  could ship. Cause: a private repo plus a collaborator plus the Hobby plan.
  The stored Vercel CLI token is also dead — `vercel whoami` returns
  "User not found", so there is no CLI access until it is replaced.
- **Decision / scope:** Owner chose to **make the repository public**, which
  Hobby does allow collaboration on. Before doing so, the full git history was
  audited: no `.env`, credential or lead file has ever been committed, no
  connection string, API key or private key appears anywhere in history, and the
  only phone number present is the `9848012345` fixture in
  `scripts/test-enquiry.ts`. The seed content that became public is already
  visible on the live site. Two alternatives were offered and declined —
  transferring both repo and Vercel project to Bhasuri's own accounts, and
  upgrading to Pro.
- **Work completed:** Repository made public by himacharan128 (Bhasuri has
  `admin: false` and cannot change visibility). Corrected the scope comment on
  `src/data/admin-mongo.ts`: it claimed the URI is "never sent to the browser or
  used by a public page", but `/api/telemetry` is public and unauthenticated and
  writes `analytics_daily` through that client, so every public page view can
  trigger a write with those credentials. The comment is what someone reads when
  scoping the Atlas user, so it now states the real surface and the privilege the
  account actually needs.
- **Files or services changed:** `src/data/admin-mongo.ts` (comment only, no
  runtime change); repository visibility.
- **Verification:** `npm run verify` green. Commit `4937b20`, authored as
  Bhasuri, deployed successfully — confirming the public switch fixed the block.
  Production returns 200 on `/`, `/contact`, `/learning`, `/gurus` and
  `/music-classes/jubilee-hills`; zero matches for `priceRange`, Meta Pixel,
  GTM or `gtag(`; `admin.theraaga.in/robots.txt` still `Disallow: /`.
- **Deployment / production status:** Live, `4937b20`.
- **Follow-up / owner action:**
  - **Scope every Vercel secret to the Production environment only.** Now that
    the repository is public, anyone may open a pull request from a fork, and
    Vercel builds previews for pull requests. Any variable also enabled for
    Preview is readable by code in a stranger's PR. Production-only scoping is
    free and also stops a preview from writing to the real lead list.
  - Replace the dead Vercel CLI token if CLI access is wanted.
  - Atlas hardening, still outstanding — see the entry below and
    `Credentials/README.md`.
- **Credential or access impact:** none read, printed or rotated. The Vercel
  environment-variable page was deliberately **not** read — it renders secret
  values.

---

## 2026-10-02 — Laptop handover: git, GitHub and working agreement

- **Requested:** Bhasuri took over the project on her own MacBook Air. Set up
  git and GitHub under her account, connect the integrations, establish a
  logged, reviewed workflow for changes, and route model usage by task weight.
- **Decision / scope:**
  - GitHub access by **collaborator invite** on `himacharan128/theraaga-web` —
    not a transfer, not a fork. Ownership and the existing Vercel git connection
    stay untouched.
  - Activity logging **split**: this committed file for decisions and features;
    `Credentials/RAAGA-OPERATIONS.md` keeps the secret registry and service map.
  - Browsers: **Safari is driven from the shell via AppleScript**, not by a
    screen-control tool — no such tool exists, and every `computer` action
    available is scoped to a browser tab. Authentication is by device code,
    which Bhasuri approves in Safari. Safari cookies are never copied; session
    cookies are credentials.
  - `theraaga-web/` gets **its own versioned `CLAUDE.md`**. The four
    legally load-bearing constraints previously existed only in the unversioned
    workspace root, so they would have died with this laptop. The root file is
    now trimmed to workspace concerns and points into the repo.
- **Work completed:**
  - Audited the whole workspace. `npm run verify`, `npm run lint` and
    `npm run build` all pass; 41 routes build clean; working tree was clean and
    level with `origin/main`.
  - Found push and pull **completely broken**: `origin` was
    `git@github-personal:...`, an SSH host alias, with no `~/.ssh/config` and no
    SSH keys on the machine. Repointed `origin` to HTTPS.
  - Installed GitHub CLI 2.102.0 (Homebrew). Git itself was already present
    (Apple Git 2.39.5) — the missing piece was authentication, not the binary.
  - Recorded the working agreement as project instructions and as persistent
    memory, so it applies in every future session without being restated.
  - Found **Playwright's browsers were never downloaded** on this machine, so
    `test:e2e`, `test:a11y` and `check-local-release.mjs` all failed to launch —
    three of the project's verification scripts were dead. Installed Chromium
    (Headless Shell 151.0.7922.34) and confirmed the harness runs.
  - Added `docs/` to the workspace `.gitignore`. Both `CLAUDE.md` and
    `AGENTS.md` require it stay local and it was not excluded; it holds the
    client's DNS-panel screenshot.
- **Files or services changed:** `theraaga-web` git remote (SSH alias → HTTPS);
  `CLAUDE.md` (working agreement); workspace `.gitignore` (`docs/`); this file
  (new); Playwright browser cache. **No application code touched.**
- **Verification:** Full suite green before and after — `npm run verify`,
  `npm run lint`, `npm run build` (41 routes). `npm run test:a11y` now runs for
  the first time on this machine: **33 passed, 0 failed**, against the
  production build with `MONGODB_URI` deliberately unset so nothing could reach
  the client's live Atlas cluster. Measured budget confirms the README's
  figures: 163 KB JS, 14 KB CSS, 112 KB fonts, 326 KB total, zero third-party
  requests. `test:e2e` was **not** run — it submits a real enquiry to whatever
  storage is configured, and `.env.local` points at the production cluster.
- **Deployment / production status:** Nothing deployed. No application change.
- **Access established:**
  - Bhasuri's GitHub login is **`Bhasuri1`** (id 94067910), not `bhasuripolaki`
    — that is her macOS username and her Google account. Three different names
    for one person; worth stating once.
  - `Bhasuri1` added as collaborator; `gh repo view` confirms
    `viewerPermission: WRITE`. `gh` authenticated by device code, token in the
    macOS keyring.
  - Commit identity set to `Bhasuri
    <94067910+Bhasuri1@users.noreply.github.com>`, both globally and
    repo-locally — the repo-local config still carried himacharan128's identity,
    and local overrides global.
  - Authenticated access verified read-only (`git ls-remote`, `git fetch`)
    rather than by pushing a throwaway commit.
  - Safari's *Allow JavaScript from Apple Events* enabled, so the DOM can be
    read and the form exercised in her real browser.
- **Follow-up / owner action:**
  - **Google default account.** Safari still defaults to himacharan; it needs to
    be `bhasuripolaki`. Requires signing out of all Google accounts and signing
    in as hers first — Google treats the first account in as the default. This
    matters because Search Console, the Google Cloud OAuth client and any
    Business Profile work attach to whichever account is default.
  - Open from the previous owner, unchanged by this session: narrow the Atlas
    application user to `insert`-only on `raaga.leads`; confirm Phoenix Arena's
    street address and both centres' hours.
- **Credential or access impact:** none. No secret was read, printed, moved or
  rotated. Integration config was inventoried by key name only.

---

## Template — copy this for the next entry

```md
## YYYY-MM-DD — Short request name

- **Requested:**
- **Decision / scope:**
- **Work completed:**
- **Files or services changed:**
- **Verification:**
- **Deployment / production status:**
- **Follow-up / owner action:**
- **Credential or access impact:** none | variable changed (name only) | rotation required
```

Earlier history, from before this log existed, is in
`Credentials/RAAGA-OPERATIONS.md` under "Activity log" — entries for
2026-09-15 and 2026-08-21.
