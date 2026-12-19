# Axiom of Aether (`www.kylobytes.space`)

A science-themed magic MMORPG where arcane power is comprehended through the scientific method: **Observe** phenomena, **Hypothesize** underlying laws, **Experiment** with catalysts, and **Cast** verified spells.

## Project Structure

- `public/` — Static frontend (HTML/CSS/ES Modules). Ready for GitHub Pages (`public/CNAME` -> `www.kylobytes.space`). Includes a **Local Observatory Mode** fallback so it is immediately playable even without a live backend.
- `server/` — Node.js HTTP + WebSocket MMORPG server (`ws`) with persistent player profiles and shared room anomalies.
- `.github/workflows/deploy-pages.yml` — Automatic GitHub Pages deployment on push to `main`.

## Run Locally (Full Multiplayer)

```bash
cd server
npm install
npm start
```

Open `http://localhost:3000` in one or more browser tabs to test live multiplayer presence, chat, and shared anomaly encounters.

## Deploy via GitHub Pages (`www.kylobytes.space`)

1. Push this repository to GitHub with default branch `main`.
2. In your GitHub repo **Settings → Pages**, set **Source** to **GitHub Actions**.
3. When `www.kylobytes.space` becomes active, configure a DNS `CNAME` record for `www` pointing to `<your-github-username>.github.io` (GitHub Pages will use `public/CNAME`).
4. *(Optional for Live Multiplayer)* Deploy `server/` to a WebSocket-capable Node host (e.g., Render, Fly.io, or Railway) and enter its `wss://...` URL on the login screen (or pass `?server=wss://...`).
