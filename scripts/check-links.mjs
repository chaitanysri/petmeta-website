import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const root = new URL('../',import.meta.url);
const profiles = JSON.parse(await readFile(new URL('lib/pet-breed-catalog.json',root),'utf8'));
const cards = JSON.parse(await readFile(new URL('lib/pet-breed-cards.json',root),'utf8'));
assert.deepEqual(cards,profiles.map(({id,name,breed,species,price,image})=>({id,name,breed,species,price,image})),'Card catalog is out of sync');
const url = process.argv[2] || process.env.PETMETA_CHECK_URL;
assert.ok(url,'Start the site and run npm run check:links -- http://127.0.0.1:3000');
const expected = {dog:50,cat:40,bird:30,fish:25,rabbit:17,tortoise:20};
assert.equal(profiles.length,182);
assert.equal(new Set(profiles.map(p=>p.id)).size,182);
async function get(path) {
  const response = await fetch(new URL(path,url),{signal:AbortSignal.timeout(120000)});
  assert.equal(response.status,200,path);
  return response.text();
}
for (const [species,count] of Object.entries(expected)) {
  const items = profiles.filter(p=>p.species.toLowerCase()===species);
  assert.equal(items.length,count,species);
  await get('/pets/'+species);
  for (let i=0;i<items.length;i+=6) {
    await Promise.all(items.slice(i,i+6).map(async ({id,name,species})=>{
      const path='/pets/details/'+encodeURIComponent(id);
      const body=await get(path);
      const marker = body.match(/<meta name="petmeta-profile" content="([^"]+)"/)?.[1];
      assert.ok(marker,'Missing detail identity: '+path);
      const decoded = marker.replace(/&(quot|amp|lt|gt|#x27|#39);/g,(_match,key)=>({quot:'"',amp:'&',lt:'<',gt:'>','#x27':"'",'#39':"'"}[key]));
      assert.deepEqual(JSON.parse(decoded),{id,name,species},'Wrong detail profile: '+path);
    }));
  }
  console.log(species+': '+count+' detail destinations verified');
}
for (const path of ['/pets','/food','/accessories','/pets/adoption','/pets/acquire','/pet-zone','/pet-zone/love-meet']) await get(path);
console.log('182 catalog detail destinations and related local routes passed.');
