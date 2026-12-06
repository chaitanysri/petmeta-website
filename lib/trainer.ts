import {doc,getDoc,setDoc,updateDoc,collection,onSnapshot,query,where,type Unsubscribe} from 'firebase/firestore';
import {db} from './firebase';

export const trainerSpecies=['Dog','Cat','Rabbit','Tortoise','Fish','Bird'] as const;
export const trainerModes=['Home training','Training centre','Online guidance'] as const;
export type TrainerStatus='pending'|'approved'|'suspended';
export type TrainerProfile={uid:string;name:string;email:string;phone:string;city:string;experience:string;bio:string;species:string[];modes:string[];status:TrainerStatus;createdAt:string;updatedAt:string};
export type RequestStatus='pending'|'confirmed'|'completed'|'cancelled';
export type RemoteRequest={id:string;customerUid:string;email:string;pet:string;species:string;programId:string;programName:string;price:number;date:string;time:string;mode:string;notes:string;status:RequestStatus;trainerUid:string;trainerName:string;trainerPhone:string;createdAt:string;updatedAt:string};
export type ProfileDraft=Pick<TrainerProfile,'name'|'phone'|'city'|'experience'|'bio'|'species'|'modes'>;

export const emptyDraft:ProfileDraft={name:'',phone:'',city:'',experience:'',bio:'',species:[],modes:[]};
const stamp=()=>new Date().toISOString();

export function firestoreMessage(error:unknown):string{
  const code=(error as {code?:string})?.code;
  if(code==='permission-denied') return 'This action isn’t available yet. The PetMeta team needs to publish the latest database rules, or your account doesn’t have access.';
  if(code==='unavailable'||code==='deadline-exceeded') return 'We can’t reach the server right now. Check your connection and try again.';
  return 'Something went wrong. Please try again.';
}

export function validateProfile(d:ProfileDraft):string|null{
  if(d.name.trim().length<2||d.name.length>80) return 'Enter your full name.';
  if(!/^[0-9+()\-\s]{7,20}$/.test(d.phone.trim())) return 'Enter a valid phone number.';
  if(d.city.trim().length<2||d.city.length>80) return 'Enter the city you work in.';
  const years=Number(d.experience);
  if(!d.experience.trim()||!Number.isFinite(years)||years<0||years>60) return 'Enter your years of experience (0–60).';
  if(!d.species.length) return 'Choose at least one kind of pet you train.';
  if(!d.modes.length) return 'Choose at least one training type you offer.';
  if(d.bio.length>600) return 'Keep your introduction under 600 characters.';
  return null;
}

export async function getTrainer(uid:string):Promise<TrainerProfile|null>{
  const snap=await getDoc(doc(db,'trainers',uid));
  return snap.exists()?snap.data() as TrainerProfile:null;
}
export async function createTrainer(uid:string,email:string,d:ProfileDraft):Promise<TrainerProfile>{
  const profile:TrainerProfile={uid,email:email.trim(),name:d.name.trim(),phone:d.phone.trim(),city:d.city.trim(),experience:d.experience.trim(),bio:d.bio.trim(),species:d.species,modes:d.modes,status:'pending',createdAt:stamp(),updatedAt:stamp()};
  await setDoc(doc(db,'trainers',uid),profile);
  return profile;
}
export async function updateTrainer(profile:TrainerProfile,d:ProfileDraft):Promise<TrainerProfile>{
  const next:TrainerProfile={...profile,name:d.name.trim(),phone:d.phone.trim(),city:d.city.trim(),experience:d.experience.trim(),bio:d.bio.trim(),species:d.species,modes:d.modes,updatedAt:stamp()};
  await setDoc(doc(db,'trainers',profile.uid),next);
  return next;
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
