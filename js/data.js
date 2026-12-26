(function () {
  // T(id, 名称, 分类, 开发商, 定价 free|freemium|paid|open, 地区, 官网, 一句话简介, 核心功能用 | 分隔, 是否热门)
  var list = [];
  function T(id, name, cat, maker, price, region, url, desc, feats, hot) {
    list.push({ id: id, name: name, cat: cat, maker: maker, price: price, region: region, url: url, desc: desc, features: feats.split("|"), hot: !!hot, logo: "./assets/logos/" + id + ".png" });
  }

  // 大模型（llm-cn / llm-global）不再手工放置笼统单条，全部由 js/official-models.js 与实时官方 API 按具体版本号加载
  // AI 编程
  T("cursor", "Cursor", "coding", "Anysphere", "freemium", "海外", "https://cursor.com", "最流行的 AI 原生代码编辑器，基于 VS Code 深度改造。", "Agent 自主改代码|Tab 智能补全|多模型切换|项目规则 Rules", true);
  T("ghcopilot", "GitHub Copilot", "coding", "GitHub", "freemium", "海外", "https://github.com/features/copilot", "GitHub 官方 AI 编程助手，支持主流 IDE。", "代码补全|Copilot Chat|代码审查|Agent 模式");
  T("claudecode", "Claude Code", "coding", "Anthropic", "paid", "海外", "https://www.anthropic.com/claude-code", "终端里的 AI 编程代理，擅长大型仓库多文件修改。", "命令行 Agent|整仓理解|自动运行测试|支持 MCP 扩展", true);
  T("windsurf", "Windsurf", "coding", "Windsurf", "freemium", "海外", "https://windsurf.com", "主打 Cascade 智能体流程的 AI 编辑器。", "Cascade 智能体|上下文自动感知|多文件编辑|免费额度");
  T("cline", "Cline", "coding", "Cline", "open", "海外", "https://cline.bot", "开源 VS Code AI 编程插件，可接入任意模型 API。", "完全开源|自带 API Key|计划 / 执行双模式|MCP 市场");
  T("trae", "Trae", "coding", "字节跳动", "free", "国产", "https://www.trae.ai", "字节跳动推出的 AI 原生 IDE，国内可直接使用。", "Builder 模式|免费使用顶级模型|中文友好|多模态输入", true);
  T("lingma", "通义灵码", "coding", "阿里云", "free", "国产", "https://lingma.aliyun.com", "阿里云智能编码助手，支持 JetBrains 与 VS Code。", "代码补全|单元测试生成|代码解释|企业私有化部署");
  T("v0", "v0", "coding", "Vercel", "freemium", "海外", "https://v0.dev", "用自然语言生成 React 界面与完整应用。", "文字生成 UI|shadcn/ui 组件|一键部署 Vercel|截图转代码");
  T("bolt", "Bolt.new", "coding", "StackBlitz", "freemium", "海外", "https://bolt.new", "浏览器里直接生成、运行、部署全栈应用。", "在线全栈开发|WebContainer 运行|一键部署|多框架支持");

  // MCP Server
  T("context7", "Context7", "mcp", "Upstash", "free", "海外", "https://context7.com", "为 AI 实时提供最新版本的库文档，减少过时 API 幻觉。", "数千个库的最新文档|按版本检索|一行配置接入|支持 Cursor / Claude", true);
  T("playwright", "Playwright MCP", "mcp", "Microsoft", "open", "海外", "https://github.com/microsoft/playwright-mcp", "让 AI 操控浏览器：点击、填表、截图、调试网页。", "浏览器自动化|无障碍树定位|截图与录制|前端调试", true);
  T("supabase", "Supabase MCP", "mcp", "Supabase", "open", "海外", "https://supabase.com", "让 AI 直接管理 Supabase 数据库、表结构与迁移。", "SQL 查询|表结构管理|迁移生成|日志排查");
  T("figma", "Figma MCP", "mcp", "Figma", "freemium", "海外", "https://www.figma.com", "把 Figma 设计稿上下文提供给 AI，设计转代码更准确。", "读取设计稿|组件与变量映射|设计转代码|Code Connect");
  T("notion", "Notion MCP", "mcp", "Notion", "free", "海外", "https://www.notion.so", "让 AI 读取与编辑 Notion 页面和数据库。", "页面检索|数据库读写|会议纪要整理|知识库问答");
  T("smithery", "Smithery", "mcp", "Smithery", "free", "海外", "https://smithery.ai", "MCP Server 应用市场，一键搜索、安装和托管。", "数千个 MCP Server|一键安装命令|在线托管|评分与使用量");
  T("firecrawl", "Firecrawl", "mcp", "Mendable", "freemium", "海外", "https://www.firecrawl.dev", "把任意网站抓取为干净 Markdown，供 AI 使用。", "整站爬取|网页转 Markdown|结构化提取|MCP 接入");

  // 浏览器插件
  T("immersive", "沉浸式翻译", "browser", "沉浸式翻译", "freemium", "国产", "https://immersivetranslate.com", "口碑最好的双语对照网页翻译插件，支持 PDF 与视频字幕。", "双语对照网页|PDF 与 ePub 翻译|视频双语字幕|可接入自定义 API", true);
  T("sider", "Sider", "browser", "Sider", "freemium", "海外", "https://sider.ai", "浏览器侧边栏 AI 助手，多模型同屏对比。", "侧边栏对话|网页与视频总结|多模型对比|划词解释");
  T("monica", "Monica", "browser", "Monica", "freemium", "国产", "https://monica.im", "全能 AI 浏览器助手，集成对话、写作、翻译与搜索。", "网页总结|写作助手|AI 搜索|图片工具");
  T("glarity", "Glarity", "browser", "Glarity", "free", "海外", "https://glarity.app", "为 YouTube、搜索结果与网页生成 AI 摘要。", "视频字幕摘要|搜索结果增强|网页总结|开源免费");
  T("merlin", "Merlin", "browser", "Foyer", "freemium", "海外", "https://www.getmerlin.in", "在任意网页一键唤起 AI，支持邮件与社媒写作。", "快捷键唤起|邮件回复|社媒文案|网页问答");

  // 客户端与平台
  T("cherry", "Cherry Studio", "client", "Cherry AI", "open", "国产", "https://cherry-ai.com", "开源多模型桌面客户端，聚合国内外 API 与本地模型。", "多服务商聚合|本地知识库|MCP 管理|跨平台开源", true);
  T("ollama", "Ollama", "client", "Ollama", "open", "海外", "https://ollama.com", "一行命令在本地运行开源大模型。", "一键拉取模型|本地 API 服务|支持 DeepSeek / Qwen / Llama|跨平台", true);
  T("lmstudio", "LM Studio", "client", "LM Studio", "free", "海外", "https://lmstudio.ai", "图形界面的本地大模型运行工具。", "模型搜索下载|本地对话|OpenAI 兼容 API|GPU 加速");
  T("chatbox", "Chatbox", "client", "Chatbox", "freemium", "国产", "https://chatboxai.app", "简洁易用的 AI 客户端，支持全平台。", "多模型 API|全平台客户端|对话导出|提示词库");
  T("openrouter", "OpenRouter", "client", "OpenRouter", "freemium", "海外", "https://openrouter.ai", "统一 API 网关，一个 Key 调用数百个模型。", "数百个模型统一接口|价格与延迟对比|自动路由回退|按量计费");
  T("dify", "Dify", "client", "LangGenius", "open", "国产", "https://dify.ai", "开源 LLM 应用开发平台，可视化编排工作流与 RAG。", "可视化工作流|RAG 知识库|Agent 构建|私有化部署");
  T("coze", "扣子 Coze", "client", "字节跳动", "free", "国产", "https://www.coze.cn", "零代码搭建 AI 智能体并发布到多个平台。", "零代码 Bot 搭建|插件与工作流|发布到飞书 / 微信|丰富模板");
  T("n8n", "n8n", "client", "n8n", "open", "海外", "https://n8n.io", "开源工作流自动化平台，内置大量 AI 节点。", "可视化自动化|数百个集成|AI Agent 节点|可自托管");

  window.TOOLS = list;

  var now = Date.now(), M = 60000, H = 60 * M, D = 24 * H;
  function R(author, text, ago) { return { author: author, text: text, t: now - ago }; }

  window.INITIAL_POSTS = [
    { id: "t1", node: "review", tools: ["deepseek"], title: "DeepSeek API 用了一个月，开启缓存后成本只有原来的三分之一", author: "林舟", createdAt: now - 2 * H, likes: 86, views: 1530,
      body: "团队把日志摘要、SQL 解释、单测生成全部切到了 DeepSeek API。\n\n几点经验：\n1. system prompt 和工具定义放最前面且保持不变，缓存命中率很高；\n2. 简单任务用 chat 模型，复杂排错再上推理模型；\n3. 需要严格 JSON 时本地再做一次 schema 校验。\n\n大家高峰期有没有遇到过限流？",
      replies: [R("阿木", "缓存这个点太关键了，千万别把时间戳拼进 system prompt。", 80 * M), R("Kerry", "高峰期偶尔排队，我们做了 DeepSeek → 通义千问 的自动回退。", 40 * M)] },
    { id: "t2", node: "compare", tools: ["claude", "gemini"], title: "Claude 和 Gemini 做大仓库重构，体验差别有多大？", author: "陈默", createdAt: now - 5 * H, likes: 64, views: 1120,
      body: "同一个 3 万行的 TS + Python 仓库，跑了跨文件重构和接口同步：\n\n- Claude：改动克制，边界条件考虑周全，很少动无关文件；\n- Gemini：上下文大，把整个仓库和文档一次塞进去做分析很从容。\n\n现在我的流程是 Gemini 先出改造清单，Claude 再逐步落地。",
      replies: [R("Zero", "同款工作流，一个负责看全局，一个负责精准下刀。", 3 * H)] },
    { id: "t3", node: "plugin", tools: ["context7", "playwright", "cursor"], title: "MCP 不是挂得越多越好：我只留了这 4 个", author: "苏航", createdAt: now - 9 * H, likes: 132, views: 2380,
      body: "一开始挂了十几个 MCP，结果工具描述就吃掉上万 token，模型还经常选错工具。\n\n现在只保留：\n1. Context7 —— 查最新文档；\n2. Playwright MCP —— 改完页面自动截图检查；\n3. GitHub MCP —— 看 PR 和 CI；\n4. 一个只读数据库 MCP。\n\n其余按项目临时开启。",
      replies: [R("North", "按项目启用确实能明显提速。", 7 * H), R("小周", "求推荐靠谱的只读 Postgres MCP。", 4 * H)] },
    { id: "t4", node: "compare", tools: ["kimi", "qwen"], title: "Kimi vs 通义千问：50 页 PDF 财报解读实测", author: "白夜", createdAt: now - 1 * D, likes: 47, views: 860,
      body: "同一份带大量合并单元格的财报 PDF：\n\n- Kimi：连续追问细节时上下文衔接自然；\n- 通义千问：表格抽取稳定，而且有开源模型可以私有化部署。\n\n建议：让模型回答时标注原文页码，方便人工核对。",
      replies: [R("Ming", "标注页码 + 引用原句，核对效率高很多。", 20 * H)] },
    { id: "t5", node: "review", tools: ["cursor", "trae"], title: "Trae 免费版能替代 Cursor 吗？用了两周说说感受", author: "Ethan", createdAt: now - 1.4 * D, likes: 58, views: 990,
      body: "优点：国内直连、免费、中文交互友好，Builder 模式做小项目很快。\n不足：大仓库上下文理解和多文件修改的稳定性还是 Cursor 更好。\n\n个人项目和学习用 Trae 完全够，公司主力仍然是 Cursor。",
      replies: [R("Yuki", "同感，Trae 做原型非常快。", 1.2 * D)] },
    { id: "t6", node: "help", tools: ["immersive", "sider"], title: "求推荐：支持自定义 API Key 的网页翻译 / 总结插件", author: "阿泽", createdAt: now - 2 * D, likes: 21, views: 430,
      body: "平时看英文论文和 GitHub 比较多，不想再多订一份会员。想找能填自己 DeepSeek 或 OpenAI 兼容接口的插件，大家在用哪款？",
      replies: [R("林舟", "沉浸式翻译可以填自定义接口，配 DeepSeek 很便宜。", 1.8 * D), R("夏风", "Sider 的多模型对比也不错，不过高级功能要订阅。", 1.5 * D)] },
    { id: "t7", node: "share", tools: ["ollama", "cherry", "deepseek"], title: "Ollama + Cherry Studio 本地部署 DeepSeek 完整步骤", author: "Leo", createdAt: now - 3 * D, likes: 95, views: 1870,
      body: "1. 安装 Ollama，执行 ollama run deepseek-r1:14b；\n2. 安装 Cherry Studio，在模型服务里添加 Ollama，地址填 http://localhost:11434；\n3. 选择模型即可对话，还能挂本地知识库。\n\n16G 显存跑 14b 很流畅，8G 建议用 7b。",
      replies: [R("安然", "照着做一次成功，感谢！", 2.5 * D)] },
    { id: "t8", node: "review", tools: ["claudecode"], title: "Claude Code 在终端里改大项目，比 IDE 插件强在哪？", author: "陈默", createdAt: now - 4 * D, likes: 73, views: 1240,
      body: "最大的感受是它会自己跑测试、看报错、再修改，形成闭环。配合一份简短的项目说明文件，基本不需要手动贴上下文。缺点是费用不低，适合重度用户。",
      replies: [] },
    { id: "t9", node: "compare", tools: ["openai", "anthropic", "chatgpt", "claude"], title: "GPT-6.3 Astra vs Claude Opus 5.6 实际工程体验对比", author: "周岚", createdAt: now - 45 * M, likes: 112, views: 1840,
      body: "两边官方定价差距很明显（GPT-6.3 Astra $8/$40 per M，Claude Opus 5.6 $4/$20 per M），实测了跨文件架构修改和复杂前端交互：\n\n- Claude Opus 5.6 在长程编码代理与成本控制上非常均衡；\n- GPT-6.3 Astra 在多模态工程设计与原生音视频/文件输入场景更全面。\n\n大家主力写代码目前停在哪个版本？",
      replies: [R("林舟", "日常开发我会用 Sonnet 5.6 / DeepSeek V4.1 Flash 打底，啃硬骨头再切 Opus 5.6。", 20 * M)] },
    { id: "t10", node: "review", tools: ["google", "moonshotai", "gemini", "kimi"], title: "Gemini Helium 与 Kimi K3.2 Flash 百万上下文实测", author: "许诺", createdAt: now - 3 * H, likes: 59, views: 920,
      body: "两者官方上下文都是 1M 级别，但定价差了好几倍（Kimi K3.2 Flash $0.3/$1.2 per M，Gemini Helium $1.5/$7.5 per M）。\n\n拿 400 页技术手册做检索问答，Kimi K3.2 Flash 的中文归纳性价比很突出；Gemini Helium 在带图表与多模态文档的场景依然稳。",
      replies: [R("白夜", "纯文本中文长文我会优先 Kimi K3.2 Flash，省下来的额度够跑很多轮了。", 2 * H)] }
  ];
})();
