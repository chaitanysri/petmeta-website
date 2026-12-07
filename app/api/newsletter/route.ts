import {NextResponse} from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Adds a footer subscriber to your Brevo contact list.
// Needs two Vercel environment variables: BREVO_API_KEY and BREVO_LIST_ID.
export async function POST(req: Request) {
  const key = process.env.BREVO_API_KEY;
  const listId = Number(process.env.BREVO_LIST_ID);
  if (!key || !Number.isInteger(listId) || listId <= 0) {
    return NextResponse.json({error: 'Email service is not set up yet.'}, {status: 503});
  }
  let email = '';
  try {
    const body = await req.json();
    email = String(body?.email ?? '').trim().toLowerCase();
  } catch {
    return NextResponse.json({error: 'Invalid request.'}, {status: 400});
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160) {
    return NextResponse.json({error: 'Please enter a valid email address.'}, {status: 400});
  }
  try {
    const res = await fetch('https://api.brevo.com/v3/contacts', {
      method: 'POST',
      headers: {'api-key': key, 'content-type': 'application/json', accept: 'application/json'},
      body: JSON.stringify({email, listIds: [listId], updateEnabled: true}),
      cache: 'no-store',
    });
    // 201 = created, 204 = updated (already a contact). Anything else is a real failure.
    if (res.status === 201 || res.status === 204) return NextResponse.json({ok: true});
    const detail = await res.text().catch(() => '');
    console.error('Brevo newsletter error', res.status, detail.slice(0, 300));
    return NextResponse.json({error: 'Could not add subscriber.'}, {status: 502});
  } catch (err) {
    console.error('Brevo newsletter request failed', err);
    return NextResponse.json({error: 'Could not reach the email service.'}, {status: 502});
  }
}
