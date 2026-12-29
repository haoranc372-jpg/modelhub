# 模界 ModelHub · 国内外 AI 大模型讨论与版本索引

![模界 ModelHub](./assets/brand/modelhub-og.png)

> **在线访问**：[https://haoranc372-jpg.github.io/modelhub/](https://haoranc372-jpg.github.io/modelhub/)

面向中文开发者的国内外 AI 大模型工程工作台与轻社区。采用 **GitHub Dark** 暗色克制界面，聚焦真实在售版本参数、定价核验、同屏对比、真实用户多维评分与实用 MCP 插件索引。

---

## 核心栏目与直达入口

- **模型库（[`#/models`](https://haoranc372-jpg.github.io/modelhub/#/models)）** —— 严格收束为三大互不重叠分类：
  - **语言模型**（`#/models?view=llm`）：同步自 OpenRouter 公开目录，覆盖 DeepSeek、通义千问 Qwen、Kimi、智谱 GLM、MiniMax、腾讯混元、豆包 Seed、OpenAI GPT、Claude、Gemini、Llama、Mistral、Grok 等 **72 个在售版本**，支持「仅看近期」与开源/闭源筛选。
  - **生图模型**（[`#/models?view=image`](https://haoranc372-jpg.github.io/modelhub/#/models?view=image)）：收录 **18 款国内外核验版本**（国产 8 + 海外 10），包括 Qwen-Image、Qwen-Image-Edit、HunyuanImage 3.0、即梦 Seedream 4.0、可图 Kolors、智谱 CogView4-6B、MiniMax Image-01、OpenAI GPT Image、Gemini Flash Image (Nano Banana)、xAI Grok Imagine、FLUX.2 [dev]、FLUX.1 Kontext、Imagen 4、Midjourney v7、Ideogram 3.0、Recraft V3、Stable Diffusion 3.5 Large。
  - **视频模型**（[`#/models?view=video`](https://haoranc372-jpg.github.io/modelhub/#/models?view=video)）：收录 **18 款国内外核验版本**（国产 11 + 海外 7），包括可灵 Kling 3.0 / 2.6、即梦 Seedance 2.0、通义万相 Wan 2.2 T2V / I2V (A14B)、混元视频 HunyuanVideo 1.5、海螺 MiniMax Hailuo 2.3、Vidu Q2、PixVerse V5、智谱 CogVideoX 1.5-5B、昆仑万维 SkyReels-V2 (14B)、Google Veo 3.1、Runway Gen-4.5 / Gen-4 Turbo、Pika 2.2、xAI Grok Imagine Video、Luma Ray 2、LTX-Video。
  - **版本对比**（[`#/compare`](https://haoranc372-jpg.github.io/modelhub/#/compare)）：支持语言 / 生图 / 视频三类模型同屏对比（最多 3 款），一键复制 Markdown 或导出 CSV。
- **国模之光（[`#/cn-light`](https://haoranc372-jpg.github.io/modelhub/#/cn-light)）**：覆盖 **56 款国产模型**（37 语言 + 19 生图/视频），由登录用户按 `代码 / 中文 / 长文档 / Agent / 性价比` 多维评分并展示 5 星分布与低样本提示，排行榜前 3 名授予金银铜牌徽章。
- **实时聊天广场（[`#/chat`](https://haoranc372-jpg.github.io/modelhub/#/chat)）**：接入 Supabase，支持 GitHub / Google OAuth 登录，多频道实时讨论、嵌入模型与插件卡片、引用回复、表情回应与站内举报弹窗。
- **插件开源（[`#/plugins`](https://haoranc372-jpg.github.io/modelhub/#/plugins)）**：与模型库严格分离，仅聚焦 AI 编程、MCP Server（含一键 JSON 配置）、浏览器插件、客户端与 GitHub 高星开源项目。
- **教程索引（[`#/videos`](https://haoranc372-jpg.github.io/modelhub/#/videos)）**：人工核验收录的 B站公开教程原站直达链接与内容介绍（零搬运、不嵌入播放器），支持任意 AI 关键词实时生成 B站 / YouTube / GitHub 检索直达链接。
- **版权与合规（[`#/legal`](https://haoranc372-jpg.github.io/modelhub/#/legal)）**：完整知识产权说明、免责声明、社区红线规范与 24 小时侵权下架通道。

---

## 数据同步与自动保鲜

- 仓库内置 **GitHub Actions 每 30 分钟自动同步工作流**（`.github/workflows/daily-sync.yml`），自动聚合大厂与掌舵人动态、同步 OpenRouter 模型目录、GitHub 开源项目并核验 Hugging Face 上全部 **14 款开源生图/视频模型仓库**存活状态，同时刷新 `sitemap.xml`。
- 前端 `live-sync.js` 采用分级缓存 TTL（OpenRouter 10 分钟 / GitHub Search 45 分钟），避免触发 API 限流，并在国内无法直连海外接口时自动平滑回退到仓库最新静态快照。

---

## 反馈与联系

- **数据勘误 / 侵权下架 / 商务合作**：`haoranc372@gmail.com`（核实后 24 小时内处理）
- **Issue 反馈**：[GitHub Issues](https://github.com/haoranc372-jpg/modelhub/issues)
