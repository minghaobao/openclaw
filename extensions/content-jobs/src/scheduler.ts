import type { CrawlerConfig } from "@openclaw/content-crawler";
import type { CrawlerRunResult } from "@openclaw/content-crawler";

export type JobLogger = {
  info: (message: string) => void;
  warn: (message: string) => void;
  error: (message: string) => void;
};

export type CrawlJobConfig = {
  enabled: boolean;
  intervalMs: number;
  config: CrawlerConfig;
};

export type PublishJobConfig = {
  enabled: boolean;
  intervalMs: number;
};

export type ContentJobConfig = {
  crawl: CrawlJobConfig;
  publish: PublishJobConfig;
};

export type ContentJobDeps = {
  runCrawler: (config: CrawlerConfig) => Promise<CrawlerRunResult>;
  runPublisher?: () => Promise<void>;
  logger?: JobLogger;
};

export type JobRunState = {
  running: boolean;
  lastStartedAt: string | null;
  lastFinishedAt: string | null;
  lastError: string | null;
  lastResult?: CrawlerRunResult;
};

export type ContentJobState = {
  crawl: JobRunState;
  publish: JobRunState;
};

export type ContentJobScheduler = {
  start: () => void;
  stop: () => void;
  getState: () => ContentJobState;
};

const defaultLogger: JobLogger = {
  info: (message) => console.info(message),
  warn: (message) => console.warn(message),
  error: (message) => console.error(message),
};

export const createContentScheduler = (config: ContentJobConfig, deps: ContentJobDeps): ContentJobScheduler => {
  const logger = deps.logger ?? defaultLogger;
  let crawlTimer: NodeJS.Timeout | null = null;
  let publishTimer: NodeJS.Timeout | null = null;
  let crawlRunning = false;
  let publishRunning = false;
  const crawlState: JobRunState = {
    running: false,
    lastStartedAt: null,
    lastFinishedAt: null,
    lastError: null,
  };
  const publishState: JobRunState = {
    running: false,
    lastStartedAt: null,
    lastFinishedAt: null,
    lastError: null,
  };

  const startCrawl = () => {
    if (!config.crawl.enabled) return;
    const run = async () => {
      if (crawlRunning) return;
      crawlRunning = true;
      crawlState.running = true;
      crawlState.lastStartedAt = new Date().toISOString();
      crawlState.lastError = null;
      try {
        const result = await deps.runCrawler(config.crawl.config);
        logger.info(`[jobs] crawl done fetched=${result.fetched} stored=${result.stored} skipped=${result.skipped} errors=${result.errors}`);
        crawlState.lastResult = result;
      } catch (error) {
        logger.error(`[jobs] crawl failed: ${String(error)}`);
        crawlState.lastError = error instanceof Error ? error.message : String(error);
      } finally {
        crawlRunning = false;
        crawlState.running = false;
        crawlState.lastFinishedAt = new Date().toISOString();
      }
    };
    crawlTimer = setInterval(run, config.crawl.intervalMs);
    void run();
  };

  const startPublish = () => {
    if (!config.publish.enabled || !deps.runPublisher) return;
    const run = async () => {
      if (publishRunning) return;
      publishRunning = true;
      publishState.running = true;
      publishState.lastStartedAt = new Date().toISOString();
      publishState.lastError = null;
      try {
        await deps.runPublisher();
        logger.info("[jobs] publish done");
      } catch (error) {
        logger.error(`[jobs] publish failed: ${String(error)}`);
        publishState.lastError = error instanceof Error ? error.message : String(error);
      } finally {
        publishRunning = false;
        publishState.running = false;
        publishState.lastFinishedAt = new Date().toISOString();
      }
    };
    publishTimer = setInterval(run, config.publish.intervalMs);
    void run();
  };

  return {
    start() {
      startCrawl();
      startPublish();
    },
    stop() {
      if (crawlTimer) clearInterval(crawlTimer);
      if (publishTimer) clearInterval(publishTimer);
      crawlTimer = null;
      publishTimer = null;
    },
    getState() {
      return {
        crawl: { ...crawlState },
        publish: { ...publishState },
      };
    },
  };
};
