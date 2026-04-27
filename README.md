# MS Appliances Ops Hub

Operations workspace for MS Appliances built with Next.js, Supabase, Mantine, and shadcn-style primitives.

## Stack

- Next.js App Router + TypeScript
- Supabase for persistence and auth
- Mantine for app shell, badges, progress, and notifications
- shadcn-style `Button` and `Card` primitives for composable UI
- `next-themes` for light/dark mode

## Modules

- Sales Pipeline
- Customer Service
- Return Authorizations
- Return For Credit
- Damage Allowance

## Run

```bash
npm install
npm run dev
```

## Supabase setup

1. Copy `.env.example` to `.env.local`.
2. Add your Supabase URL, anon key, and site URL.
3. Run [001_init.sql](/C:/Users/TGSG_Bo_Appliance/Desktop/dev-files/supabase/migrations/001_init.sql).
4. Run [002_auth_and_mvp.sql](/C:/Users/TGSG_Bo_Appliance/Desktop/dev-files/supabase/migrations/002_auth_and_mvp.sql).
5. Run [003_module_support.sql](/C:/Users/TGSG_Bo_Appliance/Desktop/dev-files/supabase/migrations/003_module_support.sql).
6. Run [004_profiles_and_admins.sql](/C:/Users/TGSG_Bo_Appliance/Desktop/dev-files/supabase/migrations/004_profiles_and_admins.sql).
7. In Supabase Auth, enable email + password sign-in.
8. Add `SUPABASE_SERVICE_ROLE_KEY` to `.env.local` for admin user creation.
9. Promote your first internal user to `admin` using the SQL note in migration `004_profiles_and_admins.sql`.

## Password Reset

- Users can request a reset from `/forgot-password`.
- Reset emails route through `/auth/callback` and then land on `/reset-password`.
- Admins can trigger a reset email from the user management panel.
- Make sure your Supabase Auth redirect URLs include:
  - `http://localhost:3000/auth/callback`
  - your production `/auth/callback` URL when you deploy

If Supabase env vars are missing or the query fails, the app falls back to local seed data so the UI still renders.
