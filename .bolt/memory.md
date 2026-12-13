# Project memory

## Product intent & audience

- FohorToMe: Nepal-focused waste-disposal guide website (originally Lovable/TanStack Start, now Bolt vite-react setup). Users look up how to dispose of materials, find local recycling organisations, and read Nepal/world waste-management news and facts.
- Green Impact page with three tabs: My Green Impact (identified items, disposals logged, Green Points, challenges completed, 7-day stacked chart with learning/check-ins/disposals kept separate, recent activity, reset — all from browser localStorage), Green Rewards, and Campus Challenge.
- Directory has 8 approved organisations; Nepal Recycle Bank shows only under "All" (app-only listing, no directions link).
- Latest request adds a Home "How it works" strip (Upload → Learn → Dispose → Earn), a "Works best with one item, in good light" hint under the upload box, "Call ahead, and keep waste clean, dry and separated" above top disposal options, and a short About section (problem, solution, slogan) — not yet implemented; only the organic-org/Chitwan/ranking part was completed in that round.

## Brand personality & voice

- Factual, cautious, public-service tone: never invents facts, organisations, links, distances, prices, or ratings; sources cited and linked.
- No certainty labels: "Verified"/"Not yet verified" badges and "provided by a user" phrasing were removed; unclear AI photo identification asks "Which type of waste is this?" with category buttons.
- Green Rewards promises no physical rewards; certificate states activity is self-logged; no environmental-savings figures computed anywhere.

## Visual design & UX direction

- "Your location" is a remembered free-text field before the upload box (area dropdown/chips removed from Home); matcher maps common neighbourhoods to Kathmandu/Lalitpur/Bhaktapur and now Chitwan (incl. Khairani, Bharatpur, Narayangadh); orgs serving the matched area sort first. Directory keeps only its category filter.
- Results show matching organisations automatically; at the very bottom, "Top 2 options for you" ranked by plain code (accepts waste type → serves area → offers pickup only if data says so → more contact options win). Chitwan services never suggested to Kathmandu Valley users and vice versa; directory-only entries (e.g. NEPCEMAC) excluded from ranking; "No listing for your area yet" empty state; unknown location acknowledged, ranked by waste type + contacts.
- Learn page merges all news/articles into "In Nepal" and "Around the world" sections; news is a fixed list — no rotating/shuffling/auto-refresh. Cards show headline, publisher, date if given, link, one-line summary and "Why it matters" only when the linked page could be opened; otherwise headline/publisher/link only.
- Facts: exactly 12 sourced facts (e-waste, food waste, aluminium, compost, Kathmandu burning ban); Learn shows 3 per visit with position remembered in localStorage; Home shows 1 fun fact card with source link.
- Gentle fade/slide-up scroll-in animations (CSS + IntersectionObserver), small hover effects, smooth result reveal; respects reduced-motion; content visible if scripts fail.
- Mobile: responsive grids, bottom nav bar with 5 items.

## Decisions, constraints & rationale

- Small targeted edits only; keep framework, design identity, AI provider/identification code, and working features; Lovable-compatible; no new heavy libraries (certificate downloads as a text file, not PDF).
- Organic organisations added under "organic": Biocomp Nepal, Nepsemyak Sewa, Blue Waste To Value (single entry, extra phone added, accepts organic), Safa Urja Utpadan, NEPCEMAC (directory only, never a top pick). Only given fields shown; empty fields hidden; no verification labels.
- "I disposed of this" button: +20 points, once per identified item, max 3/day, asks which organisation or method; identification points stay learning points and never count as disposals; all point values, levels (Seed/Sapling/Tree), and badges live in one config file; old constants rewired to it.
- Campus Challenge: user types/picks a college, sees own contribution; leaderboard ranked by points per active participant using College A/B/C with a "Demo data" banner.
- Verification loop: typecheck, 12 tests, production build — all passing. Known npm peer-resolution quirk with bun.lock projects (fixed via legacy peer resolution).
- GitHub push to main not possible from the environment (no git repo); user must push. Nothing committed yet.
- Round incomplete: Home additions, Directory location-field removal, and "No listing for your area yet" message remain for a later turn; user asked to be prompted to continue.

## Open questions & assumptions

- Mobile testing was code-level only; user should check the preview, including console errors.
- AI identification untouched; unconfirmed whether it runs in Bolt preview — test other features by choosing a category manually.