window.SITE_CONFIG = {
  siteName: "模界",
  // 工具分类（顺序即首页展示顺序）
  categories: [
    { id: "llm-cn", name: "国产大模型", icon: "M12 3l8 4.5v9L12 21l-8-4.5v-9z" },
    { id: "llm-global", name: "海外大模型", icon: "M12 3a9 9 0 100 18 9 9 0 000-18zm-9 9h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" },
    { id: "coding", name: "AI 编程", icon: "M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14" },
    { id: "mcp", name: "MCP Server", icon: "M9 3v4M15 3v4M7 7h10v4a5 5 0 01-10 0zM12 16v5" },
    { id: "browser", name: "浏览器插件", icon: "M4 5h16v14H4zM4 9h16M8 7h.01" },
    { id: "client", name: "客户端与平台", icon: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" },
    { id: "image", name: "AI 绘图", icon: "M4 5h16v14H4zM8.5 10a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM20 15l-5-5-6 6-2-2-3 3" },
    { id: "video", name: "AI 视频", icon: "M3 6h13v12H3zM16 10l5-3v10l-5-3z" },
    { id: "audio", name: "AI 语音与音乐", icon: "M9 18V5l12-2v13M9 18a3 3 0 11-6 0 3 3 0 016 0zm12-2a3 3 0 11-6 0 3 3 0 016 0z" }
  ],
  // 讨论区节点
  nodes: [
    { id: "all", name: "全部" },
    { id: "review", name: "实测体验" },
    { id: "compare", name: "模型对比" },
    { id: "future", name: "未来趋势" },
    { id: "plugin", name: "插件与 MCP" },
    { id: "help", name: "求助问答" },
    { id: "share", name: "资源分享" }
  ],
  hotWords: ["DeepSeek", "Claude", "Midjourney", "可灵", "即梦", "Suno", "Cursor", "MCP"],

  // 广告位：image 填图片地址即显示图片广告；html 可直接粘贴 AdSense 等代码（优先级最高）
  ads: {
    enabled: true,
    homeBanners: [
      {
        title: "在这里展示你的 AI 产品",
        desc: "精选赞助位 · 位于核心模型与创作工具分区之间 · 支持图片 / AdSense",
        cta: "投放咨询",
        url: "#/ads",
        monogram: "01",
        accent: "#d6d3d1",
        art: "./assets/sponsor-visual.jpg",
        image: "",
        html: ""
      },
      {
        title: "API 路由 · 算力云 · 课程推广位",
        desc: "暗色玻璃态原生融合，精准触达开发者与 AI 重度用户",
        cta: "了解方案",
        url: "#/ads",
        monogram: "02",
        accent: "#a1a1aa",
        art: "",
        image: "",
        html: ""
      }
    ],
    // 首页工具网格中的原生广告卡片（插入在第一个分类的第 N 个位置）
    gridCard: { enabled: true, position: 4, name: "你的工具名称", desc: "原生卡片广告位，与工具卡片同材质对齐展示，点击率更高。", url: "#/ads", logoText: "荐", logoBg: "#27272a" },
    // 首页 Bento 右栏与详情页 / 讨论区右侧广告
    sidebar: {
      enabled: true,
      title: "侧边栏精选赞助位",
      desc: "覆盖首页快捷栏、全部官方模型版本与工具详情页、以及社区讨论区，推荐 300×250。",
      cta: "投放咨询",
      url: "#/ads",
      monogram: "合",
      accent: "#a1a1aa",
      image: "",
      html: ""
    },
    contact: "haoranc372@gmail.com"
  },
  // 全网真实评论区（基于 GitHub Discussions / Giscus，免费免后端）
  comments: {
    enabled: true,
    repo: "haoranc372-jpg/modelhub",
    repoId: "R_kgDOWipJrA",
    category: "General",
    categoryId: "DIC_kwDOWipJrM4DObPa",
    theme: "transparent_dark",
    lang: "zh-CN",
    discussionsUrl: "https://github.com/haoranc372-jpg/modelhub/discussions"
  },
  // 聊天广场频道定义
  chatChannels: [
    { id: "general", name: "综合闲聊广场", desc: "国内外大模型日常交流、体验吐槽与动态速报" },
    { id: "cn-models", name: "国模实测与打分", desc: "DeepSeek、千问、Kimi、智谱、MiniMax、混元等国产模型实战对比" },
    { id: "global-models", name: "海外模型讨论", desc: "GPT、Claude、Gemini、Llama、Mistral、Grok 等版本实测" },
    { id: "coding-mcp", name: "编程与 MCP 互助", desc: "Cursor、Claude Code、MCP Server 接入排坑与配置分享" },
    { id: "prompts", name: "提示词与工作流", desc: "高效 Prompt 模板、Agent 编排与省钱调用技巧" }
  ],
  // 已连接 Supabase 云端项目（启用全网真实 GitHub / Google 登录、实时跨用户聊天与「国模之光」共享评分）
  supabase: {
    url: "https://znmcgdtxwlgnyaorpyff.supabase.co",
    anonKey: "sb_publishable_rRAhhFY3GKgpIiv8xFhpWg_7i8Wh7sD"
  }
};
