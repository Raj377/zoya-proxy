/* FILE: api/knowledge.js
   PURPOSE: 25 Micro-Parts Brain + 0ms Smart Section Router for Zoya
*/

const MICRO_KNOWLEDGE = {
  // --- DELIVERY SECTION (6 Parts) ---
  delivery_time: {
    keywords: ['delivery time', 'kitne din', 'kab aayega', 'kab milega', 'days', 'dtdc', 'india post', 'professional courier', 'shipping time', 'courier', 'deliver', 'time lagega'],
    text: `DELIVERY TIME: Depends on courier partner. DTDC Courier: 6-9 business days. Professional Courier: 6-9 business days. India Post: 9-15 business days. Customer gets updates on WhatsApp and can also check status in My Account > Orders.`
  },
  tracking: {
    keywords: ['track', 'tracking', 'kahan pahuncha', 'kaha tak', 'status', 'order status', 'where is my order', 'awb', 'parcel status', 'mera order'],
    text: `TRACKING DETAILS: Ask customer to share their Order ID (example: #13035) or check live status directly in My Account > Orders. Updates are also shared on WhatsApp.`
  },
  processing_dispatch: {
    keywords: ['dispatch', 'process', 'processing', 'pack', 'packing', 'ship kab', 'kab niklega', 'shipped'],
    text: `PROCESSING & DISPATCH: Orders are processed and packed within 24-48 hours and dispatched quickly via DTDC, India Post, or Professional Courier.`
  },
  post_dispatch_rules: {
    keywords: ['cancel', 'cancellation', 'address change', 'change address', 'edit address', 'galat address', 'replace', 'replacement', 'dispatch ke baad'],
    text: `POST-DISPATCH RULES: Once the parcel is dispatched, order cancellation is NOT possible, address change is NOT allowed, and product replacement is NOT possible. If they need urgent help BEFORE dispatch, tell them to contact support and append [WHATSAPP_BUTTON].`
  },
  delivery_delay: {
    keywords: ['delay', 'late', 'abhi tak nahi aaya', 'nahi mila', 'bahut din', 'slow', 'pending', 'stuck', 'ruka hua'],
    text: `DELIVERY DELAY: Minor delays can happen due to logistics, weather, or holidays. Ask them to allow 2-3 extra days. If it exceeds that, tell them to contact support and append [WHATSAPP_BUTTON].`
  },
  delivery_issue: {
    keywords: ['delivered but not received', 'delivered dikha raha', 'mila nahi', 'not received', 'missing parcel', 'fake delivery', 'wrong delivery'],
    text: `DELIVERED BUT NOT RECEIVED: Ask customer to: 1) Check with neighbor/security, 2) Verify address details, 3) Contact support with Order ID & Tracking No. Always append [WHATSAPP_BUTTON].`
  },

  // --- PAYMENT SECTION (4 Parts) ---
  pay_methods: {
    keywords: ['payment method', 'pay kaise', 'upi', 'gpay', 'phonepe', 'paytm', 'card', 'debit', 'credit', 'net banking', 'wallet', 'online payment', 'secure'],
    text: `PAYMENT METHODS: All major online payments accepted — UPI (Google Pay, PhonePe, Paytm), Debit/Credit Cards (Visa, MasterCard, RuPay), Net Banking & Wallets. 100% secure and encrypted.`
  },
  pay_issue: {
    keywords: ['payment failed', 'transaction failed', 'paisa kat', 'paise kat', 'deducted', 'amount cut', 'money debited', 'order nahi hua', 'payment issue', 'taka kete'],
    text: `PAYMENT FAILED / DEDUCTED: Reassure them not to worry. If money is deducted on a failed transaction, it is automatically refunded to their bank within 5-7 working days. If still not received, ask them to send a screenshot on WhatsApp and append [WHATSAPP_BUTTON].`
  },
  pay_cod: {
    keywords: ['cod', 'cash on delivery', 'cash', 'ghar par paisa', 'delivery pe paisa', 'pay on delivery'],
    text: `CASH ON DELIVERY (COD): Currently unavailable. Online payments help keep prices affordable and ensure fast, secure processing.`
  },
  pay_risky: {
    keywords: ['risky', 'blocked', 'payment block', 'declined', 'gateway block', 'razorpay error', 'fail ho raha'],
    text: `RISKY TRANSACTION BLOCKED: Payment gateway may block risky transactions. Suggest retrying with UPI (recommended) or using another card/wallet. For immediate help, append [WHATSAPP_BUTTON].`
  },

  // --- WARRANTY & CARE SECTION (7 Parts) ---
  warranty_guarantee: {
    keywords: ['warranty', 'guarantee', 'garanti', 'kitna chalega', 'life', 'lifespan', 'last long', 'kitne mahine', 'months'],
    text: `WARRANTY / GUARANTEE: Products do NOT include warranty or guarantee. However, jewelry is crafted to maintain its color and shine for approx. 3-6 months depending on usage and proper care.`
  },
  waterproof: {
    keywords: ['waterproof', 'water', 'paani', 'pani', 'nahana', 'bath', 'shower', 'swim', 'splash', 'wet', 'bheeg'],
    text: `WATERPROOF / DAILY WEAR: Jewelry is Daily Wear Safe and splash resistant. Avoid full submersion in water and avoid hot water or steam.`
  },
  color_fading: {
    keywords: ['fade', 'fading', 'kala', 'kaala', 'black', 'rang', 'colour', 'color utar', 'polish', 'shine', 'tarnish', 'dull'],
    text: `COLOR FADING & LIFESPAN: Expected color life is 3-6 months with good care. To prevent fading: avoid direct perfume, sweat, and chemicals; wipe gently with a soft cloth after every use; store in an air-tight pouch or box.`
  },
  care_instructions: {
    keywords: ['care', 'kaise rakhe', 'maintain', 'clean', 'saaf', 'perfume', 'gym', 'workout', 'sleep', 'sona', 'pouch', 'store'],
    text: `JEWELRY CARE: 1) Avoid direct contact with perfume, 2) Remove before workout/gym, 3) Clean & polish with soft cloth, 4) Remove before sleeping, 5) Store in closed box or zip pouch when not in use. Made for daily wear.`
  },
  skin_safe: {
    keywords: ['skin', 'allergy', 'allergic', 'khujli', 'rash', 'sensitive', 'hypoallergenic', 'irritation', 'safe'],
    text: `SKIN SAFETY: All products are Hypoallergenic, skin-safe, and comfortable for daily wear.`
  },
  material_plating: {
    keywords: ['material', 'metal', 'brass', 'gold', 'plating', 'plated', 'micro gold', 'kya bana', 'kis cheez', 'real gold', 'imitation'],
    text: `MATERIAL & PLATING: Made with High-Quality Brass and Premium Micro-Gold Plating for a classy, long-lasting finish.`
  },
  stone_quality: {
    keywords: ['stone', 'stones', 'nug', 'diamond', 'ad stone', 'kundan', 'quality', 'crystal', 'chamak'],
    text: `STONE QUALITY: Uses AAA+ Premium Stones for high shine and durability.`
  },

  // --- RETURN, REFUND & POLICY SECTION (8 Parts) ---
  return_policy: {
    keywords: ['return', 'wapas', 'vapas', 'damage', 'damaged', 'broken', 'toota', 'tuta', 'wrong item', 'galat product', 'galat saman', 'defective', 'return policy'],
    text: `RETURN POLICY: Returns are ONLY accepted for damaged or wrong items. Must be returned via nearest India Post office in original packaging and condition. A clear 360-degree unboxing video is strictly mandatory. Always append [POLICY_LINK].`
  },
  unboxing_video: {
    keywords: ['unboxing', 'video', 'proof', '360', 'bina video', 'without video'],
    text: `UNBOXING VIDEO RULE: A clear 360-degree unboxing video is strictly mandatory for all return, damage, or wrong-item claims. Without it, the request may not be accepted. Always append [POLICY_LINK].`
  },
  undelivered_address: {
    keywords: ['undelivered', 'return to origin', 'rto', 'wapas chala gaya', 'unavailable', 'ghar pe nahi', 'reship', 'redelivery', 'dobara bhejo'],
    text: `UNDELIVERED / WRONG ADDRESS: If parcel is undelivered due to incorrect address or unavailability, wait until it returns to us. Re-delivery is possible, but courier & repacking charges will apply for reshipping.`
  },
  exchange_policy: {
    keywords: ['exchange', 'badalna', 'change product', 'dusra design', 'size change', 'swap'],
    text: `EXCHANGE POLICY: Exchange option is currently NOT available. Only returns for damaged or wrong items are accepted with a clear 360-degree unboxing video. For help, append [WHATSAPP_BUTTON].`
  },
  refund_timeline: {
    keywords: ['refund kab', 'refund time', 'refund timeline', 'kitne din mein refund', 'refund status', 'paisa wapas'],
    text: `REFUND TIMELINE: Refunds are processed within 5-7 business days after return approval. Customer gets updates on WhatsApp and in My Account > Orders.`
  },
  refund_method: {
    keywords: ['refund method', 'kahan aayega refund', 'bank mein', 'deduct', 'deduction', 'charges cut', 'shipping charge'],
    text: `REFUND METHOD & DEDUCTIONS: Refunds go back to the same payment method used during purchase. Note: If return/cancellation is due to customer reasons (wrong address, refusal, unavailability), shipping & packaging charges are deducted from the refund.`
  },
  return_support: {
    keywords: ['return help', 'refund help', 'support', 'agent', 'human', 'baat karni', 'call', 'whatsapp', 'help chahiye', 'customer care'],
    text: `SUPPORT CONTACT: Customer wants direct human/support help (Phone for Hindi: +91 8100 180 190, or WhatsApp chat). Always append [WHATSAPP_BUTTON].`
  },
  privacy_policy: {
    keywords: ['privacy', 'privacy policy', 'full policy', 'policy kaha', 'policy link', 'terms', 'data safe', 'personal data'],
    text: `PRIVACY & STORE POLICY: Customer data and payments are 100% safe and encrypted. Tell them they can read the complete policy using the button below and ALWAYS append [POLICY_LINK].`
  }
};

// Compact fallback summary (sirf tab use hoga jab koi specific keyword match na ho)
const COMPACT_FALLBACK = `
[OWAO JEWELS QUICK FACTS]
- Dispatch: 24-48 hrs. Delivery: DTDC/Professional 6-9 business days, India Post 9-15 business days. Updates on WhatsApp & My Account > Orders.
- No cancellation, address change, or replacement after dispatch.
- Payment: Online only (UPI, Cards, Net Banking, Wallets). NO COD. Failed payment auto-refunds in 5-7 working days.
- Jewelry: High-quality Brass + Micro-Gold Plating + AAA+ Stones. Hypoallergenic, daily-wear & splash-resistant. No warranty; lasts ~3-6 months with care (no perfume/chemicals/hot water/gym/sleep).
- Returns: Damaged/Wrong items ONLY with mandatory 360° unboxing video, sent via India Post. NO Exchange. Refund in 5-7 business days to original payment mode.
- Support: Call +91 8100 180 190 (Hindi) or WhatsApp [WHATSAPP_BUTTON]. Policy: [POLICY_LINK].
`;

// 0ms Smart Router
function routeQuery(lastMessage, recentMessagesText = '') {
  const msg = (lastMessage || '').toLowerCase();
  const combined = `${recentMessagesText} ${msg}`.toLowerCase();

  const matchedKeys = [];
  for (const [key, item] of Object.entries(MICRO_KNOWLEDGE)) {
    if (item.keywords.some(kw => msg.includes(kw))) {
      matchedKeys.push(key);
    }
  }

  // Agar current message bahut short follow-up hai (e.g. "kitne din?", "aur?") toh pichle msg se check karo
  if (matchedKeys.length === 0 && msg.length < 25 && recentMessagesText) {
    for (const [key, item] of Object.entries(MICRO_KNOWLEDGE)) {
      if (item.keywords.some(kw => combined.includes(kw))) {
        matchedKeys.push(key);
      }
    }
  }

  // Max 4 sharpest parts uthao taaki Gemini ultra-fast rahe
  const topKeys = matchedKeys.slice(0, 4);
  const knowledgeText = topKeys.length > 0
    ? topKeys.map(k => MICRO_KNOWLEDGE[k].text).join('\n')
    : COMPACT_FALLBACK;

  // Smart WooCommerce API Gating (Faltu Hostinger calls rokne ke liye)
  const hasOrderId = /(?:order|#)?\s*\b\d{4,}\b/i.test(msg);
  const orderKeywords = ['order', 'track', 'tracking', 'status', 'parcel', 'shipped', 'dispatch', 'kahan pahuncha', 'mera order'];
  const needsOrderLookup = hasOrderId || orderKeywords.some(k => msg.includes(k));

  const productKeywords = ['price', 'rate', 'cost', 'kitne ka', 'koto dam', 'buy', 'stock', 'available', 'ring', 'necklace', 'earring', 'tops', 'jhumka', 'bangle', 'chain', 'pendant', 'mangalsutra', 'bracelet', 'choker', 'anklet', 'payal'];
  const nonProductSections = [
    'color_fading', 'care_instructions', 'warranty_guarantee', 'waterproof',
    'skin_safe', 'material_plating', 'stone_quality', 'pay_cod', 'pay_issue',
    'return_policy', 'unboxing_video', 'privacy_policy', 'refund_timeline', 'refund_method'
  ];
  const isCareOrPolicyOnly = topKeys.length > 0 && topKeys.every(k => nonProductSections.includes(k));
  const needsProductLookup = !isCareOrPolicyOnly && productKeywords.some(k => msg.includes(k));

  const forcePolicyLink = topKeys.some(k =>
    ['privacy_policy', 'return_policy', 'unboxing_video'].includes(k)
  );

  return {
    matchedKeys: topKeys,
    knowledgeText,
    needsOrderLookup,
    needsProductLookup,
    forcePolicyLink
  };
}

module.exports = { routeQuery };
