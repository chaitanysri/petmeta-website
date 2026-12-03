/** Reads Razorpay keys from the environment, tolerating stray spaces/quotes pasted into .env.local. */
const clean = (v?: string) => (v || '').trim().replace(/^["']|["']$/g, '').trim();

export function razorpayKeys() {
  const keyId = clean(process.env.RAZORPAY_KEY_ID);
  const keySecret = clean(process.env.RAZORPAY_KEY_SECRET);
  const missing = [!keyId && 'RAZORPAY_KEY_ID', !keySecret && 'RAZORPAY_KEY_SECRET'].filter(Boolean) as string[];
  return { keyId, keySecret, missing };
}

/** Developer-friendly detail, only outside production. */
export function notConfiguredMessage(missing: string[]) {
  const base = 'Online payment is not switched on yet. Razorpay keys have not been added.';
  return process.env.NODE_ENV === 'production' ? base : `${base} (Dev: missing ${missing.join(', ')} in .env.local at the project root. Restart "npm run dev" after editing it.)`;
}
