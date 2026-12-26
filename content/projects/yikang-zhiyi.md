---
title: "颐康智衣 · 老人防跌倒智能体"
date: 2025-10-01T12:00:00+08:00
summary: "面向乡村老人防跌倒防护场景的智能可穿戴项目：融合动态姿态识别、方言语音、健康知识问答与告警建议，核心开发。"
tags: ["DeepAgent", "MCP", "RAG", "DashScope", "FAISS", "Paraformer-v2", "Vosk", "uni-app", "MQTT", "FastAPI"]
tags_en: ["DeepAgent", "MCP", "RAG", "DashScope", "FAISS", "Paraformer-v2", "Vosk", "uni-app", "MQTT", "FastAPI"]
role: "核心开发 · 智能体编排与 RAG"
period: "2025.10 — 至今"
featured: true
weight: 1
draft: false
title_en: "Yikang Zhiyi — Fall-Detection Agent for the Elderly"
summary_en: "Wearable project for rural elderly fall prevention: dynamic posture recognition, dialect speech, health Q&A and alert advice. Core developer."
role_en: "Core developer · Agent orchestration & RAG"
period_en: "2025.10 — present"
repo: "https://github.com/qqpp17/healthy"
---

## 项目背景

乡村老人跌倒后往往难以及时被发现，而方言沟通又给语音交互带来门槛。颐康智衣面向这一场景，把姿态识别、方言语音、健康知识问答与告警建议融合到一件可穿戴设备中。

## 运行效果

![运行效果](/img/projects/yikang-zhiyi-demo.gif?v=20261227b)

uni-app H5 端实拍：悬浮 AI 入口与「小花」健康助手面板——按 Designeer 灵感页风格换肤（点阵画布、发丝线卡片、等宽字体标注、克制蓝强调），展示六阶段决策链流式输出、知识库依据引用（QA 编号）与离线验收模式；气泡带 AI/用户头像，可在状态条一键切换「左右分列 / 同侧排列」（偏好持久化）。

## 核心能力

- **动态姿态识别**：实时检测跌倒等异常姿态并触发告警建议
- **方言语音交互**：云端 Paraformer-v2 优先识别，Vosk 本地兜底，保证弱网环境可用
- **健康知识问答**：基于 RAG 的知识库问答，回答贴近老人日常健康问题

## 技术实现

- **智能体编排**：负责整体 Agent 架构设计与编排，基于 DeepAgent 组织工具调用链路，通过 MCP 接入外部能力，实现多轮对话、任务规划与工具执行的完整闭环
- **RAG 知识库**：基于通义千问（DashScope）、DashScope Embedding 与本地 FAISS，完成文档解析清洗、分块向量化、检索重排与效果评估
- **多模态协同**：把姿态识别结果、语音输入与知识库检索统一到同一条对话链路中

## 工程架构

- **前端**：uni-app + Vue 3 跨平台应用（H5 / 微信小程序），六个业务页面（首页、数据、详情、设备、用户、登录）+ SCSS 样式，全局状态管理与统一悬浮 AI 入口
- **后端**：Node.js + Express，订阅 MQTT 设备数据后通过 WebSocket 实时推送前端，提供数据/设备/用户等 REST 接口；未接硬件时自动进入模拟数据模式便于联调
- **AI 服务**：Python + FastAPI，内置「小花」健康助手——方言词库 + 物品养生库 JSONL 知识文件、BM25 检索、工具注册表与外部 MCP 客户端
- **决策链**：助手回答按「目标澄清 → 约束盘点 → 路径设计 → 执行取证 → 交叉校验 → 结论交付」六阶段决策链逐条 SSE 推送，思考过程可折叠查看；密钥集中在 `.env`，离线时仍可跑完整链路与自检脚本
- **硬件链路**：可穿戴设备 → MQTT Broker → 后端订阅 → WebSocket/SSE → 前端展示

## 成果

- 已完成真实设备制作，配套小程序准备上线
- 获第十五届“挑战杯”广东大学生创业计划竞赛铜奖
- 入选“攀登计划”省重点项目
- 参与 ICR 论文撰写（非第一作者）
- 项目代码已开源：[qqpp17/healthy](https://github.com/qqpp17/healthy)（上游团队仓库：[Gamesome666/fulvshou](https://github.com/Gamesome666/fulvshou)）
