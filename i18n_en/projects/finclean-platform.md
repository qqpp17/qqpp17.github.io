## Background

Financial transaction exports and voucher spreadsheets are usually messy: inconsistent date formats, amounts with thousands separators and currency symbols, full-width characters, debit and credit both filled or both empty, duplicate rows, malformed account codes, unbalanced vouchers. Manual row-by-row checking is slow and hard to audit — once the original file is edited, it's unclear which row was changed and how.

The core requirement here is: **cleaning must never overwrite raw data, and every change must trace back to its source row**. After a user uploads Excel or CSV, the system stores every raw row intact, then normalizes and validates row by row using enabled rules, and finally outputs cleaned vouchers, issue details, a cleaning report and statistics. Rules can be toggled and parameterized, and repeated runs never lose data.

## Live Demo

![Live demo](/img/projects/finclean-platform-demo.gif)

Captured from the live demo: load the sample batch (25 rows) → run cleaning (19 valid / 5 rejected / 1 duplicate / 40 issues in 46 ms) → issue details → multi-agent ReAct trace (Import / Cleaner / Diagnostics / Analyst / Reporter completing one by one).

## Live demo

Below is a **runnable front-end demo** (a static simulation based on the repo's sample data and real cleaning output — no backend connected). Try the flow: load sample → run cleaning → inspect issues → run multi-agent analysis.

<div style="margin:16px 0 10px;border:1px solid #232a36;border-radius:10px;overflow:hidden;background:#0b0e14">
  <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border-bottom:1px solid #232a36;background:#0f141c;font-size:12px;color:#9aa7b6">
    <span>FinClean Demo · sample batch</span>
    <a href="/demo/finclean/" target="_blank" rel="noopener" style="color:#6b8cff;text-decoration:none">Open in new window ↗</a>
  </div>
  <iframe src="/demo/finclean/" title="FinClean demo" loading="lazy" style="width:100%;height:720px;border:0;display:block;background:#0b0e14"></iframe>
</div>

> The real version needs Java 17 + MySQL 8.0. Running it locally enables file upload, rule config, Excel export and Ollama model integration. Source: [GitHub repo](https://github.com/qqpp17/finclean-platform).

## Core capabilities

- **Import**: xlsx / xls / csv, up to 50 MB per file; automatic header-alias recognition (e.g. "记账日期" maps to business date); dates accept `yyyy-MM-dd`, `yyyy/M/d`, Chinese formats, `yyyyMMdd` and Excel serial numbers; amounts accept `¥12,345.60`, full-width digits and parenthesized negatives like `(500.00)`.
- **Cleaning**: nine rules run in code order, toggles and parameters are editable in the UI and take effect on the next run; each row ends as `CLEAN / REPAIRED / REJECTED / DUPLICATE`.
- **Traceability**: raw and cleaned rows link via `raw_id`, and issue row numbers map directly back to Excel rows.
- **Statistics**: aggregated by account, department, date and cleaning quality, counting only `CLEAN` and `REPAIRED` rows; results are cached so repeated views of a batch hit the cache.
- **Export**: three Excel files — cleaned vouchers, issue details, and a full report with summary / issues / detail worksheets.
- **Agents**: a multi-agent orchestration layer inside the same app, so a natural-language question can trigger end-to-end analysis.

## Technical approach

The backend uses **Java 17 + Spring Boot 3.3.5 + MyBatis-Plus 3.5.7 + MySQL 8.0 + EasyExcel 4.0.3**. The cache layer uses Spring Data Redis with a local-memory fallback: when Redis isn't running every endpoint still works, and restarting the app after Redis starts switches back automatically; the statistics cache defaults to a 1800-second TTL. The UI is plain HTML / JavaScript with a locally hosted ECharts 5, served as Spring Boot static resources — no separate frontend process.

The project is split by responsibility: `engine` holds the rule engine, `util` the spreadsheet I/O and financial-format parsing, `service` import / cleaning / statistics / export, `controller` the REST APIs, `db/schema.sql` creates tables and seeds nine default rules, `static/index.html` is the UI, `sample` contains deliberately dirty sample files, and `src/test` holds the unit tests.

There are eight database tables: `fin_import_batch`, `fin_voucher_raw`, `fin_voucher_clean`, `fin_clean_rule`, `fin_clean_issue`, `fin_clean_report`, plus `fin_agent_run` and `fin_agent_trace` for agent runs and traces.

## Nine cleaning rules

| Code | Rule | Action |
| --- | --- | --- |
| R01 | Required fields | Reject rows missing date / voucher no. / account code; `fields` is configurable |
| R02 | Date normalization | Convert to `yyyy-MM-dd`; unparseable values become ERROR |
| R03 | Text and code normalization | Full-width to half-width, trim, uppercase vouchers and account codes per config |
| R04 | Amount parsing | Strip currency symbols, separators and full-width chars, keep two decimals |
| R05 | Debit/credit check | Decide DEBIT or CREDIT; both or neither filled is ERROR, negative amounts warn as reversals |
| R06 | Duplicate detection | Mark duplicates by `keys` as DUPLICATE and exclude from statistics |
| R07 | Account-code format | Regex validation, WARN on mismatch, `pattern` configurable |
| R08 | Voucher balance | Sum debit/credit by voucher; difference over ¥0.01 becomes WARN |
| R09 | Large-amount alert | Warn when a single amount exceeds `maxAmount` (default ¥1,000,000) |

## Multi-agent orchestration

An orchestration layer was added inside the existing Spring Boot app, implementing **Multi-Agent, Plan-and-Execute and ReAct**. The Coordinator decomposes tasks, dispatches execution and reflects on observations; five specialists — `ImportAgent`, `CleanerAgent`, `DiagnosticsAgent`, `AnalystAgent` and `ReporterAgent` — share one `AgentMemory`. Each agent can only act within a tool whitelist. The tool layer wraps seven real capabilities — import verification, running cleaning, reading reports, issue attribution, statistics, rule checks and export paths — all reading directly from the database and statistics services.

- **Plan-and-Execute**: `PlanBuilder` generates ordered steps from keywords; after all steps, the Coordinator reflects and appends a `CleanerAgent` step if the batch hasn't been cleaned yet.
- **ReAct**: each agent records THOUGHT / ACTION / OBSERVATION / REFLECT per step, switching tools on failure, with the loop capped by `finclean.agent.max-react-steps`.
- **Model**: standard Ollama API, `qwen2.5:7b` by default; when Ollama isn't installed it degrades to a local rule-decision engine, the workflow still runs, and conclusions stay strictly within facts gathered by tools.
- **Resilience and control**: a failing specialist is isolated to a FAILED step while the rest continue, and the run is marked `COMPLETED_WITH_ERRORS`. The UI supports async progress, interruption, per-step regeneration and skipping, with replayable history and states of `COMPLETED / COMPLETED_WITH_ERRORS / INTERRUPTED`.

## Verification

The 25-row sample in `sample` covers multiple date and amount formats, duplicates, both-sides-filled amounts, missing amounts, invalid dates / amounts, bad codes, large transactions, unbalanced vouchers and reversal entries. xlsx and csv imports produce identical cleaning results:

- **19** valid rows, **5** rejected, **1** duplicate
- **40** issues — **7** ERROR and **8** WARN
- cleaning took **46 ms**; all three exports are valid Excel workbooks
- a full agent run triggers all five specialists, async execution reaches COMPLETED correctly, and regeneration / skip / interrupt / replay match the database
- **19 unit tests pass**, four of them covering immediate stop on cancellation tokens, extra requirements changing tool choice, per-step regeneration isolation and per-step skip isolation

## Running it

Java 17 and MySQL 8.0 are required locally. The `finclean` database is created automatically via JDBC parameters, and `schema.sql` seeds tables and default rules at startup. Build with the bundled Maven via `mvn -B package` to get `target/finclean-platform-1.0.0.jar`, then run `start.bat` or `bash start.sh` and open `http://localhost:8080`. A sample batch is preloaded, so reports and charts are visible immediately.

## Takeaways

This project pushed me to treat data cleaning as a traceable engineering pipeline rather than a pile of scripts: immutable raw rows, parameterized rules, separate status flags and statistics definitions, and a cache that degrades gracefully — every choice serves the goal of explainable results. The multi-agent part was less about letting the model improvise and more about pulling real business capabilities into a tool whitelist, then containing uncertainty inside a single step with isolation, interruption and regeneration.
