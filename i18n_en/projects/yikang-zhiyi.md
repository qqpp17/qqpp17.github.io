## Background

Falls among rural elderly are often discovered too late, and dialect speech makes voice interaction hard. Yikang Zhiyi brings posture recognition, dialect speech, health Q&A and alert advice together in a wearable device.

## Live Demo

![Live demo](/img/projects/yikang-zhiyi-demo.gif?v=20261227b)

Captured on the uni-app H5 build: the floating AI entry and the Xiaohua health-assistant panel, reskinned in the Designeer catalog style (dot-grid canvas, hairline cards, monospace labels, restrained blue), streaming the six-stage decision chain with knowledge-base citations in offline acceptance mode; bubbles carry AI/user avatars with a one-tap layout toggle (left-right split vs same-side, persisted).

## Core Capabilities

- **Dynamic posture recognition**: detects falls and other abnormal postures in real time and raises alerts
- **Dialect speech interaction**: cloud Paraformer-v2 first, local Vosk as fallback, so it still works on weak networks
- **Health Q&A**: RAG-based knowledge base answering everyday health questions for the elderly

## Implementation

- **Agent orchestration**: owned the overall Agent architecture, organizing tool-call chains with DeepAgent and external capabilities through MCP — multi-turn dialogue, task planning and tool execution forming a closed loop
- **RAG knowledge base**: Tongyi Qianwen (DashScope), DashScope Embedding and local FAISS for document parsing, chunking, vectorization, retrieval re-ranking and evaluation
- **Multimodal coordination**: posture results, speech input and knowledge retrieval unified into one conversation pipeline

## Engineering Architecture

- **Frontend**: uni-app + Vue 3 cross-platform app (H5 / WeChat Mini Program), six business pages (home, data, detail, device, user, login) with SCSS, global state management and a unified floating AI entry
- **Backend**: Node.js + Express, subscribing to MQTT device data and pushing it to the frontend over WebSocket; REST APIs for data/device/user; automatically falls back to a mock data mode when no hardware is connected
- **AI service**: Python + FastAPI with the "Xiaohua" health assistant — dialect lexicon + wellness knowledge JSONL files, BM25 retrieval, tool registry and an external MCP client
- **Decision chain**: answers stream over SSE through six stages — goal clarification → constraint inventory → path design → evidence gathering → cross validation → conclusion delivery; the reasoning trace is collapsible; secrets live in `.env` and the full chain plus self-check still run offline
- **Hardware path**: wearable device → MQTT Broker → backend subscription → WebSocket/SSE → frontend

## Outcomes

- Real devices built; companion Mini Program ready for release
- Bronze Award, 15th "Challenge Cup" Guangdong College Students Entrepreneurship Plan Competition
- Selected as a key project of the Guangdong "Climb Plan"
- Co-author of an ICR paper (not first author)
- Source code open sourced: [qqpp17/healthy](https://github.com/qqpp17/healthy) (upstream team repo: [Gamesome666/fulvshou](https://github.com/Gamesome666/fulvshou))
