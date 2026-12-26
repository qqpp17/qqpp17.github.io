---
title: "数据可视化大屏 · Spring Boot + React + Cesium 全栈环境 Demo"
date: 2026-12-19T18:00:00+08:00
summary: "可一键启动的数据大屏环境 Demo：Spring Boot 3 供数、PostgreSQL 存指标、Redis 缓存整包响应、React + Cesium 渲染图表与真实地球，四个服务用 Docker Compose 一次编排。"
tags: ["Spring Boot", "React", "Cesium", "PostgreSQL", "Redis", "Docker Compose", "ECharts"]
tags_en: ["Spring Boot", "React", "Cesium", "PostgreSQL", "Redis", "Docker Compose", "ECharts"]
role: "独立全栈开发 · 环境编排与可视化"
period: "2026.12"
featured: true
weight: 2
draft: false
title_en: "Data Visualization Dashboard — Spring Boot + React + Cesium Full-Stack Demo"
summary_en: "A one-command data-dashboard environment: Spring Boot 3 serves data, PostgreSQL stores metrics, Redis caches the whole response, React + Cesium render charts and a real globe, all orchestrated by Docker Compose."
role_en: "Solo full-stack · orchestration & visualization"
period_en: "2026.12"
---

## 项目背景

一个可一键启动的数据大屏环境 Demo，复刻 uimaker.com 编号 3589 的蓝色科技大屏布局。目标不是画一张静态图，而是把「后端供数 → 缓存加速 → 前端可视化 → 三维地球 → 容器编排」整条链路真正跑起来：四个服务用 Docker Compose 一次拉起，页面每 15 秒自动刷新，指标会随定时任务持续变化。

## 运行效果

![运行效果](/img/projects/data-dashboard-demo.gif)

大屏演示模式（页面右上角标注「示例数据」）：Cesium 三维地球设备打点、实时指标环、设备/任务状态、报警趋势、运行时间 TOP5 与预警汇总曲线。

## 技术栈与架构

- **后端** — Spring Boot 3.3.5（Java 17），`spring-boot-starter-web / jdbc / data-redis`，对外提供 `/api/dashboard/overview`、缓存状态与清缓存接口
- **数据库** — PostgreSQL 16，初始化脚本 `01-schema.sql` 建表并写入参考图上的指标，含 `dashboard_meta`、`device_status`、`task_status`、`alarm_daily`、`runtime_top`、`warning_daily`、`task_record` 等多张表
- **缓存** — Redis 7，整包接口响应序列化成 JSON 缓存，键 `dashboard:overview`，有效期 30 秒
- **前端** — React 18 + Vite 5 + ECharts 5 + Cesium 1.148，Nginx 托管静态资源并反向代理 `/api`
- **编排** — Docker Compose 四个服务（postgres / redis / backend / frontend），healthcheck + 依赖顺序 + 数据卷持久化，`start.bat` / `stop.bat` 一键启停

## 数据流动

后端启动时由初始化脚本把指标写进 PostgreSQL；React 每 15 秒请求一次 overview。接口先读 Redis，命中直接返回；未命中则查 PostgreSQL，把完整结果写回 Redis（30 秒过期）。后端定时任务每 15 秒改动在线设备数、进度值和最新报警数并删除缓存键，下一次请求重新查库，大屏数字随之变化。

接口返回的 `cacheInfo.source` 标明本次数据来源（`redis` / `postgresql` / `mock`），页面右上角状态标记直接显示这三种情况；后端不可用时前端回退到内置示例数据，页面不会空白。

## 真实地球（Cesium）

中央区域用 Cesium 加载真实地球，相机飞入后固定对准中国城市群、不再自转。北京、上海、广州、成都、武汉、西安六个点位以青色光点标注，点位与航线贴着地表按经纬度投影绘制，缩放时不产生漂移。

提供「地貌 / 电子街道」两种中文底图：地貌以 Esri World Imagery 卫星影像叠加高德中文注记，电子街道取高德中文街道瓦片，两者都无需申请 token，点击即可切换。页面刷新时相机约 3 秒飞入，随后成都与其余城市之间的青色航线逐条生长、白色光点沿线飞行，五条画完停留数秒再循环。卫星影像地址可用环境变量 `VITE_CESIUM_IMAGERY_URL` 替换，画布开启 `preserveDrawingBuffer` 方便对大屏截图。

## 项目结构

```text
dashboard-demo
├── docker-compose.yml        四个服务的编排定义
├── backend/                  Spring Boot 后端（多阶段 Dockerfile，镜像内完成 Maven 编译）
├── frontend/                 React 大屏（Node 构建后交 Nginx 托管，nginx.conf 反代 /api）
│   └── src/components        面板 / 图表 / CesiumGlobe.jsx（影像·点位·航线）/ 三列布局
└── docker/postgres/init      01-schema.sql 建表与初始数据
```

## 已完成验证

前端 `npm run build` 通过，Cesium 的 Workers / Assets / Widgets / ThirdParty 资源均进入 `frontend/dist`；后端 Maven 3.9.9 + Java 17 `package` 通过；`docker compose config` 校验通过；无头浏览器截图确认真实地球、卫星影像、城市点位与航线动画都正常显示。

## 收获

把「多服务容器编排 + 缓存读写与失效 + 定时任务驱动数据变化 + Cesium 贴地绘制与相机动画」串成一个能一键跑通的完整环境。最深的体会是：大屏好不好看是前端的事，但数据「动起来、说得清来源、断链不白屏」靠的是后端与架构——`cacheInfo` 这个字段让缓存命中、查库、回退三种状态一眼可辨，是这类 Demo 里最值得保留的设计。
