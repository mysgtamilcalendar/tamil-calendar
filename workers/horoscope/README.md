# UTHIRA horoscope API

This Worker generates one date- and Rasi-specific bilingual horoscope response per request.

## Configure
1. Create a Cloudflare Worker project from this folder.
2. Set the secret: `npx wrangler secret put GEMINI_API_KEY`.
3. Set `GEMINI_MODEL` to a Gemini model enabled for your account.
4. Optional: create a Workers KV namespace and bind it as `HOROSCOPE_CACHE` in `wrangler.toml` for 30-day caching.
5. Deploy and attach the Worker to the calendar site's API route `/api/horoscope` (or configure the frontend endpoint to the deployed Worker URL).

Never put the Gemini key in browser JavaScript or GitHub. Restrict Worker usage and configure Cloudflare rate limiting before public launch. The endpoint validates date range 1940–2100, Rasi index 0–11 and language. It does not claim planetary-transit accuracy and does not accept birth details.
