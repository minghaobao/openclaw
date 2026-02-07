import { createHash } from "node:crypto";

import type { Asset, ContentBundle, DedupeField, NormalizedContent, RawContent } from "./types.js";

const normalizeValue = (value: string | number | undefined | null) => {
  if (value === undefined || value === null) return "";
  if (typeof value === "number") return String(value);
  return value.trim().replace(/\s+/g, " ");
};

const toHashInput = (parts: Array<string | number | undefined | null>) =>
  parts.map(normalizeValue).join("\n");

export const createStableHash = (parts: Array<string | number | undefined | null>) =>
  createHash("sha256").update(toHashInput(parts)).digest("hex");

export const createAssetFingerprint = (asset: Asset) =>
  createStableHash([
    asset.kind,
    asset.sourceUrl,
    asset.localPath,
    asset.mimeType,
    asset.sizeBytes,
    asset.width,
    asset.height,
    asset.durationSeconds,
    asset.checksum,
  ]);

export const createRawFingerprint = (raw: RawContent) =>
  createStableHash([raw.sourceId, raw.url, raw.title, raw.text, raw.html]);

const assetSignature = (asset: Asset) => asset.checksum ?? asset.id ?? asset.sourceUrl;

export const createContentFingerprint = (
  content: {
    sourceId: string;
    url: string;
    title?: string;
    text?: string;
    bundle?: ContentBundle;
    tags?: string[];
  },
  options?: { fields?: DedupeField[] },
) => {
  const assetSignatures = (content.bundle?.assets ?? []).map(assetSignature).sort();
  const tagPart = content.tags ? content.tags.slice().sort().join(",") : "";
  const fields = options?.fields && options.fields.length > 0 ? new Set(options.fields) : null;
  const include = (field: DedupeField) => !fields || fields.has(field);
  const parts: Array<string | number | undefined | null> = [];
  if (include("source")) parts.push(content.sourceId);
  if (include("url")) parts.push(content.url);
  if (include("title")) parts.push(content.title);
  if (include("content")) {
    parts.push(content.text);
    parts.push(content.bundle?.text);
  }
  if (include("tags")) parts.push(tagPart);
  if (include("assets")) parts.push(assetSignatures.join("|") || "");
  return createStableHash(parts);
};

export const attachContentFingerprint = (
  content: Omit<NormalizedContent, "fingerprint" | "id">,
  options?: { fields?: DedupeField[] },
): NormalizedContent => {
  const fingerprint = createContentFingerprint(content, options);
  return {
    ...content,
    fingerprint,
    id: fingerprint,
  };
};
