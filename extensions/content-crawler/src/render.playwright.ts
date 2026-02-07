import type { FetchRequest, FetchResponse } from "./fetcher.js";

type RenderOptions = {
  userAgent?: string;
  timeoutMs?: number;
  waitMs?: number;
  waitSelector?: string;
};

const stripUserAgentHeader = (headers: Record<string, string> | undefined) => {
  if (!headers) return headers;
  const next: Record<string, string> = {};
  for (const [key, value] of Object.entries(headers)) {
    if (key.toLowerCase() === "user-agent") continue;
    next[key] = value;
  }
  return next;
};

const parseProxyForPlaywright = (proxyUrl: string) => {
  // Playwright expects: { server, username?, password? }
  const url = new URL(proxyUrl);
  const server = `${url.protocol}//${url.host}`;
  const username = url.username ? decodeURIComponent(url.username) : undefined;
  const password = url.password ? decodeURIComponent(url.password) : undefined;
  return {
    server,
    ...(username ? { username } : {}),
    ...(password ? { password } : {}),
  };
};

const pickStringHeader = (headers: Record<string, string> | undefined) => {
  if (!headers) return undefined;
  const entries = Object.entries(headers)
    .map(([key, value]) => [key, value] as const)
    .filter(([, value]) => typeof value === "string");
  return entries.length ? Object.fromEntries(entries) : undefined;
};

export const renderHtmlWithPlaywright = async (
  request: FetchRequest,
  opts: RenderOptions,
): Promise<FetchResponse> => {
  const timeoutMs = Math.max(1000, Math.trunc(opts.timeoutMs ?? request.timeoutMs ?? 45000));

  // Lazy import so non-playwright sources don't pay init cost.
  const { chromium } = await import("playwright-core");

  const headers =
    opts.userAgent && request.headers
      ? pickStringHeader(stripUserAgentHeader(request.headers))
      : pickStringHeader(request.headers);

  const proxy = request.proxyUrl ? parseProxyForPlaywright(request.proxyUrl) : undefined;

  const browser = await chromium.launch({
    headless: true,
    ...(proxy ? { proxy } : {}),
  });

  let context: Awaited<ReturnType<typeof browser.newContext>> | null = null;
  let page: Awaited<ReturnType<typeof browser.newPage>> | null = null;

  try {
    context = await browser.newContext({
      ...(opts.userAgent ? { userAgent: opts.userAgent } : {}),
      ...(headers ? { extraHTTPHeaders: headers } : {}),
    });

    page = await context.newPage();
    const response = await page.goto(request.url, {
      waitUntil: "domcontentloaded",
      timeout: timeoutMs,
    });

    if (opts.waitSelector && opts.waitSelector.trim()) {
      await page.waitForSelector(opts.waitSelector.trim(), { timeout: timeoutMs });
    } else if (opts.waitMs && opts.waitMs > 0) {
      await page.waitForTimeout(Math.min(timeoutMs, Math.trunc(opts.waitMs)));
    }

    const html = await page.content();
    const status = response?.status() ?? 0;
    const finalUrl = response?.url() ?? page.url() ?? request.url;

    await context.close();

    return {
      url: finalUrl,
      status,
      headers: {},
      text: html,
    };
  } catch (error) {
    const message = String(error);
    // Common failure: playwright-core installed without browsers.
    const lower = message.toLowerCase();
    if (
      lower.includes("executable doesn't exist") ||
      lower.includes("please run the following command to download") ||
      lower.includes("playwright install")
    ) {
      throw new Error(
        "playwright browser executable missing. Install full Playwright (not playwright-core) " +
          "or provide a browser in the runtime environment.",
      );
    }
    throw error;
  } finally {
    await page?.close().catch(() => {});
    await context?.close().catch(() => {});
    await browser.close().catch(() => {});
  }
};
