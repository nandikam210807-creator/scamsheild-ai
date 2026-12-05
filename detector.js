// detector.js - simple rule-based scam checks (no machine learning).
// Each warning sign adds points. More points = higher risk.

const SCAM_WORDS = ['urgent', 'otp', 'lottery', 'winner', 'prize', 'kyc', 'verify',
  'blocked', 'suspended', 'click here', 'free gift', 'refund', 'password',
  'bank account', 'limited time', 'congratulations', 'claim', 'cvv'];
const URL_WORDS = ['login', 'verify', 'secure', 'update', 'bank', 'free', 'gift'];
const SHORTENERS = ['bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'is.gd', 'cutt.ly'];

// Turns a score (0-100) into a verdict word.
function getVerdict(score) {
  if (score >= 60) return 'Dangerous';
  if (score >= 30) return 'Suspicious';
  return 'Safe';
}

// Checks a text message and returns { score, verdict, reasons }.
function checkMessage(text) {
  const lower = text.toLowerCase();
  let score = 0;
  const reasons = [];

  for (const word of SCAM_WORDS) {            // +12 for every scam word found
    if (lower.includes(word)) {
      score += 12;
      reasons.push('Scam word found: "' + word + '"');
    }
  }
  if (/https?:\/\/|www\./.test(lower)) {      // messages with links are riskier
    score += 15;
    reasons.push('Contains a link');
  }
  if (/(send|pay|transfer).{0,25}(money|rs|rupees|\$)/.test(lower)) {
    score += 20;
    reasons.push('Asks you to send money');
  }
  score = Math.min(score, 100);
  return { score, verdict: getVerdict(score), reasons };
}

// Checks a URL and returns { score, verdict, reasons }.
function checkUrl(url) {
  const lower = url.trim().toLowerCase();
  const host = lower.replace(/^https?:\/\//, '').split('/')[0];
  let score = 0;
  const reasons = [];

  if (!lower.startsWith('https://')) { score += 20; reasons.push('Does not use HTTPS'); }
  if (url.length > 75) { score += 10; reasons.push('Very long URL'); }
  if (lower.includes('@')) { score += 25; reasons.push('Has "@" in the URL'); }
  if (/^\d+\.\d+\.\d+\.\d+/.test(host)) { score += 30; reasons.push('Uses an IP address instead of a domain'); }
  if ((host.match(/-/g) || []).length >= 3) { score += 15; reasons.push('Many hyphens in the domain'); }
  if (host.split('.').length > 4) { score += 15; reasons.push('Too many subdomains'); }
  if (SHORTENERS.includes(host)) { score += 20; reasons.push('Shortened link hides the real site'); }
  for (const word of URL_WORDS) {             // +8 for every suspicious word
    if (lower.includes(word)) { score += 8; reasons.push('Suspicious word: "' + word + '"'); }
  }
  score = Math.min(score, 100);
  return { score, verdict: getVerdict(score), reasons };
}

module.exports = { checkMessage, checkUrl, getVerdict };
