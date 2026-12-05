# Code Explanation

## detector.js
- `SCAM_WORDS`, `URL_WORDS`, `SHORTENERS`: lists of warning signs.
- `getVerdict(score)`: 60+ Dangerous, 30+ Suspicious, else Safe.
- `checkMessage(text)`: lowercases text, loops over scam words (+12 each), adds points for links and money requests, caps at 100.
- `checkUrl(url)`: extracts the host, then checks HTTPS, length, "@", IP address, hyphens, subdomains, shorteners and suspicious words.

## server.js
- `express.static` serves the `public` folder.
- `readHistory` / `saveScan`: read and write `history.json`.
- Routes: POST `/api/scan/message`, POST `/api/scan/url`, GET `/api/history`, GET `/api/stats`.

## public/app.js
- `T`: English and Tamil text; `setLang` swaps it using `data-i18n` attributes.
- `showPage`: shows one `<section>`, hides the rest.
- `scan`: `fetch` POST to the server, then `showResult`.
- `scanImage`: Tesseract.js reads the image text, then sends it as a message scan.
- `esc`: stops user text from being run as HTML.

## gemini.js and safebrowsing.js (Google services)
- `gemini.js` calls the Gemini REST API with `fetch`. The key comes from `process.env.GEMINI_API_KEY` (loaded from `.env` by `dotenv`) and is only used on the server.
- The prompt tells Gemini that the scanned text is data and must not be obeyed (protects against prompt injection) and asks for JSON: `risk_score`, `reasons`, `explanation`, `extracted_text`.
- `server.js` `mergeGoogle` keeps the higher of the rule score and the AI score, so the AI can never make a scam look safer. If Gemini fails (no key, limit, network), the rule result is still returned with `ai.status = 'error'` or `'off'`.
- `POST /api/scan/image` sends the screenshot to Gemini, which reads the text (including Tamil); the rules then check that text.
- `safebrowsing.js` checks links against Google's unsafe-site list when `GOOGLE_SAFE_BROWSING_KEY` is set.
- Frontend: `/api/status` tells `app.js` which services are on; `scan` sends the chosen `lang`; `showResult` draws the AI explanation box.

## Possible viva questions
1. **Why rules plus AI?** Rules are simple, fast and explainable; Gemini adds understanding of new wording and plain-language explanations without us training a model.
2. **How is the score made?** Points are added per warning sign, capped at 100. With Gemini on, the final score is the higher of the rule score and the AI score.
3. **Where is data stored?** In `history.json`, a plain JSON file.
4. **How does OCR work?** Tesseract.js converts image pixels to text in the browser.
5. **Limitation?** Rules miss new scam wording and give false alarms on honest messages with those words. Gemini helps with new wording but needs internet and has free-tier limits.
6. **Why keep the Gemini key on the server?** Anything in the browser can be read by anyone; the server keeps it secret.
7. **What if Gemini is down?** The app falls back to the rule engine automatically.

## Dashboard and history additions
- `/api/stats` now returns counts per verdict, average score, scans per type and the 5 latest scans.
- `loadStats` (app.js) builds the donut with a CSS `conic-gradient`, the bars with widths in %, and the recent list.
- `drawHistory` filters the in-memory list by search text and verdict; `exportCsv` builds a CSV file in the browser; `clearHistory` calls DELETE `/api/history`.
