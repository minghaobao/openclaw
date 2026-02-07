export const contentStoreSchemaSql = `
CREATE TABLE IF NOT EXISTS content_sources (
  id VARCHAR(128) PRIMARY KEY,
  kind VARCHAR(32) NOT NULL,
  label VARCHAR(255) NULL,
  url TEXT NULL,
  keywords JSON NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS content_raw (
  id VARCHAR(128) PRIMARY KEY,
  source_id VARCHAR(128) NOT NULL,
  url TEXT NOT NULL,
  title TEXT NULL,
  text LONGTEXT NULL,
  html LONGTEXT NULL,
  fetched_at DATETIME NOT NULL,
  metadata JSON NULL,
  raw_hash VARCHAR(64) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY content_raw_hash (raw_hash),
  KEY content_raw_source (source_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS content_items (
  id VARCHAR(128) PRIMARY KEY,
  source_id VARCHAR(128) NOT NULL,
  url TEXT NOT NULL,
  title TEXT NULL,
  text LONGTEXT NULL,
  language VARCHAR(16) NULL,
  content_hash VARCHAR(64) NOT NULL,
  tags JSON NULL,
  metadata JSON NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY content_items_hash (content_hash),
  KEY content_items_source (source_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS content_assets (
  id VARCHAR(128) PRIMARY KEY,
  kind VARCHAR(16) NOT NULL,
  source_url TEXT NOT NULL,
  local_path TEXT NULL,
  mime_type VARCHAR(128) NULL,
  size_bytes BIGINT NULL,
  width INT NULL,
  height INT NULL,
  duration_seconds DOUBLE NULL,
  asset_hash VARCHAR(64) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY content_assets_hash (asset_hash)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS content_item_assets (
  content_id VARCHAR(128) NOT NULL,
  asset_id VARCHAR(128) NOT NULL,
  PRIMARY KEY (content_id, asset_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS publish_results (
  id VARCHAR(128) PRIMARY KEY,
  task_id VARCHAR(128) NOT NULL,
  content_id VARCHAR(128) NULL,
  platform VARCHAR(32) NOT NULL,
  status VARCHAR(16) NOT NULL,
  remote_id VARCHAR(128) NULL,
  published_at DATETIME NULL,
  error_message TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  KEY publish_results_content (content_id),
  KEY publish_results_task (task_id)
) ENGINE=InnoDB;
`;
