// app.js - frontend logic: page switching, language toggle, scans, history.

// All translatable text lives here. Keys match the data-i18n attributes in index.html.
const T = {
  en: { tagline: 'Think Before You Click', navDashboard: 'Security Dashboard', navMessage: 'Smart Message Scan',
    navUrl: 'URL Scan', navImage: 'Screenshot OCR Scan', navHistory: 'Scan History', navHow: 'How It Works',
    total: 'Total Scans', threats: 'Threats Flagged', engine: 'Detection Engine', active: 'Rule-based: Active',
    scanBtn: 'Scan', score: 'Risk score', reasons: 'Reasons', Safe: 'Safe', Suspicious: 'Suspicious', Dangerous: 'Dangerous',
    safeRate: 'Safe Rate', avg: 'Average Risk', breakdown: 'Results', byType: 'Scans by type', recent: 'Recent scans',
    tips: 'Safety tips', sample: 'Load sample', export: 'Export CSV', clear: 'Clear history',
    tip1: 'Never share your OTP, PIN or CVV with anyone.', tip2: 'Banks never ask for passwords by SMS or call.',
    tip3: 'Check the web address before you click or log in.',
    aiTitle: 'AI explanation (Gemini)', aiOn: 'Rules + Gemini AI: Active', aiOff: 'Rules only (add GEMINI_API_KEY to enable AI)',
    navHelp: 'Scam Help', nowTitle: 'What to do now', helpOpen: 'Open Scam Help',
    doNoClick: 'Do not click or open the link. If you need to check, type the official website yourself.',
    doNoShare: 'Never share your OTP, PIN, CVV or password. Real banks never ask for them.',
    doNoPay: 'Do not send money or pay any "fee", even if the message sounds urgent or official.',
    doBank: 'Check with your bank or service using the number in its official app or on your card, not the number in the message.',
    doBlock: 'Do not reply. Block the sender and report the message (see Scam Help).',
    doLost: 'Already clicked, shared or paid? Open Scam Help and call 1930 right away.',
    privacy: 'Privacy: scans are saved only in this browser. When Gemini AI is on, the text you scan is sent to Google for analysis.',
    aiError: 'AI explanation unavailable', scanning: 'Scanning...', reading: 'Reading the image...' },
  ta: { tagline: 'கிளிக் செய்யும் முன் சிந்தியுங்கள்', navDashboard: 'பாதுகாப்பு டாஷ்போர்டு', navMessage: 'செய்தி ஸ்கேன்',
    navUrl: 'இணைப்பு ஸ்கேன்', navImage: 'ஸ்கிரீன்ஷாட் ஸ்கேன்', navHistory: 'ஸ்கேன் வரலாறு', navHow: 'எப்படி செயல்படுகிறது',
    total: 'மொத்த ஸ்கேன்கள்', threats: 'அச்சுறுத்தல்கள்', engine: 'கண்டறிதல் இயந்திரம்', active: 'விதி அடிப்படை: செயலில்',
    scanBtn: 'ஸ்கேன் செய்', score: 'அபாய மதிப்பெண்', reasons: 'காரணங்கள்', Safe: 'பாதுகாப்பானது',
    Suspicious: 'சந்தேகத்திற்குரியது', Dangerous: 'ஆபத்தானது',
    safeRate: 'பாதுகாப்பு விகிதம்', avg: 'சராசரி அபாயம்', breakdown: 'முடிவுகள்', byType: 'வகை வாரியாக',
    recent: 'சமீபத்திய ஸ்கேன்கள்', tips: 'பாதுகாப்பு குறிப்புகள்', sample: 'மாதிரி ஏற்று', export: 'CSV ஏற்றுமதி',
    clear: 'வரலாற்றை அழி', tip1: 'உங்கள் OTP, PIN அல்லது CVV-ஐ யாருடனும் பகிராதீர்கள்.',
    tip2: 'வங்கிகள் SMS அல்லது அழைப்பில் கடவுச்சொல் கேட்காது.', tip3: 'கிளிக் செய்யும் முன் இணைய முகவரியைச் சரிபார்க்கவும்.',
    aiTitle: 'AI விளக்கம் (Gemini)', aiOn: 'விதிகள் + Gemini AI: செயலில்', aiOff: 'விதிகள் மட்டும் (AI-க்கு GEMINI_API_KEY சேர்க்கவும்)',
    navHelp: 'மோசடி உதவி', nowTitle: 'இப்போது என்ன செய்ய வேண்டும்', helpOpen: 'மோசடி உதவியைத் திற',
    doNoClick: 'இணைப்பை கிளிக் செய்யவோ திறக்கவோ வேண்டாம். சரிபார்க்க வேண்டுமெனில் அதிகாரப்பூர்வ இணையதள முகவரியை நீங்களே தட்டச்சு செய்யுங்கள்.',
    doNoShare: 'உங்கள் OTP, PIN, CVV அல்லது கடவுச்சொல்லை ஒருபோதும் பகிராதீர்கள். உண்மையான வங்கிகள் இவற்றைக் கேட்காது.',
    doNoPay: 'பணம் அனுப்ப வேண்டாம்; எந்த "கட்டணமும்" செலுத்த வேண்டாம். செய்தி அவசரமாகவோ அதிகாரப்பூர்வமாகவோ தோன்றினாலும் வேண்டாம்.',
    doBank: 'செய்தியில் உள்ள எண்ணை அல்ல, உங்கள் வங்கியின் அதிகாரப்பூர்வ செயலி அல்லது கார்டில் உள்ள எண்ணைப் பயன்படுத்தி வங்கியிடம் உறுதிப்படுத்துங்கள்.',
    doBlock: 'பதிலளிக்க வேண்டாம். அனுப்பியவரை முடக்கி (block) செய்தியைப் புகாரளியுங்கள் (மோசடி உதவி பகுதியைப் பார்க்கவும்).',
    doLost: 'ஏற்கனவே கிளிக் செய்தீர்களா, பகிர்ந்தீர்களா அல்லது பணம் செலுத்தினீர்களா? மோசடி உதவி பகுதியைத் திறந்து உடனே 1930-ஐ அழையுங்கள்.',
    privacy: 'தனியுரிமை: ஸ்கேன்கள் இந்த உலாவியில் மட்டுமே சேமிக்கப்படும். Gemini AI இயக்கத்தில் இருந்தால், நீங்கள் ஸ்கேன் செய்யும் உரை பகுப்பாய்வுக்காக Google-க்கு அனுப்பப்படும்.',
    aiError: 'AI விளக்கம் கிடைக்கவில்லை', scanning: 'ஸ்கேன் செய்கிறது...', reading: 'படத்தை வாசிக்கிறது...' }
};
let lang = 'en';
let status = { gemini: false, safeBrowsing: false };   // which Google services the server has switched on
const $ = id => document.getElementById(id);

// Escapes special characters so user text can't inject HTML.
function esc(s) {
  return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

// ---- Scam Help page: what to do after a scam, how to report, how to stay safe ----
// Official Indian contacts: helpline 1930, cybercrime.gov.in, and Chakshu on sancharsaathi.gov.in.
const HELP = {
 "en": {
  "alertTitle": "Lost money to a scam? Act now.",
  "alertBody": "Call the National Cyber Crime Helpline 1930 or report at cybercrime.gov.in as fast as you can. Quick reports give the best chance of freezing the money.",
  "call": "Call 1930",
  "report": "Report online",
  "pickTitle": "What happened to you?",
  "scenarios": [
   {
    "label": "I clicked a link",
    "steps": [
     "Close the page. Do not type anything into it.",
     "If you entered a password, change it now on the real app or site, and anywhere else you used the same password.",
     "Turn on two-step verification for your email, bank and UPI apps.",
     "Scan your phone with Google Play Protect (Play Store, then your profile, then Play Protect).",
     "Watch your bank and UPI messages for strange transactions over the next few days."
    ]
   },
   {
    "label": "I shared OTP, PIN or card details",
    "steps": [
     "Call your bank now, using the number on your card or in its official app. Ask them to block your card, UPI and net banking.",
     "Change your net banking password and UPI PIN.",
     "Note every transaction you did not make: amount, time and reference number.",
     "Call 1930 or report at cybercrime.gov.in.",
     "Remember: no bank or government office will ever ask for your OTP or PIN."
    ]
   },
   {
    "label": "I sent money",
    "steps": [
     "Call 1930 immediately. Tell them the amount, the time and the account or UPI ID you paid.",
     "Call your bank and ask them to flag the transaction.",
     "Save screenshots, the transaction ID (UTR), chats and phone numbers. Do not delete anything.",
     "File a complaint at cybercrime.gov.in and keep the acknowledgement number you receive.",
     "Do not pay more to \"recover\" the money. Anyone who asks for a fee to get it back is another scammer."
    ]
   },
   {
    "label": "I installed an app or gave remote access",
    "steps": [
     "Switch on airplane mode so the scammer loses access.",
     "Uninstall the app (Settings, then Apps). Remove screen-sharing apps such as AnyDesk or TeamViewer.",
     "From another safe phone or computer, change your passwords and call your bank to block cards, UPI and net banking.",
     "If you are unsure, back up your photos and contacts and reset the phone.",
     "Report at 1930 or cybercrime.gov.in."
    ]
   },
   {
    "label": "Someone is threatening me right now",
    "steps": [
     "Stop. Hang up or stop replying. You are not in trouble.",
     "Real police or agencies never ask for money, or keep you on a video call, to \"settle\" a case. \"Digital arrest\" is a scam.",
     "Do not pay, share details or install anything. Tell a family member or a friend.",
     "Block the number and report it at 1930 or cybercrime.gov.in."
    ]
   }
  ],
  "reportTitle": "Report a scam message or call",
  "reportBody": "Use the Chakshu facility on the Sanchar Saathi portal to report suspicious calls, SMS and WhatsApp messages. It helps stop the scammer from reaching other people.",
  "reportLink": "Open Sanchar Saathi",
  "avoidTitle": "How to stay safe",
  "avoid": [
   "Pause. Scammers create urgency (\"blocked\", \"last chance\"). A real organisation will give you time.",
   "Never share OTP, PIN, CVV or passwords. Not with a bank, a courier or \"support\".",
   "Do not click links in unexpected messages. Type the official website yourself or use the official app.",
   "You never need a PIN to receive money. If an app asks for your UPI PIN to \"receive\" money, it is a scam.",
   "Do not install apps or share your screen because a stranger asks, even if they say they are from your bank.",
   "Check any phone number or link yourself, and talk to family before acting on big claims like prizes or arrests."
  ],
  "note": "Official sites: cybercrime.gov.in and sancharsaathi.gov.in. Type the address yourself instead of clicking a link from a message. Helpline details can change, so confirm on the official sites."
 },
 "ta": {
  "alertTitle": "மோசடியில் பணம் இழந்தீர்களா? உடனே செயல்படுங்கள்.",
  "alertBody": "தேசிய சைபர் குற்ற உதவி எண் 1930-ஐ அழையுங்கள் அல்லது cybercrime.gov.in-இல் புகாரளியுங்கள். விரைவாகப் புகாரளித்தால் பணத்தை முடக்க அதிக வாய்ப்பு உள்ளது.",
  "call": "1930-ஐ அழை",
  "report": "ஆன்லைனில் புகாரளி",
  "pickTitle": "உங்களுக்கு என்ன நடந்தது?",
  "scenarios": [
   {
    "label": "நான் ஒரு இணைப்பை கிளிக் செய்துவிட்டேன்",
    "steps": [
     "அந்தப் பக்கத்தை மூடுங்கள். அதில் எதையும் உள்ளிட வேண்டாம்.",
     "கடவுச்சொல்லை உள்ளிட்டிருந்தால், உண்மையான செயலி அல்லது இணையதளத்தில் உடனே மாற்றுங்கள். அதே கடவுச்சொல்லைப் பயன்படுத்திய பிற இடங்களிலும் மாற்றுங்கள்.",
     "உங்கள் மின்னஞ்சல், வங்கி, UPI செயலிகளில் இரு-படி சரிபார்ப்பை (two-step verification) இயக்குங்கள்.",
     "Google Play Protect மூலம் போனை ஸ்கேன் செய்யுங்கள் (Play Store, பிறகு உங்கள் சுயவிவரம், பிறகு Play Protect).",
     "அடுத்த சில நாட்களுக்கு வங்கி மற்றும் UPI செய்திகளில் விசித்திரமான பரிவர்த்தனைகள் உள்ளனவா எனக் கவனியுங்கள்."
    ]
   },
   {
    "label": "நான் OTP, PIN அல்லது கார்டு விவரங்களைப் பகிர்ந்துவிட்டேன்",
    "steps": [
     "உங்கள் கார்டில் அல்லது வங்கியின் அதிகாரப்பூர்வ செயலியில் உள்ள எண்ணில் உடனே வங்கியை அழையுங்கள். கார்டு, UPI, நெட் பேங்கிங்கை முடக்கச் சொல்லுங்கள்.",
     "நெட் பேங்கிங் கடவுச்சொல்லையும் UPI PIN-ஐயும் மாற்றுங்கள்.",
     "நீங்கள் செய்யாத ஒவ்வொரு பரிவர்த்தனையையும் (தொகை, நேரம், குறிப்பு எண்) குறித்து வையுங்கள்.",
     "1930-ஐ அழையுங்கள் அல்லது cybercrime.gov.in-இல் புகாரளியுங்கள்.",
     "நினைவில் கொள்ளுங்கள்: எந்த வங்கியும் அரசு அலுவலகமும் உங்கள் OTP அல்லது PIN-ஐக் கேட்காது."
    ]
   },
   {
    "label": "நான் பணம் அனுப்பிவிட்டேன்",
    "steps": [
     "உடனே 1930-ஐ அழையுங்கள். தொகை, நேரம், பணம் செலுத்திய கணக்கு அல்லது UPI ஐடி ஆகியவற்றைச் சொல்லுங்கள்.",
     "வங்கியை அழைத்து அந்தப் பரிவர்த்தனையைக் குறிக்கச் (flag) சொல்லுங்கள்.",
     "ஸ்கிரீன்ஷாட்கள், பரிவர்த்தனை ஐடி (UTR), உரையாடல்கள், தொலைபேசி எண்களைச் சேமியுங்கள். எதையும் அழிக்காதீர்கள்.",
     "cybercrime.gov.in-இல் புகாரளித்து, உங்களுக்குக் கிடைக்கும் ஒப்புகை எண்ணைப் பத்திரப்படுத்துங்கள்.",
     "பணத்தை \"மீட்க\" மேலும் பணம் செலுத்த வேண்டாம். மீட்பதற்குக் கட்டணம் கேட்பவர் இன்னொரு மோசடிக்காரர்."
    ]
   },
   {
    "label": "நான் ஒரு செயலியை நிறுவினேன் அல்லது தொலைநிலை அணுகல் கொடுத்தேன்",
    "steps": [
     "விமானப் பயன்முறையை (airplane mode) இயக்குங்கள். இதனால் மோசடிக்காரரின் அணுகல் துண்டிக்கப்படும்.",
     "செயலியை நீக்குங்கள் (Settings, பிறகு Apps). AnyDesk, TeamViewer போன்ற திரைப் பகிர்வு செயலிகளையும் நீக்குங்கள்.",
     "வேறு பாதுகாப்பான போன் அல்லது கணினியிலிருந்து கடவுச்சொற்களை மாற்றி, வங்கியை அழைத்து கார்டு, UPI, நெட் பேங்கிங்கை முடக்கச் சொல்லுங்கள்.",
     "உறுதியாகத் தெரியாவிட்டால், புகைப்படங்கள் மற்றும் தொடர்புகளை காப்புப்பிரதி எடுத்து போனை ரீசெட் செய்யுங்கள்.",
     "1930 அல்லது cybercrime.gov.in-இல் புகாரளியுங்கள்."
    ]
   },
   {
    "label": "யாரோ இப்போது என்னை மிரட்டுகிறார்கள்",
    "steps": [
     "நிறுத்துங்கள். அழைப்பைத் துண்டியுங்கள் அல்லது பதிலளிக்காதீர்கள். நீங்கள் எந்தச் சிக்கலிலும் இல்லை.",
     "உண்மையான காவல்துறை அல்லது அரசு அமைப்புகள் வழக்கைத் \"தீர்க்க\" பணம் கேட்காது; வீடியோ அழைப்பில் உங்களை வைத்திருக்காது. \"டிஜிட்டல் கைது\" என்பது மோசடி.",
     "பணம் செலுத்தவோ, விவரங்களைப் பகிரவோ, எதையும் நிறுவவோ வேண்டாம். குடும்பத்தினர் அல்லது நண்பரிடம் சொல்லுங்கள்.",
     "அந்த எண்ணை முடக்கி (block), 1930 அல்லது cybercrime.gov.in-இல் புகாரளியுங்கள்."
    ]
   }
  ],
  "reportTitle": "மோசடி செய்தி அல்லது அழைப்பைப் புகாரளியுங்கள்",
  "reportBody": "சந்தேகத்திற்குரிய அழைப்புகள், SMS மற்றும் WhatsApp செய்திகளைப் புகாரளிக்க சஞ்சார் சாத்தி இணையதளத்தில் உள்ள சக்ஷு (Chakshu) வசதியைப் பயன்படுத்துங்கள். இது மோசடிக்காரர் மற்றவர்களை அடைவதைத் தடுக்க உதவும்.",
  "reportLink": "சஞ்சார் சாத்தியைத் திற",
  "avoidTitle": "பாதுகாப்பாக இருப்பது எப்படி",
  "avoid": [
   "சற்று நிறுத்துங்கள். மோசடிக்காரர்கள் அவசரத்தை உருவாக்குவார்கள் (\"முடக்கப்பட்டது\", \"கடைசி வாய்ப்பு\"). உண்மையான நிறுவனம் உங்களுக்கு நேரம் தரும்.",
   "OTP, PIN, CVV, கடவுச்சொற்களை யாரிடமும் பகிராதீர்கள். வங்கி, கூரியர் அல்லது \"சப்போர்ட்\" என்று சொல்பவர்களிடமும் வேண்டாம்.",
   "எதிர்பாராத செய்திகளில் உள்ள இணைப்புகளை கிளிக் செய்யாதீர்கள். அதிகாரப்பூர்வ இணையதளத்தை நீங்களே தட்டச்சு செய்யுங்கள் அல்லது அதிகாரப்பூர்வ செயலியைப் பயன்படுத்துங்கள்.",
   "பணம் பெற PIN உள்ளிட வேண்டியதில்லை. பணத்தைப் \"பெற\" UPI PIN கேட்டால் அது மோசடி.",
   "அறியாதவர் கேட்டாலும் செயலிகளை நிறுவவோ திரையைப் பகிரவோ வேண்டாம். வங்கியிலிருந்து என்று சொன்னாலும் வேண்டாம்.",
   "எந்த தொலைபேசி எண் அல்லது இணைப்பையும் நீங்களே சரிபாருங்கள். பரிசு, கைது போன்ற பெரிய கூற்றுகளின்படி செயல்படும் முன் குடும்பத்தினரிடம் பேசுங்கள்."
  ],
  "note": "அதிகாரப்பூர்வ தளங்கள்: cybercrime.gov.in மற்றும் sancharsaathi.gov.in. செய்தியில் வரும் இணைப்பை கிளிக் செய்யாமல் முகவரியை நீங்களே தட்டச்சு செய்யுங்கள். உதவி எண் விவரங்கள் மாறக்கூடும்; அதிகாரப்பூர்வ தளங்களில் உறுதிசெய்யுங்கள்."
 }
};
let helpPick = 0;   // which "what happened" tab is open

// Draws the whole Scam Help page in the current language.
function renderHelp() {
  const h = HELP[lang];
  const tabs = h.scenarios.map((sc, i) => '<button class="tab' + (i === helpPick ? ' on' : '') +
    '" onclick="pickHelp(' + i + ')">' + esc(sc.label) + '</button>').join('');
  const steps = h.scenarios[helpPick].steps.map(x => '<li>' + esc(x) + '</li>').join('');
  const tips = h.avoid.map(x => '<div class="tip">' + esc(x) + '</div>').join('');
  $('helpBody').innerHTML =
    '<div class="alertbox"><h3>' + esc(h.alertTitle) + '</h3><p>' + esc(h.alertBody) + '</p>' +
    '<a class="btn call" href="tel:1930">📞 ' + esc(h.call) + '</a>' +
    '<a class="btn ghost" href="https://cybercrime.gov.in" target="_blank" rel="noopener">🌐 ' + esc(h.report) + ' (cybercrime.gov.in)</a></div>' +
    '<div class="panel"><h3>' + esc(h.pickTitle) + '</h3><div class="tabs">' + tabs + '</div><ol class="steps">' + steps + '</ol></div>' +
    '<div class="panel"><h3>' + esc(h.reportTitle) + '</h3><p>' + esc(h.reportBody) + '</p>' +
    '<a class="btn ghost" href="https://sancharsaathi.gov.in/sfc" target="_blank" rel="noopener">🛰️ ' + esc(h.reportLink) + '</a></div>' +
    '<div class="panel"><h3>' + esc(h.avoidTitle) + '</h3><div class="tipgrid">' + tips + '</div></div>' +
    '<p class="note">' + esc(h.note) + '</p>';
}

// Opens one "what happened" tab.
function pickHelp(i) { helpPick = i; renderHelp(); }

// Picks safety actions that match the warning signs found in a scan (Suspicious or Dangerous only).
function whatToDo(r) {
  if (r.verdict === 'Safe') return '';
  const t = T[lang], why = r.reasons.join(' ').toLowerCase(), list = [];
  if (/link|url|http|shorten|ip address|subdomain|hyphen|@/.test(why)) list.push(t.doNoClick);
  if (/otp|cvv|password|pin/.test(why)) list.push(t.doNoShare);
  if (/money|pay|refund|lottery|prize|winner|claim|gift/.test(why)) list.push(t.doNoPay);
  if (/kyc|bank|blocked|suspended|account/.test(why)) list.push(t.doBank);
  list.push(t.doBlock, t.doLost);
  return '<div class="todo"><b>' + t.nowTitle + '</b><ul>' + list.map(x => '<li>' + esc(x) + '</li>').join('') +
    '</ul><button onclick="showPage(\'help\')">' + t.helpOpen + '</button></div>';
}

// Switches the whole page between English and Tamil.
function setLang(l) {
  lang = l;
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = T[l][el.dataset.i18n]; });
  $('langBtn').textContent = l === 'en' ? 'தமிழ்' : 'English';
  showEngine();
  renderHelp();
  loadStats();
}

// Called by the language button. (Done here because inside an inline onclick, `lang` would mean the button's own lang attribute.)
function toggleLang() { setLang(lang === 'en' ? 'ta' : 'en'); }

// Shows one page and hides the others; refreshes data when needed.
function showPage(name) {
  document.querySelectorAll('.page').forEach(p => p.classList.toggle('active', p.id === name));
  document.querySelectorAll('aside button[data-page]').forEach(b => b.classList.toggle('active', b.dataset.page === name));
  if (name === 'dashboard') loadStats();
  if (name === 'history') loadHistory();
}

// Shows which engine is running (rules only, or rules + Gemini) on the dashboard.
function showEngine() {
  const el = $('engineStatus');
  el.textContent = (status.gemini ? '✨ ' + T[lang].aiOn : T[lang].aiOff) + (status.safeBrowsing ? '  |  Safe Browsing: Active' : '');
}

// Draws the verdict, score, reasons and the Gemini explanation inside a result box.
function showResult(boxId, r) {
  const box = $(boxId);
  box.className = 'result ' + r.verdict.toLowerCase();
  const items = r.reasons.map(x => '<li>' + esc(x) + '</li>').join('') || '<li>No warning signs found</li>';
  let ai = '';
  if (r.ai && r.ai.status === 'ok') ai = '<div class="aibox"><b>✨ ' + T[lang].aiTitle + '</b><p>' + esc(r.ai.explanation) + '</p></div>';
  if (r.ai && r.ai.status === 'error') ai = '<div class="aibox err"><b>' + T[lang].aiError + '</b><p>' + esc(r.ai.note) + '</p></div>';
  box.innerHTML = '<h3>' + T[lang][r.verdict] + '</h3><p>' + T[lang].score + ': ' + r.score +
    '/100</p><div class="meter"><i style="width:' + r.score + '%"></i></div>' + ai + '<b>' + T[lang].reasons + ':</b><ul>' + items + '</ul>' + whatToDo(r);
}

// ---- History is kept in THIS browser only (localStorage), never on the server ----
const STORE_KEY = 'scamshield-history';

// Reads the saved scans (empty list if none or if the browser blocks storage).
function readHistory() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY) || '[]'); } catch (e) { return []; }
}

// Saves one scan at the top of the list (keeps the latest 100).
function saveScan(type, input, result) {
  const h = readHistory();
  h.unshift({ type, input: String(input).slice(0, 200), score: result.score,
    verdict: result.verdict, time: new Date().toLocaleString() });
  try { localStorage.setItem(STORE_KEY, JSON.stringify(h.slice(0, 100))); } catch (e) { /* storage full or blocked */ }
}

// Sends data to the server and shows the answer. Sends the chosen language so Gemini replies in it.
async function scan(endpoint, body, boxId) {
  const box = $(boxId);
  box.className = 'result safe';
  box.innerHTML = '<p>' + T[lang].scanning + '</p>';          // Gemini can take a few seconds
  try {
    const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...body, lang }) });
    const data = await res.json();
    if (!res.ok) { box.className = 'result'; alert(data.error); return null; }
    showResult(boxId, data);
    const type = endpoint.endsWith('/url') ? 'URL' : endpoint.endsWith('/image') ? 'Screenshot' : (body.type || 'Message');
    saveScan(type, endpoint.endsWith('/url') ? body.url : endpoint.endsWith('/image') ? data.text : body.text, data);
    return data;
  } catch (err) {
    box.className = 'result';
    alert('Could not reach the server.');
    return null;
  }
}

// Reads a file as base64 text (without the "data:...;base64," prefix).
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(',')[1]);
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

// Reads text from an uploaded image, then scans it.
// With a Gemini key: Gemini reads the image (works for Tamil too). Otherwise: Tesseract.js in the browser.
async function scanImage() {
  const file = $('imgInput').files[0];
  if (!file) { alert('Please choose an image first.'); return; }
  $('ocrText').textContent = T[lang].reading;
  if (status.gemini && file.size < 5 * 1024 * 1024) {
    const data = await scan('/api/scan/image', { image: await fileToBase64(file), mimeType: file.type }, 'imgResult');
    if (data) { $('ocrText').textContent = data.text; return; }
    $('ocrText').textContent = T[lang].reading + ' (basic OCR: Gemini could not read the image)';   // fall back to Tesseract below
  }
  const result = await Tesseract.recognize(file, 'eng');       // OCR runs in the browser
  $('ocrText').textContent = result.data.text;
  scan('/api/scan/message', { text: result.data.text, type: 'Screenshot' }, 'imgResult');
}

// Sample inputs for quick demos.
const SAMPLES = { msg: 'Urgent! Your KYC is blocked. Click here to verify: http://bit.ly/x1',
  url: 'http://192.168.1.5/secure-login/verify' };

// Puts a sample text into an input box.
function loadSample(id, key) { $(id).value = SAMPLES[key]; }

// Fills the dashboard: cards, donut chart, bars, recent scans.
async function loadStats() {
  const h = readHistory();                                          // stats are worked out from this browser's history
  const count = v => h.filter(x => x.verdict === v).length;
  const byType = { Message: 0, URL: 0, Screenshot: 0 };
  h.forEach(x => { byType[x.type] = (byType[x.type] || 0) + 1; });
  const s = { total: h.length, threats: h.length - count('Safe'), safe: count('Safe'), suspicious: count('Suspicious'),
    dangerous: count('Dangerous'), avg: h.length ? Math.round(h.reduce((t, x) => t + x.score, 0) / h.length) : 0,
    byType, recent: h.slice(0, 5) };
  $('statTotal').textContent = s.total;
  $('statThreats').textContent = s.threats;
  $('statRate').textContent = s.total ? Math.round(s.safe / s.total * 100) + '%' : '-';
  $('statAvg').textContent = s.avg;
  const a = s.total ? s.safe / s.total * 100 : 0;                 // end of green slice (%)
  const b = s.total ? a + s.suspicious / s.total * 100 : 0;       // end of yellow slice (%)
  $('donut').style.background = s.total ? 'conic-gradient(var(--safe) 0 ' + a + '%, var(--warn) ' + a + '% ' + b +
    '%, var(--bad) ' + b + '% 100%)' : 'var(--line)';
  $('donutNum').textContent = s.total;
  $('legend').innerHTML = ['Safe', 'Suspicious', 'Dangerous'].map(k =>
    '<li class="' + k.toLowerCase() + '"><i></i>' + T[lang][k] + ': ' + s[k.toLowerCase()] + '</li>').join('');
  const max = Math.max(1, ...Object.values(s.byType));
  $('typeBars').innerHTML = Object.entries(s.byType).map(([k, v]) =>
    '<div class="bar"><span>' + esc(k) + '</span><div><i style="width:' + v / max * 100 + '%"></i></div><b>' + v + '</b></div>').join('');
  $('recent').innerHTML = s.recent.map(h => '<li><span class="dot ' + h.verdict.toLowerCase() + '"></span>' +
    esc(h.type) + ': ' + esc(h.input.slice(0, 35)) + '<b>' + h.score + '</b></li>').join('') || '<li>No scans yet</li>';
}

let allHistory = [];   // all scans, kept in memory so search/filter are instant

// Loads history from this browser, then draws it.
function loadHistory() {
  allHistory = readHistory();
  drawHistory();
}

// Draws the history table using the search box and verdict filter.
function drawHistory() {
  const q = $('search').value.toLowerCase(), v = $('filter').value;
  const rows = allHistory.filter(h => (v === 'all' || h.verdict === v) && h.input.toLowerCase().includes(q));
  $('historyBody').innerHTML = rows.map(h => '<tr><td>' + esc(h.time) + '</td><td>' + esc(h.type) + '</td><td>' +
    esc(h.input) + '</td><td>' + h.score + '</td><td>' + esc(h.verdict) + '</td></tr>').join('');
}

// Deletes all history after asking for confirmation.
async function clearHistory() {
  if (!confirm('Delete all scan history?')) return;
  try { localStorage.removeItem(STORE_KEY); } catch (e) { /* ignore */ }
  loadHistory();
}

// Downloads the history as a CSV file (opens in Excel).
function exportCsv() {
  const cell = x => '"' + String(x).replace(/"/g, '""') + '"';
  const lines = ['Time,Type,Input,Score,Verdict'].concat(
    allHistory.map(h => [h.time, h.type, h.input, h.score, h.verdict].map(cell).join(',')));
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' }));
  a.download = 'scamshield-history.csv';
  a.click();
}

// Ask the server which Google services are on, then fill all text and load the dashboard.
fetch('/api/status').then(r => r.json()).then(s => { status = s; }).catch(() => {}).finally(() => setLang('en'));