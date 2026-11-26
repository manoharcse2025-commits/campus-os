# CampusOS — Supabase setup

CampusOS uses **Supabase Auth**, **PostgreSQL**, and **Storage**. Complete these steps before running the app locally or deploying to Vercel.

## 1. Create a Supabase project

1. Go to [https://supabase.com/dashboard](https://supabase.com/dashboard) and create a project.
2. Note the **Project URL** and **anon public** key (Settings → API).

## 2. Environment variables

Create `.env.local` in the project root (never commit this file):

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

Copy from `.env.example` if helpful.

## 3. Database schema

In the Supabase **SQL Editor**, run:

1. `supabase/schema.sql` — tables, RLS, triggers, `is_phone_registered()`
2. `supabase/storage.sql` — bucket + storage policies (or create the bucket in the UI first)

## 4. Auth — email verification

1. Authentication → Providers → **Email**: enabled.
2. Authentication → Settings:
   - Enable **Confirm email** (recommended for production).
   - Set **Site URL** to `http://localhost:5173` for local dev.
   - Add **Redirect URLs**: `http://localhost:5173/verify`, and your production URL (e.g. `https://your-app.vercel.app/verify`).

## 5. Phone numbers (profile only)

Phone is a **required registration field** stored on `public.profiles`. CampusOS does **not** use Supabase Phone Auth or SMS OTP.

Keep **Authentication → Providers → Phone** disabled unless you have a separate reason to enable it.

## 6. Storage

1. Storage → create bucket **`profile-images`** (public recommended for simple avatar URLs, or private + signed URLs).
2. Run `supabase/storage.sql` for RLS policies (users may only read/write `{user_id}/...` paths).

## 7. Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## 8. Deploy to Vercel

1. Push the repo to GitHub.
2. Import the project in Vercel.
3. Add environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. In Supabase Auth settings, add your Vercel URL to **Site URL** and **Redirect URLs** (`https://your-app.vercel.app/verify`).
5. Deploy.

## 9. Security checklist

- Never put the **service role** key in frontend code or `VITE_*` variables.
- RLS is enabled on `profiles` and `subjects`; clients only access rows where `user_id = auth.uid()`.
- Passwords are handled only by Supabase Auth.

## 10. Manual verification

After setup, test:

- Register → email confirmation link → login → profile setup → dashboard
- Two accounts with different subjects (data must not leak between users)
