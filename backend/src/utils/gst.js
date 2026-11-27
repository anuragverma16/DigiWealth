// GST is included in the course price (18%).
// Buyers in Haryana get CGST 9% + SGST 9%; buyers in other states get IGST 18%.
const GST_RATE = 18;

const isHaryanaState = (state) => {
  const value = String(state || '').trim().toLowerCase();
  return value === 'haryana' || value === 'hr';
};

// Splits the GST included in a GST-inclusive total.
const splitGst = (totalInclusive, state) => {
  const gst = Math.round(totalInclusive - totalInclusive / (1 + GST_RATE / 100));
  const taxableValue = totalInclusive - gst;

  if (isHaryanaState(state)) {
    const cgst = Math.round(gst / 2);
    return { gstRate: GST_RATE, taxableValue, gst, cgst, sgst: gst - cgst, igst: 0, placeOfSupply: 'Haryana' };
  }
  return { gstRate: GST_RATE, taxableValue, gst, cgst: 0, sgst: 0, igst: gst, placeOfSupply: state || 'Other' };
};

module.exports = { GST_RATE, isHaryanaState, splitGst };
