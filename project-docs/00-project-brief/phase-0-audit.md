# Phase 0 — Project audit and discovery

**Status:** Draft for Gate 0 · **Date:** 30 Nov 2026 · **Owner decision needed:** yes (section H)

This document follows section 16 of the Master Project Mandate. It audits what exists, separates what we
know from what we assume, and proposes how to proceed. No new design or code work has been started.

Notation used throughout:
- **Observed** – seen directly (in the codebase, in a page we fetched, or stated by the owner in this project).
- **Assumed** – a working guess that must be confirmed.
- **Hypothesis** – an idea to test in research; not a recommendation yet.

---

## A. Project understanding

### A.1 What the owner has told us (observed)

| Topic | What we know | Source |
|---|---|---|
| Business type | Packers & movers / relocation | Owner brief |
| Primary geography | Mumbai, Maharashtra | Owner brief |
| Reference competitor | Agarwal Packers & Movers (owner pointed to its quote form, callback option and floating call button as patterns they like) | Owner messages |
| Required tech | Laravel API; React + Vite + TypeScript UI | Owner brief |
| Database | MySQL via XAMPP (MariaDB 10.4 on port 3307) | Local machine |
| Quote form fields wanted | Name, mobile, from, to, type of move, home/office size, approx. distance, car/bike, storage, callback time (now / scheduled), captcha, consent | Owner screenshots |
| Removed by owner | "Areas we serve" page, price calculator | Owner messages |
| Admin needs | See and call leads; change logo, name, phone, WhatsApp, email, address, hours; email alerts | Owner messages |
| Email | Gmail SMTP chosen for alerts (not yet connected) | Owner message |

### A.2 What already exists (observed in the codebase)

A working prototype was built earlier in this project, **before** this mandate. It is useful
infrastructure, but its *content and visual design were not produced through the research and approval
process the mandate requires*. Treat it as a prototype, not as an approved design.

| Layer | What exists | Keep? |
|---|---|---|
| Laravel 12 API | Services, quote leads (with captcha, callback time, consent), contact messages, settings, email alerts, admin auth (Sanctum), CSV export | **Likely keep** – sound and needed regardless of design |
| Admin panel | Dashboard, leads with "waiting for a call" queue, messages, services, testimonials, settings (brand, contact, SMTP) | **Likely keep** – review UX in Phase 4 |
| Public website | React SPA: Home, Services, Service detail, Get quote, About, Contact | **Rework** – see audit below |
| Brand | "ShiftEasy Packers & Movers" is a **placeholder name I invented**. Teal/orange/red palette, generic box icon | **Replace** once the real brand is known |
| Content | Service copy, FAQs, prices, claims – **written by me without business evidence** | **Quarantine** – see A.3 |
| Imagery | 8 Unsplash stock photos | **Temporary only** |
| Data | 30 demo leads, 2 demo messages, 3 sample testimonials, 43 Mumbai localities | Demo – remove before launch |

### A.3 Red-team audit of the current prototype (against the mandate)

The mandate asks us to be a hostile but fair reviewer of our own work. The current public website fails
several of the mandate's rules. These are not cosmetic issues; several would **block approval** under
section 11.

| # | Severity | Problem | Where | Why it matters | Correction |
|---|---|---|---|---|---|
| 1 | **Blocker** | Unverified claims shown as fact: "Same-day local moves", "Own trained crew", "Verified, uniformed staff", "Transit insurance", "GPS-tracked trucks", "Live tracking", "24x7 CCTV", "Pest controlled", "We call you within 30 minutes", "reply within the hour" | Home, About, Quote, Contact, service data | Rules 1, 5, 7 – never invent capabilities or insurance | Remove or mark unverified until the owner supplies evidence |
| 2 | **Blocker** | Invented pricing: service "starting from ₹…" prices, FAQ price ranges (₹6,000–11,000 etc.) | Service cards, service pages, FAQ | Rule 6 – never invent pricing; risk of "hidden charges" perception | Remove until real rate card exists; explain price factors instead |
| 3 | **Blocker** | Fake urgency: the floating call button shows a permanent "1" notification badge and a pop-up bubble | Every page | Mandate 7.3 – no fake urgency, no intrusive pop-ups | Remove badge and bubble; keep one calm, accessible call option |
| 4 | **High** | Sample testimonials are published on the homepage (labelled "Sample review" in the text, but still look like reviews) | Home | Rule 2 – never invent reviews | Hide the section until genuine reviews exist |
| 5 | **High** | Phone number repeated in 6+ places at once (top bar, header, hero, floating button, mobile bar, About, success screen) plus a second floating WhatsApp button | Global | Mandate 2.2 – "repeated phone-number buttons in every section" | Define one contact hierarchy in Phase 4 |
| 6 | **High** | Generic stock photography (Unsplash) that "could belong to any logistics company"; none shows this company | Home, About | Mandate 2.1 / 5.2 | Photography brief + shoot; label stock as temporary |
| 7 | **High** | Client-side-only React app: search engines and link previews see an almost empty HTML page; no sitemap, no structured data, one shared meta description | Whole site | Mandate 9.3 – local SEO is a core channel | Move to pre-rendered/SSR pages (see section G) |
| 8 | **High** | Image-only captcha with no accessible alternative | Quote form | WCAG 2.2 AA (1.1.1, 3.3.8) | Replace with an accessible anti-spam approach (honeypot + rate limit + invisible check) |
| 9 | Medium | Icon–heading–text card grids repeated (promises, services, reasons, values) | Home, About | Mandate 2.3 – generic "why choose us" grids | Re-think in Phase 4/5 |
| 10 | Medium | "Popular routes" list in the footer implies coverage we haven't confirmed | Footer | Rule 5 – never invent service areas | Remove until coverage is confirmed |
| 11 | Medium | Consent checkbox is **pre-ticked** | Quote form | Consent should be an active choice (DPDP Act 2023 good practice) | Untick by default; link a privacy notice |
| 12 | Medium | No privacy policy or terms page, but the form collects personal data | Site | Legal and trust | Draft in Phase 4 for owner/legal review |
| 13 | Medium | Placeholder brand, colours and logo mark chosen by me without strategy | Global | Mandate 5 – audit existing assets first | Replace after Phase 2/3 |
| 14 | Low | Admin stores an internal price estimate based on invented rates | Admin | Could mislead staff | Keep internal-only or remove until real rates exist |
| 15 | Low | No analytics or conversion tracking | Site | Can't measure enquiries | Plan in Phase 4, implement in Phase 6 |

**Immediate recommendation (needs owner OK, see H):** before any further work, apply a short
"truth patch" to the prototype – remove items 1–4, 10 and 11 – so nothing misleading can go live by
accident. Roughly 0.5–1 session hour.

---

## B. Missing information

### B.1 Critical – blocks Phase 1/2 (ask now)

1. **Is this a real, operating business?** If yes: its legal/trading name, how long it has operated,
   GSTIN, and office address(es). If it is a new venture, positioning and trust strategy change completely.
2. **Service truth register** – which services are actually offered (local, intercity, interstate,
   office, vehicle, packing-only, storage, international, fragile/specialist) and the real operating area.
3. **Evidence we can show** – Google Business Profile link and rating, real customer reviews, real
   photos/videos of jobs, vehicles, staff, warehouse (if any), insurance partner/policy, written terms.
4. **Existing brand assets** – logo, colours, vehicle livery, uniforms, packaging, old website, social pages.

### B.2 Important – needed before Phase 4

5. Capacity: crews, vehicles (owned vs hired), typical jobs per month, busiest seasons.
6. How quotes are produced today (phone, survey visit, video survey, rate card?) and typical price drivers.
7. Who answers leads, during which hours, and the real response time.
8. Damage/claims process, payment terms, cancellation policy.
9. Target customer mix (families, tenants, corporate relocation, offices, students).
10. Languages the website should support (English only, or Hindi/Marathi too?).

### B.3 Can wait – needed before Phase 6/7

11. Domain, hosting and deployment target; who maintains the site.
12. Analytics, CRM or WhatsApp Business API integrations.
13. Content editing needs beyond the existing admin panel.
14. Budget for a photo shoot and for any paid SEO tools.

---

## C. Initial industry diagnosis

**Basis:** what was observed on Agarwal Packers & Movers' paid landing page (fetched earlier in this
project), plus general knowledge of the Indian market. Every competitor point below is to be verified
in Phase 1; none has been checked against other competitors yet.

**Observed on the Agarwal landing page:**
- Heavy reliance on scale claims ("India's largest", record-book mention, 1,60,000+ moves, 1800+ GPS vehicles).
- Inconsistent figures on the same page (140+ vs 182+ branches).
- Many accreditation logos without certificate numbers.
- "100% transit risk coverage" without explained terms.
- "No hidden costs" without any visible pricing explanation.
- Strong, simple lead capture: short form, call-now vs scheduled callback, captcha, consent.

**Common patterns in the category (general knowledge – to verify):**
- **Trust by assertion, not evidence:** badges, superlatives and counts instead of process, photos and terms.
- **Price opacity:** "affordable", "no hidden charges" with no explanation of what drives price –
  this sits directly on top of the industry's biggest complaint (surprise charges on moving day).
- **Look-alike brands:** many operators use near-identical names, which makes customers wary
  of ads and phone numbers.
- **SEO clutter:** long lists of cities and keyword-stuffed paragraphs to rank in search results.
- **Template visuals:** red/yellow/blue palettes, generic truck banners, clip-art icons, stock families.
- **Contact overload:** many phone numbers, pop-ups and floating buttons competing for attention.
- **Weak mobile forms** on some sites, even though most traffic is mobile and from search/maps.

**Implication:** the category's main weakness is *credibility*, not *aesthetics*. A clear, honest,
well-evidenced site can stand out even with a restrained visual design.

---

## D. Initial opportunity hypotheses

All of these are **hypotheses** to test in Phases 1–2.

| ID | Hypothesis | What would prove/disprove it |
|---|---|---|
| H1 | **Price transparency without fake prices** – explaining what drives cost, what's included/excluded, and how the quote is produced will reduce anxiety more than "starting from ₹X" | Complaint analysis (surprise charges), competitor gap, owner's actual quoting process |
| H2 | **Show the method** – documented packing standards (materials per item type, labelling, inventory) are stronger trust signals than badges | Review mining (damage complaints), owner can actually show the method |
| H3 | **Mumbai-specific competence** – society NOCs, lift booking, truck entry hours, monsoon packing, narrow lanes – is a credible local differentiator | Search/review language, owner confirms they handle these |
| H4 | **Accountability layer** – named move coordinator, written inventory, clear claims process | Owner's real operations; competitor complaints about communication |
| H5 | **Callback-first enquiry** (short form + preferred time) converts better than long quote forms in this market | Owner's call data; benchmark against competitor flows |
| H6 | **Calm contact design** – one clear call/WhatsApp path reads as more professional than repeated buttons | Usability check in Phase 4 |
| H7 | **Route pages only for real routes** (e.g. Mumbai–Pune) outperform mass location pages | Keyword research + owner's actual route volume |
| H8 | A **restrained, editorial/operational** visual identity will differentiate from both cluttered local sites and generic SaaS-style templates | Creative exploration in Phase 3 |

---

## E. Research plan (Phase 1)

| Area | What we'll investigate | Method | Limits |
|---|---|---|---|
| Competitors – national | Agarwal, Leo, NoBroker Packers & Movers, Porter (house shifting), plus 1–2 others found in search | Inspect websites (desktop and mobile), quote flows, trust signals, pricing communication | Only public pages; we won't submit fake enquiries |
| Competitors – local | 6–10 Mumbai/Thane/Navi Mumbai/Pune operators that rank in search and maps | Same as above | Map ranking varies by location |
| Customer complaints | Public reviews and complaint threads (Google reviews, consumer forums, Reddit, review sites) | Theme coding: charges, damage, delay, communication, packing, claims | Sample, not statistically representative |
| Search behaviour | Core queries (packers and movers Mumbai/Thane/Navi Mumbai, household shifting, office relocation, Mumbai–Pune) | Search result inspection, autocomplete, "People also ask"; paid tools only if the owner provides access | Without a paid tool, search volumes are estimates |
| Regulatory/trust | GST invoices, LR (lorry receipt), transit insurance norms, consumer protection, DPDP Act for forms | Public sources | Not legal advice – owner/legal to confirm |
| Visual landscape | Negative and positive reference archives (mandate 3.2–3.4) | Screenshots + written analysis | References are studied for principles, not copied |
| Technical | How competitors perform on mobile (Core Web Vitals via public PageSpeed data) | PageSpeed/Lighthouse | Lab data only |

---

## F. Negative design specification (initial)

The most dangerous patterns, ranked by how much damage they do to trust or conversion:

1. **Unverified claims and fake proof** (badges, counts, "No. 1", sample reviews) – destroys credibility the
   moment one claim looks false; legal risk.
2. **Fake or teaser pricing** – "from ₹1,500" that never matches the quote is the category's #1 complaint driver.
3. **Fake urgency** – notification badges, countdowns, "only 2 slots left", blinking elements.
4. **Contact overload** – the same number in every section and stacked floating buttons that cover content
   on mobile.
5. **Generic stock or AI imagery** – smiling stock families, perfect 3D boxes, impossible lifting poses;
   signals "not a real company".
6. **SaaS-template look** – gradient hero + floating cards + icon grids; looks like software, not a mover.
7. **SEO clutter** – city lists, keyword paragraphs, duplicate location pages.
8. **Heavy, decorative motion** – scroll hijacking, parallax, intros that delay the form, ignoring
   reduced-motion.
9. **Long or manipulative forms** – too many required fields, pre-ticked consent, inaccessible captchas,
   hidden terms.
10. **Client-only rendering for an SEO-dependent business** – invisible content for search engines and slow first load.

---

## G. Project execution proposal (summary)

The full plan, checklist, deliverables and estimates are in:
- [master-plan.md](master-plan.md) – phases, gates, validation criteria, estimates
- [task-checklist.md](task-checklist.md) – every task, tickable
- [deliverables.md](deliverables.md) – exactly what you will receive at each gate, in what format

**Key technical recommendation (for decision at Gate 4, not now):** keep the Laravel API and admin, and
move the public site from a client-only SPA to **pre-rendered/server-rendered React** using
**React Router v7 "framework mode" on Vite**. This keeps your mandated stack (React + Vite + TypeScript)
while giving search engines full HTML.

**Estimated effort:** about **36–56 Claude session hours** of active work across Phases 0–7, plus your review
time at each gate. Breakdown is in the master plan.

---

## H. First decisions required (Gate 0)

Only what blocks the next step:

1. **Truth patch now?** May I remove the unverified claims, invented prices, sample reviews, fake "1" badge
   and pre-ticked consent from the current prototype (about 0.5–1 hour), so nothing misleading can go live?
2. **Is this a real business, and what is its name?** If it is real, please share: trading name, years
   operating, GSTIN, office address, Google Business Profile link.
3. **Which services and areas are real?** A quick yes/no on: local Mumbai, Thane/Navi Mumbai, intercity
   Maharashtra, interstate, office, vehicle, packing-only, storage, international.
4. **What evidence exists?** Logo/brand assets, real photos, reviews, insurance partner, written terms.
5. **Scope and pace:** run the full 7-phase programme as written, or a compressed version
   (merge Phases 1–3 into one research-and-direction round)?
