/**
 * [INPUT]: Reviewed case and gallery manifests.
 * [OUTPUT]: English and Chinese GitHub galleries with native copyable prompt blocks.
 * [POS]: Local README build, run with node scripts/build.mjs.
 * [PROTOCOL]: Run validate.mjs after editing the manifests or this renderer.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const root = new URL('../', import.meta.url);
export const read = (path) => readFile(new URL(path, root), 'utf8');
export const cases = JSON.parse(await read('data/cases.json'));
export const gallery = JSON.parse(await read('data/gallery.json'));
export const filenames = { en: 'README.md', zh: 'README.zh-CN.md' };

const siblings = {
  'Nano Banana 3': 'nano-banana-3',
  'Seedance 3': 'seedance-3',
  'Seedance 2.5': 'seedance-2-5',
  'MAGI-2': 'magi-2',
  'FLUX 3.1': 'flux-3-1',
  'Wan 3.0': 'wan-3-0',
};

export const categoryOrder = [
  { key: 'animation', en: 'Animation', zh: '动画' },
  { key: 'everyday', en: 'Everyday life', zh: '日常' },
  { key: 'scifi', en: 'Science fiction', zh: '科幻' },
  { key: 'action', en: 'Action', zh: '动作' },
  { key: 'visual', en: 'Visual effects', zh: '视觉特效' },
];

export const orderedCases = categoryOrder.flatMap(({ key }) => cases.filter((c) => c.category === key));

const escape = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

export const tracking = '?utm_source=github&utm_medium=referral&utm_campaign=awesome-happywan-prompts';

export function render(lang) {
  const zh = lang === 'zh';
  const site = 'https://beatapi.io' + (zh ? '/zh' : '');
  const link = (path, localized = true) => (localized ? site : 'https://beatapi.io') + '/' + path + tracking;
  const collection = link('happywan-prompts');
  const apiUrl = link('happywan-api');
  const pricingUrl = link('pricing', false);
  const docsUrl = 'https://beatapi.io/docs/quick-guide' + tracking;
  const text = (en, cn) => (zh ? cn : en);

  const prompts = cases.filter((c) => c.prompt);
  const sections = categoryOrder
    .map((cat) => ({ ...cat, items: cases.filter((c) => c.category === cat.key) }))
    .filter((cat) => cat.items.length > 0);

  const card = (c) => {
    const title = escape(c.title[lang]);
    const clipUrl = collection + '#' + c.id;
    const action = c.prompt
      ? '<a href="#prompt-' + c.id + '">' + text('Prompt', '原词') + '</a> · <a href="' + clipUrl + '">' + text('Video', '视频') + '</a>'
      : '<a href="' + clipUrl + '">' + text('Watch Video', '观看视频') + '</a>';
    const duration = Math.round(c.durationSeconds) + 's';
    const audio = c.hasAudio ? text('Audio', '含音轨') : text('Silent', '无音轨');
    return [
      '<td width="33%" valign="top">',
      '<a href="' + clipUrl + '"><img src="' + c.poster + '" alt="' + title + '" width="100%" /></a><br>',
      '<a href="' + clipUrl + '"><strong>' + title + '</strong></a><br>',
      '<a href="' + escape(c.sourceUrl) + '">' + escape(c.author) + '</a> · ' + action + '<br>',
      '<sub>' + escape(c.model) + ' · ' + duration + ' · ' + audio + ' · <a href="' + clipUrl + '">' + text('Web Gallery', '官网画廊') + '</a></sub>',
      '</td>',
    ].join('\n');
  };

  const renderGrid = (items) => {
    const rows = [];
    for (let i = 0; i < items.length; i += 3) {
      const cells = items.slice(i, i + 3).map(card);
      while (cells.length < 3) cells.push('<td width="33%" valign="top"></td>');
      rows.push('<tr>\n' + cells.join('\n') + '\n</tr>');
    }
    return '<table>\n' + rows.join('\n') + '\n</table>';
  };

  const promptBlocks = prompts
    .map((c) =>
      [
        '<a id="prompt-' + c.id + '"></a>',
        '### ' + c.title[lang],
        '[' + c.author + '](' + c.sourceUrl + ') · ' +
          c.promptSources.map((u, i) => '[' + text('Prompt source', '提示词出处') + ' ' + (i + 1) + '](' + u + ')').join(' · '),
        '````text\n' + c.prompt + '\n````',
      ].join('\n\n'),
    )
    .join('\n\n');

  const topCtaBar = [
    '**[' + text('Live Prompt Gallery', '在线提示词画廊') + '](' + collection + ')**',
    '**[' + text('Use HappyWan API', '使用 HappyWan API') + '](' + apiUrl + ')**',
    '**[' + text('Pricing', '价格方案') + '](' + pricingUrl + ')**',
    '**[' + text('API Docs', 'API 文档') + '](' + docsUrl + ')**',
    '**[' + text('简体中文', 'English') + '](' + (zh ? './README.md' : './README.zh-CN.md') + ')**',
    '**[' + text('All ' + cases.length + ' Clips & ' + prompts.length + ' Prompts', '全部 ' + cases.length + ' 案例与 ' + prompts.length + ' 条原词') + '](#original-prompts)**',
  ].join(' · ');

  const categoryNav = [
    ...sections.map((s) => '[' + (zh ? s.zh : s.en) + ' (' + s.items.length + ')](#cat-' + s.key + ')'),
    '[' + text('Original Prompts', '原始提示词') + ' (' + prompts.length + ')](#original-prompts)',
  ].join(' · ');

  const pageLink = '[' + text('Watch all ' + cases.length + ' videos on BeatAPI →', '前往 BeatAPI 观看全部 ' + cases.length + ' 段视频 →') + '](' + collection + ')';
  const links = Object.entries(siblings)
    .map(([name, slug]) => '[' + name + '](https://github.com/BeatAPI/awesome-' + slug + '-prompts)')
    .join(' · ');
  const modelLinks = Object.entries({
    'Seedance 2.5': 'seedance-2.5-api',
    'Seedance 2.5 Flash': 'seedance-2.5-flash-api',
    'MAGI-2': 'magi-2-api',
    'Wan 3.0': 'wan-3-0-api',
  })
    .map(([name, path]) => '[' + name + '](' + link(path) + ')')
    .join(' · ');

  return (
    [
      '<p align="center"><a href="' + collection + '"><img src="./assets/readme-hero.webp" alt="Awesome HappyWan / Black Falcon Prompts — BeatAPI video gallery" width="100%" /></a></p>',
      '# ' + text('Awesome HappyWan Prompts', 'Awesome HappyWan（Black Falcon）视频提示词画廊'),
      text(
        'Source-backed **HappyWan** (formerly **Black Falcon** in Higgsfield Arena; community shorthand **Wan 4.0**) video prompts and ' + cases.length + ' creator-verified clips, curated by [BeatAPI](https://beatapi.io' + tracking + ').',
        '由 [BeatAPI](https://beatapi.io/zh' + tracking + ') 整理托管的 **HappyWan**（Higgsfield Arena 匿名代号 **Black Falcon**，社区简称 **Wan 4.0**）' + cases.length + ' 个实片案例与 ' + prompts.length + ' 条作者公开原词。',
      ),
      topCtaBar,
      categoryNav,
      ...sections.flatMap((s) => [
        '<a id="cat-' + s.key + '"></a>',
        '## ' + (zh ? s.zh : s.en) + ' (' + s.items.length + ')',
        renderGrid(s.items),
      ]),
      '<a id="original-prompts"></a>',
      '## ' + text('Original prompts', '原始提示词'),
      text(
        'Source text stays in its original language. All ' + prompts.length + ' publicly disclosed prompts keep the author’s wording.',
        '提示词保留作者原文及原语言，完整收录全部 ' + prompts.length + ' 条公开原词。',
      ),
      promptBlocks,
      '## ' + text('HappyWan (Black Falcon) Pricing & Overview', 'HappyWan（Black Falcon）说明与价格速览'),
      text(
        'Higgsfield introduced HappyWan under the anonymous Black Falcon label in its Arena. Alibaba released the model as **HappyWan**; **Wan 4.0** is a community name. [Higgsfield](' + gallery.launchSource + ') · [Arena](' + gallery.arenaSource + ')',
        'HappyWan 曾在 Higgsfield Arena 以 Black Falcon 为代号匿名测试。阿里发布的模型正式名称为 **HappyWan**，**Wan 4.0** 是社区称呼。[Higgsfield](' + gallery.launchSource + ') · [Arena](' + gallery.arenaSource + ')',
      ),
      text(
        '**BeatAPI prices, December 8, 2026.** Model ID `happywan`: 480p **$0.0353/s** · 720p **$0.0706/s** · 1080p **$0.1412/s** (~29% below Alibaba Cloud Singapore list). Generate 4–45s with synced audio and up to 70 references (50 images, 10 videos, 10 audio clips; reference video time counts toward billing). [HappyWan API](' + apiUrl + ') · [Pricing](' + pricingUrl + ') · [Live gateway rates](https://api.beatapi.io/v1/pricing)',
        '**BeatAPI 单价速览（2026-12-08 核对网关价）。** 模型 ID `happywan`：480p **$0.0353/秒** · 720p **$0.0706/秒** · 1080p **$0.1412/秒**（比阿里云新加坡常规价低约 29%）。单次生成 4–45 秒同步音视频，最多支持 50 张图、10 段视频、10 段音频共 70 份参考素材（参考视频时长计入费用）。[HappyWan API](' + apiUrl + ') · [价格方案](' + pricingUrl + ') · [网关实时价格](https://api.beatapi.io/v1/pricing)',
      ),
      '**' + text('Watch & Listen:', '视频与播客：') + '** [' + text('YouTube Walkthrough ($6.35 vs $9.00 for 45s 1080p)', 'YouTube 实测：45 秒 1080p 价格对比（$6.35 vs $9.00）') + '](https://www.youtube.com/watch?v=Qnx6AUbfR9Y) · [' + text('Spotify EP03 (HappyWan vs. Seedance 2.5)', 'Spotify EP03（HappyWan vs. Seedance 2.5）') + '](https://open.spotify.com/episode/2kii9XG2Zqzkv6Bv00CXoa)',
      '## ' + text('Developer Ecosystem & Integrations', '开发者生态与集成'),
      '[' + text('HappyWan API', 'HappyWan API 官网') + '](' + apiUrl + ') · [' + text('API Docs', 'API 文档') + '](' + docsUrl + ') · [' + text('API Starter Kit', 'API 客户端') + '](https://github.com/BeatAPI/happywan-api) · [' + text('MCP Server', '本地 MCP 服务') + '](https://github.com/BeatAPI/happywan-mcp) · [' + text('ComfyUI Nodes', 'ComfyUI 节点') + '](https://github.com/BeatAPI/happywan-comfyui) · [' + text('n8n Node', 'n8n 节点') + '](https://github.com/BeatAPI/n8n-nodes-happywan)',
      '## ' + text('HappyWan (Black Falcon) vs Seedance 2.5 vs Wan 3.0', 'HappyWan（Black Falcon）、Seedance 2.5 与 Wan 3.0 对比'),
      [
        '| ' + text('Model | Footage and audio | API availability', '模型 | 画面与声音 | API 状态') + ' |',
        '| --- | --- | --- |',
        '| HappyWan / Black Falcon | ' + text('Arena clips and creator tests include multi-shot edits. Each card reports the audio track in the posted file.', 'Arena 实片与作者测试中均可见多镜头剪辑。卡片按成片记录有无音轨。') + ' | [HappyWan API](' + apiUrl + ') |',
        '| Seedance 2.5 | ' + text('Generate scenes with synchronized audio from text or reference media.', '从文本或参考素材生成场景和同步音频。') + ' | [Seedance 2.5 API](' + link('seedance-2.5-api') + ') |',
        '| Wan 3.0 | ' + text('Generate video with sound from text or visual references.', '从文字或视觉参考素材生成带声音的视频。') + ' | [Wan 3.0 API](' + link('wan-3-0-api') + ') |',
      ].join('\n'),
      '## ' + text('Frequently asked questions', '常见问题'),
      '**' + text('What is HappyWan?', '什么是 HappyWan？') + '** ' + text('HappyWan is Alibaba’s video generation model. This gallery links ' + cases.length + ' clips and the instructions their authors disclosed.', 'HappyWan 是阿里发布的视频生成模型。画廊收录 ' + cases.length + ' 个实片案例，提供对应成片、出处及作者公开的指令。'),
      '**' + text('Is Black Falcon the same as Wan 4.0?', 'Black Falcon 就是 Wan 4.0 吗？') + '** ' + text('Higgsfield confirmed that Black Falcon was HappyWan. Alibaba uses HappyWan as the product name. Wan 4.0 is a community shorthand.', 'Higgsfield 已确认 Black Falcon 是 HappyWan 的测试代号。阿里采用 HappyWan 作为产品名，Wan 4.0 是社区简称。') + ' [Higgsfield](' + gallery.launchSource + ')',
      '**' + text('Is there a public HappyWan API on BeatAPI?', 'BeatAPI 已开放 HappyWan API 吗？') + '** ' + text('Yes. BeatAPI lists three resolutions for model ID `happywan`. See the', '已开放。BeatAPI 价格目录列有模型 `happywan` 的三种分辨率。查看') + ' [HappyWan API](' + apiUrl + ')' + text('.', '。'),
      '**' + text('Which video APIs can I use today?', '目前可以调用哪些替代模型？') + '** ' + modelLinks + text('.', '。'),
      '## ' + text('More BeatAPI galleries', '更多 BeatAPI 画廊'),
      '**' + text('Watch on BeatAPI', '在 BeatAPI 观看') + '** · ' + pageLink + ' · [Seedance 2.5](' + link('seedance-2-5-prompts') + ') · [MAGI-2](' + link('magi-2-prompts') + ')',
      '**' + text('GitHub repositories', 'GitHub 开源仓库') + '** · ' + links,
    ].join('\n\n') + '\n'
  );
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  for (const [lang, name] of Object.entries(filenames)) {
    await writeFile(new URL(name, root), render(lang));
  }
}
