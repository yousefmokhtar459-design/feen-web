# Feen Web (Vite + React + Supabase + MapLibre)

Real app (not demo): Google Auth, real map, real live location updates, sharing by email, Arabic/English, light/dark.

## 1) Setup (Supabase)
1. Create a Supabase project.
2. In **Authentication → Providers → Google**: enable Google and add redirect URLs:
   - http://localhost:5173
   - https://YOUR-VERCEL-DOMAIN.vercel.app
3. In **SQL Editor**, run the SQL from `supabase.sql` (creates tables, view, RLS policies).
4. In **Authentication → URL Configuration** set Site URL to your deployed domain (and localhost for dev).

## 2) Run locally
```bash
npm i
cp .env.example .env.local
# put your real values in .env.local
npm run dev
```

## 3) Deploy (Vercel)
- Import the repo to Vercel
- Add Environment Variables:
  - VITE_SUPABASE_URL
  - VITE_SUPABASE_ANON_KEY
- Build command: `npm run build`
- Output: `dist`

## How sharing works
- You add a viewer email in **Sharing**.
- Only that email (logged in) can see your live location in the map list.

> Note: live location requires HTTPS in production. Vercel provides HTTPS by default.
