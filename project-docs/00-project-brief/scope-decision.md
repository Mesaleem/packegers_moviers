# Scope decision — 30 Nov 2026

**Decision (owner):** run only three stages; close everything else.

| Stage | Depth | Status |
|---|---|---|
| 0. Audit & discovery | – | **Done** (performed) |
| 0a. Truth patch | – | **Closed by owner decision** – not performed |
| 1. Industry & customer research | – | **Closed by owner decision** – not performed |
| 2. Brand & positioning | – | **Closed by owner decision** – not performed |
| **3. Creative exploration** | **Light** | **In progress** |
| **4. Structure & UX** | **Light** | Pending |
| **5. Visual design** | **Medium** | Pending |
| 6. Development | – | **Closed by owner decision** – not performed |
| 7. Validation & launch | – | **Closed by owner decision** – not performed |

"Closed" means the owner chose not to do the stage. It does **not** mean the stage's work exists.

## What each stage now includes

### Light creative exploration (≈2–3 session hours) → Gate 3
- 3 genuinely different creative territories (instead of 8–12), grounded in the Phase 0 hypotheses.
- One visual moodboard page per territory: thesis, palette (contrast-checked), type specimen, photography direction with real photo references, graphic devices, and quick hero / service / trust / enquiry sketches, plus mobile notes.
- Red-team review of each and a recommendation.
- **Not included:** competitor screenshot archive, 30–50 reference archive, 10 moodboards, deep shortlist exploration.

### Light structure & UX (≈2–3 h) → Gate 4
- Sitemap from the currently offered services (unverified items flagged, not invented).
- Short page specs for Home, Services, Service detail, Get quote, About, Contact, Privacy.
- Enquiry flow and field audit, accessible anti-spam recommendation, callback logic.
- Contact/CTA hierarchy (mobile + desktop).
- Low-fidelity wireframes for Home, Service detail and Get quote (mobile + desktop).
- **Not included:** keyword map, structured-data plan, Google Business Profile/review strategy, legal drafts, analytics plan, admin UX review, technical architecture.

### Medium visual design (≈4–6 h) → Gate 5
- Design tokens (colour, type, spacing, radius, elevation) and core components with states.
- High-fidelity designs for Home, Service detail and Get quote (mobile + desktop); other pages as component compositions.
- Short motion and interaction notes; photography brief and shot list.
- **Not included:** full component library documentation for every edge case, tablet-specific layouts, implementation in code.

**Revised estimate:** ≈ **8–12 session hours** (instead of 36–56): creative 2–3 h, structure & UX 2–3 h, visual design 4–6 h.

## Consequences the owner has accepted by closing stages
- **No truth patch (0a):** the live prototype still contains unverified claims, invented prices, sample reviews and the fake "1" badge. Do not publish it as is.
- **No research (1) / positioning (2):** creative directions are based on Phase 0 hypotheses and general category knowledge, not verified research. Every territory is labelled with the assumptions it depends on.
- **No development (6):** approved designs are not built into the website as part of this scope. The existing code remains the prototype.
- **No validation (7):** no QA, accessibility, performance or claim audit will be performed.
