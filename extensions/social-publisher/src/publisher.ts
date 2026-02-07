import type { PublishResult, PublishTask } from "@openclaw/content-core";

import type { PublishAdapter, SocialPublisher } from "./types.js";

const buildResult = (task: PublishTask, status: PublishResult["status"], errorMessage?: string): PublishResult => ({
  taskId: task.id,
  contentId: task.contentId,
  platform: task.target.platform,
  status,
  errorMessage,
});

const validateTask = (task: PublishTask) => {
  const hasText = Boolean(task.bundle.text && task.bundle.text.trim());
  const hasAssets = task.bundle.assets.length > 0;
  return hasText || hasAssets;
};

export const createSocialPublisher = (adapters: PublishAdapter[]): SocialPublisher => {
  const map = new Map<string, PublishAdapter>();
  for (const adapter of adapters) {
    map.set(adapter.platform, adapter);
  }

  return {
    async publish(task) {
      if (!validateTask(task)) {
        return buildResult(task, "failed", "empty publish bundle");
      }

      const adapter = map.get(task.target.platform);
      if (!adapter) {
        return buildResult(task, "skipped", `missing adapter for ${task.target.platform}`);
      }

      return adapter.publish(task);
    },
  };
};
