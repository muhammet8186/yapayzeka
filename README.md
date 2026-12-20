# CARLOS AI — Gemini edition

Turkish voice/chat assistant UI with a server-side Google Gemini API connection.

## Local setup

1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and set `GEMINI_API_KEY` to a key created in Google AI Studio.
4. Run `npm start`.
5. Open `http://localhost:3000`.

## Render deployment

This project is deployed as a Node Web Service. The repository root contains `package.json` and `server.js`, so leave **Root Directory** blank.

- Build command: `npm install`
- Start command: `npm start`
- Environment variables:
  - `GEMINI_API_KEY`: your secret Google AI Studio API key
  - `GEMINI_MODEL`: optional; defaults to `gemini-3.5-flash-lite`

After deployment, visit `/api/status`. It should return `ok: true`, `provider: "Google Gemini"`, and `aiConfigured: true`.

Never put the API key in `public/app.js`, `public/index.html`, or a public GitHub commit.

The Gemini API free tier has model-specific quotas and availability. Check the AI Studio usage and rate limits pages for the project connected to your key.
