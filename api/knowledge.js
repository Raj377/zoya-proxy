/* FILE: api/knowledge.js
   PURPOSE: Structured Help & Support Brain + OWAO Tracking & Rajkot Delivery Logic
*/

// Exact sync with OWAO_Order_Tracking::get_couriers()
const COURIERS = {
  india_post:   { name: 'India Post',                url: 'https://www.indiapost.gov.in/' },
  dtdc:         { name: 'DTDC Courier',              url: 'https://www.dtdc.com/track-your-shipment/' },
  professional: { name: 'The Professional Couriers', url: 'https://www.tpcindia.com/' },
  delhivery:    { name: 'Delhivery',                 url: 'https://www.delhivery.com/tracking' },
  bluedart:     { name: 'Blue Dart',                 url: 'https://www.bluedart.com/tracking' },
  other:        { name: 'Other Courier',             url: '' }
};

// Exact sync with OWAO_Order_Tracking custom statuses
const STATUS_LABELS = {
  'pending':          'Pending Payment',
  'on-hold':          'On Hold',
  'processing':       'Confirmed / Processing',
  'packed':           'Packed (Ready to Dispatch)',
  'shipped':          'Shipped',
  'out-for-delivery': 'Out for Delivery',
  'completed':        'Delivered',
  'rto':              'Returned / RTO (Undelivered)',
  'cancelled':        'Cancelled',
  'refunded':         'Refunded',
  'failed':           'Payment Failed'
};

// Smart Delivery Estimator (Dispatch Origin: Rajkot, Gujarat)
function estimateDeliveryFromRajkot(city = '', state = '', courierKey = '') {
  const st = String(state || '').toUpperCase().trim();
  const ct = String(city || '').toLowerCase().trim();

  const nearbyStates = ['MH', 'RJ', 'MP', 'GA', 'DN', 'DD'];
  const remoteStates = ['AS', 'AR', 'MN', 'ML', 'MZ', 'NL', 'SK', 'TR', 'JK', 'LA', 'AN', 'LD', 'HP', 'UK'];
  const metroCities = ['mumbai', 'delhi', 'new delhi', 'bengaluru', 'bangalore', 'hyderabad', 'chennai', 'kolkata', 'pune', 'ahmedabad', 'surat', 'vadodara', 'jaipur', 'indore', 'noida', 'gurugram', 'gurgaon'];

  const isRajkot = ct.includes('rajkot');
  const isGujarat = st === 'GJ' || ct.includes('gujarat');
  const isRemote = remoteStates.includes(st);
  const isNearbyOrMetro = nearbyStates.includes(st) || metroCities.some(m => ct.includes(m));

  if (courierKey === 'india_post') {
    if (isGujarat) return { minDays: 4, maxDays: 7, note: '4-7 business days (Gujarat via India Post)' };
    if (isRemote)  return { minDays: 10, maxDays: 15, note: '10-15 business days (Remote area via India Post)' };
    return { minDays: 9, maxDays: 15, note: '9-15 business days (via India Post)' };
  }

  // DTDC, Professional, Delhivery, Blue Dart or default
  if (isRajkot)        return { minDays: 2, maxDays: 4, note: '2-4 business days (Rajkot local)' };
  if (isGujarat)       return { minDays: 3, maxDays: 5, note: '3-5 business days (Gujarat)' };
  if (isRemote)        return { minDays: 8, maxDays: 12, note: '8-12 business days (Remote/North-East region)' };
  if (isNearbyOrMetro) return { minDays: 5, maxDays: 8, note: '5-8 business days (Metro / Nearby state from Rajkot)' };

  return { minDays: 6, maxDays: 9, note: '6-9 business days (Standard India delivery from Rajkot)' };
}

// Complete Structured Brain (All 25 Micro-Sections)
const KNOWLEDGE_BASE = `
[STORE OVERVIEW & PRODUCT BROWSING]
- Brand: OWAO JEWELS (owaojewels.com), India-only imitation jewelry store (Tops, Earrings, Pendants, Necklaces, Rings, Bangles, Mangalsutra, etc.), dispatched from Rajkot, Gujarat.
- Product Queries (e.g., "tops ache?", "earrings hai kya?", "price?"): Warmly confirm we have a beautiful imitation jewelry collection and invite the customer to browse directly on owaojewels.com to pick their favorite design and check live prices. Do NOT invent prices and NEVER show [WHATSAPP_BUTTON] for browsing questions.

[DELIVERY & SHIPPING]
1. Processing & Dispatch: Orders are packed and dispatched within 24-48 hours from Rajkot via DTDC, Professional Courier, or India Post (courier is chosen by our team based on pin code).
2. Delivery Timelines: DTDC & Professional Courier usually take 6-9 business days (3-5 days in Gujarat, 5-8 days in metros/nearby states); India Post takes 9-15 business days. Updates are shared on WhatsApp and visible in My Account > Orders.
3. Tracking: Use the get_order_details tool whenever a customer asks about their order status, tracking, delay, or cancellation.
4. Post-Dispatch Rules: Once status is Shipped / Out for Delivery, cancellation, address change, and product replacement are NOT possible. If status is still Processing / Packed / On Hold and user wants urgent cancel or address change, tell them to message immediately with [WHATSAPP_BUTTON].
5. Delivery Delay: Minor delays happen due to logistics, weather, or holidays. Ask to allow 2-3 extra days. If expected timeline is clearly exceeded, apologize and offer [WHATSAPP_BUTTON].
6. Delivered but Not Received: Ask customer to (1) check with neighbor/security, (2) verify address, (3) contact support with Order ID & Tracking No using [WHATSAPP_BUTTON].

[PAYMENT]
7. Payment Methods: 100% secure online payments — UPI (GPay, PhonePe, Paytm), Debit/Credit Cards (Visa, MasterCard, RuPay), Net Banking & Wallets.
8. Cash On Delivery (COD): Currently unavailable. Online payments keep prices affordable and processing fast.
9. Payment Failed / Amount Deducted: Reassure customer — if money is deducted on a failed transaction, it auto-refunds to their bank within 5-7 working days. If still not received, ask them to share screenshot via [WHATSAPP_BUTTON].
10. Risky / Blocked Transaction: Payment gateway may block risky attempts. Suggest retrying via UPI (recommended) or another card/wallet. Offer [WHATSAPP_BUTTON] for immediate help.

[WARRANTY, QUALITY & JEWELRY CARE]
11. Warranty / Guarantee: No warranty/guarantee included, but crafted to keep shine and color for approx. 3-6 months with proper care.
12. Waterproof / Daily Wear: Daily-wear safe and splash resistant; avoid full submersion, hot water, and steam.
13. Color Fading & Care: Expected life 3-6 months. Avoid perfume, sweat, and chemicals; remove before gym/workout and sleeping; wipe with a soft cloth after use; store in a closed box or air-tight zip pouch.
14. Skin Safe: Hypoallergenic, skin-safe, comfortable for daily wear.
15. Material & Stones: High-Quality Brass with Premium Micro-Gold Plating and AAA+ Premium Stones.

[RETURNS, REFUNDS & POLICY]
16. Return Policy: Accepted ONLY for damaged or wrong items. Must be sent back via nearest India Post office in original packaging and condition. Always append [POLICY_LINK].
17. Unboxing Video Rule: A clear 360-degree unboxing video is strictly mandatory for all return/damage/wrong-item claims. Always append [POLICY_LINK].
18. Undelivered / RTO / Wrong Address: Wait until parcel returns to us. Re-delivery is possible, with courier & repacking charges applicable.
19. Exchange Policy: Exchange is NOT available. Only damaged/wrong item returns are accepted with 360-degree unboxing proof. For help, offer [WHATSAPP_BUTTON].
20. Refund Timeline: Processed within 5-7 business days after return approval. Updates via WhatsApp and My Account > Orders.
21. Refund Method & Deductions: Credited to original payment method. For customer-caused returns/cancellations (wrong address, refusal, unavailability), shipping & packaging charges are deducted.
22. Privacy Policy: Customer data & payments are 100% encrypted and safe. Always append [POLICY_LINK].
23. Direct Support: Phone +91 8100 180 190 (Hindi) or WhatsApp [WHATSAPP_BUTTON] ONLY when human intervention is genuinely needed.
`;

module.exports = {
  COURIERS,
  STATUS_LABELS,
  estimateDeliveryFromRajkot,
  KNOWLEDGE_BASE
};
