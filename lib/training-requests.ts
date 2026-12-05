import {addDoc,collection,doc,getDoc,onSnapshot,query,serverTimestamp,updateDoc,where,type Unsubscribe} from 'firebase/firestore';
import {auth,db} from './firebase';
import {trainingModes,validateTrainingRequest,type TrainingMode,type TrainingProgram} from './training';

export type RequestStatus='Pending'|'Accepted'|'Rescheduled'|'Declined'|'Cancelled'|'Completed';
export type TrainingBooking={
  id:string;customerUid:string;email:string;pet:string;species:string;programId:string;programName:string;price:number;
  mode:TrainingMode;date:string;time:string;notes:string;status:RequestStatus;createdAtMs:number;
  trainerUid?:string;trainerName?:string;trainerNote?:string;proposedDate?:string;proposedTime?:string;
};
export type BookingInput={pet:string;email:string;date:string;time:string;mode:TrainingMode;notes:string};

export const ACTIVE_STATUSES:RequestStatus[]=['Pending','Accepted','Rescheduled'];
export const statusLabel:Record<RequestStatus,string>={
  Pending:'Awaiting trainer response',Accepted:'Trainer accepted',Rescheduled:'New time suggested',
  Declined:'Trainer declined',Cancelled:'Cancelled',Completed:'Completed',
};
export const startMs=(item:Pick<TrainingBooking,'date'|'time'>)=>new Date(`${item.date}T${item.time}`).getTime();

function fromDoc(id:string,data:Record<string,unknown>):TrainingBooking{
  const created=data.createdAt as {toMillis?:()=>number}|undefined;
  const text=(key:string)=>typeof data[key]==='string'?data[key] as string:undefined;
  return {
    id,customerUid:String(data.customerUid||''),email:String(data.email||''),pet:String(data.pet||''),species:String(data.species||''),
    programId:String(data.programId||''),programName:String(data.programName||''),price:Number(data.price)||0,
    mode:(trainingModes.includes(data.mode as TrainingMode)?data.mode:'Home training') as TrainingMode,
    date:String(data.date||''),time:String(data.time||''),notes:String(data.notes||''),
    status:(['Pending','Accepted','Rescheduled','Declined','Cancelled','Completed'].includes(String(data.status))?data.status:'Pending') as RequestStatus,
    createdAtMs:created?.toMillis?.()||0,
    trainerUid:text('trainerUid'),trainerName:text('trainerName'),trainerNote:text('trainerNote'),
    proposedDate:text('proposedDate'),proposedTime:text('proposedTime'),
  };
}
const friendly=(error:unknown)=>{
  const code=(error as {code?:string})?.code||'';
  if(code==='permission-denied')return new Error('You don’t have permission to do that, or the request has already changed. Refresh and try again.');
  if(code==='unavailable')return new Error('You appear to be offline. Check your connection and try again.');
  return error instanceof Error?error:new Error('Something went wrong. Please try again.');
};

/* ---------- customer ---------- */
export async function submitBooking(program:TrainingProgram,input:BookingInput):Promise<string>{
  const user=auth.currentUser;
  if(!user)throw new Error('Sign in to send your request to a trainer.');
  const clean={...input,pet:input.pet.trim(),email:input.email.trim(),notes:input.notes.trim()};
  const problem=validateTrainingRequest(clean);
  if(problem)throw new Error(problem);
  try{
    const ref=await addDoc(collection(db,'trainingRequests'),{
      customerUid:user.uid,email:clean.email,pet:clean.pet,species:program.species,programId:program.id,programName:program.name,
      price:program.price,mode:clean.mode,date:clean.date,time:clean.time,notes:clean.notes,status:'Pending',
      createdAt:serverTimestamp(),updatedAt:serverTimestamp(),
    });
    return ref.id;
  }catch(error){throw friendly(error);}
}
export function watchMyBookings(uid:string,onData:(items:TrainingBooking[])=>void,onError:(error:Error)=>void):Unsubscribe{
  return onSnapshot(query(collection(db,'trainingRequests'),where('customerUid','==',uid)),
    snap=>onData(snap.docs.map(d=>fromDoc(d.id,d.data()))),error=>onError(friendly(error)));
}
export async function cancelBooking(id:string){
  try{await updateDoc(doc(db,'trainingRequests',id),{status:'Cancelled',updatedAt:serverTimestamp()});}catch(error){throw friendly(error);}
}
export async function acceptNewTime(item:TrainingBooking){
  if(!item.proposedDate||!item.proposedTime)throw new Error('There is no new time to accept.');
  try{await updateDoc(doc(db,'trainingRequests',item.id),{status:'Accepted',date:item.proposedDate,time:item.proposedTime,updatedAt:serverTimestamp()});}catch(error){throw friendly(error);}
}

/* ---------- trainer ---------- */
export async function trainerProfile(uid:string):Promise<{name:string}|null>{
  try{
    const snap=await getDoc(doc(db,'trainers',uid));
    if(!snap.exists()||snap.data().active!==true)return null;
    return {name:String(snap.data().name||'Trainer')};
  }catch{return null;}
}
export function watchAllBookings(onData:(items:TrainingBooking[])=>void,onError:(error:Error)=>void):Unsubscribe{
  return onSnapshot(collection(db,'trainingRequests'),
    snap=>onData(snap.docs.map(d=>fromDoc(d.id,d.data()))),error=>onError(friendly(error)));
}
export type TrainerResponse=
  |{kind:'accept'|'decline'|'complete';note:string}
  |{kind:'reschedule';note:string;date:string;time:string};
export async function respondToBooking(id:string,trainerName:string,response:TrainerResponse){
  const user=auth.currentUser;
  if(!user)throw new Error('Sign in to respond.');
  const note=response.note.trim().slice(0,500);
  const base={trainerUid:user.uid,trainerName,trainerNote:note,respondedAt:serverTimestamp(),updatedAt:serverTimestamp()};
  const status:RequestStatus=response.kind==='accept'?'Accepted':response.kind==='decline'?'Declined':response.kind==='complete'?'Completed':'Rescheduled';
  const extra=response.kind==='reschedule'?{proposedDate:response.date,proposedTime:response.time}:{};
  if(response.kind==='reschedule'){
    const problem=validateTrainingRequest({pet:'x',email:'a@b.co',mode:'Home training',notes:'',date:response.date,time:response.time});
    if(problem)throw new Error('Choose a valid future date and time to suggest.');
  }
  try{await updateDoc(doc(db,'trainingRequests',id),{...base,...extra,status});}catch(error){throw friendly(error);}
}
