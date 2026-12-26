---
title: "中草药识别 · MindSpore 迁移学习与可视化推理平台"
date: 2026-12-18T20:00:00+08:00
summary: "基于 MindSpore + ResNet50 迁移学习的 20 类中草药图像识别系统：手写训练循环、Top-3 概率可视化与 Gradio 三页签交互界面，支持在线推理与一键训练。"
tags: ["MindSpore", "ResNet50", "迁移学习", "Gradio", "Python", "深度学习"]
tags_en: ["MindSpore", "ResNet50", "Transfer learning", "Gradio", "Computer vision"]
role: "独立完成 · 模型训练与可视化平台"
period: "2026.11 — 2026.12"
featured: true
weight: 2
draft: false
title_en: "Chinese Herb Recognition — MindSpore Transfer Learning & Visual Inference Platform"
summary_en: "20-class herb image recognition with MindSpore + ResNet50 transfer learning: hand-written training loop, Top-3 visualisation and a Gradio three-tab interface."
role_en: "Solo · Model training & visual platform"
period_en: "2026.11 — 2026.12"
---

## 项目背景

《AI 云开发与应用》期末大作业。目标是完整走通「数据 → 训练 → 评估 → 推理 → 可视化交付」的深度学习工程链路：在纯 CPU 环境下，用 ImageNet 预训练权重做迁移学习，识别 20 类常见中草药，并把训练过程和推理结果做成一个可以随手用的 Web 界面。

> 定位说明：辅助识别，非诊断依据。模型输出仅为图像相似度参考，不构成饮片鉴定或用药建议。

## 运行效果

![运行效果](/img/projects/herb-recognition-demo.gif)

本机实拍（CPU 推理）：页签①载入示例并识别，Top-1「艾草 30.15%」+ Top-3 概率条 + 低置信度提示；页签②训练日志与 loss/acc 曲线；页签③ 20 类数据集统计与权重状态。

## 数据集

- 20 类常见中草药（当归、薄荷叶、柴胡、苍耳子、蒲公英、栀子、人参、何首乌、金银花、莲子、金钱草、麦冬、紫苏、半夏、车前草、板蓝根、紫花地丁、艾草、小蓟、仙鹤草）
- 共 2926 张网络图片，按 train / val / test 划分，类别分布不均衡（每类约 94–235 张）
- 统一预处理：Resize(224, 224) → Rescale(1/255) → ImageNet Normalize → HWC2CHW，仅训练链路启用随机水平翻转

## 技术实现

- **主干网络**：ResNet50 + ImageNet 预训练权重（`resnet50_224_new.ckpt`，约 100MB）。加载时过滤原 1000 类分类层，替换为 `nn.Dense(2048, 20)` 分类头，并校验 `param_not_load` 只包含原 `fc.weight / fc.bias`
- **微调策略**：冻结主干，只训练分类头；可切换为 `layer4 + 分类头` 参与梯度更新。训练/评估前显式 `set_train(True/False)` 切换状态
- **训练循环**：不调用高层 `Model` 接口，手写函数式自动微分——`forward_fn` 同时返回 `(loss, logits)`，用 `ms.value_and_grad(..., weights=model.trainable_params(), has_aux=True)` 求梯度，清晰暴露「梯度从哪来、参数怎么更新」
- **评估指标**：每个 epoch 在验证集上计算总体准确率、每类准确率（per-class accuracy）与 macro-F1，并按 `val_acc` 保存 `outputs/best.ckpt`，同时产出 `metrics.json`、`run_config.json`、`loss_acc.png`、`train.log`
- **对比实验**：`compare.py` 扫描 learning_rate × 微调范围（head / layer4），输出对比表 JSON，用数据而非感觉说明「学习率影响收敛速度与稳定性，微调范围影响模型容量与过拟合风险」
- **可视化界面**：Gradio 三页签应用，BFCM 风格 + 明暗主题切换
  1. 交互推理：上传/粘贴图片、示例样本、Top-1 中文类别 + 置信度、Top-3 概率条、预处理预览图、非草药低置信度提示、合规声明
  2. 训练与评估：epochs / batch_size / learning_rate / 微调范围可选，实时日志 + loss & acc 曲线 + 最新指标
  3. 数据与模型：20 类清单与划分统计、参数规模与可训练参数、预训练权重与当前权重状态、样本网格预览
- **工程化配置**：`config.py` 作为唯一配置源（路径、超参、预处理、类别、合规声明），训练 / 推理 / 对比实验 / 界面全部从同一处取值，避免多处不一致

## 项目结构

```text
code/
├── config.py     # 全局唯一配置源
├── model.py      # ResNet50 主干 + 分类头替换 + 冻结策略
├── data.py       # ImageFolderDataset 五步 Pipeline + 随机增强
├── train.py      # 手写 value_and_grad 训练循环 + 逐 epoch 评估
├── infer.py      # 推理引擎（Top-3 / 预览图 / 异常提示）
├── compare.py    # 对比实验（lr × 微调范围）
└── app.py        # Gradio 三页签可视化界面
```

## 已知局限

- 测试集为样本内划分而非外部独立测试集，指标偏乐观
- 源数据为网络图片汇集，存在少量标签噪声
- 类别不平衡，需结合总体准确率、per-class accuracy 与 macro-F1 一起看

## 收获

把「迁就预训练模型参数命名」「自定义训练循环」「指标计算与产物留存」「界面化交付」四件事完整串了一遍。最深的体会是：真正花时间的不是搭 ResNet，而是保证预处理、参数加载和状态切换在各环节完全一致——任何一处不一致，模型都会「看起来能跑但结果不对」。
