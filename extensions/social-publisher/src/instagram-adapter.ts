import type { Asset, PublishResult, PublishTask } from "@openclaw/content-core";

import type { PublishAdapter } from "./types.js";

export type InstagramPublisherConfig = {
  enabled: boolean;
  igUserId?: string;
  accessToken?: string;
  apiVersion?: string;
  dryRun?: boolean;
};

const buildResult = (task: PublishTask, status: PublishResult["status"], errorMessage?: string): PublishResult => ({
  taskId: task.id,
  contentId: task.contentId,
  platform: "instagram",
  status,
  errorMessage,
});

const pickImageUrls = (assets: Asset[]) =>
  assets
    .filter((asset) => asset.kind === "image")
    .map((asset) => asset.sourceUrl?.trim() ?? "")
    .filter((url) => url.startsWith("http://") || url.startsWith("https://"));

const resolveImageUrl = (url?: string) => {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://")) return null;
  return trimmed;
};

const createImageContainer = async (
  baseUrl: string,
  igUserId: string,
  accessToken: string,
  imageUrl: string,
  isCarousel: boolean,
) => {
  const response = await fetch(`${baseUrl}/${igUserId}/media`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      image_url: imageUrl,
      is_carousel_item: isCarousel ? true : undefined,
      access_token: accessToken,
    }),
  });
  const text = await response.text();
  if (!response.ok) {
    throw new Error(`instagram create failed (${response.status}): ${text.slice(0, 200)}`);
  }
  const payload = text ? JSON.parse(text) : {};
  const creationId = payload?.id || payload?.creation_id;
  if (!creationId) throw new Error("instagram create missing creation_id");
  return creationId as string;
};

const buildCaption = (task: PublishTask) => (task.bundle.text ?? "").trim();

export const createInstagramPublisher = (config: InstagramPublisherConfig): PublishAdapter => ({
  platform: "instagram",
  async publish(task) {
    if (!config.enabled) return buildResult(task, "skipped", "instagram publisher disabled");
    if (config.dryRun) return buildResult(task, "skipped", "instagram publish dry-run");
    if (!config.igUserId) return buildResult(task, "failed", "missing instagram igUserId");
    if (!config.accessToken) return buildResult(task, "failed", "missing instagram accessToken");

    const imageUrls = pickImageUrls(task.bundle.assets ?? [])
      .map((url) => resolveImageUrl(url))
      .filter((url): url is string => Boolean(url));
    if (imageUrls.length === 0) return buildResult(task, "failed", "instagram requires a public image url");

    const apiVersion = config.apiVersion?.trim() || "v20.0";
    const baseUrl = `https://graph.instagram.com/${apiVersion}`;

    try {
      const caption = buildCaption(task);
      const creationId =
        imageUrls.length > 1
          ? await (async () => {
              const childIds = [];
              for (const url of imageUrls.slice(0, 10)) {
                childIds.push(await createImageContainer(baseUrl, config.igUserId, config.accessToken, url, true));
              }
              const carouselResponse = await fetch(`${baseUrl}/${config.igUserId}/media`, {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({
                  media_type: "CAROUSEL",
                  children: childIds.join(","),
                  caption,
                  access_token: config.accessToken,
                }),
              });
              const carouselText = await carouselResponse.text();
              if (!carouselResponse.ok) {
                throw new Error(`instagram carousel failed (${carouselResponse.status}): ${carouselText.slice(0, 200)}`);
              }
              const payload = carouselText ? JSON.parse(carouselText) : {};
              const id = payload?.id || payload?.creation_id;
              if (!id) throw new Error("instagram carousel missing creation_id");
              return id as string;
            })()
          : await createImageContainer(baseUrl, config.igUserId, config.accessToken, imageUrls[0], false);

      const publishResponse = await fetch(`${baseUrl}/${config.igUserId}/media_publish`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          creation_id: creationId,
          access_token: config.accessToken,
        }),
      });
      const publishText = await publishResponse.text();
      if (!publishResponse.ok) {
        return buildResult(task, "failed", `instagram publish failed (${publishResponse.status}): ${publishText.slice(0, 200)}`);
      }
      const publishPayload = publishText ? JSON.parse(publishText) : {};
      return { ...buildResult(task, "success"), remoteId: publishPayload?.id };
    } catch (error) {
      return buildResult(task, "failed", `instagram publish error: ${String(error)}`);
    }
  },
});
