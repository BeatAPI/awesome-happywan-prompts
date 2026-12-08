/**
 * [INPUT]: Case and gallery manifests, generated READMEs, public CDN responses.
 * [OUTPUT]: Failing exit status on stale or unequal README entries, invalid sources or media.
 * [POS]: Local gallery acceptance, run with node scripts/validate.mjs.
 * [PROTOCOL]: Keep the canonical host and content hash rules aligned with the site.
 */
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {cases,filenames,gallery,read,render} from './build.mjs';
const urls=new Set([gallery.hero,gallery.socialPreview]);
const identities=new Set();
const pattern=/^https:\/\/cdn\.beatapi\.io\/prompt-gallery\/happywan\/([a-f0-9]{64})\.(webp|mp4)$/;
assert(cases.length>0);
assert.equal(gallery.repository.homepage,'https://beatapi.io/happywan-prompts');
const socialPreview = await readFile(new URL('../assets/social-preview.png',import.meta.url));
assert.equal(socialPreview.toString('ascii',1,4),'PNG');
assert.equal(socialPreview.readUInt32BE(16),1280);
assert.equal(socialPreview.readUInt32BE(20),640);
assert.equal(new Set(cases.map(c=>c.id)).size,cases.length);
assert.equal(new Set(cases.map(c=>c.video)).size,cases.length);
for(const c of cases){
  assert.ok(['Black Falcon','HappyWan'].includes(c.model));
  const source = new URL(c.sourceUrl);
  assert.equal(source.protocol,'https:');
  assert.equal(source.hostname,{X:'x.com',YouTube:'www.youtube.com',Bilibili:'www.bilibili.com',Douyin:'www.douyin.com'}[c.platform]);
  assert(c.author.trim());
  if(c.platform==='X'){
    assert.match(source.pathname,/^\/[\w]+\/status\/\d+$/);
    assert.equal(c.author,'@'+source.pathname.split('/')[1]);
  }
  if(c.platform==='YouTube')assert(source.pathname==='/watch' && source.searchParams.get('v'));
  if(c.platform==='Douyin')assert.match(source.pathname,/^\/video\/\d+$/);
  if(c.platform==='Bilibili')assert.match(source.pathname,/^\/video\/BV\w+\/$/);
  assert(c.attachment>=1 && c.durationSeconds>0 && Date.parse(c.publishedAt)>0);
  identities.add(c.sourceUrl+'#'+c.attachment);
  assert.equal(Boolean(c.prompt),c.promptSources.length>0);
  for(const lang of ['en','zh','ja'])assert(c.title[lang]?.trim() && c.summary[lang]?.trim());
  assert.match(c.video,/\.mp4$/);assert.match(c.poster,/\.webp$/);
  urls.add(c.video);urls.add(c.poster);
}
assert.equal(identities.size,cases.length);
for(const [lang,file] of Object.entries(filenames)){
  const raw=await read(file);
  assert.equal(raw,render(lang),file+' differs from the manifest');
  const page = new URL(gallery.repository.homepage);
  if(lang === 'zh') page.pathname = '/zh' + page.pathname;
  const utm='?utm_source=github&utm_medium=readme&utm_campaign=awesome-happywan-prompts';
  for(const [,href] of raw.matchAll(/(https:\/\/beatapi\.io\/[^)"\s]+)/g)){
    if (href === 'https://beatapi.io/mcp') continue; // Copyable Streamable HTTP endpoint.
    assert.equal(new URL(href).search,utm,href);
  }
  assert.ok(!/<a href="https:\/\/cdn\.beatapi\.io\/[^"]+\.mp4"/.test(raw));
  const watchLinks=[...raw.matchAll(/<a href="([^"]+)">(?:Watch on BeatAPI →|在 BeatAPI 观看 →)<\/a>/g)].map(m=>m[1]);
  assert.deepEqual(watchLinks,cases.map(item=>page.href+utm+'#'+item.id));
  const targets = [...raw.matchAll(/<td[^>]*><a href="([^"]+)">/g)].map(match => match[1]);
  assert.deepEqual(targets, cases.map(item => page.href + utm + '#' + item.id));
  const galleryCta = raw.indexOf(lang === 'zh' ? '**[前往 BeatAPI 观看' : '**[Watch all ');
  const modelCta = raw.indexOf('**[HappyWan API](');
  assert.ok(galleryCta >= 0 && modelCta > galleryCta, 'Gallery CTA must appear above the live model API link');
  assert.deepEqual(Array.from(raw.matchAll(/<img width="100%" src="([^"]+)"/g),m=>m[1]),[gallery.hero,...cases.map(c=>c.poster)]);
}
const queue=[...urls];
await Promise.all(Array.from({length:4},async()=>{
  while(queue.length){
    const url=queue.pop();const match=pattern.exec(url);assert(match,'Unexpected media URL: '+url);
    const response=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(120000)});
    assert.equal(response.status,200,url);
    assert.equal(response.headers.get('content-type')?.split(';')[0],match[2]==='mp4'?'video/mp4':'image/webp');
    assert.equal(createHash('sha256').update(Buffer.from(await response.arrayBuffer())).digest('hex'),match[1],url);
  }
}));
console.log(cases.length+' cases, two matching READMEs, '+urls.size+' owned assets returned HTTP 200 with the expected MIME type and SHA-256.');
