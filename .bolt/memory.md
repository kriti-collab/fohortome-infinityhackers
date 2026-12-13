# Project memory

## Product intent & audience

- FohorToMe: Nepal-focused waste-disposal guide website (originally Lovable/TanStack Start, now Bolt vite-react setup). Users look up how to dispose of materials, find local recycling organisations, and read Nepal/world waste-management news and facts.
- New "Green Impact" page with three tabs: My Green Impact (identified items, disposals logged, Green Points, challenges completed, 7-day stacked chart with learning/check-ins/disposals kept separate, recent activity, reset — all from browser localStorage, starting at zero), Green Rewards, and Campus Challenge.
- Directory has 8 approved organisations; Nepal Recycle Bank shows only under "All" (app-only listing, no directions link).

## Brand personality & voice

- Factual, cautious, public-service tone: never invents facts, organisations, links, distances, prices, or ratings; sources cited and linked.
- No certainty labels: "Verified"/"Not yet verified"/"Unsure"/"unverified" badges and the "provided by a user" sentence were removed — when AI can't identify a photo clearly it asks "Which type of waste is this?" with category buttons.
- Green Rewards explicitly promises no physical rewards; certificate states activity is self-logged; no environmental-savings figures computed anywhere.

## Visual design & UX direction

- "Your location" is a remembered free-text field (replaced area dropdown/chips); common neighbourhoods (Banasthali, Kupondole, Sanothimi, etc.) map to Kathmandu/Lalitpur/Bhaktapur; orgs serving the matched area sort first.
- Results show matching organisations automatically; at the very bottom, a "Top 2 options for you" block ranked by plain code (accepts waste type → serves area → offers pickup only if data says so → has phone/email/website), with 1–2 short reasons and Call/Directions buttons; unknown location is acknowledged and ranking proceeds on other criteria.
- Learn page merges all news/articles into existing "In Nepal" and "Around the world" sections (separate articles section removed); cards show headline, publisher, date if given, link, one-line summary and "Why it matters" — only when the linked page could be opened; otherwise headline/publisher/link only.
- Facts: exactly 12 sourced facts, 3 shown per visit with position remembered in localStorage.
- Gentle fade/slide-up scroll-in animations (CSS + IntersectionObserver), small hover effects, smooth result reveal; respects reduced-motion; content visible if scripts fail.
- Mobile: responsive grids, bottom nav bar with 5 items.

## Decisions, constraints & rationale

- Small targeted edits only; keep framework, design identity, AI provider/identification code, and working features; Lovable-compatible; no new heavy libraries (certificate downloads as a text file, not PDF).
- "I disposed of this" button on results: +20 points, once per identified item, max 3/day, asks which organisation or method; identification points remain learning points and never count as disposals; all point values, levels (Seed/Sapling/Tree), and badges live in one config file; old constants rewired to it.
- Campus Challenge: user types/picks a college, sees own contribution; leaderboard ranked by points per active participant using College A/B/C with a clear "Demo data: preview of the planned feature" banner.
- Learn page contains 8 newly added sourced articles (4 summarised after fetch, 4 link-only because pages wouldn't open).
- Verification loop: typecheck, 12 tests, production build — all passing. Known npm peer-resolution quirk with bun.lock projects (fixed via legacy peer resolution).
- GitHub push to main not possible from the environment (no git repo); user must push. Nothing committed yet.

## Open questions & assumptions

- Mobile testing was code-level only; user should check preview, including console errors.
- AI identification untouched; unconfirmed whether it runs in Bolt preview — test other features by choosing a category manually.