(function () {
  var list = window.TOOLS || [];
  function T(id, name, cat, maker, price, region, url, desc, feats, hot) {
    list.push({ id: id, name: name, cat: cat, maker: maker, price: price, region: region, url: url, desc: desc, features: feats.split("|"), hot: !!hot, logo: "./assets/logos/" + id + ".png" });
  }

  // AI 绘图 (11)
  T("midjourney", "Midjourney", "image", "Midjourney", "paid", "海外", "https://www.midjourney.com", "审美与光影质感公认顶级的 AI 绘图平台，支持网页端创作。", "顶级艺术质感|风格与角色一致性|局部重绘与扩图|网页端画板", true);
  T("jimeng", "即梦", "image", "字节跳动", "freemium", "国产", "https://jimeng.jianying.com", "字节跳动出品的 AI 绘图与视频创作平台，中文理解极佳。", "中文海报文字渲染|智能画布编辑|图片转视频|免费每日积分", true);
  T("flux", "FLUX", "image", "Black Forest Labs", "open", "海外", "https://bfl.ai", "开源与商用双线发力的新一代生图模型，写实与文字极强。", "开源权重可本地跑|极佳手部与文字细节|多尺寸比例支持|丰富 LoRA 生态");
  T("ideogram", "Ideogram", "image", "Ideogram", "freemium", "海外", "https://ideogram.ai", "专精排版文字渲染的 AI 绘图工具，适合海报和 Logo。", "英文海报排版准确|Logo 与贴纸设计|画布重绘|多种预设风格");
  T("leonardo", "Leonardo AI", "image", "Leonardo", "freemium", "海外", "https://leonardo.ai", "面向游戏美术与设计师的一站式 AI 图像工作台。", "游戏资产生成|实时画布草图|模型微调|透明背景输出");
  T("recraft", "Recraft", "image", "Recraft", "freemium", "海外", "https://www.recraft.ai", "支持矢量 SVG 与成套品牌视觉规范的设计型生图工具。", "原生 SVG 矢量图|品牌色系一致|图标与插画成套生成|商业设计友好");
  T("liblib", "LiblibAI", "image", "哩布哩布", "freemium", "国产", "https://www.liblib.art", "国内最大的 AI 绘画模型与工作流社区，在线可跑 Flux/SD。", "海量中文 LoRA 模型|在线 ComfyUI 工作流|电商与摄影模板|国内直连");
  T("civitai", "Civitai", "image", "Civitai", "freemium", "海外", "https://civitai.com", "全球最大的开源生图模型与 LoRA 分享社区。", "海量 SD/Flux 模型|参数与提示词参考|云端快速出图|活跃创作者社区");
  T("stability", "Stable Diffusion", "image", "Stability AI", "open", "海外", "https://stability.ai", "最具代表性的开源图像生成基座，插件生态无比丰富。", "完全开源可本地部署|ControlNet 精确控制|插件与节点生态强大|隐私离线安全");
  T("lovart", "Lovart", "image", "Lovart", "freemium", "海外", "https://www.lovart.ai", "面向设计全流程的 AI 设计 Agent，自动拆解视觉需求。", "对话式设计画布|品牌全套物料生成|图层可编辑|灵感延伸");
  T("kolors", "可图 Kolors", "image", "快手", "open", "国产", "https://kolors.kuaishou.com", "快手开源的中文生图模型，人像光影和中文语义表现突出。", "中文提示词精准|开源可部署|东方审美优化|人像质感自然");

  // AI 视频 (9)
  T("kling", "可灵 AI", "video", "快手", "freemium", "国产", "https://klingai.com", "快手出品的国产顶尖 AI 视频生成平台，物理运动自然。", "文生视频与图生视频|首尾帧精准控制|大师运镜与口型同步|中文场景出色", true);
  T("sora", "Sora", "video", "OpenAI", "paid", "海外", "https://sora.com", "OpenAI 推出的 AI 视频生成模型，支持分镜故事板编辑。", "电影级画面质感|Storyboard 分镜控制|Remix 视频重混|风格预设");
  T("runway", "Runway", "video", "Runway", "freemium", "海外", "https://runwayml.com", "老牌专业 AI 视频创作平台，影视级运镜与后期工具齐全。", "Gen-4 高一致性视频|运动笔刷控制|绿幕抠像与修复|团队协作");
  T("pika", "Pika", "video", "Pika Labs", "freemium", "海外", "https://pika.art", "主打创意特效与轻量化短视频生成的 AI 视频工具。", "Pikaffects 创意特效|局部修改|音效自动匹配|上手门槛低");
  T("vidu", "Vidu", "video", "生数科技", "freemium", "国产", "https://www.vidu.cn", "生数科技与清华团队打造的国产视频模型，多主体一致性强。", "多主体参考图生视频|动漫与二次元出色|生成速度快|国内直连");
  T("luma", "Luma Dream Machine", "video", "Luma AI", "freemium", "海外", "https://lumalabs.ai", "擅长流畅运镜与光影过渡的 AI 视频生成工具。", "镜头语言丰富|关键帧衔接自然|图生视频高保真|3D 场景理解");
  T("pixverse", "PixVerse", "video", "爱诗科技", "freemium", "国产", "https://pixverse.ai", "海外口碑极佳的国产 AI 视频应用，特效模板更新快。", "爆款视频特效模板|4K 高清输出|角色一致性|多端同步");
  T("heygen", "HeyGen", "video", "HeyGen", "freemium", "海外", "https://www.heygen.com", "数字人口播与跨语种视频翻译领域的标杆工具。", "高拟真数字人|视频翻译与口型匹配|批量生成营销视频|克隆专属形象");
  T("wan", "通义万相", "video", "阿里云", "open", "国产", "https://tongyi.aliyun.com", "阿里开源的 Wan 视频与图像生成大模型，画质和性价比兼顾。", "开源视频模型权重|文生与图生视频|中文指令理解好|阿里云 API");

  // AI 语音与音乐 (7)
  T("elevenlabs", "ElevenLabs", "audio", "ElevenLabs", "freemium", "海外", "https://elevenlabs.io", "拟真度最高的 AI 语音合成、克隆与配音平台。", "超自然情感配音|多语种声音克隆|实时对话语音 API|音效生成");
  T("suno", "Suno", "audio", "Suno", "freemium", "海外", "https://suno.com", "现象级 AI 音乐生成工具，输入歌词或想法即可成曲。", "词曲编唱一体生成|覆盖流行/摇滚/说唱|中文歌表现不错|分段续写", true);
  T("udio", "Udio", "audio", "Udio", "freemium", "海外", "https://www.udio.com", "音质细腻、编曲层次感极佳的 AI 音乐创作平台。", "高保真音频输出|精细段落重绘|风格控制灵活|支持导出分轨");
  T("fishaudio", "Fish Audio", "audio", "Fish Audio", "open", "国产", "https://fish.audio", "开源高自然度中文 TTS 与声音克隆平台，社区音色丰富。", "开源权重可本地部署|中文韵律自然|零样本声音克隆|推理速度快");
  T("minimaxaudio", "MiniMax 语音", "audio", "MiniMax", "freemium", "国产", "https://www.minimax.io", "中文情感表达与播客对谈场景极具优势的语音大模型。", "多情绪自然表达|长文本播客合成|声音复刻|高并发低延迟 API");
  T("notebooklm", "NotebookLM", "audio", "Google", "free", "海外", "https://notebooklm.google.com", "Google 出品的 AI 笔记与播客生成工具，基于上传资料零幻觉问答。", "一键生成双人播客|严格基于资料引用|思维导图总结|完全免费");
  T("whisper", "Whisper", "audio", "OpenAI", "open", "海外", "https://openai.com", "全球应用最广的开源语音识别转文字模型，多语言极稳。", "完全开源离线运行|多语种高准确率|自动时间戳字幕|社区加速版本多");

  // 扩充编程 / MCP / 客户端 (6)
  T("augment", "Augment Code", "coding", "Augment", "freemium", "海外", "https://www.augmentcode.com", "主打超大型代码库上下文引擎的 AI 编程助手。", "百万行代码检索|精准跨文件重构|IDE 插件无缝接入|团队知识记忆");
  T("roocode", "Roo Code", "coding", "Roo Code", "open", "海外", "https://roocode.com", "Cline 衍生热门开源 VS Code 插件，多角色协作模式强大。", "完全开源|自定义模式切换|自带 API Key|深度支持 MCP");
  T("linearmcp", "Linear MCP", "mcp", "Linear", "free", "海外", "https://linear.app", "让 AI 直接读取与更新 Linear 任务、项目和周期。", "检索 Issue 与项目|自动创建/更新任务|同步开发进度|官方维护");
  T("bravemcp", "Brave Search MCP", "mcp", "Brave", "freemium", "海外", "https://brave.com", "为 Claude/Cursor 提供干净无广告的实时联网搜索能力。", "实时网页检索|本地新闻搜索|隐私友好|免费 API 额度");
  T("postgresmcp", "Postgres MCP", "mcp", "PostgreSQL", "open", "海外", "https://www.postgresql.org", "连接 PostgreSQL 数据库执行只读分析、查看表结构与索引。", "表结构自动发现|只读 SQL 安全查询|慢查询诊断|开源免费");
  T("openwebui", "Open WebUI", "client", "Open WebUI", "open", "海外", "https://openwebui.com", "颜值与功能兼备的开源自托管 AI 对话前端，支持 Ollama。", "Docker 一键部署|类似 ChatGPT 体验|内置 RAG 与插件|多用户权限");

  // 实用高频插件与官方核心 MCP (8)
  T("filesystemmcp", "Filesystem MCP", "mcp", "Model Context Protocol", "open", "海外", "https://github.com/modelcontextprotocol/servers", "官方本地文件读写 MCP，授权指定目录给 Claude/Cursor 安全读写。", "官方参考实现|目录白名单安全控制|批量搜索与读写|零配置 npx 启动");
  T("fetchmcp", "Fetch MCP", "mcp", "Model Context Protocol", "open", "海外", "https://github.com/modelcontextprotocol/servers", "官方网页抓取转 Markdown 插件，让 AI 直接读懂文档与博客。", "网页正文自动提取|转为干净 Markdown|支持分段读取|官方维护");
  T("memorymcp", "Memory MCP", "mcp", "Model Context Protocol", "open", "海外", "https://github.com/modelcontextprotocol/servers", "官方持久化知识图谱记忆 MCP，跨会话记住你的项目偏好与事实。", "本地知识图谱存储|实体关系检索|跨对话记忆|开源离线可用");
  T("sequentialmcp", "Sequential Thinking MCP", "mcp", "Model Context Protocol", "open", "海外", "https://github.com/modelcontextprotocol/servers", "官方分步推理思考链 MCP，帮助模型拆解复杂规划与排错任务。", "动态拆解问题步骤|支持回溯修正|提升复杂任务稳定性|官方维护");
  T("obsidianai", "Obsidian Copilot", "browser", "Obsidian 社区", "open", "海外", "https://github.com/logancyang/obsidian-copilot", "Obsidian 最常用的开源 AI 问答与笔记助手，支持自定义 API Key。", "本地笔记库问答|支持 DeepSeek/Ollama/Claude|笔记总结与续写|社区活跃");
  T("raycastai", "Raycast AI", "client", "Raycast", "freemium", "海外", "https://www.raycast.com", "macOS 效率启动器内置 AI，支持快捷键划词改写与丰富扩展商店。", "全局快捷键唤起|AI 扩展与插件市场|多模型切换|日常效率神器");
  T("zoteroai", "Zotero GPT / Aria", "browser", "Zotero 社区", "open", "海外", "https://www.zotero.org", "科研党必备 Zotero 文献阅读插件，在 PDF 旁直接总结论文和问答。", "论文 PDF 边读边问|支持自定义 OpenAI 接口|引用摘录整理|开源免费");
  T("potapp", "Pot 划词翻译", "client", "Pot-App", "open", "国产", "https://pot-app.com", "开源跨平台划词翻译与 OCR 软件，内置多家大模型接口接入。", "划词/截图翻译|离线与大模型双引擎|Win/macOS/Linux|完全开源");
  T("reactbits", "React Bits", "coding", "David Haz", "open", "海外", "https://reactbits.dev", "高质感开源动效 UI 组件库，收录百余款聚光卡片、流光文字、星轨边框与着色器背景。", "110+ 高质感交互动效组件|支持 JS / TS 与 CSS / Tailwind|一键复制源码或 CLI 安装|极光/丝绸/光束等背景特效", true);
  (function (arr) { var rb = arr[arr.length - 1]; if (rb && rb.id === "reactbits") rb.logo = "./assets/logos-svg/reactbits.svg"; })(list);
})();

(function () {
  var EVERYDAY = [
    "immersive", "sider", "monica", "cherry", "ollama", "lmstudio", "chatbox",
    "cursor", "trae", "cline", "lingma", "ghcopilot", "claudecode",
    "context7", "playwright", "filesystemmcp", "fetchmcp", "memorymcp", "sequentialmcp",
    "obsidianai", "raycastai", "zoteroai", "potapp", "reactbits", "dify", "n8n", "openwebui"
  ];
  var MCP = {
    context7: { mcpServers: { context7: { command: "npx", args: ["-y", "@upstash/context7-mcp"] } } },
    playwright: { mcpServers: { playwright: { command: "npx", args: ["@playwright/mcp@latest"] } } },
    filesystemmcp: { mcpServers: { filesystem: { command: "npx", args: ["-y", "@modelcontextprotocol/server-filesystem", "<YOUR_ALLOWED_DIR>"] } } },
    fetchmcp: { mcpServers: { fetch: { command: "uvx", args: ["mcp-server-fetch"] } } },
    memorymcp: { mcpServers: { memory: { command: "npx", args: ["-y", "@modelcontextprotocol/server-memory"] } } },
    sequentialmcp: { mcpServers: { "sequential-thinking": { command: "npx", args: ["-y", "@modelcontextprotocol/server-sequential-thinking"] } } },
    supabase: { mcpServers: { supabase: { command: "npx", args: ["-y", "@supabase/mcp-server-supabase@latest", "--access-token", "<YOUR_SUPABASE_TOKEN>"] } } },
    figma: { mcpServers: { figma: { command: "npx", args: ["-y", "figma-developer-mcp", "--figma-api-key=<YOUR_FIGMA_KEY>", "--stdio"] } } },
    notion: { mcpServers: { notion: { command: "npx", args: ["-y", "@notionhq/notion-mcp-server"], env: { OPENAPI_MCP_HEADERS: "{\"Authorization\": \"Bearer <NOTION_TOKEN>\", \"Notion-Version\": \"2022-06-28\"}" } } } },
    smithery: { mcpServers: { smithery_example: { command: "npx", args: ["-y", "@smithery/cli@latest", "run", "<author/server-name>"] } } },
    firecrawl: { mcpServers: { firecrawl: { command: "npx", args: ["-y", "firecrawl-mcp"], env: { FIRECRAWL_API_KEY: "<YOUR_FIRECRAWL_KEY>" } } } },
    linearmcp: { mcpServers: { linear: { command: "npx", args: ["-y", "mcp-remote", "https://mcp.linear.app/sse"] } } },
    bravemcp: { mcpServers: { "brave-search": { command: "npx", args: ["-y", "@modelcontextprotocol/server-brave-search"], env: { BRAVE_API_KEY: "<YOUR_BRAVE_API_KEY>" } } } },
    postgresmcp: { mcpServers: { postgres: { command: "npx", args: ["-y", "@modelcontextprotocol/server-postgres", "postgresql://user:pass@localhost:5432/dbname"] } } }
  };
  (window.TOOLS || []).forEach(function (t) {
    if (MCP[t.id]) t.mcpConfig = MCP[t.id];
    if (EVERYDAY.indexOf(t.id) !== -1) t.everyday = true;
  });
})();
