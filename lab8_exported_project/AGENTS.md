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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Transactions store a signed `amount`: positive = income, negative = expense (schema has no type column).
- Data access goes through the browser Supabase client in `src/lib/transactions.ts` with RLS scoping rows to `auth.uid()`; no server functions needed.
- Transaction validation is shared through Zod schemas in `src/lib/transaction-validation.ts`, with database constraints on writes; this keeps field errors and persisted values consistent without adding server functions.
- CRUD mutations select exactly one affected ID; updates target the existing UUID and never fall back to insertion, preventing duplicates and false success on inaccessible rows.
- Signed-in pages live under `src/routes/_authenticated/` (client-only gate); `/` redirects to `/dashboard`.
- App UI copy is Ukrainian; design tokens (dark violet sidebar, light background) live in `src/styles.css`.
