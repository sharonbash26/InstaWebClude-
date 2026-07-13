# InstaWebClude

An Instagram-like web app built with **React (Vite)**, **Tailwind CSS**, and **Supabase**
(Auth + Postgres + Storage + Realtime).

## Features
- **Phase A (built):** email/password auth, feed, image/video upload, likes, comments,
  share/repost to your own page (plus a copy-link button). Each user's profile is their
  personal feed showing their own posts and anything they've shared.
- **Phase B (next):** follow / unfollow, follower counts, user search (Explore).
- **Phase C (next):** realtime chat between users.

## Prerequisites
- Node.js 18+
- A free Supabase account

## 1. Set up Supabase
1. Go to [supabase.com](https://supabase.com), create an account, and create a **new project**
   (choose a region and a database password).
2. In the project dashboard: **Project Settings → API**. Copy the **Project URL** and the
   **anon public** key.
3. In the repo root, copy the env template and paste your values:
   ```bash
   cp .env.example .env.local
   ```
   ```
   VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key
   ```
4. Open **SQL Editor → New query**, paste the entire contents of
   [`supabase/schema.sql`](supabase/schema.sql), and click **Run**. This creates all tables,
   security policies, the `media` storage bucket, and the auto-profile trigger.
5. (For easy local testing) **Authentication → Providers → Email**: turn **off**
   "Confirm email" so new signups can log in immediately.

## 2. Run the app
```bash
npm install
npm run dev
```
The app opens at http://localhost:5173.

## Project structure
```
src/
  App.jsx                 routes + auth guard
  supabaseClient.js       Supabase client (reads .env.local)
  context/AuthContext.jsx session + profile, sign in/up/out
  lib/api.js              data helpers (feed, likes, comments, upload)
  components/             Navbar, PostCard, CreatePostModal, Avatar, ProtectedRoute
  pages/                  Login, Feed, Explore, Profile, Messages
supabase/schema.sql       database schema + RLS + storage setup
```

## Notes
- `.env.local` holds your keys and is **git-ignored** — never commit it. The anon key is safe
  for the browser; row-level security policies protect your data.
