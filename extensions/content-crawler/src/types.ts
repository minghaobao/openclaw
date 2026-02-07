import type { CrawlerSourceConfig } from "./config.js";
import type { FetchRequest, FetchResponse } from "./fetcher.js";

export type CrawlerLogger = {
  info: (message: string) => void;
  warn: (message: string) => void;
  error: (message: string) => void;
  debug?: (message: string) => void;
};

export type AntiBotHandler = {
  prepareRequest?: (request: FetchRequest, source: CrawlerSourceConfig) => Promise<FetchRequest> | FetchRequest;
  handleResponse?: (response: FetchResponse, source: CrawlerSourceConfig) => Promise<void> | void;
};
