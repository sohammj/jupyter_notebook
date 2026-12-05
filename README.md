# Gemini Practice

Plain-text Gemini answers from a URL. Intended for permitted study and coding practice. Requires internet access.

## Local use

```sh
npm ci
cp .env.example .env.local
# Set GEMINI_API_KEY in .env.local
npm run dev
```

Open `http://localhost:3000/ask?q=Explain binary search`. Replace the question after `q=`. The root URL also supports `/?q=your question` and redirects to `/ask`. There is no frontend form or access-token entry. Use `%26` for `&`, `%23` for `#`, and `%2B` for `+`. Questions appear in URL history and may appear in hosting logs.

## Vercel

Connect your repository when ready and use the Next.js preset. Set `GEMINI_API_KEY` and optionally `GEMINI_MODEL` as server environment variables. Deploy yourself when ready. Nothing has been deployed or connected to a remote repository by this setup. If the repository contains this app alone, use its root; otherwise set Root Directory to `outputs/gemini-practice`.

`/ask?q=...` is intentionally public and requires no token. Anyone who knows or discovers the URL can consume your Gemini quota. The key stays on the server and is never included in responses. `APP_ACCESS_TOKEN` is only required if you use the separate authenticated `POST /api/generate` endpoint.

## Request limits

Ten valid requests per minute, globally per running server instance. Without Redis this in-memory limit resets on restart and is not shared across Vercel instances, so it is not a strict deployment-wide quota or cost cap. For a shared atomic limit, add `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`; configured Redis failures return 503. Maximum prompt: 4,000 characters. No app-imposed output-token cap; Gemini’s model defaults and maximum still apply. Model request timeout: 45 seconds. Responses are plain text, and incomplete output includes a notice.

## Model and secrets

Default: `gemini-3.5-flash-lite`, configurable with `GEMINI_MODEL`. Google listed free-tier access as of December 5, 2026: https://aistudio.google.com/docs/pricing#gemini-3.5-flash-lite. Account quota and availability apply; paid project usage can be billed. Free-tier prompts may be used to improve Google products. Do not use `NEXT_PUBLIC_` for any secret. `.env.local` is ignored by Git.

## Git and verification

```sh
git init
git add .
git commit -m "Create Gemini practice app"
npm run build
npm run typecheck
```

The lockfile is included. See VERIFICATION.md for setup checks.
