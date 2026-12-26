## Background

Final assignment for the "AI Cloud Development & Applications" course. The goal was to walk the full deep learning engineering path — data → training → evaluation → inference → visual delivery — on a CPU-only machine, using ImageNet pretrained weights for transfer learning to recognize 20 common Chinese herbs, wrapped in a usable web interface.

> Positioning: an aid for identification, not a diagnostic tool. Output is an image-similarity reference only.

## Live Demo

![Live demo](/img/projects/herb-recognition-demo.gif)

Captured locally with CPU inference: tab 1 loads a sample and recognizes it as mugwort (Top-1 30.15%) with Top-3 probability bars and a low-confidence hint; tab 2 shows training logs with loss/acc curves; tab 3 lists the 20-class dataset stats and checkpoint status.

## Dataset

- 20 herb classes (Angelica, Mint, Bupleurum, Cangerzi, Dandelion, Gardenia, Ginseng, Heshouwu, Honeysuckle, Lotus Seed, Moneygrass, Ophiopogon, Perilla, Pinellia, Plantain, Radix Isatidis, Selfheal, Wormwood, Xiaoji, Agrimony)
- 2,926 web images split into train / val / test, with imbalanced classes (94–235 images each)
- Unified preprocessing: Resize(224, 224) → Rescale(1/255) → ImageNet Normalize → HWC2CHW; random horizontal flip only on the training pipeline

## Implementation

- **Backbone**: ResNet50 + ImageNet pretrained weights (`resnet50_224_new.ckpt`, ~100MB). The original 1000-class head is filtered out on load and replaced with `nn.Dense(2048, 20)`; `param_not_load` is asserted to contain only `fc.weight / fc.bias`
- **Fine-tuning strategy**: freeze the backbone and train the head only, or switch to training `layer4 + head`; explicitly `set_train(True/False)` before training and evaluation
- **Training loop**: hand-written functional autodiff instead of the high-level `Model` API — `forward_fn` returns `(loss, logits)` and `ms.value_and_grad(..., weights=model.trainable_params(), has_aux=True)` produces gradients
- **Metrics**: overall accuracy, per-class accuracy and macro-F1 each epoch; `best.ckpt` saved when `val_acc` improves, alongside `metrics.json`, `run_config.json`, `loss_acc.png` and `train.log`
- **Comparison experiment**: `compare.py` sweeps learning_rate × fine-tuning scope (head / layer4) and writes a JSON table — showing with data how learning rate affects convergence and how fine-tuning scope affects capacity and overfitting risk
- **Visual interface**: Gradio app in BFCM style with light/dark themes, three tabs:
  1. Interactive inference: upload/paste image, sample buttons, Top-1 Chinese label + confidence, Top-3 probability bars, preprocessing preview, low-confidence warning, compliance notice
  2. Training & evaluation: epochs / batch_size / learning_rate / scope selectors, live log, loss & accuracy curves, latest metrics
  3. Data & model: 20-class list and split statistics, parameter counts, pretrained/current weights status, sample grid preview
- **Engineering hygiene**: `config.py` is the single source of truth (paths, hyperparameters, preprocessing, classes, compliance text) shared by training, inference, comparison and UI

## Project Layout

```text
code/
├── config.py     # single source of configuration
├── model.py      # ResNet50 backbone + head replacement + freeze policy
├── data.py       # ImageFolderDataset 5-step pipeline + augmentation
├── train.py      # hand-written value_and_grad loop + per-epoch eval
├── infer.py      # inference engine (Top-3 / preview / warnings)
├── compare.py    # sweep over lr × fine-tuning scope
└── app.py        # Gradio 3-tab visual interface
```

## Known Limitations

- The test split comes from the same pool (not an external independent set), so metrics are optimistic
- Source images are web-sourced, with some label noise
- Class imbalance means overall accuracy, per-class accuracy and macro-F1 must be read together

## Takeaways

Wiring "match pretrained parameter names", "custom training loop", "metric computation and artifact persistence" and "interface delivery" end to end taught me that the hard part isn't ResNet — it's keeping preprocessing, weight loading and train/eval state consistent everywhere. Any mismatch and the model appears to run while the results are wrong.
