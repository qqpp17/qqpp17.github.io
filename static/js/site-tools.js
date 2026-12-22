(function () {
  var DICT = {
    zh: {
      'nav.home': '首页',
      'nav.projects': '项目',
      'nav.experience': '经历',
      'nav.honors': '荣誉',
      'nav.posts': '文章',
      'nav.about': '关于',
      'nav.cta': '联系我',
      'home.title': '用代码记录成长，<br>把想法做成 <span class="blur" id="blurWord">真实的作品</span>',
      'home.sub': '潘华珍的个人主页 · 网络工程专业本科生。<br>这里展示我的项目实践、成长经历与技术文章。',
      'home.cta': '揭晓关键词',
      'home.ctaRevealed': '查看我的项目',
      'home.hint': '点击按钮或模糊文字 · 揭晓这句标语',
      'home.work.title': '精选项目',
      'home.work.desc': '从课程设计到个人练习，每一个项目都完整走过了从想法、实现到上线的过程。',
      'home.work.more': '全部项目 →',
      'home.journey.title': '经历概览',
      'home.journey.desc': '教育背景、实习与工作经历、荣誉奖项：一条持续向前的时间线。',
      'home.journey.more': '完整经历 →',
      'home.edu': '教育背景',
      'home.intern': '实习经历',
      'home.workExp': '工作经历',
      'home.honors.title': '荣誉奖项',
      'home.honors.desc': '2021—2026 年共 {n} 项获奖与立项（含专科阶段），其中省级 {m} 项。',
      'home.honors.more': '全部 {n} 项 →',
      'home.posts.title': '最新文章',
      'home.posts.desc': '文章主要发布在 CSDN，学习笔记、技术分享与日常思考。',
      'home.posts.more': '前往 CSDN →',
      'csdn.label': 'CSDN · 技术博客',
      'csdn.title': '我的文章主要发布在 CSDN <span>↗</span>',
      'csdn.desc': '粉丝 3900+ · 访问量 71 万+，持续更新 AI 应用开发、前端工程与算法学习笔记。',
      'csdn.go': '前往 CSDN 主页 ↗',
      'footer.projects': '项目',
      'footer.experience': '经历',
      'footer.honors': '荣誉',
      'footer.posts': '文章',
      'footer.about': '关于',
      'exp.title': '经历',
      'exp.desc': '教育背景、实习与工作经历、专业技能与荣誉奖项，一条持续向前的时间线。',
      'exp.edu.title': '教育背景',
      'exp.edu.desc': '从专科到本科，两段都以专业前 1% 的成绩完成。',
      'exp.intern.title': '实习经历',
      'exp.intern.desc': '在真实产品里做全栈开发，打通前端、后端与 AI 推理链路。',
      'exp.work.title': '工作经历',
      'exp.work.desc': 'WebGL / WebGIS 方向的前端开发与性能优化。',
      'exp.honors.title': '荣誉奖项',
      'exp.honors.desc': '竞赛与项目实践中的阶段性成果。',
      'exp.honors.all': '查看全部 {n} 项荣誉 →',
      'exp.skills.title': '专业技能',
      'exp.skills.desc': '课程学习与项目实践中积累的工具箱，仍在持续扩充。',
      'exp.skills.list': '能力清单',
      'exp.contact.title': '联系我',
      'exp.contact.desc': '欢迎交流技术、项目合作或实习机会。通常会在 1-2 天内回复。',
      'exp.contact.more': '查看项目 →',
      'honors.title': '荣誉奖项',
      'honors.desc': '2021—2026 年获奖与立项记录（专科 + 本科），按时间倒序排列，可点击证书查看原图。',
      'honors.all': '全部',
      'honors.prov': '省级',
      'honors.city': '市级 / 区级',
      'honors.school': '校级',
      'honors.college': '院级',
      'honors.view': '点击查看证书 ↗',
      'honors.team': '获奖单位：',
      'honors.issuer': '颁奖单位：',
      'projects.title': '项目',
      'projects.list.title': '全部项目',
      'projects.list.desc': '个人作品与课程项目合集：从想法到上线的完整实践。',
      'projects.more': '查看详情 →',
      'posts.title': '文章',
      'list.empty': '这里还没有内容，敬请期待。',
      'detail.back': '← 返回项目列表',
      'detail.role': '角色',
      'detail.period': '周期',
      'detail.stack': '技术栈',
      'detail.link': '线上地址',
      'detail.repo': '代码仓库',
      'detail.reading': '{n} 分钟阅读'
    },
    en: {
      'nav.home': 'Home',
      'nav.projects': 'Projects',
      'nav.experience': 'Experience',
      'nav.honors': 'Honors',
      'nav.posts': 'Writing',
      'nav.about': 'About',
      'nav.cta': 'Contact',
      'home.title': 'Writing code to grow,<br>turning ideas into <span class="blur" id="blurWord">real products</span>',
      'home.sub': 'Huaizhen Pan · Undergraduate in Network Engineering.<br>Projects, milestones and technical notes.',
      'home.cta': 'Reveal the word',
      'home.ctaRevealed': 'View my projects',
      'home.hint': 'Click the button or the blurred text · reveal the tagline',
      'home.work.title': 'Selected Work',
      'home.work.desc': 'From coursework to side projects — every one went from idea to implementation to release.',
      'home.work.more': 'All projects →',
      'home.journey.title': 'Journey',
      'home.journey.desc': 'Education, internships, work and honors — one timeline moving forward.',
      'home.journey.more': 'Full experience →',
      'home.edu': 'Education',
      'home.intern': 'Internship',
      'home.workExp': 'Work',
      'home.honors.title': 'Honors',
      'home.honors.desc': '{n} awards and project grants from 2021–2026 (junior college & undergraduate), {m} of them provincial.',
      'home.honors.more': 'All {n} →',
      'home.posts.title': 'Latest Writing',
      'home.posts.desc': 'Articles are mainly published on CSDN — study notes, tech sharing and thoughts.',
      'home.posts.more': 'Visit CSDN →',
      'csdn.label': 'CSDN · Tech Blog',
      'csdn.title': 'I publish my articles on CSDN <span>↗</span>',
      'csdn.desc': '3,900+ followers · 710K+ views. Covering AI application development, frontend engineering and algorithms.',
      'csdn.go': 'Visit my CSDN ↗',
      'footer.projects': 'Projects',
      'footer.experience': 'Experience',
      'footer.honors': 'Honors',
      'footer.posts': 'Writing',
      'footer.about': 'About',
      'exp.title': 'Experience',
      'exp.desc': 'Education, internships, work, skills and honors — one timeline moving forward.',
      'exp.edu.title': 'Education',
      'exp.edu.desc': 'Two degrees, both finished in the top 1% of the major.',
      'exp.intern.title': 'Internship',
      'exp.intern.desc': 'Full-stack work in real products: frontend, backend and AI inference pipelines.',
      'exp.work.title': 'Work',
      'exp.work.desc': 'Frontend development and performance work in WebGL / WebGIS.',
      'exp.honors.title': 'Honors',
      'exp.honors.desc': 'Milestones from competitions and project practice.',
      'exp.honors.all': 'All {n} honors →',
      'exp.skills.title': 'Skills',
      'exp.skills.desc': 'A toolbox built through coursework and project practice, still growing.',
      'exp.skills.list': 'Capabilities',
      'exp.contact.title': 'Get in Touch',
      'exp.contact.desc': 'Open to tech discussions, project collaboration and internship opportunities. Usually replies within 1–2 days.',
      'exp.contact.more': 'View projects →',
      'honors.title': 'Honors',
      'honors.desc': 'Awards and project grants from 2021–2026 (junior college & undergraduate), newest first. Click a certificate to view the original image.',
      'honors.all': 'All',
      'honors.prov': 'Provincial',
      'honors.city': 'City / District',
      'honors.school': 'University',
      'honors.college': 'College',
      'honors.view': 'Click to view ↗',
      'honors.team': 'Team: ',
      'honors.issuer': 'Issuer: ',
      'projects.title': 'Projects',
      'projects.list.title': 'All Projects',
      'projects.list.desc': 'Personal and coursework projects: complete practice from idea to release.',
      'projects.more': 'View details →',
      'posts.title': 'Writing',
      'list.empty': 'Nothing here yet — stay tuned.',
      'detail.back': '← Back to projects',
      'detail.role': 'Role',
      'detail.period': 'Period',
      'detail.stack': 'Stack',
      'detail.link': 'Live',
      'detail.repo': 'Repository',
      'detail.reading': '{n} min read'
    }
  };

  var WORDS = {
    '省级': 'Provincial',
    '市级/区级': 'City / District',
    '校级': 'University',
    '院级': 'College',
    '个人': 'Individual',
    '集体': 'Team',
    '教育': 'Education',
    '实习': 'Internship',
    '工作': 'Work',
    '实习经历': 'Internship',
    '教育背景': 'Education',
    '工作经历': 'Work'
  };

  function t(lang, key) {
    return (DICT[lang] && DICT[lang][key]) || DICT.zh[key] || '';
  }

  function applyLang(lang) {
    document.documentElement.setAttribute('lang', lang === 'en' ? 'en' : 'zh-CN');
    document.documentElement.setAttribute('data-lang', lang);

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      var val = t(lang, key);
      if (!val) return;
      var vars = el.getAttribute('data-i18n-vars');
      if (vars) {
        vars.split(',').forEach(function (pair) {
          var kv = pair.split(':');
          if (kv.length === 2) val = val.split('{' + kv[0] + '}').join(kv[1]);
        });
      }
      if (el.hasAttribute('data-i18n-html')) el.innerHTML = val;
      else el.textContent = val;
    });

    // 动态徽标（省级/校级/个人/集体…）
    document.querySelectorAll('.lvl, .type, .kind, .tl-group-label').forEach(function (el) {
      if (!el.dataset.zhOriginal) el.dataset.zhOriginal = el.textContent.trim();
      var zh = el.dataset.zhOriginal;
      el.textContent = lang === 'en' ? (WORDS[zh] || zh) : zh;
    });

    var btn = document.getElementById('langToggle');
    if (btn) btn.textContent = lang === 'en' ? '中' : 'EN';
    updateSettingsUI();

    var revealBtn = document.getElementById('revealBtn');
    if (revealBtn) revealBtn.setAttribute('data-revealed-text', t(lang, 'home.ctaRevealed'));

    // 首页模糊词重新绑定（innerHTML 被替换后事件丢失）
    if (typeof window.__rebindHero === 'function') window.__rebindHero();

    // 通知助手 demo 的界面标签跟随语言
    if (typeof window.__noticeDemoLang === 'function') window.__noticeDemoLang();
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    var btn = document.getElementById('themeToggle');
    if (btn) {
      btn.textContent = theme === 'light' ? '☀' : '☾';
      btn.setAttribute('aria-label', theme === 'light' ? '切换到暗色主题' : '切换到明亮主题');
    }
    updateSettingsUI();
  }

  function updateSettingsUI() {
    var theme = document.documentElement.getAttribute('data-theme') || 'dark';
    var lng = document.documentElement.getAttribute('data-lang') || 'zh';
    var tseg = document.querySelector('.seg[data-set="theme"]');
    if (tseg) tseg.querySelectorAll('.seg-opt').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-val') === theme);
    });
    var lseg = document.querySelector('.seg[data-set="lang"]');
    if (lseg) lseg.querySelectorAll('.seg-opt').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-val') === lng);
    });
  }

  function init() {
    // 支持 URL 参数快速切换：?theme=light&lang=en
    var q = new URLSearchParams(window.location.search);
    if (q.get('theme') === 'light' || q.get('theme') === 'dark') localStorage.setItem('site-theme', q.get('theme'));
    if (q.get('lang') === 'en' || q.get('lang') === 'zh') localStorage.setItem('site-lang', q.get('lang'));

    var savedTheme = localStorage.getItem('site-theme') || 'dark';
    var savedLang = localStorage.getItem('site-lang') || 'zh';
    applyTheme(savedTheme);
    applyLang(savedLang);

    var themeBtn = document.getElementById('themeToggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', function () {
        var next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        localStorage.setItem('site-theme', next);
        applyTheme(next);
      });
    }
    var langBtn = document.getElementById('langToggle');
    if (langBtn) {
      langBtn.addEventListener('click', function () {
        var next = document.documentElement.getAttribute('data-lang') === 'en' ? 'zh' : 'en';
        localStorage.setItem('site-lang', next);
        applyLang(next);
      });
    }

    var sBtn = document.getElementById('settingsBtn');
    var sPop = document.getElementById('settingsPop');
    function closePop() { if (sPop) sPop.hidden = true; if (sBtn) sBtn.setAttribute('aria-expanded', 'false'); }
    function togglePop() { if (!sPop) return; var isOpen = sPop.hidden; sPop.hidden = !isOpen; if (sBtn) sBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false'); }
    if (sBtn && sPop) {
      sBtn.addEventListener('click', function (e) { e.stopPropagation(); togglePop(); });
      sPop.addEventListener('click', function (e) { e.stopPropagation(); });
      document.addEventListener('click', closePop);
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePop(); });
    }
    document.querySelectorAll('.seg').forEach(function (seg) {
      seg.addEventListener('click', function (e) {
        var opt = e.target.closest ? e.target.closest('.seg-opt') : null;
        if (!opt) return;
        var kind = seg.getAttribute('data-set');
        var val = opt.getAttribute('data-val');
        if (kind === 'theme') { localStorage.setItem('site-theme', val); applyTheme(val); }
        else if (kind === 'lang') { localStorage.setItem('site-lang', val); applyLang(val); }
      });
    });
    updateSettingsUI();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
