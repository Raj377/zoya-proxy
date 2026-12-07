/* FILE: api/chat.js
   PURPOSE: Zoya AI Support & Smart Order Tracking (Gemini Function Calling + Roman Multi-Lang)
*/

const https = require('https');
const {
  COURIERS,
  STATUS_LABELS,
  estimateDeliveryFromRajkot,
  KNOWLEDGE_BASE
} = require('./knowledge');

// --- 1. CONFIGURATION ---
const SITE_URL = 'https://www.owaojewels.com';
const MODEL_NAME = 'gemini-2.5-flash';

// --- 2. LANGUAGE RULES (Strictly Roman A-Z Script) ---
const LANGUAGE_RULES = {
  auto: "IGNORE the language of previous messages completely. Detect the language STRICTLY from the USER'S LATEST MESSAGE ONLY (English, Hinglish, Banglish/Bengali, Gujarati, Marathi, Telugu, Tamil, Kannada, Malayalam, Punjabi) and reply ONLY in THAT SAME language using Roman (A-Z) English letters. NEVER use native scripts.",
  en: "Reply ONLY in polite, clear English.",
  hinglish: "Reply ONLY in natural Hinglish (Hindi in Roman A-Z letters). NEVER use Devanagari script.",
  banglish: "Reply ONLY in natural Banglish (Bengali in Roman A-Z letters). NEVER use Bengali script.",
  telugu: "Reply ONLY in natural Telugu written in Roman A-Z letters (Tenglish). NEVER use Telugu script.",
  gujarati: "Reply ONLY in natural Gujarati written in Roman A-Z letters (Gujlish). NEVER use Gujarati script.",
  marathi: "Reply ONLY in natural Marathi written in Roman A-Z letters. NEVER use Devanagari script.",
  tamil: "Reply ONLY in natural Tamil written in Roman A-Z letters (Tanglish). NEVER use Tamil script.",
  kannada: "Reply ONLY in natural Kannada written in Roman A-Z letters (Kanglish). NEVER use Kannada script.",
  malayalam: "Reply ONLY in natural Malayalam written in Roman A-Z letters (Manglish). NEVER use Malayalam script.",
  punjabi: "Reply ONLY in natural Punjabi written in Roman A-Z letters. NEVER use Gurmukhi script."
};

function detectRomanLangHint(msg) {
  const m = (msg || '').toLowerCase();
  const patterns = [
    { name: 'Banglish (Bengali in Roman A-Z)', re: /\b(amar|amader|apnar|apni|kothay|ache|achhe|kobe|koto|taka|geche|hoyeni|hoyeche|korbo|korben|pabo|diben|bolun|bhalo|ekhono|asheni|asbe|lagbe|hobe|jabe|dorkar|kichu|kaner)\b/g },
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
    if (hits > maxHits) { maxHits = hits; best = p.name; }
  }
  return best;
}

// --- 3. WOOCOMMERCE FETCHER (5s Timeout) ---
const wooFetch = (endpoint, ck, cs) => {
  return new Promise((resolve) => {
    if (!ck || !cs) return resolve(null);
    const auth = 'Basic ' + Buffer.from(ck + ':' + cs).toString('base64');
    const req = https.request(`${SITE_URL}/wp-json/wc/v3/${endpoint}`, {
      method: 'GET',
      headers: { 'Authorization': auth, 'Content-Type': 'application/json' },
      timeout: 5000
    }, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        try { resolve(res.statusCode === 200 ? JSON.parse(data) : null); }
        catch (e) { resolve(null); }
      });
    });
    req.on('timeout', () => { req.destroy(); resolve(null); });
    req.on('error', () => resolve(null));
    req.end();
  });
};

// --- 4. GEMINI API CALLER ---
const callGemini = (bodyObj, apiKey) => {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify(bodyObj);
    const req = https.request(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(payload)
        },
        timeout: 12000
      },
      (res) => {
        let data = '';
        res.on('data', c => data += c);
        res.on('end', () => {
          try { resolve(JSON.parse(data)); }
          catch (e) { reject(e); }
        });
      }
    );
    req.on('timeout', () => { req.destroy(); reject(new Error('Gemini timeout')); });
    req.on('error', reject);
    req.write(payload);
    req.end();
  });
};

// --- 5. ORDER INTELLIGENCE BUILDER ---
function getMeta(order, key) {
  const m = (order.meta_data || []).find(item => item.key === key);
  return m && m.value ? String(m.value).trim() : '';
}

function daysBetween(dateStr) {
  if (!dateStr) return null;
  const parsed = new Date(dateStr);
  if (isNaN(parsed.getTime())) return null;
  const diffMs = Date.now() - parsed.getTime();
  return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
}

function summarizeOrder(order) {
  const statusSlug = String(order.status || '').toLowerCase();
  const statusLabel = STATUS_LABELS[statusSlug] || order.status;

  const courierKey = getMeta(order, '_owao_courier');
  const awb = getMeta(order, '_owao_tracking_number');
  const dispatchDate = getMeta(order, '_owao_dispatch_date');
  const customUrl = getMeta(order, '_owao_custom_track_url');

  const courierInfo = COURIERS[courierKey] || null;
  const courierName = courierInfo ? courierInfo.name : (courierKey || 'Not assigned yet');
  const trackUrl = customUrl || (courierInfo ? courierInfo.url : '');

  const city = (order.shipping?.city || order.billing?.city || '').trim();
  const state = (order.shipping?.state || order.billing?.state || '').trim();
  const estimate = estimateDeliveryFromRajkot(city, state, courierKey);

  const daysSinceOrder = daysBetween(order.date_created);
  const daysSinceDispatch = dispatchDate ? daysBetween(dispatchDate) : null;

  const preDispatchStatuses = ['pending', 'on-hold', 'processing', 'packed'];
  const canCancelOrEditAddress = preDispatchStatuses.includes(statusSlug);

  let isDelayed = false;
  if (statusSlug === 'processing' || statusSlug === 'packed') {
    if (daysSinceOrder !== null && daysSinceOrder > 3) isDelayed = true;
  } else if (statusSlug === 'shipped') {
    const transitDays = daysSinceDispatch !== null ? daysSinceDispatch : Math.max(0, (daysSinceOrder || 0) - 2);
    if (transitDays > estimate.maxDays) isDelayed = true;
  }

  const showTrackBtn = Boolean(awb && trackUrl && ['shipped', 'out-for-delivery', 'completed', 'rto'].includes(statusSlug));

  return {
    summary: {
      order_id: `#${order.id}`,
      status: statusLabel,
      status_slug: statusSlug,
      order_date: (order.date_created || '').slice(0, 10),
      days_since_order: daysSinceOrder,
      total_amount: `₹${order.total}`,
      items: (order.line_items || []).map(i => `${i.name} (x${i.quantity})`).join(', '),
      destination: [city, state].filter(Boolean).join(', ') || 'India',
      courier: courierName,
      tracking_awb: awb || 'Not generated yet',
      dispatch_date: dispatchDate || 'Not set',
      days_since_dispatch: daysSinceDispatch,
      estimated_delivery: estimate.note,
      is_delayed: isDelayed,
      can_cancel_or_change_address: canCancelOrEditAddress,
      has_live_track_button: showTrackBtn
    },
    trackAction: showTrackBtn ? { awb, url: trackUrl, courier: courierName, orderId: String(order.id) } : null
  };
}

// Tool Execution: get_order_details
async function executeOrderTool(orderIdArg, userId, ck, cs) {
  const cleanId = String(orderIdArg || '').replace(/\D/g, '');

  // Case 1: Specific Order ID diya gaya hai
  if (cleanId.length >= 3) {
    const order = await wooFetch(`orders/${cleanId}`, ck, cs);
    if (!order || !order.id) {
      return {
        toolResult: {
          found: false,
          message: `Order #${cleanId} was not found. Ask customer to double-check their Order ID (example: #7614) or contact support via [WHATSAPP_BUTTON].`
        },
        trackAction: null
      };
    }
    const data = summarizeOrder(order);
    return {
      toolResult: { found: true, orders: [data.summary] },
      trackAction: data.trackAction
    };
  }

  // Case 2: Logged-in user ne bina Order ID ke poochha
  if (userId && userId !== '0') {
    const orders = await wooFetch(`orders?customer=${userId}&per_page=3&orderby=date&order=desc`, ck, cs);
    if (orders && orders.length > 0) {
      const processed = orders.map(summarizeOrder);
      return {
        toolResult: {
          found: true,
          note: "Showing customer's latest orders (most recent first). Focus primarily on the latest order unless they ask about an older one.",
          orders: processed.map(p => p.summary)
        },
        trackAction: processed[0].trackAction
      };
    }
    return {
      toolResult: {
        found: false,
        message: "No recent orders found on this logged-in account. Politely inform them and ask for their Order ID (example: #7614) in case they ordered from another number. Do NOT show [WHATSAPP_BUTTON] yet."
      },
      trackAction: null
    };
  }

  // Case 3: Guest user aur Order ID bhi nahi di
  return {
    toolResult: {
      found: false,
      message: "User is not logged in and did not provide an Order ID. Politely ask them to share their Order ID (example: #7614) or log in to My Account > Orders. Do NOT show [WHATSAPP_BUTTON]."
    },
    trackAction: null
  };
}

// --- 6. GEMINI TOOL DECLARATION ---
const ZOYA_TOOLS = [
  {
    function_declarations: [
      {
        name: "get_order_details",
        description: "Fetch live WooCommerce order status, tracking/AWB, courier, destination city/state, dispatch date, delivery estimate from Rajkot, delay status, and cancel eligibility. Call this whenever the user asks about their order, parcel, tracking, delivery status, delay, cancellation, or shares an Order ID (in ANY language).",
        parameters: {
          type: "OBJECT",
          properties: {
            order_id: {
              type: "STRING",
              description: "Digits-only Order ID if the user mentioned one (e.g. '7614'). Leave empty string '' if user did not give an Order ID."
            }
          }
        }
      }
    ]
  }
];

// --- 7. HISTORY SANITIZER ---
function buildCleanContents(rawContents) {
  if (!Array.isArray(rawContents)) return [];
  let trimmed = rawContents.slice(-10).map(m => ({
    role: m.role === 'user' ? 'user' : 'model',
    parts: [{ text: String(m.parts?.[0]?.text || '') }]
  })).filter(m => m.parts[0].text.trim().length > 0);

  while (trimmed.length > 0 && trimmed[0].role !== 'user') {
    trimmed.shift();
  }
  return trimmed;
}

// --- 8. MAIN HANDLER ---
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
    const detectedLang = langKey === 'auto' ? detectRomanLangHint(lastMessage) : null;

    const systemRule = [
      "You are Zoya, the smart, warm Help & Support assistant for OWAO JEWELS (owaojewels.com).",
      "Keep replies SHORT (2-4 crisp lines max), clear, and helpful. Use 1-2 relevant emojis (✨, 🩷, 💎).",
      "NEVER mention Email notifications — updates go on WhatsApp and My Account > Orders.",
      "WHEN ORDER DATA IS RETURNED BY TOOL:",
      "- Clearly tell the Order ID, current status, destination city/state (if relevant), and estimated delivery time from Rajkot.",
      "- If has_live_track_button is true, mention the Courier Partner & AWB number and say they can tap the Track button below.",
      "- If user asks to cancel/change address: check can_cancel_or_change_address. If TRUE, ask them to message urgently on WhatsApp with [WHATSAPP_BUTTON]. If FALSE (already Shipped/Delivered), politely refuse and do NOT append [WHATSAPP_BUTTON].",
      "- If is_delayed is true, apologize for the delay and append [WHATSAPP_BUTTON]. If NOT delayed (on-time), reassure them and do NOT append [WHATSAPP_BUTTON].",
      "STRICT WHATSAPP BUTTON RULE (CRITICAL — DO NOT SPAM):",
      "- Append [WHATSAPP_BUTTON] ONLY in these exact situations: (1) Payment failed & money deducted / risky payment block, (2) Order cancel/address change BEFORE dispatch, (3) Order genuinely delayed beyond estimate OR Delivered but not received, (4) Damaged/wrong item return or exchange help, (5) Order ID not found, (6) User explicitly asks for WhatsApp/human/agent/call.",
      "- NEVER append [WHATSAPP_BUTTON] for greetings, product browsing ('tops ache', 'earrings hai?'), normal on-time order tracking, COD, care/warranty, or post-dispatch cancel refusal.",
      "POLICY LINK RULE:",
      "- Append [POLICY_LINK] whenever discussing Return Policy, Unboxing Video rules, or Privacy Policy.",
      `LANGUAGE RULE: ${LANGUAGE_RULES[langKey]}`,
      detectedLang
        ? `STRICT OVERRIDE: The user's latest message is in ${detectedLang}. Reply ONLY in ${detectedLang} using Roman A-Z letters and ignore earlier Hindi/English turns.`
        : "",
      userName ? `[CUSTOMER NAME: ${userName}]` : "",
      `[LOGGED-IN STATUS: ${userId !== '0' ? 'Logged In' : 'Guest'}]`,
      KNOWLEDGE_BASE
    ].filter(Boolean).join('\n');

    const baseRequest = {
      system_instruction: { parts: [{ text: systemRule }] },
      tools: ZOYA_TOOLS,
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 380,
        thinkingConfig: { thinkingBudget: 0 }
      }
    };

    // Round 1: Gemini decides direct reply OR tool call
    const firstJson = await callGemini({ ...baseRequest, contents: cleanContents }, API_KEY);
    const firstCandidate = firstJson.candidates?.[0];
    const firstParts = firstCandidate?.content?.parts || [];
    const fnCallPart = firstParts.find(p => p.functionCall);

    let reply = '';
    let trackAction = null;

    if (fnCallPart && fnCallPart.functionCall.name === 'get_order_details') {
      const orderIdArg = fnCallPart.functionCall.args?.order_id || '';
      const exec = await executeOrderTool(orderIdArg, userId, ck, cs);
      trackAction = exec.trackAction;

      // Round 2: Send live WooCommerce order intelligence back to Gemini
      const secondContents = [
        ...cleanContents,
        firstCandidate.content,
        {
          role: 'user',
          parts: [{
            functionResponse: {
              name: 'get_order_details',
              response: { result: exec.toolResult }
            }
          }]
        }
      ];

      const secondJson = await callGemini({ ...baseRequest, contents: secondContents }, API_KEY);
      const secondParts = secondJson.candidates?.[0]?.content?.parts || [];
      reply = secondParts.filter(p => p.text).map(p => p.text).join('').trim();
    } else {
      reply = firstParts.filter(p => p.text).map(p => p.text).join('').trim();
    }

    if (!reply) {
      reply = "Sorry, abhi thoda technical issue aa raha hai. Please thodi der mein try karein.";
    }

    res.status(200).json({ text: reply, trackAction });

  } catch (e) {
    res.status(200).json({ text: "Connection error. Please try again.", trackAction: null });
  }
};
