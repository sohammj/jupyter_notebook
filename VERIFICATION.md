# Current verification

December 5, 2026:

- Production build passed (Next.js 16.5.0).
- TypeScript check passed.
- Mocked handler tests passed for public GET in production/Vercel without an app token or Redis, plain-text response, 10 requests/minute per-instance limit, and authentication on the separate POST endpoint.
- A real Gemini request with the locally configured key succeeded earlier in setup. The latest public-route checks used a mock upstream.

Current behavior supersedes the earlier local-only shortcut: `/ask?q=...` is intentionally public. Redis is optional; without it, counters are per instance and reset on restart. Root `/?q=...` redirects to the plain-text route. No deployment or remote repository was created.
