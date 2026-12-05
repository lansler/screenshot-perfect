<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

<!-- LOVABLE:END -->

## Project architecture
- This is a static Vite + React single-page app: no server rendering or server functions. Keep reusable React components and pages in PascalCase files; declare routes in src/routes.tsx.
- Keep the public landing at /, email authentication at /auth and /signup, and private content behind a route loader in src/routes.tsx that checks the session.
- Maintain one root identity-change subscriber and shared session context because competing listeners cause stale account controls and repeated navigation.
- The backend is the owner's own Supabase project. src/integrations/supabase/client.ts creates the only client, from VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY; never hardcode either. Database SQL lives in drizzle/migrations/.
- Fetch and update profiles straight from the browser with the publishable key; owner-scoped RLS is the security boundary, so never put secret keys in client code, and take the user id from the session, never form input.
- Keep display name and preferences in a single owner-only profile row, automatically created at signup, because they share access and lifecycle.
- Route subscriptions live in DynamoDB on AWS (us-east-1), not Supabase: the browser calls the HTTP API at VITE_FLIGHT_API_URL through src/lib/subscriptions-api.ts and never holds AWS credentials.
