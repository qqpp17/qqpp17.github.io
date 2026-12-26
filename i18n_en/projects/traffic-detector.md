---
title: "Malicious Traffic Detection System — Node.js + Express + Machine Learning Full-Stack"
date: 2026-12-24T13:30:00+08:00
summary: "A runnable web system for malicious network-traffic detection: Node.js + Express for the web service, Python + scikit-learn for Random-Forest inference, SQLite for persistence. It separates normal traffic from 5 attack classes and offers online detection, CSV batch detection, explainable results, history, a stats dashboard and user/role management."
tags: ["Node.js", "Express", "Python", "scikit-learn", "RandomForest", "SQLite", "Machine Learning", "Full-Stack"]
role: "Solo full-stack · web service + model inference + visualization"
period: "2026.12"
featured: true
weight: 2
repo: "https://github.com/qqpp17/malicious-traffic-detector"
---

## Background

The final deliverable of the *Web Application Development Practicum*: a **runnable malicious-traffic detection system**. Rather than only training a classifier, it turns the whole chain — web service, business & permissions, ML inference, persistence and visualization — into a complete, usable product. From 12 network-flow features it separates normal traffic from 5 common attack classes, and returns confidence, risk level, per-class probabilities and an explainable "why this verdict".

## Tech Stack & Architecture

- **Backend** — Node.js ≥ 22.5 + Express 4.21, `express-session` for auth, `bcryptjs` for password hashing, `multer` for CSV upload; layered into routes / services / data / config
- **Inference** — Python + scikit-learn `RandomForestClassifier`; a Node `engine.js` keeps one resident Python subprocess per model, exchanging **JSON over stdin/stdout** — process isolation, load-once and serve-many
- **Database** — SQLite via Node 22's built-in `node:sqlite`, no native-module compilation
- **Frontend** — vanilla HTML + JS + Chart.js 4.4, served from local `node_modules` — **fully offline, no CDN**
- **Tests** — `node:test` end-to-end API tests + jsdom page-render tests, 26 in total, using an isolated temp DB and ports

**Key design**: when the model file is missing the API returns an explicit 503 instead of silently degrading; Node and Python have clear, non-blocking responsibilities.

## Core Features

- **Online single detection** — pick a model, fill 12 features (or apply one of 6 attack-scenario presets), get class, confidence, risk level, per-class probabilities and key-feature deviation notes in real time
- **CSV batch detection** — upload 1–5 files, up to 3000 rows each, inferred in batches of 200, with per-file malicious counts, per-row results and batch drill-down
- **Explainability** — using normal-traffic mean/std as a baseline, it surfaces the 4 most-deviating features in plain language (e.g. "SYN count is 3398.5 standard deviations above the normal baseline") for analyst review
- **History & dashboard** — paginated multi-filter queries; totals, malicious ratio, average model confidence, a traffic-type donut and a 7-day trend line
- **Users & roles** — register/login with session auth; normal users see only their own records/stats, admins view across users, manage roles/status, and use user profiling, tag-based in-app push and a message center

## Model & Evaluation

- **Classes** — normal / DoS / PortScan / BruteForce / WebAttack / Botnet (6)
- **Algorithm** — `RandomForestClassifier` (300 trees, `class_weight="balanced_subsample"`, `min_samples_leaf=2`), plus a lightweight 120-tree variant to switch between
- **Data** — 6,000 synthetic samples, stratified 75% / 25%
- **On the 1,500-row test set** — **accuracy 0.9967, macro-F1 0.9969**

## Engineering Highlights

- **Cross-language orchestration**: the Node service drives resident Python inference processes over stdio, reusing the scikit-learn ecosystem while keeping the web tier lightweight
- **Zero compilation**: Node 22's built-in `node:sqlite` removes native-module build steps — runs out of the box
- **Fully offline visualization**: Chart.js is self-hosted, so charts render even on intranets / offline demos
- **Explainable & reproducible**: every result carries feature-deviation reasoning; `npm run train` reproduces the model and metrics from the dataset

## Live Demo

Login → stats dashboard → online detection (the SYN-Flood preset is classified as DoS in one click) → history records → result detail with feature-deviation reasoning:

![Malicious traffic detector in action](/img/projects/traffic-detector-demo.gif)

> Reproduce locally: clone the repo, then run `npm install`, `python -m pip install -r requirements.txt`, `npm start`, and open `http://localhost:3000/login.html` (demo account `admin / admin123`).

## Notes & Limits

- Training data is **synthetic**, generated to match the feature distribution of public intrusion-detection datasets — it contains no real user traffic or personal data; because synthetic classes are cleanly separated, real-world accuracy will be lower than reported
- The default `admin` / `analyst` accounts are for local demo only; change passwords and set `SESSION_SECRET` before any shared deployment
- This is a course practicum project for teaching and traffic-feature research; the code is open-sourced at [github.com/qqpp17/malicious-traffic-detector](https://github.com/qqpp17/malicious-traffic-detector)
