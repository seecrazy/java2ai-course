/* ============================================================
   EP15 · AI 工程化:评测与可观测
   场景:1 没有测试的上线事故 / 2 评测=单元测试 / 3 可观测与成本
   ============================================================ */
(function () {
'use strict';
const J2A = window.J2A;
const V = J2A.V;
const INK = V.INK;

J2A.registerEpisode({
  id: 'ep15',
  title: 'AI 工程化:评测与可观测',
  duration: 230,
  keyPoints: [
    'AI 功能没有评测就上线,等于裸奔:改个提示都可能回归',
    '评测 = 给模型写单元测试:输入集 + 期望 + 打分(规则/模型裁判)',
    '可观测三件套:延迟、token 成本、质量抽样,全链路 trace',
    '缓存、降级、灰度——后端老三样在 AI 场景全部适用',
  ],

  scenes: [
    /* ================= 场景 1:没有测试的事故 ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 44, text: '一个常见的翻车现场', size: 26, weight: 800 });
        const steps = [
          ['周一', 'AI 客服上线\n效果不错 🎉', '#e2f0e0'],
          ['周三', '有人改了提示词\n"优化一下语气"', '#fdf0cf'],
          ['周五', '格式输出全崩\n下游解析报错 💥', '#fbe3df'],
        ];
        steps.forEach(([day, desc, bg], i) => {
          const x = 110 + i * 280;
          V.chip(stage, 'day' + i, { x: x + 55, y: 100, w: 120, h: 44, text: day, bg: '#fffdf6', size: 15, weight: 700 });
          V.roughRect(stage, 'ev' + i, { x, y: 160, w: 230, h: 120, fill: bg, width: 2.8 });
          desc.split('\n').forEach((line, j) => {
            V.label(stage, 'el' + i + '_' + j, { x: x + 115, y: 200 + j * 26, text: line, size: 13.5 });
          });
          if (i < 2) V.arrow(stage, 'ea' + i, { x1: x + 234, y1: 220, x2: x + 276, y2: 220, color: INK, width: 3, head: 0.8 });
        });
        V.note(stage, 'n1', {
          x: 150, y: 310, w: 660, h: 100, color: 'pink', title: '问题出在哪?',
          lines: ['传统代码:单测护体,改动敢上 CI', 'AI 应用:改提示 = 改逻辑,却常常没有任何回归保障'],
        });
        V.baodou(stage, 'bd', { x: 840, y: 130, s: 0.62, mood: 'think' });
      },
      beats: [
        {
          text: '最后一站:工程与远方。先看一个翻车现场,几乎每个团队都会踩一遍。',
          anim(stage) { stage.reveal('t', 'drop'); stage.reveal('bd', 'pop'); },
        },
        {
          text: '周一,AI 客服上线,效果不错。周三,有人觉得语气不够好,顺手改了句提示词。周五,格式输出全崩,下游解析报错。',
          anim(stage) {
            for (let i = 0; i < 3; i++) stage.after(i * 700, () => {
              stage.reveal('day' + i, 'pop');
              stage.reveal('ev' + i, 'grow');
              stage.reveal('el' + i + '_0', 'fade'); stage.reveal('el' + i + '_1', 'fade');
              if (i < 2) stage.after(300, () => stage.reveal('ea' + i, 'fade'));
            });
          },
        },
        {
          text: '问题出在哪?传统代码有单元测试护体;AI 应用里,改提示就是改逻辑,却常常没有任何回归保障——这在工程上叫裸奔。',
          anim(stage) { stage.reveal('n1', 'drop'); J2A.fx.pop(); },
        },
      ],
    },

    /* ================= 场景 2:评测 = 单元测试 ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 42, text: '评测:给模型写单元测试', size: 25, weight: 800 });
        /* 测试集结构 */
        V.roughRect(stage, 'set', { x: 90, y: 100, w: 400, h: 120, fill: '#fffdf6', width: 3 });
        V.label(stage, 'set-t', { x: 290, y: 128, text: '评测集 = 测试用例', size: 15.5, weight: 800 });
        V.label(stage, 'set-d', { x: 290, y: 156, text: '输入(问题)+ 期望(要点/格式)', size: 13 });
        V.label(stage, 'set-d2', { x: 290, y: 180, text: '从真实 bad case 里持续收集', size: 13, color: '#8b867a' });
        /* 打分方式 */
        const scores = [['规则断言', 'JSON schema 校验\n关键词命中', '#e2f0e0'], ['模型裁判', 'LLM as Judge\n按维度打分', '#e0edfa'], ['人工抽检', '金标准\n量小但准', '#fdf0cf']];
        scores.forEach(([name, desc, bg], i) => {
          const y = 90 + i * 100;
          V.chip(stage, 'sc' + i, { x: 540, y, w: 170, h: 48, text: name, bg, size: 14.5 });
          V.label(stage, 'scd' + i, { x: 800, y: y + 26, text: desc.replace('\n', ' / '), size: 11.5, color: '#8b867a' });
        });
        V.note(stage, 'n1', {
          x: 90, y: 250, w: 400, h: 120, color: 'green', title: '流水线',
          lines: ['改提示 / 换模型 → 跑评测集', '分数对比 → 绿了再上线', '跟 CI 里跑单测,一个节奏'],
        });
        V.note(stage, 'n2', {
          x: 540, y: 250, w: 330, h: 120, color: 'blue', title: 'Java 视角',
          lines: ['Spring AI Eval / LangChain4j Evaluator', '当测试框架用就行,', '断言风格完全一致'],
        });
      },
      beats: [
        {
          text: '解药:评测。把 AI 功能当成被测系统,攒一套评测集——真实问题加期望要点,尤其是线上翻过的车,每一个 bad case 都是宝贝。',
          anim(stage) {
            stage.reveal('t', 'drop');
            stage.reveal('set', 'grow'); stage.reveal('set-t', 'fade'); stage.reveal('set-d', 'fade'); stage.reveal('set-d2', 'fade');
          },
        },
        {
          text: '打分三招:能写规则的写规则——JSON 格式校验、关键词命中;写不了规则的,请另一个模型当裁判,按维度打分;再辅以少量人工抽检当金标准。',
          anim(stage) {
            for (let i = 0; i < 3; i++) stage.after(i * 420, () => {
              stage.reveal('sc' + i, 'pop'); stage.reveal('scd' + i, 'fade');
            });
          },
        },
        {
          text: '之后就是熟悉的节奏:改提示、换模型,先跑评测集,分数不退步才上线——跟 CI 里跑单测一模一样。',
          anim(stage) { stage.reveal('n1', 'slide-l'); stage.after(800, () => stage.reveal('n2', 'slide-r')); J2A.fx.ding(); },
        },
      ],
    },

    /* ================= 场景 3:可观测与成本 ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 42, text: '可观测:三件套 + 老三样', size: 24, weight: 800 });
        const dash = [
          ['⏱ 延迟', 'P50 / P95\n首 token 延迟', '#e0edfa', 100],
          ['💰 成本', 'token 用量\n按接口/租户统计', '#fdf0cf', 400],
          ['🔍 质量', '抽样评分\nbad case 告警', '#e2f0e0', 700],
        ];
        dash.forEach(([name, desc, bg, x], i) => {
          V.roughRect(stage, 'd' + i, { x, y: 100, w: 200, h: 120, fill: bg, width: 2.8 });
          V.label(stage, 'dl' + i, { x: x + 100, y: 140, text: name, size: 17, weight: 800 });
          desc.split('\n').forEach((line, j) => {
            V.label(stage, 'dd' + i + '_' + j, { x: x + 100, y: 170 + j * 24, text: line, size: 12.5, color: '#5c584c' });
          });
        });
        const olds = [['🗄 缓存', '重复问题命中缓存'], ['🪜 降级', '主模型挂了切备用'], ['🧪 灰度', '新提示先放 5% 流量']];
        olds.forEach(([name, desc], i) => {
          V.chip(stage, 'o' + i, { x: 120 + i * 260, y: 270, w: 160, h: 46, text: name, bg: '#fffdf6', size: 14.5 });
          V.label(stage, 'od' + i, { x: 200 + i * 260, y: 340, text: desc, size: 12.5, color: '#8b867a' });
        });
        V.note(stage, 'n1', {
          x: 150, y: 370, w: 660, h: 84, color: 'white', title: '一句话',
          lines: ['AI 应用 = 一条会漂移的分布式调用链', '你十年练的后端内功,在这里全是竞争力'],
        });
      },
      beats: [
        {
          text: '上线之后盯三件事:延迟,首 token 要快,用户才不跑;成本,token 按接口按租户记账;质量,抽样打分,bad case 告警。',
          anim(stage) {
            stage.reveal('t', 'drop');
            for (let i = 0; i < 3; i++) stage.after(i * 400, () => {
              stage.reveal('d' + i, 'pop'); stage.reveal('dl' + i, 'fade');
              stage.reveal('dd' + i + '_0', 'fade'); stage.reveal('dd' + i + '_1', 'fade');
            });
          },
        },
        {
          text: '再看老三样:重复问题上缓存,省下的都是纯利润;主模型挂了自动降级切备用;新提示先灰度百分之五,别一把梭哈。',
          anim(stage) {
            for (let i = 0; i < 3; i++) stage.after(i * 350, () => {
              stage.reveal('o' + i, 'pop'); stage.reveal('od' + i, 'fade');
            });
            J2A.fx.whoosh();
          },
        },
        {
          text: '说到底,AI 应用就是一条会漂移的分布式调用链。你十年练出来的后端内功,在这里不是过时,而是核心竞争力。',
          anim(stage) { stage.reveal('n1', 'drop'); J2A.fx.ding(); },
        },
      ],
    },
  ],
});
})();
