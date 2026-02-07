import type { Asset, PublishResult, PublishTask } from "@openclaw/content-core";

import type { PublishAdapter } from "./types.js";

export type TikTokPublisherConfig = {
  enabled: boolean;
  accessToken?: string;
  openId?: string;
  postMode?: "DIRECT_POST" | "MEDIA_UPLOAD";
  privacyLevel?: "PUBLIC_TO_EVERYONE" | "SELF_ONLY" | "FOLLOWER_OF_CREATOR";
  autoAddMusic?: boolean;
  disableComment?: boolean;
  photoCoverIndex?: number;
  dryRun?: boolean;
};

const buildResult = (task: PublishTask, status: PublishResult["status"], errorMessage?: string): PublishResult => ({
  taskId: task.id,
  contentId: task.contentId,
  platform: "tiktok",
  status,
  errorMessage,
});

const pickImageUrls = (assets: Asset[]) =>
  assets
    .filter((asset) => asset.kind === "image")
    .map((asset) => asset.sourceUrl?.trim() || "")
    .filter((url) => url.startsWith("http://") || url.startsWith("https://"));

export const createTikTokPublisher = (config: TikTokPublisherConfig): PublishAdapter => ({
  platform: "tiktok",
  async publish(task) {
    if (!config.enabled) return buildResult(task, "skipped", "tiktok publisher disabled");
    if (config.dryRun) return buildResult(task, "skipped", "tiktok publish dry-run");
    if (!config.accessToken) return buildResult(task, "failed", "missing tiktok accessToken");
    if (!config.openId) return buildResult(task, "failed", "missing tiktok openId");

    const imageUrls = pickImageUrls(task.bundle.assets ?? []);
    if (imageUrls.length === 0) return buildResult(task, "failed", "tiktok requires public image urls");

    const caption = (task.bundle.text ?? "").trim();
    const postMode = config.postMode ?? "DIRECT_POST";
    const privacyLevel = config.privacyLevel ?? "SELF_ONLY";
    const autoAddMusic = config.autoAddMusic ?? false;
    const disableComment = config.disableComment ?? false;
    const photoCoverIndex =
      typeof config.photoCoverIndex === "number" && config.photoCoverIndex >= 0 ? config.photoCoverIndex : undefined;

    try {
      const response = await fetch("https://open.tiktokapis.com/v2/post/publish/content/init/", {
        method: "POST",
        headers: {
          authorization: `Bearer ${config.accessToken}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          open_id: config.openId,
          post_info: {
            title: caption.slice(0, 150),
            description: caption,
            privacy_level: privacyLevel,
            disable_comment: disableComment,
            disable_duet: false,
            disable_stitch: false,
            auto_add_music: autoAddMusic,
          },
          source_info: {
            source: "PULL_FROM_URL",
            photo_images: imageUrls.slice(0, 10),
            photo_cover_index: photoCoverIndex,
          },
          post_mode: postMode,
          media_type: "PHOTO",
        }),
      });
      const text = await response.text();
      if (!response.ok) {
        return buildResult(task, "failed", `tiktok init failed (${response.status}): ${text.slice(0, 200)}`);
      }
      return buildResult(task, "success");
    } catch (error) {
      return buildResult(task, "failed", `tiktok publish error: ${String(error)}`);
    }
  },
});
