// 1) Footer contact email -> petmeta26@gmail.com (clickable)
// 2) Newsletter confirmation no longer shifts the layout
// 3) Loads app/footer-location-fixes.css
// Safe to run twice. Nothing is written unless the required parts are found.
const fs=require('fs');
const read=f=>fs.readFileSync(f,'utf8');
const stop=m=>{console.error('STOPPED: '+m+' No files were changed.');process.exit(1);};
const EMAIL='petmeta26@gmail.com';
const writes=[];

// --- lib/site-links.ts
let links=read('lib/site-links.ts');
const emailRe=/(export const CONTACT\s*=\s*\{[^}]*?email:\s*)'[^']*'/;
if(!emailRe.test(links))stop('Could not find the CONTACT email in lib/site-links.ts.');
const links2=links.replace(emailRe,`$1'${EMAIL}'`);
if(links2!==links)writes.push(['lib/site-links.ts',links2]);

// --- components/ShopFooter.tsx
let foot=read('components/ShopFooter.tsx');
const before=foot;
const mailOld='<small>{CONTACT.email}</small>';
const mailNew='<small><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></small>';
if(!foot.includes(mailNew)){if(!foot.includes(mailOld))stop('Could not find the footer email line in ShopFooter.tsx.');foot=foot.replace(mailOld,mailNew);}
const msgOld='{nlMsg&&<small role="status">{nlMsg}</small>}';
const msgNew='<small className="pm-f2-news-msg" role="status" aria-live="polite">{nlMsg}</small>';
if(!foot.includes(msgNew)){if(!foot.includes(msgOld))stop('Could not find the newsletter message in ShopFooter.tsx.');foot=foot.replace(msgOld,msgNew);}
foot=foot.replace('Thanks! Your email is saved on this device. Newsletter sign-up is not live yet.','Thanks! Saved on this device. Newsletter emails haven’t started yet.');
if(foot!==before)writes.push(['components/ShopFooter.tsx',foot]);

// --- app/layout.tsx
let layout=read('app/layout.tsx');
if(!layout.includes('footer-location-fixes.css')){
  const nl=layout.includes('\r\n')?'\r\n':'\n';
  const lines=layout.split(nl);
  let last=-1;lines.forEach((l,i)=>{if(/^import '.*\.css';/.test(l))last=i;});
  if(last<0)stop('Could not find CSS imports in app/layout.tsx.');
  lines.splice(last+1,0,"import './footer-location-fixes.css';");
  writes.push(['app/layout.tsx',lines.join(nl)]);
}
if(!fs.existsSync('app/footer-location-fixes.css'))stop('app/footer-location-fixes.css is missing. Copy it from the zip first.');

if(!writes.length){console.log('Already applied. Nothing to do.');process.exit(0);}
writes.forEach(([f,c])=>fs.writeFileSync(f,c));
console.log('Done. Updated: '+writes.map(w=>w[0]).join(', '));
