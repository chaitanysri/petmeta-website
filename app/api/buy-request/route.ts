import {NextResponse} from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Emails PetMeta when someone sends a Buy now request. Best effort: the request is already saved in Firebase.
// Vercel variables: BREVO_API_KEY, optional BREVO_SENDER_EMAIL, BREVO_SENDER_NAME, BREVO_NOTIFY_EMAIL.
const TO = process.env.BREVO_NOTIFY_EMAIL || 'petmeta26@gmail.com';
const hits = new Map<string, number[]>();

function tooMany(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter(t => now - t < 10 * 60 * 1000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 10;
}
const clip = (v: unknown, n: number) => String(v ?? '').slice(0, n);
const esc = (s: string) => s.replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c] as string));

export async function POST(req: Request) {
  const key = process.env.BREVO_API_KEY;
  if (!key) return NextResponse.json({error: 'Email service is not set up yet.'}, {status: 503});
  const ip = (req.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  if (tooMany(ip)) return NextResponse.json({error: 'Too many attempts. Try again later.'}, {status: 429});

  let b: Record<string, unknown> = {};
  try { b = await req.json(); } catch { return NextResponse.json({error: 'Invalid request.'}, {status: 400}); }
  const d = {
    petName: clip(b.petName, 120), petId: clip(b.petId, 80), species: clip(b.species, 40), breed: clip(b.breed, 120),
    ageLabel: clip(b.ageLabel, 60), gender: clip(b.gender, 20), price: Number(b.price) || 0,
    name: clip(b.name, 80), phone: clip(b.phone, 20), email: clip(b.email, 160).toLowerCase(),
    city: clip(b.city, 80), message: clip(b.message, 600), pageUrl: clip(b.pageUrl, 300),
  };
  if (!d.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) return NextResponse.json({error: 'Invalid request.'}, {status: 400});

  const row = (k: string, v: string) => '<tr><td style="padding:6px 14px 6px 0;color:#7a5a20">' + k + '</td><td style="padding:6px 0;font-weight:600">' + esc(v || '-') + '</td></tr>';
  const html = '<div style="font-family:Arial,Helvetica,sans-serif;color:#3b1d00"><h2 style="margin:0 0 12px">New Buy now request</h2><table>'
    + row('Pet', d.petName + (d.breed && d.breed !== d.petName ? ' (' + d.breed + ')' : ''))
    + row('Age / gender', d.ageLabel + ' / ' + d.gender)
    + row('Listed price', '\u20B9' + d.price.toLocaleString('en-IN'))
    + row('Buyer name', d.name) + row('Phone', d.phone) + row('Email', d.email) + row('City', d.city)
    + row('Message', d.message) + row('Pet page', d.pageUrl)
    + '</table><p style="color:#7a5a20;font-size:13px">Reply to this email to reach the buyer. All requests are also listed in Firebase, collection buyRequests.</p></div>';

  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST', cache: 'no-store',
      headers: {'api-key': key, 'content-type': 'application/json', accept: 'application/json'},
      body: JSON.stringify({
        sender: {name: process.env.BREVO_SENDER_NAME || 'PetMeta website', email: process.env.BREVO_SENDER_EMAIL || 'petmeta26@gmail.com'},
        to: [{email: TO}],
        replyTo: {email: d.email, name: d.name},
        subject: 'New buy request: ' + d.petName,
        htmlContent: html,
      }),
    });
    if (res.status !== 201) {
      console.error('Brevo buy-request email error', res.status, (await res.text().catch(() => '')).slice(0, 300));
      return NextResponse.json({error: 'Could not send notification.'}, {status: 502});
    }
    return NextResponse.json({ok: true});
  } catch (err) {
    console.error('Brevo buy-request failed', err);
    return NextResponse.json({error: 'Could not reach the email service.'}, {status: 502});
  }
}
