---
title: "校园二手交易平台"
date: 2025-06-20T12:00:00+08:00
summary: "课程设计项目：面向校内学生的二手物品发布与交易平台，支持商品检索、分类筛选与即时沟通。"
tags: ["Vue", "Flask", "MySQL", "课程设计"]
tags_en: ["Vue", "Flask", "MySQL", "Course project"]
role: "全栈开发（3 人小组）"
period: "2025.03 — 2025.06"
repo: "https://github.com/qqpp17"
featured: true
weight: 2
draft: false
title_en: "Campus Second-Hand Marketplace"
summary_en: "Course project: a second-hand marketplace for students with search, category filters and in-site messaging."
role_en: "Full-stack developer (team of 3)"
period_en: "2025.03 — 2025.06"
---

## 项目背景

校园内二手交易信息分散在各类群聊中，信息检索困难、真假难辨。课程设计期间，我们小组用一学期时间完成了一个面向校内学生的二手交易平台。

## 主要功能

- 用户注册登录、校园邮箱验证
- 商品发布、图片上传、分类与关键词检索
- 站内私信与交易状态流转（在售 / 已预订 / 已完成）
- 后台管理：商品审核、举报处理、数据统计

## 技术实现

- 前端：Vue 3 + Vue Router + Pinia，移动端优先的响应式布局
- 后端：Flask 提供 RESTful API，JWT 鉴权
- 数据库：MySQL，设计用户、商品、订单、消息等 6 张核心表
- 部署：Docker Compose 一键拉起前后端与数据库

## 个人贡献

负责后端接口设计与数据库建模，承担了商品模块和消息模块的开发，并完成接口文档与部署脚本。
