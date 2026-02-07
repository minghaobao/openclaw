import { createHash } from "node:crypto";
import { mkdir, writeFile, access } from "node:fs/promises";
import path from "node:path";

import type { Asset } from "@openclaw/content-core";

import type { AssetDownloadConfig, CrawlerSourceConfig } from "./config.js";
import type { FetchRequest } from "./fetcher.js";
import { applyLoginHeaders, fetchWithProxy, resolveSourceProxyUrl } from "./fetcher.js";
import { runWithConcurrency } from "./concurrency.js";
import type { AntiBotHandler, CrawlerLogger } from "./types.js";

const imageExtensions = new Set([".png", ".jpg", ".jpeg", ".gif", ".webp", ".bmp", ".svg"]);
const videoExtensions = new Set([".mp4", ".webm", ".mov", ".m4v", ".avi", ".mkv"]);

const mimeExtensions: Record<string, string> = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/gif": ".gif",
  "image/webp": ".webp",
  "image/bmp": ".bmp",
  "image/svg+xml": ".svg",
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "video/quicktime": ".mov",
};

export type AssetCandidate = {
  url: string;
  kind: "image" | "video";
};

export type AssetDownloadDeps = {
  logger?: CrawlerLogger;
  antiBot?: AntiBotHandler;
  userAgent?: string;
};

const normalizeUrl = (url: string, baseUrl: string) => {
  try {
    return new URL(url, baseUrl).toString();
  } catch {
    return null;
  }
};

const extractAttribute = (tag: string, name: string) => {
  const matcher = new RegExp(`${name}\\s*=\\s*["']([^"']+)["']`, "i");
  return tag.match(matcher)?.[1] ?? null;
};

const guessKindFromUrl = (url: string): "image" | "video" | null => {
  const ext = path.extname(url.split("?")[0]).toLowerCase();
  if (imageExtensions.has(ext)) return "image";
  if (videoExtensions.has(ext)) return "video";
  return null;
};

export const extractAssetCandidates = (html: string, pageUrl: string): AssetCandidate[] => {
  const candidates: AssetCandidate[] = [];
  const pushCandidate = (url: string | null, kind: "image" | "video") => {
    if (!url) return;
    const normalized = normalizeUrl(url, pageUrl);
    if (!normalized) return;
    candidates.push({ url: normalized, kind });
  };

  for (const match of html.matchAll(/<img\b[^>]*>/gi)) {
    pushCandidate(extractAttribute(match[0], "src"), "image");
  }

  for (const match of html.matchAll(/<video\b[^>]*>/gi)) {
    const src = extractAttribute(match[0], "src");
    pushCandidate(src, "video");
  }

  for (const match of html.matchAll(/<source\b[^>]*>/gi)) {
    const src = extractAttribute(match[0], "src");
    const type = extractAttribute(match[0], "type");
    const kind = type?.startsWith("video/") ? "video" : guessKindFromUrl(src ?? "") ?? null;
    if (kind) pushCandidate(src, kind);
  }

  return candidates;
};

const inferExtension = (url: string, mimeType?: string | null) => {
  const extFromUrl = path.extname(url.split("?")[0]);
  if (extFromUrl) return extFromUrl;
  if (mimeType) {
    const normalized = mimeType.split(";")[0].trim().toLowerCase();
    if (mimeExtensions[normalized]) return mimeExtensions[normalized];
  }
  return ".bin";
};

const ensureDir = async (dir: string) => {
  await mkdir(dir, { recursive: true });
};

const safeWriteFile = async (filePath: string, data: Uint8Array) => {
  try {
    await access(filePath);
    return;
  } catch {
    await writeFile(filePath, data);
  }
};

const toHeaderRecord = (headers: Headers) => {
  const record: Record<string, string> = {};
  headers.forEach((value, key) => {
    record[key.toLowerCase()] = value;
  });
  return record;
};

const isAllowedKind = (kind: "image" | "video", config: AssetDownloadConfig) => {
  if (kind === "image") return config.allowImages !== false;
  if (kind === "video") return config.allowVideos !== false;
  return false;
};

export const downloadAssets = async (
  candidates: AssetCandidate[],
  config: AssetDownloadConfig,
  source: CrawlerSourceConfig,
  deps: AssetDownloadDeps,
): Promise<Asset[]> => {
  if (!config.enabled) return [];

  const logger = deps.logger;
  const assets: Asset[] = [];
  const maxAssets = config.maxAssets ?? candidates.length;
  const headersBase = deps.userAgent ? { "user-agent": deps.userAgent } : undefined;
  const concurrency = config.concurrency ?? 2;
  const seen = new Set<string>();

  const queue = candidates.filter((candidate) => isAllowedKind(candidate.kind, config)).slice(0, maxAssets);

  await runWithConcurrency(queue, concurrency, async (candidate) => {
    if (seen.has(candidate.url)) return;
    seen.add(candidate.url);

    const request: FetchRequest = {
      url: candidate.url,
      headers: headersBase,
    };

    const withAuth = applyLoginHeaders(request, source);
    const finalRequest = deps.antiBot?.prepareRequest
      ? await deps.antiBot.prepareRequest(withAuth, source)
      : withAuth;

    try {
      const response = await fetchWithProxy(
        {
          url: finalRequest.url,
          method: "GET",
          headers: finalRequest.headers,
          proxyUrl: finalRequest.proxyUrl ?? resolveSourceProxyUrl(source),
        },
      );

      if (deps.antiBot?.handleResponse) {
        await deps.antiBot.handleResponse(
          {
            url: response.url,
            status: response.status,
            headers: toHeaderRecord(response.headers),
            text: "",
          },
          source,
        );
      }

      if (!response.ok) {
        logger?.warn?.(`[crawler] asset fetch failed ${response.status} ${finalRequest.url}`);
        return;
      }

      const contentLength = response.headers.get("content-length");
      if (contentLength && config.maxBytes && Number(contentLength) > config.maxBytes) {
        logger?.warn?.(`[crawler] asset too large ${finalRequest.url}`);
        return;
      }

      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      if (config.maxBytes && buffer.length > config.maxBytes) {
        logger?.warn?.(`[crawler] asset too large ${finalRequest.url}`);
        return;
      }

      const checksum = createHash("sha256").update(buffer).digest("hex");
      const mimeType = response.headers.get("content-type")?.split(";")[0].trim();
      const extension = inferExtension(candidate.url, mimeType);
      const dir = path.join(config.directory, source.id, candidate.kind);
      await ensureDir(dir);
      const filePath = path.join(dir, `${checksum}${extension}`);
      await safeWriteFile(filePath, buffer);

      assets.push({
        id: checksum,
        kind: candidate.kind,
        sourceUrl: candidate.url,
        localPath: filePath,
        mimeType: mimeType ?? undefined,
        sizeBytes: buffer.length,
        checksum,
      });
    } catch (error) {
      logger?.warn?.(`[crawler] asset download failed ${candidate.url}: ${String(error)}`);
    }
  });

  return assets;
};
