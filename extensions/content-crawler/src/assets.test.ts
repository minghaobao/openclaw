import { describe, expect, it } from "vitest";

import { extractAssetCandidates } from "./assets.js";

describe("content-crawler assets", () => {
  it("extracts image and video candidates", () => {
    const html = `
      <html>
        <body>
          <img src="/images/a.png" />
          <video src="https://example.com/video.mp4"></video>
          <source src="/clips/clip.webm" type="video/webm" />
        </body>
      </html>
    `;

    const candidates = extractAssetCandidates(html, "https://example.com/page");
    const urls = candidates.map((candidate) => candidate.url).sort();

    expect(urls).toContain("https://example.com/images/a.png");
    expect(urls).toContain("https://example.com/video.mp4");
    expect(urls).toContain("https://example.com/clips/clip.webm");
  });
});
