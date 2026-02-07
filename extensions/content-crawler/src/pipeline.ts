import type { ContentStore, RawContent } from "@openclaw/content-core";
import { attachContentFingerprint, createRawFingerprint } from "@openclaw/content-core";

import type { CrawlerConfig, CrawlerFilterConfig, CrawlerSourceConfig } from "./config.js";
import type { FetchAdapter, FetchRequest, FetchResponse } from "./fetcher.js";
import { defaultFetchAdapter } from "./fetcher.js";
import type { ParsedContent } from "./parser.js";
import { parseBasicHtml, parseGithubHtml, parseWikipediaHtml, parseXTrendingHtml } from "./parser.js";
import { downloadAssets, extractAssetCandidates } from "./assets.js";
import { runWithConcurrency } from "./concurrency.js";
import type { AntiBotHandler, CrawlerLogger } from "./types.js";
import { renderHtmlWithPlaywright } from "./render.playwright.js";

export type CrawlerDeps = {
  store: ContentStore;
  fetcher?: FetchAdapter;
  renderer?: (request: FetchRequest, source: CrawlerSourceConfig) => Promise<FetchResponse>;
  antiBot?: AntiBotHandler;
  parser?: (response: FetchResponse, source: CrawlerSourceConfig) => ParsedContent;
  logger?: CrawlerLogger;
};

export type CrawlerRunResult = {
  attempted: number;
  fetched: number;
  stored: number;
  skipped: number;
  errors: number;
};

const defaultLogger: CrawlerLogger = {
  info: (message) => console.info(message),
  warn: (message) => console.warn(message),
  error: (message) => console.error(message),
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const createRateLimiter = (rateLimitPerMinute?: number) => {
  if (!rateLimitPerMinute || rateLimitPerMinute <= 0) {
    return async () => {};
  }
  const minIntervalMs = Math.max(1, Math.floor(60000 / rateLimitPerMinute));
  let lastAt = 0;
  let chain = Promise.resolve();
  return async () => {
    await (chain = chain.then(async () => {
      const now = Date.now();
      const wait = Math.max(0, lastAt + minIntervalMs - now);
      if (wait > 0) await sleep(wait);
      lastAt = Date.now();
    }));
  };
};

const normalizeText = (value?: string | null) =>
  (value ?? "").trim().toLowerCase();

const createFilterMatcher = (filters: CrawlerFilterConfig | undefined, logger: CrawlerLogger) => {
  if (!filters) return null;
  const includeKeywords = (filters.includeKeywords ?? [])
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);
  const excludeKeywords = (filters.excludeKeywords ?? [])
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);
  const minLength = typeof filters.minLength === "number" ? filters.minLength : undefined;
  const maxLength = typeof filters.maxLength === "number" ? filters.maxLength : undefined;

  const compilePattern = (pattern: string | undefined, label: string) => {
    if (!pattern) return undefined;
    try {
      return new RegExp(pattern, "i");
    } catch (error) {
      logger.warn(`[crawler] invalid ${label} pattern: ${String(error)}`);
      return undefined;
    }
  };

  const titlePattern = compilePattern(filters.titlePattern, "title");
  const bodyPattern = compilePattern(filters.bodyPattern, "body");

  return (parsed: ParsedContent) => {
    const combined = `${parsed.title ?? ""}\n${parsed.text ?? ""}`.toLowerCase();
    if (includeKeywords.length && !includeKeywords.some((keyword) => combined.includes(keyword))) {
      return false;
    }
    if (excludeKeywords.length && excludeKeywords.some((keyword) => combined.includes(keyword))) {
      return false;
    }
    if (titlePattern && !titlePattern.test(parsed.title ?? "")) return false;
    if (bodyPattern && !bodyPattern.test(parsed.text ?? "")) return false;

    const bodyLength = normalizeText(parsed.text).length;
    if (minLength !== undefined && bodyLength < minLength) return false;
    if (maxLength !== undefined && bodyLength > maxLength) return false;
    return true;
  };
};

const buildSourceUrls = (source: CrawlerSourceConfig) => {
  const urls = new Set<string>();
  for (const url of source.urls ?? []) {
    if (url) urls.add(url);
  }
  if (source.searchUrlTemplate && source.keywords) {
    for (const keyword of source.keywords) {
      const encoded = encodeURIComponent(keyword);
      urls.add(source.searchUrlTemplate.replace("{query}", encoded));
    }
  }
  return Array.from(urls);
};

const defaultParser = (response: FetchResponse, source: CrawlerSourceConfig): ParsedContent => {
  const mode = source.parser?.mode ?? "basic";
  if (mode === "wikipedia") return parseWikipediaHtml(response.text);
  if (mode === "github") return parseGithubHtml(response.text);
  if (mode === "x_trending") return parseXTrendingHtml(response.text);
  return parseBasicHtml(response.text, source.parser?.options);
};

export const runCrawler = async (config: CrawlerConfig, deps: CrawlerDeps): Promise<CrawlerRunResult> => {
  const fetcher = deps.fetcher ?? defaultFetchAdapter;
  const renderer = deps.renderer ?? (async (request, source) => {
    const renderConfig = source.parser?.render;
    return await renderHtmlWithPlaywright(request, {
      userAgent: config.userAgent,
      timeoutMs: renderConfig?.timeoutMs,
      waitMs: renderConfig?.waitMs,
      waitSelector: renderConfig?.waitSelector,
    });
  });
  const parser = deps.parser ?? defaultParser;
  const antiBot = deps.antiBot;
  const logger = deps.logger ?? defaultLogger;
  const store = deps.store;
  const filterMatcher = createFilterMatcher(config.filters, logger);

  const tasks: Array<{ source: CrawlerSourceConfig; url: string }> = [];
  for (const source of config.sources) {
    for (const url of buildSourceUrls(source)) {
      tasks.push({ source, url });
    }
  }

  const max = config.maxPerRun && config.maxPerRun > 0 ? config.maxPerRun : tasks.length;
  const limitedTasks = tasks.slice(0, max);

  const rateLimiters = new Map<string, () => Promise<void>>();
  for (const source of config.sources) {
    rateLimiters.set(source.id, createRateLimiter(source.rateLimitPerMinute));
  }

  const result: CrawlerRunResult = {
    attempted: limitedTasks.length,
    fetched: 0,
    stored: 0,
    skipped: 0,
    errors: 0,
  };

  await runWithConcurrency(limitedTasks, config.concurrency, async ({ source, url }) => {
    const rateLimiter = rateLimiters.get(source.id);
    if (rateLimiter) await rateLimiter();

    const request: FetchRequest = {
      url,
      headers: config.userAgent ? { "user-agent": config.userAgent } : undefined,
    };
    let finalRequest = request;
    if (antiBot?.prepareRequest) {
      finalRequest = await antiBot.prepareRequest(request, source);
    }

    try {
      const response =
        source.parser?.renderMode === "playwright"
          ? await renderer(finalRequest, source)
          : await fetcher(finalRequest, source);
      result.fetched += 1;
      if (antiBot?.handleResponse) {
        await antiBot.handleResponse(response, source);
      }

      if (response.status >= 400) {
        // Treat non-2xx/3xx as an error and skip parsing/storing to avoid persisting challenge/error pages.
        result.errors += 1;
        logger.error(
          `[crawler] failed ${source.id} ${response.url || url}: http ${response.status}`,
        );
        return;
      }

      const parsed = parser(response, source);
      if (!parsed.title && !parsed.text) {
        result.skipped += 1;
        return;
      }
      if (filterMatcher && !filterMatcher(parsed)) {
        result.skipped += 1;
        return;
      }

      const fetchedAt = new Date().toISOString();
      const rawId = createRawFingerprint({
        id: "",
        sourceId: source.id,
        url: response.url,
        fetchedAt,
        title: parsed.title,
        text: parsed.text,
        html: response.text,
      });

      const raw: RawContent = {
        id: rawId,
        sourceId: source.id,
        url: response.url,
        fetchedAt,
        title: parsed.title,
        text: parsed.text,
        html: response.text,
        metadata: {
          status: response.status,
        },
      };

      const assets = config.assetDownload?.enabled
        ? await downloadAssets(
            extractAssetCandidates(response.text, response.url),
            config.assetDownload,
            source,
            {
              logger,
              antiBot,
              userAgent: config.userAgent,
            },
          )
        : [];

      await store.upsertSource({
        id: source.id,
        kind: source.kind,
        label: source.label,
        keywords: source.keywords,
        url: source.urls?.[0],
      });
      await store.upsertRawContent(raw);

      const normalized = attachContentFingerprint(
        {
          sourceId: source.id,
          url: response.url,
          title: parsed.title,
          text: parsed.text,
          bundle: { text: parsed.text, assets },
          rawId: raw.id,
          fetchedAt: raw.fetchedAt,
          tags: source.keywords,
          metadata: {
            status: response.status,
          },
        },
        { fields: config.dedupe?.fields },
      );

      if (assets.length > 0) {
        await store.upsertAssets(assets);
        await store.linkContentAssets(
          normalized.id,
          assets.map((asset) => asset.id),
        );
      }

      const upsert = await store.upsertContent(normalized);
      if (!upsert.isNew) {
        result.skipped += 1;
        return;
      }

      result.stored += 1;
    } catch (error) {
      result.errors += 1;
      logger.error(`[crawler] failed ${source.id} ${url}: ${String(error)}`);
    }
  });

  return result;
};
