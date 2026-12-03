/* ============================================================
   EP02 · 机器学习:从 if-else 说起
   场景:1 手写规则的天花板 / 2 从数据中学习 / 3 梯度下降
   ============================================================ */
(function () {
'use strict';
const J2A = window.J2A;
const V = J2A.V;
const INK = V.INK;

J2A.registerEpisode({
  id: 'ep02',
  title: '机器学习:从 if-else 说起',
  duration: 230,
  keyPoints: [
    '手写规则(if-else)在复杂世界会失控,机器学习让程序从数据里自己找规律',
    '损失函数量化「错得多离谱」,训练就是把它降到最低',
    '梯度下降:沿最陡的下坡方向一小步一小步走,学习率决定步子大小',
    '机器学习不是魔法,是「自动调参数」的工程问题',
  ],

  scenes: [
    /* ================= 场景 1:手写规则的天花板 ================= */
    {
      setup(stage) {
        V.board(stage, 'board', { x: 60, y: 40, w: 560, h: 360, title: '任务:垃圾邮件分类' });
        V.code(stage, 'code', {
          x: 95, y: 92, w: 400, h: 288, title: 'SpamFilter.java(手写规则版)',
          lines: [
            [['if ', 'kw'], ['(subject.', ''], ['contains', 'fn'], ['(', ''], ['"', ''], ['中奖', 'str'], ['"', ''], [')) ', ''], ['return ', 'kw'], ['SPAM;', '']],
            [['if ', 'kw'], ['(body.', ''], ['contains', 'fn'], ['(', ''], ['"', ''], ['发票代开', 'str'], ['"', ''], [')) ', ''], ['return ', 'kw'], ['SPAM;', '']],
            [['if ', 'kw'], ['(sender.', ''], ['endsWith', 'fn'], ['(', ''], ['".xyz"', 'str'], [')) ', ''], ['return ', 'kw'], ['SPAM;', '']],
            [['// 第 147 条规则……', 'cmt']],
            [['// 每周都在加新规则……', 'cmt']],
            [['// 累了,毁灭吧', 'cmt']],
          ],
        });
        V.note(stage, 'n1', {
          x: 652, y: 74, w: 264, h: 118, color: 'pink', title: '痛点',
          lines: ['规则永远写不完', '垃圾邮件会变形躲避'],
        });
        V.note(stage, 'n2', {
          x: 652, y: 216, w: 264, h: 128, color: 'white', title: '换个思路',
          lines: ['别告诉计算机「怎么分」', '给它看几万封标好的邮件', '让它自己总结规律'],
        });
        V.baodou(stage, 'bd', { x: 800, y: 420, s: 0.78, mood: 'think' });
      },
      beats: [
        {
          text: '上一集我们看了全景图,现在进入第一站的地基。先从一个 Java 工程师最熟悉的东西说起——if-else。',
          anim(stage) { stage.reveal('board', 'fade'); },
        },
        {
          text: '假设老板让你写一个垃圾邮件分类器。最直觉的方案:把垃圾邮件的特征写成规则,一条条判断。',
          anim(stage) { stage.reveal('code', 'slide-l'); J2A.fx.whoosh(); },
        },
        {
          text: '但你很快会发现:规则越写越长,垃圾邮件还会不断变形来躲避你。上周的规则,这周就失效了。这就是手写规则的天花板。',
          anim(stage) { stage.reveal('n1', 'drop'); stage.reveal('bd', 'pop'); J2A.fx.pop(); },
        },
        {
          text: '机器学习的思路完全相反:不告诉计算机怎么分,而是给它几万封标好「垃圾」或「正常」的邮件,让它自己从数据里总结规律。',
          anim(stage) { stage.reveal('n2', 'drop'); J2A.fx.ding(); stage.cls('bd', 'fx-wiggle'); },
        },
      ],
    },

    /* ================= 场景 2:从数据中学习 ================= */
    {
      setup(stage) {
        V.axis(stage, 'ax', { x: 130, y: 400, w: 560, h: 240, xlabel: '词频「免费」', ylabel: '链接数量' });
        const spam = [[0.62, 0.30], [0.72, 0.45], [0.80, 0.25], [0.85, 0.55], [0.68, 0.62], [0.78, 0.72], [0.58, 0.50]];
        const ham = [[0.15, 0.10], [0.22, 0.28], [0.10, 0.35], [0.30, 0.15], [0.35, 0.40], [0.18, 0.55], [0.28, 0.62]];
        const dot = (id, p, color) => V.blob(stage, id, {
          x: 130 + p[0] * 560, y: 400 - p[1] * 240, rx: 8, ry: 8,
          fill: color, stroke: INK, width: 2.2, n: 8, jit: 1.4,
        });
        spam.forEach((p, i) => dot('sp' + i, p, '#fbe3df'));
        ham.forEach((p, i) => dot('hm' + i, p, '#e2f0e0'));
        V.chip(stage, 'lg1', { x: 740, y: 96, w: 108, h: 34, text: '● 垃圾', bg: '#fbe3df' });
        V.chip(stage, 'lg2', { x: 740, y: 140, w: 108, h: 34, text: '● 正常', bg: '#e2f0e0' });
        /* 初始分界线(故意画歪) */
        const ln = V.path(stage, 'ln0', {
          pts: [[150, 150], [400, 320], [660, 260]], color: '#e0574b', width: 4, draw: true,
        });
        V.label(stage, 'loss-lab', { x: 480, y: 70, text: '当前损失:', size: 20, weight: 700 });
        V.label(stage, 'loss-num', { x: 610, y: 70, text: '0', size: 26, weight: 800, color: '#e0574b' });
        V.note(stage, 'n3', {
          x: 700, y: 200, w: 226, h: 132, color: 'blue', title: '损失 Loss',
          lines: ['被分错/离线太近的点越多', '损失越大', '训练目标:让损失尽可能小'],
        });
      },
      beats: [
        {
          text: '把每封邮件变成一个点:横轴是「免费」这个词出现的频率,纵轴是链接数量。垃圾邮件偏右上,正常邮件偏左下——规律,肉眼可见。',
          anim(stage) {
            J2A.fx.whoosh();
            for (let i = 0; i < 7; i++) {
              stage.after(i * 130, () => { stage.reveal('sp' + i, 'pop'); stage.reveal('hm' + i, 'pop'); });
            }
            stage.after(1100, () => { stage.reveal('lg1', 'fade'); stage.reveal('lg2', 'fade'); });
          },
        },
        {
          text: '现在随便画一条分界线。诶,这条线歪得离谱,把不少正常邮件划到了垃圾那侧。它到底错得多离谱?我们需要一个量化指标。',
          anim(stage) {
            stage.draw('ln0', { dur: 1000 });
            stage.after(1200, () => {
              stage.reveal('loss-lab', 'fade');
              const num = stage.get('loss-num').querySelector('text');
              stage.count(num, 0, 87, { dur: 1400 });
              J2A.fx.ding();
            });
          },
        },
        {
          text: '这个指标就叫损失函数。分错的点越多、错得越离谱,损失越大。整个机器学习的训练目标,就一句话:想办法让损失降到最低。',
          anim(stage) { stage.reveal('n3', 'slide-r'); J2A.fx.pop(); },
        },
      ],
    },

    /* ================= 场景 3:梯度下降 ================= */
    {
      setup(stage) {
        /* 碗形山谷 */
        const bowl = (x) => 150 + 0.0022 * (x - 480) * (x - 480);
        const pts = [];
        for (let x = 150; x <= 810; x += 30) pts.push([x, bowl(x)]);
        V.path(stage, 'bowl', { pts, color: INK, width: 4, draw: true });
        /* 小球 */
        const ball = V.shell(stage, 'ball', 250, bowl(250) - 12);
        V.el('circle', { cx: 0, cy: 0, r: 15, fill: '#7bb661', stroke: INK, 'stroke-width': 3 }, ball.fxi);
        V.label(stage, 'flag', { x: 480, y: 118, text: '🏆 损失最小', size: 17, weight: 700, color: '#57a05e' });
        V.arrow(stage, 'arr-down', { x1: 480, y1: 140, x2: 480, y2: 175, color: '#57a05e', width: 3 });
        V.label(stage, 't-lab', { x: 480, y: 428, text: '← 模型参数(比如分界线的斜率)→', size: 14, color: '#8b867a' });
        V.label(stage, 'y-lab', { x: 120, y: 120, anchor: 'end', text: '损失', size: 15, color: '#8b867a' });
        V.note(stage, 'lr1', {
          x: 700, y: 62, w: 232, h: 104, color: 'pink', title: '学习率太大',
          lines: ['一步跨过谷底,来回震荡', '甚至越弹越高,训练发散'],
        });
        V.note(stage, 'lr2', {
          x: 700, y: 190, w: 232, h: 100, color: 'green', title: '学习率太小',
          lines: ['稳是稳,但走到天荒地老', '调参是个技术活'],
        });
        V.baodou(stage, 'bd', { x: 120, y: 400, s: 0.75, mood: 'teach', arm: 'point' });
      },
      beats: [
        {
          text: '怎么找损失最小的点?把损失想成一片地形:横轴是模型参数,纵轴是损失。我们要找的,就是这座山谷的谷底。',
          anim(stage) {
            stage.draw('bowl', { dur: 1200 });
            stage.after(700, () => { stage.reveal('y-lab', 'fade'); stage.reveal('t-lab', 'fade'); });
            stage.after(1100, () => { stage.reveal('ball', 'pop'); J2A.fx.pop(); });
          },
        },
        {
          text: '想象一个小球从山坡上出发。它不需要看见整座山,只要感受脚下的坡度,朝最陡的下坡方向,迈一小步。',
          anim(stage) {
            stage.reveal('bd', 'pop');
            const ball = stage.get('ball');
            const bowlY = (x) => 150 + 0.0022 * (x - 480) * (x - 480) - 12;
            stage.tween({
              dur: 4200,
              ease: J2A.ease.inOut,
              update: k => {
                const x = 250 + (410 - 250) * k;
                ball.setAttribute('transform', `translate(${x},${bowlY(x)})`);
              },
            });
          },
        },
        {
          text: '每一步都让损失降低一点,小球就一步步滚向谷底。这个朴素得可爱的算法,就叫梯度下降——它和它的变体,撑起了今天所有大模型的训练。',
          anim(stage) {
            const ball = stage.get('ball');
            const bowlY = (x) => 150 + 0.0022 * (x - 480) * (x - 480) - 12;
            stage.tween({
              dur: 3500,
              ease: J2A.ease.out,
              update: k => {
                const x = 410 + (476 - 410) * k;
                ball.setAttribute('transform', `translate(${x},${bowlY(x)})`);
              },
              done: () => { stage.reveal('flag', 'pop'); stage.reveal('arr-down', 'fade'); J2A.fx.ding(); },
            });
          },
        },
        {
          text: '唯一要小心的,是步子迈多大——这就是学习率。太大,一步跨过谷底来回震荡;太小,走到天荒地老。这也是你们以后调参的第一个老朋友。',
          anim(stage) {
            stage.reveal('lr1', 'slide-r');
            stage.after(1200, () => { stage.reveal('lr2', 'slide-r'); J2A.fx.tick(); });
          },
        },
        {
          text: '所以机器学习一点都不玄乎:定义损失,用梯度下降自动调参数。写 Java 的你其实天天在干类似的事——只是以前调的是线程池参数,现在调的是模型的几百万个权重。下一集,把这些权重组织成网络。',
          anim(stage) {
            J2A.fx.ding();
            stage.cls('bd', 'fx-wiggle');
            stage.after(600, () => stage.reveal('flag', 'pop', { again: true }));
          },
        },
      ],
    },
  ],
});
})();
