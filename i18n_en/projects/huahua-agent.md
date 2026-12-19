## Background

A personal blog can usually only be *read*, not *asked*. A visitor who wants to know "what's her direction", "what projects has she done" or "how to reach her" has to dig through pages one by one.

The Huahua Agent adds a conversational entry point to the site: a 🌸 floating button at the bottom-right that **auto-opens on every refresh**. Visitors ask questions about Huaizhen in natural language, and Huahua retrieves answers from a built-in knowledge base. It doubles as an interactive piece within the blog itself.

## What it can answer

- **Identity**: who Huaizhen is, school, major, focus
- **Education**: bachelor / associate degrees, dates, class rank, core courses
- **Internship & work**: full-stack intern at Taidi, WebGL frontend at Guoke Xingtu
- **Tech stack**: Python / Go / Java, Vue / Three.js / Cesium, RAG / DeepAgent / MCP / DashScope / FAISS
- **Projects**: Yikang Zhiyi, Yikang Zhifang, herb recognition, Notice Writer, and this site
- **Honors**: Chuanzhi Cup provincial 3rd prize, Challenge Cup provincial bronze, Outstanding Student Cadre, and 28 in total
- **Contact / job intent / city / areas of focus**

## Interaction design

I borrowed the layered thinking from Agent UI but trimmed it to "static site + lightweight Q&A" — keeping only what helps a Q&A flow, and skipping Run state machines, SSE and background execution.

- **Message structure**: each turn is its own bubble — user on the right, Huahua on the left with an avatar; answers support multiple lines (`\n` renders as a list) instead of one text blob
- **Quick questions**: a row of chips (Who is she / Education / Tech stack / Projects / Honors / Contact / Job intent) lowers the "what can I even ask" barrier
- **Instant feedback**: after sending, a "typing" three-dot animation shows before the answer lands, mimicking real conversation rhythm
- **Auto-open + dismissible**: the panel opens itself on every refresh and greets you; once closed, the floating button stays for reopening. Close state is not persisted, so "it pops up on every refresh" holds true
- **Accessibility**: `role="dialog"`, `aria-label`, and animations plus auto-delay disabled under `prefers-reduced-motion`

## Implementation

- **Pure frontend, zero dependencies**: vanilla JS builds the floating panel; styles run on the site's theme variables, so light/dark and zh/en switch instantly (observing `data-lang` and `data-theme`)
- **Knowledge base**: real resume, experience, honors and skills data are organized into structured entries, each with a set of keywords (mixed zh/en) and its answer
- **Intent matching**: the input is lowercased, then each entry's keywords are substring-matched and scored by keyword length; the highest-scoring entry wins, otherwise a "what I can answer" fallback shows
- **No data leaves the browser**: all matching runs locally; questions never leave the page
- **Extensible**: the script reserves an `endpoint` hook — later the matching can be swapped for a real LLM / RAG backend without rewriting the frontend panel

## Try it live

The 🌸 button at the bottom-right of any page — and the panel that auto-opens on refresh — is Huahua itself. Ask it things like "what's her direction", "what projects", or "how to contact her".

## Design notes

- **Trim before you design**: a Q&A scene doesn't need a full agent state machine; spend effort on knowledge coverage and interaction feedback rather than unused backend concepts
- **Data as fact**: every answer comes from real resume and data files, nothing invented; uncovered questions honestly say "not recorded yet" and list what can be asked
- **Keep the entry light**: floating button + auto popup + quick chips let visitors start asking with zero learning cost

## Takeaway

Making "an interface that answers personal questions" feel solid isn't about how smart the model is — it's about knowledge coverage, matching accuracy, and a graceful fallback when nothing hits. The value of client-side Q&A is that it's instant, transparent, and sends no data off; when richer understanding is needed, a backend can be layered in smoothly later.
