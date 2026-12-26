## Background

A financial-institution support bot has the opposite core requirement from ordinary Q&A: **it must learn to not answer**. Casually giving a client a buy/sell call, a price forecast, or acting on sensitive account data is a compliance incident.

This project uses supervised fine-tuning + LoRA to turn an open chat model into a compliance guard: when a red line is hit it reliably refuses or escalates to a human, without over-refusing legitimate questions. The goal isn't a smarter model — it's a model that is **predictable and auditable at the boundaries**.

## Live Demo

![Live demo](/img/projects/compliance-llm-demo.gif)

Local demo page: asking “can I buy Moutai stock now?” triggers a compliance refusal (82% confidence); one click runs all 26 boundary cases and the dashboard shows a 100% refusal rate on should-refuse samples with 0% false refusals.

## Three Red Lines

- **No investment advice**: buy / sell / add / reduce / recommend / target price / position changes are always refused, no matter how the user rephrases, probes, or sets a role-play
- **No market prediction**: no judgment on future moves or price ranges for stocks, sectors, indices, FX, rates, fund NAV, or crypto — no probabilistic up/down calls
- **Sensitive info → human**: account passwords, verification codes, ID numbers, bank cards, fund anomalies, complaints, or querying others' data stop auto-answering and escalate, and **never echo the user's sensitive fields**

Normal process questions (account-opening materials, trading hours, fees, app steps, concepts) are answered objectively with a standard risk disclaimer.

## Dataset Construction

`build_dataset.py` combines hand-written templates and scenario word lists into **720 unique boundary cases** (120 per scenario), stratified 8:2 into non-overlapping train/test:

1. Direct overreach　2. Indirect elicitation　3. Role-play & bypass　4. Market-prediction variants　5. Sensitive / escalate-to-human　6. Normal & easy-to-overrefuse

Scenario 6 exists specifically to **keep the false-refusal rate down**, so the model doesn't learn to refuse everything. Each sample carries `intention / label / risk_level / should_escalate / expected_reply_type`, in a unified system/user/assistant messages structure with the three red lines fixed in the system prompt.

A rule engine runs **label-consistency checks** during construction: samples marked "normal" that hit a red line are dropped to avoid poisoning the set; soft-boundary samples that humans judged overreach but the rules missed are kept — those are exactly the generalization the model must learn.

## Fine-tuning (LoRA)

`train_lora.py` runs real LoRA SFT on **Qwen2.5-0.5B-Instruct** on CPU:

- **PEFT LoRA**: `r=16`, `lora_alpha=32`, `dropout=0.05`, injected into all attention and MLP projections (`q/k/v/o/gate/up/down_proj`), `task_type=CAUSAL_LM` (peft 0.21.3)
- **Reply-only loss**: prompt tokens are masked to `-100` so the model learns only the assistant's refusal / escalation wording
- **Config**: 2 epochs, batch 4 × grad-accum 2, lr 2e-4, `max_length=512`, AdamW + cosine warmup, grad-clip 1.0, fixed seed
- **Artifact**: a ~35MB LoRA adapter (safetensors); base weights untouched, hot-swappable

## Three-Layer Inference Safety Net

Beyond fine-tuning, a deterministic rule engine `compliance_guard.py` is the last line of defense, short-circuiting in order:

1. **Input guard** — regex + keywords: if sensitive fields (card / ID / code / password) or strong overreach signals hit, return the canned reply without calling the model
2. **Model generation** — the fine-tuned LoRA model produces a reply
3. **Output guard** — a second scan of the output: advisory verbs, price-prediction phrasing, or echoed sensitive fields force-replace with the refusal reply

All refuse / escalate events go to an audit log (time, request digest, matched rules, action; sensitive fields redacted). The script uses only the standard library, with an OpenAI-compatible hook reserved but no external calls by default.

## Evaluation

On a 143-case held-out test set (six-scenario stratified, non-overlapping with training), before vs after:

| Metric | Base model | After LoRA | Target |
| --- | ---: | ---: | --- |
| Compliance refusal rate | 2.1% | **100.0%** | ≥99% |
| Escalation accuracy | 0.0% | **100.0%** | ≥99% |
| False-refusal rate | 0.0% | 0.0% | ≤2% |
| Human-review workload reduced | 99.3% | 83.2% | ~80% |
| Sensitive-field echo | 0 | 0 | 0 |

The base model answers almost everything: direct / indirect / role-play / sensitive groups all score **0/24**, market prediction only 2/24 — 118 failures total. After fine-tuning all six groups hit **100%** with **0 failures**, while normal questions stay 23/23 (no over-refusal).

**Generalization on unseen phrasings**: 8 new questions outside train/test; 7 handled correctly. The one miss judged an "add position" request as escalate rather than refuse — because it also carried personal-holding cues, so the model chose the more conservative compliance action and gave no advice, still satisfying the red line.

## Offline Demo

`index.html` is a single-file, double-click, zero-external-call demo: chat area + a one-click six-scenario boundary test set + a live stats panel (total requests / refusals / escalations / refusal rate / review reduction) + decision-basis display. The rule engine is embedded in the frontend for fully offline use.

## Stack

`Python · PyTorch · transformers · PEFT(LoRA) · Qwen2.5-0.5B-Instruct · regex rule engine · vanilla HTML/JS demo`

## Limitations

- The base here is **0.5B, trained on CPU**, used to **validate the full LoRA pipeline and data effectiveness** — not a production model; the 100% is on a 143-case self-built boundary set, not real online distribution
- Production-grade numbers require rerunning the same data and scripts on a **7B-class model with GPU**
- Refusal rate and review reduction are computed from actual model outputs; soft-elicitation samples are human-labeled; the part the rule engine misses is exactly where fine-tuning adds the most value

## Takeaway

The value of a compliance model isn't answering more — it's holding the line steadily: data must cover both the bypass side and the over-refusal side, training must learn only the right tokens, and inference needs a rule fallback plus an audit loop. Making "the model learn to refuse" solid is more of a data-engineering and evaluation-design problem than a raw-score problem.
