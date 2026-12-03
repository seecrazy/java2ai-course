/* ============================================================
   EP07 · 推理时刻:token、温度与幻觉
   场景:1 逐 token 生成 / 2 温度 / 3 幻觉从哪来
   ============================================================ */
(function () {
'use strict';
const J2A = window.J2A;
const V = J2A.V;
const INK = V.INK;

J2A.registerEpisode({
  id: 'ep07',
  title: '推理时刻:token、温度与幻觉',
  duration: 240,
  keyPoints: [
    '模型一次只生成一个 token,自回归地循环:接上→再猜',
    '温度控制采样随机度:低=稳定确定,高=发散有创意',
    '幻觉的根源:它在「猜最像的词」,不是在查数据库',
    '上下文窗口有限:装不下的内容它「记不住」',
  ],

  scenes: [
    /* ================= 场景 1:逐 token 生成 ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 46, text: '模型在「打字」,不是在「回答」', size: 23, weight: 800 });
        /* 输入行 */
        V.chip(stage, 'in', { x: 300, y: 96, w: 360, h: 46, text: '输入:Java 的优点是', bg: '#e0edfa', size: 15 });
        /* 候选概率条 */
        V.label(stage, 'pt', { x: 480, y: 176, text: '下一个 token 的概率:', size: 15.5, weight: 700 });
        const cands = [['跨', '平台', 62], ['生态', '成熟', 18], ['性能', '好', 9], ['简单', 8], ['…', 3]];
        cands.forEach(([lab, lab2, v], i) => {
          const g = V.shell(stage, 'cd' + i, 300, 200 + i * 34);
          V.el('rect', { x: 0, y: 0, width: 300, height: 20, rx: 9, fill: '#f1e9d8' }, g.fxi);
          V.el('rect', { x: 0, y: 0, width: 300, height: 20, rx: 9, fill: i === 0 ? '#57a05e' : '#4a90d9', class: 'fill' }, g.fxi);
          V.text(g.fxi, 316, 15, `${lab}${lab2 || ''} · ${v}%`, { size: 13.5, anchor: 'start' });
        });
        /* 生成循环 */
        V.chip(stage, 'g1', { x: 700, y: 96, w: 200, h: 44, text: '已生成:跨平台', bg: '#e2f0e0', size: 14 });
        V.arrow(stage, 'la', { x1: 800, y1: 146, x2: 800, y2: 186, color: '#8b867a', width: 2.6 });
        V.chip(stage, 'loop', { x: 690, y: 190, w: 220, h: 72, text: '接回去,继续猜\n↻ 自回归循环', bg: '#fdf0cf', size: 13.5 });
        V.baodou(stage, 'bd', { x: 130, y: 120, s: 0.6, mood: 'teach', arm: 'point' });
      },
      beats: [
        {
          text: '训练讲完了,现在看推理——就是你按下回车之后发生的事。第一个真相:模型不是想好一段话再输出,而是一次只猜一个 token。',
          anim(stage) {
            stage.reveal('t', 'drop'); stage.reveal('bd', 'pop');
            stage.reveal('in', 'slide-l');
          },
        },
        {
          text: '比如输入「Java 的优点是」,模型心里其实排出一张概率表:跨平台六成二,生态成熟一成八,性能好不到一成……',
          anim(stage) {
            stage.reveal('pt', 'fade');
            for (let i = 0; i < 5; i++) stage.after(i * 280, () => {
              stage.reveal('cd' + i, 'slide-r');
              const f = stage.get('cd' + i).querySelector('.fill');
              f.style.width = '0%';
              stage.tween({ dur: 600, update: k => { f.style.width = ([62, 18, 9, 8, 3][i] * 3 * k) + '%'; } });
            });
          },
        },
        {
          text: '采样一个,输出,然后把它接回输入末尾,再猜下一个——如此循环。这个机械的循环,有个学名,叫自回归。',
          anim(stage) {
            stage.reveal('g1', 'pop'); stage.reveal('la', 'fade'); stage.reveal('loop', 'pop');
            stage.cls('loop', 'fx-wiggle'); J2A.fx.tick();
          },
        },
        {
          text: '所以你看着字一个个蹦出来,不是打字机效果做给你看的,是它真的一个 token 一个 token 现猜的。这也解释了为什么长回答的后半段,可能跟前半段自相矛盾。',
          anim(stage) {
            const fills = stage.root.querySelectorAll('[data-id^="cd"] .fill');
            fills.forEach((f, i) => stage.after(i * 150, () => f.setAttribute('fill', '#8e6bbf')));
            J2A.fx.ding();
          },
        },
      ],
    },

    /* ================= 场景 2:温度 ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 42, text: '温度:给随机性装个旋钮', size: 25, weight: 800 });
        const cols = [
          ['T = 0.2', '保守', [88, 6, 3, 2, 1], '#4a90d9'],
          ['T = 1.0', '均衡', [45, 25, 15, 10, 5], '#57a05e'],
          ['T = 1.8', '狂野', [26, 23, 20, 17, 14], '#e0574b'],
        ];
        cols.forEach(([lab, mood, dist, color], c) => {
          const x0 = 130 + c * 280;
          V.chip(stage, 'th' + c, { x: x0, y: 96, w: 200, h: 44, text: `${lab} · ${mood}`, bg: '#fffdf6', size: 15 });
          dist.forEach((v, i) => {
            const g = V.shell(stage, `tb${c}_${i}`, x0 + 20, 162 + i * 34);
            V.el('rect', { x: 0, y: 0, width: 160, height: 20, rx: 9, fill: '#f1e9d8' }, g.fxi);
            V.el('rect', { x: 0, y: 0, width: 160, height: 20, rx: 9, fill: color, class: 'fill' }, g.fxi);
          });
        });
        V.note(stage, 'n1', {
          x: 110, y: 350, w: 360, h: 96, color: 'blue', title: '工程直觉',
          lines: ['写代码 / 抽取信息:T 调低', '文案 / 头脑风暴:T 调高'],
        });
        V.note(stage, 'n2', {
          x: 500, y: 350, w: 360, h: 96, color: 'pink', title: 'API 里就是一行参数',
          lines: ['temperature: 0.7', '以后调接口,你知道它在干嘛了'],
        });
      },
      beats: [
        {
          text: '采样的时候有个关键旋钮:温度。它决定模型有多「敢」。同一个概率表,温度不同,选出来的词完全不同。',
          anim(stage) {
            stage.reveal('t', 'drop');
            for (let c = 0; c < 3; c++) stage.after(c * 450, () => stage.reveal('th' + c, 'pop'));
          },
        },
        {
          text: '温度低,概率被拉得更开:高分的更可能中选,输出稳定、可复现,适合写代码、做抽取。',
          anim(stage) {
            for (let i = 0; i < 5; i++) stage.after(i * 120, () => {
              stage.reveal('tb0_' + i, 'slide-r');
              const f = stage.get('tb0_' + i).querySelector('.fill');
              f.style.width = '0%';
              stage.tween({ dur: 500, update: k => { f.style.width = ([88, 6, 3, 2, 1][i] * 1.8 * k) + '%'; } });
            });
          },
        },
        {
          text: '温度高,概率被压平:冷门词也有机会,输出更发散、有创意,甚至惊艳——当然也更容易跑偏。',
          anim(stage) {
            for (let i = 0; i < 5; i++) stage.after(i * 120, () => {
              stage.reveal('tb2_' + i, 'slide-r');
              const f = stage.get('tb2_' + i).querySelector('.fill');
              f.style.width = '0%';
              stage.tween({ dur: 500, update: k => { f.style.width = ([26, 23, 20, 17, 14][i] * 6 * k) + '%'; } });
            });
            stage.after(900, () => { stage.reveal('tb1_0', 'fade'); stage.reveal('tb1_1', 'fade'); });
          },
        },
        {
          text: '以后你调大模型 API,看到 temperature 这个参数,就知道:这是在给随机性调档。而它,也悄悄埋下了下一个话题——幻觉。',
          anim(stage) {
            stage.reveal('n1', 'slide-l');
            stage.after(800, () => stage.reveal('n2', 'slide-r'));
            J2A.fx.ding();
          },
        },
      ],
    },

    /* ================= 场景 3:幻觉从哪来 ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 46, text: '幻觉:一本正经的胡说八道', size: 25, weight: 800 });
        V.bubble(stage, 'bq', { x: 100, y: 100, w: 330, h: 84, text: '《码上懂AI》的作者是谁?', q: true });
        V.bubble(stage, 'ba', { x: 500, y: 100, w: 360, h: 84, text: '作者是著名计算机科学家张三,该书出版于……' });
        V.chip(stage, 'fake', { x: 640, y: 190, w: 220, h: 40, text: '⚠ 张三是编的!', bg: '#fbe3df', size: 14, rotate: -3 });
        /* 两条对比路径 */
        V.note(stage, 'n1', {
          x: 100, y: 260, w: 360, h: 128, color: 'pink', title: '为什么',
          lines: ['模型的本质是「猜最像的词」', '不是查数据库、不是搜索', '知识有截止日期,细节常张冠李戴'],
        });
        V.note(stage, 'n2', {
          x: 500, y: 260, w: 360, h: 128, color: 'green', title: '怎么办',
          lines: ['要求它「不知道就说不知道」', '重要事实外接知识库(RAG,第 9 集)', '关键输出要做校验'],
        });
        /* 上下文窗口 */
        V.label(stage, 'ct', { x: 480, y: 425, text: '还有一件事:上下文窗口有限——装不下的对话,它是真的「不记得」', size: 14.5, color: '#8b867a' });
      },
      beats: [
        {
          text: '现在揭晓大模型最著名的毛病:幻觉。你问它一本不存在的书,它可能面不改色地给你编一个作者和出版年份。',
          anim(stage) {
            stage.reveal('t', 'drop');
            stage.reveal('bq', 'slide-l');
            stage.after(900, () => { stage.reveal('ba', 'slide-r'); stage.reveal('fake', 'pop'); J2A.fx.pop(); });
          },
        },
        {
          text: '根源不在 bug,而在机制:它的本质是猜下一个最像的词。语言流畅它最擅长,事实核查它压根没有——除非你给它工具。',
          anim(stage) { stage.reveal('n1', 'slide-l'); },
        },
        {
          text: '工程上的对策:提示里要求「不知道就明确说不知道」;重要事实走外挂知识库,也就是第九集的 RAG;关键输出,务必程序化校验。',
          anim(stage) { stage.reveal('n2', 'slide-r'); J2A.fx.ding(); },
        },
        {
          text: '另外记得:上下文窗口是有限的。聊了几百轮之后它开始忘事,不是闹脾气,是真的装不下了。第二站到这儿毕业——下一站,进入应用开发的主战场!',
          anim(stage) {
            stage.reveal('ct', 'fade');
            stage.cls('ct', 'fx-blink');
          },
        },
      ],
    },
  ],
});
})();
