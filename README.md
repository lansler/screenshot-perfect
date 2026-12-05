# Screenshot Perfect

Implement exactly the screenshot and nothing else

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/ea678330-be47-4c83-93da-379c19716080).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

The dev server runs on http://localhost:8080.

## Deploy

The app is a static single-page app. `npm run build` writes it to `dist/`, and [vercel.json](vercel.json) sends every URL to `index.html` so deep links such as `/app` resolve in the browser. Add the two variables below in the Vercel project settings, then redeploy.

## Backend (Supabase)

The app uses your own Supabase project. Two variables are read at build time, from `.env` locally and from the host's settings when deployed:

| Variable | Value |
| --- | --- |
| `VITE_SUPABASE_URL` | The project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | The `sb_publishable_...` key. Never use a secret or `service_role` key here. |

Setting up a new Supabase project:

1. Run [drizzle/migrations/0000_create_user_profiles.sql](drizzle/migrations/0000_create_user_profiles.sql) in the SQL editor. It creates `public.profiles`, its Row Level Security policies and the trigger that adds a profile at sign-up. The dashboard cannot load without it.
2. Under Authentication, URL Configuration, set the site URL and add each deployed origin and its `/reset-password` page to the redirect URLs.
