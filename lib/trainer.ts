import {doc,getDoc,setDoc,updateDoc,collection,onSnapshot,query,where,type Unsubscribe} from 'firebase/firestore';
import {db} from './firebase';

export const trainerSpecies=['Dog','Cat','Rabbit','Tortoise','Fish','Bird'] as const;
export const trainerModes=['Home training','Training centre','Online guidance'] as const;
export type TrainerStatus='pending'|'approved'|'suspended';
export type TrainerProfile={uid:string;name:string;email:string;phone:string;city:string;experience:string;bio:string;certification:string;profileLink:string;documents:string[];species:string[];modes:string[];status:TrainerStatus;createdAt:string;updatedAt:string};
export type DocImages={certificate?:string;idProof?:string};
export type RequestStatus='pending'|'confirmed'|'completed'|'cancelled';
export type RemoteRequest={id:string;customerUid:string;email:string;pet:string;species:string;programId:string;programName:string;price:number;date:string;time:string;mode:string;notes:string;status:RequestStatus;trainerUid:string;trainerName:string;trainerPhone:string;createdAt:string;updatedAt:string};
export type ProfileDraft=Pick<TrainerProfile,'name'|'phone'|'city'|'experience'|'bio'|'certification'|'profileLink'|'species'|'modes'>;

export const emptyDraft:ProfileDraft={name:'',phone:'',city:'',experience:'',bio:'',certification:'',profileLink:'',species:[],modes:[]};
const stamp=()=>new Date().toISOString();

export function firestoreMessage(error:unknown):string{
  const code=(error as {code?:string})?.code;
  if(code==='permission-denied') return 'This action isn’t available yet. The PetMeta team needs to publish the latest database rules, or your account doesn’t have access.';
  if(code==='unavailable'||code==='deadline-exceeded') return 'We can’t reach the server right now. Check your connection and try again.';
  return 'Something went wrong. Please try again.';
}

export function validateAbout(d:ProfileDraft):string|null{
  if(d.name.trim().length<2||d.name.length>80) return 'Enter your full name.';
  if(!/^[0-9+()\-\s]{7,20}$/.test(d.phone.trim())) return 'Enter a valid phone number.';
  if(d.city.trim().length<2||d.city.length>80) return 'Enter the city you work in.';
  const years=Number(d.experience);
  if(!d.experience.trim()||!Number.isFinite(years)||years<0||years>60) return 'Enter your years of experience (0–60).';
  if(!d.species.length) return 'Choose at least one kind of pet you train.';
  if(!d.modes.length) return 'Choose at least one training type you offer.';
  return null;
}
export function validateVerification(d:ProfileDraft):string|null{
  if(d.certification.trim().length<2||d.certification.length>120) return 'Enter your certification or qualification. Write “None” if you don’t have a formal one.';
  if(d.profileLink.trim()&&(!/^https?:\/\/[^\s]+$/i.test(d.profileLink.trim())||d.profileLink.length>200)) return 'Enter a full website or social link starting with https://';
  if(d.bio.length>600) return 'Keep your introduction under 600 characters.';
  return null;
}
export const validateProfile=(d:ProfileDraft):string|null=>validateAbout(d)||validateVerification(d);

export async function getTrainer(uid:string):Promise<TrainerProfile|null>{
  const snap=await getDoc(doc(db,'trainers',uid));
  return snap.exists()?snap.data() as TrainerProfile:null;
}
const cleanDocs=(docs:DocImages):DocImages=>{const out:DocImages={};if(docs.certificate)out.certificate=docs.certificate;if(docs.idProof)out.idProof=docs.idProof;return out;};
async function saveDocs(uid:string,docs:DocImages){const clean=cleanDocs(docs);if(!Object.keys(clean).length)return;await setDoc(doc(db,'trainerDocuments',uid),{uid,...clean,updatedAt:stamp()},{merge:true});}
export async function createTrainer(uid:string,email:string,d:ProfileDraft,docs:DocImages={}):Promise<TrainerProfile>{
  await saveDocs(uid,docs);
  const profile:TrainerProfile={uid,email:email.trim(),name:d.name.trim(),phone:d.phone.trim(),city:d.city.trim(),experience:d.experience.trim(),bio:d.bio.trim(),certification:d.certification.trim(),profileLink:d.profileLink.trim(),documents:Object.keys(cleanDocs(docs)),species:d.species,modes:d.modes,status:'pending',createdAt:stamp(),updatedAt:stamp()};
  await setDoc(doc(db,'trainers',uid),profile);
  return profile;
}
export async function updateTrainer(profile:TrainerProfile,d:ProfileDraft,docs:DocImages={}):Promise<TrainerProfile>{
  await saveDocs(profile.uid,docs);
  const documents=Array.from(new Set([...(profile.documents||[]),...Object.keys(cleanDocs(docs))]));
  const next:TrainerProfile={...profile,name:d.name.trim(),phone:d.phone.trim(),city:d.city.trim(),experience:d.experience.trim(),bio:d.bio.trim(),certification:d.certification.trim(),profileLink:d.profileLink.trim(),documents,species:d.species,modes:d.modes,updatedAt:stamp()};
  await setDoc(doc(db,'trainers',profile.uid),next);
  return next;
}
export async function getTrainerDocuments(uid:string):Promise<DocImages>{
  const snap=await getDoc(doc(db,'trainerDocuments',uid));
  return snap.exists()?(snap.data() as DocImages):{};
}
/** Shrinks a photo of a document so it fits comfortably in the database (about 150-400 KB). */
export async function compressImage(file:File):Promise<string>{
  if(!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error('Upload a JPG, PNG or WebP photo of your document.');
  if(file.size>15_000_000) throw new Error('That photo is too large. Choose one under 15 MB.');
  const bitmap=await createImageBitmap(file);
  for(const [max,quality] of [[1400,.72],[1100,.65],[800,.6],[640,.55]] as const){
    const scale=Math.min(1,max/Math.max(bitmap.width,bitmap.height));
    const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
    const ctx=canvas.getContext('2d');if(!ctx) throw new Error('Your browser could not process this photo.');
    ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
    const url=canvas.toDataURL('image/jpeg',quality);
    if(url.length<=450_000) return url;
  }
  throw new Error('That photo is too detailed to upload. Try a clearer, smaller photo.');
}
export async function setTrainerStatus(uid:string,status:TrainerStatus){await updateDoc(doc(db,'trainers',uid),{status,updatedAt:stamp()});}

export function watchTrainers(cb:(rows:TrainerProfile[])=>void,err:(e:unknown)=>void):Unsubscribe{
  return onSnapshot(collection(db,'trainers'),s=>cb(s.docs.map(d=>d.data() as TrainerProfile)),err);
}
export function watchOpenRequests(cb:(rows:RemoteRequest[])=>void,err:(e:unknown)=>void):Unsubscribe{
  return onSnapshot(query(collection(db,'trainingRequests'),where('status','==','pending')),s=>cb(s.docs.map(d=>d.data() as RemoteRequest)),err);
}
export function watchTrainerRequests(uid:string,cb:(rows:RemoteRequest[])=>void,err:(e:unknown)=>void):Unsubscribe{
  return onSnapshot(query(collection(db,'trainingRequests'),where('trainerUid','==',uid)),s=>cb(s.docs.map(d=>d.data() as RemoteRequest)),err);
}
export function watchCustomerRequests(uid:string,cb:(rows:RemoteRequest[])=>void,err:(e:unknown)=>void):Unsubscribe{
  return onSnapshot(query(collection(db,'trainingRequests'),where('customerUid','==',uid)),s=>cb(s.docs.map(d=>d.data() as RemoteRequest)),err);
}
export async function sendRequest(request:RemoteRequest){await setDoc(doc(db,'trainingRequests',request.id),request);}
export async function acceptRequest(id:string,t:TrainerProfile){await updateDoc(doc(db,'trainingRequests',id),{status:'confirmed',trainerUid:t.uid,trainerName:t.name,trainerPhone:t.phone,updatedAt:stamp()});}
export async function releaseRequest(id:string){await updateDoc(doc(db,'trainingRequests',id),{status:'pending',trainerUid:'',trainerName:'',trainerPhone:'',updatedAt:stamp()});}
export async function completeRequest(id:string){await updateDoc(doc(db,'trainingRequests',id),{status:'completed',updatedAt:stamp()});}
export async function cancelRequest(id:string){await updateDoc(doc(db,'trainingRequests',id),{status:'cancelled',updatedAt:stamp()});}

export const dateText=(iso:string)=>{const d=new Date(`${iso}T00:00`);return Number.isFinite(+d)?d.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}):iso;};
export const startsAt=(r:{date:string;time:string})=>new Date(`${r.date}T${r.time}`).getTime();
