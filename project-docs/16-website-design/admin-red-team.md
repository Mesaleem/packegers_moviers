# Admin panel — red team (3 rounds) and elephant test

**Date:** 30 Nov 2026 · Reviewed on desktop (1366px) and phone (375px).

## Round 1 — Design and usability critic
| Severity | Finding | Fix | Status |
|---|---|---|---|
| High | Leads list on phones was an 839px table in a 341px screen; the Callback/"Call now" column was off-screen | Phone layout shows lead **cards** with a large **Call [number]** button, WhatsApp and Open | Fixed, checked at 375px |
| Medium | Phone dashboard opened with 6 big number tiles; "who to call" was far down | **"Call these customers now"** list at the top of the dashboard (5 most urgent, one-tap Call) | Fixed |
| Medium | Phone top bar overflowed (3-line "waiting" pill, Log out pushed off screen) | Short labels on phones: "● 9 to call", bell icon | Fixed (64px bar, all buttons visible) |
| Low | Filters take a full screen on phones | — | Open |

## Round 2 — Staff personas
| Persona | Finding | Fix | Status |
|---|---|---|---|
| Caller on a phone | No one-tap call/WhatsApp from the list | Lead cards + dashboard call list | Fixed |
| New staff member | "Rough estimate (internal)" from invented rates could be read out as a quote | Renamed **"Rough guide (not a quote)"** | Fixed |
| New staff member | Status names ("Surveyed") unexplained | One-line meaning under the status picker | Fixed |
| Two callers | Both may call the same lead; nothing shows who handles it | Needs per-staff accounts and lead assignment | **Open** |
| Admin | Forgot password needed the command line | Forgot / reset by email; Profile → change password | Fixed (this session) |

## Round 3 — Security, data, accessibility
| Severity | Finding | Fix | Status |
|---|---|---|---|
| High | **CSV formula injection**: visitor-typed names/areas like `=HYPERLINK(...)` run in Excel when a lead export or report is opened | Cells starting with = + - @ are prefixed with ' in both exports | Fixed, verified |
| High (go-live) | `APP_DEBUG=true` shows server stack traces (seen on a 429) | Must be `false` on the live server | Open (deployment) |
| Medium | One admin role: every admin can delete leads, change SMTP, export all data; no activity log | Roles + audit log | Open |
| Medium | Login is limited to 5 tries/minute per IP; a shared office IP could lock staff out briefly | Acceptable; revisit if it happens | Accepted |
| Low | Admin token is kept in the browser (localStorage), 12-hour expiry | Acceptable for now; cookie session is stronger | Accepted |
| Low | Server errors showed raw text | Friendly messages for 429 and 5xx in the admin | Fixed |

## Elephant test
**Recognisable on sight:** yes. The ink sidebar, orange active marker and paper background match the website.

**The elephant in the room:** nobody is told about a new lead unless someone has the admin panel open. Email alerts aren't connected (no Gmail App Password yet), and there are no WhatsApp alerts. In practice, leads will go uncalled.

**What changed:** an opt-in **"Turn on alerts"** button gives a desktop notification and a short sound for every new lead while the admin panel is open in any tab.
**What still removes it:** connect Gmail in Settings (5 minutes), and consider WhatsApp alerts later.
