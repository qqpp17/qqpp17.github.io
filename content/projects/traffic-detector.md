---
title: "恶意流量识别系统 · Node.js + Express + 机器学习全栈"
date: 2026-12-24T13:30:00+08:00
summary: "一套可直接运行的网络恶意流量识别 Web 系统：Node.js + Express 负责 Web 服务与业务，Python + scikit-learn 负责随机森林推理，SQLite 负责持久化，自动区分正常流量与 5 类攻击，并提供在线检测、CSV 批量检测、结果可解释、历史记录、统计仪表盘与用户权限管理。"
tags: ["Node.js", "Express", "Python", "scikit-learn", "RandomForest", "SQLite", "机器学习", "全栈"]
tags_en: ["Node.js", "Express", "Python", "scikit-learn", "RandomForest", "SQLite", "Machine Learning", "Full-Stack"]
role: "独立全栈开发 · Web 服务 + 模型推理 + 可视化"
period: "2026.12"
featured: true
weight: 2
draft: false
title_en: "Malicious Traffic Detection System — Node.js + Express + Machine Learning Full-Stack"
summary_en: "A runnable web system for malicious network-traffic detection: Node.js + Express for the web service, Python + scikit-learn for Random-Forest inference, SQLite for persistence. It separates normal traffic from 5 attack classes and offers online detection, CSV batch detection, explainable results, history, a stats dashboard and user/role management."
role_en: "Solo full-stack · web service + model inference + visualization"
period_en: "2026.12"
repo: "https://github.com/qqpp17/malicious-traffic-detector"
---

## 项目背景

《Web 应用开发项目实训》的期末作品：一套**可直接运行的网络恶意流量识别系统**。它不是单纯训练一个分类模型，而是把「Web 服务 → 业务与权限 → 机器学习推理 → 数据持久化 → 可视化」整条链路做成一个完整可用的产品——从网络流的 12 项特征出发，自动区分正常流量与 5 类常见攻击，并给出置信度、风险等级、类别概率和「为什么这么判」的可解释依据。

## 技术栈与架构

- **后端** — Node.js ≥ 22.5 + Express 4.21，`express-session` 会话鉴权、`bcryptjs` 口令哈希、`multer` 处理 CSV 上传；分层为路由 / 服务 / 数据 / 配置
- **推理** — Python + scikit-learn，`RandomForestClassifier`；Node 侧 `engine.js` 为每个模型维护一个常驻 Python 子进程，通过 **stdin/stdout 传 JSON**，进程隔离、一次加载多次推理
- **数据库** — SQLite，直接用 Node 22 内置的 `node:sqlite`，免编译原生模块
- **前端** — 原生 HTML + JS + Chart.js 4.4，图表库从 `node_modules` 本地托管，**全站离线可用、无 CDN 依赖**
- **测试** — `node:test` 端到端接口测试 + jsdom 页面渲染测试，共 26 项，使用独立临时库与端口不污染开发数据

**关键设计**：模型文件缺失时接口返回明确的 503 提示，而不是静默降级；Node 与 Python 职责清晰、互不阻塞。

## 核心功能

- **在线单条检测** — 选择识别模型、填写 12 项特征（或一键套用 6 种攻击场景示例），实时返回类别、置信度、风险等级、各类别概率与关键特征偏离说明
- **CSV 批量检测** — 一次上传 1–5 个 CSV/TXT，单文件最多 3000 行，按 200 行分批推理，输出每个文件的恶意样本数与逐条结果，支持批次回溯
- **结果可解释** — 以正常流量样本的均值/标准差为基线，取偏离最大的 4 个特征生成中文说明（如「SYN 包数量高于正常基线 3398.5 个标准差」），便于安全人员复核
- **历史记录 & 统计仪表盘** — 分页/多条件筛选；总量、恶意占比、模型平均置信度、流量类型环形图、近 7 日趋势折线图
- **用户与权限** — 注册登录、会话鉴权；普通用户只见自己的记录与统计，管理员可跨用户查看、管理角色/状态，并有用户画像、按标签推送站内消息与消息中心

## 模型与评估

- **识别类别** — normal / DoS / PortScan / BruteForce / WebAttack / Botnet（6 类）
- **算法** — `RandomForestClassifier`（300 棵树、`class_weight="balanced_subsample"`、`min_samples_leaf=2`），另提供轻量版（120 棵树）可切换
- **数据** — 6000 条合成样本，按类别分层 75% / 25% 划分
- **测试集（1500 条）评估** — **准确率 0.9967、宏平均 F1 0.9969**

## 工程亮点

- **跨语言进程编排**：Node 主服务通过标准输入输出调度 Python 推理常驻进程，既复用 scikit-learn 生态，又保持 Web 层轻量
- **零编译依赖**：采用 Node 22 内置 `node:sqlite`，省去原生模块编译，开箱即跑
- **完全离线可视化**：Chart.js 本地托管，无外网 CDN，内网/离线演示也能出图
- **可解释 + 可复现**：每条结果附特征偏离依据；`npm run train` 可从数据集复现模型与指标

## 运行效果

登录 → 统计仪表盘 → 在线检测（SYN Flood 示例一键识别为 DoS）→ 检测记录 → 结果详情（含关键特征偏离依据）：

![恶意流量识别系统运行效果](/img/projects/traffic-detector-demo.gif)

> 本地复现：克隆仓库后依次执行 `npm install`、`python -m pip install -r requirements.txt`、`npm start`，浏览器访问 `http://localhost:3000/login.html`（演示账号 `admin / admin123`）。

## 说明与边界

- 训练数据为**按公开入侵检测数据集特征分布合成的示例数据**，不含真实用户流量或个人信息；合成数据类别边界较清晰，真实网络环境下准确率会低于报告值
- 默认 `admin` / `analyst` 账号仅用于本地演示，部署到共享环境前必须改密并设置 `SESSION_SECRET`
- 本项目为课程实训作品，用于教学与流量特征研究，代码已开源：[github.com/qqpp17/malicious-traffic-detector](https://github.com/qqpp17/malicious-traffic-detector)
