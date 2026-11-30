# Project registers

Living records required by mandate section 13. The claim register has its own file: [claim-register.md](claim-register.md).

---

## Decision log

| # | Date | Decision | By | Status |
|---|---|---|---|---|
| D1 | Nov 2026 | Laravel API + React/Vite/TypeScript UI | Owner | Approved |
| D2 | Nov 2026 | MySQL on XAMPP (MariaDB, port 3307) for development | Owner | Approved |
| D3 | 30 Nov 2026 | Remove "Areas we serve" page and price calculator | Owner | Approved |
| D4 | 30 Nov 2026 | Quote form fields as in owner's screenshots + callback time | Owner | Approved – to revisit in Phase 4 field audit |
| D5 | 30 Nov 2026 | Gmail SMTP for lead alerts | Owner | Approved – not yet connected |
| D6 | 30 Nov 2026 | Treat the existing public site as a prototype | Proposed | Approved implicitly by scope decision |
| D7 | 30 Nov 2026 | Pre-rendered React for the public site | Proposed | Out of scope (development closed) |
| D9 | 30 Nov 2026 | Creative direction: hybrid of Packed & Logged + City Lines route form, after 3-round red team and elephant test | Owner (hybrid) | Pending G3 approval |
| D10 | 30 Nov 2026 | Keep the blinking Call Now button with "1" badge and bubble, against the direction's "no badges/blinking" guidance | Owner | Approved |
| D8 | 30 Nov 2026 | Scope limited to light creative exploration, light structure & UX, medium visual design; phases 0a, 1, 2, 6, 7 closed without being performed | Owner | **Approved (G0)** |

## Assumption register

| # | Assumption | Risk if wrong | How to confirm |
|---|---|---|---|
| A1 | This is a real, operating business | Whole trust strategy changes | Owner (G0 Q2) |
| A2 | Main market is household moves in Mumbai metro | Wrong IA and messaging | Owner + Phase 1 |
| A3 | Most visitors arrive on mobile from search/maps/WhatsApp | Wrong priorities | Analytics after launch; Phase 1 |
| A4 | Phone/WhatsApp callbacks are the main sales channel | Over-investment in forms | Owner |
| A5 | Price can't be calculated reliably online without a survey | Missed self-serve opportunity | Owner's quoting process |
| A6 | English is the primary site language | Missed Hindi/Marathi audience | Owner |
| A7 | No existing brand identity of value | Wasted brand work | Owner (G0 Q4) |

## Open questions

| # | Question | Blocks | Asked |
|---|---|---|---|
| Q1 | OK to apply the truth patch now? | 0a | G0 |
| Q2 | Real business? Name, years, GSTIN, address, Google Business Profile | Phase 1–2 | G0 |
| Q3 | Which services and areas are real? | Phase 1–2 | G0 |
| Q4 | What evidence exists (brand assets, photos, reviews, insurance, terms)? | Phase 2–3 | G0 |
| Q5 | Full or compressed programme? | Planning | G0 |
| Q6 | Capacity, quoting process, response hours, claims process | Phase 4 | Later |
| Q7 | Languages | Phase 4 | Later |
| Q8 | Domain, hosting, analytics, integrations | Phase 6 | Later |

## Risk register

| # | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| R1 | Prototype with unverified claims goes live by accident | Medium | High | Truth patch (0a) |
| R2 | Real business information is thin or slow to arrive | High | High | Ask early; design for "evidence to be added"; don't fill gaps with invention |
| R3 | No real photography before launch | High | High | Photo brief in Phase 5; label temporary stock; prioritise shoot |
| R4 | Client-only rendering hurts local SEO | High (now) | High | Pre-rendering in Phase 6 |
| R5 | Scope creep from many location pages | Medium | Medium | Pages only for verified routes with real search demand |
| R6 | Look-alike competitor names confuse customers | Medium | Medium | Distinct brand, verified business details, GBP |
| R7 | Image captcha fails accessibility | High (now) | Medium | Replace in Phase 4/6 |
| R8 | Gmail sending limits or blocks | Low | Medium | App Password; consider a transactional email service later |

## Reference register

Starts in Phase 1. Format: ID · URL · brand · industry · evidence · observation · relevance · problem it solves · lesson · what not to copy · originality notes.

| ID | Source | Observed | Notes |
|---|---|---|---|
| REF-N-001 | agarwalpackers.com paid landing page (fetched 30 Nov 2026) | Scale claims, inconsistent branch counts, many badges without certificate numbers, unexplained "100% transit risk coverage", short callback form | Negative + positive (form pattern). Claims are the company's own and unverified |

## Red-team findings

Phase 0 findings: see [phase-0-audit.md § A.3](../phase-0-audit.md) (15 findings, 3 blockers).

## Change log

| Date | Change | Approved by |
|---|---|---|
| 30 Nov 2026 | Phase 0 documents created; no code changed | – |
| 30 Nov 2026 | Final creative direction produced (v0–v3 + final) | – |
| 30 Nov 2026 | Development partly reopened: existing website content restyled in the Packed & Logged design (`web/src/index.css`, Home, QuoteForm route line, PageHero, fonts, favicon). Content copied as-is, including unconfirmed claims and prices; owner-requested blinking call button kept | Owner ("copy the existing website content in new design") |
| 30 Nov 2026 | Scope reduced to 3 stages (light creative, light structure & UX, medium visual design) | Owner |
