# Master plan

**Status:** Draft for Gate 0 · **Date:** 30 Nov 2026

This is the definitive plan for delivering the Master Project Mandate. It has three layers:
1. **Definitive plan** – the phases, gates and what "done" means (this page, sections 1–4).
2. **Thorough plan** – the work inside each phase (section 5).
3. **Checklist** – every task, tickable: [task-checklist.md](task-checklist.md).

What you receive at each gate is specified in [deliverables.md](deliverables.md).

---

## 1. Principles that govern the plan

- **Nothing moves through a gate without your explicit approval.** I stop and wait at every gate.
- **Truth before design:** no claim, price, review, service or area appears on the site unless it is in the
  claim register as *Confirmed*.
- **Reuse what is sound:** the Laravel API and admin panel already work. The public website will be redesigned
  through the phases; the prototype is not treated as an approved design.
- **Evidence over assertion:** every recommendation states what it is based on (observed / assumed / hypothesis).
- **Every phase ends with a red-team review** (mandate section 12) before it is presented to you.

---

## 2. Phases, gates and estimates

"Session hours" = active Claude working time in this app. **Your review and reply time is not included.**
Ranges reflect uncertainty, mostly about how much real business material exists.

| Phase | Purpose | Main outputs | Gate | Est. session hours |
|---|---|---|---|---|
| **0. Audit & discovery** | Establish what we know | Audit, registers, research plan, this plan | **G0:** approve plan + answer first questions | **1–1.5** (done: ~1) |
| 0a. Truth patch *(optional)* | Remove misleading content from the prototype | Cleaned prototype | Your OK in G0 | 0.5–1 |
| **1. Industry & customer research** | Understand market, customers, search, complaints | Competitor study, complaint analysis, segments, journeys, search map, negative-reference archive | **G1:** approve strategic understanding | 5–8 |
| **2. Brand & positioning** | Decide what we stand for and can prove | 3–4 positioning territories, value proposition, voice, trust strategy, claim register | **G2:** approve positioning | 2.5–4 |
| **3. Visual intelligence & creative exploration** | Find the right visual direction | Positive-reference archive, 8–12 territories, 10 moodboards, shortlist of 3–4, red-team | **G3:** approve creative direction | 6–9 |
| **4. Information architecture & UX** | Structure, journeys, enquiry flow | Sitemap, page specs, user flows, wireframes, content requirements, contact/CTA hierarchy, tech recommendation | **G4:** approve structure, UX and stack | 4–6 |
| **5. Visual design & design system** | High-fidelity design | Brand system, tokens, components, responsive page designs, motion spec, photo brief | **G5:** approve visual design | 6–9 |
| **6. Development** | Build the approved site | Production frontend (pre-rendered), API changes, SEO, analytics, admin updates | **G6:** approve implementation | 8–13 |
| **7. Validation & launch** | Prove it works and is true | QA, accessibility, performance, SEO, content audit, launch checklist, handover | **G7:** launch approval | 3–5 |
| | | | **Total** | **≈ 36–56** |

**Compressed option** (if you choose it in G0): merge Phases 1–3 into one "research and direction" round with
6 moodboards instead of 10 and one combined gate. Saves about 5–8 hours but gives you fewer directions to choose from.

### Calendar expectation
At 3–4 active session hours per working day, plus about one day of your review per gate, the full programme
runs about **3–4 weeks**. The biggest schedule risk is waiting on business information and real photography,
not design or build time.

### What could change the estimate
| Factor | Effect |
|---|---|
| Real brand assets, photos and reviews exist | −10–15% (less placeholder work) |
| No brand exists and a full identity (logo) is needed | +4–8 h in Phase 5 (logo design should ideally be done by a human designer; see risks) |
| Hindi/Marathi versions | +30–50% on content and Phase 6 |
| Paid SEO tool access (e.g. Ahrefs, Semrush) | Better data; similar time |
| Many route/location pages wanted | +0.5–1 h per page, only for verified routes |
| Major revisions at a gate | +20–40% of that phase |

---

## 3. Gate criteria (what must be true to pass)

| Gate | Pass criteria | Automatic blockers |
|---|---|---|
| G0 | You approve the plan; critical questions B.1 answered or explicitly deferred | – |
| G1 | Competitors and complaints analysed with sources; segments ranked by commercial relevance; negative archive with principles | Claims of inspecting sites we couldn't access |
| G2 | One positioning chosen; every message maps to a claim with evidence status | Positioning that relies on unverified claims |
| G3 | One direction (or a defined hybrid) chosen from genuinely different options; red-team passed | Moodboards that are the same site in different colours; AI imagery presented as real |
| G4 | Every page has a purpose, audience and source of content; enquiry flow is tested on paper; contact hierarchy decided; stack confirmed | Unverified services/areas in the sitemap; unnecessary required form fields |
| G5 | Designs for mobile and desktop of every page template; tokens and components documented; motion justified per animation | Contrast failures; fake urgency; decorative motion without purpose |
| G6 | Built to the approved design; enquiry path works end to end incl. email alert; SEO HTML rendered | Broken enquiry path; client-only rendering of indexable pages |
| G7 | QA report with no open blockers; Lighthouse/CWV targets met; claim register 100% Confirmed for published claims | Any fabricated claim, broken form, serious accessibility issue, misleading price |

### Quality targets (measured in Phase 7)
- **Accessibility:** WCAG 2.2 AA; axe-core with 0 serious/critical issues; full keyboard pass; screen-reader smoke test.
- **Performance (mobile, slow 4G lab):** LCP ≤ 2.5 s, CLS ≤ 0.1, INP ≤ 200 ms; JS for the home page ≤ 150 KB gzipped.
- **SEO:** every indexable page server-rendered with unique title/description, valid LocalBusiness/MovingCompany structured data, sitemap.xml, robots.txt, canonical tags.
- **Enquiry:** form completion tested on 3 real devices/emulators; email alert received; lead visible in admin within 30 s.

---

## 4. Roles, responsibilities and ways of working

| Who | Responsible for |
|---|---|
| **You (project owner)** | Business facts and evidence, approvals at each gate, access (domain, hosting, Gmail App Password, Google Business Profile), legal review of terms/privacy |
| **Claude** | Research, strategy, design exploration, design system, code, QA, documentation, red-team reviews |
| **External (recommended)** | Photographer for a real shoot; logo designer if no logo exists; legal review of terms/privacy notice |

**Where the work lives:** `D:\Projects\MumbaiMovers\project-docs\` (folders 00–21 from the mandate, created as each phase starts).
Moodboards and design pages are also published as private claude.ai pages you can open and share.

**Registers kept up to date in** `00-project-brief/registers/`: decision log, assumption register,
open questions, claim register, risk register, reference register, red-team findings, change log.

---

## 5. Thorough plan — work inside each phase

### Phase 0 — Audit & discovery (this phase)
1. Audit the codebase, data and prototype against the mandate. **Done**
2. Separate confirmed facts, assumptions and unknowns. **Done**
3. Initial industry diagnosis and opportunity hypotheses. **Done**
4. Research plan, negative design spec, execution plan, estimates. **Done**
5. Set up registers. **Done**
6. Present Gate 0 questions. **Done – waiting for you**

### Phase 0a — Truth patch (only with your OK)
- Remove unverified claims, invented prices, sample testimonials section, the fake "1" badge and pop-up bubble, the footer "popular routes", and pre-ticked consent.
- Replace with neutral, true wording ("Request a callback", "Price depends on…").
- Verify in the browser; log every change in the change log.

### Phase 1 — Industry & customer research
1. **Competitor sample:** 4–5 national/aggregator (Agarwal, Leo, NoBroker, Porter, +1) and 6–10 local Mumbai/Thane/Navi Mumbai/Pune operators.
2. **Per competitor:** positioning, structure, service presentation, enquiry journey (desktop + mobile), pricing communication, trust signals, photography, identity, local SEO structure, mobile performance.
3. **Complaint mining:** collect 100–200 public reviews/complaints across competitors; code by theme (charges, damage, delay, communication, packing, insurance/claims, quotes, disputes); quantify frequency.
4. **Customer segments:** evaluate the 8 segments from the mandate; rank by commercial relevance (owner input + search data); for the top 3–4 document trigger, anxieties, criteria, price sensitivity, trust needs, search behaviour, enquiry channel, objections, evidence needed.
5. **Journey map:** trigger → search → shortlist → enquiry → survey → quote → booking → move day → after-move.
6. **Search landscape:** query list, intent classification, SERP features, map pack, competitor page types.
7. **Negative-reference archive:** 15 categories × 2–3 examples, each with source, failure, cause, perception, type, principle.
8. **Opportunity analysis:** which hypotheses H1–H8 are supported, weakened or new.
9. **Red-team** and Gate 1 pack.

### Phase 2 — Brand & positioning
1. Develop 3–4 positioning territories (e.g. transparency, method/craft, Mumbai competence, accountability) with thesis, proof required, risks.
2. Score them: credibility (evidence), differentiation, commercial value, fit with owner's operations.
3. Value proposition, brand personality, voice and tone (with do/don't examples), messaging hierarchy.
4. Trust strategy: which evidence appears where; what must be collected (reviews, photos, terms).
5. **Claim register:** every planned claim with evidence needed and status.
6. Red-team and Gate 2 pack.

### Phase 3 — Visual intelligence & creative exploration
1. **Positive-reference archive:** 30–50 references across logistics, hospitality, architecture, editorial, retail, packaging, travel; documented per mandate 3.4.
2. **Creative territories:** 8–12 genuinely different territories, each with thesis, perception, personality, type, colour, photography, layout, graphic language, icons, motion, interaction, mobile, risks, feasibility, differentiation.
3. **Moodboards:** 10 visual moodboards (published as viewable pages) with real reference images, type specimens, colour relationships, hero/service/trust/enquiry sketches, mobile notes.
4. **Red-team** each; shortlist 3–4; develop shortlisted ones deeper (homepage hero + one service section + enquiry, at low-to-mid fidelity).
5. Gate 3 pack with a recommendation and the reasons for rejected options.

### Phase 4 — Information architecture & UX
1. Sitemap built from customer intent and the service truth register only.
2. Page specifications: purpose, audience, questions answered, content blocks, evidence, CTA, SEO target.
3. Service page template covering mandate 6.2 (includes, who for, process, what we handle, what you prepare, price factors, protection, exclusions, how to get a quote).
4. **Enquiry flow:** field audit (essential vs later), callback logic, WhatsApp prefill text, accessible anti-spam, consent, error states, success state, what happens next.
5. **Contact hierarchy:** where phone/WhatsApp appear on mobile and desktop (one primary path, no stacked floaters).
6. Wireframes (mobile-first) for every template.
7. Admin UX review: lead queue, callback scheduling, statuses.
8. **Technical architecture recommendation:** pre-rendering approach, hosting, analytics, CMS needs, integrations.
9. SEO: keyword-to-page map, internal linking, structured data plan, Google Business Profile recommendations, review strategy.
10. Legal content needs: privacy notice, terms, claims process (drafts for owner/legal review).
11. Red-team and Gate 4 pack.

### Phase 5 — Visual design & design system
1. Brand system: logo usage (or brief for a designer), colours, type, grid, spacing, surfaces, iconography, photography direction.
2. Design tokens and component library (buttons, forms, navigation, cards only where justified, media, trust blocks, process visuals).
3. High-fidelity responsive designs: mobile, tablet, desktop for every template.
4. Interaction and motion specification: each animation with purpose, reduced-motion behaviour, performance cost.
5. Photography production brief (shot list per page placement); list of temporary assets.
6. Accessibility review of designs (contrast, focus, targets, error states).
7. Red-team and Gate 5 pack.

### Phase 6 — Development
1. Set up React Router v7 framework mode (Vite, TypeScript) with pre-rendering/SSR; keep Laravel API and admin.
2. Implement tokens, components, templates, pages from approved designs.
3. Enquiry flow end to end: validation, accessible anti-spam, callback scheduling, email alert, admin queue.
4. SEO: metadata, structured data, sitemap, robots, canonical, Open Graph; image pipeline (responsive, modern formats, lazy loading).
5. Analytics and conversion events (privacy-respecting; consent where required).
6. Admin updates required by the new design (content fields, settings).
7. Unit/integration tests for API and form; end-to-end test of the enquiry path.
8. Red-team and Gate 6 pack (staging build).

### Phase 7 — Validation & launch
1. Visual QA, UX QA, commercial QA, technical QA (mandate section 11) with weighted scoring + blocker list.
2. Accessibility audit (automated + manual keyboard + screen reader).
3. Performance report (Lighthouse mobile/desktop on key pages).
4. SEO checklist and structured-data validation.
5. Content and claim audit: every published claim Confirmed.
6. Security review (rate limits, headers, admin auth, secrets, backups).
7. Launch checklist, deployment, monitoring, handover documentation and admin guide.
8. Gate 7 launch approval.
