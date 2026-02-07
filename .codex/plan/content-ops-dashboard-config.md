# Content Ops Dashboard Config & Automation Plan

Context
- Scope: clawAdmin dashboard only (no OpenClaw control UI changes).
- Need: multi-source, multi-account, multi-task automation with scheduling, filters, retries, dedupe.
- Constraints: credentials stored in config, token required, per-task concurrency=5, retries=5, dedupe fields=title+content.

Plan
1) Extend config schema + parser
- Files: extensions/content-ops/openclaw.plugin.json, extensions/content-ops/src/config.ts
- Add publish.accounts[], tasks[], automation defaults, dedupe fields, task scheduling (cron/interval), filters, retries.
- Defaults: maxConcurrency=5, retryLimit=5, dedupe fields ["title", "content"].

2) Crawler filtering & task execution
- Files: extensions/content-crawler/src/config.ts, extensions/content-crawler/src/pipeline.ts
- Add task-level filters, apply before store.
- Integrate task context to pipeline.

3) Multi-task scheduler
- File: extensions/content-ops/src/runtime.ts
- Create per-task run with concurrency cap + retry policy and update task state.
- Status returns per-task state.

4) Publisher stub per account
- Files: extensions/social-publisher/* (if needed), extensions/content-ops/src/runtime.ts
- Map tasks to accounts/platforms, record publish results, retry counter.

5) Dashboard UI
- File: extensions/content-ops/src/dashboard.ts
- Left nav: OpenClaw links + token + control base.
- Right: status, tasks table, sources/accounts editors, filters, retries, JSON editor.

6) Enforce token
- File: extensions/content-ops/src/http.ts
- Ensure API requires token.

7) Self-check
- Validate config parsing, dashboard renders, API returns task states.
