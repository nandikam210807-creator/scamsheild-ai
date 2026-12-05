// server.js - the Express backend. Serves the pages and handles scan requests.
require('dotenv').config();                                // loads GEMINI_API_KEY etc. from the .env file
const express = require('express');
const path = require('path');
const { checkMessage, checkUrl, getVerdict } = require('./detector');
const gemini = require('./gemini');
const safeBrowsing = require('./safebrowsing');

const app = express();

app.use(express.json({ limit: '8mb' }));                   // read JSON bodies (screenshots are sent as base64)
app.use(express.static(path.join(__dirname, 'public')));   // serve the frontend

// ---- Public-link protection -------------------------------------------------------------
// Behind a host like Render the real visitor IP is in a header, so trust the first proxy.
app.set('trust proxy', 1);

// Simple in-memory rate limiter so nobody can use up the Gemini quota.
// Per visitor: RATE_LIMIT_PER_MIN scans a minute. Whole site: GLOBAL_LIMIT_PER_MIN a minute.
const PER_IP = Number(process.env.RATE_LIMIT_PER_MIN) || 10;
const GLOBAL = Number(process.env.GLOBAL_LIMIT_PER_MIN) || 40;
const hits = new Map();            // ip -> timestamps of recent scans
let globalHits = [];               // timestamps of recent scans from everyone

function rateLimit(req, res, next) {
  const now = Date.now(), cutoff = now - 60000;
  globalHits = globalHits.filter(t => t > cutoff);
  const mine = (hits.get(req.ip) || []).filter(t => t > cutoff);
  if (mine.length >= PER_IP) return res.status(429).json({ error: 'Too many scans. Please wait a minute and try again.' });
  if (globalHits.length >= GLOBAL) return res.status(429).json({ error: 'ScamShield is very busy right now. Please try again in a minute.' });
  mine.push(now); globalHits.push(now);
  hits.set(req.ip, mine);
  next();
}
setInterval(() => {                // forget visitors who have been quiet for a minute
  const cutoff = Date.now() - 60000;
  for (const [ip, times] of hits) if (!times.some(t => t > cutoff)) hits.delete(ip);
}, 60000).unref();

app.use('/api/scan', rateLimit);

// Adds the Google services on top of the rule result.
// Rules always run first. Gemini and Safe Browsing can only RAISE the score, never lower it,
// so a scam message that tricks the AI into saying "safe" still gets flagged by the rules.
function mergeGoogle(base, threats, ai) {
  const result = { score: base.score, reasons: base.reasons.slice(), ai: { status: 'off' } };
  if (threats && threats.length) {
    result.score = 100;
    result.reasons.unshift('Google Safe Browsing lists a link here as unsafe: ' + threats.join(', '));
  }
  if (ai && ai.ok) {
    result.score = Math.max(result.score, ai.data.score);
    ai.data.reasons.forEach(r => result.reasons.push('AI: ' + r));
    result.ai = { status: 'ok', explanation: ai.data.explanation };
  } else if (ai) {
    result.ai = { status: 'error', note: ai.note };
  }
  result.verdict = getVerdict(result.score);
  return result;
}

// Runs Gemini safely: returns { ok, data } or { ok:false, note }, or null when no key is set.
async function runGemini(args) {
  if (!gemini.isEnabled()) return null;
  try { return { ok: true, data: await gemini.analyze(args) }; }
  catch (err) { console.warn('Gemini:', err.message); return { ok: false, note: err.message }; }
}

// Runs Safe Browsing safely: returns a list of threats ([] on any problem or when no key is set).
async function runSafeBrowsing(urls) {
  if (!safeBrowsing.isEnabled()) return [];
  try { return await safeBrowsing.lookup(urls); }
  catch (err) { console.warn('Safe Browsing:', err.message); return []; }
}

const getLang = req => (req.body.lang === 'ta' ? 'ta' : 'en');

// GET /api/status - tells the frontend which Google services are switched on.
app.get('/api/status', (req, res) => res.json({
  gemini: gemini.isEnabled(), safeBrowsing: safeBrowsing.isEnabled(), model: gemini.MODEL }));

// POST /api/scan/message - checks a message (also used for screenshot text).
app.post('/api/scan/message', async (req, res) => {
  const text = req.body.text || '';
  if (!text.trim()) return res.status(400).json({ error: 'Please enter some text.' });
  if (text.length > 5000) return res.status(400).json({ error: 'Message is too long (max 5000 characters).' });
  const base = checkMessage(text);
  const [threats, ai] = await Promise.all([
    runSafeBrowsing(safeBrowsing.findUrls(text)),
    runGemini({ kind: 'message', text, lang: getLang(req), ruleResult: base })]);
  const result = mergeGoogle(base, threats, ai);
  res.json(result);
});

// POST /api/scan/url - checks a link.
app.post('/api/scan/url', async (req, res) => {
  const url = req.body.url || '';
  if (!url.trim()) return res.status(400).json({ error: 'Please enter a URL.' });
  if (url.length > 2000) return res.status(400).json({ error: 'URL is too long.' });
  const base = checkUrl(url);
  const [threats, ai] = await Promise.all([
    runSafeBrowsing([url.trim()]),
    runGemini({ kind: 'url', text: url, lang: getLang(req), ruleResult: base })]);
  const result = mergeGoogle(base, threats, ai);
  res.json(result);
});

// POST /api/scan/image - Gemini reads the screenshot (English + Tamil), then the rules check the text.
app.post('/api/scan/image', async (req, res) => {
  const { image, mimeType } = req.body;
  if (!gemini.isEnabled()) return res.status(503).json({ error: 'Gemini is not set up.' });
  if (!image || !/^image\//.test(mimeType || '')) return res.status(400).json({ error: 'Please send an image.' });
  const ai = await runGemini({ kind: 'image', text: '', lang: getLang(req),
    ruleResult: { score: 0, reasons: [] }, image: { data: image, mimeType } });
  if (!ai.ok) return res.status(502).json({ error: ai.note });
  const text = ai.data.extractedText;
  if (!text) return res.status(422).json({ error: 'No readable text found in the image.' });
  const base = checkMessage(text);
  const threats = await runSafeBrowsing(safeBrowsing.findUrls(text));
  const result = mergeGoogle(base, threats, ai);
  res.json({ ...result, text });
});

// Scan history lives in each visitor's own browser (see app.js), so the server stores nothing about scans.

// Hosts like Render choose the port and pass it in PORT. Locally it stays 3000.
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('ScamShield running on port ' + PORT));