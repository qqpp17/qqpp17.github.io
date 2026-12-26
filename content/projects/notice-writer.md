---
title: "写通知助手 · 校园通知 AI Skill"
date: 2026-12-18T22:30:00+08:00
summary: "给班长减负的自定义 Skill：输入活动信息，自动按固定结构写出班级 / 学院通知。缺信息会先反问、不编造，支持图标标签格式与正式段落格式，可直接下载安装到 WorkBuddy。"
tags: ["AI Skill", "Prompt 工程", "WorkBuddy", "效率工具", "校园"]
tags_en: ["AI Skill", "Prompt engineering", "WorkBuddy", "Productivity", "Campus"]
role: "独立完成 · Skill 设计 / 规则编写 / 模板与文档"
period: "2026.12"
featured: true
weight: 2
draft: false
title_en: "Notice Writer — Campus Notice AI Skill"
summary_en: "A custom Skill that turns activity info into structured class or college notices. Asks when info is missing, never invents details. Downloadable and installable."
role_en: "Solo · Skill design / rules / templates & docs"
period_en: "2026.12"
---

## 项目背景

当班长后最耗神的不是做事，而是天天写通知：时间地点对象、报名方式、请假找谁、福利要不要写、语气太生硬同学不爱看……每一条通知都要重新组织一遍，写多了容易漏信息，写少了同学还要追问。

写通知助手就是把这个重复劳动交给 AI：把我总结的通知写作规则固化成一个可复用的 Skill，之后只要有活动信息，一句话就能出稿。

## 运行效果

![运行效果](/img/projects/notice-writer-demo.gif)

在页面内 Demo 填写活动信息，下方实时生成带 emoji 标签的班级通知，留空字段自动省略。

## 它解决什么问题

- **信息容易漏**：必填 8 项（类型 / 主题 / 时间 / 地点 / 对象 / 发布单位 / 参与方式 / 核心事项），缺任何一项先反问，不替用户猜日期、编地点、编福利
- **格式不统一**：标题规则、五段正文结构（导语 → 核心信息 → 报名方式 → 福利与要求 → 结尾）全部写死
- **风格不对味**：班级通知用图标标签格式（⏰时间 📍地点 👥对象 📋内容），学院 / 全校通知用正式段落格式，按参加对象自动判断
- **语气与语言规范**：语言通俗、长短句交替、不堆空泛套话；避免「首先/其次」、避免「具有重要意义」这类表达；日期与星期不一致时会先提醒核对
- **输出前自检**：Skill 内置 8 条自检清单，交付前逐项确认

## Skill 结构

```text
notice-writer/
├── SKILL.md                        # 核心规则：工作流程（5 步）+ 语言规范 + 输出自检
├── assets/
│   ├── class-notice-template.md    # 班级图标标签式通知模板
│   └── notice-template.md          # 学院 / 全校正式通知模板（五段式）
├── references/
│   └── writing-guide.md            # 标题类型、结构来源、语言问题清单与改写要点
└── 使用说明.md                      # 安装、调用方式与四个实际用例
```

## 在线体验

下面是 Skill 的图标标签格式生成器，填进你的活动信息，直接预览成品格式的通知（纯前端实现，不上传任何数据）。

<div class="ndemo" id="notice-demo">
  <h3>写通知助手 · 在线试用</h3>
  <div class="ndemo-sub">填写活动信息，实时生成班级通知格式。留空的行会自动省略——这也是 Skill 的规则之一。</div>
  <div class="ndemo-grid">
    <div class="ndemo-field">
      <label>通知类型</label>
      <select id="nd-type">
        <option>活动招募</option>
        <option>志愿招募</option>
        <option>观众招募</option>
        <option>纪律提醒</option>
        <option>资料领取</option>
        <option>会议通知</option>
        <option>活动预告</option>
      </select>
    </div>
    <div class="ndemo-field">
      <label>主题 / 发布单位</label>
      <input id="nd-theme" type="text" value="班委：科技学术节班会" placeholder="如：班委：科技学术节班会">
    </div>
    <div class="ndemo-field">
      <label>日期</label>
      <input id="nd-date" type="text" value="2026年12月20日" placeholder="2026年12月20日">
    </div>
    <div class="ndemo-field">
      <label>星期</label>
      <input id="nd-week" type="text" value="星期日" placeholder="星期日">
    </div>
    <div class="ndemo-field">
      <label>时段</label>
      <input id="nd-time" type="text" value="10:00至11:00" placeholder="10:00至11:00">
    </div>
    <div class="ndemo-field">
      <label>地点</label>
      <input id="nd-place" type="text" value="教学楼 B302" placeholder="校区 + 楼栋 / 场地">
    </div>
    <div class="ndemo-field">
      <label>参加对象</label>
      <input id="nd-who" type="text" value="本班全体同学" placeholder="如：本班全体同学">
    </div>
    <div class="ndemo-field">
      <label>携带用品（选填）</label>
      <input id="nd-carry" type="text" placeholder="如：笔记本、学生证">
    </div>
    <div class="ndemo-field full">
      <label>核心内容</label>
      <textarea id="nd-content" placeholder="需要参加者做什么">科技学术节相关安排说明与报名动员</textarea>
    </div>
    <div class="ndemo-field full">
      <label>报名 / 请假方式（选填）</label>
      <input id="nd-join" type="text" value="无法参加的同学私聊团支书请假" placeholder="报名链接、群号、联系人与截止时间">
    </div>
    <div class="ndemo-field full">
      <label>注意事项（选填）</label>
      <textarea id="nd-note" placeholder="补充提醒">具体地点如有变动将在班群另行通知</textarea>
    </div>
  </div>
  <div class="ndemo-actions">
    <button type="button" class="ndemo-btn primary" id="nd-copy">复制通知</button>
    <button type="button" class="ndemo-btn" id="nd-reset">清空重填</button>
  </div>
  <textarea class="ndemo-output" id="nd-output" readonly></textarea>
</div>

<script src="/js/notice-demo.js"></script>

## 下载与安装

1. 下载 Skill 包：[notice-writer-skill.zip](/downloads/notice-writer-skill.zip)（约 10 KB）
2. 解压后把 `notice-writer` 文件夹放到 `~/.workbuddy/skills/`（项目级则放到 `<项目>/.workbuddy/skills/`）
3. 在 WorkBuddy 对话里说「用写通知助手写一份通知」，或输入 `@skill:notice-writer`，再贴活动信息即可

## 真实用例

- **班会通知**：只给了「12月20日开、地点随后通知、请假找我」→ Skill 先追问时段，确认后输出图标标签格式通知，请假联系人默认团支书
- **施工告知**：广州校区供水管道检修 → 补问施工时段、影响人员、发布单位后出稿，正式段落式表达
- **毕业照拍摄**：日期已过 → Skill 先指出日期矛盾，确认新日期后才动笔
- **课堂纪律提醒**：不需要报名方式和福利，按时间 → 手机 → 用品 → 着装 → 相互监督逐条写，每条配一个图标

## 设计要点

- **先反问再动笔**：把「不编造缺失信息」写成硬规则，宁可多问一句也不写错日期地点
- **模板即骨架**：两个模板文件对应两种风格，缺失的标签行直接删掉，不保留空标签
- **规则可迭代**：每次改稿中的通用要求都会沉淀回 Skill，下次直接生效
- **零依赖**：纯 Markdown 规则文件，不依赖任何 API 或插件，任何支持 Skills 的 Agent 都能装

## 收获

Skill 的难点不在写提示词，而在把「什么算写得好」拆成可检查的规则：必填项清单、标题要素、图标对照表、语言黑名单、输出自检表。规则写具体了，输出才稳定；规则留白了，AI 就会开始编。
