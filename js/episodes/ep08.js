/* ============================================================
   EP08 · 提示工程:与模型对话的技艺
   场景:1 同一个模型不同命 / 2 四板斧 / 3 思维链与迭代
   ============================================================ */
(function () {
'use strict';
const J2A = window.J2A;
const V = J2A.V;
const INK = V.INK;

J2A.registerEpisode({
  id: 'ep08',
  title: '提示工程:与模型对话的技艺',
  duration: 230,
  keyPoints: [
    '同一个模型,提示不同,表现天差地别——提示词就是你的「代码」',
    '四板斧:角色设定 + 具体任务 + 约束格式 + 少样本示例',
    '思维链:让它「一步步想」,复杂推理准确率大幅提升',
    '提示工程是迭代活:测试、失败案例、改进,像调 bug 一样调提示',
  ],

  scenes: [
    /* ================= 场景 1:同一个模型不同命 ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 44, text: '同一个模型,不同的命', size: 25, weight: 800 });
        /* 同一模型 */
        V.blob(stage, 'model', { x: 480, y: 150, rx: 80, ry: 52, fill: '#efe7f8', stroke: INK, width: 3 });
        V.label(stage, 'model-t', { x: 480, y: 146, text: '同一个模型', size: 17, weight: 700 });
        V.label(stage, 'model-b', { x: 480, y: 168, text: '能力完全一样', size: 12.5, color: '#75705f' });
        /* 左:差提示 */
        V.chip(stage, 'bq', { x: 60, y: 250, w: 250, h: 46, text: '「写个周报」', bg: '#fbe3df', size: 15 });
        V.arrow(stage, 'a1', { x1: 185, y1: 205, x2: 400, y2: 172, color: '#e0574b', width: 2.8, curve: 0.12 });
        V.bubble(stage, 'ba', { x: 60, y: 310, w: 250, h: 90, text: '……泛泛而谈的三行废话,还得重写' });
        /* 右:好提示 */
        V.chip(stage, 'gq', { x: 640, y: 250, w: 260, h: 46, text: '「你是我的主管助手…」', bg: '#e2f0e0', size: 15 });
        V.arrow(stage, 'a2', { x1: 770, y1: 205, x2: 560, y2: 172, color: '#57a05e', width: 2.8, curve: -0.12 });
        V.bubble(stage, 'ga', { x: 640, y: 310, w: 260, h: 90, text: '……结构清晰、要点齐全,直接能用', q: false });
        V.label(stage, 'cmp', { x: 185, y: 420, text: '⬇ 模糊指令', size: 14, color: '#e0574b', weight: 700 });
        V.label(stage, 'cmp2', { x: 770, y: 420, text: '⬇ 好提示词', size: 14, color: '#57a05e', weight: 700 });
      },
      beats: [
        {
          text: '欢迎来到第三站,应用开发主战场!第一课不是写代码,是写提示。同一个模型,有人用出实习生水平,有人用出专家水平。',
          anim(stage) {
            stage.reveal('t', 'drop');
            stage.reveal('model', 'grow'); stage.reveal('model-t', 'fade'); stage.reveal('model-b', 'fade');
          },
        },
        {
          text: '你说「写个周报」,它给你三行泛泛的废话。因为「周报」在你的公司长什么样,它根本不知道。',
          anim(stage) {
            stage.reveal('bq', 'slide-l'); stage.reveal('a1', 'fade');
            stage.after(900, () => { stage.reveal('ba', 'slide-l'); stage.reveal('cmp', 'fade'); });
          },
        },
        {
          text: '而一句好提示会告诉它:你是谁的助手、写给谁看、包含哪几块、什么语气、多长。同样的能力,产出完全不同。提示词,就是你发给模型的「代码」。',
          anim(stage) {
            stage.reveal('gq', 'slide-r'); stage.reveal('a2', 'fade');
            stage.after(900, () => { stage.reveal('ga', 'slide-r'); stage.reveal('cmp2', 'fade'); J2A.fx.ding(); });
          },
        },
      ],
    },

    /* ================= 场景 2:四板斧 ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 42, text: '好提示的四板斧', size: 25, weight: 800 });
        const cards = [
          ['角色', '「你是资深 Java 架构师」\n给模型一个身份和视角', '#e0edfa'],
          ['任务', '「评审这段代码的\n线程安全问题」\n越具体越好', '#e2f0e0'],
          ['约束', '「只输出 JSON,\n字段:issue, level,\nseverity」\n格式写死', '#fdf0cf'],
          ['示例', '给 1-3 个\n输入→输出范例\n照葫芦画瓢最稳', '#efe7f8'],
        ];
        cards.forEach(([name, desc, bg], i) => {
          const x = 90 + i * 210;
          V.roughRect(stage, 'c' + i, { x, y: 120, w: 180, h: 210, fill: bg, width: 2.8 });
          V.label(stage, 'cl' + i, { x: x + 90, y: 158, text: `${i + 1}. ${name}`, size: 19, weight: 800 });
          desc.split('\n').forEach((line, j) => {
            V.label(stage, 'cd' + i + '_' + j, { x: x + 90, y: 190 + j * 24, text: line, size: 12.5, color: '#5c584c' });
          });
        });
        V.note(stage, 'n1', {
          x: 200, y: 360, w: 560, h: 84, color: 'white', title: '一个感觉',
          lines: ['写提示像写需求文档:角色是谁、干什么、交付什么格式、有没有例子', '—— 跟产品经理对齐的那套,直接搬过来'],
        });
      },
      beats: [
        {
          text: '好提示有套路,四板斧:第一,角色设定——你是资深架构师、你是文案大师。给模型一个视角,输出立刻对味。',
          anim(stage) {
            stage.reveal('t', 'drop');
            ['c0', 'cl0', 'cd0_0', 'cd0_1'].forEach((id, k) => stage.after(k * 150, () => stage.reveal(id, 'pop')));
            J2A.fx.pop();
          },
        },
        {
          text: '第二,具体任务。「优化代码」太泛,「找出这段代码的线程安全问题」才叫具体。模糊进,模糊出。',
          anim(stage) { ['c1', 'cl1', 'cd1_0', 'cd1_1', 'cd1_2'].forEach((id, k) => stage.after(k * 120, () => stage.reveal(id, 'pop'))); },
        },
        {
          text: '第三,输出约束。要接程序,就写死格式:只输出 JSON,字段是这些。这一条,是程序员的专属外挂——让输出可以被代码消费。',
          anim(stage) { ['c2', 'cl2', 'cd2_0', 'cd2_1', 'cd2_2'].forEach((id, k) => stage.after(k * 120, () => stage.reveal(id, 'pop'))); J2A.fx.tick(); },
        },
        {
          text: '第四,少样本示例。给两三个输入输出的例子,比一千句描述都管用。模型最擅长的,就是照葫芦画瓢。',
          anim(stage) { ['c3', 'cl3', 'cd3_0', 'cd3_1', 'cd3_2'].forEach((id, k) => stage.after(k * 120, () => stage.reveal(id, 'pop'))); },
        },
        {
          text: '总结成一句话:写提示,就像跟产品经理对需求——角色是谁、干什么、交付什么格式、有没有验收样例。你的沟通经验,直接复用。',
          anim(stage) { stage.reveal('n1', 'drop'); J2A.fx.ding(); },
        },
      ],
    },

    /* ================= 场景 3:思维链与迭代 ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 42, text: '让它「一步步想」:思维链', size: 24, weight: 800 });
        V.bubble(stage, 'q1', { x: 80, y: 96, w: 300, h: 76, text: '直接问:3.11 和 3.9 谁大?', q: true });
        V.bubble(stage, 'a1', { x: 430, y: 96, w: 300, h: 76, text: '3.11 大!(版本号思维,答错)' });
        V.chip(stage, 'fx', { x: 800, y: 104, w: 130, h: 40, text: '❌ 错', bg: '#fbe3df', size: 15, rotate: 4 });
        V.bubble(stage, 'q2', { x: 80, y: 210, w: 300, h: 96, text: '换个问法:先逐位比较小数,一步一步推理,再给结论', q: true });
        V.bubble(stage, 'a2', { x: 430, y: 210, w: 300, h: 96, text: '先比整数位:相等;再比十分位:9 > 1;所以 3.9 大 ✓' });
        V.chip(stage, 'ok', { x: 800, y: 232, w: 130, h: 40, text: '✓ 对', bg: '#e2f0e0', size: 15, rotate: -4 });
        V.note(stage, 'n1', {
          x: 90, y: 340, w: 380, h: 100, color: 'blue', title: '思维链 Chain of Thought',
          lines: ['复杂推理前,先让它「展示推理步骤」', '准确率显著提升,代价是多花 token'],
        });
        V.note(stage, 'n2', {
          x: 500, y: 340, w: 380, h: 100, color: 'green', title: '迭代,像调 bug',
          lines: ['收集失败案例 → 改提示 → 再测', '提示工程没有银弹,只有循环'],
        });
      },
      beats: [
        {
          text: '再教一招杀手锏:思维链。直接问三点一一和三点九谁大,模型可能抽风答错。',
          anim(stage) {
            stage.reveal('t', 'drop');
            stage.reveal('q1', 'slide-l');
            stage.after(800, () => { stage.reveal('a1', 'slide-r'); stage.reveal('fx', 'pop'); J2A.fx.pop(); });
          },
        },
        {
          text: '但加一句「一步一步推理,再给结论」,它就会老老实实逐位比较——大概率得出正确答案。让它把过程写出来,正确率会大幅提升。',
          anim(stage) {
            stage.reveal('q2', 'slide-l');
            stage.after(800, () => { stage.reveal('a2', 'slide-r'); stage.reveal('ok', 'pop'); J2A.fx.ding(); });
          },
        },
        {
          text: '代价是多花一些 token,换来的是复杂任务的稳定性。什么时候用?数学、逻辑、多步决策,都值得。',
          anim(stage) { stage.reveal('n1', 'slide-l'); },
        },
        {
          text: '最后提醒:提示工程是个迭代活。收集答得差的案例,改提示,再测——跟你调 bug 的循环一模一样。下一集,上真正的硬菜:RAG。',
          anim(stage) { stage.reveal('n2', 'slide-r'); J2A.fx.ding(); },
        },
      ],
    },
  ],
});
})();
