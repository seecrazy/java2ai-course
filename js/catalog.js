/* ============================================================
   课程目录:5 章 16 集(Java → AI 路线)
   ============================================================ */
window.J2A = window.J2A || {};

J2A.catalog = {
  siteTitle: '码上懂 AI',
  siteSub: 'Java 工程师的全景 AI 动画课',
  chapters: [
    { id: 1, title: '地图与地基',    color: 'var(--red)',    desc: '为什么转、转去哪:先看全景,再补机器学习和神经网络的地基。' },
    { id: 2, title: '读懂大模型',    color: 'var(--blue)',   desc: '词嵌入、注意力、训练流水线、推理原理——知其然,更知其所以然。' },
    { id: 3, title: '应用开发主战场', color: 'var(--green)',  desc: '提示工程、RAG、Agent、Spring AI:Java 工程师真正动手写代码的层。' },
    { id: 4, title: '进阶深水区',    color: 'var(--purple)', desc: '微调、量化、本地部署、多模态:把模型当成新的「中间件」来驾驭。' },
    { id: 5, title: '工程与远方',    color: 'var(--orange)', desc: '评测、可观测、安全对齐,以及 Java 工程师的行动清单。' },
  ],
};

J2A.catalog.episodes = [
  /* 第 1 章 地图与地基 */
  { id: 'ep01', ch: 1, no: '01', title: 'Java 工程师的 AI 转型全景图',
    summary: 'AI、机器学习、深度学习、大模型是什么关系?这 16 集要带你走一条怎样的路?', duration: 149 },
  { id: 'ep02', ch: 1, no: '02', title: '机器学习:从 if-else 说起',
    summary: '手写规则为什么会输给「从数据里学」?损失、梯度下降,一个小球滚下山的故事。', duration: 142 },
  { id: 'ep03', ch: 1, no: '03', title: '神经网络与反向传播',
    summary: '神经元只是加权求和加激活?看看误差如何一层层往回传,教会整个网络。', duration: 151 },
  /* 第 2 章 读懂大模型 */
  { id: 'ep04', ch: 2, no: '04', title: '词嵌入:意义的坐标',
    summary: '国王 − 男人 + 女人 ≈ 女王?把文字变成向量,语义就变成了几何。', duration: 118 },
  { id: 'ep05', ch: 2, no: '05', title: 'Transformer 与注意力机制',
    summary: 'Attention is All You Need:每个词都在「看」其他词,Q/K/V 到底在算什么?', duration: 174 },
  { id: 'ep06', ch: 2, no: '06', title: '大模型是怎样炼成的',
    summary: '预训练 → SFT → RLHF:从「词汇接龙冠军」到「会聊天的助手」的三级火箭。', duration: 157 },
  { id: 'ep07', ch: 2, no: '07', title: '推理时刻:token、温度与幻觉',
    summary: '模型其实是一个字一个字往外蹦的?温度怎么调?幻觉为什么会发生?', duration: 131 },
  /* 第 3 章 应用开发主战场 */
  { id: 'ep08', ch: 3, no: '08', title: '提示工程:与模型对话的技艺',
    summary: '角色设定、少样本、思维链——同样一个模型,为什么别人的提示词效果翻倍?', duration: 133 },
  { id: 'ep09', ch: 3, no: '09', title: 'RAG:给大模型外挂知识库',
    summary: '向量数据库像一种「按语义查询」的数据库:检索、拼接、生成,一条流水线。', duration: 119 },
  { id: 'ep10', ch: 3, no: '10', title: 'AI Agent:会调工具的模型',
    summary: 'Function Calling 就像给模型定义接口;ReAct 循环 + MCP,让模型真正动手干活。', duration: 159 },
  { id: 'ep11', ch: 3, no: '11', title: 'Java 生态实战:Spring AI 与 LangChain4j',
    summary: '不用换语言!一次带 RAG 的接口请求全链路,以及 Java AI 生态的全家福。', duration: 120 },
  /* 第 4 章 进阶深水区 */
  { id: 'ep12', ch: 4, no: '12', title: '微调:LoRA 与 SFT',
    summary: '什么时候该微调、什么时候 RAG 就够?LoRA 用一个「低秩补丁」省下天文数字。', duration: 119 },
  { id: 'ep13', ch: 4, no: '13', title: '本地部署与推理优化',
    summary: '量化就像把 double 换成 byte:Ollama、vLLM,以及一道显存计算题。', duration: 123 },
  { id: 'ep14', ch: 4, no: '14', title: '多模态:看图、生图与听话',
    summary: 'CLIP 让图和文字说同一种语言;扩散模型从噪声里一步步「洗」出一张图。', duration: 103 },
  /* 第 5 章 工程与远方 */
  { id: 'ep15', ch: 5, no: '15', title: 'AI 工程化:评测与可观测',
    summary: '评测就像给模型写单元测试:缓存、灰度、成本控制,老本行全用得上。', duration: 98 },
  { id: 'ep16', ch: 5, no: '16', title: '安全、对齐与你的下一步',
    summary: '提示注入 ≈ SQL 注入的幽灵再世;偏见、对齐,以及一份行动清单。', duration: 118 },
];

/* 已实现(注册了内容)的集会出现在 J2A.episodes;首页据此显示「制作中」 */

J2A.episodes = {};
J2A.registerEpisode = function (def) {
  J2A.episodes[def.id] = def;
  def.duration = def.duration || 200;
};

/* localStorage 进度工具(所有访问均容错:隐私模式/被禁时不影响功能) */
J2A.progress = {
  key: 'j2a:done',
  _read() { try { return JSON.parse(localStorage.getItem(this.key) || '{}'); } catch (e) { return {}; } },
  isDone(id) { return !!this._read()[id]; },
  markDone(id) { const d = this._read(); d[id] = Date.now(); try { localStorage.setItem(this.key, JSON.stringify(d)); } catch (e) {} },
  count() {
    const ids = Object.keys(this._read());
    const known = new Set((J2A.catalog.episodes || []).map(e => e.id));
    return ids.filter(id => known.has(id)).length; /* 过滤陈旧 id */
  },
  posKey(id) { return 'j2a:pos:' + id; },
  savePos(id, beat) { try { localStorage.setItem(this.posKey(id), String(beat)); } catch (e) {} },
  readPos(id) { try { const v = parseInt(localStorage.getItem(this.posKey(id)), 10); return isNaN(v) ? 0 : v; } catch (e) { return 0; } },
};
