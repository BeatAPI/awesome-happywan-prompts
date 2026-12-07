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
const tracking='?utm_source=github&utm_medium=readme&utm_campaign=awesome-happywan-prompts';
export function render(lang) {
  const zh=lang==='zh';
  const site='https://beatapi.io'+(zh?'/zh':'');
  const link=(path,localized=true)=>(localized?site:'https://beatapi.io')+'/'+path+tracking;
  const collection=link('happywan-prompts');
  const text=(en,cn)=>zh?cn:en;
  const absent='Prompt not publicly disclosed in source post';
  const pageLink='['+text('Watch all 150+ videos on BeatAPI →','前往 BeatAPI 观看全部 150+ 段视频 →')+']('+collection+')';
  const card=(c)=>{
    const prompt=c.prompt?'<a href="#prompt-'+c.id+'">'+text('Read &amp; copy prompt','查看并复制原始提示词')+'</a>':text(absent,'原帖未公开完整提示词');
    const sources = [
      [c.comparisonSource,text('Same-prompt Seedance 2.5 comparison','同提示词 Seedance 2.5 对比')],
      [c.modelSource,text('Creator’s model attribution','作者的模型说明')],
    ].filter(([url])=>url).map(([url,label])=>' · <a href="'+escape(url)+'">'+label+' ↗</a>').join('');
    return '<td width="33%" valign="top"><a href="'+collection+'#'+c.id+'"><img width="100%" src="'+c.poster+'" alt="'+escape(c.title[lang])+'"></a><br><strong>'+escape(c.title[lang])+'</strong><br><sub>'+c.model+' · '+categories[c.category][Number(zh)]+' · '+c.durationSeconds+' s · '+(c.hasAudio?text('Audio','含音轨'):text('Silent','无音轨'))+'</sub><br>'+escape(c.summary[lang])+'<br><a href="'+collection+'#'+c.id+'">'+text('Watch on BeatAPI →','在 BeatAPI 观看 →')+'</a> · <a href="'+c.sourceUrl+'">'+escape(c.author)+' · '+escape(c.platform)+' ↗</a>'+sources+'<br><sub>'+c.publishedAt.slice(0,10)+' UTC</sub><br>'+prompt+'</td>';
  };
  const rows=[];
  for(let i=0;i<cases.length;i+=3)rows.push('<tr>\n'+cases.slice(i,i+3).map(card).join('\n')+'\n</tr>');
  const prompts=cases.filter(c=>c.prompt);
  const promptBlocks=prompts.map(c=>[
    '<a id="prompt-'+c.id+'"></a>', '### '+c.title[lang], '['+c.author+']('+c.sourceUrl+') · '+c.promptSources.map((u,i)=>'['+text('Prompt source','提示词出处')+' '+(i+1)+']('+u+')').join(' · '),
    '````text\n'+c.prompt+'\n````',
  ].join('\n\n')).join('\n\n');
  const links=Object.entries(siblings).map(([name,slug])=>'['+name+'](https://github.com/BeatAPI/awesome-'+slug+'-prompts)').join(' · ');
  const modelLinks=Object.entries({'Seedance 2.5':'seedance-2.5-api','Seedance 2.5 Flash':'seedance-2.5-flash-api','MAGI-2':'magi-2-api','Wan 3.0':'wan-3-0-api'}).map(([name,path])=>'['+name+']('+link(path)+')').join(' · ');
  return [
    '<a href="'+collection+'"><img width="100%" src="'+gallery.hero+'" alt="Awesome HappyWan / Black Falcon Prompts — BeatAPI video gallery"></a>',
    '# '+text('HappyWan / Black Falcon prompts and 150+ video examples','HappyWan / Black Falcon 提示词与 150+ 个实片案例'),
    '**'+pageLink+'**',
    '[English](README.md) · [简体中文](README.zh-CN.md)',
    text('Black Falcon appeared anonymously in Higgsfield Arena. A reported frontend mapping to `VIDEO_WAN_40` led observers to link it to Alibaba’s Wan and HappyHorse teams and the names **HappyWan**, **Happy Wan** and **Wan 4.0**. Alibaba has yet to confirm that identification.','Black Falcon 以匿名模型身份出现在 Higgsfield Arena。社区根据前端映射 `VIDEO_WAN_40` 将它与阿里 Wan、HappyHorse 团队联系起来，并使用 **HappyWan**、**Happy Wan** 或 **Wan 4.0** 等名称。阿里尚未正式确认这一对应关系。')+' [Arena]('+gallery.arenaSource+') · ['+text('Mapping report','前端映射原帖')+']('+gallery.mappingSource+')',
    '**[HappyWan API · Coming Soon]('+link('happywan-api',false)+')** — '+text('On December 7, 2026, HappyWan was absent from BeatAPI’s pricing catalog. One BeatAPI key works with the following listed video models.','截至 2026 年 12 月 7 日，BeatAPI 价格目录尚未收录 HappyWan。使用同一个 BeatAPI 密钥可以体验下列已上线的视频模型。')+' '+modelLinks+' · ['+text('Live gateway rates','网关实时价格')+'](https://api.beatapi.io/v1/pricing)',
    '## '+text('Watch the clips','浏览视频'),
    text('Explore 150+ source-verified clips, including creator tests on Renoise, Topview and Higgsfield Arena. Each card links the original post. Public prompts appear first and keep the author’s wording.','浏览 150+ 个可回溯到原帖的实片案例，涵盖 Renoise、Topview 和 Higgsfield Arena 的创作者实测。每张卡片都附原帖，作者公开了完整提示词的案例排在前面。'),
    '<table>\n'+rows.join('\n')+'\n</table>',
    '## '+text('Original prompts','原始提示词'),
    text('Source text stays in its original language. Scene notes in the grid are editorial descriptions.','提示词保留作者原文及原语言，卡片上的场景摘要由编辑撰写。'),promptBlocks,
    '## '+text('HappyWan (Black Falcon) vs Seedance 2.5 vs Wan 3.0','HappyWan（Black Falcon）、Seedance 2.5 与 Wan 3.0 对比'),
    [
      '| '+text('Model | Footage and audio | API availability','模型 | 画面与声音 | API 状态')+' |',
      '| --- | --- | --- |',
      '| HappyWan / Black Falcon | '+text('Arena clips and creator tests include multi-shot edits. Each card reports the audio track in the posted file.','Arena 实片与作者测试中均可见多镜头剪辑。卡片按成片记录有无音轨。')+' | [Coming Soon]('+link('happywan-api',false)+') |',
      '| Seedance 2.5 | '+text('Generate scenes with synchronized audio from text or reference media.','从文本或参考素材生成场景和同步音频。')+' | [Seedance 2.5 API]('+link('seedance-2.5-api')+') |',
      '| Wan 3.0 | '+text('Generate video with sound from text or visual references.','从文字或视觉参考素材生成带声音的视频。')+' | [Wan 3.0 API]('+link('wan-3-0-api')+') |',
    ].join('\n'),
    '## '+text('Frequently asked questions','常见问题'),
    '**'+text('What is HappyWan?','什么是 HappyWan？')+'** '+text('Creators have shared early video tests under the HappyWan (Happy Wan) name. This gallery links 150+ clips and the instructions their authors disclosed.','HappyWan（Happy Wan）是创作者发布早期视频测试时使用的名称。画廊收录 150+ 个实片案例，提供对应成片、出处及作者公开的指令。'),
    '**'+text('Is Black Falcon the same as Wan 4.0?','Black Falcon 就是 Wan 4.0 吗？')+'** '+text('Black Falcon is the anonymous Arena label. A reported frontend mapping led to the Wan 4.0 and HappyWan attribution. Official confirmation is pending.','Black Falcon 是 Arena 的匿名模型代号。社区根据前端映射推测它与 Wan 4.0、HappyWan 有关，官方尚未确认这一对应关系。')+' ['+text('Arena and naming guide','Arena 与命名解读（英文）')+']('+link('blog/what-is-happywan',false)+')',
    '**'+text('Is there a public HappyWan API on BeatAPI?','BeatAPI 已开放 HappyWan API 吗？')+'** '+text('The December 7 catalog listed no HappyWan model ID or price. Check the','截至 12 月 7 日，目录中尚无 HappyWan 模型 ID 和报价。最新进度见')+' [HappyWan API]('+link('happywan-api',false)+')'+text('.','。'),
    '**'+text('Which video APIs can I use today?','目前可以调用哪些替代模型？')+'** '+modelLinks+text('.','。'),
    '## '+text('More BeatAPI galleries','更多 BeatAPI 画廊'),
    '**'+text('Watch on BeatAPI','在 BeatAPI 观看')+'** · '+pageLink+' · [Seedance 2.5]('+link('seedance-2-5-prompts')+') · [MAGI-2]('+link('magi-2-prompts')+')',
    '**'+text('GitHub repositories','GitHub 开源仓库')+'** · '+links,
  ].join('\n\n')+'\n';
}
if(process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url) {
  for(const [lang,name] of Object.entries(filenames))await writeFile(new URL(name,root),render(lang));
}
