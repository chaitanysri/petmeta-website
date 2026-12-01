import {constants} from 'node:fs';
import {access,link,mkdir,readFile,unlink,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomUUID} from 'node:crypto';
import sharp from 'sharp';

const root = fileURLToPath(new URL('../',import.meta.url));
const entries = JSON.parse(await readFile(path.join(root,'assets-src','prompts.json'),'utf8'));
const filter = process.argv.slice(2);
const selected = filter.length ? entries.filter(entry => filter.includes(entry.id)) : entries;
if (filter.some(id => !selected.some(entry => entry.id===id))) throw new Error('An image slot was not found in assets-src/prompts.json.');
const key = process.env.OPENAI_API_KEY;
const model = process.env.OPENAI_IMAGE_MODEL || 'gpt-image-2';
const exists = async file => access(file,constants.F_OK).then(()=>true,error=>{
  if(error.code==='ENOENT')return false;
  throw error;
});

for (const entry of selected) {
  if (!/^assets-src\/(petzone|species|breeds)\/[a-z0-9/-]+\.png$/.test(entry.master)) {
    throw new Error('Invalid path for image slot '+entry.id);
  }
  const file = path.join(root,entry.master);
  if (await exists(file)) {
    console.log('Existing master retained: '+entry.master);
    continue;
  }
  if (!key) throw new Error('Set OPENAI_API_KEY before generating image masters.');

  const response = await fetch('https://api.openai.com/v1/images/generations',{
    method:'POST',
    headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
    body:JSON.stringify({model, prompt:entry.prompt, size:entry.size, quality:'high', output_format:'png', n:1}),
    signal:AbortSignal.timeout(240000),
  });
  if(!response.ok) throw new Error('Image request failed for '+entry.id+' (HTTP '+response.status+').');
  const encoded = (await response.json()).data?.[0]?.b64_json;
  if(!encoded) throw new Error('No image returned for '+entry.id);
  const image = Buffer.from(encoded,'base64');
  const {width,height,format} = await sharp(image).metadata();
  const valid = entry.kind==='breed' ? width>=1200&&height>=1500&&width*5===height*4 : width>=1024&&width===height;
  if(!valid||format!=='png') throw new Error('Generated file does not meet the master requirements for '+entry.id);
  await mkdir(path.dirname(file),{recursive:true});
  const temp = file+'.'+randomUUID()+'.tmp';
  try{
    await writeFile(temp,image,{flag:'wx'});
    await link(temp,file);
    console.log('Wrote '+entry.master);
  }catch(error){
    if(error.code!=='EEXIST')throw error;
    console.log('Existing master retained: '+entry.master);
  }finally{
    await unlink(temp).catch(error=>{if(error.code!=='ENOENT')throw error;});
  }
}
