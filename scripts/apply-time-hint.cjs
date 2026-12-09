const fs = require('fs');
const stop = m => { console.error('STOPPED: ' + m + ' No files were changed.'); process.exit(1); };
const f = 'components/TrainingDetails.tsx';
let s = fs.readFileSync(f, 'utf8');
if (s.includes('That date has already passed')) { console.log('Already applied. Nothing to do.'); process.exit(0); }
const anchor = '<p className="training-form-wide training-time-note">';
const first = s.indexOf(anchor);
if (first < 0 || s.indexOf(anchor, first + 1) >= 0) stop('Could not find the time note in TrainingDetails.tsx (or it appears more than once).');
const hint = "{!!date&&(date<minimum||['09:00','11:00','14:00','16:00','18:00'].every(t=>new Date(date+'T'+t)<=new Date()))&&<p className=\"training-form-wide training-error\" role=\"alert\">{date<minimum?'That date has already passed. Pick today or a later date.':'No time slots are left today. Pick a later date.'}</p>}";
s = s.replace(anchor, hint + anchor);
fs.writeFileSync(f, s);
console.log('Done. Updated: ' + f);