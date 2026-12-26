---
title: "财务凭证清洗平台 · Spring Boot + 多 Agent 协同"
date: 2026-12-21T21:00:00+08:00
summary: "面向通用财务流水与凭证表格的清洗与可视化平台：九条可配置规则逐行规范化与校验，原始数据只增不改、异常可逐行追溯；统计缓存支持 Redis 与本地降级，并在工程内扩展 Coordinator + 五个专职 Agent 的 Plan-and-Execute / ReAct 协同链路。"
tags: ["Spring Boot", "MyBatis-Plus", "MySQL", "Redis", "EasyExcel", "ECharts", "Multi-Agent"]
tags_en: ["Spring Boot", "MyBatis-Plus", "MySQL", "Redis", "EasyExcel", "ECharts", "Multi-Agent"]
role: "独立完成"
period: "2026.12"
featured: false
weight: 2
repo: "https://github.com/qqpp17/finclean-platform"
draft: false
title_en: "FinClean Platform · Spring Boot + Multi-Agent Voucher Cleaning"
summary_en: "A cleaning and visualization platform for general financial vouchers: nine configurable rules normalize and validate rows while raw data stays immutable and every issue is traceable. Statistics cache falls back from Redis to local memory, and a Coordinator plus five specialist agents run Plan-and-Execute / ReAct workflows inside the same Spring Boot app."
role_en: "Solo developer"
period_en: "2026.12"
---

## 项目背景

财务流水和凭证表格常常带着各种「脏数据」：日期写法不统一、金额带千分位和货币符号、全角字符、借贷同填或同空、重复行、科目编码格式错误、借贷不平。人工逐行核对既慢又难追溯，改完原始文件后往往说不清哪一行被怎么修过。

这个平台要解决的问题是：**清洗不能覆盖原始数据，每一次修改都要能追到原始行**。用户上传 Excel 或 CSV 后，系统先把原始行完整入库，再按启用的规则逐行规范化与校验，最后输出清洗后凭证、异常明细、清洗报告和统计图表。规则可开关、可调参，反复执行不会造成数据丢失。

## 运行效果

![运行效果](/img/projects/finclean-platform-demo.gif)

在线演示实拍：载入样例（25 行）→ 执行清洗（有效 19 / 拒绝 5 / 重复 1 / 问题 40，46ms）→ 异常明细 → 多 Agent 协作轨迹（Import/Cleaner/Diagnostics/Analyst/Reporter 逐个完成）。

## 在线效果演示

下面是一个**可直接运行的前端效果演示**（基于仓库里的样例数据与真实清洗结果做的静态模拟，不连接后端）。可以按顺序体验“载入样例 → 执行清洗 → 查看异常 → 多 Agent 协同分析”的完整流程。

<div style="margin:16px 0 10px;border:1px solid #232a36;border-radius:10px;overflow:hidden;background:#0b0e14">
  <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border-bottom:1px solid #232a36;background:#0f141c;font-size:12px;color:#9aa7b6">
    <span>FinClean Demo · sample batch</span>
    <a href="/demo/finclean/" target="_blank" rel="noopener" style="color:#6b8cff;text-decoration:none">新窗口打开 ↗</a>
  </div>
  <iframe src="/demo/finclean/" title="FinClean 效果演示" loading="lazy" style="width:100%;height:720px;border:0;display:block;background:#0b0e14"></iframe>
</div>

> 真实版本需要 Java 17 + MySQL 8.0，本地启动后可上传 Excel/CSV、配置规则、导出报表并接入 Ollama；源码见 [GitHub 仓库](https://github.com/qqpp17/finclean-platform)。

## 核心能力

- **导入**：支持 xlsx / xls / csv，单文件上限 50 MB；表头别名自动识别（如「记账日期」对应「业务日期」），日期支持 `yyyy-MM-dd`、`yyyy/M/d`、中文日期、`yyyyMMdd` 与 Excel 日期序列号，金额支持 `¥12,345.60`、全角数字和 `(500.00)` 括号负数。
- **清洗**：九条规则按编码顺序执行，可在界面修改开关与参数，下一次清洗生效；每行得到 `CLEAN / REPAIRED / REJECTED / DUPLICATE` 状态。
- **追溯**：原始行与清洗行通过 `raw_id` 关联，异常明细中的行号直接对应 Excel 行位置。
- **统计**：按科目、部门、日期、清洗质量四个维度聚合，只统计 `CLEAN` 与 `REPAIRED` 行；结果写入缓存，重复查看同批次直接命中。
- **导出**：生成清洗后凭证、异常明细、以及含汇总 / 异常 / 明细多张工作表的完整报告三个 Excel 文件。
- **协同**：在工程内扩展多 Agent 编排层，用自然语言发起全链路分析。

## 技术方案

后端是 **Java 17 + Spring Boot 3.3.5 + MyBatis-Plus 3.5.7 + MySQL 8.0 + EasyExcel 4.0.3**；缓存层用 Spring Data Redis，并带本地内存降级——未启动 Redis 时所有接口照常工作，启动后重启应用自动切回 Redis，统计缓存默认保留 1800 秒。界面用原生 HTML / JavaScript 加本地部署的 ECharts 5，由 Spring Boot 静态资源直接托管，不需要单独启动前端服务。

工程按职责分层：`engine` 放清洗规则引擎，`util` 放表格读写与财务格式解析，`service` 放导入 / 清洗 / 统计 / 导出，`controller` 放 REST 接口，`db/schema.sql` 建表并初始化九条默认规则，`static/index.html` 是操作界面，`sample` 提供带典型脏数据的样例文件，`src/test` 放单元测试。

数据库共八张表：`fin_import_batch`、`fin_voucher_raw`、`fin_voucher_clean`、`fin_clean_rule`、`fin_clean_issue`、`fin_clean_report`，以及保存多 Agent 运行记录与轨迹的 `fin_agent_run`、`fin_agent_trace`。

## 九条清洗规则

| 编码 | 规则 | 处理动作 |
| --- | --- | --- |
| R01 | 必填项校验 | 日期 / 凭证号 / 科目编码缺失则拒绝该行，`fields` 可调 |
| R02 | 日期规范化 | 统一为 `yyyy-MM-dd`，无法解析记 ERROR |
| R03 | 文本与编码规范化 | 全角转半角、去首尾空格，凭证号与科目编码按配置转大写 |
| R04 | 金额解析 | 清理货币符号、千分位与全角字符，保留两位小数 |
| R05 | 借贷方向校验 | 判定 DEBIT / CREDIT，同填同空记 ERROR，负数金额给红字冲销 WARN |
| R06 | 重复识别 | 按 `keys` 字段组合标记 DUPLICATE 并排除出统计 |
| R07 | 科目编码校验 | 正则校验，不符记 WARN，`pattern` 可修改 |
| R08 | 借贷平衡校验 | 按凭证号汇总，差额超过 0.01 元记 WARN |
| R09 | 大额预警 | 单笔超过 `maxAmount`（默认 100 万元）记 WARN |

## 多 Agent 协同

在原有 Spring Boot 工程内扩展编排层，落地 **Multi-Agent、Plan-and-Execute 和 ReAct** 三种模式。Coordinator 负责拆解任务、派发执行与观察反思；`ImportAgent`、`CleanerAgent`、`DiagnosticsAgent`、`AnalystAgent`、`ReporterAgent` 五个专职智能体共享一份 `AgentMemory`。每个智能体只能在工具白名单内行动，工具层把导入核对、执行清洗、读取报告、异常归因、统计概览、规则核对和导出路径七项真实业务能力封装为可调用方法，全部直接读数据库与统计服务的结果。

- **Plan-and-Execute**：`PlanBuilder` 按问题关键词生成有序步骤；所有步骤结束后进入反思阶段，若发现批次未清洗且计划中缺清洗步骤，会自动追加 `CleanerAgent` 补步。
- **ReAct**：每个智能体单步执行依次记录 THOUGHT / ACTION / OBSERVATION / REFLECT，工具失败自动换工具重试，循环上限由 `finclean.agent.max-react-steps` 控制。
- **模型接入**：标准 Ollama 接口，默认 `qwen2.5:7b`；本机未安装 Ollama 时自动降级为本地规则决策引擎，协同流程照常运行，结论严格限定在工具采集的事实范围内。
- **容错与控制**：单个子 Agent 异常被隔离，只把对应步骤标为 FAILED，其余照常执行，运行记为 `COMPLETED_WITH_ERRORS`；界面支持异步进度、打断、单步重新生成与跳过，运行可回放，状态区分 `COMPLETED / COMPLETED_WITH_ERRORS / INTERRUPTED`。

## 验证结果

`sample` 目录的 25 行样例覆盖多种日期与金额写法、重复行、借贷同填、金额缺失、非法日期 / 金额、编码错误、大额业务、借贷不平和红字冲销。xlsx 与 csv 两种格式导入清洗结果完全一致：

- 有效行 **19**，拒绝行 **5**，重复行 **1**
- 问题 **40** 条，其中 ERROR **7** 条、WARN **8** 条
- 清洗耗时 **46 毫秒**，三个导出文件均为有效 Excel 工作簿
- 多 Agent 链路全量问题触发五个智能体，异步执行正确落到 COMPLETED，单步重生成 / 跳过 / 打断与历史回放与数据库一致
- **19 项单元测试全部通过**，其中四项覆盖取消令牌立即停止推理、补充要求影响工具选择、单步重生成隔离和单步跳过隔离

## 启动方式

本机需 Java 17 与 MySQL 8.0，数据库 `finclean` 由 JDBC 参数自动创建，启动时执行 `schema.sql` 建表并插入默认规则。用便携版 Maven 执行 `mvn -B package` 得到 `target/finclean-platform-1.0.0.jar`，双击 `start.bat` 或执行 `bash start.sh` 启动，访问 `http://localhost:8080`。平台已预置样例批次，打开界面即可查看报告与图表。

## 收获

这个项目让我把「数据清洗」当成一条可追溯的工程链路来做，而不是一堆脚本：原始行不可变、规则参数化、状态标记与统计口径分离、缓存可降级，每一个设计选择都在为「结果可解释」服务。多 Agent 部分的重点也不是让模型自由发挥，而是把真实业务能力收进工具白名单，再用隔离、打断和重生成把不确定性限制在单个步骤内。
