# Task: content-ops-tasktype-followlinks

## Context
Add per-task task type (single/crawler) and follow-links support in Content Ops. Update config parsing, dashboard UI, and runtime behavior with minimal changes.

## Plan
1. Extend ContentTaskConfig to include taskType and followLinks, add defaults in config parsing.
2. Update runtime to apply taskType + followLinks behavior when building crawler sources.
3. Update dashboard task editor to edit taskType + followLinks and default values on new tasks.

## Files
- extensions/content-ops/src/config.ts
- extensions/content-ops/src/runtime.ts
- extensions/content-ops/src/dashboard.ts
