# Final creative direction — Packed & Logged, with Mumbai routes

**Status:** Ready for Gate 3 approval · **Date:** 30 Nov 2026
**Visual document:** `08-creative-territories/final-direction.html` (open via http://127.0.0.1:8090/08-creative-territories/final-direction.html
after `php -S 127.0.0.1:8090 -t project-docs`)
**Final sketch:** `08-creative-territories/hybrid/final.html` (add `?claims=1` to highlight promises to confirm; `?name=...` to try a brand name)
**Version history:** `hybrid/hybrid-v0.html` → `v1` → `v2` → `v3` → `final.html`

## What was chosen
Territory 1 (Packed & Logged: paperwork, method, transparency) as the base, plus Territory 2's From → To route form and
"Mumbai rules we plan for" block. Owner decision: "hybrid", with a 3-round red team and an elephant test before finalising.

## Red team: 3 rounds
| Round | Reviewer stance | Findings | Blockers | Result |
|---|---|---|---|---|
| 1 | Hostile design critic (generic, trendy, artificial?) | 7 | 0 | v1: photos added, sentence case, monospace only for data, no codes, varied section structures, readable phone number, decorative stripe removed |
| 2 | Customer personas: family (Priya), 1 RK tenant (Rahul), office admin, phone user, older parent | 9 | 1 (mobile layout broken) | v2: mobile-first layout, price factors, damage process, owner's optional fields, small-move reassurance, what-happens-next line, NOC explained, calm bottom bar |
| 3 | Truth, accessibility, feasibility, commercial | 7 | 1 (14 unconfirmed promises) | v3: promises tagged, H1 says "packers & movers in Mumbai…", text-safe orange #C2410C, real form controls, long brand names handled |

Full tables with severity, reason, correction and check: see the visual document.

## Elephant test
**1. Recognisable on sight (logo hidden; my own heuristic check, to be repeated with 5 real people):**

| Piece | Mover? | This brand? |
|---|---|---|
| Carton label | Yes | Yes |
| Move slip (form) | Yes | Partly |
| Packing table | Yes | Yes |
| Price block | Yes | **No in v3 → fixed** with the "Written quote" sheet |
| Mumbai rules | Yes | Partly (by content) |
| Colour + type alone | Partly | Partly → rule: every major section carries a paperwork object |

**2. The elephant in the room:**
1. The direction depends on 14 unconfirmed promises (item list, labels, written quote, nothing added on the day, damage check, Mumbai practices, services). If they aren't true, the design misleads.
2. There's no brand name, logo or real photography yet.
3. The only built site is the prototype with false claims, and development is closed.

## Direction spec (summary)
- **Principles:** show the method, not a badge · one paperwork object per major section · explain price, don't invent it · Mumbai-specific only where true · one calm contact path.
- **Colour:** paper #F7F7F4, ink #16181A, tape #E8590C (large/fills only), tape-text #C2410C (small text), label #4D5C69, kraft #C69B6D (materials/photos only).
- **Type:** Archivo (display 800 at 82% width; body 400) + IBM Plex Mono (data only).
- **Signature assets:** carton label, move slip with route line, quote sheet, tape bar (paperwork only), material chips.
- **Motion:** the route line draws once; field ticks; nothing loops or blinks; all off under reduced motion.
- **Photography:** a 10-shot list, phone camera is fine; no stock or AI images presented as the team.
- **Production needs:** printed carton labels or a stamp, a written-quote template, an item-list format.

## Before approval
The owner answers the 14-promise yes/no list (in the visual document). If promises 1–3 are "No", switch the base to City Lines.
