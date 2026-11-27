/**
 * Checkout config for every course, keyed by the course slug.
 *
 * Prices come from the database (Course.price), so they are not repeated here.
 * - type: 'course'      -> no extra field
 * - type: 'indicator'   -> asks for the buyer's TradingView username
 * - type: 'live-batch'  -> asks the buyer to pick a batch from `batches`
 *
 * Change `type` here to switch a course's extra field. Unknown slugs fall back to 'course'.
 */
export const CHECKOUT_TYPES = {
  COURSE: 'course',
  INDICATOR: 'indicator',
  LIVE_BATCH: 'live-batch',
};

export const CHECKOUT_COURSES = {
  'risk-management-essentials': { type: CHECKOUT_TYPES.COURSE },
  'options-trading-mastery': { type: CHECKOUT_TYPES.COURSE },
  'technical-analysis-pro': { type: CHECKOUT_TYPES.COURSE },
  'digi-wealth-sd-pro-v12-advanced-framework': { type: CHECKOUT_TYPES.COURSE },
};

// Batch options for courses with type 'live-batch'. Fill in the real batch names.
export const LIVE_BATCHES = [];

export function getCheckoutConfig(slug) {
  const entry = CHECKOUT_COURSES[slug] || {};
  return {
    type: entry.type || CHECKOUT_TYPES.COURSE,
    batches: entry.batches || LIVE_BATCHES,
  };
}

// GST is included in the listed price. Buyers in Haryana get CGST + SGST, others get IGST.
export const GST_RATE = 18;

export function isHaryanaState(state) {
  const value = String(state || '').trim().toLowerCase();
  return value === 'haryana' || value === 'hr';
}

/** Splits the GST included in a GST-inclusive total. */
export function splitGst(totalInclusive, state) {
  const gst = Math.round(totalInclusive - totalInclusive / (1 + GST_RATE / 100));
  const taxableValue = totalInclusive - gst;
  if (isHaryanaState(state)) {
    const cgst = Math.round(gst / 2);
    return { taxableValue, gst, cgst, sgst: gst - cgst, igst: 0 };
  }
  return { taxableValue, gst, cgst: 0, sgst: 0, igst: gst };
}
