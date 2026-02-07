import { createHmac, randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";

import type { PublishResult, PublishTask } from "@openclaw/content-core";

import type { PublishAdapter } from "./types.js";

type OAuth1Config = {
  consumerKey: string;
  consumerSecret: string;
  accessToken: string;
  accessTokenSecret: string;
};

export type XPublisherConfig = {
  enabled: boolean;
  accessToken?: string;
  bearerToken?: string;
  oauth1?: OAuth1Config;
  dryRun?: boolean;
};

const buildResult = (task: PublishTask, status: PublishResult["status"], errorMessage?: string): PublishResult => ({
  taskId: task.id,
  contentId: task.contentId,
  platform: "x",
  status,
  errorMessage,
});

const encode = (value: string) =>
  encodeURIComponent(value)
    .replace(/[!*'()]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`);

const buildOAuth1Header = (
  method: string,
  url: string,
  params: Record<string, string>,
  credentials: OAuth1Config,
) => {
  const baseUrl = url.split("?")[0];
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const nonce = randomBytes(16).toString("hex");
  const oauthParams: Record<string, string> = {
    oauth_consumer_key: credentials.consumerKey,
    oauth_nonce: nonce,
    oauth_signature_method: "HMAC-SHA1",
    oauth_timestamp: timestamp,
    oauth_token: credentials.accessToken,
    oauth_version: "1.0",
  };

  const signatureParams = { ...params, ...oauthParams };
  const sorted = Object.entries(signatureParams)
    .map(([key, value]) => [encode(key), encode(value)])
    .sort(([aKey, aVal], [bKey, bVal]) => (aKey === bKey ? aVal.localeCompare(bVal) : aKey.localeCompare(bKey)));
  const paramString = sorted.map(([key, value]) => `${key}=${value}`).join("&");
  const baseString = [method.toUpperCase(), encode(baseUrl), encode(paramString)].join("&");
  const signingKey = `${encode(credentials.consumerSecret)}&${encode(credentials.accessTokenSecret)}`;
  const signature = createHmac("sha1", signingKey).update(baseString).digest("base64");

  const headerParams = { ...oauthParams, oauth_signature: signature };
  const header = Object.entries(headerParams)
    .map(([key, value]) => `${encode(key)}="${encode(value)}"`)
    .join(", ");
  return `OAuth ${header}`;
};

const pickAuth = (config: XPublisherConfig) => {
  if (config.oauth1) return { type: "oauth1", credentials: config.oauth1 } as const;
  const token = config.accessToken ?? config.bearerToken;
  if (token) return { type: "bearer", token } as const;
  return null;
};

const buildAuthHeaders = (
  auth: ReturnType<typeof pickAuth>,
  method: string,
  url: string,
  params: Record<string, string>,
) => {
  if (!auth) return {};
  if (auth.type === "bearer") return { authorization: `Bearer ${auth.token}` };
  return { authorization: buildOAuth1Header(method, url, params, auth.credentials) };
};

const fetchJson = async (url: string, init: RequestInit) => {
  const response = await fetch(url, init);
  const text = await response.text();
  if (!response.ok) {
    throw new Error(`x api ${response.status}: ${text.slice(0, 200)}`);
  }
  if (!text.trim()) return {};
  return JSON.parse(text);
};

const getMediaCategory = (mimeType?: string) => {
  if (!mimeType) return "tweet_image";
  if (mimeType.startsWith("video/")) return "tweet_video";
  return "tweet_image";
};

const uploadMedia = async (assetPath: string, mimeType: string | undefined, auth: ReturnType<typeof pickAuth>) => {
  if (!auth || auth.type !== "oauth1") {
    throw new Error("x media upload requires oauth1 credentials");
  }

  const media = await readFile(assetPath);
  const totalBytes = media.length;
  const mediaType = mimeType ?? "application/octet-stream";
  const mediaCategory = getMediaCategory(mediaType);
  const uploadUrl = "https://upload.twitter.com/1.1/media/upload.json";

  const initParams = {
    command: "INIT",
    total_bytes: totalBytes.toString(),
    media_type: mediaType,
    media_category: mediaCategory,
  };
  const initHeaders = {
    ...buildAuthHeaders(auth, "POST", uploadUrl, initParams),
    "content-type": "application/x-www-form-urlencoded",
  };
  const initBody = new URLSearchParams(initParams).toString();
  const initResponse = await fetchJson(uploadUrl, { method: "POST", headers: initHeaders, body: initBody });
  const mediaId = initResponse.media_id_string as string | undefined;
  if (!mediaId) {
    throw new Error("x media init failed: missing media_id");
  }

  const chunkSize = 5 * 1024 * 1024;
  let segmentIndex = 0;
  for (let offset = 0; offset < media.length; offset += chunkSize) {
    const chunk = media.subarray(offset, Math.min(offset + chunkSize, media.length));
    const appendParams = {
      command: "APPEND",
      media_id: mediaId,
      segment_index: segmentIndex.toString(),
    };
    const form = new FormData();
    form.set("command", appendParams.command);
    form.set("media_id", appendParams.media_id);
    form.set("segment_index", appendParams.segment_index);
    form.set("media", new Blob([chunk]));
    const appendHeaders = buildAuthHeaders(auth, "POST", uploadUrl, appendParams);
    await fetchJson(uploadUrl, { method: "POST", headers: appendHeaders, body: form });
    segmentIndex += 1;
  }

  const finalizeParams = { command: "FINALIZE", media_id: mediaId };
  const finalizeHeaders = {
    ...buildAuthHeaders(auth, "POST", uploadUrl, finalizeParams),
    "content-type": "application/x-www-form-urlencoded",
  };
  const finalizeBody = new URLSearchParams(finalizeParams).toString();
  const finalizeResponse = await fetchJson(uploadUrl, { method: "POST", headers: finalizeHeaders, body: finalizeBody });

  if (finalizeResponse.processing_info?.state) {
    let state = finalizeResponse.processing_info.state as string;
    let attempts = 0;
    while ((state === "pending" || state === "in_progress") && attempts < 5) {
      const wait = Number(finalizeResponse.processing_info.check_after_secs ?? 5);
      await new Promise((resolve) => setTimeout(resolve, Math.max(1, wait) * 1000));
      const statusParams = { command: "STATUS", media_id: mediaId };
      const statusHeaders = buildAuthHeaders(auth, "GET", uploadUrl, statusParams);
      const statusUrl = `${uploadUrl}?${new URLSearchParams(statusParams).toString()}`;
      const statusResponse = await fetchJson(statusUrl, { method: "GET", headers: statusHeaders });
      state = statusResponse.processing_info?.state ?? state;
      if (state === "failed") {
        throw new Error("x media processing failed");
      }
      attempts += 1;
    }
  }

  return mediaId;
};

const buildTweetPayload = (task: PublishTask, mediaIds: string[]) => {
  const payload: Record<string, unknown> = {
    text: task.bundle.text ?? "",
  };
  if (mediaIds.length > 0) {
    payload.media = { media_ids: mediaIds };
  }
  return payload;
};

export const createXPublisher = (config: XPublisherConfig): PublishAdapter => ({
  platform: "x",
  async publish(task) {
    if (!config.enabled) {
      return buildResult(task, "skipped", "x publisher disabled");
    }
    const auth = pickAuth(config);
    if (!auth) {
      return buildResult(task, "failed", "missing x credentials");
    }
    if (config.dryRun) {
      return buildResult(task, "skipped", "x publish dry-run");
    }

    const hasAssets = task.bundle.assets.length > 0;
    if (hasAssets && auth.type !== "oauth1") {
      return buildResult(task, "failed", "x media upload requires oauth1 credentials");
    }

    try {
      const mediaIds: string[] = [];
      for (const asset of task.bundle.assets) {
        if (!asset.localPath) {
          return buildResult(task, "failed", "asset missing localPath");
        }
        const mediaId = await uploadMedia(asset.localPath, asset.mimeType, auth);
        mediaIds.push(mediaId);
      }

      const tweetUrl = "https://api.twitter.com/2/tweets";
      const payload = buildTweetPayload(task, mediaIds);
      const params: Record<string, string> = {};
      const headers = {
        ...buildAuthHeaders(auth, "POST", tweetUrl, params),
        "content-type": "application/json",
      };
      const response = await fetchJson(tweetUrl, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });

      const tweetId = response.data?.id as string | undefined;
      return {
        taskId: task.id,
        contentId: task.contentId,
        platform: "x",
        status: "success",
        remoteId: tweetId,
        publishedAt: new Date().toISOString(),
      };
    } catch (error) {
      return buildResult(task, "failed", `x publish error: ${String(error)}`);
    }
  },
});
