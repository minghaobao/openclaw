import type { CrawlerSourceConfig } from "./config.js";
import { ProxyAgent, fetch as undiciFetch } from "undici";

export type FetchRequest = {
  url: string;
  method?: string;
  headers?: Record<string, string>;
  body?: string;
  timeoutMs?: number;
  proxyUrl?: string;
};

export type FetchResponse = {
  url: string;
  status: number;
  headers: Record<string, string>;
  text: string;
};

export type FetchAdapter = (request: FetchRequest, source: CrawlerSourceConfig) => Promise<FetchResponse>;

const toHeaderRecord = (headers: Headers) => {
  const record: Record<string, string> = {};
  headers.forEach((value, key) => {
    record[key.toLowerCase()] = value;
  });
  return record;
};

export const applyLoginHeaders = (request: FetchRequest, source: CrawlerSourceConfig): FetchRequest => {
  if (!source.login) return request;
  const headers = { ...(request.headers ?? {}) };
  if (source.login.strategy === "cookie" && source.login.cookie) {
    headers.cookie = source.login.cookie;
  }
  if (source.login.strategy === "basic" && source.login.username && source.login.password) {
    const token = Buffer.from(`${source.login.username}:${source.login.password}`).toString("base64");
    headers.authorization = `Basic ${token}`;
  }
  if (source.login.strategy === "oauth" && source.login.token) {
    headers.authorization = `Bearer ${source.login.token}`;
  }
  return { ...request, headers };
};

const proxyAgents = new Map<string, ProxyAgent>();
const proxyRoundRobin = new Map<string, number>();

const getProxyAgent = (proxyUrl: string) => {
  const existing = proxyAgents.get(proxyUrl);
  if (existing) return existing;
  const created = new ProxyAgent(proxyUrl);
  proxyAgents.set(proxyUrl, created);
  return created;
};

const resolveProxyUrl = (source: CrawlerSourceConfig) => {
  const urls = (source.antiBot?.proxyUrls ?? []).map((value) => value.trim()).filter(Boolean);
  if (urls.length > 0) {
    const key = source.id;
    const nextIndex = (proxyRoundRobin.get(key) ?? 0) % urls.length;
    proxyRoundRobin.set(key, nextIndex + 1);
    return urls[nextIndex];
  }
  const single = source.antiBot?.proxyUrl?.trim();
  return single && single.length > 0 ? single : undefined;
};

export const resolveSourceProxyUrl = (source: CrawlerSourceConfig) => resolveProxyUrl(source);

export const fetchWithProxy = async (request: FetchRequest, signal?: AbortSignal) => {
  const dispatcher = request.proxyUrl ? getProxyAgent(request.proxyUrl) : undefined;
  return await undiciFetch(request.url, {
    method: request.method ?? "GET",
    headers: request.headers,
    body: request.body,
    dispatcher,
    signal,
  });
};

export const defaultFetchAdapter: FetchAdapter = async (request, source) => {
  const withAuth = applyLoginHeaders(request, source);
  const controller = new AbortController();
  const timeout = withAuth.timeoutMs ?? 30000;
  const timeoutHandle = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetchWithProxy(
      {
        ...withAuth,
        proxyUrl: withAuth.proxyUrl ?? resolveProxyUrl(source),
        timeoutMs: withAuth.timeoutMs,
        body: withAuth.body,
        method: withAuth.method,
        headers: withAuth.headers,
      },
      controller.signal,
    );
    const text = await response.text();
    return {
      url: response.url,
      status: response.status,
      headers: toHeaderRecord(response.headers),
      text,
    };
  } finally {
    clearTimeout(timeoutHandle);
  }
};
