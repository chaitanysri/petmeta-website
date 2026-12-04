// Gives one PetMeta account permission to approve partners at /admin.
// Usage (once, from the project folder):
//   1. Firebase Console -> Project settings -> Service accounts -> Generate new private key. Save it OUTSIDE the repo.
//   2. $env:GOOGLE_APPLICATION_CREDENTIALS="D:\keys\petmeta-admin.json"
//   3. node scripts/grant-admin.cjs you@example.com
// The person must sign out and back in at /admin afterwards. Never commit the key file.
const path=require('path');
const load=require('node:module').createRequire(path.resolve('business-backend/package.json'));
const {initializeApp,applicationDefault}=load('firebase-admin/app');
const {getAuth}=load('firebase-admin/auth');
const email=process.argv[2];
if(!email){console.error('Usage: node scripts/grant-admin.cjs <email>');process.exit(1)}
initializeApp({credential:applicationDefault()});
(async()=>{const auth=getAuth();const user=await auth.getUserByEmail(email);await auth.setCustomUserClaims(user.uid,{...(user.customClaims||{}),petmetaAdmin:true});console.log('petmetaAdmin granted to',email,'(uid',user.uid+'). Sign out and back in.')})().catch(e=>{console.error(e.message);process.exit(1)});
