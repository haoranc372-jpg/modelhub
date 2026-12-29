/* 模界 ModelHub — 国内外生图与视频生成大模型目录（真实公开数据与已核验 Hugging Face 仓库，不含已停服版本） */
window.MEDIA_MODELS = [
  /* ===== 生图大模型（12 款：国产 5 + 海外 7） ===== */
  {
    id: "qwen-image", modelId: "Qwen/Qwen-Image", name: "Qwen-Image",
    cat: "media-image", mediaType: "image", region: "国产", maker: "阿里云通义", vendorKey: "qwen",
    logo: "./assets/logos-svg/qwen.svg", isOpenWeight: true, hfId: "Qwen/Qwen-Image", created: 1754110687,
    resolution: "最高 2K", duration: "多画幅", nativeAudio: false,
    pricingText: "开源自托管 / 百炼 API", arch: "20B MMDiT", license: "Apache 2.0",
    capabilities: ["中文文字渲染", "复杂排版", "多画幅高清", "开源权重"],
    desc: "阿里通义开源的 20B 视觉生成基座，中文长文本理解与海报文字渲染表现突出，支持 Apache 2.0 协议商用部署。",
    url: "https://huggingface.co/Qwen/Qwen-Image", docsUrl: "https://huggingface.co/Qwen/Qwen-Image", verifiedAt: "2026-12-29"
  },
  {
    id: "hunyuan-image-3", modelId: "tencent/HunyuanImage-3.0", name: "HunyuanImage 3.0",
    cat: "media-image", mediaType: "image", region: "国产", maker: "腾讯混元", vendorKey: "tencent",
    logo: "./assets/logos-svg/yuanbao.svg", isOpenWeight: true, hfId: "tencent/HunyuanImage-3.0", created: 1758781708,
    resolution: "高清多画幅", duration: "多画幅", nativeAudio: false,
    pricingText: "开源自托管 / 腾讯云 API", arch: "80B MoE（约 13B 激活）", license: "Tencent Hunyuan 开源协议",
    capabilities: ["原生多模态自回归", "复杂指令推理", "中文语义精准", "开源权重"],
    desc: "腾讯混元开源的 80B MoE 原生多模态生图模型（每 Token 约激活 13B），擅长复杂语义对齐与精细光影还原。",
    url: "https://huggingface.co/tencent/HunyuanImage-3.0", docsUrl: "https://huggingface.co/tencent/HunyuanImage-3.0", verifiedAt: "2026-12-29"
  },
  {
    id: "seedream-4", modelId: "bytedance/seedream-4.0", name: "即梦 Seedream 4.0",
    cat: "media-image", mediaType: "image", region: "国产", maker: "字节跳动 Seed", vendorKey: "bytedance-seed",
    logo: "./assets/logos-svg/doubao.svg", isOpenWeight: false, hfId: null, created: 1757376000,
    resolution: "最高 4K", duration: "多画幅", nativeAudio: false,
    pricingText: "火山引擎 API / 即梦积分", arch: "商业闭源多模态生成", license: "商业闭源 API",
    capabilities: ["最高 4K 出图", "中文海报排版", "多图参考编辑", "火山引擎 API"],
    desc: "字节跳动即梦与火山引擎推出的新一代生图与编辑模型，支持高分辨率直出、精准中文文字与多元素布局控制。",
    url: "https://jimeng.jianying.com", docsUrl: "https://seed.bytedance.com", verifiedAt: "2026-12-29"
  },
  {
    id: "kolors-kuaishou", modelId: "Kwai-Kolors/Kolors", name: "可图 Kolors",
    cat: "media-image", mediaType: "image", region: "国产", maker: "快手", vendorKey: "kuaishou",
    logo: "./assets/logos/kolors.png", isOpenWeight: true, hfId: "Kwai-Kolors/Kolors", created: 1717567603,
    resolution: "1024×1024", duration: "多画幅", nativeAudio: false,
    pricingText: "开源免费自托管", arch: "Latent Diffusion + ChatGLM 编码器", license: "Apache 2.0 / 商用需遵循官网协议",
    capabilities: ["中文提示词精准", "东方审美优化", "人像光影自然", "开源权重"],
    desc: "快手开源的中文生图模型，基于 ChatGLM 双语文本编码器，在中文语义理解与东方人像质感上表现稳定。",
    url: "https://kolors.kuaishou.com", docsUrl: "https://huggingface.co/Kwai-Kolors/Kolors", verifiedAt: "2026-12-29"
  },
  {
    id: "wan-image-22", modelId: "alibaba/wan-image-2.2", name: "通义万相 2.2 生图",
    cat: "media-image", mediaType: "image", region: "国产", maker: "阿里云通义", vendorKey: "qwen",
    logo: "./assets/logos-svg/qwen.svg", isOpenWeight: false, hfId: null, created: 1753315200,
    resolution: "最高 2K", duration: "多画幅", nativeAudio: false,
    pricingText: "阿里云百炼按张计费", arch: "商业闭源视觉基座", license: "商业闭源 API",
    capabilities: ["电商与商业视觉", "中文指令精准", "风格一致性", "百炼 API"],
    desc: "阿里云通义万相商业生图版本，面向电商产品图、广告海报与设计素材场景，支持百炼平台稳定调用。",
    url: "https://tongyi.aliyun.com/wanxiang/", docsUrl: "https://help.aliyun.com/zh/model-studio/", verifiedAt: "2026-12-29"
  },
  {
    id: "qwen-image-edit", modelId: "Qwen/Qwen-Image-Edit", name: "Qwen-Image-Edit",
    cat: "media-image", mediaType: "image", region: "国产", maker: "阿里云通义", vendorKey: "qwen",
    logo: "./assets/logos-svg/qwen.svg", isOpenWeight: true, hfId: "Qwen/Qwen-Image-Edit", created: 1755419521,
    resolution: "最高 2K", duration: "多画幅", nativeAudio: false,
    pricingText: "开源自托管 / 百炼 API", arch: "20B 语义+外观双路编辑 DiT", license: "Apache 2.0",
    capabilities: ["精确文字改字", "语义与外观编辑", "中英文双语", "开源权重"],
    desc: "阿里通义开源的图像编辑分支模型，支持中英文海报原位改字、对象替换与风格迁移，Apache 2.0 可商用。",
    url: "https://huggingface.co/Qwen/Qwen-Image-Edit", docsUrl: "https://huggingface.co/Qwen/Qwen-Image-Edit", verifiedAt: "2026-12-29"
  },
  {
    id: "cogview-4-6b", modelId: "zai-org/CogView4-6B", name: "智谱 CogView4-6B",
    cat: "media-image", mediaType: "image", region: "国产", maker: "智谱 AI", vendorKey: "z-ai",
    logo: "./assets/logos-svg/zhipu.svg", isOpenWeight: true, hfId: "zai-org/CogView4-6B", created: 1740998398,
    resolution: "512–2048 任意比例", duration: "任意画幅", nativeAudio: false,
    pricingText: "开源免费自托管 / 智谱 API", arch: "6B DiT + GLM-4 编码器", license: "Apache 2.0",
    capabilities: ["任意分辨率生成", "原生汉字渲染", "GLM-4 文本编码", "开源权重"],
    desc: "智谱开源的 6B 生图模型，采用 GLM-4 双语编码器，原生支持中文字体渲染与任意画幅分辨率直出。",
    url: "https://huggingface.co/zai-org/CogView4-6B", docsUrl: "https://huggingface.co/zai-org/CogView4-6B", verifiedAt: "2026-12-29"
  },
  {
    id: "minimax-image-01", modelId: "minimax/image-01", name: "MiniMax Image-01",
    cat: "media-image", mediaType: "image", region: "国产", maker: "MiniMax 稀宇科技", vendorKey: "minimax",
    logo: "./assets/logos-svg/hailuo.svg", isOpenWeight: false, hfId: null, created: 1741564800,
    resolution: "最高 2K", duration: "多画幅", nativeAudio: false,
    pricingText: "MiniMax 开放平台按张计费", arch: "商业闭源生图模型", license: "商业闭源 API",
    capabilities: ["写实人像质感", "角色参考保持", "中文语义准确", "开放平台 API"],
    desc: "MiniMax 推出的商业生图模型，主打高性价比写实画面、细腻人像质感与参考主体一致性生成。",
    url: "https://hailuoai.video", docsUrl: "https://platform.minimaxi.com", verifiedAt: "2026-12-29"
  },
  {
    id: "flux-2-dev", modelId: "black-forest-labs/FLUX.2-dev", name: "FLUX.2 [dev]",
    cat: "media-image", mediaType: "image", region: "海外", maker: "Black Forest Labs", vendorKey: "bfl",
    logo: "./assets/logos/flux.png", isOpenWeight: true, hfId: "black-forest-labs/FLUX.2-dev", created: 1763824028,
    resolution: "最高 2K+", duration: "多画幅", nativeAudio: false,
    pricingText: "开源自托管 / Pro API", arch: "32B Rectified Flow Transformer", license: "FLUX Non-Commercial（商用需授权）",
    capabilities: ["32B 旗舰画质", "多参考图编辑", "文字与手部细节", "开源权重"],
    desc: "Black Forest Labs 发布的 32B 新一代开源生图基座，写实纹理、复杂光影与多参考图像编辑能力均属第一梯队。",
    url: "https://bfl.ai", docsUrl: "https://huggingface.co/black-forest-labs/FLUX.2-dev", verifiedAt: "2026-12-29"
  },
  {
    id: "flux-1-kontext", modelId: "black-forest-labs/FLUX.1-Kontext-dev", name: "FLUX.1 Kontext",
    cat: "media-image", mediaType: "image", region: "海外", maker: "Black Forest Labs", vendorKey: "bfl",
    logo: "./assets/logos/flux.png", isOpenWeight: true, hfId: "black-forest-labs/FLUX.1-Kontext-dev", created: 1748471023,
    resolution: "多比例高清", duration: "多画幅", nativeAudio: false,
    pricingText: "dev 开源 / Pro ~$0.04/张", arch: "12B Flow Matching 上下文编辑", license: "FLUX Non-Commercial / API",
    capabilities: ["上下文图像编辑", "角色一致性保持", "免蒙版局改", "开源权重"],
    desc: "主打指令式图像编辑的上下文生成模型，支持无需复杂蒙版即可完成换装、改背景与保持主体一致的连续编辑。",
    url: "https://bfl.ai", docsUrl: "https://huggingface.co/black-forest-labs/FLUX.1-Kontext-dev", verifiedAt: "2026-12-29"
  },
  {
    id: "google-imagen-4", modelId: "google/imagen-4", name: "Imagen 4",
    cat: "media-image", mediaType: "image", region: "海外", maker: "Google DeepMind", vendorKey: "google",
    logo: "./assets/logos-svg/gemini.svg", isOpenWeight: false, hfId: null, created: 1747699200,
    resolution: "最高 2K", duration: "5 种常用画幅", nativeAudio: false,
    pricingText: "Vertex / Gemini API ~$0.04/张", arch: "商业闭源（含 SynthID 水印）", license: "商业闭源 API",
    capabilities: ["2K 超清输出", "英文文字排版", "SynthID 数字水印", "Gemini / Vertex API"],
    desc: "Google DeepMind 旗舰文生图模型，提供 Fast / Standard / Ultra 档位，写实材质、英文排版与安全水印完善。",
    url: "https://deepmind.google/models/imagen/", docsUrl: "https://ai.google.dev/gemini-api/docs/imagen", verifiedAt: "2026-12-29"
  },
  {
    id: "midjourney-v7", modelId: "midjourney/v7", name: "Midjourney v7",
    cat: "media-image", mediaType: "image", region: "海外", maker: "Midjourney", vendorKey: "midjourney",
    logo: "./assets/logos/midjourney.png", isOpenWeight: false, hfId: null, created: 1743724800,
    resolution: "高清 / 2× 放大", duration: "自定义画幅", nativeAudio: false,
    pricingText: "订阅制 $10–$60/月", arch: "商业闭源审美模型", license: "商业订阅服务",
    capabilities: ["顶级审美质感", "Omni Reference 一致性", "Draft 快速草图", "风格个性微调"],
    desc: "艺术审美与光影氛围公认标杆，v7 引入 Omni Reference 角色参考、Draft 草图模式及更自然的文字与手部细节。",
    url: "https://www.midjourney.com", docsUrl: "https://docs.midjourney.com", verifiedAt: "2026-12-29"
  },
  {
    id: "ideogram-3", modelId: "ideogram/v3", name: "Ideogram 3.0",
    cat: "media-image", mediaType: "image", region: "海外", maker: "Ideogram", vendorKey: "ideogram",
    logo: "./assets/logos/ideogram.png", isOpenWeight: false, hfId: null, created: 1742947200,
    resolution: "高清海报/Logo", duration: "多画幅", nativeAudio: false,
    pricingText: "API ~$0.06–$0.09/张", arch: "商业闭源排版生图", license: "商业闭源 API",
    capabilities: ["英文排版标杆", "Logo 与海报设计", "参考图风格控制", "商业 API"],
    desc: "专精排版文字渲染与商业平面设计的生图模型，适合海报、品牌 Logo、社媒封面与多行英文文字合成。",
    url: "https://ideogram.ai", docsUrl: "https://developer.ideogram.ai", verifiedAt: "2026-12-29"
  },
  {
    id: "recraft-v3", modelId: "recraft/v3", name: "Recraft V3",
    cat: "media-image", mediaType: "image", region: "海外", maker: "Recraft", vendorKey: "recraft",
    logo: "./assets/logos/recraft.png", isOpenWeight: false, hfId: null, created: 1730246400,
    resolution: "位图 + 原生 SVG", duration: "多画幅", nativeAudio: false,
    pricingText: "API ~$0.04/张（矢量略高）", arch: "商业闭源矢量/位图引擎", license: "商业闭源 API",
    capabilities: ["原生 SVG 矢量输出", "品牌色盘精确控制", "成套图标插画", "商业设计友好"],
    desc: "面向品牌设计师的专业生成引擎，支持直出可编辑 SVG 矢量图形、精确品牌色板与风格统一的插画套图。",
    url: "https://www.recraft.ai", docsUrl: "https://www.recraft.ai/docs", verifiedAt: "2026-12-29"
  },
  {
    id: "sd-35-large", modelId: "stabilityai/stable-diffusion-3.5-large", name: "Stable Diffusion 3.5 Large",
    cat: "media-image", mediaType: "image", region: "海外", maker: "Stability AI", vendorKey: "stability",
    logo: "./assets/logos/stability.png", isOpenWeight: true, hfId: "stabilityai/stable-diffusion-3.5-large", created: 1729582197,
    resolution: "1024×1024+", duration: "多画幅", nativeAudio: false,
    pricingText: "开源社区许可免费自托管", arch: "8.1B MMDiT", license: "Stability Community License",
    capabilities: ["ComfyUI 生态成熟", "ControlNet 精控", "LoRA 易于微调", "开源权重"],
    desc: "Stability AI 开源的 8.1B 多模态扩散模型，拥有成熟的 ComfyUI、ControlNet 与社区微调生态。",
    url: "https://stability.ai", docsUrl: "https://huggingface.co/stabilityai/stable-diffusion-3.5-large", verifiedAt: "2026-12-29"
  },
  {
    id: "openai-gpt-image", modelId: "openai/gpt-image", name: "OpenAI GPT Image",
    cat: "media-image", mediaType: "image", region: "海外", maker: "OpenAI", vendorKey: "openai",
    logo: "./assets/logos-svg/chatgpt.svg", isOpenWeight: false, hfId: null, created: 1761868800,
    resolution: "1024×1024 / 1536×1024", duration: "多画幅 + 透明底", nativeAudio: false,
    pricingText: "OpenAI API 按画质/Token 计费", arch: "原生多模态自回归视觉生成", license: "商业闭源 API",
    capabilities: ["多轮对话改图", "精准文字排版", "透明背景输出", "OpenAI 官方 API"],
    desc: "OpenAI 原生多模态生图与编辑系列（初代 gpt-image-1 已迭代至新一代版本），擅长复杂指令遵循与图文排版。",
    url: "https://openai.com", docsUrl: "https://platform.openai.com/docs/guides/image-generation", verifiedAt: "2026-12-29"
  },
  {
    id: "google-nano-banana", modelId: "google/gemini-flash-image", name: "Gemini Flash Image (Nano Banana)",
    cat: "media-image", mediaType: "image", region: "海外", maker: "Google DeepMind", vendorKey: "google",
    logo: "./assets/logos-svg/gemini.svg", isOpenWeight: false, hfId: null, created: 1764547200,
    resolution: "高清 + 透明图层", duration: "多画幅", nativeAudio: false,
    pricingText: "Gemini API / AI Studio 按量计费", arch: "Gemini 原生多模态生图与编辑", license: "商业闭源 API",
    capabilities: ["高速局部编辑", "角色一致性保持", "透明图层分解", "AI Studio API"],
    desc: "Google Gemini 生态高速多模态生图与编辑系列（Nano Banana），支持自然语言精细改图、联网语境与透明图层。",
    url: "https://aistudio.google.com", docsUrl: "https://ai.google.dev/gemini-api/docs/image-generation", verifiedAt: "2026-12-29"
  },
  {
    id: "xai-grok-imagine", modelId: "x-ai/grok-imagine", name: "xAI Grok Imagine",
    cat: "media-image", mediaType: "image", region: "海外", maker: "xAI", vendorKey: "x-ai",
    logo: "./assets/logos-svg/grok.svg", isOpenWeight: false, hfId: null, created: 1754870400,
    resolution: "高清多画幅", duration: "多画幅", nativeAudio: false,
    pricingText: "xAI API / X 订阅", arch: "商业闭源自回归图像生成", license: "商业闭源 API",
    capabilities: ["实时热点语境", "写实光影风格", "高速出图", "xAI API"],
    desc: "xAI 集成于 Grok 生态的原生视觉生成模型，结合实时信息语境与写实渲染风格，提供 API 与订阅调用。",
    url: "https://x.ai", docsUrl: "https://docs.x.ai", verifiedAt: "2026-12-29"
  },
  /* ===== 视频生成大模型（13 款：国产 9 + 海外 4） ===== */
  {
    id: "kling-2-6", modelId: "kuaishou/kling-2.6", name: "可灵 Kling 2.6",
    cat: "media-video", mediaType: "video", region: "国产", maker: "快手可灵", vendorKey: "kuaishou",
    logo: "./assets/logos/kling.png", isOpenWeight: false, hfId: null, created: 1764720000,
    resolution: "720p / 1080p", duration: "5s / 10s", nativeAudio: true,
    pricingText: "官网积分 / 可灵 API 按秒计费", arch: "3D 时空注意力商业闭源架构", license: "商业闭源 API",
    capabilities: ["文生 / 图生视频", "原生音画同步", "物理运动自然", "首尾帧控制"],
    desc: "快手可灵主力视频生成版本，运动物理规律稳定、运镜自然，并支持原生音画同步与商业 API 接入。",
    url: "https://klingai.com", docsUrl: "https://klingai.com", verifiedAt: "2026-12-29"
  },
  {
    id: "kling-3-0", modelId: "kuaishou/kling-3.0", name: "可灵 Kling 3.0",
    cat: "media-video", mediaType: "video", region: "国产", maker: "快手可灵", vendorKey: "kuaishou",
    logo: "./assets/logos/kling.png", isOpenWeight: false, hfId: null, created: 1775001600,
    resolution: "1080p", duration: "多镜头 10s–15s", nativeAudio: true,
    pricingText: "官网积分 / 可灵 API 按秒计费", arch: "新一代多镜头时空注意力架构", license: "商业闭源 API",
    capabilities: ["多镜头叙事", "原生口型与音效", "高动态物理仿真", "商业 API"],
    desc: "快手可灵新一代旗舰视频模型，强化多镜头连贯叙事、复杂物理交互与原生音画口型同步。",
    url: "https://klingai.com", docsUrl: "https://klingai.com", verifiedAt: "2026-12-29"
  },
  {
    id: "seedance-2", modelId: "bytedance/seedance-2.0", name: "即梦 Seedance 2.0",
    cat: "media-video", mediaType: "video", region: "国产", maker: "字节跳动 Seed", vendorKey: "bytedance-seed",
    logo: "./assets/logos-svg/doubao.svg", isOpenWeight: false, hfId: null, created: 1770681600,
    resolution: "720p / 1080p", duration: "最高 15s", nativeAudio: true,
    pricingText: "火山引擎 API / 即梦积分", arch: "文图音视频统一多模态联合生成", license: "商业闭源 API",
    capabilities: ["最高 15s 叙事", "原生立体声音频", "多源参考一致", "火山引擎 API"],
    desc: "字节跳动 Seed 团队统一多模态视频生成模型，支持文/图/音/视频联合参考与原生音画同步输出。",
    url: "https://jimeng.jianying.com", docsUrl: "https://seed.bytedance.com", verifiedAt: "2026-12-29"
  },
  {
    id: "wan-2-2-t2v", modelId: "Wan-AI/Wan2.2-T2V-A14B", name: "通义万相 Wan 2.2 (A14B)",
    cat: "media-video", mediaType: "video", region: "国产", maker: "阿里云通义", vendorKey: "qwen",
    logo: "./assets/logos-svg/qwen.svg", isOpenWeight: true, hfId: "Wan-AI/Wan2.2-T2V-A14B", created: 1753369635,
    resolution: "480p / 720p", duration: "5s", nativeAudio: false,
    pricingText: "开源免费自托管 / 百炼 API", arch: "27B MoE（14B 激活）双专家 DiT", license: "Apache 2.0",
    capabilities: ["文生视频 MoE", "Apache 2.0 商用", "ComfyUI 原生节点", "开源权重"],
    desc: "阿里通义开源的新一代 MoE 文生视频大模型（总参 27B / 激活 14B），兼顾电影级光影质感与推理效率。",
    url: "https://tongyi.aliyun.com/wanxiang/", docsUrl: "https://huggingface.co/Wan-AI/Wan2.2-T2V-A14B", verifiedAt: "2026-12-29"
  },
  {
    id: "wan-2-2-i2v", modelId: "Wan-AI/Wan2.2-I2V-A14B", name: "通义万相 Wan 2.2 I2V (A14B)",
    cat: "media-video", mediaType: "video", region: "国产", maker: "阿里云通义", vendorKey: "qwen",
    logo: "./assets/logos-svg/qwen.svg", isOpenWeight: true, hfId: "Wan-AI/Wan2.2-I2V-A14B", created: 1753343475,
    resolution: "480p / 720p", duration: "5s", nativeAudio: false,
    pricingText: "开源免费自托管 / 百炼 API", arch: "27B MoE（14B 激活）图生视频 DiT", license: "Apache 2.0",
    capabilities: ["图生视频 MoE", "首帧高保真", "Apache 2.0 商用", "开源权重"],
    desc: "通义万相 Wan 2.2 专攻图生视频的开源分支，首帧结构保持与镜头动态衔接出色，适合本地工作流部署。",
    url: "https://tongyi.aliyun.com/wanxiang/", docsUrl: "https://huggingface.co/Wan-AI/Wan2.2-I2V-A14B", verifiedAt: "2026-12-29"
  },
  {
    id: "hunyuan-video-15", modelId: "tencent/HunyuanVideo-1.5", name: "混元视频 HunyuanVideo 1.5",
    cat: "media-video", mediaType: "video", region: "国产", maker: "腾讯混元", vendorKey: "tencent",
    logo: "./assets/logos-svg/yuanbao.svg", isOpenWeight: true, hfId: "tencent/HunyuanVideo-1.5", created: 1763447814,
    resolution: "480p / 720p", duration: "5s", nativeAudio: false,
    pricingText: "开源自托管 / 腾讯云 API", arch: "轻量化开源视频生成 DiT", license: "Tencent Hunyuan 开源协议",
    capabilities: ["文生 / 图生视频", "轻量化部署", "中文提示词友好", "开源权重"],
    desc: "腾讯混元迭代升级的开源视频模型，进一步优化显存占用与运动流畅度，便于个人及团队微调部署。",
    url: "https://huggingface.co/tencent/HunyuanVideo-1.5", docsUrl: "https://huggingface.co/tencent/HunyuanVideo-1.5", verifiedAt: "2026-12-29"
  },
  {
    id: "hailuo-2-3", modelId: "minimax/hailuo-2.3", name: "海螺 MiniMax Hailuo 2.3",
    cat: "media-video", mediaType: "video", region: "国产", maker: "MiniMax 稀宇科技", vendorKey: "minimax",
    logo: "./assets/logos-svg/hailuo.svg", isOpenWeight: false, hfId: null, created: 1761609600,
    resolution: "768p / 1080p", duration: "6s / 10s", nativeAudio: false,
    pricingText: "海螺积分 / MiniMax API 按条计费", arch: "商业闭源视频大模型", license: "商业闭源 API",
    capabilities: ["人物表情细腻", "物理动作流畅", "生成速度快", "开放平台 API"],
    desc: "MiniMax 海螺视频主力版本，以细腻的人物神态、大幅度自然动作与较快的出片速度受到创作者青睐。",
    url: "https://hailuoai.video", docsUrl: "https://platform.minimaxi.com", verifiedAt: "2026-12-29"
  },
  {
    id: "vidu-q2", modelId: "shengshu/vidu-q2", name: "Vidu Q2",
    cat: "media-video", mediaType: "video", region: "国产", maker: "生数科技", vendorKey: "vidu",
    logo: "./assets/logos/vidu.png", isOpenWeight: false, hfId: null, created: 1758672000,
    resolution: "720p / 1080p", duration: "4s / 8s", nativeAudio: true,
    pricingText: "官网积分 / Vidu API 按秒计费", arch: "多模态 U-ViT 商业闭源", license: "商业闭源 API",
    capabilities: ["多主体参考一致", "二次元 / 漫剧强项", "原生音效同步", "开放平台 API"],
    desc: "生数科技与清华团队打造的 Vidu Q2，多主体参考图一致性与动漫叙事表现突出，适合短剧与动画创作。",
    url: "https://www.vidu.cn", docsUrl: "https://platform.vidu.cn", verifiedAt: "2026-12-29"
  },
  {
    id: "pixverse-v5", modelId: "pixverse/v5", name: "PixVerse V5",
    cat: "media-video", mediaType: "video", region: "国产", maker: "爱诗科技", vendorKey: "pixverse",
    logo: "./assets/logos/pixverse.png", isOpenWeight: false, hfId: null, created: 1756166400,
    resolution: "720p / 1080p", duration: "5s / 8s", nativeAudio: true,
    pricingText: "官网积分 / PixVerse API", arch: "商业闭源高帧率视频架构", license: "商业闭源 API",
    capabilities: ["运镜参数精控", "特效模板丰富", "原生音频生成", "高性价比出片"],
    desc: "爱诗科技 PixVerse 第五代视频模型，海内外口碑俱佳，支持精细镜头轨迹控制与丰富的社媒创意特效。",
    url: "https://pixverse.ai", docsUrl: "https://platform.pixverse.ai", verifiedAt: "2026-12-29"
  },
  {
    id: "cogvideox-15-5b", modelId: "THUDM/CogVideoX1.5-5B", name: "智谱 CogVideoX 1.5-5B",
    cat: "media-video", mediaType: "video", region: "国产", maker: "智谱 AI", vendorKey: "z-ai",
    logo: "./assets/logos-svg/zhipu.svg", isOpenWeight: true, hfId: "THUDM/CogVideoX1.5-5B", created: 1730554764,
    resolution: "最高 768×1360", duration: "5s / 10s", nativeAudio: false,
    pricingText: "开源免费自托管", arch: "5B 3D 因果 VAE + Expert Transformer", license: "CogVideoX Open License",
    capabilities: ["10 秒长镜头", "消费卡可量化跑", "Diffusers 原生支持", "开源权重"],
    desc: "智谱开源的 5B 参数视频模型，支持 10 秒较长时长与任意比例分辨率，是单卡本地实验的经典基座。",
    url: "https://huggingface.co/THUDM/CogVideoX1.5-5B", docsUrl: "https://huggingface.co/THUDM/CogVideoX1.5-5B", verifiedAt: "2026-12-29"
  },
  {
    id: "skyreels-v2", modelId: "Skywork/SkyReels-V2-DF-14B-540P", name: "昆仑万维 SkyReels-V2 (14B)",
    cat: "media-video", mediaType: "video", region: "国产", maker: "昆仑万维 Skywork", vendorKey: "skywork",
    logo: "", isOpenWeight: true, hfId: "Skywork/SkyReels-V2-DF-14B-540P", created: 1744982440,
    resolution: "540p / 720p", duration: "支持长镜头续写", nativeAudio: false,
    pricingText: "开源免费自托管", arch: "14B Diffusion Forcing 无限长视频架构", license: "Skywork Open License",
    capabilities: ["长镜头无限续写", "影视分镜适配", "Diffusion Forcing", "开源权重"],
    desc: "昆仑万维开源的 14B 长视频生成模型，采用 Diffusion Forcing 机制，支持稳定连贯的长镜头视频续写。",
    url: "https://huggingface.co/Skywork/SkyReels-V2-DF-14B-540P", docsUrl: "https://huggingface.co/Skywork/SkyReels-V2-DF-14B-540P", verifiedAt: "2026-12-29"
  },
  {
    id: "google-veo-3-1", modelId: "google/veo-3.1", name: "Google Veo 3.1",
    cat: "media-video", mediaType: "video", region: "海外", maker: "Google DeepMind", vendorKey: "google",
    logo: "./assets/logos-svg/gemini.svg", isOpenWeight: false, hfId: null, created: 1760486400,
    resolution: "720p / 1080p", duration: "5s / 8s", nativeAudio: true,
    pricingText: "Standard ~$0.40/s · Fast ~$0.15/s", arch: "商业闭源音画联合视频模型", license: "商业闭源 API",
    capabilities: ["原生对白与音效", "1080p 电影质感", "竖屏 9:16 支持", "Vertex / Gemini API"],
    desc: "Google DeepMind 旗舰视频模型，原生支持环境音与人物对白同步生成，提供高画质 Standard 与低价 Fast 档位。",
    url: "https://deepmind.google/models/veo/", docsUrl: "https://ai.google.dev/gemini-api/docs/video", verifiedAt: "2026-12-29"
  },
  {
    id: "runway-gen4", modelId: "runway/gen-4-turbo", name: "Runway Gen-4 / Turbo",
    cat: "media-video", mediaType: "video", region: "海外", maker: "Runway", vendorKey: "runway",
    logo: "./assets/logos/runway.png", isOpenWeight: false, hfId: null, created: 1743379200,
    resolution: "720p / 1080p", duration: "5s / 10s", nativeAudio: false,
    pricingText: "Turbo I2V API ~$0.05/s · 官网订阅", arch: "商业闭源跨镜头一致架构", license: "商业闭源 API / 订阅",
    capabilities: ["跨镜头角色一致", "影视级运镜控制", "Turbo 低价 I2V API", "专业后期套件"],
    desc: "影视创作者常用平台 Runway 第四代模型，跨镜头角色与场景一致性突出，Turbo 图生视频 API 成本亲民。",
    url: "https://runwayml.com", docsUrl: "https://docs.dev.runwayml.com", verifiedAt: "2026-12-29"
  },
  {
    id: "runway-gen-4-5", modelId: "runway/gen-4.5", name: "Runway Gen-4.5",
    cat: "media-video", mediaType: "video", region: "海外", maker: "Runway", vendorKey: "runway",
    logo: "./assets/logos/runway.png", isOpenWeight: false, hfId: null, created: 1767225600,
    resolution: "720p / 1080p", duration: "5s / 10s", nativeAudio: false,
    pricingText: "Runway 订阅 / 官方 API", arch: "新一代影视级高一致视频架构", license: "商业闭源 API / 订阅",
    capabilities: ["强角色一致性", "精确镜头运控", "运动笔刷控制", "专业影视制作"],
    desc: "Runway 主力影视视频生成版本，强化跨镜头角色一致、精确摄像机轨迹与局部运动控制。",
    url: "https://runwayml.com", docsUrl: "https://docs.dev.runwayml.com", verifiedAt: "2026-12-29"
  },
  {
    id: "pika-2-2", modelId: "pika/v2.2", name: "Pika 2.2",
    cat: "media-video", mediaType: "video", region: "海外", maker: "Pika Labs", vendorKey: "pika",
    logo: "./assets/logos/pika.png", isOpenWeight: false, hfId: null, created: 1740700800,
    resolution: "720p / 1080p", duration: "5s / 10s", nativeAudio: false,
    pricingText: "Pika 积分订阅 / API", arch: "商业闭源轻量特效视频模型", license: "商业闭源 API",
    capabilities: ["Pikaffects 创意特效", "首尾帧转场", "1080p 输出", "轻快高性价比"],
    desc: "Pika Labs 轻量高性价比视频模型，主打创意特效动画、平滑首尾帧转场与短视频快速成片。",
    url: "https://pika.art", docsUrl: "https://pika.art", verifiedAt: "2026-12-29"
  },
  {
    id: "grok-imagine-video", modelId: "x-ai/grok-imagine-video", name: "xAI Grok Imagine Video",
    cat: "media-video", mediaType: "video", region: "海外", maker: "xAI", vendorKey: "x-ai",
    logo: "./assets/logos-svg/grok.svg", isOpenWeight: false, hfId: null, created: 1772323200,
    resolution: "720p / 1080p", duration: "5s–10s", nativeAudio: true,
    pricingText: "xAI API / Grok 订阅", arch: "商业闭源音画联合视频架构", license: "商业闭源 API",
    capabilities: ["原生音画生成", "文生 / 图生视频", "实时语境结合", "xAI API"],
    desc: "xAI 推出的音画一体视频生成模型，支持文/图生视频与原生音效合成，集成于 Grok 平台与 API。",
    url: "https://x.ai", docsUrl: "https://docs.x.ai", verifiedAt: "2026-12-29"
  },
  {
    id: "luma-ray-2", modelId: "luma/ray-2", name: "Luma Ray 2",
    cat: "media-video", mediaType: "video", region: "海外", maker: "Luma AI", vendorKey: "luma",
    logo: "./assets/logos/luma.png", isOpenWeight: false, hfId: null, created: 1736899200,
    resolution: "720p / 1080p", duration: "5s / 9s", nativeAudio: false,
    pricingText: "AWS Bedrock / Dream Machine 积分", arch: "大规模时空扩散 Transformer", license: "商业闭源 API",
    capabilities: ["丝滑运镜过渡", "关键帧精准衔接", "21:9 电影画幅", "AWS Bedrock 可用"],
    desc: "Luma AI 大规模时空视频模型，擅长流畅自然的长镜运动与光影衔接，已接入 AWS Bedrock 企业托管。",
    url: "https://lumalabs.ai/ray", docsUrl: "https://docs.lumalabs.ai", verifiedAt: "2026-12-29"
  },
  {
    id: "ltx-video", modelId: "Lightricks/LTX-Video", name: "LTX-Video",
    cat: "media-video", mediaType: "video", region: "海外", maker: "Lightricks", vendorKey: "lightricks",
    logo: "", isOpenWeight: true, hfId: "Lightricks/LTX-Video", created: 1730378160,
    resolution: "768×512 / 720p", duration: "5s（实时级高速）", nativeAudio: false,
    pricingText: "开源免费自托管", arch: "实时级高速开源 DiT 视频模型", license: "Apache 2.0 / LTX Open License",
    capabilities: ["推理速度极快", "低显存友好", "ComfyUI 热门生态", "开源权重"],
    desc: "Hugging Face 下载量领先的开源高速视频模型，单张消费级显卡即可快速出片，适合实时预览与批量工作流。",
    url: "https://huggingface.co/Lightricks/LTX-Video", docsUrl: "https://huggingface.co/Lightricks/LTX-Video", verifiedAt: "2026-12-29"
  }
];
