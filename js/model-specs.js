// 仅录入公开可核查的训练算力披露与已官方公布的参数/架构信息；未公开项一律如实标注，绝不猜测。
window.MODEL_SPECS = {
  vendors: {
    google: { chip: "Google 自研 Cloud TPU", chipStatus: "公开披露", chipNote: "Google 长期公开基于自研 TPU 集群训练 Gemini 系列；具体单版本 TPU 代次与卡数通常未逐版披露。" },
    "meta-llama": { chip: "Meta 自建 NVIDIA H100 集群", chipStatus: "公开披露", chipNote: "Meta 在 Llama 3/4 技术报告中公开使用自建 NVIDIA H100 集群训练。" },
    meta: { chip: "Meta 自建 GPU 算力集群", chipStatus: "部分披露", chipNote: "Muse 系列单版本训练芯片型号与卡数暂未公开技术报告确认。" },
    openai: { chip: "NVIDIA GPU 集群（Azure / Oracle）", chipStatus: "部分披露", chipNote: "公开基础设施合作为 Microsoft Azure 与 Oracle 云 GPU 集群；单版本具体卡型号、卡数与训练时长未公开。" },
    anthropic: { chip: "多云算力：AWS Trainium / Google TPU / NVIDIA GPU", chipStatus: "部分披露", chipNote: "Anthropic 公开披露采用多云混合算力训练；各单一版本具体芯片配比未公开。" },
    "x-ai": { chip: "xAI Colossus NVIDIA GPU 超算集群", chipStatus: "部分披露", chipNote: "xAI 公开建设 Colossus NVIDIA GPU 集群用于 Grok 训练；单个在售版本实际占用卡数未公开。" },
    deepseek: { chip: "前代 V3/R1 论文公开 NVIDIA H800 集群", chipStatus: "部分披露", chipNote: "DeepSeek 在 V3/R1 技术论文中披露使用 H800 集群训练；后续版本具体训练芯片请以官方对应技术报告为准。" },
    baidu: { chip: "百度百舸智算平台（昆仑芯 + GPU 混合）", chipStatus: "部分披露", chipNote: "百度公开披露自研昆仑芯与 GPU 混合算力底座；单版本具体芯片配比未公开。" },
    qwen: { chip: "阿里云智算集群（官方未披露单版本芯片细节）", chipStatus: "未公开细节", chipNote: "通义千问各单版本具体训练芯片型号、卡数与算力时长官方未公开。" },
    tencent: { chip: "腾讯云智算集群（官方未披露单版本芯片细节）", chipStatus: "未公开细节", chipNote: "混元各单版本具体训练芯片型号、卡数与训练时长官方未公开。" },
    "bytedance-seed": { chip: "字节跳动火山引擎智算集群（未公开单版本细节）", chipStatus: "未公开细节", chipNote: "Seed/豆包单版本具体训练芯片型号、卡数与算力配比官方未公开。" },
    moonshotai: { chip: "官方未公开披露具体训练芯片与卡数", chipStatus: "未公开", chipNote: "Kimi 系列具体训练硬件型号、集群规模与算力时长未对外公布。" },
    "z-ai": { chip: "官方未公开披露具体训练芯片与卡数", chipStatus: "未公开", chipNote: "智谱 GLM 各版本具体训练硬件型号与卡数未逐版披露。" },
    minimax: { chip: "官方未公开披露具体训练芯片与卡数", chipStatus: "未公开", chipNote: "MiniMax 各版本具体训练芯片型号与集群规模未对外公布。" },
    stepfun: { chip: "官方未公开披露具体训练芯片与卡数", chipStatus: "未公开", chipNote: "阶跃星辰单版本具体训练芯片型号与卡数未公开披露。" },
    mistralai: { chip: "官方未公开披露单版本训练芯片与卡数", chipStatus: "未公开", chipNote: "Mistral AI 商业与闭源版本未逐版公开训练硬件明细。" },
    perplexity: { chip: "官方未公开披露具体训练芯片与卡数", chipStatus: "未公开", chipNote: "Sonar 搜索增强模型未对外披露底层训练硬件型号与规模。" },
    amazon: { chip: "AWS Trainium / 自研与云算力（单版本未披露）", chipStatus: "部分披露", chipNote: "Amazon 拥有 AWS Trainium 自研 AI 芯片；单版本实际训练配比未逐版公布。" },
    nvidia: { chip: "NVIDIA 自有 GPU 超算集群", chipStatus: "公开披露", chipNote: "NVIDIA 自研模型依托内部 GPU 超算训练；单版本具体卡数以模型卡为准。" }
  },
  models: {
    "meta-llama/llama-4-maverick": { arch: "MoE 多模态（17B 激活 / 128 专家）", chip: "Meta NVIDIA H100 集群（公开）", license: "Llama 4 Community License", positioning: "Meta 开源权重图文多模态旗舰版本，面向高质量对话、视觉理解与高性价比自部署。" },
    "meta-llama/llama-4-scout": { arch: "MoE 多模态（17B 激活 / 16 专家）", license: "Llama 4 Community License", positioning: "轻量级长上下文开源多模态版本，侧重单卡/小集群部署与长文档理解。" },
    "meta-llama/llama-3.3-70b-instruct": { arch: "Dense 70B 参数", license: "Llama 3.3 Community License", positioning: "经典 70B 稠密指令微调开源标杆，生态工具链与量化方案最为成熟。" },
    "meta-llama/llama-3.1-70b-instruct": { arch: "Dense 70B 参数", license: "Llama 3.1 Community License", positioning: "广泛用于微调与企业私有化基座的 70B 稠密开源版本。" },
    "meta-llama/llama-3.2-3b-instruct": { arch: "Dense 3B 参数", license: "Llama 3.2 Community License", positioning: "端侧与边缘设备友好的超轻量 3B 文本模型，适合低延迟本地摘要与分类。" },
    "deepseek/deepseek-v3.2": { arch: "MoE + 稀疏注意力机制", chip: "官方技术报告标注参考 H800 系列（请以对应报告为准）", license: "MIT / 开源权重", positioning: "低成本高推理效率的开源权重主力版本，适合高并发 API、代码补全与私有化二次开发。" },
    "qwen/qwen4-35b-a3b": { arch: "MoE（约 35B 总参 / 3B 激活，见 Model ID）", positioning: "主打低激活成本与高吞吐的轻量 MoE 版本，适合高速对话、工具调用与本地部署。" },
    "tencent/hy4.1-flash": { arch: "MoE 开源权重（12B 激活参数，OpenRouter 简介披露）", positioning: "腾讯混元轻量多模态推理版本，兼顾响应速度与 1M 长上下文分析。" },
    "tencent/hy-mt2-1.8b": { arch: "1.8B 参数专项翻译模型", positioning: "超轻量术语表驱动与风格化机器翻译专项模型，适合端侧或高吞吐多语种场景。" },
    "tencent/hy-mt2-30b-a3b": { arch: "MoE（30B 总参 / 3B 激活）专项翻译模型", positioning: "面向上下文感知、术语一致与多语种本地化的高速翻译专项模型。" },
    "baidu/ernie-5.5-flash-preview": { arch: "280B 总参数（OpenRouter 简介披露）", positioning: "文心预览级 Flash 版本，主打高吞吐中文任务与通用推理。" },
    "stepfun/step-3.7-flash": { arch: "MoE（约 11B 激活参数，OpenRouter 简介披露）", positioning: "阶跃星辰高速轻量推理版本，面向低延迟对话与日常高频调用。" },
    "mistralai/mistral-medium-3-5": { arch: "Dense 128B 参数（OpenRouter 简介披露）", positioning: "Mistral 稠密指令微调版本，主打代码编写、工作流编排与复杂指令遵循。" }
  }
};
