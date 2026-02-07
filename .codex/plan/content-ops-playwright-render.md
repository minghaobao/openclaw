# Content Ops: Playwright Render Mode + X Dry-Run Demo

## Context

- 独立端口 `18790` 运行 `clawAdmin`（Content Ops Dashboard），用于多来源抓取、标准化入库、任务调度与发布。
- 需求：默认轻量 HTTP 抓取；对特定 Source（优先 X Trending）可选启用 Playwright 渲染抓取；发布端到端示范优先 X（先 dry-run 打通可观测闭环）。

## Goals

1. Source 级别可配置 `renderMode`：`http`（默认）/ `playwright`（可选）。
2. Playwright 渲染抓取 best-effort：支持 UA/headers、代理（http/https/socks）、可选等待 selector/等待 ms、超时；失败时给出清晰错误。
3. Pipeline 在 `renderMode=playwright` 时走 renderer，其余保持现状，最小影响范围。
4. Dashboard（Sources > Parser）暴露 render 配置项，并通过 `openclaw.plugin.json` schema 校验不丢配置。
5. 增加最小测试覆盖：验证 renderMode 会触发 renderer 调用。

## Plan (atomic)

1. `extensions/content-crawler/src/config.ts`
   - 扩展 `ParserConfig`：新增 `renderMode` 与 `render`（waitMs/waitSelector/timeoutMs）。
2. `extensions/content-crawler/src/render.playwright.ts`
   - 新增 `renderHtmlWithPlaywright`：返回 `FetchResponse`（status/headers/text）。
3. `extensions/content-crawler/src/pipeline.ts`
   - 引入 renderer：当 `source.parser.renderMode === "playwright"` 调用；并在 `CrawlerDeps` 增加可注入 renderer。
4. `extensions/content-ops/src/config.ts`
   - `readSource()` 解析/保留 parser render 配置。
5. `extensions/content-ops/src/dashboard.ts`
   - Sources > Parser 区新增 render fields。
6. `extensions/content-ops/openclaw.plugin.json`
   - 更新 schema：允许 parser.renderMode + parser.render.*。
7. `extensions/content-crawler/package.json`
   - 增加依赖 `playwright-core`（版本与 root 对齐）。
8. Tests
   - 新增 `extensions/content-crawler/src/pipeline.render-mode.test.ts`（mock renderer，不触网）。
   - 运行 `pnpm exec vitest -c vitest.extensions.config.ts --run`。

