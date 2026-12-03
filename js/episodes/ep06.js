/* ============================================================
   EP06 · 大模型是怎样炼成的
   场景:1 预训练 / 2 监督微调 SFT / 3 RLHF / 4 三级火箭总结
   ============================================================ */
(function () {
'use strict';
const J2A = window.J2A;
const V = J2A.V;
const INK = V.INK;

J2A.registerEpisode({
  id: 'ep06',
  title: '大模型是怎样炼成的',
  duration: 250,
  keyPoints: [
    '预训练:海量文本上玩「猜下一个词」,练出语言与世界的规律',
    'SFT:用高质量问答示范,教「词汇接龙冠军」做助手',
    'RLHF:人类偏好训练奖励模型,再用强化学习逼近它',
    '同一个底座,不同对齐方式,呈现出不同的「性格」',
  ],

  scenes: [
    /* ================= 场景 1:预训练 ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 48, text: '第一级火箭:预训练', size: 26, weight: 800 });
        /* 语料海洋 */
        const books = ['网页', '论文', '书籍', '代码', '百科', '论坛'];
        books.forEach((b, i) => {
          V.chip(stage, 'bk' + i, {
            x: 90 + (i % 3) * 160, y: 110 + Math.floor(i / 3) * 62, w: 140, h: 46,
            text: '📄 ' + b, bg: '#e0edfa', size: 14.5,
          });
        });
        V.label(stage, 'tt', { x: 300, y: 300, text: '≈ 数万亿 token 的文本', size: 15, color: '#75705f' });
        V.arrow(stage, 'a1', { x1: 300, y1: 316, x2: 300, y2: 352, color: INK, width: 3 });
        /* 完形填空 */
        V.roughRect(stage, 'quiz', { x: 130, y: 356, w: 340, h: 64, fill: '#fffdf6', width: 2.8 });
        V.label(stage, 'quiz-t', { x: 300, y: 394, text: '「床前明月____」下一个词是?', size: 16.5, weight: 700 });
        V.note(stage, 'n1', {
          x: 540, y: 96, w: 340, h: 120, color: 'blue', title: '猜词,看似简单',
          lines: ['要猜对「光」,得懂韵律、语境、常识', '为了猜好下一个词,模型被迫', '学会语法、事实、甚至推理'],
        });
        V.note(stage, 'n2', {
          x: 540, y: 240, w: 340, h: 104, color: 'pink', title: '代价',
          lines: ['几千张 GPU,跑上几个月', '烧钱以千万美元计'],
        });
        V.baodou(stage, 'bd', { x: 840, y: 400, s: 0.72, mood: 'wow' });
      },
      beats: [
        {
          text: '读懂了 Transformer,我们来看它怎么变成 ChatGPT。大模型的训练像一枚三级火箭,第一级,叫预训练。',
          anim(stage) { stage.reveal('t', 'drop'); },
        },
        {
          text: '把整个互联网规模的文本——网页、论文、书籍、代码——通通喂给模型,只布置一个作业:猜下一个词。',
          anim(stage) {
            J2A.fx.whoosh();
            for (let i = 0; i < 6; i++) stage.after(i * 170, () => stage.reveal('bk' + i, 'pop'));
            stage.after(1200, () => { stage.reveal('tt', 'fade'); stage.reveal('a1', 'fade'); });
          },
        },
        {
          text: '别小看这个游戏。想猜对「床前明月光」的光,你得懂韵律、懂语境、懂常识。为了把下一个词猜得足够好,模型被迫学会了语法、事实,甚至推理的规律。',
          anim(stage) {
            stage.reveal('quiz', 'pop'); stage.reveal('quiz-t', 'fade'); J2A.fx.ding();
            stage.after(800, () => stage.reveal('n1', 'slide-r'));
          },
        },
        {
          text: '代价当然不小:几千张 GPU 跑几个月,烧掉千万美元。这一步只有大厂和研究机构玩得起,但它的产物——基座模型,是可以拿来复用的。',
          anim(stage) { stage.reveal('n2', 'slide-r'); stage.reveal('bd', 'pop'); },
        },
        {
          text: '可这个阶段的模型,只会一项技能:续写。你问它问题,它可能反问你一个问题——因为它见过太多这样的对话文本。想让它当助手,还得二级点火。',
          anim(stage) {
            stage.cls('quiz-t', 'fx-blink');
            stage.after(1500, () => stage.uncls('quiz-t', 'fx-blink'));
          },
        },
      ],
    },

    /* ================= 场景 2:SFT 监督微调 ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 48, text: '第二级火箭:监督微调 SFT', size: 26, weight: 800 });
        const rows = [
          ['🙋 用 Java 怎么读一个文件?', '✅ 这是示例代码……(高质量回答)'],
          ['🙋 帮我把这段话翻译成英文', '✅ Here is the translation…'],
          ['🙋 什么是注意力机制?', '✅ 注意力是一种…(条理清晰)'],
        ];
        rows.forEach(([q, a], i) => {
          const y = 110 + i * 104;
          V.chip(stage, 'q' + i, { x: 90, y, w: 380, h: 42, text: q, bg: '#e0edfa', size: 13.5, });
          V.arrow(stage, 'qa' + i, { x1: 240, y1: y + 46, x2: 240, y2: y + 58, color: '#75705f', width: 2.2, head: 0.7 });
          V.chip(stage, 'a' + i, { x: 140, y: y + 52, w: 520, h: 42, text: a, bg: '#e2f0e0', size: 13.5 });
        });
        V.note(stage, 'n1', {
          x: 700, y: 110, w: 228, h: 160, color: 'green', title: '示范教学',
          lines: ['几万到几十万条', '人工编写的高质量问答', '继续用梯度下降微调', '模型学会了「助手的样子」'],
        });
      },
      beats: [
        {
          text: '第二级火箭,监督微调,简称 SFT。办法朴实无华:雇人写几万条高质量的问答示范。',
          anim(stage) { stage.reveal('t', 'drop'); },
        },
        {
          text: '问题配标准回答,像批好的教材。拿这些数据继续微调,模型就慢慢学会了助手的角色:听问题、给回答、有条理。',
          anim(stage) {
            for (let i = 0; i < 3; i++) stage.after(i * 500, () => {
              stage.reveal('q' + i, 'slide-l');
              stage.after(220, () => { stage.reveal('qa' + i, 'fade'); stage.reveal('a' + i, 'slide-r'); });
            });
            stage.after(2200, () => stage.reveal('n1', 'slide-r'));
          },
        },
        {
          text: '到这里,模型已经很像样了。但什么叫「更好的回答」?事实正确之外,还有有用、诚实、无害——这些没法写成标准答案,需要第三级火箭。',
          anim(stage) { J2A.fx.ding(); stage.cls('n1', 'fx-wiggle'); },
        },
      ],
    },

    /* ================= 场景 3:RLHF ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 42, text: '第三级火箭:RLHF 人类反馈强化学习', size: 22, weight: 800 });
        /* 同一问题三个回答 */
        V.chip(stage, 'q', { x: 240, y: 88, w: 480, h: 42, text: '同一个问题,三个回答,你 pick 谁?', bg: '#e0edfa', size: 14.5 });
        const answers = [
          ['A:简洁准确,还给出处', '#e2f0e0', '🥇 优'],
          ['B:啰嗦但也没错', '#fffdf6', '🥈 中'],
          ['C:一本正经地编造', '#fbe3df', '🥉 差'],
        ];
        answers.forEach(([txt, bg, rank], i) => {
          V.chip(stage, 'an' + i, { x: 100 + i * 280, y: 158, w: 250, h: 92, text: txt, bg, size: 13.5 });
          V.label(stage, 'rk' + i, { x: 225 + i * 280, y: 280, text: rank, size: 17, weight: 800 });
        });
        /* 奖励模型 + 强化学习 */
        V.blob(stage, 'rm', { x: 260, y: 350, rx: 74, ry: 44, fill: '#fdf0cf', stroke: INK, width: 3 });
        V.label(stage, 'rm-t', { x: 260, y: 346, text: '奖励模型', size: 15.5, weight: 700 });
        V.label(stage, 'rm-b', { x: 260, y: 366, text: '学会人类偏好', size: 12, color: '#75705f' });
        V.arrow(stage, 'a1', { x1: 340, y1: 350, x2: 440, y2: 350, color: INK, width: 3 });
        V.blob(stage, 'rl', { x: 530, y: 350, rx: 74, ry: 44, fill: '#efe7f8', stroke: INK, width: 3 });
        V.label(stage, 'rl-t', { x: 530, y: 346, text: '强化学习', size: 15.5, weight: 700 });
        V.label(stage, 'rl-b', { x: 530, y: 366, text: '朝高分回答进化', size: 12, color: '#75705f' });
        V.arrow(stage, 'a2', { x1: 606, y1: 328, x2: 690, y2: 300, color: '#57a05e', width: 3, curve: 0.2 });
        V.chip(stage, 'model', { x: 660, y: 250, w: 200, h: 44, text: '更讨人喜欢的模型', bg: '#e2f0e0', size: 14 });
        V.note(stage, 'n1', {
          x: 700, y: 388, w: 236, h: 92, color: 'white', title: '类比',
          lines: ['像绩效系统:先校准评审口味', '再让模型为「高分」自我优化'],
        });
      },
      beats: [
        {
          text: 'RLHF 分两步。第一步:让同一个问题生成多个回答,请人类给它们排序——哪个更好,哪个更差。',
          anim(stage) {
            stage.reveal('t', 'fade');
            stage.reveal('q', 'pop');
            J2A.fx.whoosh();
            for (let i = 0; i < 3; i++) stage.after(400 + i * 400, () => { stage.reveal('an' + i, 'drop'); stage.reveal('rk' + i, 'pop'); });
          },
        },
        {
          text: '用这些排序数据,训练出一个奖励模型——它学会了给任意回答打分,分数就是人类偏好的近似。',
          anim(stage) {
            stage.reveal('rm', 'grow'); stage.reveal('rm-t', 'fade'); stage.reveal('rm-b', 'fade');
            J2A.fx.ding();
          },
        },
        {
          text: '第二步:用强化学习,让模型朝着奖励模型打高分的方向进化。有点像绩效系统:先校准评审的口味,再让大家为高分自我优化。',
          anim(stage) {
            stage.reveal('a1', 'fade');
            stage.reveal('rl', 'grow'); stage.reveal('rl-t', 'fade'); stage.reveal('rl-b', 'fade');
            stage.after(600, () => { stage.reveal('a2', 'fade'); stage.reveal('model', 'pop'); J2A.fx.pop(); });
            stage.after(1400, () => stage.reveal('n1', 'slide-r'));
          },
        },
        {
          text: '副作用也很有名:模型可能变得过分讨好,或者学会讨好奖励模型而非真人——这叫 reward hacking,是对齐研究的经典难题。',
          anim(stage) { stage.cls('model', 'fx-wiggle'); J2A.fx.tick(); },
        },
      ],
    },

    /* ================= 场景 4:三级火箭总结 ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 60, text: '三级火箭,一图流', size: 27, weight: 800 });
        const stages3 = [
          ['预训练', '海量文本猜词\n学会规律', '#e0edfa'],
          ['SFT', '示范问答\n学会当助手', '#e2f0e0'],
          ['RLHF', '偏好排序\n学会讨人喜欢', '#efe7f8'],
        ];
        stages3.forEach(([name, desc, bg], i) => {
          const x = 110 + i * 280;
          V.roughRect(stage, 'st' + i, { x, y: 150, w: 220, h: 150, fill: bg, width: 3 });
          V.label(stage, 'stl' + i, { x: x + 110, y: 208, text: name, size: 21, weight: 800 });
          desc.split('\n').forEach((line, j) => {
            V.label(stage, 'std' + i + '_' + j, { x: x + 110, y: 240 + j * 24, text: line, size: 13.5, color: '#5c584c' });
          });
          if (i < 2) V.arrow(stage, 'sa' + i, { x1: x + 226, y1: 225, x2: x + 274, y2: 225, color: INK, width: 3.4 });
        });
        V.chip(stage, 'final', { x: 330, y: 340, w: 300, h: 52, text: '= 你每天在用的 ChatGPT 们', bg: '#fdf0cf', size: 16 });
        V.baodou(stage, 'bd', { x: 480, y: 452, s: 0.68, mood: 'cheer', arm: 'up' });
      },
      beats: [
        {
          text: '回顾一下这枚三级火箭:预训练让它学会规律,监督微调让它学会当助手,人类反馈强化学习让它学会更讨人喜欢。',
          anim(stage) {
            stage.reveal('t', 'drop');
            for (let i = 0; i < 3; i++) stage.after(i * 550, () => {
              stage.reveal('st' + i, 'grow'); stage.reveal('stl' + i, 'fade');
              stage.reveal('std' + i + '_0', 'fade'); stage.reveal('std' + i + '_1', 'fade');
              if (i < 2) stage.reveal('sa' + i, 'fade');
            });
          },
        },
        {
          text: '同一个基座,不同的对齐配方,就会呈现不同的性格——严谨的、活泼的、简洁的。模型「人设」的源头,就在训练的这三步里。',
          anim(stage) {
            stage.reveal('final', 'pop'); stage.reveal('bd', 'pop');
            J2A.fx.ding(); stage.cls('bd', 'fx-bob');
          },
        },
      ],
    },
  ],
});
})();
