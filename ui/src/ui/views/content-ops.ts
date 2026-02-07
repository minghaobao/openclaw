import { html } from "lit";

export type ContentOpsProps = {
  gatewayUrl: string;
  config: Record<string, unknown> | null;
};

const DEFAULT_DASHBOARD_PORT = 18790;
const DEFAULT_DASHBOARD_PATH = "/content";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value && typeof value === "object" && !Array.isArray(value));

const readString = (value: unknown) => (typeof value === "string" ? value : undefined);
const readNumber = (value: unknown) => (typeof value === "number" && Number.isFinite(value) ? value : undefined);

const toHttpOrigin = (gatewayUrl: string): string => {
  try {
    const url = new URL(gatewayUrl.replace(/^ws/, "http"));
    return url.origin;
  } catch {
    return window.location.origin;
  }
};

const normalizeHost = (host: string) => {
  const trimmed = host.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("http")) {
    try {
      return new URL(trimmed).hostname;
    } catch {
      return trimmed;
    }
  }
  try {
    return new URL(`http://${trimmed}`).hostname || trimmed;
  } catch {
    return trimmed.split(":")[0] || trimmed;
  }
};

const isNonRoutableHost = (host: string) => {
  const lower = host.toLowerCase();
  return (
    lower === "0.0.0.0" ||
    lower === "::" ||
    lower === "[::]" ||
    lower === "127.0.0.1" ||
    lower === "localhost" ||
    lower === "::1"
  );
};

const formatHostForUrl = (host: string) =>
  host.includes(":") && !host.startsWith("[") ? `[${host}]` : host;

const resolvePluginConfig = (config: Record<string, unknown> | null) => {
  if (!config || !isRecord(config)) return null;
  const plugins = isRecord(config.plugins) ? config.plugins : null;
  const entries = plugins && isRecord(plugins.entries) ? plugins.entries : null;
  const entry = entries && isRecord(entries["content-ops"]) ? entries["content-ops"] : null;
  const entryConfig = entry && isRecord(entry.config) ? entry.config : null;
  return entryConfig;
};

const resolveDashboardUrl = (props: ContentOpsProps) => {
  const pluginConfig = resolvePluginConfig(props.config);
  const httpConfig = pluginConfig && isRecord(pluginConfig.http) ? pluginConfig.http : null;
  const serverConfig = httpConfig && isRecord(httpConfig.server) ? httpConfig.server : null;

  const configuredHost = serverConfig ? readString(serverConfig.host) : undefined;
  const configuredPort = serverConfig ? readNumber(serverConfig.port) : undefined;
  const configuredPath = httpConfig ? readString(httpConfig.path) : undefined;

  const gatewayOrigin = toHttpOrigin(props.gatewayUrl);
  const gatewayHost = (() => {
    try {
      return new URL(gatewayOrigin).hostname;
    } catch {
      return window.location.hostname;
    }
  })();

  const hostCandidate = configuredHost ? normalizeHost(configuredHost) : "";
  const host = hostCandidate && !isNonRoutableHost(hostCandidate) ? hostCandidate : gatewayHost;
  const port = configuredPort && configuredPort > 0 ? Math.trunc(configuredPort) : DEFAULT_DASHBOARD_PORT;
  const path = configuredPath && configuredPath.trim() ? configuredPath.trim() : DEFAULT_DASHBOARD_PATH;

  const scheme =
    typeof window !== "undefined" && window.location.protocol
      ? window.location.protocol
      : "http:";
  const origin = `${scheme}//${formatHostForUrl(host)}:${port}`;

  return {
    direct: `${origin}${path.startsWith("/") ? path : `/${path}`}`,
    viaGateway: `${gatewayOrigin}${path.startsWith("/") ? path : `/${path}`}`,
  };
};

export function renderContentOps(props: ContentOpsProps) {
  const urls = resolveDashboardUrl(props);

  return html`
    <section class="card" style="margin-top: 18px;">
      <div class="row" style="justify-content: space-between; align-items: center;">
        <div>
          <div class="card-title">Content Ops Dashboard</div>
          <div class="card-sub">Embedded content operations UI (crawler, config, and job status).</div>
        </div>
        <div class="row" style="gap: 8px;">
          <a class="btn" href=${urls.direct} target="_blank" rel="noreferrer">Open dashboard</a>
          <a class="btn" href=${urls.viaGateway} target="_blank" rel="noreferrer">
            Open via gateway
          </a>
        </div>
      </div>
      <div class="muted" style="margin-top: 12px;">
        If the frame is blank, ensure the content-ops plugin is enabled and
        the dashboard server is reachable. If the Control UI is on HTTPS, serve
        the dashboard over HTTPS (or proxy it) to avoid mixed-content blocks.
        The dashboard auth token is separate from the control UI token.
      </div>
      <div style="margin-top: 16px;">
        <iframe class="content-ops-frame" src=${urls.direct} title="Content Ops Dashboard"></iframe>
      </div>
    </section>
  `;
}
