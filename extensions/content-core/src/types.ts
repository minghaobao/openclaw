export type SourceKind = "x" | "wikipedia" | "web";

export type DedupeField = "source" | "url" | "title" | "content" | "tags" | "assets";

export type Source = {
  id: string;
  kind: SourceKind;
  label?: string;
  url?: string;
  keywords?: string[];
};

export type RawContent = {
  id: string;
  sourceId: string;
  url: string;
  fetchedAt: string;
  title?: string;
  text?: string;
  html?: string;
  metadata?: Record<string, unknown>;
};

export type AssetKind = "image" | "video";

export type Asset = {
  id: string;
  kind: AssetKind;
  sourceUrl: string;
  localPath?: string;
  mimeType?: string;
  sizeBytes?: number;
  width?: number;
  height?: number;
  durationSeconds?: number;
  checksum?: string;
};

export type ContentBundle = {
  text?: string;
  assets: Asset[];
};

export type NormalizedContent = {
  id: string;
  sourceId: string;
  url: string;
  title?: string;
  text?: string;
  language?: string;
  bundle: ContentBundle;
  fingerprint: string;
  rawId?: string;
  fetchedAt?: string;
  tags?: string[];
  metadata?: Record<string, unknown>;
};

export type PublishTarget = {
  platform: string;
  accountId?: string;
};

export type PublishTask = {
  id: string;
  contentId: string;
  target: PublishTarget;
  bundle: ContentBundle;
  scheduledAt?: string;
  metadata?: Record<string, unknown>;
};

export type PublishResultStatus = "success" | "failed" | "skipped";

export type PublishResult = {
  taskId: string;
  contentId?: string;
  platform: string;
  status: PublishResultStatus;
  remoteId?: string;
  publishedAt?: string;
  errorMessage?: string;
};

export type UpsertContentResult = {
  contentId: string;
  isNew: boolean;
};

export interface ContentStore {
  upsertSource(source: Source): Promise<void>;
  upsertRawContent(raw: RawContent): Promise<void>;
  upsertContent(content: NormalizedContent): Promise<UpsertContentResult>;
  upsertAssets(assets: Asset[]): Promise<void>;
  linkContentAssets(contentId: string, assetIds: string[]): Promise<void>;
  recordPublishResult(result: PublishResult): Promise<void>;
  close?(): Promise<void>;
}
