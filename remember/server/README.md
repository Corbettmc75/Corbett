# REMEMBER companion proxy (optional)

REMEMBER works fully offline. The Spiritual Companions use a prewritten offline guide unless you
choose to connect a live AI. This small proxy makes that possible **without ever putting an API key
in the app**: the key stays on the machine that runs the proxy.

## Run it

Requires Node 18 or newer. No dependencies to install.

```bash
export ANTHROPIC_API_KEY=sk-ant-...        # your key, kept server-side only
# optional:
export ANTHROPIC_MODEL=claude-sonnet-5-5   # default
export ALLOWED_ORIGIN=http://localhost:5173,http://localhost:4173   # default; comma-separated
export PORT=8787                           # default

npm run proxy        # or: node server/proxy.mjs
```

Check it: `curl http://localhost:8787/health`

## Connect the app

1. Open **Settings → AI companion**.
2. Turn on live AI and set the endpoint to `http://localhost:8787/api/companion`.
3. Give consent. Before the first live message in each session the app asks again, naming the host.

If the proxy is unreachable or errors, each companion falls back to the offline guide automatically.

If you serve the app from another address (for example your phone on the LAN or a deployed site),
add that exact origin to `ALLOWED_ORIGIN`, and use HTTPS for anything beyond your own machine.

## What it does

- `POST /api/companion` with `{ system, messages: [{ role: 'user' | 'assistant', content }] }`
- Validates input: at most 20 messages, at most 4000 characters each, 128 KB per request, JSON only.
- CORS limited to `ALLOWED_ORIGIN`; a simple per-IP rate limit (30 requests per 5 minutes).
- Calls the Anthropic Messages API (`max_tokens` 400) and returns `{ text }`.
- Never logs message content (only upstream status codes on errors).
