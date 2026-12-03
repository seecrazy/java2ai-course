/* ============================================================
   EP09 · RAG:给大模型外挂知识库
   场景:1 模型失忆与幻觉 / 2 RAG 流水线(离线+在线) / 3 向量数据库
   ============================================================ */
(function () {
'use strict';
const J2A = window.J2A;
const V = J2A.V;
const INK = V.INK;

J2A.registerEpisode({
  id: 'ep09',
  title: 'RAG:给大模型外挂知识库',
  duration: 260,
  keyPoints: [
    'RAG = 检索增强生成:先查资料,再回答',
    '离线流水线:文档 → 切块 → 嵌入 → 存入向量库',
    '在线流水线:问题嵌入 → 相似检索 → 拼进提示 → 生成',
    '知识可随时更新、可溯源;Java 程序员的老朋友「数据库」又回来了',
  ],

  scenes: [
    /* ================= 场景 1:模型的失忆与幻觉 ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 46, text: '让模型回答「公司内部问题」?', size: 24, weight: 800 });
        V.bubble(stage, 'q', { x: 90, y: 100, w: 360, h: 76, text: '我们公司的报销制度是什么样的?', q: true });
        V.bubble(stage, 'a', { x: 510, y: 100, w: 360, h: 76, text: '这个……(开始一本正经地编)' });
        V.note(stage, 'n1', {
          x: 110, y: 210, w: 360, h: 118, color: 'pink', title: '裸模型的三大硬伤',
          lines: ['没见过你的内部文档(不在训练集)', '知识有截止日期(去年的事不知道)', '答了也说不清依据(无法溯源)'],
        });
        V.note(stage, 'n2', {
          x: 510, y: 210, w: 360, h: 118, color: 'green', title: '人类怎么办公?',
          lines: ['查内部 wiki / 制度文档', '找到相关段落,再组织语言回答', 'RAG 就是把这个流程交给程序'],
        });
        V.arrow(stage, 'a1', { x1: 478, y1: 268, x2: 506, y2: 268, color: INK, width: 3 });
      },
      beats: [
        {
          text: '第三站第二课,RAG,检索增强生成。先看一个场景:员工问 AI,我们公司的报销制度是什么样?',
          anim(stage) { stage.reveal('t', 'drop'); stage.reveal('q', 'slide-l'); },
        },
        {
          text: '裸模型直接翻车:你的内部文档它根本没见过,知识还有截止日期。结果往往是一本正经地编。',
          anim(stage) { stage.after(300, () => stage.reveal('a', 'slide-r')); stage.reveal('n1', 'slide-l'); J2A.fx.pop(); },
        },
        {
          text: '人类怎么做?先去内部 wiki 检索相关段落,读完再组织语言回答。RAG 做的事,就是把这个流程交给程序——先查资料,再回答。',
          anim(stage) { stage.reveal('a1', 'fade'); stage.reveal('n2', 'slide-r'); J2A.fx.ding(); },
        },
      ],
    },

    /* ================= 场景 2:RAG 流水线 ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 40, text: 'RAG 流水线:离线建库 + 在线问答', size: 22, weight: 800 });
        /* 离线 */
        V.label(stage, 'off-t', { x: 230, y: 84, text: '离线:建知识库(一次性)', size: 15.5, weight: 700, color: '#4a90d9' });
        const offSteps = [['📄 文档', '#e0edfa'], ['✂️ 切块', '#fffdf6'], ['🧮 嵌入', '#e2f0e0'], ['🗄️ 向量库', '#fdf0cf']];
        offSteps.forEach(([lab, bg], i) => {
          V.chip(stage, 'os' + i, { x: 60 + i * 112, y: 104, w: 96, h: 52, text: lab, bg, size: 13 });
          if (i < 3) V.arrow(stage, 'oa' + i, { x1: 60 + i * 112 + 98, y1: 130, x2: 60 + (i + 1) * 112 - 4, y2: 130, color: '#8b867a', width: 2.4, head: 0.7 });
        });
        /* 在线 */
        V.label(stage, 'on-t', { x: 640, y: 84, text: '在线:每次提问', size: 15.5, weight: 700, color: '#57a05e' });
        V.chip(stage, 'on0', { x: 540, y: 104, w: 110, h: 52, text: '🙋 问题', bg: '#e0edfa', size: 13.5 });
        V.arrow(stage, 'na1', { x1: 652, y1: 130, x2: 690, y2: 130, color: '#8b867a', width: 2.4, head: 0.7 });
        V.chip(stage, 'on1', { x: 694, y: 104, w: 110, h: 52, text: '🧮 嵌入', bg: '#e2f0e0', size: 13.5 });
        V.arrow(stage, 'na2', { x1: 806, y1: 130, x2: 844, y2: 130, color: '#8b867a', width: 2.4, head: 0.7 });
        V.chip(stage, 'on2', { x: 848, y: 104, w: 96, h: 52, text: '🔍 检索', bg: '#fdf0cf', size: 13.5 });
        /* 中部:向量库大盒子 */
        V.roughRect(stage, 'vdb', { x: 330, y: 196, w: 300, h: 74, fill: '#fdf0cf', width: 3 });
        V.label(stage, 'vdb-t', { x: 480, y: 228, text: '向量数据库', size: 17, weight: 800 });
        V.label(stage, 'vdb-b', { x: 480, y: 252, text: '「按语义查近邻」的新型数据库', size: 12, color: '#8b867a' });
        V.arrow(stage, 'va1', { x1: 388, y1: 158, x2: 424, y2: 192, color: '#8b867a', width: 2.4, head: 0.7 });
        V.arrow(stage, 'va2', { x1: 890, y1: 158, x2: 640, y2: 210, color: '#57a05e', width: 2.8, curve: -0.15 });
        /* 检索结果 + 提示拼装 + 生成 */
        V.chip(stage, 'g1', { x: 90, y: 310, w: 220, h: 52, text: '📚 检索到的 3 个片段', bg: '#e2f0e0', size: 13.5 });
        V.arrow(stage, 'ga1', { x1: 314, y1: 336, x2: 360, y2: 336, color: '#8b867a', width: 2.4, head: 0.7 });
        V.chip(stage, 'g2', { x: 364, y: 310, w: 220, h: 52, text: '🧩 拼进提示词', bg: '#efe7f8', size: 13.5 });
        V.arrow(stage, 'ga2', { x1: 588, y1: 336, x2: 634, y2: 336, color: '#8b867a', width: 2.4, head: 0.7 });
        V.chip(stage, 'g3', { x: 638, y: 310, w: 220, h: 52, text: '🤖 LLM 生成答案', bg: '#fbe3df', size: 13.5 });
        V.arrow(stage, 'ga3', { x1: 480, y1: 272, x2: 200, y2: 306, color: '#57a05e', width: 2.8, curve: 0.18 });
        V.note(stage, 'n1', {
          x: 110, y: 362, w: 740, h: 78, color: 'white', title: '和微调怎么选?',
          lines: ['知识频繁更新、需要溯源 → RAG(改文档就生效)', '改变风格 / 深度领域适应 → 微调(第 12 集);两者可以叠加'],
        });
      },
      beats: [
        {
          text: 'RAG 分两条流水线。离线这条,一次性把知识库建好:文档切块,每块算出嵌入向量,存进向量数据库。',
          anim(stage) {
            stage.reveal('t', 'drop');
            stage.reveal('off-t', 'fade');
            ['os0', 'oa0', 'os1', 'oa1', 'os2', 'oa2', 'os3'].forEach((id, k) =>
              stage.after(k * 260, () => stage.reveal(id, 'pop')));
            stage.after(2000, () => { stage.reveal('vdb', 'grow'); stage.reveal('vdb-t', 'fade'); stage.reveal('vdb-b', 'fade'); stage.reveal('va1', 'fade'); });
          },
        },
        {
          text: '向量数据库,你可以当成一种新型数据库:不写 SQL,查询方式是「拿一个向量,找出语义最近的 k 个邻居」。是不是有点按索引查询的亲切感?',
          anim(stage) { stage.cls('vdb', 'fx-wiggle'); J2A.fx.ding(); },
        },
        {
          text: '在线这条,用户提问的瞬间:问题也算成向量,去库里检索最相似的几个片段——比如报销制度的第三章。',
          anim(stage) {
            stage.reveal('on-t', 'fade');
            ['on0', 'na1', 'on1', 'na2', 'on2'].forEach((id, k) => stage.after(k * 240, () => stage.reveal(id, 'pop')));
            stage.after(1400, () => stage.reveal('va2', 'fade'));
          },
        },
        {
          text: '然后把检索到的片段拼进提示词,一起交给大模型:请根据以下资料回答。模型的幻觉,被资料框住了。',
          anim(stage) {
            stage.reveal('ga3', 'fade');
            ['g1', 'ga1', 'g2', 'ga2', 'g3'].forEach((id, k) => stage.after(k * 260, () => stage.reveal(id, 'pop')));
            J2A.fx.whoosh();
          },
        },
        {
          text: 'RAG 的好处:文档改了立刻生效,答案能附出处,不用重新训练模型。什么时候该用 RAG、什么时候该微调?记住口诀:知识更新用 RAG,风格重塑用微调,两者还能叠加。下一集,让模型学会自己动手干活。',
          anim(stage) { stage.reveal('n1', 'drop'); J2A.fx.ding(); },
        },
      ],
    },

    /* ================= 场景 3:切块的艺术 + Java 视角 ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 44, text: '工程细节,Java 人的主场', size: 25, weight: 800 });
        /* 切块 */
        V.roughRect(stage, 'doc', { x: 90, y: 110, w: 200, h: 240, fill: '#fffdf6', width: 2.8 });
        V.label(stage, 'doc-t', { x: 190, y: 142, text: '长文档', size: 16, weight: 700 });
        [0, 1, 2, 3, 4].forEach(i => {
          V.el('line', { x1: 110, y1: 166 + i * 34, x2: 270, y2: 166 + i * 34, stroke: '#c9c2ae', 'stroke-width': 5, 'stroke-linecap': 'round' }, stage.get('doc').querySelector('.fxi') || stage.root);
        });
        const chunks = [[150, '#e0edfa'], [226, '#e2f0e0'], [302, '#fdf0cf'], [378, '#efe7f8']];
        chunks.forEach(([y, bg], i) => {
          V.chip(stage, 'ck' + i, { x: 360, y, w: 150, h: 56, text: `块 ${i + 1}\n≈300-500字`, bg, size: 12 });
        });
        V.arrow(stage, 'ca', { x1: 294, y1: 230, x2: 354, y2: 230, color: INK, width: 3 });
        V.note(stage, 'n1', {
          x: 560, y: 96, w: 330, h: 128, color: 'blue', title: '切块的学问',
          lines: ['太小:语义被切断,检索不准', '太大:噪声多,浪费上下文', '常配合「重叠窗口」(overlap)'],
        });
        V.note(stage, 'n2', {
          x: 560, y: 244, w: 330, h: 140, color: 'green', title: 'Java 生态的位置',
          lines: ['Milvus / pgvector / Elasticsearch', 'Spring AI 的 VectorStore 抽象', '换实现 = 换一个 Bean,熟悉的配方'],
        });
      },
      beats: [
        {
          text: 'RAG 效果好不好,一半在工程细节。比如切块:块太小,语义被拦腰斩断;块太大,检索回来一堆噪声。通常三五百字一块,再加一点重叠。',
          anim(stage) {
            stage.reveal('t', 'drop');
            stage.reveal('doc', 'pop'); stage.reveal('doc-t', 'fade');
            stage.after(600, () => {
              stage.reveal('ca', 'fade');
              for (let i = 0; i < 4; i++) stage.after(i * 200, () => stage.reveal('ck' + i, 'pop'));
            });
            stage.after(1800, () => stage.reveal('n1', 'slide-r'));
          },
        },
        {
          text: '好消息:这些全是工程问题,正是 Java 人的主场。向量库有 Milvus、pgvector;Spring AI 直接给了 VectorStore 抽象——换实现就是换个 Bean,配方相当熟悉。',
          anim(stage) { stage.reveal('n2', 'slide-r'); J2A.fx.ding(); },
        },
      ],
    },
  ],
});
})();
