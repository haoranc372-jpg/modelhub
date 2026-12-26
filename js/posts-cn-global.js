(function () {
  var now = Date.now(), M = 60000, H = 60 * M, D = 24 * H;
  function R(author, text, ago) { return { author: author, text: text, t: now - ago }; }
  var extra = [
    { id: "t11", node: "future", tools: ["deepseek", "qwen"], title: "老外开发者现在也把 DeepSeek 和 Qwen 当默认基座了，这事放两年前谁敢信", author: "老张", createdAt: now - 5 * H, likes: 142, views: 2180,
      body: "前天帮一个德国外包团队看他们的代码库，本以为本地跑的肯定还是 Llama，结果一看配置文件里清一色是 Qwen 和 DeepSeek 的量化权重。\n问他们为啥换，回复特别实在：同显存下推理稳，工具调用不抽风，微调脚本社区现成的比谁都多。开源这步棋，国产厂商是真的走活了。",
      replies: [R("小魏", "确实，HuggingFace 热门榜上经常一半都是国产权重。", 4 * H), R("大刘", "开源拉高了整个行业底线，闭源厂现在想靠挤牙膏卖高价难了。", 2.5 * H)] },
    { id: "t12", node: "compare", tools: ["deepseek", "qwen", "moonshotai"], title: "算完上个月 API 账单，我彻底服了国产开源模型", author: "南山打工人", createdAt: now - 7 * H, likes: 168, views: 2640,
      body: "我们做跨境电商客服自动化的，日均调用量差不多 80 万次。\n上半年全走海外旗舰模型，一个月账单看得老板脸都绿了，差点把 AI 项目砍掉。十月份切成了 DeepSeek V4.1 Flash 做初筛，只有难缠的售后才转人工或高阶模型，上个月账单直接少了一个零。\n说白了，中小团队活下来靠的是算得过账，不是天天追跑分第一。",
      replies: [R("半杯冰美式", "+1，前缀缓存一开，老板问我是不是偷偷把服务停了。", 6 * H), R("阿K", "前提是业务容错率够，真涉及到法务审核我们还是不敢全切便宜模型。", 3.5 * H)] },
    { id: "t13", node: "review", tools: ["moonshotai", "qwen", "baidu"], title: "写公文、拆招投标书、看中文财报，海外模型还是差点意思", author: "木子", createdAt: now - 11 * H, likes: 76, views: 1190,
      body: "不是踩海外模型啊，英文逻辑它们确实强。但上周赶一份 120 页的市政招标文件，让海外某旗舰帮我提炼废标条款，它连「实质性响应」和「星号项」这种本土黑话都理解岔了。\n回头扔给 Kimi K3.2 Flash 和 Qwen4 Max，抓出来的关键点准多了，连行文语气都像写过十年材料的老科员。",
      replies: [R("产品老王", "招投标和政府汇报材料这块，国产语料优势短期没人能替代。", 8 * H)] },
    { id: "t14", node: "review", tools: ["tencent", "bytedance-seed", "qwen"], title: "普通人哪管什么上下文窗口，点开能直接用才是硬道理", author: "一碗牛肉面", createdAt: now - 16 * H, likes: 94, views: 1520,
      body: "我妈前几天学会用豆包问菜谱和体检单，昨天又问我微信里搜公众号怎么让 AI 总结。这时候你跟她吹什么 overseas API 延迟、怎么配代理，纯属找骂。\n国产这几家胜就胜在直连、免费、顺手就能嵌进微信、飞书、钉钉和抖音，留存跟开发者圈子根本不是一个逻辑。",
      replies: [R("七月", "我爸天天用语音跟豆包唠嗑查养生，比我教他用浏览器搜索管用十倍。", 12 * H), R("老周", "是的，C 端入口战争跟底层能力不是同一件事。", 9 * H)] },
    { id: "t15", node: "share", tools: ["qwen", "deepseek", "z-ai"], title: "甲方只问能不能断网进机房，根本不在乎海外榜单第一是谁", author: "不加班的运维", createdAt: now - 1.1 * D, likes: 119, views: 1890,
      body: "做政企和医院交付的兄弟应该都懂。合同评审第一条就是数据不出域、信创卡适配、内网离线跑。\n这种场景海外闭源再强也直接出局。我们今年三个项目全是内网机柜部署的 Qwen 和 GLM 开源权重，配 vLLM 吞吐稳得一批，验收一把过。",
      replies: [R("小陈在深圳", "甲方合规一票否决，没得选。", 22 * H), R("老钱", "顺便问下你们 4 卡国产推理卡跑 35B MoE 并发能顶到多少？", 18 * H)] }
  ];
  window.INITIAL_POSTS = (window.INITIAL_POSTS || []).concat(extra);
})();

(function () {
  var now = Date.now(), M = 60000, H = 60 * M, D = 24 * H;
  function R(author, text, ago) { return { author: author, text: text, t: now - ago }; }
  var extra = [
    { id: "t16", node: "review", tools: ["kling", "jimeng", "vidu", "wan"], title: "别光盯文字模型了，视频和中文海报这块国产真不虚海外", author: "阿哲", createdAt: now - 1.3 * D, likes: 103, views: 1640,
      body: "做电商短视频的应该最有体感。去年还在折腾国外几个工具抽卡，今年主力全换回可灵和即梦了。人物肢体穿模少了很多，中文海报直接出字不用再进 PS 抠图改错别字，关键积分成本也友好。\n海外文本旗舰确实领先半个身位，但视频这一条赛道国产卷得真挺猛。",
      replies: [R("方糖", "即梦出中文电商图太省事了，以前一张图改半小时。", 1.1 * D), R("阿K", "长镜头剧本连贯性两边都还得再进化一阵。", 20 * H)] },
    { id: "t17", node: "review", tools: ["minimax", "z-ai", "stepfun"], title: "中文语音的停顿和呼吸感，MiniMax 和豆包听着是真不像机器人", author: "纸飞机", createdAt: now - 1.6 * D, likes: 62, views: 980,
      body: "上个月给公司播客试配音，英文 ElevenLabs 无敌，但切回中文一听总有股播音腔或者翻译腔。换 MiniMax 语音试了段带笑意和停顿的口播，同事还以为我真找人录的。做国内内容自媒体的可以试试。",
      replies: [R("林小北", "Fish Audio 本地部署也挺香，音色自己随便调。", 1.2 * D)] },
    { id: "t18", node: "review", tools: ["deepseek", "qwen", "anthropic"], title: "说句难听的，改 30 个文件的老屎山还是不敢全交给国产模型", author: "凌晨两点改bug", createdAt: now - 1.9 * D, likes: 154, views: 2490,
      body: "别喷我崇洋媚外，真干过业务开发的都懂。写个独立函数、补单测、查报错，DeepSeek V4.1 和 Qwen4 绝对第一梯队。\n但一旦遇到那种十年前留下来的耦合老项目，要它自己读 30 个文件、改完别破坏隐式副作用、还知道自己少改了哪处边界条件，Claude Opus 5.6 还是最让人省心的那个。国产模型偶尔会自信满满地帮你把无关代码顺手重构挂了。",
      replies: [R("二狗子", "扎心了，我上周刚被顺手改坏一个公共 utils，查了俩小时。", 1.6 * D), R("老张", "不太认同全盘否定，先把规范文件写清楚再让 DeepSeek 分步改其实差没那么大。", 1.3 * D), R("陈默", "同意楼主，单点能力接近了，长程稳健性还差那最后 10%。", 1 * D)] },
    { id: "t19", node: "future", tools: ["deepseek", "qwen", "tencent"], title: "没有最顶级的算力卡，国产靠算法压榨还能追多久？", author: "老钱", createdAt: now - 2.2 * D, likes: 129, views: 2050,
      body: "这两年国产团队确实把 MoE、FP8、注意力优化和通信调度玩出了花，用有限算力打出了惊艳效果。\n但我偶尔会担心，算法红利边际递减以后，如果下一代架构需要十倍级算力集群硬砸训练，国产集群和高速互联生态跟不上的话，天花板会不会被卡住？想听听干推理/算力 infra 的大佬怎么看。",
      replies: [R("不加班的运维", "短期看软件栈和内存带宽还能抠出不少性能，但长期还是得看国产卡互联和编译器生态。", 1.9 * D), R("小魏", "其实海外也在撞电力和数据墙，两边拼的是综合工程效率。", 1.5 * D)] },
    { id: "t20", node: "future", tools: ["deepseek", "qwen", "bytedance-seed"], title: "国内 API 卷成白菜价，最后会不会没人敢投钱做原创架构了？", author: "产品老王", createdAt: now - 2.5 * D, likes: 88, views: 1410,
      body: "用户肯定喜欢便宜，但站在厂商角度真替他们捏把汗。每家都在打价格战、送免费额度，现金流压力山大。大厂还能靠云和广告输血，纯做模型的创业公司如果只靠卖 token，研发周期拉长以后真的撑得住吗？",
      replies: [R("半杯冰美式", "参考当年网盘和共享单车，最后活下来的也就两三家。", 2.1 * D), R("阿哲", "反过来说，高价收智商税的时代本来就该结束，倒逼大家去找真正的 B 端应用。", 1.8 * D)] }
  ];
  window.INITIAL_POSTS = (window.INITIAL_POSTS || []).concat(extra);
})();

(function () {
  var now = Date.now(), M = 60000, H = 60 * M, D = 24 * H;
  function R(author, text, ago) { return { author: author, text: text, t: now - ago }; }
  var extra = [
    { id: "t21", node: "review", tools: ["deepseek", "moonshotai", "z-ai"], title: "进生产环境最头疼的不是智商，是下午三点突然开始超时排队", author: "小陈在深圳", createdAt: now - 2.8 * D, likes: 112, views: 1730,
      body: "模型能力再好，SLA 稳不住照样被客户投诉。上个月有两次工作日高峰期，我们主力接口连续十几分钟首字延迟飙到十几秒甚至直接报 503。\n现在学乖了，线上网关必须配多厂商自动回退：默认走一家低价主力，超过 3 秒没吐字立刻切阿里云百炼或者另一家备胎，虽然麻烦点，总算睡得着觉了。",
      replies: [R("林舟", "官方 API 便宜归便宜，严肃生产建议接两家不同供应商互备。", 2.5 * D)] },
    { id: "t22", node: "compare", tools: ["qwen", "deepseek", "anthropic"], title: "做海外产品才发现，国产模型在冷门小语种和欧美文化梗上还是吃亏", author: "林小北", createdAt: now - 3.1 * D, likes: 54, views: 890,
      body: "中文和主流英文基本没毛病了，但我们做跨境 SaaS 要支持波兰语、土耳其语、葡萄牙语客服邮件。\n抽查下来，国产模型翻出来的句子语法对，但语气总有点生硬，偶尔还会把英语缩写误判。海外用户多的团队，文案润色那一步还是得留着 Claude 或 GPT。",
      replies: [R("木子", "这其实就是语料分布问题，就像海外旗舰写中文官话也总带着翻译腔一样。", 2.7 * D)] },
    { id: "t23", node: "review", tools: ["baidu", "tencent", "bytedance-seed"], title: "查个历史论文和医学症状也被误拦，安全边界能不能别一刀切", author: "阿K", createdAt: now - 3.5 * D, likes: 71, views: 1210,
      body: "前两天帮朋友整理一篇近代史文献和一段药物副作用对比表，国内某款模型连续三次给我弹「我无法回答该问题」。明明全是公开教科书内容，关键词一撞就直接拒答。\n合规重要大家都能理解，但这种草木皆兵的误伤，确实会把很多做科研、写小说的重度用户赶跑。",
      replies: [R("一碗牛肉面", "DeepSeek 和 Qwen 开源本地版就没这烦恼，想查什么文献随便查。", 3.2 * D), R("老周", "商用云端接口没办法，风控宁可错杀也不敢担责。", 2.9 * D)] },
    { id: "t24", node: "compare", tools: ["z-ai", "moonshotai", "openai"], title: "单轮问答差不离，一跑十几步 MCP 工具链差距就显出来了", author: "大刘", createdAt: now - 3.8 * D, likes: 97, views: 1580,
      body: "我做了一个自动查库 → 拉日志 → 改代码 → 跑测试的 Agent 流程。只调一两个工具时，GLM 5.4 和 Kimi 表现都挺好。\n可一旦连续跑十几步、中间还夹杂着工具报错重试，国产模型就容易忘了最开始的约束条件，或者把参数名给拼错。Agent 时代拼的真不是单题高分，是长程不跑偏的定力。",
      replies: [R("Zero", "深有体会，十步以内大家差不太多，十五步以上就见真章了。", 3.4 * D)] },
    { id: "t25", node: "compare", tools: ["deepseek", "anthropic"], title: "DeepSeek V4.1 Flash 和 Claude Sonnet 5.6 混着用了一个月，聊聊差价感", author: "老周", createdAt: now - 4.1 * D, likes: 138, views: 2230,
      body: "按官方接口算，输入输出差了几十倍。实际干活下来的感受是：80% 的搬砖活（写 CRUD、补注释、改样式、查日志），DeepSeek V4.1 Flash 又快又省，根本没必要上贵的。\n剩下 20% 需要琢磨边界、权衡方案、或者卡壳改了三次还报错的，切回 Claude Sonnet 5.6 通常一把过。算下来既省钱又不费头发。",
      replies: [R("凌晨两点改bug", "这才是正常人的用法，非要二选一站队纯属跟自己钱包过不去。", 3.8 * D), R("方糖", "同款搭配，不过我偶尔也用 Qwen4 Max 顶一下。", 3.5 * D)] }
  ];
  window.INITIAL_POSTS = (window.INITIAL_POSTS || []).concat(extra);
})();

(function () {
  var now = Date.now(), M = 60000, H = 60 * M, D = 24 * H;
  function R(author, text, ago) { return { author: author, text: text, t: now - ago }; }
  var extra = [
    { id: "t26", node: "compare", tools: ["qwen", "openai"], title: "Qwen4 Max 对比 GPT-6.3 Astra：都是 1M 上下文，差的到底在哪？", author: "小魏", createdAt: now - 4.5 * D, likes: 109, views: 1790,
      body: "按官方接口价算，Qwen4 Max（$1.42/$4.27 per M）差不多只是 GPT-6.3 Astra（$8/$40 per M）的零头。\n平时处理中文合同、业务 SQL 和产品需求拆解，我真没觉得差多少；但涉及到带图/音视频混合推理、或者极偏门的物理工程计算，GPT-6.3 Astra 还是更稳一些。预算紧的团队完全可以先用 Qwen4 Max 跑通。",
      replies: [R("产品老王", "大多数公司业务根本摸不到旗舰模型的上限，性价比才是真需求。", 4 * D)] },
    { id: "t27", node: "compare", tools: ["qwen", "meta-llama"], title: "同是开源权重，Qwen4 35B A3B 和 Llama 4 Maverick 怎么选？", author: "二狗子", createdAt: now - 4.9 * D, likes: 81, views: 1320,
      body: "公司内网要上个本地知识库，机房卡不算富裕。实测 Qwen4 35B A3B 激活参数小、中文检索摘要贼稳，显存占用也友好。\nLlama 4 Maverick 英文对话与社区微调生态依然很大，但如果主要服务国内同事、或者做中英双语混合文档，我现在无脑站 Qwen。",
      replies: [R("不加班的运维", "MoE 小激活参数对中小企业太友好了，电费都能省不少。", 4.5 * D)] },
    { id: "t28", node: "compare", tools: ["moonshotai", "google"], title: "都在吹百万上下文，Kimi K3.2 Flash 跟 Gemini Helium 谁更不爱漏细节？", author: "七月", createdAt: now - 5.3 * D, likes: 68, views: 1120,
      body: "我拿一本 300 多页的技术规范书做「大海捞针」测试，故意把一条矛盾参数藏在第 187 页角落的表格附注里。\n两个模型都抓出来了，但 Gemini Helium 在同时丢进去几张架构图时理解更连贯；Kimi K3.2 Flash 则是便宜得离谱（$0.3/$1.2 per M），日常扫文档完全不心疼额度。",
      replies: [R("许诺", "长文档纯文字 Kimi，带图表视频还是 Gemini。", 4.8 * D)] },
    { id: "t29", node: "compare", tools: ["z-ai", "minimax"], title: "除了 DeepSeek 和 Qwen，GLM 5.4 和 MiniMax M4 还有存在感吗？", author: "方糖", createdAt: now - 5.8 * D, likes: 57, views: 940,
      body: "圈里每天都在聊 DS 和千问，但其实干垂直场景的团队用智谱和 MiniMax 的真不少。智谱在法律、政务微调和工具调用接口上积累很深，MiniMax 的拟人对话和语音视频联动做 C 端陪伴/客服很舒服。\n没必要所有赛道都拿代码跑分去衡量。",
      replies: [R("纸飞机", "做 AI 情感和播客产品的话，MiniMax 确实独一档。", 5.3 * D)] },
    { id: "t30", node: "compare", tools: ["tencent", "bytedance-seed", "mistralai"], title: "高并发轻量模型横评：混元 Hy4.1 Flash、Seed 2.1 Turbo、Mistral 5 Flash", author: "半杯冰美式", createdAt: now - 6.3 * D, likes: 73, views: 1210,
      body: "做实时文本分类和弹幕审核，要求就俩字：便宜、别卡。\n混元 Hy4.1 Flash 价格几乎贴地飞行（$0.04/$0.14 per M）；Seed 2.1 Turbo 中文口语理解很机灵；欧洲项目合规要求严的时候我们会切 Mistral 5 Flash。轻量赛道现在真是神仙打架，开发者捡便宜就行了。",
      replies: [R("南山打工人", "这个价位以前想都不敢想，比自己雇实习生写正则还便宜。", 5.9 * D)] }
  ];
  window.INITIAL_POSTS = (window.INITIAL_POSTS || []).concat(extra);
})();

(function () {
  var now = Date.now(), M = 60000, H = 60 * M, D = 24 * H;
  function R(author, text, ago) { return { author: author, text: text, t: now - ago }; }
  var extra = [
    { id: "t31", node: "compare", tools: ["deepseek", "x-ai", "google"], title: "啃硬骨头时我轮着试了 DeepSeek V4 Pro、Grok 4.7 和 Gemini 4 Neon", author: "阿木", createdAt: now - 6.8 * D, likes: 64, views: 1080,
      body: "风格差别挺有意思的：DeepSeek V4 Pro 逻辑推导喜欢一步步铺开，适合查数学和算法边界；Grok 4.7 说话最直白，不绕弯子，查新事件挺快；Gemini 4 Neon 多模态理解强，扔张报错截图配日志能直接抓到根因。",
      replies: [R("陈默", "不绕弯子太重要了，最烦那种先夸你问题提得好的模型。", 6.2 * D)] },
    { id: "t32", node: "compare", tools: ["baidu", "stepfun"], title: "文心 ERNIE 5.5 Flash 和阶跃 Step 5，二线厂商还有机会突围吗？", author: "老张", createdAt: now - 7.3 * D, likes: 49, views: 860,
      body: "现在国内大模型牌桌越来越挤，很多人觉得只剩两三家能看。但实测下来，阶跃的多模态识别和文心的百科检索在特定业务里其实并不拉胯。\n我倒觉得二线厂商未来拼的不是通用第一，而是谁能把自家生态（搜索、硬件、垂直行业）吃透，做出别人替代不了的闭环。",
      replies: [R("老钱", "确实，通用基座越来越像水电煤，总得有人卖特色菜。", 6.8 * D)] },
    { id: "t33", node: "future", tools: ["deepseek", "qwen", "openai"], title: "暴论：三年内，开源模型会把通用闭源 API 的暴利彻底打没", author: "大刘", createdAt: now - 7.9 * D, likes: 184, views: 2960,
      body: "回顾过去两年就知道了，闭源刚出一个新能力，半年到一年内开源权重就能追到九成水平，价格直接打到十分之一。\n未来普通文本对话、常规代码生成和摘要翻译基本会变成像 Linux 一样的免费基础设施。闭源大厂想继续收高价，只能靠超前沿研发、全套 Agent 体验或者企业级 SLA 兜底。",
      replies: [R("阿K", "不太认同彻底打没，只要头部能保持半年到一年的代差，顶级公司永远愿意为那最后 5% 买单。", 7.4 * D), R("南山打工人", "对 90% 的普通公司来说，开源追到九成就足够把闭源换掉了。", 7 * D)] },
    { id: "t34", node: "future", tools: ["anthropic", "openai", "mcp"], title: "以后拼的不是参数多大，而是谁的 Agent 闭环和 MCP 生态更顺手", author: "苏航", createdAt: now - 8.5 * D, likes: 147, views: 2340,
      body: "模型聪明程度到了现在这个水位，单独开个聊天框一问一答已经没啥想象空间了。\n真正让人离不开的，是模型能不能自己读你的仓库、连你的数据库、开浏览器截图验效果、改完提 PR。就像当年手机拼的不是 CPU 跑分，而是 App Store 里有多少顺手工具。",
      replies: [R("小陈在深圳", "MCP 协议统一接口这步棋太关键了，不然每换一家工具就要重写一遍插件。", 8 * D)] },
    { id: "t35", node: "future", tools: ["deepseek", "anthropic", "google"], title: "别再指望一个模型通吃了，未来标配一定是混合路由", author: "林舟", createdAt: now - 9.2 * D, likes: 121, views: 1940,
      body: "就像后端架构不会拿一台超级计算机去跑静态文件一样，AI 应用层迟早全变成智能路由器：简单意图走国产廉价快模型甚至本地小模型，长文档丢给百万上下文低价模型，遇到复杂架构攻坚才唤醒最贵的旗舰。\n谁能把路由策略和评估闭环做好，谁就能同时赢下成本和体验。",
      replies: [R("半杯冰美式", "我们现在已经在这么干了，省下的钱够多请两个开发。", 8.6 * D)] }
  ];
  window.INITIAL_POSTS = (window.INITIAL_POSTS || []).concat(extra);
})();

(function () {
  var now = Date.now(), M = 60000, H = 60 * M, D = 24 * H;
  function R(author, text, ago) { return { author: author, text: text, t: now - ago }; }
  var extra = [
    { id: "t36", node: "future", tools: ["qwen", "deepseek", "ollama"], title: "端侧 35B MoE 跑起来以后，普通人以后还真不一定需要买云端会员", author: "Leo", createdAt: now - 9.8 * D, likes: 133, views: 2150,
      body: "以前觉得本地模型就是图一乐，最多写写小作文。今年在 32G 统一内存的笔记本上用 Ollama 跑 35B 左右的 MoE 模型，平时写周报、翻译论文、总结本地 Obsidian 笔记、写点小脚本，速度飞快还不花一分钱、不担心隐私泄露。\n等明年手机和 PC 内存再翻一倍，八成个人日常 AI 需求都会留在端侧。",
      replies: [R("二狗子", "联网搜索和最新知识还是得靠云端，不过隐私文档确实本地最安心。", 9.2 * D), R("不加班的运维", "端云协同最靠谱，敏感数据死活别出本机。", 8.8 * D)] },
    { id: "t37", node: "future", tools: ["openai", "anthropic", "deepseek"], title: "预训练快撞墙了，后面拼「推理时算力」对国产是利好还是利空？", author: "老钱", createdAt: now - 10.5 * D, likes: 116, views: 1860,
      body: "网上高质量人类文本快吃光了，大家都在押注 Test-time Compute——让模型多想几轮、自己写验证、自己纠错。\n这其实挺残酷的：它虽然对超大训练集群依赖没那么绝对，但非常吃推理卡吞吐和电力成本。从电力和工程成本看国内有优势，从芯片单卡算力密度看海外占先，接下来两年肯定很有看头。",
      replies: [R("阿哲", "哪边先用更便宜的算力跑通自我验证闭环，哪边就能把成本打穿。", 9.9 * D)] },
    { id: "t38", node: "future", tools: ["qwen", "z-ai", "tencent"], title: "国产大模型真正的翻盘点不在通用跑分，而在工厂、医院和政企", author: "产品老王", createdAt: now - 11.2 * D, likes: 105, views: 1690,
      body: "通用聊天再怎么卷，大家早晚都能做到八九十分。国内最大的王牌其实是最复杂的制造业场景、海量的政务金融业务流、以及愿意下沉做交付的工程团队。\n谁先把质检缺陷、设备维保、临床辅助这些脏活累活做成正 ROI 的闭环，谁攒下来的私有行业数据飞轮才是别人抄不走的。",
      replies: [R("木子", "同意，不过行业数据孤岛严重，真落地比发论文难十倍。", 10.6 * D)] },
    { id: "t39", node: "future", tools: ["google", "kling", "jimeng"], title: "现在这种「文本调图像、图像调视频、再配音」的拼接流程早晚被淘汰", author: "方糖", createdAt: now - 12 * D, likes: 91, views: 1470,
      body: "做个一分钟 AI 短片，我现在得在四个网页之间来回导素材：剧本一个工具、分镜图一个、转视频一个、口型配音又一个，人物脸还老变。\n原生全模态统一理解与生成一旦成熟，端到端直接吐出带音画同步和镜头逻辑的成片，中间这堆靠胶水拼起来的工具怕是要洗牌大半。",
      replies: [R("七月", "我也在等这一天，现在切来切去光对齐色调就累死了。", 11.4 * D)] },
    { id: "t40", node: "future", tools: ["deepseek", "anthropic", "cursor"], title: "AI 承包了八成写代码以后，程序员以后靠什么吃饭？", author: "凌晨两点改bug", createdAt: now - 13 * D, likes: 214, views: 3420,
      body: "说实话今年写手敲代码的比例已经掉到两成不到了。以前觉得背 API、熟框架、打字快就是护城河，现在发现全贬值了。\n反而是三样东西越来越值钱：能不能把模糊的业务需求拆清楚、能不能一眼看出 AI 生成代码里的架构坑和安全隐患、以及真出线上事故时能不能扛住拍板。大家体感是不是也这样？",
      replies: [R("林舟", "品味和判断力变贵了，纯搬砖确实越来越难。", 12.2 * D), R("小魏", "还有写清晰验收标准和测试的能力，AI 最怕你说「感觉不对」。", 11.7 * D), R("一碗牛肉面", "心态放平，以后每个开发都像带十个实习生的小组长。", 11 * D)] }
  ];
  window.INITIAL_POSTS = (window.INITIAL_POSTS || []).concat(extra);
})();
