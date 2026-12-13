# Project memory

## Product intent & audience

- FohorToMe: an existing Nepal-focused waste-disposal guide website (originally built in Lovable with TanStack Start; Bolt work continues in the same repo on a vite-react framework setup).
- Users look up how to dispose of materials, find local recycling organisations, read facts and Nepali waste-management news.
- Directory contains exactly 8 approved organisations (Doko Recyclers, Khaalisisi, Avni Ventures, Sukhawati Store Foundation, EcoKabadi, Blue Waste To Value, Nepsemyak Sewa, Nepal Recycle Bank) — all "Not yet verified" with "Call before visiting"; missing fields left empty, nothing invented.

## Brand personality & voice

- Factual, cautious, public-service tone: never invents facts, organisations, or links; sources are cited and linked.

## Visual design & UX direction

- Home results show matching organisations automatically under each result.
- Directory has a remembered area choice (Kathmandu / Lalitpur / Bhaktapur); orgs located in or serving that area sort first everywhere; text search also matches "serves" areas.
- Org cards show email, phone, website, and a "Get directions" link (Google Maps search by name + address) only when a street/area exists (hidden for app-only listings like Nepal Recycle Bank).
- Organic disposal results include a composting block (pit/bin/pot incl. no-garden options, mixing/turning tips, only-fully-decomposed-compost rule, keep-out list) with EPA "Learn more" link.
- Fact cards each display a clickable source link; Learn page has an articles section (each item with outlet, date, link, "Why it matters") and "Explore more" external links.

## Decisions, constraints & rationale

- Small targeted edits only; do not rebuild, restyle, or change framework; project must stay Lovable-compatible.
- Keep Lovable's built-in AI identification code and provider unchanged; if it doesn't run in Bolt preview, don't fake results — test other features by choosing a category manually.
- Never commit API keys; no secrets in code or memory.
- Only user-approved facts/articles/orgs/links allowed — no invented content.
- Codebase has 12 tests; typecheck, tests, and build are the verification loop. Known npm peer-resolution quirk with bun.lock projects (fixed via legacy peer resolution). Previous stray-brace formatting issue in the organic rules file was fixed.
- Nothing committed yet; changes left uncommitted.

## Open questions & assumptions

- Browser console couldn't be checked from the assistant side; user should verify no console errors in preview.
- AI identification may not work in Bolt preview — unconfirmed whether it works for the user.