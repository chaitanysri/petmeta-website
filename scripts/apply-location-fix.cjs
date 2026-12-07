// Patches components/DeliveryHome.tsx so "Use my location" shows a place name instead of coordinates.
// Safe to run twice. Stops without changing anything if the file does not look as expected.
const fs=require('fs');
const file='components/DeliveryHome.tsx';
let s=fs.readFileSync(file,'utf8');
if(s.includes('reverseGeocode')){console.log('Already patched. Nothing to do.');process.exit(0);}
const nl=s.includes('\r\n')?'\r\n':'\n';
const fail=m=>{console.error('STOPPED: '+m+' No changes were made.');process.exit(1);};

const lines=s.split(nl);
const iLocate=lines.findIndex(l=>l.startsWith(' function locate(){'));
if(iLocate<0)fail('Could not find the locate() function.');
const iSet=lines.findIndex(l=>l.startsWith(' const setLocationOpen='));
if(iSet<0)fail('Could not find setLocationOpen.');
if(!lines[0].includes("'use client'"))fail('Unexpected file start.');

lines[iLocate]=" function locate(){sessionStorage.setItem('pm-location-asked','yes');if(!navigator.geolocation){setNotice('Location is not supported. Enter your area manually.');return}setAddress('Finding your area…');navigator.geolocation.getCurrentPosition(async p=>{const lat=p.coords.latitude,lng=p.coords.longitude;setLocation({lat,lng});setLocationOpen(false);const place=await reverseGeocode(lat,lng);if(place){setAddress(place.label);setDetected(place.full)}else{setAddress('Current location');setDetected('');setNotice('We found you but could not get the area name. You can type your area instead.')}},()=>{setAddress('Choose your location');setNotice('Location access was unavailable. You can enter your area manually.');},{enableHighAccuracy:true,timeout:15000,maximumAge:30000})}";
lines.splice(iSet+1,0," const [detected,setDetected]=useState('');");
lines.splice(1,0,"import {reverseGeocode} from '../lib/reverse-geocode';");
s=lines.join(nl);

const btn='<button className="primary-home" onClick={locate}><Navigation size={17}/> Use my location</button>';
if(!s.includes(btn))fail('Could not find the "Use my location" button.');
s=s.replace(btn,btn+'{detected&&<p style={{fontSize:13,lineHeight:1.5,margin:"8px 0 0"}}><b>Detected:</b> {detected}</p>}');
s=s.replace('if(value){setAddress(value);setLocationOpen(false)','if(value){setAddress(value);setDetected(\'\');setLocationOpen(false)');
fs.writeFileSync(file,s);
console.log('Done. DeliveryHome.tsx patched.');
