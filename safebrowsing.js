// safebrowsing.js - checks links against Google's list of unsafe sites (optional).
// Needs GOOGLE_SAFE_BROWSING_KEY in .env (enable "Safe Browsing API" in Google Cloud Console).

function isEnabled() {
  return Boolean(process.env.GOOGLE_SAFE_BROWSING_KEY);
}

// Pulls every http(s) link out of a piece of text.
function findUrls(text) {
  return (text.match(/https?:\/\/[^\s"'<>]+/gi) || []).slice(0, 5);
}

// Returns a list of threat names (e.g. ['SOCIAL_ENGINEERING']) or [] if the links are not listed.
async function lookup(urls) {
  if (!urls.length) return [];
  const res = await fetch('https://safebrowsing.googleapis.com/v4/threatMatches:find?key=' +
    encodeURIComponent(process.env.GOOGLE_SAFE_BROWSING_KEY), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client: { clientId: 'scamshield-ai', clientVersion: '1.0.0' },
      threatInfo: {
        threatTypes: ['MALWARE', 'SOCIAL_ENGINEERING', 'UNWANTED_SOFTWARE', 'POTENTIALLY_HARMFUL_APPLICATION'],
        platformTypes: ['ANY_PLATFORM'],
        threatEntryTypes: ['URL'],
        threatEntries: urls.map(url => ({ url }))
      }
    }),
    signal: AbortSignal.timeout(8000)
  });
  if (!res.ok) throw new Error('Safe Browsing error (' + res.status + ').');
  const data = await res.json();
  return [...new Set((data.matches || []).map(m => m.threatType))];
}

module.exports = { isEnabled, findUrls, lookup };
