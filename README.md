# 码上懂 AI · Java 工程师的全景 AI 动画课

一个**零依赖、零构建**的静态网站:用「有声手绘动画」的形式,沿 Java → AI 的转型路线,
分 5 章 16 集讲清 AI 的全部关键技术——从机器学习、注意力机制,到 RAG、Agent、Spring AI、
微调、量化与安全对齐。每个概念都用 Java 工程师熟悉的类比切入:

- Function Calling ≈ 定义接口
- 量化 ≈ 把 double 换成 byte
- 提示注入 ≈ SQL 注入的幽灵再世
- RAG ≈ 给模型外挂数据库
- LoRA ≈ 给基座模型打「低秩补丁」

## 快速开始

```bash
# 本地预览(自带 no-store 头,避免浏览器缓存旧 JS)
python tools/serve.py          # http://127.0.0.1:8642

# 或任意静态服务器
python -m http.server 8642
```

## 部署到 GitHub Pages

1. 把本目录推到一个 GitHub 仓库;
2. 仓库 **Settings → Pages → Source** 选择 `main` 分支(根目录);
3. 打开 `https://<用户名>.github.io/<仓库名>/` 即可。

不需要任何构建步骤、CI、Node 或包管理器——纯 HTML/CSS/JS,音频随仓库分发。

## 生成 / 重新生成旁白音频

旁白由 [Edge TTS](https://github.com/rany2/edge-tts)(免费、无需 key)本地生成:

```bash
pip install edge-tts
python tools/gen_audio.py all       # 生成全部剧集
python tools/gen_audio.py ep03      # 只生成某一集
python tools/gen_audio.py ep03 --list  # 只看旁白文本
```

产物:`audio/epNN/bKK.mp3`(每个 beat 一段)+ `manifest.json`(各段时长)。
站点在音频缺失时自动降级为「字幕 + 估时」静音模式,永远可用。

## 目录结构

```
├── index.html              # 唯一入口:hash 路由(#/ 首页、#/ep/NN 播放页)
├── css/                    # base / home / player / vocab(手绘组件样式)
├── js/
│   ├── catalog.js          # 5 章 16 集元数据 + localStorage 进度
│   ├── icons.js            # UI 手绘线性 SVG 图标库(J2A.icon)
│   ├── main.js             # 路由 + 首页课程路线图
│   ├── engine/
│   │   ├── stage.js        # SVG 舞台:显隐/入场动效/可暂停补间(含后台看门狗)
│   │   ├── timeline.js     # beat 调度:字幕/音频/动画三者同步,seek 场景重建
│   │   ├── audio.js        # 逐 beat MP3 播放,缺失时估时静音兜底
│   │   ├── player.js       # 播放器 UI:控制条/分段进度/结尾敲黑板卡
│   │   ├── vocab.js        # 手绘 SVG 组件库(便利贴/代码卡/箭头/吉祥物宝豆…)
│   │   └── fx.js           # WebAudio 合成音效(零音频文件)
│   └── episodes/ep01-16.js # 每集:scenes[] + beats[{text, anim}]
├── audio/epNN/             # 生成的旁白 MP3 + manifest.json
└── tools/
    ├── gen_audio.py        # Edge TTS 批量旁白生成
    └── serve.py            # 开发静态服务器(no-store)
```

## 课程大纲

| 站 | 章 | 集 |
|---|---|---|
| 1 | 地图与地基 | 01 转型全景图 · 02 机器学习与梯度下降 · 03 神经网络与反向传播 |
| 2 | 读懂大模型 | 04 词嵌入 · 05 Transformer 与注意力 · 06 大模型是怎样炼成的 · 07 token、温度与幻觉 |
| 3 | 应用开发主战场 | 08 提示工程 · 09 RAG 与向量库 · 10 Agent/FC/MCP · 11 Spring AI 与 LangChain4j |
| 4 | 进阶深水区 | 12 微调与 LoRA · 13 本地部署与量化 · 14 多模态 |
| 5 | 工程与远方 | 15 评测与可观测 · 16 安全、对齐与行动清单 |

## 新增一集

1. 在 `js/catalog.js` 的 `episodes` 里登记元数据;
2. 新建 `js/episodes/epNN.js`,按既有格式写 `scenes → beats`(旁白 `text` 必须是对象第一个键,
   动画用 `stage.reveal / draw / tween / after` 编排);
3. 在 `index.html` 追加一行 `<script>`;
4. `python tools/gen_audio.py epNN` 生成旁白。

## 已知取舍

- 旁白时长以音频实际结束为准(manifest 仅用于显示),音画按 beat 粒度对齐;
- 后台标签页会暂停 CSS 动画,但 JS 计时有看门狗兜底,切回即恢复;
- 桌面 Chrome / Edge 体验最佳;Safari 未做专门适配。
