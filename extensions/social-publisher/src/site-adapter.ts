import { createHash } from "node:crypto";

import type { PublishResult, PublishTask } from "@openclaw/content-core";

import type { PublishAdapter } from "./types.js";

export type SitePublisherConfig = {
  enabled: boolean;
  endpoint?: string;
  method?: "POST" | "PUT";
  authToken?: string;
  authHeader?: string;
  idempotencyHeader?: string;
  timeoutMs?: number;
  dryRun?: boolean;
};

const buildResult = (task: PublishTask, status: PublishResult["status"], errorMessage?: string): PublishResult => ({
  taskId: task.id,
  contentId: task.contentId,
  platform: "site",
  status,
  errorMessage,
});

const buildIdempotencyKey = (task: PublishTask) => {
  const source = `${task.id}:${task.contentId ?? ""}:${task.metadata?.contentHash ?? ""}`;
  return createHash("sha256").update(source).digest("hex");
};

const buildAuthHeader = (headerName: string, token: string) => {
  if (headerName.toLowerCase() === "authorization" && !token.toLowerCase().startsWith("bearer ")) {
    return `Bearer ${token}`;
  }
  return token;
};

export const createSitePublisher = (config: SitePublisherConfig): PublishAdapter => ({
  platform: "site",
  async publish(task) {
    if (!config.enabled) return buildResult(task, "skipped", "site publisher disabled");
    if (!config.endpoint) return buildResult(task, "failed", "missing site endpoint");
    if (config.dryRun) return buildResult(task, "skipped", "site publish dry-run");

    const payload = {
      taskId: task.id,
      contentId: task.contentId,
      target: task.target,
      text: task.bundle.text ?? "",
      assets: task.bundle.assets ?? [],
      metadata: task.metadata ?? {},
    };

    const headers: Record<string, string> = {
      "content-type": "application/json",
      [config.idempotencyHeader ?? "Idempotency-Key"]: buildIdempotencyKey(task),
    };

    if (config.authToken) {
      const headerName = config.authHeader ?? "authorization";
      headers[headerName] = buildAuthHeader(headerName, config.authToken);
    }

    const controller = new AbortController();
    const timeout = config.timeoutMs ?? 15000;
    const timeoutHandle = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(config.endpoint, {
        method: config.method ?? "POST",
        headers,
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      if (!response.ok) {
        const text = await response.text();
        return buildResult(task, "failed", `site publish failed (${response.status}): ${text.slice(0, 200)}`);
      }
      return buildResult(task, "success");
    } catch (error) {
      return buildResult(task, "failed", `site publish error: ${String(error)}`);
    } finally {
      clearTimeout(timeoutHandle);
    }
  },
});
