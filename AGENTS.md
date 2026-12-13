<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- AI: `src/lib/waste/analyze-waste.server.ts` exports the single `analyzeWaste(image)`; no other module calls the AI gateway. Why: one place to validate and swap the provider.
- AI output is validated with the zod schema in `src/lib/waste/schema.ts` before it reaches the browser; uncertain or inconsistent answers are downgraded to `unsure`, never upgraded.
- Content lives in `src/data/*` (categories, disposal rules, organisations, climate facts, challenges), free of React imports. Why: editable without touching UI.
- No auth and no database; user progress is in localStorage via `src/lib/progress` (pure rules in `rules.ts`, storage in `store.ts`). Points and badges are derived from stored events, never stored as totals.
- Category icons map lives in `src/components/waste/category-meta.tsx`.
