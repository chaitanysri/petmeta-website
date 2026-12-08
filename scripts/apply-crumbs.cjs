const fs = require('fs');
const stop = m => { console.error('STOPPED: ' + m + ' No files were changed.'); process.exit(1); };
const writes = [];

const hf = 'components/HomeDiscovery.tsx';
let h = fs.readFileSync(hf, 'utf8');
const btn = '<Link href="/pet-zone" aria-label="Browse all Pet Zone services">Explore services <ArrowRight size={19}/></Link>';
if (h.includes(btn)) writes.push([hf, h.replace(btn, '')]);
else if (!h.includes('Explore services')) console.log('Explore services already removed.');
else stop('Found "Explore services" but not in the expected form in HomeDiscovery.tsx.');

const af = 'components/AdoptionView.tsx';
let a = fs.readFileSync(af, 'utf8');
const back = '<Link className="ad-back" href="/pets"><ArrowLeft size={15} aria-hidden="true"/> Back to pets</Link>';
const crumbs = '<nav className="ad-crumbs" aria-label="Breadcrumb"><Link href="/home">Home</Link><span aria-hidden="true">\u203A</span><span aria-current="page">Adoption</span></nav>';
const h1 = '<h1 className="ad-title">';
let a2 = a;
if (a2.includes(back)) {
  a2 = a2.replace(back, crumbs);
  a2 = a2.replace('import {ArrowLeft,ArrowRight,', 'import {ArrowRight,');
} else if (!a2.includes('ad-crumbs')) {
  if (!a2.includes(h1)) stop('Could not find the Adoption headline in AdoptionView.tsx.');
  const nl = a2.includes('\r\n') ? '\r\n' : '\n';
  a2 = a2.replace(h1, crumbs + nl + '        ' + h1);
}
if (a2 !== a) writes.push([af, a2]);

const cf = 'app/adoption.css';
let c = fs.readFileSync(cf, 'utf8');
if (!c.includes('.ad-crumbs')) {
  const nl = c.includes('\r\n') ? '\r\n' : '\n';
  c += nl + '/* Breadcrumb: Home > Adoption */' + nl +
    '.ad .ad-crumbs{display:flex;align-items:center;flex-wrap:wrap;gap:8px;font-size:14px;color:var(--ad-ink-soft);margin-bottom:18px}' + nl +
    '.ad .ad-crumbs a{color:inherit;text-decoration:none}' + nl +
    '.ad .ad-crumbs a:hover{color:var(--ad-ink);text-decoration:underline}' + nl +
    '.ad .ad-crumbs [aria-current]{color:var(--ad-ink);font-weight:800}' + nl;
  writes.push([cf, c]);
}

if (!writes.length) { console.log('Already applied. Nothing to do.'); process.exit(0); }
writes.forEach(([f, t]) => fs.writeFileSync(f, t));
console.log('Done. Updated: ' + writes.map(w => w[0]).join(', '));