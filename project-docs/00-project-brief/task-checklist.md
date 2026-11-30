# Task checklist

**Scope changed 30 Nov 2026** (see [scope-decision.md](scope-decision.md)): only light creative exploration, structure & UX, and medium visual design are performed. Other phases are ticked as *closed by owner decision* — their work was not done.


Every task in the programme. Tick as completed. `[G]` marks a gate; nothing after a gate starts until you approve it.
Estimates are Claude session hours (active work), excluding your review time.

---

## Phase 0 — Audit & discovery (1–1.5 h)

- [x] Audit codebase, API, admin, data and prototype
- [x] Red-team the prototype against the mandate (15 findings)
- [x] Document confirmed facts vs assumptions vs unknowns
- [x] List missing information (critical / important / can wait)
- [x] Initial industry diagnosis
- [x] Opportunity hypotheses H1–H8
- [x] Phase 1 research plan
- [x] Negative design specification (initial)
- [x] Master plan, checklist, deliverables spec, estimates
- [x] Create registers: decisions, assumptions, open questions, claims, risks, references, red-team, change log
- [x] **[G0]** Owner decided scope: light creative, structure & UX, medium visual design (30 Nov 2026)

## Phase 0a — Truth patch (0.5–1 h, only with owner OK) — CLOSED by owner decision (not performed)

- [x] ~~Remove unverified claims (same-day, own crew, insurance, GPS, CCTV, pest control, response times)~~ — closed
- [x] ~~Remove invented prices (service "from ₹", FAQ ranges)~~ — closed
- [x] ~~Hide the testimonials section until genuine reviews exist~~ — closed
- [x] ~~Remove the fake "1" badge and the pop-up bubble on the call button~~ — closed
- [x] ~~Remove the footer "popular routes" list~~ — closed
- [x] ~~Make the consent checkbox unticked by default~~ — closed
- [x] ~~Verify in the browser (desktop + mobile) and log changes~~ — closed

## Phase 1 — Industry & customer research (5–8 h) — CLOSED by owner decision (not performed)

**Competitors**
- [x] ~~Select 4–5 national/aggregator and 6–10 local competitors (with reasons)~~ — closed
- [x] ~~For each: positioning, sitemap, service presentation~~ — closed
- [x] ~~For each: enquiry journey on desktop and mobile (no fake submissions)~~ — closed
- [x] ~~For each: pricing communication and trust signals (note what is verifiable)~~ — closed
- [x] ~~For each: photography, identity, mobile experience, local SEO structure~~ — closed
- [x] ~~Mobile performance snapshot (PageSpeed) for each~~ — closed
- [x] ~~Competitor comparison matrix~~ — closed

**Customers**
- [x] ~~Collect 100–200 public reviews/complaints with sources~~ — closed
- [x] ~~Code complaints by theme and count frequency~~ — closed
- [x] ~~Translate complaint themes into differentiation opportunities~~ — closed
- [x] ~~Evaluate 8 customer segments; rank by commercial relevance~~ — closed
- [x] ~~Profiles for top 3–4 segments (trigger, anxieties, criteria, price sensitivity, trust needs, search, channel, objections, evidence)~~ — closed
- [x] ~~Customer journey map (trigger → after-move)~~ — closed

**Search**
- [x] ~~Query list for Mumbai, Thane, Navi Mumbai, services and routes~~ — closed
- [x] ~~Intent classification and SERP/map-pack observations~~ — closed
- [x] ~~Competitor page types that rank~~ — closed

**Visual**
- [x] ~~Negative-reference archive (15 categories, 2–3 examples each, with principle)~~ — closed

**Close-out**
- [x] ~~Update hypotheses H1–H8 (supported / weakened / new)~~ — closed
- [x] ~~Red-team review of Phase 1 findings~~ — closed
- [x] ~~**[G1]** Owner approves strategic understanding~~ — closed

## Phase 2 — Brand & positioning (2.5–4 h) — CLOSED by owner decision (not performed)

- [x] ~~Draft 3–4 positioning territories with thesis, proof needed, risks~~ — closed
- [x] ~~Score territories (credibility, differentiation, commercial value, operational fit)~~ — closed
- [x] ~~Value proposition~~ — closed
- [x] ~~Brand personality~~ — closed
- [x] ~~Voice and tone guide with do/don't examples~~ — closed
- [x] ~~Messaging hierarchy (primary, supporting, proof)~~ — closed
- [x] ~~Trust strategy (evidence types, where they appear, what to collect)~~ — closed
- [x] ~~Claim register filled in for all planned claims~~ — closed
- [x] ~~Red-team review~~ — closed
- [x] ~~**[G2]** Owner approves positioning~~ — closed

## Phase 3 — Creative exploration — LIGHT (2–3 h)

- [x] Gather a focused reference set: photography, type and colour references (~15)
- [x] Define 3 genuinely different creative territories (thesis, perception, personality, type, colour, photography, layout, graphic language, motion, mobile, risks, differentiation)
- [x] Moodboard page per territory with real visual references
- [x] Each moodboard: quick hero, service, trust and enquiry sketches + mobile notes
- [x] Contrast-check each palette
- [x] Red-team each territory; record rejected ideas and reasons
- [x] Recommendation with trade-offs
- [x] Owner chose the hybrid (Packed & Logged + City Lines route form)
- [x] 3-round red team (design critic, customer personas, truth/accessibility/feasibility): v0 → v3
- [x] Elephant test (recognisable on sight + elephant in the room); price block fixed
- [x] Final creative direction document + final sketch
- [ ] **[G3]** Owner approves final direction and answers the 14-promise list
- [x] ~~Positive-reference archive of 30–50, 8–12 territories, 10 moodboards, deep shortlist exploration~~ — out of light scope

## Phase 4 — Structure & UX — LIGHT (2–3 h)

- [ ] Sitemap (current services; unverified items flagged)
- [ ] Short page specs: Home, Services, Service detail, Get quote, About, Contact, Privacy
- [ ] Service page template outline (includes, process, what you prepare, price factors, exclusions, quote)
- [ ] Enquiry flow + field audit (essential now vs later), callback logic, success/next steps
- [ ] Accessible anti-spam recommendation (replace image captcha)
- [ ] Contact/CTA hierarchy for mobile and desktop
- [ ] Low-fidelity wireframes: Home, Service detail, Get quote (mobile + desktop)
- [ ] Red-team review
- [ ] **[G4]** Owner approves structure and UX
- [x] ~~Keyword map, structured-data plan, GBP/review strategy, legal drafts, analytics plan, admin UX review, tech architecture~~ — out of light scope

## Phase 5 — Visual design — MEDIUM (4–6 h)

- [ ] Colour system incl. contrast-checked pairs
- [ ] Typography system (headings, body, numbers)
- [ ] Grid, spacing, radius, surfaces
- [ ] Iconography and graphic devices
- [ ] Design tokens file
- [ ] Core components with states (buttons, form fields, nav, service block, trust/process block, footer)
- [ ] High-fidelity designs: Home, Service detail, Get quote — mobile + desktop
- [ ] Other pages described as component compositions
- [ ] Short motion and interaction notes (purpose + reduced-motion)
- [ ] Photography brief and shot list; temporary assets labelled
- [ ] Accessibility check of designs (contrast, focus, targets)
- [ ] Red-team review
- [ ] **[G5]** Owner approves visual design
- [x] ~~Tablet-specific layouts, full component documentation, logo design~~ — out of medium scope

## Phase 6 — Development (8–13 h) — CLOSED by owner decision (not performed)

- [x] ~~Set up React Router v7 framework mode (Vite + TypeScript) with pre-rendering/SSR~~ — closed
- [x] ~~Connect to existing Laravel API; confirm deployment model~~ — closed
- [x] ~~Implement design tokens and base styles~~ — closed
- [x] ~~Build components~~ — closed
- [x] ~~Build page templates and pages~~ — closed
- [x] ~~Enquiry flow end to end (validation, anti-spam, callback, consent, success)~~ — closed
- [x] ~~Email alert verified with real SMTP~~ — closed
- [x] ~~Admin changes required by the new design~~ — closed
- [x] ~~Metadata, canonical, Open Graph per page~~ — closed
- [x] ~~Structured data (MovingCompany/LocalBusiness, Service, FAQ where valid)~~ — closed
- [x] ~~sitemap.xml and robots.txt~~ — closed
- [x] ~~Responsive image pipeline (sizes, modern formats, lazy loading)~~ — closed
- [x] ~~Font loading strategy~~ — closed
- [x] ~~Analytics and conversion events~~ — closed
- [x] ~~Reduced-motion support~~ — closed
- [x] ~~API and form tests; end-to-end test of the enquiry path~~ — closed
- [x] ~~Staging build~~ — closed
- [x] ~~Red-team review~~ — closed
- [x] ~~**[G6]** Owner approves implementation~~ — closed

## Phase 7 — Validation & launch (3–5 h) — CLOSED by owner decision (not performed)

- [x] ~~Visual QA~~ — closed
- [x] ~~UX QA (incl. form completion on 3 devices)~~ — closed
- [x] ~~Commercial QA~~ — closed
- [x] ~~Technical QA (browsers, errors, security headers, rate limits)~~ — closed
- [x] ~~Accessibility audit: axe-core, keyboard pass, screen-reader smoke test~~ — closed
- [x] ~~Performance report: Lighthouse mobile + desktop, CWV targets~~ — closed
- [x] ~~SEO checklist and structured-data validation~~ — closed
- [x] ~~Content and claim audit: every published claim Confirmed~~ — closed
- [x] ~~Remove demo data, dev admin account and dev credentials~~ — closed
- [x] ~~Production config (APP_ENV, APP_DEBUG, FRONTEND_URL, HTTPS, backups)~~ — closed
- [x] ~~Defect register with no open blockers~~ — closed
- [x] ~~Launch checklist~~ — closed
- [x] ~~Handover documentation and admin guide~~ — closed
- [x] ~~**[G7]** Owner approves launch~~ — closed
