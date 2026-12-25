# Planner

My study and habit planner: daily DSA, project and internship tasks, a monthly calendar with exercise and study logs, custom columns, subjects and exams, and an internship tracker. Plain HTML and JavaScript, synced with Supabase.

## Set up sync (once)

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**, paste the contents of `supabase.sql` and run it.
3. Under **Authentication > Users**, choose **Add user**. Enter your email and a strong password, and confirm the user automatically.
4. Under **Authentication > Sign In / Providers**, turn off **Allow new users to sign up**.
5. Copy the **Project URL** and the **publishable key** (under **Project Settings > API Keys**) into `config.js`, then commit. Never use the secret key.

## Deploy on Vercel

Import this repository at [vercel.com/new](https://vercel.com/new). Choose the **Other** preset, leave the build command empty and deploy.

## Install on your phone

Open the Vercel link. On iPhone use Safari > Share > Add to Home Screen. On Android use Chrome > menu > Add to Home screen.

## Notes

- Changes sync when you save, when you return to the app, and every 20 seconds while it is open.
- Offline changes are kept on the device and sent later. If two devices edit the same date while apart, the one that syncs last wins.
- Free Supabase projects can be paused after a period without activity. You can restore the project from the dashboard.
