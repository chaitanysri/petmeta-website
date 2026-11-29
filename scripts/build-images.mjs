import {copyFile, mkdir, readFile, stat, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import sharp from 'sharp';

const root = fileURLToPath(new URL('../', import.meta.url));
const tiles = {
  petzone: ['food','accessories','grooming','hospitals','training','adoption','acquire','love-meet','more'],
  species: ['dog','cat','bird','fish','rabbit','tortoise'],
};
const exists = async file => stat(file).then(() => true, error => {
  if (error.code === 'ENOENT') return false;
  throw error;
});
const sourceRoot = path.join(root, 'assets-src');
const manifestFile = path.join(sourceRoot, 'prompts.json');
const entries = await exists(manifestFile) ? JSON.parse(await readFile(manifestFile,'utf8')) : [];
const tileReport = [];
const breeds = {};
const finals = new Set();

async function render(source, target, widths, crop) {
  const output = path.join(root,'public','shared-images',target);
  await mkdir(path.dirname(output), {recursive:true});
  for (const width of widths) {
    const image = sharp(source);
    if (crop) image.extract(crop);
    image.resize({width, withoutEnlargement:true});
    await Promise.all([
      image.clone().webp({quality:84}).toFile(output+'-'+width+'.webp'),
      image.clone().avif({quality:56}).toFile(output+'-'+width+'.avif'),
    ]);
  }
}

for (const [group, names] of Object.entries(tiles)) {
  for (const name of names) {
    const slot = group+'/'+name;
    const original = path.join(sourceRoot,slot+'.webp');
    const master = path.join(sourceRoot,slot+'.png');
    const final = await exists(master);
    const source = final ? master : original;
    const {width,height} = await sharp(source).metadata();
    if (final && (width !== height || width < 1024)) throw new Error('Permanent tile must be square and at least 1024 px: '+slot);
    const x = final ? 0 : Math.round(width*0.06);
    const y = final ? 0 : Math.round(height*0.06);
    const size = Math.min(width-2*x,height-2*y);
    const maximum = final ? size : Math.min(640,size);
    const crop = {left:Math.floor((width-size)/2),top:Math.floor((height-size)/2),width:size,height:size};
    const widths = [160,320,480,640,768,1024].filter(w=>w<=maximum);
    await render(source,slot,widths,crop);
    if(final)finals.add(name);
    tileReport.push({slot,width,height,final,widths});
  }
}
for (const entry of entries.filter(item=>item.kind==='breed')) {
  const file = path.join(root,entry.master);
  if (!await exists(file)) continue;
  const {width,height} = await sharp(file).metadata();
  if (width < 1200 || height < 1500 || width*5!==height*4) throw new Error('Invalid 4:5 breed master: '+entry.master);
  const widths = [240,480,768,1200].filter(w=>w<=width);
  await render(file,'breeds/'+entry.id,widths);
  breeds[entry.id] = widths;
  finals.add(entry.id);
}
await writeFile(path.join(root,'lib','shared-breed-images.json'),JSON.stringify(breeds,null,2)+'\n');
await writeFile(path.join(root,'lib','shared-tile-images.json'),JSON.stringify(Object.fromEntries(tileReport.map(item=>[item.slot,item.widths])),null,2)+'\n');
for (const item of tileReport) console.log(item.slot, item.width+'×'+item.height, item.final?'permanent':'temporary', item.widths.join('/'));
console.log(Object.keys(breeds).length+' permanent breed master(s) processed.');

if(entries.length){
  const missingTiles = new Map(tileReport.filter(tile=>!tile.final).map(tile=>[tile.slot,tile]));
  const missingRows = [];
  const exportRows = [];
  for(const entry of entries){
    const isFinal = finals.has(entry.id);
    const out = path.join(root,'export-for-app',entry.appTarget);
    exportRows.push('| '+entry.appAsset+' | '+entry.appTarget+' | '+(isFinal?'Ready':'Awaiting master')+' |');
    if(isFinal){
      const master = path.join(root,entry.master);
      await mkdir(path.dirname(out),{recursive:true});
      if(entry.kind==='breed')await copyFile(master,out);
      else await sharp(master).webp({quality:94}).toFile(out);
      continue;
    }
    const details = entry.kind==='breed'
      ? await sharp(path.join(root,'public',entry.placeholder.slice(1))).metadata().catch(()=>null)
      : missingTiles.get(entry.kind+'/'+entry.id);
    const current = details ? details.width+'×'+details.height : 'Missing (skeleton)';
    const label = entry.name || entry.id;
    missingRows.push('| '+label+' | '+entry.master+' | '+current+' | '+(entry.kind==='breed'?'1200×1500, 4:5':'1024×1024, 1:1')+' |');
  }

  const docs = [
    '# Missing images','','Provide the following exact PNG master files. Existing artwork serves as temporary imagery at native or smaller sizes.',
    '','The 15 current app tiles were inspected after a 6% crop from each edge. No bottom-right sparkle remained visible. Temporary tile derivatives are limited to 640 px.',
    '','| Slot | Required master | Current placeholder | Minimum |','| --- | --- | ---: | --- |',...missingRows,
    '','## Optional category photos','','The site uses image skeletons until these optional photos are supplied. Optional real photos are expected under public/category-photos/ as 16:10 WebP files.',
    '', ...['food','accessories','grooming','vet','toys','health','offers'].flatMap(group=>[0,1,2].map(index=>'- public/category-photos/'+group+'-'+index+'.webp')),
  ];
  await writeFile(path.join(root,'docs','MISSING-IMAGES.md'),docs.join('\n')+'\n');

  const readme = [
    '# PetMeta asset export for Android','','These files are emitted when qualifying permanent masters are present and npm run images:build runs. Pending entries are listed below.',
    '','Copy exported files under the matching assets/ paths. For atlas-only entries, add an individual portrait reference in the app. Keep the original atlas until all its consumers have migrated.',
    '','In pubspec.yaml list these directory entries under flutter.assets:',
    '','    - assets/home-tiles/',
    ...['dog','cat','bird','fish','rabbit','tortoise'].map(species=>'    - assets/new-pets/'+species+'/'),
    '','The website does not edit the app. The app developer should verify atlas lookups and rebuild after updating the app repository.',
    '','| Current Android asset or atlas | Export relative path | Status |','| --- | --- | --- |',...exportRows,
  ];
  await writeFile(path.join(root,'export-for-app','README.md'),readme.join('\n')+'\n');
}
