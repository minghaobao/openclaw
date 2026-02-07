import type { DedupeField, SourceKind } from "@openclaw/content-core";

export type { DedupeField } from "@openclaw/content-core";

export type LoginConfig = {
  strategy: "cookie" | "basic" | "oauth";
  cookie?: string;
  username?: string;
  password?: string;
  token?: string;
};

export type CaptchaProvider = "2captcha" | "anticaptcha";

export type CaptchaInjectConfig = {
  type: "header" | "query";
  name?: string;
};

export type CaptchaConfig = {
  provider: CaptchaProvider;
  apiKey: string;
  siteKey: string;
  pageUrl: string;
  inject?: CaptchaInjectConfig;
};

export type AntiBotConfig = {
  proxyUrl?: string;
  proxyUrls?: string[];
  captchaProvider?: string;
  captcha?: CaptchaConfig;
  captchas?: CaptchaConfig[];
};

export type ParserMode = "basic" | "wikipedia" | "github" | "x_trending";

export type BasicParserOptions = {
  titlePattern?: string;
  bodyPattern?: string;
};

export type RenderMode = "http" | "playwright";

export type PlaywrightRenderConfig = {
  waitMs?: number;
  waitSelector?: string;
  timeoutMs?: number;
};

export type ParserConfig = {
  mode?: ParserMode;
  options?: BasicParserOptions;
  renderMode?: RenderMode;
  render?: PlaywrightRenderConfig;
};

export type CrawlerSourceConfig = {
  id: string;
  kind: SourceKind;
  label?: string;
  urls?: string[];
  keywords?: string[];
  searchUrlTemplate?: string;
  login?: LoginConfig;
  antiBot?: AntiBotConfig;
  parser?: ParserConfig;
  rateLimitPerMinute?: number;
};

export type AssetDownloadConfig = {
  enabled: boolean;
  directory: string;
  concurrency?: number;
  maxBytes?: number;
  maxAssets?: number;
  allowImages?: boolean;
  allowVideos?: boolean;
};

export type CrawlerConfig = {
  concurrency: number;
  maxPerRun?: number;
  userAgent?: string;
  assetDownload?: AssetDownloadConfig;
  sources: CrawlerSourceConfig[];
  filters?: CrawlerFilterConfig;
  dedupe?: CrawlerDedupeConfig;
};

export type CrawlerFilterConfig = {
  includeKeywords?: string[];
  excludeKeywords?: string[];
  titlePattern?: string;
  bodyPattern?: string;
  minLength?: number;
  maxLength?: number;
};

export type CrawlerDedupeConfig = {
  fields: DedupeField[];
};
