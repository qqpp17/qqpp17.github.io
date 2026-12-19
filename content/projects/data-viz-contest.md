---
title: "城市交通数据可视化大屏"
date: 2024-12-10T12:00:00+08:00
summary: "数据可视化挑战赛作品：清洗百万级出行数据，用 ECharts 构建可交互的城市交通运行大屏。"
tags: ["Python", "Pandas", "ECharts", "数据可视化"]
tags_en: ["Python", "Pandas", "ECharts", "Data visualisation"]
role: "数据处理与前端可视化"
period: "2024.09 — 2024.12"
repo: "https://github.com/qqpp17"
featured: true
weight: 3
draft: false
title_en: "Urban Traffic Data Visualisation Dashboard"
summary_en: "Data-viz contest entry: cleaned millions of trip records and built an interactive traffic dashboard with ECharts."
role_en: "Data processing & frontend visualisation"
period_en: "2024.09 — 2024.12"
---

## 项目背景

城市交通数据量大、维度多，单看表格很难发现规律。我们选择某城市公开的出行数据集，尝试用可视化方式还原一天中交通流量的变化。

## 数据流程

- 使用 Python + Pandas 完成数据清洗：去重、缺失值处理、坐标纠偏
- 按小时与区域聚合，计算流量、平均速度、热门路线等指标
- 输出精简后的 JSON 数据供前端加载

## 可视化设计

- 基于 ECharts 搭建 1440 宽度优先的大屏布局
- 包含热力地图、流量时序折线、区域排行条形图与实时数字卡片
- 支持时间轴拖动，联动所有图表

## 收获与反思

这次比赛让我完整走通了“数据清洗 → 指标设计 → 视觉表达”的流程，也意识到清晰的信息层级比花哨的动效更重要。
