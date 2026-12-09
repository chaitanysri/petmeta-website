const fs = require('fs');
const stop = m => { console.error('STOPPED: ' + m + ' No files were changed.'); process.exit(1); };
const writes = [];
const read = f => fs.readFileSync(f, 'utf8');
const nlOf = s => (s.includes('\r\n') ? '\r\n' : '\n');
const fit = (code, nl) => code.replace(/\r?\n/g, nl);

const rf = 'app/api/buy-request/route.ts';
if (!fs.existsSync(rf)) {
  writes.push([rf, String.raw`import {NextResponse} from 'next/server';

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
`]);
}

const af = 'components/PetDetailActions.tsx';
let a = read(af);
if (!a.includes('buyRequests')) {
  const start = a.indexOf('type BuyPet=');
  if (start < 0) stop('The Buy now code is not in PetDetailActions.tsx. Apply the Buy now change first.');
  const imp = "import {Check,Copy,Heart,Mail,Maximize2,ShoppingBag,X} from 'lucide-react';";
  const imp2 = "import {CONTACT} from '@/lib/site-links';";
  if (!a.includes(imp) || !a.includes(imp2)) stop('Unexpected imports in PetDetailActions.tsx.');
  const nl = nlOf(a);
  a = a.replace(imp, "import {Heart,Mail,Maximize2,ShoppingBag,X} from 'lucide-react';");
  a = a.replace(imp2, imp2 + nl + "import {addDoc,collection,serverTimestamp} from 'firebase/firestore';" + nl + "import {db} from '@/lib/firebase';");
  const s2 = a.indexOf('type BuyPet=');
  a = a.slice(0, s2) + fit(String.raw`type BuyPet={id:string;name:string;species:string;breed:string;price:number;ageLabel:string;gender:string};
const BUY_STEPS=[
  'The PetMeta team reads your request and replies by email or phone.',
  'They confirm the pet is available and share the verified details and health records.',
  'You meet the pet, agree the final price, and pay only after that.',
];

export function PetBuyNow({pet}:{pet:BuyPet}){
  const [open,setOpen]=useState(false);
  return <>
    <button type="button" className="pdp-buynow" onClick={()=>setOpen(true)}><ShoppingBag size={20} aria-hidden="true"/> Buy now</button>
    {open&&<PetBuyDialog pet={pet} onClose={()=>setOpen(false)}/>}
  </>;
}

function PetBuyDialog({pet,onClose}:{pet:BuyPet;onClose:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null);
  const [sent,setSent]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [fallback,setFallback]=useState('');
  const price='\u20B9'+pet.price.toLocaleString('en-IN');

  useEffect(()=>{
    const d=dialog.current;
    if(!d)return;
    if(!d.open)d.showModal();
    const prev=document.body.style.overflow;
    document.body.style.overflow='hidden';
    return()=>{document.body.style.overflow=prev;if(d.open)d.close();};
  },[]);

  async function submit(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();
    if(busy)return;
    const f=new FormData(e.currentTarget);
    const v=(k:string)=>String(f.get(k)||'').trim();
    const data={name:v('name'),phone:v('phone'),email:v('email').toLowerCase(),city:v('city'),message:v('message')};
    const text=[
      'Hello PetMeta,','',
      'I would like to buy this pet:',
      pet.name+' ('+pet.species+(pet.breed&&pet.breed!==pet.name?', '+pet.breed:'')+')',
      'Age: '+pet.ageLabel+' | Gender: '+pet.gender,
      'Listed price: '+price,
      'Profile: '+window.location.href,'',
      'About me',
      'Name: '+data.name,'Phone: '+data.phone,'Email: '+data.email,'City: '+data.city,
      ...(data.message?['',data.message]:[]),'',
      'Sent from PetMeta',
    ].join('\r\n');
    const mailto='mailto:'+CONTACT.email+'?subject='+encodeURIComponent('PetMeta buy request: '+pet.name)+'&body='+encodeURIComponent(text);
    setError('');setFallback('');setBusy(true);
    const record={petId:pet.id,petName:pet.name,species:pet.species,breed:pet.breed,price:pet.price,ageLabel:pet.ageLabel,gender:pet.gender,...data,pageUrl:window.location.href};
    try{
      await addDoc(collection(db,'buyRequests'),{...record,status:'new',createdAt:serverTimestamp()});
      fetch('/api/buy-request',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(record)}).catch(()=>{});
      setSent(true);
    }catch{
      setError('We could not send your request right now. Please try again, or email us instead.');
      setFallback(mailto);
    }finally{
      setBusy(false);
    }
  }

  return <dialog ref={dialog} className="rh rh-buy" aria-labelledby="pb-title"
    onCancel={e=>{e.preventDefault();onClose();}}
    onClick={e=>{if(e.target===dialog.current)onClose();}}>
    <div className="rh-card">
      <div className="rh-head">
        <div>
          <h2 id="pb-title">{sent?'Request sent':'Buy '+pet.name}</h2>
          <p>{sent?'The PetMeta team has your details.':'Tell us how to reach you. No payment is taken now.'}</p>
        </div>
        <button type="button" className="rh-close" aria-label="Close" onClick={onClose}><X size={20} aria-hidden="true"/></button>
      </div>

      {sent?<>
        <div className="rh-body rh-done rh-single">
          <p className="rh-message-soft">Thank you! We have received your request for {pet.name}. We will contact you on the phone number or email you gave. No payment has been taken.</p>
          <h3>What happens next</h3>
          <ol className="rh-steps">{BUY_STEPS.map((s,i)=><li key={s}><span aria-hidden="true">{i+1}</span>{s}</li>)}</ol>
        </div>
        <div className="rh-foot">
          <div className="rh-actions">
            <button type="button" className="rh-save" onClick={onClose}>Done</button>
          </div>
        </div>
      </>:<form onSubmit={submit} className="rh-form">
        <div className="rh-body rh-single">
          <p className="rh-message-soft">{pet.name} is shown at <b>{price}</b>. This is an illustrative price, and the PetMeta team confirms availability and the final price before you pay anything.</p>
          <div className="rh-grid">
            <label>Your name<input name="name" required maxLength={80} autoComplete="name"/></label>
            <label>Phone<input name="phone" type="tel" required maxLength={20} autoComplete="tel" inputMode="tel"/></label>
            <label>Email<input name="email" type="email" required maxLength={160} autoComplete="email"/></label>
            <label>City<input name="city" required maxLength={80} autoComplete="address-level2"/></label>
            <label className="rh-wide">Message <small>optional</small><textarea name="message" rows={3} maxLength={600} placeholder={'Anything you would like to ask about '+pet.name+'?'}/></label>
          </div>
          {error&&<p className="rh-message" role="alert">{error}{fallback&&<> <a href={fallback}><Mail size={14} aria-hidden="true"/> Email us instead</a></>}</p>}
        </div>
        <div className="rh-foot">
          <label className="rh-consent"><input type="checkbox" required/><span>I understand PetMeta will contact me to confirm availability, and that I pay only after meeting the pet.</span></label>
          <div className="rh-actions">
            <button type="button" className="rh-cancel" onClick={onClose}>Cancel</button>
            <button type="submit" className="rh-save" disabled={busy}><ShoppingBag size={17} aria-hidden="true"/> {busy?'Sending...':'Send request'}</button>
          </div>
        </div>
      </form>}
    </div>
  </dialog>;
}
`, nl);
  writes.push([af, a]);
}

const ff = 'firestore.rules';
let r = read(ff);
if (!r.includes('buyRequests')) {
  const marker = 'match /{document=**} { allow read,write: if false; }';
  const i = r.indexOf(marker);
  if (i < 0) stop('Could not find the catch-all rule in firestore.rules.');
  const ls = r.lastIndexOf('\n', i) + 1;
  const nl = nlOf(r);
  const block = fit(String.raw`    // ---- Buy now requests: anyone can send one; only the PetMeta team can read them ----
    match /buyRequests/{id} {
      allow create: if request.resource.data.keys().hasOnly(['petId','petName','species','breed','price','ageLabel','gender','name','phone','email','city','message','pageUrl','status','createdAt'])
        && request.resource.data.petId is string && request.resource.data.petId.size() <= 80
        && request.resource.data.petName is string && request.resource.data.petName.size() <= 120
        && request.resource.data.price is number
        && request.resource.data.name is string && request.resource.data.name.size() > 0 && request.resource.data.name.size() <= 80
        && request.resource.data.phone is string && request.resource.data.phone.size() <= 20
        && request.resource.data.email is string && request.resource.data.email.size() <= 160
        && request.resource.data.email.matches('^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$')
        && request.resource.data.city is string && request.resource.data.city.size() <= 80
        && request.resource.data.message is string && request.resource.data.message.size() <= 600
        && request.resource.data.status == 'new'
        && request.resource.data.createdAt == request.time;
      allow read, update, delete: if reviewer();
    }
`, nl);
  r = r.slice(0, ls) + block + r.slice(ls);
  writes.push([ff, r]);
}

if (!writes.length) { console.log('Already applied. Nothing to do.'); process.exit(0); }
writes.forEach(([f, t]) => { fs.mkdirSync(require('path').dirname(f), {recursive: true}); fs.writeFileSync(f, t); });
console.log('Done. Updated: ' + writes.map(w => w[0]).join(', '));