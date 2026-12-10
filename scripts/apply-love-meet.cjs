// Loads the Love Meet stylesheet and adds the Firebase rules for Love Meet. Safe to run twice.
const fs = require('fs');
const stop = m => { console.error('STOPPED: ' + m + ' No files were changed.'); process.exit(1); };
const writes = [];
const nlOf = s => (s.includes('\r\n') ? '\r\n' : '\n');
const fit = (code, nl) => code.replace(/\r?\n/g, nl);
for (const f of ['app/love-meet.css', 'components/LoveMeet.tsx', 'app/pet-zone/love-meet/page.tsx']) if (!fs.existsSync(f)) stop(f + ' is missing. Copy the files from the zip first.');

let l = fs.readFileSync('app/layout.tsx', 'utf8');
if (!l.includes('love-meet.css')) {
  const nl = nlOf(l);
  const lines = l.split(nl);
  let last = -1; lines.forEach((x, i) => { if (/^import '.*\.css';/.test(x)) last = i; });
  if (last < 0) stop('Could not find the CSS imports in app/layout.tsx.');
  lines.splice(last + 1, 0, "import './love-meet.css';");
  writes.push(['app/layout.tsx', lines.join(nl)]);
}

let r = fs.readFileSync('firestore.rules', 'utf8');
if (!r.includes('loveMeetPets')) {
  const marker = 'match /{document=**} { allow read,write: if false; }';
  const i = r.indexOf(marker);
  if (i < 0) stop('Could not find the catch-all rule in firestore.rules.');
  const ls = r.lastIndexOf('\n', i) + 1;
  const block = fit(String.raw`    // ---- Love Meet: pet profiles are public only after the PetMeta team approves them ----
    match /loveMeetPets/{id} {
      allow read: if resource.data.status == 'approved' || reviewer();
      allow create: if request.resource.data.keys().hasOnly(['name','species','breed','gender','age','city','about','photo','status','createdAt'])
        && request.resource.data.name is string && request.resource.data.name.size() > 0 && request.resource.data.name.size() <= 60
        && request.resource.data.species in ['Dog','Cat','Rabbit','Bird','Tortoise']
        && request.resource.data.breed is string && request.resource.data.breed.size() <= 60
        && request.resource.data.gender in ['Male','Female']
        && request.resource.data.age is string && request.resource.data.age.size() <= 30
        && request.resource.data.city is string && request.resource.data.city.size() <= 80
        && request.resource.data.about is string && request.resource.data.about.size() <= 600
        && request.resource.data.photo is string && request.resource.data.photo.size() > 100 && request.resource.data.photo.size() <= 250000
        && request.resource.data.status == 'pending'
        && request.resource.data.createdAt == request.time;
      allow update, delete: if reviewer();
    }
    // Owner contact details: private, readable only by the PetMeta team.
    match /loveMeetOwners/{id} {
      allow create: if request.resource.data.keys().hasOnly(['petName','ownerName','phone','email','createdAt'])
        && request.resource.data.petName is string && request.resource.data.petName.size() <= 60
        && request.resource.data.ownerName is string && request.resource.data.ownerName.size() > 0 && request.resource.data.ownerName.size() <= 80
        && request.resource.data.phone is string && request.resource.data.phone.size() <= 20
        && request.resource.data.email is string && request.resource.data.email.size() <= 160
        && request.resource.data.email.matches('^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$')
        && request.resource.data.createdAt == request.time;
      allow read, update, delete: if reviewer();
    }
    // "Say hello" requests: private, readable only by the PetMeta team.
    match /loveMeetHellos/{id} {
      allow create: if request.resource.data.keys().hasOnly(['petId','petName','name','phone','email','city','message','status','createdAt'])
        && request.resource.data.petId is string && request.resource.data.petId.size() <= 80
        && request.resource.data.petName is string && request.resource.data.petName.size() <= 60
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
`, nlOf(r));
  writes.push(['firestore.rules', r.slice(0, ls) + block + r.slice(ls)]);
}
if (!writes.length) { console.log('Already applied. Nothing to do.'); process.exit(0); }
writes.forEach(([f, t]) => fs.writeFileSync(f, t));
console.log('Done. Updated: ' + writes.map(w => w[0]).join(', '));
