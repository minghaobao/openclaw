import { randomUUID } from "node:crypto";

import type { Pool, ResultSetHeader } from "mysql2/promise";
import { createPool } from "mysql2/promise";

import type { Asset, ContentStore, NormalizedContent, PublishResult, RawContent, Source } from "@openclaw/content-core";
import { createAssetFingerprint, createRawFingerprint } from "@openclaw/content-core";

import type { MysqlContentStoreConfig } from "./config.js";
import { resolveMysqlDatabaseUrl } from "./config.js";

export type MysqlContentStore = ContentStore & {
  pool: Pool;
};

const toJson = (value: unknown) => (value === undefined ? null : JSON.stringify(value));

const toMysqlDateTime = (value: string | undefined | null) => {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;

  // MySQL DATETIME expects `YYYY-MM-DD HH:MM:SS`. The crawler emits ISO strings.
  // Normalize here so callers can stay on ISO-8601 without breaking inserts/dedupe hashes.
  if (trimmed.includes("T")) {
    const parsed = new Date(trimmed);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString().slice(0, 19).replace("T", " ");
    }
  }

  if (trimmed.length >= 19 && trimmed[10] === " ") {
    return trimmed.slice(0, 19);
  }

  return trimmed;
};

export const createMysqlContentStore = (config: MysqlContentStoreConfig): MysqlContentStore => {
  const pool = createPool({
    uri: resolveMysqlDatabaseUrl(config),
    connectionLimit: config.connectionLimit ?? 10,
    decimalNumbers: true,
  });

  return {
    pool,
    async upsertSource(source: Source) {
      await pool.execute<ResultSetHeader>(
        `INSERT INTO content_sources (id, kind, label, url, keywords)
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           kind = VALUES(kind),
           label = VALUES(label),
           url = VALUES(url),
           keywords = VALUES(keywords)`,
        [source.id, source.kind, source.label ?? null, source.url ?? null, toJson(source.keywords)],
      );
    },

    async upsertRawContent(raw: RawContent) {
      const fetchedAt = toMysqlDateTime(raw.fetchedAt);
      if (!fetchedAt) {
        throw new Error("raw.fetchedAt required");
      }
      const rawHash = createRawFingerprint({ ...raw, fetchedAt });
      await pool.execute<ResultSetHeader>(
        `INSERT INTO content_raw (id, source_id, url, title, text, html, fetched_at, metadata, raw_hash)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           title = VALUES(title),
           text = VALUES(text),
           html = VALUES(html),
           fetched_at = VALUES(fetched_at),
           metadata = VALUES(metadata)`,
        [
          raw.id,
          raw.sourceId,
          raw.url,
          raw.title ?? null,
          raw.text ?? null,
          raw.html ?? null,
          fetchedAt,
          toJson(raw.metadata),
          rawHash,
        ],
      );
    },

    async upsertContent(content: NormalizedContent) {
      const [result] = await pool.execute<ResultSetHeader>(
        `INSERT INTO content_items (id, source_id, url, title, text, language, content_hash, tags, metadata)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           title = VALUES(title),
           text = VALUES(text),
           language = VALUES(language),
           tags = VALUES(tags),
           metadata = VALUES(metadata)`,
        [
          content.id,
          content.sourceId,
          content.url,
          content.title ?? null,
          content.text ?? null,
          content.language ?? null,
          content.fingerprint,
          toJson(content.tags),
          toJson(content.metadata),
        ],
      );

      return {
        contentId: content.id,
        isNew: result.affectedRows === 1,
      };
    },

    async upsertAssets(assets: Asset[]) {
      for (const asset of assets) {
        const assetHash = createAssetFingerprint(asset);
        await pool.execute<ResultSetHeader>(
          `INSERT INTO content_assets
            (id, kind, source_url, local_path, mime_type, size_bytes, width, height, duration_seconds, asset_hash)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
             source_url = VALUES(source_url),
             local_path = VALUES(local_path),
             mime_type = VALUES(mime_type),
             size_bytes = VALUES(size_bytes),
             width = VALUES(width),
             height = VALUES(height),
             duration_seconds = VALUES(duration_seconds)`,
          [
            asset.id,
            asset.kind,
            asset.sourceUrl,
            asset.localPath ?? null,
            asset.mimeType ?? null,
            asset.sizeBytes ?? null,
            asset.width ?? null,
            asset.height ?? null,
            asset.durationSeconds ?? null,
            assetHash,
          ],
        );
      }
    },

    async linkContentAssets(contentId: string, assetIds: string[]) {
      for (const assetId of assetIds) {
        await pool.execute<ResultSetHeader>(
          `INSERT IGNORE INTO content_item_assets (content_id, asset_id)
           VALUES (?, ?)`,
          [contentId, assetId],
        );
      }
    },

    async recordPublishResult(result: PublishResult) {
      const id = randomUUID();
      await pool.execute<ResultSetHeader>(
        `INSERT INTO publish_results
          (id, task_id, content_id, platform, status, remote_id, published_at, error_message)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          result.taskId,
          result.contentId ?? null,
          result.platform,
          result.status,
          result.remoteId ?? null,
          toMysqlDateTime(result.publishedAt ?? null),
          result.errorMessage ?? null,
        ],
      );
    },

    async close() {
      await pool.end();
    },
  };
};
