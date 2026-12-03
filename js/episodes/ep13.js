/* ============================================================
   EP13 · 本地部署与推理优化
   场景:1 为什么要本地 / 2 量化 / 3 显存计算题 / 4 工具生态
   ============================================================ */
(function () {
'use strict';
const J2A = window.J2A;
const V = J2A.V;
const INK = V.INK;

J2A.registerEpisode({
  id: 'ep13',
  title: '本地部署与推理优化',
  duration: 250,
  keyPoints: [
    '量化 = 把 double 换成 byte:精度略降,体积大降',
    'INT8 / INT4:权重体积 ≈ 1/2、1/4,消费级显卡也能跑大模型',
    '显存粗算:参数量 × 每参数字节数(还要留 KV Cache)',
    'Ollama 玩本地,GPU 服务器上 vLLM 扛吞吐',
  ],

  scenes: [
    /* ================= 场景 1:为什么要本地 ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 44, text: '为什么要把模型装到本地?', size: 24, weight: 800 });
        const reasons = [
          ['🔒 数据不出门', '合规、隐私、内网隔离', '#e0edfa'],
          ['💰 成本可控', '调 API 按 token 计费,', '高频调用自己算账', '#e2f0e0'],
          ['⚡ 低延迟离线', '内网毫秒级、断网可用', '', '#fdf0cf'],
        ];
        reasons.forEach(([name, l1, l2, bg], i) => {
          const x = 90 + i * 280;
          V.roughRect(stage, 'r' + i, { x, y: 110, w: 240, h: 140, fill: bg, width: 2.8 });
          V.label(stage, 'rl' + i, { x: x + 120, y: 152, text: name, size: 17, weight: 800 });
          V.label(stage, 'rd' + i + '_0', { x: x + 120, y: 186, text: l1, size: 12.5, color: '#5c584c' });
          if (l2) V.label(stage, 'rd' + i + '_1', { x: x + 120, y: 208, text: l2, size: 12.5, color: '#5c584c' });
        });
        V.note(stage, 'n1', {
          x: 200, y: 280, w: 560, h: 110, color: 'purple', title: '拦路虎:模型太大',
          lines: ['七十亿参数,FP16 权重就要 14 GB', '七十亿 × 2 字节 = 一百四十亿字节 = 14 GB', ' —— 显存:你礼貌吗?'],
        });
        V.baodou(stage, 'bd', { x: 840, y: 380, s: 0.7, mood: 'think' });
      },
      beats: [
        {
          text: '为什么有人要把大模型装到自己机器上?三个硬理由:数据合规不出门、高频调用省成本、内网低延迟还断网可用。',
          anim(stage) {
            stage.reveal('t', 'drop');
            for (let i = 0; i < 3; i++) stage.after(i * 350, () => {
              stage.reveal('r' + i, 'pop'); stage.reveal('rl' + i, 'fade');
              stage.reveal('rd' + i + '_0', 'fade'); stage.reveal('rd' + i + '_1', 'fade');
            });
          },
        },
        {
          text: '但拦路虎很快出现:模型太大。七十亿参数,用 FP16 存权重就要十四 GB——显存第一个举手投降。',
          anim(stage) { stage.reveal('n1', 'drop'); stage.reveal('bd', 'pop'); J2A.fx.pop(); },
        },
      ],
    },

    /* ================= 场景 2:量化 ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 42, text: '量化:把 double 换成 byte', size: 24, weight: 800 });
        /* Java 类比代码 */
        V.code(stage, 'code', {
          x: 80, y: 96, w: 400, h: 190, title: '你早就懂的道理',
          lines: [
            [['// 存储 double → byte,体积 1/8', 'cmt']],
            [['double ', 'kw'], ['price = 3.14159;', ''], ['  // 8 字节', 'cmt']],
            [['byte ', 'kw'], ['q = ', ''], ['3;', ''], ['          // 1 字节,精度略降', 'cmt']],
            [['// 模型权重同理:', 'cmt']],
            [['// FP16 → INT8 → INT4', 'cmt']],
          ],
        });
        /* 体积条 */
        const bars = [['FP16', 280, '#e0574b', '14 GB'], ['INT8', 140, '#ec8b3b', '7 GB'], ['INT4', 70, '#57a05e', '3.5 GB']];
        bars.forEach(([lab, w, color, sz], i) => {
          const g = V.shell(stage, 'qb' + i, 540, 110 + i * 62);
          V.text(g.fxi, 0, 18, lab, { size: 14.5, anchor: 'start', weight: 700 });
          V.el('rect', { x: 60, y: 2, width: 320, height: 22, rx: 10, fill: '#f1e9d8' }, g.fxi);
          V.el('rect', { x: 60, y: 2, width: 320, height: 22, rx: 10, fill: color, class: 'fill' }, g.fxi);
          V.text(g.fxi, 396, 19, sz, { size: 14, anchor: 'start', weight: 700 });
        });
        V.note(stage, 'n1', {
          x: 90, y: 310, w: 780, h: 88, color: 'blue', title: '量化后怎么样?',
          lines: ['INT8 几乎无损;INT4 略有掉智商,日常对话无感', 'GPTQ / AWQ / GGUF 这些名字,都是在说「怎么量化得更聪明」'],
        });
      },
      beats: [
        {
          text: '解决的武器你可能天天在用:量化。就像把 double 换成 byte——牺牲一点精度,换八分之一的体积。模型权重同理。',
          anim(stage) {
            stage.reveal('t', 'drop');
            stage.reveal('code', 'slide-l');
            J2A.fx.whoosh();
          },
        },
        {
          text: 'FP16 的十四 GB,量化到 INT8 变七 GB,INT4 只要三点五 GB——一块游戏显卡,甚至一台带大内存的笔记本,就能跑。',
          anim(stage) {
            for (let i = 0; i < 3; i++) stage.after(i * 420, () => {
              stage.reveal('qb' + i, 'slide-r');
              const f = stage.get('qb' + i).querySelector('.fill');
              f.style.width = '0%';
              stage.tween({ dur: 600, update: k => { f.style.width = ([280, 140, 70][i] * k) + 'px'; } });
            });
          },
        },
        {
          text: '效果损失呢?INT8 几乎无损,INT4 略微掉智商但日常无感。你听过的 GPTQ、AWQ、GGUF,都是把量化做得更聪明的方案名。',
          anim(stage) { stage.reveal('n1', 'drop'); J2A.fx.ding(); },
        },
      ],
    },

    /* ================= 场景 3:显存计算题 ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 42, text: '一道送分题:显存怎么算?', size: 24, weight: 800 });
        V.roughRect(stage, 'board', { x: 150, y: 90, w: 660, h: 180, fill: '#fffdf6', width: 3 });
        V.label(stage, 'f1', { x: 480, y: 130, text: '显存 ≈ 参数量 × 每参数字节 + KV Cache', size: 19, weight: 800 });
        V.label(stage, 'f2', { x: 480, y: 172, text: '7B 模型 · INT4 = 7 × 0.5 字节 ≈ 3.5 GB 权重', size: 15 });
        V.label(stage, 'f3', { x: 480, y: 202, text: '再留 1~2 GB 给上下文缓存与开销 → 6 GB 显卡稳了', size: 15 });
        const cards = [
          ['8 GB 显卡', '7B · INT4\n轻负载 OK', '#e2f0e0'],
          ['24 GB 显卡', '14B~32B · 量化\n生产单机可行', '#fdf0cf'],
          ['CPU + 大内存', '小模型 GGUF\n能跑,就是慢', '#e0edfa'],
        ];
        cards.forEach(([name, desc, bg], i) => {
          const x = 110 + i * 260;
          V.roughRect(stage, 'hw' + i, { x, y: 300, w: 220, h: 110, fill: bg, width: 2.6 });
          V.label(stage, 'hl' + i, { x: x + 110, y: 334, text: name, size: 16.5, weight: 800 });
          desc.split('\n').forEach((line, j) => {
            V.label(stage, 'hd' + i + '_' + j, { x: x + 110, y: 362 + j * 22, text: line, size: 12, color: '#5c584c' });
          });
        });
      },
      beats: [
        {
          text: '送你一道面试送分题:显存怎么估?口诀:参数量乘每参数字节数,再留一份给 KV Cache 上下文缓存。',
          anim(stage) {
            stage.reveal('t', 'drop');
            stage.reveal('board', 'grow'); stage.reveal('f1', 'fade');
          },
        },
        {
          text: '七十亿模型 INT4,权重约三点五 GB;加上缓存和开销,六 GB 显卡稳稳跑。二十四 GB,就能上到十四 B 甚至三十几 B 的量化版。',
          anim(stage) {
            stage.reveal('f2', 'fade');
            stage.after(900, () => stage.reveal('f3', 'fade'));
            J2A.fx.tick();
          },
        },
        {
          text: '没显卡也有办法:GGUF 格式加 CPU 推理,小模型照样能跑,就是慢一点。到手这台笔记本,今晚就能跑起来。',
          anim(stage) {
            for (let i = 0; i < 3; i++) stage.after(i * 320, () => {
              stage.reveal('hw' + i, 'pop'); stage.reveal('hl' + i, 'fade');
              stage.reveal('hd' + i + '_0', 'fade'); stage.reveal('hd' + i + '_1', 'fade');
            });
            J2A.fx.ding();
          },
        },
      ],
    },

    /* ================= 场景 4:工具生态 ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 46, text: '两员大将:Ollama 与 vLLM', size: 25, weight: 800 });
        /* Ollama */
        V.roughRect(stage, 'ol', { x: 110, y: 110, w: 350, h: 210, fill: '#e2f0e0', width: 3 });
        V.chip(stage, 'olc', { x: 200, y: 92, w: 170, h: 44, text: 'Ollama', bg: '#fffdf6', size: 17, weight: 700 });
        V.label(stage, 'ol1', { x: 285, y: 180, text: '本地玩模型,一键起飞', size: 15.5, weight: 700 });
        ['ollama pull qwen3:7b', 'ollama run qwen3:7b', '自带 OpenAI 兼容 API'].forEach((line, j) => {
          V.label(stage, 'old' + j, { x: 285, y: 212 + j * 26, text: '$ ' + line, size: 12.5, mono: true, anchor: 'middle' });
        });
        /* vLLM */
        V.roughRect(stage, 'vl', { x: 510, y: 110, w: 350, h: 210, fill: '#e0edfa', width: 3 });
        V.chip(stage, 'vlc', { x: 585, y: 92, w: 200, h: 44, text: 'vLLM', bg: '#fffdf6', size: 17, weight: 700 });
        V.label(stage, 'vl1', { x: 685, y: 180, text: 'GPU 服务器扛吞吐', size: 15.5, weight: 700 });
        ['PagedAttention 显存复用', '连续批处理,吞吐翻几倍', '生产部署的主力选择'].forEach((line, j) => {
          V.label(stage, 'vld' + j, { x: 685, y: 212 + j * 26, text: line, size: 12.5, anchor: 'middle' });
        });
        V.note(stage, 'n1', {
          x: 170, y: 350, w: 620, h: 90, color: 'white', title: '选择直觉',
          lines: ['自己电脑尝鲜、内网小团队 → Ollama', '要扛并发、算总账 → GPU + vLLM;中间还有 llama.cpp / LM Studio 一家人'],
        });
      },
      beats: [
        {
          text: '工具层面记住两员大将。自己电脑尝鲜,用 Ollama:一行命令拉模型、一行命令开聊,还自带 OpenAI 兼容接口,你的 Java 应用直接连。',
          anim(stage) {
            stage.reveal('t', 'drop');
            stage.reveal('ol', 'grow'); stage.reveal('olc', 'pop'); stage.reveal('ol1', 'fade');
            for (let j = 0; j < 3; j++) stage.after(300 + j * 300, () => stage.reveal('old' + j, 'fade'));
            J2A.fx.whoosh();
          },
        },
        {
          text: '生产扛吞吐,上 vLLM:PagedAttention 复用显存、连续批处理,吞吐翻好几倍,是 GPU 服务器部署的主力。',
          anim(stage) {
            stage.reveal('vl', 'grow'); stage.reveal('vlc', 'pop'); stage.reveal('vl1', 'fade');
            for (let j = 0; j < 3; j++) stage.after(300 + j * 300, () => stage.reveal('vld' + j, 'fade'));
          },
        },
        {
          text: '一句口诀收尾:本地玩用 Ollama,扛并发用 vLLM。下一集,去看会看图、会画画、会听话的多模态模型。',
          anim(stage) { stage.reveal('n1', 'drop'); J2A.fx.ding(); },
        },
      ],
    },
  ],
});
})();
