export const VAT_RATE = 0.19;

/**
 * Breaks down a Chilean-peso gross amount that already includes 19% VAT.
 * Net is rounded to the nearest peso and VAT is the remainder so both parts
 * always add up exactly to the displayed gross total.
 */
export function splitVatIncluded(amount) {
  const total = Math.max(0, Math.round(Number(amount) || 0));
  const net = Math.round(total / (1 + VAT_RATE));
  return { net, vat: total - net, total };
}
