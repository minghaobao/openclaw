import { readFile } from "node:fs/promises";

import type { Asset, PublishResult, PublishTask } from "@openclaw/content-core";

import type { PublishAdapter } from "./types.js";

export type LinkedInPublisherConfig = {
  enabled: boolean;
  accessToken?: string;
  authorUrn?: string;
  visibility?: "PUBLIC" | "CONNECTIONS";
  apiVersion?: string;
  dryRun?: boolean;
};

const buildResult = (task: PublishTask, status: PublishResult["status"], errorMessage?: string): PublishResult => ({
  taskId: task.id,
  contentId: task.contentId,
  platform: "linkedin",
  status,
  errorMessage,
});

const pickImage = (assets: Asset[]) => assets.find((asset) => asset.kind === "image");

const fetchImageBuffer = async (asset: Asset) => {
  if (asset.localPath) {
    return await readFile(asset.localPath);
  }
  if (asset.sourceUrl && (asset.sourceUrl.startsWith("http://") || asset.sourceUrl.startsWith("https://"))) {
    const response = await fetch(asset.sourceUrl);
    if (!response.ok) throw new Error(`image fetch failed (${response.status})`);
    const arrayBuffer = await response.arrayBuffer();
    return Buffer.from(arrayBuffer);
  }
  throw new Error("missing image source");
};

const registerUpload = async (accessToken: string, authorUrn: string) => {
  const response = await fetch("https://api.linkedin.com/v2/assets?action=registerUpload", {
    method: "POST",
    headers: {
      authorization: `Bearer ${accessToken}`,
      "content-type": "application/json",
      "x-restli-protocol-version": "2.0.0",
    },
    body: JSON.stringify({
      registerUploadRequest: {
        recipes: ["urn:li:digitalmediaRecipe:feedshare-image"],
        owner: authorUrn,
        serviceRelationships: [{ relationshipType: "OWNER", identifier: "urn:li:userGeneratedContent" }],
      },
    }),
  });
  const text = await response.text();
  if (!response.ok) {
    throw new Error(`registerUpload failed (${response.status}): ${text.slice(0, 200)}`);
  }
  const payload = text ? JSON.parse(text) : {};
  const upload = payload?.value?.uploadMechanism?.["com.linkedin.digitalmedia.uploading.MediaUploadHttpRequest"];
  const uploadUrl = upload?.uploadUrl;
  const assetUrn = payload?.value?.asset;
  if (!uploadUrl || !assetUrn) throw new Error("registerUpload missing uploadUrl/asset");
  return { uploadUrl, assetUrn };
};

const registerImageUpload = async (accessToken: string, authorUrn: string, apiVersion: string) => {
  const response = await fetch("https://api.linkedin.com/rest/images?action=initializeUpload", {
    method: "POST",
    headers: {
      authorization: `Bearer ${accessToken}`,
      "content-type": "application/json",
      "x-restli-protocol-version": "2.0.0",
      "linkedin-version": apiVersion,
    },
    body: JSON.stringify({
      initializeUploadRequest: {
        owner: authorUrn,
      },
    }),
  });
  const text = await response.text();
  if (!response.ok) {
    throw new Error(`initializeUpload failed (${response.status}): ${text.slice(0, 200)}`);
  }
  const payload = text ? JSON.parse(text) : {};
  const value = payload?.value ?? payload;
  const uploadUrl = value?.uploadUrl;
  const imageUrn = value?.image || value?.asset;
  if (!uploadUrl || !imageUrn) throw new Error("initializeUpload missing uploadUrl/image");
  return { uploadUrl, imageUrn };
};

const uploadImage = async (uploadUrl: string, buffer: Buffer, mimeType?: string) => {
  const response = await fetch(uploadUrl, {
    method: "PUT",
    headers: {
      "content-type": mimeType ?? "application/octet-stream",
      "content-length": buffer.length.toString(),
    },
    body: buffer,
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`image upload failed (${response.status}): ${text.slice(0, 200)}`);
  }
};

const createPost = async (accessToken: string, authorUrn: string, assetUrn: string, text: string, visibility: string) => {
  const response = await fetch("https://api.linkedin.com/v2/ugcPosts", {
    method: "POST",
    headers: {
      authorization: `Bearer ${accessToken}`,
      "content-type": "application/json",
      "x-restli-protocol-version": "2.0.0",
    },
    body: JSON.stringify({
      author: authorUrn,
      lifecycleState: "PUBLISHED",
      specificContent: {
        "com.linkedin.ugc.ShareContent": {
          shareCommentary: { text },
          shareMediaCategory: "IMAGE",
          media: [
            {
              status: "READY",
              media: assetUrn,
            },
          ],
        },
      },
      visibility: {
        "com.linkedin.ugc.MemberNetworkVisibility": visibility,
      },
    }),
  });
  const textBody = await response.text();
  if (!response.ok) {
    throw new Error(`ugcPosts failed (${response.status}): ${textBody.slice(0, 200)}`);
  }
  return textBody;
};

const createMultiImagePost = async (
  accessToken: string,
  authorUrn: string,
  imageUrns: string[],
  text: string,
  visibility: string,
  apiVersion: string,
) => {
  const response = await fetch("https://api.linkedin.com/rest/posts", {
    method: "POST",
    headers: {
      authorization: `Bearer ${accessToken}`,
      "content-type": "application/json",
      "x-restli-protocol-version": "2.0.0",
      "linkedin-version": apiVersion,
    },
    body: JSON.stringify({
      author: authorUrn,
      commentary: text,
      visibility,
      distribution: {
        feedDistribution: "MAIN_FEED",
        targetEntities: [],
        thirdPartyDistributionChannels: [],
      },
      lifecycleState: "PUBLISHED",
      isReshareDisabledByAuthor: false,
      content: {
        multiImage: {
          images: imageUrns.map((id) => ({ id })),
        },
      },
    }),
  });
  const textBody = await response.text();
  if (!response.ok) {
    throw new Error(`posts failed (${response.status}): ${textBody.slice(0, 200)}`);
  }
  return textBody;
};

export const createLinkedInPublisher = (config: LinkedInPublisherConfig): PublishAdapter => ({
  platform: "linkedin",
  async publish(task) {
    if (!config.enabled) return buildResult(task, "skipped", "linkedin publisher disabled");
    if (config.dryRun) return buildResult(task, "skipped", "linkedin publish dry-run");
    if (!config.accessToken) return buildResult(task, "failed", "missing linkedin accessToken");
    if (!config.authorUrn) return buildResult(task, "failed", "missing linkedin authorUrn");

    const assets = (task.bundle.assets ?? []).filter((asset) => asset.kind === "image");
    if (assets.length === 0) return buildResult(task, "failed", "linkedin requires an image asset");

    const text = (task.bundle.text ?? "").trim();
    const visibility = config.visibility ?? "PUBLIC";
    const apiVersion = config.apiVersion?.trim() || "202401";

    try {
      if (assets.length > 1) {
        const imageUrns: string[] = [];
        for (const asset of assets.slice(0, 9)) {
          const { uploadUrl, imageUrn } = await registerImageUpload(config.accessToken, config.authorUrn, apiVersion);
          const buffer = await fetchImageBuffer(asset);
          await uploadImage(uploadUrl, buffer, asset.mimeType);
          imageUrns.push(imageUrn);
        }
        await createMultiImagePost(config.accessToken, config.authorUrn, imageUrns, text, visibility, apiVersion);
      } else {
        const asset = assets[0];
        const { uploadUrl, assetUrn } = await registerUpload(config.accessToken, config.authorUrn);
        const buffer = await fetchImageBuffer(asset);
        await uploadImage(uploadUrl, buffer, asset.mimeType);
        await createPost(config.accessToken, config.authorUrn, assetUrn, text, visibility);
      }
      return buildResult(task, "success");
    } catch (error) {
      return buildResult(task, "failed", `linkedin publish error: ${String(error)}`);
    }
  },
});
