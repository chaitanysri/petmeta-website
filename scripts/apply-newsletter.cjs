// Makes the footer newsletter really save subscribers to Firestore (collection: newsletterSubscribers)
// and adds the matching security rule to firestore.rules. Safe to run twice.
// Nothing is written unless every required part is found.
const fs=require('fs');
const read=f=>fs.readFileSync(f,'utf8');
const stop=m=>{console.error('STOPPED: '+m+' No files were changed.');process.exit(1);};
const writes=[];

// ---------- components/ShopFooter.tsx ----------
let foot=read('components/ShopFooter.tsx');
const orig=foot;
if(!foot.includes('newsletterSubscribers')){
  const impAnchor="import {SOCIAL_LINKS,CONTACT} from '@/lib/site-links';";
  if(!foot.includes(impAnchor))stop('Could not find the site-links import in ShopFooter.tsx.');
  foot=foot.replace(impAnchor,impAnchor+"\r\nimport {doc,setDoc,serverTimestamp} from 'firebase/firestore';\r\nimport {db} from '@/lib/firebase';");

  const stateOld="const [nlEmail,setNlEmail]=useState(''),[nlMsg,setNlMsg]=useState('');";
  if(!foot.includes(stateOld))stop('Could not find the newsletter state in ShopFooter.tsx.');
  foot=foot.replace(stateOld,"const [nlEmail,setNlEmail]=useState(''),[nlMsg,setNlMsg]=useState(''),[nlBusy,setNlBusy]=useState(false),[nlTone,setNlTone]=useState('');");

  const nl=foot.includes('\r\n')?'\r\n':'\n';
  const lines=foot.split(nl);
  const i=lines.findIndex(l=>l.startsWith(' function subscribe(e:React.FormEvent)'));
  if(i<0)stop('Could not find the subscribe() function in ShopFooter.tsx.');
  lines[i]=" async function subscribe(e:React.FormEvent){e.preventDefault();if(nlBusy)return;const email=nlEmail.trim().toLowerCase();if(!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)||email.length>160){setNlTone('err');setNlMsg('Please enter a valid email address.');return}setNlBusy(true);setNlTone('');setNlMsg('');try{await setDoc(doc(db,'newsletterSubscribers',email),{email,source:'footer',createdAt:serverTimestamp()});try{localStorage.setItem('pm-newsletter-email',email)}catch{}setNlTone('ok');setNlMsg('You’re subscribed. Thank you!');setNlEmail('')}catch(err){const code=(err as {code?:string})?.code;setNlTone('err');setNlMsg(code==='permission-denied'?'Sign-up isn’t available right now. Try again later.':'We couldn’t save your email. Please try again.')}finally{setNlBusy(false)}}";
  foot=lines.join(nl);

  const btnOld='<button type="submit">Subscribe</button>';
  if(!foot.includes(btnOld))stop('Could not find the Subscribe button in ShopFooter.tsx.');
  foot=foot.replace(btnOld,"<button type=\"submit\" disabled={nlBusy}>{nlBusy?'Subscribing…':'Subscribe'}</button>");

  const msgOld='className="pm-f2-news-msg"';
  if(!foot.includes(msgOld))stop('Could not find the newsletter message. Run scripts/apply-footer-fixes.cjs first.');
  foot=foot.replace(msgOld,'className={`pm-f2-news-msg ${nlTone}`}');
}
if(foot!==orig)writes.push(['components/ShopFooter.tsx',foot]);

// ---------- firestore rules ----------
const RULES=String.raw`    // ---- Newsletter sign-ups: anyone can subscribe (one document per email); only the PetMeta team can read the list ----
    match /newsletterSubscribers/{id} {
      allow create, update: if request.resource.data.keys().hasOnly(['email','source','createdAt'])
        && request.resource.data.email is string
        && request.resource.data.email == id
        && request.resource.data.email.size() <= 160
        && request.resource.data.email.matches('^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$')
        && request.resource.data.source is string
        && request.resource.data.source.size() <= 30
        && request.resource.data.createdAt == request.time;
      allow read, delete: if reviewer();
    }
`;
for(const file of ['firestore.rules','business-backend/firestore.rules']){
  if(!fs.existsSync(file))continue;
  const t=read(file);
  if(t.includes('newsletterSubscribers'))continue;
  const nl=t.includes('\r\n')?'\r\n':'\n';
  const end=t.lastIndexOf('}');
  const inner=t.lastIndexOf('}',end-1);
  if(end<0||inner<0||t.slice(inner+1,end).trim()!=='')stop('Unexpected ending in '+file+'.');
  if(!/function reviewer\(\)/.test(t))stop(file+' has no reviewer() helper.');
  const lineStart=t.lastIndexOf('\n',inner)+1;
  writes.push([file,t.slice(0,lineStart)+RULES.split('\n').join(nl)+t.slice(lineStart)]);
}

if(!fs.existsSync('app/footer-location-fixes.css'))stop('app/footer-location-fixes.css is missing.');
if(!writes.length){console.log('Already applied. Nothing to do.');process.exit(0);}
writes.forEach(([f,c])=>fs.writeFileSync(f,c));
console.log('Done. Updated: '+writes.map(w=>w[0]).join(', '));
