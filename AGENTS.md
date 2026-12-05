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

## Project architecture
- This is a static Vite + React single-page app: no server rendering or server functions. Keep reusable React components and pages in PascalCase files; declare routes in src/routes.tsx.
- Keep the public landing at /, email authentication at /auth and /signup, and private content behind a route loader in src/routes.tsx that checks the session.
- Maintain one root identity-change subscriber and shared session context because competing listeners cause stale account controls and repeated navigation.
- Fetch and update profiles straight from the browser with the publishable key; owner-scoped RLS is the security boundary, so never put secret keys in client code, and take the user id from the session, never form input.
- Keep display name and preferences in a single owner-only profile row, automatically created at signup, because they share access and lifecycle.
