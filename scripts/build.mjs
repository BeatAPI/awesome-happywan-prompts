/**
 * [INPUT]: Reviewed case and gallery manifests.
 * [OUTPUT]: English and Chinese GitHub galleries with native copyable prompt blocks.
 * [POS]: Local README build, run with node scripts/build.mjs.
 * [PROTOCOL]: Run validate.mjs after editing the manifests or this renderer.
 */
import {readFile,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
const root = new URL('../',import.meta.url);
export const read = (path) => readFile(new URL(path, root),'utf8');
export const cases = JSON.parse(await read('data/cases.json'));
export const gallery = JSON.parse(await read('data/gallery.json'));
export const filenames={en:'README.md',zh:'README.zh-CN.md'};
const siblings = {'Seedance 3':'seedance-3','Seedance 2.5':'seedance-2-5','MAGI-2':'magi-2','FLUX 3.1':'flux-3-1','Wan 3.0':'wan-3-0'};
const categories={scifi:['Science fiction','科幻'],animation:['Animation','动画'],action:['Action','动作'],everyday:['Everyday life','日常'],visual:['Visual effects','视觉特效']};
const escape=(s)=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export function render(lang) {
  const zh=lang==='zh';
  const site='https://beatapi.io'+(zh?'/zh':'');
  const collection=site+'/happywan-prompts';
  const text=(en,cn)=>zh?cn:en;
  const absent='Prompt not publicly disclosed in source post';
  const pageLink='['+text('Watch all '+cases.length+' videos on BeatAPI →','前往 BeatAPI 观看全部 '+cases.length+' 段视频 →')+']('+collection+')';
  const card=(c)=>{
    const prompt=c.prompt?'<a href="#prompt-'+c.id+'">'+text('Read &amp; copy prompt','查看并复制原始提示词')+'</a>':text(absent,'原帖未公开完整提示词');
    return '<td width="33%" valign="top"><a href="'+collection+'#'+c.id+'"><img width="100%" src="'+c.poster+'" alt="'+escape(c.title[lang])+'"></a><br><strong>'+escape(c.title[lang])+'</strong><br><sub>Black Falcon · '+categories[c.category][Number(zh)]+' · '+c.durationSeconds+' s · '+(c.hasAudio?text('Audio','含音轨'):text('Silent','无音轨'))+'</sub><br>'+escape(c.summary[lang])+'<br><a href="'+c.video+'">'+text('Play MP4','播放 MP4')+'</a> · <a href="'+c.sourceUrl+'">'+c.author+' · X ↗</a><br><sub>'+c.publishedAt.slice(0,10)+' UTC</sub><br>'+prompt+'</td>';
  };
  const rows=[];
  for(let i=0;i<cases.length;i+=3)rows.push('<tr>\n'+cases.slice(i,i+3).map(card).join('\n')+'\n</tr>');
  const prompts=cases.filter(c=>c.prompt);
  const promptBlocks=prompts.map(c=>[
    '<a id="prompt-'+c.id+'"></a>', '### '+c.title[lang], '['+c.author+']('+c.sourceUrl+') · '+c.promptSources.map((u,i)=>'['+text('Prompt source','提示词出处')+' '+(i+1)+']('+u+')').join(' · '),
    '````text\n'+c.prompt+'\n````',
  ].join('\n\n')).join('\n\n');
  const links=Object.entries(siblings).map(([name,slug])=>'['+name+'](https://github.com/BeatAPI/awesome-'+slug+'-prompts)').join(' · ');
  const modelLinks=Object.entries({'Seedance 2.5':'seedance-2.5-api','Seedance 2.5 Flash':'seedance-2.5-flash-api','MAGI-2':'magi-2-api','Veo 3.1':'veo-3.1-api'}).map(([name,path])=>'['+name+']('+site+'/'+path+')').join(' · ');
  return [
    '<a href="'+collection+'"><img width="100%" src="'+gallery.hero+'" alt="Awesome HappyWan / Black Falcon Prompts — BeatAPI video gallery"></a>',
    '# '+text('HappyWan / Black Falcon video prompts and examples','HappyWan / Black Falcon 视频提示词与实测画廊'),
    '**'+pageLink+'**',
    '[English](README.md) · [简体中文](README.zh-CN.md)',
    text('Black Falcon appeared anonymously in Higgsfield Arena. A reported frontend mapping to `VIDEO_WAN_40` led observers to link it to Alibaba’s Wan and HappyHorse teams and the names **HappyWan**, **Happy Wan** and **Wan 4.0**. Alibaba has yet to confirm that identification.','Black Falcon 以匿名模型身份出现在 Higgsfield Arena。社区根据前端映射 `VIDEO_WAN_40` 将它与阿里 Wan、HappyHorse 团队联系起来，并使用 **HappyWan**、**Happy Wan** 或 **Wan 4.0** 等名称。阿里尚未正式确认这一对应关系。')+' [Arena]('+gallery.arenaSource+') · ['+text('Mapping report','前端映射原帖')+']('+gallery.mappingSource+')',
    '**HappyWan API · Coming Soon** — '+text('On December 6, 2026, HappyWan was absent from BeatAPI’s pricing catalog. One BeatAPI key works with the following listed video models.','截至 2026 年 12 月 6 日，BeatAPI 价格目录尚未收录 HappyWan。使用同一个 BeatAPI 密钥可以体验下列已上线的视频模型。')+' '+modelLinks+' · ['+text('Live gateway rates','网关实时价格')+'](https://api.beatapi.io/v1/pricing)',
    '## '+text('Watch the clips','浏览视频'),
    text(cases.length+' clips from '+new Set(cases.map(c=>c.sourceUrl)).size+' original X posts. '+prompts.length+' have a public prompt. These include Arena shares and creator-reported tests on Renoise. Duration and audio describe the posted file, including edits.','共 '+cases.length+' 段成片，来自 '+new Set(cases.map(c=>c.sourceUrl)).size+' 条 X 原帖，其中 '+prompts.length+' 段有公开完整提示词。作品包括 Arena 样片及创作者自述的 Renoise 测试。时长和音轨以发布的成片为准，部分作者进行了剪辑。'),
    '<table>\n'+rows.join('\n')+'\n</table>',
    '## '+text('Original prompts','原始提示词'),
    text('Source text stays in its original language. Scene notes in the grid are editorial descriptions.','提示词保留作者原文及原语言，卡片上的场景摘要由编辑撰写。'),promptBlocks,
    '## '+text('More BeatAPI galleries','更多 BeatAPI 画廊'),pageLink+' · '+links,
  ].join('\n\n')+'\n';
}
if(process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url) {
  for(const [lang,name] of Object.entries(filenames))await writeFile(new URL(name,root),render(lang));
}
