---
title: "校园信息聚合小工具"
date: 2025-10-15T12:00:00+08:00
summary: "个人练手项目：把分散的课程通知、竞赛信息与讲座预告聚合到一个页面，支持关键词订阅。"
tags: ["Node.js", "爬虫", "SQLite", "个人项目"]
tags_en: ["Node.js", "Scraping", "SQLite", "Side project"]
role: "独立开发"
period: "2025.09 — 2025.10"
repo: "https://github.com/qqpp17"
featured: false
weight: 4
draft: false
title_en: "Campus Info Aggregator"
summary_en: "Side project: aggregates scattered course notices, competition news and lecture previews into one page with keyword subscriptions."
role_en: "Solo developer"
period_en: "2025.09 — 2025.10"
---

## 项目背景

学校的课程通知、竞赛公告、讲座预告分散在多个网站和公众号里，经常错过重要信息。于是写了一个小工具，每天定时抓取并汇总到同一个页面。

## 实现要点

- 使用 Node.js 编写定时抓取脚本，按来源配置解析规则
- SQLite 存储历史记录，对标题做去重
- 提供简单的 Web 页面，支持按关键词订阅与已读标记
- 通过 crontab 每天 8 点自动运行

## 后续计划

- 增加邮件 / 微信推送
- 把解析规则抽成配置文件，方便新增信息来源
