# Gemini Practice

Minimal Next.js App Router + TypeScript practice app. Use only for permitted study and coding practice, in accordance with institutional and assessment rules. Requires internet access to Gemini; there is no offline inference.

## Run locally

Use Node.js 22 LTS or newer.

```sh
npm ci
cp .env.example .env.local
openssl rand -hex 32
```

Fill `.env.local` with your Gemini API key and the generated random `APP_ACCESS_TOKEN` (at least 32 characters). Get a key at https://aistudio.google.com/api-keys. Never commit secrets or use a `NEXT_PUBLIC_` prefix for them.

```sh
npm run dev
```

Open http://localhost:3000 and enter your app access token. The token is kept in page memory and sent as a Bearer header; it is not your Gemini key. Anyone with this token can use the app, so share it only with trusted users. Reloading clears it. Responses are rendered as plain text.

`GEMINI_MODEL` defaults to `gemini-4-hydrogen`. On December 5, 2026, Google's model, pricing, and deprecation documentation listed it as supported with free input/output tier access:

- https://aistudio.google.com/docs/models/gemini-4-hydrogen
- https://aistudio.google.com/docs/pricing#gemini-4-hydrogen
- https://aistudio.google.com/docs/deprecations

Availability and quota depend on your project/region and may change. Select a free-tier project in AI Studio; paid project usage can be billed. Free-tier prompts may be used to improve Google's products; avoid sensitive data.

## Authentication and request limits

`POST /api/generate` requires `Authorization: Bearer <APP_ACCESS_TOKEN>` and JSON `{ "prompt": "Explain binary search" }`. Requests have a 20 KB body cap and a 4,000-character prompt cap; output is capped at 1,024 tokens. The Gemini key stays in the server route, and upstream error details are not exposed. Gemini requests time out after 45 seconds.

One shared app token has one global fixed-window limit of 10 authenticated, valid requests/minute. Local development uses an in-memory counter, which resets on restart. Production requires shared Upstash Redis REST credentials; it fails closed with HTTP 503 if those credentials are absent or Redis is unavailable. Atomic increment + expiry runs in Redis, so Vercel instances share the limit. Fixed windows can allow a burst around a minute boundary. This is basic private-app protection, not a public multi-user account system or a guaranteed cost cap. Invalid auth is rejected before model access; use hosting-level protection if public traffic becomes a concern.

## Git

From this folder:

```sh
git init
git add .
git commit -m "Create Gemini practice app"
```

`.env*`, dependencies, build output and Vercel metadata are ignored; `.env.example` is tracked. A lockfile should be committed after installing dependencies. No remote repository has been created.

## Vercel

1. Connect your own repository to Vercel when ready. If the repo contains only this folder, use its root; otherwise choose `outputs/gemini-practice` as the Root Directory.
2. Use the Next.js framework preset and `npm run build`.
3. Add `GEMINI_API_KEY`, `GEMINI_MODEL`, `APP_ACCESS_TOKEN`, `UPSTASH_REDIS_REST_URL`, and `UPSTASH_REDIS_REST_TOKEN` as server environment variables for each intended environment. Create/connect an Upstash Redis database separately to obtain the REST credentials.
4. Deploy when ready. Use HTTPS; enter the app access token on the page. Redeploy after changing server environment variables.

For local production verification, set the Redis credentials too, then run `npm run build` and `npm start`. Building itself does not need secrets. Nothing has been deployed by this setup.

## Checks

```sh
npm run build
npm run typecheck
```

Live Gemini generation requires your own valid key and account quota. See `VERIFICATION.md` for the checks performed during setup.
