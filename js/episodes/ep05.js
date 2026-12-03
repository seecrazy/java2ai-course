/* ============================================================
   EP05 · Transformer 与注意力机制
   场景:1 指代困境 / 2 自注意力 / 3 Q·K·V / 4 多头与堆叠
   ============================================================ */
(function () {
'use strict';
const J2A = window.J2A;
const V = J2A.V;
const INK = V.INK;

/* 句子 token 行的便利函数:返回每个 chip 的 x 中心 */
function tokenRow(stage, idBase, texts, x0, y, w, gap) {
  const xs = [];
  texts.forEach((t, i) => {
    const x = x0 + i * (w + gap);
    V.chip(stage, idBase + i, { x, y, w, h: 46, text: t, bg: '#fffdf6', size: 15.5 });
    xs.push(x + w / 2);
  });
  return xs;
}

J2A.registerEpisode({
  id: 'ep05',
  title: 'Transformer 与注意力机制',
  duration: 260,
  keyPoints: [
    '自注意力:每个 token 给所有 token 打分,按分数加权取信息',
    'Q(查询)· K(钥匙)· V(值):打分用 Q·K,取货用加权 V',
    '多头注意力 = 多组视角并行(语法、指代、位置……)',
    'Transformer 块堆叠 N 层,并行计算取代逐词循环',
  ],

  scenes: [
    /* ================= 场景 1:指代困境 ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 56, text: '「它」指的是谁?', size: 28, weight: 800 });
        const xs = tokenRow(stage, 'tk', ['小明', '把', '书', '放进', '抽屉', ',', '因为', '它', '太重', '了'], 78, 150, 76, 8);
        V.blob(stage, 'halo-book', { x: xs[2], y: 173, rx: 52, ry: 54, fill: 'none', stroke: '#4a90d9', width: 3.4, n: 14, jit: 3 });
        V.blob(stage, 'halo-drawer', { x: xs[4], y: 173, rx: 52, ry: 54, fill: 'none', stroke: '#e0574b', width: 3.4, n: 14, jit: 3 });
        V.label(stage, 'q1', { x: 480, y: 262, text: '「重」的主语是书,不是抽屉 —— 你是怎么知道的?', size: 15.5, color: '#8b867a' });
        V.note(stage, 'n1', {
          x: 130, y: 310, w: 330, h: 110, color: 'pink', title: '老办法的困境(RNN)',
          lines: ['逐词读过去,读到第 8 个词', '前面的信息早就被冲淡了', '句子一长就「失忆」'],
        });
        V.note(stage, 'n2', {
          x: 500, y: 310, w: 330, h: 110, color: 'green', title: '注意力的答案',
          lines: ['每个词直接「看到」所有词', '一步到位,还能并行计算'],
        });
      },
      beats: [
        {
          text: '先来做个小测试。小明把书放进抽屉,因为它太重了——请问,「它」指的是书,还是抽屉?',
          anim(stage) {
            stage.reveal('t', 'drop');
            J2A.fx.whoosh();
            for (let i = 0; i < 10; i++) stage.after(i * 130, () => stage.reveal('tk' + i, 'pop'));
          },
        },
        {
          text: '你瞬间就知道是书——重的东西是被拿的那本,不是柜子。你的大脑让「它」同时回看了整句话,聚焦到最相关的词上。',
          anim(stage) {
            stage.reveal('halo-book', 'pop'); stage.cls('halo-book', 'fx-wiggle');
            J2A.fx.ding();
            stage.after(1600, () => { stage.reveal('halo-drawer', 'fade'); stage.reveal('q1', 'fade'); });
          },
        },
        {
          text: '但早年的模型用循环网络逐词阅读,读到第八个词,前面的信息早被冲淡了;句子一长就失忆,还没法并行,训练慢得要命。',
          anim(stage) { stage.reveal('n1', 'slide-l'); },
        },
        {
          text: '二〇一七年,一篇论文彻底改变了局面,标题相当霸气:Attention is All You Need——注意力,就是你所需要的一切。',
          anim(stage) { stage.reveal('n2', 'slide-r'); J2A.fx.pop(); },
        },
      ],
    },

    /* ================= 场景 2:自注意力 ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 46, text: '自注意力:每个词都在看所有词', size: 24, weight: 800 });
        const texts = ['小明', '把', '书', '放进', '抽屉', '因为', '它', '重'];
        const xs = tokenRow(stage, 'tk', texts, 100, 230, 88, 12);
        /* 「它」到各词的弧线:权重不同粗细/透明度 */
        const it = xs[6];
        const weights = [[0, 0.35], [1, 0.10], [2, 0.42], [3, 0.08], [4, 0.05], [5, 0.03], [7, 0.02]];
        weights.forEach(([j, wgt], k) => {
          const x2 = xs[j];
          const lift = 90 + Math.abs(j - 6) * 9;
          const midX = (it + x2) / 2;
          const arc = V.shell(stage, 'arc' + k, 0, 0);
          V.el('path', {
            d: `M${it} 226 Q${midX} ${226 - lift} ${x2} 226`,
            fill: 'none', stroke: '#4a90d9', 'stroke-width': 1.5 + wgt * 9,
            opacity: 0.25 + wgt * 1.6, 'stroke-linecap': 'round',
          }, arc.fxi);
        });
        /* 权重条 */
        V.label(stage, 'wt', { x: 480, y: 352, text: '「它」的注意力权重:', size: 16, weight: 700 });
        [['小明 .35', 0.35], ['书 .42', 0.42], ['把 .10', 0.10], ['其他 .13', 0.13]].forEach(([lab, v], i) => {
          const g = V.shell(stage, 'bar' + i, 250, 380 + i * 30);
          const w = 460;
          V.el('rect', { x: 0, y: 0, width: w, height: 16, rx: 8, fill: '#f1e9d8' }, g.fxi);
          V.el('rect', { x: 0, y: 0, width: w, height: 16, rx: 8, fill: '#4a90d9', class: 'fill' }, g.fxi);
          V.text(g.fxi, w + 14, 13, lab, { size: 13.5, anchor: 'start' });
        });
      },
      beats: [
        {
          text: '自注意力的玩法是:轮到某个词的时候,它给句子里的每个词——包括它自己——打一个相关度分数。',
          anim(stage) {
            stage.reveal('t', 'fade');
            for (let i = 0; i < 8; i++) stage.after(i * 140, () => stage.reveal('tk' + i, 'pop'));
            stage.reveal('tk6', 'pop', { again: true });
          },
        },
        {
          text: '看「它」这个词:它给「书」打了零点四二,给「小明」零点三五,给「抽屉」只有零点零五。分数越高的词,被看得越重——这就是注意力。',
          anim(stage) {
            J2A.fx.whoosh();
            for (let k = 0; k < 7; k++) stage.after(k * 220, () => stage.reveal('arc' + k, 'fade'));
            stage.after(1800, () => { stage.reveal('wt', 'fade'); J2A.fx.ding(); });
          },
        },
        {
          text: '然后按这些分数加权,把所有词的信息搅拌成一份新的表示。注意,现在「它」的向量里,已经混入了「书」的含义——指代消解,就这么发生了。',
          anim(stage) {
            [0, 1, 2, 3].forEach((i, k) => stage.after(k * 300, () => {
              stage.reveal('bar' + i, 'slide-l');
              const f = stage.get('bar' + i).querySelector('.fill');
              f.style.width = '0%';
              stage.tween({ dur: 700, update: t => { f.style.width = ([35, 42, 10, 13][i] * t) + '%'; } });
            }));
          },
        },
        {
          text: '最妙的是:每个词的打分互不干扰,可以全部同时进行。并行、可扩展,这正是 Transformer 能把模型做大做深的底气。',
          anim(stage) {
            const arcs = stage.root.querySelectorAll('[data-id^="arc"]');
            arcs.forEach((a, i) => stage.after(i * 90, () => a.querySelector('path').setAttribute('stroke', '#8e6bbf')));
            J2A.fx.ding();
          },
        },
      ],
    },

    /* ================= 场景 3:Q·K·V ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 46, text: 'Q · K · V:一次图书馆式检索', size: 24, weight: 800 });
        V.baodou(stage, 'bd', { x: 110, y: 130, s: 0.62, mood: 'teach', arm: 'point' });
        /* 三列 */
        const col = (id, x, title, desc, color) => {
          V.blob(stage, id + '-c', { x: x, y: 200, rx: 92, ry: 92, fill: color, stroke: INK, width: 3 });
          V.label(stage, id + '-t', { x: x, y: 190, text: title, size: 30, weight: 800 });
          V.label(stage, id + '-d', { x: x, y: 224, text: desc, size: 13, color: '#5c584c' });
        };
        col('q', 190, 'Q', '查询:我想找什么', '#e0edfa');
        col('k', 480, 'K', '钥匙:我能被怎么找到', '#e2f0e0');
        col('v', 770, 'V', '值:我实际的内容', '#fdf0cf');
        V.arrow(stage, 'a1', { x1: 288, y1: 200, x2: 382, y2: 200, color: INK, width: 3 });
        V.label(stage, 'a1-t', { x: 335, y: 178, text: 'Q·K 打分', size: 14, weight: 700 });
        V.arrow(stage, 'a2', { x1: 578, y1: 200, x2: 672, y2: 200, color: INK, width: 3 });
        V.label(stage, 'a2-t', { x: 625, y: 178, text: '加权取 V', size: 14, weight: 700 });
        V.note(stage, 'n1', {
          x: 170, y: 330, w: 620, h: 96, color: 'white', title: '像查 HashMap?',
          lines: ['有点像:拿 key 去匹配。但注意力是「软匹配」——分数高的多取一点,', '分数低的也取一点点,最后加权平均,而不是非此即彼。'],
        });
      },
      beats: [
        {
          text: '这个打分过程,论文里用三个神秘字母表示:Q、K、V。听起来高深,其实像去图书馆借书。',
          anim(stage) {
            stage.reveal('t', 'drop');
            stage.reveal('bd', 'pop');
            stage.reveal('q-c', 'grow'); stage.reveal('q-t', 'fade'); stage.reveal('q-d', 'fade');
            J2A.fx.pop();
          },
        },
        {
          text: '你心里有个检索词,这是查询 Q。每本书的书脊标签是钥匙 K。拿查询去比钥匙,越匹配分数越高。',
          anim(stage) {
            stage.reveal('k-c', 'grow'); stage.reveal('k-t', 'fade'); stage.reveal('k-d', 'fade');
            stage.reveal('a1', 'fade'); stage.reveal('a1-t', 'fade');
            J2A.fx.tick();
          },
        },
        {
          text: '最后按分数把书的内容——值 V——加权搬回来。分数高的书多抄几页,分数低的书也扫一眼。每个词都带着自己的 Q、K、V,都是从它的向量乘出来的。',
          anim(stage) {
            stage.reveal('v-c', 'grow'); stage.reveal('v-t', 'fade'); stage.reveal('v-d', 'fade');
            stage.reveal('a2', 'fade'); stage.reveal('a2-t', 'fade');
            stage.after(800, () => stage.reveal('n1', 'drop'));
            J2A.fx.ding();
          },
        },
        {
          text: '对 Java 工程师,可以这么类比:Q 像你的查询条件,K 僀索引键,V 像命中的文档。区别在于,注意力是软匹配——不是返回最像的一个,而是按相似度把所有结果加权平均。',
          anim(stage) { stage.cls('bd', 'fx-wiggle'); },
        },
      ],
    },

    /* ================= 场景 4:多头与堆叠 ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 42, text: '多头注意力 × N 层堆叠', size: 24, weight: 800 });
        /* 多头:四条并行的弧线组 */
        const heads = [['语法头', '#4a90d9'], ['指代头', '#57a05e'], ['位置头', '#e0574b'], ['语义头', '#8e6bbf']];
        heads.forEach(([lab, c], i) => {
          const y = 110 + i * 46;
          V.blob(stage, 'hd' + i, { x: 160, y: y, rx: 16, ry: 16, fill: c, stroke: INK, width: 2.2, n: 10, jit: 1.5 });
          V.label(stage, 'hl' + i, { x: 200, y: y + 6, text: lab + ' :同一句话,各自打分', size: 14.5, anchor: 'start' });
        });
        /* Transformer 块堆叠 */
        const blocks = ['注意力 + 前馈网络', '注意力 + 前馈网络', '…… × N 层', '输出:融合所有上下文的向量'];
        blocks.forEach((lab, i) => {
          V.roughRect(stage, 'blk' + i, {
            x: 560, y: 96 + i * 86, w: 330, h: 64, fill: i === 3 ? '#e2f0e0' : '#fffdf6', width: 2.6,
          });
          V.label(stage, 'blkl' + i, { x: 725, y: 134 + i * 86, text: lab, size: 14.5, weight: i === 3 ? 700 : 400 });
        });
        V.arrow(stage, 'up1', { x1: 725, y1: 158, x2: 725, y2: 190, color: '#8b867a', width: 2.4 });
        V.arrow(stage, 'up2', { x1: 725, y1: 244, x2: 725, y2: 276, color: '#8b867a', width: 2.4 });
        V.arrow(stage, 'up3', { x1: 725, y1: 330, x2: 725, y2: 362, color: '#8b867a', width: 2.4 });
        V.label(stage, 'ft', { x: 480, y: 440, text: '理解一层层加深,信息一层层融合', size: 15, color: '#8b867a' });
      },
      beats: [
        {
          text: '一组 Q、K、V 只能捕捉一种关系。所以 Transformer 同时用很多组,叫多头注意力:这个头盯语法,那个头盯指代,还有头专门看位置。',
          anim(stage) {
            stage.reveal('t', 'fade');
            for (let i = 0; i < 4; i++) stage.after(i * 260, () => { stage.reveal('hd' + i, 'pop'); stage.reveal('hl' + i, 'slide-l'); });
            J2A.fx.whoosh();
          },
        },
        {
          text: '把注意力和一个小型前馈网络打包,就是一个 Transformer 块。然后把这样的块,一层一层叠上去。',
          anim(stage) {
            ['blk0', 'blkl0', 'blk1', 'blkl1', 'blk2', 'blkl2', 'blk3', 'blkl3', 'up1', 'up2', 'up3'].forEach((id, k) =>
              stage.after(k * 180, () => stage.reveal(id, 'pop')));
          },
        },
        {
          text: '大模型的「大」,很大程度就是这个 N:几十层、上百层。每一层都在 refine 对每个词的理解,信息一层层融合加深。',
          anim(stage) { stage.reveal('ft', 'fade'); J2A.fx.ding(); },
        },
        {
          text: '现在,你已经看懂了这个时代最重要的架构。下一集,我们去看几十亿参数的网络,是怎么被一步步训练成会聊天的助手的。',
          anim(stage) {
            const blks = stage.root.querySelectorAll('[data-id^="blk"]');
            blks.forEach((b, i) => stage.after(i * 100, () => b.querySelector('.fxi, path')?.setAttribute('fill', '#fdf0cf')));
          },
        },
      ],
    },
  ],
});
})();
