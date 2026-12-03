/* ============================================================
   EP10 · AI Agent:会调工具的模型
   场景:1 从聊天到动手 / 2 Function Calling / 3 ReAct 循环 / 4 MCP
   ============================================================ */
(function () {
'use strict';
const J2A = window.J2A;
const V = J2A.V;
const INK = V.INK;

J2A.registerEpisode({
  id: 'ep10',
  title: 'AI Agent:会调工具的模型',
  duration: 270,
  keyPoints: [
    'Function Calling = 给模型定义「接口」:它出参数,你的代码干活',
    'ReAct 循环:思考 → 行动 → 观察,循环到问题解决',
    '模型只决定「调用什么、传什么参数」,执行永远在你的代码里',
    'MCP:工具接入的通用协议,一次接入,处处可用',
  ],

  scenes: [
    /* ================= 场景 1:从聊天到动手 ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 46, text: '会说的,不如会干的', size: 26, weight: 800 });
        V.bubble(stage, 'q', { x: 90, y: 104, w: 330, h: 76, text: '帮我把线上工单 #1024 关掉', q: true });
        V.bubble(stage, 'a1', { x: 470, y: 104, w: 380, h: 76, text: '抱歉,我没有权限操作工单系统……' });
        V.chip(stage, 'sad', { x: 430, y: 200, w: 240, h: 44, text: '只会说,不会做 😞', bg: '#fbe3df', size: 14.5 });
        V.note(stage, 'n1', {
          x: 110, y: 270, w: 380, h: 128, color: 'green', title: 'Agent = 模型 + 工具 + 循环',
          lines: ['模型:大脑,负责决策', '工具:手脚,负责执行(API、DB、Shell)', '循环:干一步、看结果、再决定下一步'],
        });
        V.note(stage, 'n2', {
          x: 520, y: 270, w: 360, h: 128, color: 'blue', title: 'Java 视角',
          lines: ['像设计一个「会自己选择路径」的', '流程引擎:模型是决策节点,', '你的服务是各个业务节点'],
        });
        V.baodou(stage, 'bd', { x: 830, y: 150, s: 0.68, mood: 'wow' });
      },
      beats: [
        {
          text: '这一集是主战场的高潮:Agent,智能体。前面学的模型再聪明,也只会说话——你让它关个工单,它只能说抱歉。',
          anim(stage) {
            stage.reveal('t', 'drop');
            stage.reveal('q', 'slide-l');
            stage.after(700, () => { stage.reveal('a1', 'slide-r'); stage.reveal('sad', 'pop'); stage.reveal('bd', 'pop'); });
          },
        },
        {
          text: 'Agent 的配方就三样:模型当大脑,工具当手脚,再加一个循环——干一步,看看结果,再决定下一步。',
          anim(stage) { stage.reveal('n1', 'slide-l'); J2A.fx.whoosh(); },
        },
        {
          text: '用 Java 的眼光看:这像一个会自己选路径的流程引擎。模型是决策节点,你的服务是业务节点——只是规则引擎换成了概率大脑。',
          anim(stage) { stage.reveal('n2', 'slide-r'); J2A.fx.ding(); },
        },
      ],
    },

    /* ================= 场景 2:Function Calling ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 42, text: 'Function Calling ≈ 定义接口', size: 24, weight: 800 });
        V.code(stage, 'code', {
          x: 70, y: 92, w: 430, h: 260, title: '给模型看的「接口清单」',
          lines: [
            [['tools', 'kw'], [': [', '']],
            [['  { ', ''], ['"name"', 'str'], [': ', ''], ['"close_ticket"', 'str'], [',', '']],
            [['    ', ''], ['"description"', 'str'], [': ', ''], ['"关闭指定工单"', 'str'], [',', '']],
            [['    ', ''], ['"parameters"', 'str'], [': { ', ''], ['"id"', 'str'], [': ', ''], ['"integer"', 'str'], [' }', '']],
            [['  },', '']],
            [['  { ', ''], ['"name"', 'str'], [': ', ''], ['"query_order"', 'str'], [' …', 'cmt'], [' }', '']],
            [[']', '']],
          ],
        });
        V.arrow(stage, 'a1', { x1: 506, y1: 160, x2: 560, y2: 160, color: INK, width: 3 });
        V.chip(stage, 'model', { x: 564, y: 132, w: 150, h: 56, text: '模型决策', bg: '#efe7f8', size: 15 });
        V.arrow(stage, 'a2', { x1: 718, y1: 160, x2: 772, y2: 160, color: INK, width: 3 });
        V.chip(stage, 'call', { x: 776, y: 124, w: 160, h: 72, text: '调用申请:\nclose_ticket\n{id: 1024}', bg: '#fdf0cf', size: 12.5 });
        V.note(stage, 'n1', {
          x: 540, y: 226, w: 396, h: 126, color: 'green', title: '关键分工',
          lines: ['模型只「出参数」,不执行!', '你的 Java 代码收到调用申请,', '校验权限 → 执行 → 把结果还给它'],
        });
        V.label(stage, 'ft', { x: 480, y: 400, text: '跟「面向接口编程」一个味:声明能力,实现归你', size: 15, color: '#75705f' });
      },
      beats: [
        {
          text: 'Agent 的核心机制叫 Function Calling,函数调用。原理跟面向接口编程神似:你把工具的名称、说明、参数,用 JSON 声明给模型。',
          anim(stage) {
            stage.reveal('t', 'drop');
            stage.reveal('code', 'slide-l');
            J2A.fx.whoosh();
          },
        },
        {
          text: '模型读完你的接口清单,理解了用户意图,就回一个调用申请:我要调 close_ticket,参数 id 等于一〇二四。',
          anim(stage) {
            stage.reveal('a1', 'fade'); stage.reveal('model', 'pop');
            stage.after(700, () => { stage.reveal('a2', 'fade'); stage.reveal('call', 'pop'); J2A.fx.tick(); });
          },
        },
        {
          text: '注意,模型只出参数,不执行!真正的调用发生在你的 Java 代码里:校验权限、执行业务、把结果还给模型。大权始终在你手上。',
          anim(stage) { stage.reveal('n1', 'slide-r'); J2A.fx.ding(); },
        },
        {
          text: '所以说,Function Calling 就是给模型定义接口。跟面向接口编程一个味道:声明能力给框架,具体实现归你。',
          anim(stage) { stage.reveal('ft', 'fade'); stage.cls('ft', 'fx-blink'); },
        },
      ],
    },

    /* ================= 场景 3:ReAct 循环 ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 42, text: 'ReAct:思考 → 行动 → 观察', size: 24, weight: 800 });
        const steps = [
          ['🤔 思考', '工单 #1024 关之前,\n得先查它关联的订单状态', '#e0edfa', 90],
          ['⚡ 行动', '调用 query_order(id=…)\n拿到结果:已退款', '#fdf0cf', 300],
          ['👁 观察', '订单已退款,符合关闭条件,\n再通知值班同学', '#e2f0e0', 510],
        ];
        steps.forEach(([name, desc, bg, x], i) => {
          V.roughRect(stage, 'rs' + i, { x, y: 120, w: 240, h: 130, fill: bg, width: 2.8 });
          V.label(stage, 'rsl' + i, { x: x + 120, y: 156, text: name, size: 18, weight: 800 });
          desc.split('\n').forEach((line, j) => {
            V.label(stage, 'rsd' + i + '_' + j, { x: x + 120, y: 186 + j * 24, text: line, size: 12.5, color: '#5c584c' });
          });
        });
        V.arrow(stage, 'ra0', { x1: 332, y1: 185, x2: 296, y2: 185, color: INK, width: 3 });
        V.arrow(stage, 'ra1', { x1: 542, y1: 185, x2: 506, y2: 185, color: INK, width: 3 });
        /* 循环箭头 */
        V.path(stage, 'loop', {
          pts: [[210, 262], [330, 300], [480, 306], [630, 300], [700, 262]],
          color: '#8e6bbf', width: 3.4, dash: '8 7',
        });
        V.arrow(stage, 'lh', { x1: 700, y1: 262, x2: 706, y2: 236, color: '#8e6bbf', width: 3.4 });
        V.label(stage, 'loop-t', { x: 480, y: 330, text: '↻ 循环,直到任务完成', size: 15, weight: 700, color: '#8e6bbf' });
        V.note(stage, 'n1', {
          x: 120, y: 360, w: 720, h: 86, color: 'white', title: '跟写代码像不像?',
          lines: ['Debug 三件套:猜原因(思考)→ 打断点/加日志(行动)→ 看输出(观察)', 'Agent 只是把这套循环交给模型自动跑'],
        });
      },
      beats: [
        {
          text: '光会调一个工具还不够,Agent 的灵魂是循环。最经典的模式叫 ReAct:思考、行动、观察,转圈。',
          anim(stage) {
            stage.reveal('t', 'drop');
            stage.reveal('rs0', 'pop'); stage.reveal('rsl0', 'fade');
            stage.reveal('rsd0_0', 'fade'); stage.reveal('rsd0_1', 'fade');
            J2A.fx.pop();
          },
        },
        {
          text: '思考:关单前得先查关联订单。行动:调用查询接口。观察:订单已退款,符合条件,可以关了,还得通知值班同学。',
          anim(stage) {
            stage.after(200, () => stage.reveal('ra0', 'fade'));
            stage.reveal('rs1', 'pop'); stage.reveal('rsl1', 'fade');
            stage.reveal('rsd1_0', 'fade'); stage.reveal('rsd1_1', 'fade');
            stage.after(1400, () => {
              stage.reveal('ra1', 'fade');
              stage.reveal('rs2', 'pop'); stage.reveal('rsl2', 'fade');
              stage.reveal('rsd2_0', 'fade'); stage.reveal('rsd2_1', 'fade');
            });
          },
        },
        {
          text: '每一圈都比上一圈知道得更多,直到任务完成。是不是很像你 debug?猜原因、打断点、看输出——Agent 只是把这套循环交给模型自动跑。',
          anim(stage) {
            stage.reveal('loop', 'fade'); stage.reveal('lh', 'fade'); stage.reveal('loop-t', 'fade');
            stage.cls('loop-t', 'fx-blink');
            stage.after(1200, () => stage.reveal('n1', 'drop'));
            J2A.fx.ding();
          },
        },
      ],
    },

    /* ================= 场景 4:MCP ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 44, text: 'MCP:工具的 USB 接口', size: 26, weight: 800 });
        /* 中心 M× */
        V.blob(stage, 'mcp', { x: 480, y: 210, rx: 84, ry: 84, fill: '#efe7f8', stroke: INK, width: 3.4 });
        V.label(stage, 'mcp-t', { x: 480, y: 202, text: 'MCP', size: 26, weight: 800 });
        V.label(stage, 'mcp-b', { x: 480, y: 228, text: '协议层', size: 13, color: '#75705f' });
        /* 左:工具 */
        [['🗄️ 数据库', 120, 90], ['🌐 搜索', 120, 330], ['📝 工单系统', 120, 210]].forEach(([lab, x, y], i) => {
          V.chip(stage, 'tl' + i, { x, y, w: 150, h: 50, text: lab, bg: '#e2f0e0', size: 13.5 });
        });
        /* 右:客户端 */
        [['Chat 客户端', 700, 90], ['IDE 插件', 700, 210], ['你的 Java 应用', 700, 330]].forEach(([lab, x, y], i) => {
          V.chip(stage, 'cl' + i, { x, y, w: 170, h: 50, text: lab, bg: '#e0edfa', size: 13.5 });
        });
        [[270, 115, 396, 180], [270, 235, 396, 210], [270, 355, 396, 245]].forEach(([x1, y1, x2, y2], i) => {
          V.arrow(stage, 'ta' + i, { x1, y1, x2, y2, color: '#75705f', width: 2.4, head: 0.7 });
        });
        [[564, 180, 690, 115], [564, 210, 690, 235], [564, 245, 690, 355]].forEach(([x1, y1, x2, y2], i) => {
          V.arrow(stage, 'ca' + i, { x1, y1, x2, y2, color: '#75705f', width: 2.4, head: 0.7 });
        });
        V.note(stage, 'n1', {
          x: 150, y: 368, w: 660, h: 78, color: 'green', title: '一次接入,处处可用',
          lines: ['以前:每个 AI 应用 × 每个工具 = M×N 套胶水代码', '现在:工具做成 MCP Server,任何 MCP 客户端即插即用(M+N)'],
        });
      },
      beats: [
        {
          text: '最后一个概念,MCP,模型上下文协议。它解决的是生态问题:工具越接越多,每个应用都得为每个工具写一遍胶水代码。',
          anim(stage) {
            stage.reveal('t', 'drop');
            stage.reveal('mcp', 'grow'); stage.reveal('mcp-t', 'fade'); stage.reveal('mcp-b', 'fade');
            J2A.fx.pop();
          },
        },
        {
          text: 'MCP 给工具接入定了一套标准协议,像 USB 接口:工具做成 MCP 服务端,数据库、搜索引擎、工单系统都行;客户端即插即用。',
          anim(stage) {
            for (let i = 0; i < 3; i++) stage.after(i * 200, () => stage.reveal('tl' + i, 'pop'));
            stage.after(800, () => { for (let i = 0; i < 3; i++) stage.after(i * 150, () => stage.reveal('ta' + i, 'fade')); });
            stage.after(1400, () => { for (let i = 0; i < 3; i++) stage.after(i * 150, () => stage.reveal('cl' + i, 'pop')); });
            stage.after(2000, () => { for (let i = 0; i < 3; i++) stage.after(i * 150, () => stage.reveal('ca' + i, 'fade')); });
            J2A.fx.whoosh();
          },
        },
        {
          text: '以前是 M 乘 N 的胶水矩阵,现在变成 M 加 N——一次接入,处处可用。你的 Java 服务也可以包成 MCP 服务端,变成所有 AI 应用的工具。',
          anim(stage) { stage.reveal('n1', 'drop'); J2A.fx.ding(); },
        },
        {
          text: '到这里,主战场的三大件——提示、RAG、Agent——齐了。下一集把它们串成真正能上线的 Java 应用。',
          anim(stage) { stage.cls('mcp', 'fx-wiggle'); },
        },
      ],
    },
  ],
});
})();
