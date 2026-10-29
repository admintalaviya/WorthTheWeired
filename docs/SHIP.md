# Ship checklist

WorthTheWeird runs on the free stack: Vercel (Hobby) + Neon (free Postgres) + optional Resend (magic links / print mail). Local JSON files work without Neon.

## 1. Environment

Copy `.env.example` into the host’s env (Vercel Project → Settings → Environment Variables). Do not commit secrets.

| Variable | Required? | Purpose |
|---|---|---|
| `DATABASE_URL` | For production persistence | Neon connection string. Empty = local `data/*.json` only (fine on one machine, not across serverless instances). |
| `REVIEW_SECRET` | To open `/review` | Long random string (`openssl rand -base64 32`). Desk stays closed if unset. |
| `RESEND_API_KEY` | For real email | Magic links and “lot printed” mail. Without it, `/account` shows the link on the page. |
| `MAIL_FROM` | Optional | Resend From address. Defaults to Resend’s onboarding sender until you verify a domain. |
| `NEXT_PUBLIC_SITE_URL` | Recommended on Vercel | Canonical site origin, e.g. `https://your-domain.com`. Used for metadata, sitemap, and mail links. Falls back to `VERCEL_URL`. |

## 2. Neon

1. Create a free Neon project.
2. Copy the pooled connection string into `DATABASE_URL`.
3. Deploy once. Tables are created on first request (`answers`, `suggestions`, `reports`, `users`, `magic_tokens`, `session_users`, `follows`, `tag_stamps`).

## 3. Resend (optional but needed for real sign-in mail)

1. Create a Resend account / API key → `RESEND_API_KEY` (Vercel / `.env.local` only — never commit the key).
2. Until a domain is verified, Resend only delivers to the email on that Resend account. Other addresses fail; `/account` still shows the sign-in link. Keep `MAIL_FROM` on `onboarding@resend.dev` or omit it.
3. After you verify a domain in Resend, set `MAIL_FROM` to an address on that domain so any visitor can receive magic links.
4. Failed sends never show Resend’s raw error (or account email) in the UI.

## 4. Vercel

1. Import the GitHub repo.
2. Set the env vars above for Production (and Preview if you want).
3. Deploy. Confirm:
   - `/` loads
   - `/explore` and a `/q/[slug]` load
   - `/sitemap.xml` and `/robots.txt` load
   - `/account` magic link works (or shows the local link if mail is unset)
   - `/review` opens with `REVIEW_SECRET` and refuses a wrong key

## 5. After deploy

- Set a custom domain and put the same origin in `NEXT_PUBLIC_SITE_URL`.
- Keep `REVIEW_SECRET` private; rotate if it leaks.
- Country band and Phase 5 wait until people actually use the board.
