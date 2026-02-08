export const GATEWAY_CLIENT_IDS = {
  WEBCHAT_UI: "webchat-ui",
  CONTROL_UI: "openclaw-control-ui",
  WEBCHAT: "webchat",
  CLI: "cli",
  GATEWAY_CLIENT: "gateway-client",
  MACOS_APP: "openclaw-macos",
  IOS_APP: "openclaw-ios",
  ANDROID_APP: "openclaw-android",
  NODE_HOST: "node-host",
  TEST: "test",
  FINGERPRINT: "fingerprint",
  PROBE: "openclaw-probe",
} as const;

export type GatewayClientId = (typeof GATEWAY_CLIENT_IDS)[keyof typeof GATEWAY_CLIENT_IDS];

/** Legacy client ids (e.g. pre-openclaw) accepted in connect schema and normalized to current id. */
const LEGACY_CLIENT_ID_ALIASES: Record<string, GatewayClientId> = {
  "clawdbot-control-ui": GATEWAY_CLIENT_IDS.CONTROL_UI,
  "clawdbot-macos": GATEWAY_CLIENT_IDS.MACOS_APP,
  // Composite strings sometimes sent by control UI (id + mode + version); normalize to CONTROL_UI.
  "openclaw-control-ui webchat vdev": GATEWAY_CLIENT_IDS.CONTROL_UI,
  "openclaw-control-ui webchat": GATEWAY_CLIENT_IDS.CONTROL_UI,
};

/** All client id strings accepted by connect params schema (current + legacy). */
export const ALLOWED_CLIENT_IDS_FOR_SCHEMA: readonly string[] = [
  ...Object.values(GATEWAY_CLIENT_IDS),
  ...Object.keys(LEGACY_CLIENT_ID_ALIASES),
];

/** Normalize connect params client.id to canonical id (maps legacy to current). */
export function normalizeConnectClientId(raw: string | undefined | null): GatewayClientId {
  const s = raw?.trim();
  if (!s) return GATEWAY_CLIENT_IDS.CONTROL_UI;
  const canonical = LEGACY_CLIENT_ID_ALIASES[s];
  if (canonical) return canonical;
  return GATEWAY_CLIENT_ID_SET.has(s as GatewayClientId)
    ? (s as GatewayClientId)
    : (s as GatewayClientId);
}

// Back-compat naming (internal): these values are IDs, not display names.
export const GATEWAY_CLIENT_NAMES = GATEWAY_CLIENT_IDS;
export type GatewayClientName = GatewayClientId;

export const GATEWAY_CLIENT_MODES = {
  WEBCHAT: "webchat",
  CLI: "cli",
  UI: "ui",
  BACKEND: "backend",
  NODE: "node",
  PROBE: "probe",
  TEST: "test",
} as const;

export type GatewayClientMode = (typeof GATEWAY_CLIENT_MODES)[keyof typeof GATEWAY_CLIENT_MODES];

export type GatewayClientInfo = {
  id: GatewayClientId;
  displayName?: string;
  version: string;
  platform: string;
  deviceFamily?: string;
  modelIdentifier?: string;
  mode: GatewayClientMode;
  instanceId?: string;
};

const GATEWAY_CLIENT_ID_SET = new Set<GatewayClientId>(Object.values(GATEWAY_CLIENT_IDS));
const GATEWAY_CLIENT_MODE_SET = new Set<GatewayClientMode>(Object.values(GATEWAY_CLIENT_MODES));

export function normalizeGatewayClientId(raw?: string | null): GatewayClientId | undefined {
  const normalized = raw?.trim().toLowerCase();
  if (!normalized) return undefined;
  return GATEWAY_CLIENT_ID_SET.has(normalized as GatewayClientId)
    ? (normalized as GatewayClientId)
    : undefined;
}

export function normalizeGatewayClientName(raw?: string | null): GatewayClientName | undefined {
  return normalizeGatewayClientId(raw);
}

export function normalizeGatewayClientMode(raw?: string | null): GatewayClientMode | undefined {
  const normalized = raw?.trim().toLowerCase();
  if (!normalized) return undefined;
  return GATEWAY_CLIENT_MODE_SET.has(normalized as GatewayClientMode)
    ? (normalized as GatewayClientMode)
    : undefined;
}
