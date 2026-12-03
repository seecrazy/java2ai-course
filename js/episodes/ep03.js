/* ============================================================
   EP03 · 神经网络与反向传播
   场景:1 神经元 / 2 层与网络 / 3 反向传播
   ============================================================ */
(function () {
'use strict';
const J2A = window.J2A;
const V = J2A.V;
const INK = V.INK;

J2A.registerEpisode({
  id: 'ep03',
  title: '神经网络与反向传播',
  duration: 240,
  keyPoints: [
    '神经元 = 加权求和 + 激活函数,权重就是待学习的参数',
    '多层网络逐层抽象:深度 = 表达复杂规律的能力',
    '前向传播算预测,反向传播按「贡献」把误差分摊回每个权重',
    '训练 = 前向 → 算损失 → 反向 → 微调,循环百万次',
  ],

  scenes: [
    /* ================= 场景 1:一个神经元 ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 56, text: '一个神经元在干什么?', size: 27, weight: 800 });
        /* 三个输入 */
        const ins = [['免费×3', 120], ['含链接', 235], ['大写标题', 350]];
        ins.forEach(([lab, y], i) => {
          V.chip(stage, 'in' + i, { x: 60, y: y - 18, w: 118, h: 38, text: lab, bg: '#e0edfa', size: 14 });
          V.label(stage, 'w' + i, { x: 236, y: y - 26, text: ['w₁ = 0.8', 'w₂ = 0.5', 'w₃ = 0.1'][i], size: 13, color: '#8b867a' });
        });
        ins.forEach(([, y], i) => {
          V.arrow(stage, 'ain' + i, { x1: 182, y1: y, x2: 330, y2: 235 + (i - 1) * 22, color: INK, width: 2.6, curve: 0.05, head: 0.8 });
        });
        /* 求和圆 */
        V.blob(stage, 'sum', { x: 372, y: 235, rx: 46, ry: 46, fill: '#fffdf6', stroke: INK, width: 3.2 });
        V.label(stage, 'sum-t', { x: 372, y: 230, text: 'Σ 加权求和', size: 13, weight: 700 });
        V.label(stage, 'sum-b', { x: 372, y: 250, text: '+ b 偏置', size: 12, color: '#8b867a' });
        V.arrow(stage, 'a1', { x1: 420, y1: 235, x2: 508, y2: 235, color: INK, width: 2.8 });
        /* 激活函数 */
        V.blob(stage, 'act', { x: 556, y: 235, rx: 50, ry: 46, fill: '#fdf0cf', stroke: INK, width: 3.2 });
        V.label(stage, 'act-t', { x: 556, y: 231, text: '激活函数', size: 13.5, weight: 700 });
        V.label(stage, 'act-b', { x: 556, y: 250, text: 'f(x)', size: 12, color: '#8b867a' });
        const sq = V.shell(stage, 'scurve', 530, 262);
        V.el('path', { d: 'M0 26 Q4 26 10 14 T26 -8', fill: 'none', stroke: '#e0574b', 'stroke-width': 2.6, 'stroke-linecap': 'round' }, sq.fxi);
        V.arrow(stage, 'a2', { x1: 606, y1: 235, x2: 700, y2: 235, color: INK, width: 2.8 });
        V.chip(stage, 'out', { x: 712, y: 208, w: 170, h: 54, text: '垃圾概率 0.93', bg: '#fbe3df', size: 15 });
        V.note(stage, 'n1', {
          x: 700, y: 330, w: 226, h: 108, color: 'blue', title: '加权投票',
          lines: ['每个输入乘上权重再求和', '激活函数决定「发言强度」'],
        });
        V.baodou(stage, 'bd', { x: 120, y: 420, s: 0.72, mood: 'teach' });
      },
      beats: [
        {
          text: '上一集,我们用一条直线分开了垃圾邮件。但真实世界的问题,往往不是一条直线能搞定的。这就要请出神经网络,而它的基本零件,叫神经元。',
          anim(stage) { stage.reveal('t', 'drop'); stage.reveal('bd', 'pop'); },
        },
        {
          text: '一个神经元干的事特别朴素:把输入各乘一个权重,加起来,再加个偏置。你可以理解为一场加权投票——每个证据有多重要,由权重说了算。',
          anim(stage) {
            J2A.fx.whoosh();
            [0, 1, 2].forEach((i, k) => stage.after(k * 280, () => {
              stage.reveal('in' + i, 'slide-l'); stage.reveal('w' + i, 'fade'); stage.reveal('ain' + i, 'fade');
            }));
            stage.after(1000, () => { stage.reveal('sum', 'pop'); stage.reveal('sum-t', 'fade'); stage.reveal('sum-b', 'fade'); J2A.fx.pop(); });
          },
        },
        {
          text: '求和结果再过一个激活函数,给这票「定个性」:是强烈支持,还是不痛不痒。常见的激活函数会把输出压到零到一之间,或者保留正值、砍掉负值。',
          anim(stage) {
            stage.reveal('a1', 'fade');
            stage.after(300, () => { stage.reveal('act', 'pop'); stage.reveal('act-t', 'fade'); stage.reveal('act-b', 'fade'); stage.reveal('scurve', 'pop'); });
            stage.after(1100, () => { stage.reveal('a2', 'fade'); stage.reveal('out', 'pop'); J2A.fx.ding(); });
          },
        },
        {
          text: '看到这你可能会心一笑:这不就是带权重的流水线吗?没错。关键在于,权重不是人定的,是上一集说的梯度下降,从数据里学出来的。',
          anim(stage) { stage.reveal('n1', 'slide-r'); stage.cls('bd', 'fx-wiggle'); },
        },
      ],
    },

    /* ================= 场景 2:层与网络 ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 44, text: '把神经元连成网络', size: 26, weight: 800 });
        V.network(stage, 'net', {
          x: 300, y: 240, layers: [3, 4, 4, 2], gapX: 130, gapY: 62, r: 17,
          colors: ['#e0edfa', '#fffdf6', '#fffdf6', '#e2f0e0'],
          labels: ['输入层', '隐藏层 1', '隐藏层 2', '输出层'],
        });
        V.note(stage, 'n1', {
          x: 660, y: 60, w: 258, h: 118, color: 'white', title: '深度 = 逐层抽象',
          lines: ['图片:像素 → 边缘 → 形状 → 部件', '邮件:词 → 短语 → 意图 → 判断'],
        });
        V.chip(stage, 'o1', { x: 720, y: 350, w: 180, h: 40, text: '输出:垃圾 0.93', bg: '#fbe3df', size: 14 });
        V.chip(stage, 'o2', { x: 720, y: 402, w: 180, h: 40, text: '输出:正常 0.07', bg: '#e2f0e0', size: 14 });
      },
      beats: [
        {
          text: '一个神经元能力有限,但把它们连成层、再把层叠起来,就大不一样了。数据从左边的输入层进来,穿过一层层隐藏层,最后从输出层给出答案。这个过程叫前向传播。',
          anim(stage) {
            stage.reveal('t', 'fade');
            stage.reveal('net', 'grow');
            J2A.fx.whoosh();
            [0, 1, 2].forEach((i, k) => stage.after(900 + k * 500, () => {
              const es = stage.get('net').querySelectorAll(`.edge-${k}`);
              es.forEach(e => e.setAttribute('stroke', 'rgba(74,144,217,.55)'));
              J2A.fx.tick();
            }));
          },
        },
        {
          text: '为什么要「深」?因为每一层都在做一次抽象:看图片时,底层认像素,中层认边缘和形状,高层认眼睛和鼻子。你的垃圾邮件也一样:从词,到短语,再到意图。',
          anim(stage) {
            stage.reveal('n1', 'slide-r');
            stage.reveal('o1', 'pop');
            stage.after(600, () => stage.reveal('o2', 'pop'));
            J2A.fx.pop();
          },
        },
        {
          text: '层数越多,能表达的规律就越复杂。今天的大语言模型,就是几百层、几千亿个权重的超级网络——但零件,和你现在看到的这个,是同一个。',
          anim(stage) {
            const nodes = stage.get('net').querySelectorAll('circle');
            nodes.forEach((c, i) => stage.after(i * 60, () => c.setAttribute('fill', '#fdf0cf')));
            J2A.fx.ding();
          },
        },
      ],
    },

    /* ================= 场景 3:反向传播 ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 44, text: '预测错了,怎么问责?', size: 26, weight: 800 });
        /* 网络缩影 */
        V.network(stage, 'net', {
          x: 300, y: 250, layers: [3, 4, 2], gapX: 170, gapY: 66, r: 17,
          colors: ['#e0edfa', '#fffdf6', '#e2f0e0'],
        });
        V.chip(stage, 'pred', { x: 120, y: 70, w: 210, h: 44, text: '预测:正常 0.8', bg: '#e2f0e0', size: 15 });
        V.chip(stage, 'truth', { x: 120, y: 128, w: 210, h: 44, text: '真相:垃圾 ✗', bg: '#fbe3df', size: 15 });
        V.label(stage, 'loss', { x: 225, y: 200, text: '损失 = 0.8', size: 18, weight: 800, color: '#e0574b' });
        /* 反向箭头 */
        [[610, 250, 440, 250], [440, 250, 270, 250]].forEach(([x1, y1, x2, y2], i) => {
          V.arrow(stage, 'bk' + i, { x1, y1: y1 - 90 + i * 0, x2, y2: y2 - 90, color: '#e0574b', width: 3.4, curve: -0.18 });
        });
        V.label(stage, 'bk-t', { x: 440, y: 118, text: '误差往回传 ↩', size: 16, weight: 700, color: '#e0574b' });
        V.note(stage, 'n1', {
          x: 650, y: 60, w: 262, h: 122, color: 'pink', title: '反向传播 Backprop',
          lines: ['用链式法则算出:每个权重', '对这次错误「贡献」了多少', '贡献大的,多改一点'],
        });
        V.note(stage, 'n2', {
          x: 650, y: 210, w: 262, h: 106, color: 'green', title: '一轮训练',
          lines: ['前向 → 算损失 → 反向 → 微调', '如此重复几百万轮'],
        });
        V.baodou(stage, 'bd', { x: 130, y: 430, s: 0.72, mood: 'happy', arm: 'up' });
      },
      beats: [
        {
          text: '网络刚初始化时基本靠蒙。比如这封其实是垃圾邮件,它却预测八成正常——错了,损失很大。现在问题来了:几百万个权重,到底该怪谁?',
          anim(stage) {
            stage.reveal('t', 'fade');
            stage.reveal('net', 'grow');
            stage.reveal('pred', 'pop');
            stage.after(800, () => { stage.reveal('truth', 'drop'); stage.reveal('loss', 'pop'); J2A.fx.pop(); });
          },
        },
        {
          text: '反向传播给出了答案:利用链式法则,把误差从输出层一层层往回推,精确算出每个权重对这次错误贡献了多少。贡献大的多改一点,贡献小的少改一点。',
          anim(stage) {
            stage.reveal('bk0', 'fade');
            stage.after(500, () => { stage.reveal('bk1', 'fade'); stage.reveal('bk-t', 'fade'); J2A.fx.whoosh(); });
            stage.after(1200, () => stage.reveal('n1', 'slide-r'));
          },
        },
        {
          text: '然后每个权重朝着减小损失的方向,微调那么一点点。像不像你们的 code review?出了一次线上事故,复盘时把责任定位到具体的人、具体的提交,各自改进。',
          anim(stage) {
            stage.reveal('n2', 'slide-r');
            stage.reveal('bd', 'pop');
            const nodes = stage.get('net').querySelectorAll('circle');
            nodes.forEach((c, i) => stage.after(300 + i * 70, () => c.setAttribute('fill', '#fde9e6')));
          },
        },
        {
          text: '一轮训练就是:前向传播算预测,对比真相算损失,反向传播分摊误差,微调所有权重。把这个循环重复几百万次,网络就从「靠蒙」练成了「高手」。下一站,我们去看语言模型怎么把文字变成数字。',
          anim(stage) {
            const nodes = stage.get('net').querySelectorAll('circle');
            nodes.forEach((c, i) => stage.after(i * 50, () => c.setAttribute('fill', '#e2f0e0')));
            J2A.fx.ding();
            stage.cls('bd', 'fx-wiggle');
          },
        },
      ],
    },
  ],
});
})();
