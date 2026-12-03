/* ============================================================
   EP04 · 词嵌入:意义的坐标
   场景:1 文字→数字 / 2 语义空间 / 3 嵌入无处不在
   ============================================================ */
(function () {
'use strict';
const J2A = window.J2A;
const V = J2A.V;
const INK = V.INK;

J2A.registerEpisode({
  id: 'ep04',
  title: '词嵌入:意义的坐标',
  duration: 220,
  keyPoints: [
    '模型读不懂文字,只懂向量:嵌入 = 给每个 token 一串稠密数字',
    '语义变成几何:意思相近的词,在空间里靠得近',
    '向量能做算术:国王 − 男人 + 女人 ≈ 女王',
    '嵌入是 LLM 和 RAG 语义检索的共同地基',
  ],

  scenes: [
    /* ================= 场景 1:文字→数字 ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 52, text: '模型怎么读文字?', size: 27, weight: 800 });
        V.chip(stage, 'w1', { x: 380, y: 110, w: 200, h: 52, text: '「国王」', bg: '#e0edfa', size: 20 });
        V.arrow(stage, 'a1', { x1: 480, y1: 170, x2: 480, y2: 225, color: INK, width: 3 });
        V.chip(stage, 'oh', { x: 250, y: 235, w: 460, h: 76, text: '[0,0,0,1,0,0,0,0,0,…,0]', bg: '#f1e9d8', size: 16 });
        V.label(stage, 'oh-t', { x: 480, y: 345, text: 'one-hot:五万维,只有一个 1', size: 14.5, color: '#75705f' });
        V.note(stage, 'n1', {
          x: 90, y: 368, w: 300, h: 100, color: 'pink', title: 'one-hot 的尴尬',
          lines: ['维度爆炸:词表五万,向量五万维', '任意两词距离全相等:「猫」和「狗」', '并不比「猫」和「火箭」更亲近'],
        });
        V.chip(stage, 'w2', { x: 350, y: 92, w: 0, h: 0, text: '', bg: 'transparent', stroke: 'transparent' });
        V.note(stage, 'n2', {
          x: 580, y: 368, w: 300, h: 100, color: 'green', title: '稠密嵌入',
          lines: ['几百维小数,每一维都有含义', '相似含义 → 相近坐标'],
        });
      },
      beats: [
        {
          text: '欢迎来到第二站:读懂大模型。第一个问题很根本——神经网络只认识数字,它到底是怎么读「国王」这两个字的?',
          anim(stage) { stage.reveal('t', 'drop'); },
        },
        {
          text: '最偷懒的办法叫 one-hot:词表里有五万个词,就造五万维的向量,国王排第几千,就在第几千位写个一,其他全是零。',
          anim(stage) {
            stage.reveal('w1', 'pop');
            stage.after(500, () => { stage.reveal('a1', 'fade'); stage.reveal('oh', 'pop'); J2A.fx.tick(); });
            stage.after(1100, () => stage.reveal('oh-t', 'fade'));
          },
        },
        {
          text: '但这有个大问题:在 one-hot 的世界里,任何两个词的距离都一模一样。「猫」和「狗」并不比「猫」和「火箭」更亲近——语义信息是零。',
          anim(stage) { stage.reveal('n1', 'slide-l'); J2A.fx.whoosh(); },
        },
        {
          text: '于是人们改用稠密嵌入:每个词用几百个小数表示。别小看这串数字——它把「含义」变成了「坐标」,这一步,是所有大模型的入口。',
          anim(stage) { stage.reveal('n2', 'slide-r'); J2A.fx.ding(); },
        },
      ],
    },

    /* ================= 场景 2:语义空间 ================= */
    {
      setup(stage) {
        V.axis(stage, 'ax', { x: 150, y: 420, w: 480, h: 300, xlabel: '王室程度', ylabel: '性别' });
        const P = (x, y) => [150 + x * 480, 420 - y * 300];
        const words = [
          ['国王', 0.82, 0.78], ['女王', 0.84, 0.24], ['男人', 0.30, 0.80], ['女人', 0.32, 0.26],
          ['王子', 0.66, 0.72], ['公主', 0.68, 0.20],
        ];
        words.forEach(([w, x, y], i) => {
          V.blob(stage, 'pt' + i, { x: P(x, y)[0], y: P(x, y)[1], rx: 9, ry: 9, fill: '#e0edfa', stroke: INK, width: 2.2, n: 8, jit: 1.2 });
          V.label(stage, 'lb' + i, { x: P(x, y)[0], y: P(x, y)[1] - 16, text: w, size: 15, weight: 700 });
        });
        V.arrow(stage, 'g1', { x1: P(0.30, 0.80)[0], y1: P(0.30, 0.80)[1], x2: P(0.32, 0.26)[0], y2: P(0.32, 0.26)[1], color: '#4a90d9', width: 3.4, curve: -0.1 });
        V.arrow(stage, 'g2', { x1: P(0.82, 0.78)[0], y1: P(0.82, 0.78)[1], x2: P(0.84, 0.24)[0], y2: P(0.84, 0.24)[1], color: '#4a90d9', width: 3.4, curve: -0.1, dash: '6 5' });
        V.label(stage, 'gd', { x: P(0.24, 0.55)[0], y: P(0.24, 0.55)[1], text: '性别方向', size: 13.5, color: '#4a90d9', weight: 700, rotate: -75 });
        V.note(stage, 'n1', {
          x: 700, y: 90, w: 226, h: 150, color: 'blue', title: '向量算术',
          lines: ['国王 − 男人 + 女人', '=(王室+男)−(男)+(女)', '≈ 女王 ✨'],
        });
        V.label(stage, 'f1', { x: 790, y: 330, text: '🍎 苹果', size: 16, color: '#75705f' });
        V.label(stage, 'f2', { x: 790, y: 365, text: '🍌 香蕉', size: 16, color: '#75705f' });
        V.label(stage, 'f3', { x: 790, y: 400, text: '它们也彼此靠近', size: 13, color: '#75705f' });
      },
      beats: [
        {
          text: '把几百万个词的向量画在空间里,神奇的事情发生了:意思相近的词,自动靠在了一起。这个空间,就是语义空间。',
          anim(stage) {
            stage.reveal('ax', 'fade');
            J2A.fx.whoosh();
            for (let i = 0; i < 6; i++) stage.after(i * 180, () => { stage.reveal('pt' + i, 'pop'); stage.reveal('lb' + i, 'fade'); });
          },
        },
        {
          text: '更妙的是,方向也有含义。从男人指向女人这个方向,在其他词身上也成立:国王加上这个方向,就落到了女王附近。',
          anim(stage) {
            stage.reveal('g1', 'fade');
            stage.after(700, () => { stage.reveal('g2', 'fade'); stage.reveal('gd', 'fade'); J2A.fx.tick(); });
          },
        },
        {
          text: '这就是著名的向量算术:国王减男人加女人,约等于女王。语义,就这么变成了可以加减的几何。',
          anim(stage) { stage.reveal('n1', 'slide-r'); J2A.fx.ding(); },
        },
        {
          text: '不只是词。苹果和香蕉聚在「水果区」,Java 和 Python 聚在「编程语言区」。嵌入把整个世界的「相似性」,都编码成了距离。',
          anim(stage) {
            stage.reveal('f1', 'pop'); stage.reveal('f2', 'pop'); stage.reveal('f3', 'fade');
            stage.cls('f1', 'fx-float'); stage.cls('f2', 'fx-float');
          },
        },
      ],
    },

    /* ================= 场景 3:嵌入无处不在 ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 52, text: '嵌入:一切的入口', size: 27, weight: 800 });
        /* 流水线:token → 向量 → Transformer → 输出 */
        V.chip(stage, 's1', { x: 120, y: 200, w: 150, h: 56, text: '文字 token', bg: '#e0edfa', size: 16 });
        V.arrow(stage, 'a1', { x1: 274, y1: 228, x2: 330, y2: 228, color: INK, width: 3 });
        V.chip(stage, 's2', { x: 336, y: 200, w: 150, h: 56, text: '嵌入向量', bg: '#e2f0e0', size: 16 });
        V.arrow(stage, 'a2', { x1: 490, y1: 228, x2: 546, y2: 228, color: INK, width: 3 });
        V.chip(stage, 's3', { x: 552, y: 200, w: 150, h: 56, text: 'Transformer', bg: '#efe7f8', size: 16 });
        V.arrow(stage, 'a3', { x1: 706, y1: 228, x2: 762, y2: 228, color: INK, width: 3 });
        V.chip(stage, 's4', { x: 768, y: 200, w: 150, h: 56, text: '下一个词', bg: '#fdf0cf', size: 16 });
        V.note(stage, 'n1', {
          x: 110, y: 330, w: 340, h: 100, color: 'white', title: '在大模型里',
          lines: ['输入的第一站永远是嵌入层', '几百维向量伴随 token 走完全程'],
        });
        V.note(stage, 'n2', {
          x: 500, y: 330, w: 340, h: 100, color: 'green', title: '在 RAG 里(第 9 集预告)',
          lines: ['文档和问题都变成向量', '「按语义找相似」= 找最近的邻居'],
        });
        V.baodou(stage, 'bd', { x: 840, y: 120, s: 0.7, mood: 'teach', arm: 'point' });
      },
      beats: [
        {
          text: '嵌入是大模型的第一道门:任何文字进来,先变成向量,再交给后面的网络加工。没有嵌入,就没有后面的一切。',
          anim(stage) {
            stage.reveal('t', 'drop');
            ['s1', 'a1', 's2', 'a2', 's3', 'a3', 's4'].forEach((id, k) =>
              stage.after(k * 240, () => stage.reveal(id, 'pop')));
            J2A.fx.whoosh();
          },
        },
        {
          text: '它还是语义检索的地基。第九集会讲的 RAG,原理就一句话:把问题和文档都变成向量,然后找最近的邻居——数据库查询从精确匹配,进化成了语义匹配。',
          anim(stage) { stage.reveal('n2', 'slide-r'); J2A.fx.ding(); },
        },
        {
          text: '当然,嵌入也有局限:一个词多个意思,静态向量就抓狂。这个难题,要靠下一集的主角——注意力机制,来漂亮地解决。',
          anim(stage) {
            stage.reveal('n1', 'slide-l');
            stage.reveal('bd', 'pop'); stage.cls('bd', 'fx-wiggle');
          },
        },
      ],
    },
  ],
});
})();
