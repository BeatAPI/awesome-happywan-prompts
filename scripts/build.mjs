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
const siblings = {'Nano Banana 3':'nano-banana-3','Seedance 3':'seedance-3','Seedance 2.5':'seedance-2-5','MAGI-2':'magi-2','FLUX 3.1':'flux-3-1','Wan 3.0':'wan-3-0'};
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
  const pageLink='['+text('Watch all 200+ videos on BeatAPI →','前往 BeatAPI 观看全部 200+ 段视频 →')+']('+collection+')';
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
    '# '+text('HappyWan / Black Falcon prompts and 200+ video examples','HappyWan / Black Falcon 提示词与 200+ 个实片案例'),
    '**'+pageLink+'**',
    '[English](README.md) · [简体中文](README.zh-CN.md) · **'+text('Watch & Listen:','视频与播客：')+'** ['+text('YouTube Walkthrough ($6.35 vs $9.00 for 45s 1080p)','YouTube 实测：45 秒 1080p 价格对比（$6.35 vs $9.00）')+'](https://www.youtube.com/watch?v=Qnx6AUbfR9Y) · ['+text('Spotify EP03 (HappyWan vs. Seedance 2.5)','Spotify EP03（HappyWan vs. Seedance 2.5）')+'](https://open.spotify.com/episode/2kii9XG2Zqzkv6Bv00CXoa)',
    text('Higgsfield introduced HappyWan under the anonymous Black Falcon label in its Arena. Alibaba released the model as **HappyWan**. **Wan 4.0** is a community name.','HappyWan 曾在 Higgsfield Arena 以 Black Falcon 为代号匿名测试。阿里发布的模型正式名称为 **HappyWan**，**Wan 4.0** 是社区称呼。')+' [Higgsfield]('+gallery.launchSource+') · [Arena]('+gallery.arenaSource+')',
    '**[HappyWan API]('+link('happywan-api')+')** — '+text('Use model ID `happywan` on BeatAPI for 480p, 720p and 1080p video. See the API page for a request example or check the current rates.','在 BeatAPI 调用模型 `happywan` 可生成 480p、720p 和 1080p 视频。API 页面提供请求示例和当前报价。')+' ['+text('Live gateway rates','网关实时价格')+'](https://api.beatapi.io/v1/pricing)',
    '## '+text("Developer Ecosystem & Integrations","开发者生态与集成"),
    '['+text('Hosted MCP','托管 MCP')+'](https://beatapi.io/mcp) · ['+text('HappyWan API','HappyWan API 官网')+']('+link('happywan-api')+') · ['+text('API Starter Kit','API 客户端')+'](https://github.com/BeatAPI/happywan-api) · ['+text('MCP Server','本地 MCP 服务')+'](https://github.com/BeatAPI/happywan-mcp) · ['+text('ComfyUI Nodes','ComfyUI 节点')+'](https://github.com/BeatAPI/happywan-comfyui) · ['+text('n8n Node','n8n 节点')+'](https://github.com/BeatAPI/n8n-nodes-happywan)',
    text("**BeatAPI prices, December 8, 2026.** 480p **$0.0353/s** · 720p **$0.0706/s** · 1080p **$0.1412/s**. The gateway rates are about 29% below Alibaba Cloud's Singapore list. Generate 4–45 seconds with synced audio and up to 70 references (50 images, 10 videos and 10 audio clips). Reference video time also counts toward the bill. [HappyWan API and pricing]("+link('happywan-api')+")","**BeatAPI 单价速览（2026-12-08 核对网关价）。** 480p **$0.0353/秒** · 720p **$0.0706/秒** · 1080p **$0.1412/秒**，比阿里云新加坡常规价低约 29%。单次生成 4–45 秒同步音视频，最多可传 50 张图、10 段视频、10 段音频，共 70 份参考素材；参考视频时长计入费用。[HappyWan API 参数与价格]("+link('happywan-api')+")"),
    '## '+text('Watch the clips','浏览视频'),
    text('Explore 200+ source-verified clips, including creator tests on Renoise, Topview and Higgsfield Arena. Each card links the original post. Public prompts appear first and keep the author’s wording.','浏览 200+ 个可回溯到原帖的实片案例，涵盖 Renoise、Topview 和 Higgsfield Arena 的创作者实测。每张卡片都附原帖，作者公开了完整提示词的案例排在前面。'),
    '<table>\n'+rows.join('\n')+'\n</table>',
    '## '+text('Original prompts','原始提示词'),
    text('Source text stays in its original language. Scene notes in the grid are editorial descriptions.','提示词保留作者原文及原语言，卡片上的场景摘要由编辑撰写。'),promptBlocks,
    '## '+text('HappyWan (Black Falcon) vs Seedance 2.5 vs Wan 3.0','HappyWan（Black Falcon）、Seedance 2.5 与 Wan 3.0 对比'),
    [
      '| '+text('Model | Footage and audio | API availability','模型 | 画面与声音 | API 状态')+' |',
      '| --- | --- | --- |',
      '| HappyWan / Black Falcon | '+text('Arena clips and creator tests include multi-shot edits. Each card reports the audio track in the posted file.','Arena 实片与作者测试中均可见多镜头剪辑。卡片按成片记录有无音轨。')+' | [HappyWan API]('+link('happywan-api')+') |',
      '| Seedance 2.5 | '+text('Generate scenes with synchronized audio from text or reference media.','从文本或参考素材生成场景和同步音频。')+' | [Seedance 2.5 API]('+link('seedance-2.5-api')+') |',
      '| Wan 3.0 | '+text('Generate video with sound from text or visual references.','从文字或视觉参考素材生成带声音的视频。')+' | [Wan 3.0 API]('+link('wan-3-0-api')+') |',
    ].join('\n'),
    '## '+text('Frequently asked questions','常见问题'),
    '**'+text('What is HappyWan?','什么是 HappyWan？')+'** '+text('HappyWan is Alibaba’s video generation model. This gallery links 200+ clips and the instructions their authors disclosed.','HappyWan 是阿里发布的视频生成模型。画廊收录 200+ 个实片案例，提供对应成片、出处及作者公开的指令。'),
    '**'+text('Is Black Falcon the same as Wan 4.0?','Black Falcon 就是 Wan 4.0 吗？')+'** '+text('Higgsfield confirmed that Black Falcon was HappyWan. Alibaba uses HappyWan as the product name. Wan 4.0 is a community shorthand.','Higgsfield 已确认 Black Falcon 是 HappyWan 的测试代号。阿里采用 HappyWan 作为产品名，Wan 4.0 是社区简称。')+' [Higgsfield]('+gallery.launchSource+')',
    '**'+text('Is there a public HappyWan API on BeatAPI?','BeatAPI 已开放 HappyWan API 吗？')+'** '+text('Yes. BeatAPI lists three resolutions for model ID `happywan`. See the','已开放。BeatAPI 价格目录列有模型 `happywan` 的三种分辨率。查看')+' [HappyWan API]('+link('happywan-api')+')'+text('.','。'),
    '**'+text('Which video APIs can I use today?','目前可以调用哪些替代模型？')+'** '+modelLinks+text('.','。'),
    '## '+text('More BeatAPI galleries','更多 BeatAPI 画廊'),
    '**'+text('Watch on BeatAPI','在 BeatAPI 观看')+'** · '+pageLink+' · [Seedance 2.5]('+link('seedance-2-5-prompts')+') · [MAGI-2]('+link('magi-2-prompts')+')',
    '**'+text('GitHub repositories','GitHub 开源仓库')+'** · '+links,
  ].join('\n\n')+'\n';
}
if(process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url) {
  for(const [lang,name] of Object.entries(filenames))await writeFile(new URL(name,root),render(lang));
}
