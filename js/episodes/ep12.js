/* ============================================================
   EP12 · 微调:LoRA 与 SFT
   场景:1 决策树:RAG 还是微调 / 2 SFT 回顾 / 3 LoRA 原理
   ============================================================ */
(function () {
'use strict';
const J2A = window.J2A;
const V = J2A.V;
const INK = V.INK;

J2A.registerEpisode({
  id: 'ep12',
  title: '微调:LoRA 与 SFT',
  duration: 240,
  keyPoints: [
    '先问三个问题:是知识问题还是行为问题?知识常更新吗?要溯源吗?',
    '知识更新 / 需要溯源 → RAG;风格、格式、领域语感 → 微调;可以叠加',
    'LoRA:冻结原权重,只训练低秩补丁,显存和存储降一到两个数量级',
    '全参数微调是大厂的游戏,应用工程师玩 LoRA / QLoRA 就够',
  ],

  scenes: [
    /* ================= 场景 1:决策树 ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 42, text: '微调之前,先做选择题', size: 25, weight: 800 });
        /* 决策树 */
        V.chip(stage, 'q0', { x: 350, y: 92, w: 260, h: 48, text: '你的问题是什么类型?', bg: '#e0edfa', size: 15.5 });
        V.arrow(stage, 'a1', { x1: 420, y1: 140, x2: 290, y2: 182, color: '#8b867a', width: 2.6, head: 0.8 });
        V.arrow(stage, 'a2', { x1: 540, y1: 140, x2: 670, y2: 182, color: '#8b867a', width: 2.6, head: 0.8 });
        V.label(stage, 'l1', { x: 310, y: 156, text: '知识 / 事实', size: 13.5, color: '#8b867a' });
        V.label(stage, 'l2', { x: 630, y: 156, text: '风格 / 行为', size: 13.5, color: '#8b867a' });
        V.note(stage, 'rag', {
          x: 100, y: 186, w: 340, h: 128, color: 'green', title: '→ 用 RAG',
          lines: ['文档频繁更新、需要出处', '新员工手册、产品 FAQ、工单库', '改文档立刻生效,零训练成本'],
        });
        V.note(stage, 'ft', {
          x: 520, y: 186, w: 340, h: 128, color: 'purple', title: '→ 用微调',
          lines: ['固定风格 / 固定输出格式', '领域黑话、代码方言、客服话术', '需要几百到几千条样本'],
        });
        V.note(stage, 'both', {
          x: 220, y: 340, w: 520, h: 84, color: 'white', title: '还可以叠加',
          lines: ['微调管「怎么说」,RAG 管「说什么」', '先用微调调好语感,再用 RAG 喂实时知识'],
        });
      },
      beats: [
        {
          text: '第四站,深水区。第一课:微调。但动手之前,先做一道选择题——你到底该不该微调?',
          anim(stage) { stage.reveal('t', 'drop'); stage.reveal('q0', 'pop'); },
        },
        {
          text: '问题分两种。知识型的:公司手册、产品参数、工单记录——会频繁更新、需要出处。这种,用 RAG,改文档立刻生效,别折腾训练。',
          anim(stage) {
            stage.reveal('a1', 'fade'); stage.reveal('l1', 'fade');
            stage.after(500, () => { stage.reveal('rag', 'slide-l'); J2A.fx.tick(); });
          },
        },
        {
          text: '行为型的:固定风格、固定格式、领域黑话、客服话术。这种提示词管不细,才是微调的主场,几百到几千条样本就够。',
          anim(stage) {
            stage.reveal('a2', 'fade'); stage.reveal('l2', 'fade');
            stage.after(500, () => { stage.reveal('ft', 'slide-r'); J2A.fx.tick(); });
          },
        },
        {
          text: '而且两者可以叠加:微调管「怎么说」,RAG 管「说什么」。先调好语感,再喂实时知识——很多生产系统就是这么干的。',
          anim(stage) { stage.reveal('both', 'drop'); J2A.fx.ding(); },
        },
      ],
    },

    /* ================= 场景 2:SFT 回顾 + 代价 ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 44, text: '微调 = 第六集的 SFT,缩小版', size: 23, weight: 800 });
        const steps = [['选择基座模型', '#e0edfa'], ['准备样本\n(指令→期望输出)', '#fffdf6'], ['继续训练', '#e2f0e0'], ['得到新模型', '#fdf0cf']];
        steps.forEach(([lab, bg], i) => {
          const x = 80 + i * 215;
          V.roughRect(stage, 's' + i, { x, y: 110, w: 180, h: 120, fill: bg, width: 2.8 });
          lab.split('\n').forEach((line, j) => {
            V.label(stage, 'sl' + i + '_' + j, { x: x + 90, y: 158 + j * 26, text: line, size: 14, weight: j === 0 ? 600 : 400 });
          });
          if (i < 3) V.arrow(stage, 'sa' + i, { x1: x + 184, y1: 170, x2: x + 209, y2: 170, color: INK, width: 3, head: 0.8 });
        });
        V.note(stage, 'n1', {
          x: 100, y: 266, w: 740, h: 110, color: 'pink', title: '全参数微调的账单',
          lines: ['七十亿参数 × 每参数两份状态(梯度+优化器)≈ 动辄上百 GB 显存', '每改一版样本,重训一次;存 N 个版本,占 N 份全量存储'],
        });
        V.label(stage, 'ft', { x: 480, y: 410, text: ' —— 直到 LoRA 出现', size: 18, weight: 800, color: '#8e6bbf' });
      },
      beats: [
        {
          text: '微调本身不神秘,就是第六集 SFT 的缩小版:选个开源基座,准备几百条「指令加期望输出」的样本,继续训练。',
          anim(stage) {
            stage.reveal('t', 'drop');
            for (let i = 0; i < 4; i++) stage.after(i * 400, () => {
              stage.reveal('s' + i, 'pop');
              stage.reveal('sl' + i + '_0', 'fade'); stage.reveal('sl' + i + '_1', 'fade');
              if (i < 3) stage.reveal('sa' + i, 'fade');
            });
          },
        },
        {
          text: '麻烦在账单:全参数微调,七十亿的模型,训练状态动辄上百 GB 显存;每改一版样本重训一次,每存一个版本就是一整份模型。',
          anim(stage) { stage.reveal('n1', 'drop'); J2A.fx.pop(); },
        },
        {
          text: '直到二〇二一年,一篇四页的论文带来了救星:LoRA。',
          anim(stage) { stage.reveal('ft', 'pop'); J2A.fx.ding(); },
        },
      ],
    },

    /* ================= 场景 3:LoRA 原理 ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 42, text: 'LoRA:低秩补丁,冻结本体', size: 24, weight: 800 });
        /* W 大矩阵 */
        V.roughRect(stage, 'W', { x: 130, y: 120, w: 200, h: 200, fill: '#e0edfa', width: 3 });
        V.label(stage, 'W-t', { x: 230, y: 226, text: 'W 原权重', size: 18, weight: 800 });
        V.label(stage, 'W-b', { x: 230, y: 252, text: '🔒 冻结,不动', size: 13, color: '#8b867a' });
        /* + 号 */
        V.label(stage, 'plus', { x: 400, y: 228, text: '+', size: 34, weight: 800 });
        /* B·A 两个窄条 */
        V.roughRect(stage, 'B', { x: 450, y: 120, w: 40, h: 200, fill: '#e2f0e0', width: 3 });
        V.label(stage, 'B-t', { x: 470, y: 108, text: 'B', size: 15, weight: 800, anchor: 'middle' });
        V.label(stage, 'dot', { x: 520, y: 228, text: '×', size: 24, weight: 800 });
        V.roughRect(stage, 'A', { x: 550, y: 120, w: 130, h: 40, fill: '#efe7f8', width: 3 });
        V.label(stage, 'A-t', { x: 615, y: 108, text: 'A', size: 15, weight: 800 });
        V.label(stage, 'AB-t', { x: 520, y: 348, text: '低秩补丁:秩 r = 8~64', size: 14.5, weight: 700, color: '#8e6bbf' });
        /* 等式结果 */
        V.label(stage, 'eq', { x: 720, y: 228, text: '=', size: 30, weight: 800 });
        V.roughRect(stage, 'W2', { x: 760, y: 120, w: 160, h: 200, fill: '#fdf0cf', width: 3 });
        V.label(stage, 'W2-t', { x: 840, y: 216, text: '等效新权重', size: 15.5, weight: 800 });
        V.label(stage, 'W2-b', { x: 840, y: 242, text: 'W + BA', size: 13, color: '#8b867a' });
        V.note(stage, 'n1', {
          x: 110, y: 386, w: 360, h: 104, color: 'green', title: '数学直觉',
          lines: ['微调引起的变化,其实「维度很低」', '一个大矩阵的改动,可以用两个', '瘦长矩阵的乘积来近似'],
        });
        V.note(stage, 'n2', {
          x: 510, y: 362, w: 360, h: 96, color: 'blue', title: '工程收益',
          lines: ['可训练参数 ↓ 千倍,显存大降', '补丁只有几十 MB,即插即拔', '一个基座挂 N 个风格补丁'],
        });
      },
      beats: [
        {
          text: 'LoRA 的洞察一句话:微调对权重的改动,其实维度很低。与其重训整个大矩阵,不如冻结它,只学一个「低秩补丁」。',
          anim(stage) {
            stage.reveal('t', 'drop');
            stage.reveal('W', 'grow'); stage.reveal('W-t', 'fade'); stage.reveal('W-b', 'fade');
            J2A.fx.whoosh();
          },
        },
        {
          text: '具体做法:在原权重旁边,接两个瘦长的矩阵 B 乘 A,秩只要八到六十四。训练时原权重锁死,只更新这两个小条。',
          anim(stage) {
            stage.reveal('plus', 'pop');
            stage.after(300, () => { stage.reveal('B', 'grow'); stage.reveal('B-t', 'fade'); });
            stage.after(700, () => { stage.reveal('dot', 'pop'); stage.reveal('A', 'grow'); stage.reveal('A-t', 'fade'); });
            stage.after(1200, () => stage.reveal('AB-t', 'fade'));
          },
        },
        {
          text: '推理时把补丁并回去,效果约等于全量微调,但可训练参数少了上千倍,显存账单一下子友好起来。',
          anim(stage) {
            stage.reveal('eq', 'pop');
            stage.after(300, () => { stage.reveal('W2', 'grow'); stage.reveal('W2-t', 'fade'); stage.reveal('W2-b', 'fade'); });
            J2A.fx.ding();
          },
        },
        {
          text: '工程上更爽:补丁文件只有几十 MB,即插即拔。一个基座模型,挂客服补丁、代码补丁、文案补丁——像给系统换主题。再配上下一集的量化,单卡就能跑。',
          anim(stage) {
            stage.reveal('n1', 'slide-l');
            stage.after(700, () => stage.reveal('n2', 'slide-r'));
          },
        },
      ],
    },
  ],
});
})();
