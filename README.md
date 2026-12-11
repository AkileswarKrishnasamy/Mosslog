# Mosslog

A calm, minimal daily reflection web app in dark dusty muted green and warm off-white.

## Features (v1)
- **Email & Google OAuth login** via Supabase Auth (with an instant Local Preview mode when `.env` is not configured)
- **Daily reflection composer** with a custom **date picker** and **on-the-go category creation**
- **52-week activity heatmap** (higher daily reflection count = darker moss green), click-to-filter days, and reflection history

## Run Locally
```bash
npm install
npm run dev
```

## Connect Free Supabase (Database + Email & Google Auth)
1. Create a free project at https://supabase.com.
2. Open **SQL Editor** in Supabase and run the contents of `supabase/migrations/0001_initial_schema.sql`.
3. Copy `.env.example` to `.env` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from **Project Settings -> API**.
4. For Google login: in Supabase go to **Authentication -> Providers -> Google**, add your Google OAuth Client ID & Secret, and set your site URL under **Authentication -> URL Configuration**.

## Deploy Free on Cloudflare Pages (via GitHub)
1. Push this repo to GitHub.
2. In Cloudflare Dashboard -> **Workers & Pages -> Create -> Pages -> Connect to Git**, pick your repository.
3. Build settings:
   - **Framework preset:** `Vite` (or None)
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Cloudflare Pages **Settings -> Environment variables** and deploy.
