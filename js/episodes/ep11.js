/* ============================================================
   EP11 · Java 生态实战:Spring AI 与 LangChain4j
   场景:1 不用换语言 / 2 Spring AI 全家福 / 3 一次请求的全链路
   ============================================================ */
(function () {
'use strict';
const J2A = window.J2A;
const V = J2A.V;
const INK = V.INK;

J2A.registerEpisode({
  id: 'ep11',
  title: 'Java 生态实战:Spring AI 与 LangChain4j',
  duration: 250,
  keyPoints: [
    'AI 应用开发不需要换语言:Spring AI / LangChain4j 都是成熟方案',
    'Spring AI:ChatClient + VectorStore + Function Calling,熟悉的 Bean 风格',
    'LangChain4j:AI Service 声明式接口,像 MyBatis Mapper 一样用模型',
    '全链路 = 提示模板 → 嵌入检索 → 模型调用 → 结构化输出 → 观测',
  ],

  scenes: [
    /* ================= 场景 1:不用换语言 ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 50, text: '转型,不用换语言', size: 28, weight: 800 });
        V.note(stage, 'n1', {
          x: 110, y: 110, w: 360, h: 150, color: 'pink', title: '焦虑式路线(不必)',
          lines: ['「先学 Python,再学深度学习,', '再手写框架……」', '—— 两三年起步,劝退率极高'],
        });
        V.note(stage, 'n2', {
          x: 510, y: 110, w: 360, h: 150, color: 'green', title: '应用工程师路线(你)',
          lines: ['Java + Spring 生态直接上手', '模型当「新型中间件」来调用', '两三周做出能用的 AI 功能'],
        });
        V.arrow(stage, 'a1', { x1: 478, y1: 185, x2: 506, y2: 185, color: INK, width: 3.4 });
        /* 两大框架 */
        V.chip(stage, 'f1', { x: 200, y: 300, w: 250, h: 60, text: 'Spring AI', bg: '#e2f0e0', size: 19, weight: 700 });
        V.label(stage, 'f1b', { x: 325, y: 390, text: 'Spring 官方,Boot 无缝集成', size: 13.5, color: '#8b867a' });
        V.chip(stage, 'f2', { x: 520, y: 300, w: 250, h: 60, text: 'LangChain4j', bg: '#e0edfa', size: 19, weight: 700 });
        V.label(stage, 'f2b', { x: 645, y: 390, text: '功能全,支持多种模型与记忆', size: 13.5, color: '#8b867a' });
        V.baodou(stage, 'bd', { x: 480, y: 210, s: 0.55, mood: 'teach' });
      },
      beats: [
        {
          text: '很多 Java 同学的第一反应是:转 AI 是不是得先学 Python、啃深度学习?这一集就是要打消这个焦虑——做 AI 应用,你不用换语言。',
          anim(stage) {
            stage.reveal('t', 'drop'); stage.reveal('bd', 'pop');
            stage.reveal('n1', 'slide-l');
          },
        },
        {
          text: 'Java 生态已经有两件趁手的兵器:Spring AI,Spring 官方出品,跟 Boot 无缝集成;LangChain4j,功能全面,模型、记忆、工具一应俱全。',
          anim(stage) {
            stage.reveal('a1', 'fade'); stage.reveal('n2', 'slide-r');
            stage.after(600, () => { stage.reveal('f1', 'pop'); stage.reveal('f1b', 'fade'); });
            stage.after(1200, () => { stage.reveal('f2', 'pop'); stage.reveal('f2b', 'fade'); });
            J2A.fx.ding();
          },
        },
      ],
    },

    /* ================= 场景 2:Spring AI 全家福 ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 42, text: 'Spring AI:熟悉的配方', size: 25, weight: 800 });
        V.code(stage, 'code', {
          x: 70, y: 92, w: 470, h: 300, title: 'OrderAssistant.java',
          lines: [
            [['@Service', 'ann']],
            [['public class ', 'kw'], ['OrderAssistant ', 'fn'], ['{', '']],
            [['  ', ''], ['private final ', 'kw'], ['ChatClient ', 'fn'], ['chat;', '']],
            [['  ', ''], ['private final ', 'kw'], ['VectorStore ', 'fn'], ['store;', '']],
            [['', '']],
            [['  ', ''], ['public ', 'kw'], ['Answer ', 'fn'], ['ask(String q) {', '']],
            [['    ', ''], ['var ', 'kw'], ['docs = store.', 'fn'], ['similaritySearch(q);', ''], ['  // RAG', 'cmt']],
            [['    ', ''], ['return ', 'kw'], ['chat.prompt()', 'fn']],
            [['      .', ''], ['user', 'fn'], ['(q).', ''], ['tools', 'fn'], ['(new ', 'kw'], ['OrderTools()', 'fn'], [')', '']],
            [['      .', ''], ['call', 'fn'], ['().entity(', ''], ['Answer.class', 'kw'], [');', ''], ['  // JSON→对象', 'cmt']],
            [['  }', '']],
            [['}', '']],
          ],
        });
        const parts = [
          ['ChatClient', '对话模型门面', '#e2f0e0'],
          ['VectorStore', '向量库抽象(Milvus/pgvector…)', '#e0edfa'],
          ['Function Calling', '@Tool 注解即工具', '#fdf0cf'],
          ['Structured Output', 'JSON 直接映射成 Bean', '#efe7f8'],
        ];
        parts.forEach(([name, desc, bg], i) => {
          const y = 92 + i * 86;
          V.chip(stage, 'p' + i, { x: 580, y, w: 200, h: 50, text: name, bg, size: 13.5 });
          V.label(stage, 'pd' + i, { x: 800, y: y + 30, text: desc, size: 11.5, anchor: 'middle', color: '#8b867a' });
        });
        V.label(stage, 'ft', { x: 305, y: 416, text: '换模型/换向量库 = 换依赖、换配置,代码几乎不动', size: 13.5, color: '#8b867a' });
      },
      beats: [
        {
          text: '看一眼 Spring AI 的代码,你会会心一笑:还是 Bean,还是依赖注入,还是分层那一套。',
          anim(stage) {
            stage.reveal('t', 'drop');
            stage.reveal('code', 'slide-l');
            J2A.fx.whoosh();
          },
        },
        {
          text: 'ChatClient 是对话门面;VectorStore 把各家向量库抽成统一接口——像当年 DAO 抽象数据源一样。',
          anim(stage) {
            stage.reveal('p0', 'pop'); stage.reveal('pd0', 'fade');
            stage.after(700, () => { stage.reveal('p1', 'pop'); stage.reveal('pd1', 'fade'); J2A.fx.tick(); });
          },
        },
        {
          text: '工具定义更妙:一个 @Tool 注解,你的方法就变成了模型的 Function Calling。上一集的接口声明,框架替你生成。',
          anim(stage) { stage.reveal('p2', 'pop'); stage.reveal('pd2', 'fade'); },
        },
        {
          text: '结构化输出直接把 JSON 映射成 Java 对象——第八集说的「让输出能被代码消费」,一行搞定。换模型、换向量库,改配置就行,代码几乎不动。',
          anim(stage) {
            stage.reveal('p3', 'pop'); stage.reveal('pd3', 'fade');
            stage.after(600, () => stage.reveal('ft', 'fade'));
            J2A.fx.ding();
          },
        },
        {
          text: 'LangChain4j 走得更远:AI Service 直接声明一个接口加注解,像写 MyBatis 的 Mapper 一样用大模型,框架自动拼提示、解析结果。',
          anim(stage) {
            stage.cls('ft', 'fx-blink');
            stage.after(1200, () => stage.uncls('ft', 'fx-blink'));
          },
        },
      ],
    },

    /* ================= 场景 3:一次请求的全链路 ================= */
    {
      setup(stage) {
        V.label(stage, 't', { x: 480, y: 40, text: '一次带 RAG 的请求,全链路', size: 23, weight: 800 });
        const steps = [
          ['用户提问', '#e0edfa', 90],
          ['问题 → 嵌入', '#e2f0e0', 220],
          ['向量库检索 Top-K', '#e2f0e0', 350],
          ['拼装提示模板', '#efe7f8', 480],
          ['调用模型(可能触发工具)', '#fbe3df', 610],
          ['结构化输出 → Bean', '#fdf0cf', 740],
        ];
        steps.forEach(([lab, bg, y], i) => {
          V.chip(stage, 's' + i, { x: 330, y, w: 300, h: 46, text: `${i + 1}. ${lab}`, bg, size: 14 });
          if (i < 5) V.arrow(stage, 'sa' + i, { x1: 480, y1: y + 48, x2: 480, y2: y + 82, color: '#8b867a', width: 2.4, head: 0.7 });
        });
        /* 侧注:观测 */
        V.note(stage, 'n1', {
          x: 690, y: 120, w: 240, h: 150, color: 'green', title: '别忘了观测',
          lines: ['Spring AI 内置观察者 API', 'token 用量、延迟、成本', '全链路 trace 打点'],
        });
        V.note(stage, 'n2', {
          x: 90, y: 200, w: 200, h: 120, color: 'blue', title: '你的老本行',
          lines: ['鉴权、限流、缓存、', '重试、降级……', '每一样都用得上'],
        });
      },
      beats: [
        {
          text: '把前面所有知识串起来,看一次完整的请求:用户提问,先嵌入,去向量库检索最相关的片段。',
          anim(stage) {
            stage.reveal('t', 'drop');
            for (let i = 0; i < 3; i++) stage.after(i * 450, () => {
              stage.reveal('s' + i, 'slide-r');
              stage.after(260, () => stage.reveal('sa' + i, 'fade'));
            });
            J2A.fx.whoosh();
          },
        },
        {
          text: '片段拼进提示模板,一起发给模型;模型如果决定调工具,框架执行你的 Java 方法,把结果回填。',
          anim(stage) {
            for (let i = 3; i < 5; i++) stage.after((i - 3) * 500, () => {
              stage.reveal('s' + i, 'slide-r');
              stage.after(260, () => stage.reveal('sa' + i, 'fade'));
            });
          },
        },
        {
          text: '最后,回答以 JSON 返回,直接映射成 Answer 对象。整条链路里,鉴权、限流、缓存、重试、降级——你的老本行,一样不少地用得上。',
          anim(stage) {
            stage.reveal('s5', 'slide-r'); stage.reveal('n2', 'slide-l');
            J2A.fx.ding();
          },
        },
        {
          text: '再配上观测:token 用量、延迟、成本,全链路打点。到这一步,你已经是一个会做 AI 应用的 Java 工程师了。下一站,进深水区!',
          anim(stage) { stage.reveal('n1', 'slide-r'); J2A.fx.pop(); },
        },
      ],
    },
  ],
});
})();
