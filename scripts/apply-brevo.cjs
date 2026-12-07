// Makes the footer Subscribe button also add the email to your Brevo list (via /api/newsletter).
// The email is still saved in Firestore. Safe to run twice. Nothing is written unless the expected code is found.
const fs = require('fs');
const stop = m => { console.error('STOPPED: ' + m + ' No files were changed.'); process.exit(1); };
if (!fs.existsSync('app/api/newsletter/route.ts')) stop('app/api/newsletter/route.ts is missing. Copy it from the zip first.');
const f = 'components/ShopFooter.tsx';
let s = fs.readFileSync(f, 'utf8');
if (s.includes("'/api/newsletter'")) { console.log('Already applied. Nothing to do.'); process.exit(0); }
const oldCode = "try{await setDoc(doc(db,'newsletterSubscribers',email),{email,source:'footer',createdAt:serverTimestamp()});";
if (!s.includes(oldCode)) stop('Could not find the Firestore subscribe code in ShopFooter.tsx (run apply-newsletter.cjs first).');
const newCode = "try{const [saved,mailed]=await Promise.allSettled([setDoc(doc(db,'newsletterSubscribers',email),{email,source:'footer',createdAt:serverTimestamp()}),fetch('/api/newsletter',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email})}).then(r=>{if(!r.ok)throw new Error('newsletter '+r.status)})]);if(saved.status==='rejected'&&mailed.status==='rejected')throw saved.reason;";
s = s.replace(oldCode, newCode);
fs.writeFileSync(f, s);
const envf = '.env.example';
if (fs.existsSync(envf)) {
  let e = fs.readFileSync(envf, 'utf8');
  if (!e.includes('BREVO_API_KEY')) {
    const nl = e.includes('\r\n') ? '\r\n' : '\n';
    e += (e.endsWith('\n') ? '' : nl) + '# Newsletter (Brevo): Brevo > SMTP & API > API keys, and the numeric ID of your contact list' + nl + 'BREVO_API_KEY=' + nl + 'BREVO_LIST_ID=' + nl;
    fs.writeFileSync(envf, e);
  }
}
console.log('Done. Updated: ' + f + ', ' + envf);
