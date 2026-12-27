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

  window.INITIAL_POSTS = [];
})();
