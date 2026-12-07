'use client';
import {useEffect,useState} from 'react';
import {Instagram,Facebook,Youtube,MessageCircle,Mail,Phone,Clock,ShieldCheck,MapPin,Headphones,X} from 'lucide-react';
import {SOCIAL_LINKS,CONTACT} from '@/lib/site-links';
import {doc,setDoc,serverTimestamp} from 'firebase/firestore';
import {db} from '@/lib/firebase';
import PetMetaLogo from './PetMetaLogo';

export default function ShopFooter({chrome=true}:{chrome?:boolean}) {
 const [panel,setPanel]=useState('');
 const [message,setMessage]=useState('');
 const [partnerDone,setPartnerDone]=useState(false);
 useEffect(()=>{if(panel==='Partner registration')setPartnerDone(false)},[panel]);
 useEffect(()=>{const open=()=>{setPanel('Partner registration');setMessage('')};window.addEventListener('pm-partner',open);return()=>window.removeEventListener('pm-partner',open)},[]);
 const links:{heading:string;items:string[][]}[]=[
  {heading:'Shop',items:[['All pets','/pets'],['Pet food','/food'],['Accessories','/accessories'],['Toys','/toys'],['Offers','/offers','Sale']]},
  {heading:'Care services',items:[['Grooming','/grooming'],['Veterinary','/vet'],['Health & wellness','/health'],['My appointments','/home?open=appointments']]},
  {heading:'Company and help',items:[['About PetMeta','/about'],['Become a partner','#partner','','Partner registration'],['Trainer login','/login?role=trainer'],['Contact and support','#support','','Contact & Support'],['FAQs','#faq','','FAQs']]}
 ];
 const legal=[['Privacy policy','#privacy','Privacy Policy'],['Terms and conditions','#terms','Terms & Conditions'],['Disclaimer','#disclaimer','Disclaimer']];
 const socials:[typeof Instagram,string,string][]=[[Instagram,'Instagram',SOCIAL_LINKS.instagram],[Facebook,'Facebook',SOCIAL_LINKS.facebook],[Youtube,'YouTube',SOCIAL_LINKS.youtube],[MessageCircle,'Chat with us',SOCIAL_LINKS.chat]];
 const [nlEmail,setNlEmail]=useState(''),[nlMsg,setNlMsg]=useState(''),[nlBusy,setNlBusy]=useState(false),[nlTone,setNlTone]=useState('');
 async function subscribe(e:React.FormEvent){e.preventDefault();if(nlBusy)return;const email=nlEmail.trim().toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>160){setNlTone('err');setNlMsg('Please enter a valid email address.');return}setNlBusy(true);setNlTone('');setNlMsg('');try{const [saved,mailed]=await Promise.allSettled([setDoc(doc(db,'newsletterSubscribers',email),{email,source:'footer',createdAt:serverTimestamp()}),fetch('/api/newsletter',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email})}).then(r=>{if(!r.ok)throw new Error('newsletter '+r.status)})]);if(saved.status==='rejected'&&mailed.status==='rejected')throw saved.reason;try{localStorage.setItem('pm-newsletter-email',email)}catch{}setNlTone('ok');setNlMsg('You’re subscribed. Thank you!');setNlEmail('')}catch(err){const code=(err as {code?:string})?.code;setNlTone('err');setNlMsg(code==='permission-denied'?'Sign-up isn’t available right now. Try again later.':'We couldn’t save your email. Please try again.')}finally{setNlBusy(false)}}
 function handleClick(href:string,label:string){if(href.startsWith('#')){setPanel(label);setMessage('')}else window.location.assign(href)}
 return <>
 {chrome&&<footer className="pm-footer2" id="petmeta-footer" aria-label="PetMeta website footer">
  <div className="pm-f2-wrap">
   <section className="pm-f2-cta" aria-label="List your business on PetMeta"><div><h2>Run a pet shop, clinic or grooming studio?</h2><p>Reach pet owners near you by listing on PetMeta.</p></div><div className="pm-f2-cta-actions"><button type="button" className="dark" onClick={()=>handleClick('#partner','Partner registration')}>Become a partner</button><button type="button" className="ghost" onClick={()=>handleClick('#support','Contact & Support')}>Talk to us</button></div></section>
   <div className="pm-f2-main">
    <div className="pm-f2-brand"><PetMetaLogo home/><p>Pets, essentials and local care services in one welcoming marketplace.</p>
     <div className="pm-f2-social">{socials.map(([Icon,label,url])=>url?<a key={label} href={url} target="_blank" rel="noopener noreferrer" aria-label={label}><Icon size={17}/></a>:<button type="button" key={label} aria-label={label} title={`${label}: coming soon`} onClick={()=>handleClick('#support','Contact & Support')}><Icon size={17}/></button>)}</div></div>
    <div className="pm-f2-right">
     <div className="pm-f2-cols">{links.map(group=><nav className="pm-f2-col" key={group.heading} aria-label={group.heading}><h3>{group.heading}</h3>{group.items.map(([label,href,tag,panelName])=><button type="button" key={label} onClick={()=>handleClick(href,panelName||label)}>{label}{tag&&<em>{tag}</em>}</button>)}</nav>)}</div>
     <div className="pm-f2-contact">
      <div><span aria-hidden="true"><Mail size={19}/></span><p><b>Email us</b><small><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></small></p></div>
      <div><span aria-hidden="true"><Phone size={19}/></span><p><b>Call us</b><small>{CONTACT.phone}</small></p></div>
      <div><span aria-hidden="true"><Clock size={19}/></span><p><b>Support hours</b><small>{CONTACT.hours}</small></p></div>
     </div>
    </div>
   </div>
   <form className="pm-f2-news" onSubmit={subscribe} aria-label="Newsletter sign-up"><div><h3>Get pet care tips and offers</h3><p>Feeding guides, grooming advice and deals from local sellers. One email a week, no spam.</p></div><div className="pm-f2-news-form"><div><input type="email" required placeholder="Your email" aria-label="Your email" value={nlEmail} onChange={e=>setNlEmail(e.target.value)}/><button type="submit" disabled={nlBusy}>{nlBusy?'Subscribing…':'Subscribe'}</button></div><small className={`pm-f2-news-msg ${nlTone}`} role="status" aria-live="polite">{nlMsg}</small></div></form>
   <div className="pm-f2-trust">
    <div><span aria-hidden="true"><ShieldCheck size={22}/></span><p><b>Verified sellers</b><small>Check seller details before you buy.</small></p></div>
    <div><span aria-hidden="true"><MapPin size={22}/></span><p><b>Local providers</b><small>Vets and groomers in your area.</small></p></div>
    <div><span aria-hidden="true"><Headphones size={22}/></span><p><b>Friendly support</b><small>Help with orders and bookings.</small></p></div>
   </div>
   <div className="pm-f2-bottom"><span>© {new Date().getFullYear()} PetMeta. Made for happier pets and their people.</span><nav aria-label="Legal">{legal.map(([label,href,panelName])=><button type="button" key={label} onClick={()=>handleClick(href,panelName)}>{label}</button>)}</nav></div>
  </div>
 </footer>}
 {panel&&<div className="market-overlay"><section className="market-dialog" role="dialog" aria-modal="true" aria-label={panel}><button className="market-close" aria-label="Close information" onClick={()=>setPanel('')}><X/></button><h2>{panel}</h2>{panel==='Partner registration'?partnerDone?<div className="listing-form"><p><b>Thanks! Your details are ready.</b></p><ol><li>Create your PetMeta business account.</li><li>Fill in your business profile and submit it for review.</li><li>The PetMeta team reviews and approves your business.</li><li>Once approved, you can add and manage your products and listings.</li></ol><a className="market-primary wide" href="/business">Continue to partner sign-up</a></div>:<form className="listing-form" onSubmit={e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.currentTarget));try{localStorage.setItem('pm-partner-draft',JSON.stringify(data));sessionStorage.setItem('pm-partner-prefill',JSON.stringify(data))}catch{}setPartnerDone(true);setMessage('')}}><label>Business name<input name="business" required/></label><label>Email<input name="email" type="email" required/></label><label>City<input name="city" required/></label><button className="market-primary wide">Continue</button></form>:<p>{panel==='Contact & Support'?`Email: ${CONTACT.email}  ·  Phone: ${CONTACT.phone}  ·  Support hours: ${CONTACT.hours}`:panel==='About PetMeta'?'PetMeta connects pet owners and sellers with products and pet-care providers.':panel==='Disclaimer'?'PetMeta acts as a marketplace intermediary. Verify seller listings, provider credentials, availability and pricing directly.': 'This informational page is pending approved launch content. Please do not treat this preview as final policy or contact information.'}</p>}{message&&<p role="status">{message}</p>}</section></div>}
 </>;
}
