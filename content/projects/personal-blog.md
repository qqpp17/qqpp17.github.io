---
title: "个人博客与作品集站点"
date: 2026-12-18T12:00:00+08:00
summary: "基于 Hugo + GitHub Pages 搭建的个人主页，原生 Canvas 实现点阵旋转地球首屏，零前端框架与构建链。"
tags: ["Hugo", "GitHub Pages", "Canvas", "原生 JS"]
tags_en: ["Hugo", "GitHub Pages", "Canvas", "Vanilla JS"]
role: "独立开发"
period: "2026.08 — 至今"
link: "https://qqpp17.github.io"
repo: "https://github.com/qqpp17"
featured: true
weight: 1
draft: false
title_en: "Personal Blog & Portfolio Site"
summary_en: "A personal site built with Hugo + GitHub Pages, with a hand-rolled Canvas dot-matrix globe on the hero — zero frontend framework, zero build chain."
role_en: "Solo developer"
period_en: "2026.08 — present"
---

## 项目背景

希望有一个属于自己的长期主页，用来展示个人经历、课程项目与技术文章，同时作为前端练习的载体：不依赖 React/Vue 等框架，也不引入 npm 构建链，全部用原生 HTML / CSS / JavaScript 实现，保证 GitHub Pages 可以直接托管。

## 运行效果

![运行效果](/img/projects/personal-blog-demo.gif)

首页点阵词球与标语揭晓、经历页时间轴、荣誉页证书灯箱、项目列表与浅色主题切换的整站导览。

## 3D 驾驶探索 Demo

原生 HTML + Three.js 的零构建 3D 交互作品集：低多边形岛屿上开车探索，接近展板按 <b>E</b> 查看内容，撞断路障、穿过拱门可解锁成就；含 bruno-simon 式巨型姓名开场、漂移胎印、扬尘与速度感 FOV 特效。

<p><a href="/demo/portfolio3d/" target="_blank" rel="noopener" style="color:#6b8cff;text-decoration:none">新窗口打开 ↗</a>（建议桌面端体验，触屏有虚拟按键）</p>

<iframe src="/demo/portfolio3d/" title="3D 驾驶探索作品集" loading="lazy" style="width:100%;height:720px;border:0;display:block;border-radius:12px;background:#bfe3f2" allow="autoplay"></iframe>

## 技术方案

- 使用 Hugo 生成静态站点，自定义模板与设计系统，不修改主题源码
- 首屏点阵地球：用约 6000 个陆地点构成世界地图轮廓，转成球面单位向量后在 Canvas 中逐帧旋转，只绘制朝向观察者的点，亮度随深度递增
- 文字模糊揭示：主标题关键词初始带 11px 模糊，点击按钮或词语后以 2.2s 缓动过渡到清晰
- 设计系统：纯黑背景、电蓝强调色、1px 细线分区、760px 移动端断点
- 通过 GitHub Actions 推送即自动构建并部署到 Pages

## 个人收获

- 理解了球面坐标到二维投影的变换过程，以及 Canvas 的 DPR 适配与性能取舍
- 学会用 CSS 变量与栅格把一套视觉语言复用到全站多个页面
- 养成小步提交、自动部署、线上验收的开发习惯
