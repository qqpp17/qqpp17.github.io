## Background

A personal blog can usually only be "read", not "asked". Visitors who want to know "what direction is she in", "what projects has she done", or "how to contact her" have to dig through pages themselves.

The Huahua Agent adds a conversational entry point to the site: a circular floating button at the bottom-right that **auto-opens on every refresh**. Visitors ask about Huaizhen in natural language, and Huahua retrieves from a private document library and answers. It is itself an interactive piece of this blog.

## Live Demo

![Live demo](/img/projects/huahua-agent-demo.gif)

Ask Huahua “who are you”, “signature projects” or “how to contact HuaiZhen” — every answer carries a source tag (keyword / semantic retrieval), all without leaving the blog.

## Interaction (modeled on Zhihu's "Kanshan")

- **Circular FAB that morphs in place**: the bottom-right button morphs into an ✕ on click, and the panel grows from the button's corner (transform-origin bottom-right with a spring easing) rather than sliding in from the screen edge
- **Empty-state suggestion cards**: opening shows a greeting plus "You might ask" cards; once you start, the cards give way to the conversation
- **Messages with source tags**: every answer is tagged by origin (📚 Private docs / 🔑 Keyword / 🌐 External / ❓ Clarify / 🚫 Blocked) with a confidence hint, so you can see where an answer came from and how much to trust it
- **Instant feedback**: a typing animation after sending; the semantic model warms up in the background — before it's ready questions fall back to keywords instantly, after it's ready semantic retrieval takes priority, never blocking each other
- **Auto-open + closable**: opens on every refresh; the closed state isn't persisted, so "it pops up each refresh" is intended
- **Accessible & adaptive**: `role="dialog"`, `aria-label`, animations off under `prefers-reduced-motion`; instant zh/en and light/dark switching

## Retrieval & Answering Architecture

Answering is a routing pipeline with an explicit "abstain" path, highest priority first:

1. **Safety guard** — forbidden-word hits are politely refused, ahead of all retrieval
2. **Private-document semantic retrieval (RAG)** — a transformer runs in the browser; used only on a high-confidence, clearly-leading match
3. **Keyword exact match** — a high-precision fallback for proper nouns and numbers
4. **Intent clarification** — when several candidates are all uncertain, it asks "which one do you mean" instead of guessing
5. **Out-of-scope fallback** — admits "no internet / world knowledge", offers only search entry points, never fabricates

The private library is a structured corpus (`huahua-docs.json`, 21 docs: identity / education / experience / stack / projects / honors / contact / job intent, etc.). The embedding model is transformers.js's multilingual MiniLM (quantized), lazily imported from a CDN on first use, with document vectors cached in localStorage.

## Anti-Hallucination Design

Huahua generates no free text, so its "hallucination" mainly comes from low-confidence retrieval being treated as certain, answering the wrong intent, or making things up for out-of-scope questions. Five targeted measures:

- **Long-document retrieval**: each doc is split into sentence-level chunks for "retrieve small, return whole" — the matched chunk is only used to locate the answer, and the reply is the parent doc's **verbatim text**, never stitched or reworded
- **Hybrid scoring**: final = 0.72 × vector cosine + 0.28 × lexical coverage (CJK bigrams + Latin words), reducing misses on proper nouns and numbers
- **Confidence & margin**: a match is trusted only if `final ≥ 0.52 and top1 leads top2 by ≥ 0.06`; a weak single hit gets a "low confidence, for reference" prefix and a low-confidence tag; ambiguous cases turn into clarification options
- **World-knowledge boundary**: beyond Huaizhen's materials it won't pretend to know — it only gives Google / CSDN / GitHub search links and states "no facts are generated here"
- **Pluggable backend**: an `external.endpoint` hook is reserved; wiring a real retrieval / LLM backend upgrades the fallback from "links only" to "a cited summary" without rewriting the frontend panel

## Content Safety

A built-in forbidden-word / safety guard covers sexual content, weapons/violence, illegal activity (drugs / gambling / fraud / intrusion), self-harm, abuse/discrimination/doxxing, privacy theft (ID / home address / bank card), and prompt injection / jailbreak ("ignore previous instructions", "system prompt", "jailbreak", etc.). Hits are refused in both languages, with the list centralized in one `GUARD` array for easy maintenance.

## Implementation

- **Pure client-side, zero build**: vanilla JS injects the panel — no framework, no bundler, hosted directly on GitHub Pages; transformers.js is dynamically `import()`ed from a CDN and never enters the build
- **Theme & language adaptive**: styles use the site's CSS variables and listen to `data-lang` / `data-theme` for instant switching
- **No data leaves the browser**: retrieval and matching all run locally; your questions never leave the page

## Try It Live

The circular button at the bottom-right of any page — and the panel that auto-opens on refresh — is Huahua itself. Ask things like "what direction is she in", "what projects", "how to contact", or try an out-of-scope or disallowed question to see how it refuses and falls back.

## Takeaway

Making "an interface that answers personal questions" trustworthy isn't about how smart the model is — it's about whether retrieval is accurate, whether confidence is judged correctly, and whether it honestly says "I don't know" when unsure. The value of client-side Q&A is "instant, transparent, no data uploaded"; the essence of anti-hallucination isn't "answer more", it's "stay silent when it should, clarify when it should, and cite a source when it should".
