/* ============================================================
   EP14 · 多模态:看图、生图与听话
   场景:1 图文对齐 CLIP / 2 扩散模型生图 / 3 语音与全能模型
   ============================================================ */
(function () {
'use strict';
const J2A = window.J2A;
const V = J2A.V;
const INK = V.INK;

J2A.registerEpisode({
  id: 'ep14',
  title: '多模态:看图、生图与听话',
  duration: 240,
  keyPoints: [
    'CLIP:图和文字编码进同一向量空间,「以文搜图」的底层原理',
    '扩散模型:从纯噪声出发,一步步「去噪」出图像;提示词是导航',
    '语音 = 音频转 token 的另一种模态,ASR / TTS 同一套路',
    '多模态统一架构是大趋势:文本、图、音共用一套 Transformer',
  ],

  scenes: [
    /* ================= 场景 1:CLIP 图文对齐 ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 42, text: 'CLIP:让图和文字说同一种语言', size: 22, weight: 800 });
        /* 左:图片堆 */
        const imgs = [['🐈 猫片', 90], ['🐕 狗狗', 90], ['🌄 风景', 210], ['🍝 美食', 210]];
        imgs.forEach(([lab, x], i) => {
          const y = i < 2 ? 100 : 160;
          V.chip(stage, 'im' + i, { x: i < 2 ? x : x - 0, y: i < 2 ? y : y, w: 100, h: 50, text: lab, bg: '#fdf0cf', size: 13 });
        });
        /* 重新排:2x2 */
        /* 右:文字 */
        ['「一只猫」', '「一只狗」', '「落日海滩」'].forEach((lab, i) => {
          V.chip(stage, 'tx' + i, { x: 700, y: 100 + i * 62, w: 160, h: 46, text: lab, bg: '#e0edfa', size: 14 });
        });
        /* 中间:共同向量空间 */
        V.blob(stage, 'space', { x: 480, y: 180, rx: 120, ry: 100, fill: '#e2f0e0', stroke: INK, width: 3 });
        V.label(stage, 'sp-t', { x: 480, y: 176, text: '同一向量空间', size: 15, weight: 800 });
        V.label(stage, 'sp-b', { x: 480, y: 200, text: '猫的图 ≈「一只猫」', size: 12.5, color: '#5c584c' });
        V.arrow(stage, 'a1', { x1: 310, y1: 150, x2: 366, y2: 165, color: '#8b867a', width: 2.6, head: 0.8 });
        V.arrow(stage, 'a2', { x1: 694, y1: 140, x2: 598, y2: 160, color: '#8b867a', width: 2.6, head: 0.8 });
        V.note(stage, 'n1', {
          x: 120, y: 300, w: 720, h: 96, color: 'blue', title: '训练方式:四亿图文对,配对拉近、错配推远',
          lines: ['结果:任意图片和任意文字都能算相似度', '→ 以文搜图、零样本分类、内容审核,全是它'],
        });
      },
      beats: [
        {
          text: '前面所有模型都在处理文字。这一集,让 AI 睁开眼睛。第一个功臣叫 CLIP,它让图片和文字,说起了同一种语言。',
          anim(stage) { stage.reveal('t', 'drop'); },
        },
        {
          text: '做法豪横:拿四亿张「图片加说明文字」的配对,把两张编码器训到同一个向量空间——配对的拉近,错配的推远。',
          anim(stage) {
            for (let i = 0; i < 4; i++) stage.after(i * 200, () => stage.reveal('im' + i, 'pop'));
            stage.after(900, () => { for (let i = 0; i < 3; i++) stage.after(i * 180, () => stage.reveal('tx' + i, 'pop')); });
            stage.after(1600, () => {
              stage.reveal('space', 'grow'); stage.reveal('sp-t', 'fade'); stage.reveal('sp-b', 'fade');
              stage.reveal('a1', 'fade'); stage.reveal('a2', 'fade');
            });
          },
        },
        {
          text: '效果:猫的图片向量,和「一只猫」的文字向量,靠在一起。于是以文搜图、零样本分类、内容审核,全都顺理成章——这不就是第四集嵌入的图片版?',
          anim(stage) { stage.reveal('n1', 'drop'); J2A.fx.ding(); },
        },
      ],
    },

    /* ================= 场景 2:扩散模型 ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 42, text: '扩散模型:从噪声里洗出一张图', size: 22, weight: 800 });
        /* 去噪链条:5 个画框 */
        const frames = ['纯噪声', '隐约轮廓', '有了形状', '细节浮现', '成图 ✨'];
        frames.forEach((lab, i) => {
          const x = 60 + i * 178;
          V.roughRect(stage, 'fr' + i, { x, y: 110, w: 150, h: 130, fill: '#fffdf6', width: 2.6 });
          /* 框内示意:点越多越乱 */
          const inner = stage.get('fr' + i).querySelector('.fxi');
          const n = 26 - i * 5;
          for (let d = 0; d < n; d++) {
            const px = 15 + ((d * 37 + i * 13) % 120);
            const py = 15 + ((d * 53 + i * 29) % 100);
            V.el('circle', { cx: px, cy: py, r: 2.4, fill: i === 4 ? '#57a05e' : '#c9c2ae', opacity: 0.8 }, inner);
          }
          if (i === 4) {
            V.el('path', { d: 'M45 70 Q75 30 105 70 Q75 105 45 70 Z', fill: '#e2f0e0', stroke: '#57a05e', 'stroke-width': 2.4 }, inner);
          }
          V.label(stage, 'fl' + i, { x: x + 75, y: 268, text: lab, size: 12.5, color: '#5c584c' });
          if (i < 4) V.arrow(stage, 'fa' + i, { x1: x + 152, y1: 175, x2: x + 174, y2: 175, color: '#8b867a', width: 2.4, head: 0.7 });
        });
        V.chip(stage, 'prompt', { x: 330, y: 296, w: 300, h: 46, text: '提示词:「绿色宝豆,微笑」', bg: '#e0edfa', size: 13.5 });
        V.label(stage, 'pl', { x: 480, y: 366, text: '提示词 = 导航仪:决定往哪个方向去噪', size: 14, color: '#8b867a' });
        V.note(stage, 'n1', {
          x: 120, y: 366, w: 720, h: 78, color: 'purple', title: '训练:加噪容易,学会去噪',
          lines: ['给干净图逐步加噪声(前向),再让网络学「去掉一点噪」(反向)', '生成 = 从随机噪声出发,重复去噪几十步'],
        });
      },
      beats: [
        {
          text: '再来看会画画的:扩散模型。它的哲学很怪——先给你一张纯噪声,像老电视的雪花,然后一步步把它「洗」成一张图。',
          anim(stage) {
            stage.reveal('t', 'drop');
            for (let i = 0; i < 5; i++) stage.after(i * 380, () => {
              stage.reveal('fr' + i, 'pop'); stage.reveal('fl' + i, 'fade');
              if (i < 4) stage.after(200, () => stage.reveal('fa' + i, 'fade'));
            });
            J2A.fx.whoosh();
          },
        },
        {
          text: '训练时反过来:拿干净图片,一步步加噪声,让网络学会「去掉一点噪」。生成时,从随机噪声出发,重复去噪几十步,图像浮现。',
          anim(stage) { stage.reveal('n1', 'drop'); },
        },
        {
          text: '那提示词呢?它是导航仪——每一步去噪都朝「符合提示词」的方向走。「绿色宝豆,微笑」,洗出来的就是宝豆本豆。',
          anim(stage) {
            stage.reveal('prompt', 'pop'); stage.reveal('pl', 'fade');
            stage.cls('prompt', 'fx-wiggle'); J2A.fx.ding();
          },
        },
      ],
    },

    /* ================= 场景 3:语音与统一多模态 ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 42, text: '语音,以及「全能选手」', size: 25, weight: 800 });
        /* ASR / TTS */
        V.chip(stage, 's1', { x: 120, y: 100, w: 180, h: 50, text: '🎙️ 语音 ASR', bg: '#e0edfa', size: 14.5 });
        V.arrow(stage, 'a1', { x1: 304, y1: 125, x2: 356, y2: 125, color: '#8b867a', width: 2.6, head: 0.8 });
        V.chip(stage, 's2', { x: 360, y: 100, w: 150, h: 50, text: '文本', bg: '#fffdf6', size: 14.5 });
        V.arrow(stage, 'a2', { x1: 514, y1: 125, x2: 566, y2: 125, color: '#8b867a', width: 2.6, head: 0.8 });
        V.chip(stage, 's3', { x: 570, y: 100, w: 180, h: 50, text: '🔊 语音 TTS', bg: '#e2f0e0', size: 14.5 });
        V.label(stage, 's-note', { x: 480, y: 180, text: '音频切块 → token → 同一套 Transformer 套路', size: 14, color: '#8b867a' });
        /* 全能模型 */
        const mods = [['📝 文本', '#e0edfa', 100], ['🖼️ 图像', '#fdf0cf', 310], ['🔊 音频', '#e2f0e0', 520], ['🎬 视频', '#efe7f8', 730]];
        mods.forEach(([lab, bg, x], i) => {
          V.chip(stage, 'm' + i, { x, y: 230, w: 150, h: 54, text: lab, bg, size: 14.5 });
        });
        mods.forEach(([, , x], i) => {
          V.arrow(stage, 'ma' + i, { x1: x + 75, y1: 288, x2: 480, y2: 340, color: '#8b867a', width: 2.2, head: 0.7 });
        });
        V.blob(stage, 'uni', { x: 480, y: 380, rx: 150, ry: 44, fill: '#fbe3df', stroke: INK, width: 3 });
        V.label(stage, 'uni-t', { x: 480, y: 376, text: '统一多模态大模型', size: 16.5, weight: 800 });
        V.label(stage, 'uni-b', { x: 480, y: 398, text: '看图说话 / 看视频答题 / 语音对话', size: 12, color: '#8b867a' });
        V.label(stage, 'ft', { x: 480, y: 456, text: '一切皆 token,一切皆 Transformer', size: 15, weight: 700, color: '#8e6bbf' });
      },
      beats: [
        {
          text: '语音呢?同一套思路:把声音切成小段,每段变成 token,然后交给熟悉的 Transformer。语音识别和语音合成,就这么被统一进来了。',
          anim(stage) {
            stage.reveal('t', 'drop');
            ['s1', 'a1', 's2', 'a2', 's3'].forEach((id, k) => stage.after(k * 280, () => stage.reveal(id, 'pop')));
            stage.after(1600, () => stage.reveal('s-note', 'fade'));
          },
        },
        {
          text: '最新的趋势,是把文本、图像、音频、视频,全部塞进一个统一的多模态大模型:看图写代码、看视频答题、直接语音对话。',
          anim(stage) {
            for (let i = 0; i < 4; i++) stage.after(i * 260, () => stage.reveal('m' + i, 'pop'));
            stage.after(1200, () => { stage.reveal('ma0', 'fade'); stage.reveal('ma1', 'fade'); stage.reveal('ma2', 'fade'); stage.reveal('ma3', 'fade'); });
            stage.after(1600, () => { stage.reveal('uni', 'grow'); stage.reveal('uni-t', 'fade'); stage.reveal('uni-b', 'fade'); });
            J2A.fx.whoosh();
          },
        },
        {
          text: '回头看这一路:一切皆 token,一切皆 Transformer。你在第五集学的那套注意力,就是所有模态共同的引擎。最后一站,聊工程与远方。',
          anim(stage) { stage.reveal('ft', 'pop'); J2A.fx.ding(); stage.cls('ft', 'fx-blink'); },
        },
      ],
    },
  ],
});
})();
