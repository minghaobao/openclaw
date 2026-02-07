import { describe, expect, it } from "vitest";

import { parseGithubHtml, parseWikipediaHtml, parseXTrendingHtml } from "./parser.js";

describe("parser modes", () => {
  it("parses wikipedia title and body", () => {
    const html = `
      <html>
        <head><title>ignored</title></head>
        <body>
          <h1 id="firstHeading">Artificial intelligence</h1>
          <div id="mw-content-text"><div class="mw-parser-output">
            <p>AI is a field.</p>
          </div></div>
        </body>
      </html>
    `;
    const parsed = parseWikipediaHtml(html);
    expect(parsed.title).toContain("Artificial intelligence");
    expect(parsed.text).toContain("AI is a field.");
  });

  it("parses github readme text", () => {
    const html = `
      <html>
        <head><title>openclaw/openclaw</title></head>
        <body>
          <strong itemprop="name"><a>openclaw</a></strong>
          <div id="readme"><article class="markdown-body">Hello README</article></div>
        </body>
      </html>
    `;
    const parsed = parseGithubHtml(html);
    expect(parsed.title).toContain("openclaw");
    expect(parsed.text).toContain("Hello README");
  });

  it("extracts x trending trends when embedded", () => {
    const html = `
      <html>
        <head>
          <title>X / Trending</title>
          <meta property="og:description" content="Trending now" />
        </head>
        <body>
          <script>var x={"trend_name":"One","trend_name":"Two"};</script>
        </body>
      </html>
    `;
    const parsed = parseXTrendingHtml(html);
    expect(parsed.title).toContain("Trending");
    expect(parsed.text).toContain("Trending now");
    expect(parsed.text).toContain("Trends:");
  });
});

