import type { BasicParserOptions } from "./config.js";
import { parseHTML } from "linkedom";

export type ParsedContent = {
  title?: string;
  text?: string;
};

const extractWithPattern = (html: string, pattern?: string) => {
  if (!pattern) return null;
  const matcher = new RegExp(pattern, "i");
  const match = html.match(matcher);
  return match?.[1] ?? null;
};

const extractTitle = (html: string, options?: BasicParserOptions) => {
  return (
    extractWithPattern(html, options?.titlePattern) ??
    html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ??
    null
  );
};

const extractBody = (html: string, options?: BasicParserOptions) => {
  const body =
    extractWithPattern(html, options?.bodyPattern) ??
    html.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1] ??
    html;
  return body;
};

const stripTags = (html: string) => {
  const withoutBlocks = html
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[^>]*>[\s\S]*?<\/noscript>/gi, " ");
  return withoutBlocks.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
};

export const parseBasicHtml = (html: string, options?: BasicParserOptions): ParsedContent => {
  const title = extractTitle(html, options) ?? undefined;
  const body = extractBody(html, options);
  const text = stripTags(body);
  return { title, text: text || undefined };
};

const normalizeText = (value: string) => value.replace(/\s+/g, " ").trim();

const textFromNode = (node: Element | null) => {
  if (!node) return "";
  return normalizeText((node.textContent ?? "").trim());
};

export const parseWikipediaHtml = (html: string): ParsedContent => {
  const { document } = parseHTML(html);
  const title = textFromNode(document.querySelector("#firstHeading")) || textFromNode(document.querySelector("h1"));
  const bodyRoot =
    document.querySelector("#mw-content-text .mw-parser-output") ??
    document.querySelector("#mw-content-text") ??
    document.querySelector("main") ??
    document.body;

  // Remove nav/noise blocks but keep the main text.
  bodyRoot?.querySelectorAll("table, style, script, noscript, nav, header, footer, aside").forEach((el) => el.remove());
  const text = textFromNode(bodyRoot as unknown as Element);
  return { title: title || undefined, text: text || undefined };
};

export const parseGithubHtml = (html: string): ParsedContent => {
  const { document } = parseHTML(html);
  const title =
    textFromNode(document.querySelector("strong[itemprop=\"name\"] a")) ||
    textFromNode(document.querySelector("title"));
  const readme =
    document.querySelector("#readme article") ??
    document.querySelector("article.markdown-body") ??
    document.querySelector("main") ??
    document.body;
  readme?.querySelectorAll("style, script, noscript").forEach((el) => el.remove());
  const text = textFromNode(readme as unknown as Element);
  return { title: title || undefined, text: text || undefined };
};

export const parseXTrendingHtml = (html: string): ParsedContent => {
  const { document } = parseHTML(html);
  const title = textFromNode(document.querySelector("title"));
  const ogDesc = document.querySelector("meta[property=\"og:description\"]")?.getAttribute("content") ?? "";

  // Best-effort: extract any trend-like strings from embedded JSON if present.
  const trendMatches = Array.from(html.matchAll(/\"trend_name\"\s*:\s*\"([^\"]{1,120})\"/g)).map((m) => m[1]);
  const trends = Array.from(new Set(trendMatches)).slice(0, 20);
  const parts = [];
  if (ogDesc) parts.push(ogDesc.trim());
  if (trends.length) parts.push(`Trends: ${trends.join(", ")}`);
  const text = normalizeText(parts.join("\n"));

  // Fallback to main/body text if nothing extracted.
  if (!text) {
    const main = document.querySelector("main") ?? document.body;
    main?.querySelectorAll("style, script, noscript").forEach((el) => el.remove());
    return { title: title || undefined, text: textFromNode(main as unknown as Element) || undefined };
  }
  return { title: title || undefined, text: text || undefined };
};
