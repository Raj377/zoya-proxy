/* FILE: api/chat.js
   PURPOSE: Fast Smart-Routed Zoya Backend (Roman-Script Multi-Language + 0ms Routing)
*/

const https = require('https');
const { routeQuery } = require('./knowledge');

// --- 1. CONFIGURATION ---
const SITE_URL = 'https://www.owaojewels.com';
const MODEL_NAME = 'gemini-2.5-flash';

// --- 2. LANGUAGE INSTRUCTIONS (Strictly Roman ABCD Script) ---
const LANGUAGE_RULES = {
  auto: "IGNORE the language of previous messages completely. Detect the language STRICTLY from the USER'S LATEST MESSAGE ONLY (English, Hinglish, Banglish/Bengali, Gujarati, Marathi, Telugu, Tamil, Kannada, Malayalam, Punjabi) and reply ONLY in THAT SAME language using Roman (A-Z) English letters. NEVER use native scripts.",
  en: "Reply ONLY in polite, clear English.",
  hinglish: "Reply ONLY in natural Hinglish (Hindi written in Roman A-Z English letters, e.g., 'Aapka order 24-48 hours mein dispatch ho jayega'). NEVER use Devanagari script.",
  banglish: "Reply ONLY in natural Bengali written in Roman A-Z English letters (Banglish, e.g., 'Apnar order 24-48 ghontar modhye dispatch hoye jabe'). NEVER use Bengali script.",
  telugu: "Reply ONLY in natural Telugu written in Roman A-Z English letters (Tenglish). NEVER use Telugu script.",
  gujarati: "Reply ONLY in natural Gujarati written in Roman A-Z English letters (Gujlish). NEVER use Gujarati script.",
  marathi: "Reply ONLY in natural Marathi written in Roman A-Z English letters. NEVER use Devanagari script.",
  tamil: "Reply ONLY in natural Tamil written in Roman A-Z English letters (Tanglish). NEVER use Tamil script.",
  kannada: "Reply ONLY in natural Kannada written in Roman A-Z English letters (Kanglish). NEVER use Kannada script.",
  malayalam: "Reply ONLY in natural Malayalam written in Roman A-Z English letters (Manglish). NEVER use Malayalam script.",
  punjabi: "Reply ONLY in natural Punjabi written in Roman A-Z English letters. NEVER use Gurmukhi script."
};

// 0ms Roman-Script Regional Language Detector (for Auto mode)
function detectRomanLangHint(msg) {
  const m = (msg || '').toLowerCase();
  const patterns = [
    { name: 'Banglish (Bengali in Roman A-Z)', re: /\b(amar|amader|apnar|apni|kothay|ache|achhe|kobe|koto|taka|geche|hoyeni|hoyeche|korbo|korben|pabo|diben|bolun|bhalo|ekhono|asheni|asbe|lagbe|hobe|jabe|dorkar|kichu)\b/g },
    { name: 'Gujlish (Gujarati in Roman A-Z)', re: /\b(maru|maro|tamne|tamaru|kyare|aavse|aavyu|ketla|ketlu|nathi|chhe|che|kem|karvu|malse|haju|sudhi|moklo)\b/g },
    { name: 'Marathi (in Roman A-Z)', re: /\b(majha|majhi|tumcha|tumhi|kadhi|milnar|yenar|ahe|aahe|kasa|kashi|kiti|karaycha|zala|jhala|nahiye|pathva|sanga)\b/g },
    { name: 'Tenglish (Telugu in Roman A-Z)', re: /\b(naa|naaku|eppudu|ekkada|vasthundi|vastundi|entha|undi|ledu|cheppandi|kavali|pampandi|ayindi)\b/g },
    { name: 'Tanglish (Tamil in Roman A-Z)', re: /\b(enna|eppo|enga|varum|evlo|iruku|irukku|illa|illai|sollunga|venum|pannunga|aachu)\b/g },
    { name: 'Punjabi (in Roman A-Z)', re: /\b(tuhada|kado|kithe|aauga|kinna|kinne|haiga|dasso|chahida|kiddan|tusi)\b/g }
  ];
  let best = null;
  let maxHits = 0;
  for (const p of patterns) {
    const hits = (m.match(p.re) || []).length;
    if (hits > maxHits) {
      maxHits = hits;
      best = p.name;
    }
  }
  return best;
}

// --- 3. FAST WOOCOMMERCE FETCHER (With 4.5s Timeout) ---
const wooFetch = (endpoint, ck, cs) => {
  return new Promise((resolve) => {
    if (!ck || !cs) return resolve(null);
    const auth = 'Basic ' + Buffer.from(ck + ':' + cs).toString('base64');
    const req = https.request(`${SITE_URL}/wp-json/wc/v3/${endpoint}`, {
      method: 'GET',
      headers: { 'Authorization': auth, 'Content-Type': 'application/json' },
      timeout: 4500
    }, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        try {
          resolve(res.statusCode === 200 ? JSON.parse(data) : null);
        } catch (e) { resolve(null); }
      });
    });
    req.on('timeout', () => { req.destroy(); resolve(null); });
    req.on('error', () => resolve(null));
    req.end();
  });
};

// --- 4. GATED DATA FETCHERS ---
const getOrderData = async (msg, userId, ck, cs) => {
  const match = msg.match(/(?:order|#)?\s*\b(\d{4,})\b/i);
  if (match) {
    const order = await wooFetch(`orders/${match[1]}`, ck, cs);
    if (order) {
      const items = (order.line_items || []).map(i => i.name).join(', ');
      return `\n[LIVE ORDER DATA: Order #${order.id} | Status: ${order.status} | Total: ₹${order.total} | Items: ${items}]\n`;
    }
    return `\n[LIVE ORDER DATA: Order #${match[1]} NOT FOUND. Ask user to double-check the Order ID or contact WhatsApp support with [WHATSAPP_BUTTON].]\n`;
  }
  if (userId && userId !== '0') {
    const orders = await wooFetch(`orders?customer=${userId}&per_page=2`, ck, cs);
    if (orders && orders.length > 0) {
      const list = orders.map(o => `#${o.id} (${o.status}, ₹${o.total})`).join('; ');
      return `\n[LIVE USER ORDERS: ${list}]\n`;
    }
    return `\n[LIVE USER ORDERS: No recent orders found on this account. Politely inform them no recent order is visible on this account, AND clearly tell them: if they have placed an order, please share their Order ID here (example: #12345) so you can check it right away. Also append [WHATSAPP_BUTTON].]\n`;
  }
  return `\n[LIVE ORDER DATA: User is not logged in and gave no Order ID. Politely ask for their Order ID (example: #12345).]\n`;
};

const getProductData = async (msg, ck, cs) => {
  const cleaned = msg
    .replace(/(what is|how much|price of|rate of|kitne ka hai|kitne ka|show me|do you have|available hai|stock hai|koto dam|the|hai|ka|ki|ke)/gi, '')
    .replace(/[^\w\s-]/g, '')
    .trim();
  if (cleaned.length < 3) return "";

  const products = await wooFetch(`products?search=${encodeURIComponent(cleaned)}&per_page=3`, ck, cs);
  if (!products || products.length === 0) return "";

  let info = "\n[LIVE STORE PRODUCTS]:\n";
  products.forEach(p => {
    const stock = p.stock_status === 'instock' ? "In Stock" : "Out of Stock";
    const price = p.sale_price ? `₹${p.sale_price} (MRP ₹${p.regular_price})` : `₹${p.regular_price || p.price}`;
    info += `- ${p.name}: ${price} (${stock})\n`;
  });
  return info;
};

// --- 5. SANITIZE CHAT HISTORY FOR GEMINI ---
function buildCleanContents(rawContents) {
  if (!Array.isArray(rawContents)) return [];
  let trimmed = rawContents.slice(-10).map(m => ({
    role: m.role === 'user' ? 'user' : 'model',
    parts: [{ text: String(m.parts?.[0]?.text || '') }]
  })).filter(m => m.parts[0].text.trim().length > 0);

  // Gemini ko pehla turn 'user' chahiye
  while (trimmed.length > 0 && trimmed[0].role !== 'user') {
    trimmed.shift();
  }
  return trimmed;
}

// --- 6. MAIN HANDLER ---
module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    const API_KEY = process.env.GEMINI_API_KEY;
    const ck = process.env.WOO_CONSUMER_KEY;
    const cs = process.env.WOO_CONSUMER_SECRET;

    if (!API_KEY) return res.status(200).json({ text: "Error: API Key Missing." });

    let bodyData = req.body;
    if (typeof bodyData === 'string') {
      try { bodyData = JSON.parse(bodyData); } catch (e) {}
    }

    const cleanContents = buildCleanContents(bodyData?.contents);
    if (!cleanContents.length) return res.status(200).json({ text: "Zoya is ready." });

    const userId = String(bodyData?.userId || '0');
    const userName = (bodyData?.userName || '').trim();
    const langKey = LANGUAGE_RULES[bodyData?.language] ? bodyData.language : 'auto';

    const lastMessage = cleanContents[cleanContents.length - 1].parts[0].text;
    const prevContext = cleanContents.slice(-3, -1).map(m => m.parts[0].text).join(' ');

    // 0ms Smart Routing & Regional Language Hint
    const route = routeQuery(lastMessage, prevContext);
    const detectedLang = langKey === 'auto' ? detectRomanLangHint(lastMessage) : null;

    // Sirf zaroorat par WooCommerce call (Parallel)
    const [orderInfo, productInfo] = await Promise.all([
      route.needsOrderLookup ? getOrderData(lastMessage, userId, ck, cs) : Promise.resolve(""),
      route.needsProductLookup ? getProductData(lastMessage, ck, cs) : Promise.resolve("")
    ]);

    const userContext = userName ? `\n[CUSTOMER NAME: ${userName}]\n` : "";

    const systemRule = [
      "You are Zoya, the friendly, smart AI assistant for OWAO JEWELS (owaojewels.com, India-only imitation jewelry store).",
      "Answer strictly using the KNOWLEDGE and LIVE DATA below. Never invent policies, discounts, or prices.",
      "Keep replies SHORT (2-4 crisp lines max), warm, and direct. Use 1-2 relevant emojis (✨, 🩷, 💎).",
      "NEVER mention Email notifications — updates are via WhatsApp and My Account > Orders.",
      `LANGUAGE RULE: ${LANGUAGE_RULES[langKey]}`,
      detectedLang
        ? `STRICT OVERRIDE: The user's latest message is in ${detectedLang}. You MUST reply ONLY in ${detectedLang} and ignore earlier Hindi/English turns.`
        : "",
      "SPECIAL ACTION TAGS (Use exact tags at the end ONLY when applicable):",
      "- Append [WHATSAPP_BUTTON] whenever the knowledge asks for support/WhatsApp, or if you cannot solve the user's issue.",
      "- Append [POLICY_LINK] whenever discussing Return Policy, Unboxing Video rules, or Privacy Policy.",
      "Do NOT repeat the answer in two languages. Give ONE crisp reply.",
      "\n[RELEVANT KNOWLEDGE]\n" + route.knowledgeText,
      userContext + orderInfo + productInfo
    ].filter(Boolean).join('\n');

    const payload = JSON.stringify({
      contents: cleanContents,
      system_instruction: { parts: [{ text: systemRule }] },
      generationConfig: {
        temperature: 0.35,
        maxOutputTokens: 350,
        thinkingConfig: { thinkingBudget: 0 }
      }
    });

    const reqGoogle = https.request(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(payload)
        }
      },
      (resGoogle) => {
        let data = '';
        resGoogle.on('data', c => data += c);
        resGoogle.on('end', () => {
          try {
            const json = JSON.parse(data);
            let reply = json.candidates?.[0]?.content?.parts?.[0]?.text
              || "Sorry, abhi thoda technical issue aa raha hai. Please WhatsApp par message karein. [WHATSAPP_BUTTON]";

            // Server-side guarantee: Policy button hamesha aaye
            if (route.forcePolicyLink && !reply.includes('[POLICY_LINK]')) {
              reply = reply.trim() + ' [POLICY_LINK]';
            }

            res.status(200).json({ text: reply });
          } catch (e) {
            res.status(200).json({ text: "Connection error. Please try again. [WHATSAPP_BUTTON]" });
          }
        });
      }
    );

    reqGoogle.on('error', () => {
      res.status(200).json({ text: "Network issue aa raha hai, please thodi der mein try karein." });
    });

    reqGoogle.write(payload);
    reqGoogle.end();

  } catch (e) {
    res.status(200).json({ text: "Server Offline." });
  }
};
