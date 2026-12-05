# SCAMSHIELD AI - Beginner Version

A dark-themed scam checker for messages, URLs and screenshots. Rules first, with optional Google Gemini AI on top.

## Run it
1. Install Node.js 18 or newer (nodejs.org).
2. In this folder: `npm install`
3. Add your Google key (see below), then `npm start`
4. Open http://localhost:3000

## Turn on Gemini AI
1. Get a free key at https://aistudio.google.com/apikey
2. Copy `.env.example` to a new file named `.env`
3. Paste the key: `GEMINI_API_KEY=your_key_here`
4. Restart the server. The dashboard banner should say **Rules + Gemini AI: Active**.

Keep `.env` private. It is already in `.gitignore`, so do not upload it or share it. The key stays on the server and is never sent to the browser.
No key? The app still works with rules only.

## What Gemini adds
- Explains each verdict in simple Tamil or English (follows the language toggle)
- Spots new scam wording the rules miss (it can only raise a score, never lower it)
- Reads screenshots including Tamil text (falls back to Tesseract.js if Gemini fails)

## Optional: Google Safe Browsing
Add `GOOGLE_SAFE_BROWSING_KEY` to `.env` (enable "Safe Browsing API" in Google Cloud Console). Links found in messages and URL scans are then checked against Google's unsafe-site list.

## Folders
- `server.js` - Express server and API routes
- `detector.js` - the scam rules (the "brain")
- `gemini.js` - Gemini API calls; `safebrowsing.js` - Safe Browsing check
- `public/index.html` - all pages; `style.css` - dark theme; `app.js` - buttons, Tamil/English, API calls
- `.env` - your private keys (you create this); `history.json` - created automatically; stores past scans

## How detection works
Each warning sign adds points (scam words, links, no HTTPS, IP address...). Score 0-29 Safe, 30-59 Suspicious, 60+ Dangerous. If Gemini is on, the final score is the higher of the rule score and Gemini's score. Full rules are on the "How It Works" page.

## Features
Sidebar layout, dashboard (cards, donut chart, bar chart, recent scans, safety tips), risk meter on every result, sample inputs, history search/filter, CSV export, clear history, Tamil/English toggle, Gemini explanations.

## Troubleshooting
- "Check GEMINI_API_KEY" - key is wrong or has spaces; fix `.env` and restart.
- "free-tier limit reached" - wait a minute; rules still work meanwhile.
- "model not found" - set `GEMINI_MODEL` in `.env` to a current model listed at ai.google.dev.
