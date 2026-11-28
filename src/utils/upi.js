const UPI_VPA_REGEX = /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$/;

/**
 * Validate a standard UPI Virtual Payment Address (e.g., guptakirana@upi).
 */
export function isValidUpiVpa(vpa) {
  if (typeof vpa !== 'string') return false;
  return UPI_VPA_REGEX.test(vpa.trim());
}

/**
 * Build a standard NPCI UPI deep-link URI.
 * Returns null if VPA is invalid or amount <= 0.
 */
export function buildUpiLink({ vpa, storeName = 'Kirana Store', amount, note = 'Udhaar Settlement' }) {
  const cleanVpa = typeof vpa === 'string' ? vpa.trim() : '';
  if (!isValidUpiVpa(cleanVpa)) return null;

  const numAmount = Number(amount);
  if (!Number.isFinite(numAmount) || numAmount <= 0) return null;

  const params = new URLSearchParams({
    pa: cleanVpa,
    pn: String(storeName || 'Kirana Store').trim(),
    am: numAmount.toFixed(2),
    cu: 'INR',
    tn: String(note || 'Udhaar Settlement').trim(),
  });

  return `upi://pay?${params.toString()}`;
}
