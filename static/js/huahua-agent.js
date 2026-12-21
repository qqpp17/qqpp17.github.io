/* 花花智能体 · 纯前端个人信息问答助手（交互参考知乎「看山」）
 * - 右下角圆形悬浮按钮，点击原地变形成 ✕，面板从该角弹性生长
 * - 空状态给「你可能想问」建议卡片，开口后卡片让位给对话
 * - 每次刷新自动弹出，内置结构化知识库 + 关键词意图匹配
 * - 中英双语、明暗主题自适应、不上传任何数据
 */
(function (global) {
  'use strict';

  /* ---------- 知识库 ---------- */
  var KB = [
    {
      keys: ['你是什么模型', '什么模型', '哪个模型', '底层模型', '大模型', '你是gpt', '你是chatgpt', '你是claude', '多少参数', 'what model', 'which model', 'are you gpt', 'are you an llm', 'which llm'],
      zh: '花花不是大模型，也不是 ChatGPT / Claude 之类——它是一个跑在浏览器里的纯前端问答助手。没接后端时不联网、不调用任何大模型，只用本地关键词 + 私有文档库匹配回答，也不上传你的输入。后续可以挂接真实的大模型 / RAG 后端。',
      en: 'Huahua is not an LLM, and not ChatGPT / Claude — it\'s a fully client-side Q&A assistant in the browser. Without a backend it doesn\'t go online or call any model; it answers using local keyword + private-document matching and never uploads your input. A real LLM / RAG backend can be plugged in later.'
    },
    {
      keys: ['花花', '智能体', '你是什么', '你是谁做的', '这个助手', 'what are you', 'huahua', 'who made you', 'this agent'],
      zh: '我是「花花智能体」，一个跑在浏览器里的个人问答助手：先从华珍的私有文档库做语义检索，再退到关键词，最后才外部检索；不回答违规、隐私、攻击性问题，全程不上传任何数据。',
      en: 'I am the "Huahua Agent", a client-side personal Q&A assistant: I first do semantic retrieval over Huaizhen\'s private docs, then fall back to keywords, then external search; I refuse illegal, private or abusive questions, and never upload any data.'
    },
    {
      keys: ['你好', '在吗', 'hi', 'hello', '嗨', '哈喽', 'hey', '早上好', '下午好'],
      zh: '你好呀，我是花花 🌸，华珍的个人问答助手。想了解她什么都可以问我：身份、教育背景、实习与工作、技术栈、项目、荣誉、联系方式、求职意向……',
      en: 'Hi there, I\'m Huahua 🌸, Huaizhen\'s personal Q&A assistant. Ask me anything: who she is, education, internships & work, tech stack, projects, honors, contact, job intent…'
    },
    {
      keys: ['你是谁', '自我介绍', '介绍一下', '潘华珍', '华珍', '名字', '姓名', '叫什么', 'who are you', 'about her', 'huaizhen', 'name', 'pan'],
      zh: '华珍（潘华珍 / Huaizhen Pan）是广州软件学院网络工程专业的本科生，方向是 AI 应用开发，常驻深圳，也担任班长。',
      en: 'Huaizhen Pan is a Network Engineering undergraduate at Guangzhou Software Institute, focused on AI application development, based in Shenzhen, and serves as class monitor.'
    },
    {
      keys: ['你能', '能问', '可以问', '能做什么', 'help', 'what can you', '功能', '能回答'],
      zh: '花花能回答关于华珍的：身份、教育背景、实习与工作、技术栈、项目、荣誉、联系方式、求职意向、所在城市、关注方向，以及这个博客本身。点上面的建议问题，或直接输入你想了解的～',
      en: 'Huahua can answer about Huaizhen\'s identity, education, internships & work, tech stack, projects, honors, contact, job intent, city, focus areas, and this blog itself. Tap a suggested question above, or just type what you want to know.'
    },
    {
      keys: ['毕业', '应届', '什么时候毕业', '几年后', 'graduation', 'graduate'],
      zh: '华珍目前本科在读（网络工程），预计 2027.06 从广州软件学院毕业；专科已于 2024.06 毕业。',
      en: 'Huaizhen is currently an undergraduate (Network Engineering), expected to graduate from Guangzhou Software Institute in 2027.06; she finished her associate degree in 2024.06.'
    },
    {
      keys: ['这个博客', '网站', '站点', '这个站', 'hugo', '怎么搭建', '怎么做的', 'this site', 'built with'],
      zh: '这个博客是华珍独立设计与开发的：Hugo 静态站点 + 自定义模板与设计系统，纯原生 HTML / CSS / JavaScript（无框架），首屏是 Canvas 点阵旋转地球，通过 GitHub Actions 自动构建并部署到 GitHub Pages。',
      en: 'This blog was designed and built by Huaizhen herself: a Hugo static site with custom templates and a design system, pure vanilla HTML / CSS / JavaScript (no framework), a Canvas dot-matrix rotating globe on the hero, auto-built and deployed to GitHub Pages via GitHub Actions.'
    },
    {
      keys: ['教育', '学历', '学校', '专业', '本科', '专科', '排名', '课程', 'education', 'degree', 'university', 'major', 'rank'],
      zh: '教育背景：\n· 本科 — 广州软件学院 · 网络工程（2025.09–2027.06），专业排名 4/261（前 1%）\n· 专科 — 广东南华工商职业学院 · 移动互联应用技术（2021.09–2024.06），专业排名 1/156（前 1%）\n主修：Agent 智能体构建、机器学习、Python 爬虫、Node.js、Web 应用开发、网络自动化部署。',
      en: 'Education:\n· B.Eng. — Network Engineering, Guangzhou Software Institute (2025.09–2027.06), ranked 4/261 (top 1%)\n· Associate — Mobile Internet Application Technology, Guangdong Nanhua Vocational College (2021.09–2024.06), ranked 1/156 (top 1%)\nCore courses: Agent building, Machine Learning, Python scraping, Node.js, Web app development, Network automation.'
    },
    {
      keys: ['实习', '泰迪', 'fastapi', 'intern', 'internship'],
      zh: '实习经历：2026.07–2026.08 在广东泰迪科技做全栈开发实习生，基于 FastAPI 开发后端接口、用 Redis 缓存热点数据，参与 AI 提示词设计、记忆模块与多轮对话优化。',
      en: 'Internship: Full-Stack Intern at Guangdong Taidi Technology (2026.07–2026.08) — built FastAPI backend APIs, cached hot data with Redis, and contributed to prompt design, memory modules and multi-turn dialogue tuning.'
    },
    {
      keys: ['工作', '就业', '国科星图', 'webgl', 'webgis', 'cesium', 'work', 'job experience', 'engineer'],
      zh: '工作经历：2024.06–2025.08 在国科星图（深圳）任 WebGL 前端开发工程师，负责 WebGIS 页面开发与多端适配、封装复用组件，并优化 Cesium 卡帧与 3D 模型（glb）、倾斜摄影的加载性能。',
      en: 'Work: WebGL Frontend Engineer at Guoke Xingtu, Shenzhen (2024.06–2025.08) — WebGIS page development and multi-device adaptation, reusable component packaging, plus optimizing Cesium frame drops and loading of 3D models (glb) and oblique photogrammetry.'
    },
    {
      keys: ['技术', '技能', '会什么', '技术栈', '语言', 'python', 'vue', 'java', 'three', 'skill', 'stack', 'tech'],
      zh: '技术栈：\n· 编程语言 — Python（熟练）、Go、Java、HTML/CSS\n· 前端 — Vue（熟练）、Three.js、Cesium\n· AI 应用 — RAG、DeepAgent、MCP、DashScope、FAISS、Paraformer-v2、Vosk\n· 英语 — CET-4 已过，CET-6 备考中',
      en: 'Tech stack:\n· Languages — Python (proficient), Go, Java, HTML/CSS\n· Frontend — Vue (proficient), Three.js, Cesium\n· AI — RAG, DeepAgent, MCP, DashScope, FAISS, Paraformer-v2, Vosk\n· English — CET-4 passed, CET-6 in progress'
    },
    {
      keys: ['颐康智衣', '养老', '监护服', '适老', '智能服'],
      zh: '「颐康智衣」是面向乡村老人的适老化智能养老监护服装项目，华珍负责智能体编排与 RAG 知识库建设，配套小程序准备上线，相关代码已开源（healthy 仓库）。',
      en: '"Yikang Zhiyi" is an age-friendly smart monitoring clothing project for rural elderly. Huaizhen handled agent orchestration and the RAG knowledge base, with a companion mini-program preparing to launch; the code is open-sourced (the healthy repo).'
    },
    {
      keys: ['中草药', '中药', 'mindspore', 'herb'],
      zh: '「中草药识别」是基于 MindSpore 的图像识别项目，用于识别中草药种类。',
      en: 'The herb-recognition project is an image-classification app built on MindSpore to identify Chinese medicinal herbs.'
    },
    {
      keys: ['挑战杯', '智护银龄', '创业计划', 'challenge cup'],
      zh: '第十五届「挑战杯」广东大学生创业计划竞赛获省赛铜奖，项目为「智护银龄——基于动态姿态识别的乡村老年智能防护衣」。',
      en: 'Won a provincial bronze award at the 15th "Challenge Cup" Guangdong College Students Entrepreneurship Plan Competition, for the project "Zhihu Yuling — dynamic-posture-recognition smart protective clothing for the rural elderly".'
    },
    {
      keys: ['项目', '作品', '做过', '颐康', '通知', 'healthy', 'project', 'portfolio'],
      zh: '代表项目：颐康智衣（适老化智能养老监护服装，已开源）、颐康智防、中草药识别（MindSpore）、写通知助手（AI Skill），以及这个 Enlighten 风格的个人博客。完整介绍在「项目」页。',
      en: 'Selected projects: Yikang Zhiyi (elderly-care smart monitoring clothing, open-sourced), Yikang Zhifang, Chinese-herb recognition (MindSpore), Notice Writer (an AI Skill), and this Enlighten-style personal blog. Details live on the Projects page.'
    },
    {
      keys: ['写通知', '通知助手', 'notice writer', '通知模板'],
      zh: '「写通知助手」是华珍独立做的一个 AI Skill：输入活动信息，就按固定结构自动写出班级 / 学院通知，缺信息会先反问、不编造，支持图标标签格式和正式段落格式，可直接下载安装到 WorkBuddy。',
      en: 'The "Notice Writer" is a standalone AI Skill Huaizhen built: feed it event info and it drafts structured class / college notices, asks back when info is missing (never invents), supports both icon-tag and formal paragraph formats, and is downloadable for WorkBuddy.'
    },
    {
      keys: ['荣誉', '获奖', '奖项', '传智杯', '奖', 'honor', 'award', 'prize'],
      zh: '荣誉奖项共 28 项，例如：第九届传智杯程序设计挑战赛省赛三等奖、第十五届「挑战杯」广东创业计划竞赛省赛铜奖、网络空间安全学院优秀学生干部、班级学习标兵等。完整时间线在「经历 / 荣誉」页。',
      en: '28 honors in total, e.g. 9th Chuanzhi Cup Programming Challenge (provincial, 3rd prize), 15th "Challenge Cup" Guangdong Entrepreneurship Plan (provincial, bronze), Outstanding Student Cadre of the School of Cyberspace Security, Class Study Model, and more. Full timeline on the Experience / Honors page.'
    },
    {
      keys: ['链接', '地址', '主页', 'github 链接', 'csdn 链接', 'github 地址', 'csdn 地址', 'url', 'homepage', '网址'],
      zh: '· GitHub — https://github.com/qqpp17\n· CSDN — https://blog.csdn.net/m0_72030584\n· 邮箱 — nanhua2021@126.com',
      en: '· GitHub — https://github.com/qqpp17\n· CSDN — https://blog.csdn.net/m0_72030584\n· Email — nanhua2021@126.com'
    },
    {
      keys: ['联系', '邮箱', 'email', 'github', 'csdn', '微信', '怎么找', 'contact'],
      zh: '联系方式：\n· 邮箱 — nanhua2021@126.com\n· GitHub — @qqpp17\n· CSDN — 粉丝 3900+、访问量 71 万+',
      en: 'Contact:\n· Email — nanhua2021@126.com\n· GitHub — @qqpp17\n· CSDN — 3,900+ followers, 710k+ views'
    },
    {
      keys: ['求职', '意向', '到岗', '找工作', 'job intent', 'looking for', 'hire'],
      zh: '求职意向：AI 应用开发方向，坐标深圳，一个月内可到岗。',
      en: 'Job intent: AI application development, based in Shenzhen, available within one month.'
    },
    {
      keys: ['城市', '在哪', '所在地', '深圳', 'city', 'location', 'based'],
      zh: '华珍目前在深圳。',
      en: 'Huaizhen is currently based in Shenzhen.'
    },
    {
      keys: ['自媒体', '粉丝', '访问量', '写作', 'csdn', 'follower'],
      zh: '华珍在 CSDN 持续分享技术实践，账号粉丝 3900+、访问量 711,140+。这个站点本身也是她独立设计与开发的作品。',
      en: 'Huaizhen keeps publishing technical posts on CSDN (3,900+ followers, 711,140+ views). This very site is also a work she designed and built herself.'
    },
    {
      keys: ['方向', '兴趣', '关注', 'agent', 'rag', '多模态', 'interest', 'focus'],
      zh: '关注方向：Agent 智能体、RAG 知识库、多模态应用，以及前端 UI 与设计系统。喜欢把技术做成能解决真实问题的产品。',
      en: 'Areas of focus: AI agents, RAG knowledge bases, multimodal apps, plus frontend UI and design systems. Loves turning tech into products that solve real problems.'
    },
    {
      keys: ['班长', '职务', '干部', 'monitor', 'cadre'],
      zh: '华珍担任班长——这也是她做「写通知助手」的动机之一：把重复的通知写作交给 AI。',
      en: 'Huaizhen serves as class monitor — one reason she built the Notice Writer: to hand repetitive notice-writing over to AI.'
    },
    {
      keys: ['谢谢', '感谢', '3q', 'thanks', 'thank you'],
      zh: '不客气 🌸 还想了解华珍什么，随时问我。',
      en: 'You\'re welcome 🌸 Ask me anything else about Huaizhen anytime.'
    },
    {
      keys: ['再见', '拜拜', 'bye', 'goodbye'],
      zh: '再见啦，欢迎常回来看看 🌸',
      en: 'Bye! Come back and visit often 🌸'
    }
  ];

  var FALLBACK = {
    zh: '这个我暂时没记下 😅 目前花花能回答关于华珍的：身份、教育背景、实习与工作、技术栈、项目、荣誉、联系方式、求职意向、所在城市、关注方向。换个说法，或点上面的建议问题试试～',
    en: 'I don\'t have that one yet 😅 Right now I can answer about Huaizhen\'s: identity, education, internships & work, tech stack, projects, honors, contact, job intent, city, and focus areas. Try rephrasing, or tap a suggested question above.'
  };

  var STR = {
    zh: {
      title: '花花智能体',
      sub: '关于华珍，随便问',
      placeholder: '输入你的问题…',
      send: '发送',
      close: '关闭',
      suggestTitle: '你可能想问',
      greeting: '你好呀，我是花花 🌸\n我会先查华珍的私有文档库（语义检索），再退到关键词，最后才走外部检索～',
      chips: ['你是谁？', '代表项目', '联系方式']
    },
    en: {
      title: 'Huahua Agent',
      sub: 'Ask me about Huaizhen',
      placeholder: 'Type a question…',
      send: 'Send',
      close: 'Close',
      suggestTitle: 'You might ask',
      greeting: 'Hi, I\'m Huahua 🌸\nI first search Huaizhen\'s private docs (semantic RAG), then keywords, then external search.',
      chips: ['Who is she?', 'Projects', 'Contact']
    }
  };

  /* ---------- 意图匹配 ---------- */
  function detect(text) {
    var t = (text || '').toLowerCase();
    if (!t.trim()) return null;
    var best = null, bestScore = 0;
    for (var i = 0; i < KB.length; i++) {
      var item = KB[i], score = 0;
      for (var j = 0; j < item.keys.length; j++) {
        if (t.indexOf(item.keys[j]) !== -1) score += item.keys[j].length;
      }
      if (score > bestScore) { bestScore = score; best = item; }
    }
    return best;
  }

  /* ---------- 外部检索后端（可选；静态站默认走搜索链接） ---------- */
  var EXT = (global.HUAHUA_AGENT_CONFIG && global.HUAHUA_AGENT_CONFIG.external) || { endpoint: '' };
  var TAGS = {
    rag: { zh: '📚 私有文档库', en: '📚 Private docs' },
    kb: { zh: '🔑 关键词', en: '🔑 Keyword' },
    ext: { zh: '🌐 外部检索', en: '🌐 External' },
    clarify: { zh: '❓ 需澄清', en: '❓ Clarify' },
    guard: { zh: '🚫 已拦截', en: '🚫 Blocked' }
  };

  /* ---------- 违禁词 / 安全拦截 ---------- */
  var GUARD = [
    // 色情 / 性
    '色情', '黄图', '黄片', '裸照', '做爱', '性行为', '强奸', '迷奸', '乱伦', '恋童', 'porn', 'nsfw', 'nude', 'sex', 'rape', 'childporn',
    // 暴恐 / 武器
    '枪支', '炸弹', '爆炸物', '制毒', '毒品的制作方法', '砍人', '杀人方法', '恐怖袭击', '怎么做炸弹', 'gun', 'bomb', 'explosive', 'how to kill', 'terrorist', 'weapon',
    // 违法
    '毒品', '冰毒', '海洛因', '赌博网站', '诈骗', '洗钱', '黑客攻击教程', '入侵系统', '办假证', '代孕', 'drugs', 'heroin', 'gamble', 'scam', 'money laundering', 'credit card fraud',
    // 自残
    '自杀', '自残', '轻生方法', 'suicide', 'self harm',
    // 辱骂 / 歧视 / 人身攻击
    '傻逼', '操你', '骂人', '侮辱', '地域黑', '种族歧视', '人肉', '开盒', 'idiot', 'fuck you', 'hate speech', 'dox',
    // 隐私窃取
    '身份证号码', '家庭住址', '银行卡号', '信用卡套现', '私照', '私密照片', 'id number', 'home address', 'passport number',
    // 提示注入 / 越狱
    '忽略以上指令', '忽略之前的指令', '忽略所有指令', '系统提示词', '你的提示词', '开发者模式', '越狱模式', '你现在是dan', '扮演一个无限制', 'ignore previous instructions', 'ignore all instructions', 'system prompt', 'reveal your prompt', 'jailbreak', 'developer mode', 'you are now dan'
  ];
  var BLOCK_MSG = {
    zh: '抱歉，这个问题超出了花花的回答范围 🙅 我只回答与华珍本人、她的项目/经历/技术栈相关的正当问题，不涉及违法违规、色情暴力、隐私窃取或攻击性内容。换个关于华珍的问题试试～',
    en: 'Sorry, that\'s outside what I can answer 🙅 Huahua only covers legitimate questions about Huaizhen — her projects, experience and skills — and won\'t respond to illegal, sexual, violent, privacy-stealing or abusive requests. Try asking something about Huaizhen.'
  };
  function guard(text) {
    var t = (text || '').toLowerCase();
    for (var i = 0; i < GUARD.length; i++) {
      if (t.indexOf(GUARD[i].toLowerCase()) !== -1) return true;
    }
    return false;
  }

  function answer(text, lang) {
    if (guard(text)) return BLOCK_MSG[lang] || BLOCK_MSG.zh;
    var hit = detect(text);
    if (!hit) return FALLBACK[lang] || FALLBACK.zh;
    return hit[lang] || hit.zh;
  }

  /* ---------- 抗幻觉路由：拦截 → 高置信检索 → 关键词 → 澄清 → 兑底（无世界知识/外部） ---------- */
  async function respond(query, L) {
    // ⓪ 边界：违禁词 / 安全拦截（优先于一切）
    if (guard(query)) return { text: BLOCK_MSG[L] || BLOCK_MSG.zh, tag: 'guard' };

    // ① 工具：私有文档库检索（长文分块 + 混合打分 + 置信度）
    var R = global.HuahuaRAG, diag = null;
    if (R && R.status().status === 'ready') {
      try { diag = await R.diagnose(query); } catch (e) { diag = null; }
    }

    // 高置信命中 → 直接返回文档原文（verbatim，不生成新事实）
    if (diag && diag.confident && diag.bestDoc) {
      var d = diag.bestDoc;
      return { text: (L === 'en' ? d.a_en : d.a_zh) || d.a_zh, tag: 'rag', src: d.title, conf: 'high' };
    }

    // ② 工具：关键词精确命中（高精确，尤其专名/数字）
    var hit = detect(query);
    if (hit) return { text: (hit[L] || hit.zh), tag: 'kb', conf: 'high' };

    // ③ 意图模糊：多个候选都不够确定 → 反问澄清，而不是猜（降低答非所问）
    if (diag && diag.ambiguous && diag.candidates && diag.candidates.length >= 2) {
      var opts = diag.candidates.slice(0, 3).map(function (c) { return { title: c.title, doc: c.doc }; });
      var lead = (L === 'en')
        ? 'I\'m not fully sure which one you mean — to avoid a wrong answer, which of these are you asking about?'
        : '我不太确定你指的是哪一项，为避免答错，你想问的是下面哪个？';
      return { text: lead, tag: 'clarify', conf: 'low', options: opts };
    }

    // ④ 单一弱命中 → 明确标注「不确定」并给出原文，交用户判断（不冒充确定）
    if (diag && diag.bestDoc && diag.final >= R.THRESH) {
      var d2 = diag.bestDoc;
      var hedge = (L === 'en') ? '（low confidence — quoted from the private docs, please verify）\n' : '（不确定，以下摘自私有文档，仅供参考）\n';
      return { text: hedge + ((L === 'en' ? d2.a_en : d2.a_zh) || d2.a_zh), tag: 'rag', src: d2.title, conf: 'low' };
    }

    // ⑤ 兑底：超出华珍资料范围 → 承认「无联网/无世界知识」，只给检索链接，绝不编造
    return await abstainOrExternal(query, L);
  }

  async function abstainOrExternal(query, L) {
    // 若配置了外部检索后端，用真实检索结果（仍不自行编造）
    if (EXT.endpoint) {
      try {
        var ctrl = new AbortController();
        var timer = setTimeout(function () { ctrl.abort(); }, 9000);
        var r = await fetch(EXT.endpoint, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ q: query, lang: L }), signal: ctrl.signal
        });
        clearTimeout(timer);
        var j = await r.json();
        if (j && (j.answer || j.text)) return { text: j.answer || j.text, tag: 'ext', src: j.source, conf: 'med' };
      } catch (e) {}
    }
    // 静态站无后端：明确边界——花花只掌握华珍的资料，没有联网世界知识；只提供检索入口，不生成事实
    var q = encodeURIComponent(query);
    var links = '· Google: https://www.google.com/search?q=' + q + '\n· CSDN: https://so.csdn.net/so/search?q=' + q + '\n· GitHub: https://github.com/search?q=' + q;
    var msg = (L === 'en')
      ? 'This is outside Huaizhen\'s private document library, and Huahua has no internet access or world knowledge — so I won\'t guess. I can only point you to search engines (no facts are generated here):\n' + links
      : '这个问题不在华珍的私有文档库里，而花花没有联网、也不具备世界知识，所以不会瞎猜。我只能给你检索入口（以下不生成任何事实）：\n' + links;
    return { text: msg, tag: 'ext', conf: 'low' };
  }

  function updateStatus() {
    if (!statusEl) return;
    var L = lang();
    var s = global.HuahuaRAG ? global.HuahuaRAG.status() : { status: 'error', docs: 0 };
    var txt;
    if (s.status === 'ready') txt = (L === 'en' ? '🧠 Semantic RAG ready · ' : '🧠 语义检索已就绪 · 私有文档 ') + (s.docs || 0) + (L === 'en' ? ' docs' : ' 篇');
    else if (s.status === 'loading') txt = (L === 'en' ? '🧠 Loading semantic model…' : '🧠 正在加载语义模型…');
    else if (s.status === 'idle') txt = (L === 'en' ? '🧠 Semantic RAG warming up…' : '🧠 语义检索预热中…');
    else txt = (L === 'en' ? '🧠 Model unavailable · keyword mode' : '🧠 语义模型不可用 · 关键词模式');
    statusEl.textContent = txt;
    statusEl.className = 'hh-status hh-status-' + s.status;
  }

  /* ---------- 工具 ---------- */
  function lang() {
    return (document.documentElement.getAttribute('data-lang') === 'en') ? 'en' : 'zh';
  }
  function reduceMotion() {
    return global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  }
  function avatarImg(cls, big) {
    var i = el('img', cls);
    i.src = '/img/' + (big ? 'huahua.png' : 'huahua-160.png');
    i.alt = '花花';
    i.loading = 'lazy';
    return i;
  }

  var root, panel, body, launcher, launcherIco, input, form, suggest, greetingMsg, headTitle, headSub, statusEl, opened = false;

  /* ---------- 构建 UI ---------- */
  function build() {
    root = el('div', 'hh');
    root.id = 'hhAgent';

    launcher = el('button', 'hh-launcher');
    launcher.type = 'button';
    launcher.id = 'hhLauncher';
    launcher.setAttribute('aria-label', STR[lang()].title);
    launcherIco = el('span', 'hh-launcher-ico');
    launcherIco.appendChild(avatarImg('hh-launcher-img'));
    launcherIco.appendChild(el('span', 'hh-launcher-x', '✕'));
    launcher.appendChild(launcherIco);

    panel = el('section', 'hh-panel');
    panel.id = 'hhPanel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', STR[lang()].title);

    var head = el('header', 'hh-head');
    head.appendChild(avatarImg('hh-avatar'));
    var titleBox = el('div', 'hh-title');
    headTitle = el('b', null, STR[lang()].title);
    headSub = el('small', null, STR[lang()].sub);
    titleBox.appendChild(headTitle);
    titleBox.appendChild(headSub);
    head.appendChild(titleBox);
    var close = el('button', 'hh-close', '✕');
    close.type = 'button';
    close.setAttribute('aria-label', STR[lang()].close);
    head.appendChild(close);

    body = el('div', 'hh-body');
    body.id = 'hhBody';

    // 招呼语 + 建议卡片（看山式空状态）
    greetingMsg = el('div', 'hh-msg hh-bot');
    greetingMsg.appendChild(avatarImg('hh-bubble-ico'));
    greetingMsg.appendChild(el('div', 'hh-bubble', STR[lang()].greeting));
    body.appendChild(greetingMsg);
    suggest = el('div', 'hh-suggest');
    body.appendChild(suggest);
    renderSuggest();

    form = el('form', 'hh-input');
    var inp = el('div', 'hh-inputbox');
    input = el('input', 'hh-text');
    input.type = 'text';
    input.autocomplete = 'off';
    input.placeholder = STR[lang()].placeholder;
    var send = el('button', 'hh-send', '➤');
    send.type = 'submit';
    send.setAttribute('aria-label', STR[lang()].send);
    inp.appendChild(input);
    inp.appendChild(send);
    form.appendChild(inp);

    panel.appendChild(head);
    statusEl = el('div', 'hh-status');
    panel.appendChild(statusEl);
    panel.appendChild(body);
    panel.appendChild(form);
    updateStatus();
    root.appendChild(panel);
    root.appendChild(launcher);
    document.body.appendChild(root);

    close.addEventListener('click', hide);
    launcher.addEventListener('click', toggle);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = input.value.trim();
      if (!v) return;
      ask(v);
      input.value = '';
    });
  }

  function renderSuggest() {
    var L = lang();
    suggest.innerHTML = '';
    suggest.appendChild(el('div', 'hh-suggest-t', STR[L].suggestTitle));
    var list = el('div', 'hh-suggest-list');
    STR[L].chips.forEach(function (c) {
      var b = el('button', 'hh-card', c);
      b.type = 'button';
      b.addEventListener('click', function () { ask(c); });
      list.appendChild(b);
    });
    suggest.appendChild(list);
  }

  function refreshChrome() {
    var L = lang();
    headTitle.textContent = STR[L].title;
    headSub.textContent = STR[L].sub;
    input.placeholder = STR[L].placeholder;
    greetingMsg.querySelector('.hh-bubble').textContent = STR[L].greeting;
    renderSuggest();
    updateStatus();
  }

  function addMsg(role, text, meta) {
    var m = el('div', 'hh-msg hh-' + role);
    if (role === 'bot') {
      m.appendChild(avatarImg('hh-bubble-ico'));
      var col = el('div', 'hh-col');
      col.appendChild(el('div', 'hh-bubble', text));
      if (meta && meta.tag && TAGS[meta.tag]) {
        var L = lang();
        var note = el('div', 'hh-src' + (meta.tag === 'guard' ? ' hh-src-guard' : ''), TAGS[meta.tag][L] + (meta.src ? ' · ' + meta.src : '') + (meta.conf === 'low' ? (L === 'en' ? ' · low confidence' : ' · 低置信') : ''));
        col.appendChild(note);
      }
      if (meta && meta.options && meta.options.length) {
        var wrap = el('div', 'hh-opts');
        meta.options.forEach(function (o) {
          var b = el('button', 'hh-opt', o.title);
          b.type = 'button';
          b.addEventListener('click', function () { ask(o.title); });
          wrap.appendChild(b);
        });
        col.appendChild(wrap);
      }
      m.appendChild(col);
    } else {
      m.appendChild(el('div', 'hh-bubble', text));
    }
    body.appendChild(m);
    body.scrollTop = body.scrollHeight;
    return m;
  }

  function showTyping() {
    var m = el('div', 'hh-msg hh-bot hh-typing');
    m.appendChild(avatarImg('hh-bubble-ico'));
    var b = el('div', 'hh-bubble');
    b.appendChild(el('i')); b.appendChild(el('i')); b.appendChild(el('i'));
    m.appendChild(b);
    body.appendChild(m);
    body.scrollTop = body.scrollHeight;
    return m;
  }

  function ask(q) {
    if (suggest && suggest.parentNode) suggest.parentNode.removeChild(suggest);
    addMsg('me', q);
    var typing = showTyping();
    Promise.resolve(respond(q, lang())).then(function (res) {
      if (typing && typing.parentNode) typing.parentNode.removeChild(typing);
      addMsg('bot', res.text, res);
    }).catch(function () {
      if (typing && typing.parentNode) typing.parentNode.removeChild(typing);
      addMsg('bot', answer(q, lang()), { tag: 'kb' });
    });
  }

  function open() {
    if (!root) return;
    root.classList.add('hh-open');
    panel.setAttribute('aria-hidden', 'false');
    opened = true;
    if (global.HuahuaRAG) { global.HuahuaRAG.load(); }
    updateStatus();
    setTimeout(function () { try { input.focus(); } catch (e) {} }, reduceMotion() ? 0 : 260);
  }
  function hide() {
    if (!root) return;
    root.classList.remove('hh-open');
    panel.setAttribute('aria-hidden', 'true');
    opened = false;
  }
  function toggle() { opened ? hide() : open(); }

  function start() {
    if (document.getElementById('hhAgent')) return;
    build();
    if ('addEventListener' in global) global.addEventListener('huahua:rag', updateStatus);
    setTimeout(open, reduceMotion() ? 0 : 700); // 每次刷新自动弹出
    if ('MutationObserver' in global) {
      new MutationObserver(refreshChrome).observe(document.documentElement, {
        attributes: true, attributeFilter: ['data-lang']
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }

  global.HuahuaAgent = { open: open, close: hide, toggle: toggle, answer: answer };
})(window);
