/* ============================================================
   EP01 · Java 工程师的 AI 转型全景图
   场景:1 开场白板 / 2 AI 版图嵌套圈 / 3 五站路线 / 4 收尾
   ============================================================ */
(function () {
'use strict';
const J2A = window.J2A;
const V = J2A.V;
const INK = V.INK;

J2A.registerEpisode({
  id: 'ep01',
  title: 'Java 工程师的 AI 转型全景图',
  duration: 210,
  keyPoints: [
    'AI ⊃ 机器学习 ⊃ 深度学习 ⊃ 大语言模型(LLM),一层套一层',
    '本课五站:地基 → 读懂大模型 → 应用主战场 → 深水区 → 工程与远方',
    '大多数 AI 应用开发岗,核心是工程能力 + 模型理解,不是炼丹',
    'Java 老本行全是生产力:接口思维、数据库思维、测试思维',
  ],

  scenes: [
    /* ================= 场景 1:开场 ================= */
    {
      setup(stage) {
        V.board(stage, 'board', { x: 170, y: 46, w: 430, h: 250, title: '白板' });
        stage.reveal('board', 'fade');
        V.label(stage, 'title-main', { x: 385, y: 152, text: '码上懂 AI', size: 46, weight: 800, color: INK });
        V.label(stage, 'title-sub', { x: 385, y: 200, text: 'Java 工程师的全景 AI 动画课', size: 17, color: '#75705f' });
        V.baodou(stage, 'mascot', { x: 745, y: 165, s: 1.05, mood: 'teach', arm: 'point' });
        V.code(stage, 'code', {
          x: 42, y: 330, w: 352, h: 118, title: 'OrderService.java',
          lines: [
            [['@Service', 'ann'], [' ', ''], ['public class ', 'kw'], ['OrderService ', 'fn'], ['{', '']],
            [['  ', ''], ['private final ', 'kw'], ['PaymentClient ', 'fn'], ['pay;', '']],
            [['  ', ''], ['// TODO: 接入 AI 审单?', 'cmt']],
            [['}', '']],
          ],
        });
        V.note(stage, 'note-jd', {
          x: 428, y: 328, w: 268, h: 118, color: 'pink', title: '📌 招聘 JD 的新一行',
          lines: ['「熟悉 LLM 应用开发者优先」', '—— 最近两年悄悄出现的'],
        });
        V.note(stage, 'note-calm', {
          x: 718, y: 348, w: 228, h: 96, color: 'green', title: '别慌!',
          lines: ['多年工程能力,恰恰是', '转 AI 最值钱的底子'],
        });
        V.sparkle(stage, 'sp1', { x: 660, y: 70, s: 1.1, color: '#eeb42c' });
        V.sparkle(stage, 'sp2', { x: 700, y: 115, s: 0.7, color: '#e0574b' });
      },
      beats: [
        {
          text: '你好,我是宝豆!欢迎来到《码上懂 AI》——一门专门为 Java 工程师准备的 AI 动画课。',
          anim(stage) {
            stage.reveal('mascot', 'pop');
            stage.after(400, () => { stage.reveal('title-main', 'drop'); J2A.fx.ding(); });
            stage.after(900, () => stage.reveal('title-sub', 'fade'));
          },
        },
        {
          text: '你可能已经写了多年 Java:Spring、微服务、数据库,信手拈来。但最近两年,招聘要求里悄悄多了一行字——熟悉 AI 应用开发者优先。',
          anim(stage) {
            J2A.fx.whoosh();
            stage.reveal('code', 'slide-l');
            stage.after(900, () => { stage.reveal('note-jd', 'drop'); J2A.fx.pop(); });
          },
        },
        {
          text: '别慌。你多年积累的工程能力,恰恰是转 AI 最值钱的底子。这门课要做的,就是把整个 AI 技术版图,一次性铺开给你看。',
          anim(stage) {
            stage.reveal('note-calm', 'pop');
            stage.reveal('sp1', 'pop'); stage.cls('sp1', 'fx-float');
            stage.after(500, () => { stage.reveal('sp2', 'pop'); stage.cls('sp2', 'fx-float'); });
            J2A.fx.ding();
          },
        },
      ],
    },

    /* ================= 场景 2:AI 版图 ================= */
    {
      setup(stage) {
        V.blob(stage, 'c-ai', { x: 480, y: 205, rx: 330, ry: 175, fill: '#fbe3df', stroke: '#e0574b', width: 3.5 });
        V.blob(stage, 'c-ml', { x: 430, y: 215, rx: 215, ry: 122, fill: '#e0edfa', stroke: '#4a90d9', width: 3 });
        V.blob(stage, 'c-dl', { x: 400, y: 222, rx: 128, ry: 74, fill: '#e2f0e0', stroke: '#57a05e', width: 3 });
        V.label(stage, 'lab-ai', { x: 480, y: 55, text: '人工智能 AI', size: 24, weight: 800, color: '#e0574b' });
        V.label(stage, 'lab-ml', { x: 300, y: 118, text: '机器学习', size: 19, weight: 700, color: '#4a90d9' });
        V.label(stage, 'lab-dl', { x: 300, y: 168, text: '深度学习', size: 16, weight: 700, color: '#57a05e' });
        V.chip(stage, 'c-llm', { x: 316, y: 200, w: 168, h: 42, text: 'LLM 大语言模型', bg: '#8e6bbf', color: '#fff', size: 15 });
        V.chip(stage, 'p1', { x: 640, y: 300, w: 130, h: 40, text: 'ChatGPT', bg: '#fffdf6', rotate: -3 });
        V.chip(stage, 'p2', { x: 785, y: 322, w: 120, h: 40, text: 'Claude', bg: '#fffdf6', rotate: 2 });
        V.chip(stage, 'p3', { x: 660, y: 362, w: 140, h: 40, text: '通义千问', bg: '#fffdf6', rotate: -1 });
        V.note(stage, 'note-prod', {
          x: 620, y: 128, w: 300, h: 128, color: 'blue', title: '本质上',
          lines: ['产品 = LLM + 包装(对话界面、', '工具、检索、产品化体验)'],
        });
        V.arrow(stage, 'arr1', { x1: 640, y1: 262, x2: 560, y2: 236, color: '#75705f', width: 2.6, curve: 0.1 });
      },
      beats: [
        {
          text: '先看全景。AI 是一个大圈,里面最热闹的一块,叫机器学习——让程序不再靠人写死规则,而是从数据里自己找规律。',
          anim(stage) {
            stage.reveal('c-ai', 'grow');
            stage.after(600, () => stage.reveal('lab-ai', 'fade'));
            J2A.fx.whoosh();
          },
        },
        {
          text: '机器学习里最能打的分支,是深度学习,也就是神经网络。而这两年引爆全球的,是深度学习家族里的大语言模型,简称 LLM。',
          anim(stage) {
            stage.reveal('c-ml', 'grow');
            stage.after(500, () => stage.reveal('lab-ml', 'fade'));
            stage.after(1300, () => { stage.reveal('c-dl', 'grow'); J2A.fx.pop(); });
            stage.after(1900, () => stage.reveal('lab-dl', 'fade'));
          },
        },
        {
          text: 'ChatGPT、Claude、通义千问,本质上都是一个 LLM,加上产品化的包装。我们要学的,就是这个模型本身,以及怎么把它用起来。',
          anim(stage) {
            stage.reveal('c-llm', 'pop');
            stage.cls('c-llm', 'fx-wiggle');
            J2A.fx.ding();
            stage.after(800, () => { stage.reveal('p1', 'slide-r'); J2A.fx.tick(); });
            stage.after(1400, () => { stage.reveal('p2', 'slide-r'); J2A.fx.tick(); });
            stage.after(2000, () => { stage.reveal('p3', 'slide-r'); J2A.fx.tick(); });
            stage.after(2700, () => { stage.reveal('arr1', 'fade'); stage.reveal('note-prod', 'drop'); });
          },
        },
      ],
    },

    /* ================= 场景 3:五站路线 ================= */
    {
      setup(stage) {
        const stations = [
          { x: 95, y: 320, icon: 'book', lab: '① 地基', sub: '机器学习 · 神经网络' },
          { x: 270, y: 235, icon: 'brain', lab: '② 读懂大模型', sub: '注意力 · 训练 · 推理' },
          { x: 465, y: 305, icon: 'wrench', lab: '③ 应用主战场', sub: '提示 · RAG · Agent' },
          { x: 655, y: 215, icon: 'chip', lab: '④ 深水区', sub: '微调 · 量化 · 部署' },
          { x: 845, y: 285, icon: 'flag', lab: '⑤ 工程与远方', sub: '评测 · 安全 · 未来' },
        ];
        V.path(stage, 'route', {
          pts: [[95, 320], [270, 235], [465, 305], [655, 215], [845, 285]],
          color: '#75705f', width: 3.5, dash: '1 11', draw: true,
        });
        stations.forEach((s, i) => {
          V.blob(stage, 'st' + i, { x: s.x, y: s.y, rx: 30, ry: 30, fill: '#fffdf6', stroke: INK, width: 3, n: 12, jit: 2 });
          V.icon(stage, 'st-ic' + i, s.icon, { x: s.x, y: s.y, s: 1.15 });
          V.label(stage, 'st-lab' + i, { x: s.x, y: s.y + 56, text: s.lab, size: 17, weight: 700 });
          V.label(stage, 'st-sub' + i, { x: s.x, y: s.y + 78, text: s.sub, size: 12.5, color: '#75705f' });
        });
        V.sparkle(stage, 'go', { x: 60, y: 262, s: 0.9, color: '#e0574b' });
        V.baodou(stage, 'walker', { x: 60, y: 350, s: 0.72, mood: 'happy', arm: 'up' });
      },
      beats: [
        {
          text: '用 Java 工程师的眼光看,这门课就是一条路线,一共五站。第一站,补地基:机器学习和神经网络,到底是怎么回事。',
          anim(stage) {
            stage.draw('route', { dur: 1400 });
            stage.after(500, () => {
              stage.reveal('st0', 'pop'); stage.reveal('st-ic0', 'pop');
              stage.reveal('st-lab0', 'fade'); stage.reveal('st-sub0', 'fade');
              J2A.fx.pop();
            });
            stage.reveal('walker', 'pop'); stage.reveal('go', 'pop');
          },
        },
        {
          text: '第二站,读懂大模型:词嵌入、注意力机制、token 和温度。面试聊到原理,你能讲得明明白白。',
          anim(stage) {
            stage.reveal('st1', 'pop'); stage.reveal('st-ic1', 'pop');
            stage.reveal('st-lab1', 'fade'); stage.reveal('st-sub1', 'fade');
            J2A.fx.pop();
          },
        },
        {
          text: '第三站是主战场:提示工程、RAG、Agent。这一层就像你熟悉的 Spring 生态——是可以直接上手写代码的层。',
          anim(stage) {
            stage.reveal('st2', 'pop'); stage.reveal('st-ic2', 'pop');
            stage.reveal('st-lab2', 'fade'); stage.reveal('st-sub2', 'fade');
            J2A.fx.pop();
          },
        },
        {
          text: '第四站,进阶深水区:微调、量化、本地部署——把大模型当成一种新的中间件,来部署和运维。',
          anim(stage) {
            stage.reveal('st3', 'pop'); stage.reveal('st-ic3', 'pop');
            stage.reveal('st-lab3', 'fade'); stage.reveal('st-sub3', 'fade');
            J2A.fx.pop();
          },
        },
        {
          text: '最后一站,工程与远方:评测、可观测、安全对齐,以及属于 Java 工程师的机会和行动清单。',
          anim(stage) {
            stage.reveal('st4', 'pop'); stage.reveal('st-ic4', 'pop');
            stage.reveal('st-lab4', 'fade'); stage.reveal('st-sub4', 'fade');
            J2A.fx.ding();
            stage.cls('st-ic4', 'fx-bob');
          },
        },
      ],
    },

    /* ================= 场景 4:收尾 ================= */
    {
      setup(stage) {
        const stat = V.stat(stage, 'stat80', { x: 70, y: 88, w: 235, h: 155, label: '的 AI 应用开发岗位', suffix: '%' });
        stat.num.dataset.statnum = '1';
        V.note(stage, 'ana1', {
          x: 345, y: 78, w: 285, h: 112, color: 'white', title: '用 Java 的方式理解',
          lines: ['Function Calling ≈ 给模型定义接口', '让 AI 调你的服务,像调一个 Bean'],
        });
        V.note(stage, 'ana2', {
          x: 345, y: 208, w: 285, h: 112, color: 'white', title: '',
          lines: ['向量数据库 ≈ 一种新数据库', '查询方式不是 SQL,而是「按语义」'],
        });
        /* 迷你路线 */
        V.path(stage, 'mini-route', {
          pts: [[700, 210], [770, 160], [840, 205], [910, 155]],
          color: '#75705f', width: 3, dash: '1 9', draw: true,
        });
        [[700, 210], [770, 160], [840, 205], [910, 155]].forEach((p, i) => {
          V.blob(stage, 'mini' + i, { x: p[0], y: p[1], rx: 13, ry: 13, fill: '#fffdf6', stroke: INK, width: 2.4, n: 10, jit: 2 });
        });
        V.label(stage, 'mini-lab', { x: 805, y: 250, text: '你的五站地图', size: 14, color: '#75705f' });
        V.label(stage, 'banner', { x: 172, y: 330, text: '出发!', size: 42, weight: 800, color: '#e0574b', rotate: -4 });
        V.arrow(stage, 'launch', { x1: 262, y1: 332, x2: 324, y2: 292, color: '#e0574b', width: 5, head: 1.5, curve: 0.2 });
        V.baodou(stage, 'cheer', { x: 640, y: 330, s: 0.95, mood: 'cheer', arm: 'up' });
        V.sparkle(stage, 'fs1', { x: 330, y: 300, s: 0.9, color: '#eeb42c' });
        V.sparkle(stage, 'fs2', { x: 470, y: 350, s: 0.7, color: '#57a05e' });
        V.sparkle(stage, 'fs3', { x: 560, y: 295, s: 0.8, color: '#4a90d9' });
      },
      beats: [
        {
          text: '好消息是:转型不需要重新读个博士。大部分 AI 应用开发岗位,考察的核心是工程能力,加上对模型的理解。',
          anim(stage) {
            stage.reveal('stat80', 'pop');
            const num = stage.get('stat80').querySelector('.num');
            stage.count(num, 0, 80, { dur: 1500, fmt: v => Math.round(v) + '%' });
            J2A.fx.pop();
          },
        },
        {
          text: '这门课的每一集,都会从你熟悉的概念出发打比方:比如 Function Calling,就像给模型定义一个接口;向量数据库,就像一种按语义查询的数据库。',
          anim(stage) {
            J2A.fx.whoosh();
            stage.reveal('ana1', 'slide-r');
            stage.after(1200, () => { stage.reveal('ana2', 'slide-r'); J2A.fx.tick(); });
          },
        },
        {
          text: '学完这十六集,你会得到一张完整的心智地图,再决定往哪个方向深入。好了,深呼吸——我们出发!',
          anim(stage) {
            stage.draw('mini-route', { dur: 900 });
            [0, 1, 2, 3].forEach((i, k) => stage.after(150 + k * 200, () => stage.reveal('mini' + i, 'pop')));
            stage.after(900, () => stage.reveal('mini-lab', 'fade'));
            stage.after(1200, () => {
              stage.reveal('cheer', 'pop'); stage.cls('cheer', 'fx-bob');
              stage.reveal('banner', 'pop'); J2A.fx.ding();
            });
            stage.after(1500, () => stage.reveal('launch', 'pop'));
            [['fs1', 1400], ['fs2', 1700], ['fs3', 2000]].forEach(([id, t]) =>
              stage.after(t, () => { stage.reveal(id, 'pop'); stage.cls(id, 'fx-float'); }));
          },
        },
      ],
    },
  ],
});
})();
